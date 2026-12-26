## THE LAST MOORING'S FOUR (behind the shore's switch, OFF: `--chainedshore=1`): who they are, and what they share. Sculpted by src/art/shore_mobs.ts, moved by
## src/art/shore_clips.ts, baked by tools/shore_mobs_bake.ts into assets/shorefolk/. Each fights by a script of its own beside this one, on act1.gd's running (a gait, acts, marks):
##   eel.gd (THE SAND EEL, small), gull.gd (THE WRECK GULL, small), figurehead.gd (THE FIGUREHEAD, medium), hulkback.gd (THE HULKBACK, large).
## What they throw up, tear loose and leave: shore_marks.gd. Their warnings are poses; what strikes a place on the floor has the game's own red field besides.
extends "res://scripts/act1/act1.gd"

const DIR := "res://assets/shorefolk"
const FPS := 30.0
## (a kind's own numbers, in the measure every kind's are told in: a floor lays them as strong as it is itself)
const KINDS := {
	"shore_eel": {"name": "Sand Eel", "life": 14, "dmgMin": 5, "dmgMax": 8, "speed": 3.7, "radius": 0.28, "range": 1.2, "xp": 5, "size": "small", "weight": 4},
	"shore_gull": {"name": "Wreck Gull", "life": 11, "dmgMin": 5, "dmgMax": 8, "speed": 3.3, "radius": 0.28, "range": 1.0, "xp": 5, "size": "small", "weight": 4},
	"shore_figurehead": {"name": "Figurehead", "life": 58, "dmgMin": 13, "dmgMax": 18, "speed": 1.05, "radius": 0.72, "range": 1.9, "xp": 18, "size": "medium", "weight": 1},
	"shore_hulkback": {"name": "Hulkback", "life": 250, "dmgMin": 16, "dmgMax": 22, "speed": 1.0, "radius": 1.05, "range": 3.0, "xp": 60, "size": "large", "weight": 1},
}
static var _info = null


static func is_one(kind: String) -> bool:
	return KINDS.has(kind)


static func info() -> Dictionary:
	if _info == null:
		_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	return _info


## A kind's line in a floor's own list of kinds (monsters.json `defs`).
static func def_of(kind: String) -> Dictionary:
	var D := {"kind": kind, "windup": 0.6, "cooldown": 1.5, "ranged": false, "projSpeed": 0, "keepMax": 0, "element": "phys", "aoe": 0, "minDepth": 99}
	D.merge(KINDS[kind], true)
	return D


# --- shared ---

## HOW HE IS GOING, tiles a second, smoothed over a tenth of a second or so: for those who reckon where he will be.
static var _seen := {"f": -1, "at": Vector2.ZERO, "v": Vector2.ZERO, "h": 0}
static func going(hero) -> Vector2:
	var f := Engine.get_process_frames()
	if int(_seen["f"]) == f and int(_seen["h"]) == hero.get_instance_id():
		return _seen["v"]
	var dt := maxf(1.0 / 240.0, hero.get_process_delta_time())
	var v: Vector2 = (hero.world - _seen["at"]) / dt
	if int(_seen["h"]) != hero.get_instance_id() or int(_seen["f"]) < f - 3 or v.length() > 14.0:
		v = Vector2.ZERO
	_seen = {"f": f, "at": hero.world, "v": (_seen["v"] as Vector2).lerp(v, minf(1.0, dt * 9.0)), "h": hero.get_instance_id()}
	return _seen["v"]


## Whether one of its kind may begin now, and if so it has: `most` of them at it at once, `gap` seconds between two; one counts till `over` seconds into its act.
static var _turns := {}
static func my_turn(m, most: int, gap: float, over := 99.0) -> bool:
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


## A step of `v` tiles; false if something was in its way.
func went(m, v: Vector2, r := 0.42, fly := false) -> bool:
	var was: Vector2 = m.world
	slide(m, v, r, fly)
	return v.length() < 0.0001 or m.world.distance_to(was) > v.length() * 0.33


## Its left, on the floor.
static func left_of(f: Vector2) -> Vector2:
	return Vector2(f.y, -f.x)


