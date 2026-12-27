## THE SCREEN OVER THE GAME, drawn as the game's ui/hud.ts drawHud draws it, in its own letters (pixel_font.gd), colours and
## pictures (assets/hud: tools/godot_hud.ts), in game pixels (two picture pixels to one):
##   the LIFE GLOBE bottom left, the FLASK beside it with the level over it; the LUNGE's button bottom right with SPACE over
##   it; between them THE TWO ATTACKS written out on their plates as they read, each with its key over it and how soon it is
##   ready; his experience along the foot;
##   LEVEL UP and what E would do here, as buttons over the plates;
##   top left the place's name, his gold, the INVENTORY button (pink while a word waits for a place) with the rune of the
##   first word he holds and how many he holds beside it, the Master Rune-stone while he carries it; the BOSS'S BAR at the
##   top once he fights; the guide's PROMPT in its panel at the top; what has just happened, over the flask; and the boss's
##   name across the screen (ui/cards.ts).
##   THE MOVES AS THEY READ (hud.ts phrase, drawPhrase; the words set in them: loadout.gd): the words in front, the move's
##   name, the words behind after a small "of" and "and": FLAME STRIKE of POWER. Each word is written in its own colour
##   (art/icons.ts WORD_COLOR), or, where the two plates would not fit, drawn as its rune stone (the words behind first, then
##   all); every empty slot is a dark notch with a plus, glowing while a word he holds could go into it. A move whose words
##   have given it an element has its picture rimmed in that element's colour. THE LUNGE, a button, shows its words as pips
##   in their colours, those in front along its top and those behind along its foot, and its name with its words in the
##   small letters over it. (A move has the slots the hero's level and the lit ring give it: none before the ring; the
##   Whirlwind's from level 2 and the Lunge's from 5, when the game opens those moves. Here all three moves are shown from
##   the first, since the port lets him make them from the first.)
##   A MOVE'S CARD: under the pointer, a plate or the Lunge's button shows what the move does, words included: its name with
##   its words, and its lines (words.gd resolve). A press on one, out of a fight, opens the gear screen at that move.
##   WORD FOUND (hud.ts drawToast): the word just come by on its tile at the top of the screen for a moment, in the
##   prompt's place; a new player's first, large, with what a word is for.
## The small map and the pause button top right, the large map and the pause panel: minimap.gd.
## Not yet: the fight's own prompt lines.
extends Control

## (SWIPE+HOLD: swipe_hold.gd, its switch)
const SwipeHold := preload("res://scripts/swipe_hold.gd")
const Carved := preload("res://scripts/runes_carved.gd")
const SixPics := preload("res://scripts/heroes/six_pics.gd")
const Six := preload("res://scripts/heroes/six.gd")
## (SWIPE AND HOLD FOR EVERY HERO: aimed.gd, its switch)
const Aimed := preload("res://scripts/aimed.gd")
const Slate := preload("res://scripts/slate.gd")
var _anew = null  # hud_anew.gd
const PF := preload("res://scripts/pixel_font.gd")
## (TOOLTIP NUMBERS IN THEIR ATTRIBUTE'S COLOUR: the numbers of a move's card that grow with an attribute in its colour)
const AttrTint := preload("res://scripts/attr_tint.gd")
const ATTR_COLOR := {"str": Color("#e03c44"), "dex": Color("#84c84c"), "int": Color("#58a8f0")}
const Words := preload("res://scripts/words.gd")
## (LEVEL UP ON THE GEAR PAGE: its switch, inventory.gd LEVELUP_GEAR)
const Inv := preload("res://scripts/inventory.gd")
const DIR := "res://assets/hud/"

## A GIVER'S BOX NEVER UNDER THE QUEST'S BANNER (TALK_CLEAR, ON since 15 Dec 2026: shown its pictures and asked how the story is
## shown, his pick: “Both (Recommended)”, the ending's own card and this; `--talkclear=1` (or `0`) for a run: main.gd):
## while a quest giver's words are up in their box over their head (speech.gd talk_line), the banner at the top steps aside, and
## comes back as the box goes. (Not the box held below the banner: the box belongs over the one speaking, and the banner's line is
## the quest the giver is giving, said in the box itself.)
static var TALK_CLEAR := true

var main  # main.gd
var hero  # hero.gd
## (hud.ts HUSHED.color: the dark his words are written in while the Hush is on him)
const HUSHED := Color("#4a4658")
var loot  # loot.gd (may be null)
var words := ""
var words_frame := 0
## THE BOSS'S NAME ACROSS THE SCREEN (ui/cards.ts drawBossCard): {name, t, secs}, empty when none.
var card := {}
## (BOSS INTROS, boss_cine.gd: while a boss's entrance holds the screen, the screen's writing put away but for his name; off, as before)
var card_only := false
## THE FLOOR'S NAME ACROSS THE SCREEN (ui/cards.ts drawFloorCard): {name, level, t, secs}, empty when none.
var floor_card := {}

var _data := {}
var _tex: Texture2D
var T := {}  # ui/ui.ts THEME, as colours
var P := {}  # art/palette.ts P
var _t := 0.0
var _banner_key := ""
## (a film's: the INVENTORY button not drawn; never set by the game)
static var FILM_CLEAR := false
## (LEVEL UP ON THE GEAR PAGE: the count on the INVENTORY button's badge as last drawn, 0 for none)
var lv_badge := 0
var _banner_at := -9.0
## (where the two attacks' plates, the Lunge's button and the INVENTORY button were last drawn, in game pixels: a press on
## one of them; and, in shot mode, where the pointer is taken to be, null for the mouse itself)
var _plates: Array = []
## (the two attacks' plates one above the other: a narrow screen, hud.ts `stacked`)
var _stacked := false
## (hud.ts TOP_GLOBE_Y: with fingers the life globe is at the top left, this far down; NARROW_TOP: on a narrow screen, a phone held
## upright, where the prompt and the news of a word begin, under the map and the pause button)
const TOP_GLOBE_Y := 29.0
## THE BANNER CLEAR OF THE PLACE'S NAME (the bug hunt's second round, 25 Nov 2026: on floor 10 the quest's banner hid the last of
## "The Sunken Fen, Level 10"): where a long name runs under it, the banner drops below the name's line. On at his yes, 25 Nov 2026 ("1. Banner clear (Recommended)").
static var BANNER_CLEAR := true
const NARROW_TOP := 74.0
## (where the prompt or the news of a word ended this frame, 0 for none: on a narrow screen the messages go under it)
var _notice_end := 0.0
var _lunge := Rect2()
## THE FIRST LEVELS' MOMENT (hud.ts OPENING): the quick attack's plate slides over (`slide` s); the new plate opens out from its
## middle (`revealAt`, over `reveal`), with a flash, rings, rays and sparks in the friend's cyan and white (`flourish`, to `end`)
const OPEN_SLIDE := 0.45
const OPEN_REVEAL_AT := 0.3
const OPEN_REVEAL := 0.3
const OPEN_END := 1.8
## (what is drawn on: the HUD itself, or for a move opening out from its middle, the clipped layer over it: _wipe)
var _ci: CanvasItem
var _wipe: Control
var _over: Control
var _wipe_job := {}
var _flourishes: Array = []
var _inv_button := Rect2()
## (a film of a fight, check_eye_feast.gd: the hall's own name over it, no INVENTORY button)
static var filmed := false
## (the line at the top as last drawn: read by the checks, check_quest_flicker.gd)
var shown_banner := {}
## (SKIP under the banner, where its lesson may be skipped: guide.gd `skip`, THE FIRST BURN; game pixels, empty when not shown)
var _skip_button := Rect2()
var _skip_what := ""
## (a film alone: the INVENTORY button not drawn: check_amalgam_king.gd)
static var no_bag := false
## (the flask's slot, game pixels: pressed, it drinks)
var _flask := Rect2()
## (THE SKILL TREES: NEW TALENT, while a point waits to be spent: hud.ts; pressed, the gear screen on TALENTS)
var _talent_button := Rect2()
## LEVEL UP's button and the button of what E would do here (a townsperson's service, a waypoint, an altar...): pressed with a finger
## or the mouse, as I and E (his words, 29 Nov 2026, on his iPhone: “the button to level up or select someone in town is too small to
## tap”: they were drawn only, and small; with fingers now TOUCH_BUTTON_H tall and TOUCH_BUTTON_W wide at least)
var _level_button := Rect2()
var _use_button := Rect2()
const TOUCH_BUTTON_H := 22.0
const TOUCH_BUTTON_W := 96.0
## (THUMBS CLEAR, thumbs.gd: LEVEL UP's and NEW TALENT's top, under the INVENTORY button with fingers (TOP_GLOBE_Y + 19, 18 tall),
## clear of its glow)
const LEVEL_CLEAR_Y := TOP_GLOBE_Y + 19.0 + 18.0 + 6.0
const Thumbs := preload("res://scripts/thumbs.gd")
const Talents := preload("res://scripts/talents.gd")
var pointer = null


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	process_mode = Node.PROCESS_MODE_ALWAYS
	_ci = self
	# (a move opening: drawn on a layer cut to the middle of it that is open so far, and its flourish over that: hud.ts wipeOpen)
	_wipe = Control.new()
	_wipe.clip_contents = true
	_wipe.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_wipe.visible = false
	_wipe.draw.connect(_draw_wipe)
	add_child(_wipe)
	_over = Control.new()
	_over.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_over.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_over.draw.connect(_draw_over)
	add_child(_over)
	_data = JSON.parse_string(FileAccess.get_file_as_string(DIR + "hud.json"))
	_tex = load(preload("res://scripts/items_anew.gd").file(DIR + "hud.png"))
	# (THE 52 DESIGNED MELDS AND THE 11 LEVEL 2 RUNES, melds52.gd: their colours and names)
	var M52 := preload("res://scripts/melds52.gd")
	M52.add_hud(_data)
	# (THE WORDS THE PAID HEROES UNLOCK, class_words.gd, and THE CLASS MELDS, class_melds.gd, their switches on: their colours and names)
	preload("res://scripts/class_words.gd").add_hud(_data)
	preload("res://scripts/class_melds.gd").add_hud(_data)
	# (and every rune, carved: runes_carved.gd)
	_tex = Carved.stones(_tex, func(id, r): _data["pics"]["word:" + id] = [r.position.x, r.position.y, r.size.x, r.size.y, Carved.FOOT.x, Carved.FOOT.y])
	for k in _data["theme"]:
		T[k] = Color(_data["theme"][k])
	for k in _data["palette"]:
		var v = _data["palette"][k]
		if v is String and v.begins_with("#"):
			P[k] = Color(v)


## (THE PORTAL RUN, portal_town.gd: the wheel at its work, a hero's first minute) All of this, the map and the names over heads away in 0.2 s and back as
## fast; only the name of the place stays, on a sheet of its own.
const STAGE := 0.2
var stage := 1.0
## (how far down what stands in the left corner reaches, the screen's dots)
var corner_end := 172.0
## (where the moves at the foot begin, the same dots; under 0: not told)
var foot_top := -1.0
## (the lines at the left as they stand now, the view's dots: hud_anew.gd _wrote)
var written: Array = []
var _card_ci: Control
func _stage_step(dt: float) -> void:
	if main == null or not main.PortalRun.on():
		return
	if _card_ci == null:
		_card_ci = Control.new()
		_card_ci.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		_card_ci.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_card_ci.draw.connect(func() -> void:
			if not card_only and card.is_empty() and not floor_card.is_empty() and hero != null:
				_ci = _card_ci
				if Slate.ON and _anew != null:
					_anew._floor_card()
				elif not Slate.ON:
					_card_ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
					_floor_card(floorf(size.x / 2.0), floorf(size.y / 2.0))
				_ci = self
			_first_hint())
		add_child(_card_ci)
	_card_ci.queue_redraw()
	stage = move_toward(stage, 0.0 if main.town_bare() else 1.0, minf(dt, 0.1) / STAGE)
	self_modulate.a = stage
	_wipe.modulate.a = stage
	_over.modulate.a = stage
	if main._mini != null:
		main._mini.modulate.a = stage if main._mini.open == "" else 1.0
	if main.town != null and is_instance_valid(main.town):
		main.town._names.modulate.a = stage
	if main.quest610 != null and main.quest610.get("_marks") != null:
		main.quest610._marks.modulate.a = stage


## A hero's first steps: with a finger, a touch shown on the portal's wheel, over and over, and what to do under it; else how to walk.
func _first_hint() -> void:
	if main == null or main.town == null or not is_instance_valid(main.town) or main.town.way_out == null:
		return
	var s: String = main.town.way_out.hint()
	if s == "":
		return
	var c := _card_ci
	c.draw_set_transform(Vector2.ZERO)
	var view := get_viewport_rect().size
	var mid := Vector2(roundf(view.x * 0.17), roundf(view.y * 0.6)) - position
	if _touching():
		mid = (main.town.way_out.on_screen().get_center() - position).clamp(Vector2(120, 120), view - Vector2(120, 130))
		# (the finger comes down on it, a ring goes out from there, and it is lifted)
		var k := fmod(_t * 0.7, 1.0)
		var down := smoothstep(0.0, 0.25, k)
		var a := minf(1.0, k / 0.1) if k < 0.7 else maxf(0.0, (0.85 - k) / 0.15)
		if k > 0.25:
			var out := (k - 0.25) / 0.6
			var r := 26.0 + 40.0 * minf(1.0, out)
			_dots_disc(c, mid, r, Color(Slate.CYAN, clampf(1.0 - out, 0.0, 1.0)), r - 6.0)
		_dots_disc(c, mid + Vector2(0, 26.0 * (1.0 - down)), 30.0, Color(P["ink"], 0.6 * a))
		_dots_disc(c, mid + Vector2(0, 26.0 * (1.0 - down)), 26.0 if k < 0.25 else 22.0, Color(P["white"], a))
	Slate.text(c, mid + Vector2(0, 74), s, Slate.TEXT, Slate.LINE, "c", true)


## A disc in the game's own dots, four of the screen's; with `hole`, a ring.
func _dots_disc(c: CanvasItem, mid: Vector2, r: float, col: Color, hole := 0.0) -> void:
	var m := (mid / 4.0).round() * 4.0
	var n := ceili(r / 4.0)
	for y in range(-n, n + 1):
		var from := 99
		for x in range(-n, n + 2):
			var d := Vector2(x * 4.0, y * 4.0).length()
			var lies: bool = d <= r and d >= hole
			if lies and from == 99:
				from = x
			elif not lies and from != 99:
				c.draw_rect(Rect2(m + Vector2(from * 4.0, y * 4.0), Vector2((x - from) * 4.0, 4.0)), col)
				from = 99


func _process(dt: float) -> void:
	_held = null
	_t += dt
	_stage_step(dt)
	# (THE FIRST LEVELS: a move just opened, its moment running: main.ts moveToast, gone after 3.4 s)
	# (held, as every line at the top, while the floor's name is up: under it, it ran out unseen: the bug hunt's third round)
	if main != null and not main.move_toast.is_empty() and not get_tree().paused and floor_card.is_empty() and not main.news_waits():
		main.move_toast["t"] = float(main.move_toast["t"]) + dt
		if float(main.move_toast["t"]) > 3.4:
			var then: Array = main.move_toast.get("then", [])
			main.move_toast = {} if then.is_empty() else {"skill": then[0], "t": 0.0, "then": then.slice(1)}
	# (A NEW WORD SLOT'S MOMENT, words.gd SLOT_MOMENT_LOOK: after a new move's, held as it is; gone after 3.4 s)
	if Words.SLOT_MOMENT_LOOK and _slot_on() and not get_tree().paused and floor_card.is_empty() and not main.news_waits():
		main.slot_toast["t"] = float(main.slot_toast["t"]) + dt
		if float(main.slot_toast["t"]) > 3.4:
			main.slot_toast = {}
	if not card.is_empty():
		if not get_tree().paused:
			card["t"] += dt
		if card["t"] > card["secs"]:
			card = {}
	if not floor_card.is_empty():
		if not get_tree().paused:
			floor_card["t"] += dt
		if floor_card["t"] > floor_card["secs"]:
			floor_card = {}
	if words != "" and Engine.get_process_frames() > words_frame and not get_tree().paused and (Input.is_action_just_pressed("interact") or Input.is_action_just_pressed("attack")):
		words = ""
	queue_redraw()


## A press on the INVENTORY button opens the gear screen; a press on an attack's plate or the Lunge's button, out of a
## fight, opens it at that move's line of word slots (hud.ts: "Pressing one opens the Words screen"; in a fight a press
## there is an attack). The game is held from then, so the press is not a blow as well.
## (TOUCH, touch.gd) Whether he is playing with fingers: the HUD says TAP, HOLD and SWIPE, and the flask is larger.
func _touching() -> bool:
	return main != null and main._touch != null and main._touch.on


## (A GAME CONTROLLER being played with: gamepad.ts PAD_USE.live) the HUD names its buttons.
func _pad() -> bool:
	return main != null and main.pad_live


## (TOUCH, touch.gd) Whether a touch here is a press of the HUD's own things (main.ts isUi, ui.claim): the INVENTORY and TALENTS
## buttons, the flask, a move's plate or the Lunge's button out of a fight.
func claims(p: Vector2) -> bool:
	# (nothing of it is to be seen: nothing of it is pressed)
	if stage < 0.5:
		return false
	# (in the HUD's own game pixels: it stands within the phone's safe area, main.gd place_safe)
	p -= position / 2.0
	if _inv_button.has_point(p) or _talent_button.has_point(p) or _flask.has_point(p) or _level_button.has_point(p) or _use_button.has_point(p):
		return true
	if _skip_button.has_point(p):
		return true
	if main != null and not main._in_fight():
		for r in _plates:
			if r.has_point(p):
				return true
		if _lunge.has_point(p):
			return true
	return false


## Whether a touch at `p` (the view's game pixels) is on the flask (touch.gd: a drag begun there is the stick's: thumbs.gd).
func on_flask(p: Vector2) -> bool:
	return _flask.has_point(p - position / 2.0)


## Which attack's slab a touch at `p` is on, out of a fight; -1: none (touch.gd: a tap opens the bag there, a push is the stick's).
func on_slab(p: Vector2) -> int:
	if stage < 0.5 or main == null or main._in_fight():
		return -1
	p -= position / 2.0
	for s in _plates.size():
		if _plates[s].has_point(p):
			return s
	return 2 if _lunge.has_point(p) else -1


## Drinks, as a press of the flask does (Q): touch.gd, a tap on the flask let go.
func drink() -> void:
	if main != null and hero != null and hero.alive and not get_tree().paused:
		Input.action_press("potion")
		get_tree().create_timer(0.05).timeout.connect(func(): Input.action_release("potion"))


