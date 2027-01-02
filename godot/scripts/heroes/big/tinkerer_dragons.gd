## THE TINKERER'S SALVO, MADE ANEW. In place of big/tinkerer.gd while aimed.gd TINK_DRAGONS is on.
##   HELD: half a wheel of eight burrows swings up over her shoulders; she walks any way at 70 of 100 of her pace and looks where she aims (legs one way, lamp another). HER LASER ends on the first
##     thing it meets (one already locked as often as he can be lets it by to a free one behind him). Whoever it touches is LOCKED, a tenth of a second apart, however fast it sweeps: four red corners snap shut on him, and in the fan a lid flies up and a small dragon looks at
##     him. The same one again after a quarter of a second, while there is room on him: a small foe takes one, a big one two or three, a boss all eight, each at another place of his body.
##   LET GO: she plants her feet, and they go up one after another, hang, throw their wings open and hunt, each its own way to its own target; it is followed where it runs; dead before its dragon
##     has come, the nearest who lives has it. No lock: one dragon down the laser. By itself after 5 s.
## What a burst does (its 1.2 tiles, thrown to all sides, TWIN, OF ECHOES, CLUSTER ROCKETS, Bombs Away, her Golem's share) is big/tinkerer.gd's still. How it looks: heroes/tinkerer_dragon_look.gd.
extends "res://scripts/heroes/big/tinkerer.gd"

const Look := preload("res://scripts/heroes/tinkerer_dragon_look.gd")
const Buzz := preload("res://scripts/hit_buzz.gd")

const MOVE_OWN := {
	"name": "SALVO", "verb": "WAKE THE DRAGONS", "icon": "blastjump", "hit": 1.5, "kind": "charge", "steps": [99.0, 99.0, 99.0], "longest": 5.0, "mark": "", "reach": 10.0, "walk": 0.7, "turn": 1000.0,
	"end_walks": true, "mana": 14.0, "cast": "melee", "onehand": 3, "pics": {}, "sound_in": ["", 0.0], "sound_go": ["", 0.0],
	"text": "Swipe and hold: you walk and sweep a laser. The laser locks onto each enemy on touch, up to 8 locks: 1 on a small enemy, up to 3 on a big enemy, all 8 on a boss. Let go: a clockwork dragon flies at each lock and blows up within 1.2m for 36% of your TAP's damage. The first dragon to bite an enemy deals 350% instead, or 150% to a boss. Your Golem sends a small dragon at each lock too, for 50% of the blast. No locks: 1 dragon straight ahead.",
}
const PAINTED_OWN := {}
static var S := {
	# (locks: how many; how long the laser is on one before he has his first, and between two; between two on one body; how long one it swept over is still remembered)
	"most": 8, "touch": 0.02, "apart": 0.1, "again": 0.25, "memory": 0.9, "wide": 0.12, "dmg": 0.36,
	# (the first bite of a salvo on each: into one who stands alone as hard as another hero's big blow, 386 of 100 of her tap with the second lock; a boss, who takes all eight, as before, 402)
	"bites": 3.5, "bites_boss": 1.5,
	# (let go: her feet down, then so long between two dragons; up out of the burrow, hanging, and the hunt: so long and so much more a tile, at most; its jaws shut on him)
	"plant": 0.1, "gap": 0.066, "up": 0.17, "hang": 0.13, "fly": 0.34, "fly_tile": 0.05, "fly_most": 0.82, "bite": 0.07,
	# (the fan: how long it takes to swing up, and to fold away)
	"in": 0.3, "out": 0.26,
}

## (the locks: {m, b its burrow, t since when, spot which place of his body, n how many it was})
var locks: Array = []
## (in the air: see _calls)
var dragons: Array = []
var look: Look = null
var _way := Vector2.ZERO
var _touched: Array = []
var _last_lock := 9.0
var _legs := 0.0
var _gait := 0
## (whom the laser is on; where it ends on the floor; how high there)
var hit = null
var hit_at := Vector2.ZERO
## (the fan: 0 folded in her pack, 1 standing; since when she let go; when each burrow let its dragon out)
var fan := 0.0
var _since := 9.0
var let_out := {}
var _shot_n := 0
## How long a dive is heard; till when the dives in the air are heard.
const DIVE := 0.4
var _dives: Array = []
var _bit_at := -9.0
var _blasts: Array = []


