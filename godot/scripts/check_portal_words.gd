## HOW MANY WORDS A HERO FINDS, level by level (portal_run.gd; tools/portal_words.py makes the table): `--only=portalwords --cls=warrior --turn=1 --to=10`:
## one whole life from a new hero on, by the middling hand of check_run_time.gd. With `--portalrun=1` through the portal's levels as they are dealt; with
## `--portalrun=0` today's floors 1, 2, 3 ..., their quests done and paid. It only counts: nothing of the game is changed.
##   ON A LEVEL he goes for the boss, fights who is awake or within nine steps, evades half of what he sees coming; then he takes what fell, and opens the
##     chests of the rooms he has been in. A fall does not end the life (it is counted): what is asked is what he finds. No stronghold is played.
##     To spare time every foe has a third of his life, the boss a fifth; what they leave is the game's own.
##   IN TOWN he takes what waits for him, wears the dearer piece of each kind, sells the rest, puts his points into his weapon's strength, sets every word
##     he has not set yet where there is an empty slot, then what he has twice, and buys words he has not got while there is gold for them.
extends "res://scripts/check_run_time.gd"

const PR := preload("res://scripts/portal_run.gd")
const LIFE := 0.3
const BOSS := 0.6

var bought := 0
var given := 0
var spent := 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	hurts = true
	CAP = 330.0
	if M._touch != null:
		M._touch.on = false
	var cls: String = M._arg("cls")
	var turn := int(M._arg("turn"))
	seed(100 * turn + cls.hash() % 97)
	PR.dice = 100 * turn + cls.hash() % 89
	M.set_class(cls, true)
	M.portal = {}
	M._one_life_new()
	var L = M.loot
	L.taught = true
	L.word_tried = true
	L.quest_given = true
	L.ring_lit = false
	h.walked = 1000.0
	if PR.on():
		PR.of(M)["talk"] = {"met": true, "trip": true, "wheel": true}
	M._build("town", "start")
	M._arrived()
	await M._wait(0.5)
	for n in range(1, int(M._arg("to")) + 1):
		var wall := Time.get_ticks_msec()
		var f: int = await _go_down(n)
		if f < 0:
			print("PORTALWORDS STOPPED before level %d: at %s" % [n, M.place])
			return
		var before := _count()
		var p: Dictionary = await _level(n, f)
		var fallen := _count() - before
		var home: bool = await _go_home()
		if not home:
			print("PORTALWORDS STOPPED: not home from level %d: at %s" % [n, M.place])
			return
		var pay := _count()
		await _paid(n)
		given += _count() - pay
		_town()
		_tell(n, f, fallen, p, (Time.get_ticks_msec() - wall) / 1000)
	print("PORTALWORDS DONE %s %d" % [cls, turn])


## All he has, in his bag and in his moves.
func _count() -> int:
	return _his_words().size()


func _his_words() -> Array:
	var out: Array = []
	for w in M.loot.words:
		for i in int(M.loot.words[w]):
			out.append(str(w))
	for i in 3:
		for w in h.loadout.front[i] + h.loadout.behind[i]:
			if w != null:
				out.append(str(w))
	return out


func _wait_for(what: Callable, most := 30.0) -> bool:
	var t := 0.0
	while t < most and not what.call():
		await M.get_tree().process_frame
		M.get_tree().paused = false
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		M.loot.offer = ""
		t += 1.0 / 30.0
	return what.call()


func _go_down(n: int) -> int:
	var f: int = int(PR.next(M)["floor"]) if PR.on() else M.way_down()
	if n == 1:
		M.go_to("floor1", "stairs")
	elif PR.on():
		M.go_portal()
	else:
		h.world = M._way.at
		h._place()
		await M._wait(0.3)
		M._way.warp()
	var there: bool = await _wait_for(func(): return M.place == "floor%d" % f and not M._going, 40.0)
	await M._wait(0.6)
	return f if there else -1


