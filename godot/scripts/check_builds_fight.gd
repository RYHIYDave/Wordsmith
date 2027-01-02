## FOUR BUILDS OF EACH HERO, FOUGHT (check_builds.gd; tools/builds.sh): `--only=builds --cls=<hero> --build=<0 to 3> --levels=10,20,50 --vs=one,crowd,boss --secs=40 --seed=1 --builds=<builds.json>`.
## Nothing of the game is changed by it. Every build meets the same foes: real ones of the floor its hero level belongs to (level_target: 6 and 15; 50 is the 24th endless level), called up on that
## floor's most open ground and left to fight as they do in the game. ONE: an elite's life and blows in one body. CROWD: twelve plain ones, whoever falls soon replaced. BOSS: the floor's
## own boss's life and blows in a body of his size (not his moves: those are each boss's own, and would measure him and not the hero).
##   HIS GEAR: of the same number of finds a slot, rolled by the game's own lists at that depth with the same dice, the ones that serve him best (hit and stand, as the build weighs them); then the
##     uniques the build names. Words, talents, points: the build's, as far as his level has places for them (loadout.gd put, talents.gd take_problem: refused, it is not in, and the line says so).
##   THE HAND: one for all, check_heroes6_strength.gd's: gets out of the way of half the blows it sees coming; goes to where its attack reaches, and stands there; the hold when it is worth it
##     (`hold`: as soon as it may), the great move held to its last step (`big`: each time it is ready, else into three or more, or a boss). `back`: shooting, he backs off from who comes near.
##   A line a meeting, BUILD and JSON. hps: life taken off foes a second (no more than they had). by: whose it was, by where in the game's code the harm was done.
extends "res://scripts/check_heroes6_strength.gd"

const Mon := preload("res://scripts/monster.gd")
const Ground := preload("res://scripts/act1/wolf_ground.gd")
const FLOOR_OF := {10: [6, 0], 20: [15, 0], 50: [15, 24]}
const SLOTS := ["mainhand", "offhand", "helm", "chest", "gloves", "belt", "boots", "amulet", "ring1", "ring2"]
const MAIN := {"warrior": "str", "brawler": "str", "demon": "str", "gladiator": "str", "cleric": "str", "cannoneer": "str", "ranger": "dex", "assassin": "dex", "spellslinger": "dex",
	"mage": "int", "warlock": "int", "tinkerer": "int", "necromancer": "int"}
const NEAR_REACH := {"necromancer": 1.8, "assassin": 1.8, "gladiator": 1.6, "cleric": 1.9, "warrior": 1.6, "brawler": 1.5, "demon": 2.6}

var B := {}
var spy = null
var home := Vector2.ZERO
## The foes, the same for every hero (the game gives a boss less life before some heroes: who_comes.gd; not here): two who come close, one who throws, the sturdy one; the floor's boss's life
## and blows as the Warrior meets them.
const FOES := {6: {"near": ["rubbling", "dagger"], "far": "firepot", "one": "qgolem"}, 15: {"near": ["inkling", "hushed"], "far": "scribe", "one": "bookwarden"}}
## LIFE (`--life=true`: their own, as the floor lays them: 19 and 508 at level 10, 113 and 1,536 at 50, where nearly any blow is the end of anybody): more than they have, so that the builds can be told apart.
const LIFE := {10: {"one": 650.0, "crowd": 45.0}, 20: {"one": 8000.0, "crowd": 550.0}, 50: {"one": 40000.0, "crowd": 2800.0}}
const BOSS := {10: [9000.0, 70.0, 96.0], 20: [110000.0, 231.0, 330.0], 50: [565000.0, 273.0, 390.0]}
var level_ := 10
var K_ := {}
var said: Array = []


