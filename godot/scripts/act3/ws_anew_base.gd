## (the ground of ws_anew_kit.gd: its colours, shaders, pictures and sums)
## WHAT THE WARPED WORDSMITH'S ANEW WORDS ARE DRAWN WITH (ws_anew_paint.gd): pictures of things (assets/act3/ws_look.png, tools/wsboss_look_bake.ts), the heroes' own materials
## (ws_anew_mats.gd: assets/attacks, one byte a dot, which tone), and what has no picture at all: smoke, soaked floor, light, wind and beams by shader, cracks, bolts and sparks as pieces.
## Everything in the canvas's own units (two to a game pixel, a dot of his picture): Iso.to_screen.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const FIRE := [Color("#4c0c1a"), Color("#9c2212"), Color("#e65c14"), Color("#ffa834"), Color("#ffeeb4")]
const FROST := [Color("#142860"), Color("#2854a0"), Color("#5496dc"), Color("#a0d6f8"), Color("#ecfaff")]
const BOLT := [Color("#3c2878"), Color("#7a5ad0"), Color("#f0b41e"), Color("#ffe850"), Color("#ffffe4")]
const ROT := [Color("#0e220a"), Color("#285410"), Color("#68a81c"), Color("#b0e23c"), Color("#f0ffbe")]
const RED := [Color("#3c0814"), Color("#7c1226"), Color("#d82c34"), Color("#ff8268"), Color("#ffecd6")]
const PINK := [Color("#3c0822"), Color("#78143c"), Color("#c82864"), Color("#ff6ea0"), Color("#ffd6e6")]
const STONE := [Color("#1e1a28"), Color("#342e40"), Color("#544c62"), Color("#7e748c"), Color("#beb4c8")]
const OF := {"fire": FIRE, "frost": FROST, "lightning": BOLT, "poison": ROT, "power": RED}
## (what a word throws on the floor, as light)
const LIGHT := {"fire": Color(1.0, 0.56, 0.2), "frost": Color(0.42, 0.68, 1.0), "lightning": Color(0.72, 0.62, 1.0), "poison": Color(0.5, 0.85, 0.2), "power": Color(1.0, 0.3, 0.26), "pink": Color(1.0, 0.35, 0.6)}

