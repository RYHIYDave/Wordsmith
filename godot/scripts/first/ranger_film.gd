## THE RANGER, FIRST LOOK (`--only=rangermagefilm --firstfilm=1 --floor=<f> --spot=x,y --heroesfirst=0|1 --barefilm=1 --shots=<dir>`, with --write-movie; tools/first/ranger_film.sh makes
## both halves and joins them): the same hand, the same crowd, the same camera, first today's, then the new one. He runs in, shoots whoever comes, from one side and then from the
## other, one large foe among them, and at the end he stands two seconds. Nobody harms him, nobody burns: his plain shots and nothing else. FILM <second> <what> on the log.
##   `--stills=<seconds,...>`: pictures at those seconds of the film besides (still_<second>.png).
extends "res://scripts/film_ranger_mage.gd"

const CROWD := ["skeleton"]
const LARGE := "brute"
var _wanted: Array = []


func _hero() -> String:
	return "ranger"


func _kinds_here() -> Array:
	return super() if FOLK.has(M._arg("floor")) else [["skeleton"], [LARGE]]


## (as film_ranger_mage.gd has it, of this floor's own dead)
func _pour() -> void:
	if FOLK.has(M._arg("floor")):
		super()
		return
	var dt: float = M.get_process_delta_time()
	_clock += dt
	lot["births"] = [{"t": 1e9, "u": 0, "side": 0, "a": 0.0}]
	var H = M._monsters.horde
	while not _late.is_empty() and float(_late[0]["t"]) <= _clock:
		var q: Dictionary = _late.pop_front()
		var p := _outside(float(q["way"]), q["great"])
		if p == Vector2.INF:
			print("NOT COME: %.1f from %d" % [_clock, int(q["way"])])
			continue
		var kind: String = LARGE if q["great"] else CROWD[_folk % CROWD.size()]
		if not q["great"]:
			_folk += 1
		var m = H.one(kind, p, lot)
		if m == null:
			print("NOT COME: ", kind)
			continue
		m.speed *= float(q["pace"])
		m.max_life = maxf(1.0, h.avg_hit(0, 1.0) * (3.4 if q["great"] else 0.5))
		m.life = m.max_life
		foes_.append(m)
	# (nobody between him and the eye)
	H.seats = H.seats.filter(func(s): return Vector2.from_angle(float(s["a"])).dot(DOWN) < 0.3 or s["by"] != null)
	foes_ = foes_.filter(func(m): return is_instance_valid(m))
	while not _wanted.is_empty() and float(_wanted[0]) <= _clock:
		_snap_still(float(_wanted.pop_front()))


func _snap_still(t: float) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/still_%05.2f.png" % [dir, t])


func _the_ranger(tell: Callable) -> void:
	for s in M._arg("stills").split(",", false):
		_wanted.append(float(s))
	h.loadout.take(0, "front", 0)
	h.loadout.take(0, "front", 1)
	h.loadout.take(1, "front", 0)
	h.arm()
	seed(4242)
	if M._arg("whole") == "1":
		await _the_whole(tell)
		return
	if M._arg("miss") == "1":
		# (a test: nobody there; at the wall, and over the open floor)
		zoom = 1.6
		h.look_zoom = 1.6
		h.world = _pt(3.0, -2.0)
		_told(tell, "begin: at the wall")
		for way in [RIGHT * 0.8 - DOWN * 0.7, RIGHT, -RIGHT]:
			h._turn(way.normalized())
			await _play(2.0, func(t: float) -> void:
				h.touch_aim = {0: h.world + way.normalized() * 5.0}
				h.auto_attack = t < 1.2)
			_told(tell, "next")
		return
	# (from far off and slowly, one behind the other: one sees the arrow fly; the third a little up the picture, before the wall)
	_comes(0.0, 0.0, 2.0, 1, 0.1, 0, 0.5)
	_comes(0.5, 11.0, 2.0, 1, 0.1, 0, 0.5)
	_comes(0.9, -21.0, 1.0, 1, 0.1, 0, 0.42)
	_comes(1.7, 5.0, 3.0, 1, 0.5, 0, 0.5)
	_comes(2.4, -9.0, 2.0, 0, 0.1, 1, 0.9)
	_comes(5.0, 178.0, 10.0, 3, 0.5, 0, 0.6)
	zoom = 1.6
	h.look_zoom = 1.6
	await _play(1.0)
	_haste = 1.0
	_told(tell, "begin: he runs in")
	await _runs(0.8, [_pt(-2.6, 0.4)])
	_told(tell, "his shots, standing")
	await _runs(2.7, [], true)
	_told(tell, "and as he goes back")
	_haste = 0.8
	await _runs(1.4, [_pt(-6.0, 1.2)], true)
	_haste = 1.0
	_told(tell, "to the other side")
	await _runs(1.6, [], true)
	await _the_last_of_them()
	_told(tell, "he stands")
	h.auto_attack = false
	h.touch_aim = {}
	await _play(1.8)


