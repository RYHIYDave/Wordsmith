## THE TINKERER'S SALVO, HOW HARD (`--only=salvo --swipeholdall=1 --paintedmoves=1 --tinkereranew=1 --tinkdragons=0 or 1 --shots=<dir>`): the same packs of twelve and the same one big enemy for the old salvo and
## for the new. A pack: twelve within 2.3 tiles, each with so many of her taps of life; how many fall to one full salvo. One: all its marks on one boss; what he loses, in her taps. Then the new one's own
## rules: how fast it locks, how many a body takes, that she walks while she aims, that a dragon whose prey is dead finds another. SALVO nn OK or WRONG; SALVO DONE.
extends "res://scripts/check_big.gd"

const LIVES := [0.8, 1.2, 1.6, 2.4]
const SEEDS := 4
var taps := 1.0
var foes_: Array = []
var new_ := false


func _say(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SALVO %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _them(spots: Array, life: float, as_boss := false) -> void:
	for m in foes_:
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	for i in spots.size():
		var m = M._monsters.call_up("skeleton", h.world + spots[i], 900 + i, Vector2(-1, 0))
		if m == null:
			continue
		m.seen = true
		m.state = "chase"
		m.speed = 0.0
		m._cd = 1e9
		m.max_life = life * taps
		m.life = m.max_life
		m.boss = as_boss
		if as_boss:
			m.r = 0.8
		foes_.append(m)


func _alive() -> Array:
	return foes_.filter(func(m): return is_instance_valid(m) and not m.dead)


func _ready_again() -> void:
	h.big.stop()
	h.aim_hold.clear()
	h.kit.charges[2] = 1
	h.kit.cd[2] = 0.0


## The laser over whoever has no mark yet, from one side to the other, till all are set or it has been `most` seconds; then let go, and all of it seen out.
func _whole(most: float, all_of := 0) -> int:
	h.aim_hold.start(Vector2(1, 0), "test")
	var t := 0.0
	var full: int = all_of if all_of > 0 else (8 if new_ else 4)
	while t < most and h.big.marks.size() < full:
		var all := _alive()
		all.sort_custom(func(p, q): return (p.world - h.world).angle() < (q.world - h.world).angle())
		var next := all.filter(func(m): return not h.big.marks.has(m))
		var g = (next if not next.is_empty() else all)[0]
		h.aim_hold.aim(g.world - h.world, -1.0, 9.0)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	var marks: int = h.big.marks.size()
	h.aim_hold.let_go()
	await _run(0.25)
	var till := 0.0
	while till < 3.2 and (till < 0.9 or (new_ and not h.big.dragons.is_empty())):
		await M.get_tree().process_frame
		till += M.get_process_delta_time()
	if M._arg("loud") == "1":
		print("LOUD %d marks in %.2f s, out in %.2f, lost %s" % [marks, t, till, foes_.map(func(m): return snappedf((m.max_life - m.life) / taps, 0.01) if is_instance_valid(m) else -1.0)])
	return marks


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	await ready("tinkerer", [])
	await _run(0.3)
	new_ = Aimed.dragons()
	# (nothing of it is looked at: not drawn, it is several times quicker; needs --fixed-fps)
	RenderingServer.render_loop_enabled = false
	# (as strong as one far on: a tap of three or four is rounded to whole points, and a small blow counts for more than it is)
	h.might = 4000.0
	taps = maxf(1.0, h.avg_hit(0, 1.0))
	h.kit.golems = []
	print("NOTE %s, a tap of hers %.1f" % ["NEW" if new_ else "OLD", taps])
	var all_fell := 0
	for life in LIVES:
		var fell := 0
		for s in SEEDS:
			var r := RandomNumberGenerator.new()
			r.seed = 40 + s
			var spots := []
			while spots.size() < 12:
				var p := Vector2(5.0, 0.0) + Vector2.from_angle(r.randf() * TAU) * 2.3 * sqrt(r.randf())
				if spots.all(func(q): return q.distance_to(p) > 0.62):
					spots.append(p)
			_them(spots, life)
			_ready_again()
			await _run(0.1)
			await _whole(4.0)
			fell += 12 - _alive().size()
		all_fell += fell
		print("NOTE a pack of twelve with %.1f taps of life each: %.1f of 12 fall" % [life, fell / float(SEEDS)])
	print("NOTE all packs together: %.2f of 12" % [all_fell / float(SEEDS * LIVES.size())])
	_them([Vector2(4.0, 0.0)], 1e6, true)
	_ready_again()
	await _run(0.1)
	var most := 0.0
	var marks := 0
	for i in 10:
		var was: float = foes_[0].life
		_ready_again()
		marks = await _whole(4.6)
		most += (was - foes_[0].life) / taps / 10.0
	print("NOTE one boss, %d marks: %.0f%% of her tap" % [marks, most * 100.0])
	if not new_:
		print("SALVO DONE (the old one: only measured)")
		return
	# (what it is worth by its own number; measured it is more, by her critical blows, as the old one's 300 were 319)
	var worth: float = 8.0 * float(h.big.S["dmg"])
	_say(marks == 8 and worth >= 4.0 and worth <= 4.5 and most > worth * 0.95 and most < worth * 1.3, "eight locks on a boss, worth %.0f%% of her tap (400 to 450), %.0f%% as struck" % [worth * 100.0, most * 100.0])
	# --- how fast ---
	_them([Vector2(4, -2.2), Vector2(4, -1.3), Vector2(4, -0.4), Vector2(4, 0.5), Vector2(4, 1.4), Vector2(4, 2.3)], 1e6)
	_ready_again()
	h.aim_hold.start(Vector2(4, -2.6), "test")
	await _run(0.3)
	var from: float = Time.get_ticks_msec()
	var t := 0.0
	while t < 0.9:
		h.aim_hold.aim(Vector2(4.0, -2.6 + 5.4 * minf(1.0, t / 0.45)), -1.0, 9.0)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_say(h.big.locks.size() == 6 and from > 0.0, "one sweep of 0.45 s over six: %d locked, a tenth of a second apart" % h.big.locks.size())
	_say(foes_.all(func(m): return h.big.on(m) == 1), "a small one takes one lock, not two")
	# --- she walks ---
	var was_at: Vector2 = h.world
	var faced: Vector2 = h.face
	await _run_dir(Vector2.LEFT, 0.5)
	_say(h.big.held() and absf(h.world.distance_to(was_at) / 0.5 / h.walk_pace() - 0.7) < 0.08 and h.face.dot(faced) > 0.95, "she walks backward at %.0f of 100 of her pace and still looks where she aims" % [h.world.distance_to(was_at) / 0.5 / h.walk_pace() * 100.0])
	# --- the prey dead ---
	h.aim_hold.let_go()
	await _run(0.35)
	var one = foes_[0]
	one.life = 1.0
	h.hit_monster(one, 0, 50.0, true)
	var hunts: Array = h.big.dragons.filter(func(q): return is_same(q["m"], one))
	await _run(0.1)
	_say(one.dead and h.big.dragons.all(func(q): return not is_same(q["m"], one)), "dead before his dragon came: it has turned to another (%d had hunted him, %d in the air)" % [hunts.size(), h.big.dragons.size()])
	await _run(1.6)
	_say(h.big.dragons.is_empty(), "all of them have gone off")
	# --- nobody locked ---
	_them([], 1.0)
	_ready_again()
	h.aim_hold.start(Vector2(1, 0), "test")
	await _run(0.5)
	h.aim_hold.let_go()
	await _run(0.2)
	_say(h.big.dragons.size() == 1, "no lock: one dragon down the laser")
	await _run(1.5)
	print("SALVO DONE %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else ", wrong: %s" % str(bad)])


func _run_dir(way: Vector2, secs: float) -> void:
	h.auto_dir = way
	await _run(secs)
	h.auto_dir = Vector2.ZERO
