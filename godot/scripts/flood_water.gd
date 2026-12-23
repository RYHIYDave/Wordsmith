## THE FLOOD'S SHADERS (flood_spirit.gd draws with them). All of it is drawn small, at the pictures' own grain, by a camera that looks
## down as the game does; every colour is picked from a short ramp and dithered, so that what comes out is the game's pixel art.
extends RefCounted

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
]
const COMMON := """
uniform sampler2D ramps : filter_nearest, repeat_disable;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform vec4 lamp = vec4(0.0, -99.0, 0.0, 0.0);
uniform float now = 0.0;
uniform float flash = 0.0;
uniform vec3 blow = vec3(0.0);
const vec3 SUN = vec3(-0.52, 0.74, 0.42);
const vec3 EYE = vec3(0.0, 0.5, 0.8660254);
// (this small scene's colours reach the game as they are given: nothing is turned to light and back)
vec3 back(vec3 c) { return c; }
vec3 pick(float tone, float row, vec2 at) {
	float d = (mod(floor(at.x) + floor(at.y), 2.0) - 0.5) * 0.55;
	return texelFetch(ramps, ivec2(int(clamp(floor(tone + 0.5 + d), 0.0, 9.0)), int(row)), 0).rgb;
}
"""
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
## WHAT IT HAS TAKEN: wood, bone, iron, rock and canvas, wet. A tree's roots bend by `grip` about its root ball.
const SOLID := """
shader_type spatial;
render_mode unshaded, cull_back;
""" + COMMON + """
uniform float grip = 0.0;
uniform float spread = 0.0;
uniform float ball = 3.7;
uniform float deep = 0.0;
varying vec3 wp;
varying vec3 wn;
varying vec3 lp;
void vertex() {
	vec3 P = VERTEX;
	vec3 N = NORMAL;
	float w = COLOR.g;
	if (w > 0.0) {
		P.x *= 1.0 + spread * w;
		float a = grip * w;
		vec2 q = vec2(P.y - ball, P.z);
		q = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a));
		P.y = q.x + ball;
		P.z = q.y;
		N.yz = vec2(N.y * cos(a) - N.z * sin(a), N.y * sin(a) + N.z * cos(a));
	}
	lp = VERTEX;
	VERTEX = P;
	NORMAL = N;
	wp = (MODEL_MATRIX * vec4(P, 1.0)).xyz;
	wn = normalize(mat3(MODEL_MATRIX) * N);
}
void fragment() {
	// (the rock it stands on hides what is under it)
	if (wp.y < -0.02) discard;
	vec3 N = normalize(wn);
	float stuff = floor(COLOR.r * 8.0 + 0.5);
	vec2 at = vec2(lp.x * 0.23 + lp.z * 0.31, lp.y * 0.09);
	vec4 a = texture(grain, stuff == 3.0 ? at * 2.0 : at);
	vec4 b = texture(grain, at * vec2(2.7, 4.1) + 0.4);
	float lit = dot(N, SUN);
	vec3 to = lamp.xyz - wp;
	float dl = dot(to, to);
	float warm = lamp.w * 3.4 * max(dot(N, normalize(to)), 0.0) / (1.0 + dl * 0.5);
	vec3 R = reflect(-EYE, normalize(N + 0.35 * (vec3(a.r, b.g, a.g) - 0.5)));
	float shine = smoothstep(0.9, 0.99, dot(R, normalize(vec3(-0.35, 0.9, 0.05))));
	float base = stuff == 1.0 ? 4.0 : (stuff == 2.0 ? 2.6 : (stuff == 4.0 ? 4.2 : 3.1));
	float cut = stuff == 1.0 ? 1.6 : 3.6;
	float tone = base + 3.5 * lit + warm + cut * (a.r - 0.5) + 1.6 * (b.g - 0.5) - 3.4 * (1.0 - COLOR.b) + (stuff == 1.0 ? 1.0 : 2.4) * shine;
	if (stuff == 1.0 && a.b < 0.07) tone -= 1.7;
	tone -= deep;
	vec3 c = pick(tone, 3.0 + stuff, FRAGCOORD.xy);
	// (a seam of dark where one part turns away before another)
	if (dot(N, EYE) < 0.16) c = mix(c, vec3(0.055, 0.047, 0.14), 0.75);
	c = mix(c, vec3(1.0, 0.86, 0.9), flash * (0.12 + 0.75 * exp(-dot(wp - blow, wp - blow) / 5.0)));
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
## THE WAVE: one strip across the hall, its section a breaking wave's; `gaps` part it (where, half how wide), and there the floor is dry.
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
varying vec3 wp;
varying vec2 g;
varying float t_;
varying vec3 n0;
varying float h_;
const vec2 SEC[13] = vec2[13](vec2(-4.2, 0.0), vec2(-2.9, 0.2), vec2(-1.7, 0.5), vec2(-0.85, 0.82), vec2(-0.25, 1.0), vec2(0.2, 1.0), vec2(0.5, 0.92), vec2(0.6, 0.77), vec2(0.36, 0.73), vec2(0.08, 0.56), vec2(0.0, 0.32), vec2(0.25, 0.1), vec2(1.1, 0.0));
vec2 sec(float t) {
	float f = clamp(t, 0.0, 1.0) * 12.0;
	int i = int(min(floor(f), 11.0));
	f -= float(i);
	vec2 a = SEC[max(i - 1, 0)]; vec2 b = SEC[i]; vec2 c = SEC[i + 1]; vec2 d = SEC[min(i + 2, 12)];
	return 0.5 * (2.0 * b + (c - a) * f + (2.0 * a - 5.0 * b + 4.0 * c - d) * f * f + (3.0 * b - 3.0 * c + d - a) * f * f * f);
}
float open_(float x) {
	float m = 1.0;
	for (int i = 0; i < 3; i++) if (gaps[i].y > 0.0) m = min(m, smoothstep(gaps[i].y, gaps[i].y + 1.25, abs(x - gaps[i].x) + 0.45 * (textureLod(grain, vec2(x * 0.21, now * 0.21), 0.0).g - 0.5)));
	return m;
}
vec3 skin(float x, float t) {
	float m = open_(x);
	float side = sqrt(max(hall * hall - front * front, 4.0)) + 2.6;
	float e = 1.0;
	float n = textureLod(grain, vec2(x * 0.061, now * 0.05), 0.0).a;
	float h = high * (0.8 + 0.4 * n) * pow(m, 0.62) * (1.0 + 0.16 * smoothstep(5.0, 8.0, abs(x))) * mix(1.0, 0.3, smoothstep(8.6, 11.2, -x));
	vec2 s = sec(t);
	s.x = s.x > 0.0 ? s.x * mix(0.25, 1.0, curl) * (0.45 + 1.15 * textureLod(grain, vec2(x * 0.047 + 0.3, now * 0.11), 0.0).g) : s.x * 0.4;
	vec4 q = textureLod(grain, vec2(x * 0.16, t * 0.5 - run), 0.0);
	float k = min(high / 3.0, 1.0) * m;
	// (its front is bowed: the middle leads)
	float z = front + s.x * min(h * 0.5, 2.3) * 1.05 - 0.022 * x * x - 0.8 * (1.0 - m) * (1.0 - m) + 0.55 * (n - 0.5) + k * 0.7 * (q.r - 0.47) * smoothstep(0.2, 0.5, t);
	float y = s.y * h * 1.0 + k * (0.7 * (q.r - 0.45) + 1.0 * (q.g - 0.45)) * smoothstep(0.02, 0.2, t) * (1.0 - smoothstep(0.85, 1.0, t));
	return vec3(x, max(y, 0.0), z);
}
void vertex() {
	float x = (UV.x - 0.5) * 24.0;
	t_ = UV.y;
	vec3 P = skin(x, t_);
	vec3 a = skin(x + 0.12, t_) - skin(x - 0.12, t_);
	vec3 b = skin(x, t_ + 0.03) - skin(x, t_ - 0.03);
	n0 = normalize(cross(b, a));
	h_ = min(open_(x), 1.4 * (sqrt(max(hall * hall - front * front, 42.0)) + (x < 0.0 ? 2.9 : 0.9) - abs(x)));
	g = vec2(x * 0.16, t_ * 0.5 - run);
	wp = P;
	VERTEX = P;
}
void fragment() {
	if (h_ < 0.01 || (h_ < 0.5 && texture(grain, vec2(g.x * 2.0, g.y * 3.0)).g > 0.26 + h_ * 0.9) || high < 0.05 || false) discard;
	vec3 N = normalize(n0);
	if (dot(N, EYE) < 0.0) N = -N;
	vec4 a = texture(grain, g);
	vec4 au = texture(grain, g + vec2(0.005, 0.0));
	vec4 av = texture(grain, g + vec2(0.0, 0.0077));
	vec2 f = vec2(g.x * 3.0 + 0.37, g.y * 3.7);
	vec4 b = texture(grain, f);
	vec4 bu = texture(grain, f + vec2(0.01, 0.0));
	vec3 M = normalize(N + vec3(1.0, 0.0, 0.0) * ((a.r - au.r) * 7.0 + (a.g - au.g) * 4.0 + (b.g - bu.g) * 2.4) + vec3(0.0, 1.0, 0.0) * ((av.r - a.r) * 3.0));
	float lit = dot(M, SUN);
	float shine = smoothstep(0.84, 0.98, dot(reflect(-EYE, M), normalize(vec3(-0.35, 0.9, 0.05))));
	float h = 0.6 * a.r + 0.4 * a.g;
	float y = wp.y / max(high, 0.1);
	float tone = 0.6 + 1.6 * lit + 5.5 * (h - 0.47) + 1.6 * (b.r - 0.5) + 3.4 * y;
	float row = 0.0;
	// (the hollow under its lip: its own deep)
	if (t_ > 0.6 && t_ < 0.84) { tone -= 2.6 * (1.0 - smoothstep(0.62, 0.84, t_)) - 0.4; row = lit + 0.7 * (a.a - 0.5) < 0.35 ? 1.0 : 0.0; }
	tone = min(tone, 6.0) + 3.2 * shine;
	float brk = 1.55 * smoothstep(0.26, 0.42, t_) * (1.0 - smoothstep(0.58, 0.64, t_)) + 0.12 * smoothstep(0.64, 0.7, t_) + 1.1 * smoothstep(0.47, 0.54, t_) * (1.0 - smoothstep(0.59, 0.63, t_)) + 1.7 * smoothstep(0.8, 0.94, t_) + 1.2 * (1.0 - smoothstep(0.1, 0.9, h_)) + 0.5 * smoothstep(7.2, 9.5, -wp.x);
	// (its foam in curds, not in streaks)
	vec4 cu = texture(grain, vec2(g.x * 2.0, g.y * 0.9 + t_ * 1.6));
	float lace = mix(a.b, cu.b, 0.6);
	if (lace < 0.07 + 0.36 * brk) { tone = 6.0 + 0.9 * brk + 1.4 * lit + 7.0 * (cu.g - 0.5); row = 0.0; }
	else if (lace < 0.13 + 0.33 * brk) tone -= 0.9;
	float d = distance(wp, lamp.xyz + EYE * 0.7);
	float glow = lamp.w * exp(-d * d / 2.2);
	if (glow > 0.24 + 0.3 * (h - 0.4)) { row = 2.0; tone = 0.4 + 4.8 * glow + 5.0 * (h - 0.5); }
	vec3 c = pick(tone, row, FRAGCOORD.xy);
	ALBEDO = back(c);
	float al = (t_ > 0.4 && t_ < 0.6) ? 0.85 : 0.95;
	if (tone > 6.5) al = 1.0;
	ALPHA = clamp(floor((al - 0.5 * glow) * 8.0 + 0.5) / 8.0, 0.6, 1.0);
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
## A FIRE of a few dots: the eyes' (pink to gold) and the lamp's (honest orange).
const FIRE := """
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never;
""" + COMMON + """
uniform float kind = 0.0;
uniform float k = 1.0;
uniform float seed = 0.0;
void vertex() {
	vec3 o = MODEL_MATRIX[3].xyz;
	vec3 P = o + vec3(1.0, 0.0, 0.0) * VERTEX.x + vec3(0.0, 0.8660254, -0.5) * VERTEX.y + EYE * VERTEX.z;
	POSITION = PROJECTION_MATRIX * (VIEW_MATRIX * vec4(P, 1.0));
}
void fragment() {
	vec2 p = floor(vec2(UV.x, 1.0 - UV.y) * vec2(9.0, 13.0));
	float beat = floor(now * 11.0);
	float x = abs(p.x - 4.0 - (p.y > 5.0 ? floor(fract(sin(beat * 12.9 + seed + p.y) * 43.7) * 3.0) - 1.0 : 0.0));
	float high = 6.0 + floor(4.0 * fract(sin(beat * 7.3 + seed * 3.0) * 91.1)) * k + 1.0;
	float w = p.y < 1.0 ? 1.0 : (p.y < 5.0 ? 2.0 : (p.y < high - 1.0 ? 1.0 : 0.0));
	if (p.y >= high || x > w + (kind > 0.5 && p.y < 5.0 ? 0.0 : 0.0) || k <= 0.02) discard;
	float hot = (w - x) + (p.y < 5.0 ? 1.0 : 0.0) - (p.y < 1.0 ? 1.0 : 0.0);
	vec3 c;
	if (kind < 0.5) c = hot > 2.5 ? vec3(1.0, 0.95, 0.72) : (hot > 1.5 ? vec3(1.0, 0.69, 0.44) : (hot > 0.5 ? vec3(1.0, 0.31, 0.54) : vec3(0.75, 0.125, 0.416)));
	else c = hot > 2.5 ? vec3(1.0, 0.99, 0.86) : (hot > 1.5 ? vec3(1.0, 0.88, 0.5) : (hot > 0.5 ? vec3(1.0, 0.66, 0.24) : vec3(0.82, 0.36, 0.12)));
	ALBEDO = back(c);
	ALPHA = 1.0;
}
"""
## DROPS thrown: each told once where it left, how fast and when; it flies and falls by itself.
const DROPS := """
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, skip_vertex_transform;
""" + COMMON + """
varying float tone;
varying flat float gone;
void vertex() {
	vec3 from = MODEL_MATRIX[3].xyz;
	vec3 v = MODEL_MATRIX[0].xyz;
	vec3 q = MODEL_MATRIX[1].xyz; // born, life, size
	float t = now - q.x;
	gone = (t < 0.0 || t > q.y) ? 1.0 : 0.0;
	float gr = 9.2;
	vec3 P = from + v * t - vec3(0.0, 0.5 * gr * t * t, 0.0);
	vec3 vel = v - vec3(0.0, gr * t, 0.0);
	vec2 s = vec2(vel.x, vel.y * 0.866 - vel.z * 0.5);
	float sp = length(s);
	vec2 d = sp > 0.01 ? s / sp : vec2(0.0, 1.0);
	float long_ = q.z * (1.0 + min(sp * 0.16, 2.2));
	float wide = q.z * (1.0 - 0.4 * t / q.y);
	// (come down: a flat star of it, and gone)
	float down = (v.y + sqrt(max(v.y * v.y + 2.0 * gr * from.y, 0.0))) / gr;
	if (t > down) { P = from + v * down; P.y = 0.03; long_ = q.z * 0.5; wide = q.z * (1.4 + 9.0 * (t - down)); d = vec2(0.0, 1.0); if (t > down + 0.14) gone = 1.0; }
	vec2 o = d * VERTEX.y * long_ + vec2(d.y, -d.x) * VERTEX.x * wide;
	P += vec3(1.0, 0.0, 0.0) * o.x + vec3(0.0, 0.8660254, -0.5) * o.y + EYE * 0.05;
	tone = 6.0 + 3.2 * fract(q.x * 77.7 + q.z * 31.0) - 1.5 * t / q.y;
	VERTEX = (VIEW_MATRIX * vec4(P, 1.0)).xyz;
	if (gone > 0.5) VERTEX = vec3(0.0, 0.0, 999.0);
}
void fragment() {
	if (gone > 0.5) discard;
	ALBEDO = back(pick(tone, 0.0, vec2(0.0)));
	ALPHA = 0.4;
}
"""
## THE LAMP'S OWN LIGHT, once it stands on the rock with no water round it: rings of it, dithered.
const HALO := """
shader_type canvas_item;
render_mode unshaded, blend_add;
uniform float bright = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at);
	float d = length(p * vec2(1.0, 1.25)) / 84.0;
	float dith = (mod(p.x + p.y, 2.0) - 0.5) * 0.12;
	float l = floor(clamp((1.0 - d) * bright + dith, 0.0, 1.0) * 6.0 + 0.5) / 6.0;
	COLOR = vec4(vec3(1.0, 0.55, 0.2) * l * l * 0.62, 1.0);
}
"""
## THE PICTURE LAID INTO THE GAME: the enemy's edge round what is solid; drops and sheets have none.
const LAY := """
shader_type canvas_item;
render_mode unshaded;
uniform float edge = 1.0;
uniform float shown = 1.0;
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	float a = t.a;
	vec3 c = a > 0.0 ? t.rgb / a : vec3(0.0);
	if (a > 0.0 && a < 0.55) a = 0.86;
	else if (a >= 0.55) a = max(a, 0.7);
	if (t.a < 0.55 && edge > 0.0) {
		float n = max(max(texture(TEXTURE, UV + vec2(TEXTURE_PIXEL_SIZE.x, 0.0)).a, texture(TEXTURE, UV - vec2(TEXTURE_PIXEL_SIZE.x, 0.0)).a), max(texture(TEXTURE, UV + vec2(0.0, TEXTURE_PIXEL_SIZE.y)).a, texture(TEXTURE, UV - vec2(0.0, TEXTURE_PIXEL_SIZE.y)).a));
		if (n >= 0.55) { c = mix(c, vec3(1.0, 0.31, 0.54), a > 0.0 ? 0.5 : 1.0); a = max(a, 0.72 * edge); }
	}
	COLOR = vec4(c, a * shown);
}
"""


static func tube(inside: bool) -> String:
	var s := TUBE.replace("CULL", "cull_front" if inside else "cull_back").replace("DRAW", "depth_draw_opaque" if inside else "depth_draw_always")
	if inside:
		s = s.substr(0, s.find("void fragment()")) + "void fragment() {" + INSIDE
	return s


static func ramps() -> ImageTexture:
	var img := Image.create(10, RAMPS.size(), false, Image.FORMAT_RGBA8)
	for y in RAMPS.size():
		var l: PackedStringArray = RAMPS[y].split(" ")
		for x in 10:
			img.set_pixel(x, y, Color(l[x]))
	return ImageTexture.create_from_image(img)
