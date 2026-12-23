## THE DEMON, a hero of his own (`DEMON_HERO`, off; `--demonhero=1`, and then `--cls=demon`): the Warlock's Living Shadow, always: no
## bar to fill, no button, never the man. One way of playing: "I walk into the middle of them and everything burns." The Warlock
## (heroes/warlock.gd) is as he was: the pictures are shared (warlock-demon-*), the moves here are not. EVERY NUMBER A FIRST NUMBER (N).
##   TAP, CLAW RAKE       left claw, then right, each across everything before him to 3.5 tiles: 80%, and it Burns. About once a
##                        second, its wind-up nearly as it is drawn (0.47 s drawn, 0.42 played; the Warlock's demon plays it in 0.16).
##   THE BLAZE            a ring of his fire on the floor round him, 2 tiles to 5 (`blaze`, 0 to 1). Whoever stands in it Burns: 40% of
##                        attack damage a second, 4 s, THE GAME'S OWN BURN (monster.gd burn_t), so that all that asks "is it burning"
##                        says yes. Fed by every enemy burning near him and by each that dies burning; sinks when nothing burns. At its
##                        widest his Burn is twice as hot and he takes 30% less.
##                        THE FEWER THAT BURN, THE HOTTER EACH ONE BURNS: one alone 100% hotter, two 50%, three 25%, from four on
##                        nothing (`lone`), and its flames as much taller. What the ring adds and what this adds are added together.
##                        And one alone feeds his ring as three do (`alone`): it fills it in 8 s, not 24.
##                        With more than six burning their Burn is told in one number a second over the ring's far edge.
##   HOLD, DAMNING        claws into the floor, the strain (0.8 s drawn, 0.7 played), and he rips the fire up: every burning enemy in his
##                        ring takes 80% and 150% of all the Burn left on it, thrown back and Staggered; the fires are out, the ring at
##                        its smallest.
##   SWIPE, SMOKE STEP    six tiles through whatever stands there, unhurt; those it passes 60% and Burn; it slams down where it comes
##                        out, 60% within 2.4 tiles, the ground burning 3 s. The ring goes with him.
##   HE ROARS as he sets foot on a floor; fallen, his fire dies, he sinks onto one knee and crumbles.
## His look: heroes/demon_look.gd.
extends "res://scripts/heroes/kit.gd"

static var DEMON_HERO := false

static var N := {
	"burn": {"share": 0.4, "secs": 4.0, "tick": 0.5, "lone": [1.0, 1.0, 0.5, 0.25], "crowd": 6},
	"ring": {"least": 2.0, "most": 5.0, "near": 8.0, "fill": 24.0, "each": 1.0, "boss": 4.0, "alone": 3.0, "sink": 5.0, "death": 0.05, "home": 0.42, "hot": 2.0, "less": 0.3, "cools": 0.9},
	"damning": {"pay": 1.5, "throw": 2.4},
	"step": {"secs": 0.3, "slam": 0.067, "burst": 2.4, "groundR": 2.0, "groundSecs": 3.0, "land": 0.86},
	"roar": {"secs": 1.4, "burst": 0.27, "held": 0.75, "first": 63},
	"fall": {"sag": 0.95, "crumble": 0.65, "last": 52},
	"rakeKick": 2.5, "hitStop": 0.05, "ripStop": 0.1,
}
## (his run: its pictures sixty to a second of it; dropping onto all fours, 19 pictures, into the run at `startAt`; rearing up, 15)
const RUN_N := 42
const DROP_N := 19

## His ring, 0 (2 tiles) to 1 (5 tiles); whether it is at its widest, white-hot (till it has sunk to `cools`)
var blaze := 0.0
var hot := false
## (his fires running home: {x, y, t, w}; his burning ground: {x, y, r, t, dur, dps}; what Flame adds to each one's Burn, by the monster)
var homes: Array = []
var grounds: Array = []
var _mine := {}
var _tick_t := 0.0
var _ripping := false
## (how many burn near him now, a boss four: for his look and the checks)
var burning := 0.0
## (and how many, each as one: what makes each one's Burn hotter, `lone`)
var fires := 0
var roar_t := -1.0
var _roar_due := false
## (the floor fades in as he comes: he roars once it is to be seen)
var _fade := 0.0
var _land_t := -1.0
var _deny := 0.0
var _stopped := false
## (his legs: how far he had run when he set off; when he pulled up, and at what of his stride)
var _ran_from := -1.0
var _rear_t := -1.0
var _rear := 0
## (the picture he is seen in now: [side, list, frame], for the fire on him)
var shown: Array = [0, 0, 0]
## (what his look, made of the Warlock's, asks of a kit)
var bound := {}
var souls: Array = []


