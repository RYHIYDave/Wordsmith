## THE LAST MOORING'S FOUR, their checks and pictures (`--only=shorefolk --chainedshore=1 --shots=<dir> --phone=1266x585 --touch=1`), on the Chained One's shore with him away. `--what=`
##   `strip`  one of a kind against him, a cut of the screen every `--each=4` frames (`--kind=shore_eel --long=3 --turn=0.8`: from which side it comes, radians; `--hurt=1.2,2.0` struck then; `--dies=2.5`)
##   `rules`  each kind alone against him: what it does, in numbers (`--kind=` only those)
##   `keys`   key poses, front and back, beside the hero and the Stoker
##   `film`   the two first rooms of the way, all six kinds (tools/shore_film.sh's way of keeping it)
extends "res://scripts/shore/check_shore.gd"

const Folk := preload("res://scripts/shorefolk/folk.gd")
const Figure := preload("res://scripts/baked_figure.gd")
const FOUR := ["shore_eel", "shore_gull", "shore_figurehead", "shore_hulkback"]
## (the two the game has already: where a floor of theirs is laid)
const OLD := {"rat": "floor12", "drowned": "floor10v3"}
## (what a floor of level 3 lays them as strong as: life, blows)
const MEASURE := {"life": 1.0, "dmg": 1.0}
var S
var _wrong := 0


func _is(ok: bool, what: String) -> void:
	if not ok:
		_wrong += 1
	print("SHOREFOLK %s %s" % ["OK" if ok else "WRONG", what])


func _shots() -> void:
	S = M._monsters
	_taught()
	M.loot.taught = true
	h.walked = 9999.0
	if M._arg("what") in ["strip", "keys", "line", "film", "see", "moves", "map", "walk"]:
		_bare()
	boss.visible = false
	boss.h2.fx.visible = false
	boss.h2.fx.set_process(false)
	S.take_off(boss)
	_know()
	h.world = Vector2(40.5, 41.5)
	if M._arg("spot") != "":
		var q: PackedStringArray = M._arg("spot").split(",")
		h.world = Vector2(float(q[0]), float(q[1]))
	h._place()
	await M._wait(1.0)
	match M._arg("what"):
		"strip": await _strip_of()
		"keys": await _four_stills()
		"line": await _line_up()
		"see": await _see()
		"moves": await _way_moves()
		"map": await _map()
		"film": await _film()
		"walk": await _walk_film()
		_: await _rules()
	print("SHOREFOLK pictures waited for: %d times, the longest %.1f ms" % [Figure.at_once, Figure.at_once_ms])
	print("SHOREFOLK memory: %.1f MB of pictures, %.1f MB beside" % [Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0, Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0])
	print("SHOREFOLK DONE%s" % ("" if _wrong == 0 else ": %d WRONG" % _wrong))


## THE FLOOR IS TOLD OF THE SIX, as strong as its own level lays them.
func _know() -> void:
	var some: Dictionary = {}
	var m3: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor3v4/monsters.json"))
	for one in m3["monsters"]:
		if one["kind"] == "skeleton" and not one["elite"] and not one["champion"] and not one["boss"] and (one["words"] as Array).is_empty():
			some = one
			break
	var d0: Dictionary = m3["defs"]["skeleton"]
	S._measure = {"life": float(some["maxLife"]) / float(d0["life"]), "dmg": float(some["dmgMin"]) / float(d0["dmgMin"])}
	for k in OLD:
		var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/%s/monsters.json" % OLD[k]))
		S._defs[k] = data["defs"][k]
	for k in FOUR:
		S._defs[k] = Folk.def_of(k)
	S._plain["skeleton"] = some
	S._defs["skeleton"] = d0
	S.file_plain = S._plain
	for k in FOUR + OLD.keys():
		var one: Dictionary = some.duplicate(true)
		one["carries"] = []
		one["kind"] = k
		one["figure"] = k
		one["a1"] = {"under": 0} if k == "drowned" else null
		one["name"] = S._defs[k]["name"]
		one["maxLife"] = maxf(1.0, roundf(float(S._defs[k]["life"]) * float(S._measure["life"])))
		one["life"] = one["maxLife"]
		one["dmgMin"] = float(S._defs[k]["dmgMin"]) * float(S._measure["dmg"])
		one["dmgMax"] = float(S._defs[k]["dmgMax"]) * float(S._measure["dmg"])
		one["speed"] = float(S._defs[k]["speed"])
		one["r"] = float(S._defs[k]["radius"])
		S._plain[k] = one
	print("SHOREFOLK measure %s; %s" % [S._measure, FOUR.map(func(k): return [k, S._plain[k]["maxLife"], S._plain[k]["dmgMin"], S._plain[k]["dmgMax"]])])


func _put(kind: String, at: Vector2, face := Vector2.ZERO, a := {}):
	return S.call_up(kind, at, 700, face if face != Vector2.ZERO else h.world - at, a)


## A cut of the screen round a place of the floor.
func _cut(at: Vector2, half: Vector2i, up := 30.0) -> Image:
	await RenderingServer.frame_post_draw
	var im: Image = M.get_viewport().get_texture().get_image()
	var p: Vector2 = M.get_viewport().get_canvas_transform() * (Iso.to_screen(at.x, at.y) - Vector2(0, up))
	var r := Rect2i(Vector2i(p) - half, half * 2).intersection(Rect2i(0, 0, im.get_width(), im.get_height()))
	var out := Image.create(half.x * 2, half.y * 2, false, im.get_format())
	out.blit_rect(im, r, r.position - (Vector2i(p) - half))
	return out


