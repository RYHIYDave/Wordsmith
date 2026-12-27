## HOW STRONG A REAL HERO IS (`--only=realhero --cls=cleric --seed=1`, tools/real_hero.sh): one hero from his first step on level 1 on, level after level, keeping
## what he comes by, spending it as a player does between two levels: his points, the words he holds, the best of what he found, the armourer's and the mystic's best
## for his gold. The hand is the middling one of check_daily_walk.gd, going from foe to foe as one who plays a level out does. `--to=7`: up to the door of level 7.
## `--on=<hero_..._6.json>`: he goes on from a door he has come to before.
## A line at each door, REALHERO; and the hero himself, as a save, in <shots>/hero_<cls>_<seed>_<level>.json (tools/real_hero.py puts them together: checks/real_heroes_check.json,
## which main.gd trial_run gives a check that asks for him, WS_REAL=1).
extends "res://scripts/check_portal_play_film.gd"

const Tal := preload("res://scripts/talents.gd")
const MAIN := {"warrior": "str", "brawler": "str", "demon": "str", "gladiator": "str", "cleric": "str", "cannoneer": "str", "ranger": "dex", "assassin": "dex", "spellslinger": "dex",
	"mage": "int", "warlock": "int", "tinkerer": "int", "necromancer": "int"}
var _rng := RandomNumberGenerator.new()


func go(main, hero, d: String) -> void:
	M = main
	h = hero
	dir2 = d
	R = M._revive
	over = Till.new()
	over.film = self
	if M._touch != null:
		M._touch.set_process(false)
		M._touch.set_physics_process(false)
	var cls: String = M._arg("cls")
	var s := int(M._arg("seed"))
	seed(100 + s)
	_rng.seed = 100 + s
	M._title_down()
	M.set_class(cls, true)
	SaveS.restore_run(M, {"cls": cls, "mode": "normal", "level": 1, "xp": 0, "points": 0, "words": {}, "gold": 0, "depth": 1, "cleared": 0, "way": 1, "ring": true, "body": true, "asked": true, "quest": "", "oneLife": true, "caved": true})
	M.loot.taught = true
	M.loot.words = {M.loot.first_word(): 1}
	h.walked = 1000.0
	var deck: Array = PR.cards().filter(func(c): return c != "prison" and not PR.CARDS[c].get("late", false))
	for i in range(deck.size() - 1, 0, -1):
		var j := _rng.randi_range(0, i)
		var x = deck[i]
		deck[i] = deck[j]
		deck[j] = x
	var last := int(M._arg("to")) if M._arg("to") != "" else 7
	var first := 1
	if M._arg("on") != "":
		var was: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(M._arg("on")))
		was["real"] = true
		SaveS.restore_run(M, was)
		first = int(M._arg("on").get_basename().get_slice("_", M._arg("on").get_basename().get_slice_count("_") - 1))
	for n in range(first, last + 1):
		await _town(n)
		_tell(cls, s, n)
		if n == last:
			break
		if deck.is_empty() or n == PR.LATE_FROM:
			deck = PR.cards()
			for i in range(deck.size() - 1, 0, -1):
				var j := _rng.randi_range(0, i)
				var x = deck[i]
				deck[i] = deck[j]
				deck[j] = x
		var c: String = "prison" if n == 1 else (PR.big_at(n) if PR.is_big(n) else str(deck.pop_front()))
		await _level(n, c)
	print("REALHERO DONE")
	M.get_tree().quit()


const SaveS := preload("res://scripts/save.gd")


