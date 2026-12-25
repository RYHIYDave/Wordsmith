## THE DANCERS AND THE SHADES ANEW IN THE GAME (--only=dancersanew; dancers_anew.gd), by `--part=`, `--who=dancer,reflection,hshape,rshade` (all four if not given;
## reflection_1 to _7: the other heroes' copies):
##   stand  five of each round the hero on its own floor, a still as the phone shows it, the switch off and on
##   crowd  twenty of each on its own floor, a still
##   rules  the switch: a fight of each, line for line the same with it off and on; its lists as long as the old; asleep, woken, struck, thrown,
##          dying: what is shown; how much of them is held
##   burn   one of each burning, poisoned, chilled: a still
##   coils  the Shape's arms shut round him, and the Rime Shade's line: two stills
##   marks  one of each let at him: every sixth picture while something of its lies on the floor or flies
##   shots a Reflection's six shots in flight, side by side, and one breaking
##   film   (with --write-movie) each asleep, waking, coming, striking, thrown and dying, in packs, on its own floor
extends RefCounted

const DancersAnew := preload("res://scripts/dancers_anew.gd")
const AT := {"dancer": "floor17", "reflection": "floor18", "hshape": "floor20", "rshade": "floor20"}
var M
var h
var n := 0
var bad := 0
var _on := ""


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


## The widest open floor: he stands at its middle.
func _open() -> Vector2:
	var best := Vector2.ZERO
	var most := -1
	for ty in range(8, M.map.h - 8, 3):
		for tx in range(8, M.map.w - 8, 3):
			if not M.map.walkable(tx, ty):
				continue
			var got := 0
			for dy in range(-6, 7, 2):
				for dx in range(-6, 7, 2):
					if M.map.fits(tx + dx + 0.5, ty + dy + 0.5, 0.4):
						got += 1
			got = got * 100 + absi(hash(tx * 31 + ty * 977 + int(_arg("spot", "0")))) % 100
			if got > most:
				most = got
				best = Vector2(tx + 0.5, ty + 0.5)
	return best


func _empty() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			o.visible = false
			o.queue_free()
	M._monsters.list.clear()


## (`i`: which of its looks, by turns: a dancer's partner stands next to him, his lady first; `reflections`: all eight copies by turns)
func _call(kind: String, at: Vector2, i: int, face: Vector2):
	var G = M._monsters
	var k: String = kind.get_slice("_", 0).trim_suffix("s") if kind.begins_with("reflection") else kind
	if not G._plain.has(k):
		G._plain[k] = G.fresh_plain(k)
	var form := 0
	if kind == "dancer":
		form = i % 12
	elif kind == "reflections":
		form = i % 8
	elif kind.contains("_"):
		form = int(kind.get_slice("_", 1))
	G._plain[k]["form"] = form
	G._plain[k]["figure"] = k if form == 0 else "%s_%d" % [k, form]
	var m = G.call_up(k, at, 900, face.normalized())
	# (a copy steps out of a glass as it wakes, if one is near: not here)
	if m != null and k == "reflection":
		m.h2.a1["out_done"] = 1
	return m


## Two of them made a pair (the lady's number and the gentleman's told to each other).
func _pair(a, b) -> void:
	a.a1_in = {"partner": b.id, "noticed": 0}
	b.a1_in = {"partner": a.id, "noticed": 0}
	a.h2.a1 = {}
	b.h2.a1 = {}


func _to(kind: String) -> Vector2:
	var k: String = "reflection" if kind.begins_with("reflection") else kind
	if _on != AT[k]:
		_on = AT[k]
		await M.go_to(_on, "down")
	await M._wait(0.6)
	M.sight.see_all()
	var c := _open()
	_empty()
	h.world = c
	h.face = Vector2(1, 0)
	h.life = h.max_life
	await M._wait(0.3)
	return c


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	var who: PackedStringArray = _arg("who", "dancer,reflection,hshape,rshade").split(",")
	if _arg("part") == "film":
		await _film(who)
	else:
		for k in who:
			match _arg("part", "rules"):
				"stand":
					await _still(k, dir, 5, "stand")
				"crowd":
					await _still(k, dir, int(_arg("many", "16")), "crowd")
				"coils":
					await _coils(k, dir)
				"burn":
					await _burn(k, dir)
				"shots":
					await _shots(dir)
				"marks":
					await _marks(k, dir)
				_:
					await _rules(k)
	print("DANCERSANEW %s: %d checks, %d wrong" % [_arg("who", "all"), n, bad])