func _level(n: int, f: int) -> Dictionary:
	M._place.visible = false
	for c in M.get_children():
		if c is CanvasLayer:
			c.visible = false
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	falls = 0
	falls_way = 0
	took = {}
	fell_to = []
	boss_met = false
	low_way = 1.0
	flasks = 0
	last_ev = -99.0
	winds = {}
	met = {}
	over = -1.0
	out_on = false
	_life_was = h.life
	if n == 1 and M.loot._body is Dictionary and not M.loot.ring_lit:
		h.world = M._free_near(M.loot._body["at"] + Vector2(0.4, 0.4))
		h._place()
		await M._wait(0.6)
		M.loot._search_body()
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			m.max_life *= BOSS
			m.life = m.max_life
	var carried := 0
	for m in M._monsters.list:
		if is_instance_valid(m):
			carried += m.carries.size()
	var p: Dictionary = await _play(f, LIFE)
	# (the hand not come to the end of it: the boss falls all the same, so that the life goes on; told)
	var helped := not _boss_down()
	if helped:
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and m.boss and not m.dead:
				h.world = M._free_near(m.world + Vector2(1.0, 0.0))
				h._place()
				for i in 600:
					if not is_instance_valid(m) or m.dead:
						break
					h.life = h.max_life
					m.life = minf(m.life, 1.0)
					h.auto_attack = true
					h._turn((m.world - h.world).normalized())
					if m.world.distance_to(h.world) > 2.0:
						h.world = M._free_near(m.world + Vector2(1.0, 0.0))
					await M.get_tree().process_frame
				h.auto_attack = false
		await _wait_for(func(): return _boss_down(), 20.0)
	h.unhurt = true
	await M._wait(4.0)
	# (the chests of the rooms he has been in, then all that lies there)
	var chests := 0
	for q in M.map.props:
		if q["kind"] == "chest" and int(q["state"]) == 0 and (M.sight == null or M.sight.seen_at(Vector2(float(q["x"]), float(q["y"])))):
			h.props._open(q)
			chests += 1
	await M._wait(1.5)
	for r in 4:
		for d in M.loot._drops.duplicate():
			if not str(d["kind"]) in ["word", "gear", "gold", "stone"] or d.get("dropped", false):
				continue
			h.world = d["at"]
			h._place()
			_room()
			await M._wait(0.25)
		await M._wait(0.4)
	p["helped"] = helped
	p["chests"] = chests
	p["carried"] = carried
	return p


## Room in the bag: the cheapest goes (he would leave it lying).
func _room() -> void:
	var L = M.loot
	while L.bag.size() > L.BAG - 2:
		var least := 0
		for i in L.bag.size():
			if float(L.bag[i].get("value", 0)) < float(L.bag[least].get("value", 0)):
				least = i
		L.gold += L.sell_value(L.bag[least])
		L.bag.remove_at(least)


func _go_home() -> bool:
	M._mini.open = ""
	if not await _home():
		M.go_home()
		await _wait_for(func(): return M.is_home(M.place) and not M._going, 40.0)
	h.unhurt = false
	await M._wait(0.8)
	return M.is_home(M.place)


## What waits for him in town: the stone handed in, the Meldstone; today's floors: their quests, done.
func _paid(n: int) -> void:
	var L = M.loot
	for k in ["wordLesson", "meldLesson"]:
		M.talk_said[k] = [1]
	if L.quest == "heart":
		var had := _count()
		M.town._do("give")
		await _wait_for(func(): return _count() > had, 12.0)
	if not PR.on():
		if n == 3 and L.furnace != "done":
			L.furnace = "out"
			L.armourer_hand_in()
		if n == 5 and L.meld == "":
			L.meld = "stone"
		var q = M.quest610
		if n == 6 and str(q.roll) != "given":
			q.roll = "found"
			q.roll_pages = q.pages_need()
		if n == 7 and str(q.feather) != "given":
			q.feather = "got"
		if n == 9 and str(q.hunt_state) != "given":
			q.hunt_state = "asked"
			q.pieces = 7
		for i in 3:
			if str(q.mystic_due()) in ["rollGive", "featherGive", "huntGive"]:
				q.mystic_hand_in()
				await M._wait(0.3)
	if L.meld == "stone":
		M.town._do("meld")
		await M._wait(0.5)
	L.burn_tut = "done"
	M.talk_said["burnLesson"] = [1]
	L.furnace = "done" if L.furnace == "out" else L.furnace
	await _wait_for(func(): return M.talk == null or not M.talk_up(), 1.0)


