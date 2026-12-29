---
name: project-setup
description: Set up a repo or a multi-repo workspace for Claude Code. Audits the project, then writes CLAUDE.md (or AGENTS.md + a slim CLAUDE.md for Claude + Gemini projects), .claude settings with secret and PII deny rules, thin project skills for each external system and recurring workflow, knowledge indexes, credential loading, a priorities file and workspace folder conventions. A team target makes the setup work for semi-technical users on Windows and macOS (Node launchers, no direnv, PII export rules) and can publish the workspace as a repo teammates clone. On re-runs it verifies, cleans up and optimises the existing setup (stale facts, drift, unused skills, bloat). Every run ends with a self-review of the setup and of this skill, logging proposed skill improvements.
argument-hint: "[path] [--refresh [section]]"
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, Agent, AskUserQuestion
disable-model-invocation: true
---

# Project setup

Goal: a project where a fresh Claude session knows within two minutes what the project is,
which branch holds current code, what deploys where, what it must never touch, where earlier
work lives, and which skill to load for each external system. Output must be **accurate,
terse and high-signal**. Every line earns its place: no boilerplate, no aspirations, nothing
inferable from the stack.

Templates for every file: [references/templates.md](references/templates.md). Read it in Phase 9.

Target: `$ARGUMENTS` path if given, else the current working directory. `--refresh <section>`
updates only that part of an existing setup (go straight to Phase 0c with "update sections").

Two modes, chosen in Phase 0c:
- **Setup**: no earlier run. Phases 0–11.
- **Maintenance**: the project has `.claude/project-setup.md` (the run log this skill writes).
  Phases 0, then M1–M4 below instead of 1–8, then 9–11. Each run should leave the setup
  smaller, truer and better used than it found it.

Before Phase 0, read this skill's `IMPROVEMENTS.md` (next to this file) if it exists and
apply any `accepted` entries not yet in this file: lessons from earlier runs.

## Ground rules

- Read-only until Phase 9. Bash is for probes only: `ls`, `find`, `git log/branch/remote/rev-list/show`,
  `git fetch --prune` (updates remote-tracking refs only), `grep`, `wc`. Never pull, merge,
  check out, run the project, install dependencies, run tests, commit or push.
- To prove that documented commands work here, install and run checks only on a temporary copy
  (`git archive origin/<b> | tar -x -C <tmp>`), never in the clone.
- Never print, cat or read secret material: `.env*` values, key files, `.secrets/`, `*.pem`,
  files named `*.pii.*`. Check existence with `ls`/`test -e`, and variable *names* with
  `grep -o '^[A-Z_]*='`.
- Grep before Read. Count reads against the Phase 1 cap.
- Ask the user only what the code can't answer, and batch questions into one AskUserQuestion
  call (max 4) per phase.
- **PM or builder:** if `<config>/team-onboard/log.md` has a `Role:` line, the user isn't a developer.
  Use the "PM or builder" wording below where there is one, and never use terms such as TDD, SRS or
  MCP with them. Every question says what it's about, why you're asking and what happens if they
  skip it, in two short sentences at most, with "Not sure" as an option and a safe default behind it.
- `<config>` below means `${CLAUDE_CONFIG_DIR:-~/.claude}`; resolve it once with
  `echo "${CLAUDE_CONFIG_DIR:-$HOME/.claude}"`. Never assume `~/.claude`.
- Read `<config>/CLAUDE.md` first. Don't repeat its rules in project files, and apply its
  style rules (for example no Markdown tables) to everything you write.

## Phase 0: Pre-flight

**0a. Shape.** Classify the target:
- `repo`: the target is a git repo.
- `monorepo`: a git repo with workspace markers (`turbo.json`, `nx.json`, `pnpm-workspace.yaml`,
  `workspaces` in package.json) or more than 4 package manifests.
- `workspace`: not a git repo, but holds child git repos and/or work folders (e.g. a client
  folder with repos plus investigation notes). Root CLAUDE.md covers the workspace; each child
  repo gets its own. With no child repos: skip Phases 3, 6, 7 and the TDD question, drop Audit
  Config, and offer a tidy-up in Phase 8 (loose files into topic folders, finished work to
  `archive/`; first grep live docs for links to moved files). If it also holds a brief or plan,
  add the Status section from template 2 (blockers, what may start today, no build commands).
