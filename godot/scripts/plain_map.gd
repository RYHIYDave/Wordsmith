## THE MAP, PLAIN (his yes, 26 Dec 2026: “That’s great. One small change I only want things on the map to show when they been discovered.  So no boss until
## you’ve gotten close”): minimap.gd holds it, main.gd's top right corner shows it.
##   THE FLOOR HE HAS SEEN, one calm shape: a light line where a wall is; where the floor goes on unseen no line, it fades out in three steps. Lighter round him.
##   SEVEN MARKS, tools/map_marks.py: the Meldstone, from the moment it stands till it is taken, and while he carries it the way home, seen or not (guide.gd stone_step); he, an arrow the way he goes; the boss, a skull; a chest left behind, a box; the way home, a ring; a gate's lever; the Muffled Bell, a bell, once
##     he has come by where his way is nearest to it, or seen it, till it is struck (act2/bells.gd). NOTHING STANDS ON IT THAT
##     HAS NOT BEEN DISCOVERED: the skull once the boss himself has been in sight or one has come into his hall, till he falls; the box once the chest has been
##     seen, till it is opened; the ring once the light home is open and seen; the lever of a gate that is down once he has stood at the gate or seen the lever,
##     till it is pulled. What was seen stays, out of sight too, and with a run saved halfway (floor_keep.gd).
##   IN THE CORNER beside the pause button (`corner`), 112 by 78 dots, he in its middle; the skull, the ring and the lever, known and outside it, stand at the window's
##     edge on their side; a chest stands only where it is.
##   A ROOM READS AS A ROOM (`cleaned`): what stands ON the floor (a pillar, a row of benches, a hedge, a small pool, a gutter) is floor on the map; a door's
##     jamb and a niche of one tile are smoothed off; a way one tile broad is drawn three broad; a scrap under SCRAP tiles is not drawn. NOTHING IS EVER JOINED
##     THAT IS NOT, NOR PARTED: no tile is turned over that would (`_free`); each laying is proved in check_plain_map.gd --part=clean.
##   LARGE (`large`; a tap on the corner's place, M, a controller's BACK): over the whole screen, he where he stands on it, the game a little darker, seen
##     through it. THE GAME GOES ON: no touch is taken but the one on the corner's place, which closes it (minimap.gd claims). A boss's entrance closes it.
##   HOW: a quad each and one small shader, which asks two masks of a texel a tile, both made soft here: the floor (once a floor, on a thread; again if its
##     tiles change), what he has seen (each tile as it is seen first; sent up only then).
## A dot is two of the screen's. The picture he said yes to, and how it was reckoned: docs/audit/2026-12-26/queue/the_map_plain.jpg and .py. Its check: check_plain_map.gd.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Doors := preload("res://scripts/doors.gd")
const MARKS := preload("res://assets/hud/map_marks.png")
const CELL := 28
const WAYS := 32
## (the third row of the sheet; the large ones three on)
const SIGN := {"boss": 0, "chest": 1, "home": 2, "lever": 3, "bell": 4, "stone": 5}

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
## what stands on the floor, at most so many tiles; a scrap of floor, fewer than so many
const STANDS := 6
const SCRAP := 8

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
			if q[0] == "chest" and (off.x < lo.x or off.x > hi.x or off.y < lo.y or off.y > hi.y):
				continue
			for i in 2:
				if off[i] < lo[i] or off[i] > hi[i]:
					f = minf(f, maxf(0.0, (hi[i] if off[i] > 0.0 else lo[i]) / off[i]))
			_stamp(ctr + off * f, Vector2((SIGN[q[0]] + (SIGN.size() if big else 0)) * CELL, 2 * CELL))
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
## (what he has seen, a byte a tile: sight.gd's as it was last asked; the cleaned floor; which tiles of it are drawn; which are in the mask)
var _clean := PackedByteArray()
var _drawn := PackedByteArray()
var _laid := PackedByteArray()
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
static var _spread := PackedFloat32Array()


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


## The eight round a tile, one after another; the sides are the odd ones.
static func _round(w: int) -> PackedInt32Array:
	return PackedInt32Array([-w - 1, -w, -w + 1, 1, w + 1, w, w - 1, -1])