func _strip_of() -> void:
	h.unhurt = M._arg("harm") == ""
	var kind: String = M._arg("kind")
	var long := float(M._arg("long")) if M._arg("long") != "" else 3.0
	var each := int(M._arg("each")) if M._arg("each") != "" else 4
	var turn := float(M._arg("turn")) if M._arg("turn") != "" else 0.8
	var far := float(M._arg("far")) if M._arg("far") != "" else 3.0
	var hurts: Array = Array(M._arg("hurt").split(",", false)).map(func(q): return float(q))
	var dies := float(M._arg("dies")) if M._arg("dies") != "" else 1e9
	var wait := float(M._arg("skip")) if M._arg("skip") != "" else 0.0
	var walks: String = M._arg("walks")
	var half := Vector2i(int(M._arg("w")) if M._arg("w") != "" else 150, int(M._arg("h")) if M._arg("h") != "" else 110)
	var m = _put(kind, h.world + Vector2.from_angle(turn) * far)
	if m == null:
		print("SHOREFOLK WRONG: none called up")
		return
	if M._arg("up") == "1":
		m.h2.stand_up(m)
	m.max_life = 1e6
	m.life = 1e6
	var pics: Array = []
	var t := 0.0
	var n := 0
	var said := ""
	while t < wait + long:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		n += 1
		# (drawn only for the frames that are kept, which goes many times quicker; it needs --fixed-fps)
		RenderingServer.render_loop_enabled = M._arg("all") == "1" or t >= wait - 0.1 and n % each in [each - 2, each - 1, 0]
		if walks != "":
			guide._stick([Vector2.RIGHT, Vector2.LEFT][int(t / 1.6) % 2] if walks == "1" else Vector2.ZERO)
		if not is_instance_valid(m):
			break
		if not hurts.is_empty() and t > float(hurts[0]):
			hurts.pop_front()
			m.hurt(10.0)
		if M._arg("life") != "" and t > 0.5 and m.life > m.max_life * float(M._arg("life")):
			m.life = m.max_life * float(M._arg("life"))
		if t > dies and not m.dead:
			dies = 1e9
			m.life = 1.0
			m.hurt(1e6)
		var now := "%s %s %s" % [m.state, m.h2.act["i"] if m.h2.act != null else "", m.h2.a1.get("how", "")]
		if now != said:
			said = now
			print("SHOREFOLK %.2f s: %s, %.1f off him, facing %.2f" % [t, now, m.world.distance_to(h.world), m.face.angle()])
		if t >= wait and n % each == 0:
			pics.append(await _cut(m.world if M._arg("on") != "him" else h.world, half, 24.0))
	RenderingServer.render_loop_enabled = true
	var cols := mini(8, int(1900.0 / (half.x * 2)))
	var rows := ceili(pics.size() / float(cols))
	if pics.is_empty():
		return
	var sheet := Image.create(cols * half.x * 2, rows * half.y * 2, false, pics[0].get_format())
	for i in pics.size():
		sheet.blit_rect(pics[i], Rect2i(Vector2i.ZERO, half * 2), Vector2i(i % cols * half.x * 2, i / cols * half.y * 2))
	sheet.save_png("%s/strip.png" % dir)


func _rules() -> void:
	var of: Array = Array(M._arg("kind").split(",", false)) if M._arg("kind") != "" else FOUR
	# (nothing of this is looked at: not drawn, it goes many times quicker; it needs --fixed-fps)
	RenderingServer.render_loop_enabled = false
	for kind in of:
		var all: Array = []
		var many: int = {"shore_eel": 5, "shore_gull": 5, "shore_figurehead": 2, "shore_hulkback": 1}.get(kind, 5)
		h.world = Vector2(40.5, 41.5)
		h._place()
		for i in many:
			var m = _put(kind, M._free_near(h.world + Vector2.from_angle(TAU * i / many + 0.4) * 5.0))
			if m != null:
				all.append(m)
				if kind == "shore_hulkback":
					m.h2.stand_up(m)
		var acts := {}
		var began := {}
		var hits := 0
		var lost := 0.0
		var t := 0.0
		var most := 0
		var open := 0.0
		var open_n := 0
		h.max_life = 1e7
		h.life = 1e7
		h.barrier = 0.0
		h.max_barrier = 0.0
		var had: float = h.life
		h.unhurt = false
		while t < 14.0:
			await M.get_tree().process_frame
			var dt: float = M.get_process_delta_time()
			t += dt
			if h.max_life >= 1e7 and h.life < had - 0.5:
				hits += 1
				lost += had - h.life
			h.max_life = 1e7
			h.life = 1e7
			had = 1e7
			# (he walks to and fro the first half, and stands the second)
			guide._stick([Vector2.RIGHT, Vector2.DOWN, Vector2.LEFT, Vector2.UP][int(t / 1.1) % 4] if t < 7.0 else Vector2.ZERO)
			var now := 0
			for m in all:
				if not is_instance_valid(m) or m.dead:
					continue
				open_n += 1
				open += 1.0 if m.h2.reachable(m) else 0.0
				if m.state == "act" and m.h2.act != null:
					now += 1
					var id: String = "%d %s" % [m.get_instance_id(), m.h2.acts()[int(m.h2.act["i"])]["id"]]
					if not acts.has(m.get_instance_id()):
						acts[m.get_instance_id()] = id
						var a: String = m.h2.acts()[int(m.h2.act["i"])]["id"]
						began[a] = int(began.get(a, 0)) + 1
				else:
					acts.erase(m.get_instance_id())
			most = maxi(most, now)
		guide._stick(Vector2.ZERO)
		_is(all.size() == many and not began.is_empty(), "%s: %d of them, in 14 s %s; %d blows landed, %.0f life; %d at it at once at most; within his reach %.0f%% of the time" % [kind, all.size(), str(began), hits, lost, most, 100.0 * open / maxf(1, open_n)])
		for m in all:
			if is_instance_valid(m) and not m.dead:
				m.life = 1.0
				if kind == "shore_eel":
					m.h2.a1["up"] = 1.0
					m.h2.act = null
					m.state = "chase"
				m.h2.a1["how"] = "up" if kind == "shore_hulkback" else m.h2.a1.get("how", "")
				m.hurt(1e6)
		await M._wait(0.3)
		_is(all.all(func(m): return not is_instance_valid(m) or m.dead), "%s: all fall" % kind)
		await M._wait(6.0)
		_is(true, "%s: %d still lie after 6 s" % [kind, all.filter(func(m): return is_instance_valid(m) and m.visible).size()])
		for m in all:
			if is_instance_valid(m):
				S.take_off(m)


