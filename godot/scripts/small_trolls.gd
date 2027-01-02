## THE TROLLS AND THE CULT'S TWO ANEW (floors 1 to 10): the troll brute, the red troll (a lair's guardian), the Troll Bannerman, the fire pot thrower
## and the Chanter painted again (src/art/troll_*.ts; baked by tools/godot_bake_trolls.ts into assets/small_trolls). Behind SMALL_TROLLS_ANEW
## (`--smalltrolls=1`), OFF; with it off nothing here is reached. (As the palace's: palace_small.gd.)
##   What they ARE is untouched: life, pace, reach, harm, sounds, their blows' moments. A figure here has every list the old one has, as long
##   as it was, and keeps the old one's NAME. The trolls are painted from eight true sides, the two of the cult from four.
##   NEW TO SEE: `doze`, not yet woken (sat on the floor); `wake`, its first third of a second awake; `fly`, for one struck down as it is thrown, and
##   for one in three of the rest; held by a great blow, bent under it (the trolls' `held`, the others' `reel`); the pot in the air and its shards.
##   DEALT OUT, by its own number: which of three lists of colours. THE FALLEN: come to rest, a tone darker and colder, then two.
extends RefCounted

static var SMALL_TROLLS_ANEW: bool = preload("res://scripts/late_flags.gd").of("small_trolls", "SMALL_TROLLS_ANEW", false)
const OnGround := preload("res://scripts/on_ground.gd")
const Ink := preload("res://scripts/dunefolk/ink.gd")
const DIR := "res://assets/small_trolls"
## (the game's figure -> whom it is painted as; more than one: dealt out)
const WHO := {"brute": "brute", "brute4": "brute", "brute4k": "brute", "guardian": "guard", "guardian4": "guard", "chieftain": "chief", "chief4": "chief", "chief4k": "chief", "firepot": "firepot", "chanter": "chanter"}
const KINDS := ["brute", "chieftain", "firepot", "chanter"]
## (how high its head is, game pixels over the floor: where its bar and its name stand)
const TOPS := {"brute": 41.0, "guard": 57.0, "chief": 56.0, "firepot": 42.0, "chanter": 34.0}
## (how far before the Bannerman his club comes down, tiles: art/troll_moves.ts BANNER)
const CLUB_LANDS := 1.9
const LAIN := [0.2, 0.7]
const WAKES := 13.0 / 30.0
static var _info = null


## A lasting number of its own (0 to n - 1).
static func lot(m, n: int, salt := 0) -> int:
	return absi(hash(int(m.id) * 7919 + salt * 104729)) % n


static func info() -> Dictionary:
	if _info == null:
		_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	return _info


## One just made (monster.gd setup): its pictures the new ones.
static func dress(m) -> void:
	if m.art == null or m.mgr == null or m.art.has_meta("trolls") or not str(m.kind) in KINDS or preload("res://scripts/hold_list.gd").held(str(m.kind)) or not WHO.has(str(m.art.name)):
		return
	var key: String = "troll_" + str(WHO[str(m.art.name)])
	if not m.mgr._figures.has(key):
		var fig = m.art.get_script().new(DIR, key, info(), false, true)
		fig.name = m.art.name
		fig.set_meta("trolls", key)
		m.mgr._figures[key] = fig
	m.art = m.mgr._figures[key]
	m.trolls = {"key": key, "c": lot(m, int(info()[key]["colours"]), 2), "slept": m.state == "sleep", "woke": -1.0, "thrown": 0.0, "die": ""}


## What is shown of it now, in place of the list its rules set (`own`: what those of its own say already).
static func shown(m, own: Dictionary) -> Dictionary:
	if not m.art.has_meta("trolls"):
		m._sprite.material = null
		return own
	var d: Dictionary = m.trolls
	var colours := "%s-c%d" % [d["key"], d["c"]]
	var t: float = m._anim_t
	var out := own
	if m.dead:
		if d["die"] == "":
			d["die"] = "fly" if m.art.has("fly") and (float(d["thrown"]) > 0.0 or lot(m, 3, 9) == 0) else "die"
		if m._list == "die":
			out = {"list": d["die"], "i": int(t * m.art.fps(d["die"]))}
			var lain: float = t - m.art.length(d["die"])
			colours += "-d2" if lain > LAIN[1] else ("-d1" if lain > LAIN[0] else "")
	else:
		# (struck down within a moment of being thrown is struck down thrown)
		d["thrown"] = 0.4 if not m.thrown.is_empty() else maxf(0.0, float(d["thrown"]) - m.get_process_delta_time())
		if own.is_empty() and m.frozen_t <= 0.0:
			out = _alive(m, d, t)
	ink(m._sprite, colours)
	return out