func setup() -> void:
	look = Look.new(self)


func step(dt: float, hooked: bool, way: Vector2) -> bool:
	_way = way if walk() > 0.0 or st == "" else Vector2.ZERO
	return super(dt, hooked, way)


static func room_on(m) -> int:
	return 8 if m.boss or m.r >= 0.8 else (3 if m.r >= 0.53 else (2 if m.r >= 0.4 else 1))


func on(m) -> int:
	return locks.filter(func(q): return is_same(q["m"], m)).size()


func began() -> void:
	super()
	locks = []
	_touched = []
	_last_lock = 9.0
	let_out = {}
	hit = null
	fan = 0.0


func forget() -> void:
	super()
	locks = []
	dragons = []
	hit = null
	if look != null:
		look.clear()


func free_fx() -> void:
	super()
	if look != null:
		look.free_all()


# ------------------------------------------------------------------------------------------------------------------ the laser

func _aim(hold, dt: float) -> void:
	if hold.src != "":
		dir = hold.dir
	h._turn(dir)
	far = lerpf(far, _far_wanted(hold), 1.0 - exp(-14.0 * dt))


## What the laser meets first: {m or null, at (tiles), wall}.
func meets(from: Vector2, d: Vector2, reach: float) -> Dictionary:
	var end := end_of(from, d, reach)
	var most := from.distance_to(end)
	var best = null
	var bs := INF
	var done = null
	var ds := INF
	for m in foes():
		var v: Vector2 = m.world - from
		var s := v.dot(d)
		var side := absf(v.dot(d.orthogonal()))
		if s < 0.1 or s - m.r > most or side > m.r + float(S["wide"]):
			continue
		# (one who has no room for another lock lets it by to whoever stands free behind him)
		if on(m) >= room_on(m):
			if s < ds:
				ds = s
				done = m
		elif s < bs:
			bs = s
			best = m
	if best == null and done != null:
		best = done
		bs = ds
	if best == null:
		return {"m": null, "at": end, "wall": most < reach - 0.2}
	# (on him: as far along as his body begins there)
	var side_: float = clampf((best.world - from).dot(d.orthogonal()), -best.r, best.r)
	return {"m": best, "at": from + d * maxf(0.2, bs - sqrt(maxf(0.0, best.r * best.r - side_ * side_)) * 0.6), "wall": false}


func holding(dt: float) -> void:
	_last_lock += dt
	for q in locks:
		q["t"] = float(q["t"]) + dt
	locks = locks.filter(func(q): return hittable(q["m"]))
	var got := meets(h.world, dir, by("reach"))
	hit = got["m"]
	hit_at = got["at"]
	# (whoever it touches is remembered a moment: swept over quickly they are taken one after another)
	if hit != null and on(hit) == 0:
		var had := _touched.filter(func(q): return is_same(q["m"], hit))
		if had.is_empty():
			_touched.append({"m": hit, "t": 0.0, "on": 0.0})
	if hit != _on:
		_on = hit
		_on_t = 0.0
	_on_t += dt
	for q in _touched:
		q["t"] = float(q["t"]) + dt
	_touched = _touched.filter(func(q): return hittable(q["m"]) and on(q["m"]) == 0 and float(q["t"]) < float(S["memory"]))
	if t < 0.12 or locks.size() >= int(S["most"]) or _last_lock < float(S["apart"]):
		return
	if not _touched.is_empty():
		_lock(_touched.pop_front()["m"])
	elif hit != null and on(hit) > 0 and on(hit) < room_on(hit) and _last_lock >= float(S["again"]) and _on_t >= float(S["again"]):
		_lock(hit)


