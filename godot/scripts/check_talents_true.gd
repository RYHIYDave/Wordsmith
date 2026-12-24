## THE TALENTS DO WHAT THEIR CARDS SAY (talents_true.gd; `--only=talentstrue --shots=<dir> --part=...`; what each number is, is held to the
## cards by check_cards_true.gd run with `--cardstrue=1 --talentstrue=1`). Its parts:
##   faults    each fault with the switch off and on, in the running game: a soul's hits, Pyre's burst in both shapes, how often
##             Shoulder Charge strikes one enemy, how often Thunder Knee's lightning goes on; a line each, then TALENTSTRUE.
##   look      the soul flying in and hitting, frame by frame, and Pyre's burst (his own weapon's numbers).
##   cards     the four cards of the owner's picture, as they are and with the true words.
##   strength  `--lv=10|20|50`: every hero (the level select's test hero of floor 6, 15 or 20; at 50 floor 20's with 25 levels more on what
##             he grows with) against one enemy, six (the next six a second after the last of them is dead; that second not counted) and a boss, all held where they stand: tap, hold
##             and swipe as often as they are ready, his change or her Aura too; damage a second over SECS. `--cls=` one hero.
extends "res://scripts/check_cards_true.gd"

const Save := preload("res://scripts/save.gd")
const SECS := 45.0
const WARM := 3.0
## a build's talents in the order taken, as many as his level has points for (check_dmg.gd's; the Warrior's weapon costs none)
const TREES := {
	"warrior": ["sweepingcut", "drilledleap", "footwork", "honededge", "giantslayer", "executioner", "mastertop", "gswhirlwind", "thickskin", "shieldwall"],
	"ranger": ["keeneye", "venom", "steadyaim", "quickdraw", "longshot", "lightstep", "huntersmark", "splitshot", "piercing", "farsight"],
	"tinkerer": ["bombsaway", "clustervials", "tar", "madmixture", "alchemy", "thebigone", "growthserum", "lightningrod", "shrapnel", "fortune"],
	"brawler": ["vstiffjab", "vviperjab", "vknockdown", "vlauncher", "vswitchkick", "vlonglegs", "vwallslam", "vaftershock", "vthunderknee", "vfullset"],
	"mage": ["charged", "kindling", "searing", "aura", "stormwarp", "overload", "stormcaller", "flamewarp", "fuel", "forking"],
	"warlock": ["hunger", "terribleroar", "blazingarm", "withering", "pyre", "bloodlust", "hellwave", "damnedsouls", "souldebt", "branded"],
}
## [the test hero's floor, points, the life of one of the six: four times a floor's own common monster]
const LEVELS := {10: [6, 2, 220.0], 20: [15, 4, 700.0], 50: [20, 10, 1300.0]}


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	match M._arg("part"):
		"cards":
			await _cards()
		"charge":
			await _charge()
		"look":
			await _look()
		"strength":
			await _strength(int(M._arg("lv")))
		_:
			await _faults()


func _ground(c: String) -> void:
	M.set_class(c, true)
	await M.go_to("floor2", "down")
	await M._wait(1.2)
	if M.sight != null:
		M.sight.see_all()
	h.walked = 5.0
	h.practice = false
	h.first_levels = true
	M._w_find()
	home = M._w_home
	way = M._w_face
	side = Vector2(way.y, -way.x)


## A hall with eight held in it, his starting weapon alone on him, level 20.
func _hall(c: String) -> void:
	await _ground(c)
	var near: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.elite and not m.boss and m.kind == "skeleton")
	pack = near.slice(0, 8)
	for o in M._monsters.list:
		if is_instance_valid(o) and not pack.has(o):
			o.queue_free()
	while pack.size() < 8:
		pack.append(M._monsters.call_up("skeleton", home + way * 3.0, 900, -way))
	for sl in M.loot.gear:
		if sl != "mainhand":
			M.loot.gear[sl] = null
	Talents.ready_up()
	h.talents = Talents.starting(c)
	h.talents_changed()
	K = h.kit
	_level(20)


# --- the faults ---