- `greenfield`: no source code or manifests yet, and usually not a git repo: only a brief,
  handover or planning docs. Skip Phases 1–3 and 6. Take the planned layout, stack and
  constraints from the brief. Use the repo template with its Status section for open
  decisions and blockers. Add a 0e question: run `git init` and write a `.gitignore` now?
  PM or builder: "Shall I keep a history of changes in this folder, so we can undo mistakes? It stays
  on this computer."

**0b. Existing setup inventory** (existence only): `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`,
`.claude/settings.json`, `.claude/settings.local.json`, `.claude/skills/*/SKILL.md`, `.mcp.json`,
`.envrc`, `.secrets/`, `.gitignore`, `PRIORITIES.md`, `*/INDEX.md`, child-repo `CLAUDE.md`s.
Also the project's auto-memory: `autoMemoryDirectory` in `.claude/settings.local.json` (root and
each child repo) and the in-folder `memory/MEMORY.md` it points to; plus any memory still in
`<config>/projects/<slug>/memory/` (the target's slug and each child repo's slug).

**0c. Mode.**
- `.claude/project-setup.md` exists → **maintenance mode**. Read it: earlier runs, shape,
  decisions, and items the user declined (don't propose those again unless the facts behind
  them changed). Skip 0e unless the log lacks an answer. Go to M1.
- Else, if CLAUDE.md or AGENTS.md exists (hand-made or generated, e.g. by `/init`), ask: full
  rewrite, diff review before overwriting, or update named sections only. Existing
  hand-written rules are evidence: keep anything still true, and never drop an "Out of
  scope" or safety rule without saying so. PM or builder: don't ask; use diff review and say "This
  project already has instructions for Claude. I'll show you the changes before I save anything."

**0d. Companion skills (optional).** If other setup skills are installed (e.g. telemetry,
audit) and the project isn't wired up for them, mention it in one line and offer them at the end.

**0e. Questions** (one call). PM or builder: don't ask 1 or 2, and ask 5 only in its quoted wording. Use Claude only (unless `GEMINI.md`
exists), TDD off, and the team target: read team-target.md now, and builder-target.md for a builder. Log those
answers. Use the quoted wording for the rest.
1. Will Claude Code and Gemini CLI both work on this codebase? (multi-LLM → AGENTS.md mode)
2. Single-LLM only: TDD as the default? (on / off / ask per task). Multi-LLM is always on.
3. Do you have a brief, SRS, PRD or handover doc to factor in? (path or skip)
   "Do you have a document that says what this project should do? It helps me get the facts right; you can skip this."
4. Repo mode only: shared with a team? Solo → `memory/` committed; team → excluded via
   `.git/info/exclude`. (Workspaces: committed unless the root is a shared repo.)
   "Do other people work on this code too? If so, I'll keep my own notes out of it." Not sure → team.
5. Who works in this setup? Just me (default) / a semi-technical teammate, often on Windows / a
   builder (builds with Claude, not a developer) / a shared workspace repo for teammates. Any but the
   first → **team target**: read [references/team-target.md](references/team-target.md) now; its rules replace
   the defaults it names. Builder → also [references/builder-target.md](references/builder-target.md).
   PM or builder, workspaces only: "Is this setup just for you, or will teammates use a copy of it too?
   If it's shared, I'll prepare it so they can download it from GitHub." Just me, or not sure → own workspace;
   teammates → shared workspace repo (team-target.md §7). Both keep the team target. If they say
   they're a developer or lead setting this up for their own development work, ask 1, 2 and 5 as
   written for everyone else and follow those answers instead.
6. Shared Google Drive folder (URL or skip)? Ask in plain text, not as options. Record it in the
   workspace map and run log as "ask before reading" (often large, messy); don't open it now.
   "Is there a shared Google Drive folder for this project? Paste the link or skip; I'll ask before opening it."
Ask only the questions that apply; over 4, use a second call.

## Maintenance mode (re-runs)

Read the whole current setup once: CLAUDE.md/AGENTS.md, every project `SKILL.md`, settings,
INDEX files, PRIORITIES.md, `.mcp.json`, and `MEMORY.md`. Then:

**M1. Verify facts.** Check each claim against the project now:
- every path, folder, script, skill and file named in context files exists, and every link resolves;
- `autoMemoryDirectory` still matches the folder's real location (it breaks if the project
  moves), and `memory/MEMORY.md` is under 200 lines (only that much is loaded);
- branch and deploy facts still hold (rerun the Phase 3 probes);
- commands still exist in manifests; Audit Config values still match;
- the inconsistencies listed last run: fixed (remove), still open (keep), or new ones (Phase 6).

