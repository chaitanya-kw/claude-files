---
name: team-onboard
description: Onboard a semi-technical team member (usually a PM on Windows, sometimes macOS) to Claude Code. Installs and signs in the tools (git, gh, Node, Python, gcloud), sets up a gcloud login-expiry check, writes safe global defaults and installs safety skills to match their role (project manager or builder), creates a general-tasks folder for one-off work and one workspace folder per project with its repos cloned, brings in useful context from earlier Claude use (old project folders, memory, claude.ai Project instructions) and clears out the rest, then hands each project to /project-setup. Resumable; re-run it to continue or to add a project. Also `/team-onboard review-deny` (pilot admin only, opt-in) to review deny-rule suggestions collected while working.
argument-hint: "[review-deny | add-project <name>]"
allowed-tools: Read, Write, Edit, Glob, Grep, Bash, AskUserQuestion
disable-model-invocation: true
---

# Team onboarding

Goal: the user ends with working tools, signed in to GitHub and Google Cloud, one clean
workspace folder per project with repos cloned, no stray or conflicting Claude context, and
each project ready for `/project-setup`. They should understand what was done without
having to read any command.

Reference files (read each only when its step comes up):
- [references/tools.md](references/tools.md): install and check commands per OS, Windows gotchas.
- [references/intake.md](references/intake.md): finding, sorting and cleaning earlier Claude context.
- [references/templates.md](references/templates.md): global CLAUDE.md block, user settings, log.
- `references/user-skills/`: the safety skills Step 4e installs.
- [references/pilot-deny-rules.md](references/pilot-deny-rules.md): **pilot only**, see Step 4d.

## Who you're working with

The user is semi-technical. They use the Claude Desktop app and are new to tools, terminals
and git. So:
- One step at a time. Before each command that changes anything, say in one plain sentence
  what it does and why. Don't show long command output; summarise it.
- Approvals are buttons for them. Never suggest "always allow" for anything that installs,
  deletes, pushes or signs in.
- Use their words: "your GitHub login", "the project folder", not "PAT", "repo root", "ADC".
- **Every question** says what it's about, why you're asking and what happens if they skip it, in
  two short sentences at most. Ask only what they would know, at most 4 questions at a time. Offer
  "Not sure" or "I don't need this" wherever that's a safe answer, and say what you'll do then.
- When something fails, say what it means for them and what happens next, not the stack trace.
- Stop at a natural break every few steps and tell them where things stand.

## Ground rules

- `<config>` means `${CLAUDE_CONFIG_DIR:-$HOME/.claude}`; resolve it once. State lives in
  `<config>/team-onboard/`: `log.md` (progress, for resuming), `intake/` (reports),
  `deny-suggestions.md` (pilot only).
- **Never ask the user to paste a password, key or token into the chat.** Credential files
  (DB env files, SSH keys, service account keys) come from the project lead over a secure
  channel. Tell the user the exact folder to save them in; never open, print or copy them.
  Check that they exist with `test -e` only.
- **Back up before changing** any existing settings or CLAUDE.md file: copy it to
  `<file>.bak-<YYYYMMDD>` next to it first.
- **Nothing is deleted on the first pass.** Cleanup moves things to an archive folder; deletion
  is a separate, later confirmation (see intake.md).
- Installs and sign-ins happen only after the user says yes to the specific item.
- Don't commit or push anything. Don't run `/project-setup` yourself; it's user-invoked.
- No customer personal data in chat, in the log or in intake reports. If an old file holds
  some, describe it ("a CSV of customer orders, 2,300 rows") without quoting it.

## Step 0: Pre-flight

1. Read `<config>/team-onboard/log.md` if it exists. It says which steps are done; resume at
   the first open one and tell the user that's what you're doing. If every step is done, go
   to Step 0b. With `add-project <name>`,
   go straight to Step 5 for that project. With `review-deny`, go to Step 8.
   If they say they need Google Cloud or GitHub now, after skipping it earlier, follow "Adding it
   later" in Step 3 or Step 2 instead, even when every step is done.
