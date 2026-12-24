## WHAT THE SIX NEW HEROES SEND, LAY AND WEAR, AS IT IS DRAWN (six.gd; each one's own in heroes/<id>_look.gd). A STAND-IN LOOK made of flat cyan
## pieces, for us and not for the owner: the painted ones come from the attack kit and from the heroes' own bakes.
##   THE AIM OF THE BIG MOVE   one thin cyan line or ring on the floor, where it will really go; a line a step brighter with each step.
##   WHAT HE WEARS             (kit.worn: k 0 to 1, n of `of`) drawn over the stand-in's body by the hero's own look, `worn_on`.
## Everything of a friend is cyan (fire, frost and lightning in their own colours: `el`).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Fx := preload("res://scripts/fx.gd")
const L := preload("res://scripts/fx_looks.gd")

const CYAN := [Color("#f0ffff"), Color("#9ff6ff"), Color("#38c8e8"), Color("#1a7fa0")]
const BONE := [Color("#f2ecd8"), Color("#cfc6ac"), Color("#8e8670"), Color("#3a362c")]
const IRON := [Color("#1c1f2c"), Color("#3a4054"), Color("#6a7390"), Color("#b4bcd4")]
const WOOD := [Color("#3a2430"), Color("#6a4438"), Color("#8e6248")]

var kit
var loot
var air: Node2D
var _t := 0.0
## {a, b, t, dur, z, w} fading strokes
var flicks: Array = []
## what he wears now
var k := 0.0
var n := 0
var of := 1


class _Air extends Node2D:
	var look

	func _draw() -> void:
		if is_instance_valid(look) and look.kit != null and is_instance_valid(look.kit.h):
			look.draw_air(self)


func _ready() -> void:
	L.ready_up()
	air = _Air.new()
	air.look = self
	air.z_index = 40
	add_child(air)


func _process(dt: float) -> void:
	_t += dt
	if kit != null and is_instance_valid(kit.h):
		var w: Dictionary = kit.worn()
		k = float(w["k"])
		n = int(w["n"])
		of = maxi(1, int(w["of"]))
	for f in flicks:
		f["t"] = float(f["t"]) + dt
	flicks = flicks.filter(func(f): return float(f["t"]) < float(f["dur"]))
	queue_redraw()
	air.queue_redraw()


static func cols() -> PackedColorArray:
	return PackedColorArray([CYAN[0], CYAN[1], CYAN[2]])


## A place on the floor, `z` over it: screen pixels.
static func at(p: Vector2, z := 0.0) -> Vector2:
	return Iso.to_screen(p.x, p.y) - Vector2(0, z)


func flick(a: Vector2, b: Vector2, dur := 0.16, z := 24.0, w := 2.0) -> void:
	flicks.append({"a": a, "b": b, "t": 0.0, "dur": dur, "z": z, "w": w})


func on_event(e: Dictionary, fx) -> void:
	if fx == null:
		return
	if str(e.get("t", "")) == "sixBolt":
		flick(Vector2(e["x"], e["y"]), Vector2(e["tx"], e["ty"]), 0.2, 30.0, 4.0)
	elif str(e.get("t", "")) == "sixBig":
		match str(e["what"]):
			"step":
				fx.ring(e["x"], e["y"], 0.5 + 0.25 * int(e["n"]), 0.25, cols(), false)
				fx.spray(e["x"], e["y"], 4 + 3 * int(e["n"]), cols(), 1.4, 60.0, 20.0)
			"go":
				fx.ring(e["x"], e["y"], 0.8 + 0.3 * int(e["n"]), 0.25, cols(), false, {"heavy": true})
	else:
		told(e, fx)


## (his own)
func told(_e: Dictionary, _fx) -> void:
	pass


func burst(fx, e: Dictionary, sprays := 12) -> void:
	fx.ring(e["x"], e["y"], e["r"], 0.3, cols(), false, {"heavy": true})
	fx.spray(e["x"], e["y"], sprays, cols(), 3.0, 70.0, 8.0)


# --- on the floor ---

func ring_on(c: CanvasItem, p: Vector2, r: float, col: Color, wide := 2.0) -> void:
	c.draw_set_transform(at(p), 0.0, Vector2(1.0, 0.5))
	c.draw_arc(Vector2.ZERO, r * 32.0 * sqrt(2.0), 0.0, TAU, 56, col, wide * 1.4)
	c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func _draw() -> void:
	if kit == null or not is_instance_valid(kit.h):
		return
	floor_things()
	if kit.holding():
		var h = kit.h
		var B: Dictionary = kit.BIG()
		var s: int = kit.big["step"]
		var col := Color(CYAN[1], 0.55 + 0.15 * s)
		match str(B["aim"]):
			"line":
				var end: Vector2 = h.world
				var far: float = aim_far(s)
				var u: Vector2 = h.face
				var go := 0.0
				while go < far and h.shot_clear(end.x + u.x * 0.25, end.y + u.y * 0.25):
					end += u * 0.25
					go += 0.25
				draw_line(at(h.world + u * 0.5), at(end), col, 2.0 + s)
			"ring":
				ring_on(self, kit.big_spot(), aim_round(s), col, 1.0 + 0.7 * s)
	aim_more()


## (his own) How far the line runs and how wide the ring is at step `s`; what lies on the floor; more of the aim.
func aim_far(_s: int) -> float:
	return 6.0


func aim_round(_s: int) -> float:
	return 2.0


func aim_more() -> void:
	pass


func floor_things() -> void:
	pass


# --- over the figures ---

func draw_air(c: CanvasItem) -> void:
	for f in flicks:
		var q: float = float(f["t"]) / float(f["dur"])
		c.draw_line(at(f["a"], f["z"]), at(f["b"], f["z"]), Color(CYAN[1], 1.0 - q), float(f["w"]) * (1.0 - 0.5 * q))
	air_things(c)
	for p in kit.shots:
		shot(c, p)
	if kit.h.alive and not kit.own():
		worn_on(c, at(kit.h.world, kit.h._lift))


func air_things(_c: CanvasItem) -> void:
	pass


## A shot of his: a short bright bolt, a pale streak behind it.
func shot(c: CanvasItem, p: Dictionary) -> void:
	var s := at(Vector2(p["x"], p["y"]), 34.0)
	var u: Vector2 = (Iso.to_screen(p["vx"], p["vy"]) - Iso.to_screen(0, 0)).normalized()
	c.draw_line(s - u * 26.0, s - u * 6.0, Color(CYAN[2], 0.6), 3.0)
	c.draw_line(s - u * 10.0, s + u * 4.0, CYAN[1], 5.0)
	c.draw_line(s - u * 2.0, s + u * 4.0, CYAN[0], 3.0)


## (his own) What he wears that counts, over his stand-in: `f` his foot on the screen; his head is some 100 pixels over it.
func worn_on(_c: CanvasItem, _f: Vector2) -> void:
	pass


## A flat piece: `pts` round `o`, screen pixels.
static func piece(c: CanvasItem, o: Vector2, pts: Array, col: Color, turn := 0.0, size := Vector2.ONE) -> void:
	var a := PackedVector2Array()
	for p in pts:
		a.append(o + (Vector2(p[0], p[1]) * size).rotated(turn))
	c.draw_colored_polygon(a, col)
