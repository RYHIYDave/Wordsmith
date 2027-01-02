## THE ASSASSIN (six.gd; the frame he shares, six_kit.gd). One way of playing: quick cuts that count up, then all of them paid at once.
##   TAP, STAB            100%, reach 2.5, a mark for each that lands, eight at most on one, all gone 4 s after the last. WHEN ONE DIES ITS MARKS LEAP to the
##                        nearest (`_leap`; the blow that killed it left its mark too): in a crowd the count climbs from body to body. Nobody near: they hang
##                        where it fell till their time is up, for whoever comes first (`loose`).
##   HOLD, THE LAST ONE   he is behind the marked enemy (5 tiles) and its marks are paid, 60% each; with no marks about, behind the nearest and one stab.
##                        MARKS TO SPARE (`_chain`): one mark fells one of the rabble, a big one takes as many as it needs, and for each that is left he steps
##                        on to the next, a tenth of a second a step: the nearest that lies the way he points, never further than 5 tiles from where he
##                        began; the last at the crowd's edge, so that it brings him out. Nothing hurts him from the first step till a quarter second after
##                        the last (less after fewer than four). Those he has gone through stand as they stood (monster.gd `cut_still`) till he flicks his blades: then they fall, one after
##                        another. He may move again the moment he has stopped. Into a boss all of them go, as ever.
##   BIG, JUGGLING        a charge: 3, 6, 9 knives in a fan, wide at the first step and narrow at full, 8 tiles, 60% and a mark each; they stick
##                        0.6 s, then tear back to him, 60% again to everybody between.
##   THE ROLL TURNED      (asthrough) through enemies, a mark on each he passes.
extends "res://scripts/heroes/six_kit.gd"

static var N := {"most": 8, "last": 4.0, "each": 0.6, "knives": [3, 6, 9], "fan": [70.0, 48.0, 28.0], "far": 8.0, "dmg": 0.6, "speed": 20.0, "stick": 0.6, "wide": 0.35, "roll": 0.9,
	"leap": 6.0, "gather": 1.5, "step": 0.1, "stride": 1.5, "out": 5.0, "safe": 0.25, "flick": 0.2, "row": 0.055, "still": 3.0, "vanish": 5.0}
## his ways through somebody, one after another
const STEPS := ["step_low", "step_over", "step_round", "step_up"]

## the monster's instance id -> {m, n, t}
var marks := {}
## {x, y, dir, left, st: "out", "in" (stuck) or "home", t, m: in whom, frac, had}
var knives: Array = []
var stabs := 0
## (Behind You: how many of his next stabs are the harder)
var _sharp := 0
var paid := {}
## marks with nobody to go to: {at, n, t}
var loose: Array = []
## marks on their way from one to the next, for the eye: {from, m, n, t} (they count already)
var leaps: Array = []
const LEAP_FOR := 0.2
## those he has gone through and who stand yet: {m, t: till it falls, way, frac, i}
var cut_ones: Array = []
var _bang := {}
## (Vanish: how long till it can happen again)
var _vanish := 0.0
## (for the checks: how long each chain was, how many it felled, seconds from the hold to the last step)
var chains: Array = []


## HIS OWN UNIQUES (new_uniques.gd; off, there is none of them to wear): assassin_own.gd; null as long as he has worn none.
var own_u = null
func wears(id: String) -> bool:
	if h.uniques == null or h.uniques.worn.is_empty() or not h.uniques.wears(id):
		return false
	if own_u == null:
		own_u = preload("res://scripts/heroes/assassin_own.gd").new(self)
	return true


## How much longer a word makes what move `i` of his leaves (Lasting, Fleeting).
func long_k(i: int) -> float:
	return float(h.loadout.r(i)["last"])


## Whether he is seen drawn new now (first/assassin.gd).
func large() -> bool:
	return h.first != null and h.first.has_method("through")


## STAB IS A COMBO OF FOUR, drawn new (his pick, 30 December 2026): three cuts in a blink, then both daggers in together and ripped apart; else three, as it was.
func chain() -> int:
	return 4 if large() else 3


## (class_words.gd: FINISHER on his tap, drawn new) Whether the blow he is at is his last.
func combo_ends():
	return blow == chain() - 1


## How long each of the four takes, as a share of what one took: in all as long as four took. And how much longer than one wind-up his are: the first out of his stillness, the fourth with both arms far back
## (the second and the third are wound up out of the blow before: src/art/first/assassin_moves.ts COMBO).
const TEMPO := [0.78, 0.64, 0.78, 1.8]
const WIND := [1.667, 1.0, 1.0, 2.0]
func _use_basic_as(at: Vector2) -> void:
	super._use_basic(at)
	if not large():
		return
	swing_t *= float(TEMPO[clampi(blow, 0, 3)])
	# (his blades are long: he steps up to them and no further, so that nobody is pushed along by his body)
	for m in foes():
		var d: Vector2 = m.world - h.world
		if d.length() < 1.15 + m.r + float(T["tune"]["swingStep"]) * 1.0 and d.dot(h.face) > 0.0:
			var room_: float = maxf(0.0, d.length() - m.r - 1.0)
			swing_step["v"] = h.face * minf((swing_step["v"] as Vector2).length(), room_)
	if not windup.is_empty():
		var more: float = float(windup["t"]) * (float(WIND[clampi(blow, 0, 3)]) - 1.0)
		windup["t"] = float(windup["t"]) + more
		attack["wind"] = float(attack["wind"]) + more
		attack["t"] = float(attack["t"]) + more