## (its way turned toward `way`, so many radians a second at the most)
static func turned(f: Vector2, way: Vector2, by: float) -> Vector2:
	return f.rotated(clampf(f.angle_to(way), -by, by)) if way.length() > 0.01 else f


## (the one of the four ways its pictures look that is nearest `way`)
static func one_of_four(way: Vector2) -> Vector2:
	return Vector2(signf(way.x), 0) if absf(way.x) >= absf(way.y) else Vector2(0, signf(way.y))


## (and of eight)
static func one_of_eight(way: Vector2) -> Vector2:
	return Vector2.from_angle(roundf(way.angle() / (PI / 4.0)) * PI / 4.0)


# --- its pictures ---

const Ink := preload("res://scripts/dunefolk/ink.gd")
const SANDS := [Color("#473e60"), Color("#5b5171"), Color("#6b607c"), Color("#8f848f")]

func shown(m) -> Dictionary:
	return dyed(m)


## (its sheets are numbers: its own colours; the wet sand of the shore for what takes it in the end)
static func dyed(m) -> Dictionary:
	if m._sprite.material == null or not m._sprite.material.has_meta("figure"):
		var M: ShaderMaterial = Ink.ink(DIR, m.kind)
		if not M.has_meta("shore"):
			M.set_meta("shore", true)
			M.set_shader_parameter("sand", PackedVector3Array(SANDS.map(func(c): return Vector3(c.r, c.g, c.b))))
		m._sprite.material = M
	# THE SAND TAKES THE DEAD, the small ones soon: so nobody takes them for the living
	if m.dead:
		var k: float = (m._dead_for - long_of(m, "die") - float(LIES.get(m.kind, 3.0))) / TAKEN
		if k >= 1.0:
			m._dead_for = maxf(m._dead_for, m.BODY_LIES)
			return {"hide": true}
		if k > 0.0:
			if not m._sprite.material.has_meta("mine"):
				m._sprite.material = m._sprite.material.duplicate()
				m._sprite.material.set_meta("mine", true)
			var tex = m._sprite.texture
			if tex is AtlasTexture:
				m._sprite.material.set_shader_parameter("part", Vector4(tex.region.position.x, tex.region.position.y, tex.region.size.x, tex.region.size.y))
			m._sprite.material.set_shader_parameter("sunk", k)
	return {}


## (so many seconds each lies as it fell; so many the sand needs)
const LIES := {"shore_eel": 0.5, "shore_gull": 0.9, "shore_figurehead": 4.0, "shore_hulkback": 14.0}
const TAKEN := 1.4


## (a list of its own that goes on by a clock of its own: which picture `t` seconds in)
static func at_frame(m, list: String, t: float, loop := false) -> Dictionary:
	var n: int = m.art.count(0, list)
	var i := floori(t * FPS)
	return {"list": list, "i": posmod(i, n) if loop else clampi(i, 0, n - 1)}


static func long_of(m, list: String) -> float:
	return m.art.count(0, list) / FPS


## Wet sand thrown up (`size` its reach, picture dots), wood torn off, feathers: shore_marks.gd.
func puff(m, at: Vector2, size: float) -> void:
	peril(m, "shore:puff", at, {"dur": 0.9, "a": size, "b": randf() * 100.0})


func chips(m, at: Vector2, n: int, high: float, gold := 0.0) -> void:
	peril(m, "shore:chips", at, {"dur": 3.2, "a": float(n), "b": randf() * 100.0, "c": high, "d": gold})


func feathers(m, at: Vector2, n: int, high: float) -> void:
	peril(m, "shore:feathers", at, {"dur": 2.4, "a": float(n), "b": randf() * 100.0, "c": high})


func hit_hero(m, hero, mult: float, way: Vector2, far: float, shake: float) -> void:
	if not open_to(hero):
		return
	blow(m, hero, mult)
	if way != Vector2.ZERO:
		hero.knock(way.normalized(), far)
	hero.kick(shake)


## (the game's sound `name`, one of a flock's at most every `gap` seconds)
static func voice(m, name: String, vol: float, gap := 0.12) -> void:
	m.mgr.voice(name, gap, linear_to_db(vol))


## (its end has its own sounds, in `died`)
func dies_aloud(_m) -> void:
	pass
