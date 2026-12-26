// THE DROWNED EYE'S FIGHT ON ITS CANVAS (act1/colossus_draw.gd). Three things are told by a picture's tint, all else is drawn as it is:
//  red 2: a picture of one byte a dot (eye_anew.gd): green its row in `ink`, alpha its own.
//  red 3: A TUBE of living flesh (act1/eye_giant.gd): his tentacles, his tongue, his bile, painted dot by dot from where their joints are now. Green: its row in
//         `tubes`, blue: the first of the joints this piece is painted from. The texture's place is the dot's place, from his middle at the water.
//  red 4: that tube's shadow on the ground.
//  red 5: a sheet of his bile, running: UV its place (64 dots to one), green how fast it runs down, blue the time.
// The light is the painter's own (src/art/eye_giant.ts): a cold dusk from the upper left, gold from under the water, seven tones a material.
shader_type canvas_item;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform sampler2D tubes : filter_nearest, repeat_disable;
uniform sampler2D ramps : filter_nearest, repeat_disable;
uniform sampler2D grain : filter_linear, repeat_enable;
#include "res://scripts/act1/eye_rose.gdshaderinc"
varying flat vec4 tint;
const float C30 = 0.8660254;
const int STEP = 3;

void vertex() {
	tint = COLOR;
}

float gn(vec2 p) {
	return texture(grain, p / 64.0).r;
}
vec3 ramp(int m, float v) {
	int t = v > 0.88 ? 6 : v > 0.66 ? 5 : v > 0.46 ? 4 : v > 0.28 ? 3 : v > 0.12 ? 2 : v > -0.04 ? 1 : 0;
	return texelFetch(ramps, ivec2(t, m), 0).rgb;
}

