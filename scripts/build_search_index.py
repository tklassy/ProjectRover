"""Rebuild the offline, public workspace index. Run with Python 3 from any directory."""

import json
import re
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
HOMES = ("index.html", "design.html", "roadmap.html", "checklist.html", "changelog.html", "documents.html")
# Common workshop terms that do not appear in some formal chapter titles.
ALIASES = {
    "design.html": "figure gallery rolling platform robotic arm controller architecture operator console budget chassis layout power distribution docking interface task engine",
    "design/cost-and-procurement.html": "budget costs prices bill of materials BOM",
    "design/mobility.html": "motors tires tyres wheels gearbox suspension",
    "design/power-and-docking.html": "charging charger docking battery power rails",
    "design/verification.html": "acceptance matrix requirement IDs verification tests",
    "planning/requirements-verification.html": "acceptance verification matrix",
    "planning/product-backlog.html": "backlog to-do tasks stories",
    "planning/engineering-decisions.html": "decision log trade-offs",
    "planning/proposed-sprints.html": "sprint plan schedule",
}
VOID = set("area base br col embed hr img input link meta param source track wbr".split())
SKIP = {"nav", "footer", "script", "style", "form", "textarea", "button", "noscript", "details"}
SKIP_CLASSES = {"plan-return", "slide-foot", "speaker-notes", "chapter-nav", "eng-directory"}


class Element:
    def __init__(self, tag, attrs):
        self.tag = tag
        self.attrs = dict(attrs)
        self.children = []

    def elements(self, tags):
        for child in self.children:
            if isinstance(child, Element):
                if child.tag in tags:
                    yield child
                yield from child.elements(tags)

    def first(self, tags):
        return next(self.elements(tags), None)

    def text(self, omit=frozenset()):
        cls = set(self.attrs.get("class", "").split())
        if self.tag in SKIP or cls & SKIP_CLASSES or self.tag in omit:
            return ""
        words = (c.text(omit) if isinstance(c, Element) else c for c in self.children)
        return " ".join(" ".join(words).split())


class Tree(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=True)
        self.root = Element("document", [])
        self.stack = [self.root]
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        child = Element(tag, attrs)
        self.stack[-1].children.append(child)
        if tag not in VOID:
            self.stack.append(child)

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return

    def handle_data(self, text):
        self.stack[-1].children.append(text)


def excerpt(text, limit=210):
    if len(text) <= limit:
        return text
    return text[:limit].rsplit(" ", 1)[0].rstrip(" ,.-") + "…"


def keywords(text):
    words = re.findall(r"[\w]+(?:[-.][\w]+)*", text.lower())
    return " ".join(dict.fromkeys(words))


def record(title, area, page, url, summary="", full_text=""):
    return {"title": title, "area": area, "page": page, "url": url,
            "summary": excerpt(summary), "terms": keywords(full_text)}


def page_records(path):
    url = path.relative_to(ROOT).as_posix()
    area = {"design": "Design", "planning": "Planning", "presentation": "Presentation"}.get(
        url.split("/")[0], "Workspace")
    if url == "design.html":
        area = "Design"
    if url == "checklist.html":
        area = "To-do"
    dom = Tree(path.read_text(encoding="utf-8")).root
    main = dom.first({"main"})
    if main is None or main.first({"h1"}) is None:
        raise ValueError(f"Missing main or page title in {url}")
    name = main.first({"h1"}).text()
    description = next((m.attrs.get("content", "") for m in dom.elements({"meta"})
                        if m.attrs.get("name") == "description"), "")
    first_p = main.first({"p"})
    intro = description or (first_p.text() if first_p else "")
    yield record(name, area, "", url, intro, ALIASES.get(url, ""))
    if area == "Presentation":
        for slide in main.elements({"article"}):
            ident = slide.attrs.get("id", "")
            heading = slide.first({"h2"})
            if not re.fullmatch(r"slide-\d+", ident) or heading is None:
                continue
            content = next((el for el in slide.elements({"div", "section"})
                            if "slide-content" in el.attrs.get("class", "").split()), None)
            details = content.text() if content else ""
            yield record(heading.text(), area, f"Slide {ident.split('-')[1]}",
                         f"{url}#{ident}", details, details)
        return
    for section in main.elements({"section", "article"}):
        heading = section.first({"h2", "h3"})
        if heading is None:
            continue
        ident = section.attrs.get("id") or heading.attrs.get("id")
        if not ident or "eng-directory" in section.attrs.get("class", "").split():
            continue
        p = section.first({"p"})
        details = section.text({"h2", "h3"})
        yield record(heading.text(), area, name, f"{url}#{ident}", p.text() if p else details, details)
    for row in main.elements({"tr"}):
        ident = row.attrs.get("id")
        cells = [child.text() for child in row.children
                 if isinstance(child, Element) and child.tag in {"th", "td"}]
        if not ident or len(cells) < 2:
            continue
        label = cells[0]
        if re.fullmatch(r"[A-Z]+-\d+", label) and len(cells) == 4:
            label = f"{label} · {cells[2]}"
        yield record(label, area, name, f"{url}#{ident}", " ".join(cells[1:]), row.text())


def build():
    files = [ROOT / name for name in HOMES]
    for folder in ("design", "planning", "presentation"):
        files.extend(sorted((ROOT / folder).glob("*.html")))
    result = [entry for path in files for entry in page_records(path)]
    # Checklist rows are built by the browser. Include only the checked-in public
    # story text, independent of any local progress, identity or evidence fields.
    script = (ROOT / "data" / "checklist.js").read_text(encoding="utf-8-sig")
    stories = json.loads(script.split("=", 1)[1].strip().removesuffix(";"))
    for story in stories:
        result.append(record(f"{story['id']} · {story['title']}", "To-do", "Build checklist",
                             f"checklist.html#story-{story['id']}", story["outcome"],
                             " ".join([story["title"], story["outcome"], story["acceptance"]])))
    # The private suggestion interface has a public directory entry only.
    # Never crawl its body, storage, submitted text or external services.
    result.append(record("Suggestions", "Workspace", "", "suggestions.html",
                         "Send Tim a project idea, find the dated submission log and reviewed suggestions, or open the encrypted notes and owner inbox."))
    urls = [item["url"] for item in result]
    if len(urls) != len(set(urls)):
        raise ValueError("Multiple search records point to the same destination")
    destination = ROOT / "data" / "search-index.js"
    payload = json.dumps(result, ensure_ascii=False, indent=2)
    destination.write_text("window.ROVER_SEARCH = " + payload + ";\n", encoding="utf-8")
    print(f"Indexed {len(result)} public pages, sections, slides and build items")


if __name__ == "__main__":
    build()
