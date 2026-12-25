## WHILE A BOSS'S END PLAYS, NOTHING IS LAID OVER IT (25 Dec 2026): from the blow that kills him till his end is over, no word of the hero's, no LEVEL UP or NEW TALENT,
## no quest line, no banner, nothing of what has just happened written at the side; then all of it as ever, and of the hero's words one at most: his word on the boss.
## One place for every boss: monster.gd _die says it (speech.gd boss_ends), whoever draws or speaks asks speech.gd hushed(). How long an end is, is told by the one who
## has it: the longest of what his fight, his painter and his pictures say.
extends RefCounted

const Anew := preload("res://scripts/anew.gd")
const Fallen := preload("res://scripts/boss_fallen.gd")
## (elites by the files, bosses to whoever meets them)
const SIDE := ["stoker", "turnkey", "foreman"]
## (never shorter, and a breath after it)
const LEAST := 2.0
const BREATH := 0.7


static func is_one(m) -> bool:
	return Fallen.is_boss(m) or (m != null and is_instance_valid(m) and str(m.get("kind")) in SIDE)


## How long his end plays, from now.
static func secs(m) -> float:
	var t := maxf(LEAST, Anew.quiet(m))
	var h2 = m.h2
	if h2 != null:
		for k in ["death_secs", "end_secs", "fall_secs", "dies_for"]:
			if h2.has_method(k):
				t = maxf(t, float(h2.call(k)))
	if m.art != null and m.art.has("die"):
		t = maxf(t, m.art.length("die"))
	if m.kind == "fleshmancer" and m.art != null and m.art.name in [m.FleshAnew.DRAWN, m.FleshFight.DRAWN]:
		# (till the pit has closed)
		t = maxf(t, m.FleshAnew.QUIET)
	if m.kind == "moth" and Anew.on("moth"):
		t = maxf(t, load("res://scripts/act3/moth_anew.gd").GONE)
	return t + BREATH


## Whether another of the same fight still stands (floor 13's pair): then this is not its end, and nobody says a word on it.
static func not_the_last(m) -> bool:
	var other: String = {"scraper": "quill", "quill": "scraper"}.get(str(m.kind), "")
	return other != "" and m.mgr.list.any(func(o): return is_instance_valid(o) and not o.dead and str(o.kind) == other)
