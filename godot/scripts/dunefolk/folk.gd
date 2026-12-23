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
## THE SLOT CANYON'S KINDS (the desert's second floor), by its own stand-ins (assets/canyon*/monsters.json, tools/godot_canyon.ts KINDS): the
## jackals, raiders and archers of the dunes, and four of its own: canyonfolk/bat.gd, vulture.gd, snake.gd, golem.gd.
const IN_CANYON := {"hound": "dune_jackal", "dagger": "dune_raider", "archer": "dune_archer", "bat": "canyon_bat", "vulture": "canyon_vulture", "leech": "canyon_snake", "qgolem": "canyon_golem"}
## THE PYRAMID'S FIVE (the desert's fourth floor): tombfolk/kinds.gd, their figures from their own sheets.
const Tomb := preload("res://scripts/tombfolk/kinds.gd")
const CANYON_DIR := "res://assets/canyonfolk"
## THE SALT FLAT'S (the desert's last floor), by its own stand-ins (tools/godot_salt_packs.ts): its own three, saltfolk/young.gd, crab.gd and
## cultist.gd; the dunes' giant; and, where its file says `place`, the pyramid's scarabs and jackal priests (tombfolk/kinds.gd salted).
const IN_SALT := {"leech": "salt_worm", "scorpion": "salt_crab", "cultist": "salt_cultist", "qgolem": "dune_giant"}
const SALT_DIR := "res://assets/saltfolk"
## (while the salt flat is laid, salt.gd: what the dunes' own throw up there is water, and the water takes their dead)
static var on_water := false
## (what of its kind is its own, not the stand-in's: its body's half across, tiles; its pace, tiles a second)
const OWN := {
	"dune_jackal": {"name": "Jackal", "radius": 0.3, "speed": 4.6, "size": "small"},
	"dune_devil": {"name": "Dust Devil", "radius": 0.3, "speed": 2.6, "size": "small"},
	"dune_grub": {"name": "Beetle Grub", "radius": 0.28, "speed": 4.2, "size": "small"},
	"dune_raider": {"name": "Raider", "radius": 0.3, "speed": 3.3, "size": "small"},
	"dune_archer": {"name": "Raider Archer", "radius": 0.3, "speed": 3.6, "size": "small"},
	"dune_giant": {"name": "Sand Giant", "radius": 0.75, "speed": 0.75, "size": "large"},
	"canyon_bat": {"name": "Brown Bat", "radius": 0.26, "speed": 5.4, "size": "small"},
	"canyon_vulture": {"name": "Dust Vulture", "radius": 0.3, "speed": 3.4, "size": "small"},
	"canyon_snake": {"name": "Sand Snake", "radius": 0.28, "speed": 2.4, "size": "small"},
	"salt_worm": {"name": "Salt Worm's Young", "radius": 0.42, "speed": 3.9, "size": "small", "element": "phys"},
	"salt_crab": {"name": "Salt Crab", "radius": 0.56, "speed": 3.5, "size": "small", "element": "phys"},
	"salt_cultist": {"name": "Worm Cultist", "radius": 0.32, "speed": 1.9, "size": "small", "element": "phys"},
	"canyon_golem": {"name": "Sandstone Golem", "radius": 0.8, "speed": 0.8, "size": "large"},
}
## (a figure's own lengths to a tile: src/art/desert_kit.ts TILE3)
const TILE3 := 39.191835884530846
const FPS := 30.0
static var _info = null


## THE OASIS TOWN'S KINDS (the desert's third floor): townfolk/deal.gd deals them out, town.gd is what they share.
const Town := preload("res://scripts/townfolk/deal.gd")


static func is_one(kind: String) -> bool:
	return OWN.has(kind) or Town.is_one(kind)


## A floor's monsters as they are laid: the town's dealt anew (`path` its file), any other's as they stand in it.
static func dealt(mgr, data: Dictionary, path: String) -> Array:
	Town.here = ON and Town.is_town(path)
	return Town.dealt(mgr, data, as_one) if Town.here else data["monsters"]


## The figures' lists as baked: {dune_jackal: {sides, lists}, ...}.
static func info() -> Dictionary:
	if _info == null:
		_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
		_info.merge(JSON.parse_string(FileAccess.get_file_as_string(CANYON_DIR + "/lists.json")))
		_info.merge(JSON.parse_string(FileAccess.get_file_as_string(Town.DIR + "/lists.json")))
		_info.merge(JSON.parse_string(FileAccess.get_file_as_string(SALT_DIR + "/lists.json")))
	return _info


