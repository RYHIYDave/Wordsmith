## CHECKS: THE BRAWLER'S COMBOS, THE BASE (heroes/brawler5.gd, BRAWLER_COMBOS): `--only=brawlercombos --brawlercombos=0|1 --shots=<dir>
## [--film=1]`. On floor 2, three skeletons held before him (as check_globe_combo.gd sets them):
##   OFF: the globe combo as today (a hold lights a kick globe; the switch reads off; Charging the Brawler's word).
##   ON: three taps the jab, the cross, the hook; three holds the round kick, the push kick, the spinning kick; tap, tap, hold and
##     hold, tap, tap (the punch after a kick the spinning elbow, not the last) and tap, hold, tap; a fourth tap begins the row again; a pause of more than GAP begins it again; the kick held down three
##     kicks in a row; no globe lit; the swipe after a punch the flying hammerfist, after a kick the flying knee, in a new row the hop,
##     and the row going on after it; Finisher in front of his punch: jab, cross, hook, hook (the second hook its share); behind: the
##     hook the harder; Finisher the word his buying gives, Charging held back from everyone; Finisher on another hero (the Warrior's
##     Strike): the third swing's hit lands again.
## One line each, "BRAWLERCOMBOS NN OK|WRONG: ...", and "BRAWLERCOMBOS: N checks, M wrong". `--film=1`: the strips' frames instead.
extends RefCounted

const Talents := preload("res://scripts/talents.gd")
const B2 := preload("res://scripts/heroes/brawler2.gd")
const B5 := preload("res://scripts/heroes/brawler5.gd")
const CW := preload("res://scripts/class_words.gd")

var M
var h
var K
var dir := ""
var n := 0
var bad: Array = []
var pack: Array = []
var home := Vector2.ZERO
var way := Vector2.RIGHT
var moves: Array = []
var _plays := 0
var _film := ""
var _fk := 0
var _held := false


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BRAWLERCOMBOS %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


static func _hold(m) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	m.speed = 0.0
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9


func _keep() -> void:
	for m in pack:
		if is_instance_valid(m) and not m.dead:
			m.life = maxf(m.life, 1.0)
			if m.stun_t <= 0.0 and m.pop <= 0.0:
				_hold(m)


func _tick() -> void:
	if _held:
		h.auto_whirl = true
	await M.get_tree().process_frame
	h.life = h.max_life
	h.mana = h.max_mana
	_keep()
	if K != null and K.get("_plays") != null and K._plays != _plays and not K.mv.is_empty():
		_plays = K._plays
		moves.append(K.mv["id"])
	if _film != "":
		_fk += 1
		if _fk % 3 == 0:
			await M._snap("%s/%s_%03d.png" % [dir, _film, _fk / 3])


