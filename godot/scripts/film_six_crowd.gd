## THE SIX IN THE CROWD, FILMED (`--only=heroes6 --part=crowdfilm --who=<id> --floors=6 --seeds=1 --hordes=1 --placesanew=all`, with --write-movie; tools/six_crowd_film.sh):
## a real crowd of the floor (horde.gd), the level select's hero for it, nobody helped: what strikes him strikes him, and the bar over his head says so. The picture is bare.
##   the Assassin: played for the eye (`_assassin`): stabs till the count is full, the chain, the roll, nine knives, the second chain, quiet.
##   anybody else, or `--plain=1`: ten seconds of the check's own hand.
## `--size=50` how many in all, `--most=50` how many at once, `--shape=ring`, `--spot=x,y`, `--spots=<n>` pictures of places to choose from. FILM <second> <what> on the log.
extends "res://scripts/check_six_crowd.gd"

const SfxLog := preload("res://scripts/sfx_log.gd")
const US := Vector2(0.7071, 0.7071)
var zoom := 1.0
var lean_ := Vector2.ZERO
var _lean := Vector2.ZERO
var f0 := 0
var ears
var _black: ColorRect
var _t_end := 1e9


func _told(s: String) -> void:
	var up: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.state != "rise").size()
	print("FILM %.2f %s (life %d%%, %d stand, %d fell; at %.0f, %.0f)" % [_sec(), s, roundi(100.0 * h.life / h.max_life), up, int(crowd["fell"]), h.world.x, h.world.y])


func _sec() -> float:
	return (Engine.get_process_frames() - f0) / 30.0


func _bare() -> void:
	h.fx.floaters.clear()
	h.fx._text.visible = false
	for n in M.get_children():
		if n is CanvasLayer and n.layer < 120 and not (M._veil != null and n == M._veil.get_parent()):
			n.visible = false
	for n in ["_hud", "_mini", "_touch"]:
		var o = M.get(n)
		if o != null and is_instance_valid(o) and "visible" in o:
			o.visible = false
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.get("_over") != null and is_instance_valid(m._over):
			m._over.visible = false
	# (no word over anybody either: "Lashed")
	for q in M._monsters.stands.get_children():
		if q is Node2D and "text" in q and "color" in q:
			q.visible = false
	for q in M.loot._drops:
		if is_instance_valid(q["node"]):
			q["node"].queue_free()
	M.loot._drops.clear()
	M.loot.offer = ""
	if h.roll != null:
		h.roll.rings = []
	_lean = _lean.lerp(lean_, 1.0 - exp(-minf(0.05, M.get_process_delta_time()) * 3.0))
	h.look_zoom_want = zoom
	h.lean = _lean


