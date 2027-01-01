## THE FRAME THE SIX NEW HEROES SHARE (six.gd): what every hero's kit has (kit.gd) and besides
##   THE BIG MOVE   swipe and keep the thumb down: his file in heroes/big/ (six_big.gd, on the frame every hero's shares: aimed_move.gd, the hold itself
##     hero.gd `aim_hold`). Here only what of it goes on in his own rules: `_go`, and what a look or a check asks of it (`big`, `holding`).
##   A TAP OF SEVERAL BLOWS (`blow`, 0, 1, 2: three pictures one after the other, begun again after COMBO seconds of rest).
##   THE ROLL, and what his one stone turns it into (roll.gd: roll_kind, roll_begins, roll_goes, roll_ends).
##   HIS PICTURES by name where his own are baked (six_art.gd), else his stand-in's by its clips.
##   WHAT HE WEARS that counts (`worn`): {"k": 0 to 1, "n": how many, "of": of how many}, for his look, every frame.
## Each hero's script says only what is his: _tap, _hold, _go, worn.
extends "res://scripts/heroes/kit.gd"

const Six := preload("res://scripts/heroes/six.gd")
const Art := preload("res://scripts/heroes/six_art.gd")
const CYAN := "#9ff6ff"
const COMBO := 0.7
## his big move as he holds it: {st, t, step, dir}; {} while he does not
var big: Dictionary:
	get:
		return {"st": "hold", "t": h.big.t, "step": h.big.steps, "dir": h.big.dir} if holding() else {}
## (how long nobody's hand holds it: the game's own player, a check: six_big.gd)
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
	# (the swipe move asked for by the game's own player or a check: held for `hold_for`)
	if h.auto_lunge != Vector2.INF and h.big != null:
		var to: Vector2 = h.auto_lunge - h.world
		h.auto_lunge = Vector2.INF
		h.aim_hold.start(to if to.length() > 0.05 else h.face, "own", to.length())
	return super(dt, way, hooked)


# =====================================================================================================================
# THE BIG MOVE (heroes/big/<id>.gd)

func holding() -> bool:
	return h.big != null and h.big.held()


## (a talent may make him charge sooner)
func charge_k() -> float:
	return 1.0


## (his own) As it begins; let go at step 1 to 3 (`first`: by his own hand, not Twin's second or an echo).
func begins_big() -> void:
	pass


func _go(_step: int, _from: Vector2, _way: Vector2, _spot: Vector2, _frac: float, _first: bool) -> void:
	pass


## (his own) Nothing pushes or grabs him now.
func firm() -> bool:
	return false


func roll_busy() -> bool:
	return super() or (h.big != null and h.big.active())


# =====================================================================================================================
# THE TAP AND THE HOLD

## How many blows his tap has before it begins again; the last is what the word FINISHER does again (class_words.gd cast).
const Combos := preload("res://scripts/heroes/combos.gd")
func chain() -> int:
	return Combos.of(h.cls) if Combos.is_new(h.cls) else 3


## (FINISHER) Whether the blow he strikes now is his combo's last.
func combo_ends():
	return blow == chain() - 1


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
	blow = (blow + 1) % chain()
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


## (SOUNDS OF THEIR OWN: every moment of the six asks for a sound by a name of its own, `own`: assets/sound/<own>_1.mp3 and on. While there is no such file,
## what it borrows from the game is heard, one sound or two at once. docs/audit/2026-12-24/heroes6/seats/SOUNDS.md is the list of the names)
const SOUND_OF := {"necromancer": "nc", "assassin": "as", "cannoneer": "cn", "gladiator": "gl", "cleric": "cl", "spellslinger": "ss"}
var sounds := []   # (for a check: [own name, what was borrowed or "" where its own was heard, db], the newest at the end)
func snd(own_: String, borrowed: String, db: float, also := "", also_db := 0.0) -> void:
	var has_own: bool = not h.sfx._takes_of(own_).is_empty()
	if has_own or borrowed != "":
		h.sfx.play(own_ if has_own else borrowed, db)
	if also != "" and not has_own:
		h.sfx.play(also, also_db)
	sounds.append([own_, "" if has_own else (borrowed if also == "" else borrowed + " + " + also), db])
	if sounds.size() > 40:
		sounds.pop_front()


## A stretch of a sound of his own: from `from`, and (`till`) no further than there, seconds.
func snd_part(own_: String, db: float, from: float, till := -1.0) -> void:
	if h.sfx._takes_of(own_).is_empty():
		return
	var was: int = h.sfx.asked
	h.sfx.last_player = null
	h.sfx.play(own_, db)
	sounds.append([own_, "", db])
	var p = h.sfx.last_player
	if p == null or h.sfx.asked == was:
		return
	if from > 0.0:
		p.seek(from)
	if till > 0.0:
		var of = p.stream
		_after(till - from, func() -> void:
			if is_instance_valid(p) and p.stream == of:
				p.stop())


## (roll.gd, free_roll.gd) His own roll's sound, where there is one: as_roll, cn_roll, gl_roll, cl_roll, ss_roll.
func rolls_with() -> String:
	var own_: String = "%s_roll" % SOUND_OF[h.cls]
	return own_ if not h.sfx._takes_of(own_).is_empty() else ""


