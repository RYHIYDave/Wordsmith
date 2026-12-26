## A WOLF'S TWO EYES IN THE MIST (act1/wolf_hunt.gd): side by side as he looks at one, low, at a wolf's height; they burn, blink together, and go with the nod of a walking wolf. The
## pair that is he BREATHES: two jets from under them that billow out into one white cloud, twice as broad as the eyes stand apart, so that it is seen on a phone: the one honest sign.
## Drawn on the picture's own dots, among what stands.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
## (his breath: the blue under it, its body, its lit side; how many billows it is made of; how often he breathes)
const FOG := [Color("#5866ae"), Color("#9fb0e2"), Color("#ffffff")]
const BILLOWS := 20
const EVERY := 1.15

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
## (his breath is seen whole, whatever mist lies before him)
var _cloud: Node2D


func _ready() -> void:
	# (they burn in it: no tongue of it goes over them)
	z_index = 1
	_cloud = Node2D.new()
	_cloud.z_index = 1
	_cloud.draw.connect(_draw_breath)
	add_child(_cloud)


## At `p` (world), looking `way` (world), `high` dots over the floor.
func at(p: Vector2, way: Vector2, high: float) -> void:
	position = Iso.to_screen(p.x, p.y).round()
	_way = Iso.to_screen(way.x, way.y).normalized()
	up = high


func shut(secs: float) -> void:
	quick = secs
	want = 0.0
	# (he is out of it: what goes out there goes out behind him)
	z_index = 0
	_cloud.z_index = 0


func _process(dt: float) -> void:
	t += dt
	open = move_toward(open, want, dt / quick)
	if tells and _told < 0.0:
		_told = t
	if _told >= 0.0 and want > 0.0 and not mum:
		var a := fmod(t - _told, EVERY)
		if a < dt * 1.01 and a >= 0.0:
			for i in BILLOWS:
				var side := -1.0 if i % 2 else 1.0
				# (the first go furthest, and are the smallest: out there it comes apart; none goes up over his eyes)
				var far := randf()
				var way := Vector2(side * lerpf(18.0, 150.0, far) + _way.x * 52.0, randf_range(-20.0, 34.0) * (0.4 + 0.6 * far) + maxf(0.0, _way.y) * 26.0)
				_breath.append([Vector2(side * 4.0, 0.0), way, 0.014 * i + 0.08 * (1.0 - far), randf_range(0.55, 0.95), lerpf(14.0, 4.5, far) * randf_range(0.8, 1.15), randi() % 1000])
	for i in range(_breath.size() - 1, -1, -1):
		_breath[i][2] = float(_breath[i][2]) - dt if float(_breath[i][2]) > 0.0 and float(_breath[i][2]) < 5.0 else _breath[i][2]
		if float(_breath[i][2]) <= 0.0:
			_breath[i][3] = float(_breath[i][3]) - dt
			_breath[i][0] += (_breath[i][1] as Vector2) * dt * pow(maxf(0.1, float(_breath[i][3])), 1.6) + Vector2(0, -9.0 * dt)
			if float(_breath[i][3]) <= 0.0:
				_breath.remove_at(i)
	queue_redraw()
	if tells:
		_cloud.queue_redraw()
	if want <= 0.0 and open <= 0.0 and _breath.is_empty():
		queue_free()


## Between his eyes. (As he walks his head goes down and up a little at each step of his forepaws.)
func _mid() -> Vector2:
	return Vector2(0, -up) + (Vector2(1.5 * sin(t * 3.6 + beat), roundf(3.0 * absf(sin(t * 3.6 + beat)))) if walks else Vector2.ZERO)


## All its billows together, so that it is one cloud: the blue under it, its body, and the side of it that looks up to the moon.
func _draw_breath() -> void:
	var mid := _mid()
	for pass_ in 3:
		for q in _breath:
			if float(q[2]) > 0.0:
				continue
			var left_ := float(q[3])
			var r: float = float(q[4]) * (0.35 + 0.65 * smoothstep(0.95, 0.55, left_)) * smoothstep(0.0, 0.26, left_)
			var p: Vector2 = mid + Vector2(0, 17) + (q[0] as Vector2)
			_billow(_cloud, p + [Vector2(1, 4), Vector2.ZERO, Vector2(-0.2, -0.36) * r][pass_], [r * 0.98, r, r * 0.56][pass_], int(q[5]), FOG[pass_])


func _draw() -> void:
	var mid := _mid()
	var lid := open
	# (each blinks now and then; he, at the moment he gives himself away, twice)
	var b := fmod(t + beat * 1.3, 3.4)
	if walks and b < 0.12:
		lid = 0.0
	if mum:
		lid = 0.0
	if _told >= 0.0 and (t - _told < 0.14 or t - _told > 0.26 and t - _told < 0.38):
		lid = 0.0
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


## One billow of his breath, broader than high, its rim in lumps.
func _billow(on: CanvasItem, p: Vector2, r: float, seed_: int, c: Color) -> void:
	if r < 1.5:
		return
	var pts := PackedVector2Array()
	for i in 10:
		var a := i * TAU / 10.0
		var k := 0.84 + 0.3 * fposmod(sin(seed_ * 12.9 + i * 78.2) * 43758.5, 1.0)
		pts.append((p + Vector2(cos(a) * r * 1.25, sin(a) * r * 0.86) * k).round())
	_poly(pts, c, on)


func _poly(pts: PackedVector2Array, c: Color, on: CanvasItem = self) -> void:
	var q := PackedVector2Array()
	for p in pts:
		if q.is_empty() or q[-1] != p:
			q.append(p)
	if q.size() > 2 and q[0] == q[-1]:
		q.remove_at(q.size() - 1)
	if q.size() > 2 and not Geometry2D.triangulate_polygon(q).is_empty():
		on.draw_colored_polygon(q, c)
