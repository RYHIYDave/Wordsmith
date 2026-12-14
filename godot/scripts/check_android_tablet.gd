## ANDROID TABLETS AND FOLDING PHONES (the launch audit's `tablet`, D18: on a 4:3 tablet and an unfolded foldable the gear screen's
## parts overlap and run off its edge): `--only=androidtablet --touchfit=1 --android=1 --phone=WxH --shots=<dir>`. The game as
## that screen sizes it, pictured at the screen's own pixels: in play, the gear screen's every page, the wordsmith, the start
## screen, the pause panel. With each, the view in game pixels and where the band is (tablet_band.gd). Then ANDROIDTABLET.
extends RefCounted

var M
var h
var dir := ""


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var win: Vector2i = DisplayServer.window_get_size()
	var k: int = maxi(1, roundi(float(win.x) / float(img.get_width())))
	img.resize(img.get_width() * k, img.get_height() * k, Image.INTERPOLATE_NEAREST)
	var full := Image.create(win.x, win.y, false, img.get_format())
	full.fill(Color(0, 0, 0))
	full.blit_rect(img, Rect2i(Vector2i.ZERO, img.get_size()), Vector2i((win.x - img.get_width()) / 2, (win.y - img.get_height()) / 2))
	full.save_png("%s/%s.png" % [dir, name])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var win: Vector2i = DisplayServer.window_get_size()
	var view: Vector2 = M.get_viewport().get_visible_rect().size
	print("ANDROIDTABLET screen %s: the game %s game px, safe insets %s" % [win, view / 2.0, M.safe_insets()])
	M._touch.on = true
	M.go_to("floor1", "start")
	await M._wait(2.5)
	h.unhurt = true
	await _shot("a_play")
	var inv = M._inv
	inv.toggle()
	for pg in inv.PAGES:
		inv._page = pg
		inv.queue_redraw()
		await M._wait(0.5)
		await _shot("b_gear_" + pg)
	inv.toggle()
	await M._wait(0.3)
	M._mini.show_panel("pause")
	await M._wait(0.4)
	await _shot("c_pause")
	M._mini.show_panel("")
	await M._wait(0.3)
	M.go_to("town", "start")
	await M._wait(2.0)
	inv.open_wordsmith()
	await M._wait(0.6)
	await _shot("d_wordsmith")
	inv.toggle()
	await M._wait(0.3)
	M.title_up(M.place)
	await M._wait(1.0)
	await _shot("e_title")
	print("ANDROIDTABLET: pictured")