static func _alive(m, d: Dictionary, t: float) -> Dictionary:
	var art = m.art
	if m.stun_t > 0.0 or m.stagger_t > 0.0 or not m.thrown.is_empty():
		return {"list": "held" if art.has("held") else "reel", "i": 2 if not m.thrown.is_empty() else 5}
	if m.state == "sleep":
		d["slept"] = true
		return {"list": "doze", "i": int(t * art.fps("doze")) % art.count(0, "doze")}
	if d["slept"]:
		d["slept"] = false
		d["woke"] = 0.0
	if float(d["woke"]) >= 0.0:
		var since: float = d["woke"]
		d["woke"] = since + m.get_process_delta_time()
		if since >= WAKES or not m._list in ["idle", "walk"]:
			d["woke"] = -1.0
		else:
			return {"list": "wake", "i": int(since * 30.0)}
	return {}


## Its list of colours on its sprite. (One tinted by a word, or cut off by a block before it, has a copy of its own: put right here.)
static func ink(S: Sprite2D, colours: String) -> void:
	var M = S.material
	if M == null or not M.has_meta("figure") or M.get_meta("figure") != colours:
		S.material = Ink.ink(DIR, colours)
	elif M.has_meta("cut"):
		M.set_shader_parameter("tint", Color(0, 0, 0, 0))
	elif M != Ink.ink(DIR, colours):
		S.material = Ink.ink(DIR, colours)


# --------------------------------------------------------------------------------------------------- THE POT IN THE AIR, WHAT IS LEFT OF IT, THE FIRE; AND THE PAVING THAT GIVES (act1/marks.gd, perils.gd)
const LOOSE := Vector2(96, 72)
const FIRE := Vector2(160, 136)
const FIRE_AT := Vector2(80, 88)
const SLAM := Vector2(208, 124)
const SLAM_FOOT := Vector2(104, 66)
## (art/troll_slam.ts SLAM_AT: when each of its pictures begins)
const SLAM_AT := [0.0, 0.034, 0.067, 0.1, 0.15, 0.2, 0.27, 0.36, 0.5]
static var _loose: Texture2D = null
static var _sheets := {}


## The pot `p` in flight at `w` (tiles, and how high): turning over, its fuse streaming behind it (flying to the left, turned over).
static func pot_flies(P, p: Dictionary, w: Vector3, spin: float) -> void:
	var left := float(p["fx"]) - float(p["fy"]) < 0.0
	_put(P, p, "fx_tpot", posmod(floori(float(p["t"]) * 8.0 * spin), 8), Vector2(w.x, w.y), 0.0, w.z, left)


## Down: the fire, and its shards lying in it.
static func pot_lies(P, p: Dictionary, since: float, k: float) -> void:
	var s = p.get("fx_tpot")
	if s != null and is_instance_valid(s):
		s.visible = false
	fire(P, p, Vector2(p["x"], p["y"]), since, k)
	_put(P, p, "fx_tshard", 8 + mini(6, floori(since * 24.0)), Vector2(p["x"], p["y"]), 0.03, 0.0, false)
	if p.has("fx_tshard"):
		p["fx_tshard"].modulate.a = clampf(k, 0.0, 1.0)


## A FLOOR ON FIRE, 1.4 tiles round `at`, for any mark `p` of perils.gd's (called each frame: marks.gd stands; its pictures go with the mark): a burst of torn fire, then burning, low
## in the middle and higher round its edge, and dying down. `since` it burst, seconds; `k` how much is left: over 1 it burns whole, from 1 to 0 it dies.
static func fire(P, p: Dictionary, at: Vector2, since: float, k: float) -> void:
	var i := floori(since * 22.0)
	if i >= 9:
		i = (9 if k > 1.0 else 17) + posmod(floori(since * 12.0), 8)
	for row in 2:
		var f = _put(P, p, ["fx_tfire0", "fx_tfire1"][row], 0, at, [-1.3, 0.9][row], 0.0, false)
		if f != null:
			_strip(f, "fire", "fire", FIRE, FIRE_AT, i, row)
			# (its flames stand on ground, never in a wall: on_ground.gd)
			OnGround.cut(f, P.map, 26.0)
			f.visible = k > 0.35


