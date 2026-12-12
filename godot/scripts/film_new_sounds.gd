## THE NEW SOUND BATCH'S FILMS FOR HIM (sfx.gd NEW_SOUNDS; docs/mockups/new_sounds/): `--only=newsoundsfilm --part=<part>
## --newsounds=1 --place=<floor>`, run under Godot's movie maker (`--write-movie <file>.avi --fixed-fps 30`), so that what is heard
## is the game's own mix. Each sound made to play in its moment by the game's own code (as check_new_sounds.gd does), a breath
## apart; each moment printed as `FILMCAP <frame> <caption>`, for the caption over it (tools/godot_new_sounds_films.sh).
##   hero1 (floor 1): the plain roll, a critical hit, a level up, his steps on stone. hero2 (floor 10): his steps on a walkway's
##   boards and in the bog, his fall. words (floor 1): Charging, Smoking, Hexing, the word given. choir (floor 8). golem (6), brute
##   (1), chained (3: and the Stoker), stag (9), patient (14). screens (floor 1): the revive, the shop, the lesson, a talent, a tab.
extends RefCounted

const ClassWords := preload("res://scripts/class_words.gd")
const Talents := preload("res://scripts/talents.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var S


## (what has been heard so far, by name: each frame what is new since is printed, FILMSND <frame> <name>, whether the game's
## frame played it or a moment's call between frames did)
var _seen := {}
func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		for k in S.played:
			if int(S.played[k]) > int(_seen.get(k, 0)):
				print("FILMSND %d %s" % [Engine.get_frames_drawn(), k])
		_seen = S.played.duplicate()


func _cap(text: String) -> void:
	print("FILMCAP %d %s" % [Engine.get_frames_drawn(), text])


## A moment: its caption, the game's code that plays it, and `after` seconds to see and hear it.
func _moment(text: String, fn: Callable, after := 2.0) -> void:
	_cap(text)
	fn.call()
	await _wait(after)


func _first(kind: String):
	var best = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.kind == kind:
			if best == null or o.world.distance_to(h.world) < best.world.distance_to(h.world):
				best = o
	return best


## Every monster but `keep` put to sleep far off, out of the picture.
func _clear(keep: Array) -> void:
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not keep.has(o):
			o.world = Vector2(-400, -400)
			o.state = "sleep"
			o.speed = 0.0
			o._cd = 1e9
			o._place()


## A monster held beside him: awake, still, its blows held back.
func _hold(m, at: Vector2) -> void:
	m.world = at
	m.max_life = maxf(m.max_life, 100000.0)
	m.life = m.max_life
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9
	m.speed = 0.0
	m._place()


func _walk(way: Vector2, secs: float) -> void:
	var s: Vector2 = Iso.to_screen(way.x, way.y).normalized()
	h.auto_dir = s
	await _wait(secs)
	h.auto_dir = Vector2.ZERO


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	S = main.sfx
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	M.loot.taught = true
	h.walked = 100000.0
	h.max_life = 5000.0
	h.life = h.max_life
	# (the music off, that what is heard is the sounds: the films are of them)
	for b in AudioServer.bus_count:
		var bn := str(AudioServer.get_bus_name(b))
		if not bn in ["Master", "Effects", "Voices"]:
			AudioServer.set_bus_mute(b, true)
			print("FILM muted bus %s" % bn)
	# (and the music player itself, wherever it plays)
	if M.get("music") != null and M.music.has_method("stop"):
		M.music.stop()
	await _wait(3.0)
	match M._arg("part"):
		"hero1":
			await _hero1()
		"hero2":
			await _hero2()
		"words":
			await _words()
		"choir":
			await _choir()
		"golem":
			await _golem()
		"brute":
			await _brute()
		"chained":
			await _chained()
		"stag":
			await _stag()
		"patient":
			await _patient()
		"screens":
			await _screens()
	await _wait(1.0)
	_cap("END")


func _hero1() -> void:
	var m = _first("skeleton") if _first("skeleton") != null else _first("brute")
	_clear([m])
	if m != null:
		_hold(m, h.world + Vector2(1.3, 0.0))
	await _wait(1.0)
	if h.roll == null:
		h.roll = preload("res://scripts/roll.gd").new(h)
		h.roll.make_fx()
	await _moment("The roll: roll_tumble", func(): h.roll._begin(h.world + Vector2(0.0, 3.0), Vector2(0, 1)), 2.0)
	if m != null:
		_hold(m, h.world + Vector2(1.3, 0.0))
		await _wait(0.5)
		await _moment("A critical hit: crit", func(): h.hit_monster(m, 0, 1.0, false, true), 2.0)
	await _moment("Level up: level_up (silent before)", func(): M.loot.gain_xp(M.loot.xp_to_next(M.loot.level) + 1.0), 2.5)
	_cap("Footsteps on stone: step_stone (as before)")
	await _walk(Vector2(1, 0), 3.0)


func _hero2() -> void:
	_clear([])
	var W = M.map.walkways
	var deck := Vector2.INF
	if W != null:
		for i in W.of_tile.keys():
			var p := Vector2(i % M.map.w + 0.5, i / M.map.w + 0.5)
			for k in W.of_tile[i]:
				if deck == Vector2.INF and W.on_walk(k, p, 0.8) and W.on_walk(k, p + Vector2(2.5, 0), 0.8):
					deck = p
	if deck != Vector2.INF:
		h.world = deck
		await _wait(1.0)
		_cap("Footsteps on the walkway's boards: step_wood")
		await _walk(Vector2(1, 0), 3.0)
	# (off the boards onto the fen's ground: the nearest open tile no walkway touches)
	var off := Vector2.INF
	var bd := INF
	for y in M.map.h:
		for x in M.map.w:
			if M.map.open_at(x, y) and (W == null or not W.of_tile.has(y * M.map.w + x)):
				var ok := true
				for dx in range(-3, 4):
					if not M.map.open_at(x + dx, y):
						ok = false
				var p := Vector2(x + 0.5, y + 0.5)
				if ok and p.distance_to(h.world) < bd:
					bd = p.distance_to(h.world)
					off = p
	if off != Vector2.INF:
		h.world = off - Vector2(3.0, 0.0)
		await _wait(1.0)
		_cap("Footsteps in the bog: bog_step")
		await _walk(Vector2(1, 0), 3.0)
	await _wait(0.5)
	h.life = 1.0
	await _moment("His fall: death (under his cry)", func(): h._fall(), 3.0)


func _words() -> void:
	var cw = h.cw
	var r: Dictionary = h.loadout.r(0)
	var m = _first("skeleton")
	var f = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o != m and not o.boss and not o.def.get("ranged", false):
			f = o
			break
	_clear([m, f])
	_hold(m, h.world + Vector2(3.0, 0.0))
	if f != null:
		_hold(f, h.world + Vector2(0.0, -5.0))
	await _wait(1.0)
	r["charge"] = 0.25
	await _moment("Charging, his lunge: lunge_charge", func(): cw.begin(0, m.world), 2.0)
	_hold(m, h.world + Vector2(1.2, 0.0))
	r["momentum"] = 0.3
	await _moment("Charging behind, Momentum: momentum_on", func(): cw.used(0), 1.6)
	await _moment("Momentum's Stagger: stagger_hit", func(): cw.struck(m, 0, r), 1.8)
	r["smoke"] = 0.4
	cw.smoked.erase(m.get_instance_id())
	await _moment("Smoking, one smoked: smoke_puff", func(): cw.struck(m, 0, r), 1.8)
	cw.smoked[m.get_instance_id()] = {"m": m, "t": 3.0, "k": 1.0}
	await _moment("A smoked blow misses him: smoke_miss", func(): h._hurt_by(10.0, "phys", [], {}, m, m.world, false, 1.0, 1.0), 1.8)
	cw.smoked.clear()
	r["smoke_cloud"] = 4.0
	await _moment("Smoking behind, the Smoke Cloud: smoke_cloud", func(): cw.wake(0, h.world + Vector2(2.0, 0.0), 1.0), 2.2)
	cw.clouds.clear()
	cw.blind_t = 0.0
	cw._blind_again = 0.0
	await _moment("A monster's Smoking blinds him: blinded", func(): cw.on_blow(func(w): return 1.0 if w == "smoking" else 0.0), 2.0)
	cw.blind_t = 0.0
	for k in ["charge", "momentum", "smoke", "smoke_cloud"]:
		r[k] = 0.0
	if f != null:
		f.words = ["charging"]
		f.cw_again = 0.0
		f.speed = 1.0
		f.state = "chase"
		await _moment("A monster's Charging lunge: foe_lunge", func(): ClassWords.monster_lunge(f, 0.016, f.world.distance_to(h.world), 1.0, true), 2.0)
		f.words = []
		_hold(f, f.world)
	await _moment("Hexing lands: hex_on", func(): h._tell({"t": "hexOn", "id": m.id, "m": m, "x": m.world.x, "y": m.world.y, "secs": 3.0}), 1.8)
	await _moment("A hexed one struck: hex_flare", func(): h._tell({"t": "hexFlare", "id": m.id, "m": m}), 1.8)
	await _moment("A monster's Hexing on him: hexed", func(): h._tell({"t": "heroHexed", "x": h.world.x, "y": h.world.y, "secs": 2.0}), 2.0)
	ClassWords.bought["tinkerer"] = true
	M.class_words_given.erase("tinkerer")
	await _moment("The Tinkerer's word is yours: word_gift", func(): ClassWords.settle(M), 2.5)


## A kind's act begun and played out by the game, its moment heard as it comes.
func _act(m, id: String) -> void:
	var A: Array = m.h2.acts()
	for k in A.size():
		if A[k]["id"] == id:
			m.h2.start_act(m, A, k, h)
			return


func _golem() -> void:
	var g = _first("qgolem")
	_clear([g])
	h.world = g.world + Vector2(-3.5, 0.5)
	g.state = "chase"
	await _wait(1.0)
	_cap("The Quarry Golem's hammer: golem_hammer")
	_act(g, "qgolem:hammer")
	await _wait(3.0)
	h.world = g.world + Vector2(-5.0, 0.0)
	await _wait(0.5)
	_cap("Its boulder roll: golem_boulder")
	_act(g, "qgolem:boulder")
	await _wait(4.0)


func _brute() -> void:
	var b = _first("brute")
	_clear([b])
	# (where his rush has open floor to run: the first way round him clear for 7 tiles)
	h.world = b.world + Vector2(-4.5, 0.0)
	for k in 16:
		var d := Vector2.RIGHT.rotated(TAU * k / 16.0)
		var ok := true
		for j in range(1, 15):
			var q: Vector2 = b.world + d * (j * 0.5)
			if not M._monsters.clear(q.x, q.y, 0.45):
				ok = false
				break
		if ok:
			h.world = b.world + d * 4.5
			break
	b.state = "chase"
	await _wait(1.0)
	var i := -1
	for k in b._moves.size():
		if b._moves[k]["id"] == "charge":
			i = k
	_cap("The Brute's bull rush: troll_aggro (for the common roar)")
	b._start(i, h, b.world.distance_to(h.world))
	await _wait(3.5)


func _chained() -> void:
	var c = _first("chained")
	var s = _first("stoker")
	_clear([c, s])
	h.world = c.world + Vector2(-4.0, 1.0)
	await _wait(1.0)
	for id in ["breakL", "breakBall"]:
		for k in c.h2.ACTS.size():
			if c.h2.ACTS[k]["id"] == id:
				_cap("The Chained One tears free: chained_roar + chain_snap")
				c.h2._start(c, k, h)
		await _wait(3.0)
	if s != null:
		h.world = s.world + Vector2(-3.5, 0.0)
		s.state = "sleep"
		await _wait(1.0)
		await _moment("The Stoker wakes: stoker_roar", func(): M._monsters.wake(s), 2.5)
		await _moment("The Stoker struck hard: stoker_hurt", func(): s.damage(maxf(1.0, s.max_life * 0.06), "phys", true, false, [], false, false, 0), 2.0)
		await _moment("The Stoker dies: stoker_death", func(): s.damage(s.life + 10.0, "phys", true, false, [], false, false, 0), 3.0)


func _stag() -> void:
	var s = _first("stag")
	_clear([s])
	h.world = s.world + Vector2(-6.0, 0.0)
	await _wait(1.0)
	_cap("The Hollow Stag's bellow: stag_roar (for the common roar)")
	_act(s, "stag:bellow")
	await _wait(3.0)
	_cap("The Stag closing: stag_roar")
	_act(s, "stag:close")
	await _wait(3.0)


func _patient() -> void:
	var p = _first("patient")
	_clear([p])
	h.world = p.world + Vector2(-3.0, 0.0)
	await _wait(1.0)
	p.h2.a1["bfx"] = 1.0
	p.h2.a1["bfy"] = 0.0
	p.h2.a1["lx"] = p.world.x
	p.h2.a1["ly"] = p.world.y
	_cap("A patient rises from its bed: patient_rise")
	_act(p, "patient:rise")
	await _wait(3.0)
	_cap("Its scream: patient_scream")
	_act(p, "patient:scream")
	await _wait(2.5)


func _choir() -> void:
	var c = _first("cantor")
	_clear([c])
	h.world = c.world + Vector2(-4.0, 0.0)
	c.state = "recover"
	c._t = 1e9
	c._cd = 1e9
	c.speed = 0.0
	await _wait(1.0)
	var BS = load("res://scripts/boss_shapes.gd")
	var node = BS.of(c)
	node.boss = c
	node.cn = {"risen": false, "choir": [], "spots": [], "next": 0.0, "sang": 0, "rise_t": -1.0}
	await _moment("The Cantor calls up his choir: choir_rise", func(): node._cn_rise(c, h), 3.5)
	for o in node.cn_singers():
		o.speed = 0.0
		o._cd = 1e9
	await _moment("Copies torn out of the song: choir_copy", func(): node._cn_copies(c, h), 2.5)
	var singers: Array = node.cn_singers()
	if not singers.is_empty():
		_cap("A singer struck down: choir_silent")
		singers[0].hurt(1e9)
		node._cn_step(c, 0.01, h)
		await _wait(2.5)
	node._cn_silence()


func _screens() -> void:
	_clear([])
	var rv = preload("res://scripts/ad_revive.gd").new()
	rv.main = M
	rv.hud = M._hud
	M.add_child(rv)
	await _moment("The revive's question: revive_offer", func(): rv._ask(), 2.0)
	rv.state = ""
	M.get_tree().paused = false
	_cap("Up again: revive_rise; its wards going out: ward_tick")
	rv._burst(h)
	rv.shield_t = rv.SHIELD
	await _wait(3.5)
	rv.queue_free()
	var cc = preload("res://scripts/class_cards.gd").new()
	cc.sfx = S
	await _moment("A hero bought (or restored): hero_unlock", func(): cc._on_bought("brawler"), 2.2)
	await _moment("The store not reached, or nothing to restore: store_fail", func(): cc._on_shop_changed({"why": "The store can't be reached right now.", "said": ""}), 1.8)
	cc.free()
	M._inv.toggle()
	await _wait(0.8)
	M._inv._page = "gear"
	await _moment("A tab turned: page_turn", func(): M._inv._press("tab", "attacks"), 1.6)
	M.loot.points = maxi(M.loot.points, 5)
	M.loot.level = maxi(M.loot.level, 30)
	var id := ""
	for tl in Talents.tree(h.cls)["talents"]:
		var t: String = tl["id"]
		if id == "" and Talents.ported(h.cls, t) and not h.talents.has(t) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, t) == "":
			id = t
	M._inv._press("tab", "talents")
	await _wait(0.8)
	if id != "":
		await _moment("A talent taken: talent_take", func(): M._inv._tal_press("tal_take", id), 1.8)
	M.loot.burn_tut = "due"
	M._inv._bt._heard = "none yet"
	M._inv._page = "attacks"
	_cap("The burn lesson's step: tut_step")
	M._inv.queue_redraw()
	await _wait(2.0)
	M._inv.toggle()
