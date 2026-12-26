## THE LOBSTER AND THE CRANE COME IN (floor 13, painted anew: pair_anew.gd), for boss_cine.gd. Behind PAIR_ANEW_INTRO, off: `--pairanewintro=1`, or with their fight, `--newfights=pair` (anew.gd). One
## scene for the two of them (`pair`), in the file of the first. Their pictures: src/art/pair_entrance.ts, lists of the same two figures they fight as, so that nothing is ever swapped for another.
##   THE YARD IS QUIET, sheets on the lines. One of the sheets has legs. It is tired of standing: one foot up, and down.
##   A red crown comes up over it, and one eye; she looks down at the hero over her own wing. IT UNFOLDS, gold on its other side; she sails down to the great washing tub.
##   SHE CLAPS HER BEAK ON THE PAVING, three times; in the tub the water jumps, higher each time; she lays her head over and listens.
##   A CLAW COMES OVER THE RIM, then the other, far too large for that tub; two eyes between them; IT BURSTS; the water runs over the stones, and he stands there, dripping, and shakes himself.
##   High and low they stand side by side: he holds out his crusher, she sets her beak on it: TOCK. The bars open. No line, no roar.
## NOBODY IS TOUCHED. The camera never cuts. What is left of the tub lies four seconds into the fight and is gone; the line keeps the place of the sheet that was none.
extends RefCounted

static var PAIR_ANEW_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const Burst := preload("res://scripts/act2/pair/burst.gd")
const Yard := preload("res://scripts/act2/pair/yard.gd")

## WHERE ALL OF IT IS, dots of the screen from the middle of the yard: under the line, where the sheet with legs hangs; the tub, and he in it; beside it, where she comes down; where the hero comes to.
const HANGS := Vector2(-14, -130)
const TUB := Vector2(64, -38)
const BESIDE := Vector2(-115, -14)
const HERO := Vector2(-238, 18)
## (out of his way, once their claw and beak have met: a wingbeat back, behind him)
const ASIDE := Vector2(-96, -84)
## Toward us; across the picture to the right.
const TOWARD := Vector2(0.7071, 0.7071)
const RIGHT := Vector2(0.7071, -0.7071)
## WHEN (src/art/pair_entrance.ts has how long each list is, and when in it a thing is struck).
const SHIFTS := 0.85
const PEEKS := 1.56
const UNFOLDS := 2.5
const SAILS := 3.3
const LANDS := 3.76
const CLAPS := 4.16
const CLAP := [0.12, 0.42, 0.72]
const COMES := 5.2
const CUT := 0.2
const CRUSH := 0.62
const BURSTS := 6.3
const SHAKES := 6.78
const OFFERS := 7.16
const TOCK := 0.58
const FLITS := 8.44
const TURNS := 8.62
const LONG := 8.95

const ENTRANCE := {
	"switch": "PAIR_ANEW_INTRO",
	"pair": true,
	"wait": {"at": "work", "clip": "soak"},
	"at_once": true,
	"walk": {"to": "mark", "until": 4.6},
	"looks": "looks",
	"cam": "cam",
	"long": LONG,
	"names": "The Quill and the Scraper",
	"no_ring": true,
	"no_line": true,
	"no_roar": true,
	"zoom": 2.0,
	"flips": 2,
	"walks": true,
	## (the camera is on her, not on the tub he is in; the water flung up out of it, his feelers; and at the end her wings as she makes way)
	"open": [[0.2, 4.4], [COMES - 0.3, BURSTS + 0.3], [FLITS, LONG]],
	"beats": [
		{"t": UNFOLDS + 0.06, "do": "own", "fn": "sound", "name": "opens"},
		{"t": UNFOLDS + 0.2, "do": "own", "fn": "blows"},
		{"t": LANDS + 0.1, "do": "own", "fn": "lands"},
		{"t": CLAPS + CLAP[0], "do": "own", "fn": "claps", "n": 0},
		{"t": CLAPS + CLAP[1], "do": "own", "fn": "claps", "n": 1},
		{"t": CLAPS + CLAP[2], "do": "own", "fn": "claps", "n": 2},
		{"t": COMES + CUT, "do": "own", "fn": "over", "n": 0},
		{"t": COMES + CRUSH, "do": "own", "fn": "over", "n": 1},
		{"t": COMES + 0.8, "do": "own", "fn": "sound", "name": "creaks"},
		{"t": BURSTS, "do": "own", "fn": "bursts"},
		{"t": SHAKES + 0.02, "do": "own", "fn": "sound", "name": "shakes"},
		{"t": 6.55, "do": "name", "secs": 2.0, "at": 0.8},
		{"t": OFFERS + TOCK, "do": "own", "fn": "tock"},
	],
}

