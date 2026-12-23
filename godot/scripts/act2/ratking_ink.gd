## THE GIANT RAT KING'S PICTURES (floor 12, RATKING_GIANT: act2/ratking.gd), as tools/bake_ratking_fight.ts packs them: one byte a dot,
## each dot a place in a list of 256 colours (a quarter of the memory). Asked as any monster's figure is (baked_figure.gd): its lists and
## their paces, a frame by the way he faces. EIGHT TRUE SIDES, none mirrored. HE TURNS THROUGH THEM: from one to the next, TURN seconds
## each, never from front to back in one picture (`turn`).
## Read beside the game as he comes near (`fetch`), let go of when none is near (monsters.gd NEAR_FETCH, NEAR_DROP).
extends "res://scripts/baked_figure.gd"

const FIGHT := "res://assets/ratking/"
const TURN := 0.055
const SHEETS := ["side0", "side1", "side2", "side3", "side4", "side5", "side6", "side7", "shared"]

static var _data := {}
static var _paint: ShaderMaterial

## (his ball's pictures, by how far round he is; his burst's and the small one's, the same from every side)
var _d := {}
var _reading := {}
## (the side he is seen from now, eighths round; how long since he last turned one)
var seen := -1
var _turned := 0.0
var _wanted := -1
var _meant := 0.0


func _init() -> void:
	super("res://assets/ratking", "none", {})
	name = "ratking"
	if _data.is_empty():
		_data = JSON.parse_string(FileAccess.get_file_as_string(FIGHT + "fight.json"))
	_d = _data
	sides = 8
	near = true
	for i in SHEETS.size():
		sheets.append(null)


## The way he is painted: each dot looked up in his colours; what tints him (a blow's flash, a word's) on top.
static func paint() -> ShaderMaterial:
	if _paint == null:
		var sh := Shader.new()
		sh.code = "shader_type canvas_item;\nuniform sampler2D inks : filter_nearest;\nvarying vec4 tint;\nvoid vertex() { tint = COLOR; }\nvoid fragment() {\n\tint i = int(textureLod(TEXTURE, UV, 0.0).r * 255.0 + 0.5);\n\tif (i == 0) discard;\n\tCOLOR = vec4(texelFetch(inks, ivec2(i, 0), 0).rgb, 1.0) * tint;\n}\n"
		_paint = ShaderMaterial.new()
		_paint.shader = sh
		var img := Image.create_empty(256, 1, false, Image.FORMAT_RGBA8)
		for i in _data["inks"].size():
			img.set_pixel(i + 1, 0, Color("#" + str(_data["inks"][i])))
		_paint.set_shader_parameter("inks", ImageTexture.create_from_image(img))
	return _paint


## A picture of his in its own colours, for whoever copies it dot by dot.
static func colours_of(tex: AtlasTexture) -> Image:
	var from := tex.atlas.get_image().get_region(Rect2i(tex.region))
	var inks: Array = _data["inks"].map(func(c): return Color("#" + str(c)))
	var out := Image.create_empty(from.get_width(), from.get_height(), false, Image.FORMAT_RGBA8)
	var d := from.get_data()
	for i in d.size():
		if d[i] > 0:
			out.set_pixel(i % from.get_width(), i / from.get_width(), inks[d[i] - 1])
	return out


func has(list: String) -> bool:
	return _d["lists"].has(list)


func count(_side: int, list: String) -> int:
	return (_d["lists"][list]["frames"] as Array).size() if has(list) else 0


func fps(list: String) -> float:
	return float(_d["lists"][list]["fps"])


## The eighth round he faces on the floor, (fx, fy): 0 down and to the right on the screen, and so round, up first.
static func eighth(fx: float, fy: float) -> int:
	return posmod(roundi(atan2(-fy, fx) / (PI / 4.0)), 8)


## Turned toward the way he faces, an eighth at a time; how many eighths he has still to go.
func turn(face: Vector2, dt: float) -> int:
	var want := eighth(face.x, face.y)
	if seen < 0:
		seen = want
	var d := posmod(want - seen + 4, 8) - 4
	_turned += dt
	# (an eighth to one side is turned only once he has meant it a while: he does not flick to and fro on the line between two)
	_meant = _meant + dt if want == _wanted else 0.0
	_wanted = want
	if d != 0 and _turned >= TURN and (absi(d) > 1 or _meant >= 0.16):
		_turned = 0.0
		seen = posmod(seen + signi(d), 8)
	return absi(d)


func side_of(fx: float, fy: float, _eight := false) -> Array:
	return [seen if seen >= 0 else eighth(fx, fy), false]