## (a small picture every so many frames while something goes on, one sheet a thing)
func _reel(name: String, secs: float, each: int, each_frame := Callable()) -> void:
	_pics.clear()
	var t := 0.0
	var n := 0
	while t < secs:
		if each_frame.is_valid():
			each_frame.call(t)
		RenderingServer.render_loop_enabled = n % each in [each - 2, each - 1, 0]
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		n += 1
		if n % each == 0:
			await RenderingServer.frame_post_draw
			var im: Image = M.get_viewport().get_texture().get_image()
			if M._arg("whole") == "1":
				im.save_png(dir + "/%s_%02d.png" % [name, _pics.size()])
			if M._arg("near") == "1":
				im = im.get_region(Rect2i(im.get_width() / 4, im.get_height() / 4 - 20, im.get_width() / 2, im.get_height() / 2))
			else:
				im.resize(im.get_width() / 2, im.get_height() / 2, Image.INTERPOLATE_BILINEAR)
			_pics.append(im)
	RenderingServer.render_loop_enabled = true
	var w: int = _pics[0].get_width()
	var g: int = _pics[0].get_height()
	var sheet := Image.create(w * 4, g * ceili(_pics.size() / 4.0), false, _pics[0].get_format())
	for i in _pics.size():
		sheet.blit_rect(_pics[i], Rect2i(0, 0, w, g), Vector2i(i % 4 * w, i / 4 * g))
	sheet.save_png("%s/%s.png" % [dir, name])


## WHAT MOVES ALONG THE WAY, each set going as he would (`--of=boat,tide,...` only those)
func _way_moves() -> void:
	var gated: bool = M._arg("of").contains("gate")
	for m in S.list.duplicate():
		if is_instance_valid(m) and not (gated and m.boss):
			S.take_off(m)
	h.unhurt = true
	var W = M.prison_anew.way
	_is(W != null, "the way is alive")
	var of: Array = Array(M._arg("of").split(",", false))
	var at := func(p: Vector2, f := Vector2(0, -1)) -> void:
		h.world = p
		h._place()
		h._turn(f)
	var go := func(name: String) -> bool: return of.is_empty() or of.has(name)
	var prop := func(i: int) -> Dictionary: return W._prop(i)
	if go.call("card"):
		# (dealt as a card, ship_shore.gd `called`: the shore where its card is on, the prison where another card of floor 3 is)
		var C := preload("res://scripts/shore/ship_shore.gd")
		C.called(true, "")
		_is(not C.on() and M._files_today("floor3") != "mooring", "another card of floor 3: the prison (%s)" % M._files_today("floor3"))
		C.called(true, "mooring")
		_is(C.on() and M._files_today("floor3") == "mooring", "its own card: the whole way (%s)" % M._files_today("floor3"))
		C.called(false, "")
		_is(C.on() and C.asked == "", "nobody deals: the switch alone says")
	if go.call("chain"):
		at.call(Vector2(41.0, 116.0))
		await _reel("chain", 2.4, 6)
		_is(W._met, "the chain has jerked once")
	if go.call("boat"):
		at.call(Vector2(46.2, 120.6), Vector2(0.7, -0.6))
		await M._wait(0.4)
		await _reel("boat", 3.2, 8, func(t: float) -> void: h.auto_attack = t < 0.8)
		_is(int(prop.call(10)["state"]) == 1 and int(prop.call(0)["state"]) >= 0, "the boat is over (%s), its chest %s" % [prop.call(10)["state"], prop.call(0)["state"]])
		at.call(Vector2(47.6, 119.2))
		await M._wait(0.6)
		_is(int(prop.call(0)["state"]) == 1, "the chest under it opens")
	if go.call("tide"):
		at.call(Vector2(30.6, 92.2), Vector2(-1, 0))
		await M._wait(0.4)
		await _reel("tide", 14.0, 26, func(t: float) -> void: guide._stick(Iso.to_screen(-1.0, 0.0).normalized() if t < 2.6 else Iso.to_screen(1.0, 0.0).normalized() if h.world.x < 30.0 else Vector2.ZERO))
		guide._stick(Vector2.ZERO)
		_is(int(prop.call(1)["state"]) == 1, "he waded out and opened it; he is back at %s" % h.world)
	if go.call("roll"):
		at.call(Vector2(62.4, 82.4), Vector2(1, 0))
		_put("drowned", Vector2(57.6, 79.5))
		_put("drowned", Vector2(67.2, 80.0))
		W._roll["next"] = 0.8
		await _reel("roll", 5.0, 9)
		_is(not W._roll["hit"].is_empty(), "casks crossed in %s, struck %d" % [W._roll["lanes"], W._roll["hit"].size()])
	if go.call("boards"):
		for m in S.list.duplicate():
			S.take_off(m)
		at.call(Vector2(73.6, 80.7), Vector2(0, -1))
		await M._wait(0.4)
		await _reel("boards", 2.4, 8, func(t: float) -> void:
			h._turn(Vector2(0, -1))
			h.auto_attack = t < 0.8
			if t > 1.2:
				guide._stick(Iso.to_screen(0.45, -1.0).normalized()))
		guide._stick(Vector2.ZERO)
		_is(int(prop.call(11)["state"]) == 1 and int(prop.call(2)["state"]) == 1, "the boards broken, the captain's chest opened: he stands at %s" % h.world)
	if go.call("capstan"):
		at.call(Vector2(71.2, 82.6), Vector2(-0.4, 0.8))
		await _reel("capstan", 4.0, 10)
		_is(float(M.map.doors[1]["open"]) > 0.9, "her stern door is up (%.2f)" % float(M.map.doors[1]["open"]))
	if go.call("row"):
		for k in [1, 3, 4]:
			_put("shore_figurehead", Vector2(67.4, 38.4 + k * 2.2), Vector2(1, 0), {"row": k})
		at.call(Vector2(74.0, 38.0), Vector2(1, 0.2))
		await _reel("row", 7.0, 13, func(t: float) -> void: guide._stick(Iso.to_screen(0.0, 1.0).normalized() if t < 2.4 else Iso.to_screen(-1.0, 0.1).normalized() if t < 4.4 else Vector2.ZERO))
		guide._stick(Vector2.ZERO)
	if go.call("gate"):
		at.call(Vector2(45.6, 32.4), Vector2(1, 0))
		# (it shuts by itself as he is inside with him who waits there alive)
		await _reel("gate", 2.6, 8)
		var dd: Dictionary = M.map.doors[0]
		print("SHOREFOLK gate: boss %s, inside %s, room %s, want %s open %s late %s" % [M._doors._boss(), M._doors._well_inside(dd, h.world), M.map.room(int(dd["room"])), dd["want"], dd["open"], dd.get("late")])
		for m in S.list.duplicate():
			if is_instance_valid(m):
				S.take_off(m)
		await _reel("gate_slack", 2.0, 8)


