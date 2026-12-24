## Something in flight at the hero (monsters.gd moves it): a bone arrow, one of the Warden's bolts (a pink glow: the enemy's),
## the marksman's great arrow, or the Boneward's spear. The great arrow and the spear are drawn as the game draws them
## (art/mob_shots.ts); the bone arrow as render.ts draws a monster's arrow; the bolt as its ball of light (art/icons.ts orbFrame).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Perils := preload("res://scripts/perils.gd")
## (art/mkit.ts FLAME: the enemy's pink, gold and white-gold)
const F2 := Color("#ff4f8a")
const F3 := Color("#ffb070")
const F4 := Color("#fff0a0")

var dir := Vector2.RIGHT
var look := "arrow"
## (a ball of light's element, and its size in the rules: twice as big over 0.4 round: render.ts)
var el := "phys"
var r := 0.2
## (the balls of light's pictures: tools/godot_orbs.ts)
static var _orbs := {}
static var _orb_tex: Texture2D
## (the Boneward's spear: how high it flies over the floor, the game's pixels: render/mob_world.ts spearHeight)
var high := 0.0
## (the great arrow's sparks go by the clock)
var _t := 0.0


func _process(dt: float) -> void:
	if look == "great" or look == "bolt" or look == "iron":
		_t += dt
		queue_redraw()


## (art/icons.ts orbFrame, as tools/godot_orbs.ts wrote them) The picture of frame `f` of an element's orb: [rect, anchor].
static func _orb(e: String, f: int) -> Array:
	if _orbs.is_empty():
		_orb_tex = load("res://assets/fx/orbs.png")
		for o in JSON.parse_string(FileAccess.get_file_as_string("res://assets/fx/orbs.json")):
			_orbs[o["key"]] = [Rect2(o["x"], o["y"], o["w"], o["h"]), Vector2(o["ax"], o["ay"])]
	return _orbs.get("orb:%s:%d" % [e, f], _orbs.get("orb:phys:%d" % f, []))


## So many of the game's pixels laid at a point (game pixels from this node), `w` by `h`.
func _dot(at: Vector2, w: int, h: int, c: Color) -> void:
	draw_rect(Rect2(at.x * 2.0, at.y * 2.0, w * 2.0, h * 2.0), c)


## A line of the game's pixels from one point to another (game pixels from this node), every one of it (art/mob_shots.ts line).
func _px_line(from: Vector2, to: Vector2, c: Color) -> void:
	var x0 := roundi(from.x)
	var y0 := roundi(from.y)
	var x1 := roundi(to.x)
	var y1 := roundi(to.y)
	var dx := absi(x1 - x0)
	var dy := -absi(y1 - y0)
	var sx := 1 if x0 < x1 else -1
	var sy := 1 if y0 < y1 else -1
	var err := dx + dy
	for n in 600:
		draw_rect(Rect2(x0 * 2.0, y0 * 2.0, 2.0, 2.0), c)
		if x0 == x1 and y0 == y1:
			break
		var e2 := 2 * err
		if e2 >= dy:
			err += dy
			x0 += sx
		if e2 <= dx:
			err += dx
			y0 += sy


