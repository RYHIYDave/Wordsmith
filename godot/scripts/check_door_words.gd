## THE DOOR WORDS (door_words.gd: Chains, Siege, Toll and Crown, his pick “Four new door-only words”): `--only=doorwords
## --shots=<dir>`. Switched on for the check (door_words.gd ON): each known, its stone and colour, listed on the Lexicon's page
## DOOR; no move, no piece of gear, no stronghold's altar and no bench takes one; the Rim's door takes it; it drops only on an
## endless level, the four sharing one rune's share; burned in, no monster carries it and it drops no more often. On an endless
## level of floor 8: Chains twice the chained rares, Crown the royals' packs for sure and twice as many, Toll the Bells for sure
## and each bell's tough ones twice; Siege two altar rooms beside the floor's own strongholds (the altar room switched on for the
## check), and on floor 3 four where there would be two. Pictured: the gate with three laid, a door word's card.
extends RefCounted

const DoorWords := preload("res://scripts/door_words.gd")
const Words := preload("res://scripts/words.gd")
const Melds52 := preload("res://scripts/melds52.gd")
const FoeWords := preload("res://scripts/foe_words.gd")
const AltarRooms := preload("res://scripts/act1/altar_rooms.gd")
const CR := preload("res://scripts/chained_rare.gd")

