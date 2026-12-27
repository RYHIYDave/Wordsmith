## HURT: THE GAME STOPS AND SHOWS THE POTION (27 Dec 2026: “I'd like the game to pause when you drop below 50% HP and show you where the health potion is on the
## screen so new players know and can tap it to heal”). `--only=potionlesson --potionlesson=1` (check_potion_lesson.gd).
##   The first time a blow (or what burns him) leaves his LIFE under BELOW of its whole, his barrier not counted, with a potion in hand, everything stands still at once
##   (the tree paused, as under the pause panel). The screen goes dark, the HUD and the map away with it, but for the life globe and the potion's button beside
##   it, drawn here over the dark as the HUD draws them (hud_anew.gd globe_on, potion_on). A cyan ring closes on the potion, the finger's ghost (the one that showed him the portal: hud.gd _first_hint)
##   comes down on it, one line stands beside it: TAP THE POTION TO HEAL.
##   ONLY THE POTION GOES ON: a touch within half a THUMB (slate.gd) of its button drinks it, Q and a controller's X do too; a touch anywhere else only makes the ring
##   flare. Drunk, the globe fills while the dark thins out (THIN), the game goes on, and for SPARED seconds more nothing hurts him (hero.gd untouched).
##   WHATEVER LAY ON THE SCREEN as it stopped is let go (touch.gd drop_all, hero.gd hands_off): no blow, roll or held move of his comes of it afterwards. A thumb put down
##   while the dark thins is the stick's already.
##   ONCE FOR EVERY PLAYER: main.gd potion_told, kept with the stash (save.gd meta `potionTold`), told once he has drunk: closed before that, it comes again.
##   IT WAITS (`_moment`) for the next blow that finds him under BELOW: in town, in a scene or a boss's end, under a menu or a talk, with no potion. Never for a
##   test hero or in the practice room. PROMPTS: OFF does not hold it: that switch turns itself off for whoever has set a word (inventory.gd), and they are to see it too.
##   In the checks (`--only`, `--shots`) it is off unless `--potionlesson=1` asks for it: it would stop every fight of theirs.
extends Control

const S := preload("res://scripts/slate.gd")
const BELOW := 0.5
## (the dark comes in so fast, thins out so slowly, seconds; how dark)
const COMES := 0.16
const THIN := 0.5
const DARK := Color(0.02, 0.016, 0.1, 0.7)
const SPARED := 1.0
## (once round of the ring and the finger; the ring from so far out to so close, dots from the middle; how long it flares at a touch that missed)
const ROUND := 1.25
const FAR := 78.0
const FLARE := 0.35

var main
## "" nothing; "ask" the potion waited for; "thin" drunk, the dark going
var state := ""
var t := 0.0
## (for the pictures: the ring's own clock, seconds)
var ring_t := 0.0
## (and for them too: its clocks stand)
var still := false
var _flare := 0.0
var _last := 0.0
var _was_life := 0.0
var _touching_it := false


static func on(m) -> bool:
	var a: String = m._arg("potionlesson")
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
	# (after everything of the frame: the blow that does it is the last thing that happens)
	process_priority = 1000
	visible = false


func _process(dt: float) -> void:
	if main == null or main.hero == null:
		return
	if state == "":
		var h = main.hero
		var hurt: bool = h.life < _last - 0.001
		_last = h.life
		if hurt and not main.potion_told and h.alive and h.life > 0.0 and h.life < h.max_life * BELOW and _moment():
			begin()
		return
	# (a heavy blow's hold on the game's pace may stand still with the game: fx.gd; this runs on the real clock)
	dt = 0.0 if still else minf(dt / maxf(0.01, Engine.time_scale), 0.1)
	t += dt
	ring_t += dt
	_flare = maxf(0.0, _flare - dt)
	if state == "ask":
		if Input.is_action_just_pressed("potion") or (main.pad_live and main._pad != null and main._pad.pressed("X")):
			drink()
	elif t >= THIN:
		_end()
		return
	_others(1.0 - _dark())
	queue_redraw()


## Is this a moment for it: he is in a fight's place and nothing else has the screen?
func _moment() -> bool:
	var h = main.hero
	if not on(main) or not S.ON or main.is_home(main.place) or int(main.trial) > 0 or main.practice or main.boss_fight != null:
		return false
	# (Bloodprice: his potions heal nothing)
	if main.loot.potions <= 0 or (h.uniques != null and h.uniques.blood_flask()):
		return false
	# (a menu, a panel, a page of the game's own)
	if get_tree().paused or main._going or main._title != null or main._cards != null or main.fanfare != null or main._inv.visible or main._mini.open != "" or main._mini._resume_at >= 0 \
			or main.talk_up() or main.has_node("DailyPanel") or main.has_node("TalkPanel") or (main._revive != null and main._revive.up()):
		return false
	# (a talk's box, a teller's words)
	if main._hud.words != "" or (main._speech != null and not main._speech.talk_line.is_empty()):
		return false
	# (a scene, a boss's entrance or his end, the portal's light)
	return not (h.scene_on or h.scene_pace > 0.0 or not main._hud.card.is_empty() or main._hud.boss_ends() or (main.ahead != null and main.ahead.going))


func begin() -> void:
	state = "ask"
	t = 0.0
	ring_t = 0.0
	_flare = 0.0
	get_tree().paused = true
	_let_go()
	visible = true
	_others(1.0)
	queue_redraw()