static func _strip(f: Sprite2D, file: String, pal: String, size: Vector2, foot: Vector2, i: int, row: int) -> void:
	if not _sheets.has(file):
		_sheets[file] = load("%s/%s.png" % [DIR, file])
	f.texture = _sheets[file]
	if f.material == null:
		f.material = Ink.ink(DIR, pal)
	f.region_rect = Rect2(i * size.x, row * size.y, size.x, size.y)
	f.offset += Vector2(48.0, 44.0) - foot


## WHERE A GREAT CLUB LANDS (tiles): the ground gives: slabs of paving tip up toward the blow and drop back, two cracks go off along the joints; or, where it is no paving, clods of it; a
## torn skirt of dust runs out; it lies a second and fades. `stone`: which floor's ("f1" to "f10", "city"); none said, this one's. `paved`: slabs or clods; none said, by the floor.
## (The trolls' only while the switch is on, `gives`; whoever else calls it has it at once.)
const PAVED := ["f1", "f1n", "f2", "f3", "f3n", "f3d", "f4", "f4n", "f5t", "f6", "city"]
static func slam(P, at: Vector2, stone := "", paved = null) -> void:
	var s: String = stone if stone != "" else stone_here(P, at)
	var slabs: bool = s in PAVED if paved == null else bool(paved)
	P.list.append({"kind": "ring", "x": at.x, "y": at.y, "r": 0.0, "t": 0.0, "slab": s, "lay": absi(hash(at)) % 2 + (0 if slabs else 2)})


## This floor's ground, by its number; floor 5 is the mine's earth, and paved in the temple's rooms beyond its door.
static func stone_here(P, at := Vector2.ZERO) -> String:
	var M = P.hero.get_tree().current_scene if P.hero != null else null
	var n: int = M.depth_of(str(M.place)) if M != null else 3
	if n == 5:
		for r in M.map.rooms:
			if (r.get("temple") or r.get("kind") == "boss") and Rect2(r["x"], r["y"], r["w"], r["h"]).grow(1.0).has_point(at):
				return "f5t"
	if n in [1, 3, 4] and M != null and M.prison_anew != null:
		# (painted anew, its paving is another colour)
		# (floor 3 is brown in the furnace's light and violet out of it)
		if n == 3 and M.prison_anew.has_method("at_floor") and M.prison_anew.at_floor(at).r < 0.35:
			return "f3d"
		return "f%dn" % n
	return "city" if n > 10 else "f%d" % maxi(1, n)


## Whether the blow of `src` breaks the paving so: one of these trolls, the switch on.
static func gives(src) -> bool:
	return SMALL_TROLLS_ANEW and src != null and is_instance_valid(src) and src.get("trolls") is Dictionary and str(src.trolls.get("key", "")) in ["troll_brute", "troll_guard", "troll_chief"]


## Whether the ground gives under the SLAM of `src`: one of these trolls, and the red troll too, who keeps the figure the owner picked (hold_list.gd) but not the old ring of cracks.
static func slams(src) -> bool:
	return gives(src) or SMALL_TROLLS_ANEW and src != null and is_instance_valid(src) and str(src.get("kind")) == "brute"


