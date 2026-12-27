## FLOOR 17 ANEW, THE MASQUE (src/art/masque_anew.ts and masque_kit.ts made it; solid_place.gd draws it: read its head). Behind places_anew.gd ON, off
## (`--placesanew=17`): off, nothing here is ever made. What only this place has:
##   THE FIRES LEAP: what is lit in a room goes up and down in a few uneven states, each room by itself (its own rows of the colours: nothing is drawn
##     for it), and tongues of shade run up through the light that lies on floor and wall (in the shader).
##   THE CLOCK STOPS THE LIGHT (`strike`, told by act3/masque.gd through the look's `clock4`): all fires sink within a breath, the colour runs out to
##     grey; then they leap, and the colour comes back from the windows inward (the brightest tones first). Its beat is the game's own. The dancers
##     stand then; if a blow may still fall (`_others`), or the Prince fights, the light sinks less than half as deep.
##   SHADOWS WALTZ on three stretches of coloured wall in two of the seven rooms, where nobody dances (`_couples`); they stop with the clock.
##   THE PENDULUM swings.
extends "res://scripts/solid_place.gd"

const PlacesAnew := preload("res://scripts/places_anew.gd")
const HERE := "res://assets/masque_anew/"
const AX := 2.35
const AY := 2.0
## (seconds from the stroke: the fires down; they leap; all colour back)
const DOWN := 0.45
const LEAP := 1.3
const BACK := 2.1
## (what the sinking comes to while something but the dancers fights him)
const SHALLOW := 0.42

