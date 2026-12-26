## THE FOUR SIDE BOSSES' ARRIVALS, CHECKED (arrival.gd; boss_cines/stoker.gd, keyblade.gd, warchief.gd, mistwolf.gd):
## `--only=arrivals --side=stoker|keys|chief|wolf --shots=<ABS dir> --phone=1266x585 --touch=1`, WS_LAYING for a laying of the floor,
## `--from=<n>` another way in (0, 1, 2 ..). The hero walks in on their own feet from well back till it begins, then the hands are off.
## `--off=1`: its switch off: nothing of it is made. `--film=1`: three seconds before it and five after, nothing asked, for the films.
## The last line, "ARRIVALS <side>: N checks, M wrong".
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Cine := preload("res://scripts/boss_cine.gd")
const Arrival := preload("res://scripts/arrival.gd")
const WHERE := {"turnkey": ["floor2", "turnkey", "TURNKEY_COMES"], "stoker": ["floor3", "stoker", "STOKER_ARRIVES"], "keys": ["floor5", "keyblade", "KEYS_ARRIVE"], "chief": ["floor9", "warchief", "CHIEF_ARRIVES"], "wolf": ["floor9", "mistwolf", "WOLF_ARRIVES"]}
const SNAPS := {"turnkey": [0.1, 0.72, 1.2, 1.7, 2.1, 2.4, 2.85, 3.6], "stoker": [0.45, 1.0, 1.42, 1.75, 2.1, 2.5, 3.0, 3.55], "keys": [0.55, 0.8, 1.1, 1.6, 2.0, 2.3, 2.95, 3.6], "chief": [0.4, 1.05, 1.36, 1.55, 1.8, 2.3, 2.8, 3.6], "wolf": [0.35, 0.9, 1.4, 1.85, 2.0, 2.3, 2.8, 3.6]}

