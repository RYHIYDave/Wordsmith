## HOW HARD EVERYTHING HITS A REAL HERO (portal_run.gd BLOWS; tools/hits.sh): shares of a whole hero, life and barrier together, after his armour. The hero: a real one of that
## level (checks/real_heroes_check.json), his own words, gear and talents; nobody helped, one life a fight.
##   `--only=hits --what=boss --fair=3:canyon,4:keep --cls=cleric,warrior --hand=still,never --n=2`: a line a fight, HITBOSS: seconds till he fell, or the boss did; every blow by its move.
##     still    he stands where he stands and holds ONE button, `--button=tap|hold|big` (hold: the Cleric's ward, the Mage's and the others' hold)
##     never    he goes to him and fights, and never gets out of a blow's way
##     half     the same, but he gets out of every second blow, by the toss of a coin, a step for each: the middling hand, whatever fight it is, new ones too (the hands of
##              check_boss_profile.gd read a boss's own signs, and one that does not know a new fight's proves nothing)
##     away     he keeps six tiles from him and never rests, shooting as he goes, and gets out of nothing by a roll: life and barrier given back after each blow; a minute of it. HITBOSS
##              `gap`: the longest he was not struck, seconds
##     good     the same, of six blows in seven. All but the first with three flasks, one at half his life.
##   `--what=foes --fair=3:canyon`: one of each kind that lives there, set down beside one who stands still: HITFOE, each blow of his.
##   `--what=crowd --fair=3:canyon`: the level's own horde about one who stands still (tap: he strikes): HITCROWD, seconds till he fell.
extends "res://scripts/check_ratking_deadly.gd"

const PRun := preload("res://scripts/portal_run.gd")
const SECS := 150.0
const SLIPS := {"half": 0.5, "good": 0.85}
var _step_t := 0.0
var _step := Vector2.ZERO
var _way := 1.0
var _turned := 0.0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	if M._touch != null:
		M._touch.on = false
	var turn := int(M._arg("turn"))
	for spec in M._arg("fair").split(",", false):
		var n := int(spec.get_slice(":", 0))
		var card: String = spec.get_slice(":", 1)
		for cls in M._arg("cls").split(",", false):
			for hand in (M._arg("hand") if M._arg("hand") != "" else "still").split(",", false):
				for k in (int(M._arg("n")) if M._arg("n") != "" else 1):
					seed(5000 + 100 * n + card.hash() % 97 + 1000 * (k + turn))
					await _ready_him(cls, n, card)
					match M._arg("what"):
						"foes":
							await _foes(cls, n, card)
						"crowd":
							await _crowd(cls, n, card, hand, k + turn)
						_:
							await _boss_fight(cls, n, card, hand, k + turn)
	print("HITS DONE")


## The hero of that level on that card's floor, whole.
func _ready_him(cls: String, n: int, card: String) -> void:
	PRun.as_level = mini(n, 20)
	PRun.as_card = card
	kind = str(PRun.card(card)["boss"])
	M.set_class(cls, true)
	h.revive(0.0)
	SaveT.restore_run(M, M.trial_run(cls, n))
	M.loot.taught = true
	h.walked = 1000.0
	M.endless = maxi(0, n - 20)
	var f: int = PRun.card(card)["floor"]
	if f == PRun.LAST_HALL:
		M.go_final()
		await M._wait(1.5)
	else:
		await M.go_to("floor%d" % f, "down")
		await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	if DisplayServer.get_name() == "headless":
		M._place.visible = false
		for c in M.get_children():
			if c is CanvasLayer:
				c.visible = false
	M.loot.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	h.practice = true
	M.loot.potions = 0


const SaveT := preload("res://scripts/save.gd")


