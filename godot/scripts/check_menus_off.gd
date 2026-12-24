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
	inv._shelf_pick = ["buyback", 0]
	inv.toggle()
	await _more()
	print("MENUSOFF DONE")


## The pages behind: the wordsmith's trade, the stranger's, the stash, the Lexicon, the altar, the gate, the record stone, audio, the large map, the last
## screens, the notices, the start screen and its pages, the choice of heroes, the test page, the boss door's list.
func _more() -> void:
	L.meld = "open"
	L.ring_lit = true
	L.gold = 9000
	L.word_stock = ["swift", "poison", "heavy"]
	for w in ["power", "fire", "frost"]:
		var k: Dictionary = L._know(w)
		for q in ["found", "front", "behind", "gear", "dungeon"]:
			k[q] = true
	L.lexicon["frost"] = 2
	L.cards = {"princess": 2, "queen": 3}
	L.stash[0] = L.bag[0]
	inv.open_wordsmith()
	inv.ws_pick = "word:1"
	await _still("trade")
	inv.toggle()
	inv.open_service("stranger")
	inv.gm_pick = 2
	await _still("stranger")
	inv.gm_cards = true
	await _still("cards")
	for sv in ["stash", "lexicon", "record"]:
		inv.open_service(sv)
		await _still(sv)
	inv.toggle()
	inv.open_altar(0, preload("res://scripts/check_audit_looks.gd").Holds.new())
	await _still("altar")
	inv.toggle()
	M.endless = maxi(1, int(M.endless))
	M.gate_taught = true
	M.plan = ["fire", "heavy"]
	inv.open_service("gate")
	await _still("gate")
	inv.gate_help = true
	await _still("gate_help")
	inv.toggle()
	var m = M._mini
	m.show_panel("pause")
	m.audio = true
	await _still("audio")
	m.audio = false
	m.end_armed = true
	await _still("end")
	for w in ["map", "death", "onelife"]:
		m.show_panel(w)
		m._shown_t = 5.0
		await _still(w)
	m.show_panel("")
	M.get_tree().paused = true
	M.move_toast = {"skill": 1, "t": 1.5}
	await _still("move_toast")
	M.move_toast = {}
	M._hud.floor_card = {"name": "The Pit", "level": "Floor 3", "t": 1.0, "secs": 3.4}
	M._hud.set_process(false)
	await _still("floor_card")
	M._hud.floor_card = {}
	seed(7)
	var ts = M.title_up(M.place)
	ts.resume = "Warrior, level 7, dungeon 3"
	await M.get_tree().process_frame
	ts.set_process(false)
	ts._pic.visible = false
	ts._flash.visible = false
	for pg in ["menu", "options", "audio", "about", "floors"]:
		ts.page = pg
		ts.t = 1.0
		ts._front.queue_redraw()
		await _still("title_" + pg)
	ts.open_lexicon()
	ts._lex.queue_redraw()
	await _still("title_lexicon")
	ts.lex_open = false
	ts._lex.queue_redraw()
	ts.open_cards()
	await M.get_tree().process_frame
	ts.cards.set_process(false)
	for c in ts.cards._layers:
		ts.cards._layers[c]["clip"].visible = false
	for pick in ["", "mage"]:
		ts.cards.chosen = pick
		ts.cards._back.queue_redraw()
		ts.cards._front.queue_redraw()
		await _still("cards_" + pick)
	M._title_down()
	var tb = preload("res://scripts/test_board.gd").new()
	tb.main = M
	M.add_child(tb)
	tb.visible = false
	var pg = tb.open_page()
	await _still("test_page")
	pg.close()
	preload("res://scripts/boss_door.gd").list_for(M)
	await _still("boss_list")
