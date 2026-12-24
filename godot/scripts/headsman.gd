## THE HEADSMAN MADE NEW, floor 2's boss, as the game fights him (game/bosses.ts HEADSMAN2_FIGHT, H2_GAIT, H2_ACTS; BossRules
## step, pickAct, startAct, acting, endAct, h2Clear; game/facing.ts handOf, beside, fromFigure; game/boss_calls.ts).
## The owner, 17 Oct 2026: "I'd like the headsman completely redesigned to be sleeker and more agile."
##   HIS PROWL: he stands; he sets off after a hero further than 2.6 + 0.6 tiles (or out of his sight), walks, and halts where his
##     walk comes round to its first frame, as near the hero as he likes to stand; his feet keep their grip (his pictures go by
##     the ground he covers: a clock of dt * pace / 1.6).
##   HIS ACTS, the biggest ready one he is in reach of (and sees the hero), each at its own clock; a move that carries him only
##     where the floor lets him go, and it ends with him moved where his pictures have taken him:
##     THE LUNGE (his basic blow): the blade round low before him, from his right to his left, at 3.7 tiles.
##     THE DASHES: a quick bound 1.5 tiles to his left or right (their waits shared).
##     THE FLURRY: three darts, a cut at each; the third, the heaviest, bites the floor.
##     THE BLADE WHEEL: he drives on behind the axe spun before him; whoever the wheel meets is struck, once in 11/30 s at most.
##     THE VAULT: the spot 6 tiles before him marked from 0.26 s; at 1.44 s the slam strikes all within 2.5 tiles of it, hard,
##       and throws them 2.2 steps.
##   He calls out his big moves ("Hold still.", "Heads will roll.", "The block awaits."), a line at most every 5 seconds.
## BOSSES BY THEIR PROFILES (docs/gameplay/bosses_and_barrier.md part h: his profile QUICK; the card
##   let-bosses-attack-again-before-the-barrier-refil), wired as the Chained One's are (chained.gd): every lever read from
##   boss_fear.gd's table "headsman" while BOSS_FEAR is on; WITH NO ENTRY OF HIS THERE (as now), EVERYTHING AS ABOVE. Each move's
##   clock, and his pictures with it, run its `rate` times as fast, so every warning is shorter by it; what is timed in real
##   seconds (the vault's mark, the wheel's blows at most every 11/30 s) divided by it; its `after`, `cooldown` and `first` the
##   table's; how near and how far off the hero may be for him to use it (`near`, `far`: the flurry's cuts fall 3.4 to 5.5 tiles
##   before him, the vault's 6, yet today he may begin them on a hero 2.2 and 3.7 off); a move's own blow multiplier on top of
##   his (`<move>.hit`, hero.gd _boss_own); his walk `pace` times as fast,
##   standing nearer (`stopAt`) and setting off sooner (`slack`); and as a move ends (not one itself chained on), the move its
##   `chain` names begun at once if it is ready, the hero in its reach and in sight and its way clear, marked chained. HIS OWN:
##   `vaultMark` (when the vault's spot is marked in its clock; 0.26 today, the slam at 1.44), `flurryCut1`, `flurryCut2`,
##   `flurryCut3` (each cut's share of his blow; 0.7, 0.7, 1.0 today), `wheelEvery` (the wheel's blows at most so often, real
##   seconds; 11/30 today) and `dashShare` (the wait one dash lays on the other; 2.0 s today).
## HIS BOUND BACK (Build, 2 Dec 2026; part j: his flurry's cuts fall 3.4 to 5.5 tiles before him and his vault's slam 6.1, yet he
##   begins his moves on heroes 1.5 to 2.1 off, so neither landed): `flurry.backstep`, `vault.backstep`, tiles (unset: today).
##   Picked on a hero nearer than the move's `near` only if the bounds bring him into its reach (`near` to `far`) and their way is
##   clear: he turns side-on to the hero and makes his own bound aside (the dash's picture as it is, dashL or dashR, whichever
##   carries him away as he is drawn: no new picture; a hop straight back facing the hero has no picture of its own), 1.5 tiles a
##   bound (so the tiles are taken in whole bounds), each at the dashes' rate; then the move at once, turned to the hero, whatever
##   the hero has done meanwhile (a hero who follows him in is under it again). The bound is ACTS' "back", never picked on its own.
extends RefCounted

