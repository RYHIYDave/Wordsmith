## THE SPELLSLINGER DRAWN NEW (first.gd; his pictures: tools/first/spellslinger_lists.ts). Of his own: six shots, each a picture of its own; the Dance by its own beat; the great cylinder over his
## head; his wands in the colours of the pair he carries; the fire of his wands in the colours of the word that is on it.
extends "res://scripts/first/first.gd"

const ELEMENTS := {"fire": "fire", "frost": "frost", "cold": "frost", "lightning": "lightning", "poison": "poison"}
var _look = -1
## (his own unique wands, heroes/new_uniques.gd, darkest first as `looks`: blued iron; brass; bleached bone; gilded; bronze gone green)
const OWN := {"sssingle": ["#120f2a", "#2b2a55", "#4f5090", "#8a90c8", "#dfe6ff"], "ssbeat": ["#2a1230", "#6a3a20", "#a8701e", "#e6b640", "#fff0b0"], "ssfist": ["#3a2c40", "#8a7a78", "#c8bca0", "#f0e6c8", "#ffffff"],
	"sscarousel": ["#3a1030", "#842038", "#c83c48", "#f08c70", "#ffe0c8"], "ssbank": ["#0a2430", "#12504c", "#258a70", "#66c89c", "#d8ffe4"]}
var _drum: Sprite2D = null


func name_of(a, list: int) -> String:
	var n := super(a, list)
	return "tap%d" % h.kit.shot_no if n.begins_with("tap") and h.kit != null and "shot_no" in h.kit else n


func pic(a, side: int, list: int, i: int) -> Dictionary:
	_colours()
	var was := str(now.get("name", ""))
	var what := name_of(a, list)
	var way: int = h.kit._way_of() if h.kit != null and not h.in_town else -1
	var top := ""
	if way >= 0:
		top = "top_both" if what == "tap6" else ("top_l" if what in ["tap2", "tap4"] else "top_r") if what.begins_with("tap") else str(TOPS.get(what, ""))
	if top != "" and lists.has(top):
		return _run_pic(a, side, list, i, what, top, way, was)
	# (his kick runs out as he runs on: today's pictures of the shot are over before it)
	if what == "run" and way >= 0 and was.ends_with("_run") and now.has("legs") and int(now["i"]) < int(now["L"]["n"]) - 1:
		_on_t += clampf(h._clock - _clock, 0.0, 0.1)
		_clock = h._clock
		return _lay(now["L"], was, mini(_on_i + int(_on_t * float(now["L"]["fps"]) + 0.001), int(now["L"]["n"]) - 1), side, way)
	var out := super(a, side, list, i)
	# (out of a shot on the run his legs run on where they were)
	if str(now.get("name", "")) == "run" and was.ends_with("_run"):
		_walked = _from
		return _shown("run", _gone(lists["run"]), side)
	return out


# --- on the run ---

## WHAT HE DOES AS HE RUNS: legs that run the way he goes, by how far he has gone, and his upper half at his shot, laid together here into one picture (src/art/first/gunslinger_onrun.ts). By which list of
## today's he is shown in which upper half; a tap by its arm.
const TOPS := {"hold": "top_r", "hold_on": "top_fan", "hold_end": "top_l", "reload": "top_reload", "reload_run": "top_reload"}
var _laid_of: Array = []
var _laid_out := {}
## (from where his feet are counted)
var _from := 0.0
var _bob := 0.0
var _legs := 0


func _gone(L: Dictionary) -> int:
	return posmod(int((h.walked - _from) / float(L["stride"]) * int(L["n"])), int(L["n"]))


func _run_pic(a, side: int, list: int, i: int, what: String, top: String, way: int, was: String) -> Dictionary:
	_clock = h._clock
	if was == "run":
		_from = _walked
	elif not was.ends_with("_run"):
		_from = h.walked
	var L: Dictionary = lists[top]
	var n: int = L["n"]
	var j := 0
	match what:
		"hold":
			# (his arm goes back for the first of the volley)
			j = mini(int(float(i) / maxf(1.0, a.count(side, list)) * 7.0), 6)
		"hold_end":
			j = mini(11 + i, n - 1)
		_:
			j = clampi(moment(a, side, list, i, what, L), 0, n - 1)
	_on_i = j
	_on_t = 0.0
	return _lay(L, "reload_run" if what.begins_with("reload") else what + "_run", j, side, way)


## (at which picture of his shot his legs went on alone, and how long ago)
var _on_i := 0
var _on_t := 0.0