func _hands(hand: String, to: Vector2, dl: float, reach: float, t: float) -> void:
	var b: String = M._arg("button") if M._arg("button") != "" else "hold"
	if to.length() > 0.01:
		h._turn(to.normalized())
	h.auto_dir = Vector2.ZERO
	if hand == "still":
		h.auto_attack = b == "tap"
		h.auto_whirl = b == "hold"
		if h.kit != null and "hold_auto" in h.kit:
			h.kit.hold_auto = b == "hold"
		if b == "hold" and M._arg("letgo") != "" and fmod(t, 4.0) > 3.8:
			h.auto_whirl = false
		return
	# (a thumb does not rest for longer than that, of whoever gets out of the way at all: a step to the side)
	if SLIPS.has(hand) and _step_t <= 0.0 and h.stood_for() > 3.0:
		_step_t = 0.3
		_step = to.orthogonal().normalized() * (1.0 if randf() < 0.5 else -1.0)
	if _step_t > 0.0:
		_step_t -= 1.0 / 30.0
		h.auto_dir = Iso.to_screen(_step.x, _step.y).normalized()
		h.auto_attack = false
		h.auto_whirl = false
		return
	if hand == "away":
		# (round him, a quarter turn the other way every few seconds; in or out to six tiles; off a wall the other way)
		if h.stood_for() > 0.25 and t - _turned > 0.5 or t - _turned > 6.0:
			_way = -_way
			_turned = t
		var d := to.orthogonal().normalized() * _way + to.normalized() * clampf((dl - 6.0) / 1.5, -1.2, 1.2)
		h.auto_dir = Iso.to_screen(d.x, d.y).normalized()
		h.auto_attack = true
		h.auto_whirl = false
		return
	if dl > reach:
		h.auto_dir = Iso.to_screen(to.x, to.y).normalized()
	h.auto_attack = dl <= reach + 0.4
	h.auto_whirl = h.auto_attack and (not str(h.cls) in ["necromancer", "assassin", "gladiator", "cleric", "spellslinger", "cannoneer"] or Engine.get_process_frames() % 120 < 24)


## His blows since the last look: [what, share], and whether one felled him.
func _took(whole: float, was: Array, name: Callable) -> Array:
	var out: Array = []
	for lb in h.blow_log:
		if lb.get("dodged", false):
			continue
		if lb.get("blocked", false):
			out.append([name.call(lb), 0.0, false])
			continue
		var k: float = (float(lb.get("barrier", 0.0)) + float(lb.get("dmg", 0.0))) / whole
		var fell: bool = float(lb.get("dmg", 0.0)) >= float(was[0]) - 0.01
		was[0] = float(was[0]) - float(lb.get("dmg", 0.0))
		out.append([name.call(lb), k, fell])
	h.blow_log.clear()
	return out