func tap_sound(b: int) -> int:
	return [1, 2, 1, 3][b] if chain() == 4 else super(b)


func marks_on(m) -> int:
	return int(marks.get(m.get_instance_id(), {}).get("n", 0)) if m != null and is_instance_valid(m) else 0


func most() -> int:
	return int(N["most"]) + (2 if h.has("asten") else 0)


func mark(m, by := 1) -> void:
	if m == null or not is_instance_valid(m):
		return
	if m.dead:
		# (it died of the blow that left it: with all it had they leap on)
		var had := marks_on(m)
		marks.erase(m.get_instance_id())
		_leap(m, had + by)
		return
	var e: Dictionary = marks.get(m.get_instance_id(), {"m": m, "n": 0, "t": 0.0})
	e["n"] = mini(most(), int(e["n"]) + by)
	e["t"] = last_for()
	marks[m.get_instance_id()] = e


## THE MARKS OF ONE THAT DIED leap to the nearest one standing.
func _leap(m, n_: int) -> void:
	if n_ <= 0:
		return
	# (the nearest; one that carries some already, if it stands hardly further off: they gather)
	var o = null
	var least := INF
	for q in foes():
		if q == m or q.state == "sleep" or not h.monsters.friend_hurts(q) or not h.monsters.friend_sees(m.world, q):
			continue
		var d: float = q.world.distance_to(m.world) - q.r
		if d > float(N["leap"]):
			continue
		# (never to one who is full while there is another: they would be lost on it)
		var k := marks_on(q)
		d += 99.0 if k >= most() else (-float(N["gather"]) if k > 0 else 0.0)
		if d < least:
			least = d
			o = q
	if o == null:
		loose.append({"at": m.world, "n": mini(most(), n_), "t": last_for()})
		return
	mark(o, n_)
	leaps.append({"from": m.world, "m": o, "n": n_, "t": 0.0})


## (those still in the air are not on it yet, for the eye)
func seen_on(m) -> int:
	var k := marks_on(m)
	for q in leaps:
		if q["m"] == m:
			k -= int(q["n"])
	return maxi(0, k)


func foes() -> Array:
	return super().filter(func(m): return not is_cut(m))


func is_cut(m) -> bool:
	return cut_ones.any(func(q): return q["m"] == m)


func told_chains() -> Array:
	return chains


func last_for() -> float:
	return (float(own_u.N["last"]) if wears("asslow") else float(N["last"])) + (3.0 if h.has("aslong") else 0.0)


func tap_k() -> float:
	return 1.35 * (1.15 if h.has("asquick") else 1.0)


## (Thick Blood: each mark on it)
func more_to(m) -> float:
	return (1.0 + 0.02 * marks_on(m) if h.has("asthick") else 1.0) * (own_u.more_to(m) if own_u != null else 1.0)


func catches(_by: Vector2, _raw: float) -> bool:
	return h.has("asslip") and randf() < 0.12


## (THE ROLL IS FREE, roll.gd FREE: GONE, a hit he rolled through and they cannot see him; VANISH, the same for a kill with The Last One; FIRST CUT, a stab at one who cannot:
## unseen.gd)
const Unseen := preload("res://scripts/unseen.gd")
func rolls_free() -> bool:
	return Aimed.FreeWords.on()


func _vanish_for(secs: float) -> void:
	if h.unseen == null:
		h.unseen = Unseen.new(h)
	h.unseen.vanish(secs)
	# (its end, the breath cut off, as his shade goes: assassin_look.gd _gone_from)
	snd_part("as_gone", 0.0, 0.05)
	_say({"t": "asGone", "x": h.world.x, "y": h.world.y})


func rolled_through(_src) -> void:
	if h.has("asshadow"):
		_vanish_for(1.5)


## Whether `m` cannot see him: he is gone, or it has not noticed him yet.
func blind(m) -> bool:
	return m != null and (m.state == "sleep" or h.unseen != null and h.unseen.lost(m) or own_u != null and own_u.takes(m))


func rolled() -> void:
	super()
	if h.has("asshadow") and not rolls_free():
		h._invuln = maxf(h._invuln, 0.5)


