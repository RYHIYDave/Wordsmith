// THE DROWNED EYE FROM WITHIN (act1/eye_belly_draw.gd): his belly as src/art/eye_inside.ts paints it, brought alive. The painted picture is the flesh, the ribs and
// the wreck; here is what moves: THE BILE at whatever height it stands (of each dot the picture knows how high it lies), what shines THROUGH HIS SKIN (the fen's
// gold, the obelisks, his own tentacles, one of them striking), and THE LIGHT OF HIS EYE on his own floor, with the shadows his wreck throws in it.
shader_type canvas_item;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform sampler2D data : filter_nearest, repeat_disable;
uniform sampler2D land : filter_linear, repeat_disable;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform float row;
uniform float t;
uniform float bile = -8.0;
uniform float day = 1.0;
uniform float swell = 0.0;
uniform vec4 lamp;      // where its light falls (x, z), how wide, how strong
uniform vec3 lamp_eye;  // where it comes from
uniform float hot = 0.0; // found: the light goes from gold to rose
uniform vec4 slap;      // which side, how near (0 to 1), its blow's flash, -
uniform vec4 hides[3];  // x, z, how wide, how high
varying vec2 at;
const vec2 SIZE = vec2(860.0, 500.0);
const vec2 MID = vec2(430.0, 262.0);
const vec3 R = vec3(372.0, 262.0, 262.0);
const float CY = 16.0;
const float C30 = 0.8660254;
const vec3 SICK[7] = vec3[](vec3(0.055, 0.086, 0.047), vec3(0.114, 0.204, 0.071), vec3(0.212, 0.361, 0.086), vec3(0.384, 0.565, 0.110), vec3(0.612, 0.769, 0.173), vec3(0.839, 0.918, 0.345), vec3(0.984, 1.0, 0.784));
const vec3 GLOW[7] = vec3[](vec3(0.071, 0.051, 0.078), vec3(0.173, 0.102, 0.094), vec3(0.353, 0.188, 0.094), vec3(0.588, 0.353, 0.110), vec3(0.820, 0.561, 0.173), vec3(0.957, 0.761, 0.306), vec3(1.0, 0.929, 0.627));
const vec3 OUT[7] = vec3[](vec3(0.035, 0.047, 0.086), vec3(0.063, 0.110, 0.157), vec3(0.082, 0.188, 0.227), vec3(0.118, 0.290, 0.290), vec3(0.208, 0.408, 0.353), vec3(0.435, 0.580, 0.408), vec3(0.725, 0.769, 0.525));
const vec3 FLESH[7] = vec3[](vec3(0.043, 0.024, 0.063), vec3(0.110, 0.047, 0.102), vec3(0.208, 0.086, 0.149), vec3(0.353, 0.149, 0.188), vec3(0.522, 0.247, 0.235), vec3(0.710, 0.408, 0.306), vec3(0.902, 0.651, 0.502));

float gn(vec2 p) { return texture(grain, (floor(p) + smoothstep(0.0, 1.0, fract(p)) + 0.5) / 64.0).r; }
int tone(float w) { return w > 0.92 ? 6 : w > 0.72 ? 5 : w > 0.52 ? 4 : w > 0.34 ? 3 : w > 0.18 ? 2 : w > 0.04 ? 1 : 0; }
float high(vec2 p) { return texture(land, ((p + vec2(380.0, 268.0)) / 4.0 + 0.5) / vec2(190.0, 134.0)).r * 63.75 - 20.0; }

// how much of his eye's light comes to a place
float lit(vec3 p) {
	float d = length((p.xz - lamp.xy) * vec2(1.0, 1.0)) / max(1.0, lamp.z);
	float k = 1.0 - smoothstep(0.82, 1.0, d);
	if (k <= 0.0 || lamp.w <= 0.0) return 0.0;
	vec2 way = lamp_eye.xz - p.xz;
	for (int i = 0; i < 3; i++) {
		if (p.y > hides[i].w * 0.6) continue;
		vec2 on = way * min(1.0, hides[i].w / max(1.0, lamp_eye.y));
		float h = clamp(dot(hides[i].xy - p.xz, on) / max(1.0, dot(on, on)), 0.0, 1.0);
		if (h > 0.02 && length(p.xz + on * h - hides[i].xy) < hides[i].z) return k * 0.12;
	}
	return k;
}

