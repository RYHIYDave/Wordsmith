## THE NEW SOUND BATCH, CHECKED (sfx.gd NEW_SOUNDS; docs/sound/new_batch_list.md): `--only=newsounds --newsounds=1` (or 0)
## `--place=<floor>`. Each of the batch's sounds made to play where the game plays it, by the game's own code (its move begun, its
## blow landed, its event told, its page pressed), and what was heard then read off the sound player (sfx.gd `played`): with the
## switch ON its new sound and not the stand-in it replaces; OFF, never the new sound, and the stand-in exactly as before.
##   On every floor: level up, a critical hit, Vast's splash, the eight melds, Hexing's three, the class words (Charging's lunge,
##     the Unstoppable; Smoking's puff, its cloud, a smoked blow missing, the blinding; a monster's Charging lunge; the word
##     given), the plain roll, the ad revive (its question, its burst, its wards), the hero bought and the store's blip, the burn
##     lesson's step, a talent taken, a tab turned, the step on this floor's ground, and last the hero's fall.
##   By floor: 1 the Brute's bull rush; 3 the Chained One's chains torn and the Stoker's voice; 6 the Quarry Golem's hammer and
##     boulder; 8 the Cantor's choir; 9 the Hollow Stag's roars; 10 the walkways' boards and the bog; 14 the patients.
## Every file of the batch is there to be played (its takes, `_1` and `_2`). The check prints NEWSOUNDS lines and a total.
extends RefCounted

const Sfx := preload("res://scripts/sfx.gd")
const ClassWords := preload("res://scripts/class_words.gd")
const Talents := preload("res://scripts/talents.gd")

const NEW := ["roll_tumble", "lunge_charge", "momentum_on", "smoke_puff", "smoke_cloud", "smoke_miss", "hex_on",
	"hex_flare", "blinded", "foe_lunge", "hexed", "word_gift", "hero_unlock", "store_fail", "revive_rise", "ward_tick", "revive_offer",
	"tut_step", "choir_rise", "choir_copy", "choir_silent", "golem_hammer", "golem_boulder", "chain_snap", "patient_rise",
	"patient_scream", "talent_take"]