static func on() -> bool:
	return DEMON_HERO


## His class, his three moves and his empty tree laid into the game's own tables, once, with the switch on (main.gd set_class).
static func install(loot = null) -> void:
	var D: Dictionary = Words.data()
	if not D["classes"].has("demon"):
		D["classes"]["demon"] = {"name": "Demon", "blurb": "Walk into the middle of them. Everything burns.", "primary": "str", "two": null,
			"attrs": {"str": 14, "dex": 6, "int": 8}, "starts": "wraps", "moves": ["dmrake", "dmdamning", "dmstep"]}
		var S: Dictionary = D["skills"]
		S["dmrake"] = (S["rake"] as Dictionary).duplicate(true)
		S["dmrake"].merge({"id": "dmrake", "dmg": 0.8, "range": 3.5, "arc": true, "arcCos": -0.1, "windup": 0.42, "follow": 0.5,
			"desc": "Rake every enemy in front of you, up to 3.5 tiles, for 80% damage. Applies Burn. Burn: Take 40% of attack damage per second for 4 seconds. Enemies in your ring of fire also Burn."}, true)
		S["dmdamning"] = (S["damning"] as Dictionary).duplicate(true)
		S["dmdamning"].merge({"id": "dmdamning", "dmg": 0.8, "cooldown": 4.5, "mana": 16, "radius": 5.0, "windup": 0.7, "follow": 0.8,
			"desc": "Every Burning enemy in your ring takes 80% damage and 150% of its remaining Burn at once. Knocks back and applies Stagger. Puts out their Burns and shrinks your ring."}, true)
		S["dmstep"] = (S["demonstep"] as Dictionary).duplicate(true)
		S["dmstep"].merge({"id": "dmstep", "dmg": 0.6, "cooldown": 4, "range": 6, "radius": 1.2,
			"desc": "Turn to smoke and pass through enemies, up to 6 tiles, for 60% damage. Applies Burn. Where you land, hit enemies within 2.4 tiles for 60% damage and leave Burning Ground for 3 seconds."}, true)
	# (the weapon he begins with: the wraps', whose numbers are the greatsword's; a kind of his own is still to be made)
	if loot != null and not loot._starters.has("demon"):
		loot._starters["demon"] = (loot._starters["brawler"] as Dictionary).duplicate(true)


func _init(hero) -> void:
	h = hero
	cls = "demon"
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/heroes/clips.json"))
	clips = all
	C = all["warlock:demon"]
	T = {"tune": all["tune"]}
	for k in ["rangerArrow", "volleySeen", "trackAim", "palette", "ramps", "crackle", "swap"]:
		T[k] = all[k]
	limit_changed()


func ring_r() -> float:
	return lerpf(float(N["ring"]["least"]), float(N["ring"]["most"]), blaze)


## (hero.gd _talent_guard) What a blow on him comes to: 30% less with the ring at its widest.
func demon_guard() -> float:
	return 1.0 - float(N["ring"]["less"]) if hot else 1.0


func look_key() -> String:
	return "roar" if roar_t >= 0.0 else "dungeon"


# =====================================================================================================================
# EACH STEP

func step(dt: float, way: Vector2, hooked: bool) -> bool:
	_deny = maxf(0.0, _deny - dt)
	if _land_t >= 0.0:
		_land_t += dt
		if _land_t >= float(N["step"]["land"]) or (_land_t > 0.36 and way != Vector2.ZERO) or not attack.is_empty():
			_land_t = -1.0
	_tick(dt)
	_fade = maxf(0.0, _fade - dt)
	if _roar_due and _fade <= 0.0 and not h.in_town and h.alive and h._arrive_t < 0.0 and h.scene_pace <= 0.0:
		_roar_due = false
		_roar_begins()
	if roar_t >= 0.0:
		_roar_goes(dt, way)
		if roar_t >= 0.0:
			return true
	return _act(dt, way, hooked)


