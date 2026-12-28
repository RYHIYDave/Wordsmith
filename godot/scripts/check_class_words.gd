## CHECKS: THE WORDS THE PAID HEROES UNLOCK (class_words.gd; docs/design/class_words.md), `--only=classwords --paid=1 --shop=fake
## --classwords=1 --shots=<dir>`: a line a step (OK or WRONG), pictured.
##   THE CARDS: each hero for sale shows its word ("+ the word Hexing", Smoking, Charging); the first three none.
##   BUYING: a hero bought puts its word among his words once; bought again (a restore), the game begun again, nothing more.
##   THE DROPS: for a player who owns no hero, every word rolled (the floor's, a monster's, the shelf's) exactly as before, roll for
##     roll; for one who owns all three, Hexing, Smoking and Charging found from level 6, each about as often as any other word there.
##   SMOKING: what it hits is Smoked: it loses sight of him beyond 2 tiles, and its blows miss him about 40% of the time; his Smoke
##     Cloud hides him from those outside it. On a monster: its blow blinds him.
##   CHARGING: his attack lunges him at the enemy, as far as the floor lets him: never through a wall, never into a pit; after a long
##     lunge the blow is harder. Behind: of the Unstoppable, 2 s unmoved, unslowed, unstopped, 20% less harm. On a monster: it lunges at him.
## With `--classwords=0`: the switch off, nothing of it anywhere: no line on the cards, no new word known, no roll changed.
extends RefCounted

const CW := preload("res://scripts/class_words.gd")
const Words := preload("res://scripts/words.gd")
const PR := preload("res://scripts/portal_run.gd")
const ClassWords := preload("res://scripts/class_words.gd")

var M
var h
var n := 0
var bad: Array = []
var dir := ""
var shot := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CLASSWORDS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _snap(name: String) -> void:
	shot += 1
	await M._snap("%s/cw_%02d_%s.png" % [dir, shot, name])


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if h.life < h.max_life:
			h.life = h.max_life


func run(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	if not CW.on():
		await _off()
	else:
		await _cards()
		await _buying()
		await _drops()
		await _smoking()
		await _charging()
	print("CLASSWORDS: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: " + str(bad)])


# --- the switch off ---

func _off() -> void:
	var cc = M.cards_up(M.place)
	await _run(0.6)
	var lines: Array = ["warlock", "tinkerer", "brawler"].map(func(c): return cc._word_line(c))
	_line(lines == ["", "", ""], "OFF: no word on the cards (%s)" % [lines])
	await _snap("off_cards")
	M._cards.queue_free()
	M._cards = null
	M.get_tree().paused = false
	await _run(0.2)
	_line(not Words.data()["words"].has("smoking") and not Words.data()["words"].has("charging") and h.cw == null, "OFF: Smoking and Charging unknown to the game, and no rules of theirs in his moves")
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	var same := true
	var a := RandomNumberGenerator.new()
	var b := RandomNumberGenerator.new()
	a.seed = 77
	b.seed = 77
	for i in 400:
		var w := str(M.loot.words_found_at(1).pick_random())
		if M.loot.tilt_word(w, a) != M.loot._tilt_word(w, b) or a.state != b.state:
			same = false
	CW.bought = {}
	var got: Array = M.settle_class_words()
	_line(same and got.is_empty() and not Save_has_key(), "OFF: every hero 'bought', and still every word rolled as before, roll for roll; none given; the save as before")


func Save_has_key() -> bool:
	return preload("res://scripts/save.gd").meta_of(M).has("classWords")


# --- the cards ---

func _cards() -> void:
	var cc = M.cards_up(M.place)
	cc.pointer = Vector2(2, 2)
	await _run(0.8)
	var lines := {}
	for c in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]:
		lines[c] = cc._word_line(c)
	await _snap("cards")
	_line(lines["warlock"] == "+ the word Hexing" and lines["tinkerer"] == "+ the word Smoking" and lines["brawler"] == "+ the word " + _bn(), "the cards: Warlock '%s', Tinkerer '%s', Brawler '%s'" % [lines["warlock"], lines["tinkerer"], lines["brawler"]])
	_line(lines["warrior"] == "" and lines["ranger"] == "" and lines["mage"] == "", "the first three, not for sale, show no word")
	# (the Warlock chosen: what BUY gives, over the foot)
	cc.chosen = "warlock"
	await _run(0.3)
	await _snap("cards_warlock_chosen")
	M._cards.queue_free()
	M._cards = null
	M.get_tree().paused = false
	await _run(0.2)


