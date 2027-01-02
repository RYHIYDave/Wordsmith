## ALL TWENTY FLOORS AND THE LAST HALL, LOOKED AT AS ONE GAME (`--only=allplaces --floor=1..20,21 --placesanew=all --shots=<dir> --phone=1266x585 --touch=1`;
## without --placesanew the same as they are today). `--laying=<name>`: another laying than LOOK's.
##   `--part=still`: three spots of the way, nobody about and no HUD: held against another build's, with the switch off dot for dot.
##   `--part=show`:  the floor's own spot at the phone's size, those who live there about him (docs' all_floors.png).
##   `--part=walk`:  every screen of the way, one line at the end: the most draw calls, what the place holds.
##   `--part=foot`:  the whole way on his own feet, nobody about, the doors open: how often he got no nearer ("stuck").
##   `--part=old`:   WHAT IS STILL OLD: the way gone along with the place itself, everybody and the HUD unseen: whatever is then left in the picture
##                   is not the place's own paint. A picture wherever there is any, and each thing told once: what draws it, where it was seen first.
##   `--part=film`:  three seconds and a half of him going on from that spot; with --write-movie (tools/places_all.sh).
##   `--part=inked`: him with his sheets as colours, then as places in a list (ink.gd): figure, shadow, glass and water the same, dot for dot.
extends "res://scripts/check_prison.gd"

const Iso := preload("res://scripts/iso.gd")
const Places := preload("res://scripts/places_anew.gd")
const InkArt := preload("res://scripts/ink.gd")
## Each floor's laying, and the spot that shows it best.
const LOOK := {
	1: ["floor1v4", Vector2(90.3, 74.8)], 2: ["floor2v3", Vector2(23.4, 72.5)], 3: ["floor3v4", Vector2(65.0, 83.4)], 4: ["floor4v4", Vector2(69.5, 107.5)],
	5: ["floor5v4", Vector2(92.4, 75.4)], 6: ["floor6v3_n2", Vector2(33.5, 92.6)], 7: ["floor7v3", Vector2(94.5, 163.5)], 8: ["floor8v3_n2", Vector2(176.5, 103.5)],
	9: ["floor9", Vector2(59.5, 116.5)], 10: ["floor10v3", Vector2(82.2, 166.8)], 11: ["floor11", Vector2(35.0, 59.5)], 12: ["floor12", Vector2(141.0, 55.2)],
	13: ["floor13", Vector2(77.6, 56.6)], 14: ["floor14", Vector2(45.5, 60.5)], 15: ["floor15", Vector2(60.7, 122.7)], 16: ["floor16", Vector2(37.6, 95.4)],
	17: ["floor17", Vector2(43.6, 50.5)], 18: ["floor18", Vector2(112.6, 38.9)], 19: ["floor19v2", Vector2(28.0, 65.0)], 20: ["floor20", Vector2(24.2, 87.6)],
	21: ["final", Vector2(12.0, 14.5)],
}


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	seed(4242)
	hero.unhurt = true
	hero.walked = 500.0
	M.loot.taught = true
	if M.quest610 != null:
		M.quest610.roll_taught = true
	M._touch.on = true
	NewFloor.on = true
	var f := int(M._arg("floor"))
	var lay: String = M._arg("laying") if M._arg("laying") != "" else LOOK[f][0]
	var tag := "new" if Places.ON.has(f) else "today"
	if f == Places.LAST:
		await M.go_to("final", "start")
	else:
		M.visit_keep = {"place": "floor%d" % f, "seed": 4242, "layout": lay}
		await M.go_to("floor%d" % f, "down")
	await M._wait(1.0)
	# (`--sight=1`: he sees what a player sees, no more: for the draw calls)
	if M.sight != null and M._arg("sight") != "1":
		M.sight.see_all()
	print("ALLPLACES floor %d, %s, %s: %s" % [f, M.look.place if M.look != null else lay, tag, M.prison_anew.get_script().resource_path.get_file() if M.prison_anew != null else "today's look"])
	var at: Vector2 = LOOK[f][1]
	if at == Vector2.INF or lay != LOOK[f][0]:
		at = _mid_way()
	if M._arg("at") != "":
		at = Vector2(float(M._arg("at").get_slice(",", 0)), float(M._arg("at").get_slice(",", 1)))
	match str(M._arg("part")):
		"still": await _stills(f, lay, tag)
		"walk": await _walk_all(f, lay, tag)
		"foot": await _on_foot(f, lay)
		"old": await _what_is_old(f, lay)
		"film": await _some_steps(f, at)
		"inked": await _inked(f, at)
		"look": await _looked(f, at)
		"fight": await _fought(f, at)
		_: await _show_it(f, at, tag)


