// WHAT STANDS IN THE FEN'S WATER, UPSIDE DOWN IN IT (act1/fen_water.gd): a picture of one byte a dot turned over about its waterline, sunk in its dusk,
// each few rows of it stepped sideways by the ripples, and gone more and more the further down.
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ink : filter_nearest;
uniform vec4 part;      // its place on its sheet
uniform float row;
uniform float deep = 150.0;
uniform float t = 0.0;
uniform float line = 0.0;
uniform vec4 sunk_in = vec4(0.125, 0.112, 0.225, 0.54); // what it is mirrored in, and how much of that is seen
varying vec2 at;
float hh(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	float down = floor(at.y - line), r = floor(down / 4.0);
	if (down < 0.0 || hh(vec2(r, floor(t * 2.0 + r * 0.31))) > 1.12 - down / deep) discard;
	vec2 q = UV / TEXTURE_PIXEL_SIZE;
	q.x += floor(sin(r * 1.55 + t * 1.9) * (1.2 + r * 0.22)) * 2.0;
	if (q.x < part.x + 0.5 || q.x > part.x + part.z - 0.5) discard;
	int n = int(texelFetch(TEXTURE, ivec2(q), 0).r * 255.0 + 0.5);
	if (n == 0) discard;
	vec3 c = texelFetch(ink, ivec2(n, int(row)), 0).rgb;
	// (sunk in the dusk of the water)
	COLOR = vec4(mix(c, sunk_in.rgb, sunk_in.a), 1.0);
}
