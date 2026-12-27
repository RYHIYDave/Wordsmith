## A LESSON, WHAT ALL OF THEM SHARE (burn_lesson.gd at the armourer, word_lesson.gd and meld_lesson.gd at the wordsmith, hand_lesson.gd at the stranger; 27 Dec 2026: “Make sure the wordsmith quest after
## level 1 and the melding quest works the same as the crafting quest”). The one who teaches has a mark over his head; used, he talks and ASKS (`_talk`): SHOW ME or NOT NOW.
##   NOT NOW: he asks again once another level is won, ASKS times at the most (main.gd talk_said, the player's: `later`, `refused`).
##   SHOW ME: everything stands still and is dark but ONE THING (lesson_light.gd). A ring closes on it, the finger comes down on it, and a plate right beside it says large what to do,
##   small what happens, and how far one is. What is touched answers first (ANSWER), then a breath (BREATH), then the next ring. A touch anywhere else only makes the ring flare.
##   SKIP, always in the same place, ends it. The last step tells WHAT CAME OF IT, with DONE. The screens under it are the game's own, their presses made by the lesson.
##   Its steps are named, `seq`; each lesson says where its things are (`thing`, `parts`), what it says (`line`, `tells`), and what a touch does (`_at_once`, `_then`).
extends Control

const S := preload("res://scripts/slate.gd")
const Light := preload("res://scripts/lesson_light.gd")
const Words := preload("res://scripts/words.gd")
const Iso := preload("res://scripts/iso.gd")
const Items := preload("res://scripts/items_anew.gd")

## (between a plate's letters and the button on it, dots: the ring goes round that)
const GAP := 34.0
## (seconds: what is given flies to the backpack; what is touched answers; the breath between two steps)
const FLIES := 0.8
const ANSWER := 0.38
const BREATH := 0.34
## (he asks so often, no oftener)
const ASKS := 3

var main
## 0 nothing; 1 to the last of `seq`; `phase`: "give" what is given on its way, "in" the breath before a step, "ask" it is waited for, "answer" it has been touched
var step := 0
var phase := ""
var seq: Array = []
var t := 0.0
var ring_t := 0.0
## (for the pictures: its clocks stand)
var still := false
var word := ""
var _flare := 0.0
var _dark := 0.0
var _hit := ""
var _from := Vector2.ZERO
var _offered := ""
## (since what came of it stands there)
var _since := 9.0
## (where the things are as last drawn, this screen's dots: for the presses and the checks)
var plate := Rect2()
var skip_r := Rect2()
var next_r := Rect2()
var done_r := Rect2()
var panel_r := Rect2()


func up() -> bool:
	return step > 0


func what() -> String:
	return str(seq[step - 1]) if step > 0 and step <= seq.size() else ""


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	process_mode = Node.PROCESS_MODE_ALWAYS
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	process_priority = 1000
	visible = false


# --- what each lesson says of itself ---

## Who teaches; the key NOT NOW is kept by.
var who := "wordsmith"
var no_key := ""


## The one thing to touch, this screen's dots.
func thing() -> Rect2:
	if not parts().is_empty():
		return parts()[0][1]
	return next_r if what() == "next" else done_r


## Where a step has more than one thing to touch: [[name, rect], ...], the first the one the finger shows.
func parts() -> Array:
	return []


## What is lit.
func holes() -> Array:
	if step == seq.size():
		return []
	var P := parts()
	return [thing().grow(3.0)] if P.is_empty() else P.map(func(q): return (q[1] as Rect2).grow(4.0))


## What to do, large. EVERY LINE NAMES THE THING AND SAYS WHAT HAPPENS TO IT (27 Dec 2026: “don’t just say “these” say modifiers.  Describe what is happening.”): ENERGY is what is
## inside a rune ("power" would be read for the rune POWER), MODIFIER what gear carries, IMBUE what a rune does to it, EFFECT what a word does to an attack.
func line() -> String:
	return ""


## What happens then, small under it; "\n" a new row.
func tells() -> String:
	return ""


## Where the plate may stand, the first that has the room: "left", "right", "over", "under" what is lit, or, where none of them has it, at the screen's "foot"; `_by` what it stands beside, how far from it, and the room there is.
func sides() -> Array:
	return ["left", "right", "over", "under"]