var M
var h
var side := ""
var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	bad += 0 if ok else 1
	print("ARRIVALS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _of(kind: String):
	for m in M._monsters.list:
		if is_instance_valid(m) and Cine.kind_of(m) == kind and not m.dead:
			return m
	return null


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


## (the film's own frames, as big as the phone's picture, named by the frame drawn: Godot's --write-movie has the sound)
func _roll(dir: String) -> void:
	while true:
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f%06d.jpg" % [dir, Engine.get_frames_drawn()], 0.95)


## Ways in: straight over open floor to him from `far` tiles, seen all the way at the end; the best first.
func _ways(b: Vector2, far: float, kind: String) -> Array:
	var out: Array = []
	for i in 32:
		var u := Vector2.from_angle(TAU * i / 32.0)
		var d := 2.6
		while d < far and M.map.walkable(floori(b.x + u.x * d), floori(b.y + u.y * d)) and M._monsters.clear(b.x + u.x * d, b.y + u.y * d, 0.45):
			d += 0.25
		out.append([d, b + u * (d - 0.3), i])
	out.sort_custom(func(p, q): return p[0] > q[0])
	if kind == "keys":
		out = out.filter(func(q): return (q[1] - b).normalized().dot(M.key_gate.face()) > 0.2)
	# (each next one well round from those before it)
	var kept: Array = []
	for q in out:
		if kept.all(func(k): return absi(wrapi(k[2] - q[2], -16, 16)) >= 5):
			kept.append(q)
	return kept


## A thumb on the touch stick, pushed `s` (check_boss_intro.gd _stick).
func _stick(s: Vector2) -> void:
	var T = M._touch
	if T == null or not T.on:
		h.auto_dir = s
		return
	if s == Vector2.ZERO:
		T.stick = {"active": false, "id": -1, "ox": 0.0, "oy": 0.0, "dx": 0.0, "dy": 0.0, "t0": 0, "moved": 0.0}
		return
	var V: Vector2 = M.get_viewport().get_visible_rect().size / 2.0
	T.stick = {"active": true, "id": 77, "ox": 64.0, "oy": V.y - 64.0, "dx": s.x * 0.9, "dy": s.y * 0.9, "t0": T.stick.get("t0", 0), "moved": 1.0}


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	side = M._arg("side")
	var W: Array = WHERE[side]
	var film: bool = M._arg("film") == "1"
	var lay := OS.get_environment("WS_LAYING")
	DirAccess.make_dir_recursive_absolute(dir)
	load("res://scripts/boss_cines/%s.gd" % W[1]).set(W[2], M._arg("off") != "1")
	h.unhurt = false
	M.loot.taught = true
	h.walked = 999.0
	M.way_depth = maxi(M.way_depth, 9)
	await M.go_to("town", "down")
	await M._wait(0.2)
	# (the Mist Wolf with his new fight arrives on his lake: he has no pictures for it alone, and there his fight moves the eye: snow/wolf_lake.gd)
	var ice: bool = side == "wolf" and load("res://scripts/snow/wolf_lake.gd").WOLF_ICE
	await M.go_to("wolf_lake" if ice else W[0], "down")
	await M._wait(0.4)
	print("ARRIVALS %s laying %s (asked %s)" % [side, load("res://scripts/new_floor.gd").pick, lay])
	var b = _of(W[1])
	var s = Arrival.of(b)
	if M._arg("off") == "1":
		_line(s == null and not b.waits or side == "keys" and s == null, "its switch off: nothing of it made (waits %s, shown %s)" % [b.waits, not b.has_meta("cine_unseen")])
		print("ARRIVALS %s: %d checks, %d wrong" % [side, n, bad])
		return
	_line(s != null, "it waits by him (%s at %s)" % [b.kind, b.world])
	if s == null:
		print("ARRIVALS %s: %d checks, %d wrong" % [side, n, bad])
		return
	# (a floor cleared: the others gone but his own pack, for the chieftain's film)
	var two: Array = s.them()
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not two.has(o) and (M._doors == null or o != M._doors._boss()) and not (M._arg("pack") == "1" and o.world.distance_to(b.world) < 12.0):
			M._monsters.list.erase(o)
			o.queue_free()
	var ways := _ways(b.world, 15.0, side)
	var way: Array = ways[int(M._arg("from")) % ways.size()] if M._arg("from") != "" else ways[0]
	h.world = way[1]
	h.face = (b.world - h.world).normalized()
	# (his pack as it stands on his far side: the way in is fought clear)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not two.has(o) and (M._doors == null or o != M._doors._boss()) and (o.world - b.world).dot(h.world - b.world) > 0.0:
			M._monsters.list.erase(o)
			o.queue_free()
	h.lean = Vector2.ZERO
	await M._wait(1.4)
	if film:
		_roll(dir)
		await M._wait(2.2)
	var life0: float = h.life
	print("ARRIVALS %s from %s, %.1f tiles off, of %d ways" % [side, h.world, way[0], ways.size()])
	print("ARRIVALS FRAME WALK %d" % Engine.get_frames_drawn())
	var boss_life: float = b.life
	b.hurt(50.0)
	# (the floor's own boss at his work before it: not every laying has a place for that)
	var at_work: bool = Cine._on != null and is_instance_valid(Cine._on) and Cine._on.waiting
	print("ARRIVALS the floor's own boss at his work before it: %s" % at_work)
	_line(b.life == boss_life, "waiting, nothing harms him")
	if not film:
		await _shot("%s/%s_00.png" % [dir, side])
	var secs := 0.0
	var began_at := -1.0
	while secs < 9.0 and not s.began:
		var w: Vector2 = b.world - h.world
		if w.length() < 1.6:
			break
		_stick(Iso.to_screen(w.x, w.y).normalized())
		await M.get_tree().process_frame
		secs += M.get_process_delta_time()
	_stick(Vector2.ZERO)
	_line(s.began, "it began, the hero %.1f tiles off, after %.1f s" % [h.world.distance_to(b.world), secs])
	if not s.began:
		await _shot("%s/%s_never.png" % [dir, side])
		print("ARRIVALS %s: %d checks, %d wrong" % [side, n, bad])
		return
	print("ARRIVALS FRAME BEGINS %d" % Engine.get_frames_drawn())
	var c = s.c
	var snaps: Array = SNAPS[side].duplicate()
	var held := true
	var over: Array = []
	var mem := 0
	var worst := 0.0
	var h_mark := INF
	while is_instance_valid(c) and not c._out:
		var tt: float = c.t
		if mem == 0 and tt > 1.0:
			for a in s.acts:
				for tx in s.acts[a]["tex"]:
					mem += tx.get_width() * tx.get_height() * 4
		if tt > 1.5:
			h_mark = h.world.distance_to(s.mark) if s.mark != Vector2.ZERO else 0.0
		held = held and h.scene_on
		if OS.get_environment("ARR_DBG") == "1":
			print("DBG t %.2f hero %s mark %s pace %.1f dir %s to %s act %s" % [tt, h.world, s.mark, h.scene_pace, h.auto_dir, Arrival.walk_to(c), h._act])
		if not h.untouched():
			over.append(tt)
		if not film and not snaps.is_empty() and tt >= float(snaps[0]):
			await _shot("%s/%s_%03d.png" % [dir, side, int(float(snaps.pop_front()) * 100)])
		else:
			await M.get_tree().process_frame
		worst = maxf(worst, M.get_process_delta_time())
	print("ARRIVALS FRAME ENDS %d" % Engine.get_frames_drawn())
	_line(held and over.is_empty(), "the hero held and safe all through it")
	_line(h.life == life0, "the hero's life as it was (%.0f)" % h.life)
	_line(h_mark < 0.6, "the hero at their mark (%.2f tiles off it)" % h_mark)
	await M.get_tree().process_frame
	await M.get_tree().process_frame
	if not film:
		await _shot("%s/%s_900.png" % [dir, side])
	_line(not is_instance_valid(s) and two.all(func(o): return not o.waits and o.visible and not o.has_meta("cine_unseen") and o.cine == null and o.state != "sleep"), "he is there himself and awake, the scene gone")
	_line((mem > 0 or ice) and mem < 25 * 1048576, "its pictures while it played: %.1f MB" % (mem / 1048576.0))
	var stood: Vector2 = b.world
	var acted := false
	h.unhurt = true
	for i in (165 if film else 90):
		await M.get_tree().process_frame
		if not is_instance_valid(b):
			break
		acted = acted or b.world.distance_to(stood) > 0.3 or not (str(b._list) in ["idle", "walk"])
	_line(acted, "he fights (%s, %.1f tiles on)" % [b._list, b.world.distance_to(stood)])
	_line(not h.scene_on and (ice or is_equal_approx(h._cam.zoom.x, 1.0)) and h.lean.length() < 0.5, "the hero and the camera free (zoom %.3f, lean %.2f)" % [h._cam.zoom.x, h.lean.length()])
	var own = M._doors._boss() if M._doors != null else null
	if at_work:
		_line(Cine._on != null and is_instance_valid(Cine._on) and Cine._on.m == own and Cine._on.waiting, "the floor's own boss still waits at his work (%s)" % own.kind)
	if not film:
		await _shot("%s/%s_950.png" % [dir, side])
		# AFTER A FALL it is not had again
		h.unhurt = false
		h._back()
		await M._wait(0.5)
		h.world = way[1]
		for i in 60:
			var w: Vector2 = b.world - h.world
			_stick(Iso.to_screen(w.x, w.y).normalized() if w.length() > 3.0 else Vector2.ZERO)
			await M.get_tree().process_frame
		_stick(Vector2.ZERO)
		_line(int(Arrival.had.get(W[1], 0)) == 1 and Arrival.of(b) == null, "fallen and come again: not had twice")
		if side == "keys":
			two[1].waits = false
			two[1].hurt(99999.0)
			await M._wait(0.3)
			_line(two[1].dead and is_equal_approx(two[0].h2.hurry, 1.35), "the Flame fallen, the Knife quickened as ever (%.2f)" % two[0].h2.hurry)
	print("ARRIVALS %s: %d checks, %d wrong" % [side, n, bad])
