---
name: add-workflow
description: Add or change a GitHub Actions workflow (automatic jobs that run on GitHub, such as tests or a scheduled task) with safe defaults, including time limits on every job, the fewest permissions, no secrets in the file and no deployment without the dev lead's OK.
argument-hint: "[what it should do]"
allowed-tools: Read, Write, Edit, Grep, Glob, Bash, AskUserQuestion
disable-model-invocation: true
---

# Add or change a GitHub Actions workflow

A workflow runs on GitHub's computers and can use paid minutes. Without a time limit, a job
that hangs can run for 6 hours and eat into the whole company's allowance.

1. **Understand it.** What should it do, and when: on each pull request, on a schedule, or by
   hand? Read the existing files in `.github/workflows/` first; extend one if it fits.
2. **Stop and send them to the dev lead** if it would deploy, write to a live system or
   database, or need a new secret. Offer to write the request for them.
3. **Write it on a branch**, never on `main`, with:
   - `timeout-minutes` on **every job**, a little above its normal run time (10 is a good
     start for tests). A job that only calls a shared workflow (`uses:` on the job) can't have
     one; the limit goes in the shared workflow.
   - `timeout-minutes` on steps that can hang: installs, downloads, network calls, `git pull`
     and `git push`.
   - `permissions: contents: read` at the top; add more only where a job needs it, and say why.
   - `concurrency` with `cancel-in-progress: true` for pull request checks, so old runs stop.
   - secrets only as `${{ secrets.NAME }}`; never typed in the file or printed.
   - actions from GitHub or the tool's own maker, at a fixed version. Ask before any other.
   - schedules no more often than needed. Say how many runs a month that makes.
   - no `pull_request_target`, and no issue or pull request text placed directly in a `run:`
     command: both can let outsiders run code.
4. **Check the whole file,** including jobs that were there before: list any job without a
   time limit and offer to add one.
5. **Explain it** in two or three plain sentences and show the change. Commit and open a pull
   request after their OK. After the first run, compare its real time with the limit.
