## SIX WORDS OF THE HEROES' OWN (27 Dec 2026; their texts, colours and numbers: assets/words/class_words.json, `six`): Lurking the Assassin's, Defiant the Gladiator's, Dueling
## the Spellslinger's, Ruthless the Cannoneer's, Vengeful the Cleric's, Unholy the Demon's. Who finds them is class_words.gd's (its table `of`): this file is what they DO, for
## every hero alike, on tap, hold and swipe and hold; how they look is fx_hero_words.gd's.
##   LURKING      each second the attack waits, ready, adds to its next use. Counted from when it is ready again, not from its last use: an opening blow.
##     behind     so long without attacking, and the next use's first strike is a critical one.
##   DEFIANT      more damage for each enemy within `near` of him; behind, less damage taken for each.
##   DUELING      more damage to a boss, and to one with no other within `alone` of it; behind, HIGH NOON: every so often the strongest awake enemy in his sight is called out,
##                and the next hit on it is a critical one, its critical part twice.
##   RUTHLESS     more damage to what is slowed, frozen, staggered, stunned or held (hindered); behind, after a use all his attacks have it a while.
##   VENGEFUL     what was lost of life and barrier since the attack's last use (his whole life once at most) is added to the next use, once to each it strikes; behind, whoever
##                hits him is struck back, `vengeance` of his attack damage, `gap` seconds apart at least, and that sets off no words.
##   UNHOLY       costs a share of the life he has, never the last point, once a second at most; more damage; behind, a pool where the attack lands, in which enemies take
##                more damage from everything.
## Lurker, Defiance, High Noon and Vengeance work as long as the word stands behind any of his attacks. What the words in front add is ADDED to what the others in front add
## (words.gd WORDS_ADD: `front_k`), never multiplied with it.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const ClassWords := preload("res://scripts/class_words.gd")
const IDS := ["lurking", "defiant", "dueling", "ruthless", "vengeful", "unholy"]


## THE SWITCH of the six and of their melds: ON at the owner's yes, 2 January 2027, “Yes, put them in (Recommended)”. `--herowords=0` for a test without them.
static var HERO_WORDS := true
static var _switch = null


static func switched() -> bool:
	if _switch == null:
		var a: String = preload("res://scripts/test_switches.gd").arg("herowords")
		_switch = a == "1" if a != "" else HERO_WORDS
	return bool(_switch)


static func on() -> bool:
	return switched() and ClassWords.on()


static func N() -> Dictionary:
	return ClassWords.T()["six"]


# --- a move's numbers (words.gd resolve: `has` and `grows_by` its own) ---

