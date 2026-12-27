## THE TINKERER DRAWN LARGE: WHAT BELONGS TO HER BLOWS AND IS NOT HER BODY (her body: assets/first/tinkerer/moves.json, shown by first.gd). HER TAP, as the rules have it, sends a
## folded turret where she aims, 0.22 s after the thumb, and it comes down 0.4 s later; count, times, strength and reach are untouched. What one sees now:
##   the machine on her back spits the turret up out of its pipe, a jet of steam after it; she knocks it away with the wrench (`clang`); it flies the way that blow
##   sent it: the scoop's high over their heads, the serve's straight down at them, the home run's flat and hard; and where it comes down the floor bursts.
##   The turret itself is hers of today (tinkerer_roller_look.gd), in the air as on the ground.
## Pictures and places: assets/first/tinkerer/air.json (tools/first/tinkerer_pack.py). first.gd calls `seen` with the list and the picture she wears, once a frame.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/ink.gd")
const DIR := "res://assets/first/tinkerer"
const FR := 1.0 / 30.0
const FLIGHT := 0.4
## How it flies, by the blow: how far over the straight way from the wrench to the ground it rises (dots), how the straight way itself is gone (1 even; more, it keeps its height and
## drops at the end; less, it is down early and skims), how fast it turns over (turns a second).
const WAYS := {"tap1": [92.0, 1.0, 2.0], "tap2": [6.0, 0.8, 4.5], "tap3": [14.0, 2.6, 6.0]}

static var _data := {}
static var _sheets: Array = []
var h
var _over: Lay
var _under: Lay
var _what := ""
var _i := -1
## (what is in the world and lives by itself: {key, n, t, at (screen), y (its foot for the order), k})
var _loose: Array = []
var _last := {}


static func data() -> Dictionary:
	if _data.is_empty():
		_data = JSON.parse_string(Ink.words(DIR + "/air.json"))
		for s in _data["sheets"]:
			_sheets.append(load(Ink.path("%s/%s" % [DIR, s])))
	return _data


## One piece of it drawn on `c`, its anchor at `at` (dots).
static func piece(c: CanvasItem, key: String, at: Vector2, a := 1.0, k := 1.0) -> void:
	var p = data()["at"].get(key)
	if p == null:
		return
	var tex: Texture2D = _sheets[int(p[0])]
	Ink.among(c, tex, &"first")
	c.draw_texture_rect_region(tex, Rect2((at - Vector2(p[5], p[6]) * k).round(), Vector2(p[3], p[4]) * k), Rect2(p[1], p[2], p[3], p[4]), Color(1, 1, 1, a))


## What lies over her picture or under it, picture by picture.
class Lay extends Node2D:
	var of
	var list: Array = []
	func _draw() -> void:
		for q in list:
			if q is Callable:
				q.call(self)
			else:
				load("res://scripts/first/tinkerer.gd").piece(self, q[0], q[1])


## A thing in the world that goes through its pictures and is gone.
class Loose extends Node2D:
	var key := ""
	var n := 1
	var t := 0.0
	var off := Vector2.ZERO
	var drift := Vector2.ZERO
	var fps := 30.0
	func _process(dt: float) -> void:
		t += dt
		if t * fps >= n:
			queue_free()
		else:
			queue_redraw()
	func _draw() -> void:
		load("res://scripts/first/tinkerer.gd").piece(self, "%s:%d" % [key, mini(n - 1, int(t * fps))], off + drift * t)


func _init(hero) -> void:
	h = hero


## `key` let loose at `at` (dots from `foot`, a place on the screen that says what it stands before).
func loose(key: String, foot: Vector2, at: Vector2, drift := Vector2.ZERO, fps := 30.0) -> void:
	var n := Loose.new()
	n.key = key
	n.n = int(data()["many"].get(key, 1))
	n.off = at
	n.drift = drift
	n.fps = fps
	n.position = foot
	n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	h.get_parent().add_child(n)


func _lays() -> void:
	if _over != null and is_instance_valid(_over):
		return
	_under = Lay.new()
	_under.of = self
	_over = Lay.new()
	_over.of = self
	for l in [_under, _over]:
		l.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		h.add_child(l)
	# (just behind her picture, and just before it)
	h.move_child(_under, h._sprite.get_index())


