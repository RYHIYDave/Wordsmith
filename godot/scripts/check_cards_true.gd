## THE CARDS TELL THE TRUTH, MEASURED (cards_true.gd; `--only=cardstrue --shots=<dir>`, `--cls=<class>` for one hero, `--cardstrue=1` for
## the new cards). In the running game, on floor 2's widest hall, monsters that cannot die held where they are set, no critical, no
## luck, no words, nothing on him but his starting weapon, its roll held at 10,000 so that no rounding hides a share: every move of
## every hero at levels 1, 10 and 20 (as it opens: a move not open yet is not played), then, at 20, every talent that says a
## number, with it and without it. A table a hero: the number the card says (read out of the card's own words, so the new cards are
## held to the same measure), the number the game gave, how far apart, the sentence.
##   A share is of a hit of his weapon with his attribute's bonus on it (`w`: of the weapon alone, `h`: of the hit that did it).
##   A distance is from the middle of the blow to the near edge of what it strikes. "-" where the card says no such number.
## Then the gear screen's numbers: eight real hits and more of each move at his weapon's own roll inside hit_range or not; and the pace.
extends "res://scripts/check_brawler2.gd"

const Words := preload("res://scripts/words.gd")
const CT := preload("res://scripts/cards_true.gd")
const Mon := preload("res://scripts/monster.gd")
const RAW := 10000.0
const ORDER := ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler", "demon"]

var side := Vector2.ZERO
var lv := 20
var pin := true  # his weapon's roll held at RAW
var crits := false
var ev: Array = []  # [t, which of the pack, how much, over time]
var seen: Array = []  # of each of the pack: the most of stun, stagger, flee, frozen, chill, far
var skip_last := false  # (the last of the pack is what dies in the middle)
var from_at: Array = []
var was_at: Array = []  # where each stood as the frame began
var last: Array = []
var clock := 0.0
var each_frame := Callable()
var wrong: Array = []  # (as said at the foot)
var right := 0
var done_rows := {}


# --- the ground ---

func _stats() -> void:
	if pin:
		h.stats["dmg_min"] = RAW
		h.stats["dmg_max"] = RAW
	h.stats["crit_chance"] = 100.0 if crits else 0.0
	h.stats["life_regen"] = 0.0


func _run(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		_stats()
		was_at = pack.map(func(m): return m.world if is_instance_valid(m) else Vector2.INF)
		Mon.trace = {}
		Mon.tracing = true
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		clock += dt
		h.life = maxf(h.life, 1.0)
		h.mana = h.max_mana
		var over := 0.0
		var straight := 0.0
		for k in Mon.trace:
			if str(k).begins_with("move"):
				if str(k).ends_with("(over time)"):
					over += float(Mon.trace[k])
				else:
					straight += float(Mon.trace[k])
		for k in pack.size():
			var m = pack[k]
			if not is_instance_valid(m) or m.dead:
				continue
			var drop: float = last[k] - m.life
			# (a hit and a tick of what burns on the same frame: each its share)
			var o_part: float = drop * over / maxf(0.001, over + straight)
			if drop - o_part > 0.5:
				ev.append([clock, k, drop - o_part, false, was_at[k]])
			if o_part > 0.5:
				ev.append([clock, k, o_part, true, was_at[k]])
			last[k] = m.life
			var s: Dictionary = seen[k]
			s["stun"] = maxf(s["stun"], m.stun_t)
			s["stag"] = maxf(s["stag"], m.stagger_t)
			s["flee"] = maxf(s["flee"], m.flee_t)
			s["frozen"] = maxf(s["frozen"], m.frozen_t)
			s["chill"] = maxf(s["chill"], m.chill if m.chill_t > 0.0 else 0.0)
			s["chill_t"] = maxf(s["chill_t"], m.chill_t)
			if not m.thrown.is_empty():
				s["flung"] = maxf(s["flung"], Vector2(m.thrown["vx"], m.thrown["vy"]).length())
			s["far"] = maxf(s["far"], m.world.distance_to(from_at[k]))
			if m.stun_t <= 0.0 and m.pop <= 0.0 and m.stagger_t <= 0.0:
				_hold(m)
		if each_frame.is_valid():
			each_frame.call()
		if until.is_valid() and until.call():
			return true
	return not until.is_valid()


## His tree as `list`, him home, everything ended, the pack set at `at` ([along his way, to his side], from home), the rest far off.
func _lay(at: Array, list = null) -> void:
	each_frame = Callable()
	h.touch_aim.clear()
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_lunge = Vector2.INF
	if list != null:
		h.talents = (list as Array).duplicate()
		h.talents_changed()
	if h.kit != K:
		# (another weapon in his hand: a moment to take it up)
		K = h.kit
		await M.get_tree().process_frame
		await M.get_tree().process_frame
	h.world = home
	h._place()
	h._turn(way)
	h._end_act()
	h._later.clear()
	h._last_swing = -10.0
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	h.red_mist = 0
	h.red_mist_t = 0.0
	h._strokes = 0
	h.might = 0.0
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.shield = 0.0
	h.wakes.list.clear()
	h.monsters.decoys.clear()
	h.evasive_t = 0.0
	if K != null:
		K.clear()
		K.swing_t = 0.0
		K.combo_t = 0.0
		K.hold_auto = false
		for i in 3:
			K.charges[i] = K.max_charges[i]
			K.cd[i] = 0.0
		if h.cls == "warlock":
			K.turn_man()
			K.lust = 0
			K.rakes = 0
			K.pact = 0.0
			K._by = ""
		if h.cls == "tinkerer":
			K.golems.clear()
			K.vials_thrown = 0
			K._since_big = 0
			K._big_at = -1e9
		if h.cls == "brawler":
			K.r5_n = 0
			K.r5_last = ""
			K.r5_done = false
			K.r5_primed = false
			K.answer = false
			K.up.clear()
	for k in pack.size():
		var m = pack[k]
		m.max_life = 1e10
		m.life = 1e10
		for f in ["stun_t", "stagger_t", "stagger_cd", "flee_t", "frozen_t", "freeze_immune", "chill_t", "chill", "burn_t", "burn_dps", "poison_t", "poison_dps", "bleed_t", "bleed_dps",
			"hell_t", "hell_dps", "curse_t", "curse_dps", "shock_t", "shock_dmg", "daze", "mark_t", "snare_again", "pop"]:
			m.set(f, 0.0)
		m.poison_n = 0
		m.cracks = 0
		m.elite = false
		m.boss = false
		m.last_skill = -1
		var p: Vector2 = home + way * float(at[k][0]) + side * float(at[k][1]) if k < at.size() else home - way * 40.0 + side * (3.0 * k)
		_put(m, p)
	_fresh()


func _fresh() -> void:
	ev = []
	seen = []
	from_at = []
	last = []
	clock = 0.0
	for m in pack:
		seen.append({"stun": 0.0, "stag": 0.0, "flee": 0.0, "frozen": 0.0, "chill": 0.0, "chill_t": 0.0, "far": 0.0, "flung": 0.0})
		from_at.append(m.world)
		last.append(m.life)


func _level(l: int) -> void:
	lv = l
	var L = M.loot
	L.level = l
	L.points = 0
	var C: Dictionary = Words.data()["classes"][h.cls]
	for k in ["str", "dex", "int"]:
		L.attrs[k] = float(C["attrs"][k])
	# (five a level, all on what his class grows with; a class of two, half and half)
	if C["two"] != null:
		for a in C["two"]:
			L.attrs[a] += 2.5 * (l - 1)
	else:
		L.attrs[str(C["primary"])] += 5.0 * (l - 1)
	L.derive()
	h.loadout.set_level(l, false)
	h.loadout.set_stats({"str": L.attrs["str"], "dex": L.attrs["dex"], "int": L.attrs["int"], "area": 1.0, "aps": h.stats["aps"], "cdr": 0.0})
	_stats()


## His attribute's bonus on a hit of his weapon (words.gd resolve: `prim`).
func _grown() -> float:
	var C: Dictionary = Words.data()["classes"][h.cls]
	var s: Dictionary = h.stats
	var p: float = float(s[str(C["primary"])])
	if C["two"] != null:
		p = maxf(0.0, float(s[C["two"][0]]) + float(s[C["two"][1]]) - float(Words.data()["hybridLess"]))
	return 1.0 + Words.eff_attr(p) * float(Words.data()["primaryDmg"]) / 100.0


# --- his hands ---

func _tap(at: Vector2, times := 1) -> void:
	for q in times:
		var s0: int = h.uses[0]
		for k in 40:
			if h.uses[0] > s0:
				break
			h._turn((at - h.world).normalized())
			# (at the spot itself, as a mouse aims: what presses the button for a check aims at the nearest)
			if K != null and h.cls != "brawler":
				if K.swing_t <= 0.0 and K.windup.is_empty() and K.channel.is_empty() and (K.attack.is_empty() or float(K.attack["t"]) <= 0.12):
					K._use_basic(at)
			else:
				h.auto_attack = true
			await _run(0.03)
	h.auto_attack = false


## His hold: pressed, and kept down `secs` where it is held.
func _hold_it(at: Vector2, secs := 0.0) -> void:
	h._turn((at - h.world).normalized())
	if K != null:
		K.hold_auto = secs > 0.0
	if K != null and h.cls != "brawler":
		K._use_skill(1, at)
	else:
		h.auto_whirl = true
	each_frame = func() -> void:
		if K == null and secs > 0.0 and clock < secs:
			h.auto_whirl = true
	await _run(maxf(secs, 0.05))
	each_frame = Callable()
	h.auto_whirl = false
	if K != null:
		K.hold_auto = false


func _swipe_to(at: Vector2) -> void:
	h.auto_lunge = at
	await _run(0.05)


func _at(a: float, s := 0.0) -> Vector2:
	return home + way * a + side * s


# --- what came of it ---

func _of(k: int, over = null) -> Array:
	return ev.filter(func(e): return e[1] == k and (over == null or e[3] == over)).map(func(e): return e[2])


func _sum(a: Array) -> float:
	var t := 0.0
	for x in a:
		t += float(x)
	return t


func _nth(k: int, i := 0) -> float:
	var a := _of(k, false)
	return float(a[i]) if i < a.size() else 0.0


## A share of a hit of his weapon with his attribute on it, %; and of the weapon alone.
func _pc(x: float) -> float:
	return 100.0 * x / (RAW * _grown())


## The same of a move that grows with one attribute whatever his class's (the Contraption's bombs and bolts).
func _pa(x: float, a: String) -> float:
	return 100.0 * x / RAW / (1.0 + Words.eff_attr(h.stats[a]) / 100.0)


func _pw(x: float) -> float:
	return 100.0 * x / RAW


# --- a line of the table ---

func _card(id: String) -> String:
	if Words.data()["skills"].has(id) and not id.begins_with("t:"):
		return CT.move(id, str(Words.skill(id)["desc"]))
	var t := id.trim_prefix("t:")
	return CT.talent(h.cls, t, str(Talents.of(h.cls, t)["text"]))


## Card `id`, the number `pat` finds in it, the number the game gave.
func _row(id: String, pat: String, got: float, unit: String, what := "") -> void:
	var text := _card(id)
	var rx := RegEx.new()
	rx.compile(pat)
	var hit := rx.search(text)
	var says: float = float(hit.get_string(1).replace(",", "")) if hit != null else NAN
	# ("ticks": seconds told by the last tick of what works every half second)
	var tol: float = {"%": 1.01 if got < 100.0 else maxf(1.01, got * 0.006), "s": 0.075, "ticks": 0.51, "% wide": 13.0, "tiles": 0.13, "reach": 0.18, "% ticks": maxf(1.0, got * 0.21), "n": 0.01}[unit]
	var ok: bool = hit != null and absf(says - got) <= tol
	if ok:
		right += 1
	else:
		wrong.append("%s %s %s" % [h.cls, id, what])
	n += 1
	if unit in ["reach", "ticks", "% ticks", "% wide"]:
		unit = {"reach": "tiles", "ticks": "s"}.get(unit, "%")
	print("CARDSTRUE | %s | %d | %s | %s | %s | %s | %s | %s | %s" % [h.cls, lv, id, what, String.num(says, 2) if hit != null else "-", ("%.1f" if unit.begins_with("%") else "%.2f") % got, unit,
		"OK" if ok else ("SAYS NOTHING" if hit == null else ("x%.2f" % (got / says) if says != 0.0 else "WRONG")), text])


## A share of damage as the card itself puts it: the number after `pre` in it, and what it is a share of: "of attack damage", of the
## hit that did it (`of`, 0 where no hit of his did: then of his TAP's); "of your weapon's damage", of the weapon alone; else plain
## "damage", of a hit of his weapon with his attribute's bonus on it (`attr`, where the move grows with one of its own).
var tap_hit := 0.0
func _share(id: String, pre: String, got: float, of := 0.0, what := "", attr := "") -> void:
	var rx := RegEx.new()
	rx.compile(pre + "(\\d+)% (of attack damage|of your weapon's damage|damage)")
	var hit := rx.search(_card(id))
	var kind := hit.get_string(2) if hit != null else "damage"
	if kind == "of attack damage":
		_row(id, pre + "(\\d+)% of attack damage", 100.0 * got / maxf(1.0, of if of > 0.0 else tap_hit), "%", what + (", of the attack" if of > 0.0 else ", of her TAP"))
	elif kind == "damage":
		_row(id, pre + "(\\d+)% damage", _pc(got) if attr == "" else _pa(got, attr), "%", what)
	else:
		_row(id, pre + "(\\d+)% of your weapon's damage", _pw(got), "%", what + ", of the weapon")


## How far a blow whose middle is `mid` reaches: the pack set about it from `lo` out by tenths (its near edge), `act` made; the furthest struck.
func _reach_of(mid: Vector2, lo: float, act: Callable, secs: float, list = null, need := Callable(), thrown := false) -> float:
	var at: Array = []
	for k in pack.size():
		# (fanned to both sides of him, so that none stands on another)
		var a: float = (-0.5 + 1.0 * k / maxf(1.0, pack.size() - 1.0))
		var d: float = lo + 0.1 * k + pack[k].r
		var p: Vector2 = mid + (way * cos(a) + side * sin(a)) * d - home
		at.append([p.dot(way), p.dot(side)])
	await _lay(at, list)
	if need.is_valid():
		need.call()
	await act.call()
	await _run(secs)
	var far := -1.0
	for k in (pack.size() - 1 if skip_last else pack.size()):
		if need.is_valid() and k == 0:
			# (the one that set it off)
			continue
		# (from where it stood as it was struck: they shoulder each other a little; `thrown`: what only throws or freezes them)
		var hit := ev.filter(func(e): return e[1] == k)
		if not hit.is_empty() or (thrown and (seen[k]["frozen"] > 0.0 or seen[k]["far"] > 0.3)):
			var p: Vector2 = from_at[k] if thrown else hit[0][4]
			far = maxf(far, p.distance_to(mid) - pack[k].r)
	skip_last = false
	return far


# --- the run ---

func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var one: String = M._arg("cls")
	print("CARDSTRUE the cards as they are with the switch %s" % ("ON" if CT.CARDS_TRUE else "off"))
	print("CARDSTRUE | hero | level | card | what | card says | game gives | unit | verdict | the card")
	for c in ORDER:
		if one != "" and one != c:
			continue
		if c == "demon" and not preload("res://scripts/heroes/demon.gd").on():
			continue
		M.set_class(c, true)
		M.go_to("floor2", "down")
		await M._wait(1.2)
		if M.sight != null:
			M.sight.see_all()
		h.walked = 5.0
		h.practice = false
		h.first_levels = true
		if not M._w_find():
			print("CARDSTRUE: no hall")
			return
		home = M._w_home
		way = M._w_face
		side = Vector2(way.y, -way.x)
		var near: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.elite and not m.boss and m.kind == "skeleton")
		for m in M._monsters.list:
			if near.size() < 8 and is_instance_valid(m) and not m.dead and not m.elite and not m.boss and not near.has(m) and m.kind != "bat":
				near.append(m)
		pack = near.slice(0, 8)
		for o in M._monsters.list:
			if is_instance_valid(o) and not pack.has(o):
				o.queue_free()
		for sl in M.loot.gear:
			if sl != "mainhand":
				M.loot.gear[sl] = null
		Talents.ready_up()
		h.talents = Talents.starting(c)
		h.talents_changed()
		K = h.kit
		print("CARDSTRUE # %s: %d to strike, his weapon %s" % [c, pack.size(), str(M.loot.gear["mainhand"]["name"])])
		var part: String = M._arg("part")
		if part == "fit":
			await _fits()
			continue
		for l in ([] if part == "tree" else [1, 10, 20]):
			_level(l)
			await call("_moves_" + c)
			await _gear(c)
		_level(20)
		if part != "moves":
			await call("_tree_" + c)
	Mon.tracing = false
	print("CARDSTRUE: %d numbers, %d as the card says, %d not: %s" % [n, right, wrong.size(), ", ".join(PackedStringArray(_once(wrong)))])


