## THE FLESHMANCER'S LAST ACT WITH ONE GREAT ARM (flesh_onearm.gd ONE_ARM, off): THE STAFF. A third of his life is left, and THE HERO CUTS HIS SECOND ARM OFF: one blow, it comes away at its stitches and
## falls beside him with all its weight; the hand grabs at the stones, once; then it is only bones and rope again. He pitches over, catches himself on his own great arm, and holds up the staff: the fire of
## its skull leaps to twice its size, and stays so. One arm less; but now he does magic.
##   THE SPELLS come out of the staff, and work with one another: THE FLAME (its skull draws breath, all that burns in the hall leans to it; then a stream out of its jaws, drawn across the hall in a half turn
## round the great hand; what it drew burns on), THE SKULLS (a knock on the floor, and five of his dead come up, burning, look at the hero, and fly at him one after the other), THE RIBS (the staff in the floor
## like a crowbar: in two lines the paving lifts, and they lean over and clap shut; then they stand, and no fire goes through them). And THE ONE HAND SLAMS after a spell; then he leans on it, and that is when.
##   His end: he lifts the staff for one more spell, and it blows back on him (flesh_onearm_end.gd).
## His pictures: src/art/fleshmancer_onearm_moves.ts CUT, ENDS; what comes off him and what burns: tools/flesh_onearm_props.ts.
extends "res://scripts/flesh_onearm_rules.gd"

## (an act of his own begins at a third of his life)
const LAST_THIRD := 0.331
## (so much quicker than he was)
const QUICK := 1.2
## (when each picture of the arm that is cut off is shown, seconds from the cut: tools/flesh_onearm_props.ts OFFARM; it goes a little slower than it was painted for: it is heavy)
const OFFARM := [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.36, 0.44, 0.52, 0.6, 0.7, 0.8, 0.95, 1.1, 1.2, 1.28, 1.36, 1.44, 1.52, 1.6]
const HEAVY := 1.2
## (it lies there so long, bones and rope, and is gone in as much again, seconds)
const LEFT := 9.0
## (what is his own in this act)
const HIS := ["cut", "flame", "skulls", "ribs", "slam"]
## (what each is painted as, if not by its own name)
const PAINTED := {"skulls": "knock", "ribs": "lever"}
const Fire := preload("res://scripts/flesh_onearm_fire.gd")

## THE STREAM: how far it goes, tiles; how fast, tiles a second; how many eighths of a turn he draws it; how far to either side it burns
const REACH := 8.0
const FAST := 24.0
const EIGHTHS := 4
const BROAD := 0.55
## (the stones stir so long before it is over them, seconds)
const AHEAD := 0.54
## THE SKULLS: how many; how long they hang before the first goes, how long after it each next one, seconds; how fast they fly, tiles a second; how far round it one burns
const HEADS := 5
const HANGS := 0.8
const EACH := 0.27
const FLIES := 12.5
const BURSTS := 0.82
## THE RIBS: shut so long after they broke out; the lines so far to either side of the middle, four in the one, three in the other between them, that far from one another; they stand two seconds and are gone in a
## third of one; what they shut on (along, and to either side). None of them stands nearer to him than CLEAR, so that he is always seen: who is close as he drives his staff in is carried out to CARRIED on the stones
const SHUT := 0.66
const LINES := 1.25
const IN_LINE := 4
const APART := 1.15
const STAND := 2.0
const CRUMBLES := 0.3
const BITES := [2.1, 1.15]
const CLEAR := 2.45
const CARRIED := 3.55
## (his staff's skull is that far before him as he blows: only ribs beyond it hold his fire. Round one who stood nearer they come nearer, and then it is the great hand that follows them)
const BEYOND := 4.2
## (his fire is held against them so long before he draws it on)
const HELD := 0.45

## The arm that lies there: {at, t, landed, grabbed}.
var off_arm := {}
## How the fire on his staff leaps up: so long since it did, seconds (under 0: not yet).
var leapt_up := -1.0


## (he is on one arm again; what the rules know of his first act holds for how he goes about)
func on_one() -> bool:
	return phase != 2 or one


func stand_list() -> String:
	return "idle" if phase != 2 else super()


func walk_list() -> String:
	return "walk" if phase != 2 else super()


func next_lists() -> Array:
	if phase >= 3:
		var dies: bool = m_ != null and is_instance_valid(m_) and m_.life < m_.max_life * 0.12
		if dies:
			preload("res://scripts/flesh_last_hand.gd").fetch()
		return ["idle", "off", "walk", "halt", "swing", "flame", "flameout", "knock", "lever", "slam"] + (["ends", "staffL", "staffB", "staffF", "staffR"] if dies else [])
	return super() + (["cut"] if phase == 2 and m_ != null and is_instance_valid(m_) and m_.life < m_.max_life * 0.42 else [])


## (since when he fights; and how much thinner he wears in his last act for how long it has been: the whole of it is to be over in two minutes)
var _from := -1.0
var _worn := 1.0
func _turns(m) -> void:
	if _from < 0.0:
		_from = _clock
	if phase == 2:
		if m.life <= m.max_life * LAST_THIRD:
			_worn = clampf(1.0 + (_clock - _from - 56.0) / 48.0, 1.0, 1.9)
			_do(m, "cut")
	elif phase == 1:
		super(m)


func _do(m, id: String, more := {}) -> void:
	if not id in HIS:
		super(m, id, more)
		return
	turns_ = 0
	if id == "cut":
		_lets_go(m)
	var list: String = PAINTED.get(id, id)
	act = {"id": id, "i": -1, "t": 0.0, "long": float(OneArm.move(list)["long"]), "list": list}
	act.merge(more)
	m.state = "act"
	m.mgr.used[id] = m.mgr.used.get(id, 0) + 1
	_note(id)
	_last = id
	fx.sign_off()
	_warned = {}
	# (seen from in front, as when he put it on)
	play(m, list, 0.0, Vector2(1, 1) if id == "cut" else w8)
	match id:
		"flame":
			_flame_begins(m)
		"ribs":
			# (his staff out of the floor again quicker than he drove it in)
			_jaw = {}
			act["long"] = lerpf(float(K["LEVER"]["out"]), float(act["long"]), 0.5)
		"slam":
			act["org"] = org


## What was still about him of his second act: the ring falls, the hand that walked lies still, his cords are gone.
func _lets_go(m) -> void:
	one = true
	if hand_ != null:
		crushed_at = hand_.world
		hand_dead = 0.0
		Things.away(hand_)
		hand_ = null
	if not ring.is_empty() and ring["open"] < 0.0:
		_open_ring(-2)
		act = null
	_end_cords()
	gait = ""
	m.face = Vector2(1, 1).normalized()


func _run(m, dt: float, hero) -> void:
	# (what he does next is chosen as a move of his ends, too: in his last act it is his last act that chooses)
	var was := _third
	_third = was or phase >= 3
	_runs(m, dt, hero)
	_third = was


func _runs(m, dt: float, hero) -> void:
	if act == null or not act["id"] in HIS:
		# (what he has from his first act he does as he did it, and quicker)
		var was := phase
		if was >= 3:
			phase = 1
		super._run(m, dt * (QUICK if was >= 3 else 1.0), hero)
		if was >= 3 and phase == 1:
			phase = was
		return
	var A: Dictionary = act
	var t0: float = A["t"]
	A["t"] = t0 + dt * float(m.rage())
	var t1: float = A["t"]
	at_ = minf(t1, A["long"])
	var at := func(T: float) -> bool: return t0 < T and t1 >= T or T <= 0.0 and t0 <= 0.0
	if A["id"] == "flame":
		_stage(m, A, t1)
	elif A["id"] == "ribs" and t1 > float(K["LEVER"]["out"]):
		at_ = 2.0 * at_ - float(K["LEVER"]["out"])
	elif A["id"] == "slam" and A.has("by"):
		org = A["org"] + (A["by"] as Vector2) * smoothstep(float(K["SLAM"]["goes"]), float(K["SLAM"]["hit"]) - 0.01, t1)
	_shows(m)
	call("_" + {"cut": "cut_off", "flame": "draws_fire", "skulls": "knocks", "ribs": "levers", "slam": "slams"}[A["id"]], m, A, t0, t1, hero, at)
	if act != null and is_same(act, A) and t1 >= float(A["long"]):
		at_ = t1
		act = null
		m.state = "chase"
		m._cd = 0.0 if A["id"] == "ribs" else 0.2
		_after(m, hero)