void fragment() {
	ivec2 q = ivec2(floor(UV * SIZE));
	vec3 c = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), int(row)), 0).rgb;
	vec2 D = floor(texelFetch(data, q, 0).rg * 255.0 + 0.5);
	float x = float(q.x) + 0.5 - MID.x;
	float S = -(float(q.y) + 0.5 - MID.y);
	float dith = (mod(float(q.x + q.y), 2.0) - 0.5) * 0.03;
	if (D.y > 250.0) {
		c *= mix(0.72, 1.0, day);
	} else {
		float y = D.x < 191.5 ? D.x / 3.0 - 20.0 : 44.0 + (D.x - 192.0) * 3.4;
		float z = (y * C30 - S) * 2.0;
		// (the swell: it heaves before it rises)
		float B = bile + 0.7 * sin(x * 0.06 + t * 2.0) * cos(z * 0.07 - t) + swell * 3.0 * sin(x * 0.03 - t * 5.0);
		// where the look goes into him, at his cut front: is that under the bile?
		float oy = S * C30 + 200.0, oz = -S * 0.5 + 400.0 * C30;
		vec3 a0 = vec3(x / R.x, (oy - CY) / R.y, oz / R.z);
		vec2 d1 = vec2(-0.5 / R.y, -C30 / R.z);
		float A = dot(d1, d1), Bq = dot(a0.yz, d1), Cq = dot(a0, a0) - 1.0;
		float s0 = (-Bq - sqrt(max(0.0, Bq * Bq - A * Cq))) / A + 14.0;
		float yf = oy - 0.5 * s0;
		if (yf < B && y < B) {
			float dn = B - yf + (gn(vec2(x, S) * 0.08) - 0.5) * 7.0;
			c = SICK[B - yf < 1.5 ? 5 : dn < 7.0 ? 3 : 2] * mix(0.6, 1.0, day);
		} else if (y < B) {
			// THE BILE: its own light, scum, bubbles; a bright rim where it eats
			float zb = z + (B - y) * C30 / 0.5;
			vec2 p = vec2(x, zb);
			float dep = B - high(p);
			float n1 = gn(vec2(x * 0.045 + t * 0.4, zb * 0.09 + t * 0.21)), n2 = abs(gn(vec2(x * 0.07 + 9.0, zb * 0.13 + t * 0.3)) - 0.5);
			float w = 0.3 + n1 * 0.34 + (n2 < 0.03 ? 0.2 : 0.0);
			if (dep < 1.8) w = 0.8; else if (dep < 5.5) w -= 0.2; else w -= 0.06;
			float L = lit(vec3(x, B, zb));
			w = w * mix(0.62, 1.0, day) + L * 0.24 + swell * 0.14;
			c = SICK[tone(w + dith)];
			vec2 cell = floor(p / vec2(15.0, 22.0));
			vec4 r1 = vec4(gn(cell * 3.17 + 0.5), gn(cell * 2.31 + 20.5), gn(cell * 4.73 + 40.5), 0.0);
			float grow = fract(t * 0.5 + r1.x * 9.0);
			vec2 bp = (cell + 0.2 + 0.6 * r1.xy) * vec2(15.0, 22.0);
			float br = (2.0 + 4.0 * r1.z) * grow * (1.0 + swell);
			float bd = length((p - bp) * vec2(1.0, 0.6));
			if (r1.y > 0.62 - 0.22 * swell && bd < br) c = bd > br - 1.1 ? SICK[5] : (x < bp.x && zb < bp.y ? SICK[6] : SICK[3]);
			c = mix(c, c * vec3(1.35, 1.12, 0.62), L * 0.6);
		} else if (D.y > 0.5) {
			// HIS SKIN, and what is behind it
			float w0 = mod(D.y - 1.0, 60.0) / 59.0 - 0.5;
			int vein = int((D.y - 1.0) / 60.0);
			float an = atan(z / R.z, x / R.x), u = an * 190.0, v = y;
			float b = 0.92 * exp(-pow((v - 34.0) / 110.0, 2.0)) + 0.62 * exp(-pow((v - 150.0) / 120.0, 2.0));
			b += 0.3 * (gn(vec2(u * 0.016 + t * 0.12, v * 0.02)) - 0.5) + 0.2 * max(0.0, 1.0 - abs(gn(vec2(u * 0.03 + 5.0, v * 0.05 - t * 0.35)) - 0.5) * 7.0) * exp(-v / 130.0);
			float shut = 0.0, seam = 0.0, rim = 0.0;
			// (the obelisks: tall, straight, a burning seam up each, notches across it; they burn slow and fast, as they do out there)
			for (int i = 0; i < 2; i++) {
				float o = i == 0 ? -396.0 : -202.0, hh = i == 0 ? 214.0 : 230.0;
				float e = abs(u - o) - mix(24.0, 13.0, v / hh);
				// (a point on top)
				e = max(e, (v - hh + 22.0) * 0.8 + abs(u - o) - 12.0);
				float k = smoothstep(4.0, -4.0, e);
				shut = max(shut, k);
				rim = max(rim, smoothstep(9.0, 2.0, abs(e - 5.0)) * 0.5);
				float gl = smoothstep(5.0, 1.5, abs(u - o)) * step(20.0, v) * step(v, hh - 30.0) * step(0.22, fract(v / 23.0));
				seam = max(seam, gl * (0.75 + 0.25 * sin(t * 2.6 + float(i))));
			}
			// (his own tentacles, thick as houses, never still; their suckers when they lie against him)
			float sk = 0.0;
			for (int i = 0; i < 3; i++) {
				float fi = float(i);
				float side = i == 0 ? -478.0 : i == 1 ? -322.0 : -116.0;
				float sway = 26.0 * sin(v * 0.026 + fi * 2.0 + t * 0.9) + 15.0 * sin(v * 0.05 - t * 1.4 + fi);
				float m = side + sway + v * (i == 0 ? 0.12 : i == 1 ? 0.3 : -0.12);
				float w = mix(i == 1 ? 38.0 : 33.0, 9.0, clamp(v / 236.0, 0.0, 1.0));
				float e = abs(u - m) - w;
				shut = max(shut, smoothstep(5.0, -5.0, e) * 0.96);
				vec2 sc = vec2(abs(u - m) - w * 0.42, mod(v + t * 5.0, 17.0) - 8.5);
				if (e < -4.0) sk = max(sk, smoothstep(6.5, 4.5, length(sc)) - smoothstep(3.6, 2.4, length(sc)));
			}
			// (one comes at him: huge, all at once; the skin is driven in)
			if (slap.y > 0.0) {
				float m = (slap.x < 0.0 ? -412.0 : -186.0) + 12.0 * sin(v * 0.03);
				float grown = slap.y * slap.y;
				float w = mix(24.0, 92.0, grown) * mix(1.0, 0.7, v / 240.0);
				float e = abs(u - m + (1.0 - grown) * 90.0 * slap.x) - w;
				float k = smoothstep(mix(16.0, 2.0, grown), -4.0, e);
				shut = max(shut, k);
				vec2 sc = vec2(abs(u - m) - w * 0.45, mod(v, 30.0) - 15.0);
				if (k > 0.5) sk = max(sk, (smoothstep(12.0, 9.0, length(sc)) - smoothstep(7.0, 5.0, length(sc))) * grown);
				rim = max(rim, smoothstep(14.0, 0.0, abs(e - 4.0)) * slap.z * 1.6);
			}
			b *= mix(0.55, 1.0, day);
			b *= 1.0 - 0.8 * shut;
			float w = b * 0.92 + w0 - 0.02 + dith + rim * 0.5;
			c = mix((y > 120.0 && b < 0.5) ? OUT[tone(w)] : GLOW[tone(w)], FLESH[max(1, tone(w * 0.8))], 0.3);
			if (shut > 0.2) c = mix(c, OUT[b > 0.3 ? 1 : 0], floor(shut * 5.0 + 0.5) / 5.0 * 0.88);
			c = mix(c, OUT[4], sk * 0.6 * shut);
			// (a lit rim round each of them: the gold behind it comes about its edge)
			c = mix(c, GLOW[5] * mix(0.8, 1.0, day), smoothstep(0.02, 0.3, shut) * smoothstep(0.75, 0.4, shut) * 0.55);
			c = mix(c, vec3(1.0, 0.36, 0.52), floor(seam * 4.0 + 0.5) / 4.0 * 0.85 * mix(0.7, 1.0, day));
			if (vein == 1) c = mix(c, FLESH[2], 0.72); else if (vein == 2) c = mix(c, FLESH[4], 0.4); else if (vein == 3) c = mix(c, FLESH[3], 0.55);
			c += vec3(0.5, 0.34, 0.16) * slap.z * 0.5 * (1.0 - shut);
		} else {
			float L = lit(vec3(x, y, z));
			// (his day comes through his skin; without it he is dark red within)
			c *= mix(vec3(0.62, 0.56, 0.7), vec3(1.3), day);
			float g = exp(-max(0.0, y - B) / 24.0) * smoothstep(-6.0, 26.0, B);
			c = mix(c, c * vec3(0.55, 1.35, 0.35) + SICK[2] * 0.3, floor(min(1.0, g) * 4.0 + 0.5) / 4.0 * 0.62);
			vec3 warm = mix(vec3(1.95, 1.6, 0.95), vec3(2.1, 1.05, 0.95), hot);
			c *= mix(vec3(1.0), warm, L * lamp.w);
			c += mix(vec3(0.09, 0.055, 0.0), vec3(0.13, 0.02, 0.03), hot) * L * lamp.w;
		}
	}
	COLOR = vec4(c, 1.0);
}