## She wears picture `i` of `what`, seen from `side` (an empty name: nothing of this).
func seen(what: String, i: int, side: int) -> void:
	_lays()
	var D := data()
	_over.list = []
	_under.list = []
	_over.position = Vector2(0, h._sprite.position.y)
	_under.position = _over.position
	if D["blows"].has(what):
		var b: Dictionary = D["blows"][what]
		var fresh: bool = what != _what or i < _i
		var from := -1 if fresh else _i
		for k in ["under", "over"]:
			var q := "%s:%s:%d:%d" % [k, what, side, i]
			if D["at"].has(q):
				(_over if k == "over" else _under).list.append([q, Vector2.ZERO])
		# (the turret before she strikes it: springing out of the steam at the pipe's mouth, small and then whole)
		var t = D["turret"][what][side][i]
		if t != null and i <= int(b["hit"]):
			var since: float = i - float(b["spit"])
			var k: float = clampf(0.45 + since * 0.3, 0.45, 1.0)
			var at := Vector2(t[0], t[1])
			var f := i
			(_over if int(t[2]) == 1 else _under).list.append(func(c: CanvasItem) -> void: _turret(c, at, f, k))
		var spit := ceili(float(b["spit"]))
		if from < spit and i >= spit:
			var p: Array = D["pipe"][what][side][spit]
			loose("plume2" if what == "tap3" else "plume", h.position + Vector2(0, 0.4 if int(p[2]) == 1 else -0.4), Vector2(p[0], p[1]) + _over.position, Vector2(-6, -10))
		if from < int(b["hit"]) and i >= int(b["hit"]):
			var m := meet(what, side)
			loose("%s:%d" % ["clang3" if what == "tap3" else "clang", side], h.position + Vector2(0, 0.6), m + _over.position)
			_last = {"what": what, "side": side, "off": m, "clock": h._clock}
	_what = what
	_i = i
	_over.queue_redraw()
	_under.queue_redraw()


## Where the wrench meets the turret (dots from her place).
func meet(what: String, side: int) -> Vector2:
	var t = data()["turret"][what][side][int(data()["blows"][what]["hit"])]
	return Vector2(t[0], t[1])


func _turret(c: CanvasItem, at: Vector2, f: int, k: float) -> void:
	var look = h.kit.look if h.kit != null and "look" in h.kit else null
	if look != null and look.ro != null:
		look.ro.folded(c, at, f, k)


## HER TURRET JUST SENT (`c`, one of kit.contraptions, as it leaves her): told how it flies.
func sent(c: Dictionary) -> void:
	var what: String = _what if WAYS.has(_what) else "tap1"
	c["knocked"] = {"what": what, "off": meet(what, h._side), "side": h._side, "wisp": 0}


## Where it is drawn as it flies (`u` 0 to 1 of the way): off its place on the floor (dots; `down`: where it comes to stand over its place), and which of its tumbling pictures.
static func flown(c: Dictionary, down: Vector2) -> Array:
	var q: Dictionary = c["knocked"]
	var w: Array = WAYS[q["what"]]
	var u := clampf(float(c["t"]) / FLIGHT, 0.0, 1.0)
	var at: Vector2 = q["off"]
	var o := Vector2(lerpf(at.x, down.x, u), lerpf(at.y, down.y, pow(u, float(w[1]))) - float(w[0]) * 4.0 * u * (1.0 - u))
	return [o, floori(float(c["t"]) * float(w[2]) * 8.0) % 8]


## Each frame, while any of hers flies: scraps of steam left behind it; and the burst as it comes down.
func fly(_dt: float) -> void:
	if h.kit == null or not "contraptions" in h.kit:
		return
	for c in h.kit.contraptions:
		if not c.has("knocked") or float(c["broke"]) >= 0.0:
			continue
		var t: float = c["t"]
		var q: Dictionary = c["knocked"]
		if t < FLIGHT:
			var n := int(t / FR)
			if n > int(q["wisp"]):
				q["wisp"] = n
				var u := t / FLIGHT
				var g := Iso.to_screen(lerpf(float(c["x0"]), float(c["x"]), u), lerpf(float(c["y0"]), float(c["y"]), u))
				loose("wisp%d" % (n % 3), g + Vector2(0, -0.5), flown(c, Vector2.ZERO)[0], Vector2.ZERO, 22.0)
		elif not q.has("down"):
			q["down"] = true
			loose("land:%d" % int(q["side"]), Iso.to_screen(float(c["x"]), float(c["y"])) + Vector2(0, -0.6), Vector2.ZERO)
