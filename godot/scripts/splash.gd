## THE HANNAR MANOR GAMES SPLASH, before the start screen, each time the game begins. His words, 26 Nov 2026, 17:07: “I’d like a
## title splash screen before the wordsmith title screen.  I’d like it to fade up from black.  The smoke line is squiggling above
## the chimney.  The door opens I guess to black, and you zoom fly through the door to a black screen then to the wordsmith title
## screen.” Shown as films in Night and White, his pick: “White”; then, 17:24: “Can we change the color inside the door to the line
## color of the door frame or vise versa?”: the doorway's inside is the navy of every line.
##
## SHARP ON A PHONE: his words, 29 Nov 2026: “can we up the resolution on that?  its a full Iphone screen and i can see the pixels
## in the slanted roof”. The game draws at its own size (960x540) and scales that up whole, so anything in it is as coarse as its
## pixels; for the splash the window draws at its own resolution (the root's content scale mode CANVAS_ITEMS, given back as it
## ends) and the film is made at twice the game's size, 1920x1080 (on a phone, the game's pixels drawn two to one: the film's
## pixel to the screen's).
##
## A film made for the game (tools/hannar_manor_splash.py --game: assets/splash/hannar_manor_splash.ogv, 1920x1080): up from black, the house (his drawing: its walls spell H and M) with HANNAR MANOR GAMES, the smoke squiggling, the door
## swinging in, the flight through the doorway into its navy, to black. Then the start screen comes up from black under this layer's
## black, as it fades away. A tap, a click or a key skips it. No film found: straight to the start screen.
##   main.gd _splash_up (SPLASH): the tree held still under it, as under the start screen; `done` raises the start screen.
extends CanvasLayer

signal done

const FILM := "res://assets/splash/hannar_manor_splash.ogv"
## FROM THE LOADING SCREEN, NO BLINK (the audit page's boot-logo, 15 Dec 2026), ON at his yes (below): `--splashfromboot=0/1`, read by
## main.gd. The loading screen is the film's own first whole frame (project.godot's boot splash: assets/splash/boot.png, the film at
## BOOT_AT) on its cream. ON: the film begins there, with no fade up from black; it is fitted by the rule the engine fits the
## loading picture by (on a landscape screen to the screen's height, else to its width; centred); and all of the screen it does
## not cover is the film's cream, the window's own margins too (the root's stretch aspect EXPAND while it plays, given back as it
## ends), so the loading picture runs straight into it. Its end and the start screen's coming up from black are as before. OFF:
## as before in everything. ON since 15 Dec 2026: sent the loading screen's picture and asked whether that night's update should
## carry it, with the logo film starting straight from it, his words: “Oh I get it.  Yeah that's good okay”.
static var SPLASH_FROM_BOOT := true
## (the film's first whole frame, seconds: the end of its fade up from black, tools/hannar_manor_splash.py T_FADE; frame 54)
const BOOT_AT := 1.8
## (the film's cream as it is drawn, boot.png's, project.godot's boot splash bg_color)
const CREAM := Color(254.0 / 255.0, 243.0 / 255.0, 228.0 / 255.0)
## (the film's edge, frame by frame, made from the film itself: assets/splash/splash_edge.gd, tools/splash_edge.py. ON, the margins
## round the film are its own edge's colour at each moment: the cream until the doorway's navy fills the frame for good (Edge
## NAVY_FROM; through the flight the edge sweeps over the house's strokes), then the navy darkening to the black at its end, a frame
## ahead; read by the film's own clock, not from the picture)
const Edge := preload("res://assets/splash/splash_edge.gd")
## how long the start screen takes to come up from black once the film is over
const REVEAL := 1.3

var _player: VideoStreamPlayer = null
var _black: ColorRect = null
var _over := false
var _mode := -1   # the root's content scale mode before the splash, given back as it ends
var _aspect := -1   # (SPLASH_FROM_BOOT) the root's content scale aspect before the splash, given back as it ends


func _ready() -> void:
	layer = 60
	process_mode = Node.PROCESS_MODE_ALWAYS
	_black = ColorRect.new()
	_black.color = Color.BLACK
	_black.set_anchors_preset(Control.PRESET_FULL_RECT)
	_black.mouse_filter = Control.MOUSE_FILTER_STOP
	add_child(_black)
	var film: VideoStream = load(FILM) as VideoStream if ResourceLoader.exists(FILM) else null
	if film == null:
		_end.call_deferred()
		return
	# (the window drawn at its own resolution while the film plays)
	var root := get_tree().root
	_mode = root.content_scale_mode
	root.content_scale_mode = Window.CONTENT_SCALE_MODE_CANVAS_ITEMS
	if SPLASH_FROM_BOOT:
		_aspect = root.content_scale_aspect
		root.content_scale_aspect = Window.CONTENT_SCALE_ASPECT_EXPAND
		_black.color = CREAM
	_player = VideoStreamPlayer.new()
	_player.stream = film
	_player.expand = true
	_player.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_player.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_player.process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(_player)
	_fit()
	get_viewport().size_changed.connect(_fit)
	_player.finished.connect(_end)
	_player.play()
	if SPLASH_FROM_BOOT:
		_player.stream_position = BOOT_AT


## The film as large as the screen holds it, its shape kept (16:9), in the middle; the black round it.
func _fit() -> void:
	if _player == null:
		return
	var vis := get_viewport().get_visible_rect().size
	var k := minf(vis.x / 16.0, vis.y / 9.0)
	if SPLASH_FROM_BOOT:
		# (as the engine fits its loading picture: a landscape screen by its height, an upright one by its width)
		k = vis.y / 9.0 if vis.x >= vis.y else vis.x / 16.0
	_player.size = Vector2(16.0, 9.0) * k
	_player.position = (vis - _player.size) / 2.0


## (SPLASH_FROM_BOOT) The margins the film's own edge's colour at the moment it shows (Edge), until it is over.
func _process(_dt: float) -> void:
	if not SPLASH_FROM_BOOT or _over or _player == null or not _player.is_playing():
		return
	# (three frames ahead: the picture shown is that far on from the clock read here, as measured on the films of it)
	var i := clampi(int(_player.stream_position * Edge.FPS) + 3, 0, Edge.FRAMES - 1)
	_black.color = CREAM if i < Edge.NAVY_FROM else Color8(Edge.RGB[i * 3], Edge.RGB[i * 3 + 1], Edge.RGB[i * 3 + 2])


func playing() -> bool:
	return _player != null and _player.is_playing()


func _input(event: InputEvent) -> void:
	if _over:
		return
	var press := (event is InputEventScreenTouch or event is InputEventMouseButton or event is InputEventKey) \
		and event.is_pressed() and not event.is_echo()
	if press:
		get_viewport().set_input_as_handled()
		_end()


## The film over (or skipped): the start screen raised under the black, the black faded away.
func _end() -> void:
	if _over:
		return
	_over = true
	if _player != null:
		_player.stop()
		_player.visible = false
	if _mode >= 0:
		get_tree().root.content_scale_mode = _mode as Window.ContentScaleMode
	if _aspect >= 0:
		get_tree().root.content_scale_aspect = _aspect as Window.ContentScaleAspect
		_black.color = Color.BLACK
	done.emit()
	_black.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var tw := create_tween()
	tw.set_pause_mode(Tween.TWEEN_PAUSE_PROCESS)
	tw.tween_property(_black, "color:a", 0.0, REVEAL)
	tw.tween_callback(queue_free)