func _by(_side: String, lit: Rect2, room: Rect2) -> Array:
	return [lit, 30.0, room]


## What is given has come to the backpack.
func _given() -> void:
	pass


## Before the last step is asked for: whether something still goes on (the lesson moves it on itself).
func _goes_on() -> bool:
	return false


## Touched: at once, and once it has answered.
func _at_once(_what: String) -> void:
	main.loot.sfx.play("click")


func _then(_what: String) -> void:
	pass


## SKIP pressed.
func _skipped() -> void:
	pass


## What is seen besides; what came of it, for the last step; what is given, on its way (`k` 0 to 1).
func _more_seen(_hs: Array) -> void:
	pass


func _end(_all: Rect2) -> void:
	pass


func _flies(_at: Vector2, _big: float, _k: float) -> void:
	pass


# --- he asks ---

## Whether NOT NOW still holds: said on this level, or ASKS times.
static func refused(main_, key: String) -> bool:
	var no: Array = main_.talk_said.get(key, [])
	if no.is_empty():
		return false
	return int(no[0]) >= ASKS or (str(no[1]) == str(main_.run_seed) and int(main_.loot.cleared) <= int(no[2]))


## NOT NOW for good.
static func never(main_, key: String) -> bool:
	return int((main_.talk_said.get(key, [0]) as Array)[0]) >= ASKS


func _talk(lines: Array, buttons: Array, then: Callable) -> void:
	var p = preload("res://scripts/talk_panel.gd").open(main, main.town, who, lines, Callable())
	p.choices = buttons
	p.chosen = then


func later() -> void:
	var no: Array = main.talk_said.get(no_key, [])
	main.talk_said[no_key] = [(int(no[0]) if not no.is_empty() else 0) + 1, str(main.run_seed), int(main.loot.cleared)]
	main.save_now()


## Everything held, and the first step.
func _hold(how := "give") -> void:
	main.save_now()
	main.loot.sfx.play("rare")
	_offered = main.loot.offered
	main.loot.offered = ""
	main.loot.offer = ""
	_from = _his_hand()
	get_tree().paused = true
	main._drop_held_clicks()
	if main._touch != null:
		main._touch.drop_all()
	if main._pad != null:
		main._pad._let_go(main.hero)
	main.hero.hands_off()
	main.sfx.process_mode = Node.PROCESS_MODE_ALWAYS
	_dark = 0.0
	visible = true
	_go(1, how)


func _his_hand() -> Vector2:
	var at = main._speech._where(main.town, who) if main._speech != null else null
	var cam := get_viewport().get_camera_2d()
	if at == null or cam == null:
		return get_viewport_rect().size / 2.0 - position
	return Iso.to_screen(at.x, at.y) - Vector2(0, 50) - (cam.get_screen_center_position() - get_viewport_rect().size / 2.0) - position


# --- its steps ---

func _go(n: int, how := "in") -> void:
	step = n
	phase = how
	t = 0.0
	ring_t = 0.0
	_flare = 0.0
	_hit = ""


func _process(dt: float) -> void:
	if step == 0 or main == null:
		return
	dt = 0.0 if still else minf(dt / maxf(0.01, Engine.time_scale), 0.1)
	t += dt
	_since += dt
	_flare = maxf(0.0, _flare - dt)
	_dark = minf(1.0, _dark + dt / Light.COMES)
	_moves(dt)
	match phase:
		"give":
			if t >= FLIES:
				main.loot.sfx.play("equip", -4.0)
				_given()
				_go(1)
		"in":
			if step == seq.size() and _goes_on():
				pass
			elif t >= BREATH:
				phase = "ask"
				t = 0.0
				main.loot.sfx.play_new("tut_step", -2.0)
		"ask":
			ring_t += dt
			if main.pad_live and main._pad != null:
				if main._pad.pressed("A"):
					touch(_first())
				elif main._pad.pressed("B"):
					touch(_back())
			elif t > 0.1:
				if Input.is_action_just_pressed("interact") or Input.is_action_just_pressed("ui_accept"):
					touch(_first())
				elif Input.is_action_just_pressed("pause"):
					touch(_back())
		"answer":
			if t >= ANSWER:
				_then(_hit)
	queue_redraw()