func on_kill(m) -> void:
	if m.last_skill == 1 and wears("assheaths"):
		own_u.load_knife(int(own_u.N["a_kill"]))
	if h.has("asspread") and m.poison_t > 0.0:
		for o in foes():
			if o != m and o.world.distance_to(m.world) <= 2.5 + o.r:
				# (as much as the dead one carried, and no more: laid as a dose, each death beside it piled the whole of a stack on it again)
				if o.poison_t <= 0.0 or o.poison_dps < m.poison_dps:
					o.dose(1.0, 4.0)
					o.poison_dps = m.poison_dps
					o.poison_n = maxi(o.poison_n, m.poison_n)
				o.poison_t = maxf(o.poison_t, 4.0)
	if m.last_skill == 1 and h.has("asvanish") and _vanish <= 0.0:
		_vanish = float(N["vanish"])
		if rolls_free():
			_vanish_for(2.0)
			return
		h._invuln = maxf(h._invuln, 1.0)
		if h.roll != null:
			h.roll.cd = 0.0


func _goes_on(dt: float) -> void:
	if h.uniques != null and not h.uniques.worn.is_empty() or own_u != null:
		_own_goes_on(dt)
	_vanish = maxf(0.0, _vanish - dt)
	for id in marks.keys():
		# (a leap in this very loop may have taken it)
		if not marks.has(id):
			continue
		var e: Dictionary = marks[id]
		e["t"] = float(e["t"]) - dt
		if not is_instance_valid(e["m"]) or float(e["t"]) <= 0.0:
			marks.erase(id)
		elif e["m"].dead:
			marks.erase(id)
			_leap(e["m"], int(e["n"]))
	for q in leaps:
		q["t"] = float(q["t"]) + dt
	leaps = leaps.filter(func(q): return float(q["t"]) < LEAP_FOR and is_instance_valid(q["m"]) and not q["m"].dead)
	for i in range(loose.size() - 1, -1, -1):
		var q: Dictionary = loose[i]
		q["t"] = float(q["t"]) - dt
		# (how long since he fell: for the eye they are gone with him, assassin_look.gd GONE_IN)
		q["age"] = float(q.get("age", 0.0)) + dt
		var o = near_to(q["at"], float(N["leap"])) if float(q["t"]) > 0.0 else null
		if o != null:
			mark(o, int(q["n"]))
			leaps.append({"from": q["at"], "m": o, "n": int(q["n"]), "t": 0.0})
		if o != null or float(q["t"]) <= 0.0:
			loose.remove_at(i)
	_falls(dt)
	_knives_go(dt)


## (his own uniques, each step; and whom they fool: hero.gd `lure`, monsters.gd)
func _own_goes_on(dt: float) -> void:
	if own_u == null:
		for id in h.uniques.worn:
			if preload("res://scripts/heroes/new_uniques.gd").ALL.has(id):
				wears(id)
	if own_u != null:
		h.lure = own_u
		own_u.step(dt)


## HIS STAB GOES FOR THE ONE THAT IS MARKED, where it is within his reach and not aside of where he points: so the count climbs, and does not begin anew beside it.
func _use_basic(at: Vector2) -> void:
	# (HELD BREATH: all four at once are made as the last of them)
	if own_u != null and own_u.all_four():
		_four = true
		blow = chain() - 2
	var to: Vector2 = at - h.world
	var best = null
	var most_ := 0
	for m in foes():
		var d: Vector2 = m.world - h.world
		if marks_on(m) > most_ and d.length() <= float(_def(0)["range"]) + m.r and (to.length() < 0.1 or d.length() < 0.1 or d.normalized().dot(to.normalized()) > 0.3) and h.monsters.friend_sees(h.world, m):
			most_ = marks_on(m)
			best = m
	_use_basic_as(best.world if best != null else at)


var _four := false
func _tap(b: int, from: Vector2, way: Vector2, to: Vector2, frac: float, n: int, first: bool) -> void:
	var p: Array = [1.0, 0]
	if own_u != null and first and n == 0:
		p = own_u.first_stab()
		if _four:
			_four = false
			own_u.count["four"] += 1
			frac *= float(own_u.N["four"])
			_say({"t": "asFour", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y})
			for q in chain() - 1:
				_stabs(q, from, way, to, frac * float(p[0]), n, first, int(p[1]))
				p = [1.0, 0]
	if int(p[1]) > 0:
		var at: Vector2 = from + way * 1.5
		_say({"t": "asFirst", "x": at.x, "y": at.y})
	_stabs(b, from, way, to, frac * float(p[0]), n, first, int(p[1]))
	# (SHEARS: the last of them, and FINISHER's again of it, pays the marks round him)
	if b == chain() - 1 and wears("asshears"):
		own_u.shears(frac)


