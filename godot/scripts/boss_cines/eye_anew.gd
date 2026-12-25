## THE DROWNED EYE COMES IN AS HE FIGHTS (floor 10, with HE EATS THE FLOOR, act1/eye_feast.gd), for boss_cine.gd: the scene of boss_cines/eye.gd, IT IS
## LOOKING FOR YOU, with his new fight's own body in it. Behind EYE_ANEW_INTRO, off: with `--newfights`, or `--eyeanewintro=1`. Begun by his new
## rules, act1/eye_feast_boss.gd, at the hero's first step onto the stone.
##   THE WATER goes still. A GLOW comes in it from one side, goes round the far side of the stone (never under it) and stops behind it. In the glow its bright heart;
##   in that a line: it looks off to one side, comes to him, closes to a thread: "You... are... seen." The glow goes down and out.
##   Dark. HIS BODY comes up, shut, out of the black water; stands; TEARS OPEN: and only now his tongue uncoils and the eye on it opens on him. Two arms come up and
##   bow over the stone. They sink; the eye goes back between the jaws; they shut; he goes under: his fight. (The order is the owner's, 25 December 2026.)
## EVERYTHING OF HIM IS HIS FIGHT'S (act1/eye_feast_draw.gd: its pictures, its tongue, its arms, its light in the water), at its size, in its place; new is
## the group `looms` alone. The fight's object is there from the first second, in a mode of its own ("comes"), and is begun at the end: no seam.
extends RefCounted

static var EYE_ANEW_INTRO := false

const F := preload("res://scripts/act1/colossus_fight.gd")
const Feast := preload("res://scripts/act1/eye_feast.gd")
const Show := preload("res://scripts/act1/eye_feast_draw.gd")
const Iso := preload("res://scripts/iso.gd")

const LINE := "You are seen."
const NAME := "The Drowned Eye"

# --- ITS TIMES, seconds from the first step onto the stone ---
const HUSH := 0.8
const RINGS := [0.15, 0.5]
## THE OWNER'S ORDER, 25 December: "it's just a glow in the water, then the center of the eye, the line, the glow submerges, the body comes up, then opens and the tongue
## and the eye is exposed"; and no light through the stone: it goes round the far side of it, in the water alone.
const LIGHT := 0.35
const SWEEP := [[0.35, -2.6, -3.2], [1.55, 5.2, -4.3], [2.35, 12.6, -3.7], [2.6, 12.7, -3.6], [3.35, 8.5, -3.1]]
## (the centre of it, bright; then the line in it)
const CORE := [3.3, 3.95]
const LINED := [4.05, 4.3]
## (HIS VOICE, the owner's pick, "Voice 2": its words fall at .30, 1.10 and 1.90 of it: "You" as the line looks off to one side, "are" as it comes to him, "seen" as
## it closes to a thread)
const VOICE := 4.05
const FAR := [4.32, 4.44]
const JERK := [5.02, 5.12]
const SLIT := [VOICE + 1.9, VOICE + 2.1]
const SAY := VOICE + 0.25
const SAY_LONG := 2.35
## (it sinks; the water closes over it, dark; one breath)
const SINK := [6.72, 7.42]
## (ALL OF HIM comes up behind it, shut; stands there; TEARS OPEN: group `looms`, thirty pictures a second, the tear its 55th)
const COMES := 7.62
const TEARS := COMES + 54.0 / 30.0
const LOOMED := COMES + 72.0 / 30.0
## (his tongue uncoils out of him, its eye shut; the lids part)
const TONGUE := [TEARS + 0.12, TEARS + 0.98]
const LIDS := TEARS + 0.80
const ARMS := TEARS + 0.22
const HANG := LIDS + 1.95
const HOME := HANG + 0.4
const SHUT := HOME + 0.3
const DIVE := SHUT + 0.72
## (he goes under in this long; the water closes over him and comes to rest)
const SINKS := 0.62
const OVER := DIVE + 1.15

## WHERE HE STANDS IN THE WATER (the owner, 25 December: "really be careful of the water and the platform clipping with the body and tentacles"). His near edge at the
## water, lengths before his middle, by how far he is open (tools/eye6/feet.py): it stays where it is while he opens, so that open water is seen between him and the stone
## in every picture. Shut he is deeper in the water and further off; as he tears open he comes up and forward
const OPENS := [5.0, 11.0, 15.0, 20.0, 26.0, 33.0, 41.0, 49.0, 56.0, 62.0, 67.0]
const NEARS := [170.0, 163.0, 154.0, 144.0, 142.0, 111.0, 101.0, 88.0, 85.0, 69.0, 58.0]
const EDGE := -292.0
const AFAR := -376.0
const DEEPER := 36.0
## (how far open he is in each picture of `looms` from the 55th on, and of `split`: tools/eye6/shots6.py)
const TORN_AT := 54
const TORN := [6.0, 8.0, 11.0, 15.0, 20.0, 26.0, 33.0, 41.0, 49.0, 56.0, 62.0, 66.0, 67.0, 65.0, 62.0, 60.0, 58.0, 58.0]
## (his jaws shut again through the tear's own pictures, backwards: slow to start, then at once; this long)
const SHUTS := 0.40

const MARK := Vector2(8.5, 4.6)
const ROUND := [2.35, 4.4]
## (the eye in the water, tiles of the stone; how high it is lifted)
const EYE_AT := Vector2(8.5, -3.1)

