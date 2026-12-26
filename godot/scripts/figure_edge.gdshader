// ONE EDGE OF LIGHT ROUND MANY PIECES (the Tinkerer's fan, heroes/tinkerer_dragon_look.gd): every piece laid once with this, all of it behind them; so only the outer edge of all together is seen.
shader_type canvas_item;
render_mode unshaded;
uniform vec4 edge : source_color = vec4(0.133, 0.816, 0.878, 0.43);

void fragment() {
	vec2 e = TEXTURE_PIXEL_SIZE;
	float a = texture(TEXTURE, UV).a;
	a = max(a, texture(TEXTURE, UV + vec2(e.x, 0.0)).a);
	a = max(a, texture(TEXTURE, UV - vec2(e.x, 0.0)).a);
	a = max(a, texture(TEXTURE, UV + vec2(0.0, e.y)).a);
	a = max(a, texture(TEXTURE, UV - vec2(0.0, e.y)).a);
	COLOR = vec4(edge.rgb, a > 0.5 ? edge.a : 0.0);
}