func _draw() -> void:
	var s := Iso.to_screen(dir.x, dir.y).normalized()
	var lift := Vector2(0, -36)
	match look:
		"iron":
			_iron(s)
		"bolt":
			# (THE GAME'S OWN, render.ts: a hostile shot that is not an arrow is a ball of light of its element, 10 game pixels over
			# the floor, turning at twelve frames a second; twice the size where it is over 0.4 round)
			var o := _orb(el, int(_t * 12.0) % 3)
			if not o.is_empty():
				var k := 2.0 if r > 0.4 else 1.0
				var src: Rect2 = o[0]
				draw_texture_rect_region(_orb_tex, Rect2(Vector2(0, -20.0) - o[1] * k, src.size * k), src)
		"great":
			# (THE GAME'S OWN, art/mob_shots.ts drawGreatArrow: its head over this point of the floor, 14 game pixels up
			# (defs.ts AIM.z), flying the way it goes: its shadow on the floor; behind it a long streak of light, white-gold
			# to pink, fading; its dark shaft (GREAT_SHAFT), its pink fletching, its head burning gold; sparks shed behind it)
			var u := s
			var top := -14.0
			_px_line(-u * 14.0, Vector2.ZERO, Color(Color("#07050a"), 0.35))
			for d in 40:
				var k := d / 40.0
				_dot(Vector2(roundf(-u.x * (6 + d)), roundf(top - u.y * (6 + d))), 1, 2 if d < 14 else 1, Color(F4 if k < 0.25 else (F3 if k < 0.6 else F2), (1.0 - k) * 0.85))
			_px_line(-u * 13.0 + Vector2(0, top + 1.0), -u * 2.0 + Vector2(0, top + 1.0), Color("#16133a"))
			_px_line(-u * 13.0 + Vector2(0, top), -u * 2.0 + Vector2(0, top), Color("#4a4494"))
			_dot(Vector2(roundf(-u.x * 12.0), roundf(top - u.y * 12.0) - 1.0), 1, 1, F2)
			_dot(Vector2(roundf(-u.x * 11.0), roundf(top - u.y * 11.0) + 1.0), 1, 1, F2)
			_dot(Vector2(roundf(-u.x * 2.0), roundf(top - u.y * 2.0)), 2, 2, F3)
			_dot(Vector2(-1.0, roundf(top - 1.0)), 3, 2, F4)
			for i in 6:
				var life := fposmod(_t * 5.0 + Perils._hash(i, 1, 81), 1.0)
				var far := 8.0 + life * 26.0
				var off := (Perils._hash(i, 2, 81) - 0.5) * 6.0 * life
				_dot(Vector2(roundf(-u.x * far - u.y * off), roundf(top - u.y * far + u.x * off * 0.5 + life * 4.0)), 1, 1, Color(F4 if life < 0.4 else F3, 1.0 - life))
		"spear":
			# (THE GAME'S OWN, art/mob_shots.ts drawSpearShot: its middle over this point of the floor and `high` over it, flying
			# the way it goes: its shadow on the floor under it, a faint streak of air behind it, its shaft and its iron head,
			# its point bright)
			var h := Iso.to_screen(dir.x * 0.435, dir.y * 0.435) / 2.0
			var up := Vector2(0, -high)
			_px_line(-h, h, Color(Color("#07050a"), 0.4))
			_px_line(-h * 2.2 + up, -h + up, Color(Color("#6e68cc"), 0.35))
			_px_line(-h + up + Vector2(0, 1), h + up + Vector2(0, 1), Color("#2a2466"))
			_px_line(-h + up, h + up, Color("#6e68cc"))
			var hd := (-h).lerp(h, 0.78) + up
			_px_line(hd + Vector2(0, 1), h + up + Vector2(0, 1), Color("#1c1a3a"))
			_px_line(hd, h + up, Color("#7672b0"))
			draw_rect(Rect2(roundf(h.x + up.x) * 2.0, roundf(h.y + up.y) * 2.0, 2.0, 2.0), Color("#fff0a0"))
		_:
			# (THE GAME'S OWN, render.ts: a monster's arrow 10 game pixels over the floor, flying the way it goes: its bone shaft
			# six pixels long (P.bn3), its head two pixels of the enemy's red (P.bl4), and its faint shadow on the floor under it)
			var u := s
			_px_line(Vector2(roundf(-u.x * 6.0), roundf(-10.0 - u.y * 6.0)), Vector2(0, -10), Color("#d4cbb0"))
			_dot(Vector2(0, -10), 2, 2, Color("#e03c44"))
			_dot(Vector2(-2, 0), 4, 1, Color(Color("#07050a"), 0.35))


