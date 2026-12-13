## NEW KINDS AND NEW WORDS EACH VISIT, ITS CHECK (`--only=visitwords --shots=<dir>`; main.gd NEW_EACH_VISIT, shuffle_visit.gd _roll).
## For floors 2, 5, 9, 13 and 17 as the game lays them (the longer ones longer), two visits each by its own number, against the floor's
## files and each other; then an endless level (floor 9):
##   1  made anew: on the second visit most of the packs made anew have other words than on the first, and some another kind.
##   2  kept: every monster of no pack made anew (the bosses, those of no pack, the kept rooms' and set pieces') as the files have it:
##      its kind, words, name, life, blows, pace, pay.
##   3  every one made anew: its kind one of the floor's own packs' of the same kind of place; its words of the level's own (loot.gd
##      words_found_at), never two of Flame, Frost and Lightning, as many as a pack of its kind and rank has in the files; its name,
##      life, blows, pace, shield and pay as the files' own monster of its kind and rank with the same Power, Swift and Guarding has
##      them (and its name that one's with its own words' fronts); its picture one of the files'.
##   4  each pack made anew: one set of words, a yellow pack's leader with them whole and his minions at half, a blue pack's on all,
##      a plain pack's none; leader and minions of kinds a pack of the files has together; a dancer's partner one of its own pack.
##   5  on good ground: each on open floor, the nearest two of different packs no nearer than the files' nearest (or 0.8).
##   6  brought back: the run written and read back, the floor laid again: the same kinds, words and places, one for one.
##   7  the pay: over 20 visits' numbers, the floor's pay (its monsters' together) and its count of monsters on average within 4% of the
##      files'.
## A line a thing, OK or WRONG; then the sum, VISITWORDS. A list of each visit's packs made anew: <dir>/visitwords_f<N>.txt.
extends RefCounted

