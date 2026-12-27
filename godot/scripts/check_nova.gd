## THE MAGE'S NOVA (in her small Beam's place): `--only=nova --cls=mage --part=<...> --shots=<dir>`.
##   rules    a save with Beam learned; NOVA on HOLD and its lines; its kind of damage with no word and with each of the five; ten shaping words and ten melds, in front and behind; twenty by touch
##   measure  four enemies round her, half a minute of her Orb and half a minute of her Nova: how much each does a second
##   pics     the ring at its widest with no word, Flame, Frost, Lightning: plain_<k>.png, for tools of one's own to lay together
##   film     the same four, one after the other, at true speed (--write-movie)
extends RefCounted

const Words := preload("res://scripts/words.gd")
const Talents := preload("res://scripts/talents.gd")
var M
var h
var home := Vector2.ZERO
var kind := ""
var n := 0
var bad: Array = []


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("NOVA %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _wait(t: float) -> void:
	await M._wait(t)


func _words(front: Array, behind := []) -> void:
	h.loadout.front[1] = front
	h.loadout.behind[1] = behind
	h.loadout.refresh()


## `k` of them set round her, standing still, each `far` tiles off; the rest of the place gone, she where she began.
func _round(k: int, far: float, life := 1e7) -> Array:
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.queue_free()
	M._monsters.list.clear()
	if M._monsters.horde != null:
		M._monsters.horde.crowds.clear()
	if M.wakes != null:
		M.wakes.list.clear()
	h.kit.clear()
	h.world = home
	h._place()
	var out: Array = []
	for i in k:
		var a := TAU * i / k + 0.5
		var m = M._monsters.call_up(kind, home + Vector2.from_angle(a) * far, 900, Vector2.from_angle(a) * -1.0)
		m.xp = 0
		m.max_life = life
		m.life = life
		m.speed = 0.0
		m.state = "recover"
		m._t = 1e9
		m._cd = 1e9
		out.append(m)
	await _wait(0.15)
	return out


## The most open spot of the floor.
func _open_place() -> Vector2:
	var most := -1
	var out := Vector2.ZERO
	for r in M.map.rooms:
		if str(r["kind"]) == "boss":
			continue
		for x in range(1, int(r["w"]), 2):
			for y in range(1, int(r["h"]), 2):
				var p := Vector2(float(r["x"]) + x, float(r["y"]) + y)
				var k := 0
				# (for the pictures: plain paving, away from the light where she comes in)
				if str(M._arg("part")) in ["pics", "film", "beam"] and p.distance_to(h.world) < 9.0:
					continue
				for a in 16:
					for d in 13:
						var q := p + Vector2.from_angle(a * TAU / 16.0) * d * 0.5
						if not h._clear(q.x, q.y):
							break
						k += 1
				if k > most:
					most = k
					out = p
	return out


func _cast() -> void:
	h.kit.charges[1] = 1
	h.kit.cd[1] = 0.0
	h.mana = 1e6
	h.kit.attack = {}
	h.kit.windup = {}
	h.kit._use_skill(1, h.world + h.face)


func _lost(ms: Array) -> float:
	return ms.reduce(func(a, m): return a + (float(m.max_life) - float(m.life) if is_instance_valid(m) else 0.0), 0.0)


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	var Save := preload("res://scripts/save.gd")
	Save.restore_run(M, M.trial_run("mage", 6))
	M.set_class("mage", false)
	var looks: bool = str(M._arg("part")) in ["pics", "film", "ball", "beam"]
	await M.go_to("floor1" if looks else "floor6", "start")
	await _wait(0.4)
	h.practice = false
	for t in M.find_children("*", "", true, false):
		if t.get_script() == preload("res://scripts/traps.gd"):
			t.set_process(false)
	if M.sight != null:
		M.sight.see_all()
	home = _open_place()
	for m in M._monsters.list:
		if kind == "" and is_instance_valid(m) and not m.dead and not m.boss and not m.elite and M._monsters._plain.has(m.kind) and not bool(m.def.get("ranged", false)):
			kind = m.kind
	if looks:
		kind = "skeleton"
	print("NOVA the kind: ", kind)
	var L = M.loot
	L.level = 30
	h.loadout.set_level(30, true)
	# (without Charged for the pictures: its bolt is no part of her Nova)
	h.talents = ["nova"] if looks else ["charged", "nova"]
	h.talents_changed()
	h.picks["@hold"] = "nova"
	h.swap()
	match str(M._arg("part")):
		"measure":
			# (nothing to look at: unpainted, many times faster; needs --fixed-fps)
			RenderingServer.render_loop_enabled = false
			await _measure()
		"front", "behind", "touch":
			RenderingServer.render_loop_enabled = false
			await call("_" + str(M._arg("part")))
		"pics": await _pics(dir)
		"film": await _film()
		"ball": await _ball(dir)
		"beam": await _beam(dir)
		_:
			RenderingServer.render_loop_enabled = false
			await _rules()
	print("NOVA DONE: %d checks, wrong %s" % [n, str(bad)])


func _rules() -> void:
	# a save with Beam learned
	h.loadout.front[1] = ["fire", null]
	var r := {"cls": "mage", "talents": ["charged", "beam"], "picks": {"@hold": "beam", "@was:beam": "orb"}}
	M.restore_talents(r)
	h.swap()
	_line(h.talents == ["charged", "nova"] and h.loadout.id(1) == "nova" and h.loadout.front[1][0] == "fire" and r["talents"][1] == "beam", "a save with Beam learned: his talents %s, HOLD %s, its word %s, picks %s" % [h.talents, h.loadout.id(1), h.loadout.front[1], h.picks])
	h.move_unlearned("nova")
	h.talents = ["charged"]
	h.talents_changed()
	h.swap()
	_line(h.loadout.id(1) == "orb", "undone: HOLD %s" % h.loadout.id(1))
	h.talents = ["charged", "nova"]
	h.talents_changed()
	h.move_learned("nova")
	_line(h.loadout.id(1) == "nova" and not Words.data()["skills"].has("beam") and not Talents.D["trees"]["mage"]["talents"].any(func(t): return t["id"] == "beam"), "learned: HOLD %s; no small Beam left among the moves or on the tree" % h.loadout.id(1))
	# its kind of damage
	for q in [[], ["fire"], ["frost"], ["lightning"], ["poison"], ["power"]]:
		_words(q + [null], [])
		var ms: Array = await _round(4, 2.0)
		_cast()
		await _wait(0.5)
		var el := str(h.loadout.r(1)["element"])
		var want: String = q[0] if not q.is_empty() and q[0] in ["fire", "frost", "lightning", "poison"] else "phys"
		var all: bool = ms.size() == 4 and ms.all(func(m): return float(m.life) < float(m.max_life))
		var state := {"burn": ms.filter(func(m): return m.burn_t > 0.0).size(), "poison": ms.filter(func(m): return m.poison_n > 0).size()}
		_line(all and el == want and (state["burn"] == 4) == (want == "fire") and (state["poison"] == 4) == (want == "poison"), "%s: four struck %s, its damage %s, %s; it reads \"%s\"" % [q if not q.is_empty() else "no word", all, el, state, h.loadout.r(1)["name"]])
	# one at 3.4 tiles is not struck; Vast reaches him
	_words([null, null])
	var far: Array = await _round(2, 3.7)
	_cast()
	await _wait(0.5)
	var out := _lost(far)
	_words(["vast", null])
	_cast()
	await _wait(0.5)
	_line(out == 0.0 and _lost(far) > 0.0, "at 3.7 tiles: plain %.0f, with Vast %.0f" % [out, _lost(far)])


func _front() -> void:
	await _twenty(0)


func _behind() -> void:
	await _twenty(1)


## Ten shaping words and ten melds on one side.
func _twenty(side: int) -> void:
	var said: Array = []
	var ok := true
	for w in ["swift", "heavy", "twin", "leech", "volatile", "precise", "pulling", "splitting", "piercing", "reaping", "eruption", "avalanche", "thunder", "blight", "scald", "hailstorm", "demolition", "shatter", "nova", "undertow"]:
		_words([w, null] if side == 0 else [null, null], [w, null] if side == 1 else [null, null])
		var ms: Array = await _round(4, 1.8)
		_cast()
		await _wait(0.9)
		var hit: int = ms.filter(func(m): return float(m.life) < float(m.max_life)).size()
		ok = ok and hit == 4
		said.append("%s %d" % [h.loadout.r(1)["name"], roundi(_lost(ms))])
	_line(ok, "%s: %s" % ["in front" if side == 0 else "behind", "; ".join(PackedStringArray(said))])


func _touch() -> void:
	_words([null, null], [null, null])
	var ms: Array = await _round(4, 2.0)
	var used: int = h.uses[1]
	var clock := 100000
	for k in 20:
		h.kit.charges[1] = 1
		h.kit.cd[1] = 0.0
		h.mana = 1e6
		M._touch.fake_now = clock
		var at: Vector2 = M.get_viewport().get_visible_rect().size * Vector2(0.75, 0.6)
		var e := InputEventScreenTouch.new()
		e.index = 0
		e.position = at
		e.pressed = true
		M.get_viewport().push_input(e, true)
		for q in 17:
			await M.get_tree().process_frame
			clock += 33
			M._touch.fake_now = clock
		var u := InputEventScreenTouch.new()
		u.index = 0
		u.position = at
		M.get_viewport().push_input(u, true)
		await _wait(0.5)
		clock += 2000
	_line(h.uses[1] - used == 20 and _lost(ms) > 0.0, "a finger held twenty times: %d Novas, %.0f lost" % [h.uses[1] - used, _lost(ms)])


func _measure() -> void:
	var got := {}
	for id in ["orb", "nova"]:
		h.picks["@hold"] = id
		h.swap()
		_words([null, null], [null, null])
		var ms: Array = await _round(4, 1.4, 1e8)
		h.kit.charges[1] = 1
		h.kit.cd[1] = 0.0
		h.kit.orbs.clear()
		var t := 0.0
		var uses: int = h.uses[1]
		var life0 := _lost(ms)
		while t < 40.0:
			h.mana = 1e6
			if h.kit.charges[1] > 0 and h.kit.windup.is_empty() and h.kit.attack.is_empty():
				h.kit._use_skill(1, h.world)
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		got[id] = (_lost(ms) - life0) / t
		print("NOVA MEASURE %s: %.1f a second on four (%d uses in %.1f s; its card %.0f%%)" % [id, got[id], h.uses[1] - uses, t, float(Words.skill(id)["dmg"]) * 100.0])
	_line(absf(got["nova"] / got["orb"] - 1.0) <= 0.1, "Nova does %.2f of what Orb does a second" % (got["nova"] / got["orb"]))


const FOUR := [["plain", null], ["flame", "fire"], ["frost", "frost"], ["lightning", "lightning"]]


func _pics(dir: String) -> void:
	for q in FOUR:
		_words([q[1], null], [null, null])
		await _round(5, 2.1)
		await _wait(2.5)
		_cast()
		var k := 0
		var seen: int = h.uses[1]
		while h.uses[1] == seen:
			await M.get_tree().process_frame
		for i in 16:
			await RenderingServer.frame_post_draw
			if i in [1, 3, 5, 7, 9, 12]:
				M.get_viewport().get_texture().get_image().save_png("%s/%s_%d.png" % [dir, q[0], i])
			await M.get_tree().process_frame


func _film() -> void:
	for q in FOUR:
		_words([q[1], null], [null, null])
		await _round(5, 2.1)
		await _wait(0.4)
		for k in 2:
			_cast()
			await _wait(1.0)


## Her Ball with no word on it, in flight: is it seen?
func _ball(dir: String) -> void:
	h.talents = ["ball"]
	h.talents_changed()
	h.picks["@tap"] = "ball"
	h.swap()
	h.loadout.front[0] = [null, null]
	h.loadout.refresh()
	await _round(1, 4.0)
	h.face = Vector2(1, 0)
	h.kit._deliver(0, h.world, h.world + Vector2(3, 0), 1.0, true)
	for i in 6:
		await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir + "/ball.png")