# --- buying ---

## THE BRAWLER'S WORD as the game gives it: Finisher with his combos on (heroes/brawler5.gd), Charging with them off. Where his word
## is given, found, sold and carried, these lines ask for it; with the combos on, Charging is neither given nor found.
func _bw() -> String:
	return CW.word_of("brawler")


func _bn() -> String:
	return str(Words.word(_bw()).get("name", _bw()))


## (with the combos on: Charging held back, so none of it given or found: true; with them off, nothing to ask)
func _no_charging(n_charging: int) -> bool:
	return _bw() == "charging" or n_charging == 0


func _count(w: String) -> int:
	return int(M.loot.words.get(w, 0))


## Every word that waits, given (in play one after the other: main.gd class_words_moment, check_no_words.gd).
func _settle() -> void:
	var was: String = M.place
	M.place = "town"
	while not M.settle_class_words().is_empty():
		pass
	M.place = was


func _buying() -> void:
	var sh = M.shop
	M.class_words_given = {}
	# (a word is given to a hero home from level 5: class_words.gd OWN_FROM)
	# (bought: as the store tells it; nothing can be bought while every hero is open, shop.gd ALL_HEROES_OPEN)
	M.loot.cleared = 5
	M.loot.ring_lit = true
	var before := {"hexing": _count("hexing"), "smoking": _count("smoking"), _bw(): _count(_bw()), "charging": _count("charging")}
	_line(sh.on and sh.fake and CW.bought.is_empty(), "the stand-in shop open, nothing bought yet: no word owed (%s)" % [CW.owned_words()])
	sh._grant("warlock")
	await _run(0.8)
	_settle()
	_line(sh.owned.has("warlock") and _count("hexing") == before["hexing"] + 1, "the Warlock bought: one Hexing among his words (%d -> %d)" % [before["hexing"], _count("hexing")])
	await _snap("bought_warlock")
	# (bought again: the store tells it again, as a restore does)
	sh._owned_now(sh.owned.keys() + [], true)
	sh._grant("warlock")
	_settle()
	await _run(0.2)
	_line(_count("hexing") == before["hexing"] + 1, "told again (a restore, the purchase heard twice): still one (%d)" % _count("hexing"))
	# (the game begun again: the save's flag read back)
	var meta: Dictionary = preload("res://scripts/save.gd").meta_of(M)
	var kept: Array = meta.get("classWords", [])
	M.class_words_given = {}
	preload("res://scripts/save.gd").restore_meta(M, JSON.parse_string(JSON.stringify(meta)))
	_settle()
	_line(kept == ["warlock"] and _count("hexing") == before["hexing"] + 1, "the game begun again (the save's classWords %s read back): still one (%d)" % [kept, _count("hexing")])
	# (the other two)
	sh._grant("tinkerer")
	await _run(0.8)
	sh._grant("brawler")
	await _run(0.8)
	_settle()
	_line(_count("smoking") == before["smoking"] + 1 and _count(_bw()) == before[_bw()] + 1 and _no_charging(_count("charging") - before["charging"]),
		"the Tinkerer and the Brawler bought: one Smoking, one %s (%d, %d)%s" % [_bn(), _count("smoking"), _count(_bw()), "" if _bw() == "charging" else "; no Charging given (%d)" % (_count("charging") - before["charging"])])
	# (a save that owned them before there were class words: given the first time it loads)
	var had := {"hexing": _count("hexing"), "smoking": _count("smoking"), _bw(): _count(_bw()), "charging": _count("charging")}
	M.class_words_given = {}
	_settle()
	_settle()
	_line(_count("hexing") == had["hexing"] + 1 and _count("smoking") == had["smoking"] + 1 and _count(_bw()) == had[_bw()] + 1 and _no_charging(_count("charging") - had["charging"]), "a save that already owned all three, loaded the first time since: each word once, and not twice")
	# (his pouch shows them, in their stones)
	var held: Array = M.loot.held()
	var pics: bool = M.loot.pics.has("word:smoking") and M.loot.pics.has("word:" + _bw())
	_line(held.has("smoking") and held.has(_bw()) and held.has("hexing") and pics, "his pouch holds them, their stones made (%s)" % [held])


