## THE MEASURE FOR ATTACKS: FILMS (docs/art/THE_MEASURE.md). The approved blows filmed in the game as it is, each landing on a real
## enemy (or, the monsters', on the hero), with everything the game does at the hit left in. `--only=measurefilm --part=<name>
## --shots=<dir> --phone=1266x585 --touch=1` with `--fixed-fps 30`. Every frame cut round the fight at the viewport's own pixels into
## <dir>/<part>/f0000.png ...; and <dir>/<part>/log.json: each frame's hold (fx.freeze), the screen's kick (the hero's), whether the
## target was struck in it, where the hero and the target stood on the screen, the canvas's zoom.
##   wave (the Mage's Wave), strike (the Warrior's tap), smash (the Warrior's warhammer Smash, his heaviest single blow), punch3 (the
##   Brawler's three punches), brute (floor 2's troll brute's slam on the hero): on the words check's floor-2 ground (main.gd
##   _words_shots). carve, rough (the quarry Foreman's carver's blow; his roughing-out smash on the hero): on floor 6.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const FM := preload("res://scripts/act1/foreman.gd")
const Save := preload("res://scripts/save.gd")

var M
var h
var dir := ""
var log: Array = []
const CW := 460
const CH := 340


func _cap(d: String, k: int, centre: Vector2, target) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var xf: Transform2D = M.get_viewport().get_canvas_transform()
	var c: Vector2 = xf * Iso.to_screen(centre.x, centre.y)
	var r := Rect2i(int(c.x - CW / 2), int(c.y - CH / 2 - 40), CW, CH)
	r = r.intersection(Rect2i(0, 0, img.get_width(), img.get_height()))
	img.get_region(r).save_png("%s/f%04d.png" % [d, k])
	var hs: Vector2 = xf * Iso.to_screen(h.world.x, h.world.y) - Vector2(r.position)
	var ts: Vector2 = (xf * Iso.to_screen(target.world.x, target.world.y) - Vector2(r.position)) if target != null and is_instance_valid(target) else Vector2(-1, -1)
	log.append({"k": k, "freeze": M.fx.freeze if M.fx != null else 0.0, "kick": h.get("_kick"), "zoom": xf.x.x, "hero": [hs.x, hs.y],
		"target": [ts.x, ts.y], "tlife": target.life if target != null and is_instance_valid(target) else 0.0, "hlog": (h.blow_log as Array).size() if h.blow_log is Array else 0,
		"hlife": h.life, "time_scale": Engine.time_scale,
		"trock": _rock_of(target), "tflash": float(target.get("_flash")) if target != null and is_instance_valid(target) else 0.0})


## (THE HIT KIT: how far the target's picture is rocked from its place this frame, game px; 0 where the kit is not)
func _rock_of(target) -> float:
	if target == null or not is_instance_valid(target) or target.get("rock_t") == null or float(target.rock_t) <= 0.0:
		return 0.0
	return (load("res://scripts/hit_kit.gd").rock_of(target) as Vector2).length() / 2.0


func _film(part: String, secs: float, target, start: Callable, between := Callable()) -> void:
	var d := "%s/%s" % [dir, part]
	DirAccess.make_dir_recursive_absolute(d)
	log = []
	var centre: Vector2 = (h.world + target.world) * 0.5 if target != null else h.world
	for k in 4:
		await _cap(d, k, centre, target)
		await M.get_tree().process_frame
	start.call()
	var k := 4
	var n := int(secs * 30.0)
	while k < n:
		if between.is_valid():
			between.call(k - 4)
		await _cap(d, k, centre, target)
		await M.get_tree().process_frame
		k += 1
	var f := FileAccess.open(d + "/log.json", FileAccess.WRITE)
	f.store_string(JSON.stringify({"part": part, "frames": log}))
	print("MEASUREFILM %s: %d frames" % [part, n])
	if M._arg("only") == "hitkit":
		_verdict(part)