func _moves(_dt: float) -> void:
	pass


## What the step waits for; what stands back from it.
func _first() -> String:
	return str(parts()[0][0]) if not parts().is_empty() else what()


func _back() -> String:
	return "done" if step == seq.size() else "skip"


## `it` touched: one of the step's things, or "skip"; anything else, the ring flares.
func touch(it: String) -> void:
	if phase == "answer" or phase == "give":
		return
	if it == "skip" and step < seq.size():
		if step == seq.size() - 1 and phase == "in" and _no_way_back():
			return
		main.loot.sfx.play("click")
		_skipped()
		_over()
		return
	if phase != "ask":
		return
	if not ([what()] if parts().is_empty() else parts().map(func(q): return q[0])).has(it):
		_flare = Light.FLARE
		return
	_hit = it
	phase = "answer"
	t = 0.0
	_at_once(it)


func _no_way_back() -> bool:
	return false


static func _n(x) -> String:
	return "%d" % roundi(x) if absf(float(x) - roundf(x)) < 0.05 else "%.1f" % float(x)


## How many places a hit is shown with, before and after: the fewest that tell both its least and its most apart (one that stands still but for the other); -1 it is the same.
static func _places(a: Array, b: Array) -> int:
	var moved := [0, 1].filter(func(e): return absf(float(a[e]) - float(b[e])) > 0.0001)
	if moved.is_empty():
		return -1
	for p in 2:
		if moved.all(func(e): return "%.*f" % [p, a[e]] != "%.*f" % [p, b[e]]):
			return p
	return 2


## Two hits as they are read, before and after: [text, text], the fewest places that tell them apart; [] the same.
static func _hits(a: Array, b: Array) -> Array:
	var p := _places(a, b)
	if p < 0:
		return []
	var out: Array = []
	for v in [a, b]:
		var ends: Array = v.map(func(x): return "%.*f" % [p, x] if p > 0 else "%d" % maxi(1, roundi(x)))
		out.append(ends[0] if ends[0] == ends[1] else ends[0] + "-" + ends[1])
	return out


## Over: he is where he was, in town, nothing open.
func _over() -> void:
	step = 0
	phase = ""
	visible = false
	main.sfx.process_mode = Node.PROCESS_MODE_INHERIT
	if main._inv.visible:
		main._inv.toggle()
	main.loot.offered = _offered
	get_tree().paused = false
	main._drop_held_clicks()
	main.save_now()


# --- the finger ---

func _input(e: InputEvent) -> void:
	if step == 0 or main == null:
		return
	if e is InputEventScreenTouch:
		if e.pressed:
			main._touch.on = true
			_press(e.position - position)
	elif e is InputEventMouseButton:
		if e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
			_press(e.position - position)
	elif not (e is InputEventMouseMotion or e is InputEventScreenDrag):
		return
	get_viewport().set_input_as_handled()


func _press(p: Vector2) -> void:
	if S.spot(skip_r).has_point(p):
		touch("skip")
		return
	var P := parts()
	if not P.is_empty():
		# (beside one another: each its own, what lies between them shared)
		var rs: Array = S.apart(P.map(func(q): return q[1]))
		for i in P.size():
			if rs[i].has_point(p):
				touch(P[i][0])
				return
		touch("-")
		return
	var r := thing()
	touch(what() if r.has_area() and r.grow(roundf(S.THUMB / 2.0) if not what() in ["next", "done"] else 12.0).has_point(p) else "-")


# --- where things are ---

func _of(r: Rect2) -> Rect2:
	return Rect2(main._inv._to_screen(r.position), r.size)


func rune_name(w := "") -> String:
	return str(Words.word(w if w != "" else word)["name"]).to_upper()


# --- what is seen ---

