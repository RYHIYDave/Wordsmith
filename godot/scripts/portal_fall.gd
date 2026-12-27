## THE WAY THROUGH: what one sees while the light has him (portal_ahead.gd `trip`): A FLIGHT, through his own eyes, in one running shot. Into the wheel, its rim going by the
## picture's edge; through a wormhole that bends one way and the other, one leaning into each bend; and out of its far end into the place itself.
##   ON THE GAME'S OWN DOTS: it is drawn small, a dot of the game to a dot (`_view`), and shown as large as the game shows its dots (`_shown`).
##   THE WORMHOLE is a tube of RINGS rings, each of ROUND corners, the far ones drawn first, so that a near bend hides what lies behind it. All lengths are in its own half
##     widths: a ring `d` ahead is seen as large as `_f` / d. Its middle line is `_line`; the script says of each ring where that is, the picture card does the rest.
##   ITS WALL is one picture (tools/portal_fall.py, assets/portal/fall.solid), fast to the tube: how light the water is and where a hair of it ends. A dot looks into it once.
##   WHAT LIES BEFORE AND BEHIND IT is the game itself, as it stands on the screen: `_far` lays it as large, as far turned and as far aside as one would see it from
##     where one is. It is there only while something of it is to be seen: through all of the way between nothing is read back from the screen.
## THE SHORT WAY HOME (portal_ahead.gd HOME_FLIES false) is no flight: the last picture of the level stays (`_stays`), only in its door the wormhole runs, and the town opens in it.
## Nothing here knows how long it lasts: `begin`, `fill` till one is inside, then on and on, and `grow` once the place is laid, till one stands in it.
extends Node

const Portal := preload("res://scripts/portal.gd")
const PortalRun := preload("res://scripts/portal_run.gd")
const FILE := "res://assets/portal/fall.solid"

## The light of a place that no picture in the wheel is of, nine tones from its shade to its brightest (all others have theirs in the wheel's `lights`): the four great ones', the last hall's;
## 0: the town in the evening.
const LIGHTS := {
	0: [[24, 16, 34], [50, 28, 40], [86, 48, 42], [128, 74, 44], [176, 106, 50], [220, 144, 62], [246, 184, 94], [255, 220, 148], [255, 246, 214]],
	5: [[24, 8, 24], [52, 14, 34], [88, 24, 44], [130, 38, 56], [176, 60, 70], [214, 92, 88], [240, 138, 118], [252, 192, 164], [255, 238, 220]],
	15: [[20, 16, 26], [40, 30, 34], [68, 50, 38], [104, 76, 44], [146, 108, 52], [188, 144, 66], [224, 184, 96], [246, 220, 154], [255, 247, 220]],
	20: [[18, 16, 46], [34, 30, 76], [56, 50, 108], [84, 78, 142], [118, 112, 176], [154, 150, 206], [190, 188, 230], [222, 222, 246], [246, 246, 255]],
	25: [[14, 5, 22], [32, 8, 38], [58, 12, 56], [100, 18, 78], [160, 28, 100], [224, 54, 124], [255, 104, 128], [255, 172, 108], [255, 240, 172]],
}

const RINGS := 40
const ROUND := 40
## (the nearest ring and the furthest, in half widths; how far off its end lies when the place is laid; how much of the way the picture of the wall is; and how it winds: turns
## to a half width)
const NEAR := 0.42
const FAR := 40.0
const ENDS := 16.0
const LONG := 9.0
const WINDS := 0.024

