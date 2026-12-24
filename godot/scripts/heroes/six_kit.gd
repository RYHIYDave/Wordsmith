## THE FRAME THE SIX NEW HEROES SHARE (six.gd): what every hero's kit has (kit.gd) and besides
##   THE BIG MOVE   swipe and keep the thumb down. A CHARGE builds in three steps (BIG steps, 0.8, 1.6, 2.4 s), each heard and seen, and goes by
##     itself at `longest`; a CHANNEL pours for as long as it is held, `longest` at most. The thumb slid from where it came to rest turns the aim.
##     Let go before the first step it goes as soon as that step is reached. Its wait and its cost begin as it goes; grabbed, stunned or
##     frozen he loses it, and it is spent. WHO HOLDS IT (`hand`): "touch" (touch.gd), "onehand" (its thumb already lifted: the second step),
##     "pad" (pad.gd), "keys" (Space and the mouse), "" (nobody: a check, the game's own player: held for `hold_for` seconds).
##   A TAP OF SEVERAL BLOWS (`blow`, 0, 1, 2: three pictures one after the other, begun again after COMBO seconds of rest).
##   THE ROLL, and what his one stone turns it into (roll.gd: roll_kind, roll_begins, roll_goes, roll_ends).
##   HIS PICTURES by name where his own are baked (six_art.gd), else his stand-in's by its clips.
##   WHAT HE WEARS that counts (`worn`): {"k": 0 to 1, "n": how many, "of": of how many}, for his look, every frame.
## Each hero's script says only what is his: BIG, _tap, _hold, _go or _pour, worn.
extends "res://scripts/heroes/kit.gd"

const Six := preload("res://scripts/heroes/six.gd")
const Art := preload("res://scripts/heroes/six_art.gd")
const CYAN := "#9ff6ff"
const COMBO := 0.7
## (how far the thumb is slid before the aim follows it, and where the ring is at its furthest: game pixels)
const AIM_DEAD := 5.0
const AIM_FULL := 44.0

## the big move: {st: "hold" or "go", t, step, dir, far (0 to 1), let: let go}; {} none
var big := {}
var hand := ""
var hold_for := 2.45
var blow := -1
var _rest := 0.0
var _deny := 0.0
## (since his last roll was over; for what counts "right after a roll")
var since_roll := 99.0
var end_t := 0.0
## (for the checks)
var bigs := 0
var last_big := {}


## (a talent taken or undone: how many charges his moves hold)
func talents_changed() -> void:
	var more := more_charges()
	for i in more:
		if not h.by_mana() and max_charges[i] != int(more[i]):
			charges[i] = clampi(charges[i] + int(more[i]) - max_charges[i], 0, int(more[i]))
			max_charges[i] = int(more[i])


func _init(hero) -> void:
	super(hero, str(Six.OF[str(hero.cls)]["body"][3]))
	cls = str(hero.cls)
	# (of his stand-in's clips only those that are there)
	C = C.duplicate()
	var L := {}
	for q in C["lists"]:
		if C["lists"][q] != null:
			L[q] = C["lists"][q]
	C["lists"] = L


## His big move: {kind: "charge" or "channel", steps, longest, walk: his pace while he holds it (0 stands), turn: radians a second, aim: "line",
## "ring" (the thumb puts it) or "round"}
func BIG() -> Dictionary:
	return {"kind": "charge", "steps": [0.8, 1.6, 2.4], "longest": 4.0, "walk": 0.0, "turn": 9.0, "aim": "line"}


func worn() -> Dictionary:
	return {"k": 0.0, "n": 0, "of": 1}


func tell(s: String) -> void:
	if _deny <= 0.0:
		_deny = 0.8
		h._tell({"t": "text", "x": h.world.x, "y": h.world.y, "text": s, "color": CYAN})


func limit_changed() -> void:
	super()
	var more := more_charges()
	for i in more:
		if not h.by_mana():
			max_charges[i] = int(more[i])
			charges[i] = max_charges[i]


