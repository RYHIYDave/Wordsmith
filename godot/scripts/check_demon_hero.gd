## THE DEMON, PLAYED (heroes/demon.gd): `--only=demonhero --demonhero=1 --cls=demon --shots=<dir> --part=<rules|words|sheets|film|strength|fall|town>`.
##   rules     on a floor, some of its monsters set out: each of his rules by itself, a line a rule (OK or WRONG)
##   words     Flame, Frost and Lightning in front of each of his three moves: what each did
##   sheets    the frames for the pictures of the ring at four sizes, the rake, Damning (for tools of one's own to lay together)
##   film      a played run through the floor's hordes, then its boss (with --write-movie)
##   strength  him and the Warrior, the same gear and attributes, by the same player: one enemy, a pack, a horde, at levels 2, 10, 20
##   cards     each of his twenty talents alone: what its card says, and what the game does (docs/audit/2026-12-23/demon-tree/CARDS.md)
##   pick      the select screen: him standing, shaking, running, making ready; the Warlock's card gone, and there for one with a save
##   talons    his weapon: found, in the shops, his three uniques, and wraps again for another hero; his gear page
##   looks     Devour's teeth, Last Rites, Drag to Hell's chains, the roar: frame by frame
##   boss      the real boss of `--floor=6` or 10, with `--who=<warrior|beast|damnation|bonfire>`: how long, and what it took from him
##   floor     that whole floor, from its first hall to its boss dead, on his own feet, unhurt
##   tour      his tree in play, a scene a run (--scene=1 to 5, with --write-movie; docs/audit/2026-12-23/demon-tree/his_tree.mp4)
##   tree      his tree as the phone shows it; a point spent and taken back; his tree kept in a saved game
##   hot       two frames: one enemy alone, burning hot; a horde, with the one number for all its Burn
##   fall      the roar, and his fall
##   town      in town: no ring, no roar; his gear page and his (empty) talents page
extends RefCounted

const Demon := preload("res://scripts/heroes/demon.gd")
const Words := preload("res://scripts/words.gd")
const Save := preload("res://scripts/save.gd")
const Iso := preload("res://scripts/iso.gd")
const Colossus := preload("res://scripts/act1/colossus.gd")
const CF := preload("res://scripts/act1/colossus_fight.gd")
const PF := preload("res://scripts/pixel_font.gd")