## A SHARD OF TORN IRON (the Warden drawn anew, his bolts: act1/warden2.gd): a jagged splinter, dark, turning end over end as it flies the
## way it goes, a violet edge where its turning takes the light, its shadow on the floor under it, a short torn streak behind. As big as
## the ball of light it is in place of, as high over the floor, struck and stopped by the same rules. Its edge is laid over the dark too, so
## that it is seen coming wherever it is.
const SHARD := [Vector2(-15, -2), Vector2(-9, -8), Vector2(-4, -5.5), Vector2(4, -9.5), Vector2(8, -4), Vector2(18, 0.5), Vector2(8, 4.5), Vector2(3, 9), Vector2(-3, 5), Vector2(-10, 7.5)]
var _edge: Node2D
var _rim: Array = []


func _iron(s: Vector2) -> void:
	if _edge == null:
		_edge = Node2D.new()
		_edge.z_index = 51
		_edge.material = preload("res://scripts/figure_glow.gd").added()
		_edge.draw.connect(_iron_edge)
		add_child(_edge)
	# (each its own torn shape and its own turning)
	var own := Perils._hash(int(dir.angle() * 40.0), 3, 91)
	var spin := _t * (13.0 + 5.0 * own) + own * 6.28
	var roll := _t * (9.0 + 6.0 * own) + own * 9.0
	var flat := cos(roll)
	var thin := signf(flat if flat != 0.0 else 1.0) * maxf(0.55, absf(flat))
	var pts := PackedVector2Array()
	for i in SHARD.size():
		var p: Vector2 = SHARD[i] * (0.82 + 0.36 * Perils._hash(i, int(own * 99.0), 92))
		pts.append((Vector2(p.x, p.y * thin)).rotated(spin))
	var mid := Vector2(0, -20)
	# (its shadow; the streak it tears behind it)
	for x in range(-8, 9, 2):
		draw_rect(Rect2(x, -2 + absi(x) / 8, 2, 4 - absi(x) / 4), Color(Color("#07050a"), 0.45))
	for d in range(8, 34, 2):
		var k := 1.0 - (d - 8) / 26.0
		if Perils._hash(d, int(_t * 30.0), 93) < 0.25 + 0.4 * (1.0 - k):
			continue
		draw_rect(Rect2((mid - s * d + Vector2(-s.y, s.x) * sin(d * 0.7 + spin) * 2.5).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(Color("#5a48a0"), 0.8 * k))
	# (cell by cell, two of the picture's pixels a cell: dark inside, a step lighter toward the light, the edge violet up and to the left)
	_rim.clear()
	for y in range(-24, 25, 2):
		for x in range(-24, 25, 2):
			var c := Vector2(x + 1, y + 1)
			if not Geometry2D.is_point_in_polygon(c, pts):
				# (its own dark seam round it, as every figure has)
				if Geometry2D.is_point_in_polygon(c + Vector2(2, 0), pts) or Geometry2D.is_point_in_polygon(c + Vector2(-2, 0), pts) or Geometry2D.is_point_in_polygon(c + Vector2(0, 2), pts) or Geometry2D.is_point_in_polygon(c + Vector2(0, -2), pts):
					draw_rect(Rect2(mid + Vector2(x, y), Vector2(2, 2)), Color("#07050c"))
				continue
			var up := not Geometry2D.is_point_in_polygon(c + Vector2(0, -2), pts) or not Geometry2D.is_point_in_polygon(c + Vector2(-2, 0), pts)
			var low := not Geometry2D.is_point_in_polygon(c + Vector2(0, 2), pts) or not Geometry2D.is_point_in_polygon(c + Vector2(2, 0), pts)
			draw_rect(Rect2(mid + Vector2(x, y), Vector2(2, 2)), Color("#8a62e0") if up else (Color("#07050c") if low else (Color("#2c2648") if thin > 0.0 else Color("#1a162c"))))
			if up:
				_rim.append(mid + Vector2(x, y))
	_edge.queue_redraw()


func _iron_edge() -> void:
	for p in _rim:
		_edge.draw_rect(Rect2(p, Vector2(2, 2)), Color(0.5, 0.26, 0.9, 0.4))
	_edge.draw_texture_rect(preload("res://scripts/figure_glow.gd").tex(), Rect2(-22, -42, 44, 44), false, Color(0.45, 0.2, 0.7, 0.22))
