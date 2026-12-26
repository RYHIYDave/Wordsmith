## THE ROLL IS FREE (roll.gd FREE; the brief docs/audit/2026-12-26/briefs/the_roll.md; `--freeroll=0/1`, else as SWIPE_HOLD_ALL is). His words, 26 Dec 2026: “Roll has no
## cooldown so most of this doesn’t work”; “Roll is pretty short and I don’t want rolling to be faster than. Running.  Talents can change roll into something else I.e. rocket
## jump for the tinkerer or shadow step for the warlock but it’s always roll to start with”.
##   THE PLAIN ROLL: no wait, no charge, no ring. He goes SHARE of what he would have run in the whole time from roll to roll (his own pace, walk_pace, whatever quickens or
##     slows him), in PLAIN["secs"], quick at first and slowing; then he gets up, PLAIN["up"], and only after that runs or strikes. So whoever rolls without end, or rolls and
##     runs on, is never further on than whoever only runs. Untouchable for the first PLAIN["safe"].
##   A SWIPE MADE WHILE HE ROLLS is kept, however early, and made the moment he is up (the time left of that frame goes to the next roll, so that the frames a second change
##     nothing); one made while something else holds him is kept WANT.
##   ROLL THROUGH A HIT: a blow that finds him while the roll keeps him safe (hero.gd rolled_through) counts as one dodged, once for each who strikes, once a roll.
##   THE BIGGER MOVES (WAITS): what a talent turns the roll into has a wait of its own, `waits`; WHILE IT IS NOT BACK A SWIPE IS THE PLAIN ROLL.
extends "res://scripts/roll.gd"

const PLAIN := {"secs": 0.38, "up": 0.16, "safe": 0.24, "share": 0.95}
const WANT := 0.25
## (the bigger moves' waits, seconds: his words on the cards)
const WAITS := {"rollthrust": 4.0, "rolltumble": 4.0, "rollblink": 5.0, "rollbomb": 5.0, "rollshadow": 4.0, "asthrough": 4.0, "cnkick": 5.0, "clpush": 4.0}

## (each bigger move's wait: {id: [left, whole]})
var waits := {}
## (for the checks: how many hits he has rolled through)
var through := 0


# --- the waits ---

func ready_(id: String) -> bool:
	return not waits.has(id)


func wait(id: String, secs := -1.0) -> void:
	var s: float = secs if secs >= 0.0 else float(WAITS.get(id, 0.0))
	if s > 0.0:
		waits[id] = [s, s]


func sooner(id: String, secs: float) -> void:
	if waits.has(id):
		waits[id][0] = float(waits[id][0]) - secs
		if float(waits[id][0]) <= 0.0:
			waits.erase(id)


## The bigger move his swipe is now; "" the plain roll.
func turned() -> String:
	var k := super()
	return k if ready_(k) else ""


## (the HUD: he is never without his roll)
func readiness() -> float:
	return 1.0


## Each bigger move on its way back, 0 to 1: a thin ring under his feet for each.
func ring_now() -> Array:
	var out: Array = []
	for id in waits:
		out.append(1.0 - float(waits[id][0]) / maxf(0.01, float(waits[id][1])))
	return out


# --- the roll ---

## (rolling; in it at all, the getting up with it)
func active() -> bool:
	return not mv.is_empty() and float(mv["t"]) < float(mv["dur"])


func busy() -> bool:
	return not mv.is_empty()


func showing() -> bool:
	return busy()


func stop() -> void:
	super()
	waits = {}


## How far a plain roll goes: SHARE of what he would have run in its whole time. (Rooted he does not run at all; his roll takes him out of it, as ever.)
func plain_far() -> float:
	var root: float = h.root_t
	h.root_t = 0.0
	var pace: float = h.walk_pace()
	h.root_t = root
	return pace * (float(PLAIN["secs"]) + float(PLAIN["up"])) * float(PLAIN["share"])


func step(dt: float, way: Vector2, hooked: bool) -> bool:
	var pace: float = h.cd_pace()
	for id in waits.keys():
		sooner(id, dt * pace)
	_age(dt)
	if h.auto_roll != Vector2.INF:
		# (the way swiped, from where he was as he swiped)
		want = {"way": h.auto_roll - h.world, "t": WANT}
		h.auto_roll = Vector2.INF
	var over := 0.0
	if busy():
		over = _go(dt)
		if busy():
			return true
	if want.is_empty():
		return false
	if over <= 0.0:
		want["t"] = float(want["t"]) - dt
		if float(want["t"]) < 0.0:
			want = {}
			return false
	if not h.alive or h.scene_pace > 0.0 or hooked or not _can():
		return false
	var w: Vector2 = want["way"]
	want = {}
	_begin(h.world + w, way)
	if busy() and over > 0.0:
		_go(over)
	return busy()