func _lock(m) -> void:
	_last_lock = 0.0
	_on_t = 0.0
	var b := 0
	while locks.any(func(q): return int(q["b"]) == b):
		b += 1
	var spot := 0
	while locks.any(func(q): return is_same(q["m"], m) and int(q["spot"]) == spot):
		spot += 1
	locks.append({"m": m, "b": b, "t": 0.0, "spot": spot, "id": randi() % 97})
	marks = locks.map(func(q): return q["m"])
	var n := locks.size()
	steps = 3 if n >= int(S["most"]) else (2 if n >= 4 else 1)
	_clicks(n)
	if Buzz.on and OS.has_feature("mobile"):
		Input.vibrate_handheld(16 if n < 8 else 40, 0.45 if n < 8 else 0.8)
	h._tell({"t": "aimed", "what": "step", "n": n})


## A lock, heard: its own click, a step higher each, as the corners snap shut (a piece's click stands 22 ms in); a cap flips up in the fan and a small jaw snaps 40 ms after it; at the eighth a short full tone. (No such files: the game's click, pitched.)
func _clicks(n: int) -> void:
	if _has("lock_%d" % n):
		h._after(0.06, func() -> void: _hers("lock_%d" % n, 0.0, true))
	else:
		h.sfx._same_last.erase("click")
		h.sfx.play("click", 0.0)
		if h.sfx.last_player != null:
			h.sfx.last_player.pitch_scale = pow(2.0, float([0, 2, 4, 5, 7, 9, 11, 12][clampi(n - 1, 0, 7)]) / 12.0)
	h._after(0.1, func() -> void: _hers("drake_wake"))
	if n == int(S["most"]):
		if _has("lock_full"):
			h._after(0.14, func() -> void: _hers("lock_full", 0.0, true))
		else:
			_heard("lock_full", "notch", -2.0)


func _has(name: String) -> bool:
	return h.kit != null and h.kit.has_method("hers") and not h.sfx._takes_of("tink_" + name).is_empty()


## One of the salvo's own sounds (docs/audit/2026-12-25/sounds/tinkerer3/HOW.md); `true_`: never a shade higher or lower, as the locks are a scale; `from`: so far into it. They do not count among her three at once
## (tinkerer.gd hers): eight dragons in half a second are the move.
func _hers(name: String, db := 0.0, true_ := false, from := 0.0) -> void:
	if not _has(name):
		return
	var was: int = h.sfx.asked
	var p_was = h.sfx.last_player
	# (the game drops the same sound within 0.04 s; two dragons a frame apart are two dragons, two in one frame are one)
	if h.sfx._clock - float(h.sfx._same_last.get("tink_" + name, -1e9)) > 0.02:
		h.sfx._same_last.erase("tink_" + name)
	h.sfx.last_player = null
	h.sfx.play("tink_" + name, db)
	var p = h.sfx.last_player
	if p == null:
		h.sfx.last_player = p_was
		return
	if true_:
		p.pitch_scale = 1.0
	if from > 0.0 and h.sfx.asked > was:
		p.seek(from)


# ------------------------------------------------------------------------------------------------------------------ let go

func plants() -> bool:
	# (she stands till the last one is out)
	var n := maxi(1, locks.size()) * int(h.loadout.r(2)["count"])
	D["go"] = float(S["plant"]) + n * float(S["gap"]) + 0.05
	return false


func go(_n: int, at: Vector2) -> void:
	last_step = locks.size()
	_since = 0.0
	hit = null
	var to := locks.duplicate()
	_salvo_of(to, at, 1.0)
	if float(h.loadout.r(2)["echo"]) > 0.0:
		h.kit._after(float(N["echo_after"]) + float(D["go"]), func() -> void: _salvo_of(to, at, float(h.loadout.r(2)["echo"])))
	locks = []
	marks = []
	# (Drop In, her turrets on, big_talents.gd: a turret where she stands)
	if h.has("bombsaway") and h.kit.get("TK") != null and h.kit.TK.TINK_TURRETS:
		h.kit.drop_turret(h.world)


func ended(broken: bool) -> void:
	super(broken)
	locks = []
	marks = []
	hit = null
	_since = 0.0