## A point of the view's (a press, the mouse) in the HUD's own game pixels: it stands within the phone's safe area (main.gd
## place_safe), on a computer at the view's corner.
func _here(v: Vector2) -> Vector2:
	return (v - position) / 2.0


func _input(e: InputEvent) -> void:
	if not (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT) or stage < 0.5:
		return
	# (THE FLASK: a press of it drinks, as Q does: hud.ts `potion (tap or Q)`)
	if main != null and hero != null and hero.alive and not get_tree().paused and _flask.has_point(_here(e.position)):
		Input.action_press("potion")
		get_tree().create_timer(0.05).timeout.connect(func(): Input.action_release("potion"))
		get_viewport().set_input_as_handled()
		return
	if main == null or hero == null or not hero.alive or get_tree().paused or main._inv == null:
		return
	var p: Vector2 = _here(e.position)
	# (SKIP under the banner: its lesson over, guide.gd skip)
	if _skip_button.has_point(p):
		main.guide.skip(_skip_what)
		_skip_button = Rect2()
		get_viewport().set_input_as_handled()
		return
	if _inv_button.has_point(p):
		main._inv.toggle()
		get_viewport().set_input_as_handled()
		return
	if _talent_button.has_point(p):
		main._inv.open_talents()
		get_viewport().set_input_as_handled()
		return
	# (LEVEL UP: the gear screen, where the level's +5 is placed, as I opens it)
	if _level_button.has_point(p):
		main._drop_held_clicks()
		main._inv.open_level()
		get_viewport().set_input_as_handled()
		return
	# (what E would do here, done: as E is pressed)
	if _use_button.has_point(p):
		main._drop_held_clicks()
		Input.action_press("interact")
		get_tree().create_timer(0.05).timeout.connect(func(): Input.action_release("interact"))
		get_viewport().set_input_as_handled()
		return
	if main._in_fight():
		return
	for s in _plates.size():
		if _plates[s].has_point(p):
			main._inv.open_on(s)
			get_viewport().set_input_as_handled()
			return
	if _lunge.has_point(p):
		main._inv.open_on(2)
		get_viewport().set_input_as_handled()


# --- the game's drawing kit (ui/ui.ts, ui/hud.ts), in game pixels ---

func _rect(x: float, y: float, w: float, h: float, c: Color) -> void:
	if w > 0.0 and h > 0.0:
		_ci.draw_rect(Rect2(x, y, w, h), c)


## ui.ts block: a block with its corners cut by half a game pixel.
func _block(x: float, y: float, w: float, h: float, c: Color) -> void:
	if w < 4 or h < 4:
		_rect(x, y, w, h, c)
		return
	_rect(x + 1, y, w - 2, h, c)
	_rect(x, y + 1, w, h - 2, c)
	_rect(x + 0.5, y + 0.5, w - 1, h - 1, c)


## ui.ts box: a block of `fill` with a rim of `edge` half a game pixel wide.
func _box(x: float, y: float, w: float, h: float, fill: Color, edge: Color) -> void:
	_block(x, y, w, h, edge)
	if w < 4 or h < 4:
		_rect(x + 0.5, y + 0.5, w - 1, h - 1, fill)
		return
	_rect(x + 1, y + 0.5, w - 2, h - 1, fill)
	_rect(x + 0.5, y + 1, w - 1, h - 2, fill)


## A picture from the HUD's sheet, its top left at (x, y), at its size in game pixels (or stretched to w by h).
func _pic(key: String, x: float, y: float, w := -1.0, h := -1.0, mod := Color.WHITE) -> void:
	# (a rune shown larger than its twelve game pixels: painted for that size)
	if w > 12.0 and key.begins_with("word:"):
		Carved.into(_ci, key.substr(5), Rect2(x, y, w, h), 2.0, mod)
		return
	var p: Array = _data["pics"].get(key, [])
	# (HEROES6: the six's own buttons, on a sheet of their own: heroes/six_pics.gd)
	var six := p.is_empty()
	if six:
		p = SixPics.at(key)
	if p.is_empty():
		return
	var src := Rect2(p[0], p[1], p[2], p[3])
	_ci.draw_texture_rect_region(SixPics.tex() if six else _tex, Rect2(x, y, w if w > 0 else p[2] / 2.0, h if h > 0 else p[3] / 2.0), src, mod)


func _pic_size(key: String) -> Vector2:
	var p: Array = _data["pics"].get(key, SixPics.at(key))
	if p.is_empty():
		return Vector2.ZERO
	return Vector2(p[2], p[3]) / 2.0


## ui.ts slot: a dark square, its icon in the middle at its own size, a coloured rim.
func _slot(x: float, y: float, size: float, icon: String, edge: Color, lit := false) -> void:
	_box(x, y, size, size, T["bg2"] if lit else T["slot"], edge)
	if icon != "":
		var s := _pic_size(icon)
		_pic(icon, x + floorf((size - s.x) / 2.0), y + floorf((size - s.y) / 2.0))


## ui.ts drawButton: a pink block for the one thing to press (lit: brighter), else a plain one; its label in the middle.
func _button(x: float, y: float, w: float, h: float, label: String, small := false, primary := false, lit := false) -> void:
	if primary:
		_box(x, y, w, h, T["callHi"] if lit else T["call"], T["callHi"])
	else:
		_box(x, y, w, h, T["hot"] if lit else T["bg2"], T["edgeHi"])
	var th := 5.0 if small else 8.0
	_text(label, x + floorf(w / 2.0), y + floorf((h - th) / 2.0) + (0.0 if small else 1.0), P["white"] if primary else T["text"], {"align": "center", "font": "small" if small else "normal"})


## THE HUD'S WORDS EDGED: every small word of it that has a shadow gets a dark edge one picture dot wide all round, so that it reads over a
## bright floor as over a dark one (LV, TAP, HOLD, SWIPE, the place's name). OFF till the yes; `--hudwordsedged=1` for a run (main.gd).
static var HUD_WORDS_EDGED := false


func _text(s: String, x: float, y: float, c: Color, opts := {}) -> float:
	if HUD_WORDS_EDGED and opts.get("shadow") != null and int(opts.get("scale", 1)) == 1:
		opts["edge"] = true
	return PF.draw(_ci, s, x, y, c, opts)


func _width(s: String, font := "normal") -> float:
	return PF.width(s, font)


## hud.ts disc: a filled circle drawn in rows half a game pixel tall; only the rows from `top` down to `bottom`.
func _disc(cx: float, cy: float, r: float, c: Color, top := -1e9, bottom := 1e9) -> void:
	var y := ceilf((cy - r) * 2.0) / 2.0
	while y < cy + r:
		if y >= top and y < bottom:
			var m := y + 0.25 - cy
			var half := roundf(sqrt(maxf(0.0, r * r - m * m)) * 2.0) / 2.0
			if half > 0.0:
				_rect(cx - half, y, half * 2.0, 0.5, c)
		y += 0.5


## hud.ts globe (ART_TWEAKS.globe, on in the game since 12 Nov 2026: THE GLOBE AS GLASS IN AN IRON BAND, hud.ts globeGlass): the
## liquid, its line of light and the thin ring that tells what ails the hero as they were; the side of the liquid away from the
## light a shade deeper, a glint on the glass toward the light, and round it a band of iron (lit from the upper left) with four
## rivets. One game pixel wider each way than the plain globe. Painted once for each level of the liquid and kept, in picture
## pixels (two to a game pixel).
const GLOBE_IRON := [Color("#1c1836"), Color("#3a3560"), Color("#6f6a96"), Color("#bcb8d8")]
var _globes := {}


## hud.ts mixHex: a to b by t, each channel rounded.
static func _mix_hex(a: Color, b: Color, t: float) -> Color:
	return Color8(roundi(a.r8 + (b.r8 - a.r8) * t), roundi(a.g8 + (b.g8 - a.g8) * t), roundi(a.b8 + (b.b8 - a.b8) * t))


func _globe(cx: float, cy: float, r: float, frac: float, fill: Color, light: Color, rim: Color) -> void:
	var f := clampf(frac, 0.0, 1.0)
	# (the glass's reach, and the picture's, game pixels from its middle)
	var R := r - 0.5
	var half := r + 3.0
	# (in picture pixels: the picture's side, its middle, the glass's reach, the row of the liquid's surface)
	var N := int(half * 4.0)
	var mid := N / 2.0
	var Rp := R * 2.0
	var level: int = N if f <= 0.0 else roundi(mid + Rp - f * 2.0 * Rp)
	var key := "%s|%d|%s|%s|%s" % [r, level, fill.to_html(false), light.to_html(false), rim.to_html(false)]
	var tex: Texture2D = _globes.get(key)
	if tex == null:
		if _globes.size() > 96:
			_globes.clear()
		var img := Image.create(N, N, false, Image.FORMAT_RGBA8)
		var deep := _mix_hex(fill, T["ink"], 0.4)
		var glint := _mix_hex(fill, Color.WHITE, 0.72)
		for y in N:
			for x in N:
				var dx := x + 0.5 - mid
				var dy := y + 0.5 - mid
				var d := sqrt(dx * dx + dy * dy)
				# (1 on the side away from the light, lower right; -1 toward it)
				var away := (dx + dy) / (sqrt(2.0) * maxf(1.0, d))
				var col := Color(0, 0, 0, 0)
				if d <= Rp:
					var wet := y >= level
					# (the side away from the light: a crescent, what lies outside a ring set toward the light)
					var far := Vector2(dx + Rp * 0.26, dy + Rp * 0.26).length() > Rp * 0.99
					col = T["ink"] if not wet else (light if f < 1.0 and y < level + 2 else (deep if far else fill))
					# (the glint: a short arc just inside the glass, toward the light)
					if d > Rp - 8.0 and d <= Rp - 5.0 and away < -0.8 and col != light:
						col = glint if wet else GLOBE_IRON[1]
				elif d <= Rp + 2.0:
					col = rim
				elif d <= Rp + 6.0:
					col = GLOBE_IRON[2] if away < -0.3 else (GLOBE_IRON[0] if away > 0.4 else GLOBE_IRON[1])
				if col.a > 0.0:
					img.set_pixel(x, y, col)
		# (four rivets on the band: a lit head, its shade under it)
		var br := (Rp + 4.0) * sqrt(0.5)
		for a in [[-1, -1], [1, -1], [1, 1], [-1, 1]]:
			var rx := roundi(mid + a[0] * br - 1.5)
			var ry := roundi(mid + a[1] * br - 1.5)
			img.fill_rect(Rect2i(rx, ry, 4, 4), GLOBE_IRON[0])
			img.fill_rect(Rect2i(rx, ry, 3, 3), GLOBE_IRON[3])
			img.fill_rect(Rect2i(rx + 1, ry + 1, 2, 2), GLOBE_IRON[2])
		tex = ImageTexture.create_from_image(img)
		_globes[key] = tex
	_ci.draw_texture_rect(tex, Rect2(cx + 0.5 - half, cy + 0.5 - half, half * 2.0, half * 2.0), false)


## (the squares of the barrier's band, each [how far round, across, down, colour], in the order they are drawn: _barrier_band)
static func _band_squares(inner: float, outer: float) -> Array:
	var out: Array = []
	var C := [Color("#2a8c96"), Color("#4cc8cc"), Color("#7af8f0"), Color("#c8fffb")]
	var n := int(ceilf(outer * 2.0))
	for yy in range(-n, n + 1):
		for xx in range(-n, n + 1):
			var dx := (float(xx) + 0.5) * 0.5
			var dy := (float(yy) + 0.5) * 0.5
			var d := sqrt(dx * dx + dy * dy)
			if d < inner or d > outer:
				continue
			var a := fposmod(atan2(dy, dx) + PI / 2.0, TAU) / TAU
			var away := (dx + dy) / (sqrt(2.0) * maxf(0.01, d))
			var col: Color = C[3] if away < -0.6 and d < outer - 0.5 else (C[2] if away < 0.2 else (C[1] if away < 0.7 else C[0]))
			if d > outer - 0.5:
				col = C[0] if away > -0.2 else C[1]
			out.append([a, dx, dy, col])
	return out


var _band: Array = []
var _band_r := -1.0


## His barrier on the life globe's iron band (radius `r` the glass's, as _globe draws it): the band lit cyan from the top round,
## as full as `f`, lit toward the upper left and shaded away from it, a spark at its leading end; what is empty keeps its iron, its
## rivets drawn over again. In half game pixels, as the globe's own picture is.
func _barrier_band(cx: float, cy: float, r: float, f: float) -> void:
	if f <= 0.0:
		return
	var inner := r + 0.5
	var outer := r + 2.5
	# (where its squares lie, how far round each is and its colour: the same every frame, worked out once: NUMBERS.md)
	if _band_r != r:
		_band_r = r
		_band = _band_squares(inner, outer)
	for q in _band:
		if q[0] <= f:
			_ci.draw_rect(Rect2(cx + 0.5 + q[1] - 0.25, cy + 0.5 + q[2] - 0.25, 0.5, 0.5), q[3])
	# (the rivets, over it again)
	var br := (r + 1.5) * sqrt(0.5)
	for q in [[-1, -1], [1, -1], [1, 1], [-1, 1]]:
		var rx: float = cx + 0.5 + q[0] * br - 0.75
		var ry: float = cy + 0.5 + q[1] * br - 0.75
		_ci.draw_rect(Rect2(rx, ry, 2.0, 2.0), GLOBE_IRON[0])
		_ci.draw_rect(Rect2(rx, ry, 1.5, 1.5), GLOBE_IRON[3])
		_ci.draw_rect(Rect2(rx + 0.5, ry + 0.5, 1.0, 1.0), GLOBE_IRON[2])
	# (a spark at its leading end, while it is not full)
	if f < 0.999:
		var la := -PI / 2.0 + TAU * f
		var sx := cx + 0.5 + cos(la) * (r + 1.5)
		var sy := cy + 0.5 + sin(la) * (r + 1.5)
		_ci.draw_rect(Rect2(sx - 0.75, sy - 0.75, 1.5, 1.5), Color.WHITE)


## hud.ts lifeRim: the thin ring round the life globe takes the colour of what ails him (burning, poisoned, chilled, shocked).
func _life_rim() -> Color:
	if hero.burn_t > 0.0:
		return P["fr4"]
	if hero.poison_t > 0.0:
		return P["vn4"]
	if hero.chill_t > 0.0:
		return P["bu4"]
	if hero.shock_t > 0.0:
		return P["lt3"]
	return T["edgeHi"]


## ui/words.ts arrow: pointing down at (x, y), bobbing, with its shadow.
func _arrow(x: float, y: float, c: Color) -> void:
	var bob := roundf(absf(sin(_t * 5.0)) * 3.0)
	var rows := [[0, 0], [-1, 1], [-2, 2], [-3, 3], [-1, 1], [-1, 1], [-1, 1]]
	for pass_ in [[1.0, 1.0, P["ink"]], [0.0, 0.0, c]]:
		for i in rows.size():
			var k: float = i + 1 + bob
			_rect(x + rows[i][0] + pass_[0], y - k + pass_[1], rows[i][1] - rows[i][0] + 1, 1, pass_[2])


## The same arrow on its side, its point at (x, y): pointing left (from the right of what it points at) or right (from its left).
func _arrow_side(x: float, y: float, c: Color, to_left: bool) -> void:
	var bob := roundf(absf(sin(_t * 5.0)) * 3.0)
	var rows := [[0, 0], [-1, 1], [-2, 2], [-3, 3], [-1, 1], [-1, 1], [-1, 1]]
	for pass_ in [[1.0, 1.0, P["ink"]], [0.0, 0.0, c]]:
		for i in rows.size():
			var k: float = i + 1 + bob
			var xx: float = (x + k - 1.0) if to_left else (x - k)
			_rect(xx + pass_[0], y + rows[i][0] + pass_[1], 1, rows[i][1] - rows[i][0] + 1, pass_[2])


## (THUMBS CLEAR) LEVEL UP's and NEW TALENT's top under the INVENTORY button; while the first burn's lesson points up at INVENTORY
## (guide.gd point 4), lower by the arrow's room, so that the arrow stands over neither button nor its words (at the right, with the
## sides swapped, nothing is under INVENTORY's arrow).
func _level_clear_y(right_side: bool) -> float:
	if not right_side and main != null and int(main.guide.point) == 4:
		return LEVEL_CLEAR_Y + 14.0
	return LEVEL_CLEAR_Y


## (for the checks: where the guide's arrow was drawn last, {to: its point, way}, game pixels; {} none)
var arrow_at := {}


## The same arrow pointing up at (x, y) from under it (guide.gd point_arrow `up`).
## A dark ring all round it first, and a size bigger than the down arrow, so that it reads over the log's lines under the button.
func _arrow_up(x: float, y: float, c: Color) -> void:
	var bob := roundf(absf(sin(_t * 5.0)) * 3.0)
	var rows := [[0, 0], [-1, 1], [-2, 2], [-3, 3], [-4, 4], [-1, 1], [-1, 1], [-1, 1], [-1, 1]]
	var passes := []
	for d in [[-1.0, 0.0], [1.0, 0.0], [0.0, -1.0], [0.0, 1.0], [1.0, 1.0]]:
		passes.append([d[0], d[1], P["ink"]])
	passes.append([0.0, 0.0, c])
	for pass_ in passes:
		for i in rows.size():
			var k: float = i + 1 + bob
			_rect(x + rows[i][0] + pass_[0], y + k - 1 + pass_[1], rows[i][1] - rows[i][0] + 1, 1, pass_[2])


## hud.ts tickBox: a small box, ticked or empty.
func _tick_box(x: float, y: float, done: bool) -> void:
	_rect(x, y, 7, 7, T["good"] if done else T["edgeHi"])
	_rect(x + 1, y + 1, 5, 5, T["goodBg"] if done else T["slot"])
	if done:
		for q in [[1, 3], [2, 4], [3, 3], [4, 2], [5, 1]]:
			_rect(x + q[0], y + q[1], 1, 1, T["good"])


# --- the screen ---

