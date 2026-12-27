import sys
root=sys.argv[1]+'/godot/scripts/'
def edit(f,pairs):
    p=root+f; t=open(p,encoding='utf-8').read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(p,'w',encoding='utf-8').write(t); print(f,'ok',len(pairs))

edit('hero.gd',[
("## in a fight, before a critical hit; not the blows of other kinds his gear's flat damage adds beside it.\nfunc hit_span(i: int) -> Array:\n",
 "## in a fight, before a critical hit; not the blows of other kinds his gear's flat damage adds beside it. `exact`: not rounded (LEVEL UP\n## ON THE GEAR PAGE, inventory.gd: a point's worth is less than a whole one on a small weapon).\nfunc hit_span(i: int, exact := false) -> Array:\n"),
("\t\tout.append(maxi(1, roundi(v * float(r[\"dmg_mult\"]) * float(preload(\"res://scripts/cards_true.gd\").span(self, i)[top]))))\n\treturn out\n",
 "\t\tvar hit := v * float(r[\"dmg_mult\"]) * float(preload(\"res://scripts/cards_true.gd\").span(self, i)[top])\n\t\tif exact:\n\t\t\tout.append(maxf(1.0, hit))\n\t\telse:\n\t\t\tout.append(maxi(1, roundi(hit)))\n\treturn out\n"),
])