func _can() -> bool:
	if h._riding:
		return false
	return not h.kit.roll_busy() if h.kit != null else h._act != "lunge"


func _begin(at: Vector2, way: Vector2) -> void:
	var kind := turned()
	var dir: Vector2 = at - h.world
	if dir.length() < 0.05:
		dir = way if way != Vector2.ZERO else h.face
	dir = dir.normalized()
	_break_off()
	h._turn(dir)
	var T: Dictionary = TURNED.get(kind, {})
	var from: Vector2 = h.world
	wait(kind)
	rolls += 1
	last_kind = kind
	last_from = from
	var to := _end_of(from, dir, float(T.get("range", plain_far())))
	last_to = to
	mv = {"kind": kind, "from": from, "to": to, "t": 0.0, "dur": float(T.get("secs", PLAIN["secs"])), "up": float(PLAIN["up"]), "safe": float(T.get("safe", PLAIN["safe"])),
		"dir": dir, "hit": [], "struck": false, "past": {}, "landed": false}
	BigTalents.rolled(self, from, dir)
	_ghost_in = 0.0
	h._tell({"t": "roll", "x": from.x, "y": from.y, "dx": dir.x, "dy": dir.y, "kind": kind})
	_sounds_and_leaves(kind, from, to, T)
	if h.kit != null and h.kit.has_method("roll_begins"):
		h.kit.roll_begins(mv)
		last_to = mv["to"]
	_safe()
	_dust(from)


## A step of it; what is left of `dt` once he is up and it is over.
func _go(dt: float) -> float:
	mv["t"] = float(mv["t"]) + dt
	var whole: float = float(mv["dur"]) + float(mv["up"])
	if not mv["landed"]:
		_advance(0.0)
		if mv.is_empty():
			return 0.0
	if float(mv["t"]) < whole:
		return 0.0
	var over: float = float(mv["t"]) - whole
	var done := mv
	mv = {}
	if h.Painted.ON:
		h.painted.rolled()
	if h.kit != null:
		h.kit._anim_t = 0.0
		if h.kit.has_method("roll_ends"):
			h.kit.rolled()
			h.kit.roll_ends(done)
	came_out(done)
	return over


## He is on his feet again; what comes with it comes at once.
func _land() -> void:
	if mv.is_empty() or mv["landed"]:
		return
	mv["landed"] = true
	BigTalents.came_up(self, mv["from"], h.world)
	_dust(h.world)


## Up, and free to run and strike.
func came_out(done: Dictionary) -> void:
	if str(done["kind"]) == "rolltumble":
		_tumble_shot()


# --- ROLL THROUGH A HIT ---

## Whether the roll going on has just kept `who`'s blow off him, and it is the first of theirs in this roll.
func saves(who) -> bool:
	if not busy() or float(mv["t"]) >= float(mv["safe"]) or not h.move_safe():
		return false
	var key = who.get_instance_id() if who is Object else who
	if (mv["past"] as Dictionary).has(key):
		return false
	mv["past"][key] = true
	through += 1
	return true


# --- its look ---

func look(side: int) -> Array:
	if not busy():
		return []
	var kind: String = mv["kind"]
	var t: float = mv["t"]
	var whole: float = float(mv["dur"]) + float(mv["up"])
	if kind in ["rollblink", "rollthrust"] and active():
		return super(side)
	var k := clampf(t / whole, 0.0, 0.9999)
	var own := own_list()
	var p = painted()
	if p != null:
		return [own, int(k * p.count(h._side, own)), 1.0, 1.0, 1.0, true]
	if own >= 0:
		return [own, int(k * h._town_moves(side, own).count(side, own)), 1.0, 1.0, 1.0]
	if h.cls == "ranger" and h.art.count(side, 40) > 0:
		return [40, int(k * h.art.count(side, 40)), 1.0, 1.0, 1.0]
	# (no roll of his own: his run played low, and up out of it)
	var nw: int = maxi(1, h.art.count(side, 2))
	var sq := sin(minf(1.0, t / float(mv["dur"])) * PI)
	return [2, int(t * 30.0 * (2.5 if active() else 1.0)) % nw, 1.0 + 0.08 * sq, 1.0 - 0.16 * sq, 1.0]
