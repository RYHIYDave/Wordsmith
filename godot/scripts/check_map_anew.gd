## THE MAP, THREE IDEAS (docs/audit/2026-12-26/map-anew): one moment of the live game in the hunters' camp, in the middle of a fight, twice: as it is, and the
## same frame without the small map, so that a new one can be laid into the corner. `WS_CARD=tusk WS_LEVEL=9` before it: the trolls' jungle, not
## floor 9's other place; `--only=mapanew --shots=<ABS dir> --phone=1266x585 --touch=1 [--at=x,y]`
extends RefCounted

const Save := preload("res://scripts/save.gd")
const Minimap := preload("res://scripts/minimap.gd")
const RING := [Vector2(-3.6, -1.8), Vector2(-3.0, 2.6), Vector2(4.6, -1.2), Vector2(1.6, -3.6), Vector2(-5.0, 0.4), Vector2(3.0, -3.4), Vector2(-1.4, 4.6)]


func run(M, hero, dir: String) -> void:
	DirAccess.make_dir_recursive_absolute(dir)
	seed(7)
	M.way_depth = maxi(M.way_depth, 9)
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 9))
	M.loot.derive()
	await M.go_to("floor9", "down")
	await M._wait(1.0)
	var h = M.hero
	h.unhurt = true
	h.walked = 9999.0
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M._touch.on = true
	var at := Vector2(77.4, 103.8)
	if M._arg("at") != "":
		at = Vector2(float(M._arg("at").get_slice(",", 0)), float(M._arg("at").get_slice(",", 1)))
	print("MAPANEW he comes in at %s, %d monsters" % [h.world, M._monsters.list.size()])
	h.world = at
	h.face = Vector2(-1, -0.3).normalized()
	h._place()
	await M._wait(2.0)
	var kinds := {}
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead:
			kinds[m.kind] = kinds.get(m.kind, 0) + 1
	print("MAPANEW who is there: %s" % kinds)
	h.world = at
	var near: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
	near.sort_custom(func(a, b): return a.world.distance_squared_to(at) < b.world.distance_squared_to(at))
	for i in mini(RING.size(), near.size()):
		near[i].world = at + RING[i]
		near[i].face = (h.world - near[i].world).normalized()
		near[i].state = "chase"
		near[i]._place()
	for i in 4:
		await M._wait(0.12)
		_quiet(M)
		await _snap(M, "%s/play_%d" % [dir, i])
	print("MAPANEW DONE at %s" % h.world)


func _quiet(M) -> void:
	M.loot.points = 0
	if M._hud != null:
		M._hud.card = {}
		M._hud.floor_card = {}


func _snap(M, path: String) -> void:
	var tree: SceneTree = M.get_tree()
	var was := tree.paused
	tree.paused = true
	await tree.process_frame
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path + ".png")
	var maps: Array = tree.root.find_children("*", "Control", true, false).filter(func(n): return n.get_script() == Minimap)
	for n in maps:
		n.visible = false
	await tree.process_frame
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path + "_bare.png")
	for n in maps:
		n.visible = true
	tree.paused = was
