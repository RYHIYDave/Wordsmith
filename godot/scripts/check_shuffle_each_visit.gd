## A FLOOR'S PACKS LAID ANEW EACH VISIT, ITS CHECK (`--only=shuffle --shots=<dir>`; main.gd SHUFFLE_EACH_VISIT, shuffle_visit.gd). For
## floors 2, 5, 9, 13 and 17 as the game lays them (the longer ones longer): two visits, each by its own number, against the floor's
## files and each other:
##   1  the packs dealt differently: most of the packs that may move stand at another spot on the second visit than on the first.
##   2  kept: the bosses, every monster of no pack (the keybearers...), the strongholds' guards, every pack of a room that is no plain
##      or elite room or that the map marks as a set room or a set piece names (the keybearers' ground and the room before it, a lever's,
##      a gate's, the rooms a boss or one of no pack stands in): where the files lay them, on both visits; the chests,
##      barrels, urns and levers where the files lay them; the map's rooms as the files have them.
##   3  the totals: as many monsters, the same pay, as many chests, as the files.
##   4  every pack dealt: whole (its members within the spread of the spot it took), on open floor, inside its spot's room, its
##      leader where that spot's leader stood, no monster nearer another pack's than the files' own nearest.
##   5  brought back: the run written and read back (save.gd), the floor laid again: as before it, monster for monster.
## Then an endless level (floor 9): two visits dealt differently, its boss where he was. Pictures: floor 9's large map on its two
## visits, every monster seen (the elite and the rare marked), and a plot of each visit's packs (<dir>/shuffle_f9_*). A line a thing,
## OK or WRONG; then the sum, SHUFFLE. The deal alone (main.gd visit_roll off): the packs made anew on each visit, NEW_EACH_VISIT, are
## check_visit_words.gd's (`--only=visitwords`).
extends RefCounted

