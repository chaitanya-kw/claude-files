# Project config: tickets.config.json

The first person to use the skill on a project sets this up and commits it. Everyone else then gets it with their next pull.

## Where it goes

**In the code repo, at `.github/tickets.config.json`**, because that is what people have open when they run the skill.

- **Issues are in the same repo:** `issue_repos` names that repo.
- **Issues are in another repo or org:** the config still goes in the code repo, not the issue repo. `issue_repos[].repo` is where tickets are filed, and `code_repos` lists the code repo.
- **A project with several code repos:** each one gets the same file, covering the whole project. Set up one, then copy it to the others when someone first uses the skill there.
- **A workspace folder holding several repos:** a copy at the workspace root also works, but it isn't shared unless that folder is a git repo. Offer to commit it to the code repo too.

## First-time setup

Explain in one or two sentences what is about to happen: a few questions, one small file, one PR. Then:

### 1. Look for one to copy
Check the project's other code repos, in sibling folders (`../*/.github/tickets.config.json`) and on GitHub (`gh api repos/<owner>/<repo>/contents/.github/tickets.config.json -q .content | base64 -d`). If there is one that covers this repo, copy it unchanged and go to step 4. If it only lacks this repo, add it, and say the other copies need the same change.

### 2. Fill in what you can
Start from `config.example.json` in the skill folder.
- the repo's `CLAUDE.md`, README, priorities file and `report.config.json`, if present
- `git remote -v`
- `gh repo view <repo> --json nameWithOwner,visibility,hasIssuesEnabled`
- `gh label list -R <issue repo> --limit 200`
- `gh project list --owner <issue owner>`
- areas and wording from recent titles: `gh issue list -R <issue repo> --state all --limit 50`

### 3. Ask for the rest
- **Always ask where tickets are filed**, even if it looks obvious: "Are tickets for this code filed in `<repo>`, or in another repo?" Suggest an answer if the evidence points to one. Do this before reading labels, boards and titles, since those come from the issue repo.
- Then ask, in one go, only for what is still missing: the board, how parents are marked, and the parent for ad hoc work.
- Accept "I don't know": leave that field out and say it can be added later.
- Only point to files that are in the repo. Leave out `parents.priorities_file` if the file is on one person's machine.
- Remove every placeholder and unused field. Never include people, customer data, passwords or tokens.

### 4. Show it and get a yes
Show the whole file, the repo and base branch it will be committed to, and who can see it:
- **Public repo:** warn that the file will be public, and commit only if the user confirms.
- **Repo in a client's org:** say the client can read it, including the issue repo and board names.

One yes covers the commit, the push and the PR described here. Without it, change nothing.

### 5. Commit it through a PR
Never push it straight to a shared branch: merging or pushing there may deploy. Use the base branch the repo's rules name (`CLAUDE.md`, contributing guide), else the default branch. Work in a temporary worktree, so the user's branch and uncommitted changes aren't touched:

```bash
W=$(mktemp -d)/tickets-config
git fetch -q origin
git worktree add -q -b chore/tickets-config "$W" origin/<base>
mkdir -p "$W/.github"        # then write the approved file to $W/.github/tickets.config.json
git -C "$W" add .github/tickets.config.json
git -C "$W" commit -m "Add ticket-writer config"
git -C "$W" push -u origin chore/tickets-config
gh pr create -R <code repo> --base <base> --head chore/tickets-config --title "Add ticket-writer config" --body "<what it is, and that it changes no code>"
git worktree remove "$W"
```

- Follow the repo's own commit and PR rules where it has them.
- If the branch already exists on the remote, someone has started this: use theirs instead.
- If a hook, the push or the PR fails, say what failed and don't bypass it. Keep the worktree and tell the user where the file is.
- Don't merge the PR. Give the user the link and say who needs to review it, if known. Until it's merged, the skill reads the config from this branch.

### 6. Carry on
Go back to the ticket the user asked for, using the approved config. It still needs its own yes.

## Changing it later
When the user gives a lasting detail, such as a new repo or area, offer to update this file the same way (branch `chore/tickets-config-<topic>`), never the skill. Mention the other code repos that hold a copy.

## Fields

Only `project` and `issue_repos` are required.

- `project`: name shown in replies.
- `issue_repos`: where tickets are filed.
  - `repo`: `owner/name`.
  - `covers`: what belongs there, in a few words.
  - `code_repos`: repos whose code is tracked here, if different from `repo`.
- `board`: `owner`, `number` and `title` of the GitHub Project every ticket is added to.
- `parents`:
  - `priorities_file`: file listing the current priorities, relative to the repo or workspace root.
  - `label`: label that marks parent issues.
  - `catch_all`: `owner/name#n`, the parent for work that fits no priority.
- `areas`: the words used before the colon in titles.
- `where`: sites, apps or environments for the Where line.
- `types`: repo label to use when the org lacks an issue type, e.g. `{"Question": "question"}`.
- `labels`: `client`, `region` (list), `topic` (list) and `never_set` (list, e.g. status labels the team sets later).
- `notes`: other rules, one sentence each, e.g. the language to use.
