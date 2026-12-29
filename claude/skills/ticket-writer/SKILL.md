---
name: ticket-writer
description: Write or tidy up a GitHub issue in one common format (requirement/task, bug, question/decision or client feedback), using the project's tickets.config.json. Use when the user asks to create, draft, write, raise or log a ticket, issue, task, bug or requirement; pastes rough notes, a client request or a Slack message to turn into a ticket; says "this is feedback from client", "client found this while testing" or "create feedback"; or asks to clean up an existing ticket into the standard format.
---

# Ticket writer

Every ticket follows the same layout, so a PM, client, developer or tester can understand it without asking.

**Create nothing until the user says yes to the draft.** That covers creating, editing, commenting on, linking, closing and reopening issues.

This skill holds no project details. They come from `tickets.config.json` in the workspace. Never add project, client or people details to the skill itself.

## 1. Load the project config

Look in the current folder and its `.github/`, then in each parent folder, then one level down:

```bash
d=$PWD; while :; do for f in "$d/tickets.config.json" "$d/.github/tickets.config.json"; do [ -f "$f" ] && echo "$f"; done; [ "$d" = "$HOME" ] && break; p=$(dirname "$d"); [ "$p" = "$d" ] && break; d=$p; done
find . -maxdepth 3 -name tickets.config.json -not -path '*/node_modules/*'
```

If the loop is blocked, check the same places with plain paths. Use the first match. If only the second command finds any and there are several, use the one the request is about, or ask.

If nothing is found and this is a git repo, a teammate may already have added one that isn't in this checkout:

```bash
git fetch -q origin
for b in $(git symbolic-ref -q --short refs/remotes/origin/HEAD) origin/chore/tickets-config; do git show "$b:.github/tickets.config.json" 2>/dev/null && echo "found on $b" && break; done
```

If found there, use it, and tell the user which branch it is on and whether its PR is still open.

- **No config anywhere:** this is the first use on this project. Say so, and walk the user through `references/config.md`: build the config, get a yes, commit it and open a PR. Then carry on with the ticket they asked for, without waiting for the PR to be merged. If the user declines the setup, stop following this skill and leave the project's own ticket format alone.
- **A parent folder can't be read:** that isn't the same as no config. Ask the user to allow access to the folder above the repo, or to paste the file's path. Don't draft from guessed settings.
- **The request is about a project the config doesn't cover:** treat it as no config.

Also read the workspace's `CLAUDE.md`. Its rules on issues win over this skill.

## 2. Pick the repo

In this order:
1. The repo or ticket the user names.
2. The current folder's git remote. Code and issues can live in different repos: if the remote matches an entry's `code_repos`, file the ticket in that entry's `repo`. Compare names without regard to upper or lower case, and ignore SSH host aliases.
3. The `covers` text of each entry in `issue_repos`.

Never file in a repo that isn't an `issue_repos` entry. If the work spans several repos, file it where the main change happens and suggest a parent with one sub-issue per repo.

## 3. Decide the kind

Decide from the text; don't ask the user to choose.

- **Bug:** something should work and doesn't ("error", "wrong amount", "not saving", "shows X instead of Y").
- **Requirement / task:** something new or different is wanted ("add", "we need", "change X to Y"), or setup and clean-up work.
- **Question / decision:** work can't continue until someone chooses ("should we", "A or B", "client to confirm").
- **Client feedback:** the text comes from the client ("client says", "feedback from client", a pasted client email or UAT comment). This wins over the other kinds. Inside it, mark whether it is a bug, a change request or a new request.
- **Several items:** one ticket per item, or a parent with sub-issues.

Start the reply with: **"This looks like a _<kind>_ for _<project>_, because <short reason from their text>."** If it's between two kinds, say which you picked and that they can switch. Ask only if the text is too thin to tell.

Then pick the **issue type**:

- **Bug:** something is broken, including a bug the client found.
- **Feature:** new functionality.
- **Enhancement:** a change to something that already exists, including a client change request.
- **Task:** a specific piece of work that is neither, such as setup, content, data or documentation.
- **Maintenance:** upkeep, such as updates, refactors and infrastructure.
- **Question:** a decision is needed.
- **Epic:** a parent that only groups other tickets.

