"use strict";

const allowed = ["Ready to plan", "Proposed", "In progress", "Verified"];
const storageKey = "project-rover-checklist-v1";
const addedTasksKey = "project-rover-added-tasks-v1";
const baselineDate = "2026-11-30";
const phaseFilter = document.querySelector("#phase-filter");
const statusFilter = document.querySelector("#status-filter");
const note = document.querySelector("#storage-note");
let drafts = {};
let addedTasks = [];
let storageAvailable = true;
try {
  const raw = JSON.parse(localStorage.getItem(storageKey) || "{}");
  if (raw && typeof raw === "object" && !Array.isArray(raw)) drafts = raw;
  const savedTasks = JSON.parse(localStorage.getItem(addedTasksKey) || "[]");
  if (Array.isArray(savedTasks)) addedTasks = savedTasks.filter(validTask);
} catch { storageAvailable = false; }

function validTask(item) {
  return item && typeof item.id === "string" && typeof item.title === "string" &&
    typeof item.acceptance === "string" && allowed.includes(item.status) &&
    Number.isInteger(item.phase) && item.phase >= 1 && item.phase <= 5 &&
    typeof item.addedOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.addedOn);
}

function allTasks() {
  const committedIds = new Set(window.ROVER_CHECKLIST.map(item => item.id));
  return [...window.ROVER_CHECKLIST, ...addedTasks.filter(item => !committedIds.has(item.id))];
}

function displayDate(value) {
  const parts = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {year: "numeric", month: "long", day: "numeric"}).format(new Date(parts[0], parts[1] - 1, parts[2]));
}

function localToday() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}

function current(item) {
  const change = drafts[item.id];
  if (!change || change.base !== [item.status, item.date, item.evidence].join("|") ||
      !allowed.includes(change.status) || typeof change.evidence !== "string" || typeof change.date !== "string") return item;
  return { ...item, status: change.status, date: change.date, evidence: change.evidence };
}

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}

function line(label, value) {
  const p = element("p");
  p.append(element("strong", "", label + " "), document.createTextNode(value));
  return p;
}

function field(caption, input) {
  const label = element("label", "", caption);
  label.append(input);
  return label;
}

function storyCard(item) {
  const state = current(item);
  const card = element("details", "story");
  card.id = "story-" + item.id;
  const summary = element("summary");
  const chip = element("span", "chip", state.status);
  if (state.status === "Ready to plan") chip.classList.add("ready");
  if (state.status === "Verified") chip.classList.add("verified");
  summary.append(element("span", "story-id", item.id), element("span", "story-title", item.title), chip);
  const detail = element("div", "detail");
  if (item.outcome) detail.append(line("Outcome", item.outcome));
  detail.append(line("Acceptance", item.acceptance));
  const form = element("form", "edit");
  const select = element("select");
  for (const value of allowed) select.add(new Option(value, value, false, value === state.status));
  const date = element("input");
  date.type = "date";
  date.value = state.date;
  const evidence = element("textarea");
  evidence.rows = 2;
  evidence.maxLength = 1500;
  evidence.value = state.evidence;
  const change = () => {
    const required = select.value === "Verified";
    evidence.required = required;
    date.required = required;
    evidence.setCustomValidity(required && !evidence.value.trim() ? "Add a reference to the observed test result." : "");
  };
  select.addEventListener("change", change);
  evidence.addEventListener("input", change);
  change();
  const save = element("button", "light-btn", "Save in this browser");
  save.type = "submit";
  form.append(field("Story status", select), field("Evidence date", date), field("Evidence reference or work note", evidence), save);
  form.addEventListener("submit", event => {
    event.preventDefault();
    change();
    if (!form.reportValidity()) return;
    const next = {status: select.value, date: date.value, evidence: evidence.value.trim(), base: [item.status,item.date,item.evidence].join("|")};
    try {
      const fresh = JSON.parse(localStorage.getItem(storageKey) || "{}");
      if (fresh && typeof fresh === "object" && !Array.isArray(fresh)) drafts = fresh;
    } catch { storageAvailable = false; }
    if (next.status === item.status && next.date === item.date && next.evidence === item.evidence) delete drafts[item.id];
    else drafts[item.id] = next;
    try { localStorage.setItem(storageKey, JSON.stringify(drafts)); }
    catch { storageAvailable = false; }
    render(item.id);
    note.textContent = storageAvailable ? "Saved in this browser · " + item.id : "Session only · export to retain changes";
  });
  detail.append(form);
  card.append(summary, detail);
  return card;
}

