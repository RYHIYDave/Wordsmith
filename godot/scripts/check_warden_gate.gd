## THE WARDEN'S GATE (act1/warden_gate.gd, warden_anew.gd). `--only=wardengate --wardenanew=1 --prisonanew=1 --shots=<dir> --phone=1266x585 --touch=1`;
## `WS_LAYING`: the laying of the floor. `WS_WG`:
##   check   from the farthest place of either half the hero is walked to the door at his own pace, both times' length of the red, the gate really down:
##           how much is left as he is through; and that nobody and nothing gets past the bars. Lines WARDENGATE, the last WARDENGATE OK or WRONG.
##   play    a hero played through one gate: in from six tiles, a blow or two, the slam stepped out of, the gate; the Warden baited twice, the door, he
##           late; struck as he lies (with --write-movie a film). `WS_WG_SECS`, `WS_WG_LIFE` (his life as it begins, a share).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/act1/warden_anew.gd")
const Hall := preload("res://scripts/act1/warden2_hall.gd")

var M
var h
var b
var g


class Late extends Node:
	var M

	func _ready() -> void:
		process_priority = 10000

	func _process(_dt: float) -> void:
		if M._touch != null:
			M._touch.on = true


func _to_hall(cls: String) -> bool:
	h.walked = 1e6
	M.loot.taught = true
	M.loot.ring_lit = true
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	M.way_depth = 1
	await M.go_to("floor1", "down")
	while M._going:
		await M.get_tree().process_frame
	b = M._d_boss()
	if b == null or Hall.plan().is_empty():
		print("WARDENGATE no Warden here")
		return false
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != b:
			M._monsters.list.erase(m)
			m.queue_free()
	print("WARDENGATE laying %s, %s, figure %s, life %.0f, hero %.0f" % [preload("res://scripts/new_floor.gd").pick.get("floor1", ""), str(cls), b.art.name, b.max_life, h.max_life])
	return true


func _frame() -> float:
	await M.get_tree().process_frame
	return M.get_process_delta_time()


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	if not await _to_hall(M._arg("cls")):
		return
	# (the player here is no thumb on the glass: the touch stick is off for him while he plays, and on for the words on the screen, the phone's)
	var late := Late.new()
	late.M = M
	M.add_child(late)
	M._hud.process_priority = 10001
	var hands := func() -> void: if M._touch != null: M._touch.on = false
	M.get_tree().process_frame.connect(hands)
	M.get_tree().physics_frame.connect(hands)
	if OS.get_environment("WS_WG") == "play":
		await _play()
	else:
		await _check()


# --- the check ---

