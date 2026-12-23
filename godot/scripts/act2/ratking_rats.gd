## WHAT GOES WITH THE GIANT RAT KING (floor 12, RATKING_GIANT: act2/ratking.gd), beside his own picture:
##   HIS RATS, one by one, each a picture of its own among what stands (so that the hero stands IN them): those that fall off him as he
##     lands or turns, and run back in (`spill`); his unknotting's flood, from where his burst threw them, past the hero on both sides and
##     up into the heap, THE SMALL ONE with the crown among them, the others giving him room (`flood`); his death's, for the cracks, one
##     of them making off with the crown (`flee`).
##   THE GOLD RING of whoever is aimed at, UNDER him, as broad as he stands (touch.gd leaves it to him: `own_ring`).
##   THE PICTURE DRAWN BACK as his fight begins, as floor 10's is on the Colossus's stone (act1/stone.gd _camera), so that he is whole in
##     it, his crown clear of his name: come to gently, and given back when he is dead.
##   And he is seen through while the hero stands behind him.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/act2/ratking_ink.gd")
const Touch := preload("res://scripts/touch.gd")

const VIEW := {"zoom": 0.84, "ease": 2.0, "glide": 2.6, "near": 15.0}
## (how high he comes, sat up, his crown with him; what the screen's name and bar take of its top, what the buttons take of its foot; the furthest the picture leans)
const HIGH := 286.0
const TOP := 62.0
const FOOT := 128.0
const LEAN := 190.0
const RING := 1.75
const SEEN_THROUGH := 0.55
const FLOOD := 112
## (the hall's light on him, as on whoever is as big: where, how far up, how far round, how strong: look.gd spot, game pixels)
const LIT := [[45.0, 95.0, 1.0], [95.0, 70.0, 0.8], [8.0, 95.0, 0.9]]

var m
var art
var look
var hero
var zoom := 1.0
var lean := 0.0
var fighting := false
var _rats: Array = []
var _spare: Array = []
var _shade := 1.0
var _since := 0.0
var _faced := -1
## (what his fastest moments leave behind them in the air: his own picture of a moment ago, fading: his ball let go, his burst)
const TRAIL := [0.42, 0.26, 0.14]
var _ghosts: Array = []
var _past: Array = []


func _ready() -> void:
	# (after the hero's own step, which sets his camera)
	process_priority = 100
	z_index = 0
	set_meta("ratking", true)


# --- his rats ---

func _rat(kind: String, move: Callable, dur: float) -> Dictionary:
	var s: Sprite2D
	if _spare.is_empty():
		s = Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		s.material = Ink.paint()
		look.stands.add_child(s)
	else:
		s = _spare.pop_back()
	s.texture = art._sheet(8)
	s.visible = false
	var r := {"s": s, "kind": ["rata", "rata", "rata", "ratb", "ratb", "ratc", "ratc", "ratd"].pick_random() if kind == "rat" else kind, "move": move, "t": 0.0, "dur": dur, "was": Vector2.INF, "gone": 0.0, "u": randf(), "way": randi() % 8}
	_rats.append(r)
	return r


## A rat's place now: `at` tiles, `up` screen dots over the floor, `a` how much of it is seen.
func _put(r: Dictionary, dt: float) -> bool:
	r["t"] += dt
	var s: Sprite2D = r["s"]
	if float(r["t"]) >= float(r["dur"]):
		return false
	var p: Dictionary = r["move"].call(float(r["t"]))
	if p.is_empty():
		s.visible = false
		return true
	var at: Vector2 = p["at"]
	if r["was"] != Vector2.INF:
		var d: Vector2 = at - r["was"]
		if d.length() > 0.02:
			r["way"] = Ink.eighth(d.x, d.y)
			r["u"] = fmod(float(r["u"]) + d.length() / 1.1, 1.0)
	r["was"] = at
	var up: float = p.get("up", 0.0)
	var q: Array = art._d["shared"]["%s%d:%d" % [r["kind"], r["way"], int(float(r["u"]) * 6.0) % 6]]
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.offset = -Vector2(q[4], q[5] + up)
	s.position = Iso.to_screen(at.x, at.y)
	s.modulate.a = p.get("a", 1.0)
	s.visible = true
	return true


func _drop(r: Dictionary) -> void:
	r["s"].visible = false
	_spare.append(r["s"])


func clear() -> void:
	for r in _rats:
		_drop(r)
	_rats.clear()