const Facings := preload("res://scripts/facings.gd")

const Fear := preload("res://scripts/boss_fear.gd")
const Anew := preload("res://scripts/headsman_anew.gd")

const GAIT := {"pace": 1.6, "cycle": 10.0 / 15.0, "setOff": 0.34064691833451377, "halt": 0.4073135850011804, "stopAt": 2.6, "slack": 0.6}
const ACTS := [
	{"id": "lunge", "clip": "attack", "long": 1.5, "hit": 0.6, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.4, "near": 0.0, "far": 3.4},
	{"id": "dashL", "clip": "dashL", "long": 0.5, "hit": 0.5, "dmg": 0.0, "cooldown": 4.5, "first": 2.0, "after": 0.15, "near": 0.0, "far": 7.0},
	{"id": "dashR", "clip": "dashR", "long": 0.5, "hit": 0.5, "dmg": 0.0, "cooldown": 4.5, "first": 3.5, "after": 0.15, "near": 0.0, "far": 7.0},
	{"id": "flurry", "clip": "flurry", "long": 2.38, "hit": 0.62, "dmg": 0.7, "cooldown": 8.0, "first": 3.0, "after": 0.5, "near": 2.2, "far": 6.2},
	{"id": "wheel", "clip": "wheel", "long": 2.36, "hit": 0.8, "dmg": 0.5, "cooldown": 9.0, "first": 5.0, "after": 0.5, "near": 0.0, "far": 3.8},
	{"id": "vault", "clip": "vault", "long": 2.5, "hit": 1.44, "dmg": 1.8, "cooldown": 11.0, "first": 6.0, "after": 0.6, "near": 3.7, "far": 8.4},
	# (THE BOUND BACK, before the flurry or the vault when its `backstep` is set: never picked on its own; his dash's picture)
	{"id": "back", "clip": "dashL", "long": 0.5, "hit": 0.5, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 0.0, "bound": true},
]
## The bound back: how far one bound carries him (his dash's picture, as SHIFT dashL and dashR), and its place in ACTS.
const BOUND := 1.5
const BACK := 6
const LUNGE := {"reach": 3.7, "from": -1.5, "to": 1.3}
## (painted anew, off: his cuts land where they are drawn, and so more of them; the harm a sixth narrower, inside the painted blade's path, -2.1 to 1.4)
const LUNGE_ANEW := {"from": -1.2, "to": 1.13}
const FLURRY := {"r": 1.3, "cuts": [[0.62, 3.421, 2.165, 0.7], [1.08, 4.022, -2.123, 0.7], [1.54, 5.513, -0.021, 1.0]]}
const WHEEL := {"stop": 1.86, "every": 11.0 / 30.0, "from": 0.6, "to": 1.7, "drive": 2.5, "ahead": 0.97, "r": 1.5}
const VAULT := {"warnFrom": 0.26, "spot": [6.121, -0.102], "reach": 2.5, "knock": 2.2, "shake": 7.0}
## Where a move that carries him leaves him: tiles forward and to his left (the art's H2_SHIFT).
const SHIFT := {"dashL": [0.0, 1.5], "dashR": [0.0, -1.5], "flurry": [2.2963966338592297, 0.0], "wheel": [2.5, 0.0], "vault": [3.061862178478973, 0.0]}
const CALLS := {"flurry": "Hold still.", "wheel": "Heads will roll.", "vault": "The block awaits."}
const CALL_GAP := 5.0
const SAY_FOR := 1.8
## (game.ts knockHero: HEAVY.knock tiles a step)
const HEAVY_KNOCK := 0.6
const HERO_R := 0.3

