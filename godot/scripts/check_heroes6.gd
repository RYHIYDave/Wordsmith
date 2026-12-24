## THE SIX NEW HEROES, PLAYED (heroes/six.gd): `--only=heroes6 --heroes6=1 --cls=<id> --shots=<dir> --part=<...>`.
##   rules    (each by its own `--cls`) on floor 6, monsters set out by hand: every rule on his cards by itself, a line a rule
##   words    a word in front and behind of each of his three moves: nothing breaks, each does something
##   hands    his big move under a thumb, with one hand, on a pad's rules and by the key; the roll by a swipe
##   finds    of 600 finds his weapon; the shops; another hero's as ever; a piece turned back; his gear page
##   save     each saved, read back, another beside him; the switch off: he lies in the save as he was, his weapon in the stash what it was made of
##   select   the choice of heroes, at a phone's size: free, for sale, bought, saved; thirteen with the Warlock
##   own      a small bake made here, laid out as six_art.gd says, seen in the game with no code
##   stills   what he does, for us: a sheet a hero
##   talents  each talent of his tree alone: what its card says and what the game does
extends RefCounted

const Six := preload("res://scripts/heroes/six.gd")
const Arms := preload("res://scripts/heroes/six_arms.gd")
const Art := preload("res://scripts/heroes/six_art.gd")
const Words := preload("res://scripts/words.gd")
const Save := preload("res://scripts/save.gd")
const Iso := preload("res://scripts/iso.gd")
const Talents := preload("res://scripts/talents.gd")

var M
var h
var K
var dir := ""
var n := 0
var bad: Array = []
var home := Vector2.ZERO
var kind := ""


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("HEROES6 %02d %s: %s" % [n, "OK" if ok else "WRONG", s])
	if not ok and h.blow_log is Array and not h.blow_log.is_empty():
		print("HEROES6    blows on him: ", h.blow_log.map(func(b): return [b["raw"], b["el"], b.get("blocked", false), b.get("by")]).slice(0, 4))


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	if M._touch != null and str(M._arg("part")) != "hands":
		M._touch.set_process(false)
	var part := str(M._arg("part"))
	if has_method("_" + part):
		await call("_" + part)
	print("HEROES6 %s %s DONE: %d lines, %d WRONG %s" % [part, h.cls, n, bad.size(), str(bad) if not bad.is_empty() else ""])


# --- setting out ---

func _at(c: String, floor_n := 6) -> void:
	Save.restore_run(M, M.trial_run(Six.OF[c]["body"][4] if Six.OF.has(c) else c, floor_n))
	M.set_class(c, false)
	if Six.OF.has(c):
		M.loot.gear["mainhand"] = M.loot._starters[c].duplicate(true)
	M.loot.derive()
	h.loadout.set_level(M.loot.level, true)
	await M.go_to("floor%d" % floor_n, "start")
	await M._wait(0.2)
	K = h.kit
	M.trial = floor_n
	h.practice = false
	var best = null
	for r in M.map.rooms:
		if str(r["kind"]) != "boss" and (best == null or float(r["w"]) * float(r["h"]) > float(best["w"]) * float(best["h"])):
			best = r
	home = _open_place(best)
	if M.sight != null:
		M.sight.see_all()
	_clear()


## The most open spot of the floor: nothing in the way of a body within 6 tiles, or as near to that as there is.
func _open_place(_r) -> Vector2:
	var most := -1
	var out := Vector2.ZERO
	for r in M.map.rooms:
		if str(r["kind"]) == "boss":
			continue
		for x in range(1, int(r["w"]), 2):
			for y in range(1, int(r["h"]), 2):
				var p := Vector2(float(r["x"]) + x, float(r["y"]) + y)
				var k := 0
				for a in 16:
					for d in 13:
						var q := p + Vector2.from_angle(a * TAU / 16.0) * d * 0.5
						if not h._clear(q.x, q.y):
							break
						k += 1
				if k > most:
					most = k
					out = p
	print("HEROES6 the place: %d of 208 round it open" % most)
	return out


## Everybody gone, he in the middle, all of his fresh.
func _clear() -> void:
	if kind == "":
		var by := {}
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and not m.boss and not m.elite and M._monsters._plain.has(m.kind) and not bool(m.def.get("ranged", false)):
				by[m.kind] = int(by.get(m.kind, 0)) + 1
		for k in by:
			if kind == "" or by[k] > by[kind]:
				kind = k
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.queue_free()
	M._monsters.list.clear()
	if M.wakes != null:
		M.wakes.list.clear()
	h.world = home
	h._place()
	h.face = Vector2(1, 0)
	h.life = h.max_life
	h.mana = h.max_mana
	h._invuln = 0.0
	h.held = 0.0
	h.frozen_t = 0.0
	h.auto_dir = Vector2.ZERO
	if K != null:
		K.clear()
		K.swing_t = 0.0
		K.blow = -1
		K.since_roll = 99.0
		if K.get("favour") != null:
			K.favour = 0.0
		for i in 3:
			K.charges[i] = K.max_charges[i]
			K.cd[i] = 0.0
		if h.roll != null:
			h.roll.stop()


## A monster of the floor's plainest kind at `off` from him, held where it is; `life` of its own.
func _foe(off: Vector2, life := 1.0e7):
	var spot: Vector2 = M._free_near(home + off)
	var m = M._monsters.call_up(kind, spot, 900, h.world - spot)
	m.xp = 0
	m.max_life = life
	m.life = life
	m.speed = 0.0
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9
	m.def = m.def.duplicate()
	for k in ["armor", "resist"]:
		if m.def.has(k):
			m.def[k] = 0 if not m.def[k] is Dictionary else {}
	return m


func _hit(m) -> float:
	return m.max_life - m.life if is_instance_valid(m) else -1.0


## What 100% of attack damage by move `i` is now, on the average.
func _one(i: int) -> float:
	return h.avg_hit(i, 1.0) / float(K._def(i)["dmg"])