func _check() -> void:
	var wrong := 0
	h.practice = true
	var P := Hall.plan()
	h.world = Vector2(P["room"][0], P["room"][1]) + Vector2(P["room"][2], P["room"][3]) / 2.0
	b.world = h.world + Vector2(-3, 0)
	b.waits = false
	b.wake_up()
	for i in 240:
		await _frame()
		g = b.h2.gate
		if g != null:
			break
	if g == null:
		print("WARDENGATE he does not wake: ", b.state, " WRONG")
		return
	b.h2.act = null
	b.set_process(false)
	M._monsters.set_process(false)
	var mp = M.map
	var shut := 0
	for x in range(int(g.room.position.x), int(g.room.end.x)):
		if not mp.walkable(x, g.row):
			shut += 1
	print("WARDENGATE hall %s, the gate along row %d, its door at %s, %d of its row not floor before it falls" % [str(g.room), g.row, str(g.door), shut])
	for side in [1, -1]:
		# (the farthest place of this half from the other side of the door)
		var out: Vector2 = g.door + Vector2(0, -2.0 * side)
		h.world = g.door + Vector2(0, 3.0 * side)
		b.world = g.door + Vector2(1.0, -4.0 * side)
		g.begin()
		var waited := 0.0
		while g.phase != "red":
			waited += await _frame()
			if waited > 4.0:
				print("WARDENGATE the gate does not fall: %s, paused %s, hero alive %s, at %s  WRONG" % [g.phase, M.get_tree().paused, h.alive, h.world - g.room.position])
				return
		var f: PackedInt32Array = M._monsters.flow_to(out)
		var far := Vector2.ZERO
		var most := -1
		for y in range(int(g.red.position.y), int(g.red.end.y)):
			for x in range(int(g.red.position.x), int(g.red.end.x)):
				var c := f[y * mp.w + x]
				if c > most:
					most = c
					far = Vector2(x + 0.5, y + 0.5)
		# (a body cannot get through the bars anywhere but at the door)
		var past := 0
		for x in range(int(g.room.position.x), int(g.room.end.x)):
			var ok: bool = mp.fits(x + 0.5, g.row + 0.5, 0.3)
			if ok != (absf(x + 0.5 - g.door.x) < 1.0) or (ok and not mp.open_at(x, g.row)):
				past += 1
				print("WARDENGATE at the gate's tile %d: %s" % [x, "open" if ok else "shut"])
		for secs in [g.RED_FIRST, g.RED]:
			h.world = far
			h._knock_t = 0.0
			g.t = 0.0
			g.phase = "red"
			g.times = 0 if secs == g.RED_FIRST else 1
			var t := 0.0
			while t < secs - 0.05 and (h.world.y - g.row - 0.5) * side > 0.2:
				var way: Vector2 = M._monsters.flow_dir(h.world, f)
				h.auto_dir = _thumb(way)
				t += await _frame()
			h.auto_dir = Vector2.ZERO
			var left: float = secs - t
			var bad := left < 0.5
			if bad:
				print("WARDENGATE he is at ", h.world - g.room.position, " held ", h.scene_on, " ", h.scene_after, " root ", h.root_t, " alive ", h.alive, " act ", h._act, " process ", h.is_processing(), " paused ", M.get_tree().paused, " way ", M._monsters.flow_dir(h.world, f), " pace ", h.walk_pace())
			print("WARDENGATE %s half, from its farthest place %s (%.1f tiles): %.2f s to be through, %.2f s of %.1f to spare%s" % ["near" if side > 0 else "far", str(far - g.room.position), most / 10.0, t, left, secs, "  WRONG" if bad else ""])
			wrong += 1 if bad else 0
		if past > 0:
			wrong += 1
			print("WARDENGATE %d tiles of the gate WRONG" % past)
		# (the smash: on him it is as much as it says)
		h.practice = false
		h._knock_t = 0.0
		h.world = far
		h.life = h.max_life
		h.barrier = 0.0
		g.t = g.red_secs() - 0.05
		g.phase = "red"
		h.last_blow = {}
		while g.phase == "red":
			await _frame()
		await _frame()
		var share: float = float(h.last_blow.get("dmg", 0.0)) / h.max_life
		await _frame()
		print("WARDENGATE under it the hero loses %.0f%%" % (share * 100.0))
		wrong += 1 if share > 0.3 or share < 0.25 else 0
		h.practice = true
		while g.phase != "none":
			await _frame()
		for x in range(int(g.room.position.x), int(g.room.end.x)):
			if mp.shut[g.row * mp.w + x] != 0 and mp.walkable(x, g.row):
				wrong += 1
	wrong += await _others()
	print("WARDENGATE %s" % ("OK" if wrong == 0 else "%d WRONG" % wrong))