# ---------------------------------------------------------------------------------------------------------------- THE STILLS
const LISTS := ["idle", "walk", "attack", "idle", "walk", "attack", "walk"]


func _still(kind: String, dir: String, many: int, name: String) -> void:
	for on in ([false, true] if name == "stand" else [true]):
		DancersAnew.DANCERS_ANEW = on
		var c := await _to(kind)
		var all := []
		for i in many:
			var a := i * 2.39996 + 0.5
			var r := 2.3 + 0.35 * (i % 2) if many < 8 else 1.6 + 0.95 * sqrt(float(i) * 1.15)
			var at := c + Vector2.from_angle(a) * r
			if not M.map.fits(at.x, at.y, 0.3):
				at = M._free_near(at)
			# (a gentleman with his lady, where she is)
			if kind == "dancer" and i % 2 == 1 and name == "crowd" and i < 8:
				at = all[i - 1][1]
			var m = _call(kind, at, i, c - at)
			if m != null:
				all.append([m, at])
				if kind == "dancer" and i % 2 == 1 and name == "crowd":
					_pair(all[i - 1][0], m)
		for i in 60:
			for a in all:
				a[0]._cd = 9.0
			await M.get_tree().process_frame
		M._monsters.set_process(false)
		h.world = c
		for i in all.size():
			var m = all[i][0]
			m.world = all[i][1]
			m.face = (c - m.world).normalized()
			if name == "crowd" and i % 4 == 3 and not (kind == "dancer" and i < 8):
				m.face = m.face.rotated(1.2 * (1 if i % 8 < 4 else -1))
			var l: String = LISTS[i % 7]
			# (the crowd: some not yet woken, the rest coming on; the kind's own second blow too)
			var asleep: bool = name == "crowd" and i < (8 if kind == "dancer" else 5)
			m.state = "sleep" if asleep else "chase"
			if not m.dance.is_empty():
				m.dance["slept"] = asleep
				m.dance["woke"] = -1.0
			if asleep:
				l = "idle"
			elif kind == "dancer" and l == "attack" and i % 2 == 0:
				l = "spin"
			m._set_list(l, true)
			var f: int = [2, 5, 12, 9, 13, 20, 16][i % 7]
			if l == "attack":
				f = {"dancer": [33, 36], "hshape": [18, 22], "rshade": [22, 26]}.get(kind, [10, 12])[i % 2]
			if l == "spin":
				f = [21, 24][i / 2 % 2]
			m._anim_t = float(f % m.art.count(0, l)) / m.art.fps(l) + 0.001
			m._place()
			m._show()
			m.queue_redraw()
		await M._wait(0.2)
		await _shot("%s/%s_%s_%s.png" % [dir, name, kind, "new" if on else "today"])
		M._monsters.set_process(true)
		print("STILL %s %s: %d" % [name, kind, all.size()])


func _coils(kind: String, dir: String) -> void:
	DancersAnew.DANCERS_ANEW = true
	var c := await _to(kind)
	var m = _call(kind, c + Vector2(-3.0, -0.4) if kind == "rshade" else c + Vector2(-1.5, 0.0), 0, Vector2(1, 0))
	for i in 20:
		m._cd = 9.0
		await M.get_tree().process_frame
	if kind == "hshape":
		m.h2.peril(m, "hshape:grip", h.world, {"dur": 0.8, "a": 1.0})
		m.state = "chase"
	else:
		m.h2.peril(m, "rshade:line", m.world, {"fx": 0.75, "fy": 0.66, "t": 0.0, "dur": 5.0, "dmg": 1.0, "b": 0.25})
	for i in (8 if kind == "hshape" else 34):
		await M.get_tree().process_frame
	await _shot("%s/coils_%s.png" % [dir, kind])


class Shots extends Node2D:
	const DM := preload("res://scripts/dancers_marks.gd")
	var c := Vector2.ZERO
	var t := 0.0

	func _draw() -> void:
		var f := Vector2(1, -1).normalized()
		var side := Vector2(1, 1).normalized()
		DM.shot(self, "arrow", c - side * 2.6 - f * 2.6, f, false, t)
		DM.shot(self, "bolt", c - side * 2.6, f, false, t)
		DM.shot(self, "axe", c - side * 2.6 + f * 2.6, f, false, t)
		DM.lump(self, c + side * 1.8 - f * 3.0, 14.0, Vector2(1, 0.3).normalized(), t, true)
		DM.lump(self, c + side * 1.8 - f * 1.2, 14.0, Vector2(1, 0.3).normalized(), t, false)
		DM.wave(self, c + side * 1.8, f, 2.2, 0.9, 0.8, t)


