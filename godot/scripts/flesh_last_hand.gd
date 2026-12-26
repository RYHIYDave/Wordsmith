## THE LAST OF THE FLESHMANCER: HIS GREAT HAND (flesh_onearm.gd ONE_ARM, off; the rest of his end: flesh_onearm_end.gd). He is burnt down, his robe lies there; the hand that came off his arm stands on its
## five fingers. THE SKULL ON HIS STAFF FLARES UP, once, white, and its fire runs into the hand and along its stitches: it was the staff that drove this flesh, all along. IT COMES FOR THE HERO: two or three heavy
## steps on its fingers, their nails scraping sparks out of the stone. ONE LAST GRAB: before him it rears up on its heel, taller than he is, five fingers spread over him; there it stops, shaking. THE FIRE GOES
## OUT, and that instant it is over: the flesh slides off it in a few large pieces, from the finger ends down; for a blink the bare bones of a giant hand stand there, still reaching; they come down in a heap
## at his feet; one knuckle rolls on, and lies still. The staff falls last.
## It strikes nobody and nothing waits for it. It stands beside the hero or behind him on the picture, never before him; is he too far off, it dies on the way, reaching.
## Its pictures: tools/flesh_last_hand.ts (src/art/fleshmancer_last_hand.ts), a sheet of its own that is held only while he dies: asked for as his end draws near (`fetch`), let go with his fight (`drop`).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/fleshmancer_anew.gd")
const SHEET := "res://assets/fx/lasthand"
## (so near to him it rears up, tiles: its fingers are over him then; so many steps at most; how much shorter or longer than it is painted a step may be; an eighth of a turn, seconds)
const NEAR := 1.32
const MOST := 3
const LESS := 0.6
const MORE := 1.32
const TURN := 0.05
## (thrown off with the arm it comes down so far away at most, tiles, and flies so long; one who stands nearer to it than that is too near to be come for; the fire is in it so long after the skull flares up)
const THROWN := [0.8, 1.5, 2.2]
const FLIES := [0.2, 0.36]
const ROOM := 2.3
const REACHES := 0.16
## (how long it stands over him, shaking; how long when he is too far off; how long its bare bones stand)
const SHAKES := 0.52
const IN_VAIN := 0.4
const BARE := 0.17
## (after the fire is out: when the knuckle rolls on, and how long; when the staff goes over)
const ROLLS := [0.8, 0.76]
const STAFF := 1.2
## (the four ways it may fall: to his right, away from who looks on, toward them, to his left)
const STAVES := ["staffL", "staffB", "staffF", "staffR"]

static var _data = null
static var _tex: Texture2D = null
static var _asked := false

var end
var ai
var fx
var map
## Where it is; which of the eight ways it looks; what it is at, and for how long; when the fire went out (on the clock of his end).
var p := Vector2.ZERO
var side := 1
var what := ""
var u := 0.0
var out_at := INF
## (which way the staff will fall: a list of his)
var staff := "staffL"

var _a := Vector2.ZERO
var _b := Vector2.ZERO
var _way: Array = []
var _best := INF
var _tries := 0
var _turned := 0
var _made := 0
var _slip := Vector2.ZERO
var _want := 1
var _after := ""
var _near := true
var _rake = null
var _shed: Array = []
var _owed := 0.0
var _did := {}
var _lane := []
var _roll := []


static func fetch() -> void:
	if _tex == null and not _asked:
		_asked = true
		ResourceLoader.load_threaded_request(SHEET + ".png")


static func drop() -> void:
	if _asked and _tex == null:
		ResourceLoader.load_threaded_get(SHEET + ".png")
	_asked = false
	_tex = null
	_data = null


static func way(j: int) -> Vector2:
	return Vector2.from_angle(j * PI / 4.0)


static func eighth(d: Vector2) -> int:
	return posmod(roundi(d.angle() / (PI / 4.0)), 8)


## (how many eighths from the one to the other, and which way round)
static func _turns(a: int, b: int) -> int:
	return posmod(b - a + 3, 8) - 3