func _step_own(dt: float) -> void:
	if h.monsters == null or h.in_town or not h.alive:
		burning = 0.0
		fires = 0
		blaze = 0.0
		hot = false
		return
	var R: Dictionary = N["ring"]
	# THE RING FED: every enemy burning near him, a boss as four; with nothing burning it sinks
	burning = 0.0
	fires = 0
	for m in h.monsters.list:
		if is_instance_valid(m) and not m.dead and m.burn_t > 0.0 and m.world.distance_to(h.world) <= float(R["near"]) + m.r:
			burning += float(R["boss"]) if m.boss else float(R["each"])
			fires += 1
	# (one that burns alone feeds it as three do: its fire is so much the greater)
	if burning > 0.0:
		if fires == 1:
			burning = maxf(burning, float(R["alone"]))
		blaze += burning / float(R["fill"]) * dt
	elif homes.is_empty():
		blaze -= dt / float(R["sink"])
	for i in range(homes.size() - 1, -1, -1):
		homes[i]["t"] = float(homes[i]["t"]) + dt
		if float(homes[i]["t"]) >= float(R["home"]):
			blaze += float(R["death"]) * float(homes[i]["w"])
			homes.remove_at(i)
	blaze = clampf(blaze, 0.0, 1.0)
	if not hot and blaze >= 1.0:
		hot = true
		_say({"t": "blazeFull", "x": h.world.x, "y": h.world.y})
		h.sfx.play("furnace_out", linear_to_db(0.8))
		h.kick(3.0)
	elif hot and blaze < float(R["cools"]):
		hot = false
	for i in range(grounds.size() - 1, -1, -1):
		grounds[i]["t"] = float(grounds[i]["t"]) + dt
		if float(grounds[i]["t"]) >= float(grounds[i]["dur"]):
			grounds.remove_at(i)
	# WHO STANDS IN IT, OR ON HIS BURNING GROUND, BURNS
	_tick_t -= dt
	if _tick_t > 0.0:
		return
	_tick_t += float(N["burn"]["tick"])
	var there := {}
	for m in h.monsters.list:
		if not is_instance_valid(m) or m.dead or m.state == "rise" or h.monsters.shut_in(m):
			continue
		there[m.get_instance_id()] = true
		var inside: bool = m.world.distance_to(h.world) <= ring_r() + m.r and h.monsters.sees(h.world, m.world)
		if not inside:
			for g in grounds:
				if m.world.distance_to(Vector2(g["x"], g["y"])) <= float(g["r"]) + m.r:
					inside = true
					break
		if inside:
			_light(m)
		elif m.burn_t > 0.0:
			_as_hot_as_now(m)
	for id in _mine.keys():
		if not there.has(id):
			_mine.erase(id)


# =====================================================================================================================
# HIS FIRE: the game's own Burn

## His Burn now, a second: 40% of attack damage (his tap's average hit, less the tap's own share), of fire; what the ring adds white-hot
## and what so few burning adds, added together.
func burn_dps() -> float:
	var own: float = float(_def(0)["dmg"])
	return h.avg_hit(0, float(N["burn"]["share"]) / own, "fire") * (1.0 + (float(N["ring"]["hot"]) - 1.0 if hot else 0.0) + lone())


## How much hotter each burns for how few do: one alone 1.0, two 0.5, three 0.25, from four on nothing.
func lone() -> float:
	var L: Array = N["burn"]["lone"]
	return float(L[fires]) if fires < L.size() else 0.0


## More than six burning at once: one number for them all (monsters.gd _dots).
func crowded() -> bool:
	return fires > int(N["burn"]["crowd"])


## (monsters.gd _dots) All their Burn in one number, once a second, larger, over the far edge of his ring (never on him).
func tell_burn(all: float) -> void:
	if h.monsters == null or h.monsters.fx == null:
		return
	var fx = h.monsters.fx
	var at: Vector2 = h.world - Vector2(0.7071, 0.7071) * ring_r()
	var up: float = fx.gy(h.world.x, h.world.y) - fx.gy(at.x, at.y)
	fx.floaters.append({"x": at.x, "y": at.y, "z": maxf(14.0, fx.figures.headroom() + 22.0 - up), "text": fx._num(all), "color": Color("#7af8f0"), "t": 0.0,
		"big": true, "drift": 0.0, "scale": 1.5})


