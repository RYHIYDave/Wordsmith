## THE GLADIATOR DRAWN NEW (first.gd shows him). His pictures lie in files laid out as the game keeps its six (assets/first/gladiator, tools/first/gladiator_lay.py; heroes/six_art.gd dir_of), so that the
## fight, the bag, his card and the start screen all show him out of the one file, his blade and shield by his weapon, his crest by the crowd's favour. Here only: what he is shown in, for his shade and
## for what the world answers; the cyan trail of each blow, painted with him (lists `air_..`), laid over the fight; and what a hit does NOT do: nobody is moved by one.
extends "res://scripts/first/first.gd"

const DIR_ := "res://assets/first/gladiator"
const Arena := preload("res://scripts/first/gladiator_arena.gd")
var _air: Sprite2D = null
## what the crowd gave him, over his picture (gladiator_arena.gd), taken in when he first has any of it
var _worn: Sprite2D = null
var arena = null
var _arena_of := ""
## WHAT COMES NEXT, FETCHED BESIDE THE GAME while he is still in what goes before it, so that no blow waits for its own sheet: {the list he goes into: those that may follow, from the side he is seen from};
## his roll is always in hand on a floor.
const NEXT := {"tap1": ["air_tap1", "tap2", "tap1_home"], "tap2": ["air_tap2", "tap3", "tap2_home"], "tap3": ["air_tap3", "tap4", "tap3_home"], "tap4": ["air_tap4", "tap1"],
	"big_in": ["big_1", "big_2"], "big_1": ["big_2", "big_go", "air_big_go", "cut_a", "air_cut_a"], "big_2": ["big_3", "big_go", "air_big_go", "cut_a", "air_cut_a", "big_end"],
	"big_go": ["big_end", "cut_a", "air_cut_a"], "cut_a": ["cut_b", "air_cut_b", "big_end"], "cut_b": ["cut_c", "air_cut_c"]}
## {[whose, which pack]: its file}, on their way
var _coming := {}


## (the switch turned on in the middle of a run: dressed again)
func begun() -> void:
	if str(h.art.get("_dir")) != DIR_:
		h._lay_arts({})


## (in the bag the game stands still: which blade it is now is asked there)
func as_worn() -> void:
	if h.get_tree().paused:
		h.kit.colours()


## Picture `i` of list `list`: his own file has it already; here is kept what it is.
func pic(a, side: int, list: int, i: int) -> Dictionary:
	_clock = h._clock
	var it = a if str(a.get("_dir")) == DIR_ else h.art
	# (what he was last seen in longer ago than six seconds goes out of the memory)
	it.trim()
	var what: String = it.name_of(list)
	if str(it.get("_place_of")) == "town" and what in ["stand", "run"]:
		what = {"stand": "town_stand", "run": "town_walk"}[what]
	if not lists.has(what) or it.count(side, list) <= i:
		now = {}
		return {}
	if now.get("name", "") != what:
		for n in (NEXT.get(what, []) as Array) + ([] if h.in_town else ["roll"]):
			_ask(it, n, side)
	_come()
	if now.get("name", "") != what or i < int(now["i"]):
		_blow += 1
	now = {"name": what, "i": i, "side": side, "L": lists[what]}
	var f: Dictionary = it.frame(side, list, i).duplicate()
	f["first"] = true
	return f


func _ask(it, n: String, side: int) -> void:
	if not it.lists.has(n):
		return
	var at = it._packed.get(it._key(side, it.named(n), 0))
	if at == null:
		return
	var pi: int = at.x
	if it._ptex.has(pi):
		it._pused[pi] = Time.get_ticks_msec()
	elif not _coming.has([it, pi]):
		var p := Ink.path("%s/%s" % [it._dir, it._packs[pi]["sheet"]])
		if ResourceLoader.load_threaded_request(p) == OK:
			_coming[[it, pi]] = p


func _come(all := false) -> void:
	for k in _coming.keys():
		if not all and ResourceLoader.load_threaded_get_status(_coming[k]) == ResourceLoader.THREAD_LOAD_IN_PROGRESS:
			continue
		var t = ResourceLoader.load_threaded_get(_coming[k])
		_coming.erase(k)
		if t != null and not k[0]._ptex.has(k[1]):
			k[0]._ptex[k[1]] = t
			k[0]._pused[k[1]] = Time.get_ticks_msec()


func with(f: Dictionary, side: int, dt: float) -> void:
	_through_floor()
	_wears(f)
	var q := _on_air(_truly()) if f.has("first") and h._sprite.visible and h.alive else {}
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
	_air.modulate.a = float(q.get("a", 1.0))


## Millions of bytes of his pictures in hand: his own sheets, for the fight and for the town, and the crowd's things.
func held() -> float:
	var all: Array = arena._held.values() if arena != null else []
	for it in h.arts.values():
		all += it.sheets + it._ptex.values()
	return all.reduce(func(n: float, t) -> float: return n + (t.get_width() * t.get_height() / 1048576.0 if t != null else 0.0), 0.0)