func _once(a: Array) -> Array:
	var out: Array = []
	for x in a:
		if not out.has(x):
			out.append(x)
	return out


## THE GEAR SCREEN: eight hits and more of each open move at his weapon's own roll, against hit_range; how often, against _pace.
func _gear(_c: String) -> void:
	pin = false
	var L = M.loot
	L.derive()
	var inv = M._inv
	for i in 3:
		if not h.move_open(i):
			continue
		await _lay([[1.3, 0.0]], _base())
		var rg: Array = inv.hit_range(i)
		var got: Array = []
		var tries := 0
		while got.size() < 8 and tries < 8:
			tries += 1
			await _lay([[_stand(i), 0.0]])
			if i == 0:
				await _tap(_at(_stand(i)), 1 if h.cls != "brawler" else 3)
			elif i == 1:
				await _hold_it(_at(_stand(i)), 1.6 if float(Words.skill(h.loadout.id(i)).get("channel", 0.0)) > 0.0 else 0.0)
			else:
				await _swipe_to(_at(_swipe_far()))
			await _run(3.2 if h.loadout.id(i) == "golem" else (1.6 if h.cls == "brawler" else 1.2))
			got.append_array(_of(0, false))
		if got.is_empty():
			print("CARDSTRUE GEAR %s %d %s: nothing struck" % [h.cls, lv, h.loadout.id(i)])
			continue
		var lo: float = got.min()
		var hi: float = got.max()
		print("CARDSTRUE GEAR | %s | %d | %s | shown %d to %d | %d hits, %d to %d | %s | pace shown \"%s\"" % [h.cls, lv, h.loadout.id(i), rg[0], rg[1], got.size(), int(lo), int(hi),
			"inside" if lo >= rg[0] - 0.5 and hi <= rg[1] + 0.5 else "OUTSIDE", inv._pace(i)[1]])
	# (how often: the tap kept down 6 s; the wait of the hold and the swipe, from its use to its being ready)
	await _lay([[_stand(0), 0.0]])
	var u0: int = h.uses[0]
	var first := [-1.0, -1.0, u0, u0]
	var tick := func() -> void:
		h.auto_attack = true
		if h.uses[0] > int(first[2]):
			first[2] = h.uses[0]
			if first[0] < 0.0:
				first[0] = clock
				first[3] = h.uses[0]
			first[1] = clock
	each_frame = tick
	await _run(8.0)
	each_frame = Callable()
	var uses: float = float(int(first[2]) - int(first[3]))
	print("CARDSTRUE GEAR | %s | %d | %s | pace shown %s | given %.2f a second" % [h.cls, lv, h.loadout.id(0), inv._pace(0)[0], uses / maxf(0.01, float(first[1]) - float(first[0]))])
	for i in [1, 2]:
		if not h.move_open(i):
			continue
		await _lay([])
		if i == 1:
			await _hold_it(_at(3.0), 2.6 if float(Words.skill(h.loadout.id(i)).get("channel", 0.0)) > 0.0 else 0.0)
		else:
			await _swipe_to(_at(3.0))
		_fresh()
		var w0 := [-1.0]
		each_frame = func() -> void:
			var c0: float = (h._whirl_cd if i == 1 else h._lunge_cd) if K == null else (K.cd[i] if K.charges[i] < K.max_charges[i] else 0.0)
			if c0 > 0.0:
				w0[0] = maxf(w0[0], c0)
		await _run(1.0)
		each_frame = Callable()
		print("CARDSTRUE GEAR | %s | %d | %s | wait shown %s | given %.2f s" % [h.cls, lv, h.loadout.id(i), inv._pace(i)[0], w0[0]])
	pin = true
	_stats()


func _base() -> Array:
	return Talents.starting(h.cls)


## Where one stands to be struck by move i, and how far his swipe goes to strike it.
func _stand(i: int) -> float:
	match h.cls:
		"warrior":
			return 1.3 if i < 2 else 4.0
		"brawler":
			return 1.4
		"tinkerer":
			return 4.0 if i < 2 else 0.9
		"ranger":
			return 4.0 if i < 2 else -0.6
		"warlock":
			return 4.0 if i < 2 else 2.0
	return 4.0 if i < 2 else 3.4


func _swipe_far() -> float:
	return {"warrior": 3.0, "brawler": 1.6, "warlock": 4.0}.get(h.cls, 3.4)


# --- THE WARRIOR ---

func _moves_warrior() -> void:
	for arm in [["greatsword"], ["greatsword", "gswhirlwind"], ["battleaxe"], ["warhammer"]]:
		var w: String = arm[0]
		if arm.size() > 1 and lv < 5:
			continue
		# TAP
		if arm.size() == 1:
			await _lay([[1.3, 0.0]], arm)
			var id: String = h.loadout.id(0)
			await _tap(_at(1.3))
			await _run(0.6)
			_row(id, "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")
		if h.move_open(1):
			await _lay([[1.6, 0.0]], arm)
			var id: String = h.loadout.id(1)
			await _hold_it(_at(3.0), 3.0 if id == "whirlwind" else 0.0)
			await _run(1.6)
			_row(id, "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")
			if id == "whirlwind":
				var ts := ev.filter(func(e): return e[1] == 0 and not e[3]).map(func(e): return e[0])
				_row(id, "every (\\d[\\d.]*) seconds", (float(ts.back()) - float(ts[0])) / (ts.size() - 1), "s", "between hits")
				_row(id, "spin for (\\d[\\d.]*) seconds", float(ts.back()) - float(ts[0]), "s", "in all")
			if id == "axethrow":
				_row(id, "again for (\\d+)% damage", _pc(_nth(0, 1)), "%", "coming back")
			if id == "quake":
				_row(id, "stunned for (\\d[\\d.]*) seconds", seen[0]["stun"], "s", "stun")
			if lv == 20:
				if id in ["whirl", "whirlwind"]:
					_row(id, "within (\\d[\\d.]*) tiles", await _reach_of(home, 1.6, func(): await _hold_it(_at(3.0), 1.0 if id == "whirlwind" else 0.0), 1.0, arm), "reach", "reach")
				elif id == "quake":
					_row(id, "within (\\d[\\d.]*) tiles", await _reach_of(_at(1.4), 1.6, func(): await _hold_it(_at(3.0)), 1.4, arm), "reach", "reach, about a spot 1.4 tiles ahead")
				else:
					_row(id, "up to (\\d[\\d.]*) tiles", await _line_far(4.6, func(): await _hold_it(_at(9.0)), 2.0, arm) - 0.45, "tiles", "reach")
		if h.move_open(2):
			await _lay([[4.0, 0.0]], arm)
			var id: String = h.loadout.id(2)
			await _swipe_to(_at(3.0))
			await _run(1.2)
			_row(id, "for (\\d+)% damage", _pc(_nth(0)), "%", "a hit")
			if id == "charge":
				_row(id, "again for (\\d+)% damage", _pc(_nth(0, 1)), "%", "again where he stops")
			if lv == 20:
				await _lay([], arm)
				await _swipe_to(_at(9.0))
				await _run(1.0)
				_row(id, "up to (\\d[\\d.]*) tiles", h.world.distance_to(home), "tiles", "how far")
				if id != "charge":
					var ahead := 1.5 if id == "chop" else 1.0
					_row(id, "within (\\d[\\d.]*) tiles", await _reach_of(_at(3.0 + ahead), 1.2, func(): await _swipe_to(_at(3.0)), 1.2, arm), "reach", "reach, about a spot %.1f tiles ahead of him" % ahead)


