#!/usr/bin/env python3
"""THE GAME AS THE APP HAS IT, without packing it: tools/old_farm.py <dir>. A folder that is godot/ in links, all but what the export filters leave out (godot/export_presets.cfg): started
there, whatever asks for a picture that is not in the app says so (ERROR), where in the repository's own folder it would quietly find it.
  then:  GAME=<dir> tools/nothing_old/run.sh <out> "<level:card:class> ..."     and look at <out>/ERRORS.txt"""
import fnmatch, os, re, shutil, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot"))
TO = os.path.abspath(sys.argv[1])
if os.path.exists(TO) and not os.path.exists(TO + "/.old_farm"):
    sys.exit("not one of mine: " + TO)
shutil.rmtree(TO, ignore_errors=True)
os.makedirs(TO)
open(TO + "/.old_farm", "w").close()
t = open(ROOT + "/export_presets.cfg", encoding="utf-8").read()
f = [x.strip().lower() for x in re.search(r'exclude_filter="([^"]*)"', t)[1].split(",")]
gone = re.compile("|".join(fnmatch.translate(x) for x in f if x))
n = out = 0
for d in os.listdir(ROOT):
    if d == "scripts":
        # (its own, so that a line changed meanwhile is not changed under it)
        shutil.copytree(ROOT + "/scripts", TO + "/scripts")
    elif d != "assets":
        os.symlink("%s/%s" % (ROOT, d), "%s/%s" % (TO, d))
for at, _, fs in os.walk(ROOT + "/assets"):
    r = os.path.relpath(at, ROOT)
    os.makedirs("%s/%s" % (TO, r))
    for x in fs:
        if gone.match(("%s/%s" % (r, x[:-7] if x.endswith(".import") else x)).lower()):
            out += 1
        else:
            os.symlink("%s/%s" % (at, x), "%s/%s/%s" % (TO, r, x))
            n += 1
print("FARM %s: %d files, %d left out" % (TO, n, out))