const FIRE := """
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
uniform float now = 0.0;
uniform float sunk = 0.0;
uniform int upto = 0;
// (the black room's light on its floor given up to the Prince's own: x that of the window he waltzes by, y all of it)
uniform vec2 his = vec2(0.0);
// (the black room's windows dark for good, each 0 lit to 1 out: the Prince's new fight, prince_fight_hall.gd)
uniform float dark_w[7];
uniform bool any_dark = false;
// (while the Prince fights by his new rules: how far the black room's floor has gone over to `black_room`)
uniform float fought = 0.0;
// (the number of its marble's first tone)
uniform int room6 = 0;
float dark_at(vec2 f) {
	float a = 0.0;
	if (f.x > 109.6 && f.y > 19.6 && f.x < 135.2 && f.y < 42.2) {
		if (f.y < 24.05 && f.x - f.y > 89.9) {
			a = (f.x - f.y + 24.0 - 114.0) / 4.2;
			return a < 0.0 || a >= 5.0 ? 0.0 : dark_w[2 + int(a)];
		}
		if (f.x < 114.05) {
			float y = f.y - f.x + 114.0;
			return y < 33.0 ? dark_w[0] : dark_w[1];
		}
		float x = f.x - 1.175 * (f.y - 24.0) + 0.5 * (h1(floor(f * 5.0)) - 0.5);
		if (x > 114.0) return dark_w[clamp(2 + int((x - 114.0) / 4.2), 2, 6)];
		float y = f.y - (f.x - 114.0) / 1.175;
		return y < 33.0 ? dark_w[0] : dark_w[1];
	}
	return a;
}
// --- THE BLACK ROOM WHILE THE PRINCE FIGHTS IN IT (prince_fight_hall.gd tells it, `told`): its floor is lit slab by slab, in hard steps, by three things only: the windows that still
// burn (scarlet lanes, broad, the length of the room), the coals of his cloak, and what the hero carries. Between them it is a deep violet.
// (the coals: where they lie on the floor, how strong, how far they reach, tiles; where he stands, where the hero stands)
uniform vec4 coat = vec4(0.0);
uniform vec4 feet = vec4(0.0);
// (how each window flares, 0 to 1: the clock's wall's two, then the long wall's five)
uniform float flare[7];
// (the colour run out of the hall, 0 to 1; the dark of his end)
uniform float drained = 0.0;
uniform float night = 0.0;
// WHERE HE WILL STRIKE, told by the windows' own light. One window's lane swung over to lie from a place to a place: half so wide, how far its warning has come (0 to 1; below 0: none), how
// far it has swung, which window's. Six lanes that meet: where, how far from there is struck, how far the warning has come; how they are turned, how far in they have come.
uniform vec4 aim = vec4(0.0);
uniform vec4 aim_as = vec4(0.0, -1.0, 0.0, -1.0);
uniform vec4 rose = vec4(0.0, 0.0, 0.0, -1.0);
uniform vec2 rose_as = vec2(0.0);
// (which window's lane is away from its place, and how much of it)
uniform vec2 away = vec2(-1.0, 0.0);
const vec3 DEEP[3] = vec3[3](vec3(0.058, 0.036, 0.125), vec3(0.086, 0.055, 0.180), vec3(0.120, 0.078, 0.240));
const vec3 PANE[7] = vec3[7](vec3(0.20, 0.055, 0.17), vec3(0.32, 0.062, 0.15), vec3(0.46, 0.078, 0.13), vec3(0.585, 0.105, 0.115), vec3(0.72, 0.155, 0.11), vec3(0.88, 0.30, 0.14), vec3(1.0, 0.55, 0.26));
const vec3 COAL[6] = vec3[6](vec3(0.12, 0.05, 0.19), vec3(0.20, 0.062, 0.19), vec3(0.31, 0.080, 0.165), vec3(0.42, 0.115, 0.145), vec3(0.53, 0.165, 0.13), vec3(0.64, 0.25, 0.135));
// (one window's light at a place: 0 none; `u` across the way it falls, `v` along it: three pointed lights, the middle one the longest, wider the further; bars across them)
float pane_at(float u, float v, float slab) {
	if (v < 0.35) return 0.0;
	float wide = 1.0 + 0.55 * clamp((v - 2.0) / 11.0, 0.0, 1.0);
	float s = u / wide;
	float j = clamp(floor(s / 0.72 + 0.5), -1.0, 1.0);
	float end = j == 0.0 ? 13.6 : 11.4;
	float half_ = 0.30 * sqrt(clamp((end - v) / 2.6, 0.0, 1.0));
	float fall = v < 3.0 ? 4.0 : v < 5.4 ? 3.3 : v < 9.0 ? 2.7 : 2.0;
	if (abs(s) > 1.05 || v > end) return 0.0;
	float q = 1.9 * log2(max(v, 0.4) / 1.24);
	if (v < 1.24 || abs(s - 0.72 * j) > half_ || abs(q - floor(q + 0.5)) < 0.045) return v > end - 1.6 ? 0.0 : fall > 3.0 ? 1.0 : 0.6;
	return fall + slab;
}
// (a swung lane's light at a place: `u` across it, 1 at its side; `v` along it, tiles; three lights in it, the middle one the longest, their ends torn; `on` how bright; 0 none)
float lane_at(float u, float v, float end, float wide, float on, float slab) {
	if (abs(u) > 1.0 || v < -3.5 || v > end) return 0.0;
	float s = u * 1.02;
	float j = clamp(floor(s / 0.70 + 0.5), -1.0, 1.0);
	float stop = end - (j == 0.0 ? 0.0 : 0.30 * wide);
	float half_ = 0.325 * sqrt(clamp((stop - v) / (0.55 * wide), 0.0, 1.0));
	float bar = v / 0.86 + 0.5;
	if (abs(s - 0.70 * j) > half_) return v > stop - 0.4 * wide ? 0.0 : on - 1.5;
	if (abs(bar - floor(bar + 0.5)) < 0.05) return on - 1.8;
	return on + slab * 0.8;
}
// (how bright a warning is: like the other lanes, then clearer, then burning)
float told_at(float k) { return k < 0.34 ? 3.3 : k < 0.75 ? 4.5 : 6.0; }
// (`glass`: which of its panes: as it burns no two are as hot, and it runs through them)
vec3 burn(float v, float k, vec2 glass) {
	if (k < 0.75) return PANE[clamp(int(floor(v + 0.5)), 0, 6)];
	if (v < 4.9) return vec3(0.80, 0.24, 0.12);
	float hot = h1(glass + floor(now * 2.0) * 0.37);
	return hot < 0.34 ? vec3(1.0, 0.60, 0.26) : hot < 0.72 ? vec3(1.0, 0.71, 0.35) : vec3(1.0, 0.83, 0.50);
}
vec3 black_room(int t, vec2 f, vec2 w) {
	vec2 g = floor(f * 2.0);
	vec2 mid = (g + 0.5) * 0.5;
	vec2 in_ = fract(f * 2.0);
	bool joint = in_.x < 0.06 || in_.y < 0.06;
	float s = h1(g + 0.5);
	float dull = joint ? 1.0 : t <= 2 || (t > 3 && s < 0.16) ? 0.7 : 0.0;
	float slab = s > 0.86 ? 0.5 : s < 0.2 ? -0.5 : 0.0;
	// THE WINDOWS (or its one pane: a field with no edge)
	float red = 0.0;
	float up = 0.0;
	bool one = lamp[6].w > 0.0;
	if (one) red = 4.5 * field(6, w, mix(f, mid, 0.5));
	for (int i = 0; i < 7 && !one; i++) {
		float u = i < 2 ? f.y - (i == 0 ? 26.0 : 39.5) - 0.851 * (f.x - 114.0) : f.x - (116.1 + 4.2 * float(i - 2)) - 1.175 * (f.y - 24.0);
		float v = i < 2 ? f.x - 114.0 : f.y - 24.0;
		if (abs(u) > 1.9) continue;
		if (dark_w[i] > 0.0 && h1(g + 7.0) < dark_w[i]) continue;
		if (float(i) == away.x && h1(g + 5.0) < away.y) continue;
		float a = pane_at(u, v, slab);
		if (a > red) { red = a; up = flare[i]; }
	}
	// (the fires' own glow by the foot of the wall, as it was made)
	if (t > 3) { float o = any_dark ? dark_at(f) : 0.0; if (h1(g + 3.0) >= o) red = max(red, t == 4 ? 0.6 : t == 5 ? 1.2 : 1.8); }
	if (red > 0.0) red += 2.4 * up;
	// HIS CLOAK: a light close over the floor; it goes from slab to slab, and his own body stands in its way
	float warm = 0.0;
	if (coat.z > 0.0) {
		vec2 at_ = mix(mid, f, 0.22);
		vec2 off = at_ - coat.xy;
		vec2 out_ = coat.xy - feet.xy;
		float l = length(out_);
		vec2 way = l > 0.05 ? out_ / l : vec2(0.7, 0.7);
		float a = dot(off, way);
		float b = dot(off, vec2(-way.y, way.x));
		// (further the way the cloak flies than behind his back)
		float d = length(vec2(a > 0.0 ? a * 0.82 : a * 1.1, b)) / coat.w + 0.15 * (s - 0.5);
		float lit = coat.z * (d < 0.30 ? 4.0 : d < 0.52 ? 3.2 : d < 0.76 ? 2.2 : d < 1.0 ? 1.2 : 0.0);
		vec2 r = f - feet.xy;
		float back = -dot(r, way);
		if (l > 0.3 && back > 0.05 && back < 2.2 && abs(dot(r, vec2(-way.y, way.x))) < 0.20 + 0.16 * back) lit -= 1.7;
		warm = max(0.0, lit);
	}
	vec3 c;
	if (red > 0.0) {
		float v = red + (warm > 1.0 ? 0.35 * warm : 0.0) - dull * 0.9;
		c = PANE[clamp(int(floor(v + 0.5)), 0, 6)];
		if (one) {
			v = clamp(v, 0.0, 4.35);
			c = mix(DEEP[joint ? 0 : t <= 2 ? 1 : 2], mix(PANE[int(v)], PANE[int(v) + 1], fract(v)), smoothstep(0.0, 1.3, v));
		}
	} else if (warm > 0.55) {
		c = COAL[clamp(int(floor(warm - dull * 0.8 + slab * 0.6 + 0.5)), 0, 5)];
	} else {
		c = DEEP[joint ? 0 : t <= 2 ? 1 : 2];
	}
	// THE HERO'S OWN, cool and small
	float h = length(mix(mid, f, 0.2) - feet.zw) + 0.3 * (s - 0.5);
	// (at his end it is the only light there is: it reaches the mask and the hem)
	h /= 1.0 + 1.0 * night;
	float cool = h < 0.75 ? 1.0 : h < 1.2 ? 0.66 : h < 1.65 ? 0.33 : 0.0;
	if (red <= 0.0) c = mix(c, vec3(0.13, 0.20, 0.40) * (joint ? 0.60 : t <= 2 ? 0.8 : 1.0), cool * (0.62 + 0.28 * night) * (warm > 1.5 ? 0.35 : 1.0));
	// (all colour out of it: grey, but for the windows and what is of them)
	if (drained > 0.0) {
		float l2 = dot(c, vec3(0.3, 0.59, 0.11));
		vec3 dead = red > 1.5 ? mix(vec3(l2), c, 0.72) * 0.86 : vec3(0.115, 0.115, 0.14) + vec3(l2 * 0.92);
		c = mix(c, dead, drained);
	}
	c *= 1.0 - 0.62 * night * (cool > 0.0 ? 0.2 : 1.0);
	// WHERE HE WILL STRIKE
	if (aim_as.y >= 0.0) {
		int i = int(aim_as.w + 0.5);
		bool swings = aim_as.w > -0.5;
		vec2 foot = !swings ? aim.xy : i < 2 ? vec2(114.0, i == 0 ? 26.0 : 39.5) : vec2(116.1 + 4.2 * float(i - 2), 24.0);
		vec2 fall = i < 2 ? vec2(1.0, 0.851) : vec2(1.175, 1.0);
		float e = swings ? aim_as.z : 1.0;
		vec2 to = aim.zw - aim.xy;
		float far = length(to);
		vec2 dir = far > 0.01 ? to / far : vec2(1.0, 0.0);
		// (it turns the shorter way round, and slides, and is cut to its new length)
		float a0 = atan(fall.y, fall.x);
		float a1 = atan(dir.y, dir.x);
		float turn = mod(a1 - a0 + 9.42477796, 6.28318531) - 3.14159265;
		vec2 d2 = vec2(cos(a0 + turn * e), sin(a0 + turn * e));
		// (it lies on a way behind him too, no brighter there than any other lane: what is struck begins at a bar)
		float back = 3.44 * e;
		vec2 from = mix(foot + fall * 1.24, aim.xy - dir * (0.86 * aim_as.x + back), e);
		float end = mix(19.0, far + 1.88 * aim_as.x + back, e);
		float wide = mix(0.80, aim_as.x, e);
		vec2 q = f - from;
		float down = dot(q, d2);
		float k = down < back ? min(aim_as.y, 0.3) : aim_as.y;
		float across = dot(q, vec2(-d2.y, d2.x)) / wide;
		float v = down < 1.7 * e && h1(g + 21.0) > down / 1.7 ? 0.0 : lane_at(across, down - back, end - back, wide, told_at(k), slab);
		if (v > 0.0) c = burn(v - dull * 0.5, k, vec2(floor(across * 1.5 + 0.5), floor((down - back) / 0.86)));
	} else if (rose.w >= 0.0) {
		// (six lanes, each in its own sixth of the round, from far behind the one it comes from in to the middle: they shoot in, and lie there like the spokes of a rose window)
		vec2 q = f - rose.xy;
		float way = atan(q.y, q.x) - rose_as.x;
		float six = floor(way / 1.04719755 + 0.5);
		float a = rose_as.x + six * 1.04719755;
		vec2 d = vec2(cos(a), sin(a));
		float v = dot(q, d);
		float across = dot(q, vec2(-d.y, d.x)) / 0.90;
		float s2 = across * 1.02;
		float j = clamp(floor(s2 / 0.70 + 0.5), -1.0, 1.0);
		// (behind them it goes slab by slab, no edge to it)
		float half_ = 0.315;
		if (abs(across) <= 1.0 && v > 5.9 * (1.0 - rose_as.y) && h1(g + 21.0) > (v - 3.9) / 2.6) {
			bool struck_ = v < rose.z;
			float k = struck_ ? rose.w : min(rose.w, 0.3);
			float on = struck_ ? told_at(k) : v < 3.4 ? 3.2 : v < 4.6 ? 2.6 : 1.9;
			float bar = (v - rose.z) / 0.9;
			bool lead = abs(s2 - 0.70 * j) > half_;
			bool rail = !struck_ && abs(bar - floor(bar + 0.5)) < 0.055 || struck_ && v > rose.z - 0.07;
			c = burn((lead ? on - 1.5 : rail ? on - 1.8 : on + slab * 0.8) - dull * 0.5, k, vec2(six * 3.0 + j, floor(v / 0.7)));
		}
	}
	return c;
}
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + 1.0), f.x), f.y); }
// (tongues of shade that run up through what is lit, along the way the light falls)
int leap(int n, vec2 f) {
	if (n == 0 || n > upto) return n;
	int t = (n - 1) % 9;
	if (any_dark && t > 2) {
		float o = dark_at(f);
		if (o > 0.0 && h1(floor(f * 7.0) + 3.0) < o) return n - t + (t > 5 ? 2 : 1);
	}
	if (t < 5) return n;
	if ((his.x > 0.0 || his.y > 0.0) && f.x > 114.05 && f.y > 24.05 && f.x < 135.0 && f.y < 42.0) {
		float k = abs(f.x - 116.1 - 1.175 * (f.y - 24.0)) < 1.15 ? max(his.x, his.y) : his.y;
		if (h1(floor(f * 7.0)) < k) return n - t + (min(f.x - 114.0, f.y - 24.0) < 3.6 ? 4 : 3);
	}
	float along = dot(f, vec2(0.7615, 0.6481));
	float over = dot(f, vec2(0.6481, -0.7615));
	float v = vn(vec2(over * 2.7 + 0.35 * sin(along * 1.6 + now), along * 0.85 - now * 1.6));
	return v > 0.70 - 0.34 * sunk ? n - 1 : n;
}
"""
## THE ONE FIRE BEHIND A ROOM'S ONE PANE (rooms that have it: the head's `panes`): all of the room's light comes from where it is at this moment. A broad field of the room's own colour, strongest
## at the pane, that wavers and breathes; no bars, no window's shape. Whatever stands in the room (`std`) keeps it off the floor behind it: one long shadow, that moves as the fire does.
const FIELD := """
// (each room's fire: where, how high, how strong, 0 none; the room's four sides; which wall its pane is in and where in it, how far the light carries)
uniform vec4 lamp[7];
uniform vec4 lroom[7];
uniform vec4 lpane[7];
uniform vec4 std[8];
uniform int stdn = 0;
uniform int stdk = -1;
uniform float fnow = 0.0;
uniform float fsunk = 0.0;
float fh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float fvn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(fh(i), fh(i + vec2(1.0, 0.0)), f.x), mix(fh(i + vec2(0.0, 1.0)), fh(i + 1.0), f.x), f.y); }
float field(int k, vec2 w, vec2 f) {
	vec4 l = lamp[k];
	vec4 r = lroom[k];
	bool on = f.x > r.x && f.y > r.y;
	vec3 q = vec3(f, 0.0);
	bool its = false;
	if (!on) {
		// (on one of the two far walls: which, and how high)
		bool y = w.x > (r.x - r.y) * 32.0;
		float p = y ? r.y : r.x;
		float u = y ? w.x / 32.0 + p : p - w.x / 32.0;
		q = vec3(y ? vec2(u, p) : vec2(p, u), ((u + p) * 16.0 - w.y) / 39.2);
		its = y == (lpane[k].x < 0.5);
	}
	vec2 out_ = q.xy - l.xy;
	float d = length(vec3(out_, (q.z - l.z) * 0.8));
	float a = its ? 0.95 * exp(-max(0.0, length(vec2((lpane[k].x < 0.5 ? q.x : q.y) - lpane[k].z, (q.z - 1.6) * 0.62)) - 0.9) / 0.8) + 0.10 : 1.34 / (1.0 + pow(d / lpane[k].w, 1.75));
	// (tongues of it that run out from the pane, broad and slow, and finer ones over them)
	vec2 way = out_ / max(0.4, length(out_));
	a *= 0.72 + 0.40 * fvn(q.xy * 0.5 - way * fnow * 0.9) + 0.16 * fvn(q.xy * 1.25 - way * fnow * 1.5 + 7.0);
	if (on && k == stdk) for (int i = 0; i < stdn; i++) {
		vec2 s = std[i].xy - l.xy;
		vec2 p = f - l.xy;
		float len = dot(p, p);
		float t = dot(s, p) / len;
		if (t <= 0.0 || t >= 1.0 || t < 1.0 - std[i].w / l.z) continue;
		// (soft at its side the further it goes, and lost at its end)
		float far = 1.0 - t;
		float side = abs(s.x * p.y - s.y * p.x) / sqrt(len);
		float edge = 0.03 + 0.5 * far * std[i].z;
		a *= 1.0 - 0.68 * (1.0 - smoothstep(std[i].z - edge, std[i].z + edge, side)) * (1.0 - smoothstep(0.55, 1.0, far * l.z / std[i].w));
	}
	return max(0.0, a) * l.w * (1.0 - 0.82 * fsunk);
}
"""
## THE PANE ITSELF: the fire behind it a shape one sees through the coloured glass, that sways and leaps; its bowl on three legs, dark before it; the glass set in lead.
const GLASS := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform vec4 wall = vec4(0.0);
uniform vec4 shape = vec4(0.92, 2.7, 1.6, 0.34);
uniform float deep = 0.17;
uniform int row = 1;
uniform vec4 burns = vec4(0.0, 1.0, 0.0, 0.0);
// (the black room's glass: blood)
uniform vec3 stain = vec3(1.0);
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + 1.0), f.x), f.y); }
float point(float u, float b) {
	float r = shape.x; float R = r * shape.z; float up = b - (shape.y - sqrt(R * R - (R - r) * (R - r)));
	return up > 0.0 ? max(length(vec2(abs(u) + R - r, up)) - R, abs(u) - r) : max(abs(u) - r, -b);
}
vec2 on(vec2 w, float p) { float o = wall.x < 0.5 ? w.x / 32.0 + p : p - w.x / 32.0; return vec2(o - wall.z, ((o + p) * 16.0 - w.y) / 39.2 - shape.w); }
void fragment() {
	vec2 w = floor(at) + 0.5;
	vec2 g = on(w, wall.y - deep);
	if (point(g.x, g.y) > -0.012) discard;
	vec2 o = on(w, wall.y);
	if (point(o.x, o.y) > -0.012) discard;
	float t = burns.z;
	// (the fire: broad at its bowl, torn above it; `burns`: how far aside it is, how high it stands)
	vec2 q = vec2(g.x - burns.x, g.y - 0.62);
	float tall = 1.5 * burns.y;
	float body = 9.0;
	for (int i = 0; i < 4; i++) {
		// (four tongues out of one bowl, each its own height and its own time, that lean and tear)
		float fi = float(i);
		float h = tall * (i == 0 ? 1.0 : 0.46 + 0.22 * sin(t * (2.1 + fi * 0.7) + fi * 2.0));
		float foot = i == 0 ? 0.0 : (fi - 2.0) * 0.21;
		float x = q.x - foot - 0.13 * q.y * sin(q.y * 3.4 - t * (4.0 + fi) + fi * 1.7) - 0.10 * (vn(vec2(q.x * 4.0 + fi * 9.0, q.y * 3.0 - t * 4.0)) - 0.5);
		float up = clamp(q.y / h, 0.0, 1.0);
		if (q.y < h) body = min(body, abs(x) / max(0.012, (i == 0 ? 0.30 : 0.15) * sqrt(1.0 - up) * (0.72 + 0.9 * up * (1.0 - up))));
	}
	float v = 5.7 - 1.25 * length(vec2(q.x * 0.95, (q.y - 0.45) * 0.66)) + 1.1 * (vn(vec2(g.x * 1.8, g.y * 1.2 - t * 1.1)) - 0.5);
	if (q.y > -0.05 && q.y < tall) v = body < 0.55 ? 8.0 : body < 0.85 ? 7.2 : body < 1.05 ? 6.5 : body < 1.8 ? max(v, 5.5) : v;
	// (the bowl and its legs)
	if (max(abs(q.y + 0.07) - 0.085, abs(q.x) - 0.36 - (q.y + 0.07) * 0.6) < 0.0 || (q.y < -0.12 && (abs(abs(q.x) - 0.10 - (-0.12 - q.y) * 0.45) < 0.03 || abs(q.x) < 0.022))) v = 1.2;
	// (lead: tall diamonds, and a bar at every third part)
	float a = abs(fract(g.x / 0.46 + g.y / 0.72 + 0.5) - 0.5) * 0.46;
	float b = abs(fract(g.x / 0.46 - g.y / 0.72 + 0.5) - 0.5) * 0.46;
	if (min(a, b) < 0.016) v = max(1.0, v - 1.6);
	if (abs(abs(g.y - 1.35) - 0.45) < 0.022 || point(g.x, g.y) > -0.04) v = 1.6;
	else if (h1(floor(vec2(g.x / 0.46 + g.y / 0.72 + 0.5, g.x / 0.46 - g.y / 0.72 + 0.5)) + 3.0) < 0.3) v -= 0.4;
	v = clamp(v - burns.w * 3.2, 0.0, 8.0);
	COLOR = vec4(texelFetch(tones, ivec2(row + int(floor(v + 0.5)), 0), 0).rgb * (v > 2.5 ? stain : vec3(1.0)), 1.0);
}
"""
const BLOOD := Vector3(0.94, 0.50, 0.50)
## (a window of the black room whose wall stands among the figures: the clock's wall's second; dark for good with the others)
const STAND_DARK := """
uniform float dark_w[7];
int gone(int n, vec2 w) {
	if (dark_w[1] <= 0.0 || abs(w.x - 2384.0) > 60.0 || w.y > 2470.0 || w.y < 2300.0) return n;
	int t = (n - 1) % 9;
	return n < 218 && t > 2 && fract(sin(dot(floor(w / 4.0), vec2(12.9898, 78.233))) * 43758.5453) < dark_w[1] ? n - t + (t > 5 ? 2 : 1) : n;
}
"""
## The couple's shadow on a wall: cut to the great pointed shape of light that falls there.
const SHADE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform vec4 wall = vec4(0.0);
uniform vec3 pic = vec3(0.0);
uniform vec2 cell = vec2(92.0, 96.0);
uniform float feet = 94.0;
uniform int row = 0;
uniform int dark = 1;
// (the shape it is cut to: half as wide, how high, its bows, its foot; how large they are in it)
uniform vec4 pane = vec4(1.18, 2.42, 1.3, 0.42);
uniform float size = 1.0;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float point(float u, float b, float h, float r) {
	float R = r * pane.z; float up = b - (h - sqrt(R * R - (R - r) * (R - r)));
	return up > 0.0 ? max(length(vec2(abs(u) + R - r, up)) - R, abs(u) - r) : max(abs(u) - r, -b);
}
void fragment() {
	vec2 w = floor(at) + 0.5;
	float o = wall.x < 0.5 ? w.x / 32.0 + wall.y : wall.y - w.x / 32.0;
	float u = o - wall.z;
	float z = ((o + wall.y) * 16.0 - w.y) / 39.2;
	float d = point(u, z - pane.w, pane.y, pane.x);
	vec2 q = vec2((u - pic.z) * 32.0 / size * (wall.x < 0.5 ? 1.0 : -1.0) + cell.x * 0.5, feet - (z - pane.w) * 39.2 / size);
	if (d > -0.03 || q.x < 0.0 || q.y < 0.0 || q.x >= cell.x || q.y >= cell.y) discard;
	if (texelFetch(TEXTURE, ivec2(q + vec2(pic.x * cell.x, pic.y * cell.y)), 0).r < 0.5) discard;
	COLOR = vec4(texelFetch(tones, ivec2(row + dark, 0), 0).rgb, 1.0);
}
"""

