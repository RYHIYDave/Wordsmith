## A MINUTE OF THE GLADIATOR, before and after a change of his rules (`--only=heroes6 --heroes6=1 --heroesfirst=gladiator --cls=gladiator --part=minute [--arm=two] [--secs=60] [--seed=1] [--vs=crowd,one,boss]`).
## The same hand every time: it goes to the nearest, taps as long as somebody is in reach, gives the hold as soon as his hold is worth it (the favour full; since the crowd arms him: a weapon on him); with `--swipe=1` his
## big move too, charged to the end, each time it is ready (the same before and after, and most of the scatter). No words, no talents, no luck. Three meetings: a crowd of eight round him, three of them in reach, one alone, a boss. Nobody dies of it: what
## they lose is counted and given back.
##   MINUTE <way> <whom>: how many blows of 100% he dealt in a minute, and how much of it came from the tap, the hold, the swipe; how often he held, and with what.
extends "res://scripts/check_heroes6.gd"

var _by := [0.0, 0.0, 0.0]
var _used := {}


## `--part=smear [--arm=two]`, with a screen: four blows at one who stands there, and for each picture DRAWN from a blow's landing on: the picture of him, whether the game holds, how strong the smear
## is (SMEAR lines); <dir>/smear_<blow>_<n>.png. It must fade on while the game holds still.
func _smear() -> void:
	await _at("gladiator")
	K = h.kit
	Arms.arm(M.loot, "two" if M._arg("arm") == "two" else "shield")
	h.dress(M.loot.gear["mainhand"], M.loot.gear["offhand"])
	await _fresh()
	h.unhurt = true
	var m = _foe(Vector2(1.5, 0.0))
	m.def["range"] = 0.0
	h.fx.film_step = 1.0 / 30.0
	var said := {}
	var wrong := 0
	for k in 300:
		h.world = home
		h.touch_aim = {0: m.world}
		h.auto_attack = true
		m.world = home + Vector2(1.5, 0.0)
		await RenderingServer.frame_post_draw
		var now: Dictionary = h.first.now
		var of := str(now.get("name", ""))
		if not of.begins_with("tap") or said.size() > 3 and not said.has(of):
			continue
		var i := int(now["i"])
		if i < 8 or i > 11 or (said.get(of, []) as Array).size() >= 7 or said.has(of) and i < int(said[of][-1][0]):
			continue
		var a = h.first._air
		var on: float = a.modulate.a if a != null and a.visible else 0.0
		said.get_or_add(of, []).append([i, h.fx.freeze > 0.0, snappedf(on, 0.01), [a.texture, a.offset] if on > 0.0 else null])
		# (taken where it stands: no picture drawn meanwhile)
		M.get_viewport().get_texture().get_image().save_png("%s/smear_%s_%d.png" % [dir, of, said[of].size()])
	for of in said:
		var held: Array = said[of].filter(func(q): return q[1])
		# (weaker, or its next picture)
		var ok: bool = held.size() < 2 or float(held[-1][2]) < 1.0 or held[-1][3] != held[0][3]
		wrong += 0 if ok else 1
		print("SMEAR %s %s: %s" % ["OK" if ok else "WRONG", of, ", ".join(said[of].map(func(q): return "%d%s %.1f%s" % [q[0], " held" if q[1] else "", q[2], "" if q[3] == null or q[3] == said[of][0][3] else " (2nd)"]))])
	print("SMEAR DONE %d wrong" % wrong)


func _minute() -> void:
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 1)
	await _at("gladiator")
	# (`--rules=old`: the three steps of Showstopper as they were, in the same pictures)
	if M._arg("rules") == "old":
		h.kit = load("res://scripts/heroes/gladiator.gd").new(h)
		M._kit_look()
	K = h.kit
	Arms.arm(M.loot, "two" if M._arg("arm") == "two" else "shield")
	h.dress(M.loot.gear["mainhand"], M.loot.gear["offhand"])
	await _fresh()
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 60.0
	for whom in (str(M._arg("vs")) if M._arg("vs") != "" else "crowd,one,boss").split(","):
		seed(int(M._arg("seed")) if M._arg("seed") != "" else 1)
		await _meet(whom, secs)