## (whoever still stands, till nobody does: two seconds at most)
func _the_last_of_them() -> void:
	var upto := _clock + 1.7
	while not _up().is_empty() and _clock < upto:
		await _runs(0.2, [], true)


## EVERYTHING HE DOES (`--whole=1`), in one fight that comes at him from both sides, a large one among them: his three shots on the move, Volley, the roll, Longshot; to the other side the same,
## and what his talents put in place of a move: Barrage, Rally, the Snare. He is never still for long.
func _the_whole(tell: Callable) -> void:
	_comes(0.3, 4.0, 14.0, 9, 0.17)
	_comes(2.0, -16.0, 10.0, 6, 0.1)
	_comes(3.3, -8.0, 12.0, 14, 0.05)
	_comes(7.6, 5.0, 4.0, 18, 0.06, 1, 1.25)
	_comes(11.4, 180.0, 14.0, 12, 0.12)
	_comes(14.6, 176.0, 18.0, 22, 0.06)
	_comes(20.5, 170.0, 10.0, 8, 0.12)
	_told(tell, "begin: he comes in")
	_haste = 0.55
	await _runs(1.1, [_pt(0.0, 0.4)])
	zoom = NEAR
	_haste = 1.0
	await _runs(0.4, [_pt(0.0, 0.4)])
	_told(tell, "his shots, on the move")
	for q in [[-1.4, -0.8], [-2.6, 0.2], [-2.0, 1.2]]:
		await _runs(1.0, [_pt(q[0], q[1])], true)
	_told(tell, "Volley")
	await _holds(0.6)
	_told(tell, "the roll")
	await _rolls_to(-5.0, 1.0)
	_told(tell, "his shots, standing")
	await _runs(1.6, [], true)
	_told(tell, "Longshot")
	zoom = GREAT
	await _great_move(2.7, _to_thick, 1.1)
	_told(tell, "his shots at the rest")
	zoom = NEAR
	await _runs(1.6, [_pt(-2.6, 0.6), _pt(0.0, 0.8)], true)
	_told(tell, "to the other side")
	await _runs(1.7, [_pt(1.8, 0.4), _pt(2.8, -0.6)], true)
	_told(tell, "the roll")
	await _rolls_to(5.6, 0.6)
	h.talents = ["bigbarrage", "rally"]
	h.talents_changed()
	h.swap()
	h.arm()
	_told(tell, "Barrage")
	zoom = GREAT
	await _great_move(2.6, func(t: float) -> Vector2: return _way(180.0 + 12.0 * sin(t * 2.6)), 0.6)
	_told(tell, "Rally")
	zoom = NEAR
	await _holds(0.6)
	h.talents = ["snare"]
	h.talents_changed()
	h.swap()
	h.arm()
	_told(tell, "the Snare")
	await _runs(1.9, [_pt(4.6, 0.2)], true)
	h.talents = []
	h.talents_changed()
	h.swap()
	h.arm()
	_told(tell, "the last of them")
	await _the_last(3.0, _pt(3.6, 0.6))
	_told(tell, "he stands")
	h.auto_attack = false
	h.touch_aim = {}
	h._turn(DOWN)
	await _play(2.0)