func _run(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		await _tick()
		t += M.get_process_delta_time()
		if until.is_valid() and until.call():
			return true
	return not until.is_valid()


func _open_way(at: Vector2) -> Vector2:
	for a in 16:
		var w := Vector2(cos(a * PI / 8.0), sin(a * PI / 8.0))
		var clear := true
		for st in range(1, 10):
			var p: Vector2 = at + w * st
			if not h._clear(p.x, p.y):
				clear = false
				break
		if clear:
			return w
	return Vector2(1, 0)


func _put(m, at: Vector2) -> void:
	m.world = at
	m.stun_t = 0.0
	m.pop = 0.0
	m.thrown = {}
	m._place()
	_hold(m)


func _reset(a: float, b := 12.0) -> void:
	h.world = home
	h._place()
	h._turn(way)
	K._clear_own()
	K.charges[2] = 1
	K.cd[2] = 0.0
	if K.get("r5_n") != null:
		K.r5_n = 0
		K.r5_last = ""
	var left := Vector2(way.y, -way.x)
	_put(pack[0], home + way * a)
	_put(pack[1], home + way * b + left * 1.2)
	_put(pack[2], home + way * b - left * 1.2)
	for m in pack:
		m.max_life = 100000.0
		m.life = 100000.0
	moves = []
	_plays = K._plays


func _press(what: String, at := Vector2.INF) -> void:
	if what == "tap":
		h.auto_attack = true
	elif what == "hold":
		h.auto_whirl = true
	elif what == "swipe":
		h.auto_lunge = at
	await _tick()
	await _tick()


func _played() -> bool:
	return K.mv.is_empty() and K.queue.is_empty() and (K._waiting as Array).is_empty()


## A row of presses, each played out before the next: the moves begun.
func _row(seq: Array, film := "") -> Array:
	_reset(1.6)
	await _run(0.3)
	_film = film
	for what in seq:
		await _press(what)
		await _run(4.0, func(): return _played())
	await _run(4.0, func(): return _played())
	await _run(0.4)
	_film = ""
	return moves.duplicate()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	B2.on = true
	Talents._b2_tree = {}
	M.set_class("brawler", true)
	M.loot.level = 30
	M.go_to("floor2", "down")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	M.loot.level = 50
	M.loot.derive()
	K = h.kit
	h.walked = 5.0
	home = h.world
	way = _open_way(home)
	var near: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.elite and not m.boss and m.get("held_in") != true and m.get("chained") != 1:
			near.append(m)
	var rank := func(m) -> float:
		return (0.0 if m.kind == "skeleton" else 1000.0) + (0.0 if not m.champion and m.title == "" else 500.0) + m.world.distance_to(home)
	near.sort_custom(func(a, b) -> bool: return rank.call(a) < rank.call(b))
	pack = near.slice(0, 3)
	for o in M._monsters.list:
		if is_instance_valid(o) and not pack.has(o):
			o.queue_free()
	if pack.size() < 3:
		_line(false, "floor 2 has no three skeletons to set out")
		return
	h.talents = []
	if M._arg("film") == "1":
		await _films()
	elif not B5.on():
		await _off()
	else:
		await _on()
	print("BRAWLERCOMBOS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])


func _off() -> void:
	var r := await _row(["hold"])
	_line(not B5.on() and K.globes.size() == 1 and str(K.globes[0]) == "kick", "OFF: as today, the globe combo: a hold lights a kick globe (%s), the moves %s" % [K.globes, r])
	_line(CW.word_of("brawler") == "charging" and not CW.held_back().has("charging") and not CW.T()["words"].has("finisher"),
		"OFF: Charging the Brawler's word (%s), not held back; Finisher nowhere in the game" % CW.word_of("brawler"))


func _on() -> void:
	var r := await _row(["tap", "tap", "tap"])
	_line(r == ["jab", "cross", "hook"] and K.globes.is_empty(), "three taps: %s, no globe lit (%s)" % [r, K.globes])
	r = await _row(["hold", "hold", "hold"])
	_line(r == ["roundkick", "push", "spinkick"] and K.globes.is_empty(), "three holds: %s, no globe lit" % [r])
	r = await _row(["tap", "tap", "hold"])
	_line(r == ["jab", "cross", "spinkick"], "tap, tap, hold, by place: %s" % [r])
	r = await _row(["hold", "tap", "tap"])
	_line(r == ["roundkick", "elbow", "hook"], "hold, tap, tap: the punch after a kick the spinning elbow, the last the hook: %s" % [r])
	r = await _row(["tap", "hold", "tap"])
	_line(r == ["jab", "push", "hook"], "tap, hold, tap: the row's last punch the hook, after a kick too: %s" % [r])
	r = await _row(["tap", "tap", "tap", "tap"])
	_line(r == ["jab", "cross", "hook", "jab"], "a fourth tap begins the row again: %s" % [r])
	_reset(1.6)
	await _run(0.3)
	await _press("tap")
	await _run(4.0, func(): return _played())
	await _run(B5.GAP + 0.3)
	await _press("tap")
	await _run(4.0, func(): return _played())
	_line(moves == ["jab", "jab"], "a pause of more than %.1f s begins it again: %s" % [B5.GAP, moves])
	# the kick held down
	_reset(1.6)
	await _run(0.3)
	_held = true
	await _run(6.0, func(): return moves.size() >= 3)
	_held = false
	await _run(4.0, func(): return _played())
	_line(moves.slice(0, 3) == ["roundkick", "push", "spinkick"], "the kick held down: %s" % [moves])
	# no globes drawn
	_line(K.globes.is_empty() and K._b5(), "no globe lit or drawn over him (globes %s)" % [K.globes])
	# the swipe
	_reset(3.0)
	await _run(0.3)
	await _press("tap")
	await _run(4.0, func(): return _played())
	await _press("swipe", pack[0].world)
	await _run(4.0, func(): return _played())
	var after_punch: Array = moves.duplicate()
	_reset(3.0)
	await _run(0.3)
	await _press("hold")
	await _run(4.0, func(): return _played())
	await _press("swipe", pack[0].world)
	await _run(4.0, func(): return _played())
	var after_kick: Array = moves.duplicate()
	_reset(3.0)
	await _run(0.3)
	await _press("swipe", pack[0].world)
	await _run(4.0, func(): return _played())
	var fresh: Array = moves.duplicate()
	_line(after_punch == ["jab", "hammerfist"] and after_kick == ["roundkick", "flyknee"] and fresh == ["dodge"],
		"the swipe: after a punch %s, after a kick %s, a new row %s" % [after_punch, after_kick, fresh])
	_reset(3.0)
	await _run(0.3)
	await _press("tap")
	await _run(4.0, func(): return _played())
	await _press("swipe", pack[0].world)
	await _run(4.0, func(): return _played())
	K.charges[2] = 1
	await _press("tap")
	await _run(4.0, func(): return _played())
	_line(moves == ["jab", "hammerfist", "cross"], "the row goes on after the swipe: %s" % [moves])
	# Finisher
	_line(CW.word_of("brawler") == "finisher" and CW.held_back().has("charging") and CW.withheld("charging") and Words().word("finisher").get("name", "") == "Finisher",
		"Finisher the word buying him gives (%s); Charging held back from everyone, kept in the game (%s)" % [CW.word_of("brawler"), "its card still there" if Words().word("charging").get("name", "") == "Charging" else "GONE"])
	var why: String = _setw(0, "front", "finisher")
	r = await _row(["tap", "tap", "tap"])
	_line(why == "" and r == ["jab", "cross", "hook", "hook"], "Finisher in front of his punch: %s (%s)" % [r, "set" if why == "" else why])
	var card: Array = h.loadout.r(0).get("lines", [])
	_line(float(h.loadout.r(0).get("finisher", 0.0)) > 0.0, "its card on the punch: %s" % [str(card.filter(func(l): return str(l).begins_with("Finisher")))])
	_setw(0, "front", null)
	why = _setw(0, "behind", "finisher")
	_line(why == "" and float(h.loadout.r(0).get("finishing", 0.0)) > 0.0, "of Finishing behind his punch: the row's last hit %d%% harder" % roundi(float(h.loadout.r(0).get("finishing", 0.0)) * 100.0))
	r = await _row(["tap", "tap", "tap"])
	_line(r == ["jab", "cross", "hook"], "behind, no repeat: %s" % [r])
	_setw(0, "behind", null)
	await _other_hero()


## A word set straight onto a side of move `i` (no socket needed: the check's), or taken off it.
func _setw(i: int, side: String, w) -> String:
	var L = h.loadout
	(L.front if side == "front" else L.behind)[i] = [] if w == null else [w]
	L._r[i] = null
	return ""


func Words():
	return preload("res://scripts/words.gd")


## FINISHER ON ANOTHER HERO: the Warrior, Finisher in front of his Strike, three strikes at a skeleton: the third's hit lands again.
func _other_hero() -> void:
	M.set_class("warrior", true)
	await M._wait(0.6)
	var A = pack[0]
	if not is_instance_valid(A):
		_line(false, "the Warrior: no skeleton left")
		return
	var why: String = _setw(0, "front", "finisher")
	h.world = A.world - way * 1.2
	h._place()
	h._turn(way)
	var hits: Array = []
	for k in 3:
		A.max_life = 100000.0
		A.life = 100000.0
		_hold(A)
		var was: float = A.life
		var drops := 0
		h.auto_attack = true
		var t := 0.0
		while t < 1.3:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			_hold(A)
			if A.life < was - 0.01:
				drops += 1
				was = A.life
		hits.append(drops)
	_line(why == "" and hits.size() == 3 and hits[2] > hits[0], "the Warrior, Finisher in front of his Strike: hits landing per strike %s (the third more)" % [hits])


## THE FILMS' FRAMES (`--film=1`), every third frame: the punch row, the kick row, a mix, the kick held down, Finisher's repeat.
func _films() -> void:
	await _row(["tap", "tap", "tap"], "punch")
	await _row(["hold", "hold", "hold"], "kick")
	await _row(["tap", "hold", "tap"], "mix")
	_reset(1.6)
	await _run(0.3)
	_film = "held"
	_held = true
	await _run(6.0, func(): return moves.size() >= 3)
	_held = false
	await _run(4.0, func(): return _played())
	_film = ""
	_setw(0, "front", "finisher")
	await _row(["tap", "tap", "tap"], "finisher")
	print("BRAWLERCOMBOS FILM frames written")
