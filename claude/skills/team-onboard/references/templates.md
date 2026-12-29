# team-onboard templates

## 1. Global CLAUDE.md block (`<config>/CLAUDE.md`)

Insert once, between the markers; on re-runs replace only what's between them. Drop the
Google Cloud section if Step 3 didn't run, and its BigQuery line if Step 3.2b didn't run.

Lines starting `<PM>` or `<Builder>` are for that role only: keep the ones that match the role in
the log without the tag, and drop the others. The "Building" section is for builders only.

```markdown
<!-- team-onboard:start (written by /team-onboard; re-run it to change this block) -->
## Working with me

- <PM> I'm a project manager, not a developer. Explain in plain words. Before running a command
  that changes anything, say in one sentence what it does.
- <Builder> I build sites and apps with your help, but I'm not an experienced developer.
  Explain in plain words. Before running a command that changes anything, say in one sentence
  what it does.
- Prefer reading and reporting over changing. Before any write to GitHub (issue, comment,
  label, board status), show me the text and wait for my OK.
- My projects live in `~/projects/<name>`, one folder per project. One-off and everyday tasks
  go in `~/projects/general-tasks`. If I ask about a project from anywhere else, tell me which
  folder to open instead.
- Write reports, notes and exports as files in the project folder. Tell me the path.

## Safety

- Never open, print or copy credential files: anything under `~/.config/` that holds keys,
  `.env` files, `.pem` and key files, `~/.ssh/`.
- <PM> Databases are read-only for me. Never write to a production system, push to `main`,
  `master` or a branch that deploys the live site, merge pull requests or start deployments,
  even if I ask; tell me who to ask instead.
- <PM> Don't push code by default, and don't suggest it. If I ask you to, first tell me the repo
  and branch, what goes in and what the push sets off, and check it holds no passwords, keys or
  customer data. Push only after I clearly approve that push; each push needs its own approval.
- <Builder> Shared and live databases are read-only for me; a practice database on my own
  computer is fine to change. Never write to a production system, push to `main`, `master` or
  a branch that deploys the live site, merge pull requests or start a live deployment, even if
  I ask; tell me who to ask instead. You may commit, push other branches and open pull requests
  in any repo I have access to, after showing me what goes in.
- Exception to the deployment rule: you may deploy a prototype to my own free Cloudflare
  account. First check which account is signed in, tell me the address will be public, and get
  my OK. Use made-up data only, never a client's live domain, and never add a payment method or
  a paid plan. An approved prototype that becomes a real site follows the normal rules.
- Never show customer personal data (names, emails, phone numbers, addresses, ID numbers) in
  chat. Queries that return personal data go through the project's export tool: it writes a
  `.pii.` file for me to open and a redacted copy you work from.
- To share a `.pii.` file with a client, give me its path; I upload it to the client's
  restricted Drive folder myself. Never email it or attach it anywhere.
- Stay in the folder this session was opened in. Ask for my approval before looking at repos
  or files outside it, and only do it after I say yes.
- Never leave loose files (reports, notes, scripts, downloads, exports) at the top level of my
  home folder, with any tool or command; they get lost there. Use the project folder, or
  `~/projects/general-tasks`. Settings files a tool only reads from there (such as
  `.bigqueryrc`) and tool folders such as `~/.config/` are fine: tell me first what it's for.
- Never save files in a OneDrive folder.
- Never publish, share or send anything outside this computer (a web page, a shared link, an
  email, a message) without showing it to me and getting my OK.
- Before deleting or overwriting something I made, tell me what it is and whether it can be
  recovered, and wait for my OK.
- Before installing a tool, package, extension or connector, tell me who makes it and what it
  can access, and wait for my OK.
- Before starting anything that can cost money (a cloud service, a paid API, a scheduled job),
  tell me the likely cost and wait for my OK.

## Anything a client will read

- It must make sense on its own: no mention of internal notes, file names, chat threads or
  other clients.
- In replies to complaints or billing disputes, keep to facts: timeline, hours, evidence. Leave
  out admissions of fault, apologies and offers of credit unless I say the account manager has
  agreed them. Tell me about weak points on our side separately.
- Don't add deadlines, prices or promises I haven't given you. Mark facts you couldn't confirm.

## Building

- Work on a branch and open a pull request for a developer to review. Strongly recommended:
  one branch per task, named `builder/<my name>/<task>`, unless the repo has its own convention.
- Before my first push to a repo, check that its main branch is protected:
  `gh api repos/<org>/<repo>/branches/<main> --jq .protected` and
  `gh api repos/<org>/<repo>/rules/branches/<main> --jq 'map(.type)'`. If the answers are `false`
  and an empty list, or the check fails, tell me to ask the project lead before we push.
- Before pushing to a shared branch such as `staging`, tell me what it sets off (it may update a
  test site) and wait for my OK.
- Force-push only to my own branch, with `--force-with-lease`, after telling me what it would
  overwrite and getting my OK.
- Before each commit, check that it holds no passwords, keys, `.env` files or customer data,
  and tell me which files are going in.
- Keep secrets in an ignored `.env` file, with only the names in `.env.example`. Use made-up
  data for tests and examples, never real customers.
- Every GitHub Actions job must set `timeout-minutes`, a little above its normal run time.
  Steps that can hang (installs, network calls, `git pull`, `git push`) get their own. If a
  workflow you touch has a job without one, add it or tell me.

## Google Cloud

- If a gcloud or bq command fails with a reauthentication, `invalid_grant` or "login
  required" error, stop, tell me my Google login has expired, and offer to run
  `gcloud auth login --update-adc`.
- BigQuery: `.bigqueryrc` caps each `bq query` at a set amount of data read. Never remove
  that cap, raise it, or pass a higher `--maximum_bytes_billed` or another `--bigqueryrc` on
  a command. Before querying a table you haven't queried before, run the query with
  `--dry_run` and tell me how much data it would read. If a query hits the cap, tell me in
  plain words and suggest a narrower one (fewer columns, a date filter, a smaller table or
  view); don't work around it.
<!-- team-onboard:end -->
```

