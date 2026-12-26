## WHO WAITS ON THE WAY TO THE TROLL CHIEFTAIN (jungle/troll_city.gd `folk`, asked by main.gd as the floor is laid; the crowds by horde.gd `own`), as strong as the level it is laid as.
##   THE FORD: the old turtle, a stone among the stones; past the water centipedes come out from under the trees.   THE HIGH GRASS: finbacks, a sea of sails.
##   THE CAMP: the brute behind the first log, two hunters, centipedes through the second log's lane.   THE STAIR: the thieves on heads and walls, till he is near and they leap down (monkey.gd); a crowd on each landing, the great one on the last;
##   a hunter on each side of the flight that goes up to his fire.
extends RefCounted

const Folk := preload("res://scripts/junglefolk/folk.gd")
const Iso := preload("res://scripts/iso.gd")
const SV := preload("res://scripts/shuffle_visit.gd")

const TURTLE := Vector2(51.0, 131.2)
## [kind, where, a pack's number, "": a plain one; "leader": its first, with words; the level from which it is there]
const STAND := [
	["jungle_turtle", TURTLE, 1, "", 1],
	["brute", Vector2(80.2, 110.8), 2, "leader", 1],
	["jungle_hunter", Vector2(84.6, 98.6), 3, "", 1], ["jungle_hunter", Vector2(72.4, 107.6), 4, "", 1], ["jungle_hunter", Vector2(83.6, 107.0), 3, "", 8],
	["brute", Vector2(42.4, 84.6), 5, "", 1], ["jungle_hunter", Vector2(56.6, 84.6), 6, "", 1], ["brute", Vector2(54.0, 87.0), 6, "", 9],
	["jungle_hunter", Vector2(42.4, 73.4), 7, "leader", 1], ["jungle_hunter", Vector2(53.8, 72.0), 7, "minion", 1],
]
## WHERE A THIEF SITS: [the dot of the place's picture its seat is, how high that is over the floor before it at the least, the level from which one is there]
const SEATS := [
	[Vector2(-1681, 2330), 20.0, 1], [Vector2(-1526, 2254), 84.0, 1], [Vector2(-1188, 2407), 140.0, 1], [Vector2(-1811, 2107), 92.0, 7],
	[Vector2(-1282, 1928), 148.0, 1], [Vector2(-1422, 1865), 92.0, 1], [Vector2(-1192, 1955), 84.0, 6], [Vector2(-874, 2118), 160.0, 1], [Vector2(-767, 2195), 92.0, 7],
	[Vector2(-920, 1710), 120.0, 1], [Vector2(-1072, 1665), 56.0, 1], [Vector2(-837, 1765), 66.0, 8], [Vector2(-567, 1878), 120.0, 1], [Vector2(-482, 1950), 66.0, 5],
]
## THE CROWDS: where he comes upon it; who, and who else among them (every third); how many at once, at the first levels and at the last; how many times that come in all; its shape (horde.gd); out of
## what; the ways in, if it has its own: [where it steps out, which way it comes from]. `near`: this near to it he is on its ground, and it comes, whoever is after him yet: nobody runs through the
## high grass and meets no fin.
const CROWDS := [
	{"at": Vector2(60.0, 133.4), "near": 5.5, "kind": "crawler", "most": [18, 28], "whole": 3.0, "shape": "stream", "how": "wood"},
	{"at": Vector2(84.2, 134.2), "near": 8.6, "kind": "jungle_finback", "most": [24, 40], "whole": 3.5, "shape": "ring", "how": "grass"},
	{"at": Vector2(78.4, 105.4), "near": 5.0, "kind": "crawler", "most": [20, 34], "whole": 3.2, "shape": "waves", "how": "wood", "gates": [[Vector2(68.6, 102.4), Vector2(-1, 0)], [Vector2(70.2, 97.4), Vector2(-0.7, -0.7)], [Vector2(87.6, 107.6), Vector2(1, 0.3)]]},
	{"at": Vector2(52.6, 100.0), "near": 6.4, "kind": "crawler", "also": "jungle_finback", "most": [20, 34], "whole": 3.2, "shape": "waves", "how": "wood", "gates": [[Vector2(42.4, 102.6), Vector2(-1, 0.2)], [Vector2(61.0, 101.4), Vector2(1, 0)], [Vector2(47.4, 97.0), Vector2(0, -1)]]},
	{"at": Vector2(49.4, 85.2), "near": 5.6, "kind": "jungle_finback", "most": [20, 32], "whole": 2.8, "shape": "stream", "how": "wood", "gates": [[Vector2(39.6, 86.2), Vector2(-1, 0)], [Vector2(60.2, 86.0), Vector2(1, 0)]]},
	{"at": Vector2(48.6, 75.2), "near": 5.6, "kind": "crawler", "also": "jungle_finback", "most": [28, 40], "whole": 3.8, "shape": "ring", "how": "wood", "gates": [[Vector2(39.6, 74.4), Vector2(-1, 0)], [Vector2(56.6, 74.0), Vector2(1, 0)], [Vector2(47.0, 81.0), Vector2(0, 1)], [Vector2(46.2, 68.4), Vector2(0, -1)]]},
]
## (a crowd's own measure of a kind that is larger elsewhere: the centipede is a small thing here)
const SMALL := {"crawler": 0.62}


## How strong it all is: the level's number, or the floor's.
static func grade(main) -> int:
	var n: int = main.PortalRun.other_level(main, int(main.map.depth))
	return n if n > 0 else (int(main.map.depth) if int(main.endless) <= 0 else 20)


