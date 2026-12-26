## THE MAP, PLAIN (his yes, 26 Dec 2026: “That’s great. One small change I only want things on the map to show when they been discovered.  So no boss until
## you’ve gotten close”): minimap.gd holds it, main.gd's top right corner shows it.
##   THE FLOOR HE HAS SEEN, one calm shape: a light line where a wall is; where the floor goes on unseen no line, it fades out in three steps. Lighter round him.
##   FOUR MARKS, tools/map_marks.py: he, an arrow the way he goes; the boss, a skull; a chest left behind, a box; the way home, a ring. NOTHING STANDS ON IT THAT
##     HAS NOT BEEN DISCOVERED: the skull once the boss himself has been in sight or one has come into his hall, till he falls; the box once the chest has been
##     seen, till it is opened; the ring once the light home is open and seen. What was seen stays, out of sight too, and with a run saved halfway (floor_keep.gd).
##   IN THE CORNER beside the pause button (`corner`), 112 by 78 dots, he in its middle; what is known and lies outside stands at the window's edge on its side.
##   LARGE (`large`; a tap on the corner's place, M, a controller's BACK): over the whole screen, he where he stands on it, the game a little darker, seen
##     through it. THE GAME GOES ON: no touch is taken but the one on the corner's place, which closes it (minimap.gd claims). A boss's entrance closes it.
##   HOW: a quad each and one small shader, which asks two masks of a texel a tile, both made soft here: the floor (once a floor, on a thread; again if its
##     tiles change), what he has seen (each tile as it is seen first; sent up only then).
## A dot is two of the screen's. The picture he said yes to, and how it was reckoned: docs/audit/2026-12-26/queue/the_map_plain.jpg and .py. Its check: check_plain_map.gd.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const MARKS := preload("res://assets/hud/map_marks.png")
const CELL := 24
const WAYS := 32
## (the third row of the sheet; the large ones three on)
const SIGN := {"boss": 0, "chest": 1, "home": 2}

const W := 112
const H := 78
## how many of the world's dots to one of the map's
const K := 25.0
const K_LARGE := 10.0
## how near its window's edge a mark may stand, dots
const EDGE := 9.0
const EDGE_LARGE := 12.0
## how much darker the game is under the large one
const DARKER := 0.38
## how often what is seen, and what is marked, is asked, seconds
const EVERY := 0.1