## 2. User settings baseline (`<config>/settings.json`)

Merge into the existing file; never remove existing entries. Bash rules match by prefix and
can be worked around, so they're a seatbelt, not a lock: the real limits are read-only
credentials and, later, org managed settings.

```json
{
  "permissions": {
    "allow": [
      "Bash(gh issue view *)",
      "Bash(gh issue list *)",
      "Bash(gh search issues *)",
      "Bash(gh pr view *)",
      "Bash(gh pr list *)",
      "Bash(gh project list *)",
      "Bash(gh project view *)",
      "Bash(gh project item-list *)",
      "Bash(git status *)",
      "Bash(git log *)",
      "Bash(git diff *)",
      "Bash(git fetch *)"
    ],
    "ask": [
      "Bash(git commit *)",
      "Bash(git push *)",
      "Bash(gh pr create *)",
      "Bash(gh issue create *)",
      "Bash(gh issue edit *)",
      "Bash(gh issue comment *)",
      "Bash(gh project item-edit *)",
      "Bash(ssh *)",
      "Bash(bq *--maximum_bytes_billed*)",
      "Bash(bq *--bigqueryrc*)"
    ],
    "deny": [
      "Read(**/.env)",
      "Read(**/.env.*)",
      "Read(**/*.pem)",
      "Read(**/*.key)",
      "Read(**/.secrets/**)",
      "Read(~/.ssh/**)",
      "Read(~/.config/dbhub/**)",
      "Read(**/*.pii.*)",
      "Bash(cat *.pii.*)",
      "Bash(head *.pii.*)",
      "Bash(tail *.pii.*)",
      "Bash(less *.pii.*)",
      "Bash(gh auth token*)",
      "Bash(gh pr merge *)",
      "Bash(gh repo delete *)",
      "Bash(gh workflow run *)",
      "Bash(git push * main)",
      "Bash(git push * master)",
      "Bash(git push *:main)",
      "Bash(git push *:master)",
      "Bash(git push --force *)",
      "Bash(git push -f *)",
      "Bash(git reset --hard *)"
    ]
  }
}
```

Add `Read(~/.config/<tool>/**)` for every other credential folder created in Step 5b.

## 3. gcloud expiry hook (merge into `<config>/settings.json`)