**M2. Find drift.**
- New or changed work since the last run: child repos, folders, workflows, manifests,
  integrations, env var names; map folders now gone; top-level folders not in the map.
- Investigation folders that look finished (no change in 30+ days): propose `archive/`.
- `PRIORITIES.md` "Last verified" older than 30 days: propose re-verifying against the tracker.
- INDEX files: topic files on disk but not listed, listed but missing.
- Auto-memory: read the in-folder `memory/MEMORY.md`. Project-wide stable facts to promote into
  CLAUDE.md, a skill or an INDEX; memories contradicted by the code or superseded (keep the
  newest, propose moving the older one to `memory/archive/`; don't delete unasked). If old
  config-dir memory exists (0b), propose migrating it with the sorting rules below.

**M3. Measure use.** Session transcripts are in `<config>/projects/<slug>/*.jsonl`. Since the
last run, count per project skill how often it was invoked
(`grep -lE '"skill":"<name>"|<command-name>/<name></command-name>' ... | wc -l`: Skill calls
and `/<name>`). Also grep for repeated corrections ("no,", "wrong", "I told you", "don't") and
recurring manual instructions. Report counts, not transcript text; never quote customer data.

**M4. Optimise.** Propose, in this order:
1. Fixes for false or stale statements (highest value: a wrong fact is worse than none).
2. Trims: CLAUDE.md over budget, sections duplicating a skill/INDEX/global CLAUDE.md, lists
   that should be "use `ls`", dated narrative that belongs in memory or a findings file.
3. Moves: detail in CLAUDE.md used by one workflow → that skill; a skill unused for 60+ days →
   ask whether to delete, merge or keep; overlapping skills → merge; a repeated manual
   instruction from M3 → new CLAUDE.md line or skill.
4. Settings: allow-list entries that were one-offs (dated paths, single files), duplicates,
   or broader than needed; missing deny rules for new secret or PII locations.
5. Additions from M2 (new folders in the map, new integration skills, new deny rules).
6. Memory upkeep: promote memories that have proven stable to CLAUDE.md or a topic folder and
   drop superseded ones, so `memory/` stays small.

Then continue at Phase 8 with this list as the plan.

## Phase 1: Structure probe (no file reads)

Setup mode only. Glob for: package manifests (`package.json`, `pyproject.toml`, `composer.json`, `go.mod`,
`Cargo.toml`, `*.csproj`), lockfiles, `Dockerfile`, `docker-compose.*`, `.env.example`,
config files, `docs/` `specs/` `adr/` `decisions/`, README, tests (`tests/`, `__tests__/`,
`spec/`, `e2e/`), CI (`.github/workflows/`, `.gitlab-ci.yml`, `azure-pipelines.yml`,
`bitbucket-pipelines.yml`, `Jenkinsfile`, `.circleci/`), linter configs, planning docs
(`SCOPE.md`, `ARCHITECTURE.md`, `BUILD-STATUS.md`, `IMPLEMENTATION_PLAN.md`, `DATA_MODEL.md`,
`API_CONTRACTS.md`), WSDL/OpenAPI/GraphQL/proto files, `scripts/`, `bin/`.

Size, per repo, sets the read cap for Phases 2 and 4:
- Small (<5 source dirs, one manifest): 8 reads.
- Medium (5–15 dirs or 2–4 manifests): 15 reads.
- Large (>15 dirs, monorepo markers or >4 manifests): 25 reads.

Before cloning a repo the user names, check sibling projects' remotes for an SSH host alias
(`git remote get-url origin`) and use it; `gh repo clone` ignores aliases.

Workspace mode: list child repos and non-repo folders. Classify each folder as repo, tool
(own code, not a deploy target, e.g. a CLI), investigation/work folder, export/output,
docs/design, or archive. For a workspace with 3+ child repos that lack a CLAUDE.md, offer to
run repo-mode Phases 1–7 for each in parallel, one subagent per repo, each returning a draft
CLAUDE.md plus a 2–3 line summary for the root file.

## Phase 2: Targeted reads (within the cap)

In order: manifests, `.env.example` (names only), primary config, README, existing context
files, entry points. Don't read source speculatively. If the checkout isn't on the current
branch (Phase 3), read context files with `git show origin/<b>:CLAUDE.md`; the working tree may be stale.

## Phase 3: Branches, deploys and boundaries

This is the part sessions most often get wrong, so be exact.

- `git fetch --prune` first (refs can be weeks stale; else compare with `git ls-remote`). Per
  long-lived branch (`main`, `master`, `staging`, `develop`, `production`, `live`):
  `git log -1 --format='%cs %s' origin/<b>` and `git ls-tree -r --name-only origin/<b> | wc -l`.
- Main pair: `git rev-list --left-right --count origin/main...origin/staging`: ahead, behind or
  diverged? A near-empty default branch with code on another is worth a bold line.
- Decide which branch holds current code and how to verify it (`git log <branch> -- <path>`).
- CI: per workflow, trigger branches and what it does (deploy target; ssh + `git pull`, rsync,
  platform). Multi-stage pipelines: read each stage's `condition:`/`rules:`. Record "branch X
  auto-deploys to Y"; a push that runs DB migrations is a bold line.
- Flag jobs without a timeout (Phase 6): `timeout-minutes` (GitHub), `timeoutInMinutes` (Azure), `timeout:` (GitLab).
- Boundaries: vendored or third-party code, generated code, build output: read-only rules.
- Hosting and environments, from CI, config and README.
- Which documented commands can't run on this machine, and what they need (another OS's paths, a
  database, a service, a repo the user lacks). Put this in Status or Dev commands.