func _share(m, i: int) -> float:
	return _hit(m) / _one(i)


func _press(i: int, at: Vector2) -> void:
	h.touch_aim = {i: at}
	if i == 0:
		h.auto_attack = true
	elif i == 1:
		h.auto_whirl = true
	else:
		h.auto_lunge = at
	await M.get_tree().process_frame


## He does nothing for `secs` (`each`: every frame).
func _go(secs: float, each := Callable()) -> void:
	var t := 0.0
	while t < secs:
		if each.is_valid():
			each.call()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.mana = h.max_mana


## One tap at `at`, seen out.
func _tap(at: Vector2, wait := 0.6) -> void:
	while K.swing_t > 0.0 or not K.windup.is_empty() or not K.attack.is_empty():
		await M.get_tree().process_frame
	await _press(0, at)
	h.auto_attack = false
	await _go(wait)


func _hold(at: Vector2, wait := 0.9) -> void:
	await _press(1, at)
	h.auto_whirl = false
	await _go(wait)


## His big move toward `at`, let go at step `s` (1 to 3).
func _big(at: Vector2, s: int, wait := 1.2) -> void:
	K.hand = ""
	K.hold_for = [0.0, 0.85, 1.65, 2.45][s]
	await _press(2, at)
	await _go(K.hold_for + wait)


func _roll(at: Vector2, wait := 0.4) -> void:
	h.auto_roll = at
	await _go(wait)


## His blows without luck: no critical hits, his weapon always as hard.
func _even() -> void:
	h.stats["crit_chance"] = 0.0
	h.stats["dmg_max"] = h.stats["dmg_min"]
	h.might = 0.0
	for i in 3:
		for side in [h.loadout.front, h.loadout.behind]:
			for k in side[i].size():
				side[i][k] = null
	h.loadout.refresh()


func _fresh() -> void:
	_clear()
	await M.get_tree().process_frame
	_even()
	h.unhurt = false
	h.blow_log = []


func _near(a: float, b: float, by := 0.14) -> bool:
	return absf(a - b) <= maxf(0.02, absf(b) * by)


# --- the rules, each hero's ---

func _rules() -> void:
	var c := str(M._arg("cls"))
	await _at(c)
	_line(h.cls == c and h.loadout.id(0) == Six.moves(c)[0] and h.loadout.id(2) == Six.moves(c)[2], "%s plays: %s, %s, %s; his weapon %s" % [c, h.loadout.id(0), h.loadout.id(1), h.loadout.id(2), M.loot.gear["mainhand"]["name"]])
	# (the same for all: the roll, the charge's steps, its wait, what breaks it)
	await _fresh()
	await _roll(home + Vector2(5, 0))
	_line(_near(h.world.distance_to(home), 3.0, 0.06) and h.roll.rolls >= 1, "SWIPE: a plain roll of %.2f tiles" % h.world.distance_to(home))
	if K.BIG()["kind"] == "charge":
		await _fresh()
		K.hold_for = 99.0
		await _press(2, home + Vector2(5, 0))
		var at: Array = []
		var t := 0.0
		var was := 0
		var longest := -1.0
		while t < 5.0 and longest < 0.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			var s: int = int(K.big.get("step", was)) if K.holding() else was
			if s > was:
				at.append(snappedf(t, 0.01))
				was = s
			if not K.holding():
				longest = t
		_line(at.size() == 3 and _near(at[0], 0.8, 0.08) and _near(at[2], 2.4, 0.05) and _near(longest, 4.0, 0.04), "SWIPE AND HOLD: steps at %s s, goes by itself at %.2f s" % [at, longest])
		_line(_near(K.cd[2], float(h.loadout.r(2)["cooldown"]), 0.12) and K.charges[2] == 0 and _near(float(K._def(2)["cooldown"]), 15.0, 0.001), "its wait counts from there: %.1f s" % K.cd[2])
		await _fresh()
		K.hold_for = 99.0
		await _press(2, home + Vector2(5, 0))
		await _go(1.0)
		h.held = 0.5
		await _go(0.2)
		_line(K.big.is_empty() and K.charges[2] == 0, "grabbed, he loses it, and it is spent")
	await call("_rules_" + c)


func _rules_necromancer() -> void:
	await _fresh()
	var a = _foe(Vector2(1.6, 0.3))
	var b = _foe(Vector2(0.6, 1.7))
	var off = _foe(Vector2(-2.0, 0))
	await _tap(home + Vector2(2, 0))
	_line(_near(_share(a, 0), 0.9) and _near(_share(b, 0), 0.9) and _hit(off) == 0.0, "TAP: %.0f%% and %.0f%% to two in the arc, nothing behind her" % [_share(a, 0) * 100, _share(b, 0) * 100])
	await _fresh()
	for i in 7:
		_foe(Vector2(1.2, -0.9 + 0.3 * i), 1.0)
	await _tap(home + Vector2(2, 0))
	_line(K.dead.size() == 5, "what she kills rises, five at most: 7 killed, %d stand" % K.dead.size())
	var c = _foe(Vector2(2.2, 0))
	await _go(0.4)
	var d0: int = K.dead_strikes
	await _tap(home + Vector2(2, 0))
	_line(K.dead_strikes - d0 == 5 and _near(_share(c, 0), 0.9 + 5 * 0.45), "each strikes when she strikes, for half: %d struck, %.0f%% in all" % [K.dead_strikes - d0, _share(c, 0) * 100])
	var t := 0.0
	K.raise_at(home)
	while not K.dead.is_empty() and t < 9.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_line(_near(t, 6.0, 0.05), "they stand 6 s: the last gone after %.1f" % t)
	await _fresh()
	for i in 3:
		K.raise_at(home + Vector2(-0.5, i * 0.4))
	var e = _foe(Vector2(4.5, 0))
	await _hold(e.world, 1.4)
	_line(K.dead.is_empty() and _near(_share(e, 1), 2.7), "HOLD: three run there and burst, %.0f%% in all" % (_share(e, 1) * 100))
	await _fresh()
	await _hold(home + Vector2(3, 0))
	_line(K.dead.size() == 1, "HOLD with none: one climbs out of the ground")
	for s in 3:
		await _fresh()
		var near = _foe(Vector2(3.0, 0))
		var far = _foe(Vector2([5.0, 7.0, 9.0][s] + 1.6, 0)) if s == 0 else null
		for i in 2:
			K.raise_at(home)
		await _big(home + Vector2(5, 0), s + 1, 1.8)
		var want: float = [1.5, 2.5, 4.0][s] * 1.2 * 1.5
		_line(_near(_share(near, 2), want) and K.wheels.is_empty() and (far == null or _hit(far) == 0.0), "BIG, step %d: out and back %.0f%% (two on the blade: %.0f%%)" % [s + 1, _share(near, 2) * 100, want * 100])
	await _fresh()
	h.talents = ["ncswap"]
	K.raise_at(home + Vector2(2.5, 0.5))
	var p := Vector2(K.dead[0]["x"], K.dead[0]["y"])
	h.auto_roll = home + Vector2(3, 0)
	await _go(0.36)
	_line(h.world.distance_to(p) < 1.6 and h.roll.last_kind == "ncswap" and Vector2(K.dead[0]["x"], K.dead[0]["y"]).distance_to(home) < 2.6, "THE ROLL TURNED: she stands where it stood, it where she did")