func _meet(whom: String, secs: float) -> void:
	await _fresh()
	h.unhurt = true
	# (a blow he takes costs favour: how many a hand takes is its own, and left out)
	K.N = K.N.duplicate()
	K.N["cost"] = 0.0
	var all: Array = []
	# (each has a place of its own that it walks back to, two tiles a second, whenever it was moved off it and can walk: the same crowd for every set of rules)
	var places := {}
	for q in {"crowd": [[1.4, 0.0], [1.6, 35.0], [1.7, -35.0], [2.4, 10.0], [2.7, 80.0], [2.7, -80.0], [3.6, 25.0], [4.2, -20.0]], "one": [[1.5, 0.0]], "boss": [[2.2, 0.0]]}[whom]:
		var m = _foe(Vector2.from_angle(deg_to_rad(q[1])) * float(q[0]))
		m.def["range"] = 0.0
		if whom == "boss":
			m.boss = true
			m.waits = false
			m.r = 1.1
		places[m] = home + Vector2.from_angle(deg_to_rad(q[1])) * float(q[0])
		m.world = places[m]
		all.append(m)
	_by = [0.0, 0.0, 0.0]
	_used = {}
	var was := {}
	for m in all:
		was[m] = m.life
	var t := 0.0
	var holds := 0
	var styl: int = K.stylish
	K.hold_for = 2.45
	while t < secs:
		var near = null
		for m in all:
			if near == null or m.world.distance_to(h.world) - m.r < near.world.distance_to(h.world) - near.r:
				near = m
		var far: float = near.world.distance_to(h.world) - near.r
		h.auto_attack = false
		h.auto_whirl = false
		h.auto_dir = Vector2.ZERO
		# (always at the same one, the foremost: what the others get of it is the move's own)
		h.touch_aim = {0: all[0].world, 1: all[0].world}
		var big: bool = h.big != null and h.big.active()
		# (he stands where he stood: a step forward with each blow would carry him into the thick of them, one time more than another)
		if not big and h.alive:
			h.world = home
			h._place()
		if not big and h.alive:
			if _worth(all, far) and K.windup.is_empty() and (K.attack.is_empty() or int(K.attack["skill"]) != 1):
				h.auto_whirl = true
				holds += 1
				_used[_what()] = int(_used.get(_what(), 0)) + 1
			elif M._arg("swipe") == "1" and float(h.loadout.r(2)["cooldown"]) > 0.0 and K.charges[2] > 0 and far < 2.5 and t < secs - 4.0:
				h.auto_lunge = near.world
			elif far < 1.7:
				h.auto_attack = true
			else:
				h.auto_attack = true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.mana = h.max_mana
		for m in all:
			if not is_instance_valid(m):
				continue
			m.speed = 0.0
			m._cd = 1e9
			if m.boss:
				m.waits = false
			if m.stun_t <= 0.0 and m.stagger_t <= 0.0 and m.thrown.is_empty():
				m.world = m.world.move_toward(places[m], 2.0 * M.get_process_delta_time())
			var lost: float = float(was[m]) - m.life
			if lost > 0.0:
				_by[_of_now()] += lost
				m.life = was[m]
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO
	var one := _one(0)
	var sum: float = (_by[0] + _by[1] + _by[2]) * 60.0 / secs / one
	print("MINUTE %s %s: %.1f blows of 100%% in a minute (taps %.1f, hold %.1f, swipe %.1f); %d holds %s, %d stylish" % [K.arms(), whom, sum, _by[0] * 60.0 / secs / one, _by[1] * 60.0 / secs / one, _by[2] * 60.0 / secs / one, holds, _used, K.stylish - styl])


## Which move the harm of this moment is of: his big one while he is at it; the hold as long as anything of it is on its way; else the tap.
func _of_now() -> int:
	if h.big != null and h.big.active() or not K.discs.is_empty():
		return 2
	if K.has_method("holds_on") and K.holds_on():
		return 1
	return 1 if not K.attack.is_empty() and int(K.attack["skill"]) == 1 else 0


func _what() -> String:
	return str(K.arena) if K.get("arena") != null else "finish"


func _worth(all: Array, far: float) -> bool:
	if K.get("arena") != null:
		return K.arena != "" and far < 4.0
	return K.is_full() and far < 2.0 and all.size() > 0