## (what is in a room with one pane: its own tone, and up its row as far as the light takes it)
const LIT := """	if (n > 0 && n <= upto && lamp[((n - 1) / 9) %% 7].w > 0.0) {
		vec2 f_ = %s;
		int t_ = (n - 1) %% 9;
		float v_ = min(float(t_) + %s * field(((n - 1) / 9) %% 7, w, f_), max(7.4, float(t_)));
		int a_ = int(v_);
		COLOR.rgb = mix(texelFetch(tones, ivec2(n - t_ + a_, 0), 0).rgb, texelFetch(tones, ivec2(n - t_ + min(8, a_ + 1), 0), 0).rgb, fract(v_));
		if (((n - 1) / 9) %% 7 == 6) COLOR.rgb *= mix(vec3(1.0), vec3(0.96, 0.56, 0.58), clamp(v_ - 2.5, 0.0, 1.0));
	}
"""
var _fires: Array = []
var _stands: Array = []     # what what stands is drawn with
var _casts: Array = []      # what lays a figure's shadow and its likeness on the floor
var _whole: Image           # the colours as they were baked
var _as_baked := PackedColorArray()
var _now_img: Image
var _state: Array = []      # each room's fire: [its level now, till when]
var _struck := -99.0        # when the clock struck last
var _deep_as := 1.0
var _level := 0.0           # 0 the fires burn, 1 all sunk
var _grey := []             # how grey each of the nine tones is
var _painted := -1
var _couples: Array = []
var _ways: Array = []
var _warps := {}
var _swing := 0.0
## (midnight: the great clock has stopped, till the hall has its light again: prince_fight_hall.gd)
var stopped := false
var _room_tint := Color(1, 1, 1)
var _part := PackedByteArray()
var _shade_of: Shader


