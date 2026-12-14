## DARK FAST, ITS PROOF (`--only=darkfast`): look.gd's dark made faster in place (dark1 for a look of format 1, dark2 of format 2,
## grade_bytes for the night's grade), held beside the old code, kept here word for word as it stood on release/14-dec (24726474)
## but for `L.` before the look's own members. For every layout the game can lay (check_seal_reach.gd's list: floors 1 to 20 as
## main.gd _files_today names them, and every laying in assets/newfloor/layouts.json) and the three towns (town, camp, rim), each
## laid as the game lays it and its look made: the dark's picture's bytes (its size, its format, every byte), what `_keep_veil` is
## handed (alpha, whole, the colour, where and how big) and what `_night_grade` is handed (its fires) and makes, old against new;
## WRONG on any difference at all. The old and new milliseconds for each; the last line DARKFAST: N checks, M wrong.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")
const Packed := preload("res://scripts/packed.gd")
const Night := preload("res://scripts/night.gd")

var M
var n := 0
var wrong := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		wrong += 1
	print("DARKFAST %s: %s" % ["OK" if ok else "WRONG", what])


## THE OLD `lighting`'s picture (format 1), word for word.
func old_dark1(L) -> Dictionary:
	var dk: Dictionary = L.data.get("dark", {"a": 0.0, "rgb": [0, 0, 0]})
	var a: float = dk["a"]
	if a <= 0.0:
		return {}
	var rgb: Array = dk["rgb"]
	var col := Color(rgb[0] / 255.0, rgb[1] / 255.0, rgb[2] / 255.0)
	# (every light there is: the look's own, and those the burning pictures carry where they stand)
	var holes: Array = []
	var glows: Array = []
	var fires: Array = []  # (the holes of every light but the look's own: its fires, for the night's grade)
	for l in L.data.get("lights", []):
		if l.get("of", "") == "ring":
			continue
		(holes if l["type"] == "hole" else glows).append([Vector2(l["x"], l["y"]), float(l["r"]), float(l["a"]), l.get("color")])
		if l["type"] == "hole" and not str(l.get("of", "")) in ["look", "moon"]:
			fires.append(holes[-1])
	var carried: Dictionary = L.data.get("pic_lights", {})
	for it in L.data["items"]:
		var f: Array = it["frames"]
		if f.is_empty() or not carried.has(f[0]):
			continue
		for pl in carried[f[0]]:
			var at := Vector2(float(it["x"]) + float(pl[0]), float(it["y"]) + float(pl[1]))
			holes.append([at, float(pl[2]) * 2.0, float(pl[3]), null])
			glows.append([at, float(pl[2]), float(pl[3]), pl[4]])
			fires.append(holes[-1])
	# (the dark's picture: over the whole place and a margin, a quarter of a game pixel to its pixel)
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	for it in L.data["items"]:
		var p := Vector2(it["x"], it["y"])
		lo = lo.min(p)
		hi = hi.max(p)
	lo -= Vector2(400, 600)
	hi += Vector2(400, 300)
	var w := int(ceil((hi.x - lo.x) / L.DARK_GRAIN))
	var h := int(ceil((hi.y - lo.y) / L.DARK_GRAIN))
	var alpha := PackedFloat32Array()
	alpha.resize(w * h)
	alpha.fill(1.0)
	if L.f2_sky and L.is_floor2():
		L._veil_to_cover(alpha, lo, w, h)
	# (F2_KEEP: the dark as it would be over the main building whole: all of it, but for the lights inside it)
	var whole := PackedFloat32Array()
	if not L._keep_nodes.is_empty():
		whole.resize(w * h)
		whole.fill(1.0)
		for hole in holes:
			if not L._keep_light(hole[0]):
				L._cut_hole(whole, hole, lo, w, h)
	for hole in holes:
		var c: Vector2 = (hole[0] - lo) / L.DARK_GRAIN
		var rx: float = hole[1] / L.DARK_GRAIN
		var ry: float = hole[1] * 0.62 / L.DARK_GRAIN
		var strength: float = clampf(hole[2], 0.0, 1.0)
		for y in range(maxi(0, floori(c.y - ry)), mini(h, ceili(c.y + ry) + 1)):
			for x in range(maxi(0, floori(c.x - rx)), mini(w, ceili(c.x + rx) + 1)):
				var dx := (x - c.x) / rx
				var dy := (y - c.y) / ry
				var k := sqrt(dx * dx + dy * dy)
				if k >= 1.0:
					continue
				alpha[y * w + x] *= 1.0 - strength * (1.0 - smoothstep(0.3, 1.0, k))
	var bytes := PackedByteArray()
	bytes.resize(w * h * 4)
	var r8 := int(col.r * 255.0)
	var g8 := int(col.g * 255.0)
	var b8 := int(col.b * 255.0)
	for i in w * h:
		bytes[i * 4] = r8
		bytes[i * 4 + 1] = g8
		bytes[i * 4 + 2] = b8
		bytes[i * 4 + 3] = int(clampf(alpha[i], 0.0, 1.0) * 255.0)
	return {"a": a, "col": col, "holes": holes, "glows": glows, "fires": fires, "lo": lo, "w": w, "h": h, "alpha": alpha, "whole": whole, "bytes": bytes}


