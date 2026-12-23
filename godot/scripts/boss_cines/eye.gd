## THE DROWNED EYE'S ENTRANCE (floor 10), for boss_cine.gd: IT IS LOOKING FOR YOU (its art: src/art/eye_scene.ts, baked by
## tools/bake_eye_entrance.ts). Behind EYE_INTRO, off: `--eyeintro=1`.
## It begins at the hero's first step onto the stone (act1/colossus.gd tick, where his fight begins without it), and the hero walks on to
## the middle of it while the sound dies.
##   THE WATER goes still; a ring on it, from nowhere, and another. THE LIGHT: a great pale oval deep down comes from one side, passes under
##   the stone, the stone black against it, and out at the other.
##   THE WATER IS LIFTED beyond the stone, higher and higher, whole; holds; tears, and pours off him in sheets, white at the foot, over the
##   stone and round the hero's boots: a hill of drowned flesh, a shut lid in the middle of it.
##   THE LID peels back from its middle, the slime snapping string by string. The eye is rolled up white. It comes down, too far to one
##   side; jerks to the other; stops; comes back, slowly, past the hero; stops; and is on him. The pupil closes. "You are seen."
##   Still. Then his name; the lid falls, he sinks, the water closes and is flat; the water boils, and his tentacles burst: his fight.
## NOTHING OF IT STRIKES, and nothing of his fight runs in it: he `waits` (monster.gd), so that his rules are not stepped.
## INTO THE FIGHT WITH NO SEAM: the end of the scene IS the end of his own waking (colossus_fight.gd WAKE: the bubbles, his lurk coming up),
## drawn by his fight's own painter from his fight's own state, which this file only sets (`_wake_at`); it is let go of on the very
## frame his tentacles are to burst.
## HE IS NO FIGURE HERE (his fight draws him: act1/colossus_draw.gd): everything is laid from the middle of the stone's back edge.
extends RefCounted

static var EYE_INTRO := false

const F := preload("res://scripts/act1/colossus_fight.gd")
const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const DIR := "res://assets/eye_entrance/"
const LINE := "You are seen."

# --- ITS TIMES, seconds from the first step onto the stone ---
const HUSH := 0.9
const RINGS := [0.2, 0.7]
const LIGHT := [0.25, 2.45]
const LIFT := [2.05, 3.15]
const TEAR := [3.4, 4.3]
const PEEL := [4.3, 5.4]
## (the search: down and too far to one side; the jerk to the other; back, slowly, past the hero; and on him)
const DOWN := [5.3, 5.7]
const JERK := [6.0, 6.1]
const BACK := [6.5, 7.45]
const FOUND := [7.75, 7.87]
const SLIT := [7.97, 8.25]
const SAY := 8.01
const LOOK_END := 9.1
const SHUT := [9.1, 9.33]
const SINK := [9.16, 9.7]
## (one beat of flat water; then his waking, its last seconds: from WAKE_FROM of its own clock to its tentacles' burst)
const WAKE_AT := 10.08
const WAKE_FROM := 2.2
const RISE: float = F.WAKE["rise"]
const OVER := WAKE_AT + 0.57

## The two sides he looks to, and how far past the hero he goes: his iris's place on the ball, game pixels from its middle.
const FAR_R := 122.0
const FAR_L := -128.0
const PAST := 34.0

const MARK := Vector2(8.5, 4.9)

const ENTRANCE := {
	"switch": "EYE_INTRO",
	"walk": {"to": "mark", "until": 2.2},
	"cam": "cam",
	"long": OVER,
	"no_ring": true,
	"zoom": 1.0, "ease": 7.0,
	"beats": [
		{"t": 0.0, "do": "own", "fn": "hush"},
		{"t": RINGS[0], "do": "own", "fn": "drip"},
		{"t": RINGS[1], "do": "own", "fn": "drip"},
		{"t": LIGHT[0], "do": "own", "fn": "passing"},
		{"t": LIFT[0], "do": "own", "fn": "lifting"},
		{"t": TEAR[0], "do": "sound", "name": "colossus_pour", "db": 2.0},
		{"t": TEAR[0] + 0.15, "do": "sound", "name": "colossus_wave_crash", "db": -4.0},
		{"t": PEEL[0], "do": "sound", "name": "colossus_slime", "db": 2.0},
		{"t": DOWN[0], "do": "own", "fn": "turning"},
		{"t": JERK[0], "do": "own", "fn": "jerk"},
		{"t": BACK[0], "do": "own", "fn": "turning"},
		{"t": SLIT[0], "do": "own", "fn": "beat_of_heart"},
		{"t": SAY, "do": "own", "fn": "his_line", "says": true},
		## (his name comes up a second after it is asked for (hud.gd NAME_AT): as the lid falls, over it as it sinks, and gone as the water boils)
		{"t": SHUT[0] - 0.8, "do": "name", "secs": 1.85, "at": 0.4},
		{"t": SHUT[0], "do": "sound", "name": "colossus_slime", "db": 0.0},
		{"t": SINK[0], "do": "sound", "name": "colossus_death_sink", "db": 0.0},
		{"t": WAKE_AT, "do": "own", "fn": "waking"},
	],
}


static func scene_of(m):
	return m.get_meta("eye_scene") if m != null and m.has_meta("eye_scene") and is_instance_valid(m.get_meta("eye_scene")) else null


## HIS PICTURES READ AHEAD, in the background, as the hero comes into his clearing (act1/stone.gd _meet): there before he is on the stone.
const PICTURES := ["hill", "water", "ball", "halo", "wet", "glint", "light", "glow", "lids", "iris"]
## (off for a run, to print what it saves: `--eyeahead=0`)
static var READ_AHEAD := true