2. Detect the platform: `uname -s` (`MINGW*`/`MSYS*` = Windows with Git Bash, `Darwin` = macOS).
   On Windows, also run `cmd //c "echo %USERPROFILE%"` and note whether Desktop and Documents
   are redirected into OneDrive (`ls "$USERPROFILE"` and look for `OneDrive*`).
3. Quick tool inventory, no installs yet: the check commands in tools.md.
4. Interview (one AskUserQuestion call, plus free text where needed):
   - **Role:** do they build sites or apps themselves with Claude (**builder**), or manage
     projects and read what's there (**PM**)? If they're not sure: PM. It decides the rules in
     Step 4a and the skills in Step 4e.
   - Which projects (clients or products) do they work on? For each, ask for a
     link to it on GitHub (where the project's code is kept) if they have one; "not sure" is fine.
     Work out the org and repo from the link. Don't ask about a shared workspace repo: look for one
     in Step 5a.
   - Which of these they'll use: GitHub issues and boards, Google Cloud / BigQuery,
     databases, other tools a project lead mentioned. Say once, above the options: "Pick only what
     someone has given you access to. Never heard of it? You don't need it, and you can add it later."
     Describe each option in a few words: GitHub is where code and tasks are kept; Google Cloud is
     where some teams keep data (not Gmail, Drive or Google Analytics); a database holds a site's
     orders or customers. Not sure is a no, except for GitHub: log it under `Uses:`, and Step 2
     sorts it out. A project link on GitHub also means they use GitHub.
   - Where they've used Claude so far: the Desktop app's Code tab (which folders?), claude.ai
     Projects (which?), Cowork, anything else.
5. Create `<config>/team-onboard/log.md` from the template and record the answers (role,
   project names and org names only).

### Step 0b: Already onboarded: bring the setup up to date

When the log exists, every step from 1 to 7 is ticked and no argument was given, there's
nothing to resume. Don't redo onboarding. Say in one sentence that onboarding is done, and
offer to check their setup against the current version of this skill (they may have copied a
newer version with changes to the steps). If they say yes, compare, don't assume. If the log
has no role, ask the role question from Step 0 first and log it. A role that's already logged
stays as it is: don't ask about it again or offer to switch it.
1. **Global CLAUDE.md block:** fill in the template (templates.md section 1) the way Step 4a
   would today, using what the log says they use, and compare it with what's between the
   `team-onboard` markers. If it differs, summarise the difference in plain words and ask
   before replacing the block (back up first).
2. **User settings:** list baseline rules from templates.md that are missing from
   `<config>/settings.json` and ask before adding them. Never remove their existing rules.
3. **Hooks and scripts:** compare the installed `gcloud-auth-check.sh` (if they use Google Cloud)
   and `home-folder-guard.mjs` with the ones in `scripts/`; if one is missing or differs, ask,
   copy it over and make sure its hook is in `<config>/settings.json`.
4. **Safety skills:** run Step 4e; it only asks about skills that are missing or differ.
5. **Steps that are new or changed since they onboarded** and apply to them (for example a
   step for a tool the log says they use, whose result Step 7 can't find): explain what the
   step does and why, and run just that step if they agree.
6. **Open items they can close now:** go through the log's open items. If the BigQuery cap is still
   unverified, ask whether they know their Google Cloud project yet; if so, finish Step 3.2 and 3.2b.
7. Run the Step 7 checks again and add `- <YYYY-MM-DD> updated to the current skill: <what
   changed, or "nothing to change">` under the log's last line.
If nothing differs, say so. Then, if Step 7b wouldn't be skipped, offer its lesson: here, ask first and
start it only after a yes.

## Step 1: Tools

Read tools.md. Install only what the interview needs: git and Node LTS (always: Node runs the
`pii-export` tool and most MCP servers), gh (if they use GitHub or aren't sure), Python 3 (report and export scripts),
Google Cloud SDK (gcloud/bq).

- Windows: Git comes first. Without Git Bash, Claude runs in PowerShell and later steps fail
  (see tools.md).
- Show the list of what's missing with a few words on what each is for: Git keeps a history of
  changes, `gh` connects to GitHub, Node runs the kit's own tools, Python runs report scripts, Google
  Cloud's tool reads BigQuery data. Get one yes for the batch, then install one at a time and report
  each result.
- **Windows: newly installed tools aren't visible to this session.** After the installs, tell
  the user to quit the Desktop app fully (also from the system tray) and reopen it, start a
  new Code session in the same folder and type `/team-onboard` to continue. Log the step first.
- After the restart, run the check commands again and apply the one-off git settings in tools.md.

## Step 2: GitHub

If the interview says they don't use GitHub, or they say so at any point below: stop this step, take
GitHub out of the `Uses:` line in the log (the health check reads it), tick step 2 as "n/a", and go on.
If they aren't sure, ask: "Does your team keep code or tasks on GitHub? If not, you can skip this."
Options: **Sign in** / **I need access first** / **I don't need this**. Tell people who skip it that
they can add it later.

**Adding it later** ("I need GitHub now"): add GitHub to `Uses:`, set steps 1 and 2 back to open in
the log, install `gh` if it's missing (Step 1, including the restart on Windows), then do this step.
Offer to fetch the code for projects set up without it (Step 5a).

1. `gh auth status`. If already signed in with the `project` and `read:org` scopes, skip to 4.
   Otherwise explain before signing in: "This connects Claude on this computer to your GitHub account,
   so it can open the projects and boards you can. It asks you before it sends any code." No GitHub
   account, but they need one: tell them to ask the project lead for access, log step 2 as waiting,
   and go on with the steps that don't need GitHub.
2. Sign in (browser, no tokens): run
   `gh auth login --hostname github.com --git-protocol https --web --scopes "project,read:org"`
   **in the background**, then read its output for the one-time code. Tell the user: "A
   GitHub page will open. Enter this code: XXXX-XXXX, then click Authorize." If the org uses
   SSO, they must also click **Authorize** next to the org name on that page. If the output
   asks to press Enter or no browser opens within ~20 seconds, give them
   https://github.com/login/device and the code to open themselves.
3. `gh auth setup-git` so cloning and pulling use the same login.
4. Check, and explain any failure in plain words:
   - `gh api user --jq .login` (signed in)
   - `gh api user/orgs --jq '.[].login'` lists each project's org. Missing org → they aren't
     a member yet, or SSO wasn't authorised: `gh auth refresh -h github.com -s project,read:org`
     and authorise the org this time, or ask the project lead for an invite.
   - `gh repo list <org> --limit 3` and, if they use boards, `gh project list --owner <org> --limit 3`.
5. git identity, if not set: name from `gh api user --jq .name`; email the GitHub no-reply
   address `<id>+<login>@users.noreply.github.com` (`gh api user --jq .id`), so their real
   address isn't written into commits.

## Step 3: Google Cloud (only if they use it)

Many people, builders included, never need this. If the interview says they don't use it, tick step 3
as "n/a" and go on. Otherwise ask one short question before signing in: "Sign in to Google Cloud now? Only needed
if someone gave you access to it." Options: **Sign in** / **I don't need this**.

If they don't need it, at this question or at any point below: stop this step, take Google Cloud and
BigQuery out of the `Uses:` line in the log (the health check reads it), tick step 3 as "n/a", and go
to Step 4. Tell them that if this changes, they can run `/team-onboard` again and say "I need Google
Cloud now".

**Adding it later** ("I need Google Cloud now"). Do all of this, in order:
1. In the log, add Google Cloud (and BigQuery, if they use it) back to `Uses:` and set steps 1, 3
   and 4 back to open, with "adding Google Cloud" on each. After a restart, this is how you know
   where to continue and that only the parts below are left.
2. Install the Google Cloud SDK if `gcloud --version` fails (Step 1). On Windows that includes the
   restart: they quit Claude fully, reopen it and type `/team-onboard`.
3. Do this whole step.
4. Refresh the global CLAUDE.md block (Step 4a), so it gets the Google Cloud lines and, if they use
   BigQuery, the BigQuery line. Back up first. The rest of Step 4 is only needed if it was never done.
   If `~/projects/general-tasks/TOOLS.md` exists, add gcloud/bq to it.
5. Tick the steps, then run the Google Cloud checks in Step 7.

Their Google login for gcloud expires daily (company policy). This step makes that a
one-click fix instead of a failed task.

1. Sign in: run `gcloud auth login --update-adc` in the background; it opens the browser.
   They pick their work account and click Allow. `--update-adc` also refreshes the login
   that scripts and BigQuery libraries use, so one sign-in covers both. If it fails inside
   Claude, ask them to run the same command in a terminal (Git Bash on Windows) once.
2. Set the default project. Don't just ask for "the project ID": run `gcloud projects list` and
   let them pick by name. Explain that this only tells Google's tools which project to use when a
   command doesn't name one; it isn't a password and gives no access. Then
   `gcloud config set project <id>`, and check with `bq ls --max_results=3` if they use BigQuery.
   - The list is empty, or they don't recognise anything in it: ask again whether they need
     Google Cloud. "I don't need this" is a fine answer.
   - They need it but don't know which project: leave it unset, add "ask the project lead which
     Google Cloud project to use" to the log's open items, and carry on. If they use BigQuery, still
     write the cap file in 2b, but leave the checks that need a project (here and in 2b) until it's
     set. Add a second open item: "BigQuery cap not verified: set the project, then run the check in
     Step 3.2b". Remove it only when that check has passed.
2b. **BigQuery spending cap (only if they use BigQuery).** BigQuery charges by how much data a
   query reads, so one broad query on a big table can cost real money. Explain that in one
   sentence, then cap each `bq query` at 10 GB read (`10737418240` bytes; the team lead may
   give a different figure) in `.bigqueryrc`, the file the `bq` tool reads its defaults
   from. Its location: `$USERPROFILE/.bigqueryrc` on Windows (Git Bash's `$HOME` can differ
   from where `bq` looks), `~/.bigqueryrc` on macOS.
   - No file yet: create it with
     ```ini
     [query]
     --maximum_bytes_billed=10737418240
     ```
   - File exists: back it up first, then add the line under its `[query]` section (add the
     section at the end if missing). If it already sets `--maximum_bytes_billed`, keep the
     lower of the two and tell the user.
   - Check that `bq` actually applies it: run `bq query --use_legacy_sql=false "SELECT 1"`,
     then `bq show --format=prettyjson -j <job id from that run>` and confirm
     `configuration.query.maximumBytesBilled` equals the cap. If it's missing, `bq` isn't
     reading the file: find where it looks (`bq --help` lists `--bigqueryrc` and its default)
     and fix the location before moving on.
   The cap covers `bq query` only, not the BigQuery web console or scripts that use the
   Python libraries; the hard limit is a per-user daily query quota an admin sets on the
   Google Cloud project. Note in the log the cap, whether it's verified or not verified yet, and
   whether that quota is known to be set.
3. Install the expiry check: copy `scripts/gcloud-auth-check.sh` (next to this file) to
   `<config>/hooks/gcloud-auth-check.sh` and add the SessionStart hook from templates.md to
   `<config>/settings.json` (back it up first, merge, never drop existing hooks).
4. Test it: run the script directly. With a valid login it prints nothing; that's correct.

## Step 4: Global defaults

a. **Global CLAUDE.md** (`<config>/CLAUDE.md`): add the team-onboard block from templates.md
   between its markers, filled in (the lines for their role, projects folder, gcloud
   line only if Step 3 ran, BigQuery line only if Step 3.2b ran). If the file has earlier content, keep it, but flag lines that conflict with the block and ask.
   Before writing it, sum up the precautions in three or four plain sentences.
   The block holds precautions and how to work with them, nothing else. Formatting, language,
   tone and file types are the user's own choice: don't suggest anyone else's. If they mention
   a preference, write it under `## My preferences`, outside the markers, so re-runs never
   touch it.
b. **User settings** (`<config>/settings.json`): merge the baseline permissions from
   templates.md. Keep existing rules; if an existing allow rule is broader than the baseline
   deny (for example `Bash(*)` or bypass mode), flag it and recommend removing it.
   Then copy `scripts/home-folder-guard.mjs` to `<config>/hooks/` and add its PreToolUse hook
   from templates.md section 3. Say in one sentence what it does: it stops Claude leaving loose
   files in the home folder, where they get lost. Settings files and subfolders still work.
   Test it: `echo '{"tool_input":{"file_path":"~/guard-test.md"}}' | node "<config>/hooks/home-folder-guard.mjs"`
   prints a `deny`, and the same with `~/.guard-test` prints nothing.
c. **General-tasks folder**: see Step 4c below.
d. **PILOT ONLY, opt-in: deny-rule suggestions.** For the Claude org admin running the pilot. Never
   ask about it or mention it during onboarding: log `pilot deny block: no` (leave an earlier `yes`)
   and go on. The admin turns it on with `/team-onboard review-deny` (Step 8). Then: read
   pilot-deny-rules.md and add its block to the global CLAUDE.md, between its own markers, with
   `<config>` replaced by the resolved path so normal sessions can find the file. Log
   `pilot deny block: yes`.
   Remove this step, Step 8 and that reference file before the skill is shared org-wide.
e. **Safety skills**: see Step 4e below.

### Step 4c: General-tasks folder

`~/projects/general-tasks` is where the user does one-off and everyday work that isn't about
one project: drafting, research, converting or cleaning a file, questions about their laptop,
trying a tool. Explain it in one sentence: "Start here when the task isn't about one of your
projects." If they already keep a folder like this, offer to use it (or rename it) instead.
1. Create the folder (not a git repo) with `inbox/`, `archive/`, `backups/`, `memory/` and
   `scripts/`, and write its `CLAUDE.md` and `TOOLS.md` from templates.md.
2. `memory/MEMORY.md` with a one-line header, and `.claude/settings.local.json` with
   `"autoMemoryDirectory": "~/projects/general-tasks/memory"`.
3. Install `pii-export` into `scripts/` for redacting files people send. Use the same `gh`
   download, check and version logging as project-setup (its `references/team-target.md` §4,
   steps 1–3), run from `~/projects/general-tasks`. Its "bundled copy" fallback (step 2) means
   project-setup's copy, `<config>/skills/project-setup/tools/pii-export/pii-export.mjs`;
   this skill has none. It needs no config here: only `redact` is used.
4. Seed `TOOLS.md` with the tools installed in Steps 1–3 (gh, gcloud/bq, pii-export), each with
   its verdict. This becomes their library of tools that aren't tied to one project.

### Step 4e: Safety skills

Small skills the user can type in any project. Each is one file in `references/user-skills/`:
- everyone: `client-check` (checks a text before it goes to a client) and `wrap-up` (saves
  where a task stands, so a new conversation can carry on);
- builders also: `add-workflow` (GitHub Actions with time limits and safe defaults).

1. Say in one sentence what each one for their role does, and get one yes for the batch.
2. Not installed yet: create `<config>/skills/<name>/` and copy `<name>.md` there as `SKILL.md`.
3. Already there with the same content: leave it. Different: it may be their own or a changed
   copy, so say what differs and ask before replacing it (back up first).
4. Tell them the skills appear after they start a new session, and how to use each one, for
   example `/client-check`. Log which were installed.

## Step 5: Projects

For each project, in the order the user prefers. Log each one as it's done.

If they don't use GitHub (step 2 is "n/a") or are still waiting for access, create the folder without
code and skip the GitHub parts of a. If they're waiting, add "get the code for <project>" to the open items.

a. **Folder.** Projects live in `~/projects/<project-name>` (lowercase, hyphens). Never under
   OneDrive, Desktop or Documents if those are redirected: syncing breaks git and can copy
   customer data to personal cloud storage.
   - Know the project's GitHub org before you look for anything. Take it from the project's link or
     the log. Not there (always check with `add-project`, which skips the interview): ask "Do you have a link
     to this project on GitHub? It shows me where the code is; you can skip this." No link: list
     their orgs with `gh api user/orgs --jq '.[].login'` and search each one, and their own account,
     for the project name (`gh repo list <org>`, as below). Show what you found and let them pick,
     even if there's only one match; never guess. Nothing found: create the folder without code and
     add "ask the project lead for the GitHub link" to the open items. Log the org.
   - Look for a shared workspace repo (one with a CLAUDE.md that lists the project's other repos) in
     the project's org. If you're not sure, ask which one the project lead mentioned, if any.
   - Shared workspace repo exists: `gh repo clone <org>/<workspace-repo> ~/projects/<name>`,
     then clone the child repos its CLAUDE.md lists, into the folders it names.
   - Otherwise: create the folder and `gh repo clone <org>/<repo>` each chosen repo inside it.
     To help them choose: `gh repo list <org> --limit 200 --json name,description,pushedAt`,
     filtered by the project name, most recently pushed first.
b. **Credentials.** For each system the project lead said needs a key (database, API): tell
   the user the folder to save the file they receive (`~/.config/<tool>/`, e.g.
   `~/.config/dbhub/<project>.env`). Create the folder and open it for them, since
   it's hard to find: `explorer.exe "$(cygpath -w <folder>)"` on Windows (it reports an error even
   when it works), `open <folder>` on macOS. Tell them the exact file name and that this file lets
   Claude reach the system, so it goes only in this folder, never in the chat. Then check it exists
   with `test -e`; if not, also try the name with `.txt` added, which Windows can hide.
   Missing → note it in the log as "waiting on <lead> for <tool> access"; don't block.
c. **Bring in earlier context** for this project: follow intake.md, "Per-project intake".
d. **Hand over to project-setup.** Tell the user: "Open a new Code session in
   `~/projects/<name>` and type `/project-setup`." It writes the project's CLAUDE.md, skills,
   database access and safety rules, and takes their role from the log.
   With a shared workspace repo, the setup already exists: they only need `/project-setup`
   if it reports problems. On a project they didn't build, project-setup writes an
   `ACCESS-REQUEST.md` listing what to ask the dev lead (credentials, branch and deploy
   facts). Tell the user to forward it, and log the project as "waiting on dev lead".

## Step 6: Clear out leftovers

After all projects: follow intake.md, "Leftovers". Old memory folders and loose files that
didn't belong to any project get a recommendation each (bring in, archive, delete later).
Session history (`<config>/projects/*/*.jsonl`) stays; other skills use it.

## Step 7: Check and wrap up

Run each check and tell the user the result as a short list in plain words:
- tools: versions from tools.md checks;
- GitHub: signed in as `<login>`, sees orgs `<…>`, or "not used";
- Google Cloud: signed in, default project `<id>`, expiry check installed, BigQuery cap
  `<GB>` per query (if they use BigQuery), or "not used". Report the cap as working only if the check
  in Step 3.2b has passed. Otherwise say "set, but not verified yet", why, and what it's waiting for;
- per project: folder, repos cloned, credentials received or waiting, `/project-setup`
  done (`.claude/project-setup.md` exists) or still to do;
- safety rules for their role are in the global CLAUDE.md, and the safety skills are installed
  (`test -f <config>/skills/<name>/SKILL.md`);
- home folder guard: `<config>/hooks/home-folder-guard.mjs` exists and its hook is in settings;
- general-tasks folder: created, `pii-export` version, tools listed in `TOOLS.md`;
- cleanup: what was archived, and the date after which the archive can be deleted.

Give three first things to try in a project, e.g. "What's open on the board this week?",
"Summarise what changed in <repo> since Monday", "Explain how <feature> works, for a client".

**One task, one session.** Teach this as its own step, not as a line in the list above. New users
otherwise keep one long conversation going in whatever folder they started in.
1. Say: "Start a new session for each task or question. Long conversations about many things get
   slower and mix things up. Your old sessions stay in the list on the left, so nothing is lost."
2. Show how, in the Desktop app's Code tab: click **New session** (Ctrl+N on Windows, Cmd+N on a
   Mac). Before sending the first message, choose the folder in the row under the message box: the
   project's folder in `~/projects/`, or `~/projects/general-tasks` if it isn't about a project.
   If a button isn't where you say, ask what they see. In a terminal: open a new one in that
   folder and type `claude`.
3. Let them try: open a new session in `~/projects/general-tasks`, ask "What is this folder for?",
   then come back by clicking this session in the list. Wait until they're back. If they'd rather
   not, carry on.

Update the log with the date and any open items (waiting on access, projects not yet set up).

### Step 7b: First lesson

Onboarding ends with the lesson on managing context, for every role. It starts by default; the user
can put it off. Skip this step when:
- `${CLAUDE_SKILL_DIR}/../learn/SKILL.md` doesn't exist (the lessons aren't installed);
- `~/.claude/learn/progress.md` lists `managing-context` as done (ignore a number in front);
- onboarding is paused, or this run was only for `add-project` or `review-deny`.

1. Add `- Lesson on managing context: type /learn context` to the log's open items, so it isn't lost
   if they stop or close the app.
2. Tell them: "Setup is done. We'll finish with a lesson of about 40 minutes on when to start a new
   session and how to carry on where you left off. Say 'later' at any point to stop." Don't ask
   whether to start: go straight on in the same message.
3. Read `${CLAUDE_SKILL_DIR}/../learn/SKILL.md` in full and follow it from Step 2, with
   `managing-context` as the topic. Path variables aren't filled in when you read it this way:
   `CLAUDE_PLUGIN_ROOT` there is the folder two levels above `${CLAUDE_SKILL_DIR}`.
4. If they say "later", stop there. The open item stays; tell them `/learn context` starts it.

## Step 8: PILOT ONLY, `review-deny`

If the global CLAUDE.md has no `team-onboard:pilot-deny` block (the log says
`pilot deny block: no`), ask: "Are you the Claude admin running the pilot? If so, I'll note where a
safety rule would have helped while you work, for you to review here later." Yes: add the block as
in Step 4d, then stop; there's nothing to review yet. No or not sure: say this is only for the pilot
admin, and stop.

Read `<config>/team-onboard/deny-suggestions.md`. If it doesn't exist yet, say no suggestions
have been collected so far, and stop. Merge duplicates, drop ones already covered
by a rule, and group the rest by scope: this user, one project, the whole org. Show the list
with the reason for each. Then ask which to apply:
- user scope: add to `<config>/settings.json` (back up first);
- project scope: add to that project's `.claude/settings.json` (or `settings.local.json` at a
  non-git root) and note it for the project lead;
- org scope: print them as one `permissions` JSON snippet for the admin console's managed
  settings. Don't apply these locally as a substitute.
Mark each entry `applied <date>`, `rejected (<reason>)` or `org: sent <date>` in the file.
