## THE LINE-UP OF ALL ORDINARY MONSTERS (--only=lineup, with the switches wanted; `--who=skeleton,rat`: only these): each kind called up on a floor of its own, standing,
## as the game itself draws it (its own node and materials, moved into an empty room), turned toward us and away. A picture each in <shots>/one/, two dots
## of the picture to a game pixel, clear round it, and line_up.json: what each is. tools/line_up.py lays them out.
extends RefCounted

const FLOORS := {"skeleton": 1, "archer": 1, "champion": 1, "marksman": 3, "bat": 1, "brute": 1, "shade": 2, "cultist": 2, "priest": 2, "boneward": 3, "chieftain": 3, "golem": 4,
	"dagger": 4, "minifm": 5, "keyblade": 5, "keyflame": 5, "chanter": 6, "firepot": 6, "qgolem": 6, "rubbling": 6, "vulture": 7, "crawler": 7, "devil": 8, "scorpion": 8, "wolf": 9, "deer": 9,
	"leech": 10, "spawn": 10, "drowned": 10, "hushed": 11, "scribe": 11, "watch": 11, "hound": 11, "rat": 12, "dredger": 12, "fieldhand": 13, "carter": 13, "orderly": 14, "patient": 14,
	"bookwarden": 15, "inkling": 15, "pguard": 16, "groom": 16, "gardener": 16, "swan": 16, "dancer": 17, "order": 17, "footman": 17, "lady": 18, "reflection": 18, "qguard": 18, "xbow": 19,
	"kknight": 19, "rshade": 20, "hshape": 20, "rshadow": 20}
## (the figures a kind is drawn from beside its own name, where it has more)
const MORE := {"brute": ["guardian"], "hushed": ["hushed_1", "hushed_2"], "watch": ["watch_1"], "fieldhand": ["fieldhand_1"], "order": ["order_1", "order_2"], "kknight": ["kknight_1"],
	"pguard": ["pguard_1", "pguard_2", "pguard_3"], "rshadow": ["rshadow_1", "rshadow_2", "rshadow_3"],
	"dancer": ["dancer_1", "dancer_2", "dancer_3", "dancer_4", "dancer_5", "dancer_6", "dancer_7", "dancer_8", "dancer_9", "dancer_10", "dancer_11"],
	"reflection": ["reflection_1", "reflection_2", "reflection_3", "reflection_4", "reflection_5", "reflection_6", "reflection_7"]}
const SIDES := {"to": Vector2(1, 0), "from": Vector2(0, -1)}
const WIDE := 640
const FOOT := Vector2(320, 440)
var M
var out: Array = []


func run(main, hero, dir: String) -> void:
	M = main
	hero.unhurt = true
	M.loot.taught = true
	DirAccess.make_dir_recursive_absolute(dir + "/one")
	var room := SubViewport.new()
	room.size = Vector2i(WIDE, WIDE)
	room.transparent_bg = true
	room.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	room.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST
	M.get_tree().root.add_child.call_deferred(room)
	await M.get_tree().process_frame
	var base := Node2D.new()
	base.scale = Vector2(2, 2)
	base.position = FOOT
	room.add_child(base)
	var at := 0
	for kind in FLOORS:
		if M._arg("who") != "" and not kind in M._arg("who").split(","):
			continue
		if at != FLOORS[kind]:
			at = FLOORS[kind]
			await M.go_to("floor%d" % at, "down")
			await M._wait(0.8)
			hero.unhurt = true
			M.sight.see_all()
			for o in M._monsters.list.duplicate():
				if is_instance_valid(o):
					o.queue_free()
			M._monsters.list.clear()
			if M.get_viewport() != null:
				print("LINEUP floor %d: a game pixel is %s of the canvas" % [at, M.get_viewport().get_canvas_transform().get_scale()])
		var seen := {}
		for figure in [kind] + MORE.get(kind, []):
			for q in (6 if kind in ["patient", "swan"] else 1):
				await _one(kind, figure, seen, room, base, dir)
	FileAccess.open(dir + "/line_up.json", FileAccess.WRITE).store_string(JSON.stringify(out, "\t"))
	print("LINEUP DONE: %d figures of %d kinds" % [out.size(), out.map(func(o): return o["kind"]).reduce(func(a, k): return a if k in a else a + [k], []).size()])


func _one(kind: String, figure: String, seen: Dictionary, room: SubViewport, base: Node2D, dir: String) -> void:
	var G = M._monsters
	if not G._plain.has(kind):
		G._plain[kind] = G.fresh_plain(kind)
	var d: Dictionary = G._plain[kind].duplicate(true)
	if d.is_empty():
		print("LINEUP WRONG: no plain %s" % kind)
		return
	d["figure"] = figure
	d["a1"] = null
	d.erase("xp")
	var m = G.call_up_as(d, M.hero.world + Vector2(1.5, 0), 900, Vector2(1, 0))
	if m == null:
		print("LINEUP WRONG: %s did not come" % figure)
		return
	# (as it stands there awake, a moment on: its pictures read, its paint on)
	for i in 40:
		m._cd = 9.0
		await M.get_tree().process_frame
	G.set_process(false)
	var key := ""
	for q in ["city", "two", "palace", "guards", "trolls", "dance"]:
		var has = m.get(q)
		if has is Dictionary and has.has("key"):
			key = str(has["key"])
	if key == "":
		key = str(m.art.name)
	if seen.has(key):
		G.list.erase(m)
		m.queue_free()
		G.set_process(true)
		return
	seen[key] = true
	var name := "%s-%s" % [kind, key]
	m.reparent(base, false)
	m.set_process(false)
	for side in SIDES:
		m.state = "chase"
		m.face = SIDES[side]
		m._set_list("idle", true)
		m._anim_t = 0.12
		m._show()
		m.position = Vector2.ZERO
		m.z_index = 0
		for c in m.get_children():
			if c is CanvasItem and c != m._sprite and not (c is Sprite2D):
				c.visible = false
		m.queue_redraw()
		for i in 3:
			await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		room.get_texture().get_image().save_png("%s/one/%s_%s.png" % [dir, name, side])
	out.append({"kind": kind, "figure": figure, "key": key, "name": str(m.def.get("name", "")), "art": str(m.art.name), "density": float(m._sprite.scale.x)})
	print("LINEUP %s: %s, %s, a dot %.2f game pixels; %s" % [kind, key, m.art.name, m._sprite.scale.x, m.art.get_meta_list()])
	m.queue_free()
	G.list.erase(m)
	G.set_process(true)
