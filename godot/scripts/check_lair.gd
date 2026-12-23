## FLOOR 5 ANEW, LOOKED AT (`--only=lair --prisonanew=0|1 --shots=<dir> --phone=1266x585 --touch=1 [--laying=floor5v4_n1] [--view=first,fight,...]
## [--at=x,y;x,y] [--part=walk|things]`): the same places with the switch off and on, the same figures in them; `walk`: every screen of the way
## from where he comes in to the Fleshmancer (doors and gates opened), told in numbers by tools/solid_numbers.py; `things`: what must be read on it.
extends "res://scripts/check_prison.gd"

const LAIR := {"first": Vector2(118.0, 172.6), "fight": Vector2(93.5, 173.5), "edge": Vector2(125.5, 183.5), "threshold": Vector2(92.4, 75.4), "hall": Vector2(114.0, 43.6)}
const THERE := {
	"fight": [["dagger", -2.4, -1.6], ["dagger", 0.6, 2.7], ["cultist", 5.2, -2.2], ["dagger", 2.9, 1.4], ["cultist", -5.6, 0.4], ["skeleton", 2.2, -3.0], ["dagger", -3.2, 2.6], ["skeleton", -0.8, -4.4]],
	"edge": [["dagger", -4.5, -2.5], ["cultist", -7.5, -3.5]],
	"threshold": [["dagger", 5.0, 0.4], ["cultist", 8.0, -2.0]],
	"hall": [["fleshmancer", -5.4, -1.2]],
}


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M._touch.on = true
	NewFloor.on = true
	var lay: String = M._arg("laying") if M._arg("laying") != "" else "floor5v4"
	M.visit_keep = {"place": "floor5", "seed": 4242, "layout": lay}
	await M.go_to("floor5", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	var tag := "new" if Anew.ON else "today"
	if M._arg("part") == "walk":
		await _walk(lay, tag)
		return
	if M._arg("part") == "things":
		await _read(tag)
		return
	var only: Array = Array(M._arg("view").split(",", false))
	var spots: Dictionary = LAIR.duplicate()
	if M._arg("at") != "":
		spots = {}
		only = []
		for q in M._arg("at").split(";"):
			spots["at_" + q.replace(",", "_")] = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	var used: Array = []
	for v in spots:
		if not only.is_empty() and not only.has(v):
			continue
		hero.world = spots[v]
		hero.face = Vector2(-1, 0) if v == "hall" else Vector2(1, 0.0)
		hero._place()
		_away(24.0)
		await M._wait(1.4)
		if M._hud != null:
			M._hud.card = {}
			M._hud.floor_card = {}
		if M.guide != null:
			M.guide._speak = {}
		hero.world = spots[v]
		hero._place()
		_stand_there(spots[v], THERE.get(v, []), used)
		await M._wait(0.2)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, v, tag])
		var hid := _glass(false)
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_bare.png" % [dir, v, tag])
		print("LAIR %s %s: draw calls %d; textures %.1f MB" % [v, tag, _calls(), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		for n in hid:
			n.visible = true
	print("LAIR DONE (%s)" % tag)


## Every layer of the screen's own words and buttons put out of sight; those it hid.
func _glass(_on_it: bool) -> Array:
	var hid: Array = []
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		if n.visible:
			n.visible = false
			hid.append(n)
	return hid


func _calls() -> int:
	var vp: Viewport = _m.get_viewport()
	return vp.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME) + vp.get_render_info(Viewport.RENDER_INFO_TYPE_CANVAS, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)


## Whoever is within `far` of him put to sleep in a far corner of the floor.
func _away(far: float) -> void:
	var n := 0
	for m in _m._monsters.list:
		if is_instance_valid(m):
			m.state = "sleep"
			if m.world.distance_to(_h.world) < far:
				m.world = Vector2(10.5 + n % 6, 205.5 + n / 6 % 3)
				n += 1
				m._place()


func _stand_there(at: Vector2, who: Array, used: Array) -> void:
	for w in who:
		for m in _m._monsters.list:
			if is_instance_valid(m) and not m.dead and m.kind == w[0] and not used.has(m):
				used.append(m)
				m.world = at + Vector2(w[1], w[2])
				m.face = (_h.world - m.world).normalized()
				m.state = "chase"
				m._place()
				break


## A warning on the ground over the rift's cracks, on the polished stone and on the earth; gold; a pack at work round him.
func _read(tag: String) -> void:
	var used: Array = []
	for v in {"mine": Vector2(90.5, 178.0), "crack": Vector2(133.0, 82.0), "hall": Vector2(110.0, 45.0)}.keys():
		_h.world = {"mine": Vector2(90.5, 178.0), "crack": Vector2(133.0, 82.0), "hall": Vector2(110.0, 45.0)}[v]
		_h._place()
		_away(24.0)
		await _m._wait(1.0)
		_stand_there(_h.world, [["dagger", 1.4, -0.4], ["dagger", -1.3, 0.6], ["cultist", -4.6, -1.5]] if v != "hall" else [["fleshmancer", -4.2, -1.6]], used)
		if _m.loot.has_method("drop_gold"):
			_m.loot.drop_gold(_h.world + Vector2(-1.6, 1.4), 12)
		_m._monsters.perils.warn(_h.world.x + 2.2, _h.world.y + 1.0, 1.6, 2.2, 1.0, used[-1])
		for i in 6:
			await _m._wait(0.3)
			await RenderingServer.frame_post_draw
			_m.get_viewport().get_texture().get_image().save_png("%s/things_%s_%s_%d.png" % [_dir, v, tag, i])
	print("LAIR THINGS DONE (%s)" % tag)
