## A HERO DRAWN NEW WHERE HE IS NOT FIGHTING, a picture of each (`--only=firstpages --of=<hero> --held=<uniques>`): the heroes' cards, he among them, pointed at and chosen; his bag, plain and with each of
## his named weapons; his attacks; his talents; the Record Stone; the daily floor when it is his. <shots>/p_*.png. For the packed copy, as try_hero.gd.
extends "res://scripts/first/whole.gd"


func _keep(n: String) -> void:
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/p_%s.png" % [dir, n])
	print("TRY page %s" % n)


func run(main, hero, d: String) -> void:
	seed(20270101)
	await start(main, hero, d)
	who = M._arg("of")
	M.go_to("floor4", "start")
	await M._wait(1.6)
	M._hud._lesson_told = true
	M.trial = 1
	M.loot.words = {}
	await ready(who, [])
	# (--card=<a named weapon>: with it on his card)
	if M._arg("card") != "":
		M.loot.gear["mainhand"] = M.loot.unique_piece(M._arg("card"))
		M.loot.derive()
		h.dress(M.loot.gear["mainhand"])
	M._kit_look()
	await M._wait(0.5)
	# the cards
	var layer := CanvasLayer.new()
	layer.layer = 95
	var cc = preload("res://scripts/class_cards.gd").new()
	cc.main = M
	cc.sfx = M.sfx
	layer.add_child(cc)
	M.add_child(layer)
	await M._wait(1.5)
	print("TRY MEMORY the cards: pictures %.1f MB" % (Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0))
	await _keep("cards")
	# (and after him the three who stand beside him on the one stage)
	for c in ["warrior", "ranger", "necromancer"]:
		cc.chosen = c
		await M._wait(0.35)
		await _keep("card_stage_" + c)
	cc.chosen = who
	await M._wait(0.7)
	await _keep("card_chosen")
	layer.queue_free()
	await M._wait(0.3)
	# his bag and his pages
	M._inv.open_on(0)
	await M._wait(0.4)
	await _keep("attacks")
	print("TRY talents: ", ", ".join(preload("res://scripts/talents.gd").tree(who)["talents"].map(func(x): return x["name"])))
	M._inv._page = "talents"
	await M._wait(0.6)
	await _keep("talents")
	for look in [""] + Array(M._arg("held").split(",", false)):
		if look != "":
			# (the bag stays open and the game stands still, as when he takes it there himself)
			# (base:War_Daggers: a weapon by its make; base3:War_Daggers a rare one)
			if look.begins_with("base"):
				M.loot.gear["mainhand"] = (M.loot.gear["mainhand"] as Dictionary).duplicate(true)
				M.loot.gear["mainhand"].merge({"base": look.get_slice(":", 1).replace("_", " "), "rarity": 3 if look.begins_with("base3") else 0}, true)
			else:
				M.loot.gear["mainhand"] = M.loot.unique_piece(look)
			M.loot.derive()
			h.dress(M.loot.gear["mainhand"])
		M._inv._page = "gear"
		await M._wait(0.5)
		await _keep("bag_" + (look.replace(":", "_") if look != "" else "plain"))
		# (`--read=1`: and the card of it, as a tap opens it)
		if M._arg("read") == "1" and look != "":
			var hand = load("res://scripts/check_menus_anew.gd").new()
			hand.M = M
			hand.inv = M._inv
			for c in M._inv._cells.duplicate():
				if str(c["where"]) == "mainhand":
					await hand.tap(hand.on(c["r"]))
			await _keep("read_" + look)
			M._inv._picked = {}
		print("TRY HELD %s: %s" % [look, h.skin])
	M._inv.toggle()
	await M._wait(0.3)
	# the Record Stone, and the daily floor of a day that is his
	var rec = preload("res://scripts/record_page.gd").open(M)
	await M._wait(0.8)
	await _keep("record")
	rec.get_parent().queue_free()
	M.get_tree().paused = false
	await M._wait(0.3)
	for n in range(1, 400):
		var e = M.Daily.entry(n)
		if e is Dictionary and str(e.get("cls", "")) == who:
			preload("res://scripts/daily/daily_panel.gd").open(M, n)
			await M._wait(0.8)
			await _keep("daily")
			break
	print("CHECK the pages of %s seen, %d missing" % [who, preload("res://scripts/first/first.gd").missing.size()])
	M.get_tree().quit()
