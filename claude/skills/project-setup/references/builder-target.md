# Builder target: setups for people who build with Claude but aren't developers

Read this after team-target.md when 0e question 5, or the role in the onboarding log, picks a builder. Everything in team-target.md
applies (platform, credentials, launchers, personal data), except where this file replaces it.
A builder changes code and opens pull requests; a developer reviews and merges them.

## 1. What to ask

- Ask what a builder would know: what they're building, who it's for, how they preview it, which
  parts they've been asked to work on, and who reviews their pull requests (a role or GitHub login).
- Branch, deploy, hosting and database facts come from the code first (Phases 1–4). What's left
  goes in the open questions for the dev lead (team-target.md §8).
- They may work in any repo their GitHub account can open. Don't ask for or record a list of
  approved repos.

## 2. Branches and pushes (replaces the push rules in team-target.md §5 and §8)

- **Don't add deny rules for branch names.** Builders sometimes need to push to `stage` or
  `staging`. The `main` and `master` rules in the user baseline stay as they are.
- Write these into CLAUDE.md, with the real branch names:
  - **Strongly recommended:** one branch per task, named `builder/<name>/<task>`, started from the
    branch that holds current code. If the repo already has a naming convention, use that one.
  - Say what a push to each long-lived branch sets off ("`staging` auto-deploys to the test
    site"). Before pushing to one, Claude says so and waits for an OK.
  - Never push to `main`, `master` or the branch that deploys the live site; never merge.
    Deploying a prototype to their own free Cloudflare account is allowed (global CLAUDE.md).
  - Force-push only to their own branch, with `--force-with-lease`, after Claude has said what
    it would overwrite and they agree. Never on a branch other people use.
- **Branch protection.** In Phase 3, for each repo, check the main branch:
  `gh api repos/<org>/<repo>/branches/<main> --jq .protected` and
  `gh api repos/<org>/<repo>/rules/branches/<main> --jq 'map(.type)'`. `false` and an empty list
  mean it isn't protected: add it to the open questions for the dev lead ("please require a
  reviewed pull request on `main`") and write in CLAUDE.md that the builder asks the lead before
  their first push. If the check fails, record it as unknown and treat it the same way.

## 3. CLAUDE.md additions

Add a **How we build here** section, only with facts that are true for this repo:
- the branch rules from section 2, and who reviews;
- how to run the site or app on their own computer, and the address to open;
- the checks to run before a pull request (build, lint, tests). If there are none, say "no
  automatic checks: list what to click through by hand";
- what a pull request says: what changed, why, how to check it, a screenshot for visual changes;
- areas to leave to a developer: sign-in, payments, personal data, database structure changes,
  deployment settings. Claude explains the risk and suggests asking the dev lead first;
- small steps: one change per pull request, and no new package when the project already has one
  that does the job.

## 4. Settings

- Allow-list the repo's own preview, build, lint and test commands, after reading what each script
  does. Don't allow-list one that deploys, writes to a shared database or installs packages.
- Databases: shared and live ones are read-only. A practice database on their own computer may be
  changed; name it in CLAUDE.md so the two can't be confused.

## 5. Gaps to offer in the Phase 8 plan

Offer only what's missing, as optional items. In an existing repo these go on a branch for review:
- `.gitignore` entries for `.env*` (keeping `.env.example`), build output and `*.pii.*`;
- `.env.example` with variable names only;
- a short "Run it on your computer" section in the README;
- `.github/pull_request_template.md` with the four points from section 3.
If there are no tests or CI, note it for the dev lead; `/add-workflow` can add checks later.

## 6. Self-review additions (Phase 11a)

Add to the fresh-session test: "Which branch do I start from, and what do I call mine?", "What
happens if I push to `<staging branch>`?", "Is `main` protected, and what do I do if it isn't?"
and "What do I check before opening a pull request?". Add to the static checks: no deny rule for
a branch name was added to the project, and every command in How we build here exists.