## In his last act he goes about as in his first.
var _third := false
## (a check's own note)
var mgr_said := ""
func _below(m, dt: float, hero) -> void:
	phase = 1
	_third = true
	_about(m, dt * QUICK, hero)
	_third = false
	if phase == 1:
		phase = 3


## (nothing of the hall he had before he was drawn with one arm: no heart, no ribs out of the walls; what his spells have set going goes on by itself)
func _hall(m, dt: float, hero) -> void:
	if fire_ == null and phase == 3:
		fire_ = Fire.new(fx.stands)
	_waves_go()
	_heads_go(m, dt, hero)
	_jaws_go(m, dt, hero)
	_fire_goes(m, dt, hero)


# --- WHAT HE DOES NEXT: a spell and what is bound to it, then his claw, if one is near enough; no spell twice running, and never two great ones on one another ------------------------------------

## (so long between one great blow and the next, seconds: when it comes, not when he begins)
const BETWEEN := 2.9
## (when each comes, seconds after he has begun it)
const COMES_AT := {"flame": 0.93, "skulls": 2.1, "ribs": 1.64, "slam": 1.12}
const CHAINS := [["flame", "slam"], ["skulls", "slam"], ["ribs", "flame"]]
var great_at := -9.0
var next_: Array = []
var _chain := -1
var _clawed := false
var _last := ""
## (since when he has been on his way to him, to do what is next)
var _going := -1.0

## (each of the three once, before any of them comes again)
var _bag: Array = []
func _picks(d: float) -> void:
	# (his claw between two of them, never twice, and only at one who is there)
	if not _clawed and _chain >= 0 and d < 3.3 and _last != "swing":
		_clawed = true
		next_ = ["swing"]
		return
	_clawed = false
	if _bag.is_empty():
		_bag = range(CHAINS.size())
	var can := func(i: int) -> bool: return CHAINS[i][0] != _last and _fits(CHAINS[i][0], d)
	var L: Array = _bag.filter(can)
	# (the first of all is the fire: it has just leapt up on his staff)
	if _chain < 0 and 0 in L:
		L = [0]
	if L.is_empty():
		L = range(CHAINS.size()).filter(can)
	if L.is_empty():
		L = [1]
	_chain = L[randi() % L.size()]
	_bag.erase(_chain)
	next_ = CHAINS[_chain].duplicate()


## Can it find him from where he stands?
func _fits(id: String, d: float) -> bool:
	if id == "ribs":
		return not _jaw_at(m_, hero_).is_empty()
	return d < float({"slam": 10.5, "swing": 3.4, "flame": 8.6}.get(id, 99.0))


## Will it be long enough since the last great one when this one comes? So many seconds to wait still (0 or under: none).
func _too_soon(id: String) -> float:
	return great_at + BETWEEN - float(COMES_AT[id]) - _clock if COMES_AT.has(id) else 0.0


## Do his ribs stand, far enough from him and long enough yet to hold his fire? (Then it comes at once: they are there two seconds, and whoever is behind them, or caught in them, it does not find.)
func _ribs_stand() -> bool:
	return _jaws.any(func(J): return float(J["t"]) < float(J["stands"]) - 1.1 and _nearest(J) > BEYOND)


## How near to him the nearest of them stands.
func _nearest(J: Dictionary) -> float:
	return J["feet"].reduce(func(a, f): return minf(a, (f[0] as Vector2).distance_to(m_.world)), INF)


func _stops(m, hero) -> bool:
	if not _third:
		return super(m, hero)
	if next_.is_empty() or _balked > 0.3 or not hero.alive or bid == "wait":
		return super(m, hero)
	var d: float = hero.world.distance_to(m.world)
	return _too_soon(next_[0]) < 0.4 or d < 2.6 or not m.mgr.clear(m.world.x + w8.x * 2.6, m.world.y + w8.y * 2.6, 0.5) or absf(w8.angle_to(hero.world - m.world)) > 0.9


## A step nearer to him, if there is a way.
func _nearer(m, hero, to: Vector2) -> bool:
	var w := _way_there(m, hero, to)
	if w == Vector2.ZERO:
		return false
	var turn: int = clampi(roundi(w8.angle_to(w) / (PI / 4.0)), -1, 1)
	if turn != 0:
		_turn_by(m, turn)
	else:
		play(m, "off", 0.0, w8)
	return true


func _stands(m, hero) -> void:
	if not _third:
		super(m, hero)
		return
	if not hero.alive or bid == "wait":
		return
	var to: Vector2 = hero.world + hv * 0.25 - m.world
	var d := to.length()
	if next_.is_empty():
		_picks(d)
		_going = _clock
	var id: String = next_[0]
	var on_ribs := id == "flame" and _ribs_stand()
	var wait := 0.0 if on_ribs else _too_soon(id)
	if not _fits(id, d) or not m.sees_hero(hero):
		# (he goes after him, but not for long: then it is something that finds him from here)
		if id == "swing":
			next_ = []
			return
		if (wait > 0.5 or _clock - _going < 1.7) and _nearer(m, hero, to):
			return
		_clawed = true
		_picks(d)
		_going = _clock
		id = next_[0]
		wait = _too_soon(id)
	elif wait > 0.75 and d > 3.4 and _nearer(m, hero, to):
		return
	var turn: int = clampi(roundi(w8.angle_to(to) / (PI / 4.0)), -1, 1)
	if turn != 0 and turns_ < 5 and not (on_ribs and absf(w8.angle_to(to)) < 1.2) and (id != "skulls" or wait > 0.4):
		_turn_by(m, turn)
		return
	if wait > 0.0 or m._cd > 0.0:
		return
	next_.pop_front()
	_going = _clock
	_last = id
	_do(m, id, {"held": HELD} if on_ribs else {})


# --- THE STONES THAT STIR, more than one place of them at once ----------------------------------------------------------------------------------------------------------------------------

## Each {n (their picture), L ([i, j, how far along, how much, when it is struck, how many flags]), base (the clock at 0 of `when`), from, run, lead (the clock as they begin; how long they run; how long till they
## are hot)}.
var _waves: Array = []
var _base := 0.0
func _wave(L: Array, base: float, from: float, run_: float, lead: float, heat := 0.8, strong := 1.0, tells := true) -> void:
	if L.is_empty():
		return
	var n: Node2D = fx._loosen(L.map(func(q): return [Vector2i(q[0], q[1]), q[5], q[3], clampf(float(q[2]), 0.0, 1.0), clampf(float(q[4]) / 2.0, 0.0, 1.0)]), 0)
	n.material.set_shader_parameter("strong", strong)
	_waves.append({"n": n, "L": L, "base": base, "from": from, "run": run_, "lead": lead, "heat": heat, "tells": tells, "ends": base + L.reduce(func(a, q): return maxf(a, float(q[4])), 0.0) + 0.55})
	_tell()


## (all of them together, for who looks where it will strike, and for their light)
func _tell() -> void:
	var L: Array = _waves.filter(func(w): return w["tells"])
	if L.is_empty():
		if fx._sign == null:
			fx.sign_ = []
			fx.sign_hot = 0.0
		return
	_base = L.reduce(func(a, w): return minf(a, float(w["base"])), INF)
	var all: Array = []
	for w in L:
		for q in w["L"]:
			all.append([q[0], q[1], 0.0, q[3], float(q[4]) + float(w["base"]) - _base, q[5]])
	fx.sign_ = all
	fx.sign_run = 1.0


