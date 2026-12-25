## THE FLOOD STANDS UP (act2/censor_fight_marks.gd `cens:flood`; censor_anew.gd IN_LIGHT): a wall of ink all the way round, painted (assets/fx/censor_flood.png,
## tools/censor_flood_bake.ts: the torn lip, the hollow face, the hall's light mirrored in it), so many pieces side by side, EACH AMONG WHAT STANDS: a bust, the hero,
## he himself are before it or behind it as they really are. It runs up on the hall's wall, and falls. It shows; whom it strikes is told where it always was.
extends Node

const Iso := preload("res://scripts/iso.gd")
const INK := "res://assets/fx/censor_flood.png"
const N := 72
## (the dots of a tile along the floor; the painted wall is a dot for a dot)
const LONG := 35.8
const PW := 1024.0
const PH := 128.0
const TOWARD := PI / 4.0
var _pic: Texture2D
var _parts: Array = []


static func _h(i: int, j: int) -> float:
	return fposmod(sin(float(i) * 127.1 + float(j) * 311.7 + 74.7) * 43758.5453, 1.0)


func _init(stands: Node) -> void:
	_pic = load(INK)
	for i in N:
		var q := Polygon2D.new()
		q.texture = _pic
		q.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		q.visible = false
		stands.add_child(q)
		_parts.append(q)


func _exit_tree() -> void:
	for q in _parts:
		if is_instance_valid(q):
			q.queue_free()


## How high it is at the way `a`, of what it is painted (1): no two stretches alike, the same going round.
static func _swell(a: float) -> float:
	return 1.0 + 0.2 * sin(a * 3.0 + 1.0) + 0.14 * sin(a * 7.0 + 4.0) + 0.08 * sin(a * 11.0)


static func _runs(a: float, t: float) -> float:
	return 0.22 * sin(a * 9.0 + t * 2.0) + 0.16 * sin(a * 14.0 - t * 3.0 + 1.3) + 0.1 * sin(a * 23.0 + 2.0)


## The wall `R` tiles round `m`, `t` seconds old, `k` of it left; `room`: how far the hall goes on the way (Callable, a unit way in tiles).
func tell(m: Vector2, R: float, t: float, k: float, room: Callable) -> void:
	var pic := int(t * 9.0) % 4
	var grown := smoothstep(0.0, 0.16, t) * k
	for i in N:
		var q: Polygon2D = _parts[i]
		var a0 := TOWARD + TAU * i / N
		var a1 := TOWARD + TAU * (i + 1) / N
		var f0 := Vector2.from_angle(a0)
		var f1 := Vector2.from_angle(a1)
		var far: float = minf(room.call(f0), room.call(f1))
		# (at the hall's wall it runs up, and comes down again)
		var past := R - far
		var high := grown * (1.0 if past < 0.0 else (1.0 + 0.5 * minf(1.0, past / 0.7)) * (1.0 - smoothstep(0.5, 1.9, past)))
		q.visible = high > 0.04
		if not q.visible:
			continue
		var r := minf(R, far)
		# (its foot runs out over the stones in tongues, here further, there less)
		var r0 := r + _runs(a0, t) * minf(1.0, r * 0.4) * (1.0 if past < 0.0 else 0.0)
		var r1 := r + _runs(a1, t) * minf(1.0, r * 0.4) * (1.0 if past < 0.0 else 0.0)
		var foot0 := Iso.to_screen(m.x + f0.x * r0, m.y + f0.y * r0)
		var foot1 := Iso.to_screen(m.x + f1.x * r1, m.y + f1.y * r1)
		var o := ((foot0 + foot1) / 2.0).round()
		# (it leans the way it goes)
		var l0 := Iso.to_screen(f0.x, f0.y) * 0.34 * minf(1.0, high)
		var l1 := Iso.to_screen(f1.x, f1.y) * 0.34 * minf(1.0, high)
		var h0 := PH * high * _swell(a0)
		var h1 := PH * high * _swell(a1)
		# (toward us: its face; away: its back. Each half told from its own middle on, so that they part at the two ends, where it is seen from the side)
		var mid := fposmod((a0 + a1) / 2.0 - TOWARD + PI / 2.0, TAU)
		var back := mid > PI
		var c := TOWARD + PI if back else TOWARD
		var u0 := wrapf(a0 - c, -PI, PI) * r * LONG
		var u1 := u0 + (a1 - a0) * r * LONG
		var y := ((4 if back else 0) + pic) * PH
		# (the picture goes round: a piece never lies over its seam)
		var on := floorf(u0 / PW) * PW
		u0 -= on
		u1 -= on
		if u1 > PW:
			u0 -= u1 - PW
			u1 = PW
		if not back:
			# (seen from before its left is our left: it runs the other way)
			var w := u0
			u0 = PW - u1
			u1 = PW - w
			var s := u0
			u0 = u1
			u1 = s
		q.position = o
		q.polygon = PackedVector2Array([foot0 - o, foot1 - o, foot1 + l1 - Vector2(0, h1) - o, foot0 + l0 - Vector2(0, h0) - o])
		q.uv = PackedVector2Array([Vector2(u0, y + PH - 0.5), Vector2(u1, y + PH - 0.5), Vector2(u1, y + 0.5), Vector2(u0, y + 0.5)])