static func ahead() -> void:
	if not READ_AHEAD:
		return
	for k in PICTURES:
		var p := DIR + str(k) + ".png"
		if ResourceLoader.exists(p) and ResourceLoader.load_threaded_get_status(p) == ResourceLoader.THREAD_LOAD_INVALID_RESOURCE:
			ResourceLoader.load_threaded_request(p)


## THE SCENE MADE READY while the mist hides the crossing to the stone (act1/stone.gd _carry): laid out, and all of it drawn once behind the
## mist, so that nothing is read or made at the hero's first step.
static func ready_up(m, S: Vector2) -> void:
	if READ_AHEAD and scene_of(m) == null:
		_make(m, S)


static func _make(m, S: Vector2):
	if not ResourceLoader.exists(DIR + "hill.png") or m.mgr.main == null or m.mgr.main.look == null:
		return null
	var sc := Scene.new()
	sc.m = m
	sc.stone = S
	m.set_meta("eye_scene", sc)
	m.mgr.add_child(sc)
	return sc


## His entrance begun, at the hero's first step onto the stone (act1/colossus.gd tick). False: it cannot be (no picture).
static func begin(m, S: Vector2) -> bool:
	var sc = scene_of(m)
	if sc == null:
		sc = _make(m, S)
	if sc == null:
		return false
	sc.begun = true
	sc.warm = 0
	m.waits = true
	load("res://scripts/boss_cine.gd").begin(m, m.mgr.hero, m.mgr.main)
	return true


static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	return F.stone_to_world(sc.stone, MARK.x, MARK.y) if sc != null else c.hero.world


static func _low(c, name: String, db: float, pitch: float) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(name, db)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = pitch


## THE SOUND DIES: the place's own sounds now playing fade (Scene hushes those to come), and its music under it.
static func hush(c, _b) -> void:
	var sfx = c.m.mgr.sfx
	for p in sfx._voices:
		if p.playing and p.stream != null and p.stream.resource_path.get_file().begins_with("amb_"):
			c.create_tween().tween_property(p, "volume_db", -60.0, HUSH)
	if c.main != null and c.main.music != null:
		c.main.music.dip(OVER - 0.4)


static func drip(c, _b) -> void:
	_low(c, "step_water", -6.0, 0.6)


## The thing passing under: his glow, slowed right down.
static func passing(c, _b) -> void:
	_low(c, "colossus_glow", -3.0, 0.5)


static func lifting(c, _b) -> void:
	_low(c, "colossus_rise", 0.0, 0.8)


static func turning(c, _b) -> void:
	_low(c, "colossus_slime", -9.0, 0.7)


static func jerk(c, _b) -> void:
	_low(c, "colossus_snap", -11.0, 0.7)


## One beat of a heart as his pupil closes (the game has none of its own: his snap, far down).
static func beat_of_heart(c, _b) -> void:
	_low(c, "colossus_water_slam", -5.0, 0.42)


## Always this one of his three. Its slip stands by the hero, on the stone, clear of the eye.
static func his_line(c, _b) -> void:
	var sc = scene_of(c.m)
	if sc == null:
		return
	c.m.call_line(LINE, LOOK_END - SAY)
	var at: Vector2 = (sc.base - c.m.position) / 2.0 + Vector2(-112.0, 50.0)
	c._line_at = at
	c.m._say_kept = {"frame": c.m._said_frame, "at": {"x": at.x, "y": at.y, "tail": false}}


## His waking's own sound, from where in it his waking is taken up, so that its burst is heard as his tentacles burst.
static func waking(c, _b) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play("colossus_wake", 0.0)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = 1.0
		sfx.last_player.seek(maxf(0.0, RISE - (OVER - WAKE_AT)))


## THE CAMERA (boss_cine.gd `cam`; act1/stone.gd hands its own over to it and takes it back): the stone and the water round it; up as the water
## is lifted; in as the lid peels, close, whole pixels, and still for all of the search; out again to the flat water.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	if sc == null:
		return {"at": c.hero.position + Vector2(0, -24), "zoom": 1.0}
	var v: Array = sc.view(V)
	return {"at": v[0], "zoom": v[1]}