func _shots(dir: String) -> void:
	DancersAnew.DANCERS_ANEW = true
	var c := await _to("reflection")
	var s := Shots.new()
	s.c = c
	M._perils.get_parent().add_child(s)
	s.z_index = 50
	for i in 3:
		s.t = 0.13 + 0.17 * i
		s.queue_redraw()
		if i == 2:
			s.DM.burst(M._monsters.perils, c - Vector2(0.3, 0.3), 0.55, true)
			for j in 5:
				await M.get_tree().process_frame
		await M.get_tree().process_frame
		await _shot("%s/shots_%d.png" % [dir, i])
	print("STILL shots")


func _marks(kind: String, dir: String) -> void:
	DancersAnew.DANCERS_ANEW = _arg("old") == ""
	var c := await _to(kind)
	for q in M._place.get_children():
		if q.get_script() == M.Traps:
			q.queue_free()
	var m = _call(kind, c + Vector2.from_angle(PI * 1.1) * float(_arg("far", "3.6")), 0, Vector2(1, 0))
	m.max_life = 1e5
	m.life = 1e5
	m._cd = 0.4
	var got := 0
	for i in 260:
		await M.get_tree().process_frame
		h.world = c
		var busy: bool = M._monsters.perils.list.any(func(p): return str(p.get("a1", "")).begins_with(kind.get_slice("_", 0)))
		if i > 12 and busy and i % 6 == 0 and got < 16:
			await _shot("%s/marks_%s_%02d.png" % [dir, kind, got])
			got += 1
	print("STILL marks %s: %d" % [kind, got])


func _burn(kind: String, dir: String) -> void:
	DancersAnew.DANCERS_ANEW = true
	var c := await _to(kind)
	var all := []
	for i in 3:
		all.append(_call(kind, c + [Vector2(-1.9, 0.6), Vector2(0.4, -2.0), Vector2(1.9, 0.9)][i], i, Vector2(1, 0)))
	for i in 50:
		for k in 3:
			var m = all[k]
			m.max_life = 1e5
			m.life = 1e5
			m._cd = 9.0
			if i > 20:
				if k == 0:
					m.burn_t = 3.0
					m.burn_dps = 1.0
				elif k == 1:
					m.poison_t = 3.0
					m.poison_dps = 1.0
				else:
					m.chill_t = 3.0
					m.chill = 0.5
		await M.get_tree().process_frame
	await _shot("%s/burn_%s.png" % [dir, kind])


# ---------------------------------------------------------------------------------------------------------------- THE RULES
## What the rules do with one of `kind` in six seconds of it at him, a line a frame, the switch as it is.
func _fought(kind: String) -> Array:
	_on = "town"
	await M.go_to("town", "down")
	await M._wait(0.2)
	var c := await _to(kind)
	for i in 20:
		await M.get_tree().process_frame
	seed(77)
	var way := Vector2(1, 0)
	var m = _call(kind, c + way * float({"rshade": 4.4, "hshape": 5.0}.get(kind, 2.4)), 0, -way)
	m.max_life = 100000.0
	m.life = 100000.0
	m._cd = 0.5
	m._anim_t = 0.0
	m.own_seed = 0.4
	var out := []
	var none := 0
	var lists := {}
	for i in 200:
		seed(1000 + i)
		if i % 41 == 12 and i < 170:
			m.damage(5.0)
		if i == 172:
			m.stagger_from(h.world)
		await M.get_tree().process_frame
		out.append("%s %d %s %.4f %.4f %.4f %.3f" % [m.state, m._move, m._list, m._anim_t, m.world.x, m.world.y, m.life])
		none += 1 if m._sprite.texture == null and m._sprite.visible else 0
		if not m.dance.is_empty():
			lists[DancersAnew.shown(m, m.h2.shown(m) if m.h2 != null and m.h2.has_method("shown") else {}).get("list", m._list)] = true
	m.life = 1.0
	m.hurt(50.0)
	for i in 60:
		await M.get_tree().process_frame
	out.append("%s %s" % [m.dead, m._list])
	if not m.dance.is_empty():
		lists["down: " + str(DancersAnew.shown(m, {}).get("list"))] = true
	return [out, none, lists, m.art, m]


