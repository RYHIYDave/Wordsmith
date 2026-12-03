## FLOORS 7, 8 AND 10 LONGER, A FLOOR'S CHECK AND PICTURES (`--only=longer --longer=<N> --shots=<dir>`; main.gd LONGER,
## src/game/longer_floors.ts): the floor as it is (its remade one, floor<N>v2) and longer (floor<N>v3) side by side in numbers; the
## longer one laid: every monster on ground he may stand on, every pack, chest, area, stronghold gate, the waypoint and the boss's
## ground reached on foot from where he comes in (floor 10: the landing his stone is reached from); its strongholds, quests and
## boss as the remade floor has them; then pictured at the phone's size: where he comes in, its new places (floor 7 each lookout,
## floor 8 the second hollow, floor 10 its islands past the remade floor's last), and the large map, all of it seen.
## A line a thing, OK or WRONG; then the sum, LONGER.
extends RefCounted

const Main := preload("res://scripts/main.gd")

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("LONGER %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _json(path: String):
	return JSON.parse_string(FileAccess.get_file_as_string(path))


## (what a floor's files hold: its monsters, packs, named or rare, chests, rooms by kind, strongholds)
func _sum(dir: String) -> Dictionary:
	var L: Dictionary = _json(dir + "/layout.json")
	var Mo: Dictionary = _json(dir + "/monsters.json")
	var packs := {}
	var named := 0
	for m in Mo["monsters"]:
		if bool(m.get("boss", false)):
			continue
		packs[m.get("packId", -1)] = true
		if bool(m.get("elite", false)):
			named += 1
	var kinds := {}
	for r in L["rooms"]:
		kinds[r["kind"]] = int(kinds.get(r["kind"], 0)) + 1
	var chests: int = (L["props"] as Array).filter(func(p): return p["kind"] == "chest").size()
	var holds := 0
	if FileAccess.file_exists(dir + "/holds.json"):
		holds = (_json(dir + "/holds.json")["holds"] as Array).size()
	return {"monsters": (Mo["monsters"] as Array).size() - 1, "packs": packs.size(), "named": named, "chests": chests, "rooms": kinds, "holds": holds}


## Every tile reached on foot from `from` (4 ways round, the map's walk grid).
func _reach(from: Vector2i) -> PackedByteArray:
	var W: int = M.map.w
	var H: int = M.map.h
	var got := PackedByteArray()
	got.resize(W * H)
	var q: Array[int] = [from.y * W + from.x]
	got[from.y * W + from.x] = 1
	var i := 0
	while i < q.size():
		var t: int = q[i]
		i += 1
		var x := t % W
		var y := t / W
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = x + d.x
			var ny: int = y + d.y
			if nx < 0 or ny < 0 or nx >= W or ny >= H:
				continue
			var j := ny * W + nx
			if got[j] == 0 and M.map.walkable(nx, ny):
				got[j] = 1
				q.append(j)
	return got


## Whether a point is reached: its tile, or one within `r` tiles of it.
func _reached(got: PackedByteArray, p: Vector2, r := 1) -> bool:
	var W: int = M.map.w
	for dy in range(-r, r + 1):
		for dx in range(-r, r + 1):
			var x := int(floor(p.x)) + dx
			var y := int(floor(p.y)) + dy
			if x >= 0 and y >= 0 and x < W and y < M.map.h and got[y * W + x] == 1:
				return true
	return false


func _shot(dir: String, name: String, at: Vector2) -> void:
	h.world = M._free_near(at)
	await M._wait(1.4)
	M._hud.card = {}
	M._hud.floor_card = {}
	M.guide._speak = {}
	await M._wait(0.1)
	await M._snap("%s/%s.png" % [dir, name])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.ring_lit = true
	h.walked = 500.0
	var d: int = int(Main.longer_arg[0]) if not Main.longer_arg.is_empty() else 7
	var place := "floor%d" % d
	var v2 := "res://assets/%sv2" % place
	_line(Main.files_of(place) == place + "v3", "floor %d longer: its files %s" % [d, Main.files_of(place)])
	var was := _sum(v2)
	var now := _sum(M.dir_of(place))
	print("LONGER was (v2): %s" % [was])
	print("LONGER now (v3): %s" % [now])
	var pr := float(now["packs"]) / float(was["packs"])
	var mr := float(now["monsters"]) / float(was["monsters"])
	_line(pr >= 1.35 and mr >= 1.35 and int(now["monsters"]) <= 347,
		"packs %d to %d (x%.2f), monsters %d to %d (x%.2f; floor 9 has 347), named or rare %d to %d, chests %d to %d" % [int(was["packs"]), int(now["packs"]), pr, int(was["monsters"]), int(now["monsters"]), mr, int(was["named"]), int(now["named"]), int(was["chests"]), int(now["chests"])])
	_line(int(now["holds"]) == int(was["holds"]), "its strongholds as the remade floor's: %d (was %d)" % [int(now["holds"]), int(was["holds"])])
	var lay: Dictionary = _json(M.dir_of(place) + "/layout.json")
	var mon: Dictionary = _json(M.dir_of(place) + "/monsters.json")
	await M._wait(0.4)
	M.go_to(place, "start")
	await M._wait(3.0)
	_line(M.place == place and M.map != null and M.map.w == int(lay["w"]), "laid: %s, %dx%d" % [M.place, M.map.w, M.map.h])
	var got := _reach(Vector2i(int(floor(M.map.start.x)), int(floor(M.map.start.y))))
	var reached := 0
	for i in got.size():
		reached += got[i]
	# EVERY MONSTER ON GROUND, AND REACHED
	var in_wall: Array = []
	var away: Array = []
	# (each laid as its file sets it; and each as it stands once laid, but for the fliers: a vulture circles over the drop as
	# it comes for him, act1/vulture.gd)
	for m in mon["monsters"]:
		if m.get("boss", false):
			continue
		var at := Vector2(float(m["x"]), float(m["y"]))
		if not M.map.walkable(int(floor(at.x)), int(floor(at.y))):
			in_wall.append("%s laid at %.1f,%.1f" % [m["kind"], at.x, at.y])
		elif not _reached(got, at, 0):
			away.append("%s laid at %.1f,%.1f" % [m["kind"], at.x, at.y])
	for o in M._monsters.list:
		if not is_instance_valid(o) or o.boss or o.summoned or o.kind == "vulture":
			continue
		if not M.map.walkable(int(floor(o.world.x)), int(floor(o.world.y))):
			in_wall.append("%s at %.1f,%.1f" % [o.kind, o.world.x, o.world.y])
		elif not _reached(got, o.world, 0):
			away.append("%s at %.1f,%.1f" % [o.kind, o.world.x, o.world.y])
	_line(in_wall.is_empty() and away.is_empty(), "every monster on ground he may stand on (%d in a wall%s) and reached on foot (%d not%s); %d tiles reached" % [in_wall.size(), "" if in_wall.is_empty() else ": " + ", ".join(in_wall.slice(0, 5)), away.size(), "" if away.is_empty() else ": " + ", ".join(away.slice(0, 5)), reached])
	# EVERY CHEST, AREA, GATE, THE WAYPOINT, THE BOSS'S GROUND
	var hold_rooms := {}
	var gates: Array = []
	var hj = _json(M.dir_of(place) + "/holds.json") if FileAccess.file_exists(M.dir_of(place) + "/holds.json") else {}
	for q in (hj.get("holds", []) if hj is Dictionary else []):
		hold_rooms[int(q["hall"])] = true
		gates.append(Vector2(float(q["gx"]), float(q["gy"]) + 1.5))
	var chests_off: Array = []
	for p in lay["props"]:
		if p["kind"] == "chest" and not _reached(got, Vector2(float(p["x"]), float(p["y"])), 1):
			chests_off.append("%.0f,%.0f" % [float(p["x"]), float(p["y"])])
	var rooms_off: Array = []
	for r in lay["rooms"]:
		if hold_rooms.has(int(r["id"])) or (d == 10 and int(r["w"]) >= 24 and int(r.get("path", 0)) < 0):
			continue
		var c := Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
		if not _reached(got, c, 3):
			rooms_off.append("%d %s" % [int(r["id"]), r["kind"]])
	var gates_off := gates.filter(func(g): return not _reached(got, g, 2))
	var wp = M.map.waypoint
	var wp_ok: bool = wp == null or _reached(got, Vector2(float(wp["x"]), float(wp["y"])), 2)
	var bossp: Vector2 = Vector2(float(lay["landing"]["x"]), float(lay["landing"]["y"])) if d == 10 and lay.get("landing") != null else Vector2(float(lay["boss"]["x"]), float(lay["boss"]["y"]))
	var boss_ok := _reached(got, bossp, 2)
	_line(chests_off.is_empty() and rooms_off.is_empty() and gates_off.is_empty() and wp_ok and boss_ok,
		"reached on foot: every chest (%s), every area (%s), the strongholds' gates (%d of %d), the waypoint (%s), the boss's %s (%s)" % ["all" if chests_off.is_empty() else "NOT " + ", ".join(chests_off), "all" if rooms_off.is_empty() else "NOT " + ", ".join(rooms_off), gates.size() - gates_off.size(), gates.size(), "yes" if wp_ok else "NO", "landing" if d == 10 else "ground", "yes" if boss_ok else "NO"])
	# THE BOSS, AND (FLOOR 10) HIS STONE
	var boss = null
	for o in M._monsters.list:
		if is_instance_valid(o) and o.boss:
			boss = o
	var want_boss := {7: "queen", 8: "cantor", 10: "eye"}
	_line(boss != null and str(boss.kind) == str(want_boss.get(d, "")) and (d != 10 or (M.map.stone != null and M.map.landing != null)),
		"its boss %s%s" % [boss.kind if boss != null else "none", (", his stone at %s, the landing at %s" % [M.map.stone, M.map.landing]) if d == 10 else ""])
	# WHERE HE COMES IN
	M._hud.card = {}
	M._hud.floor_card = {}
	M.guide._speak = {}
	await M._wait(0.1)
	await M._snap("%s/f%d_1_start.png" % [dir, d])
	var k := 2
	# ITS NEW PLACES
	if d == 7:
		var looks: Array = lay.get("lookouts", [])
		_line(looks.size() == 3, "its lookouts: %d" % looks.size())
		for lk in looks:
			var c := Vector2(float(lk["x"]), float(lk["y"]))
			var near := 99.0
			for o in M._monsters.list:
				if is_instance_valid(o) and not o.dead and not o.boss:
					near = minf(near, o.world.distance_to(c))
			var chests: int = (lay["props"] as Array).filter(func(p): return p["kind"] == "chest" and Vector2(float(p["x"]), float(p["y"])).distance_to(c) < 5.0).size()
			_line(near > float(lk["rx"]) * 0.9 and chests == 1 and _reached(got, c, 2), "a lookout at %.0f, %.0f (room %d): the nearest monster %.1f tiles off, %d chest, reached" % [c.x, c.y, int(lk["room"]), near, chests])
			await _shot(dir, "f%d_%d_lookout" % [d, k], c + Vector2(1.0, 1.0))
			k += 1
	elif d == 8:
		var land: Dictionary = _json(M.dir_of(place) + "/land.json")
		var lairs: Array = (land["areas"] as Array).filter(func(a): return a["role"] == "lair")
		var ho: Dictionary = lairs[lairs.size() - 1]
		var c := Vector2(float(ho["blob"]["x"]), float(ho["blob"]["y"]))
		var champs := 0
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.boss and o.champion and o.world.distance_to(c) < 6.0:
				champs += 1
		_line(lairs.size() == 3 and champs > 0 and _reached(got, c, 2), "the second hollow at %.0f, %.0f (room %d, the canyon's third lair): %d of a champion's pack in it, reached" % [c.x, c.y, int(ho["room"]), champs])
		await _shot(dir, "f%d_%d_second_hollow" % [d, k], c + Vector2(2.0, 2.0))
		k += 1
	elif d == 10:
		# (its islands past the remade floor's last: the way's areas 16 on, three of them)
		var later: Array = (lay["rooms"] as Array).filter(func(r): return str(r["kind"]) in ["normal", "elite"] and int(r.get("path", -1)) >= 15)
		_line(later.size() >= 6, "its islands past the remade floor's last (15): %d" % later.size())
		for i in [0, later.size() / 2, later.size() - 1]:
			var r: Dictionary = later[i]
			var c := Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
			await _shot(dir, "f%d_%d_island_%d" % [d, k, int(r["path"])], c + Vector2(1.5, 1.5))
			k += 1
	# (`--at=x,y;x,y`: the hero set down at each such place and pictured)
	if M._arg("at") != "":
		for pair in M._arg("at").split(";"):
			var xy: PackedStringArray = str(pair).split(",")
			await _shot(dir, "f%d_at_%s_%s" % [d, xy[0], xy[1]], Vector2(float(xy[0]), float(xy[1])))
	# THE LARGE MAP, ALL OF IT SEEN
	if M.sight != null:
		M.sight.see_all()
	M._mini.show_panel("map")
	await M._wait(0.5)
	await M._snap("%s/f%d_%d_map.png" % [dir, d, k])
	M._mini.show_panel("")
	print("LONGER: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])
