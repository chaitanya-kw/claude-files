# Extracts billable time on the configured projects from saved Kilowott Projects reports into <work dir>/timelogs.csv.
# Usage: time_logs.py <start> <end> <work dir> <report file> [more report files]
# Each file is one page of the Kilowott Projects connector's get_report, saved as returned: kind time_logs, or
# zoho_time_logs for months before the app kept time (and for time still logged in Zoho after that).
# Fetch every page for every month in the window, for all projects: the script stops if a page or month is missing.
# People not in the config are kept under their app name and listed, so the user can say what they do.
import csv, datetime as dt, json, os, sys
import cfg

C = cfg.load()
NAMES = cfg.app_names(C)
PROJECTS = set(C["kilowott"]["projects"])

def read(path):
    d = json.load(open(path, encoding="utf-8"))
    if isinstance(d, list) and d and "text" in d[0]:  # a tool result saved with its content wrapper
        d = json.loads(d[0]["text"])
    if not isinstance(d, dict) or d.get("report") not in ("time_logs", "zoho_time_logs"):
        sys.exit(f"{path} isn't a time_logs or zoho_time_logs report")
    return d

def main():
    start, end, work = sys.argv[1:4]
    pages, teams = {}, set()
    for path in sys.argv[4:]:
        d = read(path)
        if d["project"] != "All projects":
            sys.exit(f"{path} covers only {d['project']}: fetch the report without a project filter")
        pages.setdefault((d["month"], d["report"]), {})[d["page"]] = d
        teams.add(d["team"])
    for (month, kind), p in pages.items():
        last = max(p)
        gaps = [n for n in range(last + 1) if n not in p]
        if gaps or p[last]["more"]:
            sys.exit(f"{kind} {month}: missing page(s) {', '.join(map(str, gaps + ([last + 1] if p[last]['more'] else [])))}")
    m, months = dt.date.fromisoformat(start).replace(day=1), []
    while m.isoformat() <= end:
        months.append(f"{m:%Y-%m}")
        m = (m + dt.timedelta(32)).replace(day=1)
    missing = [x for x in months if not any(k[0] == x for k in pages)]
    if missing:
        sys.exit(f"No report for {', '.join(missing)}")

    out, off = [], {}
    for p in pages.values():
        for d in p.values():
            for r in d["rows"]:
                if r["key"] not in PROJECTS or not start <= r["date"] <= end:
                    continue
                dev = NAMES.get(r["person"], r["person"])
                if not r.get("billable"):
                    off[dev] = off.get(dev, 0) + r["hours"]
                    continue
                parts = [r.get("done"), r.get("note"), r.get("links")]
                note = " | ".join(l.strip() for x in parts if x for l in x.splitlines() if l.strip())
                out.append({"dev": dev, "date": r["date"], "project": r["key"], "task": r.get("task") or "",
                            "hours": r["hours"], "note": note})
    out.sort(key=lambda x: (x["dev"], x["date"]))
    with open(os.path.join(work, "timelogs.csv"), "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=["dev", "date", "project", "task", "hours", "note"])
        w.writeheader(); w.writerows(out)
    tot = {}
    for r in out:
        tot[r["dev"]] = tot.get(r["dev"], 0) + r["hours"]
    print("Billable: " + (", ".join(f"{d} {h:.1f} h" for d, h in tot.items()) or "none") + f"; total {sum(tot.values()):.1f} h")
    if off:
        print("Not billable, left out: " + ", ".join(f"{d} {h:.1f} h" for d, h in off.items()))
    print(f"Team(s) covered: {', '.join(sorted(teams))}. Time by people in other teams is NOT in these reports.")
    known = {d["short"] for d in C["devs"]}
    unknown = sorted(set(tot) - known)
    if unknown:
        print("NOT IN CONFIG (ask the user what each does on the project): " + ", ".join(f"{u} {tot[u]:.1f} h" for u in unknown))
    absent = [d["short"] for d in C["devs"] if d["short"] not in tot]
    if absent:
        print("NO BILLABLE TIME FOUND (no time logged, in another team, or a different name in the app): " + ", ".join(absent))

main()
