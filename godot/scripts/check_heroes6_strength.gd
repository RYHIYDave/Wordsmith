## HOW STRONG EACH HERO IS (`--only=heroes6 --heroes6=1 --cls=<any> --part=strength --jobs=1,8,15,b1,b5,b10 --seed=<n>`): the game's own player (check_run_time.gd's
## middling hand, who can be hurt) on a floor from its start to its boss's death, or (b) at that floor's boss alone, everybody else on the floor
## taken off. A line a job, STRENGTH and JSON: seconds, falls, and the harm he does a second of fighting (what life the monsters lost, and
## no more than they had).
##   THE SAME FOR EVERY HERO: the level select's hero for the floor (one of the six: the hero's whose weapon his is made of, the points and the weapon's
## own turned to his attribute), his talents taken in the tree's own order as far as his level goes, Fire on his tap, from floor 6 Power on his hold;
## swipe+hold on, so every one of them dodges with the plain roll; a flask under 35% of his life; fallen, up again where he fell with half his life.
##   WHAT THE HAND KNOWS OF A HERO (`_holds`, `_big`): when his hold is worth it, as his card says it; his big move into three foes or more or a boss.
extends "res://scripts/check_run_time.gd"

const Six := preload("res://scripts/heroes/six.gd")
const Arms := preload("res://scripts/heroes/six_arms.gd")
const Tal := preload("res://scripts/talents.gd")
const W := preload("res://scripts/words.gd")
const REACH := {"necromancer": 1.8, "assassin": 1.8, "gladiator": 1.6, "cleric": 1.9, "warrior": 1.6}

var harm := 0.0
var fight := 0.0
var _had := {}
var _keep := 0.0
var bigs := 0
## (the seconds played, the game's own: a blow's slow moment counts as the little it is)
var clock := 0.0
var alone := false


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	hurts = true
	CAP = float(M._arg("secs")) if M._arg("secs") != "" else 420.0
	if M._touch != null:
		M._touch.on = false
		M._touch.set_process(false)
	var c := str(M._arg("cls"))
	M.set_swipehold(true)
	for j in str(M._arg("jobs")).split(",", false):
		alone = j.begins_with("b")
		await _job(c, int(j.trim_prefix("b")), int(M._arg("seed")) if M._arg("seed") != "" else 1, j)


## The hero for floor `f`.
func made(c: String, f: int) -> Dictionary:
	var of: String = Arms.STARTER.get(c, c)
	var r: Dictionary = M.trial_run(of, maxi(2, f)).duplicate(true)
	r["cls"] = c
	if f == 1:
		r = {"cls": c, "mode": "normal", "level": 1, "xp": 0, "points": 0, "words": {"fire": 1}, "gold": 0, "depth": 1, "cleared": 0, "way": 1, "ring": true, "body": true}
	elif of != c:
		var was: String = W.data()["classes"][of]["primary"]
		var own: String = W.data()["classes"][c]["primary"]
		if was != own:
			var a: Dictionary = r["attrs"]
			var t = a[was]
			a[was] = a[own]
			a[own] = t
			for s in r["gear"]:
				var it = r["gear"][s]
				if it is Dictionary:
					for m in it.get("mods", []):
						if m[0] == was:
							m[0] = own
		Arms.turn(r["gear"], c)
	r["front"] = [["fire"], [], []] if f <= 5 else [["fire"], ["power"], []]
	r["asked"] = true
	r["oneLife"] = true
	if f in [2, 3]:
		r["furnace"] = "asked"
	if f >= 6:
		r["meld"] = "open"
		r["furnace"] = "done"
	return r


func _job(c: String, f: int, sd: int, name: String) -> void:
	seed(7000 + f * 100 + sd)
	M.set_class(c, true)
	SaveT.restore_run(M, made(c, f))
	M.set_class(c, false)
	if f == 1 and Six.OF.has(c):
		M.loot.gear["mainhand"] = M.loot._starters[c].duplicate(true)
	h.talents = []
	for p in 12:
		for t in Tal.tree(c)["talents"]:
			if Tal.take_problem(c, M.loot.level, h.talents, t["id"]) == "":
				h.talents.append(t["id"])
	h.talents_changed()
	M.loot.taught = true
	h.walked = 1000.0
	M.loot.derive()
	h.loadout.set_level(M.loot.level, true)
	await M.go_to("floor%d" % f, "down" if f > 1 else "stairs")
	await M._wait(1.0)
	h.first_levels = f == 1
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.mana = h.max_mana
	M.loot.potions = M.loot.POTIONS
	if DisplayServer.get_name() == "headless":
		M._place.visible = false
		for n in M.get_children():
			if n is CanvasLayer:
				n.visible = false
	if alone:
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not m.boss and not m.has_meta("piece"):
				M._monsters.take_off(m)
	_bosses = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)
	if alone and M.stone != null and M.stone.landing != Vector2.INF:
		# (over to the Colossus's stone as the causeway's end carries him: its own _carry; the player here does not know the causeway)
		M.stone.met = true
		await M.stone._carry(true)
	elif alone and not _bosses.is_empty():
		_near_it(_bosses[0])
	falls = 0
	flasks = 0
	last_ev = -99.0
	winds = {}
	met = {}
	over = -1.0
	harm = 0.0
	fight = 0.0
	bigs = 0
	clock = 0.0
	_had = {}
	var u: Array = h.uses.duplicate()
	var wall := Time.get_ticks_msec()
	var r: Dictionary = await _play(f, 1.0)
	print("STRENGTH " + JSON.stringify({"cls": c, "job": name, "seed": sd, "s": snappedf(clock, 0.1), "won": _boss_down(), "falls": falls, "flasks": flasks,
		"fight": snappedf(fight, 0.1), "harm": roundi(harm), "hps": snappedf(harm / maxf(0.1, fight), 0.1), "hit": roundi(h.avg_hit(0, 1.0)),
		"life": roundi(h.max_life), "level": M.loot.level, "talents": h.talents.size(), "uses": range(3).map(func(i): return h.uses[i] - u[i]), "bigs": bigs, "stalls": r["stalls"], "met": met.size(), "wall": (Time.get_ticks_msec() - wall) / 1000}))


