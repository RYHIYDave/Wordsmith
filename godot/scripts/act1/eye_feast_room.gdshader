// HIS STOMACH, ALIVE (floor 10, HE EATS THE FLOOR: eye_feast_draw.gd; painted by src/art/eye_feast_more.ts `stomach`, one number a dot). Of each dot the picture
// knows how high it lies and what it is. What moves here: THE LIGHT THAT COMES AND GOES WITH HIS HEART, through his hide; the gold of his eye on the floor, the pink of
// his laser; the thin bile in his folds; his flesh where the eye comes down in it; what his eye spills as it bursts.
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform sampler2D data : filter_nearest, repeat_disable;
uniform sampler2D land : filter_linear, repeat_disable;
#include "res://scripts/act1/eye_amber.gdshaderinc"
uniform float row;
uniform float t;
uniform float bile = -8.0;
uniform float day = 1.0;
uniform float swell = 0.0;
uniform vec4 lamp;
uniform vec3 lamp_eye;
uniform float hot = 0.0;
uniform vec4 slap;
uniform vec4 hides[3];
uniform float beat = 0.0;
uniform vec4 sear = vec4(0.0); // where his laser burns in him: across, toward us, how far its light goes, how strong
uniform sampler2D burnt : filter_linear, repeat_disable; // what the laser went over, on the same grid as `land`: when (seconds), how deep (0 to 1)
uniform float burn_t = -1.0;  // the clock of that; under 0: nothing is burnt
uniform float fall = 0.0;   // how hard the gush still strikes it
uniform float lip = 0.0;    // how high the front of it stands as it runs out: a roll with a thick round lip, the flood behind it
uniform vec4 spilt;    // what was in his eye: where it falls (across, toward us), how far it has run, how high it stands
// (where his eye came down: across, toward us, how long ago, whether it is in it still; how soft it is there, how hard he pulls at it)
uniform vec4 dent = vec4(0.0, 0.0, 9.0, 0.0);
uniform vec2 dent_by = vec2(1.0, 0.0);
uniform float front = 0.0; // 1: only the flesh that has closed on the eye from our side: drawn once more, over it
varying vec2 at;
const vec2 SIZE = vec2(1880.0, 1160.0);
const vec2 MID = vec2(940.0, 600.0);
const float C30 = 0.8660254;
const vec3 HOT[8] = vec3[](vec3(0.231, 0.043, 0.239), vec3(0.400, 0.059, 0.353), vec3(0.624, 0.086, 0.463), vec3(0.871, 0.153, 0.588), vec3(1.000, 0.329, 0.698), vec3(1.000, 0.604, 0.827), vec3(1.000, 0.835, 0.933), vec3(1.000, 0.980, 0.992));
const vec3 BILE[7] = vec3[](vec3(0.047, 0.040, 0.078), vec3(0.094, 0.082, 0.118), vec3(0.150, 0.140, 0.157), vec3(0.231, 0.243, 0.208), vec3(0.337, 0.376, 0.275), vec3(0.478, 0.505, 0.353), vec3(0.72, 0.72, 0.52));



/** The roll's height, so far in from its edge. */
float rolls(float e) {
	float w = 1.5 * lip, a = (e - w) / w;
	return e <= 0.0 ? 0.0 : e < w ? lip * sqrt(max(0.0, 1.0 - a * a)) : lip * (1.0 - smoothstep(w, 3.0 * w, e));
}
float high(vec2 p) { return texture(land, ((p + vec2(380.0, 268.0)) / 4.0 + 0.5) / vec2(190.0, 134.0)).r * 63.75 - 20.0; }
float lit(vec3 p) {
	float d = length(vec3(p.x - lamp.x, max(0.0, abs(p.y - 14.0) - 30.0) * 1.1, p.z - lamp.y)) / max(1.0, lamp.z);
	d += (gn(p.xz * 0.11) - 0.5) * 0.16;
	float k = d < 0.62 ? 1.0 : d < 0.82 ? 0.66 : d < 1.0 ? 0.33 : 0.0;
	if (k <= 0.0 || lamp.w <= 0.0) return 0.0;
	vec2 way = lamp_eye.xz - p.xz;
	for (int i = 0; i < 3; i++) {
		if (p.y > hides[i].w * 0.6) continue;
		vec2 on = way * min(1.0, hides[i].w / max(1.0, lamp_eye.y));
		float h = clamp(dot(hides[i].xy - p.xz, on) / max(1.0, dot(on, on)), 0.0, 1.0);
		if (h > 0.02 && length(p.xz + on * h - hides[i].xy) < hides[i].z) return k * 0.1;
	}
	return k;
}