func _boss_at() -> Vector2:
	var him: Array = _m._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)
	return him[0].world if not him.is_empty() else _m.map.start


func _road() -> Array:
	var way := _way(_m.map.start, _boss_at())
	return way if not way.is_empty() else _farthest(_m.map.start)


## (where he is carried over to the boss, floor 10's boat, floor 20's stair: the longest way his own feet can go from where he comes in)
func _farthest(from: Vector2) -> Array:
	var map = _m.map
	var a := int(from.y) * int(map.w) + int(from.x)
	var came := {a: a}
	var q := [a]
	var i := 0
	while i < q.size():
		var c: int = q[i]
		i += 1
		for d in [1, -1, map.w, -map.w]:
			var n: int = c + d
			if n >= 0 and n < map.walk.size() and not came.has(n) and map.walkable(n % int(map.w), n / int(map.w)):
				came[n] = c
				q.append(n)
	var out: Array = []
	var c: int = q[-1]
	while c != a:
		out.push_front(Vector2(c % int(map.w) + 0.5, c / int(map.w) + 0.5))
		c = came[c]
	return out if not out.is_empty() else [_h.world]


func _mid_way() -> Vector2:
	var way := _road()
	return way[way.size() * 2 / 5]


## Whoever lives here gone, their pictures with them.
func _nobody() -> void:
	_m._monsters.process_mode = Node.PROCESS_MODE_DISABLED
	for m in _m._monsters.list.duplicate():
		if is_instance_valid(m):
			m.queue_free()
	_m._monsters.list.clear()


## Whoever would come at him from near sent off, the rest asleep: the place is looked at, not a fight.
func _send_off(wide: float) -> void:
	var L: Array = _m._monsters.list
	for m in L.duplicate():
		if is_instance_valid(m) and not m.boss:
			if m.world.distance_to(_h.world) < wide:
				L.erase(m)
				m.queue_free()
			else:
				m.state = "sleep"


## ONE PLACE AS A PLAYER SEES IT, BARE (`--part=look --at=x,y --walk=dx,dy --who=<kind>:dx,dy[:fx,fy];... --name=<file>`): he walks up to `at` that way, and of those who live on
## this floor the ones that are named stand about him (tiles off `at`), on their feet and coming at him; no buttons, no map, no names, no bars. The rest are far off.
func _looked(f: int, at: Vector2) -> void:
	var said := func(q: String) -> Vector2: return Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
	var way: Vector2 = said.call(_m._arg("walk")).normalized() if _m._arg("walk") != "" else Vector2(1, 0)
	var name: String = _m._arg("name") if _m._arg("name") != "" else "look_%02d" % f
	_h.world = at - way * 2.6
	_h.face = way
	_h._place()
	var shown: Array = []
	for w in _m._arg("who").split(";", false):
		for m in _m._monsters.list:
			if is_instance_valid(m) and m.kind == w.get_slice(":", 0) and not shown.has(m) and not m.boss and not bool(m.get("elite")) and not bool(m.get("champion")):
				shown.append(m)
				m.set_meta("spot", at + said.call(w.get_slice(":", 1)))
				break
	for m in _m._monsters.list.duplicate():
		if is_instance_valid(m) and not shown.has(m) and not m.boss:
			_m._monsters.list.erase(m)
			m.queue_free()
	for m in shown:
		m.world = m.get_meta("spot")
		m.face = (at - m.world).normalized()
		m.state = "idle"
		m._place()
		m.art.fetch()
		m.process_mode = Node.PROCESS_MODE_DISABLED
	for i in 100:
		_calm()
		await _m.get_tree().process_frame
	var t := 0.0
	while t < 4.0 and _h.world.distance_to(at) > 0.12 and (_h.world - at).dot(way) < 0.0:
		_go(_screen(way))
		# (whoever breaks out of the heaps meanwhile is none of those that were named)
		for m in _m._monsters.list.duplicate():
			if is_instance_valid(m) and not shown.has(m) and not m.boss:
				_m._monsters.list.erase(m)
				m.queue_free()
		# (what is heavy sets off first, so that it is on its feet by then)
		for m in shown:
			if m.process_mode == Node.PROCESS_MODE_DISABLED and _h.world.distance_to(at) < (2.6 if m.kind in ["qgolem", "brute"] else 0.9):
				m.process_mode = Node.PROCESS_MODE_INHERIT
				m.state = "chase"
		_bare()
		await _m.get_tree().process_frame
		t += _m.get_process_delta_time()
	_bare()
	await _keep(name)
	print("ALLPLACES LOOK %s: he at %s, %s; draw calls %d" % [name, _h.world, shown.map(func(m): return "%s %s" % [m.kind, m.world]), int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))])
	_go(Vector2.ZERO)