var _bosses: Array = []
func _boss_down() -> bool:
	return not _bosses.is_empty() and _bosses.all(func(m): return not is_instance_valid(m) or m.dead)


## (the boss alone: he is put down twelve steps of his way from it, the walk there being the floor's own)
func _near_it(b) -> void:
	var dist: PackedInt32Array = _flood(_tile_of(b.world))[0]
	for i in dist.size():
		if dist[i] == 12:
			h.world = Vector2(i % M.map.w + 0.5, i / M.map.w + 0.5)
			h._place()
			return


func _reach_of(_was: float) -> float:
	return float(REACH.get(h.cls, 5.0))


func _mid(dt: float, t: float) -> bool:
	clock += dt
	_count(dt)
	var out: bool = super(dt, t)
	# (the hand's dodge: the roll, for every hero)
	if h.auto_lunge != Vector2.INF:
		h.auto_roll = h.auto_lunge
		h.auto_lunge = Vector2.INF
	elif h.alive:
		_big()
	if h.cls == "cleric" and h.kit != null:
		_keep = maxf(0.0, _keep - dt)
		if _threat():
			_keep = 0.35
		h.kit.hold_auto = _keep > 0.0
	return out


## What life the monsters lost in this step, and whether he is in a fight.
func _count(dt: float) -> void:
	var now := {}
	var lost_ := 0.0
	var near := false
	for m in M._monsters.list:
		if not is_instance_valid(m):
			continue
		var id: int = m.get_instance_id()
		var l: float = 0.0 if m.dead else maxf(0.0, float(m.life))
		now[id] = l
		lost_ += maxf(0.0, float(_had.get(id, l)) - l)
		if not m.dead and m.state != "sleep" and m.world.distance_to(h.world) < AWAKE and h.scene_pace <= 0.0:
			near = true
	# (one gone from the list since the last step: it fell, with what it had left)
	for id in _had:
		if not now.has(id):
			lost_ += float(_had[id])
	_had = now
	harm += lost_
	if near or lost_ > 0.0:
		fight += dt


func _awake(within: float) -> Array:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(h.world) < within)


func _threat() -> bool:
	return _awake(4.5).any(func(m): return h.kit.about_to_strike(m))


## Whether his hold is worth pressing now (check_autorun.gd presses it all the time for the others, as the game's player does).
func _holds() -> bool:
	var K = h.kit
	match h.cls:
		"necromancer":
			return K.up() >= 3
		"assassin":
			return _awake(5.0).any(func(m): return K.marks_on(m) >= mini(6, K.most()))
		"gladiator":
			return K.is_full()
		"spellslinger":
			return K.loaded >= K.most() - 1 and K.reload_t <= 0.0
		"cleric":
			return _keep > 0.0
	return true


## The big move: the six's, the Warrior's lunge, the Ranger's trap, as each is ready. (The Mage's warp does no harm: he keeps it.)
func _big() -> void:
	var K = h.kit
	if h.cls == "mage" or not h.move_open(2) or h.scene_pace > 0.0:
		return
	if K is Object and K.get("big") is Dictionary and not K.big.is_empty():
		if K.holding():
			var at = _mark(9.0)
			if at != null:
				K.big_aim(at.world - h.world, at.world.distance_to(h.world) / maxf(1.0, float(K._def(2)["range"])))
		return
	var six: bool = Six.OF.has(h.cls)
	var foe = _mark(5.0 if six else 4.5)
	if foe == null or h.mana < h.mana_of(2):
		return
	if six:
		if K.charges[2] < 1 or not K.move.is_empty():
			return
		if not foe.boss and _awake(6.0).size() < 3:
			return
		K.hold_for = 2.45 if foe.boss else 1.65
		bigs += 1
	elif foe.world.distance_to(h.world) < 1.5:
		return
	h.auto_lunge = foe.world


func _mark(within: float):
	var pick = null
	for m in _awake(within):
		if M._monsters.sees(h.world, m.world) and (pick == null or m.world.distance_to(h.world) < pick.world.distance_to(h.world)):
			pick = m
	return pick
