## THE CLERIC'S STAND-IN LOOK (six_look.gd): the flail on its chain and the smoke it leaves, her pane of light, the circle over her head, the wave of
## her element; the coals, brighter the longer she fights.
extends "res://scripts/heroes/six_look.gd"

## PAINTED (cleric_anew_fx): what blows leave in her ward (the pane itself is in her own pictures), the light and the pieces it goes in, the light her shield flings
## as she shoves it, the crater of Judgement and the wall of fire that rolls out of it, the small fires it leaves; each in the colour of her word, the pane cyan.
var D := {}
var _sheets := {}
var _inks := {}
## (the pane's pieces in one file, whatever her word; her fire, her frost and her storm each in a file of its own, held only once it is shown: cleric_anew_fx, _fire, _frost, _storm)
var _files := {}
var _rows: Array = []
var _embers: Array = []
## the fire along her chain after Judgement (fire_line.gd), and its colours: her coals', src/art/heroes6/cleric_anew.ts COALS
const FireLine := preload("res://scripts/heroes/fire_line.gd")
const COALS := {"light": ["#0a2c50", "#0c5478", "#128aa8", "#22c4da", "#6cf0f0", "#c8fff8", "#ffffff"], "ember": ["#3c0c18", "#7c1c14", "#bc3a10", "#f06a14", "#ffa030", "#ffd868", "#fff8d0"]}
var _line: Node2D
## (the ward let go, and the shield's shove: {t, at, side}, where she stood)
var _splinters := {}
var _shove := {}
## Her flail over the light it leaves (it is what throws the light): the strip of her own picture from fist to ball, drawn once more above it.
var _over: Node2D


class _Flail extends Node2D:
	var look

	func _draw() -> void:
		if is_instance_valid(look) and look.kit != null and is_instance_valid(look.kit.h):
			look.flail_again(self)


var _crater := {}
## what burns this frame: [picture, where on the screen, how big]: fire is light, and the dark of a floor must not lie over it
var _bright: Array = []


func _ready() -> void:
	super()
	# (after her: the iron is where this picture has it, not where the last one had)
	process_priority = 50
	_line = FireLine.new()
	add_child(_line)
	_wisps = _Trail.new()
	_wisps.z_index = 40
	add_child(_wisps)
	_over = _Flail.new()
	_over.look = self
	_over.z_index = 41
	add_child(_over)
	for q in ["", "fire", "frost", "storm"]:
		var p := "res://assets/heroes/cleric_anew_fx%s.json" % ("_" + q if q != "" else "")
		if preload("res://scripts/ink.gd").words_here(p):
			_files[q] = JSON.parse_string(preload("res://scripts/ink.gd").words(p))
	D = _files.get("", {})


## WHAT HER IRON LEAVES IN THE AIR: a few thin wisps of its light, each of its own length, torn, the longest right behind the ball, gone in three pictures;
## drawn dot by dot, as she is (a broad sheet of light with a square end stood here before).
const Art := preload("res://scripts/heroes/six_art.gd")
## [how far outside the ball's way, how broad at the ball, how long (a part of the whole)]
const WISPS := [[0.0, 3.4, 1.0], [8.0, 2.2, 0.62], [-8.0, 2.4, 0.78], [14.0, 1.4, 0.36], [-15.0, 1.4, 0.5]]
## (white, light, middle, deep: her word's own)
const TRAIL := {"light": ["#f0ffff", "#8cf6f4", "#22c4dc", "#167a9c"], "ember": ["#fff6d0", "#ffc24c", "#f0781c", "#a83418"],
	"frost": ["#ffffff", "#c4e8ff", "#6cb0f0", "#3c68b8"], "storm": ["#ffffff", "#fff6a0", "#f4d430", "#a8801c"]}
var _torn_now := false
var _wisps: Node2D


class _Trail extends Node2D:
	## {a dot of the screen, two wide: which of the four colours}
	var dots := {}
	var cols := [Color.WHITE, Color.WHITE, Color.WHITE, Color.WHITE]

	func _draw() -> void:
		for q in dots:
			draw_rect(Rect2(Vector2(q) * 2.0, Vector2(2, 2)), cols[dots[q]])


