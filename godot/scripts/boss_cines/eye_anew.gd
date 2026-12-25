## THE DROWNED EYE COMES IN AS HE FIGHTS (floor 10, with HE EATS THE FLOOR, act1/eye_feast.gd), for boss_cine.gd: the scene of boss_cines/eye.gd, IT IS
## LOOKING FOR YOU, with his new fight's own body in it. Behind EYE_ANEW_INTRO, off: with `--newfights`, or `--eyeanewintro=1`. Begun by his new
## rules, act1/eye_feast_boss.gd, at the hero's first step onto the stone.
##   THE WATER goes still. THE LIGHT, pale green and gold, a dark slit in it, comes from one side; under the stone it is seen in the joints alone. Under his
##   feet it stops, and goes out.
##   Dark. THE EYE opens just under the water: a slit, wide; too far to one side; jerks; comes back slowly; stops on him; its pupil closes. "You are seen."
##   IT IS LIFTED OUT, on a tongue, dripping, higher and higher, its look never off him; and WHAT ONE TOOK FOR THE FAR BANK RISES behind it and tears open.
##   Two tentacles come up and hang over him. They sink; the eye goes back between the jaws; they shut; he goes under: his fight.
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
const LIGHT := 0.3
const SWEEP := [[0.3, -5.5, -1.6], [1.0, 4.6, -1.4], [1.15, 4.8, -1.2], [1.55, 3.7, 2.4], [1.7, 3.8, 2.5], [2.4, 8.5, 4.6]]
const OUT := [3.05, 3.2]
const OPEN := [3.65, 4.15]
const FAR := [4.2, 4.4]
const JERK := [4.72, 4.80]
const BACK := [4.86, 5.3]
## (HIS VOICE, the owner's pick, "Voice 2": it begins so long before its first word, and its words fall at .30, 1.10 and 1.90 of it: "You" with the eye still off
## to one side, "are" as it has jerked and comes back to him, "seen" on its pupil as it closes)
const VOICE := 4.05
const SLIT := [VOICE + 1.9, VOICE + 2.2]
## (his line; a take of up to SAY_LONG can be laid in: all that comes after it is counted from its end)
const SAY := VOICE + 0.25
const SAY_LONG := 2.75
const LOOK_END := SAY + SAY_LONG
const LIFT := SAY + SAY_LONG - 0.05
const LIFTED := LIFT + 1.5
const LOOM := LIFT + 0.35
const LOOMED := LOOM + 1.9
## (he hangs there a breath, drawn together, and TEARS OPEN: `looms`, its 40th picture of 52)
const TEARS := LOOM + 1.43
const ARMS := LOOM + 0.75
## (the great moment: all of him, held)
const HANG := LOOMED + 0.95
const HOME := HANG + 0.4
const SHUT := HOME + 0.3
const DIVE := SHUT + 0.55
const OVER := DIVE + 0.5

