## THE MOTH'S ENTRANCE (floor 20, the top of the Quiet Tower), for boss_cine.gd: THE GREY ROUND THE TOWER IS HER (its art: src/art/moth_scene.ts,
## baked by tools/bake_moth_entrance.ts and tools/moth_tower_shape.py). Behind MOTH_INTRO, off: `--mothintro=1`.
## Her pictures are taken in, and the grey stands round the top, as he goes up the tower's stair (act3/tower.gd _through, the screen dark: `stand`);
## he is met the moment he is up, and it begins.
##   NO SOUND but his own steps and the book's small hum. The top small under a still grey sky; a great book alight on the lectern. He walks to it.
##   A fine dust sifts down on it; its lines go out, one by one, from the top, the hum thinning with them. The last goes: DARK, but for his cyan.
##   THE GREY PARTS: it was her wings. The tips of her feelers come up through the parting. He looks up. Then SHE OPENS, all at once, and holds.
##   ONE BEAT: the book is thrown, her dust goes over the whole picture; behind it all is as the fight has it, the camera at the game's own; it
##   tears open on her, in her fight's own body and place, her name comes up, and the fight begins.
## IT TOUCHES NOBODY, and nothing of it is left. She has no line; what the last chapter names is said once her fight is on (act3/tower.gd).
## THE GREY AND THE WINGS are one thing: two plates of her own wing, each turned on its root (the left the right's mirror), so lit that nothing
## of them shows but a soft grey; when they part the light is behind them. The tower stands before them (its shape cut out of them: `tower`).
## FLOOR 20 ANEW (quiet_anew.gd `last_word`): what lies on the stand is a small flame under a bell of glass; it does what the book does, at the same
## moments: it sinks as the lines went out, one after another, and the beat throws it. The grey is the fog's own white there, the tower the place's own.
extends RefCounted

static var MOTH_INTRO: bool = preload("res://scripts/late_flags.gd").of("boss_cines/moth", "MOTH_INTRO", false)

const Iso := preload("res://scripts/iso.gd")
## (THE MOTH PAINTED ANEW, act3/moth_anew.gd, off: the same scene, beat for beat, with her new wings on the grey and her live body between them)
const MothAnew := preload("res://scripts/act3/moth_anew.gd")
const Rig := preload("res://scripts/act3/moth_anew_rig.gd")
const Mv := preload("res://scripts/act3/moth_anew_moves.gd")
const DIR := "res://assets/act3/moth_entrance"

## THE TIMES (seconds): he stands, walks, is there; the first line goes, one after another; dark; it parts; she opens; she gathers; the beat;
## the dust over all of it, and torn open; the fight.
const WALK := [0.65, 2.05]
const CLOSE := [1.1, 1.95]
const FIRST := 2.0
const EACH := 0.32
const DARKNESS := FIRST + EACH * 6.0
const PART := DARKNESS + 0.85
const OPEN := PART + 1.3
const GATHER := OPEN + 1.5
const STRIKE := GATHER + 0.42
const COVER := STRIKE + 0.14
const TURN := COVER + 0.22
const TEAR := TURN + 0.24
const OVER := TEAR + 1.45

const ENTRANCE := {
	"switch": "MOTH_INTRO",
	"no_roar": true, "no_line": true,
	"walk": {"to": "mark", "until": WALK[1]},
	"looks": "looks",
	"cam": "cam",
	"long": OVER,
	"breath": 1.4,
	"no_ring": true,
	"zoom": 1.0, "ease": 14.0,
	## (behind the dust and as it tears open she is in her fight's own picture, wings and all: by the scene's own say)
	"open": [[COVER, OVER]],
	## (the cuts, in the dark and behind the dust: for a frame the camera is on its way)
	"flips": 2,
	"beats": [
		{"t": 0.0, "do": "own", "fn": "begun"},
		{"t": PART, "do": "own", "fn": "creak"},
		{"t": OPEN, "do": "own", "fn": "opens"},
		{"t": OPEN + 0.06, "do": "kick", "n": 2.6},
		{"t": STRIKE, "do": "own", "fn": "beat"},
		{"t": STRIKE + 0.05, "do": "hold", "secs": 0.07},
		{"t": STRIKE + 0.05, "do": "kick", "n": 9.0},
		{"t": STRIKE + 0.22, "do": "kick", "n": 5.0},
		{"t": STRIKE + 0.34, "do": "own", "fn": "shut"},
		{"t": TEAR - 0.55, "do": "name", "secs": 3.0, "at": 0.8},
	],
}


static func _low(c, name: String, db: float, pitch: float) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(name, db)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = pitch


static func begun(c, _b) -> void:
	stand(c.m, c.main)


## A great sail's rope taking the strain, far too big.
static func creak(c, _b) -> void:
	_low(c, "amb_f2", -2.5, 0.52)


## The only low sound of it.
static func opens(c, _b) -> void:
	_low(c, "thunder", -2.0, 0.42)
	_low(c, "gust", 1.0, 0.45)


static func beat(c, _b) -> void:
	_low(c, "explode", 2.0, 0.62)
	_low(c, "gust", 5.0, 0.72)
	_low(c, "whirl", 0.0, 0.6)


## The book, shut on the stones, inside the dust.
static func shut(c, _b) -> void:
	_low(c, "slam", 1.0, 0.92)


## THE SCENE SET ROUND THE TOP: made as he comes up to her, or as it begins if he came another way. None off the tower.
static func stand(m, main) -> void:
	if scene_of(m) != null or main == null or main.look == null or m.mgr == null or m.mgr.map == null or m.mgr.map.land == null or m.mgr.map.land.get("tower") == null:
		return
	var sc := Scene.new()
	sc.m = m
	sc.main = main
	var top: Dictionary = m.mgr.map.land["tower"]["top"]
	sc.foot = Iso.to_screen(float(top["cx"]), float(top["cy"]))
	sc.position = sc.foot
	sc.scale = Vector2(2, 2)
	m.set_meta("moth_scene", sc)
	main.look.flat_layer.add_child(sc)


static func scene_of(m):
	return m.get_meta("moth_scene") if m.has_meta("moth_scene") and is_instance_valid(m.get_meta("moth_scene")) else null


## Where he stands for it: before the book, a little to its left. He stands a breath where he came up, first.
const MARK := Vector2(-37, 5)
static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	if sc == null or c.t < WALK[0]:
		return c.hero.world
	return Iso.to_world(sc.foot + MARK * 2.0)


