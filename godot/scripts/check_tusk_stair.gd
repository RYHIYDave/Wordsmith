## THE STAIR OF THE TROLLS' JUNGLE, PLAYED TO ITS END (`--only=tuskstair --chiefjungle=1 --cls=warrior --seed=1 --lv=9`, tools/tusk_stair.sh): the daily floor's own player (check_daily_walk.gd: he can be hurt
## and can fall, nobody helps him) comes up from the path and goes from foe to nearest foe till nobody of the stair stands. Two lines:
##   STAIR     which monkeys are dead; the longest one of them was out of his reach while he was near (up on its seat or in the air, or where he has no way to); how long it took to come down once he
##             was there; where one stood that he cannot stand (`wrong`); hops, throws, the longest hop
##   LIFE      how much of his life each kind took of him, in whole lives, his falls
## `--part=ford`: the centipedes past the river in its place, for the film (tools/tusk_three_film.sh); where each crowd begins and ends is said with the picture's number, FILM.
## `--part=ledge`: no jungle at all: today's floor 7, where its giant centipedes stand thickest, for the same film.
extends "res://scripts/check_portal_play_film.gd"

## (where he begins; the stair and its landings: whoever stands elsewhere on the way is taken off)
const PARTS := {"stair": [Vector2(62.4, 101.3), Rect2(36.0, 63.0, 27.5, 42.0)], "ford": [Vector2(56.6, 131.2), Rect2(53.0, 122.0, 22.0, 18.0)]}
var FROM: Vector2
var IN: Rect2
const MOST := 300.0


func _spots(_kept: Dictionary) -> Array:
	return []


## (the Chieftain in his hall above is not of the stair: he does not go up to him in the middle of it)
func _held_chain(m):
	return m if m.kind == "warchief" else super._held_chain(m)


func go(main, hero, d: String) -> void:
	M = main
	h = hero
	dir2 = d
	R = M._revive
	over = Till.new()
	over.film = self
	rec = false
	if M._touch != null:
		M._touch.set_process(false)
		M._touch.set_physics_process(false)
	var ledge: bool = M._arg("part") == "ledge"
	var part: Array = PARTS["stair" if M._arg("part") in ["", "ledge"] else M._arg("part")]
	FROM = part[0]
	IN = part[1]
	seed(int(M._arg("seed")))
	M._title_down()
	var n := int(M._arg("lv")) if M._arg("lv") != "" else 9
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	_run(n, {"ring": true, "asked": true, "quest": "", "body": true}, cls)
	h.loadout.put(0, "front", M.loot.first_word())
	M.portal = {"level": n, "card": "tusk", "deck": ["ward"], "last": "prison", "talk": {"met": true, "trip": true, "wheel": true}}
	M._build("town", "start")
	M._arrived()
	if ledge:
		M.portal = {}
		M.way_depth = maxi(M.way_depth, 7)
		await M.go_to("floor7", "down")
		await _go(1.0)
		_where_they_are()
		h.world = FROM
		h._place()
		await _go(2.6)
	else:
		M.go_warp("floor%d" % PR.floor_of(M))
		await _go(1.0)
	h.world = FROM
	h.face = Vector2(-1, 0)
	h._place()
	var L = M._monsters
	for m in L.list.duplicate():
		if is_instance_valid(m) and not m.boss and m.kind != "warchief" and not IN.has_point(m.world):
			L.take_off(m)
	for c in L.horde.crowds if L.horde != null else []:
		if not IN.has_point(c["at"]):
			c["state"] = "done"
	await _go(0.3)
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	over.t0 = over.clock
	over.secs = MOST if not ledge else 40.0
	await _watched(cls, n)
	print("STAIR DONE")
	M.get_tree().quit()