## Each by a name of its own, as in the fight (duet.gd SOUNDS): a file of that name (assets/sound/pair_in_tock_1.mp3) is played as it is; till there is one, what stands here, borrowed.
const SOUNDS := {
	"opens": ["pswan_open", -3.0, 0.9], "beat": ["cq_greatbeat", -4.0, 1.0], "clap": ["ph_peck", -1.0, 0.8], "jump": ["colossus_bile_splash", -8.0, 1.25], "over": ["break_wood", -5.0, 0.8],
	"creaks": ["stag_creak_a", -5.0, 0.8], "bursts": ["chief_wood_breaks", 0.0, 0.85], "runs": ["colossus_wave_crash", -6.0, 1.2], "shakes": ["owl_ruffle", -6.0, 0.8], "tock": ["ph_tap", 1.0, 0.6],
}


static func scene_of(m):
	return m.get_meta("pair_anew_scene") if m.has_meta("pair_anew_scene") and is_instance_valid(m.get_meta("pair_anew_scene")) else null


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


# --- what is asked of it (boss_cine.gd) ---

## (doors.gd, as the floor is laid) He is in the tub, not to be seen; she hangs on the line.
static func work(m) -> Dictionary:
	if not PAIR_ANEW_INTRO or m.mgr == null or m.mgr.map == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null or m.h2 == null or m.h2.get("duet") == null:
		return {}
	var other = m.mgr.main._doors._partner(m)
	if other == null or other.h2 == null or other.h2.get("duet") == null:
		return {}
	var D = m.h2.duet
	D.sets_up()
	var L = D.yard.far_line()
	if L == null:
		return {}
	var sc := Scene.new()
	sc.m = m
	sc.q = other
	sc.D = D
	sc.mid = Iso.to_screen(D.mid.x, D.mid.y)
	for p in [HANGS, TUB, BESIDE, HERO]:
		var w := Iso.to_world(sc.mid + p)
		if not m.mgr.clear(w.x, w.y, 0.4):
			return {}
	# (one sheet of the far line was never one)
	var s0 = L["sheets"].pop_front()
	s0.queue_free()
	other.world = sc.at(HANGS)
	other.face = TOWARD
	other._place()
	m.set_meta("pair_anew_scene", sc)
	m.mgr.add_child(sc)
	return {"at": sc.at(TUB), "face": TOWARD}


static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	return c.hero.world if sc == null or c.t < 2.8 else sc.at(HERO)


## (the hero looks at whoever does something)
static func looks(c) -> Vector2:
	var sc = scene_of(c.m)
	if sc == null:
		return c.m.world
	return sc.at(HANGS) if c.t < SAILS else sc.at(BESIDE) if c.t < COMES else sc.at(TUB)


