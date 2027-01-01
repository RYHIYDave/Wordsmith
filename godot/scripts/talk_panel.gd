## A TALK ONE TAPS THROUGH (town_talk.gd): who speaks, his picture and one line at a time in the game's plain letters, over the foot of the screen; the town
## held behind it. A tap anywhere (or E, Enter, a controller's button) goes on; SKIP ends it all.
extends Control

const S := preload("res://scripts/slate.gd")
## (nothing answers so long after it opens: the tap that opened it)
const GUARD := 0.3
var HIGH := 160.0
## how large his picture is
var LARGE := 3.0

var main
var town
var who := ""
var lines: Array = []
var at := 0
var t := 0.0
var then := Callable()
## (A CHOICE, burn_lesson.gd: the last line's buttons in place of NEXT and SKIP, the first the one that goes on; `chosen` is told which was pressed, and nothing else on the screen
## answers. Esc is the last of them)
var choices: Array = []
var chosen := Callable()
var _was_paused := false
var _hidden: Array = []
var _frame: Control
var _pic: Sprite2D
var _on := Rect2()
var _skip := Rect2()
## (for the check: where the last row of the line ends, where the row of dashes begins)
var foot := 0.0
var dashes := 0.0


static func open(m, T, who_: String, L: Array, then_ := Callable()) -> Control:
	var layer := CanvasLayer.new()
	layer.layer = 54
	layer.name = "TalkPanel"
	var p = load("res://scripts/talk_panel.gd").new()
	p.main = m
	p.town = T
	p.who = who_
	p.lines = L
	p.then = then_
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
	_frame = Control.new()
	_frame.clip_contents = true
	_frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_frame)
	_pic = Sprite2D.new()
	_pic.centered = false
	_pic.scale = Vector2(LARGE, LARGE)
	_frame.add_child(_pic)
	main.sfx.play("click")
	_show_him()


## He as he stands in town, looking up at one, large: the folk painted anew, or today's.
func _show_him() -> void:
	if town.folk != null and town.folk._who.has(who):
		var w: Dictionary = town.folk._who[who]
		var L: Array = w["lists"].get("look1", w["lists"].get("idle", w["lists"][w["list"]]))
		var fr: Array = w["frames"][int(L[posmod(int(t * 30.0), L.size())])]
		_pic.material = w["mat"]
		_pic.texture = w["sheet"]
		_pic.region_enabled = true
		_pic.region_rect = Rect2(fr[0], fr[1], fr[2], fr[3])
		_pic.offset = Vector2(fr[4], fr[5])
	else:
		var L: Array = town._folk_lists.get(who + ":sw", town._folk_lists.get(who + ":idle", []))
		if L.is_empty():
			return
		var f: Dictionary = town._folk_tex(L[posmod(int(t * town.FPS), L.size())])
		_pic.texture = f["tex"]
		_pic.offset = f["offset"]


func _process(dt: float) -> void:
	# (his town let go of under it: nobody to talk to)
	if not is_instance_valid(town):
		then = Callable()
		close()
		return
	t += dt
	_show_him()
	if t > GUARD:
		if Input.is_action_just_pressed("pause"):
			if _asks():
				_choose(choices[-1])
			else:
				_skip_on()
			return
		if Input.is_action_just_pressed("interact") or Input.is_action_just_pressed("ui_accept"):
			on()
			return
	queue_redraw()


func _input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_LEFT:
		if ev.pressed and t > GUARD:
			_press(ev.position)
		get_viewport().set_input_as_handled()
	elif ev is InputEventScreenTouch or ev is InputEventScreenDrag:
		# (A FINGER ON A PHONE: it is heard here before touch.gd, which would have made a mouse's press of it; so it goes on by itself:
		# every touch was swallowed here, and none answered)
		if ev is InputEventScreenTouch and ev.pressed and t > GUARD:
			_press(ev.position)
		get_viewport().set_input_as_handled()


## A press at `p`, the view's dots, a mouse's or a finger's: SKIP ends it, anywhere else goes on.
func _press(p: Vector2) -> void:
	if _asks():
		var two: Array = S.apart([_on, _skip])
		for i in choices.size():
			if two[i].has_point(p - position):
				_choose(choices[i])
				return
		return
	if S.spot(_skip).has_point(p - position):
		_skip_on()
	else:
		on()


## On to the next; after the last, done.
func _asks() -> bool:
	return not choices.is_empty() and at == lines.size() - 1


