## THE FIVE STROKES THAT HANG WET IN THE AIR ABOUT HIM (censor_anew.gd): black strokes of his brush, each its own length, a drop gathering at its low end
## and falling. They go round him slowly, before him and behind; the Hush draws them in to the bar on his mouth and flings them out again; the slash and
## the thrust drag them after him; as he dies they let go and fall. A child of his picture; its other half, behind him, a child of it in turn.
extends Node2D

const COLS := [Color("#05060e"), Color("#101828"), Color("#40587a"), Color("#e8f0f8"), Color("#8a2f62")]
const N := 5
var m
var _t := 0.0
var _back: Node2D
var _pull := 0.0
var _drag := Vector2.ZERO
var _was := Vector2.INF
var _fell := -1.0
## (picture dots of a stroke, painted once: [offset, colour] rows as rects)
static var _made := {}


func _ready() -> void:
	_back = Node2D.new()
	_back.show_behind_parent = true
	_back.draw.connect(func(): _lay(_back, true))
	get_parent().add_child.call_deferred(_back)


func _exit_tree() -> void:
	if is_instance_valid(_back):
		_back.queue_free()


static func _h(a: int, b: int) -> float:
	return fposmod(sin(float(a) * 127.1 + float(b) * 311.7 + 74.7) * 43758.5453, 1.0)


## Stroke `i`: runs of dots, two of the phone's each: thick where the brush came down, ragged where it left, a wet light along its upper side.
static func _dots(i: int) -> Array:
	if _made.has(i):
		return _made[i]
	var out: Array = []
	# (one pull of the brush each: come down thick, drawn out long and lifted off to a hair; no two alike)
	var long := 17 + int(_h(i, 1) * 8.0)
	# (its thin end always the lower: there it drips)
	var lean := lerpf(0.22, 0.75, _h(i, 2))
	var bow := (_h(i, 3) - 0.5) * 7.0
	for x in long:
		var u := float(x) / long
		var half := lerpf(2.7, 0.35, pow(u, 0.8)) * minf(1.0, 0.5 + u * 6.0)
		var mid := lean * (x - long / 2.0) + bow * sin(u * PI)
		for y in range(roundi(mid - half), roundi(mid + half) + 1):
			if u > 0.55 and _h(y + i * 7, x / 5) < (u - 0.55) * 0.9:
				continue
			var c := 0 if y > mid - half * 0.4 else 1
			if y == roundi(mid - half) and u > 0.1 and u < 0.62:
				c = 3 if u > 0.18 and u < 0.36 else 2
			out.append([x - long / 2, y, c])
	_made[i] = out
	return out


func _process(dt: float) -> void:
	if m == null or not is_instance_valid(m):
		queue_free()
		return
	_t += dt
	# (left behind as he goes, and come after)
	var at: Vector2 = m.position
	if _was != Vector2.INF and at.distance_to(_was) < 60.0:
		_drag -= (at - _was)
	_was = at
	_drag = _drag.lerp(Vector2.ZERO, 1.0 - exp(-dt * 3.4)).limit_length(34.0)
	var want := 0.0
	if m.h2 != null and m.h2.act != null and m.state == "act" and str(m._list) == "hush":
		var t: float = m.h2.act["t"]
		want = clampf((t - 0.25) / 0.7, 0.0, 1.0) if t < 1.06 else 0.0
		if t >= 1.06 and t < 1.3:
			_pull = -0.55 * (1.0 - (t - 1.06) / 0.24)
	_pull = lerpf(_pull, want, 1.0 - exp(-dt * (9.0 if want > _pull else 5.0)))
	if m.dead and _fell < 0.0:
		_fell = 0.0
	if _fell >= 0.0:
		_fell += dt
		if _fell > 1.4:
			queue_free()
			return
	visible = m.visible and (m.cine == null or not m.has_meta("censor_scene"))
	_back.visible = visible
	if visible:
		queue_redraw()
		_back.queue_redraw()


func _draw() -> void:
	_lay(self, false)


func _lay(c: Node2D, behind: bool) -> void:
	for i in N:
		var a := (float(i) / N + _t / 9.0) * TAU
		var deep := sin(a)
		if (deep < 0.0) != behind:
			continue
		var r := (84.0 + 5.0 * sin(_t * 1.1 + i)) * (1.0 - _pull)
		# (a ring that lies aslant: low before him, high behind: none of them ever before his face)
		var up := 92.0 - 34.0 * deep + 7.0 * sin(i * 2.4) + 4.0 * sin(_t * 1.7 + i * 1.7)
		up = lerpf(up, 116.0, clampf(_pull, 0.0, 1.0))
		var p := Vector2(cos(a) * r, deep * r * 0.42 - up) + _drag * (0.7 + 0.12 * i)
		if _pull > 0.93:
			continue
		var fall := 0.0
		if _fell >= 0.0:
			var f := maxf(0.0, _fell - 0.12 * i)
			fall = 420.0 * f * f
			if p.y + fall > deep * r * 0.42:
				# (a splash of it on the floor, and gone)
				var k := clampf(1.0 - (_fell - 0.12 * i - 0.6) / 0.5, 0.0, 1.0)
				if k > 0.0:
					var g := Vector2(p.x, deep * r * 0.42).round()
					c.draw_rect(Rect2(g - Vector2(9, 2) * k, Vector2(18, 4) * k), COLS[0])
					c.draw_rect(Rect2(g - Vector2(5, 4) * k, Vector2(10, 8) * k), COLS[0])
				continue
		p = (Vector2(p.x, p.y + fall) / 2.0).round() * 2.0
		var small := 1.0 - 0.5 * clampf(_pull, 0.0, 1.0)
		var D: Array = _dots(i)
		for q in D:
			c.draw_rect(Rect2(p + Vector2(q[0] * 2 - 1, q[1] * 2 - 1) * small, Vector2(4, 4) * small), COLS[4])
		for q in D:
			c.draw_rect(Rect2(p + Vector2(q[0], q[1]) * 2.0 * small, Vector2(2, 2)), COLS[q[2]])
		# (its drop: gathers, hangs by a thread, lets go)
		if _fell < 0.0 and _pull < 0.2:
			var u := fposmod(_t / 1.9 + i * 0.37, 1.0)
			var e := p + (Vector2(D[-1][0] - 1, D[-1][1]) * 2.0).round()
			if u < 0.7:
				var l := roundf(2.0 + 7.0 * smoothstep(0.25, 0.7, u))
				c.draw_rect(Rect2(e, Vector2(2, l)), COLS[0])
				c.draw_rect(Rect2(e + Vector2(-2, l), Vector2(6, 4 + 2 * int(u > 0.45))), COLS[0])
				c.draw_rect(Rect2(e + Vector2(-2, l), Vector2(2, 2)), COLS[3])
			else:
				var y := 9.0 + 520.0 * pow((u - 0.7) * 1.9, 2.0)
				if e.y + y < deep * r * 0.42:
					c.draw_rect(Rect2((e + Vector2(-1, y)).round(), Vector2(4, 8)), COLS[0])
