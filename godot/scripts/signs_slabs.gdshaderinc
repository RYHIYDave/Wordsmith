// THE FLOOR ITSELF, SLAB BY SLAB, for boss_signs.gd: the paving as the halls lay it, half a tile by one, every other row half a slab over.
// (where there is floor, a tile a dot, from `first` on: boss_signs.gd floor_map; nothing of a sign lies anywhere else)
uniform sampler2D open_floor : filter_nearest, repeat_disable, hint_default_white;
uniform vec2 first = vec2(-1e6);
// (dots a tile: 1, or finer where the place knows its floor finer)
uniform float fine = 1.0;
bool on_floor(vec2 w) { return first.x < -1e5 || texelFetch(open_floor, ivec2(clamp(floor((w - first) * fine), vec2(0.0), vec2(textureSize(open_floor, 0) - 1))), 0).r > 0.5; }
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + 1.7) * 43758.5453); }
vec2 to_w(vec2 p) { return vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5; }
// HOW THE FLOOR IS LAID (boss_signs.gd laying_of): 0 the prison's slabs; 1 any floor that is not known: lumps, as sand, shingle or turf would give; 2 the ledge's flags,
// half a tile square, every other row a quarter over; 3 wet sand: its crust breaks in lumps, and what is dragged over it cuts a furrow.
uniform int laying = 0;
const float LUMP = 0.55;
vec2 lump_at(vec2 c) { return (c + 0.5 + 0.7 * vec2(h1(c + 3.0) - 0.5, h1(c + 17.0) - 0.5)) * LUMP; }
// (the nearest lump's middle, and how far it is to its edge)
vec3 lump(vec2 w) {
	vec2 c = floor(w / LUMP), best = vec2(0.0);
	float d1 = 9.0, d2 = 9.0;
	for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) {
		vec2 m = lump_at(c + vec2(float(i), float(j)));
		float d = distance(m, w);
		if (d < d1) { d2 = d1; d1 = d; best = m; } else if (d < d2) { d2 = d; }
	}
	return vec3(best, (d2 - d1) * 0.5);
}
// (a slab: its middle, and a number of its own)
vec3 slab(vec2 w) {
	if (laying == 1 || laying == 3) { vec2 m = lump(w).xy; return vec3(m, h1(floor(m * 16.0))); }
	float row = floor(w.y * 2.0);
	if (laying == 2) { float o = 0.25 * mod(row, 2.0), i = floor((w.x + o) * 2.0); return vec3(i * 0.5 + 0.25 - o, (row + 0.5) * 0.5, h1(vec2(i, row))); }
	float off = 0.5 * mod(row, 2.0), cu = floor(w.x + off);
	return vec3(cu + 0.5 - off, (row + 0.5) * 0.5, h1(vec2(cu, row)));
}
// (how far a place is from its slab's nearest edge, tiles)
float from_joint(vec2 w) {
	if (laying == 1 || laying == 3) return lump(w).z;
	float row = floor(w.y * 2.0), y = fract(w.y * 2.0) * 0.5;
	float wide = laying == 2 ? 0.5 : 1.0, x = mod(w.x + (laying == 2 ? 0.25 : 0.5) * mod(row, 2.0), wide);
	return min(min(x, wide - x), min(y, 0.5 - y));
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
