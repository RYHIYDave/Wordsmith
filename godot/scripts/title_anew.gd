## THE START SCREEN PAINTED ANEW: four stills to choose from, each finished (tools/title_anew/; `--titleanew=1` to `4`, off):
##   1 THE WHEEL, 2 RIGHT BEHIND YOU, 3 THE NAME ITSELF, 4 THE WHOLE MOUNTAIN.
## The game's name is in the picture, the same iron letters in all four, so none is written over it (title.gd, pages_anew.gd title_front).
##   Each is 768 x 512 dots; a phone held sideways (1266 x 585) sees 633 x 292 of them, from PHONE on. It covers the screen: a dot is
## so many of the screen's, whole ones; where the next whole number would show too little of the picture (many tablets), a half step,
## its dots then kept crisp by a shader of its own. The name is always in view. A screen not much wider than it is high (a tablet) has
## a form of its own, the name larger and (but in 4) in two rows. Checked over many real screens: check_title_anew.gd.
##   1 THE WHEEL is alive (title_alive.gd), and a game begun turns it on by a stone; `--titlealive=0` leaves it still.
extends Node2D

const Live := preload("res://scripts/title_alive.gd")
## Which picture: 0 none of them, the ring on the hill as before.
static var PIC := 0
## Picture 1 moves (only ever with PIC 1).
static var LIVE := true

const DIR := "res://assets/title_anew/"
const FILES := ["", "1_wheel", "2_behind_you", "3_the_name", "4_the_mountain"]
const SIZE := Vector2i(768, 512)
## Where the phone's own part begins, and how large it is.
const PHONE := Rect2i(67, 132, 633, 292)
## Less wide than this for its height, a view takes the tablet's form.
const TALL_UNDER := 1.75
## The least of the picture a whole step may show before a half step is taken.
const LEAST := Vector2(500, 236)
## (the phone's dots: where the name begins and ends, as a phone and as a tablet has it; the middle of a tablet's view)
const NAME := [[0, 0], [9, 279], [11, 354], [59, 586], [40, 330]]
const NAME_TALL := [[0, 0], [98, 290], [121, 333], [94, 552], [71, 390]]
const TALL_MID := [0, 345, 367, 317, 318]
## (the phone's rows: where the tablet's name begins, with a little of its chains, or its beam; the least a view reaches down to)
const TALL_TOP := [0, -78, -78, -56, -34]
const FOOT := 284.0
const ROOM := 5.0
## (of the rows a view has more than the phone: how many of them lie above. Where it has less they go above first, so many at most: the foot is the buttons')
const ABOVE := 0.65
const CUT_ABOVE := 20.0
## AN ANDROID PHONE'S ROUND CORNERS (title.gd, android_fit.gd; false: an iPhone, a computer, as before): the name so much further in from the side, and no more
## rows cut off above it than the buttons at the foot can spare; its first letter lay under a corner of 150.
static var CORNERS := false
const CORNER_ROOM := 14.0
const CORNER_ABOVE := 14.0

const HALF_STEPS := "shader_type canvas_item;
// (a dot that is not a whole number of the screen's: its edges only are mixed, by how much of the screen's dot each covers)
void fragment() {
	vec2 p = UV / TEXTURE_PIXEL_SIZE;
	vec2 seam = floor(p + 0.5);
	COLOR = texture(TEXTURE, (seam + clamp((p - seam) / fwidth(p), -0.5, 0.5)) * TEXTURE_PIXEL_SIZE);
}"

var n := 1
var tall := false
var _tex: Texture2D = null
var _view := Vector2.ZERO
var live: Node = null


static func on() -> bool:
	return PIC > 0


func _init() -> void:
	n = clampi(PIC, 1, 4)
	# (not seen before it has been put in its place)
	visible = false
	if n == 1 and LIVE:
		live = Live.new()
		add_child(live)


## THE CHALK ON THE WALL OF PICTURE 1: a stroke for every level this save's heroes have brought to its end, all of them together; the lost
## ones' stay (main.gd `chalk`: {"gone": how many the lost ones made, "by": {hero: how many the last time}}, kept with the Lexicon and the stash).
static func strokes(main) -> int:
	if main == null or not "chalk" in main:
		return 0
	var k := chalk(main, main._restored if not main._restored.is_empty() else null)
	var out := int(k["gone"])
	for c in k["by"]:
		out += int(k["by"][c])
	return out