static func here(where: String, name: String) -> bool:
	return PlacesAnew.ON.has(17) and where == "floor17" and made(HERE, name)


func _mat(code: String) -> ShaderMaterial:
	var c := code
	if code == NUMBERS:
		c = c.replace("void fragment() {", "varying vec2 at;\n" + FIELD + FIRE + "void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\nvoid fragment() {")
		c = c.replace("	COLOR = n == 0", "	vec2 w = floor(at) + 0.5;\n	int made = n;\n	n = leap(n, vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5);\n	COLOR = n == 0").replace(", 0), 0).rgb, 1.0);", ", 0), 0).rgb, 1.0);\n" + LIT % ["vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5", "4.1"] + "	{ vec2 f = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5; if (fought > 0.0 && room6 > 0 && made >= room6 && made < room6 + 9 && f.x > 114.05 && f.y > 24.05 && f.x < 135.0 && f.y < 42.0) COLOR.rgb = mix(COLOR.rgb, black_room(made - room6, f, w), step(h1(floor(w / 2.0) + 11.0), fought)); }")
	elif code == STANDS:
		# (the rim of the window he is seen through breaks up in the picture's own dots)
		c = c.replace("	COLOR = vec4(texelFetch(tones", "	if (a < 0.999) { ivec2 g = ivec2(mod(floor(at), 4.0)); int b = ((g.x ^ g.y) & 1) * 8 + (g.y & 1) * 4 + (((g.x ^ g.y) >> 1) & 1) * 2 + ((g.y >> 1) & 1); a = (1.0 - a) / 0.83 > (float(b) + 0.5) / 16.0 ? 0.17 : 1.0; }\n	COLOR = vec4(texelFetch(tones").replace("void vertex()", STAND_DARK + FIELD + "uniform int upto = 0;\nvoid vertex()").replace("	if (n == 0) discard;", "	if (n == 0) discard;\n	n = gone(n, floor(at) + 0.5);")
		c = c.substr(0, c.rfind("}")) + "	if (live == 0) {\n	vec2 w = floor(at) + 0.5;\n" + (LIT % ["vec2(deep / 16.0 + w.x / 32.0, deep / 16.0 - w.x / 32.0) * 0.5", "3.3"]).replace("ivec2(n - t_ + a_, 0)", "ivec2(n - t_ + a_, 0)") + "	}\n}\n"
	elif code == CAST:
		# (`keep`: in a room with one pane no shadow goes further than its floor)
		c = c.replace("varying vec2 at;", "varying vec2 at;\nuniform vec4 keep = vec4(-1.0);").replace("	float lit = max(every,", "	if (water < 0.5 && keep.x >= 0.0 && (p.x < keep.x || p.y < keep.y || p.x > keep.z || p.y > keep.w)) discard;\n	float lit = max(every,")
		c = c.replace("0.62 * wet)", "0.34 * wet)").replace("(1.0 - wet * (1.0 - every))", "1.0")
		# (THE PRINCE'S FIGHT, `polish`: his floor gives back who stands on it clearer, slab by slab: each slab a dot or two to the side, nothing in the joints, and less the
		# further down it lies. COLOR.b: 0 for him, whose cloak is a light)
		c = c.replace("varying vec2 at;", "varying vec2 at;\nuniform float polish = 0.0;\nuniform float drained = 0.0;\nvarying flat float foot;\nvarying flat float his;\nfloat hh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }")
		c = c.replace("strong = COLOR.g; }", "strong = COLOR.g; foot = MODEL_MATRIX[3].y; his = 1.0 - COLOR.b; }")
		c = c.replace("	vec4 c = texture(TEXTURE, UV);", "	vec2 at0 = floor(at) + 0.5;\n	vec2 f0 = vec2(at0.x / 32.0 + at0.y / 16.0, at0.y / 16.0 - at0.x / 32.0);\n	float broken = water > 0.5 ? polish : 0.0;\n	vec4 c = texture(TEXTURE, UV + vec2(TEXTURE_PIXEL_SIZE.x * floor(4.0 * hh(floor(f0)) - 1.5) * broken, 0.0));")
		c = c.replace("0.34 * wet);", "mix(0.34, (his > 0.5 ? 0.74 : 0.52) * (at.y - foot < 34.0 ? 1.0 : at.y - foot < 74.0 ? 0.72 : at.y - foot < 118.0 ? 0.44 : 0.2) * (fract(f0.x) < 0.07 || fract(f0.y) < 0.07 ? 0.25 : 1.0), broken) * wet);")
		c = c.replace("c.rgb * wet_by + wet_and", "mix(c.rgb * wet_by + wet_and, c.rgb * (his > 0.5 ? vec3(0.86, 0.74, 0.80) : vec3(0.62, 0.60, 0.78)) + vec3(0.02, 0.01, 0.04), broken)").replace("	else COLOR = vec4(shade", "	if (water > 0.5) COLOR.rgb = mix(COLOR.rgb, vec3(dot(COLOR.rgb, vec3(0.3, 0.59, 0.11))) * vec3(0.98, 0.98, 1.08), drained * 0.85);\n	else COLOR = vec4(shade")
	var m := super(c)
	if code == CAST:
		_casts.append(m)
	elif code == STANDS:
		_stands.append(m)
	if code == NUMBERS:
		_fires.append(m)
		if not head.is_empty():
			m.set_shader_parameter("upto", int(head["more"]["rows"]["floor"]) - 1)
			m.set_shader_parameter("room6", int(head["more"]["rows"]["room"]) + 54)
	return m


