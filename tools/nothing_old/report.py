#!/usr/bin/env python3
"""The runs of tools/nothing_old/run.sh put together:
  report.py list <dir> [--least=0.3]     every file taken in and never drawn in the place it was taken in for, by its family (the name less its number), largest first
  report.py asked <dir>                  the same, one line a file, as a table: place, file, MB, seconds held
  report.py table <walks before> <walks after> <waits before> <waits after>    a line a place: the pictures held as he comes there and at the most, the seconds from the wheel to
                                         his first step (run.sh with CHECK="--only=portalwait ..."), before and after
  report.py files <dir>                  every file of assets/ any of the runs opened (their .files), by family: how many files, MB on the disk, in which runs; what is only looked for
                                         (an .import read and no picture) is left out
  report.py same <dir a> <dir b>         what two states of the game hold at the same moments of the same places (`--lists=1`): every difference, a line"""
import glob, json, os, re, sys
from collections import defaultdict

def runs(d):
    for f in sorted(glob.glob(d + "/*.json")):
        yield os.path.basename(f)[:-5], json.load(open(f))

fam = lambda p: re.sub(r"[-_]?\d+(?=\.\w+$)", "", p.replace("res://assets/", ""))
sound = lambda p: p.rsplit(".", 1)[1] in ("mp3", "ogg", "wav")

def unseen(R):
    """What a run never drew anywhere: file -> [MB, most seconds held, the phases that held it]; and what a phase held that only another drew."""
    all_ = {}
    for ph, P in R["phases"].items():
        for p, o in P.items():
            e = all_.setdefault(p, [o["mb"], 0.0, [], False])
            e[1] += o["held"]
            e[2].append(ph)
            e[3] |= o["drawn"] >= 0
    return {p: e for p, e in all_.items() if not e[3]}

def table(a, b, wa, wb):
    def waits(d):
        out = {}
        for f in glob.glob(d + "/*.log"):
            for line in open(f, errors="replace"):
                m = re.match(r"PORTALWAIT IN (\{.*\})", line)
                if m:
                    q = json.loads(m[1])
                    out.setdefault((q["level"], q["card"]), []).append(q)
        return out
    def most(R):
        return max(v["most"] for k, v in R["marks"].items() if isinstance(v, dict) and k != "town")
    A, B, WA, WB = dict(runs(a)), dict(runs(b)), waits(wa), waits(wb)
    mid = lambda L, f: sorted(map(f, L))[len(L) // 2]
    print("| place | MB as he comes there, before | after | MB at the most, before | after | seconds from the wheel to his first step, before | after |")
    print("|---|---|---|---|---|---|---|")
    for n in sorted(A, key=lambda n: (int(n.split("_")[0]), n)):
        lv, card, cls = n.split("_")
        w = [WA.get((int(lv), card)), WB.get((int(lv), card))]
        if card == "town" or n not in B:
            continue
        held = [str(mid(q, lambda x: x["mem_level"]["pictures"])) if q else "-" for q in w]
        secs = ["%.1f" % mid(q, lambda x: x["secs"]) if q else "-" for q in w]
        print("| %s %s | %s | %s | %d | %d | %s | %s |" % (lv, card, *held, most(A[n]), most(B[n]), *secs))


def files(d):
    G = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "godot")
    of = {}
    for at, _, F in os.walk(G + "/assets"):
        for f in F:
            if f.endswith(".import"):
                m = re.search(r'^path="res://\.godot/imported/([^"]+)"', open(at + "/" + f, errors="replace").read(), re.M)
                if m:
                    of[m[1]] = os.path.relpath(at + "/" + f[:-7], G + "/assets")
    fam_, on = defaultdict(set), defaultdict(set)
    for f in glob.glob(d + "/*.files"):
        for line in open(f, errors="replace"):
            p = line.strip()
            p = of.get(p[9:]) if p.startswith("imported/") else p[7:]
            if p and not p.endswith(".import"):
                k = re.sub(r"\d+", "#", p)
                fam_[k].add(p)
                on[k].add(os.path.basename(f)[:-6])
    for k in sorted(fam_):
        mb = sum(os.path.getsize(G + "/assets/" + p) for p in fam_[k] if os.path.exists(G + "/assets/" + p)) / 1048576
        print("%s\t%d\t%.2f\t%s" % (k, len(fam_[k]), mb, " ".join(sorted(x.rsplit("_", 1)[0] for x in on[k])) if len(on[k]) < 9 else "%d runs" % len(on[k])))


def main():
    what = sys.argv[1]
    if what == "files":
        return files(sys.argv[2])
    if what == "table":
        return table(*sys.argv[2:6])
    if what == "same":
        a, b = dict(runs(sys.argv[2])), dict(runs(sys.argv[3]))
        bad = 0
        for n in sorted(a):
            if n not in b:
                print("NOT THERE", n); bad += 1; continue
            for ph in a[n]["phases"]:
                A, B = set(a[n]["phases"][ph]), set(b[n]["phases"].get(ph, {}))
                print("%-24s %-7s %4d files, %4d files: %s" % (n, ph, len(A), len(B), "THE SAME" if A == B else "only the first %s; only the second %s" % (sorted(A - B)[:8], sorted(B - A)[:8])))
                bad += A != B
        print("SAME DONE, %d not the same" % bad)
        return
    seen_somewhere, F = set(), defaultdict(lambda: {"mb": {}, "in": defaultdict(float), "secs": 0.0})
    R = list(runs(sys.argv[2]))
    for n, r in R:
        for P in r["phases"].values():
            seen_somewhere |= {p for p, o in P.items() if o["drawn"] >= 0}
    for n, r in R:
        for p, (mb, held, ph, _) in unseen(r).items():
            if what == "asked":
                print("%s\t%s\t%.1f\t%.0f\t%s" % (n, p, mb, held, "+".join(ph)))
                continue
            f = F[(fam(p), "sound" if sound(p) else "")]
            f["mb"][p] = mb
            f["in"][n] += mb
            f["secs"] = max(f["secs"], held)
    least = float(next((a[8:] for a in sys.argv if a.startswith("--least=")), 0.3))
    for (k, s), f in sorted(F.items(), key=lambda q: -max(q[1]["in"].values())):
        if max(f["in"].values()) < least and not s or (s and least > 0):
            continue
        drawn = sum(p in seen_somewhere for p in f["mb"])
        print("%6.1f MB  %-46s %2d files%s, held %4.0f s in %s" % (max(f["in"].values()), k, len(f["mb"]), " (%d drawn elsewhere)" % drawn if drawn else "", f["secs"], ", ".join("%s %.0f" % (a.rsplit("_", 1)[0], v) for a, v in sorted(f["in"].items(), key=lambda q: -q[1])[:8])))

main()