void fragment() {
	if (tint.r > 4.5) {
		vec2 p = floor(UV * 64.0 + 0.5);
		vec2 run = vec2(0.0, tint.b * tint.g * 64.0);
		float str = gn(vec2(p.x * 0.13, (p.y - run.y) * 0.022));
		float clot = gn(vec2(p.x * 0.05 + 21.0, (p.y - run.y * 0.8) * 0.045 + 9.0));
		float fine = gn(vec2(p.x * 0.31 + 5.0, (p.y - run.y * 1.2) * 0.06));
		float v = 0.1 + str * 0.5 + (fine - 0.5) * 0.34 + (clot > 0.62 ? -0.26 : 0.0) + (mod(p.x + p.y, 2.0) - 0.5) * 0.03;
		COLOR = vec4(ramp(4, v), tint.a);
	} else if (tint.r > 3.5) {
		vec2 p = floor(UV * 4.0) + 0.5;
		int row = int(tint.g * 64.0 + 0.5);
		int i0 = int(tint.b * 64.0 + 0.5);
		float near = 1e9;
		int who = -1;
		for (int k = max(0, i0 - 1); k <= min(22, i0 + STEP); k++) {
			vec4 a = texelFetch(tubes, ivec2(k, row), 0);
			vec4 b = texelFetch(tubes, ivec2(k + 1, row), 0);
			// (straight down: across as it is, up the picture by how far off it lies)
			vec2 pa = vec2(a.x, (a.y * 0.5 + a.z * C30) * 0.5);
			vec2 pb = vec2(b.x, (b.y * 0.5 + b.z * C30) * 0.5);
			vec2 ab = (pb - pa) * vec2(1.0, 2.0);
			vec2 ap = (p - pa) * vec2(1.0, 2.0);
			float h = clamp(dot(ap, ab) / max(1e-4, dot(ab, ab)), 0.0, 1.0);
			float high = mix(-a.y * C30 + a.z * 0.5, -b.y * C30 + b.z * 0.5, h);
			float d = length(ap - ab * h) - mix(a.w, b.w, h) * (1.0 + 0.0016 * high);
			if (high < -4.0) d += 40.0;
			if (d < near) { near = d; who = k; }
		}
		if (who < i0 || who >= i0 + STEP || near > 0.0) discard;
		COLOR = vec4(0.012, 0.02, 0.035, tint.a * (near > -2.5 ? 0.6 : 1.0));
	} else if (tint.r > 2.5) {
		vec2 p = floor(UV * 4.0) + 0.5;
		int row = int(tint.g * 64.0 + 0.5);
		int i0 = int(tint.b * 64.0 + 0.5);
		float top = -1e9;
		float hh = 0.0;
		int who = -1;
		vec3 n = vec3(0.0);
		float rr = 1.0;
		float edge = 0.0;
		for (int k = max(0, i0 - 1); k <= min(22, i0 + STEP); k++) {
			vec4 a = texelFetch(tubes, ivec2(k, row), 0);
			vec4 b = texelFetch(tubes, ivec2(k + 1, row), 0);
			vec2 ab = b.xy - a.xy;
			float h = clamp(dot(p - a.xy, ab) / max(1e-4, dot(ab, ab)), 0.0, 1.0);
			vec2 o = p - a.xy - ab * h;
			float r = mix(a.w, b.w, h);
			float d2 = dot(o, o);
			if (d2 >= r * r) continue;
			// (how deep in the whole of it: no line where one piece of it goes over into the next)
			edge = max(edge, r - sqrt(d2));
			float up = sqrt(r * r - d2);
			float z = mix(a.z, b.z, h) + up;
			if (z > top) { top = z; hh = h; who = k; n = vec3(o.x, -o.y, up) / r; rr = r; }
		}
		if (who < i0 || who >= i0 + STEP) discard;
		vec4 pa = texelFetch(tubes, ivec2(24 + who, row), 0);
		vec4 pb = texelFetch(tubes, ivec2(25 + who, row), 0);
		vec4 A = texelFetch(tubes, ivec2(who, row), 0);
		vec4 B4 = texelFetch(tubes, ivec2(who + 1, row), 0);
		vec4 Q1 = texelFetch(tubes, ivec2(48, row), 0);
		vec4 Q2 = texelFetch(tubes, ivec2(49, row), 0);
		int mat = int(Q1.x + 0.5);
		float s = mix(pa.x, pb.x, hh);
		vec3 U = normalize(mix(pa.yzw, pb.yzw, hh) + vec3(0.0, 0.0, 1e-4));
		vec3 T = normalize(vec3(B4.x - A.x, A.y - B4.y, B4.z - A.z) + vec3(1e-4, 0.0, 0.0));
		float cs = dot(n, U);
		float sn = dot(n, cross(T, U));
		float ph = atan(sn, cs);
		// (its place in the world: how high over the water, how far toward the camera)
		float Y = -p.y * C30 + top * 0.5;
		float Z = p.y * 0.5 + top * C30;
		vec3 N = vec3(n.x, n.y * C30 + n.z * 0.5, -n.y * 0.5 + n.z * C30);
		float dith = (mod(floor(UV.x * 4.0) + floor(UV.y * 4.0), 2.0) - 0.5) * 0.024;
		// ITS SKIN: muscle along it, folds gathered on the inside of its bends, blotches
		float c0 = gn(vec2(ph * 1.7 + 20.0, s * 0.022 + Q1.z));
		float bl = gn(vec2(p.x * 0.05 + Q1.z * 3.0, s * 0.05));
		float pit = gn(vec2(ph * 3.4 + 9.0, s * 0.13 + Q1.z));
		vec3 L = vec3(-0.5, 0.74, 0.45);
		float lit = dot(N, L);
		float dusk = lit > 0.0 ? lit * 0.92 : lit * 0.45;
		float v = 0.06 + dusk * 0.62 + dith + (c0 - 0.5) * 0.46 + (bl - 0.5) * 0.3 - (pit > 0.72 ? 0.14 : 0.0);
		vec3 G = normalize(vec3(-p.x * 0.6, -(Y + 75.0), 95.0 - Z * 0.4));
		float under = dot(N, G);
		float climbs = exp(-max(0.0, Y) / 105.0) * mix(1.0, 0.28, smoothstep(98.0, 116.0, Z));
		float net = max(0.0, 1.0 - abs(gn(vec2(p.x * 0.04 + cos(Q2.x) * 0.4, Y * 0.045 + sin(Q2.x) * 0.4)) - 0.5) * 7.0);
		float gold = max(0.0, under * 1.1 + 0.12) * climbs * (0.55 + 0.75 * net);
		int R = bl > 0.68 ? 1 : 0;
		float wet = 1.0;
		vec3 c;
		if (mat == 0) {
			float e = cs + (gn(vec2(s * 0.06, ph + 40.0)) - 0.5) * 0.4;
			if (e > mix(0.72, 0.4, clamp(s / max(1.0, Q1.y) * 2.2, 0.0, 1.0))) {
				// (the underside: two rows of suckers, each a lit rim round a black cup)
				R = 2;
				v -= 0.02;
				float pitch = clamp(rr * 0.62, 5.5, 11.0);
				float grown = smoothstep(18.0, 60.0, s);
				float u = fract(s / pitch + (ph > 0.0 ? 0.5 : 0.0));
				float dr = length(vec2((u - 0.5) * pitch, (abs(ph) - 0.42) * rr)) / (pitch * 0.42);
				if (dr < 0.5) { v -= 0.6 * grown; gold *= 1.0 - 0.7 * grown; } else if (dr < 1.0) v += 0.2 * grown;
			}
			c = ramp(R, v);
		} else if (mat == 1) {
			// (his tongue: raw, ringed with muscle, hide along its back)
			float fold = abs(fract(s / 8.5 + gn(vec2(p.x * 0.12, s * 0.1)) * 0.9) - 0.5);
			R = gn(vec2(s * 0.05, ph * 0.9 + 7.0)) > 0.62 && cs < 0.3 ? 0 : 3;
			v += 0.05 - (fold < 0.13 ? 0.26 : 0.0) + Q1.w * 0.5 * exp(-s / 26.0);
			c = ramp(R, v);
		} else {
			// (his bile, a rope of it: glass, clots, strings, running down it)
			float m = gn(vec2(ph * 2.2 + 11.0, s * 0.05 - Q2.x * 5.0));
			v = 0.62 - abs(n.x + 0.25) * 0.55 + (m - 0.5) * 0.9 + dith;
			c = ramp(4, v);
			gold = 0.0;
			wet = 0.6;
		}
		float gb = gold > 0.86 ? 5.0 : gold > 0.64 ? 4.0 : gold > 0.44 ? 3.0 : gold > 0.26 ? 2.0 : gold > 0.13 ? 1.0 : 0.0;
		if (gb > 0.0) c = min(vec3(1.0), c + texelFetch(ramps, ivec2(int(gb), 5), 0).rgb * vec3(0.62, 0.5, 0.35));
		// (wet: small hard lights, broken)
		vec3 ref = 2.0 * lit * N - L;
		float s1 = ref.y * 0.5 + ref.z * C30;
		float br = gn(vec2(s * 0.17 + 3.0, ph * 2.4 + 30.0));
		if (lit > 0.1 && s1 > 1.0 - 0.05 * wet && br > 0.5) c = vec3(0.81, 0.88, 0.85);
		else if (lit > 0.1 && s1 > 1.0 - 0.15 * wet && br > 0.36) c = mix(c, vec3(0.5, 0.61, 0.56), 0.42);
		if (edge < 1.3 && n.z < 0.42) c *= 0.42;
		// (struck: it goes pale for a moment)
		c = mix(c, vec3(1.0, 0.93, 0.8), Q2.y);
		c = mix(c, vec3(0.045, 0.035, 0.05), Q2.z);
		float a = 1.0;
		if (Z < 100.0) {
			if (Y < 3.0) c = mix(c, mix(texelFetch(ramps, ivec2(2, 5), 0).rgb, vec3(0.08, 0.14, 0.13), 0.5), smoothstep(3.0, -20.0, Y) * 0.9);
			a = smoothstep(-22.0, -3.0, Y);
		}
		if (a < 0.04) discard;
		COLOR = vec4(c, a * tint.a);
	} else if (tint.r > 1.5) {
		int k = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
		vec4 c = texelFetch(ink, ivec2(k, int(tint.g * 256.0)), 0);
		// (blue, over 0: HIS EYE TURNS PINK as he loads his laser: its gold and its white, never his lids)
		if (tint.b > 0.01) c.rgb = rosy(c.rgb, tint.b * smoothstep(0.05, 0.13, c.g - c.b));
		COLOR = vec4(c.rgb, c.a * tint.a);
	}
}
