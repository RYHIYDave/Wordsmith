## THE FLOOD'S SHADERS (flood_spirit.gd draws with them). All of it is drawn small, at the pictures' own grain, by a camera that looks
## down as the game does; every colour is picked from a short ramp and dithered, so that what comes out is the game's pixel art.
extends RefCounted

const Alive := preload("res://scripts/drawn_alive.gd")
const COMMON := Alive.COMMON

## ramps, ten tones each: dark to light
const RAMPS := [
	"120b17 1c101d 2c1825 422129 5b2d2e 763f37 94604f b9958a e2d8d8 ffffff", # 0 the flood: river mud, its lips white and cold
	"0e0b1c 171130 261a3a 3a2542 543146 72444c 8f6464 b09490 d6cdd2 f8f8ff", # 1 its deeps: what the light does not reach
	"2a0f16 4a1a18 74291a a0431c c8681f e8942f fbc053 ffe08a fff3c4 fffdf0", # 2 lit through by the lamp
	"0f0a15 1c121b 2f1b21 46292a 603b33 7b5341 987256 b79878 d8c4a8 f6eedd", # 3 drowned wood
	"1a1226 352944 5a4a60 85747c ab9c94 cbbfae e2d9c4 f2ecda fcf8ec ffffff", # 4 bone
	"0e0c18 191622 2a2430 3d3440 54484f 6e6064 8d7f80 b0a5a4 d6cfcd f7f5f4", # 5 iron, horn
	"140c1c 24122a 3b1c33 572a3b 743d44 91574f ad7a66 c9a288 e5cfb9 fbf3e6", # 6 the canyon's rock
	"16121e 262030 3b3444 564e5a 746b72 93898a b2a8a3 cfc6bd e8e2da fdfbf6", # 7 canvas
	"12091a 1f0c26 38103a 5a1a48 8a2a58 bc4468 e86c7c ff9c8c ffd0a8 fff0d8", # 8 the wave's belly by its eyes' light
	"4a3a50 6e5c70 8e7e90 aa9cac c0b4c0 d4cad4 e4dee6 f0ecf2 f9f7fb ffffff", # 9 foam: cold, the storm's
]
## A LENGTH OF WATER drawn along a line of points: the trunk, the sleeves of the arms.
const TUBE := """
shader_type spatial;
render_mode unshaded, CULL, DRAW;
""" + COMMON + """
uniform vec4 cp[10];
uniform float count = 9.0;
uniform vec3 ref = vec3(0.0, 0.0, 1.0);
uniform vec4 broad = vec4(1.0, 0.0, 0.0, 0.0);
uniform float wraps = 3.0;
uniform float tall = 8.0;
uniform float twist = 0.1;
uniform float spin = 0.0;
uniform float run = 0.0;
uniform float rough = 0.3;
uniform float whirl = 0.0;
uniform float within = 1.0;
uniform float froth = 0.0;
uniform float solid = 0.8;
uniform float thin = 0.0;
uniform vec4 wound = vec4(0.0);
varying vec3 wp;
varying vec3 n0;
varying vec3 along;
varying vec2 g;
varying float hi;
varying float up;
vec4 line(float t) {
	float f = clamp(t, 0.0, 1.0) * (count - 1.0);
	int i = int(min(floor(f), count - 2.0));
	f -= float(i);
	int m = int(count) - 1;
	vec4 a = cp[max(i - 1, 0)]; vec4 b = cp[i]; vec4 c = cp[i + 1]; vec4 d = cp[min(i + 2, m)];
	return 0.5 * (2.0 * b + (c - a) * f + (2.0 * a - 5.0 * b + 4.0 * c - d) * f * f + (3.0 * b - 3.0 * c + d - a) * f * f * f);
}
void vertex() {
	float t = UV.y;
	vec4 c = line(t);
	vec4 e = line(t + 0.01);
	vec4 o = line(t - 0.01);
	vec3 way = e.xyz - o.xyz;
	float l = max(length(way), 0.0001);
	vec3 T = way / l;
	if (whirl > 0.0) T = normalize(mix(vec3(0.0, 1.0, 0.0), T, smoothstep(0.1, 0.45, t)));
	vec3 X = normalize(cross(T, ref));
	vec3 Z = cross(X, T);
	float a = UV.x * 6.2831853;
	vec3 R = X * cos(a) + Z * sin(a);
	// (broad across the chest, less deep)
	float across_ = dot(R, broad.xyz);
	float w = broad.w * smoothstep(0.35, 0.62, t) * (1.0 - smoothstep(0.8, 1.0, t));
	float r = max(c.w, 0.0) * (1.0 + w * (across_ * across_ - 0.45));
	g = vec2(UV.x * wraps + twist * t * tall + spin, t * tall * 0.115 - run);
	vec4 q = textureLod(grain, g, 0.0);
	vec4 q2 = textureLod(grain, vec2(g.x * 2.0 + 0.3, g.y * 2.3), 0.0);
	hi = 0.62 * q.r + 0.38 * q2.g;
	float k = rough * smoothstep(0.0, 0.5, r);
	float foot = whirl * (1.0 - smoothstep(0.0, 0.2, t));
	r += k * (2.2 * (q.r - 0.46) + 0.9 * (q2.g - 0.5)) * (1.0 - 0.45 * foot);
	vec3 P = c.xyz + R * max(r, 0.0) * within;
	// (the whirl's skirt: heaped into ridges that run round and in)
	P.y += foot * (0.55 * q.r + 0.35 * (q2.g - 0.4)) * smoothstep(0.0, 0.03, t);
	// (struck: thrown open where the blow lands, its lips standing out round the hole)
	float wd = distance(P, wound.xyz) / 1.5;
	float hole = wound.w * exp(-wd * wd * 2.2);
	float lip = wound.w * exp(-(wd - 1.0) * (wd - 1.0) * 9.0);
	P += R * (0.75 * lip - min(1.25 * hole, r * 0.9));
	n0 = normalize(R - T * ((e.w - o.w) / l) * (1.0 - 0.6 * foot));
	hi += 0.5 * lip;
	along = T;
	wp = P;
	up = t;
	VERTEX = P;
	NORMAL = n0;
}
void fragment() {
	// (its skirt has no hem: it is torn where it meets the floor)
	if (whirl > 0.0 && up < 0.075 && texture(grain, g * vec2(2.0, 5.0)).g < 0.62 - up * 7.0) discard;
	vec3 N = normalize(n0);
	vec3 T = normalize(along);
	vec3 U = normalize(cross(N, T));
	vec2 s = vec2(1.0 / 200.0, 1.0 / 130.0);
	vec4 a = texture(grain, g);
	vec4 au = texture(grain, g + vec2(s.x, 0.0));
	vec4 av = texture(grain, g + vec2(0.0, s.y));
	vec2 f = vec2(g.x * 3.0 + 0.37, g.y * 3.7);
	vec4 b = texture(grain, f);
	vec4 bu = texture(grain, f + vec2(s.x * 2.0, 0.0));
	vec4 bv = texture(grain, f + vec2(0.0, s.y * 2.0));
	vec2 grad = vec2(au.r - a.r, av.r - a.r) * 4.5 + vec2(au.g - a.g, av.g - a.g) * 2.6 + vec2(bu.g - b.g, bv.g - b.g) * 1.5;
	vec3 M = normalize(N + U * grad.x * 1.6 - T * grad.y * 1.2);
	float lit = dot(M, SUN);
	float face = max(dot(N, EYE), 0.0);
	vec3 R = reflect(-EYE, M);
	// (the storm's cold sky in its wet skin: hard, small and white)
	float shine = smoothstep(0.9, 0.99, dot(R, normalize(vec3(-0.35, 0.9, 0.05))));
	float h = 0.6 * a.r + 0.4 * a.g;
	float tone = 1.9 + 2.3 * lit + 10.0 * (h - 0.47) + 2.4 * (b.r - 0.5);
	float row = 0.0;
	if (lit < 0.12 + 0.35 * (a.a - 0.5)) { row = 1.0; tone += 0.5; }
	tone = min(tone, 5.4) + 3.6 * shine;
	// (its rim holds the storm's light, as thin water does)
	if (face < 0.42 && h > 0.44) tone += 2.2 * (1.0 - face / 0.42);
	// LIPS: the lace of it, torn white only where it stands highest and where it breaks
	float brk = froth + smoothstep(0.56, 0.72, hi) * 0.75 + whirl * (1.0 - smoothstep(0.0, 0.05, up)) * 0.8 + wound.w * exp(-pow(distance(wp, wound.xyz) / 1.5 - 0.9, 2.0) * 6.0);
	float lace = mix(a.b, b.b, 0.45);
	if (lace < 0.085 + 0.2 * brk) { tone = 5.4 + 3.4 * brk + 2.0 * lit; row = 0.0; }
	else if (lace < 0.14 + 0.24 * brk) tone -= 0.9;
	// THE LAMP, through it: small and deep; the ropes of it pass before the light
	float d = distance(wp, lamp.xyz + EYE * 0.9);
	float warm = lamp.w * exp(-d * d / 0.5);
	float glow = lamp.w * exp(-d * d / 1.15);
	if (glow > 0.2 + 0.25 * (h - 0.4)) { row = 2.0; tone = 0.6 + 4.6 * glow + 5.0 * (h - 0.5) + 2.0 * warm; }
	vec3 c = pick(tone, row, FRAGCOORD.xy);
	c = mix(c, vec3(1.0, 0.86, 0.9), flash * (0.12 + 0.75 * exp(-dot(wp - blow, wp - blow) / 5.0)));
	// SEEN INTO AT ITS EDGES, and wherever it runs thin
	float al = solid + (1.0 - solid) * smoothstep(0.3, 0.75, face) * (1.0 - thin) + 0.2 * smoothstep(0.5, 0.7, h);
	al = mix(al, 0.34 + 0.9 * max(0.0, h - 0.45), clamp(warm * 1.7, 0.0, 1.0));
	if (tone > 7.0) al = 1.0;
	ALBEDO = back(c);
	ALPHA = clamp(floor(al * 8.0 + 0.5) / 8.0, 0.25, 1.0);
}
"""
## THE FAR WALL OF ITS BODY, seen through the near one: lit by the lamp, dark away from it.
const INSIDE := """
	vec3 c = pick(0.4 + 3.6 * lamp.w * exp(-dot(wp - lamp.xyz, wp - lamp.xyz) / 3.2) + 3.0 * (texture(grain, g).r - 0.5), lamp.w * exp(-dot(wp - lamp.xyz, wp - lamp.xyz) / 4.5) > 0.3 ? 2.0 : 1.0, FRAGCOORD.xy);
	ALBEDO = back(c);
}
"""
## SHEETS off the arms: each row of it is the water that left the arm so long ago, and falls from there: so a swung arm draws a crescent.
const SHEET := """
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never;
""" + COMMON + """
uniform sampler2D past : filter_nearest, repeat_disable;
uniform float side = 0.0;
uniform float rows = 32.0;
uniform float much = 1.0;
varying float age;
varying float born;
varying float fast;
varying float across_;
varying vec3 wp;
vec4 at(float s, float row, float off) {
	float f = clamp(s, 0.0, 1.0) * 4.0;
	int i = int(min(floor(f), 3.0));
	f -= float(i);
	int o = int(side * 10.0 + off);
	vec4 a = texelFetch(past, ivec2(max(i - 1, 0) + o, int(row)), 0); vec4 b = texelFetch(past, ivec2(i + o, int(row)), 0);
	vec4 c = texelFetch(past, ivec2(i + 1 + o, int(row)), 0); vec4 d = texelFetch(past, ivec2(min(i + 2, 4) + o, int(row)), 0);
	return 0.5 * (2.0 * b + (c - a) * f + (2.0 * a - 5.0 * b + 4.0 * c - d) * f * f + (3.0 * b - 3.0 * c + d - a) * f * f * f);
}
void vertex() {
	float r = UV.y * (rows - 1.0);
	float i = min(floor(r), rows - 2.0);
	float f = r - i;
	vec4 a = at(UV.x, max(i - 1.0, 0.0), 0.0); vec4 b = at(UV.x, i, 0.0); vec4 c = at(UV.x, i + 1.0, 0.0); vec4 d = at(UV.x, min(i + 2.0, rows - 1.0), 0.0);
	vec4 p = 0.5 * (2.0 * b + (c - a) * f + (2.0 * a - 5.0 * b + 4.0 * c - d) * f * f + (3.0 * b - 3.0 * c + d - a) * f * f * f);
	vec4 v = mix(at(UV.x, i, 5.0), at(UV.x, i + 1.0, 5.0), f);
	age = max(p.w, 0.0);
	born = v.w;
	fast = length(v.xyz);
	vec3 P = p.xyz + v.xyz * age * 0.42 * exp(-age * 0.8);
	P.y -= 4.6 * age * age + 0.75 * (1.0 - UV.x * 0.75);
	across_ = UV.x;
	wp = P;
	VERTEX = P;
}
void fragment() {
	if (wp.y < 0.02) discard;
	vec4 a = texture(grain, vec2(across_ * 0.55 + side * 0.37, born * 0.21));
	vec4 b = texture(grain, vec2(across_ * 1.6 + 0.2, born * 0.8));
	float have = 0.34 * a.r + 0.66 * texture(grain, vec2(across_ * 2.6 + side * 0.4 + 0.1 * a.g, born * 0.42)).r;
	float need = mix(0.62, 0.37, much) + 0.26 * age + 0.3 * pow(abs(across_ * 2.0 - 1.0), 6.0);
	// (flung fast it tears, along the way it was flung)
	vec4 w = texture(grain, vec2(across_ * 3.1, (age + born) * 0.13 + length(wp) * 0.045));
	float q = smoothstep(8.0, 30.0, fast);
	have = mix(have, 0.35 * a.r + 0.65 * w.r, q);
	need += q * (0.1 + 0.6 * age);
	if (have < need) discard;
	float k = have - need;
	float tone = 2.4 + 6.0 * k + 6.0 * (b.r - 0.5) + (k < 0.03 ? 3.0 : 0.0) + 2.6 * smoothstep(0.45, 1.0, age);
	if (b.b < 0.14 + 0.25 * age * age) tone = 5.6 + 2.6 * b.g;
	vec3 c = pick(tone, 0.0, FRAGCOORD.xy);
	ALBEDO = back(c);
	ALPHA = 0.4;
}
"""
## ITS CROWN: jets thrown up off its shoulders and out of its head, each falling over at its height.
const CROWN := """
shader_type spatial;
render_mode unshaded, cull_back, depth_draw_always;
""" + COMMON + """
uniform vec3 root;
uniform vec3 rx = vec3(1.0, 0.0, 0.0);
uniform vec3 ru = vec3(0.0, 1.0, 0.0);
uniform vec3 rf = vec3(0.0, 0.0, 1.0);
uniform vec3 drag = vec3(0.0);
uniform float rise = 1.0;
varying float up;
varying vec3 n0;
varying vec2 g;
varying vec3 wp;
float r1(float x) { return fract(sin(x * 91.7) * 4371.3); }
vec3 jet(float n, float t) {
	float s = n / 4.0 - 1.0;
	float beat = now * (0.55 + 0.3 * r1(n + 3.0)) + r1(n) * 7.0;
	float big = rise * (0.72 + 0.34 * sin(beat * 6.2831 * 0.6) + 0.35 * r1(n + 9.0)) * (1.15 - 0.42 * s * s);
	vec3 base = rx * s * 1.35 + ru * (0.35 - 1.15 * s * s) - rf * (0.55 + 0.25 * r1(n + 5.0));
	vec3 out_ = normalize(rx * s * 1.05 + ru * 1.1 - rf * (0.12 + 0.35 * r1(n + 1.0)));
	float l = 2.7 * big;
	vec3 p = base + out_ * l * t + drag * t * t;
	p.y -= 1.15 * big * t * t * t;
	p.xz += 0.16 * t * vec2(sin(now * 5.0 + n * 2.0 - t * 5.0), cos(now * 4.3 + n - t * 4.0));
	return root + p;
}
void vertex() {
	float n = UV2.x;
	float t = UV.y;
	vec3 c = jet(n, t);
	vec3 T = normalize(jet(n, t + 0.03) - jet(n, t - 0.03));
	vec3 X = normalize(cross(T, vec3(0.03, 0.1, 1.0)));
	vec3 Z = cross(X, T);
	float a = UV.x * 6.2831853;
	vec3 R = X * cos(a) + Z * sin(a);
	g = vec2(UV.x + n * 0.31, t * 0.42 - now * 0.85 + n * 0.17);
	vec4 q = textureLod(grain, g, 0.0);
	float r = 0.62 * (1.0 - 0.55 * t) * (0.62 + 2.6 * (q.g - 0.4)) + 0.3 * t * (q.r - 0.3);
	up = t;
	n0 = R;
	wp = c + R * max(r, 0.0) * smoothstep(0.0, 0.25, rise);
	VERTEX = wp;
}
void fragment() {
	vec4 a = texture(grain, g);
	vec4 b = texture(grain, g * vec2(3.0, 2.6));
	vec3 N = normalize(n0 + 0.9 * vec3(a.r - 0.5, 0.0, b.r - 0.5));
	if (0.4 * a.g + 0.6 * b.g < up * 0.8 - 0.1) discard;
	float lit = dot(N, SUN);
	float shine = smoothstep(0.88, 0.985, dot(reflect(-EYE, N), normalize(vec3(-0.35, 0.9, 0.05))));
	float tone = 2.4 + 2.6 * lit + 5.0 * (a.r - 0.47) + 3.0 * shine;
	float row = lit < 0.0 ? 1.0 : 0.0;
	if (mix(a.b, b.b, 0.5) < 0.07 + 0.62 * up * up) { tone = 5.9 + 3.0 * up + lit; row = 0.0; }
	vec3 c = pick(tone, row, FRAGCOORD.xy);
	c = mix(c, vec3(1.0, 0.86, 0.9), flash * (0.12 + 0.75 * exp(-dot(wp - blow, wp - blow) / 5.0)));
	ALBEDO = back(c);
	ALPHA = clamp(floor((0.68 + 0.35 * smoothstep(0.3, 0.8, dot(normalize(n0), EYE)) - 0.1 * up) * 8.0 + 0.5) / 8.0, 0.6, 1.0);
}
"""
## THE WAVE: one wall of it from rock to rock, about to break: its section leans over and curls (SEC: how far forward, how high), its lip
## drawn out into claws; `gaps` are bitten out of it (where, half how wide), and there the floor is dry.
const WAVE := """
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_always;
""" + COMMON + """
uniform float front = -6.0;
uniform float high = 0.0;
uniform float curl = 1.0;
uniform float run = 0.0;
uniform vec4 gaps[3];
uniform float hall = 8.2;
uniform vec3 eye_a;
uniform vec3 eye_b;
varying vec3 wp;
varying float x_;
varying float t_;
varying vec3 n0;
varying float h_;
varying float claw_;
const vec2 SEC[14] = vec2[14](vec2(-1.7, 0.0), vec2(-1.25, 0.24), vec2(-0.8, 0.55), vec2(-0.38, 0.84), vec2(0.0, 0.99), vec2(0.42, 1.02), vec2(0.78, 0.93), vec2(0.93, 0.8), vec2(0.6, 0.8), vec2(0.2, 0.68), vec2(-0.04, 0.47), vec2(-0.06, 0.24), vec2(0.06, 0.07), vec2(0.42, 0.0));
vec2 sec(float t) {
	float f = clamp(t, 0.0, 1.0) * 13.0;
	int i = int(min(floor(f), 12.0));
	f -= float(i);
	vec2 a = SEC[max(i - 1, 0)]; vec2 b = SEC[i]; vec2 c = SEC[i + 1]; vec2 d = SEC[min(i + 2, 13)];
	return 0.5 * (2.0 * b + (c - a) * f + (2.0 * a - 5.0 * b + 4.0 * c - d) * f * f + (3.0 * b - 3.0 * c + d - a) * f * f * f);
}
float open_(float x, float y) {
	// (a bite: its sides hang over it at the top)
	float m = 1.0;
	float rag = 0.85 * (textureLod(grain, vec2(x * 0.17 + 0.2, y * 0.35 - now * 0.12), 0.0).g - 0.5);
	for (int i = 0; i < 3; i++) if (gaps[i].y > 0.0) m = min(m, smoothstep(0.0, 0.62, abs(x - gaps[i].x) + rag - gaps[i].y + 0.35 * y * y));
	return m;
}
float ends(float x) {
	float side = sqrt(max(hall * hall - front * front, 38.0)) + 1.7;
	// (on the left the canyon comes in: there it runs on, sinking, a way down it)
	return x > 0.0 ? side - x : side + 1.0 * smoothstep(4.6, 2.0, abs(front)) + x;
}
vec3 skin(float x, float t) {
	vec2 s = sec(t);
	float m = open_(x, s.y);
	float n = textureLod(grain, vec2(x * 0.052, now * 0.04), 0.0).a;
	float h = high * (0.9 + 0.24 * n) * mix(0.62, 1.0, m) * mix(0.55, 1.0, smoothstep(0.0, 2.4, ends(x)));
	float big = min(h * 0.4, 2.0);
	s.x *= s.x > 0.0 ? mix(0.3, 1.0, curl) : 0.4;
	vec4 q = textureLod(grain, vec2(x * 0.13, t * 0.4 + (t > 0.56 ? run : -run)), 0.0);
	float k = min(high / 3.0, 1.0);
	float z = front + s.x * big - 0.016 * x * x - 0.5 * (1.0 - m) + 0.6 * (n - 0.5);
	float y = s.y * h + k * (0.9 * (q.g - 0.45) + 0.7 * (textureLod(grain, vec2(x * 0.42 + now * 0.02, 0.6), 0.0).g - 0.5)) * smoothstep(0.02, 0.2, t) * (1.0 - smoothstep(0.55, 0.62, t));
	// the lip drawn out into claws, each reaching over and down, no two alike and none still
	float lip = smoothstep(0.36, 0.52, t) * (1.0 - smoothstep(0.53, 0.64, t));
	float claw = smoothstep(0.42, 0.72, textureLod(grain, vec2(x * 0.23 + 0.02 * sin(now * 1.7 + x), 0.13 + now * 0.035), 0.0).g);
	z += lip * k * curl * (claw * 0.95 - 0.2);
	y -= lip * k * curl * (claw * 0.62 - 0.2);
	// its foot boils
	float foot = smoothstep(0.84, 0.94, t);
	vec4 b = textureLod(grain, vec2(x * 0.31, z * 0.2 + now * 0.55), 0.0);
	y += k * foot * (1.0 - smoothstep(0.97, 1.0, t)) * (0.1 + 1.3 * max(0.0, b.g - 0.4));
	return vec3(x, max(y, 0.0), z);
}
void vertex() {
	float x = (UV.x - 0.5) * 24.0;
	t_ = UV.y;
	x_ = x;
	vec3 P = skin(x, t_);
	n0 = normalize(cross(skin(x, t_ + 0.02) - skin(x, t_ - 0.02), skin(x + 0.1, t_) - skin(x - 0.1, t_)));
	h_ = min(open_(x, sec(t_).y), ends(x) * 1.1);
	claw_ = smoothstep(0.42, 0.72, textureLod(grain, vec2(x * 0.23 + 0.02 * sin(now * 1.7 + x), 0.13 + now * 0.035), 0.0).g);
	wp = P;
	VERTEX = P;
}
vec2 h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.xx + p.yx) * p.xy); }
// FOAM IN HEADS: the nearest one's middle (x, y from here to it), how far (z), and how near the next is (w)
vec4 heads(vec2 p) {
	vec2 c = floor(p);
	vec4 o = vec4(0.0, 0.0, 9.0, 9.0);
	for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
		vec2 q = c + vec2(float(i), float(j));
		vec2 r = h2(q + 7.0);
		vec2 d = q + 0.5 + 0.36 * sin(now * (0.8 + r.y) + r * 6.28) - p;
		float l = length(d) * (0.85 + 0.45 * r.x);
		if (l < o.z) { o.w = o.z; o.xyz = vec3(d, l); } else o.w = min(o.w, l);
	}
	return o;
}
void fragment() {
	if (high < 0.05) discard;
	// (as it lies on the screen, tiles: so that its foam is round)
	vec2 at = vec2(x_, wp.y * 0.866 - (wp.z - front) * 0.5);
	bool belly = t_ > 0.585;
	vec4 big_ = heads(vec2(at.x * 2.1, at.y * 2.5 + now * (belly ? 0.5 : -0.35)));
	vec4 fine = heads(vec2(at.x * 4.6 + 5.0, at.y * 5.2 + now * (belly ? 0.9 : -0.6)));
	float puff = 1.0 - min(big_.z, 0.75 * fine.z + 0.18);
	if (h_ < 0.04 + 0.42 * (1.0 - puff)) discard;
	vec3 N = normalize(n0);
	if (dot(N, EYE) < 0.0) N = -N;
	float up = wp.y / max(high, 0.1);
	vec4 a = texture(grain, vec2(at.x * 0.07 + 0.09 * up, at.y * 0.09 - run * 0.4));
	float tone;
	float row = 0.0;
	float white;
	if (belly) {
		// THE HOLLOW: black under the lip, thinner and redder toward its foot
		float deep = smoothstep(0.02, 0.6, up);
		tone = 4.3 - 4.0 * deep + 2.2 * (a.g - 0.48);
		row = deep > 0.5 + 0.5 * (a.a - 0.5) ? 1.0 : 0.0;
		// the water climbing it: long bent lines, leaning the way the crest goes, lost in the dark
		float ph = at.x * 1.25 + 2.6 * up * up + 1.1 * (a.a - 0.5) - 0.25 * sin(at.x * 0.7);
		float ln = abs(fract(ph) - 0.5);
		// (each swells from its foot and thins to nothing as it climbs)
		float thick = 0.2 * (1.0 - smoothstep(0.05, 0.62, up));
		if (ln < thick) tone += 1.7; else if (ln < thick + 0.07) tone -= 0.8;
		vec3 da = wp - eye_a;
		vec3 db = wp - eye_b;
		da.z *= 0.25;
		db.z *= 0.25;
		float pink = 1.15 * (exp(-dot(da, da) / 4.0) + exp(-dot(db, db) / 4.0));
		if (pink > 0.2 + 0.25 * (a.g - 0.4)) { row = 8.0; tone = 0.6 + 2.7 * min(pink, 1.3) + 2.5 * (a.g - 0.47) + (ln < 0.075 ? 1.0 : 0.0); }
		// (torn lines of white, few, running up it; and a net of foam low down, drawn upward)
		float torn = texture(grain, vec2(at.x * 0.05 + 0.08 * up * up, at.y * 0.025 - run * 0.3)).b;
		if (torn < 0.05 && fine.z < 0.55) { tone = 6.6 - 1.6 * up; row = 0.0; }
		white = smoothstep(0.89, 0.97, t_);
	} else {
		tone = 2.4 + 2.0 * dot(N, SUN) + 4.0 * (a.g - 0.47);
		row = dot(N, SUN) < 0.1 ? 1.0 : 0.0;
		white = max(smoothstep(0.375, 0.5, t_), 0.62 * smoothstep(0.16, 0.3, t_) * smoothstep(0.42, 0.62, a.a));
		// (its back: long bent lines of the same water, and the sky's wet light along them)
		float ln = abs(fract(at.x * 0.8 - 1.3 * t_ + 1.4 * (a.a - 0.5)) - 0.5);
		if (ln < 0.08) tone += 1.6;
	}
	white = max(white, 1.0 - smoothstep(0.3, 0.75, h_));
	float over = white * 1.3 + puff * 0.8 - 1.2;
	if (over > 0.0) {
		// each head lit from the upper left, shaded beneath; bright where they lie thick, thinning out at their edge
		vec2 d = big_.z < 0.75 * fine.z + 0.18 ? -big_.xy / 0.62 : -fine.xy / 0.6;
		tone = 4.2 + 2.9 * dot(d, vec2(-0.55, 0.85)) + 4.4 * min(over, 0.75) - (big_.z > 0.66 && fine.z > 0.55 ? 1.5 : 0.0);
		// (the lip's underside in shade)
		if (!belly) tone -= 2.2 * smoothstep(0.545, 0.585, t_);
		row = 9.0;
	} else if (over > -0.09) { tone -= 1.2; }
	float dl = distance(wp, lamp.xyz + EYE * 0.7);
	float glow = lamp.w * exp(-dl * dl / 1.1);
	if (belly && glow > 0.24 + 0.3 * (a.g - 0.4)) { row = 2.0; tone = 0.4 + 4.8 * glow + 4.0 * (a.g - 0.5); }
	ALBEDO = pick(tone, row, FRAGCOORD.xy);
	ALPHA = 1.0;
}
"""
## THE FLOOR UNDER IT (laid flat, in the game's own picture): the whirl's arms drawn in, the film a wave leaves, dry lanes in it.
const FLOOR := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ramps : filter_nearest, repeat_disable;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform float now = 0.0;
uniform float turn = 0.0;
uniform float pool = 1.0;
uniform float film = 0.0;
uniform float edge = 9.0;
uniform float front = 99.0;
uniform float glow = 0.0;
uniform vec4 ring = vec4(0.0);
uniform vec4 gaps[3];
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at);
	vec2 w = vec2(p.x / 45.2548, p.y / 22.6274);
	float l = length(w);
	float a = atan(w.y, w.x);
	float dith = (mod(p.x + p.y, 2.0) - 0.5) * 0.5;
	float tone = -1.0;
	float al = 0.0;
	vec4 n = texture(grain, w * 0.09);
	if (film > 0.0) {
		float have = film * 1.75 - 0.45 * n.a - 0.4 * n.g - 0.9 * smoothstep(3.0, edge, l + 2.5 * (n.a - 0.5)) - 4.0 * smoothstep(7.7, 8.9, l + 1.6 * (n.g - 0.5));
		for (int i = 0; i < 3; i++) if (gaps[i].y > 0.0) have -= 1.6 * (1.0 - smoothstep(gaps[i].y - 0.1, gaps[i].y + 0.5, abs(w.x - gaps[i].x) + 1.5 * (texture(grain, w * vec2(0.13, 0.07) + 0.3).g - 0.5)));
		if (w.y > front) have = 0.0;
		if (have > 0.05) {
			vec4 q = texture(grain, vec2(w.x * 0.16 + 0.05 * sin(now + w.y), w.y * 0.11 - now * 0.16));
			vec4 q2 = texture(grain, vec2(w.x * 0.31, w.y * 0.25 - now * 0.23));
			tone = 1.2 + 4.2 * (q.g - 0.35) + (have < 0.1 ? 1.6 : 0.0);
			if (q.b * 0.6 + q2.b * 0.4 < 0.05 + 0.13 * film) tone = 6.4;
			al = 0.55 + 0.4 * min(have * 2.0, 1.0);
		}
	}
	if (pool > 0.02) {
		float R = 6.4 * pool;
		float arm = fract(a / 6.2831853 * 5.0 + log(l + 0.3) * 2.3 - turn + 0.5 * n.a);
		float have = 1.12 - l / R - 0.45 * texture(grain, w * 0.17).g;
		if (l < R && arm < 0.16 + have * 0.95) {
			vec4 q = texture(grain, vec2(a / 6.2831853 * 3.0 - turn * 0.6 + l * 0.12, l * 0.2));
			tone = 1.6 + 5.0 * (q.r - 0.4) + (arm < 0.07 ? 2.0 : 0.0) - 1.0 * step(l, 2.2);
			if (q.b < 0.09 + 0.1 * have) tone = 6.8;
			al = 0.95;
		}
	}
	if (ring.w > 0.0) {
		// (a blow's ring, running out: a torn white lip, a dark trough behind it)
		float e = distance(w, ring.xy) + 0.9 * (texture(grain, w * 0.13).g - 0.5);
		float wide = 0.25 + 0.8 * ring.w;
		if (abs(e - ring.z) < wide * 0.5 && texture(grain, w * 0.3).b < 0.25 + 0.75 * ring.w) { tone = 5.6 + 3.0 * ring.w; al = 0.95; }
		else if (e < ring.z && e > ring.z - wide * 2.2) { tone = max(tone, 1.0 + 1.8 * n.g); al = max(al, 0.75 * ring.w); }
	}
	if (tone < 0.0) discard;
	float row = 0.0;
	float warm = glow * exp(-dot(w - vec2(0.2, 1.2), w - vec2(0.2, 1.2)) / 9.0);
	tone += warm * 1.4;
	COLOR = vec4(texelFetch(ramps, ivec2(int(clamp(floor(tone + 0.5 + dith), 0.0, 9.0)), int(row)), 0).rgb, al);
}
"""


static func tube(inside: bool) -> String:
	var s := TUBE.replace("CULL", "cull_front" if inside else "cull_back").replace("DRAW", "depth_draw_opaque" if inside else "depth_draw_always")
	if inside:
		s = s.substr(0, s.find("void fragment()")) + "void fragment() {" + INSIDE
	return s