## (`rk`: a melded word's part is three quarters of its own figure, times and waits left as they are; what the attribute adds stays on top)
static func resolve(r: Dictionary, front: Array, behind: Array, lines: Array, has: Callable, grows_by: Callable, rk: Callable) -> void:
	if not on():
		return
	var n := N()
	# (a figure of the table: what it starts at, what a point of its attribute adds, where it ends)
	var fig := func(side: Array, w: String, k: String) -> float:
		var f: Array = n[w][k]
		var part: float = float(rk.call(side, w)) if not k in ["secs", "every"] else 1.0
		var v: float = float(f[0]) * part + float(f[1]) * float(grows_by.call(side, w))
		return minf(v, float(f[2])) if float(f[1]) >= 0.0 else maxf(v, float(f[2]))
	var p := func(k: float) -> String: return "%d%%" % roundi(k * 100.0)
	var s := func(v: float) -> String: return str(int(v)) if is_equal_approx(v, roundf(v)) else str(snappedf(v, 0.1))
	if has.call(front, "lurking"):
		r["lurk"] = fig.call(front, "lurking", "each")
		r["lurk_most"] = float(r["lurk"]) * float(n["lurking"]["steps"])
		lines.append("Lurking: each second you wait with this attack ready adds %s damage, up to %s." % [p.call(r["lurk"]), p.call(r["lurk_most"])])
	if has.call(front, "defiant"):
		r["defy"] = fig.call(front, "defiant", "each")
		r["defy_most"] = float(r["defy"]) * float(n["defiant"]["most"])
		lines.append("Defiant: %s more damage for each enemy near you, up to %s." % [p.call(r["defy"]), p.call(r["defy_most"])])
	if has.call(front, "dueling"):
		r["duel"] = fig.call(front, "dueling", "more")
		lines.append("Dueling: %s more damage to bosses and to any enemy standing alone." % p.call(r["duel"]))
	if has.call(front, "ruthless"):
		r["ruthless"] = fig.call(front, "ruthless", "more")
		lines.append("Ruthless: %s more damage to enemies that are slowed, frozen, staggered, stunned or held." % p.call(r["ruthless"]))
	if has.call(front, "vengeful"):
		r["venge"] = fig.call(front, "vengeful", "times")
		lines.append("Vengeful: adds %s of the damage you took since your last use to the hit." % p.call(r["venge"]))
	if has.call(front, "unholy"):
		r["unholy"] = fig.call(front, "unholy", "more")
		lines.append("Unholy: costs %s of your life and deals %s more damage." % [p.call(float(n["unholy"]["cost"])), p.call(r["unholy"])])
	if has.call(behind, "lurking"):
		r["lurker"] = fig.call(behind, "lurking", "secs")
		lines.append("of the Lurker: after %s s without attacking, your next hit is critical." % s.call(r["lurker"]))
	if has.call(behind, "defiant"):
		r["defiance"] = fig.call(behind, "defiant", "less")
		lines.append("of Defiance: you take %s%% less damage for each enemy near you, up to %s." % [s.call(float(r["defiance"]) * 100.0), p.call(float(r["defiance"]) * float(n["defiant"]["most"]))])
	if has.call(behind, "dueling"):
		r["noon"] = fig.call(behind, "dueling", "every")
		lines.append("of High Noon: every %s s one enemy is called out. Your next hit on that enemy is critical and deals 100%% more critical damage." % s.call(r["noon"]))
	if has.call(behind, "ruthless"):
		r["ruthlessness"] = fig.call(behind, "ruthless", "all")
		lines.append("of Ruthlessness: for %s s, all your attacks deal %s more damage to enemies that are slowed, frozen, staggered, stunned or held." % [s.call(float(n["ruthless"]["secs"])), p.call(r["ruthlessness"])])
	if has.call(behind, "vengeful"):
		r["vengeance"] = fig.call(behind, "vengeful", "back")
		lines.append("of Vengeance: enemies that hit you take %s of your attack damage." % p.call(r["vengeance"]))
	if has.call(behind, "unholy"):
		r["pool"] = fig.call(behind, "unholy", "pool")
		lines.append("of the Unholy: costs %s of your life and leaves a pool of blood for %s s. Enemies in the pool take %s more damage." % [p.call(float(n["unholy"]["cost"])), s.call(float(n["unholy"]["secs"])), p.call(r["pool"])])


# =====================================================================================================================
# IN HIS MOVES (hero.gd `hw`): the rules' own state, read by their looks (fx_hero_words.gd)

var hero
var clock := 0.0
## (LURKING: how long each move has waited, ready)
var wait := [0.0, 0.0, 0.0]
## (each move's last uses: {n, t, k (Lurking's bonus), add (Vengeful's), hit (whom it has struck), at (when it first landed), held}; the oldest that is still landing first: an arrow
## in the air keeps what it was loosed with)
var uses := [[], [], []]
## (VENGEFUL: what each move has to give back)
var owed := [0.0, 0.0, 0.0]
## (OF THE LURKER: how long he has not attacked; the move whose first strike is a critical one, -1 none)
var idle := 0.0
var waited := false
var armed := -1
## (HIGH NOON: till the next is called out; who is, null none; and for how long)
var noon_in := 0.0
var called = null
var called_t := 0.0
## (OF RUTHLESSNESS: its seconds left, how much)
var ruth_t := 0.0
var ruth_k := 0.0
## (OF VENGEANCE: id -> when it may be struck again)
var _again := {}
## (UNHOLY: when it may cost him again; the pools: {x, y, r, t, dur, k})
var _pay := 0.0
var pools: Array = []
## (what his moves have of them now, looked up once a frame: {lurk: [..], ...})
var has := {}
var _near := -1
var _near_at := -1.0
## (told for the checks: how often each has done its work)
var did := {}
## THE MELDS' RULES (hero_melds_rules.gd); `quiet`: a hit of theirs, which spends nothing of a use's
var melds
var quiet := 0
## (TOWERING: how far off is near; STEADFAST: how long one that left is still counted)
var near_stay := 0.0
var _hind := 0


func _init(h) -> void:
	hero = h
	melds = load("res://scripts/hero_melds_rules.gd").new(self)


func fresh_place() -> void:
	wait = [0.0, 0.0, 0.0]
	uses = [[], [], []]
	owed = [0.0, 0.0, 0.0]
	idle = 0.0
	waited = false
	armed = -1
	noon_in = 0.0
	called = null
	ruth_t = 0.0
	_again = {}
	pools = []
	melds.fresh_place()


func _did(w: String, n := 1.0) -> void:
	did[w] = float(did.get(w, 0.0)) + n


func _r(i: int) -> Dictionary:
	return hero.loadout.r(i)