func _waves_go() -> void:
	if _waves.is_empty():
		return
	var tells := false
	for w in _waves:
		var heat: float = float(w["heat"]) * clampf((_clock - float(w["from"]) - 0.04) / maxf(0.05, float(w["lead"])), 0.0, 1.0)
		var c := ArmFx.PINK.lerp(ArmFx.GOLD, clampf((heat - 0.7) / 0.3, 0.0, 1.0) * 0.9)
		var mat: ShaderMaterial = w["n"].material
		mat.set_shader_parameter("hot", Vector3(c.r, c.g, c.b))
		mat.set_shader_parameter("now", fposmod(fx.t, 60.0))
		mat.set_shader_parameter("run_", 1.25 * clampf((_clock - float(w["from"])) / maxf(0.02, float(w["run"])), 0.0, 1.0))
		mat.set_shader_parameter("heat", heat)
		mat.set_shader_parameter("blow", _clock - float(w["base"]))
		if w["tells"]:
			tells = true
			fx.sign_hot = heat
	if tells and fx._sign == null:
		fx.sign_t = _clock - _base
		fx.sign_run = 1.0
	var over: Array = _waves.filter(func(w): return _clock > float(w["ends"]))
	if over.is_empty():
		return
	for w in over:
		w["n"].queue_free()
	_waves = _waves.filter(func(w): return _clock <= float(w["ends"]))
	_tell()


func _no_waves() -> void:
	for w in _waves:
		if is_instance_valid(w["n"]):
			w["n"].queue_free()
	_waves = []


## The stones jump, in a ring that runs out from `p`, `r0` to `r1` tiles.
func _jumps(p: Vector2, r0: float, r1: float) -> void:
	var L: Array = []
	for q in _ring_of(p, r1, 0.0):
		var d := (Vector2(q[0] + 0.5, q[1] + 0.5) / 2.0).distance_to(p)
		if d > r0:
			L.append([q[0], q[1], 0.0, clampf(1.15 - 0.75 * (d - r0) / (r1 - r0), 0.3, 1.1), 0.02 + 0.11 * (d - r0), q[5]])
	_wave(L, _clock, _clock - 1.0, 0.05, 1.0, 0.0, 1.0, false)


# --- 1. THE FLAME ---------------------------------------------------------------------------------------------------------------------------------------------------------------------

var fire_ = null
## (what has left the jaws, the newest first: [when, where, how high, which way]; since when it runs, and when it stopped)
var _jets: Array = []
var _jet_from := 0.0
var _jet_till := INF
var _burnt := false
## (the stream as it lies now, for the checks)
var path_now: Array = []
## (what it left burning on the floor: {p, t, long, i, id})
var _strip: Array = []
var _strip_n := 0
var _strip_at := 0.0
var _scorched := -9.0

func _flame_begins(m) -> void:
	var slow: float = act.get("slow", 0.0)
	act["t0"] = float(K["FLAME"]["goes"]) + slow
	act["t1"] = float(K["FLAME"]["long"]) + slow
	act["first"] = float(K["FIRES"]["long"]) + float(act.get("held", 0.0))
	act["t2"] = float(act["t1"]) + _by(act, EIGHTHS)
	act["long"] = float(act["t2"]) + float(K["OUT"]["long"])
	act["stage"] = -1
	act["S"] = 0
	_burnt = false
	# (every side he may turn to, held ready)
	for i in range(-EIGHTHS, EIGHTHS + 1):
		var f := w8.rotated(i * PI / 4.0)
		if i != 0:
			m.art.want("fireR" if i > 0 else "fireL", m.art.side_of(f.x, f.y)[0])


## (how long till he has drawn it so many eighths round: against his ribs he holds it, the first eighth is the longer by that)
func _by(A: Dictionary, u: float) -> float:
	return float(A["first"]) * minf(u, 1.0) + float(K["FIRES"]["long"]) * maxf(0.0, u - 1.0)


## Which of his lists he is in, and how far: he draws breath; an eighth of a turn, and the next; it is out.
func _stage(m, A: Dictionary, t: float) -> void:
	var slow: float = A.get("slow", 0.0)
	var R: float = K["FIRES"]["long"]
	if t < float(A["t1"]):
		at_ = t if t < 0.5 else (0.5 + 0.28 * pingpong((t - 0.5) / 0.28, 1.0) if t < 0.5 + slow else t - slow)
		return
	var u: float = t - float(A["t1"])
	var first: float = A["first"]
	var i := (0 if u < first else mini(EIGHTHS - 1, 1 + int((u - first) / R))) if t < float(A["t2"]) else 90
	if A["stage"] != i:
		var r: Array = OneArm.move(gait)["root"].back()
		m.world = _held(m, on_floor(float(r[0]), float(r[1])))
		A["stage"] = i
		if i < 90:
			play(m, "fireL" if A["S"] > 0 else "fireR", 0.0, w8.rotated(-float(A["S"]) * PI / 4.0))
		else:
			play(m, "flameout", 0.0, w8)
	at_ = t - float(A["t2"]) if i == 90 else (u * R / first if i == 0 else u - first - (i - 1) * R)


## Which way the skull looks now.
func _aim_of(A: Dictionary) -> Vector2:
	if A["stage"] < 0 or A["stage"] >= 90:
		return w8
	return w8.rotated(float(A["S"]) * PI / 4.0 * (1.0 - clampf(at_ / float(K["FIRES"]["long"]), 0.0, 1.0)))


## Where the skull on his staff is: [over the floor, how high].
func _skull(m) -> Array:
	var L := shown_now(m)
	var q: Array = OneArm.move(L[0])["skull"][str(L[2])][L[1]]
	return [on_floor(float(q[0]), float(q[1])), float(q[2])]


func _draws_fire(m, A: Dictionary, t0: float, t1: float, hero, at: Callable) -> void:
	var T0: float = A["t0"]
	if at.call(0.1):
		snd("draws")
		# (the first of it goes straight at him: that much is seen from the beginning)
		var stop := _bars(m.world + w8 * 0.6, m.world + w8 * (REACH + 1.2))
		_wave(_line_of(m.world + w8 * 0.6, w8, 0.4, REACH + 0.6 if stop == Vector2.INF else stop.distance_to(m.world) - 0.7, 0.55, 0.0, FAST), _clock + T0 - t1, _clock + 0.12, 0.5, T0 - 0.3)
	_breathes(m, smoothstep(0.16, 0.5, t1) * (1.0 - smoothstep(T0 - 0.03, T0 + 0.1, t1)))
	if A["S"] == 0 and t1 >= T0 - AHEAD:
		# (and then after him, whichever way he has gone)
		var o: float = w8.angle_to(hero.world + hv * 0.4 - m.world)
		A["S"] = -1 if o > 0.0 else 1
	if A["S"] != 0 and t1 >= 0.12 and int(A.get("told", 0)) < EIGHTHS and t1 >= T0 - AHEAD + _by(A, int(A.get("told", 0))):
		var i := int(A.get("told", 0))
		A["told"] = i + 1
		_wave(_swept(m, A, i, t1), _clock + T0 - t1, _clock, _by(A, i + 1) - _by(A, i) + 0.1, 0.42, 0.62, 0.72)
	if at.call(T0):
		_jets = []
		_jet_from = _clock
		_jet_till = INF
		_strip_at = -9.0
		great_at = _clock
		snd("flame")
		hero.kick(5.0)
		preload("res://scripts/boss_voices.gd").cry(m, "roar")
		var q := _skull(m)
		fx.burst(q[0], 90.0, 36.0, 0.8, -0.3, _ahead(), 1.0)
	if A.has("held") and at.call(T0 + 0.56):
		# (longer than the sound of it is: another gust as he draws it on)
		_less("flame", -5.0)
	if t1 >= T0 and t1 < float(A["t2"]):
		var q := _skull(m)
		var d := _aim_of(A)
		_jets.push_front([_clock, q[0] + d * 0.3, float(q[1]) - 0.12, d])
		if _jets.size() > 60:
			_jets.resize(60)
	elif t0 < float(A["t2"]) and t1 >= float(A["t2"]):
		_jet_till = _clock
		snd("fire_out")


