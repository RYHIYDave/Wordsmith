// WHAT IS IN HIS EYE COMES OUT (floor 10, his end; eye_feast_draw.gd `_bursts`): ONE thick lobe, as wide as the eye, slides out of the wound like honey off a spoon: it sags, its
// skin tears open in two places, it lands; what runs out from there over his floor is the flood (eye_feast_room.gdshader). Its surface is the flood's own: level lines, bent
// round it, two or three broad lights; thin and yellow at its edge, where light comes through, dark in its middle. No line runs along it: that is hair.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/act1/eye_amber.gdshaderinc"
uniform float t;
uniform float wide;     // the wound, half its width, dots
uniform float fall;     // how far down to where it lands
uniform float head;     // how far its end has come, a share of the way
uniform float thin = 0.0;   // how much of it has run out, 0 to 1: it is drawn out to a cord
uniform float tail = 0.0;   // where it ends above, a share of the way
uniform float open = 0.0;   // how far its skin has torn
uniform float lies = 0.0;   // how far what has landed lies round its foot, dots
uniform float rim = 1.0;    // 0: the flood has closed round it, no edge of it is left
uniform float gone = 0.0;
uniform float hard = 0.0;   // how hard it strikes there
uniform vec2 mid;           // his stomach's middle from this place, dots
varying vec2 at;
void vertex() { at = VERTEX; }
float half_(float y, float len, float land) {
	float s = clamp(y / max(1.0, len), 0.0, 1.0);
	// (a neck under the wound, its weight below)
	float w = wide * mix(1.0, 0.90 - 0.72 * thin, smoothstep(0.0, 0.42, s)) + wide * (0.26 * (1.0 - thin)) * smoothstep(0.40, 0.86, s);
	w += 5.0 * (slow(vec2(3.0, y * 0.016 - t * 1.3)) - 0.5) * smoothstep(8.0, 40.0, y);
	// (in the air its end is round; landed, its foot spreads into what lies there)
	float r = min(len * 0.62, wide * 0.92), a = clamp((y - (len - r)) / r, 0.0, 1.0);
	return mix(w * sqrt(max(0.0, 1.0 - a * a)), w + wide * 0.50 * pow(smoothstep(0.80, 1.0, s), 2.0), land);
}
void fragment() {
	vec2 q = floor(at) + 0.5;
	float land = smoothstep(0.94, 1.06, head), len = fall * min(1.0, head);
	// WHAT HAS LANDED, over the slab and off it on every side: the flood's own
	vec4 c0 = vec4(0.0);
	if (lies > 2.0) {
		vec2 d = vec2(q.x, (q.y - fall + 8.0) * 2.1), g = d / max(1.0, length(d));
		float in0 = lies * (0.86 + 0.20 * slow(g * 1.9 + 30.0) + 0.14 * slow(g * 5.0 + 11.0)) - length(d);
		if (in0 > 0.0) {
			float o;
			vec2 p = vec2((q.x - mid.x) * 0.5, q.y - mid.y);
			c0 = vec4(amber(p, in0 * 0.5, t, vec3(-mid.x * 0.5, fall - 8.0 - mid.y, hard), o), 1.0);
			c0.rgb = mix(AMBER[clamp(int((0.36 + 0.16 * o + 0.40 * smoothstep(3.0, 8.0, in0) * smoothstep(0.42, 0.60, slow(q * 0.03 + 60.0))) * 9.0), 0, 8)], c0.rgb, max(1.0 - rim, step(11.0, in0 + 4.0 * o)));
			c0.a = 1.0 - gone;
			if (in0 < 2.0) c0.a *= 0.6;
			c0.a *= max(rim, smoothstep(0.0, 26.0, in0 + 8.0 * o));
		}
	}
	COLOR = c0;
	// (the foot is round toward us)
	float n0 = clamp(q.x / (wide * 1.9), -1.0, 1.0), y = q.y + land * 20.0 * n0 * n0;
	float top = tail * fall - 9.0 * smoothstep(0.0, 40.0, len);
	bool off = y > len || y < top || len < 24.0;
	float sway = 5.0 * sin(t * 4.2 - y * 0.02) * smoothstep(0.0, 1.0, y / fall) * (1.0 - land);
	float w = half_(y, len, land), n = (q.x - sway) / max(1.0, w), in_ = w - abs(q.x - sway);
	if (tail > 0.0) in_ = min(in_, (y - top) * 0.6 + 2.0);
	// (it comes up out of him as one drop, round above too, and is no wider than it is long)
	float crown = clamp(1.0 - (y - top) / (0.62 * min(wide, 6.0 + 0.8 * len)), 0.0, 1.0);
	w = min(w, 6.0 + 0.55 * len) * sqrt(max(0.0, 1.0 - crown * crown));
	n = (q.x - sway) / max(1.0, w); in_ = min(in_, w - abs(q.x - sway));
	if (off || in_ <= 0.0) {
		if (c0.a <= 0.0) discard;
	} else {
	float low = (1.0 - land) * (len - y);
	if (land < 0.5) in_ = min(in_, low * 0.8 + 1.0);
	// (level lines, hanging round it)
	float line = texture(strokes, (floor(vec2(q.x * 0.9 + 300.0, y - t * 60.0 - 13.0 * (1.0 - n * n))) + 0.5) / vec2(1024.0, 512.0)).r * 2.0 - 1.0;
	float round_ = sqrt(max(0.0, 1.0 - n * n));
	// (its heavy folds: broad, slow, they slide down it)
	float f = slow(vec2(n * 1.3 + 5.0, y * 0.023 - t * 2.1 + 0.4 * n * n)), f2 = slow(vec2(n * 1.3 + 5.0, y * 0.023 - t * 2.1 + 0.4 * n * n + 0.24));
	float lean_ = (f - f2) * 2.2 - 0.42 * (n + 0.30);
	float light = smoothstep(0.10, 0.62, lean_) * smoothstep(3.0, 12.0, in_);
	float k = 0.41 + 0.09 * line + 0.34 * lean_ + light * (0.24 + 0.16 * line) + 0.12 * (1.0 - round_) - 0.10 * smoothstep(0.6, 0.0, abs(n)) - 0.14 * land * smoothstep(0.86, 1.0, y / fall);
	// (it comes out from under his lid, in its shade)
	k -= 0.30 * (1.0 - smoothstep(2.0, 30.0, y - top)) * smoothstep(30.0, 80.0, len);
	// (thin at its edge: light comes through)
	k = mix(k, 0.74 + 0.10 * line, 1.0 - smoothstep(2.0, 10.0, in_));
	vec3 c = AMBER[clamp(int(k * 9.0), 0, 8)];
	// ITS SKIN TEARS in two places: its edge draws up in a dark bow, and what is within slides out under it, bright and wet
	for (int i = 0; i < 2; i++) {
		vec2 o = i == 0 ? vec2(-0.24 * wide, 0.34 * fall) : vec2(0.30 * wide, 0.60 * fall);
		float grow = clamp(open * 1.5 - 0.4 * float(i), 0.0, 1.0) * (1.0 - 0.8 * thin), R = wide * (0.66 - 0.14 * float(i)) * grow;
		if (R < 3.0) continue;
		vec2 g = q - vec2(sway, 18.0 * open) - o;
		g.x += 5.0 * (slow(vec2(q.y * 0.05, 4.0 + float(i))) - 0.5);
		float x = g.x / R, up = -R * 0.34 * (1.0 - x * x) + (0.25 - 0.5 * float(i)) * g.x + 11.0 * (slow(vec2(q.x * 0.09, 7.0 * float(i))) - 0.5), y_ = g.y - up;
		if (abs(x) >= 1.0 || y_ < -3.0) continue;
		if (y_ < 0.0) { if (abs(x) < 0.9) c = AMBER[1]; continue; }
		float down = y_ / (R * 1.9), side = (1.0 - x * x) * (1.0 - x * x);
		if (down < 1.0) { k += 0.62 * (1.0 - down) * side * (1.0 + 0.5 * line); c = AMBER[clamp(int(k * 9.0), 0, 8)]; }
	}
	COLOR = mix(c0, vec4(c, 1.0), in_ < 2.0 ? 0.62 : in_ < 5.0 ? 0.84 : 1.0);
	if (c0.a <= 0.0) COLOR = vec4(c, in_ < 2.0 ? 0.62 : in_ < 5.0 ? 0.84 : 1.0);
	}
}
