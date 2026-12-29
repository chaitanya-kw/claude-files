# claude-files

A personal collection of tools, slash commands, configurations and docs for LLM workflows.

Started out for Claude Code and ever expanding to infinity and beyond.

Each file or tool has its own README.

---

## Skills

| Skill | Location | Description |
| ----- | -------- | ----------- |
| `project-setup` | `claude/skills/project-setup/` | Set up and maintain a repo or workspace for Claude Code: CLAUDE.md, settings, project skills, indexes, memory. Team target for Windows/macOS teammates, with a builder option for non-developers who build sites or apps. Replaces `init-claude-md` |
| `team-onboard` | `claude/skills/team-onboard/` | Onboard a semi-technical teammate (Windows or macOS) to Claude Code: tools, GitHub and gcloud sign-in, safe defaults, one workspace per project, intake and cleanup of earlier Claude context. Pairs with `project-setup` |
| `init-claude-md` | `dashboard/init-claude-md/` | Replaced by `project-setup`. Audit a project and produce a `CLAUDE.md` (or `AGENTS.md` + `CLAUDE.md` for multi-LLM projects) |
| `progress-review` | `dashboard/progress-review/` | Review project progress against a GitHub Project V2 |
| `project-audit` | `dashboard/project-audit/` | Run a multi-dimensional code audit (Claude pass) |
| `repo-telemetry-setup` | `claude/skills/repo-telemetry-setup/` | Configure per-repo telemetry for the Claude Code monitoring stack |
| `token-usage-review` | `claude/skills/token-usage-review/` | Analyse Claude Code token usage from session files |
| `monthly-value-report` | `claude/skills/monthly-value-report/` | Monthly report v2: the value the dev team delivered in a month, from Kilowott Projects hours and GitHub, as PDF and/or Gmail HTML |
| `project-instructions-creator` | `claude/skills/project-instructions-creator/` | Create Claude Project instructions for a new engagement |
| `meeting-action-items` | `claude/skills/meeting-action-items/` | Turn a meeting transcript into Asana tasks in your Inbox |
| `timesheet-summary` | `claude/skills/timesheet-summary/` | Daily timesheet summaries (<500 chars) for a date range, from Google Calendar and Claude Code sessions |
| `ticket-writer` | `claude/skills/ticket-writer/` | Turn rough notes, client requests or Slack messages into consistent GitHub issues, with parent, type and priority. Reads project details from `tickets.config.json` |

---

## Archived skills

No longer maintained, kept for reference.

| Skill | Location | Description |
| ----- | -------- | ----------- |
| `weekly-status-report` | `claude/skills-archive/weekly-status-report/` | Generate a weekly status report for any GitHub Project V2 |
| `snm-tnm-monthly-report-generator` | `claude/skills-archive/snm-tnm-monthly-report-generator/` | Generate a branded Kilowott monthly S&M/T&M client report as a self-contained HTML file |
| `project-snapshot` | `claude/skills-archive/project-snapshot/` | Export active Zoho project metadata to a CSV in Google Drive |
| `actuals-snapshot` | `claude/skills-archive/actuals-snapshot/` | Export per-person allocated hours from Zoho to a CSV in Google Drive |

---

## Google Sheets scripts

| Script | Location | Description |
| ------ | -------- | ----------- |
| `planning-sheet` | `sheets/planning-sheet/` | Apps Script for the capacity planning sheet: syncs the snapshot CSVs and timesheets from Drive into an allocation and what-if grid |

---

## Installation

### Claude Code skills (personal — available in all projects)

```bash
mkdir -p ~/.claude/skills/<name>
cp claude/skills/<name>/SKILL.md ~/.claude/skills/<name>/
# If the skill has supplementary files, copy the whole directory:
cp -r claude/skills/<name> ~/.claude/skills/
```

### Claude Code skills (project-local)

```bash
mkdir -p .claude/skills/<name>
cp claude/skills/<name>/SKILL.md .claude/skills/<name>/
```

See each tool's `README.md` for full install steps and verification.
