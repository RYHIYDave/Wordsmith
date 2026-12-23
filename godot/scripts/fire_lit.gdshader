shader_type canvas_item;
render_mode unshaded;
// A FIRE'S LIGHT ON ONE SIDE OF A FIGURE (attack_kit.gd light): laid over its own picture. The dots of its edge that look at the fire: two flat steps, no glow.
uniform vec2 from = vec2(1.0, 0.0);
uniform float deep = 5.0;
uniform vec4 rim = vec4(1.0, 0.91, 0.54, 1.0);
uniform vec4 near = vec4(1.0, 0.54, 0.12, 0.82);

float solid(sampler2D tex, vec2 uv, vec4 box) {
	return (uv.x < box.x || uv.y < box.y || uv.x > box.x + box.z || uv.y > box.y + box.w) ? 0.0 : texture(tex, uv).a;
}

void fragment() {
	if (solid(TEXTURE, UV, REGION_RECT) < 0.5) {
		discard;
	}
	vec2 px = TEXTURE_PIXEL_SIZE * from;
	if (solid(TEXTURE, UV + px * max(1.0, deep * 0.45), REGION_RECT) < 0.5) {
		COLOR = rim;
	} else if (solid(TEXTURE, UV + px * deep, REGION_RECT) < 0.5) {
		COLOR = near;
	} else {
		discard;
	}
}