func _init(e) -> void:
	end = e
	ai = e.ai
	fx = e.fx
	map = e.m.mgr.map
	if _data == null:
		_data = JSON.parse_string(FileAccess.get_file_as_string(SHEET + ".json"))
	if _tex == null:
		_tex = ResourceLoader.load_threaded_get(SHEET + ".png") if _asked else load(SHEET + ".png")
	var h: Array = e.M["hand"][e.M["times"].size() / 3]
	_a = e._on(float(h[0]) - 0.35, float(h[1]))
	_b = _a
	p = _a


## (which picture of a film is there `s` seconds after it began; -1: none yet)
func _which(film: String, s: float) -> int:
	var T: Array = _data["times"][film]
	var i := -1
	while i + 1 < T.size() and s >= float(T[i + 1]):
		i += 1
	return i


func _lays(film: String, i: int, high := 0.0, deeper := 0.0, key := "hand", at := Vector2.INF) -> void:
	var c: Vector2 = p if at == Vector2.INF else at
	var f: Array = _data["films"][film]
	var q: Array = _data["pics"][int(f[0]) + clampi(i, 0, int(f[1]) - 1)]
	var s = fx._all.get(key)
	if s == null or not is_instance_valid(s):
		s = Sprite2D.new()
		s.centered = false
		s.region_enabled = true
		s.texture = _tex
		s.material = Anew.ink(SHEET + "_ink.png")
		fx.stands.add_child(s)
		fx._all[key] = s
	fx._seen[key] = true
	s.visible = true
	var o := Iso.to_screen(c.x, c.y)
	var y := (c.x + c.y + deeper) * 16.0
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.position = Vector2(o.x, y)
	s.offset = Vector2(float(q[4]), float(q[5]) + o.y - y - high)


func _once(id: String, when := true) -> bool:
	if not when or _did.has(id):
		return false
	_did[id] = true
	return true


func _free(q: Vector2, r := 0.4) -> bool:
	for o in [Vector2.ZERO, Vector2(r, 0), Vector2(-r, 0), Vector2(0, r), Vector2(0, -r)]:
		if not map.walkable(floori(q.x + o.x), floori(q.y + o.y)):
			return false
	return true


static func _off(q: Vector2, a: Vector2, b: Vector2) -> float:
	return Geometry2D.get_closest_point_to_segment(q, a, b).distance_to(q)


# --- WHERE IT GOES ----------------------------------------------------------------------------------------------------------------------------------------------------------------------

## FROM `from`, WITH `left` STEPS, TO WHERE IT WILL REAR UP OVER ONE WHO STANDS AT `h`: behind him on the picture or beside him, with floor under it, round what stands or lies there; each step one of eight ways.
## {steps, slip (how the first of them must slide to end where it should), face (how it looks at the last), near, on (each so much of a painted step), off (and so far aside), c (what there is against it)}.
func _thinks(from: Vector2, facing: int, h: Vector2, left: int) -> Dictionary:
	var far: float = _data["step"]["far"]
	var best := {}
	var least := 4.5
	# (best over his shoulder: from straight behind he hides more of it)
	for g8 in [[0, 0.0], [2, 0.0], [1, 0.15], [7, 0.2], [3, 0.2]]:
		var g: Vector2 = h - way(g8[0]) * NEAR
		if not _free(g):
			continue
		# (nor behind the staff on the picture)
		var o := Iso.to_screen(g.x - end.foot.x, g.y - end.foot.y)
		var c0: float = float(g8[1]) + (2.2 * maxf(0.0, 1.0 - absf(o.x) / 62.0) if o.y < 6.0 and o.y > -118.0 else 0.0)
		var d := g.distance_to(from)
		# (it is there: but it has come two steps at least)
		var there := d * 2.0 + c0 + (0.8 if left == MOST - 1 else 0.0)
		if left < MOST and there < least and d < 0.5:
			least = there
			best = {"steps": [], "slip": Vector2.ZERO, "face": eighth(h - from), "near": true, "on": 1.0, "off": Vector2.ZERO}
		for k in range(1, left + 1):
			var on := clampf(d / (k * far), LESS, MORE)
			var q := from
			var was := facing
			var L: Array = []
			# (two steps, or three: one is no coming)
			var c: float = c0 + [0.6, 0.0, 0.12][k - 1] + 1.2 * absf(on - 1.0)
			for n in k:
				var w := eighth(g - q)
				var e := q + way(w) * far * on
				c += _against(q, e, h) + (0.03 if n == 0 else 0.14) * absi(_turns(was, w))
				was = w
				L.append(w)
				q = e
			var off := g - q
			c += 1.3 * off.length() + 0.1 * absi(_turns(was, g8[0])) + (3.0 if off.length() / k > 0.34 else 0.0)
			if c < least:
				least = c
				best = {"steps": L, "slip": way(L[0]) * far * (on - 1.0) + off / k, "face": g8[0], "near": true, "on": on, "off": off / k}
	if best.is_empty():
		# (too far: as far toward him as it comes, and there it rears up)
		var q := from
		var L: Array = []
		for n in left:
			var w := eighth(h - q)
			var to := -1
			var c := 6.0
			for o in [0, 1, -1]:
				var e := q + way(w + o) * far
				var v := _against(q, e, h) + 0.3 * absi(o) + 0.3 * (e.distance_to(h) - q.distance_to(h) + far)
				if v < c and e.distance_to(h) > NEAR + 0.2:
					c = v
					to = posmod(w + o, 8)
			if to < 0:
				break
			L.append(to)
			q += way(to) * far
		best = {"steps": L, "slip": Vector2.ZERO, "face": eighth(h - q), "near": false, "on": 1.0, "off": Vector2.ZERO}
		least = 5.0 + 0.1 * q.distance_to(h)
	best["c"] = least
	return best