## THE OLD `_lighting2`'s picture (format 2), word for word.
func old_dark2(L) -> Dictionary:
	var dk: Dictionary = L.data.get("dark", {"a": 0.0, "rgb": [0, 0, 0]})
	var a: float = dk["a"]
	if a <= 0.0:
		return {}
	var rgb: Array = dk["rgb"]
	var col := Color(rgb[0] / 255.0, rgb[1] / 255.0, rgb[2] / 255.0)
	# (the dark's picture: over the whole place and a margin, a quarter of a game pixel to its pixel)
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	for it in L.data["items"]:
		var q := Vector2(it["x"], it["y"])
		lo = lo.min(q)
		hi = hi.max(q)
	if lo.x == INF:
		lo = Vector2.ZERO
		hi = Vector2.ZERO
	lo -= Vector2(400, 600)
	hi += Vector2(400, 300)
	var w := int(ceil((hi.x - lo.x) / L.DARK_GRAIN))
	var h := int(ceil((hi.y - lo.y) / L.DARK_GRAIN))
	var alpha := PackedFloat32Array()
	alpha.resize(w * h)
	alpha.fill(1.0)
	for hole in L.data.get("holes", []):
		var c: Vector2 = (Vector2(hole[0], hole[1]) - lo) / L.DARK_GRAIN
		var rx: float = float(hole[2]) / L.DARK_GRAIN
		var ry: float = float(hole[3]) / L.DARK_GRAIN
		var strength: float = clampf(float(hole[4]), 0.0, 1.0)
		if rx <= 0.0 or ry <= 0.0:
			continue
		for y in range(maxi(0, floori(c.y - ry)), mini(h, ceili(c.y + ry) + 1)):
			for x in range(maxi(0, floori(c.x - rx)), mini(w, ceili(c.x + rx) + 1)):
				var dx := (x - c.x) / rx
				var dy := (y - c.y) / ry
				var k := sqrt(dx * dx + dy * dy)
				if k >= 1.0:
					continue
				# (the game's pool: solid to half way out, 0.7 there, none at its edge: render.ts light)
				var pool := 1.0 - 0.6 * k if k < 0.5 else 1.4 * (1.0 - k)
				alpha[y * w + x] *= 1.0 - strength * clampf(pool, 0.0, 1.0)
	var bytes := PackedByteArray()
	bytes.resize(w * h * 4)
	var r8 := int(col.r * 255.0)
	var g8 := int(col.g * 255.0)
	var b8 := int(col.b * 255.0)
	for i in w * h:
		bytes[i * 4] = r8
		bytes[i * 4 + 1] = g8
		bytes[i * 4 + 2] = b8
		bytes[i * 4 + 3] = int(clampf(a * alpha[i], 0.0, 1.0) * 255.0)
	return {"a": a, "col": col, "lo": lo, "w": w, "h": h, "alpha": alpha, "bytes": bytes}


## THE OLD `_night_grade`'s picture, word for word.
func old_grade(L, tint: Color, fires: Array, lo: Vector2, w: int, h: int) -> PackedByteArray:
	var k := PackedFloat32Array()
	k.resize(w * h)
	k.fill(1.0)
	for hole in fires:
		var c: Vector2 = (hole[0] - lo) / L.DARK_GRAIN
		var rx: float = hole[1] / L.DARK_GRAIN
		var ry: float = hole[1] * 0.62 / L.DARK_GRAIN
		var strength: float = clampf(hole[2], 0.0, 1.0)
		for y in range(maxi(0, floori(c.y - ry)), mini(h, ceili(c.y + ry) + 1)):
			for x in range(maxi(0, floori(c.x - rx)), mini(w, ceili(c.x + rx) + 1)):
				var dx := (x - c.x) / rx
				var dy := (y - c.y) / ry
				var d := sqrt(dx * dx + dy * dy)
				if d >= 1.0:
					continue
				k[y * w + x] *= 1.0 - strength * (1.0 - smoothstep(0.3, 1.0, d))
	var bytes := PackedByteArray()
	bytes.resize(w * h * 4)
	for i in w * h:
		var c := Color(1, 1, 1).lerp(tint, clampf(k[i], 0.0, 1.0))
		bytes[i * 4] = int(c.r * 255.0)
		bytes[i * 4 + 1] = int(c.g * 255.0)
		bytes[i * 4 + 2] = int(c.b * 255.0)
		bytes[i * 4 + 3] = 255
	return bytes