## The stones it will go over in the `i`th eighth of its turn: [i, j, how soon they stir, how much, when, how many flags]; `when` from the moment it breaks out. Nothing behind a wall, nor behind his ribs.
func _swept(m, A: Dictionary, i: int, _t: float) -> Array:
	var S: float = A["S"]
	var h := hand_at()
	var pivot := Vector2(h.x, h.y)
	if not A.has("from"):
		var q: Array = OneArm.move("flame")["skull"][str(shown_now(m)[2])].back()
		A["from"] = on_floor(float(q[0]), float(q[1]))
		A["pivot"] = pivot
		A["way"] = w8
	var seen_ := {}
	for k in 9:
		var u := (i + k / 8.0)
		var a := -S * u * PI / 4.0
		var from: Vector2 = A["pivot"] + ((A["from"] as Vector2) - (A["pivot"] as Vector2)).rotated(a)
		var d: Vector2 = (A["way"] as Vector2).rotated(a)
		var x := 0.5
		while x < REACH + 0.35:
			var p := from + d * x
			if (roundi(x * 10.0) % 11 < 5 and not m.mgr.sees(from, p)) or _bars(from, p) != Vector2.INF:
				break
			for off in [-0.58, -0.3, 0.0, 0.3, 0.58]:
				var c := Vector2i(((p + d.orthogonal() * float(off)) * 2.0).floor())
				if not seen_.has(c):
					seen_[c] = float(K["FLAME"]["long"]) - float(K["FLAME"]["goes"]) + _by(A, u) + x / FAST
			x += 0.42
	var out: Array = []
	var done: Dictionary = A.get("done", {})
	for c in seen_:
		if done.has(c) or not _stands_there((Vector2(c) + Vector2(0.5, 0.5)) / 2.0) or ArmFx.h1(c.x * 3.7, c.y * 9.1) > 0.99:
			continue
		done[c] = true
		# (as large flags as lie there: two to one where the next is free)
		var z := Vector2i.ONE
		for w in [Vector2i(1, 0), Vector2i(0, 1)]:
			if seen_.has(c + w) and not done.has(c + w) and ArmFx.h1(c.x * 1.3, c.y * 2.7) < 0.75:
				done[c + w] = true
				z += w
				break
		out.append([c.x, c.y, clampf((float(seen_[c]) - _by(A, i)) / (_by(A, i + 1) - _by(A, i)) * 0.8, 0.0, 0.85), 0.85, seen_[c], z])
	A["done"] = done
	return out


## THE SKULL DRAWS BREATH, `k` 0 to 1: all that burns there leans to it, and what is loose on the floor before it is drawn in.
var _motes: Array = []
const WICKS := [Vector2(-5, -12), Vector2(1, -13), Vector2(6, -11)]
func _breathes(m, k: float) -> void:
	var q := _skull(m)
	var to := Iso.to_screen(q[0].x, q[0].y) - Vector2(0.0, float(q[1]) * 39.19)
	if fire_ == null:
		return
	fire_.lean(fx.place, to, k, _clock)
	var shop = m.mgr.stands.get_node_or_null("FleshWorkshop")
	if shop != null and k > 0.05:
		for i in shop._put.size():
			var p: Dictionary = shop._put[i]
			if p["what"] != "candles" or absf(p["scr"].x - to.x) > 760.0:
				continue
			for w in 3:
				var s: Sprite2D = fx.put("wick%d_%d" % [i, w], "wick0" if to.x < p["scr"].x else "wick1", int(_clock * 11.0 + w * 1.7 + i) % 4, p["at"], -(WICKS[w] as Vector2).y, 1.9)
				s.position.x += WICKS[w].x
				s.modulate.a = clampf(k * 1.6, 0.0, 1.0)
	var dt: float = m.get_process_delta_time()
	if k > 0.25:
		# (embers off the floor before it, and sparks off whatever burns there, in streaks)
		for i in 5:
			var a := w8.rotated(randf_range(-1.05, 1.05))
			var p: Vector2 = q[0] + a * randf_range(1.6, 7.5)
			if _stands_there(p):
				_motes.append([Iso.to_screen(p.x, p.y) - Vector2(0.0, randf() * 16.0), 0.0, randf_range(0.3, 0.5), randf()])
		if fx.place != null and not fx.place._flames.is_empty():
			var f: Array = fx.place._flames[randi() % fx.place._flames.size()]
			if (f[0] as Vector2).distance_to(to) < 620.0:
				_motes.append([f[0] - Vector2(0.0, 12.0), 0.0, randf_range(0.35, 0.55), 1.0])
	for e in _motes:
		e[1] += dt
		var u: float = e[1] / e[2]
		if u >= 1.0:
			continue
		var way := func(v: float) -> Vector2: return (e[0] as Vector2).lerp(to, v * v) - Vector2(0.0, 20.0 * sin(PI * v))
		var c := ArmFx.PINK.lerp(ArmFx.GOLD, float(e[3])).lerp(Color.WHITE, 0.45 * u)
		var a: Vector2 = way.call(u)
		fx._lines.append([a.round(), (way.call(maxf(0.0, u - 0.05 - 0.07 * u)) as Vector2).round(), Color(c, 0.55 * minf(1.0, u * 5.0)), 1.0])
		fx._sparks.append([a.round(), 2.0, c, minf(1.0, u * 5.0)])
	_motes = _motes.filter(func(e): return e[1] < e[2])


## Where one of his ribs stands between two places: there; INF: nowhere.
func _bars(a: Vector2, b: Vector2) -> Vector2:
	var out := Vector2.INF
	for j in _jaws:
		if float(j["t"]) < SHUT or float(j["t"]) > float(j["stands"]):
			continue
		for r in [-1.0, 1.0]:
			var q: Vector2 = j["c"] + j["n"] * LINES * float(r)
			var x = Geometry2D.segment_intersects_segment(a, b, q - j["a"] * 2.1, q + j["a"] * 2.1)
			if x != null and (out == Vector2.INF or a.distance_to(x) < a.distance_to(out)):
				out = x
	return out


