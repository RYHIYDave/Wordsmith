## THE STRONGHOLDS' DOORS, SEEN AND TRIED (act1/hold_gate.gd, act1/hold_hint.gd): `--only=strongdoor --floors=6 --shots=<dir> --strongdoor=1 --holdhint=1 --touch=1 --phone=1266x585`.
## On each floor named: its first stronghold come to without a rune and with one (the hint's lines, the guide's arrow), the altar touched with a finger, a rune laid and the door
## opened by finger, the opening pictured, he in its light, walked in by the thumb, out again; the floor kept, laid again and put back with the door open; the hint not back.
## `--film=1`: only the way to the altar, the opening and the walk in, for the movie writer. A line each, OK or WRONG; the last: STRONGDOOR DONE: N checks, M wrong.
extends "res://scripts/check_test_page.gd"

const Gate := preload("res://scripts/act1/hold_gate.gd")
const Keep := preload("res://scripts/floor_keep.gd")
var n := 0
var wrong := 0
var out := ""


func _ln(ok: bool, what: String) -> void:
	n += 1
	wrong += 0 if ok else 1
	print("STRONGDOOR %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _shot(f: int, name: String) -> void:
	if out != "":
		await M._snap("%s/f%02d_%s.png" % [out, f, name])


## A finger on the gear screen's own `action`; false: it is not there.
func _on_inv(action: String, arg = null) -> bool:
	for t in M._inv._hits:
		if str(t[1]) == action and (arg == null or str(t[2]) == str(arg)):
			var p: Vector2 = M._inv._to_screen((t[0] as Rect2).get_center()) + M._inv.position
			await _tap(p)
			await _go(0.25)
			return true
	return false


func _clear_out(at: Vector2, r: float) -> void:
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_to(at) < r:
			m.hurt(1e9)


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
	var film: bool = M._arg("film") == "1"
	for f in Array((M._arg("floors") if M._arg("floors") != "" else "6,7,8,9,10").split(",")).map(func(x): return int(x)):
		await _floor(f, L, film)
	print("STRONGDOOR DONE: %d checks, %d wrong" % [n, wrong])


func _floor(f: int, L, film: bool) -> void:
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
	_clear_out(gate, 22.0)
	h.world = M._spot_near(gate + Vector2(-1.0, 5.6), 0.8, h.world)
	h._place()
	await _go(2.5)
	if not film:
		var first: bool = not H.gates[0].main.guide.hold_hint.told().has("shut")
		if first:
			await _go(4.0)
			_ln(_hint().ends_with("Come back with a spare rune.") and M.guide.hold_hint.mark == null, "no rune in his bag: \"%s\"" % _hint())
			await _shot(f, "0_shut_no_rune")
		L.words = {"fire": 1, "swift": 1, "power": 1}
		await _go(0.3)
		if first:
			_ln(_hint().contains("Burn a rune on the altar") and M.guide.hold_hint.mark == altar, "with one: \"%s\", the arrow at the altar" % _hint())
		await _shot(f, "1_shut")
	L.words = {"fire": 1, "swift": 1, "power": 1}
	# (the altar, by finger: he walks to it and it opens)
	await _tap(M._touch.to_view(altar) - Vector2(0, 10))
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
			await _shot(f, "2_altar")
			M._inv.open_altar(0, H)
			await _go(0.4)
		await _shot(f, "3_page")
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
	if film:
		await M._w_until(func(): return G.t > 3.1, 8.0)
		await _thumb_to(func(): return gate + Vector2(-0.2, 1.4), 6.0, func(): return h.world.distance_to(gate + Vector2(-0.2, 1.4)) < 0.4)
		await _thumb_to(func(): return gate + Vector2(-0.2, 0.2), 5.0, func(): return H._going or H.inside == 0)
		await _go(3.0)
		return
	var early: bool = G.stands_open()
	for w in [0.35, 0.75, 1.1, 1.75, 2.3, 3.0]:
		await M._w_until(func(): return G.t >= w, 8.0)
		await _shot(f, "4_opening_%d" % int(w * 100.0))
	_ln(not early and G.stands_open(), "he can walk in once the leaves are open, not before")
	await _go(2.0)
	if f == 6 or not M.guide.hold_hint.told().has("open"):
		_ln(_hint().begins_with("Walk in."), "the door open: \"%s\"" % _hint())
	_ln(str(G.label().get("text", "")) == "STRONGHOLD", "its name is over it")
	await _shot(f, "5_open")
	# (he in the light, and out of it)
	var lit := 0.0
	await _thumb_to(func(): return gate + Vector2(-0.1, 2.3), 6.0, func(): return h.world.distance_to(gate + Vector2(-0.1, 2.3)) < 0.35)
	await _go(0.8)
	lit = G.on(h.world)
	_ln(lit > 0.35 and G.on(gate + Vector2(-3.4, 1.0)) < 0.05, "the light on him before the door %.2f, beside it %.2f" % [lit, G.on(gate + Vector2(-3.4, 1.0))])
	await _shot(f, "6_in_the_light")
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
	await _shot(f, "7_out_again")
	# (the floor kept, laid again, put back)
	var kept: Dictionary = JSON.parse_string(JSON.stringify(Keep.of(M)))
	M.go_to("town", "start")
	await M._w_until(func(): return M.place == "town" and not M._going, 30.0)
	await _go(0.5)
	M.go_to("floor%d" % f, "down")
	await M._w_until(func(): return M.place == "floor%d" % f and not M._going, 30.0)
	var was: int = M.sfx.played.get("hold_door", 0)
	Keep.put_back(M, kept)
	H = M.holds
	G = H.gates[0] if not H.gates.is_empty() else null
	h.world = M._spot_near(gate + Vector2(-1.0, 4.0), 0.8, h.world)
	h._place()
	_clear_out(gate, 22.0)
	await _go(1.5)
	_ln(G != null and H.st[0]["open"] and G.stands_open() and G._shown == Gate.ANGLES.size() - 1 and int(M.sfx.played.get("hold_door", 0)) == was, "put back from what was kept: open at once, no sound, light and name there (%s)" % str(G.label().get("text", "") if G != null else ""))
	await _shot(f, "8_put_back")
	# (one beaten: nothing of it is told any more)
	H.st[0]["won"] = true
	M.guide.banner(true)
	_ln(M.guide.hold_hint.told().size() == 3, "one beaten: all three lines are over")