func _faults() -> void:
	var bad: Array = []
	for on in [false, true]:
		TT.TALENTS_TRUE = on
		var s := "on" if on else "off"
		await _hall("warlock")
		await _demon([[1.3, 0.0]], ["hunger"])
		await _tap(_at(1.3))
		await _run(0.5)
		var rake := _nth(0)
		await _demon([[3.0, 0.0], [5.0, 0.0]], ["damnedsouls"])
		h.killed(pack[0])
		await _run(1.5)
		var soul := _of(1, false)
		var sk := 100.0 * _sum(soul) / rake
		print("TALENTSTRUE %s | Damned Souls | %d hit, %.0f%% of a rake; Curse %.0f%% and Burn %.0f%% of a rake's" % [s, soul.size(), sk, 100.0 * pack[1].curse_dps / (0.4 * rake), 100.0 * pack[1].hell_dps / (0.5 * rake)])
		# (raised by the Bound Demon's kill, he a man)
		await _lay([[5.0, 0.0], [7.0, 0.0]], ["damnedsouls"])
		K._by = "bound"
		K.on_kill(pack[0])
		K._by = ""
		await _run(1.5)
		print("TALENTSTRUE %s | Damned Souls, he a man (the Bound Demon's kill) | %.0f%% of a hit (a rake 170%%, half as much again 255%%)" % [s, _pc(_sum(_of(1, false)))])
		var man_soul := _pc(_sum(_of(1, false)))
		var py: Array = []
		for form in ["man", "demon"]:
			await _lay([[6.0, 0.0], [7.0, 0.0]], ["pyre"])
			if form == "demon":
				K._become("demon")
				K.pact = 30.0
			pack[0].curse_t = 5.0
			h.killed(pack[0])
			await _run(0.3)
			py.append(_pc(_nth(1)))
			print("TALENTSTRUE %s | Pyre, as the %s, 7 tiles off | %.0f%% of a hit; the Curse it leaves %.0f%% of a hit a second" % [s, form, py.back(), _pc(pack[1].curse_dps)])
		await _hall("warrior")
		var hits: Array = []
		for far in [1.0, 2.5, 3.2, 4.0]:
			# (in his way, where he stops, a step past where he stops, out of reach)
			await _lay([[far, 0.0]], ["warhammer"])
			await _swipe_to(_at(3.0))
			await _run(1.2)
			hits.append(_of(0, false).size())
		print("TALENTSTRUE %s | Shoulder Charge of 3 tiles, one enemy at 1, 2.5, 3.2 and 4 tiles | struck %s times" % [s, str(hits)])
		var lunge: Array = []
		for far in [1.0, 2.5, 3.2, 6.5]:
			await _lay([[far, 0.0]], ["greatsword", "sweepingcut", "drilledleap"])
			await _swipe_to(_at(3.0))
			await _run(1.2)
			lunge.append(_of(0, false).size())
		print("TALENTSTRUE %s | Drilled Lunge of 3 tiles, one enemy at 1, 2.5, 3.2 and 6.5 tiles | struck %s times" % [s, str(lunge)])
		var n5 := await _chain()
		print("TALENTSTRUE %s | Thunder Knee with Lightning Stance, seven in a line that die at a touch | the lightning goes on %d times" % [s, n5])
		if on:
			if soul.size() != 1 or absf(sk - 150.0) > 1.5 or absf(man_soul - 255.0) > 2.5:
				bad.append("Damned Souls")
			if absf(py[0] - 100.0) > 1.0 or absf(py[1] - 100.0) > 1.0:
				bad.append("Pyre")
			if hits.max() != 1 or hits.slice(0, 3).min() != 1:
				bad.append("Shoulder Charge")
			if lunge != [1, 1, 1, 0]:
				bad.append("Drilled Lunge")
			if n5 != 4:
				bad.append("Thunder Knee")
	TT.TALENTS_TRUE = false
	print("TALENTSTRUE: the switch on, %s" % ("all as the cards say" if bad.is_empty() else "NOT as the cards say: " + ", ".join(PackedStringArray(bad))))


