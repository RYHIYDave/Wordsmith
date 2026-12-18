## WHAT THE NECROMANCER RAISES AND SENDS, AS IT IS DRAWN (heroes/necromancer.gd; OFF with her: heroes/necromancer_class.gd). A STAND-IN
## LOOK, made to be seen and judged, not her own art and not the game's skeleton pictures: each of her dead a small skeleton drawn
## in code, bone-white, with cyan eyes and a cyan ring at its feet that marks it plainly as hers (a friend's glow is cyan; an enemy
## skeleton has none of it), fading in its last second; as it rises, cyan motes; as it strikes, a cyan flick to what it struck; as it
## bursts, a cyan ring and bone chips; her glide a cyan streak. Never pink, never gold.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Fx := preload("res://scripts/fx.gd")
const L := preload("res://scripts/fx_looks.gd")

var kit
var loot
var air: Node2D
var _t := 0.0
var flicks: Array = []

const CYAN := [Color("#f0ffff"), Color("#9ff6ff"), Color("#38c8e8"), Color("#1a7fa0")]
const BONE := [Color("#f2ecd8"), Color("#cfc6ac"), Color("#8e8670"), Color("#3a362c")]


class _Air extends Node2D:
	var look

	func _draw() -> void:
		look.draw_air(self)


func _ready() -> void:
	L.ready_up()
	air = _Air.new()
	air.look = self
	air.z_index = 40
	add_child(air)


func _process(dt: float) -> void:
	_t += dt
	for i in range(flicks.size() - 1, -1, -1):
		flicks[i]["t"] = float(flicks[i]["t"]) + dt
		if float(flicks[i]["t"]) >= float(flicks[i]["dur"]):
			flicks.remove_at(i)
	queue_redraw()
	air.queue_redraw()


static func _cols() -> PackedColorArray:
	return PackedColorArray([CYAN[0], CYAN[1], CYAN[2]])


func on_event(e: Dictionary, fx) -> void:
	match str(e.get("t", "")):
		"ncRise":
			if fx != null:
				fx.spray(float(e["x"]), float(e["y"]), 8, _cols(), 1.4, 50.0, 4.0)
		"ncGone":
			if fx != null:
				fx.spray(float(e["x"]), float(e["y"]), 5, PackedColorArray([BONE[1], BONE[2]]), 1.0, 20.0, 4.0)
		"ncStrike":
			flicks.append({"a": Vector2(e["x0"], e["y0"]), "b": Vector2(e["x1"], e["y1"]), "t": 0.0, "dur": 0.15})
		"ncBurst":
			if fx != null:
				fx.ring(float(e["x"]), float(e["y"]), float(e["r"]), 0.3, _cols(), false, {"heavy": true})
				fx.spray(float(e["x"]), float(e["y"]), 12, PackedColorArray([BONE[0], BONE[1], BONE[2]]), 3.0, 70.0, 8.0)
		"ncGlide":
			flicks.append({"a": Vector2(e["x"], e["y"]), "b": Vector2(e["tx"], e["ty"]), "t": 0.0, "dur": 0.5, "z": 6.0})


static func _at(p: Vector2) -> Vector2:
	return Iso.to_screen(p.x, p.y) / 2.0


## On the floor: the ring at each one's feet that marks it hers.
func _draw() -> void:
	if kit == null:
		return
	for d in kit.dead:
		var s := _at(Vector2(d["x"], d["y"]))
		var al: float = clampf(float(d["t"]), 0.3, 1.0) if d["state"] == "follow" else 1.0
		var n := 20
		for i in range(0, n, 2):
			var a := float(i) / n * TAU + _t * 1.5
			var x := s.x + cos(a) * 7.0
			var y := s.y + sin(a) * 3.5
			draw_rect(Rect2(roundf(x) * 2, roundf(y) * 2, 2, 2), Color(CYAN[2], al))


## Over the figures: her dead, small skeletons; the flicks and the glide's streak.
func draw_air(c: CanvasItem) -> void:
	if kit == null:
		return
	for d in kit.dead:
		var s := _at(Vector2(d["x"], d["y"])).round()
		var al: float = clampf(float(d["t"]), 0.3, 1.0) if d["state"] == "follow" else 1.0
		var lean := 2.0 if d["state"] == "charge" else 0.0
		var bob := roundf(sin(_t * 4.0 + float(d["id"])) * 0.6)
		var x := s.x
		var y := s.y + bob
		var bone := Color(BONE[0], al)
		var shade := Color(BONE[2], al)
		# (legs, pelvis, spine and ribs, arms, skull)
		c.draw_rect(Rect2((x - 2) * 2, (y - 6) * 2, 2, 12), shade)
		c.draw_rect(Rect2((x + 1) * 2, (y - 6) * 2, 2, 12), shade)
		c.draw_rect(Rect2((x - 2) * 2, (y - 8) * 2, 8, 4), bone)
		c.draw_rect(Rect2((x + lean * 0.5) * 2, (y - 16) * 2, 2, 16), bone)
		for r in 3:
			c.draw_rect(Rect2((x - 2 + lean * 0.5) * 2, (y - 15 + r * 2) * 2, 10, 2), bone if r % 2 == 0 else shade)
		c.draw_rect(Rect2((x - 4 + lean) * 2, (y - 15) * 2, 2, 8), shade)
		c.draw_rect(Rect2((x + 4 + lean) * 2, (y - 15) * 2, 2, 8), shade)
		c.draw_rect(Rect2((x - 2 + lean) * 2, (y - 21) * 2, 10, 10), bone)
		c.draw_rect(Rect2((x - 2 + lean) * 2, (y - 17) * 2, 10, 2), shade)
		# (its eyes: cyan, hers)
		c.draw_rect(Rect2((x - 1 + lean) * 2, (y - 19) * 2, 2, 2), Color(CYAN[1], al))
		c.draw_rect(Rect2((x + 2 + lean) * 2, (y - 19) * 2, 2, 2), Color(CYAN[1], al))
	for f in flicks:
		var k: float = float(f["t"]) / float(f["dur"])
		var a := _at(f["a"]) - Vector2(0, float(f.get("z", 12.0)))
		var b := _at(f["b"]) - Vector2(0, float(f.get("z", 12.0)))
		Fx.pline(c, a.x, a.y, b.x, b.y, Color(CYAN[1], 1.0 - k))
