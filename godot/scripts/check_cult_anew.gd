## THE CULT ANEW IN THE GAME (--only=cultanew --cultanew=1; cult_anew.gd), by `--part=`:
##   rules (or none given)  the switch: which pictures are drawn; what the rules read of them (their figure, its lists, the frame a blow
##                          lands on) the same with it on and off; struck, held, dying; whose sheets are held
##   pack   a pack of eight round the hero, a still, as the phone shows it (`--at=floor4`, `floor6`)
##   kin    the two Keybearers, a still: one stands, one fights (`--at=floor5`)
##   kinfilm the film of them
##   burnt  eight of them burn: a picture every so often, from the flame to the last of the ash (ash_remains.gd)
##   film   (with --write-movie) each one's moves, then a fight (`--at=`)
extends RefCounted

const CultAnew := preload("res://scripts/cult_anew.gd")
var M
var h
var n := 0
var bad := 0


func _arg(k: String, d := "") -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.trim_prefix("--%s=" % k)
	return d


func _line(ok: bool, what: String) -> void:
	n += 1
	bad += 0 if ok else 1
	print(("  ok  " if ok else "  NO  ") + what)


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


## The widest open floor near the way in: he stands at its middle.
func _open(level := false) -> Vector2:
	# (the same one each time on the same laying: out of the map alone; `--spot=` the next ones)
	var best := Vector2.ZERO
	var most := -1
	for ty in range(8, M.map.h - 8, 3):
		for tx in range(8, M.map.w - 8, 3):
			if not M.map.walkable(tx, ty):
				continue
			var got := 0
			for dy in range(-6, 7, 2):
				for dx in range(-6, 7, 2):
					if M.map.fits(tx + dx + 0.5, ty + dy + 0.5, 0.4) and (not level or is_equal_approx(M.map.lift_at(tx + dx + 0.5, ty + dy + 0.5), M.map.lift_at(tx + 0.5, ty + 0.5))):
						got += 1
			got = got * 100 + absi(hash(tx * 31 + ty * 977 + int(_arg("spot", "0")))) % 100
			if got > most:
				most = got
				best = Vector2(tx + 0.5, ty + 0.5)
	print("  (laying %s, at %s)" % [M.map.w, best])
	return best


func _empty() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			o.visible = false
			o.queue_free()
	M._monsters.list.clear()


func _call(kind: String, at: Vector2, look: int, face: Vector2):
	var m = null
	# (a floor that lays no plain one of it: made as the floor's own plain cultist or knife man is, of its kind)
	var G = M._monsters
	if not G._plain.has(kind) or not G._defs.has(kind):
		var F: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/%s/monsters.json" % ("floor5v3" if CultAnew.KIN.has(kind) else "floor4v3")))["defs"]
		G._defs[kind] = F[kind]
		var d: Dictionary = ((G._plain.values() + G._any.values())[0] as Dictionary).duplicate(true)
		d["kind"] = kind
		d["figure"] = kind
		d["name"] = F[kind]["name"]
		for w in ["speed", "dmgMin", "dmgMax"]:
			d[w] = F[kind][w]
		d["r"] = F[kind]["radius"]
		G._plain[kind] = d
		if not G._info.has(kind):
			G._info[kind] = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/lists.json"))[kind]
	for i in 40:
		m = M._monsters.call_up(kind, at, 900, face)
		if m == null:
			return null
		if CultAnew.look_of(m) == look or CultAnew.KIN.has(kind):
			break
		M._monsters.list.erase(m)
		m.queue_free()
	m.max_life = 100000.0
	m.life = 100000.0
	return m


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	await M.go_to(_arg("at", "floor4"), "down")
	await M._wait(0.6)
	M.sight.see_all()
	match _arg("part"):
		"pack":
			await _pack(dir)
		"burnt":
			await _burnt(dir)
		"film":
			await _film()
		"kin":
			await _kin(dir)
		"kinfilm":
			await _kinfilm()
		_:
			await _rules()
	print("CULTANEW: %d checks, %d wrong" % [n, bad])