## Left alone he makes the door himself from where he strikes it; one of his dead under the points is gone, one beyond the gate is not; no shot passes.
func _others() -> int:
	var wrong := 0
	var mgr = M._monsters
	h.practice = true
	h.world = g.door + Vector2(3.0, 5.0)
	b.world = g.door + Vector2(-4.0, 5.0)
	g.times = 1
	b.set_process(true)
	mgr.set_process(true)
	b.life = b.max_life
	b.h2.act = {"id": "gate", "t": 0.0}
	b.state = "act"
	b.h2.wait = 99.0
	while g.phase != "red":
		await _frame()
	h.world = g.door + Vector2(4.0, -6.0)
	var from: float = g.way_to_door(b.world)
	var under = mgr.call_up("skeleton", g.door + Vector2(-6.0, 6.0), 900, Vector2(1, 0))
	var past = mgr.call_up("skeleton", g.door + Vector2(-6.0, -6.0), 901, Vector2(1, 0))
	for m in [under, past]:
		if m != null:
			m.set_process(false)
	var bar := Vector2(g.door.x + 4.5, g.row + 0.5)
	var shot: bool = h.shot_clear(bar.x, bar.y) or mgr.clear(bar.x, bar.y, 0.1, true)
	print("WARDENGATE a shot %s the bars" % ("passes  WRONG" if shot else "does not pass"))
	wrong += 1 if shot else 0
	Anew.told.clear()
	while g.phase == "red":
		h.world = g.door + Vector2(4.0, -6.0)
		await _frame()
	var out: bool = Anew.told.any(func(e): return e[1] == "he is out of it")
	print("WARDENGATE left alone, %.1f tiles from the door as it goes red, he is %s" % [from, "out in time" if out else "under it  WRONG"])
	wrong += 0 if out else 1
	await _frame()
	var ok: bool = under != null and past != null and (not is_instance_valid(under) or under.dead) and is_instance_valid(past) and not past.dead
	print("WARDENGATE one of his dead under it is %s, one beyond the gate %s%s" % ["gone" if not is_instance_valid(under) or under == null or under.dead else "there", "gone" if past == null or not is_instance_valid(past) or past.dead else "there", "" if ok else "  WRONG"])
	return wrong + (0 if ok else 1)


## A way on the floor as the thumb has it.
func _thumb(way: Vector2) -> Vector2:
	if way == Vector2.ZERO:
		return way
	var s := Vector2(way.x - way.y, (way.x + way.y) * 0.5)
	return s.normalized()


# --- played ---

