---
name: wrap-up
description: Save where a task stands in one short note (what's done, what's next, decisions, open questions), so a new conversation can pick it up without the old one. Use it before stopping, or before moving on to a different task.
argument-hint: "[task name]"
allowed-tools: Read, Write, Edit, Glob, Grep, Bash(git status *), Bash(git branch *), Bash(git log *), Bash(git rev-parse *), Bash(git check-ignore *), AskUserQuestion
disable-model-invocation: true
---

# Wrap up a task

Write the note from this conversation. Don't re-read the project or start new work.

1. **Which task?** Use the name the user gave, or name it after the work. If this conversation
   covered several unfinished tasks, list them in one line each and write one note per task.
   Finished tasks don't get a note.
2. **Check what's saved.** In each git repo this work changed, look at the branch, files not
   committed yet and commits not pushed yet. Only report it: don't commit, push or tidy up.
3. **Write `wrap-up/<task>.md`** in the folder this conversation was opened in (short name,
   lowercase, hyphens). If the task already has a note there, read it and replace it with the
   current state; don't add to the end. At most 40 lines, leaving out empty headings:

   ```markdown
   # <Task>
   Updated: <YYYY-MM-DD>. Repo and branch: <repo, branch, or "none">

   Goal: <one sentence>

   ## Done
   ## Next
   <the first step, specific enough to start on>
   ## Decisions
   <what was decided and why, including what was tried and didn't work>
   ## Open questions
   <and who can answer them>
   ## Files that matter
   ```

   Mark anything that wasn't tested or confirmed. Point to files instead of copying them in.
   No passwords, keys or customer personal data.
4. **Keep the note out of the code.** If the folder is in a git repo and
   `git check-ignore wrap-up/<task>.md` prints nothing, add `wrap-up/` to the file that
   `git rev-parse --git-path info/exclude` names. That setting stays on this computer.
5. **Leave the project's instructions alone.** Don't add task progress to `CLAUDE.md` or memory.
   If something learned here will be true for every future task, suggest that one line and add
   it only if the user agrees.
6. **Finish with:**
   - where the note is, and any work that isn't committed or pushed, in plain words;
   - "Start a new conversation in this same folder and paste this:", then in a code block
     `Read wrap-up/<task>.md and carry on from "Next".` Give one line per task.

If the task is finished and has an old note, offer to delete the note.
