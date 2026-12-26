// HER LASER (heroes/tinkerer_dragon_look.gd): a hot thin core in a soft haze that shivers, dust glinting in it; in the game's own dots, whatever the screen.
shader_type canvas_item;
render_mode unshaded;
uniform vec2 a;
uniform vec2 b;
uniform float t;
varying vec2 p;

float h1(float n) { return fract(sin(mod(n, 517.0) * 12.9898) * 437.585); }
float soft(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }

void vertex() { p = VERTEX; }

void fragment() {
	vec2 q = floor(p) + 0.5, d = b - a;
	float L = max(length(d), 1.0);
	d /= L;
	float s = dot(q - a, d), c = abs(dot(q - a, vec2(-d.y, d.x)));
	float shiver = soft(s * 0.11 - t * 23.0), wave = soft(s * 0.031 + t * 9.0);
	float core = 0.85 + 0.75 * step(0.62, shiver), inner = 2.1 + 0.9 * wave, haze = 4.2 + 2.6 * shiver * wave + 1.2 * wave;
	vec4 col = vec4(0.0);
	if (c < haze) col = vec4(0.16, 0.72, 0.86, 0.30);
	if (c < inner) col = vec4(0.36, 0.94, 0.94, 0.72);
	if (c < core) col = vec4(0.95, 1.0, 0.99, 1.0);
	// (dust, lit as it drifts through)
	float g = h1(floor(s * 0.5) * 3.1 + floor(dot(q - a, vec2(-d.y, d.x)) * 0.5) * 17.7 + floor(t * 11.0) * 5.3);
	if (c < haze + 2.5 && c > core && g > 0.955) col = vec4(0.86, 1.0, 0.98, 0.9);
	if (s < 0.0 || s > L) col.a = 0.0;
	COLOR = col;
}
