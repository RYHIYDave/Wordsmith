## THE SMALL MAP, top right, and what it opens (ui/hud.ts minimap, wayMarks, drawMap; ui/panels.ts drawPause; main.ts), in
## game pixels (two picture pixels to one), in the HUD's own colours and letters (hud.gd):
##   THE SMALL MAP: the floor round him, a tile a pixel (a tile to the right is one pixel right and half a pixel down, as the
##     floor lies on the screen), what he has seen (sight.gd): floor in sight bright, floor seen before dim, wall dark; and on
##     it the waypoint (bright once awake), the town's gate, floor 1's gate home, the stairwell once it opens, chests seen and
##     not yet opened, the fallen wordsmith until he is searched, the monsters in sight (the boss, a champion, an elite, and
##     whoever is awake), and him in white.
##   THE LARGE MAP (M, or a press on the small one; not in town): everything seen so far, as large as fits (up to three
##     times), with its legend; the game is held while it is open, and a click or M closes it.
##   THE PAUSE BUTTON under the small map, and Esc (a controller's START): the game held, the controls as a short table,
##     RESUME and the sound on or off. (The game's third button, END RUN, waits for the title screen.) Esc also closes the
##     gear screen, as in the game.
##   THE AUDIO OPTIONS (audio_opts.gd, its switch AUDIO_OPTIONS): the pause panel's middle button "Audio" in place of "Sound on";
##     pressed, the panel shows "Audio" and the four sliders one under the other, and Back (or Esc) to the pause panel again.
extends Control

