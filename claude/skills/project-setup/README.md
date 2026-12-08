# project-setup

Sets up a repo, a monorepo or a multi-repo workspace for Claude Code, and keeps that setup
healthy on later runs. Replaces `init-claude-md` (`dashboard/init-claude-md/`).

The goal: a fresh Claude session knows within two minutes what the project is, which branch
holds current code, what deploys where, what it must never touch, where earlier work lives,
and which skill to load for each external system.

## What it does

- **First run (setup mode):** audits the project read-only, then shows a plan. After you
  approve it, writes:
  - `CLAUDE.md`, or `AGENTS.md` plus a slim `CLAUDE.md` for projects that also use Gemini
  - `.claude/` settings with deny rules for secrets and PII
  - thin project skills, one per external system or recurring workflow
  - knowledge indexes, direnv credential loading (`.envrc` + `.secrets/`), `PRIORITIES.md`
    and workspace folder conventions
  - project memory in the project folder rather than under the Claude config dir
- **Later runs (maintenance mode):** detected via `.claude/project-setup.md`. Re-checks every
  fact, finds drift, counts skill use from session transcripts, and proposes trims, merges,
  archive moves and fixes.
- **Every run** ends with a self-review: a fresh-session test of the written `CLAUDE.md`,
  static checks, and lessons about the skill itself logged to `IMPROVEMENTS.md` for you to
  accept or reject.

Project shapes it handles: single repo, monorepo, multi-repo workspace, a workspace with
no child repos (notes or admin folder), and greenfield (a brief or handover doc, no code yet).

## Files

- `SKILL.md`: the workflow (Phase 0 pre-flight through Phase 11 self-review, plus
  maintenance steps M1–M4)
- `references/templates.md`: templates for every file it writes
- `IMPROVEMENTS.md`: the skill's self-improvement log. Ships empty; your runs add entries.

## Requirements

- Claude Code
- Optional: `direnv` for credential loading, `gh` for branch and deploy probes on GitHub repos

## Install

```bash
cp -r claude/skills/project-setup ~/.claude/skills/
```

If you use a custom config dir, copy it to `$CLAUDE_CONFIG_DIR/skills/` instead. The skill
reads `${CLAUDE_CONFIG_DIR:-~/.claude}` for global instructions and transcripts.

## Usage

User-invoked only (`disable-model-invocation: true`). Run from the project root:

- `/project-setup`: set up or maintain the current directory
- `/project-setup <path>`: target another folder
- `/project-setup --refresh <section>`: update one part of an existing setup

It writes nothing before you approve the plan in Phase 8.

## Compatibility

The Audit Config keys in the generated `CLAUDE.md` are unchanged from `init-claude-md`, so
`/project-audit` and `/progress-review` keep working.