var M
var h
var K
var dir := ""
var n := 0
var bad: Array = []
var home := Vector2.ZERO
var out: Array = []


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("DEMON %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _say(s: String) -> void:
	out.append(s)
	print("DEMON " + s)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	M.loot.taught = true
	# (the thumbs' own reading of the glass stopped: it would write "no thumb" over the player's stick each frame)
	if M._touch != null:
		M._touch.set_process(false)
		M._touch.set_physics_process(false)
	match str(M._arg("part")):
		"words":
			await _words()
		"sheets":
			await _sheets()
		"film":
			await _film()
		"strength":
			await _strength()
		"tour":
			await _tour(int(str(M._arg("scene"))))
		"pick":
			await _pick_page()
		"talons":
			await _talons()
		"looks":
			await _looks()
		"probe":
			await _probe()
		"boss":
			await _real_boss()
		"floor":
			await _whole_floor()
		"swipes":
			await _swipes()
		"smoke":
			await _smoke()
		"anew":
			await _anew()
		"cards":
			await _cards()
		"tree":
			await _tree_page()
		"hot":
			await _hot_pictures()
		"fall":
			await _falls()
		"town":
			await _town()
		_:
			await _rules()
	print("DEMON HERO DONE: %d lines, %d WRONG %s" % [n, bad.size(), str(bad) if not bad.is_empty() else ""])


# --- setting out ---

func _hero_at(cls: String, floor_n: int, lay := "", gear := "") -> void:
	# (`gear`: another's test hero's attributes and gear on him)
	Save.restore_run(M, M.trial_run(gear if gear != "" else cls, floor_n))
	M.set_class(cls, false)
	M.loot.derive()
	h.loadout.set_level(M.loot.level, true)
	await M.go_to(lay if lay != "" else "floor%d" % floor_n, "start")
	await M._wait(0.3)
	K = h.kit
	h.life = h.max_life
	h.mana = h.max_mana
	# (a test hero is not taught)
	M.loot.taught = true
	M.trial = floor_n


## The biggest open room: him in the middle of it; every monster of the floor let go.
func _arena(but = null) -> void:
	var best = null
	for r in M.map.rooms:
		# (`but`: not the room it stands in: the boss's, whose entrance would play)
		if but != null and Rect2(float(r["x"]) - 3.0, float(r["y"]) - 3.0, float(r["w"]) + 6.0, float(r["h"]) + 6.0).has_point(but.world):
			continue
		if best == null or float(r["w"]) * float(r["h"]) > float(best["w"]) * float(best["h"]):
			best = r
	home = M._free_near(Vector2(float(best["x"]) + float(best["w"]) / 2.0, float(best["y"]) + float(best["h"]) / 2.0))
	h.world = home
	h._place()
	if M.sight != null:
		M.sight.see_all()


var kind := ""
func _clear() -> void:
	if kind == "":
		var by := {}
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead and not m.boss and not m.elite and M._monsters._plain.has(m.kind) and not bool(m.def.get("ranged", false)):
				by[m.kind] = int(by.get(m.kind, 0)) + 1
		for k in by:
			if kind == "" or by[k] > by[kind]:
				kind = k
	if M.wakes != null:
		M.wakes.list.clear()
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.queue_free()
	M._monsters.list = M._monsters.list.filter(func(_o): return false)
	h.might = 0.0
	h.might_t = 0.0


func _put(at: Vector2, held := true, life := 0.0):
	# (never the far side of a wall: nearer him, then round him, till he sees where it is to stand)
	var spot: Vector2 = M._free_near(at)
	for k in 24:
		if M._monsters.sees(home, spot):
			break
		spot = M._free_near(home + (at - home).rotated(k * 0.7) * (1.0 - 0.03 * k))
	var m = M._monsters.call_up(kind, spot, 900, h.world - spot)
	m.xp = 0
	if life > 0.0:
		m.max_life = life
		m.life = life
	if held:
		_hold(m)
	else:
		M._monsters.wake(m)
	return m


static func _hold(m) -> void:
	if is_instance_valid(m) and not m.dead:
		m.speed = 0.0
		m.state = "recover"
		m._t = 1e9
		m._cd = 1e9


func _go(secs: float, each := Callable()) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.mana = h.max_mana
		if each.is_valid():
			each.call()


## None but these on the floor: whoever else came by would burn in his ring too, and be counted.
func _none_but(mine: Array) -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not mine.has(m):
			M._monsters.list.erase(m)
			m.queue_free()


## The level is laid anew each time: `home` moved to where all he is to strike can stand where it is asked to (a prop or a wall there, and it was set aside, out of his claws' reach).
func _open() -> void:
	var asks: Array = [Vector2(3.0, 0), Vector2(5.2, 0), Vector2(7.6, 0), Vector2(6, 0)]
	for k in 8:
		asks.append(Vector2(1.4, 0).rotated(TAU * k / 8.0))
		asks.append(Vector2(2.6, 0).rotated(TAU * k / 8.0))
	var best := home
	var least := INF
	for r in M.map.rooms:
		for y in range(int(r["y"]), int(r["y"]) + int(r["h"])):
			for x in range(int(r["x"]), int(r["x"]) + int(r["w"])):
				var at := Vector2(x + 0.5, y + 0.5)
				if not M.map.open_at(x, y) or not h._clear(at.x, at.y):
					continue
				var off := 0.0
				for q in asks:
					off = maxf(off, 99.0 if not M._monsters.sees(at, at + q) else (at + q).distance_to(M._free_near(at + q)))
					if off >= least:
						break
				if off < least:
					least = off
					best = at
	home = best
	h.world = home
	h._place()
	print("DEMON on open ground: whoever is set down stands at most %.2f tiles from where it is asked to" % least)


func _fresh() -> void:
	_clear()
	await M.get_tree().process_frame
	K.homes.clear()
	K.grounds.clear()
	K._mine.clear()
	K.blaze = 0.0
	K.hot = false
	K.roar_t = -1.0
	K._roar_due = false
	K.move = {}
	K.attack = {}
	K.windup = {}
	K._land_t = -1.0
	K.charges = [1, 1, 1]
	K.cd = [0.0, 0.0, 0.0]
	h.world = home
	h._place()
	h._turn(Vector2(1, 0))
	h.life = h.max_life


func _bare() -> void:
	for i in 3:
		for side in [h.loadout.front, h.loadout.behind]:
			for k in side[i].size():
				side[i][k] = null
	h.loadout.refresh()


## He is sent the way `w` on the floor (the stick's directions are the screen's).
func _walk(w: Vector2) -> void:
	h.auto_dir = Iso.to_screen(w.x, w.y).normalized() if w != Vector2.ZERO else Vector2.ZERO


# --- the rules ---

func _rules() -> void:
	# (`--touch=1`: the touch layer sends him where the thumb does, over what is asked here)
	if M._touch != null:
		M._touch.on = false
		M._touch.set_process(false)
	await _hero_at("demon", 6)
	_line(h.cls == "demon" and K is Demon and h.loadout.id(0) == "dmrake", "he is the Demon: %s, %s, %s" % [h.loadout.id(0), h.loadout.id(1), h.loadout.id(2)])
	_bare()
	h.unhurt = true
	_arena()
	_open()
	await _fresh()
	# the rake: what it reaches, and when
	# (well within his claws' 3.5 tiles: set at their very end, a slighter kind of monster was a hand's breadth out of them, now and then)
	var a = _put(home + Vector2(3.0, 0), true, 1e6)
	var b = _put(home + Vector2(5.2, 0), true, 1e6)
	var hits: Array = []
	var t := 0.0
	var was: int = h.uses[0]
	while t < 5.0:
		# (nor a stranger near him: he turns to the nearest)
		_none_but([a, b])
		h.auto_attack = true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if h.uses[0] > was:
			hits.append(t)
		was = h.uses[0]
		h.world = home
		# (his ring kept at its least: the lone one's Burn feeds it, and by the fifth second it reached the far one, two burned and it was white-hot, now and then)
		K.blaze = 0.0
	_line(hits.size() >= 4 and hits.size() <= 6 and b.burn_t <= 0.0, "CLAW RAKE: %d blows in 5 s, the first at %.2f s; the one 3 tiles off struck, the one 5.2 off not" % [hits.size(), hits[0] if not hits.is_empty() else -1.0])
	var want: float = K.plain_burn()
	_line(a.burn_t > 2.5 and absf(a.burn_dps - want * 2.0) < want * 0.04 + 0.01, "it BURNS, the game's own Burn: %.1f a second for %.1f s more (40%% of attack damage: %.1f; alone, twice that); it stands %.1f tiles off" % [a.burn_dps, a.burn_t, want, a.world.distance_to(home)])
	# the fewer that burn, the hotter each one burns
	var heat: Array = []
	for c in [1, 2, 3, 4, 6]:
		await _fresh()
		var few: Array = []
		for k in c:
			few.append(_put(home + Vector2(1.4, 0).rotated(TAU * k / c), true, 1e6))
		await _go(1.3)
		heat.append(few[0].burn_dps / want)
	_line(absf(heat[0] - 2.0) < 0.04 and absf(heat[1] - 1.5) < 0.03 and absf(heat[2] - 1.25) < 0.03 and absf(heat[3] - 1.0) < 0.02 and absf(heat[4] - 1.0) < 0.02, "THE FEWER THAT BURN, THE HOTTER: of one, two, three, four, six burning each burns %s times as hot" % ", ".join(heat.map(func(q): return "%.2f" % q)))
	await _fresh()
	var lone_one = _put(home + Vector2(1.4, 0), true, 1e6)
	await _go(0.6)
	K.blaze = 1.0
	await _go(1.3)
	_line(absf(lone_one.burn_dps - want * 3.0) < want * 0.06, "alone in the ring at its widest: %.2f times, the two added and not multiplied" % (lone_one.burn_dps / want))
	# he runs, on all fours, and rears up as he stops
	await _fresh()
	var ran := {}
	# (drawn new his lists have names: first/demon.gd)
	var now_is := func(): ran[str(h.first.now.get("name", "")) if h.first != null else int(K.shown[1])] = true
	_walk(Vector2(1, 0))
	await _go(1.0, now_is)
	_walk(Vector2.ZERO)
	await _go(0.3, now_is)
	_line(h.world.distance_to(home) > 2.0 and (ran.has("go") and ran.has("run") and ran.keys().any(func(l): return str(l).begins_with("halt")) if h.first != null
		else ran.has(1) and ran.has(2) and ran.keys().any(func(l): return l >= 6 and l <= 13)), "he runs %.1f tiles in a second: sets off, runs, rears up (his pictures: %s)" % [h.world.distance_to(home), str(ran.keys())])
	# the ring lights who stands in it, fed by six
	await _fresh()
	var six: Array = []
	for k in 6:
		six.append(_put(home + Vector2(1.4, 0).rotated(TAU * k / 6.0), true, 1e6))
	await _go(0.7)
	_line(six.all(func(m): return m.burn_t > 0.0), "THE RING at %.1f tiles: the six who stand in it burn" % K.ring_r())
	var t0 := 0.0
	while not K.hot and t0 < 8.0:
		await M.get_tree().process_frame
		t0 += M.get_process_delta_time()
	_line(K.hot and t0 > 2.5 and t0 < 4.2, "six burning fill it: white-hot after %.1f s, %.1f tiles" % [t0 + 0.7, K.ring_r()])
	await _go(1.1)
	_line(absf(six[0].burn_dps - want * 2.0) < want * 0.05, "at its widest his Burn is %.1f a second (twice %.1f)" % [six[0].burn_dps, want])
	_line(absf(h._talent_guard() - 0.49) < 0.001, "and a blow on him comes to %.2f of itself (0.7 with his ring at its least)" % h._talent_guard())
	# one number a second
	var fx = M.fx
	var hit0: int = fx.seen.get("hit", 0) if fx != null else 0
	# (over six seconds: three hold two of its numbers or three, as they fall)
	_none_but(six)
	hit0 = int(fx.seen.get("hit", 0)) if fx != null else 0
	await _go(6.0, func(): _none_but(six))
	var told: float = float(int(fx.seen.get("hit", 0)) - hit0) / 12.0 if fx != null else -1.0
	_line(told >= 2.5 and told <= 3.5, "his Burn tells %.1f numbers an enemy in 3 s" % told)
	# more than six: one number for them all
	var more: Array = []
	for k in 6:
		more.append(_put(home + Vector2(2.6, 0).rotated(TAU * (k + 0.5) / 6.0), true, 1e6))
	await _go(1.6)
	hit0 = int(fx.seen.get("hit", 0))
	var life0 := 0.0
	for m in six + more:
		life0 += m.life
	var sums: Array = []
	await _go(4.0, func():
		_none_but(six + more)
		for f in fx.floaters:
			if f.has("scale") and not f.has("seen"):
				f["seen"] = true
				sums.append(str(f["text"])))
	var life1 := 0.0
	for m in six + more:
		life1 += m.life
	_line(int(fx.seen.get("hit", 0)) == hit0 and sums.size() >= 4 and sums.size() <= 5, "over twelve burning, 4 s: %d numbers of their own, and one for them all %s; they lost %.0f" % [int(fx.seen.get("hit", 0)) - hit0, str(sums), life0 - life1])
	for m in more:
		m.queue_free()
	M._monsters.list = M._monsters.list.filter(func(m): return six.has(m))
	await _go(0.6)
	# Damning
	var owed: float = six[0].burn_dps * six[0].burn_t
	var l0: float = six[0].life
	h.auto_whirl = true
	var w := 0.0
	var at0: Vector2 = six[0].world
	while K.blaze > 0.0 and w < 2.0:
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
	var lost: float = l0 - six[0].life
	_line(w > 0.6 and w < 1.0 and six.all(func(m): return m.burn_t <= 0.0) and K.ring_r() <= 2.01, "DAMNING after %.2f s: the six fires are out, the ring %.1f tiles; it took %.0f (150%% of a Burn of %.0f owed, and 80%%)" % [w, K.ring_r(), lost, owed])
	await _go(0.3)
	_line(at0.distance_to(six[0].world) > 1.0, "thrown back %.1f tiles, Staggered %s" % [at0.distance_to(six[0].world), str(six[0].held_still())])
	await _go(5.0)
	K.charges[1] = 1
	_clear()
	await _go(0.2)
	h.mana = 50.0
	h.auto_whirl = true
	await M.get_tree().process_frame
	_line(K.windup.is_empty() and K.charges[1] == 1, "with nothing burning Damnation is refused, and costs nothing")
	# the smoke step
	await _fresh()
	K.blaze = 0.8
	var mid = _put(home + Vector2(3, 0), true, 1e6)
	var end = _put(home + Vector2(7.6, 0), true, 1e6)
	h.auto_lunge = home + Vector2(6, 0)
	await _go(0.2)
	var safe: bool = h._invuln > 0.0
	await _go(0.3)
	_line(safe and mid.burn_t > 0.0 and mid.life < 1e6 and end.life < 1e6 and end.burn_t > 0.0 and K.grounds.size() == 1, "SMOKE STEP to %.1f tiles: unhurt %s, the one passed through struck and burning, the one where he slams down too, the ground burning; the ring came with him at %.1f tiles" % [h.world.distance_to(home), safe, K.ring_r()])
	# dying burning feeds it; and it sinks
	await _fresh()
	var weak = _put(home + Vector2(1.4, 0), true, 1.0)
	await _go(0.05)
	var fed := 0.0
	var tt := 0.0
	while tt < 2.0:
		await M.get_tree().process_frame
		tt += M.get_process_delta_time()
		fed = maxf(fed, K.blaze)
	_line((not is_instance_valid(weak) or weak.dead) and fed > 0.04, "one died burning: its fire ran home, the ring to %.2f of its way" % fed)
	await _fresh()
	K.blaze = 1.0
	# (none of the floor's own wandering in to burn)
	await _go(2.5, func(): _none_but([]))
	var half: float = K.blaze
	await _go(2.8, func(): _none_but([]))
	_line(half > 0.35 and half < 0.65 and K.blaze <= 0.0, "with nothing burning it sinks: %.2f after 2.5 s, %.2f after 5.3 s" % [half, K.blaze])
	# the Warlock as he was
	M.set_class("warlock", true)
	_line(h.kit.get("form") == "man" and h.loadout.id(0) == "hellbolt" and float(Words.skill("rake")["range"]) == 2.6, "the Warlock is as he was: %s, his demon's rake %.1f tiles" % [h.loadout.id(0), Words.skill("rake")["range"]])


# --- words ---

func _words() -> void:
	await _hero_at("demon", 6)
	h.unhurt = true
	_arena()
	_bare()
	for w in ["", "fire", "frost", "lightning"]:
		for i in 3:
			_bare()
			if w != "":
				h.loadout.front[i][0] = w
				h.loadout.refresh()
			await _fresh()
			var ms: Array = []
			for p in [Vector2(1.6, 0), Vector2(2.4, 1.0), Vector2(2.4, -1.0)]:
				ms.append(_put(home + p, true, 1e6))
			if i == 1:
				await _go(1.0)
			var l0: float = ms[0].life
			if i == 0:
				h.auto_attack = true
			elif i == 1:
				h.auto_whirl = true
			else:
				h.auto_lunge = home + Vector2(4.5, 0)
			await _go(0.85 if i == 1 else 0.55)
			var m = ms[0]
			await M._snap("%s/word_%s_%d.png" % [dir, w if w != "" else "none", i])
			_say("WORD %s in front of %s (%s): took %.0f; burning %.1f a second for %.1f s; chilled %.1f s, frozen %.1f s; shocked %.1f s" % [w if w != "" else "none", h.loadout.id(i), h.loadout.r(i)["name"], l0 - m.life, m.burn_dps if m.burn_t > 0.0 else 0.0, m.burn_t, m.chill_t, m.frozen_t, m.shock_t])


# --- frames for the sheets ---

func _sheets() -> void:
	await _hero_at("demon", 6)
	h.unhurt = true
	_arena()
	_bare()
	await _go(1.6)
	for k in 4:
		await _fresh()
		var ms: Array = []
		for j in 7:
			ms.append(_put(home + Vector2([1.6, 2.6, 3.4, 4.4][k], 0).rotated(TAU * j / 7.0 + 0.3), true, 1e6))
		for f in 40:
			K.blaze = [0.0, 0.36, 0.7, 1.0][k]
			await M.get_tree().process_frame
		await M._snap("%s/ring_%d.png" % [dir, k])
	await _fresh()
	var pack: Array = []
	for p in [Vector2(1.9, 0), Vector2(1.6, 2.1), Vector2(1.5, -2.2), Vector2(3.3, 1.0), Vector2(3.2, -1.2)]:
		pack.append(_put(home + p, true, 1e6))
	h._turn(Vector2(1, 0))
	# (a picture taken is half a frame's wait: every second frame, two blows whole)
	for f in 116:
		h.auto_attack = f < 70
		if f % 4 == 0:
			await M._snap("%s/rake_%03d.png" % [dir, f])
		else:
			await M.get_tree().process_frame
	for f in 40:
		K.blaze = 0.8
		await M.get_tree().process_frame
	h.auto_whirl = true
	for f in 60:
		await M._snap("%s/damn_%02d.png" % [dir, f])


# --- the roar and the fall ---

func _falls() -> void:
	await _hero_at("demon", 6)
	h.stays_down = true
	_clear()
	for f in 48:
		if f % 4 == 0:
			await M._snap("%s/roar_%02d.png" % [dir, f])
		else:
			await M.get_tree().process_frame
	await _go(0.5)
	h.life = 1.0
	h._fall()
	for f in 84:
		if f % 7 == 0:
			await M._snap("%s/fall_%02d.png" % [dir, f])
		else:
			await M.get_tree().process_frame


func _town() -> void:
	await _hero_at("demon", 6)
	await _go(0.6)
	await M.go_to("town", "start")
	await M._wait(1.0)
	h.auto_attack = true
	await M._wait(0.5)
	_line(h.kit.blaze == 0.0 and h.kit.roar_t < 0.0 and h.art == h.arts["town"], "in town he stands quiet: ring %.2f, roaring %s" % [h.kit.blaze, str(h.kit.roar_t >= 0.0)])
	await M._snap("%s/town.png" % dir)
	M._inv.toggle()
	await M._wait(0.4)
	await M._snap("%s/gear.png" % dir)
	M._inv._page = "talents"
	await M._wait(0.4)
	await M._snap("%s/talents.png" % dir)
	_line(true, "his gear page and his talents page open")


# --- the player ---

## A player who does nothing clever, the same for both: he walks to the nearest, strikes as often as he can, makes his hold when it is
## worth it, his swipe into the thickest of them. For the Demon the hold is worth it with four burning in his ring, or a boss or a lone
## one burning as his ring is at its widest; for the Warrior whenever two stand within it, or one alone.
var _target = null
func _play(ms: Array) -> void:
	var near = null
	var nd := INF
	for m in ms:
		if is_instance_valid(m) and not m.dead:
			var d: float = m.world.distance_to(h.world) - m.r
			if d < nd:
				nd = d
				near = m
	if near == null:
		_walk(Vector2.ZERO)
		return
	var left: int = ms.filter(func(m): return is_instance_valid(m) and not m.dead).size()
	var demon: bool = h.cls == "demon"
	var reach := 2.6 if demon else 1.3
	var way: Vector2 = (near.world - h.world).normalized()
	_walk(way if nd > reach * (0.9 if demon else 0.7) else Vector2.ZERO)
	h.touch_aim[0] = near.world
	h.touch_aim[1] = near.world
	if nd <= (3.3 if demon else 1.5):
		h.auto_attack = true
	if demon:
		var fuel: Array = K._fuel()
		if K.charges[1] > 0 and K.windup.is_empty() and (fuel.size() >= 6 or (left < 6 and fuel.size() == left and (K.blaze >= 1.0 or left > 1)) or (fuel.size() > 0 and K.hot)):
			h.auto_whirl = true
	else:
		h.auto_whirl = nd <= 1.6
	# his swipe: to the thickest of them within six tiles, where it is farther than he can reach now
	var ready: bool = K.charges[2] > 0 if K != null else h._lunge_cd <= 0.0
	if ready and nd < 6.0 and not (_no_dive and nd < 3.0):
		var best = null
		var bn := 0
		for m in ms:
			if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) <= 6.0:
				var c := 0
				for o in ms:
					if is_instance_valid(o) and not o.dead and o.world.distance_to(m.world) <= 2.0:
						c += 1
				if c > bn or (c == bn and best != null and m.world.distance_to(h.world) < best.world.distance_to(h.world)):
					bn = c
					best = m
		if best != null and best.world.distance_to(h.world) > 0.8:
			h.auto_lunge = best.world


