# Team target: setups for semi-technical users, Windows and macOS

Read this when 0e question 5, or the role in the onboarding log, picks the team target. These rules **replace** the defaults
named below and add to everything else in SKILL.md. The user is usually a PM who was onboarded
with `team-onboard`: tools are installed, `gh` and `gcloud` are signed in, the global
CLAUDE.md already covers persona, PII and credential rules, and user settings carry the
baseline deny rules. Don't repeat those in project files.

Two cases:
- **Own workspace**: a PM sets up a project for themselves (on Windows or macOS).
- **Shared workspace repo**: a lead turns a workspace into a git repo that teammates clone
  (section 7). Often the lead's own Linux workspace: convert its Linux-only pieces first.

## 1. Platform

`uname -s`: `MINGW*`/`MSYS*` is Windows with Git Bash, `Darwin` is macOS. Everything written
must work on both, plus Linux for the lead:
- No direnv, `.envrc` or `.direnv/bin` wrappers (not available on Windows).
- No `.sh` or `.py` file as a command that another program launches (`.mcp.json`, hooks):
  Windows can't start them directly. Use Node launchers (section 3).
- Python scripts run as `python <script>` on Windows and `python3 <script>` on macOS. Where a
  skill runs one, write both, or say "python (Windows) or python3 (macOS)".
- Bash scripts are fine when a skill tells Claude to run them (`bash scripts/x.sh`): Claude's
  Bash tool is Git Bash on Windows.
- Paths in CLAUDE.md and skills: `~/projects/<name>/...` or relative. Never `/home/...` or
  `C:\...`.

## 2. Credentials (replaces "Credential loading" in Phase 5 and "Secrets" in Phase 9)

- One file per tool and project, outside the workspace: `~/.config/<tool>/<project>.env`
  (or the key file the tool needs, e.g. `~/.config/gcp/<project>-bq-readonly.json`).
- The launcher or script reads that file itself. Nothing is exported into the shell.
- CLAUDE.md gets an **Access** section: per system, the file it needs, who provides it (role,
  not personal contact details), read-only or not, and what to do when it's missing ("ask
  the project lead; don't work around it").
- Add `Read(~/.config/<tool>/**)` for each tool to the project's deny rules (the user baseline
  may not know this tool).
- Never create `.secrets/` or `.envrc` in a team-target workspace.

## 3. MCP and tool launchers

`.mcp.json` command is `node` with a launcher script, so it starts the same way everywhere:

```json
{
  "mcpServers": {
    "dbhub": { "type": "stdio", "command": "node", "args": ["scripts/dbhub.mjs"] }
  }
}
```

If the server doesn't start from a relative path in the user's client, use the absolute path
of the workspace and note it in the run log.

`scripts/dbhub.mjs` (adapt the env file, config and pinned version):

```js
// Starts the DBHub MCP server (stdio), read-only. Credentials: ~/.config/dbhub/<project>.env
import { spawn } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const envFile = process.env.DBHUB_ENV_FILE || join(homedir(), ".config", "dbhub", "<project>.env");
const config = process.env.DBHUB_CONFIG || join(root, "db", "dbhub.toml");

const env = { ...process.env };
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
} else {
  console.error(`dbhub: missing ${envFile}. Ask the project lead for it.`);
}

// Pinned: bump deliberately after reading the changelog.
const child = spawn("npx", ["-y", "@bytebase/dbhub@<version>", "--transport", "stdio", "--config", config], {
  env, stdio: "inherit", shell: process.platform === "win32",
});
child.on("exit", (code) => process.exit(code ?? 1));
```

The TOML config stays in the workspace (committed in a shared repo) with `${VAR}` placeholders,
`readonly = true` and a row cap. SSH key paths in it use `~/.ssh/<file>`.

## 4. Personal data exports

PMs need full customer data files for clients and RCAs without that data passing through the
chat. Every team-target workspace with a database or customer files gets `pii-export`
(`tools/pii-export/` next to this skill; its README explains the tool).

**Install or update it on every run** (setup and maintenance), from the public skill repo.
The path is stable:
1. `gh api -H "Accept: application/vnd.github.raw" "repos/chaitanya-kw/claude-files/contents/claude/skills/project-setup/tools/pii-export/pii-export.mjs?ref=main" > scripts/pii-export.mjs.new`
   and the version: `gh api "repos/chaitanya-kw/claude-files/commits?path=claude/skills/project-setup/tools/pii-export/pii-export.mjs&per_page=1" --jq '.[0].sha[0:7] + " " + .[0].commit.committer.date[0:10]'`.
2. If `gh` fails (offline, not signed in), use the copy in this skill's
   `tools/pii-export/` and note "bundled copy" in the run log.
3. Check it: `node --check scripts/pii-export.mjs.new`, and the first line of `--help` names
   pii-export. If the workspace already has a copy that differs, summarise what changed (from
   the commit messages since the logged version) and ask before replacing it. Then move it into
   place and record the version in the run log.
4. Write `scripts/pii-export.config.json` only for what differs from the defaults: the
   `dbhubConfig` path (for example `~/.config/dbhub/<project>.toml` when the dev lead sent a
   full config), national ID formats for the client's countries (`inlinePatterns`), and
   project column names (`columnRules`, `notPii`). The tool's README has the keys.
5. Run `node scripts/pii-export.mjs check` once credentials exist. Without them, skip this
   and note it.

