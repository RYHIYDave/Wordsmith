## THE DROWNED EYE'S ENTRANCE (floor 10), for boss_cine.gd: IT IS LOOKING FOR YOU (its art: src/art/eye_scene.ts, baked by
## tools/bake_eye_entrance.ts). Behind EYE_INTRO, off: `--eyeintro=1`.
## It begins at the hero's first step onto the stone (act1/colossus.gd tick, where his fight begins without it), and the hero walks on to
## its middle, near the back edge, while the sound dies.
##   THE WATER goes still; a ring on it, from nowhere, and another. THE LIGHT, a pale oval deep down, comes from one side: sweeps, stops, goes
##   back a little, on; under the stone, the stone black against it, light coming up through the cracks between its slabs. Under the hero's
##   feet it STOPS. Held. It goes out.
##   Dark. In his fight's own place, at his fight's own size, HIS EYE opens in the water: a slit, wide. It looks too far to one side; jerks to
##   the other; comes back, slowly; stops on the hero. The pupil closes. "You are seen."
##   HIS TWO TENTACLES come up out of the water on either side, streaming, slowly, and hang over the hero; his name; they go back into
##   their stand: his fight.
## NOTHING OF IT STRIKES, and nothing of his fight runs in it: he `waits` (monster.gd), so that his rules are not stepped.
## HE IS NO BIGGER THAN IN HIS FIGHT: painted by his fight's own painter, laid from his middle at the water (`mid`) as his fight's pictures are.
## INTO THE FIGHT WITH NO SEAM: his eye here is his lurk's first frame, and his tentacles' last is their stand's first; under them his fight's
## own lurk is there already (`_lurk`), and on the scene's last frame his fight has its tentacles standing (`_hand_over`).
extends RefCounted

static var EYE_INTRO := false

const F := preload("res://scripts/act1/colossus_fight.gd")
const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const DIR := "res://assets/eye_entrance/"
const LINE := "You are seen."
const NAME := "The Drowned Eye"

# --- ITS TIMES, seconds from the first step onto the stone ---
const HUSH := 0.9
const RINGS := [0.2, 0.65]
## (the light: where it is, by the clock: seconds, tiles across the stone, tiles onto it; it goes out from OUT[0] to OUT[1])
const LIGHT := [0.6, 4.1]
const SWEEP := [[0.6, -9.0, -5.5], [1.45, 2.2, -2.6], [1.75, 2.2, -2.6], [2.1, 0.4, -2.9], [2.25, 0.4, -2.9], [2.95, 8.5, 1.5]]
const OUT := [3.95, 4.1]
const CLOSE := [3.95, 4.75]
const OPEN := [4.6, 5.15]
const FAR := [5.2, 5.42]
const JERK := [5.7, 5.78]
const BACK := [6.05, 6.7]
const SLIT := [6.85, 7.1]
const SAY := 6.95
const ARMS := 7.55
const LOOK_END := 8.05
## (the tentacles: RISE of eye_scene.ts, frames at 30 a second)
const OVER := ARMS + 64.0 / 30.0

const MARK := Vector2(8.5, 1.7)
## (from when to when he looks about him down the stone, at the light under him, his back to the water; then round, to his eye)
const ROUND := [2.9, 6.55]

const ENTRANCE := {
	"switch": "EYE_INTRO",
	"walk": {"to": "mark", "until": 2.6},
	"looks": "looks",
	"cam": "cam",
	"long": OVER,
	"no_ring": true,
	"zoom": 1.0, "ease": 7.0,
	"beats": [
		{"t": 0.0, "do": "own", "fn": "hush"},
		{"t": RINGS[0], "do": "own", "fn": "drip"},
		{"t": RINGS[1], "do": "own", "fn": "drip"},
		{"t": LIGHT[0], "do": "own", "fn": "passing"},
		{"t": OPEN[0], "do": "own", "fn": "turning"},
		{"t": JERK[0], "do": "own", "fn": "jerk"},
		{"t": BACK[0], "do": "own", "fn": "turning"},
		{"t": SLIT[0], "do": "own", "fn": "beat_of_heart"},
		{"t": SAY, "do": "own", "fn": "his_line", "says": true},
		{"t": ARMS, "do": "own", "fn": "lifting"},
		{"t": ARMS + 0.3, "do": "sound", "name": "colossus_pour", "db": -2.0},
		## (his name comes up a second after it is asked for: hud.gd NAME_AT)
		{"t": LOOK_END - 0.35, "do": "own", "fn": "his_name"},
	],
}