## (what there is against one step of it)
func _against(q: Vector2, e: Vector2, h: Vector2) -> float:
	var c := 0.0 if _free(e, 0.3) else 6.0
	c += 5.0 * maxf(0.0, 1.0 - _off(h, q, e))
	c += 2.0 * maxf(0.0, 0.75 - _off(end.foot, q, e)) + maxf(0.0, 0.9 - _off(end.at, q, e))
	for b in end._lie:
		c += 0.3 if _off(b, q, e) < 0.5 else 0.0
	return c


## WHERE IT COMES DOWN as the arm bursts: where it stood; or, does the hero stand too near to be come for, thrown a little way off. Thought out before (a few places at a time), for his dead are not to lie
## in its way (`in_way`).
func thinks_ahead(hero) -> void:
	if hero == null or _tries < 0:
		return
	for n in 3:
		if _tries > THROWN.size() * 8:
			_tries = -1
			_lane = _rolls_to(_way.back(), hero.world)
			staff = _goes_over(hero)
			return
		var far: float = 0.0 if _tries == 0 else THROWN[(_tries - 1) / 8]
		# (never over his head)
		var q := _a + way(_tries) * far
		var near: float = q.distance_to(hero.world)
		_tries += 1
		if far > 0.0 and (not _free(q, 0.5) or q.distance_to(end.at) < 1.25 or q.distance_to(end.foot) < 1.1 or near < 1.6 or (hero.world - _a).dot(way(_tries - 1)) > 0.1 and _off(hero.world, _a, q) < 0.7):
			continue
		var P := _thinks(q, 1, hero.world, MOST)
		var c: float = P["c"] + 0.22 * far + 1.1 * maxf(0.0, ROOM - near)
		if c < _best:
			_best = c
			_b = q
			_way = [_a, q]
			for w in P["steps"]:
				q += way(w) * float(_data["step"]["far"]) * float(P["on"]) + P["off"]
				_way.append(q)


## (is that a place on its way, or where it will fall, or the staff, or the knuckle? `less`: only where it will fall and the staff)
func in_way(e: Vector2, less := false) -> bool:
	for i in range(1, _way.size()):
		if not less and _off(e, _way[i - 1], _way[i]) < 0.85:
			return true
	if not _way.is_empty() and (e.distance_to(_way.back()) < (1.0 if less else 1.35) or not less and not _lane.is_empty() and _off(e, _lane[0], _lane[1]) < 0.65):
		return true
	return _off(e, end.foot, _tip(staff, true)) < (0.75 if less else 1.0)


## (where the staff's skull comes to lie; `whole`: the far side of it)
func _tip(list: String, whole := false) -> Vector2:
	var s: Array = end.OneArm.move(list)["skull"]["0"].back()
	var q: Vector2 = end._on(float(s[0]), float(s[1]))
	return q + (q - (end.foot as Vector2)).normalized() * (0.3 if whole else 0.0)


