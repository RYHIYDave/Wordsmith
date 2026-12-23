#!/usr/bin/env python3
"""A COPY OF THE GAME TO MEASURE OR TO COMPARE, never the game itself (docs/audit/2026-12-23/frame/NUMBERS.md).
  python3 tools/frame_cost_copy.py <out dir> [--watch] [--still] [--rev=<commit>]
The copy is made of hard links (it takes no room); only the scripts are files of their own.
  --watch  a stopwatch round every _process, _physics_process, _draw..., and the functions of MORE (check_frame_watch.gd)
  --deep=hero.gd,hud.gd  and round every function of these files (each costs the watch itself a little: to find where, not how much)
  --still  the clock and every dice of the game the same on each run, so that two copies draw the same picture dot for dot
  --rev    the scripts of that commit in place of those lying here (the check's own files always from here)"""
import os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.abspath(sys.argv[1])
watch, still = "--watch" in sys.argv, "--still" in sys.argv
rev = next((a[6:] for a in sys.argv if a.startswith("--rev=")), "")
OWN = ("check_frame_cost.gd", "check_frame_watch.gd")
MORE = {
    "monsters.gd": "_run_later _crests _fetch_lairs _hold_near _make_flow _part _fly _dots _shock_beat",
    "monster.gd": "step _show _place cut_lights",
    "look.gd": "_send_spots _stream_blocks _run2 _step_plays _see_through2 _wall_windows _step_keep _step_warp _step_zone _see_through",
}
subprocess.run(["rm", "-rf", out], check=True)
os.makedirs(out)
src = os.path.join(ROOT, "godot")
subprocess.run("cp -al %s/. %s/ && rm -rf %s/scripts" % (src, out, out), shell=True, check=True)
if rev:
    subprocess.run("git -C %s archive %s godot/scripts | tar -x --strip-components=1 -C %s" % (ROOT, rev, out), shell=True, check=True)
    for f in OWN:
        subprocess.run(["cp", os.path.join(src, "scripts", f), os.path.join(out, "scripts", f)], check=True)
    # (the check's own door in main.gd, where the commit has none)
    p = os.path.join(out, "scripts/main.gd")
    t = open(p).read()
    if "framecost" not in t:
        t = t.replace('	if _arg("only") == "floorcost":', '	if _arg("only") == "framecost":\n		await load("res://scripts/check_frame_cost.gd").new().run(self, hero, dir)\n		get_tree().quit()\n		return\n	if _arg("only") == "floorcost":', 1)
        open(p, "w").write(t)
else:
    subprocess.run(["cp", "-r", os.path.join(src, "scripts"), os.path.join(out, "scripts")], check=True)

DEEP = next((a[7:].split(",") for a in sys.argv if a.startswith("--deep=")), [])
HEAD = re.compile(r"^(\t*)((?:static )?)func (\w+)\((.*?)\)( -> [\w.\[\], ]+)?:\s*(#.*)?$")
n = 0
for d, _, fs in os.walk(os.path.join(out, "scripts")):
    for f in fs:
        if not f.endswith(".gd") or f.startswith("check_"):
            continue
        p = os.path.join(d, f)
        t = open(p).read()
        was = t
        if still:
            t = t.replace("Time.get_ticks_msec()", "int(Engine.get_process_frames() * 1000 / 30)").replace("Time.get_ticks_usec()", "int(Engine.get_process_frames() * 1000000 / 30)")
            t = re.sub(r"(\w+)\.randomize\(\)", r"\1.seed = 7", t)
        if watch:
            lines, res = t.split("\n"), []
            more = MORE.get(f, "").split()
            for i, l in enumerate(lines):
                m = HEAD.match(l)
                ok = m and (m[3] in ("_process", "_physics_process") or m[3].startswith("_draw") or m[3] in more or (f in DEEP and not m[3] in ("_init", "_static_init")))
                if ok:
                    ind = m[1] + "\t"
                    j = i + 1
                    body = []
                    while j < len(lines) and (lines[j].strip() == "" or lines[j].startswith(ind) or lines[j].lstrip().startswith("#")):
                        body.append(lines[j]); j += 1
                    b = "\n".join(body)
                    ok = not re.search(r"\bawait\b", b) and "super(" not in b
                if not ok:
                    res.append(l)
                    continue
                names = [re.split(r"[:=]", a)[0].strip() for a in re.split(r",(?![^(\[{]*[)\]}])", m[4]) if a.strip()]
                inner = "_fw%d_%s" % (i, re.sub(r"\W", "_", f[:-3]) + m[3])
                key = os.path.relpath(p, os.path.join(out, "scripts")) + " " + m[3]
                W = 'preload("res://scripts/check_frame_watch.gd")'
                gives = m[5] != " -> void" and (m[5] or re.search(r"^\t+(if .*: |else: )?return +\S", re.sub(r"func\(.*", "", b), re.M))
                res += [l, ind + W + '.on("%s")' % key, ind + ("var _fw = " if gives else "") + inner + "(" + ", ".join(names) + ")", ind + W + ".off()"]
                res += [ind + "return _fw"] if gives else []
                res += ["", "", m[1] + m[2] + "func " + inner + "(" + m[4] + ")" + (m[5] or "") + ":"]
                n += 1
            t = "\n".join(res)
        if t != was:
            open(p, "w").write(t)
print("copy %s: %d functions watched" % (out, n))
