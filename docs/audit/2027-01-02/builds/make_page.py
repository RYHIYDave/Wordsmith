#!/usr/bin/env python3
"""page.html, for a phone held sideways: a hero a page, his figure and his four builds. Made from numbers.json, builds.json, verdicts.json and fig/."""
import json, base64, os
D = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(D + "/numbers.json")); B = json.load(open(D + "/builds.json")); V = json.load(open(D + "/verdicts.json"))
NAME = {"warrior": "#e4535a", "brawler": "#f0904c", "ranger": "#7fce4c", "tinkerer": "#f4d84c", "mage": "#6cb2f2", "demon": "#b57cf0", "cannoneer": "#e4535a", "gladiator": "#f0904c",
        "assassin": "#7fce4c", "spellslinger": "#f4d84c", "necromancer": "#6cb2f2", "cleric": "#b57cf0"}
LV = ("10", "20", "50"); MEET = (("one", "ONE"), ("crowd", "CROWD"), ("boss", "BOSS"))
# one scale for all heroes: the fullest bar of a level and a meeting is the hardest hitter there is
top = {(l, v): max(e["levels"][l][v]["harm"] for h in N["heroes"].values() for e in h["builds"]) for l in LV for v, _ in MEET}
pages = []
for c, h in N["heroes"].items():
    pic = base64.b64encode(open(f"{D}/fig/{c}.png", "rb").read()).decode()
    cards = []
    for i, e in enumerate(h["builds"]):
        like = h["like"][i]
        mark = '<b class="m d">PLAYS DIFFERENTLY</b>' if like is None else f'<b class="m s">SAME PLAY AS {h["builds"][like]["name"].upper()}, ONLY SOFTER</b>'
        bars = "".join(f'<i>{t}</i><u style="' + "".join(f"--w{l}:{max(1.5, 100 * e['levels'][l][v]['harm'] / top[l, v]):.1f}%;" for l in LV) + '"></u>' for v, t in MEET)
        cards.append(f'<article><h3>{e["name"]}</h3><p>{B[c][i]["line"]}</p><div class="b">{bars}</div>{mark}</article>')
    pages.append(f'<section id="{c}" style="--c:{NAME[c]}"><aside><img alt="" src="data:image/png;base64,{pic}"><h2>{c.upper()}</h2><em>{V["word"][c]}</em><small>{V["why"][c]}</small></aside><div class="g">{"".join(cards)}</div></section>')
html = """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Four builds a hero</title><style>
*{box-sizing:border-box;margin:0}html{scroll-snap-type:y mandatory;background:#0c0b2a}body{color:#e9eaf8;font:14px/1.3 ui-rounded,"Avenir Next",system-ui,sans-serif;-webkit-text-size-adjust:100%}
header{position:fixed;z-index:2;right:max(14px,env(safe-area-inset-right));top:8px;display:flex;gap:6px;align-items:center;font-size:12px;color:#a9a6e4}
header button{font:inherit;color:#c9caf0;background:#1c1f55;border:0;border-top:2px solid #4a55b4;padding:0 12px;height:32px;min-width:44px;border-radius:3px}header button[aria-pressed=true]{background:#e3287f;border-color:#ff86b8;color:#fff}
section{min-height:100vh;min-height:100svh;scroll-snap-align:start;display:flex;gap:14px;padding:48px max(14px,env(safe-area-inset-right)) 12px max(14px,env(safe-area-inset-left));max-width:1100px;margin:auto}
aside{width:150px;flex:none;display:flex;flex-direction:column}aside img{width:100%;max-height:46vh;object-fit:contain;object-position:left bottom;image-rendering:pixelated}h2{font-size:17.5px;letter-spacing:.2px;color:var(--c);margin-top:6px}
em{font-style:normal;font-weight:700;color:#7af8f0;font-size:13px;margin-top:2px}small{font-size:12px;color:#b9baea;margin-top:3px}
.g{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:10px;min-width:0}article{background:#14153f;border-top:2px solid #4a55b4;border-radius:4px;padding:9px 11px;display:flex;flex-direction:column;min-width:0}
h3{font-size:16px;color:#fff}article p{color:#c9caf0;font-size:13px;margin:1px 0 6px}.b{display:grid;grid-template-columns:48px 1fr;gap:5px 6px;align-items:center;margin-top:auto}
.b i{font-style:normal;font-size:10.5px;color:#a9a6e4;letter-spacing:.3px}u{display:block;height:9px;background:#25285f;border-radius:2px;overflow:hidden;text-decoration:none}u:before{content:"";display:block;height:100%;width:var(--w50);background:var(--c);transition:width .25s}
.l10 u:before{width:var(--w10)}.l20 u:before{width:var(--w20)}.m{font-size:11px;letter-spacing:.4px;margin-top:7px}.d{color:#7af8f0}.s{color:#8f8dc4}
@media(max-width:560px){section{flex-direction:column}aside{width:auto}.g{grid-template-columns:1fr}aside img{max-height:24vh}}
@media(max-height:380px){section{padding-top:44px;padding-bottom:6px;gap:10px}article{padding:6px 10px}article p{margin-bottom:3px;font-size:12px}.b{gap:3px 6px}.m{margin-top:4px}.g{gap:7px}aside{width:132px}aside img{max-height:38vh}small{font-size:11px}}
@media(prefers-reduced-motion:reduce){u:before{transition:none}}
</style><header>Hero level <button data-l="10" aria-pressed="false">10</button><button data-l="20" aria-pressed="false">20</button><button data-l="50" aria-pressed="true">50</button></header><main>""" + "".join(pages) + """</main><script>
document.querySelector("header").onclick=function(e){var l=e.target.dataset.l;if(!l)return;document.body.className="l"+l;document.querySelectorAll("header button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.l==l)})}
</script></html>"""
open(D + "/page.html", "w").write(html); print(len(html) // 1024, "KB")
