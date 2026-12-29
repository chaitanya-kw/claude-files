# project-setup

A Claude Code skill that sets up a repo, a monorepo or a multi-repo workspace for Claude
Code, and keeps that setup healthy on later runs. Use it as is, or as a starting point for
your own setup conventions.

The goal: a fresh Claude session knows within two minutes what the project is, which branch
holds current code, what deploys where, what it must never touch, where earlier work lives,
and which skill to load for each external system.

## What it does

- **First run (setup mode):** audits the project read-only, then shows a plan. After you
  approve it, writes:
  - `CLAUDE.md`, or `AGENTS.md` plus a slim `CLAUDE.md` for projects that also use Gemini CLI
  - `.claude/` settings with deny rules for secrets and personal data
  - thin project skills, one per external system or recurring workflow
  - knowledge indexes, direnv credential loading (`.envrc` + `.secrets/`), `PRIORITIES.md`
    and workspace folder conventions
  - project memory in the project folder rather than under the Claude config dir
  - the project's shared Google Drive folder, if there is one, recorded with an "ask before
    reading" rule (these folders are often large and messy, so setup never opens it)
- **Branches and deploys:** fetches remote refs first (they can be weeks stale), reads
  child context files from the branch that holds current code, and reads deploy rules from
  GitHub Actions, GitLab, Azure DevOps, Bitbucket, Jenkins or CircleCI pipelines, including
  DB migration steps and missing job timeouts.
- **Commands and specs:** can test documented commands on a temporary copy, notes which ones
  can't run on your machine, and catches long PDFs that Drive's text extract cuts at 80 pages.
- **Later runs (maintenance mode):** detected via `.claude/project-setup.md`. Re-checks every
  fact, finds drift, counts skill use from session transcripts, and proposes trims, merges,
  archive moves and fixes.
- **Workspace scope:** every generated context file tells Claude to stay within the workspace
  and get explicit approval before looking at repos or files outside it.
- **Every run** ends with a self-review: a fresh-session test of the written `CLAUDE.md`,
  static checks, and lessons about the skill itself logged to `IMPROVEMENTS.md` for you to
  accept or reject. Over time the skill adapts to the way you work.
- **Shared copy:** every change to the skill, from a self-review or any other edit, is synced
  to this repo (skill files and this README), reviewed as a diff, then committed and pushed
  straight to `main`.

**Team target** (chosen in the first questions): for setups used by semi-technical teammates,
often on Windows. Credentials load from `~/.config/<tool>/` files read by Node launchers (no
direnv), personal data goes through `.pii.` export files instead of the chat, and a lead can
publish the workspace as a git repo that teammates clone. Details in
`references/team-target.md`. Pairs with the `team-onboard` skill, which prepares the
teammate's machine first.

**Builder option** (same question): for people who build sites or apps with Claude but aren't
developers. It uses the team target plus a "How we build here" section: a recommended branch
name, what each push sets off, a branch protection check, checks to run before a pull request
and areas to leave to a developer. It blocks no branch names. Details in
`references/builder-target.md`. For other team setups, only pushes to the branch that deploys the
live site are blocked; Claude asks before any other push.

**pii-export** (`tools/pii-export/`): a small Node tool, no dependencies, that the team
target installs in each workspace. Other setups are offered it when the project will receive
client lists with personal data (its `redact` mode needs no database). It runs read-only queries, or takes CSVs from clients, and
writes a redacted copy for Claude plus a `.pii.csv` with the full values for the user. Each
run fetches the latest version from this repo with `gh`; the path is stable. See its README.

**TOOLS.md**: every setup gets a list of the project's CLIs and SDKs, and its CLAUDE.md tells
Claude to suggest tools that keep work inside Claude Code. Each new tool gets a short review
ending in a one-line verdict (Stable, Established, Use with care, Avoid), so new or marginal
third-party tools are clearly flagged.

Project shapes it handles: single repo, monorepo, multi-repo workspace, a workspace with
no child repos (notes or admin folder), and greenfield (a brief or handover doc, no code yet).

## Files

- `SKILL.md`: the workflow (Phase 0 pre-flight through Phase 11 self-review, plus
  maintenance steps M1–M4)
- `references/templates.md`: templates for every file it writes
- `references/team-target.md`: rules for the team target (Windows/macOS, semi-technical users)
- `references/builder-target.md`: what changes for builders
- `tools/pii-export/`: the PII-safe export tool (source of truth; workspaces get copies)
- `IMPROVEMENTS.md`: the skill's self-improvement log. Starts empty; your runs add entries.

## Requirements

- Claude Code
- Optional: `direnv` for credential loading (not used in the team target), `gh` for probes on GitHub repos

## Install

```bash
cp -r project-setup ~/.claude/skills/
```

If you use a custom config dir, copy it to `$CLAUDE_CONFIG_DIR/skills/` instead. The skill
reads `${CLAUDE_CONFIG_DIR:-~/.claude}` for your global CLAUDE.md and session transcripts.

## Usage

User-invoked only (`disable-model-invocation: true`). Run from the project root:

- `/project-setup`: set up or maintain the current directory
- `/project-setup <path>`: target another folder
- `/project-setup --refresh <section>`: update one part of an existing setup

It writes nothing before you approve the plan.

## Adapting it

- Opinionated defaults you may want to change: the `.pii.` file naming convention, the
  `data-exports/` and `archive/` workspace folders, the line budgets, and flagging CI jobs
  without `timeout-minutes`.
- The Audit Config block in the generated `CLAUDE.md` is for other skills (audits, reviews)
  to read. Drop it from the templates if you have none.
- Add your own conventions to `references/templates.md`; the skill fills templates rather
  than inventing structure.
