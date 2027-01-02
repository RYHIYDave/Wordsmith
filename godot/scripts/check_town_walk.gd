## NOTHING UNSEEN IN THE WAY IN TOWN (town_feet.gd), every step a finger's: `--only=townwalk --shots=<ABS dir> --phone=1266x585 --touch=1`
##   the ground   every spot of the hall's floor where he cannot stand has a thing beside it that is painted there, or a wall; every such thing is seen
##   the rounds   round the Record Stone, the wordsmith's ring, the mystic's stall, the smithy, before the portal: he stops nowhere but at what he sees
##   the ways     from the portal straight to every station: he slides round what stands between and gets there
##   the middle   where the stone and the pillar stood: he walks across it both ways, and nothing is left there
## A line a thing, OK or WRONG; then TOWNWALK: n lines, n WRONG. `--pictures=1`: the hall whole, with and without what is closed drawn over it.
extends "res://scripts/check_test_page.gd"

const Feet := preload("res://scripts/town_feet.gd")
const TownTalk := preload("res://scripts/town_talk.gd")
var stops: Array = []


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("TOWNWALK %02d %s: %s" % [n, "OK" if ok else "WRONG", what])
	return ok


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	DirAccess.make_dir_recursive_absolute(dir)
	h.unhurt = true
	TownTalk.told(M).merge({"met": true, "trip": true, "life": true, "wheel": true}, true)
	M.loot.taught = true
	# (level 1 won: the stone is there)
	M.loot.cleared = maxi(1, int(M.loot.cleared))
	await M.go_to("town", "start")
	await _go(2.0)
	M.loot.offer = ""
	if M._inv.visible:
		M._inv.toggle()
	if M._arg("pictures") == "1":
		await _pictures()
		return
	_ground()
	await _rounds()
	await _ways()
	await _middle()
	print("TOWNWALK: %d lines, %d WRONG %s" % [n, bad.size(), bad])


func _stone() -> Vector2:
	for s in M.town.data["stations"]:
		if str(s["kind"]) == "daystone":
			return Vector2(float(s["x"]), float(s["y"]))
	return Vector2.INF


## What stands so near `p` that it stops one who is `r` broad there: its name; "a wall"; "" nothing.
func _why(p: Vector2, r := 0.3) -> String:
	for q in M.town.get_meta("stand"):
		if absf(p.x - q[0]) < q[2] + r + 0.02 and absf(p.y - q[1]) < q[3] + r + 0.02:
			return str(q[4])
	var s := _stone()
	if s != Vector2.INF and absf(p.x - s.x) < 0.74 + r and absf(p.y - s.y) < 0.26 + r:
		return "the Record Stone"
	var H := Rect2(Feet.HALL)
	if not H.grow(-r - 0.02).has_point(p):
		return "a wall"
	return ""


func _ground() -> void:
	var odd: Array = []
	var shut := 0
	for y in range(6 * 8, 20 * 8 + 1):
		for x in range(6 * 8, 22 * 8 + 1):
			var p := Vector2(x, y) / 8.0
			if not M.map.fits(p.x, p.y, 0.3):
				shut += 1
				if _why(p) == "":
					odd.append(p)
	_line(odd.is_empty(), "the hall's floor, spot by spot: he cannot stand on %d of %d, each beside a thing or a wall; without a reason: %s" % [shut, (14 * 8 + 1) * (16 * 8 + 1), odd.slice(0, 8)])
	var unseen: Array = []
	for q in M.town.get_meta("stand"):
		var seen: bool = str(q[4]) in ["wordsmith", "armourer", "stranger"] or M.prison_anew.stands_on(Vector2(q[0], q[1])) or _near_drawn(Vector2(q[0], q[1]))
		if not seen:
			unseen.append(q[4])
	_line(unseen.is_empty(), "each of its %d things is painted where it is closed; not seen: %s" % [M.town.get_meta("stand").size(), unseen])


## (one that is a little off the middle of what is painted, or painted in more pieces than one)
func _near_drawn(at: Vector2) -> bool:
	for o in [Vector2(0.2, 0.0), Vector2(-0.2, 0.0), Vector2(0.0, 0.2), Vector2(0.0, -0.2), Vector2(0.25, 0.25), Vector2(-0.25, -0.25), Vector2(0.0, 0.5), Vector2(0.0, 0.75)]:
		if M.prison_anew.stands_on(at + o):
			return true
	return false


## The thumb toward each of `L` in turn; where he comes no further: [where, what he stands at].
func _round(L: Array) -> Array:
	var held: Array = []
	for p in L:
		if not M.map.fits(p.x, p.y, 0.3):
			continue
		var was := Vector2.INF
		var still := [0.0]
		var last := [h.world]
		var there: bool = await _thumb_to(func(): return p, 3.0, func():
			still[0] = still[0] + 1.0 / 30.0 if h.world.distance_to(last[0]) < 0.012 else 0.0
			last[0] = h.world
			return h.world.distance_to(p) < 0.3 or still[0] > 0.35)
		if h.world.distance_to(p) >= 0.3:
			held.append([h.world.snapped(Vector2(0.01, 0.01)), _why(h.world, 0.36), p])
			h.world = p
			h._place()
		await _frame()
	return held