## THE CAMERA: on the line; back as she looks out over it and flings her wing; down with her to the tub; on it; out to both of them and the hero.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	if sc == null:
		return {}
	var t: float = c.t
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var at := Vector2(-8, -172)
	var z := 2.75
	for q in [
		[PEEKS - 0.1, PEEKS + 0.5, Vector2(-14, -196), 2.3],
		[UNFOLDS - 0.05, UNFOLDS + 0.3, Vector2(-14, -196), 2.0],
		[SAILS - 0.05, LANDS + 0.1, Vector2(-54, -76), 1.92],
		[CLAPS - 0.1, CLAPS + 0.5, Vector2(-28, -78), 2.06],
		[COMES - 0.2, COMES + 0.4, Vector2(-8, -70), 2.14],
		[BURSTS - 0.02, BURSTS + 0.4, Vector2(-24, -64), 1.84],
		[OFFERS, OFFERS + 0.6, Vector2(-26, -72), 1.9],
		[FLITS - 0.06, LONG - 0.05, Vector2(-40, -98), 1.62],
	]:
		var b := _e(q[0], q[1], t)
		at = at.lerp(q[2], b)
		z = lerpf(z, q[3], b)
	return {"at": sc.mid + at, "zoom": z * k}


# --- its beats ---

static func _snd(m, name: String, db := 0.0) -> void:
	if not m.mgr.sfx._takes_of("pair_in_" + name).is_empty():
		m.mgr.sfx.play("pair_in_" + name, db)
		return
	var s: Array = SOUNDS[name]
	m.mgr.sfx.play(s[0], float(s[1]) + db)
	if m.mgr.sfx.last_player != null:
		m.mgr.sfx.last_player.pitch_scale = s[2]


static func sound(c, b) -> void:
	_snd(c.m, str(b["name"]))


## Her wings flung open: all the washing streams.
static func blows(c, _b) -> void:
	var sc = scene_of(c.m)
	if sc == null:
		return
	sc.D.yard.wind(Vector2(0.55, 0.83), 0.8)
	Burst.feathers(c.m.mgr.stands, sc.q.world, 120.0, 7)
	Burst.dust(c.m.mgr.stands, sc.q.world, 2.2, 16)
	c.hero.kick(3.0)


static func lands(c, _b) -> void:
	var sc = scene_of(c.m)
	if sc == null:
		return
	_snd(c.m, "beat")
	Burst.dust(c.m.mgr.stands, sc.at(BESIDE), 1.8, 14)
	c.hero.kick(2.0)


## Her beak on the paving; the stones jump a little round it, and in the tub the water.
static func claps(c, b) -> void:
	var sc = scene_of(c.m)
	if sc == null:
		return
	var p: Vector2 = sc.at(BESIDE) + RIGHT * (98.0 / 39.19)
	_snd(c.m, "clap", [-4.0, -2.0, 0.0][b["n"]])
	Burst.stones(c.m.mgr.stands, p, 2 + int(b["n"]), 0.9, 100.0, 0.6)
	Burst.dust(c.m.mgr.stands, p, 0.6, 6)
	sc.D.scar_at(p, 0.5, 0.3)
	c.hero.kick(1.5 + 0.5 * int(b["n"]))
	if int(b["n"]) > 0:
		_snd(c.m, "jump", [0.0, -3.0, 0.0][b["n"]])


static func over(c, b) -> void:
	_snd(c.m, "over", -2.0 if int(b["n"]) == 0 else 1.0)
	c.hero.kick(2.5 if int(b["n"]) == 0 else 4.5)
	var sc = scene_of(c.m)
	if sc != null:
		sc.spill(int(b["n"]))


static func bursts(c, _b) -> void:
	var sc = scene_of(c.m)
	_snd(c.m, "bursts")
	c.hero.kick(9.0)
	if c.m.mgr.fx != null:
		c.m.mgr.fx.hold(0.06)
	if sc != null:
		sc.breaks()


static func tock(c, _b) -> void:
	var sc = scene_of(c.m)
	_snd(c.m, "tock")
	c.hero.kick(2.0)
	if sc != null:
		Burst.sparks(c.m.mgr.stands, sc.at(BESIDE) + TOWARD * (21.0 / 39.19) + RIGHT * (80.0 / 39.19), 96.0, 7)


