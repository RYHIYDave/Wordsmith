## THE UNDO ASKS: ITS PROOF AND PICTURES (talents_page.gd UNDO_ASKS, draw_ask; inventory.gd _tal_press, _pressed).
## `--only=undoasks --cls=mage --shots=<ABS dir> --phone=1266x585 --touch=1`. A fresh Mage in town, level 30, every press a finger's
## tap. The switch OFF first: BEAM taken, its card's foot as today. Then ON: in town the card shows TAKEN and UNDO, no digit on its
## foot (card_town.png); UNDO tapped: ARE YOU SURE? with the price (sure.png); KEEP: nothing undone, the gold the same; UNDO again
## and the message's UNDO: undone, the gold less by the price, the point back. BEAM taken again, gold short: the message's UNDO greyed
## (sure_gold_short.png), a tap on it undoes nothing; KEEP. On floor 1: the card's UNDO greyed (card_dungeon.png), a tap opens no
## message and undoes nothing, the page's red note saying "Talents can only be undone in town." (card_dungeon_tapped.png, the
## screen as the note stands); the switch OFF there: the card as today. Then for_owner.png: the five cut to the card, the note
## or the message at the game's 2x, stacked, each under its label.
## Lines UNDOASKS ...; the last UNDOASKS DONE: n, m WRONG.
extends "res://scripts/check_beam_learn.gd"

const TP := preload("res://scripts/talents_page.gd")

var n := 0
var wrong := 0
## [label, Image] for the owner's sheet
var cuts: Array = []


