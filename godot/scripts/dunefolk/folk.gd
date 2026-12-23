## THE OPEN DUNES' SIX (the desert's first floor), behind the desert's switch, OFF (`--desert=1`): who they are, and what they share.
## Painted by src/art/desert_*.ts, baked by tools/godot_bake_desert.ts into assets/dunefolk/. Each fights by a script of its own beside
## this one, on act1.gd's running (a gait, acts, marks): jackal.gd, devil.gd, grub.gd, raider.gd, archer.gd, giant.gd.
##   THE NAMES: the dunes' packs (assets/dunes/monsters.json, desert.gd) are laid with stand-ins of other floors' kinds, named for these six.
##     `dress` gives each its own kind and pictures as the floor is loaded, and nothing on the dunes' side changes for it. Only that floor's
##     file: the same kinds on their own floors are left alone.
extends "res://scripts/act1/act1.gd"

static var ON := false
const DIR := "res://assets/dunefolk"
## (the stand-in's kind on the dunes: which of the six it is)
const STANDS_IN := {"hound": "dune_jackal", "devil": "dune_devil", "rubbling": "dune_grub", "dagger": "dune_raider", "archer": "dune_archer", "qgolem": "dune_giant"}
## (what of its kind is its own, not the stand-in's: its body's half across, tiles; its pace, tiles a second)
const OWN := {
	"dune_jackal": {"name": "Jackal", "radius": 0.3, "speed": 4.6, "size": "small"},
	"dune_devil": {"name": "Dust Devil", "radius": 0.3, "speed": 2.6, "size": "small"},
	"dune_grub": {"name": "Beetle Grub", "radius": 0.28, "speed": 2.9, "size": "small"},
	"dune_raider": {"name": "Raider", "radius": 0.3, "speed": 3.3, "size": "small"},
	"dune_archer": {"name": "Raider Archer", "radius": 0.3, "speed": 3.6, "size": "small"},
	"dune_giant": {"name": "Sand Giant", "radius": 0.75, "speed": 0.75, "size": "large"},
}
## (a figure's own lengths to a tile: src/art/desert_kit.ts TILE3)
const TILE3 := 39.191835884530846
const FPS := 30.0
static var _info = null


static func is_one(kind: String) -> bool:
	return OWN.has(kind)


## The figures' lists as baked: {dune_jackal: {sides, lists}, ...}.
static func info() -> Dictionary:
	if _info == null:
		_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	return _info


## A monster of a floor's file (`path`) as this floor has it: one of the six in its stand-in's place, on the dunes only.
## (its layings lie in folders of their own: dunes, dunes_n1, dunes_n2, ...)
static func dress(m: Dictionary, path: String, defs: Dictionary) -> Dictionary:
	if not ON or not path.contains("/assets/dunes") or not STANDS_IN.has(m["kind"]):
		return m
	return as_one(m, STANDS_IN[m["kind"]], defs)


static func as_one(m: Dictionary, kind: String, defs: Dictionary) -> Dictionary:
	var W: Dictionary = OWN[kind]
	if not defs.has(kind):
		var D: Dictionary = (defs[m["kind"]] as Dictionary).duplicate(true)
		D["kind"] = kind
		for k in ["name", "radius", "speed", "size"]:
			D[k] = W[k]
		defs[kind] = D
	var o := m.duplicate(true)
	o["kind"] = kind
	o["figure"] = kind
	o["r"] = W["radius"]
	# (a pack's quick ones, Swift's and the elites', as much quicker than their fellows as the stand-ins were)
	o["speed"] = W["speed"]
	o["a1"] = null
	return o


# --- shared ---

## HOW HE IS GOING, tiles a second, smoothed over a tenth of a second or so: for those who reckon where he will be.
static var _seen := {"f": -1, "at": Vector2.ZERO, "v": Vector2.ZERO, "h": 0}
static func going(hero) -> Vector2:
	var f := Engine.get_process_frames()
	if int(_seen["f"]) == f and int(_seen["h"]) == hero.get_instance_id():
		return _seen["v"]
	var dt := maxf(1.0 / 240.0, hero.get_process_delta_time())
	var v: Vector2 = (hero.world - _seen["at"]) / dt
	# (set down somewhere else, not gone there)
	if int(_seen["h"]) != hero.get_instance_id() or int(_seen["f"]) < f - 3 or v.length() > 14.0:
		v = Vector2.ZERO
	_seen = {"f": f, "at": hero.world, "v": (_seen["v"] as Vector2).lerp(v, minf(1.0, dt * 9.0)), "h": hero.get_instance_id()}
	return _seen["v"]