static func _rag(x: int, y: int) -> float:
	var n := (x * 374761393 + y * 668265263) & 0xffffffff
	n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
	return float((n ^ (n >> 16)) & 0xffff) / 65535.0


## (the lists the ball goes round over her head in, standing and on her way)
const ROUND := ["big_1", "big_2", "big_3", "big_walk", "big_walk_2", "big_walk_3"]
func _torn() -> void:
	_torn_now = false
	_wisps.dots.clear()
	_wisps.queue_redraw()
	var n_: String = kit._shown[0]
	var L: Dictionary = kit.art_shown().lists.get(n_, {})
	# (the second blow is the shield's: the ball only goes round behind her)
	var tap: bool = n_ in ["tap1", "tap3"]
	if L.is_empty() or L.get("tip") == null or not (tap or n_ == "big_go" or n_ in ROUND) or not kit.h.alive:
		return
	var i: int = kit._shown[1]
	var hit := roundi(float(L["hit"]) * float(L["fps"])) if L.get("hit") != null else 0
	var from := i - 3
	if tap:
		from = maxi(from, hit - 2)
	elif n_ == "big_go":
		from = maxi(from, 0)
	if (tap or n_ == "big_go") and i > hit + 3:
		return
	var foot := at(kit.h.world, kit.h._lift)
	var mid := foot - Vector2(0.0, 40.0)
	# (round over her head: the middle of that circle, not she, is what it goes round)
	var flat := 1.7
	if n_ in ROUND:
		mid = foot + _middle_of(n_, L)
		flat = 2.0
	# (where the iron was: [round her, how far off]; one that is much nearer her than both beside it, the chain slack for a picture, is led past)
	var round_ := PackedFloat32Array()
	var off := PackedFloat32Array()
	for j in range(from, i + 1):
		var p: Vector2 = kit.art_shown().tip(n_, kit.h._side, posmod(j, int(L["n"])))
		if p == Vector2.INF:
			continue
		var v := (foot + p * 2.0 - mid) * Vector2(1.0, flat)
		round_.append(v.angle() if round_.is_empty() else round_[-1] + wrapf(v.angle() - round_[-1], -PI, PI))
		off.append(v.length())
	for j in range(1, off.size() - 1):
		off[j] = maxf(off[j], minf(off[j - 1], off[j + 1]) * 0.9)
	# (the way, from the ball back, in steps of two dots)
	var way := PackedVector2Array()
	for j in range(off.size() - 1, 0, -1):
		var near := maxi(2, int(absf(round_[j] - round_[j - 1]) * maxf(off[j], off[j - 1]) / 1.6))
		for q in near:
			var u := 1.0 - q / float(near)
			way.append(mid + Vector2.from_angle(lerpf(round_[j - 1], round_[j], u)) * lerpf(off[j - 1], off[j], u) / Vector2(1.0, flat))
	# (it dies from its far end once the blow is struck)
	var whole := way.size() * (1.0 if not tap and n_ != "big_go" else clampf(1.0 - maxf(0.0, i - hit) / 4.0, 0.0, 1.0))
	if whole < 24.0:
		return
	# (a short way: the wisps close together, or they stand side by side like a comb's teeth)
	var apart := clampf(whole / 110.0, 0.3, 1.0)
	for w in WISPS.size():
		var long: float = whole * float(WISPS[w][2])
		for k in int(long):
			var u := k / long
			# (torn: whole behind the ball, holes in it toward its end)
			if u > 0.2 and _rag((k + w * 5) / 13 + i * 3, w * 5) < (u - 0.2) * 0.7:
				continue
			var on: Vector2 = way[maxi(0, k - 2)] - way[mini(way.size() - 1, k + 2)]
			var n := on.normalized().orthogonal() if on.length() > 0.5 else Vector2.UP
			if n.dot(way[k] - mid) < 0.0:
				n = -n
			var broad: float = float(WISPS[w][1]) * (1.0 - u) * minf(1.0, 0.3 + k / 18.0) * (0.55 + 0.45 * _rag(k / 9 + i, w * 7 + 1))
			var tone := (0 if u < 0.22 and w == 0 else 1 if u < 0.42 else 2 if u < 0.72 else 3)
			var o := -broad
			while o <= broad:
				var dot := Vector2i(((way[k] + n * (float(WISPS[w][0]) * apart * (1.0 - 0.35 * u) + o)) / 2.0).round())
				_wisps.dots[dot] = mini(tone, int(_wisps.dots.get(dot, 9)))
				o += 1.6
			if broad < 0.8 and k % 2 == 0:
				var dot := Vector2i((way[k] / 2.0).round())
				_wisps.dots[dot] = mini(tone, int(_wisps.dots.get(dot, 9)))
	_wisps.cols = (TRAIL.get(kit.fire_of(), TRAIL["light"]) as Array).map(func(q): return Color(q))
	_torn_now = true