func _draw() -> void:
	if step == 0:
		return
	var all := Rect2(-position, get_viewport_rect().size)
	S.fit_to(all.size.y)
	next_r = Rect2()
	done_r = Rect2()
	plate = Rect2()
	if phase == "give":
		Light.dark(self, all, [], _dark)
		_flight()
		return
	if step == seq.size():
		skip_r = Rect2()
		_last(all)
		return
	# (the thing lies open to the light: before it is asked for not yet, once it has answered still a moment)
	var open := 1.0
	if phase == "in":
		open = smoothstep(BREATH * 0.45, BREATH, t)
	elif phase == "answer":
		open = 1.0 - smoothstep(ANSWER * 0.75, ANSWER, t)
	var hs := holes()
	Light.dark(self, all, hs, _dark)
	for h in hs:
		Light.dark(self, h, [], (1.0 - open) * _dark)
	if phase != "in":
		_more_seen(hs)
		_plate(hs, all)
	_skip()
	var P := parts()
	if phase == "answer":
		for q in P:
			if q[0] == _hit:
				_answers(q[1])
				return
		_answers(thing())
		return
	var r: Rect2 = P[0][1] if not P.is_empty() else thing()
	if not r.has_area():
		return
	if phase == "ask":
		var q := Light.round_at(ring_t)
		# (NEXT is on the plate itself: the ring over it, from no farther than its letters)
		if what() != "next":
			Light.ring(self, r, q)
			Light.flare(self, r, _flare)
			# (the plate over the ring where it is widest: its letters stay whole)
			_more_seen(hs)
			_plate(hs, all)
		else:
			Light.ring(self, r, q, 1.0, 26.0)
			Light.flare(self, r, _flare)
		if Light.fingers(main):
			Light.finger(self, main._hud, r, q)


func _last(all: Rect2) -> void:
	Light.dark(self, all, [], _dark)
	_end(all)


## What was touched: lit up, and a bright line going out from it.
func _answers(r: Rect2) -> void:
	var k := clampf(t / ANSWER, 0.0, 1.0)
	S.cut(self, r, Color(1, 1, 1, 0.55 * (1.0 - smoothstep(0.0, 0.5, k))), 4.0)
	Light.round_it(self, r, 4.0 + 18.0 * smoothstep(0.0, 1.0, k), 5.0, Color(S.CYAN, 1.0 - k))


## SKIP: at the top, left of the middle, on every step the same.
func _skip() -> void:
	var w := S.u(110.0)
	skip_r = Rect2(roundf(size.x / 2.0) - 14.0 - w, 12.0, w, S.TALL)
	S.button(self, skip_r, "SKIP")


## The step's lines as they go into `free` dots: {large: rows, small: rows, size: the plate's}. The letters are always the same; what does not fit takes another row.
func _sized(free: float) -> Dictionary:
	var go: float = S.width("NEXT", S.LINE) + 44.0 if what() == "next" else 0.0
	var wide: float = free - 32.0 - (go + GAP if go > 0.0 else 0.0)
	var large: Array = S.wrap_even(line(), wide, S.HEAD)
	var w := 0.0
	for l in large:
		w = maxf(w, S.width(l, S.HEAD))
	var small: Array = []
	for part in tells().split("\n", false):
		small += S.wrap_even(part, minf(wide, maxf(w, 330.0 if S.LINE == 2 else 480.0)), S.LINE)
	for l in small:
		w = maxf(w, S.width(l, S.LINE))
	var h := 13.0 + large.size() * (7.0 * S.HEAD + 6.0) + (small.size() * (S.CAP + 6.0) + 3.0 if not small.is_empty() else 0.0) + 4.0 + 7.0 * S.LOW + 12.0
	return {"large": large, "small": small, "go": go, "size": Vector2(w + 32.0 + (go + GAP if go > 0.0 else 0.0), h).ceil(), "fits": w <= wide + 0.5}