func _boss_fight(cls: String, n: int, card: String, hand: String, k: int) -> void:
	var boss = _boss_of()
	_boss = boss
	if boss == null:
		print("HITBOSS NO BOSS %s" % card)
		return
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.boss:
			m.queue_free()
	await M._wait(0.2)
	h.world = M._free_near(boss.world + boss.face * (2.2 + boss.r))
	h._place()
	PRun.gateless = true
	for m in L:
		m.waits = false
		m.wake_up()
	await M.scene_over()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.blow_log = []
	_step_t = 0.0
	_turned = 0.0
	if hand != "still":
		M.loot.potions = M.loot.POTIONS
	if SLIPS.has(hand):
		M.loot.potions = M.loot.POTIONS
		var lucky := {"for": -9.0, "yes": false}
		h.slips = func(_src) -> bool:
			# (what comes within the same moment is one thing to get out of)
			if h._clock - float(lucky["for"]) > 0.35:
				lucky["yes"] = randf() < float(SLIPS[hand])
				lucky["for"] = h._clock
				if lucky["yes"]:
					_step_t = 0.45
					_step = Vector2.from_angle(randf() * TAU)
			return lucky["yes"]
	var whole: float = h.max_life + h.max_barrier
	var drunk := 0
	var low := 1.0
	var melee: bool = cls in ["warrior", "brawler", "assassin", "gladiator", "cleric", "demon"]
	var t := 0.0
	var was := [h.life]
	var by := {}
	var last := ["-"]
	var hits: Array = []
	var did: Array = []
	var far := 0.0
	var end := "time"
	var t1 := -1.0
	var caught := 0
	var held := 0.0
	var wall := Time.get_ticks_msec()
	while t < SECS:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		if L.all(func(m): return not is_instance_valid(m) or m.dead):
			end = "won"
			break
		var lead = boss if is_instance_valid(boss) and not boss.dead else L.filter(func(m): return is_instance_valid(m) and not m.dead)[0]
		var a = _act(lead)
		if a != null:
			last[0] = _id_of(lead, a).trim_prefix(str(lead.kind) + ":")
			if did.is_empty() or did[-1][1] != last[0]:
				did.append([snappedf(t, 0.1), last[0]])
		elif lead.h2 != null and "move" in lead.h2 and lead.h2.move is String:
			if did.is_empty() or did[-1][1] != lead.h2.move:
				did.append([snappedf(t, 0.1), lead.h2.move])
		elif not did.is_empty() and did[-1][1] != "":
			did.append([snappedf(t, 0.1), ""])
		var name := func(lb: Dictionary) -> String:
			var who = lb.get("by")
			var pre := "" if who == null or not is_instance_valid(who) or who.boss else str(who.kind) + "/"
			if str(lb.get("mv", "")) != "":
				return pre + str(lb["mv"])
			return pre + (str(lb["mark"]) if str(lb.get("mark", "")) != "" else (str(lb["fm"]) if str(lb.get("fm", "")) != "" else last[0]))
		var fell := false
		for b in _took(whole, was, name):
			if b[1] == 0.0:
				caught += 1
				continue
			if t1 < 0.0:
				t1 = t
			hits.append([snappedf(t, 0.1), b[0], snappedf(b[1], 0.001)])
			by[b[0]] = by.get(b[0], []) + [snappedf(b[1], 0.001)]
			fell = fell or b[2]
		if hand == "away":
			if t > 60.0:
				break
			h.life = h.max_life
			h.barrier = h.max_barrier
			fell = false
		if fell:
			end = "FELL"
			break
		was[0] = h.life
		if h.life < h.max_life * 0.5 and M.loot.potions > 0:
			M.loot.drink()
			drunk += 1
		low = minf(low, (h.life + h.barrier) / whole)
		var tg: Dictionary = _target(lead)
		var to: Vector2 = Vector2(tg["at"]) - h.world
		far += to.length() * dt
		_hands(hand, to, to.length(), (1.5 if melee else 4.5) + float(tg["r"]), t)
	_off()
	var left := 0.0
	for m in L:
		if is_instance_valid(m) and not m.dead:
			left = maxf(left, float(m.life) / m.max_life)
	var gap := 0.0
	var from := 0.0
	for x in hits + [[t]]:
		gap = maxf(gap, float(x[0]) - from)
		from = float(x[0])
	print("HITBOSS " + JSON.stringify({"gap": snappedf(gap, 0.1), "far": snappedf(far / maxf(t, 0.1), 0.1), "n": n, "card": card, "boss": kind, "cls": cls, "hand": hand, "button": M._arg("button"), "k": k, "end": end, "t": snappedf(t, 0.1), "first": snappedf(t1, 0.1), "caught": caught, "drunk": drunk, "low": snappedf(low, 0.01), "left": snappedf(left, 0.01), "whole": roundi(whole),
		"by": by, "hits": hits, "did": did, "roll": [boss.dmg_min, boss.dmg_max] if is_instance_valid(boss) else [], "wall": (Time.get_ticks_msec() - wall) / 1000}))


func _off() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	h.slips = Callable()
	if h.kit != null and "hold_auto" in h.kit:
		h.kit.hold_auto = false
	h.blow_log = null