## Where he looks, a point of the floor: at the book; from the parting on, up at her.
static func looks(c) -> Vector2:
	var sc = scene_of(c.m)
	if sc == null:
		return c.hero.world
	var up: Vector2 = (Vector2(0, -40) if c.t < PART + 0.25 else Vector2(-20, -200)) * 2.0 + sc.foot - c.hero.position
	return c.hero.world + Iso.to_world(up)


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA: each shot held still; it goes from one to the next as he walks, in the dark, with her wings, and behind the dust.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	var t: float = c.t
	if sc == null:
		return {"at": c.hero.position + Vector2(0, -24), "zoom": 1.0}
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var at := Vector2(0, -26)
	var z := 0.72
	var b := _e(CLOSE[0], CLOSE[1], t)
	at = at.lerp(Vector2(-8, -34), b)
	z = exp(lerpf(log(0.72), log(2.6), b))
	if t >= DARKNESS + 0.3:
		at = Vector2(0, -126)
		z = 0.86
	b = 1.0 - pow(1.0 - clampf((t - OPEN) / 0.30, 0.0, 1.0), 3.0)
	at = at.lerp(Vector2(0, -151), b)
	z = lerpf(z, 0.70, b)
	if t >= TURN:
		# (her fight's place and the game's own zoom: the two of them, whole)
		at = Vector2(30, -120)
		b = _e(OVER - 0.75, OVER, t)
		z = lerpf(0.9, 1.0, b)
		at = at.lerp((c.hero.position - sc.foot) / 2.0 + Vector2(0, -12), b)
	return {"at": sc.foot + at * 2.0, "zoom": z * k}