var mode := "stand"
var gt := 0.0
var cds: Array = []
## The act he is making: {i, t, hand, a, b, x, y}; null: none.
var act = null
var _clock := 0.0
var _last_call := -1000.0


# --- BY HIS PROFILE: his levers, the table's with BOSS_FEAR on and an entry of his, else today's ---

## A number of his (boss_fear.gd "headsman"), else `dflt`.
static func fear(key: String, dflt):
	return Fear.val("headsman", key, dflt)


## A number of move `i`'s: `rate`, `after`, `cooldown`, `first`, `chain`, `near`, `far` (today's: ACTS', a rate of 1, no chain).
static func fear_of(i: int, key: String):
	var a: Dictionary = ACTS[i]
	var dflt = a.get(key, 1.0 if key == "rate" else ("" if key == "chain" else 0.0))
	return Fear.move("headsman", a["id"], key, dflt)


## Each of the flurry's cuts, its share of his blow (FLURRY.cuts; `flurryCut1` to `flurryCut3`).
static func cut_dmg(j: int) -> float:
	return float(fear("flurryCut%d" % (j + 1), FLURRY["cuts"][j][3]))


## When the vault's spot is marked in its clock (VAULT.warnFrom; `vaultMark`).
static func vault_mark() -> float:
	return float(fear("vaultMark", VAULT["warnFrom"]))


## How many bounds back he makes before move `i` (`<move>.backstep`, tiles, in whole bounds of BOUND: his dash's picture carries
## him 1.5 tiles, so 1.5 is one bound and 3 two; unset or 0, none: today).
static func bounds_of(i: int) -> int:
	if ACTS[i].get("bound", false):
		return 0
	var b := float(Fear.move("headsman", ACTS[i]["id"], "backstep", 0.0))
	return 0 if b <= 0.0 else maxi(1, roundi(b / BOUND))


## STRUCK (painted anew only: headsman_anew.gd): a blow that lands on him as he stands or walks folds him over it, a heavy one spins him right round
## and he catches himself on his axe. Of his pictures alone: his rules go on under it, and the move he begins is seen at once. Not again within REEL_GAP.
const REEL_GAP := 1.6
var _reel_from := -1000.0
var _reel_list := "reel"


func shown(m) -> Dictionary:
	if not Anew.HEADSMAN_ANEW or act != null or not m.art.has("heavy") or m.dead:
		return {}
	if m.struck_t < 0.06 and _clock - _reel_from > REEL_GAP:
		_reel_from = _clock
		_reel_list = "heavy" if m._flash > 0.13 else "reel"
	var t: float = _clock - _reel_from
	if t < 0.0 or t >= m.art.length(_reel_list):
		return {}
	return {"list": _reel_list, "i": int(t * m.art.fps(_reel_list))}


## A step of him, awake (monster.gd step hands him here).
## How near the hero he stands, and how far off the hero may get before he sets off (his new fight has its own: headsman_fight.gd).
func stands_at() -> float:
	return float(fear("stopAt", GAIT["stopAt"]))


func slack() -> float:
	return float(fear("slack", GAIT["slack"]))