## THE STAFF FALLS to the one side or the other: not on him, nor on the bones, nor on one of the dead.
func _goes_over(hero) -> String:
	var least := INF
	var best := "staffL"
	for list in STAVES:
		var to := _tip(list, true)
		var c := 0.0 if _free(to, 0.2) else 4.0
		if hero != null:
			c += 9.0 * maxf(0.0, 1.0 - _off(hero.world, end.foot, to))
			# (nor across him on the picture, on its way down: where its skull is, so far over)
			var o := Iso.to_screen(end.foot.x - hero.world.x, end.foot.y - hero.world.y)
			var on := Iso.to_screen(to.x - end.foot.x, to.y - end.foot.y)
			for g in [0.6, 0.9, 1.15, 1.35, 1.5]:
				var q := o + on * sin(g) - Vector2(0.0, 118.0 * cos(g))
				if absf(q.x) < 36.0 and q.y > -76.0 and q.y < 16.0:
					c += 0.7
		if not _way.is_empty() or what != "":
			c += 5.0 * maxf(0.0, 1.3 - _off(p if out_at < INF else _way.back(), end.foot, to))
		# (nor on the knuckle; and rather beside his robe than on its hem)
		for q in _roll if not _roll.is_empty() else _lane:
			c += 3.0 * maxf(0.0, 0.6 - _off(q, end.foot, to))
		c += 0.4 * maxf(0.0, 1.4 - _off(end.at, end.foot, to))
		for b in end._lie:
			c += 2.0 * maxf(0.0, 1.0 - _off(b, end.foot, to))
		if c < least:
			least = c
			best = list
	return best


# --- WHAT IT DOES -------------------------------------------------------------------------------------------------------------------------------------------------------------------------

func go(t: float, dt: float, hero) -> void:
	if t < float(end.E["seams"][2]):
		return
	if what == "":
		_does("falls_off")
	else:
		u += dt
	var h: Vector2 = hero.world if hero != null else p + Vector2(4, 4)
	match what:
		"falls_off":
			_falls_off(hero)
		"stands":
			_lays("stand", _which("stand", fposmod(u, 1.6)))
			if t >= float(end.E["flares"]) + REACHES:
				var P := _thinks(p, side, h, MOST)
				_want = eighth(h - p) if (P["steps"] as Array).is_empty() else P["steps"][0]
				_does("burns")
				_burns(h)
		"burns":
			_burns(h)
		"turns":
			_turning()
			if side == _want:
				_does(_after)
				go(t, 0.0, hero)
				return
		"steps":
			_steps(dt, hero)
			if u >= float(_data["step"]["long"]):
				p += way(side) * float(_data["step"]["far"]) + _slip
				_made += 1
				_sets_out(h)
		"rears":
			_lays("rear%d" % side, _which("rear", u), 0.0, _behind())
			if _once("heel"):
				ai.snd("rears")
				fx.press(p, 34.0, 0.7, 1.1)
			_shades(ai.smooth(u / float(_data["rear"])))
			if u >= float(_data["rear"]):
				_does("shakes")
		"shakes":
			_lays("shake%d" % side, int(u * 23.0) % 4, 0.0, _behind())
			_shades(1.0 + 0.012 * sin(u * 61.0))
			if u >= (SHAKES if _near else IN_VAIN):
				_does("slides")
				out_at = t
		"slides":
			_lays("slide%d" % side, _which("slide", u), 0.0, _behind())
			if _once("wet", u > 0.03):
				ai.snd("slides")
			for n in 3:
				if _once("lump%d" % n, u > [0.33, 0.38, 0.45][n]):
					fx.burst(p + Vector2.from_angle(n * 2.1 + 0.4) * 0.6, 26.0, 11.0, 0.45, -0.6)
			if u >= float(_data["slides"]):
				_does("falls")
		"falls":
			var i := _which("fall", u - BARE)
			_lays(("bare%d" if i < 0 else "fall%d") % side, i, 0.0, _behind())
			if _once("bones", u > BARE + 0.15):
				ai.snd("bones_fall")
			if _once("heap", u > BARE + 0.2):
				fx.burst(p, 78.0, 33.0, 0.8, -0.5)
				fx.bits(p, 7, 40.0, 16.0, 0.2)
				fx.press(p, 46.0, 0.6, 0.9)
				if hero != null:
					hero.kick(3.5)
			_shed_in(0.75 * ai.smooth((u - BARE - 0.1) / 0.3))
	_burning(t)
	_rolls(t, h)
	_sparks(dt)