## The strongest of a thing that works behind any of his attacks; 0 none.
func _any(k: String, least := false) -> float:
	var out := 0.0
	for i in 3:
		var v: float = float(_r(i).get(k, 0.0))
		if v > 0.0 and (out == 0.0 or (v < out if least else v > out)):
			out = v
	return out


func step(dt: float) -> void:
	clock += dt
	has = {}
	for i in 3:
		for k in ["lurk", "venge", "lurker", "defiance", "noon", "ruthless", "ruthlessness", "vengeance", "defy"]:
			if float(_r(i).get(k, 0.0)) > 0.0:
				has[k] = true
	near_stay = melds.count("near_stay", -1, 0.0)
	# (STEADFAST: who is near is looked at all the time, so that whoever leaves is known to have been)
	if near_stay > 0.0:
		near()
	if has.has("lurk") or melds.any:
		walks = hero.world.distance_to(_stood) > 0.01
		_stood = hero.world
		for i in 3:
			if ready(i):
				wait[i] = float(wait[i]) + dt * (melds.count("walk_wait", i, 1.0) if walks else 1.0) * (1.0 + melds.sum("count2", "wait_rate", i))
	_step_lurker(dt)
	_step_noon(dt)
	ruth_t = maxf(0.0, ruth_t - dt)
	for k in range(pools.size() - 1, -1, -1):
		pools[k]["t"] = float(pools[k]["t"]) + dt
		if float(pools[k]["t"]) >= float(pools[k]["dur"]):
			var p: Dictionary = pools[k]
			pools.remove_at(k)
			melds.pool_ends(p)
	melds.step(dt)


var _stood := Vector2.ZERO
var walks := false
## How much faster he attacks (`haste`) or walks (`walk`) by his melds.
func pace_k(what: String) -> float:
	return 1.0 + melds.sum("stat", what, -1) + melds.buff(what) if melds.any else 1.0


## How many seconds make move `i`'s wait a full one.
func steps(i: int) -> float:
	return melds.count("steps", i, float(N()["lurking"]["steps"]))


## (INDIGNANT on a tap, which has no wait of its own: the next one sooner)
func sooner(secs: float) -> void:
	if hero.kit != null and hero.kit.get("swing_t") is float:
		hero.kit.swing_t = maxf(0.0, float(hero.kit.swing_t) - secs)
	else:
		hero._last_swing -= secs


## Whether move `i` is ready and not being made: then it lies in wait.
func ready(i: int) -> bool:
	if not hero.alive or making(i) or hero.mana < hero.mana_to_begin(i):
		return false
	if i == 0:
		var last: Dictionary = uses[0].back() if not uses[0].is_empty() else {}
		return last.is_empty() or clock - float(last["t"]) >= 1.0 / (maxf(0.3, float(_r(0)["rate"])) * hero.attack_pace())
	return float(hero.readiness()["whirl" if i == 1 else "lunge"]) >= 0.999


## Whether move `i` is being made now: wound up, held or under way.
func making(i: int) -> bool:
	if hero.big != null and hero.big.active():
		return i == 2
	if hero.kit != null:
		for k in ["windup", "channel"]:
			var d = hero.kit.get(k)
			if d is Dictionary and not d.is_empty() and int(d.get("skill", -1)) == i:
				return true
		return false
	return {"strike": 0, "whirl": 1, "whirl1": 1, "lunge": 2}.get(hero._act, -1) == i


func _step_lurker(dt: float) -> void:
	var need: float = _any("lurker", true) * melds.count("lurker_k", -1, 1.0) if has.has("lurker") else 0.0
	if need <= 0.0:
		armed = -1
		idle = 0.0
		waited = false
		return
	if making(0) or making(1) or making(2):
		idle = 0.0
		return
	# (STEALTHY, CORNERED behind: the Lurker's wait runs as Lurking's does)
	idle += dt * (melds.count("walk_wait", -1, 1.0) if walks else 1.0) * (1.0 + melds.sum("count2", "wait_rate", -1))
	if not waited and idle >= need:
		waited = true
		hero._tell({"t": "hwArmed", "x": hero.world.x, "y": hero.world.y})


## The Lurker's wait is over: his next use's first strike is a critical one (its look: the cyan at his hands).
func lurking() -> bool:
	return waited


