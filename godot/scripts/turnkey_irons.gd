## THE TURNKEY'S IRONS OFF HIS HAND (turnkey_key.gd): the chain from his hand, as his picture has it, to the shackle; the hero they shut on hauled in on his heels.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const New := preload("res://scripts/turnkey_anew.gd")
## (hero.gd `fling_pic`: his struck picture, as boss_cine.gd REEL has it)
const STRUCK := [46, 0.22]
const DARK := Color("#070512")
const IRON := [Color("#282e44"), Color("#5a6a80"), Color("#a8bccb"), Color("#f0fbff")]
static var _hands := {}

var tk
var m
var row
var hero
## Whom they have shut on: the hero, or one of his own.
var who
## Which way they were flung, how far they have gone (tiles), how far they may; on his ankle; past him.
var dir := Vector2.ZERO
var gone_by := 0.0
var most := 0.0
var on := false
var missed := false
var freed := false
var _d0 := 0.0
var _u0 := 0.0
var _taut := 0.0
var _stamp := 0
var _back := 0.0
var _puffs: Array = []
var _next := 0.0
var _hauling := false
## (the shackle, before or on the hero's feet; and what is drawn before the Turnkey or behind him)
var _cuff: Node2D


func begun(rules, his, r, h) -> void:
	tk = rules
	m = his
	row = r
	hero = h
	who = h
	dir = m.face
	most = tk.HAUL_REACH
	r.stands.add_child(self)
	_cuff = Node2D.new()
	r.stands.add_child(_cuff)
	_cuff.draw.connect(_draw_cuff)
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	if _hands.is_empty():
		_hands = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [New.DIR, New.DRAWN]))["hand"]
	_stamp = Time.get_ticks_msec()


func at() -> Vector2:
	return who.world if on else m.world + dir * gone_by


func step(t0: float, t1: float, H: Dictionary) -> void:
	_stamp = Time.get_ticks_msec()
	if not on and not missed:
		var was := gone_by
		var from := float(H["throw"])
		gone_by = maxf(gone_by, (t1 - from) * tk.HAUL_FLY + 0.4)
		var n := 8
		for j in range(1, n + 1):
			var g := lerpf(was, gone_by, float(j) / n)
			var q: Vector2 = m.world + dir * g
			# (one of his own in the way: him, then)
			for o in m.mgr.list:
				if not on and is_instance_valid(o) and o != m and not o.dead and not o.held_in and o.state != "rise" and o.world.distance_to(q) < 0.42:
					who = o
					on = true
					tk._say(m.mgr.sfx, "gate_fall", -5.0, 1.15, 1)
			if on:
				break
			# (as wide as they have opened by then)
			var o2: Vector2 = hero.world - m.world
			if absf(o2.dot(dir) - g) < 0.4 and absf(o2.cross(dir)) < tk.wide(g) and hero.alive and hero._invuln <= 0.0:
				on = true
				tk.tell("tk_haul")
				_shut()
				break
			if g > most or not row.map.open_at(floori(q.x), floori(q.y)):
				gone_by = g
				missed = true
				break
		return
	if missed:
		return
	# (A ROLL OR A DODGE AS THEY SHUT: out of them)
	var pull := float(H["pull"])
	if who == hero and not _hauling and t1 < pull + 0.1 and (hero._invuln > 0.0 or (hero.roll != null and hero.roll.active())):
		gone_by = m.world.distance_to(hero.world)
		dir = (hero.world - m.world).normalized()
		on = false
		missed = true
		freed = true
		return
	var here := float(H["here"])
	if not is_instance_valid(who) or (who != hero and who.dead):
		who = hero
		on = false
		missed = true
		gone_by = 1.4
		return
	if t1 >= pull + 0.1 and t1 < here:
		if not _hauling:
			_hauling = true
			_d0 = m.world.distance_to(who.world)
			_u0 = smoothstep(pull, here, t1 - (t1 - t0))
			hero.kick(3.0)
			tk._say(m.mgr.sfx, "f3_ball", -4.0, 0.75, 1)
		_taut = 1.0
		var u := (smoothstep(pull, here, t1) - _u0) / maxf(0.01, 1.0 - _u0)
		var want := _d0 + (minf(_d0, tk.HAUL_TO) - _d0) * u
		var d: Vector2 = who.world - m.world
		var way := d.normalized() if d.length() > 0.05 else dir
		var go := d.length() - want
		while go > 0.0:
			var s := minf(go, 0.08)
			var p: Vector2 = who.world - way * s
			if not (hero._clear(p.x, p.y) if who == hero else m.mgr.clear(p.x, p.y, 0.3)):
				break
			who.world = p
			go -= s
		if who != hero:
			who.stun_t = maxf(who.stun_t, 0.7)
			who._place()
		else:
			hero.root_t = maxf(hero.root_t, 0.05)
			if hero.roll != null and hero.roll.active():
				hero.roll.mv = {}
			hero._turn(-way)
			hero.fling_pic = STRUCK.duplicate()
			# (on his heels, his weight thrown back from the chain)
			hero._sprite.rotation = clampf((way.x - way.y) * 0.22, -0.26, 0.26)
		_next -= t1 - t0
		if _next <= 0.0:
			_next = 0.045
			_puffs.append({"at": who.world + Vector2(randf_range(-0.15, 0.15), randf_range(-0.15, 0.15)), "t": 0.0, "s": randf_range(5.0, 9.0)})
		if who == hero:
			hero._place()
	elif t1 >= here and _hauling:
		let_go()
	if t1 >= here + 0.1:
		_taut = 0.0
		_back = clampf((t1 - here - 0.1) / 0.2, 0.0, 1.0)