## The furthest of the pack, set in a line out from `lo` by a tile's half, that `act` strikes (the near edge).
func _line_far(lo: float, act: Callable, secs: float, list = null) -> float:
	var at: Array = []
	for k in pack.size():
		at.append([lo + 0.3 * k + pack[k].r, 0.0])
	await _lay(at, list)
	await act.call()
	await _run(secs)
	var far := -1.0
	for k in pack.size():
		if not _of(k).is_empty():
			far = maxf(far, lo + 0.3 * k)
	return far


func _hit_of(list: Array, at := 1.3) -> float:
	await _lay([[at, 0.0]], list)
	await _tap(_at(at))
	await _run(0.6)
	return _nth(0)


func _tree_warrior() -> void:
	var gs := ["greatsword"]
	var ax := ["battleaxe"]
	var hm := ["warhammer"]
	# the weapon cards' own numbers
	await _lay([[1.6, 0.0]], gs)
	await _hold_it(_at(3.0))
	await _run(1.0)
	_row("t:greatsword", "(\\d+)% damage", _pc(_nth(0)), "%", "Whirl")
	await _lay([[1.6, 0.0]], gs + ["gswhirlwind"])
	await _hold_it(_at(3.0), 2.6)
	await _run(0.4)
	_row("t:gswhirlwind", "(\\d+)% damage", _pc(_nth(0)), "%", "a turn")
	# Twin Axes: one aside, in one axe's way alone
	await _lay([[3.4, 0.85]], ax + ["twinaxes"])
	await _hold_it(_at(5.0))
	await _run(2.0)
	_share("t:twinaxes", "", _nth(0), 0.0, "an axe")
	# Rend: over time against the hit
	await _lay([[1.3, 0.0]], ax + ["rend"])
	await _tap(_at(1.3))
	await _run(4.0)
	_row("t:rend", "(\\d+)% of attack damage", 100.0 * _sum(_of(0, true)) / _nth(0), "% ticks", "h, the bleed in all")
	_row("t:rend", "over (\\d+) seconds", _span(0), "ticks", "how long")
	# Red Mist
	await _lay([[1.3, 0.0]], ax + ["redmist"])
	var r0: float = h.rate()
	for q in 9:
		h.killed(pack[0])
		if q == 0:
			_row("t:redmist", "(\\d+)% increased", 100.0 * (h.rate() / r0 - 1.0), "%", "a kill")
			_row("t:redmist", "for (\\d+) seconds", h.red_mist_t, "s", "how long")
	_row("t:redmist", "up to (\\d+) times", (h.rate() / r0 - 1.0) / 0.08, "n", "at most")
	# Tremors: near, all three; each a tenth wider than the last
	await _lay([[1.6, 0.0]], hm + ["tremors"])
	await _hold_it(_at(3.0))
	await _run(2.0)
	for q in 3:
		_row("t:tremors", ["for (\\d+)%", "for \\d+%, (\\d+)%", "and (\\d+)% damage"][q], _pc(_nth(0, q)), "%", "shake %d" % (q + 1))
	var te := ev.filter(func(e): return e[1] == 0 and not e[3]).map(func(e): return e[0])
	_row("t:tremors", "(\\d[\\d.]*) seconds apart", float(te[1]) - float(te[0]), "s", "apart")
	var r1: float = await _reach_of(_at(1.4), 2.6, func(): await _hold_it(_at(3.0)), 2.2, hm + ["tremors"])
	_row("t:tremors", "each (\\d[\\d.]*) tiles wider", (r1 - 2.0) / 2.0, "tiles", "wider, a shake")
	# Heavy Head
	await _hit_of(hm + ["heavyhead"])
	_row("t:heavyhead", "stuns for (\\d[\\d.]*) seconds", seen[0]["stun"], "s", "stun")
	# Bulldozer
	await _lay([[2.0, 0.0]], hm + ["bulldozer"])
	await _swipe_to(_at(4.0))
	await _run(1.4)
	_row("t:bulldozer", "for (\\d[\\d.]*) seconds", seen[0]["stun"], "s", "stun")
	await _iron(gs)


## How long what works over time worked: the first hit to the last tick of it.
func _span(k: int) -> float:
	var o := ev.filter(func(e): return e[1] == k and e[3])
	var f := ev.filter(func(e): return e[1] == k and not e[3])
	if o.is_empty() or f.is_empty():
		return 0.0
	return float(o.back()[0]) - float(f[0][0])


func _iron(w: Array) -> void:
	await _lay([], w)
	var a0: float = h._talent_armour()
	await _lay([], w + ["thickskin"])
	h.life = h.max_life * 0.49
	_row("t:thickskin", "(\\d+)% more", 100.0 * (h._talent_armour() / a0 - 1.0), "%", "armour")
	await _lay([[1.3, 0.0]], w + ["bulwark"])
	_row("t:bulwark", "(\\d+)% increased", 100.0 * (h._talent_armour() / a0 - 1.0), "%", "armour, one near")
	await _lay([[1.0, 0.0], [-1.0, 0.0], [0.0, 1.0], [0.0, -1.0], [0.8, 0.8], [-0.8, 0.8], [0.8, -0.8]], w + ["bulwark"])
	_row("t:bulwark", "up to (\\d+)%", 100.0 * (h._talent_armour() / a0 - 1.0), "%", "armour, seven near")
	await _lay([[1.5, 0.0]], w + ["shieldwall"])
	h._shield_burst()
	await _run(0.6)
	_row("t:shieldwall", "knocked back (\\d[\\d.]*) tiles", seen[0]["far"], "tiles", "back")
	_row("t:shieldwall", "stunned for (\\d[\\d.]*) second", seen[0]["stun"], "s", "stun")
	_row("t:shieldwall", "within (\\d[\\d.]*) tiles", await _reach_of(home, 2.0, func(): h._shield_burst(), 0.5, w + ["shieldwall"], Callable(), true), "reach", "reach")
	await _lay([[1.5, 0.0]], w + ["secondwind"])
	h._invuln = 0.0
	h.second_wind()
	_row("t:secondwind", "for (\\d+) second", h._invuln, "s", "unhurt")
	await _run(0.6)
	_row("t:secondwind", "by (\\d[\\d.]*) tiles", seen[0]["far"], "tiles", "back")
	_row("t:secondwind", "within (\\d[\\d.]*) tiles", await _reach_of(home, 2.0, func(): h.second_wind(), 0.5, w + ["secondwind"], Callable(), true), "reach", "reach")
	crits = true
	await _lay([[1.3, 0.0]], w + ["honededge"])
	await _tap(_at(1.3))
	await _run(4.0)
	crits = false
	_row("t:honededge", "(\\d+)% of attack damage", 100.0 * _sum(_of(0, true)) / _nth(0), "% ticks", "h, the bleed in all")
	_row("t:honededge", "over (\\d+) seconds", _span(0), "ticks", "how long")
	await _lay([[1.3, 0.0]], w + ["giantslayer"])
	pack[0].elite = true
	await _tap(_at(1.3), 14)
	await _run(0.6)
	_row("t:giantslayer", "take (\\d+)% more", 100.0 * (_nth(0, 1) / _nth(0) - 1.0), "%", "the second hit")
	_row("t:giantslayer", "up to (\\d+) times", (_nth(0, 13) / _nth(0) - 1.0) / 0.03, "n", "at most")
	var b0: float = await _hit_of(w)
	await _lay([[1.3, 0.0]], w + ["executioner"])
	pack[0].life = pack[0].max_life * 0.24
	last[0] = pack[0].life
	await _tap(_at(1.3))
	await _run(0.6)
	_row("t:executioner", "(\\d+)% more", 100.0 * (_nth(0) / b0 - 1.0), "%", "under a quarter")
	await _lay([[1.3, 0.0]], w + ["mastertop"])
	await _tap(_at(1.3), 8)
	await _run(0.6)
	var at_ := -1
	for q in _of(0, false).size():
		if at_ < 0 and _nth(0, q) > b0 * 1.2:
			at_ = q + 1
	_row("t:mastertop", "Every (\\d+)th hit", float(at_), "n", "the first critical")
	await _lay([], w + ["unbreakable"])
	h.unbroken = false
	h.life = 5.0
	h._invuln = 0.0
	h.barrier = 0.0
	h.unhurt = false
	h.hurt(1e9, true)
	h.unhurt = true
	_row("t:unbreakable", "at (\\d+) life", h.life, "n", "life left")
	_row("t:unbreakable", "for (\\d+) seconds", h._invuln, "s", "unhurt")
	h.unbroken = false


# --- THE RANGER ---

func _moves_ranger() -> void:
	await _lay([[4.0, 0.0]], [])
	await _tap(_at(4.0))
	await _run(0.8)
	_row("shot", "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")
	if h.move_open(1):
		await _lay([[5.0, 0.0]], [])
		await _hold_it(_at(5.0))
		await _run(4.5)
		_row("volley", "(\\d+)% damage", _pc(_nth(0)), "%", "an arrow")
		_row("volley", "for (\\d[\\d.]*) seconds", 2.4 if K.volleys.is_empty() else 9.0, "s", "how long (its own count: 24 arrows, 0.1 s apart)")
		print("CARDSTRUE NOTE volley: %d arrows struck the one in its middle, %.0f%% in all" % [_of(0, false).size(), _pc(_sum(_of(0)))])
		if lv == 20:
			var vr: float = await _reach_of(_at(4.0), 2.4, func(): await _hold_it(_at(4.0)), 4.0, [])
			print("CARDSTRUE NOTE volley: its arrows come down within 2.2 tiles, each hitting within 0.8: the furthest struck %.2f tiles from its middle" % vr)
	if h.move_open(2):
		await _lay([[-0.6, 0.0]], [])
		await _swipe_to(_at(9.0))
		await _run(1.0)
		_row("trap", "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")
		_row("trap", "up to (\\d[\\d.]*) tiles", h.world.distance_to(home), "tiles", "how far")
		_row("trap", "Holds (\\d) charges", float(K.max_charges[2]), "n", "charges")
		if lv == 20:
			_row("trap", "within (\\d[\\d.]*) tiles", await _reach_of(home, 1.4, func(): await _swipe_to(_at(9.0)), 0.8, [], func(): _put(pack[0], home - way * 0.9)), "reach", "reach")