## HER BIG BEAM, held with no word on it and with each of the four, her tree full of fire, frost and lightning and FLAME on her TAP: its kind its own word's alone; what it did in the same 1.4 seconds.
func _beam(dir: String) -> void:
	const Mon := preload("res://scripts/monster.gd")
	var had := {}
	for q in [["plain", null], ["plain_path", null], ["flame", "fire"], ["frost", "frost"], ["lightning", "lightning"], ["poison", "poison"], ["eruption", "eruption"]]:
		h.talents = [] if q[0] == "plain" else ["kindling", "searing", "charged"]
		h.talents_changed()
		h.loadout.front[0] = [null if q[0] == "plain" else "fire", null]
		h.loadout.front[2] = [q[1], null]
		h.loadout.refresh()
		await _round(0, 1.0)
		h.stats["crit_chance"] = 0.0
		for x in [2.2, 3.6, 5.0]:
			var m = M._monsters.call_up(kind, home + Vector2(x, 0.0), 900, Vector2(-1, 0))
			m.xp = 0
			m.max_life = 1e7
			m.life = 1e7
			m.speed = 0.0
			m.state = "recover"
			m._t = 1e9
			m._cd = 1e9
		h.face = Vector2(1, 0)
		h.mana = 1e6
		h.kit.charges[2] = 1
		h.kit.cd[2] = 0.0
		await _wait(1.0)
		Mon.trace = {}
		Mon.tracing = true
		h.aim_hold.start(Vector2(5, 0), "test", 5.0)
		await _wait(1.4)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/beam_%s.png" % [dir, q[0]])
		h.aim_hold.let_go()
		Mon.tracing = false
		var by := {}
		for k in Mon.trace:
			if (k as String).begins_with("move"):
				by[k] = roundi(Mon.trace[k])
		had[q[0]] = by.duplicate()
		var want: String = "phys" if q[1] == null else ("fire" if q[1] == "eruption" else str(q[1]))
		var alone: bool = q[1] != null or by.keys().all(func(k): return (k as String).contains("phys"))
		_line(h.big.el == want and alone and not by.is_empty(), "the Beam, %s: its kind %s; done in 1.4 s %s" % [q[0], h.big.el, by])
		h.big.stop()
		await _wait(0.3)
	var a: float = float(had["plain"].get("move 2 phys", 0))
	var b: float = float(had["plain_path"].get("move 2 phys", 0))
	_line(a > 0.0 and absf(b / a - 1.0) < 0.15, "plain as strong whatever her tree is: %d, %d" % [a, b])
