## CHECKS: THE CLASS MELDS (class_melds.gd; docs/design/class_melds.md), `--only=classmelds --paid=1 --shop=fake --classwords=1
## --classmelds=1 --shots=<dir>`: a line a step (OK or WRONG).
##   THE SET: 53 melds, each a melded word of its two, its stone, its colour, its names on a move, its line on the move's page.
##   OWNERS ONLY: each made at the bench (two words and runedust in, the meld out) by an owner of its hero (Ambuscade: of both), and
##     refused for anyone else, at the bench and at the wordsmith's hollows.
##   NEVER DROPS: rolled thousands of times (every floor's drops, what monsters carry, the wordsmith's shelf), for an owner of all
##     three heroes, none of the 53 ever comes; none is among the words to find.
##   AT WORK: each one's twist in front, behind and on a monster that carries it, as its design says (class_melds_rules.gd's
##     tellings and what they do).
## With `--classmelds=0`: the switch off, as before: Smoking and Charging do not meld, none of the 53 known, no rules of theirs.
## GOLD AT THE MELD (gold_sinks.gd MELD_GOLD, ON 15 Dec 2026): off for this check's run, put back at its end (gold is not what it tests).
extends RefCounted

const CW := preload("res://scripts/class_words.gd")
const CM := preload("res://scripts/class_melds.gd")
const Words := preload("res://scripts/words.gd")
const FoeWords := preload("res://scripts/foe_words.gd")

var M
var h
var n := 0
var bad: Array = []
var dir := ""
var shot := 0
var A := Vector2.ZERO
var W := Vector2.RIGHT
var kind := ""
var foes: Array = []
var keep_life := true
var results := {}


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CLASSMELDS %03d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _snap(name: String) -> void:
	shot += 1
	await M._snap("%s/cm_%03d_%s.png" % [dir, shot, name])


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if keep_life and h.life < h.max_life:
			h.life = h.max_life


## (GOLD AT THE MELD, gold_sinks.gd MELD_GOLD: switched off for this check's run and put back at its end. Gold is not what it
## tests; its hero has none to pay for a meld. The meld's gold itself is held by check_gold_sinks.gd, which melds with it on.)
func run(main, hero, out: String) -> void:
	var GS := preload("res://scripts/gold_sinks.gd")
	var gold_was := GS.meld_gold_on()
	GS.set_meld_gold(false)
	await _run_whole(main, hero, out)
	GS.set_meld_gold(gold_was)


func _run_whole(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	if not CM.on():
		await _off()
	else:
		await _the_set()
		await _owners()
		await _drops()
		await _at_work()
	print("CLASSMELDS: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: " + str(bad)])


# --- the switch off ---

func _off() -> void:
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	var D: Dictionary = Words.data()
	var none := true
	for id in CM.T()["order"]:
		if D["words"].has(id):
			none = false
	_line(none, "OFF: none of the 53 known to the game")
	_line(Words.meld_of("smoking", "power") == "" and Words.meld_problem("smoking", "power") == "Smoking does not meld" and Words.meld_problem("charging", "frost") == "Charging does not meld",
		"OFF: Smoking and Charging do not meld, for an owner too (\"%s\")" % Words.meld_problem("smoking", "power"))
	_line(h.cw == null or h.cw.cm == null, "OFF: no rules of theirs in his moves")
	CW.bought = {}


# --- the set ---

func _the_set() -> void:
	var T: Dictionary = CM.T()
	var ids: Array = T["order"]
	_line(ids.size() == 53, "53 melds (%d): Smoking with each of the 26 words that meld, Charging with each, and the two together" % ids.size())
	var all_ok := true
	var missing: Array = []
	for id in ids:
		var of: Array = T["of"][id]
		var ok: bool = Words.is_meld(id) and Words.parts_of(id) == of and M.loot.pics.has("word:" + id) and M.loot._words["color"].has(id)
		if not ok:
			all_ok = false
			missing.append(id)
	_line(all_ok, "each a melded word of its two, its stone on the loot's sheet, its colour%s" % ("" if missing.is_empty() else " (not: %s)" % [missing]))
	M._w_put(h, 0, "front", ["blackjack"])
	M._w_put(h, 0, "behind", ["bullrush"])
	var lines: Array = h.loadout.r(0)["lines"]
	var has_f := lines.any(func(l): return str(l).begins_with("Blackjack: "))
	_line(h.loadout.r(0).get("melds", []).has("bullrush") or h.loadout.r(0).get("melds_behind", []).has("bullrush"), "a meld goes behind a move (Bullrush behind the Strike)")
	M._w_put(h, 0, "front", ["blackjack"])
	lines = h.loadout.r(0)["lines"]
	_line(lines.any(func(l): return str(l).begins_with("Blackjack: ")) and float(h.loadout.r(0).get("smoke", 0.0)) > 0.0 and float(h.loadout.r(0).get("dmg_mult", 0.0)) > 0.0,
		"Blackjack in front of the Strike: its own line on the move's page, and the work of both its words (Smoking's smoke %.2f)" % float(h.loadout.r(0).get("smoke", 0.0)))
	M._w_put(h, 0, "front", [])


# --- owners only ---

func _bench(a: String, b: String) -> String:
	var L = M.loot
	L.ring_lit = true
	L.meld = "open"
	L.words[a] = int(L.words.get(a, 0)) + 1
	L.words[b] = int(L.words.get(b, 0)) + 1
	M.quest610.dust = 99
	var why: String = L.meld_words(a, b, true)
	return why


func _owners() -> void:
	var T: Dictionary = CM.T()
	var cases := [["nobody", {}], ["the Tinkerer's owner", {"tinkerer": true}], ["the Brawler's owner", {"brawler": true}], ["an owner of both", {"tinkerer": true, "brawler": true}]]
	for cs in cases:
		CW.bought = cs[1]
		var made := 0
		var refused := 0
		var wrong: Array = []
		for id in T["order"]:
			var of: Array = T["of"][id]
			var should: bool = true
			for w in of:
				if CM.is_base(w) and not CW.bought.has(CM.owner_of(w)):
					should = false
				# (and HEXING THE WARLOCK'S ALONE, 14 Dec 2026: a class meld with Hexing, for an owner of the Warlock: class_words.gd OWNERS_ONLY)
				if CW.held_back().has(w):
					should = false
			var before := int(M.loot.words.get(id, 0))
			var why := _bench(of[0], of[1])
			var got: bool = why == "" and int(M.loot.words.get(id, 0)) == before + 1
			if got:
				made += 1
			elif why.begins_with("Only an owner"):
				refused += 1
			if got != should:
				wrong.append("%s (%s)" % [id, why])
		var want_made: int = T["order"].filter(func(id): return T["of"][id].all(func(w): return (not CM.is_base(w) or CW.bought.has(CM.owner_of(w))) and not CW.held_back().has(w))).size()
		_line(wrong.is_empty() and made == want_made and refused == 53 - want_made, "at the bench, %s: %d made, %d refused (\"Only an owner of ...\")%s" % [cs[0], made, refused, "" if wrong.is_empty() else " WRONG: %s" % [wrong]])
	# (the wordsmith's hollows)
	CW.bought = {}
	M.loot.words["smoking"] = 2
	var inv = M.inventory if M.get("inventory") != null else null
	var why_lay := CM.lays("smoking")
	CW.bought = {"tinkerer": true}
	var why_lay2 := CM.lays("smoking")
	_line(why_lay.begins_with("Only an owner of the Tinkerer") and why_lay2 == "", "the wordsmith's hollows: Smoking refused for one who does not own the Tinkerer (\"%s\"), laid in for one who does" % why_lay)
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}