## (his own) A move that holds several charges: {move: how many}.
func more_charges() -> Dictionary:
	return {}


# =====================================================================================================================
# EACH STEP

func _step_own(dt: float) -> void:
	_deny = maxf(0.0, _deny - dt)
	since_roll += dt
	end_t = maxf(0.0, end_t - dt)
	_rest = _rest + dt if swing_t <= 0.0 else 0.0
	# (counted from when he could strike again: a slow weapon's three blows come one after the other too)
	if _rest > COMBO and attack.is_empty() and swing_t <= 0.0:
		blow = -1
	_goes_on(dt)


## (his own) What he keeps up besides.
func _goes_on(_dt: float) -> void:
	pass


func _act(dt: float, way: Vector2, hooked: bool) -> bool:
	if big.is_empty():
		return super(dt, way, hooked)
	h.auto_lunge = Vector2.INF
	h.auto_attack = false
	h.auto_whirl = false
	return _big_step(dt, way, hooked)


# =====================================================================================================================
# THE BIG MOVE

## (kit.gd _act, as it is asked for: swiped and kept down, A or Space held)
func _use_evasive(at: Vector2, way: Vector2) -> void:
	if not big.is_empty() or not move.is_empty():
		return
	if charges[2] < 1:
		return
	if h.mana < h.mana_of(2):
		h.no_mana()
		return
	var dir: Vector2 = at - h.world
	if dir.length() < 0.05:
		dir = way if way != Vector2.ZERO else h.face
	roll_breaks()
	big = {"st": "hold", "t": 0.0, "step": 0, "dir": dir.normalized(), "far": clampf(dir.length() / maxf(1.0, float(_def(2)["range"])), 0.12, 1.0), "let": false, "auto": hand == ""}
	_face(h.world + dir)
	_anim_t = 0.0
	h.sfx.play("equip", linear_to_db(0.7))
	h.last.dodge_surge(h.world)
	h._cast(2, str(_def(2)["kind"]), h.world, dir.normalized())
	_say({"t": "sixBig", "what": "begin", "x": h.world.x, "y": h.world.y})
	_big_begins()


func holding() -> bool:
	return not big.is_empty() and big["st"] == "hold"


## The thumb, the stick or the mouse aims it: `dir` a way on the floor, `far` 0 to 1 how far out (below 0: as it is).
func big_aim(dir: Vector2, far := -1.0) -> void:
	if not holding():
		return
	if dir.length() > 0.001:
		big["dir"] = dir.normalized()
	if far >= 0.0:
		big["far"] = clampf(far, 0.0, 1.0)


func big_let_go() -> void:
	if holding():
		big["let"] = true


func _hands(way: Vector2) -> void:
	var B := BIG()
	match hand:
		"keys":
			var to: Vector2 = h._pointer(way, float(_def(2)["range"])) - h.world
			big_aim(to, clampf(to.length() / maxf(1.0, float(_def(2)["range"])), 0.15, 1.0))
			if not Input.is_action_pressed("lunge"):
				big["let"] = true
		"onehand":
			if int(big["step"]) >= 2 or (B["kind"] == "channel" and float(big["t"]) >= float(B["longest"]) * 0.75):
				big["let"] = true
		"":
			if float(big["t"]) >= hold_for:
				big["let"] = true


