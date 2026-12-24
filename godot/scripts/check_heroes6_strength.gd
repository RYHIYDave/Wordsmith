## HOW STRONG EACH HERO IS (`--only=heroes6 --heroes6=1 --cls=<any> --part=strength --jobs=1,8,15,b1,b5,b10 --seed=<n>`): the game's own player (check_run_time.gd's
## middling hand, who can be hurt) on a floor from its start to its boss's death, or (b) at that floor's boss alone, everybody else on the floor
## taken off. A line a job, STRENGTH and JSON: seconds, falls, and the harm he does a second of fighting (what life the monsters lost, and
## no more than they had).
##   THE SAME FOR EVERY HERO: the level select's hero for the floor (one of the six: the hero's whose weapon his is made of, the points and the weapon's
## own turned to his attribute), his talents taken in the tree's own order as far as his level goes, Fire on his tap, from floor 6 Power on his hold;
## SWIPE_HOLD_ALL on (HEROES6 turns it on), so every one of them has the plain roll and a big move of his own; a flask under 35% of his life; fallen, up again where he fell with half his life.
##   WHAT THE HAND KNOWS OF A HERO (`_holds`, `_big`): when his hold is worth it, as his card says it; the big move, every hero's, into three foes or more or a boss.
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
## (p: PACKS of eight of the floor's own, one after another, his life whole before each)
var packs := false
const PACKS := 10
const PACK := 8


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
	for j in str(M._arg("jobs")).split(",", false):
		alone = j.begins_with("b")
		packs = j.begins_with("p")
		await _job(c, int(j.trim_prefix("b").trim_prefix("p")), int(M._arg("seed")) if M._arg("seed") != "" else 1, j)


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
	# (THE GLADIATOR'S OTHER WAY: `--arm=two`; his talents down his own weapon's path first)
	var ways: Array = Tal.tree(c)["talents"].duplicate()
	if c == "gladiator":
		Arms._as(M.loot.gear["mainhand"], "Twin Swords" if M._arg("arm") == "two" else "Sword and Shield")
		h.dress(M.loot.gear["mainhand"])
		var last_: String = "shield" if M._arg("arm") == "two" else "twin"
		ways = ways.filter(func(t): return t["path"] != last_) + ways.filter(func(t): return t["path"] == last_)
	h.talents = []
	# (`--bare=1`: none of his talents, his weapon and his moves alone)
	for p in (12 if M._arg("bare") != "1" else 0):
		for t in ways:
			# (the Warrior keeps his greatsword: his axe's and his hammer's big moves are not on this branch yet)
			if t["id"] in ["battleaxe", "warhammer"]:
				continue
			if Tal.take_problem(c, M.loot.level, h.talents, t["id"]) == "":
				h.talents.append(t["id"])
	# (`--talents=glside,glduel`: these and no others; `--cuts=0.4`: what Many Cuts does, tried)
	if M._arg("talents") != "":
		h.talents = Array(M._arg("talents").split(","))
	if c == "gladiator" and M._arg("cuts") != "":
		h.kit.N["cuts"] = float(M._arg("cuts"))
	h.talents_changed()
	print("TALENTS %s %s" % [M._arg("arm"), h.talents])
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
	if packs:
		await _packs(c, f, sd, name)
		return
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
	print("STRENGTH " + JSON.stringify({"cls": c, "job": name, "seed": sd, "s": snappedf(clock, 0.1), "won": _boss_down(), "place": M.place, "left": _bosses.map(func(m): return [m.state, roundi(m.life), roundi(m.max_life)] if is_instance_valid(m) else ["gone"]), "falls": falls, "flasks": flasks,
		"fight": snappedf(fight, 0.1), "harm": roundi(harm), "hps": snappedf(harm / maxf(0.1, fight), 0.1), "hit": roundi(h.avg_hit(0, 1.0)),
		"life": roundi(h.max_life), "level": M.loot.level, "talents": h.talents.size(), "uses": range(3).map(func(i): return h.uses[i] - u[i]), "bigs": bigs, "stalls": r["stalls"], "met": met.size(), "wall": (Time.get_ticks_msec() - wall) / 1000}))