func _town() -> void:
	var L = M.loot
	# --- gear: the dearer of each kind
	var i := 0
	while i < L.bag.size():
		var it = L.bag[i]
		if not it is Dictionary or str(it.get("slot", "")) == "mainhand" and str(it.get("kind", "")) != L.own_kind():
			i += 1
			continue
		var into := ""
		for s in L.slots_for(it):
			var on = L.gear.get(s)
			if on == null or float(on.get("value", 0)) < float(it.get("value", 0)):
				into = s
				break
		if into == "" or into == "offhand" and not L._fits_offhand(L.gear["mainhand"], it):
			i += 1
			continue
		var size: int = L.bag.size()
		L.equip_from_bag(i, into)
		if L.bag.size() == size and L.bag.back() == it:
			i += 1
	while not L.bag.is_empty():
		L.sell(0)
	# --- his points
	while L.points > 0:
		L.choose_attr({"warrior": "str", "brawler": "str", "ranger": "dex"}.get(h.cls, "int"))
	_lay_words()
	# --- the wordsmith's shelf: what he has not got
	if L.ring_lit:
		for k in L.word_stock.size():
			var w = L.word_stock[k]
			if w != null and not _his_words().has(str(w)) and L.gold >= L.word_price():
				var cost: int = L.word_price()
				if L.buy_word(k) == "":
					bought += 1
					spent += cost
	_lay_words()
	L.derive()


## Every word he has not in a move yet first, then what he has twice, where there is an empty slot for it.
func _lay_words() -> void:
	var L = M.loot
	h.loadout.set_level(L.level, L.ring_lit)
	for again in [false, true]:
		for w in L.held():
			var on := false
			for i in 3:
				on = on or h.loadout.front[i].has(w) or h.loadout.behind[i].has(w)
			if on and not again:
				continue
			for side in ["front", "behind"]:
				for i in 3:
					if int(L.words.get(w, 0)) > 0 and (again or not on) and h.loadout.problem(i, side, w) == "" and h.loadout.put(i, side, w) == "":
						L.words[w] = int(L.words[w]) - 1
						on = true


func _tell(n: int, f: int, fallen: int, p: Dictionary, wall: int) -> void:
	var L = M.loot
	var all := _his_words()
	var kinds := {}
	for w in all:
		kinds[w] = int(kinds.get(w, 0)) + 1
	var melds := {}
	var ks: Array = kinds.keys()
	for a in ks.size():
		for b in range(a, ks.size()):
			if (a != b or int(kinds[ks[a]]) >= 2) and Words.meld_problem(ks[a], ks[b]) == "":
				var m: String = Words.meld_of(ks[a], ks[b])
				if m != "":
					melds[m] = [ks[a], ks[b]]
	var slots := 0
	var set_ := 0
	for i in 3:
		for w in h.loadout.front[i] + h.loadout.behind[i]:
			slots += 1
			set_ += 1 if w != null else 0
	var fine := 0
	for s in L.gear:
		if L.gear[s] is Dictionary and int(L.gear[s].get("rarity", 0)) > 0:
			fine += 1
	print("PORTALWORDS " + JSON.stringify({"mode": "portal" if PR.on() else "floors", "cls": h.cls, "turn": int(M._arg("turn")), "n": n, "f": f, "words": all.size(), "kinds": kinds.size(), "slots": slots, "set": set_, "melds": melds.size(), "dust": L.dust(),
		"meld_open": L.meld == "open", "gold": L.gold, "price": L.word_price(), "level": L.level, "fine": fine, "fell": fallen, "given": given, "bought": bought, "spent": spent, "falls": falls, "helped": p["helped"], "chests": p["chests"], "carried": p["carried"], "slain": p["dead"], "all": p["all"],
		"t": roundi(p["t"]), "wall": wall, "has": kinds, "card": M.portal.get("last", "") if PR.on() else ""}))
