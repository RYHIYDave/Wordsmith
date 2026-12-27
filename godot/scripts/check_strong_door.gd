## THE STRONGHOLDS' DOORS, SEEN AND TRIED (act1/hold_gate.gd, act1/hold_hint.gd): `--only=strongdoor --floors=6 --shots=<dir> --strongdoor=1 --holdhint=1 --touch=1 --phone=1266x585`.
## On each floor named: its first stronghold come to without a rune and with one (the hint's lines, the guide's arrow), the altar touched with a finger, a rune laid and the door
## opened by finger, the opening pictured, he in its light, walked in by the thumb, out again; the floor kept, laid again and put back with the door open; the hint not back.
## `--film=1`: only the way to the altar, the opening and the walk in, for the movie writer. A line each, OK or WRONG; the last: STRONGDOOR DONE: N checks, M wrong.
extends "res://scripts/check_test_page.gd"

const Gate := preload("res://scripts/act1/hold_gate.gd")
var many := 0
var wrong := 0
var out := ""


func _ln(ok: bool, what: String) -> void:
	many += 1
	wrong += 0 if ok else 1
	print("STRONGDOOR %02d %s: %s" % [many, "OK" if ok else "WRONG", what])


func _still(f: int, name: String) -> void:
	if out == "":
		return
	# (drawn only for its pictures: it needs --fixed-fps; to be taken out if the game ever gets particles of the graphics card's own)
	RenderingServer.render_loop_enabled = true
	for i in 4:
		await _frame()
	await M._snap("%s/f%02d_%s.png" % [out, f, name])
	RenderingServer.render_loop_enabled = false


## A finger on the gear screen's own `action`; false: it is not there.
func _on_inv(action: String, arg = null) -> bool:
	for t in M._inv._hits:
		if str(t[1]) == action and (arg == null or str(t[2]) == str(arg)):
			var p: Vector2 = M._inv._to_screen((t[0] as Rect2).get_center()) + M._inv.position
			await _tap(p)
			await _go(0.25)
			return true
	return false


## (nobody else on the floor: what is tried is the door)
func _clear_out() -> void:
	M._monsters.horde = null
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			m.hide()
			m.queue_free()
	M._monsters.list.clear()


func _hint() -> String:
	var b: Dictionary = M.guide.banner(true)
	return str(b.get("sub", "")) if str(b.get("text", "")) == "STRONGHOLD" else ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	out = d
	h.unhurt = true
	var L = M.loot
	L.taught = true
	L.ring_lit = true
	L.quest_given = true
	h.walked = 99.0
	var film: bool = M._arg("film") == "1"
	RenderingServer.render_loop_enabled = film
	for f in Array((M._arg("floors") if M._arg("floors") != "" else "6,7,8,9,10").split(",")).map(func(x): return int(x)):
		await _floor(f, L, film)
	print("STRONGDOOR DONE: %d checks, %d wrong" % [many, wrong])