# --- the drops ---

func _drops() -> void:
	await M.go_to("floor1", "down")
	await _run(1.0)
	var loot = M.loot
	# (as on level 6: the first five drop damage words alone, whoever owns what: loot.gd DAMAGE_ONLY_TO)
	PR.as_level = 6
	var keep: Dictionary = CW.bought.duplicate()
	# (no hero owned: roll for roll as before)
	CW.bought = {}
	var a := RandomNumberGenerator.new()
	var b := RandomNumberGenerator.new()
	a.seed = 1234
	b.seed = 1234
	var same := true
	for i in 3000:
		var w := str(loot.drops_at(loot.power())[i % loot.drops_at(loot.power()).size()])
		if loot.tilt_word(w, a) != loot._tilt_word(w, b) or a.state != b.state:
			same = false
			break
	var pool0: Array = loot.words_found_at(6).duplicate()
	_line(same and CW.stock_pool(loot, pool0.duplicate()) == pool0, "no hero owned: 3000 words rolled on level 6, each and every roll as before; the wordsmith's shelf as before")
	# (the same with the Warlock alone owned and the Tinkerer's and Brawler's words: a non-owner never sees them)
	CW.bought = {"warlock": true}
	var c := {}
	a.seed = 99
	for i in 6000:
		var w: String = loot.tilt_word(str(loot.drops_at(6).pick_random()), a)
		c[w] = int(c.get(w, 0)) + 1
	_line(int(c.get("hexing", 0)) > 0 and not c.has("smoking") and not c.has(_bw()) and not c.has("charging"), "the Warlock alone owned: Hexing found on level 6 (%d of 6000), Smoking and %s never" % [int(c.get("hexing", 0)), _bn()])
	# (all three owned)
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	c = {}
	a.seed = 4242
	var nw: int = loot.drops_at(6).size()
	for i in 9000:
		var w: String = loot.tilt_word(str(loot.drops_at(6).pick_random()), a)
		c[w] = int(c.get(w, 0)) + 1
	var each := 9000.0 / float(nw + 3)
	var near := func(k: int) -> bool: return absf(float(k) - each) < each * 0.15
	_line(near.call(int(c.get("hexing", 0))) and near.call(int(c.get("smoking", 0))) and near.call(int(c.get(_bw(), 0))) and near.call(int(c.get("power", 0))) and _no_charging(int(c.get("charging", 0))),
		"all three owned: on level 6, Hexing %d, Smoking %d, %s %d, Power %d of 9000 (each one of %d words: about %d)%s" % [int(c.get("hexing", 0)), int(c.get("smoking", 0)), _bn(), int(c.get(_bw(), 0)), int(c.get("power", 0)), nw + 3, roundi(each), "" if _bw() == "charging" else "; Charging %d" % int(c.get("charging", 0))])
	# (deeper, where Hexing is found by everyone already: not twice as likely for an owner)
	var deep: Array = loot.words_found_at(11)
	_line(deep.has("hexing") and not CW.extra_here(loot, deep).has("hexing") and CW.extra_here(loot, deep).has("smoking"), "from floor 11, where every player finds Hexing: an owner's chance of it as everyone's (only Smoking and %s added)" % _bn())
	# (the shelf)
	var shelf: Array = CW.stock_pool(loot, loot.words_found_at(6).duplicate())
	_line(shelf.has("hexing") and shelf.has("smoking") and shelf.has(_bw()) and _no_charging(1 if shelf.has("charging") else 0), "the wordsmith's shelf, for an owner: his heroes' words among what it may sell (%s)" % [shelf])
	# (what monsters carry: as the floor's are tilted)
	var carried := {}
	for i in 4000:
		var w: String = loot.drop_ok(loot.tilt_word("power"))
		carried[w] = true
	_line(carried.has("smoking") and carried.has(_bw()) and carried.has("hexing") and _no_charging(1 if carried.has("charging") else 0), "what monsters carry on level 6, for an owner: his heroes' words among it")
	CW.bought = keep
	PR.as_level = 0


# --- Smoking ---

func _foe_near(at: Vector2, away: float):
	var m = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not o.boss and not o.elite and (m == null or o.world.distance_to(at) < m.world.distance_to(at)):
			m = o
	if m == null:
		return null
	for o in M._monsters.list:
		if is_instance_valid(o) and o != m:
			o.queue_free()
	return m


