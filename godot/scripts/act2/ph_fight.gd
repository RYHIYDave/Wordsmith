## THE PHYSICIAN'S NEW FIGHT, HIS RULES (physician_fight.gd PHYSICIAN_FIGHT, off; drawn first: docs/audit/2026-12-23/physician-fight/fight_drawn.png).
##   1 THE RAP, about half of all he does: tap, tap, and his whole length down, 0.87 s from the first tap. It lands far out before him, as a heron strikes:
##     whoever is close in under his beak it goes over.
##   2 THE LENS: "Say ah." its light turns slowly after the hero, 2.2 s; whoever it finds is a skeleton in it, and his NEXT blow lands double. It shows
##     who of the three in their beds is alive: his straps cut in time, he runs, and comes back at the end; else he gets up, and is the Physician's.
##   3 THE NEEDLE IS FOR HIMSELF: the glass fills, 1.2 s, in the colour of what he will be. RED: an arm like a cask, the boards break and stay broken (a hole
##     slows, it never holds). GREEN: on all fours, dart after dart at the heels; the needle left in the boards, he comes back for it. A blow on his
##     hand (from before him: he hides it with his back) while it fills, and he has taken the BLUE: asleep on one leg.
##   HALF HIS LIFE: the ward's lights out; the lamp over his table is left, and it swings (ph_hall.gd).
##   4 LEECHES: five out of a jar; each drinks a little of the hero's life and crawls home with it: trodden on, he has it back; home, it heals him.
##   5 THE BED ON WHEELS: heard first; then straight down the ward behind it. Caught, the hero lies in it and is wheeled to the lamp: a swipe rolls him
##     off; else he is operated on. Off in time, the Physician works on over an empty bed, his back open.
##   6 HIS END: he hauls off for the last one and it does not come down: those cut loose are holding it. They put him to bed. There is nobody under the sheet.
## No great move of his twice within 14 s (the lens 15). Every reach is told from the way he truly faces (he is painted from all eight sides).
extends "res://scripts/act1/act1.gd"

const Fight := preload("res://scripts/physician_fight.gd")
const Old := preload("res://scripts/act2/physician.gd")
const Hall := preload("res://scripts/act2/ph_hall.gd")
const BF := preload("res://scripts/baked_figure.gd")
## (his lines said by his own moves, not by the bosses' calls: act1.gd start_act)
const CALLS := {}

## (his life, times the floor's: a fight of 70 to 110 s)
const LIFE := 3.8
## (`dose`: what the needle has made of him; tiles a second: a heron's walk; quicker with the arm; on all fours)
const PACE := {"": 1.7, "red": 2.5, "green": 6.4}
const GAIT := {"pace": 1.45 / 1.5, "cycle": 1.0 / 12.0, "setOff": 0.0, "halt": 0.0, "stopAt": 1.7, "slack": 0.35, "trueBack": true}
const RAP := {"taps": [0.13, 0.31], "aim": [0.82, 0.96], "hit": 1.0, "long": 1.6, "over": 0.9, "to": 2.8, "half": 0.92, "at": 1.95, "r": 1.1}
const CLUB := {"hit": 0.75, "long": 1.35, "aim": 0.5, "at": 1.35, "r": 1.55}
const LENS := {"up": 0.45, "look": 2.2, "long": 22.0 / 12.0 + 1.2, "half": 0.24, "reach": 15.0, "turn": 0.85, "find": 0.16, "double": 9.0, "wake": 7.0}
const NEEDLE := {"from": 0.35, "to": 1.55, "in": 1.62, "long": 2.1, "near": 2.6, "far": 8.0}
const MODE_FOR := {"red": 8.0, "green": 7.0, "blue": 3.0}
const DART := {"crouch": 0.62, "past": 2.4, "r": 0.72, "rest": 0.52, "dmg": 0.42}
const FLING := {"hit": 0.66, "long": 1.2, "n": 5}
const BED := {"off": 1.44, "clear": 2.35, "fetch": 0.9, "aim": 0.8, "run": 8.6, "far": 12.0, "half": 0.72, "carry": 1.6, "hold": 0.3, "op_from": 0.5, "op_hit": 1.4, "work": 1.6, "round": 0.6, "open": 2.5, "miss": 0.9}
const LEECH := {"share": 0.04, "heals": 0.02, "most": 0.08}
const GREAT := 14.0
## (further off than this the hero is one who keeps his distance: green is what he takes then, for he must run; and the jar comes out)
const FAR_OFF := 4.5
const FOE := Color("#ff8a3a")

