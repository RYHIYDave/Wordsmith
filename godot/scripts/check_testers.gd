## WHAT A TESTERS' BUILD HAS: `--only=testers [--shop=fake] [--asapp=Android]`, without the switch (release.gd), written to <shots>/asis.json, to lay beside the same of
## another commit: the shop, what is sold, every hero's card and words, the start screen, what each floor gives by the same dice, the rise.
extends "res://scripts/check_test_page.gd"

const Shop := preload("res://scripts/shop.gd")
const CW := preload("res://scripts/class_words.gd")


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	R = M._revive
	var sh = M.shop
	var o := {"on": sh.on, "open": Shop.ALL_HEROES_OPEN, "ios": Shop.IOS_SHOP, "sold": sh.sold(), "pass": sh.pass_on, "bought": CW.bought.keys(), "held": CW.held_back(), "owned_words": CW.owned_words(),
		"table": CW.table(), "only": CW.T()["ownersOnly"], "free_rise": R != null and R.can_offer(), "nothing": R != null and R.for_nothing()}
	var ts = M.title_up("town")
	o["title"] = ts._items()
	ts.page = "options"
	o["options"] = ts._items()
	ts.page = "menu"
	ts.open_cards()
	await _go(0.6)
	var cc = ts.cards
	cc.pointer = Vector2(2, 2)
	await M._snap(dir + "/cards.png")
	o["cards"] = cc.K["order"].map(func(c): return [c, cc._locked(c), cc._sold_as(c), cc._nu._tag(c), cc._nu._say(c, cc._layout()), str(cc.K["classes"][c]["name"])])
	M._title_down()
	o["drops"] = {}
	for f in range(1, 21):
		seed(1000 + f)
		var got: Array = []
		for i in 200:
			got.append(M.loot.tilt_word(str(M.loot.drops_at(f).pick_random())))
		M.loot.roll_word_stock(f)
		o["drops"][str(f)] = [M.loot.drops_at(f), hash(got), M.loot.word_stock]
	var f := FileAccess.open(dir + "/asis.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(o, "  ", true))
	f.close()
	print("TESTERS DONE")
	M.get_tree().quit()
