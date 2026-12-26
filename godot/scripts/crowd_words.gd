## WORDS OVER A CROWD (with the crowds on, horde.gd HORDES; without them nothing here is asked and all is as it was). In a dense crowd the names over the packs lay on one another, the numbers
## piled up over the hero and MISS stood ten high. So:
##   NAMES    at most NAMES at once, those nearest the hero; none over another, none under what stands on the glass (the corner, the pack, NEW TALENT, the map, the moves at the foot) or on the hero's own bar. One
##            that is shown keeps its place till another is nearer by STAYS tiles, so that they do not flicker. A boss's name is the screen's own and always there.
##   NUMBERS  at most NUMBERS at once, of them HIS the hero's own; the largest stay.
##   MISS     at most MISSES at once, and once in MISS_EVERY seconds over one foe.
##   LOUD     what the hero himself must read (RELOADING, TAP HIM) lies over all of it.
extends Node2D

const PF := preload("res://scripts/pixel_font.gd")
const NAMES := 3
const STAYS := 1.2
const NUMBERS := 10
const HIS := 3
const MISSES := 3
const MISS_EVERY := 1.0
## (over the words that rise, fx.gd Z_TEXT, and over the crests and names over their heads, monster.gd)
const Z := 61

static var _frame := -1
static var _shown := {}
static var _missed := {}


## (asked for as the game runs: the crowd's own scripts ask for this one)
static var _horde = null
static var ON := true
static func on() -> bool:
	if _horde == null:
		_horde = load("res://scripts/horde.gd")
		# (`--crowdwords=0`: as it was, for a run)
		ON = not preload("res://scripts/test_switches.gd").args().has("--crowdwords=0")
	return ON and _horde.HORDES


# --- the names ---

## Whether foe `m`'s name is one of those shown now.
static func shows(m) -> bool:
	var f := Engine.get_process_frames()
	if f != _frame:
		_frame = f
		_choose(m.mgr)
	return _shown.has(m)


static func _choose(mgr) -> void:
	var was := _shown
	_shown = {}
	if mgr == null or mgr.hero == null or not is_instance_valid(mgr.hero):
		return
	var at: Vector2 = mgr.hero.world
	var may: Array = []
	for m in mgr.list:
		if is_instance_valid(m) and not m.dead and m.has_name():
			may.append([m.world.distance_to(at) - (STAYS if was.has(m) else 0.0), m])
	may.sort_custom(func(a, b): return a[0] < b[0])
	var full := on_glass(mgr.main)
	for q in may:
		var m = q[1]
		# (as wide as it is, a dot of air round it)
		var box: Rect2 = (m._to_view() * m._name_box(0.0)).grow(3.0)
		if full.any(func(r): return box.intersects(r)):
			continue
		_shown[m] = true
		full.append(box)
		if _shown.size() >= NAMES:
			return


## Whether a name lifted so far that it stands at `box` (the screen's pixels) would lie under what stands on the glass.
static func hidden(m, box: Rect2) -> bool:
	return on_glass(m.mgr.main).any(func(r): return box.intersects(r))


