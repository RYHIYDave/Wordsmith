## THE TOWN'S PAGES REACH EVERY EDGE OF THE SCREEN (`--only=pageedges --shots=<dir> --phone=1266x585 --touch=1 --safe=88,0,88,31`, an iPhone's insets): each page opened over a sheet of
## one loud colour, and where that still shows, said (PAGEEDGES OK or WRONG, a line a page). A picture of each over the town itself.
extends RefCounted

const LOUD := Color(1, 0, 1)


func run(main, hero, dir: String) -> void:
	await main.go_to("town", "gate")
	await main._wait(1.0)
	hero.walked = 5.0
	var loot = main.loot
	var inv = main._inv
	# (his first talk, which would stand over the pages, heard)
	loot.quest_given = true
	var told: Dictionary = preload("res://scripts/town_talk.gd").told(main)
	told["met"] = true
	told["trip"] = true
	if main.talk_up():
		main.talk.hide()
	loot.taught = true
	loot.ring_lit = true
	loot.quest = ""
	loot.furnace = "done"
	loot.meld_ask = true
	loot.meld = "open"
	loot.level = 20
	loot.derive()
	for w in ["fire", "power", "frost"]:
		loot.words[w] = 2
	var sheet := ColorRect.new()
	sheet.color = LOUD
	sheet.size = main.get_viewport().get_visible_rect().size
	inv.get_parent().add_child(sheet)
	inv.get_parent().move_child(sheet, inv.get_index())
	var pages: Array = [["trade", func(): inv.open_wordsmith()], ["meld", func(): inv.open_wordsmith(); inv.wsmith = "meld"]]
	for s in ["armourer", "alchemist", "vendor"] + loot.shops.keys():
		if loot.shops.has(s) and not pages.any(func(p): return p[0] == s):
			pages.append([s, func(): inv.open_shop(s)])
	for s in ["stranger", "stash", "lexicon", "gate", "record"]:
		pages.append([s, func(): inv.open_service(s)])
	var wrong := 0
	for p in pages:
		if inv.visible:
			inv.toggle()
		sheet.visible = false
		p[1].call()
		await main._wait(0.8)
		await main._snap("%s/%s.png" % [dir, p[0]])
		sheet.visible = true
		await main._wait(0.1)
		await RenderingServer.frame_post_draw
		var img: Image = main.get_viewport().get_texture().get_image()
		var box := Rect2i()
		var n := 0
		for y in range(0, img.get_height(), 2):
			for x in range(0, img.get_width(), 2):
				if img.get_pixel(x, y).is_equal_approx(LOUD):
					n += 1
					box = Rect2i(x, y, 1, 1) if n == 1 else box.merge(Rect2i(x, y, 1, 1))
		wrong += 1 if n > 0 else 0
		print("PAGEEDGES %s %s: %s" % ["OK" if n == 0 else "WRONG", p[0], "the whole screen of %s" % str(img.get_size()) if n == 0 else "%.1f%% of the screen bare, within %s of %s" % [400.0 * n / (img.get_width() * img.get_height()), str(box), str(img.get_size())]])
	print("PAGEEDGES %d pages, %d wrong" % [pages.size(), wrong])