func _rules_assassin() -> void:
	await _fresh()
	var a = _foe(Vector2(1.6, 0))
	var b = _foe(Vector2(1.6, 1.4))
	var t := 0.0
	var u0: int = h.uses[0]
	while t < 3.0:
		h.touch_aim = {0: a.world}
		h.auto_attack = true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.world = home
	h.auto_attack = false
	var many: int = h.uses[0] - u0
	_line(many >= 5 and _near(_hit(a) / _one(0) / many, 1.0) and _hit(b) == 0.0, "TAP: %d stabs in 3 s, %.0f%% each, the one beside untouched" % [many, _hit(a) / _one(0) / many * 100])
	_line(K.marks_on(a) == mini(8, many), "a mark each: %d" % K.marks_on(a))
	while K.marks_on(a) < 12 and K.stabs < 14:
		await _tap(a.world, 0.3)
	_line(K.marks_on(a) == 8, "eight at most: %d" % K.marks_on(a))
	var was := _hit(a)
	await _hold(a.world, 0.5)
	_line(_near((_hit(a) - was) / _one(1), 4.8) and K.marks_on(a) == 0 and h.world.x > a.world.x, "HOLD: all paid at once, %.0f%%; he stands behind it" % ((_hit(a) - was) / _one(1) * 100))
	await _fresh()
	a = _foe(Vector2(3.0, 0))
	await _hold(a.world, 0.5)
	_line(_near(_share(a, 1), 1.0) and h.world.x > a.world.x, "HOLD with no marks: behind it and one stab, %.0f%%" % (_share(a, 1) * 100))
	await _fresh()
	a = _foe(Vector2(1.6, 0))
	await _tap(a.world)
	await _go(3.6)
	_line(K.marks_on(a) == 0, "the marks are gone 4 s after the last")
	for s in 3:
		await _fresh()
		var row: Array = []
		for i in 7:
			row.append(_foe(Vector2.from_angle((i - 3) * 0.17) * 4.0))
		await _big(home + Vector2(5, 0), s + 1, 2.4)
		var sum := 0.0
		var marked := 0
		for m in row:
			sum += _share(m, 2)
			marked += K.marks_on(m)
		_line(sum >= [3, 6, 9][s] * 0.6 * 0.95 and sum <= [3, 6, 9][s] * 1.2 * 1.35 and K.knives.is_empty(), "BIG, step %d: %d knives, %.0f%% in all out and back, %d marks" % [s + 1, [3, 6, 9][s], sum * 100, marked])
	await _fresh()
	h.talents = ["asthrough"]
	a = _foe(Vector2(1.5, 0))
	await _roll(home + Vector2(3, 0))
	_line(K.marks_on(a) == 1 and h.world.x > a.world.x, "THE ROLL TURNED: through it, a mark on it")


func _rules_cannoneer() -> void:
	await _fresh()
	var a = _foe(Vector2(5.0, 0))
	var b = _foe(Vector2(5.0, 1.3))
	await _tap(a.world, 1.0)
	_line(_near(_share(a, 0), 0.9) and _near(_share(b, 0), 0.54), "TAP: %.0f%%, its burst %.0f%% beside it" % [_share(a, 0) * 100, _share(b, 0) * 100])
	await _fresh()
	a = _foe(Vector2(2.4, 0))
	await _hold(a.world, 0.5)
	var lies: int = K.kegs.size()
	var left: float = K.kegs[0]["t"] if lies > 0 else 0.0
	await _go(left - 0.2)
	var before := _hit(a)
	await _go(0.4)
	_line(lies == 1 and before == 0.0 and _near(_share(a, 1), 1.0), "HOLD: a keg, up after 3 s, %.0f%%" % (_share(a, 1) * 100))
	_line(K.max_charges[1] == 3 and K.charges[1] in [2, 3], "three on his back, one gone till it comes back")
	await _fresh()
	a = _foe(Vector2(3.0, 0))
	await _hold(a.world, 0.45)
	await _tap(a.world, 0.8)
	_line(K.kegs.is_empty() and K.blown >= 2 and _share(a, 1) > 0.95, "a ball that meets a keg sets it off")
	for s in 3:
		await _fresh()
		a = _foe(Vector2(5.0, 0))
		b = _foe(Vector2(5.0, [2.0, 3.0, 4.0][s] - 0.2))
		var c = _foe(Vector2(5.0, -[2.0, 3.0, 4.0][s] - 1.8))
		K.hand = ""
		K.hold_for = [0.85, 1.65, 2.45][s]
		await _press(2, home + Vector2(5, 0))
		K.big_aim(Vector2(1, 0), 5.0 / 9.0)
		await _go(K.hold_for + 1.2)
		var want: float = [2.0, 3.3, 5.2][s]
		_line(_near(_share(a, 2), want) and _near(_share(b, 2), want) and _hit(c) == 0.0, "BIG, step %d: %.0f%% in the middle, %.0f%% near the edge, within %d tiles; %.0f%% a tile outside" % [s + 1, _share(a, 2) * 100, _share(b, 2) * 100, [2, 3, 4][s], _share(c, 2) * 100])
		_line(_near(home.x - h.world.x, s + 1.0, 0.12), "it throws him back %.2f tiles" % (home.x - h.world.x))
	await _fresh()
	h.talents = ["cnkick"]
	a = _foe(Vector2(0.9, 0.4))
	await _roll(home + Vector2(-3, 0))
	_line(_near(home.x - h.world.x, 4.0, 0.06) and _near(_share(a, 0), 0.8), "THE ROLL TURNED: thrown %.1f tiles, %.0f%% to who stood there" % [home.x - h.world.x, _share(a, 0) * 100])


