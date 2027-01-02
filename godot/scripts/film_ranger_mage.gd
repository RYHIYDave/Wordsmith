## THE RANGER AND THE MAGE IN THEIR CALM PAINT, each half a minute in a real horde (`--only=rangermagefilm --who=ranger|mage --fight=1 --hordes=1 --floor=floor6 --spot=x,y --shots=<dir>`,
## with --write-movie; tools/ranger_mage_film.sh makes both and joins them): in on the run, taps, the hold, the roll, the great move, all of it twice, and quiet.
##   THE CROWD IS THE GAME'S OWN (horde.gd): its small folk, their places round him, how they fly as they fall and what is left of them. WHO COMES WHEN is told here (`_late`): from outside
##   the picture, from one side at a time, with a breath between, so that he is always seen; nobody takes a place between him and the eye. Nobody harms him.
##   Bare: no name, no bar, no number, no button. FILM <second> <what>, how many stand and how many fell, on the log. `--every=<n>`: pictures as well.
##   `--look=1 --wide=<n>`, as film_gunslinger.gd has it: a floor looked at.
extends "res://scripts/film_gunslinger.gd"

## Who comes on each floor: the small folk in turn, then the great ones.
const FOLK := {
	"floor6": [["rubbling", "dagger", "cultist", "rubbling", "chanter"], ["qgolem"]],
	"floor13": [["fieldhand", "hushed", "fieldhand", "fieldhand"], ["carter"]],
	"floor16": [["swan", "gardener", "groom", "swan"], ["pguard"]],
}
## (screen dots a tile to the right of the picture and a tile down it)
const DOTS := Vector2(45.255, 22.627)
## What he has in his moves, so far as they hold it: only what makes a blow reach further, nothing that burns, freezes or glows.
const PLAIN := {"ranger": [["piercing", "swift"], ["vast"], []], "mage": [["vast"], ["vast"], []]}
## (how near one looks: as they strike, and at a great move)
const NEAR := 1.55
const GREAT := 1.4
## (tiles: he strikes at nobody further off; his arrows take one after another, her waves whole rows)
const LETS_COME := {"ranger": 9.0, "mage": 6.0}
var lot := {}
var zoom := 1.0
var _late: Array = []
var _folk := 0
var _great_ones := 0


## (`--firstfilm=1`: the heroes drawn new, first/film_ranger.gd, by the same means)
func run(main, hero, d: String) -> void:
	if main._arg("firstfilm") == "1" and get_script().resource_path.ends_with("film_ranger_mage.gd"):
		await load("res://scripts/first/film_ranger.gd").new().run(main, hero, d)
		return
	await super(main, hero, d)


func _hero() -> String:
	return M._arg("who") if M._arg("who") != "" else "ranger"


func _still() -> void:
	h.fx.floaters.clear()
	h.fx._text.visible = false
	h.bar_off = true
	h.fx.city3.marks.clear()
	h.life = h.max_life
	h.mana = h.max_mana
	h.lean = leans
	h.look_zoom_want = zoom
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.get("_over") != null and is_instance_valid(m._over):
			m._over.visible = false
	var one = _nearest()
	h.touch_aim = {} if one == null else {0: one.world, 1: _thick()}
	for n in M.get_children():
		if n is CanvasLayer and n.layer < 120 and not (M._veil != null and n == M._veil.get_parent()):
			n.visible = false
	for n in ["_hud", "_mini", "_touch"]:
		var o = M.get(n)
		if o != null and is_instance_valid(o) and "visible" in o:
			o.visible = false
	for q in M.loot._drops:
		if is_instance_valid(q["node"]):
			q["node"].queue_free()
	M.loot._drops.clear()
	M.loot.offer = ""


func _kinds_here() -> Array:
	return FOLK[M._arg("floor")]


func _up(reach := 99.0) -> Array:
	return foes_.filter(func(m): return is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < reach)


## The thick of them: where the most of those within his reach stand near one another.
func _thick() -> Vector2:
	var all := _up(8.0)
	var best: Vector2 = h.world + h.face * 3.0
	var most := 0
	for m in all:
		var k: int = all.filter(func(o): return o.world.distance_to(m.world) < 1.8).size()
		if k > most:
			most = k
			best = m.world
	return best


# --- who comes ---