func _stabs(b: int, from: Vector2, way: Vector2, _to: Vector2, frac: float, n: int, first: bool, more_marks: int) -> void:
	var m = h.monsters.strike_target(from, way, float(_def(0)["range"]) * float(h.loadout.r(0)["size"])) if h.monsters != null else null
	var life0: float = m.life if m != null else 0.0
	var blind_: bool = rolls_free() and blind(m)
	if _sharp > 0 and h.has("asbehind"):
		frac *= 1.4
		_sharp -= 1 if first and n == 0 else 0
	h._strike(0, from, way, frac, n, not first, float(_def(0)["range"]))
	# (EVERY THIRD STAB throws one: of a combo of four it is counted for itself)
	if h.has("asthrow") and (b == 2 if chain() == 3 else first and n == 0 and stabs % 3 == 2):
		shoot(0, from, way, 6.0, 0.6 * frac, [], 0, false, {"r": 0.3, "vx": way.x * 18.0, "vy": way.y * 18.0})
	stabs += 1 if chain() == 3 or first and n == 0 else 0
	_say({"t": "asStab", "x": from.x, "y": from.y, "dx": way.x, "dy": way.y, "hand": b})
	if m != null and is_instance_valid(m) and (m.dead or m.life < life0):
		mark(m, maxi(more_marks, 3 if h.has("asfirst") and (blind_ if rolls_free() else since_roll <= 1.0) else 1))
		if h.has("asfirst") and not rolls_free():
			since_roll = 99.0
		if h.has("asvenom") and not m.dead:
			m.dose(of_attack(0.25) / 4.0, 4.0)
			if h.has("asnumb"):
				slow(m, 0.2, 4.0)


## (THE LAST ONE pressed again and again: each is seen out before the next, as a stab after it waits for it (kit.gd). Cut short by the next, it came every 0.13 of a second, and
## the 0.12 in which nothing touches him behind his enemy became always: he stood before a boss of level 2 unhurt, and felled him in 15 seconds.)
func _use_skill(i: int, at: Vector2) -> void:
	if i == 1 and windup.is_empty() and not attack.is_empty() and int(attack["skill"]) == 1 and float(attack["t"]) > 0.0:
		queued = {"tx": at.x, "ty": at.y, "t": 0.4}
		return
	super(i, at)


func _hold(from: Vector2, _way: Vector2, to: Vector2, frac: float, n: int, first: bool) -> void:
	if n > 0 or not first:
		# (Twin's and Echo's: once more at the one he stands behind)
		var o = paid.get("m")
		if o != null and is_instance_valid(o) and not o.dead:
			h.hit_monster(o, 1, frac * float(paid["frac"]), true)
		return
	var reach: float = float(_def(1)["range"])
	var best = null
	var score := -INF
	for m in foes():
		if m.world.distance_to(from) - m.r > reach or m.state == "sleep" or not h.monsters.friend_hurts(m) or not h.monsters.friend_sees(from, m):
			continue
		# (the most marks, then the nearest to where he aims)
		var s: float = marks_on(m) * 10.0 - m.world.distance_to(to)
		if s > score:
			score = s
			best = m
	if best == null:
		tell("Nobody near")
		return
	if wears("ascloak"):
		own_u.leaves(from)
	if wears("assheaths"):
		own_u.load_knife()
	var k := marks_on(best)
	marks.erase(best.get_instance_id())
	if k > 0 and _needs(best, k) < k or k > 0 and best.rabble:
		_chain(best, k, frac, to)
		return
	var left_: Vector2 = h.world
	_behind(best, k > 0)
	var fr: float = k * float(N["each"]) if k > 0 else 1.0 / float(_def(1)["dmg"])
	# (the move's own share is one mark's)
	if k > 0:
		fr = float(k)
	paid = {"m": best, "n": k, "frac": fr}
	# (with his own pictures the stab lands a moment after he is there: hold_end's blow)
	var late: float = float(h.art.lists["hold_end"]["hit"]) if own() and h.art.lists.has("hold_end") else 0.0
	if large():
		# (THROUGH THE SHADOW: it darts along the floor first, and with marks to spend nothing touches him till the blade is in)
		late = h.first.late()
		h.first.through(left_, h.world, late)
		h.glide_from(left_, h.world)
		if k > 0:
			h._invuln = maxf(h._invuln, late)
	if late <= 0.0:
		_pays(best, k, fr, frac, from)
		return
	_tail = {"n": "hold_end", "at": _clock + late}
	_after(late, func() -> void: _pays(best, k, fr, frac, from))


func _pays(best, k: int, fr: float, frac: float, from: Vector2) -> void:
	if not is_instance_valid(best) or best.dead or not h.alive:
		return
	var at: Vector2 = best.world
	h._tell({"t": "swing", "x": h.world.x, "y": h.world.y, "dx": h.face.x, "dy": h.face.y, "reach": 1.6, "el": h.loadout.r(1)["element"], "words": h.loadout.wfronts(1), "n": 0, "echo": false})
	h.hit_monster(best, 1, frac * fr, false)
	if float(h.loadout.r(1)["through"]) > 0.0 and h.last != null:
		h.last.pierce_on(1, best, at, h.face, frac * fr * float(h.loadout.r(1)["through"]))
	h._landed_on(1)
	h._break_props(1, at, 0.9)
	h.city.pull_in(1, at, 0.0, true)
	h._wake(1, at, 1.0, frac * fr)
	if h.has("asblack") and is_instance_valid(best) and not best.dead and best.poison_t > 0.0:
		best.damage(maxf(1.0, best.poison_dps * best.poison_t), "poison", false, false, [], true, false, 1)
		best.poison_t = 0.0
	_sharp = 3
	if h.has("asburst") and k >= 8:
		h._blast(1, at, 2.5, 1.5 / float(_def(1)["dmg"]), "blast", false, -4.0, 0, false, [best])
	if h.has("asagain") and k > 0:
		mark(best, 3)
	snd("as_paid_all" if k > 3 else "as_paid", "power" if k > 3 else "hit", linear_to_db(0.8))
	h.kick(0.5 + 0.35 * k)
	_say({"t": "asPaid", "x": at.x, "y": at.y, "n": k, "fx": from.x, "fy": from.y})