func _same_arr(a: Array, b: Array) -> bool:
	return var_to_str(a) == var_to_str(b)


## One place laid as the game lays it (a floor on laying `nm` when given), its look made, old and new held side by side.
func _one(place: String, nm: String, lay_place: String) -> void:
	if nm != "":
		NewFloor.on = true
		M.visit_keep = {"place": lay_place, "seed": 4242, "layout": nm}
	await M.go_to(lay_place, "start" if not lay_place.begins_with("floor") else "down")
	await M._wait(0.3)
	var L = M.look
	var tag := nm if nm != "" else place
	if L == null:
		_line(true, "%s: no recorded look (nothing to compare)" % tag)
		return
	var fmt: int = L._format
	var t0 := Time.get_ticks_usec()
	var O: Dictionary = old_dark1(L) if fmt != 2 else old_dark2(L)
	var t1 := Time.get_ticks_usec()
	var N: Dictionary = L.dark1() if fmt != 2 else L.dark2()
	var t2 := Time.get_ticks_usec()
	if O.is_empty() or N.is_empty():
		_line(O.is_empty() == N.is_empty(), "%s (format %d): not dark (old %s, new %s)" % [tag, fmt, O.is_empty(), N.is_empty()])
		return
	var ob: PackedByteArray = O["bytes"]
	var nb: PackedByteArray = N["bytes"]
	var oi := Image.create_from_data(int(O["w"]), int(O["h"]), false, Image.FORMAT_RGBA8, ob)
	var ni := Image.create_from_data(int(N["w"]), int(N["h"]), false, Image.FORMAT_RGBA8, nb)
	var same_pic: bool = ob == nb and oi.get_size() == ni.get_size() and oi.get_format() == ni.get_format() and oi.get_data() == ni.get_data()
	var same_in: bool = O["lo"] == N["lo"] and O["w"] == N["w"] and O["h"] == N["h"] and O["a"] == N["a"] and O["col"] == N["col"] and O["alpha"] == N["alpha"]
	var what := "the dark's picture %dx%d (%d bytes) the same %s; lo, size, alpha, colour the same %s" % [int(N["w"]), int(N["h"]), nb.size(), same_pic, same_in]
	if fmt != 2:
		var keep_ok: bool = O["whole"] == N["whole"]
		var fires_ok: bool = _same_arr(O["fires"], N["fires"]) and _same_arr(O["glows"], N["glows"]) and _same_arr(O["holes"], N["holes"])
		same_in = same_in and keep_ok and fires_ok
		what += "; _keep_veil's whole the same %s (keep %s); fires, glows, holes the same %s" % [keep_ok, not L._keep_nodes.is_empty(), fires_ok]
		var grade = Night.grade(L.place)
		if grade != null:
			var g0 := Time.get_ticks_usec()
			var og: PackedByteArray = old_grade(L, grade, O["fires"], O["lo"], int(O["w"]), int(O["h"]))
			var g1 := Time.get_ticks_usec()
			var ng: PackedByteArray = L.grade_bytes(grade, N["fires"], N["lo"], int(N["w"]), int(N["h"]))
			var g2 := Time.get_ticks_usec()
			same_pic = same_pic and og == ng
			what += "; the night's grade the same %s (old %.0f ms, new %.0f ms)" % [og == ng, (g1 - g0) / 1000.0, (g2 - g1) / 1000.0]
	_line(same_pic and same_in, "%s (format %d): %s; old %.0f ms, new %.0f ms" % [tag, fmt, what, (t1 - t0) / 1000.0, (t2 - t1) / 1000.0])


func run(main, hero, _dir: String) -> void:
	M = main
	hero.unhurt = true
	M.loot.taught = true
	hero.walked = 500.0
	M.way_depth = 20
	# (every layout the game can lay, floor by floor, as check_seal_reach.gd lists them)
	var todo: Array = []
	for f in range(1, 21):
		var base: String = M._files_today("floor%d" % f)
		if not Packed.has("res://assets/%s/layout.json" % base):
			continue
		for nm in NewFloor.layings(base):
			todo.append(["floor%d" % f, nm])
	# (`--darkonly=<laying>,...`: only those, and no towns)
	var only: Array = Array(M._arg("darkonly").split(",", false))
	for t in todo:
		if only.is_empty() or only.has(str(t[1])):
			await _one(str(t[0]), str(t[1]), str(t[0]))
	if not only.is_empty():
		print("DARKFAST: %d checks, %d wrong" % [n, wrong])
		return
	NewFloor.on = false
	M.visit_keep = {}
	for town in ["town", "camp", "rim"]:
		if town == "camp":
			M.way_depth = 12
		if town == "rim":
			M.endless = 1
			M.endless_floor = M.endless_floor_for(1, 20)
		await _one(town, "", town)
	print("DARKFAST: %d checks, %d wrong" % [n, wrong])