const SKY := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tower : filter_nearest, repeat_disable;
uniform vec2 tower_at;
uniform vec2 tower_size;
uniform sampler2D fore : filter_linear, repeat_disable;
uniform sampler2D hind : filter_linear, repeat_disable;
uniform vec4 fore_at;      // (its root on its plate, dots; its whole length, dots; -)
uniform vec4 hind_at;
uniform vec2 root_f;       // (where her right wings hang from, game pixels from the lectern's foot)
uniform vec2 root_h;
uniform vec2 turn;         // (how far each is turned from straight up, radians: fore, hind)
uniform vec2 size;         // (each wing's length, game pixels)
uniform float flat_f = 1.0;// (how much of their breadth is seen: 1 square to us)
uniform float pale = 1.0;  // (how light the still grey is)
uniform float grey = 1.0;  // (1: the still grey; 0: her wings, and the night behind them)
uniform float back = 0.0;  // (the light behind her)
uniform float ahead = 0.0; // (what light falls on the side of her that is to us)
uniform float smear = 0.0; // (radians they have come in the last moment: the beat)
uniform float slit = 0.0;  // (1: the light comes only through the parting)
uniform vec2 halo = vec2(0.0, -190.0);
uniform float t = 0.0;
uniform vec2 bend;         // (how far their far ends trail behind: radians at the tip, fore, hind)
uniform float black = 0.0; // (1: nothing of it seen)
uniform float flare = 0.0; // (the scales of her eye-spots catching the light)
uniform sampler2D her : filter_nearest, repeat_disable;
uniform vec4 her_box;      // (one picture of her on her sheet, dots)
uniform vec4 her_at;       // (where, game pixels; its anchor on it, dots)
uniform float peep = 0.0;  // (she is behind her own wings, coming up through the parting)
uniform float close_by = 0.0; // (her feelers held together, game pixels in from where they stand)
varying vec2 w;
void vertex() { w = VERTEX; }
float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y * 7.13 + p.x); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { return 0.55 * vn(p) + 0.29 * vn(p * 2.03 + 7.1) + 0.16 * vn(p * 4.1 + 3.7); }
vec4 wing(vec2 p, float s, bool hd, float phi, out vec2 uv) {
	vec2 q = vec2(p.x * s, p.y) - (hd ? root_h : root_f);
	q.x /= flat_f;
	phi -= (hd ? bend.y : bend.x) * pow(length(q) / (hd ? size.y : size.x), 1.6);
	vec2 c = vec2(sin(phi), -cos(phi));
	uv = vec2(dot(q, c), dot(q, vec2(-c.y, c.x))) / (hd ? size.y : size.x);
	vec4 a = hd ? hind_at : fore_at;
	vec2 at = a.xy + uv * a.z;
	vec2 sz = vec2(hd ? textureSize(hind, 0) : textureSize(fore, 0));
	if (at.x < 0.0 || at.y < 0.0 || at.x >= sz.x || at.y >= sz.y) return vec4(0.0);
	return hd ? texture(hind, at / sz) : texture(fore, at / sz);
}
vec3 night(vec2 p) {
	float g = exp(-length((p - halo) * vec2(1.0, 1.25)) / 260.0) * back;
	vec3 c = vec3(0.018, 0.022, 0.042) + vec3(0.30, 0.36, 0.50) * g * 0.62;
	c = mix(c, vec3(0.50, 0.58, 0.76) * exp(-abs(p.x) / 60.0) * (0.75 + 0.35 * fbm(p / 40.0)), slit * 0.85);
	c += vec3(0.022, 0.026, 0.040) * fbm(p / vec2(210.0, 90.0)) * back;
	vec2 cell = floor(p / 46.0);
	vec2 o = (vec2(h21(cell + 3.1), h21(cell + 9.7)) * 0.8 + 0.1) * 46.0;
	vec2 d = abs(p - cell * 46.0 - o);
	float lit = step(0.72, h21(cell + 17.0)) * min(1.0, back * 1.4);
	float big = step(0.93, h21(cell + 17.0));
	if (max(d.x, d.y) < 0.8 || (big > 0.5 && min(d.x, d.y) < 0.5 && max(d.x, d.y) < 3.2)) c = mix(c, vec3(0.80, 0.87, 1.0), lit);
	if (peep > 0.0) {
		vec2 q = p - her_at.xy;
		q.x += sign(q.x) * close_by;
		vec2 d = floor(q * 2.0) + her_at.zw;
		if (d.x > 0.0 && d.y > 0.0 && d.x < her_box.z && d.y < her_box.w) {
			vec4 g = texture(her, (her_box.xy + d) / vec2(textureSize(her, 0)));
			c = mix(c, g.rgb * vec3(0.80, 0.86, 1.05), g.a * peep);
		}
	}
	return c;
}
void fragment() {
	vec2 p = floor(w * 2.0) / 2.0 + 0.25;
	vec2 m = (p - tower_at) / tower_size;
	// (before the tower's foot alone: it is lost in what is under it)
	float over = 1.0;
	if (m.x > 0.0 && m.y > 0.0 && m.x < 1.0 && m.y < 1.0 && texture(tower, m).r > 0.5) {
		over = smoothstep(34.0, 82.0, p.y + 0.10 * abs(p.x) + 26.0 * pow(abs(p.x) / 215.0, 2.0));
		if (over <= 0.0) discard;
	}
	vec3 col = night(p);
	float glow = exp(-length((p - halo) * vec2(0.8, 1.0)) / 330.0);
	if (slit > 0.0) glow = mix(glow, 1.5 * exp(-abs(p.x) / 105.0) * exp(-max(0.0, p.y - halo.y) / 300.0), slit);
	for (int n = 0; n < 4; n++) {
		bool hd = n < 2;
		float s = mod(float(n), 2.0) < 0.5 ? -1.0 : 1.0;
		float phi = hd ? turn.y : turn.x;
		vec2 uv;
		if (smear > 0.0) for (int k = 4; k >= 1; k--) {
			vec4 g = wing(p, s, hd, phi - smear * float(k) / 4.0, uv);
			if (g.a > 0.0) col = mix(col, vec3(0.60, 0.64, 0.76) * (0.45 + 1.2 * g.r), (0.62 - 0.11 * float(k)) * smoothstep(0.30, 0.62, vn(vec2(length(uv) * 58.0, s * 7.0 + float(k)))));
		}
		vec4 g = wing(p, s, hd, phi, uv);
		if (g.a <= 0.0) {
			// (a hand of dark on what lies behind it)
			vec2 u2;
			if (wing(p - vec2(5.0 * s, 9.0), s, hd, phi, u2).a > 0.0) col *= 0.55;
			continue;
		}
		float L = hd ? size.y : size.x;
		float e = g.a * 0.1 * L;
		float lum = dot(g.rgb, vec3(0.35, 0.4, 0.25));
		float ang = atan(uv.y, uv.x);
		float r = length(uv);
		// (cupped between its veins, and along its fold)
		float fold = 0.5 + 0.5 * sin(ang * (hd ? 28.0 : 52.0) + 0.7 * sin(r * 6.0));
		float crease = smoothstep(-0.02, 0.05, ang - (hd ? 0.95 : 0.42));
		vec3 c = g.rgb * ahead * (0.80 + 0.34 * fold - 0.26 * crease) * vec3(1.02, 1.02, 1.12);
		// (THE LIGHT THROUGH IT: more where it is thin, out toward its edge; none through its veins)
		float thin = 0.25 + 0.75 * smoothstep(0.12, 0.95, r);
		c += g.rgb * vec3(0.92, 1.0, 1.22) * back * glow * thin * (0.75 + 0.5 * fold) * 2.7;
		// (AND ALONG ITS EDGE)
		float edge = 1.0 - smoothstep(1.2, 2.0, e);
		float fringe = 1.0 - smoothstep(2.0, 9.0, e);
		c += vec3(0.74, 0.82, 1.0) * back * (0.30 + glow) * (edge * 0.85 + fringe * 0.30 * (0.3 + 2.0 * lum));
		c += vec3(1.0, 0.34, 0.72) * flare * smoothstep(0.10, 0.22, g.r - g.g) * (0.5 + 1.6 * g.r);
		col = c;
	}
	if (m.x > 0.0 && m.y > 0.0 && m.x < 1.0 && m.y < 1.0 && texture(tower, m).r > 0.5) col = vec3(0.020, 0.024, 0.045);
	// THE STILL GREY: soft, large, very faintly breathing; nothing in it that says what it is
	if (grey > 0.0) {
		vec2 q = p - vec2(0.0, -40.0);
		float a = atan(q.x, -q.y);
		float r = length(q * vec2(1.0, 1.35));
		float f = fbm(vec2(p.x / 300.0 + 4.0, p.y / 150.0 + 0.05 * t));
		float drape = 0.5 + 0.5 * sin(a * 7.0 + 3.0 * fbm(vec2(a * 2.0, r / 420.0)) + 0.4 * sin(t * 0.7));
		float v = 0.30 + 0.26 * (f - 0.45) + 0.045 * drape * smoothstep(140.0, 420.0, r) - 0.10 * smoothstep(250.0, 700.0, r) + 0.03 * sin(t * 0.7);
		v = floor(v * 96.0 * pale + 0.5) / (96.0 * pale);
		col = mix(col, mix(vec3(0.97, 0.985, 1.05), vec3(1.0, 1.0, 1.015), step(1.1, pale)) * v * pale, grey);
	}
	COLOR = vec4(mix(col, vec3(0.012, 0.014, 0.030), black), over);
}"""

## (what of the tower is dark, and what of it the book, he and her own light keep from the dark)
const DARK := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tower : filter_nearest, repeat_disable;
uniform vec2 tower_at;
uniform vec2 tower_size;
uniform float dark = 0.5;
uniform float foot = 1.0; // (its foot lost in the grey, and so no dark on it)
uniform vec4 book;   // (where, how wide, how strong)
uniform vec4 him;
uniform vec4 sky;    // (the light over the wall)
varying vec2 w;
void vertex() { w = VERTEX; }
float pool(vec4 l, vec2 p) { return l.w * pow(max(0.0, 1.0 - length((p - l.xy) * vec2(1.0, 1.7)) / l.z), 1.5); }
void fragment() {
	vec2 p = floor(w * 2.0) / 2.0 + 0.25;
	vec2 m = (p - tower_at) / tower_size;
	if (m.x < 0.0 || m.y < 0.0 || m.x > 1.0 || m.y > 1.0 || texture(tower, m).r < 0.5) discard;
	float k = clamp(pool(book, p) + pool(him, p) + pool(sky, p), 0.0, 1.0);
	COLOR = vec4(0.012, 0.014, 0.030, dark * (1.0 - floor(k * 24.0 + 0.5) / 24.0));
	COLOR.a *= 1.0 - foot * smoothstep(34.0, 82.0, p.y + 0.10 * abs(p.x) + 26.0 * pow(abs(p.x) / 215.0, 2.0));
}"""

