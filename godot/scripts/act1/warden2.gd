## THE WARDEN DRAWN ANEW (art/warden2_sculpt.ts; tools/godot_bake_warden2.ts): the boss of floor 1 sculpted, painted truly from all
## eight sides, baked into assets/monsters/warden2.*; the old one stays as it is beside him. BEHIND HIS SWITCH, OFF:
## `--wardenredraw=1` sets it on for a run (main.gd). Drawn so only while he has every list his fight plays (`ready`).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Holds := preload("res://scripts/act1/warden2_holds.gd")

static var WARDEN_REDRAW := false
## (for a check only: drawn so though he has not every list yet)
static var PARTIAL_OK := false
const DRAWN := "warden2"
## (what his fight plays of the old Warden's lists, godot/assets/monsters/lists.json "warden": his `heavy` nothing plays)
const NEEDS := ["idle", "walk", "attack", "die", "swing", "summon", "lockdown"]

static var _lists = null


## His lists as baked (warden2_lists.json): {sides, lists: [{name, fps}]}; null if he has not been baked.
static func lists_of() -> Variant:
	var path := "res://assets/monsters/%s_lists.json" % DRAWN
	if _lists == null and preload("res://scripts/ink.gd").words_here(path):
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(path))
	return _lists


## What of the old Warden's lists he has not yet.
static func missing() -> Array:
	var d = lists_of()
	var have := {}
	if d is Dictionary:
		for l in d["lists"]:
			have[l["name"]] = true
	return NEEDS.filter(func(n): return not have.has(n))


static func ready() -> bool:
	return lists_of() is Dictionary and preload("res://scripts/ink.gd").words_here("res://assets/monsters/%s.json" % DRAWN) and missing().is_empty()


## The figure a monster is drawn from, the switch as it is (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return DRAWN if WARDEN_REDRAW and figure == "warden" and (ready() or (PARTIAL_OK and lists_of() is Dictionary)) else figure


## Whether this one is drawn anew.
static func drawn(m) -> bool:
	return m != null and is_instance_valid(m) and m.get("art") != null and m.art.name == DRAWN


## THE GAME'S ANSWER TO HIS SWING, as the Guardian's has it (act1/brute2.gd FORCE, "swing"): the picture held 0.1 s, the screen kicked,
## the hero knocked a heavy step (0.6 tile, 12 game px) the way the blow goes. Only when it strikes, and only for him drawn anew: with
## the switch off his swing is as it was. What it hurts is the fight's own, untouched.
const FORCE := {"hold": 0.1, "kick": 5.0, "throw": 0.6}
## (how many answered so far; and `answer` false: neither held nor thrown, for a check that tells what they do from what the pictures do)
static var force_n := 0
static var answer := true


## HIS SWING HAS COME DOWN, on the hero (`struck`) or on the floor: the screen shakes with it and the flags break under it.
static func landed(m, hero, struck := false) -> void:
	if hero != null and hero.world.distance_to(m.world) < 9.0:
		hero.kick(float(FORCE["kick"]))
	m.mgr.sfx.play("slam", -2.0)
	if not struck or hero == null or not answer:
		return
	if m.mgr.fx != null and m.mgr.fx.has_method("hold_for"):
		m.mgr.fx.hold_for(float(FORCE["hold"]))
	var w: Vector2 = hero.world - m.world
	hero.knock(w.normalized() if w.length() > 0.01 else m.face, float(FORCE["throw"]))
	force_n += 1


## WHAT ELSE OF HIS LANDS (monster.gd _land_move, at the picture it strikes on): seen and heard only. LOCKDOWN, the maul driven into the
## floor: the kick, and every cell door in the hall thrown up in its frame, the nearest first; THE SUMMON, the great key turned: the same,
## higher, and something behind each one wakes. THE BOLTS: torn iron.
static func answered(m, hero, move: String) -> void:
	var near: bool = hero != null and hero.world.distance_to(m.world) < 12.0
	match move:
		"lockdown":
			if near:
				hero.kick(5.0)
			m.mgr.sfx.play("slam", -2.0)
			cells(m, 8.0, false)
		"summon":
			if near:
				hero.kick(4.0)
			cells(m, 13.0, true)
		"bolts":
			if near:
				hero.kick(2.5)
			m.mgr.sfx.play("chain_snap", -5.0)


