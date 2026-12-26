## THE PAGE OF THE PLAINER THINGS AND THE CUT RUNES (items_plain.gd): the gear screen as it is and in both choices, the same things in the same places, opened by a
## finger on the pack: `--only=itemsplain --shots=<dir> --phone=1266x585 --touch=1` -> now.png, a.png, b.png. It says what of the screen has no new picture.
extends "res://scripts/check_menus_anew.gd"

const Plain := preload("res://scripts/items_plain.gd")
const THINGS := ["greatsword:0", "greatsword:2", "u:windcutter", "battleaxe:0", "warhammer:1", "bow:1", "staff:2", "helm:2",
	"hood:0", "armor:0", "gloves:2", "boots:0", "belt:2", "ring:1", "amulet:2", "u:rimecrown"]
const RUNES := ["power", "fire", "frost", "lightning", "eruption", "thunder"]


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	L = M.loot
	inv = M._inv
	dir = d
	dress()
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items.json"))
	L.bag.clear()
	for k: String in THINGS:
		var it = _find(data["uniques"]["pieces"], k) if k.begins_with("u:") else _find(data, k)
		if it == null:
			it = (_find(data, "greatsword:" + k.get_slice(":", 1)) as Dictionary).duplicate(true)
			it["icon"] = k
		L.bag.append((it as Dictionary).duplicate(true))
	L.words.clear()
	for w in RUNES:
		L.words[w] = 1
	await M.get_tree().create_timer(2.0).timeout
	await tap(hud(M._hud._inv_button))
	_line(inv.visible and inv._page == "gear", "the pack tapped: the gear screen")
	await _wait(1.0)
	var none: Array = []
	for c in inv._cells:
		if c["item"] != null and (Plain._place(str(c["item"]["icon"]), 18).is_empty() or Plain._place(str(c["item"]["icon"]), 27).is_empty()):
			none.append(c["item"]["icon"])
	for c in inv._pouch:
		if (Plain._place("word:" + str(c["w"]), 18).is_empty() or Plain._place("word:" + str(c["w"]), 27).is_empty()):
			none.append(c["w"])
	_line(none.is_empty() and L.held().size() == RUNES.size(), "%d things and %d runes on the screen, without a new picture: %s" % [inv._cells.filter(func(c): return c["item"] != null).size(), inv._pouch.size(), none])
	for choice in ["", "a", "b"]:
		Plain.CHOICE = choice
		inv._t = 0.0
		inv.queue_redraw()
		await _shot(choice if choice != "" else "now")
	print("ITEMSPLAIN: %d checks, WRONG: %s" % [n, str(bad)])