## A flying knee into one that lives, six more in a line behind it, each 3 tiles from the last and dead at a touch: how many died, less
## the first (that one the knee's own arc's).
func _chain() -> int:
	await _hall("brawler")
	await _lay([[1.4, 0.0]], ["vthunderknee", "vlightningstance"])
	h.auto_whirl = true
	await _run(0.07)
	h.auto_whirl = false
	await _run(2.0, func(): return K.mv.is_empty())
	var from: Vector2 = h.world + way * 3.0
	_put(pack[0], from)
	for k in range(1, 8):
		# (turning at every step, so that the line keeps to the hall and only the next is ever in reach)
		_put(pack[k], from + way * (2.9 * k) if k < 3 else from + way * 5.8 + side * (2.9 * (k - 2)))
		pack[k].life = 1.0
	h.auto_lunge = pack[0].world
	await _run(1.8)
	var dead := 0
	for k in range(1, 8):
		if not is_instance_valid(pack[k]) or pack[k].dead:
			dead += 1
	return dead - 1


# --- seen ---

## (plain skeletons all: no word's name over the one that is struck)
func _plain_pack() -> void:
	for m in pack:
		m.queue_free()
	M._monsters.list.clear()
	pack = []
	for k in 8:
		pack.append(M._monsters.call_up("skeleton", home + way * 3.0, 900, -way))


func _look() -> void:
	TT.TALENTS_TRUE = M._arg("talentstrue") == "1"
	var tag := "on" if TT.TALENTS_TRUE else "off"
	await _hall("warlock")
	await M._wait(4.0)
	pin = false
	M.loot.derive()
	_plain_pack()
	M.get_viewport().warp_mouse(Vector2(4, 4))
	await _demon([[1.6, 0.0], [5.4, 0.6]], ["damnedsouls"])
	for m in pack:
		m.max_life = 2000.0
		m.life = 2000.0
	# (the demon's own rake kills the first)
	pack[0].life = 1.0
	h.auto_attack = true
	await _run(3.0, func(): return not K.souls.is_empty())
	h.auto_attack = false
	var n0 := 0
	while not K.souls.is_empty() and n0 < 90:
		n0 += 1
		await _run(0.01)
		if n0 % 4 == 0:
			await M._snap("%s/soul_%s_fly_%02d.png" % [dir, tag, n0])
	for f in 8:
		await M._snap("%s/soul_%s_hit_%02d.png" % [dir, tag, f])
		await _run(0.03)
	print("TALENTSTRUE LOOK %s: the soul in after %d frames, the enemy's life %d of 2000" % [tag, n0, int(pack[1].life)])
	# (the second dies of its curse, the two beside it caught)
	await _hall("warlock")
	pin = false
	M.loot.derive()
	_plain_pack()
	await M._wait(4.0)
	await _lay([[2.6, 0.0], [3.4, 0.6], [3.2, -0.8]], ["pyre"])
	for m in pack:
		m.max_life = 2000.0
		m.life = 2000.0
	pack[0].life = 1.0
	K._curse_one(pack[0], 5.0)
	await _run(2.0, func(): return not is_instance_valid(pack[0]) or pack[0].dead)
	for f in 6:
		await M._snap("%s/pyre_%s_%02d.png" % [dir, tag, f])
		await _run(0.05)


## A Shoulder Charge through one enemy, frame by frame: the numbers over it.
func _charge() -> void:
	TT.TALENTS_TRUE = M._arg("talentstrue") == "1"
	var tag := "on" if TT.TALENTS_TRUE else "off"
	await _hall("warrior")
	pin = false
	M.loot.derive()
	_plain_pack()
	await M._wait(4.0)
	M.get_viewport().warp_mouse(Vector2(4, 4))
	await _lay([[2.4, 0.0]], ["warhammer"])
	M.loot.derive()
	h.auto_lunge = _at(3.0)
	await _run(0.3)
	for f in 24:
		await _run(0.03)
		if f % 2 == 1:
			await M._snap("%s/charge_%s_%02d.png" % [dir, tag, f])
	print("TALENTSTRUE CHARGE %s: struck %s" % [tag, str(_of(0, false))])


