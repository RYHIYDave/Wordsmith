# Blows that still ask in the old order, branch by branch (26 Dec 2026)

Made by `tools/roll_order.py <branch>`. A rule asks first whether the blow reaches him, and last of all `finds(hero)` in place of `open_to(hero)`
(`act1/act1.gd`): so a blow that goes by him in his roll is told to it, and counts as one dodged. `=>` what the line should be, where that can be read
off it; else the ask goes from the top down to where it is known that the blow meets him (`_struck_by`, `hit` and the like are set only then). A place that
only asks (whom to go for, a floor that burns again and again): `# asks only` at the end of the line. When a branch is merged: run it without a name,
then with `--mend`, then once more by hand. (`finds` comes with the free roll: mend a branch once that is in it.)

## art/flesh-one-arm (b66d94b0c)

Nothing: its blows go through `harm_hero`, which tells his roll itself.

## art/censor-busts (530370e54)

```
act1/marks.gd:177  if h.distance_to(at) <= float(CH.CHAIN["r"]) and A1.open_to(hero):
    =>  if h.distance_to(at) <= float(CH.CHAIN["r"]) and A1.finds(hero):
act2/censor_fight_marks.gd:163  if not dry and A1.open_to(hero):
act2/censor_fight_marks.gd:237  if r.x > -0.5 and r.x < long + 0.2 and absf(r.y) < float(p["w"]) + A1.HERO_R * 0.5 and A1.open_to(hero):
    =>  if r.x > -0.5 and r.x < long + 0.2 and absf(r.y) < float(p["w"]) + A1.HERO_R * 0.5 and A1.finds(hero):
act2/censor_sculpture_marks.gd:81  if r.x > was - 0.3 and r.x < front + 0.55 and absf(r.y) < float(p["w"]) + A1.HERO_R * 0.6 and A1.open_to(hero):
    =>  if r.x > was - 0.3 and r.x < front + 0.55 and absf(r.y) < float(p["w"]) + A1.HERO_R * 0.6 and A1.finds(hero):
act2/censor_sculptures.gd:793  if to.length() < float(ROLL["brush"]) and absf(rad_to_deg((R["f"] as Vector2).angle_to(to))) < float(ROLL["round"]) and open_to(hero) and not R["lanes"].is_empty():
    =>  if to.length() < float(ROLL["brush"]) and absf(rad_to_deg((R["f"] as Vector2).angle_to(to))) < float(ROLL["round"]) and finds(hero) and not R["lanes"].is_empty():
act2/censor_sculptures.gd:841  if not is_instance_valid(m) or m.dead or hero.world.distance_to(h["at"]) > (0.62 if h["big"] else 0.5) or float(h["z"]) > 1.5 or not open_to(hero):
```

## art/pair-simple (113c8aa15)

```
act2/pair/duet.gd:891  if not up(m) or not inside(shape, hero.world) or not A1.open_to(hero) or not _him.is_empty() and _him["what"] != "dropped":
    =>  if not up(m) or not inside(shape, hero.world) or not A1.finds(hero) or not _him.is_empty() and _him["what"] != "dropped":
act2/pair/duet.gd:1841  if inside(shape, hero.world) and A1.open_to(hero) and _him.is_empty() and up(ql):
    =>  if inside(shape, hero.world) and A1.finds(hero) and _him.is_empty() and up(ql):
act2/pair_marks.gd:102  if since >= when and since <= when + SR.STRIP_BURST_FOR and A1.open_to(hero):
act2/pair_marks.gd:116  if not A1.open_to(hero) or not QL.on_line(Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), int(p["c"]), hero.world):
act2/quill.gd:218  if open_to(hero) and hero.world.distance_to(c) <= STAB_R + HERO_R * 0.5:
    =>  if hero.world.distance_to(c) <= STAB_R + HERO_R * 0.5 and finds(hero):
act2/scraper.gd:338  if open_to(hero) and hero.world.distance_to(c) <= SNAP_R + HERO_R * 0.5:
    =>  if hero.world.distance_to(c) <= SNAP_R + HERO_R * 0.5 and finds(hero):
act2/scraper.gd:359  if angle + 0.02 >= claw and open_to(hero):
act2/scraper.gd:378  if int(act["a"]) == 0 and open_to(hero) and in_box(hero, from, -m.face, 0.0, RUSH_LANE, RUSH_HALF):
```

## art/wolf-seen (36e77f269)

```
act1/wolf_fight.gd:821  if _in_sign(hero.world, j[0], j[1], j[2]) and open_to(hero):
```

## art/cantor-plain (85910ee29)

```
act1/cantor_fight.gd:223  if not hero.alive or m.dead or not open_to(hero):
    =>  if not hero.alive or m.dead or not finds(hero):
```

## art/chained-shore (c8f33a4f9)

```
act1/marks.gd:175  if h.distance_to(at) <= float(CH.CHAIN["r"]) and A1.open_to(hero):
    =>  if h.distance_to(at) <= float(CH.CHAIN["r"]) and A1.finds(hero):
shorefolk/folk.gd:161  if not open_to(hero):
    =>  if not finds(hero):
```