const ACTS := [
	{"id": "physician:rap", "clip": "rap", "long": 1.6, "hit": 1.0, "dmg": 0.44, "cooldown": 0.0, "first": 0.0, "after": 0.22, "near": 0.0, "far": 2.5},
	{"id": "physician:club", "clip": "clubhit", "long": 1.35, "hit": 0.75, "dmg": 0.78, "cooldown": 0.0, "first": 0.0, "after": 0.2, "near": 0.0, "far": 2.6, "forced": true},
	{"id": "physician:needle", "clip": "needle", "long": 2.1, "hit": 1.62, "dmg": 0.0, "cooldown": 14.0, "first": 7.0, "after": 0.05, "near": 0.0, "far": 14.0, "great": true},
	{"id": "physician:lens", "clip": "lens", "long": 22.0 / 12.0 + 1.2, "hit": 0.45, "dmg": 0.0, "cooldown": 15.0, "first": 3.0, "after": 0.25, "near": 0.0, "far": 14.0, "great": true,
		"loop": {"at": 0.5, "span": 1.0, "extra": 1.2}},
	{"id": "physician:leeches", "clip": "fling", "long": 1.2, "hit": 0.66, "dmg": 0.0, "cooldown": 16.0, "first": 4.0, "after": 0.25, "near": 0.0, "far": 10.0, "great": true},
	{"id": "physician:bed", "clip": "push", "long": 1.0e9, "hit": 1.0e9, "dmg": 1.8, "cooldown": 16.0, "first": 0.5, "after": 0.3, "near": 0.0, "far": 14.0, "great": true},
]
const I_CLUB := 1

var me = null
## "", "red", "green", "blue": what the needle made of him, and how long he has been it.
var dose := ""
var dose_t := 0.0
var half := false
var hall = null
var home := Vector2.INF
var last_colour := ""
## (what is in the glass, for his list of colours)
var juice := ""
## (raps since the last great move, seconds since it ended)
var _raps := 0
var _since := 3.0
var _double := 0.0
var _freed := 0
var _healed := 0.0
var _dart := {}
var _still := 0.0
## (how long he has gone after the hero with the red arm and not come near)
var _reaches := 0.0
## For the checks: every move, how often he made it and how often it hit.
var tally := {}


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(m) -> void:
	me = m
	home = m.world
	m.max_life = maxf(1.0, roundf(m.max_life * LIFE))
	m.life = maxf(1.0, roundf(m.life * LIFE))
	m.look = preload("res://scripts/physician_fight.gd").BIG
	load("res://scripts/boss_cines/physician.gd").make_ready(m)


func _hall(m):
	if hall == null and m.is_inside_tree() and m.mgr != null and m.mgr.stands != null and m.mgr.hero != null:
		hall = Hall.new()
		hall.begin(m, self, home)
	return hall if hall != null and is_instance_valid(hall) else null


func _count(id: String, hit := false) -> void:
	if not tally.has(id):
		tally[id] = [0, 0]
	tally[id][1 if hit else 0] += 1


## A blow of his that lands: double, if his lens has found the hero (no blow of his over 29% of a whole life: anew.gd MOST).
func _strike(m, hero, id: String, mult: float) -> void:
	if not open_to(hero):
		return
	var k := mult
	if _double > 0.0:
		k *= 2.0
		_double = 0.0
	m.fear_move = id
	var was: float = hero.life + hero.barrier
	blow(m, hero, k, false)
	m.fear_move = ""
	if hero.life + hero.barrier < was - 0.5:
		_count(id, true)
		if id == "rap":
			preload("res://scripts/boss_voices.gd").cry(m, "laugh")


# --- every step of his ---

func tick(m, dt: float, dist: float, hero) -> bool:
	_hall(m)
	_since += dt
	_double = maxf(0.0, _double - dt)
	m.speed = float(PACE.get(dose, 1.7))
	if not half and m.life <= m.max_life * 0.5 and act == null and dose != "green":
		half = true
		if hall != null:
			hall.darken()
	if dose == "":
		return false
	dose_t += dt
	# (on all fours, and asleep, the time till his next great moves goes on as ever: he is not to stand there afterwards with none)
	if dose in ["green", "blue"]:
		for k in cds.size():
			cds[k] -= dt
	if act == null and dose == "red" and dose_t >= float(MODE_FOR["red"]):
		_sober(m)
		return false
	# (an arm like a cask, and nobody comes near it: he has it off again, and does at once what reaches them)
	if act == null and dose == "red":
		_reaches = 0.0 if dist < 3.0 else _reaches + dt
		if _reaches > 2.6:
			_reaches = 0.0
			_sober(m)
			_since = 3.0
			return false
	if dose == "blue":
		m.state = "chase"
		act = null
		if dose_t >= float(MODE_FOR["blue"]):
			_sober(m)
			m._cd = 0.35
		return true
	if dose == "green":
		act = null
		m.state = "chase"
		_run_rat(m, dt, dist, hero)
		return true
	return false


func _sober(m) -> void:
	dose = ""
	dose_t = 0.0
	juice = ""
	_since = 0.0
	_raps = 0
	_dart = {}
	m._set_list("idle", true)