## (the last word of every frame: no shadow of him who is not there, nothing seen through)
class NoOne extends Node:
	var of
	func _process(_dt: float) -> void:
		var P = of.M.prison_anew
		for s in P._shades.get(of.h.get_instance_id(), []):
			s.visible = false
		var shut: Array = []
		for i in 6:
			shut.append(Vector4(1, 1, 0, 1))
		P._stand_mat.set_shader_parameter("wide", shut)


## (the whole of it, a piece at a time, everybody asleep where he is laid: map_<x>_<y>.png, named by the dot each piece's middle stands at)
func _map() -> void:
	h.unhurt = true
	h.visible = false
	# (who is seen lying or standing there; the eels are under the sand, the gulls in the air)
	for one in JSON.parse_string(FileAccess.get_file_as_string("res://assets/mooring/monsters.json"))["monsters"]:
		if str(one["kind"]) in ["shore_figurehead", "shore_hulkback", "drowned"]:
			_put(str(one["kind"]), Vector2(float(one["x"]), float(one["y"])), Vector2(float(one["fx"]), float(one["fy"])), one["a1"] if one["a1"] != null else {})
	for m in S.list:
		if is_instance_valid(m):
			m.set_process(false)
	# (everybody's picture taken in, he standing off a little; and each back where he is laid)
	RenderingServer.render_loop_enabled = false
	for m in S.list:
		if not is_instance_valid(m) or m == boss:
			continue
		var laid: Vector2 = m.world
		h.world = laid + Vector2(8, 0)
		m.set_process(true)
		var till := 0.0
		while till < 2.0 and m._sprite.texture == null:
			till += 0.1
			await M._wait(0.1)
		m.set_process(false)
		m.world = laid
		m.position = Iso.to_screen(laid.x, laid.y)
		m.visible = true
	# (nobody comes for him, no sign on the ground)
	S.perils.visible = false
	var off := NoOne.new()
	off.of = self
	off.process_priority = 100000
	M.add_child(off)
	for y in range(440, 3480, 340):
		for x in range(-4000, 2700, 780):
			RenderingServer.render_loop_enabled = false
			h.world = Iso.to_world(Vector2(x, y))
			h._place()
			await M._wait(0.5)
			RenderingServer.render_loop_enabled = true
			# (one and the same moment of the sea in every piece, held through the frames it is drawn in)
			for i in 3:
				M.prison_anew._t = 20.0
				if M.prison_anew.way != null:
					M.prison_anew.way._t = 20.0
				await M.get_tree().process_frame
			var mid: Vector2 = M.prison_anew._mid()
			await _snap("map_%d_%d" % [int(mid.x), int(mid.y)])


## (the place itself, he standing at each of `--at=x,y;x,y`)
func _see() -> void:
	h.unhurt = true
	for m in S.list.duplicate():
		if is_instance_valid(m) and M._arg("alive") != "1":
			S.take_off(m)
	var i := 0
	for q in M._arg("at").split(";"):
		var p: PackedStringArray = q.split(",")
		h.world = M._free_near(Vector2(float(p[0]), float(p[1])))
		h._place()
		await M._wait(1.2)
		await _snap("see_%02d" % i)
		i += 1


## (one of each beside another and beside him, still: `--of=rat,drowned,...`; what holds up in paint and what does not)
func _line_up() -> void:
	h.unhurt = true
	var of: Array = Array(M._arg("of").split(",", false)) if M._arg("of") != "" else ["rat", "drowned", "shore_eel", "shore_gull", "shore_figurehead"]
	h.world = Vector2(41.0, 45.4)
	h._place()
	for turn in 2:
		var all: Array = []
		for i in of.size():
			var at := Vector2(43.4, 48.0) + Vector2(1, -1) * (i - of.size() / 2.0) * 1.5
			var f := Vector2(0.75, 0.65) if turn == 0 else Vector2(-0.65, -0.75)
			var m = _put(of[i], at, f)
			if m == null:
				print("SHOREFOLK WRONG: no %s" % of[i])
				continue
			all.append([m, at, f])
			if of[i] == "shore_eel":
				m.h2.a1["up"] = 99.0
		for i in 50:
			for q in all:
				if is_instance_valid(q[0]):
					q[0].world = q[1]
					q[0].face = q[2]
					q[0]._cd = 9.0
					if q[0].kind == "shore_gull":
						q[0].h2.a1["t"] = 0.0
			_eye(Vector2(42.6, 47.2), 1.0, 30.0)
			await M.get_tree().process_frame
		await _snap("line_%d" % turn)
		for q in all:
			S.take_off(q[0])


## (one held in a picture of its own: which list, which frame of it, how high over its pictures' own height)
class Pose extends "res://scripts/shorefolk/folk.gd":
	var list := "idle"
	var i := 0
	var up := 0.0
	func shown(m) -> Dictionary:
		super.shown(m)
		return {"list": list, "i": i}
	func step(m, _dt: float, _hero) -> void:
		m.state = "chase"
	func lift(_m) -> float:
		return up
	func reachable(_m) -> bool:
		return false


## [list, frame, how high]: what each is to be known by
const KEYS := {
	"shore_eel": [["walk", 4, 0], ["attack", 13, 0], ["attack", 19, 0], ["attack", 25, 0], ["dive", 12, 0], ["die", 20, 0]],
	"shore_gull": [["idle", 0, 0], ["walk", 8, 20], ["attack", 8, 24], ["attack", 19, 10], ["hop", 4, 0], ["die", 39, 0]],
	"shore_figurehead": [["walk", 14, 0], ["attack", 17, 0], ["attack", 24, 0], ["attack", 34, 0], ["swing", 23, 0], ["die", 43, 0]],
	"shore_hulkback": [["rest", 0, 0], ["rise", 34, 0], ["idle", 10, 0], ["attack", 28, 0], ["attack", 35, 0], ["sweep", 28, 0], ["closed", 6, 0], ["die", 99, 0]],
}
func _held(kind: String, at: Vector2, face: Vector2, q: Array):
	var m = _put(kind, at, face)
	var P := Pose.new()
	m.h2 = P
	P.list = q[0]
	P.i = int(q[1])
	P.up = float(q[2])
	m.face = face
	m.passed = true
	return m


func _hold(all: Array, secs: float, eye: Vector2, up: float) -> void:
	var t := 0.0
	while t < secs:
		for m in all:
			m[0].world = m[1]
			m[0].face = m[2]
			m[0]._bar = 0.0
			m[0]._show()
		_eye(eye, 1.0, up)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## KEY POSES, front and back, cut out of the running game on the open sand; and all of them beside him and beside the Stoker.