## The painted things of the crowd's, for the arms he has now.
func things():
	if arena == null or _arena_of != arms:
		arena = Arena.of(arms)
		_arena_of = arms
	return arena


## THE NET OVER HIS SHOULDER, THE TRIDENT ON HIS BACK, THE CHAIN ROUND HIS ARM, in his hands as he uses them: a picture over his own, dot on dot, that goes with it in everything (a hit's flash, the shade he
## stands in). The chain at its length lies over whoever it strikes.
func _wears(f: Dictionary) -> void:
	var on: Array = h.kit.crowd_on() if f.has("first") and not now.is_empty() and h.kit != null and h.kit.has_method("crowd_on") else []
	var g: Dictionary = things().frame(str(on[0]), int(now["side"]), int(on[1])) if not on.is_empty() else {}
	if g.is_empty():
		if _worn != null:
			_worn.visible = false
		if arena != null:
			arena.rest()
		return
	if _worn == null or not is_instance_valid(_worn):
		_worn = Sprite2D.new()
		_worn.name = "CrowdsWeapon"
		_worn.centered = false
		_worn.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		h._sprite.add_child(_worn)
	_worn.visible = true
	_worn.z_index = 55 if on[2] else 0
	Ink.wear(_worn, g["tex"])
	_worn.offset = g["offset"]
	_worn.scale = Vector2.ONE * float(g["scale"]) / maxf(0.01, float(f["scale"]))
	_worn.self_modulate = h._hit_tint()
	# (he falls: it goes out of sight with the first of it)
	if str(now["name"]) == "fall":
		_worn.self_modulate.a *= clampf(1.0 - (int(now["i"]) - 2) / 4.0, 0.0, 1.0)


## THE SMEAR OF A TAP GOES ON WHILE THE GAME HOLDS THE HIT: it has the clock on the wall, not the game's, which stands nearly still then. The great one of the hit itself is there whole for a
## thirtieth of a second and fades in two more, though he is still in the picture of the blow; the small one after it, where a blow has one, comes with his next picture, the weaker the longer the hold was.
const FADES := [[1.0, 0.6, 0.3], [1.0, 0.6, 0.6, 0.3]]
var _smear := {"blow": -1, "t": 0.0}
var _tick := 0


## True seconds since he was last shown (as fx.gd `advance` reads them: off the clock on the wall; a film's pictures are a thirtieth each).
func _truly() -> float:
	var was := _tick
	_tick = Time.get_ticks_usec()
	if h.fx != null and h.fx.film_step > 0.0:
		return h.fx.film_step
	return 1.0 / 30.0 if OS.has_feature("movie") else minf(0.1, (_tick - was) / 1000000.0)


## The picture of the air that belongs to the one he is shown in; {} none. `real`: true seconds since the last.
func _on_air(real: float) -> Dictionary:
	if now.is_empty():
		return {}
	var of := str(now["name"]).trim_suffix("_catch")
	var n := "air_" + of
	if not h.art.lists.has(n):
		return {}
	var i := int(now["i"]) - int(file.d["more"]["air"][of])
	var many := int(h.art.lists[n]["n"])
	if i < 0 or i >= many:
		return {}
	if not of.begins_with("tap"):
		return h.art.frame(int(now["side"]), h.art.named(n), i)
	_smear = {"blow": _blow, "t": float(_smear["t"]) + real if int(_smear["blow"]) == _blow else 0.0}
	var k := maxi(0, int(float(_smear["t"]) * 30.0 + 0.01) - i)
	var F: Array = FADES[mini(i, 1)]
	if k >= F.size():
		return {}
	var q: Dictionary = h.art.frame(int(now["side"]), h.art.named(n), i).duplicate()
	q["a"] = F[k]
	return q


## What is no blade near its picture (the shield as it flies, Twin's and Echo's second): it shoves and throws nobody either.
func how_met(m, i: int, quiet: bool) -> Dictionary:
	if strikes() and i != 2:
		return {}
	var out: Vector2 = m.world - h.world
	# (ENCORE: whoever it kills stands, cut, till he has stopped and stands in his pose; then they all drop)
	if i == 2 and m.dead and not h.kit.heads.is_empty() and m.has_method("flung_by"):
		m.flung_by(h.face, 0.0, 0.0, 0.25 * maxi(0, int(h.kit.heads["left"]) - 1) + 0.34)
	return {"way": out.normalized() if out.length() > 0.05 else h.face, "hold": 0 if quiet else 1, "shove": 0.0, "throw": 0.0, "high": 0.0, "chips": 1.0, "cut": false}


func gone() -> void:
	super()
	_come(true)
	if _air != null and is_instance_valid(_air):
		_air.queue_free()
	_air = null
	if _worn != null and is_instance_valid(_worn):
		_worn.queue_free()
	_worn = null
	if not on("gladiator") and str(h.art.get("_dir")) == DIR_:
		h._lay_arts({})