func _packs(c: String, f: int, sd: int, _name: String) -> void:
	var mgr = M._monsters
	var H = mgr.horde
	if M.sight != null:
		M.sight.see_all()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	M._kit_look()
	for m in mgr.list.duplicate():
		mgr.take_off(m)
	if M._arg("spots") != "":
		await _look_round(int(M._arg("spots")))
		return
	if M._arg("guests") != "":
		# (`--guests=floor2v3`: the kinds another floor's file knows, too)
		var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/%s/monsters.json" % M._arg("guests")))
		mgr._defs.merge(g["defs"])
		mgr.file_plain = null
	if M._arg("sun") != "":
		# (`--sun=1`: no cloud goes over the place)
		M.look.anew.cloudy = 1.01
		M.look.anew.gloom_every = 0.0
	if M._arg("at") != "":
		await _stand_there(H)
		return
	crowd = H.crowds[-1]
	for o in H.crowds:
		o["state"] = "done"
	var at: Vector2 = crowd["at"]
	if M._arg("spot") != "":
		at = Vector2(float(M._arg("spot").get_slice(",", 0)), float(M._arg("spot").get_slice(",", 1)))
	crowd["at"] = at
	crowd["most"] = int(M._arg("most")) if M._arg("most") != "" else 50
	crowd["size"] = int(M._arg("size")) if M._arg("size") != "" else 50
	crowd["shape"] = str(M._arg("shape")) if M._arg("shape") != "" else str(crowd["shape"])
	H._figure(crowd["kind"])
	H._cut_ahead(crowd["kind"])
	# (nothing of the floor's own breaks open in the picture)
	if h.props != null:
		h.props.set_process(false)
	h.props = null
	h.world = at
	h._place()
	h._turn(US)
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	_black = ColorRect.new()
	_black.color = Color.BLACK
	_black.size = Vector2(4000, 4000)
	layer.add_child(_black)
	h.look_zoom = 2.3
	zoom = 2.3
	M.get_tree().process_frame.connect(_bare)
	await M._wait(3.0)
	h.unhurt = false
	h.practice = false
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.mana = h.max_mana
	M.loot.potions = M.loot.POTIONS
	seed(9000 + 100 * f + sd)
	H.dice.seed = 77 * f + sd
	print("SOUNDS FROM %d" % Engine.get_process_frames())
	ears = SfxLog.put_on(M, func() -> int: return Engine.get_process_frames())
	await M._wait(0.3)
	f0 = Engine.get_process_frames()
	print("FILM FROM %d" % f0)
	_black.visible = false
	_told("stands")
	if c == "assassin" and M._arg("fields") != "":
		await _fields(H)
	elif c == "assassin" and M._arg("plain") == "":
		await _assassin(H)
	else:
		await _plainly(H, f)
	if not _cut:
		_told("ends")
		print("FILM TO %d" % Engine.get_process_frames())
	print("FILM CHAINS %s" % str(h.kit.told_chains() if h.kit != null and h.kit.has_method("told_chains") else []))
	_black.visible = true
	ears.write(dir + "/heard.json")
	M.get_tree().process_frame.disconnect(_bare)


func _look_round(n: int) -> void:
	var all: Array = []
	for y in range(5, M.map.h - 5, 2):
		for x in range(5, M.map.w - 5, 2):
			var p := Vector2(x + 0.5, y + 0.5)
			if M.map.open_at(x, y):
				all.append([M._monsters.horde._open(p), p])
	all.sort_custom(func(p, q): return p[0] > q[0])
	var took: Array = []
	M.get_tree().process_frame.connect(_bare)
	for q in all:
		if took.size() >= n:
			break
		if took.any(func(t): return t.distance_to(q[1]) < 8.0):
			continue
		took.append(q[1])
		h.world = q[1]
		h._place()
		h._turn(US)
		await M._wait(0.8)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/spot_%02d_%d_%d.jpg" % [dir, took.size(), q[1].x, q[1].y], 0.9)
	M.get_tree().process_frame.disconnect(_bare)


## (`--at=43,97;59,85`: a picture of each place, with some of everybody about him)
func _stand_there(H) -> void:
	crowd = H.crowds[-1]
	M.get_tree().process_frame.connect(_bare)
	h.unhurt = true
	zoom = float(M._arg("zoom")) if M._arg("zoom") != "" else 1.0
	h.look_zoom = zoom
	for q in M._arg("at").split(";"):
		h.world = Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1)))
		h._place()
		h._turn(US)
		var all: Array = []
		for i in 34:
			var at: Vector2 = h.world + Vector2.from_angle(PI + PI / 4.0 + (float(i % 9) - 4.0) * 0.42) * (2.0 + 1.1 * int(i / 9.0))
			if M._monsters.clear(at.x, at.y, 0.3):
				var k: String = ["fieldhand", "skeleton", "fieldhand", "skeleton", "archer", "fieldhand", "carter" if i in [15, 33] else "skeleton"][i % 7]
				all.append(H.one(k, at, crowd) if k != "carter" and k != "archer" else M._monsters.call_up(k, at, -1, h.world - at))
				if i == 6:
					all.append(M._monsters.call_up("carter", at + Vector2(0.5, -1.0), -1, h.world - at))
		for m in all:
			if m != null:
				m.speed = 0.0
				m._cd = 1e9
		await M._wait(1.3)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/at_%s.jpg" % [dir, q.replace(",", "_")], 0.92)
		for m in all:
			if m != null and is_instance_valid(m):
				print("AT ", m.kind, " life ", m.life, " mark ", h.avg_hit(1, 1.0), " stab ", h.avg_hit(0, 1.0), " rabble ", m.rabble) if m.kind in ["carter", "archer"] else null
				M._monsters.list.erase(m)
				m.queue_free()
	M.get_tree().process_frame.disconnect(_bare)