## Whether tile `i` may be turned over, floor to wall or wall to floor, and nothing round it be joined or parted by it: the floor at its sides is all one.
static func _free(f: PackedByteArray, i: int, r: PackedInt32Array) -> bool:
	var runs := 0
	for k in [1, 3, 5, 7]:
		if f[i + r[k]] == 1 and not (f[i + r[k - 1]] == 1 and f[i + r[(k + 6) % 8]] == 1):
			runs += 1
	return runs == 1


## The floor as the map has it: 1 a tile of it, of the floor's own `tiles` (1 floor, 3 water or a drop).
static func cleaned(tiles: PackedByteArray, w: int, h: int) -> PackedByteArray:
	var f := PackedByteArray()
	f.resize(w * h)
	for i in w * h:
		if tiles[i] == 1:
			f[i] = 1
	var r := _round(w)
	# WHAT STANDS ON IT. Every piece of what is no floor is gone over from the floor's side; one that comes to more than LARGE, or to the map's edge, is wall.
	const LARGE := 260
	var known := PackedByteArray()
	known.resize(w * h)
	var built := ragged(tiles, w, h) < 0.4
	for y in range(1, h - 1):
		for x in range(1, w - 1):
			var i := y * w + x
			if f[i] == 1 or known[i] == 1 or f[i - 1] == 0:
				continue
			var all := PackedInt32Array([i])
			known[i] = 1
			var k := 0
			var wall := false
			var lo := Vector2i(x, y)
			var hi := lo
			var water := true
			while k < all.size() and not wall:
				var q := all[k]
				k += 1
				var qx := q % w
				var qy := q / w
				if qx < 2 or qy < 2 or qx > w - 3 or qy > h - 3 or all.size() > LARGE:
					wall = true
					break
				lo = Vector2i(mini(lo.x, qx), mini(lo.y, qy))
				hi = Vector2i(maxi(hi.x, qx), maxi(hi.y, qy))
				water = water and tiles[q] == 3
				for d in r:
					if f[q + d] == 0:
						if known[q + d] == 0:
							known[q + d] = 1
							all.append(q + d)
						elif known[q + d] == 2:
							wall = true
							break
			if wall:
				for q in all:
					known[q] = 2
				continue
			var size := hi - lo + Vector2i.ONE
			var on := all.size() <= STANDS and maxi(size.x, size.y) <= 4
			# (one tile thick, all of it, in a built place: benches, hedges. Two thick: a gutter of water)
			if not on and (built or water):
				on = true
				for q in all:
					var thick := false
					for c in [[1, w, w + 1], [-1, w, w - 1], [1, -w, 1 - w], [-1, -w, -w - 1]]:
						if f[q + c[0]] == 0 and f[q + c[1]] == 0 and f[q + c[2]] == 0:
							thick = true
					if thick and water:
						# (no square of three by three of it)
						thick = false
						for c in range(9):
							var o := q - c % 3 - (c / 3) * w
							var full := true
							for e in 9:
								if f[o + e % 3 + (e / 3) * w] == 1:
									full = false
									break
							if full:
								thick = true
								break
					if thick:
						on = false
						break
			if on:
				for q in all:
					f[q] = 1
	# A WAY ONE TILE BROAD: three
	var g := f.duplicate()
	for y in range(3, h - 3):
		for x in range(3, w - 3):
			var i := y * w + x
			if f[i] == 0:
				continue
			for a in [1, w]:
				if f[i + a] == 0 and f[i - a] == 0:
					for s in [a, -a]:
						if f[i + s * 2] == 0 and g[i + s] == 0 and _free(g, i + s, r):
							g[i + s] = 1
	# WHAT JUTS OUT BY ONE TILE: a jamb, a buttress, up to three broad, floor; a niche, up to two broad, wall; twice
	for n in 2:
		g = _jut(g, w, h, 0, 3, r)
		g = _jut(g, w, h, 1, 2, r)
	# SCRAPS
	var seen_ := PackedByteArray()
	seen_.resize(w * h)
	for i in w * h:
		if g[i] == 0 or seen_[i] == 1:
			continue
		var all := PackedInt32Array([i])
		seen_[i] = 1
		var k := 0
		while k < all.size():
			var q := all[k]
			k += 1
			for d in [1, -1, w, -w]:
				var o: int = q + d
				if o >= 0 and o < w * h and g[o] == 1 and seen_[o] == 0:
					seen_[o] = 1
					all.append(o)
		if all.size() < SCRAP:
			for q in all:
				g[q] = 0
	return g