edit('inventory.gd',[
("func hit_range(i: int) -> Array:\n","func hit_range(i: int, exact := false) -> Array:\n"),
("\t\treturn hero.hit_span(i)\n\tvar r: Dictionary = hero.loadout.r(i)\n","\t\treturn hero.hit_span(i, exact)\n\tvar r: Dictionary = hero.loadout.r(i)\n"),
("\treturn [maxi(1, roundi(lo * k)), maxi(1, roundi(hi * k))]\n",
 "\tif exact:\n\t\treturn [maxf(1.0, lo * k), maxf(1.0, hi * k)]\n\treturn [maxi(1, roundi(lo * k)), maxi(1, roundi(hi * k))]\n"),
("## (`dmgk`: how much his first attack's hit is made more, told as a share where the hit's numbers, rounded, do not yet show it)\nconst LV_KEYS := [\"life\", \"barrier\", \"dodge\", \"speed\", \"crit\", \"hit\", \"dmgk\", \"cdr\", \"mana\"]\n",
 "## (`hit`: ALWAYS HIS HIT'S OWN NUMBERS, never a share of them, his word of 27 December 2026: “Why did it show me the actual number value of my\n## attack changing yesterday and now it just says 4% harder?”; a place finer, or two, where the whole ones do not show the change yet)\nconst LV_KEYS := [\"life\", \"barrier\", \"dodge\", \"speed\", \"crit\", \"hit\", \"cdr\", \"mana\"]\n"),
("\t\"dmgk\": \"HITS\", \"cdr\": \"COOLDOWNS\", \"mana\": \"MANA\"}\n","\t\"cdr\": \"COOLDOWNS\", \"mana\": \"MANA\"}\n"),
("\"hit\": \"harder hits\", \"dmgk\": \"harder hits\", \"cdr\"","\"hit\": \"harder hits\", \"cdr\""),
("## his critical chance (%), a hit of his first attack [lowest, highest] (hit_range), and","## his critical chance (%), a hit of his first attack [lowest, highest] (hit_range, not rounded), and"),
("\td[\"hit\"] = hit_range(0)\n\td[\"dmgk\"] = float(hero.loadout.r(0).get(\"dmg_mult\", 1.0))\n","\td[\"hit\"] = hit_range(0, true)\n"),
("## A number as the pages show it; `fine`, a place finer, where the change is too small to show otherwise.\nfunc _lv_fmt(k: String, v, fine := false) -> String:\n\tif k == \"hit\":\n\t\treturn \"%d-%d\" % [int(v[0]), int(v[1])]\n\tvar x := float(v)\n\tif k == \"dmgk\":\n\t\treturn \"%.4f\" % x\n",
 "## A number as the pages show it; `fine`, a place finer, where the change is too small to show otherwise (his hit: how many places, 0 to 2).\nfunc _lv_fmt(k: String, v, fine = false) -> String:\n\tif k == \"hit\":\n\t\tvar ends: Array = []\n\t\tfor one in v:\n\t\t\tends.append(\"%d\" % maxi(1, roundi(one)) if int(fine) <= 0 else (\"%.1f\" % one if int(fine) == 1 else \"%.2f\" % one))\n\t\treturn ends[0] if ends[0] == ends[1] else ends[0] + \"-\" + ends[1]\n\tvar x := float(v)\n"),
("\t\t\tif k == \"hit\":\n\t\t\t\tif b != f:\n\t\t\t\t\tout.append([k, b, f, false])\n\t\t\telif k == \"dmgk\":\n\t\t\t\t# (only where the hit's numbers do not show it already)\n\t\t\t\tif absf(float(f) - float(b)) > 0.0001 and not out.any(func(c): return c[0] == \"hit\"):\n\t\t\t\t\tout.append([k, b, f, false])\n",
 "\t\t\tif k == \"hit\":\n\t\t\t\tvar places := _lv_places(b, f)\n\t\t\t\tif places >= 0:\n\t\t\t\t\tout.append([k, b, f, places])\n"),
("## A button's lines under the attribute's name: what it gives in plain words,",
 "## In how many places his hit's numbers show that they have changed: whole ones if both of its ends do (its least and its most), else a\n## place finer, or two; -1, not at all.\nfunc _lv_places(b: Array, f: Array) -> int:\n\tfor places in 3:\n\t\tvar was := _lv_fmt(\"hit\", b, places)\n\t\tvar now := _lv_fmt(\"hit\", f, places)\n\t\tif was != now and (places > 0 or roundi(b[0]) != roundi(f[0]) and roundi(b[1]) != roundi(f[1])):\n\t\t\treturn places\n\treturn -1\n\n\n## A button's lines under the attribute's name: what it gives in plain words,"),
("\tif c[0] == \"dmgk\":\n\t\treturn _width(LV_NAME[c[0]], SMALL) + 3.0 * K + _width(_lv_more(c), SMALL)\n",""),
("## How much harder his hits come (`dmgk`), as a share: \"+5% HARDER\" (to a tenth where less than one in a hundred).\nfunc _lv_more(c: Array) -> String:\n\tvar pct := (float(c[2]) / maxf(0.0001, float(c[1])) - 1.0) * 100.0\n\treturn (\"+%.1f%% HARDER\" % pct) if absf(pct) < 1.0 else (\"+%d%% HARDER\" % roundi(pct))\n\n\n",""),
("\tif c[0] == \"dmgk\":\n\t\tvar more := _lv_more(c)\n\t\t_top(Vector2(x, y), more, SMALL, PICK)\n\t\treturn x + _width(more, SMALL)\n",""),
])

edit('inventory_anew.gd',[
("\tfor k in t[\"before\"]:\n\t\tif k == \"hit\" or k == \"dmgk\" or not t[\"after\"].has(k) or t[\"before\"][k] is Array:\n\t\t\tcontinue\n",
 "\tfor k in t[\"before\"]:\n\t\t# (his hit, its least and its most, counts up with the rest)\n\t\tif k == \"hit\" and I._lv_places(t[\"before\"][k], t[\"after\"][k]) >= 0:\n\t\t\trows.append([I.LV_NAME[k], k, t[\"before\"][k], t[\"after\"][k]])\n\t\tif not t[\"after\"].has(k) or t[\"before\"][k] is Array:\n\t\t\tcontinue\n"),
("\t\tvar q: Array = rows[i]\n\t\tvar fine: bool = I._lv_fmt(q[1], q[2]) == I._lv_fmt(q[1], q[3])\n\t\tvar y := r.position.y + 17.0 + i * step\n\t\tS.text(I, Vector2(x + 18.0, y), q[0], S.DIM)\n",
 "\t\tvar q: Array = rows[i]\n\t\tvar y := r.position.y + 17.0 + i * step\n\t\tS.text(I, Vector2(x + 18.0, y), q[0], S.DIM)\n\t\tif q[1] == \"hit\":\n\t\t\tvar at := [lerpf(q[2][0], q[3][0], e), lerpf(q[2][1], q[3][1], e)]\n\t\t\tS.text(I, Vector2(r.end.x - 34.0, y), I._lv_fmt(\"hit\", at, I._lv_places(q[2], q[3])), S.CYAN, S.LINE, \"r\")\n\t\t\tcontinue\n\t\tvar fine: bool = I._lv_fmt(q[1], q[2]) == I._lv_fmt(q[1], q[3])\n"),
])

