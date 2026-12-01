"""Validate the CCAR-P v1.1 question bank and bundle it into questions.js for index.html.

Run:  python3 -I build.py                 # validate everything, write questions.js
      python3 -I build.py --check FILE…   # validate only the given question/knowledge files
"""
import collections
import glob
import json
import os
import random
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.stdout.reconfigure(encoding="utf-8")
BLUEPRINT = json.load(open(os.path.join(HERE, "data", "exam-blueprint-v1-1.json"), encoding="utf-8"))
OBJECTIVES = BLUEPRINT["objectives"]
EXAM_COUNTS = {int(d): v["per_exam"] for d, v in BLUEPRINT["domains"].items()}
EXPLAIN = ["answer_vi", "why_correct_vi", "why_wrong_vi", "concept_vi", "tip_vi"]
CHOOSE = {2: ("TWO", "HAI"), 3: ("THREE", "BA")}


def question_problems(q):
    """Return a list of problems; entries starting with '(warn)' do not reject the question."""
    p = []
    for k in ["id", "domain", "objective", "type", "topic", "q_en", "q_vi", "explain"]:
        if not q.get(k):
            p.append(f"missing {k}")
    obj, t = q.get("objective"), q.get("type")
    if obj not in OBJECTIVES:
        p.append(f"unknown objective {obj}")
    elif q.get("domain") != int(obj[1]):
        p.append("domain does not match objective")
    if obj and not str(q.get("id", "")).startswith(obj + "-"):
        p.append("id must start with '<objective>-'")
    opts, ans = q.get("options") or [], q.get("answer") or []
    if any(not isinstance(o, dict) or not o.get("en") or not o.get("vi") for o in opts):
        p.append("option missing en/vi")
    if not ans or len(set(ans)) != len(ans) or any(not isinstance(i, int) or not 0 <= i < len(opts) for i in ans):
        p.append("bad answer index")
    if t == "single":
        if len(opts) != 4 or len(ans) != 1:
            p.append(f"single needs 4 options/1 answer (got {len(opts)}/{len(ans)})")
    elif t == "multi":
        if len(opts) != 5 or len(ans) not in CHOOSE:
            p.append(f"multi needs 5 options/2-3 answers (got {len(opts)}/{len(ans)})")
        else:
            en, vi = CHOOSE[len(ans)]
            if f"(Choose {en}.)" not in (q.get("q_en") or "") or f"(Chọn {vi}.)" not in (q.get("q_vi") or ""):
                p.append(f"multi stem must say (Choose {en}.) / (Chọn {vi}.)")
    else:
        p.append(f"type must be single or multi (got {t})")
    if (q.get("q_en") or "").count("```") % 2:
        p.append("unbalanced ``` artifact fence in q_en")
    ex = q.get("explain") or {}
    for k in EXPLAIN:
        if not ex.get(k):
            p.append(f"explain.{k} empty")
    if q.get("difficulty") not in (1, 2, 3):
        p.append("(warn) difficulty should be 1-3")
    if not p or all(x.startswith("(warn)") for x in p):
        correct = " ".join(opts[i]["en"] for i in ans).lower()
        missing = [k for k in q.get("keywords") or [] if k.lower() not in correct]
        if missing:
            p.append(f"(warn) keywords not in correct option text: {missing}")
    return p


def knowledge_problems(k):
    p = [f"missing {f}" for f in ["objective", "title_vi", "summary_vi", "key_points_vi", "choose_table", "traps_vi"] if not k.get(f)]
    if k.get("objective") not in OBJECTIVES:
        p.append(f"unknown objective {k.get('objective')}")
    if any(not r.get("situation_vi") or not r.get("choose_vi") for r in k.get("choose_table") or []):
        p.append("choose_table row missing situation_vi/choose_vi")
    ex = k.get("examples") or []
    if not 2 <= len(ex) <= 4 or any(not e.get(f) for e in ex for f in ("title_vi", "scenario_vi", "analysis_vi")):
        p.append("examples: need 2-4 items with title_vi/scenario_vi/analysis_vi")
    return p


def load(path):
    try:
        return json.load(open(path, encoding="utf-8")), None
    except Exception as e:  # noqa: BLE001 - report any parse failure to the author
        return None, f"invalid JSON: {e}"


def longest_correct(questions):
    """'k/n' single questions whose correct option is the longest English option (a guessing cue)."""
    singles = [q for q in questions if q.get("type") == "single" and q.get("answer") and len(q.get("options") or []) == 4]
    k = sum(len(q["options"][q["answer"][0]]["en"]) == max(len(o["en"]) for o in q["options"]) for q in singles)
    return f"{k}/{len(singles)}"


