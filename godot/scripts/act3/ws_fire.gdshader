shader_type canvas_item;
render_mode unshaded;
// A STANDING SHEET OF HIS FIRE (ws_anew_sail.gd), in the game's own dots: tongues that run up it, part and are torn off, white at its foot, red at their ends, soot last.
// Each corner carries: colour r its age (0 new, 1 gone), g its seed, b how high it stands there (of 256 dots); its place: how far along (dots), how far up (0 the floor, 1 its height).
uniform vec4 row[8] : source_color;
varying vec2 at;
varying vec4 info;
float h(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 p) { vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(p), h(p + vec2(1.0, 0.0)), f.x), mix(h(p + vec2(0.0, 1.0)), h(p + vec2(1.0, 1.0)), f.x), f.y); }
void vertex() { at = VERTEX; info = COLOR; }
void fragment() {
	vec2 off = floor(at) + 0.5 - at;
	float qx = off.x / dFdx(at.x), qy = off.y / dFdy(at.y);
	vec2 uv = UV + dFdx(UV) * qx + dFdy(UV) * qy;
	vec4 c = info + dFdx(info) * qx + dFdy(info) * qy;
	float age = c.r, v = uv.y, y = v * c.b * 256.0, s = c.g * 911.0, T = TIME;
	if (age >= 1.0 || age < 0.0 || v < 0.0) discard;
	// (the whole of it sways as it climbs)
	float x = uv.x + 9.0 * sin(y / 27.0 - T * 5.2 + uv.x / 46.0 + s) * min(1.0, v * 1.4) + 4.0 * sin(y / 11.0 - T * 9.0 + s * 2.0) * v;
	float big = n(vec2(x / 21.0 + s, (y - T * 150.0) / 58.0)), mid = n(vec2(x / 9.5 + s * 3.0, (y - T * 215.0) / 27.0)), low = n(vec2(x / 4.6, (y - T * 260.0) / 11.0));
	float tall = 0.6 + 0.62 * n(vec2(x / 22.0 + s * 5.0, T * 1.9 + s));
	float f = 1.0 - v / tall + (0.62 * big + 0.28 * mid + 0.1 * low - 0.5) * (0.5 + 1.25 * v);
	// (as it ages it is eaten from below and in holes, and goes out toward its hem)
	f -= smoothstep(0.35, 1.0, age) * (0.35 + 0.9 * mid + 0.35 * (1.0 - v));
	// (its foot is ragged, and no board's edge)
	if (f < 0.1 || y < 9.0 * n(vec2(uv.x / 7.0 + s, T * 3.0))) discard;
	float t = f * (1.1 - 0.62 * age) - 0.16 * low;
	int k = t > 0.92 ? 0 : t > 0.74 ? 1 : t > 0.55 ? 2 : t > 0.39 ? 3 : t > 0.25 ? 4 : t > 0.15 ? 5 : 6;
	if (k == 6 && age < 0.45) k = 5;
	COLOR = vec4(row[k].rgb, 1.0);
}
