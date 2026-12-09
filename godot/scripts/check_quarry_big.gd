## FLOOR 6 LONGER, THE BIGGER QUARRY: ITS CHECK, PICTURES AND FILM (`--only=quarrybig --longer=6 --shots=<dir>`; main.gd LONGER,
## src/game/longer_floors.ts QUARRY, docs/gameplay/quarry_bigger.md). Today's floor (floor6) laid first, its switch off, then the
## bigger one (floor6v3): side by side in numbers (packs, monsters, named, chests, strongholds; the walk from the waypoint to the
## boss's ground); the bigger one laid: every monster on ground he may stand on and reached on foot, every pack, chest, area, the
## stronghold's gate, the waypoint and the boss's ground reached from where he comes in; THE PAY HELD (each monster laid from the
## file pays its file's experience times the floor's factor, the boss his own); the boss as today's (the Unfinished, his perch);
## THE CARVERS' FLOOR (act1/quarry_carvers.gd): the held and loose half-cuts, the foreman (the champion, The Foreman, the quarry
## golem's figure standing in), the bed's rubblings, the strongbox; a held one never sets off, a half-cut never bowls a boulder,
## the pit rings as the foreman falls below half (every held one torn free), the mallet as he falls, once, kept in the save; the
## lookout quiet (no monster within 12 tiles) with its chest; THE STRONGHOLD WORKS: a word laid on its altar, its door opened, its
## hall entered and its first wave come, out again. Pictures at the phone's size: where he comes in, the spoil pit, the yard's gate,
## the carvers' floor, the lookout, the boss's terrace, the hall, the busiest spot, the large map. `--film=1`: then the floor laid
## afresh and walked (start, the carvers' floor, the lookout, the terrace), a frame every other one, <dir>/film/f<nnnn>.jpg.
## A line a thing, OK or WRONG; then the sum, QUARRYBIG.
extends RefCounted