def check_files(paths):
    """Validate the given files only; exit code 1 when any hard problem is found."""
    bad = 0
    for f in paths:
        data, err = load(f)
        if err:
            print(f"!! {f}: {err}")
            bad += 1
            continue
        if isinstance(data, dict):  # knowledge note
            for x in knowledge_problems(data):
                print(f"   {f}: {x}")
                bad += 1
            continue
        for q in data:
            for x in question_problems(q):
                print(f"   {q.get('id')}: {x}")
                bad += not x.startswith("(warn)")
        pos = collections.Counter(q["answer"][0] for q in data if q.get("type") == "single" and q.get("answer"))
        print(f"{f}: {len(data)} questions, single answer positions {dict(sorted(pos.items()))}, "
              f"correct option is the longest in {longest_correct(data)}")
    print("OK" if not bad else f"{bad} problem(s)")
    return 1 if bad else 0


def fixed_exams(allq):
    """Partition the bank into disjoint exams with the official per-domain counts.
    Inside a domain each question goes to the exam holding the fewest of its objective, so every
    exam gets a spread of objectives. Deterministic (fixed seed)."""
    rng = random.Random(20261207)
    by_dom = collections.defaultdict(list)
    for q in allq:
        by_dom[q["domain"]].append(q)
    n = min(len(by_dom[d]) // c for d, c in EXAM_COUNTS.items())
    exams = [[] for _ in range(n)]
    for d, c in EXAM_COUNTS.items():
        qs = by_dom[d][:]
        rng.shuffle(qs)
        qs = sorted(rng.sample(qs, n * c), key=lambda q: q["objective"]) if n else []  # unbiased surplus drop
        taken = [0] * n
        for q in qs:
            k = min((k for k in range(n) if taken[k] < c),
                    key=lambda k: (sum(1 for x in exams[k] if x["objective"] == q["objective"]), taken[k], rng.random()))
            exams[k].append(q)
            taken[k] += 1
    for e in exams:
        rng.shuffle(e)
    return [[q["id"] for q in e] for e in exams]


def main():
    allq, ids, rejected, errors = [], set(), 0, []
    for f in sorted(glob.glob(os.path.join(HERE, "data", "questions", "*.json"))):
        data, err = load(f)
        if err:
            print(f"!! {os.path.basename(f)}: {err}")
            errors.append(f"{os.path.basename(f)}: {err}")
            continue
        for q in data:
            pr = question_problems(q)
            if q.get("id") in ids:
                pr.append("duplicate id")
            for x in pr:
                print(f"   {os.path.basename(f)} {q.get('id')}: {x}")
            if any(not x.startswith("(warn)") for x in pr):
                rejected += 1
                continue
            ids.add(q["id"])
            allq.append(q)
    knowledge = []
    for f in sorted(glob.glob(os.path.join(HERE, "data", "knowledge", "*.json"))):
        k, err = load(f)
        pr = [err] if err else knowledge_problems(k)
        for x in pr:
            print(f"   {os.path.basename(f)}: {x}")
        if pr:
            errors.append(f"knowledge {os.path.basename(f)} invalid")
        elif any(x["objective"] == k["objective"] for x in knowledge):
            errors.append(f"duplicate knowledge note for {k['objective']}")
        else:
            knowledge.append(k)
    knowledge.sort(key=lambda k: [int(x) for x in re.findall(r"\d+", k["objective"])])
    exams = fixed_exams(allq)
    pos = collections.Counter(q["answer"][0] for q in allq if q["type"] == "single")
    print("single answer positions:", dict(sorted(pos.items())))
    print("correct option is the longest (single):", longest_correct(allq))
    print("types:", dict(collections.Counter(q["type"] for q in allq)), "rejected:", rejected)
    print("TOTAL valid:", len(allq), "by domain:", dict(sorted(collections.Counter(q["domain"] for q in allq).items())))
    print("by objective:", dict(sorted(collections.Counter(q["objective"] for q in allq).items())))
    print(f"knowledge notes: {len(knowledge)}/{len(OBJECTIVES)} · fixed exams: {len(exams)} × {sum(EXAM_COUNTS.values())}")
    # fail closed: never ship a silently shrunken bank
    if rejected:
        errors.append(f"{rejected} rejected question(s)")
    missing = [o for o in OBJECTIVES if not any(q["objective"] == o for q in allq) or not any(k["objective"] == o for k in knowledge)]
    if missing:
        errors.append(f"objectives without questions or knowledge note: {missing}")
    if not exams or any(len(e) != BLUEPRINT["items"] for e in exams):
        errors.append("fixed-exam partition incomplete")
    if errors:
        print("!! build failed, questions.js NOT written:\n   - " + "\n   - ".join(errors))
        sys.exit(1)
    with open(os.path.join(HERE, "questions.js"), "w", encoding="utf-8") as out:
        out.write("// Generated by build.py — do not edit by hand\n")
        for name, value in [("BLUEPRINT", BLUEPRINT), ("QUESTIONS", allq), ("EXAMS", exams), ("KNOWLEDGE", knowledge)]:
            out.write(f"window.{name} = ")
            json.dump(value, out, ensure_ascii=False, separators=(",", ":"))
            out.write(";\n")


if __name__ == "__main__":
    if sys.argv[1:2] == ["--check"]:
        if not sys.argv[2:]:
            sys.exit("usage: build.py --check FILE...")
        sys.exit(check_files(sys.argv[2:]))
    main()