# ------------------------------------------------------------------------------------------------------------------ THE BURNT
func _burnt(dir: String) -> void:
	var c := _open(true)
	_empty()
	h.world = c
	h._place()
	h.face = Vector2(1, 0)
	await M._wait(0.6)
	var all := []
	for i in 8:
		var kind: String = ["cultist", "dagger", "priest"][i % 3]
		var at: Vector2 = c + Vector2.from_angle(TAU * i / 8.0) * (2.6 if i % 2 else 3.6)
		var m = null
		for k in 60:
			m = _call(kind, at, (i / 3) % 3, Vector2.from_angle(TAU * i / 8.0 + 2.0))
			if CultAnew.lot(m, 100, 3) < int(CultAnew.BURNT[kind]):
				break
			M._monsters.list.erase(m)
			m.queue_free()
		m.speed = 0.0
		all.append(m)
	for i in 40:
		CultAnew.tick(M._monsters.list, h, 0.05)
		await M.get_tree().process_frame
	h.auto_dir = Vector2.ZERO
	for m in all:
		m.life = 0.5
		h.hit_monster(m, 0, 1.0, true)
	var fell := all.filter(func(m): return is_instance_valid(m) and m.dead).size()
	var t := 0.0
	var i := 0
	var whole := 0
	var ash := 0
	for when in [0.5, 0.75, 0.85, 0.95, 1.05, 1.2, 1.6, 2.4, 3.6, 5.2, 5.6, 6.4]:
		while t < when:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		if when == 2.4:
			for m in all:
				if is_instance_valid(m):
					whole += 1 if m._sprite.texture != null and m._sprite.visible else 0
					ash += m.get_children().filter(func(n): return n.get_script() == preload("res://scripts/ash_remains.gd")).size()
		await _shot("%s/burnt_%02d.png" % [dir, i])
		i += 1
	_line(fell == 8 and ash == 8 and whole == 0, "%d burnt; after 2.4 s %d lie as ash, %d still as a heap" % [fell, ash, whole])
	var last := 0
	for m in all:
		if is_instance_valid(m):
			last += m.get_children().filter(func(n): return n.get_script() == preload("res://scripts/ash_remains.gd")).size()
	_line(last == 0, "after 6.4 s nothing of it is left (%d)" % last)


# ---------------------------------------------------------------------------------------------------------------- THE PACK
const RING := [["cultist", 0, -3.4, 0.2, "walk", 5], ["dagger", 0, -1.7, 1.3, "walk", 3], ["cultist", 1, -1.6, -2.4, "idle", 0], ["dagger", 2, 1.7, 1.2, "attack", 12],
	["priest", 0, 0.9, -3.0, "idle", 0], ["cultist", 2, 3.3, -0.8, "attack", 24], ["dagger", 1, 0.2, 2.6, "walk", 6], ["cultist", 0, -3.2, -2.4, "walk", 2]]


func _pack(dir: String) -> void:
	var c := _open()
	_empty()
	h.world = c
	h.face = Vector2(1, 0)
	await M._wait(0.4)
	var all := []
	for q in RING:
		var at: Vector2 = M._free_near(c + Vector2(q[2], q[3]))
		at = c + Vector2(q[2], q[3]) if M.map.fits(c.x + q[2], c.y + q[3], 0.3) else at
		var m = _call(q[0], at, q[1], c - at)
		if m != null:
			all.append([m, q])
	for i in 170:
		CultAnew.tick(M._monsters.list, h, 0.02)
		for a in all:
			a[0]._cd = 9.0
		await M.get_tree().process_frame
	M._monsters.set_process(false)
	for a in all:
		var m = a[0]
		var q: Array = a[1]
		var at: Vector2 = c + Vector2(q[2], q[3])
		if M.map.fits(at.x, at.y, 0.3):
			m.world = at
		m.face = (c - m.world).normalized()
		m._set_list(q[4], true)
		var fps: float = m.art.fps(q[4])
		var k: float = {"walk": 14.0, "idle": 10.0, "attack": 30.0}[q[4]]
		m._anim_t = float(q[5]) / k + 0.001
		m._place()
		m._show()
		m.queue_redraw()
	await M._wait(0.3)
	await _shot("%s/pack_%s_%s.png" % [dir, _arg("at", "floor4"), "new" if CultAnew.CULT_ANEW else "today"])
	print("PACK at %s of eight: %d" % [c, all.size()])


