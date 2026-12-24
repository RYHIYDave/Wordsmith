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
const Art := preload("res://scripts/act1/colossus_art.gd")
const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
## (him painted again, act1/eye_anew.gd: the same frames, his new flesh)
const Anew := preload("res://scripts/act1/eye_anew.gd")
const Giant := preload("res://scripts/act1/eye_giant.gd")

const LINE := "You are seen."
const NAME := "The Drowned Eye"

# --- ITS TIMES, seconds from the first step onto the stone ---
const HUSH := 0.8
const RINGS := [0.15, 0.5]
## (the light: where it is, by the clock: seconds, tiles across the stone, tiles onto it; it goes out from OUT[0] to OUT[1])
const LIGHT := [0.3, 3.2]
const SWEEP := [[0.3, 0.6, -5.0], [1.0, 5.6, -1.2], [1.15, 5.7, -1.1], [1.5, 3.9, 0.9], [1.62, 3.9, 1.0], [2.3, 8.5, 2.7]]
const OUT := [3.05, 3.2]
const CLOSE := [3.05, 3.75]
const OPEN := [3.55, 4.05]
const FAR := [4.1, 4.3]
const JERK := [4.5, 4.58]
const BACK := [4.7, 5.2]
const SLIT := [5.25, 5.5]
const SAY := 5.25
const ARMS := 6.5
## (his line is there till LOOK_END, for a second and a half, and its fading over before his tentacles are as high as it stands)
const LOOK_END := 6.95
## (the tentacles: RISE of eye_scene.ts, frames at 30 a second: up, hung, back into their stand)
const HANG := 47.0 / 30.0
const OVER := ARMS + 73.0 / 30.0

const MARK := Vector2(8.5, 2.5)
## (from when to when he looks about him down the stone, at the light under him, his back to the water; then round, to his eye)
const ROUND := [2.35, 5.0]