## One burning out of his ring with his own fire: as hot as his fire is now, its time running on.
func _as_hot_as_now(m) -> void:
	var had: Dictionary = _mine.get(m.get_instance_id(), {})
	if had.is_empty() or m.burn_base() > float(had["dps"]) * 1.001:
		return
	had["dps"] = burn_dps() + float(had["extra"])
	m.burn_dps = float(had["dps"]) * m.burn_k


## It burns with his fire, `extra` a second on top (Flame in front of the move that struck it). His own fire on it already is as hot
## as his fire is now, no hotter for having been lit when the ring was at its widest; a harder one, of a meld or a ground, is left.
func _light(m, extra := 0.0, secs := -1.0) -> void:
	if m.dead or h.monsters.shut_in(m):
		return
	var id: int = m.get_instance_id()
	var dur: float = secs if secs > 0.0 else float(N["burn"]["secs"])
	var had: Dictionary = _mine.get(id, {})
	var lit: bool = m.burn_t > 0.0
	if lit and not had.is_empty():
		extra = maxf(extra, float(had["extra"]))
	var dps: float = burn_dps() + extra
	if not lit:
		_say({"t": "hellOn", "id": m.id, "x": m.world.x, "y": m.world.y})
	if lit and not had.is_empty() and m.burn_base() <= float(had["dps"]) * 1.001:
		m.burn_dps = dps * m.burn_k
		m.burn_t = maxf(m.burn_t, dur)
	else:
		var left: float = m.burn_t
		m.set_alight(dps, maxf(dur, left))
	m.burn_ground = false
	if m.last_skill < 0:
		m.last_skill = 0
	_mine[id] = {"dps": dps, "extra": extra}
	if m.state == "sleep":
		h.monsters.wake(m)


## (hero.gd hit_monster) What a hit of his sets going: the rake's and the smoke step's Burn; Flame in front of either makes it hotter
## (its own Burn on top of his), Lasting longer. Damning puts fires out: it lights none (_rip).
func on_hit(m, i: int, dmg: float) -> void:
	if i == 0:
		_rake_landed()
	if m.dead or i == 1:
		return
	_light(m, _flame_of(i, dmg), float(N["burn"]["secs"]) * float(h.loadout.r(i)["last"]))


func _flame_of(i: int, dmg: float) -> float:
	var r: Dictionary = h.loadout.r(i)
	return dmg * float(r["ignite"]) / 3.0 * float(r["pace"]) * float(r.get("burn_k", 1.0)) if float(r["ignite"]) > 0.0 else 0.0


## (hero.gd killed) One that dies burning near him: its fire runs home to him, and feeds the ring as it reaches him.
func on_kill(m) -> void:
	if _ripping or m.burn_t <= 0.0 or not h.alive or m.world.distance_to(h.world) > float(N["ring"]["near"]) * 1.5:
		return
	homes.append({"x": m.world.x, "y": m.world.y, "t": 0.0, "w": float(N["ring"]["boss"]) if m.boss else 1.0})
	h.sfx.play("fire", linear_to_db(0.35))


# =====================================================================================================================
# HIS MOVES

## THE TAP: kit.gd's own, but its wind-up played nearly as drawn, up to 0.45 of the time between blows (the rest: 0.4).
func _use_basic(at: Vector2) -> void:
	var rate: float = maxf(0.3, float(h.loadout.r(0)["rate"])) * h.attack_pace()
	if h.chill_t > 0.0:
		rate *= 1.0 - h.chill_k * 0.5
	swing_t = 1.0 / rate
	_face(at)
	combo = 1 if combo == 0 and combo_t > 0.0 else 0
	combo_t = 1.0 / rate + float(T["tune"]["comboWindow"])
	swing_step = {"v": h.face * float(T["tune"]["swingStep"]), "t": float(T["tune"]["swingStepTime"]), "left": float(T["tune"]["swingStepTime"])}
	_begin(0, at, minf(float(_def(0)["windup"]) / h.tap_pace(), 0.45 / rate) * (float(h.m52.windup_k(0)) if h.m52 != null else 1.0))


