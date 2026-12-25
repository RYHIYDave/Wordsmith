## THE START SCREEN PAINTED ANEW: four stills to choose from, each finished (tools/title_anew/; `--titleanew=1` to `4`, off):
##   1 THE WHEEL, 2 RIGHT BEHIND YOU, 3 THE NAME ITSELF, 4 THE WHOLE MOUNTAIN.
## The game's name is in the picture, so none is written over it (title.gd, pages_anew.gd title_front).
##   Each is 704 x 512 dots; a phone held sideways (1266 x 585) sees 633 x 292 of them, from PHONE on. A dot is so many of the
## screen's as makes the picture cover it, whole ones only. A screen that shows less of its breadth keeps the name in view; one
## not much wider than it is high (a tablet) has a form of its own, the name in two rows, and what matters most in its middle.
extends Node2D

## Which picture: 0 none of them, the ring on the hill as before.
static var PIC := 0

const DIR := "res://assets/title_anew/"
const FILES := ["", "1_wheel", "2_behind_you", "3_the_name", "4_the_mountain"]
const SIZE := Vector2i(704, 512)
## Where the phone's own part begins, and how large it is.
const PHONE := Rect2i(35, 132, 633, 292)
## So many rows high, a view takes the tablet's form.
const TALL_FROM := 330
## (the phone's dots: the name's left end; the middle of a tablet's view)
const NAME_LEFT := [0, 17, 20, 59, 42]
const TALL_MID := [0, 345, 370, 317, 318]
## (of the rows a view has more than the phone: how many of them lie above)
const ABOVE := 0.65

var n := 1
var tall := false
var _tex: Texture2D = null
var _view := Vector2.ZERO


static func on() -> bool:
	return PIC > 0


func _init() -> void:
	n = clampi(PIC, 1, 4)
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST


## Laid into a view so large: (how many of the screen's dots one of its own is; the part of the picture seen).
static func lay(which: int, view: Vector2) -> Dictionary:
	var k := maxi(1, maxi(ceili(view.x / SIZE.x - 0.001), ceili(view.y / SIZE.y - 0.001)))
	var w := ceili(view.x / k)
	var h := ceili(view.y / k)
	var tall_ := h >= TALL_FROM
	var x := 0.0
	if tall_:
		x = float(TALL_MID[which]) - w / 2.0
	else:
		x = PHONE.size.x / 2.0 - w / 2.0
		if w < PHONE.size.x:
			x = minf(x, float(NAME_LEFT[which]) - 7.0)
	var y := -float(h - PHONE.size.y) * ABOVE
	return {"k": k, "tall": tall_, "part": Rect2i(clampi(PHONE.position.x + roundi(x), 0, SIZE.x - w), clampi(PHONE.position.y + roundi(y), 0, SIZE.y - h), w, h)}


## Put where the screen wants it (title.gd, each frame).
func place(view: Vector2) -> void:
	if view == _view or view.x < 1.0 or view.y < 1.0:
		return
	_view = view
	var L := lay(n, view)
	if _tex == null or tall != bool(L["tall"]):
		tall = bool(L["tall"])
		_tex = load(DIR + FILES[n] + ("_tall" if tall else "") + ".png")
	position = -Vector2((L["part"] as Rect2i).position) * float(L["k"])
	scale = Vector2.ONE * float(L["k"])
	queue_redraw()


## (a still: nothing moves in it yet, nothing flashes)
func at(_t: float) -> void:
	pass


func flash(_t: float) -> Array:
	return [Color.WHITE, 0.0]


func _draw() -> void:
	if _tex != null:
		draw_texture(_tex, Vector2.ZERO)