func _tree_ranger() -> void:
	# the moves her tree gives
	await _lay([[4.0, 0.0]], ["snare"])
	await _tap(_at(4.0))
	await _run(3.6)
	for id in ["snare", "t:snare"]:
		_row(id, "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")
		_row(id, "stunned for (\\d[\\d.]*) seconds", seen[0]["stun"], "s", "stun")
	_row("snare", "within (\\d[\\d.]*) tiles", await _reach_of(_at(4.0), 0.9, func(): await _tap(_at(4.0)), 3.4, ["snare"], func(): _put(pack[0], _at(4.0))), "reach", "reach")
	for full in [true, false]:
		await _lay([[5.0, 0.0]], ["snipe"])
		if full:
			await _hold_it(_at(5.0), 2.2)
		else:
			# (not drawn at all: the least there is)
			K.snipe_power = 0.0
			K._deliver(1, h.world, _at(5.0), 1.0, true)
		await _run(1.0)
		_row("t:snipe", "to (\\d+)% damage" if full else "Deals (\\d+)%", _pc(_nth(0)), "%", "drawn whole" if full else "let go at once")
		_row("snipe", "to (\\d+)% damage" if full else "Deals (\\d+)%", _pc(_nth(0)), "%", "drawn whole" if full else "let go at once")
		if full:
			_row("t:snipe", "knocks back (\\d[\\d.]*) tiles", seen[0]["far"], "tiles", "back, drawn whole")
	if preload("res://scripts/heroes/ranger_bow.gd").RANGER_BOW_TRAPS:
		await _tree_ranger_bow()
	else:
		await _lay([], ["wildcompanion", "rally"])
		await _hold_it(_at(3.0))
		await _run(0.6)
		_row("rally", "for (\\d+) seconds", K.rally_t + clock - 0.3, "s", "how long")
	# her own
	for id in ["evasive"]:
		await _lay([], [id])
		await _swipe_to(_at(3.0))
		_row("t:evasive", "for (\\d+) seconds", h.evasive_t + clock, "s", "how long")
		_row("t:evasive", "at least (\\d+)%", 100.0 * h.dodge_chance(), "%", "dodge")
	await _lay([[4.0, 0.0]], ["countershot"])
	h.counter_ready = true
	await _tap(_at(4.0))
	await _run(1.0)
	_row("t:countershot", "back (\\d[\\d.]*) tiles", seen[0]["far"], "tiles", "back")
	await _lay([[4.0, 0.0]], ["quickdraw"])
	await _tap(_at(4.0), 6)
	await _run(1.0)
	var ts := ev.filter(func(e): return e[1] == 0 and not e[3]).map(func(e): return e[0])
	var nth := -1
	for q in range(1, ts.size()):
		if nth < 0 and float(ts[q]) - float(ts[q - 1]) < 0.2:
			nth = q
	_row("t:quickdraw", "Every (\\d+)th", float(nth), "n", "the arrow that flies twice")
	await _lay([[4.0, 0.0]], ["longshot"])
	await _tap(_at(4.0))
	await _run(1.0)
	_row("t:longshot", "back (\\d[\\d.]*) tiles", seen[0]["far"], "tiles", "back")
	await _lay([], ["lightstep"])
	_row("t:lightstep", "holds (\\d) charges", float(K.max_charges[2]), "n", "charges")
	crits = true
	var c0: float = await _shot_at([], 0)
	var c1: float = await _shot_at(["huntersmark"], 0, func(): pack[0].mark_t = 5.0)
	crits = false
	var c2: float = await _shot_at([], 0)
	_row("t:huntersmark", "(\\d+)% more critical", 100.0 * ((c1 / c2 - 1.0) / (c0 / c2 - 1.0) - 1.0), "%", "critical damage")
	_row("t:widetraps", "within (\\d[\\d.]*) tiles", await _reach_of(home, 3.6, func(): await _swipe_to(_at(9.0)), 0.8, ["widetraps"], func(): _put(pack[0], home - way * 0.9), true), "reach", "pulled from")
	await _lay([], ["minefield"])
	await _swipe_to(_at(9.0))
	_row("t:minefield", "lays (\\d) traps", float(K.traps.size()), "n", "traps")
	# Split Shot: an arrow that has killed, split; the ones it makes strike two beside
	await _lay([[3.0, 0.0], [5.6, 0.0]], ["splitshot"])
	pack[0].life = 5.0
	last[0] = 5.0
	pack[0].max_life = 5.0
	await _tap(_at(3.0))
	await _run(1.0)
	_share("t:splitshot", "for ", _nth(1), 1.303 * RAW * _grown(), "a split arrow")
	pack = pack.filter(func(m): return is_instance_valid(m) and not m.dead)
	await _lay([[7.0, 0.0]], ["steadyaim"])
	await _run(1.3)
	var st: float = K.still_t
	_row("t:steadyaim", "for (\\d) second", 1.0 if st >= 1.0 else 9.0, "s", "how long still")
	var f0: float = await _shot_at([], 0, Callable(), 9.4)
	var f1: float = await _shot_at(["farsight"], 0, Callable(), 9.4)
	var f2: float = await _shot_at(["farsight"], 0, Callable(), 7.4)
	print("CARDSTRUE NOTE farsight: at 9.4 tiles x%.2f, at 7.4 x%.2f of a plain arrow's" % [f1 / f0, f2 / f0])
	_row("t:venom", "within (\\d[\\d.]*) tiles", await _venom_r(), "tiles", "the cloud")
	_row("t:venom", "for (\\d+) seconds", h.wakes.list.back()["dur"], "s", "the cloud")
	_row("t:venom", "up to (\\d+) times", float(Words.poison_most(h)), "n", "doses")


## HIS TREE WITH BOW AND TRAPS (heroes/ranger_bow.gd, its switch on): the three new cards.
func _tree_ranger_bow() -> void:
	# (the third arrow in the first: one beside it struck by what is ripped out alone)
	await _lay([[4.0, 0.0], [4.0, 1.6]], ["barbedarrows"])
	await _tap(_at(4.0), 3)
	await _run(1.2)
	_share("t:barbedarrows", "for ", _nth(1), 1.303 * RAW * _grown(), "ripped out")
	# (a trap bursts under one behind him, then leaps at the next)
	await _lay([[-0.6, 0.0], [-4.0, 0.0]], ["leapingtraps"])
	await _swipe_to(_at(9.0))
	await _run(2.0)
	_row("t:leapingtraps", "for (\\d+)% of the trap's", 100.0 * _nth(1) / maxf(1.0, _nth(0)), "%", "its leap, of the trap's")


func _venom_r() -> float:
	await _lay([[2.0, 0.0]], ["venom"])
	pack[0].dose(5.0)
	h.killed(pack[0])
	return h.wakes.list.back()["r"]


func _shot_at(list: Array, k: int, need := Callable(), at := 4.0) -> float:
	await _lay([[at, 0.0]], list)
	if need.is_valid():
		need.call()
	await _tap(_at(at))
	await _run(1.0)
	return _nth(k)


# --- THE MAGE ---

func _moves_mage() -> void:
	await _lay([[3.0, 0.0], [5.0, 0.0]], [])
	await _tap(_at(3.0))
	await _run(1.0)
	_row("wave", "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")
	if h.move_open(1):
		await _lay([[4.0, 0.0]], [])
		await _hold_it(_at(4.0))
		await _run(7.0)
		_row("orb", "(\\d+)% damage", _pc(_nth(0)), "%", "a wave")
		var ts := ev.filter(func(e): return e[1] == 0 and not e[3]).map(func(e): return e[0])
		_row("orb", "every (\\d[\\d.]*) second", float(ts[1]) - float(ts[0]), "s", "between waves")
		_row("orb", "for (\\d[\\d.]*) seconds", float(ts.size()), "n", "waves, one a second")
		if lv == 20:
			_row("orb", "within (\\d[\\d.]*) tiles", await _reach_of(_at(4.0), 1.8, func(): await _hold_it(_at(4.0)), 1.0, []), "reach", "reach")
			for q in 3:
				await _hold_it(_at(3.0 + q))
				K.charges[1] = 1
				await _run(0.5)
			_row("orb", "Up to (\\d) Orbs", float(K.orbs.size()), "n", "at once")
	if h.move_open(2):
		await _lay([[4.4, 0.0]], [])
		await _swipe_to(_at(3.4))
		await _run(0.6)
		_row("warp", "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")
		if lv == 20:
			await _lay([], [])
			await _swipe_to(_at(9.0))
			await _run(0.3)
			_row("warp", "up to (\\d[\\d.]*) tiles", h.world.distance_to(home), "tiles", "how far")
			_row("warp", "within (\\d[\\d.]*) tiles", await _reach_of(_at(3.4), 1.2, func(): await _swipe_to(_at(3.4)), 0.5, []), "reach", "reach")


## Her tree's moves set on her tap (0) or her hold (1).
func _learned(list: Array, slot: int, id: String, at: Array) -> void:
	await _lay(at, list)
	h.picks["@tap" if slot == 0 else "@hold"] = id
	h.talents_changed()
	if h.loadout.id(slot) != id:
		print("CARDSTRUE NOTE %s would not go on %d: %s" % [id, slot, h.loadout.id(slot)])