func _draw() -> void:
	if hero == null:
		return
	_held = loot.held() if loot != null else null
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var W := floorf(size.x / 2.0)
	var H := floorf(size.y / 2.0)
	if card_only:
		if not card.is_empty():
			_boss_card(W, H)
		return
	# (a film with nothing on the glass: bare_film.gd)
	if preload("res://scripts/bare_film.gd").ON:
		if not card.is_empty():
			_boss_card(W, H)
		return
	# (THE MENUS PAINTED ANEW, slate.gd ON: the same things in the new look: hud_anew.gd)
	if Slate.ON:
		if _anew == null:
			_anew = preload("res://scripts/hud_anew.gd").new(self)
		_anew.draw()
		return
	var pulse := int(floorf(_t * 3.0)) % 2 == 0
	var ink: Color = P["ink"]

	# ---- the life globe ----
	var gy := H - 19
	var life_x := 19.0
	# (with fingers: out from under the left thumb, below the name of the place: hud.ts TOP_GLOBE_Y)
	var life_y := TOP_GLOBE_Y if _touching() else gy
	_globe(life_x, life_y, 14, hero.life / hero.max_life, T["life"], T["lifeHi"], _life_rim())
	var barred: bool = hero.max_barrier > 0.0 or (Words.DEFENCE_WORDS and hero.shield > 0.0)
	_text("%d" % ceili(hero.life), life_x, life_y - (6 if barred else 3), P["white"], {"align": "center", "font": "small", "shadow": ink})
	# (THE THREE DEFENCES, loot.gd DEFENCE_LAYERS: his barrier, the globe's iron band lit cyan round his life, as full as it is, and
	# its number in the globe under his life's. Inside the globe's own edge, so it runs under nothing and over nothing: his words,
	# 27 Nov 2026, of the ring that stood out past the band: “can you make it look nicer in the UI around the life globe? It behind
	# the potion widget and overlapping the player level”)
	if hero.max_barrier > 0.0 or (Words.DEFENCE_WORDS and hero.shield > 0.0):
		var held: float = hero.barrier + (hero.shield if Words.DEFENCE_WORDS else 0.0)
		var bf := clampf(held / maxf(hero.max_barrier, held), 0.0, 1.0)
		_barrier_band(life_x, life_y, 14.0, bf)
		_text("%d" % ceili(held), life_x, life_y + 2, Color("#9afcf6"), {"align": "center", "font": "small", "shadow": ink})
	# (mana is only there to be seen when it is what limits the slow abilities: hud.ts, its globe at the right)
	var by_mana: bool = hero.by_mana()
	if by_mana:
		_globe(W - 20, gy, 14, hero.mana / maxf(1.0, hero.max_mana), T["mana"], T["manaHi"], T["edgeHi"])
		_text("%d" % floori(hero.mana), W - 20, gy - 3, P["white"], {"align": "center", "font": "small", "shadow": ink})

	arrow_at = {}
	# ---- the flask (Q, or a press of it) ----
	# (on touch everything a finger must hit is drawn larger: hud.ts `const ps = touch ? 26 : 20`)
	var ps := 26.0 if main != null and main._touch != null and main._touch.on else 20.0
	var px := 37.0
	var py := H - ps - 1
	# (THUMBS CLEAR, thumbs.gd: with fingers, out from under the left thumb's resting place, up beside the life globe, right of the
	# gold and the level written beside it)
	var thumbs_clear: bool = _touching() and Thumbs.clear(main)
	if thumbs_clear:
		# (where it stands is fixed, whatever the gold: right of the widest the gold and the level are written)
		var gw: float = _pic_size("gold").x + 2.0 + _width("9999999", "small")
		var lw: float = _width("LV 100", "small")
		px = 19.0 + 19.0 + maxf(gw, lw) + 6.0
		py = TOP_GLOBE_Y - floorf(ps / 2.0)
	# (THE SIDES SWAPPED, touch.gd swapped: today's places mirrored, the flask's and the swipe's button's: the flask in the bottom
	# right corner, the stick's side now, as today it is in the bottom left (THUMBS CLEAR, thumbs.gd, takes it out of there))
	var sides_swapped: bool = _touching() and main != null and main._touch != null and main._touch.swapped()
	if sides_swapped:
		px = W - px - ps
	_flask = Rect2(px, py, ps, ps)
	var potions: int = loot.potions if loot != null else 0
	_slot(px, py, ps, "potion", T["edgeHi"] if potions > 0 else T["edge"])
	if potions <= 0:
		_rect(px + 1, py + 1, ps - 2, ps - 2, Color(P["black"], 0.65))
	_text("%d" % potions, px + ps - 2, py + ps - 7, P["white"], {"align": "right", "font": "small", "shadow": ink})
	# (the prompt pointing at the flask: its edge lit as it pulses, and the arrow over it: hud.ts `point === 'flask'`)
	if main != null and int(main.guide.point) == 3:
		if pulse:
			_rect(px, py, ps, 1, T["accent"])
			_rect(px, py + ps - 1, ps, 1, T["accent"])
			_rect(px, py, 1, ps, T["accent"])
			_rect(px + ps - 1, py, 1, ps, T["accent"])
		# (THUMBS CLEAR: the flask at the top, no room over it (the screen's edge, the place's name): the arrow on its side, from
		# the side with room, the right of it, or its left with the sides swapped (the small map at its right))
		if thumbs_clear:
			var ay := py + floorf(ps / 2.0)
			if sides_swapped:
				_arrow_side(px - 1.0, ay, T["accent"], false)
				arrow_at = {"to": Vector2(px - 1.0, ay), "way": "right"}
			else:
				_arrow_side(px + ps, ay, T["accent"], true)
				arrow_at = {"to": Vector2(px + ps, ay), "way": "left"}
		else:
			_arrow(px + floorf(ps / 2.0), py - 9, T["accent"])
			arrow_at = {"to": Vector2(px + floorf(ps / 2.0), py - 1), "way": "down"}
	# (with a finger, no key on it, and no level over it: hud.ts `if (pd || !touch)`, `if (!touch)`)
	# (with a controller, its button: X)
	if _pad() or not _touching():
		_text("X" if _pad() else "Q", px + 2, py + 2, T["dim"], {"font": "small", "shadow": ink})
	if not _touching():
		_text(("HERO LV %d" if preload("res://scripts/portal_run.gd").on() else "LV %d") % (loot.level if loot != null else 1), px, py - 7, T["accent"], {"font": "small", "shadow": ink})

	# (THUMBS CLEAR: the flask stood apart; what follows stands where it did, at the bottom (mirrored with the sides swapped))
	px = W - 37.0 - ps if sides_swapped else 37.0
	py = H - ps - 1
	# ---- the Lunge: beside where the mana would be, as the flask is beside the life ----
	var ready: Dictionary = hero.readiness()
	var skills: Array = _skills()
	var ex := W - 37.0 - ps if by_mana else W - ps - 5
	# (the room the plates have between the two, the same whichever side each is on)
	var ex_room := ex
	if sides_swapped:
		ex = W - ex - ps
	# (what the prompt points at, an attack's plate or the Lunge's button, and which of them is under the pointer)
	var point: int = int(main.guide.point) if main != null else -1
	var mouse: Vector2 = pointer if pointer != null else _here(get_viewport().get_mouse_position())
	var hover_skill := -1
	# (THE FIRST LEVELS: a move not open yet is not shown at all, and the moment it opens is a moment: hud.ts OPENING)
	var opening: Dictionary = main.move_toast if main != null and not main.move_toast.is_empty() and float(main.move_toast["t"]) < OPEN_END else {}
	var dodge_shown: bool = hero.move_open(2)
	var slow_shown: bool = hero.move_open(1)
	var dodge_in: float = float(opening["t"]) if not opening.is_empty() and int(opening["skill"]) == 2 else -1.0
	# (whether the two attacks' plates must stand one above the other: a narrow screen, a phone held upright; then the Lunge's
	# name is not written over its button: hud.ts `stacked`, `named`)
	_moth_now()
	var avail0 := 37.0 + (26.0 if _touching() else 20.0) + 5
	var t0 := 0
	# (A NEW WORD SLOT'S MOMENT: how the plates stand and how tightly they are written is settled by the new slot opened in full,
	# at once, as it is without the moment; only then does it open out in them)
	_slot_full = true
	var pc0 := [_phrase(0, 0), _phrase(1, 0)]
	while _plate_w(pc0[0]) + _plate_w(pc0[1]) + 5 > (ex_room - 5) - avail0 and t0 < 2:
		t0 += 1
		pc0 = [_phrase(0, t0), _phrase(1, t0)]
	_stacked = _plate_w(pc0[0]) + _plate_w(pc0[1]) + 5 > (ex_room - 5) - avail0
	_lunge = Rect2(ex, py, ps, ps) if dodge_shown else Rect2()
	if dodge_shown and _lunge.has_point(mouse):
		hover_skill = 2
	_wipe_job = {}
	_flourishes = []
	if dodge_shown and dodge_in >= 0.0:
		# (the swipe's button opens out from its middle, at once, with its flourish)
		_wipe_on(Rect2(ex, py, ps, ps), minf(1.0, dodge_in / OPEN_REVEAL), _draw_dodge.bind(ex, py, ps, ready, skills, point, pulse, ink, W))
		_flourishes.append([ex + ps / 2.0, py + ps / 2.0, ps, ps, dodge_in])
	elif dodge_shown:
		_draw_dodge(ex, py, ps, ready, skills, point, pulse, ink, W)
	# (the plain roll's own mark: beside the big move's button, or, till that is open, in its place)
	var roll_w := 0.0
	if Aimed.ON:
		roll_w = ROLL_MARK + 3.0
		_roll_mark((ex + ps + 3.0 if sides_swapped else ex - roll_w) if dodge_shown else (ex if sides_swapped else ex + ps - ROLL_MARK), py + ps - ROLL_MARK, float(ready.get("roll", 1.0)))

	# ---- the two attacks, written out with their word sockets ----
	var PH := 22.0 if _touching() else 20.0
	var PAD := 4.0
	var avail_l := px + ps + 5
	var avail_r := ex - 5 - (roll_w if dodge_shown else 0.0)
	if sides_swapped:
		avail_l = ex + ps + 5 + (roll_w if dodge_shown else 0.0)
		avail_r = px - 5
	var tight := 0
	var pieces := [_phrase(0, 0), _phrase(1, 0)]
	while _plate_w(pieces[0]) + _plate_w(pieces[1]) + 5 > avail_r - avail_l and tight < 2:
		tight += 1
		pieces = [_phrase(0, tight), _phrase(1, tight)]
	var tights := [tight, tight]
	if _stacked:
		# (a narrow screen, a phone held upright: one above the other, above the globes, each as full as the screen lets it be)
		for sk in 2:
			var pp: Array = _phrase(sk, 0)
			var kk := 1
			while kk <= 2 and _plate_w(pp) > W - 8:
				pp = _phrase(sk, kk)
				kk += 1
			pieces[sk] = pp
			tights[sk] = kk - 1
	_slot_full = false
	if _slot_on():
		pieces = [_phrase(0, tights[0]), _phrase(1, tights[1])]
	var w0 := _plate_w(pieces[0])
	var w1 := _plate_w(pieces[1])
	var x0 := roundf((avail_l + avail_r - w0 - w1 - 5) / 2.0)
	var plates := [Rect2(x0, H - PH - 4, w0, PH), Rect2(x0 + w0 + 5, H - PH - 4, w1, PH)]
	if _stacked:
		plates = [Rect2(floorf((W - w0) / 2.0), H - 40 - PH * 2 - 9, w0, PH), Rect2(floorf((W - w1) / 2.0), H - 40 - PH, w1, PH)]
	# (THE FIRST LEVELS: the quick one alone, in the middle where the two would be, till the slow one opens; then it slides over)
	var alone := Rect2(roundf((avail_l + avail_r - w0) / 2.0), H - PH - 4, w0, PH)
	if _stacked:
		alone = Rect2(floorf((W - w0) / 2.0), H - 40 - PH, w0, PH)
	if not slow_shown:
		plates[0] = alone
	var slow_in: float = float(opening["t"]) if not opening.is_empty() and int(opening["skill"]) == 1 and slow_shown else -1.0
	if slow_in >= 0.0:
		var k := _ease_in_out(minf(1.0, slow_in / OPEN_SLIDE))
		plates[0] = Rect2(roundf(alone.position.x + (plates[0].position.x - alone.position.x) * k), roundf(alone.position.y + (plates[0].position.y - alone.position.y) * k), w0, PH)
	_plates = plates if slow_shown else [plates[0]]
	var keys := [str(skills[0].get("key", "LEFT CLICK")), str(skills[1].get("key", "HOLD RIGHT CLICK"))]
	# (with a controller, its triggers: ui/guide.ts padPress)
	if _pad():
		keys = ["RT", "HOLD LT" if keys[1].begins_with("HOLD") else "LT"]
	# (a plate is a button out of a fight: under the pointer it lights, and a press on it opens the gear screen at its move)
	var button: bool = main != null and not main._in_fight()
	for s in 2:
		if s == 1 and not slow_shown:
			continue
		var r: Rect2 = plates[s]
		var asked: bool = point == s
		var hot: bool = (button or asked) and r.has_point(mouse)
		if hot:
			hover_skill = s
		if s == 1 and slow_in >= 0.0:
			# (and the slow one comes in after it, opening out from its middle, with a flourish)
			var rk := (slow_in - OPEN_REVEAL_AT) / OPEN_REVEAL
			if rk <= 0.0:
				continue
			_wipe_on(r, minf(1.0, rk), _draw_plate.bind(s, r, pieces, keys, ready, skills, asked, hot, pulse, ink, PH, PAD))
			_flourishes.append([r.position.x + r.size.x / 2.0, r.position.y + r.size.y / 2.0, r.size.x, r.size.y, slow_in - OPEN_REVEAL_AT])
			continue
		_draw_plate(s, r, pieces, keys, ready, skills, asked, hot, pulse, ink, PH, PAD)
	_wipe.visible = not _wipe_job.is_empty()
	_wipe.queue_redraw()
	_over.queue_redraw()
	var bar_top: float = plates[0].position.y
	if hover_skill >= 0 and not get_tree().paused:
		# what the move under the pointer does, words included
		var move: Dictionary = hero.loadout.r(hover_skill)
		var card: Array = []
		# (each wrapped line's tint and its first number's place: attr_tint.gd)
		var tints: Array = []
		var tt: Dictionary = AttrTint.of(hero, loot, hover_skill) if loot != null else {"lines": []}
		for li in move["lines"].size():
			var l = move["lines"][li]
			var tint: Array = tt["lines"][li] if li < tt["lines"].size() else []
			var nth := 0
			for p in PF.wrap(l, 170, "small"):
				card.append(p)
				tints.append([tint, nth])
				nth += AttrTint.pieces(p, tint, nth)[1]
		if hover_skill < 2:
			card.append("Tap to change its words." if _touching() else "Click to change its words.")
		var cw := 178.0
		var ch := 14.0 + card.size() * 6.0
		var tx := clampf(floorf(W / 2.0 - cw / 2.0), 2.0, W - cw - 2.0)
		var ty := bar_top - ch - 10.0
		_box(tx, ty, cw, ch, T["bg"], T["edgeHi"])
		_text(move["name"], tx + 4, ty + 3, T["accent"])
		for k in card.size():
			var c0: Color = T["dim"] if k == card.size() - 1 and hover_skill < 2 else T["text"]
			if k < tints.size() and (tints[k][0] as Array).any(func(a): return str(a) != ""):
				var nx: float = tx + 4
				for piece in AttrTint.pieces(card[k], tints[k][0], tints[k][1])[0]:
					if str(piece[0]) == "":
						continue
					_text(piece[0], nx, ty + 13 + k * 6, ATTR_COLOR[piece[1]] if ATTR_COLOR.has(piece[1]) else c0, {"font": "small"})
					nx += _width(piece[0], "small") + 1.0
			else:
				_text(card[k], tx + 4, ty + 13 + k * 6, c0, {"font": "small"})
	# experience
	var xw := avail_r - avail_l
	_rect(avail_l, H - 3, xw, 2, T["ink"])
	if loot != null:
		_rect(avail_l, H - 3, roundf(xw * loot.xp / loot.xp_to_next(loot.level)), 2, T["accentLo"])

	# ---- level-up and interact prompts ----
	# (with fingers, big enough for a thumb: TOUCH_BUTTON_H tall, TOUCH_BUTTON_W wide at least)
	var fingers := _touching() and not _pad()
	var pbh := TOUCH_BUTTON_H if fingers else 13.0
	var least_w := TOUCH_BUTTON_W if fingers else 0.0
	var prompt_y := bar_top - pbh - 9.0
	_talent_button = Rect2()
	_level_button = Rect2()
	_use_button = Rect2()
	if boss_ends():
		# (a boss's end plays: nothing over it, boss_end.gd)
		pass
	elif loot != null and loot.points > 0:
		# (in the game L opens the level's choice; here it is made on the gear screen)
		var label := "LEVEL UP (UP)" if _pad() else ("LEVEL UP" if fingers else "LEVEL UP (I)")
		var w := maxf(least_w, _width(label) + 12.0 if _pad() else 78.0)
		if thumbs_clear:
			# (THUMBS CLEAR: out of the attack area, under the INVENTORY button that opens the same screen: thumbs.gd)
			# (the sides swapped: the left is the attacks' side; at the right, under the small map and the pause button)
			var lx0 := W - 4.0 - w if sides_swapped else 4.0
			var ly0 := _level_clear_y(sides_swapped)
			_level_button = Rect2(lx0, ly0, w, pbh)
			_button(lx0, ly0, w, pbh, label, false, true, pulse)
		else:
			_level_button = Rect2(floorf(W / 2.0 - w / 2.0), prompt_y, w, pbh)
			_button(_level_button.position.x, prompt_y, w, pbh, label, false, true, pulse)
			prompt_y -= pbh + 3
	elif not filmed and loot != null and hero != null and Talents.points(loot.talent_level()) > Talents.spent(hero.cls, hero.talents):
		# THE SKILL TREES: a talent point is waiting (after the level's attribute, where both come at once)
		var label := "NEW TALENT (UP)" if _pad() else "NEW TALENT"
		var w := maxf(least_w, _width(label) + 12)
		if thumbs_clear:
			var tx0 := W - 4.0 - w if sides_swapped else 4.0
			var ty0 := _level_clear_y(sides_swapped)
			_talent_button = Rect2(tx0, ty0, w, pbh)
			_button(tx0, ty0, w, pbh, label, false, true, pulse)
		else:
			_talent_button = Rect2(floorf(W / 2.0 - w / 2.0), prompt_y, w, pbh)
			_button(_talent_button.position.x, prompt_y, w, pbh, label, false, true, pulse)
			prompt_y -= pbh + 3
	if main != null:
		var p: Array = main.prompt()
		if p[0] != "":
			var hint: String = p[0].trim_prefix("E: ")
			# (what B does with a controller; with a finger the thing is touched, so no key: hud.ts)
			var label2: String = (hint + (" (B)" if _pad() else " (E)")) if p[1] != "" and (_pad() or not _touching()) else hint
			var w2 := maxf(least_w, _width(label2) + 12)
			# (pressed, it does what E does here; a prompt that only tells, none)
			if p[1] != "":
				_use_button = Rect2(floorf(W / 2.0 - w2 / 2.0), prompt_y, w2, pbh)
			_button(floorf(W / 2.0 - w2 / 2.0), prompt_y, w2, pbh, label2, false, false, p[1] != "")

	# ---- top left: where we are, gold, and the inventory ----
	var spare: int = loot.spare() if loot != null else 0
	var lx := 4.0
	# (with fingers the life globe is here too: under the name of the place, with the gold and the level to its right and the
	# inventory below, larger: hud.ts)
	var btn_y := TOP_GLOBE_Y + 19.0 if _touching() else 24.0
	var btn_h := 18.0 if _touching() else 13.0
	var place: String = _place_name()
	var practising: bool = main != null and main.get("practice") == true
	_text(place, 4, 3, T["accent"] if practising else T["text"], {"shadow": ink})
	var stat_x := life_x + 19.0 if _touching() else 4.0
	var gold_y := TOP_GLOBE_Y - 10.0 if _touching() else 14.0
	_pic("gold", stat_x, gold_y)
	_text("%d" % (loot.gold if loot != null else 0), stat_x + _pic_size("gold").x + 2, gold_y, T["gold"], {"font": "small", "shadow": ink})
	if _touching():
		_text(("HERO LV %d" if preload("res://scripts/portal_run.gd").on() else "LV %d") % (loot.level if loot != null else 1), stat_x, gold_y + 11, T["text"], {"font": "small", "shadow": ink})
	var inv_label := "INVENTORY (Y)" if _pad() else ("INVENTORY" if _touching() else "INVENTORY (I)")
	var iw := _width(inv_label, "normal" if _touching() else "small") + (14.0 if _touching() else 10.0)
	# (LEVEL UP ON THE GEAR PAGE, inventory.gd LEVELUP_GEAR: while a point waits, a cyan glow breathing round the button, and in its
	# corner a small cyan badge with how many; a press opens the gear screen on GEAR, where it is placed)
	var lv_points: int = loot.points if loot != null and Inv.LEVELUP_GEAR else 0
	lv_badge = lv_points
	if lv_points > 0:
		var g := 0.5 + 0.5 * sin(_t * 4.0)
		for k in [3, 2, 1]:
			var a: float = (0.22 + 0.3 * g) * (4 - k) / 3.0
			_box(lx - k, btn_y - k, iw + 2 * k, btn_h + 2 * k, Color(T["accent"], a), Color(T["accent"], a))
	if not FILM_CLEAR and not no_bag and not filmed:
		_button(lx, btn_y, iw, btn_h, inv_label, not _touching(), spare > 0, spare > 0 and int(floorf(_t * 2.0)) % 2 == 0)
	_inv_button = Rect2(lx, btn_y, iw, btn_h)
	# (THE FIRST BURN, guide.gd point 4: the prompt pointing at the INVENTORY button, as at the flask: its edge lit as it pulses, and
	# the guide's arrow under it pointing up at it, there being no room over it)
	if main != null and int(main.guide.point) == 4:
		if pulse:
			_rect(lx, btn_y, iw, 1, T["accent"])
			_rect(lx, btn_y + btn_h - 1, iw, 1, T["accent"])
			_rect(lx, btn_y, 1, btn_h, T["accent"])
			_rect(lx + iw - 1, btn_y, 1, btn_h, T["accent"])
		# (THUMBS CLEAR: LEVEL UP or NEW TALENT under the button stand lower while this lesson is up, the arrow's room kept: LEVEL_CLEAR_Y)
		var ax := lx + floorf(iw / 2.0)
		_arrow_up(ax, btn_y + btn_h + 1, T["accent"])
		arrow_at = {"to": Vector2(ax, btn_y + btn_h + 1), "way": "up"}
	if lv_points > 0:
		# (its rim cyan, breathing with the glow)
		var rim := Color(T["accent"], 0.7 + 0.3 * sin(_t * 4.0))
		_rect(lx + 1.0, btn_y, iw - 2.0, 0.5, rim)
		_rect(lx + 1.0, btn_y + btn_h - 0.5, iw - 2.0, 0.5, rim)
		_rect(lx, btn_y + 1.0, 0.5, btn_h - 2.0, rim)
		_rect(lx + iw - 0.5, btn_y + 1.0, 0.5, btn_h - 2.0, rim)
		var badge := "%d" % lv_points
		var bw := maxf(9.0, _width(badge, "small") + 5.0)
		var bx := lx + iw - floorf(bw / 2.0) - 1.0
		var by := btn_y - 4.0
		_box(bx, by, bw, 9.0, T["accent"], P["white"])
		_text(badge, bx + floorf(bw / 2.0), by + 2.0, ink, {"align": "center", "font": "small"})
	lx += iw + 3 + (floorf(maxf(9.0, _width("%d" % lv_points, "small") + 5.0) / 2.0) if lv_points > 0 else 0.0)
	if spare > 0 and not filmed:
		# (spare words waiting for a place: the rune of the first of them, and how many he holds in all)
		var held: String = loot.first_spare()
		var wy := btn_y + floorf((btn_h - 12) / 2.0)
		_pic("word:" + held, lx, wy)
		_text("%d" % spare, lx + 14, wy + 4, Color(_data["word_color"][held]), {"font": "small", "shadow": ink})
	if loot != null and loot.quest != "":
		# (the Master Rune-stone while it is carried: art/quest3.ts)
		var st := _pic_size("stone")
		var sp: Array = _data["pics"]["stone"]
		var cx := lx + (26.0 if spare > 0 else 0.0) + 7
		var cy := btn_y + btn_h / 2.0
		_pic("stone", roundf(cx - sp[4] / 2.0), roundf(cy - sp[5] / 2.0), st.x, st.y)
	if loot != null and loot.meld == "stone":
		# (the Meldstone while it is carried, art/meld_drops.ts: from the moment it has dived into him (0.8 s after it was taken),
		# popping in a little bigger: ui/hud.ts)
		var g: float = float(loot._taken["g"]) if not loot._taken.is_empty() else 9.0
		if g >= 0.8:
			var since := g - 0.8
			var pop := 1.5 - since / 0.6 if since < 0.3 else 1.0
			var mp: Array = _data["pics"]["meldstone"]
			var ms := _pic_size("meldstone")
			var cx := lx + (26.0 if spare > 0 else 0.0) + (16.0 if loot.quest != "" else 0.0) + 7
			var cy := btn_y + btn_h / 2.0
			_pic("meldstone", roundf(cx - mp[4] / 2.0 * pop), roundf(cy - mp[5] / 2.0 * pop), ms.x * pop, ms.y * pop)

	# ---- the boss's bar ----
	var boss = _boss()
	var boss_up: bool = boss != null and not boss.dead and boss.state != "sleep" and not boss.waits
	# (and not before his own rules say he can be hit: the Swamp Colossus's as his first tentacles stand; game.ts bossShown, `hittable`)
	if boss_up and boss.h2 != null and boss.h2.has_method("hittable"):
		boss_up = boss.h2.hittable(boss)
	# (FLOOR 13'S DOUBLE BOSS: while both stand, a bar each, the Scraper's first, between the place's name and the small map: side
	# by side where both bars and both names fit there, else one under the other, each named in full where that fits, else by
	# its own kind's name: hud.ts boss bar)
	var shown: Array = []
	if boss_up:
		var pair = _partner(boss)
		shown = ([boss, pair] if boss.kind == "scraper" else [pair, boss]) if pair != null and pair.state != "sleep" else [boss]
	var two := shown.size() > 1
	var col_l := _width(place) + 10.0 if two else 0.0
	var mw := minf(66.0, floorf(W * 0.2))
	var col_r := W - mw - 10.0 if two else W
	var room := col_r - col_l
	var named := 0.0
	for b2 in shown:
		named = maxf(named, _width(b2.title))
	var side := two and room >= 2.0 * maxf(70.0, named) + 10.0
	var column := two and not side and room >= 70.0
	for i in shown.size():
		var b2 = shown[i]
		var bw := minf(maxf(110.0, named), floorf((room - 10.0) / 2.0)) if side else (minf(150.0, room) if column else minf(150.0, W - 160.0))
		var row := 0 if side else i
		var bx := col_l + floorf((room - (2.0 * bw + 10.0)) / 2.0) + i * (bw + 10.0) if side else (col_l + floorf((room - bw) / 2.0) if column else floorf(W / 2.0 - bw / 2.0))
		var by := 4.0 + row * 20.0
		var label: String = b2.title
		if two and not side and _width(b2.title) > (room if column else W - 160.0):
			label = str(b2.def.get("name", b2.title))
		_text(label, bx + floorf(bw / 2.0), by, P["fr4"], {"align": "center", "shadow": ink})
		_rect(bx - 1, by + 10, bw + 2, 6, T["ink"])
		_rect(bx, by + 11, bw, 4, T["lifeLo"])
		_rect(bx, by + 11, roundf(bw * maxf(0.0, b2.life) / b2.max_life), 4, T["life"])

	# ---- THE BELLS' CLOCK, under the boss's bar where that is up (act2/bells.gd clock) ----
	var rows := 0
	for i in shown.size():
		rows = maxi(rows, 1 + (0 if side else i))
	var bells_up: bool = main != null and main.bells != null and main.bells.on() and main.bells.clock(self, W, 4.0 + 20.0 * rows if boss_up else 4.0, ink, T["ink"])

	# ---- the prompt, and the word just found ----
	# (a word found is the bigger news: for its moment it takes the prompt's place, under the boss's bar where that is up; it
	# is not shown while the game is held)
	# (FLOOR_CARD_FIRST: the first dungeon's prompt, and every line at the top, waits while the floor's name is up: main.ts; the word
	# found and the move opened too, their moments held till then (loot.gd, _process above): drawn under the name, a line of the
	# Curse's hidden by it, the bug hunt's third round found)
	var card_up := not floor_card.is_empty()
	var toast_up: bool = loot != null and not loot.toast.is_empty() and not get_tree().paused and not card_up
	_skip_button = Rect2()
	var b: Dictionary = main.guide.banner(not boss_up and not toast_up) if main != null and not card_up and not boss_ends() else {}
	shown_banner = b
	if card_up and main != null:
		main.guide.gesture = {}
		main.guide.point = -1
	# (a narrow screen's notices stand below its top row already, NARROW_TOP, under the boss's bar: only the Bells' clock moves them)
	var notice_y := 4.0 + (20.0 * rows if boss_up else 0.0) + (22.0 if bells_up else 0.0) if W >= 380.0 else NARROW_TOP + (22.0 if bells_up else 0.0)
	_notice_end = 0.0
	if toast_up:
		_toast(loot.toast["word"], loot.toast["t"], notice_y, loot.toast["big"], W)
	elif main != null and not main.move_toast.is_empty() and not get_tree().paused and not card_up:
		_notice_end = _move_toast(int(main.move_toast["skill"]), float(main.move_toast["t"]), notice_y, W)
	elif Words.SLOT_MOMENT_LOOK and _slot_on() and not get_tree().paused and not card_up:
		_notice_end = _slot_toast(float(main.slot_toast["t"]), notice_y, W)
	elif not card_up and not boss_up and not get_tree().paused and lesson_due():
		_lesson_step(get_process_delta_time())
		_notice_end = _lesson_card(notice_y, W)
	elif not b.is_empty() and not boss_up and not bells_up and not (TALK_CLEAR and main != null and main._speech != null and not main._speech.talk_line.is_empty()):
		if not (main != null and main.PortalRun.on() and main.is_home(main.place) and not b.has("lines")):
			_banner(b, W)

	# ---- QUEST TALK: each quest under way, on the left, under the inventory button (main.gd quest_talk_on, guide.gd quest_log) ----
	var log_end := btn_y + btn_h
	# (THUMBS CLEAR: LEVEL UP or NEW TALENT under the INVENTORY button; the quests and the rest written under it)
	for r in [_level_button, _talent_button]:
		if r.size.x > 0.0 and r.position.x < 10.0:
			log_end = maxf(log_end, r.end.y)
	corner_end = log_end * 2.0
	# (THE PORTAL RUN, in town: what to do now a line at the left, nothing over the wheel: hud_anew.gd _at_left)
	if main != null and main.PortalRun.on() and main.is_home(main.place) and not b.is_empty() and not b.has("lines") and main._speech != null and main._speech.talk_line.is_empty():
		for q in [[str(b["text"]), T["accent"] if T.has("accent") else Color("#7af8f0")], [str(b.get("sub", "")), P["white"]]]:
			if q[0] != "":
				log_end += 12.0
				_text(q[0], 4.0, log_end, q[1], {"shadow": ink})
		if str(b.get("skip", "")) != "":
			_skip_button = Rect2(4.0, log_end + 11.0, 44.0, 17.0)
			_skip_what = str(b["skip"])
			_button(_skip_button.position.x, _skip_button.position.y, 44.0, 17.0, "SKIP", true, false, _skip_button.has_point(_here(get_viewport().get_mouse_position())))
			log_end = _skip_button.end.y
	if main != null and not boss_ends() and main.quest_talk_on() and card.is_empty() and floor_card.is_empty():
		var qw := minf(130.0, floorf(W * 0.34))
		# (QUEST_LOG_PLAIN: as wide as its longest line needs, up to the width of what has just happened under it)
		if QUEST_LOG_PLAIN:
			qw = _quest_w(qw, maxf(120.0, floorf(W / 2.0) - 62))
		log_end = _quest_log(4.0, log_end + 6.0, qw, ink)

	# ---- what has just happened ----
	if boss_ends():
		pass
	elif loot != null and _touching():
		# (with fingers: top left, under the inventory button, the newest first and the older below it; on a narrow screen under
		# the prompt too; the place's own name, said on arriving, is written two lines above already: hud.ts)
		var narrow := W < 380.0
		var my2 := log_end + 4
		if narrow and _notice_end > 0.0:
			my2 = maxf(my2, _notice_end + 4)
		# (THE BOSS FOUGHT AGAIN, main.gd _wake_lines: the line of what a fall cost, marked `low`, starts below a lesson's panel while
		# one is up, not behind it)
		if _notice_end > 0.0 and loot.msgs.any(func(m): return bool(m.get("low", false)) and float(m["t"]) < float(m["life"])):
			my2 = maxf(my2, _notice_end + 4)
		for i in range(loot.msgs.size() - 1, maxi(-1, loot.msgs.size() - 5), -1):
			var m: Dictionary = loot.msgs[i]
			if str(m["text"]) == place:
				continue
			var a := clampf(float(m["life"]) - float(m["t"]), 0.0, 1.0)
			for part in PF.wrap(m["text"], W - 12 if narrow else maxf(120.0, floorf(W / 2.0) - 62)):
				_text(part, 4, my2, Color(m["color"], a), {"shadow": Color(ink, a)})
				my2 += 9
	elif loot != null:
		# (with a mouse: above the flask, the newest lowest; when the attacks are stacked they reach across the screen, so above them)
		var msg_w := maxf(120.0, floorf(W / 2.0) - 62)
		var my := bar_top - pbh - 26 if _stacked else H - ps - 26
		for i in range(loot.msgs.size() - 1, maxi(-1, loot.msgs.size() - 5), -1):
			var m: Dictionary = loot.msgs[i]
			var parts: Array = PF.wrap(m["text"], msg_w)
			# (it goes over its last second)
			var a := clampf(float(m["life"]) - float(m["t"]), 0.0, 1.0)
			for k in range(parts.size() - 1, -1, -1):
				_text(parts[k], 4, my, Color(m["color"], a), {"shadow": Color(ink, a)})
				my -= 9

	# ---- what is said to him ----
	if words != "":
		var lines: Array = PF.wrap(words, 260)
		var bh := 10.0 + lines.size() * 9.0 + 12.0
		var bw2 := 276.0
		var bx2 := floorf((W - bw2) / 2.0)
		var by2 := floorf(H * 0.5)
		_box(bx2, by2, bw2, bh, T["bg"], T["edgeHi"])
		for i in lines.size():
			_text(lines[i], bx2 + 8, by2 + 6 + i * 9, T["text"], {"shadow": ink})
		_text("TAP TO GO ON" if preload("res://scripts/phone_words.gd").on() and _touching() and not _pad() else "E: ON", bx2 + bw2 - 6, by2 + bh - 9, T["callHi"], {"align": "right", "font": "small"})

	if not card.is_empty():
		_boss_card(W, H)
	elif not floor_card.is_empty() and _card_ci == null:
		_floor_card(W, H)