## ON ALL FOURS: he crouches, and is past the hero's heels and gone; at last to his needle.
func _run_rat(m, dt: float, dist: float, hero) -> void:
	var back: bool = dose_t >= float(MODE_FOR["green"]) or not hero.alive
	if _dart.is_empty():
		_still += dt
		if dist > 0.01 and not back:
			m.face = (hero.world - m.world).normalized()
		if back and hall != null and hall.needle_at != Vector2.INF:
			var to: Vector2 = hall.needle_at - m.world
			if to.length() < 0.35 or dose_t > float(MODE_FOR["green"]) + 2.5:
				hall.take_needle()
				_sober(m)
				m._cd = 0.3
				return
			m.face = to.normalized()
			slide(m, m.face * minf(to.length(), float(PACE["green"]) * dt), 0.3)
			_dart_show = true
			return
		_dart_show = false
		# (it is heard a twentieth of a second before he goes)
		if _still >= float(DART["crouch"]) - 0.05 and not _dart_heard:
			_dart_heard = true
			Hall.snd(m, "dart")
		if _still < float(DART["crouch"]):
			return
		_dart_heard = false
		var way := dart_way(m, hero)
		_dart = {"way": way, "far": dart_far(m, hero), "gone": 0.0, "hit": false}
		m.face = way
		_count("dart")
		return
	_dart_show = true
	var step: float = float(PACE["green"]) * (1.0 + 0.35 * minf(1.0, float(_dart["gone"]))) * dt
	var was: Vector2 = m.world
	slide(m, _dart["way"] * step, 0.3)
	_dart["gone"] = float(_dart["gone"]) + step
	if not _dart["hit"] and hero.world.distance_to(m.world + m.face * 0.35) < float(DART["r"]):
		_dart["hit"] = true
		_strike(m, hero, "dart", float(DART["dmg"]))
		Hall.snd(m, "nip")
	if float(_dart["gone"]) >= float(_dart["far"]) or m.world.distance_to(was) < step * 0.2:
		_dart = {}
		_still = float(DART["crouch"]) - float(DART["rest"])


## Where he would be gone to this moment: where the hero will be, not where he stood; and how far. (And told before he goes: ph_hall.gd `_dart_sign`)
func dart_at(m, hero) -> Vector2:
	return hero.world + _hero_going(hero) * minf(0.4, m.world.distance_to(hero.world) / float(PACE["green"]))


func dart_way(m, hero) -> Vector2:
	var way: Vector2 = dart_at(m, hero) - m.world
	return way.normalized() if way.length() > 0.05 else m.face


func dart_far(m, hero) -> float:
	return minf(9.0, m.world.distance_to(dart_at(m, hero)) + float(DART["past"]))


var _dart_show := false
var _hw := Vector2.INF
var _hv := Vector2.ZERO


## The way the hero goes, tiles a second (kept a little).
func _hero_going(_hero) -> Vector2:
	return _hv


func step(m, dt: float, hero) -> void:
	if _hw != Vector2.INF and dt > 0.0:
		var v: Vector2 = (hero.world - _hw) / dt
		if v.length() < 14.0:
			_hv = _hv.lerp(v, minf(1.0, dt * 7.0))
	_hw = hero.world
	super.step(m, dt, hero)


# --- which move ---

func forced(m) -> int:
	if dose == "red" and m._cd <= 0.0 and m.mgr.hero.alive and m.mgr.hero.world.distance_to(m.world) < 2.5:
		return I_CLUB
	return -1


func can(m, a: Dictionary, dist: float, _los: bool) -> bool:
	if dose != "":
		return false
	if not a.get("great", false):
		return true
	# (his everyday blow twice between two great ones; one who keeps off is not waited for long)
	if _raps < 2 and _since < (2.4 if dist > 3.0 else 7.0):
		return false
	match str(a["id"]):
		"physician:leeches":
			# (and from the first on, at whoever keeps his distance: his jar reaches them where his beak does not)
			return hall != null and (dist > FAR_OFF or (half and _healed < float(LEECH["most"]) * m.max_life))
		"physician:bed":
			return half and hall != null
	return true


## He was given the wrong glass: he still wants his needle, and it comes next.
var _owed := false
var _dart_heard := false


## Of his great moves that are ready, the one that has waited longest (none is starved by the ones after it); else his everyday blow.
func _pick(m, A: Array, dist: float, los: bool) -> int:
	var best := -1
	var most := -INF
	for i in A.size():
		var a: Dictionary = A[i]
		# (his jar goes over whatever stands between, and for his needle he has to see nobody)
		var blind: bool = not los and not str(a["id"]) in ["physician:leeches", "physician:needle"]
		if a.get("forced", false) or cds[i] > 0.0 or blind or dist > float(a["far"]) or not can(m, a, dist, los):
			continue
		var w: float = -float(cds[i]) + 100.0 if a.get("great", false) else 0.0
		if _owed and str(a["id"]) == "physician:needle":
			w += 1000.0
		if w > most:
			most = w
			best = i
	return best