func _rules(kind: String) -> void:
	DancersAnew.DANCERS_ANEW = false
	var a := await _fought(kind)
	var old = a[3]
	var plain: bool = a[4].palace.is_empty() and preload("res://scripts/ink.gd").base(a[4]._sprite.material) == null
	DancersAnew.DANCERS_ANEW = true
	var b := await _fought(kind)
	var new = b[3]
	var off := -1
	for i in a[0].size():
		if a[0][i] != b[0][i]:
			off = i
			break
	_line(plain, "%s: with the switch off its old picture, nothing of the new about it" % kind)
	_line(off < 0, "%s: %d frames of a fight, its state, move, list, clock, place and life the same with the switch off and on%s" % [kind, a[0].size(), "" if off < 0 else ": at %d %s / %s" % [off, a[0][off], b[0][off]]])
	_line(new.has_meta("dance") and new.name == old.name, "%s: drawn as %s, under the name it always had (%s)" % [kind, new.get_meta("dance", "?"), new.name])
	_line(int(b[1]) <= 12, "%s: its pictures there from the first (%d frames without, as they come in)" % [kind, b[1]])
	_line((b[2].has("attack") or b[2].has("spin") or b[2].has("heavy")) and b[2].has("idle"), "%s: shown %s" % [kind, b[2].keys()])
	var same := true
	for l in ["idle", "walk", "attack", "heavy", "die", "stepOut", "reel", "waltz", "chime", "spin", "circleLeft", "circleRight", "circleLeftFast", "circleRightFast", "swoopLeft", "swoopRight"]:
		if old.has(l) and (not new.has(l) or absf(old.length(l) - new.length(l)) > 0.002):
			same = false
			print("    ", l, " ", old.length(l), " ", new.length(l) if new.has(l) else -1.0)
	_line(same and new.sides == old.sides, "%s: every list the old has, as long as the old, from as many sides of its own" % kind)
	# (asleep, and woken)
	var c: Vector2 = h.world
	_empty()
	var m = _call(kind, c + Vector2(3.0, 0.0), 0, Vector2(-1, 0))
	m.state = "sleep"
	for i in 12:
		await M.get_tree().process_frame
		m.state = "sleep"
	var asleep: String = DancersAnew._alive(m, m.dance, 0.2).get("list", "idle")
	m.state = "chase"
	m._set_list("walk")
	var woken: String = DancersAnew._alive(m, m.dance, 0.2).get("list", "walk")
	_line(asleep == "doze" and (woken == "wake" or not new.has("wake")), "%s: not yet woken %s, then %s" % [kind, asleep, woken])
	# (held by a great blow, whatever it was about: bent under it)
	m.stagger_t = 1.0
	var bent: String = DancersAnew._alive(m, m.dance, 0.2).get("list", "none")
	m.stagger_t = 0.0
	_line(bent == ("reel" if old.has("reel") else "struck"), "%s: held by a great blow: %s" % [kind, bent])
	var held := 0.0
	for s in new.sheets:
		if s != null:
			held += s.get_width() * s.get_height() / 1048576.0
	_line(held > 0.1 and held < 3.0, "%s: %.2f MB of it held" % [kind, held])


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


## (he keeps to the open middle: what circles far off is let come)
func _fight(c: Vector2, far: float) -> void:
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
	if bd > 1.6 and (best.world.distance_to(c) > far + 0.3 or h.world.distance_to(c) > far - 0.5):
		var back: Vector2 = c - h.world
		_go(M.Iso.to_screen(back.x, back.y).normalized() if back.length() > 0.3 else Vector2.ZERO)
		h._turn(to.normalized())
	elif bd > 1.6:
		_go(M.Iso.to_screen(to.x, to.y).normalized())
	if bd <= 2.0:
		h._turn(to.normalized())
		h.auto_attack = true


var _dir := ""


func _keep() -> void:
	M.get_viewport().get_texture().get_image().save_jpg("%s/f%05d.jpg" % [_dir, Engine.get_frames_drawn()], 0.94)