const MARK := Vector2(8.5, 4.6)
const ROUND := [2.35, 4.4]
## (the eye in the water, tiles of the stone; how high it is lifted)
const EYE_AT := Vector2(8.5, -2.7)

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
		{"t": OPEN[0], "do": "own", "fn": "sound", "name": "colossus_slime", "db": -9.0, "pitch": 0.7},
		{"t": OPEN[1] - 0.07, "do": "own", "fn": "sound", "name": "eyf_under", "db": 0.0, "pitch": 1.0},
		{"t": VOICE, "do": "own", "fn": "sound", "name": "eyf_seen", "db": 0.0, "pitch": 1.0},
		{"t": SAY, "do": "own", "fn": "his_line", "says": true},
		{"t": LIFT - 0.12, "do": "own", "fn": "sound", "name": "eyf_rises", "db": 0.0, "pitch": 1.0},
		{"t": LOOM, "do": "own", "fn": "sound", "name": "eyf_loom", "db": 0.0, "pitch": 1.0},
		{"t": ARMS, "do": "own", "fn": "sound", "name": "eyf_armup", "db": -2.0, "pitch": 0.9},
		{"t": TEARS - 0.10, "do": "own", "fn": "sound", "name": "eyf_thrown", "db": 0.0, "pitch": 1.0},
		{"t": TEARS, "do": "own", "fn": "tears"},
		{"t": LOOMED - 0.2, "do": "own", "fn": "his_name"},
		{"t": SHUT, "do": "own", "fn": "sound", "name": "eyf_shut", "db": -3.0, "pitch": 1.0},
		{"t": SHUT + 0.16, "do": "own", "fn": "snaps"},
		{"t": DIVE + 0.1, "do": "own", "fn": "sound", "name": "eyf_fallback", "db": -3.0, "pitch": 1.0},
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
		Show.heave(Show.W(8.5, Show.FRONT_V), "up", 1.25, 0.0)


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
uniform float clock = 0.0;
uniform float zoom = 1.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	vec2 p = floor(at / 2.0) * 2.0;
	vec3 u = texture(under, SCREEN_UV).rgb;
	float a = gloom;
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
		if t >= OUT[1]:
			return EYE_AT
		var was: Array = SWEEP[0]
		for q in SWEEP:
			if t < float(q[0]):
				var k := e(float(was[0]), float(q[0]), t)
				return Vector2(lerpf(was[1], q[1], k), lerpf(was[2], q[2], k))
			was = q
		return Vector2(was[1], was[2])

	func light_on() -> float:
		var held := e(SWEEP[-1][0] - 0.3, SWEEP[-1][0] + 0.35, t)
		return e(LIGHT, LIGHT + 0.5, t) * lerpf(0.78, 1.0, held) * (1.0 - e(OUT[0], OUT[1], t))

	func gaze() -> float:
		var g := e(FAR[0], FAR[1], t)
		g = lerpf(g, -1.0, e(JERK[0], JERK[1], t))
		return lerpf(g, 0.0, e(BACK[0], BACK[1], t))

	func opened() -> float:
		return 0.2 * e(OPEN[0], OPEN[0] + 0.12, t) + 0.8 * e(OPEN[0] + 0.27, OPEN[1], t)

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
		var s := light_on()
		var w := light_at()
		var on_stone: float = e(-0.9, 0.7, w.y)
		var o := opened()
		var P = Show.G.get("place")
		if P != null and is_instance_valid(P):
			var up := e(LIFT, LIFT + 0.3, t)
			var L: Dictionary = P.feast_light
			if t < OUT[1] + 0.02:
				L["power"] = s * (1.0 - 0.8 * on_stone)
				L["reach"] = 330.0
				L["wide"] = 0.0
				L["open"] = 1.0
				L["slit"] = 0.0
			else:
				# (HIS EYE under the water, his fight's own: slit, wide, its look, its pupil closing; lifted out, its light stays below)
				var home := e(DIVE, OVER, t)
				L["power"] = maxf(0.62 * minf(1.0, o * 1.6), 0.95 * up)
				L["reach"] = lerpf(lerpf(300.0, 560.0, up), 326.0, home)
				L["wide"] = 0.0 if home <= 0.0 else 86.0
				L["open"] = o * (1.0 - e(LIFT - 0.13, LIFT - 0.02, t))
				L["slit"] = lerpf(0.2, 0.055, e(SLIT[0], SLIT[1], t))
				L["look"] = gaze()
			L["at"] = Show.G["mid"] + Show.uv(w.x, w.y)
		var lit := Show.uv(w.x, w.y) - Show.uv(8.5, 0.0)
		deep.visible = t > 0.0 and t < ARMS + 1.0
		deep_mat.set_shader_parameter("light", lit.round())
		deep_mat.set_shader_parameter("strong", s * on_stone)
		deep_mat.set_shader_parameter("clock", t)
		deep_mat.set_shader_parameter("zoom", m.mgr.hero._cam.zoom.x if m.mgr.hero._cam != null else 1.0)
		deep_mat.set_shader_parameter("gloom", lerpf(0.34 * e(0.1, 0.8, t), 0.66, e(OUT[0], OUT[1], t)) * (1.0 - 0.45 * e(OPEN[0], OPEN[1], t)) * (1.0 - e(LIFT, ARMS + 0.8, t)))
		var hero = m.mgr.hero
		var off: Vector2 = Show.G["mid"] + Show.uv(w.x, w.y) - hero.position if not Show.G.is_empty() else Vector2(999, 0)
		var on_him: float = s * on_stone * clampf(1.0 - Vector2(off.x, off.y * 1.8).length() / 210.0, 0.0, 1.0)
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
		rings.queue_redraw()

	## (act1/eye_feast_draw.gd: which of his pictures it wants held)
	func wants() -> Array:
		return ["looms", "gape", "split", "rise", "eyedeep"] if t < SHUT + 0.4 else ["split", "rise", "chew", "spit", "gape"]

	## ALL OF HIM NOW, in his fight's own pictures (act1/eye_feast_draw.gd _body).
	func draw_him(dt: float) -> void:
		if t < LIFT:
			# (under the water already the very eye that will be lifted: seen through it, darker; slowly open, off to a side, back, on him, its pupil shut to a thread)
			var o := opened()
			if o > 0.02:
				var e0 := Show.W(EYE_AT.x + 0.05 * sin(t * 1.3), EYE_AT.y, -4.0 + 3.0 * sin(t * 2.1))
				var how0 := "shut" if o < 0.12 else ("half" if o < 0.55 else ("thin" if t > SLIT[1] else ("narrow" if t > SLIT[0] else "")))
				# (group `eyedeep`: seven looks across, half shut twice, shut, its pupil narrow, a thread)
				var d_: int = {"half": 8, "shut": 9, "narrow": 10, "thin": 11}.get(how0, clampi(roundi(3.0 + gaze() * 2.6), 0, 6))
				if how0 == "half" and o > 0.34:
					d_ = 7
				Show.put("deepeye", "eyedeep", d_, e0, e0.z - 60.0, false, lerpf(0.35, 1.0, e(0.02, 0.5, o)))
				Show.G["lamp"] = Vector4(e0.x, 34.0, e0.z + 40.0, 0.20 * o)
				Show.G["lamp_n"] = Show.G["frame"]
			return
		var at := Show.W(8.5, Show.FRONT_V)
		# --- the hill ---
		if t >= LOOM and t < LOOMED:
			Show.put("him", "looms", (t - LOOM) / (LOOMED - LOOM) * float(Show.man["groups"]["looms"]["pics"].size()), at)
		elif t >= LOOMED and t < SHUT:
			Show.put("him", "gape", fposmod((t - LOOMED) * 8.0, 8.0), at)
		elif t >= SHUT and t < DIVE:
			# (they shut: the split, backwards, at once)
			Show.put("him", "split", maxi(0, 7 - int((t - SHUT) / 0.2 * 8.0)), at)
		elif t >= DIVE:
			Show.put("him", "rise", maxf(0.0, 7.0 - (t - DIVE) / Feast.DIVE * 8.0), at)
		Show._drip(at, t > LOOM + 0.5 and t < SHUT, dt)
		_heave("hill", t >= LIFT, at, "up")
		_heave("dive", t >= DIVE + 0.26, at + Vector3(-30.0, 0, 20.0), "down")
		# --- the eye, on its tongue ---
		var root := at + Vector3(0, -40.0, 4.0)
		var hero := Show.W(Show.G["hero"].x, Show.G["hero"].y, 34.0)
		var from := Show.W(EYE_AT.x, EYE_AT.y, 0.0)
		var high := at + Vector3(-4.0 + sin(t * 1.7) * 9.0, 148.0 + sin(t * 2.3) * 6.0, 66.0)
		if t < SHUT + 0.12:
			# (out slowly, then higher and higher)
			var k := pow(e(LIFT, LIFTED, t), 0.9)
			var eye := from.lerp(high, k) + Vector3(sin(k * PI) * 34.0, 0, 0)
			# (it blinks as it comes out of the water: shut under it, and opens in the air)
			var how := "shut" if t < LIFT + 0.07 else ("half" if t < LIFT + 0.16 else "")
			var within := t > HOME + 0.14
			if t > HOME:
				# (back between the jaws, which shut over it)
				eye = high.lerp(at + Vector3(0, 52.0, 0), e(HOME, SHUT, t))
				how = "half" if t < HOME + 0.2 else "shut"
			Show.G["eye"] = eye
			var grown := e(LIFT, LIFTED, t)
			_neck(eye, root.lerp(from + Vector3(0, -70, -30), 1.0 - grown), grown, -260.0 if within else 26.0)
			# (held level, so that all of it is seen: its look goes down over the stone to him)
			Show._great(eye, eye + Vector3(clampf(hero.x - eye.x, -60.0, 60.0), -26.0, 100.0), how, "great", at.z - 90.0 if within else INF)
			if t > LIFT + 0.1 and t < HOME and Show.G["drips"].size() < 60 and randf() < (0.8 if t < LIFTED + 0.4 else 0.25):
				var T: PackedVector3Array = Show.G["tongue"]
				var i := randi_range(8, 32)
				Show.G["drips"].append({"p": T[i] + Vector3(randf_range(-30, 30), -18.0, 22.0), "l": randf_range(10.0, 34.0), "t": 0.2, "v": 0.0})
			_splash("eye", t >= LIFT + 0.12, from, false)
		# --- the two tentacles ---
		if t >= ARMS and t < SHUT + 0.5:
			for n in 2:
				_arm(n, dt)

	## Its tongue: out of the water under it, up in one slow S; never a heap of it.
	func _neck(eye: Vector3, root: Vector3, grown: float, over: float) -> void:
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
	func _arm(n: int, _dt: float) -> void:
		var s := -1.0 if n == 0 else 1.0
		var late := 0.16 * n
		var up := e(ARMS + late, ARMS + late + 1.0, t)
		var down := e(HANG + 0.1 * n, SHUT + 0.35, t)
		var k := up * (1.0 - down)
		var sway := sin(t * 1.9 + n * 1.3)
		# (number 6's own two bows, as the owner knows them, lengths from the stone's middle: root to tip; they come up out of the water uncurled, tip first, and bend over)
		var L: Array = BOWS[n]
		var hook := e(0.45, 1.0, k)
		var Q := []
		for i in L.size():
			var p: Vector3 = L[i]
			var u := i / float(L.size() - 1)
			# (how it stands before it has bent: straight up from its foot, a little out)
			var up_ := Vector3(L[0].x + s * 34.0 * u + 46.0 * sin(u * 5.0 - t * 5.0 + n) * u, -49.5 + 640.0 * u, p.z)
			p = up_.lerp(p, hook if u > 0.25 else maxf(hook, 0.55))
			p.y -= 700.0 * (1.0 - e(0.0, 0.62, k)) * (0.35 + 0.65 * u)
			p.x += s * (5.0 * sway + 6.0 * sin(t * 1.4 + u * 3.0 + n)) * u * u
			p.y += 6.0 * sin(t * 1.7 + u * 4.0 + n * 1.3) * u
			Q.append(p)
		var foot: float = 8.5 + (L[1] as Vector3).x / Show.UNIT
		Show._strung("come%d" % n, Q, [50.0, 49.0, 48.0, 46.0, 44.0, 42.0, 39.0, 34.0, 29.0, 23.5, 17.5, 11.0, 4.0])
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
		if J_.flip != null:
			J_.flip.set_shader_parameter("D", U)
		_splash("arm%d" % n, t >= ARMS + late + 0.12, Show.W(foot, 1.9), false)
		_splash("armd%d" % n, down > 0.8, Show.W(foot, 1.9), false)
		if k > 0.25 and Show.G["drips"].size() < 90:
			var J: PackedVector4Array = Show.G["limbs"]["come%d" % n].J
			for q in (3 if up < 1.0 else 1):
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
		var a := e(SWEEP[-1][0] - 0.6, SWEEP[-1][0] + 0.5, t)
		var at := Vector2(0, lerpf(30.0, -10.0, e(0.6, 1.7, t))).lerp(Vector2(0, -28), a)
		var z := lerpf(1.0, 1.42, a)
		a = e(OUT[0], OPEN[0], t)
		at = at.lerp(Vector2(0, -108), a)
		z = lerpf(z, 1.6, a)
		# (up and back with the eye: to where his fight looks from when all of him is up)
		a = e(LIFT, LOOMED - 0.3, t)
		at = at.lerp(Vector2(0, -192), e(LIFT + 0.1, LIFTED - 0.1, t))
		z = lerpf(z, 0.7255, a)
		a = e(DIVE, OVER, t)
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
