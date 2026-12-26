## THE NECROMANCER PAINTED LIKE THE REST, STILLS OUT OF THE RUNNING GAME (`--only=ravenstills --cls=necromancer --raven=1 --shots=<dir>`, with the stage's own flags as film_hero.gd has them;
## tools/raven_stills.sh makes them all): at the phone's size, as near as the game stands, nothing written over it. `--part=moves`: she runs with three of hers, reaps, sends them off, rolls,
## lifts the Harvest and throws it; `--part=walk`: she walks with all five; `--part=crowd`: her five and her champion round her among twenty of the others; `--part=stand`: she stands, from eight sides. Every picture that is wanted is <dir>/<what>_<list>_<picture>.png.
extends "res://scripts/film_hero.gd"

## (what is wanted now: "<list>": [pictures]; and what the pictures are called)
var _want := {}
var _name := ""
var _got := {}


func run(main, hero, d: String) -> void:
	RenderingServer.frame_post_draw.connect(_look)
	await super(main, hero, d)


func _look() -> void:
	if h == null or h.kit == null or _black == null or _black.visible or not "_shown" in h.kit:
		return
	var n := str(h.kit._shown[0])
	var i := int(h.kit._shown[1])
	var key := "%s_%s_%02d" % [_name, n, i]
	if _want.has(n) and (_want[n] as Array).has(i) and not _got.has(key):
		_got[key] = true
		_save(key)


func _save(key: String) -> void:
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, key])
	print("STILL %s: she at %s, %d of hers, %d others" % [key, M.get_viewport().get_canvas_transform() * h.position, h.kit.dead.size(), _living().size()])


## So many pictures from now, one every `step`.
func _row(what_: String, n: int, step: int) -> void:
	for i in n:
		await RenderingServer.frame_post_draw
		_save("%s_%02d" % [what_, i])
		for k in step - 1:
			await RenderingServer.frame_post_draw


func _first_necromancer() -> void:
	pass


func _her(n: int) -> void:
	for i in n:
		h.kit.raise_at(h.world + h.kit.by_her((h.kit._next + 1) % 5, 5))


## (they stand round her as long as the picture is made)
func _stay() -> void:
	for d in h.kit.dead:
		d["t"] = 6.0


func _necromancer_stills() -> void:
	zoom = float(M._arg("near")) if M._arg("near") != "" else 1.0
	lean_ = Vector2.ZERO
	_lean = Vector2.ZERO
	h._turn(way)
	await call("_part_" + (M._arg("part") if M._arg("part") != "" else "moves"))