## SOME FALL OFF HIM, and run back in: `n` of them, thrown `far` tiles about the way `f` (all round: Vector2.ZERO), from `high` dots up.
func spill(n: int, far: float, f := Vector2.ZERO, high := 60.0) -> void:
	for i in n:
		var a := randf() * TAU if f == Vector2.ZERO else f.angle() + randf_range(-1.1, 1.1)
		var way := Vector2(cos(a), sin(a))
		var side := Vector2(-way.y, way.x) * randf_range(-0.9, 0.9)
		var from: Vector2 = m.world + way * 0.9
		var out := far * randf_range(0.55, 1.0)
		var dur := randf_range(0.85, 1.25)
		var h0 := high * randf_range(0.5, 1.0)
		_rat("rat", func(t: float) -> Dictionary:
			var k := t / dur
			if k < 0.42:
				var q := k / 0.42
				return {"at": from + way * out * (1.0 - (1.0 - q) * (1.0 - q)) + side * q * 0.4, "up": maxf(0.0, h0 * (1.0 - q * q * 1.5) + 30.0 * q * (1.0 - q))}
			var q2 := (k - 0.42) / 0.58
			var turned := from + way * out + side * 0.4
			var home: Vector2 = m.world if is_instance_valid(m) else from
			return {"at": turned.lerp(home + side * 0.6, q2 * q2) + side * 0.8 * sin(q2 * PI), "up": 0.0}, dur * 0.97)


## THE FLOOD, from where his burst threw them (`s`) to where he heaps himself up (`e`), over where the hero stood (`h`): `clock` his
## move's own clock (seconds since he was gone), so that they are where his swarm bites (act2/ratking.gd swarm9_span).
func flood(s: Vector2, e: Vector2, h: Vector2, clock: Callable, span: Callable, early: float) -> void:
	var l := e - s
	var len := maxf(l.length(), 0.1)
	var f := l / len
	var n := Vector2(-f.y, f.x)
	# (the small one goes by on the side of him that is nearer the eye)
	var mine := 1.0 if n.x + n.y > 0.0 else -1.0
	var hq := (h - s).dot(f) / len
	var hs := (h - s).dot(n)
	var part := func(q: float, v: float) -> float:
		# (they part round him, and close again)
		var k := maxf(0.0, 1.0 - absf(q - hq) * len / 1.7)
		var d := v - hs
		var want := 0.85 * sqrt(k)
		return v if absf(d) >= want else hs + (1.0 if d >= 0.0 else -1.0) * (want + absf(d) * 0.4)
	var king := func(q: float) -> float: return part.call(q, mine * 1.05 + 0.12 * sin(q * 9.0))
	for i in FLOOD:
		var one := i == 0
		var a := randf() * TAU
		var p0 := s + Vector2(cos(a), sin(a)) * randf_range(1.6, 4.6)
		var hh := 0.42 if one else (i + randf()) / float(FLOOD)
		var v0 := (2.0 * randf() - 1.0)
		# (thick about the middle, a few far out: no edge to it)
		v0 = signf(v0) * (0.2 + 1.35 * absf(v0)) + randf_range(-0.4, 0.4)
		var ahead := randf_range(-0.07, 0.07)
		var hop := randf_range(8.0, 22.0) if randf() < 0.25 and not one else 0.0
		var beat := randf() * TAU
		var wob := randf_range(0.1, 0.42)
		var freq := randf_range(6.0, 13.0)
		if one:
			p0 = s + f * 0.4 + n * mine * 1.2
		_rat("king" if one else "rat", func(_t: float) -> Dictionary:
			var tau: float = clock.call()
			if tau == INF:
				return {}
			var sp: Vector2 = span.call(maxf(0.0, tau))
			var q := lerpf(sp.y, sp.x, hh)
			if not one:
				q = clampf(q + ahead * sin(clampf(q, 0.0, 1.0) * PI) + 0.012 * sin(tau * 23.0 + beat), 0.0, 1.0)
			var v: float = king.call(q) if one else part.call(q, v0 + wob * sin(q * freq + beat))
			if not one:
				# (room for the one with the crown)
				var kq := lerpf(sp.y, sp.x, 0.42)
				if absf(q - kq) * len < 1.15:
					var kv: float = king.call(kq)
					if absf(v - kv) < 0.8:
						v = kv + (0.8 if v > kv else -0.8)
			var on := s + f * q * len + n * v
			var k := clampf((tau + early) / (early + 0.2 + 0.5 * hh), 0.0, 1.0)
			var at := p0.lerp(on, k * k * (3.0 - 2.0 * k))
			# (up the heap, and into it)
			var into := clampf((q - 0.86) / 0.14, 0.0, 1.0)
			if q >= 0.995:
				return {}
			return {"at": at, "up": hop * absf(sin(q * 14.0 + beat)) + 46.0 * into * into, "a": 1.0}, 4.0)