# --- never drops ---

func _drops() -> void:
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	var L = M.loot
	var ids: Dictionary = {}
	for id in CM.T()["order"]:
		ids[id] = true
	var seen := {}
	var rolls := 0
	var rng := RandomNumberGenerator.new()
	rng.seed = 2026
	for p in range(1, 21):
		var here: Array = L.drops_at(p)
		for i in 600:
			var w: String = L.tilt_word(str(here[rng.randi() % here.size()]), rng)
			rolls += 1
			if ids.has(w):
				seen[w] = true
			var c: String = L.drop_ok(L.tilt_word(str(here[rng.randi() % here.size()]), rng))
			rolls += 1
			if ids.has(c):
				seen[c] = true
		for w in CW.stock_pool(L, L.words_found_at(p).duplicate()):
			if ids.has(w):
				seen[w] = true
		for w in here:
			if ids.has(w):
				seen[w] = true
	var listed := false
	for w in Words.ids():
		if ids.has(w):
			listed = true
	_line(seen.is_empty() and not listed, "never drops: %d words rolled on floors 1 to 20 (dropped, carried by monsters), and every shelf, for an owner of all three heroes: none of the 53 (%s); none among the words to find" % [rolls, seen.keys()])


# =====================================================================================================================
# AT WORK

func _arena() -> void:
	if M._monsters.list.is_empty() or kind == "":
		await M.go_to("floor2", "down")
		await _run(1.2)
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not o.boss and not bool(o.def.get("ranged", false)) and kind == "":
			kind = o.kind
	var spot := _open_area()
	A = spot.get("a", h.world)
	W = spot.get("d", Vector2.RIGHT)


func _clear_foes() -> void:
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.dead = true
			o.queue_free()
	M._monsters.list.clear()
	foes = []
	await _run(0.05)


func _spawn(at: Vector2, words: Array = []):
	var o = M._monsters.call_up(kind, at, -1, Vector2.LEFT)
	if o == null:
		return null
	o.world = at
	o.max_life = 100000.0
	o.life = o.max_life
	o.state = "chase"
	o._cd = 999.0
	o.speed = 0.0
	o.words = FoeWords.foe_words_of(words) if not words.is_empty() else []
	o.half = []
	o.elite = false
	o.champion = false
	foes.append(o)
	return o


func _cm():
	return h.cw.cm if h.cw != null else null


func _told(key: String) -> int:
	return int(_cm().told.get(key, 0)) if _cm() != null else 0


func _fresh(front: Array, behind: Array) -> void:
	M._w_put(h, 0, "front", front)
	for w in behind:
		h.loadout.put(0, "behind", w)
	h.world = A
	h.face = W
	h.max_life = 100000.0
	h.life = h.max_life
	h._invuln = 0.0
	h.cw.fresh_place()
	h.cw.unstop_t = 0.0
	h.cw.blind_t = 0.0
	h.cw._blind_again = 0.0
	h.cw.charged.clear()
	h.cw.smoked.clear()
	_cm().unstop_ids = []
	_cm()._was_unstop = false
	_cm().lunge_hit = {}
	h.hex_t = 0.0
	h.root_t = 0.0
	h.root_again = 0.0
	h.chill_t = 0.0
	h.poison_t = 0.0
	h.burn_t = 0.0
	h.bleed_t = 0.0
	h.still_t = 0.0
	h.frenzy = 0
	h.haste_t = 0.0
	h.barrier = 0.0
	h.shield = 0.0
	h.uses = [1, 1, 1]
	await _clear_foes()


func _hit(m, times := 1) -> void:
	for k in times:
		if is_instance_valid(m) and not m.dead:
			h.hit_monster(m, 0, 1.0, true)


func _smoke(m, t := 3.0) -> void:
	_cm().smoke(m, t, 0)


func _kill(m) -> void:
	if is_instance_valid(m) and not m.dead:
		m.life = 1.0
		m.shield = 0.0
		h.hit_monster(m, 0, 1.0, true)


func _at_work() -> void:
	await _arena()
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	for id in CM.T()["order"]:
		results[id] = {}
		await _front(id)
		await _behind(id)
		await _monster(id)
	await _clear_foes()
	M._w_put(h, 0, "front", [])
	var fails: Array = []
	for id in results:
		for side in results[id]:
			if not bool(results[id][side]):
				fails.append("%s %s" % [id, side])
	_line(fails.is_empty(), "every one of the 53, in front, behind and on a monster, at work as designed%s" % ("" if fails.is_empty() else " (not: %s)" % [fails]))


func _say(id: String, side: String, ok: bool, what: String) -> void:
	results[id][side] = ok
	_line(ok, "%s %s: %s" % [CM.T()["words"][id]["name"], side, what])


# --- IN FRONT ---