func _smoking() -> void:
	await M.go_to("floor2", "down")
	await _run(1.2)
	if M.sight != null:
		M.sight.see_all()
	var m = _foe_near(h.world, 3.0)
	await _run(0.1)
	if m == null:
		_line(false, "no monster on floor 2")
		return
	h.unhurt = true
	M._w_put(h, 0, "front", ["smoking"])
	M._w_put(h, 0, "front", ["smoking"])
	var r: Dictionary = h.loadout.r(0)
	_line(float(r.get("smoke", 0.0)) >= 0.4 and str(r["lines"]).contains("Smoking"), "Smoking in front of his Strike: %s" % [r["lines"].filter(func(l): return str(l).begins_with("Smoking"))])
	h.world = M._spot_near(m.world, 1.2, h.world)
	h.hit_monster(m, 0, 0.01, false)
	var smoked: bool = h.cw.smoked.has(m.get_instance_id())
	await _run(0.25)
	await _snap("smoked")
	_line(smoked, "his blow struck it: it is Smoked (%.1f s)" % (float(h.cw.smoked[m.get_instance_id()]["t"]) if smoked else 0.0))
	# (sight: near, it sees him; beyond 2 tiles, not)
	h.world = M._spot_near(m.world, 1.5, h.world)
	var near_hidden: bool = h.cw.hidden_from(m)
	h.world = M._spot_near(m.world, 4.0, h.world)
	var far_hidden: bool = h.cw.hidden_from(m)
	_line(not near_hidden and far_hidden, "Smoked, it sees him within 2 tiles (hidden: %s), and loses him beyond (hidden: %s)" % [near_hidden, far_hidden])
	# (it chases him no further: its blow is not begun while he is lost to it)
	# (misses: its blows, about 40%)
	h.world = M._spot_near(m.world, 0.9, h.world)
	var miss := 0
	var tries := 300
	for i in tries:
		h.cw.smoked[m.get_instance_id()]["t"] = 3.0
		h._invuln = 0.0
		h.life = h.max_life
		h.unhurt = false
		h.hurt_by(5.0, "phys", [], {}, m)
		if h.last_blow.get("smoke", false):
			miss += 1
	h.life = h.max_life
	var k: float = float(h.cw.smoked[m.get_instance_id()]["k"])
	_line(absf(float(miss) / tries - k) < 0.09 and k >= 0.4, "its blows miss him %d of %d (%.0f%%; the word's %.0f%%)" % [miss, tries, 100.0 * miss / tries, k * 100.0])
	# (one not Smoked: never misses for it, no roll made)
	h.cw.smoked.clear()
	var miss2 := 0
	for i in 100:
		h._invuln = 0.0
		h.life = h.max_life
		h.hurt_by(5.0, "phys", [], {}, m)
		if h.last_blow.get("smoke", false):
			miss2 += 1
	h.life = h.max_life
	_line(miss2 == 0, "its Smoke gone: no blow of it missed for the word (%d)" % miss2)
	# (behind: the Smoke Cloud)
	M._w_put(h, 0, "behind", ["smoking"])
	r = h.loadout.r(0)
	h.world = M._spot_near(m.world, 4.0, h.world)
	h.cw.wake(0, h.world, 1.0)
	var in_cloud: bool = not h.cw.clouds.is_empty()
	var hid_out: bool = h.cw.hidden_from(m)
	var mid: Vector2 = Vector2(h.cw.clouds[0]["x"], h.cw.clouds[0]["y"]) if in_cloud else h.world
	var mw: Vector2 = m.world
	m.world = mid + Vector2(0.5, 0.0)
	var hid_in: bool = h.cw.hidden_from(m)
	m.world = mw
	await _run(0.4)
	await _snap("smoke_cloud")
	_line(in_cloud and hid_out and not hid_in and float(r.get("smoke_cloud", 0.0)) >= 4.0, "of Smoke: a Smoke Cloud where it lands (%.1f s); he inside, it outside cannot target him (%s); it inside, it can (%s)" % [float(r.get("smoke_cloud", 0.0)), hid_out, not hid_in])
	# (in the monster's own turn: lost to it, it holds where it is, and does not come into the cloud after him)
	if in_cloud:
		h.cw.clouds[0]["t"] = 0.0
		h.world = mid
		m.world = M._spot_near(mid, float(h.cw.clouds[0]["r"]) + 1.5, mid)
		m.state = "chase"
		m._cd = 0.0
		m.speed = maxf(1.2, float(m.speed))
		var d0: float = m.world.distance_to(mid)
		var life0: float = h.life
		var t := 0.0
		while t < 1.5:
			h.world = mid
			h.cw.clouds[0]["t"] = 0.0
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		var d1: float = m.world.distance_to(mid)
		_line(d1 >= d0 - 0.1 and h.life >= life0, "in its own turn, 1.5 s: it holds outside the cloud (%.1f -> %.1f tiles from its middle), and he is not struck" % [d0, d1])
	h.cw.clouds.clear()
	# (on a monster: its blow blinds him)
	h.cw.blind_t = 0.0
	m.words = ["smoking"]
	m.half = []
	h.world = M._spot_near(m.world, 0.9, h.world)
	h._invuln = 0.0
	h.hurt_by(5.0, "phys", ["smoking"], {}, m)
	var blind: float = h.cw.blind_t
	await _run(0.3)
	await _snap("blinded")
	_line(blind > 1.0, "SMOKING on a monster: its blow blinds him (%.1f s)" % blind)
	h.cw.blind_t = 0.0
	m.words = []
	M._w_put(h, 0, "front", [])