## THE STREAM, as it runs now: what left the jaws a moment ago is that much farther out, the way it went.
func _fire_goes(m, dt: float, hero) -> void:
	_strip_burns(m, dt, hero)
	if fire_ == null:
		return
	if act == null or act["id"] != "flame":
		fire_.lean(fx.place, Vector2.ZERO, 0.0, _clock)
	path_now = []
	if _jets.is_empty():
		return
	var back: float = maxf(0.0, (_clock - _jet_till) * FAST) if _jet_till < _clock else 0.0
	var front: float = minf(REACH, (_clock - _jet_from) * FAST)
	if back >= REACH - 0.4 or front < 0.3:
		if back > 0.0:
			_jets = []
		fire_.hide()
		return
	var P: Array = []
	var j := 0
	var stop := Vector2.INF
	for i in 25:
		var x := lerpf(back, front, i / 24.0)
		var age := x / FAST + maxf(0.0, _clock - float(_jets[0][0]))
		while j + 2 < _jets.size() and _clock - float(_jets[j + 1][0]) < age:
			j += 1
		var a: Array = _jets[j]
		var b: Array = _jets[mini(j + 1, _jets.size() - 1)]
		var u := clampf((age - (_clock - float(a[0]))) / maxf(0.001, float(a[0]) - float(b[0])), 0.0, 1.0)
		var d: Vector2 = (a[3] as Vector2).lerp(b[3], u).normalized()
		var p: Vector2 = (a[1] as Vector2).lerp(b[1], u) + d * x
		var far := x / REACH
		if front < REACH - 0.1:
			far = maxf(far, 0.98 * pow(x / front, 5.0))
		if i > 0 and x > 0.6:
			stop = _bars(P.back()[0], p)
			if stop == Vector2.INF and i % 3 == 0 and not m.mgr.sees(a[1], p):
				stop = p
			if stop != Vector2.INF:
				p = stop
		P.append([p, lerpf(float(a[2]), float(b[2]), u) * pow(1.0 - clampf(x / 3.2, 0.0, 1.0), 1.5) + 0.24, lerpf(14.0, 45.0, smoothstep(0.0, 3.6, x)), x * 46.0, minf(far, 0.6) if stop != Vector2.INF else far, clampf((_clock - _jet_from) / 0.07, 0.35, 1.0)])
		if stop != Vector2.INF:
			break
	path_now = P
	fire_.show(P, _clock)
	for i in [4, 11, 18]:
		if i < P.size():
			var c := Iso.to_screen(P[i][0].x, P[i][0].y)
			fx.lamp(c, 215.0, 0.62 + 0.1 * sin(_clock * 31.0 + i), Color8(255, 84, 140))
	if stop != Vector2.INF:
		# (it beats against what stands there)
		fx.lamp(Iso.to_screen(stop.x, stop.y), 170.0, 1.2, Color8(255, 170, 110))
		for k in 4:
			var o := Vector2.from_angle(k * 2.1 + floorf(_clock * 11.0) * 1.3) * 0.32
			fx.put("beats%d" % k, ["patch00", "burn0", "patch01", "burn0"][k], int(_clock * 14.0 + k * 3) % 8, stop + o, [0.0, 16.0, 20.0, 40.0][k], 0.5)
		if randf() < 0.5:
			fx.bits(stop, 3, 46.0, 40.0, 0.6)
	# --- whom it finds
	if not _burnt and hero.alive and not (hero.roll != null and hero.roll.active()):
		for i in range(1, P.size()):
			var c := Geometry2D.get_closest_point_to_segment(hero.world, P[i - 1][0], P[i][0])
			if hero.world.distance_to(c) < BROAD:
				var n := log_.size()
				_finds(m, hero, "flame", P[i][0] - P[i - 1][0])
				_burnt = log_.size() > n
				if _burnt:
					_scorched = _clock
					if act != null:
						act["hit"] = true
				break
	# --- what it leaves behind it
	var aim: Vector2 = _jets[0][3]
	if _clock - _strip_at > 0.1 and _jet_till > _clock:
		_strip_at = _clock
		for x in [2.6, 3.9, 5.2, 6.5, 7.6]:
			var i := int((float(x) + randf_range(-0.5, 0.5)) / front * 24.0)
			if i > 1 and i < P.size() and _strip.size() < 64:
				var p: Vector2 = P[i][0] + aim.orthogonal() * randf_range(-0.25, 0.25)
				if _stands_there(p):
					_strip.append({"p": p, "t": -0.04, "long": randf_range(0.75, 1.3), "i": randi() % 3, "id": _strip_n % 96, "ph": randi() % 8})
					_strip_n += 1


func _strip_burns(m, dt: float, hero) -> void:
	if _strip.is_empty():
		return
	var mid := [Vector2.ZERO, Vector2.ZERO, Vector2.ZERO]
	var n := [0, 0, 0]
	for i in _strip.size():
		var q: Dictionary = _strip[i]
		q["t"] = float(q["t"]) + dt
		var t: float = q["t"]
		if t < 0.0 or t > float(q["long"]):
			continue
		var low: int = 2 if t > float(q["long"]) * 0.82 else (1 if t < 0.05 or t > float(q["long"]) * 0.5 else 0)
		fx.put("strip%d" % q["id"], "patch%d%d" % [low, q["i"]], (int(t * 12.0) + int(q["ph"])) % 8, q["p"], 0.0, 0.02)
		var k := mini(2, i * 3 / _strip.size())
		mid[k] += Iso.to_screen(q["p"].x, q["p"].y)
		n[k] += 1
		if t > 0.15 and t < float(q["long"]) * 0.75 and _clock - _scorched > 0.6 and hero.alive and hero.world.distance_to(q["p"]) < 0.5 and not (hero.roll != null and hero.roll.active()):
			_scorched = _clock
			strike(m, hero, "burn", 0.14)
	for k in 3:
		if n[k] > 0:
			fx.lamp(mid[k] / n[k], 200.0, minf(0.6, 0.08 * n[k]), Color8(255, 104, 112))
	_strip = _strip.filter(func(q): return float(q["t"]) <= float(q["long"]))


# --- 2. THE SKULLS OF HIS DEAD ---------------------------------------------------------------------------------------------------------------------------------------------------------

var _heads: Array = []
func _knocks(m, _A: Dictionary, _t0: float, _t1: float, hero, at: Callable) -> void:
	if at.call(float(K["KNOCK"]["hits"]) - 0.16):
		preload("res://scripts/boss_voices.gd").cry(m, "effort")
	if not at.call(K["KNOCK"]["hits"]):
		return
	var s := on_floor(1.0, -1.13)
	snd("knocks")
	hero.kick(4.0)
	fx.press(s, 34.0, 0.7, 1.2)
	fx.burst(s, 78.0, 32.0, 0.8, -0.6)
	_jumps(s, 0.2, 2.6)
	great_at = _clock + HANGS + 2.0 * EACH + 0.2
	# (round him, those behind him first, the one nearest the hero last)
	var to: float = (hero.world - m.world).angle()
	for j in HEADS:
		var a: float = to + float([-2.45, 2.3, -1.3, 1.2, -0.12][j])
		var p: Vector2 = m.world
		for r in [3.05 if j % 2 else 2.6, 2.1, 1.6, 1.1]:
			p = m.world + Vector2.from_angle(a) * float(r)
			if _stands_there(p):
				break
		_heads.append({"j": j, "at": p, "from": p, "z": -0.5, "t": -0.06 * j, "is": "up", "a": a, "go": HANGS + EACH * j, "to": p, "long": 0.6})