## Told of everything that is seen (fx.gd event), the moment it happens: a blow on a foe, and by what in the code.
class Spy:
	var M
	var on := false
	var by := {}
	var hits := 0
	func struck(_i, _at, _rad) -> void:
		pass
	func told(e: Dictionary) -> void:
		if not on or e.get("t", "") != "hit" or e.get("onHero", false):
			return
		var m = null
		for o in M._monsters.list:
			if is_instance_valid(o) and o.world.x == e["x"] and o.world.y == e["y"]:
				m = o
				break
		var dmg := float(e["amount"])
		if m != null and m.life < 0.0:
			dmg = maxf(0.0, dmg + m.life)
		hits += 1
		var from := ""
		for bt in Engine.capture_script_backtraces(false):
			for i in bt.get_frame_count():
				var f: String = bt.get_frame_file(i).get_file().trim_suffix(".gd")
				var fn: String = bt.get_frame_function(i)
				if f in ["check_builds_fight", "fx", "monster"] and not fn in ["_die"]:
					continue
				if f == "hero" and fn in ["_tell", "hit_monster"]:
					continue
				from += ("<" if from != "" else "") + f + ":" + fn
				if from.count("<") >= 3:
					break
		var sk: int = m.last_skill if m != null else -1
		var key := "%d|%s|%s" % [sk, "dot" if e.get("dot", false) or e.get("poison", false) else "", from]
		by[key] = float(by.get(key, 0.0)) + dmg


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	hurts = true
	if M._touch != null:
		M._touch.on = false
		M._touch.set_process(false)
		M._touch.set_physics_process(false)
	spy = Spy.new()
	spy.M = M
	Ground.live = spy
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(M._arg("builds")))
	var c := str(M._arg("cls"))
	for bi in str(M._arg("build")).split(","):
		B = all[c][int(bi)]
		for lv in str(M._arg("levels") if M._arg("levels") != "" else "10,20,50").split(","):
			await _set_up(c, int(lv))
			for v in str(M._arg("vs") if M._arg("vs") != "" else "one,crowd,boss").split(","):
				await _meet(c, int(bi), int(lv), v)
	Ground.live = null
	print("BUILDS DONE")


# --- the hero made ---

func _at_level(k: String, lv: int) -> Variant:
	var v = B.get(k, {})
	if v is Dictionary and v.has(str(lv)):
		return v[str(lv)]
	return null


func _set_up(c: String, lv: int) -> void:
	said = []
	level_ = lv
	var f: int = FLOOR_OF[lv][0]
	K_ = FOES[f]
	var e: int = FLOOR_OF[lv][1]
	var depth: int = f if e == 0 else 20 + e
	seed(4200 + lv)
	M.set_class(c, true)
	var base: Dictionary = W.data()["classes"][c]["attrs"]
	var at := {"str": float(base["str"]), "dex": float(base["dex"]), "int": float(base["int"])}
	var pts := 5 * (lv - 1)
	var share: Dictionary = B["points"]
	var left := pts
	for k in share:
		var n := mini(left, roundi(pts * float(share[k])))
		at[k] += n
		left -= n
	at[MAIN[c]] += left
	SaveT.restore_run(M, {"cls": c, "mode": "normal", "level": lv, "xp": 0, "points": 0, "attrs": at, "gear": {}, "bag": [], "words": {}, "gold": 0, "depth": f, "cleared": f - 1 if e == 0 else 20, "way": f if e == 0 else 20,
		"ring": true, "body": true, "asked": true, "oneLife": true, "meld": "open", "furnace": "done", "endless": e, "endlessFloor": f if e > 0 else 0})
	M.set_class(c, false)
	M.loot.level = lv
	for k in at:
		M.loot.attrs[k] = at[k]
	M.loot.taught = true
	h.walked = 1000.0
	# (his talents, in the build's order, as far as his points go)
	h.talents = []
	if B.has("weapon"):
		h.talents.append(B["weapon"])
	h.talents_changed()
	h.arm()
	for t in B["talents"]:
		var why: String = Tal.take_problem(c, lv, h.talents, t)
		if why == "":
			h.talents.append(t)
		elif not (why.begins_with("Next point") or why == "No points left"):
			said.append("%s: %s" % [t, why])
	if B.has("picks"):
		h.picks = (B["picks"] as Dictionary).duplicate()
	h.talents_changed()
	M.loot.derive()
	h.loadout.set_level(lv, true)
	if e > 0:
		M.in_endless = true
	_lay_words(lv)
	said = said.filter(func(x): return not " on " in x)
	_dress(c, lv, mini(depth, 20))
	await M.go_to("floor%d" % f, "down")
	await M._wait(0.6)
	_lay_words(lv)
	M.loot.derive()
	h.loadout.refresh()
	h.talents_changed()
	_ground()