# --- Charging ---

func _charging() -> void:
	var m = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead:
			m = o
	if m == null:
		await M.go_to("floor2", "down")
		await _run(1.2)
		m = _foe_near(h.world, 3.0)
	if m == null:
		_line(false, "no monster for Charging")
		return
	# (it stands, out of the fight: not rising (what rises cannot be struck), its blow far off)
	m.rise(0.0)
	await _run(0.05)
	m.state = "chase"
	m._cd = 999.0
	M._w_put(h, 0, "front", ["charging"])
	var r: Dictionary = h.loadout.r(0)
	_line(float(r.get("charge", 0.0)) >= 0.25, "Charging in front of his Strike: %s" % [r["lines"].filter(func(l): return str(l).begins_with("Charging"))])
	# (open floor: a lunge of 3 tiles at it, standing 5 off)
	var map = M._monsters.map
	var spot := _open_line(map, 6)
	if spot.is_empty():
		_line(false, "no open line of 6 tiles on the floor")
		return
	h.world = spot["a"]
	m.world = spot["a"] + spot["d"] * 5.0
	var from: Vector2 = h.world
	h.cw.begin(0, m.world)
	var went: float = from.distance_to(h.world)
	var k: float = h.cw.hit_k(0)
	await _run(0.05)
	await _snap("lunge")
	_line(absf(went - 3.0) < 0.15 and k >= 1.25, "open floor, it 5 tiles off: he lunges %.1f tiles at it, and the blow is %.0f%% harder" % [went, (k - 1.0) * 100.0])
	# (it near: a short lunge, stopping short of it; no harder blow)
	h.world = spot["a"]
	m.world = spot["a"] + spot["d"] * 1.8
	h.cw.charged.clear()
	h.cw.begin(0, m.world)
	went = spot["a"].distance_to(h.world)
	_line(went > 0.3 and went < 1.5 and h.world.distance_to(m.world) > 0.5 and h.cw.hit_k(0) == 1.0, "it 1.8 tiles off: he lunges %.1f, stopping short of it; a short lunge, no harder blow" % went)
	# (a wall in the way: he stops at it, never through)
	var wall := _wall_line(map)
	if wall.is_empty():
		_line(false, "no wall within 2 tiles in a line")
	else:
		h.world = wall["a"]
		m.world = wall["a"] + wall["d"] * 4.0
		h.cw.begin(0, m.world)
		var ok := true
		var p: Vector2 = wall["a"]
		while p.distance_to(wall["a"]) < wall["a"].distance_to(h.world):
			ok = ok and h._clear(p.x, p.y)
			p += wall["d"] * 0.05
		_line(ok and wall["a"].distance_to(h.world) > 0.5 and wall["a"].distance_to(h.world) < float(wall["far"]) + 0.05 and h._clear(h.world.x, h.world.y), "a wall %.1f tiles on: he stops at it (%.1f tiles), every step on open floor" % [float(wall["far"]), wall["a"].distance_to(h.world)])
	# (a pit in the way: he stops at its brink)
	var pit := _open_line(map, 6)
	if not pit.is_empty():
		var pt: Vector2i = Vector2i(floori(pit["a"].x + pit["d"].x * 2.0), floori(pit["a"].y + pit["d"].y * 2.0))
		var idx: int = pt.y * map.w + pt.x
		var was_walk = map.walk[idx]
		var was_tile = map.tiles[idx] if map.get("tiles") != null else null
		map.walk[idx] = 0
		if was_tile != null:
			map.tiles[idx] = map.PIT
		h.world = pit["a"]
		m.world = pit["a"] + pit["d"] * 5.0
		h.cw.begin(0, m.world)
		var into: bool = Vector2i(floori(h.world.x), floori(h.world.y)) == pt or not h._clear(h.world.x, h.world.y)
		await _run(0.05)
		await _snap("pit_brink")
		_line(not into and pit["a"].distance_to(h.world) > 0.5 and pit["a"].distance_to(h.world) < 2.0, "a pit 2 tiles on: he stops at its brink (%.1f tiles), never in it" % pit["a"].distance_to(h.world))
		map.walk[idx] = was_walk
		if was_tile != null:
			map.tiles[idx] = was_tile
	# (behind: OF THE UNSTOPPABLE: 2 s in which no knockback moves him, no Chill slows him, no Binding roots him, and every blow
	# reaches him 20% less; then all of it gone)
	M._w_put(h, 0, "behind", ["charging"])
	r = h.loadout.r(0)
	m.world = h.world + Vector2(6.0, 6.0)
	h.max_life = maxf(h.max_life, 100000.0)
	h.life = h.max_life
	var base: float = h.walk_pace()
	h._boons(0)
	await _run(0.1)
	await _snap("unstoppable")
	_line(h.unstoppable() and float(r.get("unstoppable", 0.0)) >= 2.0 and h.cw.unstop_t > 1.5, "of the Unstoppable: on use, Unstoppable for %.1f s" % h.cw.unstop_t)
	var r_card: String = str(Words.word("charging").get("behindText", ""))
	_line(r_card.begins_with("On use, become Unstoppable") and str(ClassWords.T()["hud"]["charging"]["behind"]) == "UNSTOPPABLE", "its card and its label: \"%s\", %s" % [r_card, ClassWords.T()["hud"]["charging"]["behind"]])
	var at: Vector2 = h.world
	h.knock(Vector2(1, 0), 2.0)
	await _run(0.3)
	_line(h.world.distance_to(at) < 0.05, "Unstoppable: a knockback of 2 tiles moves him %.2f tiles" % h.world.distance_to(at))
	h.chill(1.5, 0.5)
	_line(is_equal_approx(h.walk_pace(), base), "Unstoppable: a Chill of 50%% leaves his pace %.2f (was %.2f)" % [h.walk_pace(), base])
	h.root_again = 0.0
	h._city_words(func(w): return 1.0 if w == "binding" else 0.0, h.world + Vector2(1.0, 0.0))
	_line(h.root_t <= 0.0 and h.walk_pace() > 0.0, "Unstoppable: a Binding blow roots him %.1f s, his pace %.2f" % [h.root_t, h.walk_pace()])
	var held_ok: bool = not h.hold_by_meld(1.0, true) and h.held <= 0.0
	_line(held_ok, "Unstoppable: a monster's hold or freeze takes no hold of him (held %.1f s)" % h.held)
	# (a blow on him, Unstoppable and not: 20% less; dodges and blocks passed over)
	var hit := func() -> float:
		for tries in 30:
			h.hurt_by(100.0, "phys")
			if not bool(h.last_blow.get("dodged", false)) and not bool(h.last_blow.get("blocked", false)) and float(h.last_blow.get("dmg", 0.0)) > 0.0:
				return float(h.last_blow["dmg"])
		return -1.0
	var d_on: float = hit.call()
	var keep_t: float = h.cw.unstop_t
	h.cw.unstop_t = 0.0
	var d_off: float = hit.call()
	h.cw.unstop_t = keep_t
	_line(d_on > 0.0 and d_off > 0.0 and absf(d_on / d_off - 0.8) < 0.02, "Unstoppable: a blow reaches him %.0f, without it %.0f (%.0f%%)" % [d_on, d_off, 100.0 * d_on / maxf(d_off, 1.0)])
	h.life = h.max_life
	await _run(2.2)
	_line(not h.unstoppable(), "2 s on: no longer Unstoppable")
	at = h.world
	h.knock(Vector2(1, 0), 1.0)
	await _run(0.3)
	var moved: float = h.world.distance_to(at)
	h.chill(1.5, 0.5)
	var slowed: float = h.walk_pace()
	_line(moved > 0.3 and slowed < base * 0.75, "after it: a knockback moves him again (%.2f tiles), a Chill slows him again (%.2f of %.2f)" % [moved, slowed, base])
	h._slow_t = 0.0
	h.root_t = 0.0
	# (on a monster: it lunges at him; a monster that fights up close: one that shoots never charges)
	M._w_put(h, 0, "front", [])
	if bool(m.def.get("ranged", false)):
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and not o.boss and not bool(o.def.get("ranged", false)):
				m = o
				break
	# (one that reaches him from afar, a cultist's 7.5 tiles, has no lunge to make at 4: a skeleton called up in its place)
	if m._reach() > 2.0:
		var sk = M._monsters.call_up("skeleton", m.world, -1, Vector2.LEFT)
		if sk != null:
			m.queue_free()
			m = sk
	m.words = ["charging"]
	m.half = []
	m.rise(0.0)
	await _run(0.1)
	h.world = spot["a"]
	m.world = spot["a"] + spot["d"] * 4.0
	m.state = "chase"
	m._cd = 0.0
	m.cw_again = 0.0
	var n0: int = int(M.fx.seen.get("cwFoeLunge", 0))
	var d0: float = m.world.distance_to(h.world)
	var t := 0.0
	var snapped := false
	while t < 1.5 and int(M.fx.seen.get("cwFoeLunge", 0)) == n0:
		h.world = spot["a"]
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	# (its lunge run to its end: 3 tiles at 14 a second)
	var tl := 0.0
	while not m.cw_lunge.is_empty() and tl < 0.6:
		h.world = spot["a"]
		await M.get_tree().process_frame
		tl += M.get_process_delta_time()
	await _snap("foe_lunge")
	var d1: float = m.world.distance_to(h.world)
	var reach: float = m._reach()
	_line(int(M.fx.seen.get("cwFoeLunge", 0)) > n0 and d1 < d0 - 0.5 and d1 <= reach + 0.7, "CHARGING on a monster: it lunges at him, to its reach (%.1f -> %.1f tiles; its reach %.1f; a %s)" % [d0, d1, reach, m.kind])
	m.words = []