## THEY RUN FOR THE CRACKS, all of them, over `secs`; one makes off with the crown.
func flee(n: int, secs: float, thief_at: float) -> void:
	var from: Vector2 = m.world
	for i in n + 1:
		var last := i == n
		var a := randf() * TAU if not last else -0.35
		var way := Vector2(cos(a), sin(a))
		var side := Vector2(-way.y, way.x) * randf_range(-1.0, 1.0)
		var wait: float = thief_at if last else pow(randf(), 1.3) * secs
		var pace := randf_range(5.5, 8.5) if not last else 5.0
		var h0 := randf_range(20.0, 120.0) * (1.0 - wait / maxf(secs, 0.01)) if not last else 0.0
		var far := randf_range(6.0, 9.0)
		_rat("thief" if last else "rat", func(t: float) -> Dictionary:
			var u := t - wait
			if u < 0.0:
				return {}
			var d := 0.5 + u * pace
			var fall := clampf(u / 0.28, 0.0, 1.0)
			return {"at": from + way * d + side * sin(minf(d / far, 1.0) * PI) * 0.9, "up": h0 * (1.0 - fall * fall), "a": clampf((far - d) / 1.2, 0.0, 1.0)}, wait + far / pace)


# --- his ring, and the picture ---

func _aimed() -> bool:
	var T = m.mgr.main._touch if m.mgr.main.get("_touch") != null else m.mgr.main.get("touch")
	return T != null and T.get("lock") == m and T.mode != "tap" and m.get("cine") == null


## (his weight on the floor: dark under him, darkest between his feet)
static var _dark: GradientTexture2D


func _shade_under() -> void:
	if _dark == null:
		_dark = GradientTexture2D.new()
		_dark.fill = GradientTexture2D.FILL_RADIAL
		_dark.fill_from = Vector2(0.5, 0.5)
		_dark.fill_to = Vector2(1.0, 0.5)
		_dark.width = 64
		_dark.height = 32
		_dark.gradient = Gradient.new()
		_dark.gradient.offsets = PackedFloat32Array([0.0, 0.5, 1.0])
		_dark.gradient.colors = PackedColorArray([Color(0.03, 0.02, 0.07, 0.72), Color(0.03, 0.02, 0.07, 0.55), Color(0.03, 0.02, 0.07, 0.0)])
	var at: Vector2 = Iso.to_screen(m.world.x, m.world.y)
	var k := 1.0 if not m.dead else clampf(1.8 - m._anim_t, 0.12, 1.0)
	draw_texture_rect(_dark, Rect2(at - Vector2(128, 62) * k, Vector2(256, 128) * k), false)


func _draw() -> void:
	if not is_instance_valid(m) or not m._sprite.visible or m.get("cine") != null and not m.art.has_method("pic"):
		return
	_shade_under()
	if m.dead or not _aimed():
		return
	# (touch.gd _lock_ring, line for line, but under him)
	var c := Iso.to_screen(m.world.x, m.world.y)
	var n := roundi(RING * 16.0) * 4
	var quarter := n / 4
	var lit := roundi(quarter * 0.62)
	var turn := floori(Time.get_ticks_msec() / 100.0)
	for i in n:
		var k := posmod(i - turn, quarter)
		if k >= lit:
			continue
		var a := float(i) / n * TAU
		for w in [[0.09, 0], [0.0, 1 if k == 0 or k == lit - 1 else 2], [-0.06, 2 if k == 0 or k == lit - 1 else 3]]:
			var rr: float = RING + float(w[0])
			draw_rect(Rect2((c / 2.0 + Vector2(roundf((cos(a) - sin(a)) * 16.0 * rr), roundf((cos(a) + sin(a)) * 8.0 * rr))).floor() * 2.0, Vector2(2, 2)), Touch.RING[int(w[1])])


func _process(dt: float) -> void:
	for i in range(_rats.size() - 1, -1, -1):
		if not _put(_rats[i], dt):
			_drop(_rats[i])
			_rats.remove_at(i)
	if m == null or not is_instance_valid(m) or hero == null or not is_instance_valid(hero):
		return
	queue_redraw()
	_trail()
	if not m.dead:
		_turning(dt)
	if fighting:
		_lit(dt)
	# (seen through while the hero is behind him)
	var d: Vector2 = Iso.to_screen(hero.world.x, hero.world.y) - m.position
	var hid: bool = not m.dead and d.y < -8.0 and d.y > -150.0 and absf(d.x) < 105.0
	_shade = move_toward(_shade, SEEN_THROUGH if hid else 1.0, dt * 3.0)
	m._sprite.modulate.a = _shade
	_camera(dt)