var _mids := {}
func _middle_of(n_: String, L: Dictionary) -> Vector2:
	var key := "%s %d" % [n_, kit.h._side]
	if not _mids.has(key):
		var box := Rect2(kit.art_shown().tip(n_, kit.h._side, int(L["n"]) - 1) * 2.0, Vector2.ZERO)
		for j in range(int(L["n"]) - 12, int(L["n"])):
			box = box.expand(kit.art_shown().tip(n_, kit.h._side, j) * 2.0)
		_mids[key] = box.get_center()
	return _mids[key]


## (the picture she is shown in now: hero.gd asked her pictures for it last)
func flail_again(c: Node2D) -> void:
	if not _torn_now or kit.h.art == null or not kit.h.visible:
		return
	var n_: String = kit._shown[0]
	var to: Vector2 = kit.tip()
	var from: Vector2 = kit.root()
	if to == Vector2.INF or from == Vector2.INF or to.distance_to(from) < 8.0:
		return
	var f: Dictionary = kit.art_shown().frame(kit.h._side, Art.number(n_), kit._shown[1])
	var tex: AtlasTexture = f["tex"]
	var big: float = f["scale"]
	var foot := at(kit.h.world, kit.h._lift)
	var u := (to - from).normalized()
	var v := u.orthogonal()
	# (narrow along haft and chain, broad round the ball)
	var strip := PackedVector2Array([from - v * 7.0, to - u * 24.0 - v * 7.0, to - u * 16.0 - v * 22.0, to + u * 12.0 - v * 22.0, to + u * 23.0, to + u * 12.0 + v * 22.0, to - u * 16.0 + v * 22.0, to - u * 24.0 + v * 7.0, from + v * 7.0])
	var box := Rect2((f["offset"] as Vector2) * big, tex.region.size * big)
	var whole := PackedVector2Array([box.position, Vector2(box.end.x, box.position.y), box.end, Vector2(box.position.x, box.end.y)])
	var size := Vector2(tex.atlas.get_width(), tex.atlas.get_height())
	Ink.among(c, tex, &"flail")
	for piece_ in Geometry2D.intersect_polygons(strip, whole):
		if piece_.size() < 3 or Geometry2D.triangulate_polygon(piece_).is_empty():
			continue
		var uv := PackedVector2Array()
		var on := PackedVector2Array()
		for p in piece_:
			uv.append((tex.region.position + (p - box.position) / big) / size)
			on.append(foot + p)
		c.draw_colored_polygon(on, Color.WHITE, uv, tex.atlas)


## (drawn new, first/cleric.gd: her trail, the cracks and the shards are her own pictures')
func drawn_new() -> bool:
	return kit.h.first != null


func mine() -> bool:
	return kit.own() and not D.is_empty()


## Whose file list `n_` is taken from now.
func src(n_: String) -> String:
	var el: String = kit.fire_of()
	el = "fire" if el in ["light", "ember"] else el
	if _files.has(el) and _files[el]["lists"].has(n_):
		return el
	# (a fire still burning as she takes up another word)
	return "" if _files[""]["lists"].has(n_) else "fire"