func _step_noon(dt: float) -> void:
	# (UNDAUNTED behind: with so many near him, as fast again)
	var crowd: float = melds.count("noon_crowd", -1, 0.0)
	noon_in = maxf(0.0, noon_in - dt * (2.0 if crowd > 0.0 and near() >= int(crowd) else 1.0))
	called_t += dt
	if called != null and (not is_instance_valid(called) or called.dead):
		called = null
	if not has.has("noon"):
		called = null
		return
	if noon_in > 0.0 or hero.monsters == null or not is_instance_valid(hero.monsters) or not hero.alive:
		return
	var best = null
	var far: float = float(N()["dueling"]["sight"])
	for m in hero.monsters.list:
		if not _there(m) or m.state == "sleep" or m.world.distance_to(hero.world) > far:
			continue
		if best != null and not (_rank(m) > _rank(best) or (_rank(m) == _rank(best) and m.max_life > best.max_life)):
			continue
		if hero.monsters.sees(hero.world, m.world):
			best = m
	if best == null:
		return
	called = best
	called_t = 0.0
	noon_in = _any("noon", true)
	_did("noon")
	hero._tell({"t": "hwCalled", "m": best, "x": best.world.x, "y": best.world.y})


static func _rank(m) -> int:
	return 2 if m.boss else (1 if m.elite else 0)


func _there(m) -> bool:
	return is_instance_valid(m) and not m.dead and m.state != "rise" and not hero.monsters.shut_in(m)


## How many enemies are near him (DEFIANT's `near`, of his own edge to theirs).
func near() -> int:
	if _near_at == clock:
		return _near
	_near_at = clock
	_near = 0
	if hero.monsters != null and is_instance_valid(hero.monsters):
		var R: float = near_r()
		var cloud2: bool = melds.count("cloud2", -1, 1.0) > 1.0 and in_cloud()
		var smoke2: float = melds.count("smoked2", -1, 1.0)
		var hind2: float = melds.count("hind2", -1, 1.0)
		var pool2: float = melds.count("pool2", -1, 1.0)
		for m in hero.monsters.list:
			if _there(m) and m.world.distance_to(hero.world) <= R:
				_near += 1
				if cloud2 or smoke2 > 1.0 and melds.smoked(m) or hind2 > 1.0 and hind(m) or pool2 > 1.0 and pool_of(m) != null:
					_near += 1
				if near_stay > 0.0:
					melds.near_till[m.get_instance_id()] = clock + near_stay
			elif near_stay > 0.0 and is_instance_valid(m) and not m.dead and clock < float(melds.near_till.get(m.get_instance_id(), -1.0)):
				_near += 1
		# (STEADFAST: the dead, still counted a while; no list holds them)
		if near_stay > 0.0:
			for id in melds.near_till.keys():
				var o = instance_from_id(id)
				if clock >= float(melds.near_till[id]):
					melds.near_till.erase(id)
				elif o == null or not is_instance_valid(o) or o.dead:
					_near += 1
		if clock - float(melds.killed_at) < melds.count("kill2", -1, 0.0):
			_near *= 2
	return _near


func near_r() -> float:
	return melds.count("near_r", -1, float(N()["defiant"]["near"]))


## Whether he stands in a Smoke Cloud of his.
func in_cloud() -> bool:
	return hero._cw != null and hero._cw.clouds.any(func(c): return hero.world.distance_to(Vector2(c["x"], c["y"])) <= float(c["r"]))


## CUTTHROAT: who counts as slowed without being so: a Smoked one; behind, all near him while he stands in his cloud.
func like_slowed(m) -> bool:
	return melds.count("smoked_hind", -1, 0.0) > 0.0 and melds.smoked(m) or melds.count("cloud_hind", -1, 0.0) > 0.0 and m.world.distance_to(hero.world) <= near_r() and in_cloud()


## RUTHLESS, and what a meld counts as slowed or held besides: a Smoked one (Cutthroat), one standing alone (Bullying).
func hind(m) -> bool:
	return hindered(m) or like_slowed(m) or melds.count("alone_held", -1, 0.0) > 0.0 and alone(m)


func hind_near(r: float) -> int:
	var n := 0
	for m in hero.monsters.list:
		if _there(m) and m.world.distance_to(hero.world) <= r and hind(m):
			n += 1
	return n


## DUELING: a boss, or one with nobody by it.
func alone(m) -> bool:
	if m.boss:
		return true
	# (UNDAUNTED: with so many near him, each stands alone)
	var crowd: float = melds.count("crowd_alone", -1, 0.0)
	if crowd > 0.0 and near() >= int(crowd):
		return true
	var R: float = float(N()["dueling"]["alone"])
	for o in hero.monsters.list:
		if o != m and _there(o) and o.world.distance_to(m.world) <= R:
			return false
	return true


## RUTHLESS: slowed, frozen, staggered, stunned or held.
static func hindered(m) -> bool:
	return m.chill_t > 0.0 or m.frozen_t > 0.0 or m.stagger_t > 0.0 or m.stun_t > 0.0 or m.bind_t > 0.0 or m.still_t > 0.0 or m.time_of() < 0.999


# --- a use (hero.gd _cast: his own, not an echo's) ---