func _rules_gladiator() -> void:
	await _fresh()
	var a = _foe(Vector2(1.7, 0))
	var side = _foe(Vector2(0.2, 2.7))
	await _tap(a.world)
	_line(_near(_share(a, 0), 1.0) and _hit(side) == 0.0 and _near(K.favour, 1.0), "TAP: %.0f%%, nothing at his side; favour %d" % [_share(a, 0) * 100, K.favour])
	K.since_roll = 0.0
	await _tap(a.world)
	_line(_near(K.favour, 4.0) or _near(K.favour, 2.0) and K.since_roll > 1.0, "right after a roll: favour %d" % K.favour)
	var f: float = K.favour
	await _press(0, a.world)
	h.auto_attack = false
	a.set_process(false)
	a.state = "windup"
	await _go(0.6)
	a.set_process(true)
	_line(_near(K.favour, f + 3.0), "one about to strike: favour %d" % K.favour)
	a.state = "recover"
	var two = _foe(Vector2(1.6, 0.6))
	f = K.favour
	await _tap(a.world)
	_line(_near(K.favour, f + 3.0) and _hit(two) > 0.0, "two at once: favour %d" % K.favour)
	h._invuln = 0.0
	f = K.favour
	h.face = Vector2(1, 0)
	h.hurt_by(5.0, "phys", [], {}, null, home + Vector2(-3, 0))
	_line(_near(K.favour, f - 3.0), "a blow he takes costs 3: %d" % K.favour)
	var got := 0
	for i in 600:
		h._invuln = 0.0
		h.life = h.max_life
		h.face = Vector2(1, 0)
		var c0: int = K.caught
		h.hurt_by(1.0, "phys", [], {}, null, home + Vector2(3, 0))
		got += K.caught - c0
	_line(absf(got / 600.0 - 0.333) < 0.07, "SWORD AND SHIELD: %d of 600 blows from before him caught" % got)
	for q in [[10.0, 0.9, 1.4], [20.0, 1.5, 1.8], [30.0, 2.4, 2.2]]:
		await _fresh()
		a = _foe(Vector2(1.2, 0))
		var out = _foe(Vector2(0, q[2] + 1.0))
		K.favour = q[0]
		await _hold(a.world, 0.8)
		_line(_near(_share(a, 1), q[1]) and _hit(out) == 0.0 and K.favour < 0.01, "HOLD with %d favour: %.0f%% within %.1f tiles, and it is spent" % [q[0], _share(a, 1) * 100, q[2]])
	await _fresh()
	a = _foe(Vector2(1.7, 0))
	K.favour = 4.0
	await _hold(a.world, 0.9)
	await _tap(a.world)
	_line(_near(K.favour, 7.0) and _near(_share(a, 0), 1.0), "HOLD with less: he salutes, the next hit is stylish: favour %d" % K.favour)
	for s in 3:
		await _fresh()
		var all: Array = []
		for i in 9:
			all.append(_foe(Vector2(3.0 + (i % 3) * 1.3, -1.4 + 1.4 * (i / 3))))
		await _big(home + Vector2(5, 0), s + 1, 2.6)
		var hit := 0
		for m in all:
			if _hit(m) > 0.0:
				hit += 1
		_line(hit == [3, 5, 8][s] and _near(_share(all.filter(func(m): return _hit(m) > 0.0)[0], 2), [1.2, 1.7, 2.4][s]) and K.discs.is_empty() and _near(K.favour, 5.0), "BIG, step %d: %d struck, %.0f%% each, favour %d" % [s + 1, hit, _share(all.filter(func(m): return _hit(m) > 0.0)[0], 2) * 100, K.favour])
	for q in [["Arena Sword", 1.2], ["Twin Swords", 0.6]]:
		await _fresh()
		Arms._as(M.loot.gear["mainhand"], q[0])
		a = _foe(Vector2(1.6, 0))
		var t := 0.0
		var u0: int = h.uses[0]
		while t < 4.0:
			h.touch_aim = {0: a.world}
			h.auto_attack = true
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.world = home
		h.auto_attack = false
		var many: int = h.uses[0] - u0
		_line(_near(_hit(a) / _one(0) / many, q[1]), "%s: %d blows in 4 s, %.0f%% each" % [q[0], many, _hit(a) / _one(0) / many * 100])
	Arms._as(M.loot.gear["mainhand"], "Sword and Shield")
	await _fresh()
	h.talents = ["glside"]
	a = _foe(Vector2(2.0, 0))
	h.auto_roll = home + Vector2(0, 3)
	await _go(0.2)
	var faced: float = h.face.dot((a.world - h.world).normalized())
	await _go(0.3)
	_line(faced > 0.6 and _near(K.owed, 9.0), "THE ROLL TURNED: he faces it all the way, the next hit wins %d" % K.owed)