func _tree_mage() -> void:
	tap_hit = await _shot_at([], 0)
	await _learned(["ball"], 0, "ball", [[4.0, 0.0], [4.9, 0.6]])
	await _tap(_at(4.0))
	await _run(1.2)
	for id in ["ball", "t:ball"]:
		_row(id, "first enemy hit for (\\d+)% damage", _pc(_nth(0)), "%", "the one hit")
		_row(id, "and for (\\d+)% damage", _pc(_nth(1)), "%", "those beside")
	await _learned(["spear"], 0, "spear", [[4.0, 0.0], [6.0, 0.0]])
	await _tap(_at(4.0))
	await _run(1.0)
	for id in ["spear", "t:spear"]:
		_row(id, "(\\d+)% damage", _pc(_nth(1)), "%", "the second in its line")
	await _learned(["beam"], 1, "beam", [[4.0, 0.0]])
	await _hold_it(_at(5.0), 3.0)
	await _run(0.5)
	var ts := ev.filter(func(e): return e[1] == 0 and not e[3]).map(func(e): return e[0])
	for id in ["beam", "t:beam"]:
		_row(id, "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")
		_row(id, "every (\\d[\\d.]*) seconds", (float(ts.back()) - float(ts[0])) / maxf(1.0, ts.size() - 1.0), "s", "between hits")
		_row(id, "for (\\d[\\d.]*) seconds", float(ts.back()) - float(ts[0]), "ticks", "in all")
	h.picks = {}
	# a ground that burns: what one in it loses a second
	for g in [["kindling", 0.3], ["flamewarp", 0.4]]:
		await _lay([[1.0, 0.0]], [g[0]])
		if g[0] == "kindling":
			h._kindle(_at(1.0), 0)
		else:
			K._talent_warp(_at(1.0), _at(5.0))
		var dur: float = h.wakes.list.back()["dur"]
		var burnt := [0.0]
		each_frame = func() -> void: burnt[0] = maxf(burnt[0], pack[0].burn_t)
		await _run(3.0 if g[0] == "flamewarp" else 2.0)
		_row("t:" + g[0], "for (\\d+) seconds", dur, "s", "the ground")
		_share("t:" + str(g[0]), "", pack[0].burn_dps, 0.0, "a second")
		# (taken out of it: as long as the last of its bites gave)
		_row("t:" + str(g[0]), "(\\d+) seconds after", burnt[0], "s", "it burns on, out of the ground")
	# Hearth
	for t in [[], ["fuel"]]:
		await _lay([[2.0, 0.0]], t)
		pack[0].damage(10000.0, "fire", false, false, [], false, false, 0)
		pack[0].set_alight(1.0, 9.0)
		pack[0].damage(10000.0, "fire", false, false, [], false, false, 0)
		var lost: float = 1e10 - pack[0].life - 10000.0
		if not t.is_empty():
			_row("t:fuel", "(\\d+)% more damage", 100.0 * (lost / 10000.0 - 1.0), "%", "fire on the burning, against fire on the rest")
		else:
			print("CARDSTRUE NOTE without Hearth a fire hit on a burning enemy does %.0f%% more already" % [100.0 * (lost / 10000.0 - 1.0)])
	# Inferno
	await _lay([[2.0, 0.0], [3.0, 0.0]], ["inferno"])
	pack[0].set_alight(1.0, 9.0)
	pack[0].max_life = 40000.0
	h.killed(pack[0])
	await _run(0.3)
	_row("t:inferno", "for (\\d+)% of their maximum", 100.0 * _nth(1) / 40000.0, "%", "of its life")
	_fresh()
	await _run(4.0)
	_row("t:inferno", "over (\\d+) seconds", 3.0 * _sum(_of(1)) / 10000.0, "ticks", "the burn, the same again")
	_row("t:inferno", "within (\\d[\\d.]*) tiles", await _reach_of(_at(3.0), 1.4, func(): _die_at(_at(3.0), "burn_t"), 0.5, ["inferno"]), "reach", "reach")
	# Charged
	await _lay([[2.0, 0.0], [3.5, 1.0], [5.0, 0.0], [6.5, 1.0], [8.0, 0.0], [9.5, 1.0]], ["charged"])
	K.charge = 1.0
	K.release_charge(pack[0], pack[0].world)
	await _run(0.1)
	_share("t:charged", "for ", _nth(0), 0.0, "the bolt")
	var cn := 0
	for k in pack.size():
		cn += 0 if _of(k).is_empty() else 1
	_row("t:charged", "up to (\\d+) enemies", float(cn), "n", "struck")
	# Storm Warp, Stormcaller, Overload
	await _lay([[1.0, 0.0], [1.5, 1.0], [2.0, -1.0], [2.5, 0.0], [1.0, 2.0], [1.0, -2.0]], ["stormwarp"])
	K._talent_warp(_at(-3.0), _at(0.0))
	await _run(0.1)
	_share("t:stormwarp", "for ", _nth(0), 0.0, "a bolt")
	cn = 0
	for k in pack.size():
		cn += 0 if _of(k).is_empty() else 1
	_row("t:stormwarp", "up to (\\d+) enemies", float(cn), "n", "struck")
	await _lay([[3.0, 0.0]], ["stormcaller"])
	await _run(5.0)
	ts = ev.filter(func(e): return e[1] == 0 and not e[3]).map(func(e): return e[0])
	_share("t:stormcaller", "for ", _nth(0), 0.0, "a bolt")
	_row("t:stormcaller", "Every (\\d+) seconds", float(ts[1]) - float(ts[0]), "s", "between")
	await _lay([[3.0, 0.0], [4.0, 1.0], [4.0, -1.0], [5.0, 0.0], [5.5, 1.5]], ["overload"])
	pack[0].shock_t = 3.0
	h.killed(pack[0])
	await _run(0.1)
	_share("t:overload", "deal ", _nth(1), 0.0, "a bolt")
	cn = 0
	for k in range(1, pack.size()):
		cn += 0 if _of(k).is_empty() else 1
	_row("t:overload", "the (\\d+) nearest", float(cn), "n", "struck")
	# frost
	await _lay([[2.0, 0.0]], ["deepfreeze"])
	pack[0].frozen_t = 1.0
	h.hit_monster(pack[0], 0, 1.0, false)
	await _run(1.0)
	_row("t:deepfreeze", "back (\\d+) tiles", seen[0]["far"], "tiles", "back")
	_row("t:frostwarp", "within (\\d[\\d.]*) tiles", await _reach_of(home, 1.8, func(): K._talent_warp(home, _at(5.0)), 0.2, ["frostwarp"], Callable(), true), "reach", "reach")
	await _lay([[2.0, 0.0], [3.0, 0.0]], ["shatter"])
	pack[0].frozen_t = 1.0
	h.hit_monster(pack[1], 0, 1.0, false)
	h.hit_monster(pack[0], 0, 1.0, false)
	await _run(0.05)
	_row("t:shatter", "(\\d+)% more damage", 100.0 * (_nth(0) / _nth(1) - 1.0), "%", "on the frozen")
	pack[0].frozen_t = 1.0
	h.killed(pack[0])
	await _run(0.05)
	_row("t:shatter", "by (\\d+)%", 100.0 * seen[1]["chill"], "%", "slow")
	_row("t:shatter", "for (\\d[\\d.]*) seconds", seen[1]["chill_t"], "s", "slow")
	# the Aura
	for kind in ["fire", "lightning", "frost"]:
		await _lay([[1.5, 0.0]], ["aura"])
		h.picks["aura"] = kind
		h.auto_change = true
		await _run(0.1)
		var on0: float = K.aura["on"]
		await _run(4.0)
		if kind == "fire":
			_row("t:aura", "within (\\d[\\d.]*) tiles", K.aura_now().get("r", 0.0), "tiles", "reach")
			_row("t:aura", "for (\\d+) seconds", on0 + 0.07, "s", "how long")
			_share("t:aura", "take ", _sum(_of(0)) / 4.1, 0.0, "a second")
			await _run(3.0, func(): return K.aura["on"] <= 0.0)
			_row("t:aura", "(\\d+) second cooldown", K.aura["wait"], "s", "wait")
		elif kind == "lightning":
			_share("t:aura", "for ", _nth(0), 0.0, "a bolt")
			ts = ev.filter(func(e): return e[1] == 0 and not e[3]).map(func(e): return e[0])
			_row("t:aura", "every (\\d[\\d.]*) seconds", (float(ts.back()) - float(ts[0])) / (ts.size() - 1.0), "s", "between bolts")
		else:
			_row("t:aura", "Barrier of (\\d+)%", 100.0 * h.shield / h.max_life, "%", "of his life")
			_row("t:aura", "slowed by (\\d+)%", 100.0 * seen[0]["chill"], "%", "slow")
	h.picks = {}
	# defence
	await _lay([], [])
	var b0: float = h.max_barrier
	await _lay([[1.5, 0.0]], ["iceshell"])
	M.loot.derive()
	_row("t:iceshell", "of (\\d+)% of your", 100.0 * (h.max_barrier - b0) / h.max_life, "%", "of his life")
	h._ice_shell()
	await _run(0.05)
	_row("t:iceshell", "for (\\d+) seconds", seen[0]["frozen"], "s", "frozen")
	await _lay([], ["iceshell", "wardingwarp"])
	M.loot.derive()
	h.barrier = 0.0
	K._talent_warp(home, _at(3.0))
	_row("t:wardingwarp", "(\\d+)% of your", 100.0 * h.barrier / h.max_barrier, "%", "of the barrier")
	await _lay([], [])
	M.loot.derive()


## One of the pack dying at `at` with `ill` on it, its place taken by none (the last of them, put there).
func _die_at(at: Vector2, ill: String) -> void:
	var m = pack.back()
	skip_last = true
	_put(m, at)
	m.max_life = 40000.0
	m.life = 1e9
	last[pack.size() - 1] = 1e9
	from_at[pack.size() - 1] = at
	m.set(ill, 9.0)
	h.killed(m)


# --- THE WARLOCK ---

func _moves_warlock() -> void:
	await _lay([[4.0, 0.0]], [])
	await _tap(_at(4.0))
	await _run(6.0)
	_row("hellbolt", "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")
	_row("hellbolt", "takes (\\d+)% of", 100.0 * _sum(_of(0, true)) / 4.0 / _nth(0), "% ticks", "h, burning, a second")
	_row("hellbolt", "for (\\d+) seconds", _span(0), "ticks", "burning")
	if h.move_open(1):
		await _lay([[5.0, 0.0]], [])
		await _hold_it(_at(5.0))
		await _run(8.0)
		_row("curse", "takes? (\\d+)% damage", _pc(_nth(0)), "%", "the hit itself")
		_row("curse", "Take (\\d+)% of attack", 100.0 * _sum(_of(0, true)) / 6.0 / _nth(0), "% ticks", "h, a second")
		_row("curse", "for (\\d+) seconds", _span(0), "ticks", "how long")
		if lv == 20:
			_row("curse", "within (\\d[\\d.]*) tiles", await _reach_of(_at(4.0), 3.0, func(): await _hold_it(_at(4.0)), 0.8, []), "reach", "reach")
	if h.move_open(2):
		await _lay([[2.0, 0.0]], [])
		await _swipe_to(_at(9.0))
		await _run(0.6)
		_row("smokestep", "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")
		_row("smokestep", "up to (\\d[\\d.]*) tiles", h.world.distance_to(home), "tiles", "how far")
	if lv < 10:
		return
	# THE DEMON
	await _demon([[1.5, 0.0]], [])
	await _tap(_at(1.5))
	await _run(6.0)
	_row("rake", "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")
	_row("rake", "up to (\\d[\\d.]*) tiles", float(Words.skill("rake")["range"]), "tiles", "reach (its own figure)")
	await _demon([[5.4, 0.0]], [])
	pack[0].set_alight(1000.0, 3.0)
	await _hold_it(_at(4.0))
	await _run(0.6)
	_row("damning", "takes? (\\d+)% damage", _pc(_nth(0)), "%", "a hit, over 4 tiles off")
	var owed: float = pack[0].burn_dps * 3.0
	_row("damning", "deals (\\d+)% of its", 100.0 * _sum(_of(0, true)) / maxf(1.0, owed), "% ticks", "the burns on it at once")
	var off: float = _nth(0)
	await _demon([[2.5, 0.0]], [])
	await _hold_it(_at(2.5))
	await _run(0.6)
	_row("damning", "deal (\\d+)% more damage", 100.0 * (_nth(0) / off - 1.0), "%", "within 4 tiles")
	await _demon([[5.4, 0.0]], [])
	await _hold_it(_at(5.4))
	await _run(0.6)
	_row("damning", "back (\\d[\\d.]*) tiles", seen[0]["far"], "tiles", "back")
	if lv == 20:
		await _demon([[7.5, 0.0]], [])
		_row("damning", "within (\\d[\\d.]*) tiles", await _reach_of(home, 5.6, func(): K._become("demon"); K.pact = 30.0; await _hold_it(_at(4.0)), 0.8, []), "reach", "reach")
	await _demon([[2.0, 0.0]], [])
	await _swipe_to(_at(9.0))
	await _run(0.6)
	_row("demonstep", "pass through take (\\d+)% damage", _pc(_nth(0)), "%", "passed through")
	await _demon([[5.0, 0.0]], [])
	await _swipe_to(_at(3.4))
	await _run(1.0)
	_row("demonstep", "tiles for (\\d+)% damage", _pc(_nth(0)), "%", "the burst")
	_row("demonstep", "for (\\d[\\d.]*) seconds", seen[0]["stun"], "s", "stun")


func _demon(at: Array, list: Array) -> void:
	await _lay(at, list)
	K._become("demon")
	K.pact = 30.0


## What a rake takes off a Boss with `left` of its life (a boss for that blow alone: one standing there would shut the hall).
func _boss_rake(left: float) -> float:
	_stats()
	var m = pack[0]
	m.life = m.max_life * left
	var l0: float = m.life
	m.boss = true
	h.hit_monster(m, 0, 1.0, false)
	m.boss = false
	return l0 - m.life