# ---------------------------------------------------------------------------------------------------------------- THE RULES
## What the rules do with one of `kind` in six seconds of it at him, a line a frame, the switch as it is.
func _fought(kind: String, dist: float) -> Array:
	await M.go_to("town", "down")
	await M._wait(0.2)
	await M.go_to(_arg("at", "floor4"), "down")
	await M._wait(0.4)
	M.sight.see_all()
	var c := _open()
	_empty()
	h.world = c
	h.life = h.max_life
	for i in 20:
		await M.get_tree().process_frame
	seed(77)
	M._monsters._called = 0
	var m = _call(kind, c + Vector2(dist, 0.0), 0, Vector2(-1, 0))
	m.max_life = 100000.0
	m.life = 100000.0
	m._cd = 0.5
	m._anim_t = 0.0  # (its standing begins anywhere in its round, by chance)
	var out := []
	var none := 0
	var lists := {}
	for i in 180:
		# (chance the same each frame both times: other things of the floor draw on it too)
		seed(1000 + i)
		if i % 23 == 12 and i < 145:
			m.damage(5.0)
		if i == 150:
			m.stagger_from(h.world)
		await M.get_tree().process_frame
		out.append("%s %d %s %.4f %.4f %.4f %.3f" % [m.state, m._move, m._list, m._anim_t, m.world.x, m.world.y, m.life])
		if CultAnew.CULT_ANEW:
			var art = CultAnew.art_of(kind, CultAnew.look_of(m))
			if m._sprite.texture == null:
				none += 1
			lists[CultAnew.shown(m, m._list, art)[0]] = true
	m.life = 1.0
	m.hurt(50.0)
	for i in 40:
		await M.get_tree().process_frame
	out.append("%s %s" % [m.dead, m._list])
	return [out, none, lists, m.art, CultAnew.art_of(kind, CultAnew.KIN.get(kind, 0)).held() if CultAnew.CULT_ANEW else 0]


func _rules() -> void:
	for q in [["cultist", 5.0], ["dagger", 3.0], ["priest", 2.6], ["keyblade", 4.0], ["keyflame", 3.2]]:
		# (`--who=`: one of the three only, so that they can be run beside one another)
		if _arg("who") != "" and _arg("who") != q[0]:
			continue
		CultAnew.CULT_ANEW = false
		var a := await _fought(q[0], q[1])
		CultAnew.CULT_ANEW = true
		var b := await _fought(q[0], q[1])
		var off := -1
		for i in a[0].size():
			if a[0][i] != b[0][i]:
				off = i
				break
		_line(off < 0, "%s: %d frames of a fight, its state, move, list, clock, place and life the same with the switch off and on%s" % [q[0], a[0].size(), "" if off < 0 else ": at %d %s / %s" % [off, a[0][off], b[0][off]]])
		_line(b[3].name == q[0] and b[3].held() == 0, "%s: its rules read the figure they always did (%s), none of whose sheets is held (%d)" % [q[0], b[3].name, b[3].held()])
		_line(int(b[1]) <= 12, "%s: its pictures there from the first (%d frames without, as they come in)" % [q[0], b[1]])
		_line(b[2].has("attack") or b[2].has("censer"), "%s: shown %s" % [q[0], b[2].keys()])
		_line(b[2].has("reel") and (b[2].has("knee") or CultAnew.KIN.has(q[0])), "%s: struck and staggered, it is seen to be" % q[0])
		var old = a[3]
		var new = CultAnew.art_of(q[0], CultAnew.KIN.get(q[0], 0))
		var same := true
		for l in ["walk", "attack", "die", "censer", "leap", "throw", "fan", "ring"]:
			if old.has(l) and (not new.has(l) or absf(old.length(l) - new.length(l)) > 0.03):
				same = false
				print("    ", l, " ", old.length(l), " ", new.length(l) if new.has(l) else -1.0)
		_line(same and absf(old.length("attack") - new.length("attack")) < 0.001, "%s: its new lists as long as the old" % q[0])
	var looks := {}
	var fires := 0
	for i in 300:
		var d := {"id": 100000 + i}
		looks[CultAnew.look_of(d)] = int(looks.get(CultAnew.look_of(d), 0)) + 1
		fires += 1 if CultAnew.lot(d, 100, 3) < 45 else 0
	_line(looks.size() == 3 and looks.values().min() > 60, "the three looks fall evenly: %s; %d of 300 die by fire" % [looks, fires])