## Behind `m`: beyond it from where he came, else at its side, else where he is. (`paid_for`: with marks to spend; only then does nothing touch him for that moment.)
func _behind(m, paid_for := true) -> void:
	var u: Vector2 = (m.world - h.world).normalized() if m.world.distance_to(h.world) > 0.01 else h.face
	for a in [0.0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9]:
		var p: Vector2 = m.world + u.rotated(a) * (m.r + (1.1 if large() else 0.75))
		if h._clear(p.x, p.y) and h.monsters.sees(m.world, p):
			h.world = p
			break
	if paid_for:
		h._invuln = maxf(h._invuln, 0.12)
	_face(m.world)


# --- FROM ONE TO THE NEXT ---

## So many of `left` marks and this one is down (by what a mark's blow does on the average; what luck leaves standing is finished: `_falls`); all of them if they are not
## enough, and for a boss.
func _needs(m, left: int) -> int:
	if m.rabble:
		return 1
	if m.boss:
		return left
	return clampi(ceili(m.life / _one_mark()), 1, left)


func _one_mark() -> float:
	return maxf(1.0, h.avg_hit(1, 1.0) * float(move.get("frac", 1.0)))


func _chain(best, k: int, frac: float, to: Vector2) -> void:
	var from: Vector2 = h.world
	var aim: Vector2 = (to - from).normalized() if to.distance_to(from) > 0.3 else h.face
	paid = {}
	attack = {}
	_tail = {}
	move = {"kind": "chain", "from": from, "aim": aim, "all": k, "left": k, "t": 0.0, "i": 0, "next": best, "way": Vector2.ZERO, "frac": frac, "pic": STEPS[0]}
	_step_on()


func _move_step(dt: float) -> void:
	if str(move.get("kind", "")) != "chain":
		super(dt)
		return
	move["t"] = float(move["t"]) + dt
	while not move.is_empty() and float(move["t"]) >= float(N["step"]) - 1e-6:
		move["t"] = float(move["t"]) - float(N["step"])
		var o = _next_one() if int(move["left"]) > 0 and h.alive else null
		if o == null:
			_chain_ends()
			return
		move["next"] = o
		_step_on()


## Whom he may step on to: awake, within `out` of where he began, in sight from where he stands.
func _may_go() -> Array:
	var from: Vector2 = move["from"]
	return foes().filter(func(m): return m.state != "sleep" and m.world.distance_to(from) - m.r <= float(N["out"]) and h.monsters.friend_hurts(m) and h.monsters.friend_sees(h.world, m))


func _next_one():
	var from: Vector2 = move["from"]
	var aim: Vector2 = move["aim"]
	var all := _may_go()
	if all.is_empty():
		return null
	# (marks enough for every one of them: the light ones first, and it ends at the big one)
	var light := all.filter(func(m): return _needs(m, int(move["left"])) == 1)
	if light.size() > 0 and light.size() < all.size() and all.reduce(func(k, m): return k + _needs(m, 99), 0) <= int(move["left"]):
		all = light
	# THE LAST ONE OF ALL stands at the edge, where the fewest stand beyond it; till then he keeps off it, and drifts that way
	var edge = all[0]
	var least := INF
	var mid := Vector2.ZERO
	for m in all:
		mid += m.world / all.size()
	# (and those further off who are coming; and those he has gone through, who stand there yet: he is to be beyond them too)
	var others := foes()
	var through: Array = cut_ones.map(func(q): return q["m"]).filter(func(m): return is_instance_valid(m))
	for m in through:
		mid += (m.world - mid) / (all.size() + through.size())
	for m in all:
		var out: Vector2 = (m.world - mid).normalized() if m.world.distance_to(mid) > 0.05 else aim
		var spot: Vector2 = m.world + out * 1.3
		var v: float = -0.35 * out.dot(aim) + 0.12 * m.world.distance_to(h.world)
		for o in others:
			if o != m:
				v += clampf((2.8 - o.world.distance_to(spot)) * 0.8, 0.0, 1.5)
		for o in through:
			v += clampf((2.4 - o.world.distance_to(spot)) * 0.6, 0.0, 1.0)
		v -= 0.3 * spot.distance_to(mid)
		if not h._clear(spot.x, spot.y):
			v += 2.0
		v += minf(3.0, 0.5 * (_needs(m, int(move["left"])) - 1))
		if v < least:
			least = v
			edge = m
	if int(move["left"]) == 1 or all.size() == 1:
		return edge
	var best = null
	var score := INF
	for m in all:
		if m == edge:
			continue
		var d: Vector2 = m.world - h.world
		var far := d.length()
		# (a stride and a half at the least, where there is one so far: in a throng the very next one stands so close that nobody would see him go)
		var v: float = maxf(far, float(N["stride"])) * (1.35 - 0.55 * (d / far).dot(aim) if far > 0.05 else 1.0) + 2.0 * maxf(0.0, float(N["stride"]) - far) + 0.25 * m.world.distance_to(edge.world)
		# (a big one is in the way only where nobody lighter is about as near)
		v += minf(4.0, 0.8 * (_needs(m, int(move["left"])) - 1))
		if v < score:
			score = v
			best = m
	return best


