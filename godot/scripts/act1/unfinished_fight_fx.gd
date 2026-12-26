## WHAT LIES, ROLLS, TIPS AND FLIES IN THE UNFINISHED'S FIGHT (act1/unfinished_fight.gd, behind UNFINISHED_FIGHT): the blocks he throws, which are the hero's
## shelter; the full lines of quarry rock; the slab that tips; pits, craters, furrows and square holes in the paving; the mason's lines, straight and
## red gold, where the floor is about to break: his only warning, read in the sun and in his own shade; dust in the hall's own colours; and his end.
## A node of its own under perils.gd, on the floor; what stands or flies is among the figures (`stands`), sorted with them. It decides where a block or a
## rock is and tells unfinished_fight.gd what it meets. Its pictures: assets/fx/unfinished_things (tools/unfinished_fight_bake.ts --things).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Slab := preload("res://scripts/act1/unfinished_slab.gd")
const Broken := preload("res://scripts/act1/unfinished_floor.gd")
const THINGS := "res://assets/fx/unfinished_things"
const TALL := 39.2          # a tile's height, screen dots
const U := 1.247 / 45.255
## (the light in him and in what he scribes: the quarry's own FIRE, src/art/quarry_anew.ts: plum at its rim, hot pink, gold at its heart)
const HOT := Color("#ffc88c")
const HOT2 := Color("#e23e68")
const HOT3 := Color("#54103e")
const DEEP_ := Color("#1c1e38")
const PIT_ := Color("#2a2e4e")
const LIP_ := Color("#7b7f9c")
const STONE := [Color("#3c4264"), Color("#5b5a7c"), Color("#80798d"), Color("#a49aa2"), Color("#c9c0bd")]
## How long a block lies, seconds; how many may; how near a rock breaks on it, tiles; after so many rocks it is worn away.
const LIES := 60.0
const MOST := 3
## How long what a blow threw up stands, seconds, before it sinks back; how many rows of it at once.
const STANDS := 2.0
const ROWS := 2
## The cleft his shove leaves closes after so long, seconds; so long it takes.
const CLOSES := 6.4
const CLOSING := 1.1
const HALF := 0.82
const WEAR := 9
const ROCK_R := [0.42, 0.62, 0.95]

static var _pics = null
static var _tex: Texture2D = null
static var _tex_shade: Texture2D = null

var boss
var h2
var clock := 0.0
var blocks: Array = []
var rocks: Array = []
var bits: Array = []
var marks: Array = []       # what is left in the floor
var hot: Array = []         # the lines of now: [from, to, strength]
var slab := {}
var ending := {}
var _skim := {}
var _way := {}              # the furrow being ploughed
var _own: Array = []
var _wave := 0
var _over := false
var _eyes := 1.0


func lay() -> void:
	if _pics == null:
		_pics = JSON.parse_string(FileAccess.get_file_as_string(THINGS + ".json"))
	_tex = load(THINGS + ".png")
	_tex_shade = load(THINGS + "_shade.png")
	# (the pile at his bed's foot)
	var at: Vector2 = h2.a1.get("bed", boss.world)
	var n := _among(at + Vector2(0.0, -2.95) + Vector2(0.9, 0.9))
	n.draw.connect(func() -> void: _pic(n, "pile", Iso.to_screen(-0.9, -0.9)))


func _exit_tree() -> void:
	for q in marks:
		_forget(q)
	for b in blocks:
		_floor_again(b)
	for n in _own:
		if is_instance_valid(n):
			n.queue_free()
	_own.clear()


## How much of the sun falls on a place of the floor (0 to 1), and the tint the hall gives what stands there: its own, as the figures have it (solid_place.gd).
func _sun(at: Vector2) -> float:
	var P = boss.mgr.main.get("prison_anew") if boss.mgr.main != null else null
	return P._light_at(at) if P != null and is_instance_valid(P) and P.has_method("_light_at") else 0.0


## (his own stone's: pale in the sun, blue in his hall's shade)
func _tint(at: Vector2) -> Color:
	return Color(0.88, 0.94, 1.04).lerp(Color(1.02, 1.0, 0.98), _sun(at))


## (the floor's)
func _floor_tint(at: Vector2) -> Color:
	return Color(0.7, 0.78, 0.92).lerp(Color(1.02, 0.96, 0.9), _sun(at))


## (a broken place in the floor: each of its slabs with the light where it lies)
## One slab of a row: up for STANDS seconds, then down into the floor (cut off where it goes in); every fourth leaves a flat piece lying.
func _heave(i: int, name: int, p: Vector2, q: Dictionary, tint: Color, born := 0.0) -> void:
	var at := Iso.to_screen(p.x, p.y).round()
	var t: float = float(q["t"]) - born - STANDS - 0.025 * (i % 7)
	var k := clampf(t / 0.35, 0.0, 1.0)
	if i % 4 == 0 and t > 0.1:
		_pic(self, "flat%d" % (name % 6), at, tint)
	if k >= 1.0:
		return
	var h: Array = _pics["heave%d" % name]
	var down := roundf(k * float(h[3]))
	draw_texture_rect_region(_tex if _lit(tint) else _tex_shade, Rect2(at - Vector2(h[4], float(h[5]) - down), Vector2(h[2], float(h[3]) - down)), Rect2(h[0], h[1], h[2], float(h[3]) - down), tint)


## A new row: the oldest of those standing sinks at once when there are more than ROWS.
func _row(q: Dictionary) -> void:
	var up := marks.filter(func(o): return o.has("heave") and not o["heave"].is_empty() and float(o["t"]) < STANDS and o["kind"] != "furrow")
	while up.size() >= ROWS:
		var o: Dictionary = up.pop_front()
		o["t"] = maxf(float(o["t"]), STANDS)
	marks.append(q)


## The broken place itself, under all that is drawn here: a node a mark (unfinished_floor.gd).
func _broken(q: Dictionary, at: Vector2, r: float, fine := 32) -> Node2D:
	var n := Broken.new()
	n.begin(at, r, fine, boss.mgr.main.get("prison_anew") if boss.mgr.main != null else null)
	add_child(n)
	q["floor"] = n
	return n


func _forget(q: Dictionary) -> void:
	if q.get("floor") != null and is_instance_valid(q["floor"]):
		q["floor"].queue_free()
	q["floor"] = null


## The slab beside it that has tilted up: its near side in the air, dark under it, its shade to the right.
func _draw_tilted(q: Dictionary, left: float) -> void:
	var T: Array = q["floor"].tilted
	if T.is_empty():
		return
	var u0: float = T[0]
	var u1: float = T[1]
	var v0: float = T[2]
	var v1: float = T[3]
	var left_: bool = T[5]
	var day: float = _sun(Vector2(v1, u0) if left_ else Vector2(u0, v1))
	var C := func(shade: String, lit: String) -> Color: return Color(Color(shade).lerp(Color(lit), day), left)
	# (along its raised side, from its hinge to it, up)
	var P := func(u: float, v: float, z: float) -> Vector2: return (Iso.to_screen(v, u) if left_ else Iso.to_screen(u, v)) - Vector2(0.0, z)
	var z: float = float(T[4]) * clampf(float(q["t"]) / 0.12, 0.0, 1.0)
	var L := u1 - u0
	var S := PackedVector2Array()
	# (its raised side, broken: from one end to the other)
	var way := [0.0, 0.16, 0.3, 0.52, 0.66, 0.86, 1.0]
	for i in 7:
		S.append(Vector2(u0 + L * way[i], v1 - (v1 - v0) * 0.26 * _h(i, int(T[6] * 97.0))))
	var at := func(s: Vector2, down: float) -> Vector2: return P.call(s.x, s.y, z * (s.y - v0) / (v1 - v0) - down)
	# the dark under it, its shade beside it
	var under := PackedVector2Array([P.call(u0, v0, 0.0), P.call(u0, v1, 0.0), P.call(u1, v1, 0.0), P.call(u1, v0, 0.0)])
	_poly(self, under, C.call("#17193a", "#2c2644"))
	if not left_:
		_poly(self, PackedVector2Array([P.call(u1, v0, 0.0), P.call(u1 + 0.3, lerpf(v0, v1, 0.8), 0.0), P.call(u1 + 0.24, v1 + 0.04, 0.0), P.call(u1, v1, 0.0)]), Color(C.call("#1c2244", "#54506e"), 0.6 * left))
	# its thickness along the broken side and the near end, then its face
	for i in 6:
		_poly(self, PackedVector2Array([at.call(S[i], 0.0), at.call(S[i + 1], 0.0), at.call(S[i + 1], 5.0), at.call(S[i], 5.0)]), C.call("#46507c", "#a47c70") if i % 2 else C.call("#3c4470", "#8c6668"))
	var e: Vector2 = S[6]
	_poly(self, PackedVector2Array([P.call(u1, v0, 0.0), at.call(e, 0.0), at.call(e, 5.0), P.call(u1, v0, -1.0)]), C.call("#333a64", "#6e5464") if not left_ else C.call("#46507c", "#a47c70"))
	var face := PackedVector2Array([P.call(u1, v0, 0.0), P.call(u0, v0, 0.0)])
	for s in S:
		face.append(at.call(s, 0.0))
	_poly(self, face, C.call("#62749a", "#e6c898"))
	for i in 6:
		draw_line(at.call(S[i], 0.0), at.call(S[i + 1], 0.0), C.call("#9fb2d2", "#fff4d8"), 1.0)
	draw_line(P.call(u0 + L * 0.4, v0 + 0.1, z * 0.1), at.call(S[3], 0.0), C.call("#46507c", "#b08a6c"), 1.0)
	draw_line(P.call(u0 + L * 0.72, lerpf(v0, v1, 0.45), z * 0.45), at.call(S[4], 0.0), C.call("#46507c", "#b08a6c"), 1.0)