## (QUEST TALK) The quests under way, one under the other from (x, y), each its name in the friend's cyan over its short line, a
## cyan bar at their left: where it ends, for what is drawn under it.
## QUEST LOG IN THE GAME'S OWN LETTER (the launch audit of 19 Dec 2026: on the phone the quests under way were in the game's smallest
## letters, hard to read). ON: each quest's name and its line in the game's plain letter (the size of the screen's other words), a
## line of 11 game pixels, the log as wide as its longest line needs, up to the width of what has just happened under it. OFF until his yes to the pictures (docs/audit/2026-12-19/looks/): as before.
## `--questlog=1` turns it on for a run.
## ON since 20 Dec 2026: shown the picture and asked whether the log should be in larger plain letters, he typed: “Yes”
static var QUEST_LOG_PLAIN := true


static func _static_init() -> void:
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--questlog="):
			QUEST_LOG_PLAIN = a == "--questlog=1"
		if a.begins_with("--endlesscard="):
			ENDLESS_CARD_SLIP = a != "--endlesscard=0"


## (QUEST_LOG_PLAIN) The log's width: its longest name or line in the plain letter (and the bar's 5 at its left), no less than `least`,
## no more than `most`.
func _quest_w(least: float, most: float) -> float:
	var need := least
	for q in main.guide.quest_log():
		for t in [str(q[0]), str(q[1])]:
			need = maxf(need, PF.width(t, "normal") + 6.0)
	return minf(need, most)


func _quest_log(x: float, y: float, w: float, ink: Color) -> float:
	var quests: Array = main.guide.quest_log()
	if quests.is_empty():
		return y - 6.0
	var top := y
	var font := "normal" if QUEST_LOG_PLAIN else "small"
	var step := 11 if QUEST_LOG_PLAIN else 8
	for q in quests:
		_text(str(q[0]), x + 5, y, T["accent"], {"font": font, "shadow": ink})
		y += step
		for part in PF.wrap(str(q[1]), w - 5, font):
			_text(part, x + 5, y, T["text"], {"font": font, "shadow": ink})
			y += step
		y += 4
	_rect(x, top - 1, 2, y - top - 3, Color(T["accent"], 0.8))
	return y - 4


## The other of floor 13's pair, alive (pair.ts partnerOf): the Quill for the Scraper, the Scraper for the Quill.
func _partner(m):
	var want := "quill" if m.kind == "scraper" else ("scraper" if m.kind == "quill" else "")
	if want == "":
		return null
	for o in main._monsters.list:
		if is_instance_valid(o) and not o.dead and o.kind == want and o.pack_id == m.pack_id:
			return o
	return null


