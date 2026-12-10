## THE PRISON'S FLOORS OPENED UP: ITS CHECK, PICTURES AND FILM (`--only=openrooms --openrooms=1 --shots=<dir> [--film=1]`; main.gd
## OPEN_ROOMS, src/game/open_rooms.ts; his words, 9 Dec 2026: “I want less hallways and bigger rooms for these indoor levels.  The
## wall problem is still bothering me.  Give the player more room and less constriction.  Less time spent close to the front wall,
## more time in the "open".”). The walled floors 1, 3, 4 and 5:
## 1. TODAY'S FLOOR BESIDE THE OPENED ONE, from their files (floor1v2 and floor1v4, floor3v3 and floor3v4, ...): the share of the
##    ground that is hallway (floor outside every room, no more than 3 tiles across), the share within 2 tiles of a wall that faces
##    the eye (a wall tile with floor behind it, at -x or -y), the rooms' average size, the steps from where he comes in to the
##    boss's point; the hallway and the front each at most 0.6 of today's (aimed at half), the rooms at least twice the size, the walk
##    within a fifth of today's; the same fights (monsters and packs within 6 in a hundred, chests within 2) and the same pieces
##    (the lever's gate, the boss's gate, the side crypt's way, the Stoker's arena and furnace, the diggers' breach, the temple's
##    door and its keybearers' ground, the waypoint, the body, the stairs). NOTHING ON TOP OF ANOTHER: no two rooms overlap, no two
##    things on one tile, every thing on floor and none in a doorway, every monster on ground he may stand on and none in a thing.
##    EVERYTHING REACHED on foot from where he comes in (the doors and gates as if open): every room, chest, monster, lever, the
##    waypoint, the boss's point and the floor's own pieces. NO LONG WAY ROUND: no hallway that goes round (its two rooms joined
##    another way too) longer than LOOP_MAX tiles; EVERY WING PAYS: each dead end off the main way a treasure room, a guardian's lair,
##    a room with a chest, or a piece of the floor's own (his pick, 10 Dec 2026, of floor 1's long hallway down its west side, a way
##    round with nothing in it: “Cut it, add a reward (Recommended)”; src/game/open_rooms.ts OPEN_ROOMS.wing).
## 2. THE SAME OVER SEVERAL SEEDS (res://checks/openrooms_check.json, tools/open_rooms_measure.ts --write): each floor as the game
##    lays it for seeds 1, 100 and 200, today's and opened: the same measures (a little looser: the hallway and the front each at
##    most 0.62 of today's), reached, nothing on top of another, its pieces there.
## 3. IN THE GAME, each floor laid opened up: its files and look the v4 ones, the hero set down on ground he may stand on (floor 1
##    also by the stairs from town), every monster on such ground and reached. Pictures at the phone's size, today's and opened,
##    from a room on the way about two fifths along, the monsters still: <dir>/floor<N>_before.png, <dir>/floor<N>_after.png.
## 4. `--film=1`: on floor 1 and floor 3 opened up, he walks from a room on the way across the next into a pack and fights it:
##    <dir>/walk/f<nnnn>.jpg, 30 a second, for ffmpeg.
## A line a thing, OK or WRONG; then the sum, OPENROOMS.
extends RefCounted

const Main := preload("res://scripts/main.gd")
const Iso := preload("res://scripts/iso.gd")

