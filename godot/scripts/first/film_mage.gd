## THE MAGE NOW AND NEW, IN THE RUNNING GAME (`--only=mageanewfilm --firstfilm=1 --shots=<dir>`, with --write-movie; tools/first/mage_film.sh makes it): the same hand, the same crowd, the same
## place, first in today's pictures, then drawn large. Skeletons from every side and one large one; she never stands but at the very end, two seconds, and breathes.
## `--floor=floor2`; `--spot=x,y`; `--spots=<n>`: places to choose from; `--part=now|new`: only that; `--stills=1`: every third picture whole as a PNG. FILM <second> <what> is told on the log.
extends "res://scripts/film_nun.gd"

const First := preload("res://scripts/first/first.gd")
## Who comes, and when: [second, kind, how far, degrees from the way she first looks, how many casts of hers it lives]
const CROWD := [[0.0, "skeleton", 4.6, -8.0, 0.9], [0.0, "skeleton", 5.4, 14.0, 1.4], [0.0, "skeleton", 6.0, -20.0, 0.9], [0.0, "brute", 7.4, 4.0, 7.0], [0.0, "skeleton", 6.4, 34.0, 1.4], [0.5, "skeleton", 6.6, 6.0, 0.9],
	[1.0, "skeleton", 6.4, -60.0, 0.9], [1.3, "skeleton", 6.6, -48.0, 1.4], [1.8, "skeleton", 6.4, 20.0, 1.4], [2.2, "skeleton", 6.6, 95.0, 0.9], [2.5, "skeleton", 6.8, 82.0, 0.9], [3.0, "skeleton", 6.4, 10.0, 1.4],
	[3.3, "skeleton", 6.8, -4.0, 0.9], [3.8, "skeleton", 6.4, -100.0, 0.9], [4.2, "skeleton", 6.6, -88.0, 0.9], [4.6, "skeleton", 6.4, 40.0, 1.4], [5.0, "skeleton", 6.6, 26.0, 0.9], [5.4, "skeleton", 6.4, 0.0, 0.9]]
const FIGHT := 7.4
const STANDS := 2.2
var _came := 0
var _part := "now"
var _still_n := 0
var _room_at := Vector2.ZERO


func _still() -> void:
	super()
	h.lean = Vector2.ZERO


func _comes(t: float) -> void:
	while _came < CROWD.size() and t >= float(CROWD[_came][0]):
		var q: Array = CROWD[_came]
		_came += 1
		var p: Vector2 = M._free_near(h.world + side.rotated(deg_to_rad(float(q[3]))) * float(q[2]))
		var m = M._monsters.call_up(str(q[1]), p, 900 + _came, (h.world - p).normalized())
		if m == null:
			print("NOBODY CAME: ", q)
			continue
		m.seen = true
		m.state = "chase"
		m.max_life = maxf(1.0, h.avg_hit(0, 1.0) * float(q[4]))
		m.life = m.max_life
		m.speed = 2.4 if str(q[1]) != "brute" else 1.5
		m._cd = 1.4 + 0.3 * (_came % 3)
		foes_.append(m)


func _half(what_: String, f0: int) -> void:
	_part = what_
	First.ON = what_ == "new"
	h.first_none = ""
	await ready("mage", [])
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
	seed(27)
	await _play(0.15)
	_black.visible = false
	_told(what_, f0)
	await _play(FIGHT, func(t: float) -> void:
		_comes(t)
		var m = _nearest()
		# (a thumb that holds the button as long as somebody is near enough, and runs on toward the next one, or away from who is too near, when it lets go)
		var far: float = m.world.distance_to(h.world) if m != null else 99.0
		var on := fmod(t, 2.05) < 1.5
		if h._act == "" and m != null:
			_to_near()
		h.auto_attack = m != null and far < 5.6 and on
		h.auto_dir = Vector2.ZERO
		if not on and m != null:
			var to: Vector2 = (m.world - h.world).normalized()
			h.auto_dir = to.rotated(1.2) if far < 4.5 else to
		if M._arg("stills") == "1" and Engine.get_process_frames() % 3 == 0:
			_snap())
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO
	print("SEEN IN %s: %s" % [what_, h.first.now.get("name", "") if h.first != null else "today's pictures"])


func _snap() -> void:
	_still_n += 1
	M.get_viewport().get_texture().get_image().save_png("%s/%s_%03d.png" % [dir, _part, _still_n])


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
	_gone_all()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	_black = ColorRect.new()
	_black.color = Color.BLACK
	_black.size = Vector2(4000, 4000)
	layer.add_child(_black)
	who = "mage"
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
	await _play(STANDS, func(_t: float) -> void:
		if M._arg("stills") == "1" and Engine.get_process_frames() % 3 == 0:
			_snap())
	_told("end", f0)
	if h.first != null and h.first.answers != null and is_instance_valid(h.first.answers):
		print("ANSWERS ", h.first.answers.seen)
	h.sfx.told = null
	M.get_tree().process_frame.disconnect(_still)


## What her pictures hold: her file's sheets, a byte a dot.
func _holds() -> String:
	if h.first == null:
		return "today's"
	var all := 0.0
	for t in h.first.file.sheets:
		all += t.get_width() * t.get_height() / 1048576.0
	return "%.1f MB" % all