func _does(it: String) -> void:
	what = it
	u = 0.0


## (its place on the picture is behind who stands beside it)
func _behind() -> float:
	return -0.35


## (a soft shade under the whole of what lies there)
func _shed_in(k: float) -> void:
	fx.under.append([p, 0.95, k])


func _falls_off(hero) -> void:
	var far := _a.distance_to(_b)
	var T: float = 0.1 if far < 0.1 else lerpf(FLIES[0], FLIES[1], far / float(THROWN.back()))
	var k := clampf(u / T, 0.0, 1.0)
	p = _a.lerp(_b, k)
	_lays("drop", _which("drop", maxf(0.0, u - T + 0.1)), 26.0 * minf(1.0, far) * 4.0 * k * (1.0 - k), 0.2)
	if _once("down", u >= T):
		fx.press(p + way(side) * 0.4, 50.0, 0.8, 1.2)
		fx.burst(p + way(side) * 0.4, 90.0, 38.0, 0.8, -0.5)
		ai.snd("hand_comes")
		if hero != null:
			hero.kick(3.0)
	if u >= T + 0.1:
		_does("stands")


## THE FIRE IS IN IT: its stitches take, from the wrist on; it comes up on its fingers, and turns to him.
func _burns(h: Vector2) -> void:
	while u >= 0.06 + TURN * _turned and side != _want:
		side = posmod(side + signi(_turns(side, _want)), 8)
		_turned += 1
	_lays("burn%d" % side, _which("burn", u), 3.0 if side != _want else 0.0)
	if side == _want and u >= float(_data["times"]["burn"].back()):
		_sets_out(h)


## What next: another step, or it rears up. (Every step it looks anew where he is.)
func _sets_out(h: Vector2) -> void:
	if _rake != null:
		_rake["open"] = false
		_rake = null
	var P := _thinks(p, side, h, MOST - _made)
	_near = P["near"]
	if (P["steps"] as Array).is_empty():
		_want = P["face"]
		_after = "rears"
	else:
		_want = P["steps"][0]
		_after = "steps"
		_slip = P["slip"]
	_does(_after if side == _want else "turns")
	if what == "turns":
		side = posmod(side + signi(_turns(side, _want)), 8)
	_did.erase("lands")
	_lays("burn%d" % side, 4)


func _turning() -> void:
	while u >= TURN and side != _want:
		u -= TURN
		side = posmod(side + signi(_turns(side, _want)), 8)
	_lays("burn%d" % side, 4, 3.0)


## A STEP: gathered low, thrown forward; it comes down on its two foremost fingers with all its weight, and drags itself on after them: their nails scrape over the stone.
func _steps(dt: float, hero) -> void:
	var S: Dictionary = _data["step"]
	var i := _which("step", u)
	var d := way(side)
	var s := u / float(S["long"])
	var q: Vector2 = p + _slip * ai.smooth((s - 0.12) / 0.5)
	_lays("step%d" % side, i, 0.0, (d.x + d.y) * float(S["on"][i]), "hand", q)
	fx.under.append([q + d * (0.35 + float(S["on"][i])), 0.85, 0.7])
	if _once("lands", s > 0.53):
		var at := q + d * 1.75
		ai.snd("hand_comes")
		ai.snd("nails")
		fx.press(at, 44.0, 0.55, 1.1)
		ai._jumps(at, 0.35, 1.9)
		fx.burst(at, 62.0, 26.0, 0.55, -0.4)
		if hero != null:
			hero.kick(2.6 + 0.6 * _made)
		_rake = fx.rake_begins()
	if _rake == null or s > 0.95:
		return
	# (where each of its nails is now, between the picture before and the next)
	var T: Array = _data["times"]["step"]
	var j := mini(i + 1, T.size() - 1)
	var k := clampf((u - float(T[i])) / maxf(0.01, float(T[j]) - float(T[i])), 0.0, 1.0) if j > i else 1.0
	var on := Iso.to_screen(d.x, d.y)
	for n in 4:
		var a: Array = S["nails"][i][n]
		var b: Array = S["nails"][j][n]
		var x: Vector2 = q + d * lerpf(a[0], b[0], k) + ai.left(d) * lerpf(a[1], b[1], k)
		var c := Iso.to_screen(x.x, x.y)
		if n < 2 or s > 0.72:
			fx.rake(_rake, n, c, -on)
		_owed += dt * (110.0 if n < 2 else 45.0)
		while _owed >= 1.0:
			_owed -= 1.0
			_shed.append([c + Vector2(randf_range(-3.0, 3.0), -1.0), on.normalized().rotated(randf_range(-1.1, 1.1)) * Vector2(1.0, 0.6) * randf_range(70.0, 230.0) + Vector2(0.0, -randf_range(60.0, 190.0)), 0.0, randf_range(0.18, 0.38), randf()])
	if _once("splinters%d" % _made, s > 0.62):
		fx.bits(q + d * 2.2, 8, 46.0, 24.0, 0.3, on.angle(), 0.9)