func _tree_warlock() -> void:
	var full := 30.0
	await _demon([[3.0, 0.0]], ["hunger"])
	K.pact = 10.0
	h.killed(pack[0])
	_row("t:hunger", "adds (\\d+) seconds", (K.pact - 10.0) / full * 18.0, "s", "a kill")
	await _demon([[3.0, 0.0]], ["feast"])
	h.life = 1.0
	h.killed(pack[0])
	_row("t:feast", "for (\\d+)% of your", 100.0 * (h.life - 1.0) / h.max_life, "%", "of his life")
	await _demon([[3.0, 0.0]], ["bloodlust"])
	h.killed(pack[0])
	_row("t:bloodlust", "Rake (\\d+)% increased", 100.0 * (K.rate_k() - 1.0), "%", "a kill")
	for q in 20:
		h.killed(pack[0])
	_row("t:bloodlust", "up to (\\d+)%", 100.0 * (K.rate_k() - 1.0), "%", "at most")
	await _demon([[1.5, 0.0]], [])
	await _tap(_at(1.5))
	await _run(0.5)
	var rake: float = _nth(0)
	await _demon([[4.4, 0.0]], ["hellwave"])
	await _tap(_at(4.4), 4)
	await _run(1.0)
	if _card("t:hellwave").contains("% of Claw Rake's damage"):
		_row("t:hellwave", "for (\\d+)% of Claw", 100.0 * _nth(0) / rake, "%", "the wave, of a rake")
	else:
		_row("t:hellwave", "for (\\d+)% damage", _pc(_nth(0)), "%", "the wave")
	_row("t:hellwave", "Every (\\d+)", 4.0 / maxf(1.0, float(_of(0, false).size())), "n", "rakes to a wave")
	await _demon([[3.0, 0.0], [5.0, 0.0]], ["damnedsouls"])
	h.killed(pack[0])
	await _run(1.5)
	if _card("t:damnedsouls").contains("harder than Claw Rake"):
		_row("t:damnedsouls", "(\\d+)% harder", 100.0 * (pack[1].hell_dps / (0.5 * rake) - 1.0), "%", "its Burn, against a rake's")
	else:
		_row("t:damnedsouls", "for (\\d+)% of Claw", 100.0 * _nth(1) / rake, "%", "a hit, of a rake")
	print("CARDSTRUE NOTE a soul: hits landed %d; the Burn it leaves %.0f%% of a rake's, the Curse %.0f%%" % [_of(1, false).size(), 100.0 * pack[1].hell_dps / (0.5 * rake), 100.0 * pack[1].curse_dps / (0.4 * rake)])
	# as a man
	await _lay([[4.0, 0.0], [4.5, 2.0], [5.5, 3.5], [7.5, 2.5], [9.0, 0.5]], ["hexchain"])
	for m in pack:
		m.curse_t = 5.0
	await _tap(_at(4.0))
	await _run(1.0)
	_share("t:hexchain", "for ", _nth(1), _nth(0), "a leap")
	var cn := 0
	for k in range(1, 5):
		cn += 0 if _of(k, false).is_empty() else 1
	_row("t:hexchain", "up to (\\d+) times", float(cn), "n", "leaps")
	await _lay([], ["phantomstep"])
	await _swipe_to(_at(4.0))
	_row("t:phantomstep", "for (\\d+) seconds", h.monsters.decoys[0]["t"] + clock, "s", "the decoy")
	_row("t:phantomstep", "within (\\d+) tiles", h.monsters.decoys[0]["r"], "tiles", "the decoy")
	for form in ["man", "demon"]:
		await _lay([[3.0, 0.0], [4.0, 0.0]], ["pyre"])
		if form == "demon":
			K._become("demon")
			K.pact = 30.0
		pack[0].curse_t = 5.0
		h.killed(pack[0])
		await _run(0.3)
		_row("t:pyre", "for (\\d+)% damage" if form == "man" else "(\\d+)% (?:damage )?in Demon Form", _pc(_nth(1)), "%", "the burst, as the " + form)
	_row("t:pyre", "within (\\d[\\d.]*) tiles", await _reach_of(_at(3.0), 1.2, func(): _die_at(_at(3.0), "curse_t"), 0.3, ["pyre"]), "reach", "reach")
	await _lay([[4.0, 0.0], [4.9, 0.6]], ["blazingarm"])
	K.pact = 30.0
	await _tap(_at(4.0))
	await _run(0.6)
	_share("t:blazingarm", "for ", _nth(1), _nth(0), "the burst")
	await _lay([[3.0, 0.0]], ["souldebt"])
	pack[0].curse_t = 5.0
	h.killed(pack[0])
	_row("t:souldebt", "fills (\\d+)%", 100.0 * K.pact / full, "%", "of his Pact")
	await _lay([[3.0, 0.0]], ["soulward"])
	h.max_barrier = 1000.0
	h.barrier = 100.0
	pack[0].curse_t = 5.0
	h.killed(pack[0])
	_row("t:soulward", "restores (\\d+)%", (h.barrier - 100.0) / 10.0, "%", "of his Barrier")
	for q in 40:
		h.killed(pack[0])
	_row("t:soulward", "up to (\\d+)%", h.barrier / 10.0, "%", "at most")
	await _lay([[3.0, 0.0]], [])
	M.loot.derive()
	await _demon([], ["hellhide"])
	_row("t:hellhide", "(\\d+)% more armour", 100.0 * (h._talent_armour() - 1.0), "%", "armour")
	await _demon([[1.5, 0.0]], ["devour"])
	print("CARDSTRUE NOTE Devour on a Boss above 20%% life: %.0f%% more" % [100.0 * (_boss_rake(1.0) / rake - 1.0)])
	await _demon([[1.5, 0.0]], ["devour"])
	_row("t:devour", "take (\\d+)% more", 100.0 * (_boss_rake(0.15) / rake - 1.0), "%", "a Boss below 20% life")
	await _lay([[4.0, 0.0], [6.0, 2.0]], ["soullink"])
	pack[0].curse_t = 5.0
	pack[1].curse_t = 5.0
	await _tap(_at(4.0))
	await _run(0.5)
	_row("t:soullink", "(\\d+)% of the damage", 100.0 * _nth(1) / _nth(0), "%", "h, to the other")
	await _lay([[3.0, 0.0]], ["terribleroar"])
	K.pact = 30.0
	h.auto_change = true
	await _run(3.0)
	_row("t:terribleroar", "for (\\d+) seconds", seen[0]["flee"], "s", "fleeing")
	print("CARDSTRUE NOTE the change's roar: a hit of %.0f%% on what is near" % _pc(_nth(0)))


# --- THE TINKERER ---

## HER MOVES AND HER TREE WITH TURRETS (heroes/tinkerer_turrets.gd, its switch on): every "X% damage" of hers. (Her other lines, and all of
## them by her own rule: check_tinkturrets.gd, --only=tinkcards.)
func _moves_turrets() -> void:
	await _lay([[4.0, 0.0]], [])
	await _tap(_at(4.0))
	await _run(4.0)
	_row("contraption", "for (\\d+)% damage where it lands", _pc(_nth(0)), "%", "as it lands")
	_row("contraption", "7 tiles for (\\d+)% damage", _pc(_nth(0, 1)), "%", "a bomb")
	K.vials.clear()
	_fresh()
	K._blow_turret(K.contraptions[0])
	await _run(0.1)
	_row("contraption", "2.3 tiles for (\\d+)% damage", _pc(_nth(0)), "%", "it blows up")
	if h.move_open(1):
		await _lay([[4.0, 0.0]], [])
		await _hold_it(_at(4.0))
		await _run(6.0)
		var got := _of(0, false)
		got.sort()
		_row("golem", "for (\\d+)% damage where", _pc(got[0] if not got.is_empty() else 0.0), "%", "as he lands")
		_row("golem", "8 tiles for (\\d+)% damage", _pc(got[1] if got.size() > 2 else 0.0), "%", "a shot")
		_row("golem", "6 seconds for (\\d+)% damage", _pc(got[-1] if got.size() > 2 else 0.0), "%", "his big shot")
	if h.move_open(2):
		await _lay([[1.0, 0.0]], [])
		await _swipe_to(_at(9.0))
		await _run(1.0)
		_row("blastjump", "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")


func _tree_turrets() -> void:
	await _lay([[3.0, 0.0]], ["teslafence"])
	K.contraptions = []
	for q in [2.0, -2.0]:
		K.contraptions.append({"x": _at(3.0, q).x, "y": _at(3.0, q).y, "x0": 0.0, "y0": 0.0, "t": 2.0, "next": 1e9, "shot_age": 9.0, "fx": 1.0, "fy": 0.0, "broke": -1.0, "echo": 0.0, "woke": true, "skill": 0, "frac": 1.0, "id": 91 + int(q)})
	await _run(3.0)
	_row("t:teslafence", "for (\\d+)% damage", _pc(_nth(0)), "%", "a strike")
	M.loot.gold = 1000
	await _lay([[4.0, 0.0]], ["cointoss"])
	await _tap(_at(4.0))
	await _run(0.5)
	# (its coins fly eight ways from a turn of the dice: seven stand all round it)
	var o := Vector2(K.contraptions[0]["x"], K.contraptions[0]["y"])
	for q in 7:
		_put(pack[q], o + Vector2(cos(q * TAU / 7.0), sin(q * TAU / 7.0)) * 1.4)
	K.vials.clear()
	_fresh()
	K._blow_turret(K.contraptions[0])
	await _run(0.8)
	var got: Array = []
	for q in 7:
		got.append_array(_of(q, false))
	_row("t:cointoss", "for (\\d+)% damage", _pc(got.min() if got.size() > 1 else 0.0), "%", "a coin")
	M.loot.gold = 0
	await _lay([[4.0, 0.0]], ["gunarm"])
	await _hold_it(_at(4.0))
	await _run(6.0)
	got = _of(0, false)
	got.sort()
	_row("t:gunarm", "second for (\\d+)% damage", _pa(got[0] if got.size() > 2 else 0.0, "int"), "%", "a zap")
	_row("t:gunarm", "beam for (\\d+)% damage", _pa(got[-1] if got.size() > 2 else 0.0, "int"), "%", "his beam")
	print("CARDSTRUE NOTE gunarm: %s" % [got.map(func(x): return snappedf(_pa(x, "int"), 0.1))])


## THE DEMON (heroes/demon.gd, its switch on): his three cards; his tree is still to come.
func _moves_demon() -> void:
	await _lay([[2.6, 0.0]], [])
	await _tap(_at(2.6))
	await _run(1.0)
	_row("dmrake", "for (\\d+)% damage", _pc(_nth(0)), "%", "a hit")
	if h.move_open(1):
		# (its blow alone: nothing left of the Burn to pay)
		await _lay([[1.6, 0.0]], [])
		pack[0].burn_t = 1.5
		pack[0].burn_dps = 0.001
		h._turn(way)
		var u1: int = h.uses[1]
		h.auto_whirl = true
		each_frame = func() -> void:
			pack[0].burn_dps = 0.001
			pack[0].burn_t = 1.5
		await _run(4.0, func(): return h.uses[1] > u1)
		await _run(0.3)
		each_frame = Callable()
		print("CARDSTRUE NOTE dmdamning: %s, uses %d, windup %s, roar %.1f, fuel %d, charges %s, mana %.0f of %.0f" % [ev, h.uses[1], K.windup, K.roar_t, K._fuel().size(), K.charges, h.mana, h.mana_to_begin(1)])
		_row("dmdamning", "takes (\\d+)% damage", _pc(_of(0, false).max() if not _of(0, false).is_empty() else 0.0), "%", "its blow")
	if h.move_open(2):
		await _lay([[3.0, 0.0], [6.0, 1.2]], [])
		await _swipe_to(_at(6.0))
		await _run(1.0)
		_row("dmstep", "tiles, for (\\d+)% damage", _pc(_nth(0)), "%", "passed through")
		_row("dmstep", "2.4 tiles for (\\d+)% damage", _pc(_nth(1)), "%", "where he lands")