## How much of the floor's edge is corners: a built place has few (under 0.35), rock and wood are all corners.
static func ragged(tiles: PackedByteArray, w: int, h: int) -> float:
	var edge := 0
	var corners := 0
	for y in range(h - 1):
		for x in range(w - 1):
			var i := y * w + x
			var a := int(tiles[i] == 1)
			var b := int(tiles[i + 1] == 1)
			var c := int(tiles[i + w] == 1)
			if a != b:
				edge += 1
			if a != c:
				edge += 1
			var n := a + b + c + int(tiles[i + w + 1] == 1)
			if n == 1 or n == 3:
				corners += 1
	return float(corners) / maxi(1, edge)


## What juts out by one tile, at most `wide` broad: `what` 0, wall into the floor; 1, floor into the wall.
static func _jut(f: PackedByteArray, w: int, h: int, what: int, wide: int, r: PackedInt32Array) -> PackedByteArray:
	var g := f.duplicate()
	for back in [1, w, -1, -w]:
		var on: int = w if absi(back) == 1 else 1
		for y in range(5, h - 5):
			for x in range(5, w - 5):
				var i := y * w + x
				if f[i] != what or f[i - on] == what or f[i + back] != what or f[i - back] == what:
					continue
				var n := 1
				while n <= wide and f[i + on * n] == what:
					n += 1
				if n > wide:
					continue
				var held := int(f[i - on + back] == what) + int(f[i + on * n + back] == what)
				if held < (2 if n == 1 or what == 1 else 1):
					continue
				var all := true
				for k in n:
					if f[i + on * k + back] != what or f[i + on * k - back] == what:
						all = false
						break
				if not all:
					continue
				for k in n:
					if g[i + on * k] == what and _free(g, i + on * k, r):
						g[i + on * k] = 1 - what
	return g


## (on a thread) The floor of `tiles`, cleaned, and soft: a byte a tile. A built place keeps its corners, rock is drawn rounder. The thinnest wall and the
## thinnest way are never smoothed away.
static func _ground(tiles: PackedByteArray, w: int, h: int, into: Dictionary) -> void:
	var c := cleaned(tiles, w, h)
	var f := _bell(1.15 if ragged(tiles, w, h) > 0.4 else 0.62)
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
			if c[y * w + x] == 1:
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
		var v := maxf(b[i], 0.62) if c[i] == 1 else minf(b[i], 0.38)
		if v > 0.0:
			o[i] = mini(255, roundi(v * 255.0))
	into["clean"] = c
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
	_clean = PackedByteArray()
	_blank()
	_seen = null
	for v in [small, over]:
		v.visible = false
		v.mat.set_shader_parameter("ground", null)


## Nothing seen yet.
func _blank() -> void:
	var n: int = _map.w * _map.h
	for a in [_had, _drawn, _laid, _bytes]:
		a.resize(n)
		a.fill(0)
	_soft.resize(n)
	_soft.fill(0.0)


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
	if _clean.is_empty() or (s.explored == _had and _seen != null):
		return
	var w: int = _map.w
	var h: int = _map.h
	# (what is new lies round him; or, a run taken up again, anywhere)
	var x := floori(main.hero.world.x)
	var y := floori(main.hero.world.y)
	var fresh := PackedInt32Array()
	for r in [Rect2i(x - 13, y - 13, 27, 27).intersection(Rect2i(0, 0, w, h)), Rect2i(0, 0, w, h)]:
		for ty in range(r.position.y, r.end.y):
			for i in range(ty * w + r.position.x, ty * w + r.end.x):
				if s.explored[i] == _had[i]:
					continue
				if s.explored[i] == 0:
					# (less than there was: another's eyes, or a check's: all of it anew)
					_blank()
					_look.call_deferred()
					return
				_had[i] = 1
				if _clean[i] == 1:
					fresh.append(i)
		if s.explored == _had:
			break
	for i in fresh:
		if _drawn[i] == 0:
			_piece(i, w)
	var im := Image.create_from_data(w, h, false, Image.FORMAT_R8, _bytes)
	if _seen == null or _seen == _white:
		_seen = ImageTexture.create_from_image(im)
		_tell_seen()
	else:
		_seen.update(im)


