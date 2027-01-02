## THE CLERIC NOW AND NEW, IN THE RUNNING GAME (`--only=nunfilm --firstfilm=1 --shots=<dir>`, with --write-movie; tools/first/cleric_film.sh makes it): the same hand, the same crowd, the same
## place, first with today's pictures, then drawn large. Skeletons from every side and one large one; she never stands but at the very end, two seconds, and breathes.
## `--floor=floor2`; `--spot=x,y`; `--spots=<n>`: places to choose from; `--part=now|new`: only that; `--stills=1`: every picture of the blows as a PNG. FILM <second> <what> is told on the log.
extends "res://scripts/film_nun.gd"

const First := preload("res://scripts/first/first.gd")
## Who comes, and when, in three waves: [second, kind, how far from where she is then, from which side (degrees from the lower right of the picture, to the left as she looks there; 135 is the
## picture's left, -45 its right), how many blows of hers it lives, how fast]. The large one comes at her side, never between her and the eye.
const CROWD := [[0.0, "skeleton", 2.7, -20.0, 0.8, 2.2], [0.0, "skeleton", 3.2, 14.0, 2.6, 2.2], [0.0, "skeleton", 3.6, -40.0, 2.6, 2.2],
	[2.0, "skeleton", 4.6, 176.0, 0.8, 1.6], [2.0, "skeleton", 5.0, 194.0, 1.8, 1.6], [2.0, "skeleton", 5.4, 164.0, 1.8, 1.6],
	[4.0, "brute", 5.6, -44.0, 3.4, 1.9], [4.0, "skeleton", 5.0, 4.0, 0.8, 1.9], [4.1, "skeleton", 5.6, -58.0, 0.8, 1.9], [4.4, "skeleton", 6.0, 22.0, 0.8, 1.9]]
const FIGHT := 8.3
const STANDS := 2.2
var _came := 0
var _part := "now"
var _still_n := 0


func _still() -> void:
	super()
	h.lean = Vector2.ZERO if not _near_her else Vector2(0.0, -26.0)
	# (nor freezes her: frozen she goes blue)
	h.frozen_t = 0.0
	h.held = 0.0
	# (none of them strikes her: struck she goes red, and it is her colours that are looked at)
	for m in foes_:
		if is_instance_valid(m):
			m._cd = 1.0e9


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
		m.speed = float(q[5])
		foes_.append(m)


var _room_at := Vector2.ZERO


var _f0 := 0


func _half(what_: String) -> void:
	_part = what_
	First.ON = what_ == "new"
	h.first = null
	h.first_none = ""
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
	if _f0 == 0:
		_f0 = Engine.get_process_frames()
	_told(what_, _f0)
	await _play(FIGHT, func(t: float) -> void:
		_comes(t)
		var m = _nearest()
		# (a thumb that presses again and again, and steps toward the next one between two chains)
		if h._act == "":
			_to_near()
			h.auto_dir = (m.world - h.world).normalized() if m != null and m.world.distance_to(h.world) > 2.1 else Vector2.ZERO
		h.auto_attack = m != null and m.world.distance_to(h.world) < 2.6 and fmod(t, 0.2) < 0.1
		if M._arg("stills") == "1":
			_cut_out())
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO


## (`--part=rules`: what check_first.gd cannot say of her, whose blows are her kit's) Her chain at one who stands there and cannot fall, today's pictures and the new: when each blow lands by the
## GAME'S clock (which stands still while the picture is held) and by the picture; and sixty of her blows, twenty of each of the three, with the same throws both times: what each takes.
func _rules() -> void:
	RenderingServer.render_loop_enabled = false
	var got: Array = []
	for on in [false, true]:
		First.ON = on
		h.first = null
		h.first_none = ""
		await ready("cleric", [])
		for i in 3:
			for s_ in ["front", "behind"]:
				for j in h.loadout.slots(i, s_).size():
					h.loadout.take(i, s_, j)
		h.talents_changed()
		h.arm()
		h.world = _room_at
		h._place()
		h._turn(Vector2(1, 0))
		_gone_all()
		h.auto_dir = Vector2.ZERO
		seed(77)
		var m = M._monsters.call_up("golem", _room_at + Vector2(1.9, 0.0), 900, Vector2(-1, 0))
		m.max_life = 1.0e7
		m.life = m.max_life
		m.speed = 0.0
		m.seen = true
		foes_.append(m)
		await _play(0.3)
		h.fx.film_step = 1.0 / 30.0
		var clock0: float = h._clock
		var f0 := Engine.get_process_frames()
		var lands: Array = []
		var pics: Array = []
		var was: float = m.life
		while h._clock - clock0 < 3.2:
			h.touch_aim = {0: m.world}
			h.auto_attack = h._clock - clock0 < 2.4
			await M.get_tree().process_frame
			if m.life < was - 0.001:
				lands.append(snappedf(h._clock - clock0, 0.001))
				pics.append(Engine.get_process_frames() - f0)
			was = m.life
		h.auto_attack = false
		await _play(1.0)
		var took: Array = []
		for n in 3:
			for k in 20:
				m.world = _room_at + Vector2(1.9, 0.0)
				h.world = _room_at
				was = m.life
				seed(500 + k)
				h.kit._tap(n, h.world, Vector2(1, 0), m.world, 1.0, 0, true)
				took.append(snappedf(was - m.life, 0.01))
		got.append([lands, pics, took, h.first != null and h.first.shows()])
	for i in 2:
		print("RULES ", ["today's", "new"][i], " shown new: ", got[i][3], " lands by the game's clock ", got[i][0], " by the picture ", got[i][1], " takes ", got[i][2])
	var off := 0.0
	for i in mini(got[0][0].size(), got[1][0].size()):
		off = maxf(off, absf(float(got[0][0][i]) - float(got[1][0][i])))
	print("RULES as many land: ", got[0][0].size() == got[1][0].size(), ", the furthest one lands from its moment by the game's clock: ", snappedf(off, 0.001), " s (a picture is 0.033), the same harm: ", got[0][2] == got[1][2], ", none of it nothing: ", got[1][2].min() > 0.0)


func _cut_out() -> void:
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
	if M._arg("part") == "rules":
		M.get_tree().process_frame.connect(_still)
		await _rules()
		return
	h.world = _room_at
	h._place()
	M.get_tree().process_frame.connect(_still)
	await M._wait(3.0)
	h.sfx.told = []
	for p in ["now", "new"]:
		if M._arg("part") == "" or M._arg("part") == p:
			await _half(p)
			_black.visible = p == "now"
	_gone_all()
	# (at the end she stands in the light, near: one sees her breathe, the head swing, the veil in the wind)
	if M._arg("stands") != "":
		h.world = Vector2(float(M._arg("stands").get_slice(",", 0)), float(M._arg("stands").get_slice(",", 1)))
		h._place()
	h._turn(Vector2(0.0, 1.0))
	_near_her = true
	_told("stands", _f0)
	await _play(STANDS)
	_told("end", _f0)
	h.sfx.told = null
	M.get_tree().process_frame.disconnect(_still)
