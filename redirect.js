"use strict";

// Preserve bookmarks from the original one-page project site.
const routes = {
  "#design": "design.html", "#design-view": "design.html#design-view",
  "#roadmap": "roadmap.html", "#checklist": "checklist.html",
  "#changelog": "changelog.html", "#documents": "documents.html"
};
function openLegacyLink() {
  const fragment = window.location.hash;
  const page = /^#story-B\d{2}$/.test(fragment) ? "checklist.html" + fragment : routes[fragment];
  if (page) window.location.replace(page);
}
openLegacyLink();
window.addEventListener("hashchange", openLegacyLink);