func _tree_demon() -> void:
	pass


func _moves_tinkerer() -> void:
	if CT.TK.TINK_TURRETS:
		await _moves_turrets()
		return
	await _lay([[4.0, 0.0]], [])
	await _tap(_at(4.0))
	await _run(1.2)
	_row("vialtoss", "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")
	if lv == 20:
		_row("vialtoss", "within (\\d[\\d.]*) tiles", await _reach_of(_at(4.0), 0.7, func(): await _tap(_at(4.0)), 1.0, []), "reach", "reach")
	if h.move_open(1):
		await _lay([[4.0, 0.0]], [])
		await _hold_it(_at(4.0))
		await _run(4.0)
		_row("golem", "for (\\d+)% damage", _pc(_nth(0)), "%", "its cannon")
		K.charges[1] = 1
		_fresh()
		await _hold_it(_at(4.0), 2.0)
		await _run(1.5)
		_row("golem", "up to (\\d+)% damage", _pc(_of(0, false).max() if not _of(0, false).is_empty() else 0.0), "%", "its big shot, charged whole")
	if h.move_open(2):
		await _lay([[1.0, 0.0]], [])
		await _swipe_to(_at(9.0))
		await _run(1.0)
		_row("blastjump", "(\\d+)% damage", _pc(_nth(0)), "%", "a hit")
		_row("blastjump", "up to (\\d[\\d.]*) tiles", h.world.distance_to(home), "tiles", "how far")
		if lv == 20:
			_row("blastjump", "within (\\d[\\d.]*) tiles", await _reach_of(home, 1.2, func(): await _swipe_to(_at(9.0)), 0.8, []), "reach", "reach")


func _tree_tinkerer() -> void:
	if CT.TK.TINK_TURRETS:
		await _tree_turrets()
		return
	M.loot.gold = 0
	await _lay([[4.4, 0.0]], ["bombsaway"])
	await _swipe_to(_at(3.4))
	await _run(1.4)
	_row("t:bombsaway", "for (\\d+)% damage", _pc(_nth(0)), "%", "the second bomb")
	var b0: float = await _toss([])
	M.loot.gold = 1000
	var b1: float = await _toss(["fortune"])
	M.loot.gold = 0
	_row("t:fortune", "(\\d+)% more damage", 100.0 * (b1 / b0 - 1.0) / 10.0, "%", "for each 100 gold")
	# (the small ones alone, of a bomb gone off where nothing stands: one of them on each beside)
	var small := 0.0
	await _lay([[5.4, 0.0], [3.3, 1.25], [3.3, -1.25], [4.0, 1.4], [4.0, -1.4], [2.6, 0.0]], ["clustervials"])
	K._cluster_of({"x1": _at(4.0).x, "y1": _at(4.0).y, "skill": 0, "frac": 1.0})
	await _run(1.0)
	for k in pack.size():
		small = maxf(small, _nth(k))
	_share("t:clustervials", "for ", small, b0, "a small bomb")
	await _lay([[4.0, 0.0]], ["tar"])
	await _tap(_at(4.0))
	await _run(0.9)
	_row("t:tar", "slowed by (\\d+)%", 100.0 * (1.0 - K.tar_k(pack[0])), "%", "slow")
	await _lay([[4.0, 0.0]], ["thebigone"])
	await _tap(_at(4.0), 6)
	await _run(1.2)
	_row("t:thebigone", "stuns them for (\\d[\\d.]*) seconds", seen[0]["stun"], "s", "stun")
	_row("t:thebigone", "back (\\d[\\d.]*) tiles", seen[0]["far"], "tiles", "back")
	_row("t:thebigone", "(\\d+)% wider", 100.0 * (await _reach_of(_at(4.0), 2.9, func(): K._since_big = 9; await _tap(_at(4.0)), 1.2, ["thebigone"]) / 1.1 - 1.0), "% wide", "wider")
	_row("t:thebigone", "every (\\d+) seconds", K.BIG_ONE_SECS, "s", "no oftener than")
	# Contraption
	for ammo in ["bombs", "energy"]:
		h.picks["contraptions"] = ammo
		await _lay([[4.0, 0.0]], ["contraptions"])
		await _tap(_at(2.5))
		await _run(4.0)
		for id in ["contraption", "t:contraptions"]:
			_row(id, "for (\\d+)% damage" if ammo == "bombs" else "[Bb]olts? for (\\d+)% damage", _pa(_nth(0), "dex" if ammo == "bombs" else "int"), "%", "a shot, " + ammo)
	h.picks["contraptions"] = "bombs"
	await _lay([], ["contraptions"])
	for q in 5:
		await _tap(_at(2.0 + 0.6 * q))
		await _run(1.8)
	_row("contraption", "Up to (\\d) at once", float(K.contraptions.filter(func(c): return c["broke"] < 0.0).size()), "n", "at once")
	await _lay([[3.0, 0.0]], ["contraptions", "teslafence"])
	K.contraptions = [{"x": _at(3.0, 2.0).x, "y": _at(3.0, 2.0).y, "x0": 0.0, "y0": 0.0, "t": 2.0, "next": 99.0, "shot_age": 9.0, "fx": 1.0, "fy": 0.0, "broke": -1.0, "echo": 0.0, "woke": false, "skill": 0, "frac": 1.0, "id": 91},
		{"x": _at(3.0, -2.0).x, "y": _at(3.0, -2.0).y, "x0": 0.0, "y0": 0.0, "t": 2.0, "next": 99.0, "shot_age": 9.0, "fx": 1.0, "fy": 0.0, "broke": -1.0, "echo": 0.0, "woke": false, "skill": 0, "frac": 1.0, "id": 92}]
	await _run(3.0)
	_row("t:teslafence", "for (\\d+)% damage", _pa(_nth(0), "dex"), "%", "a strike")
	var ts := ev.filter(func(e): return e[1] == 0 and not e[3]).map(func(e): return e[0])
	_row("t:teslafence", "Every (\\d[\\d.]*) seconds", (float(ts.back()) - float(ts[0])) / maxf(1.0, ts.size() - 1.0), "s", "between")
	h.picks = {}
	for g in [5, 1000, 5000]:
		M.loot.gold = g
		await _lay([[6.0, 0.0]], ["cointoss"])
		await _tap(_at(6.0))
		var left: int = M.loot.gold
		await _run(1.0)
		if g == 5:
			_row("t:cointoss", "for (\\d+)% damage", _pc(_nth(0)), "%", "a coin")
			_row("t:cointoss", "costs (\\d) gold", (g - left) / 5.0, "n", "a coin")
			b0 = _nth(0)
		else:
			_row("t:cointoss", "deal (\\d+)% more" if g == 1000 else "up to (\\d+)% more", 100.0 * (_nth(0) / b0 - 1.0), "%", "with %d gold" % g)
	M.loot.gold = 0
	# the Golem's
	await _lay([[4.0, 0.0], [5.0, 0.6]], ["shrapnel"])
	await _hold_it(_at(4.0))
	await _run(3.6)
	var shot := maxf(_nth(0), _nth(1))
	var bit := minf(_nth(0), _nth(1))
	_share("t:shrapnel", "for ", bit, shot, "those beside")
	await _lay([[4.0, 0.0]], ["gunarm"])
	await _hold_it(_at(4.0))
	await _run(4.0)
	_share("t:gunarm", "for ", _nth(0), 0.0, "a zap", "int")
	K.charges[1] = 1
	_fresh()
	await _hold_it(_at(4.0), 2.0)
	await _run(0.6)
	_row("t:gunarm", "up to (\\d+)% damage", _pa(float(_of(0, false).max()) if not _of(0, false).is_empty() else 0.0, "int"), "%", "its beam, charged whole")
	await _lay([], ["markii"])
	_row("t:markii", "have (\\d) Golems", float(K.golems_most()), "n", "at once")
	await _lay([[4.0, 0.0]], ["lightningrod"])
	await _hold_it(_at(4.0))
	await _run(1.5)
	K.charges[1] = 1
	await _hold_it(_at(4.0), 1.2)
	var rod := [0.0]
	each_frame = func() -> void:
		for q in h.monsters.decoys:
			rod[0] = maxf(rod[0], float(q["t"]))
	await _run(0.8)
	_row("t:lightningrod", "for (\\d+) seconds", rod[0], "s", "how long")
	await _lay([], ["overdrive"])
	await _hold_it(_at(4.0))
	await _run(0.5)
	_row("t:overdrive", "for (\\d+) seconds", K.golems[0]["over_t"] + clock - 0.28, "s", "how long")
	var gold0 := await _golem_shot([])
	var grown := await _golem_shot(["growthserum"], true)
	_row("t:growthserum", "deal (\\d+)% more", 100.0 * (grown / gold0 - 1.0), "%", "its shot")
	await _lay([], ["bodyguard"])
	await _hold_it(_at(3.0))
	await _run(1.0)
	_row("t:bodyguard", "takes (\\d+)% of", 100.0 - K.bodyguard(1000.0) / 10.0, "%", "of a blow")
	await _lay([], ["smokescreen"])
	await _swipe_to(_at(3.0))
	await _run(1.0)
	_row("t:smokescreen", "for (\\d+) seconds", h.wakes.list.back()["dur"] if not h.wakes.list.is_empty() else 0.0, "s", "the cloud")
	_row("t:smokescreen", "at least (\\d+)%", 100.0 * h.dodge_chance(), "%", "dodge")


func _toss(list: Array) -> float:
	await _lay([[4.0, 0.0]], list)
	await _tap(_at(4.0))
	await _run(1.2)
	return _nth(0)


func _golem_shot(list: Array, big := false) -> float:
	await _lay([[4.0, 0.0]], list)
	await _hold_it(_at(4.0))
	if big:
		await _run(0.6)
		K._grow(K.golems[0])
	await _run(3.0)
	return _nth(0)


# --- THE BRAWLER ---

func _combo(what: Array, list: Array, at := 1.4) -> Array:
	await _lay([[at, 0.0]], list)
	var out: Array = []
	for w in what:
		h.world = home
		_put(pack[0], h.world + way * at)
		from_at[0] = pack[0].world
		ev = []
		if w == "tap":
			h.auto_attack = true
		elif w == "hold":
			h.auto_whirl = true
		else:
			h.auto_lunge = h.world + way * at
		await _run(0.07)
		await _run(2.4, func(): return K.mv.is_empty() and K.queue.is_empty() and K._waiting.is_empty())
		out.append(_nth(0))
	return out


func _moves_brawler() -> void:
	var p: Array = await _combo(["tap", "tap", "tap"], [])
	_row("vpunch", "Jab, (\\d+)% damage", _pc(p[0]), "%", "the first")
	_row("vpunch", "Cross, (\\d+)% damage", _pc(p[1]), "%", "the second")
	_row("vpunch", "(?:Hook|Uppercut), (\\d+)% damage", _pc(p[2]), "%", "the third")
	if h.move_open(1):
		var k: Array = await _combo(["hold", "hold", "hold"], [])
		_row("vkick", "Round Kick, (\\d+)% damage", _pc(k[0]), "%", "the first")
		_row("vkick", "Push Kick, (\\d+)% damage", _pc(k[1]), "%", "the second")
		_row("vkick", "Spinning Kick, (\\d+)% damage", _pc(k[2]), "%", "the third")
		var e: Array = await _combo(["hold", "tap"], [])
		_row("vpunch", "Elbow, (\\d+)% damage", _pc(e[1]), "%", "straight after a kick")
	if h.move_open(2):
		var f: Array = await _combo(["tap", "swipe"], [])
		_row("vjump", "Hammerfist, (\\d+)% damage", _pc(f[1]), "%", "after a punch")
		if h.move_open(1):
			f = await _combo(["hold", "swipe"], [], 3.2)
			_row("vjump", "Knee, (\\d+)% damage", _pc(f[1]), "%", "after a kick")
		await _lay([[-2.2, 0.0]], [])
		h.auto_lunge = _at(3.0)
		await _run(2.0)
		print("CARDSTRUE NOTE the plain jump lands %.2f tiles from where it began, %s" % [h.world.distance_to(home), "toward" if (h.world - home).dot(way) > 0.0 else "away"])
		await _lay([], [])
		_put(pack[0], home + (h.world - home) + way * 0.6)
		h.auto_lunge = _at(3.0)
		var land := [Vector2.ZERO]
		await _run(0.3)
		await _run(2.0, func():
			_put(pack[0], h.world + way * 0.8)
			return not _of(0).is_empty())
		_row("vjump", "land[^.]*?(\\d+)% damage", _pc(_nth(0)), "%", "where a plain jump lands")


