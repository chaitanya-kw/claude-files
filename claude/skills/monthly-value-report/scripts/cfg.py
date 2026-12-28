# Shared helpers for the monthly-value-report, monday-client-report and weekly-hours-check skills: loads report.config.json from the project folder (cwd),
# resolves priorities and walks GitHub sub-issue chains up to a priority.
# Run directly, it checks the config: cfg.py [monthly | weekly] lists what's missing (see references/workspace-setup.md).
import json, os, re, subprocess, sys

CONFIG = os.environ.get("REPORT_CONFIG", "report.config.json")

def load():
    if not os.path.exists(CONFIG):
        sys.exit(f"No {CONFIG} in {os.getcwd()}. See the monthly-value-report skill's references/workspace-setup.md.")
    c = json.load(open(CONFIG))
    # Older configs kept these under "zoho"; the project keys are the same in Kilowott Projects
    c.setdefault("kilowott", c.get("zoho", {}))
    c.setdefault("timezone", "Asia/Kolkata")
    c.setdefault("output_dir", "monthly-reports")
    c.setdefault("epic_overrides", {})
    return c

def app_names(c):
    # {name in Kilowott Projects: short name}. "zoho" is the older key for the same person
    return {d[k]: d["short"] for d in c["devs"] for k in ("zoho", "kilowott") if d.get(k)}

def weekly(c):
    # Settings for the weekly skills, with defaults
    slug = re.sub(r"[^a-z0-9]+", "-", c["client"].lower()).strip("-")
    return {"output_dir": "weekly-reports", "file_prefix": f"{slug}-dev-hours", "epic_overrides": True, **c.get("weekly", {})}

def weekly_devs(c):
    # The weekly skills cover people who log work on GitHub issues. "weekly": false leaves someone out;
    # people with a fixed_epic (role lines in the monthly report) are always left out
    return [d for d in c["devs"] if d.get("github") and not d.get("fixed_epic") and d.get("weekly", True)]

def logins(devs):
    return {g: d["short"] for d in devs for g in [d["github"]] + d.get("github_aliases", [])}

def gh_json(args):
    return json.loads(subprocess.check_output(["gh"] + args))

def priorities(c, cache={}):
    # {"repo#n": "Priority name"} from a markdown file of [repo #n] links (one table row per priority),
    # or from open+closed issues carrying the parent label in each repo
    if "p" in cache:
        return cache["p"]
    p = {}
    pf = c.get("priorities_file")
    if pf and os.path.exists(pf):
        repos = "|".join(re.escape(r) for r in c["github"]["repos"])
        for name, r, n in re.findall(r"\|\s*(?:\d+\s*\|)?\s*([^|]+?)\s*\|\s*\[(" + repos + r") #(\d+)\]", open(pf).read()):
            p[f"{r}#{n}"] = re.sub(r"\s+[—-]\s+\*\*.*?\*\*", "", name).replace("**", "").strip()
    elif c["github"].get("parent_label"):
        for r in c["github"]["repos"]:
            for i in gh_json(["issue", "list", "-R", f'{c["github"]["owner"]}/{r}', "--label", c["github"]["parent_label"],
                              "--state", "all", "--limit", "200", "--json", "number,title"]):
                p[f"{r}#{i['number']}"] = i["title"]
    cache["p"] = p
    return p

PARENT_Q = """query($o:String!,$r:String!,$n:Int!){ repository(owner:$o,name:$r){ issueOrPullRequest(number:$n){
  ... on Issue{ parent{ number repository{name} } } } } }"""

def epic_of(c, key, cache={}):
    # Follows epic_overrides and the sub-issue chain until a listed priority; returns the top issue reached otherwise.
    # Overrides win over priorities too (e.g. to regroup a priority under a plan task); a plain label (no "#") ends it
    prio, ov = priorities(c), c["epic_overrides"]
    seen = set()
    while key not in seen:
        seen.add(key)
        if key in ov:
            key = ov[key]
            continue
        if key in prio or "#" not in key:
            break
        if key not in cache:
            repo, n = key.split("#")
            try:
                d = gh_json(["api", "graphql", "-f", f"query={PARENT_Q}", "-f", f'o={c["github"]["owner"]}', "-f", f"r={repo}", "-F", f"n={n}"])
                p = (d["data"]["repository"]["issueOrPullRequest"] or {}).get("parent")
            except subprocess.CalledProcessError:  # a reference to a number that doesn't exist in that repo
                p = None
            cache[key] = f'{p["repository"]["name"]}#{p["number"]}' if p else None
        if not cache[key]:
            break
        key = cache[key]
    return key

def epic_name(c, e):
    prio = priorities(c)
    if e in prio:
        return prio[e]
    if e in c.get("labels", {}):
        return c["labels"][e]
    return f"Not under a priority yet ({e})" if "#" in e else e

def check(mode):
    if not os.path.exists(CONFIG):
        print(f"MISSING: {CONFIG} in {os.getcwd()}")
        return
    c, miss = load(), []
    g = c.get("github", {})
    miss += [k for k in ("client",) if not c.get(k)]
    miss += [f"github.{k}" for k in ("owner", "repos", "project") if not g.get(k)]
    if not c["kilowott"].get("projects"):
        miss.append("kilowott.projects")
    if not c.get("devs"):
        miss.append("devs")
    for d in c.get("devs", []):
        if not (d.get("kilowott") or d.get("zoho")):
            miss.append(f"devs: {d.get('short', '?')} has no kilowott name")
        if not (d.get("github") or d.get("fixed_epic")):
            miss.append(f"devs: {d.get('short', '?')} has no github login or fixed_epic")
    if mode == "weekly" and c.get("devs") and not weekly_devs(c):
        miss.append("devs: nobody is in scope for the weekly skills")
    miss += [f"github.deploy_branches.{r}" for r in g.get("repos", []) if r not in g.get("deploy_branches", {})]
    pf = c.get("priorities_file")
    if not (pf and os.path.exists(pf)) and not g.get("parent_label"):
        miss.append("priorities: no priorities_file on disk and no github.parent_label")
    if "<" in json.dumps(c):
        miss.append("placeholder values (<...>) left from the example")
    print("\n".join("MISSING: " + m for m in miss) or "Config OK")
    if mode == "weekly" and not miss:
        w = weekly(c)
        print("Devs in scope: " + ", ".join(f"{d['short']} (@{d['github']})" for d in weekly_devs(c)))
        print(f"Report files: {w['output_dir']}/{w['file_prefix']}-<start>.pdf|.html")

if __name__ == "__main__":
    check(sys.argv[1] if len(sys.argv) > 1 else "monthly")