## THE SCENE'S OWN THINGS, by its clock: what each of the two shows and where it is; the water on the stones; what is left of the tub.
class Scene extends Node:
	const S := preload("res://scripts/boss_cines/scraper_anew.gd")
	var m
	var q
	var D
	var mid := Vector2.ZERO
	var clock := 0.0
	var _began := false
	var _given := false
	var _flood: _Flood = null
	var _wreck: Array = []
	var _rang := -1

	func _ready() -> void:
		# (before the two are shown for the frame)
		process_priority = -20

	func at(p: Vector2) -> Vector2:
		return Iso.to_world(mid + p)

	func _process(dt: float) -> void:
		if _given:
			return
		if not is_instance_valid(m) or m.dead or not is_instance_valid(q) or q.dead:
			_give_back()
			return
		clock += dt
		var c = m.cine
		if D.yard != null:
			D.yard.step(dt)
		if D.room != null:
			D._step_scars(dt)
		if c == null or c._out or c.t >= S.LONG - 0.001:
			_give_back()
			return
		if c.waiting or c.t < 0.0:
			_pic(q, "veil", clock)
			_pic(m, "soak", clock)
			q.h2.no_round = true
			return
		if not _began:
			_begins(c)
		if _set_down != Vector2.INF and c.t > 1.2:
			var h = c.hero
			h.world = _set_down
			_set_down = Vector2.INF
			h._place()
			# (where the camera looks is told him now, or this one frame is of him)
			h.lean = Vector2(S.cam(c, get_viewport().get_visible_rect().size)["at"]) - Iso.to_screen(h.world.x, h.world.y) - Vector2(0, -24)
		_her(c.t, dt)
		_him(c.t, dt)

	## The camera leaves the hero, and comes back to where they walk in from: out of the picture meanwhile they are set down a few steps short of it, whichever way they came.
	func _begins(c) -> void:
		_began = true
		clock = 0.0
		var h = c.hero
		D.hero = h
		var to := at(S.HERO)
		if h.world.distance_to(to) > 2.6:
			# (as far off as the way in is straight and clear; never in the picture as it is set down: below the band)
			var best := 0.0
			for i in 12:
				var u: Vector2 = (h.world - to).normalized() if i == 0 else Vector2.from_angle(TAU * i / 11.0)
				# (by the hero's own feet: what stops them is more than what stops a monster)
				var far := 0.0
				while far < 3.0 and h._clear(to.x + u.x * (far + 0.2), to.y + u.y * (far + 0.2)):
					far += 0.2
				var p: Vector2 = to + u * far
				if far > best and Iso.to_screen(p.x, p.y).y > mid.y + 40.0:
					best = far
					_set_down = p

	var _set_down := Vector2.INF
	var _off := false

	func _pic(b, list: String, secs: float) -> void:
		var n: int = b.art.count(0, list)
		var i := int(secs * b.art.fps(list) + 0.001)
		b.h2.pic = [list, posmod(i, n) if list in ["veil", "soak", "glide", "idle", "walk"] else clampi(i, 0, n - 1)]

	func _stands(b, p: Vector2, face: Vector2, high := 0.0) -> void:
		b.h2.no_round = b.h2.pic[0] in ["veil", "shifts", "peeks", "unfolds"]
		b.world = p
		b.face = face
		b.h2.high = high

	## (the last of it: they turn to the hero, on their feet, as they do in the fight)
	func _turns(b, dt: float) -> void:
		D._turn(b, b.mgr.hero.world - b.world, dt, 7.0)
		if b == m:
			b.h2.treads(b, 2.0 * dt)
		else:
			b.h2.stands(b)

	func _her(t: float, dt: float) -> void:
		var hangs := at(S.HANGS)
		var beside := at(S.BESIDE)
		if t < S.SAILS:
			_stands(q, hangs, S.TOWARD)
			if t < S.SHIFTS:
				_pic(q, "veil", t)
			elif t < S.SHIFTS + 0.7:
				_pic(q, "shifts", t - S.SHIFTS)
			elif t < S.PEEKS:
				_pic(q, "veil", 0.0)
			elif t < S.UNFOLDS:
				_pic(q, "peeks", t - S.PEEKS)
			else:
				_pic(q, "unfolds", t - S.UNFOLDS)
			return
		if t < S.LANDS:
			var u := (t - S.SAILS) / (S.LANDS - S.SAILS)
			var way := beside - hangs
			_stands(q, hangs.lerp(beside, u * (2.0 - u) * 0.35 + u * 0.65), way.normalized(), 34.0 * sin(PI * pow(u, 0.8)))
			_pic(q, "glide", t - S.SAILS)
			return
		if t >= S.FLITS:
			# (a wingbeat aside: her flight goes on into the fight, act2/pair/duet.gd _flies)
			if not _off:
				_off = true
				D._flit(q, at(S.ASIDE))
			if not D._flies(q, dt):
				_turns(q, dt)
			return
		_stands(q, beside, S.RIGHT)
		if t < S.CLAPS:
			_pic(q, "lands", t - S.LANDS)
		elif t < S.BURSTS:
			_pic(q, "claps", t - S.CLAPS)
		elif t < S.BURSTS + 0.5:
			# (she starts back)
			_pic(q, "creel", t - S.BURSTS)
		elif t < S.OFFERS - 0.1:
			_pic(q, "idle", t - S.BURSTS)
		else:
			q.face = S.TOWARD
			_pic(q, "tock", t - S.OFFERS)

	func _him(t: float, dt: float) -> void:
		if t >= S.TURNS:
			_turns(m, dt)
			return
		_stands(m, at(S.TUB), S.TOWARD)
		if t < S.CLAPS:
			_pic(m, "soak", t)
		elif t < S.COMES:
			_pic(m, "hops", t - S.CLAPS)
		elif t < S.BURSTS:
			_pic(m, "comes", t - S.COMES)
		elif t < S.BURSTS + 0.6 and t < S.SHAKES:
			_pic(m, "rises", t - S.BURSTS)
		elif t < S.SHAKES + 0.44:
			# (as he shakes himself in his crater: lobster_moves.ts CRATER)
			_pic(m, "crater", 1.5 + (t - S.SHAKES) / 0.44 * 0.6)
			if randf() < 0.8 and _flood != null:
				_flood.drops(m.world, 26.0, 5)
		else:
			_pic(m, "offers", t - S.OFFERS)
		if t > S.BURSTS + 0.1 and _flood != null and int(t * 9.0) != _rang:
			_rang = int(t * 9.0)
			_flood.drops(m.world, 60.0, 2)

	# --- the water, the wood ---

	func _water() -> void:
		if _flood == null:
			_flood = _Flood.new()
			_flood.position = mid + S.TUB
			m.mgr.main.look.flat_layer.add_child(_flood)
			_flood.air = _Air.new()
			_flood.air.position = mid + S.TUB + Vector2(0, 40)
			m.mgr.stands.add_child(_flood.air)

	## A claw down on the rim: some of it slops over, before the tub.
	func spill(n: int) -> void:
		_water()
		_flood.slop(Vector2(34.0 if n == 0 else -34.0, 34.0))

	func breaks() -> void:
		_water()
		_flood.runs = 0.0
		S._snd(m, "runs")
		var o := at(S.TUB)
		D.yard.jumps(o, 0.0)
		Burst.dust(m.mgr.stands, o, 2.4, 12)
		_flood.drops(o, 40.0, 26)
		for i in 15:
			var p := _Piece.new()
			var a := TAU * (i + 0.6 * fposmod(i * 0.618, 1.0)) / 15.0
			p.kind = i % 2
			p.from(o, a, i)
			m.mgr.stands.add_child(p)
			p.step(0.0)
			_wreck.append(p)
		for i in 5:
			var p := _Piece.new()
			p.lies = ["hoop0", "hoop1", "hoop2", "board", "bit4"][i]
			p.from(o, [0.7, 2.4, 5.2, 3.6, 5.9][i], i + 20)
			m.mgr.stands.add_child(p)
			p.step(0.0)
			_wreck.append(p)

	## Theirs again: they stand where the scene has left them, and the fight goes on from there.
	func _give_back() -> void:
		_given = true
		for b in [m, q]:
			if is_instance_valid(b) and b.h2 != null:
				if not D._flits.has(b.kind):
					b.h2.high = 0.0
				b.h2.no_round = false
				if not b.dead and not b.h2.pic[0] in ["idle", "walk", "glide"]:
					b.h2.pic = ["idle", 0]
		if is_instance_valid(m) and m.has_meta("pair_anew_scene"):
			m.remove_meta("pair_anew_scene")
		if D != null:
			D.quiet = 0.55
			if _wreck.is_empty() and is_instance_valid(m):
				# (cut short before it burst: he is out of it all the same)
				if is_instance_valid(q):
					q._place()
		if _flood != null and is_instance_valid(_flood):
			_flood.dries = true
		queue_free()