func frame(fx: float, fy: float, list: String, i: int, _eight := false) -> Dictionary:
	var side: int = side_of(fx, fy)[0]
	var n := count(0, list)
	var k := clampi(i, 0, n - 1)
	var t := float(k) / fps(list) + 1e-4
	if list == "roll" and t >= float(_d["rolled"]) and t < float(_d["opens"]) - 0.01:
		var spins := int(_d["spins"])
		return pic(side, "spin:%d" % posmod(roundi(float(_d["spin"][k]) / (360.0 / spins)), spins))
	if list == "unknot" and t >= float(_d["burst"][0]) - 0.01:
		return pic(8, "burst:%d" % _last(_d["burst"], t + 0.015))
	if list == "die" and t >= float(_d["alone"][0]) - 0.01:
		return pic(8, "alone:%d" % _last(_d["alone"], t + 0.015))
	if list == "enter" or list == "spill":
		side = 1
	return pic(side, "%s:%d" % [list, int(_d["lists"][list]["frames"][k])])


static func _last(at: Array, t: float) -> int:
	var k := 0
	for j in at.size():
		if float(at[j]) <= t:
			k = j
	return k


## A picture by its name, on sheet `s`.
func pic(s: int, key: String) -> Dictionary:
	var id := "%d %s" % [s, key]
	if _cache.has(id):
		return _cache[id]
	var r: Array = _d["shared"][key] if s == 8 else _d["sides"][s][key]
	var tex := AtlasTexture.new()
	tex.atlas = _sheet(s)
	tex.region = Rect2(r[0], r[1], r[2], r[3])
	# (its dots are places in his colours, not colours: for whoever lays a colour over it, or copies it: fx_figures.gd, fx_words7.gd)
	tex.set_meta("inked", true)
	# (where his big ones sit in it: ratking_riders.gd)
	if s < 8 and _d["on"][s].has(key):
		tex.set_meta("on", [s, _d["on"][s][key]])
	var out := {"tex": tex, "offset": -Vector2(r[4], r[5]), "flip": false, "scale": 1.0, "sheet": s, "lights": []}
	_cache[id] = out
	return out


# --- held only near him ---

static func _read(name_: String) -> Image:
	# (for a check: the reading made slow, so many seconds a sheet)
	if OS.has_environment("WS_RK_SLOW"):
		OS.delay_msec(int(1000.0 * float(OS.get_environment("WS_RK_SLOW"))))
	var b := FileAccess.get_file_as_bytes(FIGHT + name_ + ".bin")
	var w := b.decode_u32(0)
	var h := b.decode_u32(4)
	return Image.create_from_data(w, h, false, Image.FORMAT_L8, b.slice(8).decompress_dynamic(w * h, FileAccess.COMPRESSION_BROTLI))


## ONE SHEET AT A TIME: the engine reads in the background in one line, and whoever asks after nine of his (a piece of the floor, wanted
## now) would wait for all nine. The next is asked for as the last is in hand (`collect`).
func fetch() -> void:
	if fetched:
		return
	fetched = true
	_ask()


func _ask() -> void:
	if not fetched or not _reading.is_empty():
		return
	for i in SHEETS.size():
		if sheets[i] == null:
			var e := {"img": null}
			var n: String = SHEETS[i]
			e["task"] = WorkerThreadPool.add_task(func(): e["img"] = _read(n))
			_reading[i] = e
			return


func _take(i: int) -> void:
	var e: Dictionary = _reading[i]
	WorkerThreadPool.wait_for_task_completion(e["task"])
	_reading.erase(i)
	sheets[i] = ImageTexture.create_from_image(e["img"])


func _sheet(i: int) -> Texture2D:
	if sheets[i] == null:
		if _reading.has(i):
			_take(i)
		else:
			sheets[i] = ImageTexture.create_from_image(_read(SHEETS[i]))
	return sheets[i]


## (one sheet a frame taken into hand, so that no frame carries them all)
func collect() -> void:
	for i in _reading.keys():
		if WorkerThreadPool.is_task_completed(_reading[i]["task"]):
			_take(i)
			break
	_ask()


func whole() -> bool:
	if not fetched:
		return false
	collect()
	return _reading.is_empty() and not sheets.has(null)


## All of them, now, whatever it takes (his entrance, that has waited long enough: boss_cines/ratking.gd in_hand).
func finish() -> void:
	fetch()
	for i in SHEETS.size():
		_sheet(i)


func let_go() -> void:
	for i in _reading.keys():
		WorkerThreadPool.wait_for_task_completion(_reading[i]["task"])
	_reading.clear()
	for i in sheets.size():
		sheets[i] = null
	_cache.clear()
	fetched = false


func want(_list: String, _side := -1) -> void:
	pass


func ready(_list: String, _side := -1) -> bool:
	return whole()


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		for i in _reading.keys():
			WorkerThreadPool.wait_for_task_completion(_reading[i]["task"])
		_reading.clear()


## What his pictures take of memory now, bytes: a byte a dot.
func bytes() -> int:
	var n := 0
	for t in sheets:
		if t != null:
			n += t.get_width() * t.get_height()
	return n