## They come up, turn their faces to the hero, and go.
func _heads_go(m, dt: float, hero) -> void:
	if _heads.is_empty():
		return
	for q in _heads:
		var t0: float = q["t"]
		q["t"] = t0 + dt
		var t: float = q["t"]
		if t < 0.0:
			continue
		var j: int = q["j"]
		match str(q["is"]):
			"up":
				if t0 < 0.0:
					fx.press(q["at"], 26.0, 0.8, 1.2)
					fx.bits(q["at"], 6, 30.0, 26.0, 0.2)
					fx.crater(q["at"], 22.0, 2.4, 5.0)
					if j % 2 == 0:
						_less("skulls_up", 0.0 if j == 0 else -3.0)
				var u := minf(1.0, t / 0.36)
				q["z"] = -0.45 + 1.75 * (1.0 - pow(1.0 - u, 2.4)) + 0.05 * sin(_clock * 7.0 + j * 2.0) * u
				q["a"] = rotate_toward(q["a"], (hero.world - (q["at"] as Vector2)).angle(), dt * 8.5 * smoothstep(0.12, 0.4, t))
				if t >= float(q["go"]):
					var to: Vector2 = hero.world + hv * 0.42
					for k in [1.0, 0.6, 0.3, 0.0]:
						to = hero.world + hv * 0.42 * float(k)
						if _stands_there(to):
							break
					q["is"] = "flies"
					q["t"] = 0.0
					q["to"] = to
					q["from"] = q["at"]
					q["z0"] = q["z"]
					q["long"] = clampf(to.distance_to(q["at"]) / FLIES, 0.46, 0.8)
					q["a"] = (to - (q["at"] as Vector2)).angle()
					# (of five that fly one hears three, and all of them burst, the later ones softer)
					if j % 2 == 0:
						snd("skull_flies")
					_wave(_ring_of(to, BURSTS + 0.06, 0.0), _clock + float(q["long"]), _clock, 0.12, float(q["long"]) * 0.8, 0.95, 1.1)
			"flies":
				var u := minf(1.0, t / float(q["long"]))
				q["at"] = (q["from"] as Vector2).lerp(q["to"], u)
				q["z"] = lerpf(float(q["z0"]), 0.25, pow(u, 1.8)) + 0.5 * sin(PI * u) * (1.0 - 0.4 * u)
				if u >= 1.0:
					q["is"] = "bursts"
					q["t"] = 0.0
					_less("skull_bursts", 0.0 if j == 0 else -3.0)
					hero.kick(2.6)
					fx.press(q["at"], 34.0, 0.8, 1.2)
					fx.burst(q["at"], 74.0, 32.0, 0.7, -0.4)
					if hero.alive and hero.world.distance_to(q["at"]) < BURSTS and not (hero.roll != null and hero.roll.active()):
						var n := log_.size()
						strike(m, hero, "skull", 0.36, (hero.world - (q["from"] as Vector2)).normalized() * 0.4)
						if log_.size() > n:
							_note("hit skulls")
			"bursts":
				pass
		var at: Vector2 = q["at"]
		match str(q["is"]):
			"up":
				var s: Sprite2D = fx.put("head%d" % j, "hangs%d" % _nth(q["a"], 16), int(_clock * 9.0 + j * 1.3) % 4, at, float(q["z"]) * 39.19)
				# (out of the floor: what is still in it is not seen)
				var cut := maxf(0.0, (0.55 - float(q["z"])) * 39.19)
				if cut > 0.0:
					s.region_rect.size.y = maxf(1.0, s.region_rect.size.y - cut)
				fx.lamp(Iso.to_screen(at.x, at.y), 105.0, 0.7 * minf(1.0, t * 4.0), Color8(255, 110, 100))
				_under_it(at, 0.44, float(q["z"]))
			"flies":
				fx.put("head%d" % j, "flies%d" % _nth(q["a"], 16), int(t * 15.0) % 6, at, float(q["z"]) * 39.19)
				fx.lamp(Iso.to_screen(at.x, at.y), 120.0, 0.8, Color8(255, 110, 100))
				_under_it(at, 0.44, float(q["z"]))
			"bursts":
				fx.put("head%d" % j, "bursts", int(t / 0.065), at)
				fx.lamp(Iso.to_screen(at.x, at.y), 190.0, 1.5 * exp(-t * 7.0), Color8(255, 140, 100))
	_heads = _heads.filter(func(q): return q["is"] != "bursts" or float(q["t"]) < 0.39)


## Which of its `n` pictures looks that way (they are painted from ahead round to the LEFT: src/art/facings_turn.ts; an angle on the floor runs to the right).
static func _nth(a: float, n: int) -> int:
	return posmod(roundi(-a / TAU * n), n)


## Its shade on the floor under it: the smaller and the softer the higher it is.
func _under_it(p: Vector2, r: float, high: float) -> void:
	var k := clampf(high / 2.2, 0.0, 1.0)
	fx.under.append([p, r * (1.0 - 0.45 * k), 1.0 - 0.6 * k])


## A sound of his, so much softer.
func _less(id: String, db: float) -> void:
	var sfx = m_.mgr.sfx
	var was = sfx.last_player
	snd(id)
	if db != 0.0 and sfx.last_player != null and sfx.last_player != was and sfx.last_player.playing:
		sfx.last_player.volume_db += db


# --- 3. THE RIBS ------------------------------------------------------------------------------------------------------------------------------------------------------------------------

## Each {c (its middle), n (the way across it), a (along it), t (since they broke out), feet: [where, which way it closes, how much later than the first], out, dir (how far who stood close is carried, and which way), stands}.
var _jaws: Array = []
var _jaw := {}
## Where they would break out round one who stands there now, across his way to him: shut, they are a wall between the two. {}: there is no room for them (but `any`).
func _jaw_at(m, hero, any := false) -> Dictionary:
	var to: Vector2 = hero.world - m.world
	var d := to.length()
	var dir: Vector2 = to / d if d > 0.1 else w8
	var out := 0.0
	if d < CARRIED:
		for k in [1.0, 0.8, 0.6, 0.4, 0.2]:
			var e: Vector2 = m.world + dir * lerpf(d, CARRIED, k)
			if m.mgr.clear(e.x, e.y, 0.35):
				out = (CARRIED - d) * float(k)
				break
	var n := Vector2.from_angle(roundf(dir.angle() / (PI / 4.0)) * PI / 4.0)
	var a := n.orthogonal()
	var c: Vector2 = m.world + dir * minf(d + out, 8.5) + (hv * 0.3 if out <= 0.0 else Vector2.ZERO)
	var J := {}
	for step_ in 14:
		var feet: Array = []
		var near := INF
		for r in [-1.0, 1.0]:
			# (four in the line that is nearer to who looks on, so that he who stands in the middle is between two of them; three in the other, between those)
			var four: bool = (n.x + n.y) * float(r) > 0.05 or absf(n.x + n.y) < 0.05 and r > 0.0
			for i in (IN_LINE if four else IN_LINE - 1):
				var x := (i - (IN_LINE - 1) * 0.5 + (0.0 if four else 0.5)) * APART
				var f: Vector2 = c + n * LINES * float(r) + a * x
				near = minf(near, f.distance_to(m.world))
				if _stands_there(f):
					feet.append([f, -n * float(r), 0.03 * absf(x) + 0.02 * randf()])
		J = {"c": c, "n": n, "a": a, "t": 0.0, "feet": feet, "stands": SHUT + STAND, "out": out, "dir": dir}
		if near >= CLEAR:
			break
		c += dir * 0.12
	return J if any or J["feet"].size() >= 5 else {}


func _levers(m, _A: Dictionary, _t0: float, t1: float, hero, at: Callable) -> void:
	var L: Dictionary = K["LEVER"]
	if at.call(L["drives"]):
		var p := on_floor(1.95, -1.03)
		snd("drives")
		hero.kick(5.0)
		fx.press(p, 40.0, 1.0, 1.3)
		fx.burst(p, 70.0, 30.0, 0.7, -0.6)
		fx.bits(p, 10, 44.0, 30.0, 0.2)
		fx.cracks(p, 14.0, 60.0, 5, 1.6)
		# (from here on it is settled where they come: round where he is, or where the stones have carried him that run out from under the staff)
		_jaw = _jaw_at(m, hero, true)
		_jaw["id"] = _strip_n
		_strip_n += 1
		if next_ == ["flame"] and _nearest(_jaw) <= BEYOND:
			next_ = ["slam"]
		if float(_jaw["out"]) > 0.05:
			_jumps(m.world, 0.7, CARRIED + 0.7)
			if hero.alive and not (hero.roll != null and hero.roll.active()):
				var was: float = hero._knock_t
				hero.knock(_jaw["dir"], float(_jaw["out"]) * 0.5)
				if float(hero._knock_t) > was:
					hero._knock_t = 0.24
		var c: Vector2 = _jaw["c"]
		var n: Vector2 = _jaw["n"]
		var a: Vector2 = _jaw["a"]
		var hits: float = float(L["breaks"]) + SHUT
		_wave(_stones(Rect2(c, Vector2.ZERO).grow(3.2), func(p_: Vector2) -> float: return maxf(absf((p_ - c).dot(a)) - float(BITES[0]), absf((p_ - c).dot(n)) - float(BITES[1])), func(p_: Vector2) -> float: return absf((p_ - c).dot(a)) / 2.4, hits), _clock - t1, _clock, 0.4, hits - t1 - 0.15, 0.95, 1.15)
	if at.call(L["breaks"]):
		var p := on_floor(1.95, -1.03)
		fx.crater(p, 30.0, 1.4, 6.0)
		fx.fly(p, 4, 46.0, 34.0, 0.3)
		snd("ribs_break")
		hero.kick(5.0)
		for i in _jaw["feet"].size():
			var f: Vector2 = _jaw["feet"][i][0]
			fx.press(f, 30.0, 1.0, 1.2)
			if i % 2 == 0:
				fx.burst(f, 52.0, 24.0, 0.6, 0.3)
				fx.bits(f, 5, 34.0, 34.0, 0.3)
		_jaws.append(_jaw)