## THE HOLD: not where nothing in his ring burns: nothing to rip up, and nothing spent.
func _use_skill(i: int, at: Vector2) -> void:
	if i == 1 and h.move_open(1) and charges[1] >= 1 and h.mana >= h.mana_to_begin(1) and _fuel().is_empty():
		if _deny <= 0.0:
			_deny = 1.0
			h.sfx.play("deny")
			h._tell({"t": "text", "x": h.world.x, "y": h.world.y, "text": "Nothing burns", "color": "#7af8f0"})
		return
	super(i, at)


func _begin(i: int, at: Vector2, wind: float) -> void:
	super(i, at, wind)
	_land_t = -1.0
	if i == 1:
		h.sfx.play("power", linear_to_db(0.7))
		_say({"t": "strain", "x": h.world.x, "y": h.world.y, "secs": wind})


## (what Damning would pay out now: the burning in his ring)
func _fuel() -> Array:
	var out: Array = []
	if h.monsters == null:
		return out
	var rad: float = ring_r() * float(h.loadout.r(1)["size"])
	for m in h.monsters.list:
		if is_instance_valid(m) and not m.dead and m.burn_t > 0.0 and not h.monsters.shut_in(m) and m.world.distance_to(h.world) <= rad + m.r:
			out.append(m)
	return out


func _release_sound(_d: Dictionary) -> void:
	h.sfx.play("rake", linear_to_db(0.9))


func _deliver(i: int, from: Vector2, to: Vector2, frac: float, primary: bool) -> void:
	var r: Dictionary = h.loadout.r(i)
	var def := _def(i)
	var way := to - from
	way = way / way.length() if way.length() >= 0.01 else h.face
	var each: float = frac * float(r["count_dmg"])
	var kind := str(def["kind"])
	h._cast(i, kind, from, way, not primary)
	if primary:
		h._time_word_sound(i)
	if kind == "melee":
		for k in int(r["count"]):
			if k == 0:
				h._strike(i, from, way, each, 0, not primary, float(def["range"]))
			else:
				_after(0.13 * k, func() -> void: h._strike(i, from if not primary else h.world, way, each, k, not primary, float(def["range"])))
	elif kind == "damning":
		if primary:
			h.sfx.play("damning", linear_to_db(1.0))
		var rad: float = ring_r() * float(r["size"])
		for k in int(r["count"]):
			if k == 0:
				_rip(from, rad, each, 0, not primary)
			else:
				_after(0.28 * k, func() -> void: _rip(h.world, rad, each, k, not primary))
	if primary and float(r["echo"]) > 0.0:
		h._echo_of(i, kind, from, way, func() -> void: _deliver(i, from, to, float(h.loadout.r(i)["echo"]), false))
	if primary:
		_used(i, from, way, frac, true)


## DAMNING: every burning enemy within `rad` struck and all the Burn left on it paid at once, half as much again; thrown back and
## Staggered (a boss the damage only). The fires are out, the ring at its smallest. Its second eruption (Twin) and its echo strike
## whoever stands there: their fires are out already. Flame in front of it leaves them burning after, with Flame's own fire.
func _rip(at: Vector2, rad: float, frac: float, n: int, echo: bool) -> void:
	var D: Dictionary = N["damning"]
	var them: Array = []
	var spots: Array = []
	var again := n > 0 or echo
	if h.monsters != null:
		for m in h.monsters.list:
			if is_instance_valid(m) and not m.dead and not h.monsters.shut_in(m) and (again or m.burn_t > 0.0) and m.world.distance_to(at) <= rad + m.r:
				them.append(m)
				spots.append({"id": m.id, "x": m.world.x, "y": m.world.y})
	_say({"t": "rip", "x": at.x, "y": at.y, "at": spots, "r": rad, "n": n, "echo": echo})
	if h.loadout.wfronts(1).has("heavy"):
		h._tell({"t": "heavy", "x": at.x, "y": at.y, "r": rad, "big": true})
	h.kick(2.0 if again else 7.0)
	h.sfx.play("slam" if again else "explode", linear_to_db(0.6 if again else 1.0))
	_ripping = true
	var hits := 0
	for m in them:
		if not is_instance_valid(m) or m.dead:
			continue
		var owed: float = m.burn_dps * m.burn_t if m.burn_t > 0.0 else 0.0
		h.hit_monster(m, 1, frac, hits >= 3)
		hits += 1
		var relit: float = _flame_of(1, h.avg_hit(1, frac))
		if not m.dead and owed * float(D["pay"]) >= 1.0:
			m.damage(h.side(m, roundf(owed * float(D["pay"])), 1), "fire", false, true, [], false, true, 1)
		if m.dead:
			continue
		m.burn_t = 0.0
		m._burn_out()
		m.burn_owed = 0.0
		_mine.erase(m.get_instance_id())
		if relit > 0.0:
			m.set_alight(relit, 3.0 * float(h.loadout.r(1)["last"]))
		if not m.boss:
			m.throw_from(at, float(D["throw"]), 0.25)
			m.stagger_from(at)
	_ripping = false
	if hits > 0:
		h._landed_on(1)
		if float(h.loadout.r(1)["pull"]) > 0.0:
			h.city.pull_in(1, at, rad, false)
	h._break_props(1, at, rad * 0.6)
	if not again:
		blaze = 0.0
		hot = false
		# (a moment before the ring lights them again: the fires are seen to be out)
		_tick_t = maxf(_tick_t, 0.6)
		_stop(float(N["ripStop"]))
	if n == 0:
		h._wake(1, at, rad, frac)