const NOISE := """
float h(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 p) { vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(p), h(p + vec2(1.0, 0.0)), f.x), mix(h(p + vec2(0.0, 1.0)), h(p + vec2(1.0, 1.0)), f.x), f.y); }
varying vec2 at;
varying float sd;
varying float base_y;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; sd = h(MODEL_MATRIX[3].xy) * 37.0; base_y = MODEL_MATRIX[3].y; }
// (the last hall's floor is round and ends over a drop: a place of it in tiles from its middle; what lies on it goes no further than its curb)
uniform float rim = 99.0;
vec2 floor_at() { return vec2(at.x / 32.0 + (at.y - 384.0) / 16.0, (at.y - 384.0) / 16.0 - at.x / 32.0) * 0.5; }
bool off() { return rim < 50.0 && length(floor_at()) > rim; }
"""
const CODE := {
	# light on the stones: four steps, by whole slabs rather than dots (the last hall is lit: on its pale stone the old light was a cloud of noise), added; its colour the modulate's, its strength the alpha
	"light": "render_mode blend_add;" + NOISE + """
void fragment() { if (off()) discard; vec2 q = (UV - 0.5) * 2.0; float d = length(q) + 0.1 * (n(at / vec2(46.0, 22.0)) - 0.5) + 0.1 * (h(at / vec2(34.0, 15.0) + vec2(0.0, 0.5 * mod(floor(at.x / 34.0), 2.0))) - 0.5); float e = floor((1.0 - d) * 4.2); if (e < 1.0) discard;
	vec3 c = COLOR.rgb; COLOR = vec4(mix(c * c, c, e / 4.0) * (0.03 + 0.1 * e) * min(COLOR.a, 1.1), 1.0); }""",
	# the floor's stones turned: three steps of one colour, slab by slab, their edges torn; the alpha says how far
	"soak": NOISE + """
void fragment() { if (off()) discard; float d = length((UV - 0.5) * 2.0); float f = (1.25 - d) * COLOR.a * 1.25 + 0.5 * (0.45 * h(at / vec2(34.0, 15.0) + vec2(0.0, 0.5 * mod(floor(at.x / 34.0), 2.0))) + 0.55 * n(at / vec2(23.0, 11.0)) - 0.5); float g = clamp(floor(f * 3.6), 0.0, 3.0); if (g < 1.0 || d > 1.0) discard;
	COLOR = vec4(COLOR.rgb * (0.4 + 0.2 * g), 0.2 + 0.14 * g); }""",
	# smoke in torn heaps, four tones; the alpha how thick
	"smoke": NOISE + """
void fragment() { if (off()) discard; vec2 q = (UV - 0.5) * 2.0; vec2 p = at + vec2(sd * 40.0, sd * 13.0); float v = 0.6 * n(p / vec2(44.0, 25.0) + vec2(0.0, TIME * 0.9)) + 0.28 * n(p / vec2(18.0, 11.0) + vec2(0.0, TIME * 1.6)) + 0.12 * n(p / vec2(8.0, 5.0) + vec2(0.0, TIME * 2.4));
	float f = (1.1 - length(q)) * 1.1 * COLOR.a + (v - 0.5) * 1.15 - (1.0 - COLOR.a) * 0.35; float t = clamp(floor(f * 4.2), 0.0, 4.0); if (t < 1.0 || length(q) > 1.0) discard;
	vec3 c = COLOR.rgb; COLOR = vec4(t < 2.0 ? c * 0.6 : t < 3.0 ? c * 0.72 : t < 4.0 ? c * 0.86 : c, t < 2.0 ? 0.34 : t < 3.0 ? 0.56 : t < 4.0 ? 0.74 : 0.84); }""",
	# a wind that goes round, torn along its own way, nothing in its eye (UV.x of the modulate's red: which half: 0 behind, 1 before)
	"gale": """uniform float eye = 0.22;
uniform vec4 c1 : source_color; uniform vec4 c2 : source_color; uniform vec4 c3 : source_color; uniform vec4 c4 : source_color;""" + NOISE + """
void fragment() { vec2 q = (UV - 0.5) * 2.0; float r = length(q), a = atan(q.y, q.x) / 6.2831853 + 0.5; if ((COLOR.r > 0.5) != (q.y > 0.0) || r > 1.0) discard; float s = a + 0.42 * log(max(r, 0.03)) + TIME * 0.55; float v = 0.0;
	for (int i = 0; i < 3; i++) { float fa = i == 0 ? 8.0 : i == 1 ? 18.0 : 42.0, fr = i == 0 ? 26.0 : i == 1 ? 54.0 : 90.0, amp = i == 0 ? 0.55 : i == 1 ? 0.3 : 0.15; float z = fract(s) * fa; vec2 g = vec2(z, r * fr); vec2 f = fract(g); f = f * f * (3.0 - 2.0 * f); float x0 = floor(z), x1 = mod(x0 + 1.0, fa), y0 = floor(g.y);
		v += amp * mix(mix(h(vec2(x0, y0)), h(vec2(x1, y0)), f.x), mix(h(vec2(x0, y0 + 1.0)), h(vec2(x1, y0 + 1.0)), f.x), f.y); }
	float k = clamp((r - eye) / 0.09, 0.0, 1.0) * clamp((1.0 - r) / 0.14, 0.0, 1.0) * COLOR.a; float t = clamp(floor((v - 0.45) * 13.0 * k), 0.0, 4.0); if (t < 1.0) discard;
	COLOR = t < 2.0 ? vec4(c1.rgb, 0.45) : t < 3.0 ? vec4(c2.rgb, 0.64) : t < 4.0 ? vec4(c3.rgb, 0.8) : vec4(c4.rgb, 0.92); }""",
	# a jet from its root (UV.x 0) outward: white at the root, torn at its end
	"jet": """uniform vec4 c1 : source_color; uniform vec4 c2 : source_color; uniform vec4 c3 : source_color; uniform vec4 c4 : source_color; uniform vec4 c5 : source_color; uniform float long = 400.0;""" + NOISE + """
void fragment() { float u = UV.x, b = (UV.y - 0.5) * 2.0; vec2 p = vec2(u * long, UV.y * 30.0); float v = 0.6 * n(vec2(p.x / 24.0 - TIME * 16.0, p.y / 7.0)) + 0.4 * n(vec2(p.x / 9.0 - TIME * 26.0, p.y / 3.0)); float w = (0.35 + 0.65 * min(1.0, u * 5.0)) * (1.0 - 0.35 * u); float f = 1.0 - abs(b + 0.35 * (n(vec2(p.x / 40.0 - TIME * 9.0, 3.0)) - 0.5)) / w - 0.75 * v * (0.35 + u); if (f < 0.0 || COLOR.a < u) discard;
	float t = f * 1.5 + 0.35 - 0.45 * u; COLOR = vec4(t > 1.05 ? c5.rgb : t > 0.78 ? c4.rgb : t > 0.5 ? c3.rgb : t > 0.24 ? c2.rgb : c1.rgb, 1.0); }""",
	# THE SNOW OF AN AVALANCHE, streaming over the floor along `way`: long torn drifts, white on blue, between its head and its tail, the strip that is spared left clean, parted round him
	"river": """uniform vec2 way = vec2(1.0, 0.0); uniform vec2 side = vec2(0.0, 1.0); uniform vec4 ends = vec4(0.0); uniform vec2 him = vec2(99.0);""" + NOISE + """
void fragment() { if (off()) discard; vec2 f = floor_at(); float u = dot(f, way), v = dot(f, side); if (v > ends.z + 0.1 * (n(vec2(u * 3.0, 4.0)) - 0.5)) discard;
	float rag = 0.9 * (n(vec2(v * 1.6, 3.0)) - 0.5) + 0.5 * (n(vec2(v * 5.0, 9.0)) - 0.5); if (u > ends.x + rag * 0.4) discard; float gone = (u - ends.y - rag * 1.6) / 1.1; if (gone < 0.0) discard;
	vec2 e = f - him; float a = dot(e, way), b = dot(e, side) , w = 1.15 * (1.0 - clamp(a / 4.2, 0.0, 1.0)); float near = a < 0.0 ? length(vec2(a, b)) / 1.15 : abs(b) / max(w, 0.01); if (near < 1.0) discard;
	// (one white river: long masses hurled along it, each with its shade under it on the side away from the light; thin lines of speed; a wave of it now and then)
	float s = TIME * 9.0; float bend = v + 0.20 * (n(vec2(u * 0.45 - s * 0.2, v * 0.6)) - 0.5) * 2.0; float m = n(vec2(u * 0.26 - s * 0.36, bend * 1.25)) * 0.62 + n(vec2(u * 0.6 - s * 0.62, bend * 3.1)) * 0.38; vec2 sh = vec2(0.16, 0.20); float mu = n(vec2((u + sh.x) * 0.26 - s * 0.36, (bend + dot(sh, vec2(0.0, 1.0))) * 1.25)) * 0.62 + n(vec2((u + sh.x) * 0.6 - s * 0.62, (bend + sh.y) * 3.1)) * 0.38; float fall = (mu - m) * 7.0;
	float dash = n(vec2(u * 0.35 - s * 1.3, bend * 19.0)); float dash2 = n(vec2(u * 0.5 - s * 1.7, bend * 11.0 + 40.0)); vec3 c = fall > 1.25 ? vec3(0.64, 0.79, 0.93) : fall > 0.78 ? vec3(0.82, 0.91, 0.98) : fall > 0.42 ? vec3(0.93, 0.97, 1.0) : m > 0.56 ? vec3(1.0) : vec3(0.95, 0.98, 1.0); if (dash > 0.77) c = vec3(0.60, 0.77, 0.93); else if (dash2 > 0.80) c = vec3(0.80, 0.90, 0.98); else if (dash < 0.18) c = vec3(1.0); if (gone < 0.35 && m < 0.55 - gone) discard; if (near < 1.3 || v > ends.z - 0.3) c = vec3(1.0);
	COLOR = vec4(c, 1.0); }""",
	# A GALE OUT OF ONE PLACE (`him`) over the whole floor: long torn streaks of driven snow running outward, a little slanted, thick at the curb; nothing inside the calm (`eye`)
	"driven": """uniform vec2 him = vec2(0.0); uniform float eye = 1.8;""" + NOISE + """
float ringed(float a, float N, float y) { float z = fract(a) * N; vec2 g = vec2(z, y), q = fract(g); q = q * q * (3.0 - 2.0 * q); float x0 = floor(z), x1 = mod(x0 + 1.0, N), y0 = floor(y); return mix(mix(h(vec2(x0, y0)), h(vec2(x1, y0)), q.x), mix(h(vec2(x0, y0 + 1.0)), h(vec2(x1, y0 + 1.0)), q.x), q.y); }
void fragment() { if (off()) discard; vec2 g = floor_at(), f = g - him; float r = length(f); float a = atan(f.y, f.x) / 6.2831853 + 0.016 * r + 0.004 * sin(r * 1.7 - TIME * 3.0); if (r < eye + 0.25 * ringed(a, 24.0, TIME * 2.0)) discard; float s = TIME * 7.0;
	float cr = length(g), ca = atan(g.y, g.x) / 6.2831853; float drift = 0.65 * ringed(ca, 27.0, 2.0) + 0.35 * ringed(ca, 71.0, 9.0); float heap = cr - 8.12 + (drift - 0.50) * 3.1 + 0.12 * (ringed(ca, 190.0, 5.0) - 0.5); if (drift < 0.50) heap = -1.0; if (heap > 0.0 && COLOR.a > 0.5) { float e = heap + 0.10 * (n(at / vec2(9.0, 5.0)) - 0.5); COLOR = vec4(e < 0.06 ? vec3(0.52, 0.68, 0.84) : e < 0.16 ? vec3(0.74, 0.86, 0.95) : e < 0.36 ? vec3(0.92, 0.96, 0.99) : vec3(1.0), 0.97); } else {
	float d = 0.42 * ringed(a, 40.0, r * 0.42 - s * 0.42) + 0.36 * ringed(a, 96.0, r * 0.62 - s * 0.8) + 0.22 * ringed(a, 210.0, r * 0.9 - s * 1.3); d +=  0.05 * smoothstep(eye + 1.2, eye, r);
	float k = floor((d - 0.46) * 17.0 * COLOR.a); if (k < 0.0) discard; COLOR = k < 1.0 ? vec4(0.62, 0.76, 0.88, 0.5) : k < 2.0 ? vec4(0.76, 0.87, 0.95, 0.72) : k < 3.0 ? vec4(0.90, 0.95, 0.98, 0.86) : vec4(1.0, 1.0, 1.0, 0.95); } }""",
	# A FLAT TORN VEIL of poison creeping over the stones: seen through, pale yellow-green with olive folds, his pink in its heart (the alpha how much of it is there; the red its seed)
	"veil": NOISE + """
void fragment() { if (off()) discard; vec2 q = (UV - 0.5) * 2.0; float sd2 = COLOR.r * 37.0; vec2 p = at + vec2(sd2 * 31.0, sd2 * 17.0); vec2 w = vec2(n(p / vec2(38.0, 13.0) + vec2(TIME * 0.35, 0.0)), n(p / vec2(30.0, 10.0) + vec2(5.0, TIME * 0.3))) - 0.5; vec2 e = p + w * vec2(46.0, 12.0); float body = 0.68 * n(e / vec2(38.0, 13.0) + vec2(-TIME * 0.5, 0.0)) + 0.32 * n(e / vec2(15.0, 6.0) + vec2(-TIME * 0.8, 0.0));
	float r = length(q + w * 0.55); float k = COLOR.a * 1.12 - r * 1.02 + (body - 0.5) * 0.95; if (k < 0.12 || length(q) > 0.98) discard; float fold = abs(fract(body * 2.6 + r * 0.7) - 0.5) * 2.0; float t = fold + 0.35 * (k - 0.4);
	vec3 c = t < 0.24 ? vec3(0.31, 0.36, 0.13) : t < 0.5 ? vec3(0.50, 0.57, 0.20) : t < 0.86 ? vec3(0.70, 0.77, 0.33) : vec3(0.88, 0.92, 0.56); float in_ = 1.0 - r * 2.6 + (body - 0.5); if (in_ > 0.12) c = mix(c, t < 0.5 ? vec3(0.55, 0.16, 0.36) : vec3(0.92, 0.42, 0.62), 0.75);
	COLOR = vec4(c, k < 0.24 ? 0.34 : k < 0.45 ? 0.52 : 0.66); }""",
	# WHAT A SICKNESS HAS TAKEN OF THE FLOOR: `when` it came to each place (seconds, a dot to a cell); a rag of pink where it is about to come, then a low heaving carpet of rot, thick at its front, then a dark film
	"sick": """uniform sampler2D when : filter_nearest, repeat_disable; uniform vec3 grid = vec3(0.0); uniform float now = 0.0; uniform float lasts = 0.55; uniform float left = 1.0; uniform float flat_ = 0.0;""" + NOISE + """
const float OFFS[7] = float[7](15.5251, 3.5462, 11.3961, 12.5413, 13.8229, 12.7913, 15.1145);
// (the flag a place lies on: its middle, how far to its edge, its number: last_hall.gd cell)
vec4 cell(vec2 f) { float r = length(f); if (r < 0.85) return vec4(0.0, 0.0, 0.85 - r, 3.0); float r0 = 0.85, w = 0.7, n_ = 8.0, off_ = 0.0, k = -2.0; if (r >= 2.3) { k = min(6.0, floor((r - 2.3) / 0.9)); r0 = 2.3 + k * 0.9; w = k > 5.5 ? 0.42 : 0.9; n_ = 16.0 + 5.0 * k; off_ = OFFS[int(k)]; } else if (r >= 1.55) { r0 = 1.55; w = 0.75; n_ = 12.0; k = -1.0; }
	float p = (atan(f.y, f.x) / 6.2831853 + 1.0) * n_ + off_, c = floor(p), fa = p - c, a = (c + 0.5 - off_) / n_ * 6.2831853, wide = 6.2831853 * r / n_; return vec4(vec2(cos(a), sin(a)) * (r0 + w * 0.5), min(min(r - r0, r0 + w - r), min(fa, 1.0 - fa) * wide), mod(c, n_) + 64.0 * (k + 3.0)); }
float age(vec4 c) { return now - texture(when, (c.xy - grid.xy) / grid.z).r; }
// (how high it has swollen, dots: up as it falls sick, down again as it burns out)
float swell(float u, float d) { return u < 0.0 || u > lasts + 0.25 ? 0.0 : 5.0 * smoothstep(0.0, 0.12, u) * (1.0 - smoothstep(lasts, lasts + 0.25, u)) * (0.45 + 0.55 * smoothstep(0.0, 0.26, d)); }
void fragment() { vec2 a0 = floor(at); vec2 f = floor_at(); if (off()) discard; vec4 c = cell(f); float u = age(c); float front = 0.0;
	for (int i = 11; i >= 0; i--) { vec2 b = a0 + vec2(0.0, float(i)); vec2 g = vec2(b.x / 32.0 + (b.y - 384.0) / 16.0, (b.y - 384.0) / 16.0 - b.x / 32.0) * 0.5; if (length(g) > 8.05) continue; vec4 cc = cell(g); float uu = age(cc); float z = swell(uu, cc.z); if (z < float(i) - 0.5) continue; f = g; c = cc; u = uu; front = i > 0 || z < 1.0 ? (z - float(i) < 1.0 ? 0.0 : 0.0) : 1.0; if (i == 0 && z > 1.5 && cc.z < 0.16) front = 1.0; break; }
	if (flat_ > 0.5 && !(u < 0.0 && u > -0.70)) discard;
	if (u < -0.70 || u > lasts + 2.4) discard; float num = c.w; vec2 e = f - c.xy; float joint = c.z;
	// (WHERE IT WILL BE in a moment: pink on the flag, stronger and stronger, its joints lit; in the last quarter it burns, gold in its joints)
	if (u < 0.0) { float w = 1.0 + u / 0.70; bool hot = w > 0.75; if (joint < 0.05) COLOR = vec4(hot ? vec3(1.0, 0.90, 0.56) : vec3(1.0, 0.42, 0.60), (0.35 + 0.65 * w) * left); else COLOR = vec4(hot ? vec3(1.0, 0.50, 0.56) : vec3(0.92, 0.22, 0.46), (hot ? 0.80 : 0.16 + 0.60 * w) * left); if (flat_ > 0.5) COLOR = vec4(1.0, 0.0, 1.0, 1.0); }
	else if (u < lasts + 0.12) { vec3 col; vec2 sc = vec2(e.x - e.y, e.x + e.y); float lit = 0.5 - 0.55 * sc.x - 0.75 * sc.y;
		// (THE STONE ITSELF SHINES, lit from inside: acid green, brightest in its middle, its joints dark)
		float glow = joint / 0.30 + 0.16 * (fract(num * 0.377) - 0.5) + 0.12 * sin(TIME * 6.0 + num * 2.1); col = glow > 0.86 ? vec3(0.89, 1.0, 0.44) : glow > 0.46 ? vec3(0.66, 0.96, 0.22) : vec3(0.43, 0.80, 0.14);
		if (joint < 0.050) col = vec3(0.05, 0.12, 0.05); else if (joint < 0.095) col = lit > 0.52 ? vec3(0.80, 1.0, 0.42) : vec3(0.18, 0.44, 0.10);
		// (three or four round blisters on a flag, that come up, burst and come again)
		int many = 3 + int(fract(num * 0.71) * 2.0);
		for (int i = 0; i < many; i++) { float hh = fract(sin(num * 3.7 + float(i) * 17.3) * 4375.5), h3 = fract(hh * 91.7); float ph = fract(TIME * (0.7 + 0.5 * h3) + hh); float an = 6.2831 * (float(i) + 0.6 * hh) / float(many); vec2 m = c.xy + vec2(cos(an), sin(an)) * (0.13 + 0.09 * h3); float R = (0.07 + 0.05 * fract(hh * 37.0)) * smoothstep(0.0, 0.35, ph); vec2 q = f - m; q = vec2(q.x - q.y, (q.x + q.y) * 0.5) * 0.85 + vec2(0.0, R * 0.5); float d = length(q) / max(R, 0.001); if (d < 1.0 && ph < 0.88) { vec2 z = q / max(R, 0.001); col = length(z + vec2(0.35, 0.42)) < 0.34 ? vec3(1.0, 1.0, 0.92) : d > 0.82 ? vec3(0.20, 0.48, 0.12) : z.x + z.y < 0.2 ? vec3(0.86, 1.0, 0.50) : vec3(0.55, 0.86, 0.22); } }
		if (front > 0.5) col = vec3(0.13, 0.32, 0.09); if (u < 0.07) col = mix(col, vec3(0.95, 1.0, 0.82), 0.7); COLOR = vec4(mix(col, vec3(0.13, 0.09, 0.07), smoothstep(lasts, lasts + 0.12, u)), 0.98 * left); }
	else { // (BURNT: black-brown cracked stone, embers in its joints for a second, then grey ash: here one can stand)
		float k = u - lasts, grey = smoothstep(0.7, 1.5, k); vec2 cr = f * 2.6 + num; float ck = abs(n(cr) * 0.65 + n(cr * 2.3) * 0.35 - 0.5); float ash = n(at / vec2(7.0, 4.0) + num); float fire = clamp(1.05 - k, 0.0, 1.0) * smoothstep(0.42, 0.85, n(f * 2.7 + vec2(num, 3.0)) * 0.7 + 0.3 * n(vec2(num + f.x * 6.0, TIME * 7.0 + f.y * 6.0)));
		vec3 col = fract(num * 0.377) > 0.5 ? vec3(0.17, 0.12, 0.09) : vec3(0.13, 0.09, 0.07); col = mix(col, ash > 0.62 ? vec3(0.50, 0.49, 0.48) : ash > 0.36 ? vec3(0.40, 0.39, 0.39) : vec3(0.31, 0.30, 0.31), grey);
		if (ck < 0.020 && joint >= 0.045) col = fire > 0.5 ? vec3(0.42, 0.12, 0.06) : vec3(0.06, 0.05, 0.05); else if (joint < 0.045) col = fire > 0.62 ? vec3(1.0, 0.72, 0.24) : fire > 0.40 ? vec3(0.96, 0.40, 0.10) : fire > 0.18 ? vec3(0.55, 0.13, 0.06) : vec3(0.06, 0.05, 0.05); else if (joint < 0.085 && fire > 0.45) col = vec3(0.30, 0.13, 0.07);
		COLOR = vec4(col, 0.94 * (1.0 - smoothstep(1.7, 2.4, k)) * left); } }""",
	# THE FLOOR A BEAM HAS JUST GONE OVER (`him`, the angle it stands at, which way it turns, how far back it is still seen): grains of embers, or of frost, fewer the longer ago
	"swept": """uniform vec2 him = vec2(0.0); uniform float ang = 0.0; uniform float turn = 1.0; uniform float back = 1.0; uniform vec3 c1 = vec3(1.0); uniform vec3 c2 = vec3(1.0);""" + NOISE + """
void fragment() { if (off()) discard; vec2 f = floor_at() - him; float r = length(f); if (r < 0.8) discard; float d = mod((ang - atan(f.y, f.x)) * turn, 6.2831853); if (d > back) discard; float k = 1.0 - d / back; float g = 0.55 * h(at / 2.0) + 0.45 * n(at / vec2(15.0, 7.0)); float v = k * 0.95 - g; if (v < 0.0) discard;
	COLOR = vec4(v > 0.42 ? c2 : c1, (v > 0.42 ? 0.8 : v > 0.2 ? 0.6 : 0.4) * COLOR.a); }""",
	# A CLOUD in two colours, its folds the one, what the light falls on the other; it opens round the hero (the red says whether this piece of it stands before the hero)
	"cloud": NOISE + """
uniform sampler2D ink : filter_nearest, repeat_disable; uniform vec3 lo : source_color = vec3(0.2); uniform vec3 mid : source_color = vec3(0.5); uniform vec3 hi : source_color = vec3(1.0); uniform float own = 0.0; uniform vec2 hero = vec2(-9999.0);
void fragment() { float g = texture(TEXTURE, UV).r; if (g < 0.002) discard; vec4 c = texelFetch(ink, ivec2(int(g * 255.0 + 0.5), 0), 0); vec3 m = COLOR.rgb / g; float a = c.a * COLOR.a;
	if (m.r > 0.5) { float d = length((at - hero) / vec2(27.0, 41.0)) + 0.42 * (n(at / vec2(9.0, 7.0) + vec2(0.0, TIME)) - 0.5); if (d < 1.0) discard; if (d < 1.22) a *= 0.55; }
	// (each billow by itself: bright where the light meets its edge, deep in the fold under it; the whole of it darker toward the floor)
	vec2 px = TEXTURE_PIXEL_SIZE; float under = step(texture(TEXTURE, UV + px * vec2(3.0, 5.0)).r, 0.002) + step(texture(TEXTURE, UV + px * vec2(6.0, 11.0)).r, 0.002), over = step(texture(TEXTURE, UV - px * vec2(3.0, 4.0)).r, 0.002);
	float l = (dot(c.rgb, vec3(0.3, 0.5, 0.2)) - 0.46) / 0.52 - (1.0 - m.g) - 0.24 * under + 0.16 * over - 0.34 * (1.0 - clamp((base_y - at.y) / 74.0, 0.0, 1.0)); l = clamp(floor(l * 6.0 + 0.5) / 6.0, 0.0, 1.0); COLOR = vec4(own > 0.5 ? c.rgb : l < 0.5 ? mix(lo, mid, l * 2.0) : mix(mid, hi, l * 2.0 - 1.0), a); }""",
	# a streak of snow torn along its own way (UV.x), solid, thin at both ends
	"streak": NOISE + """
void fragment() { vec2 p = UV * vec2(120.0, 22.0) + vec2(sd * 30.0, sd * 7.0); float v = 0.6 * n(vec2(p.x / 21.0 - TIME * 8.0, p.y / 3.2)) + 0.4 * n(vec2(p.x / 8.0 - TIME * 14.0, p.y / 1.7)); float f = smoothstep(0.0, 0.3, UV.x) * smoothstep(1.0, 0.5, UV.x) * (1.0 - abs(UV.y - 0.5) * 2.0) * COLOR.a + (v - 0.5) * 1.25; if (f < 0.42) discard; COLOR = vec4(f < 0.56 ? vec3(0.70, 0.83, 0.93) : f < 0.76 ? vec3(0.88, 0.94, 0.98) : vec3(1.0), 1.0); }""",
	# GAS POURED OUT OVER THE STONES, low and seen through: torn tongues out of one place, its front curling back over itself, thinner the further (red its seed, green how far it has run, blue how it goes)
	"flood": NOISE + """
void fragment() { if (off()) discard; vec2 q = (UV - 0.5) * 2.0; float s7 = COLOR.r * 53.0, run = COLOR.g, gone = COLOR.b; vec2 wa = vec2(n(q * 2.3 + s7), n(q * 2.3 + s7 + 17.0)) - 0.5; float r = length(q + wa * 0.62 * length(q)); vec2 c = normalize(q + 0.0001);
	// (its front: broad fronts and between them torn tongues, never a point)
	float far = run * (0.80 + 0.30 * (n(c * 2.1 + s7) - 0.5)) - 0.20 * n(vec2(q.x * 5.0, q.y * 7.0) - c * TIME * 0.55 + s7); float in_ = far - r; if (in_ < 0.0) discard;
	// (it rolls outward in long folds, one behind another)
	float roll = 0.5 + 0.5 * sin(r * 15.0 - TIME * 3.4 + 6.0 * n(q * 2.6 + s7 + 5.0)); float slow = 0.55 * roll + 0.45 * n(vec2(q.x * 4.0, q.y * 6.0) - c * TIME * 0.4 + s7 * 2.0); float thin = r * 0.34 + gone * 1.2 - 0.30 * slow; if (thin > 0.60) discard;
	// (the front curls back over itself here and there; between, it is torn and thins to nothing)
	float curl = n(c * 3.2 + s7 + TIME * 0.35); float torn = n(vec2(q.x * 26.0, q.y * 17.0) - c * TIME * 1.6 + s7); if (in_ < 0.12 * torn && curl < 0.56) discard; float lip = curl > 0.56 ? 0.05 + 0.10 * (curl - 0.56) : 0.0;
	vec3 col = in_ < lip ? vec3(0.88, 0.95, 0.52) : in_ < lip * 1.7 ? vec3(0.30, 0.42, 0.10) : slow > 0.66 ? vec3(0.76, 0.88, 0.32) : slow > 0.44 ? vec3(0.54, 0.69, 0.18) : vec3(0.36, 0.50, 0.12);
	float k = in_ < lip ? 0.66 : (0.62 - 0.16 * r) * (curl > 0.56 ? 1.0 : in_ < 0.10 ? 0.45 : in_ < 0.18 ? 0.75 : 1.0); COLOR = vec4(mix(col, vec3(0.92, 1.0, 0.58), 0.7 * smoothstep(0.26, 0.02, r) * (1.0 - gone)), k * (1.0 - 0.6 * gone) * COLOR.a); }""",
	# A CLOUD OF FEW GREAT SMOOTH LOBES that run into one another, more than twice as wide as high (red its seed, green how far it has spread; `kind` 0 gas, 1 fire, 2 smoke, blue how far that is through)
	"lobe": NOISE + """
uniform int kind = 0; uniform vec2 hero = vec2(-9999.0);
void fragment() { vec2 q = kind == 3 ? (UV - vec2(0.5, 0.80)) * vec2(3.4, 3.4) : kind == 2 ? (UV - vec2(0.5, 0.80)) * vec2(3.2, 4.0) : (UV - vec2(0.5, 0.62)) * vec2(3.4, kind == 0 ? 4.7 : 3.15); float s7 = floor(COLOR.r * 97.0) * 1.7 + 0.5, g = COLOR.g, u = COLOR.b; float top = -9.0, sum = 0.0001, edge = 0.0; vec3 N = vec3(0.0);
	// (its rim billows slowly; a flame's quickly)
	float qk = kind == 1 ? 3.0 : 0.7; q += (kind == 1 ? 0.10 : kind == 3 ? 0.13 : 0.07) * (vec2(n(q * 3.4 + vec2(s7, TIME * qk)), n(q * 3.4 + vec2(TIME * qk, s7 + 9.0))) - 0.5) + (kind == 1 ? 0.07 : 0.035) * (vec2(n(q * 9.0 + vec2(s7, TIME * qk)), n(q * 9.0 + vec2(TIME * qk, s7))) - 0.5);
	for (int i = 0; i < (kind == 3 ? 5 : 7); i++) { float f = float(i); float h1 = fract(sin(f * 12.7 + s7) * 4375.5), h2 = fract(sin(f * 31.3 + s7 * 2.1) * 2375.3), h3 = fract(sin(f * 7.9 + s7 * 3.3) * 5375.1);
		// (three behind and higher, four before and lower, no two of a size)
		vec2 c; float R; if (i < 3) { c = vec2((f - 1.0) * 0.52 + 0.24 * (h1 - 0.5), -0.40 - 0.18 * h3 + 0.14 * abs(f - 1.0)); R = 0.38 + 0.17 * h2; } else { c = vec2((f - 4.5) * 0.56 + 0.20 * (h1 - 0.5), 0.02 + 0.10 * h3 - 0.07 * abs(f - 4.5)); R = 0.27 + 0.18 * h2; }
		// (poison's: five, each of its own size, standing chest high; it leans and thins as it goes)
		if (kind == 3) { float m = fract(s7 * 0.37) > 0.5 ? 1.0 : -1.0; c = i == 0 ? vec2(0.08, -0.66) : i == 1 ? vec2(-0.46, -0.40) : i == 2 ? vec2(0.52, -0.36) : i == 3 ? vec2(-0.24, -0.10) : vec2(0.26, -0.08); R = i == 0 ? 0.54 : i == 1 ? 0.37 : i == 2 ? 0.29 : i == 3 ? 0.25 : 0.33; c.x *= m; c += 0.05 * vec2(h1 - 0.5, h3 - 0.5) + 0.03 * vec2(sin(TIME * 1.1 + f * 2.0), cos(TIME * 0.9 + f)); c.x += u * (0.15 - 0.75 * c.y); c.y -= 0.30 * u; R *= 1.0 + 0.22 * u; }
		if (kind == 1) { c = c * (1.0 + 0.30 * u) + vec2(0.0, -0.30 * u); R *= 1.10 + 0.24 * u; }
		if (kind == 2) { c = vec2(c.x * (1.0 - 0.15 * u + 0.5 * u * h1) + 0.22 * u * sin(f * 2.0 + s7), c.y - (0.15 + 1.75 * u * (0.45 + 0.75 * h3))); R *= 0.95 + 0.42 * u; }
		c *= g; R *= 0.35 + 0.65 * g; vec2 e = (q - c) / R; e.y *= kind == 2 ? 1.05 : 1.14; float l = dot(e, e); if (l >= 1.0) continue; float z = sqrt(1.0 - l) * R + (i < 3 ? 0.0 : 0.14); edge = max(edge, 1.0 - sqrt(l)); float ww = exp(z * (kind == 3 ? 7.0 : 13.0)); sum += ww; N += vec3(e, sqrt(1.0 - l)) * ww; top = max(top, z); }
	if (edge <= 0.0) discard; N /= sum; float L = 0.46 - 0.52 * N.y - 0.24 * N.x + 0.10 * N.z; float fold = clamp((log(sum) / (kind == 3 ? 7.0 : 13.0) - top) / 0.075, 0.0, 1.0); float torn = n(at / vec2(7.0, 5.0) + vec2(0.0, TIME * 0.8)); vec4 o; L += 0.30 * (n(at / vec2(25.0, 19.0) + vec2(TIME * 0.3, 0.0)) - 0.5) - 0.13 * fold;
	if (kind == 0) { if (edge < 0.10 * torn) discard; vec3 c = L > 0.78 ? vec3(0.99, 0.96, 0.74) : L > 0.58 ? vec3(0.92, 0.85, 0.50) : L > 0.38 ? vec3(0.78, 0.69, 0.29) : L > 0.18 ? vec3(0.58, 0.51, 0.17) : vec3(0.39, 0.35, 0.11); o = vec4(c, edge < 0.09 + 0.08 * torn ? 0.42 : edge < 0.20 ? 0.74 : 0.92);
		vec2 bu = vec2(at.x, at.y + TIME * 9.0) / 23.0; vec2 bi = floor(bu); float hb = h(bi + s7); if (hb > 0.90 && edge > 0.25) { float br = length((fract(bu) - 0.5) * 23.0) / (2.5 + 2.0 * fract(hb * 57.0)); if (br < 1.0) o.rgb = br > 0.66 ? vec3(0.72, 0.24, 0.42) : (fract(bu).y < 0.44 ? vec3(1.0, 0.78, 0.86) : vec3(0.95, 0.48, 0.64)); } }
	else if (kind == 3) { if (edge < 0.09 * torn + 0.30 * u * torn || n(at / vec2(17.0, 12.0) + vec2(s7, TIME * 0.7)) < u * u * 0.8) discard; vec3 c = L > 0.78 ? vec3(0.95, 1.0, 0.62) : L > 0.58 ? vec3(0.78, 0.92, 0.36) : L > 0.38 ? vec3(0.58, 0.76, 0.22) : L > 0.18 ? vec3(0.40, 0.56, 0.15) : vec3(0.25, 0.38, 0.11); o = vec4(c, (edge < 0.10 + 0.08 * torn ? 0.40 : edge < 0.22 ? 0.66 : 0.86) * (1.0 - 0.65 * u)); }
	else if (kind == 1) { if (edge < 0.10 * torn) discard; vec2 p = at / 21.0; float w = n(p + vec2(0.0, TIME * 2.6)), w2 = n(p * 1.9 + vec2(w * 2.4 + TIME, TIME * 4.0)), w3 = n(p * 4.1 + vec2(w2 * 2.0, TIME * 6.0)); float v = 0.42 * w + 0.34 * w2 + 0.14 * w3 + 0.24 * L + 0.10 * N.z - 0.12 * fold - 0.22 * u; if (edge < 0.10) v = min(v, 0.30); else if (edge < 0.17) v = min(v, 0.46);
		vec3 c = v > 0.74 ? vec3(1.0, 0.98, 0.76) : v > 0.63 ? vec3(1.0, 0.85, 0.36) : v > 0.52 ? vec3(1.0, 0.64, 0.17) : v > 0.41 ? vec3(0.97, 0.42, 0.09) : v > 0.30 ? vec3(0.80, 0.21, 0.10) : vec3(0.52, 0.10, 0.12); o = vec4(c, 0.98); }
	else { if (edge < 0.05 + 0.10 * torn + 0.22 * u * torn || n(at / vec2(24.0, 17.0) + vec2(s7, TIME * 0.9)) < u * u * 0.85) discard; vec3 c = L > 0.76 ? vec3(0.44, 0.40, 0.43) : L > 0.54 ? vec3(0.33, 0.29, 0.33) : L > 0.32 ? vec3(0.23, 0.20, 0.24) : vec3(0.14, 0.12, 0.16); if (u < 0.22 && L < 0.30) c = mix(vec3(0.62, 0.20, 0.10), c, u / 0.22); o = vec4(c, (edge < 0.16 ? 0.5 : 0.86) * (1.0 - 0.72 * u)); }
	// (what is before the hero thins to a third there: one sees him through it)
	float hd = length((at - hero) / (kind == 3 ? vec2(17.0, 36.0) : vec2(30.0, 44.0))) + 0.25 * (torn - 0.5); o.a *= COLOR.a * (hd < 1.0 ? (kind == 3 ? 0.58 : 0.34) : hd < 1.18 ? 0.55 : hd < 1.36 ? 0.78 : 1.0); COLOR = o; }""",
	# FUMES: GAS IS HEAVY. A thick dark green pool that rolls slowly outward over the stones, folds of it one behind another; above, it thins and is torn into rags, the hall seen through them; a sick light
	# burns low inside. No lumps and no rims. Red which of five, green how far it has spread, blue: from which eighth a burning neighbour lights it, and how strongly.
	"gas": NOISE + """
uniform vec2 hero = vec2(-9999.0);
float fb(vec2 p) { return 0.55 * n(p) + 0.28 * n(p * 2.03 + 7.3) + 0.17 * n(p * 4.1 + 3.1); }
// (it pours outward from the middle: the same smoke drawn out, and before it is drawn too thin another in its place)
float pour(vec2 p, float s) { float ph = TIME * 0.11 + s * 0.37, a = fract(ph), b = fract(ph + 0.5); return mix(fb(p * (1.0 - 0.42 * a) + s + floor(ph) * 3.1), fb(p * (1.0 - 0.42 * b) + s + 17.0 + floor(ph + 0.5) * 5.3), abs(a - 0.5) * 2.0); }
float hump(vec2 p, vec2 c, vec2 r) { return 1.0 - length((p - c) / r); }
float both(float a, float b) { float k = clamp(0.5 + 0.5 * (a - b) / 0.34, 0.0, 1.0); return mix(b, a, k) + 0.085 * k * (1.0 - k) * 4.0; }
void fragment() { vec2 p = (UV - vec2(0.5, 0.677)) * 3.5; int kind = int(COLOR.r * 8.0); float g = COLOR.g, e8 = COLOR.b * 8.0, ang = floor(e8) * 0.7853982, warm = fract(e8) / 0.95, s7 = float(kind) * 13.7; p /= (0.30 + 0.70 * g) * 1.16; float up = max(0.0, -p.y);
	// (smoke folded into smoke)
	vec2 q = vec2(p.x * 1.25, p.y * 1.65) + s7; vec2 r = vec2(fb(q + vec2(0.0, TIME * 0.10)), fb(q + vec2(5.2 - TIME * 0.07, 1.3))); float v = smoothstep(0.24, 0.76, fb(q + 1.9 * r + vec2(0.0, TIME * 0.13)));
	// (what lies on the floor: broad, flat, its front in slow tongues; what stands over it: each of the five its own)
	vec2 fl = vec2(p.x, p.y * 2.0); float roll = smoothstep(0.26, 0.74, pour(fl * 1.55, s7)); float pool = 1.0 - length(fl) / 1.12 + (roll - 0.5) * 0.46 + (r.x - 0.5) * 0.5;
	vec2 w = p + (r - 0.5) * 0.62; float m = kind == 0 ? both(hump(w, vec2(-0.24, -0.34), vec2(0.92, 0.56)), hump(w, vec2(0.58, -0.20), vec2(0.62, 0.40)))
		: kind == 1 ? both(hump(w, vec2(0.30 - 0.40 * up, -0.70), vec2(0.44, 0.96)), hump(w, vec2(0.06, -0.14), vec2(0.96, 0.42)))
		: kind == 2 ? both(both(hump(w, vec2(-0.58, -0.42), vec2(0.46, 0.62)), hump(w, vec2(0.50, -0.62), vec2(0.42, 0.82))), hump(w, vec2(0.0, -0.10), vec2(1.02, 0.36)))
		: kind == 3 ? both(hump(w, vec2(-0.46 + 0.60 * up, -0.52), vec2(0.62, 0.66)), hump(w, vec2(0.44, -0.10), vec2(0.86, 0.36)))
		: both(both(hump(w, vec2(-0.70, -0.30), vec2(0.46, 0.52)), hump(w, vec2(0.02, -0.54), vec2(0.42, 0.72))), both(hump(w, vec2(0.72, -0.26), vec2(0.44, 0.46)), hump(w, vec2(0.0, 0.0), vec2(1.02, 0.38))));
	float hi_ = smoothstep(0.12, 1.00, up); float body = m + (v - 0.5) * (0.30 + 0.80 * hi_) - 0.10 * hi_; float k = smoothstep(-0.55, -0.05, p.y); float d = max(body, pool); if (d < 0.015) discard;
	float fold = mix(v, roll * 0.6 + v * 0.4, k), thick = clamp(d / 0.40, 0.0, 1.0);
	// (a sick light low inside it, seen where the smoke is thin before it)
	vec2 li = (p - vec2(0.04, -0.22)) / vec2(0.72, 0.42); float inner = exp(-dot(li, li)) * (0.80 + 0.20 * sin(TIME * 2.3 + s7)) * smoothstep(0.78, 0.22, v);
	float t = 0.06 + 0.34 * fold + 0.18 * hi_ + 0.74 * inner; t = clamp(floor(t * 9.0 + 0.5) / 9.0, 0.0, 1.0);
	vec3 col = t < 0.5 ? mix(vec3(0.09, 0.13, 0.08), vec3(0.34, 0.41, 0.15), t * 2.0) : mix(vec3(0.34, 0.41, 0.15), vec3(0.90, 0.90, 0.46), t * 2.0 - 1.0);
	// (the side toward the one that has just gone up glows on its folds)
	vec2 to = vec2(cos(ang), sin(ang)); float lit = warm * smoothstep(-0.55, 1.05, dot(p - vec2(0.0, -0.30), to) + (v - 0.5) * 0.9); lit = floor(lit * 6.0 + 0.5) / 6.0;
	col = mix(col, mix(vec3(0.30, 0.09, 0.05), mix(vec3(0.93, 0.42, 0.10), vec3(1.0, 0.80, 0.38), smoothstep(0.45, 0.9, fold)), smoothstep(0.05, 0.6, fold)), lit * (0.35 + 0.65 * fold));
	// (thick on the stones, thinner with every foot it rises, torn to rags)
	float a = mix(0.97, 0.44, hi_) * smoothstep(0.0, 0.42 - 0.20 * k, d) * mix(1.0, 0.45 + 0.75 * v, max(hi_, 0.25)); a = clamp(floor(a * 7.0 + 0.6) / 7.0, 0.0, 0.96); if (a < 0.08) discard;
	float hd = length((at - hero) / vec2(30.0, 44.0)) + 0.25 * (v - 0.5); COLOR = vec4(col, a * COLOR.a * (hd < 1.0 ? 0.36 : hd < 1.2 ? 0.6 : hd < 1.4 ? 0.8 : 1.0)); }""",
	# THE LIGHT OF A BOLT ON ONE SIDE OF SOMEBODY: the dots of his own picture that lie at his edge toward it (`side`) or under the open sky, and a paler shine a little further in
	"rimlit": "uniform float side = 1.0; void fragment() { vec4 c = texture(TEXTURE, UV); if (c.a < 0.5) discard; vec2 px = TEXTURE_PIXEL_SIZE; float open_ = 0.0; for (int i = 1; i < 7; i++) if (texture(TEXTURE, UV + vec2(side * float(i) * px.x, -0.5 * float(i) * px.y)).a < 0.5) { open_ = i < 4 ? 1.0 : 0.45; break; } if (open_ == 0.0) discard; COLOR = vec4(0.97, 0.96, 1.0, COLOR.a * open_ * 0.92); }",
	# HIS TWO BEAMS, dead straight from `p0` to `p1` (canvas), read dot by dot of the picture: fire a jet that widens, tongues licking up off it; cold a blast streaked along its length, mist off its lower edge
	"beam": NOISE + """
uniform vec2 p0 = vec2(0.0); uniform vec2 p1 = vec2(1.0); uniform float cold = 0.0; uniform float on = 1.0;
void fragment() { vec2 a = floor(at) + 0.5; vec2 w = p1 - p0; float L = length(w); w /= L; vec2 e = a - p0; float d = dot(e, w); vec2 nn = vec2(-w.y, w.x); if (nn.y > 0.0) nn = -nn; float q = dot(e, nn); if (d < 0.0 || d > L + 14.0) discard; float f = d / L; float v = 0.0; float past = max(0.0, d - L + 26.0) / 40.0;
	if (cold < 0.5) { float wd = (7.0 + 17.0 * f) * on; float fl = d * 0.055 - TIME * 13.0; float r = n(vec2(fl, q * 0.16 + TIME * 3.0)) * 0.65 + n(vec2(fl * 2.3, q * 0.34 - TIME * 5.0)) * 0.35; v = 1.0 - abs(q) / wd + (r - 0.45) * 0.85 - past * past * 1.5;
		float up = dot(e - w * d, vec2(0.0, -1.0)); float base = abs(nn.y) > 0.2 ? wd * 0.45 : 0.0; float hh = wd * (0.5 + 2.3 * pow(n(vec2(d * 0.05 - TIME * 6.0, 1.0)), 2.0)); float x = q - base; if (x > 0.0 && x < hh) { float sw = n(vec2(d * 0.13 - TIME * 9.0 + x * 0.05, x * 0.10 - TIME * 5.0)); v = max(v, (1.0 - x / hh) * 0.72 + (sw - 0.55) * 0.95 - past * past); }
		if (v < 0.13) discard; vec3 c = v > 0.90 ? vec3(1.0, 0.99, 0.88) : v > 0.72 ? vec3(1.0, 0.92, 0.58) : v > 0.53 ? vec3(1.0, 0.71, 0.24) : v > 0.36 ? vec3(0.98, 0.45, 0.10) : v > 0.22 ? vec3(0.80, 0.20, 0.10) : vec3(0.46, 0.09, 0.10); COLOR = vec4(c, v > 0.22 ? 0.97 : 0.75); }
	else { float wd = (10.0 + 17.0 * f) * on; float fl = d * 0.022 - TIME * 15.0; float r = n(vec2(fl, q * 0.62)) * 0.7 + n(vec2(fl * 3.0, q * 1.1)) * 0.3; v = 1.0 - abs(q) / wd + (r - 0.5) * 0.75 - past * past * 1.5; float mw = q < 0.0 ? 2.5 : 1.8; float m = (1.0 - abs(q) / (wd * mw)) * (q < 0.0 ? 1.0 : 0.75) * n(vec2(d * 0.035 - TIME * 4.0, q * 0.11 + TIME * 2.0));
		if (v < 0.12) { if (m < 0.24) discard; COLOR = vec4(m > 0.46 ? vec3(0.86, 0.94, 0.98) : vec3(0.68, 0.82, 0.93), m > 0.46 ? 0.62 : 0.38); } else { vec3 c = v > 0.74 ? vec3(1.0) : v > 0.56 ? vec3(0.90, 0.97, 1.0) : v > 0.42 ? vec3(0.68, 0.87, 0.98) : v > 0.24 ? vec3(0.40, 0.65, 0.92) : vec3(0.24, 0.44, 0.78); COLOR = vec4(c, 0.96); } } }""",
	# a dark round of shade on the stones, in three steps
	"shade": NOISE + """
void fragment() { if (off()) discard; float d = length((UV - 0.5) * 2.0) + 0.08 * (n(at / vec2(9.0, 5.0)) - 0.5); if (d > 1.0) discard; COLOR = vec4(0.03, 0.02, 0.06, COLOR.a * (d > 0.78 ? 0.35 : d > 0.52 ? 0.68 : 1.0)); }""",
	# a part of the heroes' materials: a tone a dot, its row of eight colours
	"tone": """uniform vec4 row[8] : source_color;
void fragment() { int t = int(texture(TEXTURE, UV).r * 255.0 / 24.9 + 0.5); if (t < 1) discard; COLOR = vec4(row[t - 1].rgb, COLOR.a); }""",
	# a flat shadow of a picture
	"dark": "void fragment() { COLOR = vec4(0.02, 0.01, 0.05, COLOR.a * step(0.002, texture(TEXTURE, UV).r)); }",
	# the same, THE WIND TAKING IT: from its lee side and its top, in rags (the red which way it blows, the green how far it is gone)
	"ash": NOISE + """
uniform sampler2D ink : filter_nearest, repeat_disable; uniform vec2 floor_foot = vec2(0.0);
void fragment() { float g = texture(TEXTURE, UV).r; vec4 c = texelFetch(ink, ivec2(int(g * 255.0 + 0.5), 0), 0); if (g < 0.002) discard; vec2 e = at - floor_foot; float w = COLOR.r / max(g, 0.003) > 0.5 ? 1.0 : -1.0; float u = COLOR.g / max(g, 0.003);
	float stay = 0.42 * clamp(0.5 - w * e.x / 190.0, 0.0, 1.0) + 0.26 * clamp(1.0 + e.y / 120.0, 0.0, 1.0) + 0.32 * n(at / vec2(13.0, 8.0)) + 0.06 * h(at / 2.0); if (stay < u) discard; float edge = stay - u;
	COLOR = vec4(edge < 0.05 && u > 0.01 ? c.rgb * 0.62 + 0.26 : c.rgb, 1.0); }""",
	# BLIGHT'S DEAD WOOD (tools/ws_dead_wood.py): a tree that stands before the hero, or before him, opens round the one it would hide
	"wood": NOISE + """
uniform sampler2D ink : filter_nearest, repeat_disable; uniform vec2 hero = vec2(-9999.0); uniform vec2 him = vec2(-9999.0);
void fragment() { float g = texture(TEXTURE, UV).r; if (g < 0.002) discard; vec4 c = texelFetch(ink, ivec2(int(g * 255.0 + 0.5), 0), 0); float a = c.a * COLOR.a;
	for (int i = 0; i < 2; i++) { vec2 w = i == 0 ? hero : him; if (base_y < w.y + 2.0) continue; float d = length((at - w + vec2(0.0, 27.0)) / vec2(27.0, 42.0)) + 0.18 * (n(at / vec2(5.0, 4.0)) - 0.5); a *= d < 1.0 ? 0.16 : d < 1.22 ? 0.5 : 1.0; }
	COLOR = vec4(c.rgb * COLOR.rgb / max(g, 0.003), a); }""",
	# A SIGN AT THE FORGE (ws_anew_forge.gd): of its splinters only those numbered from COLOR.r to COLOR.g; COLOR.b how white it is
	"shard": NOISE + """
uniform sampler2D ink : filter_nearest, repeat_disable;
void fragment() { float g = texture(TEXTURE, UV).r; if (g < 0.002) discard; vec3 q = COLOR.rgb / max(g, 0.003); vec4 c = texelFetch(ink, ivec2(int(g * 255.0 + 0.5), 0), 0);
	vec2 p = UV / TEXTURE_PIXEL_SIZE, s = vec2(p.x + 0.45 * p.y, p.y - 0.35 * p.x), b = floor(s / 8.0); s += 5.0 * vec2(h(b + 3.0), h(b + 9.0)); b = floor(s / 8.0);
	float r = 0.001 + 0.998 * h(b + 41.0); if (r < q.x || r >= q.y) discard; vec2 f = fract(s / 8.0); float edge = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
	c.rgb = mix(c.rgb, vec3(1.0, 0.97, 0.88), clamp(q.z + ((q.x > 0.01 || q.y < 0.99) && edge < 0.1 ? 0.22 : 0.0), 0.0, 1.0)); COLOR = vec4(c.rgb, c.a * COLOR.a); }""",
	# WHAT THE FORGE MADE: the meld's own sign, on one side in his word's colours, on the other in his shade's, along the seam white-hot
	"forged": NOISE + """
uniform sampler2D ink : filter_nearest, repeat_disable; uniform vec2 mid = vec2(0.0); uniform float heat = 0.0; uniform vec4 la[5] : source_color; uniform vec4 lb[5] : source_color;
void fragment() { float g = texture(TEXTURE, UV).r; if (g < 0.002) discard; vec4 c = texelFetch(ink, ivec2(int(g * 255.0 + 0.5), 0), 0); vec2 l = floor(at - mid);
	float m = dot(c.rgb, vec3(0.34, 0.44, 0.22)) + 0.16 * (n(vec2(l.x / 7.0, l.y / 9.0 + TIME * 7.0)) - 0.5); int i = m > 0.80 ? 4 : m > 0.60 ? 3 : m > 0.36 ? 2 : m > 0.18 ? 1 : 0;
	float d = l.x + 0.42 * l.y + 15.0 * (n(vec2(l.y / 8.0, 3.0 - TIME * 3.0)) - 0.5); vec3 o = d < 0.0 ? la[i].rgb : lb[i].rgb; if (abs(d) < 3.0) o = mix(o, vec3(1.0, 0.96, 0.84), 0.85);
	COLOR = vec4(mix(o, vec3(1.0, 0.98, 0.92), heat), c.a * COLOR.a); }""",
	# A RING OF LIGHT running over the stones: torn, its front sharp, thin behind
	"hoop": "render_mode blend_add;" + NOISE + """
void fragment() { if (off()) discard; vec2 q = (UV - 0.5) * 2.0; float d = length(q) + 0.05 * (n(at / vec2(7.0, 4.0)) - 0.5); if (d > 0.985) discard; float k = (d - 0.70) / 0.285; if (k < 0.0) discard;
	k = k * k - 0.35 * h(at / vec2(3.0, 2.0)) * (1.0 - k); float e = floor(k * 4.0 + 0.5) / 4.0; if (e <= 0.0) discard; COLOR = vec4(mix(COLOR.rgb, vec3(1.0), e > 0.9 ? 0.45 : 0.0) * e * COLOR.a, 1.0); }""",
	# a picture of his things: one byte a dot, its place in their list of colours
	"ink": "uniform sampler2D ink : filter_nearest, repeat_disable; void fragment() { float g = texture(TEXTURE, UV).r; vec4 c = texelFetch(ink, ivec2(int(g * 255.0 + 0.5), 0), 0); COLOR = vec4(c.rgb * COLOR.rgb / max(g, 0.003), c.a * COLOR.a); }",
}

