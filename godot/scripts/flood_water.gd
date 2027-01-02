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
	"08070f 13102a 211735 2f1f42 40294e 543659 6e4a68 8d6a7e b0929c dcc8c8", # 6 the canyon's rock
	"16121e 262030 3b3444 564e5a 746b72 93898a b2a8a3 cfc6bd e8e2da fdfbf6", # 7 canvas
	"12091a 1f0c26 38103a 5a1a48 8a2a58 bc4468 e86c7c ff9c8c ffd0a8 fff0d8", # 8 the wave's belly by its eyes' light
	"4a3a50 6e5c70 8e7e90 aa9cac c0b4c0 d4cad4 e4dee6 f0ecf2 f9f7fb ffffff", # 9 foam: cold, the storm's
	"24150f 3b251a 543826 6f4e36 886548 9e7d5c b39472 c5a98a d3bca2 decdb8", # 10 foam: dirty tan, the flood's
	"0b0507 1a0b0c 2e1211 461c17 602a20 7c3c2c 9a5640 b87a5c d3a684 ecd2b4", # 11 what it pushes: wet wood, red-brown
	"150d0b 2a1b14 44301f 62482e 806140 9c7c55 b5976d cbb189 dcc8a6 ebdcc2", # 12 reeds
	"0c0810 1b131a 2f2127 473338 61484a 7c605e 987c77 b49a93 d0bab1 e9dad2", # 13 the stones it rolls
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
	if (wp.y < -0.03) discard;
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
	float glow = min(lamp.w, 1.25) * exp(-d * d / (1.15 * max(lamp.w, 1.0)));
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
	if (wp.y < -0.03) discard;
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
	if (wp.y < 0.0) discard;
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
## THE HALL'S TRUE FLOOR and its two ways: how far from the rock a place is, tiles (`ground`, tools/godot_flood.ts); at each x the middle
## of the floor and half its width (`lanes`, flood_spirit.gd): so the flood comes down the passage, opens into the hall and leaves by the cleft
const LANE := """
uniform sampler2D ground : filter_linear, repeat_disable;
uniform sampler2D lanes : filter_linear, repeat_disable;
float inside_(vec2 p) { return (textureLod(ground, vec2((p.x + 24.0) / 40.0, (p.y + 10.0) / 20.0), 0.0).r * 255.0 - 128.0) / 32.0; }
vec2 lane_(float x) { return textureLod(lanes, vec2((x + 24.0) / 40.0, 0.5), 0.0).rg; }
"""
## THE FLOOD: what roars down a slot canyon after rain: low, long and fast, the whole floor of it running. A sheet of water over the hall's
## true floor (`ground`, tools/godot_flood.ts): its front at `front`, `long_` tiles of it behind, never cut; it strikes the standing stones
## (`stone`: where, how thick, 1 while it stands), piles up on them, splits, and leaves each a dry lee that closes `LEE` tiles on.
const FLOOD := """
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_always;
""" + COMMON + LANE + """
uniform float front = -12.0;
uniform float long_ = 7.0;
uniform float high = 1.0;
uniform float run = 0.0;
uniform vec4 stone[6];
uniform vec3 face;
const float LEE = 4.0;
varying vec3 wp;
varying vec3 n0;
varying float s_;
varying float psi_;
varying float near_;
float body(vec2 p, out float s, out float psi, out float near) {
	float inside = inside_(p);
	vec2 L = lane_(p.x);
	float narrow = 1.0 - smoothstep(3.4, 5.6, L.y);
	float n = textureLod(grain, vec2(p.y * 0.055 + 0.1, now * 0.09), 0.0).a;
	float n2 = textureLod(grain, vec2(p.y * 0.16, now * 0.31), 0.0).g;
	s = front + 2.4 * (n - 0.5) + 1.1 * (n2 - 0.5) - 0.02 * p.y * p.y - p.x;
	near = 0.0;
	psi = (p.y - L.x) * mix(1.0, 8.2 / max(L.y, 1.2), 0.35 * narrow);
	if (s <= 0.0) return 0.0;
	float tail = 1.0 - smoothstep(long_ * 0.5, long_, s + 3.4 * (textureLod(grain, vec2(p.y * 0.11, p.x * 0.05), 0.0).g - 0.5));
	// its lip rolls up over itself; behind it the back of it heaves in long low hills
	vec2 q = vec2(p.x - run, p.y);
	vec4 a = textureLod(grain, vec2(q.x * 0.045, q.y * 0.075), 0.0);
	vec4 b = textureLod(grain, vec2(q.x * 0.11 + 0.4, q.y * 0.17), 0.0);
	float h = smoothstep(0.0, 0.45, s) * (0.42 + 0.26 * smoothstep(1.2, 3.0, s)) + smoothstep(0.5, 1.8, s) * (1.3 * (a.a - 0.46) + 0.9 * (b.g - 0.47) + 0.2 * sin(q.x * 3.3 + 2.4 * sin(q.y * 0.9 + 1.0) + 5.0 * a.g));
	h = max(h, 0.16) * tail * high * (1.0 + 0.7 * narrow);
	float open = 1.0;
	for (int i = 0; i < 6; i++) {
		if (stone[i].w < 0.5) continue;
		vec2 d = p - stone[i].xy;
		float r = stone[i].z;
		float l = max(length(d), 0.01);
		psi -= d.y * 1.15 * r * r / max(l * l, r * r);
		// piled up on its near side
		float pile = exp(-(l - r - 0.12) * (l - r - 0.12) / 0.2) * smoothstep(0.25, -0.75, d.x / l);
		h += 0.85 * pile * tail * high * smoothstep(0.0, 0.5, s);
		// the lee: a dry wedge, the water standing in a ridge along both its sides, closing in a heap
		float w = r * 1.32 * (1.0 - smoothstep(0.35, 1.0, max(d.x, 0.0) / LEE)) + 0.12 * (b.g - 0.5);
		float in_ = step(0.0, d.x) * step(d.x, LEE);
		float off = abs(d.y) - w;
		float ridge = exp(-(off - 0.3) * (off - 0.3) / 0.05) * in_;
		float heap = exp(-dot(d - vec2(LEE, 0.0), d - vec2(LEE, 0.0)) / 0.3);
		h += (0.26 * ridge + 0.4 * heap) * tail * high;
		// (drawn down where it is squeezed past: so he who stands there is seen over it)
		h *= 1.0 - 0.62 * in_ * exp(-max(off, 0.0) * 0.75) * step(0.0, d.y) - 0.3 * in_ * exp(-max(off, 0.0) * 1.2) * step(d.y, 0.0);
		if (in_ > 0.5) open = min(open, smoothstep(0.0, 0.32, off));
		near = max(near, max(pile, max(0.85 * ridge, heap)));
	}
	return max(h, 0.0) * open * smoothstep(-0.15, 0.35, inside);
}
void vertex() {
	// (as long as the flood is, and goes with it, from dot to dot of its own net so that nothing shivers)
	vec2 p = vec2(floor((front + 1.8 - long_ * 1.12 - 1.8) * 8.0) / 8.0 + (long_ * 1.12 + 1.8) * UV.x, -9.0 + 18.0 * UV.y);
	float s; float psi; float near;
	float h = body(p, s, psi, near);
	float t; float u; float v;
	float hx = body(p + vec2(0.1, 0.0), t, u, v);
	float hz = body(p + vec2(0.0, 0.1), t, u, v);
	n0 = normalize(vec3((h - hx) / 0.1, 1.0, (h - hz) / 0.1));
	s_ = s;
	psi_ = psi;
	near_ = near;
	wp = vec3(p.x, h, p.y);
	VERTEX = wp;
}
void fragment() {
	if (wp.y < 0.045) discard;
	// (come out of the dark of the way in, not off a ruled line)
	if (wp.x < -21.9 + 2.2 * texture(grain, vec2(wp.z * 0.13, wp.x * 0.2)).g) discard;
	vec3 N = normalize(n0);
	// (all its marks run its way, and bend round the stones)
	vec2 q = vec2(wp.x - run, psi_);
	vec4 a = texture(grain, vec2(q.y * 0.21, q.x * 0.03));
	vec4 au = texture(grain, vec2(q.y * 0.21 + 0.006, q.x * 0.03));
	vec4 b = texture(grain, vec2(q.y * 0.5 + 0.3, q.x * 0.075));
	vec3 M = normalize(N + vec3(0.0, 0.0, 1.0) * (a.r - au.r) * 7.0);
	float lit = dot(M, SUN);
	float shine = smoothstep(0.93, 0.995, dot(reflect(-EYE, M), normalize(vec3(-0.45, 0.85, -0.25))));
	float tone = 0.4 + 3.2 * lit + 5.0 * (0.6 * a.r + 0.4 * b.r - 0.47) + 2.0 * shine;
	float row = lit < 0.42 + 0.4 * (a.a - 0.5) ? 1.0 : 0.0;
	// LONG LINES OF FOAM, drawn out its way: they wander, part, run together and break, and ride over the hills of it
	float wob = 2.6 * (texture(grain, vec2(q.y * 0.05, q.x * 0.05)).a - 0.5) + 0.9 * (texture(grain, vec2(q.y * 0.13 + 0.3, q.x * 0.13)).g - 0.5);
	float lane = q.y * 1.5 + wob;
	float ln = abs(fract(lane) - 0.5);
	float have = texture(grain, vec2(floor(lane + 0.5) * 0.37, q.x * 0.07)).g;
	float bite = texture(grain, vec2(q.y * 0.9, q.x * 0.33)).g;
	if (ln < 0.17 * smoothstep(0.44, 0.6, have) && bite > 0.4) { tone = 4.2 + 5.0 * (bite - 0.4) + 1.6 * lit; row = 10.0; }
	else if (ln < 0.27 * smoothstep(0.44, 0.6, have)) tone -= 0.9;
	// (and each hill's crest breaks a little)
	else if (wp.y > high * 1.02 + 0.25 * (bite - 0.5) && b.b < 0.3) { tone = 5.0 + 2.0 * lit; row = 10.0; }
	// UNDER WHAT IT PUSHES it is black; between the sticks and where it breaks on the stones, dirty foam in torn streaks, never a head of it
	float brk = max(1.0 - smoothstep(1.6, 3.4, s_), smoothstep(0.35, 0.8, near_));
	if (s_ < 3.0 + 0.8 * (a.a - 0.5)) { tone = min(0.3 + 0.5 * tone, 2.0); row = 11.0; }
	float torn = texture(grain, vec2(q.y * 0.55 + 0.2 * a.g, q.x * 0.09)).g + 0.5 * (texture(grain, vec2(q.y * 1.7, q.x * 0.4)).r - 0.5);
	if (torn > 0.76 - 0.12 * brk && brk > 0.05) { tone = 2.6 + 7.0 * (torn - 0.55) + 1.4 * lit; row = 10.0; }
	float d = distance(wp, lamp.xyz);
	float glow = lamp.w * exp(-d * d / 1.7);
	if (glow > 0.2 + 0.3 * (a.g - 0.4) && row != 10.0) { row = 2.0; tone = 0.6 + 4.4 * glow + 4.0 * (a.r - 0.5); }
	float e = distance(wp.xz, face.xz + vec2(0.7, 0.5));
	if (e < 1.5 && row == 1.0) row = 8.0;
	ALBEDO = pick(tone, row, FRAGCOORD.xy);
	ALPHA = wp.y < 0.12 ? 0.75 : 1.0;
}
"""
## THE FLOOR UNDER IT (laid flat, in the game's own picture): the whirl's arms drawn in, the film a wave leaves.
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
uniform vec2 mid = vec2(0.0);
uniform vec4 mark[3];
uniform vec4 eddy[2];
uniform float tell = 0.0;
uniform vec4 stone[6];
uniform float brook = 0.0;
uniform float bolt = 0.0;
""" + LANE + """
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at);
	vec2 w = vec2(p.x / 45.2548, p.y / 22.6274);
	float l = length(w);
	float inside = inside_(w);
	if (inside < 0.05) discard;
	vec2 L = lane_(w.x);
	vec2 wm = w - mid;
	float dith = (mod(p.x + p.y, 2.0) - 0.5) * 0.5;
	float tone = -1.0;
	float al = 0.0;
	vec4 n = texture(grain, w * 0.09);
	if (film > 0.0) {
		float have = film * 1.75 - 0.45 * n.a - 0.4 * n.g - 0.9 * smoothstep(3.0, edge, length(vec2(max(abs(w.x) - 5.0, 0.0) * 0.3, w.y)) + 2.5 * (n.a - 0.5)) - 1.6 * (1.0 - smoothstep(0.05, 0.8, inside + 1.2 * (n.g - 0.5)));
		have *= 1.0 - smoothstep(front - 2.0, front + 1.0, w.x + 2.0 * (n.g - 0.5));
		if (have > 0.05) {
			vec4 q = texture(grain, vec2(w.x * 0.16 - now * 0.12 + 0.05 * sin(now + w.y), w.y * 0.11));
			vec4 q2 = texture(grain, vec2(w.x * 0.31 - now * 0.17, w.y * 0.25));
			tone = 1.2 + 4.2 * (q.g - 0.35) + (have < 0.1 ? 1.6 : 0.0);
			if (q.b * 0.6 + q2.b * 0.4 < 0.05 + 0.13 * film) tone = 6.4;
			al = 0.55 + 0.4 * min(have * 2.0, 1.0);
		}
	}
	// THE WAY IT COMES, wet and shining before it is there, and draining after: water running down the passage, and out by the cleft
	float way = brook * max(1.0 - smoothstep(-9.5, -5.5, w.x + 2.0 * (n.a - 0.5)), smoothstep(6.0, 9.0, w.x) * (1.0 - smoothstep(10.5, 15.0, w.x + 2.0 * (n.g - 0.5))));
	if (way > 0.02) {
		float off = abs(w.y - L.x) / max(L.y, 1.0);
		float psi = (w.y - L.x) * 1.4;
		vec4 q = texture(grain, vec2(psi * 0.24 + 0.1 * n.a, w.x * 0.05 - now * 0.42));
		vec4 q2 = texture(grain, vec2(psi * 0.6, w.x * 0.11 - now * 0.7));
		if (off < 1.2 * way + 0.35 * (n.g - 0.5)) {
			tone = 1.6 + 5.0 * (0.6 * q.r + 0.4 * q2.g - 0.42);
			// (the sky's grey lying on it in long broken streaks)
			if (q2.b * 0.5 + q.b * 0.5 < 0.13 * way) tone = 6.6;
			else if (q.g > 0.6) tone = 5.4;
			al = 0.62 + 0.3 * way;
		}
	}
	// WHAT TELLS WHERE TO STAND: thin runnels all going the flood's way, parting round each stone and leaving its lee bare
	if (tell > 0.0) {
		float psi = (w.y - L.x) * 8.2 / max(L.y, 2.4);
		float open = 1.0;
		for (int i = 0; i < 6; i++) {
			if (stone[i].w < 0.5) continue;
			vec2 d = w - stone[i].xy;
			float r = stone[i].z;
			psi -= d.y * 1.15 * r * r / max(dot(d, d), r * r);
			float wd = r * 1.32 * (1.0 - smoothstep(0.35, 1.0, max(d.x, 0.0) / 4.0));
			if (d.x > 0.0 && d.x < 4.0 && abs(d.y) < wd) open = 0.0;
		}
		vec4 q = texture(grain, vec2(psi * 0.3, w.x * 0.05 - now * 0.55));
		float lane = psi * 0.85 + 2.2 * (texture(grain, vec2(w.x * 0.045, psi * 0.05)).a - 0.5) + 0.5 * (texture(grain, vec2(w.x * 0.16, psi * 0.21)).g - 0.5);
		float ln = abs(fract(lane) - 0.5);
		float runs = texture(grain, vec2(floor(lane) * 0.37, w.x * 0.06 - now * 0.45)).g;
		if (open > 0.5 && inside > 0.25 && ln < 0.15 * tell * smoothstep(0.38, 0.62, runs)) { tone = 4.4 + 3.4 * (q.g - 0.4) + (ln < 0.05 ? 1.4 : 0.0); al = 0.92; }
	}
	for (int i = 0; i < 2; i++) if (eddy[i].z > 0.02) {
		// (a small whirl left behind: it pulls)
		vec2 d = w - eddy[i].xy;
		float dl = length(d);
		float R = 2.6 * eddy[i].z;
		float turn_ = fract(atan(d.y, d.x) / 6.2831853 * 3.0 + log(dl + 0.25) * 1.9 - now * 1.3);
		if (dl < R && turn_ < 0.75 - 0.35 * dl / R) { tone = turn_ < 0.1 ? 6.6 : 1.2 + 3.2 * turn_ + (dl < 0.5 ? -1.0 : 0.0); al = 0.95; }
	}
	if (pool > 0.02) {
		float l = length(wm);
		float a = atan(wm.y, wm.x);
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
	// THE ENEMY'S MARKS: where a blow will land: a pink ring in pieces, its ground filling as the blow comes (w)
	vec4 told = vec4(0.0);
	for (int i = 0; i < 3; i++) if (mark[i].w > 0.0) {
		vec2 d = w - mark[i].xy;
		float dl = length(d);
		float seg = fract(atan(d.y, d.x) / 6.2831853 * floor(mark[i].z * 5.0) + now * 0.25);
		bool edge_ = abs(dl - mark[i].z) < 0.075 && seg < 0.72;
		bool fill = dl < mark[i].z * mark[i].w && mark[i].z < 3.5 && mod(p.x + p.y * 2.0, 4.0) < 1.0;
		if (edge_ || fill) told = vec4(mix(vec3(0.75, 0.125, 0.416), vec3(1.0, 0.5, 0.52), edge_ ? mark[i].w : 0.0), 0.95);
	}
	if (tone < 0.0 && told.a <= 0.0) discard;
	float row = 0.0;
	float warm = glow * exp(-dot(wm - vec2(0.2, 1.2), wm - vec2(0.2, 1.2)) / 9.0);
	tone += warm * 1.4 + bolt * 2.4;
	COLOR = vec4(texelFetch(ramps, ivec2(int(clamp(floor(tone + 0.5 + dith), 0.0, 9.0)), int(row)), 0).rgb, al);
	if (told.a > 0.0) COLOR = told;
}
"""


static func tube(inside: bool) -> String:
	var s := TUBE.replace("CULL", "cull_front" if inside else "cull_back").replace("DRAW", "depth_draw_opaque" if inside else "depth_draw_always")
	if inside:
		s = s.substr(0, s.find("void fragment()")) + "void fragment() {" + INSIDE
	return s