## A sensible tree for a level: as many points as the game gives it.
const PLANS := {
	"warrior": ["greatsword", "sweepingcut", "gswhirlwind", "honededge", "mastertop", "drilledleap", "giantslayer", "executioner", "thickskin", "bulwark", "secondwind"],
	"demon beast": ["dmpursuit", "dmfours", "dmlust", "dmpounce", "dmwave", "dmsouls", "dmdevour", "dmfeast", "dmfan", "dmtwice"],
	"demon damnation": ["dmfeast", "dmfan", "dmdrag", "dmpyre", "dmearth", "dmtwice", "dmrites", "dmhide", "dmcloser", "dmdread"],
	"demon bonfire": ["dmfeast", "dmhide", "dmdread", "dmcloser", "dmroar", "dmward", "dmunquench", "dmfan", "dmdrag", "dmpyre"],
	"demon none": [],
}
func _tree_for(who: String, lv: int) -> Array:
	const T := preload("res://scripts/talents.gd")
	var cls: String = who.split(" ")[0]
	var out: Array = T.starting(cls).duplicate()
	for n in 3:
		for id in PLANS[who]:
			if T.take_problem(cls, lv, out, id) == "":
				out.append(id)
	return out


func _strength() -> void:
	var rows: Array = []
	# (`--tune=burn.share:0.5,ring.boss:6`: his numbers tried, for this run)
	for q in str(M._arg("tune")).split(",", false):
		var kv: PackedStringArray = q.split(":")
		var at: PackedStringArray = kv[0].split(".")
		# (burn.lone:0: no hotter for being few, as he was before 23 Dec)
		if at[1] == "lone":
			Demon.N["burn"]["lone"] = [1.0, 1.0, 0.5, 0.25].map(func(v): return v * float(kv[1]))
		elif at[0] == "rake":
			Demon.install(M.loot)
			Words.data()["skills"]["dmrake"][at[1]] = float(kv[1])
		elif Demon.Tree20.N.has(at[0]):
			Demon.Tree20.N[at[0]][at[1]] = float(kv[1])
		else:
			Demon.N[at[0]][at[1]] = float(kv[1])
		_say("STRENGTH tried with %s" % q)
	var by := {2: 2, 10: 6, 20: 15, 50: int(str(M._arg("on"))) if str(M._arg("on")) != "" else 20}
	if str(M._arg("lv")) != "":
		var lv := int(str(M._arg("lv")))
		by = {lv: by[lv]}
	var only := str(M._arg("one"))
	for lv in by:
		var res := {}
		# (the same monster at the same life for both, whatever the floor was laid with the second time)
		kind = ""
		var life := 0.0
		# (`--trees=1`: the Warrior with a sensible tree for the level, then the Demon with each of his talons, and with none)
		var trees: bool = str(M._arg("trees")) == "1"
		var who: Array = ["warrior", "demon beast", "demon damnation", "demon bonfire", "demon none"] if trees else ["warrior", "demon"]
		if str(M._arg("who")) != "":
			who = ["warrior", "demon " + str(M._arg("who"))]
		for w in who:
			var cls: String = w.split(" ")[0]
			seed(lv)
			await _hero_at(cls, by[lv], "", "warrior")
			M.loot.level = lv
			h.loadout.set_level(lv, true)
			# (the same attributes and the same gear, the Warrior's test hero's; no talents but his greatsword, no words)
			h.talents = ["greatsword"] if cls == "warrior" else []
			if w.contains(" ") or trees:
				h.talents = _tree_for(w, lv)
				# (`--without=dmfan`: his tree but for one, to see what it carries)
				for x in str(M._arg("without")).split(",", false):
					h.talents.erase(x)
				_say("STRENGTH level %d %s: %s" % [lv, w, ", ".join(h.talents)])
			h.talents_changed()
			K = h.kit
			_bare()
			M.loot.derive()
			h.unhurt = true
			_arena()
			var lives: Array = []
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and not m.elite and not m.boss:
					lives.append(m.max_life)
			lives.sort()
			if life <= 0.0:
				# (`--tough=3`: three times the floor's life, where its monsters die of one blow and only the walking is measured)
				life = lives[lives.size() / 2] * (float(str(M._arg("tough"))) if str(M._arg("tough")) != "" else 1.0)
			for what in [["one", 1, life * 30.0], ["boss", 1, life * 60.0], ["pack", 8, life], ["horde", 30, life]]:
				if only != "" and only != str(what[0]):
					continue
				var secs: Array = []
				# (`--goes=7`: the middle of seven, where three swing)
				var goes := int(str(M._arg("goes"))) if str(M._arg("goes")) != "" else 3
				for go in goes:
					seed(100 + go)
					_clear()
					await M.get_tree().process_frame
					if K != null:
						if cls == "demon":
							await _fresh()
						else:
							K.charges = [1, 1, 1]
					else:
						h._lunge_cd = 0.0
						h._whirl_cd = 0.0
					h.world = home
					h._place()
					var ms: Array = []
					for k in int(what[1]):
						var r: float = 5.0 if int(what[1]) == 1 else (4.0 + 1.2 * sqrt(float(k)) * (0.9 if int(what[1]) > 10 else 0.5))
						ms.append(_put(home + Vector2(r, 0).rotated(k * 2.39996 * (0.35 if int(what[1]) <= 8 else 1.0)), false, float(what[2])))
					# (a boss: nothing throws it, and it feeds his ring as a boss does)
					var lord: bool = str(what[0]) == "boss"
					Demon.N["ring"]["each"] = float(Demon.N["ring"]["boss"]) if lord else 1.0
					var t := 0.0
					while t < 90.0 and ms.any(func(m): return is_instance_valid(m) and not m.dead):
						_play(ms)
						await M.get_tree().process_frame
						t += M.get_process_delta_time()
						h.life = h.max_life
						h.mana = h.max_mana
						if lord and is_instance_valid(ms[0]):
							ms[0].thrown = {}
							ms[0].stagger_t = 0.0
					for m in ms:
						if is_instance_valid(m) and not m.dead:
							_say("STRENGTH left over: %s at %s, he at %s, sees %s, state %s, life %.0f, burning %.1f, his cd %s, act '%s'" % [m.kind, str(m.world), str(h.world), str(M._monsters.sees(h.world, m.world)), m.state, m.life, m.burn_t, str(K.cd if K != null else 0), h._act])
					secs.append(t)
					_walk(Vector2.ZERO)
				secs.sort()
				res[w + what[0]] = secs[goes / 2]
				_say("STRENGTH level %d %s, %s of %d (%s, %d life each): dead in %.1f s (goes: %s)" % [lv, w, what[0], what[1], kind, int(what[2]), secs[goes / 2], ", ".join(secs.map(func(s): return "%.1f" % s))])
		if only != "":
			for w in who.slice(1):
				_say("STRENGTH level %d, %s, the %s beside the Warrior: %.2f" % [lv, only, w, res["warrior" + only] / res[w + only]])
		if only == "":
			rows.append("STRENGTH level %d, the Demon beside the Warrior (1.00 is level, more is faster): one %.2f, one boss %.2f, a pack of 8 %.2f, a horde of 30 %.2f" % [lv, res["warriorone"] / res["demonone"], res["warriorboss"] / res["demonboss"], res["warriorpack"] / res["demonpack"], res["warriorhorde"] / res["demonhorde"]])
	for r in rows:
		_say(r)
	if dir != "":
		var f := FileAccess.open(dir + "/strength_%s.txt" % (str(M._arg("lv")) if str(M._arg("lv")) != "" else "all"), FileAccess.WRITE)
		f.store_string("\n".join(out) + "\n")
		f.close()