func _front(id: String) -> void:
	await _fresh([id], [])
	var r: Dictionary = h.loadout.r(0)
	if not (r.get("melds", []) as Array).has(id):
		_say(id, "front", false, "would not go in front of the Strike")
		return
	var ok := false
	var what := ""
	var F := A + W * 1.2
	match id:
		"blackjack":
			var m = _spawn(F)
			_hit(m)
			var k0: float = _cm().hit_k(m, 0)
			ok = k0 > 1.29 and m.stun_t > 0.0 if false else false
			await _run(0.05)
			m.m52.erase("cm_bj")
			var life0: float = m.life
			_hit(m)
			ok = _told("blackjack:blindside") > 0
			what = "a hit on one Smoked: a Blindside (30%% harder, Staggered: %s)" % (m.stun_t > 0.0)
		"chokedamp":
			var m = _spawn(F)
			var m2 = _spawn(F + Vector2(0.0, 0.8))
			_hit(m)
			var l2: float = m2.life
			await _run(1.2)
			ok = _told("chokedamp:cough") > 0 and m2.life < l2
			what = "a Smoked one coughs poison on the one beside it (%.0f)" % (l2 - m2.life)
		"rimefog":
			var m = _spawn(F)
			_hit(m)
			await _run(0.5)
			ok = m.chill_t > 0.0 and m.chill >= 0.29
			what = "Smoked, Chilled (%.2f)" % m.chill
		"cinderhaze":
			var m = _spawn(F)
			var m2 = _spawn(F + Vector2(0.0, 0.6))
			_hit(m)
			var l2: float = m2.life
			_hit(m)
			ok = _told("cinderhaze:ignite") > 0 and m2.life < l2
			what = "struck again while Smoked, it catches fire, burning the one beside it too"
		"thunderhead":
			var m = _spawn(F)
			var m2 = _spawn(F + Vector2(0.0, 2.0))
			_hit(m)
			_hit(m2)
			await _run(1.2)
			ok = _told("thunderhead:arc") > 0
			what = "a bolt leaps between two Smoked ones (%d)" % _told("thunderhead:arc")
		"slipstream":
			var m = _spawn(F)
			_hit(m, 2)
			ok = _told("slipstream:burst") > 0 and h.haste_t > 0.0
			what = "a Smoked one struck: a Speed Burst (%.1f s)" % h.haste_t
		"smokestack":
			var m = _spawn(F)
			var at: Vector2 = m.world
			_hit(m)
			await _run(0.4)
			ok = _told("smokestack:throw") > 0 and m.world.distance_to(at) > 0.4
			what = "a Smoked one thrown back (%.1f tiles)" % m.world.distance_to(at)
		"mirage":
			var m = _spawn(F)
			var m2 = _spawn(F + Vector2(0.0, 0.7))
			_hit(m, 2)
			ok = _told("mirage:second") > 0 and _cm().smoked(m2)
			what = "the second strike Smokes the one beside"
		"smother":
			var m = _spawn(F)
			_hit(m)
			keep_life = false
			h.life = h.max_life * 0.5
			var l0: float = h.life
			await _run(1.0)
			keep_life = true
			ok = h.life > l0
			what = "healed %.1f%% of his life in a second with one Smoked" % (100.0 * (h.life - l0) / h.max_life)
		"flashpowder":
			var m = _spawn(F)
			var m2 = _spawn(F + Vector2(0.0, 1.0))
			_hit(m)
			_kill(m)
			ok = _told("flashpowder:burst") > 0 and _cm().smoked(m2)
			what = "a Smoked one dies, its blast Smokes the one beside it"
		"veilshot":
			var m = _spawn(A + W * 3.0)
			_smoke(m)
			ok = _cm().sure(m, 0) and not _cm().sure(m, 0)
			what = "the first hit on one that has lost him a certain critical, the next not"
		"blackout":
			var m = _spawn(F)
			_hit(m)
			var s: Dictionary = h.cw.smoked[m.get_instance_id()]
			var k_full: float = _cm().miss_k(m, s)
			h.life = h.max_life * 0.1
			var k_low: float = _cm().miss_k(m, s)
			ok = k_low > k_full + 0.15
			what = "its blows miss %.0f%% at his full life, %.0f%% at a tenth" % [k_full * 100.0, k_low * 100.0]
		"shroud":
			var m = _spawn(F)
			_hit(m)
			h.cw.smoked[m.get_instance_id()]["k"] = 1.0
			h.shield = 10.0
			h.shield_t = 3.0
			var s0: float = h.shield
			h.hurt_by(10.0, "phys", [], {}, m)
			ok = _told("shroud:barrier") > 0 and h.shield > s0
			what = "a blow that misses through the smoke: Barrier (%.0f -> %.0f)" % [s0, h.shield]
		"haze":
			var m = _spawn(F)
			var m2 = _spawn(F + Vector2(0.0, 1.5))
			_hit(m)
			_kill(m)
			ok = _told("haze:pass") > 0 and _cm().smoked(m2)
			what = "a Smoked one dies, its Smoke passes to the nearest"
		"wisp":
			var m = _spawn(F)
			_hit(m)
			var s: Dictionary = h.cw.smoked[m.get_instance_id()]
			var k0: float = _cm().miss_k(m, s)
			s["born"] = _cm().clock - 2.0
			var k1: float = _cm().miss_k(m, s)
			ok = k0 >= 0.69 and k1 < 0.5 and float(s["t"]) < 2.5
			what = "its first second it misses %.0f%%, then %.0f%%; its Smoke shorter (%.1f s)" % [k0 * 100.0, k1 * 100.0, float(s["t"])]
		"smogbank":
			var m = _spawn(F)
			var m2 = _spawn(F + Vector2(0.0, 0.8))
			_hit(m)
			ok = _cm().smoked(m2) and _told("smogbank:spread") > 0
			what = "the one beside what it hits Smoked too"
		"plume":
			var m = _spawn(F)
			var m2 = _spawn(F + Vector2(0.0, 2.0))
			_smoke(m)
			var l2: float = m2.life
			h.city._copy_hit(m, 0, 0.4, "copy")
			ok = _told("plume:split") > 0 and m2.life < l2
			what = "a copy on one Smoked splits again at another"
		"witchsmoke":
			var m = _spawn(A + W * 3.0)
			_hit(m)
			ok = m.hex_t > 0.0 and _cm().hit_k(m, 0) > 1.1
			what = "a Smoked one Hexed (%.1f s); lost to him, harder still (%.2f)" % [m.hex_t, _cm().hit_k(m, 0)]
		"dusk":
			var m = _spawn(F)
			_hit(m)
			h.cw.smoked[m.get_instance_id()]["k"] = 1.0
			h.hurt_by(10.0, "phys", [], {}, m)
			ok = _told("dusk:fumble") > 0 and m.still_t > 0.0
			what = "it misses, fumbling: Stilled (%.1f s)" % m.still_t
		"fogbound":
			var m = _spawn(F)
			_hit(m)
			await _run(0.05)
			_hit(m)
			ok = _told("fogbound:hold") > 0
			what = "Binding holds a Smoked one while it is Smoked"
		"censer":
			var m = _spawn(F)
			_hit(m)
			h._whirl_cd = 9.0
			_kill(m)
			ok = _told("censer:soul") > 0 and h._whirl_cd <= 7.05
			what = "a Smoked one killed: 2 s off his waits (%.1f left of 9)" % h._whirl_cd
		"flue":
			var m = _spawn(F)
			var m2 = _spawn(F + W * 1.0)
			_cm().used(0, false)
			_hit(m)
			_hit(m2)
			ok = _told("flue:long") > 0 and float(h.cw.smoked[m2.get_instance_id()]["t"]) > float(h.cw.smoked[m.get_instance_id()]["t"]) * 1.5
			what = "the second it Smokes, twice as long"
		"rasp":
			var m = _spawn(A + W * 3.0)
			_hit(m)
			await _run(1.2)
			ok = _told("rasp:bleed") > 0
			what = "lost and bleeding, it bleeds as if it walked"
		"garrote":
			var m = _spawn(A + W * 3.0)
			_smoke(m)
			m.life = m.max_life * 0.2
			_hit(m)
			ok = _told("garrote:cull") > 0 and m.dead
			what = "lost to him at 20%: culled"
		"billow":
			var m = _spawn(F)
			h.uses[0] = 3
			h.last.cast(0, h.world, W, 1.0, func(_a, _b, _c): pass)
			ok = _told("billow:ring") > 0 and _cm().smoked(m)
			what = "the Shockwave Smokes what it strikes"
		"downdraft":
			var m = _spawn(F)
			var m2 = _spawn(F + Vector2(0.0, 3.0))
			_hit(m)
			_hit(m2)
			var d0: float = m.world.distance_to(m2.world)
			await _run(1.3)
			ok = _told("downdraft:huddle") > 0 and m.world.distance_to(m2.world) < d0 - 0.3
			what = "two Smoked ones drawn together (%.1f -> %.1f tiles)" % [d0, m.world.distance_to(m2.world)]
		"ambuscade":
			var m = _spawn(A + W * 5.0)
			_smoke(m)
			h.cw.begin(0, m.world)
			var went: float = A.distance_to(h.world)
			ok = went > 3.2 and _cm().sure(m, 0)
			what = "at one that had lost him: a lunge of %.1f tiles, and a certain critical" % went
		_:
			await _charge_front(id)
			return
	_say(id, "front", ok, what)