func cast(i: int) -> void:
	if i < 0 or i > 2:
		return
	var r := _r(i)
	var now: int = int(hero.uses[i])
	var list: Array = uses[i]
	var ch: bool = hero.kit != null and hero.kit.get("channel") is Dictionary and not (hero.kit.channel as Dictionary).is_empty()
	# (THE SNIPE: told as it is drawn and again as it is let go: one use)
	if not list.is_empty() and bool(list.back()["held"]) and int(list.back()["n"]) == now and not ch:
		list.back()["held"] = false
		return
	var u := {"n": now, "t": clock, "k": 0.0, "add": 0.0, "hit": {}, "at": -1.0, "held": ch}
	u["w"] = minf(float(wait[i]), steps(i))
	u["owed"] = float(owed[i]) / maxf(1.0, hero.max_life)
	u["big"] = float(big[i])
	big[i] = 0.0
	if float(r.get("lurk", 0.0)) > 0.0:
		# (a full wait is worth what six seconds are; BROODING's ten, ten)
		u["k"] = float(r["lurk"]) * float(u["w"]) * maxf(1.0, float(N()["lurking"]["steps"]) / steps(i))
	wait[i] = 0.0
	# (DELIBERATE: so long without attacking, and this use counts as the last of his combo)
	if melds.count("last_idle", i, 0.0) > 0.0 and idle >= melds.count("last_idle", i, 0.0) and hero.cw != null:
		hero.cw.fin_live[i] = true
	# (COMEUPPANCE: only the last of his combo gives back, all of it)
	var holds_back: bool = melds.count("venge_last", i, 0.0) > 0.0 and not melds.last(i)
	if float(r.get("venge", 0.0)) > 0.0 and not holds_back:
		u["add"] = (float(owed[i]) + late(i) * (melds.count("last_second", i, 1.0) - 1.0)) * float(r["venge"]) * (1.0 + melds.sum("count2", "back_k", i))
		if float(u["add"]) >= 1.0:
			hero._tell({"t": "hwOwed", "x": hero.world.x, "y": hero.world.y, "k": clampf(float(owed[i]) / maxf(1.0, hero.max_life), 0.0, 1.0)})
	if not holds_back:
		owed[i] = float(owed[i]) * melds.count("keep", i, 0.0)
	list.append(u)
	if list.size() > 4:
		list.pop_front()
	if lurking():
		armed = i
	idle = 0.0
	waited = false
	if float(r.get("defy", 0.0)) > 0.0 and near() > 0:
		hero._tell({"t": "hwDefy", "x": hero.world.x, "y": hero.world.y, "n": near()})
	melds.cast(i, u)
	if (float(r.get("unholy", 0.0)) > 0.0 or float(r.get("pool", 0.0)) > 0.0) and not (melds.count("free_full", i, 0.0) > 0.0 and float(u["w"]) >= steps(i)) and not (melds.count("cost_last", i, 0.0) > 0.0 and not bool(u["last"])):
		_cost(i, u)
	_ruth(i)


## UNHOLY: what it costs him, once a second at most, never his last point of life.
func _cost(i: int, u: Dictionary) -> void:
	if clock < _pay:
		return
	_pay = clock + 1.0
	var c: float = minf(roundf(hero.life * melds.count("cost", i, float(N()["unholy"]["cost"]))), hero.life - 1.0)
	_did("cost", maxf(0.0, c))
	if c >= 1.0 and not hero.unhurt:
		hero.life -= c
	melds.paid(i, maxf(1.0, c), u)
	hero._tell({"t": "hwCost", "x": hero.world.x, "y": hero.world.y})


## RUTHLESS behind: from this use on, all his attacks are ruthless a while.
func _ruth(i: int) -> void:
	var r := _r(i)
	if float(r.get("ruthlessness", 0.0)) <= 0.0:
		return
	var fresh := ruth_t <= 0.0
	ruth_k = maxf(ruth_k if ruth_t > 0.0 else 0.0, float(r["ruthlessness"]) * float(r.get("boost", 1.0)))
	ruth_t = maxf(ruth_t, float(N()["ruthless"]["secs"]) * float(r.get("last", 1.0)))
	if fresh:
		hero._tell({"t": "hwRuth", "x": hero.world.x, "y": hero.world.y})


## Which use of move `i` a hit landing now is of.
func _use(i: int) -> Dictionary:
	var list: Array = uses[i]
	while list.size() > 1 and ((float(list[0]["at"]) >= 0.0 and clock - float(list[0]["at"]) > 0.35) or clock - float(list[1]["t"]) > 1.5):
		list.pop_front()
	# (what a swipe and hold does before it is let go, the Cleric's iron going round, is of no use yet; nor does a tap's use last for ever)
	if list.is_empty() or (i == 0 and clock - float(list.back()["t"]) > 3.0) or (i == 2 and hero.big != null and hero.big.held() and str(hero.big.D["kind"]) != "channel"):
		return {}
	return list[0]