const WALL := """
shader_type canvas_item;
render_mode unshaded, blend_disabled;
uniform sampler2D strands : filter_linear_mipmap, repeat_enable;
uniform vec3 inks[27];     // the friend's nine, the enemy's, the light of the place ahead
uniform vec4 ring[41];     // where its middle is, how large it is, how far ahead
uniform vec2 bent[41];     // which way the tube bends there
uniform vec2 mid;          // where one looks, on the picture; and how all of it lies: as the wheel's light, which one sees from the side, till one is before it
uniform vec4 form = vec4(1.0, 0.0, 0.0, 1.0);
uniform vec2 lean = vec2(1.0, 0.0);  // (one leans into the bend)
uniform float gone = 0.0;  // how far one has come; where the tube begins and ends; how far the enemy's light reaches
uniform float from = -99.0;
uniform float to = 99.0;
uniform float pink = -99.0;
uniform float way = 1.0;   // (home it winds the other way, calmer)
uniform float calm = 0.0;
uniform float glows = 1.0; // (more than 1: as light as if one were so much nearer)
uniform float lit = 0.0;   // the light at its far end: how much of it there is; how much of the end is open already; how torn it is, for it is seen from afar
uniform float hole = -1.0;
uniform float rags = 1.0;
uniform vec2 beat = vec2(1.0, 0.0);
varying vec2 on;
varying vec3 told;         // its tone, how much the strands stand out, how white their crests may be
varying vec2 lies;         // how far along; on the far end: how far from its middle
varying vec2 rim;          // (while one is before it: all of it is seen through its first ring)
void vertex() {
	int j = int(VERTEX.y + 0.5);
	vec4 g = ring[j];
	float a = VERTEX.x * TAU, r = g.z;
	vec2 d = vec2(cos(a), sin(a)), p = g.xy + d * r;
	rim = from > gone + 0.45 ? (p - ring[0].xy) / ring[0].z : vec2(0.0);
	p = vec2(p.x * lean.x - p.y * lean.y, p.x * lean.y + p.y * lean.x);
	lies = vec2(gone + g.w, j == 40 ? 0.0 : 1.0);
	on = vec2(VERTEX.x * way + lies.x * WINDS, lies.x / LONG);
	r = min(r * glows, 420.0);
	told = vec3(7.6 * r / (r + 165.0) + 0.62 * dot(d, vec2(-0.737, 0.675)) * min(1.0, r / 120.0) + 0.42 * dot(d, beat) * min(1.0, r / 90.0) - 1.5 * dot(d, bent[j]),
		3.8 * r / (r + 60.0) * (1.0 - 0.25 * calm), 1.4 * smoothstep(60.0, 130.0, r));
	VERTEX = mid + vec2(form.x * p.x + form.z * p.y, form.y * p.x + form.w * p.y);
}
void fragment() {
	vec2 w = texture(strands, on, -0.6).rg;
	float s = w.r * 2.0 - 1.0, k = told.x + told.y * s + told.z * smoothstep(0.35, 0.75, s) * step(0.62 + 0.12 * calm, w.g);
	int n = int(clamp(floor((k > 7.4 ? 7.4 + (k - 7.4) * 0.6 : k) + 0.5), 0.0, 8.0)), row = lies.x + 1.6 * s + 2.4 * w.g < pink ? 9 : 0;
	// (both its ends are torn: every hair reaches as far as it does)
	float torn = max(0.03, 0.5 * w.g + 0.14 * s), in_ = lies.x - from - torn, left = to - lies.x - torn * rags;
	if (in_ < 0.0 || dot(rim, rim) > 1.0) discard;
	if (in_ < 0.10) n = 8;
	else if (in_ < 0.22) n = max(n, 7);
	float g = left / (3.4 * lit + 0.001) - 0.22 * s + 0.42 * (w.g - 0.5);
	if (g < 0.32 || (g < 1.7 && s > (g - 0.32) * 0.75 - 0.25)) { row = 18; n = clamp(n + (g < 0.32 ? 1 : 0), 1, n > 6 && s > 0.35 ? 8 : 7); }
	if (left < 0.0) {
		if (lies.y + 0.3 * (w.g - 0.5) < hole) discard;
		bool light = lies.y + 0.7 * (w.g - 0.4) < lit * 1.5 - 0.3;
		row = light ? 18 : 0;
		n = light ? 8 : 0;
	} else if (left < 0.12 * rags && lit > 0.9) n = 8;
	COLOR = vec4(inks[row + n], 1.0);
}
"""

## The game as it stands on the screen below, laid as one sees it from here, on its own dots.
const SEEN := """
shader_type canvas_item;
render_mode unshaded, blend_disabled;
uniform sampler2D glass : hint_screen_texture, filter_nearest, repeat_disable;
uniform vec2 whole;        // the screen; where the first dot of the game lies on it, how large one is; and this piece's own corner and size
uniform vec2 first;
uniform float each = 2.0;
uniform vec2 corner;
uniform vec2 wh;
uniform vec2 mid;          // this dot shows that one; and round it, how it lies (the way back)
uniform vec2 at;
uniform vec4 back;
void fragment() {
	vec2 p = floor((corner + UV * wh - first) / each) + 0.5 - mid;
	vec2 u = (first + (floor(at + vec2(back.x * p.x + back.z * p.y, back.y * p.x + back.w * p.y)) + 0.5) * each) / whole;
	// (what is not on the screen is as what is, turned over)
	COLOR = vec4(textureLod(glass, 1.0 - abs(1.0 - mod(u, 2.0)), 0.0).rgb, 1.0);
}
"""