## 4. Check for an existing ticket

```bash
gh issue list -R <repo> --state all --search "<2-3 key words>" --limit 10
```

If there is a close match, say so first ("This looks like a follow-up to #<n> (<state>)") and suggest adding to it or linking it instead of a duplicate. All search words must match, so retry with fewer or different words before deciding there is nothing.

## 5. Find the parent

**Every ticket needs a parent, or a clear note that it has none.** Hours and progress reports often roll up through parents. Epics at the top level are the exception.

Use the first that applies:
1. The parent the user names.
2. **A bug or client feedback about an existing task:** that task. Search the config's repos with 2-4 key words (screen, feature, button), adding `--json number,title,state,assignees,labels,updatedAt,closedAt`. Prefer tickets being tested or recently deployed or closed, then open tasks and requirements, then the same area, then the most recently updated.
3. **Anything else:** the open epic or priority it serves. Look at `parents.priorities_file`, then open issues with `parents.label`, then open issues of type Epic (`--search "type:Epic"`), then the parents of recent tickets in the same area.
4. `parents.catch_all`, if the config has one.

In the draft, show it as **"Parent: #<n> <title> (<why>)"**.
- **Two or three close matches:** list them with one reason each and ask which one.
- **No match:** say "No parent found: this ticket won't roll up to a priority" and ask for one. If the user is happy without, carry on.
- **The parent is closed:** still use it, and ask whether it should be reopened.

### Client feedback
- **"This is feedback from client", "feedback for #<n>", "client found this while testing":** put it under the task it is about.
- **"Create feedback", "new feedback", "standalone feedback":** don't search for a task. Use step 5.3 or 5.4 for the parent.
- **Several points, all about one task:** one sub-issue per point, directly under that task.
- **Several points about different tasks:** one parent, `Client feedback <YYYY-MM-DD>: <topic>`, with one sub-issue per point. Each point names its own task under **Related → Original ticket**.

## 6. Assignee and priority

For a bug, client feedback or sub-issue that belongs to an existing **task**, copy both from that task. Don't copy from an epic, a priority or the catch-all: they say who owns the theme, not who does this ticket.

- **Assignee:** `gh issue view <n> -R <repo> --json assignees -q '.assignees[].login'`. Show "Assignee: <login> (same as #<n>)".
- **Priority:** the board's Priority field, then a `**Priority:**` or `**Impact:**` line in the body, then a priority label. Show "Priority: <value> (same as #<n>)".

```bash
gh api graphql -f query='query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){issue(number:$n){projectItems(first:5){nodes{project{title} fieldValueByName(name:"Priority"){... on ProjectV2ItemFieldSingleSelectValue{name}}}}}}}' -f o=<owner> -f r=<repo> -F n=<n>
```

- What the user says always wins.
- No task, or the task has no assignee: leave it unassigned and say so. Never guess.
- No priority to copy: choose from the content. **Urgent:** money, orders or customer data affected now. **High:** wrong result shown, or needed this week. **Medium:** annoying, or needed this month. **Low:** cosmetic or nice to have.
- The ticket's own impact clearly differs from the copied priority: keep the copy and add "Suggest <value> because <reason>".
- Always write the priority in the body too, so it shows on boards without the field.

## 7. Type, labels and title tags

Check what exists every time, because orgs and repos change:

```bash
gh api orgs/<owner>/issue-types -q '.[]|select(.is_enabled)|.name'   # a 404 means the owner has no issue types
gh label list -R <repo> --limit 200 --json name -q '.[].name'
```

**Issue type**, first that works:
1. The org has the type: set it with `--type`. Add no type label or title tag.
2. The repo has a matching label (`types` in the config, else a label with the same name): use the label.
3. Otherwise put it in the title: `[BUG]`, `[FEATURE]`, `[ENHANCEMENT]`, `[TASK]`, `[MAINTENANCE]`, `[QUESTION]`, `[EPIC]`.