const ENTRANCE := {
	"switch": "EYE_ANEW_INTRO",
	"walk": {"to": "mark", "until": 2.3},
	"looks": "looks",
	"cam": "cam",
	"long": OVER,
	"no_ring": true, "no_shadow": true,
	"zoom": 1.0, "ease": 7.0,
	"beats": [
		{"t": 0.0, "do": "own", "fn": "hush"},
		{"t": RINGS[0], "do": "own", "fn": "drip"},
		{"t": RINGS[1], "do": "own", "fn": "drip"},
		{"t": LIGHT, "do": "own", "fn": "sound", "name": "eyf_glide", "db": -2.0, "pitch": 0.8},
		{"t": CORE[0], "do": "own", "fn": "sound", "name": "eyf_under", "db": 0.0, "pitch": 1.0},
		{"t": VOICE, "do": "own", "fn": "sound", "name": "eyf_seen", "db": 0.0, "pitch": 1.0},
		{"t": SAY, "do": "own", "fn": "his_line", "says": true},
		{"t": SINK[0], "do": "own", "fn": "sound", "name": "eyf_under", "db": -7.0, "pitch": 0.62},
		{"t": COMES, "do": "own", "fn": "sound", "name": "eyf_loom", "db": 0.0, "pitch": 1.0},
		{"t": TEARS - 0.36, "do": "own", "fn": "sound", "name": "eyf_clench", "db": -4.0, "pitch": 0.85},
		{"t": TEARS - 0.10, "do": "own", "fn": "sound", "name": "eyf_thrown", "db": 0.0, "pitch": 1.0},
		{"t": TEARS, "do": "own", "fn": "tears"},
		{"t": ARMS, "do": "own", "fn": "sound", "name": "eyf_armup", "db": -2.0, "pitch": 0.9},
		{"t": LIDS - 0.30, "do": "own", "fn": "sound", "name": "eyf_rises", "db": 0.0, "pitch": 1.0},
		{"t": LIDS + 0.1, "do": "own", "fn": "his_name"},
		{"t": LIDS + 0.35, "do": "own", "fn": "sound", "name": "eyf_glide", "db": -1.0, "pitch": 0.62},
		{"t": SHUT - 0.30, "do": "own", "fn": "sound", "name": "eyf_shut", "db": -3.0, "pitch": 1.0},
		{"t": SHUT + SHUTS - 0.04, "do": "own", "fn": "snaps"},
		{"t": DIVE + SINKS * 0.62, "do": "own", "fn": "sound", "name": "eyf_fallback", "db": -3.0, "pitch": 1.0},
	],
}


static func scene_of(m):
	return m.get_meta("eye_scene") if m != null and m.has_meta("eye_scene") and is_instance_valid(m.get_meta("eye_scene")) else null


static func ahead() -> void:
	Show.ask()


## Laid out behind the mist of the crossing (act1/stone.gd): his pictures fetched before the hero's first step.
static func ready_up(m, S: Vector2) -> void:
	if scene_of(m) == null:
		_make(m, S)


static func _make(m, S: Vector2):
	if m.mgr.main == null or m.mgr.main.look == null or m.h2 == null or not Feast.data()["groups"].has("looms"):
		return null
	var sc := Scene.new()
	sc.m = m
	sc.stone = S
	m.set_meta("eye_scene", sc)
	m.mgr.add_child(sc)
	return sc


## Begun at the hero's first step onto the stone (act1/eye_feast_boss.gd). False: it cannot be.
static func begin(m, S: Vector2) -> bool:
	var sc = scene_of(m)
	if sc == null:
		sc = _make(m, S)
	if sc == null:
		return false
	sc.begun = true
	m.waits = true
	load("res://scripts/boss_cine.gd").begin(m, m.mgr.hero, m.mgr.main)
	return true


static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	return F.stone_to_world(sc.stone, MARK.x, MARK.y) if sc != null else c.hero.world


static func looks(c) -> Vector2:
	var sc = scene_of(c.m)
	if sc == null:
		return c.m.world
	if c.t >= ROUND[0] and c.t < ROUND[1]:
		return F.stone_to_world(sc.stone, MARK.x - 1.0, F.STONE["d"])
	return F.stone_to_world(sc.stone, EYE_AT.x, EYE_AT.y)


static func sound(c, b) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(str(b["name"]), float(b["db"]))
	if sfx.last_player != null and float(b["pitch"]) != 1.0:
		sfx.last_player.pitch_scale = float(b["pitch"])


static func hush(c, _b) -> void:
	var sfx = c.m.mgr.sfx
	for p in sfx._voices:
		if p.playing and p.stream != null and p.stream.resource_path.get_file().begins_with("amb_"):
			c.create_tween().tween_property(p, "volume_db", -60.0, HUSH)
	if c.main != null and c.main.music != null:
		c.main.music.dip(OVER - 0.4)


static func drip(c, _b) -> void:
	sound(c, {"name": "step_water", "db": -6.0, "pitch": 0.6})


static func tears(c, _b) -> void:
	c.hero.kick(9.0)
	var sc = scene_of(c.m)
	if sc != null:
		sc._shake = 7.0
		# (his halves fall apart into the water: it is thrown off from both)
		for s_ in [-1.0, 1.0]:
			var foot := Vector3(s_ * 176.0, 0.0, AFAR - 60.0)
			for i in 4:
				Show.ring(foot, 150.0, 1.1 - 0.16 * i, 0.10 + [0.0, 0.10, 0.24, 0.42][i])
			Show.drops(foot + Vector3(s_ * 40.0, 10.0, 60.0), 16, 130.0, 260.0)


static func snaps(c, _b) -> void:
	c.hero.kick(7.0)