func _four_stills() -> void:
	h.unhurt = true
	for m in S.list.duplicate():
		if is_instance_valid(m):
			S.take_off(m)
	var here := Vector2(46.6, 111.6)
	for kind in KEYS:
		if M._arg("kind") != "" and M._arg("kind") != kind:
			continue
		var big: bool = kind == "shore_hulkback"
		var half := Vector2i(210, 186) if big else Vector2i(150, 100) if kind == "shore_figurehead" else Vector2i(104, 84)
		var K: Array = KEYS[kind]
		var cols := 4 if big else 6
		var rows := ceili(K.size() / float(cols))
		var sheet := Image.create(cols * half.x * 2, rows * 2 * half.y * 2, false, Image.FORMAT_RGB8)
		for v in 2:
			var face := Vector2(0, 1) if v == 0 else Vector2(0, -1) if big else Vector2(-1, 0)
			for i in K.size():
				var m = _held(kind, here, face, K[i])
				# (he stands beside the first of them, for its size)
				h.world = here + (Vector2(2.9, 0.3) if big else Vector2(2.0, -0.4) if kind == "shore_figurehead" else Vector2(1.5, -0.7)) if i == 0 else here + Vector2(12, 12)
				h._place()
				h._turn(Vector2(-1, 0.4).normalized())
				await _hold([[m, here, face]], 0.4, here, 20.0)
				var im: Image = await _cut(here, half, 60.0 if big else 30.0)
				im.convert(Image.FORMAT_RGB8)
				sheet.blit_rect(im, Rect2i(Vector2i.ZERO, half * 2), Vector2i(i % cols * half.x * 2, (v * rows + i / cols) * half.y * 2))
				S.take_off(m)
				await M.get_tree().process_frame
		sheet.save_png("%s/%s.png" % [dir, kind])
	# THEIR SIZES: in a row on the sand, he and the Stoker among them
	var at := Vector2(46.0, 112.6)
	var row := Vector2(1, -1) / sqrt(2.0)
	var SA := preload("res://scripts/stoker_anew.gd")
	var fig = BF.new("res://assets/monsters", SA.NAME, {SA.NAME: SA.lists_of(SA.NAME)}, false, true)
	for v in 2:
		var f := Vector2(0, 1) if v == 0 else Vector2(-1, 0)
		var all: Array = []
		for q in [["shore_eel", ["attack", 25, 0], -5.6, 1.0], ["shore_gull", ["walk", 8, 20], -3.6, 1.2], ["rat", null, -4.7, 3.2], ["drowned", null, -7.6, 0.2], ["shore_figurehead", ["idle", 10, 0], -0.4, 1.6], ["shore_hulkback", ["idle", 10, 0], 7.6, 0.2]]:
			var p: Vector2 = at + row * float(q[2]) + Vector2(1, 1) * float(q[3]) * 0.7
			var m = _held(q[0], p, f if q[0] != "shore_hulkback" or v == 0 else Vector2(0, -1), q[1]) if q[1] != null else _put(q[0], p, f)
			if q[0] == "drowned":
				m.h2.a1["under"] = 0
			all.append([m, p, m.face])
		h.world = at + row * -2.2 + Vector2(1, 1) * 1.1
		h._place()
		h._turn(f)
		var s := Sprite2D.new()
		s.centered = false
		var g: Dictionary = fig.frame(f.x, f.y, "idle", 0)
		s.texture = g["tex"]
		s.material = SA.ink()
		s.scale = Vector2.ONE * float(g["scale"])
		var sp: Vector2 = at + row * 2.7
		var o := Iso.to_screen(sp.x, sp.y).round()
		s.position = o
		s.offset = g["offset"]
		S.stands.add_child(s)
		await _hold(all, 1.0, at + row * 0.4, 40.0)
		await _snap("sizes_%d" % v)
		s.queue_free()
		for q in all:
			S.take_off(q[0])


## THE FILM: `--what=film --lastmooring=1 --hordes=1 --frames=<dir> --soundlog=<json>` (tools/shore_film.sh keeps it and cuts it), or `--strip=1` a small picture every `--each=30` frames, quick, to look it
## over. Up the first two rooms along the chain: the eels at the pool; the gulls; two lions and three drowned men among the ribs; the crowd of rats; the wreck with a lamp in it. True: his own life, theirs.
var _pics: Array = []
var _said := ""
var _hulk_on := false
var _acc := 0
var _went_at := {}
var _lunged := -9.0
var _round := 1.0
var _hits := 0
var _was := 0.0
const PLAN := [
	{"at": Vector2(43.5, 127.5), "who": [["shore_eel", Vector2(36.4, 116.2)], ["shore_eel", Vector2(34.2, 119.8)], ["shore_eel", Vector2(43.0, 114.4)]], "to": Vector2(41.4, 122.8), "most": 7.5},
	{"at": Vector2(41.0, 113.0), "who": [["shore_gull", Vector2(33.3, 104.4)], ["shore_gull", Vector2(35.6, 106.6)], ["shore_gull", Vector2(45.6, 106.2)], ["shore_gull", Vector2(47.0, 104.0)], ["shore_eel", Vector2(43.6, 105.4)]], "to": Vector2(40.6, 107.6), "most": 9.0},
	{"at": Vector2(40.4, 103.0), "who": [["shore_figurehead", Vector2(36.6, 96.0)], ["shore_figurehead", Vector2(44.2, 93.4)], ["drowned", Vector2(41.2, 96.4)], ["drowned", Vector2(38.8, 98.8)]], "to": Vector2(40.4, 99.0), "most": 10.0},
	{"at": Vector2(40.6, 93.0), "who": [], "crowd": 22, "to": Vector2(40.6, 92.0), "most": 6.5},
	{"at": Vector2(40.0, 86.0), "who": [], "hulk": true, "to": Vector2(39.6, 82.8), "most": 40.0},
]


