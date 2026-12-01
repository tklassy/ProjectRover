"use strict";

(() => {
  const form = document.getElementById("workspace-search");
  const field = document.getElementById("search-query");
  const area = document.getElementById("search-area");
  const list = document.getElementById("search-results");
  const message = document.getElementById("search-status");
  const examples = document.getElementById("search-start");
  const more = document.getElementById("search-more");
  const step = 20;
  let results = [];
  let shown = 0;

  function normalize(text) {
    return text.normalize("NFKD").toLowerCase()
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[\u2010-\u2015\u2212]/g, "-")
      .replace(/[^\p{L}\p{N}-]+/gu, " ").trim();
  }

  if (!Array.isArray(window.ROVER_SEARCH)) {
    form.hidden = true;
    examples.hidden = false;
    message.textContent = "The search index could not load. You can still browse the page directory.";
    return;
  }
  const catalog = window.ROVER_SEARCH.map(entry => ({
    entry,
    heading: normalize(entry.title),
    parent: normalize(entry.page),
    summary: normalize(entry.summary),
    terms: normalize(entry.terms)
  }));

  function rank(item, query, words) {
    let score = 0;
    for (const word of words) {
      const exactWord = item.heading.split(" ").includes(word);
      if (exactWord) score += 12;
      else if (item.heading.includes(word)) score += 8;
      else if (item.summary.includes(word)) score += 4;
      else if (item.terms.includes(word)) score += 2;
      else if (item.parent.includes(word)) score += 1;
      else return -1;
    }
    if (query) {
      if (item.heading === query) score += 50;
      else if (item.heading.startsWith(query)) score += 15;
      else if (item.heading.includes(query)) score += 7;
    }
    if (!item.entry.url.includes("#")) score += 1;
    return score;
  }

  function appendResults() {
    const end = Math.min(shown + step, results.length);
    for (const result of results.slice(shown, end)) {
      const row = document.createElement("li");
      const context = document.createElement("small");
      context.textContent = [result.area, result.page].filter(Boolean).join(" / ");
      const title = document.createElement("strong");
      const link = document.createElement("a");
      link.href = result.url;
      link.textContent = result.title;
      title.append(link);
      row.append(context, title);
      if (result.summary) {
        const p = document.createElement("p");
        p.textContent = result.summary;
        row.append(p);
      }
      list.append(row);
    }
    shown = end;
    more.hidden = shown >= results.length;
    if (results.length) {
      const noun = results.length === 1 ? "result" : "results";
      message.textContent = shown === results.length ? results.length + " " + noun :
        "Showing " + shown + " of " + results.length + " results";
    }
  }

  function run() {
    const query = normalize(field.value);
    const words = [...new Set(query.split(" ").filter(Boolean))];
    list.replaceChildren();
    message.textContent = "";
    more.hidden = true;
    examples.hidden = Boolean(query || area.value);
    shown = 0;
    results = [];
    if (!examples.hidden) return;
    results = catalog.filter(item => !area.value || item.entry.area === area.value)
      .map(item => ({entry: item.entry, score: rank(item, query, words)}))
      .filter(item => item.score >= 0)
      .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
      .map(item => item.entry);
    if (results.length) appendResults();
    else message.textContent = "No matching pages or records. Try fewer words or select all areas.";
  }

  function rememberQuery() {
    const url = new URL(window.location.href);
    const query = field.value.trim();
    if (query) url.searchParams.set("q", query); else url.searchParams.delete("q");
    if (area.value) url.searchParams.set("area", area.value); else url.searchParams.delete("area");
    try { window.history.replaceState(null, "", url); } catch { /* Some local-file browsers disallow rewriting the URL. */ }
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    run();
    rememberQuery();
  });
  field.addEventListener("input", run);
  area.addEventListener("change", () => { run(); rememberQuery(); });
  more.addEventListener("click", appendResults);
  const initial = new URLSearchParams(window.location.search);
  field.value = initial.get("q") || "";
  area.value = Array.from(area.options).some(option => option.value === initial.get("area")) ?
    initial.get("area") : "";
  run();
})();
