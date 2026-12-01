"use strict";

(() => {
  const project = "tklassy/ProjectRover";
  const protocol = "PR-SUGGESTION-V1";
  const issueTitle = "Project Rover suggestion (encrypted)";
  const domain = new TextEncoder().encode(project + " | " + protocol);
  const maxBytes = 1500;
  const topics = ["General", "Design", "Build", "Testing", "Website"];
  const rsa = {name: "RSA-OAEP", hash: "SHA-256"};
  const get = (id) => document.getElementById(id);
  const form = get("idea-form");
  const text = get("idea-text");
  const records = get("idea-records");
  let publicKey;
  let ownerKey;
  let generation = 0;
  let request;
  let nextPage = null;
  let visited = new Set();
  let delivered = new Set();
  let unreadable = 0;
  let draftRevision = 0;

  function say(id, message, error = false) {
    const node = get(id);
    node.dataset.error = String(error);
    node.textContent = message;
  }

  function encode(bytes) {
    return btoa(String.fromCharCode(...new Uint8Array(bytes)))
      .replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  }

  function decode(value) {
    if (!/^[A-Za-z0-9_-]+$/.test(value)) throw Error("Invalid encoding");
    const padded = value.replaceAll("-", "+").replaceAll("_", "/");
    const decoded = Uint8Array.from(atob(padded), (ch) => ch.charCodeAt(0));
    if (encode(decoded) !== value) throw Error("Invalid encoding");
    return decoded;
  }

  async function seal(message, topic) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const aes = await crypto.subtle.generateKey({name: "AES-GCM", length: 256}, true, ["encrypt"]);
    const raw = await crypto.subtle.exportKey("raw", aes);
    const payload = new TextEncoder().encode(topic + "\n" + message);
    const [wrapped, cipher] = await Promise.all([
      crypto.subtle.encrypt({name: "RSA-OAEP"}, publicKey, raw),
      crypto.subtle.encrypt({name: "AES-GCM", iv, additionalData: domain, tagLength: 128}, aes, payload)
    ]);
    return [protocol, encode(wrapped), encode(iv), encode(cipher)].join(".");
  }

  function clearHandoff() {
    draftRevision++;
    text.setCustomValidity("");
    get("idea-handoff").hidden = true;
    get("idea-github").removeAttribute("href");
    get("idea-envelope").value = "";
    get("idea-copy-help").open = false;
    say("idea-copy-status", "");
    say("idea-message", "");
    const left = maxBytes - new TextEncoder().encode(text.value).length;
    get("idea-length").textContent = left >= 0
      ? left.toLocaleString() + " bytes available" : (0 - left).toLocaleString() + " bytes over the limit";
  }

  form.addEventListener("input", clearHandoff);
  get("idea-clear").addEventListener("click", () => {
    form.reset();
    clearHandoff();
    text.focus();
  });
  get("idea-copy").addEventListener("click", async () => {
    const field = get("idea-envelope");
    if (!field.value) return;
    try {
      await navigator.clipboard.writeText(field.value);
      say("idea-copy-status", "Encrypted body copied.");
    } catch {
      field.focus();
      field.select();
      say("idea-copy-status", "Use your browser’s Copy command to copy the selected encrypted text.");
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = text.value.trim();
    if (!message || new TextEncoder().encode(message).length > maxBytes) {
      text.setCustomValidity("Enter a suggestion of up to 1,500 UTF-8 bytes.");
      text.reportValidity();
      return;
    }
    clearHandoff();
    const revision = draftRevision;
    const button = get("idea-prepare");
    button.disabled = true;
    try {
      const envelope = await seal(message, get("idea-category").value);
      if (revision !== draftRevision) return;
      const url = new URL("https://github.com/" + project + "/issues/new");
      url.searchParams.set("title", issueTitle);
      const body = "Encrypted for the Project Rover owner. Keep this issue body as supplied.\n\n```text\n" + envelope + "\n```";
      get("idea-envelope").value = body;
      url.searchParams.set("body", body);
      const needsCopy = url.href.length > 1950;
      if (needsCopy) url.searchParams.delete("body");
      get("idea-copy-help").open = needsCopy;
      get("idea-confirm-help").textContent = needsCopy
        ? "Copy the encrypted body below, then open GitHub, paste it into the issue body and choose Create."
        : "Keep the encrypted issue body as supplied. Sign in to GitHub and choose Create to deliver it.";
      get("idea-github").href = url.href;
      get("idea-handoff").hidden = false;
      say("idea-message", "Your encrypted draft is ready. Delivery happens when you create the issue on GitHub.");
      get("idea-github").focus();
    } catch {
      say("idea-message", "Encryption failed. Your draft is still here. Retry using the HTTPS site.", true);
    } finally {
      button.disabled = false;
    }
  });

  function supported() {
    return window.isSecureContext && window.crypto?.subtle && typeof ROVER_INBOX_PUBLIC_KEY !== "undefined";
  }

  async function init() {
    if (supported()) {
      try {
        const key = ROVER_INBOX_PUBLIC_KEY;
        if (key.kty !== "RSA" || key.e !== "AQAB" || decode(key.n).length !== 384 || key.d) throw Error();
        publicKey = await crypto.subtle.importKey("jwk", key, rsa, false, ["encrypt"]);
        get("idea-fields").disabled = false;
        get("idea-unlock").disabled = false;
        return;
      } catch {
        say("idea-message", "The project’s encryption key could not be loaded. Reload the page to try again.", true);
        return;
      }
    }
    say("idea-message", "Open the HTTPS Project Rover site in a browser that supports Web Crypto.", true);
  }

  async function readKey(file) {
    if (!file || file.size > 12000) throw Error();
    const value = JSON.parse(await file.text());
    const jwk = value.privateKey;
    if (value.format !== "project-rover-inbox-key-v1" ||
        !jwk || jwk.kty !== "RSA" || jwk.n !== ROVER_INBOX_PUBLIC_KEY.n ||
        jwk.e !== ROVER_INBOX_PUBLIC_KEY.e || !jwk.d) throw Error();
    return crypto.subtle.importKey("jwk", jwk, rsa, false, ["decrypt"]);
  }

  const bodyPattern = new RegExp("^Encrypted for the Project Rover owner\\. Keep this issue body as supplied\\.\\s+```text\\r?\\n(" +
    protocol + "\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+)\\r?\\n```\\s*$");

  async function unseal(envelope, key) {
    const pieces = envelope.split(".");
    if (pieces.length !== 4 || pieces[0] !== protocol) throw Error();
    const [, wrapped, iv, cipher] = pieces;
    if (wrapped.length !== 512 || iv.length !== 16 || cipher.length < 24 || cipher.length > 2100) throw Error();
    const raw = await crypto.subtle.decrypt({name: "RSA-OAEP"}, key, decode(wrapped));
    if (raw.byteLength !== 32) throw Error();
    const aes = await crypto.subtle.importKey("raw", raw, {name: "AES-GCM"}, false, ["decrypt"]);
    const clear = await crypto.subtle.decrypt({name: "AES-GCM", iv: decode(iv), additionalData: domain, tagLength: 128}, aes, decode(cipher));
    const plain = new TextDecoder("utf-8", {fatal: true}).decode(clear);
    const divider = plain.indexOf("\n");
    if (divider < 1) throw Error();
    const value = {topic: plain.slice(0, divider), text: plain.slice(divider + 1)};
    if (!value.text.trim() ||
        new TextEncoder().encode(value.text).length > maxBytes || !topics.includes(value.topic)) throw Error();
    return value;
  }

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function showIdea(issue, value) {
    const article = element("article", "saved-idea");
    const badges = element("div", "idea-badges");
    badges.append(element("span", "idea-author-badge", "@" + issue.user.login),
      element("span", "idea-topic-badge", value.topic),
      element("span", "idea-state-badge", issue.state === "closed" ? "Closed" : "Open"));
    const when = element("time", "idea-dates", new Intl.DateTimeFormat(undefined,
      {dateStyle: "medium", timeStyle: "short"}).format(new Date(issue.created_at)));
    when.dateTime = issue.created_at;
    const body = element("p", "idea-entry-text", value.text);
    const link = element("a", "", "Open GitHub issue #" + issue.number);
    link.href = "https://github.com/" + project + "/issues/" + issue.number;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    article.append(badges, when, body, link);
    return article;
  }

  function summary() {
    const count = delivered.size;
    const lines = [count ? count + (count === 1 ? " suggestion loaded." : " suggestions loaded.") :
      (nextPage ? "No suggestions in the issues loaded so far." : "No suggestions have been received.")];
    if (unreadable) lines.push(unreadable + (unreadable === 1 ? " encrypted issue could" : " encrypted issues could") + " not be opened.");
    if (nextPage) lines.push("Older issues are available.");
    return lines.join(" ");
  }

  async function loadPage(fresh) {
    if (!ownerKey) return;
    const url = fresh ? ROVER_ISSUES_API.first : nextPage;
    if (!url || (!fresh && visited.has(url))) return;
    const token = ++generation;
    request?.abort();
    request = new AbortController();
    const key = ownerKey;
    get("idea-more").disabled = true;
    get("idea-refresh").disabled = true;
    say("review-message", "Opening the inbox…");
    try {
      const {issues, following} = await ROVER_ISSUES_API.read(url, request.signal);
      const fragment = document.createDocumentFragment();
      const ids = fresh ? new Set() : new Set(delivered);
      let skipped = fresh ? 0 : unreadable;
      for (const issue of issues) {
        if (issue.pull_request || typeof issue.body !== "string" || issue.body.length > 12400 ||
            !Number.isSafeInteger(issue.number) || issue.number <= 0 || ids.has(issue.number) ||
            typeof issue.user?.login !== "string" || !Number.isFinite(Date.parse(issue.created_at))) continue;
        const match = issue.body.match(bodyPattern);
        if (!match) continue;
        let value;
        try { value = await unseal(match[1], key); } catch { skipped++; continue; }
        if (token !== generation) return;
        fragment.append(showIdea(issue, value));
        ids.add(issue.number);
      }
      if (token !== generation) return;
      if (fresh) { records.replaceChildren(); visited = new Set(); }
      records.append(fragment);
      visited.add(url);
      delivered = ids;
      unreadable = skipped;
      nextPage = following && !visited.has(following) ? following : null;
      get("idea-more").hidden = !nextPage;
      say("review-message", summary());
    } catch (error) {
      if (token !== generation) return;
      const message = error.message?.startsWith("GitHub ") ? error.message : "The inbox could not be loaded. Check your connection and try again.";
      say("review-message", message, true);
    } finally {
      if (token === generation) {
        get("idea-refresh").disabled = false;
        get("idea-more").disabled = false;
      }
    }
  }

  function lock(showMessage = true) {
    generation++;
    request?.abort();
    request = null;
    ownerKey = null;
    visited.clear();
    delivered.clear();
    unreadable = 0;
    nextPage = null;
    records.replaceChildren();
    get("idea-key").value = "";
    for (const id of ["idea-more", "idea-lock", "idea-refresh"]) get(id).hidden = true;
    get("idea-unlock").hidden = false;
    say("review-message", showMessage ? "Inbox locked." : "");
  }

  get("idea-unlock").addEventListener("click", () => get("idea-key").click());
  get("idea-key").addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const token = ++generation;
    try {
      const key = await readKey(file);
      if (token !== generation) return;
      ownerKey = key;
      get("idea-unlock").hidden = true;
      get("idea-refresh").hidden = false;
      get("idea-lock").hidden = false;
      await loadPage(true);
    } catch {
      if (token === generation) say("review-message", "That file does not unlock this Rover inbox. Choose the original owner key JSON file.", true);
    } finally {
      event.target.value = "";
    }
  });
  get("idea-refresh").addEventListener("click", () => loadPage(true));
  get("idea-more").addEventListener("click", () => loadPage(false));
  get("idea-lock").addEventListener("click", () => lock());
  get("idea-review").addEventListener("toggle", (event) => { if (!event.target.open) lock(false); });
  window.addEventListener("pagehide", () => lock(false));
  init();
})();
