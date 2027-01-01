## THE ASSASSIN WHERE HE IS NOT FIGHTING (`--only=firstfilm --of=assassin --act=places --heroesfirst=1 --shots=<dir>`; film_assassin.gd calls it): a picture each of his four pairs of daggers, of him in the bag,
## struck, falling to the end, unseen by his enemies, and in town; and a word before his moves. ASSASSINLOOK <what> OK or WRONG on the log.
extends RefCounted


func _told(what_: String, ok: bool, more := "") -> void:
	print("ASSASSINLOOK %s %s %s" % [what_, "OK" if ok else "WRONG", more])


func run(F) -> void:
	var M = F.M
	var h = F.h
	var shot := func(n: String) -> void:
		RenderingServer.render_loop_enabled = true
		await M.get_tree().process_frame
		await F._shot(n)
		RenderingServer.render_loop_enabled = false
	h._turn(F._w(-1, 0.4))
	# --- the four pairs
	var it: Dictionary = M.loot.gear["mainhand"]
	var was := [it.get("base"), it.get("rarity", 0)]
	for q in [["Iron Dagger", 0, "plain"], ["Hooked Dagger", 0, "black_glass"], ["Night Dagger", 0, "bone"], ["Iron Dagger", 3, "copper"]]:
		it["base"] = q[0]
		it["rarity"] = q[1]
		await F._play(0.2)
		_told("the pair " + q[2], str(h.kit.look_name) == q[2], h.kit.look_name)
		await shot.call("pair_" + q[2])
	it["base"] = was[0]
	it["rarity"] = was[1]
	# --- struck from before and from behind, unseen
	for way in [-1, 1]:
		await F._play(0.6)
		h.painted.struck(h.face * way)
		await F._play(0.1)
		_told("struck %d" % way, str(h.first.now["name"]).begins_with("struck"), h.first.now["name"])
		await shot.call("struck_%d" % way)
	h.kit._vanish_for(1.5)
	await F._play(0.7)
	await shot.call("unseen")
	h.unseen.stop()
	# --- a word before each move
	h.loadout.set_level(20, true)
	for w in ["fire", "frost", "power"]:
		for i in 3:
			for j in h.loadout.slots(i, "front").size():
				h.loadout.take(i, "front", j)
			h.loadout.put(i, "front", w)
		h.arm()
		var m = F._put("skeleton", h.face, 1.9, 0.0, 200.0)
		await F._play_till(1.0, func(_t: float) -> bool:
			h.touch_aim = {0: m.world}
			h.auto_attack = true
			return h.first.now["name"] == "tap1" and int(h.first.now["i"]) >= 4)
		for q in 3:
			await shot.call("word_%s_stab_%d" % [w, q])
		await F._play_till(2.5, func(_t: float) -> bool:
			h.auto_attack = h.kit.blow < 3
			return h.first.now["name"] == "tap4" and int(h.first.now["i"]) >= 5)
		for q in 3:
			await shot.call("word_%s_fourth_%d" % [w, q])
		h.auto_attack = false
		await F._play(1.2)
		M._monsters.list.erase(m)
		m.queue_free()
		F.foes_.clear()
	for i in 3:
		for j in h.loadout.slots(i, "front").size():
			h.loadout.take(i, "front", j)
	# --- FINISHER: what it does again is the fourth (class_words.gd cast)
	var fin := []
	for k in 8:
		h.kit.blow = (k % 4)
		fin.append(h.cw._chain(0) == 4 and int(h.kit.blow) == h.cw._chain(0) - 1)
	_told("Finisher repeats the fourth", fin == [false, false, false, true, false, false, false, true], str(fin))
	h.arm()
	# --- he falls
	h.alive = false
	for s in [0.5, 1.2, 1.9, 2.4]:
		h._down_for = s
		await M.get_tree().process_frame
		h._down_for = s
		await shot.call("fall_%.1f" % s)
	_told("he falls in his own pictures", h.first.now["name"] == "fall" and int(h.first.now["i"]) >= 58, "%s %d" % [h.first.now["name"], h.first.now["i"]])
	h.alive = true
	h._down_for = 0.0
	await F._play(0.3)
	# --- the bag
	for n in M.get_children():
		if n is CanvasLayer:
			n.visible = true
	M.get_tree().process_frame.disconnect(F._still)
	M._inv.visible = true
	M._inv.toggle()
	M._inv.open_on(0)
	M._inv._page = "gear"
	await M._wait(0.5)
	await shot.call("bag")
	M._inv.toggle()
	# --- his card, and he chosen
	var layer := CanvasLayer.new()
	layer.layer = 130
	var cc = load("res://scripts/class_cards.gd").new()
	cc.main = M
	cc.sfx = M.sfx
	cc.one_life = true
	cc.no_mode = true
	layer.add_child(cc)
	M.add_child(layer)
	await M._wait(0.5)
	cc.chosen = "assassin"
	await M._wait(1.2)
	await shot.call("card")
	layer.queue_free()
	# --- in town
	await M.go_to("town", "start")
	await M._wait(0.6)
	h.look_zoom_want = 2.0
	h._turn(F._w(-1, 0.4))
	await M._wait(0.4)
	_told("in town he stands as in town", h.first != null and h.first.now.get("name", "") == "town_stand", str(h.first.now.get("name", "")))
	await shot.call("town_stand")
	h.auto_dir = F._on_screen(F._w(-1, 0.4))
	for k in 12:
		h.auto_dir = F._on_screen(F._w(-1, 0.4))
		await M.get_tree().process_frame
	_told("and runs as in town", h.first.now.get("name", "") == "town_run", str(h.first.now.get("name", "")))
	await shot.call("town_run")