## That file's sheet, one byte a dot as it is baked, told of the colours of her element (ink.gd): a quarter of the memory of the sheet in colours.
func sheet(from_file := "") -> Texture2D:
	var el: String = kit.fire_of()
	if not _sheets.has(from_file):
		var img: Image = (load("res://assets/heroes/" + str(_files[from_file]["sheet"])) as Texture2D).get_image()
		if img.is_compressed():
			img.decompress()
		img.convert(Image.FORMAT_L8)
		_sheets[from_file] = ImageTexture.create_from_image(img)
	var key := from_file + " " + el
	if not _inks.has(key):
		var c := PackedByteArray()
		c.resize(1024)
		var L: Array = (_files[from_file]["inks"] as Dictionary).get(el, (_files[from_file]["inks"] as Dictionary).values()[0])
		for i in L.size():
			var q := Color.html(str(L[i]))
			c[i * 4] = q.r8
			c[i * 4 + 1] = q.g8
			c[i * 4 + 2] = q.b8
			c[i * 4 + 3] = q.a8
		_inks[key] = Ink.Loader.list_of("cleric_fx " + key, c)
	Ink.any = true
	_sheets[from_file].set_meta(&"ink_list", _inks[key])
	return _sheets[from_file]


## The picture of list `n_` at `t` seconds: [x, y, w, h, ax, ay, whose file]; [] past its end.
func fx_pic(n_: String, t: float, side := 0) -> Array:
	var L: Dictionary = _files[src(n_)]["lists"][n_]
	var i := 0
	if L.has("times"):
		i = -1
		for q in L["times"]:
			if t >= float(q):
				i += 1
		if t > float(L["times"][-1]) + 0.1:
			return []
		i = maxi(0, i)
	else:
		i = int(t * float(L["fps"]))
		if i >= int(L["n"]):
			if not L.has("loop"):
				return []
			i = i % int(L["n"])
	return nth(n_, side, mini(i, int(L["n"]) - 1))


func nth(n_: String, side: int, i: int) -> Array:
	var L: Dictionary = _files[src(n_)]["lists"][n_]
	return (L["frames"][mini(side, int(L["sides"]) - 1)][i] as Array) + [src(n_)]


func put(c: CanvasItem, f: Array, o: Vector2, big := 1.0, tint := Color.WHITE) -> void:
	if not f.is_empty():
		Ink.among(c, sheet(f[6]), &"nun")
		c.draw_texture_rect_region(sheet(f[6]), Rect2(o - Vector2(f[4], f[5]) * big, Vector2(f[2], f[3]) * big), Rect2(f[0], f[1], f[2], f[3]), tint)


func put_stand(key: String, f: Array, p: Vector2, big := 1.0) -> void:
	if f.is_empty():
		return
	var t := AtlasTexture.new()
	t.atlas = sheet(f[6])
	t.region = Rect2(f[0], f[1], f[2], f[3])
	stand(key, {"tex": t, "offset": -Vector2(f[4], f[5]), "scale": 1.0}, p, 0.0, Color.WHITE, big)