## Its slip stands in the water under his eye, before it is lifted.
## (SPOKEN: eyf_seen, the owner's pick of 25 December, "Voice 2")
static func his_line(c, _b) -> void:
	var sc = scene_of(c.m)
	if sc == null:
		return
	c.m.say(LINE, SAY_LONG)
	var at: Vector2 = (sc.base + Show.uv(EYE_AT.x, EYE_AT.y) - c.m.position) / 2.0 + Vector2(0.0, 40.0)
	c._line_at = at
	c.m._say_kept = {"frame": c.m._said_frame, "at": {"x": at.x, "y": at.y, "tail": false}}


static func his_name(c, _b) -> void:
	if c.main != null:
		c.main.boss_card(NAME, 1.9)
		if c.main._hud != null:
			c.main._hud.card["at"] = 0.8


static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	if sc == null:
		return {"at": c.hero.position + Vector2(0, -24), "zoom": 1.0}
	var v: Array = sc.view(V)
	return {"at": v[0], "zoom": v[1]}


## THE SCENE, by its clock: it draws his fight's own things where they are now (act1/eye_feast_draw.gd asks it, `draw_him`), and hands them over.
class Scene extends Node2D:
	## (UNDER THE STONE the light is seen in the joints alone: whatever of the paving is darkest lets it out; the slabs black against it. `slit`: how wide the
	## dark in the middle of it is)
	const DEEP := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D under : hint_screen_texture, filter_nearest;
uniform vec2 light;
uniform vec2 stone;
uniform float strong = 0.0;
uniform float gloom = 0.0;
uniform float spares = 0.0;   // the dark leaves his glow in the water alone
uniform float clock = 0.0;
uniform float zoom = 1.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	vec2 p = floor(at / 2.0) * 2.0;
	vec3 u = texture(under, SCREEN_UV).rgb;
	// (never on the stone: no light of his is seen on it or through it while he is under the water)
	float sea_ = abs(p.x) < stone.x + 1.0 && p.y > -2.0 && p.y < stone.y + 62.0 ? 0.0 : 1.0;
	float a = gloom * (1.0 - spares * 0.92 * sea_ * (1.0 - floor(smoothstep(40.0, 215.0, length((p - light) * vec2(1.0, 1.75))) * 9.0 + 0.5) / 9.0));
	vec3 c = vec3(0.02, 0.018, 0.05);
	if (strong > 0.0 && abs(p.x) < stone.x && p.y > 2.0 && p.y < stone.y) {
		vec2 q = p - light;
		q.x += 5.0 * sin(p.y * 0.09 + clock * 2.1) + 3.0 * sin(p.y * 0.23 - clock * 3.0);
		q.y += 3.0 * sin(p.x * 0.06 + clock * 1.7);
		float r = length(q / vec2(212.0, 118.0));
		float l = clamp(1.0 - r, 0.0, 1.0) * strong;
		// (the slit: tall, thin, torn by the water)
		float s = abs(q.x) / (16.0 * (1.0 - pow(min(1.0, abs(q.y) / 84.0), 1.8)) + 0.01);
		// (the joints: the darkest of the paving, a dot or two wide; and the edges of the slabs beside them)
		float joint = 1.0, side = 1.0;
		for (int i = -3; i <= 3; i++) for (int j = -2; j <= 2; j++) {
			vec3 n = texture(under, SCREEN_UV + vec2(float(i), float(j)) * zoom * SCREEN_PIXEL_SIZE).rgb;
			float m = max(n.r, max(n.g, n.b));
			side = min(side, m);
			if (abs(float(i)) <= 1.0 && abs(float(j)) <= 1.0) joint = min(joint, m);
		}
		float v = l * (0.8 + 0.45 * h1(floor(p / 14.0)));
		if (s < 1.0) { a = max(a, 0.86 * smoothstep(0.02, 0.2, l)); }
		else if (v > 0.05) {
			float step_ = floor(l * 5.0 + 0.5 * h1(p)) / 5.0;
			a = max(a, 0.5 * step_);
			c = mix(c, vec3(0.05, 0.10, 0.07), step_);
			if (joint < 0.25) { c = v > 0.60 ? vec3(0.98, 0.97, 0.72) : v > 0.38 ? vec3(0.86, 0.82, 0.44) : v > 0.2 ? vec3(0.55, 0.56, 0.30) : vec3(0.22, 0.31, 0.22); a = min(1.0, 0.5 + 2.0 * l); }
			else if (side < 0.25 && v > 0.3) { c = v > 0.5 ? vec3(0.38, 0.39, 0.22) : vec3(0.19, 0.24, 0.17); a = 0.72; }
		}
	}
	COLOR = vec4(c, a);
}
"""
	const LIT := """shader_type canvas_item;
