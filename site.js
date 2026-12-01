"use strict";

const views = {
  platform: ["Rolling platform", "rover-concept.png", "Annotated chassis with LiDAR position, arm mount, cargo tray and articulated drive.", "Six driven wheels and a removable tray give the base a useful first job. Proposed wheel diameter is 8–10 in. Chassis envelope, suspension geometry and gearing await a measured load and bench trials."],
  control: ["Controller architecture", "control-architecture.png", "Architecture drawing separating high-level planning from local embedded control.", "The proposed Raspberry Pi 5 handles mapping, perception and task state. The ESP32 handles encoder feedback, drive regulation and local faults. The rover should stop locally if fresh commands stop arriving."],
  arm: ["Robotic arm", "arm-concept.png", "Illustrative articulated arm with gripper, wrist camera and optional vertical travel.", "Manual pickups at a known station come before autonomous retrieval. Evaluate a padded gripper with object mass, reach, pose and base stability recorded together."],
  console: ["Operator console", "operator-console.png", "Proposed operator console layout with sample status and controls.", "The console would expose manual drive, job state, telemetry and a reason for any stop. The displayed values illustrate the interface. Physical telemetry is pending."],
  budget: ["Estimated budget", "budget-ranges.png", "Chart showing historical low and high estimated costs grouped by subsystem.", "The 14 historical line items total $1,200–$2,230 for the full concept. The estimate assumes existing Ryobi batteries and a 3D printer. A dated Phase 1 bill of materials and one-wheel bench decision come before a full drivetrain purchase."]
};

document.querySelectorAll("[data-view]").forEach(button => {
  button.addEventListener("click", () => {
    const [name, file, alt, copy] = views[button.dataset.view];
    const source = "assets/" + file;
    document.querySelectorAll("[data-view]").forEach(item => {
      item.classList.toggle("selected", item === button);
      item.setAttribute("aria-pressed", String(item === button));
    });
    const image = document.querySelector("#view-image");
    image.src = source;
    image.alt = alt;
    document.querySelector("#view-name").textContent = name;
    document.querySelector("#view-copy").textContent = copy;
    document.querySelector("#view-link").href = source;
    document.querySelector("#view-open").href = source;
  });
});

const allowed = ["Ready to plan", "Proposed", "In progress", "Verified"];
const storageKey = "project-rover-checklist-v1";
const phaseFilter = document.querySelector("#phase-filter");
const statusFilter = document.querySelector("#status-filter");
const note = document.querySelector("#storage-note");
let drafts = {};
let storageAvailable = true;
try {
  const raw = JSON.parse(localStorage.getItem(storageKey) || "{}");
  if (raw && typeof raw === "object" && !Array.isArray(raw)) drafts = raw;
} catch { storageAvailable = false; }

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
  detail.append(line("Outcome", item.outcome), line("Acceptance", item.acceptance));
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
  const items = window.ROVER_CHECKLIST;
  const visible = items.filter(item =>
    (phaseFilter.value === "all" || item.phase === Number(phaseFilter.value)) &&
    (statusFilter.value === "all" || current(item).status === statusFilter.value));
  const board = document.querySelector("#stories");
  const cards = visible.map(storyCard);
  board.replaceChildren(...cards);
  if (!cards.length) board.append(element("p", "", "No stories match these filters."));
  const verified = items.filter(item => current(item).status === "Verified").length;
  document.querySelector("#count").textContent = visible.length + " of " + items.length + " stories · " + verified + " verified";
  const edited = items.filter(item => current(item) !== item).length;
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
  const records = window.ROVER_CHECKLIST.map(current);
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

render();