const FLOORS := [1, 3, 4, 5]
## (src/game/open_rooms.ts OPEN_ROOMS.loopMax: no way round closed by a longer hallway, in tiles)
const LOOP_MAX := 12

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("OPENROOMS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _json(path: String):
	return JSON.parse_string(FileAccess.get_file_as_string(path))


func _bytes(list: Array) -> PackedByteArray:
	var out := PackedByteArray()
	out.resize(list.size())
	for i in list.size():
		out[i] = int(list[i])
	return out


func _unrun(r: Array) -> PackedByteArray:
	var out := PackedByteArray()
	var i := 0
	while i < r.size():
		var v := int(r[i])
		var c := int(r[i + 1])
		var at := out.size()
		out.resize(at + c)
		if v != 0:
			for k in c:
				out[at + k] = v
		i += 2
	return out


## A floor in one shape, from a layout's files or from the seeds' file: w, h, tiles, walk (doors as open), rooms [x, y, w, h, kind],
## start, boss, props [tx, ty, kind, solid], monsters [Vector2], levers [Vector2], spots {name: [Vector2, r]}, door tiles.
func _from_files(dir: String) -> Dictionary:
	var L: Dictionary = _json(dir + "/layout.json")
	var Mo: Dictionary = _json(dir + "/monsters.json")
	var w := int(L["w"])
	var tiles := _bytes(L["tiles"])
	var walk := _bytes(L["walk"]) if L["walk"] != null else tiles.duplicate()
	var doorway := {}
	for d in L.get("doors", []):
		for i in d["way"]:
			doorway[int(i)] = d["kind"]
			walk[int(i)] = 1
	var ways = L.get("ways")
	if ways is Dictionary:
		for k in ["exit", "cave"]:
			if ways.get(k) is Dictionary:
				for i in ways[k].get("tiles", []):
					walk[int(i)] = 1
	var rooms: Array = []
	var info: Array = []
	for r in L["rooms"]:
		rooms.append([int(r["x"]), int(r["y"]), int(r["w"]), int(r["h"]), str(r["kind"])])
		info.append({"path": int(r.get("path", -1)), "own": r.has("nook") or r.has("stoker") or r.has("breach")})
	var props: Array = []
	for p in L.get("props", []):
		props.append([int(p["tx"]), int(p["ty"]), str(p["kind"]), 1 if bool(p.get("solid", false)) else 0])
	var ms: Array = []
	var packs := {}
	for m in Mo["monsters"]:
		if bool(m.get("boss", false)):
			continue
		ms.append(Vector2(float(m["x"]), float(m["y"])))
		packs[m.get("packId", -1)] = true
	var levers: Array = []
	for v in L.get("levers", []):
		levers.append(Vector2(float(v["x"]) + 0.5, float(v["y"]) + 0.5))
	var spots := {}
	if L.get("waypoint") != null:
		spots["waypoint"] = [_v(L["waypoint"]), 2]
	if L.get("body") != null:
		spots["body"] = [_v(L["body"]), 2]
	var k := 0
	for s in L.get("stairs", []):
		spots["stairs %d" % k] = [_v(s) + Vector2(0.5, 0.5), 2]
		k += 1
	if L.get("arena") is Dictionary:
		spots["the arena's crank"] = [_v(L["arena"]["crank"]), 2]
		spots["the arena's keeper"] = [_v(L["arena"]["keeper"]), 2]
	if L.get("breach") is Dictionary:
		spots["the breach's mouth"] = [Vector2(float(L["breach"]["mouth"][0]) + 0.5, float(L["breach"]["mouth"][1]) + 0.5), 2]
		spots["the breach's box"] = [Vector2(float(L["breach"]["box"][0]) + 0.5, float(L["breach"]["box"][1]) + 0.5), 2]
	if L.get("keyGate") is Dictionary:
		for s in ["knife", "flame", "mid"]:
			spots["the key gate's " + s] = [_v(L["keyGate"][s]), 2]
	var kinds := {}
	for d in L.get("doors", []):
		kinds[str(d["kind"])] = int(kinds.get(str(d["kind"]), 0)) + 1
	var pieces := {"doors": kinds, "levers": (L.get("levers", []) as Array).size(), "arena": L.get("arena") != null, "furnace": L.get("furnace") != null,
		"breach": L.get("breach") != null, "temple": L.get("temple") != null, "keyGate": L.get("keyGate") != null, "waypoint": L.get("waypoint") != null,
		"body": L.get("body") != null, "stairs": (L.get("stairs", []) as Array).size() > 0, "hazards": (L.get("hazards", []) as Array).size(),
		"ways": (ways.keys().filter(func(q): return ways[q] != null and not (ways[q] is Array and ways[q].is_empty())) if ways is Dictionary else [])}
	return {"w": w, "h": int(L["h"]), "tiles": tiles, "walk": walk, "rooms": rooms, "info": info, "start": _v(L["start"]), "boss": _v(L["boss"]),
		"props": props, "monsters": ms, "packs": packs.size(), "levers": levers, "spots": spots, "doorway": doorway, "pieces": pieces}


func _v(o) -> Vector2:
	return Vector2(float(o["x"]), float(o["y"]))


func _from_seeds(F: Dictionary) -> Dictionary:
	var rooms: Array = []
	for r in F["rooms"]:
		rooms.append([int(r[0]), int(r[1]), int(r[2]), int(r[3]), str(r[4])])
	var ms: Array = []
	for m in F["monsters"]:
		ms.append(Vector2(float(m[0]), float(m[1])))
	var levers: Array = []
	for v in F["levers"]:
		levers.append(Vector2(float(v[0]) + 0.5, float(v[1]) + 0.5))
	var props: Array = []
	for p in F["props"]:
		props.append([int(p[0]), int(p[1]), str(p[2]), int(p[3])])
	return {"w": int(F["w"]), "h": int(F["h"]), "tiles": _unrun(F["tiles"]), "walk": _unrun(F["walk"]), "rooms": rooms,
		"start": Vector2(float(F["start"][0]), float(F["start"][1])), "boss": Vector2(float(F["boss"][0]), float(F["boss"][1])),
		"props": props, "monsters": ms, "packs": -1, "levers": levers, "spots": {}, "doorway": {}, "has": F["has"]}


## Steps on foot (4 ways round) over a walk grid from `from`: -1, not reached.
func _dist_on(walk: PackedByteArray, w: int, hh: int, from: Vector2i) -> PackedInt32Array:
	var got := PackedInt32Array()
	got.resize(w * hh)
	got.fill(-1)
	if from.x < 0 or from.y < 0 or from.x >= w or from.y >= hh:
		return got
	var q := PackedInt32Array([from.y * w + from.x])
	got[from.y * w + from.x] = 0
	var i := 0
	while i < q.size():
		var t: int = q[i]
		i += 1
		var x := t % w
		var y := t / w
		if x + 1 < w and got[t + 1] < 0 and walk[t + 1] != 0:
			got[t + 1] = got[t] + 1
			q.append(t + 1)
		if x > 0 and got[t - 1] < 0 and walk[t - 1] != 0:
			got[t - 1] = got[t] + 1
			q.append(t - 1)
		if y + 1 < hh and got[t + w] < 0 and walk[t + w] != 0:
			got[t + w] = got[t] + 1
			q.append(t + w)
		if y > 0 and got[t - w] < 0 and walk[t - w] != 0:
			got[t - w] = got[t] + 1
			q.append(t - w)
	return got


## The fewest steps to a point (its tile or one within `r`), -1 if none reached.
func _steps(got: PackedInt32Array, w: int, hh: int, p: Vector2, r := 1) -> int:
	var best := -1
	for dy in range(-r, r + 1):
		for dx in range(-r, r + 1):
			var x := int(floor(p.x)) + dx
			var y := int(floor(p.y)) + dy
			if x >= 0 and y >= 0 and x < w and y < hh and got[y * w + x] >= 0 and (best < 0 or got[y * w + x] < best):
				best = got[y * w + x]
	return best


## THE MEASURES (as tools/open_rooms_measure.ts): ground, hallway, front, room, walk.
func _measure(F: Dictionary) -> Dictionary:
	var w: int = F["w"]
	var hh: int = F["h"]
	var T: PackedByteArray = F["tiles"]
	var N := w * hh
	var hr := PackedInt32Array()
	hr.resize(N)
	var vr := PackedInt32Array()
	vr.resize(N)
	for y in hh:
		var x := 0
		while x < w:
			if T[y * w + x] != 1:
				x += 1
				continue
			var s := x
			while x < w and T[y * w + x] == 1:
				x += 1
			for k in range(s, x):
				hr[y * w + k] = x - s
	for x in w:
		var y := 0
		while y < hh:
			if T[y * w + x] != 1:
				y += 1
				continue
			var s := y
			while y < hh and T[y * w + x] == 1:
				y += 1
			for k in range(s, y):
				vr[k * w + x] = y - s
	var inr := PackedByteArray()
	inr.resize(N)
	for r in F["rooms"]:
		for y in range(maxi(0, r[1]), mini(hh, r[1] + r[3])):
			for x in range(maxi(0, r[0]), mini(w, r[0] + r[2])):
				inr[y * w + x] = 1
	var fr := PackedByteArray()
	fr.resize(N)
	for y in hh:
		for x in w:
			var i := y * w + x
			if T[i] != 1 and ((x > 0 and T[i - 1] == 1) or (y > 0 and T[i - w] == 1)):
				fr[i] = 1
	var ground := 0
	var hall := 0
	var near := 0
	for y in hh:
		for x in w:
			var i := y * w + x
			if T[i] != 1:
				continue
			ground += 1
			if mini(hr[i], vr[i]) <= 3 and inr[i] == 0:
				hall += 1
			var f := false
			for dy in 3:
				if f or y + dy >= hh:
					break
				for dx in 3:
					if (dx != 0 or dy != 0) and x + dx < w and fr[i + dy * w + dx] != 0:
						f = true
						break
			if f:
				near += 1
	var real: Array = (F["rooms"] as Array).filter(func(r): return r[4] != "cell" and r[4] != "nook" and not (r[2] <= 7 and r[3] <= 7))
	var area := 0
	for r in real:
		area += r[2] * r[3]
	var s: Vector2 = F["start"]
	var got := _dist_on(F["walk"], w, hh, Vector2i(int(floor(s.x)), int(floor(s.y))))
	return {"ground": ground, "hallway": float(hall) / maxf(1.0, ground), "front": float(near) / maxf(1.0, ground),
		"room": float(area) / maxf(1.0, real.size()), "walk": _steps(got, w, hh, F["boss"], 3), "got": got}


## NOTHING ON TOP OF ANOTHER: [what is wrong].
func _overlaps(F: Dictionary) -> Array:
	var out: Array = []
	var w: int = F["w"]
	var R: Array = F["rooms"]
	for i in R.size():
		for j in range(i + 1, R.size()):
			var a: Array = R[i]
			var b: Array = R[j]
			if a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]:
				out.append("rooms %d (%s) and %d (%s) overlap" % [i, a[4], j, b[4]])
	var at := {}
	var solid := {}
	for p in F["props"]:
		var i: int = p[1] * w + p[0]
		if at.has(i):
			out.append("%s and %s on one tile %d,%d" % [at[i], p[2], p[0], p[1]])
		at[i] = p[2]
		if p[3] != 0:
			solid[i] = true
		if F["tiles"][i] != 1:
			out.append("%s off the floor at %d,%d" % [p[2], p[0], p[1]])
		if (F["doorway"] as Dictionary).has(i):
			out.append("%s in a doorway at %d,%d" % [p[2], p[0], p[1]])
	var off := 0
	var inthing := 0
	for m in F["monsters"]:
		var i := int(floor(m.y)) * w + int(floor(m.x))
		if F["walk"][i] == 0:
			off += 1
		if solid.has(i):
			inthing += 1
	if off > 0:
		out.append("%d monsters off the ground he may stand on" % off)
	if inthing > 0:
		out.append("%d monsters in a solid thing" % inthing)
	return out