## THE WATER RUNS OVER THE STONES: one low dark front, its light broken, in two or three tongues, faster toward us; behind it streaks lying flat; it sinks into the joints, and is gone where dry ground
## begins. In the tones of the yard's own puddles. Never foam.
class _Flood extends Node2D:
	const DEEP := Color(0.153, 0.243, 0.478)
	const MIDDLE := Color(0.275, 0.408, 0.627)
	const LIGHT := Color(0.66, 0.75, 0.78)
	const GLEAM := Color(1.0, 0.94, 0.77)
	const N := 72
	var runs := -1.0
	var dries := false
	var gone := 0.0
	var air: Node2D = null
	var _slops: Array = []
	var _t := 0.0

	func slop(p: Vector2) -> void:
		_slops.append([p, 0.0])

	func drops(w: Vector2, z: float, n: int) -> void:
		if air == null or not is_instance_valid(air):
			return
		for i in n:
			var g := Iso.to_screen(w.x, w.y) + Vector2(randf_range(-62, 62), randf_range(-26, 50)) - air.position
			air.all.append([g, z * randf_range(0.4, 1.2), Vector2(randf_range(-90, 90), randf_range(-30, 40)) if n > 3 else Vector2.ZERO, randf_range(40.0, 170.0) if n > 3 else 0.0, 0.0])

	func _process(dt: float) -> void:
		_t += dt
		if runs >= 0.0:
			runs += dt
		for s in _slops:
			s[1] += dt
		if runs > 1.5:
			gone = minf(1.0, gone + dt / 1.9)
		if gone >= 1.0:
			if air != null and is_instance_valid(air):
				air.queue_free()
			queue_free()
			return
		queue_redraw()

	## How far it has run that way, dots; tongues of three clearly different lengths.
	func _far(a: float, r: float) -> float:
		var t0 := pow(maxf(0.0, cos(a - 1.95)), 6.0) * 74.0 + pow(maxf(0.0, cos(a - 0.62)), 9.0) * 52.0 + pow(maxf(0.0, cos(a - 3.3)), 8.0) * 40.0
		var rough := 9.0 * sin(a * 5.0 + 1.0) + 6.0 * sin(a * 11.0 + 2.0) + 4.0 * sin(a * 23.0)
		return (66.0 + 50.0 * r + (t0 + rough) * r) * (0.35 + 0.65 * r)

	func _draw() -> void:
		for s in _slops:
			# (a slop of it before the tub: runs down, a small dark pool)
			var u := clampf(float(s[1]) / 0.35, 0.0, 1.0)
			var P := PackedVector2Array()
			for i in 16:
				var a := TAU * i / 16.0
				P.append((s[0] as Vector2) + Vector2(cos(a) * (20.0 + 5.0 * sin(a * 3.0)), sin(a) * (7.0 + 3.0 * sin(a * 2.0 + 1.0)) + 5.0 * u) * u)
			if u > 0.1 and runs < 0.6:
				draw_colored_polygon(P, Color(MIDDLE, 0.72))
				draw_line((s[0] as Vector2) + Vector2(-9, 3) * u, (s[0] as Vector2) + Vector2(3, 5) * u, LIGHT, 1.0)
		if runs < 0.0:
			return
		var r := 1.0 - pow(1.0 - clampf(runs / 1.0, 0.0, 1.0), 2.2)
		var fade := 1.0 - gone
		var rim := PackedVector2Array()
		var inner := PackedVector2Array()
		for i in N:
			var a := TAU * i / N
			var f := _far(a, r) * (1.0 - 0.34 * gone * (0.6 + 0.4 * sin(a * 7.0)))
			var d := Vector2(cos(a), sin(a) * 0.52)
			rim.append((d * f).round())
			inner.append((d * maxf(4.0, f - 9.0 - 5.0 * r)).round())
		# (behind the front it is thin: the stones are seen through it)
		var still := clampf((runs - 0.55) / 0.6, 0.0, 1.0)
		var skin := PackedVector2Array()
		for i in N:
			skin.append(inner[i].lerp(rim[i], still))
		draw_colored_polygon(skin, Color(MIDDLE, 0.50 * fade))
		# (the front itself: a low roll, dark, deeper the faster it runs; lit along its back where it swells, nowhere else)
		for i in (N if still < 1.0 else 0):
			var j := (i + 1) % N
			var a := TAU * i / N
			var swell := 0.5 + 0.3 * sin(a * 3.0 + 0.7) + 0.2 * sin(a * 7.0 + runs * 3.0)
			draw_colored_polygon(PackedVector2Array([rim[i], rim[j], inner[j], inner[i]]), Color(DEEP.lerp(MIDDLE, 0.7 * still + 0.25 * swell), 0.86 * (1.0 - still) * fade))
			if swell > 0.62:
				draw_line(rim[i].lerp(inner[i], 0.62), rim[j].lerp(inner[j], 0.62), Color(GLEAM if swell > 0.86 else LIGHT, 0.95 * fade * (1.0 - still)), 2.0)
		# (streaks along the way it runs, lying flat, long and short; few of them bright)
		for i in 64:
			var a := i * 2.399
			var on := fposmod(i * 0.377 + runs * 0.6 * (1.0 - r * 0.85), 1.0)
			var f := _far(a, r) * (0.16 + 0.7 * on) * (1.0 - 0.3 * gone)
			var d := Vector2(cos(a), sin(a) * 0.52)
			var p := (d * f).round()
			var l := 5.0 + 16.0 * fposmod(i * 0.71, 1.0) * (1.0 - 0.5 * still)
			var c := GLEAM if i % 9 == 0 else LIGHT if i % 3 == 0 else DEEP
			draw_line(p, (p + Vector2(d.x, d.y * 0.6).normalized() * l).round(), Color(c, 0.6 * fade * sin(PI * on)), 2.0 if i % 5 == 0 else 1.0)