# --- anybody, plainly ---

func _plainly(H, f: int) -> void:
	zoom = 1.0
	crowd["state"] = "wait"
	H._begin(crowd, h)
	_t_end = _sec() + 10.0
	await _play(f, 1.0)


func _done() -> bool:
	# (the hand lets him stand for some seconds once it is done: the film is cut before that)
	if _sec() >= _t_end and not _cut:
		_cut = true
		_told("ends")
		print("FILM TO %d" % Engine.get_process_frames())
	return _cut or super()


var _cut := false


# --- the Assassin on the bleaching fields (`--fields=1`) ---

const RIGHT := Vector2(0.7071, -0.7071)
const UP := Vector2(-0.7071, -0.7071)
## (the kinds of the crowd, in turn: that floor's own folk, and the dead with their caps and their bows)
const MIXED := ["skeleton", "archer", "fieldhand", "skeleton", "archer", "skeleton", "fieldhand"]
var _late: Array = []
var _bigs: Array = []
var _clock := 0.0
var _kth := 0


## So many of them out of `side` ("corn", or a way), the first `t` seconds from now, one each `gap`.
func _come(side, many: int, t: float, gap: float) -> void:
	for i in many:
		_late.append({"t": _clock + t + i * gap, "side": side})


## Every frame: those whose time it is are born; nobody takes a place between him and the eye; the surges of the horde's own clock wait.
func _pour(H) -> void:
	_clock += 1.0 / 30.0
	crowd["births"] = [{"t": 1e9, "u": 0, "side": 0, "a": 0.0}]
	for q in _late.duplicate():
		if float(q["t"]) > _clock:
			continue
		_late.erase(q)
		var kind: String = MIXED[_kth % MIXED.size()]
		_kth += 1
		var m = null
		if q["side"] is String:
			for k in 12:
				var s: Dictionary = H._spot("corn", h.world, UP.angle() + H.dice.randf_range(-0.9, 0.9), 3.6, 13.0)
				if not s.is_empty():
					m = H.one(kind, s["from"], crowd, s)
					H._breaks(s)
					break
		else:
			for k in 12:
				var p: Vector2 = h.world + (q["side"] as Vector2).rotated(H.dice.randf_range(-0.5, 0.5)) * H.dice.randf_range(6.6, 8.2)
				if M._monsters.clear(p.x, p.y, 0.3) and M._monsters.sees(h.world, p):
					m = H.one(kind, p, crowd)
					break
		if m == null:
			print("FILM one had nowhere to come from")
		else:
			m.speed *= 1.15
	# (before him, on the eye's side, nobody has a place at all: they stand beside him and beyond him; and who is there as he comes out of a chain walks round)
	H.seats = H.seats.filter(func(s): return Vector2.from_angle(float(s["a"])).dot(-UP) < 0.2 or s["by"] != null)
	if h.kit.move.is_empty():
		for m in M._monsters.list:
			if not is_instance_valid(m) or m.dead or m.state in ["rise", "windup"] or h.kit.is_cut(m) or m.h2 != null and m.h2.act != null:
				continue
			var d: Vector2 = m.world - h.world
			var far := d.length()
			if far > 0.05 and far < 4.2 and d.dot(-UP) / far > 0.2:
				var side_ := (1.0 if d.dot(RIGHT) >= 0.0 else -1.0)
				var to: Vector2 = m.world + (RIGHT * side_ + UP * 0.25).normalized() * (3.6 / 30.0)
				if M._monsters.clear(to.x, to.y, 0.25):
					m.world = to