func _jaws_go(m, dt: float, hero) -> void:
	for J in _jaws:
		var t0: float = J["t"]
		J["t"] = t0 + dt
		var t: float = J["t"]
		var S: float = J["stands"]
		if t0 < SHUT and t >= SHUT:
			great_at = _clock
			snd("ribs_shut")
			hero.kick(8.0)
			var o: Vector2 = hero.world - J["c"]
			if absf(o.dot(J["a"])) < float(BITES[0]) and absf(o.dot(J["n"])) < float(BITES[1]):
				_finds(m, hero, "ribs", J["n"] * (1.0 if o.dot(J["n"]) >= 0.0 else -1.0))
			fx.burst(J["c"], 120.0, 50.0, 0.8, -0.4)
			_jumps(J["c"], 1.2, 2.9)
		if t0 < S and t >= S:
			snd("rib_cracks")
		for i in J["feet"].size():
			var f: Array = J["feet"][i]
			var u: float = t - float(f[2])
			if u < 0.0:
				continue
			var k := 0 if u < 0.05 else (1 if u < 0.1 else (2 if u < 0.17 else 3 + int(u * 24.0) % 2))
			if t > SHUT - 0.07:
				k = 5 if t < SHUT - 0.02 else (6 if t < SHUT + 0.12 else 7)
			if t > S:
				# (from the tips down, and gone)
				if t > S + CRUMBLES:
					continue
				k = 8 if t < S + 0.08 else (9 if t < S + 0.17 else 10)
				if t0 < S + 0.17 and t >= S + 0.17:
					fx.bits(f[0], 4, 26.0, 18.0, 0.3)
					if i % 2 == 0:
						fx.burst(f[0], 44.0, 18.0, 0.45, 0.3)
			var dir := _nth((f[1] as Vector2).angle(), 8)
			fx.put("jawsh%d_%d" % [J["id"], i], "jawsh%d" % dir, k, f[0], 0.0, -1.7)
			fx.put("jaw%d_%d" % [J["id"], i], "jaw%d" % dir, k, f[0])
			# (shut, nobody goes through them)
			if t > SHUT and t < S and hero.alive:
				var o: Vector2 = hero.world - f[0]
				if o.length() < 0.45:
					var p: Vector2 = f[0] + (o.normalized() if o.length() > 0.02 else J["n"]) * 0.45
					if m.mgr.clear(p.x, p.y, 0.3):
						hero.world = p
	_jaws = _jaws.filter(func(J): return float(J["t"]) < float(J["stands"]) + CRUMBLES + 0.05)


# --- 4. THE ONE HAND SLAMS -----------------------------------------------------------------------------------------------------------------------------------------------------------------

func _slams(m, A: Dictionary, t0: float, t1: float, hero, at: Callable) -> void:
	var hit: float = K["SLAM"]["hit"]
	_split_runs(m, A, maxf(0.0, t1 - t0), hero)
	if t1 < 0.3:
		_rakes(m, t1 > 0.1)
	if at.call(0.3):
		var h := hand_at()
		fx.bits(Vector2(h.x, h.y), 10, 46.0, 30.0, -0.3)
		snd("arm_goes")
	if at.call(0.46):
		# (it opens in the air over him: from here on it is settled where it comes down)
		var M := OneArm.move("slam")
		var h: Array = M["hand"][_picture(M, hit + 0.001)]
		var to := seen(hero.world + hv * 0.35)
		var by: Vector2 = w8 * clampf(to.x - float(h[0]) - 0.1, -1.0, 2.4) + left(w8) * clampf(to.y - float(h[1]), -0.9, 0.9)
		var r: Array = M["root"].back()
		for k in [1.0, 0.75, 0.5, 0.25, 0.0]:
			var e: Vector2 = on_floor(float(r[0]), float(r[1])) + by * float(k)
			if m.mgr.clear(e.x, e.y, 0.5) or k == 0.0:
				by *= float(k)
				break
		A["by"] = by
		A["org"] = org
		_path = _struck_by("slam")
		_wave(_sign_of(_path), _clock - t1, _clock, 0.4, hit - t1 - 0.08, 1.0, 1.25)
		if to.x > float(h[0]) + 3.0:
			# (one who is too far off for his hand: the floor splits from under it to where he is going, as it did under his two hands; and here it stirs along all that line before he strikes)
			var p: Vector2 = _path[0][3]
			var f: Vector2 = (hero.world + hv * 0.5 - p).normalized()
			A["line"] = [p, f]
			_wave(_line_of(p, f, 1.4, CRACK + 0.4, 0.6, 0.0, CRACK_PACE), _clock + hit - t1, _clock + 0.12, 0.4, hit - t1 - 0.16, 1.0, 1.3)
	if at.call(float(K["SLAM"]["goes"]) - 0.14):
		preload("res://scripts/boss_voices.gd").cry(m, "effort")
	if at.call(hit):
		var P: Array = _path[0]
		var p: Vector2 = P[3] + (P[2] - P[3]) * 0.2
		great_at = _clock
		snd("slams")
		hero.kick(9.0)
		fx.crater(p, 62.0, float(K["SLAM"]["lies"]) - hit + 0.9)
		fx.burst(p, 184.0, 82.0, 1.5, _behind(m, p) - 0.3, _ahead(), 1.7)
		fx.bits(p, 22, 104.0, 58.0, _behind(m, p))
		var o := Iso.to_screen(w8.x, w8.y)
		fx.fly(p, 9, 104.0, 46.0, _behind(m, p), atan2(o.y * 2.0, o.x), 1.9)
		_jumps(p, 1.5, 3.4)
		if A.has("line"):
			A["run"] = {"from": A["line"][0], "f": A["line"][1], "x": 0.6}
			_note("crack")
			snd("flags")
		if _under(hero.world, P, true) < 0.12:
			A["hit"] = true
			_finds(m, hero, "slam", hero.world - p if hero.world.distance_to(p) > 0.1 else w8)
	if A.has("run") and float(A["run"]["x"]) < CRACK - 0.01 and int(float(A["run"]["x"]) / 0.9) != int((float(A["run"]["x"]) - CRACK_PACE * (t1 - t0)) / 0.9):
		# (what it throws up as it runs)
		var q: Vector2 = A["run"]["from"] + A["run"]["f"] * float(A["run"]["x"])
		if _stands_there(q):
			fx.bits(q, 5, 40.0, 40.0, 0.2)
			fx.fly(q, 1, 26.0, 40.0, 0.3)
	if at.call(1.24):
		fx.burst(m.world, 60.0, 24.0, 0.5, -1.2)
	if at.call(2.44):
		_feet_land(m)


# --- THE SECOND ARM CUT OFF -------------------------------------------------------------------------------------------------------------------------------------------------------

func _cut_off(m, _A: Dictionary, _t0: float, t1: float, hero, at: Callable) -> void:
	var C: Dictionary = K["CUT"]
	# (where it sat on him)
	var sh := on_floor(-0.1, -0.9)
	if at.call(0.0):
		snd("cut_off")
		hero.kick(7.0)
		if m.mgr.fx != null and m.mgr.fx.has_method("hold_for"):
			m.mgr.fx.hold_for(0.13)
		preload("res://scripts/boss_voices.gd").cry(m, "hurt")
	if at.call(0.05):
		_threads(sh, 62.0, 14)
	if at.call(C["off"]):
		off_arm = {"at": org, "t": 0.0, "landed": false, "grabbed": false}
		_threads(sh, 56.0, 8, false)
	if at.call(C["caught"]):
		_hand_lands(m, 1.35, false)
		var h := hand_at()
		fx.cracks(Vector2(h.x, h.y), 24.0, 70.0, 5, 1.6)
		hero.kick(4.0)
		# (small: between the blade and the arm that falls)
		snd("plant")
	if at.call(0.46):
		_feet_land(m)
	if at.call(1.02 + float(C["off"])):
		_hand_lands(m, 0.6)
	if at.call(float(C["leaps"]) - 0.32):
		snd("draws")
	if at.call(C["leaps"]):
		leapt_up = 0.0
		phase = 3
		in_act = 0.0
		thrown = false
		blows = 0
		row = 0
		since = 0
		stung = 0
		far_for = 0.0
		great = {"rib": 2.0, "takes": 999.0, "body": 999.0, "throw": 0.0, "ring": 999.0, "shakes": 999.0}
		snd("flame_up")
		hero.kick(3.0)
		preload("res://scripts/boss_voices.gd").cry(m, "roar")