func _boss():
	if main == null or main._monsters == null:
		return null
	# (the floor's boss: the first that stands, floor 13's pair the one left when the other has fallen: game.ts kill, this.boss)
	var any = null
	for m in main._monsters.list:
		if is_instance_valid(m) and m.boss:
			if not m.dead:
				return m
			if any == null:
				any = m
	return any


# --- the attacks as they read: the words in front, the name, the words behind (hud.ts phrase, drawPhrase) ---

## The pieces of attack `s` as it reads: {kind: word | rune | empty | name | link, text, color, w, word, glow}: the words in
## its slots in front, its name, the words in its slots behind (loadout.gd: a slot not yet open is not there). `tight` 0
## writes every word out; 1 shows the words behind as their rune stones; 2 all of them (four long words do not fit).
func _phrase(s: int, tight: int) -> Array:
	var out: Array = []
	# (THREE RINGS THAT CHANGE THE HOLD, hold_rings.gd: while a ring he wears holds a word, the hold is the ring's move: the word's rune,
	# the move's name in the friend's cyan, how many words are left)
	if s == 1 and hero.rings != null and hero.rings.armed():
		var it = hero.rings.worn()
		var nm: String = str(preload("res://scripts/hold_rings.gd").move_of(it)["verb"])
		var cnt := "x%d" % int(it["hold"]["n"])
		return [_word_piece(str(it["hold"]["w"]), "front", true), {"kind": "name", "text": nm, "color": Color("#7af8f0"), "w": _width(nm)},
			{"kind": "name", "text": cnt, "color": P["white"], "w": _width(cnt)}]
	var front: Array = hero.loadout.front[s]
	var behind: Array = hero.loadout.behind[s]
	# (an empty socket glows while a word he holds could go into it right now: words.ts socketProblem)
	var glow_f := _fits(front)
	var glow_b := _fits(behind)
	# (A NEW WORD SLOT'S MOMENT, words.gd SLOT_MOMENT_LOOK: the new slot, while it is empty, opens out with its moment)
	var fresh := _slot_new_k("front")
	for k in front.size():
		var w = front[k]
		out.append(_word_piece(w, "front", tight >= 2, s, k) if w != null else (_empty_new(glow_f) if k == fresh else _empty(glow_f)))
	var name: String = String(_skills()[s]["name"]).to_upper()
	out.append({"kind": "name", "text": name, "color": P["white"], "w": _width(name)})
	var first := true
	fresh = _slot_new_k("behind")
	for k in behind.size():
		var w = behind[k]
		if w == null:
			out.append(_empty_new(glow_b) if k == fresh else _empty(glow_b))
			continue
		var link := "of" if first else "and"
		out.append({"kind": "link", "text": link, "color": T["dim"], "w": _width(link, "small")})
		out.append(_word_piece(w, "behind", tight >= 1, s, k))
		first = false
	return out


## Could one of the words he holds go into that side's slots now?
## (the words he holds, asked for once for each drawing of the HUD, not for each of its sockets; null outside one)
var _held = null


func _fits(group: Array) -> bool:
	if loot == null or group.is_empty():
		return false
	for w in (_held if _held != null else loot.held()):
		if Words.socket_problem(group, w) == "":
			return true
	return false


## The pieces of move `s`'s whole name, each with its colour (ui/words.ts nameParts): [text, colour].
func _name_parts(s: int) -> Array:
	var parts: Array = []
	for w in Words.AttackNames.in_order(hero.loadout.fronts(s)):
		parts.append([Words.AttackNames.front(w, str(_skills()[s]["name"])).to_upper(), Color(_data["word_color"][w])])
	parts.append([String(_skills()[s]["name"]).to_upper(), P["white"]])
	var first := true
	for w in hero.loadout.behinds(s):
		parts.append(["of" if first else "and", T["dim"]])
		parts.append([_data["words"][w]["behind"], Color(_data["word_color"][w])])
		first = false
	return parts


## UNIQUE ITEMS, THE MOTH'S WING (hud.ts MOTH, mothNow): the word of his a hit has darkened, written grey, its stone greyed; the one
## just come back, a flash of white for 0.3 s.
const MOTH_GREY := Color("#6a6478")
var _moth_dark = null
var _moth_back = null
var _moth_back_at := -9.0


func _moth_now() -> void:
	var U = hero.uniques if hero != null else null
	var now = U.uq["dark"] if U != null else null
	var t := Time.get_ticks_msec() / 1000.0
	if _moth_dark != null and now != _moth_dark:
		_moth_back = _moth_dark
		_moth_back_at = t
	_moth_dark = now.duplicate() if now != null else null
	if _moth_back != null and t - _moth_back_at > 0.3:
		_moth_back = null


static func _moth_is(q, s: int, side: String, k: int) -> bool:
	return q != null and int(q["skill"]) == s and q["side"] == side and int(q["idx"]) == k


func _word_piece(w: String, form: String, rune: bool, s := -1, k := -1) -> Dictionary:
	# (in front, the form the attack takes: attack_names.gd)
	var text: String = _data["words"][w][form] if form != "front" else Words.AttackNames.front(w, str(_skills()[s]["name"]) if s >= 0 else "").to_upper()
	# (ACT 2, THE HUSH on him: his words written dark, hud.ts HUSHED; UNIQUE ITEMS, the Moth's Wing: the dark one grey)
	var dark := _moth_is(_moth_dark, s, form, k)
	var back := not dark and _moth_is(_moth_back, s, form, k)
	var c := HUSHED if hero.hush_t > 0.0 else (MOTH_GREY if dark else (Color.WHITE if back else Color(_data["word_color"][w])))
	var out := {"kind": "rune", "text": text, "color": c, "w": 12.0, "word": w, "grey": dark} if rune else {"kind": "word", "text": text, "color": c, "w": _width(text), "word": w}
	# (THE CENSOR PAINTED ANEW, off: a word he has struck out: his ink lies over it; the button as wide as ever: act2/censor_word.gd)
	if s >= 0 and hero.loadout.struck != null and hero.loadout.is_struck(s, form, k):
		out["ink"] = hero.word_age
	elif s >= 0 and hero.word_back < 0.6 and hero.word_was != null and int(hero.word_was["skill"]) == s and hero.word_was["side"] == form and int(hero.word_was["idx"]) == k:
		out["home"] = hero.word_back
		if hero.word_back < 0.12:
			out["color"] = Color.WHITE
	return out


func _empty(glow: bool) -> Dictionary:
	return {"kind": "empty", "w": float(_data["sizes"]["slot_w"]), "glow": glow}


# --- A NEW WORD SLOT'S MOMENT (words.gd SLOT_MOMENT_LOOK; docs/story/slot_moment.md): built as a new move's moment is ---

## (its timing: the new notch opens out from its middle from SLOT_OPEN_AT over SLOT_OPEN, with a new move's flourish (_flourish);
## lit cyan, a friend's glow, while the moment lasts, settling into the plain notch over its last SLOT_SETTLE seconds)
const SLOT_OPEN_AT := 0.3
const SLOT_OPEN := 0.35
const SLOT_SECS := 3.4
const SLOT_SETTLE := 0.6


## Whether a new slot's moment is up: the look on, a slot opened, and no new move's moment before it.
func _slot_on() -> bool:
	return Words.SLOT_MOMENT_LOOK and main != null and not main.slot_toast.is_empty() and main.move_toast.is_empty()


## The place on `side` ("front", "behind") of the slot whose moment is up; -1, none.
func _slot_new_k(side: String) -> int:
	if not _slot_on() or str(main.slot_toast["side"]) != side:
		return -1
	return int(main.slot_toast["k"])


## The new slot's piece: as wide as it has opened so far (nothing at first, its gap included, so the plate grows with it).
var _slot_full := false


func _empty_new(glow: bool) -> Dictionary:
	var age := float(main.slot_toast["t"])
	var e := 1.0 if _slot_full else _ease_out(clampf((age - SLOT_OPEN_AT) / SLOT_OPEN, 0.0, 1.0))
	var sw := float(_data["sizes"]["slot_w"])
	var gap := float(_data["sizes"]["piece_gap"])
	return {"kind": "empty", "w": (sw + gap) * e - gap, "glow": glow, "new": age, "open": e}


static func _ease_out(k: float) -> float:
	return 1.0 - pow(1.0 - k, 3.0)


## The new slot on a plate, at `x` (where its piece begins): its notch opening out from its middle, a flash of white as it opens,
## then lit cyan and beating; its flourish (a new move's: the flash, the rings, the rays, the sparks); settling into the plain
## notch (glowing or not, as any) as the moment ends.
func _new_notch(p: Dictionary, x: float, y: float, h: float, pulse: bool) -> void:
	var sw := float(_data["sizes"]["slot_w"])
	var sh := float(_data["sizes"]["slot_h"])
	var age: float = p["new"]
	var e: float = p["open"]
	if e <= 0.0:
		return
	var since := age - SLOT_OPEN_AT
	var sy := y + floorf((h - sh) / 2.0)
	var mid := x + maxf(0.0, float(p["w"])) / 2.0
	var cw := maxf(1.0, roundf(sw * e))
	var nx := roundf(mid - cw / 2.0)
	# (the plain notch's colours, what it settles into)
	var glow: bool = p["glow"]
	var edge0: Color = (T["accent"] if pulse else T["accentLo"]) if glow else T["edge"]
	var fill0: Color = (T["accentBg"] if pulse else T["accentBg2"]) if glow else T["slot"]
	var plus0: Color = T["accent"] if glow else T["edge"]
	# (lit: white as it opens, then cyan, beating)
	var beat := 0.5 + 0.5 * sin(since * 9.0)
	var flash := since < 0.16
	var edge1: Color = P["white"] if flash else T["accent"].lerp(P["white"], 0.55 * beat)
	var fill1: Color = T["accent"] if flash else T["accentBg"].lerp(T["accentLo"], 0.35 * beat)
	var plus1: Color = P["white"] if flash else T["accent"].lerp(P["white"], 0.7 * beat)
	var lit := clampf((SLOT_SECS - age) / SLOT_SETTLE, 0.0, 1.0)
	# (its halo, a pixel out, while it is lit)
	if lit > 0.0 and e >= 1.0 and not flash:
		var hc := Color(T["accent"], (0.25 + 0.35 * beat) * lit)
		_rect(nx - 1, sy - 1, cw + 2, 1, hc)
		_rect(nx - 1, sy + sh, cw + 2, 1, hc)
		_rect(nx - 1, sy, 1, sh, hc)
		_rect(nx + cw, sy, 1, sh, hc)
	_rect(nx, sy, cw, sh, edge0.lerp(edge1, lit))
	_rect(nx + 1, sy + 1, cw - 2, sh - 2, fill0.lerp(fill1, lit))
	if e >= 1.0:
		var plus: Color = plus0.lerp(plus1, lit)
		_rect(nx + 3, sy + 6, 5, 1, plus)
		_rect(nx + 5, sy + 4, 1, 5, plus)
	if since >= 0.0 and since <= OPEN_END:
		_flourishes.append([nx + sw / 2.0, sy + sh / 2.0, sw, sh, since])


## The picture of the new slot in its box: an attack's plate, its name as a bar of white letters, its slots on that side as plain
## notches and the new one, the last, lit cyan (opening out with the plates' own, then beating, with a burst of rays as it
## opens). In front: the notches before the name, the new one beside it; behind: after it, the new one furthest out. Drawn twice
## the HUD's size, `z` game pixels to its pixel.
const SLOT_PIC_Z := 2.0


func _slot_pic_size(n: int) -> Vector2:
	return Vector2((2.0 + n * 13.0 + 16.0 + 2.0) * SLOT_PIC_Z, 18.0 * SLOT_PIC_Z)


func _slot_pic(front: bool, n: int, x0: float, y0: float, age: float, fade: float) -> void:
	var z := SLOT_PIC_Z
	var size := _slot_pic_size(n)
	var u := func(v: float) -> float: return v * z
	# the plate
	_box(x0, y0, size.x, size.y, Color(T["bg2"], fade), Color(T["edgeHi"], fade))
	# the attack: his quick attack's picture, at its own size, framed as on a plate
	var icon: String = "ability:" + str(_skills()[0]["icon"])
	var ix: float = x0 + u.call(2.0 + (n * 13.0 if front else 0.0))
	var iy: float = y0 + u.call(1.0)
	_box(ix, iy, u.call(16.0), u.call(16.0), Color(T["slot"], fade), Color(T["edgeHi"], fade))
	_pic(icon, ix, iy, u.call(16.0), u.call(16.0), Color(1, 1, 1, fade))
	# the notches: n - 1 plain, the new one lit
	var since := age - SLOT_OPEN_AT
	var e := _ease_out(clampf(since / SLOT_OPEN, 0.0, 1.0))
	var beat := 0.5 + 0.5 * sin(since * 9.0)
	for k in n:
		var nx: float = x0 + u.call(2.0 + k * 13.0 + (0.0 if front else 18.0))
		var ny: float = y0 + u.call(3.0)
		var nw: float = u.call(11.0)
		var nh: float = u.call(12.0)
		var fresh := k == n - 1
		if not fresh:
			_rect(nx, ny, nw, nh, Color(T["edge"], fade))
			_rect(nx + z, ny + z, nw - 2.0 * z, nh - 2.0 * z, Color(T["slot"], fade))
			_rect(nx + u.call(3.0), ny + u.call(6.0), u.call(5.0), z, Color(T["edge"], fade))
			_rect(nx + u.call(5.0), ny + u.call(4.0), z, u.call(5.0), Color(T["edge"], fade))
			continue
		if e <= 0.0:
			continue
		var flash := since < 0.16
		var cw := maxf(z, roundf(nw * e / z) * z)
		var cx := nx + nw / 2.0
		var lx := roundf((cx - cw / 2.0) / z) * z
		var edge: Color = P["white"] if flash else T["accent"].lerp(P["white"], 0.55 * beat)
		var fill: Color = T["accent"] if flash else T["accentBg"].lerp(T["accentLo"], 0.35 * beat)
		var plus: Color = P["white"] if flash else T["accent"].lerp(P["white"], 0.7 * beat)
		# (its glow round it, a pixel and then two out)
		if not flash:
			_rect(lx - 2.0, ny - 2.0, cw + 4.0, nh + 4.0, Color(T["accent"], (0.12 + 0.18 * beat) * fade))
			_rect(lx - 1.0, ny - 1.0, cw + 2.0, nh + 2.0, Color(T["accent"], (0.2 + 0.25 * beat) * fade))
		_rect(lx, ny, cw, nh, Color(edge, fade))
		_rect(lx + z, ny + z, cw - 2.0 * z, nh - 2.0 * z, Color(fill, fade))
		if e >= 1.0:
			_rect(nx + u.call(3.0), ny + u.call(6.0), u.call(5.0), z, Color(plus, fade))
			_rect(nx + u.call(5.0), ny + u.call(4.0), z, u.call(5.0), Color(plus, fade))
		# (a burst of rays as it opens, turning, white and cyan, gone by 1.2 s)
		if since >= 0.0 and since < 1.2:
			var k2 := since / 1.2
			var cy := ny + nh / 2.0
			for i in 8:
				var t := float(i) / 8.0 * TAU + since * 1.5
				var r0 := 9.0 + 10.0 * k2
				var r1 := r0 + 12.0 * (1.0 - k2)
				var col := Color(P["white"] if i % 2 == 0 else T["accent"], (1.0 - k2) * fade)
				for f in 6:
					var r := r0 + (r1 - r0) * f / 5.0
					_rect(roundf(cx + cos(t) * r * 1.3), roundf(cy + sin(t) * r), 1, 1, col)


## (hud.ts drawMoveToast, for a slot) "NEW WORD SLOT": a slot just opened on his attacks, at the top of the screen for a moment as a
## new move's is: the picture of the new slot, IN FRONT or BEHIND large beside it, and what he can do now (“Set two words in front
## of each attack.”: docs/story/slot_moment.md, part 1). Returns where it ends.
func _slot_toast(age: float, top: float, W: float) -> float:
	var st: Dictionary = main.slot_toast
	var front: bool = str(st["side"]) == "front"
	var n: int = maxi(1, int(st["n"]))
	var big := "IN FRONT" if front else "BEHIND"
	var line := "Set %s %s each attack." % ["a word" if n <= 1 else "two words", "in front of" if front else "behind"]
	var scale := 3 if W >= 380.0 else 2
	var nw := _width(big) * scale
	var pic := _slot_pic_size(n)
	var bw := minf(W - 8.0, maxf(pic.x + 8.0 + nw + 24.0, _width(line) + 20.0))
	var row_h := maxf(9.0 * scale, pic.y)
	var bh := 14.0 + row_h + 14.0
	var bx := floorf((W - bw) / 2.0)
	var by := top - roundf((1.0 - minf(1.0, age / 0.18)) * 10.0)
	var fade := maxf(0.0, 1.0 - (age - 2.8) / 0.5) if age > 2.8 else 1.0
	_box(bx, by, bw, bh, Color(P["white"] if age < 0.1 else T["bg"], 0.92 * fade), Color(T["accent"], 0.92 * fade))
	_text("NEW WORD SLOT", floorf(W / 2.0), by + 4, Color(T["accent"], fade), {"align": "center", "font": "small"})
	var tw := pic.x + 8.0 + nw
	var x := floorf((W - tw) / 2.0)
	_slot_pic(front, n, x, by + 12.0 + floorf((row_h - pic.y) / 2.0), age, fade)
	var lit := age < 0.6 and int(floorf(age * 12.0)) % 2 == 0
	_text(big, x + pic.x + 8.0, by + 12.0 + floorf((row_h - 9.0 * scale) / 2.0), Color(P["white"] if lit else T["accent"], fade), {"scale": scale, "shadow": Color(P["ink"], fade)})
	_text(line, floorf(W / 2.0), by + 14.0 + row_h, Color(T["text"], fade), {"align": "center", "shadow": Color(P["ink"], fade)})
	return by + bh


func _plate_w(ps: Array) -> float:
	var n := 0.0
	for p in ps:
		n += float(p["w"])
	return 20.0 + 4.0 + n + maxf(0.0, ps.size() - 1) * float(_data["sizes"]["piece_gap"]) + 4.0


## (SWIPE AND HOLD) The edge of `r` gone round so far, `k` 0 to 1, clockwise from the middle of its top, `wide` pixels.
func _round(r: Rect2, k: float, wide: float) -> void:
	_rect(r.position.x, r.position.y, r.size.x, wide, T["edge"])
	_rect(r.position.x, r.end.y - wide, r.size.x, wide, T["edge"])
	_rect(r.position.x, r.position.y, wide, r.size.y, T["edge"])
	_rect(r.end.x - wide, r.position.y, wide, r.size.y, T["edge"])
	var left := k * (r.size.x + r.size.y) * 2.0
	var half := r.size.x / 2.0
	for side in 5:
		var long: float = [half, r.size.y, r.size.x, r.size.y, half][side]
		var on := clampf(left, 0.0, long)
		left -= long
		if on <= 0.0:
			break
		match side:
			0: _rect(r.position.x + half, r.position.y, on, wide, T["accent"])
			1: _rect(r.end.x - wide, r.position.y, wide, on, T["accent"])
			2: _rect(r.end.x - on, r.end.y - wide, on, wide, T["accent"])
			3: _rect(r.position.x, r.end.y - on, wide, on, T["accent"])
			4: _rect(r.position.x, r.position.y, on, wide, T["accent"])


