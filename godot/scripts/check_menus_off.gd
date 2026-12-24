## THE MENUS WITH THE NEW LOOK OFF, dot for dot (`--only=menusoff --shots=<dir>`): every screen slate.gd touches, pictured on an empty world with the
## clocks held, to be compared with the same pictures of the code before it.
extends "res://scripts/check_menus_anew.gd"


func _still(name: String) -> void:
	for i in 3:
		inv._t = 1.0
		M._hud._t = 1.0
		M._mini._t = 1.0
		inv._rb._now = 5.0
		await M.get_tree().process_frame
	await _shot(name)


func run(main, hero, d: String) -> void:
	seed(7)
	M = main
	h = hero
	L = M.loot
	inv = M._inv
	dir = d
	dress()
	await M.get_tree().create_timer(5.0).timeout
	M.get_tree().paused = true
	for c in M.get_children():
		if c is Node2D:
			c.visible = false
	h.life = h.max_life
	h.mana = h.max_mana
	L.msgs.clear()
	M.guide.point = -1
	for p in [0, 2]:
		L.points = p
		await _still("hud_%d" % p)
	L.points = 0
	M._mini.show_panel("pause")
	await _still("pause")
	M._mini.show_panel("")
	inv.toggle()
	for pg in ["gear", "attacks", "stats", "talents"]:
		inv._press("tab", pg)
		await _still(pg)
	inv._tal.sel = "skewer" if inv._tal.lay["at"].has("skewer") else "gswhirlwind"
	await _still("talent_card")
	inv._press("tab", "gear")
	inv._press("word", "power")
	await _still("word")
	inv._word = ""
	inv._picked = {"action": "bag", "where": 2, "item": L.piece(2)}
	await _still("picked")
	inv._gb_view = "compare"
	await _still("compare")
	inv._picked = {}
	L.points = 1
	await _still("levelup")
	L.points = 0
	inv._press("lex", null)
	await _still("runes")
	inv._rb.open_card("eruption")
	inv._rb.card_t = 0.0
	await _still("rune_card")
	inv._press("lex", null)
	inv.toggle()
	inv.open_shop("armourer")
	await _still("shop")
	print("MENUSOFF DONE")
