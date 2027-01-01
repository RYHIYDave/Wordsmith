## THE THROWER'S AXES IN THE AIR (first/thrower.gd, first/axe_cyclone.gd): each the very axe he holds, spinning flat as high as his hands with a fan of light behind its edges, its shade on the floor under
## it; spinning on its spot it stands in a ring of its own wind. The pictures are in his own file (art/first/warrior_more.ts, list `fly`). The rest (the glint, the quaking ground) is the base's.
extends "res://scripts/heroes/warrior_arms_look.gd"

const Ink := preload("res://scripts/ink.gd")
const UP := 30.0
const SPINS := 2.6
const CYAN := [Color("#8af4f4"), Color("#3cdce8"), Color("#0f7f9c")]

var _pool: Array = []
var _shade: Node2D
var _cuts: Node2D


class _Shade extends Node2D:
	var look

	func _draw() -> void:
		if is_instance_valid(look):
			look.draw_shade(self)


## What an axe that stays cuts round itself: a stroke as his blades have it, white where it is now, cyan, then deep behind, out to just where it strikes; over those who stand in it.
class _Cuts extends Node2D:
	var look

	func _draw() -> void:
		if is_instance_valid(look):
			look.draw_cuts(self)


func _ready() -> void:
	super()
	_cuts = _Cuts.new()
	_cuts.look = self
	air.add_child(_cuts)
	_shade = _Shade.new()
	_shade.look = self
	add_child(_shade)
	move_child(_shade, 0)


## Every axe of his that flies now: [where on the floor, how old, whether it stays].
func flying() -> Array:
	var out: Array = []
	if kit == null or not is_instance_valid(kit.h):
		return out
	for p in kit.shots:
		if p.get("look", "") == "axe1st":
			out.append([Vector2(p["x"], p["y"]), float(p["age"]), p.get("mode", "") == "stay"])
	var big = kit.h.big
	if big != null and big.get("pairs") != null:
		for q in big.pairs:
			for s in 2:
				out.append([q["at"][s], float(q["t"]) + 0.13 * s, false])
	return out


func _process(dt: float) -> void:
	super(dt)
	_shade.queue_redraw()
	_cuts.queue_redraw()
	var all := flying()
	var file = kit.h.first.file if kit != null and is_instance_valid(kit.h) and kit.h.first != null else null
	if file == null or not file.lists.has("fly"):
		all = []
	while _pool.size() < all.size():
		var s := Sprite2D.new()
		s.centered = false
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		air.add_child(s)
		_pool.append(s)
	for i in _pool.size():
		var s: Sprite2D = _pool[i]
		s.visible = i < all.size()
		if not s.visible:
			continue
		var n: int = file.lists["fly"]["n"]
		var f: Dictionary = file.frame(int(file.lists["fly"]["at"][0][int(float(all[i][1]) * SPINS * n) % n]))
		Ink.wear(s, f["tex"])
		s.offset = f["offset"]
		s.position = Iso.to_screen(all[i][0].x, all[i][0].y).round() - Vector2(0, UP)


const STROKE := [Color("#fffcf0"), Color("#8af4f4"), Color("#3cdce8"), Color("#22d0e0"), Color("#0f7f9c"), Color("#0a4a66")]


func draw_cuts(c: CanvasItem) -> void:
	for a in flying():
		if not a[2]:
			continue
		var mid: Vector2 = Iso.to_screen(a[0].x, a[0].y).round() - Vector2(0, UP - 4.0)
		var r: float = 1.5 * 45.25 * float(kit.h.loadout.r(1)["size"])
		# (two of them, half a turn apart, the second further in and thinner)
		for two in 2:
			var lead: float = -TAU * SPINS * 0.8 * float(a[1]) + PI * two
			var far: float = r * (1.0 if two == 0 else 0.74)
			var thick: float = 15.0 if two == 0 else 8.0
			var long: float = 3.5 if two == 0 else 2.3
			var was := PackedVector2Array()
			for k in 25:
				var t := k / 24.0
				var at := lead + long * t
				var w := thick * pow(1.0 - t, 0.85) * minf(1.0, 0.35 + t * 9.0)
				var out := mid + Vector2(cos(at), sin(at) * 0.5) * far
				var into := mid + Vector2(cos(at), sin(at) * 0.5) * (far - w)
				if not was.is_empty() and w > 0.3:
					var ink: Color = STROKE[mini(5, int(t * 6.5))]
					c.draw_primitive(PackedVector2Array([was[0], out, into, was[1]]), PackedColorArray([ink, ink, ink, ink]), PackedVector2Array())
				was = PackedVector2Array([out, into])


func draw_shade(c: CanvasItem) -> void:
	for a in flying():
		c.draw_set_transform(Iso.to_screen(a[0].x, a[0].y), 0.0, Vector2(1.0, 0.5))
		c.draw_circle(Vector2.ZERO, 15.0, Color(0.02, 0.02, 0.06, 0.4))
		# (on its spot: the ring it cuts, torn streaks of wind running round it)
		if a[2]:
			var r: float = 1.5 * 45.25 * float(kit.h.loadout.r(1)["size"])
			for k in 7:
				var at: float = -float(a[1]) * (9.0 + k % 3) + k * 0.9
				c.draw_arc(Vector2.ZERO, r * (0.72 + 0.28 * ((k * 5) % 7) / 6.0), at, at + 0.5 + 0.12 * k, 9, Color(CYAN[k % 3], 0.75), 2.0 if k % 2 else 3.0)
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
