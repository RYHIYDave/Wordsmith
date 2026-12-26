// HER LAWN LAID FLAT (act3/princess_signs.gd): the grass that grows there, pressed over along a way: blade beside blade, the light lying along their backs, dark where they part, their
// ends sticking out at its sides. UV: tiles along it and across it; UV2: how long and how wide it is; COLOR: how near the blow is, how much of it still lies, a number of its own.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/signs_slabs.gdshaderinc"
uniform sampler2D scr : hint_screen_texture, filter_nearest, repeat_disable;
uniform float clock = 0.0;
varying vec2 at;
varying flat vec2 size;
varying flat vec4 say;
void vertex() { at = VERTEX; size = COLOR.ba * vec2(24.0, 2.0); say = vec4(COLOR.rg, 0.0, 0.0); }
void fragment() {
	if (!on_floor(to_w(floor(at) + 0.5))) { discard; }
	vec2 q = UV;
	float own = floor(size.x * 7.0);
	// (a gust still runs along it)
	q.y += 0.030 * sin(q.x * 3.1 + own) + 0.022 * sin(q.x * 7.0 - clock * 13.0);
	float lane = floor(q.y * 17.0), f = fract(q.y * 17.0), h = h1(vec2(lane, 2.0)), run = q.x + 1.3 * h, long = 0.55 + 0.55 * h1(vec2(lane, 3.0)), n = floor(run / long), u = fract(run / long), b = h1(vec2(lane, n + 9.0));
	// (each blade lies a little across its neighbour; some reach out of the side)
	float half_ = size.y * (0.86 + 0.34 * b) - 0.05, ends = size.x - 0.45 * h;
	if (abs(q.y) > half_ || q.x > ends || q.x < 0.18 * h) { discard; }
	if (say.y < 0.98 && say.y < grain(at)) { discard; }
	vec3 was = texture(scr, SCREEN_UV).rgb, col = was;
	float side = f + 0.22 * (u - 0.5);
	// root dark, back bright, tip gold
	if (side < 0.17 || side > 1.02) { col = was * vec3(0.72, 0.76, 0.86); }
	else if (b < 0.24) { col = was * vec3(0.90, 0.93, 0.95); }
	else if (b < 0.62) { col = was * vec3(1.22, 1.20, 1.06); }
	else { col = mix(was * 1.34, vec3(0.90, 0.88, 0.62) * (0.35 + 1.05 * dot(was, vec3(0.33))), 0.62 * smoothstep(0.05, 0.6, u)); }
	if (b > 0.80 && u > 0.55 && side < 0.70) { col = mix(col, vec3(0.97, 0.94, 0.72), 0.45); }
	if (u < 0.07) { col = was * vec3(0.55, 0.62, 0.78); }
	// (deep between them, the enemy's light, as the bird comes)
	float heat = say.x;
	if (heat > 0.60 && side < 0.40 && h1(vec2(lane, floor(run * 1.6))) < 0.26 * (heat - 0.55)) { col = hot(clamp(heat * 1.02 - 0.25 * b, 0.0, 1.0)); }
	COLOR = vec4(col, 1.0);
}