func _level(n: int, c: String) -> void:
	M.portal = {"level": n, "card": c, "deck": ["ward"], "last": "prison", "talk": {"met": true, "trip": true, "wheel": true}}
	M.endless = maxi(0, n - 20)
	if PR.floor_of(M) == PR.LAST_HALL:
		M.go_final()
	else:
		M.go_warp("floor%d" % PR.floor_of(M))
	await _go(0.5)
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	enough = false
	over.t0 = over.clock
	over.secs = 900.0
	var fell := [0, false]
	var tick := [0.0]
	var watch := func() -> void:
		if not is_instance_valid(M) or M.is_home(M.place):
			return
		if not h.alive and not fell[1]:
			fell[0] += 1
		fell[1] = not h.alive
		tick[0] += 1.0 / 30.0
		if tick[0] > 2.0:
			tick[0] = 0.0
			_gather(9.0)
		M.loot.offer = ""
		if M.home_way != null and M.home_way.state != "":
			enough = true
	M.get_tree().process_frame.connect(watch)
	var got: Dictionary = await race(M, h)
	M.get_tree().process_frame.disconnect(watch)
	var won: bool = M.home_way != null and M.home_way.state != ""
	await _go(6.0)
	# (half of its chests lie by his way)
	var chests := 0
	for p in M.map.props:
		if str(p["kind"]) == "chest" and int(p["state"]) == 0 and _rng.randf() < 0.5:
			p["state"] = 1
			chests += 1
			M.loot.from_chest(Vector2(p["x"], p["y"]), false)
	_gather(1e9)
	print("REALLEVEL " + JSON.stringify({"n": n, "card": c, "won": won, "fell": fell[0], "secs": roundi(over.clock - over.t0), "flasks": got["flasks"], "kills": M.loot.kills, "chests": chests, "level": M.loot.level, "gold": M.loot.gold}))


## What lies within `r` of him, his (the hand never goes out of its way for it; a player does).
func _gather(r: float) -> void:
	var L = M.loot
	var keep: Array = []
	for d in L._drops:
		var k := str(d["kind"])
		if not k in ["gold", "word", "gear"] or d["at"].distance_to(h.world) > r or (float(d["age"]) < 0.0 and r < 100.0):
			keep.append(d)
			continue
		if k == "gold":
			L.gold += roundi(float(d["amount"]) * (1.0 + float(h.stats["gold_find"]) / 100.0))
		elif k == "word":
			L.words[d["word"]] = int(L.words.get(d["word"], 0)) + 1
		elif not L._take_item(d["item"]):
			L.gold += L.sell_value(d["item"])
		if is_instance_valid(d["node"]):
			d["node"].queue_free()
	L._drops = keep


# --- BETWEEN TWO LEVELS ---

func _town(n: int) -> void:
	M.loot.cleared = n - 1
	M.way_depth = n
	M._build("town", "start")
	M._arrived()
	await _go(0.4)
	if n == 1:
		_lay_words()
		return
	_points()
	_wear()
	M.loot.roll_shops()
	_buy()
	_lay_words()
	_tree()
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS


## What he is worth in a fight: how long he stands, times how hard he hits.
func _worth() -> float:
	M.loot.derive()
	return pow((h.max_life + h.max_barrier) / maxf(0.2, (1.0 - h.armour_cut()) * (1.0 - float(h.stats["dodge"]) / 400.0)), 0.8) * _dps()


func _dps() -> float:
	var S: Dictionary = h.stats
	return h.avg_hit(0, 1.0) * float(S["aps"]) * (1.0 + float(S["crit_chance"]) / 100.0 * (float(S["crit_mult"]) / 100.0 if float(S["crit_mult"]) > 10.0 else float(S["crit_mult"]) - 1.0))


## (three points in four his own kind's, the fourth life or what he has least of)
func _points() -> void:
	var a: String = MAIN.get(M.loot.cls, "str")
	while M.loot.points > 0:
		var k: String = a
		if M.loot.level % 4 == M.loot.points % 4:
			k = "str" if a != "str" else "int"
		M.loot.choose_attr(k)