## A rake landed: the screen shakes and the world stops a breath, once a rake.
func _rake_landed() -> void:
	h.kick(float(N["rakeKick"]))
	_stop(float(N["hitStop"]))


func _stop(secs: float) -> void:
	if _stopped or Engine.time_scale < 1.0:
		return
	_stopped = true
	Engine.time_scale = 0.08
	h.get_tree().create_timer(secs, true, false, true).timeout.connect(func() -> void:
		Engine.time_scale = 1.0
		_stopped = false)


## SMOKE STEP: to as near where he points as he can see, six tiles at most.
func _use_evasive(at: Vector2, way: Vector2) -> void:
	var def := _def(2)
	at = _evasive_at(at, way)
	if charges[2] < 1:
		return
	if h.mana < h.mana_of(2):
		h.no_mana()
		return
	var land := _reach_point(at, float(def["range"]))
	if land.distance_to(h.world) < 0.5:
		if _deny <= 0.0:
			_deny = 0.8
			h.sfx.play("deny")
			h._tell({"t": "text", "x": h.world.x, "y": h.world.y, "text": "No room", "color": "#8c8090"})
		return
	_pay_evasive()
	_face(at)
	_land_t = -1.0
	h.sfx.play("smokestep")
	var r: Dictionary = h.loadout.r(2)
	var x0: Vector2 = h.world
	var dir: Vector2 = (at - x0).normalized()
	h._cast(2, "smoke", x0, dir)
	h._boons(2)
	h._time_word_sound(2)
	h.last.dodge_surge(x0)
	move = {"kind": "smoke", "from": x0, "to": land, "t": 0.0, "dur": float(N["step"]["secs"]), "hit": [], "demon": true}
	h._act = "lunge"
	if h.move_safe():
		h._invuln = maxf(h._invuln, 0.06)
	_say({"t": "smoke", "x0": x0.x, "y0": x0.y, "x1": land.x, "y1": land.y, "demon": true})
	if float(r["echo"]) > 0.0:
		h._echo_of(2, "smoke", x0, dir, func() -> void: _step_echo(x0, land, float(h.loadout.r(2)["count_dmg"]) * float(h.loadout.r(2)["echo"])))


func _move_step(dt: float) -> void:
	move["t"] = float(move["t"]) + dt
	if h.move_safe():
		h._invuln = maxf(h._invuln, 0.06)
	var k := clampf(float(move["t"]) / float(move["dur"]), 0.0, 1.0)
	var was: Vector2 = h.world
	h.world = (move["from"] as Vector2).lerp(move["to"], k)
	_pass_through(was, h.world)
	if k >= 1.0:
		move = {}
		h._act = ""
		_anim_t = 0.0
		_land_t = 0.0
		_after(float(N["step"]["slam"]), _slam)