static var _mats := {}
static var _tex: Texture2D = null
static var _pics := {}
static var _white: Texture2D = null


static func mat(name: String) -> ShaderMaterial:
	# (his four clouds painted: ws_anew_air.gd)
	if name.begins_with("air-"):
		return load("res://scripts/act3/ws_anew_air.gd").mat(name)
	if not _mats.has(name):
		var base: String = name.get_slice("_", 0)
		var m := ShaderMaterial.new()
		m.shader = _mats[base].shader if _mats.has(base) else Shader.new()
		if not _mats.has(base):
			m.shader.code = "shader_type canvas_item;\n" + CODE[base]
		if base == "tone":
			var Mats = load("res://scripts/act3/ws_anew_mats.gd")
			m.set_shader_parameter("row", (Mats.TONES[Mats.OF[name.get_slice("_", 1)][5]] as Array).map(func(c): var q := Color(c); return Vector4(q.r, q.g, q.b, 1.0)))
		if name.ends_with("_floor") or base in ["river", "driven", "veil", "shade", "sick", "swept", "flood", "hoop"]:
			m.set_shader_parameter("rim", 8.12)
		if base == "rimlit":
			m.set_shader_parameter("side", 1.0 if name.ends_with("_r") else -1.0)
		if base == "lobe":
			m.set_shader_parameter("kind", int(name.get_slice("_", 1)))
		if base == "beam":
			m.set_shader_parameter("cold", 1.0 if name == "beam_frost" else 0.0)
		if name == "cloud_own":
			m.set_shader_parameter("own", 1.0)
		for q in [["cloud_fumes", "#4c4614", "#b3a338", "#f7eea0"], ["cloud_fire", "#a02414", "#f5781a", "#fff0a0"]]:
			if name == q[0]:
				m.set_shader_parameter("lo", Color(q[1]))
				m.set_shader_parameter("mid", Color(q[2]))
				m.set_shader_parameter("hi", Color(q[3]))
		if base == "wood":
			m.set_shader_parameter("ink", load("res://assets/act3/ws_wood_ink.png"))
		if base in ["ink", "ash", "cloud", "shard", "forged"]:
			m.set_shader_parameter("ink", load("res://assets/act3/ws_look_ink.png"))
		match name:
			"jet_fire", "jet_frost":
				var L: Array = FIRE if name == "jet_fire" else FROST
				for i in 5:
					m.set_shader_parameter("c%d" % (i + 1), L[i])
			"gale_frost", "gale_pink":
				var L: Array = [Color("#7fa6c8"), Color("#a9c8e0"), Color("#d6e8f4"), Color("#ffffff")] if name == "gale_frost" else PINK.slice(1)
				for i in 4:
					m.set_shader_parameter("c%d" % (i + 1), L[i])
				m.set_shader_parameter("eye", 0.225 if name == "gale_frost" else 0.05)
		_mats[name] = m
	return _mats[name]


