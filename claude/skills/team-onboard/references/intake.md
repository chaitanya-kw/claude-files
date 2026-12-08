# Intake: bring in earlier context, clear out the rest

The user has used Claude before, often without a folder plan: several folders for one project,
repos mixed with downloads, chat-style CLAUDE.md files, memory that contradicts itself. Goal:
everything useful ends up in exactly one place in the new workspace, and the rest is archived
so it can't confuse later sessions.

Never open files that look like customer data (exports, CSVs or spreadsheets of orders,
customers, invoices). Describe them by name, size and row count (`wc -l`) only.

## 1. Inventory (once, in Step 0 or the first project)

Collect, without reading file contents yet:
- **Folders Claude has worked in**: `grep -ho '"cwd":"[^"]*"' <config>/projects/*/*.jsonl | sort | uniq -c | sort -rn`.
  Each is a folder the user opened in the Code tab or CLI, with a session count.
- **Auto memory**: `ls <config>/projects/*/memory/` (one folder per project, named after the
  folder path with non-letters replaced by `-`).
- **Context files in those folders**: `CLAUDE.md`, `CLAUDE.local.md`, `.claude/settings*.json`,
  `.claude/skills/*/SKILL.md`, `.mcp.json`, and git repos (`find <folder> -maxdepth 3 -name .git`).
- **Personal setup**: `<config>/CLAUDE.md`, `<config>/skills/*`, hooks and MCP servers in
  `<config>/settings.json` and `~/.claude.json` (names only).
- **claude.ai Projects**: Claude can't read these. Ask the user to open each relevant Project
  on claude.ai and paste its instructions into the chat, and to download any knowledge files
  they still need into `<config>/team-onboard/intake/claude-ai/<project>/`.
- Downloads: only if the user asks, and only file names that match a project.

Map every item to a project from the interview, or to "personal", or to "unknown".
Write the map to `<config>/team-onboard/intake/inventory-<YYYY-MM-DD>.md` (paths and counts,
no contents).

## 2. Per-project intake (Step 5c)

For the project's items, read the small text ones (CLAUDE.md, memory files, skill files,
pasted instructions) and sort each into exactly one destination:

- **Already covered** by the shared workspace repo or the new setup → archive.
- **Project fact or rule** (how the client works, naming, which env is which, gotchas) →
  `<workspace>/memory/`, one fact per file with the standard frontmatter, indexed in
  `memory/MEMORY.md`. `/project-setup` reads this and promotes stable facts into the
  project's CLAUDE.md, so don't write the project CLAUDE.md yourself.
- **claude.ai Project instructions and knowledge files** → `<workspace>/docs/from-claude-ai/`
  and tell the user to give that folder as the "brief or handover doc" when `/project-setup`
  asks.
- **Personal preference** that applies to all projects (tone, report format) → the user's
  global CLAUDE.md, outside the team-onboard block.
- **One-off or generic work** not tied to a project (drafts, research, notes about their
  laptop) → `~/projects/general-tasks/`, as a dated note or a topic folder.
- **Work product** (reports, analyses, notes) → a topic folder in the workspace
  (`<workspace>/<topic>/`), or `<workspace>/archive/` if the work is finished.
- **Customer data** → don't open; move into `<workspace>/exports/<job>/` and add `.pii.` before
  the extension (`orders.csv` → `orders.pii.csv`), or archive it for deletion. Ask which.
- **Personal skills** that are really project workflows → note them for the project lead; leave
  them in place for now.
- **Contradicting, stale or duplicate** → archive. When two notes disagree, keep the newer and
  say so.

**Old repos in old folders**: don't move them. Check for local work first:
`git -C <repo> status --porcelain` and `git -C <repo> log --branches --not --remotes --oneline`.
Uncommitted or unpushed work → tell the user and the project lead before anything else; leave
the repo where it is. Clean → the fresh clone in the workspace replaces it; archive the old one.

Show the sorted list (item → destination, one line each) and get approval before moving
anything. Write it to `<config>/team-onboard/intake/<project>-<YYYY-MM-DD>.md`.

## 3. Leftovers (Step 6)

Everything still marked "unknown" or "archive": one list with a recommendation each. Generic
work that's still useful goes to `~/projects/general-tasks/` rather than the archive.

## Archiving and deletion

- Archive to `~/projects/_archive/claude-intake-<YYYY-MM-DD>/`, keeping the original path
  under it (e.g. `.../Users/name/Documents/clientx/CLAUDE.md`), with a `MANIFEST.md` listing
  each item, where it came from and why it was archived.
- Old auto-memory folders: after their useful content is moved, move the `memory/` folder into
  the archive. Leave the session transcripts (`*.jsonl`) where they are.
- An archived `CLAUDE.md` or `.claude/` folder stops affecting sessions in that folder. That's
  the point; say so.
- Deletion is a separate step: record "archive can be deleted after <date + 30 days>" in the
  log. On a later run after that date, show the archive's size and manifest, and delete only
  if the user confirms. Archives holding `.pii.` files get flagged for deletion first.
