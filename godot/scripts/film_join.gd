## THE FILM OF THE GREAT JOIN (`--only=joinfilm`, with --write-movie; tools/join_film.sh makes it): what the owner does on Saturday, played.
##   --part=page    the practice room, he walks to the board, the page opens, a finger presses EVERYTHING NEW and START WITH THESE (filmed with nothing on)
##   --part=floor   floor --floor with its crowds, played by the machine that plays (check_autorun.gd) for --secs seconds
##   --part=boss    the fight list's boss --kind, fought for --secs seconds from his entrance on
## FROM and TO are told on the log, in seconds of the film. `--line=<words>`: said at the top for the first three seconds (a _ is a blank).
extends "res://scripts/check_autorun.gd"

const PF := preload("res://scripts/pixel_font.gd")
static var stage := 0
static var f0 := 0


class _Top extends Node2D:
	var line := ""
	var finger = null
	var down := 0.0

	func _process(dt: float) -> void:
		down = maxf(0.0, down - dt * 3.0)
		queue_redraw()

	func _draw() -> void:
		var R: Vector2 = get_viewport_rect().size
		if line != "":
			PF.draw(self, line, R.x / 2.0, 34.0, Color.WHITE, {"align": "center", "scale": 2})
		if finger != null:
			draw_circle(finger, 17.0 - 5.0 * down, Color(1, 1, 1, 0.30 + 0.35 * down))
			draw_arc(finger, 17.0 - 5.0 * down, 0.0, TAU, 40, Color(1, 1, 1, 0.9), 2.0)


var top: _Top


func _said(what: String, to := "") -> void:
	print("%s %.2f %s" % [what, Engine.get_process_frames() / 30.0, to])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	top = _Top.new()
	layer.add_child(top)
	match str(M._arg("part")):
		"page":
			await _page()
		"boss":
			await _boss_part()
		"town":
			await _town()
		_:
			await _floor()


## (nobody is told what to do in a film)
class _Mute extends "res://scripts/guide.gd":
	func banner(_seen := true) -> Dictionary:
		return {}


func _plain() -> void:
	var g := _Mute.new()
	g.main = M
	M.guide = g
	# (nothing in the picture that waits to be pressed: no new word, no point)
	M._hud._lesson_told = true
	M._hud.lesson_t = -1.0
	M.trial = maxi(1, M.trial)
	M.loot.words = {}
	M.loot.points = 0
	M.loot.msgs = []
	M._hud.filmed = true
	if not M.get_tree().process_frame.is_connected(_quiet):
		M.get_tree().process_frame.connect(_quiet)


## (each picture: no line of a quest, no word waiting, no gear screen of its own)
func _quiet() -> void:
	if not is_instance_valid(M) or not M.is_inside_tree() or M.loot == null:
		return
	M.loot.msgs = []
	M.loot.points = 0
	M.loot.offer = ""
	M._hud.lesson_t = -1.0


## The town: from where he comes in past the ring and the fires, as one who has just come home.
func _town() -> void:
	M.go_to("town", "start")
	_plain()
	await M._wait(5.0)
	M._touch.set_process(false)
	_said("FROM")
	_line_for(0.1)
	var t := 0.0
	var secs := float(M._arg("secs"))
	var way: Array = Array(M._arg("way").split(";")).map(func(q): return Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1))))
	while t < secs:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		if way.is_empty():
			h.auto_dir = Vector2.ZERO
			continue
		var d: Vector2 = way[0] - h.world
		if d.length() < 0.35:
			way.pop_front()
			continue
		h.auto_dir = Iso.to_screen(d.x, d.y).normalized()
	h.auto_dir = Vector2.ZERO
	_said("TO")
	M.get_tree().quit()


func _line_for(secs: float) -> void:
	_plain()
	top.line = str(M._arg("line")).replace("_", " ")
	await M._wait(secs)
	top.line = ""


## The finger goes to `at` and presses there.
func _tap(at: Vector2, then: Callable) -> void:
	var from: Vector2 = top.finger if top.finger != null else at + Vector2(180, 120)
	for i in 14:
		var k := (i + 1) / 14.0
		top.finger = from.lerp(at, 1.0 - (1.0 - k) * (1.0 - k))
		await M.get_tree().process_frame
	top.down = 1.0
	then.call()
	await M._wait(0.55)


func _page() -> void:
	if stage == 0:
		stage = 1
		DirAccess.make_dir_recursive_absolute("user://test")
		var f := FileAccess.open("user://test/tester", FileAccess.WRITE)
		f.store_string("1")
		f.close()
		M.new_hero = {"cls": "warrior", "practice": true}
		M._begin_again()
		return
	await M._wait(1.6)
	M._touch.set_process(false)
	var b = M.practice_board
	_said("FROM")
	_line_for(3.0)
	var t := 0.0
	while h.world.distance_to(b.spot()) > 0.35 and t < 6.0:
		h.auto_dir = Iso.to_screen(b.spot().x - h.world.x, b.spot().y - h.world.y).normalized()
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO
	await M._wait(0.7)
	top.line = ""
	var p = b.open_page()
	p._start_only_writes = true
	await M._wait(1.1)
	for what in [["row", "all"], ["start", ""]]:
		for q in p.layout()["buttons"]:
			if q["do"] == what[0] and q.get("id", "") == what[1]:
				var at: Vector2 = (q["r"] as Rect2).get_center()
				await _tap(at, func(): p.press_at(at))
				break
		if what[0] == "row":
			# (the list goes by under his thumb: each of them on)
			var most: float = p.layout()["over"]
			for i in 45:
				p.scroll = minf(most, p.scroll + 9.0)
				p.queue_redraw()
				await M.get_tree().process_frame
			await M._wait(0.6)
	await M._wait(0.6)
	_said("TO")
	M.get_tree().quit()


func _floor() -> void:
	var f := int(M._arg("floor"))
	CAP = float(M._arg("secs"))
	M.go_to("floor%d" % f, "down" if f > 1 else "stairs")
	await M._wait(1.2)
	_said("FROM")
	_line_for(3.0)
	await _play(f, float(M._arg("life")) if M._arg("life") != "" else 0.6)
	_said("TO")
	M.get_tree().quit()


func _boss_part() -> void:
	if stage == 0:
		stage = 1
		M.door_fight(M._arg("kind"), M._arg("cls"))
		return
	_plain()
	_said("FROM")
	_line_for(3.0)
	var D := preload("res://scripts/boss_door.gd")
	CAP = float(M._arg("secs"))
	var t := 0.0
	# (to him, and his entrance whole)
	M._touch.set_process(false)
	while t < 40.0:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		var them: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and m.boss)
		if them.is_empty():
			break
		var in_it: bool = them.any(func(m): return m.cine != null and is_instance_valid(m.cine) and not m.cine.waiting)
		h.auto_dir = Vector2.ZERO if in_it or them[0].seen else Iso.to_screen(them[0].world.x - h.world.x, them[0].world.y - h.world.y).normalized()
		if t > 1.0 and them[0].seen and not in_it:
			break
	h.auto_dir = Vector2.ZERO
	_said("FIGHT")
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			# (so many blows that he falls near the end of the time)
			m.max_life *= float(M._arg("life")) if M._arg("life") != "" else 1.0
			m.life = m.max_life
	await _play(int(str(M.place).trim_prefix("floor")), 1.0)
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead:
			print("LEFT %s %s: %.0f of %.0f" % [m.kind, m.state, m.life, m.max_life])
	_said("TO")
	M.get_tree().quit()