static func tex() -> Texture2D:
	if _tex == null:
		_tex = load("res://assets/act3/ws_look.png")
		_pics = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act3/ws_look.json"))
		var im := Image.create(64, 64, false, Image.FORMAT_RGBA8)
		im.fill(Color.WHITE)
		_white = ImageTexture.create_from_image(im)
	return _tex


static func pic(name: String, i := 0) -> Array:
	tex()
	var L: Array = _pics[name]
	return L[clampi(i, 0, L.size() - 1)]


## Blight's trees: their sheet, and where in it each is.
static var _wood: Texture2D = null
static var _woods := {}


static func wood() -> Texture2D:
	if _wood == null:
		_wood = load("res://assets/act3/ws_wood.png")
		_woods = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act3/ws_wood.json"))
	return _wood


static func pic_list(name: String) -> Array:
	tex()
	return _pics[name]


static func at(q: Vector2) -> Vector2:
	return Iso.to_screen(q.x, q.y)


static func hh(a: float, b: float) -> float:
	return fposmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0)


static func c01(v: float) -> float:
	return clampf(v, 0.0, 1.0)


## The points of a crack from `o` along `way` (canvas; the floor's slant kept), `long`, jagged; the same for the same seed.
static func split(o: Vector2, way: float, long: float, seed: float, jag := 0.55) -> PackedVector2Array:
	var q := PackedVector2Array([o])
	for i in maxi(2, roundi(long / 15.0)):
		var a := way + (hh(i, seed) - 0.5) * 2.0 * jag
		q.append(q[-1] + Vector2(cos(a), sin(a) * 0.5) * 15.0)
	return q


