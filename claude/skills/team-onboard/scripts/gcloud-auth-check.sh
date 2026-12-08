#!/usr/bin/env bash
# SessionStart hook for Claude Code: tells Claude when the Google Cloud login has expired,
# so it can offer a one-click re-login before gcloud, bq or BigQuery work fails halfway.
# Installed by the team-onboard skill to <config>/hooks/. Works in Git Bash (Windows) and
# bash on macOS/Linux. Prints nothing when gcloud is missing or both logins are valid.

command -v gcloud >/dev/null 2>&1 || exit 0

# macOS has no `timeout` by default; run unguarded there.
t() { if command -v timeout >/dev/null 2>&1; then timeout 25 "$@"; else "$@"; fi; }

tmp="$(mktemp -d 2>/dev/null || echo "${TMPDIR:-/tmp}/gcloud-check.$$")"
mkdir -p "$tmp"
# Both checks in parallel: gcloud is slow to start on Windows.
( t gcloud auth print-access-token --quiet >/dev/null 2>&1 && touch "$tmp/user" ) &
( t gcloud auth application-default print-access-token --quiet >/dev/null 2>&1 && touch "$tmp/adc" ) &
wait

user=expired; adc=expired
[ -e "$tmp/user" ] && user=ok
[ -e "$tmp/adc" ] && adc=ok
rm -rf "$tmp"

[ "$user" = ok ] && [ "$adc" = ok ] && exit 0

msg="Google Cloud login check at session start: gcloud user login ${user}, application-default login ${adc}. Before any gcloud, bq or BigQuery step, tell the user in one plain sentence that their Google login has expired and offer to run: gcloud auth login --update-adc (it opens a browser sign-in; they pick their work account and click Allow). Don't run it without their OK."
printf '{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"%s"}}\n' "$msg"
exit 0