## True while it is all he does; false where he may walk on (slowly: walk_slow).
func _big_step(dt: float, way: Vector2, hooked: bool) -> bool:
	var B := BIG()
	big["t"] = float(big["t"]) + dt
	if (hooked or not h.alive or h.frozen_t > 0.0) and not firm():
		_big_lost()
		return false
	if h.scene_pace > 0.0:
		# (a boss's entrance: put away, and not spent)
		big = {}
		hand = ""
		return false
	if big["st"] == "go":
		return _going(dt)
	_hands(way)
	var a: float = h.face.angle()
	var most: float = float(B["turn"]) * dt
	h._turn(Vector2.from_angle(a + clampf(wrapf((big["dir"] as Vector2).angle() - a, -PI, PI), -most, most)))
	if B["kind"] == "channel":
		_pour(dt, way)
		if big.is_empty():
			return true
		if (big["let"] and float(big["t"]) >= 0.25) or float(big["t"]) >= float(B["longest"]):
			_pay_big()
			_poured()
			big = {}
			hand = ""
			end_t = 0.3
		return true
	var n := 0
	for s in B["steps"]:
		if float(big["t"]) >= float(s) / charge_k() - 0.0001:
			n += 1
	if n > int(big["step"]):
		big["step"] = n
		h.sfx.play("trapSet", linear_to_db(0.5 + 0.2 * n))
		h.kick(0.8 * n)
		_say({"t": "sixBig", "what": "step", "n": n, "x": h.world.x, "y": h.world.y})
		_stepped(n)
	_charging(dt)
	if (big["let"] and n >= 1) or float(big["t"]) >= float(B["longest"]):
		h._turn(big["dir"])
		var step: int = big["step"]
		var spot := big_spot()
		big = {}
		hand = ""
		_pay_big()
		_send(step, spot)
		return big.has("st")
	return float(B["walk"]) <= 0.0


## (a talent may make him charge sooner)
func charge_k() -> float:
	return 1.0


func _pay_big() -> void:
	h.mana -= h.mana_of(2)
	charges[2] = maxi(0, charges[2] - 1)
	h.uses[2] += 1
	cd[2] = float(h.loadout.r(2)["cooldown"])
	full[2] = maxf(0.01, cd[2])
	h._time_word_sound(2)
	h._boons(2)
	bigs += 1


func _big_lost() -> void:
	_pay_big()
	big = {}
	hand = ""
	_say({"t": "sixBig", "what": "lost", "x": h.world.x, "y": h.world.y})
	_lost_it()


## It goes: his words' Twin sends it a second time a moment later, Echoes again and weaker.
func _send(step: int, spot: Vector2) -> void:
	var r: Dictionary = h.loadout.r(2)
	var from: Vector2 = h.world
	var way: Vector2 = h.face
	last_big = {"step": step, "spot": spot, "hits": 0}
	attack = {"skill": 2, "age": 0.0, "wind": 0.0, "t": go_secs(), "second": false}
	_anim_t = 0.0
	_say({"t": "sixBig", "what": "go", "n": step, "x": from.x, "y": from.y, "tx": spot.x, "ty": spot.y})
	_go(step, from, way, spot, float(r["count_dmg"]), true)
	for k in range(1, int(r["count"])):
		_after(0.2 * k, func() -> void: _go(step, from, way, spot, float(r["count_dmg"]), false))
	if float(r["echo"]) > 0.0:
		h._echo_of(2, str(_def(2)["kind"]), from, way, func() -> void: _go(step, from, way, spot, float(h.loadout.r(2)["echo"]), false))
	_used(2, from, way, 1.0, false)


## Where its ring lies: as far as the thumb puts it, no further than he can see.
func big_spot() -> Vector2:
	if big.is_empty():
		return h.world
	return _reach_point(h.world + (big["dir"] as Vector2) * maxf(1.0, float(big["far"]) * float(_def(2)["range"])), float(_def(2)["range"]))


## (his own) as it begins; at each step; every moment of the charge; as it is lost; it goes (`first`: by his own hand, not Twin's second or an
## echo); how long the pictures of its going are; a move of his own while it goes ("go": true while that is all he does); a channel's pouring,
## and its end.
func _big_begins() -> void:
	pass


func _stepped(_n: int) -> void:
	pass


func _charging(_dt: float) -> void:
	pass


func _lost_it() -> void:
	pass


func _go(_step: int, _from: Vector2, _way: Vector2, _spot: Vector2, _frac: float, _first: bool) -> void:
	pass


func go_secs() -> float:
	return 0.5


func _going(_dt: float) -> bool:
	big = {}
	return false