## THE WALTZ BY THE FILM'S OWN CLOCK (the game's is the wall's: a film is written slower than it plays).
class Waltzer extends "res://scripts/act3/dancer.gd":
	static var clock := 0.0

	func shown(m) -> Dictionary:
		var got := super(m)
		if got.get("list") == "waltz":
			var lady: int = int(_keep(m)["partner"]) if int(m.form) % 2 == 1 else m.id
			got["i"] = floori((clock + lady * 0.37) * m.art.fps("waltz")) % m.art.count(0, "waltz")
		return got


const ACTS := {"dancer": [8, 1.0, 5.2, 13.0, 4.2, 5.4], "reflection": [7, 1.0, 4.4, 12.0, 3.8, 5.2], "reflections": [8, 1.0, 4.4, 12.4, 3.8, 5.2], "hshape": [2, 0.6, 5.2, 7.2, 3.2, 5.0], "rshade": [3, 0.9, 5.2, 9.0, 3.0, 4.2]}
## [how many, the first of them asleep so long, he strikes from, the cut's end at the latest, how far off the first of them is, and the rest]
## (ONE wave, from ONE side; the first alone, its blow seen whole and stepped out of; the rest by twos, a second apart; then empty ground)


## Holds the sleepers where they were laid AFTER the rules have had their turn at them (they would wake at him, and be drawn awake).
class Holder extends Node:
	var on := []
	var check

	func _process(_dt: float) -> void:
		for q in on:
			if is_instance_valid(q[0]) and not q[0].dead:
				check._sleeps(q[0], q[1], q[2])
		on = []


## He is played: in to the middle; then, as they come, a quick step to one side and the other, his face to them.
func _step(c: Vector2, t: float, wakes: float) -> void:
	if t < wakes:
		var d: Vector2 = c - h.world
		_go(M.Iso.to_screen(d.x, d.y).normalized() if d.length() > 0.25 else Vector2.ZERO)
		return
	var u := fmod(t - wakes, 1.3)
	var n := int((t - wakes) / 1.3)
	var side := Vector2.from_angle(0.8 + PI / 2.0) * (1.0 if n % 4 in [0, 3] else -1.0) + Vector2.from_angle(0.8) * 0.4
	_go(M.Iso.to_screen(side.x, side.y).normalized() if u > 0.75 else Vector2.ZERO)


## (asleep where it was laid, whatever its rules made of it this frame, and drawn so)
func _sleeps(m, at: Vector2, t: float) -> void:
	m.world = at
	m.state = "sleep"
	m._set_list("idle")
	m._anim_t = t
	m.dance["slept"] = true
	m.dance["woke"] = -1.0
	m._place()
	m._show()


## (on the side of him away from the eye, and not straight behind him)
func _beyond(m) -> bool:
	var d: Vector2 = m.world - h.world
	return d.x + d.y < -1.4 and absf(d.x - d.y) < 3.6