## What drips and flies of it, one or two dots broad, falling; a small ring where it falls.
class _Air extends Node2D:
	var all: Array = []

	func _process(dt: float) -> void:
		for d in all:
			if float(d[1]) > 0.0:
				d[3] = float(d[3]) - 520.0 * dt
				d[1] = float(d[1]) + float(d[3]) * dt
				d[0] = (d[0] as Vector2) + (d[2] as Vector2) * dt
			else:
				d[4] = float(d[4]) + dt
		all = all.filter(func(d): return float(d[4]) < 0.24)
		queue_redraw()

	func _draw() -> void:
		for d in all:
			var p: Vector2 = (d[0] as Vector2).round()
			if float(d[1]) > 0.0:
				var c := p - Vector2(0, float(d[1]))
				var big := 3.0 if float(d[3]) > 0.0 or (d[2] as Vector2) != Vector2.ZERO else 2.0
				draw_rect(Rect2(c.round(), Vector2(big, big + clampf(-float(d[3]) * 0.02, 0.0, 5.0)).round()), Color(0.415, 0.55, 0.706))
				draw_rect(Rect2(c.round(), Vector2(1, 2)), Color(0.8, 0.86, 0.86))
			else:
				var r := 2.0 + 22.0 * float(d[4])
				draw_line(p + Vector2(-r, 0), p + Vector2(-r * 0.3, r * 0.4), Color(0.66, 0.75, 0.78, 0.8), 1.0)
				draw_line(p + Vector2(r * 0.4, r * 0.38), p + Vector2(r, 0), Color(0.66, 0.75, 0.78, 0.8), 1.0)


