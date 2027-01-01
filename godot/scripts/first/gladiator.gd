## THE GLADIATOR DRAWN NEW (first.gd shows him). His pictures lie in files laid out as the game keeps its six (assets/first/gladiator, tools/first/gladiator_lay.py; heroes/six_art.gd dir_of), so that the
## fight, the bag, his card and the start screen all show him out of the one file, his blade and shield by his weapon, his crest by the crowd's favour. Here only: what he is shown in, for his shade and
## for what the world answers; the cyan trail of each blow, painted with him (lists `air_..`), laid over the fight; and what a hit does NOT do: nobody is moved by one.
extends "res://scripts/first/first.gd"

const DIR_ := "res://assets/first/gladiator"
var _air: Sprite2D = null


## (the switch turned on in the middle of a run: dressed again)
func begun() -> void:
	if str(h.art.get("_dir")) != DIR_:
		h._lay_arts({})


## Picture `i` of list `list`: his own file has it already; here is kept what it is.
func pic(a, side: int, list: int, i: int) -> Dictionary:
	_clock = h._clock
	var it = a if str(a.get("_dir")) == DIR_ else h.art
	var what: String = it.name_of(list)
	if str(it.get("_place_of")) == "town" and what in ["stand", "run"]:
		what = {"stand": "town_stand", "run": "town_walk"}[what]
	if not lists.has(what) or it.count(side, list) <= i:
		now = {}
		return {}
	if now.get("name", "") != what or i < int(now["i"]):
		_blow += 1
	now = {"name": what, "i": i, "side": side, "L": lists[what]}
	var f: Dictionary = it.frame(side, list, i).duplicate()
	f["first"] = true
	return f


func with(f: Dictionary, side: int, dt: float) -> void:
	_through_floor()
	var q := _on_air() if f.has("first") and h._sprite.visible and h.alive else {}
	if q.is_empty():
		if _air != null:
			_air.visible = false
		return
	if _air == null:
		_air = Sprite2D.new()
		_air.name = "FirstAir"
		_air.centered = false
		_air.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		_air.z_index = 55
		h.add_child(_air)
	_air.visible = true
	Ink.wear(_air, q["tex"])
	_air.offset = q["offset"]
	_air.scale = Vector2.ONE * float(q["scale"])
	_air.position = h._sprite.position


## The picture of the air that belongs to the one he is shown in; {} none.
func _on_air() -> Dictionary:
	if now.is_empty():
		return {}
	var n := "air_" + str(now["name"])
	if not h.art.lists.has(n):
		return {}
	var i := int(now["i"]) - int(file.d["more"]["air"][now["name"]])
	return h.art.frame(int(now["side"]), h.art.named(n), i) if i >= 0 and i < int(h.art.lists[n]["n"]) else {}


## What is no blade near its picture (the shield as it flies, Twin's and Echo's second): it shoves and throws nobody either.
func how_met(m, i: int, quiet: bool) -> Dictionary:
	if strikes() and i != 2:
		return {}
	var out: Vector2 = m.world - h.world
	# (ENCORE: whoever it kills stands, cut, till he has stopped and stands in his pose; then they all drop)
	if i == 2 and m.dead and not h.kit.heads.is_empty() and m.has_method("flung_by"):
		m.flung_by(h.face, 0.0, 0.0, 0.25 * maxi(0, int(h.kit.heads["left"]) - 1) + 0.34)
	return {"way": out.normalized() if out.length() > 0.05 else h.face, "hold": 0 if quiet else 1, "shove": 0.0, "throw": 0.0, "high": 0.0, "chips": 1.0}


func gone() -> void:
	super()
	if _air != null and is_instance_valid(_air):
		_air.queue_free()
	_air = null
	if not on("gladiator") and str(h.art.get("_dir")) == DIR_:
		h._lay_arts({})
