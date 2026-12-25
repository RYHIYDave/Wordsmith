// THE CHAIN DRAGGED ROUND (chained_signs.gd): where it has gone over the paving the stone is scored along its way, pale dust in the scores, and in the fresh ones sparks still
// burn. It goes from `a0` round as far as `went`; ahead of it the floor lies as it lay.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/signs_slabs.gdshaderinc"
uniform sampler2D scr : hint_screen_texture, filter_nearest, repeat_disable;
uniform vec2 c = vec2(0.0);
uniform float a0 = 0.0;
uniform float s = 1.0;
uniform float went = 0.0;
uniform float near = 1.2;
uniform float far = 8.0;
uniform float k = 0.0;
uniform float clock = 0.0;
uniform float gone = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at / 2.0) * 2.0 + 1.0, w = to_w(p), d = w - c;
	vec3 b = slab(w);
	float r = length(d), ph = mod(s * (atan(d.y, d.x) - a0), TAU);
	// (the chain is not straight as it is dragged: the farther out, the later)
	float back = went - ph - 0.05 * r + 0.10 * (h1(vec2(floor(r * 3.0), 4.0)) - 0.5);
	if (back < 0.0 || r < near || r > far + 0.5 * (b.z - 0.5)) { discard; }
	vec3 col = texture(scr, SCREEN_UV).rgb;
	float fresh = exp(-back * 1.6), joint = from_joint(w);
	// (the scores: they drift outward as the chain is paid out, jump at a slab's edge, and end)
	float q = r - 0.21 * ph + 0.07 * (b.z - 0.5) + 0.05 * sin(ph * 5.0 + r * 2.0);
	float lane = floor(q * 5.5), f = fract(q * 5.5), run = ph * r + 7.0 * h1(vec2(lane, 1.0)), long = 1.1 + 2.6 * h1(vec2(lane, 2.0));
	float seg = floor(run / long), u = fract(run / long), here = h1(vec2(lane, seg + 3.0));
	float wide = (0.16 + 0.42 * h1(vec2(lane, seg + 5.0))) * smoothstep(0.0, 0.18, u) * smoothstep(1.0, 0.75, u);
	bool cut = here < 0.62 && f < wide && joint > 0.02;
	bool lip = here < 0.62 && f >= wide && f < wide + 0.22 && wide > 0.1 && joint > 0.02;
	float lum = dot(col, vec3(0.3, 0.55, 0.15));
	// (the slab gone over is dusted, some more than others)
	col = mix(col, vec3(0.80, 0.64, 0.52) * (0.35 + 0.9 * lum) + 0.05, (0.16 + 0.22 * b.z) * (0.4 + 0.6 * fresh) * step(0.02, joint));
	if (cut) { col = mix(col * 0.42, vec3(0.10, 0.05, 0.09), 0.35); }
	if (lip) { col = mix(col, vec3(0.93, 0.80, 0.66), 0.62); }
	float ember = h1(vec2(lane * 3.0, floor(run * 7.0)));
	if (cut && ember < 0.18 + 0.55 * fresh * k) {
		col = hot(clamp(0.18 + fresh * 0.75 * (0.5 + 0.5 * k) + 0.2 * sin(clock * 23.0 + ember * 60.0), 0.0, 1.0));
	}
	if (gone > grain(at)) { discard; }
	COLOR = vec4(col, 1.0);
}
