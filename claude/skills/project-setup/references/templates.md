# project-setup templates

Fill in `<…>` placeholders. Delete any section or line with nothing non-trivial to say. These
are shapes, not forms: keep the order and style, and drop what doesn't apply.

## 1. Workspace root CLAUDE.md (non-git root holding several repos and work folders)

With no child repos, drop Stack, Dev commands, Architecture and Audit Config. If the workspace holds a brief or plan, add template 2's Status section after Project.

```markdown
# CLAUDE.md

## Project

<One short paragraph: the product or client, what each repo is for, who runs it.>
<If the root holds project skills:> Start sessions here, at the workspace root, so the project skills load.
- **<repo-a>**: <one line>.
- **<repo-b>**: <one line>.
- **<folder>**: <e.g. generated reports only, no code>.

Work is tracked on <tracker>. For <triage/issue rules>, use the `<skill>` skill. Current priorities are in `PRIORITIES.md`.

## Stack

<Languages, frameworks, hosting per repo, package management quirks (e.g. "no package manager: third-party libraries are vendored and committed"). One or two sentences.>

## Dev commands

<Where commands run (repo root vs per package) and the actual commands. "There's no repo-level test or lint command" if true.>

## Architecture

**Which branch holds current code:**
- **<repo>: `<branch>` is the most current branch.** `<branch>` auto-deploys to **<env>** (`<workflow file>`). <How: e.g. SSH + `git pull`.>
  - `<other branch>` auto-deploys to <env>. It is <ahead of / behind / diverged from> `<branch>`. <When to fall back to it.>
  - When it matters which branch is authoritative, verify with `git log <branch> -- <path>`.
  - <If local checkouts lag the current branch:> Run `git -C <repo> fetch` and read `origin/<branch>` (`git log`, `git show origin/<branch>:<path>`), not the working tree.
- **<repo-b>: code lives on `<branch>`.** <Its default branch is near-empty / nothing deploys from it.>

Key locations: <2–5 paths with what lives there>. Use `ls` for inventories.

## Workspace map

The workspace root is not a git repo. Besides the repos, earlier work lives here. Check the matching folder before starting on a topic.

- `<folder>/`: <what's in it; start file>.
- `<investigations-folder>/`: <one dated subfolder per investigation (findings `.md`, `sql/`, inputs)>, e.g. `<example-2026-01-01>/`.
- `data-exports/`: query output only (CSV/JSON), one subfolder per job. SQL, inputs and write-ups go with the investigation they belong to.
- `archive/`: finished one-off work, read for history only. Move a finished investigation folder here rather than leaving it at the root.
- Shared Google Drive folder: <url>. **Ask before reading from it**; it can be large and messy.
- Credentials live in `.secrets/` and are loaded by `.envrc` (direnv): `<VAR>` for <tool>. Never print key files.
- Claude's notes from past sessions: `memory/` (index in `memory/MEMORY.md`). Stable rules get promoted into this file; dated findings go to their topic folder.

## Business logic

- **<Rule that costs money when missed, e.g. currency per site>.**
- <Fragile integration and what makes it fragile.>
- <Recurring data problems: treat as ongoing, not one-off.>

## <External system, e.g. Database access>

For <task>, use the `<skill>` skill. <One line on the access path and the read-only rule.>

## Other systems

- **<System>**: use the `<skill>` skill.
- Other integrations: <names only>.

## Tools

When a task needs data or an action from another system, suggest a CLI or SDK that can do it from here instead of sending the user to a web UI or another app. Check `TOOLS.md` first. For a tool not listed there, give a short review (who maintains it, how old it is, how recent its last release is, how widely it's used, what access it needs) ending in a one-line verdict: **Stable** (vendor-official, maintained), **Established** (widely used community tool, active), **Use with care** (new, small or single-maintainer third party: not as well tested or reviewed), or **Avoid** (archived, unmaintained or unclear source). Install only with the user's OK, prefer read-only access, and add adopted tools to `TOOLS.md`.

## Conventions

- <Only what the code actually does.>
- Deliverables: <formats the user wants for reports and exports>.

## Out of scope

- **Stay focused on repos in the workspace.** Ask for explicit approval to look at repos or files outside of the workspace. Only do it after the user gives approval.
- **Never push to `<branches>` on any repo without explicit instruction.** <Why: live deploy, and to where.>
- Don't modify vendored or third-party code. <Prefixes/paths that are custom and editable>; everything else is read-only unless the user says otherwise.

## Audit Config

- package_manager: <…>
- test_runner: <…>
- lint_cmd: <…>
- src_dirs: <…>
- exclude_dirs: <…>
- docstring_style: <…>
```