## EVERYTHING REACHED from where he comes in: [what is not].
func _unreached(F: Dictionary, got: PackedInt32Array) -> Array:
	var out: Array = []
	var w: int = F["w"]
	var hh: int = F["h"]
	var s: Vector2 = F["start"]
	if F["walk"][int(floor(s.y)) * w + int(floor(s.x))] == 0:
		out.append("he comes in on a wall at %.1f,%.1f" % [s.x, s.y])
	for r in F["rooms"]:
		var any := false
		for y in range(r[1], r[1] + r[3]):
			for x in range(r[0], r[0] + r[2]):
				if got[y * w + x] >= 0:
					any = true
					break
			if any:
				break
		if not any:
			out.append("room %s at %d,%d" % [r[4], r[0], r[1]])
	for p in F["props"]:
		if p[2] == "chest" and _steps(got, w, hh, Vector2(p[0] + 0.5, p[1] + 0.5), 1) < 0:
			out.append("chest at %d,%d" % [p[0], p[1]])
	var away := 0
	for m in F["monsters"]:
		if _steps(got, w, hh, m, 0) < 0:
			away += 1
	if away > 0:
		out.append("%d monsters" % away)
	for v in F["levers"]:
		if _steps(got, w, hh, v, 1) < 0:
			out.append("the lever at %.0f,%.0f" % [v.x, v.y])
	if _steps(got, w, hh, F["boss"], 3) < 0:
		out.append("the boss's point")
	for k in F["spots"]:
		if _steps(got, w, hh, F["spots"][k][0], F["spots"][k][1]) < 0:
			out.append(k)
	return out


