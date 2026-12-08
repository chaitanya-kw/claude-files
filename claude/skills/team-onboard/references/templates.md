# team-onboard templates

## 1. Global CLAUDE.md block (`<config>/CLAUDE.md`)

Insert once, between the markers; on re-runs replace only what's between them. Drop the
Google Cloud section if Step 3 didn't run.

```markdown
<!-- team-onboard:start (written by /team-onboard; re-run it to change this block) -->
## Working with me

- I'm a project manager, not a developer. Explain in plain words. Before running a command
  that changes anything, say in one sentence what it does.
- Prefer reading and reporting over changing. Before any write to GitHub (issue, comment,
  label, board status), show me the text and wait for my OK.
- My projects live in `~/projects/<name>`, one folder per project. If I start a session
  outside a project folder and ask about a project, tell me which folder to open instead.
- Write reports, notes and exports as files in the project folder. Tell me the path.

## Safety

- Never open, print or copy credential files: anything under `~/.config/` that holds keys,
  `.env` files, `.pem` and key files, `~/.ssh/`.
- Databases are read-only for me. Never write to a production system, push code, merge pull
  requests or start deployments, even if I ask; tell me who to ask instead.
- Never show customer personal data (names, emails, phone numbers, addresses, ID numbers) in
  chat. Queries that return personal data go through the project's export tool: it writes a
  `.pii.` file for me to open and a redacted copy you work from.
- To share a `.pii.` file with a client, give me its path; I upload it to the client's
  restricted Drive folder myself. Never email it or attach it anywhere.

## Google Cloud

- If a gcloud or bq command fails with a reauthentication, `invalid_grant` or "login
  required" error, stop, tell me my Google login has expired, and offer to run
  `gcloud auth login --update-adc`.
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
      "Bash(gh issue create *)",
      "Bash(gh issue edit *)",
      "Bash(gh issue comment *)",
      "Bash(gh project item-edit *)",
      "Bash(ssh *)"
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

## 4. Progress log (`<config>/team-onboard/log.md`)

```markdown
# team-onboard log

Platform: <Windows (Git Bash) | macOS>. Started: <YYYY-MM-DD>.
Projects: <name (org)>, <…>. Uses: <GitHub, Google Cloud, databases, …>.
Earlier Claude use: <Code tab folders, claude.ai Projects, …>.

## Steps

- [ ] 1 Tools: <installed / waiting on IT for X>
- [ ] 2 GitHub: <login, orgs visible>
- [ ] 3 Google Cloud: <default project, hook installed> (or n/a)
- [ ] 4 Global defaults (pilot deny block: <yes/no>)
- [ ] 5 <project>: folder, repos, credentials <received / waiting on …>, intake, /project-setup <done / to do>
- [ ] 6 Leftovers: archived to <path>; can be deleted after <date>
- [ ] 7 Checked and wrapped up

## Open items

- <waiting on access, IT installs, projects not set up yet>
```