## Whoever the smoke passes through between `a` and `b` (a whole step's way, however long the frame): struck and lit, each once.
func _pass_through(a: Vector2, b: Vector2) -> void:
	if h.monsters == null:
		return
	var r: Dictionary = h.loadout.r(2)
	var hit: Array = move["hit"]
	var reach: float = float(_def(2)["radius"]) * float(r["size"])
	for m in h.monsters.list:
		if not is_instance_valid(m) or m.dead or hit.has(m) or h.monsters.shut_in(m):
			continue
		if Geometry2D.get_closest_point_to_segment(m.world, a, b).distance_to(m.world) > reach + m.r:
			continue
		hit.append(m)
		h.hit_monster(m, 2, float(r["count_dmg"]), hit.size() > 3)
		if hit.size() == 1:
			h._landed_on(2)
			if h.loadout.wfronts(2).has("heavy"):
				h._tell({"t": "heavy", "x": m.world.x, "y": m.world.y, "r": reach, "big": false})
			if float(r["pull"]) > 0.0:
				h.city.pull_in(2, m.world, reach * 2.0, false)
		for k in range(1, int(r["count"])):
			_after(0.13 * k, func() -> void:
				if is_instance_valid(m) and not m.dead:
					h.hit_monster(m, 2, float(h.loadout.r(2)["count_dmg"]), true))


func _step_echo(x0: Vector2, x1: Vector2, frac: float) -> void:
	_say({"t": "smoke", "x0": x0.x, "y0": x0.y, "x1": x1.x, "y1": x1.y, "demon": true, "echo": true})
	if h.monsters == null:
		return
	var hits := 0
	for m in h.monsters.list:
		if is_instance_valid(m) and not m.dead and not h.monsters.shut_in(m) \
				and Geometry2D.get_closest_point_to_segment(m.world, x0, x1).distance_to(m.world) <= float(_def(2)["radius"]) * float(h.loadout.r(2)["size"]) + m.r:
			h.hit_monster(m, 2, frac, hits >= 3)
			hits += 1
	if hits > 0:
		h._landed_on(2)


## Out of the smoke, both claws slammed down: everything within 2.4 tiles struck and lit, the ground left burning.
func _slam() -> void:
	if not h.alive:
		return
	var S: Dictionary = N["step"]
	var r: Dictionary = h.loadout.r(2)
	var rad: float = float(S["burst"]) * float(r["size"])
	h.kick(5.0)
	h.sfx.play("slam", linear_to_db(1.0))
	_say({"t": "slam", "x": h.world.x, "y": h.world.y, "r": rad})
	h._blast(2, h.world, rad, float(r["count_dmg"]), "land", false, linear_to_db(0.7))
	grounds.append({"x": h.world.x, "y": h.world.y, "r": float(S["groundR"]) * float(r["size"]), "t": 0.0, "dur": float(S["groundSecs"]) * float(r["last"])})
	_tick_t = 0.0
	h._wake(2, h.world, rad, float(r["count_dmg"]))


## (kit.gd) His claws are in the floor while he strains at it and while he slams it: he does not slide.
func walk_slow() -> float:
	if _land_t >= 0.0 and _land_t < 0.36:
		return 0.0
	if not attack.is_empty() and int(attack["skill"]) == 1 and float(attack["age"]) < float(attack["wind"]) + 0.3:
		return 0.0
	return super()


# =====================================================================================================================
# THE ROAR, AND THE FALL

func _roar_begins() -> void:
	roar_t = 0.0
	h._invuln = maxf(h._invuln, float(N["roar"]["held"]))


func _roar_goes(dt: float, way: Vector2) -> void:
	var R: Dictionary = N["roar"]
	var was := roar_t
	roar_t += dt
	h._invuln = maxf(h._invuln, 0.06)
	if was < float(R["burst"]) and roar_t >= float(R["burst"]):
		h.kick(8.0)
		h.sfx.play("amalgam_roar", linear_to_db(1.0))
		h.sfx.play("explode", linear_to_db(0.5))
		_say({"t": "roar", "x": h.world.x, "y": h.world.y, "r": 5.0, "formed": true})
	# (once it has gone out, whatever is asked of him breaks it off)
	var asked: bool = way != Vector2.ZERO or h.auto_attack or h.auto_whirl or h.auto_lunge != Vector2.INF or Input.is_action_pressed("attack") \
		or Input.is_action_just_pressed("whirl") or Input.is_action_just_pressed("lunge")
	if roar_t >= float(R["secs"]) or (roar_t >= float(R["held"]) and asked):
		roar_t = -1.0
		_anim_t = 0.0
		# (its pictures, among the Warlock's, let go of till the next floor)
		h.arts.erase("roar")
		h.art = h.arts["dungeon"]