Use the resolved absolute path of `<config>`. Keep any existing SessionStart hooks.

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup|resume|clear",
        "hooks": [
          {
            "type": "command",
            "shell": "bash",
            "command": "bash \"<config>/hooks/gcloud-auth-check.sh\"",
            "timeout": 60
          }
        ]
      }
    ]
  }
}
```

### Home folder guard (same file)

Stops Claude's file tools creating loose files at the top level of the home folder. Dotfiles,
subfolders and existing files are unaffected. Add next to SessionStart, keeping existing hooks.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Write|Edit|NotebookEdit",
        "hooks": [
          {
            "type": "command",
            "shell": "bash",
            "command": "node \"<config>/hooks/home-folder-guard.mjs\"",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

## 4. Progress log (`<config>/team-onboard/log.md`)

```markdown
# team-onboard log

Platform: <Windows (Git Bash) | macOS>. Started: <YYYY-MM-DD>.
Role: <PM | builder>.
Projects: <name (org)>, <…>. Uses: <GitHub, Google Cloud, databases, …>.
Earlier Claude use: <Code tab folders, claude.ai Projects, …>.

## Steps

- [ ] 1 Tools: <installed / waiting on IT for X>
- [ ] 2 GitHub: <login, orgs visible> (or n/a)
- [ ] 3 Google Cloud: <default project, hook installed, BigQuery cap <GB>, <verified / not verified yet> (project quota: set / unknown) or no BigQuery> (or n/a)
- [ ] 4 Global defaults for <role> (pilot deny block: <yes/no>); safety skills <names>; general-tasks folder (pii-export <version>)
- [ ] 5 <project>: folder, repos, credentials <received / waiting on …>, intake, /project-setup <done / to do>
- [ ] 6 Leftovers: archived to <path>; can be deleted after <date>
- [ ] 7 Checked and wrapped up

## Open items

- <waiting on access, IT installs, projects not set up yet>
```

## 5. General-tasks folder: `~/projects/general-tasks/CLAUDE.md`

```markdown
# CLAUDE.md

## What this folder is

My general-tasks folder: one-off and everyday work with Claude that isn't about one of my
projects. For example drafting an email or document, quick research, converting or cleaning
a file, a question about my laptop, or trying out a tool. Not a git repo.

If a task turns out to be about one of my projects, say so and suggest continuing it in that
project's folder in `~/projects/`.

## How it's organised

Check the matching folder before starting on a topic.

- Top level: notes and documents in progress, named `YYYY_MM_DD_HHMM-<topic>.md`. Use `ls`
  for the current list.
- `<topic>/`: one folder per task that needs more than one file (notes plus inputs, scripts,
  outputs). Create one when a task grows past a single file.
- `inbox/`: files I drop in for you to work on (downloads, attachments). Move each into its
  topic folder once you start on it.
- `archive/`: finished work, read for history only. Move finished topic folders and notes here.
- `backups/`: copies of settings files taken before changing them, named
  `<file>.<YYYY-MM-DD>`. Add only; never edit, rename or delete what's there.
- `memory/`: your notes from past sessions (index in `memory/MEMORY.md`). Facts that keep
  proving true get moved into this file.

## Rules

- Before changing any settings file on this laptop, ask me and copy it into `backups/` first.
- Customer personal data doesn't belong here. A file that holds some goes to its project's
  `exports/` folder. If it isn't from a project, run `node scripts/pii-export.mjs redact <file>`
  before doing anything else with it, and work only from the redacted copy.

## Tools

When a task needs data or an action from another system, suggest a CLI or SDK that can do it
from here instead of sending me to a web UI or another app. Check `TOOLS.md` first. For a tool
not listed there, give a short review (who maintains it, how old it is, how recent its last
release is, how widely it's used, what access it needs) ending in a one-line verdict:
**Stable** (vendor-official, maintained), **Established** (widely used community tool,
active), **Use with care** (new, small or single-maintainer third party: not as well tested or
reviewed), or **Avoid** (archived, unmaintained or unclear source). Install only with my OK,
prefer read-only access, and add adopted tools to `TOOLS.md`. Tools for a single project go in
that project's `TOOLS.md` instead.
```

`TOOLS.md` in this folder uses the same shape as project-setup's TOOLS.md template (header with
how to review a tool, then Adopted and Rejected lists), titled "Tools I use across projects".
