Live Page:

https://tklassy.github.io/ProjectRover

Github Repo:

https://github.com/tklassy/ProjectRover/

# Project Rover

Tim's senior robotics project begins with a manually driven six-wheel cargo rover. The website is the working source for the engineering design, planning records, presentation and project history.

## Open the workspace

Open `index.html` or serve the repository root with a static HTTP server. No build step is required. The published address and local file view can have separate browser storage. Use the hosted workspace consistently for drafts; move a reviewed export or backup when changing devices.

## Work areas

| Location | Contents |
| --- | --- |
| `index.html`, `documents.html`, `search.html` | Workspace, categorized directory and search |
| `design/`, `design.html` | Engineering handbook and original figure gallery |
| `planning/` | Planning records, proposed sprints, budget, backlog, ownership, risks and decision log |
| `presentation/` | Native 18-slide design review with presenter notes |
| `roadmap.html` | Phases and exit criteria |
| `checklist.html`, `data/checklist.js` | Dated to-do list and versioned task records |
| `suggestions.html` | Submit and browse project ideas through public GitHub issues |
| `changelog.html` | Dated record of design, website and build changes |
| `workspace.js`, `styles.css` | Shared navigation, links and course-site styling |

## Maintain the project

1. Revise engineering decisions in the relevant pages under `design/`. Update related requirements and stories under `planning/`. Link the exact chapter or story when referring to it in the roadmap or presentation.
2. Use **Add a to-do** on the to-do page for newly accepted work. Enter its date, phase and acceptance criteria. Existing tasks keep their IDs and previously saved drafts. Select **Verified** only with a recorded date and test evidence.
3. Browser task edits and additions are local drafts. To make them part of the shared website, export the checklist, review it and commit the resulting `data/checklist.js`. Merge by task ID if the shared version changed after opening the page. Preserve the original evidence dates.
4. To record a change, add a dated section to `changelog.html` or append an entry under the matching date. Record demonstrated hardware performance only after an observed test.
5. After changing page text, run `python scripts/build_search_index.py` with Python 3.9 or later and commit the refreshed search index. The index covers public chapters, slides and versioned to-do data.

## Print editions

The three PDFs under `assets/` are downloadable print editions of the native design handbook, planning records and design review. Their existing URLs still work. Edit the HTML and refresh the corresponding print edition when the content changes.