## One of each kind that lives there (a plain one before a leader), beside him, he still: 12 seconds of it.
func _foes(cls: String, n: int, card: String) -> void:
	var one := {}
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.boss or m.dead or m.champion or m.get("rabble") == true:
			continue
		if not one.has(m.kind) or (one[m.kind].elite and not m.elite):
			one[m.kind] = m
	var whole: float = h.max_life + h.max_barrier
	for m in M._monsters.list:
		if is_instance_valid(m) and not one.values().has(m):
			m.queue_free()
	if M._monsters.horde != null:
		M._monsters.horde.crowds = []
	await M._wait(0.1)
	for who in one:
		var m = one[who]
		if not is_instance_valid(m):
			continue
		h.world = M._free_near(m.world + m.face * 1.6)
		h._place()
		m.wake_up()
		h.life = h.max_life
		h.barrier = h.max_barrier
		h.blow_log = []
		var t := 0.0
		var got: Array = []
		while t < 12.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			for lb in h.blow_log:
				var by = lb.get("by")
				if not lb.get("dodged", false) and not lb.get("blocked", false) and by != null and is_instance_valid(by) and is_same(by, m):
					got.append(snappedf((float(lb.get("barrier", 0.0)) + float(lb.get("dmg", 0.0))) / whole, 0.001))
			h.blow_log.clear()
			h.life = h.max_life
			h.barrier = h.max_barrier
		var D: Dictionary = M._monsters._defs.get(who, {})
		print("HITFOE " + JSON.stringify({"n": n, "card": card, "cls": cls, "kind": who, "size": D.get("size", ""), "r": D.get("radius", 0), "elite": m.elite if is_instance_valid(m) else false, "roll": [m.dmg_min, m.dmg_max] if is_instance_valid(m) else [], "whole": roundi(whole), "blows": got}))
		if is_instance_valid(m):
			m.queue_free()
	_off()


## The level's own horde: he goes in where its biggest crowd comes, and stands.
func _crowd(cls: String, n: int, card: String, hand: String, k: int) -> void:
	var H = M._monsters.horde
	for m in M._monsters.list:
		if is_instance_valid(m) and m.get("rabble") != true:
			m.queue_free()
	await M._wait(0.1)
	if H == null or H.crowds.is_empty():
		print("HITCROWD NO HORDE %s" % card)
		return
	var c: Dictionary = H.crowds[0]
	for q in H.crowds:
		if int(q["most"]) > int(c["most"]):
			c = q
	for q in H.crowds:
		if not is_same(q, c):
			q["state"] = "done"
	h.world = M._free_near(Vector2(c["at"]))
	h._place()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.blow_log = []
	var whole: float = h.max_life + h.max_barrier
	var was := [h.life]
	var t := 0.0
	var t1 := -1.0
	var t20 := -1.0
	var most := 0
	var shares: Array = []
	var end := "time"
	while t < 60.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var near: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 5.0).size()
		most = maxi(most, near)
		var fell := false
		for b in _took(whole, was, func(_lb): return ""):
			if t1 < 0.0:
				t1 = t
			shares.append(snappedf(b[1], 0.001))
			fell = fell or b[2]
		if t20 < 0.0 and near >= mini(12, int(c["most"])):
			t20 = t
		if fell:
			end = "FELL"
			break
		was[0] = h.life
		h.auto_dir = Vector2.ZERO
		h.auto_attack = M._arg("button") == "tap"
		h.auto_whirl = M._arg("button") == "hold"
		if h.kit != null and "hold_auto" in h.kit:
			h.kit.hold_auto = h.auto_whirl
	_off()
	print("HITCROWD " + JSON.stringify({"n": n, "card": card, "cls": cls, "hand": hand, "button": M._arg("button"), "k": k, "end": end, "t": snappedf(t, 0.1), "first": snappedf(t1, 0.1), "dozen": snappedf(t20, 0.1), "most": most, "of": int(c["most"]), "whole": roundi(whole), "blows": shares.size(), "blow": snappedf(shares.reduce(func(a, b): return a + b, 0.0) / maxf(1.0, shares.size()), 0.001)}))