func _finds(by: Array, slot: String, kind: String, n: int, rng: RandomNumberGenerator, lv: int) -> Array:
	var out: Array = []
	for i in n:
		var r := 1 if rng.randf() < {10: 0.85, 20: 0.55, 50: 0.1}[lv] else 2
		var of: Array = []
		for k in [r, r - 1, r + 1, 0]:
			if k < 0 or k > 2:
				continue
			of = (by[k] as Array).filter(func(it): return it.get("unique") == null and str(it["slot"]) == slot and (kind == "" or str(it["kind"]) == kind))
			if not of.is_empty():
				break
		if not of.is_empty():
			out.append(of[rng.randi_range(0, of.size() - 1)].duplicate(true))
	return out


func _worth() -> float:
	M.loot.derive()
	var S: Dictionary = h.stats
	var cm := float(S["crit_mult"])
	var hit: float = h.avg_hit(int(B.get("main", 0)), 1.0) * (float(S["aps"]) if int(B.get("main", 0)) == 0 else 1.0) * (1.0 + minf(100.0, float(S["crit_chance"])) / 100.0 * cm / 100.0)
	var live: float = (h.max_life + h.max_barrier + 20.0 * float(S["life_regen"])) / maxf(0.15, (1.0 - h.armour_cut()) * (1.0 - float(h.stats.get("dodge", 0.0)) / 100.0))
	var k := float(B.get("live", 0.35))
	return pow(maxf(1.0, hit), 1.0 - k) * pow(maxf(1.0, live), k)


func _dress(c: String, lv: int, p: int) -> void:
	var L = M.loot
	var rng := RandomNumberGenerator.new()
	rng.seed = 900 + lv
	var by: Array = L._lists_at(p)
	# (the deep levels': the last floor's rares with all their mods, as the endless levels give them)
	var full: Dictionary = L.full_rares(20) if lv == 50 else {}
	# (the Warrior's axe and hammer are greatswords in the game's lists, turned to his weapon as they fall: loot.gd for_him)
	var own: String = L.own_kind()
	if Six.is_six(c):
		own = str(Arms.FROM[c][1][0])
	var n: int = {10: 5, 20: 7, 50: 10}[lv]
	for s in L.gear:
		L.gear[s] = null
	for s in L.EQUIP:
		var slot: String = "ring" if s.begins_with("ring") else s
		var cand: Array = _finds(by, slot, own if slot == "mainhand" else "", n, rng, lv)
		if slot == "mainhand" and c == "warrior":
			cand = cand.map(func(it): return L.for_him(it))
		if slot == "mainhand":
			cand = cand.filter(func(it): return _mine(c, it))
			if cand.is_empty():
				cand = [L._starters[c].duplicate(true)]
				said.append("no %s found: his first; there are %s" % [own, full.keys().map(func(k): return [k, full[k][0]["kind"]]) if not full.is_empty() else []])
		if slot == "offhand":
			cand = cand.filter(func(it): return L._fits_offhand(L.gear["mainhand"], it))
		if lv == 50:
			for k in full:
				if str(k).get_slice(":", 0) == slot:
					var of: Array = (full[k] as Array).filter(func(it): return slot != "mainhand" or _mine(c, it))
					for i in 5:
						if not of.is_empty():
							var it: Dictionary = of[rng.randi_range(0, of.size() - 1)].duplicate(true)
							if slot != "offhand" or L._fits_offhand(L.gear["mainhand"], it):
								cand.append(it)
		var best = null
		var most := -1.0
		for it in cand:
			L.gear[s] = it
			var w := _worth()
			if w > most:
				most = w
				best = it
		L.gear[s] = best
	if c == "gladiator":
		Arms.arm(L, "two" if str(B.get("arms", "")) == "two" else "shield")
	var us: Variant = _at_level("uniques", lv)
	for id in (us if us is Array else []):
		var all: Array = L.unique_pieces(id)
		if all.is_empty():
			said.append("no unique " + id)
			continue
		var near: Variant = null
		for it in all:
			if near == null or absi(int(it.get("floor", p)) - p) < absi(int(near.get("floor", p)) - p):
				near = it
		near = near.duplicate(true)
		if Six.is_six(c):
			Arms.turn(near, c)
		var where: Array = L.slots_for(near)
		if where.is_empty():
			said.append("unique %s has no place" % id)
			continue
		var to: String = where[0]
		if where.size() > 1 and L.gear[to] != null and L.gear[to].get("unique") != null:
			to = where[1]
		L.gear[to] = near
	L.derive()
	if us is Array:
		for id in us:
			if not h.uniques.wears(id):
				said.append("unique %s does not work for him" % id)
	h.dress(L.gear["mainhand"], L.gear["offhand"])