## Whether one of its kind may begin now, and if so it has: `most` of them at it at once in the fight, `gap` seconds between two. One
## counts as at it till `over` seconds into its act (its blow fallen, it only stands there); left out, till it is done.
static var _turns := {}
static func my_turn(m, most: int, gap: float, over := 99.0) -> bool:
	# (the fight's own clock, perils.gd's: it stops when the game does)
	var now := float(m.mgr.perils._clock)
	var key := "%d:%s" % [m.mgr.get_instance_id(), m.kind]
	var next := float(_turns.get(key, -99.0))
	if now < next and next - now <= gap + 0.01:
		return false
	var at_it := 0
	for o in m.mgr.list:
		if is_instance_valid(o) and not o.dead and o.kind == m.kind and o.state == "act" and o.h2.act != null and float(o.h2.act["t"]) < over:
			at_it += 1
	if at_it >= most:
		return false
	_turns[key] = now + gap
	return true


## How many other kinds are on him now: awake, and near enough to be in it.
static func others_on(m, hero) -> int:
	var n := {}
	for o in m.mgr.list:
		if is_instance_valid(o) and not o.dead and o.kind != m.kind and o.state != "sleep" and o.world.distance_to(hero.world) < 7.5:
			n[o.kind] = true
	return n.size()


# --- its pictures ---

const Ink := preload("res://scripts/dunefolk/ink.gd")

func shown(m) -> Dictionary:
	if a1 is Dictionary and a1.has("taken"):
		return {"hide": true} if float(a1["taken"]) >= 1.0 else {}
	m._sprite.material = Ink.ink(DIR, m.kind)
	return {}


## THE SAND TAKES THE DEAD: a second after one has fallen it runs up over him and he is gone in a second and a half, a low mound left that
## the wind carries off (dune_marks.gd dune:sink). So the dead are never taken for the living, and there is less to draw.
const LIES := 1.0
func died(m) -> void:
	a1["taken"] = 0.0
	peril(m, "dune:sink", m.world, {"sprite": m._sprite, "body": m, "hit": m.art.length("die") + LIES, "a": 15.0, "dur": m.art.length("die") + LIES + 4.4, "b": randf() * 100.0})


## How far a list's carry has brought it by frame `f`: `P` [[frame, its own lengths], ...], straight between.
static func along(P: Array, f: float) -> float:
	for i in range(1, P.size()):
		if f <= float(P[i][0]):
			return lerpf(P[i - 1][1], P[i][1], clampf((f - float(P[i - 1][0])) / (float(P[i][0]) - float(P[i - 1][0])), 0.0, 1.0))
	return P[-1][1]


## A step of `v` tiles; false if something was in its way (the step less than a third made).
func went(m, v: Vector2, r := 0.42, fly := false) -> bool:
	var was: Vector2 = m.world
	slide(m, v, r, fly)
	return v.length() < 0.0001 or m.world.distance_to(was) > v.length() * 0.33


## Gone `sp * dt` the way `way`, its legs played as fast as it goes (its list painted for `pace`): seen, and awake.
func gone_by(m, way: Vector2, sp: float, dt: float, pace: float, list := "walk", turn := true) -> bool:
	if mode != list:
		_to(list)
	m.state = "chase"
	if turn and way != Vector2.ZERO:
		m.face = way
	gt += dt * sp / pace
	return went(m, way * sp * dt)


## (a list of its own, "run", beside the gait's: act1.gd _show knows only its walk)
func _show(m) -> void:
	if m.state != "act" and mode in ["run", "back"] and not (m.art.has("reel") and _struck < m.art.length("reel")):
		m._set_list(mode)
		var n: float = m.art.length(mode)
		m._anim_t = fmod(gt, n) if mode == "run" else minf(gt, n - 0.001)
		return
	super._show(m)


## Its left, on the floor, as it is painted (truly turned, so always its own left).
static func left_of(f: Vector2) -> Vector2:
	return Vector2(f.y, -f.x)


## Sand thrown up where something lands or bursts (dune_marks.gd): `size` its reach, picture pixels.
func puff(m, at: Vector2, size: float) -> void:
	peril(m, "dune:puff", at, {"dur": 0.9, "a": size, "b": randf() * 100.0})


func hit_hero(m, hero, a: Dictionary, way: Vector2, far: float, shake: float) -> void:
	if not open_to(hero):
		return
	blow(m, hero, float(a["dmg"]))
	if way != Vector2.ZERO:
		hero.knock(way.normalized(), far)
	hero.kick(shake)