## The count with `run` the run in play now (null: none) and the other heroes' beside it. A hero with fewer than the last time has been begun
## anew, one no longer there is lost: what they had made stays on the wall.
static func chalk(main, run) -> Dictionary:
	var now := {}
	for c in main.Save.others:
		now[c] = _ended(main.Save.others[c])
	if run is Dictionary:
		now[str(run.get("cls", ""))] = _ended(run)
	var gone := int(main.chalk.get("gone", 0))
	var was: Dictionary = main.chalk.get("by", {})
	for c in was:
		if int(now.get(c, 0)) < int(was[c]):
			gone += int(was[c])
	return {"gone": gone, "by": now}


static func _ended(run) -> int:
	var v = run.get("cleared", 0) if run is Dictionary else 0
	return maxi(0, int(v)) if v is float or v is int else 0


## A GAME IS BEGUN: picture 1 turns its wheel on by a stone, then `then` is called; false where nothing moves (call it yourself).
func begin(then: Callable) -> bool:
	return live != null and live.begin(then)


func hurry() -> void:
	if live != null:
		live.hurry()


## Laid into a view so large: `s` how many of the screen's dots one of its own is, `tall` which form, `part` what of the picture is seen (dots).
static func lay(which: int, view: Vector2) -> Dictionary:
	var s := 1.0
	while view.x / s > SIZE.x + 0.01 or view.y / s > SIZE.y + 0.01:
		s += 0.5
	if s != floorf(s) and view.x / ceilf(s) >= LEAST.x and view.y / ceilf(s) >= LEAST.y:
		s = ceilf(s)
	var w := view.x / s
	var h := view.y / s
	var is_tall := view.x / view.y < TALL_UNDER
	var name_at: Array = (NAME_TALL if is_tall else NAME)[which]
	var x := (float(TALL_MID[which]) if is_tall else PHONE.size.x / 2.0) - w / 2.0
	# (the name in view: from `lo` to `hi` the view may begin; as much cut off on either side where there is no room for all of it)
	var lo := float(name_at[1]) + ROOM - w
	var hi := float(name_at[0]) - (CORNER_ROOM if CORNERS and not is_tall else ROOM)
	x = clampf(x, lo, hi) if lo <= hi else (lo + hi) / 2.0
	var more := h - PHONE.size.y
	var y := -more * ABOVE if more > 0.0 else minf(-more, clampf(FOOT - h, CORNER_ABOVE, CUT_ABOVE) if CORNERS else CUT_ABOVE)
	if is_tall:
		y = maxf(minf(y, float(TALL_TOP[which])), FOOT - h)
	var at := Vector2(clampf(PHONE.position.x + x, 0.0, SIZE.x - w), clampf(PHONE.position.y + y, 0.0, SIZE.y - h))
	return {"s": s, "tall": is_tall, "part": Rect2(at.round() if s == floorf(s) else (at * s).round() / s, Vector2(w, h))}


## Put where the screen wants it (title.gd, each frame).
func place(view: Vector2) -> void:
	if view == _view or view.x < 1.0 or view.y < 1.0:
		return
	_view = view
	visible = true
	var L := lay(n, view)
	if live != null:
		tall = bool(L["tall"])
		live.place(L["part"], tall)
	elif _tex == null or tall != bool(L["tall"]):
		tall = bool(L["tall"])
		_tex = load(DIR + FILES[n] + ("_tall" if tall else "") + ".png")
	var s := float(L["s"])
	position = -((L["part"] as Rect2).position * s).round()
	scale = Vector2(s, s)
	if s == floorf(s):
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		material = null
	else:
		texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = HALF_STEPS
		material = m
	queue_redraw()


## (nothing moves in the other three)
func at(t: float) -> void:
	if live != null:
		live.at(t)


func flash(_t: float) -> Array:
	return [Color.WHITE, 0.0]


func _draw() -> void:
	if live != null and live.vp != null:
		draw_texture(live.vp.get_texture(), Vector2(live.base))
	elif _tex != null:
		draw_texture(_tex, Vector2.ZERO)
