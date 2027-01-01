## THE BRAWLER DRAWN NEW, what is his own beside first.gd (tools/first/brawler_lists.ts writes his file):
##   THE WAY IN: a blow is drawn from the end of the one it follows in a row. After another, or out of his guard, its first pictures are others (`more.from`).
##   THE FLOOR keeps what a blow did to it, the dust, the crack under his foot, the scrape of his fist, where it was done (`<blow>_floor`), whatever he does next.
##   THE WIND of a blow is a picture of its own over him (`<blow>_air`; where he is nearer the eye it is cut out): a blow that colours him does not colour it.
extends "res://scripts/first/first.gd"

## (an old blow's way home is so far on that he stands in his guard again, pictures)
const GONE_HOME := 3

var _lead := ""
var _marked := -1
var _floor: Node2D = null
var _air: Sprite2D = null
## What lies on the floor now: {sp: its picture, list, side, t: pictures so far}
var _marks: Array = []


func _shown(what: String, j: int, side: int) -> Dictionary:
	var more: Dictionary = file.d["more"]
	var was: String = now.get("name", "")
	if what != was and was != _lead or (what == was and j < int(now.get("i", 0))):
		_lead = ""
		var ways: Dictionary = more["from"].get(what, {})
		if not ways.is_empty():
			# (which blow he comes out of, and whether he still stands as it ended)
			var before := was
			if was != "" and more["long"].has(was) and int(now["i"]) > int(more["long"][was]) + GONE_HOME:
				before = ""
			if before != str(ways["after"]):
				_lead = str(ways.get(before, ways.get("", "")))
	if _lead != "" and what != "" and more["from"].has(what) and j < int(lists[_lead]["n"]):
		return super(_lead, j, side)
	var f := super(what, j, side)
	if more["floor"].has(what) and _marked != _blow and j >= int(more["floor"][what]) and j < int(more["long"][what]):
		_marked = _blow
		_mark(what, j, side, int(more["floor"][what]))
	return f


## (the picture a blow of his begins with is counted once, its way in with it)
func strikes() -> bool:
	return super() and not str(now["name"]).contains("_from_")


## The floor under his blow `what`, from the picture he is in on.
func _mark(what: String, j: int, side: int, from: int) -> void:
	var fx = h.fx
	if fx == null or not is_instance_valid(fx) or h.kit == null or not h.kit.MOVES.has(what):
		return
	if _floor == null or not is_instance_valid(_floor) or _floor.get_parent() != fx:
		_floor = Node2D.new()
		_floor.name = "BrawlerFloor"
		fx.add_child(_floor)
		_marks.clear()
	# (where he stood as it began: from where he is, back by what the blow has carried him: a wall may have held him)
	var place: Array = h.kit.MOVES[what]["place"]
	var p: Array = place[mini(j, place.size() - 1)]
	var at: Vector2 = h.world - on_floor(Vector3(float(p[0]), float(p[1]), 0.0) * TILE, side)
	var sp := Sprite2D.new()
	sp.centered = false
	sp.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var lift: float = h.map.lift_at(h.world.x, h.world.y) if h.map != null and not h.map.height.is_empty() else 0.0
	sp.position = Iso.to_screen(at.x, at.y).round() - Vector2(0.0, lift)
	_floor.add_child(sp)
	_marks.append({"sp": sp, "list": what + "_floor", "side": side, "t": float(j - from)})
	_lay(_marks[-1])


func _lay(m: Dictionary) -> void:
	var L: Dictionary = lists[m["list"]]
	var f := file.frame(int(L["at"][m["side"]][mini(int(m["t"]), int(L["n"]) - 1)]))
	Ink.wear(m["sp"], f["tex"])
	m["sp"].offset = f["offset"]


func with(f: Dictionary, side: int, dt: float) -> void:
	super(f, side, dt)
	_wind(f, side)
	for m in _marks:
		if not is_instance_valid(m["sp"]):
			m["t"] = 999.0
			continue
		m["t"] = float(m["t"]) + dt * 30.0
		if float(m["t"]) >= float(lists[m["list"]]["n"]):
			m["sp"].queue_free()
		else:
			_lay(m)
	_marks = _marks.filter(func(q): return float(q["t"]) < float(lists[q["list"]]["n"]))


## The wind of the blow he is in, laid over him.
func _wind(f: Dictionary, side: int) -> void:
	var L = lists.get(str(now.get("name", "")) + "_air") if f.has("first") else null
	var i: int = int(now["i"]) - int(file.d["more"]["floor"][now["name"]]) if L != null else -1
	var on: bool = i >= 0 and i < int(L["n"]) and h._sprite.visible if L != null else false
	if not on:
		if _air != null and is_instance_valid(_air):
			_air.visible = false
		return
	if _air == null or not is_instance_valid(_air):
		_air = Sprite2D.new()
		_air.name = "BrawlerWind"
		_air.centered = false
		_air.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		h.add_child(_air)
	h.move_child(_air, h.get_child_count() - 1)
	var w := file.frame(int(L["at"][side][i]))
	_air.visible = true
	Ink.wear(_air, w["tex"])
	_air.offset = w["offset"]
	_air.scale = h._sprite.scale
	_air.position = h._sprite.position


func gone() -> void:
	super()
	if _air != null and is_instance_valid(_air):
		_air.queue_free()
	_air = null
	if _floor != null and is_instance_valid(_floor):
		_floor.queue_free()
	_floor = null
	_marks.clear()
