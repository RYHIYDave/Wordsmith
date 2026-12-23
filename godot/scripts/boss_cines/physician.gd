## THE PHYSICIAN'S ENTRANCE (floor 14), for boss_cine.gd: THE EXAMINATION (its art: src/art/physician_theatre.ts, physician_entrance.ts,
## physician_eye.ts). Behind PHYSICIAN_INTRO, off: `--physicianintro=1`.
## STILLS ONLY SO FAR (check_physician_poses.gd): there is no `ENTRANCE` here yet, so that with the switch on or off he opens as today
## (boss_cine.gd spec_of). What is here is where it is staged, and the surgeon's lines.
extends RefCounted

static var PHYSICIAN_INTRO := false

const Iso := preload("res://scripts/iso.gd")

## WHERE HE STANDS: before his gallery, the operating table and its lamp well before him: nothing between him and the eye. From the gallery's
## own place on the floor (its anchor; the audience is hung from it too).
const GALLERY := Vector2(37.6042, 165.6042)
const FROM_GALLERY := Vector2(3.6, 3.6)
## Where the hero stands: to his right on the picture, a little nearer the eye, on open boards.
const MARK := Vector2(4.6, -2.7)

## THE SURGEON'S LINES, laid on the hero's own picture as it is that frame, wherever there is hero under them: three curves in world units from
## his feet (x across the picture, y up it), broken into dashes along their length. `drawn`: how much of all three
## is there (0 to 1), one after another. A pale pink, a dark edge under it, so that it reads on steel and on red alike.
const CUTS := """shader_type canvas_item;
render_mode unshaded;
uniform vec2 pts[15];
uniform float drawn = 1.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float seg(vec2 p, vec2 a, vec2 b, out float h) {
	vec2 d = b - a;
	h = clamp(dot(p - a, d) / max(dot(d, d), 0.001), 0.0, 1.0);
	return length(p - a - d * h);
}
void fragment() {
	vec2 p = floor(at) + 0.5;
	float a = texture(TEXTURE, UV).a;
	float lit = 0.0;
	float dark = 0.0;
	for (int c = 0; c < 3; c++) {
		float whole = 0.0;
		for (int i = 0; i < 4; i++) { whole += length(pts[c * 5 + i + 1] - pts[c * 5 + i]); }
		float upto = clamp(drawn * 3.0 - float(c), 0.0, 1.0) * whole;
		float gone = 0.0;
		float best = 99.0;
		float where = 0.0;
		for (int i = 0; i < 4; i++) {
			float h;
			vec2 A = pts[c * 5 + i];
			vec2 B = pts[c * 5 + i + 1];
			float d = seg(p, A, B, h);
			if (d < best) { best = d; where = gone + h * length(B - A); }
			gone += length(B - A);
		}
		if (where >= upto) { continue; }
		float on = step(fract(where / 5.0), 0.6);
		if (best < 0.8 && on > 0.5) { lit = 1.0; }
		if (best < 1.5) { dark = 1.0; }
	}
	COLOR = lit > 0.5 ? vec4(1.0, 0.8, 0.88, a) : vec4(0.1, 0.02, 0.09, a * dark * 0.6);
}"""


static func place() -> Vector2:
	return GALLERY + FROM_GALLERY


static func mark() -> Vector2:
	return place() + MARK


## The lines over the hero's picture `s` (a Sprite2D): a sprite of the same picture over it. `cuts`: the three curves, five points each.
static func cut_lines(s: Sprite2D, cuts: PackedVector2Array) -> Sprite2D:
	var o := Sprite2D.new()
	var sh := Shader.new()
	sh.code = CUTS
	var q := ShaderMaterial.new()
	q.shader = sh
	q.set_shader_parameter("pts", cuts)
	o.material = q
	s.add_child(o)
	o.texture = s.texture
	o.centered = s.centered
	o.offset = s.offset
	o.region_enabled = s.region_enabled
	o.region_rect = s.region_rect
	return o