func look_data() -> Dictionary:
	var d: Dictionary = super()
	d["variants"] = {"clock4": {"kind": "clock", "at": {"x": 114.5, "y": 33.5}}}
	return d


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	by_day = false
	FALL = Vector2(AX, AY)
	in_shade = Color(0.98, 0.97, 1.06)
	in_light = Color(1.26, 1.24, 1.22)
	night_cast = Vector3(0.10, 0.09, 0.20)
	warm_tint = Color(0.30, 0.12, -0.12, 0.0)
	dust = Color(1.0, 0.94, 0.86)
	drips = 0.0
	thrown = Color(0.72, 0.66, 0.74)
	deep_far = [0.42, Vector2(140, 60)]
	deep_near = [0.22, Vector2(-260, 120)]
	await super(place, back, floor_layer)
	_whole = _tones.get_image()
	_now_img = _whole.duplicate()
	for n in 256:
		_as_baked.append(_whole.get_pixel(n, 0))
	var more: Dictionary = head["more"]
	for i in 8:
		_state.append([0.0, 0.0])
	for t in 9:
		_grey.append(0.0)
	_part.resize(main.map.w * main.map.h if main != null and main.map != null else 0)
	_part.fill(7)
	for z in more["zones"]:
		for y in range(int(z[1]), int(z[3])):
			for x in range(int(z[0]), int(z[2])):
				var i: int = y * main.map.w + x
				if _part.size() > i and _part[i] == 7:
					_part[i] = int(z[4])
	var own: Array = _open(HERE + "couples.solid")
	var pic := ImageTexture.create_from_image(_numbers(HERE + "couples.solid", own[1], own[0]["sheet"]))
	_shade_of = Shader.new()
	_shade_of.code = SHADE
	for q in more["couples"]:
		var m := ShaderMaterial.new()
		m.shader = _shade_of
		m.set_shader_parameter("tones", _tones)
		m.set_shader_parameter("wall", Vector4(q[0], q[1], q[2], 0))
		m.set_shader_parameter("cell", Vector2(own[0]["w"], own[0]["h"]))
		m.set_shader_parameter("feet", float(own[0]["foot"]))
		m.set_shader_parameter("row", int(more["rows"]["room"]) + 63 + int(q[3]) * 9)
		# (behind the one pane of a room they waltz between its fire and the glass: smaller, and now and then past its edge)
		if q.size() > 5:
			var P: Array = more["pane"]
			m.set_shader_parameter("pane", Vector4(float(P[0]) - 0.05, float(P[1]) - 0.05, P[2], P[3]))
			m.set_shader_parameter("size", 0.8)
		var s := Sprite2D.new()
		s.texture = pic
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(0, 0, 96, 190)
		var at := Vector2(q[2], q[1]) if int(q[0]) == 0 else Vector2(q[1], q[2])
		s.position = Iso.to_screen(at.x, at.y) - Vector2(48, 150)
		s.material = m
		_flat.add_child(s)
		_flat.move_child(s, 0)
		_couples.append({"s": s, "who": int(q[4]), "t": 7.0 * float(q[4]), "at": at, "far": q.size() > 5})
	_lay_panes(more)
	for w in [main.map.waypoint, main.map.ways.get("onward") if main.map.get("ways") is Dictionary else null] if main != null and main.map != null else []:
		if w is Dictionary:
			var n := Node2D.new()
			n.position = Iso.to_screen(float(w["x"]), float(w["y"]))
			n.draw.connect(_draw_way.bind(n, "warp" if _ways.is_empty() else "onwarp"))
			_flat.add_child(n)
			_ways.append(n)
	for m in _stands:
		m.set_shader_parameter("upto", int(more["rows"]["floor"]) - 1)
	for m in _fires:
		m.set_shader_parameter("upto", int(more["rows"]["floor"]) - 1)
		m.set_shader_parameter("room6", int(more["rows"]["room"]) + 54)


