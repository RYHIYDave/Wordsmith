## THE WALKING HERD'S PICTURES (tools/godot_herd.ts baked them: assets/herd/): one byte a dot, coloured by a shader from a list of 256. Read on
## a thread of the machine's own as they come near, let go of once they lie behind.
## THE LIGHT OF THE DAY IS IN THE LISTS: `set_light(v)` colours every list anew for the hour (0: the green mist of the morning, 7: the evening),
## so one light lies on all that is seen, backs, trees, forest and sky, and a dot costs no more than before.
extends RefCounted

const DIR := "res://assets/herd/"
const LOOK := """
shader_type canvas_item;
uniform sampler2D inks : filter_nearest;
varying flat vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	int i = int(textureLod(TEXTURE, UV, 0.0).r * 255.0 + 0.5);
	if (i == 0) discard;
	COLOR = vec4(texelFetch(inks, ivec2(i, 0), 0).rgb * tint.rgb, tint.a);
}
"""
## The hours: [how much of it is taken; how bright; the tone of the darkest, the dark, the light and the lightest].
const HOURS := [
	[0.5, 0.96, Color("#04131f"), Color("#1c4a4a"), Color("#8cc488"), Color("#f2fdd8")],
	[0.42, 0.97, Color("#051226"), Color("#1d4a46"), Color("#9cc67c"), Color("#f6fbca")],
	[0.3, 0.98, Color("#08142c"), Color("#265044"), Color("#b0c472"), Color("#fdf6c0")],
	[0.2, 1.0, Color("#0c1534"), Color("#31523f"), Color("#c2bd68"), Color("#fff2b8")],
	[0.24, 0.98, Color("#0f1236"), Color("#3c4c44"), Color("#cfae5c"), Color("#ffe8a6")],
	[0.32, 0.95, Color("#120f38"), Color("#46434c"), Color("#d6a054"), Color("#ffdf98")],
	[0.4, 0.91, Color("#150e39"), Color("#4c3b54"), Color("#d99450"), Color("#ffd88e")],
	[0.46, 0.87, Color("#170d39"), Color("#4e3558"), Color("#d8884e"), Color("#ffd084")],
]
## (what was painted as evening already takes less of the evening's)
const OWN := {"far": 0.3, "herd": 0.3}

static var _tex := {}
static var _asked := {}
static var _inks := {}
static var _raw := {}
static var _mats := {}
static var light := -1.0
## THE MIST BETWEEN HIM AND A BACK: a list may be asked for under a name of its own ("back4", "stand|4"), each with its own share of the
## hour's mist (`haze`): the back he is on stands clear, those beyond it paler. A few lists are coloured anew a frame, never all.
const MISTS := [Color("#9fd0b4"), Color("#a6d0a6"), Color("#a9c698"), Color("#b4bd8c"), Color("#c8b283"), Color("#d3a274"), Color("#c98a72"), Color("#b87a78")]
const FOLK_HOUR := 0.22
const A_FRAME := 3
static var haze := {}
static var _stale := {}
## (the most held at one time, for the checks)
static var most := 0


## (who lives on the herd has a folder of its own: "folk_crab" is herdfolk/crab; folk.gd)
static func path_of(name: String) -> String:
	return "res://assets/herdfolk/" + name.substr(5) if name.begins_with("folk_") else DIR + name


static func _read(name: String) -> void:
	var b := FileAccess.get_file_as_bytes(path_of(name) + ".bin")
	var w := b.decode_u32(0)
	var h := b.decode_u32(4)
	_asked[name]["img"] = Image.create_from_data(w, h, false, Image.FORMAT_L8, b.slice(8).decompress(w * h, FileAccess.COMPRESSION_DEFLATE))


## Wanted soon: read beside the game.
static func ask(name: String) -> void:
	if _tex.has(name) or _asked.has(name):
		return
	_asked[name] = {"img": null}
	_asked[name]["task"] = WorkerThreadPool.add_task(_read.bind(name))


static func sheet(name: String) -> Texture2D:
	if _tex.has(name):
		return _tex[name]
	ask(name)
	WorkerThreadPool.wait_for_task_completion(_asked[name]["task"])
	_tex[name] = ImageTexture.create_from_image(_asked[name]["img"])
	_asked.erase(name)
	most = maxi(most, held())
	return _tex[name]


