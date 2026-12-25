## HE SAYS HOW HE WILL STRIKE (turnkey_key.gd), and it is something that happens in his room, never a shape drawn on its floor:
##   HIS SWINGS: his lantern's light draws in on the stones the key will sweep; round it goes dark; in it creeps the key's own shade.
##   THE KEY FROM OVER HIS HEAD: under the stones a bolt shoots out from him: they rise out of their beds one behind the other, and the key's shade grows over them.
##   HIS IRONS: the stones rattle along the way they will come, from him outward; over them runs the shade of their chains (turnkey_anew.gd line).
##   THE LOCK: his bars rattle up in their holes round the hero, a hand high, before they shoot (turnkey_lock.gd).
## The light and the stones are the floor's own shader's (row_anew.gd LIT, GROUND), by whole flags; here: which, how far, the key's shade and the dust out of the joints.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const DUST := [Color("#6c7f9c"), Color("#94a6ba"), Color("#c2cdd2")]
const SHADE := Color(0.055, 0.03, 0.13)

var m
var rules
## (what is told: "" nothing, "round", "down", "irons"; how far the wind-up is; which way he swings, 1 from his right to his left)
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
				elif t < float(rules.tm["haul"]["throw"]):
					# (still his last moment, as his aim is)
					what = "irons"
					k = clampf((t - 0.25) / (float(rules.tm["haul"]["throw"]) - 0.3), 0.0, 1.0)
					if k <= 0.0:
						what = ""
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


func _draw() -> void:
	if m == null or what == "":
		return
	var f: Vector2 = m.face
	if what == "round":
		var half := acos(least)
		var turn := -half * way + 2.0 * half * way * (0.06 + 0.34 * k * k)
		_key(f.rotated(-turn), reach, Color(SHADE, 0.45 + 0.4 * k))
	elif what == "down":
		_key(f, 0.9 + 1.25 * minf(1.0, k * 1.4), Color(SHADE, 0.4 + 0.45 * k))
	if what != "round":
		_dust(f)


## Dust that jumps out of the joints where the stones have woken, and falls back.
func _dust(f: Vector2) -> void:
	var far := 2.2 if what == "down" else 7.8
	var n := 16 if what == "down" else 34
	var t := Time.get_ticks_msec() * 0.001
	for i in n:
		var a := far * (0.08 + 0.92 * _h(i, 1))
		if a / far * 0.8 > k * 2.4 - 0.2:
			continue
		var u := fposmod(t * (1.7 + 1.3 * _h(i, 2)) + _h(i, 3), 1.0)
		var b := ((0.8 if what == "down" else 0.45 + 0.14 * a) * 2.0) * (_h(i, 4 + int(t * 1.9 + _h(i, 3))) - 0.5)
		var s := 2.0 + 2.0 * floorf(2.0 * _h(i, 6))
		var p := _at(f, a, b) + Vector2((_h(i, 7) - 0.5) * 12.0 * u, -(16.0 + 16.0 * k) * 4.0 * u * (1.0 - u)).round()
		draw_rect(Rect2(p, Vector2(s, s)), Color(DUST[i % 3], 0.95 * (1.0 - u * u)))


static func _h(i: int, j: int) -> float:
	return fposmod(sin(i * 12.9898 + j * 78.233) * 43758.5453, 1.0)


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