func _step_on() -> void:
	var m = move["next"]
	var was: Vector2 = h.world
	var pay := _needs(m, int(move["left"]))
	var dies: bool = m.rabble or not m.boss and m.life <= pay * _one_mark() + 0.01
	move["left"] = int(move["left"]) - pay
	var last: bool = int(move["left"]) <= 0
	# PAST IT, by the side that is freest, and never twice the same way: each cut comes from another side
	var u: Vector2 = (m.world - was).normalized() if m.world.distance_to(was) > 0.05 else h.face
	var spot := was
	var least := INF
	for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]:
		var p: Vector2 = m.world + u.rotated(a) * (m.r + (1.15 if last else 0.75))
		if not h._clear(p.x, p.y) or not h.monsters.sees(m.world, p):
			continue
		var w: Vector2 = (p - m.world).normalized()
		var v: float = absf(a) * 0.35 + (0.7 * absf(w.dot(move["way"])) if move["way"] != Vector2.ZERO else 0.0)
		for o in foes():
			if o != m:
				v += clampf(1.0 - o.world.distance_to(p), 0.0, 1.0) * (1.4 if last else 0.8)
		if v < least:
			least = v
			spot = p
	var way_: Vector2 = (spot - m.world).normalized() if spot.distance_to(m.world) > 0.05 else u
	var i: int = move["i"]
	_say({"t": "asStep", "x": m.world.x, "y": m.world.y, "dx": way_.x, "dy": way_.y, "fx": was.x, "fy": was.y, "i": i, "n": int(move["all"]), "pic": move["pic"], "m": m})
	move["pic"] = STEPS[i % STEPS.size()]
	move["way"] = way_
	move["i"] = i + 1
	if large():
		h.first.dart(was, spot, float(N["step"]) * 0.6)
	h.glide_from(was, spot)
	h.world = spot
	h._turn(way_)
	h._invuln = maxf(h._invuln, float(N["step"]) + 0.04)
	var frac: float = float(move["frac"]) * pay
	if dies:
		m.cut_still = float(N["still"])
		cut_ones.append({"m": m, "t": INF, "way": way_, "frac": frac, "i": i})
	else:
		h.hit_monster(m, 1, frac, false)
		paid = {"m": m, "n": pay, "frac": pay}
		if h.has("asagain") and is_instance_valid(m) and not m.dead:
			mark(m, 3)
		if h.has("asblack") and is_instance_valid(m) and not m.dead and m.poison_t > 0.0:
			m.damage(maxf(1.0, m.poison_dps * m.poison_t), "poison", false, false, [], true, false, 1)
			m.poison_t = 0.0
	h._landed_on(1)
	snd("as_step", "as_tap%d" % (i % 3 + 1), 0.0)


## HE STANDS BEYOND THEM, his back to them: the flick, if he is let stand; and they fall in the order he went through them.
func _chain_ends() -> void:
	var c := move
	move = {}
	# (nobody left to step on to: what is over hangs where the last one stood, till its time is up)
	if int(c["left"]) > 0 and is_instance_valid(c["next"]):
		loose.append({"at": c["next"].world, "n": int(c["left"]), "t": last_for()})
	var n_: int = cut_ones.size()
	chains.append([int(c["i"]), snappedf(float(c["i"]) * float(N["step"]), 0.01)])
	_tail = {"n": "flick", "at": _clock + float(N["flick"])}
	_anim_t = 0.0
	swing_t = 0.0
	# (all of the quarter second for four steps and more: one step at a time, as fast as a thumb can, must not make him untouchable for good)
	h._invuln = maxf(h._invuln, float(N["safe"]) * minf(1.0, int(c["i"]) / 4.0))
	_sharp = 3
	for q in cut_ones:
		if float(q["t"]) == INF:
			q["t"] = float(N["flick"]) + int(q["i"]) * float(N["row"])
	if h.has("asburst") and int(c["all"]) >= 8 and n_ > 0:
		_bang = {"m": cut_ones[-1]["m"]}
	snd("as_flick", "equip", 0.0)
	if int(c["i"]) >= 6:
		_whispers()


