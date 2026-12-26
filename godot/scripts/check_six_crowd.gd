## THE SIX IN THE CROWD (`--only=heroes6 --heroes6=1 --part=crowd --hordes=1 --crowdpace=0 --placesanew=all --cls=<any> --who=assassin,warrior --floors=2,6
## --seeds=1,2,3 [--hand=careless] [--words=none]`; tools/six_crowd.py runs them side by side and makes the table): ONE CROWD of a floor (horde.gd) against one hero, the level
## select's for that floor, with check_heroes6_strength.gd's hand (the middling one, who gets out of the way of half the blows he sees, or the one who never does).
##   THE CROWD: the last of the floor's own, along the way to its boss, the one before it for seed 2, the one before that for seed 3, each brought up to the most
##     the floor has at once (30, 50, 70, 100) and to as many in all as such a crowd has (horde.gd IN_ALL). Its place, its shape and its dice go by the seed: the
##     same for every hero. The floor's own packs lie about it as they lie in the game and wake as they wake there (`--packs=0`: put away); its boss and its named
##     are put away. He begins with all his life and all his flasks.
##   HIS WORDS: Fire on his tap and, from floor 6, Power on his hold, as the horde itself was measured (Fire's own burst strikes whoever stands beside the struck);
##     `--words=none`: his moves alone, as the level select hands him over.
##   A line each, CROWD and JSON. s: from the first of them born to the last down. felled, a_s: how many, and how many a second. low: the least of his life in it.
##     left: what of it he has as the last falls. lost: all they took of him, barrier and life, in whole lives. flasks (drunk under 35%), falls (up again with half his life).
##     inside: how many of them, on the average, stood within 1.9 tiles of him. uses: his tap, his hold, his swipe; bigs, his great moves. best: most felled in a frame.
extends "res://scripts/check_heroes6_strength.gd"

const Horde := preload("res://scripts/horde.gd")
var crowd := {}
var low := 1.0
var gone_life := 0.0
var _had_life := 0.0
var _born := -1.0
var _end_at := -1.0
var _fell_n := 0
var _in_sum := 0.0
var _in_t := 0.0
var _sd := 1


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	hurts = true
	evades = M._arg("hand") != "careless"
	CAP = float(M._arg("secs")) if M._arg("secs") != "" else 240.0
	if M._touch != null:
		M._touch.on = false
		M._touch.set_process(false)
	packs = true
	for f in str(M._arg("floors")).split(",", false):
		for sd in str(M._arg("seeds") if M._arg("seeds") != "" else "1").split(",", false):
			for c in str(M._arg("who") if M._arg("who") != "" else M._arg("cls")).split(",", false):
				_sd = int(sd)
				M.visit_next = 5100 + 37 * _sd + int(f)
				await _job(c, int(f), _sd, "floor %s" % f)
	print("CROWD DONE")


