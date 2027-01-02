## THE CHOICE AT THE PORTAL (warps.gd): the next floor is offered warped. Opened only by him: he has touched the wheel and stands before it (portal_town.gd). What the
## warp does to the floor, what it gives more, and two buttons: WARPED FLOOR, PLAIN FLOOR. Either one starts the wheel. A tap beside the panel, Esc or a pad's B: nothing
## chosen, he stands where he stood. The town is held behind it, as behind a talk (talk_panel.gd, whose place it takes: main.talk).
extends Control

const S := preload("res://scripts/slate.gd")
const Warps := preload("res://scripts/warps.gd")
## (nothing answers so long after it opens: the tap that opened it)
const GUARD := 0.3
const PICS := "res://assets/warps/"

var main
var id := ""
var level := 0
var chosen := Callable()
var t := 0.0
var panel := Rect2()
var warped := Rect2()
var plain := Rect2()
var _pic: Texture2D = null
var _was_paused := false
var _hidden: Array = []


static func open(m, w: String, n: int, then: Callable) -> Control:
	var layer := CanvasLayer.new()
	layer.layer = 54
	layer.name = "WarpChoice"
	var p = load("res://scripts/warp_choice.gd").new()
	p.main = m
	p.id = w
	p.level = n
	p.chosen = then
	m.talk = p
	layer.add_child(p)
	m.add_child(layer)
	return p


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	process_mode = Node.PROCESS_MODE_ALWAYS
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_was_paused = get_tree().paused
	get_tree().paused = true
	for c in [main._hud, main._mini]:
		if c != null and c.visible:
			c.visible = false
			_hidden.append(c)
	var s: Dictionary = main.safe_insets()
	offset_left = s["l"] * 2.0
	offset_right = -s["r"] * 2.0
	if ResourceLoader.exists(PICS + id + ".png"):
		_pic = load(PICS + id + ".png")
	main.sfx.play("click")


func _process(dt: float) -> void:
	t += dt
	if t > GUARD:
		if Input.is_action_just_pressed("pause"):
			choose("")
			return
		if Input.is_action_just_pressed("interact") or Input.is_action_just_pressed("ui_accept"):
			choose("warped")
			return
		if main.pad_live and main._pad != null:
			for q in [["A", "warped"], ["X", "plain"], ["B", ""]]:
				if main._pad.pressed(q[0]):
					choose(q[1])
					return
	queue_redraw()


func _input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton or ev is InputEventScreenTouch:
		if ev.pressed and t > GUARD and (ev is InputEventScreenTouch or ev.button_index == MOUSE_BUTTON_LEFT):
			press(ev.position - position)
		get_viewport().set_input_as_handled()
	elif ev is InputEventScreenDrag:
		get_viewport().set_input_as_handled()


func press(p: Vector2) -> void:
	var two: Array = S.apart([warped, plain])
	for i in 2:
		if two[i].has_point(p):
			choose(["warped", "plain"][i])
			return
	if not panel.grow(12.0).has_point(p):
		choose("")


## "warped", "plain"; "": neither, he stays.
func choose(what: String) -> void:
	if main == null:
		return
	main.sfx.play("click")
	for c in _hidden:
		if is_instance_valid(c):
			c.visible = true
	if not _was_paused:
		get_tree().paused = false
		main._drop_held_clicks()
	main.talk = null
	visible = false
	get_parent().queue_free()
	if what != "":
		Warps.take(main, what == "warped")
		main.save_now()
	main = null
	if what != "" and chosen.is_valid():
		chosen.call()


func _draw() -> void:
	if main == null:
		return
	S.fit_to(size.y)
	draw_rect(Rect2(-position, size + Vector2(400, 200)), Color(S.HOLE, 0.5))
	var W: Dictionary = Warps.ALL[id]
	var w_ := str((main.portal.get("warp", {}) as Dictionary).get("word", ""))
	var w := minf(size.x - 24.0, 800.0 if S.LINE == 2 else 1040.0)
	var pw := 0.0 if _pic == null else (210.0 if w >= 760.0 else 170.0)
	var x0 := 20.0 + (pw + 22.0 if pw > 0.0 else 0.0)
	var room := w - x0 - 22.0
	var does: Array = S.wrap_even(Warps.text(id, "does", w_), room, S.LINE)
	var gives: Array = S.wrap_even(Warps.text(id, "gives", w_), room, S.LINE)
	var row := S.CAP + 8.0
	var high := 7.0 * S.LINE + 12.0 + 7.0 * S.BIG + 18.0 + does.size() * row + 14.0 + 7.0 * S.LINE + 10.0 + gives.size() * row
	high = maxf(high, pw)
	var h := 20.0 + high + 16.0 + S.TALL + 16.0
	panel = Rect2(roundf((size.x - w) / 2.0), roundf((size.y - h) / 2.0), w, h)
	S.panel(self, panel)
	var at := panel.position
	if pw > 0.0:
		var f := Rect2(at + Vector2(18, 20), Vector2(pw, high))
		S.slot(self, f, S.EDGE)
		# (as much of the picture as the window shows, two dots to one of its own)
		var in_ := f.grow(-3.0)
		var z := in_.size / 2.0
		draw_texture_rect_region(_pic, in_, Rect2(((_pic.get_size() - z) / 2.0).round(), z))
	var x := at.x + x0
	var y := at.y + 20.0
	S.text(self, Vector2(x, y), "FLOOR %d IS WARPED" % level, S.DIM, S.LINE)
	y += 7.0 * S.LINE + 12.0
	S.text(self, Vector2(x, y), str(W["name"]), S.TEXT, S.BIG)
	y += 7.0 * S.BIG + 18.0
	for l in does:
		S.text(self, Vector2(x, y), l, S.TEXT, S.LINE)
		y += row
	y += 14.0
	S.text(self, Vector2(x, y), "YOUR REWARD", S.GOLD, S.LINE)
	y += 7.0 * S.LINE + 10.0
	for l in gives:
		S.text(self, Vector2(x, y), l, S.TEXT, S.LINE)
		y += row
	var bw := roundf((w - 36.0 - 14.0) / 2.0)
	plain = Rect2(at.x + 18.0, panel.end.y - 16.0 - S.TALL, bw, S.TALL)
	warped = Rect2(plain.end.x + 14.0, plain.position.y, bw, S.TALL)
	S.button(self, plain, "GO TO THE PLAIN FLOOR")
	S.button(self, warped, "GO TO THE WARPED FLOOR", false, "pink")