func _cards() -> void:
	var inv = M._inv
	for one in [["warrior", "strike"], ["brawler", "vpunch"], ["ranger", "shot"], ["mage", "charged"]]:
		M.set_class(one[0], true)
		await M._wait(0.6)
		K = h.kit
		pin = false
		_level(20)
		h.talents = Talents.starting(h.cls)
		h.talents_changed()
		if not inv.visible:
			inv.toggle()
		for sw in [false, true]:
			CT.CARDS_TRUE = sw
			inv._page = "talents" if one[0] == "mage" else "attacks"
			if one[0] == "mage":
				inv.queue_redraw()
				await M._wait(0.3)
				inv._tal.sel = one[1]
			else:
				inv._focus = 0
				h.loadout.refresh()
			inv.queue_redraw()
			await M._wait(0.5)
			await M._snap("%s/card_%s_%s.png" % [dir, one[1], "true" if sw else "today"])
		inv.toggle()
		await M._wait(0.2)
	CT.CARDS_TRUE = false


# --- how strong it makes them ---

func _words(front0, front1) -> void:
	var lo = h.loadout
	lo.front[0] = [front0, null]
	lo.front[1] = [front1, null]
	lo.front[2] = [null, null]
	for i in 3:
		lo.behind[i] = [null, null]
	lo._r = [null, null, null]


func _strength(l: int) -> void:
	var L: Array = LEVELS[l]
	var one: String = M._arg("cls")
	h.unhurt = true
	for c in ORDER:
		if one != "" and one != c:
			continue
		var full: Array = (TREES[c] as Array).slice(0, int(L[1]))
		var sets: Array = [["his tree", full, false]]
		if c == "mage":
			sets = [["none", [], false], ["her tree", full, false], ["her tree", full, true]]
		elif c == "warlock":
			sets = [["none", [], false]]
			if l == 50:
				sets.append_array([["his tree", full, false], ["his tree", full, true]])
			else:
				# (Pyre is the fifth talent of its branch and Damned Souls the sixth: level 25 and 30. Given him all the same)
				sets.append_array([["the two given him early", ["hunger", "damnedsouls", "pyre"], false], ["the two given him early", ["hunger", "damnedsouls", "pyre"], true]])
		await _ground(c)
		Save.restore_run(M, M.trial_run(c, int(L[0])))
		M.loot.level = l
		if l == 50:
			var C: Dictionary = Words.data()["classes"][c]
			M.loot.attrs[str(C["primary"])] += 125.0
		M.loot.derive()
		for worded in ([false, true] if M._arg("words") == "" else [M._arg("words") == "1"]):
			for s in sets:
				TT.TALENTS_TRUE = s[2]
				h.talents = (Talents.starting(c) as Array) + (s[1] as Array)
				h.picks["aura"] = "lightning"
				# (another share with the switch on, for sizing it: Pyre's, the souls', the Lightning Aura's bolt, Overload's, Kindling's ground)
				for k in [["pyre", "warlockTalents", "pyre", "share"], ["souls", "warlockTalents", "souls", "share"], ["bolt", "swapTune", "aura", "bolt"], ["kindling", "tune", "kindling2", "share"]]:
					if M._arg("overload") != "":
						TT.OVERLOAD = float(M._arg("overload"))
					if M._arg(k[0]) != "" and s[2]:
						Talents.D[k[1]][k[2]][k[3]] = float(M._arg(k[0]))
				h.talents_changed()
				M.loot.derive()
				_words("fire" if worded else null, "lightning" if worded else null)
				var got: Array = []
				for scene in (["one", "six", "boss"] if M._arg("scene") == "" else [M._arg("scene")]):
					got.append(await _fight(c, scene, float(L[2])))
				print("STRENGTH | %d | %s | %s | %s | %s | %.0f | %.0f | %.0f" % [l, "fire and lightning in front" if worded else "no words", c, s[0], "on" if s[2] else "off", got[0], got[1] if got.size() > 1 else 0.0, got[2] if got.size() > 2 else 0.0])
	TT.TALENTS_TRUE = false
	print("STRENGTH DONE %d" % l)


