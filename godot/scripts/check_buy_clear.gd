## THE SHELF'S BUY BUTTON CLEAR OF THE FIRST MELD'S LINE, ITS PROOF AND PICTURE (inventory.gd BUY_CLEAR_OF_LESSON).
## `--only=buyclear --shots=<ABS dir> --phone=1266x585 --touch=1`. In town, the Meldstone his, the first meld still to make, gold
## enough to buy: the wordsmith's shelf (TRADE), a word picked, so that its BUY button is the live one and the lesson's line "PRESS
## MELD AT THE TOP." is at the foot. The switch OFF, then ON: where the button is against the line's band; the lower part of the
## wordsmith's half cut out each time at the game's 2x, stacked, OFF above (AS IT IS) and ON below (MENDED): <dir>/before_after.png.
## Lines BUYCLEAR ...; the last BUYCLEAR DONE: n, m WRONG.
extends RefCounted

const Inv := preload("res://scripts/inventory.gd")

var M
var I
var n := 0
var wrong := 0


func _ok(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		wrong += 1
	print("BUYCLEAR %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _buy() -> Variant:
	for x in I._hits:
		if x[1] == "ws_buy":
			return x
	return null


## Where the button is against the band, and the lower part of the screen's left half, cut out and doubled.
func _state(tag: String) -> Array:
	I.queue_redraw()
	await _frames(4)
	await RenderingServer.frame_post_draw
	var b = _buy()
	var band_top: float = I._vh() - 30.0
	var br: Rect2 = b[0] if b != null else Rect2()
	var clear: bool = b != null and br.end.y <= band_top
	print("BUYCLEAR %s: the lesson's step %s, line '%s'; BUY at y %.0f to %.0f, the band from %.0f (panel pixels)" % [tag, I._fm.get("step", 0), I._fm.get("line", ""), br.position.y, br.end.y, band_top])
	var img: Image = M.get_viewport().get_texture().get_image()
	var vs := img.get_size()
	var r := Rect2i(Vector2i(0, vs.y * 55 / 100), Vector2i(vs.x / 2, vs.y - vs.y * 55 / 100))
	var part: Image = img.get_region(r)
	part.resize(part.get_width() * 2, part.get_height() * 2, Image.INTERPOLATE_NEAREST)
	part.convert(Image.FORMAT_RGBA8)
	return [b != null, clear, part]


func run(main, hero, dir: String) -> void:
	M = main
	I = M._inv
	hero.unhurt = true
	var L = M.loot
	L.taught = true
	L.ring_lit = true
	L.word_tried = true
	L.meld = "open"
	L.gold = 99999
	await M.go_to("town", "gate")
	await M._wait(0.8)
	# (ON since the update of 20 Dec 2026)
	_ok(Inv.BUY_CLEAR_OF_LESSON == true, "the switch BUY_CLEAR_OF_LESSON is there, ON as the game starts")
	_ok(L.first_meld_due(), "the first meld still to make (its lesson due): %s" % L.first_meld_due())
	I.open_wordsmith()
	L.word_stock = ["smoking", "charging", "hexing"]
	I.wsmith = "trade"
	I.ws_pick = "word:0"
	await M._wait(0.5)
	Inv.BUY_CLEAR_OF_LESSON = false
	var off: Array = await _state("OFF")
	_ok(off[0] and not off[1] and I._fm.get("step", 0) == 2, "OFF: the live BUY button runs under the line's band, as today")
	Inv.BUY_CLEAR_OF_LESSON = true
	var on: Array = await _state("ON")
	_ok(on[0] and on[1] and I._fm.get("step", 0) == 2, "ON: the BUY button wholly over the line's band")
	# (put back as the game starts: ON)
	Inv.BUY_CLEAR_OF_LESSON = true
	var a: Image = off[2]
	var b: Image = on[2]
	var lab_h := 60
	var out := Image.create(a.get_width() + 32, lab_h + a.get_height() + 24 + lab_h + b.get_height() + 16, false, Image.FORMAT_RGBA8)
	out.fill(Color(1, 1, 1))
	var y := 0
	for pair in [["AS IT IS", a], ["MENDED", b]]:
		var t: Image = await _label(str(pair[0]), out.get_width(), lab_h)
		out.blit_rect(t, Rect2i(Vector2i.ZERO, t.get_size()), Vector2i(0, y))
		y += lab_h
		var im: Image = pair[1]
		out.blit_rect(im, Rect2i(Vector2i.ZERO, im.get_size()), Vector2i(16, y))
		y += im.get_height() + 24
	DirAccess.make_dir_recursive_absolute(dir)
	out.save_png(dir + "/before_after.png")
	_ok(FileAccess.file_exists(dir + "/before_after.png"), "before_after.png written, %d by %d" % [out.get_width(), out.get_height()])
	print("BUYCLEAR DONE: %d, %d WRONG" % [n, wrong])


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
