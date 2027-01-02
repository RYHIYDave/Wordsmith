shader_type canvas_item;
// THE ASSASSIN'S SHADOW ON THE FLOOR (first/assassin.gd): a drop, round where its head is, drawn out to one point where its tail is, flat on the floor (half as high as broad). The floor is seen through it,
// darker; its edge is one dot of cyan: a friend's. Whole dots, whatever the picture's size.
render_mode unshaded;
uniform vec2 head;
uniform vec2 tail;
uniform float r = 27.0;
uniform float beat = 0.0;
varying vec2 at;

void vertex() {
	at = VERTEX;
}

float far(vec2 p) {
	vec2 a = vec2(tail.x, tail.y * 2.0);
	vec2 b = vec2(head.x, head.y * 2.0);
	vec2 q = vec2(p.x, p.y * 2.0);
	vec2 ab = b - a;
	float l = dot(ab, ab);
	float t = l < 1.0 ? 1.0 : clamp(dot(q - a, ab) / l, 0.0, 1.0);
	float w = l < 1.0 ? r : r * pow(t, 0.55);
	// (a breath in its edge, so that it is no plate)
	float turn = atan(q.y - b.y, q.x - b.x);
	w += 1.3 * sin(turn * 3.0 + beat * 9.0) * smoothstep(6.0, 20.0, w) + 0.8 * sin(turn * 5.0 - beat * 13.0) * smoothstep(6.0, 20.0, w);
	return length(q - (a + ab * t)) - w;
}

void fragment() {
	vec2 p = floor(at) + 0.5;
	float d = far(p);
	vec2 g = vec2(far(p + vec2(1.0, 0.0)) - far(p - vec2(1.0, 0.0)), far(p + vec2(0.0, 1.0)) - far(p - vec2(0.0, 1.0))) * 0.5;
	float s = d / max(0.7, length(g));
	if (s > 0.0) {
		discard;
	}
	COLOR = s > -1.15 ? vec4(0.42, 0.95, 0.96, 0.9) : (s > -3.2 ? vec4(0.05, 0.16, 0.24, 0.55) : vec4(0.025, 0.04, 0.11, 0.66));
}