## Whether anybody is there but him: on a level of the portal's, and where the whole way was asked for (`--chiefjungle=1`); not where his hall is opened for his fight alone (the testers' boss list:
## anew.gd BY_THE_LIST). `--wayfolk=0`: nobody.
static func here(main) -> bool:
	var c = main.prison_anew
	return c != null and is_instance_valid(c) and c.get("way") != null and main._arg("wayfolk") != "0" and (main.PortalRun.active(main) or main._arg("chiefjungle") == "1")


## Into the floor's list (`data`, its monsters.json as read), after all that is dealt out by luck (main.gd _build).
static func lay(main, data: Dictionary, map) -> void:
	var g := grade(main)
	var from: Dictionary = {}
	for q in JSON.parse_string(preload("res://scripts/packed.gd").text("res://assets/floor7v3/monsters.json"))["defs"].values():
		if str(q["kind"]) == "crawler":
			data["defs"]["crawler"] = q
	for k in Folk.KINDS:
		data["defs"][k] = Folk.def_of(k)
	for m in data["monsters"]:
		if from.is_empty() or str(m["kind"]) == "warchief":
			from = m
	var taken: Array = []
	var id := 900
	for q in STAND:
		if g < int(q[4]):
			continue
		var at: Vector2 = q[1] if str(q[0]) == "jungle_turtle" else _free(map, q[1], taken)
		taken.append(at)
		id += 1
		data["monsters"].append(_one(main, data, from, str(q[0]), at, 900 + int(q[2]), id, str(q[3]), g, map))
	for i in SEATS.size():
		if g < int(SEATS[i][2]):
			continue
		var s := seat(map, i)
		if s.is_empty():
			continue
		id += 1
		var d := _one(main, data, from, "jungle_monkey", s["foot"], 920 + i, id, "", g, map)
		d["a1"] = {"high": s["high"]}
		data["monsters"].append(d)


## The place on the floor right under a seat (on the same line down the screen) where one can stand, and how high it is over it (game dots).
static func seat(map, i: int) -> Dictionary:
	var p: Vector2 = SEATS[i][0]
	var high: float = SEATS[i][1]
	while high < 260.0:
		var w := Iso.to_world(p + Vector2(0, high))
		if map.fits(w.x, w.y, 0.34):
			return {"foot": w, "high": high / 2.0}
		high += 3.0
	return {}


static func _free(map, at: Vector2, taken: Array) -> Vector2:
	for r in range(0, 8):
		for a in maxi(1, r * 6):
			var p := at + Vector2.from_angle(TAU * a / maxf(1.0, r * 6.0)) * r * 0.5
			if map.fits(p.x, p.y, 0.6) and taken.all(func(q): return q.distance_to(p) > 1.0):
				return p
	return at


## One of `kind`, as strong as the floor lays its own (portal_run.gd _crowd, game.ts spawn).
static func _one(main, data: Dictionary, like: Dictionary, kind: String, at: Vector2, pack: int, id: int, rank: String, g: int, map) -> Dictionary:
	var D: Dictionary = data["defs"][kind]
	var deep := float(map.depth) - 1.0
	var lead := rank == "leader"
	var d: Dictionary = like.duplicate(true)
	var life := roundf(float(D["life"]) * (1.0 + SV.DEPTH_LIFE * deep) * ((3.0 if kind == "brute" else 1.6) if lead else 1.0))
	var blow := (1.0 + SV.DEPTH_DMG * deep) * (1.25 if lead else 1.0)
	d.merge({"id": id, "kind": kind, "figure": kind, "x": at.x, "y": at.y, "fx": 0.0, "fy": 1.0, "packId": pack, "name": str(D["name"]), "champion": false, "elite": lead, "boss": false,
		"r": float(D["radius"]), "life": life, "maxLife": life, "dmgMin": float(D["dmgMin"]) * blow, "dmgMax": float(D["dmgMax"]) * blow, "speed": float(D["speed"]), "shield": 0, "state": "sleep",
		"xp": roundf(float(D["xp"]) * (1.0 + 0.25 * deep) * (3.0 if lead else 1.0)), "words": [], "half": [], "carries": [], "seed": fposmod(id * 0.618, 1.0), "animT": fposmod(id * 0.37, 2.0)}, true)
	for k in ["a1", "rarity", "royal"]:
		d.erase(k)
	if rank != "":
		d["rarity"] = rank
		# (his words are the level's: as many as a leader has there, of those found by then; the same ones each time the same visit is laid)
		var rng := RandomNumberGenerator.new()
		rng.seed = hash("tusk %d %d" % [int(main.visit_seed), pack])
		var ws: Array = SV.draw_words(main.loot.words_found_at(g), main.PortalRun.leader_words(g), rng)
		if not ws.is_empty():
			main.PortalRun._reword(d, ws, SV)
			if rank == "minion":
				d["half"] = ws.duplicate()
	return d


## THE CROWDS, for horde.gd: as many as the level's number asks.
static func crowds(main) -> Dictionary:
	if not here(main):
		return {}
	var k := clampf((grade(main) - 2.0) / 16.0, 0.0, 1.0)
	var out: Array = []
	for q in CROWDS:
		var d: Dictionary = q.duplicate(true)
		d["most"] = roundi(lerpf(float(q["most"][0]), float(q["most"][1]), k))
		d["size"] = roundi(d["most"] * float(q["whole"]))
		out.append(d)
	return {"crowds": out}