func start(m, a: Dictionary, hero) -> void:
	# (truly turned to each side, never a mirror: his left is his left)
	act["hand"] = 1
	var id := str(a["id"]).trim_prefix("physician:")
	_count(id)
	act["from"] = m.world
	if a.get("great", false):
		_raps = 0
	match id:
		"rap":
			_raps += 1
			# (how long he follows the hero with it: no two alike, so that nobody walks out of it by the clock)
			act["aim_to"] = randf_range(RAP["aim"][0], RAP["aim"][1])
		"needle":
			_owed = false
			var next: String = "green" if last_colour == "red" else ("red" if last_colour == "green" else ("red" if randf() < 0.5 else "green"))
			if hero != null and hero.world.distance_to(m.world) > FAR_OFF:
				next = "green"
			act["colour"] = next
			juice = next
			# (HE HIDES IT WITH HIS BACK: turned away from the hero as he plants it, to the side that is nearer us: who wants his hand must run round him)
			var off: float = 2.1 if (m.face.rotated(2.1).x + m.face.rotated(2.1).y) >= (m.face.rotated(-2.1).x + m.face.rotated(-2.1).y) else -2.1
			act["hide"] = atan2(m.face.y, m.face.x) + off
			Hall.snd(m, "fill")
		"lens":
			act["aim"] = atan2(m.face.y, m.face.x)
			act["lit"] = 0.0
			m.call_line("Say ah.", 1.6)
			if hall != null:
				hall.lens_on()
		"leeches":
			Hall.snd(m, "jar")
		"bed":
			act["ph"] = "fetch"
			act["pt"] = 0.0
	if hero != null and id != "bed":
		act["away"] = hero.world.distance_to(m.world)


## He turns after the hero while he winds up, no quicker than `k` radians a second.
func _turn(m, hero, dt: float, k: float) -> void:
	var to: Vector2 = hero.world - m.world
	if to.length() < 0.05:
		return
	var a := atan2(m.face.y, m.face.x)
	a += clampf(wrapf(atan2(to.y, to.x) - a, -PI, PI), -k * dt, k * dt)
	m.face = Vector2.from_angle(a)


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	match str(a["id"]):
		"physician:rap":
			if t1 < float(act["aim_to"]):
				_turn(m, hero, dt, 6.0)
			for k in 2:
				# (tap, tap, at his first two; then once, and from the third in a row on not at all: he is not to rattle)
				if crossed(t0, t1, float(RAP["taps"][k])) and (_raps <= 2 if k == 0 else int(tally["rap"][0]) <= 2):
					Hall.snd(m, "tap")
			# (whoever hugs him: he goes back a step on to his one leg, as he must to bring it down)
			# (and keeps the hero at the needle's length till he lets it fall: to be under it is to run in at the last moment, not to stand there)
			var near: float = hero.world.distance_to(m.world)
			if t1 > 0.32 and t1 < 0.97 and near < 1.5:
				slide(m, -m.face * minf(1.5 - near, 3.4 * dt))
			# (who backs away is hopped after, a step)
			elif t1 > 0.32 and t1 < float(act["aim_to"]) and near > 2.3:
				slide(m, m.face * minf(near - 2.3, 3.4 * dt))
			if crossed(t0, t1, float(RAP["hit"])):
				var r := rel(m, hero)
				if rap_strikes(r.x, r.y):
					_strike(m, hero, "rap", float(a["dmg"]))
				hero.kick(4.0)
				Hall.snd(m, "rap")
				if hall != null:
					hall.crack(beside(m.world, m.face, 1, float(RAP["at"]) + 0.25, 0.0), m.face)
		"physician:club":
			if t1 < float(CLUB["aim"]):
				_turn(m, hero, dt, 5.0)
			if crossed(t0, t1, float(CLUB["hit"])):
				var at := beside(m.world, m.face, 1, float(CLUB["at"]), -0.15)
				if hero.world.distance_to(at) <= float(CLUB["r"]):
					_strike(m, hero, "club", float(a["dmg"]))
					knock(hero, m.world, 1.0)
				hero.kick(6.0)
				Hall.snd(m, "club")
				if hall != null:
					hall.hole(at)
		"physician:needle":
			if t1 < float(NEEDLE["from"]):
				var a0 := atan2(m.face.y, m.face.x)
				m.face = Vector2.from_angle(a0 + clampf(wrapf(float(act["hide"]) - a0, -PI, PI), -9.0 * dt, 9.0 * dt))
			if hall != null:
				hall.glowing(juice, clamp01((t1 - float(NEEDLE["from"])) / 1.2))
			if crossed(t0, t1, float(NEEDLE["in"])):
				Hall.snd(m, "push")
				if juice == "green":
					preload("res://scripts/boss_voices.gd").cry(m, "effort")
		"physician:lens":
			_look(m, t0, t1, dt, hero)
		"physician:leeches":
			if t1 < 0.5:
				_turn(m, hero, dt, 5.0)
			if crossed(t0, t1, float(FLING["hit"])) and hall != null:
				Hall.snd(m, "fling")
				hall.throw_leeches(int(FLING["n"]), hero)
		"physician:bed":
			_bed(m, dt, hero)


