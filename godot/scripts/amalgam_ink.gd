## THE GIANT AMALGAMATION'S PICTURES (floor 4, AMALGAM_GIANT: amalgam.gd), as tools/bake_amalgam_giant.ts packs them: one byte a dot, each dot
## a place in a list of 256 colours (a quarter of the memory), as the giant Rat King's are (act2/ratking_ink.gd). Asked as any monster's figure
## is (baked_figure.gd). EIGHT TRUE SIDES, none mirrored; it turns through them, TURN seconds each.
## Read beside the game as he comes near (`fetch`), let go of when none is near (monsters.gd NEAR_FETCH, NEAR_DROP).
## A SIDE AND A MOVE AT A TIME (tools/split_amalgam.ts): what it stands and walks in for all eight sides, `s<side>_base`; its moves, a sheet each, only for the
## side it is seen from and the REACH to each hand of that (once a move is begun it turns no more). All of them would be 114 MB; so it is at most about 80.
extends "res://scripts/baked_figure.gd"

const FIGHT := "res://assets/amalgam_giant/"
const TURN := 0.07
const MOVES := ["attack", "floorArms", "rain", "devour", "burst", "die"]
const REACH := 2
const SHARED := 8
## (its small ones, its splinters and its marks: a sheet of their own, held with these)
const SMALL := "res://scripts/amalgam_small.gd"
## (its entrance's pictures, from its two sides, on sheets of their own: read as the scene is laid, let go of as its fight begins: boss_cines/amalgam.gd)
const ENTER := {0: "enter0", 6: "enter6"}
const ENTERING := ["rise", "down", "heave"]
var _enter := {}

static var _data := {}
static var _inks: ImageTexture
static var _plain: ShaderMaterial

var seen := -1
var _turned := 0.0
var _wanted := -1
var _meant := 0.0
var _reading := {}
## (its sheets in hand, by name)
var _have := {}
## (the side for which all it needs is in hand: nothing is looked for till it turns)
var _all_for := -9
## (once all it needs has been in hand it is never hidden again while it is near: turned to a new side it stands and walks in what is held of all eight, and a
## move not yet read is read there and then)
var _shown := false


func _init() -> void:
	super("res://assets/amalgam_giant", "none", {})
	name = "amalgam"
	if _data.is_empty():
		_data = JSON.parse_string(FileAccess.get_file_as_string(FIGHT + "fight.json"))
	sides = 8
	near = true


# --- its colours (`pal`, by which name the halls lit anew know that a picture is numbers, and throw its true shadow: solid_place.gd _cast_mat) ---

const LOOK_UP := """shader_type canvas_item;
uniform sampler2D pal : filter_nearest;
varying vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	int i = int(textureLod(TEXTURE, UV, 0.0).r * 255.0 + 0.5);
	if (i == 0) { discard; }
	COLOR = vec4(texelFetch(pal, ivec2(i, 0), 0).rgb, 1.0) * tint;
}
"""
## The same for the body itself: WHERE IT STANDS OVER THE HERO it goes thin round him, in two steps (`him`, on the floor's own dots; `thin` 0 to 1);
## and what falls behind raised ground is cut off by it (hide_clip.gd, its own rule and its own numbers: `n`, `pts`).
const BODY := """shader_type canvas_item;
uniform sampler2D pal : filter_nearest;
uniform vec2 him = vec2(0.0);
uniform float thin = 0.0;
uniform int n = 0;
uniform vec2 pts[48];
varying vec4 tint;
varying vec2 world;
void vertex() { tint = COLOR; world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
bool inside(vec2 p, int b) {
	for (int k = 0; k < 6; k++) {
		vec2 a = pts[b * 6 + k];
		vec2 e = pts[b * 6 + (k + 1) % 6] - a;
		vec2 q = p - a;
		if (e.x * q.y - e.y * q.x < 0.0) { return false; }
	}
	return true;
}
void fragment() {
	int i = int(textureLod(TEXTURE, UV, 0.0).r * 255.0 + 0.5);
	if (i == 0) { discard; }
	for (int b = 0; b < 8; b++) {
		if (b >= n) { break; }
		if (inside(world, b)) { discard; }
	}
	float a = 1.0;
	if (thin > 0.0) {
		vec2 d = (floor(world / 2.0) * 2.0 - him) / vec2(1.0, 1.25);
		float r = length(d);
		a = r < 46.0 ? 0.24 : (r < 60.0 ? 0.5 : (r < 72.0 ? 0.76 : 1.0));
		a = mix(1.0, a, thin);
	}
	COLOR = vec4(texelFetch(pal, ivec2(i, 0), 0).rgb, a) * tint;
}
"""


static func _colours() -> ImageTexture:
	if _inks == null:
		var img := Image.create_empty(256, 1, false, Image.FORMAT_RGBA8)
		for i in _data["inks"].size():
			img.set_pixel(i + 1, 0, Color("#" + str(_data["inks"][i])))
		_inks = ImageTexture.create_from_image(img)
	return _inks


