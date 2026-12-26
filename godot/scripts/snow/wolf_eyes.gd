## A WOLF'S TWO EYES IN THE MIST (act1/wolf_hunt.gd): side by side as he looks at one, low, at a wolf's height; they burn, blink together, and go with the nod of a walking wolf. The
## pair that is he BREATHES: two short jets out of his nostrils (snow/wolf_breath.gd), and the mist before his muzzle is blown apart by them: the one honest sign.
## Drawn on the picture's own dots, among what stands.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Breath := preload("res://scripts/snow/wolf_breath.gd")
## (how often he breathes)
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
## (where the hero is from him, on the screen)
var toward := Vector2(0, 1)
var _told := -1.0
var _blew := -1
var _way := Vector2(0, 1)
## (the breath he is blowing, or the one before it, while there is any of it)
var breath = null


func _ready() -> void:
	# (they burn in it: no tongue of it goes over them)
	z_index = 1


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
	if breath != null and is_instance_valid(breath):
		breath.z_index = 0


func _process(dt: float) -> void:
	t += dt
	open = move_toward(open, want, dt / quick)
	if tells and _told < 0.0:
		_told = t
	if breath != null and not is_instance_valid(breath):
		breath = null
	# (one breath at a time: counted, so that none is blown twice)
	if _told >= 0.0 and int((t - _told) / EVERY) > _blew:
		_blew = int((t - _told) / EVERY)
		if want > 0.0 and not mum:
			breath = Breath.new()
			breath.z_index = 1
			add_child(breath)
			breath.snorts(global_position + _nose(), toward)
	if breath != null:
		breath.mouth = global_position + _nose()
	queue_redraw()
	if want <= 0.0 and open <= 0.0 and breath == null:
		queue_free()


## What his breath blows apart of the mist (snow/wolf_mist.gd snort).
func blown() -> Vector4:
	if breath == null or not is_instance_valid(breath):
		return Vector4.ZERO
	var p: Vector2 = position + _nose() + Vector2(toward.x * 24.0 if absf(toward.x) >= 0.62 else 0.0, 15.0)
	return Vector4(p.x, p.y, 106.0, breath.blows())


## Where his nose is: before his eyes the way he looks, and lower.
func _nose() -> Vector2:
	return _mid() + Vector2(_way.x * 13.0, 12.0 + 5.0 * _way.y).round()


## Between his eyes. (As he walks his head goes down and up a little at each step of his forepaws.)
func _mid() -> Vector2:
	return Vector2(0, -up) + (Vector2(1.5 * sin(t * 3.6 + beat), roundf(3.0 * absf(sin(t * 3.6 + beat)))) if walks else Vector2.ZERO)


func _draw() -> void:
	var mid := _mid()
	var lid := open
	# (each blinks now and then; he, at the moment he gives himself away: then they stand wide open over his breath)
	var b := fmod(t + beat * 1.3, 3.4)
	if walks and b < 0.12:
		lid = 0.0
	if mum:
		lid = 0.0
	if _told >= 0.0 and t - _told < 0.12:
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


func _poly(pts: PackedVector2Array, c: Color) -> void:
	var q := PackedVector2Array()
	for p in pts:
		if q.is_empty() or q[-1] != p:
			q.append(p)
	if q.size() > 2 and q[0] == q[-1]:
		q.remove_at(q.size() - 1)
	if q.size() > 2 and not Geometry2D.triangulate_polygon(q).is_empty():
		draw_colored_polygon(q, c)
