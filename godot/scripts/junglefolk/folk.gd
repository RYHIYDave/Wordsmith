## THE BROKEN TUSK'S FOUR (behind the trolls' jungle's switch, OFF: `--chiefjungle=1`): who they are, and what they share. Sculpted by src/art/troll_way_beasts.ts, moved by
## src/art/troll_way_clips.ts, baked by tools/troll_way_beasts_bake.ts into assets/junglefolk/ (numbers, one byte a dot; one list of colours for all of them, so a crowd is one draw).
##   finback.gd (THE FINBACK, small): one of a crowd (rabble.gd): in the high grass one sees its sail alone.
##   monkey.gd (THE THIEF, small): on a stone head it laughs and points; he is near, and it leaps down, throws from the ground, scampers; one hop, and it is out of breath.
##   hunter.gd (THE TROLL HUNTER, medium): the long stab, the net.
##   turtle.gd (THE OLD TURTLE, large): a stone in the river, till it stands up; the beak, the spin.
## What they throw, and what flies about: jungle_marks.gd. Where they stand on the way and which crowds come: way_folk.gd.
extends "res://scripts/act1/act1.gd"

const DIR := "res://assets/junglefolk"
const FPS := 30.0
## (a kind's own numbers, in the measure every kind's are told in: a floor lays them as strong as it is itself)
const KINDS := {
	"jungle_finback": {"name": "Finback", "life": 9, "dmgMin": 5, "dmgMax": 8, "speed": 3.6, "radius": 0.3, "range": 1.3, "xp": 5, "size": "small", "weight": 4, "windup": 0.7, "cooldown": 1.7},
	"jungle_monkey": {"name": "Thief Monkey", "life": 13, "dmgMin": 5, "dmgMax": 8, "speed": 4.2, "radius": 0.3, "range": 8.0, "xp": 7, "size": "small", "weight": 3},
	"jungle_hunter": {"name": "Troll Hunter", "life": 165, "dmgMin": 13, "dmgMax": 18, "speed": 1.55, "radius": 0.5, "range": 2.8, "xp": 30, "size": "medium", "weight": 1},
	"jungle_turtle": {"name": "Old Turtle", "life": 800, "dmgMin": 16, "dmgMax": 22, "speed": 0.62, "radius": 1.2, "range": 3.2, "xp": 70, "size": "large", "weight": 1},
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


## How high its head is over its foot, game pixels, for the bar over it (monster.gd _head): the thief's as it sits, the hunter's upright (his spear goes on past it), the crown of the tree the old
## turtle carries. The finback's goes with its sail: finback.gd.
const TOPS := {"jungle_monkey": 27.0, "jungle_hunter": 47.0, "jungle_turtle": 80.0}


func top(m) -> float:
	return TOPS.get(m.kind, 30.0)


## Its pictures.
static func figure(kind: String):
	var F = load("res://scripts/baked_figure.gd").new(DIR, kind, info(), false, true)
	F.set_meta("own_ink", ink())
	return F


# --- their colours ---

## THE JUNGLE'S CENTIPEDES ARE BLACK AND ORANGE (the owner, 26 Dec 2026: “The centipedes need a color change”; his pick of three): a black-green shell, orange legs, an orange-red head: the violet one's pictures,
## read through a second list of colours (centipede_inks.json; ink.gd other). In every other level it stays violet. `fig`: its figure, just made, none of its pictures asked for yet (horde.gd _art).
static func in_jungle(fig) -> void:
	fig.inks = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/centipede_inks.json"))["colours"]
	fig.inks_name = "jungle"
	# (one made with its sheets in hand already: monsters.gd call_up)
	for i in fig.sheets.size():
		if fig.sheets[i] != null:
			fig.sheets[i] = fig._own(fig.sheets[i])


const Ink := preload("res://scripts/dunefolk/ink.gd")
## (what takes the dead in the end: moss and leaf, not sand)
const MOSS := [Color("#1a3a34"), Color("#2c5a38"), Color("#4a7c3a"), Color("#86a844")]
## (so many seconds each lies as it fell; so many the moss needs)
const LIES := {"jungle_monkey": 0.7, "jungle_hunter": 2.4, "jungle_turtle": 1e9}
const TAKEN := 1.0


static func ink() -> ShaderMaterial:
	var M: ShaderMaterial = Ink.ink(DIR, "jungle", "jungle-pal")
	if not M.has_meta("jungle"):
		M.set_meta("jungle", true)
		# (ink.gd hands one shader's own sand to all; ours is moss)
		M.set_shader_parameter("sand", PackedVector3Array(MOSS.map(func(c): return Vector3(c.r, c.g, c.b))))
	return M


func shown(m) -> Dictionary:
	return dyed(m)


static func dyed(m) -> Dictionary:
	if m._sprite.material == null or not m._sprite.material.has_meta("figure"):
		m._sprite.material = ink()
	if m.dead:
		var k: float = (m._dead_for - long_of(m, "die") - float(LIES.get(m.kind, 2.0))) / TAKEN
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


## (a list of its own that goes on by a clock of its own: which picture `t` seconds in)
static func at_frame(m, list: String, t: float, loop := false) -> Dictionary:
	var n: int = m.art.count(0, list)
	var i := floori(t * FPS)
	return {"list": list, "i": posmod(i, n) if loop else clampi(i, 0, n - 1)}


static func long_of(m, list: String) -> float:
	return m.art.count(0, list) / FPS


## The side its pictures look (0 front, 1 back, 2 and 3 the same turned left).
static func side_of(m) -> int:
	return int(m.art.side_of(m.face.x, m.face.y)[0])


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
		if is_instance_valid(o) and not o.dead and o.kind == m.kind and o.state == "act" and o.h2 != null and o.h2.act != null and float(o.h2.act["t"]) < over:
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


static func turned(f: Vector2, way: Vector2, by: float) -> Vector2:
	return f.rotated(clampf(f.angle_to(way), -by, by)) if way.length() > 0.01 else f


## The way itself (jungle/troll_way.gd), where the place is laid; null elsewhere.
static func the_way(mgr):
	var c = mgr.main.prison_anew if mgr != null and mgr.main != null else null
	return c.way if c != null and is_instance_valid(c) and c.get("way") != null and is_instance_valid(c.way) else null


## (its sounds: the game's sound `name`, one of a kind's at most every `gap` seconds; softer the further off)
static func voice(m, name: String, vol: float, gap := 0.12) -> void:
	var far: float = m.world.distance_to(m.mgr.hero.world) if m.mgr.hero != null else 0.0
	m.mgr.voice(name, gap, linear_to_db(maxf(0.02, vol * clampf(1.25 - far * 0.055, 0.25, 1.0))))


## (its end has its own sounds, in `died`)
func dies_aloud(_m) -> void:
	pass


## Leaves, water, stone thrown up: jungle_marks.gd.
func leaves(m, at: Vector2, n: int, size := 40.0) -> void:
	peril(m, "jungle:leaves", at, {"dur": 0.9, "a": float(n), "b": randf() * 100.0, "c": size})


func splash(m, at: Vector2, n: int, size := 40.0) -> void:
	peril(m, "jungle:splash", at, {"dur": 0.8, "a": float(n), "b": randf() * 100.0, "c": size})


func stones(m, at: Vector2, n: int, high := 40.0) -> void:
	peril(m, "jungle:stones", at, {"dur": 2.2, "a": float(n), "b": randf() * 100.0, "c": high})


func hit_hero(m, hero, mult: float, way: Vector2, far: float, shake: float) -> bool:
	if not open_to(hero):
		return false
	blow(m, hero, mult)
	if way != Vector2.ZERO and far > 0.0:
		hero.knock(way.normalized(), far)
	hero.kick(shake)
	return true