func _floor(f: int, L, film: bool) -> void:
	# (the level he is on, as the portal deals it, so that it is written and read as one: portal_run.gd)
	for D in [M.PortalRun.CARDS, M.PortalRun.BIG]:
		for id in D:
			if int(D[id]["floor"]) == f and id != "tusk":
				M.portal = {"level": 10 if D == M.PortalRun.BIG else 6, "card": id, "deck": [], "last": id}
	M.go_to("floor%d" % f, "down")
	await M._w_until(func(): return M.place == "floor%d" % f and not M._going, 30.0)
	await _go(1.0)
	var H = M.holds
	var q: Dictionary = H.hold(0)
	var G = H.gates[0] if not H.gates.is_empty() else null
	var gate := Vector2(float(q["gx"]), float(q["gy"]))
	var altar := Vector2(float(q["altar"]["x"]), float(q["altar"]["y"]))
	_ln(G != null, "floor %d, laying %s: its door and its light are there" % [f, str(M.look.anew.laying) if M.look.anew != null else "?"])
	if G == null:
		return
	L.words = {}
	_clear_out()
	h.world = M._spot_near(gate + Vector2(-1.0, 5.6), 0.8, h.world)
	h._place()
	await _go(2.5)
	if not film:
		var first: bool = not H.gates[0].main.guide.hold_hint.told().has("shut")
		if first:
			await _go(4.0)
			_ln(_hint().ends_with("Come back with a spare rune.") and M.guide.hold_hint.mark == null, "no rune in his bag: \"%s\"" % _hint())
			await _still(f, "0_shut_no_rune")
		L.words = {"fire": 1, "swift": 1, "power": 1}
		await _go(0.3)
		if first:
			_ln(_hint().contains("Burn a rune on the altar") and M.guide.hold_hint.mark == altar, "with one: \"%s\", the arrow at the altar" % _hint())
		await _still(f, "1_shut")
	L.words = {"fire": 1, "swift": 1, "power": 1}
	if film:
		await _film(H, G, gate)
		return
	# (the altar, by finger: he walks to it and it opens)
	await _tap((M._touch.to_view(altar) - Vector2(0, 10)) * 2.0)
	var told := ""
	var t := 0.0
	while t < 8.0 and not (M._inv.visible and M._inv.altar == 0):
		if _hint() != "" and H.altar_near() == 0:
			told = _hint()
		await _frame()
		t += 1.0 / 30.0
	_ln(M._inv.visible and M._inv.altar == 0, "the altar touched: he walks to it, its page is up (%.1f s)" % t)
	await _go(0.4)
	if not film:
		if f == 6:
			M._inv.toggle()
			await _go(0.6)
			told = _hint()
			_ln(told.begins_with("Every monster in there"), "at the altar: \"%s\"" % told)
			await _still(f, "2_altar")
			M._inv.open_altar(0, H)
			await _go(0.4)
		await _still(f, "3_page")
	var by := "by finger"
	# (the bag's own runes are touched as they lie; then the hollow; then the button)
	if not M._inv._pouch.is_empty():
		var r: Rect2 = M._inv._pouch[0]["r"]
		await _tap(M._inv._to_screen(r.get_center()) + M._inv.position)
		await _go(0.25)
	await _on_inv("altar_put", 0)
	if H.st[0]["words"].is_empty():
		by = "by the page's own call (what could be touched: %s)" % str(M._inv._hits.map(func(x): return [x[1], x[2]])).left(300)
		H.lay(0, "fire")
	_ln(H.st[0]["words"].size() == 1, "a rune laid (%s), %s" % [str(H.st[0]["words"]), by])
	await _on_inv("altar_open")
	_ln(H.st[0]["open"] and not M._inv.visible, "OPEN THE DOOR touched: the runes are taken, the page is shut")
	if not H.st[0]["open"]:
		H.open_door(0)
	if M._inv.visible:
		M._inv.toggle()
	var early: bool = G.stands_open()
	for w in [0.35, 0.75, 1.1, 1.75, 2.3, 3.0]:
		await M._w_until(func(): return G.t >= w, 8.0)
		await _still(f, "4_opening_%d" % int(w * 100.0))
	_ln(not early and G.stands_open(), "he can walk in once the leaves are open, not before")
	await _go(2.0)
	if f == 6 or not M.guide.hold_hint.told().has("open"):
		_ln(_hint().begins_with("Walk in."), "the door open: \"%s\"" % _hint())
	_ln(str(G.label().get("text", "")) == "STRONGHOLD", "its name is over it")
	await _still(f, "5_open")
	# (he in the light, and out of it)
	var lit := 0.0
	await _thumb_to(func(): return gate + Vector2(-0.1, 2.3), 6.0, func(): return h.world.distance_to(gate + Vector2(-0.1, 2.3)) < 0.35)
	await _go(0.8)
	lit = G.on(h.world)
	_ln(lit > 0.35 and G.on(gate + Vector2(-3.4, 1.0)) < 0.05, "the light on him before the door %.2f, beside it %.2f" % [lit, G.on(gate + Vector2(-3.4, 1.0))])
	await _still(f, "6_in_the_light")
	_ln(await _thumb_to(func(): return gate + Vector2(-0.1, 0.2), 6.0, func(): return H._going or H.inside == 0), "walked in by the thumb")
	await M._w_until(func(): return H.inside == 0 and not H._going, 5.0)
	await _go(1.0)
	_ln(H.inside == 0 and int(H.st[0]["wave"]) == 1 and _hint() == "", "in its hall, wave %d, no line of the hint" % int(H.st[0]["wave"]))
	var way: Dictionary = q["way"] if q.has("way") else q["inside"]
	await _thumb_to(func(): return Vector2(float(way["x"]) + float(way["w"]) / 2.0, float(way["y"]) + float(way["h"]) + 1.0), 9.0, func(): return H._going or H.inside < 0)
	await M._w_until(func(): return H.inside < 0 and not H._going, 5.0)
	await _go(1.2)
	_ln(H.inside < 0 and str(G.label().get("text", "")) == "STRONGHOLD" and G._shown == Gate.ANGLES.size() - 1, "out again: the door stands open, its name over it")
	_ln(_hint() == "", "and the hint does not come back")
	await _still(f, "7_out_again")
	# (written as the game writes it, the app gone, opened again: check_one_floor.gd _picked_up)
	var laying := str(M.look.anew.laying)
	var run: Dictionary = Save.run_of(M)
	run["keep"] = Keep.of(M)
	var text := JSON.stringify(run)
	M._build("town", "start")
	await _go(0.4)
	var back: Dictionary = JSON.parse_string(text)
	Save.restore_run(M, back)
	var kept: Dictionary = Keep.begin(M, back)
	M._build(str(kept.get("place", "town")), "start")
	await M._w_until(func(): return M.place == "floor%d" % f and not M._going, 30.0)
	var was: int = M.sfx.played.get("hold_door", 0)
	Keep.put_back(M, kept)
	_ln(str(M.look.anew.laying) == laying, "saved and opened again: the same laying, %s" % M.look.anew.laying)
	H = M.holds
	G = H.gates[0] if not H.gates.is_empty() else null
	_clear_out()
	await _go(1.5)
	_ln(G != null and str(G.label().get("text", "")) == "STRONGHOLD" and H.st[0]["open"] and G.stands_open() and G._shown == Gate.ANGLES.size() - 1 and int(M.sfx.played.get("hold_door", 0)) == was, "put back from what was kept: open at once, no sound, light and name there (%s)" % str(G.label().get("text", "") if G != null else ""))
	await _still(f, "8_put_back")
	# (one beaten: nothing of it is told any more)
	H.st[0]["won"] = true
	M.guide.banner(true)
	_ln(M.guide.hold_hint.told().size() == 3, "one beaten: all three lines are over")


## One opening for the movie writer: up to the altar, the runes given, back a step out of the light as it opens, then through it and in.
func _film(H, G, gate: Vector2) -> void:
	print("FILMFROM %d" % Engine.get_frames_drawn())
	var by := gate + Vector2(-1.6, 2.6)
	await _thumb_to(func(): return by, 2.5, func(): return h.world.distance_to(by) < 0.25)
	h.face = Vector2(0.7071, -0.7071)
	await _go(0.5)
	H.lay(0, "fire")
	H.open_door(0)
	await M._w_until(func(): return G.t > 4.8, 8.0)
	await _thumb_to(func(): return gate + Vector2(-0.3, 3.2), 4.0, func(): return h.world.distance_to(gate + Vector2(-0.3, 3.2)) < 0.35)
	await _go(1.3)
	await _thumb_to(func(): return gate + Vector2(-0.1, 0.2), 6.0, func(): return H._going or H.inside == 0)
	await _go(2.8)
	print("FILMTO %d" % Engine.get_frames_drawn())