## PACKS of the floor's own monsters, in its largest room: every hero meets the same ones (the seed's), awake, six to eight tiles off.
func _packs(c: String, f: int, sd: int, name: String) -> void:
	var pool: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.boss and not m.elite and not m.has_meta("piece") and m.state != "rise" and m.speed > 0.0 and m.chained != 1)
	var rng := RandomNumberGenerator.new()
	rng.seed = f * 1000 + sd
	pool.sort_custom(func(a, b): return a.kind < b.kind if a.kind != b.kind else (a.world.x < b.world.x if a.world.x != b.world.x else a.world.y < b.world.y))
	for i in range(pool.size() - 1, 0, -1):
		var j := rng.randi_range(0, i)
		var x = pool[i]
		pool[i] = pool[j]
		pool[j] = x
	M._monsters.list.clear()
	var best = null
	for r in M.map.rooms:
		if str(r["kind"]) != "boss" and (best == null or float(r["w"]) * float(r["h"]) > float(best["w"]) * float(best["h"])):
			best = r
	var mid: Vector2 = M._free_near(Vector2(float(best["x"]) + float(best["w"]) / 2.0, float(best["y"]) + float(best["h"]) / 2.0))
	var secs: Array = []
	var fell := 0
	var harm_ := 0.0
	var fight_ := 0.0
	var u: Array = h.uses.duplicate()
	for p in PACKS:
		var pack: Array = pool.slice(p * PACK, (p + 1) * PACK)
		if pack.size() < PACK:
			break
		h.world = mid
		h._place()
		for i in PACK:
			var m = pack[i]
			M._monsters.list.append(m)
			m.world = M._free_near(mid + Vector2.from_angle(TAU * rng.randf()) * rng.randf_range(4.0, 7.0))
			M._monsters.wake(m)
		h.life = h.max_life
		h.barrier = h.max_barrier
		h.mana = h.max_mana
		M.loot.potions = M.loot.POTIONS
		falls = 0
		over = -1.0
		clock = 0.0
		harm = 0.0
		fight = 0.0
		_had = {}
		_bosses = pack
		var r: Dictionary = await _play(f, 1.0)
		secs.append(snappedf(clock, 0.1))
		fell += falls
		harm_ += harm
		fight_ += fight
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not m.dead:
				M._monsters.take_off(m)
		M._monsters.list.clear()
	print("STRENGTH " + JSON.stringify({"cls": c, "job": name, "seed": sd, "s": snappedf(secs.reduce(func(a, b): return a + b, 0.0) / maxi(1, secs.size()), 0.1), "each": secs, "won": secs.size() > 0 and secs.max() < CAP, "falls": fell,
		"flasks": flasks, "hps": snappedf(harm_ / maxf(0.1, fight_), 0.1), "level": M.loot.level, "talents": h.talents.size(), "life": roundi(h.max_life), "uses": range(3).map(func(i): return h.uses[i] - u[i])}))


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


## (ONE WHO SHOOTS stands where the shot gets there: a solid thing standing on the floor stops every hero's shot though he sees over it. Without
## this the hand stood behind one and shot it: of 156 shots of the Gunslinger's on floor 13, 130 ended there, and of the Ranger's 181, 132)
func _open_to(target) -> bool:
	if _reach_of(5.0) <= 3.0 or not (target is Object and target.get("r") != null) or target is Spot:
		return true
	var u: Vector2 = target.world - h.world
	var far := u.length() - float(target.r) - 0.2
	var at := 0.25
	while at < far:
		var p: Vector2 = h.world + u.normalized() * at
		if not h.shot_clear(p.x, p.y):
			return false
		at += 0.25
	return true


## (one who shoots, shooting at something a pillar hides: after a second and a half of nothing hit he goes nearer, as a player does)
var _dry := 0.0
var _go_in := 0.0
func _mid(dt: float, t: float) -> bool:
	clock += dt
	var was := harm
	_count(dt)
	_dry = 0.0 if harm > was or not (h.kit != null and not h.kit.attack.is_empty()) else _dry + dt
	if _reach_of(5.0) > 3.0 and _dry > 1.5:
		_dry = 0.0
		_go_in = 0.7
	if _go_in > 0.0:
		_go_in -= dt
		var m = _mark(9.0)
		if m != null and m.world.distance_to(h.world) > 1.5:
			var u: Vector2 = m.world - h.world
			h.auto_attack = false
			h.auto_whirl = false
			h.auto_dir = Iso.to_screen(u.x, u.y).normalized()
			return true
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
			return K.is_full() or K.favour >= K.full_at() * 0.667 and _awake(2.2).size() >= 3
		"spellslinger":
			return K.loaded >= K.most() - 1 and K.reload_t <= 0.0
		"cleric":
			return _keep > 0.0
	return true


## The big move, every hero's as it is ready: at a boss held to its last step, into three or more to its second.
func _big() -> void:
	var B = h.big
	if B == null or not h.move_open(2) or h.scene_pace > 0.0:
		return
	if B.held():
		var at = _mark(12.0)
		if at != null:
			h.aim_hold.aim(at.world - h.world, -1.0, at.world.distance_to(h.world))
		if B.t >= _until:
			h.aim_hold.let_go()
		return
	var foe = _mark(6.0)
	if foe == null or B.active() or not B._can(false):
		return
	if not foe.boss and _awake(6.0).size() < 3:
		return
	_until = 2.45 if foe.boss else 1.65
	if str(B.D["kind"]) == "channel":
		_until = 9.0
	bigs += 1
	h.aim_hold.start(foe.world - h.world, "test", foe.world.distance_to(h.world))


var _until := 0.0


func _mark(within: float):
	var pick = null
	for m in _awake(within):
		if M._monsters.sees(h.world, m.world) and (pick == null or m.world.distance_to(h.world) < pick.world.distance_to(h.world)):
			pick = m
	return pick