var M
var h
var S
var on := false
var n := 0
var bad: Array = []


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("NEWSOUNDS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## What `fn` makes the sound player play: {name: times}.
func _heard(fn: Callable) -> Dictionary:
	var was: Dictionary = S.played.duplicate()
	fn.call()
	var out := {}
	for k in S.played:
		var d := int(S.played[k]) - int(was.get(k, 0))
		if d > 0:
			out[k] = d
	return out


## One line: with the switch on `want` heard (and `old` not); off, `want` not heard, and `old` heard where there is one.
func _expect(what: String, got: Dictionary, want: String, old := "") -> void:
	if on:
		_line(got.has(want) and (old == "" or not got.has(old)), "%s, ON: %s heard%s: %s" % [what, want, "" if old == "" else ", not " + old, got.keys()])
	else:
		_line(not got.has(want) and (old == "" or got.has(old)), "%s, OFF: %s not heard%s: %s" % [what, want, "" if old == "" else ", " + old + " as before", got.keys()])


func _first(kind: String):
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.kind == kind:
			return o
	return null


## A monster of the floor beside him (`far` tiles), held: awake, not moving, not striking.
func _beside(kind := "", far := 1.2):
	var best = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not o.boss and o.state != "rise" and (kind == "" or o.kind == kind):
			best = o
			break
	if best == null:
		return null
	best.world = h.world + Vector2(far, 0.0)
	best.max_life = maxf(best.max_life, 100000.0)
	best.life = best.max_life
	best.state = "recover"
	best._t = 1e9
	best._cd = 1e9
	best.speed = 0.0
	return best


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	S = main.sfx
	on = Sfx.new_on()
	print("NEWSOUNDS: the switch %s, %s, the %s" % ["ON" if on else "OFF", M.map.depth if M.map != null else -1, h.cls])
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	M.loot.taught = true
	h.walked = 100000.0
	await _wait(2.0)
	h.max_life = 1e7
	h.life = h.max_life
	# --- THE FILES ---
	var missing: Array = []
	for nm in NEW:
		if S._takes_of(nm).size() != 2:
			missing.append(nm)
	_line(missing.is_empty(), "the batch's %d sounds each with its two takes: missing %s" % [NEW.size(), missing])
	var floor_n: int = M.map.depth if M.map != null else 0
	await _hero_and_words()
	await _class_words()
	await _screens()
	match floor_n:
		1:
			await _brute()
		3:
			await _chained()
			await _stoker()
		6:
			await _golem()
		8:
			await _cantor()
		9:
			await _stag()
		10:
			await _walkways()
		14:
			await _patients()
	await _fall()
	print("NEWSOUNDS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


# --- HIM, HIS WORDS ---

func _hero_and_words() -> void:
	# LEVEL UP: `levelup`, no file, played nothing; on, `level_up`
	var lv: int = M.loot.level
	var got := _heard(func(): M.loot.gain_xp(M.loot.xp_to_next(M.loot.level) + 1.0))
	_line(M.loot.level > lv, "a level gained (%d to %d)" % [lv, M.loot.level])
	_expect("level up", got, "level_up")
	# A CRITICAL HIT
	var m = _beside()
	if m != null:
		await _wait(0.1)
		got = _heard(func(): h.hit_monster(m, 0, 1.0, false, true))
		_expect("a critical hit", got, "crit")
		# VAST: his tap's splash onto another beside what it hit
		var m2 = null
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and not o.boss and o != m and o.state != "rise":
				m2 = o
				break
		if m2 != null:
			m2.world = m.world + Vector2(0.0, 0.6)
			m2.max_life = maxf(m2.max_life, 100000.0)
			m2.life = m2.max_life
			var r: Dictionary = h.loadout.r(0)
			var was = r.get("vast", 0.0)
			r["vast"] = 0.5
			got = _heard(func(): h.hit_monster(m, 0, 1.0, false))
			r["vast"] = was
			_expect("Vast's splash", got, "word_vast")
	else:
		_line(false, "no monster on the floor to strike")
	# THE EIGHT MELDS, each on its look's event
	for id in ["siphon", "cauterize", "forking", "shiver", "sunder", "fervor", "rimeward", "implode"]:
		await _wait(0.6)
		got = _heard(func(): h.melds._tell({"t": "meld8", "id": id, "x": h.world.x, "y": h.world.y, "k": 1.0, "n": 1, "most": 5}))
		_expect("meld %s" % id, got, "meld_" + id)
	await _wait(0.1)
	got = _heard(func(): h.melds._tell({"t": "meld8", "id": "fervor", "x": h.world.x, "y": h.world.y, "k": 1.0, "n": 5, "most": 5}))
	_expect("meld fervor, the fifth", got, "meld_fervor_flare")
	if m != null:
		got = _heard(func(): preload("res://scripts/melds.gd").meld8_sound(m.mgr.sfx, {"id": "sunder", "what": "hit"}))
		_expect("meld sunder, a blow on one sundered", got, "meld_sunder_hit")
	# HEXING: its curse landing, a cursed one struck, a monster's on him
	for e in [["hexOn", "hex_on"], ["hexFlare", "hex_flare"], ["heroHexed", "hexed"]]:
		await _wait(1.1)
		got = _heard(func(): h._tell({"t": e[0], "x": h.world.x, "y": h.world.y, "id": -1, "m": null, "secs": 1.0}))
		_expect("Hexing, %s" % e[0], got, e[1])
	# THE PLAIN ROLL (and the Tinkerer's Parting Gift's)
	if h.roll == null:
		h.roll = preload("res://scripts/roll.gd").new(h)
		h.roll.make_fx()
	got = _heard(func(): h.roll._begin(h.world + Vector2(1.0, 0.0), Vector2(1, 0)))
	_expect("the plain roll", got, "roll_tumble", "dodge")
	await _wait(0.6)


# --- THE WORDS THE PAID HEROES UNLOCK (class_words.gd) ---

func _class_words() -> void:
	if not ClassWords.on():
		_line(false, "the class words' switch is off: nothing of them to hear")
		return
	var cw = h.cw
	var r: Dictionary = h.loadout.r(0)
	var keep := {}
	for k in ["charge", "unstoppable", "smoke", "smoke_cloud"]:
		keep[k] = r.get(k, 0.0)
	var m = _beside("", 3.0)
	if m == null:
		_line(false, "no monster for the class words")
		return
	# CHARGING in front: the lunge
	r["charge"] = 0.25
	var got := _heard(func(): cw.begin(0, m.world))
	_expect("Charging's lunge", got, "lunge_charge", "dodge")
	# CHARGING behind: the Unstoppable (its sound the batch's momentum_on, a bull bracing)
	await _wait(0.7)
	r["unstoppable"] = 2.0
	got = _heard(func(): cw.used(0))
	_expect("Charging's Unstoppable", got, "momentum_on")
	cw.unstop_t = 0.0
	# SMOKING in front: the puff on one first smoked
	r["smoke"] = 0.4
	cw.smoked.erase(m.get_instance_id())
	got = _heard(func(): cw.struck(m, 0, r))
	_expect("Smoking's puff", got, "smoke_puff")
	# a blow of the smoked one missing him
	cw.smoked[m.get_instance_id()] = {"m": m, "t": 3.0, "k": 1.0}
	got = _heard(func(): h._hurt_by(10.0, "phys", [], {}, m, m.world, false, 1.0, 1.0))
	_expect("a smoked blow missing him", got, "smoke_miss", "swing")
	cw.smoked.clear()
	# SMOKING behind: the Smoke Cloud
	r["smoke_cloud"] = 4.0
	got = _heard(func(): cw.wake(0, h.world + Vector2(2.0, 0.0), 1.0))
	_expect("Smoking's cloud", got, "smoke_cloud")
	cw.clouds.clear()
	# SMOKING on a monster: blinded
	cw.blind_t = 0.0
	cw._blind_again = 0.0
	got = _heard(func(): cw.on_blow(func(w): return 1.0 if w == "smoking" else 0.0))
	_expect("blinded by a monster's Smoking", got, "blinded")
	cw.blind_t = 0.0
	for k in keep:
		r[k] = keep[k]
	# CHARGING on a monster: it lunges at him
	var f = _beside("", 4.0)
	if f != null and not f.def.get("ranged", false):
		f.words = ["charging"]
		f.cw_again = 0.0
		f.cw_lunge = {}
		got = _heard(func(): ClassWords.monster_lunge(f, 0.016, 4.0, 1.0, true))
		_expect("a monster's Charging lunge", got, "foe_lunge")
		f.words = []
		f.cw_lunge = {}
	# THE WORD GIVEN: "The Tinkerer's word is yours"
	ClassWords.bought["tinkerer"] = true
	M.class_words_given.erase("tinkerer")
	got = _heard(func(): ClassWords.settle(M))
	_expect("the Tinkerer's word given", got, "word_gift")
	ClassWords.bought.erase("tinkerer")


# --- THE SCREENS: the revive, the shop, the lesson, the trees, the tabs ---

func _screens() -> void:
	# THE AD REVIVE: its question, its burst, its wards going out
	var rv = preload("res://scripts/ad_revive.gd").new()
	rv.main = M
	rv.hud = M._hud
	M.add_child(rv)
	var got := _heard(func(): rv._ask())
	_expect("the revive's question", got, "revive_offer")
	rv.state = ""
	M.get_tree().paused = false
	got = _heard(func(): rv._burst(h))
	_expect("the revive's burst", got, "revive_rise", "nova")
	rv.shield_t = rv.SHIELD
	var was: Dictionary = S.played.duplicate()
	await _wait(rv.SHIELD + 0.3)
	var ticks := int(S.played.get("ward_tick", 0)) - int(was.get("ward_tick", 0))
	if on:
		_line(ticks == rv.WARDS, "the revive shield's wards going out: %d ticks heard of %d" % [ticks, rv.WARDS])
	else:
		_line(ticks == 0, "the revive shield's wards, OFF: none heard (%d)" % ticks)
	rv.queue_free()
	# THE HERO BOUGHT, and the store come back with nothing
	var cc = preload("res://scripts/class_cards.gd").new()
	cc.sfx = S
	got = _heard(func(): cc._on_bought("brawler"))
	_expect("a hero bought", got, "hero_unlock", "rare")
	got = _heard(func(): cc._on_shop_changed({"why": "", "said": "Your purchases are restored. The store had no further purchase to bring back."}))
	_expect("RESTORE with nothing to bring back", got, "store_fail")
	# (the same sound is not started again inside 40 ms, sfx.gd SAME_GAP: the next press a moment later, as a player's would be)
	await _wait(0.06)
	got = _heard(func(): cc._on_shop_changed({"why": "The store can't be reached right now.", "said": ""}))
	_expect("the store not reached", got, "store_fail")
	cc.free()
	# A TALENT TAKEN, and a TAB TURNED
	M._inv.toggle()
	await _wait(0.3)
	M.loot.points = maxi(M.loot.points, 5)
	M.loot.level = maxi(M.loot.level, 30)
	var id := ""
	for tl in Talents.tree(h.cls)["talents"]:
		var t: String = tl["id"]
		if Talents.ported(h.cls, t) and not h.talents.has(t) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, t) == "":
			id = t
			break
	if id != "":
		got = _heard(func(): M._inv._tal_press("tal_take", id))
		_expect("a talent taken (%s)" % id, got, "talent_take", "equip")
	else:
		_line(false, "no talent he may take, for the tree's sound")
	M._inv._page = "gear"
	got = _heard(func(): M._inv._press("tab", "attacks"))
	_expect("a tab turned", got, "page_turn")
	# THE BURN LESSON: a step coming up
	var bt = M._inv._bt
	var tut_was: String = M.loot.burn_tut
	M.loot.burn_tut = "due"
	M._inv._page = "attacks"
	bt._heard = ""
	got = _heard(func(): bt.now())
	_expect("the burn lesson's step (%s)" % str(bt._heard), got, "tut_step")
	M.loot.burn_tut = tut_was
	bt._heard = ""
	M._inv._page = "gear"
	M._inv.toggle()
	await _wait(0.3)
	# HIS STEP ON THIS FLOOR'S GROUND
	var stp: String = h.step_sound()
	var want := "step_stone"
	if on:
		want = str(h.STEP_GROUND.get(M.map.depth, "step_stone"))
	if M.map.depth == 10 and on:
		_line(stp in ["bog_step", "step_wood"], "his step on floor 10, where he stands: %s" % stp)
	else:
		_line(stp == want, "his step on floor %d: %s (wanted %s)" % [M.map.depth, stp, want])


# --- BY FLOOR ---

func _brute() -> void:
	var b = _first("brute")
	if b == null:
		_line(false, "no brute on floor 1")
		return
	var i := -1
	for k in b._moves.size():
		if b._moves[k]["id"] == "charge":
			i = k
	if i < 0:
		_line(false, "the brute has no bull rush")
		return
	b.world = h.world + Vector2(4.0, 0.0)
	var got := _heard(func(): b._start(i, h, 4.0))
	_expect("the Brute's bull rush", got, "troll_aggro", "boss_roar")
	b._charge = {}
	b.state = "recover"
	b._t = 1e9


func _chained() -> void:
	var c = _first("chained")
	if c == null or c.h2 == null:
		_line(false, "no Chained One on floor 3")
		return
	for id in ["breakL", "breakBall"]:
		var i := -1
		for k in c.h2.ACTS.size():
			if c.h2.ACTS[k]["id"] == id:
				i = k
		await _wait(0.2)
		var got := _heard(func(): c.h2._start(c, i, h))
		_expect("the Chained One, %s (his roar)" % id, got, "chained_roar", "boss_roar")
		_expect("the Chained One, %s (the chain)" % id, got, "chain_snap")
	c.h2.act = null
	c.state = "chase"


func _stoker() -> void:
	var s = _first("stoker")
	if s == null:
		_line(false, "no Stoker on floor 3")
		return
	s.state = "sleep"
	var got := _heard(func(): M._monsters.wake(s))
	_expect("the Stoker woken", got, "stoker_roar")
	await _wait(2.8)
	got = _heard(func(): s.damage(maxf(1.0, s.max_life * 0.05), "phys", true, false, [], false, false, 0))
	_expect("the Stoker struck hard", got, "stoker_hurt")
	got = _heard(func(): s.damage(s.life + 10.0, "phys", true, false, [], false, false, 0))
	_expect("the Stoker killed", got, "stoker_death")


## A kind's act `id` begun, then played over its moment `at` (act1.gd start_act, acting).
func _act(m, id: String, at: float) -> Dictionary:
	var A: Array = m.h2.acts()
	var i := -1
	for k in A.size():
		if A[k]["id"] == id:
			i = k
	if i < 0:
		return {"missing": 1}
	return _heard(func():
		m.h2.start_act(m, A, i, h)
		m.h2.acting(m, A[i], maxf(0.0, at - 0.01), at + 0.01, 0.02, h))


func _golem() -> void:
	var g = _first("qgolem")
	if g == null:
		_line(false, "no Quarry Golem on floor 6")
		return
	g.world = h.world + Vector2(5.0, 0.0)
	var Q = g.h2
	var got := _act(g, "qgolem:hammer", float(Q.HAMMER["hit"]))
	_expect("the Quarry Golem's hammer", got, "golem_hammer", "slam")
	got = _act(g, "qgolem:boulder", float(Q.BOULDER["aim"]))
	_expect("the Quarry Golem's boulder", got, "golem_boulder")
	Q.act = null
	g.state = "recover"
	g._t = 1e9


func _stag() -> void:
	var s = _first("stag")
	if s == null:
		_line(false, "no Hollow Stag on floor 9")
		return
	s.world = h.world + Vector2(5.0, 0.0)
	var T = s.h2
	var got := _act(s, "stag:bellow", float(T.BELLOW["roar"]))
	_expect("the Stag's bellow", got, "stag_roar", "boss_roar")
	await _wait(0.2)
	got = _act(s, "stag:close", float(T.CLOSE["roar"]))
	_expect("the Stag closing", got, "stag_roar", "boss_roar")
	T.act = null
	s.state = "recover"
	s._t = 1e9


func _cantor() -> void:
	var c = _first("cantor")
	if c == null:
		_line(false, "no Cantor on floor 8")
		return
	var BS = load("res://scripts/boss_shapes.gd")
	if not BS.CANTOR:
		_line(false, "the Cantor's choir is switched off")
		return
	c.world = h.world + Vector2(6.0, 0.0)
	var node = BS.of(c)
	node.cn = {"risen": false, "choir": [], "spots": [], "next": 0.0, "sang": 0, "rise_t": -1.0}
	var got := _heard(func(): node._cn_rise(c, h))
	_expect("the choir rising", got, "choir_rise", "boss_roar")
	got = _heard(func(): node._cn_copies(c, h))
	_expect("copies torn from the song", got, "choir_copy", "echo")
	var singers: Array = node.cn_singers()
	if singers.is_empty():
		_line(false, "no singers rose")
		return
	singers[0].hurt(1e9)
	got = _heard(func(): node._cn_step(c, 0.01, h))
	_expect("a singer struck down", got, "choir_silent", "echo")
	node._cn_silence()


func _walkways() -> void:
	if M.map.walkways == null:
		_line(false, "floor 10 laid without its walkways")
		return
	var W = M.map.walkways
	# (a spot on a walkway's deck, and one on an island off it)
	var deck := Vector2.INF
	var off := Vector2.INF
	for i in W.of_tile.keys():
		var p := Vector2(i % M.map.w + 0.5, i / M.map.w + 0.5)
		for k in W.of_tile[i]:
			if W.on_walk(k, p, 0.8) and W.on_walk(k, p + Vector2(1.0, 0.0), 0.8) and deck == Vector2.INF:
				deck = p
	for y in M.map.h:
		for x in M.map.w:
			var p := Vector2(x + 0.5, y + 0.5)
			if off == Vector2.INF and M.map.open_at(x, y) and not W.of_tile.has(y * M.map.w + x):
				off = p
	var was: Vector2 = h.world
	h.world = deck
	var on_deck: String = h.step_sound()
	h.world = off
	var on_isle: String = h.step_sound()
	h.world = was
	if on:
		_line(on_deck == "step_wood", "his step on a walkway's boards (%.1f, %.1f): %s" % [deck.x, deck.y, on_deck])
		_line(on_isle == "bog_step", "his step on the fen's ground off them (%.1f, %.1f): %s" % [off.x, off.y, on_isle])
	else:
		_line(on_deck == "step_stone" and on_isle == "step_stone", "OFF: stone on the boards and off them, as before: %s, %s" % [on_deck, on_isle])
	# (and walked: the walk's own steps, along the deck)
	h.world = deck
	h._step_in = 0.0
	var before: Dictionary = S.played.duplicate()
	Input.action_press("move_right")
	await _wait(1.0)
	Input.action_release("move_right")
	var w := int(S.played.get("step_wood", 0)) - int(before.get("step_wood", 0))
	var b := int(S.played.get("bog_step", 0)) - int(before.get("bog_step", 0))
	var st := int(S.played.get("step_stone", 0)) - int(before.get("step_stone", 0))
	if on:
		_line(w + b > 0 and st == 0, "walked a second from the boards: %d on wood, %d in the bog, %d on stone" % [w, b, st])
	else:
		_line(st > 0 and w + b == 0, "walked a second, OFF: %d on stone, none on wood (%d) or bog (%d)" % [st, w, b])
	h.world = was


func _patients() -> void:
	var p = _first("patient")
	if p == null:
		_line(false, "no patient on floor 14")
		return
	p.world = h.world + Vector2(3.0, 0.0)
	p.h2.a1["bfx"] = 1.0
	p.h2.a1["bfy"] = 0.0
	p.h2.a1["lx"] = p.world.x
	p.h2.a1["ly"] = p.world.y
	var got := _act(p, "patient:rise", 0.0)
	_expect("a patient rising from its bed", got, "patient_rise")
	await _wait(0.5)
	got = _act(p, "patient:scream", float(p.h2.SCREAM["hit"]))
	_expect("a patient's scream", got, "patient_scream")
	p.h2.act = null
	p.state = "recover"
	p._t = 1e9


# --- LAST: HIS FALL ---

func _fall() -> void:
	h.life = 1.0
	var got := _heard(func(): h._fall())
	_expect("his fall", got, "death")