func _heaves(q: Dictionary) -> void:
	for h in q["heave"]:
		if h[0] is Vector2 and h.size() == 2:
			h.append(_floor_tint(h[0]))


func _among(at: Vector2, z := 0) -> Node2D:
	var n := Node2D.new()
	n.position = Iso.to_screen(at.x, at.y)
	n.z_index = z
	n.set_meta("anew", true)
	boss.mgr.stands.add_child(n)
	_own.append(n)
	return n


func _free(n) -> void:
	if n != null and is_instance_valid(n):
		_own.erase(n)
		n.queue_free()


## (his stone has its own colours in the sun and in the shade, as he has: which of its two pictures, by the light it is given)
static func _lit(tint: Color) -> bool:
	return tint.r > 0.95


func _light(n: CanvasItem, tint: Color) -> void:
	if _lit(n.modulate) != _lit(tint):
		n.queue_redraw()
	n.modulate = tint


func _pic(c: CanvasItem, name: String, at: Vector2, tint := Color.WHITE) -> void:
	if not _pics.has(name):
		return
	var p: Array = _pics[name]
	c.draw_texture_rect_region(_tex if _lit(tint * c.modulate) else _tex_shade, Rect2(at.round() - Vector2(p[4], p[5]), Vector2(p[2], p[3])), Rect2(p[0], p[1], p[2], p[3]), tint)


## (a slab seen just from its edge has no face to paint)
func _poly(c: CanvasItem, p: PackedVector2Array, col: Color) -> void:
	if not Geometry2D.triangulate_polygon(p).is_empty():
		c.draw_colored_polygon(p, col)


## WHO STANDS BEHIND IT SHOWS THROUGH IT, every other dot, as behind the game's walls (solid_place.gd `win`): a block, the tipped slab.
const SEEN := """
shader_type canvas_item;
uniform vec3 who = vec3(0.0); // (the middle of the hero, and how far open)
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	if (who.z > 0.0) {
		float q = length((floor(at / 2.0) * 2.0 - who.xy) / vec2(34.0, 48.0));
		ivec2 c = ivec2(floor(at / 2.0));
		bool even = ((c.x + c.y) & 1) == 0;
		if (q < who.z && (even || (q < 0.62 && (c.x & 1) == 0))) discard;
	}
}
"""
static var _seen_shader: Shader = null


func _see_through(n: Node2D, dt: float) -> void:
	if n.material == null:
		if _seen_shader == null:
			_seen_shader = Shader.new()
			_seen_shader.code = SEEN
		var m := ShaderMaterial.new()
		m.shader = _seen_shader
		n.material = m
	var hero = boss.mgr.hero
	var p: Vector2 = hero.position
	var hid: bool = p.y < n.position.y and absf(p.x - n.position.x) < 120.0 and n.position.y - p.y < 150.0
	var k: float = move_toward(n.get_meta("open", 0.0), 1.0 if hid else 0.0, dt / 0.15)
	n.set_meta("open", k)
	n.material.set_shader_parameter("who", Vector3(p.x, p.y - 26.0, k))


# --- the blocks -----------------------------------------------------------------------------------------------------------------------------------------

func lying() -> Array:
	return blocks.filter(func(b): return not b["gone"] and not b["held"] and b["fly"] == null)


func block_near(at: Vector2, r: float):
	var best = null
	for b in lying():
		if b["at"].distance_to(at) <= r:
			r = b["at"].distance_to(at)
			best = b
	return best


## The block the hero stands behind, seen from `from`; null: none.
func shelter(at: Vector2, from: Vector2):
	for b in lying():
		var d: float = b["at"].distance_to(at)
		if d < 2.3 and (b["at"] - from).normalized().dot((at - from).normalized()) > 0.9 and b["at"].distance_to(from) < at.distance_to(from):
			return b
	return null


func _new_block(at: Vector2) -> Dictionary:
	var b := {"at": at, "t": 0.0, "pic": "block%d" % (randi() % 3), "held": false, "gone": false, "fly": null, "tile": 0, "wear": 0, "z": 0.0, "hid": false, "sink": 0.0, "shake": 0.0}
	var n := _among(at)
	b["node"] = n
	n.draw.connect(func() -> void: _draw_block(n, b))
	blocks.append(b)
	return b


func lay_block(at: Vector2) -> void:
	var b := _new_block(at)
	settle(b, at)


## Let go of over his head at `from`, `up` dots over the floor: down at `to` after `secs`.
func throw_block(from: Vector2, up: float, to: Vector2, secs: float) -> void:
	var b := _new_block(from)
	b["fly"] = {"from": from, "to": to, "up": up, "t": 0.0, "secs": secs, "id": "hurl", "high": 34.0}


## Down on the floor, and part of it: nobody walks through it.
func settle(b: Dictionary, at: Vector2) -> void:
	b["at"] = at
	b["fly"] = null
	# (one that comes down on another breaks it)
	for o in lying():
		if not is_same(o, b) and o["at"].distance_to(at) < 1.75:
			crumble(o)
	b["held"] = false
	b["hid"] = false
	b["z"] = 0.0
	b["shake"] = 0.25
	b["node"].position = Iso.to_screen(at.x, at.y)
	burst(at, 7, 0.9)
	var L := lying()
	if L.size() > MOST:
		L.sort_custom(func(p, q): return p["t"] > q["t"])
		crumble(L[0])


func lift_tile(b: Dictionary) -> void:
	_floor_again(b)


func _floor_again(b: Dictionary) -> void:
	if int(b["tile"]) != 0:
		boss.mgr.map.walk[int(b["tile"]) - 1] = 1
		b["tile"] = 0


func carried(b: Dictionary) -> void:
	b["hid"] = true
	b["node"].queue_redraw()


func pushed(b: Dictionary, way: Vector2) -> void:
	for o in lying():
		if o["at"].distance_to(b["at"]) < 1.4:
			crumble(o)
	b["node"].position = Iso.to_screen(b["at"].x, b["at"].y)
	b["shake"] = 0.1
	if not _way.is_empty():
		var P: Array = _way["pts"]
		if (P[-1] as Vector2).distance_to(b["at"]) > 0.55:
			_way["floor"].cleft(P[-1], b["at"])
			_way["floor"].shown()
			P.append(b["at"])
			for s in [-1.0, 1.0] if randf() < 0.45 else [1.0 if randf() < 0.5 else -1.0]:
				_way["heave"].append([b["at"] + Vector2(-way.y, way.x) * s * randf_range(0.78, 1.0), randi() % 10, _floor_tint(b["at"]), float(_way["t"])])
			_dust(b["at"] + Vector2(-way.y, way.x) * randf_range(-0.8, 0.8) + way * 0.4, 1, 0.3)
			queue_redraw()


func furrow_from(at: Vector2) -> void:
	_way = {"kind": "furrow", "at": at, "pts": [at], "heave": [], "t": 0.0, "life": CLOSES + 6.0, "ground": 0}
	_broken(_way, at, 9.0, 16)
	_way["floor"].cleft(at, at + Vector2(0.01, 0.0))
	marks.append(_way)


func crumble(b: Dictionary) -> void:
	if b["gone"]:
		return
	b["gone"] = true
	_floor_again(b)
	h2.snd(boss, "rock")
	burst(b["at"], 12, 0.8)
	_dust(b["at"], 5, 0.8)
	_free(b["node"])


func shatter(b: Dictionary, at: Vector2, way: Vector2) -> void:
	b["gone"] = true
	_floor_again(b)
	_free(b["node"])
	for i in 9:
		_throw("chip%d" % (randi() % 12), at, way.rotated(randf_range(1.8, 4.4)) * randf_range(1.0, 4.4), randf_range(5.0, 9.5), 20.0)
	for i in 5:
		_throw("rock%d%d" % [0 if i > 1 else 1, i % 2], at, way.rotated(randf_range(1.9, 4.3)) * randf_range(1.0, 3.2), randf_range(4.0, 7.5), 26.0)
	_dust(at, 9, 1.2)
	_way = {}


func _draw_block(n: Node2D, b: Dictionary) -> void:
	if b["hid"] or b["gone"]:
		return
	if b["fly"] != null:
		_pic(n, "fly%d" % (int(clock * 13.0) % 8), Vector2(0, -float(b["z"])))
		return
	var off := Vector2(randf_range(-1.5, 1.5), 0) if float(b["shake"]) > 0.0 else Vector2.ZERO
	_pic(n, b["pic"] if int(b["wear"]) == 0 else "worn%d" % (0 if int(b["wear"]) < 5 else 1), off)


