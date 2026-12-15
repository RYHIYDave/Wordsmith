## CHECKS: THE BRAWLER'S COMBOS, THE BASE (heroes/brawler5.gd, BRAWLER_COMBOS): `--only=brawlercombos --brawlercombos=0|1 --shots=<dir>
## [--film=1]`. On floor 2, three skeletons held before him (as check_globe_combo.gd sets them):
##   OFF: the globe combo as today (a hold lights a kick globe; the switch reads off; Charging the Brawler's word).
##   ON: three taps the jab, the cross, the hook; three holds the round kick, the push kick, the spinning kick; tap, tap, hold and
##     hold, tap, tap (the punch after a kick the spinning elbow, not the last) and tap, hold, tap; a fourth tap begins the row again; a pause of more than GAP begins it again; the kick held down three
##     kicks in a row; no globe lit; the swipe after a punch the flying hammerfist, after a kick the flying knee, in a new row the hop,
##     and the row going on after it; Finisher in front of his punch: jab, cross, hook, hook (the second hook its share); behind: the
##     hook the harder; Finisher the word his buying gives, Charging held back from everyone; Finisher on another hero (the Warrior's
##     Strike): the third swing's hit lands again.
## One line each, "BRAWLERCOMBOS NN OK|WRONG: ...", and "BRAWLERCOMBOS: N checks, M wrong". `--film=1`: the strips' frames instead.
extends RefCounted


const Talents := preload("res://scripts/talents.gd")
const B2 := preload("res://scripts/heroes/brawler2.gd")
const B5 := preload("res://scripts/heroes/brawler5.gd")
const CW := preload("res://scripts/class_words.gd")

var M
var h
var K
var dir := ""
var n := 0
var bad: Array = []
var pack: Array = []
var home := Vector2.ZERO
var way := Vector2.RIGHT
var moves: Array = []
var _plays := 0
var _film := ""
var _fk := 0
var _held := false
## (his life kept full each frame: off for the monster's Finisher)
## (the most stun seen on the three, and whether a flying blow went as The Full Set's)
var stun_most := 0.0
## (the most of the game's ordinary stagger's wait seen on the three: monster.gd rare_stagger sets it, nothing else)
var stag_most := 0.0
var full_seen := false
## (the most Finisher's share seen on a hit of his)
var fin_most := 0.0
## (the first hit of the row, seconds after its press)
var first_hit := -1.0
var _clock := 0.0


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BRAWLERCOMBOS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


static func _hold(m) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	m.speed = 0.0
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9


func _keep() -> void:
	for m in pack:
		if is_instance_valid(m) and not m.dead:
			m.life = maxf(m.life, 1.0)
			if m.stun_t <= 0.0 and m.pop <= 0.0:
				_hold(m)


func _tick() -> void:
	if _held:
		h.auto_whirl = true
	await M.get_tree().process_frame
	h.life = h.max_life
	h.mana = h.max_mana
	_keep()
	_clock += M.get_process_delta_time()
	for m in pack:
		if is_instance_valid(m):
			stun_most = maxf(stun_most, m.stun_t)
			stag_most = maxf(stag_most, m.stagger_cd)
	if K != null and not K.mv.is_empty():
		if K.mv.get("full", false):
			full_seen = true
		fin_most = maxf(fin_most, float(K.mv.get("fin_k", 0.0)))
		if first_hit < 0.0 and not (K.mv["hit"] as Array).is_empty():
			first_hit = _clock
	if K != null and K.get("_plays") != null and K._plays != _plays and not K.mv.is_empty():
		_plays = K._plays
		moves.append(K.mv["id"])
	if _film != "":
		_fk += 1
		if _fk % 3 == 0:
			await M._snap("%s/%s_%03d.png" % [dir, _film, _fk / 3])