func _hold(m) -> void:
	m.speed = 0.0
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9
	m.max_life = 1e6
	m.life = 1e6
	m._place()


func _hero(cls: String, talents: Array = []) -> void:
	M.set_class(cls, true)
	M._kit_look()
	h.loadout.set_level(20, true)
	h.loadout.limit = "cooldown"
	if not talents.is_empty():
		h.talents = talents
		h.talents_changed()
		h.arm()
	if h.kit != null:
		h.kit.limit_changed()
	M._w_put(h, 0, "front", [])
	h.loadout.refresh()
	M._w_reset(h)
	h.unhurt = true
	h.world = M._w_home
	h._place()
	h._turn(M._w_face)


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	M.loot.taught = true
	if M._touch != null:
		M._touch.on = M._touch.on
	var part: String = M._arg("part")
	if part in ["carve", "rough"]:
		await _foreman(part)
		return
	if part == "brute":
		await _brute()
		return
	var P: Array = M._w_pack
	var foe = P[0]
	var face: Vector2 = M._w_face
	var cls := {"wave": "mage", "punch3": "brawler"}.get(part, "warrior") as String
	await _hero(cls, ["warhammer"] if part == "smash" else [])
	for m in P:
		if m != foe:
			m.world = Vector2(-999, -999)
			m._place()
			_hold(m)
	match part:
		"wave":
			foe.world = M._w_home + face * 3.0
			_hold(foe)
			await M._wait(0.4)
			# (her tap aimed at it, as the kit aims a tap at the nearest: kit.gd _use_basic; a phone's aim help can put it elsewhere)
			await _film(part, 2.0, foe, func() -> void: h.kit._use_basic(foe.world))
		"strike":
			foe.world = M._w_home + face * 1.4
			_hold(foe)
			await M._wait(0.4)
			await _film(part, 1.6, foe, func() -> void: h.auto_attack = true)
		"smash":
			foe.world = M._w_home + face * 1.4
			_hold(foe)
			await M._wait(0.4)
			await _film(part, 1.8, foe, func() -> void: h.auto_attack = true)
		"punch3":
			foe.world = M._w_home + face * 1.4
			_hold(foe)
			await M._wait(0.4)
			# (three taps, as a player's, each the moment the last is taken from his queue: no more than three)
			var taps := [0]
			await _film(part, 3.2, foe, func() -> void: h.kit._press("tap", foe.world), func(_k: int) -> void:
				if h.kit.queue.is_empty() and taps[0] < 2:
					taps[0] += 1
					h.kit._press("tap", foe.world))


## The troll brute (floors 3 to 5: its minDepth) on floor 3, its slam (the rampage) landing on the hero held before it.
func _brute() -> void:
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 3))
	M.loot.derive()
	await M.go_to("floor3", "down")
	await M._wait(1.5)
	M.loot.taught = true
	if M.sight != null:
		M.sight.see_all()
	var b = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.kind == "brute" and not o.champion and not o.boss and (b == null or o.world.distance_to(h.world) < b.world.distance_to(h.world)):
			b = o
	if b == null:
		print("MEASUREFILM brute: none on floor 3")
		return
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o != b:
			o.world = Vector2(-400, -400)
			o.state = "sleep"
			o.speed = 0.0
			o._cd = 1e9
			o._place()
	# (open floor round it, the hero before it on the screen so its landing is seen, not hidden behind it: the first way with 3
	# tiles clear, the nearest the screen's straight down first)
	var way := Vector2(1, 1).normalized()
	var ways: Array = []
	for k in 16:
		ways.append(Vector2.RIGHT.rotated(TAU * k / 16.0))
	ways.sort_custom(func(a, b): return a.distance_to(Vector2(1, 1).normalized()) < b.distance_to(Vector2(1, 1).normalized()))
	for d in ways:
		var ok := true
		for j in range(1, 7):
			var q: Vector2 = b.world + d * (j * 0.5)
			if not M._monsters.clear(q.x, q.y, 0.45):
				ok = false
				break
		if ok:
			way = d
			break
	h.unhurt = true
	h.stats["dodge"] = 0.0
	h.world = b.world + way * 1.6
	h._place()
	h._turn(-way)
	b.max_life = 1e6
	b.life = 1e6
	b.speed = 0.0
	b.seen = true
	b.state = "chase"
	b._cd = 1e9
	h.blow_log = []
	# (its slam, the rampage: monster_moves.gd, begun as its own choosing begins it)
	var i := -1
	for k in b._moves.size():
		if b._moves[k]["id"] == "rampage":
			i = k
	await _film("brute", 3.8, b, func() -> void: b._start(i, h, b.world.distance_to(h.world)), func(_k: int) -> void:
		h.life = h.max_life)


