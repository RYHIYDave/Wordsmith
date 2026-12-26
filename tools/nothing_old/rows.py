#!/usr/bin/env python3
"""The flags of the test page's rows (godot/scripts/test_page.gd ROWS), as a command line: rows.py <godot folder> [row,row,...] (none said: every row)."""
import re, sys
s = open(sys.argv[1] + "/scripts/test_page.gd").read()
s = s[s.index("const ROWS := ["):s.index("const HOME :=")]
want = sys.argv[2].split(",") if len(sys.argv) > 2 else None
out = []
for m in re.finditer(r'^\t\["(\w+)", "[^"]*", "[^"]*",\s*\[([^\]]*)\]', s, re.M):
    if want is None or m[1] in want:
        out += ["--" + f for f in re.findall(r'"([^"]+)"', m[2])]
# (the new way to play has the crowds with it: with their own row off, without: test_page.gd flags)
if want and "run" in want and "crowds" not in want:
    out.append("--hordes=0")
print(" ".join(dict.fromkeys(out)))