## For whatever goes with it.
static func paint() -> ShaderMaterial:
	if _plain == null:
		_plain = ShaderMaterial.new()
		_plain.shader = Shader.new()
		_plain.shader.code = LOOK_UP
		_plain.set_shader_parameter("pal", _colours())
	return _plain


## For the body: one of its own, since where he stands is told it. `clips`: hide_clip.gd tells it its blocks and leaves it on.
static func body_paint() -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = BODY
	m.set_shader_parameter("pal", _colours())
	m.set_meta("clips", true)
	return m


## A picture of its in its own colours, for whoever copies it dot by dot.
static func colours_of(tex: AtlasTexture) -> Image:
	var from := tex.atlas.get_image().get_region(Rect2i(tex.region))
	var inks: Array = _data["inks"].map(func(c): return Color("#" + str(c)))
	var out := Image.create_empty(from.get_width(), from.get_height(), false, Image.FORMAT_RGBA8)
	var d := from.get_data()
	for i in d.size():
		if d[i] > 0:
			out.set_pixel(i % from.get_width(), i / from.get_width(), inks[d[i] - 1])
	return out


# --- its lists ---

func has(list: String) -> bool:
	return _data["lists"].has(list)


func count(_side: int, list: String) -> int:
	return (_data["lists"][list]["frames"] as Array).size() if has(list) else 0


func fps(list: String) -> float:
	return float(_data["lists"][list]["fps"]) if has(list) else 30.0


## The eighth round it faces on the floor, (fx, fy): 0 down and to the right on the screen, and so round, up first.
static func eighth(fx: float, fy: float) -> int:
	return posmod(roundi(atan2(-fy, fx) / (PI / 4.0)), 8)


## Turned toward the way it faces, an eighth at a time; how many eighths it has still to go.
func turn(face: Vector2, dt: float) -> int:
	var want_ := eighth(face.x, face.y)
	if seen < 0:
		seen = want_
	collect()
	var d := posmod(want_ - seen + 4, 8) - 4
	_turned += dt
	# (an eighth to one side is turned only once it has meant it a while: it does not flick to and fro on the line between two)
	_meant = _meant + dt if want_ == _wanted else 0.0
	_wanted = want_
	if d != 0 and _turned >= TURN and (absi(d) > 1 or _meant >= 0.16):
		_turned = 0.0
		seen = posmod(seen + signi(d), 8)
	return absi(d)


func side_of(fx: float, fy: float, _eight := false) -> Array:
	return [seen if seen >= 0 else eighth(fx, fy), false]


func frame(fx: float, fy: float, list: String, i: int, _eight := false) -> Dictionary:
	var fr: Array = _data["lists"][list]["frames"]
	if ENTERING.has(list):
		return pic(9 if seen != 6 and eighth(fx, fy) != 6 else 10, str(fr[clampi(i, 0, fr.size() - 1)]))
	return pic(side_of(fx, fy)[0], str(fr[clampi(i, 0, fr.size() - 1)]))


## A picture by its name, on sheet `s`. `maw`: where its mouth is in it: tiles ahead, to its left, dots up, how wide open, how hot.
func pic(s: int, key: String) -> Dictionary:
	var id := "%d %s" % [s, key]
	if _cache.has(id):
		return _cache[id]
	var r: Array = _data["shared"][key] if s == SHARED else (_data["enter"][s - 9][key] if s > SHARED else _data["sides"][s][key])
	var tex := AtlasTexture.new()
	tex.atlas = _named("s%d_%s" % [s, "base" if key.begins_with("idle") or key.begins_with("walk") else key.get_slice(":", 0)]) if s < SHARED else _sheet(s)
	tex.region = Rect2(r[0], r[1], r[2], r[3])
	# (its dots are places in its colours, not colours; whose, for whoever copies it or lays a colour over it: fx_figures.gd, fx_words7.gd)
	tex.set_meta("inked", "res://scripts/amalgam_ink.gd")
	var out := {"tex": tex, "offset": -Vector2(r[4], r[5]), "flip": false, "scale": 1.0, "sheet": s, "lights": [], "maw": r.slice(6) if r.size() > 6 else []}
	_cache[id] = out
	return out


# --- held only near it ---

static func _read(name_: String) -> Image:
	var b := FileAccess.get_file_as_bytes(FIGHT + name_ + ".bin")
	var w := b.decode_u32(0)
	var h := b.decode_u32(4)
	return Image.create_from_data(w, h, false, Image.FORMAT_L8, b.slice(8).decompress_dynamic(w * h, FileAccess.COMPRESSION_BROTLI))


func fetch() -> void:
	if not fetched:
		fetched = true
		load(SMALL).ask("few")
		_ask()


