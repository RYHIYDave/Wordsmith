## THE RANGER, FIRST LOOK (`--only=rangermagefilm --firstfilm=1 --floor=<f> --spot=x,y --heroesfirst=0|1 --barefilm=1 --shots=<dir>`, with --write-movie; tools/first/ranger_film.sh makes
## both halves and joins them): the same hand, the same crowd, the same camera, first today's, then the new one. He runs in, shoots whoever comes, from one side and then from the
## other, one large foe among them, and at the end he stands two seconds. Nobody harms him, nobody burns: his plain shots and nothing else. FILM <second> <what> on the log.
##   `--stills=<seconds,...>`: pictures at those seconds of the film besides (still_<second>.png).
extends "res://scripts/film_ranger_mage.gd"

const CROWD := ["skeleton", "skeleton", "skeleton", "archer", "skeleton"]
const LARGE := "brute"
var _wanted: Array = []


func _hero() -> String:
	return "ranger"


func _kinds_here() -> Array:
	return [["skeleton", "archer"], [LARGE]]


## (as film_ranger_mage.gd has it, of this floor's own dead)
func _pour() -> void:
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
		m.max_life = maxf(1.0, h.avg_hit(0, 1.0) * (6.3 if q["great"] else 0.5))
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
	_comes(0.0, 2.0, 12.0, 7, 0.3, 0, 1.15)
	_comes(1.8, -10.0, 12.0, 6, 0.28, 1, 1.15)
	_comes(4.0, 178.0, 12.0, 8, 0.24, 0, 1.2)
	zoom = 1.7
	h.look_zoom = 1.7
	_haste = 1.0
	_told(tell, "begin: he runs in")
	await _runs(1.0, [_pt(-2.4, 0.4)])
	_told(tell, "his shots, to the right")
	await _runs(2.9, [], true)
	_told(tell, "a few steps")
	await _runs(0.45, [_pt(-0.6, -0.6)])
	_told(tell, "to the left")
	await _runs(2.7, [], true)
	_told(tell, "he stands")
	h.auto_attack = false
	h.touch_aim = {}
	await _play(1.9)
