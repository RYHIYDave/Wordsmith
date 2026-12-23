## A BOSS THAT HAS FALLEN HURTS NOBODY: from the blow that kills him on, nothing of his takes life. One place, asked by hero.gd
## (_hurt_by, before anything else of a blow), and by perils.gd for the marks that would be gone in a frame.
##   HIS: a blow, mark, puddle, shot or wave of his; his young and what he called up in the fight (whoever was not on the floor as it
## began: main.gd boss_fight_begun `before`); and what has no owner left (his patches as his body goes, a word's work a while after),
## for AFTER seconds.
##   THE HERO HAS WON: for SECOND seconds after it no monster's blow counts, already on its way or not; and what burns, poisons,
## bleeds or chills him then is out. A trap is no monster: it strikes as ever.
##   A PAIR (floor 13): the first to fall hurts no more himself; the rest comes with the second. A side boss (floor 9's, elites in the
## files) is a boss here: only his own things and his own second.
##   Seen, nothing changes but this: a warning ring or lane of his that was taken away in one frame fades (FADE), and any other mark of
## his that goes with the move he was making (perils.gd _fade_out).
##   The switch: BOSS_FALLEN, off; `--bossfallen=1`; on with RUN (one_run.gd). Its check: `--only=bossfallen` (check_boss_fallen.gd).
extends RefCounted

static var BOSS_FALLEN := false
const SECOND := 1.0
const AFTER := 12.0
const FADE := 0.35
const SIDE := ["warchief", "mistwolf"]

## (the fallen of this floor: [{id, kind, at (the hero's clock), won, before}])
static var fallen: Array = []
## (what has been kept from him, for the check: [{t, why, raw}])
static var kept: Array = []


static func is_boss(m) -> bool:
	return m != null and is_instance_valid(m) and (bool(m.get("boss")) or str(m.get("kind")) in SIDE)


## A new floor (hero.gd fresh_place).
static func forget() -> void:
	fallen = []
	kept = []


## He has been killed (monster.gd _die).
static func note(m) -> void:
	if not BOSS_FALLEN or not is_boss(m) or m.mgr == null or m.mgr.hero == null or not is_instance_valid(m.mgr.hero):
		return
	var hero = m.mgr.hero
	var main = m.mgr.main
	var won := true
	if bool(m.boss):
		for q in m.mgr.list:
			if is_instance_valid(q) and q != m and q.boss and not q.dead:
				won = false
	var before = null
	if bool(m.boss) and main != null and not main.retry.is_empty():
		before = main.retry.get("before")
	fallen.append({"id": int(m.id), "kind": str(m.kind), "at": hero._clock, "won": won, "before": before})
	if won:
		hero.let_go()
	if m.mgr.perils != null:
		var ai = m.get("h2")
		m.mgr.perils._mine = {"m": m, "act": ai.act if ai != null and "act" in ai else null, "marks": m.mgr.perils.list.filter(func(p): return p.get("src") != null and is_same(p.get("src"), m) and not p["kind"] in ["warn", "lane"])}


## Whether this blow is kept from him: "" no, else why.
static func spared(hero, src) -> String:
	if not BOSS_FALLEN or fallen.is_empty() or str(hero.trap_by) != "":
		return ""
	var by = hero._blow_src(src)
	if by == null:
		var pb = hero.peril_by.get("of")
		if pb != null and is_instance_valid(pb):
			by = pb
	for f in fallen:
		var t: float = hero._clock - float(f["at"])
		if by != null:
			if int(by.get("id")) == int(f["id"]):
				return "his"
			if f["won"] and f["before"] is Dictionary and by.get("id") != null and not f["before"].has(int(by.id)):
				return "his young"
		elif f["won"] and t < AFTER:
			return "nobody's"
		if f["won"] and t < SECOND:
			return "the second after"
	return ""