# --- his tree in play ---

## [floor, level, his talents, how many, how tough, seconds, the words over it (in the film only)]
const SCENES := {
	1: [1, 1, [], 8, 5.0, 7.5, "LEVEL 1, NO TALENTS"],
	2: [4, 30, ["dmpursuit", "dmfours", "dmlust", "dmwave", "dmsouls", "dmfeast"], 36, 1.9, 8.5, "THE BEAST: DAMNED SOULS"],
	3: [6, 30, ["dmfeast", "dmfan", "dmdrag", "dmpyre", "dmearth", "dmtwice"], 20, 11.0, 8.5, "THE DAMNATION: HELL ON EARTH"],
	4: [9, 35, ["dmfeast", "dmhide", "dmdread", "dmcloser", "dmroar", "dmward", "dmunquench"], 20, 11.0, 8.5, "THE BONFIRE: TERRIBLE ROAR"],
	5: [15, 20, ["dmfeast", "dmhide", "dmcloser", "dmroar"], 30, 4.0, 9.0, "LEVEL 20, FLOOR 15"],
}


func _tour(k: int) -> void:
	var q: Array = SCENES[k]
	seed(40 + k)
	await _hero_at("demon", int(q[0]))
	M.loot.level = q[1]
	h.loadout.set_level(int(q[1]), true)
	h.talents = (q[2] as Array).duplicate()
	h.talents_changed()
	_bare()
	M.loot.points = 0
	var boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	_arena(boss)
	var side := _widest_way()
	var own: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and not m.elite)
	own.shuffle()
	var all: Array = own.slice(0, int(q[3]))
	# (a floor with fewer of its own: more of them called up)
	kind = ""
	for m in M._monsters.list:
		if is_instance_valid(m) and not all.has(m):
			m.queue_free()
	M._monsters.list = M._monsters.list.filter(func(m): return is_instance_valid(m) and all.has(m))
	# (some tougher than others, so that they fall one after another and not all at one blow)
	for i in all.size():
		all[i].max_life = maxf(1.0, all[i].max_life * float(q[4]) * (0.4 + 1.8 * float((i * 7) % all.size()) / all.size()))
		all[i].life = all[i].max_life
	h.world = M._free_near(home - side * 5.5)
	h._place()
	h._turn(side)
	for i in all.size():
		all[i].world = M._free_near(home + side * 1.5 + Vector2((0.95 if k == 2 else 0.62) * sqrt(float(i)), 0).rotated(i * 2.39996))
		all[i]._place()
		all[i].set_meta("pace", all[i].speed)
		_hold(all[i])
	K._roar_due = false
	K.roar_t = -1.0
	K.charges = [1, 1, 1]
	K.cd = [0.0, 0.0, 0.0]
	var layer := CanvasLayer.new()
	layer.layer = 90
	var said := Node2D.new()
	layer.add_child(said)
	M.add_child(layer)
	var words: String = q[6]
	said.draw.connect(func() -> void:
		var w: float = said.get_viewport_rect().size.x
		said.draw_set_transform(Vector2.ZERO, 0.0, Vector2(3, 3) if w < 1500.0 else Vector2(6, 6))
		PF.draw(said, words, w / (3.0 if w < 1500.0 else 6.0) / 2.0, 3.0, Color("#b8fff8"), {"align": "center", "font": "normal", "shadow": Color("#06131c")}))
	# (the place's name gone from the screen before it begins)
	await _go(4.6)
	for m in all:
		m.speed = float(m.get_meta("pace"))
		m.state = "sleep"
		m._t = 0.0
		m._cd = 0.0
		M._monsters.wake(m)
	K.homes.clear()
	print("DEMON TOUR from frame %d" % Engine.get_frames_drawn())
	# (white-hot soon: what the scene is of is seen in it)
	K.blaze = 0.0 if k == 1 else 0.55
	_no_dive = true
	await _fight(all, 1.6)
	# (one smoke step to begin with: after it he is seen at his claws, not in his smoke)
	K.max_charges[2] = 0
	K.charges[2] = 0
	K.cd[2] = 99.0
	await _fight(all, float(q[5]) - 1.6)
	print("DEMON TOUR to frame %d; left %d" % [Engine.get_frames_drawn(), all.filter(func(m): return is_instance_valid(m) and not m.dead).size()])


# --- a real boss; a whole floor ---

func _one_of(floor_n: int) -> String:
	var w := str(M._arg("who"))
	var who: String = "warrior" if w == "" or w == "warrior" else "demon " + w
	var cls: String = who.split(" ")[0]
	await _hero_at(cls, floor_n, "", "warrior")
	h.talents = _tree_for(who, M.loot.level)
	h.talents_changed()
	_bare()
	M.loot.derive()
	h.life = h.max_life
	h.unhurt = false
	K = h.kit
	return who


## (life lost is counted, and given back at once)
var _lost := 0.0
var _last_life := 0.0
func _keep_alive() -> void:
	_lost += maxf(0.0, _last_life - h.life)
	# (he never steps aside of anything, so he is made whole each moment: what it took of him in all is told)
	h.life = h.max_life
	h.mana = h.max_mana
	_last_life = h.life


func _real_boss() -> void:
	var n_f := int(str(M._arg("floor")))
	var who := await _one_of(n_f)
	var boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null:
		_say("BOSS: none on floor %d" % n_f)
		return
	# (what is far from him let go; what stands by him is his: the Drowned Eye's arms)
	for o in M._monsters.list:
		if is_instance_valid(o) and o != boss and o.world.distance_to(boss.world) > 14.0:
			o.queue_free()
	M._monsters.list = M._monsters.list.filter(func(o): return is_instance_valid(o) and (o == boss or o.world.distance_to(boss.world) <= 14.0))
	var lair := boss.world as Vector2
	for r in M.map.rooms:
		if Rect2(float(r["x"]) - 3.0, float(r["y"]) - 3.0, float(r["w"]) + 6.0, float(r["h"]) + 6.0).has_point(boss.world):
			lair = Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
	h.world = M._free_near(lair.lerp(boss.world, 0.35) + Vector2(2.6, 2.6))
	h._place()
	if K != null and h.cls == "demon":
		K._roar_due = false
	var eye: bool = n_f == 10
	if eye:
		# (as check_boss_profile.gd has it: on his stone, the cult's obelisks unlit)
		M.practice = true
		h.world = CF.stone_to_world(Colossus.stone_of(boss), 8.5, 6.5)
		h._place()
	var t := 0.0
	while t < 25.0 and (boss.waits or h.scene_pace > 0.0):
		_walk((boss.world - h.world).normalized() if boss.waits and boss.world.distance_to(h.world) > 2.5 else Vector2.ZERO)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	t = 0.0
	_last_life = h.life
	_no_dive = true
	while t < 240.0 and is_instance_valid(boss) and not boss.dead:
		var them: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not M._monsters.shut_in(m))
		if eye:
			# (his arms within reach; himself in his last phase; else the back of the stone)
			var f = boss.h2.a1.get("fight")
			them = [boss] if f != null and f.ph == 3 and f.mode == "fight" and boss.h2.reachable(boss) \
				else (boss.h2.a1.get("arms", {}) as Dictionary).values().filter(func(a): return a != null and is_instance_valid(a) and not a.dead and a.h2.reachable(a))
			if them.is_empty():
				var back: Vector2 = CF.stone_to_world(Colossus.stone_of(boss), 8.5, 2.5)
				_walk((back - h.world).normalized() if back.distance_to(h.world) > 0.4 else Vector2.ZERO)
		if not them.is_empty():
			_play(them)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_keep_alive()
	_walk(Vector2.ZERO)
	_say("BOSS floor %d, level %d, %s (%s): %s %s in %.0f s; it took %.1f lives of him" % [n_f, M.loot.level, who, ", ".join(h.talents), boss.title if is_instance_valid(boss) else "it",
		"dead" if not is_instance_valid(boss) or boss.dead else "NOT dead, %.0f%% left" % (100.0 * boss.life / boss.max_life), t, _lost / h.max_life])


func _pick_page() -> void:
	await M.go_to("town", "start")
	await M._wait(0.5)
	for saved in [true, false]:
		var cc = preload("res://scripts/class_cards.gd").new()
		cc.main = M
		cc.sfx = M.sfx
		if saved:
			cc.saves = {"warlock": "LEVEL 7, DUNGEON 3"}
		var got := []
		cc.picked.connect(func(c, _m): got.append(c))
		var layer := CanvasLayer.new()
		layer.layer = 95
		layer.add_child(cc)
		M.add_child(layer)
		await M._wait(0.3)
		var ids: Array = cc.K["order"]
		_line(ids.has("demon") and ids.has("warlock") == saved and (saved or ids.find("demon") == 3), "%s: %s" % ["one who has saved a Warlock" if saved else "anyone else", ", ".join(ids)])
		await M._snap(dir + "/pick_%s.png" % ("saved" if saved else "standing"))
		if not saved:
			var F: Dictionary = cc._fig["demon"]
			F["stood"] = 99.0
			F["turn"] = 0
			var t := 0.0
			while F["doing"] != 1 and t < 5.0:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			await M._wait(0.75)
			await M._snap(dir + "/pick_shaking.png")
			var r: Rect2 = cc._layout()["cards"][3]
			cc.press_at(r.get_center())
			await M._wait(0.5)
			await M._snap(dir + "/pick_chosen.png")
			var lock: bool = cc._locked("demon")
			_line(cc.chosen == "demon" and lock == cc._locked("warlock"), "chosen; for sale as the Warlock is: %s" % str(lock))
			cc.press_at(cc._layout()["confirm"].get_center())
			await M._wait(0.75)
			await M._snap(dir + "/pick_ready.png")
			await M._wait(1.5)
			_line(got == ["demon"] or lock, "confirmed: %s" % str(got))
		layer.queue_free()
		await M._wait(0.2)