## What his bolts look like in the air: torn iron, drawn anew (arrow.gd); the ball of light with the switch off.
static func bolt_look(m) -> String:
	return "iron" if drawn(m) else "bolt"


## THE CELL DOORS OF HIS HALL JUMP (warden2_cells.gd): each within FAR tiles of him, as far down the hall as the blow has run by then
## (RUN tiles a second). Where they stand: assets/monsters/warden_cells.json, by the laying of the floor (tools/warden2_cells.py).
const FAR := 17.0
const RUN := 45.0
static var _cells = null


static func cells(m, lift: float, woke: bool) -> int:
	if m.mgr.stands == null:
		return 0
	if _cells == null:
		var path := "res://assets/monsters/warden_cells.json"
		_cells = JSON.parse_string(preload("res://scripts/ink.gd").words(path)) if preload("res://scripts/ink.gd").words_here(path) else {}
	var n := 0
	var first := 1e9
	var here := str(preload("res://scripts/new_floor.gd").pick.get("floor1", "floor1v4"))
	var all: Array = _cells.get(here, []).duplicate()
	# (the cells his entrance has added to his hall)
	if m.mgr.stands.has_meta("warden_hall"):
		all.append_array(_cells["hall"][here]["doors"].filter(func(q): return int(q[3]) == 0))
	for c in all:
		var at := Vector2(c[0], c[1])
		var w: Vector2 = Iso.to_world(at)
		var far: float = w.distance_to(m.world)
		if far > FAR:
			continue
		var d = load("res://scripts/act1/warden2_cells.gd").new()
		d.position = at
		d.way = int(c[2])
		d.wait = far / RUN
		d.lift = lift
		d.woke = woke
		d.who = m
		d.wall = _wall_at(m.mgr.stands, at)
		m.mgr.stands.add_child(d)
		first = minf(first, d.wait)
		n += 1
	if n > 0:
		var sfx = m.mgr.sfx
		m.mgr.after(first, func() -> void: sfx.play("f3_bars", -3.0))
		m.mgr.after(first + 0.27, func() -> void: sfx.play("gate_fall", -7.0))
	return n


## (the wall's picture a door is in: the nearest of the two it stands across, to be seen and faded with it)
static func _wall_at(stands, at: Vector2) -> Sprite2D:
	var best: Sprite2D = null
	var d := 60.0
	for i in stands._walls.size():
		var q: float = (stands._tops[i] + Vector2(0, 24)).distance_to(at)
		if q < d and is_instance_valid(stands._walls[i]):
			d = q
			best = stands._walls[i]
	return best


## HURT AND STAGGERED: pictures only, his standing changed for them (monster.gd _show). A blow that finds him standing makes him flinch,
## at most once in GAP seconds; stunned or staggered he sags on his maul: down (12 pictures), round and round while it lasts, up again.
## Nothing of the fight asks for either.
const GAP := 0.8
const STAG_FPS := 15.0
const STAG_IN := 12


## (HIS DEATH, heard: the great key driven in, the pieces of him as each strikes the floor, the key over last; the pictures of `die`,
## art/warden2_moves.ts. Played once each, by the game's own sounds)
const FALLS := [[7, "atkSteel", -4.0], [28, "slam", -4.0], [30, "atkSteel", -9.0], [33, "atkStone", -8.0], [36, "atkSteel", -7.0], [39, "f3_bars", -10.0], [42, "gate_fall", -8.0]]


static func _falls(m) -> void:
	if m._list != "die":
		return
	var i := int(m._anim_t * m.art.fps("die"))
	var n: int = m.get_meta("fell", 0)
	while n < FALLS.size() and i >= int(FALLS[n][0]):
		m.mgr.sfx.play(FALLS[n][1], FALLS[n][2])
		if FALLS[n][1] == "slam" and m.mgr.hero != null and m.mgr.hero.world.distance_to(m.world) < 9.0:
			m.mgr.hero.kick(3.0)
		n += 1
	m.set_meta("fell", n)