# ---------------------------------------------------------------------------------------------------------------- THE FILM
func _go(d: Vector2) -> void:
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = d != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = d.normalized().x * 40.0
		t.stick["dy"] = d.normalized().y * 40.0
	h.auto_dir = d


func _fight(_home: Vector2) -> void:
	var best = null
	var bd := 1e9
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < bd:
			bd = m.world.distance_to(h.world)
			best = m
	_go(Vector2.ZERO)
	h.auto_attack = false
	if best == null:
		return
	var to: Vector2 = best.world - h.world
	if bd > 1.6:
		_go(M.Iso.to_screen(to.x, to.y).normalized())
	if bd <= 2.0:
		h._turn(to.normalized())
		h.auto_attack = true


## (each frame as the phone shows it, by its number among those drawn: Godot's own film is made at the project's size, and gives the sound)
var _dir := ""
func _keep() -> void:
	M.get_viewport().get_texture().get_image().save_jpg("%s/f%05d.jpg" % [_dir, Engine.get_frames_drawn()], 0.95)


func _film() -> void:
	_dir = "%s/cultfilm" % _arg("shots", "/tmp")
	DirAccess.make_dir_recursive_absolute(_dir)
	await M._wait(1.6)
	RenderingServer.frame_post_draw.connect(_keep)
	var c := _open()
	_empty()
	h.world = c
	h.max_life = 4000.0
	h.life = h.max_life
	await M._wait(0.8)
	var ways := [Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0), Vector2(0, -1), Vector2(0.7, 0.7), Vector2(-0.7, -0.7)]
	# (each in turn: they come, they do what they do, he only stands; then he answers)
	for q in [["cultist", 3, 4.6, 5.8], ["dagger", 3, 5.2, 7.0], ["priest", 1, 3.0, 6.0]]:
		var all := []
		for i in int(q[1]):
			var w: Vector2 = ways[(i * 2) % 6]
			var at: Vector2 = c + w * float(q[2])
			if not M.map.fits(at.x, at.y, 0.35):
				at = M._free_near(at)
			var m = _call(q[0], at, i, c - at)
			m._cd = 0.6 + 0.5 * i
			m.max_life = 90.0
			m.life = 90.0
			all.append(m)
		var t := 0.0
		while t < float(q[3]):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if t > float(q[3]) * 0.55:
				_fight(c)
		_go(Vector2.ZERO)
		h.auto_attack = false
		for m in all:
			if is_instance_valid(m) and not m.dead:
				m.life = 1.0
				m.hurt(12.0)
				await M._wait(0.2)
		await M._wait(1.2)
	# A REAL FIGHT: a pack of them together
	for i in 14:
		var w := Vector2.from_angle(i * 2.4) * (5.0 + (i % 3))
		var at: Vector2 = c + w
		if not M.map.fits(at.x, at.y, 0.35):
			at = M._free_near(at)
		var m = _call(["dagger", "cultist", "dagger", "cultist", "dagger", "dagger", "priest"][i % 7], at, i % 3, c - at)
		m.max_life = 46.0 if i % 7 != 6 else 120.0
		m.life = m.max_life
	var t := 0.0
	while t < 11.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_fight(c)
	_go(Vector2.ZERO)
	h.auto_attack = false
	await M._wait(0.6)
	RenderingServer.frame_post_draw.disconnect(_keep)