static func ready(name: String) -> bool:
	return _tex.has(name) or (_asked.has(name) and WorkerThreadPool.is_task_completed(_asked[name]["task"]))


static func drop(name: String) -> void:
	if _asked.has(name):
		WorkerThreadPool.wait_for_task_completion(_asked[name]["task"])
		_asked.erase(name)
	_tex.erase(name)


static func inks(key: String) -> ImageTexture:
	var name := key.get_slice("|", 0)
	if not _inks.has(key):
		_raw[key] = Image.load_from_file(ProjectSettings.globalize_path(path_of(name) + "_inks.png")) if FileAccess.file_exists(ProjectSettings.globalize_path(path_of(name) + "_inks.png")) else (load(path_of(name) + "_inks.png") as Texture2D).get_image()
		(_raw[key] as Image).convert(Image.FORMAT_RGBA8)
		_inks[key] = ImageTexture.create_from_image(_lit(key))
	return _inks[key]


static func mat(name: String, code := LOOK, as_ := "") -> ShaderMaterial:
	var key := name if as_ == "" else as_
	if not _mats.has(key):
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = code
		m.set_shader_parameter("inks", inks(name))
		_mats[key] = m
	return _mats[key]


static func _lit(key: String) -> Image:
	var name := key.get_slice("|", 0)
	var out: Image = (_raw[key] as Image).duplicate()
	var v := clampf(maxf(light, 0.0), 0.0, HOURS.size() - 1.0)
	var i := mini(int(v), HOURS.size() - 2)
	var u := v - i
	var a: Array = HOURS[i]
	var b: Array = HOURS[i + 1]
	var k: float = lerpf(a[0], b[0], u)
	var bright: float = lerpf(a[1], b[1], u)
	if OWN.has(name) and v > 4.0:
		var own: float = lerpf(1.0, OWN[name], clampf((v - 4.0) / 2.0, 0.0, 1.0))
		k *= own
		bright = lerpf(1.0, bright, own)
	# (those who live here take the hour, but stand out from the ground they stand on)
	if name.begins_with("folk_"):
		k *= FOLK_HOUR
	var tones: Array = [(a[2] as Color).lerp(b[2], u), (a[3] as Color).lerp(b[3], u), (a[4] as Color).lerp(b[4], u), (a[5] as Color).lerp(b[5], u)]
	var hz: float = haze.get(key, 0.0)
	var mist: Color = (MISTS[i] as Color).lerp(MISTS[i + 1], u) * 0.72
	for x in range(1, 256):
		var c := out.get_pixel(x, 0)
		var l := c.get_luminance()
		var at := clampf(sqrt(l) * 3.0, 0.0, 2.999)
		var t: Color = (tones[int(at)] as Color).lerp(tones[int(at) + 1], at - int(at))
		var q := c.lerp(t, k) * bright
		if hz > 0.0:
			q = q.lerp(mist, hz * (1.0 - 0.45 * l))
		q.a = c.a
		out.set_pixel(x, 0, q)
	return out


## The hour, in steps of a twentieth: only then are the lists coloured anew.
static func set_light(v: float) -> void:
	v = snappedf(v, 0.05)
	if v == light:
		return
	light = v
	for n in _inks:
		_stale[n] = true


static func set_haze(key: String, v: float) -> void:
	v = snappedf(v, 0.02)
	if haze.get(key, 0.0) != v:
		haze[key] = v
		if _inks.has(key):
			_stale[key] = true


## Once a frame: some of what has changed (`all`: the lot, behind the curtain).
static func colour(all := false) -> void:
	var n := 0
	for k in _stale.keys():
		_stale.erase(k)
		if _inks.has(k):
			(_inks[k] as ImageTexture).update(_lit(k))
			n += 1
			if n >= A_FRAME and not all:
				return


static func held() -> int:
	var n := 0
	for k in _tex:
		n += int(_tex[k].get_width()) * int(_tex[k].get_height())
	return n


static func drop_all() -> void:
	for n in _asked.keys():
		drop(n)
	_tex.clear()
	_inks.clear()
	_raw.clear()
	_mats.clear()
	_stale.clear()
	haze.clear()
	light = -1.0