func step(m, dt: float, hero) -> void:
	_clock += dt
	if cds.is_empty():
		for i in ACTS.size():
			# (the bound back has no wait of its own, and draws no number: his other waits fall as they did before it was added)
			cds.append(0.0 if ACTS[i].get("bound", false) else float(fear_of(i, "first")) * randf_range(0.7, 1.2))
	# (FRENZIED, on him, hurrying him, and Withering slowing him: game.ts updateMonsters, `m.cd -= mdt * rage * wither`; bosses.ts step, his acts' waits by `rage`, his pace by it)
	for k in cds.size():
		cds[k] -= dt * m.frenzy()
	if act != null:
		_step_act(m, dt, hero)
		return
	m._cd -= dt * m.rage()
	m.state = "chase"
	var to: Vector2 = hero.world - m.world
	var dist := to.length()
	var los: bool = hero.alive and dist < 16.0 and m.sees_hero(hero)
	var want := _pick(m, dist, los, hero) if m._cd <= 0.0 and hero.alive else -1
	var moving := mode == "setOff" or mode == "walk" or mode == "halt"
	var stop_at: float = stands_at()
	var go: bool = hero.alive and want < 0 and (dist > stop_at + slack() or (not los and dist > 1.2))
	if not moving:
		m._set_list("idle")
		gt += dt
		if dist > 0.01:
			m.face = to / dist
		if want >= 0:
			_start(m, want, hero)
		elif go:
			_to("setOff")
		return
	# CARRIED OVER THE FLOOR AT HIS PACE, from the first moment of setting off to the last of stopping
	# (chilled, slower by the chill's share: bosses.ts step, `slow`; monster.gd slow)
	var sp: float = m.speed * m.slow() * m.rage() * float(fear("pace", 1.0))
	var v := Vector2.ZERO
	if dist > 0.01:
		v = to / dist if dist < 2.5 and los else m.mgr.flow_dir(m.world)
	if mode != "halt" and v != Vector2.ZERO:
		m.face = v
	var step: Vector2 = m.face * sp * dt
	var rr := minf(m.r, 0.42)
	if m.mgr.clear(m.world.x + step.x, m.world.y, rr):
		m.world.x += step.x
	if m.mgr.clear(m.world.x, m.world.y + step.y, rr):
		m.world.y += step.y
	var before := gt
	gt += dt * sp / GAIT["pace"]
	var stop := want >= 0 or v == Vector2.ZERO
	var here: bool = stop or (los and dist - GAIT["pace"] * GAIT["halt"] <= stop_at)
	if mode == "setOff":
		if gt >= GAIT["setOff"]:
			_to("halt" if here else "walk")
	elif mode == "walk":
		if here and floori(gt / GAIT["cycle"]) > floori(before / GAIT["cycle"]):
			_to("halt")
	elif gt >= GAIT["halt"]:
		_to("stand")
	# (his pictures go by the ground he has covered)
	if mode == "stand":
		m._set_list("idle")
	else:
		m._set_list(mode)
		m._anim_t = gt


func _to(next: String) -> void:
	mode = next
	gt = 0.0


## pickAct: the biggest ready act he is in reach of; -1, none (he comes on, or waits).
func _pick(m, dist: float, los: bool, hero) -> int:
	for i in range(ACTS.size() - 1, -1, -1):
		var a: Dictionary = ACTS[i]
		if a.get("bound", false) or cds[i] > 0.0:
			continue
		var near := float(fear_of(i, "near"))
		var far := float(fear_of(i, "far"))
		if dist > far:
			continue
		if dist < near:
			# (BY HIS PROFILE: too near for it, but bounds back first, if it has them, and they bring the hero into its reach)
			var nb := bounds_of(i)
			if nb == 0 or dist + nb * BOUND < near or dist + nb * BOUND > far or not los or not _clear_back(m, hero, nb):
				continue
			return i
		if SHIFT.has(a["id"]) and not _clear(m, a, hero):
			continue
		if not los:
			continue
		return i
	return -1


## startAct: turned to the hero, and from here on turned no more until it is over. (BY HIS PROFILE: a move with bounds back,
## begun on a hero nearer than its `near`: the bounds first, then the move.)
func _start(m, i: int, hero, bound_ok := true) -> void:
	var a: Dictionary = ACTS[i]
	var to: Vector2 = hero.world - m.world
	if bound_ok and bounds_of(i) > 0 and to.length() < float(fear_of(i, "near")):
		_start_back(m, i, bounds_of(i), hero)
		return
	if to.length() > 0.01:
		m.face = to.normalized()
	m.state = "act"
	act = {"i": i, "t": 0.0, "hand": hand_of(m.face, m.art), "a": 0.0, "b": 0, "x": hero.world.x, "y": hero.world.y,
		"rate": float(fear_of(i, "rate"))}
	m._set_list(a["clip"], true)
	m.mgr.used[a["id"]] = m.mgr.used.get(a["id"], 0) + 1
	if a["id"] == "vault":
		var p := beside(m.world, m.face, act["hand"], VAULT["spot"][0], VAULT["spot"][1])
		act["x"] = p.x
		act["y"] = p.y
		m.mgr.sfx.play("boss_roar", -6.0)
	if CALLS.has(a["id"]) and _clock - _last_call >= CALL_GAP:
		_last_call = _clock
		m.call_line(CALLS[a["id"]], SAY_FOR)