# ---------------------------------------------------------------------------------------------------------------- THE KIN
func _kin(dir: String) -> void:
	var c := _open(true)
	_empty()
	h.world = c
	h.face = Vector2(1, 0)
	await M._wait(0.4)
	var all := []
	for q in [["keyblade", -2.6, 0.6, "idle", 0], ["keyflame", -0.9, -2.9, "idle", 2], ["keyblade", 1.2, 2.4, "throw", 14], ["keyflame", 3.0, -1.0, "ring", 34]]:
		all.append([_call(q[0], c + Vector2(q[1], q[2]), 0, Vector2(-q[1], -q[2])), q])
	for i in 170:
		CultAnew.tick(M._monsters.list, h, 0.02)
		for a in all:
			a[0]._cd = 9.0
		await M.get_tree().process_frame
	M._monsters.set_process(false)
	for a in all:
		var m = a[0]
		var q: Array = a[1]
		m.world = c + Vector2(q[1], q[2])
		m.face = (c - m.world).normalized()
		m.life = m.max_life
		m._set_list(q[3], true)
		m._anim_t = float(q[4]) / (10.0 if q[3] == "idle" else 30.0) + 0.001
		m._place()
		m._show()
		m.queue_redraw()
	await M._wait(0.3)
	await _shot("%s/kin_%s.png" % [dir, "new" if CultAnew.CULT_ANEW else "today"])


## One of them alone: he does each of his acts in turn (`acts`: which, and how far off he stands), the hero standing; then the hero answers.
func _alone(kind: String, c: Vector2, acts: Array, fight: float) -> void:
	var m = _call(kind, c - Vector2(1.0, 0.25).normalized() * float(acts[0][1]), 0, Vector2(1, 0))
	m.max_life = 260.0
	m.life = 260.0
	for i in 12:
		await M.get_tree().process_frame
	for a in acts:
		h.world = c
		m.world = c - Vector2(1.0, 0.25).normalized() * float(a[1])
		m._cd = 0.0
		m.h2.cds = [99.0, 99.0, 99.0]
		m.h2.cds[int(a[0])] = 0.0
		var t := 0.0
		while t < float(a[2]):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
	m._cd = 0.2
	m.h2.cds = [0.0, 1.0, 2.0]
	var t := 0.0
	while t < fight and not m.dead:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_fight(c)
	_go(Vector2.ZERO)
	h.auto_attack = false
	if is_instance_valid(m) and not m.dead:
		m.life = 1.0
		m.hurt(12.0)
	await M._wait(2.3)
	# (his body and his key off the floor, for the next)
	for n in M._monsters.stands.get_children():
		if is_instance_of(n, load("res://scripts/keybearers.gd").TempleKey):
			n.queue_free()
	_empty()


func _kinfilm() -> void:
	_dir = "%s/cultfilm" % _arg("shots", "/tmp")
	DirAccess.make_dir_recursive_absolute(_dir)
	var c := _open(true)
	_empty()
	h.world = c
	h.max_life = 4000.0
	h.life = h.max_life
	await M._wait(3.4)
	RenderingServer.frame_post_draw.connect(_keep)
	print("KINFILM blade ", Engine.get_frames_drawn())
	await _alone("keyblade", c, [[1, 4.6, 1.9], [2, 3.9, 2.4], [0, 1.6, 2.9]], 4.6)
	print("KINFILM flame ", Engine.get_frames_drawn())
	await _alone("keyflame", c, [[1, 4.6, 2.2], [2, 2.6, 2.7], [0, 4.6, 2.4]], 6.0)
	# BOTH, and their flock
	print("KINFILM both ", Engine.get_frames_drawn())
	for q in [["keyblade", 4.5, 0.0, 130.0], ["keyflame", -2.0, -5.0, 130.0], ["dagger", -4.0, 2.0, 40.0], ["cultist", 3.0, 5.0, 40.0], ["dagger", 1.0, 5.5, 40.0]]:
		var at: Vector2 = c + Vector2(q[1], q[2])
		if not M.map.fits(at.x, at.y, 0.4):
			at = M._free_near(at)
		var m = _call(q[0], at, 0, c - at)
		m.max_life = float(q[3])
		m.life = m.max_life
	var t := 0.0
	while t < 8.5:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_fight(c)
	_go(Vector2.ZERO)
	h.auto_attack = false
	await M._wait(0.5)
	RenderingServer.frame_post_draw.disconnect(_keep)

