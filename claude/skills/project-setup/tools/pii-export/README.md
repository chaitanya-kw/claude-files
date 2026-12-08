# pii-export

Lets Claude Code work with data that contains personal information without that data ever
entering the chat. Used by workspaces set up with `project-setup`'s team target.

For each query result or CSV it writes two files with the same rows in the same order:
- `<job>.csv`: redacted. Personal values are replaced by fingerprints (the first 12 hex
  characters of a SHA-256 of the normalised value), so Claude can still count, join and match
  rows without seeing the values.
- `<job>.pii.csv`: full values, for the user only. A permission rule (`Read(**/*.pii.*)`) stops
  Claude opening it. It's saved with a UTF-8 BOM so Excel shows æ/ø/å correctly.

The same value always gets the same fingerprint, so a customer in a database export can be
matched to the same customer in a client's CSV.

## Commands

```
node scripts/pii-export.mjs run --source <id> query.sql [more.sql ...]
node scripts/pii-export.mjs run --source <id> -e "SELECT ..." --name <job>
node scripts/pii-export.mjs redact <file.csv> [--keep col1,col2]
node scripts/pii-export.mjs check
node scripts/pii-export.mjs --help
```

- `run`: queries go through the project's DBHub launcher (read-only, the same connection as the
  MCP server), with the row cap raised to `maxRows` for the export only. Output goes to
  `exports/<YYYY-MM-DD>-<job>/` unless `--out-dir` is given.
- `redact`: for files someone sends, e.g. a client's customer list. Renames the original to
  `<name>.pii.csv` first, then writes the redacted `<name>.csv`. It's strict: any column it
  doesn't recognise is redacted unless every value is a number, date or flag. Use `--keep` for
  columns that are safe. CSV only (comma, semicolon or tab); Excel files must be saved as CSV
  first.
- `check`: starts DBHub and runs `SELECT 1` on each query tool, to test credentials.

## What counts as personal data

- Columns aliased `pii_<type>[_label]` (`email phone name address postcode ssn dob ip text`):
  always redacted.
- Columns whose names look personal, in English plus common Norwegian, Swedish, Danish and
  German headers (email/e-post, phone/telefon/mobil, first_name/fornavn/kundenavn, address/
  adresse/gate, postcode/postnummer, ssn/personnummer/fødselsnummer, birth/fødselsdato).
  Columns ending in `_id`, `_status`, `_count` and similar are skipped by the weaker rules,
  and columns where every value is a flag or small number are left alone.
- Emails and `+<country code>` phone numbers inside any other value (for example JSON), plus any
  `inlinePatterns` from the config.
- Columns aliased `keep_<name>`, listed in `notPii` or passed with `--keep` are never redacted.

Free text can't be checked for names. Alias it `pii_text` or don't select it.

## Config (optional): `scripts/pii-export.config.json`

See `pii-export.config.example.json`. All keys are optional:
- `launcher`: the DBHub launcher, started with Node. It must honour `DBHUB_CONFIG`. Default
  `scripts/dbhub.mjs`.
- `dbhubConfig`: the DBHub TOML. Default `db/dbhub.toml`. `~/` means the home folder.
- `maxRows` (default 200000), `timeoutSeconds` (default 300), `exportsDir` (default `exports`).
- `columnRules`: extra `{type, pattern}` rules on the normalised column name.
- `inlinePatterns`: extra `{type, regex}` patterns scrubbed inside any value, e.g. a country's
  national ID format.
- `notPii`: column names that are never personal data in this project.

## Where it comes from

The source of truth is this repo, at
`claude/skills/project-setup/tools/pii-export/pii-export.mjs`. This path is stable.
`project-setup` copies the latest version into each workspace's `scripts/` on every run (via
`gh`), so fixes reach every workspace. Make changes here, not in workspace copies.

Requirements: Node 20+. No packages.