func _big_one(at: Vector2):
	var m = M._monsters.call_up("carter", at, -1, h.world - at)
	if m != null:
		_bigs.append(m)
	return m


func _bigs_up() -> Array:
	return _bigs.filter(func(m): return is_instance_valid(m) and not m.dead and not h.kit.is_cut(m))


## THE WORK: stabs, at the big one who has least left while there are two of them, else at the nearest; till the marks on somebody are enough for all the light ones about him and for the
## big one after them, or the time is up.
func _work(secs: float) -> void:
	var t := 0.0
	while t < secs:
		var up := _bigs_up()
		var light: Array = _awake_near(5.0).filter(func(m): return m.rabble)
		up.sort_custom(func(a, b): return a.life < b.life)
		var for_big: int = h.kit._needs(up[0], 8) if not up.is_empty() else 0
		# (and whoever carries them is one of the light ones: it begins there)
		if up.size() <= 1 and light.size() + for_big <= 8 and _most_marks() >= light.size() + for_big and (up.is_empty() or h.kit.marks_on(up[0]) < _most_marks()):
			break
		light.sort_custom(func(a, b): return a.world.distance_to(h.world) - 0.5 * h.kit.marks_on(a) < b.world.distance_to(h.world) - 0.5 * h.kit.marks_on(b))
		var m = null
		if up.size() > 1 or not up.is_empty() and (light.size() <= 3 or for_big > 5):
			m = up[0]
		elif not light.is_empty():
			m = light[0]
		if m == null:
			break
		var to: Vector2 = m.world - h.world
		h.touch_aim = {0: m.world, 1: m.world}
		h.auto_attack = to.length() < 1.7 + m.r
		h.auto_dir = Vector2.ZERO if h.auto_attack else Iso.to_screen(to.x, to.y).normalized()
		if h.auto_attack and h.kit.attack.is_empty() and h.kit.windup.is_empty():
			h._turn(to.normalized())
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false


## Up to the big one, and as its lash comes round he is gone from under it.
func _under_the_blow(secs: float) -> void:
	var t := 0.0
	var m = null
	while t < secs:
		var up := _bigs_up()
		if up.is_empty():
			return
		up.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
		m = up[0]
		var to: Vector2 = m.world - h.world
		h.auto_dir = Iso.to_screen(to.x, to.y).normalized() * 0.8 if to.length() > 2.2 else Vector2.ZERO
		if to.length() <= 2.2:
			h._turn(to.normalized())
		if m.h2 != null and m.h2.act != null and float(m.h2.act["t"]) > 0.62:
			_told("its blow comes")
			break
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO
	var from: Vector2 = (h.world - m.world).normalized()
	h.auto_roll = h.world + from.rotated(1.1 if from.rotated(1.1).dot(RIGHT) > from.rotated(-1.1).dot(RIGHT) else -1.1) * 3.0
	await _wait(0.45)


## Stabs at one after another of those he has rolled through, the one with the most marks first.
func _at_the_marked(full: int, secs: float) -> void:
	var t := 0.0
	while t < secs and _most_marks() < full:
		var best = null
		var v := -INF
		for id in h.kit.marks:
			var m = h.kit.marks[id]["m"]
			if is_instance_valid(m) and not m.dead and float(h.kit.marks_on(m)) - 0.8 * m.world.distance_to(h.world) > v:
				v = float(h.kit.marks_on(m)) - 0.8 * m.world.distance_to(h.world)
				best = m
		if best == null:
			best = _near()
		h.auto_dir = Vector2.ZERO
		h.auto_attack = false
		if best != null:
			var to: Vector2 = best.world - h.world
			h.touch_aim = {0: best.world, 1: best.world}
			if to.length() > 1.7:
				h.auto_dir = Iso.to_screen(to.x, to.y).normalized()
			else:
				h.auto_attack = true
				if h.kit.attack.is_empty() and h.kit.windup.is_empty():
					h._turn(to.normalized())
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false