func _pour(_dt: float, _way: Vector2) -> void:
	pass


func _poured() -> void:
	pass


## (his own) Nothing pushes or grabs him now.
func firm() -> bool:
	return false


func roll_busy() -> bool:
	return super() or not big.is_empty()


func turns_to_walk() -> bool:
	return super() and big.is_empty()


func walk_slow() -> float:
	if holding():
		return float(BIG()["walk"])
	return super()


# =====================================================================================================================
# THE TAP AND THE HOLD

## (his own) How much faster than his weapon he strikes.
func tap_k() -> float:
	return 1.0


func _use_basic(at: Vector2) -> void:
	var r: Dictionary = h.loadout.r(0)
	var rate: float = maxf(0.3, float(r["rate"])) * h.attack_pace() * tap_k()
	if h.chill_t > 0.0:
		rate *= 1.0 - h.chill_k * 0.5
	swing_t = 1.0 / rate
	_face(at)
	blow = (blow + 1) % 3
	_rest = 0.0
	var wind: float = minf(float(_def(0)["windup"]) / h.tap_pace() / maxf(1.0, tap_k()), 0.4 / rate) * (float(h.m52.windup_k(0)) if h.m52 != null else 1.0)
	if str(_def(0)["kind"]) == "melee":
		swing_step = {"v": h.face * float(T["tune"]["swingStep"]), "t": float(T["tune"]["swingStepTime"]), "left": float(T["tune"]["swingStepTime"])}
	_begin(0, at, wind)
	attack["second"] = blow == 1
	attack["blow"] = blow


func _deliver(i: int, from: Vector2, to: Vector2, frac: float, primary: bool) -> void:
	var r: Dictionary = h.loadout.r(i)
	var kind := str(_def(i)["kind"])
	var way := to - from
	way = way.normalized() if way.length() >= 0.01 else h.face
	if i == 2:
		_go(maxi(1, int(last_big.get("step", 1))), from, way, from + way * from.distance_to(last_big.get("spot", from)), frac, false)
		return
	var each: float = frac * float(r["count_dmg"])
	h._cast(i, kind, from, way, not primary)
	if primary:
		h._time_word_sound(i)
	var b := maxi(0, blow)
	for k in int(r["count"]):
		var at_once := k == 0
		var make := func() -> void:
			var here: Vector2 = from if at_once or not primary else h.world
			if i == 0:
				_tap(b, here, way, to, each, k, primary)
			else:
				_hold(here, way, to, each, k, primary)
		if at_once:
			make.call()
		else:
			_after(0.13 * k, make)
	if primary and float(r["echo"]) > 0.0:
		h._echo_of(i, kind, from, way, func() -> void: _deliver(i, from, to, float(h.loadout.r(i)["echo"]), false))
	if primary:
		_used(i, from, way, frac, true)


## (his own) A blow of his tap (`n`: Twin's second is 1), and his hold.
func _tap(_blow: int, _from: Vector2, _way: Vector2, _to: Vector2, _frac: float, _n: int, _first: bool) -> void:
	pass


func _hold(_from: Vector2, _way: Vector2, _to: Vector2, _frac: float, _n: int, _first: bool) -> void:
	pass


# --- what they strike with, every blow by the game's own rules (hero.gd) ---

## Everyone awake or not that a blow can reach.
func foes() -> Array:
	if h.monsters == null:
		return []
	return h.monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.state != "rise" and not h.monsters.shut_in(m))


## The nearest one awake within `reach` of `at` that sees and can be hurt, but `but`; null none.
func near_to(at: Vector2, reach: float, but: Array = [], seen_from := true):
	var best = null
	var bd := reach
	for m in foes():
		if but.has(m) or m.state == "sleep" or not h.monsters.friend_hurts(m):
			continue
		var d: float = m.world.distance_to(at) - m.r
		if d <= bd and (not seen_from or h.monsters.friend_sees(at, m)):
			bd = d
			best = m
	return best


