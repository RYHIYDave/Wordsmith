## THE CARVED RUNES (runes_carved.gd): the gear screen as it is and with them, the same things in the same places, opened by a finger on the pack:
## `--only=runescarved --shots=<dir> --phone=1266x585 --touch=1` -> now.png, new.png. It says which rune of the screen has no new picture.
extends "res://scripts/check_menus_anew.gd"

const Carved := preload("res://scripts/runes_carved.gd")
const RUNES := ["power", "fire", "frost", "lightning", "eruption", "thunder"]


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	L = M.loot
	inv = M._inv
	dir = d
	dress()
	L.words.clear()
	for w in RUNES:
		L.words[w] = 1
	await M.get_tree().create_timer(2.0).timeout
	await tap(hud(M._hud._inv_button))
	_line(inv.visible and inv._page == "gear", "the pack tapped: the gear screen")
	await _wait(1.0)
	var none: Array = inv._pouch.map(func(c): return c["w"]).filter(func(w): return Carved._place(str(w), 48).is_empty())
	_line(none.is_empty() and inv._pouch.size() == RUNES.size(), "%d runes on the screen, without a new picture: %s" % [inv._pouch.size(), none])
	for on_ in [false, true]:
		Carved.ON = on_
		inv._t = 0.0
		inv.queue_redraw()
		await _shot("new" if on_ else "now")
	print("RUNESCARVED: %d checks, WRONG: %s" % [n, str(bad)])