const PF := preload("res://scripts/pixel_font.gd")
const PrizeCarry := preload("res://scripts/prize_carry.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const AudioOpts := preload("res://scripts/audio_opts.gd")
const QuestLook := preload("res://scripts/quest_look.gd")
const SwipeHold := preload("res://scripts/swipe_hold.gd")
const Aimed := preload("res://scripts/aimed.gd")
## (THE HIDDEN DIAGNOSTICS PAGE, its switch off: five taps on the pause panel's heading open it over the paused game: diag_page.gd)
const DiagPage := preload("res://scripts/diag_page.gd")

## "END RUN" ASKS FIRST (the launch audit, 13 Dec 2026, phone-ux K): the pause panel's "End run" gave a hero of one's own up at
## one tap, 2 points from "Audio" on a phone. With END_RUN_ASK on, its first tap arms it and says plainly that the hero will be
## lost (the class cards' pattern: "Press CONFIRM again to start over. Your saved Warrior will be lost."); the second tap ends
## the run; a tap anywhere else, Esc, back, or the panel closing disarms it. A test hero's or the practice room's "Leave" loses
## nothing and is as before. OFF till his yes to its pictures (docs/mockups/end_run_ask/); `--endrunask=1` (or `0`) for a run.
## Checked by `--only=endrunask` (check_end_run_ask.gd).
## (ON at his yes, 13 Dec 2026, by pop-up: “Yes, ask first (Recommended)”)
static var END_RUN_ASK := true
## (the first tap given: the next ends the run)
var end_armed := false
## (SAVE AND EXIT pressed, and the save could not be written: the button says so)
var unsaved := false

## ICONS FOR WHAT HE FINDS (his pick, 27 Nov 2026, asked how the map should grow, “It's really a relic of insanely early builds of
## this game.  It can have way more functionality”: “Icons for what you find”): small pictures in place of the dots, on the small map
## and the large one, a legend of them under the large one: a chest, the waypoint, the way down, the way home, a stronghold (its
## gate, where its altar is), a bell (the Muffled Bell, the bells to ring), the fallen wordsmith, a boss (a skull), a rare pack (a crown), a
## prize carrier (a gem). ON at his yes to their pictures (docs/mockups/map_icons), 27 Nov 2026: “Yes, turn them on (Recommended)”.
static var MAP_ICONS := true
## (each 5 by 5: "#" the mark's own colour, "." nothing; drawn on a dark shadow a pixel down and right)
const ICONS := {
	"chest": ["#####", "#...#", "##.##", "#...#", "#####"],
	"way": [".###.", "#...#", "#.#.#", "#...#", ".###."],
	"down": ["....#", "...##", "..###", ".####", "#####"],
	"home": [".###.", "##.##", "#...#", "#...#", "#...#"],
	"hold": ["#.#.#", "#####", ".#.#.", ".###.", ".#.#."],
	"bell": ["..#..", ".###.", ".###.", "#####", "..#.."],
	"body": ["...##", "..##.", ".##..", "##...", "#...."],
	"boss": [".###.", "#.#.#", "#####", ".#.#.", "....."],
	"rare": ["#.#.#", "#####", "#####", ".....", "....."],
	"prize": ["..#..", ".###.", "#####", ".###.", "..#.."],
	"chained": ["##...", "#.##.", "##.##", ".##.#", "...##"],
	"bird": [".##..", "###..", ".####", "..###", "..#.."],
	# (QUEST PIECES NOT LEFT BEHIND: a quest piece lying, or still carried: quest_guard.gd)
	"quest": [".###.", ".###.", "..#..", ".....", "..#.."],
}
const ICON_NAMES := {"chest": "chest", "way": "waypoint", "down": "way down", "home": "way home", "hold": "stronghold", "bell": "bell", "body": "fallen wordsmith", "boss": "boss", "rare": "rare pack", "prize": "prize carrier", "chained": "chained foe", "bird": "songbird", "quest": "quest piece"}

## (hud.ts minimap: how far round him the small map looks, in tiles; its height)
const R := 36
const MH := 46.0
const Slate := preload("res://scripts/slate.gd")
const Pages := preload("res://scripts/pages_anew.gd")


## Where the small map and the pause button stand (THE MENUS PAINTED ANEW, slate.gd ON: side by side, the button a thumb's size, both clear of the
## screen's round corner).
func _pause_r(W: float) -> Rect2:
	if not Slate.ON:
		return Rect2(W - 14 - 4, MH + 7, 14, 12)
	return Rect2(W - maxf(4.0, 20.0 - (get_viewport_rect().size.x - position.x - size.x) / 2.0) - Slate.TALL / 2.0, 6, Slate.TALL / 2.0, Slate.TALL / 2.0)


## (the place that hears the finger, larger than what is drawn: slate.gd)
func _pause_spot(W: float) -> Rect2:
	var r := _pause_r(W)
	if not Slate.ON:
		return r
	var d: Rect2 = Slate.spot(Rect2(r.position * 2.0, r.size * 2.0))
	return Rect2(d.position / 2.0, d.size / 2.0)


func _map_r(W: float) -> Rect2:
	var mw := minf(66.0, floorf(W * 0.2))
	if not Slate.ON:
		return Rect2(W - mw - 4, 4, mw, MH)
	mw = minf(60.0, mw)
	return Rect2(_pause_r(W).position.x - 7.0 - mw, 9, mw, 40)

## (what the port's keys do: panels.ts drawPause's table, for the keys this version has)
const HELP := [["MOVE", "WASD"], ["ATTACK", "left button"], ["SLOW ATTACK", "right button"], ["EVADE", "Space"], ["FLASK", "Q"], ["INTERACT", "E"], ["INVENTORY", "Tab"], ["MAP", "M"]]
## (with a finger: ui/panels.ts drawPause, its table for a phone)
## (with a controller being played with: its buttons)
const HELP_PAD := [["MOVE", "left stick"], ["AIM", "right stick"], ["ATTACK", "RT"], ["SLOW ATTACK", "LT"], ["EVADE", "A"], ["FLASK", "X"],
	["INTERACT", "B"], ["INVENTORY", "Y"], ["LEVEL UP", "D-pad up"], ["MAP", "BACK"]]
const HELP_TOUCH := [["MOVE", "left thumb"], ["ATTACK", "tap"], ["SLOW ATTACK", "hold"], ["EVADE", "swipe"], ["FLASK", "tap it"], ["INVENTORY", "tap an attack"]]

var main  # main.gd
var hud  # hud.gd: its colours
var inv  # inventory.gd
## ("": the game goes on; "map": the large map; "pause": the pause panel; "death": a fallen hero's screen, main.gd death_info)
var open := ""
## (how long what is open has been up: ONE LIFE's second in which nothing answers, one_life.gd GUARD)
var _shown_t := 0.0
const OneLife := preload("res://scripts/one_life.gd")

var T := {}
var P := {}
var _t := 0.0
var _img: Image
var _tex: ImageTexture
var _key := ""
## (the large map: everything seen so far, added to as he sees more: hud.ts chartFor)
var _chart: Image
var _chart_tex: ImageTexture
var _chart_of = null
var _done := PackedByteArray()
var _x0 := 0
var _y0 := 0
var _x1 := -1
var _y1 := -1
var _resume_at := -1
var _hits: Array = []
var _enter_was := true
## THE AUDIO OPTIONS in the pause panel: shown (in place of the table); the row the keys are on (lit once a key has been used);
## the row held (-1: none)
var audio := false
var aud_sel := 0
var aud_drag := -1
var _aud_keys := false


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	process_mode = Node.PROCESS_MODE_ALWAYS
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	for pair in [["map", KEY_M], ["pause", KEY_ESCAPE]]:
		if not InputMap.has_action(pair[0]):
			InputMap.add_action(pair[0])
			var e := InputEventKey.new()
			e.physical_keycode = pair[1]
			InputMap.action_add_event(pair[0], e)


func _process(dt: float) -> void:
	_t += dt
	if main == null or main.hero == null:
		return
	# (the start screen, or the class cards, over everything: nothing of the game's own answers)
	if main._title != null or main._cards != null:
		return
	# (THE AD REVIVE's question up, or its ad: nothing of the map's or the pause panel's answers: ad_revive.gd)
	if main.get("_revive") != null and main._revive.up():
		queue_redraw()
		return
	# (THE DAILY FLOOR's panel up, or a talk one taps through (talk_panel.gd): its own keys)
	if main.has_node("DailyPanel") or main.has_node("TalkPanel"):
		return
	# (the hidden diagnostics page up over the pause panel: its own keys and presses, the panel held under it)
	if DiagPage.host != null:
		return
	# (a press that closed a panel lets the game go on the frame after, so that it is not a blow as well)
	if _resume_at >= 0 and Engine.get_process_frames() > _resume_at:
		_resume_at = -1
		if open == "" and (inv == null or not inv.visible):
			get_tree().paused = false
	if inv != null and inv.visible:
		# (the gear screen is up, and holds the game itself: Esc closes it, as in the game)
		open = ""
		if Input.is_action_just_pressed("pause"):
			inv.toggle()
	elif open == "onelife":
		# (ONE LIFE: read, by its own button; Esc does nothing)
		_shown_t += get_process_delta_time()
		var enter := Input.is_key_pressed(KEY_ENTER)
		if (enter and not _enter_was) or Input.is_action_just_pressed("interact"):
			_press("onelife")
		_enter_was = enter
	elif open == "death":
		_shown_t += get_process_delta_time()
		# (the fallen hero's screen: Enter presses its button, as in the game, but not one already held as it came up; Esc does
		# nothing)
		var enter := Input.is_key_pressed(KEY_ENTER)
		if (enter and not _enter_was) or Input.is_action_just_pressed("interact"):
			_press("death")
		_enter_was = enter
	elif Input.is_action_just_pressed("pause"):
		# (the audio options shown: Esc back to the pause panel)
		if open == "pause" and audio:
			_audio_back()
		else:
			show_panel("" if open != "" else "pause")
	elif Input.is_action_just_pressed("map") and not main.is_home(main.place) and open != "pause":
		show_panel("" if open == "map" else "map")
	queue_redraw()


## Open the large map ("map") or the pause panel ("pause"), or close whichever is open ("").
func show_panel(what: String) -> void:
	if what == open:
		return
	end_armed = false
	unsaved = false
	open = what
	_shown_t = 0.0
	_enter_was = Input.is_key_pressed(KEY_ENTER)
	if audio:
		_audio_back()
	if what != "":
		get_tree().paused = true
		_resume_at = -1
		if what == "map":
			_chart_up()
	else:
		_resume_at = Engine.get_process_frames()
		# (the click that closed it is no blow, held or not: main.gd _drop_held_clicks)
		if main != null:
			main._drop_held_clicks()


## (TOUCH, touch.gd) Whether a touch here is a press of the small map (it opens the large one) or of the pause button.
func claims(p: Vector2) -> bool:
	# (in its own game pixels: it stands within the phone's safe area, main.gd place_safe)
	p -= position / 2.0
	var W := floorf(size.x / 2.0)
	if main != null and not main.is_home(main.place) and _map_r(W).has_point(p):
		return true
	return _pause_spot(W).has_point(p)


func _input(e: InputEvent) -> void:
	if DiagPage.host != null:
		return
	if open == "pause" and audio and main != null and main.hero != null:
		# (the audio options: a slider held follows the pointer or the finger, and is let go; the arrow keys)
		if e is InputEventMouseMotion and aud_drag >= 0:
			# (a finger's moves come forwarded (touch.gd); the mouse put where a finger is moves by itself, its button up: not a drag)
			if e.device == InputEvent.DEVICE_ID_EMULATION or e.button_mask & MOUSE_BUTTON_MASK_LEFT != 0:
				audio_drag((e.position - position) / 2.0)
			get_viewport().set_input_as_handled()
			return
		if e is InputEventMouseButton and not e.pressed and e.button_index == MOUSE_BUTTON_LEFT and aud_drag >= 0:
			audio_release()
			get_viewport().set_input_as_handled()
			return
		if e is InputEventKey and e.pressed and not e.echo and e.keycode in [KEY_UP, KEY_DOWN, KEY_LEFT, KEY_RIGHT]:
			audio_key(e.keycode)
			get_viewport().set_input_as_handled()
			return
	if not (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT):
		return
	if main == null or main.hero == null or (inv != null and inv.visible):
		return
	# (MENUS_ANEW: the start screen's own buttons stand where the small map and the pause button lie under it)
	if Slate.ON and main.get("_title") != null:
		return
	if main.get("_revive") != null and main._revive.up():
		return
	var p: Vector2 = (e.position - position) / 2.0
	if open == "pause" and audio:
		audio_press(p)
		get_viewport().set_input_as_handled()
		return
	if open == "map":
		show_panel("")
		get_viewport().set_input_as_handled()
		return
	if open == "pause" or open == "death" or open == "onelife":
		var hit := false
		for h in _hits:
			if h[0].has_point(p):
				hit = true
				_press(h[1])
				break
		# ("END RUN" ASKS FIRST: a tap anywhere else disarms it)
		if not hit:
			end_armed = false
			# (the hidden diagnostics page, its switch on: five taps on the heading)
			if open == "pause" and DiagPage.on() and DiagPage.pause_head.has_point(p):
				DiagPage.pause_tap(self)
		# (a press that began the game again may have taken this screen away: main.gd _begin_again)
		if is_inside_tree():
			get_viewport().set_input_as_handled()
		return
	var W := floorf(size.x / 2.0)
	if not main.is_home(main.place) and _map_r(W).has_point(p):
		show_panel("map")
		get_viewport().set_input_as_handled()
	elif _pause_spot(W).has_point(p):
		show_panel("pause")
		get_viewport().set_input_as_handled()


## (ONE RUN) On a floor with a hero of his own: no giving up there.
func held_in() -> bool:
	return main != null and main.OneRun.on() and main.trial == 0 and not main.practice and main.boss_fight == null and not main.is_home(main.place)


## Whether "End run" asks first (END_RUN_ASK, or `--endrunask`), for a hero of one's own.
func _end_asks() -> bool:
	var on: bool = END_RUN_ASK or (main != null and main.OneRun.on())
	if main != null and main.has_method("_arg") and main._arg("endrunask") != "":
		on = main._arg("endrunask") == "1"
	return on and main != null and main.trial == 0 and not main.practice


func _press(what: String) -> void:
	if what != "quit":
		end_armed = false
	match what:
		"resume":
			show_panel("")
		"onelife":
			if _shown_t < OneLife.GUARD:
				return
			show_panel("")
			main.one_life_told()
		"death":
			# (ONE LIFE: nothing tapped by accident as it comes up)
			if OneLife.on() and _shown_t < OneLife.GUARD:
				return
			open = ""
			main.death_done()
		"sound":
			if AudioOpts.AUDIO_OPTIONS:
				audio = true
				aud_sel = 0
				aud_drag = -1
				_aud_keys = false
			else:
				AudioServer.set_bus_mute(0, not AudioServer.is_bus_mute(0))
		"exit":
			# (SAVE AND EXIT: main.gd save_and_exit)
			unsaved = not main.save_and_exit()
			if not unsaved:
				open = ""
		"quit":
			if _end_asks() and not end_armed:
				end_armed = true
				return
			end_armed = false
			open = ""
			main.end_run()
		"limit":
			main.flip_limit()
		"aim":
			if main._touch != null:
				main._touch.flip_aim()
		"sides":
			if main._touch != null:
				main._touch.flip_sides()
		"maim":
			if main._touch != null:
				main._touch.flip_mouse_aim()
		"turn":
			main.flip_turn()
		"pass":
			var sh = main.get("shop")
			if sh != null and sh.pass_for_sale() and sh.busy == "":
				_click()
				sh.buy(sh.PASS)
		"swipehold":
			main.flip_swipehold()


## THE "NO ADS" PASS in the pause panel (ad_revive.gd, shop.gd PASS): with the ad revive on and a store to buy from.
func _pass_shown() -> bool:
	var sh = main.get("shop") if main != null else null
	return main != null and main.get("_revive") != null and sh != null and sh.on and sh.pass_on


## Its row: NO-ADS PASS and its price, a padlock-free plain button with the pass's mark (the friend's cyan, as the revive it
## gives); WAIT... while it is bought; bought, YOURS, and nothing to press; the store not reached, said in it.
func _pass_button(r: Rect2) -> void:
	var sh = main.get("shop")
	var x := r.position.x
	var y := r.position.y
	var w := r.size.x
	var h := r.size.y
	var label := "NO-ADS PASS: %s" % sh.price(sh.PASS)
	var col: Color = T["accent"]
	if sh.has_pass():
		label = "NO-ADS PASS: YOURS"
		col = T["dim"]
		_box(x, y, w, h, T["bg"], T["edge"])
	elif sh.busy == sh.PASS:
		label = "WAIT..."
		col = T["dim"]
		_box(x, y, w, h, T["bg"], T["edge"])
	else:
		_hits.append([r, "pass"])
		if sh.why != "" and sh.busy == "":
			label = "STORE NOT REACHED: TRY AGAIN"
		var hot := r.has_point((get_viewport().get_mouse_position() - position) / 2.0)
		_box(x, y, w, h, T["hot"] if hot else T["accentBg2"], T["accent"] if hot else T["accentLo"])
	var tw := PF.width(label, "normal")
	var sx := x + floorf((w - tw - 14.0) / 2.0)
	var ty := y + floorf((h - 8.0) / 2.0) + 1.0
	# (the pass's mark: a small screen with an ad's play sign in it, struck through: the ad gone)
	_rect(sx, ty - 1, 11, 1, col)
	_rect(sx, ty + 6, 11, 1, col)
	_rect(sx, ty - 1, 1, 8, col)
	_rect(sx + 10, ty - 1, 1, 8, col)
	for i in 5:
		_rect(sx + 4, ty + 0.5 + i, mini(i, 4 - i) + 1, 1, col)
	var strike: Color = T["bad"] if not sh.has_pass() else col
	for i in 11:
		_rect(sx + i, ty - 1 + floorf(i * 0.7), 1, 2, strike)
	_text(label, sx + 14.0, ty, T["text"] if col == T["accent"] else col)


# --- the game's drawing kit (ui/ui.ts), in game pixels, as hud.gd has it ---

func _rect(x: float, y: float, w: float, h: float, c: Color) -> void:
	if w > 0.0 and h > 0.0:
		draw_rect(Rect2(x, y, w, h), c)


func _block(x: float, y: float, w: float, h: float, c: Color) -> void:
	if w < 4 or h < 4:
		_rect(x, y, w, h, c)
		return
	_rect(x + 1, y, w - 2, h, c)
	_rect(x, y + 1, w, h - 2, c)
	_rect(x + 0.5, y + 0.5, w - 1, h - 1, c)


func _box(x: float, y: float, w: float, h: float, fill: Color, edge: Color) -> void:
	_block(x, y, w, h, edge)
	if w < 4 or h < 4:
		_rect(x + 0.5, y + 0.5, w - 1, h - 1, fill)
		return
	_rect(x + 1, y + 0.5, w - 2, h - 1, fill)
	_rect(x + 0.5, y + 1, w - 1, h - 2, fill)


func _text(s: String, x: float, y: float, c: Color, opts := {}) -> float:
	return PF.draw(self, s, x, y, c, opts)


## ui.ts drawButton: a pink block for the one thing to press, else a plain one (brighter under the pointer); its label.
func _button(x: float, y: float, w: float, h: float, label: String, small := false, primary := false, color = null) -> void:
	var hot := Rect2(x, y, w, h).has_point((get_viewport().get_mouse_position() - position) / 2.0)
	if primary:
		_box(x, y, w, h, T["callHi"] if hot else T["call"], P["white"] if hot else T["callHi"])
	else:
		_box(x, y, w, h, T["hot"] if hot else T["bg2"], T["accent"] if hot else T["edgeHi"])
	var th := 5.0 if small else 8.0
	_text(label, x + floorf(w / 2.0), y + floorf((h - th) / 2.0) + (0.0 if small else 1.0), P["white"] if primary else (color if color != null else T["text"]), {"align": "center", "font": "small" if small else "normal"})


# --- the screen ---

func _draw() -> void:
	if main == null or main.hero == null or main.map == null or hud == null or hud.T.is_empty() or preload("res://scripts/bare_film.gd").ON:
		return
	T = hud.T
	P = hud.P
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var W := floorf(size.x / 2.0)
	var H := floorf(size.y / 2.0)
	var mr := _map_r(W)
	# (THE PORTAL RUN: not over the wheel in town)
	var way = main.town.way_out if main.town != null and is_instance_valid(main.town) else null
	var clear: bool = way == null or way.wheel == null or not way.on_screen().intersects(Rect2(mr.position * 2.0 + position, mr.size * 2.0).grow(6.0))
	if Slate.ON and clear:
		draw_set_transform(Vector2.ZERO)
		Slate.cut(self, Rect2(mr.position * 2.0, mr.size * 2.0).grow(6.0), Slate.EDGE, 8.0)
		Slate.cut(self, Rect2(mr.position * 2.0, mr.size * 2.0).grow(4.0), Slate.INK, 7.0)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	if clear:
		_small(mr.position.x, mr.position.y, mr.size.x, mr.size.y)
	if not main.is_home(main.place) and not (preload("res://scripts/phone_words.gd").on() and main._touch != null and main._touch.on):
		_text("M", mr.position.x + 2, mr.position.y + 2, T["dim"], {"font": "small", "shadow": P["ink"]})
	var pr := _pause_r(W)
	if Slate.ON:
		draw_set_transform(Vector2.ZERO)
		var pd := Rect2(pr.position * 2.0, pr.size * 2.0)
		Slate.slab(self, pd)
		for k in 2:
			draw_rect(Rect2(pd.get_center() + Vector2(-8 + k * 10, -11), Vector2(6, 20)), Slate.TEXT)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	else:
		_button(pr.position.x, pr.position.y, pr.size.x, pr.size.y, "II", true)
	_keys()
	if open == "map":
		_large(W, H)
	elif open == "pause":
		_pause(W, H)
	elif open == "death":
		_death(W, H)
	elif open == "onelife":
		_one_life(W, H)
	elif main.hero != null and not main.hero.alive and main.hero.stays_down and main._fell_for >= 0.0:
		# (he is falling: the screen darkens a little round him as he goes down: main.ts)
		_rect(0, 0, W, H, Color(P["black"], 0.3 * minf(1.0, main._fell_for / main.FALL_SEEN)))


## FLOOR 5, THE TEMPLE DOOR'S KEYS (ui/hud.ts): top left, after the inventory button (and the word he may place, and the stone
## he may carry): a key for each the door wants, whole for each he holds and faint for each he lacks, and how many of how
## many; from when he has been told of the door or holds one, until the door is open.
func _keys() -> void:
	var T = main.temple
	# (FLOOR 2 LONGER, THE CELL ROW: the turnkey's key, held till it opens the vault: cell_row.gd)
	var CR = main.get("cell_row")
	if (T == null or not is_instance_valid(T)) and CR != null and is_instance_valid(CR) and CR.key_held:
		var kp: Array = hud._data["pics"].get("key", [])
		if kp.is_empty():
			return
		var spare0: int = main.loot.spare() if main.loot != null else 0
		var kx0 := 4.0 + PF.width("INVENTORY (I)", "small") + 10.0 + 3.0 + (26.0 if spare0 > 0 else 0.0) + (16.0 if main.loot != null and main.loot.quest != "" else 0.0) + 7.0
		var cy0 := 24.0 + 13.0 / 2.0
		if preload("res://scripts/turnkey_anew.gd").TURNKEY_ANEW:
			var nk: Texture2D = preload("res://scripts/turnkey_anew.gd").held_key()
			# (beside the flask, never over it)
			draw_texture_rect(nk, Rect2(roundf(maxf(kx0 - 9.0, hud._flask.end.x + 5.0)), roundf(cy0 - nk.get_height() / 4.0), nk.get_width() / 2.0, nk.get_height() / 2.0), false)
			return
		draw_texture_rect_region(hud._tex, Rect2(roundf(kx0 - kp[4] / 2.0), roundf(cy0 - kp[5] / 2.0), kp[2] / 2.0, kp[3] / 2.0), Rect2(kp[0], kp[1], kp[2], kp[3]))
		return
	if T == null or not is_instance_valid(T) or not (T.told or T.keys > 0) or T.open:
		return
	var p: Array = hud._data["pics"].get("key", [])
	if p.is_empty():
		return
	# (after the rune and the count of the words he holds, where there are any: hud.gd)
	var spare: int = main.loot.spare() if main.loot != null else 0
	var kx := 4.0 + PF.width("INVENTORY (I)", "small") + 10.0 + 3.0 + (26.0 if spare > 0 else 0.0) + (16.0 if main.loot != null and main.loot.quest != "" else 0.0) + 7.0
	var cy := 24.0 + 13.0 / 2.0
	for i in T.need:
		draw_texture_rect_region(hud._tex, Rect2(roundf(kx - p[4] / 2.0), roundf(cy - p[5] / 2.0), p[2] / 2.0, p[3] / 2.0), Rect2(p[0], p[1], p[2], p[3]), Color(1, 1, 1, 1.0 if i < T.keys else 0.35))
		kx += 13.0
	_text("%d/%d" % [T.keys, T.need], kx - 4.0, roundf(cy - 3.0), Color("#dcaa52"), {"font": "small", "shadow": P["ink"]})


## Whether a tile has been seen, and whether it is in sight now (the town is seen whole).
func _seen(i: int) -> bool:
	var s = main.sight
	return s == null or s.explored[i] == 1


func _lit(i: int) -> bool:
	var s = main.sight
	return s == null or s.visible_now[i] == 1


## WHAT IS MARKED ON BOTH MAPS (hud.ts minimap, drawMap): [tile x, tile y, colour, its size on the small map, on the large
## one (0: not on it), whether it is a way down].
func _marks() -> Array:
	var map: FloorMap = main.map
	var out: Array = []
	var town: bool = main.is_home(main.place)
	# (in town the way out is the gate in the back wall)
	if town and main.town != null:
		for s in main.town.data.get("stations", []):
			if s["kind"] == "gate":
				out.append([floori(s["x"]), floori(s["y"]) - 1, P["tl4"], 2, 4, false, "home"])
		# (THE PORTAL RUN: the wheel)
		if main.PortalRun.on() and main.town.portal != null:
			out.append([floori(main.town.portal.at.x), floori(main.town.portal.at.y), P["tl5"], 3, 5, false, "way"])
	# (wayMarks: the waypoint, the stairwell once it is open, floor 1's gate home)
	if main._way != null and _seen_at(floori(main._way.at.x), floori(main._way.at.y)):
		out.append([floori(main._way.at.x), floori(main._way.at.y), P["tl4"] if main._way.awake else P["tl2"], 2, 4, false, "way"])
	# (ONE FLOOR IS ONE RUN: the waypoint home at the floor's end, once it is there; the ways out lead nowhere else)
	var hw = main.home_way
	if hw != null and is_instance_valid(hw):
		if hw.open():
			out.append([floori(hw.at.x), floori(hw.at.y), P["tl4"], 3, 5, false, "way"])
	elif main._stairs != null and main._stairs.opened >= 0:
		var st: Dictionary = map.stairs[main._stairs.opened]
		if _seen_at(int(st["x"]), int(st["y"])):
			out.append([int(st["x"]) + (1 if st["way"] == "x" else 0), int(st["y"]) + (0 if st["way"] == "x" else 1), P["bn3"], 2, 4, true, "down"])
	# (THE TOWN'S STAIRS BLOCKED: floor 1's gate home not marked once its stairs have caved in: it leads nowhere)
	var gate_gone: bool = main.place == "floor1" and main.stairs_blocked_on() and main.loot != null and main.loot.stairs_caved
	if not town and not gate_gone and map.ways is Dictionary and int(map.ways.get("gate", -1)) >= 0 and int(map.ways["gate"]) < map.doors.size():
		var mid: Dictionary = map.doors[int(map.ways["gate"])]["middle"]
		if _seen_at(floori(mid["x"]), floori(mid["y"])):
			out.append([floori(mid["x"]), floori(mid["y"]), P["tl4"], 2, 4, false, "home"])
	# (chests that have been seen and not yet opened, so that a vault left for later can be found again; and the fallen
	# wordsmith, until his satchel has been searched)
	for p in map.props:
		if p["kind"] == "chest" and int(p["state"]) == 0 and _seen_at(int(p["tx"]), int(p["ty"])):
			out.append([int(p["tx"]), int(p["ty"]), P["gd4"], 2, 3, false, "chest"])
	var body = main.loot._body if main.loot != null else null
	if not town and body != null and not body["searched"] and _seen_at(floori(body["at"].x), floori(body["at"].y)):
		out.append([floori(body["at"].x), floori(body["at"].y), P["tl5"], 3, 4, false, "body"])
	# (ICONS: the cult's strongholds, story or endless, at their gate once seen: the cult's red while its altar waits at the
	# gate, grey once the hall is taken; the altar stands at the gate, so one icon is both)
	if MAP_ICONS and not town and main.holds != null:
		var H = main.holds
		for q in H.data.get("holds", []):
			var n := int(q["n"])
			var gx := floori(float(q["gx"]))
			var gy := floori(float(q["gy"]))
			if _seen_at(gx, gy):
				var won: bool = n < H.st.size() and bool(H.st[n]["won"])
				out.append([gx, gy, P["st6"] if won else P["bl4"], 2, 4, false, "hold"])
	# (THE SONGBIRD MADE PLAIN: the broken bird before the throne, the King fallen, once seen, in the quest's cyan: act3/quest1620.gd)
	var q16 = main.get("quest1620")
	if not town and q16 != null and q16.songbird_signs() and q16.bird_spot() != null:
		var b: Vector2 = q16.bird_spot()
		if _seen_at(floori(b.x), floori(b.y)):
			out.append([floori(b.x), floori(b.y), P["tl5"], 3, 4, false, "bird"])
	if main._monsters != null:
		for m in main._monsters.list:
			if not is_instance_valid(m) or m.dead or not m.seen:
				continue
			var tx := floori(m.world.x)
			var ty := floori(m.world.y)
			# (THE PRIZE CARRIERS: one carrying Plundering or Greed, a larger mark in the prize's colour: prize_carry.gd)
			if PrizeCarry.ON and PrizeCarry.prize_of(m) != "":
				out.append([tx, ty, PrizeCarry.color_of(m), 3, 4, false, "prize"])
				continue
			# (THE CHAINED FOE MADE PLAIN: one held in chains, his own mark in the quest's cyan: chained_rare.gd)
			if m.chained == 1 and preload("res://scripts/chained_rare.gd").signs():
				out.append([tx, ty, P["tl5"], 3, 4, false, "chained"])
				continue
			if m.boss:
				out.append([tx, ty, P["bl4"], 3, 4, false, "boss"])
			elif m.champion:
				out.append([tx, ty, P["fr5"], 3, 4, false, "rare"])
			elif m.elite:
				out.append([tx, ty, P["fr4"], 2, 3, false])
			elif m.state != "sleep":
				out.append([tx, ty, P["bl3"], 1, 0, false])
	# (QUEST PIECES NOT LEFT BEHIND: each quest piece lying on the floor, seen or not, and one a foe still carries, in the quest items'
	# green, over whatever else is there: quest_guard.gd)
	var qg = main.get("quest_guard")
	if not town and qg != null and qg.on():
		for p in qg.pieces():
			if not p["own_mark"]:
				out.append([floori(p["at"].x), floori(p["at"].y), QuestLook.GREEN, 3, 4, false, "quest"])
	return out


## (ICONS) An icon `name` with its middle at (cx, cy), each of its pixels `k` across, in `c`, on a dark shadow.
func _icon(name: String, cx: float, cy: float, k: int, c: Color) -> void:
	var rows: Array = ICONS[name]
	var x0 := cx - 2 * k
	var y0 := cy - 2 * k
	for pass_ in 2:
		for r in 5:
			var row: String = rows[r]
			for q in 5:
				if row[q] == "#":
					if pass_ == 0:
						_rect(x0 + q * k + 1, y0 + r * k + 1, k, k, Color(P["black"], 0.9))
					else:
						_rect(x0 + q * k, y0 + r * k, k, k, c)


func _has_icon(m: Array) -> bool:
	return MAP_ICONS and m.size() > 6 and ICONS.has(str(m[6]))


func _seen_at(tx: int, ty: int) -> bool:
	var map: FloorMap = main.map
	return tx >= 0 and ty >= 0 and tx < map.w and ty < map.h and _seen(ty * map.w + tx)


## hud.ts minimap.
func _small(x: float, y: float, w: float, h: float) -> void:
	var map: FloorMap = main.map
	var hx := floori(main.hero.world.x)
	var hy := floori(main.hero.world.y)
	_rect(x, y, w, h, Color(P["black"], 0.6))
	var iw := int(w)
	var ih := int(h)
	# (the tiles' picture is kept while he stands on the same tile, for half a second at most)
	var key := "%d,%d,%d,%d,%d,%d" % [hx, hy, iw, ih, int(_t * 2.0), map.get_instance_id()]
	if key != _key or _img == null:
		_key = key
		_tiles(map, hx, hy, iw, ih)
	draw_texture_rect(_tex, Rect2(x, y, w, h), false)
	var cx := x + floorf(w / 2.0)
	var cy := y + floorf(h / 2.0)
	var marks := _marks()
	# (ACT 2, THE BELLS: his word, 18 Oct 2026, 05:31: "I’d like the affected area of the hush to be visible on the minimap
	# somehow": the Hush's ground and the bells still to ring, act2/bells.gd on_map)
	if main.bells != null and main.bells.on() and not main.is_home(main.place):
		var veil := func(tx: int, ty: int, c: Color, a: float) -> void:
			var px: float = cx + (tx - ty) - (hx - hy)
			var py: float = cy + floorf(((tx + ty) - (hx + hy)) / 2.0)
			if px >= x + 1 and py >= y + 1 and px < x + w - 1 and py < y + h - 1:
				_rect(px, py, 1, 1, Color(c, a))
		for bm in main.bells.on_map(hx, hy, maxi(iw, ih), veil, _seen_at):
			marks.append(bm + ["bell"])
	marks.append([hx, hy, P["white"], 2, 0, false])
	for m in marks:
		var s: float = m[3]
		var px: float = cx + (m[0] - m[1]) - (hx - hy)
		var py: float = cy + floorf(((m[0] + m[1]) - (hx + hy)) / 2.0)
		if _has_icon(m):
			if px - 2 < x + 1 or py - 2 < y + 1 or px + 4 >= x + w or py + 4 >= y + h:
				continue
			_icon(str(m[6]), px, py, 1, m[2])
			continue
		if px < x + 1 or py < y + 1 or px >= x + w - s or py >= y + h - s:
			continue
		_rect(px, py, s, s, m[2])
	var edge: Color = T["edge"]
	if Slate.ON:
		return
	_rect(x, y, w, 1, edge)
	_rect(x, y + h - 1, w, 1, edge)
	_rect(x, y, 1, h, edge)
	_rect(x + w - 1, y, 1, h, edge)


## The small map's tiles, painted into its own little picture.
func _tiles(map: FloorMap, hx: int, hy: int, w: int, h: int) -> void:
	if _img == null or _img.get_width() != w or _img.get_height() != h:
		_img = Image.create(w, h, false, Image.FORMAT_RGBA8)
		_tex = null
	_img.fill(Color(0, 0, 0, 0))
	var lit: Color = T["edgeHi"]
	var dim: Color = T["hot"]
	var wall: Color = T["bg2"]
	var cx := w / 2
	var cy := h / 2
	for ty in range(maxi(0, hy - R), mini(map.h - 1, hy + R) + 1):
		for tx in range(maxi(0, hx - R), mini(map.w - 1, hx + R) + 1):
			var px := cx + (tx - ty) - (hx - hy)
			if px < 1 or px >= w - 1:
				continue
			var py := cy + floori(((tx + ty) - (hx + hy)) / 2.0)
			if py < 1 or py >= h - 1:
				continue
			var i := ty * map.w + tx
			if not _seen(i):
				continue
			var k := map.tiles[i]
			if k == FloorMap.FLOOR:
				_img.set_pixel(px, py, lit if _lit(i) else dim)
			elif k == FloorMap.WALL:
				_img.set_pixel(px, py, wall)
	if _tex == null:
		_tex = ImageTexture.create_from_image(_img)
	else:
		_tex.update(_img)


## hud.ts chartFor: everything seen so far, in one picture, added to as he sees more.
func _chart_up() -> void:
	var map: FloorMap = main.map
	var cw := map.w + map.h
	var ch := ceili((map.w + map.h) / 2.0) + 1
	if _chart == null or _chart_of != map:
		_chart_of = map
		_chart = Image.create(cw, ch, false, Image.FORMAT_RGBA8)
		_chart.fill(Color(0, 0, 0, 0))
		_chart_tex = null
		_done.resize(map.w * map.h)
		_done.fill(0)
		_x0 = cw
		_y0 = ch
		_x1 = -1
		_y1 = -1
	var floor_c: Color = T.get("edgeHi", hud.T["edgeHi"])
	var wall_c: Color = T.get("bg2", hud.T["bg2"])
	for i in map.w * map.h:
		if _done[i] == 1 or not _seen(i):
			continue
		_done[i] = 1
		var k := map.tiles[i]
		if k != FloorMap.FLOOR and k != FloorMap.WALL:
			continue
		var tx := i % map.w
		var ty := i / map.w
		var px := tx - ty + map.h - 1
		var py := (tx + ty) >> 1
		_chart.set_pixel(px, py, floor_c if k == FloorMap.FLOOR else wall_c)
		_x0 = mini(_x0, px)
		_x1 = maxi(_x1, px)
		_y0 = mini(_y0, py)
		_y1 = maxi(_y1, py)
	if _chart_tex == null:
		_chart_tex = ImageTexture.create_from_image(_chart)
	else:
		_chart_tex.update(_chart)


## hud.ts drawMap: the dungeon map, filling the screen.
func _large(W: float, H: float) -> void:
	var map: FloorMap = main.map
	var ink: Color = P["ink"]
	_rect(0, 0, W, H, Color(P["black"], 0.85))
	if _chart_of != map:
		_chart_up()
	if _x1 < _x0:
		return
	# (as large as fits, up to three times; what has been seen in the middle of the screen; if even once is too big for the
	# screen, the map is centred on him instead)
	var top := 6
	var avail_w := int(W) - 12
	var avail_h := int(H) - top - (26 if Slate.ON else 30)
	var bw := _x1 - _x0 + 1
	var bh := _y1 - _y0 + 1
	var k := maxi(1, mini(3, mini(avail_w / bw, avail_h / bh)))
	var fits := bw * k <= avail_w and bh * k <= avail_h
	var hx := floori(main.hero.world.x)
	var hy := floori(main.hero.world.y)
	var ox: int = floori((W - bw * k) / 2.0) - _x0 * k if fits else floori(W / 2.0) - (hx - hy + map.h - 1) * k
	var oy: int = top + floori((avail_h - bh * k) / 2.0) - _y0 * k if fits else floori(H / 2.0) - ((hx + hy) >> 1) * k
	draw_texture_rect(_chart_tex, Rect2(ox, oy, _chart.get_width() * k, _chart.get_height() * k), false)
	var marks := _marks()
	var down := false
	# (ACT 2, THE BELLS: the Hush's ground and the bells still to ring, as on the small map)
	if main.bells != null and main.bells.on() and not main.is_home(main.place):
		var veil := func(tx: int, ty: int, c: Color, a: float) -> void:
			_rect(ox + (tx - ty + map.h - 1) * k, oy + ((tx + ty) >> 1) * k, k, k, Color(c, a))
		for bm in main.bells.on_map(hx, hy, maxi(map.w, map.h), veil, _seen_at):
			marks.append(bm + ["bell"])
	# (himself last: a dark square, and on it one that blinks)
	marks.append([hx, hy, ink, 0, 6, false])
	marks.append([hx, hy, P["white"] if int(floorf(_t * 3.0)) % 2 == 0 else P["tl5"], 0, 4, false])
	for m in marks:
		if m[5]:
			down = true
		if int(m[4]) <= 0:
			continue
		if _has_icon(m):
			_icon(str(m[6]), ox + (m[0] - m[1] + map.h - 1) * k, oy + ((m[0] + m[1]) >> 1) * k, 2, m[2])
			continue
		var s: int = int(m[4]) + k - 1
		_rect(ox + (m[0] - m[1] + map.h - 1) * k - (s >> 1), oy + ((m[0] + m[1]) >> 1) * k - (s >> 1), s, s, m[2])
	# (the legend, on its own dark strip so that the dimmed screen under it does not show through)
	if not Slate.ON:
		_rect(0, H - 25, W, 25, P["black"])
	var ly := H - 10
	var items: Array = [[P["white"], "you"], [P["gd4"], "chest"], [P["fr5"], "guardian"], [P["bl4"], "boss"], [P["tl4"], "way home"]]
	if down:
		items.append([P["bn3"], "way down"])
	# (ICONS: the legend is the icons on this map, each once, in their own colour)
	if MAP_ICONS:
		items = [[P["white"], "you"]]
		var had := {}
		for m in marks:
			if _has_icon(m) and not had.has(str(m[6])):
				had[str(m[6])] = true
				items.append([m[2], "portal" if str(m[6]) == "way" and main.PortalRun.on() else ICON_NAMES[str(m[6])], str(m[6])])
	if Slate.ON:
		Pages.legend(self, items, func(it, at):
			if it.size() > 2:
				draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
				_icon(it[2], floorf(at.x / 2.0), floorf(at.y / 2.0), 1, it[0])
			else:
				draw_rect(Rect2(at - Vector2(6, 6), Vector2(12, 12)), it[0]))
		return
	var width := 0.0
	for it in items:
		width += (7 if it.size() > 2 else 5) + PF.width(it[1], "small") + 7
	var lx := floorf((W - width) / 2.0)
	for it in items:
		if it.size() > 2:
			_icon(it[2], lx + 2, ly + 2, 1, it[0])
			lx += 7
		else:
			_rect(lx, ly + 1, 3, 3, it[0])
			lx += 5
		lx += _text(it[1], lx, ly, T["text"], {"font": "small", "shadow": ink}) + 7
	_text("tap to close" if main._touch != null and main._touch.on else "click or M to close", floorf(W / 2.0), ly - 9, T["dim"], {"align": "center", "font": "small", "shadow": ink})


## (SWIPE+HOLD on, his try switch: swipe_hold.gd) The table's EVADE row two: the swipe, Space or A let go quickly the ROLL; the
## swipe kept down, Space or A held, the swipe move. Off, the table as it was.
func _swipehold_help(help: Array) -> Array:
	if not SwipeHold.on:
		return help
	var out: Array = []
	for r in help:
		if r[0] == "EVADE":
			out.append(["ROLL", r[1]])
			out.append([Aimed.says(main.hero, "name") if main.hero != null and Aimed.has_move(main.hero) else "EVADE", {"swipe": "swipe + hold", "Space": "hold Space", "A": "hold A"}.get(r[1], r[1])])
		else:
			out.append(r)
	return out


## panels.ts drawPause: the game held; the controls as a short table; RESUME and the sound.
func _pause(W: float, H: float) -> void:
	if audio:
		_pause_audio(W, H)
		return
	if Slate.ON:
		_hits = Pages.pause(self)
		return
	# (on a phone, how the attacks are aimed, over the cooldowns' switch, and over that PLAY UPRIGHT or PLAY SIDEWAYS: ui/panels.ts
	# drawPause, `opt.aim` and `turn` with a finger only; its buttons taller and its table a phone's)
	var touch: bool = main._touch != null and main._touch.on
	var bh := 18.0 if touch else 13.0
	var help: Array = _swipehold_help(HELP_PAD if main.pad_live else (HELP_TOUCH if touch else HELP))
	# (THE SIDES SWAPPED, touch.gd swapped: the right thumb moves him)
	if touch and not main.pad_live and main._touch.swapped():
		help = help.map(func(r): return ["MOVE", "right thumb"] if r[0] == "MOVE" else r)
	# (THE SIDES' OPTION, touch.gd SWAP_SIDES: MOVE: LEFT THUMB or RIGHT THUMB, a row over ATTACKS)
	var sides_row: bool = touch and main._touch.sides_on()
	var key_w := 0.0
	var val_w := 0.0
	for r in help:
		key_w = maxf(key_w, PF.width(r[0], "small"))
		val_w = maxf(val_w, PF.width(r[1], "small"))
	key_w += 8
	var pw := minf(W - 8, 250.0)
	# (PLAY UPRIGHT taken out at his word: main.gd UPRIGHT_ON; the aim's row alone over the three)
	# (AUTO AIM WITH A MOUSE: on a computer the ATTACKS switch too, its own two ways: touch.gd mouse_aim)
	var rows: int = (2 if main.UPRIGHT_ON else 1) if touch else (1 if main._touch != null and not main.pad_live else 0)
	if sides_row:
		rows += 1
	# (THE "NO ADS" PASS, with the ad revive on and a store to buy from: a row of its own over the rest: ad_revive.gd, shop.gd PASS)
	var pass_row := _pass_shown()
	if pass_row:
		rows += 1
	# (HIS TRY SWITCH, TRY: SWIPE+HOLD, over them all, with a finger, a mouse or a controller: swipe_hold.gd, main.gd flip_swipehold)
	# (gone with SWIPE AND HOLD FOR EVERY HERO on: aimed.gd SWIPE_HOLD_ALL)
	var try_row := 0 if Aimed.SWIPE_HOLD_ALL else 1
	var ph := minf(H - 6, 18 + help.size() * 7 + 8 + bh + 6 + (bh + 3) * (rows + try_row))
	var px := floorf((W - pw) / 2.0)
	var py := maxf(3.0, floorf((H - ph) / 2.0))
	var bw := floorf((pw - 14) / 2.0) if held_in() else floorf((pw - 16) / 3.0)
	var by := py + ph - bh - 5
	# (ABILITIES: COOLDOWNS or MANA was a row over the three: gone at his word, “Mana option should go”: loot.gd set_limit; what
	# a phone adds stands over the three in its place)
	var ly := by
	_rect(0, 0, W, H, Color(P["black"], 0.6))
	# (ui.ts panel: its shadow, its box, and a hair of light where its top edge catches the accent)
	_block(px + 2, py + 2, pw, ph, Color(P["black"], 0.55))
	_box(px, py, pw, ph, T["bg"], T["edge"])
	_rect(px + 2, py + 0.5, pw - 4, 0.5, T["accentLo"])
	_text("Paused", px + floorf(pw / 2.0), py + 5, T["accent"], {"align": "center"})
	if DiagPage.on():
		var fh := DiagPage.finger_for(main)
		DiagPage.pause_head = Rect2(px + floorf(pw / 2.0) - 30.0, py + 9.0 - fh / 2.0, 60.0, fh)
	var y := py + 18
	var tx := px + maxf(7.0, floorf((pw - key_w - val_w) / 2.0))
	if end_armed:
		# ("END RUN" ASKS FIRST, armed: in place of the controls' table, plainly what the next tap does, in the normal letters)
		var cn: Dictionary = preload("res://scripts/words.gd").data()["classes"].get(main.hero.cls, {})
		var who: String = str(cn.get("name", str(main.hero.cls).capitalize()))
		var warn := ("Press GIVE UP again to give this hero up. Your %s will be lost. The Lexicon and the stash are kept." if main.OneRun.on() else "Press END RUN again to end this run. Your %s will be lost. The Lexicon and the stash are kept.") % who
		for l in PF.wrap(warn, pw - 16.0):
			_text(l, px + floorf(pw / 2.0), y, T["bad"], {"align": "center"})
			y += 9
	else:
		for r in help:
			_text(r[0], tx, y, T["dim"], {"font": "small"})
			_text(r[1], tx + key_w, y, T["text"], {"font": "small"})
			y += 7
	_hits = [[Rect2(px + 6, by, bw, bh), "resume"], [Rect2(px + 8 + bw, by, bw, bh), "sound"], [Rect2(px + 10 + bw * 2, by, bw, bh), "quit"]]
	# (ONE RUN: in it till its boss falls: no giving up on a floor)
	if held_in():
		_hits.pop_back()
	var top := ly
	if touch:
		var ay := ly - bh - 3
		top = ay
		_hits.append([Rect2(px + 6, ay, pw - 12, bh), "aim"])
		_button(px + 6, ay, pw - 12, bh, main._touch.label())
		if sides_row:
			ay -= bh + 3
			top = ay
			_hits.append([Rect2(px + 6, ay, pw - 12, bh), "sides"])
			_button(px + 6, ay, pw - 12, bh, main._touch.sides_label())
		if main.UPRIGHT_ON:
			var ty := ay - bh - 3
			top = ty
			_hits.append([Rect2(px + 6, ty, pw - 12, bh), "turn"])
			_button(px + 6, ty, pw - 12, bh, main.turn_label())
	elif main._touch != null and not main.pad_live:
		var ay := ly - bh - 3
		top = ay
		_hits.append([Rect2(px + 6, ay, pw - 12, bh), "maim"])
		_button(px + 6, ay, pw - 12, bh, main._touch.mouse_label())
	if pass_row:
		_pass_button(Rect2(px + 6, top - bh - 3, pw - 12, bh))
	# (the TRY row over them all, the pass's row too when it is shown: rows counts it)
	if try_row > 0:
		var sy := ly - (bh + 3) * (rows + 1)
		_hits.append([Rect2(px + 6, sy, pw - 12, bh), "swipehold"])
		_button(px + 6, sy, pw - 12, bh, SwipeHold.label())
	_button(px + 6, by, bw, bh, "Resume", false, true)
	_button(px + 8 + bw, by, bw, bh, "Audio" if AudioOpts.AUDIO_OPTIONS else ("Sound off" if AudioServer.is_bus_mute(0) else "Sound on"))
	# (ui/panels.ts drawPause, its third: "End run" gives a hero of one's own up; a test hero's "Leave" leaves the save as it was)
	if held_in():
		pass
	elif end_armed:
		# (the safe answer the easy one: Resume stays the lit button; the run's end only named, in the bad colour)
		_button(px + 10 + bw * 2, by, bw, bh, "Give up?" if main.OneRun.on() else "End run?", false, false, T["bad"])
	else:
		_button(px + 10 + bw * 2, by, bw, bh, "Leave" if main.trial > 0 or main.practice else ("Give up" if main.OneRun.on() else "End run"), false, false, T["bad"])


## THE AUDIO OPTIONS IN THE PAUSE PANEL (audio_opts.gd): the panel as the pause panel's (its shadow, box and hair of light), "Audio"
## over the four sliders, their rows taller with a finger, and Back under them, where the pause panel's middle button stands.
func _audio_layout(W: float, H: float) -> Dictionary:
	if Slate.ON:
		return Pages.audio_lay(size)
	var touch: bool = main._touch != null and main._touch.on
	var bh := 18.0 if touch else 13.0
	var rh := 22.0 if touch else 18.0
	var gap := 4.0
	var n := AudioOpts.BUSES.size()
	var pw := minf(W - 8, 250.0)
	var ph := minf(H - 6, 18 + n * rh + (n - 1) * gap + 8 + bh + 6)
	var px := floorf((W - pw) / 2.0)
	var py := maxf(3.0, floorf((H - ph) / 2.0))
	var bw := floorf((pw - 16) / 3.0)
	var rows: Array = []
	for i in n:
		rows.append(Rect2(px + 10, py + 18 + i * (rh + gap), pw - 20, rh))
	return {"pw": pw, "ph": ph, "px": px, "py": py, "rows": rows, "back": Rect2(px + 8 + bw, py + ph - bh - 5, bw, bh), "lw": AudioOpts.label_w()}


func _pause_audio(W: float, H: float) -> void:
	var L := _audio_layout(W, H)
	if Slate.ON:
		var at := (get_viewport().get_mouse_position() - position) / 2.0
		Pages.audio(self, size, L, func(i): return aud_drag == i or (aud_drag < 0 and _aud_keys and aud_sel == i), at)
		_hits = [[L["back"], "audio_back"]]
		return
	var px: float = L["px"]
	var py: float = L["py"]
	var pw: float = L["pw"]
	var ph: float = L["ph"]
	_rect(0, 0, W, H, Color(P["black"], 0.6))
	_block(px + 2, py + 2, pw, ph, Color(P["black"], 0.55))
	_box(px, py, pw, ph, T["bg"], T["edge"])
	_rect(px + 2, py + 0.5, pw - 4, 0.5, T["accentLo"])
	_text("Audio", px + floorf(pw / 2.0), py + 5, T["accent"], {"align": "center"})
	var ptr: Vector2 = (get_viewport().get_mouse_position() - position) / 2.0
	var rows: Array = L["rows"]
	for i in rows.size():
		var pp := AudioOpts.parts(rows[i], L["lw"])
		var lit: bool = aud_drag == i or (aud_drag < 0 and ((pp["grab"] as Rect2).has_point(ptr) or (_aud_keys and aud_sel == i)))
		AudioOpts.draw_row(self, rows[i], AudioOpts.BUSES[i], L["lw"], lit, T, P)
	var b: Rect2 = L["back"]
	_hits = [[b, "audio_back"]]
	_button(b.position.x, b.position.y, b.size.x, b.size.y, "Back")


## A press on the audio options (game pixels): a slider's track takes hold of it there; Back, the pause panel again.
func audio_press(p: Vector2) -> void:
	var L := _audio_layout(floorf(size.x / 2.0), floorf(size.y / 2.0))
	if (L["back"] as Rect2).has_point(p):
		_click()
		_audio_back()
		return
	var rows: Array = L["rows"]
	for i in rows.size():
		var pp := AudioOpts.parts(rows[i], L["lw"])
		if (pp["grab"] as Rect2).has_point(p):
			aud_sel = i
			aud_drag = i
			_aud_keys = false
			AudioOpts.set_level(AudioOpts.BUSES[i], AudioOpts.pct_at(pp["track"], p.x))
			return


## The slider held, followed (game pixels).
func audio_drag(p: Vector2) -> void:
	if aud_drag < 0:
		return
	var L := _audio_layout(floorf(size.x / 2.0), floorf(size.y / 2.0))
	var pp := AudioOpts.parts(L["rows"][aud_drag], L["lw"])
	AudioOpts.set_level(AudioOpts.BUSES[aud_drag], AudioOpts.pct_at(pp["track"], p.x))


## Let go: kept with the device, and a click heard at the level it was left at.
func audio_release() -> void:
	if aud_drag < 0:
		return
	aud_drag = -1
	AudioOpts.save()
	_click()


## The arrow keys: up and down a row, left and right 5%.
func audio_key(k: int) -> void:
	var n := AudioOpts.BUSES.size()
	_aud_keys = true
	if k == KEY_UP or k == KEY_DOWN:
		aud_sel = (aud_sel + (1 if k == KEY_DOWN else -1) + n) % n
		return
	var b: String = AudioOpts.BUSES[aud_sel]
	AudioOpts.set_level(b, int(AudioOpts.level[b]) + (AudioOpts.STEP if k == KEY_RIGHT else -AudioOpts.STEP))
	AudioOpts.save()
	_click()


func _audio_back() -> void:
	audio_release()
	audio = false


func _click() -> void:
	if main != null and main.sfx != null:
		main.sfx.play("click")


## (ui/panels.ts drawDeath) A FALLEN HERO'S SCREEN: YOU FELL (a Normal hero, who wakes in town) or YOU DIED (a Hardcore hero, lost),
## in the bad red, twice the size; who he was and where he fell (and, lost, what he did); a Normal hero's "You wake in town." and
## what it cost, or what the Lexicon and the stash keep; and its one button.
func _death(W: float, H: float) -> void:
	if Slate.ON:
		_hits = Pages.death(self)
		return
	var d: Dictionary = main.death_info()
	var rows: Array = d["rows"]
	var pw := minf(W - 8, 220.0)
	var after: Array = _wrap(str(d["after"]), pw - 14.0)
	var w: bool = d["wakes"]
	var ph := 124.0 + (rows.size() - 4) * 10.0 + (11.0 if w else 0.0) + (after.size() - 1) * 7.0
	var px := floorf((W - pw) / 2.0)
	var py := maxf(3.0, floorf((H - ph) / 2.0))
	var bh := 14.0
	_rect(0, 0, W, H, Color(P["black"], 0.7))
	_block(px + 2, py + 2, pw, ph, Color(P["black"], 0.55))
	_box(px, py, pw, ph, T["bg"], T["edge"])
	_rect(px + 2, py + 0.5, pw - 4, 0.5, T["accentLo"])
	_text(str(d["title"]), px + floorf(pw / 2.0), py + 8, T["bad"], {"align": "center", "scale": 2, "shadow": T["lifeLo"]})
	var y := py + 34.0
	for r in rows:
		var small := PF.width(r, "normal") > pw - 10.0
		_text(r, px + floorf(pw / 2.0), y + (1.0 if small else 0.0), T["text"], {"align": "center", "font": "small" if small else "normal"})
		y += 10.0
	if w:
		# (THE TOWN'S STAIRS BLOCKED: fallen on floor 1 before floor 2, "You wake in dungeon 1.": main.gd death_info `line`)
		_text(str(d.get("line", "You wake in town.")), px + floorf(pw / 2.0), y + 1.0, T["text"], {"align": "center"})
		y += 11.0
	for part in after:
		_text(part, px + floorf(pw / 2.0), y + 3.0, T["accent"], {"align": "center", "font": "small"})
		y += 7.0
	var by := py + ph - bh - 6.0
	_hits = [[Rect2(px + 40, by, pw - 80, bh), "death"]]
	if _shown_t < float(d.get("guard", 0.0)):
		_waiting_button(px + 40, by, pw - 80, bh, str(d["button"]))
	else:
		_button(px + 40, by, pw - 80, bh, str(d["button"]), false, true)


## (ONE LIFE) A button that answers nothing yet: dim, filling as its second goes by.
func _waiting_button(x: float, y: float, w: float, h: float, label: String) -> void:
	_box(x, y, w, h, T["bg2"], T["edge"])
	_rect(x + 1, y + h - 2, (w - 2) * clampf(_shown_t / OneLife.GUARD, 0.0, 1.0), 1, T["dim"])
	_text(label, x + floorf(w / 2.0), y + floorf((h - 8.0) / 2.0) + 1.0, T["dim"], {"align": "center"})


## ONE LIFE (one_life.gd): the panel a hero saved before it is told by, once.
func _one_life(W: float, H: float) -> void:
	if Slate.ON:
		_hits = Pages.onelife(self)
		return
	var pw := minf(W - 8, 236.0)
	var paras: Array = OneLife.told(main.hero_mode).map(func(s): return PF.wrap(s, pw - 20.0))
	var n := 0
	for p in paras:
		n += p.size()
	var bh := 16.0
	var ph := 34.0 + n * 9.0 + paras.size() * 5.0 + bh + 8.0
	var px := floorf((W - pw) / 2.0)
	var py := maxf(3.0, floorf((H - ph) / 2.0))
	_rect(0, 0, W, H, Color(P["black"], 0.7))
	_block(px + 2, py + 2, pw, ph, Color(P["black"], 0.55))
	_box(px, py, pw, ph, T["bg"], T["edge"])
	_rect(px + 2, py + 0.5, pw - 4, 0.5, T["accentLo"])
	_text(OneLife.TOLD_TITLE, px + floorf(pw / 2.0), py + 8, T["bad"], {"align": "center", "scale": 2, "shadow": T["lifeLo"]})
	var y := py + 32.0
	for i in paras.size():
		for l in paras[i]:
			_text(l, px + floorf(pw / 2.0), y, T["bad"] if i == 1 else T["text"], {"align": "center"})
			y += 9.0
		y += 5.0
	var by := py + ph - bh - 6.0
	_hits = [[Rect2(px + 40, by, pw - 80, bh), "onelife"]]
	if _shown_t < OneLife.GUARD:
		_waiting_button(px + 40, by, pw - 80, bh, OneLife.TOLD_BUTTON)
	else:
		_button(px + 40, by, pw - 80, bh, OneLife.TOLD_BUTTON, false, true)


## Words broken into lines no wider than `w` (ui/text.ts wrapText, the small letters).
func _wrap(s: String, w: float) -> Array:
	var out: Array = []
	var line := ""
	for word in s.split(" "):
		var t := word if line == "" else line + " " + word
		if line != "" and PF.width(t, "small") > w:
			out.append(line)
			line = word
		else:
			line = t
	if line != "":
		out.append(line)
	return out