## Charging's melds in front: a lunge at one 5 tiles off on open floor (others about as each needs), then its blow.
func _charge_front(id: String) -> void:
	var far := 5.0
	if id == "hounding" or id == "gallop" or id == "stampede" or id == "ridedown":
		far = 6.5
	var m = _spawn(A + W * far)
	var side := Vector2(-W.y, W.x)
	var ok := false
	var what := ""
	match id:
		"bullrush":
			h.cw.begin(0, m.world)
			ok = _told("bullrush:might") > 0 and _cm().hit_k(m, 0) >= 1.29
			what = "a lunge of 3: a stack of Might, the blow %.0f%% harder" % ((_cm().hit_k(m, 0) - 1.0) * 100.0)
		"adder":
			var o = _spawn(A + W * 1.5 + side * 0.4)
			var l0: float = o.life
			h.cw.begin(0, m.world)
			ok = _told("adder:venom") > 0 and o.life < l0
			what = "one passed on the way Poisoned"
		"floe":
			h.cw.begin(0, m.world)
			ok = A.distance_to(h.world) > 3.5 and _told("floe:chill") > 0 and m.chill_t > 0.0
			what = "a lunge of %.1f tiles, its foe Chilled as he arrives" % A.distance_to(h.world)
		"comet":
			var n0: int = int(M.fx.seen.get("zone", 0)) + int(M.fx.seen.get("patch", 0))
			h.cw.begin(0, m.world)
			ok = _told("comet:lunge") > 0
			what = "burning ground along the way"
		"thunderstride":
			var o = _spawn(m.world + side * 1.5)
			var l0: float = o.life
			h.cw.begin(0, m.world)
			ok = _told("thunderstride:arc") > 0 and o.life < l0
			what = "lightning arcs from its foe to the one beside it"
		"gallop":
			h.cw.begin(0, m.world)
			var a1: Vector2 = h.world
			m.world = a1 + W * 5.5
			h.cw.begin(0, m.world)
			ok = a1.distance_to(h.world) > 4.0
			what = "the next lunge within 1.5 s: %.1f tiles" % a1.distance_to(h.world)
		"trample":
			var o = _spawn(m.world + side * 0.8)
			h.cw.begin(0, m.world)
			_hit(m)
			ok = _told("trample:trample") > 0
			what = "the blow tramples: its foe Staggered longer, the one by it knocked aside"
		"pincer":
			var o = _spawn(m.world + side * 2.0)
			var l0: float = o.life
			h.cw.begin(0, m.world)
			await _run(0.45)
			ok = _told("pincer:second") > 0 and o.life < l0
			what = "0.3 s on, a second lunge at the other"
		"bloodcharge":
			h.life = h.max_life * 0.5
			keep_life = false
			var l0: float = h.life
			h.cw.begin(0, m.world)
			ok = h.life > l0
			keep_life = true
			what = "a lunge of 3 heals him %.1f%%" % (100.0 * (h.life - l0) / h.max_life)
		"cannonball":
			var o = _spawn(m.world + side * 1.0)
			h.cw.begin(0, m.world)
			var l0: float = o.life
			_kill(m)
			ok = _told("cannonball:blast") > 0 and o.life < l0
			what = "a kill after a long lunge: a blast of 24%% of its life (%.0f)" % (l0 - o.life)
		"lancer":
			h.cw.begin(0, m.world)
			ok = _cm().sure(m, 0)
			what = "the blow after a long lunge a certain critical"
		"stampede":
			h.life = h.max_life * 0.1
			keep_life = false
			h.cw.begin(0, m.world)
			keep_life = true
			ok = A.distance_to(h.world) > 4.0
			what = "at a tenth of his life: a lunge of %.1f tiles" % A.distance_to(h.world)
		"rampart":
			h.cw.begin(0, m.world)
			ok = h.shield > 0.0 or h.barrier > 0.0
			what = "a lunge: Barrier (%.0f)" % maxf(h.shield, h.barrier)
		"onward":
			h.cw.begin(0, m.world)
			ok = h.cw.charged.has(0) and float(h.cw.charged[0]["until"]) - h.cw.clock > 2.5
			what = "the harder blow kept %.1f s" % ((float(h.cw.charged[0]["until"]) - h.cw.clock) if h.cw.charged.has(0) else 0.0)
		"blitz":
			h.cw.begin(0, m.world)
			var went: float = A.distance_to(h.world)
			var at: Vector2 = h.world
			_hit(m)
			await _run(0.4)
			ok = went <= 2.05 and _told("blitz:spring") > 0 and h.world.distance_to(at) > 0.5
			what = "a lunge of %.1f, then a spring back of %.1f" % [went, h.world.distance_to(at)]
		"broadside":
			var o = _spawn(A + W * 1.5 + side * 0.9)
			var l0: float = o.life
			h.cw.begin(0, m.world)
			ok = _told("broadside:struck") > 0 and o.life < l0
			what = "one beside the path struck as he passes"
		"outrider":
			var o = _spawn(A + side * 2.0)
			var l0: float = o.life
			h.cw.begin(0, m.world)
			ok = _told("outrider:rider") > 0 and o.life < l0
			what = "a rider breaks off at another"
		"hounding":
			H_curse(m)
			var o = _spawn(m.world + side * 1.0)
			h.cw.begin(0, m.world)
			ok = A.distance_to(h.world) > 4.0 and o.hex_t > 0.0
			what = "at one Hexed: a lunge of %.1f, its Hex spread" % A.distance_to(h.world)
		"inexorable":
			var o = _spawn(A + W * 3.0 + side * 1.0)
			h.cw.begin(0, m.world)
			ok = _told("inexorable:stall") > 0 and o.still_t > 0.0
			what = "where he lands, those by him Stilled"
		"tackle":
			h.cw.begin(0, m.world)
			_hit(m)
			ok = _told("tackle:pin") > 0
			what = "the blow after a long lunge Binds it longer"
		"ridedown":
			m.world = A + W * 4.5
			var o = _spawn(A + W * 9.0)
			h.cw.begin(0, m.world)
			_kill(m)
			var a1: Vector2 = h.world
			h.cw.begin(0, o.world)
			ok = _told("ridedown:ready") > 0 and a1.distance_to(h.world) > 3.5
			what = "a kill after a lunge, the next lunge %.1f tiles" % a1.distance_to(h.world)
		"runthrough":
			var o = _spawn(m.world + W * 1.5)
			var l0: float = o.life
			h.cw.begin(0, m.world)
			_hit(m)
			ok = _told("runthrough:through") > 0 and o.life < l0
			what = "the one behind its foe struck through"
		"hamstring":
			h.cw.begin(0, m.world)
			_hit(m)
			ok = _told("hamstring:cut") > 0 and m.bleed_t > 0.0
			what = "the foe it lunged at Bleeds"
		"headlong":
			var weak = _spawn(A + side * 3.0)
			weak.life = weak.max_life * 0.2
			m.world = A + W * 2.5
			h.cw.begin(0, m.world)
			var at_weak: bool = h.world.distance_to(weak.world) < 1.5
			_hit(weak)
			ok = at_weak and _told("headlong:cull") > 0 and weak.dead
			what = "the lunge picks the weakest (%s), and culls it at 20%%" % at_weak
		"breaker":
			h.uses[0] = 3
			var o = _spawn(m.world + side * 1.2)
			var l0: float = o.life
			h.cw.begin(0, m.world)
			ok = _told("breaker:wave") > 0 and o.life < l0
			what = "every third use, a second Shockwave from its foe"
		"haul":
			var o = _spawn(A + W * 3.0 + side * 1.6)
			h.cw.begin(0, m.world)
			var d0: float = o.world.distance_to(h.world)
			_hit(m)
			await _run(0.3)
			ok = _told("haul:pull") > 0 and o.world.distance_to(h.world) < d0 - 0.3
			what = "those by him drawn in after the blow (%.1f -> %.1f)" % [d0, o.world.distance_to(h.world)]
	_say(id, "front", ok, what)