## A tile of the floor seen for the first time: drawn, with whatever of what he has seen hangs together with it, if that is a scrap no more.
func _piece(from: int, w: int) -> void:
	var all := PackedInt32Array([from])
	var met := {from: true}
	var whole := false
	var k := 0
	while k < all.size():
		var q := all[k]
		k += 1
		for d in [1, -1, w, -w]:
			var o: int = q + d
			if o < 0 or o >= _clean.size() or _clean[o] == 0 or met.has(o):
				continue
			if _drawn[o] == 1:
				whole = true
			elif _had[o] == 1:
				met[o] = true
				all.append(o)
	if not whole and all.size() < SCRAP:
		return
	for q in all:
		_drawn[q] = 1
	var r := _round(w)
	for q in all:
		_lay(q, w)
		for d in r:
			var o: int = q + d
			if o < 0 or o >= _clean.size() or _laid[o] == 1:
				continue
			# (a wall beside it; what stands on the floor there; a tile that no look of his fell on, floor he has seen on all sides of it)
			if _clean[o] == 0 or _tiles[o] != 1:
				_drawn[o] = _clean[o]
				_lay(o, w)
			elif _had[o] == 0 and _shut_in(o, w):
				_drawn[o] = 1
				_lay(o, w)


func _shut_in(i: int, w: int) -> bool:
	for d in [1, -1, w, -w]:
		var o: int = i + d
		if o < 0 or o >= _clean.size() or (_clean[o] == 1 and _drawn[o] == 0):
			return false
	return true


## A tile into the mask, soft.
func _lay(i: int, w: int) -> void:
	if _laid[i] == 1:
		return
	_laid[i] = 1
	if _spread.is_empty():
		_spread = _bell(1.1)
	var x := i % w
	var y := i / w
	var h := _laid.size() / w
	for v in range(maxi(-3, -y), mini(3, h - 1 - y) + 1):
		var g := _spread[v + 3]
		for u in range(maxi(-3, -x), mini(3, w - 1 - x) + 1):
			var n := i + v * w + u
			_soft[n] += _spread[u + 3] * g
			_bytes[n] = mini(255, roundi(_soft[n] * 255.0))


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
	# (GATE LEVERS NOBODY CAN MISS, lever_names.gd: once its lever has been seen, or he has stood at its closed gate; gone as it is pulled)
	for p in Doors.levers_waiting(_map):
		var at := Vector2(float(p["x"]), float(p["y"]))
		if _seen_at(at) or Doors.gates_of(_map, p).any(func(d): return d.get("told", false)):
			out.append(["lever", at])
	var B = main.bells
	if B != null and is_instance_valid(B) and B.phase == "asleep" and (B.known or B.marked()):
		out.append(["bell", Vector2(B.D["plan"]["muffled"]["x"], B.D["plan"]["muffled"]["y"])])
	var b = _boss()
	if b == null:
		boss_at = null
	elif _in_sight(b) or _in_his_hall():
		boss_at = b.world
	if boss_at != null:
		out.append(["boss", boss_at])
	var w = main.home_way
	var stone = main.guide.stone_at() if main.guide != null else null
	if stone != null:
		out.append(["stone", stone])
	if w != null and is_instance_valid(w) and w.open() and (_seen_at(w.at) or main.guide != null and main.guide.stone_step() == "carry"):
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
			_clean = _made["clean"]
			_blank()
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
			_tiles_in = 0.5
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