func _standing() -> int:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()


## The way to the big ones, where there are any.
func _at_the_bigs() -> Vector2:
	var sum := Vector2.ZERO
	for m in _bigs_up():
		sum += (m.world - h.world).normalized()
	if sum.length() < 0.1:
		return _thick()
	# (past them, on the side where more of the others stand: `--off=`, degrees)
	var off := deg_to_rad(float(M._arg("off")) if M._arg("off") != "" else 16.0)
	return sum.normalized().rotated(off if sum.cross(_thick()) > 0.0 else -off)


## The way on which he rolls through most of them.
func _through() -> Vector2:
	var best := UP
	var most := -1.0
	for i in 32:
		var u := Vector2.from_angle(i * TAU / 32.0)
		var k := 0.15 * u.dot(UP)
		for m in _awake_near(4.2):
			var d: Vector2 = m.world - h.world
			k += 1.0 if d.dot(u) > 0.4 and d.dot(u) < 3.2 and absf(d.cross(u)) < 0.9 else 0.0
		if k > most:
			most = k
			best = u
	return best


func _fields(H) -> void:
	h.talents = ["asthrough", "aslong", "asshadow", "asbehind", "asfirst"]
	h.talents_changed()
	h.kit._habit = {"t": h.kit._anim_t, "wait": 99.0, "n": ""}
	crowd["state"] = "wait"
	# (`--take=`: another throw of the dice)
	H.dice.seed += int(M._arg("take")) if M._arg("take") != "" else 0
	H._begin(crowd, h)
	M.get_tree().process_frame.connect(_pour.bind(H))
	_stalks_up()
	zoom = 2.1
	h.look_zoom = 2.1
	# ONE SECOND OF DREAD: out of the corn, and from both sides
	_come("corn", 8, 0.2, 0.08)
	_come(RIGHT, 9, 0.0, 0.07)
	_come(-RIGHT, 8, 0.15, 0.08)
	# (the big ones are seen from the first, behind all the others: they trudge)
	_big_one(h.world + (UP + RIGHT * 0.5).normalized() * 7.2)
	# (the second comes from further off, and by himself: `--second=`, tiles)
	var second := float(M._arg("second")) if M._arg("second") != "" else 15.0
	for k in 20:
		var at: Vector2 = h.world + RIGHT.rotated((-1.0 if k % 2 == 0 else 1.0) * 0.06 * k - 0.15) * second
		if M._monsters.clear(at.x, at.y, 0.6):
			_big_one(at)
			break
	await _wait(0.45)
	zoom = 1.35
	_told("they come")
	var t := 0.0
	while t < 2.0 and _awake_near(3.0).size() < 5:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	# INTO THEM: he rolls through the first of them (a mark on each: Straight Through), and three stabs
	_told("rolls into them")
	zoom = 1.9
	h.auto_roll = h.world + _through() * 3.0
	await _wait(0.36)
	_told("stabs, %d marks, on %d" % [_most_marks(), h.kit.marks.size()])
	h.kit.stabs = 0
	await _at_the_marked(h.kit.most(), 3.0)
	_told("chain, %d marks, %d stabs" % [_most_marks(), h.kit.stabs])
	zoom = 2.2
	# (it ends toward the eye)
	await _chain_now(-UP + RIGHT * 0.4)
	_told("out")
	_come("corn", int(M._arg("more")) if M._arg("more") != "" else 4, 0.3, 0.12)
	await _wait(1.15)
	_told("under the big one's blow")
	zoom = 1.75
	await _under_the_blow(2.4)
	_told("juggling")
	zoom = 1.6
	h.aim_hold.start(_at_the_bigs(), "test", 5.0)
	await _wait(2.45, func(_t: float) -> void:
		if h.big.held():
			h.aim_hold.aim(_at_the_bigs(), -1.0, 5.0))
	h.aim_hold.let_go()
	_told("nine knives")
	await _wait(1.0)
	_told("the work, %d marks, %s" % [_most_marks(), _bigs_up().map(func(m): return [roundi(m.life), h.kit.marks_on(m)])])
	zoom = 1.9
	await _work(4.0)
	var up := _bigs_up()
	_told("chain, %d marks, %d light ones, %s" % [_most_marks(), _awake_near(5.0).filter(func(m): return m.rabble).size(), up.map(func(m): return [roundi(m.life), h.kit._needs(m, 8), snappedf(m.world.distance_to(h.world), 0.1)])])
	zoom = 2.2
	await _chain_now((up[0].world - h.world).normalized() if not up.is_empty() else Vector2.ZERO)
	print("FILM THE SECOND went through ", h.kit.cut_ones.map(func(q): return q["m"].kind if is_instance_valid(q["m"]) else "?"))
	_told("out, %d big ones up" % _bigs_up().size())
	await _wait(1.3)
	if _standing() > 0:
		await _rest(4.0)
	_told("quiet")
	h._turn(US)
	zoom = 2.1
	await _wait(0.9)
	_stalk_falls()
	await _wait(2.1)