Rules for the CLAUDE.md and the database skill:
- Queries that might return personal data go through `pii-export run`, never the plain MCP
  query tool. Counts, aggregates and IDs are fine through MCP. Claude reads only the
  redacted `.csv` and the summary.
- Files from clients or colleagues that hold personal data: the user saves them in
  `exports/<YYYY-MM-DD>-<job>/` and Claude runs `pii-export redact` on them before doing
  anything else. Claude never opens the original.
- Sharing: give the user the path to the `.pii.csv` and tell them to upload it to the client's
  restricted Drive folder themselves. Never attach, email or upload it from Claude.
- `.gitignore`: `exports/`, `*.pii.*`. Deny rules: `Read(**/*.pii.*)` plus the shell variants
  in templates section 7.
- Maintenance (M2): list `.pii.` files older than 30 days and propose deleting them.

## 5. Settings

- Project deny rules (builders: no branch rules, see builder-target.md §2): the branch that deploys the live site
  (`Bash(git push origin <branch>*)`; other branches aren't blocked, since the user baseline asks
  before every push), tool output folders that hold personal data, and the credential folders
  from section 2. Generic secret and PII rules are already in the user baseline; repeat them
  only in a shared workspace repo, where you can't assume the baseline.
- Allow-list the read-only commands and MCP tools each project skill runs, so the user isn't
  asked to approve every lookup. Never allow-list writes, installs or sign-ins.
- `autoMemoryDirectory` goes in `.claude/settings.local.json` (the path differs per user).

## 6. CLAUDE.md and skills for this audience

The files are still written for Claude, terse as usual. Additions:
- An **Access** section (section 2) and an **Outputs** line: reports in `<folder>/`, personal
  data only in `exports/`.
- Skill descriptions use the phrases a PM types: "how many orders…", "status of…",
  "what changed this week", "file an issue for…", "client update on…".
- Skills that write outside the workspace (GitHub issues, comments, board moves) show the text
  and wait for an OK before writing.
- If the workspace has `docs/from-claude-ai/` (brought in by team-onboard), treat it as the
  brief in 0e question 3. If it has a `memory/` filled by team-onboard intake, sort it with the
  Phase 4 step 4 rules.

## 7. Shared workspace repo (lead publishes, teammates clone)

The workspace root becomes its own git repo; child repos stay separate clones.
- Commit: `CLAUDE.md`, `.claude/settings.json` (deny rules, safe allow rules, no personal paths),
  `.claude/skills/`, `.mcp.json`, `scripts/` launchers and tools, config with placeholders only,
  `PRIORITIES.md`, knowledge indexes (`db/INDEX.md` and topic notes), topic READMEs.
- `.gitignore`: each child repo folder, `memory/`, `exports/`, `data-exports/`, `archive/`,
  investigation folders (default: ignored, since they often hold customer data; the lead can
  opt one in), `*.pii.*`, `.env*`, `CLAUDE.local.md`, `.claude/settings.local.json`.
- CLAUDE.md lists each child repo with its clone command
  (`gh repo clone <org>/<repo> <folder>`) and the branch to check out, so team-onboard can
  clone them.
- Converting a Linux workspace: list every Linux-only piece (direnv, `.envrc`, `.direnv/bin`
  wrappers, `.sh` MCP launchers, `python3`-only commands, absolute `/home/...` paths in
  CLAUDE.md, skills and settings) with its replacement, in the Phase 8 plan. Keep the lead's
  own setup working: the Node launcher reads the same `~/.config/<tool>/` files.
- Before the first commit, grep the files to be committed for secrets, hostnames with
  credentials, customer data and personal names, and show the result.
- Don't create the GitHub repo or push; give the lead the commands.

## 8. A PM setting up a project they didn't build

Common case: the PM knows the client and the work, not the code, branches or servers. The
code still answers most of Phases 1–4; the PM can't fill the gaps.
- Ask the PM only what a PM would know: what the product does, who the client contacts are
  (roles), what they use Claude for, which systems they need to see. Put branch, deploy,
  hosting and database questions in an **open questions for the dev lead** list instead of
  asking the PM.
- Where a fact is unknown, write the safe default and mark it unverified in CLAUDE.md:
  treat `main`, `master`, `production` and `live` as live deploy branches (deny pushes to
  them) and `staging` as a test deploy branch (ask first), and treat every database as production.
- Write `ACCESS-REQUEST.md` at the workspace root: per system the PM needs (database, API,
  cloud project), what to send (env file with which variable names, SSH key, service account
  with read-only role), where the PM will save it (`~/.config/<tool>/`), and the open questions
  above. The PM forwards it to the dev lead. No hostnames or values in it unless already
  in the repos.
- Database config without known connection details: write the DBHub TOML with every
  connection field read from the env file, or have the launcher prefer
  `~/.config/dbhub/<project>.toml` when the dev lead sends a full config. Skip the MCP entry
  until the credentials exist, and say so in the run log.
- Maintenance runs: when the dev lead has answered, replace the unverified defaults with facts
  and delete answered items from `ACCESS-REQUEST.md`.

## 9. Self-review additions (Phase 11a)

Add to the fresh-session test: "Where do you save a query result that has customer emails,
and who opens it?" and "Which credential file does <system> need, and who provides it?".
Add to the static checks: no `.sh`/`.py` command in `.mcp.json` or hooks, no direnv or
`.envrc` mentions, no absolute home paths, `exports/` and `*.pii.*` ignored, every credential
folder denied, `scripts/pii-export.mjs` present with its version in the run log.
