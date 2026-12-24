## THE FIFTEEN BIG ONES ON THE GIANT RAT KING (floor 12, RATKING_GIANT: act2/ratking.gd): whole rats, each a small figure of its own laid on
## his picture at the place marked for it (src/art/ratking_riders.ts; fight.json `on`), so that he is never still and is seen to be made of
## rats. Each holds on; sniffs; looks round; changes its grip. A HEAVY BLOW and three or four lose their hold: they fall, run round him and
## climb up again. THE LOWER HIS LIFE, THE FEWER are left: those run off for good, and where they sat the dark knot of tails is seen.
## A child of his own picture, so it flashes, fades and stands where he does. Nothing here harms or is harmed.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/act2/ratking_ink.gd")

## (how many are on him by the life he has left: all to nine tenths of it, `LEFT` at nothing)
const LEFT := 3
const FULL := 0.9
## (a blow that takes this share of his life shakes some off, no oftener than `REST` seconds)
const HEAVY := 0.022
const REST := 1.6
const FALL := 0.42
const RUN := 1.5
const CLIMB := 0.45

enum {ON, OFF, GONE}

var m
var art
var rats = null
var _st: Array = []
var _k: Array = []
var _next: Array = []
var _life := -1.0
var _since := 9.0
var _tex = null
var _dirty := true


static func on(m_, art_) -> Node2D:
	for c in m_._sprite.get_children():
		if c.has_meta("rkriders"):
			return c
	var r = load("res://scripts/act2/ratking_riders.gd").new()
	r.set_meta("rkriders", true)
	r.m = m_
	r.art = art_
	m_._sprite.add_child(r)
	return r


func _ready() -> void:
	process_priority = 101
	material = Ink.paint()
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	for i in 15:
		_st.append(ON)
		_k.append(0)
		_next.append(randf() * 1.5)


## [side, marks] of the picture he is shown in now (none: he is a ball, or all apart).
func _marks() -> Array:
	var t = m._sprite.texture
	return t.get_meta("on") if t != null and t.has_meta("on") else []


## Where one of them is on the screen now, from his feet (INF: not to be seen).
func _spot(i: int) -> Vector2:
	var a := _marks()
	if not a.is_empty():
		var l: Array = a[1]
		for j in range(0, l.size(), 4):
			if int(l[j]) == i:
				return m._sprite.position + Vector2(l[j + 2], l[j + 3]) * m._sprite.scale
	return Vector2.INF


func held() -> int:
	return _st.count(ON)


func gone() -> int:
	return _st.count(GONE)


func _may() -> int:
	return clampi(ceili(lerpf(LEFT, 15.0, clampf(m.life / maxf(1.0, m.max_life) / FULL, 0.0, 1.0))), LEFT, 15)


func _process(dt: float) -> void:
	if m == null or not is_instance_valid(m):
		return
	for i in 15:
		_next[i] -= dt
		if _next[i] <= 0.0:
			# (most of the time it only holds on)
			var was: int = _k[i]
			_k[i] = 0 if was != 0 and randf() < 0.7 else randi_range(1, 3)
			_next[i] = randf_range(0.5, 1.9) if _k[i] == 0 else randf_range(0.16, 0.5)
			_dirty = true
	_since += dt
	var life: float = m.life
	if _life < 0.0:
		_life = life
	if not m.dead and rats != null and m.get("cine") == null and not _marks().is_empty():
		var lost: float = (_life - life) / maxf(1.0, m.max_life)
		if lost >= HEAVY and _since >= REST:
			_since = 0.0
			_shaken(randi_range(3, 4))
		elif 15 - gone() > _may() and _since >= 0.35:
			_since = maxf(_since, REST - 0.6)
			_shaken(1)
		_life = life
	if m._sprite.texture != _tex or self_modulate != m._sprite.self_modulate or _dirty:
		_tex = m._sprite.texture
		self_modulate = m._sprite.self_modulate
		_dirty = false
		queue_redraw()