## The four tiles beside tile `i` on the map.
func _beside(i: int, w: int, hh: int) -> Array:
	var x := i % w
	var y := i / w
	var out: Array = []
	if x + 1 < w:
		out.append(i + 1)
	if x > 0:
		out.append(i - 1)
	if y + 1 < hh:
		out.append(i + w)
	if y > 0:
		out.append(i - w)
	return out


## NO LONG WAY ROUND, AND EVERY WING PAYS (src/game/open_rooms.ts OPEN_ROOMS.loopMax and `wing`; his pick of 10 Dec 2026 for floor
## 1's long hallway down its west side, “Cut it, add a reward (Recommended)”). THE HALLWAYS: each stretch of floor outside every room
## that two rooms or more open onto, its length the fewest steps through it from one room's side to another's; THE WAYS ROUND: those
## of them whose two rooms are joined without them too; THE DEAD ENDS: each room off the main way (not a cell nor the lever's nook)
## with one room beside it, and whether it pays: a treasure room, a guardian's lair, a chest in it, or a piece of the floor's own (the
## lever's nook, the Stoker's way, the diggers' breach). {halls: [[len, a, b]], rounds: [[len, a, b]], ends: [[room, kind, pays]]}.
func _ways(F: Dictionary) -> Dictionary:
	var w: int = F["w"]
	var hh: int = F["h"]
	var T: PackedByteArray = F["tiles"]
	var R: Array = F["rooms"]
	var info: Array = F["info"]
	var N := w * hh
	var rid := PackedInt32Array()
	rid.resize(N)
	rid.fill(-1)
	for k in R.size():
		var r: Array = R[k]
		for y in range(maxi(0, r[1]), mini(hh, r[1] + r[3])):
			for x in range(maxi(0, r[0]), mini(w, r[0] + r[2])):
				rid[y * w + x] = k
	var seen := PackedByteArray()
	seen.resize(N)
	var halls: Array = []
	var stretches: Array = []
	for s in N:
		if T[s] != 1 or rid[s] >= 0 or seen[s] != 0:
			continue
		# (the stretch, and the tiles of it beside each room)
		var tiles := {s: true}
		var q := PackedInt32Array([s])
		seen[s] = 1
		var touch := {}
		var qi := 0
		while qi < q.size():
			var i: int = q[qi]
			qi += 1
			for j in _beside(i, w, hh):
				if rid[j] >= 0 and T[j] == 1:
					if not touch.has(rid[j]):
						touch[rid[j]] = []
					(touch[rid[j]] as Array).append(i)
				elif T[j] == 1 and rid[j] < 0 and seen[j] == 0:
					seen[j] = 1
					tiles[j] = true
					q.append(j)
		if touch.size() < 2:
			continue
		var ids: Array = touch.keys()
		ids.sort()
		var pairs: Array = []
		for a in ids:
			var dist := {}
			var bq: Array = []
			for i in touch[a]:
				if not dist.has(i):
					dist[i] = 1
					bq.append(i)
			var bi := 0
			while bi < bq.size():
				var i: int = bq[bi]
				bi += 1
				for j in _beside(i, w, hh):
					if tiles.has(j) and not dist.has(j):
						dist[j] = int(dist[i]) + 1
						bq.append(j)
			for b in ids:
				if b <= a:
					continue
				var best := -1
				for i in touch[b]:
					if dist.has(i) and (best < 0 or int(dist[i]) < best):
						best = int(dist[i])
				if best > 0:
					pairs.append([best, a, b])
		halls.append_array(pairs)
		stretches.append({"rooms": ids, "pairs": pairs})
	# (rooms side by side, no rock between)
	var nb := {}
	for k in R.size():
		nb[k] = {}
	for i in N:
		if rid[i] < 0 or T[i] != 1:
			continue
		for j in _beside(i, w, hh):
			if rid[j] >= 0 and rid[j] != rid[i] and T[j] == 1:
				nb[rid[i]][rid[j]] = true
	var joined := func(a: int, b: int, but: int) -> bool:
		var adj := {}
		for k in R.size():
			adj[k] = (nb[k] as Dictionary).keys()
		for si in stretches.size():
			if si == but:
				continue
			for p in stretches[si]["rooms"]:
				for p2 in stretches[si]["rooms"]:
					if p != p2:
						(adj[p] as Array).append(p2)
		var got := {a: true}
		var gq: Array = [a]
		var gi := 0
		while gi < gq.size():
			var u: int = gq[gi]
			gi += 1
			for v in adj[u]:
				if not got.has(v):
					got[v] = true
					gq.append(v)
		return got.has(b)
	var rounds: Array = []
	for si in stretches.size():
		for pr in stretches[si]["pairs"]:
			if joined.call(pr[1], pr[2], si):
				rounds.append(pr)
	for st in stretches:
		for p in st["rooms"]:
			for p2 in st["rooms"]:
				if p != p2:
					nb[p][p2] = true
	var small := func(k: int) -> bool:
		var r: Array = R[k]
		return r[4] == "cell" or r[4] == "nook" or (r[2] <= 7 and r[3] <= 7)
	var chests := {}
	for p in F["props"]:
		if p[2] == "chest" and rid[p[1] * w + p[0]] >= 0:
			chests[rid[p[1] * w + p[0]]] = true
	var ends: Array = []
	for k in R.size():
		if int(info[k]["path"]) >= 0 or small.call(k):
			continue
		var big := (nb[k] as Dictionary).keys().filter(func(o): return not small.call(o))
		if big.size() != 1:
			continue
		var kind: String = R[k][4]
		ends.append([k, kind, kind == "treasure" or kind == "guardian" or chests.has(k) or bool(info[k]["own"])])
	halls.sort_custom(func(p, q2): return p[0] > q2[0])
	rounds.sort_custom(func(p, q2): return p[0] > q2[0])
	return {"halls": halls, "rounds": rounds, "ends": ends}