## HER DUST OVER THE WHOLE PICTURE: torn sheets of grey scales driven at us, one over another, till nothing else is seen (`cover`), and torn open
## again from the middle (`tear`).
const DUST := """shader_type canvas_item;
render_mode unshaded;
uniform vec2 screen = vec2(1266.0, 585.0);
uniform float cover = 0.0;
uniform float tear = 0.0;
uniform float t = 0.0;
float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y * 7.13 + p.x); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
void fragment() {
	vec2 p = floor(UV * screen / 2.0) * 2.0 - screen * vec2(0.5, 0.42);
	float k = 585.0 / screen.y;
	p *= k;
	float r = length(p);
	vec2 way = p / max(r, 1.0);
	vec4 c = vec4(0.0);
	for (int i = 0; i < 4; i++) {
		float f = float(i);
		// (each sheet nearer than the last: bigger, quicker, paler; all of them coming at us, and so growing)
		float near = (0.55 + 0.30 * f) * (0.55 + t * (1.5 + 0.5 * f));
		vec2 q = p / near + vec2(f * 317.0, f * 131.0);
		float n = 0.56 * vn(q / vec2(150.0, 86.0)) + 0.28 * vn(q / vec2(58.0, 36.0)) + 0.16 * vn(q / 17.0);
		float on = cover * 1.35 - f * 0.12 - n;
		float off = tear * 1.75 - f * 0.10 - n - 0.42 * clamp(r / 640.0, 0.0, 1.0);
		if (on < 0.0 || off > 0.0) continue;
		// (scales: long, overlapping like slates, laid along the way they fly, each its own grey, lit at its free end)
		float turn = atan(p.y, p.x) / 6.2832 + 0.5;
		float rows = pow(r + 8.0, 0.72) * 0.62 / (0.8 + 0.25 * f) - t * (34.0 + 12.0 * f);
		float row = floor(rows);
		float many = 74.0 - 12.0 * f;
		float across = turn * many + 0.5 * mod(row, 2.0) + 0.35 * h21(vec2(row, f));
		vec2 cell = vec2(floor(across), row);
		vec2 u = vec2(fract(across) - 0.5, fract(rows));
		float g = 0.20 + 0.065 * f + 0.15 * h21(cell + f * 9.0) + 0.30 * (n - 0.5);
		// (rounded at its free end, and the shade of the next under it)
		float end = u.y + 1.5 * u.x * u.x;
		g += end > 0.93 ? -0.10 : 0.10 * u.y * u.y;
		if (abs(u.x) > 0.46) g -= 0.05;
		float edge = min(on, tear > 0.0 ? -off : 1.0);
		if (edge < 0.014) g += 0.13;
		else if (edge < 0.05) g -= 0.06;
		if (h21(cell + 71.0) > 0.95) g += 0.16;
		c = vec4(vec3(0.95, 0.96, 1.07) * g, 1.0);
	}
	COLOR = c;
}"""

const CANDLE := Color("#ffe9b8")
const CYAN := Color("#3fe0e8")


