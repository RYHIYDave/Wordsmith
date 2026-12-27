## THE FIRST ROYAL CARD CALLS ONE TO THE STRANGER (the owner, 27 Dec 2026: “The Royal cards don't trigger any quest to bring them back to the gambler when you interact with them for the
## first time”). `--only=royallesson --royallesson=1` (check_royal_lesson.gd).
##   THE CARD (`take`, loot.gd _card_taken): the first one a player picks up, everything stands still, dark but the card (lesson_light.gd, as every lesson), shown large in its own light: whose it
##     is, what the stranger does with it, DONE. Never with another lesson, a scene or a panel: it waits (`_moment`) till they are over.
##   THE WAY TO HIM: right after it, and once each time he comes home, the line at the top for LINE seconds (guide.gd). In town the stranger has the mark the others have when they wait for one
##     (quest610.gd givers), and the finger comes down on him; the wordsmith, the Armourer and the mystic first: one mark at a time (`due`).
##   USED WITH THE MARK OVER HIM he opens on the cards at once (town.gd "royalcards"), and that is the end of it.
##   ONCE FOR EVERY PLAYER, not for every hero (main.gd talk_said, kept with the stash): CARD the large card seen, CALL the stranger's cards opened. Two keys: who held cards before there was
##     this has the line and the mark at his next homecoming, and the large card with the next one he picks up.
##   In the checks it is off unless `--royallesson=1` asks for it.
extends Control

const S := preload("res://scripts/slate.gd")
const Light := preload("res://scripts/lesson_light.gd")
const Items := preload("res://scripts/items_anew.gd")
const RoyalCards := preload("res://scripts/act3/royal_cards.gd")
const CARD := "royalCard"
const CALL := "royalCall"
## (seconds: the line; the card stands so long before it can be put away; what is touched answers; nothing hurts him after)
const LINE := 6.0
const BREATH := 0.34
const ANSWER := 0.38
const SPARED := 1.0
## (from the small line to DONE: the ring closing on it stays clear of the letters)
const UNDER := 36.0
const MOST := 3.0
const TELLS := "The stranger in town trades royal cards for gear. Two equal cards make a pair, and a pair already wins gear."

var main
## "" nothing; "in" it comes; "ask" DONE waited for; "answer" touched
var state := ""
var royal := ""
var t := 0.0
var ring_t := 0.0
## (for the pictures: its clocks stand)
var still := false
## (the card waiting for its moment, and how long the moment has been there)
var _waits := ""
var _calm := 0.0
var _flare := 0.0
var _dark := 0.0
var done_r := Rect2()
var card_r := Rect2()
## (every letter's place as last drawn, for the checks)
var texts: Array = []


static func on(m) -> bool:
	var a: String = m._arg("royallesson")
	if a != "":
		return a == "1"
	return m._arg("only") == "" and m._arg("shots") == ""


func up() -> bool:
	return state != ""


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	process_mode = Node.PROCESS_MODE_ALWAYS
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	# (after the potion's: hurt in the same moment, that one first)
	process_priority = 1001
	visible = false


## Whether the player this is may be told at all: the portal run's own hero, no test, no day's level.
static func _his(m) -> bool:
	return on(m) and m.PortalRun.on() and m.PortalRun._his(m) and m.loot != null


static func holds(m) -> bool:
	return RoyalCards.ROYALS.any(func(r): return RoyalCards.held(m.loot.cards, r) > 0)


## The stranger waits for him with the mark: a card held, his cards' page never opened for this player, and nobody before him (`others`: who else has a mark now).
static func due(m, others: Array) -> bool:
	return _his(m) and not m.talk_said.has(CALL) and holds(m) and others.is_empty()


## His cards' page has been opened: never again, for whoever plays.
static func seen(m) -> void:
	if not _his(m) or m.talk_said.has(CALL):
		return
	m.talk_said[CALL] = [1]
	m.guide.royal_t = 0.0
	m.save_now()


## (loot.gd) A royal's card picked up.
func take(r: String) -> void:
	if _his(main) and not main.talk_said.has(CARD) and _waits == "" and state == "":
		_waits = r
		_calm = 0.0


## Nothing else has the screen.
func _moment() -> bool:
	var h = main.hero
	if h == null or not h.alive or get_tree().paused or main.lesson_up() or main._going or main._title != null or main._cards != null or main.fanfare != null or main._inv.visible \
			or main._mini.open != "" or main._mini._resume_at >= 0 or main.talk_up() or main.has_node("DailyPanel") or main.has_node("TalkPanel") or (main._revive != null and main._revive.up()):
		return false
	if main._hud.words != "" or (main._speech != null and not main._speech.talk_line.is_empty()):
		return false
	return not (h.scene_on or h.scene_pace > 0.0 or not main._hud.card.is_empty() or not main._hud.floor_card.is_empty() or main._hud.boss_ends() or (main.ahead != null and main.ahead.going))


func _process(dt: float) -> void:
	if main == null or main.hero == null:
		return
	if state == "":
		if _waits != "":
			_calm = _calm + dt if _moment() else 0.0
			if _calm > 0.12:
				begin(_waits)
		return
	dt = 0.0 if still else minf(dt / maxf(0.01, Engine.time_scale), 0.1)
	t += dt
	_flare = maxf(0.0, _flare - dt)
	_dark = minf(1.0, _dark + dt / Light.COMES)
	match state:
		"in":
			if t >= BREATH:
				state = "ask"
				t = 0.0
		"ask":
			ring_t += dt
			if main.pad_live and main._pad != null:
				if main._pad.pressed("A") or main._pad.pressed("B"):
					touch()
			elif t > 0.1 and ["interact", "ui_accept", "pause"].any(func(a): return Input.is_action_just_pressed(a)):
				touch()
		"answer":
			if t >= ANSWER:
				_over()
				return
	_others(1.0 - _dark)
	queue_redraw()