func _mine(c: String, it: Dictionary) -> bool:
	if not Six.is_six(c):
		return true
	return (Arms.FROM[c][1] as Array).has(str(it["kind"]))


func _lay_words(lv: int) -> void:
	for i in 3:
		for side in ["front", "behind"]:
			for k in h.loadout.slots(i, side).size():
				h.loadout.take(i, side, k)
	var ws: Variant = _at_level("words", lv)
	for i in 3:
		for s in 2:
			for w in ((ws as Array)[i][s] if ws is Array else []):
				if not W.data()["words"].has(w):
					said.append("no word " + w)
					continue
				var why: String = h.loadout.put(i, ["front", "behind"][s], w)
				if why != "":
					said.append("%s on %d %s: %s" % [w, i, ["front", "behind"][s], why])


# --- the ground and the foes ---

func _ground() -> void:
	# (the most open spot: a ring of six tiles clear round it)
	var most := -1
	for r in M.map.rooms:
		for x in range(1, int(r["w"]), 2):
			for y in range(1, int(r["h"]), 2):
				var p := Vector2(float(r["x"]) + x, float(r["y"]) + y)
				var k := 0
				for a in 16:
					for d in 15:
						var q := p + Vector2.from_angle(a * TAU / 16.0) * d * 0.5
						if not h._clear(q.x, q.y):
							break
						k += 1
				if k > most:
					most = k
					home = p
	for t in M.find_children("*", "", true, false):
		if t.get_script() == preload("res://scripts/traps.gd"):
			t.set_process(false)
	M._monsters.horde = null
	if DisplayServer.get_name() == "headless":
		M._place.visible = false
		for n in M.get_children():
			if n is CanvasLayer:
				n.visible = false
	for m in M._monsters.list.duplicate():
		M._monsters.take_off(m)
	print("BUILDS GROUND %s: %d of 240 open; %s" % [M.place, most, K_])


func _foe(what: String, i: int):
	var k: String = K_["one"] if what != "crowd" else (K_["far"] if i % 4 == 3 else K_["near"][1 if i % 4 == 2 else 0])
	var off := Vector2.from_angle(TAU * (i * 0.381966 + randf() * 0.05)) * (4.0 if what != "crowd" else randf_range(3.5, 6.5))
	var m = M._monsters.call_up(k, M._free_near(home + off), 900, -off)
	m.xp = 0
	if what != "boss" and M._arg("life") != "true":
		m.max_life = LIFE[level_][what]
		m.life = m.max_life
	if what == "one" and M._arg("life") == "true":
		m.max_life *= 4.0
		m.life = m.max_life
	elif what == "boss":
		m.boss = true
		m.waits = false
		m.r = 0.9
		m.max_life = BOSS[level_][0]
		m.life = m.max_life
		m.dmg_min = BOSS[level_][1]
		m.dmg_max = BOSS[level_][2]
	return m


