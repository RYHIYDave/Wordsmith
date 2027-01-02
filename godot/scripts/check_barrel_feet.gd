## THE BARREL AT HIS FEET (heroes/cannoneer.gd; his words, 27 Dec 2026): `--only=barrelfeet --part=<...> --shots=<dir>`.
##   feet     set down at his feet from all eight sides, whatever he aims at, and before a wall; it does not slide; the slap is not seen
##   shots    a barrel in a horde of twenty, he three off, tapping: every ball that bursts by it sets it off; one straight at it from three off; nothing beyond the burst
##   runes    the same once with each word in front of his tap
##   stays    the barrel at his feet, twenty balls into a horde before him: it burns its whole time
##   kick     HARD BOOT: to where he aims, four at most; everyone on the way 50%, once
##   save     a Cannoneer of before with Double Filled, saved and read back
##   blasts   pictures of the explosion against its ring: 2.5, 3.5, Vast, both
##   film     (--write-movie) in a horde: at his feet, he walks off, it blows; Double Filled; a barrel set off by a ball; the kick
extends "res://scripts/check_range_rings.gd"


## Twenty about `at`, and he looks at them.
func _horde(at: Vector2, k := 20, wide := 1.5, life := 1e7) -> Array:
	var out: Array = []
	for i in k:
		var m = _stand(M._free_near(at), life)
		m.world = at + Vector2.from_angle(i * 2.399) * wide * sqrt((i + 0.5) / k)
		m.position = Iso.to_screen(m.world.x, m.world.y)
		out.append(m)
	return out


const Iso := preload("res://scripts/iso.gd")


func _look_at(v: Vector2) -> void:
	h.face = v.normalized()
	h._turn(v.normalized())


func _feet() -> void:
	await _as("cannoneer")
	var worst := 0.0
	var moved := 0.0
	var slap := 0
	var n_ := 0
	var skids := 0
	for wall in [false, true]:
		var at := home
		if wall:
			at = _spot("wall")
			# (as near the wall as he can stand)
		for i in 8:
			home = at
			await _round(0, 1.0)
			K.charges[1] = 3
			var v := Vector2.from_angle(TAU * i / 8.0)
			_look_at(v)
			K.sounds.clear()
			_barrel(v * 5.0)
			var first := Vector2.INF
			for f in 36:
				await M.get_tree().process_frame
				if str(K._shown[0]) == "hold" and int(K._shown[1]) in [12, 13, 14, 15]:
					slap += 1
				if not K.kegs.is_empty():
					var s: Vector2 = K.look.seen_at(K.kegs[0])
					if first == Vector2.INF:
						first = s
					moved = maxf(moved, s.distance_to(first))
			if K.kegs.size() == 1:
				var p := Vector2(K.kegs[0]["x"], K.kegs[0]["y"])
				n_ += int(M.map.fits(p.x, p.y, 0.2))
				worst = maxf(worst, p.distance_to(h.world))
			skids += K.sounds.filter(func(x): return str(x[0]) == "cn_keg_skid").size()
	_line(n_ == 16 and worst < 1.0 and moved < 0.01 and slap == 0 and skids == 0, "aimed five off, eight sides in the open and eight by a wall: %d of 16 barrels down, %.2f from him at most, moved %.2f, %d pictures of the slap, %d skids heard" % [n_, worst, moved, slap, skids])


## He taps till the barrel is gone; [balls that burst by it before it went, balls fired, went by its own time].
func _till_gone(most := 6) -> Array:
	var g: Dictionary = K.kegs[0]
	g["t"] = 60.0
	var by := 0
	var was_shots: Array = []
	var fired0: int = K.fired
	var t := 0.0
	while not K.kegs.is_empty() and K.fired - fired0 < most and t < 12.0:
		h.mana = 1e6
		h.auto_attack = true
		K._bursts.clear()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		for b in K._bursts:
			if b[0].distance_to(Vector2(g["x"], g["y"])) <= b[1]:
				by += 1
	h.auto_attack = false
	return [by, K.fired - fired0, float(g["t"]) > 1.0]