## From `t` seconds of the film on, one each `gap`: `n` of the small ones and `great` great ones, from `way` on the picture (degrees: 0 the right, 90 below, 180 the left, 270 above),
## `wide` degrees to either side; `pace`: how many times their own speed they come at.
func _comes(t: float, way: float, wide: float, n: int, gap: float, great := 0, pace := 1.1) -> void:
	for i in n:
		_late.append({"t": t + i * gap, "way": way + wide * (fposmod(i * 0.618034, 1.0) * 2.0 - 1.0), "great": false, "pace": pace})
	for i in great:
		_late.append({"t": t + n * gap * (i + 1.0) / (great + 1.0), "way": way + wide * (0.5 if i % 2 == 0 else -0.5), "great": true, "pace": pace})
	_late.sort_custom(func(a, b): return a["t"] < b["t"])


## (just outside the picture, that way; where nothing can stand there, a little further round)
func _outside(way: float, great: bool) -> Vector2:
	var half: Vector2 = M.get_viewport().get_visible_rect().size / 2.0 / h.look_zoom
	for turn in [0.0, 6.0, -6.0, 12.0, -12.0, 20.0, -20.0, 30.0, -30.0]:
		var u := Vector2.from_angle(deg_to_rad(way + turn))
		for s in range(200, 1100, 14):
			var q: Vector2 = u * s
			if absf(q.x) > half.x + (52.0 if great else 34.0) or q.y > half.y + (108.0 if great else 78.0) or q.y < -half.y - 12.0:
				var p: Vector2 = h.world + RIGHT * (q.x / DOTS.x) + DOWN * (q.y / DOTS.y)
				if M._monsters.clear(p.x, p.y, 0.45 if great else 0.3) and _leads(p):
					return p
				if s > 800:
					break
	return Vector2.INF


## (whether one comes to him from there about as straight as it lies: not from behind a wall)
func _leads(p: Vector2) -> bool:
	var i := int(p.y) * int(M.map.w) + int(p.x)
	var f: PackedInt32Array = M._monsters._flow
	return i >= 0 and i < f.size() and f[i] >= 0 and f[i] <= (h.world.distance_to(p) + 1.5) * 13.5


func _pour() -> void:
	var dt: float = M.get_process_delta_time()
	var before := _clock
	_clock += dt
	# (the horde's own clock brings nobody: this does)
	lot["births"] = [{"t": 1e9, "u": 0, "side": 0, "a": 0.0}]
	var H = M._monsters.horde
	var kinds: Array = _kinds_here()
	while not _late.is_empty() and float(_late[0]["t"]) <= _clock:
		var q: Dictionary = _late.pop_front()
		var p := _outside(float(q["way"]), q["great"])
		if p == Vector2.INF:
			print("NOT COME: %.1f from %d" % [_clock, int(q["way"])])
			continue
		var kind: String = kinds[1][_great_ones % kinds[1].size()] if q["great"] else kinds[0][_folk % kinds[0].size()]
		if q["great"]:
			_great_ones += 1
		else:
			_folk += 1
		var m = H.one(kind, p, lot)
		if m == null:
			print("NOT COME: ", kind)
			continue
		m.speed *= float(q["pace"])
		# (one blow each, as on a floor he is dressed for; a great one three)
		m.max_life = maxf(1.0, h.avg_hit(0, 1.0) * (1.9 if q["great"] else 0.5))
		m.life = m.max_life
		foes_.append(m)
	# (nobody between him and the eye: no place is held there, and who is there walks round)
	H.seats = H.seats.filter(func(s): return Vector2.from_angle(float(s["a"])).dot(DOWN) < 0.3 or s["by"] != null)
	for m in _up(3.4):
		var d: Vector2 = m.world - h.world
		var far := d.length()
		if m.state != "windup" and far > 0.05 and d.dot(DOWN) / far > 0.3:
			var to: Vector2 = m.world + (RIGHT * (1.0 if d.dot(RIGHT) >= 0.0 else -1.0) - DOWN * 0.2).normalized() * dt * 3.2
			if M._monsters.clear(to.x, to.y, 0.25):
				m.world = to
	foes_ = foes_.filter(func(m): return is_instance_valid(m))
	if floori(_clock * 2.0) != floori(before * 2.0):
		var off_: Vector2 = h.world - _mid
		var fars: Array = _up().map(func(m): return snappedf(m.world.distance_to(h.world), 0.1))
		fars.sort()
		print("AT %.1f: %.1f right, %.1f down; %d stand, %d fell; used %s; %s" % [_clock, off_.dot(RIGHT), off_.dot(DOWN), fars.size(), int(lot["fell"]), str(h.uses), str(fars.slice(0, 12))])


