## THE FLESHMANCER'S LAST ACT WITH ONE GREAT ARM (flesh_onearm.gd ONE_ARM, off): THE STAFF. A third of his life is left, and THE HERO CUTS HIS SECOND ARM OFF: one blow, it comes away at its stitches and
## falls beside him with all its weight; the hand grabs at the stones, once; then it is only bones and rope again. He pitches over, catches himself on his own great arm, and holds up the staff: the fire of
## its skull leaps to twice its size, and stays so. One arm less; but now he does magic.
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
const HIS := ["cut"]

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
		return ["idle", "off", "walk", "halt", "swing", "throw", "rib"] + (["ends"] if m_ != null and is_instance_valid(m_) and m_.life < m_.max_life * 0.12 else [])
	return super() + (["cut"] if phase == 2 and m_ != null and is_instance_valid(m_) and m_.life < m_.max_life * 0.42 else [])


func _turns(m) -> void:
	if phase == 2:
		if m.life <= m.max_life * LAST_THIRD:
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
	act = {"id": id, "i": -1, "t": 0.0, "long": float(OneArm.move(id)["long"]), "list": id}
	act.merge(more)
	m.state = "act"
	m.mgr.used[id] = m.mgr.used.get(id, 0) + 1
	_note(id)
	fx.sign_off()
	# (seen from in front, as when he put it on)
	play(m, id, 0.0, Vector2(1, 1) if id == "cut" else w8)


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
	if act == null or not act["id"] in HIS:
		# (what he has from his first act he does as he did it, and quicker)
		var was := phase
		if was >= 3:
			phase = 1
		super(m, dt * (QUICK if was >= 3 else 1.0), hero)
		if was >= 3 and phase == 1:
			phase = was
		return
	var A: Dictionary = act
	var t0: float = A["t"]
	A["t"] = t0 + dt * float(m.rage())
	var t1: float = A["t"]
	at_ = minf(t1, A["long"])
	var at := func(T: float) -> bool: return t0 < T and t1 >= T or T <= 0.0 and t0 <= 0.0
	_shows(m)
	call("_" + {"cut": "cut_off"}[A["id"]], m, A, t0, t1, hero, at)
	if act != null and is_same(act, A) and t1 >= float(A["long"]):
		at_ = t1
		act = null
		m.state = "chase"
		m._cd = 0.2
		_after(m, hero)


## In his last act he goes about as in his first.
func _below(m, dt: float, hero) -> void:
	phase = 1
	_about(m, dt * QUICK, hero)
	if phase == 1:
		phase = 3


## (nothing of the hall he had before he was drawn with one arm: no heart, no ribs out of the walls)
func _hall(_m, _dt: float, _hero) -> void:
	pass


func _keeps_in(m, hero) -> void:
	var was := phase
	if was >= 3:
		phase = 1
	super(m, hero)
	phase = was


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
		_threads(sh, 62.0, 12)
	if at.call(C["off"]):
		off_arm = {"at": org, "t": 0.0, "landed": false, "grabbed": false}
		_threads(sh, 56.0, 8)
	if at.call(C["caught"]):
		_hand_lands(m, 1.35, false)
		var h := hand_at()
		fx.cracks(Vector2(h.x, h.y), 24.0, 70.0, 5, 1.6)
		hero.kick(4.0)
		snd("slap")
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
func _threads(p: Vector2, high: float, n: int) -> void:
	fx.bits(p, n, 40.0, high, 0.4)
	for i in 3:
		fx.marks.append({"k": "lumps", "a": p + Vector2.from_angle(i * 2.1) * 0.35, "t": 0.0, "dur": 0.55, "s": randf() * 9.0})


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
const COMES := {"goes": 0.175, "flat": 0.38, "caught": 0.25}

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
	if id == "throw" and t > float(K["THROW"]["falls"]) and t < float(K["THROW"]["lies"]) + 0.4:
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
	soften(m.mgr.sfx, STEAD_END)
	var spot: Vector2 = m.world
	var loot = m.mgr.loot
	m.get_tree().create_timer(END_SECS).timeout.connect(func() -> void:
		if loot != null and is_instance_valid(loot):
			loot.meldstone_rises(spot))
	var end = preload("res://scripts/flesh_onearm_end.gd").new()
	end.begin(self, m)
	m.mgr.perils.add_child(end)
