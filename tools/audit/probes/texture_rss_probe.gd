extends SceneTree
var held := []
func _init():
	call_deferred("_go")
func _go():
	for i in 3:
		await process_frame
	print("PROBE3 STAGE0 ", Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)
	await create_timer(4.0).timeout
	var px := 0.0
	for k in 40:
		var t: Texture2D = load("res://assets/monsters/queen-%d.png" % k)
		held.append(t)
		px += t.get_width() * t.get_height() * 4 / 1048576.0
		var s := Sprite2D.new(); s.texture = t; s.position = Vector2(k * 10, 0); root.add_child(s)
	for i in 4:
		await process_frame
	print("PROBE3 STAGE1 pixels %.0f count %.0f" % [px, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0])
	await create_timer(4.0).timeout
	quit()