func _talons() -> void:
	const TL := preload("res://scripts/heroes/demon_talons.gd")
	await _hero_at("demon", 6)
	var L = M.loot
	var n_t := 0
	var n_w := 0
	seed(5)
	for k in 900:
		var it: Dictionary = L._piece_of(6 if k % 2 else 1, k % 3)
		n_t += 1 if it["kind"] == TL.KIND else 0
		n_w += 1 if it["kind"] == "Brawler's Wraps" else 0
	_line(n_t > 20 and n_w == 0 and L.own_kind() == TL.KIND, "of 900 finds %d are talons, %d wraps; his own kind: %s" % [n_t, n_w, L.own_kind()])
	_line(TL.ICONS.all(func(k): return L.pics.has(k)), "six pictures on the loot's sheet")
	var names: Array = []
	for id in TL.UNIQUES:
		var it = L.unique_piece(id)
		if it != null:
			names.append("%s (%s, %s)" % [it["name"], it["base"], ", ".join(it["implicit"])])
	_line(names.size() == 3, "his uniques: " + "; ".join(names))
	# what each does
	_bare()
	_arena()
	h.unhurt = true
	for id in TL.UNIQUES:
		await _only("")
		L.gear["mainhand"] = L.unique_piece(id)
		L.derive()
		h.stats["crit_chance"] = 0.0
		var did := ""
		var ok := false
		if id == "dmcollectors":
			var a: Array = []
			for c in [0, 5, 14]:
				for k in c - (5 if c == 14 else 0):
					_put(home + Vector2(-1.7, 0).rotated(0.25 * (k - 4)), true, 1e6).set_alight(1.0, 99.0)
				a.append((K._collects() - 1.0) * 100.0)
			ok = a == [0.0, 20.0, 40.0] or (absf(a[1] - 20.0) < 0.01 and absf(a[2] - 40.0) < 0.01)
			did = "with none, five, fourteen burning: %.0f%%, %.0f%%, %.0f%%" % a
		elif id == "dmlongburn":
			var m = _put(home + Vector2(1.4, 0), true, 1e6)
			_rake_now()
			await _go(0.3)
			m.world = home + Vector2(9, 0)
			await _go(8.0)
			ok = m.burn_t > 100.0
			did = "eight seconds out of his ring: burning %s" % str(m.burn_t > 0.0)
		else:
			K.blaze = 0.6
			await _go(4.0)
			ok = K.blaze >= 0.6
			did = "four seconds with nothing burning: %.2f of its way, from 0.60" % K.blaze
		_line(ok, "%s: %s" % [TL.UNIQUES[id][3], did])
	await _fresh()
	M._inv.toggle()
	await M._wait(0.4)
	L.gear["mainhand"] = L.unique_piece("dmcollectors")
	L.bag = []
	seed(9)
	for q in [0, 1, 2]:
		var g := 0
		while g < 400:
			g += 1
			var it: Dictionary = L._piece_of(6, q)
			if it["kind"] == TL.KIND and int(it["rarity"]) == q:
				L.bag.append(it)
				break
	L.bag.append(L.unique_piece("dmlongburn"))
	L.bag.append(L.unique_piece("dmunsigned"))
	L.derive()
	M._inv._page = "gear"
	await M._wait(0.4)
	await M._snap(dir + "/gear_page.png")
	M._inv.toggle()
	# another hero's finds are as they were
	M.set_class("brawler", true)
	n_t = 0
	n_w = 0
	for k in 600:
		var it: Dictionary = L._piece_of(6 if k % 2 else 1, k % 3)
		n_t += 1 if it["kind"] == TL.KIND else 0
		n_w += 1 if it["kind"] == "Brawler's Wraps" else 0
	_line(n_t == 0 and n_w > 20 and L.gear["mainhand"]["kind"] == "Brawler's Wraps", "the Brawler after him: %d talons, %d wraps, in his hands %s" % [n_t, n_w, L.gear["mainhand"]["name"]])


## The three looks (and the roar) by themselves, a picture every `step`th of a second.
func _looks() -> void:
	await _hero_at("demon", 6)
	_bare()
	h.unhurt = true
	_arena()
	for what in ["devour", "rites", "drag", "roar"]:
		await _only({"devour": "dmdevour", "rites": "dmrites", "drag": "dmdrag", "roar": "dmroar"}[what])
		if what == "devour":
			var m = _put(home + Vector2(2.4, 0.3), true, 1e6)
			m.life = 1e5
			m.set_alight(1.0, 9.0)
			_put(home + Vector2(1.2, 2.4), true, 1e6)
			h._turn(Vector2(1, 0))
			await _go(0.2)
			h.auto_attack = true
			await _go(0.42)
		else:
			for k in 11:
				_put(home + Vector2(1.7 + 2.6 * float(k % 3) / 2.0 if what != "drag" else 3.3 + 0.35 * (k % 3), 0).rotated(k * 0.571), true, 1e6)
			await _go(0.6)
			if what == "rites":
				h.life = h.max_life * 0.3
			elif what == "drag":
				h.auto_whirl = true
			else:
				K.blaze = 1.0
				await _go(0.2)
		for f in 10:
			await M._snap(dir + "/look_%s_%d.png" % [what, f])
			await _go(0.066)


## (why a walker stops: what stands round a spot, `--at=26.5,69.2`)
## HIS SWIPE IN A FIGHT, his life his own: once toward the camera, once away from it (`--floor=N`), his claws between.
func _swipes() -> void:
	await _hero_at("demon", int(str(M._arg("floor"))) if str(M._arg("floor")) != "" else 5)
	_bare()
	_arena()
	await _only("dmfeast")
	h.life = h.max_life
	h.unhurt = false
	await _go(0.6)
	for w in [Vector2(1, 1), Vector2(-1, -1), Vector2(1, 1), Vector2(-1, -1)]:
		for k in 5:
			_put(h.world + (w as Vector2).normalized() * (2.2 + 1.3 * k) + Vector2(0.9 * (k % 3 - 1), -0.9 * (k % 3 - 1)), false)
		h._turn((w as Vector2).normalized())
		h.auto_attack = true
		await _go(1.0)
		h.auto_attack = false
		K.cd[2] = 0.0
		h.auto_lunge = h.world + (w as Vector2).normalized() * 6.0
		await _go(0.9)
		h.auto_attack = true
		await _go(0.9)
		h.auto_attack = false


## HIS SWIPE, moment by moment: `--ways=0,2,...` the way he goes (eighths of a turn: 0 down and right on the screen, 2 down and left, 4 up and left...).
func _smoke() -> void:
	await _hero_at("demon", int(str(M._arg("floor"))) if str(M._arg("floor")) != "" else 5)
	_bare()
	h.unhurt = true
	_arena()
	await _only("")
	await _go(3.2)
	for w in (str(M._arg("ways")) if str(M._arg("ways")) != "" else "0,1,4,5").split(","):
		h.world = home
		h._place()
		K.cd[2] = 0.0
		await _go(0.8)
		h._turn(Vector2.from_angle(int(w) * TAU / 8.0))
		h.auto_lunge = h.world + Vector2.from_angle(int(w) * TAU / 8.0) * 6.0
		for f in 24:
			await M.get_tree().process_frame
			if f % 2 == 1:
				await M._snap(dir + "/smoke_%s_%02d.png" % [w, f])
		await _go(1.0)


## HIM PAINTED ANEW, as he is seen in play: `--floor=N` (and `--demonanew=0` for his pictures before): among a pack with his ring small, half and
## at its widest; running; and each kind of talon on his hands.
func _anew() -> void:
	var n_f := int(str(M._arg("floor"))) if str(M._arg("floor")) != "" else 5
	var tag := "f%d_%s" % [n_f, "new" if Demon.ANEW else "today"]
	await _hero_at("demon", n_f, "", str(M._arg("gear")))
	_bare()
	h.unhurt = true
	_arena()
	await _only("")
	for k in 7:
		_put(home + Vector2(2.9 + 0.5 * (k % 3), 0).rotated(k * 0.9 + 0.3), true, 1e6)
	h._turn(Vector2(1, 0))
	await _go(3.6)
	for q in [["least", 0.0], ["half", 0.5], ["hot", 1.0]]:
		var t := 0.0
		while t < 0.9:
			K.blaze = q[1]
			K.hot = q[1] >= 1.0
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await M._snap(dir + "/%s_%s.png" % [tag, q[0]])
	K.blaze = 0.3
	K.hot = false
	h.auto_attack = true
	await _go(0.4)
	await M._snap(dir + "/%s_rake.png" % tag)
	h.auto_attack = false
	_walk(Vector2(-1, 0.3))
	await _go(0.7)
	await M._snap(dir + "/%s_run.png" % tag)
	_walk(Vector2.ZERO)
	if str(M._arg("kinds")) == "1" and Demon.ANEW:
		_bare()
		await _go(1.0)
		for i in 6:
			var it: Dictionary = (M.loot.gear["mainhand"] as Dictionary).duplicate(true)
			it["icon"] = preload("res://scripts/heroes/demon_talons.gd").ICONS[i]
			M.loot.gear["mainhand"] = it
			h._turn(Vector2(1, 1))
			await _go(0.3)
			await M._snap(dir + "/%s_kind%d.png" % [tag, i])
	# (his fall, his smoke)
	h._turn(Vector2(1, 0))
	h.auto_lunge = h.world + Vector2(3, 0)
	for f in 4:
		await _go(0.1)
		await M._snap(dir + "/%s_step%d.png" % [tag, f])
	await _go(1.0)
	_line(h._sprite.material != null if Demon.ANEW else h._sprite.material == null, "his pictures: %s, coloured by %s" % [h.art._dir, str(h._sprite.material)])


