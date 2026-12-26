## A WOLF'S TWO EYES IN THE MIST (act1/wolf_hunt.gd): side by side as he looks at one, low, at a wolf's height; they burn, blink together, and go with the nod of a walking wolf. The
## pair that is he breathes: two short jets from under them that open into one torn white cloud. Drawn on the picture's own dots, among what stands.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const FOG := [Color("#8b9ccb"), Color("#aebddf"), Color("#d0dcf0"), Color("#f2f8ff")]

var up := 40.0
var open := 0.0
var want := 1.0
var quick := 0.12
var walks := false
var beat := 0.0
var flare := 0.0
## (this pair is he: it blinks at once, and breathes)
var tells := false
## (his head is down in it: shut, and no breath)
var mum := false
## (his end: the one goes out before the other: how open the left one still is)
var left := 1.0
var t := 0.0
var _told := -1.0
var _way := Vector2(0, 1)
var _breath: Array = []


## At `p` (world), looking `way` (world), `high` dots over the floor.
func at(p: Vector2, way: Vector2, high: float) -> void:
	position = Iso.to_screen(p.x, p.y).round()
	_way = Iso.to_screen(way.x, way.y).normalized()
	up = high


func shut(secs: float) -> void:
	quick = secs
	want = 0.0


func _process(dt: float) -> void:
	t += dt
	open = move_toward(open, want, dt / quick)
	if tells and _told < 0.0:
		_told = t
	if _told >= 0.0 and want > 0.0 and not mum:
		var a := fmod(t - _told, 1.15)
		if a < dt * 1.01 and a >= 0.0:
			for i in 14:
				var side := -1.0 if i % 2 else 1.0
				_breath.append([Vector2(side * 5.0, 15.0), Vector2(side * randf_range(18.0, 74.0) + _way.x * randf_range(10.0, 40.0), randf_range(-34.0, -4.0)), 0.022 * i, randf_range(0.55, 0.85), randf_range(5.0, 10.0), randi() % 1000])
	for i in range(_breath.size() - 1, -1, -1):
		_breath[i][2] = float(_breath[i][2]) - dt if float(_breath[i][2]) > 0.0 and float(_breath[i][2]) < 5.0 else _breath[i][2]
		if float(_breath[i][2]) <= 0.0:
			_breath[i][3] = float(_breath[i][3]) - dt
			_breath[i][0] += (_breath[i][1] as Vector2) * dt * maxf(0.15, float(_breath[i][3]))
			if float(_breath[i][3]) <= 0.0:
				_breath.remove_at(i)
	queue_redraw()
	if want <= 0.0 and open <= 0.0 and _breath.is_empty():
		queue_free()


func _draw() -> void:
	# (as he walks his head goes down and up a little at each step of his forepaws)
	var nod := Vector2(1.5 * sin(t * 3.6 + beat), roundf(3.0 * absf(sin(t * 3.6 + beat)))) if walks else Vector2.ZERO
	var mid := Vector2(0, -up) + nod
	var lid := open
	# (each blinks now and then; he, at the moment he gives himself away, twice)
	var b := fmod(t + beat * 1.3, 3.4)
	if walks and b < 0.12:
		lid = 0.0
	if mum:
		lid = 0.0
	if _told >= 0.0 and (t - _told < 0.14 or t - _told > 0.26 and t - _told < 0.38):
		lid = 0.0
	for q in _breath:
		if float(q[2]) > 0.0:
			continue
		_puff((mid + Vector2(0, 15) + (q[0] as Vector2)).round(), float(q[4]) * (1.6 - 0.9 * minf(1.0, float(q[3]))), float(q[3]), int(q[5]))
	if open > 0.01:
		var apart: float = 13.0 - 5.0 * absf(_way.x)
		for s in [-1.0, 1.0]:
			if s > 0.0 or left > 0.01:
				_eye(mid + Vector2(s * apart + _way.x * 4.0, absf(_way.x) * s * signf(_way.x) * 2.0), s, lid * (left if s < 0.0 else 1.0))


## One eye: a slant of fire in a black pit, its inner end lower.
func _eye(p: Vector2, s: float, lid: float) -> void:
	var k := 1.15 + 0.35 * flare
	var h := maxf(0.14, lid) * (1.0 + 0.3 * flare)
	for q in [[11.0, 0.12], [7.5, 0.20]]:
		var pts := PackedVector2Array()
		for i in 10:
			var a := i * TAU / 10.0
			pts.append((p + Vector2(cos(a) * float(q[0]), sin(a) * float(q[0]) * 0.66) * k).round())
		_poly(pts, Color(0.70, 0.14, 0.16, float(q[1]) * open * (1.0 + flare)))
	var F := func(u: float, v: float) -> Vector2: return (p + Vector2(-s * u, v) * k).round()
	_poly(PackedVector2Array([F.call(-8.0, -4.4 * h), F.call(-2.0, -4.6 * h), F.call(4.0, -1.0 * h), F.call(8.0, 3.0), F.call(2.0, 4.0 * h + 0.5), F.call(-4.0, 1.8 * h)]), Color("#120614"))
	_poly(PackedVector2Array([F.call(-6.4, -3.0 * h), F.call(-1.8, -3.2 * h), F.call(3.4, 0.0), F.call(6.0, 2.2), F.call(1.6, 2.6 * h), F.call(-3.4, 1.0 * h)]), Color("#d62c26"))
	if lid > 0.3:
		_poly(PackedVector2Array([F.call(-4.6, -2.2 * h), F.call(-1.2, -2.3 * h), F.call(2.8, 0.3), F.call(1.2, 1.8 * h), F.call(-2.8, 0.4 * h)]), Color("#ff8a2c"))
		_poly(PackedVector2Array([F.call(-2.6, -1.7 * h), F.call(0.4, -1.3), F.call(1.6, 0.6), F.call(-1.0, 0.5)]), Color("#ffe896"))


## A piece of his breath: torn, its upper left edge lit, holes in it as it goes.
func _puff(p: Vector2, r: float, left: float, seed_: int) -> void:
	var pts := PackedVector2Array()
	var lit := PackedVector2Array()
	for i in 8:
		var a := i * TAU / 8.0
		var k := 0.65 + 0.55 * fposmod(sin(seed_ * 12.9 + i * 78.2) * 43758.5, 1.0)
		var q := (p + Vector2(cos(a) * r * 1.5, sin(a) * r * 0.8) * k).round()
		pts.append(q)
		lit.append((q * 0.62 + (p + Vector2(-2, -2)) * 0.38).round())
	var fade := clampf(left / 0.35, 0.0, 1.0)
	_poly(pts, Color(FOG[1], 0.80 * fade))
	_poly(lit, Color(FOG[2], 0.90 * fade))


func _poly(pts: PackedVector2Array, c: Color) -> void:
	var q := PackedVector2Array()
	for p in pts:
		if q.is_empty() or q[-1] != p:
			q.append(p)
	if q.size() > 2 and q[0] == q[-1]:
		q.remove_at(q.size() - 1)
	if q.size() > 2 and not Geometry2D.triangulate_polygon(q).is_empty():
		draw_colored_polygon(q, c)