## 0 to 6 the seven rooms (blue, purple, green, orange, white, violet, black), 7 a gallery, 8 a card room, 9 a passage.
func part_at(w: Vector2) -> int:
	if main == null or main.map == null:
		return 7
	var i := int(w.y) * int(main.map.w) + int(w.x)
	return _part[i] if i >= 0 and i < _part.size() else 7


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _whole == null:
		return
	_burn()
	_fires_move()
	_darken(dt)
	_dance(dt)
	var still := _t - _struck < LEAP or stopped
	if not still:
		_swing += dt
	_show("swing0", clampi(roundi(2.0 + 2.45 * sin(_swing * PI)), 0, 4))
	for n in _ways:
		n.queue_redraw()
	_give_way(dt)
	# (whoever is in a room is a little of its colour)
	var k := part_at(hero.world)
	var want := Color(1, 1, 1)
	if k < 7:
		var c := _whole.get_pixel(1 + k * 9 + 7, 0)
		var g := maxf(c.r, maxf(c.g, c.b))
		want = Color(1, 1, 1).lerp(Color(c.r / g, c.g / g, c.b / g), 0.55 if k != 6 else 0.4)
	_room_tint = _room_tint.lerp(want, minf(1.0, dt * 4.0))
	var low := 1.0 - 0.16 * _level
	in_light = Color(1.26 * _room_tint.r, 1.24 * _room_tint.g, 1.22 * _room_tint.b) * Color(low, low, low)
	in_shade = Color(0.98, 0.97, 1.06).lerp(Color(0.98 * _room_tint.r, 0.97 * _room_tint.g, 1.06 * _room_tint.b), 0.4) * Color(low, low, low)


## THE PRINCE BRINGS LIGHT OF HIS OWN: his entrance (boss_cines/prince.gd) one window's, and, painted anew, his whole fight (prince_anew_hall.gd, a child
## of the perils' layer): there this room's own goes from the floor; the windows stay lit.
var _his := Vector2.ZERO
var _asked := 0.0
var _wants := Vector2.ZERO
func _give_way(dt: float) -> void:
	if hero.world.x < 95.0:
		return
	if _t > _asked:
		_asked = _t + 0.2
		_wants = Vector2.ZERO
		if monsters != null:
			for m in monsters.list:
				if is_instance_valid(m) and m.boss and m.has_meta("prince_scene") and is_instance_valid(m.get_meta("prince_scene")):
					_wants.x = 1.0
			if monsters.get("perils") != null and is_instance_valid(monsters.perils):
				for c in monsters.perils.get_children():
					var of: Script = c.get_script()
					if of != null and of.resource_path.ends_with("prince_anew_hall.gd") and not c.is_queued_for_deletion():
						_wants.y = 1.0
	if _his != _wants:
		_his = _his.move_toward(_wants, dt / 0.5)
		for m in _fires:
			m.set_shader_parameter("his", _his)


## The windows of the black room that are dark for good (their numbers: the clock's wall's two, then the long wall's five): prince_fight_hall.gd.
var _dark := PackedFloat32Array([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0])
var _fought := 0.0
var _fought_to := 0.0
func fought(k: float) -> void:
	_fought_to = k


## HOW FAR THE REST OF THE PALACE IS DARK FOR HIM, 0 to 1. His floor is his from the first, seen from afar too; the rooms the hero comes through keep their own lamps till he sets foot in the hall.
## (Dark from the floor's first step, they were not to be seen at all.)
var _out := 0.0
var _came := false
func _rest_out(dt: float) -> void:
	if _fought_to <= 0.0:
		_came = false
	elif not _came:
		var hall: Array = head["more"]["hall"]
		_came = Rect2(hall[0], hall[1], hall[2] - hall[0], hall[3] - hall[1]).grow(1.0).has_point(hero.world)
	var to := _fought_to if _came else 0.0
	if _out != to:
		_out = move_toward(_out, to, dt / 0.8)
		_rooms_dark(_out > 0.5)


## What its floor is lit by while he fights, each frame (prince_fight_hall.gd): the shader's own names, `black_room`.
var _night := 0.0
var _coat := Vector4.ZERO
## (who comes near his cloak is lit by it, in two steps; he himself is not: he has it in his own colours)
func more_light(m) -> Color:
	if _fought <= 0.0 or m.get("boss") == true:
		return Color(0, 0, 0, 0)
	var d: float = m.world.distance_to(Vector2(_coat.x, _coat.y)) / maxf(0.1, _coat.w)
	return Color(0.26, 0.05, -0.10, 0.0) * (_fought * minf(1.2, _coat.z) * (1.0 if d < 0.55 else 0.5 if d < 0.95 else 0.0))


func told(what: Dictionary) -> void:
	_night = float(what.get("night", 0.0))
	_coat = what.get("coat", Vector4.ZERO)
	for m in _fires:
		for k in what:
			m.set_shader_parameter(k, what[k])
	for m in _casts:
		m.set_shader_parameter("polish", _fought)
		m.set_shader_parameter("drained", float(what.get("drained", 0.0)))


var _dark_to: Array = []
func windows_out(which: Array) -> void:
	_dark_to = which.duplicate()


## The little stair room beside the hall while he fights: the ring of candles that hangs in it, and what rises from its pad, are not to be seen; they come back when he is gone.
var _hung: Array = []
func _rooms_dark(on: bool) -> void:
	if _hung.is_empty():
		var hall: Array = head["more"]["hall"]
		var mid := Iso.to_screen((float(hall[0]) + float(hall[2])) / 2.0, (float(hall[1]) + float(hall[3])) / 2.0)
		for s in _own:
			if s is Sprite2D and s.region_enabled and s.region_rect.size == Vector2(46, 82):
				var at: Vector2 = s.position + s.offset + Vector2(23, 60)
				if absf(at.x - mid.x) < 1500.0 and absf(at.y - mid.y) < 800.0:
					_hung.append(s)
	for s in _hung:
		if is_instance_valid(s):
			s.visible = not on
	if _dais != null and is_instance_valid(_dais):
		_dais.visible = not on


func _darken(dt: float) -> void:
	_rest_out(dt)
	var was := _dark.duplicate()
	for i in 7:
		_dark[i] = move_toward(_dark[i], 1.0 if _dark_to.has(i) else 0.0, dt / (0.6 if _fought <= 0.0 else 0.33))
	if _fought != _fought_to:
		_fought = move_toward(_fought, _fought_to, dt / 0.8)
		for m in _fires:
			m.set_shader_parameter("fought", _fought)
	if was != _dark:
		for m in _fires:
			m.set_shader_parameter("dark_w", _dark)
			m.set_shader_parameter("any_dark", _dark != PackedFloat32Array([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]))
		for m in _stands:
			m.set_shader_parameter("dark_w", _dark)


# --- the fires, and the clock ---

## The clock strikes: act3/masque.gd shows its picture `clock4`; so do the Prince's entrance and his Midnight.
func show_variant(name: String, k: float) -> void:
	if name == "clock4" and k > 0.0:
		_show("clock4", 1)
		if _t - _struck > 3.0:
			_struck = _t
			_deep_as = SHALLOW if _others() else 1.0


func has_variant(name: String) -> bool:
	return name in ["clock4", "onway"]


func clear_variant(name: String) -> void:
	if name == "clock4":
		_show("clock4", 0)


