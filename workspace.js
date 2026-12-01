"use strict";

(() => {
  const root = document.body.dataset.root || "";
  const section = document.body.dataset.section || "";
  const pages = [
    ["home", "Workspace", "index.html"],
    ["design", "Design", "design/index.html"],
    ["planning", "Planning", "planning/index.html"],
    ["presentation", "Presentation", "presentation/index.html"],
    ["roadmap", "Roadmap", "roadmap.html"],
    ["checklist", "To-do", "checklist.html"],
    ["changelog", "Changelog", "changelog.html"],
    ["suggestions", "Suggestions", "suggestions.html"]
  ];
  const header = document.querySelector("[data-workspace-header]");
  const footer = document.querySelector("[data-workspace-footer]");
  const link = (href, label, className) => {
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.textContent = label;
    if (className) anchor.className = className;
    return anchor;
  };

  if (header && !header.querySelector(".site-nav")) {
    const bar = document.createElement("div");
    bar.className = "masthead";
    const brand = link(root + "index.html", "Project Rover", "brand");
    const symbol = document.createElement("span");
    symbol.className = "rover-symbol";
    symbol.setAttribute("aria-hidden", "true");
    symbol.innerHTML = '<svg viewBox="0 0 46 30" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m4 16 6-7h17l5 5h9v6h-3M6 20H3v-4m14 4h3m8 0h3M19 9V5h5"/><circle cx="11" cy="20" r="4"/><circle cx="24" cy="20" r="4"/><circle cx="35" cy="20" r="4"/></svg>';
    brand.prepend(symbol);
    const find = link(root + "search.html", "Search", "find-page");
    const searchIcon = document.createElement("span");
    searchIcon.setAttribute("aria-hidden", "true");
    searchIcon.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="6.4"/><path d="m15 15 6 6"/></svg>';
    find.prepend(searchIcon);
    if (section === "search") find.setAttribute("aria-current", "page");
    bar.append(brand, find);
    const navigation = document.createElement("nav");
    navigation.className = "site-nav";
    navigation.setAttribute("aria-label", "Project navigation");
    for (const [id, title, path] of pages) {
      const anchor = link(root + path, title);
      if (id === section) anchor.setAttribute("aria-current", "page");
      navigation.append(anchor);
    }
    header.append(bar, navigation);
  }
  if (footer && !footer.children.length) {
    const byline = document.createElement("span");
    byline.textContent = "Tim · 2026 Senior Robotics Project";
    footer.append(byline, link("https://github.com/tklassy/ProjectRover", "GitHub repository"));
  }
})();