static func slam_lies(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var i := 8
	for k in SLAM_AT.size():
		if t < SLAM_AT[k]:
			i = maxi(0, k - 1)
			break
	var f = _put(P, p, "fx_tslam", 0, Vector2(p["x"], p["y"]), -1.2, 0.0, false)
	if f != null:
		_strip(f, "slam", "slam_" + str(p["slab"]), SLAM, SLAM_FOOT, i, int(p["lay"]))
		OnGround.cut(f, P.map, 14.0)
		f.modulate.a = clampf((1.55 - t) / 0.5, 0.0, 1.0)


# -------------------------------------------------------------------------------------------------------------- THE POT'S MARK; THE CHANTER'S LIGHTNING, ITS STATIC AND THE WARD
## The ground to get out of: the game's own red field, as every blow from above has it (perils.gd "warn").
static func field(P, x: float, y: float, r: float, k: float) -> void:
	P.draw_colored_polygon(P._ring(x, y, r), Color(P.BL3, 0.16 + 0.3 * k))
	if r * k > 0.03:
		P.draw_colored_polygon(P._ring(x, y, r * k), Color(P.BL4, 0.3))
	P._ring_dots(x, y, r, P.BL5)


## The pot's shadow on the floor, small and faint while it is high, black and broad as it comes down.
static func pot_shadow(P, w: Vector3) -> void:
	var o: Vector2 = P.Iso.to_screen(w.x, w.y).round()
	var k := clampf(1.0 - w.z / 80.0, 0.15, 1.0)
	for y in range(-4, 5):
		var half := roundf((4.0 + 6.0 * k) * sqrt(maxf(0.0, 1.0 - pow(y / (2.0 + 2.6 * k), 2.0))) - (1.0 if absi(y * 7) % 3 == 1 else 0.0))
		if half > 0.0:
			P.draw_rect(Rect2(o.x - half, o.y + y, half * 2.0, 1.0), Color(0.04, 0.02, 0.09, 0.25 + 0.35 * k))


## THE LIGHTNING, as the heroes' own is drawn (the attack kit's): one jagged sheet with a body, dark violet at its edge, violet, a white-gold heart; its branches come out of its elbows,
## thick at the root. From `a` to `b` (the screen's dots), new every other picture. `broad`: its body at its thickest, dots; `k` 1 whole, 0 gone.
const VOLT := [Color("#2a2140"), Color("#6e62a8"), Color("#c9bdf6"), Color("#fffbd8")]
static func bolt(c: CanvasItem, a: Vector2, b: Vector2, broad: float, k: float, seed: int, branches := 3) -> void:
	if k <= 0.0 or a.distance_to(b) < 3.0:
		return
	var way := _jag(a, b, seed, 0.2)
	var limbs := [[way, broad * k]]
	for n in branches:
		var i := 1 + absi(hash(seed * 31 + n)) % maxi(1, way.size() - 2)
		var on: Vector2 = way[i]
		var d := (b - a).normalized().rotated((0.55 + 0.5 * _u(seed, n, 1)) * (1.0 if _u(seed, n, 2) < 0.5 else -1.0))
		limbs.append([_jag(on, on + d * a.distance_to(b) * (0.18 + 0.2 * _u(seed, n, 3)), seed + 7 + n, 0.24), broad * k * 0.55])
	for layer in 4:
		for l in limbs:
			_body(c, l[0], float(l[1]) * [1.0, 0.72, 0.44, 0.2][layer] + [1.6, 0.8, 0.4, 0.3][layer], VOLT[layer])


static func _u(a: int, b: int, s: int) -> float:
	return (absi(hash(a * 7919 + b * 104729 + s * 613)) % 1000) / 1000.0


## Its way: few long straight runs and hard elbows, no two alike.
static func _jag(a: Vector2, b: Vector2, seed: int, wild: float) -> PackedVector2Array:
	var L := a.distance_to(b)
	var n := clampi(roundi(L / 17.0), 2, 9)
	var side := (b - a).normalized().orthogonal()
	var out := PackedVector2Array([a])
	for i in range(1, n):
		var u := (i + 0.5 * (_u(seed, i, 4) - 0.5)) / n
		out.append((a.lerp(b, u) + side * (1.0 if i % 2 == 0 else -1.0) * (0.35 + 0.65 * _u(seed, i, 5)) * wild * minf(L, 80.0)).round())
	out.append(b)
	return out


## A sheet along a way, `w` broad at its root, a third of it at its end; each run a flat piece, the elbows filled.
static func _body(c: CanvasItem, way: PackedVector2Array, w: float, col: Color) -> void:
	for i in way.size() - 1:
		var p: Vector2 = way[i]
		var q: Vector2 = way[i + 1]
		var s := (q - p).normalized().orthogonal()
		var w0 := maxf(0.6, w * (1.0 - 0.62 * float(i) / (way.size() - 1)) * 0.5)
		var w1 := maxf(0.5, w * (1.0 - 0.62 * float(i + 1) / (way.size() - 1)) * 0.5)
		c.draw_colored_polygon(PackedVector2Array([p - s * w0, p + s * w0, q + s * w1, q - s * w1]), col)
		c.draw_circle(q, w1, col)


## The Chanter's: out of the drum (`a`) into the floor under the hero (`b`); the paving scorched where it goes in.
static func chant_bolt(c: CanvasItem, a: Vector2, b: Vector2, t: float, seed: int) -> void:
	var f := floori(t * 15.0)
	bolt(c, a, b, 11.0, clampf(1.15 - t / 0.34, 0.0, 1.0), seed + f * 17)


static func scorch(P, at: Vector2, t: float, seed: int) -> void:
	var o: Vector2 = P.Iso.to_screen(at.x, at.y)
	var pts := PackedVector2Array()
	for i in 16:
		var a := TAU * i / 16.0
		var r := (10.0 + 5.0 * _u(seed, i / 3, 6) + 3.0 * _u(seed, i, 12)) * minf(1.0, 0.5 + t * 8.0)
		pts.append((o + Vector2(cos(a) * r, sin(a) * r * 0.5)).round())
	P.draw_colored_polygon(pts, Color(0.06, 0.04, 0.11, 0.6 * clampf(1.5 - t * 1.5, 0.0, 1.0)))


## The static on whom it struck: two or three short pieces of it, with a body, now here on him, now there.
static func static_on(c: CanvasItem, o: Vector2, t: float, long: float) -> void:
	var f := floori(t * 12.0)
	var k := clampf(1.2 - t / long, 0.0, 1.0)
	for n in 3:
		if _u(f, n, 7) < 0.25:
			continue
		var h := 8.0 + 44.0 * _u(f, n, 8)
		var x := 17.0 * (_u(f, n, 9) - 0.5)
		var d := Vector2(14.0 * (1.0 if _u(f, n, 10) < 0.5 else -1.0), 26.0 * (_u(f, n, 11) - 0.5))
		var from := o + Vector2(x, -h)
		bolt(c, (from - d).round(), (from + d).round(), 5.0, k, f * 5 + n, 1)


## THE WARD under one of those he shields: three bands of light beaten into the floor, each its own length, going slowly round it, broader and brighter as the drum beats.
static func ward(P, at: Vector2, clock: float) -> void:
	var o: Vector2 = P.Iso.to_screen(at.x, at.y)
	var beat := pow(maxf(0.0, sin(clock * 5.2)), 6.0)
	for n in 3:
		var a0: float = clock * 0.7 + TAU * n / 3.0
		var long: float = [1.75, 1.15, 1.45][n]
		for layer in 3:
			var inner := PackedVector2Array()
			var outer := PackedVector2Array()
			for i in 8:
				var u := i / 7.0
				var a := a0 + long * u
				var w: float = (2.3 + 1.7 * beat) * minf(1.0, minf(0.25 + u * 5.0, (1.0 - u) * 2.2)) * [1.0, 0.66, 0.26][layer] + [1.0, 0.3, 0.0][layer]
				var r := 25.0 + (1.0 if i % 3 == 1 else 0.0)
				outer.append(o + Vector2(cos(a) * (r + w), sin(a) * (r + w) * 0.5 + (0.8 if layer == 0 else 0.0)))
				inner.append(o + Vector2(cos(a) * (r - w), sin(a) * (r - w) * 0.5 + (0.8 if layer == 0 else 0.0)))
			inner.reverse()
			outer.append_array(inner)
			P.draw_colored_polygon(outer, [Color(0.12, 0.03, 0.14, 0.7), Color("#a02a5e"), Color("#ff8fa8").lerp(Color("#ffe2c8"), beat)][layer])


static func _put(P, p: Dictionary, key: String, i: int, at: Vector2, before: float, high: float, flip: bool):
	if P.stands == null:
		return null
	if _loose == null:
		_loose = load(DIR + "/loose.png")
	var s = p.get(key)
	if s == null or not is_instance_valid(s):
		s = P._film_sprite()
		s.texture = _loose
		p[key] = s
	var scr: Vector2 = P.Iso.to_screen(at.x, at.y)
	var depth := at.x + at.y + before
	s.visible = true
	s.region_rect = Rect2(i * LOOSE.x, 0, LOOSE.x, LOOSE.y)
	s.flip_h = flip
	s.position = Vector2(scr.x, depth * 16.0)
	s.offset = Vector2(-48.0, -44.0 + scr.y - depth * 16.0 - 2.0 * high)
	return s
