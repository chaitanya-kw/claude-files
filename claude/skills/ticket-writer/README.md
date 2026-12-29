# ticket-writer

Turns rough notes, client requests or Slack messages into clear, consistent GitHub issues. Based on a skill first written by a QA for their dev team.

## What it does

1. Reads the project's repos, board, areas and labels from `tickets.config.json`. On first use, it helps you create and commit that file.
2. Decides the kind of ticket and says why: requirement/task, bug, question/decision or client feedback.
3. Checks for an existing ticket, so you don't create duplicates.
4. Finds a parent for every ticket, or tells you there isn't one.
5. For a bug or feedback on an existing task, copies that task's assignee and priority.
6. Drafts the ticket. Small changes get a short template.
7. Shows you the draft. **Nothing is created on GitHub until you say yes.**

Customer personal data is kept out, and unknown facts are marked `TODO:` instead of guessed.

## Requirements

- Claude Code.
- GitHub CLI (`gh`), logged in with access to the code and issue repos. Use a recent version: older ones lack `--type` and `--parent`, and the skill falls back to the API.
- To add tickets to a board: `gh auth refresh -s project`.

## Install

From a clone of this repo:

```bash
mkdir -p ~/.claude/skills
cp -r claude/skills/ticket-writer ~/.claude/skills/
```

On Windows, copy the `claude\skills\ticket-writer` folder into `C:\Users\<you>\.claude\skills\`.

Copy the whole folder, not only `SKILL.md`. Start a new Claude Code session, type `/` and check that `ticket-writer` is listed. If you have an earlier version, delete its folder first.

## First use on a project

Just ask for a ticket. If the project has no config yet, the skill walks you through it:

1. It reads what it can from the repo and GitHub.
2. It asks where tickets are filed, and for anything else it couldn't find.
3. It shows you the file. After your yes, it commits it on its own branch and opens a PR. Your current branch and changes aren't touched.
4. It carries on with your ticket. You don't need to wait for the PR to be merged.

Get the PR reviewed and merged as usual. Your teammates then have the config and skip this step.

**Where the config lives:** in the code repo, at `.github/tickets.config.json`. This is also true when issues are kept in a different repo or org: the config says where to file them. If a project has several code repos, each needs a copy, and the skill offers to copy an existing one.

If you say no to the setup, the skill leaves the project's own ticket format alone. The fields are described in `references/config.md`.

## Issue types

The skill uses GitHub's organisation-level issue types. An org owner adds them under **Settings → Planning → Issue types**:

- **Bug:** something is broken
- **Feature:** new functionality
- **Enhancement:** a change to something that already exists
- **Task:** a specific piece of work, such as setup, content or data
- **Maintenance:** updates, refactors and infrastructure
- **Question:** a decision is needed before work continues
- **Epic:** a parent that groups other tickets

If a type is missing, the skill uses a matching label. If there is no label either, it adds a tag to the title, such as `[BUG]`. Missing client, UI, Functionality and region labels become title tags too: `[BUG][UI] Checkout: button overlaps the logo`. It checks every time, so the tags stop once the types and labels exist.

## Usage

- "Make a ticket from this: client wants returned packages refunded automatically"
- "Log a bug: the daily job moves held orders to Processing"
- "This is feedback from client: ..." finds the task it is about and drafts a sub-issue under it
- "This is feedback from client for #533: ..." uses the task you name
- "Create feedback: ..." drafts a new ticket that isn't tied to a task
- "Clean up #735 into the standard format" shows a draft; the ticket changes only if you say yes

## Files

- `SKILL.md`: the workflow
- `references/templates.md`: the ticket templates
- `references/config.md`: config fields and setup steps
- `config.example.json`: example config
