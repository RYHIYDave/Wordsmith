shader_type canvas_item;
render_mode unshaded;
// DUST IN THE FLOOR'S OWN COLOUR (spellslinger_look.gd): what lies there already, made lighter or darker. COLOR.r how light (0.5 as it is), COLOR.a how thick. The picture is copied for it only
// while some lies in the air.
uniform sampler2D floor_seen : hint_screen_texture, filter_nearest, repeat_disable;

void fragment() {
	vec3 c = texture(floor_seen, SCREEN_UV).rgb;
	float k = COLOR.r * 2.0 - 1.0;
	COLOR = vec4(k > 0.0 ? mix(c, min(c * 1.5 + 0.10, vec3(1.0)), k) : c * (1.0 + 0.6 * k), COLOR.a);
}