func stands_now(dt: float) -> void:
	if D.is_empty():
		return
	var h = kit.h
	_over.queue_redraw()
	_bright.clear()
	if not _splinters.is_empty():
		_splinters["t"] = float(_splinters["t"]) + dt
	if not _shove.is_empty():
		_shove["t"] = float(_shove["t"]) + dt
		# (it leaves the shield she is seen holding: she may be turned to him in the middle of the blow)
		_shove["side"] = kit.h._side
	if not _crater.is_empty():
		_crater["t"] = float(_crater["t"]) + dt
		put_stand("crater", fx_pic("crater", _crater["t"]), _crater["at"], float(_crater["big"]))
		if float(_crater["t"]) < 0.16:
			_bright.append([fx_pic("crater", _crater["t"]), at(_crater["at"]), float(_crater["big"])])
		if float(_crater["t"]) > 0.7:
			_crater = {}
	var alive := {}
	for i in kit.waves.size():
		var w: Dictionary = kit.waves[i]
		w["seen"] = float(w.get("seen", 0.0)) + dt
		var p := Vector2(w["x"], w["y"])
		var side := side_of(w["dir"])
		var t: float = w["seen"]
		# (frost: a row of ice breaks up out of the floor every 0.87 tiles of its way and stays; storm: three legs of lightning walk side by side)
		if kit.fire_of() == "frost" and _files.has("frost"):
			w["row"] = float(w.get("row", 0.87)) + float(kit.N["wave"][2]) * dt
			if float(w["row"]) >= 0.87:
				w["row"] = float(w["row"]) - 0.87
				w["odd"] = 1 - int(w.get("odd", 0))
				_rows.append({"at": p, "t": 0.0, "side": side, "n": "row%d" % w["odd"], "id": randi()})
			continue
		if kit.fire_of() == "storm" and _files.has("storm"):
			for leg in 3:
				var tt := t + leg * 0.033
				var in_: float = fmod(tt, 0.1)
				var way: Vector2 = w["dir"]
				var o := p - way * float(kit.N["wave"][2]) * in_ + way.orthogonal() * (leg - 1) * 1.4
				put_stand("leg%d_%d" % [i, leg], nth("leg", 0, ((int(tt / 0.1) + leg) % 4) * 3 + (0 if in_ < 0.05 else (1 if in_ < 0.08 else 2))), o)
			continue
		var f := fx_pic("wall_in", t, side)
		if f.is_empty():
			f = fx_pic("wall", t, side)
		if float(w["left"]) < 0.5:
			f = fx_pic("wall_out", (0.5 - float(w["left"])) / float(kit.N["wave"][2]), side)
		put_stand("wall%d" % i, f, p)
		_bright.append([f, at(p), 1.0])
		if int(t / 0.09) != int((t - dt) / 0.09):
			_embers.append({"at": p + Vector2(randf_range(-0.5, 0.5), randf_range(-0.5, 0.5)), "t": 0.0, "off": randf()})
	for q in _rows:
		q["t"] = float(q["t"]) + dt
		put_stand("row%d" % q["id"], fx_pic(q["n"], q["t"], q["side"]), q["at"])
	_rows = _rows.filter(func(q): return float(q["t"]) < 1.5)
	for q in _embers:
		q["t"] = float(q["t"]) + dt
	_line.tick(dt)
	_embers = _embers.filter(func(q): return float(q["t"]) < 1.3)

const EL := {"fire": [Color("#fff0c0"), Color("#ff9a3c"), Color("#c83c1c")], "frost": [Color("#ffffff"), Color("#a8dcff"), Color("#4888d8")],
	"lightning": [Color("#ffffff"), Color("#fff060"), Color("#c8a028")], "poison": [Color("#f0ffc0"), Color("#b4cc24"), Color("#5c7a18")]}
var swings: Array = []
var _hit := 0.0
var _crack := 0.0


func hue() -> Array:
	return EL.get(str(kit.h.loadout.r(0)["element"]), [CYAN[0], CYAN[1], CYAN[2]])


func told(e: Dictionary, fx) -> void:
	if own_l != null and own_l.told(e):
		return
	if mine():
		match str(e["t"]):
			"clWard":
				match str(e["what"]):
					"up":
						_crack = 0.0
					"hit":
						_hit = 1.0
						_crack = e["k"]
					"go", "broken" when not drawn_new():
						_splinters = {"t": 0.0, "at": kit.h.world, "side": kit.h._side}
			"clSwing":
				if int(e["n"]) == 1 and not drawn_new():
					_shove = {"t": 0.0, "at": Vector2(e["x"], e["y"]), "side": kit.h._side}
			"clDown":
				# (from where her iron came down the fire runs along the floor to where the ground breaks)
				var from: Vector2 = kit.h.world + (kit.h.face as Vector2) * 1.9
				var to := Vector2(e["x"], e["y"])
				if _line != null and kit.fire_of() in ["ember", "light"]:
					_line.light(at(from), at(to), COALS[kit.fire_of()], randi() % 997)
				# (the floor's own stone breaks there, as under every hero's great blow)
				if fx != null and fx.Kit.ON:
					fx.kit.pile("stone").broken(to, float(e["r"]) * 0.9, true)
				_crater = {"at": Vector2(e["x"], e["y"]), "t": 0.0, "big": maxf(1.0, float(e["r"]) / 1.8)}
		return
	match str(e["t"]):
		"clSwing":
			swings.append({"o": Vector2(e["x"], e["y"]), "u": Vector2(e["dx"], e["dy"]), "n": e["n"], "r": e["r"], "t": 0.0})
		"clWard":
			match str(e["what"]):
				"up":
					_crack = 0.0
				"hit":
					_hit = 1.0
					_crack = e["k"]
				"go", "broken":
					var o := Vector2(e["x"], e["y"])
					for i in 9:
						var u := Vector2(e["dx"], e["dy"]).rotated((i - 4) * 0.24)
						flick(o + u * 0.8, o + u * 3.0, 0.24, 44.0, 8.0)
		"clDown":
			burst(fx, e, 20)


