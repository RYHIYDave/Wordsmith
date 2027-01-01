## THE CARVERS' FLOOR, the bigger quarry's (floor 6 longer: docs/gameplay/quarry_bigger.md part 4, docs/gameplay/quarry_foreman.md;
## laid by the game's own map-maker, src/game/act1_layout.ts quarryPacks, src/game/game.ts carversPack, QUARRY in
## src/game/longer_floors.ts). Off the quarry's second bend, a pit where the cult cuts its golems out of the rock: half-cut golems
## standing in its walls (HELD: stuck in the rock, no pace, they swing at whoever passes; LOOSE: torn out already, slower than a
## whole golem, no boulder), the eight rubblings at the cutting bed's foot lying as chips of the cutting (the rubblings' own rule),
## and at the back THE FOREMAN, the pack's champion, his strongbox behind him.
##   THE PIT RINGS: as the foreman falls below half his life, and as he falls, every held one still in the wall tears free.
##   THE MASTER MASON'S MALLET: the first time the foreman falls for this hero, it lies where he fell: a plain piece of loot (his
##     word, 7 Dec 2026: “Just loot”), a rare maul of the floor's own pieces, once for each hero (loot.gd mallet_taken, kept in his
##     save as `malletTaken`).
## THE HOOKS for the lanes still at work (the foreman's own look and fight, the art lane's, branch art/quarry-foreman; a new boss for
## the quarry's terrace): FOREMAN and TERRACE_BOSS, below.
extends RefCounted

## THE FOREMAN'S HOOK. The file lays a quarry golem as the carvers' champion (its kind "qgolem", its figure "qgolem", his name
## "The Foreman"; on the map-maker's side, QUARRY.foreman in src/game/longer_floors.ts). Set "kind" to his own kind (its rules in
## monster.gd ACT1, its def among the floor's monsters.json `defs`) and "figure" to his baked figure, and every foreman the file lays
## is made so; "" keeps what the file has. "foreman" for both is THE QUARRY'S FOREMAN HIMSELF, the art lane's (act1/foreman.gd, his
## own figure, kind and fight): laid by foreman.gd `spawn` where the file has him, kneeling at his work facing the cutting bed, his
## life, blows and moves his own, the file's runes still his; and only while foreman.gd's switch FOREMAN is on. Off, the stand-in
## stands as the file has him, as before.
const FOREMAN := {"kind": "foreman", "figure": "foreman"}

## THE BOSS ON THE TERRACE: the one place that names who stands at the top of the bigger quarry. His spot: floor6v3/layout.json
## `boss` (where he stands) and floor6v3/boss.json `perch` (his terrace's edge, act1/unfinished.gd); the file lays the Unfinished
## there, as today (tools/godot_export.ts “the boss as today”; on the map-maker's side, bossKind(6) in src/game/bosses.ts). Set
## "kind" to a new boss's kind (its rules in monster.gd ACT1 / BOSS_AI, its def among the file's `defs`) and "figure" to his baked
## figure, and he stands there in the Unfinished's place. "" keeps what the file has.
const TERRACE_BOSS := {"kind": "", "figure": ""}

## The bigger quarry's files (main.gd files_of, with floor 6 longer).
const FLOOR := "floor6v3"
## (the foreman's ring: at this share of his life the held ones tear free)
const TEAR_AT := 0.5
## (a loose half-cut's pace, of a whole golem's: quarry_bigger.md part 4, its numbers)
const LOOSE_PACE := 0.8
## (the mallet's name and look: art/floor6.ts masonsMallet, the warrior's maul's picture)
const MALLET := {"name": "The Master Mason's Mallet", "arms": "warhammer", "icon": "warhammer:2"}


## A monster's record as the floor's file has it, made as the hooks above say: the foreman's kind and figure, the terrace's boss's.
## `path` the file's, `defs` its kinds. (The Foreman himself is laid apart: his_own, lay_foreman.)
static func dress(m: Dictionary, path: String, defs: Dictionary) -> Dictionary:
	if not path.contains(FLOOR):
		return m
	if str(m.get("carvers", "")) == "foreman" and str(FOREMAN["kind"]) == "foreman":
		return m
	var hook: Dictionary = FOREMAN if str(m.get("carvers", "")) == "foreman" else (TERRACE_BOSS if m.get("boss") == true else {})
	if hook.is_empty() or (str(hook["kind"]) == "" and str(hook["figure"]) == ""):
		return m
	var out: Dictionary = m.duplicate(true)
	if str(hook["kind"]) != "" and defs.has(str(hook["kind"])):
		out["kind"] = str(hook["kind"])
	if str(hook["figure"]) != "":
		out["figure"] = str(hook["figure"])
	return out


