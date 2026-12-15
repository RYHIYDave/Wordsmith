#!/usr/bin/env python3
"""THE CLIP SWEEP's contact sheets (audit/playthrough; reads a figure's baked files, changes nothing).

clip_sheets.py <monsters dir> <figure> <out dir> [--names <lists figure>] [--sides 0,1] [--per 4] [--pair 2]

For each figure: per painted side (two sides a sheet), per list, a few frames (the stand and the walk two, each move its start,
a third in, two thirds in and its end), each at the size it is baked (density 2: twice the game's), on a dark floor-grey with
its anchor marked (the feet's point), labelled side/list/frame. The lists' names from lists.json (or <figure>_lists.json, or
the figure named by --names); sides by the eight-side order (front, back, toward, frontL, sideL, backL, away, side), or front,
back, frontL, backL for four; a true back (trueBack) shown as "trueBack".
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

EIGHT = ["front", "back", "toward", "frontL", "sideL", "backL", "away", "side"]
FOUR = ["front", "back", "frontL", "backL"]


def names_of(mdir, figure, names_from):
    lp = os.path.join(mdir, "lists.json")
    L = json.load(open(lp)) if os.path.exists(lp) else {}
    for k in [names_from, figure]:
        if k and k in L:
            return [l["name"] for l in L[k]["lists"]]
        if k and os.path.exists(os.path.join(mdir, "%s_lists.json" % k)):
            return [l["name"] for l in json.load(open(os.path.join(mdir, "%s_lists.json" % k)))["lists"]]
    return None


def picks(name, n, per):
    if n <= 0:
        return []
    if per == 1:
        return [0] if name in ("idle", "walk", "reel") else [n // 2]
    if name in ("idle", "walk", "reel"):
        ks = [0, n // 2]
    elif name == "die":
        ks = [0, n // 2, n - 1]
    else:
        ks = [round(i * (n - 1) / (per - 1)) for i in range(per)] if per > 1 else [0]
    out = []
    for k in ks:
        if k not in out:
            out.append(k)
    return out


def main():
    a = sys.argv[1:]
    mdir, figure, out = a[0], a[1], a[2]
    opt = {}
    i = 3
    while i < len(a):
        opt[a[i][2:]] = a[i + 1]
        i += 2
    per = int(opt.get("per", 4))
    d = json.load(open(os.path.join(mdir, figure + ".json")))
    lens = d["lens"]
    tb = d.get("trueBack")
    names = names_of(mdir, figure, opt.get("names")) or []
    if "listsfile" in opt:
        lf = json.load(open(opt["listsfile"]))
        if figure in lf:
            names = [l["name"] for l in lf[figure]["lists"]]
    nl = max(len(r) for r in lens)
    names = names + ["list%d" % k for k in range(len(names), nl)]
    side_names = EIGHT if len(lens) - (1 if tb is not None else 0) == 8 else FOUR if len(lens) - (1 if tb is not None else 0) == 4 else ["front", "back"]
    sides = [int(s) for s in opt["sides"].split(",")] if "sides" in opt else list(range(len(lens)))
    idx = {}
    at = d["at"]
    for q in range(0, len(at), 4):
        idx[(at[q], at[q + 1], at[q + 2])] = at[q + 3]
    sheets = {}

    def sheet(s):
        if s not in sheets:
            sheets[s] = Image.open(os.path.join(mdir, d["sheets"][s])).convert("RGBA")
        return sheets[s]

    def frame(fi):
        sh, x, y, w, h, part = d["frames"][fi]
        p = d["parts"][part]
        img = sheet(sh).crop((x, y, x + w, y + h))
        k = w / p["w"] if p["w"] else 1.0
        return img, (p["ax"] * k, p["ay"] * k)

    def sname(s):
        if tb is not None and s == tb:
            return "trueBack"
        return side_names[s] if s < len(side_names) else "side%d" % s

    width = int(opt.get("width", 1500))
    os.makedirs(out, exist_ok=True)
    font = ImageFont.load_default()
    made = []
    groups = [sides] if "one" in opt else [[x] for x in sides]
    for grp in groups:
        cells = []
        for s in grp:
          for li in range(nl):
              n = lens[s][li] if li < len(lens[s]) else 0
              for k in picks(names[li], n, per):
                  fi = idx.get((s, li, k))
                  if fi is None:
                      continue
                  img, an = frame(fi)
                  bb = img.getbbox()
                  if bb is None:
                      continue
                  img = img.crop(bb)
                  if "scale" in opt:
                      f = float(opt["scale"])
                      img = img.resize((max(1, round(img.width * f)), max(1, round(img.height * f))), Image.LANCZOS)
                  cells.append(("%s%s/%d of %d" % ((sname(s) + "/") if len(grp) > 1 else "", names[li], k, n), img, li))
        if not cells:
            continue
        # (flow the cells into rows `width` wide)
        rows, row, rw, last = [], [], 0, None
        for c in cells:
            w = max(c[1].width, 70) + 8
            if row and rw + w > width:
                rows.append(row)
                row, rw = [], 0
            row.append(c)
            rw += w
            last = c[2]
        rows.append(row)
        H = 24 + sum(max(c[1].height for c in r) + 20 for r in rows)
        W = max(sum(max(c[1].width, 70) + 8 for c in r) for r in rows) + 8
        S = Image.new("RGBA", (W, H), (46, 46, 56, 255))
        dr = ImageDraw.Draw(S)
        dr.text((6, 6), "%s  side %s" % (figure, ", ".join(sname(x) for x in grp)), fill=(255, 255, 255, 255), font=font)
        y = 24
        for r in rows:
            x = 6
            rh = max(c[1].height for c in r) + 20
            for lab, img, li in r:
                cw = max(img.width, 70) + 8
                dr.rectangle((x, y, x + cw - 4, y + rh - 4), fill=(60, 60, 72, 255))
                S.alpha_composite(img, (x + 2, y + 14))
                dr.text((x + 2, y + 2), lab, fill=(255, 230, 120, 255), font=font)
                x += cw
            y += rh
        p = os.path.join(out, "%s_%02d_%s.png" % (figure, grp[0], sname(grp[0]) if len(grp) == 1 else "turned"))
        S.convert("RGB").save(p)
        made.append(p)
    print("\n".join(made))


if __name__ == "__main__":
    main()