static func shown(m) -> Dictionary:
	var H = Holds.of(m)
	if m.dead:
		_falls(m)
		return H.step(m) if H != null else {}
	# (which picture his hold of his maul asks for: warden2_holds.gd; hurt, below, only while he stands with it planted)
	if H != null and m.frozen_t <= 0.0:
		var own: Dictionary = H.step(m)
		if own["list"] != "idle" or m._list != "idle":
			m.set_meta("flinch", m.get_meta("flinch", 9.0) + m.get_process_delta_time())
			m.remove_meta("reel")
			return own
	if m.frozen_t > 0.0 or m._list != "idle":
		m.remove_meta("reel")
		return {}
	var dt: float = m.get_process_delta_time()
	var q: float = m.get_meta("reel", 0.0)
	if (m.stun_t > 0.0 or m.stagger_t > 0.0) and m.art.has("stagger"):
		q += dt
		m.set_meta("reel", q)
		var i := int(q * STAG_FPS)
		var all: int = m.art.count(0, "stagger")
		return {"list": "stagger", "i": i if i < STAG_IN else STAG_IN + (i - STAG_IN) % maxi(1, all - STAG_IN)}
	if q > 0.0:
		q = minf(q, STAG_IN / STAG_FPS) - dt * 1.6
		m.set_meta("reel", maxf(0.0, q))
		if q > 0.0:
			return {"list": "stagger", "i": int(q * STAG_FPS)}
	var since: float = m.get_meta("flinch", 9.0) + dt
	if m.struck_t < 0.05 and since > GAP:
		since = 0.0
	m.set_meta("flinch", since)
	if since < 0.33 and m.art.has("hurt"):
		return {"list": "hurt", "i": int(since * 30.0)}
	return {}


## HIS PICTURES HELD, ONE GREAT MOVE AT A TIME (about 7 to 10 MB each from one side; the old one held 30 MB always): as a move begins, or he
## turns in it, those of every other move and of every other side of this one are let go of at once (baked_figure.gd _trim), not 4 s after.
static func tidy(m) -> void:
	# (his hall as his entrance has it, laid too where the entrance does not play: fought again)
	if not m.has_meta("hall_seen") and m.mgr.stands != null:
		m.set_meta("hall_seen", true)
		var C = load("res://scripts/boss_cines/warden.gd")
		if C.plays:
			load("res://scripts/act1/warden2_hall.gd").lay(m.mgr)
	var a = m.art
	if not a.lazy or not m._list in ["swing", "lockdown", "summon", "attack", "die"]:
		return
	var side: int = a.side_of(m.face.x, m.face.y, true)[0]
	var now := "%d:%s" % [side, m._list]
	if m.get_meta("held", "") == now:
		return
	m.set_meta("held", now)
	# (what stays: what he stands and walks in, and this move, begun either way)
	var any: Array = KEPT.map(func(l): return int(a._names.get(l, -1)))
	var his: Array = ([m._list] + BEGUN.get(m._list, [])).map(func(l): return int(a._names.get(l, -1)))
	for g in a._groups:
		var w: PackedStringArray = str(g).split(":")
		if int(w[1]) in any or (int(w[0]) == side and int(w[1]) in his):
			continue
		for i in a._groups[g]:
			a._used[int(i)] = 0
	a._trimmed = 0
	# (begun out of the drag: the rest of the blow asked for off the game's thread meanwhile)
	a.want(m._list, side)


const KEPT := ["idle", "walk", "take", "set", "hold"]
const BEGUN := {"swing": ["swingD"], "lockdown": ["lockD"], "attack": ["attackD"], "summon": ["summonD"], "die": ["dieD", "dieR", "dieF", "dieL"]}


## HE DRAGS HIS MAUL as he walks: a scratch left along the flags under its head (warden2_scratch.gd), made for him the first time.
static func drag(m) -> void:
	if m._list != "walk" and not m.has_meta("scratch"):
		return
	if not m.has_meta("scratch") or not is_instance_valid(m.get_meta("scratch")):
		if m.mgr.perils == null:
			return
		var n = load("res://scripts/act1/warden2_scratch.gd").new()
		n.who = m
		var floor_: Node = m.mgr.perils.get_parent()
		floor_.add_child(n)
		floor_.move_child(n, m.mgr.perils.get_index())
		m.set_meta("scratch", n)