const LOOK := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ground : filter_linear, repeat_disable;
uniform sampler2D seen : filter_linear, repeat_disable;
uniform vec2 cells = vec2(1.0);
uniform vec2 box;
uniform float k;
uniform vec2 mid;
uniform vec2 ctr;
uniform vec2 him;
uniform float darker;
uniform float body;
uniform bool soft;
const vec3 FILL = vec3(64.0, 72.0, 140.0) / 255.0;
const vec3 NEAR = vec3(96.0, 108.0, 196.0) / 255.0;
const vec3 LINE = vec3(206.0, 212.0, 255.0) / 255.0;
const vec3 INK = vec3(10.0, 10.0, 30.0) / 255.0;
vec2 place(vec2 d) {
	vec2 q = (d + 0.5 - ctr + mid) * k / vec2(32.0, 16.0);
	return vec2(q.x + q.y, q.y - q.x) * 0.5;
}
float is_floor(vec2 d) { return texture(ground, place(d) / cells).r; }
float is_seen(vec2 d) { return texture(seen, place(d) / cells).r; }
bool known(vec2 d) { return is_floor(d) > 0.5 && is_seen(d) > 0.5; }
void fragment() {
	vec2 d = floor(UV * box);
	float o = is_floor(d);
	vec3 c = vec3(0.0);
	float a = darker;
	// (over what is there already: c is laid thick by a)
	if (o > 0.1) {
		float s = is_seen(d);
		vec3 top = FILL;
		float al = 0.0;
		if (o > 0.5 && s > 0.5) {
			bool wall = is_floor(d + vec2(1.0, 0.0)) <= 0.5 || is_floor(d - vec2(1.0, 0.0)) <= 0.5 || is_floor(d + vec2(0.0, 1.0)) <= 0.5 || is_floor(d - vec2(0.0, 1.0)) <= 0.5;
			top = wall ? LINE : distance(place(d), him) < 9.5 ? NEAR : FILL;
			al = wall ? 1.0 : body;
		} else if (o > 0.5) {
			al = s > 0.36 ? 0.62 : s > 0.24 ? 0.40 : s > 0.12 ? 0.20 : 0.0;
		} else if (s > 0.1 && (known(d + vec2(1.0, 0.0)) || known(d - vec2(1.0, 0.0)) || known(d + vec2(0.0, 1.0)) || known(d - vec2(0.0, 1.0)))) {
			top = INK;
			al = 0.6;
		}
		if (soft) {
			vec2 b = min(d, box - 1.0 - d);
			float e = min(b.x, b.y);
			al *= e < 2.0 ? 0.25 : e < 4.0 ? 0.5 : e < 6.0 ? 0.8 : 1.0;
		}
		c = top * al;
		a = a * (1.0 - al) + al;
	}
	COLOR = vec4(a > 0.0 ? c / a : c, COLOR.a * a);
}
"""


## One of the two: its quad, and the marks on it.
class View extends Control:
	var of
	var big := false
	var quad: ColorRect
	var mat: ShaderMaterial
	## (the map's dot that lies in its middle, and where in the window that is)
	var mid := Vector2.ZERO
	var ctr := Vector2.ZERO
	var box := Vector2.ZERO
	var _told := ""

	func _init(o, large: bool) -> void:
		of = o
		big = large
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		quad = ColorRect.new()
		quad.mouse_filter = Control.MOUSE_FILTER_IGNORE
		quad.show_behind_parent = true
		mat = ShaderMaterial.new()
		mat.shader = of.shader
		mat.set_shader_parameter("k", K_LARGE if big else K)
		mat.set_shader_parameter("body", 0.60 if big else 0.86)
		mat.set_shader_parameter("darker", DARKER if big else 0.0)
		mat.set_shader_parameter("soft", not big)
		quad.material = mat
		add_child(quad)
		visible = false

	## Laid at `at` (its parent's dots), `b` map dots large, he at `c` in it.
	func lay(at: Vector2, b: Vector2, c: Vector2, him: Vector2) -> void:
		position = at
		var k: float = K_LARGE if big else K
		# (the map goes by whole dots under him: its lines do not crawl)
		var m := Vector2((him.x - him.y) * 32.0 / k, (him.x + him.y) * 16.0 / k).round()
		var told := "%s %s %s %s %d" % [b, c, m, him.floor(), of.marked]
		if told == _told:
			return
		_told = told
		box = b
		mid = m
		ctr = c
		quad.size = b * 2.0
		mat.set_shader_parameter("box", b)
		mat.set_shader_parameter("mid", m)
		mat.set_shader_parameter("ctr", c)
		mat.set_shader_parameter("him", him)
		queue_redraw()

	func _draw() -> void:
		var k: float = K_LARGE if big else K
		var pad: float = EDGE_LARGE if big else EDGE
		for q in of.marks:
			var p: Vector2 = q[1]
			var off := Vector2((p.x - p.y) * 32.0 / k, (p.x + p.y) * 16.0 / k) - mid
			# (outside the window: at its edge, on its side)
			var lo := Vector2(pad, pad) - ctr
			var hi := box - Vector2(pad, pad) - ctr
			var f := 1.0
			for i in 2:
				if off[i] < lo[i] or off[i] > hi[i]:
					f = minf(f, maxf(0.0, (hi[i] if off[i] > 0.0 else lo[i]) / off[i]))
			_stamp(ctr + off * f, Vector2((SIGN[q[0]] + (3 if big else 0)) * CELL, 2 * CELL))
		_stamp(ctr, Vector2(of.way * CELL, CELL if big else 0))

	func _stamp(at: Vector2, from: Vector2) -> void:
		draw_texture_rect_region(MARKS, Rect2(at.round() * 2.0 - Vector2(CELL, CELL), Vector2(CELL, CELL) * 2.0), Rect2(from, Vector2(CELL, CELL)))


var main
var shader: Shader
var small: View
var over: View
var large := false
## ([what, where on the floor], he himself apart; `marked`: counted up whenever they, or the way he goes, are other than they were)
var marks: Array = []
var marked := 0
var way := 0
## (where the floor's boss was last seen, null till he has been: kept with a run saved halfway)
var boss_at = null

var _map = null
var _tiles := PackedByteArray()
var _had := PackedByteArray()
var _soft := PackedFloat32Array()
var _bytes := PackedByteArray()
var _seen: ImageTexture = null
var _task := -1
var _made := {}
var _in := 0.0
var _tiles_in := 0.0
var _was := Vector2.ZERO
var _go := Vector2.ZERO
static var _white: ImageTexture = null


func _init(host: Control) -> void:
	main = host.main
	shader = Shader.new()
	shader.code = LOOK
	small = View.new(self, false)
	small.show_behind_parent = true
	over = View.new(self, true)
	host.add_child(small)
	host.add_child(over)


# --- what is known ---

## How much of a tile's own weight falls on one beside it (sigma `s`), up to three off.
static func _bell(s: float) -> PackedFloat32Array:
	var o := PackedFloat32Array()
	var all := 0.0
	for i in range(-3, 4):
		o.append(exp(-i * i / (2.0 * s * s)))
		all += o[-1]
	for i in 7:
		o[i] /= all
	return o


## (on a thread) The floor of `tiles`, soft: a byte a tile.
static func _ground(tiles: PackedByteArray, w: int, h: int, into: Dictionary) -> void:
	var f := _bell(0.9)
	var a := PackedFloat32Array()
	a.resize(w * h)
	var b := PackedFloat32Array()
	b.resize(w * h)
	var o := PackedByteArray()
	o.resize(w * h)
	var held := PackedByteArray()
	held.resize(h)
	for y in h:
		for x in w:
			if tiles[y * w + x] == 1:
				held[y] = 1
				for i in range(maxi(-3, -x), mini(3, w - 1 - x) + 1):
					a[y * w + x + i] += f[i + 3]
	for y in h:
		if held[y] == 0:
			continue
		for i in range(maxi(-3, -y), mini(3, h - 1 - y) + 1):
			var g := f[i + 3]
			for x in w:
				var v := a[y * w + x]
				if v > 0.0:
					b[(y + i) * w + x] += v * g
	for i in w * h:
		if b[i] > 0.0:
			o[i] = mini(255, roundi(b[i] * 255.0))
	into["bytes"] = o


## Another floor, or this one's ground other than it was.
func _floor(map, fresh: bool) -> void:
	_wait()
	_tiles = map.tiles.duplicate()
	_made = {"w": map.w, "h": map.h}
	_task = WorkerThreadPool.add_task(_ground.bind(_tiles, map.w, map.h, _made))
	if not fresh:
		return
	_map = map
	marks = []
	marked += 1
	boss_at = null
	large = false
	_go = Vector2.ZERO
	_was = main.hero.world
	_had = PackedByteArray()
	_had.resize(map.w * map.h)
	_soft = PackedFloat32Array()
	_soft.resize(map.w * map.h)
	_bytes = PackedByteArray()
	_bytes.resize(map.w * map.h)
	_seen = null
	for v in [small, over]:
		v.visible = false
		v.mat.set_shader_parameter("ground", null)


func _wait() -> void:
	if _task >= 0:
		WorkerThreadPool.wait_for_task_completion(_task)
		_task = -1


## (the game shut, or the map gone, while the thread is at work)
func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		if _task >= 0:
			WorkerThreadPool.wait_for_task_completion(_task)


## What he has seen since it was last asked, laid into the mask.
func _look() -> void:
	var s = main.sight
	if s == null or s.map != _map or s.all:
		if _white == null:
			var one := Image.create(1, 1, false, Image.FORMAT_R8)
			one.fill(Color.WHITE)
			_white = ImageTexture.create_from_image(one)
		if _seen != _white:
			_seen = _white
			_tell_seen()
		return
	if s.explored == _had and _seen != null:
		return
	var w: int = _map.w
	var h: int = _map.h
	var f := _bell(1.1)
	# (what is new lies round him; or, a run taken up again, anywhere)
	var x := floori(main.hero.world.x)
	var y := floori(main.hero.world.y)
	for r in [Rect2i(x - 13, y - 13, 27, 27).intersection(Rect2i(0, 0, w, h)), Rect2i(0, 0, w, h)]:
		for ty in range(r.position.y, r.end.y):
			for tx in range(r.position.x, r.end.x):
				var i := ty * w + tx
				if s.explored[i] == _had[i]:
					continue
				var by := 1.0 if s.explored[i] == 1 else -1.0
				_had[i] = s.explored[i]
				for v in range(maxi(-3, -ty), mini(3, h - 1 - ty) + 1):
					var g := f[v + 3] * by
					for u in range(maxi(-3, -tx), mini(3, w - 1 - tx) + 1):
						var n := i + v * w + u
						_soft[n] += f[u + 3] * g
						_bytes[n] = clampi(roundi(_soft[n] * 255.0), 0, 255)
		if s.explored == _had:
			break
	var im := Image.create_from_data(w, h, false, Image.FORMAT_R8, _bytes)
	if _seen == null or _seen == _white:
		_seen = ImageTexture.create_from_image(im)
		_tell_seen()
	else:
		_seen.update(im)


func _tell_seen() -> void:
	for v in [small, over]:
		v.mat.set_shader_parameter("seen", _seen)


func _seen_at(p: Vector2) -> bool:
	return main.sight == null or main.sight.seen_at(p)


# --- what stands on it ---

## The floor's boss, where he stands (the one with the most life, where there are two; a helper of his is none); null, none or fallen.
func _boss():
	var best = null
	if main._monsters != null:
		for m in main._monsters.list:
			if is_instance_valid(m) and m.boss and not m.dead and (best == null or m.max_life > best.max_life):
				best = m
	return best


## Whether the boss is before his eyes: his tile in sight now, and he not hidden there (sight.gd: a roof over him, his entrance has him not there yet).
func _in_sight(m) -> bool:
	if m.get_meta("cine_unseen", false) or m.get_meta("row_hidden", false):
		return false
	var s = main.sight
	if s == null or s.all:
		return true
	var x := floori(m.world.x)
	var y := floori(m.world.y)
	return x >= 0 and y >= 0 and x < _map.w and y < _map.h and s.visible_now[y * _map.w + x] == 1


func _in_his_hall() -> bool:
	var p: Vector2 = main.hero.world
	for r in _map.rooms:
		if str(r.get("kind", "")) == "boss" and Rect2(r["x"], r["y"], r["w"], r["h"]).has_point(p):
			return true
	return false


func _marks() -> Array:
	var out: Array = []
	if main.is_home(main.place):
		if main.town != null and is_instance_valid(main.town) and main.town.portal != null:
			out.append(["home", Vector2(main.town.portal.at.x, main.town.portal.at.y)])
		return out
	for p in _map.props:
		if p["kind"] == "chest" and int(p["state"]) == 0:
			if _seen_at(Vector2(float(p["tx"]), float(p["ty"]))):
				out.append(["chest", Vector2(float(p["x"]), float(p["y"]))])
	var b = _boss()
	if b == null:
		boss_at = null
	elif _in_sight(b) or _in_his_hall():
		boss_at = b.world
	if boss_at != null:
		out.append(["boss", boss_at])
	var w = main.home_way
	if w != null and is_instance_valid(w) and w.open() and _seen_at(w.at):
		out.append(["home", w.at])
	return out


## Which of the arrow's ways: where he goes, or, standing, where he looks.
func _turn(dt: float) -> void:
	var h = main.hero
	var step: Vector2 = h.world - _was
	_was = h.world
	var to: Vector2 = h.face
	if dt > 0.0 and step.length() / dt > 0.6 and step.length() < 2.0:
		to = step
	if to == Vector2.ZERO:
		return
	to = to.normalized()
	_go = to if _go == Vector2.ZERO else _go.lerp(to, 1.0 - exp(-dt * 16.0))
	var on := Vector2((_go.x - _go.y) * 2.0, _go.x + _go.y)
	if on.length() < 0.05:
		return
	var n := posmod(roundi(atan2(on.x, -on.y) / TAU * WAYS), WAYS)
	if n != way:
		way = n
		marked += 1


# --- frame by frame ---

## `at`: the corner's place (minimap.gd's own dots, two of the screen's each); `room`: whether the corner may be drawn; `under`: a panel is up over all.
func frame(dt: float, at: Vector2, room: bool, under: bool) -> void:
	var map = main.map
	if map == null or main.hero == null:
		small.visible = false
		over.visible = false
		return
	if map != _map:
		_floor(map, true)
	if _task >= 0:
		if WorkerThreadPool.is_task_completed(_task):
			_wait()
			var im := Image.create_from_data(_made["w"], _made["h"], false, Image.FORMAT_R8, _made["bytes"])
			var tex := ImageTexture.create_from_image(im)
			for v in [small, over]:
				v.mat.set_shader_parameter("ground", tex)
				v.mat.set_shader_parameter("cells", Vector2(_made["w"], _made["h"]))
			_made["up"] = true
	_in -= dt
	if _in <= 0.0:
		_in = EVERY
		_look()
		var m := _marks()
		if m != marks:
			marks = m
			marked += 1
		_tiles_in -= EVERY
		if _tiles_in <= 0.0 and _task < 0:
			_tiles_in = 1.0
			if map.tiles != _tiles:
				_floor(map, false)
	if large and _must_close():
		large = false
	var ready := _made.has("up") or _seen != null and small.mat.get_shader_parameter("ground") != null
	small.visible = ready and room and not large
	over.visible = ready and large and not under
	if not small.visible and not over.visible:
		return
	if not under:
		_turn(dt)
	if small.visible:
		small.lay(at * 2.0, Vector2(W, H), Vector2(W / 2, H / 2 + 2), main.hero.world)
	if over.visible:
		var host: Control = over.get_parent()
		var view: Vector2 = host.get_viewport_rect().size
		over.lay(-host.global_position, (view / 2.0).ceil(), (main.hero.get_global_transform_with_canvas().origin / 2.0).round(), main.hero.world)


## A boss's entrance, a film that walks him, his fall, town: the large map goes. (A boss at his work, waiting for him, is no entrance yet: boss_cine.gd `waiting`.)
func _must_close() -> bool:
	if main.is_home(main.place) or not main.hero.alive or main.hero.scene_pace > 0.0:
		return true
	var c = preload("res://scripts/boss_cine.gd")._on
	if c != null and is_instance_valid(c) and not c.waiting:
		return true
	c = preload("res://scripts/act1/unfinished_cine.gd")._on
	return c != null and is_instance_valid(c)


# --- kept with a run saved halfway (floor_keep.gd) ---

func kept() -> Array:
	return [] if boss_at == null else [boss_at.x, boss_at.y]


func put_back(k) -> void:
	if k is Array and k.size() == 2:
		if main.map != _map:
			_floor(main.map, true)
		boss_at = Vector2(float(k[0]), float(k[1]))