func _step_blocks(dt: float) -> void:
	var hero = boss.mgr.hero
	for b in blocks.duplicate():
		if b["gone"]:
			blocks.erase(b)
			continue
		b["t"] = float(b["t"]) + dt
		b["shake"] = maxf(0.0, float(b["shake"]) - dt)
		if b["fly"] != null:
			var f: Dictionary = b["fly"]
			f["t"] = float(f["t"]) + dt
			var k := clampf(float(f["t"]) / float(f["secs"]), 0.0, 1.0)
			b["at"] = (f["from"] as Vector2).lerp(f["to"], k)
			b["z"] = float(f["up"]) * (1.0 - k) * (1.0 + 0.4 * k) + 26.0 * (1.0 - absf(2.0 * k - 1.0)) + 4.0 * float(f["high"]) * k * (1.0 - k)
			b["node"].position = Iso.to_screen(b["at"].x, b["at"].y)
			if k >= 1.0:
				var id: String = f["id"]
				settle(b, f["to"])
				crater(f["to"], 0.42)
				if hero != null and not _over:
					h2.block_down(boss, hero, f["to"], id, h2.HURL_["r"] if id == "hurl" else 1.05, h2.HURL_["dmg"] if id == "hurl" else h2.STOMP_["land"])
		elif not b["held"] and int(b["tile"]) == 0 and hero != null:
			# (it is a block of the floor once nobody stands where it lies; who stands there is let out)
			var map = boss.mgr.map
			var tx := floori(b["at"].x)
			var ty := floori(b["at"].y)
			if map.walkable(tx, ty):
				var free := true
				for w in [hero.world, boss.world]:
					if absf(w.x - (tx + 0.5)) < 0.85 and absf(w.y - (ty + 0.5)) < 0.85:
						free = false
				if free:
					map.walk[ty * map.w + tx] = 0
					b["tile"] = ty * map.w + tx + 1
		if float(b["t"]) > LIES and not b["held"] and b["fly"] == null:
			crumble(b)
			continue
		b["node"].queue_redraw()
		_light(b["node"], (b["node"].modulate as Color).lerp(_tint(b["at"]), minf(1.0, dt * 12.0)) if b.has("lit") else _tint(b["at"]))
		b["lit"] = true
		_see_through(b["node"], dt)


## The stomp: every block that lies there is in the air, and comes down somewhere else.
func jump(m, at: Vector2) -> void:
	var hero = m.mgr.hero
	var taken: Array = []
	for b in lying():
		var to: Vector2 = b["at"]
		for i in 40:
			var q: Vector2 = b["at"] + Vector2.from_angle(randf() * TAU) * randf_range(2.0, 4.2)
			if m.mgr.clear(q.x, q.y, 0.42) and q.distance_to(m.world) > 2.6 and q.distance_to(hero.world) > 1.5 and q.distance_to(hero.world) < 7.0 and taken.all(func(o): return o.distance_to(q) > 2.0):
				to = q
				break
		taken.append(to)
		_floor_again(b)
		b["fly"] = {"from": b["at"], "to": to, "up": 0.0, "t": 0.0, "secs": h2.STOMP_["air"], "id": "stomp", "high": 92.0}
		marks.append({"kind": "print", "at": b["at"], "t": 0.0, "life": 8.0})
	# (and the paving with them, in two rings)
	for r in 2:
		for i in 11 + r * 6:
			var p := at + Vector2.from_angle(TAU * i / (11.0 + r * 6.0) + r) * (1.9 + 1.5 * r)
			_throw("heave%d" % (randi() % 10), p, Vector2.ZERO, 3.4 - r * 0.7, 20.0, 0.05 * r, true)


# --- full lines of quarry rock ---------------------------------------------------------------------------------------------------------------------------

func lines(m, hero, B: Dictionary) -> void:
	var u: Vector2 = hero.world - m.world
	var way := Vector2(0, 1) if absf(u.x) > absf(u.y) else Vector2(1, 0)
	h2.snd(m, "rocks")
	for w in (B["waves"] as Array).size():
		_wave += 1
		var e := Vector2(-way.y, way.x)
		var n := int(B["lines"])
		var k := -float(n)
		var i := 0
		while k <= n:
			i += 1
			var big: int = 2 if i % 4 == w * 2 % 4 else (1 if randf() < 0.66 else 0)
			var p: Vector2 = hero.world + e * k * float(B["apart"])
			k += [0.62, 0.95, 1.35][big] / float(B["apart"])
			# (none through himself)
			if absf((m.world - p).dot(e)) < 1.3:
				continue
			if not h2._walk_at(m, p):
				var found := false
				for s in range(1, 17):
					for g in [-0.5, 0.5]:
						if not found and h2._walk_at(m, p + way * s * g):
							p += way * s * g
							found = true
				if not found:
					continue
			var back := 0.0
			while back < 11.0 and h2._walk_at(m, p - way * (back + 0.25)):
				back += 0.25
			var st := p - way * back
			var long := 0.0
			while long < 24.0 and h2._walk_at(m, st + way * (long + 0.25)):
				long += 0.25
			if long < 2.5:
				continue
			var q := {"at": st, "way": way, "size": big, "of": randi() % 2, "d": -randf_range(0.0, 0.7), "long": long, "wait": float(B["waves"][w]) + randf_range(0.0, 0.12), "wave": _wave, "hit": false, "speed": float(B["speed"]) * randf_range(0.94, 1.06), "turn": randf() * 8.0, "dmg": B["rock"], "hop": randf() * 6.0}
			var node := _among(st)
			q["node"] = node
			node.visible = false
			node.draw.connect(func() -> void: _draw_rock(node, q))
			rocks.append(q)


func _draw_rock(n: Node2D, q: Dictionary) -> void:
	var up: float = [9.0, 20.0, 35.0][q["size"]] + float(q.get("z", 0.0))
	_pic(n, "rock%d%d_%d" % [q["size"], q["of"], int(q["turn"]) % 8], Vector2(0, -up))


var _hit_wave := {}


func _step_rocks(dt: float) -> void:
	var hero = boss.mgr.hero
	for q in rocks.duplicate():
		q["wait"] = float(q["wait"]) - dt
		if float(q["wait"]) > 0.0:
			continue
		var r: float = ROCK_R[q["size"]]
		var d0: float = q["d"]
		q["d"] = d0 + float(q["speed"]) * dt
		q["turn"] = float(q["turn"]) + float(q["speed"]) * dt * [3.6, 2.1, 1.25][q["size"]]
		var at: Vector2 = (q["at"] as Vector2) + (q["way"] as Vector2) * float(q["d"])
		# (it comes down off the cliff's foot, and hops as it goes)
		q["z"] = 70.0 * clampf(-float(q["d"]) / 0.7, 0.0, 1.0) + absf(sin(float(q["d"]) * 1.9 + float(q["hop"]))) * [7.0, 5.0, 3.0][q["size"]]
		q["node"].visible = true
		q["node"].position = Iso.to_screen(at.x, at.y)
		q["node"].queue_redraw()
		_light(q["node"], _tint(at))
		if hero != null and hero.alive and not _over and not _hit_wave.has(q["wave"]) and hero.world.distance_to(at) < r + 0.22:
			if h2.strike_from(boss, hero, "rock", q["dmg"], at - (q["way"] as Vector2), 1.0):
				_hit_wave[q["wave"]] = true
		var ends: bool = float(q["d"]) >= float(q["long"]) or _over
		for b in lying():
			if b["at"].distance_to(at) < r * 0.6 + HALF:
				ends = true
				b["wear"] = int(b["wear"]) + 1
				b["shake"] = 0.12
				if int(b["wear"]) >= WEAR:
					crumble(b)
		if ends:
			burst(at, 2 + int(q["size"]) * 2, 0.35)
			_dust(at, 1 + int(q["size"]), 0.35)
			if q["size"] == 2:
				h2.snd(boss, "rock")
			_free(q["node"])
			rocks.erase(q)


## How near a wall of the hall is: whether there is one within `r` tiles.
func cliff_by(at: Vector2, r: float) -> bool:
	for a in 12:
		var q := at + Vector2.from_angle(a * TAU / 12.0) * r
		if not boss.mgr.map.open_at(floori(q.x), floori(q.y)):
			return true
	return false


## A few rocks off the cliff over them, each its mark first.
func shake_off(hero, n: int) -> void:
	for i in n:
		var at: Vector2 = hero.world + hero.face * 0.6 if i == 0 else hero.world + Vector2.from_angle(randf() * TAU) * randf_range(1.2, 2.6)
		if h2._walk_at(boss, at):
			bits.append({"pic": "rock1%d" % (i % 2), "at": at, "v": Vector2.ZERO, "z": 430.0, "vz": 0.0, "wait": 0.55 + 0.3 * i, "falls": true, "turn": randf() * 8.0, "t": 0.0, "node": null})


# --- the skimming stone ------------------------------------------------------------------------------------------------------------------------------------

func skim(from: Vector2, way: Vector2, first: float) -> void:
	var n := _among(from)
	_skim = {"from": from, "way": way, "d": 0.0, "touch": [first, first + h2.SKIM_["step"], first + 2.0 * h2.SKIM_["step"]], "n": 0, "node": n, "z": 40.0}
	n.draw.connect(func() -> void: _pic(n, "skim%d" % (int(clock * 15.0) % 8), Vector2(0, -float(_skim.get("z", 0.0)))))