func _film() -> void:
	for m in S.list.duplicate():
		if is_instance_valid(m):
			S.take_off(m)
	var hulk = _put("shore_hulkback", Vector2(38.6, 79.6), Vector2(0, 1))
	var ears = null
	if M._arg("soundlog") != "":
		ears = preload("res://scripts/sfx_log.gd").put_on(M, func(): return Engine.get_process_frames())
	var H = S.horde
	if H != null:
		H.crowds.clear()
	h.world = PLAN[0]["at"]
	h._place()
	h._turn(Vector2(-0.4, -1.0).normalized())
	_strip()
	var last_of_all := Bare.new()
	last_of_all.of = self
	last_of_all.process_priority = 100000
	M.add_child(last_of_all)
	await M._wait(1.5)
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	_was = h.life + h.barrier
	var each := int(M._arg("each")) if M._arg("each") != "" else 30
	var from := Engine.get_process_frames()
	print("SHOREFILM from %d: his life %d + %d" % [from, h.life, h.max_barrier])
	var only: Array = Array(M._arg("scenes").split(",", false))
	for i in PLAN.size():
		if not only.is_empty() and not only.has(str(i)):
			continue
		var c: Dictionary = PLAN[i]
		if not only.is_empty() and str(i) == str(only[0]):
			h.world = c["at"]
			h._place()
		for q in c["who"]:
			var one = _put(q[0], q[1], h.world - q[1], {"under": 1} if q[0] == "drowned" else {})
			if one != null and q[0] == "shore_gull":
				one.h2.a1["lift"] = 60.0
				one.h2.a1["from"] = 60.0
		if c.has("crowd") and H != null:
			H._quiet = -99.0
			H.crowds.append({"i": 0, "at": c["to"], "most": int(c["crowd"]), "size": int(c["crowd"]), "shape": "waves", "kind": "rat", "state": "wait", "births": [], "t": 0.0, "alive": 0, "fell": 0, "last": c["to"], "ran": false, "mouths": {}, "goes": false})
		_hulk_on = c.has("hulk")
		# (what is left of the crowd runs)
		if _hulk_on:
			for m in S.list:
				if is_instance_valid(m) and m.rabble and not m.dead:
					m.runs = 6.0
		var t := 0.0
		var clear := 0.0
		print("SHOREFILM scene %d at %.1f s: his life %d%%" % [i, (Engine.get_process_frames() - from) / 30.0, 100.0 * h.life / h.max_life])
		while t < float(c["most"]) and h.alive:
			var dt: float = M.get_process_delta_time()
			t += dt
			_hand_of(dt, c["to"])
			await _frame(each)
			if is_instance_valid(hulk):
				var how := "%s %d %s" % [hulk.h2.a1["how"], hulk.h2.act["i"] if hulk.h2.act != null else -1, "dead" if hulk.dead else ""]
				if how != _said:
					_said = how
					print("SHOREFILM   %.1f s: the wreck %s, its life %d%%" % [(Engine.get_process_frames() - from) / 30.0, how, 100.0 * hulk.life / hulk.max_life])
			var left := 0
			for m in S.list:
				if is_instance_valid(m) and not m.dead and m != hulk:
					left += 1
			var done: bool = left == 0 if not c.has("hulk") else (not is_instance_valid(hulk) or hulk.dead)
			if c.has("crowd") and t < 2.5:
				done = false
			clear = clear + dt if done else 0.0
			if clear > (0.35 if not c.has("hulk") else 4.4):
				break
		print("SHOREFILM scene %d over after %.1f s; %d of them left; struck %d times" % [i, t, S.list.filter(func(m): return is_instance_valid(m) and not m.dead).size(), _hits])
	print("SHOREFILM DONE at %d: %.1f s, his life %d of %d, struck %d times" % [Engine.get_process_frames(), (Engine.get_process_frames() - from) / 30.0, h.life, h.max_life, _hits])
	if ears != null:
		ears.write(M._arg("soundlog"))
	_sheet_of_pics()


func _sheet_of_pics() -> void:
	if M._arg("strip") == "1" and not _pics.is_empty():
		var w: int = _pics[0].get_width()
		var g: int = _pics[0].get_height()
		var sheet := Image.create(w * 4, g * ceili(_pics.size() / 4.0), false, _pics[0].get_format())
		for i in _pics.size():
			sheet.blit_rect(_pics[i], Rect2i(0, 0, w, g), Vector2i(i % 4 * w, i / 4 * g))
		sheet.save_png(dir + "/film.png")


## (a frame goes by: kept whole for the film, or a small one now and then)
func _frame(each: int) -> void:
	_acc += 1
	if M._arg("strip") == "1":
		RenderingServer.render_loop_enabled = _acc % each in [each - 2, each - 1, 0]
		await M.get_tree().process_frame
		if _acc % each == 0:
			await RenderingServer.frame_post_draw
			var im: Image = M.get_viewport().get_texture().get_image()
			im.resize(im.get_width() / 2, im.get_height() / 2, Image.INTERPOLATE_BILINEAR)
			_pics.append(im)
	else:
		await _picture()
	var now: float = h.life + h.barrier
	if now < _was - 0.5:
		_hits += 1
	_was = now
	if h.life < h.max_life * 0.35 and M.loot.potions > 0:
		M.loot.drink()


func _strip() -> void:
	if _layers.is_empty():
		_layers = M.get_tree().root.find_children("*", "CanvasLayer", true, false)
		if M._touch != null:
			M._touch.set("visible", false)
		if M.prison_anew != null:
			M.prison_anew._next = 26.0
	for c in _layers:
		if is_instance_valid(c):
			c.visible = false
	h.bar_off = true
	for m in S.list:
		if is_instance_valid(m):
			m._bar = 0.0
			m.words = []
	if S.fx != null:
		S.fx.floaters.clear()
	for d in M.loot._drops:
		if is_instance_valid(d["node"]):
			d["node"].visible = false


