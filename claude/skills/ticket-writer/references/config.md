# Project config: tickets.config.json

One file per project. Put it where people run Claude Code:
- **A workspace folder holding several repos:** at the workspace root.
- **A single repo:** at the repo root or in `.github/`, committed so the whole team shares it. Don't commit it to a public repo without checking with the user.

## Setting it up

1. Start from `config.example.json` in the skill folder.
2. Fill it from what exists, before asking:
   - the workspace's `CLAUDE.md`, priorities file and `report.config.json`, if present
   - `git remote -v` in each repo folder
   - `gh label list -R <repo> --limit 200`
   - `gh project list --owner <owner>`
   - areas and wording from recent titles: `gh issue list -R <repo> --state all --limit 50`
3. Ask, in one go, only for what is missing or uncertain. Always confirm where issues are filed when code and issues are in different orgs.
4. Remove every placeholder and unused field, show the file, and save it after a yes.

When the user gives a lasting detail later, such as a new repo or area, offer to update this file, never the skill.

## Fields

Only `project` and `issue_repos` are required.

- `project`: name shown in replies.
- `issue_repos`: where tickets are filed.
  - `repo`: `owner/name`.
  - `covers`: what belongs there, in a few words.
  - `code_repos`: repos whose code is tracked here, if different from `repo`.
- `board`: `owner`, `number` and `title` of the GitHub Project every ticket is added to.
- `parents`:
  - `priorities_file`: file listing the current priorities, relative to the config.
  - `label`: label that marks parent issues.
  - `catch_all`: `owner/name#n`, the parent for work that fits no priority.
- `areas`: the words used before the colon in titles.
- `where`: sites, apps or environments for the Where line.
- `types`: repo label to use when the org lacks an issue type, e.g. `{"Question": "question"}`.
- `labels`: `client`, `region` (list), `topic` (list) and `never_set` (list, e.g. status labels the team sets later).
- `notes`: other rules, one sentence each, e.g. the language to use.