render_mode blend_premul_alpha, unshaded;
uniform float lit = 0.0;
varying vec2 at;
void vertex() { at = VERTEX * mat2(MODEL_MATRIX[0].xy, MODEL_MATRIX[1].xy); }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	float h = clamp(-at.y / 84.0, 0.0, 1.0);
	float rim = 1.0 - texture(TEXTURE, UV + vec2(0.0, 2.0 * TEXTURE_PIXEL_SIZE.y)).a;
	float warm = floor(lit * (0.75 * pow(1.0 - h, 2.2) + 0.5 * rim * (1.0 - 0.6 * h)) * 6.0 + 0.5) / 6.0;
	float dark = floor(lit * 0.72 * smoothstep(0.16, 0.62, h) * (1.0 - 0.8 * rim) * 6.0 + 0.5) / 6.0;
	COLOR = step(0.5, c.a) * vec4(vec3(0.80, 0.80, 0.34) * warm * (0.35 + 0.65 * c.rgb) + vec3(0.03, 0.02, 0.05) * dark, dark);
}
"""
	var m
	var look
	var stone: Vector2
	## (the stone's middle, where it is drawn)
	var base: Vector2
	var f
	var begun := false
	var done := false
	var t := -1.0
	var deep: Node2D
	var deep_mat: ShaderMaterial
	var rings: Node2D
	var lamp: Sprite2D
	var _shake := 0.0
	var _back := 0.0
	var _seen_from := [Vector2.INF, 1.0]
	var _wet := {}
	## (for the check: no pictures of its own; no tentacle while his line is up)
	var tex := {}

	func arms_k() -> int:
		return -1

	func eye_box() -> Rect2:
		return Rect2(base + Show.uv(EYE_AT.x, EYE_AT.y) - Vector2(90, 48), Vector2(180, 96))

	var _was := 0.0

	func _ready() -> void:
		look = m.mgr.main.look
		process_priority = 90
		base = Iso.to_screen(stone.x, stone.y)
		# (his fight's own object: his rules have it from now on, and do not step it)
		f = Feast.new()
		f.mode = "comes"
		f.mv = {"t": 0.0, "scene": self}
		f.light = Vector2(SWEEP[0][1], SWEEP[0][2])
		m.h2.a1["fight"] = f
		m.h2._lay(m, stone, f)
		deep = Node2D.new()
		deep.position = base + Vector2(0, -float(F.STONE["d"]) * 11.3137)
		deep_mat = ShaderMaterial.new()
		deep_mat.shader = Shader.new()
		deep_mat.shader.code = DEEP
		deep_mat.set_shader_parameter("stone", Vector2(float(F.STONE["w"]) * 22.6274, float(F.STONE["d"]) * 22.6274))
		deep.material = deep_mat
		deep.draw.connect(func() -> void: deep.draw_rect(Rect2(-1600, -1000, 3200, 2000), Color.WHITE))
		deep.visible = false
		look.flat_layer.add_child(deep)
		rings = Node2D.new()
		rings.position = base
		rings.draw.connect(_draw_rings)
		look.flat_layer.add_child(rings)
		lamp = Sprite2D.new()
		lamp.material = ShaderMaterial.new()
		lamp.material.shader = Shader.new()
		lamp.material.shader.code = LIT
		lamp.visible = false
		look.stands.add_child(lamp)
		_step(0.0)

	func _exit_tree() -> void:
		_let_go()

	func _let_go() -> void:
		for n in [deep, rings, lamp]:
			if n != null and is_instance_valid(n):
				n.queue_free()
		deep = null
		rings = null
		lamp = null

	static func e(a: float, b: float, x: float) -> float:
		var v := clampf((x - a) / (b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)

	func light_at() -> Vector2:
		if t >= float(SWEEP[-1][0]):
			return EYE_AT
		var was: Array = SWEEP[0]
		for q in SWEEP:
			if t < float(q[0]):
				var k := e(float(was[0]), float(q[0]), t)
				return Vector2(lerpf(was[1], q[1], k), lerpf(was[2], q[2], k))
			was = q
		return Vector2(was[1], was[2])

	func light_on() -> float:
		return e(LIGHT, LIGHT + 0.6, t) * (1.0 - e(SINK[0], SINK[1], t))

	func gaze() -> float:
		var g := e(FAR[0], FAR[1], t)
		return lerpf(g, 0.0, e(JERK[0], JERK[1], t))

	## How much of the centre of his eye is to be seen in the glow.
	func opened() -> float:
		return e(CORE[0], CORE[1], t) * (1.0 - e(SINK[0], SINK[0] + 0.45, t))

	func _process(dt: float) -> void:
		if not begun:
			if is_instance_valid(m) and not m.dead:
				_step(dt)
			return
		var c = m.cine if is_instance_valid(m) else null
		if done or c == null or not is_instance_valid(c):
			_over(dt)
			return
		t = float(c.t)
		for a in m.mgr.sfx._amb:
			a["left"] = maxf(float(a["left"]), 1.5)
		if t > SAY + 0.3 and m._said_t > 0.0:
			m._said_t = minf(m._said_t, maxf(0.0, SAY + SAY_LONG - t))
		_step(dt)

	func _step(dt: float) -> void:
		m._bar = 0.0
		f.time = maxf(0.0, t)
		f.mv["t"] = maxf(0.0, t)
		f.light = light_at()
		Show.show(m, stone, f, dt, m.mgr.hero)
		_lights()

	## His light in the water and under the stone; the dark; the hero lit from below.
	func _lights() -> void:
		if deep == null:
			return
		# (HIS LIGHT IS IN THE WATER ALONE: none under the stone, none in its joints, none on the hero till the lids part)
		var w := light_at()
		var o := opened()
		var P = Show.G.get("place")
		if P != null and is_instance_valid(P):
			var home := e(OVER - 0.12, OVER, t)
			var sinks := e(SINK[0], SINK[1], t)
			var L: Dictionary = P.feast_light
			L["power"] = maxf(light_on() * lerpf(0.60, 0.80, o) * (1.0 + 0.10 * sin(t * 3.1)), 0.5 * home)
			L["reach"] = 330.0
			L["wide"] = 86.0
			L["open"] = o if t < COMES else 0.0
			L["slit"] = lerpf(0.17, 0.045, e(SLIT[0], SLIT[1], t)) * e(LINED[0], LINED[1], t)
			L["look"] = gaze()
			# (going under it draws together and goes down behind the edge of the dark)
			L["at"] = Show.G["mid"] + Show.uv(w.x, w.y - 0.5 * sinks)
		deep.visible = t > 0.0 and t < LIDS + 0.6
		deep_mat.set_shader_parameter("strong", 0.0)
		deep_mat.set_shader_parameter("light", (Show.uv(w.x, w.y) - Show.uv(8.5, 0.0)).round())
		deep_mat.set_shader_parameter("spares", light_on())
		deep_mat.set_shader_parameter("gloom", (0.44 * e(0.1, 1.2, t) + 0.16 * e(SINK[0], SINK[1], t)) * (1.0 - 0.55 * e(COMES, TEARS, t)) * (1.0 - e(LIDS - 0.05, LIDS + 0.4, t)))
		lamp.visible = false
		rings.queue_redraw()

	## (act1/eye_feast_draw.gd: which of his pictures it wants held)
	func wants() -> Array:
		return ["looms", "gape", "split", "rise"] if t < DIVE + SINKS else ["split", "rise", "chew", "spit", "gape"]

	## ALL OF HIM NOW, in his fight's own pictures (act1/eye_feast_draw.gd _body).
	func draw_him(dt: float) -> void:
		if t < COMES:
			return
		# --- all of him: shut; then torn open ---
		var how_open := 8.0
		var pic_ := int((t - COMES) * 30.0)
		if t < LOOMED:
			how_open = TORN[clampi(pic_ - TORN_AT, 0, TORN.size() - 1)] if pic_ >= TORN_AT else 8.0
		elif t < SHUT:
			how_open = 58.0
		elif t < DIVE:
			pic_ = TORN_AT + int(roundf(lerpf(14.0, 1.0, pow(clampf((t - SHUT) / SHUTS, 0.0, 1.0), 1.7))))
			how_open = TORN[pic_ - TORN_AT]
		var at := stands(how_open)
		if t < LOOMED:
			var shiver := 0.0 if t < TEARS - 0.32 or t > TEARS else 3.0 * sin(t * 71.0)
			Show.put("him", "looms", (t - COMES) * 30.0, at + Vector3(shiver, 0, 0))
		elif t < SHUT:
			Show.put("him", "gape", fposmod((t - LOOMED) * 8.0, 8.0), at)
		elif t < DIVE:
			Show.put("him", "looms", pic_, at)
		else:
			# (down as he came up, faster and faster)
			Show.put("him", "looms", lerpf(40.0, 4.0, pow(clampf((t - DIVE) / SINKS, 0.0, 1.0), 1.5)), at)
		_drips(at, how_open, dt)
		_stirs(at, how_open, dt)
		_heave("hill", t >= COMES, at, "up")
		if Show.G["heave"].get("how", "") == "up":
			# (his light has gone down: the water that lifts over him is dark)
			Show.G["heave"]["dark"] = true
		# (he goes under: the water falls in over his crown, is thrown up once, and runs off)
		_heave("dive", t >= DIVE + SINKS * 0.66, Vector3(at.x, 0, at.z), "down")
		if Show.G["heave"].get("how", "") == "down":
			Show.G["heave"]["dark"] = true
		if t >= DIVE + SINKS * 0.68 and not _wet.has("gone"):
			_wet["gone"] = true
			for i in 6:
				Show.ring(Vector3(at.x, 0, at.z), [70.0, 58.0, 84.0, 52.0, 74.0, 60.0][i], 1.25 - 0.13 * i, [0.0, 0.07, 0.17, 0.30, 0.46, 0.66][i], i in [1, 3])
			Show.drops(Vector3(at.x, 14.0, at.z), 26, 64.0, 270.0)
		# --- his tongue, and the eye on it: only now ---
		var hero := Show.W(Show.G["hero"].x, Show.G["hero"].y, 34.0)
		var high := at + Vector3(-4.0 + sin(t * 1.7) * 9.0, 148.0 + sin(t * 2.3) * 6.0, 66.0)
		# (only while his jaws are apart: shut, he is one piece, and nothing of what is in them lies before him)
		if t >= TONGUE[0] and t < SHUT + SHUTS and how_open > 12.0:
			# (it lay coiled between the halves: as they tear apart it is there, shut; up and over in one heave, a little past its height and back)
			var k := e(TONGUE[0], TONGUE[1], t)
			var past := sin(clampf((t - TONGUE[1] + 0.12) / 0.5, 0.0, 1.0) * PI)
			# (never so low that what hangs from it is in the water)
			var eye := (Vector3(at.x + 14.0, 98.0, at.z + 2.0)).lerp(high, k) + Vector3(-34.0 * sin(k * PI), 14.0 * past, 0)
			var how := "shut" if t < LIDS else ("half" if t < LIDS + 0.09 else "")
			# (between his far jaws and his near ones while they are not wide apart; before them all when they are)
			var within := how_open < 45.0 or t > HOME + 0.2
			if t > HOME:
				# (back between the jaws, which shut over it)
				eye = high.lerp(Vector3(at.x, 98.0, at.z), e(HOME, SHUT, t))
				how = "half" if t < HOME + 0.2 else "shut"
			Show.G["eye"] = eye
			_neck(eye, k, 26.0)
			# (held level, so that all of it is seen: its look goes down over the stone to him)
			Show._great(eye, eye + Vector3(clampf(hero.x - eye.x, -60.0, 60.0), -26.0, 100.0), how, "great", at.z + 80.0 if within else INF)
			if t > HOME + 0.2:
				Show.G["lamp"].w = 0.75 * Show.EYE_LIT * (1.0 - e(HOME + 0.2, SHUT + 0.1, t))
			if k > 0.3 and t < HOME and Show.G["drips"].size() < 60 and randf() < (0.8 if t < LIDS + 0.4 else 0.25):
				var T: PackedVector3Array = Show.G["tongue"]
				var i := randi_range(8, 32)
				Show.G["drips"].append({"p": T[i] + Vector3(randf_range(-30, 30), -18.0, 22.0), "l": randf_range(10.0, 34.0), "t": 0.2, "v": 0.0})
		# --- the two tentacles ---
		if t >= ARMS and t < SHUT + 0.5:
			for n in 2:
				_arm(n, dt)

	## Where his middle is, by how far he is open.
	static func stands(open_: float) -> Vector3:
		var i := 0
		while i < OPENS.size() - 2 and open_ > float(OPENS[i + 1]):
			i += 1
		var near := lerpf(NEARS[i], NEARS[i + 1], clampf((open_ - float(OPENS[i])) / (float(OPENS[i + 1]) - float(OPENS[i])), 0.0, 1.0))
		return Vector3(0.0, -DEEPER * (1.0 - e(36.0, 65.0, open_)), minf(AFAR, EDGE - near))

	## Water falls from the under edges of what hangs over on him (tools/eye6/hang.py), much of it as he comes out, less and less.
	func _drips(at: Vector3, open_: float, _dt: float) -> void:
		if t < COMES + 0.45 or t > SHUT or not Show.man.has("hangs"):
			return
		var L: Array = Show.man["hangs"]["shut" if open_ < 14.0 else ("half" if open_ < 40.0 else "open")]
		var up_ := -440.0 * (1.0 - pow(e(0.0, 40.0, (t - COMES) * 30.0), 0.9)) if t < TEARS else 0.0
		var many := 3 if t < TEARS + 0.5 else (1 if randf() < 0.55 else 0)
		for q in many:
			if Show.G["drips"].size() > 80:
				return
			var p: Array = L[randi() % L.size()]
			var from := Vector3(at.x + float(p[0]) + randf_range(-4, 4), at.y + up_ + float(p[1]), at.z + float(p[2]))
			if from.y > Show.SEA + 16.0:
				Show.G["drips"].append({"p": from, "l": randf_range(14.0, 46.0), "t": 0.0, "v": 0.0})

	## THE WATER ROUND HIM does not rest while he stands in it: rings from where he truly touches it, one round him while he is shut, one round each half when they are apart.
	var _stir := 0.0
	func _stirs(at: Vector3, open_: float, dt: float) -> void:
		if t < COMES + 0.42 or t > DIVE + 0.2:
			return
		_stir -= dt
		if _stir > 0.0:
			return
		var rises := t < COMES + 1.5
		_stir = 0.20 if rises else 0.66
		if open_ < 30.0:
			var up_ := e(0.35, 1.25, t - COMES)
			Show.ring(Vector3(at.x, 0.0, at.z), lerpf(96.0, 188.0, up_), 1.05 if rises else 0.62)
		else:
			for s_ in [-1.0, 1.0]:
				Show.ring(Vector3(at.x + s_ * 172.0, 0.0, at.z - 66.0), 146.0, 0.62)
			Show.ring(Vector3(at.x + 14.0, 0.0, at.z + 4.0), 46.0, 0.55)

	## Its tongue: out of the water under it, up in one slow S; never a heap of it.
	func _neck(eye: Vector3, grown: float, over: float) -> void:
		var L = Show.limb("tongue", "tongue")
		# (thick where it leaves his throat, to the left in one bow, up behind the eye: the approved picture's line; low, all of it is squeezed together)
		var W0 := [Vector3(18, -78, 2), Vector3(13, -33, 7), Vector3(1, 3, 13), Vector3(-21, 32, 19), Vector3(-46, 61, 23), Vector3(-53, 92, 27), Vector3(-34, 121, 32), Vector3(-4, 148, 50)]
		var base_ := Vector3(eye.x + 4.0, 0.0, eye.z - 66.0)
		var tall := clampf((eye.y + 78.0) / 226.0, 0.05, 1.3)
		var Q := []
		for i in W0.size():
			var w0: Vector3 = W0[i]
			var u := i / 7.0
			Q.append(Vector3(base_.x + w0.x * lerpf(0.4, 1.0, grown) + (7.0 * sin(t * 1.9 + u * 3.0)) * sin(u * PI), -78.0 + (w0.y + 78.0) * tall, base_.z + w0.z))
		Q[7] = eye + Vector3(0, 0, -14.0)
		var P := PackedVector3Array()
		var R := PackedFloat32Array()
		var U := PackedVector3Array()
		for i in 33:
			var g := i / 32.0 * 7.0
			var k := mini(6, int(g))
			P.append((Q[k] as Vector3).cubic_interpolate(Q[k + 1], Q[maxi(0, k - 1)], Q[mini(7, k + 2)], g - k))
			R.append(lerpf(40.0, 22.0, pow(i / 32.0, 0.8)))
			U.append(Vector3(0, -0.4, 1))
		Show.lay(L, P, R, U, over)
		Show.G["tongue"] = P

	## (the water swells over what comes, and closes over what goes: eye_feast_draw.gd `heave`)
	func _heave(k: String, now: bool, at: Vector3, how: String) -> void:
		if now and not _wet.has(k):
			_wet[k] = true
			Show.heave(at, how, 1.0, -0.8)
			_shake = maxf(_shake, 3.0)

	func _splash(k: String, now: bool, at: Vector3, big: bool) -> void:
		if now and not _wet.has(k):
			_wet[k] = true
			Show.splash(at, big)
			_shake = maxf(_shake, 3.0 if big else 1.0)

	## One of the two: out of the water beside the stone, up, and over: its end hangs above him, curled, and feels about.
	const BOWS := [[Vector3(-376, -49, -134), Vector3(-383, -9, -142), Vector3(-391, 61, -150), Vector3(-402, 132, -156), Vector3(-409, 202, -161), Vector3(-397, 272, -164), Vector3(-362, 322, -166), Vector3(-316, 342, -164), Vector3(-268, 332, -161), Vector3(-236, 295, -156), Vector3(-228, 246, -150), Vector3(-242, 197, -142), Vector3(-266, 152, -134)],
		[Vector3(384, -49, -134), Vector3(391, -9, -142), Vector3(405, 61, -150), Vector3(408, 132, -156), Vector3(402, 202, -161), Vector3(385, 269, -164), Vector3(353, 316, -166), Vector3(313, 340, -164), Vector3(267, 331, -161), Vector3(233, 295, -156), Vector3(220, 249, -150), Vector3(226, 200, -142), Vector3(249, 154, -134)]]
	const THICK := [50.0, 49.0, 48.0, 46.0, 44.0, 42.0, 39.0, 34.0, 29.0, 23.5, 17.5, 11.0, 4.0]
	## (how much further out than the owner's traced line its foot stands: water between it and the stone's wall, all along)
	const OUTER := 26.0
	var _ways := [[], []]
	var _foot_stirs := [0.0, 0.0]
	## A place on its bow, `s_` lengths from its foot; under it straight down.
	func _on_way(n: int, s_: float) -> Vector3:
		var W_: Array = _ways[n]
		if W_.is_empty():
			var L: Array = BOWS[n]
			var P := PackedVector3Array()
			var far := PackedFloat32Array([0.0])
			for i in 97:
				var g := i / 96.0 * (L.size() - 1)
				var q := mini(L.size() - 2, int(g))
				var p: Vector3 = (L[q] as Vector3).cubic_interpolate(L[q + 1], L[maxi(0, q - 1)], L[mini(L.size() - 1, q + 2)], g - q)
				p.x += (-1.0 if n == 0 else 1.0) * OUTER * pow(1.0 - i / 96.0, 1.4)
				P.append(p)
				if i > 0:
					far.append(far[i - 1] + P[i - 1].distance_to(p))
			W_.append(P)
			W_.append(far)
		var P_: PackedVector3Array = W_[0]
		var F_: PackedFloat32Array = W_[1]
		if s_ <= 0.0:
			return P_[0] + Vector3(0, s_, 0)
		var i := clampi(F_.bsearch(s_), 1, 96)
		return P_[i - 1].lerp(P_[i], clampf((s_ - F_[i - 1]) / maxf(0.01, F_[i] - F_[i - 1]), 0.0, 1.0))

	func _arm(n: int, _dt: float) -> void:
		var s := -1.0 if n == 0 else 1.0
		var late := 0.16 * n
		var x := clampf((t - ARMS - late) / 1.15, 0.0, 1.0)
		var down := e(HANG + 0.1 * n, SHUT + 0.42, t)
		# (IT COMES UP ALONG ITS OWN BOW, tip first, out of the water at its foot, up, and over: never higher than it stands at the end, so that none of it leaves the picture;
		# fast out, slower as it bends over; it swings a little too far over, and back; it goes as it came)
		var k := (1.0 - pow(1.0 - x, 2.3)) * (1.0 - down)
		_on_way(n, 0.0)
		var long_: float = (_ways[n][1] as PackedFloat32Array)[96]
		var free := (1.0 - k)
		var past := sin(clampf((x - 0.55) / 0.45, 0.0, 1.0) * PI) * (1.0 - down)
		var Q := []
		var R_ := []
		for i in 21:
			var u := i / 20.0
			var at_ := long_ * (u - 1.0 + k)
			var p := _on_way(n, at_)
			# (how far along what is out of the water)
			var o := clampf(at_ / maxf(40.0, long_ * k), 0.0, 1.0)
			# (its free end still searches from side to side while it comes, trails outward, and curls in at last)
			p.x += s * (34.0 * free * o * o + 13.0 * sin(o * 4.2 - t * 7.0 + n * 1.7) * o * minf(1.0, free * 2.2))
			p.z += 12.0 * sin(o * 3.1 - t * 5.2 + n) * o * minf(1.0, free * 2.0)
			p += Vector3(-s * 15.0, -17.0, 0.0) * past * pow(o, 3.0)
			# (and hanging there it breathes)
			var w_ := u * u * k
			p.x += s * (5.0 * sin(t * 1.9 + n * 1.3) + 6.0 * sin(t * 1.4 + u * 3.0 + n)) * w_
			p.y += 6.0 * sin(t * 1.7 + u * 4.0 + n * 1.3) * w_
			Q.append(p)
			var g := u * 12.0
			var q := mini(11, int(g))
			R_.append(lerpf(THICK[q], THICK[q + 1], g - q))
		var foot: Vector3 = _on_way(n, 1.0)
		foot.y = 0.0
		Show._strung("come%d" % n, Q, R_)
		# (its suckers on the inner side of the bow, turned a little toward us; its eyes along its back)
		var J_ = Show.G["limbs"]["come%d" % n]
		var in_ := Vector3(s * 250.0, 150.0, -150.0)
		var U := PackedVector3Array()
		for i in 33:
			var a_: Vector4 = J_.J[maxi(0, i - 1)]
			var b_: Vector4 = J_.J[mini(32, i + 1)]
			var w_ := Vector3(b_.x - a_.x, b_.y - a_.y, b_.z - a_.z).normalized()
			var v_ := in_ - Vector3(J_.J[i].x, J_.J[i].y, J_.J[i].z)
			v_ = (v_ - w_ * v_.dot(w_)).normalized() if v_.length() > 1.0 else Vector3(-s, 0, 0)
			v_ = (v_ + Vector3(0, 0, 1.15)).normalized()
			U.append((v_ - w_ * v_.dot(w_)).normalized())
		for q_ in 6:
			for i in range(1, 32):
				U[i] = (U[i - 1] + U[i] * 2.0 + U[i + 1]).normalized()
		J_.mat.set_shader_parameter("D", U)
		J_.rim.set_shader_parameter("D", U)
		if J_.flip != null:
			J_.flip.set_shader_parameter("D", U)
		_splash("arm%d" % n, t >= ARMS + late + 0.05, foot, false)
		_splash("armd%d" % n, down > 0.8, foot, false)
		_foot_stirs[n] -= _dt
		if k > 0.15 and _foot_stirs[n] <= 0.0:
			_foot_stirs[n] = 0.24 if x < 1.0 else 0.7
			Show.ring(foot, 50.0, 0.8 if x < 1.0 else 0.5)
		if k > 0.25 and Show.G["drips"].size() < 90:
			var J: PackedVector4Array = Show.G["limbs"]["come%d" % n].J
			for q in (3 if x < 1.0 else 1):
				var i := randi_range(8, 31)
				if J[i].y > 10.0 and randf() < 0.8:
					Show.G["drips"].append({"p": Vector3(J[i].x + randf_range(-0.6, 0.6) * J[i].w, J[i].y - J[i].w * 0.7, J[i].z + 12.0), "l": randf_range(10.0, 44.0), "t": 0.15, "v": 0.0})

	func _over(dt: float) -> void:
		if not done:
			done = true
			if is_instance_valid(m):
				if not m.dead:
					# HIS FIGHT, out of the scene's last picture: he is under the water, his light where the eye was
					f.mv = {}
					f.mode = "idle"
					f.light = EYE_AT
					f.lit = 1.0
					m.h2._handle(m, stone, f.begin())
				m.waits = false
			_let_go()
		# (shut as his fight begins: it opens as he sets off)
		var P = Show.G.get("place")
		if P != null and is_instance_valid(P) and not P.feast_light.is_empty() and _back < 0.6:
			P.feast_light["open"] = float(P.feast_light.get("open", 1.0)) * e(0.12, 0.42, _back)
		_back += dt
		if _back > 1.2:
			if is_instance_valid(m):
				m.remove_meta("eye_scene")
			queue_free()

	func _draw_rings() -> void:
		for r0 in RINGS:
			for k in 2:
				var s: float = t - float(r0) - 0.22 * k
				if s <= 0.0 or s >= 2.4:
					continue
				var c := Show.uv(7.2, -3.6)
				var r := 150.0 * sqrt(s)
				for i in 64:
					var a := i / 64.0 * TAU
					var p := c + Vector2(cos(a) * r, sin(a) * r * 0.42)
					if p.y < Show.uv(0, 0).y - 4.0 and Show.h(i / 2, r0 * 10.0) < 0.62:
						rings.draw_rect(Rect2((p / 2.0).round() * 2.0, Vector2(8, 2)), Color(0.62, 0.62, 0.78, 0.6 * (1.0 - s / 2.4)))

	## (where the camera looks, world dots, and how close)
	func view(V: Vector2) -> Array:
		var k := minf(V.x / 1266.0, V.y / 585.0)
		# (wide while it goes round; nearer to where it stops; up and back with him as he comes: to where his fight looks from when all of him is up)
		var a := e(0.5, 2.6, t)
		var at := Vector2(0, lerpf(24.0, -66.0, a))
		var z := lerpf(1.0, 1.08, a)
		a = e(CORE[0] - 0.4, CORE[1] + 0.3, t)
		at = at.lerp(Vector2(0, -112), a)
		z = lerpf(z, 1.62, a)
		a = e(SINK[0] + 0.3, COMES + 1.15, t)
		at = at.lerp(Vector2(0, -236), a)
		z = lerpf(z, 0.7255, a)
		# (torn open he is lower, and nearer)
		at = at.lerp(Vector2(0, -194), e(TEARS + 0.25, TEARS + 1.1, t))
		at = at.lerp(Vector2(0, -236), e(SHUT - 0.45, SHUT + 0.05, t))
		a = e(DIVE + 0.1, OVER, t)
		at = at.lerp(Vector2(0, -44), a)
		z = lerpf(z, 0.9, a)
		return [base + at, z * k]

	## THE CAMERA GIVEN AND TAKEN BACK (act1/stone.gd, last of all each frame).
	func framed(at: Vector2, zoom: float, V: Vector2, dt: float) -> Array:
		if not begun:
			return [at, zoom]
		_shake = maxf(0.0, _shake - dt * 14.0)
		if done:
			var b := e(0.0, 1.0, _back)
			return [(_seen_from[0] as Vector2).lerp(at, b), lerpf(_seen_from[1], zoom, b)] if _seen_from[0] != Vector2.INF else [at, zoom]
		var v := view(V)
		var a := e(0.0, 1.0, t)
		var out := [at.lerp(v[0], a), lerpf(zoom, v[1], a)]
		_seen_from = out.duplicate()
		if _shake > 0.3:
			out[0] += Vector2(roundf(randf_range(-_shake, _shake)), roundf(randf_range(-_shake, _shake) * 0.6)) * 2.0
		return out