func _pct(v: float) -> String:
	return "%.1f%%" % (100.0 * v)


func _today_dir(f: int) -> String:
	return "res://assets/floor1v2" if f == 1 else "res://assets/floor%dv3" % f


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	h.walked = 1000.0
	M.loot.taught = true
	M.visit_roll = false
	_line(Main.OPEN_ROOMS, "its switch on as committed, at his word (9 Dec 2026) (main.gd OPEN_ROOMS %s); this run `--openrooms=%s`" % [Main.OPEN_ROOMS, "1" if Main.open_rooms_arg else "0"])
	# (`--part=film`: the film alone, floors 1 and 3 opened up)
	if M._arg("part") == "film":
		Main.open_rooms_arg = true
		for f in [1, 3]:
			await _go("floor%d" % f, "town")
			await _film(dir, f)
		Main.open_rooms_arg = false
		print("OPENROOMS %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else "; WRONG: %s" % [bad]])
		return
	# (`--part=at --floor=N --at=x,y[;x,y]`: pictures alone, floor N opened up, the hero set down at each place, the monsters still:
	# <dir>/floor<N>_at_<x>_<y>.png; to show one place of it, as floor 1's wing's treasure room)
	if M._arg("part") == "at":
		Main.open_rooms_arg = true
		var fa := int(M._arg("floor")) if M._arg("floor") != "" else 1
		await _go("floor%d" % fa, "town")
		for pair in M._arg("at").split(";", false):
			var xy: PackedStringArray = str(pair).split(",")
			var p := Vector2(float(xy[0]), float(xy[1]))
			# (the monsters held where they stand, asleep, all the while: their keeper's steps stopped)
			M._monsters.process_mode = Node.PROCESS_MODE_DISABLED
			h.world = M._free_near(p)
			h._place()
			await M._wait(1.2)
			await _snap_here(dir, "floor%d_at_%s_%s" % [fa, xy[0], xy[1]])
			M._monsters.process_mode = Node.PROCESS_MODE_INHERIT
		Main.open_rooms_arg = false
		return
	# 1. TODAY'S AND OPENED, FROM THE FILES
	for f in FLOORS:
		var A := _from_files(_today_dir(f))
		var B := _from_files("res://assets/floor%dv4" % f)
		var a := _measure(A)
		var b := _measure(B)
		var cha := (A["props"] as Array).filter(func(p): return p[2] == "chest").size()
		var chb := (B["props"] as Array).filter(func(p): return p[2] == "chest").size()
		var ma: int = (A["monsters"] as Array).size()
		var mb: int = (B["monsters"] as Array).size()
		print("OPENROOMS floor %d today: ground %d, hallway %s, front %s, room %.0f, walk %d, monsters %d, packs %d, chests %d" % [f, a["ground"], _pct(a["hallway"]), _pct(a["front"]), a["room"], a["walk"], ma, A["packs"], cha])
		print("OPENROOMS floor %d opened: ground %d, hallway %s, front %s, room %.0f, walk %d, monsters %d, packs %d, chests %d" % [f, b["ground"], _pct(b["hallway"]), _pct(b["front"]), b["room"], b["walk"], mb, B["packs"], chb])
		var wr: float = float(b["walk"]) / maxf(1.0, float(a["walk"]))
		_line(b["hallway"] <= 0.6 * a["hallway"] and b["front"] <= 0.6 * a["front"] and b["room"] >= 2.0 * a["room"] and a["walk"] > 0 and wr >= 0.8 and wr <= 1.2,
			"floor %d opened: hallway %s to %s (x%.2f, 0.6 the most), near the front wall %s to %s (x%.2f, 0.6 the most), rooms %.0f to %.0f tiles (x%.1f), the walk to the boss %d to %d steps (x%.2f)" % [f, _pct(a["hallway"]), _pct(b["hallway"]), b["hallway"] / maxf(0.0001, a["hallway"]), _pct(a["front"]), _pct(b["front"]), b["front"] / maxf(0.0001, a["front"]), a["room"], b["room"], b["room"] / maxf(1.0, a["room"]), a["walk"], b["walk"], wr])
		_line(absf(mb - ma) <= 0.06 * ma and absi(int(B["packs"]) - int(A["packs"])) <= ceili(0.06 * int(A["packs"])) and absi(chb - cha) <= 2,
			"floor %d the same fights: monsters %d to %d, packs %d to %d, chests %d to %d" % [f, ma, mb, A["packs"], B["packs"], cha, chb])
		var pa: Dictionary = A["pieces"]
		var pb: Dictionary = B["pieces"]
		var lost: Array = []
		for k in ["arena", "furnace", "breach", "temple", "keyGate", "waypoint", "body", "stairs"]:
			if bool(pa[k]) and not bool(pb[k]):
				lost.append(k)
		if int(pa["levers"]) > 0 and int(pb["levers"]) == 0:
			lost.append("the lever")
		for k in ["gate", "bossgate", "waygate", "templedoor"]:
			if (pa["doors"] as Dictionary).has(k) and not (pb["doors"] as Dictionary).has(k):
				lost.append(k)
		for k in pa["ways"]:
			if not (pb["ways"] as Array).has(k):
				lost.append("ways." + str(k))
		_line(lost.is_empty(), "floor %d its pieces kept%s: doors %s to %s, levers %d to %d, hazards %d to %d, its ways %s to %s (a sealed vault and a room that locks fall to the dice, today as opened)" % [f, "" if lost.is_empty() else " (LOST: " + ", ".join(lost) + ")", pa["doors"], pb["doors"], pa["levers"], pb["levers"], pa["hazards"], pb["hazards"], pa["ways"], pb["ways"]])
		var ov := _overlaps(B)
		_line(ov.is_empty(), "floor %d opened, nothing on top of another: %d rooms, %d things, %d monsters%s" % [f, (B["rooms"] as Array).size(), (B["props"] as Array).size(), mb, "" if ov.is_empty() else "; " + ", ".join(ov.slice(0, 6))])
		var un := _unreached(B, b["got"])
		_line(un.is_empty(), "floor %d opened, everything reached on foot from where he comes in (every room, chest, monster, lever, the boss's point, %s)%s" % [f, ", ".join((B["spots"] as Dictionary).keys()), "" if un.is_empty() else "; NOT: " + ", ".join(un.slice(0, 8))])
		# (NO LONG WAY ROUND, AND EVERY WING PAYS: his pick, 10 Dec 2026, “Cut it, add a reward (Recommended)”)
		var wy := _ways(B)
		var longest: Array = wy["halls"][0] if not (wy["halls"] as Array).is_empty() else [0, -1, -1]
		var long_round: Array = (wy["rounds"] as Array).filter(func(r): return r[0] > LOOP_MAX)
		_line(long_round.is_empty(), "floor %d opened, no long way round: no hallway that goes round (its two rooms joined another way too) is longer than %d tiles%s; %d ways round, the longest %s; the longest hallway of all %d tiles (rooms %d to %d, on the way or to a branch)" % [f, LOOP_MAX, "" if long_round.is_empty() else " (LONG: " + ", ".join(long_round.map(func(r): return "%d tiles, rooms %d to %d" % r)) + ")", (wy["rounds"] as Array).size(), "%d tiles" % wy["rounds"][0][0] if not (wy["rounds"] as Array).is_empty() else "none", longest[0], longest[1], longest[2]])
		var unpaid: Array = (wy["ends"] as Array).filter(func(e): return not e[2])
		_line(unpaid.is_empty(), "floor %d opened, every dead-end wing ends in a reward: %s%s" % [f, ", ".join((wy["ends"] as Array).map(func(e): return "room %d %s" % [e[0], e[1]])), "" if unpaid.is_empty() else " (NOTHING AT THE END: " + ", ".join(unpaid.map(func(e): return "room %d %s" % [e[0], e[1]])) + ")"])
	# 2. OVER SEVERAL SEEDS
	var S = _json("res://checks/openrooms_check.json")
	if S == null:
		_line(false, "res://checks/openrooms_check.json missing (tools/open_rooms_measure.ts --write)")
	else:
		var by := {}
		for F in S["floors"]:
			by["%d %d %s" % [int(F["floor"]), int(F["seed"]), "open" if bool(F["open"]) else "today"]] = F
		for f in FLOORS:
			for seed in S["seeds"]:
				var ka := "%d %d today" % [f, int(seed)]
				var kb := "%d %d open" % [f, int(seed)]
				if not by.has(ka) or not by.has(kb):
					_line(false, "floor %d seed %d not in the seeds' file" % [f, int(seed)])
					continue
				var A := _from_seeds(by[ka])
				var B := _from_seeds(by[kb])
				var a := _measure(A)
				var b := _measure(B)
				var ma: int = (A["monsters"] as Array).size()
				var mb: int = (B["monsters"] as Array).size()
				var wr: float = float(b["walk"]) / maxf(1.0, float(a["walk"]))
				var ov := _overlaps(B)
				var un := _unreached(B, b["got"])
				var must: Array = (A["has"] as Array).filter(func(x): return x != "locks" and x != "sealed")
				var lost: Array = must.filter(func(x): return not (B["has"] as Array).has(x))
				lost += (B["has"] as Array).filter(func(x): return str(x).begins_with("NO-"))
				_line(b["hallway"] <= 0.62 * a["hallway"] and b["front"] <= 0.62 * a["front"] and b["room"] >= 2.0 * a["room"] and wr >= 0.75 and wr <= 1.35 and absf(mb - ma) <= 0.2 * ma and ov.is_empty() and un.is_empty() and lost.is_empty(),
					"floor %d seed %d: hallway %s to %s, front %s to %s, rooms %.0f to %.0f, walk %d to %d, monsters %d to %d; %s; %s; pieces %s%s" % [f, int(seed), _pct(a["hallway"]), _pct(b["hallway"]), _pct(a["front"]), _pct(b["front"]), a["room"], b["room"], a["walk"], b["walk"], ma, mb,
					"nothing on top of another" if ov.is_empty() else ", ".join(ov.slice(0, 4)), "all reached" if un.is_empty() else "NOT reached: " + ", ".join(un.slice(0, 6)), " ".join(B["has"]), "" if lost.is_empty() else " (LOST: " + " ".join(lost) + ")"])
	# 3. IN THE GAME
	var film: bool = M._arg("film") == "1"
	for f in FLOORS:
		var place := "floor%d" % f
		Main.open_rooms_arg = false
		await _go(place, "town")
		var spot0 := _typical()
		await _shot(dir, "floor%d_before" % f, spot0)
		if f == 1:
			await _stairs_shot(dir, "floor1_stairs_before")
		Main.open_rooms_arg = true
		await _go(place, "town")
		_line(Main.files_of(place) == place + "v4" and M.look != null and M.look.place == place + "v4" and M.map.w == int(_json("res://assets/%sv4/layout.json" % place)["w"]),
			"floor %d laid opened up in the game: its files %s, its look %s, %dx%d" % [f, Main.files_of(place), M.look.place if M.look != null else "none", M.map.w, M.map.h])
		var at: Vector2 = h.world
		var on_ground: bool = M.map.walkable(int(floor(at.x)), int(floor(at.y)))
		var by_stairs := ""
		if f == 1:
			await _go("town", "")
			M.loot.stairs_caved = false
			M.go_to(place, "stairs")
			await M._wait(9.0)
			var at2: Vector2 = h.world
			await _snap_here(dir, "floor1_stairs_after")
			by_stairs = "; by the stairs from town at %.1f,%.1f on %s" % [at2.x, at2.y, "ground" if M.map.walkable(int(floor(at2.x)), int(floor(at2.y))) else "A WALL"]
			on_ground = on_ground and M.map.walkable(int(floor(at2.x)), int(floor(at2.y)))
		_line(on_ground, "floor %d he is set down at %.1f,%.1f on ground he may stand on%s" % [f, at.x, at.y, by_stairs])
		var got := _game_dist()
		var in_wall: Array = []
		var away := 0
		var count := 0
		for o in M._monsters.list:
			if not is_instance_valid(o) or o.summoned or o.dead:
				continue
			count += 1
			var tx := int(floor(o.world.x))
			var ty := int(floor(o.world.y))
			if not M.map.walkable(tx, ty):
				in_wall.append("%s at %.1f,%.1f" % [o.kind, o.world.x, o.world.y])
			elif _steps(got, M.map.w, M.map.h, o.world, 0) < 0:
				away += 1
		_line(in_wall.is_empty() and away == 0, "floor %d in the game: %d monsters, every one on ground (%d in a wall%s) and reached on foot from where he came in (%d not)" % [f, count, in_wall.size(), "" if in_wall.is_empty() else ": " + ", ".join(in_wall.slice(0, 4)), away])
		var spot1 := _typical()
		await _shot(dir, "floor%d_after" % f, spot1)
		if film and (f == 1 or f == 3):
			await _film(dir, f)
	Main.open_rooms_arg = false
	print("OPENROOMS %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else "; WRONG: %s" % [bad]])


func _go(place: String, from: String) -> void:
	if from != "" and M.place != from:
		M.go_to(from, "start")
		await M._wait(2.0)
	M.go_to(place, "start")
	await M._wait(3.0)


## Steps on foot in the game's own map: its walk grid with every door's and gate's tiles as if open.
func _game_dist() -> PackedInt32Array:
	var walk: PackedByteArray = M.map.walk.duplicate()
	for d in M.map.doors:
		for i in d["way"]:
			walk[int(i)] = 1
	var s: Vector2 = h.world
	return _dist_on(walk, M.map.w, M.map.h, Vector2i(int(floor(s.x)), int(floor(s.y))))


## A TYPICAL SPOT: the middle of a room on the way, about two fifths of the walk from where he comes in to the boss.
func _typical() -> Vector2:
	var got := _game_dist()
	var L: Dictionary = _json(M.dir_of(M.place) + "/layout.json")
	var bp := Vector2(float(L["boss"]["x"]), float(L["boss"]["y"]))
	var all := _steps(got, M.map.w, M.map.h, bp, 3)
	var best := Vector2.INF
	var bd := 1e9
	for r in M.map.rooms:
		if r["kind"] == "boss" or r["kind"] == "start" or int(r["w"]) < 9:
			continue
		var c := Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
		var st := _steps(got, M.map.w, M.map.h, c, 3)
		if st < 0:
			continue
		var d := absf(float(st) - 0.4 * all)
		if d < bd:
			bd = d
			best = c
	return best if best != Vector2.INF else h.world


## FLOOR 1 BY THE STAIRS FROM TOWN: the gate's stairwell behind him, the rocks fallen in it (cave_in.gd).
func _stairs_shot(dir: String, name: String) -> void:
	await _go("town", "")
	M.loot.stairs_caved = false
	M.go_to("floor1", "stairs")
	await M._wait(9.0)
	await _snap_here(dir, name)


func _snap_here(dir: String, name: String) -> void:
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.process_mode = Node.PROCESS_MODE_DISABLED
	await M._wait(0.6)
	_quiet()
	await M._wait(0.1)
	await M._snap("%s/%s.png" % [dir, name])
	print("OPENROOMS picture %s/%s.png at %.1f,%.1f" % [dir, name, h.world.x, h.world.y])
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.process_mode = Node.PROCESS_MODE_INHERIT


func _quiet() -> void:
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	M._hud.card = {}
	M._hud.floor_card = {}
	M.guide._speak = {}


func _shot(dir: String, name: String, at: Vector2) -> void:
	# (in the room, a spot clear of the monsters, so that the picture shows the room and not a crowd on him)
	var best: Vector2 = M._free_near(at)
	var bs := -1e9
	for dy in range(-7, 8):
		for dx in range(-7, 8):
			var tx := int(floor(at.x)) + dx
			var ty := int(floor(at.y)) + dy
			if not M.map.walkable(tx, ty):
				continue
			var c := Vector2(tx + 0.5, ty + 0.5)
			var near := 7.0
			for o in M._monsters.list:
				if is_instance_valid(o) and not o.dead:
					near = minf(near, o.world.distance_to(c))
			var sc := near - 0.15 * c.distance_to(at)
			if sc > bs:
				bs = sc
				best = c
	h.world = best
	h._place()
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.process_mode = Node.PROCESS_MODE_DISABLED
	await M._wait(1.4)
	_quiet()
	await M._wait(0.1)
	await M._snap("%s/%s.png" % [dir, name])
	print("OPENROOMS picture %s/%s.png at %.1f,%.1f" % [dir, name, h.world.x, h.world.y])
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.process_mode = Node.PROCESS_MODE_INHERIT


## THE FILM: from a spot on the way some 40 steps before a pack about two fifths along, he walks on through the rooms to it and
## fights it, 13 seconds a floor.
func _film(dir: String, f: int) -> void:
	var d := dir + "/walk"
	DirAccess.make_dir_recursive_absolute(d)
	M.go_to("floor%d" % f, "start")
	await M._wait(3.0)
	var got := _game_dist()
	var L: Dictionary = _json(M.dir_of(M.place) + "/layout.json")
	var all := _steps(got, M.map.w, M.map.h, Vector2(float(L["boss"]["x"]), float(L["boss"]["y"])), 3)
	# (the pack: a monster on the way, about two fifths along, with others of its pack round it)
	var target = null
	var bd := 1e9
	for o in M._monsters.list:
		if not is_instance_valid(o) or o.dead or o.boss or o.summoned:
			continue
		var st := _steps(got, M.map.w, M.map.h, o.world, 0)
		if st < 50:
			continue
		var mates := 0
		for q in M._monsters.list:
			if is_instance_valid(q) and q != o and q.pack_id == o.pack_id and q.world.distance_to(o.world) < 6.0:
				mates += 1
		if mates < 2:
			continue
		var dd := absf(float(st) - 0.4 * all)
		if dd < bd:
			bd = dd
			target = o
	if target == null:
		_line(false, "floor %d the film: no pack on the way" % f)
		return
	var path := _way(got, target.world)
	# (set down some 46 steps back along the way, further back while a monster stands within 9 tiles: he walks in, not fights in)
	var k0i := maxi(0, path.size() - 46)
	while k0i > 0:
		var clear := true
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and o.world.distance_to(path[k0i]) < 9.0:
				clear = false
				break
		if clear:
			break
		k0i -= 1
	var from: Vector2 = path[k0i]
	var marks: Array = []
	for i in range(k0i, path.size(), 2):
		marks.append(path[i])
	h.world = M._free_near(from)
	h._place()
	await M._wait(0.5)
	var k0 := 0
	for fn in DirAccess.get_files_at(d):
		k0 += 1
	var k := k0
	var t := 0.0
	var mi := 0
	var hits := 0
	var fell := 0
	var first := -1.0
	while t < 20.0 and (t < 11.0 or first < 0.0 or t - first < 5.0):
		_quiet()
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f%04d.jpg" % [d, k], 0.9)
		k += 1
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		# (the nearest awake monster within 2.4 tiles: he turns on it and fights; else on along the way)
		var foe = null
		var fd := 2.4
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and o.state != "sleep" and o.world.distance_to(h.world) < fd:
				fd = o.world.distance_to(h.world)
				foe = o
		while mi < marks.size() and (marks[mi] - h.world).length() < 0.6:
			mi += 1
		if foe != null:
			var to: Vector2 = foe.world - h.world
			_steer(Vector2.ZERO)
			h._turn(to.normalized())
			h.auto_attack = true
			hits += 1
			if first < 0.0:
				first = t
		elif mi < marks.size():
			var go: Vector2 = marks[mi] - h.world
			_steer(Iso.to_screen(go.x, go.y).normalized())
			h.auto_attack = false
		else:
			# (at the pack's place: on to the nearest awake one)
			var near = null
			var nd := 12.0
			for o in M._monsters.list:
				if is_instance_valid(o) and not o.dead and o.world.distance_to(h.world) < nd:
					nd = o.world.distance_to(h.world)
					near = o
			if near != null:
				var go2: Vector2 = near.world - h.world
				_steer(Iso.to_screen(go2.x, go2.y).normalized())
			else:
				_steer(Vector2.ZERO)
			h.auto_attack = false
	_steer(Vector2.ZERO)
	h.auto_attack = false
	for o in M._monsters.list:
		if is_instance_valid(o) and o.dead and o.world.distance_to(target.world if is_instance_valid(target) else h.world) < 12.0:
			fell += 1
	_line(k - k0 > 300 and hits > 30, "floor %d the film: %d frames (%s/f%04d.jpg on), set down %d steps before a pack, he walked on to it and fought (%d frames at blows)" % [f, k - k0, d, k0, path.size() - k0i, hits])


## (as on a phone's stick, with the touch controls on; and as the checks steer him: check_front_corner.gd _steer)
func _steer(st: Vector2) -> void:
	var T = M._touch
	if T != null and T.on:
		T.stick["active"] = st != Vector2.ZERO
		T.stick["dx"] = st.x
		T.stick["dy"] = st.y
	h.auto_dir = st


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
		return [h.world]
	var out: Array = [Vector2(bt.x + 0.5, bt.y + 0.5)]
	var c := bt
	while got[c.y * W + c.x] > 0:
		var here: int = got[c.y * W + c.x]
		for dd in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nx: int = c.x + dd.x
			var ny: int = c.y + dd.y
			if nx >= 0 and ny >= 0 and nx < W and ny < M.map.h and got[ny * W + nx] == here - 1:
				c = Vector2i(nx, ny)
				break
		out.append(Vector2(c.x + 0.5, c.y + 0.5))
	out.reverse()
	return out