func _shots() -> void:
	await _as("cannoneer")
	var good := 0
	var first := 0
	for i in 20:
		await _round(0, 1.0)
		var v := Vector2.from_angle(TAU * i / 20.0)
		_look_at(v)
		_horde(home + v * 3.0)
		K.lay(home + v * 3.0, 1.0)
		await _wait(0.2)
		var got := await _till_gone()
		good += int(K.kegs.is_empty() and got[0] == 1)
		first += int(got[1] == 1)
	_line(good == 20, "a barrel in the middle of twenty, he three off: gone at the first ball that burst by it %d of 20 times (at the very first he fired: %d)" % [good, first])
	await _round(0, 1.0)
	_look_at(Vector2(1, 0))
	K.lay(home + Vector2(3.0, 0.0), 1.0)
	var got := await _till_gone(2)
	_line(K.kegs.is_empty() and got[1] == 1, "nobody about, one straight at a barrel three off: gone at ball %d" % got[1])
	# (a burst just within its reach of a barrel, and just beyond)
	for off in [-0.1, 0.1]:
		await _round(0, 1.0)
		_look_at(Vector2(1, 0))
		var m = _stand(home + Vector2(4.0, 0.0), 1e7)
		m.world = home + Vector2(4.0, 0.0)
		K.lay(home + Vector2(4.0, 1.6 + off), 1.0)
		await _wait(0.2)
		var q := await _till_gone(1)
		await _wait(0.6)
		_line(K.kegs.is_empty() == (off < 0.0), "a burst %.1f from a barrel, its reach 1.6: %s" % [1.6 + off, "gone" if K.kegs.is_empty() else "it stands"])


func _runes() -> void:
	await _as("cannoneer")
	var bad_: Array = []
	var narrow: Array = []
	var n_ := 0
	for id in (str(M._arg("rune")).split(",") if str(M._arg("rune")) != "" else Words.ids()):
		await _round(0, 1.0)
		h.loadout.front[0] = [id]
		h.loadout.refresh()
		_look_at(Vector2(1, 0))
		_horde(home + Vector2(3.0, 0.0))
		K.lay(home + Vector2(3.0, 0.0), 1.0)
		await _wait(0.15)
		var got := await _till_gone(5)
		n_ += 1
		var rad: float = 1.6 * float(h.loadout.r(0)["size"])
		if not K.kegs.is_empty() and rad < 1.5:
			# (a word that makes the burst smaller: it did not reach the barrel from the foremost of them; with them nearer it)
			narrow.append("%s, its burst %.2f" % [id, rad])
			await _round(0, 1.0)
			_look_at(Vector2(1, 0))
			_horde(home + Vector2(3.0, 0.0), 8, rad * 0.8)
			K.lay(home + Vector2(3.0, 0.0), 1.0)
			await _wait(0.15)
			got = await _till_gone(5)
		if not K.kegs.is_empty() or got[1] > 2:
			bad_.append("%s (%d fired)" % [id, got[1]])
	_line(bad_.is_empty() and n_ > 10, "each of %d words in front of his tap: gone at his first or second ball; not %s; only with them closer round it: %s" % [n_, bad_, narrow])


func _stays() -> void:
	await _as("cannoneer")
	var fired := 0
	var least := 99.0
	var many := 0
	while fired < 20:
		await _round(0, 1.0)
		var v := Vector2.from_angle(many * 0.9)
		_look_at(v)
		K.charges[1] = 3
		_barrel(v * 3.0)
		while K.kegs.is_empty():
			await M.get_tree().process_frame
		_horde(home + v * 2.2, 20, 0.9)
		var g: Dictionary = K.kegs[0]
		var f0: int = K.fired
		var t := 0.0
		while not K.kegs.is_empty():
			h.mana = 1e6
			h.auto_attack = true
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		h.auto_attack = false
		fired += K.fired - f0
		least = minf(least, t)
		many += 1
	_line(least > 2.85, "at his feet, %d balls into the twenty before him over %d barrels: each burnt %.2f s at least" % [fired, many, least])


func _kick() -> void:
	await _as("cannoneer", ["cnfour", "cnboot"])
	for far in [2.5, 4.0, 7.0]:
		var way := Vector2(1, 0)
		await _round(0, 1.0)
		_look_at(way)
		var on: Array = []
		for d in [1.6, 2.2]:
			var m = _stand(home + way * d, 1e7)
			m.world = home + way * d
			on.append(m)
		var aside = _stand(home + Vector2(2.0, 1.6), 1e7)
		aside.world = home + Vector2(2.0, 1.6)
		K.charges[1] = 4
		K.sounds.clear()
		_barrel(way * far)
		await _wait(1.0)
		var p := Vector2(K.kegs[0]["x"], K.kegs[0]["y"])
		var one: float = h.avg_hit(1, 1.0)
		var hit: Array = on.map(func(m): return snappedf((1e7 - m.life) / one, 0.01))
		_line(absf(p.distance_to(home) - minf(far, 4.0)) < 0.25 and hit.all(func(x): return x > 0.35 and x < 0.7 or x > 1.2 and x < 1.8) and aside.life == 1e7 and K.sounds.any(func(x): return str(x[0]) == "cn_keg_skid"), "kicked at %.1f: it lies %.2f off; two on the way %s of a hit (over 1: a critical), one beside it untouched" % [far, p.distance_to(home), hit])