## THE CORN THEY LEFT STANDING: a few single stalks in the stubble; one of them falls over when all is quiet.
var _stalks: Array = []
## (tiles from where he begins)
const STALKS := [[-3.8, -3.4], [1.6, -5.0], [5.2, 1.2], [-2.5, -9.0], [2.8, -11.0], [6.6, -7.2], [3.6, 4.4], [9.5, -3.0], [-1.5, -13.0], [-2.8, 2.8], [10.0, -9.0], [-6.5, -6.5]]


## One stalk of the field's own corn, dot by dot, in the corn's own tones, with its long shadow; `lies`: how far over it is, 0 to 1.
class Stalk extends Node2D:
	const TONES := [Color8(82, 56, 72), Color8(114, 78, 70), Color8(152, 106, 64), Color8(190, 138, 62), Color8(224, 172, 74), Color8(246, 206, 104), Color8(255, 234, 158)]
	var tall := 40.0
	var bend := 0.1
	var lies := 0.0
	var falling := -1.0
	var dots: Array = []

	func grow(k: int) -> void:
		tall = 40.0 + (k * 7) % 13
		bend = [0.12, -0.1, 0.2, -0.17, 0.06, -0.22][k % 6]
		dots = []
		# (its long leaves, that rise and hang over; its stem, two dots and at its foot three; its ear)
		for l in 5:
			var at := tall * (0.16 + 0.14 * l)
			var way := 1.0 if (l + k) % 2 == 0 else -1.0
			var long := 15 - l + (k + l) % 3
			for q in long:
				var u := q / float(long - 1)
				var x := bend * tall * pow(at / tall, 2.0) + way * (0.5 + q * 0.8)
				var y := at + 13.0 * u - 19.0 * u * u
				dots.append([x, y, 4 if u < 0.35 else 3 if u < 0.8 else 2])
				if u < 0.75:
					dots.append([x, y - 1.0, 2 if u < 0.4 else 1])
				if u > 0.12 and u < 0.45:
					dots.append([x, y + 1.0, 5])
		for i in int(tall):
			var x := bend * tall * pow(i / tall, 2.0)
			dots.append([x, float(i), 1])
			dots.append([x + 1.0, float(i), 4 if i % 8 != 0 else 2])
			if i < 7:
				dots.append([x - 1.0, float(i), 0])
		for i in 15:
			var wide := [1, 2, 2, 3, 3, 3, 3, 2, 2, 2, 1, 1, 1, 0, 0][i] as int
			for x in range(-wide, wide + 1):
				dots.append([bend * tall + x + bend * i, tall + i, 6 if x == -wide + 1 and i % 2 == 0 else 5 if x < 0 else 4 if (x + i) % 2 == 0 else 3])

	func _draw() -> void:
		var a := lies * PI * 0.5
		var c := cos(a)
		var n := sin(a)
		for d in dots:
			# (its shadow: the stem, the ear, and of each leaf what is near the stem)
			if absf(d[0] - bend * tall * pow(minf(1.0, d[1] / tall), 2.0)) > 4.5:
				continue
			var x: float = d[0] * c + d[1] * n
			var y: float = d[1] * c - d[0] * n
			draw_rect(Rect2(roundf(x + 0.39 * maxf(0.0, y)), roundf(0.67 * maxf(0.0, y)), 1, 1), Color8(60, 52, 94))
		for d in dots:
			var x: float = d[0] * c + d[1] * n
			var y: float = d[1] * c - d[0] * n
			draw_rect(Rect2(roundf(x), roundf(-y) - 1.0, 1, 1), TONES[d[2]])

	func _process(dt: float) -> void:
		if falling < 0.0:
			return
		falling += dt
		# (it trembles, gives, goes over, and settles)
		var was := lies
		lies = 0.03 * sin(falling * 22.0) if falling < 0.3 else minf(1.0, pow((falling - 0.3) / 0.62, 2.6)) if falling < 0.92 else 1.0 - 0.05 * sin(minf(1.0, (falling - 0.92) / 0.16) * PI)
		if was != lies:
			queue_redraw()