## A swing of move `i` (hero.gd _strike) at a reach and a width of its own.
func swing(i: int, from: Vector2, way: Vector2, frac: float, n: int, echo: bool, reach: float, cos_: float) -> void:
	var d := _def(i)
	var was := [d.get("arc", false), d.get("arcCos")]
	d["arc"] = true
	d["arcCos"] = cos_
	h._strike(i, from, way, frac, n, echo, reach)
	d["arc"] = was[0]
	d["arcCos"] = was[1]


## Everyone within `wide` of the line from `a` to `b` who is not in `had` yet, struck once by move `i`; how many. `land`: called with each.
func sweep(i: int, a: Vector2, b: Vector2, wide: float, frac: float, had: Array, land := Callable()) -> int:
	var n := 0
	for m in foes():
		if had.has(m):
			continue
		var p := Geometry2D.get_closest_point_to_segment(m.world, a, b)
		if m.world.distance_to(p) > wide + m.r:
			continue
		had.append(m)
		h.hit_monster(m, i, frac, had.size() > 3)
		if land.is_valid():
			land.call(m)
		n += 1
	h._break_props(i, b, wide)
	if n > 0:
		h._landed_on(i)
		last_big["hits"] = int(last_big.get("hits", 0)) + n
	return n


## A shot of move `i` (kit.gd shots).
func shoot(i: int, from: Vector2, u: Vector2, reach: float, frac: float, hit: Array, k := 0, volley := false, more := {}) -> Dictionary:
	var r: Dictionary = h.loadout.r(i)
	var def := _def(i)
	var sp: float = float(r["proj_speed"]) if float(r.get("proj_speed", 0.0)) > 0.0 else float(def["speed"])
	var p := {"x": from.x + u.x * 0.4, "y": from.y + u.y * 0.4, "vx": u.x * sp, "vy": u.y * sp, "r": minf(0.6, float(def["radius"]) * float(r["size"])), "dist": reach,
		"dmg": frac, "element": Words.look_el(r["element"]), "pierce": bool(r["pierce"]), "hit": hit, "volley": volley, "skill": i, "trail": 0.0,
		"words": h.loadout.wfronts(i), "age": 0.0, "n": k, "flown": 0.0, "look": "spell"}
	p.merge(more, true)
	shots.append(p)
	return p


# --- what his talents are made of ---

## `share` of his attack damage as one flat blow, on the average, as his cards say it.
func of_attack(share: float) -> float:
	return h.avg_hit(0, share) / float(_def(0)["dmg"])


## `share` of attack damage over `secs`, the game's own Burn, and its own bleeding.
func alight(m, share: float, secs := 3.0) -> void:
	if not m.dead:
		m.set_alight(of_attack(share) / secs, secs)


func cut(m, share: float, secs := 3.0) -> void:
	if not m.dead and h.last != null:
		h.last.bleed_monster(m, of_attack(share) / secs, secs)


## Whether `m` is winding up a blow, or charging: the plain ones by their state, those with moves of their own (state "act": act1/act1.gd) till the
## moment theirs lands.
func about_to_strike(m) -> bool:
	if m.state in ["windup", "charge"]:
		return true
	if m.state != "act" or m.h2 == null or m.h2.get("act") == null or not m.h2.has_method("acts"):
		return false
	var a: Dictionary = m.h2.act
	var hit = m.h2.acts()[int(a.get("i", 0))].get("hit")
	return (hit is float or hit is int) and float(a.get("t", 0.0)) < float(hit)


func slow(m, by: float, secs := 2.0) -> void:
	if m.dead:
		return
	m.still_k = maxf(m.still_k if m.still_t > 0.0 else 0.0, by)
	m.still_t = maxf(m.still_t, secs)


func heal(share: float) -> void:
	h.heal_flat(h.max_life * share)