## (what of her own uniques is seen: heroes/cleric_own_look.gd; null while she has worn none)
var own_l = null


func _process(dt: float) -> void:
	super(dt)
	if kit != null and kit.own_u != null:
		if own_l == null:
			own_l = preload("res://scripts/heroes/cleric_own_look.gd").new(self)
		own_l.step(dt)
	_hit = maxf(0.0, _hit - dt * 5.0)
	for s in swings:
		s["t"] = float(s["t"]) + dt
	swings = swings.filter(func(s): return float(s["t"]) < 0.3)


## What the blows have left in the ward, over it; and what she sends out of it.
func _ward_on(c: CanvasItem, far: bool) -> void:
	var h = kit.h
	if kit.warding() and _crack > 0.0 and float(kit.channel["t"]) > 0.2 and _far_side(h._side) == far:
		put(c, nth("ward", h._side, clampi(ceili(_crack * 5.0) - 1, 0, 4)), at(h.world, h._lift), 1.0, Color(1.0 + _hit, 1.0 + _hit, 1.0 + _hit))
	for q in [[_splinters, "splinters"], [_shove, "shove"]]:
		if not (q[0] as Dictionary).is_empty() and _far_side(int(q[0]["side"])) == far:
			put(c, fx_pic(q[1], float(q[0]["t"]), int(q[0]["side"])), at(q[0]["at"], h._lift))


## (her ward stands before her or behind her by the way she faces)
func _far_side(side: int) -> bool:
	return side in [1, 5, 6]


func floor_things() -> void:
	if own_l != null:
		own_l.floor_(self)
	if mine():
		for q in _embers:
			var third := clampi(int(float(q["t"]) / 0.45), 0, 2)
			put(self, nth("ember", 0, third * 4 + int((_t + float(q["off"])) * 15.0) % 4), at(q["at"]))
		if not drawn_new():
			_ward_on(self, true)
	for g in kit.ashes:
		for i in 14:
			var q := Vector2.from_angle(i * 2.4) * 1.8 * sqrt((i + 0.5) / 14.0)
			var tall := (10.0 + 10.0 * absf(sin(_t * 9.0 + i * 1.7))) * clampf(float(g["t"]), 0.0, 1.0)
			piece(self, at((g["at"] as Vector2) + q), [[-6, 0], [6, 0], [2, -tall * 0.6], [0, -tall], [-4, -tall * 0.5]], EL["fire"][1] if i % 2 else EL["fire"][2])


func _flail(c: CanvasItem, from: Vector2, o: Vector2) -> void:
	var H := hue()
	for i in 7:
		var p := from.lerp(o, (i + 0.5) / 7.0)
		c.draw_rect(Rect2(p - Vector2(3, 2) if i % 2 else p - Vector2(2, 3), Vector2(6, 4) if i % 2 else Vector2(4, 6)), IRON[1] if i % 2 else IRON[2])
	piece(c, o, [[-10, 8], [10, 8], [12, -4], [6, -14], [-6, -14], [-12, -4]], IRON[1])
	piece(c, o, [[-6, 5], [6, 5], [7, -3], [-7, -3]], (H[2] as Color).lerp(H[0], k))