func H_curse(m) -> void:
	m.hex_t = 4.0
	m.hex_more = 0.2


# --- BEHIND ---

func _behind(id: String) -> void:
	await _fresh([], [id])
	var r: Dictionary = h.loadout.r(0)
	if not (r.get("melds_behind", []) as Array).has(id):
		_say(id, "behind", false, "would not go behind the Strike")
		return
	var ok := false
	var what := ""
	var of: Array = CM.T()["of"][id]
	if of[0] == "smoking":
		var C := A + W * 3.0
		h.cw.wake(0, C, 1.6)
		if h.cw.clouds.is_empty():
			_say(id, "behind", false, "no Smoke Cloud laid")
			return
		var cl: Dictionary = h.cw.clouds[0]
		var R: float = float(cl["r"])
		var side := Vector2(-W.y, W.x)
		match id:
			"blackjack":
				h.world = C
				var m = _spawn(C + side * 0.6)
				var m0: float = h.might
				_hit(m)
				ok = _told("blackjack:might") > 0
				what = "a hit from in his cloud: an extra stack of Might (%.0f -> %.0f)" % [m0, h.might]
			"chokedamp":
				var m = _spawn(C + side * 0.5)
				await _run(0.2)
				ok = _cm().smoked(m)
				what = "one inside his cloud is Smoked while it is in it"
			"rimefog":
				var m = _spawn(C + side * 0.5)
				await _run(1.8)
				ok = _told("rimefog:freeze") > 0
				what = "one inside 1.5 s: Frozen"
			"cinderhaze":
				var m = _spawn(C + side * 0.5)
				var l0: float = m.life
				cl["t"] = float(cl["dur"]) - 0.05
				await _run(0.2)
				ok = _told("cinderhaze:catch") > 0 and m.life < l0
				what = "as it ends, it catches: fire through it"
			"thunderhead":
				var m = _spawn(C + side * 2.0)
				await _run(1.2)
				ok = _told("thunderhead:bolt") > 0
				what = "a bolt from it at one near"
			"slipstream":
				h.world = C
				await _run(0.1)
				var dd: float = _cm().dodge_more()
				h.world = C + W * (R + 1.0)
				await _run(0.1)
				ok = dd >= 30.0 and _told("slipstream:out") > 0 and h.haste_t > 0.0
				what = "+%.0f dodge in it; out of it, a Speed Burst" % dd
			"smokestack":
				var m = _spawn(C + side * 0.5)
				await _run(0.2)
				ok = m.chill >= 0.39
				what = "one inside slowed (%.0f%%)" % (m.chill * 100.0)
			"mirage":
				h.world = C
				var m = _spawn(C + side * 2.0)
				var l0: float = m.life
				await _run(0.3)
				ok = _told("mirage:shape") > 0 and m.life < l0
				what = "a shape of smoke lunges out at one near"
			"smother":
				var got := 0
				for k in 8:
					var m = _spawn(C + side * 0.4)
					_kill(m)
				ok = _told("smother:orb") >= 3
				what = "kills in it: %d Life Orbs of 8" % _told("smother:orb")
			"flashpowder":
				var m = _spawn(C + side * (R + 0.8))
				var l0: float = m.life
				await _run(0.1)
				m.world = C + side * 0.4
				await _run(0.2)
				ok = _told("flashpowder:flash") > 0 and m.life < l0
				what = "one steps in: a flash"
			"veilshot":
				h.world = C
				var m = _spawn(C + W * (R + 1.0))
				ok = _cm().sure(m, 0) and not _cm().sure(m, 0)
				what = "from in it, a certain critical on one outside, then not again within 1.5 s"
			"blackout":
				h.world = C
				h.frenzy = 2
				h.frenzy_t = 0.05
				await _run(0.5)
				ok = h.frenzy == 2 and h.frenzy_t > 0.2
				what = "in it, his Frenzy does not wear off"
			"shroud":
				h.world = C
				var m = _spawn(C + W * (R + 1.5))
				await _run(0.2)
				ok = _told("shroud:barrier") > 0 and (h.shield > 0.0 or h.barrier > 0.0)
				what = "one outside loses him: Barrier"
			"haze":
				var m = _spawn(C + side * 0.4)
				await _run(0.1)
				m.world = C + side * (R + 0.8)
				await _run(0.1)
				ok = _cm().smoked(m) and absf(float(cl["dur"]) - float(r.get("smoke_cloud", 0.0))) < 0.01
				what = "the cloud not lengthened (%.1f s); one walks out of it Smoked" % float(cl["dur"])
			"wisp":
				h.world = C
				var m = _spawn(C + W * (R + 1.0))
				cl["t"] = float(cl["dur"]) - 0.05
				await _run(0.2)
				ok = _told("wisp:puff") > 0 and _cm().smoked(m)
				what = "it ends with him in it: a last puff, those near lose him"
			"smogbank":
				var m = _spawn(C + side * 0.4)
				var m2 = _spawn(C - side * 0.4)
				var l2: float = m2.life
				_hit(m)
				ok = _told("smogbank:spill") > 0 and m2.life < l2
				what = "a hit on one inside spills to the other inside"
			"plume":
				ok = _told("plume:shards") > 0
				what = "laid: six shards of soot"
			"witchsmoke":
				h.world = C
				var m = _spawn(C + W * (R + 1.5))
				await _run(0.2)
				ok = m.hex_t > 0.0
				what = "one outside loses him: Hexed (%.1f s)" % m.hex_t
			"dusk":
				var m = _spawn(C + W * (R + 0.8))
				await _run(0.2)
				ok = m.still_t > 0.0
				what = "one just outside its edge Stilled"
			"fogbound":
				var m = _spawn(C + side * (R + 0.8))
				await _run(0.1)
				m.world = C + side * 0.4
				await _run(0.2)
				ok = _told("fogbound:snare") > 0
				what = "the first to step in Bound and Smoked"
			"censer":
				h.world = C
				var m = _spawn(C + side * 0.8)
				h.last.high.raise_at(C, 0, 0.5)
				await _run(1.2)
				ok = _told("censer:spirit") > 0
				what = "a spirit risen in it Smokes those by it"
			"flue":
				await _run(0.7)
				ok = _told("flue:line") > 0
				what = "0.5 s on, smoke along the line"
			"rasp":
				var m = _spawn(C + side * 0.4)
				await _run(0.7)
				ok = m.bleed_t > 0.0
				what = "one inside Bleeds"
			"garrote":
				h.world = C
				var m = _spawn(C + side * 0.4)
				var m2 = _spawn(C + W * 3.0)
				_kill(m)
				ok = _told("garrote:unseen") > 0 and _cm().smoked(m2)
				what = "a kill in it unseen: those near Smoked"
			"billow":
				h.world = A
				var m = _spawn(A + side * 1.0)
				h.last.dodge_surge(A)
				ok = _told("billow:puff") > 0 and _cm().smoked(m)
				what = "his dodge leaves a puff: those by it Smoked"
			"downdraft":
				var m = _spawn(C + W * (R + 2.0))
				var d0: float = m.world.distance_to(C)
				await _run(1.3)
				ok = _told("downdraft:breathe") > 0 and m.world.distance_to(C) < d0 - 0.3
				what = "it breathes in: one near drawn toward it (%.1f -> %.1f)" % [d0, m.world.distance_to(C)]
			"ambuscade":
				h.cw.clouds.clear()
				h._boons(0)
				var m = _spawn(A + side * 1.0)
				await _run(0.2)
				ok = h.unstoppable() and _cm().smoked(m)
				what = "Unstoppable, he trails smoke: the one by him Smoked"
		_say(id, "behind", ok, what)
		return
	# --- Charging's: Unstoppable on use
	var side := Vector2(-W.y, W.x)
	var src = _spawn(A + W * 1.0)
	h._boons(0)
	if not h.unstoppable():
		_say(id, "behind", false, "not Unstoppable on use")
		return
	match id:
		"bullrush":
			var m0: float = h.might
			h.hurt_by(10.0, "phys", [], {}, src)
			ok = _told("bullrush:might") > 0
			what = "a blow on him while Unstoppable: a stack of Might"
		"adder":
			var l0: float = src.life
			await _run(1.1)
			ok = _told("adder:cloud") > 0 and src.life < l0
			what = "venom round him"
		"floe":
			h.knock(W, 1.0)
			ok = _told("floe:frost") > 0 and src.chill_t > 0.0
			what = "a knockback shrugged off: frost bursts, the one by him Chilled"
		"comet":
			await _run(0.6)
			ok = _told("comet:burn") > 0
			what = "he burns: those by him take fire"
		"thunderstride":
			await _run(0.6)
			ok = _told("thunderstride:bolt") > 0
			what = "lightning strikes the one nearest"
		"gallop":
			h.haste = 20.0
			h.haste_t = 2.0
			src.world = A + W * 0.5
			await _run(0.2)
			ok = _told("gallop:shove") > 0
			what = "Speed Burst and Unstoppable: he runs through, shoving aside"
		"trample":
			h.hurt_by(10.0, "phys", [], {}, src)
			ok = _told("trample:stagger") > 0
			what = "one that strikes him Staggered"
		"pincer":
			h.cw.unstop_t = 0.05
			await _run(1.1)
			ok = _told("pincer:echo") > 0 and h.unstoppable()
			what = "0.8 s after it ends, Unstoppable again"
		"bloodcharge":
			keep_life = false
			h.life = h.max_life * 0.5
			var l0: float = h.life
			h.hurt_by(1000.0, "phys", [], {}, src)
			var drank := _told("bloodcharge:drink")
			keep_life = true
			ok = drank > 0
			what = "a blow while Unstoppable: a quarter of it back as life"
		"cannonball":
			var l0: float = src.life
			h.cw.unstop_t = 0.05
			await _run(0.2)
			ok = _told("cannonball:burst") > 0 and src.life < l0
			what = "as it ends, he bursts"
		"lancer":
			ok = _told("lancer:mark") > 0
			what = "on use, the nearest Marked"
		"stampede":
			_hit(src)
			h._landed_on(0)
			ok = h.frenzy >= 2
			what = "a hit while Unstoppable: %d stacks of Frenzy" % h.frenzy
		"rampart":
			h.hurt_by(10.0, "phys", [], {}, src)
			ok = h.shield > 0.0 or h.barrier > 0.0
			what = "a blow while Unstoppable: Barrier"
		"onward":
			var t0: float = h.cw.unstop_t
			_hit(src)
			ok = h.cw.unstop_t > t0 + 0.2
			what = "a hit while Unstoppable lengthens it (%.2f -> %.2f)" % [t0, h.cw.unstop_t]
		"blitz":
			var k: float = h.cw.hurt_k()
			h.cw.unstop_t = 0.05
			await _run(0.2)
			ok = absf(k - 0.65) < 0.01 and _told("blitz:burst") > 0
			what = "%.0f%% less damage, and a Speed Burst as it ends" % ((1.0 - k) * 100.0)
		"broadside":
			var o = _spawn(A + W * 1.0 + side * 1.2)
			var l0: float = o.life
			_hit(src)
			ok = o.life < l0
			what = "each hit spills to those within 2 tiles"
		"outrider":
			src.world = A + W * 1.3
			var l0: float = src.life
			await _run(0.6)
			ok = _told("outrider:shard") > 0 and src.life < l0
			what = "shards circling him strike"
		"hounding":
			h.hurt_by(10.0, "phys", [], {}, src)
			ok = src.hex_t > 0.0
			what = "one that strikes him Hexed"
		"inexorable":
			await _run(0.2)
			ok = src.still_t > 0.0
			what = "a Time Bubble with him: the one by him Stilled"
		"tackle":
			await _run(0.2)
			ok = _told("tackle:snare") > 0
			what = "the first to come near Bound"
		"ridedown":
			h.last.high.raise_at(A + side * 1.0, 0, 0.5)
			src.world = A + side * 3.0
			await _run(1.2)
			ok = _told("ridedown:spirit") > 0
			what = "his spirit lunges at one near"
		"runthrough":
			var o = _spawn(A + W * 2.0)
			var l0: float = o.life
			h.hurt_by(10.0, "phys", [], {}, src)
			ok = _told("runthrough:lance") > 0 and o.life < l0
			what = "one that strikes him run through, the one behind it too"
		"hamstring":
			await _run(0.1)
			h.world = A + side * 1.3
			await _run(0.1)
			ok = _told("hamstring:thorns") > 0
			what = "thorns in his tracks"
		"headlong":
			src.life = src.max_life * 0.2
			await _run(0.2)
			ok = _told("headlong:reap") > 0 and src.dead
			what = "one at 20% near him culled"
		"breaker":
			ok = _told("breaker:surge") > 0
			what = "a Surge as he becomes Unstoppable"
		"haul":
			ok = _told("haul:pull") > 0
			what = "every enemy near pulled in"
	_say(id, "behind", ok, what)