const Main := preload("res://scripts/main.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const Iso := preload("res://scripts/iso.gd")
const QuarryCarvers := preload("res://scripts/act1/quarry_carvers.gd")
const Save := preload("res://scripts/save.gd")
const Loot := preload("res://scripts/loot.gd")

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("QUARRYBIG %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _json(path: String):
	return JSON.parse_string(FileAccess.get_file_as_string(path))


## (what a floor's files hold: its monsters, packs, named, chests, strongholds; its biggest crowd, where)
func _sum(dir: String) -> Dictionary:
	var L: Dictionary = _json(dir + "/layout.json")
	var Mo: Dictionary = _json(dir + "/monsters.json")
	var packs := {}
	var named := 0
	var ms: Array = (Mo["monsters"] as Array).filter(func(m): return not bool(m.get("boss", false)))
	for m in ms:
		packs[m.get("packId", -1)] = true
		if bool(m.get("elite", false)) or bool(m.get("champion", false)):
			named += 1
	var chests: int = (L["props"] as Array).filter(func(p): return p["kind"] == "chest").size()
	var holds := 0
	if FileAccess.file_exists(dir + "/holds.json"):
		holds = (_json(dir + "/holds.json")["holds"] as Array).size()
	var crowd := 0
	var crowd_at := Vector2.ZERO
	for m in ms:
		var at := Vector2(float(m["x"]), float(m["y"]))
		var c := 0
		for o in ms:
			if at.distance_to(Vector2(float(o["x"]), float(o["y"]))) < 8.0:
				c += 1
		if c > crowd:
			crowd = c
			crowd_at = at
	return {"monsters": ms.size(), "packs": packs.size(), "named": named, "chests": chests, "holds": holds, "crowd": crowd, "crowd_at": crowd_at, "w": int(L["w"]), "h": int(L["h"])}


## Steps on foot (4 ways round) from `from` to every tile: -1, not reached.
func _dist(from: Vector2i) -> PackedInt32Array:
	var W: int = M.map.w
	var H: int = M.map.h
	var got := PackedInt32Array()
	got.resize(W * H)
	got.fill(-1)
	var q: Array[int] = [from.y * W + from.x]
	got[from.y * W + from.x] = 0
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
			if got[j] < 0 and M.map.walkable(nx, ny):
				got[j] = got[t] + 1
				q.append(j)
	return got


## The fewest steps to a point (its tile or one within `r`), -1 if none reached.
func _steps(got: PackedInt32Array, p: Vector2, r := 1) -> int:
	var W: int = M.map.w
	var best := -1
	for dy in range(-r, r + 1):
		for dx in range(-r, r + 1):
			var x := int(floor(p.x)) + dx
			var y := int(floor(p.y)) + dy
			if x >= 0 and y >= 0 and x < W and y < M.map.h and got[y * W + x] >= 0 and (best < 0 or got[y * W + x] < best):
				best = got[y * W + x]
	return best


func _reached(got: PackedInt32Array, p: Vector2, r := 1) -> bool:
	return _steps(got, p, r) >= 0


## The way on foot from where `got` was made from to `to`: tile middles, from its first.
func _way(got: PackedInt32Array, to: Vector2) -> Array:
	var W: int = M.map.w
	var t := Vector2i(int(floor(to.x)), int(floor(to.y)))
	var best := -1
	var bt := t
	for dy in range(-2, 3):
		for dx in range(-2, 3):
			var x := t.x + dx
			var y := t.y + dy
			if x >= 0 and y >= 0 and x < W and y < M.map.h and got[y * W + x] >= 0 and (best < 0 or got[y * W + x] < best):
				best = got[y * W + x]
				bt = Vector2i(x, y)
	if best < 0:
		return []
	var out: Array = [Vector2(bt.x + 0.5, bt.y + 0.5)]
	var c := bt
	while got[c.y * W + c.x] > 0:
		var here: int = got[c.y * W + c.x]
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = c.x + d.x
			var ny: int = c.y + d.y
			if nx >= 0 and ny >= 0 and nx < W and ny < M.map.h and got[ny * W + nx] == here - 1:
				c = Vector2i(nx, ny)
				break
		out.append(Vector2(c.x + 0.5, c.y + 0.5))
	out.reverse()
	return out


func _quiet() -> void:
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	M._hud.card = {}
	M._hud.floor_card = {}
	M.guide._speak = {}


func _shot(dir: String, name: String, at: Vector2) -> void:
	h.world = M._free_near(at)
	h._place()
	await M._wait(1.4)
	_quiet()
	await M._wait(0.1)
	await M._snap("%s/%s.png" % [dir, name])


func _area(land: Dictionary, room: int) -> Dictionary:
	for a in land["areas"]:
		if int(a["room"]) == room:
			return a
	return {}


func _mid(a: Dictionary) -> Vector2:
	return Vector2(float(a["blob"]["x"]), float(a["blob"]["y"]))


func _go(place: String) -> void:
	M.go_to(place, "start")
	await M._wait(3.0)


## (THE QUARRY'S FOREMAN HIMSELF on the carvers' floor: `--foreman=1`, act1/foreman.gd's switch on for the run; off, the stand-in)
func _own() -> bool:
	return bool(load("res://scripts/act1/foreman.gd").FOREMAN)


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.ring_lit = true
	h.walked = 500.0
	M.visit_roll = false
	var place := "floor6"
	_line(Main.longer_on(6) and Main.files_of(place) == "floor6v3", "floor 6 longer (`--longer=6`; LONGER[6] %s as committed): its files %s" % [Main.LONGER.get(6), Main.files_of(place)])
	var was := _sum("res://assets/floor6")
	var now := _sum(M.dir_of(place))
	print("QUARRYBIG today (floor6): %s" % [was])
	print("QUARRYBIG bigger (floor6v3): %s" % [now])
	# (the design's budget, quarry_bigger.md part 3: 35 packs and the spoil pit's and the carvers' three, about 244 monsters, 12 named)
	_line(int(now["packs"]) >= 36 and int(now["packs"]) <= 44 and int(now["monsters"]) >= 230 and int(now["monsters"]) <= 260 and int(now["named"]) >= 10 and int(now["holds"]) == int(was["holds"]),
		"packs %d to %d, monsters %d to %d, named or champion %d to %d, chests %d to %d, strongholds %d to %d, %dx%d to %dx%d" % [int(was["packs"]), int(now["packs"]), int(was["monsters"]), int(now["monsters"]), int(was["named"]), int(now["named"]), int(was["chests"]), int(now["chests"]), int(was["holds"]), int(now["holds"]), int(was["w"]), int(was["h"]), int(now["w"]), int(now["h"])])
	var lay: Dictionary = _json(M.dir_of(place) + "/layout.json")
	var mon: Dictionary = _json(M.dir_of(place) + "/monsters.json")
	var land: Dictionary = _json(M.dir_of(place) + "/land.json")
	await M._wait(0.4)
	# TODAY'S FLOOR, LAID IN THIS RUN: its boss as laid, and its walk from the waypoint to the boss
	Main.longer_arg.erase(6)
	Main.longer_off.append(6)
	await _go(place)
	var today := {}
	for x in M._monsters.list:
		if is_instance_valid(x) and x.boss:
			today = {"kind": str(x.kind), "title": x.title, "life": x.max_life, "min": x.dmg_min, "max": x.dmg_max, "words": x.words.duplicate(), "xp": x.xp}
	var wp0 = M.map.waypoint
	var d0 := _dist(Vector2i(int(wp0["x"]), int(wp0["y"])))
	var walk0 := _steps(d0, Vector2(_json("res://assets/floor6/layout.json")["boss"]["x"], _json("res://assets/floor6/layout.json")["boss"]["y"]), 2)
	Main.longer_off.erase(6)
	Main.longer_arg.append(6)
	await _go("town")
	await _go(place)
	_line(M.place == place and M.map != null and M.map.w == int(lay["w"]) and M.look != null and M.look.place == "floor6v3",
		"laid: %s, %dx%d, its look %s" % [M.place, M.map.w, M.map.h, M.look.place if M.look != null else "none"])
	# EVERY MONSTER ON GROUND, AND REACHED
	var got := _dist(Vector2i(int(floor(M.map.start.x)), int(floor(M.map.start.y))))
	var reached := 0
	for i in got.size():
		reached += 1 if got[i] >= 0 else 0
	var in_wall: Array = []
	var away: Array = []
	var packs_off := {}
	for m in mon["monsters"]:
		var at := Vector2(float(m["x"]), float(m["y"]))
		if not M.map.walkable(int(floor(at.x)), int(floor(at.y))):
			in_wall.append("%s laid at %.1f,%.1f" % [m["kind"], at.x, at.y])
		elif not _reached(got, at, 0):
			away.append("%s laid at %.1f,%.1f" % [m["kind"], at.x, at.y])
			packs_off[m.get("packId", -1)] = true
	for o in M._monsters.list:
		if not is_instance_valid(o) or o.summoned:
			continue
		if not M.map.walkable(int(floor(o.world.x)), int(floor(o.world.y))):
			in_wall.append("%s at %.1f,%.1f" % [o.kind, o.world.x, o.world.y])
	_line(in_wall.is_empty() and away.is_empty(), "every monster on ground he may stand on (%d in a wall%s) and reached on foot (%d not, %d packs%s); every pack reached (%d of %d); %d tiles reached" % [in_wall.size(), "" if in_wall.is_empty() else ": " + ", ".join(in_wall.slice(0, 5)), away.size(), packs_off.size(), "" if away.is_empty() else ": " + ", ".join(away.slice(0, 5)), int(now["packs"]) - packs_off.size(), int(now["packs"]), reached])
	# EVERY CHEST, AREA, THE GATE, THE WAYPOINT, THE BOSS'S GROUND
	var gates: Array = []
	var hold_rooms := {}
	var hj = _json(M.dir_of(place) + "/holds.json")
	for q in hj.get("holds", []):
		hold_rooms[int(q["hall"])] = true
		gates.append(Vector2(float(q["gx"]), float(q["gy"]) + 1.5))
	var chests_off: Array = []
	for p in lay["props"]:
		if p["kind"] == "chest" and not _reached(got, Vector2(float(p["x"]), float(p["y"])), 1):
			chests_off.append("%.0f,%.0f" % [float(p["x"]), float(p["y"])])
	var rooms_off: Array = []
	for r in lay["rooms"]:
		if hold_rooms.has(int(r["id"])):
			continue
		var c := Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
		if not _reached(got, c, 3):
			rooms_off.append("%d %s" % [int(r["id"]), r["kind"]])
	var gates_off := gates.filter(func(g): return not _reached(got, g, 2))
	var wp = M.map.waypoint
	var wp_ok: bool = wp != null and _reached(got, Vector2(float(wp["x"]), float(wp["y"])), 2)
	var bossp := Vector2(float(lay["boss"]["x"]), float(lay["boss"]["y"]))
	_line(chests_off.is_empty() and rooms_off.is_empty() and gates_off.is_empty() and wp_ok and _reached(got, bossp, 2),
		"reached on foot: every chest (%s), every area (%s), the stronghold's gate (%d of %d), the waypoint (%s), the boss's ground (%s)" % ["all" if chests_off.is_empty() else "NOT " + ", ".join(chests_off), "all" if rooms_off.is_empty() else "NOT " + ", ".join(rooms_off), gates.size() - gates_off.size(), gates.size(), "yes" if wp_ok else "NO", "yes" if _reached(got, bossp, 2) else "NO"])
	# THE WALK FROM THE WAYPOINT TO THE BOSS
	var dw := _dist(Vector2i(int(wp["x"]), int(wp["y"])))
	var walk1 := _steps(dw, bossp, 2)
	# (quarry_bigger.md part 1: the straight way 145 to 167, "150 or more on the lay kept"; today's 90)
	_line(walk1 >= 150 and walk1 <= 175 and walk0 > 0, "the walk on foot from the waypoint to the boss: %d steps (today's %d; x%.2f; the design's 150 or more)" % [walk1, walk0, float(walk1) / maxf(1.0, float(walk0))])
	# THE PAY HELD
	var P: Dictionary = mon.get("payHeld", {})
	var factor: float = Loot.held_factor(mon)
	var by_id := {}
	for m in mon["monsters"]:
		by_id[int(m["id"])] = m
	var off: Array = []
	var sum := 0.0
	var boss_xp_ok := false
	for o in M._monsters.list:
		if not is_instance_valid(o) or not by_id.has(int(o.id)):
			continue
		var fx: float = float(by_id[int(o.id)].get("xp", 0))
		if o.boss:
			boss_xp_ok = absf(o.xp - fx) < 0.01
			continue
		sum += o.xp
		if absf(o.xp - fx * factor) > 0.01:
			off.append("%s %.1f (file %.1f)" % [o.kind, o.xp, fx])
	_line(Loot.pay_held_on() and not P.is_empty() and str(P.get("from")) == "floor6" and absf(factor - minf(1.0, 1.15 * float(P["old"]) / float(P["new"]))) < 0.0001 and off.is_empty() and boss_xp_ok and absf(sum - 1.15 * float(P["old"])) < 2.0,
		"the pay held: %s; factor %.3f; the floor's monsters pay %.0f as laid (today's %s, x1.15 = %.0f); %d off%s; the boss his own (%s)" % [P, factor, sum, P.get("old"), 1.15 * float(P.get("old", 0)), off.size(), "" if off.is_empty() else ": " + ", ".join(off.slice(0, 4)), boss_xp_ok])
	# THE BOSS AS TODAY, ON HIS TERRACE
	var boss = null
	for o in M._monsters.list:
		if is_instance_valid(o) and o.boss:
			boss = o
	var bj: Dictionary = _json(M.dir_of(place) + "/boss.json") if FileAccess.file_exists(M.dir_of(place) + "/boss.json") else {}
	var same_boss: bool = boss != null and not today.is_empty() and str(boss.kind) == today["kind"] and boss.title == today["title"] and absf(boss.max_life - float(today["life"])) < 0.5 and boss.dmg_min == today["min"] and boss.dmg_max == today["max"] and boss.words == today["words"] and absf(boss.xp - float(today["xp"])) < 0.01
	# (the Unfinished waits on his perch, at his terrace's top edge: act1/unfinished.gd, boss.json `perch`)
	var perch := Vector2(float(bj["perch"]["x"]), float(bj["perch"]["y"])) if bj.has("perch") else Vector2.INF
	_line(same_boss and boss.world.distance_to(perch) < 1.5 and boss.world.distance_to(bossp) < 12.0 and QuarryCarvers.TERRACE_BOSS["kind"] == "",
		"its boss as today's: %s '%s' life %d (today's '%s' life %d), at %.1f,%.1f on his perch %s (his terrace's middle %.1f,%.1f); the terrace's hook (quarry_carvers.gd TERRACE_BOSS) %s" % [boss.kind if boss else "-", boss.title if boss else "-", boss.max_life if boss else 0, today.get("title", "-"), float(today.get("life", 0)), boss.world.x if boss else 0.0, boss.world.y if boss else 0.0, bj.get("perch"), bossp.x, bossp.y, QuarryCarvers.TERRACE_BOSS])
	# THE CARVERS' FLOOR
	var Q: Dictionary = land.get("quarry", {})
	_line(Q.size() == 3, "its own places in land.json: %s" % [Q])
	var carvers := _area(land, int(Q.get("carvers", -1)))
	var lookout := _area(land, int(Q.get("lookout", -1)))
	var spoil := _area(land, int(Q.get("spoil", -1)))
	var held: Array = []
	var loose: Array = []
	var bed: Array = []
	var foreman = null
	for o in M._monsters.list:
		if not is_instance_valid(o):
			continue
		match o.carvers:
			"held": held.append(o)
			"loose": loose.append(o)
			"bed": bed.append(o)
			"foreman": foreman = o
	var cm := _mid(carvers) if not carvers.is_empty() else Vector2.ZERO
	var all_in := true
	for o in held + loose + bed + ([foreman] if foreman != null else []):
		all_in = all_in and o.world.distance_to(cm) < 11.0
	var box: int = (lay["props"] as Array).filter(func(p): return p["kind"] == "chest" and Vector2(float(p["x"]), float(p["y"])).distance_to(cm) < 10.0).size()
	var golem_pace: float = float(mon["defs"]["qgolem"].get("speed", 1.0))
	_line(held.size() == 4 and loose.size() == 4 and bed.size() == 8 and foreman != null and all_in and box == 1 and held.all(func(o): return o.speed == 0.0) and loose.all(func(o): return absf(o.speed - golem_pace * 0.8) < 0.01),
		"the carvers' floor at %.0f,%.0f: %d held half-cuts (pace 0), %d loose (pace %.2f), %d rubblings at the bed, the foreman %s; all in the pit %s; its strongbox %d" % [cm.x, cm.y, held.size(), loose.size(), loose[0].speed if not loose.is_empty() else 0.0, bed.size(), "yes" if foreman != null else "NO", all_in, box])
	# (his life: a champion's, twice: QUARRY.foreman.life; the design's 1,265, quarry_foreman.md; within a tenth)
	var plain := 0.0
	for m in mon["monsters"]:
		if m["kind"] == "qgolem" and m.get("carvers") == null and not bool(m.get("elite", false)) and not bool(m.get("champion", false)) and plain == 0.0:
			plain = float(m["maxLife"])
	var lk: float = foreman.max_life / plain if foreman != null and plain > 0.0 else 0.0
	var own := _own()
	var fkind := "foreman" if own else "qgolem"
	_line(foreman != null and foreman.champion and foreman.title == "The Foreman" and foreman.kind == fkind and foreman.art.name == fkind and absf(foreman.max_life - 1265.0) < 127.0 and not foreman.carries.is_empty() and (not own or (foreman.state == "sleep" and foreman.sleep_list == "work")),
		"the foreman: a champion, '%s', kind %s drawn as %s (%s; the hook quarry_carvers.gd FOREMAN %s, foreman.gd's switch %s), life %d (x%.1f a plain golem's %d), carries %s%s" % [foreman.title if foreman else "-", foreman.kind if foreman else "-", foreman.art.name if foreman else "-", "HIMSELF" if own else "the stand-in", QuarryCarvers.FOREMAN, "on" if own else "off", foreman.max_life if foreman else 0, lk, plain, foreman.carries if foreman else [],
		("; kneeling at his work (%s, %s), facing %s" % [foreman.state, foreman.sleep_list, foreman.face.snapped(Vector2(0.01, 0.01))]) if own and foreman != null else ""])
	var lm := _mid(lookout) if not lookout.is_empty() else Vector2.ZERO
	var near := 99.0
	for m in mon["monsters"]:
		near = minf(near, Vector2(float(m["x"]), float(m["y"])).distance_to(lm))
	var lchest: int = (lay["props"] as Array).filter(func(p): return p["kind"] == "chest" and Vector2(float(p["x"]), float(p["y"])).distance_to(lm) < 6.0).size()
	_line(not lookout.is_empty() and near >= 12.0 and lchest == 1 and _reached(got, lm, 2), "the lookout at %.0f,%.0f: the nearest monster %.1f tiles off (12 the least), %d chest, reached" % [lm.x, lm.y, near, lchest])
	var sm := _mid(spoil) if not spoil.is_empty() else Vector2.ZERO
	var in_spoil := 0
	for o in M._monsters.list:
		if is_instance_valid(o) and o.world.distance_to(sm) < 9.0:
			in_spoil += 1
	_line(not spoil.is_empty() and in_spoil > 0 and _reached(got, sm, 3), "the spoil pit at %.0f,%.0f: %d monsters in it, reached" % [sm.x, sm.y, in_spoil])
	# PICTURES
	var k := 1
	_quiet()
	await M._wait(0.1)
	await M._snap("%s/q6_%02d_start.png" % [dir, k])
	k += 1
	if not spoil.is_empty():
		await _shot(dir, "q6_%02d_spoil_pit" % k, sm + Vector2(2.0, 2.0))
		k += 1
	if not gates.is_empty():
		await _shot(dir, "q6_%02d_yard_gate" % k, gates[0] + Vector2(0.0, 3.0))
		k += 1
	await _shot(dir, "q6_%02d_carvers" % k, cm + Vector2(3.5, 3.5))
	k += 1
	await _shot(dir, "q6_%02d_lookout" % k, lm + Vector2(1.0, 1.0))
	k += 1
	await _shot(dir, "q6_%02d_terrace" % k, bossp + Vector2(0.0, 1.0))
	k += 1
	await _shot(dir, "q6_%02d_busiest" % k, now["crowd_at"] + Vector2(3.0, 3.0))
	k += 1
	# THE CARVERS AT WORK: a held one never sets off; no half-cut bowls a boulder
	# (the golems' own boulder: the stand-in's, or, him himself, a loose one's acts)
	var A: Array = (loose[0].h2.acts() if not loose.is_empty() and loose[0].h2 != null else []) if own else (foreman.h2.acts() if foreman != null and foreman.h2 != null else [])
	var boulder: Dictionary = A[1] if A.size() > 1 else {}
	var no_boulder := true
	for o in held + loose:
		no_boulder = no_boulder and o.h2 != null and not o.h2.can(o, boulder, 5.0, true)
	# (him himself: no boulder, his own moves)
	var f_boulder: bool = foreman != null and (foreman.h2.acts().size() >= 8 if own else foreman.h2.can(foreman, boulder, 5.0, true))
	var h0: Vector2 = held[0].world if not held.is_empty() else Vector2.ZERO
	var held_at: Array = held.map(func(o): return o.world)
	if not held.is_empty():
		h.world = M._free_near(h0 + (cm - h0).normalized() * 3.0)
		h._place()
		await M._wait(4.0)
	var stuck := true
	for i in held.size():
		stuck = stuck and is_instance_valid(held[i]) and held[i].world.distance_to(held_at[i]) < 0.05 and held[i].h2.mode != "setOff"
	_line(stuck and no_boulder and f_boulder, "the held ones stood where they stood, %.1f tiles from him for 4 s (none set off); no half-cut bowls a boulder (%s), the foreman does (%s)" % [h.world.distance_to(h0), no_boulder, f_boulder])
	await _shot(dir, "q6_%02d_carvers_awake" % k, h.world)
	k += 1
	# THE PIT RINGS: the foreman below half his life, every held one torn free
	var rung := false
	if foreman != null:
		h.world = M._free_near(foreman.world + Vector2(1.5, 1.5))
		h._place()
		await M._wait(1.0)
		foreman.life = foreman.max_life * 0.45
		await M._wait(0.6)
		var still := 0
		# (him himself: woken, the move he is in ended, the last count rings it: up to 8 s)
		var waited := 0.0
		while true:
			still = 0
			for o in M._monsters.list:
				if is_instance_valid(o) and o.carvers == "held":
					still += 1
			if still == 0 or not own or waited >= 8.0:
				break
			await M._wait(0.25)
			waited += 0.25
		if own:
			print("QUARRYBIG (him himself: the pit rang %.2f s after he fell below half; his moves %s)" % [0.6 + waited, M._monsters.used.keys().filter(func(k): return str(k).begins_with("foreman_"))])
		rung = still == 0
		_line(rung and held.all(func(o): return o.carvers == "loose" and absf(o.speed - golem_pace * 0.8) < 0.01), "the foreman below half his life (%d of %d): the pit rang, every held one torn free (%d still held; torn free at pace %.2f)" % [foreman.life, foreman.max_life, still, held[0].speed if not held.is_empty() else 0.0])
	# THE MALLET, ONCE
	if foreman != null:
		M.loot.mallet_taken = false
		var before: int = M.loot._drops.size()
		var at: Vector2 = foreman.world
		foreman._die()
		await M._wait(0.3)
		var mallets: Array = M.loot._drops.filter(func(d): return d["kind"] == "gear" and d["item"].get("mallet", false) == true)
		var it: Dictionary = mallets[0]["item"] if not mallets.is_empty() else {}
		var again: int = M.loot._drops.size()
		M.loot.on_kill(foreman)
		var twice: int = M.loot._drops.filter(func(d): return d["kind"] == "gear" and d["item"].get("mallet", false) == true).size()
		var s: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
		M.loot.mallet_taken = false
		Save.restore_run(M, s)
		_line(mallets.size() == 1 and twice == 1 and M.loot.mallet_taken and s.get("malletTaken") == true and int(it.get("rarity", -1)) == 2 and str(it.get("slot", "")) == "mainhand",
			"the foreman fell at %.1f,%.1f: %d drops, the mallet among them: '%s' (%s, %s, rarity %d, level %d, %s); felled again, no second (%d); kept in the save (%s)" % [at.x, at.y, again - before, it.get("name", "-"), it.get("kind", "-"), it.get("base", "-"), int(it.get("rarity", -1)), int(it.get("ilvl", -1)), ", ".join(PackedStringArray(it.get("lines", []))), twice, s.get("malletTaken")])
		await M._wait(1.0)
		await _shot(dir, "q6_%02d_mallet" % k, at + Vector2(0.6, 0.6))
		k += 1
	# THE STRONGHOLD WORKS
	var HD = M.quest610.holds if M.quest610 != null else null
	if HD != null and not gates.is_empty():
		var q0: Dictionary = HD.hold(0)
		h.world = M._free_near(Vector2(float(q0["altar"]["x"]), float(q0["altar"]["y"])) + Vector2(0.0, 1.5))
		h._place()
		await M._wait(0.6)
		M.loot.words["fire"] = int(M.loot.words.get("fire", 0)) + 1
		var why: String = HD.lay(0, "fire")
		var opened: bool = HD.open_door(0)
		var count0: int = M._monsters.list.size()
		await HD.through(0, true)
		await M._wait(3.0)
		var inside: int = HD.inside
		var wave: int = int(HD.st[0]["wave"])
		var came: int = M._monsters.list.size() - count0 + HD._risers.size()
		_quiet()
		await M._wait(0.1)
		await M._snap("%s/q6_%02d_hall.png" % [dir, k])
		k += 1
		await HD.through(0, false)
		await M._wait(0.5)
		_line(why == "" and opened and inside == 0 and wave == 1 and came > 0 and HD.inside == -1 and _reached(got, h.world, 1),
			"the stronghold: a word laid on its altar (%s), its door opened (%s), its hall entered (%d), wave %d come (%d monsters), out again at %.1f,%.1f" % ["yes" if why == "" else why, opened, inside, wave, came, h.world.x, h.world.y])
	# THE LARGE MAP, ALL OF IT SEEN
	_quiet()
	if M.sight != null:
		M.sight.see_all()
	M._mini.show_panel("map")
	await M._wait(0.5)
	await M._snap("%s/q6_%02d_map.png" % [dir, k])
	M._mini.show_panel("")
	if M._arg("film") == "1":
		await _film(dir, cm, lm, bossp)
	if M._arg("film") == "foreman":
		await _film_foreman(dir)
	print("QUARRYBIG: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])


## THE FILM: the floor laid afresh, and walked at his pace from where he comes in to the carvers' floor, back out and on past the
## lookout to below the boss's terrace; the monsters stand where they are laid (put by from the fight: it is the place's film).
func _film(dir: String, cm: Vector2, lm: Vector2, bossp: Vector2) -> void:
	await _go("town")
	await _go("floor6")
	DirAccess.make_dir_recursive_absolute(dir + "/film")
	M._monsters.process_mode = Node.PROCESS_MODE_DISABLED
	var legs: Array = [cm + Vector2(1.0, 1.0), lm, bossp + Vector2(0.0, 2.0)]
	var way: Array = []
	var from: Vector2 = h.world
	for to in legs:
		var g := _dist(Vector2i(int(floor(from.x)), int(floor(from.y))))
		var part := _way(g, to)
		if part.is_empty():
			print("QUARRYBIG film: no way from %s to %s" % [from, to])
			break
		way.append_array(part)
		from = part[part.size() - 1]
	# (the way smoothed: each second step its mark)
	var marks: Array = []
	for i in range(0, way.size(), 2):
		marks.append(way[i])
	if not way.is_empty():
		marks.append(way[way.size() - 1])
	# (nothing on the screen but the place and him: no points waiting to be spent from the checks before)
	M.loot.points = 0
	h.scene_pace = 1.0
	h.ride(0.0, PackedVector2Array())
	var f := 0
	var mi := 0
	var t := 0.0
	var skipped := 0
	# (a mark he cannot come within 0.5 of (a barrel or a chest on it) is let go once he has come no nearer it for half a second)
	var best := INF
	var still := 0.0
	while mi < marks.size() and t < 150.0:
		var to: Vector2 = marks[mi] - h.world
		if to.length() < 0.5 or still > 0.5:
			if still > 0.5:
				skipped += 1
			mi += 1
			still = 0.0
			best = INF
			continue
		h.ride_way = to.normalized()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var dd: float = (marks[mi] - h.world).length()
		if dd < best - 0.05:
			best = dd
			still = 0.0
		else:
			still += M.get_process_delta_time()
		if Engine.get_process_frames() % 2 == 0:
			_quiet()
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_jpg("%s/film/f%04d.jpg" % [dir, f], 0.9)
			f += 1
	h.ride_end()
	h.scene_pace = 0.0
	M._monsters.process_mode = Node.PROCESS_MODE_INHERIT
	_line(mi >= marks.size() and f > 0 and skipped <= 6 and h.world.distance_to(legs[legs.size() - 1]) < 3.5, "the film: %d frames, %d steps walked, %.0f s, %d marks let go, he ends at %.1f,%.1f" % [f, way.size(), t, skipped, h.world.x, h.world.y])


## THE FILM OF HIM HIMSELF (`--foreman=1 --film=foreman`): the floor laid afresh, the hero set down at the carvers' pit's mouth and
## walked in to him; him at his work till the hero himself wakes him (in his sight within 9 tiles, or struck; his pack waking does
## not), and the fight, the half-cuts about it; every frame, 30 a second, 18 s (film_foreman/).
func _film_foreman(dir: String) -> void:
	await _go("town")
	await _go("floor6")
	var fm = null
	for o in M._monsters.list:
		if is_instance_valid(o) and o.carvers == "foreman":
			fm = o
	_line(fm != null and fm.kind == "foreman", "the film of him: laid afresh on the carvers' floor (%s)" % [fm.kind if fm != null else "none"])
	if fm == null:
		return
	var d := dir + "/film_foreman"
	DirAccess.make_dir_recursive_absolute(d)
	if M.sight != null:
		M.sight.see_all()
	h.unhurt = true
	M.loot.points = 0
	_quiet()
	# (out of his sight: open floor 14 to 22 steps from him on foot and 11 tiles off or more, the furthest such; walked in to him by
	# the way on foot)
	var g0 := _dist(Vector2i(int(floor(fm.world.x)), int(floor(fm.world.y))))
	var from: Vector2 = fm.world + fm.face * 8.0
	var best := -1
	for i in g0.size():
		var st: int = g0[i]
		if st < 14 or st > 22 or st <= best:
			continue
		var w := Vector2(i % M.map.w + 0.5, i / M.map.w + 0.5)
		if w.distance_to(fm.world) >= 11.0 and M._monsters.clear(w.x, w.y, 0.4):
			best = st
			from = w
	var path: Array = _way(g0, from)
	path.reverse()
	var marks: Array = []
	for i in range(0, path.size(), 2):
		marks.append(path[i])
	var mi := 0
	h.world = M._free_near(from)
	h._place()
	fm.state = "sleep"
	fm.h2.a1["woke"] = false
	fm.h2.act = null
	fm._set_list("work", true)
	# (the film's own camera, nearer than the game's, between him and the hero; the screen's overlays put away)
	var cam := Camera2D.new()
	h.get_parent().add_child(cam)
	var hidden: Array = []
	for c in M.get_children():
		if c is CanvasLayer and c.visible:
			c.visible = false
			hidden.append(c)
	cam.offset = h._cam.offset
	cam.zoom = h._cam.zoom * 1.25
	cam.make_current()
	await M._wait(0.3)
	var k := 0
	var t := 0.0
	var woke := -1.0
	var woke_d := -1.0
	var woke_sees := false
	# (his pack up while he still works: a carver or a rubbling awake, him kneeling on)
	var pack_up := 0.0
	while t < 18.0:
		_quiet()
		await RenderingServer.frame_post_draw
		if t > 0.05:
			M.get_viewport().get_texture().get_image().save_jpg("%s/f%04d.jpg" % [d, k], 0.9)
			k += 1
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if not is_instance_valid(fm) or fm.dead:
			break
		if woke < 0.0 and fm.state != "sleep":
			woke = t
			woke_d = fm.world.distance_to(h.world)
			woke_sees = M._monsters.sees(fm.world, h.world)
		if woke < 0.0 and pack_up <= 0.0 and M._monsters.list.any(func(o): return is_instance_valid(o) and o != fm and o.pack_id == fm.pack_id and not o.dead and o.state != "sleep"):
			pack_up = t
		var mid: Vector2 = (fm.world + h.world) * 0.5
		cam.position = h.position + Iso.to_screen(mid.x, mid.y) - Iso.to_screen(h.world.x, h.world.y)
		var to: Vector2 = fm.world - h.world
		# (he walks in, by the way on foot, after a second of the Foreman at his work)
		while mi < marks.size() and (marks[mi] - h.world).length() < 0.5:
			mi += 1
		var go: Vector2 = (marks[mi] - h.world) if mi < marks.size() and to.length() > 4.0 else to
		h.auto_dir = Iso.to_screen(go.x, go.y).normalized() if to.length() > 1.8 and t > 1.5 else Vector2.ZERO
		if to.length() <= 2.2:
			h._turn(to.normalized())
		h.auto_attack = to.length() <= 2.2
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	for c in hidden:
		if is_instance_valid(c):
			c.visible = true
	h._cam.make_current()
	cam.queue_free()
	_line(k > 300 and woke >= 1.0 and woke_d <= 9.5 and woke_sees,
		"the film of him: %d frames; the hero set down %.1f tiles from him (%d steps on foot); him at his work till the hero himself woke him %.1f s in, %.1f tiles off, in his sight (%s); his pack up %s; his moves %s" % [k, from.distance_to(fm.world) if is_instance_valid(fm) else 0.0, best, woke, woke_d, woke_sees,
		("%.1f s in, him working on" % pack_up) if pack_up > 0.0 else "no sooner than him", M._monsters.used.keys().filter(func(x): return str(x).begins_with("foreman_"))])
