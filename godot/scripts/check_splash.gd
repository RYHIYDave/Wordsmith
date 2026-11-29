## SHOT MODE, THE SPLASH SHARP (--only=splash): the Hannar Manor Games splash played as it is when the game begins, its pictures
## taken at the window's own size as it plays (his words, 29 Nov 2026: “can we up the resolution on that?  its a full Iphone screen
## and i can see the pixels in the slanted roof”): the window drawn at its own resolution while it plays, given back after.
extends RefCounted

var _lines := 0
var _wrong := 0


func _line(ok: bool, what: String) -> void:
	_lines += 1
	if not ok:
		_wrong += 1
	print("SPLASH %s %s" % ["OK   " if ok else "WRONG", what])


func run(M, _h, dir: String) -> void:
	var root: Window = M.get_tree().root
	var before := root.content_scale_mode
	var sp: Node = M._splash_up("")
	await M.get_tree().process_frame
	_line(root.content_scale_mode == Window.CONTENT_SCALE_MODE_CANVAS_ITEMS and sp.playing(), "while it plays the window draws at its own resolution (%s)" % root.content_scale_mode)
	var size := Vector2i.ZERO
	for t in [2.4, 3.9, 4.2]:
		while sp.is_inside_tree() and sp._player != null and sp._player.stream_position < t:
			await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		size = img.get_size()
		img.save_png("%s/splash_%.1f.png" % [dir, t])
	_line(size.x == root.size.x and absi(size.y - root.size.y) <= 4, "its pictures at the window's size: %s (the window %s)" % [size, root.size])
	while is_instance_valid(sp) and sp.is_inside_tree() and not sp._over:
		await M.get_tree().process_frame
	await M.get_tree().process_frame
	_line(root.content_scale_mode == before, "as it ends the game's own scaling given back (%s)" % root.content_scale_mode)
	print("SPLASH DONE %d checks, %d wrong" % [_lines, _wrong])