## The Foreman on floor 6, on open ground; the hero before him; the move begun.
func _foreman(part: String) -> void:
	var C = load("res://scripts/check_foreman.gd").new()
	C.M = M
	C.h = h
	C.dir = dir
	FM.FOREMAN = true
	await C._trial("warrior")
	var at: Vector2 = C._open_ground()
	C._lay(at, Vector2(0, 1), false)
	if C.fm == null:
		print("MEASUREFILM %s: no foreman laid" % part)
		return
	if M.sight != null:
		M.sight.see_all()
	h.unhurt = true
	var face := Vector2(0, 1)
	var two := part == "rough"
	C._ready_him(at, face, two)
	h.world = at + face * (2.4 if part == "carve" else 2.0)
	h._place()
	C._whole()
	h.stats["dodge"] = 0.0
	await M._wait(0.5)
	C._ready_him(at, face, two)
	h.blow_log = []
	var fm = C.fm
	await _film(part, 2.0 if part == "carve" else 3.4, fm, func() -> void: fm.h2.start_act(fm, fm.h2.acts(), C._act_i(part), h), func(_k: int) -> void:
		h.life = h.max_life)


# --- THE HIT KIT'S CHECK (`--only=hitkit --part=<wave|strike|punch3|brute> --hitkit=0|1`): its numbers read from the film's own log ---

var lines := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	lines += 1
	if not ok:
		bad += 1
	print("HITKIT %s: %s" % ["ok" if ok else "FAIL", what])


## The frames a blow lands in: the target's life falling (a hero's blow), or the hero struck (a monster's).
func _hits(part: String) -> Array:
	var out: Array = []
	for k in range(1, log.size()):
		var f: Dictionary = log[k]
		var e: Dictionary = log[k - 1]
		if (part == "brute" and int(f["hlog"]) > int(e["hlog"])) or (part != "brute" and float(f["tlife"]) < float(e["tlife"])):
			out.append(k)
	return out


func _at(k: int, key: String, span: int, most := true) -> float:
	var v := 0.0
	for j in range(k, mini(k + span, log.size())):
		var x := float(log[j][key]) if log[j][key] != null else 0.0
		v = maxf(v, x) if most else x
	return v


func _moved(k: int, who: String, span: int) -> float:
	var a: Array = log[k - 1][who]
	var b: Array = log[mini(k + span, log.size() - 1)][who]
	return Vector2(b[0] - a[0], b[1] - a[1]).length() / 2.0