## (check_heroes6_strength.gd _job, `packs`: the hero is made, dressed and on his floor)
func _packs(c: String, f: int, sd: int, _name: String) -> void:
	var mgr = M._monsters
	var H = mgr.horde
	if H == null or H.crowds.is_empty():
		print("CROWD WRONG: floor %d has no crowd" % f)
		return
	crowd = H.crowds[maxi(0, H.crowds.size() - 1 - (sd - 1) % H.crowds.size())]
	for o in H.crowds:
		o["state"] = "wait" if is_same(o, crowd) else "done"
	for r in Horde.FLOORS:
		if f <= int(r["to"]):
			crowd["most"] = int(r["size"][1])
			break
	crowd["size"] = roundi(int(crowd["most"]) * float(Horde.IN_ALL.get(f, Horde.WHOLE)))
	for m in mgr.list.duplicate():
		if M._arg("packs") == "0" or m.boss or mgr.FETCH_AT.has(m.kind):
			mgr.take_off(m)
	H._figure(crowd["kind"])
	# (`--even=1.3`: how hard his blows are, tried: six.gd `even`)
	if M._arg("even") != "":
		for id in Six.moves(c):
			W.data()["skills"][id]["even"] = float(M._arg("even"))
		h.loadout.refresh()
	if M._arg("words") == "none":
		for i in 3:
			for s_ in ["front", "behind"]:
				for j in h.loadout.slots(i, s_).size():
					h.loadout.take(i, s_, j)
	seed(9000 + 100 * f + sd)
	H.dice.seed = 77 * f + sd
	h.world = crowd["at"]
	h._place()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.mana = h.max_mana
	M.loot.potions = M.loot.POTIONS
	falls = 0
	falls_way = 0
	flasks = 0
	bigs = 0
	took = {}
	fell_to = []
	_life_was = h.life
	last_ev = -99.0
	winds = {}
	met = {}
	over = -1.0
	clock = 0.0
	harm = 0.0
	fight = 0.0
	_had = {}
	_bosses = []
	low = 1.0
	gone_life = 0.0
	_had_life = h.life + h.barrier
	_born = -1.0
	_end_at = -1.0
	_fell_n = 0
	_in_sum = 0.0
	_in_t = 0.0
	H.seen["best"] = 0
	H.seen["held"] = 0
	H.seen["blows"] = 0
	H.seen["most"] = 0
	var u: Array = h.uses.duplicate()
	var wall := Time.get_ticks_msec()
	var r: Dictionary = await _play(f, 1.0)
	var s: float = (_end_at if _end_at > 0.0 else clock) - maxf(0.0, _born)
	print("CROWD " + JSON.stringify({"cls": c, "f": f, "seed": sd, "hand": "middling" if evades else "never", "words": "none" if M._arg("words") == "none" else "fire", "at": M.visit_seed, "shape": crowd["shape"], "size": crowd["size"], "most": H.seen["most"], "done": str(crowd["state"]) == "done",
		"s": snappedf(s, 0.1), "felled": _fell_n, "a_s": snappedf(_fell_n / maxf(0.1, s), 0.01), "low": snappedf(low, 0.01), "left": snappedf(_left, 0.01), "lost": snappedf(gone_life, 0.01), "flasks": flasks, "falls": falls,
		"inside": snappedf(_in_sum / maxf(0.1, _in_t), 0.1), "uses": range(3).map(func(i): return h.uses[i] - u[i]), "bigs": bigs, "best": H.seen["best"], "blows": H.seen["blows"], "held": H.seen["held"], "life": roundi(h.max_life), "barrier": roundi(h.max_barrier), "hits": h.blow_log.size(), "dodged": h.blow_log.filter(func(b): return b.get("dodged", false) or b.get("blocked", false)).size(),
		"chains": h.kit.told_chains() if h.kit != null and h.kit.has_method("told_chains") else [], "took": took, "stalls": r["stalls"], "wall": (Time.get_ticks_msec() - wall) / 1000}))


var _left := 1.0


func _done() -> bool:
	return str(crowd["state"]) == "done"


## (nobody there yet, or none till the next surge: he waits where he is)
func _first(_kept: Dictionary) -> Array:
	if _stands() or _done():
		return []
	return [Spot.new("the next", h.world, func(): return _stands())]


func _stands() -> bool:
	return M._monsters.list.any(func(m): return is_instance_valid(m) and not m.dead and m.state != "rise" and (m.rabble or m.state != "sleep" and m.world.distance_to(h.world) < AWAKE))


func _mid(dt: float, t: float) -> bool:
	var out: bool = super(dt, t)
	if _born < 0.0 and int(crowd["alive"]) > 0:
		_born = clock
	var n := int(crowd["fell"])
	if n > _fell_n:
		_fell_n = n
		_end_at = clock
		_left = h.life / maxf(1.0, h.max_life)
	if _born >= 0.0 and h.alive:
		low = minf(low, h.life / maxf(1.0, h.max_life))
		gone_life += maxf(0.0, _had_life - h.life - h.barrier) / maxf(1.0, h.max_life)
		var by := 0
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "rise" and m.world.distance_squared_to(h.world) < 3.61:
				by += 1
		if n > 0:
			_in_sum += by * dt
			_in_t += dt
	elif not h.alive:
		low = 0.0
	_had_life = h.life + h.barrier
	return out
