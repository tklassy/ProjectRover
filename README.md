Live Page:

https://tklassy.github.io/ProjectRover

Github Repo:

https://github.com/tklassy/ProjectRover/

# Project Rover

A personal senior robotics project by Timothy Klascius. The first useful machine is a manually driven six-wheel cargo rover. The site collects the engineering design, phased roadmap, verification checklist, planning workbook, design review and dated changelog.

## Open the website

Open `index.html` directly, or serve this directory with a static file server. There is no build step. Styles, illustrations, scripts and all three PDF snapshots are included. The editable Google documents open with their existing access settings.

## Maintain the build checklist

The 14 stories in `data/checklist.js` are the shared version of the build checklist. Each has an ID, phase, outcome, acceptance criteria, status, evidence reference and date. Preserve IDs when revising a story.

1. Open a story under **Build checklist** and update its status. Enter a dated evidence reference before marking the story verified.
2. Choose **Save in this browser**. The draft is local to this browser and website address.
3. Choose **Export checklist**, inspect the resulting `checklist.js`, and replace `data/checklist.js` with the reviewed copy. Commit the change with the supporting test reference. If someone else edited the source since you opened it, merge the changes by story ID before committing.
4. Add a dated entry to `changelog.html` when a design decision, verified result or milestone changes. Update the corresponding PDF after changing an editable project document.

The release contains planning evidence only. The first engineering test is one restrained drive wheel with encoder feedback, current measurements and a controlled command-loss stop.

## Contents

| Path | Purpose |
| --- | --- |
| `index.html` | Project overview, AI development notice and learning objective |
| `design.html`, `gallery.js` | Interactive gallery of nine design figures and concept views |
| `roadmap.html` | Four proposed core phases, the household extension and acceptance evidence |
| `checklist.html`, `site.js` | Interactive build tracker |
| `changelog.html` | Dated revisions to the project record |
| `documents.html` | Current Google design, planning workbook, slides and PDF snapshots |
| `styles.css`, `redirect.js` | Shared styling and compatibility with earlier homepage bookmarks |
| `data/checklist.js` | Versioned backlog and acceptance evidence |
| `assets/` | Project illustrations, operator mockup and three reference PDFs |

The [merged design Google Doc](https://docs.google.com/document/d/10ysQoFftK97Vnf840fl1hXqdk8Ph-ndKSPi7lo60zaU/edit) is the current engineering design. The bundled editions in `assets/` are printable snapshots. Existing Google sharing and GitHub Pages settings are managed separately.