static func rap_strikes(fwd: float, left: float) -> bool:
	if fwd < float(RAP["over"]):
		return false
	return (fwd <= float(RAP["to"]) and absf(left) <= float(RAP["half"])) or Vector2(fwd - float(RAP["at"]), left).length() <= float(RAP["r"])


## THE LENS: its light turns after the hero, slowly.
func _look(m, t0: float, t1: float, dt: float, hero) -> void:
	var up: float = LENS["up"]
	var off: float = up + float(LENS["look"])
	if t1 < up or t1 > off:
		if crossed(t0, t1, off) and hall != null:
			hall.lens_off(float(LENS["wake"]))
		return
	var L: Vector2 = m.world + m.face * 0.55
	var to: Vector2 = hero.world - L
	if to.length() > 0.05:
		act["aim"] = float(act["aim"]) + clampf(wrapf(atan2(to.y, to.x) - float(act["aim"]), -PI, PI), -float(LENS["turn"]) * dt, float(LENS["turn"]) * dt)
	m.face = Vector2.from_angle(act["aim"])
	var lit: bool = hero.alive and to.length() < float(LENS["reach"]) and (to.length() < 0.5 or absf(wrapf(atan2(to.y, to.x) - float(act["aim"]), -PI, PI)) < float(LENS["half"])) and Old.lens_sees(m.mgr.map, L, hero.world)
	if crossed(t0, t1, up):
		Hall.snd(m, "lens")
	if hall != null:
		hall.beam(L, act["aim"], lit)
	if lit:
		act["lit"] = float(act["lit"]) + dt
		if float(act["lit"]) >= float(LENS["find"]):
			if _double <= 0.0:
				Hall.snd(m, "found")
				_count("lens", true)
			_double = float(LENS["double"])


# --- the bed on wheels ---