func _clear_own() -> void:
	homes.clear()
	grounds.clear()
	_mine.clear()
	blaze = 0.0
	hot = false
	roar_t = -1.0
	_land_t = -1.0
	_ran_from = -1.0
	_rear_t = -1.0
	_roar_due = true
	_fade = 0.4
	if not h.arts.is_empty() and not h.arts.has("roar"):
		h.arts["roar"] = preload("res://scripts/baked_hero.gd").new("res://assets/heroes", "warlock", "dungeon")


## (hero.gd _fall, and coming into a town) Fallen: his fire dies.
func turn_man() -> void:
	blaze = 0.0
	hot = false
	homes.clear()
	grounds.clear()
	roar_t = -1.0
	_land_t = -1.0
	if h.life <= 0.0:
		h.queue_redraw.call_deferred()
		_say({"t": "fallen", "x": h.world.x, "y": h.world.y})
		h.sfx.play("furnace_out", linear_to_db(0.7))


## (hero.gd, fallen) How much of his picture is there `t` seconds into his fall: whole; his look crumbles it (demon_look.gd).
func fall_alpha(t: float) -> float:
	return 1.0 if t < float(N["fall"]["sag"]) + float(N["fall"]["crumble"]) else 0.0


# =====================================================================================================================
# HIS PICTURES

func _own_picture(side: int) -> Array:
	if not h.alive:
		return [56, mini(int(N["fall"]["last"]), floori(h._down_for / float(N["fall"]["sag"]) * 52.0))]
	if roar_t >= 0.0:
		return [56, mini(h.art.count(side, 56) - 1, int(N["roar"]["first"]) + floori(roar_t * 30.0))]
	if not move.is_empty():
		var n: int = h.art.count(side, 39)
		return [39, clampi(floori(float(move["t"]) / float(move["dur"]) * n), 0, n - 1)]
	if _land_t >= 0.0:
		return [45, mini(h.art.count(side, 45) - 1, floori(_land_t * 30.0))]
	return []


## kit.gd's, with his setting off (he drops onto all fours) and his pulling up (he rears onto two legs), as they are drawn.
func picture(side: int) -> Array:
	var p: Array = _own_picture(side)
	if p.is_empty():
		p = _on_his_legs(side)
	if p.is_empty():
		p = super(side)
	shown = [side, 200 if roar_t >= 0.0 else int(p[0]), int(p[1]) - (int(N["roar"]["first"]) if roar_t >= 0.0 else 0)]
	return p


func _on_his_legs(side: int) -> Array:
	var stride: float = C["walkStride"]
	var per := stride / RUN_N
	if not attack.is_empty() or not move.is_empty():
		_ran_from = -1.0
		_rear_t = -1.0
		return []
	if _way_of() >= 0:
		if _ran_from < 0.0 or h.walked < _ran_from:
			_ran_from = h.walked
		_rear_t = -1.0
		var i := roundi((h.walked - _ran_from) / per)
		if i < DROP_N:
			return [1, i]
		return [2, posmod(i - DROP_N + roundi(float(C["startAt"]) * RUN_N), RUN_N)]
	if _ran_from >= 0.0:
		# (he pulls up: from where in his stride he is, one of eight; one that had hardly set off only stands)
		var i := roundi((h.walked - _ran_from) / per)
		_ran_from = -1.0
		if i >= DROP_N:
			_rear = posmod(roundi(posmod(i - DROP_N + roundi(float(C["startAt"]) * RUN_N), RUN_N) / float(RUN_N) * 8.0), 8)
			_rear_t = _clock
		_anim_t = 0.0
	if _rear_t >= 0.0:
		var f := floori((_clock - _rear_t) * 30.0)
		if f < h.art.count(side, 6 + _rear):
			return [6 + _rear, f]
		_rear_t = -1.0
		_anim_t = 0.0
	return []


func readiness() -> Dictionary:
	var r := super()
	r["blaze"] = blaze
	return r
