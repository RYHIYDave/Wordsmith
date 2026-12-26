// THE DROWNED EYE'S ARMS AND HIS TONGUE (floor 10, eye_feast_draw.gd): ONE WHOLE SKIN each, never in sections (tools/eye3d/limbs.py, laid out straight in
// assets/eye_feast/limb.bin), bent here along 33 joints. Its stuff and its drawing lie in a picture, along by round (`hide`); the evening and the gold of his eye
// are laid on dot by dot, in hard steps, as on his body (eye_painted.gdshader). VERTEX: how far along, how far down its under side; UV: how far across, and what it is
// (0 skin, .5 a sucker's rim, 1 its cup); COLOR: its way out (down, across, along), and how far along a sucker's dot is from its middle.
shader_type canvas_item;
render_mode unshaded;
uniform vec4 J[33];
uniform vec3 D[33];
uniform sampler2D hide : filter_nearest, repeat_enable;
uniform sampler2D inks : filter_nearest;
uniform int ink = 28;
uniform vec4 eye = vec4(0.0);
uniform vec2 mid = vec2(0.0);
uniform float sea = -24.0;
uniform float hurt = 0.0;
uniform float hurt_at = 1.0;
uniform float wet = 0.0;
uniform float flip = 0.0;
uniform float clock = 0.0;
uniform float run = 0.0;       // how much water still runs off it, 1 to 0
uniform float limp = 0.0;      // dead: no life holds it round, it lies flat
uniform float inside = 0.0;    // 1: in his stomach, where no evening is
const float K = 1.202;
const float C30 = 0.8660254;
const float LEN = 44.0;
const vec3 SUN = vec3(-0.6049, 0.6829, 0.4098);
const vec3 CAM = vec3(0.0, 0.5, 0.8660254);
const vec3 SUNCAM = vec3(-0.3284, 0.6422, 0.6926);
varying vec3 way;
varying vec3 nor;
varying vec3 at;
varying float along;
varying vec2 round_;
varying float what;
varying float down;
varying vec2 seen;             // where it is in the picture

uniform float edges = 0.0;
uniform float outline = 0.0;   // THE ENEMY'S EDGE: his skin once more, so many dots wider, all of it pink, drawn before him: what is seen of it past him is the edge
uniform int bitten = 0;
uniform vec4 bites[4];
uniform vec4 isle = vec4(0.0);
uniform vec4 hill = vec4(0.0); // the water lifted (or hollowed) over him, as fen_water.gd draws it: where, how high (lengths), how far it goes (1: 212 by 176)
#include "res://scripts/act1/eye_stone.gdshaderinc"
#include "res://scripts/act1/eye_rose.gdshaderinc"
float out_of(vec4 b, vec2 p) {
	vec2 q = (p - b.xy) / b.zw;
	float f = (atan(q.y, q.x) / 6.2831853 + 0.5) * 11.0;
	return length(q) - 1.0 - 0.13 * (abs(fract(f) * 2.0 - 1.0) - 0.5);
}
bool behind(vec3 p) {
	float z = p.z - 1.7320508 * p.y;
	if (p.y >= -0.5 || abs(p.x) > 320.0 || p.z > 207.0 || z < -207.0) return false;
	vec2 q = vec2(p.x, min(z, 206.0)) / 37.6470588;
	// (its edge is broken: is there no paving over the dot, there may be the wall of what lies nearer)
	if (!sett(q)) { q.y = (p.z - 0.866 * p.y) / 37.6470588; if (!sett(q)) { q.y = p.z / 37.6470588; if (!sett(q)) return false; } }
	q += vec2(8.5, 5.5);
	for (int i = 0; i < min(bitten, 4); i++) if (out_of(bites[i], q) < 0.0) return false;
	return !(isle.z > 0.0 && out_of(isle, q) > 0.0);
}
/** How high the water stands at a place over its own level, lengths; and its small laps against him. */
float stands_at(vec2 p) {
	float up = 0.8 * sin(floor(p.x / 3.0) * 0.33 + clock * 2.3) + 0.5 * sin(floor(p.x / 3.0) * 0.81 - clock * 1.7 + p.y * 0.05);
	if (abs(hill.z) < 0.1) return up;
	vec2 e = (p - hill.xy) / (vec2(212.0, 176.0) * max(0.05, hill.w));
	float d = dot(e, e);
	return up + (d >= 1.0 ? 0.0 : hill.z * (1.0 - d) * (1.0 - d));
}
/** Whether the stone is under a place. */
bool on_stone(vec2 p) {
	if (abs(p.x) > 319.0 || abs(p.y) > 206.0) return false;
	vec2 q = p / 37.6470588;
	if (!sett(q)) return false;
	q += vec2(8.5, 5.5);
	for (int i = 0; i < min(bitten, 4); i++) if (out_of(bites[i], q) < 0.0) return false;
	return !(isle.z > 0.0 && out_of(isle, q) > 0.0);
}