# --- his hand ---

## On along his way; and where he strikes, at the nearest, one of them for the whole of a blow, and not before it has come well into the picture.
func _hand(_t := 0.0) -> void:
	while not _path.is_empty() and h.world.distance_to(_path[0]) < 0.3:
		_path.pop_front()
	h.auto_dir = Vector2.ZERO
	if not _path.is_empty():
		var d: Vector2 = Iso.to_screen(_path[0].x, _path[0].y) - Iso.to_screen(h.world.x, h.world.y)
		h.auto_dir = d.normalized() * _haste
	if _fires:
		if not is_instance_valid(_aims) or _aims.dead:
			_aims = _nearest()
		if is_instance_valid(_aims) and h.world.distance_to(_aims.world) > 0.1 and (h.world.distance_to(_aims.world) < float(LETS_COME[_hero()]) or not h.kit.attack.is_empty()):
			h.touch_aim = {0: _aims.world, 1: _aims.world}
			if h.kit.attack.is_empty() and h.kit.windup.is_empty():
				h._turn((_aims.world - h.world).normalized())
			h.auto_attack = true


## The hold, pressed a moment, at the thick of them.
func _holds(after: float) -> void:
	_path = []
	h.auto_dir = Vector2.ZERO
	var was: int = h.uses[1]
	await _play(0.5, func(t: float) -> void:
		var at := _thick()
		if t < 0.1:
			h._turn((at - h.world).normalized())
		h.touch_aim = {0: at, 1: at}
		h.auto_whirl = h.uses[1] == was)
	h.auto_whirl = false
	print("HOLD at %.1f, used %d" % [_clock, h.uses[1] - was])
	await _play(after)


## Out of their way, to `r`, `d` tiles right and down of the middle of the ground.
func _rolls_to(r: float, d: float) -> void:
	h.auto_roll = _pt(r, d)
	await _play(0.5)


## The great move: held `secs`, aimed as `way` says (the way of his face, by the second), then let go; `goes`: where he walks to meanwhile.
func _great_move(secs: float, way: Callable, after: float, goes := []) -> void:
	_clear_waits()
	h.aim_hold.start(way.call(0.0), "test")
	_path = goes
	_fires = false
	await _play(secs, func(t: float) -> void:
		if t > 0.35:
			_hand()
		if h.big.held():
			h.aim_hold.aim(way.call(t), -1.0, 7.0)
			# (whoever a great move touches it fells: the small ones at its first touch, a great one after some. Their whole life grows smaller, once: a red bar is over nobody who has not been struck)
			for m in _up(8.5):
				if not m.has_meta("frail"):
					m.set_meta("frail", true)
					m.max_life *= 0.05 if m.max_life < h.avg_hit(0, 1.0) else 0.3
					m.life = minf(m.life, m.max_life))
	h.aim_hold.let_go()
	h.auto_dir = Vector2.ZERO
	print("LET GO at %.1f" % _clock)
	await _play(after)
	h.aim_hold.clear()
	_clear_waits()


## (toward the middle of them, on the floor)
func _to_thick(_t := 0.0) -> Vector2:
	var d: Vector2 = _thick() - h.world
	return d.normalized() if d.length() > 0.2 else h.face


## (a way on the picture, degrees, as a way on the floor)
func _way(deg: float) -> Vector2:
	var u := Vector2.from_angle(deg_to_rad(deg))
	return (RIGHT * (u.x / DOTS.x) + DOWN * (u.y / DOTS.y)).normalized()