## Whether a blow may still fall while the clock holds the room: anything but the dancers is up and near him, or a dancer has begun a throw or a spin (it
## ends what it has begun before it stands: act3/dancer.gd forced).
func _others() -> bool:
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and (m.kind != "dancer" or (m.h2 != null and m.h2.act != null)) and m.state not in ["sleep", "gone"] and m.world.distance_squared_to(hero.world) < 170.0:
				return true
	return false


func _burn() -> void:
	var t := _t - _struck
	# (down in a breath, dead still, then up past themselves)
	var s := smoothstep(0.0, DOWN, t) if t < LEAP else (1.0 - smoothstep(LEAP, LEAP + 0.22, t)) - 0.3 * sin(PI * clampf((t - LEAP - 0.18) / 0.5, 0.0, 1.0))
	_level = s * _deep_as if t < BACK + 1.0 else 0.0
	for i in 8:
		if _t >= float(_state[i][1]):
			var r := _rand(int(_t * 60.0), i * 7 + 3)
			_state[i][0] = [0.0, -0.32, 0.22, -0.7][int(r * 3.99)]
			_state[i][1] = _t + [0.10, 0.16, 0.09, 0.30][int(fposmod(r * 17.0, 1.0) * 3.99)]
	for m in _fires:
		m.set_shader_parameter("now", floorf(_t * 10.0) / 10.0 if _level < 0.7 else floorf((_struck + DOWN) * 10.0) / 10.0)
		m.set_shader_parameter("sunk", clampf(_level, 0.0, 1.0))
	var tick := int(_t * (30.0 if t < BACK + 0.3 else 12.0))
	if tick == _painted:
		return
	_painted = tick
	for i in 9:
		# (it runs out of the dark first and out of the panes last, and comes back the other way about)
		var out := smoothstep(0.08 + 0.045 * i, 0.30 + 0.045 * i, t)
		var back := smoothstep(LEAP + 0.07 * (8 - i), LEAP + 0.07 * (8 - i) + 0.22, t)
		_grey[i] = clampf(out - back, 0.0, 1.0) * _deep_as
	_colour()


## The rows of colours as the fires stand now.
func _colour() -> void:
	var rows: Dictionary = head["more"]["rows"]
	var warm := int(rows["floor"])
	var flame := int(rows["flame"])
	var out := int(rows["stone"])
	for n in range(1, _as_baked.size() - 8):
		var t := (n - 1) % 9
		var at := n - t
		# (the walls' heads and the night outside go grey with it, not all the way; no fire lights them)
		if n >= out and n < out + 18:
			var o := _as_baked[n]
			var l := o.get_luminance() * 0.9
			o = o.lerp(Color(l * 0.96, l * 0.97, l * 1.14), _grey[t] * 0.78)
			# (while the Prince fights the night outside is one with the dark of the hall: he is the light in it)
			if _out > 0.0:
				# (the windows' own light falls on the near walls' heads no more: they are cut low, and it would lie there like glass)
				if t > 3:
					o = _as_baked[at + 3]
				o = o.lerp(Color(o.r * 0.42, o.g * 0.34, o.b * 0.46), _out * (1.0 + 0.4 * _night))
			_now_img.set_pixel(n, 0, o)
			_now_img.set_pixel(n, 1, o)
			continue
		var room := ((n - 1) / 9) % 7 if n < warm else 7
		var v := float(t)
		if t > 3:
			v += float(_state[room][0]) * (0.8 if n < warm else 0.3) * (1.0 - clampf(_level, 0.0, 1.0))
			v = v - (v - 3.0) * 0.72 * _level
		if at == flame:
			v = lerpf(v, 1.0, 0.75 * maxf(0.0, _level))
		v = clampf(v, 0.0, 8.0)
		var a := int(v)
		var c := _as_baked[at + a].lerp(_as_baked[at + mini(8, a + 1)], v - a)
		if _grey[t] > 0.0:
			var g := c.get_luminance() * 0.96 + 0.03
			# (the panes of his hall and the clock's face stay red in the grey: it is the clock that has stopped the rest)
			if _fought > 0.0 and (room == 6 and t > 5 or at == flame and t > 3):
				c = c.lerp(Color(minf(1.0, 0.42 + g * 0.45), 0.06 + g * 0.24, 0.07 + g * 0.18), _grey[t])
			else:
				c = c.lerp(Color(g * 0.98, g * 0.98, g * 1.08), _grey[t])
		# (the other rooms of the palace, seen over its walls, lie in the dark while he fights)
		if _out > 0.0 and room != 6 and at != flame:
			# (their lamps out: nothing in them is brighter than their own shade)
			var shade := _as_baked[at + mini(t, 2)]
			c = c.lerp(Color(shade.r * 0.36, shade.g * 0.33, shade.b * 0.42) if t > 2 else Color(c.r * 0.34, c.g * 0.32, c.b * 0.42), _out)
			c = c.lerp(Color(c.r * 0.45, c.g * 0.45, c.b * 0.45), _night * _out)
		if _night > 0.0 and (room == 6 or at == flame):
			# (the clock's face a little more than the rest: one sees that it stands still)
			var left := 0.34 if at != flame else 0.6
			c = c.lerp(Color(c.r * left, c.g * left, c.b * left * 1.15), _night)
		_now_img.set_pixel(n, 0, c)
		_now_img.set_pixel(n, 1, c)
	(_tones as ImageTexture).update(_now_img)


## (each figure's picture in the polished floor, and each shadow, is one more to draw: the floor gives back him and those near him; and who stands where no
## light lies before him throws no shadow, so none is asked for)
func _light_one(m, dt: float, seen: Dictionary) -> void:
	super(m, dt, seen)
	if m == hero:
		return
	var two = _shades.get(m.get_instance_id())
	if two == null:
		return
	if m.world.distance_squared_to(hero.world) > (42.0 if _fought <= 0.0 else 120.0):
		two[0].visible = false
	if _fought > 0.0 and m.boss:
		two[0].self_modulate.b = 0.0
	if two[1].visible:
		if _lamp.has(part_at(hero.world)) and not _lamp.has(part_at(m.world)):
			two[1].visible = false
			return
		var lit := false
		for z in [0.0, 0.25, 0.5, 0.8, 1.1, 1.45]:
			if at_floor(m.world + FALL * float(z)).r > 0.0:
				lit = true
				break
		two[1].visible = lit


# --- the couples ---

func _dance(dt: float) -> void:
	var mid := _mid()
	var pace := 1.0 - clampf(_level / maxf(0.01, _deep_as), 0.0, 1.0)
	for c in _couples:
		c["t"] = float(c["t"]) + dt * pace
		var s: Sprite2D = c["s"]
		s.visible = absf(s.position.x - mid.x) < 760.0 and absf(s.position.y - mid.y) < 460.0
		if not s.visible:
			continue
		var t: float = c["t"]
		var who: int = c["who"]
		# (each has its own time, and its own way over the wall)
		var f := posmod(int(t * [7.0, 4.5, 5.5][who]), 24)
		var sway: float = [0.42 * sin(t * 0.42), -0.12, 0.16 * sin(t * 0.3 + 1.0)][who]
		if c.get("far", false):
			sway = 1.9 * sin(t * 0.21) + 0.3 * sin(t * 0.5)
		s.material.set_shader_parameter("pic", Vector3(f, who, roundf(sway * 32.0) / 32.0))


# --- the one pane of a room ---