func _probe() -> void:
	var n_f := int(str(M._arg("floor")))
	await _one_of(n_f)
	h.unhurt = true
	var a: PackedStringArray = str(M._arg("at")).split(",")
	h.world = Vector2(float(a[0]), float(a[1]))
	h._place()
	await _go(0.3)
	for y in range(-6, 7):
		var row := ""
		for x in range(-6, 7):
			var q := h.world.floor() + Vector2(x + 0.5, y + 0.5) as Vector2
			row += ("." if h._clear(q.x, q.y) else "o") if M.map.walkable(floori(q.x), floori(q.y)) else "#"
		_say(row)
	for w in [Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1)]:
		var from: Vector2 = h.world
		_walk(w)
		await _go(1.0)
		_say("walks %s: %s to %s, scene_pace %.1f, held %s" % [str(w), str(from), str(h.world), h.scene_pace, str(h.held)])
		_walk(Vector2.ZERO)
	await M._snap(dir + "/probe.png")


func _whole_floor() -> void:
	var n_f := int(str(M._arg("floor")))
	var who := await _one_of(n_f)
	# (nothing hurts him: a player who never steps aside dies of the first big pack, whichever hero he is; only the time is told)
	h.unhurt = true
	var mons = M._monsters
	var first: int = mons.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()
	var t := 0.0
	var field = null
	var again := 0.0
	var stuck := 0.0
	var was: Vector2 = h.world
	var bossed := false
	# (those no way on foot leads to, left)
	var far_off := {}
	var told := 0.0
	_last_life = h.life
	while t < 600.0:
		var live: Array = mons.list.filter(func(m): return is_instance_valid(m) and not m.dead and not mons.shut_in(m))
		var boss_there: bool = mons.list.any(func(m): return is_instance_valid(m) and m.boss and not m.dead)
		if not boss_there and live.is_empty() or (bossed and not boss_there):
			break
		bossed = bossed or boss_there
		live = live.filter(func(m): return not far_off.has(m.get_instance_id()))
		var near: Array = live.filter(func(m): return m.world.distance_to(h.world) < 9.0 and mons.sees(h.world, m.world))
		again -= M.get_process_delta_time()
		if h.scene_pace > 0.0:
			_walk(Vector2.ZERO)
		elif not near.is_empty() and stuck < 2.0:
			_play(near)
			# (by the floor's own way to the nearest, not straight at it over a gap)
			near.sort_custom(func(a, b): return a.world.distance_squared_to(h.world) < b.world.distance_squared_to(h.world))
			if near[0].world.distance_to(h.world) - near[0].r > 2.0:
				if again <= 0.0:
					again = 0.4
					field = mons.flow_to(near[0].world)
				if field[floori(h.world.y) * M.map.w + floori(h.world.x)] >= 0:
					_walk(mons.flow_dir(h.world, field))
				else:
					far_off[near[0].get_instance_id()] = true
		else:
			if again <= 0.0:
				again = 0.6
				live.sort_custom(func(a, b): return a.world.distance_squared_to(h.world) < b.world.distance_squared_to(h.world))
				field = null
				# (his boss last of all)
				live.sort_custom(func(a, b): return (0 if a.boss else 1) > (0 if b.boss else 1) if a.boss != b.boss else a.world.distance_squared_to(h.world) < b.world.distance_squared_to(h.world))
				for m in live.slice(0, 6) + live.slice(maxi(6, live.size() - 1)):
					var f: PackedInt32Array = mons.flow_to(m.world)
					if f[floori(h.world.y) * M.map.w + floori(h.world.x)] >= 0:
						field = f
						break
			_walk(mons.flow_dir(h.world, field) if field != null else Vector2.ZERO)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_keep_alive()
		# (held at a corner, no enemy in his reach: a step to a side)
		var idle: bool = near.is_empty() or near[0].world.distance_to(h.world) - near[0].r > 2.6
		if idle and h.world.distance_to(was) < 0.02 and h.scene_pace <= 0.0:
			stuck += M.get_process_delta_time()
			if stuck > 1.5:
				if not near.is_empty():
					far_off[near[0].get_instance_id()] = true
				for k in 20:
					_walk(Vector2.RIGHT.rotated(t * 7.0))
					await M.get_tree().process_frame
				stuck = 0.0
		else:
			stuck = 0.0
		if t > told + 100.0:
			told = t
			_say("FLOOR at %.0f s: %d left, he at %s" % [t, live.size(), str(h.world.round())])
		was = h.world
	_walk(Vector2.ZERO)
	var left: int = mons.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()
	_say("FLOOR %d, level %d, %s: %.0f s, %d of its %d left, its boss %s" % [n_f, M.loot.level, who, t, left, first,
		"dead" if bossed and not mons.list.any(func(m): return is_instance_valid(m) and m.boss and not m.dead) else "not"])


# --- the cards ---

var _rows: Array = []
func _card(id: String, ok: bool, says: String, does: String) -> void:
	_line(ok, "%s: %s | %s" % [Demon.Tree20.NODES[id][0].to_upper(), says, does])
	_rows.append("| %s | %s | %s |" % [str(Demon.Tree20.NODES[id][0]).to_upper(), says, does])


func _only(id: String) -> void:
	await _fresh()
	h.talents = [id] if id != "" else []
	h.talents_changed()
	h.alive = true
	K._clear_tree()
	K._rites_cd = 0.0
	K._roar_cd = 0.0


func _near(a: float, b: float, by := 0.04) -> bool:
	return absf(a - b) <= maxf(absf(b) * by, 0.011)


## (one rake, struck now at whoever stands before him; `way` east)
func _rake_now() -> void:
	K._deliver(0, h.world, h.world + Vector2(2, 0), 1.0, true)