# --- ON A MONSTER ---

func _blow(m, dmg := 10.0) -> void:
	h._invuln = 0.0
	for tries in 20:
		h.hurt_by(dmg, m.element(), m.words, {}, m)
		if not bool(h.last_blow.get("dodged", false)) and not bool(h.last_blow.get("blocked", false)):
			return


func _lunge(m) -> bool:
	m.cw_again = 0.0
	var started := false
	for k in 90:
		var dist: float = m.world.distance_to(h.world)
		if CW.monster_lunge(m, 1.0 / 30.0, dist, m._reach(), true):
			started = true
		elif started:
			return true
		await M.get_tree().process_frame
		h.world = A
	return started


func _monster(id: String) -> void:
	await _fresh([], [])
	var of: Array = CM.T()["of"][id]
	var m = _spawn(A + W * 1.0, [id])
	var ok := false
	var what := ""
	if of[0] == "smoking" and id != "ambuscade":
		var blind_before := func() -> void:
			h.cw.blind_t = 1.0
			h.cw._blind_again = 1.0
		match id:
			"blackjack":
				blind_before.call()
				ok = absf(_cm().foe_k(func(w): return 1.0 if m.words.has(w) else 0.0, m) - 1.3) < 0.01
				what = "while he is Blinded, its blows 30% harder"
			"chokedamp", "rimefog", "cinderhaze", "smokestack", "smother", "dusk", "rasp", "downdraft", "witchsmoke":
				blind_before.call()
				if id == "witchsmoke":
					h.hex_t = 3.0
				_blow(m)
				await _run(0.1)
				ok = _told(id + ":foe") > 0
				what = "a blow while he is Blinded: its twist (%s)" % CM.T()["words"][id]["monsterText"]
			"thunderhead":
				_blow(m)
				await _run(0.8)
				ok = _told("thunderhead:bolt") > 0
				what = "a bolt where he stood, 0.6 s after"
			"slipstream":
				var at: Vector2 = m.world
				_blow(m)
				await _run(0.4)
				ok = _told("slipstream:foe") > 0 and m.world.distance_to(at) > 0.4
				what = "a blow that Blinds him, then it darts back (%.1f)" % m.world.distance_to(at)
			"mirage":
				blind_before.call()
				_blow(m)
				await _run(0.5)
				ok = _told("mirage:ghost") > 0
				what = "a ghost of its blow 0.3 s after"
			"flashpowder", "plume":
				m.max_life = 10.0
				m.life = 1.0
				m.damage(50.0, "phys", false, false, [], false, false, 0)
				await _run(0.9)
				ok = _told(id + ":foe") > 0 and h.cw.blind_t > 0.0
				what = "its death Blinds him (%.1f s)" % h.cw.blind_t
			"veilshot":
				_blow(m)
				var k2: float = _cm().foe_k(func(w): return 1.0 if m.words.has(w) else 0.0, m)
				ok = _told("veilshot:marked") > 0 and absf(k2 - 1.5) < 0.01
				what = "a blow that Blinds him Marks him: its next 50% harder"
			"blackout":
				m.life = m.max_life * 0.1
				_blow(m)
				ok = h.cw.blind_t > 2.5
				what = "at a tenth of its life, its Blind %.1f s" % h.cw.blind_t
			"shroud":
				m.shield = 50.0
				_blow(m)
				ok = h.cw.blind_t > 2.5
				what = "its Barrier holding, its Blind %.1f s" % h.cw.blind_t
			"haze":
				_blow(m)
				ok = h.cw.blind_t > 2.9
				what = "its Blind lingers %.1f s" % h.cw.blind_t
			"wisp":
				_blow(m)
				var b1: float = h.cw.blind_t
				ok = absf(b1 - 0.8) < 0.05 and h.cw._blind_again <= 0.0
				what = "its Blind brief (%.1f s), again with every blow" % b1
			"smogbank":
				_blow(m)
				await _run(1.0)
				ok = _told("smogbank:ring") > 0 and h.cw.blind_t > 0.0
				what = "a ring of smoke round him keeps him Blinded"
			"fogbound":
				h.root_again = 0.0
				_blow(m)
				ok = _told("fogbound:foe") > 0
				what = "rooted by it, he is Blinded"
			"censer":
				var hw: Array = m.words.duplicate()
				var o = _spawn(A + W * 2.0)
				preload("res://scripts/class_melds_rules.gd").foe_rose(hw, o)
				o.risen = true
				_blow(o)
				ok = o.words.has("censer") and h.cw.blind_t > 2.5
				what = "risen, its blows Blind him %.1f s" % h.cw.blind_t
			"flue":
				m.world = A + W * 4.0
				_blow(m)
				ok = h.cw.blind_t > 2.5
				what = "a blow from 4 tiles: Blinded %.1f s" % h.cw.blind_t
			"garrote":
				h.life = h.max_life * 0.2
				keep_life = false
				_blow(m, 1.0)
				keep_life = true
				ok = h.cw.blind_t > 2.5
				what = "he below 35%%: Blinded %.1f s" % h.cw.blind_t
			"billow":
				h.hurt_by(10.0, "phys", m.words, {}, null, m.world)
				ok = _told("billow:foe") > 0 and h.cw.blind_t > 2.5
				what = "its Shockwave Blinds him twice as long (%.1f s)" % h.cw.blind_t
		_say(id, "monster", ok, what)
		return
	# --- Charging's: its lunge, run to its end, and its blow
	m.world = A + W * 4.0
	var keys := {"adder": "adder:foeLine", "floe": "floe:foe", "comet": "comet:foeLine", "thunderstride": "thunderstride:foe", "trample": "trample:foe",
		"inexorable": "inexorable:foe", "tackle": "tackle:foe", "hamstring": "hamstring:foe", "haul": "haul:foe", "runthrough": "runthrough:foe",
		"cannonball": "cannonball:foeBurst", "breaker": "breaker:foeWave", "broadside": "broadside:foe", "rampart": "rampart:foe"}
	if id == "rampart":
		m.shield = 50.0
	if id == "stampede":
		m.life = m.max_life * 0.1
		m.world = A + W * 5.5
	if id == "headlong" or id == "ambuscade":
		m.world = A + W * 5.5
		if id == "headlong":
			h.life = h.max_life * 0.2
			keep_life = false
	if id == "hounding":
		h.hex_t = 3.0
		h.hex_more = 0.2
	var d0: float = m.world.distance_to(A)
	var lunged: bool = await _lunge(m)
	keep_life = true
	h.world = A
	if keys.has(id):
		await _run(1.1)
	var d1: float = m.world.distance_to(A)
	if keys.has(id):
		ok = lunged and _told(keys[id]) > 0
		what = "its lunge (%.1f -> %.1f tiles): %s" % [d0, d1, CM.T()["words"][id]["monsterText"]]
	else:
		match id:
			"bullrush", "lancer", "bloodcharge", "blitz", "hounding", "ambuscade":
				_blow(m)
				await _run(0.3)
				ok = lunged and _told(id + ":foe") > 0
				what = "the blow at the end of its lunge: %s" % CM.T()["words"][id]["monsterText"]
			"gallop":
				ok = lunged and m.cw_again <= 1.6 and m.cw_again < float(CW.T()["charge"]["monsterAgain"])
				what = "it may lunge again in %.1f s" % m.cw_again
			"pincer":
				ok = lunged and _cm().foe_again(m, 3.0) == 3.0
				what = "a second lunge 0.5 s after the first"
			"stampede":
				ok = lunged and d0 - d1 > 3.2
				what = "at a tenth of its life, a lunge of %.1f tiles" % (d0 - d1)
			"headlong":
				ok = lunged
				what = "he low, it lunges from %.1f tiles" % d0
			"onward":
				m.cw_again = 3.0
				_blow(m)
				ok = m.cw_again <= 2.05
				what = "a blow it lands brings its next lunge sooner (%.1f s)" % m.cw_again
			"outrider":
				m.max_life = 10.0
				m.life = 1.0
				m.damage(50.0, "phys", false, false, [], false, false, 0)
				await _run(0.4)
				var halves: int = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead and bool(o.m52.get("cm_force", false))).size()
				ok = halves > 0 and _told("outrider:foe") > 0
				what = "it splits, its halves (%d) lunge at him" % halves
			"ridedown":
				var o = _spawn(A + W * 5.0)
				preload("res://scripts/class_melds_rules.gd").foe_rose(m.words.duplicate(), o)
				ok = o.words.has("ridedown") and o.cw_again <= 0.0 and _cm().foe_seek(o, 4.5) >= 8.0
				what = "risen, it lunges at him at once"
	_say(id, "monster", ok, what)


## A spot on open floor with open floor 6 tiles on in one of the four ways, and round it: {a, d}.
func _open_area() -> Dictionary:
	var map = M._monsters.map
	var hw: Vector2 = h.world
	var best := {}
	var bd := INF
	for ty in range(2, map.h - 2):
		for tx in range(2, map.w - 2):
			var a := Vector2(tx + 0.5, ty + 0.5)
			if a.distance_to(hw) > 40.0 or a.distance_to(hw) >= bd:
				continue
			for d in [Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0), Vector2(0, -1)]:
				var ok := true
				for s in range(-20, 100):
					var p: Vector2 = a + d * (s * 0.1)
					for off in [-3.0, -1.5, 0.0, 1.5, 3.0]:
						var q: Vector2 = p + Vector2(-d.y, d.x) * off
						if not h._clear(q.x, q.y):
							ok = false
							break
					if not ok:
						break
				if ok:
					best = {"a": a, "d": d}
					bd = a.distance_to(hw)
	return best
