shader_type canvas_item;
render_mode unshaded;
// A FIRE'S LIGHT ON THE FLOOR (attack_kit.gd): what lies there already, warmed in flat steps, and the edges of its stones that look at the fire caught by it.
// UV: from the fire's middle, 1 its reach. COLOR.r how strong, COLOR.g a number of its own (its rim is torn). The picture is copied for it once a frame, only while it burns.
uniform sampler2D floor_seen : hint_screen_texture, filter_nearest, repeat_disable;
varying vec2 at;

void vertex() {
	at = VERTEX;
}

float lum(vec3 c) {
	return dot(c, vec3(0.3, 0.59, 0.11));
}

void fragment() {
	vec2 px = vec2(1.0 / dFdx(at.x), 1.0 / dFdy(at.y));
	vec2 off = floor(at) + 0.5 - at;
	vec2 uv = UV + dFdx(UV) * off.x * px.x + dFdy(UV) * off.y * px.y;
	float a = atan(uv.y, uv.x), s = COLOR.g * 40.0;
	float d = length(uv) * (1.0 + 0.13 * sin(a * 3.0 + s) + 0.08 * sin(a * 7.0 + s * 1.7)) / max(COLOR.r, 0.01);
	if (d > 1.0) {
		discard;
	}
	float k = d < 0.42 ? 1.0 : (d < 0.72 ? 0.62 : 0.3);
	vec3 c = texture(floor_seen, SCREEN_UV).rgb;
	// (the dots a little nearer the fire: a dark joint there, and this is the edge of a stone that looks at it)
	vec2 to = -normalize(uv * vec2(1.0, 0.5) + 0.0001);
	float l = lum(c);
	float near = min(lum(texture(floor_seen, SCREEN_UV + to * SCREEN_PIXEL_SIZE * abs(px) * 2.0).rgb), lum(texture(floor_seen, SCREEN_UV + to * SCREEN_PIXEL_SIZE * abs(px) * 3.5).rgb));
	vec3 warm = c * mix(vec3(2.5, 1.35, 0.62), vec3(1.22, 0.86, 0.5), smoothstep(0.15, 0.6, l)) + vec3(0.07, 0.025, 0.0);
	vec3 lit = mix(c, warm, k);
	if (l - near > 0.035) {
		lit = mix(lit, vec3(1.0, 0.66, 0.24), k * (l < 0.45 ? 0.8 : 0.4));
	}
	COLOR = vec4(lit, 1.0);
}