func _salvo_of(to: Array, at: Vector2, k: float) -> void:
	if to.is_empty():
		to = [{"m": null, "b": 0, "spot": 0, "t": 1.0, "id": 1}]
	var knot := {"at": Vector2.INF, "to": to.map(func(q): return q["m"]).filter(func(m): return m != null and is_instance_valid(m))}
	var twin := int(h.loadout.r(2)["count"])
	var n := 0
	for i in to.size():
		var q: Dictionary = to[i]
		var m = q["m"] if q["m"] != null and is_instance_valid(q["m"]) else null
		for c in twin:
			_calls(q, m, at, k, float(S["plant"]) + n * float(S["gap"]), i * 2 + c, knot, null)
			n += 1
		if m != null and h.cls == "tinkerer":
			for g in h.kit._up():
				_calls(q, m, at, k * float(N["golem"]), 0.16 + i * float(S["gap"]), i * 2 + 1, knot, g)


## One dragon more: `wait` seconds till it goes; out of her fan, or small from golem `g`.
func _calls(q: Dictionary, m, at: Vector2, k: float, wait: float, i: int, knot: Dictionary, g) -> void:
	dragons.append({"m": m, "lock": q, "to": m.world if m != null else at, "t": -wait, "k": k, "b": int(q["b"]), "spot": int(q["spot"]), "i": i, "id": randi() % 97, "small": g != null, "from": g, "knot": knot, "st": "wait", "no": int(knot.get("n", 0))})
	if g == null:
		knot["n"] = int(knot.get("n", 0)) + 1


## Every frame of the game, also while she rolls (tinkerer_dragon_look.gd drives it).
func tick(dt: float) -> void:
	_since += dt
	var want := 1.0 if st in ["hold", "go"] else 0.0
	fan = move_toward(fan, want, dt / float(S["in"] if want > 0.0 else S["out"]))
	for q in dragons:
		q["t"] = float(q["t"]) + dt
		if float(q["t"]) >= 0.0:
			_flies(q, dt)
	dragons = dragons.filter(func(q): return str(q["st"]) != "gone")


func age(_dt: float) -> void:
	pass


## Whom it hunts now: its own; dead or gone, the nearest to it who lives; nobody: the place itself.
func _hunts(q: Dictionary, at: Vector2) -> void:
	if q["m"] != null and is_instance_valid(q["m"]) and hittable(q["m"]):
		q["to"] = q["m"].world
		return
	if q["m"] == null and not q.get("lost", false):
		return
	q["lost"] = true
	q["m"] = null
	var bd := 7.0
	for m in foes():
		var d: float = m.world.distance_to(at) + 1.2 * dragons.filter(func(o): return is_same(o["m"], m)).size()
		if d < bd:
			bd = d
			q["m"] = m
	if q["m"] != null:
		q["to"] = q["m"].world
		q["spot"] = 0
		q["lock"] = {"m": q["m"], "b": -1, "t": 0.0, "spot": 0, "id": q["id"]}