## HIS HAND: a fair player's. He sees a blow coming a quarter second and more after it has begun, steps out of it, and else he is at the nearest of them, never standing where he stood.
func _hand_of(dt: float, to: Vector2) -> void:
	_clk += dt
	_steer = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	var p: Vector2 = h.world
	var out := Vector2.ZERO
	var soon := 9.0
	for m in S.list:
		if not is_instance_valid(m) or m.dead or m.rabble or m.state != "act" or m.h2 == null or m.h2.act == null:
			continue
		var t: float = float(m.h2.act["t"])
		var react: float = 0.24 + 0.4 * absf(sin(float(m.get_instance_id() % 97) + float(m.h2.act.get("n", 0))))
		var o: Vector2 = p - m.world
		var i: int = int(m.h2.act["i"])
		match m.kind:
			"shore_eel":
				var at: Vector2 = m.world + m.face * 0.9
				if t > 0.24 + react and t < 0.8 and p.distance_to(at) < 1.15:
					out += (p - at).normalized() if p.distance_to(at) > 0.05 else m.face.orthogonal()
					soon = minf(soon, 0.8 - t)
			"shore_figurehead":
				var f: Vector2 = m.face
				if i == 0 and t > 0.1 + react and t < 0.95 and absf(f.angle_to(o)) < 0.75 and o.length() < 4.4:
					out += f.orthogonal() * (1.0 if f.orthogonal().dot(o) >= 0.0 else -1.0) * 1.6
					soon = minf(soon, 0.9 - t)
				elif (i == 1 and t > react and t < 0.95 or i == 0 and t > 0.95 and t < 1.3) and absf(f.angle_to(o)) > 1.2 and o.length() < 3.3:
					out += o.normalized() * 1.4
			"shore_hulkback":
				if i == 1 and t > 0.1 + react and t < 1.1 and o.length() < 4.7:
					out += o.normalized() * 1.5
					soon = minf(soon, 0.85 - t)
				elif i == 0 and t > 0.1 + react and t < 0.66 and o.length() < 3.5:
					out += (o.normalized() + m.face.orthogonal() * 0.9)
					soon = minf(soon, 0.63 - t)
			"drowned":
				if i == 0 and t > 0.2 + react and t < 0.75 and o.length() < 2.0:
					out += o.normalized()
	for q in S.perils.list:
		if q["kind"] == "warn" and float(q["t"]) > 0.3:
			var at := Vector2(q["x"], q["y"])
			var d: float = p.distance_to(at)
			if d < float(q["r"]) + 0.3:
				out += ((p - at).normalized() if d > 0.1 else Vector2(1, -0.4).normalized()) * 1.5
				soon = minf(soon, float(q["dur"]) - float(q["t"]))
	if out.length() > 0.2:
		# (out of it on foot; where there is no time for that, at a leap)
		var way := out.normalized()
		if not S.clear(p.x + way.x * 1.2, p.y + way.y * 1.2, 0.3):
			way = way.rotated(0.9) if S.clear(p.x + way.rotated(0.9).x * 1.2, p.y + way.rotated(0.9).y * 1.2, 0.3) else way.rotated(-0.9)
		if soon < 0.3 and _clk - _lunged > 2.4:
			_lunged = _clk
			h.auto_lunge = p + way * 3.4
		_go(way)
		guide._stick(_steer)
		return
	var best = null
	var bd := 1e9
	for m in S.list:
		if not is_instance_valid(m) or m.dead:
			continue
		if m.h2 != null and m.h2.has_method("reachable") and not m.h2.reachable(m) and not (m.kind == "shore_hulkback" and str(m.h2.a1["how"]) == "wreck"):
			continue
		# (a straggler of the crowd is not run after while the wreck waits)
		if m.rabble and _hulk_on and m.world.distance_to(p) > 2.6:
			continue
		var d: float = m.world.distance_to(p) - m.r - (0.0 if m.kind != "shore_hulkback" else 0.5)
		if m.kind == "shore_hulkback" and str(m.h2.a1["how"]) == "wreck":
			d += 6.0
		if d < bd:
			bd = d
			best = m
	# (it stands up: he gives back before it, and goes round to its side)
	for m in S.list:
		if is_instance_valid(m) and not m.dead and m.kind == "shore_hulkback" and str(m.h2.a1["how"]) == "rises":
			var o3: Vector2 = p - m.world
			# (to its side, where one sees the whole of it)
			var stand: Vector2 = m.world + Vector2(4.4, 1.9) + Vector2.from_angle(_clk * 2.0) * 0.8
			_go(stand - p if o3.length() > 3.0 or o3.x > 1.5 else Vector2(1.0, 0.35))
			guide._stick(_steer)
			return
	if best == null or bd > 9.0 and not _hulk_on:
		if p.distance_to(to) > 0.6:
			_go(to - p)
		else:
			_go(Vector2.from_angle(_clk * 1.7))
		guide._stick(_steer)
		return
	var o2: Vector2 = best.world - p
	var reach: float = 1.05 if best.kind != "shore_hulkback" else 1.35
	if bd > reach:
		_go(o2)
		if bd > 3.0 and _clk - _lunged > 4.0 and best.kind != "shore_gull":
			# (at a leap into them)
			_lunged = _clk
			h.auto_lunge = p + o2.normalized() * 3.2
	else:
		h._turn(o2.normalized())
		# (round it while he strikes; the other way now and then, or where there is no way on)
		var side: Vector2 = o2.orthogonal().normalized() * _round
		# (a big one hides him if he is behind it: round to this side of it, then)
		if best.r > 0.6 and (p - best.world).dot(Vector2(1, 1)) < 0.6 and side.dot(Vector2(1, 1)) < 0.0 and S.clear(p.x - side.x * 0.7, p.y - side.y * 0.7, 0.3):
			_round = -_round
			side = -side
		elif not S.clear(p.x + side.x * 0.7, p.y + side.y * 0.7, 0.3) or int(_clk / 2.7) != int((_clk - dt) / 2.7) and best.r <= 0.6:
			_round = -_round
			side = -side
		_go(side + o2.normalized() * (0.35 if bd > reach * 0.6 else -0.35))
		h.auto_attack = true
		var about := 0
		for m in S.list:
			if is_instance_valid(m) and not m.dead and m.world.distance_to(p) < 2.6:
				about += 1
		h.auto_whirl = about >= 4 and fmod(_clk, 3.2) < 1.3
	guide._stick(_steer)