func _step_skim(dt: float) -> void:
	if _skim.is_empty():
		return
	var S: Dictionary = h2.SKIM_
	var T: Array = _skim["touch"]
	_skim["d"] = float(_skim["d"]) + float(S["speed"]) * dt
	var d: float = _skim["d"]
	var at: Vector2 = (_skim["from"] as Vector2) + (_skim["way"] as Vector2) * d
	var n: int = _skim["n"]
	var a: float = 0.0 if n == 0 else float(T[n - 1])
	var b: float = float(T[n]) if n < 3 else a + 3.0
	var k := clampf((d - a) / maxf(0.1, b - a), 0.0, 1.0)
	_skim["z"] = (46.0 * (1.0 - k) if n == 0 else 0.0) + 4.0 * (18.0 if n == 0 else 74.0) * k * (1.0 - k) + 6.0
	_skim["node"].position = Iso.to_screen(at.x, at.y)
	_skim["node"].queue_redraw()
	_light(_skim["node"], _tint(at))
	var hero = boss.mgr.hero
	if n < 3 and d >= float(T[n]):
		_skim["n"] = n + 1
		h2.snd(boss, "touch")
		crater(at, 0.4)
		_ring(at, 0.9)
		if hero != null:
			hero.kick(3.0)
			if hero.world.distance_to(at) <= float(S["r"]):
				h2.strike_from(boss, hero, "skim", S["dmg"], at - (_skim["way"] as Vector2) * 0.5, 1.2)
	# (a block in its way stops it)
	var hits = null
	for q in lying():
		if q["at"].distance_to(at) < 0.8 and float(_skim["z"]) < 58.0:
			hits = q
	if (n >= 3 and k >= 1.0) or hits != null or not h2._walk_at(boss, at):
		if hits != null:
			hits["wear"] = int(hits["wear"]) + 3
		burst(at, 9, 0.5)
		_dust(at, 4, 0.6)
		_free(_skim["node"])
		_skim = {}


# --- the slab that tips -------------------------------------------------------------------------------------------------------------------------------------

func wedge_line(m, W: Dictionary) -> void:
	var f: Vector2 = m.face
	slab = {"at": m.world, "f": f, "s": Vector2(f.y, -f.x), "line": float(W["line"]) * U, "len": float(W["len"]) * U, "w": float(W["wide"]) * 0.5 * U, "a": 0.0, "t": 0.0, "up": false, "node": null, "k": 0.0}
	burst(m.world + f * float(slab["line"]), 6, 0.9)


## Gone, and what showed it with it: at the end of the move, or broken off in the middle of it.
func drop_slab() -> void:
	_forget(slab)
	if not slab.is_empty() and slab.get("node") != null:
		_free(slab["node"])
	slab = {}


func wedge_up(_m, _W: Dictionary) -> void:
	slab["up"] = true
	var mid: Vector2 = slab["at"] + slab["f"] * (float(slab["line"]) + float(slab["len"]) * 0.5)
	var n := _among(mid)
	slab["node"] = n
	n.set_meta("at", mid)
	var K := Slab.new()
	var o: Vector2 = slab["at"] + slab["f"] * float(slab["line"]) - slab["s"] * float(slab["w"])
	K.begin(o, slab["f"] * float(slab["len"]), slab["s"] * float(slab["w"]) * 2.0, _slab_sun(), boss.mgr.main.get("prison_anew") if boss.mgr.main != null else null)
	slab["look"] = K
	slab["run"] = 0.0
	n.material = K.mat
	n.draw.connect(func() -> void: _draw_slab(n))
	for i in 8:
		burst(slab["at"] + slab["f"] * float(slab["line"]) + slab["s"] * randf_range(-1.0, 1.0) * float(slab["w"]), 2, 0.4)
	_dust(slab["at"] + slab["f"] * (float(slab["line"]) + float(slab["len"])), 6, 1.6)


func wedge_tilt(t: float) -> void:
	if slab.is_empty():
		return
	var W: Dictionary = h2.WEDGE_
	slab["k"] = clampf((t - float(W["dig"])) / 0.4, 0.0, 1.0)
	var top := 0.72
	var low := 0.1
	var a := 0.0
	if t >= float(W["heave"]):
		var k := clampf((t - float(W["heave"])) / (float(W["top"]) - float(W["heave"])), 0.0, 1.0)
		a = top * (1.0 - pow(1.0 - k, 3.0))
		if t >= float(W["drop"]):
			a = lerpf(top, low, pow(clampf((t - float(W["drop"])) / (float(W["down"]) - float(W["drop"])), 0.0, 1.0), 3.0))
		if t >= float(W["free"]):
			a = low * (1.0 - clampf((t - float(W["free"])) / 0.12, 0.0, 1.0))
			if a < 0.004:
				_forget(slab) # (it lies again where it lay: nothing of its bed is seen)
	# (sand and chips off it as it tips and as it falls)
	if slab.get("look") != null:
		var dt := get_process_delta_time()
		slab["run"] = float(slab["run"]) + dt * (0.6 + 3.2 * a)
		slab["sand"] = clampf(a / 0.3, 0.0, 1.0) * (1.0 - smoothstep(float(W["drop"]), float(W["down"]) + 0.2, t))
		if a > 0.25 and t < float(W["drop"]) and randf() < dt * 34.0:
			var u := randf_range(0.1, 0.9)
			var back := (1.0 - u) * float(slab["len"])
			var p: Vector2 = slab["at"] + slab["f"] * (float(slab["line"]) + float(slab["len"]) - cos(a) * back) + slab["s"] * randf_range(-0.9, 0.9) * float(slab["w"])
			_throw("chip%d" % (randi() % 12), p, slab["f"] * randf_range(2.0, 4.6), randf_range(-0.5, 0.8), sin(a) * back * 45.255)
	slab["a"] = a
	queue_redraw()
	if slab["node"] != null and is_instance_valid(slab["node"]):
		slab["node"].queue_redraw()


func wedge_down() -> void:
	var f: Vector2 = slab["f"]
	var s: Vector2 = slab["s"]
	# (it lies again, broken out of its place: its edges are seen for a while)
	var q := {"kind": "pit", "at": slab["at"] + f * (float(slab["line"]) + float(slab["len"]) * 0.5), "t": 0.0, "life": 9.0, "heave": []}
	var a0: Vector2 = slab["at"] + f * float(slab["line"])
	_broken(q, q["at"], maxf(float(slab["w"]), float(slab["len"]) * 0.5) * 1.5).outline([a0 - s * float(slab["w"]), a0 + s * float(slab["w"]), a0 + s * float(slab["w"]) + f * float(slab["len"]), a0 - s * float(slab["w"]) + f * float(slab["len"])])
	q["floor"].shown()
	marks.append(q)
	for i in 9:
		var k := lerpf(-1.0, 1.0, i / 8.0)
		_dust(slab["at"] + f * (float(slab["line"]) + float(slab["len"]) * (0.5 + 0.5 * k)) + s * float(slab["w"]) * (1.0 if i % 2 else -1.0), 1, 0.3)
		burst(slab["at"] + f * (float(slab["line"]) + float(slab["len"]) * (0.5 + 0.5 * k)) + s * float(slab["w"]) * (1.0 if i % 2 else -1.0), 2, 0.3)


## A place on the slab: `u` 0 its near edge to 1 its hinge, `v` -1 to 1 across it, `dn` dots under its top; on the screen, from `from`.
func _on_slab(u: float, v: float, dn: float, from: Vector2) -> Vector2:
	var a: float = slab["a"]
	var L: float = slab["len"]
	var back := (1.0 - u) * L
	var p: Vector2 = slab["at"] + slab["f"] * (float(slab["line"]) + L - cos(a) * back - sin(a) * dn / 45.255) + slab["s"] * v * float(slab["w"])
	var z := sin(a) * back * 45.255 - cos(a) * dn
	return Iso.to_screen(p.x, p.y) - from - Vector2(0, z * 0.866)


## (whether most of it lies in the sun)
func _slab_sun() -> float:
	if not slab.has("sun"):
		var k := 0.0
		for q in [Vector2(0.15, -0.8), Vector2(0.15, 0.8), Vector2(0.5, 0.0), Vector2(0.85, -0.8), Vector2(0.85, 0.8)]:
			k += _sun(slab["at"] + slab["f"] * (float(slab["line"]) + float(slab["len"]) * q.x) + slab["s"] * float(slab["w"]) * q.y) / 5.0
		slab["sun"] = 1.0 if k > 0.35 else 0.0
	return slab["sun"]


