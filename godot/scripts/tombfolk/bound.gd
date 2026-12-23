## HE IS HELD, and it is seen: pale linen round his body, before him, more of it for each that hangs on him; it strains as they heave, and they drag him by it; his
## heels scrape; it tears when he is free (src/art/tomb_fallen.ts bound).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Marks := preload("res://scripts/tombfolk/tomb_marks.gd")
const EACH := 6
const TEARS := 18
const FRAMES := 28
## (one heave of theirs: 14 of their frames; how far it drags him, tiles)
const HEAVE := 14.0 / 30.0
const PULLS := 0.075
var F
var S: Sprite2D = null
var _t := 0.0
var _torn := -1.0
var _had := 0


func _init(on) -> void:
	F = on


func step(dt: float, on: Array) -> void:
	var h = F.hero
	var n := mini(3, on.size())
	if n == 0 and _had == 0 and _torn < 0.0:
		return
	if S == null or not is_instance_valid(S):
		S = Marks.put(F.stands, "bound", 0, 0, h.world)
	if n == 0 and _had > 0:
		_torn = 0.0
		F.main.sfx.play("order_hurt", -14.0)
	_had = n
	var was := _t
	_t += dt
	var f := 0
	if n > 0:
		_torn = -1.0
		f = (n - 1) * EACH + int(_t / HEAVE * EACH) % EACH
		if int(was / HEAVE) != int(_t / HEAVE):
			# HEAVED AT: a hand's breadth the way of whoever pulls
			var m = on[int(_t / HEAVE) % on.size()]
			var way: Vector2 = (m.world - h.world).normalized()
			var to: Vector2 = h.world + way * PULLS * (1.0 + 0.4 * n)
			if h.alive and h._act != "lunge" and F.map.fits(to.x, to.y, 0.3):
				h.world = to
			F.burst(h.world + Vector2(randf_range(-0.2, 0.2), randf_range(-0.2, 0.2)), 3 + n, 34.0, "#a08062", 1.0)
	else:
		_torn += dt * 30.0
		f = TEARS + int(_torn)
		if f >= FRAMES:
			_torn = -1.0
			S.visible = false
			return
	S.visible = true
	Marks.show(S, "bound", 0, f, h.world)
	# (before him, and before those behind him)
	S.position.y += 5.0
	S.offset.y -= 5.0 + h._lift