func _save() -> void:
	await _as("cannoneer", ["cnfour", "cnbigger", "cnchain"])
	var Save := preload("res://scripts/save.gd")
	# (a level at which one has three points)
	M.loot.level = 30
	M.saving = true
	M.trial = 0
	var wrote: bool = M.save_now()
	M.saving = false
	var run_: Dictionary = Save.read()["run"]
	print("SAVED ", run_.get("cls"), " ", run_.get("talents"))
	h.talents = []
	h.talents_changed()
	Save.restore_run(M, run_)
	M.restore_talents(run_)
	h.talents_changed()
	_line(wrote and h.has("cnbigger") and h.has("cnchain") and not h.has("cnboot") and h.talents.size() == 3 and K.keg_r() == 3.5, "saved with Strong Back, Double Filled, Chain and read back: %s, %.1f round" % [h.talents, K.keg_r()])


func _blasts() -> void:
	for q in [["25", [], []], ["35", ["cnbigger"], []], ["vast", [], ["vast"]], ["both", ["cnbigger"], ["vast"]]]:
		await _as("cannoneer", q[1])
		_words1(q[2])
		await _round(0, 1.0)
		h.world = home + Vector2(-0.7, 0.7)
		h._place()
		_look_at(Vector2(1, -1))
		K.lay(home, 1.0)
		while K.look.rings == null or _nodes("keg").is_empty():
			await M.get_tree().process_frame
		while not K.kegs.is_empty():
			await M.get_tree().process_frame
		for i in 12:
			await M.get_tree().process_frame
			if i in [1, 3, 5, 9]:
				await _snap("blast_%s_%d" % [q[0], i])


func _words1(front: Array) -> void:
	h.loadout.front[1] = front
	h.loadout.refresh()


## A new pack out of one side for the film, weak enough for a barrel to kill; he where he began.
func _act(talents: Array, many := 20, far := 6.0) -> void:
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO
	h.talents = talents
	h.talents_changed()
	await _round(0, 1.0)
	K.charges[1] = K.max_charges[1]
	_look_at(Vector2(1, 0))
	_come(many, far, h.avg_hit(1, 1.0) * 0.7, Vector2(1, 0))
	await _wait(0.25)


func _film() -> void:
	var out := Vector2(1, 0)
	await _as("cannoneer", ["cnfour"])
	await _round(0, 1.0)
	# at his feet; he shoots on over it, then rolls off as they are on it
	await _act(["cnfour"])
	_cut("in")
	_barrel(out * 3.0)
	await _wait(0.75)
	await _taps(0.9)
	h.auto_attack = false
	h.auto_roll = h.world + Vector2(-3.0, 0.0)
	await _wait(0.5)
	await _walk(Vector2(-1, 0), 0.45)
	await _wait(1.5)
	_cut("out")
	# Double Filled: he rolls off, turns, and a ball that bursts on one of them sets it off
	await _act(["cnfour", "cnbigger"], 28, 9.5)
	_cut("in")
	_barrel(out * 3.0)
	await _wait(0.75)
	h.auto_roll = h.world + Vector2(-3.0, 0.0)
	await _wait(0.6)
	await _into_them()
	await _wait(1.7)
	_cut("out")
	# the kick, through the foremost; then a ball into them
	await _act(["cnfour", "cnboot"], 28, 7.8)
	_cut("in")
	_barrel(out * 4.0)
	await _wait(0.8)
	await _into_them()
	while not K.kegs.is_empty():
		await M.get_tree().process_frame
	await _wait(1.5)
	_cut("out")


## He waits till the one nearest him is beside the barrel, and shoots.
func _into_them() -> void:
	_look_at(Vector2(1, 0))
	while not K.kegs.is_empty() and float(K.kegs[0]["t"]) > 0.5:
		var m = M._monsters.nearest(h.world, 9.0)
		if m != null and m.world.distance_to(Vector2(K.kegs[0]["x"], K.kegs[0]["y"])) < 1.7:
			break
		await M.get_tree().process_frame
	await _taps(0.45)
	h.auto_attack = false