func _oval(c: Vector2, rx: float, ry: float, k := 20) -> Array:
	return range(k + 1).map(func(i): return c + Vector2(cos(i * TAU / k) * rx, sin(i * TAU / k) * ry))


func _rounds() -> void:
	var s := _stone()
	for q in [["the Record Stone", _oval(s, 1.25, 1.0)], ["the wordsmith's ring", _oval(Vector2(9.5, 14.5), 3.0, 3.0)], ["within the ring", _oval(Vector2(9.5, 15.0), 1.15, 1.35)], ["the mystic's stall", _oval(Vector2(19.5, 12.3), 2.2, 2.3)],
		["the smithy", _oval(Vector2(19.8, 7.9), 1.5, 1.4)], ["the portal's front", [Vector2(12.4, 8.8), Vector2(13.2, 8.2), Vector2(14.2, 8.0), Vector2(15.2, 8.4), Vector2(16.2, 9.2), Vector2(14.4, 9.4), Vector2(12.4, 8.8)]],
		["the stash and the boards", [Vector2(11.4, 17.6), Vector2(13.4, 17.4), Vector2(17.6, 16.6), Vector2(17.6, 19.4), Vector2(14.0, 19.5), Vector2(15.5, 18.0), Vector2(13.4, 17.4)]], ["the corner by the hatch", _oval(Vector2(20.5, 18.5), 1.0, 1.0)]]:
		h.world = M._free_near(q[1][0])
		h._place()
		await _go(0.3)
		var held := await _round(q[1])
		_line(held.all(func(e): return e[1] != ""), "round %s by the thumb: held up %d times%s" % [q[0], held.size(), "" if held.is_empty() else ", by " + str(held.map(func(e): return "%s at %s" % [e[1] if e[1] != "" else "NOTHING", e[0]]))])


func _ways() -> void:
	for st in M.town.data["stations"]:
		var k: String = st["kind"]
		if k == "gate":
			continue
		h.world = M._free_near(Vector2(14.0, 9.0))
		h._place()
		await _go(0.3)
		var to := Vector2(float(st["x"]), float(st["y"]))
		# (straight at it; held by a thing one sees, a step aside as any thumb makes, three at most)
		var there := false
		var by: Array = []
		for i in 4:
			var still := [0.0]
			var last := [h.world]
			await _thumb_to(func(): return to, 8.0, func():
				still[0] = still[0] + 1.0 / 30.0 if h.world.distance_to(last[0]) < 0.012 else 0.0
				last[0] = h.world
				return M.town.station_near() == k or still[0] > 0.35)
			there = M.town.station_near() == k
			if there:
				break
			by.append(_why(h.world, 0.36))
			var way: Vector2 = (to - h.world).normalized()
			var aside: Vector2 = h.world + way.rotated(1.75 if i % 2 == 0 else -1.75) * 1.2
			await _thumb_to(func(): return aside, 0.6, func(): return h.world.distance_to(aside) < 0.2)
		_line(there and not by.has(""), "from the portal by the thumb to %s: %s, he stands at %s%s" % [k, "there" if there else "NOT there", h.world.snapped(Vector2(0.1, 0.1)), "" if by.is_empty() else ", round %s" % [by]])


func _middle() -> void:
	for q in [[Vector2(10.5, 9.5), "where the pillar stood"], [Vector2(13.5, 12.5), "where the stone stood"]]:
		var c: Vector2 = q[0]
		var held: Array = []
		for w in [Vector2(1.3, 0), Vector2(0, 1.3), Vector2(1.0, 1.0), Vector2(1.0, -1.0)]:
			h.world = c - w
			h._place()
			await _frame()
			held += await _round([c, c + w])
		_line(held.is_empty() and M.map.fits(c.x, c.y, 0.3), "%s he walks across, four ways: held up %s" % [q[1], held])
	_line(_stone().distance_to(M.town.ALCOVE_MOUTH) < 0.01, "the stone stands in its alcove, used from %s" % _stone())


func _pictures() -> void:
	RenderingServer.render_loop_enabled = true
	var i := 0
	for q in M._arg("spots").split(";", false):
		await M.go_to("town", "start")
		await _go(1.5)
		if M._inv.visible:
			M._inv.toggle()
		M._hud.visible = false
		M._mini.visible = false
		if M._touch != null:
			M._touch.modulate.a = 0.0
		M._hud.written.clear()
		h.world = M._free_near(Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1))))
		h._place()
		await _go(1.6)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/spot_%d.png" % [dir, i])
		# (`--dark=1`: the same after the day's try: the rift out, and the alcove with it)
		if M._arg("dark") == "1":
			for d in M.town.stands.get_children():
				if d.get("alcove") == true:
					d.set_process(false)
					d._k = 0.0
					d._show()
			await _go(0.2)
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/spot_%d_dark.png" % [dir, i])
		i += 1
