"use strict";

const ROVER_ISSUES_API = (() => {
  const base = "https://api.github.com/repos/tklassy/ProjectRover/issues";
  function nextPage(header) {
    const match = (header || "").match(/<([^>]+)>;\s*rel="next"/);
    if (!match) return null;
    const url = new URL(match[1]);
    if (url.origin !== "https://api.github.com" || url.username || url.password ||
        !["/repos/tklassy/projectrover/issues", "/repositories/1478752142/issues"].includes(url.pathname.toLowerCase())) throw Error();
    return url.href;
  }

  async function read(url, signal) {
    const res = await fetch(url, {signal, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
      headers: {Accept: "application/vnd.github+json"}});
    if (!res.ok) {
      const limited = res.status === 403 || res.status === 429;
      const reset = Number(res.headers.get("x-ratelimit-reset")) * 1000;
      const wait = limited && reset > Date.now() ? " Retry after " + new Date(reset).toLocaleTimeString() + "." : " Please try again later.";
      throw Error((limited ? "GitHub limited this request." : "GitHub could not load the inbox.") + wait);
    }
    const issues = await res.json();
    if (!Array.isArray(issues)) throw Error();
    return {issues, following: nextPage(res.headers.get("Link"))};
  }
  return {read, first: base + "?state=all&sort=created&direction=desc&per_page=100"};
})();

(() => {
  const get = (id) => document.getElementById(id);
  const issuer = "https://github.com/tklassy/ProjectRover/issues/";
  const field = get("public-text");
  const templates = typeof ROVER_REVIEWED_SUGGESTIONS === "undefined" ? [] : ROVER_REVIEWED_SUGGESTIONS;

  function reset() {
    field.setCustomValidity("");
    get("public-handoff").hidden = true;
    get("public-github").removeAttribute("href");
    get("public-copy-help").open = false;
    get("public-body").value = "";
    get("public-copy-message").textContent = "";
  }

  get("public-form").addEventListener("input", reset);
  get("public-form").addEventListener("submit", (event) => {
    event.preventDefault();
    reset();
    const suggestion = field.value.trim();
    if (!suggestion) {
      field.setCustomValidity("Enter your suggestion first.");
      field.reportValidity();
      return;
    }
    const topic = get("public-topic").value;
    const url = new URL(issuer + "new");
    url.searchParams.set("title", "Project Rover suggestion · " + topic);
    const body = "Topic: " + topic + "\n\n" + suggestion;
    url.searchParams.set("body", body);
    const needsCopy = url.href.length > 1950;
    if (needsCopy) url.searchParams.delete("body");
    get("public-body").value = body;
    get("public-copy-help").open = needsCopy;
    get("public-next").textContent = needsCopy
      ? "Copy the issue body below. Open GitHub, paste the text, and choose Create to submit it."
      : "Your draft is ready. Choose Create on GitHub to save it with your account and the submission date.";
    get("public-github").href = url.href;
    get("public-handoff").hidden = false;
    get("public-github").focus();
  });

  get("public-copy").addEventListener("click", async () => {
    const body = get("public-body");
    try {
      await navigator.clipboard.writeText(body.value);
      get("public-copy-message").textContent = "Issue body copied.";
    } catch {
      body.focus();
      body.select();
      get("public-copy-message").textContent = "Use your browser’s Copy command to copy the selected text.";
    }
  });

  function node(tag, classname, content) {
    const el = document.createElement(tag);
    if (classname) el.className = classname;
    el.textContent = content;
    return el;
  }

  let nextPage = null;
  let known = new Set();
  let pageUrls = new Set();
  let busy = false;

  async function loadLog(fresh) {
    const url = fresh ? ROVER_ISSUES_API.first : nextPage;
    if (!url || busy || (!fresh && pageUrls.has(url))) return;
    busy = true;
    const load = get("public-load"), older = get("public-older"), log = get("public-log");
    const status = get("public-log-status");
    load.disabled = older.disabled = true;
    status.textContent = "Loading the GitHub submission log…";
    status.dataset.error = "false";
    try {
      const {issues, following} = await ROVER_ISSUES_API.read(url);
      const ids = fresh ? new Set() : new Set(known);
      const fragment = document.createDocumentFragment();
      for (const issue of issues) {
        const recognized = /^Project Rover suggestion · (General|Design|Build|Testing|Website)$/.test(issue.title) ||
          issue.title === "Project Rover suggestion (encrypted)" || issue.title === "Project Rover suggestion";
        if (issue.pull_request || !recognized || !Number.isSafeInteger(issue.number) || issue.number <= 0 ||
            ids.has(issue.number) || typeof issue.user?.login !== "string" ||
            !/^[a-zA-Z0-9-]+(?:\[bot\])?$/.test(issue.user.login) || !Number.isFinite(Date.parse(issue.created_at))) continue;
        const item = document.createElement("div");
        item.className = "idea-log-row";
        const link = node("a", "", "Issue #" + issue.number);
        link.href = issuer + issue.number;
        const who = node("span","idea-author-badge","@" + issue.user.login);
        const date = node("time","idea-dates", new Intl.DateTimeFormat(undefined,
          {dateStyle:"medium",timeStyle:"short"}).format(new Date(issue.created_at)));
        date.dateTime = issue.created_at;
        item.append(link, who, date);
        fragment.append(item);
        ids.add(issue.number);
      }
      if (fresh) { log.replaceChildren(); pageUrls = new Set(); }
      log.append(fragment);
      pageUrls.add(url);
      known = ids;
      nextPage = following && !pageUrls.has(following) ? following : null;
      older.hidden = !nextPage;
      load.textContent = "Refresh submission log";
      status.textContent = ids.size ? ids.size + (ids.size === 1 ? " submission loaded." : " submissions loaded.") :
        (nextPage ? "No suggestions in the issues loaded so far." : "No submitted suggestions found.");
    } catch (error) {
      status.dataset.error = "true";
      status.textContent = (error.message?.startsWith("GitHub ") ? error.message :
        "The submission log could not be loaded.") + " The GitHub review queue is linked above.";
    } finally {
      busy = false;
      load.disabled = older.disabled = false;
    }
  }
  get("public-load").addEventListener("click", () => loadLog(true));
  get("public-older").addEventListener("click", () => loadLog(false));

  const list = get("public-reviewed");
  const approved = templates.filter((entry) => Number.isSafeInteger(entry.issue) &&
    entry.issue > 0 && typeof entry.handle === "string" && /^[\w-]+$/.test(entry.handle) &&
    [entry.title, entry.summary, entry.topic, entry.status].every((value) => typeof value === "string" && value.trim()) &&
    Number.isFinite(Date.parse(entry.submittedAt))).sort((a,b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt));
  if (!approved.length) return;
  list.replaceChildren();
  for (const entry of approved) {
    const card = document.createElement("article");
    card.className = "saved-idea";
    const tags = document.createElement("div");
    tags.className = "idea-badges";
    tags.append(node("span","idea-author-badge","@" + entry.handle),
      node("span","idea-topic-badge",entry.topic), node("span","idea-state-badge",entry.status));
    const stamp = node("time","idea-dates",new Intl.DateTimeFormat(undefined,{dateStyle:"medium",timeStyle:"short"}).format(new Date(entry.submittedAt)));
    stamp.dateTime = entry.submittedAt;
    const link = node("a","","View issue #" + entry.issue);
    link.href = issuer + entry.issue;
    card.append(node("h3","",entry.title), tags, stamp, node("p","idea-entry-text",entry.summary), link);
    list.append(card);
  }
})();