# --- a hit (hero.gd hit_monster) ---

## How much harder a hit of move `i` on `m` is.
func hit_k(m, i: int, quiet: bool) -> float:
	if i < 0 or i > 2:
		return 1.0
	var r := _r(i)
	var x := 0.0
	var u := _use(i)
	x += melds.more(m, i, u)
	if not u.is_empty():
		if float(u["at"]) < 0.0:
			u["at"] = clock
		# (OPPORTUNIST: on one slowed or held, three seconds of waiting at the least)
		if float(r.get("lurk", 0.0)) > 0.0 and hind(m):
			u["k"] = maxf(float(u["k"]), float(r["lurk"]) * melds.count("hind_wait", i, 0.0))
		if float(u["k"]) > 0.0:
			x += float(u["k"])
			_did("lurk")
			if float(u["k"]) >= 0.25 and not quiet:
				hero._tell({"t": "hwLurk", "m": m, "x": m.world.x, "y": m.world.y, "k": float(u["k"]) / maxf(0.01, float(r.get("lurk_most", 1.5)))})
	if float(r.get("defy", 0.0)) > 0.0:
		x += minf(float(r["defy_most"]), float(r["defy"]) * near())
		_did("defy")
	if float(r.get("duel", 0.0)) > 0.0 and alone(m):
		x += float(r["duel"])
		_did("duel")
		if not quiet:
			hero._tell({"t": "hwDuel", "m": m, "x": m.world.x, "y": m.world.y})
	if float(r.get("unholy", 0.0)) > 0.0:
		x += float(r["unholy"])
		_did("unholy")
		if not quiet:
			hero._tell({"t": "hwUnholy", "m": m, "x": m.world.x, "y": m.world.y})
	var held: bool = (float(r.get("ruthless", 0.0)) > 0.0 or ruth_t > 0.0) and hind(m)
	if held and float(r.get("ruthless", 0.0)) > 0.0:
		x += float(r["ruthless"])
	var over: float = float(r.get("front_k", 1.0))
	var k := (over + x) / over
	if held and ruth_t > 0.0:
		k *= 1.0 + ruth_k
	k *= 1.0 + melds.more_all(m)
	if held:
		_did("ruth")
		if not quiet:
			hero._tell({"t": "hwRuthHit", "m": m, "x": m.world.x, "y": m.world.y})
	return k


## Whether this hit is a critical one of theirs: 1 the Lurker's, 2 High Noon's (its critical part twice); 0 neither. It is spent.
func crit(m, i: int) -> int:
	if called != null and m == called:
		called = null
		_did("noon_hit")
		hero._tell({"t": "hwNoon", "m": m, "x": m.world.x, "y": m.world.y})
		hero._tell({"t": "text", "x": m.world.x, "y": m.world.y, "text": "HIGH NOON", "color": "#9ff6ff"})
		return 2
	if melds.sure(m, i, _use(i)) if i >= 0 and i <= 2 else false:
		return 1
	if quiet > 0:
		return 0
	if armed >= 0 and armed == i:
		_armed_n += 1
		if _armed_n >= int(melds.count("lurker_hits", -1, 1.0)):
			armed = -1
			_armed_n = 0
		_did("lurker")
		hero._tell({"t": "hwLurker", "m": m, "x": m.world.x, "y": m.world.y})
		return 1
	return 0


## VENGEFUL: what this hit gives back, once to each enemy a use strikes.
func add(m, i: int) -> float:
	if i < 0 or i > 2 or quiet > 0:
		return 0.0
	var u := _use(i)
	if u.is_empty() or float(u["add"]) < 1.0 or u["hit"].has(m.get_instance_id()):
		return 0.0
	u["hit"][m.get_instance_id()] = true
	var n: float = float(u["add"])
	# (BAD BLOOD: so many times what he took, to a boss or one standing alone; REPRISAL: two blows of it; EXACTING: critical as his hits are)
	# (the word may have left the attack since this use began, another weapon in his hand: then only what it owes)
	var times: float = float(_r(i).get("venge", 0.0))
	if times > 0.0 and alone(m):
		n *= maxf(1.0, melds.count("venge_alone", i, 0.0) / maxf(0.01, times))
	n *= melds.count("back_part", i, 1.0)
	if melds.count("back_crit", i, 0.0) > 0.0 and randf() * 100.0 < float(hero.stats["crit_chance"]):
		n *= 1.0 + float(hero.stats["crit_mult"]) / 100.0
	_did("venge", n)
	hero._tell({"t": "hwVenge", "m": m, "x": m.world.x, "y": m.world.y, "n": n})
	melds.gave(m, i, n)
	return roundf(n)