func _bed(m, dt: float, hero) -> void:
	var ph: String = act["ph"]
	act["pt"] = float(act["pt"]) + dt
	var pt: float = act["pt"]
	if hall == null:
		act["t"] = 1.0e9
		return
	var b: Dictionary = hall.free_bed()
	match ph:
		"fetch":
			# (he turns to it with his hand out, and it comes rolling to him over the boards)
			var to: Vector2 = Vector2(b["at"]) - m.world
			if to.length() > 0.3:
				m.face = to.normalized()
			_as(m, "idle", act["t"])
			var want: Vector2 = m.world + m.face * float(BED["off"])
			var now_: Vector2 = Vector2(b["at"]).move_toward(want, 11.0 * dt)
			hall.push_bed(now_, m.face)
			if now_.distance_to(want) > 0.05 and pt < float(BED["fetch"]):
				if to.length() > 5.0:
					slide(m, to.normalized() * 4.0 * dt)
			else:
				var spot = _run_up(m, hero)
				if spot != null:
					act["spot"] = spot
					_phase("back")
					Hall.snd(m, "wheels")
					return
				_phase("aim")
				m.face = (hero.world - m.world).normalized() if hero.world.distance_to(m.world) > 0.05 else m.face
				Hall.snd(m, "wheels")
				m.call_line("Hold still. This won't hurt.", 2.0)
		"back":
			# (off down the ward with it, bent over its rail, for a run-up)
			var there: Vector2 = Vector2(act["spot"]) - m.world
			if there.length() > 0.25 and pt < 1.4:
				var a1 := atan2(m.face.y, m.face.x)
				m.face = Vector2.from_angle(a1 + clampf(wrapf(there.angle() - a1, -PI, PI), -14.0 * dt, 14.0 * dt))
				slide(m, there.normalized() * minf(there.length(), 8.0 * dt), 0.3)
				hall.push_bed(m.world + m.face * float(BED["off"]), m.face)
				_as(m, "push", pt * 1.3)
			else:
				_unjam(m)
				_phase("aim")
				m.call_line("Hold still. This won't hurt.", 2.0)
		"aim":
			if pt < float(BED["aim"]) - 0.12:
				var lead: Vector2 = hero.world + _hv * 0.28
				var a := atan2(m.face.y, m.face.x)
				# (round with it at once; then after him)
				var quick: float = 13.0 if pt < 0.25 else 6.5
				a += clampf(wrapf(atan2(lead.y - m.world.y, lead.x - m.world.x) - a, -PI, PI), -quick * dt, quick * dt)
				m.face = Vector2.from_angle(a)
			var rock := 0.09 * sin(pt * 22.0) * minf(1.0, pt * 3.0)
			hall.push_bed(m.world + m.face * (float(BED["off"]) + rock), m.face)
			_as(m, "push", 0.07 + 0.04 * sin(pt * 22.0))
			# (nothing in its way for its first tiles, his own table least of all: else he steps aside with it to a free line, up to 0.7 s longer)
			var free := _bed_way(m, m.world)
			if not free:
				var side := Vector2(m.face.y, -m.face.x)
				var go: Vector2 = -m.face
				for k in [0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6]:
					if _bed_way(m, m.world + side * k):
						go = side * signf(k)
						break
				slide(m, go * 3.4 * dt, 0.3)
			if pt >= float(BED["aim"]) + (0.0 if free else 0.7):
				act["run"] = 0.0
				_phase("run")
				Hall.snd(m, "run")
		"run":
			var stp: float = float(BED["run"]) * minf(1.0, 0.45 + pt * 3.0) * dt
			var was: Vector2 = m.world
			# (it can be steered, a little)
			var ah: Vector2 = hero.world - m.world
			if ah.dot(m.face) > 1.6:
				var a3 := atan2(m.face.y, m.face.x)
				m.face = Vector2.from_angle(a3 + clampf(wrapf(ah.angle() - a3, -PI, PI), -0.75 * dt, 0.75 * dt))
			slide(m, m.face * stp, 0.3)
			act["run"] = float(act["run"]) + stp
			var c: Vector2 = m.world + m.face * float(BED["off"])
			hall.push_bed(c, m.face)
			_as(m, "push", pt)
			var q := from_figure(c, m.face, 1, hero.world)
			if absf(q.y) < float(BED["half"]) and q.x > -1.0 and q.x < 1.15 and open_to(hero):
				_count("bed", true)
				act["to"] = hall.lamp_at()
				hall.carry(hero, true)
				_phase("carry")
				Hall.snd(m, "caught")
				hero.kick(5.0)
				return
			var ahead: Vector2 = c + m.face * 0.95
			if float(act["run"]) >= float(BED["far"]) or m.world.distance_to(was) < stp * 0.35 or not m.mgr.clear(ahead.x, ahead.y, 0.2, false):
				_phase("miss")
				hero.kick(3.0)
				# (into something, or only out of breath)
				Hall.snd(m, "bump" if m.mgr.clear(ahead.x, ahead.y, 0.2, false) else "wall")
		"carry":
			var spot: Vector2 = act["to"]
			var c2: Vector2 = m.world + m.face * float(BED["off"])
			var left: Vector2 = spot - c2
			var rest: float = maxf(0.05, float(BED["carry"]) - pt)
			if left.length() > 0.3:
				var way := atan2(left.y, left.x)
				var now := atan2(m.face.y, m.face.x)
				m.face = Vector2.from_angle(now + clampf(wrapf(way - now, -PI, PI), -5.5 * dt, 5.5 * dt))
				var stp2: float = minf(9.5, maxf(1.5, left.length() / rest)) * dt
				m.world += (left.normalized() * minf(stp2, left.length())) if m.mgr.clear(m.world.x + left.normalized().x * stp2, m.world.y + left.normalized().y * stp2, 0.2, true) else Vector2.ZERO
			c2 = m.world + m.face * float(BED["off"])
			hall.push_bed(c2, m.face)
			_as(m, "push", pt)
			if hall.carried and pt > float(BED["hold"]) and _swiped(hero):
				_off(m, hero)
			if pt >= float(BED["carry"]):
				_phase("op")
		"op":
			var t: float = float(BED["op_from"]) + pt
			# (he swings it round till one sees him from the side at it, lets go of it and steps back: he stands CLEAR of it, his coat thrown open; down with the
			# knife he is over it, and away from it again: man, bed and hero are three things)
			if not act.has("bed_at"):
				act["bed_at"] = m.world + m.face * float(BED["off"])
			var c3: Vector2 = act["bed_at"]
			var across := Vector2(1, -1).normalized()
			if t < float(BED["op_hit"]) - 0.1:
				var a5 := atan2(m.face.y, m.face.x)
				m.face = Vector2.from_angle(a5 + clampf(wrapf(across.angle() - a5, -PI, PI), -7.0 * dt, 7.0 * dt))
			var off: float = lerpf(float(BED["off"]), float(BED["clear"]), smoothstep(0.5, 1.0, t))
			var deep := smoothstep(float(BED["op_hit"]) - 0.12, float(BED["op_hit"]), t) if t < float(BED["work"]) else 1.0
			if t >= float(BED["work"]):
				# (each round: up and away, down and in)
				var u := fmod(t - float(BED["work"]), float(BED["round"])) / float(BED["round"])
				deep = 1.0 - smoothstep(0.0, 0.35, u) + smoothstep(0.5, 0.7, u)
				if u < 0.72 and u + dt / float(BED["round"]) >= 0.72 and hall != null:
					hall.whirl(c3, 14)
			off -= 0.5 * deep
			var stand: Vector2 = c3 - m.face * off
			if m.mgr.clear(stand.x, stand.y, 0.2, true):
				m.world = stand
			hall.push_bed(c3, m.face)
			if t < float(BED["work"]):
				_as(m, "op", t)
			else:
				_as(m, "op", float(BED["work"]) + fmod(t - float(BED["work"]), float(BED["round"])))
			# (till the steel comes down he may still roll off)
			if hall.carried and t < float(BED["op_hit"]) - 0.05 and _swiped(hero):
				_off(m, hero)
			if t >= float(BED["op_hit"]) and not act.has("cut"):
				act["cut"] = true
				hero.kick(6.0)
				Hall.snd(m, "cut")
				preload("res://scripts/boss_voices.gd").cry(m, "roar")
				hall.stuck(c3)
				hall.whirl(c3, 26)
				if hall.carried:
					hall.carry(hero, false)
					hero.held = 0.0
					hero._invuln = 0.0
					_count("operate")
					_strike(m, hero, "operate", float(ACTS[5]["dmg"]))
					knock(hero, m.world, 1.3)
					act["stay"] = 0.7
				else:
					act["stay"] = float(BED["open"])
			if act.has("cut") and t > float(BED["op_hit"]) + float(act["stay"]):
				act["t"] = 1.0e9
		"miss":
			# (it ran on without him: he hangs over its rail, out of breath)
			_as(m, "push", 0.0)
			hall.push_bed(m.world + m.face * float(BED["off"]), m.face)
			if pt >= float(BED["miss"]):
				act["t"] = 1.0e9