## THE ROLL'S MARK: a small box with a turning arrow in it, its wait round its edge.
const ROLL_MARK := 13.0
const ROLL_SIGN := ["..###..", ".#...#.", "#.....#", "#......", "#...#..", ".#.###.", "..#####"]
func _roll_mark(x: float, y: float, ready: float) -> void:
	_box(x, y, ROLL_MARK, ROLL_MARK, T["slot"], T["edgeHi"])
	var on := ready >= 1.0
	for j in 7:
		for i in 7:
			if ROLL_SIGN[j][i] == "#":
				_rect(x + 3 + i, y + 3 + j, 1, 1, T["accent"] if on else T["dim"])
	if not on:
		_round(Rect2(x, y, ROLL_MARK, ROLL_MARK), ready, 1.0)


## THE LESSON OF SWIPE AND HOLD, once on a phone (kept beside the thumb's settings): as a new move's moment is written, two lines. It comes on a floor of a
## dungeon with the big move open and nothing else at the top, and goes after LESSON_FOR, or once he has done both.
const LESSON_FOR := 9.0
var lesson_t := -1.0
var _lesson_told = null
var _lesson_was := [0, 0]


func lesson_due() -> bool:
	if boss_ends():
		return false
	if not Aimed.has_move(hero) or not hero.move_open(2) or not hero.alive or hero.in_town or hero.scene_pace > 0.0:
		return false
	if _lesson_told == null:
		var cf := ConfigFile.new()
		_lesson_told = cf.load(SwipeHold.KEEP) == OK and cf.get_value("big", "told", false) == true
		# (a check of something else is not taught)
		if main._arg("shots") != "" and main._arg("lesson") == "":
			_lesson_told = true
	return not _lesson_told


func _lesson_step(dt: float) -> void:
	if lesson_t < 0.0:
		lesson_t = 0.0
		_lesson_was = [hero.roll.rolls if hero.roll != null else 0, hero.big.made if hero.big != null else 0]
	lesson_t += dt
	var both: bool = hero.roll != null and hero.roll.rolls > _lesson_was[0] and hero.big != null and hero.big.made > _lesson_was[1]
	if lesson_t > LESSON_FOR or (both and lesson_t > 1.0):
		_lesson_told = true
		lesson_t = -1.0
		var cf := ConfigFile.new()
		cf.load(SwipeHold.KEEP)
		cf.set_value("big", "told", true)
		cf.save(SwipeHold.KEEP)


func _lesson_card(top: float, W: float) -> float:
	var name := Aimed.says(hero, "name")
	var lines: Array = ["Swipe to roll.", "Swipe and keep your thumb down for %s." % name]
	if _pad():
		lines = ["Press A to roll.", "Hold A for %s. The right stick aims." % name]
	elif not _touching():
		lines = ["Press SPACE to roll.", "Hold SPACE for %s. The mouse aims." % name]
	elif main._touch.mode == "one":
		lines[1] = "Swipe, then tap at once, for %s." % name
	# (what else his own is to be told of: the Cannoneer's)
	var more := Aimed.says(hero, "lesson")
	var tall := 42.0 + (13.0 if more != "" else 0.0)
	var fade := clampf(minf(lesson_t / 0.18, (LESSON_FOR - lesson_t) / 0.4), 0.0, 1.0)
	var bw := minf(W - 8.0, maxf(maxf(_width(lines[0]), _width(lines[1])), _width(more) if more != "" else 0.0) + 44.0)
	var bx := floorf((W - bw) / 2.0)
	_box(bx, top, bw, tall, Color(T["bg"], 0.92 * fade), Color(T["accent"], 0.92 * fade))
	_text("HOW TO PLAY", floorf(W / 2.0), top + 4, Color(T["accent"], fade), {"align": "center", "font": "small"})
	_text(lines[0], floorf(W / 2.0), top + 13, Color(T["text"], fade), {"align": "center", "shadow": Color(P["ink"], fade)})
	_text(lines[1], floorf(W / 2.0), top + 26, Color(T["text"], fade), {"align": "center", "shadow": Color(P["ink"], fade)})
	if more != "":
		_text(more, floorf(W / 2.0), top + 39, Color(T["text"], fade), {"align": "center", "shadow": Color(P["ink"], fade)})
	return top + tall


## THE LUNGE'S BUTTON (hud.ts): its picture, its words' pips, its wait, SPACE over it, its name with its words, the prompt's arrow.
func _draw_dodge(ex: float, py: float, ps: float, ready: Dictionary, skills: Array, point: int, pulse: bool, ink: Color, W: float) -> void:
	_slot(ex, py, ps, "ability:" + skills[2]["icon"], T["edgeHi"])
	# (its words: a pip for each in its colour, those in front along the top of the button and those behind along the bottom)
	var fi := 0
	for w in hero.loadout.fronts(2):
		_rect(ex + 1 + fi * 5, py + 1, 5, 5, ink)
		_rect(ex + 2 + fi * 5, py + 2, 3, 3, Color(_data["word_color"][w]))
		fi += 1
	if hero.loadout.struck != null and int(hero.loadout.struck["skill"]) == 2 and hero.loadout.is_struck(2, hero.loadout.struck["side"], int(hero.loadout.struck["idx"])):
		_ink_over(ex + 2, py - 4 if hero.loadout.struck["side"] == "front" else py + ps - 12, ps - 4, 16, hero.word_age)
	var bi := 0
	for w in hero.loadout.behinds(2):
		_rect(ex + 1 + bi * 5, py + ps - 6, 5, 5, ink)
		_rect(ex + 2 + bi * 5, py + ps - 5, 3, 3, Color(_data["word_color"][w]))
		bi += 1
	var lunge_cover := clampf(1.0 - float(ready["lunge"]), 0.0, 1.0)
	if Aimed.ON:
		# (HIS BIG MOVE: dim while it waits, its wait running round the button's edge, clockwise from the top)
		if lunge_cover > 0.0:
			_rect(ex + 1, py + 1, ps - 2, ps - 2, Color(P["black"], 0.62))
			_round(Rect2(ex, py, ps, ps), 1.0 - lunge_cover, 2.0)
	elif lunge_cover > 0.0:
		_rect(ex + 1, py + 1, ps - 2, ceilf((ps - 2) * lunge_cover), Color(P["black"], 0.72))
	if ready.has("max") and int(ready["max"][2]) > 1:
		_text(str(int(ready["have"][2])), ex + ps - 2, py + ps - 7, P["white"], {"align": "right", "font": "small", "shadow": ink})
	# (SWIPE+HOLD, swipe_hold.gd on: the swipe is the plain roll now, this move the swipe kept down)
	var key: String = ("HOLD A" if _pad() else ("SWIPE+HOLD" if _touching() else "HOLD SPACE")) if SwipeHold.on else ("A" if _pad() else ("SWIPE" if _touching() else "SPACE"))
	# (a long one kept inside the screen's right edge)
	var kx: float = minf(ex + floorf(ps / 2.0), W - 3.0 - _width(key, "small") / 2.0) if SwipeHold.on else ex + floorf(ps / 2.0)
	_text(key, kx, py - 7, T["accent"] if point == 2 else T["dim"], {"align": "center", "font": "small", "shadow": ink})
	# (its name with its words, in the small letters over its button, once it has any)
	var lunge_named: bool = (not hero.loadout.fronts(2).is_empty() or not hero.loadout.behinds(2).is_empty()) and not _stacked
	var lunge_lines := 1
	if lunge_named:
		var parts := _name_parts(2)
		# (THE BUG HUNT, 24 Nov 2026: a long name, melds in front and behind, ran left over the slow attack's key ("HOLD RIGHT CLICK"):
		# the name kept right of that key, wrapped onto as many lines as it needs, each ending at the screen's edge)
		var left: float = 0.0
		if not _plates.is_empty():
			var sp: Rect2 = _plates[_plates.size() - 1]
			left = sp.position.x + _width("HOLD RIGHT CLICK", "small") + 8.0
		var room: float = maxf(60.0, W - 3 - left)
		var lines: Array = []
		var row_now: Array = []
		var row_w := 0.0
		for i in range(parts.size() - 1, -1, -1):
			var pw := _width(parts[i][0], "small")
			var add: float = pw + (3.0 if not row_now.is_empty() else 0.0)
			if not row_now.is_empty() and row_w + add > room:
				lines.push_front(row_now)
				row_now = []
				row_w = 0.0
				add = pw
			row_now.push_front(parts[i])
			row_w += add
		if not row_now.is_empty():
			lines.push_front(row_now)
		lunge_lines = lines.size()
		for li in lines.size():
			var row: Array = lines[li]
			var rw := 0.0
			for i in row.size():
				rw += _width(row[i][0], "small") + (3.0 if i > 0 else 0.0)
			var nx := W - 3 - rw
			var ny: float = py - 14 - 8 * (lines.size() - 1 - li)
			for p in row:
				nx += _text(p[0], nx, ny, p[1], {"font": "small", "shadow": ink}) + 3
	if hero.shut_i == 2 or (hero.shut_back < 0.7 and hero.shut_was == 2):
		_padlock(Rect2(ex, py, ps, ps))
	if point == 2:
		if pulse:
			_rect(ex, py, ps, 1, T["accent"])
			_rect(ex, py + ps - 1, ps, 1, T["accent"])
			_rect(ex, py, 1, ps, T["accent"])
			_rect(ex + ps - 1, py, 1, ps, T["accent"])
		_arrow(ex + floorf(ps / 2.0), py - ((17 + 8 * (lunge_lines - 1)) if lunge_named else 9), T["accent"])


## AN ATTACK'S PLATE (hud.ts): its picture rimmed in its element's colour, its wait, its charges, its name with its word sockets,
## what makes it over it, the prompt's arrow.
func _draw_plate(s: int, r: Rect2, pieces: Array, keys: Array, ready: Dictionary, skills: Array, asked: bool, hot: bool, pulse: bool, ink: Color, PH: float, PAD: float) -> void:
	_box(r.position.x, r.position.y, r.size.x, r.size.y, T["hot"] if hot or (asked and pulse) else T["bg2"], ((T["accent"] if pulse else T["accentLo"]) if asked else (T["accent"] if hot else T["edge"])))
	var iy := r.position.y + floorf((PH - 20) / 2.0)
	# (a move whose words have given it an element: its picture rimmed in that element's colour)
	var el: String = hero.loadout.r(s)["element"]
	_slot(r.position.x, iy, 20, "ability:" + skills[s]["icon"], Color(_data["element_ramp"][el][2]) if el != "phys" and _data["element_ramp"].has(el) else T["edgeHi"])
	if s == 1:
		var cover := clampf(1.0 - float(ready["whirl"]), 0.0, 1.0)
		var going: bool = hero._act == "whirl" and hero._spun >= 0.0
		if cover > 0.0 and not going:
			_rect(r.position.x + 1, iy + 1, 18, ceilf(18 * cover), Color(P["black"], 0.72))
		if going:
			# (one that is being held: how much of its length is left, as a bar that runs down)
			var left := clampf(1.0 - hero._spun / float(skills[1]["channel"]), 0.0, 1.0)
			_rect(r.position.x + 1, iy + 15, 18, 4, ink)
			_rect(r.position.x + 2, iy + 16, roundf(16 * left), 2, T["accent"])
	# (a move that holds more than one charge: how many it has now, small, in its picture's corner: hud.ts maxCharges)
	if ready.has("max") and int(ready["max"][s]) > 1:
		_text(str(int(ready["have"][s])), r.position.x + 18, iy + 13, P["white"], {"align": "right", "font": "small", "shadow": ink})
	# (THE TINKERER'S TURRETS, heroes/tinkerer_turrets.gd, on: how many stand, a lamp each along the foot of its picture; with all
	# standing the first beats: the next tap blows the oldest up)
	if s == 0 and hero.cls == "tinkerer" and hero.kit != null and hero.kit.TK.TINK_TURRETS:
		var lit: int = hero.kit.turrets_up()
		var most: int = int(hero.kit._C()["most"])
		for k in most:
			var lx := r.position.x + 2 + k * 6
			_rect(lx, iy + 15, 5, 4, ink)
			var beat: bool = k == 0 and lit >= most and fmod(Time.get_ticks_msec() / 1000.0, 0.3) < 0.15
			_rect(lx + 1, iy + 16, 3, 2, P["white"] if beat else (T["accent"] if k < lit else T["edge"]))
	_draw_phrase(pieces[s], r.position.x + 20 + PAD, r.position.y, PH, pulse)
	# (with a finger: TAP and HOLD over the plates, hud.ts `gestures`)
	_text(keys[s] if not _touching() or _pad() else ["TAP", "HOLD"][s], r.position.x + 1, r.position.y - 6, T["dim"], {"font": "small", "shadow": ink})
	if hero.shut_i == s or (hero.shut_back < 0.7 and hero.shut_was == s):
		_padlock(r)
	if asked:
		_arrow(r.position.x + floorf(r.size.x / 2.0), r.position.y - 8, T["accent"])


static func _ease_in_out(k: float) -> float:
	return 2.0 * k * k if k < 0.5 else 1.0 - pow(-2.0 * k + 2.0, 2.0) / 2.0


## (hud.ts wipeOpen) What is drawn next for rect `r` cut to the middle `k` of its width (it opens out from its middle): its drawing
## handed to the clipped layer.
func _wipe_on(r: Rect2, k: float, job: Callable) -> void:
	var ww := maxf(1.0, roundf(r.size.x * (1.0 - pow(1.0 - maxf(0.0, k), 3.0))))
	var cut := Rect2(roundf(r.position.x + (r.size.x - ww) / 2.0) - 1.0, r.position.y - 12.0, ww + 2.0, r.size.y + 14.0)
	_wipe.position = cut.position * 2.0
	_wipe.size = cut.size * 2.0
	_wipe_job = {"job": job}


func _draw_wipe() -> void:
	if _wipe_job.is_empty():
		return
	_ci = _wipe
	_wipe.draw_set_transform(-_wipe.position, 0.0, Vector2(2, 2))
	(_wipe_job["job"] as Callable).call()
	_ci = self


func _draw_over() -> void:
	if _flourishes.is_empty():
		return
	_ci = _over
	_over.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	for f in _flourishes:
		_flourish(f[0], f[1], f[2], f[3], f[4])
	_ci = self


## (hud.ts flourish) The flourish a move comes in with: a flash over it, two rings thrown out flattened as the floor is, turning
## rays, sparks that fly and fall, and its edge lit, pulsing as it settles. `age` in seconds.
func _flourish(cx: float, cy: float, w: float, h: float, age: float) -> void:
	if age < 0.0 or age > OPEN_END:
		return
	var k := age / OPEN_END
	var fade := 1.0 - k
	var wide := sqrt(maxf(1.0, w / maxf(1.0, h)))
	if age < 0.3:
		_rect(roundf(cx - w / 2.0), roundf(cy - h / 2.0), roundf(w), roundf(h), Color(P["white"], (1.0 - age / 0.3) * 0.85))
	for ring in [[0.0, 110.0], [0.18, 70.0]]:
		var a: float = age - float(ring[0])
		if a < 0.0 or a > 0.9:
			continue
		var r: float = 8.0 + float(ring[1]) * (1.0 - pow(1.0 - a / 0.9, 3.0))
		var col := Color(P["white"] if float(ring[0]) > 0.0 else T["accent"], (1.0 - a / 0.9) * 0.9)
		for i in 72:
			var t := float(i) / 72.0 * TAU
			_rect(roundf(cx + cos(t) * r * wide), roundf(cy + sin(t) * r * 0.5), 2, 1, col)
	for i in 14:
		var t := float(i) / 14.0 * TAU + age * 1.8
		var r0 := 6.0 + 46.0 * k
		var r1 := r0 + 34.0 * fade
		var col := Color(P["white"] if i % 2 == 1 else T["accent"], fade * 0.9)
		for f in 13:
			var r := r0 + (r1 - r0) * f / 12.0
			_rect(roundf(cx + cos(t) * r * wide), roundf(cy + sin(t) * r * 0.55), 1, 1, col)
	for i in 40:
		var r1 := fmod(absf(sin(i * 12.9898) * 43758.5453), 1.0)
		var r2 := fmod(absf(sin(i * 78.233) * 12345.678), 1.0)
		var t := r1 * TAU
		var sp := 50.0 + 110.0 * r2
		var x := cx + cos(t) * sp * age * wide
		var y := cy + sin(t) * sp * age * 0.6 - 40.0 * age + 90.0 * age * age
		var sz := 2.0 if i % 5 == 0 else 1.0
		_rect(roundf(x), roundf(y), sz, sz, Color(P["white"] if i % 3 == 0 else T["accent"], clampf(fade * (1.2 - r2 * 0.4), 0.0, 1.0)))
	var pk := maxf(0.0, sin(age * 14.0)) * fade
	if pk > 0.0:
		var c := Color(T["accent"], pk)
		var x0 := roundf(cx - w / 2.0) - 1.0
		var y0 := roundf(cy - h / 2.0) - 1.0
		_rect(x0, y0, roundf(w) + 2.0, 1, c)
		_rect(x0, y0 + roundf(h) + 1.0, roundf(w) + 2.0, 1, c)
		_rect(x0, y0, 1, roundf(h) + 2.0, c)
		_rect(x0 + roundf(w) + 1.0, y0, 1, roundf(h) + 2.0, c)