## A crack over the floor from one of its points toward another (tiles), jagged.
static func rift(a: Vector2, b: Vector2, seed: float, jag := 0.16) -> PackedVector2Array:
	var n := maxi(2, roundi(a.distance_to(b) / 0.42))
	var side := (b - a).orthogonal().normalized()
	var q := PackedVector2Array()
	for i in n + 1:
		q.append(at(a.lerp(b, float(i) / n) + side * (hh(i, seed) - 0.5) * 2.0 * jag * (0.0 if i == 0 else 1.0)))
	return q


## Cracks out of one point all round: made once and kept with the mark.
static func star(p: Dictionary, key: String, o: Vector2, n: int, r0: float, long: float, seed: float) -> Array:
	var K: Dictionary = p.get_or_add("cuts", {})
	if not K.has(key):
		var L: Array = []
		for i in n:
			var a := TAU * i / n + 0.3 + 0.5 * hh(i, seed)
			L.append(split(o + Vector2(cos(a) * r0, sin(a) * r0 * 0.5), a, long * (0.65 + 0.7 * hh(i, seed + 3.0)), seed * 10.0 + i))
			if i % 2 == 0:
				var m: PackedVector2Array = L[-1]
				L.append(split(m[m.size() / 2], a + (0.8 if i % 4 == 0 else -0.8), long * 0.3, seed + i + 50.0))
		K[key] = L
	return K[key]