## THE BOUND BACK (BY HIS PROFILE, `flurry.backstep`, `vault.backstep`): his own bound aside, the dash's picture as it is, made
## with him turned side-on to the hero so that it carries him straight away from him (his left, or his right, away: dashL or
## dashR, whichever that is as he is drawn), BOUND tiles a bound; `n` bounds, then move `then` begun at once, turned to the hero.
func _start_back(m, then: int, n: int, hero) -> void:
	var away: Vector2 = m.world - hero.world
	away = away.normalized() if away.length() > 0.01 else -m.face
	var f := Vector2(-away.y, away.x)
	m.face = f
	m.state = "act"
	act = {"i": BACK, "t": 0.0, "hand": hand_of(f, m.art), "a": 0.0, "b": 0, "x": hero.world.x, "y": hero.world.y,
		"rate": float(fear_of(1, "rate")), "then": then, "left": n - 1, "to": m.world + away * BOUND}
	m._set_list("dashL" if hand_of(f, m.art) == 1 else "dashR", true)
	m.mgr.used["back"] = m.mgr.used.get("back", 0) + 1


## The bound back's whole way clear: `n` bounds straight away from the hero, every step of it on floor he may walk, and room to
## stand where he lands.
func _clear_back(m, hero, n: int) -> bool:
	var away: Vector2 = m.world - hero.world
	away = away.normalized() if away.length() > 0.01 else -m.face
	var end: Vector2 = m.world + away * BOUND * n
	var k_n := maxi(2, ceili(BOUND * n / 0.25))
	for k in range(1, k_n + 1):
		if not _walkable(m, m.world.lerp(end, float(k) / k_n)):
			return false
	for o in [Vector2(0.35, 0), Vector2(-0.35, 0), Vector2(0, 0.35), Vector2(0, -0.35)]:
		if not _walkable(m, end + o):
			return false
	return true


## A bound back over: he is where it carried him; another bound, or the move it was made for, begun at once (if the hero is
## still there to begin it on and its way is clear; else he stands).
func _end_back(m, hero) -> void:
	var to: Vector2 = act["to"]
	var then: int = act["then"]
	var left: int = act["left"]
	if _walkable(m, to):
		m.world = to
	m.state = "chase"
	act = null
	_to("stand")
	m._set_list("idle", true)
	if hero == null or not hero.alive or not (hero.world.distance_to(m.world) < 16.0 and m.sees_hero(hero)):
		return
	if left > 0 and _clear_back(m, hero, 1):
		_start_back(m, then, left, hero)
		return
	if SHIFT.has(ACTS[then]["id"]) and not _clear(m, ACTS[then], hero):
		return
	_start(m, then, hero, false)


func _step_act(m, dt: float, hero) -> void:
	var a: Dictionary = ACTS[act["i"]]
	var t0: float = act["t"]
	# (BY HIS PROFILE: its clock run `rate` times as fast, and his pictures with it; at 1, as today)
	var rate: float = act["rate"]
	act["t"] = minf(a["long"], t0 + dt * rate)
	var t1: float = act["t"]
	if rate != 1.0:
		m._anim_t = t1
	_acting(m, a, t0, t1, hero)
	if t1 >= a["long"]:
		_end(m, a, hero)