## (how far a room's light carries, tiles, and how strong its fire is: the black room is the largest and its pane the reddest)
const CARRIES := {6: 6.6}
const STRONG := {6: 1.06}
var _glass: Array = []      # [the room, its sprite, face, line, middle, the room's four sides]
var _sides := {}            # each such room's four sides
var _lamp := {}             # each such room: where its fire is now (x, y, height), how strong
func _lay_panes(more: Dictionary) -> void:
	var lroom := PackedVector4Array()
	var lpane := PackedVector4Array()
	lroom.resize(7)
	lpane.resize(7)
	for q in more.get("panes", []):
		var k := int(q[0])
		var m := ShaderMaterial.new()
		var code := Shader.new()
		code.code = GLASS
		m.shader = code
		var P: Array = more["pane"]
		m.set_shader_parameter("tones", _tones)
		m.set_shader_parameter("wall", Vector4(q[1], q[2], q[3], 0))
		m.set_shader_parameter("shape", Vector4(P[0], P[1], P[2], P[3]))
		m.set_shader_parameter("deep", float(P[4]))
		m.set_shader_parameter("row", int(more["rows"]["room"]) + k * 9)
		if k == 6:
			m.set_shader_parameter("stain", BLOOD)
		var s := Sprite2D.new()
		var i := Image.create(1, 1, false, Image.FORMAT_RGBA8)
		i.fill(Color.WHITE)
		s.texture = ImageTexture.create_from_image(i)
		s.centered = false
		s.scale = Vector2(float(P[0]) * 64.0 + 12.0, 190.0)
		var foot: Vector2 = Iso.to_screen(q[3], q[2]) if int(q[1]) == 0 else Iso.to_screen(q[2], q[3])
		s.position = foot - Vector2(s.scale.x * 0.5, 160.0)
		s.material = m
		_flat.add_child(s)
		_flat.move_child(s, 0)
		_glass.append([k, s, int(q[1]), float(q[2]), float(q[3])])
		lroom[k] = Vector4(q[4], q[5], q[6], q[7])
		_sides[k] = lroom[k]
		lpane[k] = Vector4(q[1], q[2], q[3], CARRIES.get(k, 5.2))
	for m in _fires + _stands:
		m.set_shader_parameter("lroom", lroom)
		m.set_shader_parameter("lpane", lpane)


## Where each fire is now: it wanders to and fro in its corridor, some seconds there and back, leaps, and its strength breathes. When the clock strikes it sinks with the others.
func _fires_move() -> void:
	if _glass.is_empty():
		return
	var lamp := PackedVector4Array()
	lamp.resize(7)
	for q in _glass:
		var k: int = q[0]
		var t := _t + k * 3.7
		var aside := 0.46 * sin(t * 0.62) + 0.17 * sin(t * 1.43 + 1.0)
		var high := 1.0 + 0.13 * sin(t * 2.3) + 0.07 * sin(t * 5.7)
		var strong := 0.93 + 0.09 * sin(t * 0.95) + 0.04 * sin(t * 3.1) + 0.03 * float(_state[k][0])
		var at := Vector2(q[4] + aside, q[3] - 0.85) if q[2] == 0 else Vector2(q[3] - 0.85, q[4] + aside)
		lamp[k] = Vector4(at.x, at.y, 1.62 + 0.18 * (high - 1.0), strong * float(STRONG.get(k, 1.0)))
		_lamp[k] = lamp[k]
		q[1].material.set_shader_parameter("burns", Vector4(aside, high, _t, clampf(_level, 0.0, 1.0)))
	# (what stands in the room he is in)
	var here_ := part_at(hero.world)
	var std := PackedVector4Array()
	if _lamp.has(here_):
		for s in head["more"]["stood"]:
			if int(s[0]) == here_ and std.size() < 8:
				std.append(Vector4(s[1], s[2], s[3], s[4]))
	var n := std.size()
	std.resize(8)
	for m in _fires + _stands:
		m.set_shader_parameter("lamp", lamp)
		m.set_shader_parameter("std", std)
		m.set_shader_parameter("stdn", n)
		m.set_shader_parameter("stdk", here_)
		m.set_shader_parameter("fnow", _t)
		m.set_shader_parameter("fsunk", clampf(_level, 0.0, 1.0))
	var own: bool = _lamp.has(here_)
	for m in _casts:
		m.set_shader_parameter("every", 1.0 if own else 0.0)
		m.set_shader_parameter("keep", _sides[here_] if own else Vector4(-1, 0, 0, 0))
		# (the shade is the room's own dark)
		if own:
			var c: Color = _as_baked[1 + here_ * 9]
			m.set_shader_parameter("shade", Vector3(c.r, c.g, c.b) * 0.92)
		else:
			m.set_shader_parameter("shade", night_cast)
	for name in _movers:
		var m: Dictionary = _movers[name]
		if m["shadow"] != null and is_instance_valid(m["shadow"]) and _lamp.has(part_at(m["at"])) and not m["steps"].is_empty() and not m["steps"][0].is_empty():
			var foot := Iso.to_screen(m["at"].x, m["at"].y)
			m["shadow"].transform = _laid(foot, false, m["at"]) * Transform2D(0.0, m["steps"][0][0].position - foot)


## Whether a room's light is its one pane's (0 blue to 6 black).
func one_pane(k: int) -> bool:
	return _lamp.has(k)


func at_floor(w: Vector2) -> Color:
	var c := super(w)
	var l = _lamp.get(part_at(w))
	if l != null:
		c.r = clampf(1.25 / (1.0 + pow(w.distance_to(Vector2(l.x, l.y)) / (CARRIES.get(part_at(w), 5.2) * 1.5), 1.75)) * l.w, 0.0, 1.0)
	return c


## (a figure's shadow lies straight away from the fire, longer the further off it stands)
func _fall_at(w: Vector2) -> Vector2:
	var l = _lamp.get(part_at(w))
	if l == null:
		return super(w)
	var d := w - Vector2(l.x, l.y)
	return d.normalized() * clampf(d.length() / l.z * 0.62, 0.9, 3.4)


func _breadth_at(w: Vector2, f: Vector2) -> Vector2:
	if not _lamp.has(part_at(w)):
		return super(w, f)
	var n := Vector2(-f.y, f.x).normalized() * 0.62
	var b := Vector2(n.x - n.y, (n.x + n.y) * 0.5)
	return b if b.x > 0.0 else -b


# --- the ways ---

func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name in ["warp", "onwarp"]:
		_warps[name] = _t - from


func _draw_way(n: Node2D, warp: String) -> void:
	if n.position.distance_squared_to(_mid()) > 900000.0:
		return
	var w = main.map.waypoint if warp == "warp" else main.map.ways.get("onward")
	var on: bool = w is Dictionary and bool(w.get("awake", false))
	var up := Vector2(0, -0.2 * ZPX)
	var a := (0.7 + 0.3 * sin(_t * 2.2)) if on else 0.45
	var dark := PackedVector2Array()
	for i in 24:
		dark.append(up + Vector2(cos(TAU * i / 24.0) * 32.0, sin(TAU * i / 24.0) * 16.0))
	n.draw_colored_polygon(dark, Color(0.05, 0.08, 0.20, 0.85))
	for i in 72:
		var u := TAU * i / 72.0
		n.draw_rect(Rect2((up + Vector2(cos(u) * 28.0, sin(u) * 14.0)).snapped(Vector2(2, 2)) - Vector2(1, 1), Vector2(4, 2)), Color(0.08, 0.72, 0.86, a) if i % 9 < 7 else Color(0.5, 0.95, 1.0, a))
	var since: float = _t - float(_warps.get(warp, -9.0))
	if not on and since > 0.7:
		return
	for i in 40 if since < 0.7 else 9:
		var r := _rand(i, 77)
		var u := fposmod(_t * (0.25 + 0.2 * r) * (5.0 if since < 0.7 else 1.0) + r * 5.0, 1.0)
		n.draw_rect(Rect2((up + Vector2(cos(r * 40.0) * 26.0, sin(r * 40.0) * 13.0 - u * (150.0 if since < 0.7 else 58.0))).round(), Vector2(2, 2 if r < 0.5 else 4)), Color(0.05, 0.62, 0.78, (1.0 - u) * 0.95))