func _mine(it: Dictionary) -> bool:
	if str(it["slot"]) != "mainhand" and str(it["slot"]) != "offhand":
		return true
	var L = M.loot
	if str(it["slot"]) == "mainhand":
		var now = L.gear["mainhand"]
		return now == null or str(now.get("kind", "")) == str(it.get("kind", "")) or L.own_kind() == str(it.get("kind", ""))
	return L._fits_offhand(L.gear["mainhand"], it)


## The best of his bag put on, piece by piece, as long as it makes him worth more; the rest sold.
func _wear() -> void:
	var L = M.loot
	for turn in 30:
		var best := -1
		var into := ""
		var was := _worth() * 1.01
		for i in L.bag.size():
			var it: Dictionary = L.bag[i]
			if not _mine(it):
				continue
			for slot in L.slots_for(it):
				var w := _try(it, slot)
				if w > was:
					was = w
					best = i
					into = slot
		if best < 0:
			break
		L.equip_from_bag(best, into)
	L.derive()
	for i in range(L.bag.size() - 1, -1, -1):
		L.gold += L.sell_value(L.bag[i])
	L.bag.clear()


func _try(it: Dictionary, slot: String) -> float:
	var L = M.loot
	var was = L.gear[slot]
	L.gear[slot] = it
	var w := _worth()
	L.gear[slot] = was
	L.derive()
	return w


## The shelves' best he can pay, while there is any better than what he wears.
func _buy() -> void:
	var L = M.loot
	for turn in 8:
		var best := []
		var was := _worth() * 1.03
		for shop in L.shops:
			for i in L.shops[shop].size():
				var it: Dictionary = L.shops[shop][i]
				if int(it["value"]) > L.gold or not _mine(it):
					continue
				for slot in L.slots_for(it):
					var w := _try(it, slot)
					if w > was:
						was = w
						best = [shop, i]
		if best.is_empty():
			break
		L.buy(best[0], best[1])
		_wear()


## Every word he holds into the first place that takes it, his tap first.
func _lay_words() -> void:
	var L = M.loot
	L.derive()
	for w in L.held():
		while int(L.words.get(w, 0)) > 0:
			var laid := false
			for i in 3:
				for side in ["front", "behind"]:
					if not laid and h.loadout.problem(i, side, w) == "" and h.loadout.put(i, side, w) == "":
						laid = true
			if not laid:
				break
			L.words[w] = int(L.words[w]) - 1
	L.derive()


func _tree() -> void:
	for turn in 30:
		var may: Array = Tal.tree(h.cls)["talents"].filter(func(t): return not Tal.is_weapon(h.cls, str(t["id"])) and Tal.take_problem(h.cls, M.loot.level, h.talents, str(t["id"])) == "") if Tal.tree(h.cls).has("talents") else []
		if may.is_empty():
			return
		h.talents.append(str(may[_rng.randi_range(0, may.size() - 1)]["id"]))
		h.talents_changed()


func _tell(cls: String, s: int, n: int) -> void:
	var L = M.loot
	var armed := []
	for i in 3:
		armed.append([h.loadout.fronts(i), h.loadout.behinds(i)])
	print("REALHERO " + JSON.stringify({"cls": cls, "seed": s, "door": n, "level": L.level, "life": roundi(h.max_life), "barrier": roundi(h.max_barrier), "armour": roundi(float(h.stats["armor"])), "cut": snappedf(h.armour_cut(), 0.001),
		"dodge": h.stats["dodge"], "dps": roundi(_dps()), "gold": L.gold, "attrs": L.attrs, "words": armed, "spare": L.spare(), "talents": h.talents, "pieces": L.gear.values().filter(func(g): return g != null).size()}))
	var run: Dictionary = SaveS.run_of(M)
	for k in ["shops", "stocked", "portal", "keep", "visit"]:
		run.erase(k)
	var f := FileAccess.open("%s/hero_%s_%d_%d.json" % [dir2, cls, s, n], FileAccess.WRITE)
	f.store_string(JSON.stringify(run))
	f.close()
