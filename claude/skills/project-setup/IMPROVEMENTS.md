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

### 2026-12-11: Remote-tracking refs can be weeks stale; Phase 3 trusted them
- Shape: workspace (two child repos), Next.js + .NET, setup
- Observation: Phase 3's probes read `origin/<branch>` without fetching. Locally FE `main` and `development` looked identical; after `git fetch` development was 18 commits ahead, two branches were new and many were deleted. The branch facts would have been wrong.
- Proposed edit: SKILL.md ground rules: allow `git fetch --prune` (updates remote-tracking refs only; never pull/merge/checkout). Phase 3: "Fetch first, or compare with `git ls-remote` if fetching isn't allowed."
- Status: accepted

### 2026-12-11: Child CLAUDE.md may be current only on a branch that isn't checked out
- Shape: workspace, setup
- Observation: the child repos were checked out on `main`, but their CLAUDE.md files are maintained on `development` (where the code is). Reading the working-tree copies gave stale roles, test paths and features.
- Proposed edit: SKILL.md 0b/Phase 2: once Phase 3 names the current branch, read child context files with `git show origin/<branch>:CLAUDE.md` and note any working-tree/branch mismatch. Template 1: a line telling sessions to read the current branch, not the working tree, when the checkout lags.
- Status: accepted

### 2026-12-11: CI detection misses Azure DevOps (and other non-GitHub pipelines)
- Shape: workspace, Azure DevOps, setup
- Observation: Phase 1/3 glob only `.github/workflows/` and `.gitlab-ci.yml`. The deploy facts here were in `azure-pipelines.yml` (branch conditions per stage, Dev DB migrations on push). The timeout check also names only GitHub's `timeout-minutes`.
- Proposed edit: Phase 1 CI glob: add `azure-pipelines.yml`, `bitbucket-pipelines.yml`, `Jenkinsfile`, `.circleci/`. Phase 3: read stage `condition:` lines for branch→env mapping and look for migration steps. Phase 6: timeout keys per system (`timeout-minutes`, `timeoutInMinutes`, `timeout:`).
- Status: accepted

### 2026-12-11: Workspace-level project skills don't load from a child-repo session
- Shape: workspace (one child team repo), docs/skills kit, setup
- Observation: the skill doesn't say where workflow skills go in a workspace. Put at the root, they are not loaded when a session starts inside the child repo; put in the child, they are committed to a team repo. Had to decide ad hoc and add a "start sessions at the root" line.
- Proposed edit: SKILL.md Phase 9 Skills bullet: "Workspace: skills that use workspace-only paths go in the root `.claude/skills/`, and the root CLAUDE.md says to start sessions at the root. Skills the whole team needs go in the child repo." templates.md section 1 Project: optional "Start sessions here" line.
- Status: accepted

### 2026-12-11: A team child repo's CLAUDE.md must not point at workspace-only files
- Shape: workspace, child team repo, setup
- Observation: template 2 always includes the `memory/` pointer and the Tools section pointing at `TOOLS.md`. In a shared child repo those paths exist only in the owner's workspace, so teammates get dead pointers. They were left out by hand.
- Proposed edit: templates.md section 2: "Team repo: omit the memory line and point the Tools section at nothing outside the repo; keep both in the workspace root file."
- Status: accepted

### 2026-12-11: The Drive question can't be asked as AskUserQuestion
- Shape: workspace, setup
- Observation: 0e question 6 has one real option (skip) plus a free-text URL, and AskUserQuestion rejects single-option questions, so the call failed and the question had to be dropped.
- Proposed edit: SKILL.md 0e question 6: "Ask in plain text alongside the AskUserQuestion call (or in the Phase 4 summary), not as an option list."
- Status: accepted

### 2026-12-29: Long PDF specs are silently cut at 80 pages by the Drive text extract
- Shape: workspace (two child repos), React + Symfony, setup
- Observation: the Drive connector's text for a 319-page spec stopped at page 80 without saying so. Drafting from it would have missed 13 of 18 chapters.
- Proposed edit: SKILL.md Phase 4 step 2: "For a PDF from Drive, compare the extract with its table of contents or `pdfinfo` page count; if short, download the file and use `pdftotext -layout`, split by chapter into `docs/` with an INDEX."
- Status: accepted

### 2026-12-29: No step checks that documented commands run on this machine
- Shape: workspace, repos written by a developer on another OS, setup
- Observation: the READMEs had another machine's paths and needed services the user doesn't have. Running the checks on a `git archive` copy showed what works here, but the ground rules forbid installing or running tests.
- Proposed edit: SKILL.md ground rules: allow installs and checks on a temporary `git archive` copy, never in the clone. Phase 3: "List which commands can't run here and what they need."
- Status: accepted

### 2026-12-29: `gh repo clone` can fail where the user's SSH host alias works
- Shape: workspace, setup
- Observation: the clone failed on the default SSH key; other projects' remotes showed the right host alias.
- Proposed edit: SKILL.md Phase 1: "Before cloning, check the remotes of sibling projects for an SSH host alias and use it."
- Status: accepted