## (floor 7: where most of them stand near one another; he comes from the way in)
func _where_they_are() -> void:
	var cs: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.kind == "crawler")
	var most := -1
	for m in cs:
		var n: int = cs.filter(func(o): return o.world.distance_to(m.world) < 5.5).size()
		if n > most:
			most = n
			IN = Rect2(m.world - Vector2(30, 30), Vector2(60, 60))
			FROM = m.world
	var from: PackedInt32Array = _flood(_tile_of(M.map.start))[0]
	var at := FROM
	var best := INF
	for y in range(-12, 13):
		for x in range(-12, 13):
			var p: Vector2 = Vector2(floorf(at.x) + x + 0.5, floorf(at.y) + y + 0.5)
			var i := floori(p.y) * int(M.map.w) + floori(p.x)
			if i >= 0 and i < from.size() and from[i] >= 0 and p.distance_to(at) > 8.0 and p.distance_to(at) < 11.0 and M._monsters.clear(p.x, p.y, 0.4) and float(from[i]) < best:
				best = from[i]
				FROM = p
	print("LEDGE %d of them about %s, he comes from %s" % [most, at, FROM])


func _watched(cls: String, n: int) -> void:
	var L = M._monsters
	var thieves := {}
	for m in L.list:
		if is_instance_valid(m) and m.kind == "jungle_monkey":
			thieves[m.get_instance_id()] = {"m": m, "off": 0.0, "worst": 0.0, "near": -1.0, "down": -1.0, "dead": false, "at": m.world, "hops": 0, "hop": 0.0, "was": "", "wrong": 0}
	var o := {"wrong": [], "throws": 0, "fell": 0, "down": false, "by": [], "took": {}, "hits": {}, "most_up": 0}
	var seen := [0]
	var empty := [0.0]
	var part_: String = M._arg("part")
	# (centipedes of the crowd within three tiles of him, frame by frame: how often how many)
	var close := {}
	var told := {}
	print("FILM begins %d" % Engine.get_frames_drawn())
	var watch := func() -> void:
		if enough:
			return
		if not is_instance_valid(L) or M._monsters != L:
			print("STAIR LEFT %s seed %s: he is at %s, %s, after %.0f s, his life %.2f, alive %s" % [cls, M._arg("seed"), M.place, h.world if is_instance_valid(h) else "-", over.clock - over.t0, h.life / h.max_life, h.alive])
			enough = true
			return
		var dt: float = M.get_process_delta_time()
		for c in L.horde.crowds if L.horde != null else []:
			if str(told.get(c["i"], "wait")) != str(c["state"]):
				told[c["i"]] = str(c["state"])
				print("FILM crowd %d %s %d" % [c["i"], c["state"], Engine.get_frames_drawn()])
		while h.blow_log != null and seen[0] < h.blow_log.size():
			var q: Dictionary = h.blow_log[seen[0]]
			seen[0] += 1
			var by = q.get("by")
			var who: String = str(by.kind) if by != null and is_instance_valid(by) else str(h.struck_by)
			o["took"][who] = float(o["took"].get(who, 0.0)) + (float(q.get("dmg", 0.0)) + float(q.get("barrier", 0.0))) / maxf(1.0, h.max_life + h.max_barrier)
			o["hits"][who] = int(o["hits"].get(who, 0)) + 1
		if not h.alive and not o["down"]:
			o["down"] = true
			o["fell"] += 1
		elif h.alive:
			o["down"] = false
		var c3: int = L.list.filter(func(m): return is_instance_valid(m) and m.rabble and not m.dead and m.kind == "crawler" and m.state != "rise" and m.world.distance_to(h.world) < 3.0).size()
		close[c3] = int(close.get(c3, 0)) + 1
		var left := 0
		for m in L.list:
			if is_instance_valid(m) and not m.dead and IN.has_point(m.world) and m.kind != "warchief":
				left += 1
		for k in thieves:
			var t: Dictionary = thieves[k]
			if t["dead"]:
				continue
			var m = t["m"]
			if not is_instance_valid(m) or m.dead:
				t["dead"] = true
				continue
			left += 1
			var how := str(m.h2.a1["how"])
			var d: float = m.world.distance_to(h.world)
			var up: bool = m.h2.aloft(m)
			var i := floori(m.world.y) * int(M.map.w) + floori(m.world.x)
			var way: bool = L._flow[i] >= 0
			if d <= 7.0 and h.alive:
				if float(t["near"]) < 0.0:
					t["near"] = over.clock
				t["off"] = float(t["off"]) + dt if up or not way and d < 7.0 else 0.0
				t["worst"] = maxf(t["worst"], t["off"])
			else:
				t["off"] = 0.0
			if not up and float(t["down"]) < 0.0:
				t["down"] = over.clock
				print("FILM down %s %d" % [m.world.snapped(Vector2(0.1, 0.1)), Engine.get_frames_drawn()])
			if not up and how != "leaps" and not L.clear(m.world.x, m.world.y, 0.18):
				t["wrong"] = int(t["wrong"]) + 1
				if o["wrong"].size() < 6:
					o["wrong"].append("%s %s" % [how, m.world.snapped(Vector2(0.01, 0.01))])
			if how == "leaps" and how != str(t["was"]) and bool(m.h2.a1.get("hop", false)):
				t["hops"] = int(t["hops"]) + 1
				t["hop"] = maxf(t["hop"], (m.h2.a1["a"] as Vector2).distance_to(m.h2.a1["b"]))
			t["was"] = how
		var coming: bool = L.horde != null and L.horde.crowds.any(func(c): return c["state"] == "on" or (part_ == "ford" and c["state"] == "wait"))
		empty[0] = empty[0] + dt if left == 0 and not coming else 0.0
		if empty[0] > 1.0 or int(o["fell"]) >= 4:
			enough = true
	M.get_tree().process_frame.connect(watch)
	var got: Dictionary = await race(M, h)
	M.get_tree().process_frame.disconnect(watch)
	print("FILM ends %d" % Engine.get_frames_drawn())
	var T: Array = thieves.values()
	var alive: Array = T.filter(func(t): return not t["dead"]).map(func(t): return "%s %s" % [t["m"].world, t["m"].h2.a1["how"]])
	var came: Array = T.filter(func(t): return float(t["near"]) >= 0.0 and float(t["down"]) >= 0.0).map(func(t): return snappedf(float(t["down"]) - float(t["near"]), 0.1))
	came.sort()
	var worst := 0.0
	var hop := 0.0
	var hops := 0
	var wrong := 0
	for t in T:
		worst = maxf(worst, t["worst"])
		hop = maxf(hop, t["hop"])
		hops += int(t["hops"])
		wrong += int(t["wrong"])
	print("STAIR %s seed %s level %d: %d of %d monkeys dead, still alive %s; longest out of reach %.1f s; down after %s s; hops %d, the longest %.2f; throws %d; frames where he could not stand %d %s; %.0f s in all, monsters left %d" % [cls, M._arg("seed"), n, T.size() - alive.size(), T.size(), alive, worst, came, hops, hop,
		int(L.used.get("jungle_throw", 0)), wrong, o["wrong"], over.clock - over.t0, L.list.filter(func(m): return is_instance_valid(m) and not m.dead and IN.has_point(m.world) and m.kind != "warchief").size()])
	print("STAIR centipedes within three tiles, frames: %s" % [close])
	if L.horde != null:
		print("STAIR crowd: %d born, %d felled, %d blows that left one of them standing, with a bar" % [int(L.horde.seen["born"]), int(L.horde.seen["felled"]), int(L.horde.seen["held"])])
	var sum := 0.0
	for k in o["took"]:
		o["took"][k] = snappedf(o["took"][k], 0.01)
		sum += o["took"][k]
	print("LIFE %s seed %s: %.2f lives in all, %d falls, %d flasks; %s; blows %s" % [cls, M._arg("seed"), sum, o["fell"], got["flasks"], o["took"], o["hits"]])