## (MOMENTS THAT MAKE NO SOUND TODAY, each with a name that waits for one: what the kit tells of itself, `t` and, for the ward, `what`)
const SILENT := {"ncRise": "nc_dead_up", "ncCharge": "nc_dead_sent", "ncGone": "nc_dead_gone", "ncClimb": "nc_dead_climb", "ncStrike": "nc_dead_strike", "ncSwap": "nc_swap",
	"glStylish": "gl_stylish", "clWard hit": "cl_ward_caught", "clWard broken": "cl_ward_broken", "ssHit": "ss_hit"}
var _shout_at := -1e9
func _say(e: Dictionary) -> void:
	super(e)
	var own_: String = SILENT.get((str(e["t"]) + " " + str(e["what"])) if e["t"] == "clWard" else str(e["t"]), "")
	# (the arena shouts for him once in two and a half seconds at most)
	if own_ == "gl_stylish":
		if h._clock - _shout_at < 2.5:
			own_ = ""
		else:
			_shout_at = h._clock
	if own_ != "":
		snd(own_, "", linear_to_db(0.8))


## (his own) Which of his tap's sounds blow `b` has.
func tap_sound(b: int) -> int:
	return b % 3 + 1


## (his tap as it goes, each of the row its own: nc_tap1, nc_tap2, nc_tap3)
func _release_sound(def: Dictionary) -> void:
	snd("%s_tap%d" % [SOUND_OF[h.cls], tap_sound(maxi(0, blow))], "swing" if str(def["kind"]) == "melee" else "shot", linear_to_db(0.8))


## (his own) His big move let go, before the blow has left him (six_big.gd lands).
func big_let_go() -> void:
	pass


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

## Picture `i` of his own list `n`, [list, picture]; [] where he has no such list.
func pic_of(n: String, i: int) -> Array:
	if not h.art.lists.has(n):
		return []
	return [h.art.named(n), clampi(i, 0, int(h.art.lists[n]["n"]) - 1)]


## THE ROLL IS FREE, and a talent has made something else of it: what he goes in, `t` seconds into it (free_roll.gd look); [] his roll's own pictures.
func roll_look(_mv: Dictionary, _t: float) -> Array:
	return []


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
		# (THE GLADIATOR'S TWO SWORDS: wound up in under a tenth of a second, three pictures of a slow screen: the nearest of his five, not the last one gone by, or he is seen in his guard and then all
		# wound up, with nothing between. The blow lands when it landed.)
		if str(h.cls) == "gladiator" and wind > 0.0 and wind < 0.12 and t < wind:
			f = mini(roundi(t / wind * float(L["hit"]) * float(L["fps"])), roundi(float(L["hit"]) * float(L["fps"])) - 1)
	elif L["loop"] != null and loop:
		var from := clampi(roundi(float(L["loop"]) * float(L["fps"])), 0, count - 1)
		f = floori(maxf(0.0, t) * float(L["fps"]) + 1e-6)
		if f >= count:
			f = from + (f - from) % (count - from)
	else:
		f = floori(maxf(0.0, t) * float(L["fps"]) + 1e-6)
	# (THE CANNONEER: the picture the shot goes off in stands a tenth of a second, as his page shows it, his whole weight behind the gun and the fire at its mouth; painted, it is there for one
	# picture only, and the fire was seen at his hip with the gun up again. The shot itself goes when it went.)
	if str(h.cls) == "cannoneer" and n.begins_with("tap") and L["hit"] != null:
		var at := roundi(float(L["hit"]) * float(L["fps"]))
		if f > at:
			f = maxi(at, f - 3)
	_shown = [n, posmod(f, count) if loop and L["loop"] == null else clampi(f, 0, count - 1)]
	return [Art.number(n), _shown[1]]


var _shown: Array = ["stand", 0]
var _habit := {"t": 0.0, "wait": 6.0, "n": ""}


## (his own) The file the picture he is in now is out of: his own, unless he has some in a file beside it.
func art_shown():
	return h.art


## Where his weapon's point is now, screen pixels from his foot (his own pictures say it), or Vector2.INF.
func tip() -> Vector2:
	if not own():
		return Vector2.INF
	var p: Vector2 = art_shown().tip(_shown[0], h._side, _shown[1])
	return p * 2.0 if p != Vector2.INF else p


## The other end of what strikes (the bake's `root`).
func root() -> Vector2:
	if not own():
		return Vector2.INF
	var p: Vector2 = art_shown().tip(_shown[0], h._side, _shown[1], "root")
	return p * 2.0 if p != Vector2.INF else p


## The other hand's (the bake's `tip2`), where both strike.
func tip2() -> Vector2:
	if not own():
		return Vector2.INF
	var p: Vector2 = art_shown().tip(_shown[0], h._side, _shown[1], "tip2")
	return p * 2.0 if p != Vector2.INF else p


func picture(side: int) -> Array:
	if own():
		colours()
		return _by_name()
	return _stand_in(side)