func air_things(c: CanvasItem) -> void:
	if own_l != null:
		own_l.air_(c)
	if mine():
		for q in _bright:
			put(c, q[0], q[1], q[2], Color(1.0, 1.0, 1.0, 0.62))
		if not drawn_new():
			_torn()
			_ward_on(c, false)
		return
	var h = kit.h
	var H := hue()
	for s in swings:
		var q: float = clampf(float(s["t"]) / 0.16, 0.0, 1.0)
		var al: float = clampf(1.0 - (float(s["t"]) - 0.12) / 0.18, 0.0, 1.0)
		var z := 20.0 if int(s["n"]) == 1 else 44.0
		var o: Vector2 = s["o"]
		var u: Vector2 = s["u"]
		if int(s["n"]) == 2:
			c.draw_line(at(o, z), at(o + u * float(s["r"]) * q, z), Color(H[1], al), 9.0)
			_flail(c, at(o, z), at(o + u * float(s["r"]) * q, z))
			continue
		var way := 1.0 if int(s["n"]) == 0 else -1.0
		var band := PackedVector2Array()
		for i in 13:
			band.append(at(o + u.rotated(way * lerpf(-1.8, 1.8, q * i / 12.0)) * float(s["r"]), z))
		for i in 13:
			band.append(at(o + u.rotated(way * lerpf(-1.8, 1.8, q * (12 - i) / 12.0)) * (float(s["r"]) - 0.15 - 0.5 * (12 - i) / 12.0), z))
		if q > 0.1:
			c.draw_colored_polygon(band, Color(H[1], al * 0.8))
		_flail(c, at(o, z), at(o + u.rotated(way * lerpf(-1.8, 1.8, q)) * float(s["r"]), z))
	if kit.warding():
		var side := Vector2(-h.face.y, h.face.x)
		var a: Vector2 = at(h.world + h.face * 0.9 - side * 1.1)
		var b: Vector2 = at(h.world + h.face * 0.9 + side * 1.1)
		c.draw_colored_polygon(PackedVector2Array([a, b, b - Vector2(0, 104), a - Vector2(0, 104)]), Color(CYAN[1], 0.26 + 0.4 * _hit))
		c.draw_polyline(PackedVector2Array([a, b, b - Vector2(0, 104), a - Vector2(0, 104), a]), CYAN[0], 3.0)
		for i in roundi(_crack * 7.0):
			var p := a.lerp(b, fmod(0.13 + i * 0.37, 1.0)) - Vector2(0, 14 + (i * 41) % 80)
			c.draw_polyline(PackedVector2Array([p, p + Vector2(9, -8), p + Vector2(5, -17), p + Vector2(14, -25)]), CYAN[0], 2.0)
	if kit.holding():
		var r: float = kit.round_r()
		var a := _t * (7.0 + 3.0 * int(kit.big["step"]))
		var up := at(h.world, 84.0)
		for i in 14:
			var q := a - i * 0.13
			c.draw_circle(at(h.world + Vector2.from_angle(q) * r, 84.0), 8.0 - i * 0.45, Color(H[1], 0.7 - i * 0.05))
		_flail(c, up, at(h.world + Vector2.from_angle(a) * r, 84.0))
	for w in kit.waves:
		var side := Vector2(-w["dir"].y, w["dir"].x)
		for i in 7:
			var p: Vector2 = Vector2(w["x"], w["y"]) + side * (i - 3) * 0.34
			var tall := 26.0 + 14.0 * absf(sin(_t * 17.0 + i * 1.9))
			piece(c, at(p), [[-9, 0], [9, 0], [4, -tall * 0.6], [1, -tall], [-5, -tall * 0.5]], H[1] if i % 2 else H[2])


func worn_on(c: CanvasItem, f: Vector2) -> void:
	var H := hue()
	var o := f + Vector2(-22, -40)
	piece(c, o, [[-8, 8], [8, 8], [9, -3], [4, -11], [-4, -11], [-9, -3]], IRON[1])
	piece(c, o, [[-5, 5], [5, 5], [6, -2], [-6, -2]], IRON[0] if k <= 0.02 else (H[2] as Color).lerp(H[0], k))
