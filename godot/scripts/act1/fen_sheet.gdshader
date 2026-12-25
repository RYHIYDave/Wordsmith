// THE THIN WATER ON THE STONE behind a wave's front (act1/fen_wave.gd): it lies on the stone alone, as far as `front` and no further; a white rim, torn; then it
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
	// (a film of water one sees the joints through, and foam on it: a torn thick edge, then lace that thins out and goes)
	float q1 = vn(x * 0.030 + 2.0 * vn(z * 0.05, 31.0) + seed, 30.0 + floor(z / 12.0)), q2 = vn(x * 0.075 + 1.6 * vn(z * 0.09 + 4.0, 33.0), 40.0 + floor(z / 7.0));
	float web = min(abs(q1 - 0.5), abs(q2 - 0.5) * 1.3), age = smoothstep(10.0, 300.0, back);
	if (!here) { if (wet <= 0.0) discard; COLOR = vec4(0.094, 0.082, 0.184, 0.50 * wet); }
	else if (back < 26.0 && q2 > 0.16 + back * 0.018) COLOR = vec4(q1 > 0.55 ? vec3(0.816, 0.839, 0.753) : vec3(0.588, 0.651, 0.612), 1.0);
	else if (web < 0.085 * (1.0 - age) * thick) COLOR = vec4(web < 0.035 * (1.0 - age) ? vec3(0.698, 0.745, 0.675) : vec3(0.486, 0.557, 0.557), 0.95);
	else COLOR = vec4(0.150, 0.235, 0.290, 0.52);
}
