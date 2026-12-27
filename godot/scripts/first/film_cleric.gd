## THE CLERIC NOW AND NEW, IN THE RUNNING GAME (`--only=nunfilm --firstfilm=1 --shots=<dir>`, with --write-movie; tools/first/cleric_film.sh makes it): the same hand, the same crowd, the same
## place, first with today's pictures, then drawn large. Skeletons from every side and one large one; she never stands but at the very end, two seconds, and breathes.
## `--floor=floor2`; `--spot=x,y`; `--spots=<n>`: places to choose from; `--part=now|new`: only that; `--stills=1`: every picture of the blows as a PNG. FILM <second> <what> is told on the log.
extends "res://scripts/film_nun.gd"

const SixArt := preload("res://scripts/heroes/six_art.gd")
## Who comes, and when: [second, kind, how far, degrees from the way she first looks, how many blows of hers it lives]
const CROWD := [[0.0, "skeleton", 3.4, -8.0, 0.9], [0.0, "skeleton", 4.0, 22.0, 1.4], [0.0, "skeleton", 4.4, -34.0, 0.9], [0.0, "brute", 6.0, 4.0, 7.0], [0.0, "skeleton", 5.2, 60.0, 1.4],
	[0.9, "skeleton", 5.0, -80.0, 0.9], [1.3, "skeleton", 5.0, 110.0, 0.9], [1.8, "skeleton", 5.2, -20.0, 1.4], [2.3, "skeleton", 5.0, 30.0, 0.9], [2.9, "skeleton", 5.0, 160.0, 0.9],
	[3.4, "skeleton", 5.2, -50.0, 0.9], [3.9, "skeleton", 5.0, 10.0, 0.9], [4.3, "skeleton", 5.0, 70.0, 0.9]]
const FIGHT := 7.2
const STANDS := 2.2
var _came := 0
var _part := "now"
var _still_n := 0


func _still() -> void:
	super()
	h.lean = Vector2.ZERO


func _comes(t: float) -> void:
	while _came < CROWD.size() and t >= float(CROWD[_came][0]):
		var q: Array = CROWD[_came]
		_came += 1
		var p: Vector2 = M._free_near(_room_at + side.rotated(deg_to_rad(float(q[3]))) * float(q[2]))
		var m = M._monsters.call_up(str(q[1]), p, 900 + _came, (h.world - p).normalized())
		if m == null:
			print("NOBODY CAME: ", q)
			continue
		m.seen = true
		m.state = "chase"
		m.max_life = maxf(1.0, h.avg_hit(0, 1.0) * float(q[4]))
		m.life = m.max_life
		m.speed = 2.6 if str(q[1]) != "brute" else 1.5
		m._cd = 1.4 + 0.3 * (_came % 3)
		foes_.append(m)


var _room_at := Vector2.ZERO


func _half(what_: String, f0: int) -> void:
	_part = what_
	SixArt.DIR = "res://assets/heroes" if what_ == "now" else "res://assets/first/cleric"
	SixArt._here.clear()
	await ready("cleric", [])
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	h.talents_changed()
	h.arm()
	h.unhurt = true
	h.world = _room_at
	h._place()
	h._turn(side)
	_gone_all()
	_falls.clear()
	_came = 0
	await _play(0.15)
	_black.visible = false
	_told(what_, f0)
	await _play(FIGHT, func(t: float) -> void:
		_comes(t)
		var m = _nearest()
		# (a thumb that presses again and again, and steps toward the next one between two chains)
		if h._act == "":
			_to_near()
			h.auto_dir = (m.world - h.world).normalized() if m != null and m.world.distance_to(h.world) > 1.9 else Vector2.ZERO
		h.auto_attack = m != null and m.world.distance_to(h.world) < 3.0 and fmod(t, 0.2) < 0.1
		if M._arg("stills") == "1":
			_snap())
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO


func _snap() -> void:
	_still_n += 1
	var img: Image = M.get_viewport().get_texture().get_image()
	var at: Vector2 = M.get_viewport().get_canvas_transform() * h.position
	img.get_region(Rect2i(clampi(int(at.x) - 230, 0, maxi(0, img.get_width() - 460)), clampi(int(at.y) - 230, 0, maxi(0, img.get_height() - 340)), 460, 340)).save_png("%s/%s_%03d_%s_%02d.png" % [dir, _part, _still_n, h.kit._shown[0], h.kit._shown[1]])


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	NewFloor.on = false
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor2", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	Hud_.filmed = true
	print("KINDS ", M._monsters._defs.keys())
	_gone_all()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	_black = ColorRect.new()
	_black.color = Color.BLACK
	_black.size = Vector2(4000, 4000)
	layer.add_child(_black)
	who = "cleric"
	_room_at = _place()
	M._touch.set_process(false)
	h.unhurt = true
	if M._arg("spots") != "":
		M.get_tree().process_frame.connect(_still)
		_black.visible = false
		await _look_round(int(M._arg("spots")))
		return
	h.world = _room_at
	h._place()
	M.get_tree().process_frame.connect(_still)
	await M._wait(3.0)
	var f0 := Engine.get_process_frames()
	h.sfx.told = []
	for p in ["now", "new"]:
		if M._arg("part") == "" or M._arg("part") == p:
			await _half(p, f0)
			_black.visible = p == "now"
	_gone_all()
	h._turn(Vector2(0.0, 1.0))
	_told("stands", f0)
	await _play(STANDS)
	_told("end", f0)
	h.sfx.told = null
	M.get_tree().process_frame.disconnect(_still)