## What stands on the glass, in the screen's pixels.
static var _glass: Array = []
static var _glass_at := -1
static func on_glass(main) -> Array:
	var f := Engine.get_process_frames()
	if f == _glass_at:
		return _glass.duplicate()
	_glass_at = f
	_glass = []
	if main == null:
		return []
	var H = main._hud
	if H != null and is_instance_valid(H) and H.visible:
		var on_: Transform2D = H.get_global_transform_with_canvas()
		for r in [H._flask, H._inv_button, H._talent_button, H._level_button]:
			if (r as Rect2).has_area():
				_glass.append((on_ * Rect2(r.position * 2.0, r.size * 2.0)).grow(4.0))
		# (his life, his level and his gold beside the flask)
		_glass.append(on_ * Rect2(0.0, 0.0, maxf(352.0, H._flask.end.x * 2.0 + 180.0), 92.0))
		var top: float = H.foot_top
		if top < 0.0:
			for r in H._plates + [H._lunge]:
				if (r as Rect2).has_area():
					top = r.position.y * 2.0 - 34.0 if top < 0.0 else minf(top, r.position.y * 2.0 - 34.0)
		if top >= 0.0:
			_glass.append(on_ * Rect2(0.0, top - 4.0, H.size.x, H.size.y - top + 4.0))
	# (nor on what the hero has over his head)
	var h = main.hero
	if h != null and is_instance_valid(h) and main._monsters != null and main._monsters.fx != null:
		var L = h.get_node_or_null("Loud")
		var said: bool = (L != null and L.says != "") or main._monsters.fx.floaters.any(func(f): return loud_one(f))
		# (his own bar of life never)
		_glass.append(h.get_global_transform_with_canvas() * (Rect2(-76.0, -190.0, 152.0, 98.0) if said else Rect2(-24.0, -108.0 - h._lift, 48.0, 16.0)))
	var P = main._mini
	if P != null and is_instance_valid(P) and P.visible:
		var W := floorf(P.size.x / 2.0)
		var on_: Transform2D = P.get_global_transform_with_canvas()
		for r in [P._map_r(W), P._pause_r(W)]:
			_glass.append((on_ * Rect2(r.position * 2.0, r.size * 2.0)).grow(8.0))
	return _glass.duplicate()


# --- the numbers and MISS ---

## Whether one more word rises (fx.gd float_text), `his`: over the hero. A number too many: the smallest of them goes, or does not come.
static func rises(floaters: Array, text: String, his: bool) -> bool:
	if text == "MISS":
		return floaters.filter(func(f): return f["text"] == "MISS").size() < MISSES
	var n := _worth(text)
	if n < 0:
		return true
	var all: Array = floaters.filter(func(f): return _worth(f["text"]) >= 0 and not f.get("huge", false))
	var of_his: Array = all.filter(func(f): return f.get("his", false))
	var among: Array = of_his if his and of_his.size() >= HIS else (all if all.size() >= NUMBERS else [])
	# (his own are not pushed out by what he deals: he has to see what it costs him)
	if not his:
		among = among.filter(func(f): return not f.get("his", false))
	if among.is_empty():
		return all.size() < NUMBERS or his
	var least: Dictionary = among[0]
	for f in among:
		if _worth(f["text"]) < _worth(least["text"]):
			least = f
	if _worth(least["text"]) > n:
		return false
	least["gone"] = true
	floaters.erase(least)
	return true


## What a rising word is worth as a number; -1: it is none.
static func _worth(text: String) -> int:
	var t := text.trim_prefix("-").trim_prefix("+").trim_suffix("!")
	return int(t) if t.is_valid_int() else -1


## A word over the hero himself that is no number.
static func loud_one(f: Dictionary) -> bool:
	return f.get("his", false) and f["text"] != "MISS" and _worth(f["text"]) < 0


## Whether MISS may stand over this foe again.
static func may_miss(foe, now: float) -> bool:
	if _missed.size() > 200:
		_missed = {}
	var id: int = foe.get_instance_id()
	if now - float(_missed.get(id, -INF)) < MISS_EVERY and now >= float(_missed.get(id, -INF)):
		return false
	_missed[id] = now
	return true


# --- what lies over all of it ---

var says := ""
var at := Vector2.ZERO
var hue := Color.WHITE
var ink := Color.BLACK
var _said_at := -1


## `what` over the hero `h`, at `p` from his foot, this frame.
static func loud(h, what: String, p: Vector2, hue_: Color, ink_: Color) -> void:
	var L = h.get_node_or_null("Loud")
	if L == null:
		L = load("res://scripts/crowd_words.gd").new()
		L.name = "Loud"
		L.z_as_relative = false
		L.z_index = Z
		h.add_child(L)
	L.says = what
	L.at = p
	L.hue = hue_
	L.ink = ink_
	L._said_at = Engine.get_process_frames()
	L.queue_redraw()


func _process(_dt: float) -> void:
	# (not said again: it goes out)
	if says != "" and Engine.get_process_frames() - _said_at > 2:
		says = ""
		queue_redraw()


func _draw() -> void:
	if says != "":
		PF.draw(self, says, at.x, at.y, hue, {"align": "center", "font": "small", "shadow": ink, "scale": 2})
