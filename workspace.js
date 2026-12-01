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
    const notices = document.createElement("div");
    notices.className = "notices";
    footer.id = "development-notice";
    const noticeText = [
      ["ai-notice", "Vibe Coding Development Notice", "I estimate that about 95% of this website’s code was vibe coded with AI. I also use AI to draft documentation, explain unfamiliar code, and work through bugs."],
      ["purpose-notice", "Purpose of the Project", "My goal is to learn robotics through hands-on work and AI-assisted development. I’ll design, build, and test Rover myself, use AI to explore options, and verify the results with measurements and bench tests."]
    ];
    for (const [type, heading, copy] of noticeText) {
      const notice = document.createElement("section");
      notice.className = "notice " + type;
      const title = document.createElement("h2");
      title.textContent = heading;
      const paragraph = document.createElement("p");
      paragraph.textContent = copy;
      notice.append(title, paragraph);
      notices.append(notice);
    }
    const meta = document.createElement("div");
    meta.className = "footer-meta";
    const byline = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = "Project Rover";
    const owner = document.createElement("span");
    owner.textContent = "Tim · Personal senior robotics project";
    byline.append(name, owner);
    const links = document.createElement("div");
    links.className = "footer-links";
    links.append(link(root + "documents.html", "Page directory"), link("https://github.com/tklassy/ProjectRover", "GitHub repository"));
    meta.append(byline, links);
    footer.append(notices, meta);
  }
})();