func _play() -> void:
	seed(int(OS.get_environment("WS_WG_SEED")) if OS.has_environment("WS_WG_SEED") else 11)
	var secs := float(OS.get_environment("WS_WG_SECS")) if OS.has_environment("WS_WG_SECS") else 28.0
	M._monsters.set_process(true)
	var P := Hall.plan()
	var o := Vector2(P["room"][0], P["room"][1])
	b.world = o + Vector2(9.5, 17.5)
	b.max_life *= float(OS.get_environment("WS_WG_BIG")) if OS.has_environment("WS_WG_BIG") else 1.0
	b.waits = false
	b.life = b.max_life * (float(OS.get_environment("WS_WG_LIFE")) if OS.has_environment("WS_WG_LIFE") else 0.8)
	h.world = o + Vector2(15.8, 19.4)
	h.life = h.max_life
	b.wake_up()
	b.h2.look = (h.world - b.world).normalized()
	M._hud.floor_card = {}
	var t := 0.0
	var baits := 0
	var was = null
	var stay := 0.0
	# (his name's card and his first word gone by)
	var w := 0.0
	while w < float(OS.get_environment("WS_WG_WAIT")) if OS.has_environment("WS_WG_WAIT") else false:
		b.h2.act = null
		b.h2.wait = 0.6
		b.world = o + Vector2(9.5, 17.5)
		w += await _frame()
	var film: bool = OS.get_environment("WS_WG_FILM") == "1"
	var n := 0
	var heard := {}
	var sounds: Array = []
	for k in M.sfx.played:
		heard[k] = M.sfx.played[k]
	print("WARDENGATE BEGIN ", Engine.get_process_frames())
	Anew.told.clear()
	var c0: float = b.h2.clock
	while t < secs:
		if film:
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/f%04d.png" % [M._arg("shots"), n])
			n += 1
		var dt: float = await _frame()
		t += dt
		for k in M.sfx.played:
			if int(M.sfx.played[k]) != int(heard.get(k, 0)):
				heard[k] = M.sfx.played[k]
				sounds.append({"t": snappedf(t, 0.01), "name": k, "file": M.sfx.last_player.stream.resource_path.get_file() if M.sfx.last_player != null else "", "db": snappedf(M.sfx.last_player.volume_db, 0.1), "who": "warden" if k in ["heavyKick", "f3_chains", "gate_fall", "colossus_tentacle_slam", "f5_winch"] else "hero"})
		if g == null:
			g = b.h2.gate
			if g == null:
				continue
		var act = b.h2.act
		if act != was:
			if act != null and act["id"] == "slam" and g.phase == "red":
				baits += 1
			was = act
		var to: Vector2 = b.world - h.world
		var d := to.length()
		var way := Vector2.ZERO
		h.auto_attack = false
		if g.phase == "red" and g.is_red(h.world):
			var out: Vector2 = g.door + Vector2(0.2, -2.6 * g.side)
			var f: PackedInt32Array = M._monsters.flow_to(out)
			var need: float = f[floori(h.world.y) * M.map.w + floori(h.world.x)] / 10.0 / 4.6
			var left: float = g.red_secs() - g.t
			if left < need + 0.45 or baits >= 2 and not (act != null and act["id"] == "slam" and act["t"] < 0.8):
				way = M._monsters.flow_dir(h.world, f)
			else:
				way = _dance(act, to, d, 2.3)
		elif g.phase in ["red", "down"]:
			# (through: a few steps on, and round to look)
			var out: Vector2 = g.door + Vector2(-1.4, -3.4 * g.side)
			way = (out - h.world).normalized() if out.distance_to(h.world) > 0.3 and g.phase == "red" else Vector2.ZERO
			if way == Vector2.ZERO:
				h.face = to / maxf(d, 0.01)
		elif g.phase == "rise" and g.t < 0.5:
			pass
		else:
			way = _dance(act, to, d, 1.6)
			# (beside him on the screen, not before him)
			if not (act != null and act["id"] == "slam" and act["t"] > 0.3 and act["t"] < 0.8):
				var by: Vector2 = b.world + Vector2(1.15, -1.15) * (1.0 if to.y - to.x > 0.0 else -1.0)
				if d < 3.2:
					way = (by - h.world).normalized() if by.distance_to(h.world) > 0.35 else Vector2.ZERO
			if way == Vector2.ZERO and d < 2.3 and not (act != null and act["id"] in ["slam", "gate"] and act["t"] < 0.8):
				h.face = to / maxf(d, 0.01)
				h.auto_attack = true
		h.auto_dir = _thumb(way)
	h.auto_dir = Vector2.ZERO
	if film:
		FileAccess.open("%s/sounds.json" % M._arg("shots"), FileAccess.WRITE).store_string(JSON.stringify(sounds, " "))
	for e in Anew.told:
		print("WARDENGATE %.1f  %s" % [e[0] - c0, e[1]])
	print("WARDENGATE the hero at %.0f%% of his life, the Warden at %.0f%%" % [h.life / h.max_life * 100.0, b.life / b.max_life * 100.0])
	print("WARDENGATE DONE")


## Near him, and out from under the stone as it hangs.
func _dance(act, to: Vector2, d: float, near: float) -> Vector2:
	if act != null and act["id"] == "slam" and act["t"] > 0.3 and act["t"] < 0.8:
		var look: Vector2 = b.h2.look
		var side := look.cross(-to)
		var way := Vector2(-look.y, look.x) * (1.0 if side >= 0.0 else -1.0)
		if not M._monsters.clear(h.world.x + way.x * 1.2, h.world.y + way.y * 1.2, 0.3):
			way = -way
		return way
	if d > near:
		return M._monsters.flow_dir(h.world, M._monsters.flow_to(b.world)) if d > 2.5 else to / d
	return Vector2.ZERO