func _rules_cleric() -> void:
	await _fresh()
	var a = _foe(Vector2(2.2, 0))
	var s = _foe(Vector2(0.2, 2.2))
	var far = _foe(Vector2(3.5, 0.2))
	var had: Array = [0.0, 0.0, 0.0]
	var got: Array = []
	for b in 3:
		await _tap(a.world, 0.62)
		got.append([snappedf((_hit(a) - had[0]) / _one(0), 0.01), snappedf((_hit(s) - had[1]) / _one(0), 0.01), snappedf((_hit(far) - had[2]) / _one(0), 0.01)])
		had = [_hit(a), _hit(s), _hit(far)]
		if b == 1:
			_line(a.still_t > 0.0 and _near(a.still_k, 0.3), "the low one slows by %.0f%%" % (a.still_k * 100))
	_line(_near(got[0][0], 1.1) and _near(got[0][1], 1.1) and _near(got[1][0], 0.9) and _near(got[2][0], 1.7) and got[2][1] == 0.0 and _near(got[2][2], 1.7) and got[0][2] == 0.0, "TAP: before her, beside her, 3.4 tiles off: %s" % [got])
	await _fresh()
	a = _foe(Vector2(1.8, 0))
	K.hold_auto = true
	await _press(1, a.world)
	h.auto_whirl = false
	await _go(0.4, func() -> void: h.touch_aim = {1: a.world})
	h._invuln = 0.0
	var l0: float = h.life + h.barrier
	for i in 3:
		h.hurt_by(12.0, "phys", [], {}, a)
	var kept: float = h.life + h.barrier
	h.hurt_by(12.0, "phys", [], {}, null, home + Vector2(-3, 0))
	_line(K.warding() and kept == l0 and h.life + h.barrier < l0 and _near(K.stored, 36.0), "HOLD: three blows from before her stopped and stored (%.0f), one from behind not" % K.stored)
	var want: float = 0.6 + 18.0 / _one(1)
	K.hold_auto = false
	await _go(0.5)
	_line(not K.warding() and _near(_share(a, 1), want), "let go: %.0f%% (60%% and half of what it stored: %.0f%%)" % [_share(a, 1) * 100, want * 100])
	await _fresh()
	a = _foe(Vector2(1.8, 0))
	K.hold_auto = true
	await _press(1, a.world)
	h.auto_whirl = false
	await _go(0.3)
	h._invuln = 0.0
	h.hurt_by(h.max_life * 0.4, "phys", [], {}, a)
	await _go(0.1)
	_line(not K.warding() and h.life == h.max_life, "it breaks once it has taken a third of her life")
	K.hold_auto = false
	for q in 3:
		await _fresh()
		a = _foe(Vector2([3.0, 4.5, 6.0][q], 0))
		var in_ = _foe(Vector2(0, 1.2))
		await _big(home + Vector2(5, 0), q + 1, 1.4)
		var hit := _share(a, 2)
		var w: float = [2.0, 3.2, 5.0][q]
		_line(hit >= w * 0.88 and hit <= (w + 0.6) * 1.14 and _share(in_, 2) >= 0.25 * [2.0, 5.0, 8.0][q], "BIG, step %d: %.0f%% where it comes down; the one under the circle %.0f%%" % [q + 1, hit * 100, _share(in_, 2) * 100])
	await _fresh()
	h.talents = ["clpush"]
	a = _foe(Vector2(1.6, 0.2))
	var at0: Vector2 = a.world
	await _roll(home + Vector2(3, 0), 0.6)
	_line(_near(_share(a, 1), 0.6) and a.world.distance_to(at0) > 0.6, "THE ROLL TURNED: %.0f%%, thrown %.1f tiles aside" % [_share(a, 1) * 100, a.world.distance_to(at0)])


func _rules_spellslinger() -> void:
	await _fresh()
	var a = _foe(Vector2(6.0, 0))
	var near = _foe(Vector2(0, 1.8))
	var shot := 0
	var t := 0.0
	var gap := 0.0
	while t < 9.0 and K.novas == 0:
		h.touch_aim = {0: a.world}
		h.auto_attack = K.reload_t <= 0.0
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if K.reload_t > 0.0:
			gap += M.get_process_delta_time()
	h.auto_attack = false
	shot = h.uses[0]
	await _go(0.6)
	_line(_near(gap, 1.5, 0.05) and _near(_hit(a) / _one(0), 6.0) and _near(_share(near, 0), 0.6), "TAP: six at 100%% (%.0f%% in all), then %.2f s, then the ring: %.0f%% to the one 1.8 off" % [_hit(a) / _one(0) * 100, gap, _share(near, 0) * 100])
	for left in [6, 2]:
		await _fresh()
		K.loaded = left
		a = _foe(Vector2(1.4, 0))
		a.r = 1.4
		await _hold(a.world, 0.7)
		_line(_near(_share(a, 1), 0.7 * left) and K.loaded == 0 and K.reload_t > 0.0, "HOLD with %d left: %.0f%% in all, and he reloads" % [left, _share(a, 1) * 100])
	await _fresh()
	var ring: Array = []
	for i in 6:
		ring.append(_foe(Vector2.from_angle(i * TAU / 6.0) * 3.4))
	K.loaded = 1
	K.hand = ""
	K.hold_for = 9.0
	await _press(2, home + Vector2(5, 0))
	await _go(1.0)
	h.knock(Vector2(1, 0), 3.0)
	h.held = 1.0
	await _go(2.6)
	var sum := 0.0
	var least := INF
	for m in ring:
		sum += _share(m, 2)
		least = minf(least, _share(m, 2))
	_line(_near(sum, K.last_big["shots"] * 0.45, 0.1) and K.last_big["shots"] >= 24 and least > 0.0 and K.loaded == 6 and h.world.distance_to(home) < 0.6 and K.big.is_empty(), "BIG: 3 s, %d shots (8 a second and his attack speed), %.0f%% in all over six of them, none left out; not pushed, not held; six again" % [K.last_big["shots"], sum * 100])
	await _fresh()
	h.talents = ["ssload"]
	K.loaded = 2
	await _roll(home + Vector2(3, 0))
	_line(K.loaded == 6, "THE ROLL TURNED: all six again")