## No card of the game's own over the picture, and no word that waits for a place (the INVENTORY button is pink while one does).
## A FIGHT OF THIRTY ON THE PLACE (`--part=fight --at=x,y --kinds=rubbling:18,qgolem:5,carter:7 --name=<file> [--hud=1]`): they stand round him, come at him and are struck; three stills, and how far
## the middle lightness of each body is from the ground's round its feet.
func _fought(f: int, at: Vector2) -> void:
	var name: String = _m._arg("name") if _m._arg("name") != "" else "fight_%02d" % f
	_m.loot.level = 12
	_m.loot.derive()
	_h.loadout.set_level(12, false)
	_h.unhurt = true
	_h.world = at
	_h._place()
	var mgr = _m._monsters
	for m in mgr.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			mgr.take_off(m)
	var n := 0
	var turn := 0
	for w in _m._arg("kinds").split(",", false):
		for k in int(w.get_slice(":", 1)):
			for tries in 60:
				turn += 1
				var p: Vector2 = at + Vector2.from_angle(turn * 2.39996) * (1.7 + 0.72 * sqrt(float(turn)))
				if mgr.clear(p.x, p.y, 0.45) and mgr.horde != null:
					var m = mgr.horde.one(w.get_slice(":", 0), p, {})
					if m != null:
						m.life = 1e6
						m.max_life = 1e6
						n += 1
						break
	for i in 30:
		_calm()
		await _m.get_tree().process_frame
	for k in 4:
		_h.auto_attack = true
		await _m._wait(0.55)
		_calm()
		if _m._arg("hud") != "1":
			_bare()
		await _m.get_tree().process_frame
		await _keep("%s_%d" % [name, k])
	_h.auto_attack = false
	print("ALLPLACES FIGHT %s: %d round him at %s; draw calls %d" % [name, n, _h.world, int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))])


func _calm() -> void:
	_quiet()
	if _m._hud != null:
		for k in ["quest_card", "quest", "toast"]:
			if _m._hud.get(k) is Dictionary:
				_m._hud.set(k, {})
		_m._hud.queue_redraw()


func _bare() -> void:
	for n in _m.get_tree().root.find_children("*", "CanvasLayer", true, false):
		n.visible = false


func _stills(f: int, lay: String, tag: String) -> void:
	var way := _road()
	_nobody()
	_bare()
	for k in 3:
		_h.world = way[(way.size() - 1) * k * 2 / 5]
		_h.face = Vector2(1, 0)
		_h._place()
		await _m._wait(1.5)
		_bare()
		await _keep("still_%02d_%d_%s" % [f, k, tag])
	print("ALLPLACES STILL DONE floor %d %s %s" % [f, lay, tag])


func _show_it(f: int, at: Vector2, tag: String) -> void:
	_h.world = _m._free_near(at)
	_h.face = Vector2(1, 0)
	_h._place()
	_send_off(9.0)
	await _m._wait(2.5)
	for i in 8:
		_calm()
		await _m.get_tree().process_frame
	_calm()
	await _keep("show_%02d_%s%s" % [f, tag, ("_" + _m._arg("at").replace(",", "_")) if _m._arg("at") != "" else ""])
	print("ALLPLACES SHOW DONE floor %d %s; %s" % [f, tag, _m.prison_anew.held() if _m.prison_anew != null else ""])


func _walk_all(f: int, lay: String, tag: String) -> void:
	for d in _m.map.doors:
		for t in d["way"]:
			_m.map.walk[int(t)] = 1
	var way := _road()
	_bare()
	var k := 0
	var most := 0
	var where := Vector2.ZERO
	for i in range(0, way.size(), 12):
		_h.world = way[i]
		_h._place()
		for m in _m._monsters.list:
			if is_instance_valid(m) and not m.boss:
				m.state = "sleep"
		await _m._wait(0.4)
		if k % 3 == 0:
			await _keep("walk_%02d_%s_%s_%02d" % [f, lay, tag, k])
		else:
			await RenderingServer.frame_post_draw
		var n := int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
		if n > most:
			most = n
			where = way[i]
		k += 1
	print("ALLPLACES WALK floor %d %s %s: %d tiles, %d screens; most draw calls %d, at %s; %s" % [f, lay, tag, way.size(), k, most, where, _m.prison_anew.held() if _m.prison_anew != null else ""])