## 2. Repo CLAUDE.md (single-LLM)

Team repo inside a workspace: omit the `memory/` line and the Tools section's `TOOLS.md`
pointer, and name no other workspace-only path; teammates don't have them. Keep those in the
workspace root file.

```markdown
# CLAUDE.md

## Project

<One paragraph: what it does, for whom, primary domain.>

## Start here

<Only if the repo has planning/spec docs. Reading order as a numbered list, one line each, with which doc is canonical for what.>
Precedence when documents disagree: **<doc A> > <doc B> > this file**. If they disagree, ask; don't guess.

Claude's notes from past sessions: `memory/` (index in `memory/MEMORY.md`). Stable rules get promoted into this file; dated findings go to their topic folder.

## Status (<date>)

<Greenfield or mid-decision only: what exists, which decisions are open and what blocks them, what not to start yet. If there's no git repo: the `.gitignore` entries required before `git init`. Delete this section once the code and decisions exist.>
- **Blocked on <who>:** <decision or input> (<what it blocks>).
- **Can start without <blocker>:** <work that needs no open decision>.
- <When true:> No repos or code yet, so no build, test or lint commands.

## Stack

<Terse. Versions only where they matter.>

## Dev commands

- Install: `<…>`
- Run: `<…>`
- Test: `<…>`
- Lint: `<…>`

## Architecture

- `<dir>/`: <one line>.
<Non-obvious patterns, e.g. "all business logic in services/, controllers are thin".>
<Branch and deploy facts as in the workspace template, if this repo deploys.>

## Business logic

- <Entity or concept>: <rule or constraint>.

## Related systems

- <System>: <auth>, <data contract>, <constraints>. Use the `<skill>` skill.

## Development approach

<TDD on: "Write tests first. Run the suite after every logical change. Refactor only on green. If a test looks wrong, stop and raise it." TDD per-task: "Ask at the start of each task whether to use TDD." TDD off: omit.>

## Tools

When a task needs data or an action from another system, suggest a CLI or SDK that can do it from here instead of sending the user to a web UI or another app. Check `TOOLS.md` first. For a tool not listed there, give a short review (who maintains it, how old it is, how recent its last release is, how widely it's used, what access it needs) ending in a one-line verdict: **Stable** (vendor-official, maintained), **Established** (widely used community tool, active), **Use with care** (new, small or single-maintainer third party: not as well tested or reviewed), or **Avoid** (archived, unmaintained or unclear source). Install only with the user's OK, prefer read-only access, and add adopted tools to `TOOLS.md`.

## Conventions

- <Enforced patterns only.>

## Known inconsistencies

- <[file or area]: expected X, found Y.>

## Out of scope

- **Stay focused on this repo and its workspace, if it has one.** Ask for explicit approval to look at repos or files outside of the workspace. Only do it after the user gives approval.
- <Paths, branches and actions that need explicit instruction.>

## Audit Config

- package_manager: <…>
- test_runner: <…>
- lint_cmd: <…>
- src_dirs: <…>
- exclude_dirs: <…>
- docstring_style: <…>
```

## 3. Multi-LLM: AGENTS.md + slim CLAUDE.md