## ONE PIECE OF THE TUB: thrown off it, over and over, it strikes the ground, hops, lies; gone four seconds after (sunk through no floor: it goes as the baskets' pieces go, act2/pair/yard.gd).
class _Piece extends Node2D:
	const STAYS := 4.0
	var kind := 0
	var lies := ""
	var w := Vector2.ZERO
	var v := Vector2.ZERO
	var z := 0.0
	var vz := 0.0
	var turn := 0.0
	var spin := 0.0
	var way := 0
	var t := 0.0
	var _down := false

	func from(o: Vector2, a: float, i: int) -> void:
		var r1 := fposmod(i * 0.618, 1.0)
		var r2 := fposmod(i * 0.377 + 0.2, 1.0)
		var d := Vector2.from_angle(a)
		w = o + d * 1.5
		# (some are flung far, some only fall over)
		v = d * lerpf(1.3, 4.6, r1 * r1)
		z = 8.0 + 10.0 * r2
		vz = lerpf(60.0, 230.0, r1)
		turn = r2 * 8.0
		spin = lerpf(9.0, 20.0, r2) * (1.0 if i % 2 else -1.0)
		way = int(a / TAU * 8.0 + 0.5) % 4

	func step(dt: float) -> void:
		t += dt
		if z > 0.0 or vz > 0.0:
			vz -= 560.0 * dt
			z += vz * dt
			w += v * dt
			turn += spin * dt
			if z <= 0.0:
				z = 0.0
				if vz < -110.0:
					vz = -0.32 * vz
					v *= 0.45
					spin *= 0.5
				else:
					vz = 0.0
					_down = true
		position = Iso.to_screen(w.x, w.y)
		queue_redraw()

	func _process(dt: float) -> void:
		step(dt)
		if t > STAYS:
			queue_free()

	func _draw() -> void:
		var W: Dictionary = Yard._Basket.pics()
		var name := lies
		if lies == "":
			name = "lies%d_%d" % [kind, way] if _down else "stave%d_%d" % [kind, posmod(int(turn), 8)]
		var Q: Array = W[name]
		var fade := clampf((STAYS - t) / 0.5, 0.0, 1.0)
		if z < 60.0:
			draw_colored_polygon(PackedVector2Array([Vector2(-18, -2), Vector2(4, -7), Vector2(24, 3), Vector2(2, 9)]), Color(0.10, 0.07, 0.24, 0.30 * fade * (1.0 - z / 60.0)))
		draw_texture_rect_region(Yard._Basket._tex, Rect2(-float(Q[4]), -float(Q[5]) - roundf(z), Q[2], Q[3]), Rect2(Q[0], Q[1], Q[2], Q[3]), Color(1, 1, 1, fade))