## What each act does from t0 to t1 of it.
func _acting(m, a: Dictionary, t0: float, t1: float, hero) -> void:
	var at := func(T: float) -> bool: return t0 < T and t1 >= T
	var h: Vector2 = hero.world
	var hand: int = act["hand"]
	match a["id"]:
		"lunge":
			if not at.call(a["hit"]):
				return
			var rel := from_figure(m.world, m.face, hand, h)
			var bearing := atan2(rel.y, rel.x)
			var arc: Dictionary = LUNGE_ANEW if Anew.HEADSMAN_ANEW else LUNGE
			if rel.length() <= LUNGE["reach"] and bearing >= arc["from"] and bearing <= arc["to"]:
				_blow(m, hero, a["dmg"])
			m.mgr.sfx.play("swing", -2.0)
		"flurry":
			var cuts: Array = FLURRY["cuts"]
			for j in cuts.size():
				var c: Array = cuts[j]
				if not at.call(c[0]):
					continue
				var e := beside(m.world, m.face, hand, c[1], c[2])
				if h.distance_to(e) <= FLURRY["r"]:
					_blow(m, hero, cut_dmg(j))
				m.mgr.sfx.play("swing", -3.0)
				# (the third, the heaviest, bites the floor: its chips are in his picture)
				if j == cuts.size() - 1:
					hero.kick(3.0)
					m.mgr.sfx.play("slam", -4.0)
		"wheel":
			if at.call(WHEEL["from"]):
				m.mgr.sfx.play("swing", -2.0)
			if t1 < a["hit"] or t0 >= WHEEL["stop"]:
				return
			# (the wheel goes on before him as he drives on behind it)
			var k := clampf((t1 - WHEEL["from"]) / (WHEEL["to"] - WHEEL["from"]), 0.0, 1.0)
			var c := beside(m.world, m.face, hand, WHEEL["ahead"] + WHEEL["drive"] * k, 0.0)
			if h.distance_to(c) > WHEEL["r"]:
				return
			if int(act["b"]) > 0 and t1 - float(act["a"]) < float(fear("wheelEvery", WHEEL["every"])) * float(act["rate"]):
				return
			act["b"] = int(act["b"]) + 1
			act["a"] = t1
			_blow(m, hero, a["dmg"])
			m.mgr.sfx.play("hit", -4.0)
		"vault":
			var spot := Vector2(act["x"], act["y"])
			var vm := vault_mark()
			if at.call(vm):
				m.mgr.perils.vault_mark(spot.x, spot.y, maxf(0.05, (a["hit"] - vm) / float(act["rate"])), m)
			if not at.call(a["hit"]):
				return
			# (THE SLAM: everything within its reach of the spot struck, hard, and thrown)
			if hero.alive and h.distance_to(spot) <= VAULT["reach"] + HERO_R * 0.5:
				_blow(m, hero, a["dmg"])
				var way := h - spot
				hero.knock(way.normalized() if way.length() > 0.01 else -hero.face, HEAVY_KNOCK * VAULT["knock"])
			m.mgr.perils.vault_slam(spot.x, spot.y)
			hero.kick(VAULT["shake"])
			m.mgr.sfx.play("slam")
			m.mgr.sfx.play("explode", -4.0)


## endAct: a move that carries him ends where he has gone; his dashes share a wait. (BY HIS PROFILE: the move its `chain` names
## begun at once, if it may be.)
func _end(m, a: Dictionary, hero = null) -> void:
	if a.get("bound", false):
		_end_back(m, hero)
		return
	var i: int = act["i"]
	var was_chained: bool = act.get("chained", false)
	if SHIFT.has(a["id"]):
		var sh: Array = SHIFT[a["id"]]
		var p := beside(m.world, m.face, act["hand"], sh[0], sh[1])
		if _walkable(m, p):
			m.world = p
	if a["id"] == "dashL" or a["id"] == "dashR":
		var other := 2 if a["id"] == "dashL" else 1
		cds[other] = maxf(cds[other], float(fear("dashShare", 2.0)))
	m.state = "chase"
	act = null
	_to("stand")
	m._cd = float(fear_of(i, "after")) * randf_range(0.9, 1.15)
	if float(fear_of(i, "cooldown")) > 0.0:
		cds[i] = float(fear_of(i, "cooldown"))
	m._set_list("idle", true)
	# (BY HIS PROFILE: a move chained on at once, no wait)
	var ch: String = str(fear_of(i, "chain"))
	if ch != "" and not was_chained and hero != null and hero.alive:
		var j := _chain_ok(m, ch, hero)
		if j >= 0:
			_start(m, j, hero)
			act["chained"] = true