func _stalks_up() -> void:
	var from: Vector2 = h.world
	for i in STALKS.size() * 3:
		var at_: Array = STALKS[i / 3]
		var w: Vector2 = from + Vector2(at_[0], at_[1]) + [Vector2.ZERO, Vector2(0.42, 0.1), Vector2(0.12, 0.5)][i % 3]
		if i % 3 == 2 and i % 2 == 0 or not M._monsters.clear(w.x, w.y, 0.3) or M.map.props.any(func(p): return Vector2(float(p["x"]), float(p["y"])).distance_to(w) < 1.2):
			continue
		var q := Stalk.new()
		q.grow(i)
		q.position = Iso.to_screen(w.x, w.y)
		q.set_meta("w", w)
		M._monsters.stands.add_child(q)
		_stalks.append(q)


func _stalk_falls() -> void:
	var best = null
	var least := INF
	for q in _stalks:
		var d: Vector2 = (q.get_meta("w") as Vector2) - h.world
		# (not one that stands before him or right behind him)
		var v := absf(d.length() - 2.4) + (3.0 if absf(d.dot(RIGHT)) < 1.1 else 0.0) + (1.0 if d.dot(-UP) > 1.4 else 0.0)
		if M._arg("stalk") != "":
			# (`--stalk=x,y`: the one nearest to there)
			v = (q.get_meta("w") as Vector2).distance_to(Vector2(float(M._arg("stalk").get_slice(",", 0)), float(M._arg("stalk").get_slice(",", 1))))
		if v < least:
			least = v
			best = q
	if best != null:
		print("FILM the stalk at ", best.get_meta("w"), ", he at ", h.world)
		best.falling = 0.0
		M.sfx.play("break_wood", -14.0)


# --- the Assassin, for the eye ---

func _awake_near(r: float) -> Array:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.state != "rise" and m.state != "sleep" and m.world.distance_to(h.world) < r and not h.kit.is_cut(m))


func _near():
	var best = null
	for m in _awake_near(12.0):
		if best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world):
			best = m
	return best


func _most_marks() -> int:
	var k := 0
	for id in h.kit.marks:
		k = maxi(k, int(h.kit.marks[id]["n"]))
	return k


## The way the crowd is thickest, from him.
func _thick() -> Vector2:
	var sum := Vector2.ZERO
	for m in _awake_near(7.0):
		sum += (m.world - h.world).normalized()
	return sum.normalized() if sum.length() > 0.1 else h.face


