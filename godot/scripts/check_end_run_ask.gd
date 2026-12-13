## "END RUN" ASKS FIRST (minimap.gd END_RUN_ASK): `--only=endrunask --endrunask=1` (its switch on for the run), in two runs of the
## game as it begins again: taps sent as a finger's on the pause panel. The first tap on "End run": the run goes on, the panel says
## plainly what the next tap does (pictured: as it is, and armed); a tap elsewhere disarms it; Resume disarms it; armed again, the
## second tap ends the run (the game begins again: the second run says so). Then the sum, ENDASK.
extends RefCounted

static var stage := 0

var M
var h
var n := 0
var bad: Array = []
var dir := ""


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("ENDASK %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


## A finger's tap at (x, y), game pixels of the pause panel's own (touch.gd forwards it as a mouse's).
func _tap(p: Vector2) -> void:
	var mini = M._mini
	for down in [true, false]:
		var e := InputEventScreenTouch.new()
		e.index = 4
		e.pressed = down
		e.position = (p + mini.position / 2.0) * 2.0
		M._touch._input(e)
		if not M.is_inside_tree():
			return
		await M.get_tree().process_frame


func _rect(name: String) -> Rect2:
	for e in M._mini._hits:
		if str(e[1]) == name:
			return e[0]
	return Rect2()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	if stage == 2:
		_line(false, "the first tap on End run ended the run: the game began again, with no question")
		print("ENDASK: second run, %d checks, %d wrong" % [n, bad.size()])
		return
	if stage == 1:
		_line(true, "the second tap on End run ended the run: the game began again")
		print("ENDASK: second run, %d checks, %d wrong" % [n, bad.size()])
		return
	M.go_to("floor1", "start")
	await M._wait(2.0)
	h.unhurt = true
	M._touch.on = true
	var mini = M._mini
	mini.show_panel("pause")
	await _frames(4)
	await M._snap(dir + "/e01_pause_as_it_is.png")
	var quit := _rect("quit")
	stage = 2
	await _tap(quit.get_center())
	if not M.is_inside_tree():
		return
	stage = 0
	await _frames(4)
	var armed: bool = mini.get("end_armed") == true
	_line(M.is_inside_tree() and not M._beginning_again and mini.open == "pause" and armed, "the first tap on End run: the run goes on, the panel up (%s), armed %s" % [mini.open, armed])
	if not M.is_inside_tree() or M._beginning_again:
		print("ENDASK: %d checks, %d wrong %s" % [n, bad.size(), str(bad)])
		return
	await M._snap(dir + "/e02_armed.png")
	await _tap(Vector2(4, 4))
	await _frames(3)
	_line(mini.get("end_armed") == false and mini.open == "pause", "a tap elsewhere on the screen disarms it (armed %s)" % mini.get("end_armed"))
	await _tap(quit.get_center())
	await _tap(_rect("resume").get_center())
	await _frames(4)
	_line(mini.get("end_armed") == false and mini.open == "" and not M._beginning_again, "armed, then Resume: the game goes on, disarmed (panel '%s', armed %s)" % [mini.open, mini.get("end_armed")])
	mini.show_panel("pause")
	await _frames(3)
	await _tap(quit.get_center())
	mini.show_panel("")
	await _frames(3)
	mini.show_panel("pause")
	await _frames(3)
	_line(mini.get("end_armed") == false, "armed, then the panel closed (Esc, back): disarmed when it comes up again (armed %s)" % mini.get("end_armed"))
	await _tap(quit.get_center())
	await _frames(2)
	stage = 1
	print("ENDASK: first run, %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
	await _tap(quit.get_center())
	if M.is_inside_tree():
		await _frames(30)