func _run(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		await _tick()
		t += M.get_process_delta_time()
		if until.is_valid() and until.call():
			return true
	return not until.is_valid()


func _open_way(at: Vector2) -> Vector2:
	for a in 16:
		var w := Vector2(cos(a * PI / 8.0), sin(a * PI / 8.0))
		var clear := true
		for st in range(1, 10):
			var p: Vector2 = at + w * st
			if not h._clear(p.x, p.y):
				clear = false
				break
		if clear:
			return w
	return Vector2(1, 0)


func _put(m, at: Vector2) -> void:
	m.world = at
	m.stun_t = 0.0
	m.stagger_t = 0.0
	m.stagger_cd = 0.0
	m.pop = 0.0
	m.thrown = {}
	m._place()
	_hold(m)


func _reset(a: float, b := 12.0) -> void:
	h.world = home
	h._place()
	h._turn(way)
	K._clear_own()
	K.charges[2] = 1
	K.cd[2] = 0.0
	if K.get("r5_n") != null:
		K.r5_n = 0
		K.r5_last = ""
		K.r5_done = false
		K.r5_primed = false
	stun_most = 0.0
	stag_most = 0.0
	full_seen = false
	fin_most = 0.0
	first_hit = -1.0
	_clock = 0.0
	var left := Vector2(way.y, -way.x)
	_put(pack[0], home + way * a)
	_put(pack[1], home + way * b + left * 1.2)
	_put(pack[2], home + way * b - left * 1.2)
	for m in pack:
		m.max_life = 100000.0
		m.life = 100000.0
	moves = []
	_plays = K._plays


func _press(what: String, at := Vector2.INF) -> void:
	if what == "tap":
		h.auto_attack = true
	elif what == "hold":
		h.auto_whirl = true
	elif what == "swipe":
		h.auto_lunge = at
	await _tick()
	await _tick()


func _played() -> bool:
	return K.mv.is_empty() and K.queue.is_empty() and (K._waiting as Array).is_empty()


## A row of presses, each played out before the next: the moves begun.
func _row(seq: Array, film := "") -> Array:
	_reset(1.6)
	await _run(0.3)
	_film = film
	for what in seq:
		await _press(what)
		await _run(4.0, func(): return _played())
	await _run(4.0, func(): return _played())
	await _run(0.4)
	_film = ""
	return moves.duplicate()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	B2.on = true
	Talents._b2_tree = {}
	M.set_class("brawler", true)
	M.loot.level = 30
	M.go_to("floor2", "down")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	M.loot.level = 50
	M.loot.derive()
	K = h.kit
	h.walked = 5.0
	home = h.world
	way = _open_way(home)
	var near: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.elite and not m.boss and m.get("held_in") != true and m.get("chained") != 1:
			near.append(m)
	var rank := func(m) -> float:
		return (0.0 if m.kind == "skeleton" else 1000.0) + (0.0 if not m.champion and m.title == "" else 500.0) + m.world.distance_to(home)
	near.sort_custom(func(a, b) -> bool: return rank.call(a) < rank.call(b))
	pack = near.slice(0, 3)
	for o in M._monsters.list:
		if is_instance_valid(o) and not pack.has(o):
			o.queue_free()
	if pack.size() < 3:
		_line(false, "floor 2 has no three skeletons to set out")
		return
	h.talents = []
	if M._arg("film") == "1":
		await _films()
	elif not B5.on():
		await _off()
	else:
		await _on()
	print("BRAWLERCOMBOS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])


func _off() -> void:
	var r := await _row(["hold"])
	_line(not B5.on() and K.globes.size() == 1 and str(K.globes[0]) == "kick", "OFF: as today, the globe combo: a hold lights a kick globe (%s), the moves %s" % [K.globes, r])
	_line(CW.word_of("brawler") == "charging" and not CW.held_back().has("charging") and not CW.T()["words"].has("finisher"),
		"OFF: Charging the Brawler's word (%s), not held back; Finisher nowhere in the game" % CW.word_of("brawler"))
	var ids: Array = (Talents.tree("brawler")["talents"] as Array).map(func(x): return x["id"])
	_line(not ids.has("vuppercut") and not ids.has("vleapkick") and not ids.has("vjumpknee") and ids.has("vflurry"),
		"OFF: his tree as today (no Uppercut, Leaping Kick or Jumping Knee stone; Flurry there)")
	var was: Array = h.talents.duplicate()
	h.talents = ["vstiffjab"]
	var mended: bool = B5.mend_save(M, {"cls": "brawler"})
	_line(not mended and h.talents == ["vstiffjab"] and not preload("res://scripts/save.gd").run_of(M).has("b5Mended")
		and preload("res://scripts/inventory.gd").does_of({"unique": "fourthglobe"}) != [B5.CARDS["fourthglobe"]],
		"OFF: a saved Brawler kept as he is (no talents handed back, no b5Mended written); the Fourth Globe's card as today")
	var p0: String = preload("res://scripts/words.gd").meld_problem("charging", "frost")
	_line(p0 != B5.BENCH, "OFF: the bench as tonight for Charging with Frost (\"%s\")" % p0)
	_line(str(M.loot._uniques["defs"]["fourthglobe"]["name"]) == "The Fourth Globe", "OFF: the piece still The Fourth Globe")
	h.talents = was


func _on() -> void:
	var r := await _row(["tap", "tap", "tap"])
	_line(r == ["jab", "cross", "hook"] and K.globes.is_empty(), "three taps: %s, no globe lit (%s)" % [r, K.globes])
	r = await _row(["hold", "hold", "hold"])
	_line(r == ["roundkick", "push", "spinkick"] and K.globes.is_empty(), "three holds: %s, no globe lit" % [r])
	r = await _row(["tap", "tap", "hold"])
	_line(r == ["jab", "cross", "spinkick"], "tap, tap, hold, by place: %s" % [r])
	r = await _row(["hold", "tap", "tap"])
	_line(r == ["roundkick", "elbow", "hook"], "hold, tap, tap: the punch after a kick the spinning elbow, the last the hook: %s" % [r])
	r = await _row(["tap", "hold", "tap"])
	_line(r == ["jab", "push", "hook"], "tap, hold, tap: the row's last punch the hook, after a kick too: %s" % [r])
	r = await _row(["tap", "tap", "tap", "tap"])
	_line(r == ["jab", "cross", "hook", "jab"], "a fourth tap begins the row again: %s" % [r])
	_reset(1.6)
	await _run(0.3)
	await _press("tap")
	await _run(4.0, func(): return _played())
	await _run(B5.GAP + 0.3)
	await _press("tap")
	await _run(4.0, func(): return _played())
	_line(moves == ["jab", "jab"], "a pause of more than %.1f s begins it again: %s" % [B5.GAP, moves])
	# the kick held down
	_reset(1.6)
	await _run(0.3)
	_held = true
	await _run(6.0, func(): return moves.size() >= 3)
	_held = false
	await _run(4.0, func(): return _played())
	_line(moves.slice(0, 3) == ["roundkick", "push", "spinkick"], "the kick held down: %s" % [moves])
	# no globes drawn
	_line(K.globes.is_empty() and K._b5(), "no globe lit or drawn over him (globes %s)" % [K.globes])
	# the swipe
	_reset(3.0)
	await _run(0.3)
	await _press("tap")
	await _run(4.0, func(): return _played())
	await _press("swipe", pack[0].world)
	await _run(4.0, func(): return _played())
	var after_punch: Array = moves.duplicate()
	_reset(3.0)
	await _run(0.3)
	await _press("hold")
	await _run(4.0, func(): return _played())
	await _press("swipe", pack[0].world)
	await _run(4.0, func(): return _played())
	var after_kick: Array = moves.duplicate()
	_reset(3.0)
	await _run(0.3)
	await _press("swipe", pack[0].world)
	await _run(4.0, func(): return _played())
	var fresh: Array = moves.duplicate()
	_line(after_punch == ["jab", "hammerfist"] and after_kick == ["roundkick", "flyknee"] and fresh == ["dodge"],
		"the swipe: after a punch %s, after a kick %s, a new row %s" % [after_punch, after_kick, fresh])
	_reset(3.0)
	await _run(0.3)
	await _press("tap")
	await _run(4.0, func(): return _played())
	await _press("swipe", pack[0].world)
	await _run(4.0, func(): return _played())
	K.charges[2] = 1
	await _press("tap")
	await _run(4.0, func(): return _played())
	_line(moves == ["jab", "hammerfist", "cross"], "the row goes on after the swipe: %s" % [moves])
	# Finisher
	_line(CW.word_of("brawler") == "finisher" and CW.held_back().has("charging") and CW.withheld("charging") and Words().word("finisher").get("name", "") == "Finisher",
		"Finisher the word buying him gives (%s); Charging held back from everyone, kept in the game (%s)" % [CW.word_of("brawler"), "its card still there" if Words().word("charging").get("name", "") == "Charging" else "GONE"])
	var why: String = _setw(0, "front", "finisher")
	r = await _row(["tap", "tap", "tap"])
	_line(why == "" and r == ["jab", "cross", "hook", "hook"], "Finisher in front of his punch: %s (%s)" % [r, "set" if why == "" else why])
	var card: Array = h.loadout.r(0).get("lines", [])
	_line(float(h.loadout.r(0).get("finisher", 0.0)) > 0.0, "its card on the punch: %s" % [str(card.filter(func(l): return str(l).begins_with("Finisher")))])
	_setw(0, "front", null)
	why = _setw(0, "behind", "finisher")
	_line(why == "" and float(h.loadout.r(0).get("finishing", 0.0)) > 0.0, "of Finishing behind his punch: the row's last hit %d%% harder" % roundi(float(h.loadout.r(0).get("finishing", 0.0)) * 100.0))
	r = await _row(["tap", "tap", "tap"])
	_line(r == ["jab", "cross", "hook"], "behind, no repeat: %s" % [r])
	_setw(0, "behind", null)
	await _tree()
	await _pieces()
	_words_tonight()
	await _lexicon()
	await _other_hero()
	await _five()
	await _monster()


## THE TREE: the third hit's four stones and their pairs; his cards without globes; each third-hit stone, Knockdown, Fire Starter,
## The Full Set and Quick Hands at work in the row.
func _tree() -> void:
	var T: Dictionary = Talents.tree("brawler")
	var ids: Array = (T["talents"] as Array).map(func(x): return x["id"])
	var globed: Array = (T["talents"] as Array).filter(func(x): return str(x["text"]).to_lower().contains("globe")).map(func(x): return x["id"])
	_line(ids.has("vuppercut") and ids.has("vflurry") and ids.has("vleapkick") and ids.has("vjumpknee") and globed.is_empty() and not str(T["shape"]).contains("globe"),
		"the tree: Uppercut, Flurry, Leaping Kick and Jumping Knee in it; no card says globe (%s); its heading \"TALENTS: %s\"" % [globed, str(T["shape"]).to_upper()])
	var p1: String = Talents.take_problem("brawler", 60, ["vstiffjab", "vflurry"], "vuppercut")
	var p2: String = Talents.take_problem("brawler", 60, ["vswitchkick", "vleapkick"], "vjumpknee")
	var p3: String = Talents.take_problem("brawler", 60, ["vstiffjab"], "vuppercut")
	_line(p1.contains("only one") and p2.contains("only one") and p3 == "", "only one of each pair: \"%s\", \"%s\"; Uppercut alone takes (\"%s\")" % [p1, p2, p3])
	var ups := []
	for row in [["vuppercut", ["tap", "tap", "tap"]], ["vflurry", ["tap", "tap", "tap"]], ["vleapkick", ["hold", "hold", "hold"]], ["vjumpknee", ["hold", "hold", "hold"]]]:
		h.talents = [row[0]]
		ups.append(await _row(row[1]))
	_line(ups[0] == ["jab", "cross", "uppercut"], "Uppercut: the third punch the Jumping Uppercut: %s" % [ups[0]])
	_line(ups[1] == ["jab", "cross", "jab", "cross", "hook"], "Flurry: the third punch three very fast blows: %s" % [ups[1]])
	_line(ups[2] == ["roundkick", "push", "spinkickClose"], "Leaping Kick: the third kick the Leaping Spinning Kick: %s" % [ups[2]])
	_line(ups[3] == ["roundkick", "push", "knee"], "Jumping Knee: the third kick the Jumping Knee: %s" % [ups[3]])
	h.talents = ["vflurry"]
	_setw(0, "front", "finisher")
	var r := await _row(["tap", "tap", "tap"])
	_setw(0, "front", null)
	_line(r == ["jab", "cross", "jab", "cross", "hook", "jab", "cross", "hook"], "Flurry with Finisher: the three fast blows go again: %s" % [r])
	h.talents = []
	await _row(["tap", "tap", "tap"])
	var plain := stag_most
	await _row(["hold", "hold", "hold"])
	var kicked0 := stag_most
	h.talents = ["vknockdown"]
	await _row(["tap", "tap", "tap"])
	var punched := stag_most
	var punched_stun := stun_most
	await _row(["hold", "hold", "hold"])
	var kicked := stag_most
	var kicked_stun := stun_most
	h.talents = ["vknockdown", "vflurry"]
	await _row(["tap", "tap", "tap"])
	var flurry := stag_most
	_line(punched > 0.0 and plain == 0.0 and absf(kicked - kicked0) < 0.01 and punched_stun < 1.5 and kicked_stun < 1.5 and flurry > 0.0,
		"Knockdown: the third punch staggers (its wait %.1f s; without it %.1f); kicks as without it (%.1f s, without %.1f: their own stagger); no full stun (most %.1f s, %.1f s); with Flurry one stagger (%.1f s)" % [punched, plain, kicked, kicked0, punched_stun, kicked_stun, flurry])
	h.talents = ["vfirestarter"]
	_reset(3.0)
	await _run(0.3)
	await _press("swipe", pack[0].world)
	await _run(4.0, func(): return _played())
	await _run(B5.GAP + 0.3)
	await _press("tap")
	await _run(4.0, func(): return _played())
	_line(moves == ["dodge", "hook"], "Fire Starter: landed from a jump, the next hit the third of a row: %s" % [moves])
	for t in [[], ["vfullset"]]:
		h.talents = t
		_reset(3.0)
		await _run(0.3)
		for k in 3:
			await _press("tap")
			await _run(4.0, func(): return _played())
		await _press("swipe", pack[0].world)
		await _run(4.0, func(): return _played())
		if t.is_empty():
			_line(not full_seen and moves.back() == "hammerfist", "without The Full Set: the flying blow after a row plain: %s" % [moves])
		else:
			_line(full_seen and moves.back() == "hammerfist", "The Full Set: a jump straight after the third hit, its flying blow the Full Set's: %s" % [moves])
	var at := []
	for t in [[], ["vstiffjab", "vquickhands"]]:
		h.talents = t
		_reset(1.6)
		await _run(0.3)
		_clock = 0.0
		await _press("tap")
		await _run(4.0, func(): return _played())
		at.append(first_hit)
	_line(at[1] > 0.0 and at[1] < at[0] - 0.02, "Quick Hands: the jab lands sooner (%.2f s, without it %.2f s)" % [at[1], at[0]])
	h.talents = []


## THE PIECES AND THE SAVE: the Fourth Globe doubling Finisher (the last hit three times; behind, twice the more; without it,
## nothing), its card; the Last Round's free swipe straight after a row's last hit; a saved Brawler mended once.
func _pieces() -> void:
	h.talents = []
	h.uniques.worn = ["fourthglobe"]
	_setw(0, "front", "finisher")
	var r := await _row(["tap", "tap", "tap"])
	_setw(0, "front", null)
	_line(r == ["jab", "cross", "hook", "hook", "hook"], "the Fourth Globe with Finisher in front: the last hit three times: %s" % [r])
	_setw(0, "behind", "finisher")
	r = await _row(["tap", "tap", "tap"])
	var two := fin_most
	h.uniques.worn = []
	await _row(["tap", "tap", "tap"])
	var one := fin_most
	_setw(0, "behind", null)
	_line(absf((two - 1.0) - 2.0 * (one - 1.0)) < 0.01 and one > 1.0, "the Fourth Globe with of Finishing behind: the last hit %d%% harder (without it %d%%)" % [roundi((two - 1.0) * 100.0), roundi((one - 1.0) * 100.0)])
	h.uniques.worn = ["fourthglobe"]
	r = await _row(["tap", "tap", "tap"])
	_line(r == ["jab", "cross", "hook"], "the Fourth Globe on an attack without Finisher: nothing: %s" % [r])
	var Inv := preload("res://scripts/inventory.gd")
	var c1: Array = Inv.does_of({"unique": "fourthglobe"})
	var c2: Array = Inv.does_of({"unique": "lastround"})
	_line(c1 == [B5.CARDS["fourthglobe"]] and c2 == [B5.CARDS["lastround"]] and not (c1[0] + c2[0]).to_lower().contains("globe"),
		"the cards: \"%s\" / \"%s\"" % [c1[0], c2[0]])
	var made = M.loot.unique_piece("fourthglobe")
	var held := {"bag": [{"unique": "fourthglobe", "name": B5.PIECE_OLD}], "gear": {"mainhand": {"unique": "fourthglobe", "name": B5.PIECE_OLD}}}
	B5.rename_pieces(held)
	_line(str(M.loot._uniques["defs"]["fourthglobe"]["name"]) == "The Hat Trick" and made != null and str(made["name"]) == "The Hat Trick"
		and str(held["bag"][0]["name"]) == "The Hat Trick" and str(held["gear"]["mainhand"]["name"]) == "The Hat Trick",
		"the piece's name: \"%s\" (its id fourthglobe), on a new one (\"%s\") and on one a save holds (\"%s\")" % [M.loot._uniques["defs"]["fourthglobe"]["name"], made["name"] if made != null else "", held["bag"][0]["name"]])
	if made != null:
		await _hat_pic(made)
	h.uniques.worn = ["lastround"]
	var spent := []
	for seq in [["tap", "tap", "tap"], ["tap"]]:
		_reset(3.0)
		await _run(0.3)
		for what in seq:
			await _press(what)
			await _run(4.0, func(): return _played())
		K.charges[2] = 1
		await _press("swipe", pack[0].world)
		await _run(4.0, func(): return _played())
		spent.append(1 - int(K.charges[2]))
	h.uniques.worn = []
	_line(spent == [0, 1], "the Last Round: a swipe straight after a row's last hit spends no jump (%d), after its first, one (%d)" % [spent[0], spent[1]])
	# a saved Brawler
	var Save := preload("res://scripts/save.gd")
	h.talents = ["vstiffjab", "vviperjab", "vuppercut"]
	M.loot.words["charging"] = 2
	var spare_fin := int(M.loot.words.get("finisher", 0))
	h.loadout.front[0] = ["charging"]
	h.loadout.behind[1] = ["charging"]
	M.slot_note = []
	var did: bool = B5.mend_save(M, {"cls": "brawler"})
	var ok: bool = did and h.talents == Talents.starting("brawler") and not M.loot.words.has("charging") and h.loadout.front[0] == ["finisher"] \
		and h.loadout.behind[1] == ["finisher"] and int(M.loot.words.get("finisher", 0)) == spare_fin + 2 and (M.slot_note as Array).has(B5.MENDED)
	_line(ok, "a saved Brawler: his talents handed back (%s); each Charging a Finisher (2 spare: %d among his words; 2 set: %s, %s); told \"%s\"" % [h.talents, int(M.loot.words.get("finisher", 0)) - spare_fin, h.loadout.front[0], h.loadout.behind[1], B5.MENDED])
	M.loot.words["finisher"] = spare_fin
	h.talents = ["vstiffjab"]
	var again: bool = B5.mend_save(M, Save.run_of(M))
	_line(not again and h.talents == ["vstiffjab"] and Save.run_of(M).get("b5Mended") == true, "once only: the save written says so (b5Mended), read again nothing handed back")
	h.loadout.front[0] = []
	h.loadout.behind[1] = []
	h.loadout._r = [null, null, null]
	h.talents = []


## The Hat Trick in his bag, its card under the pointer: one picture (`hat_trick_card.png`).
func _hat_pic(it: Dictionary) -> void:
	if dir == "" or DisplayServer.get_name() == "headless":
		return
	var inv = M._inv
	M.loot.bag.insert(0, it)
	if not inv.visible:
		inv.toggle()
	inv._page = "gear"
	inv._hover = {"item": it, "at": Vector2(40, 60)}
	for k in 12:
		inv.queue_redraw()
		await M.get_tree().process_frame
	await M._snap("%s/hat_trick_card.png" % dir)
	inv._hover = {}
	inv.toggle()
	M.loot.bag.erase(it)
	await _run(0.2)


## The Lexicon's OWN WORDS (class_words.gd LEXICON_OWN_WORDS) with this on: the Brawler's word Finisher, bought and not; Charging
## on it only for one who found it before, counted; one picture of the page, the Brawler bought (`own_words_finisher.png`).
func _lexicon() -> void:
	var inv = M._inv
	var was_on: bool = CW.lexicon_own_on()
	var was_b: Dictionary = CW.bought.duplicate()
	var k0: Dictionary = (M.loot._know("charging") as Dictionary).duplicate()
	var kf: Dictionary = (M.loot._know("finisher") as Dictionary).duplicate()
	CW.set_lexicon_own(true)
	M.loot._know("charging")["found"] = false
	CW.bought = {}
	var own: Array = []
	for p in inv._lx_pages():
		if str(p["name"]) == inv.LX_OWN_TAB:
			own = p["words"]
	var not_his: bool = inv._lx_not_his("finisher") and inv.LX_COMES % CW.hero_name(CW.hero_of("finisher")) == "It comes with the Brawler."
	var t0: int = inv._lx_total()
	CW.bought = {"brawler": true}
	M.loot._know("finisher")["found"] = true
	M.loot._know("finisher")["front"] = true
	M.loot._know("finisher")["behind"] = true
	var his: bool = not inv._lx_not_his("finisher") and inv._lx_found("finisher")
	_line(own.has("finisher") and not own.has("charging") and not_his and his,
		"the Lexicon's OWN WORDS: %s; the Brawler's FINISHER, not bought \"%s\", bought his page; no Charging on it" % [own, inv.LX_COMES % "Brawler"])
	var t1: int = inv._lx_total()
	M.loot._know("charging")["found"] = true
	var own2: Array = []
	for p in inv._lx_pages():
		if str(p["name"]) == inv.LX_OWN_TAB:
			own2 = p["words"]
	var t2: int = inv._lx_total()
	_line(own2.has("charging") and inv._lx_found("charging") and t2 == t1 + 1,
		"a Charging found before: on OWN WORDS after the heroes' words (%s), counted as found (%d to find, %d without it)" % [own2, t2, t1])
	M.loot._know("charging")["found"] = false
	if dir != "" and DisplayServer.get_name() != "headless":
		inv.open_service("lexicon")
		var pages: Array = inv._lx_pages()
		for i in pages.size():
			if str(pages[i]["name"]) == inv.LX_OWN_TAB:
				inv.lx_tab = i
		inv.lx_sel = "finisher"
		for k in 24:
			inv.queue_redraw()
			await M.get_tree().process_frame
		await M._snap("%s/own_words_finisher.png" % dir)
		if inv.visible:
			inv.toggle()
	M.loot._know("charging").merge(k0, true)
	M.loot._know("finisher").merge(kf, true)
	CW.bought = was_b
	CW.set_lexicon_own(was_on)
	await _run(0.2)


## TONIGHT'S GAME (release/15-dec): a new Brawler's own word (OWN_WORD_EACH) Finisher, one copy; the bench melds no new Charging,
## and Finisher melds with nothing; Charging's card kept.
func _words_tonight() -> void:
	var Wd := preload("res://scripts/words.gd")
	var was_b: Dictionary = CW.bought.duplicate()
	CW.bought["brawler"] = true
	var spare := int(M.loot.words.get("finisher", 0))
	M.own_word_given = false
	var got: String = CW.own_word(M, true)
	var one: bool = int(M.loot.words.get("finisher", 0)) == spare + 1 and int(M.loot.words.get("charging", 0)) == 0
	M.loot.words["finisher"] = spare
	CW.bought = was_b
	_line(got == "finisher" and one, "a new Brawler's own word: %s, one copy (%s), no Charging" % [got, one])
	var p1: String = Wd.meld_problem("charging", "frost")
	var p2: String = Wd.meld_problem("finisher", "frost")
	var card: String = CW.card_line("brawler")
	_line(card.contains("Finisher") and not card.contains("Charging"), "the Brawler's class card: \"%s\"" % card)
	_line(p1 == B5.BENCH and p2 == "Finisher does not meld", "the bench: Charging with Frost \"%s\"; Finisher with Frost \"%s\"" % [p1, p2])


## A word set straight onto a side of move `i` (no socket needed: the check's), or taken off it.
func _setw(i: int, side: String, w) -> String:
	var L = h.loadout
	(L.front if side == "front" else L.behind)[i] = [] if w == null else [w]
	L._r[i] = null
	return ""


func Words():
	return preload("res://scripts/words.gd")


## FINISHER ON ANOTHER HERO: the Warrior, Finisher in front of his Strike, three strikes at a skeleton: the third's hit lands again.
func _other_hero() -> void:
	M.set_class("warrior", true)
	await M._wait(0.6)
	var A = pack[0]
	if not is_instance_valid(A):
		_line(false, "the Warrior: no skeleton left")
		return
	var why: String = _setw(0, "front", "finisher")
	h.world = A.world - way * 1.2
	h._place()
	h._turn(way)
	var hits: Array = []
	for k in 3:
		A.max_life = 100000.0
		A.life = 100000.0
		_hold(A)
		var was: float = A.life
		var drops := 0
		h.auto_attack = true
		var t := 0.0
		while t < 1.3:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			_hold(A)
			if A.life < was - 0.01:
				drops += 1
				was = A.life
		hits.append(drops)
	_line(why == "" and hits.size() == 3 and hits[2] > hits[0], "the Warrior, Finisher in front of his Strike: hits landing per strike %s (the third more)" % [hits])


## FINISHER ON THE OTHER FIVE: each hero's attack (move 0) and skill (move 1), Finisher in front of it, used three times at a
## skeleton held before him: the hits landing for each use, the third's more.
func _five() -> void:
	for cls in ["warrior", "ranger", "mage", "warlock", "tinkerer"]:
		M.set_class(cls, true)
		await M._wait(0.6)
		for i in [0, 1]:
			if cls == "warrior" and i == 1:
				await _whirl()
				continue
			if cls == "tinkerer" and i == 1:
				await _golem()
				continue
			var hits := await _uses(i, 1.2 if cls == "warrior" else 3.0)
			_line(hits.size() == 3 and hits[0] == 0 and hits[1] == 0 and hits[2] > 0, "the %s, Finisher in front of move %d (%s): its hits landing again, per use %s (the third's)" % [cls.capitalize(), i, h.loadout.id(i), hits])
			_setw(i, "front", null)
		if cls == "ranger":
			await _traps()


## The Warrior's Whirlwind, Finisher in front: one spin held, every third turn cutting again.
func _whirl() -> void:
	var A = pack[0]
	_setw(1, "front", "finisher")
	h.world = A.world - way * 1.0
	h._place()
	h._turn(way)
	h.cw.fin_n = {}
	h.cw.fin_live = {}
	var rep0: int = h.cw.fin_landed
	var t := 0.0
	while t < 3.2:
		h.auto_whirl = true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.mana = h.max_mana
		A.max_life = 100000.0
		A.life = 100000.0
		_hold(A)
	h.auto_whirl = false
	await _run(0.6)
	var turns := int(h.cw.fin_n.get(1, 0))
	var reps: int = h.cw.fin_landed - rep0
	_line(turns >= 6 and reps == turns / 3, "the Warrior's Whirlwind, Finisher in front: %d turns, %d cut again (every third)" % [turns, reps])
	_setw(1, "front", null)


## The Ranger's traps, Finisher in front of the move that lays them (his roll's): three laid at a skeleton, one by one, each going
## off: the third's going off again.
func _traps() -> void:
	var A = pack[0]
	await _run(2.0)
	_setw(2, "front", "finisher")
	h.world = A.world - way * 4.0
	h._place()
	h.cw.fin_n = {}
	var got: Array = []
	for k in 3:
		A.max_life = 100000.0
		A.life = 100000.0
		_hold(A)
		var rep0: int = h.cw.fin_landed
		h.kit._lay_trap(2, A.world, 1.0)
		await _run(1.2)
		got.append(h.cw.fin_landed - rep0)
	_line(got[0] == 0 and got[1] == 0 and got[2] > 0, "the Ranger's traps, Finisher in front: going off again, per trap %s (the third's)" % [got])
	_setw(2, "front", null)


## The Tinkerer's Golem, Finisher in front of her whistle: the Golem's own blows counted, every third landing again.
func _golem() -> void:
	var A = pack[0]
	_setw(1, "front", "finisher")
	h.world = A.world - way * 3.0
	h._place()
	h._turn(way)
	h.cw.fin_n = {}
	h.cw.fin_live = {}
	h.auto_whirl = true
	await _run(0.5)
	var rep0: int = h.cw.fin_landed
	var b0 := int(h.cw.fin_n.get("golem1", 0))
	var t := 0.0
	while t < 8.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.mana = h.max_mana
		A.max_life = 100000.0
		A.life = 100000.0
		_hold(A)
	await _run(0.8)
	var blows := int(h.cw.fin_n.get("golem1", 0)) - b0
	var reps: int = h.cw.fin_landed - rep0
	_line(blows >= 3 and reps >= 1 and reps <= blows / 3 + 1, "the Tinkerer's Golem, Finisher in front of it: %d blows of its own, %d landing again (every third)" % [blows, reps])
	_setw(1, "front", null)


## Three uses of move `i`, Finisher in front, `far` tiles from the first skeleton: the drops in its life each time.
func _uses(i: int, far: float) -> Array:
	var A = pack[0]
	var hits: Array = []
	if not is_instance_valid(A):
		return hits
	_setw(i, "front", "finisher")
	h.world = A.world - way * far
	h._place()
	h._turn(way)
	if h.cw != null:
		h.cw.fin_n = {}
		h.cw.fin_live = {}
	for k in 3:
		A.max_life = 100000.0
		A.life = 100000.0
		_hold(A)
		var was: float = A.life
		var drops := 0
		var rep0: int = h.cw.fin_landed
		if i == 0:
			h.auto_attack = true
		else:
			h.auto_whirl = true
		var t := 0.0
		while t < 2.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.mana = h.max_mana
			for c in h.kit.cd.size() if h.kit != null and h.kit.get("cd") != null else 0:
				h.kit.cd[c] = 0.0
			_hold(A)
			if A.life < was - 0.01:
				drops += 1
				was = A.life
		hits.append(h.cw.fin_landed - rep0)
	return hits


## FINISHER ON A MONSTER: a skeleton with the word, three blows on him: the third lands again (each blow he takes counted as it
## comes, his life kept full).
func _monster() -> void:
	var got: Array = []
	for k in 3:
		var drops := 0
		var seen = h.last_blow
		h.hurt_by(10.0, "phys", ["finisher"], {}, pack[0], Vector2.INF, true)
		var t := 0.0
		while t < 0.8:
			if not is_same(seen, h.last_blow) and float(h.last_blow.get("dmg", 0.0)) > 0.0:
				drops += 1
			seen = h.last_blow
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		got.append(drops)
	_line(got == [1, 1, 2], "a monster with Finisher: blows landing on him per blow %s (the third twice)" % [got])


## THE FILMS' FRAMES (`--film=1`), every third frame: the punch row, the kick row, a mix, the kick held down, Finisher's repeat.
func _films() -> void:
	await _row(["tap", "tap", "tap"], "punch")
	await _row(["hold", "hold", "hold"], "kick")
	await _row(["tap", "hold", "tap"], "mix")
	_reset(1.6)
	await _run(0.3)
	_film = "held"
	_held = true
	await _run(6.0, func(): return moves.size() >= 3)
	_held = false
	await _run(4.0, func(): return _played())
	_film = ""
	_setw(0, "front", "finisher")
	await _row(["tap", "tap", "tap"], "finisher")
	h.uniques.worn = ["fourthglobe"]
	await _row(["tap", "tap", "tap"], "triple")
	h.uniques.worn = []
	_setw(0, "front", null)
	# the tree's cards, each read on the TALENTS page
	for id in ["vuppercut", "vflurry", "vleapkick", "vjumpknee", "vquickhands", "vknockdown", "vfirestarter", "vmomentum", "vfullset", "vhangtime"]:
		await _page(id)
	print("BRAWLERCOMBOS FILM frames written")


## The TALENTS page, talent `id` read on its card.
func _page(id: String) -> void:
	h.talents = []
	var inv = M._inv
	if not inv.visible:
		inv.toggle()
	inv._page = "talents"
	inv._tal.sel = id
	inv.queue_redraw()
	await _run(0.35)
	await M._snap("%s/tree_%s.png" % [dir, id])
	inv.toggle()
	await _run(0.2)