## THE WALK, FILMED (`--what=walk --lastmooring=1 --hordes=1 --frames=<dir> --soundlog=<json>`, or `--strip=1`): one run up the whole way, he and everybody as the level lays them; between two
## rooms he is set down at the next one's door (the walk between is left out), and who is not of the scene is taken out of the picture. `--scenes=0,3` only those. Cut with tools/shore_walk_cut.py.
## `keep`: which kinds, within so many tiles of `by`; `path`: where he goes first; `rats`: a crowd; `most`: seconds; `fights`: from which point of the path on he fights by his own hand.
const WALK := [
	{"name": "landing", "at": Vector2(44.4, 131.6), "keep": ["shore_eel"], "by": Vector2(43, 122), "far": 13.0, "path": [Vector2(43.6, 127.2), Vector2(42.8, 124.0)], "fights": 1, "to": Vector2(42.4, 122.8), "most": 16.0, "after": 2.2},
	{"name": "ribs", "at": Vector2(41.0, 109.4), "keep": ["shore_gull"], "by": Vector2(40, 94), "far": 13.0, "path": [Vector2(40.6, 104.0)], "fights": 1, "to": Vector2(40.4, 98.6), "most": 16.0, "after": 0.8},
	{"name": "sandbank", "at": Vector2(31.0, 92.9), "keep": [], "by": Vector2(22, 92), "far": 1.0, "path": [Vector2(27.6, 92.3), Vector2(22.7, 91.8), Vector2(22.9, 91.9), Vector2(25.4, 92.2), Vector2(29.0, 92.4), Vector2(32.6, 93.0)], "waits": {2: 1.2}, "fights": 99, "to": Vector2(33, 93), "most": 16.0, "after": 0.6},
	{"name": "hold", "at": Vector2(52.0, 81.6), "keep": ["drowned"], "by": Vector2(64, 81), "far": 11.0, "path": [Vector2(56.0, 81.4)], "fights": 1, "to": Vector2(61.0, 81.0), "rats": 14, "most": 26.0, "after": 0.6},
	{"name": "house", "at": Vector2(79.4, 60.6), "keep": ["shore_hulkback"], "by": Vector2(84.6, 50), "far": 4.0, "path": [Vector2(79.2, 55.4), Vector2(80.6, 53.4), Vector2(82.4, 53.6)], "fights": 3, "to": Vector2(82.6, 53.6), "most": 46.0, "after": 4.6, "hulk": true},
	{"name": "row", "at": Vector2(73.8, 35.6), "keep": ["shore_figurehead"], "by": Vector2(67.4, 44), "far": 8.0, "path": [Vector2(73.4, 41.0), Vector2(73.2, 45.6), Vector2(70.6, 44.6), Vector2(69.6, 43.0)], "fights": 4, "to": Vector2(70.4, 43.6), "most": 26.0, "after": 0.8},
]
func _walk_film() -> void:
	var ears = null
	if M._arg("soundlog") != "":
		ears = preload("res://scripts/sfx_log.gd").put_on(M, func(): return Engine.get_process_frames())
	var H = S.horde
	if H != null:
		H.crowds.clear()
	_strip()
	var last_of_all := Bare.new()
	last_of_all.of = self
	last_of_all.process_priority = 100000
	M.add_child(last_of_all)
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	_was = h.life + h.barrier
	var each := int(M._arg("each")) if M._arg("each") != "" else 30
	var from := Engine.get_process_frames()
	var only: Array = Array(M._arg("scenes").split(",", false))
	for i in WALK.size():
		var c: Dictionary = WALK[i]
		if not only.is_empty() and not only.has(str(i)):
			continue
		# (this check begins with an empty shore: who is of this scene, just as the level's own list lays him)
		for m in S.list.duplicate():
			if is_instance_valid(m) and not m.dead:
				S.take_off(m)
		for one in JSON.parse_string(FileAccess.get_file_as_string("res://assets/mooring/monsters.json"))["monsters"]:
			var there := Vector2(float(one["x"]), float(one["y"]))
			if (c["keep"] as Array).has(str(one["kind"])) and there.distance_to(c["by"]) <= float(c["far"]):
				_put(str(one["kind"]), there, Vector2(float(one["fx"]), float(one["fy"])), one["a1"] if one["a1"] != null else {})
		guide._stick(Vector2.ZERO)
		h.world = c["at"]
		h._place()
		h._turn(((c["path"][0] as Vector2) - h.world).normalized())
		RenderingServer.render_loop_enabled = false
		await M._wait(0.5)
		if c.has("rats") and H != null:
			H._quiet = -99.0
			H.crowds.append({"i": 0, "at": c["to"], "most": int(c["rats"]), "size": int(c["rats"]), "shape": "waves", "kind": "rat", "state": "wait", "births": [], "t": 0.0, "alive": 0, "fell": 0, "last": c["to"], "ran": false, "mouths": {}, "goes": false})
		RenderingServer.render_loop_enabled = true
		_hulk_on = c.has("hulk")
		var t := 0.0
		var clear := 0.0
		var k := 0
		var stood := 0.0
		print("WALKFILM scene %s from %d, his life %d%%" % [c["name"], Engine.get_process_frames(), 100.0 * h.life / h.max_life])
		while t < float(c["most"]) and h.alive:
			var dt: float = M.get_process_delta_time()
			t += dt
			if k < int(c["fights"]) and k < (c["path"] as Array).size():
				var to: Vector2 = c["path"][k]
				var wait := float((c.get("waits", {}) as Dictionary).get(k, 0.0))
				if h.world.distance_to(to) < 0.35:
					stood += dt
					guide._stick(Vector2.ZERO)
					if stood >= wait:
						k += 1
						stood = 0.0
				else:
					var v: Vector2 = Iso.to_screen(to.x - h.world.x, to.y - h.world.y)
					guide._stick(v.normalized())
				h.auto_attack = false
				h.auto_whirl = false
			elif k >= int(c["fights"]):
				_hand_of(dt, c["to"])
			else:
				guide._stick(Vector2.ZERO)
			await _frame(each)
			var left := 0
			for m in S.list:
				if is_instance_valid(m) and not m.dead and m.world.distance_to(c["by"]) < 20.0 and not (m.h2 != null and "a1" in m.h2 and str(m.h2.a1.get("how", "")) == "wreck"):
					left += 1
			var done: bool = k >= mini(int(c["fights"]), (c["path"] as Array).size()) and (left == 0 or int(c["fights"]) > 90) and t > 3.0
			if c.has("hulk"):
				done = S.list.all(func(m): return not is_instance_valid(m) or m.dead or m.kind != "shore_hulkback")
			clear = clear + dt if done else 0.0
			if clear > float(c["after"]):
				break
		print("WALKFILM scene %s to %d: %.1f s, his life %d%%, struck %d" % [c["name"], Engine.get_process_frames(), t, 100.0 * h.life / h.max_life, _hits])
	guide._stick(Vector2.ZERO)
	print("WALKFILM DONE at %d: %.1f s" % [Engine.get_process_frames(), (Engine.get_process_frames() - from) / 30.0])
	if ears != null:
		ears.write(M._arg("soundlog"))
	_sheet_of_pics()