## What it needs now, the most needed first: its loose things, itself standing and walking from where it is seen and round from there; its moves from there, then to each hand.
func _needs() -> Array:
	var out: Array = ["shared"]
	var at := maxi(seen, 0)
	for d in [0, 1, -1, 2, -2, 3, -3, 4]:
		out.append("s%d_base" % posmod(at + d, 8))
	for d in [0, 1, -1, 2, -2]:
		if absi(d) <= REACH:
			for mv in MOVES:
				out.append("s%d_%s" % [posmod(at + d, 8), mv])
	return out


## (one sheet read at a time: many asked for together hold up the floor's own pictures)
func _ask() -> void:
	if not _reading.is_empty() or _all_for == maxi(seen, 0):
		return
	for n in _needs():
		if not _have.has(n):
			var e := {"img": null}
			e["task"] = WorkerThreadPool.add_task(func() -> void: e["img"] = _read(n))
			_reading[n] = e
			return
	_all_for = maxi(seen, 0)


func _take(n: String) -> void:
	var e: Dictionary = _reading[n]
	WorkerThreadPool.wait_for_task_completion(e["task"])
	_reading.erase(n)
	_have[n] = ImageTexture.create_from_image(e["img"])


## The moves of the sides it has turned from let go of.
func _tidy() -> void:
	if seen < 0 or _all_for == seen:
		return
	for n in _have.keys():
		if str(n).begins_with("s") and n != "shared" and not str(n).ends_with("_base"):
			var side := int(str(n).substr(1, 1))
			if absi(posmod(side - seen + 4, 8) - 4) > REACH:
				_have.erase(n)
				var mv := str(n).substr(3)
				for k in _cache.keys():
					if str(k).begins_with("%d %s:" % [side, mv]):
						_cache.erase(k)


## A sheet by its name, now, whatever it takes.
func _named(n: String) -> Texture2D:
	if not _have.has(n):
		if _reading.has(n):
			_take(n)
		else:
			var t0 := Time.get_ticks_usec()
			_have[n] = ImageTexture.create_from_image(_read(n))
			_count_at_once(t0)
	return _have[n]


## The entrance's sheet for the eighth it is seen from (0 or 6), asked for beside the game; whether it is in.
func enter_ask(eighth_: int) -> bool:
	var i := 9 if eighth_ == 0 else 10
	if not _enter.has(i):
		var e := {"img": null}
		var name_: String = ENTER[eighth_]
		e["task"] = WorkerThreadPool.add_task(func() -> void: e["img"] = _read(name_))
		_enter[i] = e
	return _enter[i] is Texture2D or WorkerThreadPool.is_task_completed(_enter[i]["task"])


func enter_done() -> void:
	for i in _enter.keys():
		if _enter[i] is Dictionary:
			WorkerThreadPool.wait_for_task_completion(_enter[i]["task"])
	_enter.clear()
	for k in _cache.keys():
		if str(k).begins_with("9 ") or str(k).begins_with("10 "):
			_cache.erase(k)


func _sheet(i: int) -> Texture2D:
	if i > SHARED:
		enter_ask(0 if i == 9 else 6)
		if _enter[i] is Dictionary:
			WorkerThreadPool.wait_for_task_completion(_enter[i]["task"])
			_enter[i] = ImageTexture.create_from_image(_enter[i]["img"])
		return _enter[i]
	return _named("shared")


func collect() -> void:
	if not fetched:
		return
	for n in _reading.keys():
		if WorkerThreadPool.is_task_completed(_reading[n]["task"]):
			_take(n)
			break
	_tidy()
	_ask()


func whole() -> bool:
	if not fetched:
		return false
	collect()
	if _shown:
		return true
	_shown = _all_for == maxi(seen, 0) or _reading.is_empty() and _needs().all(func(n): return _have.has(n))
	return _shown


## All of what it needs, now, whatever it takes.
func finish() -> void:
	fetch()
	for n in _needs():
		_named(n)
	_all_for = maxi(seen, 0)


func let_go() -> void:
	for n in _reading.keys():
		WorkerThreadPool.wait_for_task_completion(_reading[n]["task"])
	_reading.clear()
	_have.clear()
	_all_for = -9
	_shown = false
	_cache.clear()
	fetched = false
	load(SMALL).gone("few")


func held() -> int:
	return _have.size()


func want(_list: String, _side := -1) -> void:
	pass


func ready(_list: String, _side := -1) -> bool:
	return whole()


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		for i in _reading.keys():
			WorkerThreadPool.wait_for_task_completion(_reading[i]["task"])
		_reading.clear()
		for i in _enter.keys():
			if _enter[i] is Dictionary:
				WorkerThreadPool.wait_for_task_completion(_enter[i]["task"])


## What its pictures take of memory now, its small ones' and its entrance's with them, bytes: a byte a dot.
func bytes() -> int:
	var n: int = load(SMALL).bytes()
	for t in _have.values() + _enter.values():
		if t is Texture2D:
			n += t.get_width() * t.get_height()
	return n
