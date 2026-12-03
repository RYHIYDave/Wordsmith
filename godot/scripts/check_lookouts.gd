## THE LEDGE ROAD'S LOOKOUTS' LOOK, ITS PICTURES (`--only=lookouts --longer=7 --lookouts=1 --shots=<dir>`, at the phone's size;
## main.gd LOOKOUT_ART, src/game/longer_floors.ts, src/art/lookouts.ts): the look in use; at each lookout, the hero stood at its
## lip's middle looking out (f7_lookout_<k>.png); one of them seen wider, the road coming to it (f7_lookout_wide.png, the camera
## drawn back); and a film of him walking up the road to that one and standing at its lip (film/f<nnnn>.png, a frame each
## 1/15 s, for ffmpeg). A line a thing, OK or WRONG; then the sum, LOOKOUTS.
extends RefCounted

const Main := preload("res://scripts/main.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("LOOKOUTS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _quiet() -> void:
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	M._hud.card = {}
	M._hud.floor_card = {}
	M.guide._speak = {}


## (a picture at the screen's own size, for the film: quicker than _snap's doubled one)
func _grab(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


## Where the lookout centred at `c` looks out: its lip's middle, the last ground toward the eye (down the screen) before the drop
## (past the chest's tile and a barrel's, which he may not stand on), `back` in from it.
func _lip(c: Vector2, back: float) -> Vector2:
	var u := Vector2(1, 1).normalized()
	var r := 0.0
	var last := 0.0
	var gap := 0.0
	while r < 9.0 and gap < 1.6:
		if M.map.walkable(int(floor(c.x + u.x * r)), int(floor(c.y + u.y * r))):
			last = r
			gap = 0.0
		else:
			gap += 0.1
		r += 0.1
	return c + u * maxf(0.0, last - back)


## Whether the way from a to b is all ground he may stand on.
func _clear(a: Vector2, b: Vector2) -> bool:
	var steps := int(ceil(a.distance_to(b) / 0.25))
	for i in steps + 1:
		var p := a.lerp(b, float(i) / float(maxi(1, steps)))
		if not M.map.walkable(int(floor(p.x)), int(floor(p.y))):
			return false
	return true


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.ring_lit = true
	h.walked = 500.0
	var place := "floor7"
	await M._wait(0.4)
	M.go_to(place, "start")
	await M._wait(3.0)
	var lk_on: bool = Main.LOOKOUT_ART or Main.lookout_art_arg
	_line(M.place == place and M.look != null and M.look.place == ("floor7v3_lookouts" if lk_on else "floor7v3"), "floor 7 laid longer, its look %s (the lookouts' look %s)" % [M.look.place if M.look != null else "none", "on" if lk_on else "off"])
	var lay: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(M.dir_of(place) + "/layout.json"))
	var looks: Array = lay.get("lookouts", [])
	var views: int = M.look._sky_node.views.size() if M.look != null and M.look._sky_node != null else 0
	_line(views == (3 if lk_on else 0), "the town far below as each lookout sees it, in the sky: %d views" % views)
	# AT EACH LOOKOUT, HE STANDS AT ITS LIP
	for k in looks.size():
		var c := Vector2(float(looks[k]["x"]), float(looks[k]["y"]))
		var at := _lip(c, 1.1)
		h.world = M._free_near(at)
		await M._wait(1.6)
		_quiet()
		await M._wait(0.2)
		var shown := 0.0
		if M.look._sky_node != null and lk_on:
			shown = M.look._sky_node.view_shown(M.look._sky_node.views[k], M.get_viewport().get_camera_2d().get_screen_center_position())
		_line(not lk_on or shown >= 0.99, "lookout %d at %.0f, %.0f: he stands at its lip, %.1f, %.1f; its view of the town shown %.2f" % [k, c.x, c.y, h.world.x, h.world.y, shown])
		await M._snap("%s/f7_lookout_%d.png" % [dir, k])
	# ONE SEEN WIDER, THE ROAD COMING TO IT (the camera drawn back)
	var w := 1 if looks.size() > 1 else 0
	var cw := Vector2(float(looks[w]["x"]), float(looks[w]["y"]))
	h.world = M._free_near(_lip(cw, 2.6))
	await M._wait(1.2)
	var cam: Camera2D = M.get_viewport().get_camera_2d()
	var z0: Vector2 = cam.zoom
	cam.zoom = z0 * 0.62
	await M._wait(1.6)
	_quiet()
	await M._snap("%s/f7_lookout_wide.png" % dir)
	cam.zoom = z0
	# THE FILM: up the road to the same one, off to the side of its chest so as not to open it (and from no further back than the
	# lookout's quiet keeps the road empty), and standing at its lip, the birds wheeling over the town below
	var cf := cw + Vector2(1, -1).normalized() * 2.4
	var lip := _lip(cf, 1.0)
	var from := Vector2.ZERO
	for dist in [10.0, 9.0, 8.0, 7.0, 6.0]:
		for turn in [0.0, 0.4, -0.4, 0.8, -0.8, 1.1, -1.1]:
			var u := (-Vector2(1, 1).normalized()).rotated(turn)
			var p: Vector2 = lip + u * dist
			if M.map.walkable(int(floor(p.x)), int(floor(p.y))) and _clear(p, lip):
				from = p
				break
		if from != Vector2.ZERO:
			break
	_line(from != Vector2.ZERO, "the film: from %.1f, %.1f up to the lip at %.1f, %.1f" % [from.x, from.y, lip.x, lip.y])
	if from == Vector2.ZERO:
		print("LOOKOUTS: %d checks, WRONG: %s" % [n, bad])
		return
	DirAccess.make_dir_recursive_absolute(dir + "/film")
	h.world = from
	await M._wait(1.4)
	_quiet()
	var f := 0
	var t := 0.0
	var walked := false
	# (walked as the town's cage walks him, the player's hands off him (the touch stick would take auto_dir back each frame): at
	# a stroll's share of his pace, straight for the lip)
	h.scene_pace = 0.55
	h.ride(0.0, PackedVector2Array())
	while t < 9.0:
		if not walked:
			var to: Vector2 = lip - h.world
			if to.length() < 0.3 or t > 6.5:
				walked = true
				h.ride_end()
				h.scene_pace = 0.0
			else:
				h.ride_way = to.normalized()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if Engine.get_process_frames() % 2 == 0:
			_quiet()
			await _grab("%s/film/f%04d.png" % [dir, f])
			f += 1
	if h._riding:
		h.ride_end()
	h.scene_pace = 0.0
	_line(h.world.distance_to(lip) < 1.0, "the film: %d frames, he ends at %.1f, %.1f (the lip %.1f off)" % [f, h.world.x, h.world.y, h.world.distance_to(lip)])
	print("LOOKOUTS: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])
