---
name: client-check
description: Check an email, message, report or document before it goes to a client. Finds customer personal data, passwords or links that shouldn't be shared, internal notes, other clients' names, unconfirmed facts and promises nobody has agreed. Lists what to fix; changes and sends nothing without an OK.
argument-hint: "[file, or paste the text]"
allowed-tools: Read, Grep, Glob, Edit, AskUserQuestion
disable-model-invocation: true
---

# Check before it goes to a client

Use the file or text the user gave. If there's none, ask for it. Never open a `.pii.` file or a
file that holds passwords or keys; if that's what they want to send, say how it should be
shared instead (the client's restricted Drive folder, uploaded by the user).

Look for:
1. **Personal data:** customers' names, emails, phone numbers, addresses, ID numbers, or order
   numbers tied to a person. Say where it is ("second paragraph, an email address") without
   repeating it.
2. **Secrets and access:** passwords, keys, tokens, login links, server names.
3. **Internal material:** links to or names of internal notes and files, chat threads, issue
   numbers, who on the team did what, how hours were worked out, other clients' names.
   The text must make sense to someone who sees nothing else.
4. **Promises:** deadlines, prices, free work or scope that the user hasn't said is agreed.
5. **Complaints and billing disputes:** keep to facts (timeline, hours, evidence). Point out
   any admission of fault, apology or offer of credit: that's the account manager's decision.
6. **Facts:** dates, hours, amounts and statuses. Do the totals add up? Mark anything you
   can't confirm from the project's files.

Answer with "Ready to send" or a short list: **must fix** (1 to 5) and **worth checking** (6),
each with a suggested wording. List weak points in our own position separately, marked "for
you only". Don't comment on style, tone or format unless asked.

Offer to make the fixes. Never send, post or share the text yourself.