func _on_foot(f: int, lay: String) -> void:
	_nobody()
	for d in _m.map.doors:
		for t in d["way"]:
			_m.map.walk[int(t)] = 1
	var way := _road()
	_h.world = way[0]
	_h._place()
	await _for(0.5)
	var stuck := 0
	var i := 4
	while i < way.size():
		await _to(way[i], false, 4.0)
		# (he looks two tiles ahead, straight into a well that stands there: then tile by tile round it, as anybody would)
		if _h.world.distance_to(way[i]) > 1.6:
			for w in _way(_h.world, way[i]):
				await _to(w, false, 1.0)
		if _h.world.distance_to(way[i]) > 1.6:
			stuck += 1
			print("ALLPLACES STUCK %s at %s, wanted %s" % [lay, _h.world, way[i]])
			_h.world = way[i]
			_h._place()
		i = way.size() if i == way.size() - 1 else mini(i + 4, way.size() - 1)
	print("ALLPLACES FOOT floor %d %s: %d tiles on foot, stuck %d times" % [f, lay, way.size(), stuck])


## (his own feet, a fight if one comes: what a floor looks like as one goes through it)
func _some_steps(f: int, at: Vector2) -> void:
	_h.world = _m._free_near(at)
	_h._place()
	_send_off(8.0)
	_still = true
	await _for(1.4)
	_quiet()
	var way := _way(_h.world, _boss_at())
	# (the last hall shows how it answers his words)
	if f == Places.LAST and _m.prison_anew != null:
		_m.prison_anew.answer("flame", 1.0, _h.world)
		_m.prison_anew.answer("frost", 1.0, _h.world + Vector2(-6, 2))
	_mark("f%02d" % f)
	if way.size() < 3:
		way = _farthest(_h.world)
	var t0 := Engine.get_frames_drawn()
	await _to(way[mini(14, way.size() - 1)], false, 3.5)
	while Engine.get_frames_drawn() - t0 < 106:
		await _frame()
	_mark("end")
	print("ALLPLACES FILM DONE floor %d" % f)


# --- a hero whose sheets are places in a list (ink.gd) ---

## (one sheet made so here: a byte a dot, two where it has over 256 colours; nothing is place 0)
func _ink_of(tex: Texture2D) -> Texture2D:
	var img: Image = tex.get_image()
	if img.is_compressed():
		img.decompress()
	img.convert(Image.FORMAT_RGBA8)
	var from := img.get_data().to_int32_array()
	var places := {}
	var cols := PackedInt32Array([0])
	var two := PackedByteArray()
	two.resize(from.size() * 2)
	for i in from.size():
		var c := from[i]
		if (c >> 24) & 255 == 0:
			continue
		if not places.has(c):
			places[c] = cols.size()
			cols.append(c)
		var n: int = places[c]
		two[i * 2] = n % 256
		two[i * 2 + 1] = n / 256
	var out := ImageTexture.create_from_image(Image.create_from_data(img.get_width(), img.get_height(), false, Image.FORMAT_LA8, two))
	var b := cols.to_byte_array()
	return InkArt.told(out, InkArt.Loader.list_of(b.hex_encode().md5_text(), b))


## THE HERO, HIS SHADOW, HIS PICTURE IN A GLASS OR IN WATER, the same whether his sheets are colours or places in a list. The clock stands still; two
## pictures, and how many dots of them are apart. On floor 3 he stands on a grate, on 18 before a glass.
func _inked(f: int, at: Vector2) -> void:
	var A = _m.prison_anew
	_nobody()
	if A.get("_grates") is Array and not A._grates.is_empty():
		at = (A._grates[0][0] as Rect2).get_center()
	elif A.get("_mir") is Array:
		for m in A._mir:
			var q: Array = m["q"]
			var w := Vector2(float(q[2]) - 1.5, float(q[1]) + 1.5) if int(q[0]) == 0 else Vector2(float(q[1]) + 1.5, float(q[2]) - 1.5)
			if int(q[7]) == 0 and _m.map.walkable(floori(w.x), floori(w.y)):
				at = w
				break
	elif A.get("_on_him") != null:
		# (floor 14: in the light that comes through the water)
		for w in _road():
			if A._light_at(w) > 0.9 and w.distance_to(A.hero.world) > 3.0:
				at = w
				break
	_h.world = at
	_h.face = Vector2(1, 0)
	_h._place()
	await _m._wait(2.0)
	_bare()
	Engine.time_scale = 0.0
	for i in 4:
		await _m.get_tree().process_frame
	await _keep("inked_%02d_colours" % f)
	var art = _h.art
	for i in art.sheets.size():
		art.sheets[i] = _ink_of(art.sheets[i])
	art._cache.clear()
	_h._show()
	InkArt.dress(_h._sprite, _h._sprite.texture)
	for i in 4:
		await _m.get_tree().process_frame
	await _keep("inked_%02d_places" % f)
	Engine.time_scale = 1.0
	print("ALLPLACES INKED floor %d at %s: his sheet %s, his shadow's sort %s%s" % [f, at, "places in a list" if InkArt.listed(_h._sprite.texture) else "COLOURS STILL", A._cast_mat(_h._sprite, false).get_shader_parameter("sort"), "" if A.get("_on_him") == null else "; the water's light on him %s" % A._on_him.visible])