func _draw_slab(n: Node2D) -> void:
	if slab.is_empty() or float(slab["a"]) < 0.004 or slab.get("look") == null:
		return
	var o: Vector2 = n.position
	var K = slab["look"]
	var P := func(p: Vector2, dn: float) -> Vector2: return _on_slab(p.x, p.y * 2.0 - 1.0, dn, o)
	var thick := 26.0
	var on := _slab_sun()
	var C := func(shade: String, lit: String) -> Color: return Color(shade).lerp(Color(lit), on)
	var none := Vector2(-1, -1)
	# (its sides, broken, in two beds, the lower one darker; then its top, or from behind its underside)
	var tones := [[C.call("#8d8596", "#ecd0a4"), C.call("#6d6884", "#c79f80")], [C.call("#6d6884", "#b9947c"), C.call("#54567c", "#8f6f6c")], [C.call("#4a4c70", "#8c7068"), C.call("#3a3d62", "#6a5560")], [C.call("#4a4c70", "#8c7068"), C.call("#3a3d62", "#6a5560")]]
	var all := PackedVector2Array()
	for side in 4:
		var E: PackedVector2Array = K.edge(side)
		all.append_array(E)
		for i in E.size() / 2:
			var a: Vector2 = E[i * 2]
			var b: Vector2 = E[i * 2 + 1]
			var d: float = thick * K.deep(side, i)
			for q in 2:
				var t0: float = 0.0 if q == 0 else thick * 0.42
				var t1: float = thick * 0.42 if q == 0 else d
				var quad := PackedVector2Array([P.call(a, t0), P.call(b, t0), P.call(b, t1), P.call(a, t1)])
				if absf((quad[1] - quad[0]).cross(quad[3] - quad[0])) > 1.0:
					var c: Color = tones[side][q]
					n.draw_polygon(quad, PackedColorArray([c.darkened(0.12) if (i * 7 + side * 3 + q) % 5 == 0 else c.lightened(0.07) if (i * 5 + q) % 4 == 0 else c]), PackedVector2Array([none, none, none, none]))
	var top := [P.call(Vector2(0, 0), 0.0), P.call(Vector2(0, 1), 0.0), P.call(Vector2(1, 1), 0.0), P.call(Vector2(1, 0), 0.0)]
	var area: float = (top[1] - top[0]).cross(top[3] - top[0])
	var seen := absf(area) > 40.0 and (area > 0.0) == _top_seen()
	var face := PackedVector2Array()
	var uv := PackedVector2Array()
	for p in all:
		face.append(P.call(p, 0.0 if seen else thick * 0.95))
		uv.append(p if seen else p + Vector2(2, 2))
	if absf(area) > 40.0 and not Geometry2D.triangulate_polygon(face).is_empty():
		n.draw_polygon(face, PackedColorArray([Color.WHITE]), uv)
	if seen:
		# (his chalk still on it, along where it broke; its raised edge has the light)
		for side in 3:
			for i in 9:
				if _h(i, side + 60) < 0.72:
					var g := func(k: float) -> Vector2: return [Vector2(0.05, k), Vector2(k, 0.95), Vector2(k, 0.05)][side]
					var a: Vector2 = P.call(g.call(0.06 + i * 0.1), 0.0)
					var b: Vector2 = P.call(g.call(0.06 + i * 0.1 + 0.05 + 0.05 * _h(i, side + 70)), 0.0)
					n.draw_polyline_colors(PackedVector2Array([a, b]), PackedColorArray([Color(HOT2, 0.55), Color(HOT2, 0.4)]), 2.0)
		var E0: PackedVector2Array = K.edge(0)
		for i in E0.size() / 2:
			n.draw_line(P.call(E0[i * 2], 0.0), P.call(E0[i * 2 + 1], 0.0), C.call("#c9c0bd", "#fff6dc"), 1.5)


## Whether the eye sees the slab's top as it is tipped now.
func _top_seen() -> bool:
	# (flat, the order of its corners says which way round is up; tipped away from the eye past its slope, it is seen from under)
	var f: Vector2 = slab["f"]
	var down := (f.x + f.y) * 0.7071
	var a: float = slab["a"]
	return (cos(a) * 0.5 + sin(a) * down * 0.866) > 0.0 if _turned() else not ((cos(a) * 0.5 + sin(a) * down * 0.866) > 0.0)


func _turned() -> bool:
	var a := Iso.to_screen(slab["s"].x, slab["s"].y)
	var b := Iso.to_screen(slab["f"].x, slab["f"].y)
	return a.cross(b) > 0.0


# --- in the floor --------------------------------------------------------------------------------------------------------------------------------------------

func crater(at: Vector2, k: float) -> void:
	var H: Array = []
	var n := int(6 + 7 * k)
	for r in (2 if k > 0.7 else 1):
		for i in n:
			H.append([at + Vector2.from_angle(TAU * (i + randf() * 0.6) / n) * (0.62 + 0.85 * k + r * 0.75 * k) * randf_range(0.9, 1.15), randi() % 10])
	var q := {"kind": "crater", "at": at, "k": k, "heave": H if k > 0.6 else [], "t": 0.0, "life": 7.0}
	var n2 := _broken(q, at, 3.4 if k > 0.6 else 2.8)
	if k > 0.6:
		n2.bowl(at, k)
	else:
		n2.struck(at, k)
	n2.shown()
	_row(q)
	burst(at, int(6 + 14 * k), 0.8 + k)
	_dust(at, int(4 + 7 * k), 0.8 + 1.2 * k)


func pit(at: Vector2) -> void:
	var q := {"kind": "pit", "at": at, "t": 0.0, "life": 14.0, "heave": range(8).map(func(i): return [at + Vector2.from_angle(TAU * i / 8.0 + 0.3) * randf_range(1.05, 1.3), randi() % 10])}
	_broken(q, at, 1.6).gone(Rect2(at - Vector2(0.74, 0.74), Vector2(1.48, 1.48)), 30.0, 0.09)
	q["floor"].shown()
	_row(q)
	burst(at, 10, 0.7)
	_dust(at, 4, 0.8)


func hole(at: Vector2, deep: bool) -> void:
	var q := {"kind": "pit", "at": at, "t": 0.0, "life": 12.0, "heave": range(6).map(func(i): return [at + Vector2.from_angle(TAU * i / 6.0) * randf_range(0.5, 0.65), randi() % 10]) if deep else []}
	var n := _broken(q, at, 2.2)
	n.gone(Rect2(at - Vector2(0.36, 0.3), Vector2(0.72, 0.6)), 22.0, 0.14)
	n.crack(at + Vector2(0.3, 0.3), 1.0, 1.1 if deep else 0.7)
	if deep:
		n.crack(at - Vector2(0.3, 0.3), -1.0, 1.6)
	n.shown()
	_row(q)
	burst(at, 7 if deep else 4, 0.4)
	_dust(at, 3 if deep else 2, 0.4)


## His knuckles' furrow, opened as they go; the chips fly along with the hand.
func plough(m, B: Dictionary) -> void:
	_row({"kind": "arc", "at": m.world, "a": m.face.angle(), "from": -float(B["from"]), "to": -float(B["to"]), "r": 132.0 * U, "t": 0.0, "life": 6.0, "open": float(B["t1"]) - float(B["t0"]),
		"heave": range(17).map(func(i): return [i / 17.0, randf_range(0.6, 0.76) * (1.0 if i % 3 else -1.0), randi() % 10]), "thrown": 0})


## (WHERE HE WILL STRIKE, SAID BY THE FLOOR ITSELF, room_signs.gd, off: in place of the thin lines)
const Signs := preload("res://scripts/room_signs.gd")
const SAND: Array[Color] = [Color("#7a6656"), Color("#c8a884"), Color("#f4e2bc")]
func signs():
	if not Signs.ON or boss == null or not is_instance_valid(boss):
		return null
	var S = Signs.of(boss.mgr.perils, "quarry")
	if S != null:
		S.grit = SAND
	return S


## THE PAVING LIFTS AND SPLITS, stone by stone, from his feet on.
func heaves(key: String, shape: Dictionary, k: float, more := {}) -> void:
	var S = signs()
	if S == null:
		return
	var how := {"sink": -1.5, "hop": 4.0, "tilt": 9.0, "open": 0.075, "beat": 15.0, "splits": 1.0, "warm": 0.9, "dust": 170.0}
	how.merge(more, true)
	S.stones(key, shape, k, how)


## (what is in the air already: a block, a rock off the cliff, the stone that skims)
func _say_signs() -> void:
	var i := 0
	for b in blocks:
		i += 1
		if b["fly"] != null:
			var f: Dictionary = b["fly"]
			var k := clampf(float(f["t"]) / float(f["secs"]), 0.0, 1.0)
			var thrown: bool = f["id"] == "hurl"
			block_shade("hurl" if thrown else "fly%d" % i, f["to"], 0.72 + 0.28 * k if thrown else 0.2 + 0.8 * k, h2.HURL_["r"] if thrown else 1.05)
	for b in bits:
		i += 1
		if b.get("falls", false) and float(b["wait"]) < 0.55:
			var d: float = (b["at"] as Vector2).distance_to(boss.world)
			heaves("rock%d" % i, {"kind": Signs.DISC, "at": b["at"], "size": [0.75], "from": b["at"], "run": [0.0, 1.6]}, clampf(1.0 - (float(b["wait"]) + float(b["z"]) / 900.0), 0.15, 1.0), {"sink": 4.0, "splits": 0.0, "dust": 50.0})
	if not _skim.is_empty():
		for n in range(int(_skim["n"]), 3):
			_touch(n, (_skim["from"] as Vector2) + (_skim["way"] as Vector2) * float(_skim["touch"][n]), clampf(1.0 - (float(_skim["touch"][n]) - float(_skim["d"])) / float(h2.SKIM_["speed"]) + 0.09 * n, 0.0, 1.0))


