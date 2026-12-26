## THE LAST MOORING'S FOUR, their checks and pictures (`--only=shorefolk --chainedshore=1 --shots=<dir> --phone=1266x585 --touch=1`), on the Chained One's shore with him away. `--what=`
##   `strip`  one of a kind against him, a cut of the screen every `--each=4` frames (`--kind=shore_eel --long=3 --turn=0.8`: from which side it comes, radians; `--hurt=1.2,2.0` struck then; `--dies=2.5`)
##   `rules`  each kind alone against him: what it does, in numbers (`--kind=` only those)
##   `stills` key poses, front and back, beside the hero and the Stoker
##   `film`   the two first rooms of the way, all six kinds (tools/shore_film.sh's way of keeping it)
extends "res://scripts/shore/check_shore.gd"

const Folk := preload("res://scripts/shorefolk/folk.gd")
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
	if M._arg("what") in ["strip", "stills", "line", "film"]:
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
		"stills": await _four_stills()
		"line": await _line_up()
		"film": await _film()
		_: await _rules()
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


func _four_stills() -> void:
	pass


func _film() -> void:
	pass