## A spot on open floor with `far` tiles of open floor before it in one of the four ways: {a, d}.
func _open_line(map, far: int) -> Dictionary:
	var hw: Vector2 = h.world
	var best := {}
	var bd := INF
	for ty in range(1, map.h - 1):
		for tx in range(1, map.w - 1):
			var a := Vector2(tx + 0.5, ty + 0.5)
			if a.distance_to(hw) > 30.0 or a.distance_to(hw) >= bd:
				continue
			for d in [Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0), Vector2(0, -1)]:
				var ok := true
				for s in range(0, far * 10 + 1):
					var p: Vector2 = a + d * (s * 0.1)
					var side := Vector2(-d.y, d.x) * 0.6
					if not h._clear(p.x, p.y) or not h._clear(p.x + side.x, p.y + side.y) or not h._clear(p.x - side.x, p.y - side.y):
						ok = false
						break
				if ok:
					best = {"a": a, "d": d}
					bd = a.distance_to(hw)
	return best


## A spot on open floor with a wall 1 to 2 tiles before it, in one of the four ways: {a, d, far (how far the open floor goes)}.
func _wall_line(map) -> Dictionary:
	var hw: Vector2 = h.world
	for ty in range(1, map.h - 1):
		for tx in range(1, map.w - 1):
			var a := Vector2(tx + 0.5, ty + 0.5)
			if a.distance_to(hw) > 30.0 or not h._clear(a.x, a.y):
				continue
			for d in [Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0), Vector2(0, -1)]:
				var far := 0.0
				while far < 3.0 and h._clear(a.x + d.x * (far + 0.1), a.y + d.y * (far + 0.1)):
					far += 0.1
				if far >= 1.0 and far <= 2.0:
					var t: Vector2 = a + d * 3.5
					if not map.walkable(floori(t.x), floori(t.y)):
						return {"a": a, "d": d, "far": far}
	return {}