func _part_moves() -> void:
	await _play(0.8)
	_keeps = _stay
	_her(3)
	await _play(1.2)
	_no_habit()
	# SHE WALKS, three of hers after her
	_name = "1_walk"
	_want = {"run": [2, 7, 12, 17]}
	var to: Vector2 = h.world
	h.auto_dir = Vector2.LEFT.rotated(-0.35)
	await _play(0.75)
	h.auto_dir = Vector2.RIGHT.rotated(-0.3)
	_name = "1_back"
	await _play(0.8)
	h.auto_dir = Vector2.ZERO
	_want = {}
	h.world = to
	h._place()
	h._turn(way)
	await _play(0.5)
	# THE SECOND REAP, into three who stand before her
	_send([[4.8, -20.0, 2.15], [4.8, 20.0, 2.15], [5.6, 0.0, 2.3]], 6.0, 1e6)
	await _play(1.0)
	_no_habit()
	_name = "2_reap"
	_want = {"tap1": [7, 8, 9], "tap2": [7, 8, 9, 10], "tap3": [7, 8, 9, 10]}
	await _play(1.9, func(t: float) -> void: h.auto_attack = t < 1.7)
	h.auto_attack = false
	_want = {}
	_off()
	_clear_waits()
	await _play(0.6)
	# THE HOLD: hers sent off at three who stand further away
	_her(3)
	_send([[7.0, -10.0, 0.0], [7.0, 9.0, 0.0], [7.6, 0.0, 0.0]], 6.0, 1e6)
	_stand([[4.6, -11.0], [4.7, 12.0], [5.4, 0.0]])
	await _play(1.3)
	_no_habit()
	_name = "3_hold"
	_want = {"hold": [5, 6, 8, 11]}
	var shot := {"on": false}
	await _play(1.1, func(t: float) -> void:
		h.touch_aim = {0: h.world + way * 4.7, 1: h.world + way * 4.7}
		h.auto_whirl = t < 0.25
		if t > 0.32 and not shot["on"]:
			shot["on"] = true
			_row("3_sent", 9, 2))
	h.auto_whirl = false
	_want = {}
	_off()
	_clear_waits()
	await _play(0.5)
	# THE ROLL
	_no_habit()
	h._turn(way)
	_her(3)
	await _play(1.3)
	h.auto_roll = h.world + way.rotated(0.3) * 2.6
	_row("4_roll", 14, 1)
	await _play(0.8)
	h.world = to
	h._place()
	h._turn(way)
	_clear_waits()
	_no_habit()
	# THE HARVEST: five of hers up the blade, step by step; let go
	_her(5)
	_send([[8.0, -10.0, 0.0], [8.0, 9.0, 0.0], [8.6, 0.0, 0.0]], 6.0, 1e6)
	_stand([[4.3, -18.0], [5.2, -3.0], [4.4, 16.0]])
	await _play(1.6)
	_keeps = Callable()
	_name = "5_lift"
	_want = {"big_in": [6], "big_1": [2], "big_2": [2], "big_3": [2, 8]}
	await _great(2.6, func() -> Vector2: return h.world + way * 6.0)
	_name = "6_throw"
	_want = {"big_go": [4, 6, 7, 8, 9, 10, 11, 13, 15], "big_go2": [4, 6, 7, 8, 9, 10, 11, 13, 15], "big_wait": [0, 4, 8, 12], "big_end": [1, 3, 7]}
	await _play(1.6)
	_want = {}


## She stands, alone, and turns through her eight sides (`--queenpainted=1`: the still in new paint).
func _part_stand() -> void:
	await _play(1.0)
	for i in 8:
		h._turn(way.rotated(i * PI / 4))
		await _play(0.2)
		await _row("9_stand%d" % i, 1, 1)


## She walks, all five of hers after her: toward us to the left, then to the right.
func _part_walk() -> void:
	await _play(0.8)
	_keeps = _stay
	_her(5)
	await _play(1.6)
	_no_habit()
	_name = "8_five"
	_want = {"run": [1, 4, 7, 10, 13, 16, 19]}
	h.auto_dir = Vector2.LEFT.rotated(-0.35)
	await _play(1.1)
	_name = "8_five_on"
	h.auto_dir = Vector2.DOWN.rotated(-0.5)
	await _play(1.0)
	h.auto_dir = Vector2.ZERO
	_want = {}


func _part_crowd() -> void:
	await _play(0.8)
	_keeps = _stay
	_her(5)
	h.talents = ["ncgiant"]
	h.talents_changed()
	# (the champion beside her five: in a fight he is made of them)
	if M._arg("champion") != "0":
		h.kit.dead.append({"id": 99, "x": h.world.x, "y": h.world.y, "t": 6.0, "st": "follow", "slot": 5, "age": 0.0, "n": 2})
	# (twenty of the others round them, each at a place of his own, so near as they come in a fight)
	var how: Array = []
	var at: Array = []
	for i in 20:
		var q := [[2.5, 3.1, 3.8, 4.5][i % 4], i * 18.0 + (i % 3) * 5.0]
		at.append(q)
		how.append([float(q[0]) + 2.0, q[1], q[0]])
	_send(how, 5.0, 1e6)
	_stand(at)
	await _play(2.6)
	_no_habit()
	await _row("7_crowd", 3, 7)
	_name = "7_strike"
	_want = {"tap1": [6, 8, 9], "tap2": [7, 9, 10]}
	await _play(1.2, func(t: float) -> void: h.auto_attack = t < 0.9)
	h.auto_attack = false
	_want = {}