## (sparks: out of the stone, up, and down; each a stroke as long as it is fast)
func _sparks(dt: float) -> void:
	if _shed.is_empty():
		return
	for q in _shed:
		q[2] += dt
		q[0] += q[1] * dt
		q[1] = Vector2(q[1].x * pow(0.3, dt), q[1].y + 640.0 * dt)
	_shed = _shed.filter(func(q): return q[2] < q[3])
	var d := way(side)
	fx.solid("sparks", p, maxf(0.4, 0.5 + 1.9 * (d.x + d.y)), func(ci: RID, off: Vector2) -> void:
		for q in _shed:
			var v: float = q[2] / q[3]
			var a: Vector2 = ((q[0] as Vector2) + off).round()
			var c := Color(1.0, 0.97, 0.82).lerp(Color(1.0, 0.55, 0.32), v)
			RenderingServer.canvas_item_add_line(ci, a, (a - (q[1] as Vector2) * 0.026 * (1.0 - 0.5 * v)).round(), c, 2.0 if v < 0.6 and q[4] < 0.6 else 1.0))


## THE FIRE FROM THE SKULL: a lash of it leaps over to the torn end of the arm. And while it burns in the stitches the floor under the hand is lit by it; it goes with it.
func _burning(t: float) -> void:
	var v := t - float(end.E["flares"]) - 0.05
	if v > 0.0 and v < 0.34 and end.crown != Vector2.INF:
		var N: Array = _data["neck"]
		var n := p + way(side) * float(N[0])
		var a: Vector2 = end.crown
		var b := Iso.to_screen(n.x, n.y) - Vector2(0.0, float(N[2]) - 4.0)
		var head: float = 0.15 + 0.85 * ai.smooth(v / 0.1)
		var tail: float = ai.smooth((v - 0.12) / 0.2)
		if head > tail + 0.02:
			var up := (a + b) * 0.5 - Vector2(0.0, 34.0 + 0.2 * a.distance_to(b))
			fx.solid("lash", p, 0.6, func(ci: RID, off: Vector2) -> void:
				for l in [[17.0, 1], [12.5, 2], [8.0, 3], [4.0, 4]]:
					var P := PackedVector2Array()
					var I := PackedInt32Array()
					var W := 16
					for i in W + 1:
						# (out of the flame, not in it)
						var w := lerpf(maxf(tail, 0.14), head, i / float(W))
						var c := a.lerp(up, w).lerp(up.lerp(b, w), w)
						var g := (up - a).lerp(b - up, w).normalized().orthogonal()
						c += g * (4.0 * sin(w * 13.0 + v * 60.0) + 1.6 * sin(w * 37.0 - v * 50.0)) + off
						# (thick where it runs ahead, in rags behind it)
						var y := i / float(W)
						var th: float = float(l[0]) * (0.16 + 0.84 * pow(y, 0.7) * minf(1.0, (1.0 - y) * 5.0 + 0.3)) * (0.76 + 0.24 * sin(i * 2.7 + v * 90.0)) * (1.0 - 0.3 * tail)
						P.append((c + g * th * 0.5).round())
						P.append((c - g * th * 0.5).round())
						if i > 0:
							var m := P.size()
							I.append_array([m - 4, m - 3, m - 1, m - 4, m - 1, m - 2])
					RenderingServer.canvas_item_add_triangle_array(ci, I, P, PackedColorArray([Color(fx.FIRE[l[1]])])))
	if what in ["burns", "turns", "steps", "rears", "shakes"]:
		var k: float = 1.0 if what != "burns" else ai.smooth(u / 0.25)
		var c := Iso.to_screen(p.x, p.y)
		fx.lamp(c, 210.0, 0.5 * k, Color8(244, 92, 104))
		fx.lamp(c, 112.0, (0.8 + 0.08 * sin(t * 31.0)) * k, Color8(255, 128, 74))


