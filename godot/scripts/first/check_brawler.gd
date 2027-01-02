## THE BRAWLER'S MUAY THAI HELD TO HIS PICKS (`--only=firstown --of=brawler --heroesfirst=1`, tools/first/game.sh): heroes/brawler6.gd and his new figure in the running game. A line each: CHECK nn OK or WRONG.
##   the rows: four taps, three holds, every mix; each blow shown in its own pictures, at the rules' own moment;  nobody is moved by a hit;  each blow reaches as far as it is drawn;
##   the Side Kick against the leap it takes the place of, one enemy and a crowd;  Fist Flurry's stop and its uppercut;  his cards.
extends "res://scripts/film_twelve.gd"

const First := preload("res://scripts/first/first.gd")
const B6 := preload("res://scripts/heroes/brawler6.gd")
var _said := 0
var _wrong: Array = []
var K


func _line_(ok: bool, what_: String) -> void:
	_said += 1
	if not ok:
		_wrong.append(_said)
	print("CHECK %02d %s: %s" % [_said, "OK" if ok else "WRONG", what_])


func _still() -> void:
	h.life = h.max_life
	h.mana = h.max_mana
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead:
			m._cd = 1e9


func _empty() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	K._clear_own()
	K.r5_n = 0
	K.r5_last = ""
	K.r5_done = false
	h.auto_dir = Vector2.ZERO
	h.touch_aim = {}


func _stood(at: Vector2):
	var m = M._monsters.call_up("skeleton", at, 900 + _n, Vector2(-1, 0))
	_n += 1
	m.world = at
	m._place()
	m.max_life = 1.0e7
	m.life = m.max_life
	m.speed = 0.0
	m.seen = true
	foes_.append(m)
	return m


## He plays `row` ("t", "h") at one who stands `far` tiles before him: [the moves as the rules had them, pictures beside the rules' own, how far the struck one was moved].
func _rowed(row: String, far: float, room: Vector2) -> Dictionary:
	_empty()
	h.world = room
	h._place()
	h._turn(Vector2(1, 0))
	await _play(1.3)
	var m = _stood(room + Vector2(far, 0))
	await _play(0.1)
	var out := {"ids": [], "off": [], "moved": 0.0, "lists": []}
	var i := 0
	var t := 0.0
	var idle := 0.0
	var at0: Vector2 = m.world
	var plays: int = K._plays
	while t < 12.0 and idle < 0.5:
		h.touch_aim = {0: m.world, 1: m.world}
		if i < row.length() and K.queue.size() + K._waiting.size() < 2:
			h.auto_attack = row[i] == "t"
			h.auto_whirl = row[i] == "h"
			i += 1
		await M.get_tree().process_frame
		h.auto_attack = false
		h.auto_whirl = false
		await M.get_tree().process_frame
		t += 2.0 * M.get_process_delta_time()
		idle = idle + 2.0 * M.get_process_delta_time() if K.mv.is_empty() and i >= row.length() else 0.0
		if not K.mv.is_empty():
			if K._plays != plays:
				plays = K._plays
				out["ids"].append(K.mv["id"])
			var now: Dictionary = h.first.now
			var name_: String = now["name"]
			if not out["lists"].has(name_):
				out["lists"].append(name_)
			if name_ != str(K.mv["id"]) and not name_.contains("_from_"):
				out["off"].append("%s in %s" % [K.mv["id"], name_])
			elif absi(int(now["i"]) - floori(float(K.mv["f"]))) > 1:
				out["off"].append("%s %d/%d" % [name_, now["i"], floori(float(K.mv["f"]))])
		out["moved"] = maxf(out["moved"], m.world.distance_to(at0))
	return out


