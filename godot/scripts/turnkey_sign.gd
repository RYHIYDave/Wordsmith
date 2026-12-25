## HE SAYS HOW HE WILL STRIKE (turnkey_key.gd): no red field; the shade of his great key on the stones, where the key will go and nowhere else, there for the whole
## wind-up: the half round before him for his swings, the length of the key for the blow from over his head. In it lies the key's own shape, that creeps the way he
## will swing; its rim is scratched along with it, dim, then the enemy's pink, and gold in the last quarter.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const RIM := [Color("#7a1058"), Color("#c0206a"), Color("#ff4f8a"), Color("#ff9a62"), Color("#ffe08a")]
const SHADE := Color(0.055, 0.03, 0.13)

var m
var rules
## (what is shown: "" nothing, "round", "down"; how far the wind-up is; which way he swings, 1 from his right to his left)
var what := ""
var k := 0.0
var way := 1.0
var reach := 1.9
var least := -0.1


func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	process_priority = 206


func _process(_dt: float) -> void:
	if m == null or not is_instance_valid(m):
		queue_free()
		return
	what = ""
	if not m.dead and rules.act != null and m.state == "act":
		var id: String = rules.acts[rules.act["i"]]["id"]
		var t: float = rules.act["t"]
		match id:
			"tk_key":
				_round(t, 0.06, float(rules.tm["plain"]), 1.0 if rules.acts[0]["clip"] == "right" else -1.0)
			"tk_twice":
				if t < float(rules.tm["cut"]["first"]):
					_round(t, 0.06, float(rules.tm["cut"]["first"]), 1.0)
				else:
					# (and at once back again: hot from the first)
					_round(t, float(rules.tm["cut"]["first"]) - 0.4, float(rules.tm["cut"]["second"]), -1.0)
			"tk_haul":
				if not rules.act.get("short", false) and t > float(rules.tm["haul"]["here"]) - 0.12 and t < float(rules.tm["haul"]["down"]):
					what = "down"
					k = clampf((t - float(rules.tm["haul"]["here"]) + 0.12) / (float(rules.tm["haul"]["down"]) - float(rules.tm["haul"]["here"]) + 0.12), 0.0, 1.0)
	visible = what != ""
	if visible:
		queue_redraw()


func _round(t: float, from: float, to: float, side: float) -> void:
	if t < from or t >= to:
		return
	what = "round"
	k = clampf((t - from) / (to - from), 0.0, 1.0)
	way = side


## (a place before him, `a` tiles along `f`, `b` to its left, in dots from this node)
func _at(f: Vector2, a: float, b: float) -> Vector2:
	var w: Vector2 = m.world + f * a + Vector2(f.y, -f.x) * b
	return Iso.to_screen(w.x, w.y).round() - position


func _rim() -> Color:
	var u := k * 3.2 if k < 0.75 else 3.0 + (k - 0.75) * 4.0
	return RIM[clampi(int(u), 0, 4)].lerp(RIM[clampi(int(u) + 1, 0, 4)], fposmod(u, 1.0))


func _draw() -> void:
	if m == null or what == "":
		return
	var f: Vector2 = m.face
	var dark := Color(SHADE, 0.26 + 0.2 * k)
	if what == "round":
		var half := acos(least)
		var from := -half * way
		var pts := PackedVector2Array([_at(f, 0.0, 0.0)])
		var arc := PackedVector2Array()
		var inner := PackedVector2Array()
		for i in 33:
			var a := from + 2.0 * half * way * i / 32.0
			var g := Vector2(cos(a), sin(a))
			arc.append(_at(f, g.x * reach, g.y * reach))
			inner.append(_at(f, g.x * reach * 0.62, g.y * reach * 0.62))
		pts.append_array(arc)
		draw_colored_polygon(pts, dark)
		# (the key's own shape in it: from the side he swings from, creeping round as he winds up)
		var turn := from + 2.0 * half * way * (0.06 + 0.3 * k * k)
		_key(f.rotated(-turn), reach, Color(SHADE, 0.7 + 0.25 * k))
		# (the rim: all of it there from the first, dim; what is scratched already burns)
		draw_polyline(arc, Color(RIM[0], 0.85), 2.0)
		var n := clampi(int(33.0 * (0.25 + 0.85 * k)), 2, 33)
		var c := _rim()
		draw_polyline(arc.slice(0, n), c, 4.0 if k > 0.5 else 3.0)
		draw_polyline(inner.slice(0, maxi(2, n - 3)), Color(c, 0.55), 2.0)
		draw_line(_at(f, 0.35 * cos(from), 0.35 * sin(from)), arc[0], Color(c, 0.8), 2.0)
		draw_line(_at(f, 0.35 * cos(from), -0.35 * sin(from)), arc[32], Color(RIM[0], 0.85) if n < 33 else Color(c, 0.8), 2.0)
	else:
		# (as broad as the blow falls: the key's bit seen from its edge, three teeth at its end)
		var w := 0.8
		var ring := PackedVector2Array()
		for q in [[0.2, -0.5], [0.75, -0.55], [0.85, -w], [2.2, -w], [2.2, -0.42], [2.02, -0.42], [2.02, -0.24], [2.2, -0.24], [2.2, 0.24], [2.02, 0.24], [2.02, 0.42], [2.2, 0.42], [2.2, w], [0.85, w], [0.75, 0.55], [0.2, 0.5]]:
			ring.append(_at(f, q[0], q[1]))
		draw_colored_polygon(ring, dark)
		draw_colored_polygon(PackedVector2Array([_at(f, 0.2, -0.09), _at(f, 2.0, -0.09), _at(f, 2.0, 0.09), _at(f, 0.2, 0.09)]), Color(SHADE, 0.7 + 0.25 * k))
		ring.append(ring[0])
		draw_polyline(ring, _rim(), 4.0 if k > 0.5 else 3.0)


## The key's shade along `g`, its bit's end `to` tiles off: shaft, bit with its two notches.
func _key(g: Vector2, to: float, c: Color) -> void:
	var p := func(q: Array) -> PackedVector2Array:
		var out := PackedVector2Array()
		for e in q:
			out.append(_at(g, e[0], e[1] * way))
		return out
	draw_colored_polygon(p.call([[0.3, -0.07], [to - 0.05, -0.07], [to - 0.05, 0.07], [0.3, 0.07]]), c)
	for e in [[to - 0.75, to - 0.58], [to - 0.5, to - 0.36], [to - 0.28, to - 0.08]]:
		draw_colored_polygon(p.call([[e[0], 0.07], [e[1], 0.07], [e[1], 0.55], [e[0], 0.55]]), c)
	draw_colored_polygon(p.call([[to - 0.75, 0.07], [to - 0.08, 0.07], [to - 0.08, 0.26], [to - 0.75, 0.26]]), c)