## Where the skimming stone will touch: the paving trembles, dips and throws grit.
func _touch(n: int, at: Vector2, k: float) -> void:
	if not h2._walk_at(boss, at):
		return
	heaves("touch%d" % n, {"kind": Signs.DISC, "at": at, "size": [h2.SKIM_["r"]], "from": at, "run": [0.0, 1.9]}, k, {"sink": 6.0, "hop": 7.0, "tilt": 4.0, "beat": 24.0, "splits": 0.6, "open": 0.07, "dust": 170.0})


## A block's own shade where it will come down: its corners knocked off, larger and darker as it falls; the stones under it give.
func block_shade(key: String, at: Vector2, k: float, r := 1.3, big := 1.0) -> void:
	var S = signs()
	if S == null:
		return
	var from: Vector2 = boss.world
	var d := at.distance_to(from)
	S.stones(key, {"kind": Signs.DISC, "at": at, "size": [r], "from": from, "run": [maxf(0.0, d - r), d + r]}, k, {"sink": 6.0, "hop": 4.0, "tilt": 6.0, "open": 0.06, "beat": 17.0, "warm": 0.85, "dust": 120.0})
	var u := lerpf(0.45, 1.0, k) * big
	var P: Array = []
	for q in [Vector2(-0.98, -0.72), Vector2(-0.7, -1.0), Vector2(0.1, -0.94), Vector2(0.74, -1.02), Vector2(1.0, -0.6), Vector2(0.93, 0.2), Vector2(1.02, 0.7), Vector2(0.66, 1.0), Vector2(-0.2, 0.95), Vector2(-0.8, 1.02), Vector2(-1.0, 0.6), Vector2(-0.92, 0.0)]:
		P.append(at + q * u)
	S.shade(key, [P], 0.5 + 0.45 * k)


func warn_round(at: Vector2, r: float, k: float) -> void:
	if Signs.ON:
		var d := at.distance_to(boss.world)
		heaves("round", {"kind": Signs.DISC, "at": at, "size": [r], "from": boss.world, "run": [maxf(0.0, d - r), d + r]}, k)
		return
	# (eight straight cuts round it, drawn one after another)
	hot = []
	for i in 8:
		var u := clampf(k * 9.0 - i, 0.0, 1.0)
		if u > 0.0:
			var a := at + Vector2.from_angle(TAU * i / 8.0) * r
			hot.append([a, a.lerp(at + Vector2.from_angle(TAU * (i + 1) / 8.0) * r, u), 1.0])
	if randf() < k * 0.5:
		_throw("chip%d" % (randi() % 12), at + Vector2.from_angle(randf() * TAU) * r * sqrt(randf()), Vector2.ZERO, randf_range(1.2, 2.6), 0.0)


func warn_square(at: Vector2, k: float) -> void:
	if Signs.ON:
		block_shade("take", at, k)
		return
	hot = []
	var c := [Vector2(-1, -1), Vector2(1, -1), Vector2(1, 1), Vector2(-1, 1)]
	for i in 4:
		var a: Vector2 = at + c[i] * 0.95
		hot.append([a, a.lerp(at + c[(i + 1) % 4] * 0.95, k), 1.0])


func warn_way(at: Vector2, f: Vector2, k: float) -> void:
	if Signs.ON:
		# (the way his shoulder will drive it, as far as the floor goes: the stones before the block buckle)
		var long := 0.6
		while long < 7.5 and h2._walk_at(boss, at + f * (long + 0.3)):
			long += 0.3
		heaves("shove", {"kind": Signs.BOX, "at": at, "way": f, "size": [0.3, long, h2.SHOVE_["r"]], "from": at, "run": [0.5, 7.0]}, k, {"tilt": 8.0, "wave": 2.2, "hop": 6.0})
		return
	hot = []
	var s := Vector2(-f.y, f.x)
	for g in [-0.95, 0.95]:
		hot.append([at + s * g, at + s * g + f * (0.6 + 6.0 * k), 0.9])


func changed() -> void:
	hot = []


func _line(a: Vector2, b: Vector2, k: float) -> void:
	var p := Iso.to_screen(a.x, a.y)
	var q := Iso.to_screen(b.x, b.y)
	if p.distance_squared_to(q) < 4.0:
		return
	# (a mason's mark: each cut runs on past its corner, over the next one's end)
	var on := (q - p).normalized() * minf(17.0, p.distance_to(q) * 0.36)
	draw_line(p - on, q + on, Color(HOT3, 0.5 * k), 6.0)
	draw_line(p - on * 0.85, q + on * 0.85, Color(HOT2, 0.95 * k), 3.0)
	draw_line(p - on * 0.5, q + on * 0.5, Color(HOT, k), 1.5)


func _iso_box(at: Vector2, r: float) -> PackedVector2Array:
	var o := PackedVector2Array()
	for c in [Vector2(-r, -r), Vector2(r, -r), Vector2(r, r), Vector2(-r, r)]:
		o.append(Iso.to_screen(at.x + c.x, at.y + c.y))
	return o


func _draw() -> void:
	for q in marks:
		var left := clampf((float(q["life"]) - float(q["t"])) / 1.6, 0.0, 1.0)
		var tint := Color(1, 1, 1, left)
		if not q.has("sun"):
			q["sun"] = _sun(q["at"]) if q.has("at") else 0.0
		if q.has("heave"):
			_heaves(q)
		# (what is broken open in the sun is warm and brown, in the shade blue)
		var DEEP := DEEP_.lerp(Color("#4a3c3c"), q["sun"])
		var PIT := PIT_.lerp(Color("#7a6656"), q["sun"])
		var LIP := LIP_.lerp(Color("#fff2cf"), q["sun"])
		match q["kind"]:
			"print":
				_poly(self, _iso_box(q["at"], 0.66), Color(0.1, 0.12, 0.25, 0.3 * left))
			"pit", "crater":
				if not q["floor"].tilted.is_empty():
					_draw_tilted(q, left)
				var n := 0
				for h in q["heave"]:
					n += 1
					_heave(n, h[1], h[0], q, (h[2] if h.size() > 2 else Color.WHITE) * tint)
			"arc":
				_draw_arc(q, left, tint, DEEP, PIT, LIP)
			"furrow":
				# (closed: a rough seam of rubble where it was)
				var shut := clampf((float(q["t"]) - CLOSES) / CLOSING, 0.0, 1.0)
				if shut > 0.0:
					var P: Array = q["pts"]
					for i in range(1, P.size()):
						for g in 3:
							var u := (g + _h(i, g + 20)) / 3.0
							if _h(i * 3 + g, 31) < shut * 1.2:
								var p: Vector2 = (P[i - 1] as Vector2).lerp(P[i], u) + ((P[i] as Vector2) - P[i - 1]).normalized().orthogonal() * (_h(i, g + 40) - 0.5) * 0.42
								_pic(self, "chip%d" % (int(_h(i, g + 50) * 12.0) % 12) if g < 2 else "flat%d" % (i % 6), Iso.to_screen(p.x, p.y) - Vector2(0, 2 if g < 2 else 0), _floor_tint(p) * tint)
				var n := 0
				for h in q["heave"]:
					n += 1
					_heave(n, h[1], h[0], q, (h[2] if h.size() > 2 else Color.WHITE) * tint, float(h[3]) if h.size() > 3 else 0.0)
	if not slab.is_empty():
		var f: Vector2 = slab["f"]
		var s: Vector2 = slab["s"]
		var a: Vector2 = slab["at"] + f * float(slab["line"])
		var w: float = slab["w"]
		var L: float = slab["len"]
		if slab["up"] and float(slab["a"]) > 0.004:
			var P := PackedVector2Array()
			for p in [a - s * w, a + s * w, a + s * w + f * L, a - s * w + f * L]:
				P.append(Iso.to_screen(p.x, p.y))
			if slab.get("floor") == null:
				_broken(slab, a + f * L * 0.5, maxf(w, L * 0.5) * 1.45, 16)
				slab["floor"].lifted([a - s * w, a + s * w, a + s * w + f * L, a - s * w + f * L], 12.0)
				slab["floor"].shown()
		elif not slab["up"] and not Signs.ON:
			var k: float = slab["k"]
			_line(a - s * w * minf(1.0, k * 2.0), a + s * w * minf(1.0, k * 2.0), 1.0)
			if k > 0.3:
				var u := (k - 0.3) / 0.7
				_line(a - s * w, a - s * w + f * L * u, 0.85)
				_line(a + s * w, a + s * w + f * L * u, 0.85)
	for l in hot:
		_line(l[0], l[1], l[2])
	# (what is in the air has its shade under it: a block's square and dark as it comes)
	for b in blocks:
		if b["fly"] != null:
			var f2: Dictionary = b["fly"]
			var k2 := clampf(float(f2["t"]) / float(f2["secs"]), 0.0, 1.0)
			_poly(self, _iso_box(f2["to"], lerpf(0.4, 0.95, k2)), Color(0.05, 0.05, 0.14, 0.25 + 0.4 * k2))
			var B2 := _iso_box(f2["to"], 0.95)
			for i in 0 if Signs.ON else 4:
				draw_line(B2[i], B2[(i + 1) % 4], Color(HOT2, 0.9), 4.0)
				draw_line(B2[i], B2[(i + 1) % 4], Color(HOT, 0.9), 2.0)
		elif not b["hid"]:
			_shade(b["at"], 0.8, 0.42)
	for q in rocks:
		if float(q["wait"]) <= 0.0:
			var at: Vector2 = (q["at"] as Vector2) + (q["way"] as Vector2) * float(q["d"])
			_shade(at, float(ROCK_R[q["size"]]) * 1.05, 0.42)
	for b in bits:
		if b.get("falls", false) and float(b["wait"]) < 0.55:
			_shade(b["at"], 0.35 + 0.45 * clampf(1.0 - float(b["z"]) / 430.0, 0.0, 1.0), 0.6)
			var r := 0.75
			for i in 0 if Signs.ON else 6:
				var u := clampf((0.55 - float(b["wait"])) * 12.0 - i, 0.0, 1.0)
				if u > 0.0:
					var A: Vector2 = b["at"] + Vector2.from_angle(TAU * i / 6.0) * r
					_line(A, A.lerp(b["at"] + Vector2.from_angle(TAU * (i + 1) / 6.0) * r, u), 0.8)
	if not _skim.is_empty():
		var at2: Vector2 = (_skim["from"] as Vector2) + (_skim["way"] as Vector2) * float(_skim["d"])
		_shade(at2, 0.7, 0.4)
		for i in range(int(_skim["n"]), 3):
			var c2: Vector2 = (_skim["from"] as Vector2) + (_skim["way"] as Vector2) * float(_skim["touch"][i])
			if not h2._walk_at(boss, c2):
				break
			for e in [] if Signs.ON else [[Vector2(-0.8, 0), Vector2(0.8, 0)], [Vector2(0, -0.8), Vector2(0, 0.8)]]:
				_line(c2 + e[0], c2 + e[1], 1.0)


