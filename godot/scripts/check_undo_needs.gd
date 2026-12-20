## THE UNDO'S PRICE WHEN GOLD IS SHORT, ITS PICTURE (talents_page.gd UNDO_NEEDS_READS).
## `--only=undoneeds --cls=mage --shots=<ABS dir> --phone=1266x585 --touch=1`. A Mage in town, level 30, CHARGED taken by the page's
## own TAKE, no gold: CHARGED's card, the switch OFF and then ON, each cut out of the screen at the game's own 2x and stacked, OFF above
## (AS IT IS) and ON below (MENDED): <dir>/before_after.png. Lines UNDONEEDS ...; the last UNDONEEDS DONE: n, m WRONG.
extends "res://scripts/check_beam_learn.gd"

const TP := preload("res://scripts/talents_page.gd")

var n := 0
var wrong := 0


func _ok(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		wrong += 1
	print("UNDONEEDS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## The card as the screen shows it now, cut out (viewport pixels), with a margin.
func _card_cut() -> Image:
	await _frames(3)
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var r: Rect2 = I._tal.card["r"]
	var tl: Vector2 = I.get_global_transform_with_canvas() * I._to_screen(r.position * I.K)
	var br: Vector2 = I.get_global_transform_with_canvas() * I._to_screen(r.end * I.K)
	# (the screen's picture may be larger than the viewport's own size)
	var vs: Vector2 = M.get_viewport().get_visible_rect().size
	var k: float = float(img.get_width()) / vs.x
	var cut := Rect2i(Vector2i((tl * k).floor()) - Vector2i(8, 8), Vector2i(((br - tl) * k).ceil()) + Vector2i(16, 16))
	var part: Image = img.get_region(cut.intersection(Rect2i(Vector2i.ZERO, img.get_size())))
	# (the game's own 2x, as main.gd _snap makes its pictures: each pixel doubled)
	part.resize(part.get_width() * 2, part.get_height() * 2, Image.INTERPOLATE_NEAREST)
	return part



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
	_ok(TP.UNDO_NEEDS_READS == false, "the switch UNDO_NEEDS_READS is there, OFF as the game starts")
	I.open_on(0)
	await _frames(6)
	await _tab("talents")
	var r: Array = await _take("charged")
	L.gold = 0
	await _frames(4)
	_ok(r[0] and I._tal.sel == "charged", "CHARGED taken by its TAKE, its card open; gold %d" % L.gold)
	TP.UNDO_NEEDS_READS = false
	var off: Image = await _card_cut()
	TP.UNDO_NEEDS_READS = true
	var on: Image = await _card_cut()
	TP.UNDO_NEEDS_READS = false
	# (the two stacked, each under its plain label, written in Godot's own default font in a small viewport of its own)
	var font: Font = ThemeDB.fallback_font
	var w: int = maxi(off.get_width(), on.get_width()) + 32
	var lab_h := 60
	var hgt: int = lab_h + off.get_height() + 24 + lab_h + on.get_height() + 16
	var out := Image.create(w, hgt, false, Image.FORMAT_RGBA8)
	out.fill(Color(1, 1, 1))
	var y := 0
	for pair in [["AS IT IS", off], ["MENDED", on]]:
		var tex: Image = await _text_image(str(pair[0]), w, lab_h, font)
		out.blit_rect(tex, Rect2i(Vector2i.ZERO, tex.get_size()), Vector2i(0, y))
		y += lab_h
		var im: Image = pair[1]
		im.convert(Image.FORMAT_RGBA8)
		out.blit_rect(im, Rect2i(Vector2i.ZERO, im.get_size()), Vector2i(16, y))
		y += im.get_height() + 24
	DirAccess.make_dir_recursive_absolute(dir)
	out.save_png(dir + "/before_after.png")
	_ok(FileAccess.file_exists(dir + "/before_after.png"), "before_after.png written, %d by %d" % [w, hgt])
	print("UNDONEEDS DONE: %d, %d WRONG" % [n, wrong])


## A plain label, black on white, drawn in its own small viewport.
func _text_image(s: String, w: int, hgt: int, font: Font) -> Image:
	var vp := SubViewport.new()
	vp.size = Vector2i(w, hgt)
	vp.transparent_bg = false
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