## THE LIGHT ON HIM goes where he is (his flood's with it); what is said and shown over his head stands clear of his crown.
var _at := Vector2.INF
var _top := 80.0


## (how high the top of his picture is now, game pixels: monster.gd _head)
func head() -> float:
	return _top


func _lit(dt: float) -> void:
	var to: Vector2 = Iso.to_screen(m.world.x, m.world.y) / 2.0
	for r in _rats:
		if r["kind"] == "king" and r["was"] != Vector2.INF:
			to = Iso.to_screen(r["was"].x, r["was"].y) / 2.0
	_at = to if _at == Vector2.INF else _at.lerp(to, 1.0 - exp(-dt * 14.0))
	var k := 1.0 if not m.dead else clampf(5.6 - m._anim_t, 0.45, 1.0)
	for l in LIT:
		look.spot(_at - Vector2(0, float(l[0])), float(l[1]), float(l[2]) * k)
	if m._sprite.visible:
		_top += (-m._sprite.offset.y * m._sprite.scale.y / 2.0 - _top) * (1.0 - exp(-dt * 12.0))
	m._said_lift = _top + 26.0


func _trail() -> void:
	var on: bool = not m.dead and m.h2.fast_now()
	if on or not _past.is_empty():
		if _ghosts.is_empty():
			for i in TRAIL.size():
				var g := Sprite2D.new()
				g.centered = false
				g.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
				g.material = Ink.paint()
				look.stands.add_child(g)
				_ghosts.append(g)
		for i in _ghosts.size():
			_ghosts[i].visible = on and i < _past.size()
			if _ghosts[i].visible:
				var p: Dictionary = _past[i]
				_ghosts[i].texture = p["tex"]
				_ghosts[i].offset = p["offset"]
				# (behind him, whichever way he goes)
				_ghosts[i].position = p["at"] - Vector2(0, 1 + i)
				_ghosts[i].offset.y += 1 + i
				_ghosts[i].scale = m._sprite.scale
				_ghosts[i].modulate.a = float(TRAIL[i])
	if on:
		_past.push_front({"tex": m._sprite.texture, "offset": m._sprite.offset, "at": m.position + m._sprite.position})
		if _past.size() > TRAIL.size():
			_past.pop_back()
	else:
		_past.clear()


## (he goes round an eighth at a time, and some of him is thrown off in it)
func _turning(dt: float) -> void:
	var left: int = art.turn(m.face, dt)
	if _faced >= 0 and left >= 2 and _since > 0.7 and m._sprite.visible:
		_since = 0.0
		spill(4, 1.7, -m.face, 50.0)
	_since += dt
	_faced = left


func _camera(dt: float) -> void:
	var cam: Camera2D = hero._cam
	if cam == null or m.get("cine") != null:
		return
	var over: bool = m.dead and m._anim_t > 4.6
	var on: bool = fighting and not over and hero.world.distance_to(m.world) < float(VIEW["near"])
	var want: float = VIEW["zoom"] if on else 1.0
	if not on and zoom == 1.0 and absf(lean) < 0.5:
		return
	zoom += (want - zoom) * (1.0 - exp(-dt * float(VIEW["ease"])))
	if absf(want - zoom) < 0.002:
		zoom = want
	cam.zoom = Vector2(zoom, zoom)
	var H := get_viewport().get_visible_rect().size.y / zoom
	var to := 0.0
	if on:
		# (as far up as his crown asks, no further than keeps the hero clear of the buttons)
		var c := cam.global_position.y + cam.offset.y
		var short: float = (m.position.y - (HIGH if not m.dead else 120.0)) - (c - H / 2.0 + TOP / zoom)
		var room: float = (c + H / 2.0 - FOOT / zoom) - hero.position.y
		to = clampf(short, -minf(LEAN, maxf(0.0, room)), 0.0)
	lean += (to - lean) * (1.0 - exp(-dt * float(VIEW["glide"])))
	cam.offset.y += roundf(lean)


func _exit_tree() -> void:
	for r in _rats:
		if is_instance_valid(r["s"]):
			r["s"].queue_free()
	for s in _spare + _ghosts:
		if is_instance_valid(s):
			s.queue_free()
	if zoom != 1.0 and hero != null and is_instance_valid(hero) and hero._cam != null:
		hero._cam.zoom = Vector2.ONE
