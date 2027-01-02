## EVERY PAGE OF THE GAME, PICTURED, as whoever opens it finds it (everything_on.gd): `--only=pageswalk --part=title|heroes|bag|town --shots=<dir>`.
extends RefCounted

var M
var dir := ""
var n := 0


func _snap(what: String, secs := 0.5) -> void:
	for i in int(secs * 30.0):
		await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_jpg("%s/%02d_%s.jpg" % [dir, n, what], 0.85)
	print("PAGESWALK %02d %s" % [n, what])
	n += 1


func run(main, hero, d: String) -> void:
	M = main
	dir = d
	var part: String = M._arg("part")
	# (told of the one life already: its panel is pictured with the others)
	M.one_told = true
	if part in ["title", "heroes"]:
		if part == "heroes":
			n = 20
		if M._title == null:
			M.title_up(M.place)
		var t = M._title.get_child(0) if not M._title is Control else M._title
		await _snap("title", 2.0)
		if part == "title":
			for p in ["options", "audio", "about", "diag"]:
				t.page = p
				await _snap(p)
			preload("res://scripts/boss_door.gd").list_for(M)
			await _snap("bosses")
			M.door_list.get_child(0).close()
			t.page = "menu"
			t.open_lexicon()
			await _snap("lexicon")
			M.get_node("DailyPanel").get_child(0).close()
			if M.Daily.open_to(M):
				preload("res://scripts/daily/daily_panel.gd").open(M, M.Daily.shown())
				await _snap("daily")
		else:
			t.open_cards()
			await _snap("cards", 1.0)
			for c in t.cards.K["order"]:
				t.cards.chosen = c
				await _snap("card_" + c, 0.8)
	elif part == "bag":
		n = 40
		M._resume()
		await _snap("town_at_once", 3.0)
		for p in ["pause", "map", "onelife", "death"]:
			M._mini.show_panel(p)
			await _snap(p)
			M._mini.show_panel("")
			await _snap("shut", 0.1)
		M._inv.open_on(0)
		await _snap("gear")
		M._inv.open_talents()
		await _snap("talents")
		M._inv.open_level()
		await _snap("level")
	else:
		n = 60
		M._resume()
		await _snap("town", 2.0)
		for p in ["wordsmith", "armourer", "mystic", "stash", "stranger", "lexicon", "record"]:
			if p == "wordsmith":
				M._inv.open_wordsmith()
			elif p in ["armourer", "mystic"]:
				M._inv.open_shop(p)
			else:
				M._inv.open_service(p)
			await _snap("open_" + p, 0.7)
			if M._inv.visible:
				M._inv.toggle()
			M.get_tree().paused = false
			await M._wait(0.2)
	print("PAGESWALK DONE")
	M.get_tree().quit()