/** A joint between joints: rounded, so that no bend of his shows a corner; `go` the way it runs there. */
vec4 joint(float u, out vec3 go) {
	int i = clamp(int(u), 0, 31);
	float f = u - float(i);
	vec4 a = J[max(0, i - 1)], b = J[i], c = J[i + 1], d = J[min(32, i + 2)];
	vec4 p = c - a, q = 2.0 * a - 5.0 * b + 4.0 * c - d, r = 3.0 * b - a - 3.0 * c + d;
	go = (p + 2.0 * q * f + 3.0 * r * f * f).xyz;
	return 0.5 * (2.0 * b + p * f + q * f * f + r * f * f * f);
}

void vertex() {
	// (a sucker is stiff: all of it hangs on the place where its middle sits, it never bends with him)
	float off_ = UV.y > 0.25 ? (COLOR.a - 0.5) * 0.1 : 0.0;
	float u = clamp(VERTEX.x - off_, 0.0, 1.0) * 32.0;
	int i = min(31, int(u));
	vec3 w;
	vec4 c = joint(u, w);
	w = normalize(w);
	c.w = max(0.5, mix(J[i].w, J[i + 1].w, u - float(i)));
	vec3 d = mix(D[i], D[i + 1], u - float(i));
	d = normalize(d - w * dot(d, w));
	vec3 x = cross(w, d);
	way = VERTEX.y * d * (1.0 - 0.58 * limp) + UV.x * x * (1.0 + 0.25 * limp);
	if (UV.y > 0.25) {
		// (where he bends sharply over his under side there is no room for it: it is pressed shut, and they never lie over each other)
		vec3 w0, w1, c0 = joint(max(0.0, u - 0.9), w0).xyz, c1 = joint(min(32.0, u + 0.9), w1).xyz;
		float room = 1.0 - dot(normalize(w1) - normalize(w0), d) / max(1.0, distance(c0, c1)) * c.w * 0.94;
		room = u < 9.5 ? smoothstep(0.50, 0.82, room) : smoothstep(0.16, 0.50, room);
		way = mix(0.86 * d, way, room);
		off_ *= room;
	}
	vec3 p = c.xyz + c.w * way + off_ * 14.3 * LEN * w;
	// (what lies on the stone is pressed flat by it, never into it; beside its wall it is drawn in toward its own middle till it is out of the stone)
	if (edges > 0.5 && p.y < 0.0 && on_stone(p.xz)) {
		if (c.y > 0.0) p.y = 0.0;
		else for (int k = 0; k < 8 && on_stone(p.xz); k++) p.xz = c.xz + (p.xz - c.xz) * (k < 7 ? 0.7 : 0.0);
	}
	vec3 n0 = COLOR.rgb * 2.0 - 1.0;
	nor = n0.x * d + n0.y * x + n0.z * w;
	along = VERTEX.x;
	round_ = vec2(VERTEX.y, UV.x);
	what = UV.y;
	at = p;
	if (flip > 0.5) p.y = 2.0 * sea - p.y;
	VERTEX = mid + vec2(p.x, p.z * 0.5 - p.y * C30) * K - MODEL_MATRIX[3].xy;
	down = (sea - p.y) * C30 * K;
	if (outline > 0.0) {
		vec2 o = vec2(nor.x, nor.z * 0.5 - nor.y * C30);
		VERTEX += o / max(0.3, length(o)) * outline;
	}
	seen = VERTEX;
	if (flip > 0.5) VERTEX.x += 2.4 * sin(VERTEX.y * 0.44 + clock * 1.3) * (0.6 + down * 0.012);
}