**Labels** the ticket should carry:
- **Client feedback:** the config's `labels.client` (default `client request`).
- **UI or Functionality**, on every bug, and on other tickets when it helps:
  - `UI`: it looks wrong but works (layout, colour, text, spacing, icon, typo).
  - `Functionality`: it behaves wrong (calculation, saving, data, status, permission, email or export content).
  - Both if both are true. If unsure, use `Functionality` and say so.
- **Region**, from `labels.region`, when the ticket is for one region only.
- **Topic**, from `labels.topic`, when one clearly fits.

If a client, UI, Functionality or region label is missing from the repo, put it in the title as a tag instead: `[CLIENT]`, `[UI]`, `[FUNCTIONALITY]`, or the region name. Skip missing topic labels, since the area is already in the title. Don't create labels. Never set the labels in `labels.never_set`.

**Title:** `[TAGS] Area: what changes`
- Requirement: `Area: what changes`. Bug: `Area: what goes wrong`. Question: `Area: question?`. Feedback: `Area: what the client reports or asks for`.
- Plain language, under about 80 characters without the tags.
- Tags only for what couldn't be set as a type or label, type first: `[BUG][UI] Checkout: button overlaps the logo`. Never repeat something already set.

## 8. Draft

Read `references/templates.md` and fill the matching template. Use the **Small ticket** template when the change is one obvious thing that needs no rules, setup or decisions, such as a typo or a changed label.

- The summary must make sense to a non-developer.
- Each acceptance criterion is a scenario someone can test: who, what they do, the exact result. Include one saying existing behaviour is unchanged.
- **Never invent** figures, IDs, dates, roles, decisions or test results. Write `TODO:` and list the TODOs after the draft. Only write "checked on" or "Confirmed" if someone did reproduce it.
- Leave out sections with nothing to say.
- **No customer personal data:** no names, emails, phone numbers or addresses. Use order or record numbers, or "a customer". If a screenshot shows personal data, ask for a redacted one.
- Put a bare `@name` only for a real GitHub login the user wants notified.
- Follow `notes` in the config, for example on language.

Show repo, title, type, labels, priority, assignee, parent and body. Say which types or labels were missing and became title tags. Then ask for a yes.

## 9. Create

Write the body to a file in the scratchpad or temp folder, not the repo.

```bash
gh issue create -R <repo> --title "<title>" --body-file <file> [--type "<type>"] [--label "<label>"] [--assignee "<login>"] [--parent <issue url>]
```

Use the parent's full URL, so it also works across repos. Create parents before their sub-issues.

If the command fails, check that no issue was created before trying again. Then drop only the part that failed:
- **`--type` or `--parent` is an unknown flag:** `gh` is too old. Suggest updating it. For now, create without the flag, then use the API:
  ```bash
  gh api -X PATCH repos/<repo>/issues/<n> -f type="<type>"
  gh api -X POST repos/<parent repo>/issues/<parent n>/sub_issues -F sub_issue_id=$(gh api repos/<repo>/issues/<n> -q .id)
  ```
- **The type can't be set:** use the label or title tag from step 7.
- **The parent can't be linked:** keep `Parent: <ref>` in the body.
- **The assignee can't be assigned:** create it unassigned.

If the config has a `board`, add the ticket and set Priority when the board has that field:

```bash
ITEM=$(gh project item-add <number> --owner <board owner> --url <issue url> --format json -q .id)
PROJECT=$(gh project view <number> --owner <board owner> --format json -q .id)
gh project field-list <number> --owner <board owner> --limit 50 --format json   # Priority field id and option ids
gh project item-edit --id "$ITEM" --project-id "$PROJECT" --field-id <field id> --single-select-option-id <option id>
```

If the token lacks access, the user can run `gh auth refresh -s project`.

Reply with the issue link, and anything that was dropped or failed.

## Tidying an existing ticket

Read it with `gh issue view <n> -R <repo> --json title,body,comments,labels,parent,issueType` (leave out fields an older `gh` rejects). Map everything into the matching template, including decisions buried in comments, and lose nothing. Show the new title and body as a draft, and what is missing (parent, type). Edit only after a yes.