## The lines, and how far one is, on a plate right beside what is lit: to its left, to its right, over it or under it, wherever it goes in whole and lies on nothing lit.
func _plate(hs: Array, _all: Rect2) -> void:
	if hs.is_empty():
		return
	var lit: Rect2 = hs[0]
	for h in hs:
		lit = lit.merge(h)
	# (all the room there is, inside the phone's safe part)
	var room := Rect2(8.0, 8.0, size.x - 16.0, size.y - 16.0)
	var best: Dictionary = {}
	for side in sides():
		var q0 := _by(side, lit, room)
		var by: Rect2 = q0[0]
		var out: float = q0[1]
		var here: Rect2 = q0[2]
		var free: float = {"left": by.position.x - out - here.position.x, "right": here.end.x - by.end.x - out}.get(side, here.size.x)
		if free < 200.0:
			continue
		var q := _sized(free)
		var z: Vector2 = q["size"]
		var p := by.get_center() - z / 2.0
		match side:
			"left":
				p.x = by.position.x - out - z.x
			"right":
				p.x = by.end.x + out
			"over":
				p.y = by.position.y - out - z.y
			"under":
				p.y = by.end.y + out
			"foot":
				p.y = here.end.y - z.y
		if side in ["left", "right"]:
			p.y = clampf(p.y, here.position.y, here.end.y - z.y)
		else:
			p.x = clampf(p.x, here.position.x, here.end.x - z.x)
		var r := Rect2(p.round(), z)
		if q["fits"] and here.grow(1.0).encloses(r) and not r.intersects(skip_r.grow(5.0)) and not (hs + _kept_clear()).any(func(h): return r.intersects(h)):
			best = q
			plate = r
			break
	if best.is_empty():
		return
	S.panel(self, plate, false, S.DEEP)
	var x := plate.position.x + 16.0
	var y := plate.position.y + 13.0
	for l in best["large"]:
		S.text(self, Vector2(x, y), l, S.TEXT, S.HEAD)
		y += 7.0 * S.HEAD + 6.0
	if not (best["small"] as Array).is_empty():
		y += 3.0
		for l in best["small"]:
			S.text(self, Vector2(x, y), l, S.DIM, S.LINE)
			y += S.CAP + 6.0
	S.text(self, Vector2(x, y + 4.0), _count(), S.CYAN, S.LOW)
	if what() == "next":
		next_r = Rect2(plate.end.x - 18.0 - best["go"], plate.position.y + roundf((plate.size.y - S.TALL) / 2.0), best["go"], S.TALL)
		S.button(self, next_r, "NEXT", false, "pink")


## What else the plate may not lie on.
func _kept_clear() -> Array:
	return []


func _count() -> String:
	return "%d OF %d" % [step, seq.size()]


## What is given, on its way from his hand to the backpack.
func _flight() -> void:
	var to: Vector2 = main._hud._anew.pack_at().get_center()
	var k := smoothstep(0.12, 1.0, t / FLIES)
	var at := _from.lerp(to, k) - Vector2(0, 90.0 * sin(k * PI))
	_flies(at, 2.0 if k < 0.7 else lerpf(2.0, 1.0, (k - 0.7) / 0.3), k)


## A thing's picture `k` times as large, its middle at `mid`.
func _thing(it: Dictionary, mid: Vector2, k: float, mod := Color.WHITE) -> void:
	if it.is_empty():
		return
	var big: Array = Items.large(str(it["icon"]))
	var tex: Texture2D
	var src: Rect2
	if not big.is_empty():
		tex = big[0]
		src = big[1]
	else:
		var p: Dictionary = main.loot.pics.get(str(it["icon"]), {})
		if p.is_empty():
			return
		tex = main.loot.sheet
		src = p["rect"]
		k *= 54.0 / maxf(src.size.x, src.size.y)
	var z := src.size * k
	draw_texture_rect_region(tex, Rect2((mid - z / 2.0).round(), z), src, mod)