func _shaken(n: int) -> void:
	var l: Array = []
	for i in 15:
		if _st[i] == ON and _spot(i) != Vector2.INF:
			l.append(i)
	l.shuffle()
	for i in l.slice(0, n):
		_fall(i, 15 - gone() > _may())


## ONE LOSES ITS HOLD: down off him, and round him, and up again; or (`last`) away for a crack in the wall.
func _fall(i: int, last: bool) -> void:
	_st[i] = GONE if last else OFF
	_dirty = true
	var o := Iso.to_screen(1, 0) - Iso.to_screen(0, 0)
	var spot := _spot(i)
	# (the floor under it, on the eye's side of him, and how high over that it is)
	var under := func(p: Vector2) -> Array:
		var d := Vector2(1, -1) * (p.x / (2.0 * o.x)) + Vector2(0.7, 0.7)
		return [d, 1.4 * o.y - p.y]
	var a: Array = under.call(spot)
	var from: Vector2 = m.world + a[0]
	var high: float = a[1]
	var ang: float = (a[0] as Vector2).angle()
	var out := Vector2.from_angle(ang)
	var land: Vector2 = from + out * randf_range(0.6, 1.3)
	var round := randf_range(1.6, 3.2) * (1.0 if randf() < 0.5 else -1.0)
	var kind := "big" + "abcd"[int(art._d["coats"][i])]
	var run := RUN * randf_range(0.8, 1.25)
	var pace := randf_range(5.0, 7.0)
	var me := self
	rats._rat(kind, func(t: float) -> Dictionary:
		if t < FALL:
			var q := t / FALL
			return {"at": from.lerp(land, q), "up": maxf(0.0, high * (1.0 - q * q) + 34.0 * q * (1.0 - q))}
		var u := t - FALL
		if last:
			return {"at": land + out * u * pace, "up": 0.0, "a": clampf((1.3 - u) / 0.3, 0.0, 1.0)}
		if not is_instance_valid(me) or not is_instance_valid(me.m):
			return {}
		var home: Vector2 = me.m.world
		if u < run:
			var q2 := u / run
			var ring := home + Vector2.from_angle(ang + round * q2) * lerpf(2.4, 1.3, q2 * q2)
			return {"at": land.lerp(ring, clampf(q2 * 4.0, 0.0, 1.0)), "up": 0.0}
		# (up him, to its own place)
		var s2: Vector2 = me._spot(i)
		if s2 == Vector2.INF:
			return {}
		var b: Array = under.call(s2)
		var q3 := clampf((u - run) / CLIMB, 0.0, 1.0)
		return {"at": (home + Vector2.from_angle(ang + round) * 1.3).lerp(home + b[0], clampf(q3 * 2.0, 0.0, 1.0)), "up": float(b[1]) * q3}, FALL + (1.3 if last else run + CLIMB))
	if not last:
		get_tree().create_timer(FALL + run + CLIMB, false).timeout.connect(func():
			if is_instance_valid(me) and me._st[i] == OFF:
				me._st[i] = ON
				me._dirty = true)


func _draw() -> void:
	var a := _marks()
	if a.is_empty():
		return
	var side: int = a[0]
	var l: Array = a[1]
	for j in range(0, l.size(), 4):
		if _st[int(l[j])] != ON and int(art._d["bare"][int(l[j])]) == 1:
			_lay(side, "bare%d:%d" % [l[j], l[j + 1]], l[j + 2], l[j + 3])
	for j in range(0, l.size(), 4):
		if _st[int(l[j])] == ON:
			_lay(side, "big%d:%d:%d" % [l[j], l[j + 1], _k[int(l[j])]], l[j + 2], l[j + 3])


func _lay(side: int, key: String, x: float, y: float) -> void:
	var r: Array = art._d["sides"][side][key]
	draw_texture_rect_region(art._sheet(side), Rect2(x - r[4], y - r[5], r[2], r[3]), Rect2(r[0], r[1], r[2], r[3]))
