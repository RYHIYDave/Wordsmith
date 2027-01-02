## THE PAINTED PIECES THE SIX NEW HEROES THROW (`assets/heroes/<id>_anew_fx.png` and .json: "at": {name: [x, y, w, h, and the point it is told from]}, a dot of
## the picture a dot of the game's, two on the screen). One byte a dot with its list of colours, or a plain picture. In an element's colours when a word gives
## it one: the friend's cyan turned to it (`of`).
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
## the hue the cyan is turned to, and how much of its colour is kept
const HUES := {"fire": [0.06, 1.15], "frost": [0.57, 0.7], "lightning": [0.72, 0.75], "poison": [0.24, 1.1], "volt": [0.145, 0.8]}

var at := {}
var _tex := {}
var _png := ""
var _inks: Array = []


static func of(id: String):
	var p := "res://assets/heroes/%s_anew_fx" % id
	if not preload("res://scripts/ink.gd").words_here(p + ".json"):
		return null
	var out = new()
	var d: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words(p + ".json"))
	out.at = d["at"]
	out._inks = d.get("inks", [])
	out._png = p + ".png"
	return out


func sheet(el := "") -> Texture2D:
	if not HUES.has(el):
		el = ""
	if not _tex.has(el):
		var t: Texture2D = load(_png)
		var img := t.get_image()
		if img.is_compressed():
			img.decompress()
		if _inks.is_empty():
			img.convert(Image.FORMAT_RGBA8)
		else:
			img.convert(Image.FORMAT_L8)
			var cols := PackedInt32Array()
			for c in _inks:
				cols.append(_turned(Color.html(str(c)), el).to_abgr32())
			var from := img.get_data()
			var to := PackedInt32Array()
			to.resize(from.size())
			for i in from.size():
				to[i] = cols[from[i]] if from[i] < cols.size() else 0
			img = Image.create_from_data(img.get_width(), img.get_height(), false, Image.FORMAT_RGBA8, to.to_byte_array())
		_tex[el] = ImageTexture.create_from_image(img)
	return _tex[el]


static func _turned(c: Color, el: String) -> Color:
	if el == "" or c.a == 0.0 or c.s < 0.12 or c.h < 0.42 or c.h > 0.56:
		return c
	var q: Array = HUES[el]
	return Color.from_hsv(float(q[0]), minf(1.0, c.s * float(q[1])), c.v, c.a)


## Piece `n` drawn with the point it is told from at `o` (screen pixels); `k` its size; only what of it lies within `cut` of `o`, if that is given (a line
## that ends where it struck).
func put(c: CanvasItem, n: String, o: Vector2, el := "", alpha := 1.0, k := 1.0, cut := Rect2()) -> void:
	if not at.has(n):
		return
	var a: Array = at[n]
	var s := 2.0 * k
	if cut.has_area():
		var own := Rect2(-Vector2(a[4], a[5]), Vector2(a[2], a[3])).intersection(Rect2((cut.position / s).round(), (cut.size / s).round()))
		if own.has_area():
			c.draw_texture_rect_region(sheet(el), Rect2((o + own.position * s).round(), own.size * s), Rect2(own.position + Vector2(a[0] + a[4], a[1] + a[5]), own.size), Color(1, 1, 1, alpha))
		return
	c.draw_texture_rect_region(sheet(el), Rect2((o - Vector2(a[4], a[5]) * s).round(), Vector2(a[2], a[3]) * s), Rect2(a[0], a[1], a[2], a[3]), Color(1, 1, 1, alpha))


## The name of the piece painted for the way `u` on the screen, one every `every` degrees (0 to the right, 90 up).
static func angle(u: Vector2, every: int) -> int:
	return posmod(roundi(rad_to_deg(atan2(-u.y, u.x)) / every) * every, 360)