## Dragged `far` toward him, never into him. Not a boss.
func pull(m, far: float) -> void:
	var d: Vector2 = h.world - m.world
	far = minf(far, d.length() - m.r - 0.6)
	if m.dead or m.boss or far <= 0.05:
		return
	var v := d.normalized() * far / 0.16
	m.thrown = {"vx": v.x, "vy": v.y, "t": 0.16}


## One nearly dead is killed at once. Not a boss.
func finish_off(m, below: float, i := 0) -> bool:
	if m.dead or m.boss or m.life >= m.max_life * below:
		return false
	m.damage(m.life + 1.0, str(h.loadout.r(i)["element"]), false, true, [], false, false, i)
	return true


## Lightning on `n` others near `m`, `share` of attack damage each.
func bolts(from: Vector2, n: int, reach: float, share: float, i: int, but: Array = []) -> void:
	var had: Array = but.duplicate()
	for q in n:
		var o = near_to(from, reach, had)
		if o == null:
			return
		had.append(o)
		_say({"t": "sixBolt", "x": from.x, "y": from.y, "tx": o.world.x, "ty": o.world.y})
		h.hit_monster(o, i, share / float(_def(i)["dmg"]), true)


## (hero.gd: Dread's place, how much more he does to `m`; the demon's guard's, how much of a blow reaches him)
func dread_k(m) -> float:
	return more_to(m)


func more_to(_m) -> float:
	return 1.0


func demon_guard() -> float:
	return guard()


func guard() -> float:
	return 1.0


# =====================================================================================================================
# THE ROLL (roll.gd): his one stone turns it

func roll_kind() -> String:
	return ""


## `mv`: roll.gd's own {from, to, t, dur, safe, dir, hit}
func roll_begins(_mv: Dictionary) -> void:
	pass


func roll_goes(_mv: Dictionary, _dt: float) -> void:
	pass


func roll_ends(_mv: Dictionary) -> void:
	pass


func rolled() -> void:
	since_roll = 0.0
	blow = -1


# =====================================================================================================================
# HIS PICTURES

func own() -> bool:
	return h.art != null and h.art.get("lists") != null


## [list, frame] of a list by name, `t` seconds into it, held on its last or gone round (`loop`); [] where there is none.
func named(n: String, t: float, loop := false, wind := -1.0) -> Array:
	var a = h.art
	n = a.nearest_to(n)
	if n == "":
		return []
	var L: Dictionary = a.lists[n]
	var count: int = L["n"]
	var f := 0
	if wind >= 0.0 and L["hit"] != null:
		f = attack_frame({"fps": L["fps"], "hit": L["hit"]}, t, wind, float(attack.get("pace", 1.0)))
	elif L["loop"] != null and loop:
		f = held_frame({"fps": L["fps"], "n": count, "loop": L["loop"]}, t)
	else:
		f = floori(maxf(0.0, t) * float(L["fps"]) + 1e-6)
	_shown = [n, posmod(f, count) if loop and L["loop"] == null else clampi(f, 0, count - 1)]
	return [Art.number(n), _shown[1]]


var _shown: Array = ["stand", 0]
var _habit := {"t": 0.0, "wait": 6.0, "n": ""}


## Where his weapon's point is now, screen pixels from his foot (his own pictures say it), or Vector2.INF.
func tip() -> Vector2:
	if not own():
		return Vector2.INF
	var p: Vector2 = h.art.tip(_shown[0], h._side, _shown[1])
	return p * 2.0 if p != Vector2.INF else p


func picture(side: int) -> Array:
	return _by_name() if own() else _stand_in(side)