## His upper half at picture `j` of `L` on the legs of now.
func _lay(L: Dictionary, name_: String, j: int, side: int, way: int) -> Dictionary:
	var M: Dictionary = lists["legs%d" % (way if way != 2 else 0)]
	_legs = _gone(M)
	if way == 2:
		_legs = posmod(-_legs, int(M["n"]))
	_bob = float(file.d["more"]["bob"][_legs])
	if now.get("name", "") != name_ or j < int(now["i"]):
		_blow += 1
	now = {"name": name_, "i": j, "side": side, "L": L, "legs": M}
	return _together(int(M["at"][side][_legs]), int(L["at"][side][j]), -roundi(_bob))


## Two pieces as one picture, the second over the first, `down` dots lower.
func _together(low: int, high: int, down: int) -> Dictionary:
	if _laid_of == [low, high, down]:
		return _laid_out
	_laid_of = [low, high, down]
	var f: Array = file.d["frames"]
	var p := low * 7
	var q := high * 7
	var at := Vector2i(maxi(f[p + 5], f[q + 5]), maxi(f[p + 6], int(f[q + 6]) - down))
	var size := Vector2i(maxi(int(f[p + 3]) - int(f[p + 5]), int(f[q + 3]) - int(f[q + 5])), maxi(int(f[p + 4]) - int(f[p + 6]), int(f[q + 4]) - int(f[q + 6]) + down)) + at
	var img := Image.create_empty(size.x, size.y, false, Image.FORMAT_L8)
	img.blit_rect(file.image(int(f[p])), Rect2i(f[p + 1], f[p + 2], f[p + 3], f[p + 4]), at - Vector2i(f[p + 5], f[p + 6]))
	var out := img.get_data()
	var w: int = f[q + 3]
	var tall: int = f[q + 4]
	var from: PackedByteArray = file.image(int(f[q])).get_region(Rect2i(f[q + 1], f[q + 2], w, tall)).get_data()
	var begins := (at.y - int(f[q + 6]) + down) * size.x + at.x - int(f[q + 5])
	var k := 0
	for y in tall:
		var o := begins + y * size.x
		for x in w:
			var c := from[k]
			if c != 0:
				out[o + x] = c
			k += 1
	img.set_data(size.x, size.y, false, Image.FORMAT_L8, out)
	var tex := ImageTexture.create_from_image(img)
	Ink.told(tex, file._kept)
	var cut := AtlasTexture.new()
	cut.atlas = tex
	cut.region = Rect2(Vector2.ZERO, size)
	_laid_out = {"tex": cut, "offset": -Vector2(at), "scale": 1.0, "first": true,
		"part": {"w": size.x / 2.0, "h": size.y / 2.0, "ax": at.x / 2.0, "ay": at.y / 2.0, "density": 2, "tails": [], "aura": file.d.get("aura", {"x": at.x / 2.0, "y": at.y / 2.0 - 18.0, "r": 28, "color": "#28dcf0", "a": 0.2})}}
	return _laid_out


## (his feet are his legs', all else of him goes up and down with the run)
func room(key: String):
	if not now.has("legs"):
		return super(key)
	if key == "feet":
		var v: Array = now["legs"]["room"]["feet"][_legs]
		return [Vector3(v[0][0], v[0][1], v[0][2]), Vector3(v[1][0], v[1][1], v[1][2])]
	var p = super(key)
	return p + Vector3(0, 0, _bob) if p is Vector3 else p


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
	var last: bool = i == 0 and str(now.get("name", "")).begins_with("tap6")
	return {"shove": 0.0, "throw": 0.0, "hold": 2 if last else 0, "chips": 1.0 if last else 0.5, "cut": false, "quiet": quiet}


func _colours() -> void:
	var w: int = h.kit.weapon_look(h.kit.Bodies)
	var it = h.uniques.loot.gear.get("mainhand") if h.uniques != null and h.uniques.loot != null else null
	var u := str(it.get("unique", "")) if it is Dictionary else ""
	var as_ = u if OWN.has(u) else w
	if str(as_) == str(_look):
		return
	_look = as_
	var more: Dictionary = file.d.get("more", {})
	if not more.has("wand"):
		return
	# (each of the five tones of a wand in the picture's own list of colours, in the tone of this pair)
	var img: Image = file._kept.get_image()
	var to: Array = OWN[u] if OWN.has(u) else more["looks"][clampi(w, 0, (more["looks"] as Array).size() - 1)]
	for n in (more["wand"] as Array).size():
		var at: int = (file.d["inks"] as Array).find(more["wand"][n])
		at = file.place_of(at) if at >= 0 else -1
		if at >= 0:
			img.set_pixel(at, 0, Color(str(to[n])))
	(file._kept as ImageTexture).update(img)


func _over_him(f: Dictionary) -> void:
	super(f)
	if _stroke == null or not _stroke.visible:
		return
	if now.has("legs"):
		_stroke.offset.y -= roundf(_bob)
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