## SKIP: over; where he asks something at the end, on to the question.
func _skip_on() -> void:
	if choices.is_empty():
		close()
		return
	main.sfx.play("click")
	at = lines.size() - 1


func _choose(what: String) -> void:
	main.sfx.play("click")
	var tell := chosen
	close()
	if tell.is_valid():
		tell.call(what)


func on() -> void:
	if _asks():
		_choose(choices[0])
		return
	main.sfx.play("click")
	at += 1
	if at >= lines.size():
		close()


func close() -> void:
	if main == null:
		return
	at = lines.size()
	for c in _hidden:
		if is_instance_valid(c):
			c.visible = true
	if not _was_paused:
		get_tree().paused = false
		main._drop_held_clicks()
	main.talk = null
	visible = false
	get_parent().queue_free()
	var m = main
	main = null
	if then.is_valid():
		then.call()


func _draw() -> void:
	if main == null or at >= lines.size():
		return
	S.fit_to(size.y)
	var th: float = S.TALL
	HIGH = 160.0 if S.LINE == 2 else 214.0
	LARGE = 3.0 if S.LINE == 2 else 4.0
	_pic.scale = Vector2(LARGE, LARGE)
	draw_rect(Rect2(-position, size + Vector2(400, 200)), Color(S.HOLE, 0.34))
	var w := minf(size.x - 36.0, S.u(1240.0))
	# (a question is as high as its line wants, in letters no smaller)
	if _asks():
		HIGH = maxf(HIGH, 26.0 + S.STEP + S.lines_of(str(lines[at]), w - 42.0 * LARGE - S.u(150.0) - 72.0, S.LINE).size() * (S.CAP + 9.0) + 16.0)
	var r := Rect2(roundf((size.x - w) / 2.0), size.y - HIGH - 14.0, w, HIGH)
	S.panel(self, r, false)
	# his picture, in a window of its own at the left
	var f := Rect2(r.position + Vector2(12, 12), Vector2(42.0 * LARGE, HIGH - 24.0))
	S.slot(self, f)
	_frame.position = f.position + Vector2(3, 3)
	_frame.size = f.size - Vector2(6, 6)
	_pic.position = Vector2(roundf(_frame.size.x / 2.0) - 2.0, _frame.size.y - 180.0 / 4.0 * LARGE + 68.0 * LARGE)
	var x := f.end.x + 22.0
	# the buttons: SKIP, and the one that goes on
	var bw := S.u(150.0)
	_on = Rect2(r.end.x - bw - 14.0, r.end.y - th - 14.0, bw, th)
	_skip = Rect2(_on.position.x, r.position.y + 14.0, bw, th)
	if _asks():
		# (one over the other at the foot; one alone, the one that goes on)
		_skip = _on if choices.size() > 1 else Rect2()
		if choices.size() > 1:
			_on.position.y -= th + 14.0
			S.button(self, _skip, str(choices[1]))
		S.button(self, _on, str(choices[0]), false, "pink")
	else:
		S.button(self, _on, "OK" if at == lines.size() - 1 else "NEXT", false, "pink")
		S.button(self, _skip, "SKIP")
	S.text(self, Vector2(x, r.position.y + 17.0), who.to_upper(), S.CYAN, S.LINE)
	var room := _on.position.x - x - 24.0
	# (every line of one talk in one size: the larger where each of them goes in so)
	var n := S.HEAD
	var L: Array = S.lines_of(str(lines[at]), room, n)
	if _asks() or lines.any(func(q): return S.lines_of(str(q), room, S.HEAD).size() * (7.0 * S.HEAD + 9.0) - 9.0 > HIGH - 50.0 - S.STEP):
		n = S.LINE
		L = S.lines_of(str(lines[at]), room, n) if not _asks() else S.wrap_even(str(lines[at]), room, n)
	var y := r.position.y + 26.0 + S.STEP
	var step := 7.0 * n + 9.0
	# (so many rows that the last ran into the row of dashes under them: they begin a little higher and stand closer)
	if not _asks() and y + (L.size() - 1) * step + 7.0 * n > r.end.y - 28.0:
		y -= 4.0
		step = floorf((r.end.y - 28.0 - 7.0 * n - y) / (L.size() - 1))
	for l in L:
		S.text(self, Vector2(x, y), l, S.TEXT, n)
		foot = y + 7.0 * n
		y += step
	# (how far through it he is)
	dashes = r.end.y - 22.0
	for i in lines.size() if lines.size() > 1 else 0:
		draw_rect(Rect2(x + i * 16.0, r.end.y - 22.0, 9, 6), S.CYAN if i == at else S.EDGE)