func _h(a: int, b: int) -> float:
	return fposmod(sin(a * 127.1 + b * 311.7) * 43758.5, 1.0)


func _shade(at: Vector2, r: float, a: float) -> void:
	var c := Iso.to_screen(at.x, at.y)
	var P := PackedVector2Array()
	for i in 12:
		P.append(c + Vector2(cos(TAU * i / 12.0) * 45.0, sin(TAU * i / 12.0) * 22.6) * r)
	_poly(self, P, Color(0.04, 0.05, 0.14, a))


func _draw_arc(q: Dictionary, left: float, tint: Color, DEEP: Color, PIT: Color, LIP: Color) -> void:
	var k := clampf(float(q["t"]) / float(q["open"]), 0.0, 1.0)
	var n := 22
	var last_ := PackedVector2Array()
	for i in int(n * k) + 1:
		var u := float(i) / n
		var a: float = float(q["a"]) + lerpf(float(q["from"]), float(q["to"]), u)
		var w := 0.46 * sin(PI * (0.1 + 0.82 * u)) * (0.85 + 0.3 * _h(i, 3))
		var d := Vector2.from_angle(a)
		var A: Vector2 = q["at"] + d * (float(q["r"]) + w)
		var B: Vector2 = q["at"] + d * (float(q["r"]) - w)
		var E := PackedVector2Array([Iso.to_screen(A.x, A.y), Iso.to_screen(B.x, B.y)])
		if last_.size() == 2 and absf((E[0] - last_[0]).cross(last_[1] - last_[0])) > 3.0:
			_poly(self, PackedVector2Array([last_[0], E[0], E[1], last_[1]]), Color(DEEP if i % 3 else PIT, left))
			draw_line(last_[1], E[1], Color(LIP, 0.8 * left), 2.0)
		last_ = E
	var c := 0
	for h in q["heave"]:
		c += 1
		if float(h[0]) <= k:
			var a2: float = float(q["a"]) + lerpf(float(q["from"]), float(q["to"]), float(h[0]))
			var p: Vector2 = q["at"] + Vector2.from_angle(a2) * (float(q["r"]) + float(h[1]))
			if h.size() < 4:
				h.append(_floor_tint(p))
			_heave(c, h[2], p, q, h[3] * tint)


# --- what flies --------------------------------------------------------------------------------------------------------------------------------------------------

func _throw(pic: String, at: Vector2, v: Vector2, vz: float, z := 0.0, wait := 0.0, back := false) -> void:
	bits.append({"pic": pic, "at": at, "v": v, "vz": vz * TALL, "z": z, "wait": wait, "turn": randf() * 8.0, "t": 0.0, "back": back, "node": null})


func burst(at: Vector2, n: int, wide: float) -> void:
	for i in mini(n, 14):
		var a := randf() * TAU
		_throw("chip%d" % (randi() % 12), at + Vector2.from_angle(a) * randf() * wide * 0.6, Vector2.from_angle(a) * randf_range(0.6, 2.4) * wide, randf_range(2.0, 6.4) * (0.6 + 0.4 * wide), 0.0)


func _dust(at: Vector2, n: int, wide: float) -> void:
	for i in n:
		var p := at + Vector2.from_angle(randf() * TAU) * wide * sqrt(randf())
		bits.append({"dust": randi() % 3, "at": p, "t": -0.03 * i, "node": null, "wait": 0.0})


func _ring(at: Vector2, r: float) -> void:
	for i in 11:
		bits.append({"dust": i % 3, "at": at + Vector2.from_angle(TAU * i / 11.0) * r, "t": 0.0, "node": null, "wait": 0.0})


func step(m, right: bool) -> void:
	var p: Vector2 = h2._p(m, 20.0, -24.0 if right else 24.0)
	_dust(p, 2, 0.35)
	if h2.body in ["r", "p"]:
		var hero = m.mgr.hero
		if hero != null and hero.world.distance_to(m.world) < 7.0:
			hero.kick(1.2)


## Rock that breaks off him: whole pieces of the cliff, their glowing edge still on them.
func pieces(m, n: int) -> void:
	for i in n:
		var a := randf_range(-2.6, 0.4)
		_throw("piece%d" % (randi() % 4), m.world + Vector2.from_angle(randf() * TAU) * 0.5, Vector2.from_angle(a) * randf_range(1.2, 3.0), randf_range(1.0, 3.6), randf_range(80.0, 190.0))
	burst(m.world, 8, 1.2)
	_dust(m.world, 6, 1.3)


func tearing(m, t: float) -> void:
	var at: Vector2 = m.world + Vector2(0.0, -2.95)
	if t < 2.4:
		for i in int(3 + t * 3.0):
			_throw("chip%d" % (randi() % 12), at + Vector2(randf_range(-1.0, 1.6), 0.9), Vector2(randf_range(-0.6, 0.6), randf_range(0.3, 1.2)), randf_range(0.0, 1.5), randf_range(60.0, 220.0))
		_dust(at + Vector2(0.4, 1.0), int(2 + t * 2.0), 1.0)
	elif t < 3.0:
		for i in 11:
			_throw("piece%d" % (i % 4), at + Vector2(randf_range(-1.2, 1.6), 0.8), Vector2(randf_range(-2.6, 2.6), randf_range(0.8, 5.0)), randf_range(1.5, 6.0), randf_range(30.0, 220.0))
		burst(at + Vector2(0.5, 1.2), 14, 2.0)
		_dust(at + Vector2(0.4, 1.4), 16, 1.9)
	elif t < 3.5:
		_dust(m.world, 4, 0.9)
	elif t < 4.0:
		crater(h2._p(m, 116.0, 14.0), 1.0)


func _step_bits(dt: float) -> void:
	for b in bits.duplicate():
		if float(b["wait"]) > 0.0:
			b["wait"] = float(b["wait"]) - dt
			continue
		b["t"] = float(b["t"]) + dt
		if b["node"] == null:
			var n := _among(b["at"])
			b["node"] = n
			n.draw.connect(func() -> void: _draw_bit(n, b))
		var gone := false
		if b.has("dust"):
			gone = float(b["t"]) >= 0.5
		else:
			b["vz"] = float(b["vz"]) - 21.0 * TALL * dt
			b["z"] = float(b["z"]) + float(b["vz"]) * dt
			b["at"] = (b["at"] as Vector2) + (b["v"] as Vector2) * dt
			b["turn"] = float(b["turn"]) + dt * 11.0
			if float(b["z"]) <= 0.0 and float(b["vz"]) < 0.0:
				b["z"] = 0.0
				if b.get("falls", false):
					gone = true
					h2.snd(boss, "rock")
					crater(b["at"], 0.3)
					var hero = boss.mgr.hero
					if hero != null and hero.world.distance_to(b["at"]) < 0.85 and not _over:
						h2.strike_from(boss, hero, "fall", 0.12, b["at"], 0.5)
				elif b.get("back", false) or absf(float(b["vz"])) < 2.6 * TALL:
					gone = true
				else:
					b["vz"] = -float(b["vz"]) * 0.32
					b["v"] = (b["v"] as Vector2) * 0.5
			if float(b["t"]) > 1.6:
				gone = true
			b["node"].position = Iso.to_screen(b["at"].x, b["at"].y)
			if not b.has("lit") or randf() < 0.2:
				b["lit"] = true
				_light(b["node"], _floor_tint(b["at"]) if str(b.get("pic", "")).begins_with("heave") or str(b.get("pic", "")).begins_with("chip") else _tint(b["at"]))
		b["node"].queue_redraw()
		if gone:
			_free(b["node"])
			bits.erase(b)