func _film(who: PackedStringArray) -> void:
	DancersAnew.DANCERS_ANEW = true
	_dir = "%s/film_%s" % [_arg("shots", "/tmp"), _arg("who", "all").replace(",", "_")]
	DirAccess.make_dir_recursive_absolute(_dir)
	for k in who:
		var A: Array = ACTS[k]
		var c := await _to(k)
		# (`--bare=1`: the picture alone, without the buttons, the quest and the place's name)
		if _arg("bare") == "1":
			for x in [M._hud, M._mini]:
				if x != null:
					x.visible = false
		# (how far off he goes for one: the shades keep their distance)
		var far: float = {"hshape": 3.1, "rshade": 3.9}.get(k, 2.3)
		h.max_life = 9000.0
		# (the floor's traps taken up: they would strike him and the sleepers)
		for q in M._place.get_children():
			if q.get_script() == M.Traps:
				q.queue_free()
		h.life = h.max_life
		var all := []
		for i in int(A[0]):
			# (in an arc before him: the first of them alone and near, the rest behind it)
			var at := c + Vector2.from_angle(0.8 + PI + (0.0 if i == 0 else (fmod(i * 0.382, 1.0) - 0.5) * 1.5)) * (float(A[4]) if i == 0 else float(A[5]) + 0.8 * (i % 3))
			if not M.map.fits(at.x, at.y, 0.35):
				at = M._free_near(at)
			if k == "dancer" and i % 2 == 1:
				at = all[i - 1].get_meta("at")
			var m = _call(k, at, i, c - at if i % 3 else Vector2.from_angle(i * 1.7))
			if k == "dancer":
				m.h2 = Waltzer.new()
				if i % 2 == 1:
					m.face = all[i - 1].face
					_pair(all[i - 1], m)
			m.set_meta("at", at)
			m.max_life = 14.0 if i % 3 else 30.0
			m.life = m.max_life
			m.dmg_min = 1.0
			m.dmg_max = 2.0
			m.state = "sleep"
			all.append(m)
		# (their pictures come in, and what the floor says as it is entered goes by)
		# (their floors' banners are long ones)
		for i in (400 if k in ["hshape", "rshade"] else 75):
			for m in all:
				_sleeps(m, m.get_meta("at"), i / 30.0)
			await M.get_tree().process_frame
		# (he comes in from a few tiles off)
		var off := c + Vector2.from_angle(0.8) * (0.6 if k in ["rshade", "hshape"] else 3.4)
		if M.map.fits(off.x, off.y, 0.4):
			h.world = off
		await M.get_tree().process_frame
		var holder := Holder.new()
		holder.check = self
		holder.process_priority = 4096
		M.add_child(holder)
		var from := Engine.get_frames_drawn()
		RenderingServer.frame_post_draw.connect(_keep)
		var t := 0.0
		var waves := 0
		while t < float(A[3]):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			Waltzer.clock = t
			for i in all.size():
				var m = all[i]
				if not is_instance_valid(m) or m.dead:
					continue
				# (its waiting on the near ring cut short, so that the film has its blow in it)
				# (and only while it is on his far side, its lit mouth toward the eye)
				if k == "hshape" and m.h2 != null and m.h2.a1.has("near"):
					m.h2.a1["near"] = 99.0 if _beyond(m) and t < 4.6 and i == 0 else 0.0
				if t < float(A[1]) + (0.0 if i == 0 or (k == "dancer" and i == 1) else float(A[2]) - 2.2 + (2.1 if far > 3.0 else 1.5) * ((i / 2 - 1) if k == "dancer" else ((i - 1) * 0.75 if k == "rshade" else float((i - 1) / 2)))):
					holder.on.append([m, m.get_meta("at"), 2.5 + t + 0.37 * i])
				elif m.state == "sleep":
					m.state = "chase"
			# (till he strikes nothing else is the end of them: a trap of the floor's)
			for m in all:
				if is_instance_valid(m) and not m.dead:
					m.life = m.max_life if t < float(A[2]) else m.life
			if k == "hshape" and t > float(A[2]):
				# (each struck down where it is seen: beyond him, by itself, and not thrown, so that its word is seen going home)
				_go(Vector2.ZERO)
				var free := all.filter(func(o): return is_instance_valid(o) and not o.dead and _beyond(o) and o.world.distance_to(h.world) < 3.4)
				if waves < 2 and not free.is_empty() and t > float(A[2]) + 1.5 * waves:
					waves += 1
					h._turn((free[0].world - h.world).normalized())
					free[0].life = 1.0
					free[0].hurt(20.0)
			elif t > float(A[2]):
				_fight(c, far)
			else:
				# (the Shape's grip is shown whole: he stands for it)
				_step(c, t, 99.0 if k == "hshape" else float(A[1]))
			# (HELPED: each blow of his is the end of the nearest, thrown the way the blow went, so that never more than two stand close)
			if k != "hshape" and t > float(A[2]) + 0.35 + 0.5 * waves:
				waves += 1
				var close := all.filter(func(o): return is_instance_valid(o) and not o.dead and o.world.distance_to(h.world) < far)
				close.sort_custom(func(p, q): return p.world.distance_to(h.world) < q.world.distance_to(h.world))
				if not close.is_empty():
					h._turn((close[0].world - h.world).normalized())
					close[0].throw_from(h.world, 2.6)
					close[0].life = 1.0
					close[0].hurt(20.0)
			if not all.any(func(o): return is_instance_valid(o) and not o.dead):
				break
		holder.queue_free()
		_go(Vector2.ZERO)
		h.auto_attack = false
		for m in all:
			if is_instance_valid(m) and not m.dead:
				m.life = 1.0
				m.hurt(12.0)
				await M._wait(0.1)
		await M._wait(1.3)
		RenderingServer.frame_post_draw.disconnect(_keep)
		print("CUT %s %d %d" % [k, from, Engine.get_frames_drawn()])