## Phase 4: Domain and integrations

1. Grep for routes/endpoints, models/schemas, services/handlers, auth/permission code, and
   business constants or enums. Read up to 3 route files, 3 model files, 2 service files and
   1 auth file. Large monorepo with 3+ packages: one subagent per package.
2. Docs scan: up to 5 files whose names suggest SRS, PRD, ADR, architecture, overview,
   glossary, or the user's brief from 0e. Drive's text extract of a PDF stops at page 80 without
   saying so: compare it with the contents page, and if it's short, download the PDF, run
   `pdftotext -layout`, and offer to split it by chapter into `docs/` with an INDEX. Before copying an open item from a log or plan into
   Status or PRIORITIES, read the log's later entries and check the item on the system (`ls`).
3. External systems: env var names, API/SOAP clients, SDKs, CLIs in `scripts/`, MCP servers,
   DB connection config, trackers (`gh project`), analytics/tracking. For each record: name,
   auth mechanism, read-only or write, constraints, known gotchas.
4. Auto-memory (if found in 0b): read the in-folder `memory/MEMORY.md`. If memory still sits in
   `<config>/projects/<slug>/memory/`, propose migrating it, one file at a time, to exactly one
   place: already in a CLAUDE.md/README/INDEX → merge and drop; stale status (over ~a month)
   → drop or move open items to `PRIORITIES.md`/an issue; needed in most sessions → one
   CLAUDE.md line; one topic → that topic folder; true for all projects → global CLAUDE.md;
   sensitive → git-ignored `CLAUDE.local.md`; live and unsettled → `memory/`. Superseded or
   conflicting → keep the newest, archive the older in `memory/archive/`. Nothing from memory
   goes into a team repo's committed files unless the team should have it anyway. List the
   proposals; don't move them silently.
5. Ask the user (one call), showing what you found so they can correct it:
   - Domain rules that have bitten people or past sessions (currency, region, units, IDs,
     fragile integrations, recurring data problems).
   - Related repos or services not visible in the code.
   - Anything that must never be touched or pushed without explicit instruction.
   - Recurring tasks they do with Claude here (reports, checks, triage, data pulls).
   PM or builder, each with "Not sure" or skip: "Has anything about this project caught people out
   before, such as currencies or dates?", "Does it depend on another site or system?", "Is there
   anything I should never change?", "What do you do regularly that I could help with?"

## Phase 5: Candidates for skills, indexes and folders

