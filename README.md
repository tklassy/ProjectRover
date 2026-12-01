Live Page:

https://tklassy.github.io/ProjectRover/#changelog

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
4. Add a dated entry to the changelog in `index.html` when a design decision, verified result or milestone changes. Update a PDF snapshot when a new baseline is adopted.

The release contains planning evidence only. The first engineering test is one restrained drive wheel with encoder feedback, current measurements and a controlled command-loss stop.

## Contents

| Path | Purpose |
| --- | --- |
| `index.html`, `styles.css`, `site.js` | Responsive notebook and interactive tracker |
| `data/checklist.js` | Versioned backlog and acceptance evidence |
| `assets/` | Project illustrations, operator mockup and three reference PDFs |

The website is prepared for owner-controlled publication from the repository root. This source does not enable a hosting service or change access to the Google files.