func _by_name() -> Array:
	var moving := _way_of() >= 0
	if not h.alive:
		var f := named("fall", h._down_for)
		return f if not f.is_empty() else named("struck_f", h._down_for)
	if holding():
		var B := BIG()
		var t: float = big["t"]
		if B["kind"] == "channel":
			var into: float = _secs("big_in")
			return named("big_in", t) if t < into and h.art.lists.has("big_in") else named("big_on", t - into, true)
		if moving and h.art.lists.has("big_walk"):
			return named("big_walk", h.walked / float(h.walk_pace() if h.has_method("walk_pace") else 4.6), true)
		var s: int = big["step"]
		return named("big_in", t) if s == 0 else named("big_%d" % s, t - float(B["steps"][s - 1]), true)
	if not channel.is_empty():
		return named("hold_on", float(channel["t"]), true)
	if not attack.is_empty():
		var s: int = attack["skill"]
		if s == 2:
			return named("big_go", float(attack["age"]))
		if s == 1:
			return named("hold_end", let_go_t) if let_go_t >= 0.0 else named("hold", float(attack["age"]), false, float(attack["wind"]))
		return named("tap%d" % (maxi(0, int(attack.get("blow", 0))) + 1), float(attack["age"]), false, float(attack["wind"]))
	if end_t > 0.0 and h.art.lists.has("big_end"):
		return named("big_end", 0.3 - end_t)
	if moving:
		var n: int = h.art.lists.get("run", {"n": 1})["n"]
		var stride: float = float(h.art.lists.get("run", {}).get("stride", 0.0))
		_shown = ["run", posmod(roundi(h.walked / stride * n) if stride > 0.0 else floori(_anim_t * float(h.art.lists["run"]["fps"])), n)]
		return [Art.number("run"), _shown[1]]
	# (standing, a small habit now and then)
	var L: Dictionary = h.art.lists
	if _habit["n"] != "" and _anim_t - float(_habit["t"]) < _secs(_habit["n"]):
		return named(_habit["n"], _anim_t - float(_habit["t"]))
	if _habit["n"] != "" or _anim_t < float(_habit["t"]):
		_habit = {"t": _anim_t, "wait": 5.0 + randf() * 5.0, "n": ""}
	elif _anim_t - float(_habit["t"]) > float(_habit["wait"]):
		var k: Array = ["stand2", "stand3"].filter(func(x): return L.has(x))
		if not k.is_empty():
			_habit = {"t": _anim_t, "wait": 0.0, "n": k.pick_random()}
	return named("stand", _anim_t, true)


func _secs(n: String) -> float:
	var L = h.art.lists.get(n)
	return float(L["n"]) / float(L["fps"]) if L != null else 0.0


## His stand-in: the big move his slow attack's pictures, wound up as he charges, held, and let go.
func _stand_in(side: int) -> Array:
	var c = C["lists"].get("20")
	if holding():
		var n: int = h.art.count(side, 20)
		var at: int = floori(float(c["hit"]) * float(c["fps"])) - 1 if c != null and c["hit"] != null else 6
		if BIG()["kind"] == "channel":
			return [20, floori(float(big["t"]) * 40.0) % maxi(1, n)]
		return [20, clampi(roundi(minf(1.0, float(big["t"]) / 2.4) * at), 0, maxi(0, n - 1))]
	if not attack.is_empty() and int(attack["skill"]) == 2 and c != null:
		return [20, clampi(floori((float(c["hit"]) + float(attack["age"])) * float(c["fps"])), 0, h.art.count(side, 20) - 1)]
	return super.picture(side)


## [list, picture, wide, tall, seen] as he rolls, `k` of the way through it (roll.gd look); [] the plain way.
func roll_picture(k: float) -> Array:
	if not own() or not h.art.lists.has("roll"):
		return []
	var n: int = h.art.lists["roll"]["n"]
	return [Art.number("roll"), clampi(floori(k * n), 0, n - 1), 1.0, 1.0, 1.0]


## His fall drawn, where it is: it stays, and only its last goes (hero.gd).
func fall_alpha(t: float) -> float:
	if own() and h.art.lists.has("fall"):
		return clampf(1.0 - (t - _secs("fall") - 0.8), 0.0, 1.0)
	return clampf(1.0 - t, 0.0, 1.0)


func _clear_own() -> void:
	big = {}
	hand = ""
	end_t = 0.0
	_gone()


## (his own) What he left in the place he is leaving.
func _gone() -> void:
	pass