## ITS SHADE FALLS ACROSS HIM: the staff's fire burns behind it. (From its heel on, along the way it looks: its palm, four fingers and the thumb; tiles.)
const SHADE := [[-0.05, 0.24], [0.5, 0.36], [1.0, 0.5], [1.28, 0.6], [1.72, 0.92], [2.02, 1.02], [2.1, 0.92], [2.0, 0.8], [1.72, 0.66], [1.4, 0.3], [1.9, 0.38], [2.36, 0.38], [2.46, 0.27], [2.36, 0.17], [1.9, 0.12], [1.45, 0.02],
	[1.95, -0.1], [2.44, -0.17], [2.52, -0.29], [2.42, -0.4], [1.94, -0.36], [1.42, -0.3], [1.8, -0.55], [2.14, -0.74], [2.2, -0.88], [2.08, -0.96], [1.74, -0.82], [1.22, -0.55], [0.95, -0.6], [1.16, -0.98], [1.3, -1.24], [1.24, -1.36], [1.1, -1.34],
	[0.86, -1.02], [0.55, -0.52], [0.4, -0.36], [-0.05, -0.24]]
func _shades(k: float) -> void:
	var d := way(side)
	var l: Vector2 = ai.left(d)
	var P := PackedVector2Array()
	for q in SHADE:
		var x: Vector2 = p + d * float(q[0]) * (0.3 + 0.7 * k) + l * float(q[1]) * (0.75 + 0.25 * k)
		P.append(Iso.to_screen(x.x, x.y))
	fx.cast.append([P, Color(0.03, 0.015, 0.09, 0.62 * clampf(k, 0.0, 1.0))])


## ONE KNUCKLE ROLLS ON out of the heap at `c`, past the feet of one who stands at `h`, toward who looks on, and lies still: from where, to where.
func _rolls_to(c: Vector2, h: Vector2) -> Array:
	var on := (h - c).normalized() if h.distance_to(c) > 0.1 else Vector2(1, 1).normalized()
	var best := []
	var least := INF
	for a in [0.6, -0.6, 0.85, -0.85, 1.2, -1.2, 1.6, -1.6, 2.1, -2.1]:
		var w := on.rotated(a)
		var to := c + w * 2.25
		# (where it is seen: rather nearer to who looks on than he is, and where nobody lies)
		var v: float = 0.3 * absf(a) - 0.7 * (w.x + w.y) + (0.0 if _free(to, 0.15) else 6.0) + 3.0 * maxf(0.0, 0.55 - _off(h, c, to))
		for b in end._lie:
			v += 1.5 if _off(b, c, to) < 0.55 else 0.0
		if v < least:
			least = v
			best = [c + w * 0.6, to]
	return best


func _rolls(t: float, h: Vector2) -> void:
	var v := t - out_at - float(ROLLS[0])
	if v < 0.0:
		return
	if _roll.is_empty():
		_roll = _rolls_to(p, h)
		ai.snd("knuckle")
	var s := clampf(v / float(ROLLS[1]), 0.0, 1.0)
	var far: float = (_roll[0] as Vector2).distance_to(_roll[1])
	var on := far * (1.0 - pow(1.0 - s, 2.2))
	var at: Vector2 = (_roll[0] as Vector2).move_toward(_roll[1], on)
	var w: Vector2 = _roll[1] - _roll[0]
	_lays("knuckle", posmod(int(on / 0.88 * 8.0) * (1 if w.x - w.y >= 0.0 else -1), 8), 6.0 * absf(sin(s * 10.0)) * pow(1.0 - s, 1.5), 0.0, "knuckle", at)