## THE SCENE'S OWN THINGS, by its clock.
class Scene extends Node2D:
	const FOOT := 40.0
	const HEAD := """shader_type canvas_item;
uniform sampler2D shape : filter_nearest;
varying vec2 at;
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float n1(float x) { float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
float n2(vec2 p) { float j = floor(p.y); float f = fract(p.y); f = f * f * (3.0 - 2.0 * f); return mix(n1(p.x + j * 57.0), n1(p.x + j * 57.0 + 57.0), f); }
"""
	## (him: sunk so far, cut off where the water is, white where he breaks it)
	const HIM := HEAD + """
uniform float sunk = 0.0;
uniform float foam = 0.0;
uniform float clock = 0.0;
void vertex() { VERTEX.y += sunk; at = VERTEX; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 p = floor(at);
	float foot = texture(shape, vec2((p.x + 680.5) / 1360.0, 0.5)).r;
	if (p.y > foot) { discard; }
	float lap = foam * (5.0 + 13.0 * n2(vec2(p.x * 0.05, clock * 5.0)));
	if (foot - p.y < lap && c.a > 0.5) { c.rgb = n2(vec2(p.x * 0.3, p.y * 0.3 + clock * 9.0)) > 0.45 ? vec3(0.776, 0.812, 0.714) : vec3(0.353, 0.431, 0.361); }
	COLOR = c;
}
"""
	## (the lifted water: `up` how high; `tear` how far it has torn and run off him, column by column, in sheets)
	const WATER := HEAD + """
uniform float up = 0.0;
uniform float tear = 0.0;
uniform float clock = 0.0;
void vertex() { at = VERTEX; }
void fragment() {
	// (it begins out in the water, and comes in over the stone's edge as it swells)
	vec2 p = floor(at + vec2(0.0, 74.0 * (1.0 - smoothstep(0.0, 0.45, up))));
	vec4 s = texture(shape, vec2((p.x + 680.5) / 1360.0, 0.5));
	float tall = s.r - s.g;
	float H = floor(tall * up + 3.0 * sin(p.x * 0.012 + clock * 5.0) * up * step(0.001, tear + step(up, 0.999)));
	float n = 0.8 * n1(p.x * 0.009 + 3.0) + 0.2 * n1(p.x * 0.034 + 0.02 * p.y);
	// (the last of it goes with the rest: nothing is left standing)
	float fall = clamp(tear * 1.75 - n * 0.75 * (1.0 - 0.75 * smoothstep(0.2, 0.62, tear)), 0.0, 1.0);
	fall *= fall;
	float top = s.r - H * (1.0 - fall);
	if (H < 3.0 || p.y > s.r) { discard; }
	vec3 white = vec3(0.776, 0.812, 0.714);
	vec3 pale = vec3(0.353, 0.431, 0.361);
	if (p.y < top) {
		// (what still hangs off the torn edge: long threads of it)
		float th = n1(p.x * 0.31);
		if (fall <= 0.0 || fall >= 1.0 || th < 0.9 || p.y < top - 60.0 * (th - 0.88) * 8.0 || p.y < s.r - H + 6.0) { discard; }
		COLOR = vec4(th > 0.95 ? white : pale, 1.0);
	} else {
		float v = (p.y - (s.r - H)) / H;
		v = clamp(v - fall * 0.8, 0.0, 1.0);
		vec4 c = texture(TEXTURE, vec2(UV.x, (s.g + 0.5 + v * (tall - 1.0) + 492.0) / 580.0));
		if (c.a < 0.5) { c = vec4(0.055, 0.09, 0.075, 1.0); }
		// (pouring: bright runs down it, thicker as it goes)
		float w = smoothstep(0.0, 0.3, tear);
		float bend = 26.0 * n1(p.y * 0.006 + 9.0) + 0.08 * p.x * v;
		float run = 0.65 * n2(vec2((p.x + bend) * 0.028, p.y * 0.007 - clock * 3.4)) + 0.35 * n2(vec2((p.x + bend) * 0.12, p.y * 0.016 - clock * 6.0));
		run += 0.16 * v * w + 0.12 * smoothstep(0.45, 0.9, fall);
		if (w > 0.0 && run > 1.0 - 0.36 * w) { c.rgb = run > 1.0 - 0.2 * w ? white : pale; }
		else if (w > 0.0 && run > 1.0 - 0.46 * w) { c.rgb = vec3(0.17, 0.27, 0.225); }
		if (fall > 0.0 && p.y - top < 5.0) { c.rgb = white; }
		float lap = (4.0 + 12.0 * n2(vec2(p.x * 0.05, clock * 4.0))) * (0.5 + up * 0.7) + 34.0 * w * n1(p.x * 0.09 + floor(clock * 12.0));
		if (s.r - p.y < lap) { c.rgb = n2(vec2(p.x * 0.3, p.y * 0.3 - clock * 8.0)) > 0.42 ? white : pale; }
		COLOR = vec4(c.rgb, 1.0);
	}
}
"""
	## (the light in the deep, added over the water: the stone cut out of it, its edge broken as the stone's own is)
	const DEEP := HEAD + """
render_mode blend_add;
uniform vec2 corner;
uniform vec2 stone;
uniform float strong = 1.0;
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at + corner);
	float a = 3.0 * h1(floor(p.y / 6.0));
	float b = 3.0 * h1(floor(p.x / 6.0) + 91.0);
	if (abs(p.x) < stone.x - a && p.y > b && p.y < stone.y - b) { discard; }
	vec4 c = texture(TEXTURE, UV);
	COLOR = vec4(c.rgb, c.a * strong);
}
"""

	var m
	var look
	var stone: Vector2
	## (the middle of the stone's back edge, where it is drawn)
	var base: Vector2
	var done := false
	## (begun: at the hero's first step; before it, `warm`: so many frames yet in which all of it is drawn, behind the mist)
	var begun := false
	var warm := 3
	var t := 0.0
	var J: Dictionary
	var tex := {}
	var him: Node2D
	var spr := {}
	var him_mat: ShaderMaterial
	var water_mat: ShaderMaterial
	var deep_mat: ShaderMaterial
	var floor_: Node2D
	var over: Node2D
	var pools: Array = []
	var strings: Array = []
	var drops: Array = []
	var _shake := 0.0
	var _back := 0.0
	var _seen_from := [Vector2.INF, 1.0]
	var _snapped := 0
	var _amb_held := {}

	func _ready() -> void:
		look = m.mgr.main.look
		# (after the stage, before the stone's camera: act1/stone.gd, 100)
		process_priority = 90
		var w := F.stone_to_world(stone, F.STONE["w"] / 2.0, 0.0)
		base = Iso.to_screen(w.x, w.y)
		J = JSON.parse_string(FileAccess.get_file_as_string(DIR + "eye.json"))
		for k in J["pieces"]:
			tex[k] = _read(str(k))
		var img := Image.create(1360, 1, false, Image.FORMAT_RGF)
		for i in 1360:
			img.set_pixel(i, 0, Color(float(J["foot"][i]) * 2.0, float(J["top"][i]) * 2.0, 0.0))
		var shape := ImageTexture.create_from_image(img)
		him_mat = _mat(HIM, shape)
		water_mat = _mat(WATER, shape)
		deep_mat = _mat(DEEP, shape)
		# --- on the floor, under every figure: the rings, the light, his shadow, the water run over the stone ---
		floor_ = Node2D.new()
		floor_.position = base
		floor_.draw.connect(_draw_floor)
		look.flat_layer.add_child(floor_)
		spr["light"] = _sprite("light", floor_)
		spr["light"].material = deep_mat
		deep_mat.set_shader_parameter("stone", Vector2(F.STONE["w"] * 22.63, F.STONE["d"] * 11.31 * 2.0))
		for q in [[Vector2(0, 88), Vector2(250, 92), "#ff5a86"], [Vector2(0, 80), Vector2(130, 62), "#ffc23d"]]:
			var s := Sprite2D.new()
			s.texture = Glow.tex()
			s.material = Glow.added()
			s.position = q[0]
			s.scale = (q[1] as Vector2) * 4.0 / 64.0
			s.modulate = Color(Color(q[2]), 0.0)
			floor_.add_child(s)
			pools.append(s)
		# --- him, among the figures, his foot at the stone's back edge: the hero always before him ---
		him = Node2D.new()
		him.position = base + Vector2(0, FOOT * 2.0)
		look.stands.add_child(him)
		for k in ["ball", "wet", "halo", "iris", "glint", "hill", "lids"]:
			spr[k] = _sprite(k, him)
			spr[k].material = him_mat
		var slime := Node2D.new()
		slime.position = Vector2(0, -FOOT * 2.0)
		slime.draw.connect(_draw_slime.bind(slime))
		him.add_child(slime)
		spr["slime"] = slime
		spr["water"] = _sprite("water", him)
		spr["water"].material = water_mat
		spr["glow"] = _sprite("glow", him)
		spr["glow"].material = Glow.added()
		over = Node2D.new()
		over.position = Vector2(0, -FOOT * 2.0)
		over.draw.connect(_draw_over)
		him.add_child(over)
		for i in 15:
			strings.append({"x": -205.0 + 410.0 * (i + 0.5 + 0.6 * (_h(i, 1) - 0.5)) / 15.0, "r": 1.2 + 2.6 * _h(i, 2), "lean": (_h(i, 3) - 0.5) * 40.0,
				"at": PEEL[0] + 0.5 + 1.15 * _h(i, 4), "cut": 0.35 + 0.3 * _h(i, 5)})
		_set_out()

	func _exit_tree() -> void:
		_let_go()

	static func _read(k: String) -> Texture2D:
		var p := DIR + k + ".png"
		if ResourceLoader.load_threaded_get_status(p) != ResourceLoader.THREAD_LOAD_INVALID_RESOURCE:
			return ResourceLoader.load_threaded_get(p)
		return load(p)

	static func _e(a: float, b: float, at_t: float) -> float:
		var v := clampf((at_t - a) / (b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)

	static func _h(a: int, b: int) -> float:
		return float(hash([a, b, 77]) % 1000) / 1000.0

	func _mat(code: String, shape: Texture2D) -> ShaderMaterial:
		var sh := Shader.new()
		sh.code = code
		var mt := ShaderMaterial.new()
		mt.shader = sh
		mt.set_shader_parameter("shape", shape)
		return mt

	func _sprite(k: String, to: Node2D) -> Sprite2D:
		var s := Sprite2D.new()
		var p: Array = J["pieces"][k]
		s.centered = false
		s.texture = tex[k]
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		s.position = Vector2(0, 0) if to == floor_ else Vector2(0, -FOOT * 2.0)
		s.offset = Vector2(p[0], p[1]) * 2.0
		if p.size() > 4:
			s.region_enabled = true
			s.region_rect = Rect2(0, 0, p[2], p[3])
		s.visible = false
		to.add_child(s)
		return s

	func _frame(k: String, i: int) -> void:
		var p: Array = J["pieces"][k]
		i = clampi(i, 0, int(p[5]) - 1)
		spr[k].region_rect = Rect2((i % int(p[4])) * int(p[2]), (i / int(p[4])) * int(p[3]), p[2], p[3])

	## All of it gone: its pictures freed, the place's sounds his to make again, his fight let run.
	func _let_go() -> void:
		_pictures_gone()
		if floor_ != null and is_instance_valid(floor_):
			floor_.queue_free()
		floor_ = null

	## Every picture of it let go, as soon as the water has closed: before his fight's own are read in for his waking.
	func _pictures_gone() -> void:
		if him != null and is_instance_valid(him):
			him.queue_free()
		if spr.has("light") and is_instance_valid(spr["light"]):
			spr["light"].queue_free()
		for s in pools:
			if is_instance_valid(s):
				s.queue_free()
		him = null
		over = null
		spr = {}
		tex.clear()
		pools = []
		him_mat = null
		water_mat = null
		deep_mat = null

	## WHERE HE LOOKS, his iris from the ball's middle, game pixels; and how open his pupil is, 1 to 0.
	func gaze() -> Vector2:
		var up := Vector2(3, -98)
		var a := _e(DOWN[0], DOWN[1], t)
		var g := up.lerp(Vector2(FAR_R, 6), a)
		# (down first, then over: it swings)
		g.y = lerpf(up.y, 6.0, 1.0 - pow(1.0 - a, 1.6))
		g = g.lerp(Vector2(FAR_L, -3), _e(JERK[0], JERK[1], t))
		var b := clampf((t - BACK[0]) / (BACK[1] - BACK[0]), 0.0, 1.0)
		g = g.lerp(Vector2(PAST, 4), b * b * (3.0 - 2.0 * b))
		g = g.lerp(Vector2.ZERO, _e(FOUND[0], FOUND[1], t))
		return g.round()

	func opened() -> float:
		var o := _e(PEEL[0], PEEL[1], t)
		# (a start, a stop, and on: it is stuck down)
		o = clampf(o + 0.05 * sin((t - PEEL[0]) * 14.0) * o * (1.0 - o) * 4.0, 0.0, 1.0)
		return o * (1.0 - _e(SHUT[0], SHUT[1], t))

	func _process(_dt: float) -> void:
		if not begun and is_instance_valid(m) and not m.dead:
			warm = maxi(0, warm - 1)
			_set_out()
			return
		var c = m.cine if is_instance_valid(m) else null
		if done or c == null or not is_instance_valid(c):
			_over()
			return
		t = float(c.t)
		_quiet()
		_set_out()
		if t >= WAKE_AT:
			_wake_at(lerpf(WAKE_FROM, RISE - 0.001, pow(clampf((t - WAKE_AT) / (OVER - WAKE_AT), 0.0, 1.0), 0.8)))

	## The place's sounds now and then held off while it is on.
	func _quiet() -> void:
		for a in m.mgr.sfx._amb:
			a["left"] = maxf(float(a["left"]), 1.5)

	## HIS OWN WAKING, `w` seconds into it: his fight's state as it has it then, not stepped (he waits), and drawn by his fight's painter.
	func _wake_at(w: float) -> void:
		var A: Dictionary = m.h2.a1
		if not A.has("fight") or A["fight"].mode == "idle":
			A["fight"] = F.new()
			A["fight"].begin()
			m.life = m.max_life
			m.mgr.used["colossus_phase1"] = m.mgr.used.get("colossus_phase1", 0) + 1
		var f = A["fight"]
		f.wake_t = w
		f.ph_t = w
		f.time = w
		f.body = w
		var p: Dictionary = m.h2._fight_mark(m)
		p["x"] = m.mgr.hero.world.x
		p["y"] = m.mgr.hero.world.y

	## It is over (or cut short: he has no entrance on him any more).
	func _over() -> void:
		if not done:
			done = true
			if is_instance_valid(m):
				# (cut short: his fight begins where his own waking would)
				m.waits = false
			_let_go()
		_back += get_process_delta_time()
		if _back > 1.2:
			if is_instance_valid(m):
				m.remove_meta("eye_scene")
			queue_free()

	func _kick(n: float) -> void:
		_shake = maxf(_shake, n)

	## Everything of it as it is at `t`.
	func _set_out() -> void:
		if him == null:
			if floor_ != null:
				floor_.queue_redraw()
			return
		if t > SINK[1] + 0.05:
			_pictures_gone()
			return
		if warm > 0:
			# (the mist is over the screen: every picture and both waters drawn, for the card to have them)
			water_mat.set_shader_parameter("up", 1.0)
			water_mat.set_shader_parameter("tear", 0.4)
			for k in spr:
				spr[k].visible = true
			return
		var g := base / 2.0
		# --- the light in the deep ---
		var kl := clampf((t - LIGHT[0]) / (LIGHT[1] - LIGHT[0]), 0.0, 1.0)
		var lx := lerpf(-560.0, 560.0, kl * 0.55 + 0.45 * (kl * kl * (3.0 - 2.0 * kl)))
		spr["light"].visible = kl > 0.0 and kl < 1.0
		if spr["light"].visible:
			var at := Vector2(roundf(lx), 62.0) * 2.0
			spr["light"].position = at
			deep_mat.set_shader_parameter("corner", at)
			var s := _e(0.0, 0.25, kl) * (1.0 - _e(0.8, 1.0, kl))
			deep_mat.set_shader_parameter("strong", s)
			for x in [-190.0, 60.0, 250.0]:
				look.spot(g + Vector2(lx + x - 40.0, 62), 300.0, 0.95 * s)
		# --- the lifted water ---
		var rise := _e(LIFT[0], LIFT[1], t)
		var tear := clampf((t - TEAR[0]) / (TEAR[1] - TEAR[0]), 0.0, 1.0)
		# (over its height a little, and back, before it tears)
		var up := rise * (1.0 + 0.035 * sin(clampf((t - LIFT[1]) / (TEAR[0] - LIFT[1]), 0.0, 1.0) * PI))
		spr["water"].visible = t > LIFT[0] and tear < 1.0
		water_mat.set_shader_parameter("up", up)
		water_mat.set_shader_parameter("tear", tear)
		water_mat.set_shader_parameter("clock", t)
		var gl := rise * (1.0 - _e(TEAR[0], TEAR[0] + 0.3, t))
		spr["glow"].visible = gl > 0.0
		spr["glow"].position = Vector2(0, -FOOT * 2.0 + roundf(lerpf(20.0, -58.0, rise)) * 2.0)
		spr["glow"].modulate = Color(1, 1, 1, gl)
		# --- him ---
		var sink := clampf((t - SINK[0]) / (SINK[1] - SINK[0]), 0.0, 1.0)
		sink = sink * sink * (1.6 - 0.6 * sink)
		var low := roundf(96.0 * (1.0 - _e(TEAR[0], TEAR[1] + 0.1, t)) + 540.0 * sink)
		var here := tear > 0.0 and sink < 1.0
		var o := opened()
		him_mat.set_shader_parameter("sunk", low)
		him_mat.set_shader_parameter("clock", t)
		him_mat.set_shader_parameter("foam", maxf(1.0 - _e(TEAR[1] - 0.1, TEAR[1] + 0.8, t), _e(0.0, 0.1, sink)))
		for k in ["ball", "wet", "halo", "iris", "glint", "hill", "lids"]:
			spr[k].visible = here and (k in ["hill", "lids"] or o > 0.0)
		spr["slime"].visible = here and sink <= 0.0
		if here:
			_frame("lids", roundi(o * (int(J["pieces"]["lids"][5]) - 1)))
			_eye()
		# --- its light on the stone, in the place's dark ---
		var lit := o * (0.35 + 0.65 * _e(DOWN[0], DOWN[1], t))
		pools[0].modulate.a = 0.42 * lit
		pools[1].modulate.a = 0.5 * lit
		var gx := gaze().x if o > 0.0 else 0.0
		pools[1].position.x = gx * 1.1
		var seen := maxf(rise * (1.0 - tear), 0.0) if not here else 1.0 - sink
		seen = maxf(seen, rise * (1.0 - sink))
		if seen > 0.0:
			look.spot(g + Vector2(-130, -90), 220.0, 0.9 * seen)
			look.spot(g + Vector2(130, -90), 220.0, 0.9 * seen)
			look.spot(g + Vector2(0, -70), 260.0, 0.9 * seen)
			look.spot(g + Vector2(0, 50), 170.0, (0.6 + 0.4 * lit) * seen)
		# --- the screen shaken: a tremble under the water's rising, the fall of it, his sinking ---
		if t > LIFT[0] and t < LIFT[1]:
			_kick(1.6 * rise)
		if tear > 0.0 and tear < 1.0:
			_kick(4.5 * (1.0 - tear))
		if sink > 0.0 and sink < 1.0:
			_kick(2.5 * (1.0 - sink))
		# (the strings, heard as they go)
		var gone := 0
		for s in strings:
			if t >= float(s["at"]):
				gone += 1
		if gone > _snapped:
			_snapped = gone
			if gone % 3 == 1:
				var sfx = m.mgr.sfx
				sfx.play("colossus_bile_splash", -17.0)
				if sfx.last_player != null:
					sfx.last_player.pitch_scale = 1.35
		spr["slime"].queue_redraw()
		over.queue_redraw()
		floor_.queue_redraw()

	func _eye() -> void:
		var E: Dictionary = J["eye"]
		var q := gaze()
		var mid := Vector2(0, float(E["y"]) + 2.0) + q
		var I: Dictionary = J["iris"]
		# (which of its pictures: turned so far to a side, or up under the lid; or on him, its pupil closing)
		var i := 0
		var ty := sqrt(maxf(0.1, 1.0 - pow(minf(0.95, absf(q.y) / float(E["ballH"])), 2.0)))
		var tx := sqrt(1.0 - pow(q.x / float(E["ballW"]), 2.0))
		var nx: int = I["tx"].size()
		var ny: int = I["ty"].size()
		if t >= SLIT[0]:
			var s := lerpf(1.0, 0.13, _e(SLIT[0], SLIT[1], t))
			# (closed too far, and let go a hair)
			s = minf(s, lerpf(0.08, 0.13, _e(SLIT[1], SLIT[1] + 0.14, t))) if t > SLIT[1] - 0.03 else s
			var best := absf(1.0 - s)
			for k in I["slit"].size():
				if absf(float(I["slit"][k]) - s) < best:
					best = absf(float(I["slit"][k]) - s)
					i = nx + ny + k
		elif ty < 0.95:
			i = nx
			for k in ny:
				if absf(float(I["ty"][k]) - ty) < absf(float(I["ty"][i - nx]) - ty):
					i = nx + k
		else:
			for k in nx:
				if absf(float(I["tx"][k]) - tx) < absf(float(I["tx"][i]) - tx):
					i = k
		_frame("iris", i)
		var p: Array = J["pieces"]["iris"]
		spr["iris"].offset = (Vector2(p[0], p[1]) + mid) * 2.0
		p = J["pieces"]["halo"]
		spr["halo"].offset = (Vector2(p[0], p[1]) + mid) * 2.0
		spr["halo"].modulate.a = _e(DOWN[0], DOWN[1], t)
		p = J["pieces"]["glint"]
		spr["glint"].offset = (Vector2(p[0], p[1]) + Vector2(0, float(E["y"]) + 2.0) + (q * 0.82).round()) * 2.0
		spr["glint"].visible = spr["glint"].visible and q.y > -30.0

	## The lids' edges at `x`, as they are drawn (src/art/eye_scene.ts lids, without its unevenness).
	func _lid(x: float, wide: float) -> Vector2:
		var E: Dictionary = J["eye"]
		var q := minf(1.0, absf(x) / float(E["w"]))
		var o := clampf(wide * 1.75 - 0.75 * pow(q, 1.4), 0.0, 1.0)
		var cant := x / float(E["w"]) * -5.0
		var k := pow(1.0 - pow(q, 1.75), 0.86)
		var y := float(E["y"])
		var seam := y + 8.0 + 34.0 * (1.0 - q * q) + cant
		return Vector2(lerpf(seam, y - float(E["top"]) * k + 8.0 * (1.0 - k) + cant, o), lerpf(seam, y + float(E["low"]) * k + 8.0 * (1.0 - k) + cant, o))

	## THE SLIME between his lids: stretched thin as they part, and gone one after another, each end springing back to its lid.
	func _draw_slime(n: Node2D) -> void:
		var o := opened()
		if o <= 0.02 or t > SHUT[0]:
			return
		for s in strings:
			var x: float = s["x"]
			var L := _lid(x, o)
			var L2 := _lid(x + float(s["lean"]), o)
			if L2.y - L.x < 5.0:
				continue
			var a := Vector2(x, L.x - 2.0)
			var b := Vector2(x + float(s["lean"]), L2.y + 2.0)
			var r: float = float(s["r"]) * lerpf(1.25, 0.6, clampf((b.y - a.y) / 140.0, 0.0, 1.0))
			var gone := (t - float(s["at"])) / 0.16
			if gone < 0.0:
				_rope(n, a, b, r * 1.5, r * 0.55, r * 1.5, 0.0)
			else:
				# (what is left hangs from the upper lid, and stands a little on the lower)
				var cut := a.lerp(b, s["cut"])
				var k := 1.0 - pow(1.0 - minf(1.0, gone), 3.0)
				var hang := 9.0 + 12.0 * float(s["cut"])
				_rope(n, a, cut.lerp(a + Vector2(float(s["lean"]) * 0.06, hang), k), r * 1.5, r * 0.7, r * 1.1, 0.0)
				_rope(n, b, cut.lerp(b + Vector2(0, -5), k), r * 1.6, r * 0.6, r * 0.5, 0.0)

	func _rope(n: Node2D, a: Vector2, b: Vector2, ra: float, rm: float, rb: float, _x: float) -> void:
		var L := PackedVector2Array()
		var R := PackedVector2Array()
		var lit := PackedVector2Array()
		for i in 9:
			var f := i / 8.0
			var p := a.lerp(b, f) + Vector2(sin(f * PI) * 4.0 * signf(b.x - a.x), 0)
			var r := lerpf(ra, rm, minf(1.0, f * 2.2)) if f < 0.5 else lerpf(rm, rb, maxf(0.0, f * 2.2 - 1.2))
			L.append((p - Vector2(r, 0)) * 2.0)
			R.append((p + Vector2(r, 0)) * 2.0)
			lit.append((p - Vector2(r * 0.35, 0)) * 2.0)
		var pts := L.duplicate()
		for i in range(R.size() - 1, -1, -1):
			pts.append(R[i])
		if absf(b.y - a.y) < 1.0:
			return
		n.draw_polyline(pts, Color("#1c2019"), 2.0)
		n.draw_colored_polygon(pts, Color("#6e7a66"))
		n.draw_polyline(lit, Color("#a4ac96"), 2.0)

	## OVER HIM: what still drips off his brow and his lid.
	func _draw_over() -> void:
		if t < TEAR[0] + 0.3 or t > SINK[1]:
			return
		for i in 26:
			var per := 0.7 + 0.8 * _h(i, 11)
			var ph := t / per + _h(i, 12)
			var k := floorf(ph)
			var f := ph - k
			if _h(i, int(k) + 40) > (0.95 if t < PEEL[1] else 0.42):
				continue
			var x := roundf(-215.0 + 430.0 * _h(i, int(k) + 90))
			var q := x / 262.0
			var y0 := -62.0 - 80.0 * pow(maxf(0.0, 1.0 - pow(absf(q), 2.1)), 0.62)
			var y := y0 + 20.0 * f + 210.0 * f * f
			var foot := -32.0 + 66.0 * sqrt(maxf(0.0, 1.0 - pow(x / 322.0, 2.0))) + 8.0
			if y < foot:
				over.draw_rect(Rect2(Vector2(x, roundf(y)) * 2.0, Vector2(2, 4.0 + 8.0 * f)), Color("#c6cfb6"))
			else:
				var s := (y - foot) / 60.0
				for d in [-1.0, 1.0]:
					over.draw_rect(Rect2(Vector2(x + d * (2.0 + 9.0 * s), roundf(foot - 5.0 * sin(minf(1.0, s) * PI))) * 2.0, Vector2(2, 2)), Color("#8c9d86"))
		# (the spray where it all comes down)
		var u := t - TEAR[0] - 0.12
		if u > 0.0 and u < 1.3:
			for i in 90:
				var s := u - 0.75 * _h(i, 21)
				var life := 0.35 + 0.3 * _h(i, 22)
				if s < 0.0 or s > life:
					continue
				var x := (_h(i, 23) * 2.0 - 1.0) * 300.0
				var y := -30.0 + 66.0 * sqrt(maxf(0.0, 1.0 - pow(x / 322.0, 2.0)))
				var v := 90.0 + 120.0 * _h(i, 24)
				var at := Vector2(x + (_h(i, 25) - 0.5) * 90.0 * s, y - v * s + 330.0 * s * s).round()
				var sz := 2.0 if i % 3 else 4.0
				over.draw_rect(Rect2(at * 2.0, Vector2(sz, sz)), Color("#c6cfb6") if i % 2 else Color("#8c9d86"))

	static func _oval(mid: Vector2, r: Vector2, n := 48) -> PackedVector2Array:
		var out := PackedVector2Array()
		for i in n + 1:
			out.append((mid + Vector2(cos(TAU * i / n) * r.x, sin(TAU * i / n) * r.y)) * 2.0)
		return out

	func _ring(mid: Vector2, r: float, col: Color) -> void:
		if col.a > 0.01 and r > 1.0:
			# (on the water alone: what of it would lie on the stone is not drawn)
			var pts := _oval(mid, Vector2(r, r * 0.44), 64)
			for i in pts.size() - 1:
				var p := pts[i]
				if p.y < -2.0 or p.y > 250.0 or absf(p.x) > 386.0:
					floor_.draw_line(p, pts[i + 1], col, 2.0)

	func _draw_floor() -> void:
		var W := float(F.STONE["w"]) * 11.31 * 2.0
		var D := float(F.STONE["d"]) * 11.31 * 2.0
		# --- the stone gone dark: as the light passes under it; a little, for as long as he is there ---
		var kl := clampf((t - LIGHT[0]) / (LIGHT[1] - LIGHT[0]), 0.0, 1.0)
		var dim := 0.62 * _e(0.05, 0.4, kl) * (1.0 - _e(0.7, 1.0, kl))
		if dim > 0.0:
			floor_.draw_rect(Rect2(-W + 4, 4, W * 2.0 - 8, D - 8), Color(0.02, 0.015, 0.05, dim))
		# --- the rings, from nowhere; and as the water closes over him ---
		for at in RINGS:
			for k in 2:
				var s: float = t - float(at) - 0.22 * k
				if s > 0.0 and s < 2.4:
					_ring(Vector2(-58, -84), 118.0 * sqrt(s), Color(0.78, 0.84, 0.72, 0.75 * (1.0 - s / 2.4)))
		for k in 5:
			var s := t - SINK[1] + 0.22 - 0.13 * k
			if s > 0.0 and s < 1.3:
				_ring(Vector2(0, -40), 60.0 + 215.0 * sqrt(s), Color(0.78, 0.84, 0.72, 0.8 * (1.0 - s / 1.3)))
		var tear := clampf((t - TEAR[0]) / (TEAR[1] - TEAR[0]), 0.0, 1.0)
		var rise := _e(LIFT[0], LIFT[1], t)
		var sink := _e(SINK[0], SINK[1], t)
		# --- his shadow on the stone under where he leans ---
		var sh := maxf(rise, 0.0) * (1.0 - sink)
		if sh > 0.0:
			for k in 3:
				floor_.draw_colored_polygon(_oval(Vector2(0, -6), Vector2(306 - 10 * k, 56 - 5 * k) * lerpf(0.7, 1.0, sh)), Color(0.02, 0.015, 0.05, 0.24 * sh))
		# --- THE WATER RUN OVER THE STONE, round the hero's boots, and drawn back off it ---
		if tear > 0.0:
			var s := t - TEAR[0] - 0.2
			var out := 104.0 * (1.0 - exp(-maxf(0.0, s) * 2.6))
			var dry := _e(0.9, 2.3, s)
			if s > 0.0 and dry < 1.0:
				var front := PackedVector2Array()
				for i in 61:
					var x := -W + 4.0 + (W * 2.0 - 8.0) * i / 60.0
					var n := 0.84 + 0.1 * sin(x * 0.013 + 1.7 + s * 0.5) + 0.05 * sin(x * 0.037 + s * 1.3)
					var y := out * 2.0 * n
					# (it parts round his boots)
					var hx: float = (m.mgr.hero.position.x - base.x)
					var hy: float = (m.mgr.hero.position.y - base.y)
					if absf(x - hx) < 26.0 and y > hy - 6.0:
						y = lerpf(y, hy + 10.0, 0.6 * (1.0 - absf(x - hx) / 26.0))
					front.append(Vector2(roundf(x), clampf(roundf(y), 6.0, D - 6.0)))
				var pts := front.duplicate()
				pts.append(Vector2(W - 4, 4))
				pts.append(Vector2(-W + 4, 4))
				floor_.draw_colored_polygon(pts, Color(0.09, 0.15, 0.13, 0.5 * (1.0 - dry)))
				var foam := (1.0 - _e(0.6, 1.5, s))
				if foam > 0.0:
					for i in front.size() - 1:
						if _h(i, 31 + floori(s * 5.0)) < 0.86:
							floor_.draw_line(front[i], front[i + 1], Color(0.776, 0.812, 0.714, 0.95 * foam), 4.0 if i % 3 else 2.0)
						if _h(i, 61) < 0.6:
							var b := front[i] - Vector2(0, 14.0 + 26.0 * _h(i, 62))
							floor_.draw_line(b, b + Vector2(10.0 + 18.0 * _h(i, 63), 0), Color(0.55, 0.616, 0.525, 0.7 * foam), 2.0)
		# --- the hero's shadow, long, down the stone, away from where the eye is ---
		var lit := opened() * _e(DOWN[0], DOWN[1], t)
		if lit > 0.0:
			var foot: Vector2 = m.mgr.hero.position - base
			var lean := -gaze().x * 0.55
			for k in 3:
				var w := (5.0 - k) * 2.0
				var e := Vector2(lean, 132.0 - 10.0 * k)
				floor_.draw_colored_polygon(PackedVector2Array([foot + Vector2(-w, -4), foot + Vector2(w, -4), foot + e + Vector2(w * 3.2, -14), foot + e + Vector2(w * 1.6, 0),
					foot + e + Vector2(-w * 1.6, 0), foot + e + Vector2(-w * 3.2, -14)]), Color(0.02, 0.015, 0.05, 0.42 * lit))

	## (where the camera looks, world units, and how close)
	func view(V: Vector2) -> Array:
		# (a screen of another shape: as close as this one's 1266 by 585 has it)
		var k := minf(V.x / 1266.0, V.y / 585.0)
		var at := Vector2(0, 30).lerp(Vector2(0, -72), _e(LIFT[0] - 0.1, LIFT[1] - 0.1, t)).lerp(Vector2(0, -74), _e(TEAR[0], TEAR[1], t))
		var z := 0.82
		var a := _e(PEEL[0] - 0.05, PEEL[1] - 0.1, t)
		at = at.lerp(Vector2(0, -33), a)
		z = lerpf(z, 1.0, a)
		a = _e(SINK[0] + 0.15, SINK[1] + 0.35, t)
		at = at.lerp(Vector2(0, 8), a)
		z = lerpf(z, 0.82, a)
		return [base + at * 2.0, z * k]

	## THE CAMERA GIVEN AND TAKEN BACK (act1/stone.gd _camera, last of all each frame): `at` and `zoom` as the stone would have it now.
	func framed(at: Vector2, zoom: float, V: Vector2, dt: float) -> Array:
		if not begun:
			return [at, zoom]
		_shake = maxf(0.0, _shake - dt * 22.0)
		if done:
			var b := _e(0.0, 1.0, _back)
			return [(_seen_from[0] as Vector2).lerp(at, b), lerpf(_seen_from[1], zoom, b)] if _seen_from[0] != Vector2.INF else [at, zoom]
		var v := view(V)
		var a := _e(0.0, 1.0, t)
		var out := [at.lerp(v[0], a), lerpf(zoom, v[1], a)]
		_seen_from = out.duplicate()
		if _shake > 0.3:
			out[0] += Vector2(roundf(randf_range(-_shake, _shake)), roundf(randf_range(-_shake, _shake) * 0.6)) * 2.0
		return out