func _ok(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		wrong += 1
	print("UNDOASKS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _btn(action: String) -> Variant:
	for b in I._tal_buttons:
		if b[1] == action:
			return b
	return null


func _ask_btn(action: String) -> Variant:
	for b in I._tal_ask_buttons:
		if b[1] == action:
			return b
	return null


func _spent() -> int:
	return Talents.spent(h.cls, h.talents)


## Talent `id`'s stone tapped (its card opens).
func _open_card(id: String) -> bool:
	await _frames(2)
	var vr: Rect2 = I.get_rect()
	var y := 0.0
	while y < vr.size.y:
		var x := 0.0
		while x < vr.size.x:
			if I._tal.stone_at(Vector2(x, y) / I.K) == id:
				await _tap(Vector2(x, y) + Vector2(4, 4))
				await _frames(3)
				return I._tal.sel == id
			x += 4.0
		y += 4.0
	return false


## The screen as it is, whole, to `name`; and the part of it in `r` (panel pixels), doubled, kept for the owner's sheet.
func _shot(name: String, r: Rect2, label: String) -> void:
	await _frames(4)
	await M._snap(dir + "/" + name)
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var xf: Transform2D = I.get_global_transform_with_canvas()
	var a: Vector2 = xf * I._to_screen(r.position)
	var b: Vector2 = xf * I._to_screen(r.end - Vector2(1, 1))
	var vs: Vector2 = M.get_viewport().get_visible_rect().size
	var k: float = float(img.get_width()) / vs.x
	var cut := Rect2i(Vector2i((a * k).floor()) - Vector2i(8, 8), Vector2i(((b - a) * k).ceil()) + Vector2i(17, 17))
	var part: Image = img.get_region(cut.intersection(Rect2i(Vector2i.ZERO, img.get_size())))
	part.resize(part.get_width() * 2, part.get_height() * 2, Image.INTERPOLATE_NEAREST)
	part.convert(Image.FORMAT_RGBA8)
	cuts.append([label, part])


func _card_r() -> Rect2:
	var r: Rect2 = I._tal.card.get("r", Rect2())
	return Rect2(r.position * I.K, r.size * I.K)


func _ask_r() -> Rect2:
	return I._tal_ask_buttons[-1][0] if not I._tal_ask_buttons.is_empty() else Rect2()


func _has_digit(s: String) -> bool:
	for c in s:
		if c >= "0" and c <= "9":
			return true
	return false


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	I = M._inv
	h.unhurt = true
	var L = M.loot
	L.taught = true
	L.ring_lit = true
	L.word_tried = true
	L.level = 30
	h.walked = 50.0
	L.derive()
	await _frames(10)
	if not M.is_home(M.place):
		await M.go_to("town", "up")
		var t0 := 0.0
		while M._going and t0 < 10.0:
			await _frames(3)
			t0 += 0.1
		await _frames(20)
	var price: int = Talents.unlearn_price(L.level)
	L.gold = 100000
	# (ON since the update of 20 Dec 2026)
	_ok(TP.UNDO_ASKS == true, "the switch UNDO_ASKS is there, ON as the game starts; the undo's price at level %d: %d" % [L.level, price])
	I.open_on(0)
	await _frames(6)
	await _tab("talents")
	# --- OFF: as before the update of 20 Dec 2026 (the switch set off here; put back on below)
	TP.UNDO_ASKS = false
	await _take("charged")
	await _take("beam")
	await _frames(3)
	_ok(I._tal.sel == "beam" and _btn("tal_undo") != null and _btn("tal_ask") == null and I._tal.foot == "TAKEN UNDO  %d GOLD" % price,
		"OFF, in town: BEAM's card's foot '%s', its UNDO the old one" % I._tal.foot)
	# --- ON, in town
	TP.UNDO_ASKS = true
	await _frames(3)
	_ok(_btn("tal_ask") != null and _btn("tal_undo") == null and I._tal.foot == "TAKEN UNDO" and not _has_digit(I._tal.foot),
		"ON, in town: the card's foot '%s' (a digit on it: %s)" % [I._tal.foot, _has_digit(I._tal.foot)])
	await _shot("card_town.png", _card_r(), "IN TOWN")
	var g0: int = L.gold
	var s0 := _spent()
	await _tap((_btn("tal_ask")[0] as Rect2).get_center())
	await _frames(3)
	_ok(I._tal.ask == "beam" and I._tal.ask_said == "%d gold" % price and _ask_btn("tal_undo") != null and _ask_btn("tal_keep") != null,
		"UNDO tapped: the message up for '%s', its line '%s'" % [I._tal.ask, I._tal.ask_said])
	await _shot("sure.png", _ask_r(), "TAPPED IN TOWN")
	# (while it is up, a tap on the tabs does nothing but close it)
	await _tap((_ask_btn("tal_keep")[0] as Rect2).get_center())
	await _frames(3)
	_ok(I._tal.ask == "" and h.talents.has("beam") and L.gold == g0 and _spent() == s0, "KEEP: the message gone, BEAM kept %s, gold %d (was %d)" % [h.talents.has("beam"), L.gold, g0])
	await _tap((_btn("tal_ask")[0] as Rect2).get_center())
	await _frames(3)
	var tabs_before: String = I._page
	for tb in I._tabs:
		if tb["page"] == "gear":
			await _tap((tb["r"] as Rect2).get_center())
	await _frames(3)
	_ok(I._page == tabs_before and I._tal.ask == "" and h.talents.has("beam"), "the message up, GEAR's tab tapped: the page still %s, the message closed, nothing undone" % I._page)
	await _tap((_btn("tal_ask")[0] as Rect2).get_center())
	await _frames(3)
	await _tap((_ask_btn("tal_undo")[0] as Rect2).get_center())
	await _frames(3)
	_ok(not h.talents.has("beam") and L.gold == g0 - price and _spent() == s0 - 1 and I._tal.ask == "" and h.loadout.id(1) == "orb",
		"the message's UNDO: BEAM undone %s, gold %d (was %d, the price %d), points spent %d (was %d), HOLD %s, the message gone %s" % [not h.talents.has("beam"), L.gold, g0, price, _spent(), s0, h.loadout.id(1), I._tal.ask == ""])
	# --- gold short
	await _take("beam")
	await _frames(3)
	L.gold = 120
	await _frames(3)
	await _tap((_btn("tal_ask")[0] as Rect2).get_center())
	await _frames(3)
	_ok(I._tal.ask == "beam" and I._tal.ask_said == "%d gold. You have 120." % price and _ask_btn("tal_undo") == null and I._tal.ask_grey.has_area(),
		"gold 120: the message's line '%s'; its UNDO greyed %s" % [I._tal.ask_said, _ask_btn("tal_undo") == null])
	await _shot("sure_gold_short.png", _ask_r(), "TOO LITTLE GOLD")
	await _tap(I._tal.ask_grey.get_center())
	await _frames(3)
	_ok(h.talents.has("beam") and L.gold == 120 and I._tal.ask == "beam", "the greyed UNDO tapped: BEAM kept %s, gold %d, the message still up %s" % [h.talents.has("beam"), L.gold, I._tal.ask == "beam"])
	await _tap((_ask_btn("tal_keep")[0] as Rect2).get_center())
	await _frames(3)
	_ok(I._tal.ask == "", "KEEP: the message gone")
	# --- in a dungeon: floor 1
	L.gold = 100000
	I.toggle()
	await _frames(3)
	await M.go_to("floor1", "down")
	var t := 0.0
	while (M._going or M.place != "floor1") and t < 15.0:
		await _frames(3)
		t += 0.1
	await _frames(30)
	I.open_on(0)
	await _frames(6)
	await _tab("talents")
	var opened: bool = await _open_card("beam")
	_ok(M.place == "floor1" and opened and _btn("tal_undo_town") != null and _btn("tal_ask") == null and I._tal.foot == "TAKEN UNDO",
		"on %s, BEAM's card opened %s: its foot '%s', its UNDO greyed %s" % [M.place, opened, I._tal.foot, _btn("tal_undo_town") != null])
	await _shot("card_dungeon.png", _card_r(), "IN A DUNGEON: GREYED")
	var g1: int = L.gold
	I._note = ""
	await _tap((_btn("tal_undo_town")[0] as Rect2).get_center())
	await _frames(3)
	# (the red note as the page draws it: inventory.gd, the note's box, panel pixels, in the page's half)
	var W: float = I._hw()
	var nw: float = minf(W - 8.0, I._width(I._note, I.NORMAL) + 16.0)
	var nr := Rect2(floorf((W - nw) / 2.0), I._strip_y - 16.0 * I.K, nw, 11.0 * I.K)
	print("UNDOASKS the red note '%s' at %s (panel pixels; the page's half %.0f wide, the screen %.0f high), still up %s" % [I._note, nr, W, I._vh(), I._note_t > 0.0])
	var around := Rect2(Vector2(maxf(0.0, nr.position.x - 40.0), maxf(0.0, nr.position.y - 60.0)), Vector2.ZERO)
	around.end = Vector2(minf(W - 1.0, nr.end.x + 40.0), minf(I._vh() - 1.0, nr.end.y + 40.0))
	await _shot("card_dungeon_tapped.png", around, "TAPPED IN A DUNGEON")
	_ok(I._tal.ask == "" and h.talents.has("beam") and L.gold == g1 and I._note == "Talents can only be undone in town." and I._note_t > 0.0, "the greyed UNDO tapped: no message %s, BEAM kept %s, the page says '%s'" % [I._tal.ask == "", h.talents.has("beam"), I._note])
	TP.UNDO_ASKS = false
	await _frames(3)
	_ok(I._tal.foot == "TAKEN UNDONE IN TOWN ONLY" and _btn("tal_undo_town") == null and _btn("tal_ask") == null, "OFF, on floor 1: the card's foot '%s', as today" % I._tal.foot)
	# (put back as the game starts: ON)
	TP.UNDO_ASKS = true
	# --- the owner's sheet
	var w := 0
	var hh := 0
	var lab_h := 60
	for c in cuts:
		w = maxi(w, (c[1] as Image).get_width() + 32)
		hh += lab_h + (c[1] as Image).get_height() + 24
	var out := Image.create(w, hh, false, Image.FORMAT_RGBA8)
	out.fill(Color(1, 1, 1))
	var y := 0
	for c in [cuts[0], cuts[3], cuts[4], cuts[1], cuts[2]]:
		var lab: Image = await _label(str(c[0]), w, lab_h)
		out.blit_rect(lab, Rect2i(Vector2i.ZERO, lab.get_size()), Vector2i(0, y))
		y += lab_h
		out.blit_rect(c[1], Rect2i(Vector2i.ZERO, (c[1] as Image).get_size()), Vector2i(16, y))
		y += (c[1] as Image).get_height() + 24
	out.save_png(dir + "/for_owner.png")
	_ok(cuts.size() == 5 and FileAccess.file_exists(dir + "/for_owner.png"), "for_owner.png: %d cuts, %d by %d" % [cuts.size(), w, hh])
	print("UNDOASKS DONE: %d, %d WRONG" % [n, wrong])


## A plain label, black on white, in Godot's own default font, drawn in a small viewport of its own.
func _label(s: String, w: int, hgt: int) -> Image:
	var vp := SubViewport.new()
	vp.size = Vector2i(w, hgt)
	vp.render_target_update_mode = SubViewport.UPDATE_ONCE
	var bg := ColorRect.new()
	bg.color = Color(1, 1, 1)
	bg.size = Vector2(w, hgt)
	vp.add_child(bg)
	var l := Label.new()
	l.text = s
	l.position = Vector2(16, 6)
	l.add_theme_color_override("font_color", Color(0, 0, 0))
	l.add_theme_font_size_override("font_size", 40)
	vp.add_child(l)
	M.add_child(vp)
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var img: Image = vp.get_texture().get_image()
	vp.queue_free()
	img.convert(Image.FORMAT_RGBA8)
	return img