func _shut() -> void:
	m.harm_hero(hero, m._roll() * tk.HAUL_SHARE)
	hero.kick(3.0)
	tk._say(m.mgr.sfx, "gate_fall", -4.0, 1.15, 1)


func let_go() -> void:
	if _hauling:
		_hauling = false
		if who == hero:
			hero.fling_pic = []
			hero._sprite.rotation = 0.0


func gone() -> void:
	let_go()
	if is_instance_valid(_cuff):
		_cuff.queue_free()
	queue_free()


func _exit_tree() -> void:
	if is_instance_valid(hero):
		let_go()


func _process(dt: float) -> void:
	# (he has been stunned, frozen or put to sleep in the middle of it, or the hero is down: nobody is held by it)
	if not is_instance_valid(m) or Time.get_ticks_msec() - _stamp > 400 or not hero.alive:
		gone()
		return
	for p in _puffs:
		p["t"] += dt
	_puffs = _puffs.filter(func(p): return p["t"] < 0.42)
	if missed:
		_back = minf(1.0, _back + dt / 0.26)
	var away: bool = dir.x + dir.y < -0.1
	var o := Iso.to_screen(m.world.x, m.world.y)
	position = o + Vector2(0, -1.0 if away else 1.0)
	var q := at()
	_cuff.position = Iso.to_screen(q.x, q.y) + Vector2(0, 1.5)
	queue_redraw()
	_cuff.queue_redraw()


## Where his hand is, from his feet, screen dots.
func _hand() -> Vector2:
	var l: String = m._list
	var side: int = m.art.side_of(m.face.x, m.face.y, true)[0]
	if not _hands.has(l):
		return Vector2(0, -40)
	var L: Array = _hands[l][side]
	var p: Array = L[clampi(int(m._anim_t * 30.0), 0, L.size() - 1)]
	return Vector2(p[0], p[1])


func _end() -> Vector2:
	var q := at()
	var e := Iso.to_screen(q.x, q.y) + Vector2(0, -5.0)
	var h := Iso.to_screen(m.world.x, m.world.y) + _hand()
	if not on and not missed:
		# (from his hand down to the ankles)
		e.y -= 34.0 * clampf(1.0 - gone_by / 2.6, 0.0, 1.0)
	return e.lerp(h, _back * _back * (3.0 - 2.0 * _back))