# --- what is still old ---

## Whose a thing is: the nearest script above it, and its own.
func _whose(n: Node) -> String:
	var out := ""
	var q := n
	while q != null and q != _m:
		var c = q.get_script()
		if c != null and c.resource_path != "":
			return out + c.resource_path.trim_prefix("res://scripts/")
		if out == "":
			out = q.name.rstrip("0123456789@") + " < " if not str(q.name).begins_with("@") else q.get_class() + " < "
		q = q.get_parent()
	return out + "main.gd"


func _what_is_old(f: int, lay: String) -> void:
	for d in _m.map.doors:
		for t in d["way"]:
			_m.map.walk[int(t)] = 1
	var A = _m.prison_anew
	var way := _road()
	var known := {}
	var k := 0
	# (nobody: what lives here is no part of the place)
	_nobody()
	_h.world = way[0]
	_h._place()
	await _m._wait(1.0)
	for i in range(0, way.size(), 10):
		_h.world = way[i]
		_h._place()
		await _m._wait(0.3)
		_bare()
		await _keep("old_%02d_%s_%02d_all" % [f, lay, k])
		# (one picture without the place: all it has made is on a layer nobody looks at)
		var was: int = A._flat.visibility_layer
		A.on_layer(0)
		_h.visible = false
		var eye := Rect2(Iso.to_screen(_h.world.x, _h.world.y) - Vector2(640, 300), Vector2(1280, 600))
		for n in _m.find_children("*", "CanvasItem", true, false):
			if not n.is_visible_in_tree() or n.visibility_layer == 0 or n == _h or n is Control or _within(n, _h) or n.modulate.a < 0.05:
				continue
			var at: Vector2 = n.get_global_transform().origin
			var seen: bool = n is Sprite2D and n.texture != null and n.get_global_transform() * n.get_rect() != Rect2() and (n.get_global_transform() * n.get_rect()).intersects(eye)
			if not seen:
				continue
			var who := _whose(n)
			if not known.has(who):
				known[who] = [k, at, 0, str(n.texture.resource_path).get_file()]
			known[who][2] += 1
		await _keep("old_%02d_%s_%02d_left" % [f, lay, k])
		A.on_layer(was)
		_h.visible = true
		k += 1
	for who in known:
		print("OLD floor %d %s | %s | first on screen %02d at %s, %d times | %s" % [f, lay, who, known[who][0], Iso.to_world(known[who][1]).round(), known[who][2], known[who][3]])
	# (what falls on the floor: gold of three sizes, the red orb)
	var at: Vector2 = _m._free_near(LOOK[f][1] if lay == LOOK[f][0] else way[way.size() / 3])
	_h.world = at
	_h._place()
	await _m._wait(0.6)
	for q in [[Vector2(2.2, -1.0), 3], [Vector2(2.6, 0.4), 15], [Vector2(2.0, 1.8), 60]]:
		_m.loot.spill_gold(at + q[0], q[1])
	_m.loot._orb(at + Vector2(0.4, 2.8))
	await _m._wait(0.5)
	_bare()
	await _keep("old_%02d_%s_drops" % [f, lay])
	# (within its strongholds)
	var H = _m.get("holds")
	if H != null:
		for n in mini(1, H.st.size()):
			await H.through(n, true)
			await _m._wait(1.0)
			_bare()
			await _keep("old_%02d_%s_hold%d" % [f, lay, n])
	print("ALLPLACES OLD DONE floor %d %s: %d screens" % [f, lay, k])


func _within(n: Node, of: Node) -> bool:
	return of.is_ancestor_of(n)


## (no card in the film; and those who sleep sleep on: the place is what is filmed)
var _still := false


func _frame() -> float:
	if _still:
		for m in _m._monsters.list:
			if is_instance_valid(m) and not m.boss:
				m.state = "sleep"
	if _on:
		_calm()
	return await super()