## WHERE IT IS: p on the floor (tiles), up (dots over it); v the way it goes, in the same.
func _flies(q: Dictionary, dt: float) -> void:
	var tt: float = q["t"]
	var up := float(S["up"])
	var hang := float(S["hang"])
	if str(q["st"]) == "wait":
		_goes_up(q)
	var was: Vector2 = q["p"]
	var was_up: float = q["up"]
	if tt < up + hang:
		var k := clampf(tt / up, 0.0, 1.0)
		var e := 1.0 - (1.0 - k) * (1.0 - k)
		q["st"] = "up" if tt < up else "hang"
		q["p"] = (q["p0"] as Vector2).lerp(q["p1"], e)
		q["up"] = lerpf(q["u0"], q["u1"], e) + (sin(clampf((tt - up) / hang, 0.0, 1.0) * PI) * 3.0 if tt >= up else 0.0)
		_hunts(q, q["p"])
		var to_: Vector2 = q["to"]
		q["yaw_to"] = (to_ - (q["p"] as Vector2)).normalized() if to_.distance_to(q["p"]) > 0.1 else h.face
	else:
		if not q.has("fly"):
			_hunts(q, q["p"])
			q["fly"] = minf(float(S["fly_most"]), float(S["fly"]) + float(S["fly_tile"]) * (q["p"] as Vector2).distance_to(q["to"])) * (0.92 + 0.16 * fposmod(int(q["id"]) * 0.37, 1.0))
		_hunts(q, q["p"])
		var end: Array = look.spot_of(q["m"], int(q["spot"]), q["to"])
		q["end"] = end
		var k := clampf((tt - up - hang) / float(q["fly"]), 0.0, 1.0)
		var w := 1.0 - k
		var e := k * k * (1.6 - 0.6 * k)
		w = 1.0 - e
		var a: Vector2 = q["p1"]
		var b: Vector2 = end[0]
		var on_: Vector2 = (b - a).normalized() if a.distance_to(b) > 0.05 else h.face
		var out: Vector2 = on_.orthogonal() * float(q["side"])
		var c1: Vector2 = a + on_ * a.distance_to(b) * 0.12 + out
		var c2: Vector2 = a.lerp(b, 0.72) + out * 0.75
		q["p"] = a * w * w * w + c1 * 3.0 * w * w * e + c2 * 3.0 * w * e * e + b * e * e * e
		q["up"] = float(q["u1"]) * w * w * w + float(q["h1"]) * 3.0 * w * w * e + float(q["h2"]) * 3.0 * w * e * e + float(end[1]) * e * e * e
		q["left"] = (1.0 - k) * float(q["fly"])
		# (the dive ends as it bites; three at once are enough)
		if not q["small"] and not q.has("dives") and float(q["left"]) <= DIVE:
			q["dives"] = true
			_dives = _dives.filter(func(t_): return float(t_) > h._clock)
			if _dives.size() < 3:
				_dives.append(h._clock + float(q["left"]))
				_hers("drake_dive", 0.0, true, DIVE - float(q["left"]))
		q["st"] = "fly"
		if k >= 1.0:
			if not q.has("bit"):
				q["bit"] = tt
				# (a tenth of a second apart: the blasts are to be heard)
				if not q["small"] and h.sfx._clock - _bit_at >= 0.1:
					_bit_at = h.sfx._clock
					_hers("drake_bite")
			q["st"] = "bite"
			if tt - float(q["bit"]) >= float(S["bite"]):
				q["st"] = "gone"
				_goes_off(q)
				return
	if dt > 0.0 and str(q["st"]) != "bite":
		var v: Vector2 = ((q["p"] as Vector2) - was) / dt
		if v.length() > 0.2 and str(q["st"]) == "fly":
			q["v"] = v
		q["vu"] = (float(q["up"]) - was_up) / dt
	look.flown(q, dt)


## Out of its burrow (or off the Golem's back): where it is, where it will hang, and the way it will take.
func _goes_up(q: Dictionary) -> void:
	var i: int = q["i"]
	var m: Array = look.mouth_of(int(q["b"])) if not q["small"] else look.golem_mouth(q["from"])
	q["p0"] = m[0]
	q["u0"] = m[1]
	q["p"] = m[0]
	q["up"] = m[1]
	q["axis"] = m[2]
	# (each hangs at a place of its own, never eight in one column: how high, how far aside on the screen)
	var hangs := [[34.0, 10.0], [62.0, -16.0], [46.0, 26.0], [78.0, 4.0], [30.0, -30.0], [68.0, 30.0], [52.0, -34.0], [86.0, -8.0]]
	var hang: Array = hangs[(i / 2) % 8]
	var high: float = hang[0] if not q["small"] else 34.0
	q["p1"] = (m[0] as Vector2) + Iso.to_world(Vector2((m[2] as Vector2).x * 34.0 + (float(hang[1]) if not q["small"] else 0.0), 0.0))
	q["u1"] = float(m[1]) + high * maxf(0.6, -(m[2] as Vector2).y)
	# (eight ways to hunt: high and straight, wide to either side, low between their legs)
	var ways := [[0.5, 46.0, 40.0], [-1.9, 10.0, 14.0], [2.1, 24.0, 22.0], [-0.6, 60.0, 52.0], [1.4, -30.0, -8.0], [-2.6, 30.0, 34.0], [2.9, 4.0, 20.0], [-1.2, -34.0, -4.0]]
	var w: Array = ways[i / 2 % 8 if i % 2 == 0 else (i / 2 + 3) % 8]
	q["side"] = float(w[0]) * 0.62 * clampf((q["p1"] as Vector2).distance_to(q["to"]) / 4.5, 0.6, 1.5)
	q["h1"] = float(q["u1"]) + float(w[1])
	q["h2"] = maxf(18.0, float(q["u1"]) * 0.55 + float(w[2]))
	q["v"] = h.face
	q["vu"] = 300.0
	q["st"] = "up"
	if not q["small"]:
		let_out[int(q["b"])] = true
		_shot_n += 1
		h.kick(0.9)
		if h.first != null and h.first.has_method("knocked"):
			h.first.knocked()
		# (from the fourth on each a little softer, the last one full again)
		if _has("drake_go"):
			var of := int((q["knot"] as Dictionary).get("n", 1))
			_hers("drake_go", 0.0 if int(q["no"]) >= of - 1 else maxf(-8.0, -2.0 * maxf(0.0, float(int(q["no"]) - 2))))
		else:
			_heard("rocket_go", "cannon", -14.0, -3.0)
	look.goes(q)


