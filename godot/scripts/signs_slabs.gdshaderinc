// THE FLOOR ITSELF, SLAB BY SLAB, for boss_signs.gd: the paving as the halls lay it, half a tile by one, every other row half a slab over.
// (where there is floor, a tile a dot, from `first` on: boss_signs.gd floor_map; nothing of a sign lies anywhere else)
uniform sampler2D open_floor : filter_nearest, repeat_disable, hint_default_white;
uniform vec2 first = vec2(-1e6);
bool on_floor(vec2 w) { return first.x < -1e5 || texelFetch(open_floor, ivec2(clamp(floor(w - first), vec2(0.0), vec2(63.0))), 0).r > 0.5; }
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + 1.7) * 43758.5453); }
vec2 to_w(vec2 p) { return vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5; }
// (a slab: its middle, and a number of its own)
vec3 slab(vec2 w) {
	float row = floor(w.y * 2.0), off = 0.5 * mod(row, 2.0), cu = floor(w.x + off);
	return vec3(cu + 0.5 - off, (row + 0.5) * 0.5, h1(vec2(cu, row)));
}
// (how far a place is from its slab's nearest edge, tiles)
float from_joint(vec2 w) {
	float row = floor(w.y * 2.0), off = 0.5 * mod(row, 2.0);
	vec2 f = vec2(fract(w.x + off), fract(w.y * 2.0) * 0.5);
	return min(min(f.x, 1.0 - f.x), min(f.y, 0.5 - f.y));
}
// (one of sixteen steps by where the dot is: a soft edge in whole dots)
float grain(vec2 p) {
	ivec2 q = ivec2(mod(floor(p / 2.0), 4.0));
	int b[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
	return (float(b[q.y * 4 + q.x]) + 0.5) / 16.0;
}
vec3 hot(float k) {
	vec3 c[5] = vec3[5](vec3(0.478, 0.063, 0.345), vec3(0.753, 0.125, 0.416), vec3(1.0, 0.31, 0.541), vec3(1.0, 0.69, 0.439), vec3(1.0, 0.941, 0.627));
	return c[int(clamp(k, 0.0, 0.999) * 5.0)];
}