## The short way home: the picture he left, the wormhole in its door, and in it the town, opening with a torn edge of the wheel's light.
const STAYS := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D left : filter_nearest;
uniform sampler2D tube : filter_nearest;
uniform sampler2D strands : filter_nearest, repeat_enable;
uniform vec3 inks[27];
uniform vec2 whole;
uniform vec2 first;
uniform float each = 2.0;
uniform vec2 size;         // (in the game's dots, as where the town opens and how far)
uniform vec2 hole;
uniform float wide = 0.0;
void fragment() {
	vec2 p = floor(UV * size) + 0.5, h = p - hole;
	vec4 c = texelFetch(tube, ivec2(p), 0);
	c = c.a > 0.5 ? c : textureLod(left, (first + UV * size * each) / whole, 0.0);
	// (torn inward: hair by hair the light reaches in over the town)
	float off = wide - length(h), torn = min(wide * 0.3, 26.0) * textureLod(strands, vec2(atan(h.y, h.x) / TAU, 0.3), 0.0).g;
	if (wide > 0.0 && off > torn + 3.0) discard;
	if (wide > 0.0 && off > 0.0) c.rgb = inks[off > torn * 0.55 ? 8 : 7];
	else if (wide > 0.0 && off > -3.0) c.rgb = inks[6];
	COLOR = vec4(c.rgb, 1.0);
}
"""

## HOW IT GOES: half widths a second as one is in, and later (home: calmer). How far one leans in a full bend, and how sharply that bends.
const PACE := [14.0, 18.0]
const PACE_HOME := [11.0, 13.0]
const LEANS := 25.0
const LEANS_HOME := 13.0  # (its bend is half as sharp)
const SHARP := 0.25
## The wheel's light as one sees it from where one stands, and the light that takes him home, which is as large: a round thing that stands along the floor's one way (home_light.gd DOOR:
## 1.68 tiles; 32 dots across and 16 down to a tile, 39.2 up). Its half width were it seen from before it; how it lies.
const LIGHT := 59.5
const LIES := [Vector2(0.904, 0.452), Vector2(0.0, 1.107)]
## (of the last stretch: this much of it is the way to the far end, the rest the picture coming to rest)
const OUT := 0.92

static var _tex := {}
static var _made := {}
static var _maker := -1

var main = null
var home := false
var great := false
var _view: SubViewport
var _shown: TextureRect
var _far: ColorRect
var _tube: MeshInstance2D
var _mat: ShaderMaterial
var _glass: ShaderMaterial
var _stays: ColorRect
var _flies := true
var _each := 2.0
var _dots := Vector2(634, 293)
var _f := 266.0            # (how large a half width is, one half width away: in dots)
var _t := -1.0
var _s := 0.0              # how far one has come
var _v := 0.0
var _from := 0.0           # where the tube begins, and ends
var _to := 99.0
var _in := 0.0             # (how far one is in going in, 0 to 1; in going out, -1 not yet)
var _lands := -1.0
var _laid := 0.0          # (since when the place is laid)
var _light := Vector2.ZERO # (where the light he went into was)
var _bends: Array = []     # [from where, how long, which way and how much, since when it is there]
var _sway := Vector2.ZERO
var _a := 0.0              # (the last stretch's own pace)


## Its picture, read; of no thread's own.
static func unpack() -> Dictionary:
	var h := Portal._open(FILE)
	var i := Portal._image(h, h["by"]["strands"])
	i.generate_mipmaps()
	return {"shared": Portal._open(Portal.HOME + "shared.solid"), "strands": i}


static func made() -> bool:
	return FileAccess.file_exists(FILE) and Portal.made("hall")


static func ready_made() -> void:
	if not _tex.is_empty():
		return
	if _maker >= 0:
		preload("res://scripts/wait_beside.gd").done(_maker)
		_maker = -1
	var u: Dictionary = _made if not _made.is_empty() else unpack()
	_made = {}
	_tex = {"shared": u["shared"], "strands": ImageTexture.create_from_image(u["strands"])}
	for n in SOUNDS:
		var f := "res://assets/sound/%s.%s" % [n, "ogg" if "fall" in n else "mp3"]
		_tex[n] = load(f) if ResourceLoader.exists(f) else null
		if "fall" in n and _tex[n] != null:
			_tex[n] = _tex[n].duplicate()
			_tex[n].loop = true


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	# (read on another thread, once, as the game is opened)
	if _tex.is_empty() and _maker < 0:
		_maker = WorkerThreadPool.add_task(func() -> void: _made = unpack())
	_view = SubViewport.new()
	_view.transparent_bg = true
	_view.disable_3d = true
	_view.render_target_update_mode = SubViewport.UPDATE_DISABLED
	_view.size = Vector2i(8, 8)
	add_child(_view)
	_tube = MeshInstance2D.new()
	_tube.mesh = _rings()
	_mat = _code(WALL.replace("WINDS", str(WINDS)).replace("LONG", str(LONG)))
	_tube.material = _mat
	_view.add_child(_tube)
	for i in 3:
		var p := AudioStreamPlayer.new()
		p.bus = &"Effects"
		add_child(p)
		_ears.append(p)


func _exit_tree() -> void:
	if _maker >= 0:
		preload("res://scripts/wait_beside.gd").done(_maker)
		_maker = -1


static func _code(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	return m


## The tube, never changed: of each corner only how far round it is and which ring's; the far rings first. The last is its far end's middle.
static func _rings() -> ArrayMesh:
	var P := PackedVector2Array()
	var I := PackedInt32Array()
	for j in RINGS + 1:
		for i in ROUND + 1:
			P.append(Vector2(float(i) / ROUND, j))
	for j in range(RINGS - 1, -1, -1):
		for i in ROUND:
			var a := j * (ROUND + 1) + i
			I.append_array([a, a + 1, a + ROUND + 1, a + 1, a + ROUND + 2, a + ROUND + 1])
	var A := []
	A.resize(Mesh.ARRAY_MAX)
	A[Mesh.ARRAY_VERTEX] = P
	A[Mesh.ARRAY_INDEX] = I
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A)
	return m


## Where it is shown: over all of the screen, in the light's own layer; and below it what is seen before and behind.
func on(layer: CanvasLayer) -> void:
	_far = ColorRect.new()
	_glass = _code(SEEN)
	_far.material = _glass
	_far.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_far.visible = false
	layer.add_child(_far)
	_shown = TextureRect.new()
	_shown.texture = _view.get_texture()
	_shown.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_shown.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_shown.stretch_mode = TextureRect.STRETCH_SCALE
	_shown.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.add_child(_shown)
	_stays = ColorRect.new()
	_stays.material = _code(STAYS)
	_stays.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_stays.visible = false
	layer.add_child(_stays)


## Drawn once as the game is opened and nobody sees it (a dot of the screen, as it is): the picture card has read its shaders before he needs them.
func warm() -> void:
	ready_made()
	_fit()
	_mat.set_shader_parameter("strands", _tex["strands"])
	_view.render_target_update_mode = SubViewport.UPDATE_ONCE
	var layer: CanvasLayer = _far.get_parent()
	_shown.visible = false
	_look_at(Rect2(0, 0, 1, 1), Vector2.ZERO, Vector2.ZERO, Transform2D.IDENTITY)
	layer.visible = true
	await get_tree().process_frame
	await get_tree().process_frame
	_shown.visible = true
	if _t < 0.0:
		_far.visible = false
		layer.visible = false


## The game's dots are laid as the game lays them here: how large, and where the first of them begins.
func _fit() -> void:
	var c: Transform2D = main.get_viewport().get_canvas_transform()
	_each = maxf(1.0, absf(c.x.x))
	var glass: Vector2 = main.get_viewport().get_visible_rect().size
	_dots = (glass / _each).ceil() + Vector2.ONE
	_f = _dots.x * 0.42
	if _view.size != Vector2i(_dots):
		_view.size = Vector2i(_dots)
	_shown.size = _dots * _each
	_shown.position = Vector2(fposmod(c.origin.x, _each), fposmod(c.origin.y, _each)) - Vector2(_each, _each)


## A place on the glass, in dots.
func _dot(g: Vector2) -> Vector2:
	return (g - _shown.position) / _each


# --- the flight ---

## The light at `from` (on the glass) has him. `home_`: he is thrown home; `flies`: or only steps through (`open`). What the wheel chose is known by the hero's level (portal_run.gd).
func begin(from: Vector2, home_: bool, flies := true) -> void:
	ready_made()
	home = home_
	_t = 0.0
	_fit()
	var floor_no: int = 0 if home else PortalRun.floor_of(main)
	great = not home and PortalRun.BIG.has(PortalRun.of(main)["card"])
	var sh: Dictionary = _tex["shared"]
	var i: int = sh["places"].map(func(q): return int(q)).find(floor_no)
	var rows: Array = LIGHTS.get(floor_no, sh["lights"][2 + i] if i >= 0 else LIGHTS[15])
	var inks := PackedVector3Array()
	for R in [sh["inks"][0], sh["inks"][1], rows]:
		for n in 9:
			inks.append(Vector3(R[n][0], R[n][1], R[n][2]) / 255.0)
	_mat.set_shader_parameter("strands", _tex["strands"])
	_mat.set_shader_parameter("inks", inks)
	_mat.set_shader_parameter("way", -1.0 if home else 1.0)
	_mat.set_shader_parameter("calm", 1.0 if home else 0.0)
	_light = _dot(from)
	# (never the same stretch of wall twice)
	_s = randf() * LONG * 5.0
	_from = _s + _f / LIGHT
	_to = 9999.0
	_in = 0.0
	_lands = -1.0
	_v = 0.0
	_sway = Vector2(randf(), randf()) * TAU
	# THE FIRST BEND, this way or that: home there is no other
	var side := 1.0 if randf() < 0.5 else -1.0
	_bends = [[_from + randf_range(0.5, 1.5), 17.0, Vector2(side, randf_range(-0.3, 0.3)) * 0.5, -1.0] if home else
		[_from + randf_range(0.0, 1.0), randf_range(9.0, 11.0), Vector2(side, randf_range(-0.45, 0.2)), -1.0]]
	_flies = flies
	_shown.visible = flies
	_stays.visible = not flies
	_mat.set_shader_parameter("glows", 1.0 if flies else 3.0)
	if not flies:
		_bends = []
		_stays.position = _shown.position
		_stays.size = _shown.size
		for q in [["left", ImageTexture.create_from_image(main.get_viewport().get_texture().get_image())], ["tube", _view.get_texture()], ["strands", _tex["strands"]], ["inks", inks],
				["whole", main.get_viewport().get_visible_rect().size], ["first", _shown.position], ["each", _each], ["size", _dots], ["wide", 0.0]]:
			_stays.material.set_shader_parameter(q[0], q[1])
	_loop_from = -1.0
	told = []
	_step(0.0)
	_view.render_target_update_mode = SubViewport.UPDATE_ALWAYS


## One flies into the light: `k` 0 to 1, in so many seconds.
func fill(k: float, secs: float) -> void:
	_in = k
	var all := _f / LIGHT - NEAR * 0.9
	_v = (PACE_HOME if home else PACE)[0]
	# (gathering way, and as fast at last as one goes on)
	var a := clampf(2.0 - _v * secs / all, 0.2, 1.0)
	_s = _from - _f / LIGHT + all * (a * k + (1.0 - a) * k * k)
	if k >= 1.0 and _loop_from < 0.0:
		_loop_from = _t
		_hear("pt_fall_home_1" if home else "pt_fall_1", 0, 0.0, -60.0)


## All the picture is the wormhole's.
func whole() -> bool:
	return _in >= 1.0 and _lands < 0.0


## The place is laid: its light stands still ahead, one flies to it and out of it: `k` 0 to 1, in so many seconds.
func grow(k: float, secs: float) -> void:
	if _lands < 0.0:
		_laid = _t
		_to = _s + ENDS
		_a = clampf(_v * secs * OUT / ENDS, 0.5, 1.1)
		# THE LAST BEND, the other way and a little down; it straightens before the end
		if not home:
			_bends.append([_s + 1.0, 13.5, Vector2(-signf(_bends[0][2].x), randf_range(0.25, 0.5)) * 0.85, _t])
		_hear("pt_ahead_1", 1, maxf(0.0, SWELLS - secs * OUT * 0.95))
	_lands = k
	var x := minf(1.0, k / OUT)
	# (as fast as one was, then faster; slower again over the last of it)
	var all := 1.0 - NEAR * 0.8 / ENDS
	var c := 0.05 + _a - 2.0 * all
	var b := all - _a - c
	_s = _to - ENDS * (1.0 - (_a * x + b * x * x + c * x * x * x))


## THE SHORT WAY HOME: the town opens round the glass's `at`, `k` 0 to 1.
func open(k: float, at: Vector2) -> void:
	var far := 0.0
	for c in [Vector2.ZERO, Vector2(1, 0), Vector2(0, 1), Vector2.ONE]:
		far = maxf(far, _dot(at).distance_to(c * _dots))
	_stays.material.set_shader_parameter("hole", _dot(at))
	_stays.material.set_shader_parameter("wide", lerpf(20.0, far * 1.25 + 8.0, k * k))


## Out of the light (the wheel in town coughs for itself: portal.gd).
func out() -> void:
	_hear("pt_out_1", 2)


func end() -> void:
	_t = -1.0
	_ears[0].stop()
	_far.visible = false
	_stays.visible = false
	_view.render_target_update_mode = SubViewport.UPDATE_DISABLED


func _process(dt: float) -> void:
	if _t >= 0.0:
		_step(minf(dt, 0.05))
	elif _maker >= 0 and WorkerThreadPool.is_task_completed(_maker):
		warm()


## A bend, `x` from where it begins, `l` long: how far aside it has brought the tube, how much it has turned, how sharp it is there.
static func _bend(x: float, l: float) -> Vector3:
	if x <= 0.0:
		return Vector3.ZERO
	if x >= l:
		return Vector3(l * x * 0.5 - l * l * 0.25, l * 0.5, 0.0) * SHARP
	var q := TAU * x / l
	return Vector3(x * x * 0.25 + l * l / (8.0 * PI * PI) * (cos(q) - 1.0), 0.5 * (x - l / TAU * sin(q)), 0.5 - 0.5 * cos(q)) * SHARP


## The tube's middle line, `s` along: where it is, which way it goes, how it bends there.
func _line(s: float) -> Array:
	# (never quite straight)
	var w := 0.35 if home else 0.6
	var q := Vector2(s * 0.31, s * 0.26) + _sway
	var p := Vector2(sin(q.x), sin(q.y)) * w
	var d := Vector2(cos(q.x) * 0.31, cos(q.y) * 0.26) * w
	var c := Vector2.ZERO
	for b in _bends:
		var g := _bend(s - b[0], b[1])
		var to: Vector2 = b[2] * (smoothstep(0.0, 0.3, _t - float(b[3])) if float(b[3]) >= 0.0 else 1.0)
		p += to * g.x
		d += to * g.y
		c += to * g.z
	return [p, d, c]


func _step(dt: float) -> void:
	_t += dt
	_fit()
	_heard_step(dt)
	if whole():
		_v = move_toward(_v, (PACE_HOME if home else PACE)[1], dt * 5.0)
		_s += _v * dt
	elif not _flies:
		_s += 6.0 * dt
		_from = _s + _f / LIGHT
	var end_ := minf(_to, _s + FAR)
	var deep := (FAR if _lands < 0.0 else ENDS) / NEAR
	var here := _line(_s)
	# (one leans into it a little before it comes, looks to where it goes, and cuts it)
	var lean := -deg_to_rad(LEANS_HOME * 2.0 if home else LEANS) * clampf(float(_line(_s + 1.0)[2].x) / SHARP, -1.0, 1.0)
	var look: Vector2 = (_line(_s + 4.0)[0] - here[0] - here[1] * 4.0) / 4.0 * 0.45
	var cut: Vector2 = here[2] / SHARP * 0.2
	var u := smoothstep(0.0, 0.85, _in)
	var mid := _light.lerp(_dots * 0.5, u)
	# (the light opens in the middle of the wheel's, and is as wide as that in a moment)
	var wide := lerpf(0.22, 1.0, smoothstep(0.0, 0.4, _in if _flies else _t * 2.0))
	var R := PackedVector4Array()
	var B := PackedVector2Array()
	for j in RINGS:
		var d := clampf(NEAR * pow(deep, float(j) / (RINGS - 1)), maxf(0.05, _from - _s), maxf(0.06, end_ - _s))
		var g := _line(_s + d)
		var c: Vector2 = (g[0] - here[0] - here[1] * d - cut) / d - look
		R.append(Vector4(c.x * _f, c.y * _f, _f / d * wide, d))
		B.append(g[2] / SHARP)
	var last := R[RINGS - 1]
	R.append(Vector4(last.x, last.y, 0.0, last.w))
	B.append(Vector2.ZERO)
	var form := Transform2D(LIES[0].lerp(Vector2(1, 0), u), LIES[1].lerp(Vector2(0, 1), u), Vector2.ZERO)
	var turned := Transform2D(lean, Vector2.ZERO)
	if not _flies:
		mid -= form * (turned * Vector2(R[0].x, R[0].y))
	for q in [["ring", R], ["bent", B], ["mid", mid], ["form", Vector4(form.x.x, form.x.y, form.y.x, form.y.y)], ["lean", Vector2(cos(lean), sin(lean))], ["gone", _s], ["from", _from], ["to", end_],
			["pink", _from + 9.0 if great else -99.0], ["hole", smoothstep(16.0, 40.0, last.z) * 1.4 - 0.2 if _lands >= 0.0 else -1.0], ["lit", smoothstep(0.0, 0.2, _t - _laid) if _lands >= 0.0 else 0.0], ["rags", clampf(last.w * 0.16, 1.0, 2.6)], ["beat", Vector2.from_angle(TAU * _t / (-1.2 if home else 0.9))]]:
		_mat.set_shader_parameter(q[0], q[1])
	var glass := Rect2(Vector2.ZERO, main.get_viewport().get_visible_rect().size)
	# WHAT LIES BEHIND: the place he leaves, coming at one as the light in it does, till its rim is past the picture's edge
	if _flies and _in < 1.0 and _from - _s > 0.6:
		_look_at(glass, mid + form * (turned * Vector2(R[0].x, R[0].y)), _light, form * turned * Transform2D(LIES[0], LIES[1], Vector2.ZERO).affine_inverse(), _f / (_from - _s) / LIGHT)
	# AND WHAT LIES BEFORE, seen through its far end
	elif _lands >= 0.0 and _lands < 1.0:
		var large := lerpf(1.0 - exp(-1.6 * last.z / (_dots.y * 0.5)), 1.0, smoothstep(0.75, 1.0, _lands))
		var at := mid + turned * Vector2(last.x, last.y)
		var seen := Rect2(_shown.position + (at - Vector2.ONE * last.z * 1.02) * _each, Vector2.ONE * last.z * 2.04 * _each).intersection(glass)
		_look_at(seen, at.lerp(_dots * 0.5, large), _dots * 0.5, turned, large)
	else:
		_far.visible = false


## That piece of the screen shows the game: its dot `at` lies at `mid`, and all of it so large and so turned.
func _look_at(piece: Rect2, mid: Vector2, at: Vector2, lies: Transform2D, large := 1.0) -> void:
	_far.visible = piece.size.x >= 1.0 and piece.size.y >= 1.0
	_far.position = piece.position.floor()
	_far.size = piece.end.ceil() - _far.position
	var back := lies.affine_inverse()
	for q in [["whole", main.get_viewport().get_visible_rect().size], ["first", _shown.position], ["each", _each], ["corner", _far.position], ["wh", _far.size], ["mid", mid], ["at", at],
			["back", Vector4(back.x.x, back.x.y, back.y.x, back.y.y) / large]]:
		_glass.set_shader_parameter(q[0], q[1])


# --- what one hears (docs/audit/2026-12-26/sounds/portal_fall/HOW.md) ---

const SOUNDS := ["pt_fall_1", "pt_fall_home_1", "pt_ahead_1", "pt_out_1"]
## (how long the swell is: it ends as one is out)
const SWELLS := 0.8
var _ears: Array = []
var _loop_from := -1.0
var _loud := 0.0
var told: Array = []       # (what has sounded on this trip: [seconds in, name]: a check reads it)


## (each kept for one thing: the loop, the swell, the way out)
func _hear(n: String, i: int, from := 0.0, db := 0.0) -> void:
	told.append([snappedf(_t, 0.01), n])
	if _tex.get(n) == null:
		return
	_ears[i].stream = _tex[n]
	_ears[i].volume_db = db
	_ears[i].play(from)


func _heard_step(dt: float) -> void:
	if _loop_from < 0.0:
		_loud = 0.0
		return
	var over := _lands > OUT * 0.8
	_loud = move_toward(_loud, 0.0 if over else 1.0, dt / (0.12 if over else 0.15))
	_ears[0].volume_db = linear_to_db(maxf(_loud, 0.0001))