## Blow `id` by itself at those who stand where `at` says: what each of them loses (in hits).
func _alone(id: String, at: Array, room: Vector2) -> Array:
	_empty()
	h.world = room
	h._place()
	h._turn(Vector2(1, 0))
	K._fights()
	for p in at:
		_stood(room + p)
	await M.get_tree().process_frame
	# (no luck in it)
	h.stats["crit_chance"] = 0.0
	h.stats["dmg_min"] = (float(h.stats["dmg_min"]) + float(h.stats["dmg_max"])) / 2.0
	h.stats["dmg_max"] = h.stats["dmg_min"]
	K.queue = [{"id": id, "globe": -1, "b5": true, "k": 3, "last": true, "tx": room.x + 2.0, "ty": room.y, "aimed": true}]
	K._start()
	var t := 0.0
	while not K.mv.is_empty() and t < 4.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	var one: float = h.avg_hit(1, 1.0)
	return foes_.map(func(m): return snappedf((m.max_life - m.life) / one, 0.01))


func run(main, hero, d: String) -> void:
	seed(20270101)
	RenderingServer.render_loop_enabled = false
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor4", "start")
	await M._wait(1.4)
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	who = "brawler"
	side = Vector2(1, 0)
	await ready(who, [])
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	h.talents_changed()
	h.arm()
	M._touch.set_process(false)
	h.unhurt = true
	K = h.kit
	var room := _place()
	M.get_tree().process_frame.connect(_still)
	await _play(0.5)
	_line_(First.on("brawler") and B6.on() and h.first != null and h.first.shows(), "his new figure is there and his rules with it")
	# --- his wraps with a name of their own, on the floor and in the bag; his card (`--part=looks`: pictures in --shots)
	if M._arg("part") == "looks":
		RenderingServer.render_loop_enabled = true
		const Skins := preload("res://scripts/skins.gd")
		h.world = room
		h._place()
		h._turn(Vector2(1, 0))
		for u in [""] + Skins.OF_UNIQUE["brawler"].keys():
			# (held as the bag holds it: main.gd asks it every frame, hero.gd dress)
			if u != "":
				M.loot.gear["mainhand"] = {"slot": "mainhand", "rarity": 3, "unique": u, "icon": "", "name": u, "affixes": [], "level": 1}
			else:
				M.loot.gear["mainhand"] = null
			var look: String = Skins.worn("brawler", M.loot.gear.get("mainhand"), "").get("group", "")
			await _play(0.5)
			_line_(h.first != null and h.first.shows() and h.first.skin == look, "%s: shown new, his wraps %s" % [u if u != "" else "plain", h.first.file.d["inks"].size()])
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/look_%s.png" % [dir, u if u != "" else "plain"])
			if u == "" or look == "brawler-lastround":
				M._inv.toggle()
				await M._wait(0.6)
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_png("%s/bag_%s.png" % [dir, u if u != "" else "plain"])
				M._inv.toggle()
				await M._wait(0.3)
		# (the cards hold the game still: what waits here waits on the tree's own pictures)
		M.process_mode = Node.PROCESS_MODE_ALWAYS
		var cc = M.cards_up("floor1")
		cc.process_mode = Node.PROCESS_MODE_ALWAYS
		for i in 30:
			await M.get_tree().process_frame
		cc.chosen = "brawler"
		for i in 40:
			await M.get_tree().process_frame
		print("CHECK his card's pictures are %s" % cc._art["brawler"])
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/cards.png" % dir)
		M.get_tree().quit()
		return
	# --- him struck, fallen and lying, and his blows with a word before them (`--part=falls`: pictures in --shots)
	if M._arg("part") == "falls":
		RenderingServer.render_loop_enabled = true
		h.world = room
		h._place()
		h._turn(Vector2(1, 0))
		await _play(0.5)
		h.loadout.set_level(20, true)
		for i in 3:
			h.loadout.put(i, "front", "fire")
		h.talents_changed()
		h.arm()
		for id in ["jab", "elbow", "spinkick"]:
			await _alone(id, [Vector2(1.6, 0)], room)
			K.queue = [{"id": id, "globe": -1, "b5": true, "k": 3, "last": true, "tx": room.x + 2.0, "ty": room.y, "aimed": true}]
			K._start()
			var n := 0
			var hit: int = int(K.R[id]["strike"]["at"])
			while n < 90 and (K.mv.is_empty() or float(K.mv["f"]) < hit + 1.5):
				await M.get_tree().process_frame
				n += 1
			print("CHECK the word before his blow: %s" % h.loadout.r(0)["element"])
			await _shot("fire_%s" % id)
			await _play(1.0)
		for i in 3:
			h.loadout.take(i, "front", 0)
		h.arm()
		_empty()
		for k in 3:
			var way: Vector2 = [Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0)][k]
			h.world = room
			h._place()
			h._turn(way)
			h.alive = true
			await _play(0.8)
			h.unhurt = false
			h.life = h.max_life
			h.scene_on = false
			h.scene_after = 0.0
			h.hurt(h.max_life * 0.2, true)
			await _play(0.1)
			await _shot("struck_%d" % k)
			_line_(str(h.first.now.get("name", "")).begins_with("struck"), "struck he is shown in %s" % h.first.now.get("name", "his old pictures"))
			await _play(1.0)
			h._fall("check")
			for j in 4:
				await _play([0.3, 0.4, 0.8, 0.5][j])
				await _shot("fall_%d_%d" % [k, j])
				if j == 2:
					_line_(not h.alive and h.first.now.get("name", "") == "fall" and h._sprite.modulate.a > 0.9, "fallen he lies there in %s" % h.first.now.get("name", "his old pictures"))
			await _play(1.0)
			if M._arg("one") != "":
				break
		M.get_tree().quit()
		return
	# --- the rows (`--part=rows`, or the rest)
	var rows: bool = M._arg("part") != "rest"
	var rest: bool = M._arg("part") != "rows"
	for q in [] if not rows else [["tttt", ["jab", "cross", "hook", "elbow"]], ["hhh", ["roundkick", "push", "spinkick"]], ["ttttt", ["jab", "cross", "hook", "elbow", "jab"]], ["tth", ["jab", "cross", "spinkick"]], ["thtt", ["jab", "push", "elbow", "elbow"]],
			["httt", ["roundkick", "elbow", "hook", "elbow"]], ["hhtt", ["roundkick", "push", "elbow", "elbow"]], ["ttth", ["jab", "cross", "hook", "spinkick"]]]:
		var r := await _rowed(q[0], 1.5, room)
		_line_(r["ids"] == q[1] and r["off"].is_empty() and r["moved"] < 0.02, "%s: %s%s; the struck one moved %.2f tiles; shown in %s" % [q[0], r["ids"], "" if r["ids"] == q[1] else " (wanted %s)" % [q[1]], r["moved"], r["lists"] if r["off"].is_empty() else "WRONG PICTURES %s" % [r["off"].slice(0, 6)]])
	# --- the talents' own last blows
	for q in [] if not rows else [["tth", "vjumpknee", ["jab", "cross", "knee"]], ["hhh", "vjumpknee", ["roundkick", "push", "knee"]], ["hhh", "vleapkick", ["roundkick", "push", "spinkickClose"]], ["tttt", "vuppercut", ["jab", "cross", "hook", "uppercut"]]]:
		h.talents = [q[1]]
		h.talents_changed()
		var r := await _rowed(q[0], 1.5, room)
		_line_(r["ids"] == q[2] and r["off"].is_empty(), "%s with %s: %s%s; shown in %s" % [q[0], q[1], r["ids"], "" if r["ids"] == q[2] else " (wanted %s)" % [q[2]], r["lists"]])
	h.talents = []
	h.talents_changed()
	# --- how far each reaches
	var rules: Dictionary = h.first.file.d["more"]["rules"]
	for id in rules if rest else {}:
		if not K.R.has(id):
			continue
		var drawn: float = rules[id]["reach"]
		var near: float = float((await _alone(id, [Vector2(drawn + 0.1 + 0.3, 0)], room))[0])
		var r_: float = foes_[0].r
		var in_: float = float((await _alone(id, [Vector2(drawn + r_, 0)], room))[0])
		var out_: float = float((await _alone(id, [Vector2(drawn + r_ + 0.35, 0)], room))[0])
		_line_(in_ > 0.0 and out_ == 0.0, "%s is drawn %.2f tiles far: one whose edge is there is struck (%.2f hits), one 0.35 further is not (%.2f) [%.2f]" % [id, drawn, in_, out_, near])
	if not rest:
		print("CHECK %d of %d right%s" % [_said - _wrong.size(), _said, "" if _wrong.is_empty() else ", WRONG: %s" % [_wrong]])
		M.get_tree().quit()
		return
	# --- the Side Kick and the leap
	var crowd: Array = [Vector2(1.1, 0), Vector2(1.7, 0.5), Vector2(1.7, -0.5), Vector2(2.4, 0), Vector2(2.4, 1.0), Vector2(2.4, -1.0), Vector2(3.1, 0.5), Vector2(3.1, -0.5), Vector2(3.8, 0), Vector2(0.4, 1.2), Vector2(0.4, -1.2), Vector2(-1.0, 0)]
	var now1: Array = await _alone("spinkickClose", [Vector2(1.5, 0)], room)
	var nowc: Array = await _alone("spinkickClose", crowd, room)
	First.tried = []
	K._fights()
	var was1: Array = await _alone("spinkickClose", [Vector2(1.5, 0)], room)
	var wasc: Array = await _alone("spinkickClose", crowd, room)
	First.tried = ["brawler"]
	K._fights()
	var sum := func(a: Array) -> float: return a.reduce(func(x, y): return x + y, 0.0)
	_line_(float(now1[0]) >= float(was1[0]) and sum.call(nowc) >= sum.call(wasc), "the Side Kick on one: %.2f hits, the leap %.2f; on a crowd of %d: %.2f, the leap %.2f  (%s / %s)" % [now1[0], was1[0], crowd.size(), sum.call(nowc), sum.call(wasc), nowc, wasc])
	# --- Fist Flurry
	_empty()
	h.world = room
	h._place()
	h._turn(Vector2(1, 0))
	await _play(1.0)
	var m = _stood(room + Vector2(1.2, 0))
	await _play(0.1)
	var at0: Vector2 = m.world
	var seen := {}
	var t := 0.0
	var let := -1.0
	var struck := -1.0
	var life := 0.0
	h.aim_hold.start(Vector2(1, 0), "test")
	while t < 4.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if h.first.shows():
			seen[h.first.now["name"]] = int(seen.get(h.first.now["name"], 0)) + 1
		if let < 0.0 and t > 1.2:
			h.aim_hold.let_go()
			let = t
			life = m.life
		elif let > 0.0 and struck < 0.0 and m.life < life - 0.5 * h.avg_hit(0, 1.0):
			struck = t - let
	print("CHECK flurry: pictures %s, the last blow %.2f s after it is let go, the struck one moved %.2f" % [seen, struck, m.world.distance_to(at0)])
	_line_(seen.has("big_on") and seen.has("big_end") and absf(struck - B6.STOPS) < 0.07, "Fist Flurry is shown in its own pictures, and its uppercut lands after the stop")
	# --- his cards
	const Cards := preload("res://scripts/cards_true.gd")
	var T_ = load("res://scripts/talents.gd")
	var tree: Dictionary = T_._brawler2()
	var old: Array = []
	for x in tree["talents"]:
		var said: String = Cards.talent("brawler", x["id"], x["text"])
		if said.to_lower().contains("leap") or said.contains("Jumping") or said.contains("third") or said.contains("Jab "):
			old.append("%s: %s" % [x["name"], said])
	_line_(old.is_empty(), "no card of his speaks of a leap or of a third punch %s" % [old])
	print("CHECK %d of %d right%s" % [_said - _wrong.size(), _said, "" if _wrong.is_empty() else ", WRONG: %s" % [_wrong]])
	M.get_tree().quit()


func _shot(name_: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name_])