const Main := preload("res://scripts/main.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const ShuffleVisit := preload("res://scripts/shuffle_visit.gd")
const Climbers := preload("res://scripts/climbers.gd")
const Save := preload("res://scripts/save.gd")
const Words := preload("res://scripts/words.gd")
const FLOORS := [2, 5, 9, 13, 17]
const ELEMENTS := ["fire", "frost", "lightning"]

var M
var h
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("VISITWORDS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _json(path: String):
	# (a floor's other layings are kept packed, as the game reads them: packed.gd)
	return JSON.parse_string(preload("res://scripts/packed.gd").text(path))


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


func _snap() -> Dictionary:
	# (A FLOOR LAID NEW ON EACH VISIT, new_floor.gd: the laying this visit laid, whose files it is held against)
	return {"seed": M.visit_seed, "lay": M.visit_lay.duplicate(true), "mdata": M.visit_mdata.duplicate(true), "files": Main.files_of(M.place)}


func run(main, hero, out_dir: String) -> void:
	M = main
	h = hero
	dir = out_dir
	M.chained_seed = 5
	M.altar_seed = 5
	_line(Main.NEW_EACH_VISIT and M.visit_roll and Main.SHUFFLE_EACH_VISIT, "the switches NEW_EACH_VISIT and SHUFFLE_EACH_VISIT are on")
	for d in FLOORS:
		await _floor(d, false)
	M.endless = 1
	M.in_endless = true
	M.endless_floor = 9
	await _floor(9, true)
	M.in_endless = false
	M.endless = 0
	print("VISITWORDS: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])


## (a pack's members by pack, of monsters `ms`)
func _by_pack(ms: Array) -> Dictionary:
	var out := {}
	for m in ms:
		var pid := int(m.get("packId", -1))
		if not out.has(pid):
			out[pid] = []
		out[pid].append(m)
	return out


## (the fronts of a monster's words before its kind's name stripped: what is left of its name)
func _tail(m: Dictionary) -> String:
	var name := str(m.get("name", ""))
	var the := "The " if name.begins_with("The ") else ""
	var rest := name.substr(the.length())
	var r := str(m.get("rarity", ""))
	if (r == "blue" or r == "leader") and not (m.get("words", []) as Array).is_empty():
		var pre := " ".join(PackedStringArray((m["words"] as Array).map(func(w): return str(Words.word(str(w))["front"]))))
		if rest.begins_with(pre + " "):
			rest = rest.substr(pre.length() + 1)
	return the + rest


func _share(m: Dictionary, w: String) -> float:
	if not (m.get("words", []) as Array).has(w):
		return 0.0
	return 0.5 if (m.get("half", []) as Array).has(w) else 1.0


## (what Power, Swift and Guarding give one, and its rank: what its numbers go by)
func _key(m: Dictionary) -> String:
	return "%s|%s|%s|%.2f|%.2f|%.2f" % [m["kind"], str(m.get("rarity", "")), str(m.get("elite", false)), _share(m, "power"), _share(m, "swift"), _share(m, "guarding")]


## (a prize on an endless level: Plundering or Greed carried, and fought with: main.gd RARE_CARRY, not of the visit's words)
func _prized(m: Dictionary) -> bool:
	var c: Array = m.get("carries", [])
	return c.size() == 1 and (c[0] == "plundering" or c[0] == "greed")


func _floor(d: int, endless: bool) -> void:
	var place := "floor%d" % d
	var s0 := (3000 if endless else 1000) + d
	await _go(place, s0)
	var A := _snap()
	await _go(place, s0 + 1000)
	var B := _snap()
	# (A FLOOR LAID NEW ON EACH VISIT, new_floor.gd: each visit held against the files of the laying it laid, not today's first one:
	# floors 2, 5, 9 (and 1, 3, 4, 6, 7, 8, 10, 19) have more than one, and two visits may lay two)
	var fdir: String = "res://assets/" + str(B["files"])
	var Mo: Dictionary = _json(fdir + "/monsters.json")
	var L: Dictionary = _json(fdir + "/layout.json")
	var MoA: Dictionary = Mo if str(A["files"]) == str(B["files"]) else _json("res://assets/" + str(A["files"]) + "/monsters.json")
	var tag := "%s %d (%s), visits %d and %d" % ["an endless level, floor" if endless else "floor", d, fdir.get_file(), int(A["seed"]), int(B["seed"])]
	var P: int = M.endless_power() if M.in_endless else d
	var pool: Array = M.loot.words_found_at(P)
	var file_packs := _by_pack(Mo["monsters"])
	var fa := _by_pack(A["mdata"]["monsters"])
	var fb := _by_pack(B["mdata"]["monsters"])
	var ra: Dictionary = A["lay"].get("rolled", {})
	var rb: Dictionary = B["lay"].get("rolled", {})
	# 1 made anew
	var kinds_differ := 0
	var words_differ := 0
	var worded := 0
	var mixed := 0
	var groups: Dictionary = B["lay"].get("groups", {})
	var in_group := {}
	for g in groups:
		var ks := {}
		for pid in groups[g]:
			in_group[int(pid)] = g
			ks[str(file_packs[pid][0]["kind"])] = true
		if ks.size() >= 2:
			mixed += (groups[g] as Array).size()
	for pid in rb:
		if not ra.has(pid):
			continue
		if str(ra[pid]["kind"]) != str(rb[pid]["kind"]):
			kinds_differ += 1
		if not (ra[pid]["words"] as Array).is_empty() or not (rb[pid]["words"] as Array).is_empty():
			worded += 1
			if str(ra[pid]["words"]) != str(rb[pid]["words"]):
				words_differ += 1
	_line(rb.size() >= 4 and worded >= 2 and words_differ * 3 >= worded * 2 and (mixed == 0 or kinds_differ * 5 >= mixed), "%s: %d packs made anew (of %d the deal may move); of %d with words, %d with other words on the second visit; %d of another kind (%d packs of places with more than one kind)" \
		% [tag, rb.size(), in_group.size(), worded, words_differ, kinds_differ, mixed])
	# 2 kept
	var faults: Array = []
	var kept := 0
	for V in [A, B]:
		var VMo: Dictionary = MoA if is_same(V, A) else Mo
		var by_id := {}
		for m in VMo["monsters"]:
			by_id[int(m["id"])] = m
		var rolled: Dictionary = V["lay"].get("rolled", {})
		var seen := {}
		for m in V["mdata"]["monsters"]:
			var pid := int(m.get("packId", -1))
			if rolled.has(pid):
				continue
			var id := int(m["id"])
			seen[id] = true
			if _prized(m):
				continue
			var f = by_id.get(id)
			# (FLOOR 2'S WALL CLIMBERS: laid after the packs by their set piece, climbers.gd, never in the files)
			if f == null and str(m["kind"]) == Climbers.KIND:
				continue
			if f == null:
				# (one more of a kept pack as an endless level's packs grow: main.gd grow_packs, a copy of one of it)
				if not endless:
					faults.append("%s %d not in the files" % [m["kind"], id])
				continue
			# (THE BOSSES' WORDS NEW EACH VISIT: a boss made anew keeps all but his words and what they make: check_boss_words.gd)
			var ks: Array = ["kind", "words", "name", "maxLife", "dmgMin", "dmgMax", "speed", "xp", "shield", "packId", "figure", "rarity"]
			if (V["lay"].get("bosses", {}) as Dictionary).has(id):
				ks = ["kind", "xp", "packId", "figure", "rarity"]
			for k in ks:
				if str(m.get(k)) != str(f.get(k)):
					faults.append("%s %d's %s %s, the files' %s" % [m["kind"], id, k, str(m.get(k)), str(f.get(k))])
		kept = seen.size()
		for m in VMo["monsters"]:
			var pid := int(m.get("packId", -1))
			if not rolled.has(pid) and not seen.has(int(m["id"])) and not _prized(m) and not (M.key_gate != null and int(M.key_gate.removed) > 0):
				faults.append("%s %d gone" % [m["kind"], int(m["id"])])
	_line(faults.is_empty() and kept > 0, "%s: %d monsters not made anew (bosses, of no pack, the kept rooms' and set pieces', a pack a rule of its own made), each as the files have it, on both visits %s" \
		% [tag, kept, faults.slice(0, 6)])
	# 3 every one made anew (each visit against the files of the laying it laid, and its own groups: new_floor.gd)
	faults = []
	var checked := 0
	var unmatched := 0
	for V in [A, B]:
		var VMo: Dictionary = MoA if is_same(V, A) else Mo
		var vfile := _by_pack(VMo["monsters"])
		var vin := {}
		var vgroups: Dictionary = V["lay"].get("groups", {})
		for g in vgroups:
			for pid in vgroups[g]:
				vin[int(pid)] = g
		var like := {}
		var kinds_of := {}
		var counts := {}
		var tails := {}
		var figures := {}
		for pid in vfile:
			if pid < 0 or not vin.has(int(pid)):
				continue
			var g: String = vin[int(pid)]
			if not kinds_of.has(g):
				kinds_of[g] = {}
			var ms: Array = vfile[pid]
			var nw := 0
			for m in ms:
				nw = maxi(nw, (m.get("words", []) as Array).size())
			for m in ms:
				kinds_of[g][str(m["kind"])] = true
				counts["%s|%s" % [m["kind"], str(m.get("rarity", ""))]] = (counts.get("%s|%s" % [m["kind"], str(m.get("rarity", ""))], {}) as Dictionary).merged({nw: true})
				like[_key(m)] = m
				tails["%s|%s" % [m["kind"], _tail(m)]] = true
				figures["%s|%s" % [m["kind"], str(m["figure"])]] = true
		var rolled: Dictionary = V["lay"].get("rolled", {})
		var vp := _by_pack(V["mdata"]["monsters"])
		for pid in rolled:
			var g: String = vin.get(int(pid), "")
			for m in vp.get(pid, []):
				if _prized(m):
					continue
				checked += 1
				var k := str(m["kind"])
				var ws: Array = m.get("words", [])
				if not (kinds_of.get(g, {}) as Dictionary).has(k):
					faults.append("%s in pack %d: no kind of its place (%s)" % [k, pid, g])
				for w in ws:
					if not pool.has(w):
						faults.append("%s %d's word %s not of the level's" % [k, int(m["id"]), w])
				if ws.filter(func(w): return ELEMENTS.has(w)).size() > 1:
					faults.append("%s %d with two elements %s" % [k, int(m["id"]), ws])
				if not (counts.get("%s|%s" % [k, str(m.get("rarity", ""))], {}) as Dictionary).has(ws.size()):
					faults.append("%s %d with %d words, as none of its rank in the files" % [k, int(m["id"]), ws.size()])
				if not figures.has("%s|%s" % [k, str(m["figure"])]):
					faults.append("%s %d's picture %s not the files'" % [k, int(m["id"]), m["figure"]])
				if not tails.has("%s|%s" % [k, _tail(m)]):
					faults.append("%s %d's name %s" % [k, int(m["id"]), m["name"]])
				var f = like.get(_key(m))
				if f == null:
					# (none in the files with just these words' shares: its numbers by the rule, from one of its kind and rank without them)
					unmatched += 1
					f = _by_rule(like, m)
				if f == null:
					faults.append("%s %d: none of its kind and rank in the files" % [k, int(m["id"])])
					continue
				for key in ["maxLife", "shield", "xp", "r", "elite", "champion"]:
					if absf(float(m.get(key, 0)) - float(f.get(key, 0))) > 0.001:
						faults.append("%s %d's %s %s, the files' %s" % [k, int(m["id"]), key, str(m.get(key)), str(f.get(key))])
				for key in ["dmgMin", "dmgMax"]:
					if absf(float(m[key]) - float(f[key])) > 0.001 * maxf(1.0, float(f[key])):
						faults.append("%s %d's %s %.3f, the files' %.3f" % [k, int(m["id"]), key, float(m[key]), float(f[key])])
				# (pace: a kind whose pace is each one's own (the royals' shadows) by its own; any other the files')
				if not _pace_of_kind(VMo, m):
					faults.append("%s %d's pace %.3f" % [k, int(m["id"]), float(m["speed"])])
	_line(faults.is_empty() and checked > 0, "%s: %d monsters made anew, each a kind of its place's on the floor, words of the level's (%d of them), its name, life, blows, pace, shield and pay as the files' own of its kind, rank and words (%d by the rule, none in the files with just those words) %s" \
		% [tag, checked, pool.size(), unmatched, faults.slice(0, 6)])
	# 4 each pack (each visit against its own laying's files)
	faults = []
	var packs_n := 0
	for V in [A, B]:
		var pairs := {}
		var vfile4 := _by_pack((MoA if is_same(V, A) else Mo)["monsters"])
		for pid in vfile4:
			if pid < 0:
				continue
			var lk := ""
			var mk := {}
			for m in vfile4[pid]:
				if str(m.get("rarity", "")) == "leader":
					lk = str(m["kind"])
				elif str(m.get("rarity", "")) == "minion":
					mk[str(m["kind"])] = true
			for k in mk:
				pairs["%s>%s" % [lk, k]] = true
		var rolled: Dictionary = V["lay"].get("rolled", {})
		var vp := _by_pack(V["mdata"]["monsters"])
		for pid in rolled:
			packs_n += 1
			var ms: Array = vp.get(pid, []).filter(func(m): return not _prized(m))
			var ws = rolled[pid]["words"]
			# (a leader carrying an endless level's prize, Plundering or Greed (main.gd RARE_CARRY), is still the pack's leader)
			var leaders: Array = vp.get(pid, []).filter(func(m): return str(m.get("rarity", "")) == "leader")
			var ids := {}
			for m in ms:
				ids[int(m["id"])] = true
			for m in ms:
				var r := str(m.get("rarity", ""))
				var mw: Array = m.get("words", [])
				var mh: Array = m.get("half", [])
				if r == "leader" and (str(mw) != str(ws) or not mh.is_empty()):
					faults.append("pack %d's leader %s %s" % [pid, mw, mh])
				elif r == "minion" and (str(mw) != str(ws) or str(mh) != str(ws)):
					faults.append("pack %d's minion %s %s" % [pid, mw, mh])
				elif r == "blue" and (str(mw) != str(ws) or not mh.is_empty()):
					faults.append("pack %d's blue %s" % [pid, mw])
				elif r == "" and not mw.is_empty():
					faults.append("pack %d's plain one with %s" % [pid, mw])
				if r == "minion" and leaders.size() == 1 and not pairs.has("%s>%s" % [leaders[0]["kind"], m["kind"]]):
					faults.append("pack %d: %s leading %s" % [pid, leaders[0]["kind"], m["kind"]])
				var a1 = m.get("a1")
				if a1 is Dictionary and a1.has("partner") and int(a1["partner"]) >= 0 and not ids.has(int(a1["partner"])):
					faults.append("pack %d: dancer %d's partner %d not of it" % [pid, int(m["id"]), int(a1["partner"])])
			if leaders.size() > 1 or (leaders.is_empty() and ms.any(func(m): return str(m.get("rarity", "")) == "minion")):
				faults.append("pack %d with %d leaders" % [pid, leaders.size()])
	_line(faults.is_empty() and packs_n > 0, "%s: %d packs made anew (both visits), each one set of words, a leader's whole and his minions' at half, a blue pack's on all, a plain one's none, leader and minions of kinds led so in the files, dancers partnered within %s" \
		% [tag, packs_n, faults.slice(0, 6)])
	# 5 on good ground
	faults = []
	var map: FloorMap = M.map
	# (the floor's files laid here by the check itself with the second visit's number: as the game laid it, one for one (6). On an
	# endless level its packs grow after, by dice of their own (main.gd grow_packs): those grown are not of the visit's laying)
	var keep_packs: Array = map.packs.duplicate()
	var orig: Array = (L["packs"] as Array).duplicate()
	map.packs = orig.duplicate()
	var laid: Dictionary = Mo.duplicate(true)
	ShuffleVisit.lay(laid, map, int(B["seed"]), {"pool": pool, "depth": d, "kinds": true, "bosses": Main.BOSS_WORDS_EACH_VISIT})
	map.packs = keep_packs
	var laid_ids := {}
	for m in laid["monsters"]:
		laid_ids[int(m["id"])] = true
	for m in B["mdata"]["monsters"]:
		if not rb.has(int(m.get("packId", -1))):
			continue
		var p := Vector2(float(m["x"]), float(m["y"]))
		if not map.walkable(floori(p.x), floori(p.y)):
			faults.append("%s %d on no floor" % [m["kind"], int(m["id"])])
	var near_file := _nearest_apart(Mo["monsters"])
	var near_now := _nearest_apart(B["mdata"]["monsters"])
	if near_now < minf(near_file, ShuffleVisit.APART) - 0.001:
		faults.append("two packs %.2f apart (the files' nearest %.2f)" % [near_now, near_file])
	# (and any two, of one pack too: none on another)
	var any_file := _nearest_any(Mo["monsters"], {})
	var any_now := _nearest_any((B["mdata"]["monsters"] as Array).filter(func(m): return laid_ids.has(int(m["id"]))), rb)
	if any_now < minf(any_file, ShuffleVisit.APART) - 0.001:
		faults.append("two %.2f apart (the files' nearest %.2f)" % [any_now, any_file])
	_line(faults.is_empty(), "%s: every one made anew on open floor; the nearest two of different packs %.2f apart (the files' %.2f), the nearest two of those made anew and any other %.2f (the files' %.2f) %s" \
		% [tag, near_now, near_file, any_now, any_file, faults.slice(0, 6)])
	# 6 brought back
	var run: Dictionary = Save.run_of(M)
	Save.restore_run(M, JSON.parse_string(JSON.stringify(run)))
	await _go(place, -1)
	var C := _snap()
	var diffs := 0
	var what: Array = []
	# (and laid on the same laying of the floor: new_floor.gd, the save's `visit.layout`)
	if str(C["files"]) != str(B["files"]):
		diffs += 1
	var lm: Array = laid["monsters"]
	for V in [B, C]:
		var at := {}
		for m in V["mdata"]["monsters"]:
			at[int(m["id"])] = m
		for m in lm:
			var o = at.get(int(m["id"]))
			if o == null:
				diffs += 1
				what.append("%s %d not laid" % [m["kind"], int(m["id"])])
				continue
			if _prized(o):
				continue
			for k in ["kind", "words", "half", "name", "maxLife", "dmgMin", "speed", "xp", "x", "y", "packId", "figure"]:
				if str(o.get(k)) != str(m.get(k)):
					diffs += 1
					what.append("%s %d's %s %s, laid by its number %s (%s)" % [m["kind"], int(m["id"]), k, str(o.get(k)), str(m.get(k)), "after" if is_same(V, C) else "before"])
					break
		# (FLOOR 2'S WALL CLIMBERS: laid after the deal by their set piece, climbers.gd; not of the files laid by its number)
		var vn: int = (V["mdata"]["monsters"] as Array).filter(func(m): return str(m["kind"]) != Climbers.KIND).size()
		if not endless and vn != lm.size():
			diffs += 1
			what.append("%d monsters %s, the files laid by its number %d" % [vn, "after" if is_same(V, C) else "before", lm.size()])
	_line(int(C["seed"]) == int(B["seed"]) and diffs == 0, "%s: the run written and read back, the floor laid again (visit %d, %s; before it %s): of the %d monsters the visit lays, %d otherwise than on the visit before it or than the files laid by its number here %s" % [tag, int(C["seed"]), str(C["files"]), str(B["files"]), lm.size(), diffs, what.slice(0, 6)])
	# 7 the pay, over 20 visits
	keep_packs = map.packs.duplicate()
	var pay0 := 0.0
	for m in Mo["monsters"]:
		if not bool(m.get("boss", false)):
			pay0 += float(m.get("xp", 0))
	var pays: Array = []
	var nums: Array = []
	for i in 20:
		var data: Dictionary = Mo.duplicate(true)
		map.packs = orig.duplicate()
		ShuffleVisit.lay(data, map, 77000 + i * 131, {"pool": pool, "depth": d, "kinds": true, "bosses": Main.BOSS_WORDS_EACH_VISIT})
		var pay := 0.0
		for m in data["monsters"]:
			if not bool(m.get("boss", false)):
				pay += float(m.get("xp", 0))
		pays.append(pay / pay0)
		nums.append(float((data["monsters"] as Array).size()) / float((Mo["monsters"] as Array).size()))
	map.packs = keep_packs
	var mp: float = pays.reduce(func(a, b): return a + b, 0.0) / pays.size()
	var mn: float = nums.reduce(func(a, b): return a + b, 0.0) / nums.size()
	_line(absf(mp - 1.0) <= 0.04 and absf(mn - 1.0) <= 0.04, "%s: over 20 visits' numbers the pay %.1f%% of the files' on average (%.1f%% to %.1f%%), the monsters %.1f%% (the files' pay %.0f, %d monsters)" \
		% [tag, mp * 100.0, pays.min() * 100.0, pays.max() * 100.0, mn * 100.0, pay0, (Mo["monsters"] as Array).size()])
	# (the list of each visit's packs made anew)
	var txt := "%s\n" % tag
	for V in [A, B]:
		txt += "visit %d\n" % int(V["seed"])
		var rolled: Dictionary = V["lay"].get("rolled", {})
		var vp := _by_pack(V["mdata"]["monsters"])
		var pids: Array = rolled.keys()
		pids.sort()
		for pid in pids:
			var ms: Array = vp.get(pid, [])
			txt += "  pack %d (%s, as %d): %d %s; %s\n" % [pid, in_group.get(int(pid), ""), int(rolled[pid]["from"]), ms.size(), rolled[pid]["kind"], " / ".join(PackedStringArray(ms.map(func(m): return "%s %d life %d" % [m["name"], int(m["id"]), int(m["maxLife"])])))]
	var f := FileAccess.open("%s/visitwords_f%d%s.txt" % [dir, d, "_endless" if endless else ""], FileAccess.WRITE)
	if f != null:
		f.store_string(txt)
		f.close()


## (one of the files of `m`'s kind and rank, its numbers as `m`'s words make them by the rule of game.ts spawn: the check's own reckoning)
func _by_rule(like: Dictionary, m: Dictionary):
	for key in like:
		var f: Dictionary = like[key]
		if str(f["kind"]) != str(m["kind"]) or str(f.get("rarity", "")) != str(m.get("rarity", "")) or bool(f.get("elite", false)) != bool(m.get("elite", false)):
			continue
		var t: Dictionary = f.duplicate(true)
		var p0 := _share(f, "power")
		var p := _share(m, "power")
		var life := floorf(float(f["maxLife"]) / (1.0 + 0.3 * p0) * (1.0 + 0.3 * p) + 0.5)
		t["maxLife"] = life
		t["shield"] = floorf(life * 0.2 * _share(m, "guarding") + 0.5)
		t["dmgMin"] = float(f["dmgMin"]) / (1.0 + 0.4 * p0) * (1.0 + 0.4 * p)
		t["dmgMax"] = float(f["dmgMax"]) / (1.0 + 0.4 * p0) * (1.0 + 0.4 * p)
		t["speed"] = float(f["speed"]) / (1.0 + 0.35 * _share(f, "swift")) * (1.0 + 0.35 * _share(m, "swift"))
		t["words"] = m.get("words", [])
		t["half"] = m.get("half", [])
		# (a life reckoned from another's rounded one may be one off: the nearest of the rule's own)
		if absf(life - float(m["maxLife"])) <= 1.0:
			t["maxLife"] = m["maxLife"]
			t["shield"] = floorf(float(m["maxLife"]) * 0.2 * _share(m, "guarding") + 0.5)
		return t
	return null


## (whether `m`'s pace without its Swift is the pace of one of its kind in the files without its own: a kind whose pace is each one's
## own, by its form (the royals' shadows), any of theirs)
func _pace_of_kind(Mo: Dictionary, m: Dictionary) -> bool:
	var base := float(m["speed"]) / (1.0 + 0.35 * _share(m, "swift"))
	for f in Mo["monsters"]:
		if str(f["kind"]) == str(m["kind"]) and absf(float(f["speed"]) / (1.0 + 0.35 * _share(f, "swift")) - base) < 0.0005:
			return true
	return false


## (the nearest two monsters stand, one of them of packs `of` (all, if none given))
func _nearest_any(ms: Array, of: Dictionary) -> float:
	var best := INF
	for i in ms.size():
		var a: Dictionary = ms[i]
		var pa := Vector2(float(a["x"]), float(a["y"]))
		for j in range(i + 1, ms.size()):
			var b: Dictionary = ms[j]
			if not of.is_empty() and not of.has(int(a.get("packId", -1))) and not of.has(int(b.get("packId", -1))):
				continue
			best = minf(best, pa.distance_to(Vector2(float(b["x"]), float(b["y"]))))
	return best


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