func _draw() -> void:
	draw_set_transform(-position)
	for p in _puffs:
		var k: float = p["t"] / 0.42
		var o := Iso.to_screen(p["at"].x, p["at"].y) - Vector2(0, 7.0 * k)
		var s: float = p["s"] * (0.6 + 0.9 * k)
		var pts := PackedVector2Array()
		for j in 6:
			var a := TAU * j / 6.0 + s
			var r := s * (0.7 + 0.45 * New._h(j + int(s * 9.0), 4))
			pts.append((o + Vector2(cos(a) * r, sin(a) * r * 0.55)).round())
		draw_colored_polygon(pts, Color(New.DUST[1 + int(s) % 3], 0.6 * (1.0 - k)))
	if _back >= 1.0:
		return
	var A := Iso.to_screen(m.world.x, m.world.y) + _hand()
	var B := _end()
	var full := A.distance_to(B)
	if full < 6.0:
		return
	var n := maxi(2, int(full / 7.0))
	var slack := (1.0 - _taut) * minf(16.0, full * 0.12)
	var last := A
	for i in range(1, n + 1):
		var u := float(i) / n
		var c := (A.lerp(B, u) + Vector2(0, slack * sin(PI * u) + (1.0 - _taut) * 3.0 * sin(i * 1.3 + gone_by * 5.0) * sin(PI * u))).round()
		var w := (c - last).normalized()
		var v := Vector2(-w.y, w.x)
		var mid := (c + last) * 0.5
		if i % 2 == 0:
			draw_line(last - w, c + w, DARK, 6.0)
			for s in [-1.0, 1.0]:
				draw_line(last + v * 1.5 * s, c + v * 1.5 * s, IRON[1] if v.y * s > 0.0 else IRON[2], 1.0)
		else:
			draw_line(last - w, c + w, DARK, 4.0)
			draw_line(last, c, IRON[2], 2.0)
			if i % 6 == 1 or _taut > 0.0:
				draw_rect(Rect2(mid.round(), Vector2(2, 1)), IRON[3])
		last = c


## The pair opened out as it flies, `k` -1 or 1: how far each is from the middle, screen dots.
func _open(k: float) -> Vector2:
	var v: Vector2 = dir.orthogonal() * tk.wide(gone_by) * 0.86 * k * (1.0 - _back)
	return Iso.to_screen(v.x, v.y)


func _draw_cuff() -> void:
	if _back >= 1.0:
		return
	if New._fx == null:
		New._fx = JSON.parse_string(FileAccess.get_file_as_string(New.ROW + "irons_anew.json"))
	var C: Dictionary = New._fx["canvas"]
	var size := Vector2(float(C["w"]), float(C["h"]))
	var anchor := Vector2(float(C["ax"]), float(C["ay"]))
	var p := _end() - _cuff.position
	if on and _back <= 0.0:
		_cuff.draw_texture_rect_region(New._pic("irons_anew_ankles"), Rect2((p - anchor + Vector2(0, 7)).round(), size), Rect2(0, 0, size.x, size.y))
	else:
		var n := int(New._fx["spin_frames"])
		var f := posmod(int(gone_by * 2.6 + _back * 9.0), n)
		# (a cuff at either end of the chain between them)
		var a := p + _open(-1.0)
		var b := p + _open(1.0)
		var n2 := maxi(3, int(a.distance_to(b) / 6.0))
		for i in n2:
			var c0 := a.lerp(b, float(i) / n2).round()
			var c1 := a.lerp(b, float(i + 1) / n2).round()
			_cuff.draw_line(c0, c1, DARK, 5.0 if i % 2 == 0 else 4.0)
			_cuff.draw_line(c0, c1, IRON[2] if i % 2 == 0 else IRON[1], 2.0)
		for e in [a, b]:
			for z in [[7.0, 5.0, DARK], [6.0, 3.0, IRON[2]]]:
				_cuff.draw_arc(e, z[0], 0.6 + f, 5.6 + f, 10, z[2], z[1])