## (`--look=1 --ground=6`: the widest open grounds as the picture has them, nothing standing before or behind him, each pictured with nobody there)
func _look() -> void:
	if M._arg("ground") == "":
		await super()
		return
	preload("res://scripts/hud.gd").FILM_CLEAR = true
	var all := []
	for y in range(8, M.map.h - 8):
		for x in range(8, M.map.w - 8):
			_mid = Vector2(x + 0.5, y + 0.5)
			if not M.map.open_at(x, y):
				continue
			var s := 0.0
			for d in range(-6, 8):
				for r in range(-10, 11):
					var p := _pt(float(r), float(d))
					s += 1.0 if M.map.open_at(floori(p.x), floori(p.y)) else -2.0
			for pr in M.map.props:
				var o := Vector2(float(pr["x"]), float(pr["y"])) - _mid
				var r := absf(o.dot(RIGHT))
				var d := o.dot(DOWN)
				if r < 10.0 and d > -5.0 and d < 9.0:
					s -= 9.0 if r < 7.0 else 4.0
			all.append([s, _mid])
	all.sort_custom(func(p, q): return p[0] > q[0])
	var took: Array = []
	for q in all:
		if took.size() >= int(M._arg("ground")):
			break
		if took.any(func(t): return t.distance_to(q[1]) < 7.0):
			continue
		took.append(q[1])
		_free_all()
		h.world = q[1]
		h._place()
		h._turn(RIGHT)
		zoom = 1.35
		h.look_zoom = 1.35
		await M._wait(1.2)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/ground_%s_%02d.png" % [dir, M._arg("floor"), took.size()])
		print("GROUND %02d %.0f at %s" % [took.size(), q[0], q[1]])
	M.get_tree().process_frame.disconnect(_still)


## (whoever still stands, till nobody does)
func _the_last(secs: float, to: Vector2) -> void:
	await _runs(1.0, [to], true)
	var upto := _clock + secs
	while not _up().is_empty() and _clock < upto:
		await _runs(0.3, [to], true)
	await _play(0.5)


func _says_(tell: Callable, what_: String) -> void:
	tell.call("%s (%d stand, %d fell)" % [what_, _up().size(), int(lot["fell"])])


func _fight(tell: Callable) -> void:
	preload("res://scripts/hud.gd").FILM_CLEAR = true
	_mid = h.world
	leans = Vector2.ZERO
	var H = M._monsters.horde
	lot = H.crowds[-1]
	for o in H.crowds:
		o["state"] = "done"
	# (a crowd of the floor's own may have begun on him while he was made ready)
	for m in M._monsters.list.duplicate():
		M._monsters.take_off(m)
	foes_ = []
	lot["alive"] = 0
	lot["fell"] = 0
	h.loadout.set_level(20, true)
	for i in 3:
		for w in PLAIN[_hero()][i]:
			print("WORD %d %s: %s" % [i, w, h.loadout.put(i, "front", w)])
	h.arm()
	lot["at"] = _mid
	lot["most"] = 80
	lot["size"] = 400
	lot["shape"] = "waves"
	# (each kind's pictures in hand before)
	for row in _kinds_here():
		for k in row:
			H._figure(k)
			H._cut_ahead(k)
	if h.props != null:
		h.props.set_process(false)
	h.props = null
	h.world = _pt(-6.0, 0.6)
	h._place()
	h._turn(RIGHT)
	zoom = 2.0
	h.look_zoom = 2.0
	await M._wait(1.5)
	lot["state"] = "wait"
	H._begin(lot, h)
	lot["cap"] = 80
	_clock = 0.0
	M.get_tree().process_frame.connect(_pour)
	if _hero() == "ranger":
		await _the_ranger(tell)
	else:
		await _the_mage(tell)
	tell.call("end")
	print("SOUNDS ", JSON.stringify(h.sfx.told))
	h.sfx.told = null
	M.get_tree().process_frame.disconnect(_pour)
	M.get_tree().process_frame.disconnect(_still)