func _meet(c: String, bi: int, lv: int, what: String, by_seed := 0) -> void:
	var sd := by_seed if by_seed > 0 else (int(M._arg("seed")) if M._arg("seed") != "" else 1)
	seed(7000 + lv * 10 + sd)
	for m in M._monsters.list.duplicate():
		M._monsters.take_off(m)
	if M.wakes != null:
		M.wakes.list.clear()
	h.world = home
	h._place()
	h.revive(0.5)
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	h.practice = false
	h.blow_log = null
	M.loot.potions = 0
	if h.kit != null:
		for i in 3:
			h.kit.charges[i] = h.kit.max_charges[i]
			h.kit.cd[i] = 0.0
	if h.big != null:
		h.big.stop()
		h.aim_hold.clear()
	await M._wait(0.2)
	var many := 12 if what == "crowd" else 1
	var foes: Array = []
	for i in many:
		foes.append(_foe(what, i))
	var back: Array = []
	var T := float(M._arg("secs")) if M._arg("secs") != "" else 40.0
	var t := 0.0
	var falls_ := 0
	var first := -1.0
	var kills := 0
	var took_ := 0.0
	var healed_ := 0.0
	var was_l: float = h.life + h.barrier
	var far_sum := 0.0
	var far_n := 0
	var moved := 0.0
	var held := 0.0
	var slowed := 0.0
	var foe_t := 0.0
	var rolls: int = h.roll.rolls if h.roll != null else 0
	var was_w: Vector2 = h.world
	var pulled := 0.0
	var ally_t := 0.0
	var u: Array = h.uses.duplicate()
	winds = {}
	last_ev = -9.0
	bigs = 0
	_until = 0.0
	_step_t = 0.0
	spy.by = {}
	spy.hits = 0
	harm = 0.0
	fight = 0.0
	_had = {}
	_count(0.0)
	spy.on = true
	var tree_ = M.get_tree()
	var wall := Time.get_ticks_msec()
	while t < T:
		await tree_.process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		if tree_.paused:
			tree_.paused = false
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		M.loot.offer = ""
		_count(dt)
		var now_l: float = h.life + h.barrier
		took_ += maxf(0.0, was_l - now_l)
		healed_ += maxf(0.0, now_l - was_l)
		was_l = now_l
		if not h.alive:
			falls_ += 1
			if first < 0.0:
				first = t
			h.revive(1.0)
			h.life = h.max_life
			h.barrier = h.max_barrier
			M._fell_for = -1.0
			was_l = h.life + h.barrier
			continue
		for i in foes.size():
			var m = foes[i]
			if not is_instance_valid(m) or m.dead:
				if back.size() <= i or back[i] == null:
					while back.size() <= i:
						back.append(null)
					back[i] = t + (0.8 if what == "crowd" else 0.3)
					kills += 1
				elif t >= back[i]:
					back[i] = null
					foes[i] = _foe(what, i)
				continue
			foe_t += dt
			if m.held_still() or m.frozen_t > 0.0 or float(m.get("root_t") if m.get("root_t") != null else 0.0) > 0.0:
				held += dt
			elif m.slow() < 0.99:
				slowed += dt
		var near: Variant = null
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and (near == null or m.world.distance_squared_to(h.world) < near.world.distance_squared_to(h.world)):
				near = m
		if near != null:
			far_sum += near.world.distance_to(h.world)
			far_n += 1
		if h.world.distance_to(was_w) > 0.02:
			moved += dt
		was_w = h.world
		_hand(near, dt, t)
	spy.on = false
	# (what is told of in one number for many, or not at all: the Demon's burns)
	var said_ := 0.0
	for k in spy.by:
		said_ += spy.by[k]
	if harm - said_ > harm * 0.01:
		spy.by["-1|dot|untold"] = harm - said_
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	if h.kit != null:
		h.kit.hold_auto = false
	if h.big != null and h.big.held():
		h.aim_hold.let_go()
	var total := 0.0
	for k in spy.by:
		total += spy.by[k]
	var tops: Array = spy.by.keys()
	tops.sort_custom(func(a, b): return spy.by[a] > spy.by[b])
	var by := {}
	for k in tops.slice(0, 24):
		if spy.by[k] > total * 0.004:
			by[k] = roundi(spy.by[k])
	print("BUILD " + JSON.stringify({"cls": c, "build": bi, "name": B["name"], "lv": lv, "vs": what, "seed": sd, "hps": snappedf(total / T, 0.1), "kills": kills, "falls": falls_, "first": snappedf(first, 0.1), "took": snappedf(took_ / maxf(1.0, h.max_life + h.max_barrier), 0.01),
		"healed": snappedf(healed_ / maxf(1.0, h.max_life + h.max_barrier), 0.01), "life": roundi(h.max_life), "barrier": roundi(h.max_barrier), "uses": range(3).map(func(i): return h.uses[i] - u[i]), "bigs": bigs, "rolls": (h.roll.rolls if h.roll != null else 0) - rolls, "far": snappedf(far_sum / maxi(1, far_n), 0.01), "moved": snappedf(moved / T, 0.01),
		"held": snappedf(held / maxf(0.1, foe_t), 0.001), "slowed": snappedf(slowed / maxf(0.1, foe_t), 0.001), "hit": roundi(h.avg_hit(0, 1.0)), "foe": [roundi(foes[0].max_life) if is_instance_valid(foes[0]) else 0], "attrs": [roundi(h.stats["str"]), roundi(h.stats["dex"]), roundi(h.stats["int"])], "crit": roundi(h.stats["crit_chance"]), "talents": h.talents, "said": said, "by": by, "wall": snappedf((Time.get_ticks_msec() - wall) / 1000.0, 0.1)}))