## (hero.gd _wake) UNHOLY behind: the pool, where the attack lands.
func wake(i: int, at: Vector2, rad: float) -> void:
	var r := _r(i)
	# (UNHALLOWED: the last of the combo alone)
	if float(r.get("pool", 0.0)) <= 0.0 or melds.count("cost_last", i, 0.0) > 0.0 and not bool(_use(i).get("last", false)):
		return
	lay_pool(i, at, rad, float(r["pool"]))


## A move's pool as its melds have it: TWO-HORNED two, ABYSSAL wider, TRAILING all along the hit's path.
func lay_pool(i: int, at: Vector2, rad: float, k: float, _m = null) -> void:
	rad *= melds.count("pool_r", i, 1.0)
	var way: Vector2 = (at - hero.world).normalized() if at.distance_to(hero.world) > 0.2 else hero.face
	var side := Vector2(-way.y, way.x)
	var path: float = melds.count("pool_path", i, 0.0)
	if path > 0.0:
		for n in 4:
			add_pool(i, hero.world + way * path * (n + 0.5) / 4.0, minf(rad, 1.3), k)
	elif melds.count("pool_n", i, 1.0) > 1.0:
		for s in [-1.0, 1.0]:
			add_pool(i, at + side * s, rad, k)
	else:
		add_pool(i, at, rad, k)


## A pool of move `i` at `at`, in which enemies take `k` more from everything.
func add_pool(i: int, at: Vector2, rad: float, k: float) -> void:
	var r := _r(i)
	var U: Dictionary = N()["unholy"]
	var R := clampf(rad, 0.5, float(U["r"][1]) * 1.5)
	var dur: float = melds.count("pool_dur", i, float(U["secs"]) * float(r.get("last", 1.0)))
	k = melds.count("pool_k", i, k)
	for p in pools:
		if Vector2(p["x"], p["y"]).distance_to(at) < 0.8:
			p["dur"] = float(p["t"]) + dur
			p["k"] = maxf(float(p["k"]), k)
			return
	if pools.size() >= 9:
		pools.pop_front()
	_did("pool")
	pools.append({"x": at.x, "y": at.y, "r": R, "t": 0.0, "dur": dur, "k": k, "i": i})


func pool_of(m):
	for p in pools:
		if m.world.distance_to(Vector2(p["x"], p["y"])) <= float(p["r"]) + float(m.r) * 0.5:
			return p
	return null


func in_pool(m) -> float:
	var k := 0.0
	for p in pools:
		if m.world.distance_to(Vector2(p["x"], p["y"])) <= float(p["r"]) + float(m.r) * 0.5:
			k = maxf(k, float(p["k"]))
	return k


## (monster.gd _take) How much more harm of any kind reaches `m`: in a pool.
static func more_on(m, dot := false, el := "") -> float:
	var h = m.mgr.hero if m.mgr != null else null
	if h == null or not is_instance_valid(h) or h._hw == null:
		return 1.0
	return (1.0 + h._hw.in_pool(m)) * h._hw.melds.dot_k(m, el, dot)


# --- a blow on him (hero.gd _hurt_by) ---

## OF DEFIANCE: how much of a blow reaches him.
func hurt_k() -> float:
	var k: float = 1.0 - melds.sum("stat", "less", -1)
	return k if not has.has("defiance") else k * (1.0 - _any("defiance") * mini(near(), int(N()["defiant"]["most"])))


## `n` of his life and barrier taken, by `src` (null: what burns or poisons him).
## (`soft`: how much of it his barrier took)
## (`soaked`: what Guarding's Barrier took besides, which counts with FLINTY alone)
func took(src, n: float, soft := 0.0, soaked := 0.0) -> void:
	if soaked > 0.0 and (melds.count("barrier_more", -1, 0.0) > 0.0 or melds.count("back_soft", -1, 0.0) > 0.0):
		n += soaked
		soft += soaked
	if n <= 0.0:
		return
	for i in 3:
		owed[i] = minf(hero.max_life, float(owed[i]) + n + soft * melds.count("barrier_more", i, 0.0))
		big[i] = maxf(float(big[i]), n / maxf(1.0, hero.max_life))
		# (RESENTFUL: a share of his life lost is a second waited)
		var secs: float = n / maxf(1.0, hero.max_life) / 0.05 * melds.count("hurt_wait", i, 0.0)
		wait[i] = float(wait[i]) + secs
		idle += secs
	_late.append([clock, n])
	while not _late.is_empty() and clock - float(_late[0][0]) > 1.0:
		_late.pop_front()
	melds.blow(src, n)
	if src == null or not is_instance_valid(src) or not has.has("vengeance") or not src.has_method("damage") or src.dead:
		return
	var id: int = src.get_instance_id()
	if clock < float(_again.get(id, -1.0)):
		return
	_again[id] = clock + float(N()["vengeful"]["gap"])
	# (the melds of Vengeance behind: FLINTY where the barrier took part, FLASHPOINT just after a use)
	# (`has` is this frame's start: the word may have gone since, and then there is nothing to strike back with)
	var of := _of_vengeance()
	avenge(src, float(_r(of).get("vengeance", 0.0)) * (1.0 + (melds.count("back_soft", of, 0.0) if soft > 0.0 else 0.0) + (melds.count("back_fresh", of, 0.0) if _since_use() <= 1.0 else 0.0)), of)