func _tree_brawler() -> void:
	var base: Array = await _combo(["tap", "tap", "tap"], [])
	await _lay([[1.4, 0.0]], ["vviperjab"])
	h.auto_attack = true
	await _run(6.0)
	_row("t:vviperjab", "(\\d+)% of attack damage", 100.0 * _sum(_of(0, true)) / _nth(0), "% ticks", "h, the poison in all")
	await _lay([[1.4, 0.0]], ["vguardup"])
	_row("t:vguardup", "take (\\d+)% less", 100.0 * (1.0 - K.guard_k(_at(2.0))), "%", "from the front")
	await _lay([[1.4, 0.0]], ["vguardup"])
	K.answer = true
	h.auto_attack = true
	await _run(1.2)
	_row("t:vguardup", "deals (\\d+)% more", 100.0 * (_nth(0) / base[0] - 1.0), "%", "the punch after a dodge")
	await _combo(["tap", "tap", "tap"], ["vstiffjab", "vknockdown"])
	print("CARDSTRUE NOTE Staggering Blow: held %.2f s (the card: half a second)" % seen[0]["stag"])
	await _lay([[1.4, 0.0]], ["vlauncher"])
	K._pop_up(pack[0])
	h.auto_attack = true
	await _run(0.9)
	_row("t:vlauncher", "deal (\\d+)% more", 100.0 * (_nth(0) / base[0] - 1.0), "%", "on one in the air")
	await _lay([], [])
	h.auto_lunge = _at(3.0)
	await _run(0.05)
	var j0: float = K.cd[2]
	await _lay([], ["vlightfeet"])
	h.auto_lunge = _at(3.0)
	await _run(0.05)
	_row("t:vlightfeet", "(\\d+)% shorter", 100.0 * (1.0 - K.cd[2] / j0), "%", "its wait")
	await _lay([[1.4, 0.0]], ["vstoke"])
	await _combo(["tap", "swipe"], [])
	var c0: float = K.cd[2]
	await _combo(["tap", "swipe"], ["vstoke"])
	_row("t:vstoke", "by (\\d+) seconds", c0 - K.cd[2], "s", "off its wait")
	var h0: Vector2 = home
	home = home - way * 3.0
	var fly: Array = await _combo(["tap", "tap", "tap", "swipe"], [])
	var fl2: Array = await _combo(["tap", "tap", "tap", "swipe"], ["vfullset"])
	await _run(0.5)
	home = h0
	_row("t:vfullset", "deals (\\d+)% more", 100.0 * (float(fl2[3]) / float(fly[3]) - 1.0), "%", "the flying blow")
	_row("t:vfullset", "back (\\d+) tiles", seen[0]["flung"] * 0.3, "tiles", "back")
	# the third hits of his tree
	for t in [["vuppercut", "tap"], ["vjumpknee", "hold"]]:
		var g: Array = await _combo([t[1], t[1], t[1]], [t[0]])
		_row("t:" + str(t[0]), "(\\d+)% damage", _pc(g[2]), "%", "the third hit")
	await _combo(["tap", "tap"], ["vflurry"])
	ev = []
	_put(pack[0], h.world + way * 1.4)
	h.auto_attack = true
	await _run(2.0)
	for q in 3:
		_row("t:vflurry", ["for (\\d+)%", "for \\d+%, (\\d+)%", "and (\\d+)% damage"][q], _pc(_nth(0, q)), "%", "blow %d" % (q + 1))
	# Quick Hands, Switch Kick: the wind-up
	_row("t:vquickhands", "(\\d+)% (?:faster|shorter)", 100.0 * floorf(float(K.R["cross"]["strike"]["from"]) * 0.3) / float(K.R["cross"]["strike"]["from"]), "%", "of the cross's wind-up left out")
	# Heavy Hands: 1% of attack speed
	await _lay([], ["vheavyhands"])
	var ap: float = h.loadout._d["aps"]
	var wr: float = float(M.loot.gear["mainhand"]["aps"])
	h.loadout.set_stats({"aps": wr * 1.5})
	_row("t:vheavyhands", "is (\\d+)% more critical", K.more_crit(0) / 50.0, "%", "for each 1%")
	h.loadout.set_stats({"aps": ap})
	# Cannon Kick: what the one kicked hits
	await _lay([[1.4, 0.0], [4.2, 0.0]], ["vcannonkick"])
	h.auto_whirl = true
	await _run(0.07)
	await _run(2.0, func(): return K.mv.is_empty())
	_put(pack[0], h.world + way * 1.4)
	_put(pack[1], h.world + way * 6.2)
	ev = []
	h.auto_whirl = true
	await _run(2.0)
	_share("t:vcannonkick", "takes? ", _nth(1), _nth(0), "what it hits")
	# the stances
	await _lay([[1.4, 0.0]], ["vpoisonstance"])
	h.auto_attack = true
	await _run(6.0)
	print("CARDSTRUE NOTE Poison Stance: %.0f%% of the punch over 4 seconds; the card says no number" % [100.0 * _sum(_of(0, true)) / _nth(0)])
	await _lay([[1.4, 0.0], [2.0, 2.9], [2.0, -2.9]], ["vlightningstance"])
	h.auto_whirl = true
	await _run(1.6)
	_share("t:vlightningstance", "for ", _nth(1), _nth(0), "an arc")
	await _combo(["tap", "swipe"], ["vfirestance"])
	_row("t:vfirestance", "for (\\d+) seconds", h.wakes.list.back()["dur"] if not h.wakes.list.is_empty() else 0.0, "s", "the ground")
	# Thunder Knee
	await _lay([[1.4, 0.0], [3.0, 2.6], [3.0, -2.6]], ["vthunderknee"])
	h.auto_whirl = true
	await _run(0.07)
	await _run(2.0, func(): return K.mv.is_empty())
	_put(pack[0], h.world + way * 3.0)
	_put(pack[1], h.world + way * 3.0 + side * 2.6)
	_put(pack[2], h.world + way * 3.0 - side * 2.6)
	ev = []
	h.auto_lunge = pack[0].world
	await _run(1.6)
	_share("t:vthunderknee", "for ", _nth(1), _nth(0), "an arc")
	_row("t:vaftershock", "within (\\d[\\d.]*) tiles", await _aftershock_r(), "tiles", "reach")
	await _lay([], [])


func _aftershock_r() -> float:
	var at: Array = [[2.0, 0.0]]
	for k in range(1, pack.size()):
		var a: float = -1.4 + 2.8 * k / 7.0
		var d2: float = 1.1 + 0.1 * k + pack[k].r
		at.append([2.0 + cos(a) * d2, sin(a) * d2])
	await _lay(at, ["vaftershock"])
	K._aftershock(pack[0])
	await _run(0.1)
	var far := -1.0
	for k in range(1, pack.size()):
		if seen[k]["stag"] > 0.0:
			far = maxf(far, 1.1 + 0.1 * k)
	return far


# --- DO THEY FIT (--part=fit, at the phone's size: --phone=1266x585 --touch=1) ---

## Every card this changes: a talent's card no taller than the screen on the TALENTS page; a move's line whole at the foot of the
## ATTACKS page, or, where the game's own rule leaves a sentence out for want of room, how many of its sentences show, before and
## now. The three longest of each pictured.
func _fits() -> void:
	var inv = M._inv
	pin = false
	for sw in [false, true]:
		CT.CARDS_TRUE = sw
		_level(20)
		h.talents = Talents.starting(h.cls)
		h.talents_changed()
		if not inv.visible:
			inv.toggle()
		inv._page = "talents"
		inv.queue_redraw()
		await M._wait(0.4)
		var tallest := [0.0, ""]
		var over: Array = []
		var tp = inv._tal
		var tree: Dictionary = tp.lay["tree"]
		var room: float = inv._vh() / inv.K
		for t in tree["talents"]:
			if not CT.TALENTS.get(h.cls, {}).has(t["id"]) and not (h.cls == "tinkerer" and CT.TK.TINK_TURRETS) and not Talents.RB.IDS.has(t["id"]):
				continue
			tp.sel = t["id"]
			inv.queue_redraw()
			await M._wait(0.1)
			var hh := 5.0 + 3.0 + 13.0 + 5.0
			for l in tp._lines(t, tree, h.cls):
				hh += (6.0 if l["small"] else 9.0) + (2.0 if l["small"] else 1.0) + float(l.get("gap", 0.0))
			if hh > tallest[0]:
				tallest = [hh, t["id"]]
			if hh > room - 4.0:
				over.append("%s %.0f" % [t["id"], hh])
		print("CARDSTRUE FIT %s switch %s: the tallest talent card %s, %.0f of the screen's %.0f; too tall %s" % [h.cls, "ON" if sw else "off", tallest[1], tallest[0], room, over])
		if dir != "" and str(tallest[1]) != "":
			tp.sel = tallest[1]
			inv.queue_redraw()
			await M._wait(0.3)
			await M._snap("%s/fit_%s_talent_%s_%s.png" % [dir, h.cls, tallest[1], "on" if sw else "off"])
		inv._page = "attacks"
		var sets: Array = [["greatsword"], ["greatsword", "gswhirlwind"], ["battleaxe"], ["warhammer"]] if h.cls == "warrior" else ([[], ["snipe"]] if h.cls == "ranger" else ([[], ["contraptions"]] if h.cls == "tinkerer" else ([[], ["demon"]] if h.cls == "warlock" else [[]])))
		for set_ in sets:
			if set_ == ["demon"]:
				h.kit._become("demon")
			else:
				h.talents = set_.duplicate()
				h.talents_changed()
			for i in 3:
				inv._focus = i
				inv.queue_redraw()
				await M._wait(0.15)
				var id: String = h.loadout.id(i)
				if not CT.MOVES.has(id) and h.cls != "demon":
					continue
				var S: float = inv.K
				var w: float = inv._hw() - 2.0 * inv.M
				var text := _card(id)
				var free: float = inv._page_y + inv._page_h - (inv._rows_end + 4.0 * S + 10.0 * S + 6.0 * S)
				var rows: int = inv._wrap(text, w, inv.SMALL).size()
				var all: int = text.count(". ") + 1
				var shown: int = all
				if rows * 6.0 * S > free:
					var part: Array = inv._sentences_in(text, w, free)
					shown = " ".join(PackedStringArray(part)).count(". ") + 1 if not part.is_empty() else 0
				print("CARDSTRUE FIT %s switch %s: %s, %d rows, room for %.1f: %d of its %d sentences show" % [h.cls, "ON" if sw else "off", id, rows, free / (6.0 * S), shown, all])
				if dir != "" and sw and id in ["chop", "charge", "vjump", "curse", "damning", "contraption"]:
					await M._snap("%s/fit_%s_move_%s.png" % [dir, h.cls, id])
		if h.cls == "warlock":
			h.kit._become("man")
	inv.toggle()