## (hud.ts drawMoveToast) "NEW MOVE": a move just opened with a level, at the top of the screen for a moment: its picture and its
## name large, and how it is made ("HOLD RIGHT CLICK to WHIRL"). Returns where it ends.
func _move_toast(skill: int, age: float, top: float, W: float) -> float:
	var skills: Array = _skills()
	# (his own move, not the demon's while he is it: the bug hunt's sixth round)
	var sk: Dictionary = Words.skill(hero.own_move_id(skill))
	var name: String = str(sk["name"]).to_upper()
	var scale := 3 if W >= 380.0 else 2
	var nw := _width(name) * scale
	# (ui/guide.ts pressName: with a mouse, a finger or a controller)
	var key: String = main.guide.press_name(skill) if main != null else "SPACE"
	var line := "%s to %s" % [key, str(sk.get("verb", name))]
	var icon: String = "ability:" + str(sk.get("icon", skills[skill]["icon"]))
	var isz := _pic_size(icon)
	var bw := minf(W - 8.0, maxf(isz.x * 2.0 + 8.0 + nw + 24.0, _width(line) + 20.0))
	var row_h := maxf(9.0 * scale, isz.y * 2.0)
	var bh := 14.0 + row_h + 14.0
	var bx := floorf((W - bw) / 2.0)
	var by := top - roundf((1.0 - minf(1.0, age / 0.18)) * 10.0)
	var fade := maxf(0.0, 1.0 - (age - 2.8) / 0.5) if age > 2.8 else 1.0
	_box(bx, by, bw, bh, Color(P["white"] if age < 0.1 else T["bg"], 0.92 * fade), Color(T["accent"], 0.92 * fade))
	_text("NEW MOVE", floorf(W / 2.0), by + 4, Color(T["accent"], fade), {"align": "center", "font": "small"})
	var tw := isz.x * 2.0 + 8.0 + nw
	var x := floorf((W - tw) / 2.0)
	_pic(icon, x, by + 12.0 + floorf((row_h - isz.y * 2.0) / 2.0), isz.x * 2.0, isz.y * 2.0, Color(1, 1, 1, fade))
	var lit := age < 0.6 and int(floorf(age * 12.0)) % 2 == 0
	_text(name, x + isz.x * 2.0 + 8.0, by + 12.0 + floorf((row_h - 9.0 * scale) / 2.0), Color(P["white"] if lit else T["accent"], fade), {"scale": scale, "shadow": Color(P["ink"], fade)})
	_text(line, floorf(W / 2.0), by + 14.0 + row_h, Color(T["text"], fade), {"align": "center", "shadow": Color(P["ink"], fade)})
	return by + bh


func _draw_phrase(ps: Array, x0: float, y: float, h: float, pulse: bool) -> void:
	var x := x0
	var ty := y + floorf((h - 8) / 2.0)
	var sw := float(_data["sizes"]["slot_w"])
	var sh := float(_data["sizes"]["slot_h"])
	for p in ps:
		match p["kind"]:
			"word", "name":
				_text(p["text"], x, ty, p["color"], {"shadow": P["ink"]})
			"link":
				_text(p["text"], x, ty + 3, p["color"], {"font": "small"})
			"rune":
				var k: String = "word:" + p["word"]
				_pic(k, x, y + floorf((h - _pic_size(k).y) / 2.0), -1.0, -1.0, Color(0.5, 0.5, 0.55, 0.6) if p.get("grey", false) else Color.WHITE)
			_ when p.has("new"):
				# (A NEW WORD SLOT'S MOMENT, words.gd SLOT_MOMENT_LOOK: the new one opening out, lit)
				_new_notch(p, x, y, h, pulse)
			_:
				# an empty socket: a dark notch with a plus in it, glowing while a spare word could go in
				var sy := y + floorf((h - sh) / 2.0)
				var glow: bool = p["glow"]
				_rect(x, sy, sw, sh, (T["accent"] if pulse else T["accentLo"]) if glow else T["edge"])
				_rect(x + 1, sy + 1, sw - 2, sh - 2, (T["accentBg"] if pulse else T["accentBg2"]) if glow else T["slot"])
				var plus: Color = T["accent"] if glow else T["edge"]
				_rect(x + 3, sy + 6, 5, 1, plus)
				_rect(x + 5, sy + 4, 1, 5, plus)
		if p.has("ink"):
			_ink_over(x, y, float(p["w"]), h, float(p["ink"]))
		elif p.has("home"):
			_ink_off(x, y, float(p["w"]), h, float(p["home"]))
		x += float(p["w"]) + float(_data["sizes"]["piece_gap"])


# --- A BUTTON LOCKED (THE TURNKEY PAINTED ANEW, off: hero.gd `shut_i`) ---

## Its picture dark, a chain across it from corner to corner, a padlock where they cross, and the seconds left, large. Off, the padlock falls open and drops away.
const LOCK_SHUT := Rect2(0, 0, 13, 17)
const LOCK_OPEN := Rect2(14, 0, 14, 17)
## (held here: a picture let go of as soon as it is asked for is drawn as a white box)
var _padlock_tex: Texture2D = null
func _padlock(r: Rect2) -> void:
	if _padlock_tex == null:
		_padlock_tex = load("res://assets/hud/padlock_anew.png")
	var tex := _padlock_tex
	var mid := r.position + r.size / 2.0
	if hero.shut_i < 0:
		var t: float = hero.shut_back
		var at := Vector2(mid.x - 7.0 + 10.0 * t, mid.y - 9.0 - 34.0 * t + 210.0 * t * t).round()
		_ci.draw_texture_rect_region(tex, Rect2(at, LOCK_OPEN.size), LOCK_OPEN, Color(1, 1, 1, clampf((0.7 - t) / 0.2, 0.0, 1.0)))
		if t < 0.18:
			_rect(r.position.x, r.position.y, r.size.x, r.size.y, Color(1.0, 0.95, 0.8, 0.7 * (1.0 - t / 0.18)))
		return
	var age: float = hero.shut_age
	var on := clampf(age / 0.12, 0.0, 1.0)
	_rect(r.position.x + 1, r.position.y + 1, r.size.x - 2, r.size.y - 2, Color("#070512", 0.74 * on))
	# (the chain drawn tight from both ends to the middle)
	var jolt: float = roundf(sin(hero.shut_try * 70.0) * 2.0) if hero.shut_try < 0.22 else 0.0
	var wide := minf(r.size.x, 78.0) / 2.0
	for c in [Vector2(-1, -1), Vector2(1, 1), Vector2(1, -1), Vector2(-1, 1)]:
		var from := mid + Vector2(c.x * (wide - 1.0), c.y * (r.size.y / 2.0 - 1.0))
		var to := from.lerp(mid, on)
		var n := maxi(2, int(from.distance_to(mid) / 2.6))
		for i in int(n * on):
			var p := (from.lerp(mid, (i + 0.5) / n) + Vector2(jolt * float(i) / n, 0)).round()
			if i % 2 == 0:
				_rect(p.x - 2, p.y - 1, 5, 4, Color("#0a0816"))
				_rect(p.x - 1, p.y, 3, 2, Color("#a8bccb"))
				_rect(p.x, p.y + 1, 1, 1, Color("#282e44"))
			else:
				_rect(p.x - 1, p.y - 1, 3, 4, Color("#0a0816"))
				_rect(p.x, p.y, 1, 2, Color("#5a6a80"))
	if age < 0.08:
		return
	var drop := maxf(0.0, 1.0 - (age - 0.08) / 0.09) * 14.0
	var left := str(ceili(hero.shut_t))
	var num := _width(left)
	# (beside the lock where there is room, else under it)
	var side := r.size.x > 44.0
	var x0 := roundf(mid.x - (LOCK_SHUT.size.x + (num + 4.0 if side else 0.0)) / 2.0 + jolt)
	var y0 := roundf(mid.y - 9.0 - drop - (0.0 if side else 3.0))
	if side:
		_rect(x0 - 2, mid.y - 9, LOCK_SHUT.size.x + num + 8, 18, Color("#070512", 0.7))
	_ci.draw_texture_rect_region(tex, Rect2(Vector2(x0, y0), LOCK_SHUT.size), LOCK_SHUT)
	if age < 0.24:
		_rect(r.position.x, r.position.y, r.size.x, r.size.y, Color(1.0, 0.9, 0.7, 0.6 * (1.0 - age / 0.24)))
	var gold := Color("#ffe08a")
	if side:
		_text(left, x0 + LOCK_SHUT.size.x + 4, roundf(mid.y - 4.0), gold, {"shadow": Color("#0a0816")})
	else:
		_text(left, mid.x, r.end.y - 7.0, gold, {"align": "center", "shadow": Color("#0a0816")})


# --- A WORD STRUCK OUT (THE CENSOR PAINTED ANEW, off: loadout.gd `struck`) ---

## (held here, as the padlock's is)
var _ink_tex: Texture2D = null
## One wet black bar over the word, drawn on it from left to right, `age` seconds ago; it drips.
func _ink_over(x: float, y: float, w: float, h: float, age: float) -> void:
	if _ink_tex == null:
		_ink_tex = load("res://assets/fx/censor_anew_ink.png")
	var tex := _ink_tex
	var on := clampf(age / 0.13, 0.0, 1.0)
	var m := y + floorf(h / 2.0)
	var wide := (w + 11.0) * on
	for row in [0, 4]:
		_ci.draw_texture_rect_region(tex, Rect2(x - 5, m - 9, wide, 18), Rect2(0, row * 96, 768.0 * on, 96))
	if on < 1.0:
		return
	var ink := Color("#05060e")
	for i in 3:
		var at := roundf(x + w * [0.12, 0.47, 0.8][i])
		var slow: float = [1.0, 0.55, 0.8][i]
		var u := fposmod(age * 0.42 * slow + i * 0.37, 1.0)
		var long := 2.0 + minf(4.0, age * 1.5) * slow
		_rect(at, m + 4, 1, roundf(long * (0.6 + 0.4 * u)), ink)
		_rect(at - (1 if u > 0.6 else 0), m + 4 + roundf(long * (0.6 + 0.4 * u)), 2 if u > 0.6 else 1, 2, ink)
		if u < 0.25 and age > 1.2:
			_rect(at, m + 6 + long + roundf(120.0 * u * u), 1, 2, ink)


## The word home again: the ink bursts off it.
func _ink_off(x: float, y: float, w: float, h: float, age: float) -> void:
	var c := Vector2(x + w / 2.0, y + h / 2.0)
	for i in 22:
		var a := fmod(absf(sin(i * 12.9898) * 43758.5453), 1.0)
		var b := fmod(absf(sin(i * 78.233) * 12345.678), 1.0)
		var from := Vector2(x + w * a, c.y + (b - 0.5) * 6.0)
		var v := Vector2((a - 0.5) * 130.0, -40.0 - 70.0 * b)
		var p := from + v * age + Vector2(0, 260.0) * age * age
		var sz := roundf(lerpf(3.0, 1.0, age / 0.6)) + (1.0 if i % 4 == 0 else 0.0)
		_rect(roundf(p.x), roundf(p.y), sz, sz, Color(Color("#05060e"), clampf((0.6 - age) / 0.15, 0.0, 1.0)))


# --- WORD FOUND (hud.ts drawToast): the word just come by, at the top of the screen for a moment ---

## `big`: a new player's first word, the moment the game is about: its rune stone and its name large, with a line saying
## what a word is for (3 s and 0.5 to go); any other, the word on its tile (2.3 s and 0.5 to go). It drops into place.
func _toast(word: String, age: float, top: float, big: bool, W: float) -> void:
	var hue := Color(_data["word_color"][word])
	var name: String = String(_data["words"][word]["name"]).to_upper()
	var icon := "word:" + word
	var isz := _pic_size(icon)
	if big:
		var scale := 3 if W >= 380 else 2
		var nw := _width(name) * scale
		var line := "A power word. Words change your attacks."
		var small := _width(line) > W - 24
		var bw := minf(W - 8, maxf(nw + 12 * 2 + 12 + 24, _width(line, "small" if small else "normal") + 20))
		var bh := 14.0 + 9 * scale + 16
		var bx := floorf((W - bw) / 2.0)
		var by := top - roundf((1.0 - minf(1.0, age / 0.18)) * 10.0)
		_notice_end = by + bh
		var fade := maxf(0.0, 1.0 - (age - 3.0) / 0.5) if age > 3.0 else 1.0
		_box(bx, by, bw, bh, Color(P["white"] if age < 0.1 else T["bg"], 0.92 * fade), Color(hue, 0.92 * fade))
		_rect(bx + 2, by, bw - 4, 1.5, Color(hue, fade))
		_rect(bx + 2, by + bh - 1.5, bw - 4, 1.5, Color(hue, fade))
		_text("WORD FOUND", floorf(W / 2.0), by + 5, Color(T["accent"], fade), {"align": "center", "font": "small"})
		# the rune stone, twice its size, and the word beside it
		var tw := isz.x * 2 + 8 + nw
		var x := floorf((W - tw) / 2.0)
		var lit := age < 0.6 and int(floorf(age * 12.0)) % 2 == 0
		_pic(icon, x, by + 13 + floorf((9 * scale - isz.y * 2) / 2.0), isz.x * 2, isz.y * 2, Color(1, 1, 1, fade))
		_text(name, x + isz.x * 2 + 8, by + 13, Color(P["white"] if lit else hue, fade), {"scale": scale, "shadow": Color(P["ink"], fade)})
		_text(line, floorf(W / 2.0), by + 15 + 9 * scale, Color(T["text"], fade), {"align": "center", "font": "small" if small else "normal", "shadow": Color(P["ink"], fade)})
		return
	var tw2 := 16.0 + _width(name) + 5.0
	var bw2 := maxf(tw2, _width("WORD FOUND", "small")) + 14
	var bx2 := floorf((W - bw2) / 2.0)
	var by2 := top - roundf((1.0 - minf(1.0, age / 0.14)) * 8.0)
	_notice_end = by2 + 32
	var fade2 := maxf(0.0, 1.0 - (age - 2.3) / 0.5) if age > 2.3 else 1.0
	_box(bx2, by2, bw2, 32, Color(T["bg"], 0.9 * fade2), Color(hue, 0.9 * fade2))
	_text("WORD FOUND", floorf(W / 2.0), by2 + 3, Color(T["accent"], fade2), {"align": "center", "font": "small"})
	# (the word on its tile: ui/words.ts drawWordTile)
	var tx := floorf((W - tw2) / 2.0)
	var ty := by2 + 10
	_box(tx, ty, tw2, 18, Color(T["hot"] if age < 0.4 else T["bg2"], fade2), Color(hue, fade2))
	_rect(tx + 1, ty + 1, tw2 - 2, 1, Color(T["edgeHi"] if age < 0.4 else T["edge"], fade2))
	_pic(icon, tx + 2, ty + floorf((18 - isz.y) / 2.0), -1.0, -1.0, Color(1, 1, 1, fade2))
	_text(name, tx + 16, ty + floorf((18 - 8) / 2.0) + 1, Color(hue, fade2))


# --- the prompt at the top (hud.ts drawBanner): one large line and a smaller one under it ---

## Whether a boss's end plays (boss_end.gd).
func boss_ends() -> bool:
	return main != null and main.get("_speech") != null and is_instance_valid(main._speech) and main._speech.hushed()


func _banner(b: Dictionary, W: float) -> void:
	# (QUESTS610, F9_LAIRS: a line for each thing to do, the ward-stone's hunt's DEFEAT each boss: _banner_lines)
	if b.has("lines"):
		_banner_lines(b, W)
		return
	var key: String = b["text"]
	if key != _banner_key:
		_banner_key = key
		_banner_at = _t
	var age := _t - _banner_at
	# (on a wide screen it sits between the corners, the buttons on the left and the map on the right; on a narrow one, a phone
	# held upright, below them: hud.ts drawBanner)
	var wide := W >= 380.0
	var max_w := (W - 156 if wide else W - 12) - 16
	var cap: String = b["caption"]
	var cap_color: Color = T["callHi"] if cap == "WORDSMITHING" else T["accent"]
	var cx := floorf(W / 2.0)
	var rows: Array = []  # [height, width, text, scale, font, kind]
	var scale := 2
	var parts: Array = PF.wrap(b["text"], floorf(max_w / 2.0))
	if parts.size() > (1 if wide else 3):
		scale = 1
		parts = PF.wrap(b["text"], max_w)
	for r in parts:
		rows.append([9.0 * scale, _width(r) * scale, r, scale, "normal", "text"])
	var sub: String = b.get("sub", "")
	if sub != "":
		var font := "normal" if PF.wrap(sub, max_w).size() <= (2 if wide else 3) else "small"
		var i := 0
		for r in PF.wrap(sub, max_w, font):
			rows.append([PF.line(font) + (1.0 if i == 0 else 0.0), _width(r, font), r, 1, font, "sub" if i > 0 else "sub0"])
			i += 1
	var cw := _width(cap, "small")
	# (no caption, no strip for it: the big line at the top: the chained foe's banner)
	var top := 12.0 if cap != "" else 5.0
	var bh := top + 3.0
	for r in rows:
		cw = maxf(cw, r[1])
		bh += r[0]
	var bw := cw + 16
	var bx := floorf((W - bw) / 2.0)
	# (it drops into place when the prompt changes; a panel like any other, the game showing through it a little; on a narrow
	# screen below the corner buttons, the pause button included)
	var by := (3.0 if wide else NARROW_TOP) - roundf((1.0 - minf(1.0, age / 0.16)) * 6.0)
	if BANNER_CLEAR and wide and bx < 4.0 + _width(_place_name()) + 4.0:
		by += 10.0
	_box(bx, by, bw, bh, Color(T["bg"], 0.9), Color(cap_color if age < 0.55 else T["edgeHi"], 0.9))
	_text(cap, cx, by + 4, cap_color, {"align": "center", "font": "small"})
	var y := by + top
	var fresh := age < 0.55 and int(floorf(age * 10.0)) % 2 == 0
	for r in rows:
		if r[5] == "text":
			_text(r[2], cx, y, P["white"] if fresh else T["accent"], {"align": "center", "scale": r[3], "shadow": P["ink"]})
		else:
			_text(r[2], cx, y + (1.0 if r[5] == "sub0" else 0.0), T["text"], {"align": "center", "font": r[4], "shadow": P["ink"]})
		y += r[0]
	_notice_end = by + bh
	# (SKIP: its lesson may be skipped, guide.gd skip; a small plain button under the banner's right end, as wide as a finger wants)
	if str(b.get("skip", "")) != "":
		var sh := 14.0 if _touching() else 11.0
		var sw := maxf(_width("SKIP", "small") + 14.0, 40.0 if _touching() else 0.0)
		_skip_button = Rect2(bx + bw - sw, by + bh + 2.0, sw, sh)
		_skip_what = str(b["skip"])
		_button(_skip_button.position.x, _skip_button.position.y, sw, sh, "SKIP", true, false, _skip_button.has_point(_here(get_viewport().get_mouse_position())))
		_notice_end = _skip_button.end.y


## (hud.ts drawBanner, its lines: QUESTS610's hunt, ui/guide.ts huntBanner) A line for each thing to do: to do, a tick box, what
## to do in the accent's colour (white as it flashes in) and what to do it to in white, large while every one of them fits; just
## done, flashing green; done half a second, a small ticked line in green.
var _ticked := {}


