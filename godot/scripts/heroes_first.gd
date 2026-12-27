## THE HEROES DRAWN LARGE (26 Dec 2026: “they just need to be the most exciting thing in the game”). OFF till his yes; `--heroesfirst=1` turns it on for a run
## (main.gd). The first of them is THE WARRIOR with his great sword, in a dungeon (src/art/warrior_first.ts; tools/warrior_first_bake.ts): he stands, he runs, he
## strikes his plain three blows; whatever of him is not drawn yet is shown as it is today (baked_hero.gd `under`), and so are his axe, his hammer, the unique
## swords, the town, the class card and the GEAR page.
##   WHAT IS CHANGED BESIDE HIS PICTURES, and only while they are shown:
##     the blow's reach    what one sees is what strikes: his blade is longer and he throws himself behind it (REACH, tiles; today's is 1.7)
##     the blow's body     the sheet of cyan light is not laid for a plain blow: its body is a stroke of steel painted with him (the lists `stroke14` ...)
##     the world's answer  blow_answers.gd in place of the kick, the hold and the cyan tufts of today
## His feet, his hit circle, his pace, the times, the count and the strength of his blows are untouched.
## This is what is his alone each frame, over what hero.gd does: his scarf (first_scarf.gd), the stroke, the streak of his burning slit. One of it to a hero.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
const Scarf := preload("res://scripts/first_scarf.gd")
const Answers := preload("res://scripts/blow_answers.gd")

static var ON := false

## Whose pictures: his group, and the file drawn large that is laid over it.
const LARGE := {"warrior": "warrior-first-moves"}
## His three blows by the lists they are shown in (warrior_moves.gd CUTS): how far each reaches, tiles: how far from him the point of the blade is painted as it lands.
const REACH := {14: 2.7, 19: 2.75, 20: 3.0}
## And what the world makes of each: which way the blade goes as it meets him (degrees to the hero's left of straight on), how much of that is upward, how hard.
const BLOWS := {
	14: {"turn": 40.0, "up": 0.22, "force": 1.0},
	19: {"turn": -36.0, "up": 0.8, "force": 1.1},
	20: {"turn": 20.0, "up": 0.12, "force": 1.7, "last": true},
}

var h
var scarf
var answers
var _back: Node2D
var _front: Node2D
var _stroke: Sprite2D
var _eyes: Node2D
var _clock := -1.0
## (where his slit was seen in the last moments, on the screen, the newest last)
var _was: Array[Vector3] = []
## (the blow whose answer is being given: the hold and the push come once to a blow, however many it strikes)
var _blow := -1.0


## The file drawn large that is laid over a hero's group of pictures; "" none.
static func file(group: String) -> String:
	return LARGE.get(group, "") if ON else ""


## Whether he is shown large now: his own pictures, or today's where one of him is not drawn yet.
static func of(h_) -> bool:
	return ON and h_ != null and is_instance_valid(h_) and h_.get("art") != null and h_.art.under != null


## Whether he is in one of his three blows and it is the new pictures'.
static func striking(h_) -> bool:
	return of(h_) and h_._act == "strike" and REACH.has(h_._list)


## Whether the blow he is in has the steel stroke for its body: a plain one. What a word is made of brings its own sheet (swipe_true.gd).
static func steel(h_) -> bool:
	if not striking(h_):
		return false
	if h_.fx == null or not is_instance_valid(h_.fx):
		return true
	var made: String = h_.fx.kit.made_of(h_, 0)
	if made != "" and made != "own" and not made.begins_with("page_"):
		return false
	return h_.swipe == null or h_.swipe.row_of(0) == 0


## How far his blow reaches, tiles; `base` as it is today.
static func reach(h_, base: float) -> float:
	return float(REACH[h_._list]) if striking(h_) else base


## And the blow he would strike now, for the aim's help (touch.gd) and for whatever asks how near he must be (melds.gd).
static func near(h_, base: float) -> float:
	return float(REACH[14]) if of(h_) else base


func _init(hero) -> void:
	h = hero
	scarf = Scarf.new()
	_back = Node2D.new()
	_back.draw.connect(func(): scarf.draw_on(_back, false))
	h.add_child(_back)
	h.move_child(_back, h._sprite.get_index())
	_front = Node2D.new()
	_front.draw.connect(func(): scarf.draw_on(_front, true))
	h.add_child(_front)
	h.move_child(_front, h._sprite.get_index() + 1)
	_eyes = Node2D.new()
	_eyes.z_as_relative = false
	_eyes.z_index = 51
	_eyes.draw.connect(_draw_eyes)
	h.add_child(_eyes)
	_stroke = Sprite2D.new()
	_stroke.centered = false
	_stroke.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	# (over the place's dark: it is bright steel; swipe_true.gd Z_FRONT)
	_stroke.z_as_relative = false
	_stroke.z_index = 53
	_stroke.visible = false
	h.add_child(_stroke)