## (DOOR_ROLL: the roll each word burned in is given here)
const ROLL := 200

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("DOORWORDS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _go(where: String) -> void:
	await M.go_to(where, "start")
	await _wait(0.8)


func _royal_packs() -> int:
	var packs := {}
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.royal != "":
			packs[o.pack_id] = true
	return packs.size()


## (DOOR_ROLL, to be tried: what a frame costs here, ms of the machine's own time over 90 frames, with the monsters about him awake)
func _frame_ms() -> float:
	var t0 := Time.get_ticks_usec()
	for k in 90:
		await M.get_tree().process_frame
	return float(Time.get_ticks_usec() - t0) / 90000.0


## An endless level of floor `d` with `words` burned in, the same luck each time.
func _level(d: int, words: Array) -> void:
	M.endless = 6
	M.endless_floor = d
	M.in_endless = true
	M.chained_seed = 5
	M.royal_seed = 2
	M.bells_seed = 4
	M.altar_seed = 3
	M.dungeon_words = words.duplicate()
	# (words.gd DOOR_ROLL: each rolled at its most, 200, to try the most a floor must hold)
	M.door_rolls = {}
	if Words.DOOR_ROLL:
		for w in words:
			if DoorWords.is_door(w):
				M.door_rolls[w] = ROLL
	await _go("floor%d" % d)


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.ring_lit = true
	M.loot.taught = true
	DoorWords.ON = true
	var D: Dictionary = Words.data()
	var live: Array = DoorWords.live()
	for w in live:
		Melds52.list_door(D, w)
	# THE FOUR, KNOWN
	var page = null
	for pg in D["lexPages"]:
		if str(pg["name"]) == "DOOR":
			page = pg
	var named: Array = DoorWords.IDS.map(func(w): return str(Words.word(w)["name"]))
	var stones: Array = DoorWords.IDS.filter(func(w): return preload("res://scripts/runes_carved.gd").has(w))
	_line(named == ["Chains", "Siege", "Toll", "Crown"] and stones.size() == 4 and live.all(func(w): return Words.ids().has(w)) and page != null and page["words"] == live and live.has("siege") == AltarRooms.ON,
		"known: %s, each its stone (%d), among the words to find those that do anything now (Siege only with the altar rooms on: %s), the Lexicon's page DOOR: %s" % [named, stones.size(), AltarRooms.ON, page["words"] if page != null else null])
	# NOTHING BUT THE DOOR TAKES ONE
	for w in DoorWords.IDS:
		M.loot.words[w] = 2
	var socket: String = Words.socket_problem([null], "chains")
	var place: String = Words.socket_problem([null, null], "siege", 2)
	var burn: String = M.loot.burn_problem("toll", "weapon")
	var meld := [Words.meld_problem("crown", "power"), Words.meld_problem("chains", "chains")]
	var Holds = preload("res://scripts/act1/holds.gd").new()
	Holds.st = [{"open": false, "words": []}]
	Holds.loot = M.loot
	Holds.T = {"most": 3}
	var altar: String = Holds.problem(0, "crown")
	Holds.free()
	_line(socket == "Only for the Rim's door" and place == "Only for the Rim's door" and burn == "Only for the Rim's door" and altar == "Only for the Rim's door" and meld.all(func(x): return x != "") and Words.meld_of("crown", "power") == "",
		"refused: a move's socket '%s', a side of two sockets '%s', a piece of gear '%s', a stronghold's altar '%s', the bench '%s', '%s'" % [socket, place, burn, altar, meld[0], meld[1]])
	# DROPS: ONLY ON AN ENDLESS LEVEL, THE FOUR SHARING ONE RUNE'S SHARE
	M.in_endless = false
	await _go("floor8")
	var story_pool: Array = M.loot.drops_at(8)
	var story_ok: bool = not story_pool.any(func(w): return DoorWords.is_door(w)) and not M.loot.may_drop("chains")
	M.in_endless = true
	var seen := {}
	var each_one := true
	for k in 200:
		var pool: Array = M.loot.drops_at(8)
		var doors: Array = pool.filter(func(w): return DoorWords.is_door(w))
		if doors.size() != 1:
			each_one = false
		for w in doors:
			seen[w] = true
	_line(story_ok and each_one and seen.size() == live.size() and seen.keys().all(func(w): return live.has(w)), "the story's floor 8 drops none (%s); an endless level's pool holds one of them each time (%s), all %d seen (%s)" % [story_ok, each_one, live.size(), seen.keys()])
	# BURNED IN: NO MONSTER CARRIES IT, IT DROPS NO MORE OFTEN
	M.dungeon_words = ["chains", "twin"]
	var laid: Array = FoeWords.foe_words_of(M.dungeon_words.filter(func(w): return not M.loot.DOOR_WORDS.has(str(w))))
	var tilted := 0
	for k in 400:
		if DoorWords.is_door(M.loot.tilt_word("power")):
			tilted += 1
	_line(laid == ["twin"] and tilted == 0, "Chains and Twin burned in: what its monsters carry %s; a rune tilted to Chains %d times in 400" % [laid, tilted])
	# THE RIM'S DOOR TAKES THEM, THREE AT MOST
	M.dungeon_words = []
	M.in_endless = false
	M.go_to(M.home_place(), "start")
	await _wait(2.0)
	var whys: Array = []
	for w in ["chains", "toll", "crown"]:
		whys.append(M.plan_word(w))
	var fourth: String = M.plan_word("siege")
	_line(whys == ["", "", ""] and M.plan == ["chains", "toll", "crown"] and fourth != "", "laid on the Rim's door: %s (a fourth refused: '%s')" % [M.plan, fourth])
	M._inv.open_service("gate")
	await _wait(0.4)
	await M._snap(dir + "/door_words_gate.png")
	M._inv._word = "toll"
	await _wait(0.4)
	await M._snap(dir + "/door_words_card.png")
	M._inv._word = ""
	M._inv.toggle()
	for k in 3:
		M.unplan_word(0)
	# ON AN ENDLESS LEVEL OF FLOOR 8: NONE BURNED, THEN CHAINS, TOLL AND CROWN
	await _level(8, [])
	var c0: int = M.chained_rares.size()
	var r0: int = _royal_packs()
	var b0: bool = not M._monsters.bells.is_empty()
	var ms0: float = await _frame_ms() if Words.DOOR_ROLL else 0.0
	await _level(8, ["chains", "toll", "crown"])
	var c1: int = M.chained_rares.size()
	var r1: int = _royal_packs()
	if Words.DOOR_ROLL:
		var ms1: float = await _frame_ms()
		var packs := {}
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and int(o.pack_id) >= 0:
				packs[o.pack_id] = true
		print("DOORWORDS TRY: Crown rolled %d: %d royals' packs of %d (%.0f%%; %d without it); a frame %.1f ms here, %.1f ms without it" % [ROLL, r1, packs.size(), 100.0 * r1 / maxf(1.0, packs.size()), r0, ms1, ms0])
	var held: bool = M.chained_rares.all(func(cr): return is_instance_valid(cr) and cr.held())
	var c_want: int = DoorWords.times(M, "chains", c0) if Words.DOOR_ROLL else c0 * DoorWords.MORE
	_line(c1 == c_want and held, "Chains: %d chained rares where there were %d (wanted %d%s), each held (%s)" % [c1, c0, c_want, ", rolled %d" % ROLL if Words.DOOR_ROLL else "", held])
	_line(r1 > r0, "Crown: %d royals' packs where there were %d" % [r1, r0])
	var B = M.hero.bells
	var tough := [0, 0]
	if B != null and is_instance_valid(B) and B.D.has("tough") and not (B.D["tough"] as Array).is_empty():
		B.phase = "on"
		var before: int = B.ids.size()
		B.ring(0)
		await _wait(0.2)
		tough = [(B.D["tough"][0] as Array).size(), B.ids.size() - before]
	var reps: int = DoorWords.MORE
	if Words.DOOR_ROLL and B != null and is_instance_valid(B):
		reps = DoorWords.toll_reps(M, 1, mini((B.D["tough"] as Array).size(), B.rung.size() - 1))
	_line(tough[0] > 0 and tough[1] == tough[0] * reps, "Toll: the Bells here (%s, with this level's luck before: %s); the first bell rung called %d where its tough ones are %d" % [B != null, b0, tough[1], tough[0]])
	# CROWN AND TOLL FOR SURE: no luck fixed, ten levels each
	var sure := [0, 0]
	M.royal_seed = -1
	M.bells_seed = -1
	for k in 4:
		M.dungeon_words = ["crown", "toll"]
		await _go("floor8")
		if _royal_packs() > 0:
			sure[0] += 1
		if not M._monsters.bells.is_empty():
			sure[1] += 1
	_line(sure == [4, 4], "with no luck fixed, Crown and Toll burned in: royals' packs on %d of 4 levels, the Bells on %d of 4" % sure)
	# (THE BUG HUNT, 24 Nov 2026: Toll for sure on the floors where the usual plan found no room; what the Bells call up carries no
	# royal's crest and no rune; no bell on a monster or a chained rare; a rung bell shoves no chained rare off his stakes)
	var missed: Array = []
	var crowned: Array = []
	var on_bell: Array = []
	for d in [7, 10, 18, 20, 16, 4]:
		for k in 2:
			M.dungeon_words = ["toll", "crown", "chains"]
			M.endless_floor = d
			M.chained_seed = -1
			await _go("floor%d" % d)
			var BD: Dictionary = M._monsters.bells if M._monsters.bells is Dictionary else {}
			if BD.is_empty():
				missed.append(d)
				continue
			for t in BD.get("tough", []):
				for o in t:
					if str(o.get("royal", "")) not in ["", "<null>"] or not (o.get("carries", []) as Array).is_empty():
						crowned.append(d)
			for kk in BD.get("rise", {}):
				var o: Dictionary = BD["rise"][kk]
				if str(o.get("royal", "")) not in ["", "<null>"] or not (o.get("carries", []) as Array).is_empty():
					crowned.append(d)
			var spots: Array = [BD["plan"]["muffled"]] + BD["plan"]["bells"]
			for q in spots:
				var at := Vector2(float(q["x"]), float(q["y"]))
				for o in M._monsters.list:
					if is_instance_valid(o) and not o.dead and o.world.distance_to(at) < 0.8:
						on_bell.append("%d:%s" % [d, o.kind])
	_line(missed.is_empty(), "Toll on floors 7, 10, 18, 20, 16 and 4, two levels each: the Bells on every one (none on: %s)" % [missed])
	_line(crowned.is_empty(), "what the Bells call up (its tough ones, what the Hush raises) wears no royal's crest and carries no rune (wrong on: %s)" % [crowned])
	_line(on_bell.is_empty(), "no monster nor chained rare stands on a bell's tile (on one: %s)" % [on_bell])
	# (a chained rare beside a bell as it rings: not shoved)
	M.dungeon_words = ["toll", "chains"]
	M.endless_floor = 8
	await _go("floor8")
	var B2 = M.hero.bells
	var moved := -1.0
	if B2 != null and is_instance_valid(B2) and not M.chained_rares.is_empty():
		var cr = M.chained_rares[0]
		# (the first bell's ring heard beside him: its place in the plan moved to a step from him)
		B2.D["plan"]["bells"][0] = {"x": cr.m.world.x + 1.2, "y": cr.m.world.y}
		var was_at: Vector2 = cr.m.world
		B2.phase = "on"
		B2.ring(0)
		await _wait(0.6)
		moved = cr.m.world.distance_to(was_at)
	_line(moved >= 0.0 and moved < 0.2, "a bell rung beside a chained rare: he moved %.2f tiles (held by his stakes)" % moved)
	# (Chains on floor 12, where the chained rares stand far apart: more of them all the same)
	var c12 := []
	for words in [[], ["chains"]]:
		M.dungeon_words = words
		M.endless_floor = 12
		M.chained_seed = 5
		await _go("floor12")
		c12.append(M.chained_rares.size())
	_line(c12[1] > c12[0], "Chains on floor 12: %d chained rares where there were %d" % [c12[1], c12[0]])
	# SIEGE: the cult's gates at the map's edge switched on for the check
	var was: bool = AltarRooms.ON
	AltarRooms.ON = true
	await _level(8, [])
	var own: int = M.quest610.holds.data["holds"].size() if M.quest610.holds != null else 0
	var beside0: bool = M.quest610.rooms == null
	await _level(8, ["siege"])
	var beside: int = M.quest610.rooms.data["holds"].size() if M.quest610.rooms != null and is_instance_valid(M.quest610.rooms) else 0
	var own1: int = M.quest610.holds.data["holds"].size() if M.quest610.holds != null else 0
	_line(own > 0 and own1 == own and beside0 and beside >= 1 and beside <= DoorWords.siege_own(M), "Siege on floor 8: its own %d strongholds kept (%d), and %d of the cult's gates beside them, as many as its edges hold (none without it: %s)" % [own, own1, beside, beside0])
	if beside > 0:
		var q: Dictionary = M.quest610.rooms.data["holds"][0]
		h.world = Vector2(float(q["altar"]["x"]), float(q["altar"]["y"]) + 1.6) if q.has("altar") else h.world
		await _wait(0.6)
		var pr: Array = M.prompt()
		_line(str(pr[0]) == "E: Burn runes to open the door", "beside its altar: the prompt '%s'" % pr[0])
	await _level(3, [])
	var r3: int = M.quest610.holds.data["holds"].size() if M.quest610.holds != null else 0
	await _level(3, ["siege"])
	var r3s: int = M.quest610.holds.data["holds"].size() if M.quest610.holds != null else 0
	var r3_want: int = mini(AltarRooms.ROLL_MOST, DoorWords.times(M, "siege", AltarRooms.N)) if Words.DOOR_ROLL else AltarRooms.N * DoorWords.MORE
	_line(r3 == AltarRooms.N and r3s == r3_want, "Siege on floor 3: %d gates where there were %d (wanted %d)" % [r3s, r3, r3_want])
	AltarRooms.ON = was
	M.dungeon_words = []
	print("DOORWORDS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
