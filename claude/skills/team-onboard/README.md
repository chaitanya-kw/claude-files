# team-onboard

A Claude Code skill that onboards a semi-technical team member (usually a PM on Windows,
sometimes macOS) so they can work the way a developer-lead does with Claude Code: one
workspace folder per project, repos cloned, GitHub and Google Cloud signed in, safe defaults,
and each project handed to `project-setup` for its CLAUDE.md, skills and database access.

It runs on the new user's machine, in the Claude Desktop app's Code tab (or the CLI). It
explains each step in plain words and asks before every install, sign-in, move or deletion.

## What it does

1. **Tools**: checks and installs git (Git Bash), gh, Node LTS, Python 3 and the Google Cloud
   SDK with winget (Windows) or Homebrew (macOS). Handles the Windows "restart the app so new
   tools are found" step and resumes afterwards.
2. **GitHub**: browser sign-in with `gh` (no personal tokens), board and org scopes, git
   credentials, and a check that each project's org and repos are visible.
3. **Google Cloud**: `gcloud auth login --update-adc` and a SessionStart hook
   (`scripts/gcloud-auth-check.sh`) that tells Claude when the daily login has expired, so it
   offers a one-click re-login instead of failing halfway through a task. BigQuery users also
   get a 10 GB per-query cap in `.bigqueryrc`, checked against a real query job.
4. **Global defaults**: a marked block in the user's global CLAUDE.md (plain-language
   explanations, read-only by default, no PII in chat, `.pii.` export files, care with
   anything a client will read) and baseline permission rules in user settings. The written
   rules depend on the user's role, which is set once: for a **PM**, Claude doesn't
   push code unless they ask and approve that push, and never to `main`; a **builder**
   may commit, push branches and open pull requests in any repo they have access to, but never
   pushes to `main`, merges or deploys to a live site. Builders are strongly advised to name
   branches `builder/<name>/<task>`, and check that `main` is protected before their first push.
   Either role may deploy prototypes to their own free Cloudflare account, after an OK.
   Permission rules back this up: pushes that name `main` or `master` are blocked, and opening
   a pull request asks first. A small hook (`scripts/home-folder-guard.mjs`) stops Claude
   leaving loose files in the home folder; settings files and subfolders still work.
   Formatting, language and file types stay the user's own choice. This step also installs
   small safety skills: `client-check` and `wrap-up` (a short note on where a task stands, for
   the next conversation) for everyone, and `add-workflow` (GitHub Actions with time limits)
   for builders.
5. **General-tasks folder**: `~/projects/general-tasks`, for one-off and everyday work that
   isn't about one project, with its own CLAUDE.md, an inbox, archive, memory, `pii-export`
   for redacting files people send, and `TOOLS.md`, the user's library of tools that aren't
   tied to one project.
6. **Projects**: `~/projects/<name>` per project (never under OneDrive), repos cloned or the
   shared workspace repo cloned, credential folders created for files the project lead sends.
7. **Intake and cleanup**: finds earlier Claude context (Code tab folders, auto memory,
   CLAUDE.md files, claude.ai Project instructions), sorts each item into one place in the new
   workspace, and archives the rest. Nothing is deleted on the first pass.
8. **Hand-over**: the user runs `/project-setup` in each project folder (team target).
9. **One task, one session**: shows how to start a new session in the right folder and lets the
   user try it. Then, if the `learn` skill is installed next to this one, it starts the lesson on
   managing context. The user can say "later".

Progress is logged in `~/.claude/team-onboard/log.md`, so the skill can be re-run to continue,
or with `add-project <name>` later. Re-running it after onboarding is finished (for example
after copying a newer version of the skill) compares their setup with the current steps and
offers to apply what changed: the global CLAUDE.md block, missing settings rules, the hook
script and any new step that applies to them.

## Pilot-only part

`references/pilot-deny-rules.md`, Step 4d and Step 8 (`/team-onboard review-deny`) make the
pilot user's Claude collect permission-rule suggestions while they work, for an org admin to
turn into managed settings. It's opt-in: onboarding never asks about it, and the admin turns it on
with `/team-onboard review-deny`, so other teammates never see suggestion
notes or `review-deny`. Remove it before sharing the skill org-wide (the reference file lists
exactly what to delete).

## Files

- `SKILL.md`: the steps.
- `references/tools.md`: install and check commands per OS, Windows gotchas.
- `references/intake.md`: finding, sorting, archiving earlier Claude context.
- `references/templates.md`: global CLAUDE.md block, settings baseline, hook entry, log.
- `references/user-skills/`: the safety skills Step 4e copies into the user's skills folder.
- `references/pilot-deny-rules.md`: pilot only.
- `scripts/gcloud-auth-check.sh`: the SessionStart hook.
- `scripts/home-folder-guard.mjs`: the PreToolUse hook that keeps loose files out of the home folder.

## Requirements

- Claude Desktop app (Code tab) or Claude Code CLI, signed in to the org.
- Windows: Git for Windows (the skill installs it if missing, but Claude needs Git Bash to run
  most steps, so installing it first saves a restart). winget, which ships with Windows 10/11.
- Install `project-setup` alongside it.

## Install

```bash
cp -r team-onboard project-setup ~/.claude/skills/
```

On Windows that's `C:\Users\<name>\.claude\skills\`. Then, in a new Code session in the home
folder or any empty folder, type `/team-onboard`.

User-invoked only (`disable-model-invocation: true`).