# --- a word in front and behind of each move ---

func _words() -> void:
	var c := str(M._arg("cls"))
	await _at(c)
	for q in [["fire", "frost"], ["lightning", "poison"], ["twin", "twin"], ["swift", "heavy"], ["power", "volatile"], ["guarding", "leech"]]:
		await _fresh()
		for i in 3:
			for side in [h.loadout.front, h.loadout.behind]:
				if side[i].is_empty():
					side[i].append(null)
			h.loadout.front[i][0] = q[0]
			h.loadout.behind[i][0] = q[1]
		h.loadout.refresh()
		var did: Array = []
		for i in 3:
			_clear()
			await M.get_tree().process_frame
			var a = _foe(Vector2(1.7, 0))
			var b = _foe(Vector2(2.4, 0.8))
			if i == 0:
				for k in 3:
					await _tap(a.world, 0.5)
			elif i == 1:
				if c == "gladiator":
					K.favour = 30.0
				if c == "necromancer":
					K.raise_at(home)
				K.hold_auto = c == "cleric"
				await _press(1, a.world)
				h.auto_whirl = false
				await _go(0.6)
				K.hold_auto = false
				await _go(3.0 if c == "cannoneer" else 1.0)
			else:
				await _big(a.world, 1, 1.8)
			did.append(roundi((_hit(a) + _hit(b)) / _one(i) * 100))
		_line(did.min() > 0, "%s in front, %s behind: TAP %d%%, HOLD %d%%, BIG %d%% to two" % [q[0], q[1], did[0], did[1], did[2]])


# --- the big move in his hands ---

