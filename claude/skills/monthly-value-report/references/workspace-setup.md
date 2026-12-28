# Workspace setup for the reporting skills

`monthly-value-report`, `monday-client-report` and `weekly-hours-check` read every project detail from the workspace
they run in: `report.config.json` plus the priorities file it names. Never put project or people details in a skill.

## Find and check the config

1. `find . -maxdepth 2 -name report.config.json`. If it's in a subfolder, run every command from that folder: paths in
   the config are relative to it. If there are several, ask which project.
2. `python3 ~/.claude/skills/monthly-value-report/scripts/cfg.py weekly` (or `monthly`). `Config OK` means carry on.

## Fill what's missing

Look in the workspace first, then ask.

- **Workspace:** `CLAUDE.md`, READMEs, `memory/`, priority or status files, older reports, and the git remotes of repo
  folders (`git -C <folder> remote -v`).
- **GitHub:** `gh project list --owner <owner>` for the board; `gh repo view <owner>/<repo> --json defaultBranchRef` as
  a suggestion for the deploy branch (confirm it); `parent`-labelled issues as candidate priorities.
- **Kilowott Projects connector:** `get_my_allocations` or `find_my_projects` for project keys; a `time_logs` report for
  who logs time on them and how the app spells their names. Use that spelling for `kilowott`: it can differ from
  the name used elsewhere.

Ask the user, in one go, for whatever is still missing or uncertain. Don't guess roles, GitHub logins or who is in
scope. **Then save the answers to the workspace** and say what was saved, so the next run doesn't ask again:

- Settings go in `report.config.json` (start from `config.example.json` in the `monthly-value-report` folder and remove
  every placeholder). Keep existing values, and show the user the change.
- Priorities go in the file named by `priorities_file` (default `PRIORITIES.md`), one table row each:
  `| 1 | <Priority> | [<repo> #<n>](<issue url>) |`. With no file, `github.parent_label` uses the issues with that label.
- Rules that aren't settings (wording, exclusions, how to triage) go in the workspace's `CLAUDE.md`.

Do the same when the user gives a lasting detail during a run, such as a holiday, a new dev or a changed deploy branch.
One-off facts for a single week stay out of the config.

## Config fields

- `client`, `title`, `timezone`, `output_dir` (monthly), `priorities_file`, `holidays`.
- `github`: `owner`, `repos` (where issues and time comments live), `project` (board number), `parent_label`,
  `deploy_branches` per repo, and `pr_repos` per repo when PRs are in other repos.
- `kilowott`: `projects` (keys), `sm_projects`, `sm_label`. Older configs call this block `zoho`; it still works.
- `devs`: `short`, `kilowott` (name in the app), then `github` (plus `github_aliases`) or `fixed_epic`.
  `"weekly": false` leaves someone out of the two weekly skills. People with a `fixed_epic` are always left out of them.
- `weekly` (all optional): `output_dir`, `file_prefix`, `epic_overrides` (`false` ignores the top-level
  `epic_overrides` in the Monday report), `closure_branches` per repo (where merged work counts as done, if not
  `deploy_branches`).

## Time logs from Kilowott Projects

Load `get_report` from the Kilowott Projects connector with ToolSearch. For **each month** the window touches:

1. Call `get_report` with `kind: time_logs`, `month: YYYY-MM`, `page: 0`, and **no project filter**. Repeat with
   `page: 1`, `2`, … while `more` is `true`.
2. Large results are saved to a file: use that path, don't read the file. If a page comes back inline, write it
   exactly as returned to `$W/time_logs_<month>_p<n>.json`.
3. For months before the app kept time, use `kind: zoho_time_logs` instead. For later months, call it once as
   well: it lists time still logged in Zoho. "No time logged" is the normal answer.
4. `python3 ~/.claude/skills/monthly-value-report/scripts/time_logs.py <start> <end> $W <file> [<file> ...]` writes
   `$W/timelogs.csv`. It stops if a page or month is missing.

Limits to act on:

- The report covers the user's own team unless they have the app's "All teams" right. If the script says a dev has no
  billable time, ask the user for that person's total. Don't treat it as zero.
- A day's time is due by 6 PM the next working day, so Friday's time may not be in on Monday morning.
- If the connector is unavailable or needs sign-in, stop and tell the user. Don't fall back to old timesheet files.
