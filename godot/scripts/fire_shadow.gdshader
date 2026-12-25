shader_type canvas_item;
render_mode unshaded;
// THE SHADOW A FIRE THROWS (attack_kit.gd): a figure's own picture laid along the floor, away from the fire, dark and flat, in the game's dots. Only on pale stone: in the dark
// there is nothing to be darker than. COLOR.a how strong.
uniform sampler2D floor_seen : hint_screen_texture, filter_nearest, repeat_disable;
// (a sheet of one byte a dot, ink.gd: its list's first row in `lists`, and one more, in the corner's red; 0: a picture in colours)
uniform sampler2D lists : filter_nearest, repeat_disable;
varying vec2 at;
varying flat vec4 own;

vec4 seen(sampler2D tex, vec2 uv) {
	vec4 c = textureLod(tex, uv, 0.0);
	int row = int(own.r * 255.0 + 0.5);
	if (row == 0) {
		return c;
	}
	return texelFetch(lists, ivec2(int(c.r * 255.0 + 0.5), row - 1 + (own.g > 0.5 ? int(c.a * 255.0 + 0.5) : 0)), 0);
}

void vertex() {
	at = VERTEX;
	own = COLOR;
}

void fragment() {
	vec2 px = vec2(1.0 / dFdx(at.x), 1.0 / dFdy(at.y));
	vec2 off = floor(at) + 0.5 - at;
	vec2 uv = UV + dFdx(UV) * off.x * px.x + dFdy(UV) * off.y * px.y;
	vec3 c = texture(floor_seen, SCREEN_UV).rgb;
	float l = dot(c, vec3(0.3, 0.59, 0.11));
	vec4 of = seen(TEXTURE, uv);
	// (his blade is light itself, and so is what is painted behind it: they throw none)
	bool shines = (of.g - of.r > 0.1 && of.b > 0.4) || min(of.r, min(of.g, of.b)) > 0.86;
	for (int i = 0; i < 4; i++) {
		vec4 by = seen(TEXTURE, uv + (i < 2 ? vec2(float(i) * 6.0 - 3.0, 0.0) : vec2(0.0, float(i) * 6.0 - 15.0)) * TEXTURE_PIXEL_SIZE);
		shines = shines || (by.a > 0.5 && by.g - by.r > 0.1 && by.b > 0.4);
	}
	if (of.a < 0.5 || shines || l < 0.3) {
		discard;
	}
	COLOR = vec4(0.08, 0.05, 0.14, own.r > 0.0 ? own.a : COLOR.a);
}