From Phases 3–4, propose (don't write yet):

- **Project skills**, one per external system or recurring workflow needing more than two
  lines (a DB, API/CLI, tracker triage, weekly report): name, triggers, and 3–6 facts (auth
  source, read-only vs confirm-before-write, safety limits, gotchas, fallback). CLAUDE.md
  holds one pointer line per skill.
- **Knowledge index**: for a topic that accumulates facts (DB schema, API quirks), a
  `<topic>/INDEX.md` (template 5): read first, gotchas, topic file list.
- **Credential loading**: if tools need keys, `.envrc` (direnv) exporting *paths* to files in
  `.secrets/`, both gitignored, plus a CLAUDE.md line "never print key files". Team target: team-target.md §2.
- **MCP servers**: for an often-queried DB or service, a `.mcp.json` launcher in `scripts/`
  that reads secrets from outside the repo and enforces read-only (template 9).
- **Permissions**: deny reads of `.env*`, key files, tool output with personal data, and
  `**/*.pii.*` (adopt the `.pii.` naming convention for files holding personal data).
  Allow-list the read-only commands the recurring workflows need. Suggest a matching LSP plugin.
  Client lists with personal data expected (any target): offer pii-export in `scripts/`
  (`redact` needs no database) and allow `Bash(node scripts/pii-export.mjs redact *)`.
- **Priorities file**: if work is tracked on a board, `PRIORITIES.md` listing current
  priorities with links, a closed section and a "Last verified: <date>" line.
- **Workspace folders**: `data-exports/` (query output, one subfolder per job), `archive/`
  (finished work), and "one dated folder per investigation: findings `.md`, `sql/`, inputs".

## Phase 6: Inconsistencies

Flag only real discrepancies, as `[file or area]: expected X, found Y`:
- dependencies vs imports; env vars used but missing from `.env.example`;
- scripts pointing at missing files or tools; dead config for absent tools;
- context files claiming tech that isn't in the manifests, or rules contradicting the code;
- CI jobs without a timeout; docs naming a branch as current that isn't.

## Phase 7: Audit Config

Resolve without new reads: a machine-readable block audit/review/CI skills parse instead of
re-probing. Keep key names stable; drop the section if nothing will read it:
- `package_manager`: from lockfiles.
- `test_runner`: from scripts and test configs, or "none configured".
- `lint_cmd`: from linter config and scripts. If none, say "none configured" and name the
  available fallback (e.g. `npx eslint .`, `ruff check .`).
- `src_dirs`: source dirs relative to the root, comma-separated.
- `exclude_dirs`: build output, dependency caches, vendored and generated code.
- `docstring_style`: inferred from sampled files.

## Phase 8: Plan and confirm

Show the user one list: each file to create or change, one line on what goes in it, and the
open points (inconsistencies, memory facts to promote, unanswered questions). Then one
AskUserQuestion (multiSelect) for the optional pieces from Phase 5. Write nothing before this
approval. In diff-review mode, show the full proposed CLAUDE.md/AGENTS.md here.
PM or builder: group the list by what it does for them ("remembers how this project works", "stops
me opening password files"), with file names in brackets. Mark each optional piece as recommended or
"you can skip this", with the reason in a few words. In diff review, sum up the changes first.

## Phase 9: Write

Read [references/templates.md](references/templates.md) and fill the templates.

- **Context files**: single-LLM → CLAUDE.md. Multi-LLM → AGENTS.md (all shared context) + a
  slim CLAUDE.md (Claude-only rules), add `OVERRIDE.md` and `HANDOFF.md` to `.gitignore`, and
  print the Gemini brief from the templates. Workspace mode → root CLAUDE.md + one per child
  repo (approved ones only).
- **Settings**: in a repo, deny rules go in the committed `.claude/settings.json`; personal
  allow-lists in `.claude/settings.local.json`. At a non-git workspace root, use
  `settings.local.json`. Merge into existing files; never drop existing rules.
- **Skills**: `.claude/skills/<name>/SKILL.md`, under ~80 lines, pointing to files rather
  than copying them. Costly or outward-facing runs get `disable-model-invocation: true`.
  Workspace: skills using workspace-only paths go in the root `.claude/skills/` (root CLAUDE.md
  says to start sessions at the root); skills the whole team needs go in the child repo.
- **Team target**: apply team-target.md §2–§8 (builder: then builder-target.md §2–§5); it replaces the Secrets bullet below.
- **Secrets**: create `.secrets/` and `.envrc` with placeholder paths only. Never write a key
  value. Ensure `.gitignore` covers `.secrets/`, `.envrc` if it holds anything personal,
  `.env*` and `*.pii.*`. Tell the user to run `direnv allow`. If there's no git repo and the
  user declined a `.gitignore`, list those entries in CLAUDE.md as a step to do before
  `git init`, and record that in the run log.
- **Memory** (every new setup): `"autoMemoryDirectory": "~/<path to project>/memory"` in the root
  `.claude/settings.local.json` and in each child repo's (Claude Code ignores this key in a
  committed `settings.json`). Create `memory/MEMORY.md` with a one-line header and add the
  CLAUDE.md pointer line from the templates. Add `CLAUDE.local.md` to `.gitignore`. Child repos:
  make sure `.claude/settings.local.json` is ignored (`.git/info/exclude` if their `.gitignore`
  doesn't cover it). If a child repo already **tracks** `settings.local.json`, don't edit it;
  ask the user how to handle that repo.
- Create only approved folders, each with a one-line README if its purpose isn't obvious.
- **TOOLS.md** (every setup; template 12): seeded with the CLIs, SDKs and MCP servers found in
  Phase 4. CLAUDE.md's Tools section points to it. Maintenance: re-check verdicts older than 6 months.
- **Run log**: create or update `.claude/project-setup.md` (template in references). Record
  the date, mode, shape, answers from 0e, what was written or changed, items the user
  declined (with the reason), and open points. Maintenance runs read this, so keep it terse.

### Writing rules for every generated file

- Facts, not aspirations. Omit a section with nothing non-trivial to say.
- Point, don't copy: link to the INDEX, skill, doc or `ls` command instead of restating it.
- Bold only the rules that cost money or data when missed (deploy-on-push branches,
  production-only DBs, currency).
- Absolute dates. Plain words. Follow the formatting rules in the user's global CLAUDE.md.
- Budgets: CLAUDE.md/AGENTS.md ≤150 lines excluding Audit Config (often under 90); multi-LLM
  CLAUDE.md ≤40 lines; skills ≤80; INDEX files hold gotchas and a topic list only.
- Every CLAUDE.md (multi-LLM: AGENTS.md) keeps the templates' "Stay focused" rule in Out of scope: ask
  before looking at repos or files outside the workspace. Maintenance: add it if missing.
- Workspace root CLAUDE.md must include the working rule: "Check the matching folder before
  starting on a topic; move finished investigation folders to `archive/`."

## Phase 10: Report

One short summary: files written, sections skipped and why, placeholders to fill, open
questions, and next steps: `direnv allow` (team target: which credential files to get from
whom), companion skills from 0d, committing the setup on a branch (offer; don't do it unasked).
Maintenance mode: lead with what changed since the last run and line counts before and after.

## Phase 11: Self-review (every run)

Two reviews: first of the setup this run produced, then of this skill.

**11a. Review the setup.** Check what's actually on disk now, not the plan:
- Fresh-session test: spawn one subagent with no other context. Tell it to read only the
  root CLAUDE.md (or AGENTS.md) and answer, citing the lines: which branch holds current code;
  what deploys where on push; what it must never touch or push; where to look for earlier
  work on a named topic from the workspace map; which skill to load for one named external
  system; how to run the build and tests. Compare its answers with the facts from Phases
  3–4. Each wrong or "not stated" answer is a defect. Greenfield: replace the branch and
  deploy questions with "what is blocked, and on what?" and "what may you start today?".
  An answer of "none yet" that the Status section backs up counts as correct.
- Static checks: line budgets; every path and link resolves; every skill has `name` and a
  trigger-rich `description` and is pointed to from CLAUDE.md; no secret values or personal
  data in any written file; no rule duplicated from `<config>/CLAUDE.md`; formatting follows
  the global file's style rules; `.gitignore` covers `.secrets/`, `.env*`, `*.pii.*` and
  `CLAUDE.local.md`; `autoMemoryDirectory` is set and resolves in the root and every child repo;
  `memory/` is tracked in workspaces and solo repos and excluded in team repos. Team target:
  also the checks in team-target.md §9 (builder: and builder-target.md §6).
- Fix defects that are clearly yours (a broken path, a missing pointer) straight away and
  say so. Anything needing a judgment call goes to the user as a proposal. Record the
  results in the run log.

**11b. Review this skill.** What did this run need that the skill didn't say, what was wrong
or wasted reads/questions, and which 11a defects trace back to a skill instruction or template?
Log each in `IMPROVEMENTS.md` next to this file (template 11; no client names or personal data)
as `proposed`; skip if nothing came up. Ask whether to apply them now. If yes, edit SKILL.md or
`references/templates.md` (ground rules intact; SKILL.md under ~350 lines, merge or cut before
adding) and mark them `accepted`. Declined: `rejected` plus a reason, so they aren't re-proposed.

**Shared copy.** After every change to this skill, sync it to `claude/skills/project-setup/` in
`chaitanya-kw/claude-files` (local clone `~/repos/chaits-claude-files`): fetch and fast-forward
`main`, copy the changed files, update the skill's README (and the repo README's skills table if
the description changed), review `git diff` (only this change; no client names), then commit
and push straight to `main`.