func _falls(dt: float) -> void:
	if cut_ones.is_empty():
		return
	for q in cut_ones:
		q["t"] = float(q["t"]) - dt
	for k in range(cut_ones.size() - 1, -1, -1):
		var q: Dictionary = cut_ones[k]
		var m = q["m"]
		if not is_instance_valid(m) or m.dead:
			cut_ones.remove_at(k)
			continue
		if float(q["t"]) > 0.0:
			continue
		cut_ones.remove_at(k)
		m.cut_still = 0.0
		m.set_meta("cut_way", q["way"])
		var at: Vector2 = m.world
		h.hit_monster(m, 1, float(q["frac"]), int(q["i"]) >= 2)
		if is_instance_valid(m) and not m.dead:
			m.damage(m.life + 1.0, str(h.loadout.r(1)["element"]), false, true, [], false, false, 1)
		h.city.pull_in(1, at, 0.0, true)
		if int(q["i"]) == 0 or cut_ones.is_empty():
			h._wake(1, at, 1.0, float(q["frac"]))
		snd("as_fall", "as_knife_in", 0.0)
		if not _bang.is_empty() and _bang["m"] == m:
			_bang = {}
			h._blast(1, at, 2.5, 1.5 / float(_def(1)["dmg"]), "blast", false, -4.0, 0, false, [m])


## "Too late.", seldom: one long chain in four, and by the clock his other lines go by.
func _whispers() -> void:
	h.sfx.voice_now(h.cls, "attack_a", 2, 4.0)


# --- JUGGLING ---

func _go(step: int, from: Vector2, way: Vector2, _spot: Vector2, frac: float, _first: bool) -> void:
	var i := clampi(step, 1, 3) - 1
	# (NINE SHEATHS: what he has loaded, all of it; a word's second throw as many again)
	if wears("assheaths") and _first:
		own_u.thrown = own_u.loaded
		own_u.loaded = 0
	var n := many(i)
	if n <= 0:
		return
	var fan := deg_to_rad(float(N["fan"][i]))
	for k in n:
		var a: float = way.angle() + ((k / float(maxi(1, n - 1)) - 0.5) * fan if not h.has("asround") else k * TAU / n)
		knives.append({"x": from.x, "y": from.y, "dir": Vector2.from_angle(a), "left": float(N["far"]) + [0.0, 0.8, 0.3, 1.1, 0.5][k % 5], "st": "out", "t": 0.0, "m": null, "late": 0.045 * k, "frac": frac * (float(own_u.N["knife"]) if wears("assheaths") else float(N["dmg"])), "had": []})
		if not h.has("asround"):
			# (for the eye alone: its place in the fan: assassin_look.gd _aside)
			knives[-1].merge({"j": k - (n - 1) / 2.0, "way": way, "from": from})
	snd("as_knives_go", "volley", linear_to_db(0.9))
	h.kick(1.0 + step)


func many(i: int) -> int:
	if wears("assheaths"):
		return (own_u.loaded if holding() else own_u.thrown) * (2 if h.has("asround") else 1)
	return (int(N["knives"][i]) + (2 if h.has("assleeves") else 0)) * (2 if h.has("asround") else 1)


func _knives_go(dt: float) -> void:
	for k in range(knives.size() - 1, -1, -1):
		var q: Dictionary = knives[k]
		var at := Vector2(q["x"], q["y"])
		q["t"] = float(q["t"]) + dt
		var go: float = float(N["speed"]) * dt
		match q["st"]:
			"out":
				var n: Vector2 = at + (q["dir"] as Vector2) * go
				q["left"] = float(q["left"]) - go
				var m = null
				for o in foes():
					if o.world.distance_to(Geometry2D.get_closest_point_to_segment(o.world, at, n)) <= float(N["wide"]) + o.r:
						m = o
						break
				if m != null:
					h.hit_monster(m, 2, float(q["frac"]), k % 3 != 0)
					h._landed_on(2)
					last_big["hits"] = int(last_big.get("hits", 0)) + 1
					mark(m)
					n = m.world
				if m != null or float(q["left"]) <= 0.0 or not h.shot_clear(n.x, n.y):
					q.merge({"st": "in", "t": 0.0, "m": m}, true)
					snd("as_knife_in", "", linear_to_db(0.7))
					if m == null and not h.shot_clear(n.x, n.y):
						h.bells_at_wall(n, 0.3)
						n = at
				q["x"] = n.x
				q["y"] = n.y
			"in":
				if q["m"] != null and is_instance_valid(q["m"]):
					q["x"] = q["m"].world.x
					q["y"] = q["m"].world.y
				if float(q["t"]) >= float(N["stick"]) + float(q.get("late", 0.0)):
					q["st"] = "home"
					snd("as_knife_out", "", linear_to_db(0.6))
			"home":
				var n: Vector2 = at.move_toward(h.world, go * 1.2)
				sweep(2, at, n, float(N["wide"]), float(q["frac"]), q["had"], func(o) -> void: _home_hit(o))
				q["x"] = n.x
				q["y"] = n.y
				if n.distance_to(h.world) < 0.4:
					knives.remove_at(k)
					snd("as_knife_back", "", linear_to_db(0.6))