## Thread and scraps of flesh that fly where a seam of his bursts, `high` dots over the floor.
func _threads(p: Vector2, high: float, n: int, lumps := true) -> void:
	fx.bits(p, n, 40.0, high, 0.4)
	if lumps:
		fx.marks.append({"k": "lumps", "a": p, "t": 0.0, "dur": 0.5, "s": randf() * 9.0})


## It goes over beside him; it lands; the hand grabs; bones and rope.
func _arm_lies(dt: float, hero) -> void:
	if off_arm.is_empty():
		return
	off_arm["t"] = float(off_arm["t"]) + dt
	var t: float = float(off_arm["t"]) / HEAVY
	var i := 0
	while i + 1 < OFFARM.size() and t >= float(OFFARM[i + 1]):
		i += 1
	var f := Vector2(1, 1).normalized()
	var c: Vector2 = off_arm["at"]
	# (its middle, and its hand)
	var mid: Vector2 = c + f * 0.8 - left(f) * 2.5
	var hand: Vector2 = c + f * 2.4 - left(f) * 3.9
	var gone_ := clampf((LEFT + 0.6 - float(off_arm["t"])) / 0.6, 0.0, 1.0)
	fx.put("offarm", "offarm", i, c, 0.0, 1.0 if t < 0.28 else 0.35, Color(1, 1, 1, gone_))
	if not off_arm["landed"] and t >= 0.28:
		off_arm["landed"] = true
		snd("arm_lands")
		hero.kick(7.0)
		for k in 3:
			var p: Vector2 = (c - left(f) * 1.6).lerp(hand, k / 2.0)
			fx.press(p, 56.0, 0.9, 1.3)
			fx.burst(p, 110.0, 46.0, 0.9, -0.8 + 0.4 * k, INF, PI, 0.55)
		fx.bits(mid, 18, 90.0, 40.0, -0.3)
		fx.cracks(mid, 30.0, 96.0, 7, 2.4)
	if not off_arm["grabbed"] and t >= 0.56:
		off_arm["grabbed"] = true
		snd("grabs")
		fx.bits(hand, 8, 34.0, 20.0, 0.3)
		fx.press(hand, 34.0, 0.5, 0.8)
	if off_arm["t"] > LEFT + 0.6:
		off_arm = {}


# --- seen ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------

func shown_now(m) -> Array:
	# (seen from in front only: laid as one side's)
	if m._list in ["cut", "ends"] and gait == m._list:
		return [m._list, pic, 0, w8]
	return super(m)


func _draw_things(m, hero) -> void:
	flare = 0.0 if leapt_up < 0.0 else 1.0 + 1.4 * exp(-leapt_up * 3.2)
	super(m, hero)
	_arm_lies(m.get_process_delta_time(), hero)
	if leapt_up >= 0.0:
		leapt_up += m.get_process_delta_time()
		_burns(m)


## THE FIRE OF HIS SKULL, twice what it was: behind the skull and up, blown over as it goes.
var _skull_was := Vector2.INF
var _blown := 0.0
func _burns(m) -> void:
	var L := shown_now(m)
	var M := OneArm.move(L[0])
	if M.is_empty() or not M.has("skull") or m.art.name != OneArm.DRAWN:
		return
	var q: Array = M["skull"][str(L[2])][L[1]]
	var f: Vector2 = L[3]
	# (drawn in with the breath; and thrown out of the jaws it does not stand on the crown)
	if float(q[3]) < 0.85 and L[0] in ["flame", "flameout"] or L[0] in ["fireL", "fireR"]:
		return
	var p: Vector2 = on_floor(float(q[0]), float(q[1])) if gait == L[0] else m.world + f * float(q[0]) + left(f) * float(q[1])
	fire_at(p, float(q[2]), m.world, m.get_process_delta_time(), leapt_up < 0.35)


## At `p` on the floor and `z` tiles over it, for one who stands at `of`.
func fire_at(p: Vector2, z: float, of: Vector2, dt: float, big := false) -> void:
	var s := Iso.to_screen(p.x, p.y) - Vector2(0.0, z * 39.19)
	if _skull_was != Vector2.INF and dt > 0.0:
		_blown = lerpf(_blown, clampf((s.x - _skull_was.x) / dt, -900.0, 900.0), clampf(dt * 14.0, 0.0, 1.0))
	_skull_was = s
	var film := "flamebig" if big else ("flame0" if _blown > 110.0 else ("flame2" if _blown < -110.0 else "flame1"))
	fx.put("fire", film, int(fposmod(_clock * 12.0, 8.0)), p, z * 39.19 + 13.0, of.x + of.y - p.x - p.y - 0.03)


# --- how much of a blow reaches him -------------------------------------------------------------------------------------------------------------------------------------------------

## (in his last act; flat behind his own hand after a throw; caught on his knee after a swing; while his arm comes off, nothing)
const COMES := {"goes": 0.125, "flat": 0.29, "caught": 0.185}

func _through(m, dmg: float, over_time: bool) -> float:
	var id: String = "" if act == null else act["id"]
	if id == "cut":
		return 0.0
	if phase < 3:
		return super(m, dmg, over_time)
	var t: float = 0.0 if act == null else float(act["t"])
	if not over_time and _clock - chopped_at > 0.3:
		chopped_at = _clock
		stung += 1
	# (one who keeps off has less time to strike at him: more of it comes through)
	dmg *= _worn * (1.25 if hero_ != null and hero_.world.distance_to(m.world) > 4.8 else 1.0)
	if id == "throw" and t > float(K["THROW"]["falls"]) and t < float(K["THROW"]["lies"]) + 0.4:
		return dmg * COMES["flat"]
	if id == "slam" and t > float(K["SLAM"]["hit"]) + 0.06 and t < float(K["SLAM"]["lies"]) + 0.3:
		return dmg * COMES["flat"]
	if id == "swing" and t > float(K["SWING"]["caught"]) - 0.1 and t < float(K["SWING"]["up"]) + 0.2 or id == "rib" and t > 1.2 and t < 1.7:
		return dmg * COMES["caught"]
	return dmg * COMES["goes"]


# --- his end ------------------------------------------------------------------------------------------------------------------------------------------------------------------------

func died(m) -> void:
	if phase < 3:
		super(m)
		return
	_note("dead")
	act = null
	under = false
	m.modulate.a = 1.0
	_coming.clear()
	fall_with(m)
	Things.away(hand_)
	hand_ = null
	for b in bodies:
		Things.away(b["s"])
	bodies = []
	_drop_ribs()
	_end_cords()
	ring = {}
	fallen = []
	fx.sign_off()
	fx.ahead.visible = false
	_no_waves()
	_heads = []
	_jaws = []
	_strip = []
	_jets = []
	if fire_ != null:
		fire_.lean(fx.place, Vector2.ZERO, 0.0, _clock)
		fire_.away()
	soften(m.mgr.sfx, STEAD_END)
	var spot: Vector2 = m.world
	var loot = m.mgr.loot
	m.get_tree().create_timer(END_SECS).timeout.connect(func() -> void:
		if loot != null and is_instance_valid(loot):
			loot.meldstone_rises(spot))
	var end = preload("res://scripts/flesh_onearm_end.gd").new()
	end.begin(self, m)
	m.mgr.perils.add_child(end)
