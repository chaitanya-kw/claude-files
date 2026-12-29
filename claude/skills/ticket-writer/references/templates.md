# Ticket templates

Leave out sections with nothing to say. Separate header fields with ` · `.

## Small ticket
```markdown
**Area:** <area> · **Priority:** <priority> · **Where:** <sites / apps / environments>

## Summary
<1-2 sentences: what is wrong or wanted, and where>

## Expected result
<exactly how it should look or work>

## Done when
- [ ] <role> does <action> → <exact result>
- [ ] Nothing else on <screen> has changed

Parent: #<n>
```

## Requirement / task
```markdown
**Area:** <area> · **Priority:** <priority> · **Deadline:** <date or "none">
**Where:** <sites / apps / environments>

## Summary
<2-3 sentences a non-developer understands: what is added or changed, and why the business needs it>

## Current behaviour
<how it works today, or "New: does not exist today">

## Expected behaviour
<how it should work after this ticket>

## Scope
### 1. <first part>
- <what this part must do>
### 2. <second part>
- <what this part must do>

## Rules
- <business rule that must always hold>
- <what must NOT change>

## Acceptance criteria
- [ ] **<scenario>:** <role> does <action> → <exact result>
- [ ] **Existing behaviour:** <records / users not affected> work exactly as before

## Setup / before go-live
1. <migrations, settings or switches needed to test on staging>
2. <steps needed on production before release>

## Not in this ticket
- <deliberately left out; link the follow-up if any>

## Related
Parent: #<n> · Related: #<n>

## Decisions
- <YYYY-MM-DD>: <decision>
```

## Bug
```markdown
**Area:** <area> · **Impact:** <Urgent / High / Medium / Low> · **Environment:** <Live / Staging / Both>
**Where:** <site or app> → <screen / page / button>

## Summary
<1-2 sentences a PM understands: what goes wrong and what it costs the business>

## Test data
- **Logged in as:** <role>
- **Settings:** <relevant settings or switches>
- **Record:** <order or record number, no customer personal data>

## Steps to reproduce (<checked on Staging / Live, YYYY-MM-DD> or <not reproduced yet>)
1. <exact screen / button / value>
2. <next step>

## Expected
<what should happen, with exact figures or messages>

## Actual
<what happens instead, with exact figures or the error message>

## Screenshots / evidence
<screenshot, log line or recording>

## Suggested fix (developer to choose)
- <possible fix or code location, or "Unknown: needs investigation">

## Done when
- [ ] The steps above now give the expected result on staging
- [ ] <related behaviour that must not change> works as before
- [ ] Released, and checked on live
- [ ] <any follow-up, e.g. correct records already affected>

## Not checked
- <what was not tested, e.g. another region, role or mobile>

## Related
Parent: #<n> · Found while testing: #<n> · Caused by PR #<n>

## Confidence
<Confirmed (reproduced) / Plausible (not reproduced)>. <Impact> because <reason>.
```

## Question / decision
```markdown
**Area:** <area> · **Priority:** <priority> · **Who decides:** <client / PM / tech lead>
**Answer needed by:** <date or "before #<n> can continue"> · **Blocks:** #<n>

## Question
1. <one clear yes/no or A/B question>

## Current behaviour
<how it works today, in plain words>

## Steps to see it (<Staging / Live>)
1. <role, exact screen / button / value, and what you see>

## Options
- **A (recommended):** <effect for users / money / data>. Work: <none / small / large, and where>
- **B:** <effect>. Work: <work>

## If no decision is made
<what stays as it is, or what is blocked>

## Related
Parent: #<n> · Found while testing: #<n>

## Decision
<YYYY-MM-DD, who (role): answer. Fill in when decided, copy to the parent's Decisions, then close>
```

## Client feedback
Keep only the "For a ..." block that matches. Quote the client without personal data and name them by role. The reply is a draft for the user: never send it.

```markdown
**Area:** <area> · **Feedback type:** <Bug found by client / Change request / New request> · **Priority:** <priority>
**Where:** <sites / apps> · **Environment:** <Live / Staging>
**From:** <client role> · **Received:** <YYYY-MM-DD> via <email / Slack / meeting / call / UAT sheet>

## What the client said
> <their words, personal data removed>

## Our understanding
<1-2 sentences: what they mean and what they expect>

## Agreed scope?
<In scope: part of #<n>, so it does not work as agreed>
<or: Out of scope: new or changed work, needs an estimate and client approval>

## For a bug found by the client
**Test data:** logged in as <role>, record <number>
**Steps to reproduce:**
1. <exact screen / button / value>

**Expected:** <what was agreed>
**Actual:** <what the client saw>
**Reproduced by us:** <Yes, on Staging / Live, YYYY-MM-DD / No / Not yet>
**Done when:**
- [ ] The steps above now give the expected result
- [ ] **Existing behaviour:** <what must stay as it is>

## For a change or new request
**Current behaviour:** <how it works today>
**Requested behaviour:** <how the client wants it>
**Acceptance criteria:**
- [ ] **<scenario>:** <role> does <action> → <exact result>
- [ ] **Existing behaviour:** <what must stay as it is>

**Estimate:** <size / hours, or TODO>
**Client approval:** <needed / received YYYY-MM-DD>

## Reply to client (draft)
<2-3 lines: what we will do, or what we need from them>

## Related
Parent: #<n> · Original ticket: #<n>

## Decisions
- <YYYY-MM-DD, who (role)>: <decision>
```