static func scene_of(m):
	return m.get_meta("eye_scene") if m != null and m.has_meta("eye_scene") and is_instance_valid(m.get_meta("eye_scene")) else null


## HIS PICTURES READ AHEAD, in the background, as the hero comes into his clearing (act1/stone.gd _meet): there before he is on the stone.
const PICTURES := ["eye", "jaws", "arm0", "arm1"]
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
	if not ResourceLoader.exists(DIR + "eye.png") or m.mgr.main == null or m.mgr.main.look == null:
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


static func looks(c) -> Vector2:
	var sc = scene_of(c.m)
	if sc == null or c.t < ROUND[0] or c.t >= ROUND[1]:
		return c.m.world
	return F.stone_to_world(sc.stone, MARK.x - 1.0, F.STONE["d"])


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


## Always this one of his three. Its slip stands in the water beside his eye.
static func his_line(c, _b) -> void:
	var sc = scene_of(c.m)
	if sc == null:
		return
	c.m.call_line(LINE, LOOK_END - SAY)
	var at: Vector2 = (sc.mid - c.m.position) / 2.0 + Vector2(66.0, 12.0)
	c._line_at = at
	c.m._say_kept = {"frame": c.m._said_frame, "at": {"x": at.x, "y": at.y, "tail": false}}


## His name alone, without the words he carries: with them it runs from edge to edge, over the hero.
static func his_name(c, _b) -> void:
	if c.main != null:
		c.main.boss_card(NAME, 1.85)
		if c.main._hud != null:
			c.main._hud.card["at"] = 0.8


## THE CAMERA (boss_cine.gd `cam`; act1/stone.gd hands its own over to it and takes it back): the stone and the water round it; in on the hero
## and the water behind him while it is dark; out again to his fight's own as the tentacles come up.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	if sc == null:
		return {"at": c.hero.position + Vector2(0, -24), "zoom": 1.0}
	var v: Array = sc.view(V)
	return {"at": v[0], "zoom": v[1]}


