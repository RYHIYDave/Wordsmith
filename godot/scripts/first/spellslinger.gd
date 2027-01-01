## THE SPELLSLINGER DRAWN NEW (first.gd; his pictures: tools/first/spellslinger_lists.ts). Of his own: six shots, each a picture of its own; the Dance by its own beat; the great cylinder over his
## head; his wands in the colours of the pair he carries; the fire of his wands in the colours of the word that is on it.
extends "res://scripts/first/first.gd"

const ELEMENTS := {"fire": "fire", "frost": "frost", "cold": "frost", "lightning": "lightning", "poison": "poison"}
var _look := -1
var _drum: Sprite2D = null


func name_of(a, list: int) -> String:
	var n := super(a, list)
	return "tap%d" % h.kit.shot_no if n.begins_with("tap") and h.kit != null else n


func pic(a, side: int, list: int, i: int) -> Dictionary:
	_colours()
	return super(a, side, list, i)


func moment(a, side: int, list: int, i: int, what: String, L: Dictionary) -> int:
	if what == "big_on":
		return posmod(int(h.kit.dance_f + 0.01), int(L["n"]))
	# (the volley by its own clock, so that an arm kicks at each shot whatever the length of the old list)
	if what == "hold_on" and not h.kit.attack.is_empty():
		var t: float = float(h.kit.attack["age"]) - float(h.kit.attack["wind"])
		return posmod(floori(maxf(0.0, t) * float(L["fps"]) + 0.01), int(L["n"]))
	return super(a, side, list, i, what, L)


## What he shoots moves nobody and holds the picture only for the sixth; no blade has cut them.
func how_met(_m, i: int, quiet: bool) -> Dictionary:
	var last: bool = i == 0 and now.get("name", "") == "tap6"
	return {"shove": 0.0, "throw": 0.0, "hold": 2 if last else 0, "chips": 1.0 if last else 0.5, "cut": false, "quiet": quiet}


func _colours() -> void:
	var w: int = h.kit.weapon_look(h.kit.Bodies)
	if w == _look:
		return
	_look = w
	var more: Dictionary = file.d.get("more", {})
	if not more.has("wand"):
		return
	# (each of the five tones of a wand in the picture's own list of colours, in the tone of this pair)
	var img: Image = file._kept.get_image()
	var to: Array = more["looks"][clampi(w, 0, (more["looks"] as Array).size() - 1)]
	for n in (more["wand"] as Array).size():
		var at := (file.d["inks"] as Array).find(more["wand"][n])
		if at >= 0:
			img.set_pixel(at, 0, Color(str(to[n])))
	(file._kept as ImageTexture).update(img)


func _over_him(f: Dictionary) -> void:
	super(f)
	if _stroke == null or not _stroke.visible:
		return
	var el: String = ELEMENTS.get(str(h.loadout.r(move_of(now["name"]))["element"]), "")
	var sw = swipe()
	if el != "" and sw != null and not str(now["name"]).begins_with("reload"):
		_stroke.material = file.tinted(sw.NAMES.find(el), sw.TONES[el])


## THE CYLINDER over his head: child of `on`, its middle at `at` (INF: it is not seen), `of` chambers, `lit` of them alight from the one at the top on against the clock, turned by `turn` chambers.
func drum(on: Node2D, at: Vector2, of_: int, lit: int, turn: float) -> void:
	if _drum == null or not is_instance_valid(_drum):
		if at == Vector2.INF:
			return
		_drum = Sprite2D.new()
		_drum.name = "FirstDrum"
		_drum.centered = false
		_drum.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		on.add_child(_drum)
	_drum.visible = at != Vector2.INF
	if at == Vector2.INF:
		return
	var L: Dictionary = lists["cyl%d" % clampi(of_, 6, 7)]
	var round_ := clampi(of_, 6, 7) * 5
	var g := file.frame(int(L["at"][0][clampi(lit, 0, of_) * round_ + posmod(roundi(turn * 5.0), round_)]))
	_drum.texture = g["tex"]
	_drum.offset = g["offset"]
	_drum.position = at.round()
	Ink.wear(_drum, g["tex"])


func gone() -> void:
	super()
	if _drum != null and is_instance_valid(_drum):
		_drum.queue_free()
	_drum = null