const ENTRANCE := {
	"switch": "EYE_INTRO",
	"walk": {"to": "mark", "until": 2.3},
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
		{"t": ARMS + 0.2, "do": "own", "fn": "his_name"},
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
	for k in Anew.scene_pictures(PICTURES):
		var p := Anew.scene_dir() + str(k) + ".png"
		if ResourceLoader.exists(p) and ResourceLoader.load_threaded_get_status(p) == ResourceLoader.THREAD_LOAD_INVALID_RESOURCE:
			ResourceLoader.load_threaded_request(p)


## THE SCENE MADE READY while the mist hides the crossing to the stone (act1/stone.gd _carry): laid out, and all of it drawn once behind the
## mist, so that nothing is read or made at the hero's first step.
static func ready_up(m, S: Vector2) -> void:
	if READ_AHEAD and scene_of(m) == null:
		_make(m, S)


static func _make(m, S: Vector2):
	if not ResourceLoader.exists(Anew.scene_dir() + "eye.png") or m.mgr.main == null or m.mgr.main.look == null:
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


## Always this one of his three. Its slip stands in the water under his eye, between him and the hero: where neither tentacle comes.
static func his_line(c, _b) -> void:
	var sc = scene_of(c.m)
	if sc == null:
		return
	c.m.call_line(LINE, LOOK_END - SAY)
	var at: Vector2 = (sc.mid - c.m.position) / 2.0 + Vector2(7.0, 50.0)
	c._line_at = at
	c.m._say_kept = {"frame": c.m._said_frame, "at": {"x": at.x, "y": at.y, "tail": false}}


## His name alone, without the words he carries: with them it runs from edge to edge, over the hero.
static func his_name(c, _b) -> void:
	if c.main != null:
		c.main.boss_card(NAME, 2.0)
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
// (how near a crack of the stone p is that lets light out: 1 in the middle of it, 0 at `wide` of a slab from it. Only the wide joints do, and a
// few of the old cracks; the rest are choked)
float crack(vec2 p, float wide) {
	vec2 s = joint0 + vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5 / 0.62;
	vec2 i = floor(s);
	vec2 f = s - i;
	// (each side of a slab its own; and the way it gapes changes along it)
	vec2 o = vec2(h1(i.x * 3.1 + i.y * 17.7), h1(i.x * 23.3 + i.y * 5.3 + 7.0));
	vec2 g = vec2(n1(s.y * 2.3 + i.x * 9.1), n1(s.x * 2.3 + i.y * 13.7));
	vec2 w = smoothstep(vec2(0.42), vec2(1.0), o) * (0.35 + 1.1 * g);
	vec2 d = min(abs(f - 0.035), 1.035 - f) / max(w, vec2(0.001));
	float k = min(d.x, d.y);
	ivec2 g_ = ivec2(i), sl = textureSize(slabs, 0);
	float a = g_.x >= 0 && g_.y >= 0 && g_.x < sl.x && g_.y < sl.y ? texelFetch(slabs, g_, 0).r : 0.0;
	if (a >= 0.0 && h1(i.x * 7.7 + i.y * 31.3) > 0.62) {
		k = min(k, (abs((f.x - 0.5) * sin(a) - (f.y - 0.5) * cos(a) + 0.08 * sin(f.x * 9.0 + f.y * 7.0)) + 0.008) / (0.35 + 0.5 * n1(f.x * 5.0 + i.y)));
	}
	return clamp(1.0 - k / wide, 0.0, 1.0);
}
void fragment() {
	vec2 p = floor(at);
	float by = (B[(int(p.y) & 3) * 4 + (int(p.x) & 3)] + 0.5) / 16.0 - 0.5;
	vec2 q = p - light;
	vec3 c = vec3(0.0);
	float a = gloom;
	vec3 white = vec3(1.0, 0.95, 0.80);
	vec3 gold = vec3(0.90, 0.66, 0.36);
	vec3 rust = vec3(0.60, 0.29, 0.20);
	vec3 plum = vec3(0.27, 0.10, 0.17);
	if (!on_stone(p)) {
		// (weed and mud in the water, drifting; long strands of it, and clots)
		float weed = n2(vec2(p.x * 0.055 + 1.6 * sin(p.y * 0.035 + clock * 0.7) + clock * 0.16, p.y * 0.021 + 4.0));
		weed = max(weed, 0.93 * n2(vec2(p.x * 0.021 - clock * 0.22, p.y * 0.06 + 40.0)));
		float clear = 1.0 - smoothstep(0.52, 0.74, weed + by * 0.05);
		// (the same light, seen dim through green water)
		if (strong > 0.0) {
			q.x += 9.0 * sin(p.y * 0.07 + clock * 1.9);
			float l = exp(-dot(q / vec2(118.0, 60.0), q / vec2(118.0, 60.0))) * strong;
			l *= 0.35 + 0.65 * clear;
			l = floor(l * 7.0 + by * 0.9 + 0.5) / 7.0;
			c += mix(vec3(0.10, 0.19, 0.12), vec3(0.42, 0.47, 0.25), l) * l;
		}
		// (HIS EYE'S LIGHT, in folds: a few broad slow ones, hanging down through the water from his eye toward the stone, each with an edge)
		if (eyed > 0.0) {
			vec2 e = (p - eye) / vec2(235.0, 150.0);
			float near = clamp(1.0 - length(e), 0.0, 1.0);
			float bend = p.x * 0.0155 + 0.9 * sin(p.y * 0.013 + clock * 0.55) + 0.35 * sin(p.y * 0.041 - clock * 0.8);
			float fold = 0.5 + 0.5 * sin(bend * 2.4 + 1.3 * n1(p.y * 0.012 + clock * 0.2 + 5.0));
			float edge = 0.5 + 0.5 * sin(bend * 2.4 + 1.3 * n1(p.y * 0.012 + clock * 0.2 + 5.0) + 0.55);
			float v = near * (0.25 + 1.25 * smoothstep(0.35, 0.9, fold)) * eyed * (0.22 + 0.78 * clear);
			v = floor(v * 6.0 + by * 0.8 + 0.5) / 6.0;
			vec3 f = v > 0.8 ? vec3(0.72, 0.27, 0.31) : v > 0.6 ? vec3(0.50, 0.14, 0.24) : v > 0.4 ? vec3(0.33, 0.085, 0.185) : v > 0.2 ? vec3(0.19, 0.05, 0.13) : v > 0.0 ? vec3(0.09, 0.025, 0.07) : vec3(0.0);
			c += f;
			// (where a fold turns over, its rim)
			if (edge > 0.93 && fold < edge && near * eyed * clear > 0.34 + by * 0.2) { c += vec3(0.30, 0.13, 0.13); }
			a = max(a, 0.55 * min(1.0, near * 2.0) * eyed * (1.0 - clear));
		}
	} else {
		// THE LIGHT FROM BELOW: strongest in one place no wider than his eye, and gone three or four tiles from it. The slabs keep their stone
		float core = exp(-dot(q / vec2(58.0, 31.0), q / vec2(58.0, 31.0)));
		float wide = clamp(1.0 - length(q / vec2(178.0, 96.0)), 0.0, 1.0);
		float l = (0.70 * core + 0.72 * wide * wide * (3.0 - 2.0 * wide)) * strong;
		// (and dying toward the stone's rim, raggedly, not cut off at it)
		l *= 0.35 + 0.65 * smoothstep(2.0, 30.0, p.y + 14.0 * n1(p.x * 0.06));
		if (l > 0.01) {
			a = max(gloom, 0.28 * smoothstep(0.1, 0.7, l));
			float k = crack(p, 0.055 + 0.10 * l);
			float v = k * (0.35 + 0.9 * l) * smoothstep(0.02, 0.35, l) * (0.8 + 0.35 * n2(vec2(p.x * 0.05, p.y * 0.05 - clock * 1.3)));
			// (each lit joint warms the edge of the slab beside it)
			float warm = crack(p, 0.42) * l * 1.35;
			warm = floor(warm * 5.0 + by * 0.9 + 0.35) / 5.0;
			c = plum * min(1.0, warm * 1.5) + rust * 0.8 * smoothstep(0.2, 0.8, warm);
			c = v > 0.60 ? white : v > 0.36 ? gold : v > 0.16 ? rust : v > 0.07 ? max(c, plum) : c;
			// (and stands up out of the widest in the damp air: steam in it, rising)
			float up = 0.0;
			for (int i = 1; i < 13; i++) { up += crack(p + vec2(0.0, float(i) * 4.0), 0.045) * (1.0 - float(i) / 13.0); }
			up *= l * l * (0.25 + 1.3 * smoothstep(0.35, 0.75, n2(vec2(p.x * 0.07 + 0.5 * sin(clock + p.y * 0.05), p.y * 0.035 + clock * 1.1))));
			up = floor(up * 2.6 + by * 0.9 + 0.4) / 6.0;
			c += gold * clamp(up, 0.0, 0.5);
		}
		// (his eye's light on the stone's edge, broken as water breaks it)
		if (eyed > 0.0) {
			float e = clamp(1.0 - length((p - vec2(eye.x, 0.0)) / vec2(300.0, 92.0)), 0.0, 1.0) * eyed;
			float net = abs(sin(p.x * 0.035 + 1.7 * sin(p.y * 0.05 + clock * 0.6)) + sin(p.y * 0.075 + 1.4 * sin(p.x * 0.028 - clock * 0.5)));
			e *= 0.45 + 0.9 * (1.0 - smoothstep(0.0, 0.5, net));
			e = floor(e * 5.0 + by * 0.9 + 0.4) / 5.0;
			c += vec3(0.24, 0.05, 0.14) * max(e, 0.0);
		}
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
		J = JSON.parse_string(FileAccess.get_file_as_string(Anew.scene_dir() + "eye.json"))
		for k in Anew.scene_pictures(PICTURES):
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
		# (over his fight's own lurk, which lies on the floor's marks: or his eye would go dim in one frame as that comes up)
		him.position = Vector2(mid.x, base.y - 8.0)
		look.stands.add_child(him)
		var under := Node2D.new()
		under.position = mid - him.position
		him.add_child(under)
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
			s.texture = tex.get(k)
			s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			s.region_enabled = true
			s.scale = Vector2.ONE * 2.0 / float(J["sheets"][k]["per"])
			s.visible = false
			(under if k in ["jaws", "eye"] else arms).add_child(s)
			spr[k] = s
		run = Node2D.new()
		run.draw.connect(_draw_run)
		arms.add_child(run)
		# --- the light from under him, on the hero's boots ---
		lamp = Sprite2D.new()
		lamp.material = _under()
		lamp.centered = false
		lamp.visible = false
		look.stands.add_child(lamp)
		_set_out()

	func _exit_tree() -> void:
		_let_go()

	static func _read(k: String) -> Texture2D:
		var p := Anew.scene_dir() + k + ".png"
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
		if Anew.EYE_ANEW:
			# (his fire is gold now, not rose: its folds in the water with it)
			for q in [["vec3(0.72, 0.27, 0.31)", "vec3(0.74, 0.42, 0.16)"], ["vec3(0.50, 0.14, 0.24)", "vec3(0.50, 0.24, 0.09)"], ["vec3(0.33, 0.085, 0.185)", "vec3(0.31, 0.135, 0.06)"],
					["vec3(0.19, 0.05, 0.13)", "vec3(0.17, 0.075, 0.05)"], ["vec3(0.09, 0.025, 0.07)", "vec3(0.075, 0.035, 0.035)"], ["vec3(0.30, 0.13, 0.13)", "vec3(0.34, 0.22, 0.08)"], ["vec3(0.24, 0.05, 0.14)", "vec3(0.24, 0.12, 0.03)"]]:
				sh.code = sh.code.replace(q[0], q[1])
		var mt := ShaderMaterial.new()
		mt.shader = sh
		mt.set_shader_parameter("slabs", ImageTexture.create_from_image(img))
		mt.set_shader_parameter("joint0", w / 0.62 - from)
		mt.set_shader_parameter("stone", Vector2(float(F.STONE["w"]) * 11.31 * 2.0, float(F.STONE["d"]) * 11.31 * 2.0))
		mt.set_shader_parameter("eye", mid - base + EYE_AT)
		return mt

	func _under() -> ShaderMaterial:
		var sh := Shader.new()
		sh.code = """shader_type canvas_item;
render_mode blend_premul_alpha, unshaded;
uniform float lit = 0.0;
uniform float side = 0.0;
varying vec2 at;
void vertex() { at = VERTEX * mat2(MODEL_MATRIX[0].xy, MODEL_MATRIX[1].xy); }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	// (how high on him, world units over his feet: 0 to 90; a crease or a plate that faces down catches it)
	float h = clamp(-at.y / 84.0, 0.0, 1.0);
	float below = texture(TEXTURE, UV + vec2(0.0, 2.0 * TEXTURE_PIXEL_SIZE.y)).a;
	float beside = texture(TEXTURE, UV + vec2(2.0 * sign(side + 0.001) * TEXTURE_PIXEL_SIZE.x, 0.0)).a;
	float rim = max(1.0 - below, (1.0 - beside) * abs(side));
	float warm = lit * (0.75 * pow(1.0 - h, 2.2) + 0.5 * rim * (1.0 - 0.6 * h));
	float dark = lit * 0.78 * smoothstep(0.16, 0.62, h) * (1.0 - 0.8 * rim);
	warm = floor(warm * 6.0 + 0.5) / 6.0;
	dark = floor(dark * 6.0 + 0.5) / 6.0;
	COLOR = step(0.5, c.a) * vec4(vec3(0.95, 0.62, 0.30) * warm * (0.35 + 0.65 * c.rgb) + vec3(0.03, 0.02, 0.05) * dark, dark);
}
"""
		var mt := ShaderMaterial.new()
		mt.shader = sh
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
		# (his line down by LOOK_END, however long its voice runs on: the tentacles come where it stands)
		if t > SAY + 0.3 and m._said_t > 0.0:
			m._said_t = minf(m._said_t, maxf(0.0, LOOK_END - t))
		_set_out()
		if t >= CLOSE[0]:
			# (his fight's own, read in behind the scene)
			if Anew.EYE_ANEW:
				Giant.want(["rise", "stand"])
			for k in ([] if Anew.EYE_ANEW else ["lurk", "a3.stand", "a4.stand"]):
				Art.has(k, 0)
		if t >= ARMS + 0.5:
			_lurk()

	## The place's sounds now and then held off while it is on.
	func _quiet() -> void:
		for a in m.mgr.sfx._amb:
			a["left"] = maxf(float(a["left"]), 1.5)

	## HIS FIGHT'S OWN LURK under his eye here, at the same frame: his fight begun and past its waking, not stepped (he waits), its tentacles
	## not yet up.
	func _lurk() -> void:
		# (once its pictures are in: till then his fight would draw a plain round of pink where his eye is)
		if not Anew.EYE_ANEW and not Art.has("lurk", 0) and t < OVER - 0.12:
			return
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
		var lit := Vector2((w.x - float(F.STONE["w"]) / 2.0) * 45.25, w.y * 22.63)
		var back := _e(ARMS + HANG, OVER, t)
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
		# (THE HERO, LIT FROM UNDER HIM: his own picture again over him, warm at the boots and on the side the light is, dark above: his own shadow thrown up him)
		var off: Vector2 = lit - (hero.position - base)
		var on_him: float = s * clampf(1.0 - Vector2(off.x, off.y * 1.8).length() / 210.0, 0.0, 1.0)
		var hs: Sprite2D = hero._sprite
		lamp.visible = on_him > 0.0 and hs.texture != null and not hs.region_enabled
		if lamp.visible:
			# (a packed picture is places in a list: ink.gd)
			preload("res://scripts/ink.gd").wear(lamp, hs.texture)
			lamp.offset = hs.offset
			lamp.scale = hs.scale
			lamp.position = hero.position + Vector2(0, 0.5)
			lamp.centered = hs.centered
			lamp.material.set_shader_parameter("lit", on_him)
			lamp.material.set_shader_parameter("side", clampf(off.x / 90.0, -1.0, 1.0))
		# --- his eye, and his jaws under the water behind it ---
		spr["eye"].visible = t >= OPEN[0] - 0.05
		# (his new body has no jaws to be seen under the water: act1/eye_giant.gd)
		spr["jaws"].visible = spr["eye"].visible and not Anew.EYE_ANEW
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
			var see := _e(OPEN[0] - 0.05, OPEN[0] + 0.1, t) * (1.0 - _e(OVER - 0.6, OVER - 0.1, t))
			# (seen from close it burns brighter than from where his fight has it: and is as his fight has it by the end)
			var hot := lerpf(1.0, 1.25 + 0.75 * shut, 1.0 - _e(ARMS + 0.2, ARMS + HANG, t))
			spr["eye"].modulate = Color(hot, lerpf(1.0, hot, 0.5), lerpf(1.0, hot, 0.25), see)
			spr["jaws"].modulate.a = _e(OPEN[1], BACK[0], t) * (1.0 if not m.h2.a1.has("fight") or m.h2.a1["fight"].mode == "idle" else 0.0)
			look.spot((mid + EYE_AT) / 2.0, 260.0, see)
			look.spot((mid + EYE_AT) / 2.0, 120.0, see)
			look.spot(mid / 2.0 + Vector2(0, -50), 170.0, 0.8 * spr["jaws"].modulate.a)
			look.spot(hero.position / 2.0 + Vector2(0, -14), 70.0, 0.6 * see)
		# --- his tentacles ---
		var k := arms_k()
		for n in 2:
			var a: Sprite2D = spr["arm%d" % n]
			a.visible = k >= 0 and not Anew.EYE_ANEW
			if a.visible:
				_frame("arm%d" % n, k)
				var wet := lerpf(1.3, 1.0, _e(ARMS + HANG, OVER - 0.1, t))
				a.modulate = Color(wet, wet, wet)
		if k >= 0:
			var up := _e(ARMS, ARMS + 0.8, t)
			look.spot(mid / 2.0 + Vector2(-60, 0), 190.0, 0.95 * up)
			look.spot(mid / 2.0 + Vector2(60, 0), 190.0, 0.95 * up)
			if t < ARMS + 1.2:
				_kick(1.4 * up)
		run.queue_redraw()
		floor_.queue_redraw()

	## Where the underside of tentacle `n` is, `u` of the way along it, at frame `k`: game pixels from his middle at the water, and how high.
	func _under_at(n: int, k: int, u: float) -> Vector3:
		if Anew.EYE_ANEW:
			var P: Array = Giant._curve(Giant.rearing(n, k / 30.0), 24)
			var q := clampf(u, 0.0, 1.0) * 23.0
			var w: Vector3 = (P[floori(q)] as Vector3).lerp(P[mini(floori(q) + 1, 23)], q - floorf(q))
			var at := Giant.on(w) - Giant.on(Giant.W(F.HIS_PLACE.x, F.HIS_PLACE.y))
			var r := 20.0 * pow(1.0 - u, 0.8)
			return Vector3(at.x, at.y + r * 0.55, w.y * Giant.C30 - r * 0.5)
		var S: Array = J["arms"]["spine"][n]
		var L: Array = S[clampi(k, 0, S.size() - 1)]
		var f := clampf(u, 0.0, 1.0) * (L.size() - 1)
		var a: Array = L[floori(f)]
		var b: Array = L[mini(floori(f) + 1, L.size() - 1)]
		var fr := f - floorf(f)
		var thick := 22.0 * pow(1.0 - u, 1.2)
		return Vector3(lerpf(a[0], b[0], fr), lerpf(a[1], b[1], fr) + thick * 0.55, lerpf(a[2], b[2], fr) - thick * 0.5)

	const W_BODY := [Color("#1d2a26"), Color("#2b3b34"), Color("#3e5046")]
	const W_EDGE := [Color("#6f8578"), Color("#a9bbaa")]
	const PULL := 330.0

	## THE WATER THEY BRING UP: at first broad sheets hanging off them, that tear and fall; then strings; then drops. Each let go at its own time, falling
	## as water falls; dull, only its edges bright; a ring where it lands.
	func _draw_run() -> void:
		if arms_k() < 0 or (not J.has("arms") and not Anew.EYE_ANEW):
			return
		var now := t - ARMS
		if Anew.EYE_ANEW:
			var hw := F.world_to_stone(stone, m.mgr.hero.world.x, m.mgr.hero.world.y)
			Giant.draw_rearing(run, now, Giant.on(Giant.W(hw.x, hw.y)))
		for n in 2:
			for i in 74:
				# (when it is let go; what it is, by when that is)
				var born := 0.08 + 0.05 * n + 2.0 * pow((i + _h(i, 3 + n)) / 74.0, 1.35)
				var age := now - born
				if age < 0.0:
					continue
				var late := clampf((born - 0.55) / 0.75, 0.0, 1.0)
				var u := 0.16 + 0.8 * _h(i, 5 + n)
				var from := _under_at(n, roundi(born * 30.0), u)
				if from.z < 12.0:
					continue
				var wide := roundi(lerpf(7.0 + 11.0 * _h(i, 7), 1.0, minf(1.0, late * 1.6)))
				# (it hangs on for as long as it is long, stretching, before its top tears away)
				var hold := lerpf(0.34 + 0.2 * _h(i, 8), 0.05, late)
				var head := 0.5 * PULL * age * age + 26.0 * age
				var tail := 0.5 * PULL * maxf(0.0, age - hold) * maxf(0.0, age - hold)
				var land := sqrt(2.0 * from.z / PULL)
				if tail > from.z:
					_landed(Vector2(from.x, from.y + from.z), age - land - hold, wide, i + n * 80)
					continue
				# (it hangs from all along so much of the underside; where the tentacle stands upright it runs down it)
				var now_k := arms_k() if age < hold else roundi((born + hold) * 30.0)
				var way := _under_at(n, now_k, u + 0.03) - _under_at(n, now_k, u - 0.03)
				var flat := clampf(absf(way.x) / maxf(1.0, Vector2(way.x, way.y).length()), 0.0, 1.0)
				for q in wide:
					# (torn at both ends, and into tongues as it falls)
					var o := q - (wide - 1) / 2.0
					var top := _under_at(n, now_k, u + o * flat * 0.0042 * signf(way.x + 0.001))
					var x := roundf(top.x + o * (1.0 - flat) * 0.7)
					var tongue := 0.5 + 0.5 * sin(q * 0.95 + i * 2.1) * sin(q * 0.41 + i)
					var y0 := tail + (14.0 * tongue * minf(1.0, (age - hold) * 4.0) if age > hold else 0.0)
					var y1 := minf(top.z, head * (0.35 + 0.65 * tongue) * (1.0 - 0.35 * absf(o) / maxf(1.0, wide * 0.5)))
					if y1 - y0 < 2.0:
						continue
					var edge := q == 0 or q == wide - 1
					var col: Color = W_BODY[int(clampf(tongue * 2.0 + 0.6 * _h(i, 12), 0.0, 2.0))]
					if wide <= 2:
						col = W_EDGE[0] if i % 3 == 0 else W_BODY[2]
					elif edge:
						col = W_BODY[2]
					var hole := (age - hold * 0.45) * 90.0 * (0.62 - tongue)
					var cy := lerpf(y0, y1, 0.42 + 0.2 * _h(i, 15))
					if hole > 1.5 and y1 - y0 > 12.0:
						# (a hole through it, growing; its lower lip bright)
						var h0 := maxf(y0, cy - hole)
						var h1 := minf(y1, cy + hole)
						run.draw_rect(Rect2(Vector2(x, roundf(top.y + y0)) * 2.0, Vector2(2, roundf(h0 - y0) * 2.0)), col)
						run.draw_rect(Rect2(Vector2(x, roundf(top.y + h1)) * 2.0, Vector2(2, roundf(y1 - h1) * 2.0)), col)
						run.draw_rect(Rect2(Vector2(x, roundf(top.y + h1)) * 2.0, Vector2(2, 2)), W_EDGE[0])
					else:
						run.draw_rect(Rect2(Vector2(x, roundf(top.y + y0)) * 2.0, Vector2(2, roundf(y1 - y0) * 2.0)), col)
					# (its lip, where it breaks into the air)
					run.draw_rect(Rect2(Vector2(x, roundf(top.y + y1) - 1.0) * 2.0, Vector2(2, 4 if tongue > 0.7 else 2)), W_EDGE[1] if tongue > 0.6 else W_EDGE[0])
				if head > from.z:
					_landed(Vector2(from.x, from.y + from.z), age - land, wide, i + n * 80)
			# (the water shouldered aside round its root: heaped, dark, its lip bright where it turns over)
			var heave := _e(0.0, 0.3, now) * (1.0 - 0.8 * _e(1.1, OVER - ARMS, now))
			var root := Vector2(-64.0 if n == 0 else 64.0, 74.0)
			for i in 72:
				var ang := PI * (i / 71.0 * 1.3 - 0.15)
				var wob := 0.5 + 0.5 * sin(ang * 5.0 + t * 5.0 + n * 2.0) * sin(ang * 11.0 - t * 3.0)
				var r := (17.0 + 5.0 * wob) * heave
				var q := (root + Vector2(cos(ang) * r * 1.35, sin(ang) * r * 0.5)).round()
				var hi := roundf((1.0 + 2.6 * wob) * heave)
				run.draw_rect(Rect2((q - Vector2(0, hi)) * 2.0, Vector2(4, hi * 2.0)), W_BODY[int(wob * 2.0)])
				if wob > 0.45 and heave > 0.2 and _h(i, int(t * 8.0)) > 0.25:
					run.draw_rect(Rect2((q - Vector2(0, hi)) * 2.0, Vector2(4, 2)), W_EDGE[1] if wob > 0.75 else W_EDGE[0])

	## Where it lands: a low crown for a moment, and a ring going out.
	func _landed(q: Vector2, s: float, wide: int, seed_: int) -> void:
		if s < 0.0 or s > 0.75 or (q.y > 74.0 + 14.0):
			return
		if s < 0.2:
			for d in [-1.0, 1.0]:
				var o: Vector2 = Vector2(d * (wide * 0.5 + 30.0 * s), -(3.0 + wide * 0.35) * sin(s / 0.2 * PI))
				run.draw_rect(Rect2((q + o).round() * 2.0, Vector2(2, 2)), W_EDGE[1])
		if wide < 2 and seed_ % 2:
			return
		var r := 2.0 + wide * 0.4 + 22.0 * sqrt(s)
		var a := 0.6 * (1.0 - s / 0.75)
		for i in 26:
			if _h(i, seed_) > 0.3:
				var ang := TAU * i / 26.0
				run.draw_rect(Rect2((q + Vector2(cos(ang) * r, sin(ang) * r * 0.42)).round() * 2.0, Vector2(4, 2)), Color(W_EDGE[0], a))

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
					_ring((mid - base) / 2.0 + Vector2(-64.0 if n == 0 else 64.0, 74.0), 22.0 + 80.0 * sqrt(s), Color(0.78, 0.84, 0.72, 0.4 * (1.0 - s / 1.3)))
		# --- what his eye's light throws down the stone: the hero's shadow, and his tentacles' as they stand up before it ---
		var o := opened() * (1.0 - _e(ARMS + HANG, OVER, t))
		if o > 0.0:
			var foot: Vector2 = m.mgr.hero.position - base
			for k in 3:
				var w := (5.0 - k) * 2.0
				var e := Vector2(20.0, 116.0 - 10.0 * k)
				floor_.draw_colored_polygon(PackedVector2Array([foot + Vector2(-w, -4), foot + Vector2(w, -4), foot + e + Vector2(w * 3.0, -14), foot + e + Vector2(w * 1.5, 0),
					foot + e + Vector2(-w * 1.5, 0), foot + e + Vector2(-w * 3.0, -14)]), Color(0.02, 0.015, 0.05, 0.3 * o))
			var up := _e(ARMS + 0.15, ARMS + 1.0, t)
			if up > 0.0:
				for n in 2:
					var d := -1.0 if n == 0 else 1.0
					var x := d * 128.0
					for k in 2:
						var g := 6.0 * k
						floor_.draw_colored_polygon(PackedVector2Array([Vector2(x - 40 + g, 4), Vector2(x + 40 - g, 4), Vector2(x + 40 - g + d * 96.0 * up, 4 + (176.0 - g) * up),
							Vector2(x + d * 90.0 * up, 4 + (196.0 - g) * up), Vector2(x - 34 + g + d * 72.0 * up, 4 + (170.0 - g) * up)]), Color(0.02, 0.015, 0.05, 0.27 * o * up))
		# --- dust in the light that comes up out of the stone ---
		var s := light_on()
		if s > 0.0:
			var lw := light_at()
			var c := Vector2((lw.x - float(F.STONE["w"]) / 2.0) * 45.25, lw.y * 22.63)
			for i in 34:
				var per := 1.1 + 1.2 * _h(i, 41)
				var ph := t / per + _h(i, 42)
				var f := ph - floorf(ph)
				var j := int(floorf(ph))
				var q := c + Vector2((_h(i, j + 43) + _h(i, j + 44) - 1.0) * 120.0 + 7.0 * sin(f * 5.0 + i), (_h(i, j + 45) - 0.5) * 70.0 - 52.0 * f)
				if q.y + 52.0 * f < 8.0:
					continue
				floor_.draw_rect(Rect2((q / 2.0).round() * 2.0, Vector2(2, 2)), Color(0.98, 0.82, 0.55, 0.75 * s * sin(f * PI)))

	## (where the camera looks, world units, and how close)
	func view(V: Vector2) -> Array:
		# (a screen of another shape: as close as this one's 1266 by 585 has it)
		var k := minf(V.x / 1266.0, V.y / 585.0)
		# (the stone and the water round it, a little closer as the light stops under the hero)
		var a := _e(SWEEP[-1][0] - 0.5, SWEEP[-1][0] + 0.6, t)
		# (lower at first: the slower heroes are still at the stone's near edge)
		var at := Vector2(0, lerpf(78.0, 40.0, _e(0.6, 1.7, t))).lerp(Vector2(0, 30), a)
		var z := lerpf(1.2, 1.7, a)
		a = _e(CLOSE[0], CLOSE[1], t)
		at = at.lerp(Vector2(0, -55), a)
		z = lerpf(z, 1.82, a)
		# (back to where his fight has it)
		a = _e(ARMS + 0.2, ARMS + 0.98, t)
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