## THE SCENE'S OWN THINGS, by its clock; all of it gone, and the place, the sound and the picture's grain as they were, at its end or cut short.
class Scene extends Node2D:
	const LINES := 6
	var m
	var main
	var foot := Vector2.ZERO
	var him := Vector2(-37, 5)
	var _d: Dictionary
	var _sheets := {}
	var _sky: Polygon2D
	var _dark: Polygon2D
	var _fore: Sprite2D
	var _hers: Sprite2D
	var _open: Sprite2D
	var _lines: Array = []
	var _fly: Sprite2D
	var _leaves: Array = []
	var _light: Node2D
	var _moon: Node2D
	var _dust: Node2D
	var _sheet: ColorRect
	var _over: CanvasLayer
	var _soft: GradientTexture2D
	var _hum: Array = []
	var _t := 0.0
	var _lit := 6.0
	var _gone := 0
	var _begun := false
	var _turned := false
	var _was_dark := false
	var _was_grain := -1
	## (floor 20 anew: the place that keeps the last word as a flame, and the bell it is under here)
	var _place = null
	var _bell: Node2D
	var _thrown_for := -1.0
	var _done := false
	var _rig = null
	var _live: Sprite2D
	var _lids: Array = []

	## Her live body: `P` her pose, its trunk (or, `foot`, the floor under her) at `at`, game pixels.
	func _alive(P: Dictionary, wings: bool, at: Vector2, big: float, t: float, by_foot := false) -> void:
		_rig.clock = t
		_rig.wings = wings
		_rig.look_to = Vector3(300, 330, 300)
		_rig.pose(func(_u: float) -> Dictionary: return P, 0.0, PI / 4.0)
		_rig.draw()
		_live.scale = Vector2.ONE * 0.5 * big
		_live.offset = -Vector2(Rig.AX, Rig.AY) if by_foot else -Rig.dot_of(_rig.bone(Rig.B_TRUNK).origin).round()
		_live.position = at

	static func _e(a: float, b: float, t: float) -> float:
		var v := clampf((t - a) / (b - a), 0.0, 1.0)
		return v * v * (3.0 - 2.0 * v)

	func _tex(name: String) -> Texture2D:
		if MothAnew.MOTH_ANEW and name.begins_with("wing_"):
			return load("res://assets/act3/moth_anew/plate_%s.png" % name.substr(5))
		if name == "tower" and _place != null:
			return _place.top_shape()
		if not _sheets.has(name):
			_sheets[name] = load("%s/%s.png" % [DIR, name])
		return _sheets[name]

	func _quad(code: String, z: int) -> Polygon2D:
		var q := Polygon2D.new()
		q.polygon = PackedVector2Array([Vector2(-1000, -900), Vector2(1000, -900), Vector2(1000, 700), Vector2(-1000, 700)])
		var u := ShaderMaterial.new()
		u.shader = Shader.new()
		u.shader.code = code
		u.set_shader_parameter("tower", _tex("tower"))
		u.set_shader_parameter("tower_at", Vector2(-275, -215))
		u.set_shader_parameter("tower_size", Vector2(550, 400))
		q.material = u
		q.z_index = z
		add_child(q)
		return q

	func _pic(name: String, z: int) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.scale = Vector2(0.5, 0.5)
		s.region_enabled = true
		s.z_index = z
		add_child(s)
		_show(s, name)
		return s

	func _show(s: Sprite2D, name: String) -> void:
		var a: Array = _d["pics"][name]
		# (HER OLD BODY'S SHEETS are never seen with her new one, 29 MB: _rig is in their place)
		s.texture = _tex(str(a[0])) if not (MothAnew.MOTH_ANEW and str(a[0]) in ["body-0", "fight"]) else null
		s.region_rect = Rect2(a[1], a[2], a[3], a[4])
		s.offset = -Vector2(a[5], a[6])

	func _ready() -> void:
		# (after she and the stage have set their own pictures for the frame)
		process_priority = 50
		_d = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/scene.json"))
		if main.prison_anew != null and main.prison_anew.has_method("last_word"):
			_place = main.prison_anew
		# (the near wall whole and the wall's top, which the floor leaves black; under the grey, over all that stands)
		var cope := Sprite2D.new()
		cope.centered = false
		cope.texture = _tex("coping") if _place == null else null
		cope.position = Vector2(-275, -215)
		cope.scale = Vector2(0.5, 0.5)
		cope.z_index = 57
		cope.visible = _place == null
		add_child(cope)
		_sky = _quad(SKY, 58)
		_sky.material.set_shader_parameter("pale", 1.0 if _place == null else 2.5)
		for k in ["fore", "hind"]:
			var a: Array = _d["wings"][k] if not MothAnew.MOTH_ANEW else {"fore": [22.32, 89.28, 744.0], "hind": [16.56, 49.68, 552.0]}[k]
			_sky.material.set_shader_parameter(k, _tex("wing_" + k))
			_sky.material.set_shader_parameter(k + "_at", Vector4(a[0], a[1], a[2], 0))
		_dark = _quad(DARK, 60)
		_fore = _pic("open0", 61)
		_fore.visible = false
		_hers = _pic("fight7", 61)
		_hers.visible = false
		if MothAnew.MOTH_ANEW:
			_rig = Rig.new()
			add_child(_rig)
			_live = Sprite2D.new()
			_live.centered = false
			_live.texture = _rig.view.get_texture()
			_live.material = preload("res://scripts/anew.gd").ink(Rig.inks(), Rig.LOOK)
			_live.material.set_shader_parameter("edge", Color("#c3cad9"))
			_live.z_index = 61
			_live.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			_live.visible = false
			add_child(_live)
			for i in 2:
				var w2 := Sprite2D.new()
				w2.centered = false
				w2.texture = load("res://assets/act3/moth_anew/plate_fore.png")
				w2.scale = Vector2(0.44, 0.44 if i == 0 else -0.44)
				w2.offset = -Vector2(22.32, 89.28)
				w2.z_index = 63
				var solid := ShaderMaterial.new()
				solid.shader = Shader.new()
				# (its clearness there says how far a dot is from its edge: here it is whole)
				solid.shader.code = "shader_type canvas_item;\nvarying vec4 tint;\nvoid vertex() { tint = COLOR; }\nvoid fragment() { vec4 g = texture(TEXTURE, UV); if (g.a < 0.003) discard; COLOR = vec4(g.rgb * tint.rgb, 1.0); }"
				w2.material = solid
				w2.visible = false
				add_child(w2)
				_lids.append(w2)
		_open = _pic("bookOpen", 62)
		for i in LINES:
			_lines.append(_pic("line%d" % i, 62))
		for i in 7:
			_leaves.append(_pic("leaf%d" % (i % 5), 62))
		_fly = _pic("flung0", 62)
		if _place != null or MothAnew.MOTH_ANEW:
			_bell = Node2D.new()
			_bell.z_index = 62
			_bell.draw.connect(_draw_bell)
			add_child(_bell)
		_soft = GradientTexture2D.new()
		_soft.width = 128
		_soft.height = 128
		_soft.fill = GradientTexture2D.FILL_RADIAL
		_soft.fill_from = Vector2(0.5, 0.5)
		_soft.fill_to = Vector2(1.0, 0.5)
		var g := Gradient.new()
		g.offsets = PackedFloat32Array([0.0, 0.35, 1.0])
		g.colors = PackedColorArray([Color(1, 1, 1, 1), Color(1, 1, 1, 0.36), Color(1, 1, 1, 0)])
		_soft.gradient = g
		_light = Node2D.new()
		_light.z_index = 63
		var plus := CanvasItemMaterial.new()
		plus.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		_light.material = plus
		_light.draw.connect(_draw_light)
		add_child(_light)
		# (what is left of the cold light behind her as the dust opens: gone as her fight begins)
		_moon = Node2D.new()
		_moon.visible = false
		_moon.draw.connect(func() -> void:
			_moon.draw_texture_rect(_soft, Rect2(48 - 330, -150 - 190, 660, 380), false, Color(0.42, 0.50, 0.72, 0.55)))
		add_child(_moon)
		_dust = Node2D.new()
		_dust.z_index = 64
		_dust.draw.connect(_draw_dust)
		add_child(_dust)
		_over = CanvasLayer.new()
		_over.layer = 1
		_sheet = ColorRect.new()
		_sheet.set_anchors_preset(Control.PRESET_FULL_RECT)
		_sheet.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_sheet.visible = false
		var sm := ShaderMaterial.new()
		sm.shader = Shader.new()
		sm.shader.code = DUST
		_sheet.material = sm
		_over.add_child(_sheet)
		add_child(_over)
		# THE BOOK'S HUM: two players of one sound, each beginning as the other ends, so that it has no seam
		for i in 2:
			var p := AudioStreamPlayer.new()
			p.stream = load("res://assets/sound/singing_stones_1.mp3")
			p.bus = &"Effects"
			p.pitch_scale = 1.35
			p.volume_db = -80.0
			add_child(p)
			_hum.append(p)
		if main.look._dark != null:
			_was_dark = main.look._dark.visible
			main.look._dark.visible = false
		_was_grain = get_viewport().canvas_item_default_texture_filter
		_at(0.0)

	## (all of it taken away again)
	func _exit_tree() -> void:
		_give_back()

	func _give_back() -> void:
		if _done:
			return
		_done = true
		if is_instance_valid(main) and main.look != null and is_instance_valid(main.look) and main.look._dark != null and is_instance_valid(main.look._dark):
			main.look._dark.visible = _was_dark
		if _was_grain >= 0 and get_viewport() != null:
			get_viewport().canvas_item_default_texture_filter = _was_grain
		if is_instance_valid(main) and main.hero != null and is_instance_valid(main.hero) and main.hero.tails != null:
			main.hero.tails.pull = Vector2.ZERO
		if is_instance_valid(m):
			m.visible = true
			if m.has_meta("moth_scene"):
				m.remove_meta("moth_scene")

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			queue_free()
			_give_back()
			return
		var c = m.cine
		if c == null or not is_instance_valid(c):
			# (over, or cut short; or he is not met yet: up the stair in the dark, no longer than that)
			_t += dt
			if _begun or _t > 6.0:
				_give_back()
				queue_free()
			else:
				m.visible = false
			return
		_begun = true
		var t: float = c.t
		# NO MUSIC, nor any of the place's own sounds: asked for frame by frame, so that they come back by themselves whatever becomes of the scene
		if main.music != null and t < OVER - 0.75:
			main.music.quiet(0.2)
		_hums(t)
		if not _turned:
			m.visible = false
			m._sprite.visible = false
			if t >= TURN:
				_turn(c)
			else:
				_at(t)
		if _turned:
			# HER FIGHT'S OWN BODY, in its place: open to us as she was, and from there up into her hover, at the top of its beat as her fight begins
			# (the first of these pictures is that beat's own first, dot for dot)
			m.face = Vector2(1, 1).normalized()
			m.h2.a1["beat"] = 0.0
			var up := _e(TEAR + 0.72, OVER - 0.2, t)
			var there := t >= OVER - 0.2
			m.visible = there
			_hers.visible = not there
			if there:
				m._sprite.visible = true
			else:
				m._sprite.visible = false
				_show(_hers, "fight%d" % roundi(7.0 * (1.0 - up)))
				_hers.position = (m.position + m._sprite.position - foot) / 2.0
			if _rig != null:
				_hers.visible = false
				_live.visible = not there
				if not there:
					# (thrown wide to us as the dust opens; and from there up into her hover's own first moment)
					var wide := Mv._with(Mv.REST, {"pitch": 70.0, "wing": 6.0, "sweep": 10.0, "z": 250.0, "head": -30.0, "reach": 0.7, "twist": 0.0, "eyes": 1.0})
					var P := Mv.mixed(wide, Mv.at("idle", 0.0), up)
					P["wing"] = float(P["wing"]) - 34.0 * sin(PI * up)
					_rig.eyes = clampf(float(P["eyes"]) * 1.4 - 0.4, 0.0, 1.0)
					_live.material.set_shader_parameter("edge", Color(0.74, 0.22, 0.42, 1.0))
					_live.modulate = Color.WHITE
					_alive(P, true, (m.position + m._sprite.position - foot) / 2.0, 1.0, t, true)
			_moon.visible = true
			_moon.modulate.a = 1.0 - _e(OVER - 0.6, OVER, t)
		_sheets_of_dust(t)
		var small: bool = main.hero._cam != null and main.hero._cam.zoom.x < 0.99
		get_viewport().canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_LINEAR if small and not _turned else _was_grain

	## BEHIND THE DUST: the top as the fight has it, and she in it.
	func _turn(_c) -> void:
		_turned = true
		for n in get_children():
			if n is CanvasItem:
				n.visible = false
		if main.look._dark != null:
			main.look._dark.visible = _was_dark

	func _hums(t: float) -> void:
		var v := clampf(_lit / LINES, 0.0, 1.0)
		if t > DARKNESS:
			for p in _hum:
				p.stop()
			return
		var long: float = _hum[0].stream.get_length() / _hum[0].pitch_scale
		for i in 2:
			var p: AudioStreamPlayer = _hum[i]
			var at := fposmod(t + long * 0.5 * i, long)
			if not p.playing or at < p.get_meta("at", INF):
				if at < 0.1 or not p.has_meta("at"):
					p.play(at * p.pitch_scale)
			p.set_meta("at", at)
			# (each swelling and dying away, the two together level)
			p.volume_db = linear_to_db(maxf(0.0001, 0.34 * sin(PI * at / long) * pow(v, 0.8) * minf(1.0, t / 0.4 + 0.2)))

	# --- the scene at a moment ---

	func _u(k: String, v) -> void:
		_sky.material.set_shader_parameter(k, v)

	func _at(t: float) -> void:
		_t = t
		var parted := _e(PART, OPEN, t)
		# (she opens: thrown wide, a little past, and settling back)
		var o := clampf((t - OPEN) / 0.30, 0.0, 1.0)
		var wide := 1.0 - pow(1.0 - o, 3.0)
		var after := maxf(0.0, t - OPEN - 0.30)
		var past := sin(minf(after * 5.2, PI)) * exp(-after * 2.4)
		var gather := _e(GATHER, STRIKE - 0.03, t)
		var hit := clampf((t - STRIKE) / 0.10, 0.0, 1.0)
		var on := maxf(0.0, t - STRIKE)
		# --- the light ---
		_lit = clampf(LINES - (t - FIRST) / EACH, 0.0, 6.0) if t > FIRST else 6.0
		var gone := LINES - ceili(_lit)
		if gone > _gone:
			_gone = gone
			_tick(gone)
		var lit := _lit / LINES
		var night := _e(DARKNESS - 0.12, DARKNESS + 0.10, t)
		var close := _e(CLOSE[0], CLOSE[1], t)
		var grey := 1.0 if t < DARKNESS + 0.25 else 0.0
		_u("t", t)
		_u("grey", grey)
		_u("black", night * (1.0 - _e(PART - 0.05, PART + 0.5, t)))
		_u("back", 1.0 if hit <= 0.0 else 0.95)
		_u("ahead", lerpf(0.05 + 0.13 * parted, 0.62, wide))
		_u("slit", 1.0 - wide)
		_u("flare", (sin(PI * clampf((t - OPEN - 0.10) / 0.62, 0.0, 1.0)) if t > OPEN else 0.0) * 0.85)
		# --- her wings ---
		var breath := sin((t - OPEN) * 2.1) * minf(1.0, after * 1.4)
		var f := lerpf(lerpf(5.0, 21.0, parted), 77.0, wide) + 7.0 * past + 1.3 * breath
		var h := lerpf(lerpf(62.0, 80.0, parted), 126.0, wide) + 6.0 * past + 1.6 * sin((t - OPEN) * 2.1 - 0.6) * minf(1.0, after * 1.4)
		f = lerpf(lerpf(f, 46.0, gather), 112.0, hit) + 5.0 * minf(1.0, on * 4.0)
		h = lerpf(lerpf(h, 104.0, gather), 152.0, hit) + 5.0 * minf(1.0, on * 4.0)
		_u("turn", Vector2(deg_to_rad(f), deg_to_rad(h)))
		# (their far ends trail behind each stroke, and come up after it)
		var trail := -0.55 * sin(PI * o) * (1.0 - o * 0.3) + 0.16 * past
		trail += 0.20 * sin(PI * gather) * (1.0 - hit) - 0.10 * (1.0 - parted) * (1.0 - wide)
		trail += -0.42 * sin(PI * clampf((t - STRIKE) / 0.26, 0.0, 1.0)) if t > STRIKE else 0.0
		_u("bend", Vector2(-trail, -trail * 0.7) * -1.0)
		_u("size", Vector2(lerpf(840.0, 446.0, wide), lerpf(600.0, 330.0, wide)))
		_u("smear", deg_to_rad(maxf(26.0 * sin(PI * o) if o < 1.0 else 0.0, 46.0 * sin(PI * clampf((t - STRIKE) / 0.24, 0.0, 1.0)) if t > STRIKE else 0.0)))
		# --- her ---
		var at := Vector2(0, -184).lerp(Vector2(0, -196), hit) + Vector2(0, -26.0 * minf(1.0, on * 3.0) * hit)
		var hang := Vector2(0, -184).lerp(Vector2(0, 0), 0.0)
		var rf := Vector2(12, 90).lerp(at + Vector2(20, -20), wide)
		var rh := Vector2(20, 90).lerp(at + Vector2(15, 5), wide)
		_u("root_f", rf)
		_u("root_h", rh)
		_u("halo", at + Vector2(0, -20))
		var name := "hold0"
		if t < OPEN + 0.42:
			name = "open%d" % clampi(int((t - OPEN + 0.05) / 0.47 * 7.0), 0, 6)
		elif t < GATHER:
			name = "hold%d" % (int((t - OPEN - 0.42) * 7.0) % 8)
		elif t < STRIKE:
			name = "gather%d" % clampi(int(gather * 3.0), 0, 2)
		else:
			name = "lift%d" % clampi(int(on / 0.07), 0, 2)
		_show(_fore, name)
		_fore.visible = t >= OPEN
		_fore.position = hang if t < STRIKE else at
		# (come out of the dark as they open)
		var l := lerpf(0.35, 1.2, wide)
		_fore.modulate = Color(l * 0.90, l * 0.93, l * 1.06)
		if _rig != null:
			# (HER LIVE BODY in place of those pictures, the same beats: her feelers come up as she opens, she breathes and looks; draws herself down
			# before the beat; and is thrown up by it)
			_fore.visible = false
			_live.visible = t >= OPEN
			if t >= PART:
				var P := Mv._with(Mv.REST, {"pitch": 20.0 + 3.0 * breath, "z": 260.0, "reach": 1.0, "curl": 40.0, "head": lerpf(-34.0, 0.0, wide), "look": 1.0,
					"tongue": 0.12 + 0.75 * _e(OPEN + 0.5, OPEN + 1.1, t) * (1.0 - gather)})
				P["pitch"] = lerpf(lerpf(float(P["pitch"]), 6.0, gather), 48.0, hit)
				P["reach"] = lerpf(1.0, 0.45, gather * (1.0 - hit))
				_rig.wind = Vector3(0, -30.0 * sin(PI * hit) + 5.0 * breath + 26.0 * (1.0 - wide), 0)
				_live.modulate = Color(l * 0.98, l * 0.96, l * 0.95)
				_alive(P, false, _fore.position + Vector2(0, 12.0 * gather * (1.0 - hit)), 1.55, t)
		# (before that: her feelers, coming up through the parting, held together, feeling)
		var up := _e(PART + 0.45, OPEN - 0.05, t)
		_u("peep", 1.0 if up > 0.0 and t < OPEN else 0.0)
		if up > 0.0:
			var a: Array = _d["pics"]["hold%d" % (int(t * 9.0) % 8)]
			if _rig == null:
				_u("her", _tex(str(a[0])))
			_u("her_box", Vector4(a[1], a[2], a[3], a[4]))
			if _rig != null:
				a = [0, 0, 0, 806, 700, 403, 392]
				_u("her", load("res://assets/act3/moth_anew/peep.png"))
				_u("her_box", Vector4(0, 0, 806, 700))
				# (her new feelers are thrown wider and stand lower over her)
				_u("her_at", Vector4(0, lerpf(-88.0, -146.0, up) + 2.0 * sin(t * 11.0), a[5], a[6]))
				up = -1.0
			if up >= 0.0:
				_u("her_at", Vector4(0, lerpf(-52.0, -92.0, up) + 2.0 * sin(t * 11.0), a[5], a[6]))
			_u("close_by", 9.0 - 4.0 * sin(t * 6.0))
		# --- the tower ---
		var d: ShaderMaterial = _dark.material
		var dk := lerpf(lerpf(0.46 if _place == null else 0.12, 0.74 if _place == null else 0.6, close), 0.985, night)
		dk = lerpf(dk, 0.95, _e(PART, PART + 0.6, t))
		d.set_shader_parameter("dark", lerpf(dk, 0.56, wide))
		d.set_shader_parameter("foot", 1.0 - night)
		d.set_shader_parameter("book", Vector4(0, -34, 50.0 + 130.0 * lit, 1.1 * sqrt(lit)))
		d.set_shader_parameter("sky", Vector4(0, -120, 330, lerpf(0.30 * parted, 0.95, wide)))
		var hp: Vector2 = (main.hero.position - foot) / 2.0
		him = hp
		d.set_shader_parameter("him", Vector4(hp.x, hp.y - 14, 40, lerpf(0.5, 0.26, night * (1.0 - wide))))
		# --- the book ---
		var v := lerpf(lerpf(0.16, 0.34, wide), 0.92, pow(lit, 0.7))
		if night > 0.0 and wide <= 0.0:
			v = lerpf(v, 0.07, night)
		_open.visible = t < STRIKE + 0.03 and _bell == null
		_open.modulate = Color(v, v * 0.97, v * lerpf(1.1, 0.86, lit))
		# (it stirs before the beat takes it)
		for i in LINES:
			# (from the top; each flares a moment as it goes)
			var on2 := clampf(_lit - float(LINES - 1 - i), 0.0, 1.0)
			_lines[i].visible = on2 > 0.0 and _bell == null
			_lines[i].modulate = Color(1.0, lerpf(0.55, 0.86, on2), lerpf(0.2, 0.50, on2), on2)
		_thrown(t - STRIKE - 0.03)
		if _bell != null:
			_thrown_for = t - STRIKE - 0.03
			_bell.modulate = Color(v, v, v * 1.04)
			_bell.queue_redraw()
		if _rig != null:
			# (HER WINGS CLOSE OVER THE FLAME: two darks come in from either side in six slow steps, as it sinks; they meet over it, and it is out)
			var shut := _e(CLOSE[1] - 0.75, DARKNESS - 0.15, t)
			for i in 2:
				var w2: Sprite2D = _lids[i]
				w2.visible = t > CLOSE[1] - 0.05 and t < DARKNESS + 0.28
				var sd := -1.0 if i == 0 else 1.0
				w2.position = Vector2(sd * lerpf(262.0, 246.0, shut), lerpf(-178.0, -128.0, shut))
				w2.rotation = sd * lerpf(1.05, -0.16, shut) + (PI if i == 1 else 0.0) + sd * 0.02 * sin(t * 3.0)
				w2.modulate = Color(0.10, 0.10, 0.13, 1.0).lerp(Color(1.12, 0.97, 0.80, 1.0), pow(lit, 0.7))
		# --- him: his scarf drawn toward her as she opens, flung back by the beat ---
		if main.hero.tails != null:
			var pull := Vector2.ZERO
			if t > OPEN and t < STRIKE:
				pull = Vector2(90, -620) * (1.0 - _e(OPEN + 0.7, GATHER, t) * 0.55)
			elif t >= STRIKE:
				pull = Vector2(-1500, 900)
			main.hero.tails.pull = pull
		_light.queue_redraw()
		_dust.queue_redraw()

	func _tick(n: int) -> void:
		var sfx = m.mgr.sfx
		sfx.play("ward_tick", -9.0 - n * 0.9)
		if sfx.last_player != null:
			sfx.last_player.pitch_scale = 1.55 - 0.07 * n

	func _thrown(u: float) -> void:
		_fly.visible = u >= 0.0 and _bell == null
		if u >= 0.0:
			_show(_fly, "flung%d" % clampi(int(u / 0.045), 0, 4))
			_fly.position = Vector2(12.0 + 330.0 * u, -44.0 - 290.0 * u + 420.0 * u * u)
			_fly.modulate = Color(0.86, 0.87, 0.94)
		for i in _leaves.size():
			var s: Sprite2D = _leaves[i]
			s.visible = u >= 0.02 and _bell == null
			if u < 0.02 or _bell != null:
				continue
			var a := -2.5 + 0.44 * i
			var v := Vector2(cos(a) * (240.0 + 60.0 * (i % 3)) + 120.0, sin(a) * (170.0 + 50.0 * ((i * 2) % 3)) - 40.0)
			s.position = Vector2(8, -44) + v * (u - 0.35 * u * u)
			s.rotation = i * 1.3 + u * (7.0 - 2.0 * i)

	## The bell of glass on its stand, its flame as high as there were lines left; thrown, it turns over as it flies.
	func _draw_bell() -> void:
		var u := maxf(0.0, _thrown_for)
		preload("res://scripts/quiet_anew.gd").draw_bell(_bell, Vector2(0, -21) + (Vector2(12.0 + 330.0 * u, -290.0 * u + 420.0 * u * u) if u > 0.0 else Vector2.ZERO), u * 9.0, _lit / LINES, _t, 0.5)

	func _sheets_of_dust(t: float) -> void:
		_sheet.visible = t >= COVER and t < TEAR + 0.62
		if not _sheet.visible:
			return
		var q: ShaderMaterial = _sheet.material
		q.set_shader_parameter("screen", get_viewport().get_visible_rect().size)
		q.set_shader_parameter("cover", clampf((t - COVER) / 0.19, 0.0, 1.0) * 1.12)
		q.set_shader_parameter("tear", clampf((t - TEAR) / 0.60, 0.0, 1.0))
		q.set_shader_parameter("t", 0.5 * sqrt(maxf(0.0, t - COVER)))

	func _glow(at: Vector2, r: Vector2, col: Color, a: float) -> void:
		_light.draw_texture_rect(_soft, Rect2(at - r, r * 2.0), false, Color(col, a))

	func _draw_light() -> void:
		var lit := _lit / LINES
		if lit > 0.0:
			# (it wavers a little, as a candle does)
			var w := 1.0 + 0.03 * sin(_t * 9.0) + 0.02 * sin(_t * 23.0)
			_glow(Vector2(0, -38), Vector2(120, 84) * (0.55 + 0.45 * lit) * w, CANDLE, 0.34 * lit)
			_glow(Vector2(0, -38), Vector2(44, 28), CANDLE, 0.20 * sqrt(lit))
		_glow(him + Vector2(0, -16), Vector2(34, 34), CYAN, lerpf(0.07, 0.40, _e(DARKNESS - 0.2, DARKNESS + 0.1, _t)) * lerpf(1.0, 0.6, _e(OPEN, OPEN + 0.3, _t)))

	static func _r(i: int, k: int) -> float:
		return fposmod(sin(i * 12.9898 + k * 78.233) * 43758.5453, 1.0)

	func _speck(p: Vector2, s: float, c: Color) -> void:
		_dust.draw_rect(Rect2((p * 2.0).floor() / 2.0, Vector2(s, s)), c)

	func _draw_dust() -> void:
		var t := _t
		if t > 1.2 and t < DARKNESS + 0.2:
			# (out of the grey, thickest over the book; and lying on the page over the lines it has put out)
			var lit := _lit / LINES
			var fade := _e(1.2, 2.2, t) * (1.0 - 0.9 * _e(DARKNESS - 0.25, DARKNESS, t)) * (1.0 - _e(DARKNESS, DARKNESS + 0.2, t))
			for i in 560:
				var near := i < 430
				var x := (_r(i, 1) + _r(i, 2) - 1.0) * (46.0 if near else 330.0)
				var end := -38.0 + (_r(i, 3) - 0.5) * 24.0 if near else 60.0 * (_r(i, 3) * 2.0 - 1.0)
				var k := fposmod(_r(i, 4) + t * (0.20 + 0.09 * _r(i, 5)), 1.0)
				var p := Vector2(x * (0.55 + 0.45 * k) + 5.0 * sin(t * 1.3 + i), lerpf(-190.0, end, k))
				var warm := clampf(1.0 - p.distance_to(Vector2(0, -38)) / 90.0, 0.0, 1.0) * lit
				_speck(p, 0.5 if _r(i, 6) < 0.72 else 1.0, Color(0.66, 0.66, 0.74).lerp(CANDLE, warm) * Color(1, 1, 1, (0.42 + 0.5 * warm) * fade))
			for i in 420 if _bell == null else 0:
				var v := _r(i, 8)
				if v > (1.0 - lit) * 1.02:
					continue
				var u := _r(i, 7)
				_speck(Vector2(-27.0 + 36.0 * u + 19.0 * (1.0 - v), -35.0 + 18.0 * u - 19.0 * (1.0 - v) - 3.0), 0.5 if i % 3 else 1.0, Color(0.55, 0.54, 0.61, 0.95 * fade))
		if t > OPEN + 0.08 and t < STRIKE + 0.1:
			# (off her wings as they open: burst from their edges, then down from them in long falls)
			var u := t - OPEN - 0.08
			for i in 700:
				var s := -1.0 if i % 2 else 1.0
				var n := int(_r(i, 1) * 34.0)
				var born := 0.75 * _r(i, 4)
				var q := u - born
				if q < 0.0 or q > 1.15:
					continue
				var x := s * (215.0 + 215.0 * _r(n, 11) + 9.0 * (_r(i, 2) + _r(i, 3) - 1.0) * (0.5 + 2.0 * _r(n, 12)))
				var top := -96.0 + 34.0 * absf(absf(x) - 330.0) / 230.0 - 30.0 * _r(n, 13)
				var p := Vector2(x + s * 46.0 * (1.0 - exp(-3.0 * q)) * _r(i, 9), top + 26.0 * q + 95.0 * q * q)
				_speck(p, 1.0 if i % 3 else 2.0, Color(0.80, 0.85, 0.97, 0.9 * (1.0 - q / 1.15)))
		if t >= STRIKE:
			# (THE AIR HITS THE TOWER: driven down and out from under her, in rings along the stones and out over the wall)
			var u2 := (t - STRIKE) / 0.4
			for i in 900:
				var a := TAU * _r(i, 1)
				var late := 0.16 * (i % 3)
				if u2 < late:
					continue
				var r := 30.0 + 360.0 * (1.0 - exp(-2.2 * (u2 - late))) * (0.86 + 0.28 * _r(i, 2))
				var p := Vector2(cos(a) * r * 1.25, sin(a) * r * 0.56 - 18.0 - 16.0 * _r(i, 5))
				var out := Vector2(cos(a), sin(a) * 0.45).normalized()
				_dust.draw_line(p, p + out * (8.0 + 24.0 * _r(i, 6)), Color(0.80, 0.83, 0.92, 0.75 * (0.4 + 0.6 * _r(i, 7))), 1.0 if i % 4 else 2.0)