AGENTS.md holds everything from template 2 except "Development approach", plus:

```markdown
## Planning documents

- `<file>`: <purpose>.

## Phase ownership

- <Phase>: <owner (Claude / Gemini)>, worktree `<path>`.

## Worktree convention

<How worktrees are laid out, or a placeholder if not determinable.>
```

CLAUDE.md (≤40 lines):

```markdown
# CLAUDE.md

> Read AGENTS.md first. This file covers only what is specific to Claude Code.

## Development approach

TDD is required. The Red/Green worktree split depends on it.
- Write no implementation before tests exist in `tests/`.
- Run the suite after every logical change. Refactor only on green.
- If a test looks wrong, stop and raise it. Don't work around it.

## Worktree scope

`impl/` only. Don't read, modify or create files in `tests/`. If `OVERRIDE.md` exists in the root, read it first; it may authorise temporary exceptions.

## Token limit protocol

If you hit a token limit mid-task: finish the current logical unit if within 1–2 steps, write `HANDOFF.md` to the worktree root, and stop.
```

Add `OVERRIDE.md` and `HANDOFF.md` to `.gitignore`. Then print this brief for the user to give Gemini CLI:

```
Create a Gemini CLI custom command (TOML) named init-gemini-md. It runs after AGENTS.md exists and must:
1. Read AGENTS.md for full context (stack, architecture, conventions, src_dirs, exclude_dirs, worktree convention, phase ownership).
2. Read up to 3 test files to infer test style, and up to 3 source files to cross-reference.
3. Write GEMINI.md with sections: Purpose (read AGENTS.md first); Worktree scope (tests/* for test phases, none for review passes); Development approach (TDD rules identical to CLAUDE.md); Tool constraints (Bash only for grep, find, ls, mkdir, wc; don't run the project, install deps or run tests); Test style (naming, assertion library, structure); Output format (only if Gemini-specific rules were found).
```

## 4. Project skill stub

`.claude/skills/<name>/SKILL.md`:

```markdown
---
name: <kebab-name>
description: <What it does, then "Use when …" with the phrases a user would actually type and the systems/IDs involved. This field decides when it triggers, so make it specific.>
# disable-model-invocation: true   # only for costly or outward-facing runs the user must start
---

# <Title>

<One paragraph: tool, where auth comes from (env var via direnv, MCP server, config path), and what to do if it isn't available.>

1. **Read `<INDEX or doc>` first**, then only the topic file you need.
2. **<Read-only / write rule.>** <Confirm with the user before any write; back up first.>
3. <Safety limits: LIMITs, production caution, rate limits.>
4. <Gotcha that has bitten before, with the date learned.>
5. Show <the query/command> in chat with the result. Persist to `<file>` only when asked, and append.

Related: <other skill or file>.
```

## 5. Knowledge index

`<topic>/INDEX.md`:

```markdown
# <Topic> notes: index

<What this covers.> Read this index first, then only the topic file you need. When you learn something new, add it to the matching topic file (or create one and add a line here). Don't make the user re-explain it.

## <Cross-cutting gotcha> (<date learned>)

<What happens, how to avoid it.>

## Topic files

- [<file>.md](<file>.md): <what it covers>.
```

## 6. PRIORITIES.md

```markdown
# Current priorities: <board name>

<How priorities map to the tracker, e.g. one parent issue per priority.>

1. <Priority>: [<repo> #<n>](<url>)
2. <Priority> (**on hold**): [<repo> #<n>](<url>)

## Closed

- <Priority>: [<repo> #<n>](<url>), closed <date>

Last verified: <date> against <source>. When a priority is closed, split or added, update this file.
```

## 7. Settings