## THE RANGER: arrows on the move, the Volley, the roll, the Power Draw through a file of them; arrows and the Volley to the other side, and the Barrage.
func _the_ranger(tell: Callable) -> void:
	_comes(0.3, 4.0, 14.0, 9, 0.17)
	_comes(2.0, -16.0, 10.0, 6, 0.1)
	_comes(3.3, -8.0, 12.0, 14, 0.05)
	_comes(7.8, 5.0, 4.0, 18, 0.06, 1, 1.25)
	_comes(10.7, 180.0, 14.0, 12, 0.12)
	_comes(13.5, 170.0, 12.0, 15, 0.05)
	_comes(16.4, 182.0, 18.0, 24, 0.06, 1, 1.25)
	_says_(tell, "begin: he comes in")
	_haste = 0.55
	await _runs(1.1, [_pt(0.0, 0.4)])
	zoom = NEAR
	_haste = 1.0
	await _runs(0.4, [_pt(0.0, 0.4)])
	_says_(tell, "arrows on the move")
	for q in [[-1.4, -0.8], [-2.6, 0.2], [-2.0, 1.2]]:
		await _runs(1.0, [_pt(q[0], q[1])], true)
	_says_(tell, "the Volley")
	await _holds(0.45)
	_says_(tell, "the roll")
	await _rolls_to(-5.0, 1.0)
	_says_(tell, "arrows")
	await _runs(1.4, [_pt(-5.4, -0.6)], true)
	_says_(tell, "Longshot")
	zoom = GREAT
	await _great_move(2.6, _to_thick, 1.0)
	_says_(tell, "arrows at the rest")
	zoom = NEAR
	await _runs(1.8, [_pt(-2.6, 0.6), _pt(0.0, 0.8)], true)
	_says_(tell, "to the other side")
	await _runs(2.0, [_pt(1.8, 0.4), _pt(2.8, -0.6)], true)
	_says_(tell, "the Volley")
	await _holds(0.45)
	_says_(tell, "the roll")
	await _rolls_to(5.6, 0.6)
	await _runs(1.0, [_pt(5.8, -0.4)], true)
	# (his other great move, of his tree)
	h.talents = ["bigbarrage"]
	h.talents_changed()
	h.arm()
	_says_(tell, "the Barrage")
	zoom = GREAT
	await _great_move(2.8, func(t: float) -> Vector2: return _way(180.0 + 14.0 * sin(t * 2.6)), 0.7)
	_says_(tell, "the last of them")
	zoom = 1.7
	await _the_last(4.0, _pt(4.0, 0.4))
	_says_(tell, "quiet")
	zoom = 2.0
	h._turn(DOWN)
	await _play(2.6)


## THE MAGE: her three waves, the orb, the roll, the Beam across a curve of them; waves and the orb to the other side, and the Beam again as she walks.
func _the_mage(tell: Callable) -> void:
	_comes(0.2, 4.0, 16.0, 10, 0.13)
	_comes(1.8, -16.0, 10.0, 8, 0.1)
	_comes(3.2, -6.0, 12.0, 16, 0.05)
	_comes(6.0, 4.0, 22.0, 22, 0.05, 1, 1.3)
	_comes(9.4, 0.0, 16.0, 10, 0.08, 0, 1.25)
	_comes(11.0, 206.0, 10.0, 12, 0.1)
	_comes(13.1, 172.0, 12.0, 16, 0.05)
	_comes(15.7, 182.0, 22.0, 24, 0.05, 1, 1.3)
	_says_(tell, "begin: she comes in")
	_haste = 0.55
	await _runs(1.1, [_pt(0.0, 0.4)])
	zoom = NEAR
	_haste = 1.0
	await _runs(0.6, [_pt(0.0, 0.4)])
	_says_(tell, "her waves")
	for q in [[-1.4, -0.8], [-2.4, 0.2], [-1.8, 1.2]]:
		await _runs(1.0, [_pt(q[0], q[1])], true)
	_says_(tell, "the orb")
	await _holds(0.6)
	_says_(tell, "the roll")
	await _rolls_to(-4.6, 1.0)
	_says_(tell, "waves")
	await _runs(1.4, [_pt(-5.0, -0.6)], true)
	_says_(tell, "the Beam")
	zoom = GREAT
	await _great_move(2.7, func(t: float) -> Vector2: return _way(4.0 + 24.0 * sin(t * 2.4)), 0.7)
	_says_(tell, "waves at the rest")
	zoom = NEAR
	await _runs(1.8, [_pt(-2.4, 0.6), _pt(0.0, 0.8)], true)
	_says_(tell, "to the other side")
	await _runs(2.0, [_pt(1.8, 0.4), _pt(2.6, -0.4)], true)
	_says_(tell, "the orb")
	await _holds(0.6)
	_says_(tell, "the roll")
	await _rolls_to(5.4, 0.6)
	await _runs(0.9, [_pt(5.6, -0.4)], true)
	_says_(tell, "the Beam, walking")
	zoom = GREAT
	await _great_move(3.2, func(t: float) -> Vector2: return _way(180.0 - 22.0 * sin(t * 2.1)), 0.7, [_pt(4.6, 0.6), _pt(3.6, -0.6)])
	_says_(tell, "the last of them")
	zoom = 1.7
	await _the_last(4.0, _pt(3.0, 0.4))
	_says_(tell, "quiet")
	zoom = 2.0
	h._turn(DOWN)
	await _play(2.6)