func _goes_off(q: Dictionary) -> void:
	var at: Vector2 = q["p"] if q["m"] == null else q["m"].world
	q["to"] = at
	var small: bool = q["small"]
	var r: float = float(N["r"]) * float(h.loadout.r(2)["size"]) * (0.7 if q.get("bit_of", false) else 1.0)
	var k := float(S["dmg"]) * float(q["k"])
	# (WHOEVER FALLS IS THROWN OUT OF THE MIDDLE, to all sides, as by the Cannoneer's keg: hero.gd burst_from)
	h.burst_from = [_middle(q), float(N["knot"]), float(N["throws"])]
	# (THE FIRST OF A SALVO TO BITE AN ENEMY tears into him: 350% to that one (a boss 150%), 36% to whoever else stands there; every later one on him 36%)
	var m = q["m"]
	var first: bool = m != null and is_instance_valid(m) and not small and not q.get("bit_of", false) and not (q["knot"] as Dictionary).get("bitten", {}).has(m.get_instance_id())
	if first:
		if not q["knot"].has("bitten"):
			q["knot"]["bitten"] = {}
		q["knot"]["bitten"][m.get_instance_id()] = true
	_blows(at, r, k, m if first else null, float(S["bites_boss" if first and room_on(m) >= 8 else "bites"]) * float(q["k"]))
	h.burst_from = []
	look.goes_off(q, at, small or q.get("bit_of", false))
	if not q.get("bit_of", false):
		# (Bombs Away: a second bomb where it bursts; her turrets on, it is Drop In)
		if h.has("bombsaway") and not (h.kit.get("TK") != null and h.kit.TK.TINK_TURRETS):
			h._after(0.18, func() -> void: _blows(at, r, k * 0.5); look.goes_off({"p": at, "up": 0.0, "id": 3, "lock": null}, at, true))
		# (CLUSTER ROCKETS, bigcluster: three small ones out of it)
		if h.has("bigcluster"):
			for i in 3:
				var to := at + Vector2.from_angle(TAU * (i + randf() * 0.5) / 3.0) * 1.3
				dragons.append({"m": null, "lock": null, "to": to, "t": 0.0, "k": float(q["k"]) * 0.5, "b": -1, "spot": 0, "i": i * 2, "id": randi() % 97, "small": true, "from": {"x": at.x, "y": at.y}, "knot": q["knot"], "st": "wait", "bit_of": true})
	# (every dragon's blast is heard, from the fourth in a third of a second on each a little softer)
	if not small and _has("rocket_in"):
		_blasts = _blasts.filter(func(t_): return h.sfx._clock - float(t_) < 0.34)
		_hers("rocket_in", maxf(-6.0, -2.0 * maxf(0.0, _blasts.size() - 2.0)))
		_blasts.append(h.sfx._clock)
	else:
		_heard("rocket_in", "explode", -8.0 if not small else -14.0, 0.0 if not small else -6.0)
	h.kick(1.7 if not small else 0.7)


