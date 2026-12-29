# PILOT ONLY: deny-rule suggestions while working

Remove before the skill is shared org-wide: delete this file, Step 4d and Step 8 in SKILL.md,
the `review-deny` mention in the description and argument hint, and the block below from the
pilot user's global CLAUDE.md.

Purpose: the pilot user is an admin of the Claude org. While they work normally, their Claude
notes where a permission rule would have helped, so the admin can build the org's managed
settings from real use rather than guesses. It's opt-in: the admin turns it on with
`/team-onboard review-deny`, and everyone else never gets this block.

## Block for the global CLAUDE.md

Insert between its own markers, after the team-onboard block. Replace `<config>` with the
resolved path (for example `~/.claude`) when writing it.

```markdown
<!-- team-onboard:pilot-deny:start (pilot only; remove before org rollout) -->
## Pilot: permission rule suggestions

While working, when one of these comes up, add one line to
`<config>/team-onboard/deny-suggestions.md` and mention it to me in one short sentence at the
end of your reply. Don't apply rules yourself and don't interrupt the task for this.

Suggest a **deny** or **ask** rule when:
- you were about to read a file or folder holding credentials or customer personal data that
  no rule blocked (new key folder, tool output folder, export without `.pii.` in its name);
- a command could write to production, push, merge, deploy, delete, change access or spend
  money, and nothing made me confirm it;
- I approved something that, looking back, a less experienced user shouldn't approve alone.

Suggest an **allow** rule when I've approved the same read-only command (or MCP tool) three or
more times in a session and it can't change anything.

Line format:
`- <YYYY-MM-DD> | <project or "all"> | <deny|ask|allow> | <rule, e.g. Read(./tool/out/**)> | <scope: user|project|org> | <why, one clause>`

No customer data, credential values or file contents in the line; paths and command shapes only.
<!-- team-onboard:pilot-deny:end -->
```

## deny-suggestions.md header (create with the first entry)

```markdown
# Permission rule suggestions (pilot)

Collected while working. Review with `/team-onboard review-deny`.
Status is added after review: applied <date> | rejected (<reason>) | org: sent <date>.

```