## Out of whatever his bed has squeezed him against (his table): the nearest place he can walk from.
func _unjam(m) -> void:
	for d in [0.0, 0.25, 0.5, 0.75, 1.0, 1.4]:
		for k in 12:
			var p: Vector2 = m.world + Vector2.from_angle(k * TAU / 12.0) * d
			if m.mgr.clear(p.x, p.y, minf(m.r, 0.42)):
				m.world = p
				return


## Where he runs from with his bed: five to seven tiles from the hero, open all the way to them, near to where he stands; null: nowhere.
func _run_up(m, hero) -> Variant:
	var best = null
	var most := -INF
	for far in [7.2, 6.4, 5.6, 4.8]:
		for k in 20:
			var p: Vector2 = hero.world + Vector2.from_angle(k * TAU / 20.0) * far
			var good: float = far - 0.6 * p.distance_to(m.world) - 1.2 * maxf(0.0, p.distance_to(hall.home) - 3.6)
			if good <= most or not m.mgr.clear(p.x, p.y, 0.35):
				continue
			if _open_way(m, m.world, p) and _open_way(m, p, hero.world):
				most = good
				best = p
	return best


func _open_way(m, a: Vector2, b: Vector2) -> bool:
	var n := int(a.distance_to(b) / 0.4)
	for i in range(1, n + 1):
		var q := a.lerp(b, float(i) / n)
		if not m.mgr.clear(q.x, q.y, 0.3):
			return false
	return true


## Whether the bed, pushed from `at` the way he looks, has its first tiles free.
func _bed_way(m, at: Vector2) -> bool:
	for k in [0.9, 1.4, 1.9, 2.4]:
		var q: Vector2 = at + m.face * (float(BED["off"]) + k)
		if not m.mgr.clear(q.x, q.y, 0.25, false):
			return false
	return true


func _phase(p: String) -> void:
	act["ph"] = p
	act["pt"] = 0.0


func _as(m, list: String, t: float) -> void:
	m._set_list(list)
	var n: float = maxf(0.01, m.art.length(list))
	m._anim_t = fposmod(t, n) if list in ["walk", "push"] else minf(t, n - 0.01)


## A swipe: whichever way it was asked for.
static func _swiped(hero) -> bool:
	if hero.scene_pace > 0.0:
		return false
	return Input.is_action_just_pressed("lunge") or hero.auto_roll != Vector2.INF or hero.auto_lunge != Vector2.INF or (hero.roll != null and not hero.roll.want.is_empty())


## Off the bed, to the side the swipe asks for (or the nearer the open floor).
func _off(m, hero) -> void:
	hall.carry(hero, false)
	hero.held = 0.0
	hero.auto_roll = Vector2.INF
	hero.auto_lunge = Vector2.INF
	if hero.roll != null:
		hero.roll.want = {}
	var side := Vector2(m.face.y, -m.face.x)
	if not hero._clear(hero.world.x + side.x * 1.5, hero.world.y + side.y * 1.5):
		side = -side
	hero._invuln = maxf(hero._invuln, 0.45)
	hero.knock(side, 1.5)
	act["off"] = true
	Hall.snd(m, "off")