float h(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void fragment() {
	float over = at.y - sea - (inside < 0.5 && flip < 0.5 ? stands_at(at.xz) : 0.0), steep = length(vec2(dFdx(over), dFdy(over)));
	if (flip > 0.5 && (down > 250.0 || h(vec2(floor(down / 3.0), floor(clock * 2.0 + floor(down / 3.0) * 0.31))) > 1.16 - down / 250.0)) discard;
	if (inside < 0.5 && over < 0.0) discard;
	// (of what lies over the stone the water shows only what is seen over the rim: the stone itself is in the way of the rest)
	if (flip > 0.5 && at.y < 0.577 * (206.0 - at.z) && on_stone(at.xz)) discard;
	if (outline > 0.0) {
		if (edges > 0.5 && behind(at)) discard;
		COLOR = vec4(0.560, 0.200, 0.360, 1.0);
	} else {
	vec3 N = normalize(nor);
	float face = dot(N, CAM);
	// (which way a piece of his skin is turned is told by the piece itself, not by the light on it: so his outline is his skin's own, and no saw)
	float turn = (round_.x * dFdx(round_.y) - round_.y * dFdx(round_.x)) * dFdy(along) - (round_.x * dFdy(round_.y) - round_.y * dFdy(round_.x)) * dFdx(along);
	turn *= (dFdx(seen.x) * dFdy(seen.y) - dFdy(seen.x) * dFdx(seen.y)) * (flip > 0.5 ? -1.0 : 1.0);
	// (where he bends so sharply that his far side folds over itself it would be turned to us: his light says that it is not)
	if (what > 0.25 ? dot(normalize(way), CAM) < 0.06 || face < -0.35 : (turn > 0.0 && face < 0.35) || face < -0.30) discard;
	if (edges > 0.5 && flip < 0.5 && behind(at)) discard;
	int row = 0;
	float off = 0.0, ao = 1.0;
	if (what > 0.25) {
		// (a sucker is of his own flesh: a thick rim, its wall, a dish; the grain of his hide in it)
		row = 2;
		off = texelFetch(hide, ivec2(int(fract(along * 7.0) * 1023.5), int(fract(round_.y * 0.31 + 0.52) * 383.99)), 0).g * 2.0 - 1.0;
		off = off * 0.6;
		ao = what > 0.75 ? 0.80 : 0.95;
	} else {
		vec3 T = texelFetch(hide, ivec2(int(along * 1023.5), int(fract(atan(round_.y, round_.x) / 6.2831853 + 0.5) * 383.99)), 0).rgb;
		row = int(T.r * 255.0) / 16;
		off = T.g * 2.0 - 1.0;
		ao = T.b;
	}
	// (his under side lies in his own shade, and in that of the stone he lies on)
	ao *= mix(what > 0.25 ? 0.85 : 0.55, 1.0, smoothstep(-0.9, 0.3, N.y)) * mix(0.7, 1.0, smoothstep(0.0, 14.0, over));
	float k = max(0.0, dot(N, SUN)) * smoothstep(-0.1, 0.25, dot(normalize(way), SUN)) * (1.0 - inside), g = 0.0, shine = 0.0;
	vec3 w = eye.xyz - at;
	if (eye.w > 0.01) {
		float d2 = max(0.4, dot(w, w) / (LEN * LEN));
		w = normalize(w);
		g = 65.86 * max(0.0, dot(N, w)) * smoothstep(-0.3, 0.2, dot(normalize(way), w)) / d2 * ao * eye.w;
		shine = wet > 0.5 && g > 0.75 && dot(N, normalize(w + CAM)) > 0.9915 ? 1.0 : 0.0;
		g = g > 0.02 ? log2(1.0 + 9.0 * g) / 6.3 : 0.0;
	}
	float v = 0.10 + 0.62 * k * (0.45 + 0.55 * ao) + 0.13 * ao + 0.44 * off * (0.5 + 0.5 * min(1.0, k + g)) + 0.16 * inside * (0.6 + 0.4 * N.y);
	// (his tongue is dull raw flesh, dark: his gold lies on its nearest ridges alone)
	if (row == 5 || row == 6) { g *= 0.72; v = v * 0.92 - 0.07; }
	int zone = g > 0.70 ? 3 : g > 0.48 ? 2 : g > 0.16 ? 1 : 0;
	int tone = clamp(int(v * 9.0) + zone, 0, 8);
	// (his small eyes along it: their white and their gold are their own, the slit is ink)
	if (row >= 8) { zone = 0; tone = clamp(int((0.42 + 0.62 * off) * 9.0), 0, 8); }
	// (whatever light is on him, a sucker is round: light on its rim from the upper left, a dark line down its wall, its dish between)
	if (what > 0.25) {
		float up_ = dot(N, normalize(vec3(-0.62, 0.60, 0.50)));
		tone = what > 0.75 ? clamp(int(3.1 + 2.4 * off + float(zone) * 0.5), 1, 5) : what < 0.40 ? 0 : clamp(int(3.4 + 4.4 * up_ + 2.4 * off + float(zone) * 0.4), 0, 8);
	}
	vec3 c = texelFetch(inks, ivec2(zone * 9 + tone, ink + row), 0).rgb;
	// (wet light: a few single dots of the skin's own lightest tone; the tongue is dull)
	bool few = h(floor(vec2(along * 700.0, atan(round_.y, round_.x) * 38.0))) > 0.955;
	if (few && what < 0.25 && wet > 0.5 && (shine > 0.42 || (inside < 0.5 && zone < 2 && k > 0.25 && dot(N, SUNCAM) > 0.9915))) c = texelFetch(inks, ivec2(zone * 9 + 8, ink + row), 0).rgb;
	if (rose > 0.01 && zone > 0) c = rosy(c, rose * (zone == 1 ? 0.45 : zone == 2 ? 0.65 : 0.80));
	// WATER RUNS OFF IT as it comes up: along it, down from its end, in narrow torn threads
	if (run > 0.0 && flip < 0.5 && inside < 0.5) {
		// (dark, a dot or two wide, in lengths; one thin edge of light)
		float lane = (atan(round_.y, round_.x) / 6.2831853 + 0.5) * 16.0 + 0.55 * sin(along * 23.0) + 0.30 * sin(along * 61.0 + 1.0), id = floor(lane), a = h(vec2(id, 5.0));
		float d = fract(lane) - 0.3, y = fract(along * (9.0 + 5.0 * a) + clock * (2.2 + a) + h(vec2(id, 6.0)));
		if (a < 0.62 && what < 0.25 && d > 0.0 && d < 0.17 && y < 0.55 && along < 0.15 + 1.1 * run) c = mix(c, d < 0.07 ? mix(vec3(0.376, 0.459, 0.478), vec3(0.980, 0.820, 0.480), smoothstep(0.16, 0.5, g)) : vec3(0.098, 0.133, 0.224), d < 0.07 ? 0.8 : 0.6);
	}
	if (row >= 8 && off < -0.9) c = vec3(0.039, 0.024, 0.078);
	// (a line of ink where a sucker ends on his skin)
	if (what > 0.25 && face < 0.16) c = c * 0.45 + vec3(0.055, 0.031, 0.110) * 0.55;
	if (flip > 0.5) {
		c = c * 0.46 + vec3(0.125, 0.112, 0.225) * 0.54;
	} else {
		// (wet to a hand's breadth over the water, in three steps; and the thin broken line of light where it touches him)
		if (inside < 0.5 && over < 15.0) c *= over < 4.0 ? 0.56 : over < 9.0 ? 0.70 : 0.86;
		if (inside < 0.5 && over < clamp(1.7 * steep, 0.6, 2.4) && h(vec2(floor(at.x / 6.0 + 0.4 * sin(clock * 1.1 + at.x * 0.1)), floor(clock * 1.7))) > 0.20) c = mix(c, g > 0.25 ? rosy(vec3(1.0, 0.870, 0.580), rose) : vec3(0.560, 0.545, 0.700), 0.80);
		// (struck: it flashes round the blow, torn at its edge, most of it where that landed)
		float off_ = abs(along - hurt_at) / 0.10;
		if (off_ < 1.0 && h(floor(vec2(along * 190.0, atan(round_.y, round_.x) * 9.0)) + 5.0) > off_ * off_) c = mix(c, vec3(1.0, 0.72, 0.5), hurt * step(2.5, float(tone)) * 0.72 * (1.0 - 0.5 * off_));
	}
	COLOR = vec4(c, 1.0);
	}
}