function render(focusId) {
  const items = allTasks();
  const visible = items.filter(item =>
    (phaseFilter.value === "all" || item.phase === Number(phaseFilter.value)) &&
    (statusFilter.value === "all" || current(item).status === statusFilter.value));
  const board = document.querySelector("#stories");
  board.replaceChildren();
  const groups = new Map();
  for (const item of visible) {
    const addedOn = item.addedOn || baselineDate;
    if (!groups.has(addedOn)) groups.set(addedOn, []);
    groups.get(addedOn).push(item);
  }
  for (const addedOn of [...groups.keys()].sort().reverse()) {
    const group = element("section", "todo-day");
    const heading = element("h2");
    const date = element("time", "", displayDate(addedOn));
    date.dateTime = addedOn;
    heading.append(date);
    group.append(heading, ...groups.get(addedOn).map(storyCard));
    board.append(group);
  }
  if (!visible.length) board.append(element("p", "", "No tasks match these filters."));
  const verified = items.filter(item => current(item).status === "Verified").length;
  document.querySelector("#count").textContent = visible.length + " of " + items.length + " tasks · " + verified + " verified";
  const edited = items.filter(item => current(item) !== item || !window.ROVER_CHECKLIST.some(source => source.id === item.id)).length;
  note.textContent = storageAvailable ? (edited ? edited + " browser edit" + (edited === 1 ? "" : "s") : "Repository baseline") : "Browser storage unavailable · export to retain edits";
  if (focusId) {
    const target = document.getElementById("story-" + focusId);
    if (target) { target.open = true; target.querySelector("summary").focus(); }
    else statusFilter.focus();
  }
}

phaseFilter.addEventListener("change", () => render());
statusFilter.addEventListener("change", () => render());
document.querySelector("#export").addEventListener("click", () => {
  const records = allTasks().map(current);
  const content = "window.ROVER_CHECKLIST = " + JSON.stringify(records, null, 2) + ";\n";
  const href = URL.createObjectURL(new Blob([content], {type: "text/javascript;charset=utf-8"}));
  const download = element("a");
  download.href = href;
  download.download = "checklist.js";
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(href), 3000);
  note.textContent = "Exported · review and commit as data/checklist.js";
});

const taskForm = document.querySelector("#new-task");
taskForm.elements.addedOn.value = localToday();
taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = taskForm.elements.title.value.trim();
  const acceptance = taskForm.elements.acceptance.value.trim();
  if (!title || !acceptance) {
    const field = taskForm.elements[!title ? "title" : "acceptance"];
    field.setCustomValidity("Enter a description.");
    field.reportValidity();
    field.addEventListener("input", () => field.setCustomValidity(""), {once:true});
    return;
  }
  const id = "T-" + Array.from(crypto.getRandomValues(new Uint8Array(6)), byte => byte.toString(16).padStart(2, "0")).join("");
  const item = {id, title, acceptance, phase: Number(taskForm.elements.phase.value), outcome: "", addedOn: taskForm.elements.addedOn.value, status: "Proposed", date: "", evidence: ""};
  try {
    const fresh = JSON.parse(localStorage.getItem(addedTasksKey) || "[]");
    if (Array.isArray(fresh)) addedTasks = fresh.filter(validTask);
  } catch { storageAvailable = false; }
  addedTasks.push(item);
  try { localStorage.setItem(addedTasksKey, JSON.stringify(addedTasks)); }
  catch { storageAvailable = false; }
  phaseFilter.value = statusFilter.value = "all";
  taskForm.reset();
  taskForm.elements.addedOn.value = localToday();
  taskForm.closest("details").open = false;
  render(id);
  note.textContent = storageAvailable ? "Task added in this browser." : "Task added for this session. Export to keep it.";
});

render();

function openStoryFromLink() {
  const match = /^#story-(B\d{2}|T-[a-f0-9]{12})$/.exec(location.hash);
  if (!match) return;
  const story = document.getElementById("story-" + match[1]);
  if (story) {
    story.open = true;
    story.scrollIntoView();
  }
}
openStoryFromLink();
window.addEventListener("hashchange", openStoryFromLink);
