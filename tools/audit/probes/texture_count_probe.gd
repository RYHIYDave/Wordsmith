extends SceneTree
var held = null
func _init():
	call_deferred("_go")
func _go():
	var a: String = OS.get_cmdline_user_args()[0] if OS.get_cmdline_user_args().size() > 0 else ""
	var t: Texture2D = null
	if a == "rgba": t = ImageTexture.create_from_image(Image.create(2048, 2048, false, Image.FORMAT_RGBA8))
	elif a == "l8": t = ImageTexture.create_from_image(Image.create(2048, 2048, false, Image.FORMAT_L8))
	elif a == "vp":
		var vp := SubViewport.new(); vp.size = Vector2i(1024, 1024); root.add_child(vp)
	elif a != "": t = load(a)
	if t != null:
		held = t
		var s := Sprite2D.new(); s.texture = t; root.add_child(s)
	for i in 10:
		await process_frame
	print("PROBE5 %s %s count %.2f" % [a, ("%dx%d px %.2f MB" % [t.get_width(), t.get_height(), t.get_width() * t.get_height() * 4 / 1048576.0]) if t else "", Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0])
	quit()
