#!/usr/bin/env python3
"""WHAT THE BUILD PACKS AWAY, READ RAW BY A SCRIPT: tools/raw_lists.py (1 if there is any). As the game is built, tools/pack_pictures.py packs a figure's long lists (LIST_LEAST and more, in LIST_FOLDERS)
and its sheets, and takes the plain files away: a script that asks FileAccess or load for one of them gets nothing, in the app alone, never in the game as it lies here. The lists are read by
ink.gd `words`, the sheets by ink.gd `path`. RUN IT AFTER EVERY JOIN. It reads what stands between the brackets of each such call: words, `%s`, a const of the same script; a name it cannot make out it
only counts (`--all`: says them)."""
import glob, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pack_pictures as P

CALL = re.compile(r'(?<![\w.])(FileAccess\.(?:get_file_as_string|get_file_as_bytes|open)|ResourceLoader\.load|preload|load)\(')
WORD = re.compile(r'"((?:[^"\\]|\\.)*)"')


def gone():
    """Every file the build takes away, as a script would name it."""
    out = set()
    for q in P.list_groups():
        for f in (q if isinstance(q, (list, tuple)) else [q]):
            for g in (f if isinstance(f, (list, tuple)) else [f]):
                if isinstance(g, str) and g.endswith(".json"):
                    out.add("res://assets/" + os.path.relpath(g, P.ASSETS).replace(os.sep, "/") if os.path.isabs(g) or os.path.exists(g) else "res://assets/" + g)
    figs = P.figures()
    return out, {"res://assets/" + r for v in figs.values() for r in v}


def inside(t, i):
    """What stands between the bracket at `i` and its other."""
    n, k, said = 0, i, False
    while k < len(t):
        c = t[k]
        if c == '"' and t[k - 1] != "\\":
            said = not said
        if not said:
            n += (c == "(") - (c == ")")
            if n == 0:
                return t[i + 1:k]
        k += 1
    return ""


def split(t, by):
    """`t` at every `by` that stands in no word and no bracket."""
    out, n, said, last = [], 0, False, 0
    for k, c in enumerate(t):
        if c == '"' and t[k - 1:k] != "\\":
            said = not said
        elif not said:
            n += (c in "([{") - (c in ")]}")
            if c == by and n == 0:
                out.append(t[last:k])
                last = k + 1
    return out + [t[last:]]


def sure(p):
    """Whether a pattern names a file, not only a folder."""
    return ".*" not in p or len(re.sub(r"\\.(json|png)$|\.\*|\\", "", p.split("/")[-1])) > 3


def pattern(arg, consts, deep=0):
    """The names an argument can stand for, as a pattern; None where it says too little."""
    q = re.match(r'\s*("(?:[^"\\]|\\.)*")\s*%\s*(.+)$', arg, re.S)
    if q:
        with_ = [w.strip() for w in split(q[2][1:-1] if q[2].startswith("[") else q[2], ",")]
        out, k = "", 0
        for bit in re.split(r'(%\d*[sd])', q[1][1:-1]):
            if re.fullmatch(r'%\d*[sd]', bit):
                out += (pattern(with_[k], consts, deep + 1) or ".*") if bit.endswith("s") and k < len(with_) else ".*"
                k += 1
            else:
                out += re.escape(bit)
        return out if deep or sure(out) else None
    out = ""
    for part in split(arg.strip(), "+"):
        part = part.strip()
        m = WORD.fullmatch(part)
        if m:
            out += re.escape(m[1])
        elif part in consts and deep < 5:
            out += pattern(consts[part], consts, deep + 1) or ".*"
        else:
            out += ".*"
    return out if deep or sure(out) else None


def main():
    lists, sheets = gone()
    if not lists or not sheets:
        print("RAW: found no packed list or no packed sheet: is tools/pack_pictures.py another now?")
        return 1
    bad, dark = [], 0
    for f in sorted(glob.glob(os.path.join(P.GODOT, "scripts", "**", "*.gd"), recursive=True)):
        name = os.path.relpath(f, os.path.join(P.GODOT, "scripts"))
        if os.path.basename(f).startswith(("check_", "film_")) or name == "ink.gd":
            continue
        t = open(f, encoding="utf-8").read()
        consts = dict(re.findall(r'^\s*(?:const|static var|var) (\w+)(?:: *\w+)? *:?= *(.+?)\s*(?:#.*)?$', t, re.M))
        for m in CALL.finditer(t):
            line = t.count("\n", 0, m.start()) + 1
            if t[t.rfind("\n", 0, m.start()) + 1:m.start()].lstrip().startswith("#"):
                continue
            arg = inside(t, m.end() - 1)
            if arg.startswith('"res://scripts/') or "Ink.path(" in arg:
                continue
            p = pattern(arg, consts)
            if p is None:
                dark += 1
                if "--all" in sys.argv:
                    print("  cannot tell: %s:%d  %s" % (name, line, arg[:120]))
                continue
            hit = [q for q in (lists if m[1].startswith("FileAccess") else sheets) if re.fullmatch(p, q)]
            if hit:
                bad.append((name, line, arg, sorted(hit)))
    for name, line, arg, hit in bad:
        print("RAW %s:%d reads %s: %s%s" % (name, line, arg[:100], hit[0], " and %d more" % (len(hit) - 1) if len(hit) > 1 else ""))
    print("RAW: %d lists and %d sheets are packed away; %d calls read one raw, %d could not be made out" % (len(lists), len(sheets), len(bad), dark))
    return int(bool(bad))


sys.exit(main())
