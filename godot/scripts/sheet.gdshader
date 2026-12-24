shader_type canvas_item;
render_mode unshaded;
// A SHEET LAID ALONG A PATH (swipe_true.gd): flat pieces with hard edges, in the game's own dots, however it is bent. Each corner carries, as its colour:
//   r  how old it is, of the sheet's life (0 the blade itself, 1 gone)     g  which row of colours (row + 0.5) / 128
//   b  0 a sheet, burnt by its map (0, 0.025, 0.05, 0.075: by which of the `kinds` that lie under each other in it); 0.2 a painted picture (its place in `pics`, one byte a dot: which tone); 0.4 a flat piece; 1 a splinter of one flat tone (its age the tone), drawn to a point at both ends    a  how far out its inner edge is at that age
// and as its place in the map: how far along the way (u), how far out along the blade (v).
uniform sampler2D burn : filter_nearest, repeat_enable;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform sampler2D pics : filter_nearest, repeat_disable;
// (how far out past the blade's tip the map goes: 1 the tip itself, and its tongues only come out there as it ages)
uniform float past = 1.0;
uniform float kinds = 1.0;
// (what is about to burn through glows, a thin edge round every rent)
uniform bool rim = false;
// (how much further on in its colours a sheet goes with its age; between which ages it is not there at all)
uniform float cools = 1.0;
uniform vec2 flick = vec2(2.0, 2.0);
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
	if (c.b > 0.1 && c.b < 0.3) {
		float tone = floor(texture(pics, uv).r * 255.0 / 25.0 + 0.5);
		if (tone < 0.5) {
			discard;
		}
		COLOR = texture(tones, vec2((tone - 0.5) / 8.0, row));
	} else if (c.b > 0.3 && c.b < 0.5) {
		COLOR = texture(tones, vec2(info.r, row));
	} else if (c.b > 0.5) {
		// (broadest a third of the way back from its point)
		float broad = uv.x < 0.3 ? uv.x / 0.3 : (1.0 - uv.x) / 0.7;
		if (abs(uv.y - 0.5) * 2.0 > broad || uv.x < 0.0 || uv.x > 1.0) {
			discard;
		}
		COLOR = texture(tones, vec2(c.r, row));
	} else {
		if (uv.y > 1.0 + (past - 1.0) * min(1.0, c.r * 4.0) || uv.y < c.a || c.r > 1.0) {
			discard;
		}
		vec4 m = texture(burn, vec2(uv.x, (clamp(uv.y / past, 0.0, 0.999) + min(floor(info.b * 40.0 + 0.5), kinds - 1.0)) / kinds));
		float age = max(c.r, 0.0);
		if (age > m.r || (age > flick.x && age < flick.y)) {
			discard;
		}
		if (rim && age > 0.12 && m.r - age < 0.045) {
			COLOR = texture(tones, vec2(age > 0.7 ? 0.56 : 0.31, row));
		} else
		COLOR = texture(tones, vec2(clamp(mix(0.44, pow(age / max(m.r, 0.01), 0.72), cools) + (m.g - 0.5) * smoothstep(0.0, past > 1.0 ? 0.05 : 0.2, age), 0.0, 0.999), row));
	}
}