func _banner_lines(b: Dictionary, W: float) -> void:
	var lines: Array = b["lines"]
	var key := "fight:" + ",".join(lines.map(func(l): return str(l["id"])))
	if key != _banner_key:
		_banner_key = key
		_banner_at = _t
	var age := _t - _banner_at
	var wide := W >= 380.0
	var max_w := (W - 156 if wide else W - 12) - 16
	var cap: String = b["caption"]
	var cap_color: Color = T["callHi"] if cap == "WORDSMITHING" else T["accent"]
	var cx := floorf(W / 2.0)
	var big := true
	for l in lines:
		if _width("%s %s" % [l["how"], l["what"]]) * 2.0 + 12.0 > max_w:
			big = false
	var rows: Array = []  # [height, width, line, scale, since]
	for l in lines:
		var id := "%s:%s" % [l["id"], l["how"]]
		if l["done"] and not _ticked.has(id):
			_ticked[id] = _t
		if not l["done"]:
			_ticked.erase(id)
		var since: float = _t - float(_ticked.get(id, _t)) if l["done"] else -1.0
		var text := "%s %s" % [l["how"], l["what"]]
		if l["done"] and since > 0.5:
			rows.append([8.0, 10.0 + _width(text, "small"), l, 0, since])
			continue
		var scale := 2 if big else 1
		rows.append([9.0 * scale + 1.0, 12.0 + _width(l["how"]) * scale + 4.0 * scale + _width(l["what"]) * scale, l, scale, since])
	var cw := _width(cap, "small")
	var bh := 4.0 + 8.0 + 3.0
	# (a line under them all: the ward-stone's hunt, quests_one_floor.gd)
	var under: Array = PF.wrap(str(b.get("sub", "")), max_w) if str(b.get("sub", "")) != "" else []
	for u in under:
		cw = maxf(cw, _width(u))
		bh += 9.0
	for r in rows:
		cw = maxf(cw, r[1])
		bh += r[0]
	var bw := cw + 16
	var bx := floorf((W - bw) / 2.0)
	var by := (3.0 if wide else NARROW_TOP) - roundf((1.0 - minf(1.0, age / 0.16)) * 6.0)
	if BANNER_CLEAR and wide and bx < 4.0 + _width(_place_name()) + 4.0:
		by += 10.0
	_notice_end = by + bh
	_box(bx, by, bw, bh, Color(T["bg"], 0.9), Color(cap_color if age < 0.55 else T["edgeHi"], 0.9))
	_text(cap, cx, by + 4, cap_color, {"align": "center", "font": "small"})
	var y := by + 12
	for r in rows:
		var l: Dictionary = r[2]
		var x := cx - floorf(r[1] / 2.0)
		var text := "%s %s" % [l["how"], l["what"]]
		if int(r[3]) == 0:
			_tick_box(x, y, true)
			_text(text, x + 10, y + 1, T["good"], {"font": "small", "shadow": P["ink"]})
		else:
			var scale: int = r[3]
			var hw := _width(l["how"]) * scale
			var since: float = r[4]
			var flash: bool = (int(floorf(since * 12.0)) % 2 == 0) if l["done"] else (age < 0.5 and int(floorf(age * 10.0)) % 2 == 0)
			_tick_box(x, y + (4.0 if scale == 2 else 1.0), l["done"])
			_text(l["how"], x + 12, y, T["good"] if l["done"] else (P["white"] if flash else T["accent"]), {"scale": scale, "shadow": P["ink"]})
			_text(l["what"], x + 12 + hw + 4 * scale, y, T["good"] if l["done"] else P["white"], {"scale": scale, "shadow": P["ink"]})
		y += r[0]
	for u in under:
		_text(u, cx, y + 1, T["text"], {"align": "center", "shadow": P["ink"]})
		y += 9.0


# --- THE BOSS'S NAME ACROSS THE SCREEN (ui/cards.ts drawBossCard) ---
## In the enemy's colours (pink and gold), large, dropped in with a flash from 1 s into his line, a rule running out to
## either side with a diamond at its end, a band of dark behind it; gone as he begins to fight.
const ENEMY_EDGE := Color("#ff4f8a")
const ENEMY_DEEP := Color("#7a1058")
const ENEMY_GOLD := Color("#ffd27a")
const ENEMY_LIGHT := Color("#fff0a0")
const ENEMY_INK := Color("#0d0716")
const NAME_AT := 1.0


## (how large a name is: the largest that leaves `free` of the screen's width clear, 40 unless its card says: half of it either side)
func card_scale(name: String, W: float) -> int:
	var scale := 3
	while scale > 1 and _width(name) * scale > W - float(card.get("free", 40)):
		scale -= 1
	return scale


func _boss_card(W: float, H: float) -> void:
	var n: String = card["name"]
	var name := n.to_upper() if n.to_lower().begins_with("the ") else "THE " + n.to_upper()
	if preload("res://scripts/bare_film.gd").ON:
		name = preload("res://scripts/bare_film.gd").card(n)
	var scale := card_scale(name, W)
	var w := _width(name) * scale
	var h := 9.0 * scale
	var t: float = card["t"] - NAME_AT
	var left: float = card["secs"] - card["t"]
	if t < 0.0:
		return
	var a := clampf(t / 0.12, 0.0, 1.0) if left > 0.5 else clampf(left / 0.5, 0.0, 1.0)
	if a <= 0.0:
		return
	var ease := func(v: float) -> float: return 1.0 - (1.0 - v) * (1.0 - v)
	var cx := roundf(W / 2.0)
	var drop := roundf((1.0 - ease.call(clampf(t / 0.15, 0.0, 1.0))) * -8.0)
	# (BOSS INTROS, boss_cine.gd: `at`, its height on the screen, set lower by a boss's entrance; else as before)
	var y := roundf(H * float(card.get("at", 0.62))) + drop
	# a band of dark behind it, so that it reads over anything
	_rect(0, y - roundf(h * 0.45), W, roundf(h + h * 0.9), Color(ENEMY_INK, a * 0.55))
	# the rules run out to either side from the name's ends
	var out: float = ease.call(clampf((t - 0.08) / 0.45, 0.0, 1.0)) * minf(70.0, (W - w) / 2.0 - 12.0)
	var ry := y + roundf(h / 2.0)
	_rule(cx - w / 2.0 - 6, cx - w / 2.0 - 6 - out, ry, Color(ENEMY_EDGE, a), Color(ENEMY_GOLD, a))
	_rule(cx + w / 2.0 + 6, cx + w / 2.0 + 6 + out, ry, Color(ENEMY_EDGE, a), Color(ENEMY_GOLD, a))
	# (a flash as it lands: the letters white for a moment; after it, the lower half of the letters gold, a light from above)
	var flash := t < 0.2
	var k := maxi(1, scale / 2)
	_text(name, cx + k, y + 2 * k, Color(ENEMY_DEEP, a), {"align": "center", "scale": scale})
	for d in [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]:
		_text(name, cx + d[0] * k, y + d[1] * k, Color(ENEMY_EDGE, a), {"align": "center", "scale": scale})
	_text(name, cx, y, Color(Color.WHITE if flash else ENEMY_LIGHT, a), {"align": "center", "scale": scale})
	if not flash:
		PF.draw(self, name, cx, y, Color(ENEMY_GOLD, a), {"align": "center", "scale": scale, "from": roundf(h * 0.55)})


## The floor's name card for place `where` (hud.json floor_cards), up for FLOOR_NAMES.secs; a boss's card puts it away.
func floor_card_for(where: String) -> void:
	var c = _data.get("floor_cards", {}).get(where)
	# (a floor the table has not: its names as its layout has them, defs.ts floorTitle)
	if c == null and main != null and main.map != null and main.map.title.has("name"):
		c = main.map.title
	if c == null:
		return
	floor_card = {"name": c["name"], "level": preload("res://scripts/phone_words.gd").card_line(str(c["level"])), "t": 0.0, "secs": float(_data.get("floor_card_secs", 3.4))}
	card = {}


# --- THE FLOOR'S NAME ACROSS THE SCREEN (ui/cards.ts drawFloorCard) ---
## In the stone's pale violet, large, with its level under it in the small letters, spaced out, between two short rules; it
## fades in (0.5 s, dropping 4 pixels) and out (the last 0.8 s).
const STONE_EDGE := Color("#2a2466")
const STONE_FACE := Color("#ece8ff")
const STONE_UNDER := Color("#b0a4e0")
const STONE_SMALL := Color("#a3abd8")
const STONE_INK := Color("#07050a")


## THE ENDLESS LEVEL'S CARD READ OVER THE FLOOR (the launch audit of 19 Dec 2026: on coming into the first endless level, the lines
## under its name, ENDLESS 1, the hero's level and HARDCORE, lay bare on the floor's busy stone and the light round him, the boss's ring
## running through them). ON: on an endless level's card a dark slip lies under those lines, fading in and out with them. ON since his
## yes to the pictures (docs/audit/2026-12-19/looks/endless_card_slip.png), by pop-up, 19 Dec 2026: “Yes, tomorrow (Recommended)”.
## `--endlesscard=0` for a run as before.
static var ENDLESS_CARD_SLIP := true


func _floor_card(W: float, H: float) -> void:
	var name: String = str(floor_card["name"]).to_upper()
	var scale := 2
	while scale > 1 and _width(name) * scale > W - 32:
		scale -= 1
	var h := 9.0 * scale
	var t: float = floor_card["t"]
	var secs: float = floor_card["secs"]
	var a := clampf(t / 0.5, 0.0, 1.0) if t < secs - 0.8 else clampf((secs - t) / 0.8, 0.0, 1.0)
	if a <= 0.0:
		return
	var e := 1.0 - (1.0 - clampf(t / 0.5, 0.0, 1.0)) * (1.0 - clampf(t / 0.5, 0.0, 1.0))
	var cx := roundf(W / 2.0)
	var y := roundf(H * 0.2) + roundf((1.0 - e) * 4.0)
	var k := maxi(1, scale / 2)
	_text(name, cx + k, y + 2 * k, Color(STONE_INK, a), {"align": "center", "scale": scale})
	for d in [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]:
		_text(name, cx + d[0] * k, y + d[1] * k, Color(STONE_EDGE, a), {"align": "center", "scale": scale})
	_text(name, cx, y, Color(STONE_FACE, a), {"align": "center", "scale": scale})
	PF.draw(_ci, name, cx, y, Color(STONE_UNDER, a), {"align": "center", "scale": scale, "from": roundf(h * 0.55)})
	# the level under it, its letters spaced out, between two short rules
	var level: String = str(floor_card["level"]).to_upper()
	var gap := 2.0
	# (THE PHONE'S WORDS: no small line at all, phone_words.gd card_line: what stood under it moves up into its place)
	var no_level := level == ""
	var widths: Array = []
	var lw := 0.0
	for i in level.length():
		var ch := level[i]
		var cw := 3.0 if ch == " " else PF.width(ch, "small")
		widths.append(cw)
		lw += cw
	lw += gap * (level.length() - 1)
	var x := cx - roundf(lw / 2.0)
	var ly := y + h + 5.0
	# (ENDLESS_CARD_SLIP: a dark slip under the lines below the name, so that they read over the floor and what lies on it)
	if ENDLESS_CARD_SLIP and (floor_card.has("warn") or floor_card.has("slip")):
		var sw := lw + 56.0
		# (ONE RUN: past the last floor built the slip without the warning)
		var sh := (0.0 if no_level else 12.0) + (10.0 if floor_card.has("warn") else 0.0)
		if floor_card.has("hero"):
			var hl: String = str(floor_card["hero"])
			sw = maxf(sw, PF.width(hl.to_upper(), "small") + gap * hl.length() + 12.0)
			sh += 12.0
		if floor_card.has("warn"):
			sw = maxf(sw, _width(str(floor_card["warn"]).to_upper()) + 16.0)
		_rect(roundf(cx - sw / 2.0), ly - 4.0, roundf(sw), sh + 4.0, Color(STONE_INK, 0.72 * a))
	for i in level.length():
		var ch := level[i]
		if ch != " ":
			PF.draw(_ci, ch, x + 1, ly + 1, Color(STONE_INK, a), {"font": "small"})
			PF.draw(_ci, ch, x, ly, Color(STONE_SMALL, a), {"font": "small"})
		x += widths[i] + gap
	var ry := ly + 2.0
	if not no_level:
		_rule(cx - lw / 2.0 - 5, cx - lw / 2.0 - 5 - 18, ry, Color(STONE_UNDER, a), Color(STONE_FACE, a))
		_rule(cx + lw / 2.0 + 5, cx + lw / 2.0 + 5 + 18, ry, Color(STONE_UNDER, a), Color(STONE_FACE, a))
	# (XP_BY_LEVEL_SHOWN, loot.gd: the floor's hero level on a line of its own under it, in the same small letters spaced out, no
	# rules; main.gd puts it on the card only with the switch on)
	var below := ly if no_level else ly + 12.0
	if floor_card.has("hero"):
		var hero_line: String = str(floor_card["hero"]).to_upper()
		var hw := 0.0
		for i in hero_line.length():
			hw += (3.0 if hero_line[i] == " " else PF.width(hero_line[i], "small")) + (gap if i > 0 else 0.0)
		var hx := cx - roundf(hw / 2.0)
		for i in hero_line.length():
			var ch := hero_line[i]
			if ch != " ":
				PF.draw(_ci, ch, hx + 1, below + 1, Color(STONE_INK, a), {"font": "small"})
				PF.draw(_ci, ch, hx, below, Color(STONE_SMALL, a), {"font": "small"})
			hx += (3.0 if ch == " " else PF.width(ch, "small")) + gap
		below += 12.0
	# (ENDLESS MODE: the warning under it, in the enemy's pink, in the letters of the screen's lines, to be read at a glance)
	# (THE PORTAL RUN: the boss's name in its place: portal_run.gd arrive)
	if floor_card.has("warn") or floor_card.has("aim"):
		var warn: String = str(floor_card.get("warn", floor_card.get("aim", ""))).to_upper()
		var wy := below
		_text(warn, cx + 1, wy + 1, Color(Color("#0d0716"), a), {"align": "center"})
		_text(warn, cx, wy, Color(Color("#ff4f8a"), a), {"align": "center"})


func _rule(x0: float, x1: float, y: float, c: Color, tip: Color) -> void:
	var a := minf(x0, x1)
	var b := maxf(x0, x1)
	if b - a < 2:
		return
	_rect(roundf(a), roundf(y), roundf(b - a), 1, c)
	var tx := roundf(x1)
	var ty := roundf(y)
	_rect(tx - 1, ty - 1, 3, 3, tip)
	_rect(tx, ty - 2, 1, 5, tip)
	_rect(tx - 2, ty, 5, 1, tip)


## His three moves as the bar shows them; SWIPE AND HOLD on, the third is his big move (aimed.gd says).
func _skills() -> Array:
	var out: Array = _skills_own()
	if hero == null or not Aimed.has_move(hero):
		return out
	out = out.duplicate()
	var third: Dictionary = (out[2] as Dictionary).duplicate()
	third["name"] = Aimed.says(hero, "name").capitalize()
	third["icon"] = Aimed.says(hero, "icon")
	out[2] = third
	return out


## His three moves as the bar shows them: his class's own (hud.json skillsOf; tools/godot_hud.ts), the Warrior's where there is none.
func _skills_own() -> Array:
	var of: Dictionary = _data.get("skillsOf", {})
	# (THE WARLOCK AS THE DEMON: its three on his buttons)
	if hero != null and hero.kit != null and hero.kit.get("form") == "demon" and of.has(hero.cls + ":demon"):
		return of[hero.cls + ":demon"]
	# (THE DEMON, a hero of his own: heroes/demon.gd; the same three signs)
	if hero != null and hero.cls == "demon" and of.has("warlock:demon"):
		return of["warlock:demon"]
	# (THE SIX NEW HEROES: heroes/six.gd)
	if hero != null and Six.is_six(hero.cls):
		return Six.hud_skills(hero.cls)
	# (THE WARRIOR'S BATTLE AXE AND WARHAMMER: their three on his buttons once his tree picks one: hero.gd arm)
	if hero != null and hero.cls == "warrior" and of.has("warrior:" + str(hero.weapon)):
		return of["warrior:" + str(hero.weapon)]
	# (THE WARRIOR'S WHIRL: in his hold's place, one spin pressed, till his tree's Whirlwind makes it the Whirlwind: hero.gd arm; his
	# word of 22 Nov 2026)
	if hero != null and hero.cls == "warrior" and hero.loadout.id(1) == "whirl" and of.has("warrior"):
		var gs: Array = (of["warrior"] as Array).duplicate()
		var wd: Dictionary = preload("res://scripts/words.gd").skill("whirl")
		gs[1] = {"id": "whirl", "name": wd["name"], "icon": "whirl", "cooldown": wd["cooldown"], "channel": 0, "key": "RIGHT CLICK"}
		return gs
	# (THE MAGE'S AND THE RANGER'S MOVES TO LEARN, THE TINKERER'S CONTRAPTION: whatever is in each place now, its own name and icon: hud.json `skillInfo`)
	var info: Dictionary = _data.get("skillInfo", {})
	if hero != null and not hero.loadout.form_moves.is_empty() and of.has(hero.cls) and hero.cls in ["mage", "ranger", "tinkerer"]:
		var out: Array = []
		for i in 3:
			var id: String = hero.loadout.id(i)
			var base: Dictionary = of[hero.cls][i]
			# (THE TINKERER'S TURRETS, heroes/tinkerer_turrets.gd, on: her tap by its new name)
			if id == "contraption" and hero.kit != null and hero.kit.TK.TINK_TURRETS:
				var tur: Dictionary = (info[id] as Dictionary).duplicate()
				tur["name"] = hero.kit.TK.SKILL["contraption"]["name"]
				tur["key"] = base["key"]
				out.append(tur)
				continue
			if info.has(id) and id != base["id"]:
				var d: Dictionary = (info[id] as Dictionary).duplicate()
				d["key"] = "LEFT CLICK" if i == 0 else ("HOLD RIGHT CLICK" if float(d["channel"]) > 0.0 else "RIGHT CLICK")
				out.append(d)
			else:
				out.append(base)
		return out
	if hero != null and of.has(hero.cls):
		return of[hero.cls]
	return _data["skills"]


## The place's name at the top left, as it is shown (THE PRACTICE ROOM: its own, in the friend's cyan: hud.ts).
func _place_name() -> String:
	if main != null and main.get("practice") == true and not filmed:
		return "Practice room"
	# (THE PHONE'S WORDS: a floor by its own name, phone_words.gd place_of)
	# (THE PORTAL RUN: the level, and the place: portal_run.gd name_here)
	if main != null and main.map != null and not main.is_home(main.place) and main.PortalRun.active(main):
		return main.PortalRun.name_here(main)
	if preload("res://scripts/phone_words.gd").on() and main != null and main.map != null and not main.is_home(main.place) and str(main.map.title.get("name", "")) != "":
		return preload("res://scripts/phone_words.gd").place_of(main.map.title)
	return _data["places"].get(main.place if main != null else "", main.place_title() if main != null else "")
