# project-setup: improvement log

Written by Phase 11b at the end of each run. Entries marked `accepted` are applied to
SKILL.md or references/templates.md; `rejected` entries keep their reason so they aren't
proposed again. Format: references/templates.md section 11.


### 2026-12-08: Workspace with no repos but planning docs falls between two shapes
- Shape: workspace (non-git, no child repos, planning docs only), setup
- Observation: 0a defines "workspace with no child repos" (notes folder) and "greenfield" separately. A client workspace in planning has both traits, and the workspace template has no Status section, so open decisions and blockers had nowhere to go until the repo template's Status was borrowed.
- Proposed edit: SKILL.md 0a, add: "Workspace with no repos but a brief or plan: use the workspace template plus the Status section from template 2." templates.md section 1: add an optional `## Status (<date>)` block.
- Status: accepted

### 2026-12-08: Status template should require "what may start today" and "no build commands"
- Shape: workspace, planning stage, setup
- Observation: the greenfield fresh-session test asks "what may you start today?" and "how to build and test", but the Status template only prompts for decisions, blockers and what not to start. The first test scored 7/9 for exactly these two gaps.
- Proposed edit: templates.md section 2 Status: add lines "Can start without <blocker>: <…>" and "No repos yet, so no build, test or lint commands" (when true).
- Status: accepted

### 2026-12-08: pii-export for single-user workspaces that will receive client lists
- Shape: workspace, single user, setup
- Observation: pii-export is described only under the team target, and README says workspaces get it via `gh`. A solo workspace expecting client attendee lists also needs `redact` mode; it was copied locally from the skill folder, plus an allow rule for `redact`.
- Proposed edit: SKILL.md Phase 5 Permissions bullet: "If the project will receive client lists with personal data, offer to copy pii-export into `scripts/` (redact mode needs no database) and allow `Bash(node scripts/pii-export.mjs redact *)`."
- Status: accepted

### 2026-12-08: Ask for the project's shared Google Drive folder
- Shape: workspace, setup
- Observation: client projects usually have a shared Drive folder, and the skill never asked for it, so sessions didn't know where client files live. Such folders can be large and messy, so reading them must be opt-in.
- Proposed edit: SKILL.md 0e, question 6 (URL or skip; record in the workspace map and run log; ask before reading). templates.md section 1 workspace map line and section 10 run-log header.
- Status: accepted (requested by the user)