func _foe(at: Vector2, scene: String, life: float):
	var m = M._monsters.call_up("skeleton", at, 900, -way)
	m.xp = 0
	m.max_life = life if scene == "six" else 1e9
	m.life = m.max_life
	m.boss = scene == "boss"
	m.elite = false
	_hold(m)
	return m


## Damage a second he does to what stands in the middle, over SECS after WARM: every blow counted for what it took.
func _fight(c: String, scene: String, life: float) -> float:
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.queue_free()
	M._monsters.list.clear()
	h.wakes.list.clear()
	h._later.clear()
	K = h.kit
	if K != null:
		K.clear()
		if c == "warlock":
			K.turn_man()
			K.pact = 0.0
	await M._wait(0.5)
	seed(7 + int(M._arg("run")))
	var mid: Vector2 = home + way * 3.5
	var n6 := 6 if scene == "six" else 1
	var spots: Array = []
	for k in n6:
		spots.append(mid + (way.rotated(TAU * k / 6.0) * 0.9 if n6 > 1 else Vector2.ZERO))
	var foes: Array = []
	var was: Array = []
	for k in n6:
		foes.append(_foe(spots[k], scene, life))
		was.append(foes[k].life)
	var hand := -1.0  # (which side of them he stands)
	h.world = mid + way * hand * 1.5
	h._place()
	var t := 0.0
	var done := 0.0
	var since := 0.0
	var fought := 0.0
	var gone := 0.0
	while t < SECS + WARM:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		since += dt
		h.life = h.max_life
		h.mana = h.max_mana
		# (a crowd: the next six a second after the last of the six before, that second not counted: a crowd that filled up again at once
		# fed Pyre and the souls for ever)
		var up := false
		for k in n6:
			var m = foes[k]
			var now: float = m.life if is_instance_valid(m) and not m.dead else 0.0
			if t > WARM:
				done += maxf(0.0, was[k] - now)
			if now > 0.0:
				up = true
				m.world = spots[k]
				m.thrown = {}
				# (a boss waits, unhurt, for his gate and his entrance: this one has none)
				m.waits = false
				_hold(m)
			was[k] = now
		if up:
			fought += dt if t > WARM else 0.0
			gone = 0.0
		else:
			gone += dt
			if gone >= 1.0:
				for k in n6:
					foes[k] = _foe(spots[k], scene, life)
					was[k] = foes[k].life
		var close: bool = c in ["warrior", "brawler"] or (c == "warlock" and K.form == "demon")
		var there: Vector2 = mid + way * hand * ((1.4 if n6 == 1 else 1.9) if close else 3.0)
		var moving: bool = not K.move.is_empty() if K != null and c != "brawler" else (h._act == "lunge" or (c == "brawler" and not K.mv.is_empty()))
		if not moving:
			h.world = h.world.move_toward(there, 4.6 * dt)
			h._turn((mid - h.world).normalized())
		h.auto_attack = true
		h.auto_whirl = true
		var ready: bool = K.charges[2] > 0 if K != null else h._lunge_cd <= 0.0
		if ready and since > 1.0 and not moving:
			since = 0.0
			hand = -hand
			h.auto_lunge = mid + way * hand * ((1.4 if n6 == 1 else 1.9) if close else 3.0)
		if (c == "mage" and h.has("aura") and float(K.aura["wait"]) <= 0.0 and float(K.aura["on"]) <= 0.0) or (c == "warlock" and K.form == "man" and K.pact >= 30.0 and K.bound.is_empty()):
			h.auto_change = true
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_lunge = Vector2.INF
	if done <= 0.0:
		var m0 = foes[0]
		print("STRENGTH ? %s %s: nothing struck; fought %.1f s, hero %s act %s lunge %s at %s, foes at %s, alive %s, shut in %s, state %s, life %s, paused %s" % [c, scene, fought, h.alive, h._act, h._lunge, h.world, mid,
			is_instance_valid(m0) and not m0.dead, is_instance_valid(m0) and M._monsters.shut_in(m0), m0.state if is_instance_valid(m0) else "-", m0.life if is_instance_valid(m0) else 0.0, M.get_tree().paused])
	return done / maxf(0.1, fought)