## The harm of one burst, `k` of her tap to everyone in it, but `bite` to the one it has bitten; and what stands there broken. Seen in the kit's own stuff only if a word is on the move.
func _blows(at: Vector2, r: float, k: float, bitten = null, bite := 0.0) -> void:
	if _stuff() == "":
		blast(at, r, k, dir, 0, "")
		if bitten != null and is_instance_valid(bitten) and hittable(bitten):
			strike(bitten, bite - k)
		return
	if bitten != null:
		strike(bitten, bite)
		h._landed_on(2)
	strike_round(at, r, k, [bitten] if bitten != null else [])
	h.city.pull_in(2, at, r, false)
	h._break_props(2, at, r)
	h._wake(2, at, r, k * Aimed.of_tap(h))


# ------------------------------------------------------------------------------------------------------------------ how she is seen

const GAITS := ["sv_go0", "sv_goL1", "sv_goL2", "sv_goR1", "sv_goR2"]

## Which walk, and whether it runs back: by the way she goes against the way she looks (to her left is +).
func _gait_now() -> Array:
	var off := -rad_to_deg(h.face.angle_to(_way if _way != Vector2.ZERO else h.face))
	var near := _gait * 45.0
	# (a little slow to change its mind)
	if absf(wrapf(off - near, -180.0, 180.0)) > 30.0:
		_gait = posmod(roundi(off / 45.0), 8)
	return [["sv_go0", 1.0], ["sv_goL1", 1.0], ["sv_goL2", 1.0], ["sv_goR1", -1.0], ["sv_go0", -1.0], ["sv_goL1", -1.0], ["sv_goR2", 1.0], ["sv_goR1", 1.0]][_gait]


func _gone() -> void:
	var before := _was
	super()
	if before != Vector2.INF:
		var d: float = h.world.distance_to(before)
		if d > 0.0 and d < 1.0:
			var g := _gait_now()
			_legs += d / float(look.stride(g[0])) * float(g[1])


func _of(what: String, i: int) -> Array:
	var a = h.painted.with(what)
	return [] if a == null else [a.named(what), i, a]


func picture(side: int) -> Array:
	if h.painted.with("sv_aim") == null:
		return super(side)
	var p := []
	match st:
		"hold":
			if walking():
				p = _of(_gait_now()[0], int(fposmod(_legs, 1.0) * look.ROUND) % int(look.ROUND))
			elif t < 11.0 / 30.0 and walked == 0.0:
				p = _of("sv_in", mini(10, int(t * 30.0)))
			else:
				p = _of("sv_aim", int(t * 15.0) % 12)
		"go":
			p = _of("sv_kick", mini(int(t * 30.0), 18 if t < float(_go_for) - 0.05 else 21))
	if p.is_empty() and st == "" and end_t >= 0.0:
		# (the fan folds away: walking she has the lamp out still, standing she puts it back)
		if h._act != "" or not h.kit.attack.is_empty() or end_t > (float(S["out"]) if h.kit.walked_way != Vector2.ZERO else 11.0 / 30.0):
			end_t = -1.0
			return []
		if h.kit.walked_way != Vector2.ZERO:
			_gait = 0
			_legs += h.walk_pace() * h.get_process_delta_time() / float(look.stride("sv_go0"))
			p = _of("sv_go0", int(fposmod(_legs, 1.0) * look.ROUND) % int(look.ROUND))
		else:
			p = _of("sv_out", mini(10, int(end_t * 30.0)))
	if not p.is_empty():
		look.worn(side, p)
	return p


func glow() -> float:
	return 0.0


func draw_mark(_c: CanvasItem, _here: Vector2, _shade := true) -> void:
	pass


func draw_more(_c: CanvasItem, _here: Vector2) -> void:
	pass


func draw_over(_c: CanvasItem, _here: Vector2) -> void:
	pass