func _verdict(part: String) -> void:
	var K = load("res://scripts/hit_kit.gd")
	var on: bool = K.ON
	var hits := _hits(part)
	var said: Array = []
	for k in hits:
		said.append("frame %d: hold %.3f kick %.1f rock %.1f px thrown %.1f px flash %.2f" % [k, _at(k, "freeze", 2), _at(k, "kick", 2), _at(k, "trock", 4),
			_moved(k, "hero" if part == "brute" else "target", 10), _at(k, "tflash", 2)])
	print("HITKIT %s switch %s: %d hits; %s" % [part, "ON" if on else "OFF", hits.size(), "; ".join(said)])
	# (holds never chain: the frames each hold begins, none within 0.3 s, 9 frames, of the last)
	var starts: Array = []
	for k in range(1, log.size()):
		if float(log[k]["freeze"]) > 0.0 and float(log[k - 1]["freeze"]) <= 0.0:
			starts.append(k)
	var chained := false
	for j in range(1, starts.size()):
		if int(starts[j]) - int(starts[j - 1]) < 9:
			chained = true
	_line(not hits.is_empty(), "%s: the blow lands (%d hits)" % [part, hits.size()])
	if on:
		_line(not chained, "%s: holds never chain (holds begin at frames %s)" % [part, str(starts)])
	if hits.is_empty():
		return
	var k0: int = hits[0]
	match part:
		"wave":
			_line(on == is_equal_approx(_at(k0, "freeze", 2), 0.045), "the Wave's strike held 0.045 s with the switch on, none off (%.3f)" % _at(k0, "freeze", 2))
			_line(on == (_at(k0, "kick", 2) >= 2.2 - 0.01), "the Wave's strike kicked 2.2 on, less off (%.1f)" % _at(k0, "kick", 2))
			_line(on == (_at(k0, "trock", 4) >= 2.5), "the struck one rocked about 3 px on, not off (%.1f)" % _at(k0, "trock", 4))
		"strike":
			_line(on == (_at(k0, "trock", 4) >= 2.5), "the tap's struck one rocked about 3 px on, not off (%.1f)" % _at(k0, "trock", 4))
			_line(is_equal_approx(_at(k0, "freeze", 2), 0.045) and _at(k0, "kick", 2) >= 2.2 - 0.01, "the tap's own hold 0.045 s and kick 2.2 either way (%.3f, %.1f)" % [_at(k0, "freeze", 2), _at(k0, "kick", 2)])
		"punch3":
			_line(hits.size() >= 3, "three punches land (%d)" % hits.size())
			if hits.size() >= 3:
				for j in 2:
					var k: int = hits[j]
					_line(on == (is_equal_approx(_at(k, "freeze", 2), 0.045) and _at(k, "kick", 2) >= 2.2 - 0.01 and _at(k, "trock", 4) >= 2.5),
						"punch %d held 0.045 s, kicked 2.2, rocked, on; none of it off (%.3f, %.1f, %.1f)" % [j + 1, _at(k, "freeze", 2), _at(k, "kick", 2), _at(k, "trock", 4)])
				var k3: int = hits[2]
				_line(on == (is_equal_approx(_at(k3, "freeze", 2), 0.1) and _at(k3, "kick", 2) >= 3.6 - 0.01), "the hook held 0.1 s and kicked 3.6 on, not off (%.3f, %.1f)" % [_at(k3, "freeze", 2), _at(k3, "kick", 2)])
				_line(_moved(k3, "target", 10) > 5.0, "the hook throws the struck one either way (%.1f px)" % _moved(k3, "target", 10))
				_line(not on or _at(k3, "tflash", 2) >= 0.15, "the hook's struck one flashes white on (%.2f)" % _at(k3, "tflash", 2))
		"brute":
			var ks: int = hits[hits.size() - 1]
			_line(on == (is_equal_approx(_at(ks, "freeze", 2), 0.1) and _at(ks, "kick", 2) >= 4.0 - 0.01), "the slam held 0.1 s and kicked 4 on, not off (%.3f, %.1f)" % [_at(ks, "freeze", 2), _at(ks, "kick", 2)])
			_line(on == (_moved(ks, "hero", 10) >= 6.0), "the hero thrown about 8 px on, not off (%.1f px)" % _moved(ks, "hero", 10))
	print("HITKIT DONE %s switch %s: %d lines, %d failed" % [part, "ON" if on else "OFF", lines, bad])
