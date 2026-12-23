## THE DEMON, PLAYED (heroes/demon.gd): `--only=demonhero --demonhero=1 --cls=demon --shots=<dir> --part=<rules|words|sheets|film|strength|fall|town>`.
##   rules     on a floor, some of its monsters set out: each of his rules by itself, a line a rule (OK or WRONG)
##   words     Flame, Frost and Lightning in front of each of his three moves: what each did
##   sheets    the frames for the pictures of the ring at four sizes, the rake, Damning (for tools of one's own to lay together)
##   film      a played run through the floor's hordes, then its boss (with --write-movie)
##   strength  him and the Warrior, the same gear and attributes, by the same player: one enemy, a pack, a horde, at levels 2, 10, 20
##   hot       two frames: one enemy alone, burning hot; a horde, with the one number for all its Burn
##   fall      the roar, and his fall
##   town      in town: no ring, no roar; his gear page and his (empty) talents page
extends RefCounted

const Demon := preload("res://scripts/heroes/demon.gd")
const Words := preload("res://scripts/words.gd")
const Save := preload("res://scripts/save.gd")
const Iso := preload("res://scripts/iso.gd")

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

func _hero_at(cls: String, floor_n: int, lay := "") -> void:
	Save.restore_run(M, M.trial_run(cls, floor_n))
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
	await _hero_at("demon", 6)
	_line(h.cls == "demon" and K is Demon and h.loadout.id(0) == "dmrake", "he is the Demon: %s, %s, %s" % [h.loadout.id(0), h.loadout.id(1), h.loadout.id(2)])
	_bare()
	h.unhurt = true
	_arena()
	await _fresh()
	# the rake: what it reaches, and when
	var a = _put(home + Vector2(3.6, 0), true, 1e6)
	var b = _put(home + Vector2(5.2, 0), true, 1e6)
	var hits: Array = []
	var t := 0.0
	var was: int = h.uses[0]
	while t < 5.0:
		h.auto_attack = true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if h.uses[0] > was:
			hits.append(t)
		was = h.uses[0]
		h.world = home
	_line(hits.size() >= 4 and hits.size() <= 6 and b.burn_t <= 0.0, "CLAW RAKE: %d blows in 5 s, the first at %.2f s; the one 3.6 tiles off struck, the one 5.2 off not" % [hits.size(), hits[0] if not hits.is_empty() else -1.0])
	var want: float = h.avg_hit(0, 0.4 / float(Words.skill("dmrake")["dmg"]), "fire")
	_line(a.burn_t > 2.5 and absf(a.burn_dps - want * 2.0) < want * 0.04 + 0.01, "it BURNS, the game's own Burn: %.1f a second for %.1f s more (40%% of attack damage: %.1f; alone, twice that)" % [a.burn_dps, a.burn_t, want])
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
	_walk(Vector2(1, 0))
	await _go(1.0, func(): ran[int(K.shown[1])] = true)
	_walk(Vector2.ZERO)
	await _go(0.3, func(): ran[int(K.shown[1])] = true)
	_line(h.world.distance_to(home) > 2.0 and ran.has(1) and ran.has(2) and ran.keys().any(func(l): return l >= 6 and l <= 13), "he runs %.1f tiles in a second: sets off, runs, rears up (his pictures: %s)" % [h.world.distance_to(home), str(ran.keys())])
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
	_line(absf(h._talent_guard() - 0.7) < 0.001, "and a blow on him comes to %.2f of itself" % h._talent_guard())
	# one number a second
	var fx = M.fx
	var hit0: int = fx.seen.get("hit", 0) if fx != null else 0
	await _go(3.0)
	var told: float = float(int(fx.seen.get("hit", 0)) - hit0) / 6.0 if fx != null else -1.0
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
	_line(K.windup.is_empty() and K.charges[1] == 1, "with nothing burning Damning is refused, and costs nothing")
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
	await _go(2.5)
	var half: float = K.blaze
	await _go(2.8)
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
		else:
			Demon.N[at[0]][at[1]] = float(kv[1])
		_say("STRENGTH tried with %s" % q)
	var by := {2: 2, 10: 6, 20: 15}
	if str(M._arg("lv")) != "":
		var lv := int(str(M._arg("lv")))
		by = {lv: by[lv]}
	var only := str(M._arg("one"))
	for lv in by:
		var res := {}
		# (the same monster at the same life for both, whatever the floor was laid with the second time)
		kind = ""
		var life := 0.0
		for cls in ["warrior", "demon"]:
			seed(lv)
			await _hero_at(cls, by[lv])
			M.loot.level = lv
			h.loadout.set_level(lv, true)
			# (the same attributes and the same gear, the Warrior's test hero's; no talents but his greatsword, no words)
			h.talents = ["greatsword"] if cls == "warrior" else []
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
				res[cls + what[0]] = secs[goes / 2]
				_say("STRENGTH level %d %s, %s of %d (%s, %d life each): dead in %.1f s (goes: %s)" % [lv, cls, what[0], what[1], kind, int(what[2]), secs[goes / 2], ", ".join(secs.map(func(s): return "%.1f" % s))])
		if only != "":
			_say("STRENGTH level %d, %s, the Demon beside the Warrior: %.2f" % [lv, only, res["warrior" + only] / res["demon" + only]])
		if only == "":
			rows.append("STRENGTH level %d, the Demon beside the Warrior (1.00 is level, more is faster): one %.2f, one boss %.2f, a pack of 8 %.2f, a horde of 30 %.2f" % [lv, res["warriorone"] / res["demonone"], res["warriorboss"] / res["demonboss"], res["warriorpack"] / res["demonpack"], res["warriorhorde"] / res["demonhorde"]])
	for r in rows:
		_say(r)
	if dir != "":
		var f := FileAccess.open(dir + "/strength_%s.txt" % (str(M._arg("lv")) if str(M._arg("lv")) != "" else "all"), FileAccess.WRITE)
		f.store_string("\n".join(out) + "\n")
		f.close()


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
	_mark("Damning")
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
