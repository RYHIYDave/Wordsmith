shader_type canvas_item;
render_mode unshaded;
// A SHEET LAID ALONG A PATH (swipe_true.gd): flat pieces with hard edges, in the game's own dots, however it is bent. Each corner carries, as its colour:
//   r  how old it is, of the sheet's life (0 the blade itself, 1 gone)     g  which row of colours (row + 0.5) / 16
//   b  0 a sheet, burnt by its map; 1 a splinter of one flat tone (its age the tone), drawn to a point at both ends    a  how far out its inner edge is at that age
// and as its place in the map: how far along the way (u), how far out along the blade (v).
uniform sampler2D burn : filter_nearest, repeat_enable;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform float dot_size = 1.0;
varying vec2 at;
varying vec4 info;

void vertex() {
	at = VERTEX;
	info = COLOR;
}

void fragment() {
	// (asked at the middle of the dot this point lies in, not at the point: so its edges run in dots as his figure's do)
	vec2 off = (floor(at / dot_size) + 0.5) * dot_size - at;
	float px = off.x / dFdx(at.x), py = off.y / dFdy(at.y);
	vec2 uv = UV + dFdx(UV) * px + dFdy(UV) * py;
	vec4 c = info + dFdx(info) * px + dFdy(info) * py;
	float row = info.g;
	if (c.b > 0.5) {
		// (broadest a third of the way back from its point)
		float broad = uv.x < 0.3 ? uv.x / 0.3 : (1.0 - uv.x) / 0.7;
		if (abs(uv.y - 0.5) * 2.0 > broad || uv.x < 0.0 || uv.x > 1.0) {
			discard;
		}
		COLOR = texture(tones, vec2(c.r, row));
	} else {
		if (uv.y > 1.0 || uv.y < c.a || c.r > 1.0) {
			discard;
		}
		vec4 m = texture(burn, vec2(uv.x, uv.y));
		float age = max(c.r, 0.0);
		if (age > m.r) {
			discard;
		}
		COLOR = texture(tones, vec2(clamp(pow(age / max(m.r, 0.01), 0.72) + (m.g - 0.5) * smoothstep(0.02, 0.2, age), 0.0, 0.999), row));
	}
}