## (stunned, staggered: he lets go of all he holds)
func broken(_m, _a: Dictionary, _hero) -> void:
	if hall != null and is_instance_valid(hall):
		hall.let_go()
	if dose == "":
		juice = ""


func end(m, a: Dictionary, _hero) -> void:
	match str(a["id"]):
		"physician:needle":
			dose = juice
			dose_t = 0.0
			_dart = {}
			_still = 0.0
			_owed = dose == "blue"
			if dose != "blue":
				last_colour = dose
			if dose == "green" and hall != null:
				hall.leave_needle(m.world + m.face * 0.5)
			m._cd = 0.1
		"physician:bed":
			hall.rest_bed()
			_unjam(m)
	if a.get("great", false):
		_since = 0.0
		# (no great move of his twice within 14 s)
		cds[ACTS.find(a)] = maxf(float(a["cooldown"]), GREAT)


## (every harm that lands on him) A BLOW ON HIS HAND while the glass fills: from before him, near, or a shot down the line of his arm; it is the blue he has.
func life_floor(m) -> float:
	if act == null or m.state != "act" or m.struck_t != 0.0 or int(act["i"]) != 2 or juice == "blue":
		return 0.0
	var t: float = act["t"]
	if t < float(NEEDLE["from"]) or t > float(NEEDLE["to"]):
		return 0.0
	var h = m.mgr.hero
	var r := rel(m, h)
	var d := r.length()
	var off := absf(rad_to_deg(atan2(r.y, r.x)))
	if (d <= float(NEEDLE["near"]) and off < 58.0) or (d <= float(NEEDLE["far"]) and off < 26.0):
		juice = "blue"
		_count("needle", true)
		Hall.snd(m, "wrong")
		preload("res://scripts/boss_voices.gd").cry(m, "hurt")
		h.kick(3.0)
		if hall != null:
			hall.struck_hand()
	return 0.0


## A leech of his home with the hero's life in it.
func fed(m) -> void:
	var by := minf(float(LEECH["heals"]) * m.max_life, float(LEECH["most"]) * m.max_life - _healed)
	if by > 0.0 and not m.dead:
		_healed += by
		m.life = minf(m.max_life, m.life + by)
		m._bar = 2.0


# --- his pictures ---

func _show(m) -> void:
	if m.state == "act":
		return
	var list := ""
	match dose:
		"blue":
			list = "sleep"
		"green":
			list = "ratrun" if _dart_show else "ratidle"
		"red":
			# (`mode`: his gait's, act1.gd)
			list = "clubwalk" if mode == "walk" else "clubidle"
	if list == "":
		super._show(m)
		return
	m._set_list(list)
	m._anim_t = fposmod(gt if dose == "red" else dose_t, maxf(0.01, m.art.length(list)))


## HIS END, `t` seconds after his last blow: he hauls off; it does not come down (held, he pulls at it); it has him off his feet; he is gone from the
## floor and lies in the bed (ph_hall.gd shows it).
const LAST := {"haul": 0.8, "held": 1.75, "bed": 2.55}


func shown(m) -> Dictionary:
	var h = _hall(m)
	m._sprite.set_meta("juice", juice)
	if h != null:
		h.follow(m)
	if not m.dead:
		return {}
	var t: float = m._dead_for
	if t >= float(LAST["bed"]):
		return {"hide": true}
	var i := 0.0
	if t < float(LAST["haul"]):
		i = t * 15.0
	elif t < float(LAST["held"]):
		i = 12.0 + fposmod((t - float(LAST["haul"])) * 15.0, 6.0)
	else:
		i = 18.0 + (t - float(LAST["held"])) * 15.0
	return {"list": "die", "i": int(i)}


## How long his end takes: what he drops falls then (monster.gd _die).
func end_secs() -> float:
	return 5.0


func died(m) -> void:
	dose = ""
	juice = ""
	# (he turns to one of the two sides he is best seen from as he hauls off: what holds it stands behind him)
	var s: float = m.face.x - m.face.y
	m.face = Vector2(1, -1).normalized() if s >= 0.0 else Vector2(-1, 1).normalized()
	if hall != null and is_instance_valid(hall):
		hall.let_go()
		hall.last(m, _freed)
	m.mgr.speak("physician", "Your last words, please.")
	m.say("Your last words, please.", 1.7, m.SAY_LIFT, true)


## He does not cry out when he is struck: the blow rings on brass and glass; a hiss as each quarter of his life goes.
var _quarter := 4

## (struck, he is lit where the blade lands and nowhere else: chips of brass and wax there; his whole figure hardly at all)
func flash_k(_m) -> float:
	return 0.1


func hurt_voice(m, _dmg: float, _crit: bool) -> void:
	if hall != null and is_instance_valid(hall):
		hall.struck()
	var q := ceili(4.0 * m.life / m.max_life)
	if q < _quarter:
		_quarter = q
		Hall.snd(m, "hiss")
		preload("res://scripts/boss_voices.gd").cry(m, "hurt")