## THE FOREMAN HIMSELF (the hook "foreman", foreman.gd's switch on): the file's record of him (`m`, of the file at `path`) is not
## laid as the file has it; lay_foreman lays him.
static func his_own(m: Dictionary, path: String) -> bool:
	return path.contains(FLOOR) and str(m.get("carvers", "")) == "foreman" and str(FOREMAN["kind"]) == "foreman" and _fm().FOREMAN


## (act1/foreman.gd, loaded as needed: it is a monster's rules, and they read this file)
static func _fm():
	return load("res://scripts/act1/foreman.gd")


## HIM LAID where the file has him (`m` his record), kneeling at his work, facing the middle of the cutting bed (`bed`: the
## rubblings' records); his pack, his runes, his place among the carvers, his number and his pay the file's (`held`: the floor's pay
## held, monsters.gd load_floor). The pit's ring his: as he rings it (plug and feathers, the last count, his fall) the held ones tear
## free, through `ring` alone.
static func lay_foreman(mgr, m: Dictionary, bed: Array, held := 1.0) -> Variant:
	var FM = _fm()
	var at := Vector2(float(m["x"]), float(m["y"]))
	var face := Vector2(float(m.get("fx", 1.0)), float(m.get("fy", 0.0)))
	if not bed.is_empty():
		var c := Vector2.ZERO
		for b in bed:
			c += Vector2(float(b["x"]), float(b["y"]))
		c /= float(bed.size())
		if c.distance_to(at) > 0.3:
			face = (c - at).normalized()
	FM.RING_HOOK = ring
	var f = FM.spawn(mgr, at, face, true, int(m.get("packId", 900)), {"carvers": "foreman", "carries": m.get("carries", []).duplicate()}, m.get("words", []))
	if f != null:
		f.id = int(m.get("id", f.id))
		f.xp = float(m.get("xp", f.xp)) * held
	return f


## THE PIT RINGS as the Foreman himself rings it (foreman.gd RING_HOOK: `why` "plug", "count" or "fall"): every held one torn
## free, the pit heard and felt.
static func ring(m, _why: String) -> void:
	if m == null or not is_instance_valid(m) or not tear_free(m.mgr):
		return
	m.mgr.sfx.play("slam", linear_to_db(1.0))
	var hero = m.mgr.hero
	if hero != null and is_instance_valid(hero):
		hero.kick(6.0)


## THE PIT RINGS: every held half-cut still in the wall tears free, a loose one at its pace. True if any did.
static func tear_free(mgr) -> bool:
	var any := false
	for o in mgr.list:
		if is_instance_valid(o) and not o.dead and o.carvers == "held":
			o.carvers = "loose"
			o.speed = float(o.def.get("speed", 1.0)) * LOOSE_PACE
			any = true
	return any


## A half-cut golem (loose or held): no boulder of its own (quarry_bigger.md part 4: “the golem's hammer”).
static func half_cut(m) -> bool:
	return m.carvers == "loose" or m.carvers == "held"


## THE MASTER MASON'S MALLET: a rare of the floor's own warriors' pieces (a greatsword's numbers), made a maul by the warriors' own
## table (loot.gd for_him's), named for the mallet. `loot` the hero's loot.gd; null if the floor has none to make it of.
static func mallet_piece(loot):
	var lists: Array = loot._lists_at(loot._tp())
	var of: Array = loot._of_kind(lists, 2, "mainhand", "Greatsword")
	if of.is_empty():
		return null
	var it: Dictionary = (of.pick_random() as Dictionary).duplicate(true)
	var arms: Dictionary = loot._arms.get(MALLET["arms"], {})
	var names: Array = arms.get("names", [])
	var tier := 2
	var from: Dictionary = loot._arms.get("greatsword", {})
	if not from.is_empty():
		tier = maxi(0, (from["names"] as Array).find(str(it.get("base", ""))))
	if not names.is_empty():
		it["base"] = str(names[mini(tier, names.size() - 1)])
		it["kind"] = str(arms.get("kind", it["kind"]))
	it["name"] = MALLET["name"]
	if loot.pics.has(MALLET["icon"]):
		it["icon"] = MALLET["icon"]
	it["mallet"] = true
	return it