# --- the hand ---

var _step_t := 0.0
## (between two dashes he strikes)
var _dash_in := 0.0
var _step_way := Vector2.ZERO


func _go_way(w: Vector2) -> void:
	h.auto_dir = Iso.to_screen(w.x, w.y).normalized() if w.length() > 0.001 else Vector2.ZERO


func _reach() -> float:
	if B.has("reach"):
		return float(B["reach"])
	return float(NEAR_REACH.get(h.cls, 5.0))


func _hand(near, dt: float, t: float) -> void:
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	if near == null:
		return
	var to: Vector2 = near.world - h.world
	var d: float = to.length() - float(near.r) * 0.5
	# (half of the blows seen coming, a roll away)
	if t - last_ev > 2.5 and h.held <= 0.0 and not (h.big != null and h.big.active()):
		for m in M._monsters.list:
			if not is_instance_valid(m):
				continue
			var id: int = m.get_instance_id()
			if m.dead or str(m.state) != "windup" or m.world.distance_to(h.world) > 3.5:
				winds.erase(id)
				continue
			if not winds.has(id):
				winds[id] = [t, randf() < float(B.get("dodges", 0.5))]
			elif winds[id][1] and t - winds[id][0] >= 0.3:
				var away: Vector2 = (h.world - m.world).normalized()
				# (never out of the open ground: back over the middle)
				if (h.world + away * 3.0).distance_to(home) > 5.5:
					away = (home - h.world).normalized()
				h.auto_roll = h.world + away * 3.0
				last_ev = t
				winds.erase(id)
				return
	# (`dash`: his roll, turned into more than a roll, straight through them each time it is ready)
	_dash_in = maxf(0.0, _dash_in - dt)
	if B.get("dash", false) and _dash_in <= 0.0 and (h.kit == null or h.kit.windup.is_empty()) and h.roll != null and h.roll.cd <= 0.0 and not h.roll.active() and to.length() < 5.0 and not (h.big != null and h.big.active()):
		var on_: Vector2 = h.world + to.normalized() * 5.0
		if on_.distance_to(home) > 6.5:
			on_ = home
		h.auto_roll = on_
		_dash_in = 1.6
		return
	_great(near)
	if h.big != null and h.big.held():
		if str(h.big.D["kind"]) == "channel" and d > 2.0:
			_go_way(to)
		return
	if h.cls == "cleric" and h.kit != null:
		_keep = maxf(0.0, _keep - dt)
		if _threat() or (B.get("hold", false) and _awake(4.5).size() >= 1 and fmod(t, 5.0) < 3.0):
			_keep = 0.35
		h.kit.hold_auto = _keep > 0.0
	elif h.kit != null:
		# (a move held, the Ranger's Snipe: to its fullest, and let go)
		h.kit.hold_auto = not h.kit.channel.is_empty() and float(h.kit.channel.get("t", 0.0)) < 1.5
	# (backing off from who comes near: a step away between two shots)
	if _step_t > 0.0:
		_step_t -= dt
		_go_way(_step_way)
		return
	var reach := _reach()
	if B.get("back", false) and d < 2.6 and fmod(t, 1.5) < dt * 1.5:
		_step_t = 0.55
		_step_way = -to.normalized()
		if (h.world + _step_way * 2.5).distance_to(home) > 5.0:
			_step_way = ((home - h.world).normalized() + _step_way.rotated(1.2)).normalized()
		return
	# (`runs`: he shoots as he runs, to and fro across)
	if B.get("runs", false) and d <= reach + 2.0:
		var side: Vector2 = to.normalized().orthogonal() * (1.0 if fmod(t, 2.4) < 1.2 else -1.0)
		_go_way(side if d > 2.0 else (side - to.normalized() * 0.6).normalized())
		h.touch_aim = {0: near.world, 1: near.world}
		h.auto_whirl = _hold_now()
		h.auto_attack = true
		return
	if d <= reach + float(near.r) * 0.5 and (reach < 3.0 or M._monsters.sees(h.world, near.world)):
		h._turn(to.normalized())
		h.touch_aim = {0: near.world, 1: near.world} if h.cls in Six.IDS else h.touch_aim
		h.auto_whirl = _hold_now()
		# (who lives by the hold taps while it is not ready; a hold that never waits he holds)
		h.auto_attack = not (h.auto_whirl and B.get("hold", false) and _ready1())
	else:
		_go_way(to)
		if B.get("spin", false):
			h.auto_whirl = true