func _touch(i: int, p: Vector2, down: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = i
	e.position = p * 2.0
	e.pressed = down
	M._touch._input(e)


func _drag(i: int, p: Vector2) -> void:
	var e := InputEventScreenDrag.new()
	e.index = i
	e.position = p * 2.0
	M._touch._input(e)


func _hands() -> void:
	var c := str(M._arg("cls"))
	await _at(c)
	var T = M._touch
	T.set_process(true)
	T.on = true
	T.mode = "tap"
	# (with no window the game thinks it was put away, and shows its pause panel)
	M._mini.show_panel("")
	await _real(0.1)
	await _fresh()
	var size: Vector2 = T.view_size()
	var p := Vector2(size.x * 0.62, size.y * 0.6)
	# a swipe let go: the roll
	var r0: int = h.roll.rolls if h.roll != null else 0
	_touch(1, p, true)
	for i in 4:
		_drag(1, p + Vector2(7 * (i + 1), 0))
		await M.get_tree().process_frame
	_touch(1, p + Vector2(28, 0), false)
	await _go(0.5)
	_line(h.roll.rolls == r0 + 1 and K.bigs == 0 and K.big.is_empty(), "a swipe let go is the roll")
	# kept down: the big move; slid: the aim; lifted: it goes
	await _fresh()
	_touch(1, p, true)
	for i in 4:
		_drag(1, p + Vector2(7 * (i + 1), 0))
		await M.get_tree().process_frame
	await _real(0.35)
	var began: bool = K.holding() and K.hand == "touch"
	var d0: Vector2 = K.big.get("dir", Vector2.ZERO)
	_drag(1, p + Vector2(28, 30))
	await _go(0.4)
	var d1: Vector2 = K.big.get("dir", Vector2.ZERO)
	_line(began and d0.dot(Iso.screen_dir_to_world(Vector2(1, 0))) > 0.95 and d1.dot(Iso.screen_dir_to_world(Vector2(0, 1))) > 0.95, "kept down, it begins the way it was swiped; slid down, the aim follows")
	await _go(0.6)
	_touch(1, p + Vector2(28, 30), false)
	await _go(0.25)
	_line(not K.holding() and K.bigs == 1, "lifted, it goes")
	# lifted before the first step: it goes as soon as that is reached
	if K.BIG()["kind"] == "charge":
		await _fresh()
		var b0: int = K.bigs
		_touch(1, p, true)
		for i in 4:
			_drag(1, p + Vector2(7 * (i + 1), 0))
			await M.get_tree().process_frame
		await _real(0.3)
		_touch(1, p + Vector2(28, 0), false)
		var still: bool = K.holding()
		await _go(1.0)
		_line(still and K.bigs == b0 + 1 and int(K.last_big["step"]) == 1, "lifted at once, it goes at the first step")
	# AUTO AIM: at the one locked onto
	await _fresh()
	T.mode = "auto"
	var m = _foe(Vector2(0, 4.0))
	m.seen = true
	await _go(0.3)
	_touch(1, p, true)
	for i in 4:
		_drag(1, p + Vector2(7 * (i + 1), 0))
		await M.get_tree().process_frame
	await _real(0.35)
	_line(K.holding() and (K.big["dir"] as Vector2).dot((m.world - h.world).normalized()) > 0.95, "AUTO AIM: it begins at the enemy locked onto")
	_touch(1, p, false)
	await _go(1.2)
	T.on = false
	T.set_process(false)
	# the key
	await _fresh()
	Input.action_press("lunge")
	await _go(0.4)
	var held: bool = K.holding() and K.hand == "keys"
	await _go(0.7)
	Input.action_release("lunge")
	await _go(0.4)
	_line(held and not K.holding(), "Space kept down holds it, let go it goes")


## (the thumb's rest is told by the clock on the wall)
func _real(secs: float) -> void:
	var t0 := Time.get_ticks_msec()
	while Time.get_ticks_msec() - t0 < secs * 1000.0:
		await M.get_tree().process_frame


# --- his weapon ---

func _finds() -> void:
	for c in Six.IDS:
		M.set_class(c, true)
		var kinds := {}
		var others := {}
		var icons := true
		for d in [2, 9, 17]:
			M.loot._by_rarity.clear()
			for i in 260:
				var it: Dictionary = M.loot._piece_of(d, i % 3)
				if str(it.get("slot", "")) != "mainhand":
					continue
				if Arms.KINDS.has(it["kind"]):
					kinds[it["kind"]] = int(kinds.get(it["kind"], 0)) + 1
					icons = icons and M.loot.pics.has(it["icon"]) and Arms.KINDS[it["kind"]][1].any(func(x): return it["base"] == x)
				else:
					others[it["kind"]] = int(others.get(it["kind"], 0)) + 1
		var from: String = Arms.FROM[c][0]
		_line(kinds.size() == Arms.FROM[c][1].size() and not others.has(from) and icons and M.loot.gear["mainhand"]["kind"] == Arms.FROM[c][1][0], "%s finds %s, no %s; starts with %s" % [c, kinds, from, M.loot.gear["mainhand"]["name"]])
	var keep: Dictionary = M.loot.gear["mainhand"].duplicate(true)
	M.set_class("ranger", true)
	var bows := 0
	var theirs := 0
	for i in 400:
		var it: Dictionary = M.loot._piece_of(9, i % 3)
		bows += int(it.get("kind") == "Bow")
		theirs += int(Arms.KINDS.has(str(it.get("kind", ""))))
	_line(bows > 20 and theirs == 0, "the Ranger after them finds bows again (%d), none of theirs" % bows)
	Arms.home(keep)
	_line(not keep.has("six") and keep["kind"] == "Bow" and str(keep["icon"]).begins_with("bow:"), "a piece turned back is what it was: %s, %s" % [keep["name"], keep["icon"]])


# --- saved and read back ---

func _save() -> void:
	for c in Six.IDS:
		var run: Dictionary = M.trial_run(Six.OF[c]["body"][4], 9)
		run["cls"] = c
		run["level"] = 40
		run["gold"] = 777
		Save.restore_run(M, run)
		M.set_class(c, false)
		M.loot.gear["mainhand"] = M.loot._starters[c].duplicate(true)
		M.restore_talents({"talents": Talents.tree(c)["talents"].filter(func(t): return (t["from"] as Array).is_empty()).map(func(t): return t["id"]).slice(0, 1)})
		var had: Array = h.talents.duplicate()
		var a: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
		M.set_class("warrior", true)
		Save.restore_run(M, a)
		M.set_class(c, false)
		M.restore_talents(a)
		var b: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
		_line(had.size() == 1 and h.talents == had and b["cls"] == c and M.loot.gold == 777 and M.loot.gear["mainhand"]["kind"] == Arms.FROM[c][1][0] and JSON.stringify(a) == JSON.stringify(b), "%s saved and read back: %s, %d gold, his %s, all the same" % [c, h.talents, M.loot.gold, M.loot.gear["mainhand"]["name"]])
	# the switch off
	var stash_piece: Dictionary = M.loot._starters["spellslinger"].duplicate(true)
	Six.HEROES6 = false
	Save.restore_meta(M, {"stash": [stash_piece]})
	var s = M.loot.stash[0]
	_line(s["kind"] == "Bow" and not s.has("six"), "the switch off: his weapon in the stash is the %s it was made of" % s["name"])
	_line(Six.not_here("cleric") and not Six.is_six("cleric") and Six.for_sale().is_empty(), "the switch off: no such hero, none for sale, his save kept unopened")
	Six.HEROES6 = true


# --- the choice of heroes ---

func _select() -> void:
	var Cards := preload("res://scripts/class_cards.gd")
	for q in [["open", {}, {}, "", true], ["shop", {"warlock": true, "cleric": true}, {"warrior": "level 12, dungeon 7", "gladiator": "level 5, dungeon 3"}, "assassin", false]]:
		Six.OPEN = q[4]
		M.shop.on = not q[4]
		M.shop.owned = q[1]
		var layer := CanvasLayer.new()
		layer.layer = 60
		var cc = Cards.new()
		cc.main = M
		cc.sfx = M.sfx
		cc.saves = q[2]
		cc.one_life = true
		cc.no_mode = true
		layer.add_child(cc)
		M.add_child(layer)
		await _go(0.5)
		if q[3] != "":
			cc.chosen = q[3]
		await _go(1.0)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/select_%s.png" % [dir, q[0]])
		var ids: Array = cc.K["order"]
		var L: Dictionary = cc._layout()
		var inside := true
		for r in L["cards"]:
			inside = inside and Rect2(0, 0, cc._W(), cc._H() - 22.0).encloses(r)
		_line(Six.IDS.all(func(x): return ids.has(x)) and inside and (cc._locked("assassin") == (q[4] == false)) and not cc._locked("warrior") and not cc._locked("cleric"), "%s: %d heroes, %s; cards %d by %d; the Assassin %s, the Cleric (bought) open" % [q[0], ids.size(), ids, L["cw"], L["ch"], "for sale" if cc._locked("assassin") else "open"])
		layer.queue_free()
		await M.get_tree().process_frame
	Six.OPEN = true


# --- his own pictures, laid in without a line of code ---

func _own() -> void:
	var at := "user://six_art"
	DirAccess.make_dir_recursive_absolute(at)
	var names: Array = Art.NAMES.filter(func(x): return x != "card" and x != "stand3")
	var frames: Array = []
	var parts: Array = [{"w": 24, "h": 32, "ax": 12, "ay": 30, "density": 1}]
	var img := Image.create(24 * 48, 32 * names.size(), false, Image.FORMAT_L8)
	var lens: Array = []
	var where: Array = []
	var lists := {}
	for side in 8:
		lens.append(names.map(func(_x): return 6))
	for k in names.size():
		lists[names[k]] = {"at": k, "fps": 12.0, "hit": 0.25, "loop": 0.0 if names[k] in ["stand", "run", "big_1", "big_2", "big_3", "big_on"] else null, "tip": range(8).map(func(_s): return [[10, -20]])}
		for side in 8:
			for i in 6:
				var x := (side * 6 + i) * 24
				img.fill_rect(Rect2i(x + 4, k * 32 + 4, 16, 26), Color8(1 + k % 5, 0, 0))
				img.fill_rect(Rect2i(x + 6 + i * 2, k * 32 + 8, 3, 3), Color8(6, 0, 0))
				where.append_array([side, k, i, frames.size()])
				frames.append([0, x, k * 32, 24, 32, 0])
	img.save_png(at + "/cleric_anew-0.png")
	var key := {"place": "dungeon", "vet": false, "cls": "cleric", "lens": lens, "at": where}
	var f := FileAccess.open(at + "/cleric_anew.json", FileAccess.WRITE)
	f.store_string(JSON.stringify({"sheets": ["cleric_anew-0.png"], "frames": frames, "parts": parts, "keys": [key], "lists": lists, "inks": ["#00000000", "#38c8e8", "#a8383c", "#d8a860", "#8ae4ac", "#b8a0e8", "#ffffff"]}))
	f.close()
	Art.DIR = at
	await _at("cleric")
	await _fresh()
	_line(K.own() and h.art.lists.size() == names.size() and h.arts["town"].lists.has("stand"), "a file %s/cleric_anew.json is there: %d lists seen by name, a town too" % ["assets/heroes", h.art.lists.size()])
	var seen := {}
	var look := func() -> void: seen[K._shown[0]] = true
	_foe(Vector2(1.8, 0))
	await _go(0.5, look)
	h.auto_dir = Vector2(1, 0)
	await _go(0.4, look)
	h.auto_dir = Vector2.ZERO
	for i in 3:
		await _press(0, home + Vector2(2, 0))
		h.auto_attack = false
		while K.swing_t > 0.0 or not K.attack.is_empty():
			look.call()
			await M.get_tree().process_frame
	K.hold_auto = true
	await _press(1, home + Vector2(2, 0))
	h.auto_whirl = false
	await _go(0.6, look)
	K.hold_auto = false
	await _go(0.4, look)
	K.hand = ""
	K.hold_for = 2.7
	await _press(2, home + Vector2(2, 0))
	await _go(3.3, look)
	var want := ["stand", "run", "tap1", "tap2", "tap3", "hold_on", "hold_end", "big_in", "big_1", "big_2", "big_3", "big_go"]
	_line(want.all(func(x): return seen.has(x)), "each move in its own list: %s" % [seen.keys()])
	_line(K.tip() == Vector2(20, -40), "the point of the weapon, as the bake says: %s" % K.tip())
	await _press(0, home + Vector2(2, 0))
	h.auto_attack = false
	h.auto_roll = home + Vector2(-3, 0)
	await _go(0.12)
	var rl: Array = h.roll.look(h._side)
	_line(rl.size() == 5 and rl[0] == Art.number("roll"), "he rolls in his own roll")
	await _go(0.6)
	await _snap("own")
	h.alive = false
	h._down_for = 0.1
	K.picture(h._side)
	_line(K._shown[0] == "fall", "and falls his own way")
	h.alive = true
	Art.DIR = "res://assets/heroes"


func _snap(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


## For us: seven moments of his, in the game, one sheet.
func _stills() -> void:
	var c := str(M._arg("cls"))
	await _at(c)
	await _fresh()
	h.unhurt = true
	var out: Array = []
	var crowd := func(life: float) -> void:
		for i in 9:
			_foe(Vector2(2.2 + (i % 3) * 1.1, -1.4 + 1.4 * (i / 3)), life)
	var take := func() -> void:
		await RenderingServer.frame_post_draw
		var im: Image = M.get_viewport().get_texture().get_image()
		out.append(im.get_region(Rect2i(im.get_width() / 2 - 300, im.get_height() / 2 - 230, 760, 400)))
	crowd.call(1.0e7)
	for i in 3:
		await _press(0, home + Vector2(3, 0))
		h.auto_attack = false
		await _go(0.45 if c == "cleric" else 0.34)
		await take.call()
		await _go(0.4)
	if c == "gladiator":
		K.favour = 30.0
	if c == "necromancer":
		for i in 5:
			K.raise_at(home + Vector2.from_angle(i * 1.3) * 1.3)
		await _go(0.5)
	if c == "assassin":
		for m in M._monsters.list.slice(0, 2):
			K.mark(m, 6)
	await _press(1, home + Vector2(3.3, 0))
	h.auto_whirl = false
	K.hold_auto = c == "cleric"
	await _go(0.4)
	await take.call()
	K.hold_auto = false
	await _go(3.0 if c == "cannoneer" else 0.6)
	if c == "necromancer":
		for i in 5:
			K.raise_at(home + Vector2.from_angle(i * 1.3) * 1.3)
	h.world = home
	K.hand = ""
	K.hold_for = 2.6
	await _press(2, home + Vector2(5, 0))
	await _go(2.45)
	await take.call()
	await _go(0.5)
	await take.call()
	await _go(0.22)
	await take.call()
	h.auto_roll = home + Vector2(-3, 0)
	await _go(1.0)
	h.auto_roll = home + Vector2(3, 1)
	await _go(0.15)
	await take.call()
	var W: int = 760
	var sheet := Image.create(W * 2 + 8, 408 * ceili(out.size() / 2.0), false, out[0].get_format())
	for i in out.size():
		sheet.blit_rect(out[i], Rect2i(0, 0, W, 400), Vector2i((i % 2) * (W + 8), (i / 2) * 408))
	sheet.save_png("%s/stills_%s.png" % [dir, c])