func _draw_bit(n: Node2D, b: Dictionary) -> void:
	if b.has("dust"):
		if float(b["t"]) >= 0.0:
			if not b.has("sun"):
				b["sun"] = 1 if _sun(b["at"]) > 0.5 else 0
			_pic(n, "dust%d%d_%d" % [b["sun"], b["dust"], mini(8, int(float(b["t"]) / 0.5 * 9.0))], Vector2.ZERO)
		return
	var pic: String = b["pic"]
	if pic.begins_with("piece"):
		pic += "_%d" % (int(b["turn"]) % 6)
	elif pic.begins_with("rock"):
		pic += "_%d" % (int(b["turn"]) % 8)
	_pic(n, pic, Vector2(0, -float(b["z"])))


# --- each frame -----------------------------------------------------------------------------------------------------------------------------------------------------

## THE GAME'S OWN CRACKS UNDER A HARD TREAD OR A WORD (fx.gd `cracks`: black, three and four legs from one point, a spider on this floor) are taken up here, and the floor
## cracks there as it does everywhere else in his hall: in its joints.
func _no_spiders() -> void:
	var F = boss.mgr.fx
	if F == null or F.get("cracks") == null or F.cracks.is_empty():
		return
	var last := Vector2.INF
	for k in F.cracks:
		var at := Vector2(k["pts"][0], k["pts"][1])
		if at.distance_to(last) > 0.6:
			last = at
			var q := {"kind": "pit", "at": at, "t": 0.0, "life": 3.0, "heave": []}
			_broken(q, at, 2.6).trodden(at)
			q["floor"].shown()
			marks.append(q)
	F.cracks.clear()


## (what is broken fades at its end; the cleft trickles, grinds shut and is a seam)
func _wear(q: Dictionary, _dt: float) -> void:
	var n = q["floor"]
	n.modulate.a = clampf((float(q["life"]) - float(q["t"])) / 1.6, 0.0, 1.0)
	if q["kind"] != "furrow":
		return
	var shut := clampf((float(q["t"]) - CLOSES) / CLOSING, 0.0, 1.0)
	# (in jerks, as stone goes)
	n.turn(clock, lerpf(1.0, 0.1, floorf(shut * 9.0) / 9.0), 1.0 if shut <= 0.0 else 0.0)
	if shut > 0.0 and int(q["ground"]) < int(shut * 9.0):
		q["ground"] = int(q["ground"]) + 1
		var P: Array = q["pts"]
		for i in 3:
			var p: Vector2 = P[randi() % P.size()]
			_dust(p, 1, 0.3)
			_throw("chip%d" % (randi() % 12), p, Vector2.from_angle(randf() * TAU) * 0.8, randf_range(1.0, 2.4))


func _process(dt: float) -> void:
	if boss == null or not is_instance_valid(boss):
		return
	clock += dt
	_step_blocks(dt)
	_step_rocks(dt)
	_step_skim(dt)
	_step_bits(dt)
	if Signs.ON:
		_say_signs()
	_no_spiders()
	for q in marks.duplicate():
		q["t"] = float(q["t"]) + dt
		if q["kind"] == "arc" and int(q["thrown"]) < 10 and float(q["t"]) / float(q["open"]) * 10.0 > int(q["thrown"]):
			# (the chips where the hand is, the way it goes)
			var u := float(q["thrown"]) / 10.0
			q["thrown"] = int(q["thrown"]) + 1
			var a: float = float(q["a"]) + lerpf(float(q["from"]), float(q["to"]), u)
			var p: Vector2 = q["at"] + Vector2.from_angle(a) * float(q["r"])
			var go := Vector2.from_angle(a - PI / 2.0)
			for i in 3:
				_throw("chip%d" % (randi() % 12), p, go * randf_range(1.5, 5.0) + Vector2.from_angle(a) * randf_range(-0.5, 1.6), randf_range(2.0, 6.5))
			_dust(p, 2, 0.4)
		if q.get("floor") != null:
			_wear(q, dt)
		if float(q["t"]) >= float(q["life"]):
			_forget(q)
			marks.erase(q)
	if not is_same(h2.act, _last_act):
		_last_act = h2.act
		hot = []
		if h2.act == null or h2.act.get("id", "") != "wedge":
			drop_slab()
	if not slab.is_empty() and slab["node"] != null and is_instance_valid(slab["node"]):
		_see_through(slab["node"], dt)
		if slab.get("look") != null:
			slab["look"].turn(float(slab.get("sand", 0.0)), float(slab["run"]))
	if not ending.is_empty():
		_ending(dt)
	queue_redraw()


var _last_act = null


# --- his end ---------------------------------------------------------------------------------------------------------------------------------------------------------

## He turns away from the hero and walks back to the hole he came out of; steps in; it fits him. Last his eyes go out. A statue, for as long as the floor stands.
func over(m) -> void:
	_over = true
	hot = []
	drop_slab()
	for b in lying():
		b["t"] = maxf(float(b["t"]), LIES - randf_range(0.4, 1.6))
	var bed: Vector2 = h2.a1.get("bed", m.world)
	ending = {"how": "stands", "t": 0.0, "bed": bed, "to": bed + Vector2(0.0, -2.95), "front": bed + Vector2(0.0, 0.4)}


## Seconds from his last blow till he is a statue.
func ends_in() -> float:
	# (he stands, walks to before his hole, steps in, and is still: `_ending`)
	var bed: Vector2 = h2.a1.get("bed", boss.world)
	var far: float = boss.world.distance_to(bed + Vector2(0.0, 0.4))
	var sp := clampf(far / 4.4, 2.8, 6.5)
	return 0.9 + (far + 3.35) / sp + 5.2


func _ending(dt: float) -> void:
	var m = boss
	_see_him(m)
	ending["t"] = float(ending["t"]) + dt
	var t: float = ending["t"]
	match ending["how"]:
		"stands":
			if t > 0.9:
				ending["how"] = "goes"
				ending["t"] = 0.0
				# (from the far end of his hall in longer steps: five seconds at most)
				ending["pace"] = clampf(m.world.distance_to(ending["front"]) / 4.4, 2.8, 6.5)
				h2.snd(m, "turns")
		"goes", "in":
			var to: Vector2 = ending["front"] if ending["how"] == "goes" else ending["to"]
			var d: Vector2 = to - m.world
			var sp: float = ending.get("pace", 3.4)
			if d.length() < sp * dt or t > 9.0:
				m.world = to
				if ending["how"] == "goes":
					ending["how"] = "in"
					ending["t"] = 0.0
				else:
					ending["how"] = "turned"
					ending["t"] = 0.0
					m.face = Vector2(0, 1)
					h2.snd(m, "goes")
					h2.a1["hole"] = false
			else:
				h2._turn(m, d, dt, 1.0)
				m.world += d.normalized() * sp * dt
				var w0: float = h2.walked
				h2.walked += sp * dt / (float(h2.PACE["d"]) * float(h2.ROUND["d"]))
				# (each foot as it comes down; in his hole's mouth he climbs)
				for k in [0.02, 0.52]:
					if floorf(w0 - k) != floorf(h2.walked - k):
						h2.snd(m, "climb" if ending["how"] == "in" else "step")
						step(m, k > 0.5)
			m._place()
		"turned":
			if t >= 2.4 and not ending.has("out"):
				ending["out"] = true
				h2.snd(m, "eyes_out")
				_dust(m.world + Vector2(0.6, 0.6), 6, 1.0)
			# (a body is cleared away in the end; the statue stays as long as the floor does)
			if t > 8.0 and not ending.has("stone"):
				ending["stone"] = true
				var n := _among(m.world)
				var s := Sprite2D.new()
				for k in ["texture", "offset", "centered", "scale", "material", "modulate", "self_modulate", "position"]:
					s.set(k, m._sprite.get(k))
				n.add_child(s)


## The picture goes with him to his hole, his crown in it, and stays there till he is a statue.
func _see_him(m) -> void:
	var hero = m.mgr.hero
	if hero == null or not hero.alive or not hero.is_inside_tree() or ending.has("seen"):
		return
	if ending["how"] == "turned" and float(ending["t"]) > 5.6:
		ending["seen"] = true
	var to: Vector2 = Iso.to_screen(m.world.x, m.world.y) - hero.position
	if to.length() < 1100.0:
		hero.look_want = to + Vector2(0, -92)
		hero.look_pace = 3.0


func ending_shows(_m) -> Dictionary:
	match ending["how"]:
		"stands":
			return {"list": "idleD", "i": 0}
		"goes", "in":
			return h2._round("walk")
	return {"list": "nicheD", "i": h2.at_time("nicheD", ending["t"])}