func _ready1() -> bool:
	if h.kit == null:
		return h._act == "whirl" or h._whirl_cd <= 0.0
	return int(h.kit.charges[1]) >= 1 or not h.kit.channel.is_empty()


func _hold_now() -> bool:
	var K = h.kit
	# (THE CROWD ARMS HIM, first/gladiator_kit.gd: his hold is the weapon he was thrown; without one, a salute for favour: the builds that live by it)
	if h.cls == "gladiator" and K.get("arena") != null:
		return str(K.arena) != "" or (B.get("hold", false) and fmod(h._clock, 3.0) < 0.1)
	if B.get("nohold", false):
		return h.cls == "necromancer" and K.up() == 0
	if not B.get("hold", false):
		return _holds()
	match h.cls:
		"necromancer":
			return K.up() >= int(B.get("at", 2))
		"assassin":
			return _awake(5.0).any(func(m): return K.marks_on(m) >= int(B.get("at", 4)))
		"gladiator":
			return _holds() or K.favour >= K.full_at() * 0.34 and int(B.get("at", 9)) <= 1
		"spellslinger":
			return K.loaded >= int(B.get("at", 3)) and K.reload_t <= 0.0
		"cleric":
			return _keep > 0.0
	return true


var _was_held := false


## The great move: into three or more or a boss; `big`: each time it is ready.
func _great(near) -> void:
	var G = h.big
	if G == null or not h.move_open(2) or h.scene_pace > 0.0:
		return
	if G.held():
		if not _was_held:
			bigs += 1
		_was_held = true
		h.aim_hold.aim(near.world - h.world, -1.0, near.world.distance_to(h.world))
		if G.t >= _until:
			h.aim_hold.let_go()
		return
	_was_held = false
	if G.active() or not G._can(false) or near.world.distance_to(h.world) > 6.0:
		return
	if not B.get("big", false) and not near.boss and _awake(6.0).size() < 3:
		return
	_until = float(B.get("until", 2.45 if near.boss else 1.65))
	if str(G.D["kind"]) == "channel":
		_until = 9.0
	h.aim_hold.start(near.world - h.world, "test", near.world.distance_to(h.world))