func _by_name() -> Array:
	var moving := _way_of() >= 0
	if not h.alive:
		var f := named("fall", h._down_for)
		return f if not f.is_empty() else named("struck_f", h._down_for)
	var mine := own_picture(moving)
	if not mine.is_empty():
		return mine
	if not channel.is_empty():
		return named("hold_on", float(channel["t"]), true)
	if not attack.is_empty():
		var s: int = attack["skill"]
		if s == 1:
			return named("hold_end", let_go_t) if let_go_t >= 0.0 else named("hold", float(attack["age"]), false, float(attack["wind"]))
		var tap := "tap%d" % (maxi(0, int(attack.get("blow", 0))) + 1)
		_tail = {"n": tap, "at": _clock - float(attack["age"]) + float(attack["wind"])}
		return named(tap, float(attack["age"]), false, float(attack["wind"]))
	# (the blow made and no other begun: seen out to its end, back into his stance)
	if not _tail.is_empty():
		var L0 = h.art.lists.get(_tail["n"])
		var t0: float = _clock - float(_tail["at"]) + (float(L0["hit"]) if L0 != null and L0["hit"] != null else 0.0)
		if not moving and L0 != null and t0 < _secs(_tail["n"]):
			return named(_tail["n"], t0)
		if not moving and L0 != null and bool(L0["home"]) and t0 - _secs(_tail["n"]) < _secs(_tail["n"] + "_home"):
			return named(_tail["n"] + "_home", t0 - _secs(_tail["n"]))
		_tail = {}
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


var _tail := {}


## (his own) A picture of his own rules that comes before the common ones; [] none.
func own_picture(_moving: bool) -> Array:
	return []


## His weapon as his pictures know it: 0 to 2 the plain kind's three, 3 anything rare.
func weapon_look(names: Array) -> int:
	var it = h.uniques.loot.gear.get("mainhand") if h.uniques != null and h.uniques.loot != null else null
	if not it is Dictionary:
		return 0
	if int(it.get("rarity", 0)) >= 3:
		return 3
	return maxi(0, names.find(str(it.get("base", ""))))


## A bake whose `looks` are its weapon's colours and whose `worn`, where it has one, what counts on him (nine steps), both laid on: `names` the looks, plainest to rarest.
const TIERS := [["Iron", "Steel", "War"], ["Iron", "Hooked", "Night"]]
func looks_and_worn(names: Array) -> void:
	if not h.art.more.has("looks"):
		return
	var it = h.uniques.loot.gear.get("mainhand") if h.uniques != null and h.uniques.loot != null else null
	var i := 0
	if it is Dictionary:
		for T_ in TIERS:
			i = maxi(i, T_.find(str(it.get("base", "")).get_slice(" ", 0)))
		if int(it.get("rarity", 0)) >= 3:
			i = 3
	var step := clampi(floori(float(worn()["k"]) * 8.0 + 0.001), 0, 8) if h.art.more.has("worn") else 0
	look_name = names[i]
	var key := "%s %d" % [names[i], step]
	if key != h.art._key_now:
		h.art.relit(key, (h.art.more["looks"][names[i]]["inks"] as Dictionary).merged(h.art.more["worn"]["inks"][step] if h.art.more.has("worn") else {}, true))


var look_name := "plain"


## What the fight tells that his own paint shows already: the common arc of a swing, the common ring of a blast. A word's own burst (Volatile) is seen.
func quiet(e: Dictionary) -> bool:
	if not own():
		return false
	var t := str(e.get("t", ""))
	return t == "swing" or t == "burst" and not (e.get("words", []) as Array).has("volatile") and not e.has("meld")


## (his own) His colours of this moment (six_art.gd relit), told before each picture.
func colours() -> void:
	pass


func _secs(n: String) -> float:
	var L = h.art.lists.get(n)
	return float(L["n"]) / float(L["fps"]) if L != null else 0.0


## His stand-in: the big move his slow attack's pictures, wound up as he charges, held, and let go.
func _stand_in(side: int) -> Array:
	var c = C["lists"].get("20")
	var b = h.big
	if c != null and b != null and (b.st != "" or b.end_t >= 0.0):
		var n: int = h.art.count(side, 20)
		var at: int = floori(float(c["hit"]) * float(c["fps"])) - 1 if c["hit"] != null else 6
		if str(b.D["kind"]) == "channel" and b.st == "hold":
			return [20, floori(float(b.t) * 40.0) % maxi(1, n)]
		if b.st == "hold":
			return [20, clampi(roundi(minf(1.0, float(b.t) / 2.4) * at), 0, maxi(0, n - 1))]
		if b.st == "go":
			return [20, clampi(at + 1 + floori(float(b.t) * float(c["fps"])), 0, maxi(0, n - 1))]
	return super.picture(side)


## His fall drawn, where it is: it stays, and only its last goes (hero.gd).
func fall_alpha(t: float) -> float:
	if own() and h.art.lists.has("fall"):
		return clampf(1.0 - (t - _secs("fall") - 0.8), 0.0, 1.0)
	return clampf(1.0 - t, 0.0, 1.0)


func _clear_own() -> void:
	_gone()


## (his own) What he left in the place he is leaving.
func _gone() -> void:
	pass