func _cards() -> void:
	await _hero_at("demon", 6)
	_bare()
	_arena()
	h.unhurt = true
	# (no criticals, no spread in his weapon's roll: what is left is the number itself)
	h.stats["crit"] = 0.0
	h.stats["crit_chance"] = 0.0
	for pair in [["dmg_min", "dmg_max"]]:
		var mid: float = (float(h.stats[pair[0]]) + float(h.stats[pair[1]])) / 2.0
		h.stats[pair[0]] = mid
		h.stats[pair[1]] = mid
	var L := 1e6
	await _only("")
	var m = _put(home + Vector2(1.6, 0), true, L)
	# (drawn new his rakes are three, not each as hard: laid even here, for the cards are told of one; first/demon_kit.gd)
	if "shares" in K:
		K.shares = [1.0, 1.0, 1.0]
	_rake_now()
	# (100% of attack damage, on this monster)
	var U: float = (L - m.life) / 0.8
	_say("CARDS: the rake's 80%% took %.0f: 100%% is %.1f" % [L - m.life, U])
	var pct := func(took: float) -> float: return took / U * 100.0
	# --- the palm
	await _only("dmfeast")
	h.life = h.max_life * 0.5
	m = _put(home + Vector2(8, 0), true, L)
	m.set_alight(1.0, 3.0)
	m.damage(L * 2.0)
	var got: float = (h.life / h.max_life - 0.5) * 100.0
	_card("dmfeast", _near(got, 2.0, 0.06), "a Burning enemy's death heals 2% of maximum life", "%.1f%%" % got)
	await _only("dmpursuit")
	for k in 2:
		_put(home + Vector2(2.0 + k * 1.5, 0), true, L).set_alight(1.0, 9.0)
	_put(home + Vector2(5.0, 0), true, L)
	h.auto_lunge = home + Vector2(6, 0)
	await M.get_tree().process_frame
	var cd0: float = K.cd[2]
	var t := M.get_process_delta_time() as float
	var tt := 0.0
	await _go(0.4, func(): tt += M.get_process_delta_time())
	got = cd0 - K.cd[2]
	var left: float = K.cd[2]
	await _only("dmpursuit")
	h.auto_lunge = home + Vector2(6, 0)
	await M.get_tree().process_frame
	await _go(0.4)
	_card("dmpursuit", _near(K.cd[2] - left, 2.0, 0.08), "through two that burn and one that does not: 1 second each", "%.2f s off the cooldown of %.1f" % [K.cd[2] - left, float(h.loadout.r(2)["cooldown"])])
	# --- the beast
	await _only("dmfours")
	m = _put(home + Vector2(2.6, 0), true, L)
	var stood: Vector2 = m.world
	K.N["ring"]["least"] = 0.01
	_walk(Vector2(1, 0))
	await _go(1.1)
	_walk(Vector2.ZERO)
	K.N["ring"]["least"] = 2.0
	_card("dmfours", m.burn_t > 0.0 and h.world.x > stood.x + 1.0 and m.world.distance_to(stood) < 0.05, "he runs through it and it Burns (his ring put out for this)", "he %.1f tiles past it, it moved %.2f, burning %s" % [h.world.x - stood.x, m.world.distance_to(stood), str(m.burn_t > 0.0)])
	await _only("dmlust")
	var rates: Array = []
	for c in [5, 7]:
		for k in c:
			_put(home + Vector2(1.5, 0).rotated(TAU * k / c + c), true, L).set_alight(1.0, 9.0)
		rates.append((K.rate_k() - 1.0) * 100.0)
	var r0: float = h.rate() / K.rate_k()
	_card("dmlust", _near(rates[0], 20.0) and _near(rates[1], 40.0), "4% for each, up to 40%", "five burning: %.0f%%; twelve: %.0f%%" % rates)
	await _only("dmwave")
	var far_one = _put(home + Vector2(5.0, 0), true, L)
	var too_far = _put(home + Vector2(7.2, 0), true, L)
	for k in 2:
		_rake_now()
		await _go(0.6)
	var after2: float = far_one.life
	_rake_now()
	await _go(0.8)
	got = pct.call(after2 - far_one.life - 0.0)
	# (its Burn bites too: a wave alone is measured by what it takes as it comes)
	var burnt: float = 0.0
	await _only("dmwave")
	K.N["burn"]["share"] = 0.0001
	far_one = _put(home + Vector2(5.0, 0), true, L)
	too_far = _put(home + Vector2(7.2, 0), true, L)
	for k in 3:
		_rake_now()
	await _go(0.8)
	got = pct.call(L - far_one.life)
	_card("dmwave", _near(got, 60.0) and far_one.burn_t > 0.0 and too_far.life >= L and after2 >= L, "every 3rd rake, 5 tiles, 60%, Burn", "at 5 tiles %.0f%% and burning, by the third rake only; at 7.2 nothing" % got)
	await _only("dmsouls")
	m = _put(home + Vector2(8, 0), true, 1.0)
	var near_one = _put(home + Vector2(12, 0), true, L)
	m.damage(5.0)
	var n1: int = K.souls.size()
	await _go(1.2)
	got = pct.call(L - near_one.life)
	var lit_one: bool = near_one.burn_t > 0.0
	await _only("dmsouls")
	m = _put(home + Vector2(-6, 0), true, 1.0)
	near_one = _put(home + Vector2(4, 0), true, L)
	var apart: float = m.world.distance_to(near_one.world)
	m.damage(5.0)
	_card("dmsouls", n1 == 1 and _near(got, 60.0, 0.06) and lit_one and K.souls.is_empty(), "one soul a kill, within 6 tiles, 60%, Burn", "%d soul, %.0f%%, burning %s; none rose for one %.1f tiles away" % [n1, got, str(lit_one), apart])
	await _only("dmpounce")
	m = _put(home + Vector2(-1, 0), true, L)
	K.ran = 4.9
	h._turn(Vector2(-1, 0))
	var early: bool = K.pounce_ready()
	K.ran = 0.0
	_walk(Vector2(1, 0))
	await _go(1.3)
	_walk(Vector2.ZERO)
	var run_far: float = K.ran
	_clear()
	m = _put(h.world + Vector2(1.6, 0), true, L)
	stood = m.world
	h._turn(Vector2(1, 0))
	K._deliver(0, h.world, m.world, 1.0, true)
	got = pct.call(L - m.life)
	await _go(0.4)
	_card("dmpounce", not early and run_far >= 5.0 and _near(got, 160.0) and _near(m.world.distance_to(stood), 2.0, 0.08), "after 5 tiles, 100% more (80% made 160%), knocked back 2 tiles", "not at 4.9 tiles, after %.1f; %.0f%%; %.1f tiles" % [run_far, got, m.world.distance_to(stood)])
	await _only("dmdevour")
	h.life = h.max_life * 0.5
	var ends: Array = []
	for q in [[0.17, true], [0.145, true], [0.145, false]]:
		_clear()
		await M.get_tree().process_frame
		m = _put(home + Vector2(1.6, 0), true, L)
		m.life = L * float(q[0])
		if q[1]:
			m.set_alight(1.0, 9.0)
		_rake_now()
		ends.append(m.dead)
	got = (h.life / h.max_life - 0.5) * 100.0
	_clear()
	await M.get_tree().process_frame
	m = _put(home + Vector2(1.6, 0), true, L)
	m.boss = true
	m.life = L * 0.1
	m.set_alight(1.0, 9.0)
	_rake_now()
	var b_took: float = pct.call(L * 0.1 - m.life)
	_card("dmdevour", ends == [false, true, false] and _near(got, 3.0, 0.06) and _near(b_took, 120.0), "a Burning one below 15% dies, 3% healed; a Boss takes 50% more (80% made 120%)", "at 17%% lived, at 14.5%% died, at 14.5%% and not burning lived; %.1f%%; the Boss %.0f%%" % [got, b_took])
	# --- the damnation
	await _only("dmfan")
	K.N["burn"]["share"] = 0.4
	for k in 4:
		_put(home + Vector2(-1.5, 0).rotated(0.7 * (k - 1.5)), true, L)
	m = _put(home + Vector2(1.6, 0), true, L)
	await _go(1.3)
	K.blaze = 0.0
	var steps: Array = []
	var base: float = m.burn_dps
	for k in 6:
		_rake_now()
		steps.append(roundi((m.burn_dps / base - 1.0) * 100.0))
	_card("dmfan", steps == [10, 20, 30, 40, 40, 40], "10% stronger a rake, up to 40%", "six rakes: %s%%" % str(steps))
	await _only("dmdrag")
	m = _put(home + Vector2(1.5, 0), true, L)
	var r1: float = K.ring_r()
	var in_reach = _put(home + Vector2(0, r1 + 1.8 + m.r), true, L)
	var out_reach = _put(home + Vector2(0, -(r1 + 2.4 + m.r)), true, L)
	await _go(0.6)
	h.auto_whirl = true
	await _go(0.6)
	var dd: float = in_reach.world.distance_to(home) - in_reach.r
	_card("dmdrag", dd <= K.ring_r() and in_reach.burn_t > 0.0 and out_reach.burn_t <= 0.0, "those within 2 tiles of the ring dragged into it, and Burn", "one 1.8 beyond it now %.1f inside, burning; one 2.4 beyond left" % (K.ring_r() - dd))
	await _go(1.2)
	await _only("dmpyre")
	K.N["burn"]["share"] = 0.0001
	m = _put(home + Vector2(1.2, 0), true, 1.0)
	m.set_alight(1.0, 9.0)
	near_one = _put(home + Vector2(1.2 + 1.5 + m.r, 0), true, L)
	# (a free place is a whole tile: a small one stood 2 tiles off)
	near_one.world = m.world + Vector2(1.5, 0)
	too_far = _put(home + Vector2(1.2 + 2.0 + m.r * 2.0, 1.6), true, L)
	K._rip(home, 1.3, 1.0, 0, false)
	var killed: bool = m.dead
	var l1: float = near_one.life
	await _go(0.6)
	got = pct.call(l1 - near_one.life)
	_card("dmpyre", killed and _near(got, 100.0) and near_one.burn_t > 0.0 and too_far.life >= L, "one it kills explodes within 1.6 tiles for 100%, Burn", "%.0f%% and burning; one %.1f tiles away nothing" % [got, too_far.world.distance_to(home + Vector2(1.2, 0)) - too_far.r])
	K.N["burn"]["share"] = 0.4
	await _only("dmearth")
	# (the whole Blaze burnt out at once, harder the larger it is: three times as hard with a full one)
	var did := []
	for big in [1.0, 0.0]:
		m = _put(home + Vector2(1.4, 0), true, L)
		await _go(0.6)
		K.blaze = big
		l1 = m.life
		K._rip(home, K.ring_r(), 1.0, 0, false)
		did.append(l1 - m.life)
		await _go(0.1)
		did.append(K.blaze)
	_card("dmearth", _near(did[0] / maxf(1.0, did[2]), 3.0, 0.1) and did[1] < 0.05, "a full Blaze burnt out for 3 times the damage", "%.2f times of what it does with the smallest; the ring's way after it %.2f" % [did[0] / maxf(1.0, did[2]), did[1]])
	await _only("dmtwice")
	m = _put(home + Vector2(1.4, 0), true, L)
	K.N["burn"]["share"] = 0.0001
	await _go(0.6)
	l1 = m.life
	K._deliver(1, home, home + Vector2(1, 0), 1.0, true)
	var first: float = l1 - m.life
	l1 = m.life
	var when := 0.0
	while m.life > l1 - first * 0.2 and when < 2.0:
		await M.get_tree().process_frame
		when += M.get_process_delta_time()
	_card("dmtwice", _near((l1 - m.life) / first * 100.0, 35.0, 0.1) and _near(when, 1.0, 0.07), "again after 1 second for 35% of the damage", "after %.2f s, %.0f%% of the first" % [when, (l1 - m.life) / first * 100.0])
	K.N["burn"]["share"] = 0.4
	await _only("dmrites")
	m = _put(home + Vector2(4.6, 0), true, L)
	h.life = h.max_life * 0.36
	await _go(0.2)
	var before: bool = m.life < L
	h.life = h.max_life * 0.34
	await _go(0.1)
	var gone: bool = m.life < L
	_card("dmrites", not before and gone and K._rites_cd > 29.0, "below 35% life, by itself, 5 tiles, every 30 seconds", "not at 36%%, at 34%% yes; one 4.6 tiles away struck; %.0f s to the next" % ceilf(K._rites_cd))
	h.life = h.max_life
	# --- the bonfire
	await _only("dmhide")
	h.knock(Vector2(1, 0), 2.0)
	await _go(0.3)
	var moved: float = h.world.distance_to(home)
	K.blaze = 0.0
	h.unhurt = false
	h._invuln = 0.0
	h.life = h.max_life
	m = _put(home + Vector2(9, 0), true, L)
	h.hurt(1.0)
	var wide: float = K.blaze
	h.unhurt = true
	_card("dmhide", moved < 0.05 and _near(wide, 0.1), "not knocked back; each hit widens the ring by 10% (of its way from 2 tiles to 5)", "moved %.2f tiles; %.0f%% wider" % [moved, wide * 100.0])
	await _only("dmdread")
	m = _put(home + Vector2(1.5, 0), true, L)
	var mo = _put(home + Vector2(6, 0), true, L)
	var ks: Array = [K.dread_pace(m), K.dread_pace(mo), m.rage(), mo.rage()]
	m.boss = true
	ks.append(K.dread_pace(m))
	_card("dmdread", _near(ks[2] / ks[3], 0.75) and ks[1] == 1.0 and ks[4] == 1.0, "25% slower to move and act in the ring; no Bosses", "in it %.0f%% of its pace, outside %.0f%%, a Boss %.0f%%" % [ks[2] / ks[3] * 100.0, ks[1] * 100.0, ks[4] * 100.0])
	await _only("")
	var gear: float = h.max_barrier
	await _only("dmward")
	h.set_max_barrier(0.0)
	var own: float = h.max_barrier / h.max_life * 100.0
	h.barrier = h.max_barrier * 0.5
	var bs: Array = []
	for k in 25:
		m = _put(home + Vector2(1.4, 0), true, L)
		m.set_alight(1.0, 9.0)
		m.damage(L * 2.0)
		if k == 0 or k == 24:
			bs.append(h.barrier / h.max_barrier * 100.0)
	_card("dmward", _near(own, 20.0) and _near(bs[0], 55.0) and _near(bs[1], 150.0), "5% of the Barrier each, up to 150%; without one, one of 20% of life", "50%% made %.0f%%; after 25 dead %.0f%%; %.0f%% of life (his gear here gives %.0f)" % [bs[0], bs[1], own, gear])
	await _only("dmunquench")
	K.N["burn"]["share"] = 0.0001
	await _go(6.0)
	wide = K.blaze
	m = _put(home + Vector2(4.6, 0), true, L)
	await _go(0.3)
	l1 = m.life
	m.world = home + Vector2(2.5, 0)
	await _go(0.2)
	got = pct.call(l1 - m.life)
	_card("dmunquench", _near(wide, 0.3) and l1 >= L and _near(got, 60.0) and m.burn_t > 0.0, "never below 30% (2.9 tiles); who steps in takes 60% and Burns", "after 6 s with no fire %.0f%%, %.1f tiles; %.0f%%, burning" % [wide * 100.0, K.ring_r(), got])
	await _only("dmcloser")
	m = _put(home + Vector2(3.0, 0), true, L)
	stood = m.world
	_rake_now()
	await _go(0.4)
	_card("dmcloser", _near(stood.distance_to(home) - m.world.distance_to(home), 1.0, 0.08), "1 tile toward him", "%.2f tiles" % (stood.distance_to(home) - m.world.distance_to(home)))
	K.N["burn"]["share"] = 0.4
	await _only("dmroar")
	m = _put(home + Vector2(2.5, 0), true, L)
	mo = _put(home + Vector2(-2.5, 0), true, L)
	mo.elite = true
	await _go(0.7)
	K.blaze = 1.0
	var st: Array = [0.0, 0.0]
	var safe := 0.0
	await _go(1.9, func():
		st[0] = maxf(st[0], m.stun_t)
		st[1] = maxf(st[1], mo.stun_t)
		if K.roar_t >= 0.0 and h._invuln > 0.0:
			safe += M.get_process_delta_time())
	_card("dmroar", _near(st[0], 1.0, 0.05) and _near(st[1], 0.5, 0.08) and K._roar_cd > 17.0 and K._roar_cd < 20.0, "at full size: stunned 1 second, Elites half, again after 20", "%.2f s, an Elite %.2f; %.1f s to the next" % [st[0], st[1], K._roar_cd])
	if dir != "":
		var f := FileAccess.open(dir + "/CARDS.md", FileAccess.WRITE)
		f.store_string("# The numbers on his cards, measured in the running game\n\n100% damage is what Claw Rake's own 80% took, over 0.8. Criticals and the spread of his weapon taken out. `--only=demonhero --part=cards`.\n\n| Card | It says | The game does |\n|---|---|---|\n" + "\n".join(_rows) + "\n")
		f.close()