## THE SCENE'S OWN THINGS, by its clock.
class Scene extends Node2D:
	## (THE DEEP: the dark over the water, the light in it, the stone black against the light, and the light up through the cracks between its slabs:
	## the very joints the ground is painted with, src/art/fen.ts paving: slabs of 0.62 of a tile along the world's lines; `slabs`: how each is cracked)
	const DEEP := """shader_type canvas_item;
render_mode blend_premul_alpha, unshaded;
uniform vec2 light;
uniform vec2 stone;
uniform vec2 joint0;
uniform float strong = 0.0;
uniform float gloom = 0.0;
uniform float clock = 0.0;
uniform sampler2D slabs : filter_nearest;
uniform vec2 eye;
uniform float eyed = 0.0;
varying vec2 at;
const float B[16] = float[](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float n1(float x) { float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
float n2(vec2 p) { float j = floor(p.y); float f = fract(p.y); f = f * f * (3.0 - 2.0 * f); return mix(n1(p.x + j * 57.0), n1(p.x + j * 57.0 + 57.0), f); }
void vertex() { at = VERTEX; }
bool on_stone(vec2 p) {
	float a = 3.0 * h1(floor(p.y / 6.0));
	float b = 3.0 * h1(floor(p.x / 6.0) + 91.0);
	return abs(p.x) < stone.x - a && p.y > b && p.y < stone.y - b;
}
// (how near a crack of the stone p is: 1 in the middle of one, 0 at `wide` of a slab from it)
// (no two joints alike: some choked with moss, some gaping)
float crack(vec2 p, float wide) {
	vec2 s = joint0 + vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5 / 0.62;
	vec2 i = floor(s);
	vec2 f = s - i;
	vec2 d = min(abs(f - 0.035), 1.035 - f);
	vec2 w = vec2(h1(i.x * 3.1 + i.y * 17.7), h1(i.x * 23.3 + i.y * 5.3 + 7.0));
	w = 0.12 + 1.5 * w * w;
	float k = min(d.x / w.x, d.y / w.y);
	float a = texelFetch(slabs, ivec2(i), 0).r;
	if (a >= 0.0) { k = min(k, abs((f.x - 0.5) * sin(a) - (f.y - 0.5) * cos(a) + 0.08 * sin(f.x * 9.0 + f.y * 7.0)) + 0.012); }
	return clamp(1.0 - k / wide, 0.0, 1.0);
}
void fragment() {
	vec2 p = floor(at);
	float by = (B[(int(p.y) & 3) * 4 + (int(p.x) & 3)] + 0.5) / 16.0 - 0.5;
	vec2 q = p - light;
	bool dry = on_stone(p);
	if (!dry) { q.x += 7.0 * sin(p.y * 0.11 + clock * 3.1) + 4.0 * sin(p.y * 0.29 - clock * 4.7); }
	float far = length(q / (dry ? vec2(265.0, 150.0) : vec2(250.0, 125.0)));
	float near = pow(clamp(1.0 - far, 0.0, 1.0), 0.85) * strong;
	vec3 c = vec3(0.0);
	float a = gloom;
	vec3 white = vec3(1.0, 0.965, 0.863);
	vec3 pale = vec3(0.941, 0.80, 0.56);
	vec3 pink = vec3(0.86, 0.20, 0.46);
	vec3 deep = vec3(0.30, 0.06, 0.20);
	if (!dry) {
		float v = near * (0.86 + 0.28 * n2(vec2(p.x * 0.016 + clock * 0.4, p.y * 0.13 - clock * 0.5)));
		v = floor(v * 11.0 + by * 0.95 + 0.5) / 11.0;
		// (his light where his eye is, on the water round it)
		float e = clamp(1.0 - length((p - eye + vec2(5.0 * sin(p.y * 0.17 + clock * 2.3), 0.0)) / vec2(250.0, 120.0)), 0.0, 1.0);
		e = floor(e * e * eyed * 9.0 + by * 0.95 + 0.5) / 9.0;
		c = v > 0.66 ? mix(pale, white, (v - 0.66) / 0.34) : v > 0.3 ? mix(pink, pale, (v - 0.3) / 0.36) : mix(deep, pink, v / 0.3);
		c = c * v + vec3(0.62, 0.10, 0.34) * max(e, 0.0) * 0.9;
		a = max(gloom, 0.9 * smoothstep(0.0, 0.5, v));
	} else {
		// (the slabs black against it; what comes up through the cracks, wide and white over the light, thin and pink away from it)
		float l = pow(clamp(1.05 - far, 0.0, 1.0), 1.15) * strong;
		a = max(gloom, 0.9 * smoothstep(0.0, 0.35, l));
		float rag = 0.55 + 0.9 * n2(p * 0.09);
		float k = crack(p, 0.05 + 0.17 * l * rag);
		float v = k * l * (0.75 + 0.5 * n2(vec2(p.x * 0.05, p.y * 0.05 - clock * 1.6)));
		c = v > 0.42 ? white : v > 0.24 ? pale : v > 0.10 ? pink : v > 0.04 ? deep : vec3(0.0);
		// (on the slabs' own edges, round each crack)
		float rim = floor(crack(p, 0.42) * l * l * 5.0 + by * 0.95 + 0.4) / 5.0;
		c = max(c, vec3(0.62, 0.27, 0.27) * clamp(rim, 0.0, 0.6));
		// (and stands up out of them in the damp air)
		float up = 0.0;
		for (int i = 1; i < 11; i++) { up += crack(p + vec2(0.0, float(i) * 3.0), 0.09) * (1.0 - float(i) / 11.0); }
		up = floor(up * l * l * 1.5 + by * 0.9 + 0.5) / 5.0;
		c = max(c, pale * clamp(up, 0.0, 0.5));
	}
	COLOR = vec4(c, max(a, 0.0));
}
"""

	var m
	var look
	var stone: Vector2
	## (the middle of the stone's back edge, and his middle at the water, where they are drawn)
	var base: Vector2
	var mid: Vector2
	var done := false
	## (begun: at the hero's first step; before it, `warm`: so many frames yet in which all of it is drawn, behind the mist)
	var begun := false
	var warm := 3
	var t := 0.0
	var J: Dictionary
	var tex := {}
	var spr := {}
	var deep_mat: ShaderMaterial
	var floor_: Node2D
	var him: Node2D
	var stood: Node2D
	var run: Node2D
	var lamp: Sprite2D
	var _shake := 0.0
	var _back := 0.0
	var _seen_from := [Vector2.INF, 1.0]

	func _ready() -> void:
		look = m.mgr.main.look
		# (after the stage, before the stone's camera: act1/stone.gd, 100)
		process_priority = 90
		var w := F.stone_to_world(stone, F.STONE["w"] / 2.0, 0.0)
		base = Iso.to_screen(w.x, w.y)
		var h := F.stone_to_world(stone, F.HIS_PLACE.x, F.HIS_PLACE.y)
		mid = (Iso.to_screen(h.x, h.y) / 2.0).round() * 2.0
		J = JSON.parse_string(FileAccess.get_file_as_string(DIR + "eye.json"))
		for k in PICTURES:
			tex[k] = _read(k)
		# --- on the floor, under every figure: the rings; the deep; him ---
		floor_ = Node2D.new()
		floor_.position = base
		floor_.draw.connect(_draw_floor)
		var deep := Node2D.new()
		deep.position = base
		deep_mat = _deep(w)
		deep.material = deep_mat
		deep.draw.connect(func() -> void: deep.draw_rect(Rect2(-1500, -900, 3000, 1800), Color.WHITE))
		look.flat_layer.add_child(deep)
		spr["deep"] = deep
		look.flat_layer.add_child(floor_)
		him = Node2D.new()
		him.position = mid
		look.flat_layer.add_child(him)
		# (his tentacles among the figures, behind the hero: over his fight's own lurk, which lies on the floor's marks)
		stood = Node2D.new()
		stood.position = Vector2(mid.x, base.y - 4.0)
		look.stands.add_child(stood)
		var arms := Node2D.new()
		arms.position = mid - stood.position
		stood.add_child(arms)
		for k in ["jaws", "eye", "arm0", "arm1"]:
			var s := Sprite2D.new()
			s.centered = false
			s.texture = tex[k]
			s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			s.region_enabled = true
			s.scale = Vector2.ONE * 2.0 / float(J["sheets"][k]["per"])
			s.visible = false
			(him if k in ["jaws", "eye"] else arms).add_child(s)
			spr[k] = s
		var fire := Sprite2D.new()
		fire.texture = Glow.tex()
		fire.material = Glow.added()
		fire.position = EYE_AT
		fire.visible = false
		him.add_child(fire)
		# (behind his eye: it lights the water, not the lids)
		him.move_child(fire, 1)
		spr["fire"] = fire
		run = Node2D.new()
		run.draw.connect(_draw_run)
		arms.add_child(run)
		# --- the light from under him, on the hero's boots ---
		lamp = Sprite2D.new()
		lamp.texture = Glow.tex()
		lamp.material = Glow.added()
		lamp.visible = false
		look.stands.add_child(lamp)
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

	## The deep's shader: the stone where this laying has it, and which of its slabs are cracked, and how (fen.ts paving).
	func _deep(w: Vector2) -> ShaderMaterial:
		var from := (w / 0.62).floor() - Vector2(24, 24)
		var img := Image.create(64, 64, false, Image.FORMAT_RF)
		var h := func(x: int, y: int, k: int) -> float: return load("res://scripts/act1/colossus_draw.gd").h(x, y, k)
		for j in 64:
			for i in 64:
				var x := int(from.x) + i
				var y := int(from.y) + j
				img.set_pixel(i, j, Color(float(h.call(x, y, 2139)) * PI if float(h.call(x, y, 2138)) < 0.35 else -1.0, 0, 0))
		var sh := Shader.new()
		sh.code = DEEP
		var mt := ShaderMaterial.new()
		mt.shader = sh
		mt.set_shader_parameter("slabs", ImageTexture.create_from_image(img))
		mt.set_shader_parameter("joint0", w / 0.62 - from)
		mt.set_shader_parameter("stone", Vector2(float(F.STONE["w"]) * 11.31 * 2.0, float(F.STONE["d"]) * 11.31 * 2.0))
		mt.set_shader_parameter("eye", mid - base + EYE_AT)
		return mt

	## (the middle of his eye from his middle at the water, world units)
	const EYE_AT := Vector2(-27, 38)

	func _frame(k: String, i: int) -> void:
		var fr: Array = J["sheets"][k]["frames"]
		var p: Array = fr[clampi(i, 0, fr.size() - 1)]
		spr[k].region_rect = Rect2(p[0], p[1], p[2], p[3])
		spr[k].position = Vector2(p[4], p[5]) * 2.0

	## All of it gone: its pictures freed, the place's sounds his to make again, his fight let run.
	func _let_go() -> void:
		for n in [floor_, him, stood, lamp, spr.get("deep")]:
			if n != null and is_instance_valid(n):
				n.queue_free()
		floor_ = null
		him = null
		stood = null
		run = null
		lamp = null
		spr = {}
		tex.clear()
		deep_mat = null

	## Where the light is, tiles on the stone.
	func light_at() -> Vector2:
		var was: Array = SWEEP[0]
		for q in SWEEP:
			if t < float(q[0]):
				var k := _e(float(was[0]), float(q[0]), t)
				return Vector2(lerpf(was[1], q[1], k), lerpf(was[2], q[2], k))
			was = q
		return Vector2(was[1], was[2])

	func light_on() -> float:
		if t < LIGHT[0]:
			return 0.0
		# (as it stops under the hero it swells; and goes out like a lamp)
		var held := _e(SWEEP[-1][0] - 0.3, SWEEP[-1][0] + 0.35, t)
		return _e(LIGHT[0], LIGHT[0] + 0.5, t) * lerpf(0.72, 1.0, held) * (1.0 - _e(OUT[0], OUT[1], t))

	## WHERE HE LOOKS, -1 (the left) to 1; how open his lids are; how far his pupil has closed, 0 to 1 (1.35: too far).
	func gaze() -> float:
		var g := _e(FAR[0], FAR[1], t)
		g = lerpf(g, -1.0, _e(JERK[0], JERK[1], t))
		return lerpf(g, 0.0, _e(BACK[0], BACK[1], t))

	func opened() -> float:
		# (a slit; held; wide)
		return 0.16 * _e(OPEN[0], OPEN[0] + 0.12, t) + 0.84 * _e(OPEN[0] + 0.27, OPEN[1], t)

	func arms_k() -> int:
		return floori((t - ARMS) * 30.0 + 0.001)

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
		if t >= ARMS + 0.5:
			_lurk()

	## The place's sounds now and then held off while it is on.
	func _quiet() -> void:
		for a in m.mgr.sfx._amb:
			a["left"] = maxf(float(a["left"]), 1.5)

	## HIS FIGHT'S OWN LURK under his eye here, at the same frame: his fight begun and past its waking, not stepped (he waits), its tentacles
	## not yet up.
	func _lurk() -> void:
		var A: Dictionary = m.h2.a1
		if not A.has("fight") or A["fight"].mode == "idle":
			A["fight"] = F.new()
			A["fight"].begin()
			m.life = m.max_life
			m.mgr.used["colossus_phase1"] = m.mgr.used.get("colossus_phase1", 0) + 1
			A["fight"].wake_t = -1.0
		var p: Dictionary = m.h2._fight_mark(m)
		p["x"] = m.mgr.hero.world.x
		p["y"] = m.mgr.hero.world.y

	## INTO HIS FIGHT: his two tentacles standing, at their stand's first frame, as they are here.
	func _hand_over() -> void:
		var f = m.h2.a1.get("fight")
		if f == null or not f.arms.is_empty():
			return
		var ev: Array = []
		f._raise_arms(1, ev)
		for a in f.arms:
			a.state = "stand"
			a.t = 0.0
			a.rest = f._rest_for()
		m.h2._handle(m, stone, ev)

	## It is over (or cut short: he has no entrance on him any more).
	func _over() -> void:
		if not done:
			done = true
			if is_instance_valid(m):
				if not m.dead and t >= OVER - 0.12:
					_lurk()
					_hand_over()
				elif m.h2.a1.has("fight") and m.h2.a1["fight"].mode != "idle":
					# (cut short with his tentacles half up: they burst, as at the end of his own waking)
					m.h2.a1["fight"].wake_t = maxf(m.h2.a1["fight"].wake_t, float(F.WAKE["lurk"][1]) - 1.0)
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
			return
		if warm > 0:
			# (the mist is over the screen: every picture and the shader drawn, for the card to have them)
			for k in ["jaws", "eye", "arm0", "arm1"]:
				_frame(k, 0)
				spr[k].visible = true
			return
		var g := base / 2.0
		var hero = m.mgr.hero
		# --- the light in the deep ---
		var s := light_on()
		var w := light_at()
		var lit := Vector2((w.x - float(F.STONE["w"]) / 2.0) * 22.63, w.y * 22.63)
		var back := _e(ARMS + 1.2, OVER, t)
		var gone := _e(OUT[0], OUT[1], t)
		var o := opened()
		deep_mat.set_shader_parameter("light", lit.round())
		deep_mat.set_shader_parameter("strong", s)
		deep_mat.set_shader_parameter("clock", t)
		deep_mat.set_shader_parameter("gloom", lerpf(0.42 * _e(0.1, 0.8, t), 0.62, gone) * (1.0 - back))
		var shut := _e(SLIT[0], SLIT[1], t)
		deep_mat.set_shader_parameter("eyed", o * (0.45 + 0.55 * shut) * (1.0 - back))
		if s > 0.0:
			look.spot(g + lit / 2.0, 260.0, 0.95 * s)
		lamp.visible = s > 0.0 and lit.distance_to(hero.position - base) < 260.0
		if lamp.visible:
			lamp.position = hero.position + Vector2(0, 2)
			lamp.offset = Vector2(0, -4)
			lamp.scale = Vector2(100, 60) / 32.0
			lamp.modulate = Color(1.0, 0.72, 0.5, 0.62 * s * (1.0 - lit.distance_to(hero.position - base) / 260.0))
		# --- his eye, and his jaws under the water behind it ---
		spr["eye"].visible = t >= OPEN[0] - 0.05
		spr["jaws"].visible = spr["eye"].visible
		if spr["eye"].visible:
			var L: Array = J["eye"]["lids"]
			var N: Array = J["eye"]["looks"]
			var P: Array = J["eye"]["pupils"]
			var i := 0
			if shut > 0.0:
				# (closed too far, and let go a hair)
				var last := P.size() - 1
				i = L.size() + N.size() + (roundi(shut * last) if t < SLIT[1] + 0.05 else (last - 1 if t < SLIT[1] + 0.1 else last - 2))
			elif o < 1.0:
				for k in L.size():
					if absf(float(L[k]) - o) < absf(float(L[i]) - o):
						i = k
			else:
				i = L.size() + roundi((gaze() + 1.0) / 2.0 * (N.size() - 1))
			_frame("eye", i)
			_frame("jaws", 0)
			var see := _e(OPEN[0] - 0.05, OPEN[0] + 0.1, t) * (1.0 - _e(OVER - 0.7, OVER - 0.1, t))
			# (seen from close it burns brighter than from where his fight has it: and is as his fight has it by the end)
			var hot := lerpf(1.0, 1.25 + 0.75 * shut, 1.0 - _e(ARMS + 0.2, ARMS + 1.4, t))
			spr["eye"].modulate = Color(hot, lerpf(1.0, hot, 0.5), lerpf(1.0, hot, 0.25), see)
			spr["jaws"].modulate.a = _e(OPEN[1], BACK[0], t) * (1.0 - _e(OVER - 0.7, OVER - 0.1, t))
			look.spot((mid + EYE_AT) / 2.0, 260.0, see)
			look.spot((mid + EYE_AT) / 2.0, 120.0, see)
			spr["fire"].visible = true
			spr["fire"].position = EYE_AT + Vector2(gaze() * 44.0, 0)
			spr["fire"].scale = Vector2(170, 96) / 32.0
			spr["fire"].modulate = Color(1.0, 0.30, 0.52, (0.10 + 0.14 * shut) * o * see)
			look.spot(mid / 2.0 + Vector2(0, -50), 170.0, 0.8 * spr["jaws"].modulate.a)
			look.spot(hero.position / 2.0 + Vector2(0, -14), 70.0, 0.6 * see)
		# --- his tentacles ---
		var k := arms_k()
		for n in 2:
			var a: Sprite2D = spr["arm%d" % n]
			a.visible = k >= 0
			if a.visible:
				_frame("arm%d" % n, k)
				var wet := lerpf(1.45, 1.0, _e(OVER - 0.5, OVER, t))
				a.modulate = Color(wet, wet, wet)
		if k >= 0:
			var up := _e(ARMS, ARMS + 0.8, t)
			look.spot(mid / 2.0 + Vector2(-60, 0), 190.0, 0.95 * up)
			look.spot(mid / 2.0 + Vector2(60, 0), 190.0, 0.95 * up)
			if t < ARMS + 1.2:
				_kick(1.4 * up)
		run.queue_redraw()
		floor_.queue_redraw()

	## THE WATER RUNNING OFF HIS TENTACLES as they come: threads of it falling from all along them, thick at first and thinner; white where they
	## break the water, and where it lands.
	func _draw_run() -> void:
		var k := arms_k()
		if k < 0 or not J.has("arms"):
			return
		var foam := Color("#c4cec4")
		var pale := Color("#8e9c92")
		var dark := Color("#5a6a60")
		var wet := 1.0 - _e(ARMS + 1.1, OVER, t)
		for n in 2:
			var S: Array = J["arms"]["spine"][n]
			var L: Array = S[clampi(k, 0, S.size() - 1)]
			var root := Vector2(-64.0 if n == 0 else 64.0, 74.0)
			for i in 46:
				var per := 0.42 + 0.3 * _h(i, 3 + n)
				var ph := t / per + _h(i, 5 + n)
				var f := ph - floorf(ph)
				if _h(i, int(floorf(ph)) * 7 + n) > 0.25 + 0.7 * wet:
					continue
				var u := (0.12 + 0.86 * _h(i, int(floorf(ph)) * 3 + n + 60)) * (L.size() - 1)
				var a: Array = L[floori(u)]
				var b: Array = L[mini(floori(u) + 1, L.size() - 1)]
				var fr := u - floorf(u)
				var q := Vector2(lerpf(a[0], b[0], fr), lerpf(a[1], b[1], fr))
				var hi := lerpf(a[2], b[2], fr)
				if hi < 8.0:
					continue
				q.x += (_h(i, 9) - 0.5) * 16.0 * (1.0 - u / L.size())
				# (it lets go of the underside, and falls faster and faster)
				var fall := 6.0 + 260.0 * per * per * f * f
				var long := (5.0 + 22.0 * f) * (0.5 + 0.8 * wet)
				if fall < hi:
					var top := maxf(0.0, fall - long)
					run.draw_rect(Rect2((Vector2(q.x, q.y + top)).round() * 2.0, Vector2(2, roundf(minf(fall, hi) - top) * 2.0)), pale if i % 3 else foam)
				elif fall < hi + 26.0:
					var sp := (fall - hi) / 26.0
					for d in [-1.0, 1.0]:
						run.draw_rect(Rect2((Vector2(q.x + d * (2.0 + 6.0 * sp), q.y + hi - 5.0 * sin(sp * PI))).round() * 2.0, Vector2(2, 2)), pale)
			# (the water heaped and broken round where it comes up)
			var heave := _e(ARMS, ARMS + 0.35, t) * lerpf(0.35, 1.0, wet)
			for i in 58:
				var ang := TAU * i / 58.0 + 0.2 * _h(i, 31)
				var r := (17.0 + 13.0 * _h(i + int(t * 9.0) * 61, 32 + n)) * heave
				var q := root + Vector2(cos(ang) * r * 1.35, sin(ang) * r * 0.5 + 1.0)
				if sin(ang) < -0.35:
					continue
				var c: Color = [foam, pale, dark][int(_h(i, 33) * 2.99)]
				run.draw_rect(Rect2(q.round() * 2.0, Vector2(2.0 + 4.0 * roundf(_h(i, 34)), 2)), c)

	static func _oval(at: Vector2, r: Vector2, n := 48) -> PackedVector2Array:
		var out := PackedVector2Array()
		for i in n + 1:
			out.append((at + Vector2(cos(TAU * i / n) * r.x, sin(TAU * i / n) * r.y)) * 2.0)
		return out

	func _ring(at: Vector2, r: float, col: Color) -> void:
		if col.a > 0.01 and r > 1.0:
			# (on the water alone: what of it would lie on the stone is not drawn)
			var pts := _oval(at, Vector2(r, r * 0.44), 64)
			for i in pts.size() - 1:
				var p := pts[i]
				# (broken, as a ring on black water is: seen where it catches the dusk)
				if (p.y < -2.0 or p.y > 250.0 or absf(p.x) > 386.0) and _h(i / 2, int(at.x) + 7) < 0.66:
					floor_.draw_line(p, pts[i + 1], Color(col, col.a * (0.35 + 0.65 * _h(i / 3, int(at.y) + 9))), 2.0)

	func _draw_floor() -> void:
		# --- the rings, from nowhere; and round his tentacles as they come ---
		for at in RINGS:
			for k in 2:
				var s: float = t - float(at) - 0.22 * k
				if s > 0.0 and s < 2.4:
					_ring(Vector2(-58, -64), 118.0 * sqrt(s), Color(0.78, 0.84, 0.72, 0.75 * (1.0 - s / 2.4)))
		for n in 2:
			for k in 4:
				var s := t - ARMS - 0.05 * n - 0.32 * k
				if s > 0.0 and s < 1.3:
					_ring((mid - base) / 2.0 + Vector2(-64.0 if n == 0 else 64.0, 74.0), 22.0 + 80.0 * sqrt(s), Color(0.78, 0.84, 0.72, 0.6 * (1.0 - s / 1.3)))
		# --- his eye's light on the stone, and the hero's shadow in it, long, down the stone, away from his eye ---
		var o := opened() * (1.0 - _e(ARMS + 0.6, OVER, t))
		if o > 0.0:
			var foot: Vector2 = m.mgr.hero.position - base
			for k in 7:
				var r := Vector2(150 - 19 * k, 44 - 6 * k)
				var pts := PackedVector2Array()
				for i in 25:
					pts.append((Vector2(cos(PI * i / 24.0) * r.x - 13.0, sin(PI * i / 24.0) * r.y + 1.0)) * 2.0)
				floor_.draw_colored_polygon(pts, Color(1.0, 0.24, 0.5, 0.034 * o))
			for k in 3:
				var w := (5.0 - k) * 2.0
				var e := Vector2(20.0, 116.0 - 10.0 * k)
				floor_.draw_colored_polygon(PackedVector2Array([foot + Vector2(-w, -4), foot + Vector2(w, -4), foot + e + Vector2(w * 3.0, -14), foot + e + Vector2(w * 1.5, 0),
					foot + e + Vector2(-w * 1.5, 0), foot + e + Vector2(-w * 3.0, -14)]), Color(0.02, 0.015, 0.05, 0.3 * o))

	## (where the camera looks, world units, and how close)
	func view(V: Vector2) -> Array:
		# (a screen of another shape: as close as this one's 1266 by 585 has it)
		var k := minf(V.x / 1266.0, V.y / 585.0)
		# (the stone and the water round it, a little closer as the light stops under the hero)
		var a := _e(SWEEP[-1][0] - 0.5, SWEEP[-1][0] + 0.6, t)
		var at := Vector2(0, 40).lerp(Vector2(0, 40), a)
		var z := lerpf(1.2, 1.5, a)
		a = _e(CLOSE[0], CLOSE[1], t)
		at = at.lerp(Vector2(0, -63), a)
		z = lerpf(z, 1.9, a)
		# (back to where his fight has it)
		a = _e(ARMS - 0.1, ARMS + 1.15, t)
		at = at.lerp(Vector2(0, -132), a)
		z = lerpf(z, 0.86, a)
		return [base + at, z * k]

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
