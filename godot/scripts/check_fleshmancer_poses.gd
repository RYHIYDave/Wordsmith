## THE FLESHMANCER'S ENTRANCE, ITS MOMENTS LOOKED AT IN HIS HALL before anything of it is baked: `--only=fmposes --shots=<ABS dir>
## --phone=1266x585 --touch=1`, WS_LAYING=<laying>, WS_FM_PICS=<dir of tools/fleshmancer_sewing_look.ts pics>. Pictures only; nothing is judged here.
extends "res://scripts/check_boss_intro.gd"

const Sewing := preload("res://scripts/fleshmancer_sewing.gd")
const Glow2 := preload("res://scripts/figure_glow.gd")


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	var pics := OS.get_environment("WS_FM_PICS")
	var tag := OS.get_environment("WS_LAYING")
	await _onto(5)
	var boss = _boss("fleshmancer")
	# (his fight never begins here: his gate and his opening left out of it, and he himself not seen, only the pictures looked at)
	M._doors.set_process(false)
	var P := Sewing.place(boss)
	print("FMPOSES %s: %s; he waits today at %s" % [tag, P, boss.world])
	if P.is_empty():
		return
	var look = M.look
	var at: Vector2 = P["at"]
	var w := Sewing.ways(P["view"])
	var foot: Vector2 = Iso.to_screen(at.x, at.y) - Vector2(0, float(boss.mgr.map.lift_at(at.x, at.y)))
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/info.json" % pics))
	# (the middle of the scene, so that the stage's own framing takes in all of it)
	boss.world = at + (w["u"] as Vector2) * 44.0 / Sewing.TILE
	boss.face = w["u"]
	boss._place()
	boss.modulate.a = 0.0
	boss.carries = []
	boss.words = []
	h.world = P["hero"]
	h.unhurt = true
	var c = load("res://scripts/boss_cine.gd").new()
	c.m = boss
	c.hero = h
	c.main = M
	c.spec = {"long": 999.0, "beats": [], "no_ring": true, "hero_out": true, "zoom": 3.0, "toward": 1.0, "up": 42.0, "ease": 10.0, "wait": {"clip": "idle"},
		"light": {"r": 120.0, "a": 1.0, "up": 28.0, "pool": "#ff4f8a", "pool_a": 0.16, "pool_r": 74.0}}
	c.long = 999.0
	c.waiting = true
	boss.cine = c
	boss.mgr.add_child(c)
	# (what the scene's pictures take of the screen, round its middle: framed as his own pictures would be)
	var box := Rect2(-112, -112, 224, 138)
	c._box = box
	for ls in ["idle", "walk", "setOff", "halt"]:
		c._boxes["%s %s" % [ls, boss.face.snapped(Vector2(0.01, 0.01))]] = box
	for shot in ["gate", "sewing", "points", "turns"]:
		var nm := "%s_%s" % ["sewing" if shot == "gate" else shot, P["view"]]
		var made: Array = []
		for k in ["slab", "fig"]:
			var img := Image.load_from_file("%s/%s_%s.png" % [pics, nm, k])
			var s := Sprite2D.new()
			s.texture = ImageTexture.create_from_image(img)
			s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			s.centered = false
			s.offset = -Vector2(info["ax_" + P["view"]], info["ay"]) - Vector2(0, 12)
			s.position = foot + Vector2(0, 12)
			look.stands.add_child(s)
			made.append(s)
		var gl := Node2D.new()
		gl.z_index = 51
		gl.material = Glow2.added()
		gl.position = foot
		gl.draw.connect(func() -> void:
			for l in info[nm]:
				var r: float = float(l["r"]) * 2.0
				var col := Color(str(l["color"]))
				col.a = float(l["a"]) * 0.6
				gl.draw_texture_rect(Glow2.tex(), Rect2(Vector2(float(l["x"]) - float(info["ax_" + P["view"]]), float(l["y"]) - float(info["ay"])) - Vector2(r, r), Vector2(r, r) * 2.0), false, col))
		boss.get_parent().add_child(gl)
		made.append(gl)
		if shot == "sewing":
			c.waiting = false
			c._ready()
		h.face = (boss.world - h.world).normalized()
		await _secs(1.6 if shot != "gate" else 2.6)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png(dir2(d, "fm_%s_%s.png" % [tag, shot]))
		for x in made:
			x.queue_free()
	print("FMPOSES: done")


func dir2(d: String, f: String) -> String:
	return d.path_join(f)