## WHAT CAME OF IT, on a panel in the middle: a picture at the left (`pic`, called with its frame), rows at the right, DONE. A row: [] a little air; [text, colour, size]; [text, colour, size, "new"] lit;
## ["nums", [name, before, after]]. `ready` false: DONE is not there yet; `least` rows' height the panel is made for at the least, so that it does not jump as they come.
func _panel(rows: Array, rim: Color, pic: Callable, ready := true, least := 0.0) -> void:
	var w := _panel_w()
	var pw := _pic_w()
	var h := 0.0
	for q in rows:
		h += 10.0 if q.is_empty() else (S.CAP + 9.0 if str(q[0]) == "nums" else 7.0 * int(q[2]) + 9.0)
	var foot := S.TALL + 28.0
	var full := maxf(pw + 28.0, h + 34.0)
	full = maxf(full, least)
	panel_r = Rect2(roundf((size.x - w) / 2.0), roundf((size.y - full - foot) / 2.0), w, full + foot)
	S.panel(self, panel_r, false)
	var f := Rect2(panel_r.position + Vector2(16, 16), Vector2(pw, pw))
	S.slot(self, f, rim)
	pic.call(f)
	var x := panel_r.position.x + pw + 38.0
	var y := panel_r.position.y + 20.0
	for q in rows:
		if q.is_empty():
			y += 10.0
			continue
		if str(q[0]) == "nums":
			var n: Array = q[1]
			var at := x + (S.text(self, Vector2(x, y), str(n[0]), S.DIM, S.LINE) + 14.0 if str(n[0]) != "" else 0.0)
			at += S.text(self, Vector2(at, y), str(n[1]), S.TEXT, S.LINE) + 10.0
			# (an arrow of the menus' own dots)
			for i in 5:
				draw_rect(Rect2(at + i * 2.0, y + 2.0 + i, 2.0, 10.0 - 2.0 * i), S.CYAN)
			S.text(self, Vector2(at + 20.0, y), str(n[2]), S.CYAN, S.LINE)
			y += S.CAP + 9.0
			continue
		if q.size() > 3:
			# (its new line lit)
			S.cut(self, Rect2(x - 7.0, y - 5.0, S.width(str(q[0]), int(q[2])) + 14.0, 7.0 * int(q[2]) + 10.0), Color(S.SUNK, 0.75 + 0.25 * sin(t * 5.0)), 3.0)
		S.text(self, Vector2(x, y), str(q[0]), q[1], int(q[2]))
		y += 7.0 * int(q[2]) + 9.0
	S.text(self, Vector2(panel_r.position.x + 18.0, panel_r.end.y - 14.0 - S.TALL + roundf((S.TALL - 7.0 * S.LOW) / 2.0)), _count(), S.CYAN, S.LOW)
	if not ready:
		return
	var bw := S.u(190.0)
	done_r = Rect2(panel_r.end.x - 16.0 - bw, panel_r.end.y - 14.0 - S.TALL, bw, S.TALL)
	S.button(self, done_r, "DONE", false, "pink")
	if phase == "ask":
		var q := Light.round_at(ring_t)
		Light.ring(self, done_r, q)
		Light.flare(self, done_r, _flare)
		if Light.fingers(main):
			Light.finger(self, main._hud, done_r, q)
	elif phase == "answer":
		_answers(done_r)


func _panel_w() -> float:
	return minf(size.x - 24.0, 720.0 if S.LINE == 2 else 960.0)


func _pic_w() -> float:
	return 190.0 if size.x >= 700.0 else 130.0


## How wide the rows' letters may be.
func _room() -> float:
	return _panel_w() - _pic_w() - 56.0


func _wrapped(rows: Array, s: String, c: Color, lit := false) -> void:
	for l in S.wrap(s, _room()):
		rows.append([l, c, S.LINE, "new"] if lit else [l, c, S.LINE])


func _headed(rows: Array, s: String, c: Color) -> void:
	rows.append([s, c, S.fit(s, _room(), [S.HEAD, S.LINE])])


## A number before and after, its name and its numbers on one row, or, where they are too long for one, the numbers on the next.
func _number(rows: Array, q: Array) -> void:
	var nums: float = S.width(str(q[1]), S.LINE) + S.width(str(q[2]), S.LINE) + 30.0
	if S.width(str(q[0]), S.LINE) + 14.0 + nums <= _room():
		rows.append(["nums", q])
		return
	_wrapped(rows, str(q[0]), S.DIM)
	rows.append(["nums", ["", q[1], q[2]]])


## A rune taken up, gear won: white hot, a ring of its colour (`c`, else the word's) going out.
func _flash(f: Rect2, c = null) -> void:
	if _since >= 0.7:
		return
	var k := _since / 0.7
	S.cut(self, f.grow(-2.0), Color(1, 1, 1, 0.75 * (1.0 - smoothstep(0.0, 0.5, k))), 3.0)
	Light.round_it(self, Rect2(f.get_center() - Vector2(20, 20), Vector2(40, 40)), 90.0 * smoothstep(0.0, 1.0, k), 6.0, Color(c if c != null else main.loot.word_color(word), 1.0 - k))