/** HIS FLESH WHERE THE EYE CAME DOWN IN IT: how high it is lifted so far from there: heaved up round it, shaking as it comes to rest; and the fold that runs out from it, once. */
float heaved(float d) {
	float age = dent.z, shakes = 1.0 + 0.38 * exp(-age * 5.0) * cos(age * 34.0) + 0.35 * dent_by.y;
	float r = 47.0 - 6.0 * dent_by.y, rim = 6.0 * dent_by.x * dent.w * smoothstep(0.0, 0.05, age) * shakes * exp(-pow((d - r) / 17.0, 2.0)), run = 34.0 + 430.0 * age, w = 21.0 + 30.0 * age;
	float fold_ = 11.0 * exp(-age * 3.0) * smoothstep(0.0, 0.04, age) * exp(-pow((d - run) / w, 2.0)) + 6.0 * exp(-age * 3.6) * exp(-pow((d - 0.55 * run) / 20.0, 2.0)) * smoothstep(0.06, 0.14, age);
	return age > 1.4 ? rim : rim + fold_;
}

void fragment() {
	vec2 q = floor(UV * SIZE);
	// (his flesh lifted round his eye: each dot shows the place of him that has come up to it; at his walls it has run out)
	vec2 from_eye = vec2(0.0, 1.0);
	float lifted = 0.0, far_eye = 999.0, still_ = 0.0;
	if (dent.z < 1.4 || dent.w > 0.0) {
		vec2 c_ = (q + 0.5 - MID) / vec2(744.0, 440.0);
		still_ = 1.0 - smoothstep(0.72, 0.98, length(c_));
		float gy = high(dent.xy);
		for (int i = 0; i < 3; i++) {
			from_eye = vec2((q.x + 0.5 - MID.x) * 0.5, 2.0 * (gy * C30 + (q.y + floor(lifted * 1.732 + 0.5) + 0.5 - MID.y) * 0.5)) - dent.xy;
			far_eye = length(from_eye) + 7.0 * (gn(from_eye * 0.06 + 4.0) - 0.5);
			lifted = heaved(far_eye) * still_;
		}
		// (its grain is drawn askew where it stands steep, so that it is no row of lines; the stone that lies in him is stone: it is only jolted where he strikes it)
		vec2 to = clamp(q + floor(vec2((gn(q * vec2(0.11, 0.23)) - 0.5) * 1.5 * lifted, lifted * 1.732 + (gn(q * 0.21 + 9.0) - 0.5) * 0.5 * lifted) + 0.5), vec2(0.0), SIZE - 1.0);
		if (texelFetch(data, ivec2(q), 0).g * 255.0 < 0.5 || texelFetch(data, ivec2(to), 0).g * 255.0 < 0.5) {
			still_ = 0.0;
			if (dent_by.x < 0.01 && far_eye < 78.0) q.y -= floor(6.0 * exp(-dent.z * 6.0) * abs(cos(dent.z * 26.0)) * dent.w + 0.5);
		} else q = to;
	}
	if (front > 0.5) {
		// (its edge is ragged, tongues of it reach up on the eye)
		float a = atan(from_eye.y, from_eye.x), in_ = 27.0 + 9.0 * (gn(vec2(a * 3.1 + dent.x, 2.0)) - 0.5) + 6.0 * (gn(vec2(a * 9.0, dent.y)) - 0.5) - 5.0 * smoothstep(0.0, 0.05, dent.z);
		if (from_eye.y < 3.0 || length(from_eye) < in_ || length(from_eye) > 92.0) discard;
	}
	int n = int(texelFetch(TEXTURE, ivec2(q), 0).r * 255.0 + 0.5);
	if (n == 0) discard;
	vec3 c = texelFetch(ink, ivec2(n, int(row)), 0).rgb;
	vec2 D = floor(texelFetch(data, ivec2(q), 0).rg * 255.0 + 0.5);
	float x = (q.x + 0.5 - MID.x) * 0.5, S = -(q.y + 0.5 - MID.y) * 0.5;
	float y = D.x < 191.5 ? D.x / 3.0 - 20.0 : 44.0 + (D.x - 192.0) * 3.4;
	float z = (y * C30 - S) * 2.0;
	// HIS HEART: between two beats he is dark; with each a red light comes through his hide, his ribs black before it
	float up = clamp(y / 230.0, 0.0, 1.0), glow = floor(beat * 5.0 + 0.5) / 5.0;
	if (D.y > 250.0) c *= 0.55 + 0.2 * glow;
	else {
		if (D.y > 2.5) c *= vec3(0.78, 0.72, 0.80) + vec3(0.42, 0.20, 0.18) * glow;
		else if (D.y > 1.5) {
			c *= vec3(0.86, 0.72, 0.92) + vec3(0.62, 0.17, 0.20) * glow;
// (his veins: they fork and wander, what runs in them runs down)
			vec2 v_ = vec2(x, S * 1.15) * 0.032 + 1.3 * vec2(gn(vec2(x, S) * 0.021 + 7.0), gn(vec2(S, x) * 0.024 + 19.0));
			float vein = abs(0.66 * gn(v_ * vec2(1.0, 0.72) + 3.0) + 0.34 * gn(v_ * 2.3 + vec2(0.0, t * 0.10)) - 0.5) + 0.10 * gn(q * 0.09);
			c += vec3(0.30, 0.055, 0.085) * glow * (vein < 0.045 ? 1.0 : 0.32);
		} else c *= vec3(0.76, 0.64, 0.80) + vec3(0.46, 0.28, 0.24) * glow;
		c *= mix(0.8, 1.0, day);
		float B = bile + 0.6 * sin(x * 0.06 + t * 1.6) * cos(z * 0.07 - t) + swell * 2.4 * sin(x * 0.03 - t * 5.0);
		float L = lit(vec3(x, max(y, B), z));
		if (y < B && D.y < 1.5) {
			// THE BILE: thin, it runs in his folds; a pale edge where it eats, streaks along it
			float dep = B - y, run = gn(vec2(x * 0.05 + t * 0.5, z * 0.16)) + 0.35 * gn(vec2(x * 0.16 - t * 0.9, z * 0.3 + 7.0));
			int tone = dep < 0.9 ? 5 : dep < 2.0 ? 4 : run > 0.98 ? 4 : run > 0.74 ? 3 : dep > 9.0 ? 1 : 2;
			vec3 w = BILE[min(6, tone + (swell > 0.4 ? 1 : 0))] * (0.72 + 0.34 * glow);
			c = mix(c, w, dep < 2.0 ? 0.8 : 0.86);
		}
		// (the gold of his eye on his own floor; found, it goes to rose)
		// (red in gold light is no orange: what it throws back is the gold, by how light the place is)
		float pale = dot(c, vec3(0.42, 0.42, 0.16));
		vec3 gilt = c * vec3(0.95, 0.90, 0.55) + pale * mix(vec3(1.55, 1.12, 0.46), vec3(1.75, 0.46, 1.05), hot) + vec3(0.030, 0.020, 0.0);
		c = mix(c, gilt, L * lamp.w);
		if (still_ > 0.0) {
			// (a fold of flesh, no light: its flank to the evening is lit, the other in its own shade; pressed dark where it closes on the eye)
			float slope = (heaved(far_eye + 3.0) - heaved(far_eye - 3.0)) / 6.0 * still_, lean_ = -slope * dot(normalize(from_eye), normalize(vec2(-0.80, -0.60)));
			float k = 1.0 + floor(clamp(lean_ * 1.7, -0.56, 0.70) * 8.0 + 0.5) / 8.0;
			k *= 1.0 - 0.55 * dent.w * dent_by.x * (1.0 - smoothstep(26.0, 40.0, far_eye));
			c = c * k + vec3(0.055, 0.018, 0.012) * floor(clamp(lifted / 10.0, 0.0, 1.5) * 3.0 + 0.5) / 3.0;
		}
		// WHAT IT WENT OVER: his own flesh, burnt. It blisters along the rim, inside that it is black, its folds still there; what is fresh glows, light on its ridges and white in its cracks, and
		// goes out from the rim inward, the cracks last. After a while it has healed.
		if (burn_t >= 0.0 && D.y < 1.5) {
			vec2 was = texture(burnt, ((vec2(x, z) + vec2(380.0, 268.0)) / 4.0 + 0.5) / vec2(190.0, 134.0)).rg;
			if (was.g > 0.02) {
				float g0 = gn(q * 0.085), g1 = gn(q * 0.27 + 31.0), age = burn_t - was.r + 0.7 * (g0 - 0.5);
				float deep = was.g + 0.44 * (g0 - 0.5) + 0.20 * (g1 - 0.5) - 1.2 * smoothstep(9.0, 14.0, age);
				float ridge = dot(c, vec3(0.42, 0.42, 0.16));
				vec2 w_ = q * 0.062 + 1.6 * vec2(gn(q * 0.05 + 3.0), gn(q.yx * 0.055 + 17.0));
				float crack = min(abs(gn(w_ * vec2(1.0, 1.7)) - 0.5), abs(gn(w_ * vec2(1.9, 1.2) + 23.0) - 0.5) + 0.02);
				if (deep > 0.20) {
					float stone_ = D.y < 0.5 ? 1.0 : 0.0;
					vec3 coal = deep < 0.30 ? c * mix(vec3(1.12, 0.86, 0.80), vec3(0.8), stone_) : deep < 0.42 ? c * vec3(0.50, 0.34, 0.44) : c * mix(vec3(0.25, 0.17, 0.27), vec3(0.36, 0.33, 0.42), stone_);
					float tone = 7.6 - age * 2.7 + (ridge - 0.16) * 6.0 + (deep - 0.55) * 3.0;
					if (crack < 0.035 && deep > 0.34) tone = max(tone + 1.0, 6.6 - age * 1.05);
					c = deep > 0.32 && tone > 0.0 ? mix(coal, HOT[clamp(int(tone), 0, 7)], tone < 1.0 ? 0.6 : 0.94) : coal;
				}
			}
		}
		// (HIS LASER: the pink of it on all that lies round where it burns, in hard steps)
		if (sear.w > 0.0) {
			float far_ = length(vec3(x - sear.x, max(0.0, y - 20.0) * 0.8, z - sear.y)) / max(1.0, sear.z) + 0.22 * (gn(q * 0.045) - 0.5);
			float w_ = (far_ < 0.30 ? 1.0 : far_ < 0.52 ? 0.72 : far_ < 0.76 ? 0.46 : far_ < 1.0 ? 0.24 : 0.0) * sear.w;
			c = mix(c, c * vec3(1.05, 0.62, 1.05) + dot(c, vec3(0.42, 0.42, 0.16)) * vec3(1.9, 0.42, 1.25) + vec3(0.06, 0.0, 0.045), clamp(w_, 0.0, 1.0));
		}
		if (spilt.z > 0.0) {
			// THE AMBER: level, at the height it stands; what of him rises before it hides it, what lies under it is under it
			vec2 p = vec2(x, 2.0 * (spilt.w * C30 - S));
			float e = flood(p, spilt, t);
			// (it is his light that has run out: what stands round it and over it has the gold of it, less and less)
			float by_ = exp(-max(0.0, -e) / 62.0) * exp(-max(0.0, y - spilt.w - 4.0) / 58.0) * min(1.0, spilt.z / 90.0) + 0.10 * (gn(q * 0.05) - 0.5);
			by_ = floor(clamp(by_, 0.0, 1.0) * 5.0 + 0.4) / 5.0;
			c = mix(c, c * vec3(1.0, 0.92, 0.62) + dot(c, vec3(0.42, 0.42, 0.16)) * vec3(1.55, 1.05, 0.36), 0.85 * by_);
			float up_ = 0.0;
			if (lip > 0.4 && e > -2.4 * lip && e < 4.0 * lip) {
				// (what of the roll is seen here: the highest of it that stands before this place; roughly first, then closer)
				float step_ = lip / 7.0;
				for (int i = 7; i > 0; i--) {
					float j = step_ * float(i);
					float e_ = flood(vec2(x, 2.0 * ((spilt.w + j) * C30 - S)), spilt, t);
					if (rolls(e_) < j) continue;
					for (int r = 0; r < 3; r++) {
						step_ *= 0.5;
						float j2 = j + step_, e2 = flood(vec2(x, 2.0 * ((spilt.w + j2) * C30 - S)), spilt, t);
						if (rolls(e2) >= j2) { j = j2; e_ = e2; }
					}
					p = vec2(x, 2.0 * ((spilt.w + j) * C30 - S)); e = e_; up_ = j;
					break;
				}
			}
			if (e > 0.0 && !(p.y > 150.0 && y > spilt.w + up_ + 3.0)) {
				float o;
				vec3 a = amber(p, e, t, vec3(spilt.xy, fall), o);
				// (his far wall, upside down in it, torn by its lines, less and less toward us)
				float X = x / (338.0 + 1.1 * spilt.w), back = -(236.0 + 1.1 * spilt.w) * sqrt(max(0.0, 1.0 - X * X));
				float under = (p.y - back) * 1.0;
				if (under > 0.0 && under < 190.0 && p.y < 40.0) {
					vec2 from = vec2(q.x + floor(3.0 * o + 2.0 * sin(under * 0.21 + t * 1.7) + 0.5), q.y - floor(2.0 * under * 0.92 + 2.0 * o));
					int m = from.y < 0.0 ? 0 : int(texelFetch(TEXTURE, ivec2(clamp(from, vec2(0.0), SIZE - 1.0)), 0).r * 255.0 + 0.5);
					if (m > 0) a = mix(a, texelFetch(ink, ivec2(m, int(row)), 0).rgb * vec3(0.60, 0.40, 0.34) + a * 0.18, (o > 0.62 ? 0.12 : 0.58) * (1.0 - under / 190.0));
				}
				// (its rim is thin: one sees through it)
				if (lip > 0.4 && e < 4.2 * lip) {
					// (its lip: dark under it, thin and yellow where it touches his floor, a broad light along its back)
					float w = 1.5 * lip, s = e / w, line = o - 1.5 * swells(p, vec3(spilt.xy, fall), t).y;
					float along = slow(p * 0.045 + 40.0);
					float k = s < 2.6 ? 0.24 + 0.24 * smoothstep(0.10, 0.6, s) + (0.34 + 0.14 * line) * exp(-pow((s - 0.66 - 0.5 * along) / 0.36, 2.0)) * smoothstep(0.40, 0.62, along) + 0.20 * line - 0.20 * smoothstep(1.0, 1.6, s) : 0.0;
					if (s < 0.10) k = 0.70 + 0.1 * line;
					a = mix(AMBER[clamp(int(k * 9.0), 0, 8)], a, step(1.55, s + 0.45 * line + 1.1 * (along - 0.5)));
				}
				c = e < 1.0 ? mix(c, AMBER[7], 0.55) : e < 4.0 ? mix(c, a, 0.62) : a;
			}
			else if (e > -7.0 && y > spilt.w) c *= vec3(0.70, 0.52, 0.50);
		}
	}
	COLOR = vec4(c, 1.0);
}