## His tree as the phone shows it; a point spent and taken back; saved, and read again.
func _tree_page() -> void:
	const T := preload("res://scripts/talents.gd")
	await _hero_at("demon", 15)
	M.loot.level = 50
	h.loadout.set_level(50, true)
	var ids: Array = Demon.Tree20.NODES.keys()
	var runes := {}
	for id in ids:
		runes[str(Demon.Tree20.RUNES[id])] = true
	_line(ids.size() == 20 and runes.size() == 20, "%d stones, %d runes" % [ids.size(), runes.size()])
	# every stone can be reached, taken with ten points, and undone
	var fails: Array = []
	for id in ids:
		var path: Array = [id]
		while not (T.of("demon", path[0])["from"] as Array).is_empty():
			path.push_front(T.of("demon", path[0])["from"][0])
		var took: Array = []
		for x in path:
			if T.take_problem("demon", 50, took, x) != "":
				fails.append(id)
			took.append(x)
		if T.unlearn_problem("demon", took, id) != "" or T.clean("demon", 50, took).size() != took.size():
			fails.append(id)
	_line(fails.is_empty(), "each can be reached, taken, undone and read back; %s" % str(fails))
	h.talents = ["dmfeast", "dmhide", "dmdread", "dmward", "dmunquench", "dmfan"]
	h.talents_changed()
	# (saved to the file, read again, put back on a hero without them)
	Save.write(M, true)
	var all: Dictionary = Save.read()
	var run = all.get("run")
	h.talents = []
	M.set_class("warrior", true)
	if run is Dictionary:
		# (as the game does it as it opens: main.gd _ready)
		Save.restore_run(M, run)
		M.set_class(str(run["cls"]), false)
		M.restore_talents(run)
	_line(run is Dictionary and h.cls == "demon" and h.talents == ["dmfeast", "dmhide", "dmdread", "dmward", "dmunquench", "dmfan"] and M.loot.level == 50, "saved and opened again: %s, level %d, %s" % [h.cls, M.loot.level, str(h.talents)])
	h.talents = ["dmfeast", "dmhide", "dmdread", "dmward", "dmunquench", "dmfan", "dmdrag"]
	h.talents_changed()
	M._inv.toggle()
	await M._wait(0.4)
	M._inv._page = "talents"
	await _go(0.4)
	await M._snap(dir + "/tree_screen.png")


## One alone at its hottest beside him, and a horde of thirty with its one number, fresh risen.
func _hot_pictures() -> void:
	await _hero_at("demon", 6)
	h.unhurt = true
	_arena()
	_bare()
	await _fresh()
	_put(home + Vector2(1.9, -0.9), true, 1e6)
	await _go(3.3)
	await M._snap(dir + "/hot_lone.png")
	await _fresh()
	for k in 30:
		_put(home + Vector2(1.3 + 0.62 * sqrt(float(k)), 0).rotated(k * 2.39996), true, 1e6)
	K.blaze = 0.7
	var t := 0.0
	while t < 6.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		K.blaze = minf(K.blaze, 0.95)
		if t > 2.5 and M.fx.floaters.any(func(f): return f.has("scale") and f["t"] > 0.12 and f["t"] < 0.2):
			break
	await M._snap(dir + "/hot_horde.png")


# --- the film ---

## Floor 6 with its test hero (level 10, his gear, no words): the roar where he sets foot; then its own monsters, four times as tough, in two
## hordes in its widest room: into the first, the ring growing, a smoke step carrying it into the second, white-hot, Damning; then its
## boss. He is played by the same player as in `strength`, his hold kept for when it is worth seeing.
var _no_hold := false
var _no_dive := false
func _fight(ms: Array, secs: float, until := Callable()) -> void:
	var t := 0.0
	while t < secs:
		_play(ms)
		if _no_hold:
			h.auto_whirl = false
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.mana = h.max_mana
		h.life = maxf(h.life, h.max_life * 0.4)
		if until.is_valid() and until.call():
			break
	_walk(Vector2.ZERO)


func _mark(what: String) -> void:
	print("DEMON FILM %s frame %d: ring %.1f, white-hot %s, burning %.0f" % [what, Engine.get_frames_drawn(), K.ring_r(), str(K.hot), K.burning])


func _film() -> void:
	await _hero_at("demon", 6)
	_bare()
	_mark("roar")
	await _go(1.95)
	# (he sets off the way the floor goes)
	var t := 0.0
	var way := Vector2(1, 0)
	for a in 16:
		var w := Vector2.RIGHT.rotated(TAU * a / 16.0)
		var far := 0
		while far < 12 and h._clear(h.world.x + w.x * far, h.world.y + w.y * far):
			far += 1
		if far >= 9:
			way = w
			break
	while t < 1.6:
		_walk(way)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_walk(Vector2.ZERO)
	var boss = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	_arena(boss)
	var own: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss and not m.elite)
	own.shuffle()
	var all: Array = own.slice(0, 27)
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.boss and not all.has(m):
			m.queue_free()
	M._monsters.list = M._monsters.list.filter(func(m): return is_instance_valid(m) and (m.boss or all.has(m)))
	var lie := func(ms: Array, at: Vector2) -> void:
		for k in ms.size():
			ms[k].world = M._free_near(at + Vector2(0.75 * sqrt(float(k)), 0).rotated(k * 2.39996))
			ms[k]._place()
			M._monsters.wake(ms[k])
	var first: Array = all.slice(0, 7)
	var second: Array = all.slice(7)
	# (four times as tough as the floor's, so that there is something to see: at their own life two blows kill them)
	for m in all:
		m.max_life *= 4.0
		m.life = m.max_life
	var side := _widest_way()
	h.world = home - side * 6.0
	h._place()
	h._turn(side)
	lie.call(first, home - side * 0.5)
	lie.call(second, home + side * 7.0)
	for m in second:
		m.speed *= 0.25
	_mark("the first horde")
	_no_hold = true
	# (he runs into the first; his smoke step is kept for the second)
	K.charges[2] = 0
	K.cd[2] = 99.0
	await _fight(first, 9.0, func(): return K.blaze > 0.68)
	_mark("the smoke step")
	_walk(Vector2.ZERO)
	K.charges[2] = 1
	K.cd[2] = 0.0
	var mid := Vector2.ZERO
	var live: Array = second.filter(func(m): return is_instance_valid(m) and not m.dead)
	for m in live:
		mid += m.world / float(live.size())
	h.auto_lunge = mid
	await _go(0.6)
	await _fight(second + first, 8.0, func(): return K.hot)
	_mark("white-hot")
	await _fight(second + first, 1.8)
	_mark("Damnation")
	_no_hold = false
	h.auto_whirl = true
	await _go(1.6)
	await _fight(second + first, 7.0, func(): return not (second + first).any(func(m): return is_instance_valid(m) and not m.dead))
	if boss == null or not is_instance_valid(boss):
		_mark("no boss")
		return
	_clear_but(boss)
	# (into his own room, from its middle, on foot: his entrance plays as it does in the game)
	var lair := boss.world as Vector2
	for r in M.map.rooms:
		if Rect2(float(r["x"]) - 3.0, float(r["y"]) - 3.0, float(r["w"]) + 6.0, float(r["h"]) + 6.0).has_point(boss.world):
			lair = Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
	# (on its near side as the screen has it: a boss this big hides whoever stands behind it, whichever hero he is)
	h.world = M._free_near(lair.lerp(boss.world, 0.35) + Vector2(3.2, 3.2))
	h._place()
	_mark("the boss")
	var seen := 0.0
	while seen < 16.0 and (boss.waits or h.scene_pace > 0.0):
		_walk((boss.world - h.world).normalized() if boss.waits and boss.world.distance_to(h.world) > 3.5 else Vector2.ZERO)
		await M.get_tree().process_frame
		seen += M.get_process_delta_time()
	_walk(Vector2.ZERO)
	_mark("the boss fights")
	# (he keeps the near side of it, where he is seen)
	_no_dive = true
	await _fight([boss], 25.0)
	_mark("end")


func _clear_but(m) -> void:
	for o in M._monsters.list:
		if is_instance_valid(o) and o != m:
			o.queue_free()
	M._monsters.list = M._monsters.list.filter(func(o): return is_instance_valid(o) and o == m)


## (the way from the room's middle that is open the farthest both ways)
func _widest_way() -> Vector2:
	var best := Vector2(1, 0)
	var most := 0
	for a in 8:
		var w := Vector2.RIGHT.rotated(PI * a / 8.0)
		var far := 0
		while far < 14 and h._clear(home.x + w.x * far, home.y + w.y * far) and h._clear(home.x - w.x * far, home.y - w.y * far):
			far += 1
		if far > most:
			most = far
			best = w
	return best
