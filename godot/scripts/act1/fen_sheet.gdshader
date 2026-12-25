// THE THIN WATER ON THE STONE behind a wave's front (act1/fen_wave.gd): it lies on the stone alone, as far as `front` and no further; then it
// runs off in streams, and what was wet stays dark a while.
shader_type canvas_item;
render_mode unshaded;
uniform vec2 mid;
uniform float front = -300.0;   // as fen_wave.gdshader's
uniform float seed = 0.0;
uniform float thick = 1.0;      // 1 a whole sheet, 0 run off
uniform float wet = 0.0;        // how dark the stones stay
uniform float t = 0.0;
uniform int bitten = 0;
uniform vec4 bites[4];
varying vec2 at;
float hh(vec2 q) { q = fract(q * vec2(0.1031, 0.1130)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
float vn(float x, float s) { float i = floor(x), f = x - i; f = f * f * (3.0 - 2.0 * f); return mix(hh(vec2(i, s)), hh(vec2(i + 1.0, s)), f); }
float out_of(vec4 b, vec2 p) {
	vec2 q = (p - b.xy) / b.zw;
	float f = (atan(q.y, q.x) / 6.2831853 + 0.5) * 11.0;
	return length(q) - 1.0 - 0.13 * (abs(fract(f) * 2.0 - 1.0) - 0.5);
}
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 d = floor((at - mid) / 2.0) * 2.0 / 1.202;
	float x = d.x, z = d.y * 2.0;
	if (abs(x) > 320.0 || abs(z) > 207.0) discard;
	for (int i = 0; i < min(bitten, 4); i++) if (out_of(bites[i], vec2(x, z) / 37.6470588 + vec2(8.5, 5.5)) < 0.0) discard;
	float f = front + 54.0 * (vn(x * 0.0048 + seed, 5.0) - 0.5) - 44.0 * pow(x / 900.0, 2.0) + 26.0 * (vn(x * 0.05 + seed, 21.0) - 0.5);
	float back = f - z;
	if (back < 0.0) discard;
	// (the streams it runs off in)
	float lane = vn(x * 0.055 + z * 0.012 + seed, 22.0) * 0.7 + vn(x * 0.16 + z * 0.02, 23.0) * 0.3;
	bool here = lane < thick * 1.25 - 0.12;
	// (a film of water one sees the joints through; its streaks are long and run with it, the way the wave runs, and lean where it is thrown aside; no foam)
	float lean_ = 0.10 * d.x / 320.0 + 0.05 * (vn(z * 0.011 + 3.0, 51.0) - 0.5), along = x - lean_ * z;
	float w1 = vn(along * 0.21 + seed, 52.0 + floor((z + 60.0 * hh(vec2(floor(along * 0.21), 4.0)) - t * 190.0) / 74.0)), w2 = vn(along * 0.055 + 9.0, 53.0);
	float age = smoothstep(0.0, 330.0, back);
	if (!here) { if (wet <= 0.0) discard; COLOR = vec4(0.094, 0.082, 0.184, 0.50 * wet); }
	else {
		// (deep and dark at the front, thinner and thinner behind it)
		float k = w1 * 0.75 + w2 * 0.35;
		vec3 c = k > 0.86 - 0.05 * (1.0 - age) ? vec3(0.255, 0.376, 0.400) : k > 0.70 ? vec3(0.184, 0.282, 0.337) : vec3(0.118, 0.176, 0.259);
		COLOR = vec4(c, mix(0.74, 0.40, age));
	}
}
