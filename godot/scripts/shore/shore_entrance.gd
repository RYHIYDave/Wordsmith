## HIS ENTRANCE ON HIS SHORE (ship_shore.gd, off), for boss_cine.gd: HE LIES BOUND TO THE ANCHOR, on his back in the wet sand, his feet to it, both his wrists held up by the one chain to its
## ring; it stands to its arms in the sand. The hero comes in; his head comes up; he sits, he stands; he takes the chain in both fists and leans back with all he weighs: three heaves; and it comes,
## slowly, sand and water running off it, up over his shoulder. "FREE..." That is his weapon now (anchor_fight.gd, whose pictures and whose clock these are; shore_fight.gd draws the anchor).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Base := preload("res://scripts/boss_cines/chained.gd")
const Times := preload("res://scripts/chained_entrance_times.gd")
const Shore := preload("res://scripts/shore/ship_shore.gd")
## (where the anchor stands, where he lies by it, and where the hero is as it begins)
const ANCHOR := Vector2(41.0, 40.0)
const LIES := Vector2(38.1, 42.9)
const HERO := Vector2(45.6, 36.6)
const RISES := 1.9
const TEARS := 3.6
const SAY := RISES + 2.98
const OVER := SAY + Times.VOICE + 0.25

static var ENTRANCE := {
	"wait": {"at": "work_at", "clip": "bound", "min_lead": 1.7, "sound": "f3_chains", "db": -9.0, "near": 6.0, "far": 13.0},
	"long": OVER + 0.1,
	"breath": 1.4,
	"no_ring": true,
	"hero_out": true,
	"zoom": 1.5, "toward": 1.1, "up": 80.0, "ease": 10.0,
	"line_beside": 16.0,
	"cam": "eye",
	"both": {"from": SAY - 0.2, "to": SAY + 0.4},
	"light": {"r": 104.0, "a": 1.0, "up": 44.0, "pool": "#ff7a4a", "pool_a": 0.22, "pool_r": 52.0, "pool_from": -10.0, "pool_in": 0.2},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "rise"},
		{"t": 0.02, "do": "sound", "name": "fire", "db": -8.0},
		{"t": 0.15, "do": "sound", "name": "chained_breath", "db": 0.0},
		{"t": 0.75, "do": "sound", "name": "f3_chains", "db": -11.0},
		{"t": RISES, "do": "clip", "clip": "tear"},
		{"t": RISES + 0.16, "do": "own", "fn": "heave", "k": 0},
		{"t": RISES + 0.64, "do": "own", "fn": "heave", "k": 1},
		{"t": RISES + 1.19, "do": "own", "fn": "heave", "k": 2},
		{"t": RISES + 1.33, "do": "own", "fn": "comes"},
		{"t": RISES + 2.83, "do": "own", "fn": "caught"},
		{"t": RISES + 2.88, "do": "own", "fn": "home"},
		{"t": SAY - 0.15, "do": "shot", "kind": "both", "zoom": "fit", "most": 1.6, "secs": 0.4},
		{"t": SAY, "do": "own", "fn": "his_line", "secs": Times.VOICE, "says": true},
		{"t": RISES + TEARS - 0.02, "do": "idle"},
		{"t": OVER - 0.9, "do": "name", "secs": 3.4},
		{"t": OVER - 0.5, "do": "shot", "kind": "both", "zoom": 1.0, "secs": 0.6},
		{"t": OVER, "do": "own", "fn": "his_own"},
	],
}


## (the gate of the whole way, src/art/shore_rooms.ts POSTS; its middle)
const GATE := Vector2(52.7, 34.6)
const BACK := 0.95
const EASE := 0.4
## First a look back at the chain that has just come tight across the way in; then over to him and the anchor, both in the picture till it is on his shoulder.
static func eye(c, _V: Vector2) -> Dictionary:
	if not is_instance_valid(c.m) or not is_instance_valid(c.hero) or c.t > SAY - 0.15:
		return {}
	if not c.has_meta("eye_from"):
		c.set_meta("eye_from", c.t)
	var u: float = c.t - float(c.get_meta("eye_from"))
	var two := (LIES * 0.55 + ANCHOR * 0.45) as Vector2
	var him: Vector2 = Iso.to_screen(two.x, two.y) - Vector2(0, 96)
	if Shore.files() != "mooring":
		return {"at": him, "zoom": 1.45}
	var gate: Vector2 = c.hero.position.lerp(Iso.to_screen(GATE.x, GATE.y), 0.72) + Vector2(0, -20)
	var k := smoothstep(0.0, 1.0, clampf((u - BACK) / EASE, 0.0, 1.0))
	return {"at": gate.lerp(him, k), "zoom": lerpf(1.35, 1.45, k)}


static func own_figure() -> bool:
	return true


static func his_line(c, b) -> void:
	Base.his_line(c, b)


static func heave(c, b) -> void:
	c.m.h2._haul(c.m, int(b["k"]))
	c.hero.kick(1.2 + 0.9 * int(b["k"]))


static func comes(c, _b) -> void:
	c.m.h2._sound(c.m, "an_torn")
	c.hero.kick(5.0)


static func caught(c, _b) -> void:
	c.m.h2._sound(c.m, "an_caught")


static func home(c, _b) -> void:
	c.m.h2._sound(c.m, "cf_roar")
	c.hero.kick(5.0)


static func his_own(c, _b) -> void:
	for n in c.m.get_children():
		if n is Found:
			n.over()


static func work_at(m) -> Dictionary:
	if m.mgr == null or m.mgr.main == null or not Shore.on() or not (m.mgr.main.prison_anew is Shore) or m.h2 == null or not m.h2.has_method("iron"):
		return {}
	m.h2.lay(m)
	if m.h2.fx == null:
		return {}
	var f := Found.new()
	f.m = m
	m.add_child(f)
	return {"at": LIES, "face": ANCHOR - LIES, "view": "side", "hero": HERO}


## WHILE HIS SCENE HAS HIM the anchor goes by his pictures' own clock, as it does in his fight (anchor_fight.gd _rises); cut short, it is on his shoulder.
class Found extends Node:
	var m
	func _init() -> void:
		process_priority = 80000
	func _process(_dt: float) -> void:
		if not is_instance_valid(m) or m.h2 == null or m.h2.fx == null or not is_instance_valid(m.h2.fx):
			queue_free()
			return
		var h = m.h2
		if m.dead or m.cine == null or not is_instance_valid(m.cine):
			over()
			return
		h.fx.early = true
		h.out_at = ANCHOR
		var t: float = m._anim_t if m._list == "tear" else (float(h.TEARS["long"]) if m._list == "idle" else 0.0)
		if t > float(h.TEARS["home"]) + 0.07:
			h.out_at = Vector2.INF
		if t >= float(h.TEARS["up"]) and h.fell < 0.0:
			h.fell = h._clock
			h.post = ANCHOR
		h.act = {"i": 5, "id": "tear", "t": t, "rate": 1.0, "hit": false, "s": 1.0, "a": 0.0, "clip": m._list, "at": m.world, "seen": true, "told": true}

	func over() -> void:
		if is_instance_valid(m) and m.h2 != null:
			var h = m.h2
			if h.act != null and str(h.act["id"]) == "tear":
				h.act = null
			h.out_at = Vector2.INF
			if h.fell < 0.0:
				h.fell = h._clock
				h.post = ANCHOR
			if h.fx != null and is_instance_valid(h.fx):
				h.fx.early = false
		queue_free()