func _wait(secs: float, each := Callable()) -> void:
	var t := 0.0
	while t < secs:
		if each.is_valid():
			each.call(t)
		await M.get_tree().process_frame
		t += 1.0 / 30.0


## Stabs at the nearest, a step toward it where it is out of reach, till somebody has `full` marks or the time is up.
func _stabs(full: int, secs: float) -> void:
	var t := 0.0
	while t < secs and _most_marks() < full:
		var m = _near()
		h.auto_dir = Vector2.ZERO
		h.auto_attack = false
		if m != null:
			var to: Vector2 = m.world - h.world
			h.touch_aim = {0: m.world, 1: m.world}
			if to.length() > 3.4:
				# (still, then sudden: he lets them come)
				h._turn(to.normalized())
			elif to.length() > 1.9:
				h.auto_dir = Iso.to_screen(to.x, to.y).normalized() * 0.8
			else:
				h.auto_attack = true
				if h.kit.attack.is_empty() and h.kit.windup.is_empty():
					h._turn(to.normalized())
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false


func _chain_now(way := Vector2.ZERO) -> void:
	way = way.normalized() if way != Vector2.ZERO else _thick()
	h.touch_aim = {0: h.world + way * 3.0, 1: h.world + way * 3.0}
	h.auto_whirl = true
	await M.get_tree().process_frame
	h.auto_whirl = false
	h.touch_aim = {}
	var t := 0.0
	while t < 0.3 and h.kit.move.is_empty():
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	while not h.kit.move.is_empty():
		await M.get_tree().process_frame


## Whoever is left, till nobody is or the time is up; the last few with one more chain, as soon as there are marks enough for them.
func _rest(secs: float) -> void:
	var t := 0.0
	while t < secs and _near() != null:
		var left: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()
		if left <= 5 and _most_marks() >= left and _awake_near(4.5).size() == left:
			await _chain_now()
			return
		var m = _near()
		if m.world.distance_to(h.world) > 3.4:
			var to: Vector2 = m.world - h.world
			h.auto_attack = false
			h.auto_dir = Iso.to_screen(to.x, to.y).normalized()
			await M.get_tree().process_frame
			t += 1.0 / 30.0
			continue
		await _stabs(99, 0.2)
		t += 0.2
	h.auto_dir = Vector2.ZERO


func _assassin(H) -> void:
	h.kit._habit = {"t": h.kit._anim_t, "wait": 99.0, "n": ""}
	crowd["state"] = "wait"
	H._begin(crowd, h)
	# (they come thicker than on the floor's own clock, so that all of them are seen in a quarter of a minute)
	for b in crowd["births"]:
		b["t"] = float(b["t"]) * float(M._arg("thick") if M._arg("thick") != "" else "0.55")
	await _wait(1.1)
	zoom = 1.5
	_told("stabs")
	await _stabs(h.kit.most(), 7.0)
	_told("chain, %d marks" % _most_marks())
	zoom = 1.25
	await _chain_now()
	_told("out")
	await _wait(1.0)
	_told("roll")
	h.auto_roll = h.world - _thick() * 2.6
	await _wait(0.5)
	_told("juggling")
	h.aim_hold.start(_thick(), "test", 5.0)
	await _wait(2.5, func(_t: float) -> void:
		if h.big.held():
			h.aim_hold.aim(_thick(), -1.0, 5.0))
	h.aim_hold.let_go()
	_told("let go")
	await _wait(1.4)
	_told("stabs again, %d marks" % _most_marks())
	zoom = 1.5
	await _stabs(h.kit.most(), 4.0)
	_told("chain, %d marks" % _most_marks())
	zoom = 1.25
	await _chain_now()
	_told("out")
	await _wait(1.0)
	_told("the rest")
	zoom = 1.5
	await _rest(5.0)
	_told("quiet")
	zoom = 2.0
	await _wait(1.6)