func _home_hit(m) -> void:
	if h.has("ashome"):
		mark(m)


# --- the roll turned ---

func roll_kind() -> String:
	return "asthrough" if h.has("asthrough") else ""


## STRAIGHT THROUGH: his run, twice as fast; he comes to a stand low, one leg out, and is up.
func roll_look(mv: Dictionary, t: float) -> Array:
	if mv["kind"] != "asthrough":
		return []
	if t < float(mv["dur"]):
		return pic_of("run", (5 + int(t * 30.0 + 0.01) * 2) % 16)
	var b := clampi(int((t - float(mv["dur"])) * 30.0 + 0.01), 0, 5)
	return pic_of("big_go", [6, 8, 12][b]) if b < 3 else pic_of("roll", 7 + b)


func roll_ends(mv: Dictionary) -> void:
	super(mv)
	if own_u != null:
		own_u.roll_over()


func roll_begins(mv: Dictionary) -> void:
	super(mv)
	if own_u != null:
		own_u.roll_begins(mv)
	if mv["kind"] == "asthrough" and large():
		h.first.dart(mv["from"], mv["to"], float(mv["dur"]))


func roll_goes(mv: Dictionary, _dt: float) -> void:
	if mv["kind"] != "asthrough":
		return
	for m in foes():
		if not (mv["hit"] as Array).has(m) and m.world.distance_to(h.world) <= float(N["roll"]) + m.r:
			(mv["hit"] as Array).append(m)
			mark(m)


func _gone() -> void:
	if own_u != null:
		own_u.clear()
	for q in cut_ones:
		if is_instance_valid(q["m"]):
			q["m"].cut_still = 0.0
	cut_ones.clear()
	loose.clear()
	leaps.clear()
	_bang = {}
	if str(move.get("kind", "")) == "chain":
		move = {}
	marks.clear()
	knives.clear()
	paid = {}


# --- his own pictures ---

## His daggers the pair he carries; his mask is the same whatever he has done.
func colours() -> void:
	if h.unseen != null and h.unseen.on():
		h.art.relit("unseen", _unseen_inks())
		return
	looks_and_worn(["plain", "black_glass", "bone", "copper"])


## What his daggers are coloured as, drawn new: a unique pair its own (first/assassin.gd PAIRS).
func held_look() -> String:
	var it = h.uniques.loot.gear.get("mainhand") if h.uniques != null and h.uniques.loot != null else null
	var u := str(it.get("unique", "")) if it is Dictionary else ""
	return u if preload("res://scripts/heroes/new_uniques.gd").has(u) else str(look_name)


## ENEMIES CANNOT SEE HIM: his own dark shape, a little to be seen through, the thin cyan edge round him, and the eyes of his mask (the colour nothing else of him has).
const EYES := "#0a0818"
const EDGE := "#22d0e06e"
var _dark_inks := {}
func _unseen_inks() -> Dictionary:
	if _dark_inks.is_empty():
		var c: PackedByteArray = h.art._cols
		for i in range(1, c.size() / 4):
			var hex := "#%02x%02x%02x" % [c[i * 4], c[i * 4 + 1], c[i * 4 + 2]]
			var a: int = c[i * 4 + 3]
			if a < 255:
				_dark_inks[i] = "#6cf4f0ff" if hex == EDGE.left(7) else "#%s%02x" % [hex.right(6), a / 2]
			elif hex == EYES:
				_dark_inks[i] = "#9ffaf4ff"
			else:
				# (three tones of night, so that he keeps his form)
				var light: float = (c[i * 4] * 0.3 + c[i * 4 + 1] * 0.59 + c[i * 4 + 2] * 0.11) / 255.0
				_dark_inks[i] = ["#0a1220c8", "#101c2ec8", "#1a2c42cc"][0 if light < 0.12 else (1 if light < 0.45 else 2)]
	return _dark_inks


## THE LAST ONE: gone in `hold`, behind them in `hold_end`.
func own_picture(_moving: bool) -> Array:
	if str(move.get("kind", "")) == "chain":
		return named(move["pic"], float(move["t"]) / float(N["step"]) * 0.1)
	# (his fourth has no pictures among today's: first/assassin.gd shows it)
	if not attack.is_empty() and int(attack["skill"]) == 0 and int(attack.get("blow", 0)) > 2:
		return named("tap3", float(attack["age"]), false, float(attack["wind"]))
	if attack.is_empty() or int(attack["skill"]) != 1:
		return []
	var t: float = float(attack["age"]) - float(attack["wind"])
	if t < 0.0:
		return named("hold", float(attack["age"]), false, float(attack["wind"]))
	return named("hold_end", t)
