shader_type canvas_item;
render_mode unshaded;
// RIME CREEPING UP A FIGURE (attack_pile.gd _rime): laid over his own picture. White along whatever looks up in him, feathers of frost below a front that climbs; he is seen through it.
uniform float up = 0.0;
uniform float seed = 0.0;

float solid(sampler2D tex, vec2 uv, vec4 box) {
	return (uv.x < box.x || uv.y < box.y || uv.x > box.x + box.z || uv.y > box.y + box.w) ? 0.0 : texture(tex, uv).a;
}
float dice(vec2 p) {
	return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453);
}

void fragment() {
	if (solid(TEXTURE, UV, REGION_RECT) < 0.5) {
		discard;
	}
	vec2 size = 1.0 / TEXTURE_PIXEL_SIZE;
	vec2 dot_at = floor((UV - REGION_RECT.xy) * size);
	float high = 1.0 - dot_at.y / max(1.0, REGION_RECT.w * size.y);
	// (the front is ragged: columns three dots wide, each as far up as it pleases)
	float col = floor(dot_at.x / 3.0);
	float front = up * (0.86 + 0.3 * dice(vec2(col, 1.0))) - high;
	if (front < 0.0) {
		discard;
	}
	float edge = solid(TEXTURE, UV - vec2(0.0, TEXTURE_PIXEL_SIZE.y * 1.5), REGION_RECT);
	// (clumps of it, and between them short feathers, each its own way: no pattern)
	vec2 cell = floor(dot_at / vec2(6.0, 7.0));
	vec2 in_cell = dot_at - cell * vec2(6.0, 7.0) - vec2(1.0 + floor(3.0 * dice(cell + 3.0)), 3.0);
	float there = dice(cell);
	float arm = abs(in_cell.x * (dice(cell + 7.0) > 0.5 ? 1.0 : -1.0) - in_cell.y * (0.4 + dice(cell + 11.0)));
	float clump = dice(floor(dot_at / 2.0)) + 0.5 * dice(floor(dot_at / 5.0) + 5.0) + clamp(0.35 - high, 0.0, 0.35);
	if (edge < 0.5) {
		COLOR = vec4(0.96, 1.0, 1.0, 1.0);
	} else if (front < 0.05 && clump > 0.75) {
		COLOR = vec4(0.87, 0.96, 1.0, 1.0);
	} else if ((arm < 0.7 && there > 0.6 && abs(in_cell.y) < 2.5) || clump > 1.12) {
		COLOR = vec4(0.65, 0.86, 0.97, 1.0);
	} else {
		COLOR = vec4(0.45, 0.68, 0.92, 0.2);
	}
}