func begin(r: String) -> void:
	_waits = ""
	royal = r
	state = "in"
	t = 0.0
	ring_t = 0.0
	_dark = 0.0
	_flare = 0.0
	get_tree().paused = true
	main._drop_held_clicks()
	if main._touch != null:
		main._touch.drop_all()
	if main._pad != null:
		main._pad._let_go(main.hero)
	main.hero.hands_off()
	main.sfx.process_mode = Node.PROCESS_MODE_ALWAYS
	main.loot.sfx.play("rare")
	visible = true
	queue_redraw()


func touch() -> void:
	if state != "ask":
		return
	main.loot.sfx.play("click")
	state = "answer"
	t = 0.0


func _over() -> void:
	state = ""
	visible = false
	_others(1.0)
	main.talk_said[CARD] = [1]
	if not main.talk_said.has(CALL):
		main.guide.royal = royal
		main.guide.royal_t = LINE
	main.hero.scene_after = maxf(main.hero.scene_after, SPARED)
	main._drop_held_clicks()
	main.sfx.process_mode = Node.PROCESS_MODE_INHERIT
	get_tree().paused = false
	main.save_now()


func _others(a: float) -> void:
	main._hud.modulate.a = a
	main._mini.modulate.a = a * (main._hud.stage if main._mini.open == "" else 1.0)


# --- the finger ---

func _input(e: InputEvent) -> void:
	if state == "" or main == null:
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
	if S.spot(done_r).grow(12.0).has_point(p):
		touch()
	elif state == "ask":
		_flare = Light.FLARE


# --- what is seen ---

static func name_of(m, r: String) -> String:
	return str(m.loot.royal["names"][r]["one"])


func _draw() -> void:
	if state == "":
		return
	texts = []
	var all := Rect2(-position, get_viewport_rect().size)
	S.fit_to(all.size.y)
	Light.dark(self, all, [], _dark)
	# (a little darker than where there is something to touch: the letters stand on it by themselves)
	Light.dark(self, all, [], _dark * 0.5)
	var big: Array = Items.large("card:" + royal)
	if big.is_empty():
		return
	var src: Rect2 = big[1]
	var title := "THE %s'S CARD" % name_of(main, royal).to_upper()
	var wide := minf(size.x - 48.0, 620.0 if S.LINE == 2 else 860.0)
	var n := S.fit(title, wide, [S.BIG, S.HEAD])
	var small: Array = S.wrap_even(TELLS, wide, S.LINE)
	var under := 30.0 + 7.0 * n + 14.0 + small.size() * (S.CAP + 7.0) + UNDER + S.TALL
	# (in whole multiples of its own dots, three at the most: larger, its picture is coarse beside the rest)
	var k := clampf(floorf((size.y - 44.0 - under) / src.size.y), 1.0, MOST)
	var z := src.size * k
	var mid := roundf(size.x / 2.0)
	var y := roundf((size.y - z.y - under) / 2.0)
	card_r = Rect2(mid - roundf(z.x / 2.0), y, z.x, z.y)
	# (its light, the friend's cyan, in flat steps close round it, breathing)
	var br := 3.0 * sin(ring_t * 2.4)
	for i in 5:
		S.cut(self, card_r.grow(5.0 + br + i * 6.0), Color(S.CYAN, 0.06 * _dark), 7.0 + i * 4.0)
	# (it comes up a little way as it appears)
	var come := 1.0 - smoothstep(0.0, BREATH, t) if state == "in" else 0.0
	draw_texture_rect_region(big[0], Rect2(card_r.position + Vector2(0, roundf(24.0 * come)), z), src, Color(1, 1, 1, _dark))
	y += z.y + 30.0
	_say(Vector2(mid, y), title, Color(S.TEXT, _dark), n)
	y += 7.0 * n + 14.0
	for l in small:
		_say(Vector2(mid, y), l, Color(S.TEXT, _dark), S.LINE)
		y += S.CAP + 7.0
	y += UNDER
	var bw := S.u(190.0)
	done_r = Rect2(mid - roundf(bw / 2.0), y, bw, S.TALL)
	if state == "in":
		return
	S.button(self, done_r, "DONE", false, "pink")
	if state == "ask":
		var q := Light.round_at(ring_t)
		Light.ring(self, done_r, q, 1.0, 26.0)
		Light.flare(self, done_r, _flare)
		if Light.fingers(main):
			Light.finger(self, main._hud, done_r, q)
	else:
		var a := clampf(t / ANSWER, 0.0, 1.0)
		S.cut(self, done_r, Color(1, 1, 1, 0.55 * (1.0 - smoothstep(0.0, 0.5, a))), 4.0)
		Light.round_it(self, done_r, 4.0 + 18.0 * smoothstep(0.0, 1.0, a), 5.0, Color(S.CYAN, 1.0 - a))


func _say(at: Vector2, s: String, c: Color, n: int) -> void:
	var w := S.width(s, n)
	texts.append([s, Rect2(at.x - w / 2.0, at.y, w, 7.0 * n)])
	S.text(self, at, s, c, n, "c", true)