edit('check_levelup_gear.gd',[
("\t\t\t# (the share his hits grow by is told only where the hit's own numbers do not show it)\n\t\t\tif not shown.has(k) and not (k == \"dmgk\" and shown.has(\"hit\")):\n\t\t\t\tok = ok and str(real[k]) == str(before[k])\n",
 "\t\t\tif not shown.has(k):\n\t\t\t\tok = ok and str(real[k]) == str(before[k])\n\t\t# (his hit by its own numbers, those before and after never the same to read: never a share of them)\n\t\tif shown.has(\"hit\"):\n\t\t\tvar c: Array = shown[\"hit\"]\n\t\t\tok = ok and inv._lv_fmt(\"hit\", c[1], c[3]) != inv._lv_fmt(\"hit\", c[2], c[3])\n"),
])

# THE PORTAL WAITS FOR A BOSS'S END
edit('home_way.gd',[
("\t\t\twon = true\n\t\t\t# (a boss whose end is longer than all this says so, and it waits so many seconds more: `way_waits` of his fight; nothing is laid over a boss's end: boss_end.gd)\n\t\t\tfor m in monsters.list:\n\t\t\t\tif is_instance_valid(m) and m.boss and m.h2 != null and m.h2.has_method(\"way_waits\"):\n\t\t\t\t\tt = minf(t, -float(m.h2.way_waits()))\n",
 "\t\t\twon = true\n\t\t\t# (HIS END PLAYS FIRST, every boss's: the floor does not so much as crack before it is over. The owner, 27 Dec 2026: “If you're going to have death\n\t\t\t# animations, the portal needs to wait to spawn until the animation is done”. How long it is, is told in one place for all that waits for it: boss_end.gd.\n\t\t\t# `way_waits` of his fight: longer still)\n\t\t\tfor m in monsters.list:\n\t\t\t\tif is_instance_valid(m) and m.boss:\n\t\t\t\t\tt = minf(t, SPLIT - BossEnd.secs(m))\n\t\t\t\t\tif m.h2 != null and m.h2.has_method(\"way_waits\"):\n\t\t\t\t\t\tt = minf(t, -float(m.h2.way_waits()))\n"),
("const OneFloor := preload(\"res://scripts/one_floor.gd\")\n","const OneFloor := preload(\"res://scripts/one_floor.gd\")\nconst BossEnd := preload(\"res://scripts/boss_end.gd\")\n"),
])
edit('main.gd',[
("\tif _arg(\"only\") in [\"portalfair\", \"portalrun\", \"portalsave\", \"portalwords\", \"portalwait\", \"portalfall\"]:\n",
 "\tif _arg(\"only\") in [\"portalfair\", \"portalrun\", \"portalsave\", \"portalwords\", \"portalwait\", \"portalfall\", \"portalafter\"]:\n"),
("{\"portalfair\": \"fair\", \"portalwords\": \"words\", \"portalwait\": \"wait\", \"portalfall\": \"fall\"}.get(_arg(\"only\"), \"run\")",
 "{\"portalfair\": \"fair\", \"portalwords\": \"words\", \"portalwait\": \"wait\", \"portalfall\": \"fall\", \"portalafter\": \"after\"}.get(_arg(\"only\"), \"run\")"),
])