func _since_use() -> float:
	var t := 99.0
	for i in 3:
		if not uses[i].is_empty():
			t = minf(t, clock - float(uses[i].back()["t"]))
	return t


## The move whose Vengeance is the strongest.
func _of_vengeance() -> int:
	var of := 0
	for i in 3:
		if float(_r(i).get("vengeance", 0.0)) > float(_r(of).get("vengeance", 0.0)):
			of = i
	return of


## OF VENGEANCE: `src` struck back for `back` of his attack damage, as the melds of move `of` have it.
func avenge(src, back: float, of: int) -> void:
	if back <= 0.0 or src == null or not is_instance_valid(src) or src.dead:
		return
	back *= (1.0 + melds.sum("count2", "back_k", of) + melds.buff("back")) * melds.count("back_part", of, 1.0) * (1.0 + melds.count("back_alone", of, 0.0) if alone(src) else 1.0)
	if melds.count("back_crit", of, 0.0) > 0.0 and randf() * 100.0 < float(hero.stats["crit_chance"]):
		back *= 1.0 + float(hero.stats["crit_mult"]) / 100.0
	back = maxf(1.0, roundf(back * attack_damage()))
	_did("vengeance", back)
	hero._tell({"t": "hwVengeance", "m": src, "x0": hero.world.x, "y0": hero.world.y, "x1": src.world.x, "y1": src.world.y})
	src.damage(back, "phys")
	melds.gave(src, of, back)


## VENGEFUL: the largest single blow since the last use, as a share of his life; what he took in the last second.
var big := [0.0, 0.0, 0.0]
var _late: Array = []
var _armed_n := 0
func late(_i: int) -> float:
	var x := 0.0
	for q in _late:
		if clock - float(q[0]) <= 1.0:
			x += float(q[1])
	return x


## "Your attack damage": a tap's average hit, no word of its own in it.
func attack_damage() -> float:
	return hero.avg_hit(0, 1.0) / maxf(0.01, float(_r(0).get("word_k", 1.0)))


# --- on a monster (hero.gd _hurt_by: `k` each word's share of it) ---

func foe_k(k: Callable, src) -> float:
	if src == null or not is_instance_valid(src) or not src.has_method("word_share"):
		return 1.0
	var F: Dictionary = N()["foe"]
	var x := 0.0
	if k.call("lurking") > 0.0:
		if clock - float(src.get_meta("hw_blow", -99.0)) >= float(F["lurkSecs"]):
			x += float(F["lurk"]) * float(k.call("lurking"))
		src.set_meta("hw_blow", clock)
	if k.call("defiant") > 0.0:
		var n := 0
		for o in hero.monsters.list:
			if o != src and _there(o) and o.world.distance_to(src.world) <= float(N()["defiant"]["near"]):
				n += 1
		x += float(F["defy"]) * float(k.call("defiant")) * mini(n, int(F["defyMost"]))
	if k.call("dueling") > 0.0 and alone(src):
		x += float(F["duel"]) * float(k.call("dueling"))
	if k.call("ruthless") > 0.0 and (hero.chill_t > 0.0 or hero.still_t > 0.0 or hero.root_t > 0.0 or hero._slow_t > 0.0):
		x += float(F["ruth"]) * float(k.call("ruthless"))
	if k.call("vengeful") > 0.0 and float(src.struck_t) < float(F["vengeSecs"]):
		x += float(F["venge"]) * float(k.call("vengeful"))
	if k.call("unholy") > 0.0:
		x += float(F["unholy"]) * float(k.call("unholy"))
		if not src.boss and src.life > 2.0:
			src.life = maxf(1.0, src.life - roundf(src.max_life * float(N()["unholy"]["cost"])))
	return 1.0 + x


## Whether anything of these words is to be seen now.
func busy() -> bool:
	return not has.is_empty() or not pools.is_empty() or called != null or ruth_t > 0.0