const Main := preload("res://scripts/main.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const ShuffleVisit := preload("res://scripts/shuffle_visit.gd")
const Save := preload("res://scripts/save.gd")
const FLOORS := [2, 5, 9, 13, 17]

var M
var h
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SHUFFLE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _json(path: String):
	return JSON.parse_string(FileAccess.get_file_as_string(path))


func _go(place: String, seed: int) -> void:
	if seed >= 0:
		M.visit_next = seed
	M.go_to(place, "start")
	await M._wait(0.3)
	var t := 0.0
	while (M.place != place or M._going) and t < 20.0:
		await M._wait(0.2)
		t += 0.2
	await M._wait(0.3)


## (the floor as laid: each of its file's monsters' place by its id, as dealt (main.gd floor_mdata); the props; the rooms)
func _snap_floor() -> Dictionary:
	var at := {}
	for m in M.visit_mdata.get("monsters", []):
		at[int(m["id"])] = Vector2(float(m["x"]), float(m["y"]))
	var props: Array = M.map.props.map(func(p): return [str(p["kind"]), float(p["x"]), float(p["y"])])
	var live := 0
	var pay := 0.0
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.id >= 0 and at.has(m.id):
			live += 1
			pay += float(m.xp)
	return {"at": at, "props": props, "rooms": M.map.rooms.duplicate(true), "packs": M.map.packs.duplicate(), "lay": M.visit_lay.duplicate(true),
		"seed": M.visit_seed, "live": live, "pay": pay, "mdata": M.visit_mdata.duplicate(true)}


## (the packs the owner's list keeps where they are, by the files: bosses, no pack, strongholds' guards, packs of rooms not plain or
## elite, of set rooms, of the rooms a set piece names, the cell row's own, the patients in beds)
func _kept_ids(Mo: Dictionary, L: Dictionary) -> Dictionary:
	var rooms := {}
	for r in L["rooms"]:
		rooms[int(r["id"])] = r
	var named := {}
	if L.get("keyGate") is Dictionary:
		named[int(L["keyGate"]["room"])] = true
		var before := int(rooms[int(L["keyGate"]["room"])]["path"]) - 1
		for r in L["rooms"]:
			if int(r.get("path", -9)) == before:
				named[int(r["id"])] = true
	# (the rooms a boss or one of no pack stands in)
	for m in Mo["monsters"]:
		if bool(m.get("boss", false)) or int(m.get("packId", -1)) < 0:
			for r in L["rooms"]:
				if FloorMap.in_room(r, Vector2(float(m["x"]), float(m["y"]))):
					named[int(r["id"])] = true
	for l in L.get("levers", []):
		named[int(l["room"])] = true
	for d in L.get("doors", []):
		if str(d["kind"]) != "door":
			named[int(d["room"])] = true
	var lp: Array = L.get("packs", [])
	var out := {}
	for m in Mo["monsters"]:
		var pid := int(m.get("packId", -1))
		var keep: bool = bool(m.get("boss", false)) or pid < 0 or pid >= lp.size() or m.get("row") != null or (m.get("a1") is Dictionary and m["a1"].has("bed"))
		if not keep:
			var rid := int(lp[pid])
			if rid >= 0:
				var r: Dictionary = rooms.get(rid, {})
				keep = r.is_empty() or not (str(r.get("kind", "")) in ["normal", "elite"]) or named.has(rid)
				for f in ["temple", "stoker", "row", "gated", "nook", "locks"]:
					keep = keep or (r.get(f) != null and r.get(f) != false)
		if keep:
			out[int(m["id"])] = pid
	# (a pack with one kept member is kept whole)
	var kp := {}
	for id in out:
		kp[out[id]] = true
	for m in Mo["monsters"]:
		if kp.has(int(m.get("packId", -1))) and int(m.get("packId", -1)) >= 0:
			out[int(m["id"])] = int(m["packId"])
	return out


## (each pack's middle, by the monsters' places)
func _mids(Mo: Dictionary, at: Dictionary) -> Dictionary:
	var sum := {}
	var cnt := {}
	for m in Mo["monsters"]:
		var pid := int(m.get("packId", -1))
		if pid < 0:
			continue
		var p: Vector2 = at[int(m["id"])]
		sum[pid] = sum.get(pid, Vector2.ZERO) + p
		cnt[pid] = int(cnt.get(pid, 0)) + 1
	var out := {}
	for pid in sum:
		out[pid] = sum[pid] / float(cnt[pid])
	return out


## (the nearest two monsters of different packs stand, over the floor)
func _nearest_apart(ms: Array) -> float:
	var best := INF
	for i in ms.size():
		var a: Dictionary = ms[i]
		var pa := Vector2(float(a["x"]), float(a["y"]))
		for j in range(i + 1, ms.size()):
			var b: Dictionary = ms[j]
			if int(a.get("packId", -1)) == int(b.get("packId", -1)) and int(a.get("packId", -1)) >= 0:
				continue
			best = minf(best, pa.distance_to(Vector2(float(b["x"]), float(b["y"]))))
	return best


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	M.chained_seed = 5
	M.altar_seed = 5
	_line(Main.SHUFFLE_EACH_VISIT, "the switch SHUFFLE_EACH_VISIT is on")
	# (the deal alone: the packs as the files have them, not made anew (NEW_EACH_VISIT: check_visit_words.gd))
	var was_roll: bool = M.visit_roll
	M.visit_roll = false
	for d in FLOORS:
		await _floor(d)
	await _endless()
	M.visit_roll = was_roll
	print("SHUFFLE: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])


func _floor(d: int) -> void:
	var place := "floor%d" % d
	var fdir: String = Main.dir_of(place)
	var Mo: Dictionary = _json(fdir + "/monsters.json")
	var L: Dictionary = _json(fdir + "/layout.json")
	var file_at := {}
	for m in Mo["monsters"]:
		file_at[int(m["id"])] = Vector2(float(m["x"]), float(m["y"]))
	await _go(place, 1000 + d)
	var A := _snap_floor()
	if d == 9:
		await _pictures(d, "1")
	await _go(place, 2000 + d)
	var B := _snap_floor()
	if d == 9:
		await _pictures(d, "2")
	var tag := "floor %d (%s), visits %d and %d" % [d, fdir.get_file(), int(A["seed"]), int(B["seed"])]
	# 1 dealt differently
	var groups: Dictionary = B["lay"].get("groups", {})
	var may := 0
	for g in groups:
		if (groups[g] as Array).size() >= 2:
			may += (groups[g] as Array).size()
	var ma := _mids(Mo, A["at"])
	var mb := _mids(Mo, B["at"])
	var differ := 0
	for g in groups:
		for pid in groups[g]:
			if (ma[pid] as Vector2).distance_to(mb[pid]) > 0.5:
				differ += 1
	_line(may >= 4 and differ * 2 >= may, "%s: %d packs may move (%s); %d stand elsewhere on the second visit than on the first; moved %d and %d from the files" \
		% [tag, may, ", ".join(PackedStringArray(groups.keys().map(func(k): return "%s %d" % [k, (groups[k] as Array).size()]))), differ, (A["lay"]["moved"] as Dictionary).size(), (B["lay"]["moved"] as Dictionary).size()])
	# 2 kept
	var kept := _kept_ids(Mo, L)
	var off: Array = []
	var bosses := 0
	var packless := 0
	for id in kept:
		if not (A["at"][id] as Vector2).is_equal_approx(file_at[id]) or not (B["at"][id] as Vector2).is_equal_approx(file_at[id]):
			off.append(id)
	for m in Mo["monsters"]:
		if bool(m.get("boss", false)):
			bosses += 1
		elif int(m.get("packId", -1)) < 0:
			packless += 1
	var moved_kept: Array = []
	for lay in [A["lay"], B["lay"]]:
		for pid in lay["moved"]:
			if kept.values().has(int(pid)):
				moved_kept.append(pid)
	_line(off.is_empty() and moved_kept.is_empty() and kept.size() > 0, "%s: %d monsters kept where the files lay them (bosses %d, of no pack %d: %s; the rest of kept rooms and set pieces), on both visits; out of place %s, kept packs moved %s" \
		% [tag, kept.size(), bosses, packless, ", ".join(PackedStringArray(Mo["monsters"].filter(func(m): return int(m.get("packId", -1)) < 0).map(func(m): return str(m["kind"])))), off, moved_kept])
	var fprops: Array = (L["props"] as Array).map(func(p): return [str(p["kind"]), float(p["x"]), float(p["y"])])
	var rooms_same: bool = str(A["rooms"]) == str(L["rooms"]) and str(B["rooms"]) == str(L["rooms"])
	_line(str(A["props"]) == str(fprops) and str(B["props"]) == str(fprops) and rooms_same, "%s: the %d chests and %d other props where the files lay them, the %d rooms as the files have them" \
		% [tag, fprops.filter(func(p): return p[0] == "chest").size(), fprops.filter(func(p): return p[0] != "chest").size(), (L["rooms"] as Array).size()])
	# 3 totals
	# (floor 5: room 10's packs taken off the floor as the keybearers are set before the door, on both visits: key_gate.gd setup)
	var off_floor: int = M.key_gate.removed if M.key_gate != null else 0
	var dealt_n: int = (A["mdata"]["monsters"] as Array).size()
	_line(int(A["live"]) == int(B["live"]) and int(A["live"]) + off_floor == (Mo["monsters"] as Array).size() and dealt_n == (Mo["monsters"] as Array).size() and absf(float(A["pay"]) - float(B["pay"])) < 0.01,
		"%s: monsters on the floor %d and %d (the files %d, dealt %d, taken off for the keybearers %d), pay %.1f and %.1f" % [tag, int(A["live"]), int(B["live"]), (Mo["monsters"] as Array).size(), dealt_n, off_floor, float(A["pay"]), float(B["pay"])])
	# 4 every pack dealt, whole and on good ground
	var faults: Array = []
	var file_mids := _mids(Mo, file_at)
	var spread := {}
	for m in Mo["monsters"]:
		var pid := int(m.get("packId", -1))
		if pid >= 0:
			spread[pid] = maxf(float(spread.get(pid, 0.0)), (file_at[int(m["id"])] as Vector2).distance_to(file_mids[pid]))
	var map: FloorMap = M.map
	var V: Dictionary = B
	var vm: Dictionary = V["mdata"]
	var leaders := 0
	for m in vm["monsters"]:
		var pid := int(m.get("packId", -1))
		if not V["lay"]["moved"].has(pid):
			continue
		var took: int = int(V["lay"]["moved"][pid])
		var p := Vector2(float(m["x"]), float(m["y"]))
		var rid := int(V["packs"][pid])
		if rid != int(L["packs"][took]):
			faults.append("pack %d room %d, not its spot's %d" % [pid, rid, int(L["packs"][took])])
		if not map.walkable(floori(p.x), floori(p.y)):
			faults.append("%s %d on no floor" % [m["kind"], int(m["id"])])
		# (out of its room's square only where the spot's own stood so in the files: a room's square is not all of its ground)
		if rid >= 0 and not FloorMap.in_room(map.room(rid), p) and not _stood(Mo, took, p):
			faults.append("%s %d out of its room" % [m["kind"], int(m["id"])])
		if p.distance_to(file_mids[took]) > maxf(float(spread[took]), float(spread[pid])) + 3.0:
			faults.append("%s %d %.1f from its spot" % [m["kind"], int(m["id"]), p.distance_to(file_mids[took])])
		for o in map.lookouts:
			if Vector2(float(o["x"]), float(o["y"])).distance_to(p) < 12.0:
				faults.append("%s %d within 12 of a lookout" % [m["kind"], int(m["id"])])
		if str(m.get("rarity", "")) == "leader":
			var lead_at := Vector2.INF
			for f in Mo["monsters"]:
				if int(f.get("packId", -1)) == took and str(f.get("rarity", "")) == "leader":
					lead_at = Vector2(float(f["x"]), float(f["y"]))
			if lead_at != Vector2.INF:
				leaders += 1
				if not p.is_equal_approx(lead_at):
					faults.append("pack %d's leader not where pack %d's stood" % [pid, took])
	var near_file := _nearest_apart(Mo["monsters"])
	var near_now := _nearest_apart(vm["monsters"])
	if near_now < minf(near_file, ShuffleVisit.APART) - 0.001:
		faults.append("two packs %.2f apart (the files' nearest %.2f)" % [near_now, near_file])
	_line(faults.is_empty(), "%s: %d packs dealt on the second visit, each whole, on open floor, in its spot's room (%d leaders where their spot's stood); the nearest two of different packs %.2f apart (the files' %.2f) %s" \
		% [tag, (V["lay"]["moved"] as Dictionary).size(), leaders, near_now, near_file, faults.slice(0, 6)])
	# 5 brought back
	var run: Dictionary = Save.run_of(M)
	var kept_visit = run.get("visit")
	Save.restore_run(M, JSON.parse_string(JSON.stringify(run)))
	await _go(place, -1)
	var C := _snap_floor()
	var same := int(C["seed"]) == int(B["seed"])
	var diffs := 0
	for id in B["at"]:
		if not C["at"].has(id) or not (C["at"][id] as Vector2).is_equal_approx(B["at"][id]):
			diffs += 1
	_line(same and diffs == 0 and str(C["packs"]) == str(B["packs"]), "%s: the run written (its visit %s) and read back, the floor laid again: visit %d, %d monsters out of place" % [tag, kept_visit, int(C["seed"]), diffs])
	# (and a fresh coming onto it after that rolls a new one)
	await _go(place, -1)
	var D := _snap_floor()
	_line(int(D["seed"]) != int(C["seed"]), "%s: come onto again afresh: a new visit %d" % [tag, int(D["seed"])])


func _endless() -> void:
	M.endless = 1
	M.in_endless = true
	M.endless_floor = 9
	var place := "floor9"
	await _go(place, 3009)
	var A := _snap_floor()
	await _go(place, 4009)
	var B := _snap_floor()
	var boss_same := true
	for m in A["mdata"]["monsters"]:
		if bool(m.get("boss", false)) or int(m.get("packId", -1)) < 0:
			boss_same = boss_same and B["at"].has(int(m["id"])) and (B["at"][int(m["id"])] as Vector2).is_equal_approx(A["at"][int(m["id"])])
	var differ := 0
	for pid in B["lay"]["moved"]:
		if not A["lay"]["moved"].has(pid) or int(A["lay"]["moved"][pid]) != int(B["lay"]["moved"][pid]):
			differ += 1
	_line(M.in_endless and differ >= 4 and boss_same, "an endless level (floor 9), visits %d and %d: %d packs dealt otherwise; the boss and those of no pack where they were: %s" % [int(A["seed"]), int(B["seed"]), differ, boss_same])
	M.in_endless = false
	M.endless = 0


## (floor `d`'s large map, every monster seen; and a plot of its packs: the floor's ground, kept monsters white, dealt ones by pack)
func _pictures(d: int, k: String) -> void:
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	if M.sight != null:
		M.sight.see_all()
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.seen = true
	M._mini.show_panel("map")
	await M._wait(0.5)
	await M._snap("%s/shuffle_f%d_visit%s_map.png" % [dir, d, k])
	M._mini.show_panel("")
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.seen = false
	var map: FloorMap = M.map
	var S := 3
	var img := Image.create(map.w * S, map.h * S, false, Image.FORMAT_RGB8)
	img.fill(Color("#101014"))
	for ty in map.h:
		for tx in map.w:
			if map.walkable(tx, ty):
				img.fill_rect(Rect2i(tx * S, ty * S, S, S), Color("#3a3a44"))
	var moved: Dictionary = M.visit_lay.get("moved", {})
	for m in M.visit_mdata["monsters"]:
		var pid := int(m.get("packId", -1))
		var c := Color.WHITE
		if moved.has(pid) or _in_groups(pid):
			c = Color.from_hsv(fmod(float(pid) * 0.137, 1.0), 0.85, 1.0)
		if bool(m.get("boss", false)):
			c = Color("#ff3030")
		var x := floori(float(m["x"]) * S)
		var y := floori(float(m["y"]) * S)
		img.fill_rect(Rect2i(x - 2, y - 2, 5, 5), c)
	img.save_png("%s/shuffle_f%d_visit%s_plot.png" % [dir, d, k])
	print("SHUFFLE pictures: floor %d visit %s" % [d, k])


## (whether one of pack `pid` stood at `p` in the files)
func _stood(Mo: Dictionary, pid: int, p: Vector2) -> bool:
	for f in Mo["monsters"]:
		if int(f.get("packId", -1)) == pid and Vector2(float(f["x"]), float(f["y"])).is_equal_approx(p):
			return true
	return false


func _in_groups(pid: int) -> bool:
	for g in M.visit_lay.get("groups", {}):
		if (M.visit_lay["groups"][g] as Array).has(pid):
			return true
	return false
