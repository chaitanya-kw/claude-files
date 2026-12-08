# Tools: install, check, gotchas

Install only what the interview needs. If a winget or brew id fails, run `winget search <name>`
or `brew search <name>` and use the publisher's official package, not a community repack.

## Check commands (both platforms)

- git: `git --version`
- gh: `gh --version`
- Node: `node --version` (want an LTS, 20 or newer) and `npx --version`
- Python: Windows `python --version` (if that opens the Microsoft Store or prints nothing, it's
  the Store stub: Python isn't really installed); macOS `python3 --version`
- Google Cloud SDK: `gcloud --version` (includes `bq`)

## Windows (Git Bash inside Claude Code)

**Git for Windows comes first.** Claude Code's Bash tool needs Git Bash; without it Claude falls
back to PowerShell and the scripts used by our skills won't run. If `uname -s` doesn't print
`MINGW*`/`MSYS*`, Claude is in PowerShell: install Git (below) in PowerShell, restart the app,
and check again. If Git is installed but Claude still can't find bash, set
`"env": {"CLAUDE_CODE_GIT_BASH_PATH": "C:\\Program Files\\Git\\bin\\bash.exe"}` in
`<config>/settings.json` (back it up first).

Install with winget (per user, no admin rights needed for most):

- Git: `winget install --id Git.Git -e --accept-source-agreements --accept-package-agreements`
- GitHub CLI: `winget install --id GitHub.cli -e --accept-source-agreements --accept-package-agreements`
- Node LTS: `winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements`
- Python: `winget install --id Python.Python.3.12 -e --accept-source-agreements --accept-package-agreements`
- Google Cloud SDK: `winget install --id Google.CloudSDK -e --accept-source-agreements --accept-package-agreements`

If winget asks for admin rights or company policy blocks it, stop and tell the user to ask
IT for that package by name; log it as waiting.

Gotchas:
- **New installs aren't on this session's PATH.** The Desktop app only picks up PATH changes
  after it's fully quit (system tray too) and reopened. It doesn't read PowerShell profiles,
  so PATH must be set in the Windows user environment variables, which winget installers do.
- `python3` on Windows is often the Store stub. Use `python` (or `py -3`) in commands;
  scripts with a `#!/usr/bin/env python3` line must be run as `python script.py`.
- `.sh` and `.py` files can't be launched directly by Windows programs (MCP servers, hooks).
  Hooks run through Git Bash (set `"shell": "bash"`); MCP launchers should be Node scripts
  started with `node` (see the project-setup team reference).
- `chmod 600` does nothing useful on Windows; files under the user profile are private to the
  user by default. Don't put credential files anywhere else.
- OneDrive: if Desktop/Documents are redirected to OneDrive, never put projects or exports
  there. Use `~/projects` (`C:\Users\<name>\projects`).
- Paths in Claude permission rules are POSIX style: `C:\Users\x` is `/c/Users/x`, written
  `//c/Users/x/**` in an absolute rule. Prefer relative rules (`**/*.pii.*`).

One-off git settings after Git is installed:
- `git config --global core.longpaths true` (deep folder paths in some repos)
- `git config --global init.defaultBranch main`
- leave `core.autocrlf` as the installer set it.

## macOS

If `brew --version` fails, Homebrew isn't installed. Installing it needs the user's Mac
password and admin rights: explain that, and offer the official installers instead
(git via `xcode-select --install`; gh, Node, Python and the Google Cloud SDK from their
download pages) if they'd rather not.

- git: `xcode-select --install` (or `brew install git`)
- GitHub CLI: `brew install gh`
- Node LTS: `brew install node@22` (then follow brew's PATH note)
- Python: `brew install python` (macOS's own `python3` from the Xcode tools also works)
- Google Cloud SDK: `brew install --cask google-cloud-sdk`

New installs are visible after the user restarts the Desktop app.