## THE FLOOR BROKEN IN BROAD PLATES round `o` (canvas), `r` wide: [[its middle, its corners, how far out it lies (0 to 1)], ...], made once and kept with the mark. Cells round scattered points, none like its
## neighbour, the outermost left out here and there: no ring, no star, nothing with legs.
static func shards(p: Dictionary, key: String, o: Vector2, r: float, seed: float) -> Array:
	var K: Dictionary = p.get_or_add("cuts", {})
	if K.has(key):
		return K[key]
	var n := clampi(roundi(r / 9.0), 6, 22)
	var at_: Array[Vector2] = []
	for i in n:
		var q := sqrt((i + 0.45) / n)
		at_.append(Vector2.from_angle(i * 2.39996 + seed + 1.1 * (hh(i, seed) - 0.5)) * q * r * (0.72 + 0.5 * hh(i, seed + 1.0)))
	var L: Array = []
	for i in n:
		var out := at_[i].length() / r
		if out > 0.75 and hh(i, seed + 2.0) < 0.3:
			continue
		var c := PackedVector2Array()
		for j in 5:
			c.append(at_[i] + Vector2.from_angle(TAU * j / 5.0 + seed + i + 0.5 * hh(j, seed + i)) * r * (0.34 + 0.34 * hh(j, seed + i)))
		for j in n:
			if j != i:
				c = _halved(c, (at_[i] + at_[j]) * 0.5, (at_[j] - at_[i]).normalized())
		if c.size() < 3:
			continue
		# (the floor ends over a drop: no plate past its rim)
		var far := (o + Vector2(at_[i].x, at_[i].y * 0.5) - at(Vector2(12, 12))) / Vector2(362.0, 181.0)
		if far.length() > 0.93:
			continue
		var m := Vector2.ZERO
		for q in c:
			m += q / c.size()
		for j in c.size():
			c[j] = o + Vector2(c[j].x, c[j].y * 0.5)
		L.append([o + Vector2(m.x, m.y * 0.5), c, minf(1.0, out)])
	K[key] = L
	return L


## (what of `c` lies on this side of a line through `m`, the other side being `n`'s)
static func _halved(c: PackedVector2Array, m: Vector2, n: Vector2) -> PackedVector2Array:
	var q := PackedVector2Array()
	for i in c.size():
		var a := c[i]
		var b := c[(i + 1) % c.size()]
		var da := (a - m).dot(n)
		var db := (b - m).dot(n)
		if da <= 0.0:
			q.append(a)
		if (da < 0.0 and db > 0.0) or (da > 0.0 and db < 0.0):
			q.append(a.lerp(b, da / (da - db)))
	return q


## WHAT A STROKE OF LIGHTNING LEAVES ON THE STONES: one long crooked line and one short arm off it.
static func fork(p: Dictionary, key: String, o: Vector2, long: float, seed: float) -> Array:
	var K: Dictionary = p.get_or_add("cuts", {})
	if not K.has(key):
		var a := TAU * hh(seed, 4.0)
		var m := split(o - Vector2(cos(a), sin(a) * 0.5) * long * 0.4, a, long, seed, 0.75)
		K[key] = [m, split(m[m.size() / 2], a + (0.9 if hh(seed, 5.0) > 0.5 else -0.9), long * 0.34, seed + 9.0)]
	return K[key]