## He is shown with this frame (hero.gd _with), from `side`.
func shown(f: Dictionary, side: int) -> void:
	var p: Dictionary = f["part"]
	var dt := clampf(h._clock - _clock, 0.0, 0.1) if _clock >= 0.0 else 0.0
	_clock = h._clock
	var his: bool = p.has("knot") and h.visible and h._coming <= 0.0
	_back.visible = his
	_front.visible = his
	_eyes.visible = his
	_stroke.visible = false
	if not his:
		scarf.gone()
		_was.clear()
		return
	var lift := Vector2(0.0, -h._lift)
	for n in [_back, _front, _eyes]:
		n.position = lift
	var mod: Color = h._tails_mod()
	_back.modulate = mod
	_front.modulate = mod
	_front.self_modulate = h._sprite.self_modulate
	_back.self_modulate = h._sprite.self_modulate
	scarf.step(dt, p["knot"], h.world, h.face)
	_back.queue_redraw()
	_front.queue_redraw()
	# --- the stroke of his blade
	var at: Array = f.get("at", [])
	if at.size() == 3 and REACH.has(at[1]) and steel(h):
		var g: Dictionary = h.art.stroke(side, at[1], at[2])
		if not g.is_empty():
			Ink.wear(_stroke, g["tex"])
			_stroke.offset = g["offset"]
			_stroke.scale = Vector2.ONE * float(g["scale"])
			_stroke.position = h._sprite.position
			_stroke.modulate = mod
			_stroke.visible = true
	# --- the streak his slit leaves when his head goes fast
	var e = p.get("eye")
	if e != null:
		_was.append(Vector3(h.position.x + float(e[0]), h.position.y + lift.y + float(e[1]), _clock))
	while not _was.is_empty() and (_clock - _was[0].z > 0.12 or _was.size() > 12):
		_was.pop_front()
	_eyes.queue_redraw()


## (cyan, from the slit back along the way it came; none while he stands or walks up to somebody)
func _draw_eyes() -> void:
	if _was.size() < 3:
		return
	var from: Vector2 = h.position + _eyes.position
	var pts := PackedVector2Array()
	var far := 0.0
	for i in range(_was.size() - 1, -1, -1):
		var q := Vector2(_was[i].x, _was[i].y) - from
		if not pts.is_empty():
			far += pts[pts.size() - 1].distance_to(q)
		pts.append(q)
	var secs := maxf(0.001, _was[_was.size() - 1].z - _was[0].z)
	if far / secs < 150.0 or far < 7.0:
		return
	# (no longer than his helm is high: a light that smears, not a horn)
	var most := minf(far, 9.0)
	var gone := 0.0
	for i in range(1, pts.size()):
		var a := pts[i - 1]
		var b := pts[i]
		var l := a.distance_to(b)
		if l < 0.01:
			continue
		var k := gone / most
		if k >= 1.0:
			break
		var side := (b - a).normalized().orthogonal()
		var w0 := 1.15 * (1.0 - k)
		var w1 := 1.15 * maxf(0.0, 1.0 - (gone + l) / most)
		var c := Color("#7af0f0") if k < 0.3 else (Color("#22d0e0") if k < 0.65 else Color("#1295b2"))
		_eyes.draw_colored_polygon(PackedVector2Array([a + side * w0, b + side * maxf(w1, 0.3), b - side * maxf(w1, 0.3), a - side * w0]), c)
		gone += l


## His blow has struck `m` (hero.gd hit_monster): what the world says to that.
func struck(m) -> void:
	if not striking(h) or h.fx == null or not is_instance_valid(h.fx):
		return
	if answers == null or not is_instance_valid(answers) or answers.get_parent() != h.fx:
		answers = Answers.of(h.fx)
	var B: Dictionary = BLOWS[h._list]
	var first: bool = _blow != h._last_swing
	_blow = h._last_swing
	var out: Vector2 = m.world - h.world
	var on: Vector2 = out.normalized() if out.length() > 0.1 else h.face
	answers.met(h, m, turned(on, float(B["turn"])), float(B["up"]), float(B["force"]), first, bool(B.get("last", false)))


## A way on the floor turned so many degrees to his left (the floor's y runs to his right as he faces along x).
static func turned(way: Vector2, deg: float) -> Vector2:
	return way.rotated(-deg_to_rad(deg))


## His blade's point along the floor, where it goes that low (the third blow's end): the floor torn. Called each frame he strikes (hero.gd _with).
var _torn := -1
var _torn_of := -1.0
func floor_torn(f: Dictionary, side: int) -> void:
	var at: Array = f.get("at", [])
	if at.size() != 3 or not REACH.has(at[1]) or h.fx == null or not is_instance_valid(h.fx):
		return
	if _torn_of != h._last_swing:
		_torn_of = h._last_swing
		_torn = -1
	var clips: Array = h.Swipe.Path.of(h.Swipe.group_of(h)).get(at[1], [])
	if clips.is_empty() or int(at[2]) < int(clips[0].from) or int(at[2]) <= _torn:
		return
	var clip = clips[0]
	var from: int = clip.place(maxi(_torn, clip.from))
	_torn = int(at[2])
	var pts := PackedVector2Array()
	for k in range(from, clip.place(_torn) + 1):
		var v: Vector3 = clip.point(k, 1, side)
		if v.z < 2.6:
			pts.append(h.world + Vector2(v.x, -v.y) / clip.tile)
	if pts.size() < 2:
		return
	if answers == null or not is_instance_valid(answers) or answers.get_parent() != h.fx:
		answers = Answers.of(h.fx)
	answers.tears(pts, _torn_of)


## The picture pushed the way the blow went, for the camera (hero.gd): the last blow's, two or three dots.
func push() -> Vector2:
	return answers.push() if answers != null and is_instance_valid(answers) else Vector2.ZERO