## Whatever the hands were at is let go.
func _let_go() -> void:
	main._drop_held_clicks()
	if main._touch != null:
		main._touch.drop_all()
	if main._pad != null:
		main._pad._let_go(main.hero)
	main.hero.hands_off()


func drink() -> void:
	if state != "ask":
		return
	_was_life = main.hero.life
	# (heard though the game is held)
	main.sfx.process_mode = Node.PROCESS_MODE_ALWAYS
	main.loot.drink()
	main.potion_told = true
	main.hero.scene_after = maxf(main.hero.scene_after, SPARED)
	state = "thin"
	t = 0.0


func _end() -> void:
	state = ""
	visible = false
	_others(1.0)
	main._drop_held_clicks()
	# (Q or X still down as the game goes on: the potion it drank was this one)
	if InputMap.has_action("potion"):
		Input.action_release("potion")
	main.sfx.process_mode = Node.PROCESS_MODE_INHERIT
	_last = main.hero.life
	get_tree().paused = false


## (0 the game as it is, 1 all dark)
func _dark() -> float:
	return smoothstep(0.0, COMES, t) if state == "ask" else 1.0 - smoothstep(0.0, THIN, t)


## The HUD and the map, faded as the dark comes.
func _others(a: float) -> void:
	main._hud.modulate.a = a
	main._mini.modulate.a = a * (main._hud.stage if main._mini.open == "" else 1.0)


# --- the finger ---

## Whether a touch at `p` (the view's dots) is the potion's.
func at_potion(p: Vector2) -> bool:
	return main._hud._anew.potion_at().grow(roundf(S.THUMB / 2.0)).has_point(p - position)


func _press(p: Vector2) -> void:
	if at_potion(p):
		drink()
	else:
		_flare = FLARE


func _input(e: InputEvent) -> void:
	if state == "" or main == null:
		return
	if e is InputEventScreenTouch:
		var T = main._touch
		if state == "ask":
			if e.pressed:
				T.on = true
				_press(e.position)
		elif e.pressed:
			# (a thumb put down while the dark thins: the stick's from here, never an attack)
			if T.mode == "one" or T.stick_side(e.position.x / 2.0):
				T._down(e.index, e.position / 2.0)
		else:
			T._up(e.index)
	elif e is InputEventScreenDrag:
		if state == "thin":
			main._touch._move(e.index, e.position / 2.0)
	elif e is InputEventMouseButton:
		if state == "ask" and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
			_press(e.position)
	elif not e is InputEventMouseMotion:
		return
	get_viewport().set_input_as_handled()


# --- what is seen ---

func says() -> String:
	if main.pad_live:
		return "PRESS X TO HEAL"
	return "TAP THE POTION TO HEAL" if main._touch != null and main._touch.on else "PRESS Q TO HEAL"


## Where the line stands, and its size: [where its capitals begin, the size of its letters, its width].
func line_at() -> Array:
	var r: Rect2 = main._hud._anew.potion_at()
	var x: float = r.get_center().x + FAR + 20.0
	var n := S.fit(says(), main._hud._anew.right() - x, [S.HEAD, S.LINE])
	return [Vector2(x, roundf(r.get_center().y - 3.5 * n)), n, S.width(says(), n)]


func _draw() -> void:
	if state == "":
		return
	var A = main._hud._anew
	var k := _dark()
	draw_rect(Rect2(-position, get_viewport_rect().size), Color(DARK, DARK.a * k))
	var h = main.hero
	var life: float = h.life if state == "ask" else lerpf(_was_life, h.life, smoothstep(0.0, 1.0, t / THIN))
	var r: Rect2 = A.potion_at()
	var mid := r.get_center()
	# THE RING closes on the button (under the globe beside it, whose number stays whole), rests on it as the finger comes down, and begins again
	var q := fmod(ring_t / ROUND, 1.0) if state == "ask" else 0.0
	var near := roundf(r.size.x * 0.5 + 12.0)
	var a := k * minf(1.0, q / 0.12) * (1.0 if q < 0.88 else (1.0 - q) / 0.12)
	if a > 0.0:
		_ring(mid, lerpf(FAR, near, smoothstep(0.0, 1.0, minf(1.0, q / 0.5))), 5.0, Color(S.CYAN, a))
	if _flare > 0.0:
		var f := _flare / FLARE
		_ring(mid, near + 26.0 * (1.0 - f), 8.0, Color(1, 1, 1, f))
	A.globe_on(self, life)
	A.potion_on(self)
	if state != "ask":
		return
	if main._touch != null and main._touch.on and not main.pad_live and q > 0.5:
		var down := smoothstep(0.5, 0.64, q)
		var at := mid + (Vector2(10, 24) * r.size.x / 46.0 + Vector2(14, 30) * (1.0 - down)).round()
		main._hud._dots_disc(self, at, 20.0, Color(S.INK, 0.6 * a * down))
		main._hud._dots_disc(self, at, 16.0 if down < 1.0 else 14.0, Color(1, 1, 1, 0.92 * a * down))
	var L := line_at()
	S.text(self, L[0], says(), Color(S.TEXT, k), L[1], "l", true)


func _ring(mid: Vector2, r: float, w: float, c: Color) -> void:
	draw_arc(mid, r, 0.0, TAU, 72, Color(S.INK, 0.7 * c.a), w + 4.0)
	draw_arc(mid, r, 0.0, TAU, 72, c, w)