Committed `.claude/settings.json` (repo mode) or `.claude/settings.local.json` (non-git workspace root):

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": [
      "<read-only commands the recurring workflows need, e.g. Bash(gh issue view *)>"
    ],
    "deny": [
      "Read(**/.env)",
      "Read(**/.env.*)",
      "Read(**/*.pem)",
      "Read(./.secrets/**)",
      "Read(**/*.pii.*)",
      "Bash(cat *.pii.*)",
      "Bash(head *.pii.*)",
      "Bash(tail *.pii.*)",
      "Read(./<tool>/out/**)"
    ]
  },
  "enabledPlugins": {
    "<lang>-lsp@claude-plugins-official": true
  }
}
```

Keep `.env.example` readable if the project has one: deny the real env files by name rather than `.env.*` in that case.

`.claude/settings.local.json` (root and every child repo; never committed) always carries the memory location:

```json
{
  "autoMemoryDirectory": "~/<path to project>/memory"
}
```

## 8. Credentials

`.envrc`:

```sh
# <tool>: <what the key is for and its scope, e.g. read-only service account>
export <VAR>="$PWD/.secrets/<file>"
```

`.gitignore` additions:

```
.secrets/
.envrc
.env
.env.*
!.env.example
*.pii.*
CLAUDE.local.md
```

Then the user runs `direnv allow`. Never write key contents.

## 9. MCP server with launcher

`.mcp.json`:

```json
{
  "mcpServers": {
    "<name>": { "type": "stdio", "command": "<abs path>/scripts/<name>.sh", "args": [] }
  }
}
```

`scripts/<name>.sh` loads secrets from `~/.config/<name>/<project>.env` (outside the repo), sets read-only mode and row limits, and execs the server. Enable it with `"enabledMcpjsonServers": ["<name>"]` in settings.

## 10. Run log: `.claude/project-setup.md`

```markdown
# project-setup run log

Shape: <repo | monorepo | workspace | greenfield>. Multi-LLM: <yes/no>. TDD: <on/off/per-task>. Shared Drive folder: <url | none> (ask before reading).

## Declined (don't re-propose unless the facts change)

- <item>: <reason>, <date>.

## Runs

### <YYYY-MM-DD> <setup | maintenance>
- Written/changed: <paths, one line each>.
- Removed or trimmed: <what, and CLAUDE.md lines before → after>.
- Self-review: fresh-session test <n>/6 correct; defects fixed: <…>; open: <…>.
- Skill use since last run: <skill: count, …>.
- Open points: <…>.
```

## 11. IMPROVEMENTS.md entry (next to the skill's SKILL.md)

```markdown
### <YYYY-MM-DD>: <short title>
- Shape: <repo | monorepo | workspace | greenfield>, <stack>, <setup | maintenance>
- Observation: <what the skill missed, got wrong, or wasted>
- Proposed edit: <file and section, and the change>
- Status: proposed | accepted | rejected (<reason>)
```

No client names, personal data or secrets in entries.

## 12. TOOLS.md (workspace or repo root)

```markdown
# Tools for this project

The CLIs and SDKs used here, so tasks run from Claude Code instead of other apps. Check this
list before suggesting a tool. Add a line when the user adopts one; update the verdict when
it changes.

How to review a new tool (two or three lookups, no more):
- GitHub: `gh repo view <owner>/<repo> --json owner,stargazerCount,createdAt,pushedAt,isArchived,licenseInfo,latestRelease`
- npm: `npm view <package> maintainers time.created time.modified version`
- PyPI: `curl -s https://pypi.org/pypi/<package>/json` (author, release dates)
- Vendor-official means published by the company whose system it talks to (GitHub's `gh`,
  Google's `gcloud`, a vendor's own SDK).

## Adopted

- <tool> (<CLI | SDK>, `<install command>`): <what it's for here>. Verdict: <Stable | Established | Use with care> (<one clause why>), reviewed <YYYY-MM-DD>. Auth: <how, and where the credential lives>. Access: <read-only | read-write>.

## Rejected

- <tool>: <why>, <YYYY-MM-DD>.
```

Seed it with the tools the setup already uses (gh, gcloud/bq, DBHub, pii-export, project CLIs).