## The move `id` may be chained on now: ready, the hero in its reach and in sight, and (a move that carries him) its way clear.
## Its index, or -1.
func _chain_ok(m, id: String, hero) -> int:
	for j in ACTS.size():
		var b: Dictionary = ACTS[j]
		if b["id"] != id or cds[j] > 0.0:
			continue
		var dist: float = hero.world.distance_to(m.world)
		if dist < float(fear_of(j, "near")) or dist > float(fear_of(j, "far")):
			return -1
		if not (dist < 16.0 and m.sees_hero(hero)):
			return -1
		if SHIFT.has(b["id"]) and not _clear(m, b, hero):
			return -1
		return j
	return -1


func _blow(m, hero, mult: float) -> void:
	if hero.alive:
		m.twice_act(hero, mult)
		# (with his words: bosses.ts blow, hurtHero(roll, monsterElement(m), m.words, m); BY HIS PROFILE: which move's blow it is,
		# for that move's own blow multiplier, `headsman.<move>.hit`, hero.gd _boss_own)
		m.fear_move = str(ACTS[int(act["i"])]["id"]) if act != null else ""
		m.harm_hero(hero, m._roll() * mult)
		m.fear_move = ""


## h2Clear: whether a move that carries him has a clear way toward the hero, every step of it on floor he may walk, and room to
## stand where he lands.
func _clear(m, a: Dictionary, hero) -> bool:
	var sh: Array = SHIFT[a["id"]]
	var to: Vector2 = hero.world - m.world
	var f: Vector2 = to.normalized() if to.length() > 0.01 else m.face
	var end := beside(m.world, f, hand_of(f, m.art), sh[0], sh[1])
	var n := maxi(2, ceili(m.world.distance_to(end) / 0.25))
	for k in range(1, n + 1):
		if not _walkable(m, m.world.lerp(end, float(k) / n)):
			return false
	for o in [Vector2(0.35, 0), Vector2(-0.35, 0), Vector2(0, 0.35), Vector2(0, -0.35)]:
		if not _walkable(m, end + o):
			return false
	return true


func _walkable(m, p: Vector2) -> bool:
	return m.mgr.map.walkable(floori(p.x), floori(p.y))


## game/facing.ts handOf, for pictures from behind painted as the camera truly sees them: 1 if his left in his picture is the
## world's left of the way he faces, -1 if his right is (he is drawn turned over when he faces screen-left).
## (LEFT AND RIGHT: which hand figure `art` is drawn with, facings.gd `hand`; painted anew he is truly turned, never a mirror: his left is his left
## whichever way he faces: headsman_anew.gd)
static func hand_of(f: Vector2, art = null) -> int:
	return 1 if Anew.HEADSMAN_ANEW else Facings.hand(art, f)


## A point `fwd` tiles before him and `left` tiles to the left he is drawn with (beside).
static func beside(at: Vector2, f: Vector2, hand: int, fwd: float, left: float) -> Vector2:
	return Vector2(at.x + f.x * fwd + f.y * hand * left, at.y + f.y * fwd - f.x * hand * left)


## Where `p` is from him: (tiles before him, tiles to the left he is drawn with) (fromFigure).
static func from_figure(at: Vector2, f: Vector2, hand: int, p: Vector2) -> Vector2:
	var d := p - at
	return Vector2(d.x * f.x + d.y * f.y, (d.x * f.y - d.y * f.x) * hand)