## The folder its pictures are in.
static func dir_of(kind: String) -> String:
	return CANYON_DIR if kind.begins_with("canyon_") else (SALT_DIR if kind.begins_with("salt_") else (Town.DIR if Town.is_one(kind) else DIR))


## A monster of a floor's file (`path`) as this floor has it: one of the six in its stand-in's place, on the dunes only.
## (its layings lie in folders of their own: dunes, dunes_n1, dunes_n2, ...)
static func dress(m: Dictionary, path: String, defs: Dictionary) -> Dictionary:
	if not ON:
		return m
	if path.contains("/assets/pyramid_floor"):
		return as_one(m, "town_guard", defs) if m["kind"] == "boneward" else Tomb.dress(m, defs)
	if m.has("place") and path.contains("/assets/salt/"):
		return Tomb.salted(m, defs)
	var here: Dictionary = STANDS_IN if path.contains("/assets/dunes") else (IN_CANYON if path.contains("/assets/canyon") else (IN_SALT if path.contains("/assets/salt/") else {}))
	return as_one(m, here[m["kind"]], defs) if here.has(m["kind"]) else m


static func as_one(m: Dictionary, kind: String, defs: Dictionary) -> Dictionary:
	var W: Dictionary = OWN[kind] if OWN.has(kind) else Town.OWN[kind]
	if not defs.has(kind):
		var D: Dictionary = (defs[m["kind"]] as Dictionary).duplicate(true)
		D["kind"] = kind
		for k in ["name", "radius", "speed", "size"]:
			D[k] = W[k]
		# (its blows its own, not its stand-in's fire)
		if W.has("element"):
			D["element"] = W["element"]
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
const Waiting := preload("res://scripts/dunefolk/waiting.gd")

func shown(m) -> Dictionary:
	return dyed(m, a1)


static func dyed(m, a1) -> Dictionary:
	if a1 is Dictionary and a1.has("taken"):
		return {"hide": true} if float(a1["taken"]) >= 1.0 else {}
	# (coming up through the sand, cut off at it: that cut is kept till it is up)
	if not (m.held_in and m._sprite.material != null and m._sprite.material.has_meta("cut")):
		m._sprite.material = Ink.ink(dir_of(m.kind), m.kind)
	# (sitting, lying, at his blade, before he has noticed the hero: waiting.gd)
	if a1 is Dictionary and a1.has("wait") and not m.dead:
		return Waiting.shown(m, a1)
	return {}


## THE SAND TAKES THE DEAD: a second after one has fallen it runs up over him and he is gone in a second and a half, a low mound left that
## the wind carries off (dune_marks.gd dune:sink). So the dead are never taken for the living, and there is less to draw.
const LIES := 1.0
func died(m) -> void:
	laid(m, a1, LIES, 15.0)


## `lies` seconds as he fell, and then the sand; `wide` the mound, picture pixels half across.
static func laid(m, a1: Dictionary, lies: float, wide: float) -> void:
	if on_water:
		wide = 0.0
	a1["taken"] = 0.0
	var falls: float = m.art.length("die") + lies
	m.mgr.perils.list.append({"kind": "a1", "a1": "dune:sink", "x": m.world.x, "y": m.world.y, "fx": m.face.x, "fy": m.face.y, "t": 0.0, "hit": falls, "dur": falls + 4.4 + wide * 0.012, "dmg": 0.0,
		"done": 0, "a": wide, "b": randf() * 100.0, "c": 0.0, "d": 0.0, "hand": 1, "src": m, "by": m.blow(), "fig": m.art, "sprite": m._sprite, "body": m})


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
	if on_water:
		load("res://scripts/saltfolk/kin.gd").wet(m, "splash", at, size)
		return
	peril(m, "dune:puff", at, {"dur": 0.9, "a": size, "b": randf() * 100.0})


## (on the salt flat: never two blows of one pack's on him within PACK_APART seconds: the second does him nothing)
const PACK_APART := 0.4
static var _fell := {}
static func fair(m) -> bool:
	var key := "%d:%d" % [m.mgr.get_instance_id(), m.pack_id]
	var now := float(m.mgr.perils._clock)
	var last: Array = _fell.get(key, [-9.0, 0])
	if now >= float(last[0]) and now - float(last[0]) < PACK_APART and int(last[1]) != m.get_instance_id():
		return false
	_fell[key] = [now, m.get_instance_id()]
	return true


func hit_hero(m, hero, a: Dictionary, way: Vector2, far: float, shake: float) -> void:
	if not open_to(hero) or (on_water and not fair(m)):
		return
	blow(m, hero, float(a["dmg"]))
	if way != Vector2.ZERO:
		hero.knock(way.normalized(), far)
	hero.kick(shake)
