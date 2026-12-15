## CHECKS: FLOOR 10'S WAY IN TO ITS BOSS (act1/f10_gate.gd, F10_GATE): `--only=f10gate --shots=<dir> [--part=check|pics|look]`.
##   check (the default): the switch OFF, as today (the landing carries him over, nothing laid); ON, on each of floor 10's layings
##     (floor10v3 and its layings, and once as an endless level): the gate stands at its site, at the clearing's edge out from the
##     landing; the landing carries him nowhere; walked out along the causeway he is carried over only at its end, set down on the
##     jetty facing the stone; back from the jetty's end he is set down on the causeway facing the clearing, not carried again at
##     once, and walks back through the gate; not carried back in the middle of the fight; no monster may stand on it. One line each,
##     "F10GATE NN OK|WRONG: ...", and at the end "F10GATE: N checks, M wrong".
##   pics: the pictures for him at the screen's size (floor10v3): the clearing today, the gate as he comes up to it, on the causeway,
##     set down on the jetty; the going over filmed, ten frames a second, switch off and switch on.
extends RefCounted

const Gate := preload("res://scripts/act1/f10_gate.gd")
const Iso := preload("res://scripts/iso.gd")
const F := preload("res://scripts/act1/colossus_fight.gd")

var M
var h
var dir := ""
var n := 0
var bad: Array = []
const LAYINGS := ["floor10v3", "floor10v3_n1", "floor10v3_n3", "floor10v3_n4"]


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("F10GATE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## Floor 10 laid as `laying` the next time he comes onto it (check_f10walk.gd _keep_laying).
func _keep_laying(laying: String) -> void:
	var NF = preload("res://scripts/new_floor.gd")
	NF.on = laying != "floor10v3"
	if NF.on:
		M.visit_keep = {"place": "floor10", "seed": 1, "layout": laying}


func _quiet() -> void:
	M.loot.offer = ""
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	if M._hud != null:
		M._hud.card = {}
		M._hud.floor_card = {}
	if M.guide != null:
		M.guide._speak = {}


func _clear_monsters() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.boss:
			m.visible = false
			m.queue_free()
			M._monsters.list.erase(m)


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _go(laying: String) -> void:
	_quiet()
	_keep_laying(laying)
	M.go_to("floor10", "start")
	await M._wait(3.0)
	_clear_monsters()
	M.sight.see_all()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	M.loot.taught = true
	M.loot.ring_lit = true
	M.visit_roll = false
	var part: String = M._arg("part")
	if part == "look":
		await _look()
		return
	if part == "pics":
		await _pics()
		return
	await _checks()
	print("F10GATE: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])


## Him walked toward `to` by the stick (screen direction), up to `limit` seconds, until within 0.4 of it or carried (a jump of more than
## 3 tiles in a frame): {"reached", "carried", "t"}. `shots`: a frame kept every `every` frames, named `<shots>_NNN`.
func _walk(to: Vector2, limit: float, shots := "", every := 3, after := 0.0) -> Dictionary:
	var t := 0.0
	var k := 0
	var carried := false
	var reached := false
	var since := -1.0
	# (hands off, as a film walks him (hero.gd scene_pace): with the touch controls on, the stick's own way is written over auto_dir
	# each frame otherwise)
	h.scene_pace = 1.0
	while t < limit:
		var was: Vector2 = h.world
		var want: Vector2 = (to - h.world).normalized() if not carried else Vector2(-0.70710678, -0.70710678)
		h.auto_dir = Iso.to_screen(want.x, want.y).normalized()
		if M.loot.offer != "" or M._inv.visible:
			_quiet()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if shots != "" and k % every == 0:
			await _shot("%s_%03d" % [shots, k / every])
		k += 1
		if OS.has_environment("WS_F10GATE_SAY") and k % 15 == 1:
			print("F10GATE step %d: at %s auto %s processing %s pace %s paused %s riding %s alive %s mode %s" % [k, h.world, h.auto_dir, h.is_processing(), h.get("scene_pace"), M.get_tree().paused, h.get("_riding"), h.alive, h.process_mode])
		if h.world.distance_to(was) > 3.0:
			carried = true
			since = t
		if carried and since >= 0.0 and t - since >= after:
			break
		if not carried and h.world.distance_to(to) < 0.4:
			reached = true
			if after <= 0.0:
				break
	h.auto_dir = Vector2.ZERO
	h.scene_pace = 0.0
	if OS.has_environment("WS_F10GATE_SAY"):
		print("F10GATE walk to %s: now %s, reached %s carried %s t %.1f" % [to, h.world, reached, carried, t])
	return {"reached": reached, "carried": carried, "t": t}


## Him still, waiting `s` seconds (the curtain or the mist up and gone).
func _still(s: float) -> void:
	h.auto_dir = Vector2.ZERO
	await M._wait(s)


func _on_stone() -> bool:
	return M.stone != null and M.stone.on_stone()


func _fight_of():
	var b = M.stone._boss() if M.stone != null else null
	return b.h2.a1.get("fight") if b != null and b.h2 != null else null


## THE CHECKS.
func _checks() -> void:
	# OFF: as today
	Gate.arg = 0
	await _go("floor10v3")
	var L: Vector2 = Vector2(M.map.landing["x"], M.map.landing["y"])
	_line(M.map.f10gate == null and M.f10gate == null and M.map.keep_off == null, "OFF: nothing of it laid on floor 10 (floor10v3)")
	h.world = L + Vector2(2.5, 2.5)
	await _still(0.3)
	var r := await _walk(L, 4.0, "", 3, 1.0)
	await _still(0.6)
	_line(r["carried"] and _on_stone(), "OFF: walked to the landing he is carried over to the stone, as today")
	# ON: each laying
	Gate.arg = 1
	for laying in LAYINGS:
		await _go(laying)
		await _laying_checks(laying)
	# ON: an endless level laid on floor 10
	M.in_endless = true
	await _go("floor10v3")
	_line(M.map.f10gate != null and M.f10gate != null, "ON, an endless level on floor 10 (%s): the gate laid" % M.files_of("floor10"))
	M.in_endless = false
	Gate.arg = -1


func _laying_checks(laying: String) -> void:
	var S = M.map.f10gate
	var L: Vector2 = Vector2(M.map.landing["x"], M.map.landing["y"])
	if S == null or M.f10gate == null:
		_line(false, "ON, %s: the gate laid" % laying)
		return
	var edge: float = (S.gate - L).length()
	# (the gate at the clearing's edge: its middle on the clearing's ground, ground no farther out along the way)
	var ground_in: bool = M.map.tile(floori(S.gate.x), floori(S.gate.y)) == 1 and S.made[floori(S.gate.y) * M.map.w + floori(S.gate.x)] == 0
	if OS.has_environment("WS_F10GATE_SAY"):
		print("F10GATE site %s: gate %s tile %d made %d, its node at %s, landing %s" % [laying, S.gate, M.map.tile(floori(S.gate.x), floori(S.gate.y)), S.made[floori(S.gate.y) * M.map.w + floori(S.gate.x)], M.f10gate.gate.position, L])
	_line(ground_in and edge > 2.0 and M.f10gate.gate.position.distance_to(Vector2((S.gate.x - S.gate.y) * 32.0, (S.gate.x + S.gate.y) * 16.0)) < 0.5,
		"ON, %s: the gate stands at its site, %.1f tiles out from the landing at the clearing's edge, %d tiles made causeway" % [laying, edge, S.made_n])
	# (nothing of the floor's own on the causeway: no other ground in its way)
	var other := 0
	for k in 40:
		var p: Vector2 = S.at(1.0 + float(k) * (S.len - 1.5) / 39.0)
		var i: int = floori(p.y) * M.map.w + floori(p.x)
		if S.made[i] == 0:
			other += 1
	_line(other == 0, "ON, %s: the causeway lies all over the water it was laid on (%d of 40 points on ground of the floor's own)" % [laying, other])
	# the landing carries him nowhere
	h.world = L + Vector2(2.0, 2.0)
	await _still(0.3)
	var r := await _walk(L, 3.0)
	await _still(0.5)
	_line(not r["carried"] and not _on_stone(), "ON, %s: walked to the landing he is carried nowhere" % laying)
	# out through the gate, along the causeway: not carried before its end
	var mid: Vector2 = S.at(S.len * 0.5)
	r = await _walk(mid, 8.0)
	_line(r["reached"] and not r["carried"] and S.on_deck(h.world), "ON, %s: through the gate and halfway out along the causeway, on its deck, not carried" % laying)
	# at its end: carried over, set down on the jetty facing the stone
	r = await _walk(S.at(S.len + 1.0), 6.0, "", 3, 0.2)
	await _still(Gate.MIST_OUT + 0.4)
	var face_ok: bool = h.face.dot(Gate.ALONG) > 0.9
	_line(r["carried"] and _on_stone() and face_ok, "ON, %s: at the causeway's end carried over, set down on the stone's jetty facing the stone (on it %s, facing %s)" % [laying, _on_stone(), h.face])
	# back from the jetty's far end, before the fight: on the causeway, facing the clearing, not carried again at once
	var st = M.stone
	var back_to: Vector2 = F.stone_to_world(st.stone, F.STONE["w"] / 2.0, F.STONE["d"] + F.JETTY["out"] + 0.8)
	var f = _fight_of()
	var was_mode = f.mode if f != null else null
	if f != null:
		f.mode = "idle"
	r = await _walk(back_to, 5.0)
	await _still(1.2)
	var s: float = S.along(h.world)
	_line(r["carried"] and S.on_deck(h.world) and absf(s - (S.len - Gate.BACK_AT)) < 0.6 and h.face.dot(-Gate.ALONG) > 0.9 and not _on_stone(),
		"ON, %s: back from the jetty's end set down on the causeway %.1f tiles from its end, facing the clearing, not carried again" % [laying, S.len - s])
	r = await _walk(S.at(-2.0), 8.0)
	_line(r["reached"] and not r["carried"], "ON, %s: walked back through the gate into the clearing (stopped at %.1f along)" % [laying, S.along(h.world)])
	# not carried back in the middle of the fight
	r = await _walk(S.at(S.len + 1.0), 8.0, "", 3, 0.2)
	await _still(Gate.MIST_OUT + 0.4)
	if f != null:
		f.mode = "fight"
	r = await _walk(back_to, 3.0)
	await _still(0.8)
	_line(f != null and not r["carried"] and _on_stone(), "ON, %s: in the middle of the fight the jetty's end carries him nowhere" % laying)
	if f != null:
		f.mode = was_mode if was_mode != null else "idle"
	# no monster on it
	var blocked := 0
	for k in 10:
		if not M._monsters.clear(S.at(1.0 + k * 1.1).x, S.at(1.0 + k * 1.1).y, 0.35):
			blocked += 1
	var free_in: bool = M._monsters.clear(S.at(-2.5).x, S.at(-2.5).y, 0.35)
	_line(blocked == 10 and free_in, "ON, %s: no monster may stand on the causeway (%d of 10 points held), the clearing as before" % [laying, blocked])
	# the gate's stones hold him off
	var held: bool = not M.map.fits(S.at(0.0, S.stone_out).x, S.at(0.0, S.stone_out).y, 0.3)
	_line(held, "ON, %s: the gate's stones stand solid" % laying)


## THE PICTURES (floor10v3, the screen's size).
func _pics() -> void:
	# OFF: the clearing today, and the going over filmed
	Gate.arg = 0
	await _go("floor10v3")
	var L: Vector2 = Vector2(M.map.landing["x"], M.map.landing["y"])
	h.world = L + Vector2(2.6, 2.6)
	await _still(0.5)
	await _shot("1_today_the_clearing")
	await _walk(L, 4.0, "5_strip_off", 3, 1.6)
	await _still(0.8)
	await _shot("1_today_set_down_on_the_jetty")
	# ON
	Gate.arg = 1
	await _go("floor10v3")
	var S = M.map.f10gate
	print("F10GATE PICS: laid %s, look %s, paused %s, hero %s alive %s" % [S, M.f10gate, M.get_tree().paused, h.world, h.alive])
	h.world = L + Vector2(1.5, 1.5)
	await _still(0.5)
	await _walk(S.at(-2.2), 4.0)
	await _still(0.3)
	await _shot("2_on_the_gate_as_he_comes_up")
	await _walk(S.at(S.len * 0.45), 6.0)
	await _still(0.2)
	await _shot("3_on_the_causeway")
	await _walk(S.at(S.len - 3.0), 4.0)
	await _walk(S.at(S.len + 1.0), 6.0, "5_strip_on", 3, 1.6)
	await _still(0.6)
	await _shot("4_on_set_down_on_the_jetty")
	Gate.arg = -1


## THE CLEARING AS IT IS: him set a few tiles off the landing, looking.
func _look() -> void:
	for laying in LAYINGS:
		await _go(laying)
		var L: Vector2 = Vector2(M.map.landing["x"], M.map.landing["y"])
		for off in [Vector2(-3, -3), Vector2(3, 3), Vector2(4, -4), Vector2(-4, 4)]:
			h.world = L + off
			await M._wait(0.6)
			await _shot("look_%s_%d_%d" % [laying, int(off.x), int(off.y)])
		print("F10GATE LOOK %s: the landing %s, the stone %s" % [laying, L, Vector2(M.map.stone["cx"], M.map.stone["cy"])])
