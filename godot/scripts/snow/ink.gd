## THE SNOW'S FIGURES, one byte a dot, coloured and frozen here: the army's men (soldier.gd) and its five other monsters (folk.gd) alike.
## A DOT'S NUMBER (tools/godot_bake_snow.ts): 0 nothing, 1 the outline, 3 the living's edge of light, else 10 + slot * 14 + tone * 2 + (1 if
## it looks up). `slots` gives each slot its seven colours, a man's `coat` other ones.
## THE ICE comes and goes ALONG HIM: what is lower than `line` (0 his feet, 1 the top of his head, broken by the noise) is ice, so the thaw runs
## down from his head and the frost climbs from his feet; along the line itself the ice stands white, and above it he is wet and dark a moment.
## One material to a coat and a step of `line`, shared by all who are so.
extends RefCounted

const STEPS := 24
const CODE := """
shader_type canvas_item;
uniform sampler2D pal : filter_nearest;
uniform float line = 2.0;
uniform float coat = 0.0;
uniform float edge = 1.0;
uniform float seed = 0.0;
uniform float tall = 46.0;
uniform float crack = 0.0;
uniform float sunk = 0.0;
uniform float dim = 0.0;
uniform float rim = 0.0;
varying vec4 own;
varying float up;
const vec3 LYING[7] = vec3[7](vec3(0.298, 0.275, 0.565), vec3(0.416, 0.376, 0.667), vec3(0.541, 0.486, 0.737), vec3(0.706, 0.58, 0.769), vec3(0.847, 0.659, 0.729), vec3(0.949, 0.776, 0.714), vec3(1.0, 0.902, 0.824));
const vec3 ICE[7] = vec3[7](vec3(0.22, 0.196, 0.478), vec3(0.329, 0.306, 0.62), vec3(0.478, 0.455, 0.753), vec3(0.643, 0.612, 0.863), vec3(0.769, 0.722, 0.918), vec3(0.886, 0.831, 0.957), vec3(1.0, 0.949, 0.918));
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(r2(i), r2(i + vec2(1, 0)), f.x), mix(r2(i + vec2(0, 1)), r2(i + vec2(1, 1)), f.x), f.y);
}
void vertex() { own = COLOR; up = -VERTEX.y / tall; }
void fragment() {
	int d = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (d == 0) discard;
	vec2 p = floor(UV / TEXTURE_PIXEL_SIZE) + seed * 97.0;
	float n = vn(p / 6.0) * 0.7 + vn(p / 2.6) * 0.3;
	float deep = line + (n - 0.5) * 0.34 - up;
	if (line < 0.0) deep = -1.0;
	// (THE FALLEN GO UNDER: the snow closes over him from below, torn, what lies highest last)
	float over = sunk * 1.35 - n * 0.75 - clamp(up + 0.12, 0.0, 0.6);
	if (sunk > 0.0 && over > 0.09) discard;
	if (d == 3) {
		if (deep > 0.0) discard;
		COLOR = vec4(1.0, 0.31, 0.541, 0.43 * edge);
	}
	else if (d == 1 && rim > 0.0 && deep <= 0.0 && (texture(TEXTURE, UV - vec2(0.0, TEXTURE_PIXEL_SIZE.y)).r * 255.0 < 3.5 || texture(TEXTURE, UV - vec2(TEXTURE_PIXEL_SIZE.x, 0.0)).r * 255.0 < 3.5)) { COLOR = vec4(vec3(0.93, 0.6, 0.46) * own.rgb, own.a); }
	else if (d == 1) { COLOR = vec4((deep > 0.0 ? vec3(0.2, 0.18, 0.42) : vec3(0.055, 0.047, 0.141)) * own.rgb, own.a); }
	else {
		vec3 c = texelFetch(pal, ivec2(d, int(coat + 0.5)), 0).rgb;
		if (crack > 0.0 && d >= 234) {
			// (THE CLEAR ICE THEY STAND IN, CRACKED: where two of its plates meet, a dark line, and light along it)
			vec2 q = p / 13.0; vec2 cell = floor(q); float a = 9.0; float b = 9.0;
			for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
				vec2 o = cell + vec2(float(x), float(y));
				float l = length(o + vec2(r2(o), r2(o + 41.0)) - q);
				if (l < a) { b = a; a = l; } else if (l < b) b = l;
			}
			float e = b - a;
			c = e < 0.13 * crack ? vec3(0.11, 0.08, 0.26) : (e < 0.26 * crack ? vec3(1.0, 0.95, 0.91) : c);
		}
		int tone = ((d - 10) % 14) / 2;
		bool lies = d % 2 == 1;
		if (deep > 0.0) {
			// (snow where he looks up; over the rest a glaze, broken, his own colour deep in it; the front of it all white)
			if (deep < 0.055) c = ICE[6];
			else if (n + (lies ? 0.42 : 0.0) > 0.62) c = lies ? LYING[min(6, tone + (n > 0.6 ? 1 : 0))] : ICE[min(6, tone + 1)];
			else c = mix(c, ICE[min(6, tone + 1)], 0.62);
		}
		else if (deep > -0.14 && line > 0.02 && line < 1.1) c = c * 0.72 + vec3(0.02, 0.02, 0.06);
		if (rim > 0.0 && deep <= 0.0) c = c * 1.2 + vec3(0.035, 0.02, 0.03);
		c = mix(c, dot(c, vec3(0.3, 0.5, 0.2)) * vec3(0.62, 0.62, 0.95), dim * 0.62);
		if (sunk > 0.0 && over > 0.0) c = LYING[5];
		COLOR = vec4(c * own.rgb, own.a);
	}
}
"""

static var _shader: Shader = null

var _pals: ImageTexture
var _mats := {}
var _tall := 46.0


## `slots`: each slot's seven colours; `coats`: what each coat changes of them (a slot's name for another slot's colours, or seven).
func _init(slots: Dictionary, coats: Array, tall: float) -> void:
	_tall = tall
	if _shader == null:
		_shader = Shader.new()
		_shader.code = CODE
	var names := slots.keys()
	var img := Image.create(256, coats.size(), false, Image.FORMAT_RGBA8)
	for v in coats.size():
		for s in names.size():
			var ramp = coats[v].get(names[s], slots[names[s]])
			if ramp is String:
				ramp = slots[ramp]
			for t in 7:
				for u in 2:
					img.set_pixel(10 + s * 14 + t * 2 + u, v, Color(str(ramp[t])))
	_pals = ImageTexture.create_from_image(img)


## The step of a line of ice `h` high (less than 0: none on him; from 1.2: all of him).
static func step_of(h: float) -> int:
	return 0 if h <= -0.2 else clampi(ceili((h + 0.2) / 1.4 * STEPS), 1, STEPS)


## `dead`: no edge of light on him; `under`: how far the snow is over him, 0 to 10; `cold`: how far his colours are gone, 0 to 3; `rim`: a great
## one, its upper edge lit against the evening.
func of(coat: int, step: int, dead := false, crack := 0.0, under := 0, cold := 0, rim := false) -> ShaderMaterial:
	var key := (((coat * 64 + step * 2 + (1 if dead else 0)) * 4 + int(crack * 2.0)) * 16 + under) * 8 + cold * 2 + (1 if rim else 0)
	if not _mats.has(key):
		var m := ShaderMaterial.new()
		m.shader = _shader
		m.set_shader_parameter("pal", _pals)
		m.set_meta("snow_ink", true)
		m.set_shader_parameter("coat", float(coat))
		m.set_shader_parameter("seed", float(coat % 7) * 0.37)
		m.set_shader_parameter("tall", _tall)
		m.set_shader_parameter("line", -1.0 if step == 0 else maxf(0.001, float(step) / STEPS * 1.4 - 0.2))
		m.set_shader_parameter("crack", crack)
		m.set_shader_parameter("sunk", under / 10.0)
		m.set_shader_parameter("dim", cold / 3.0)
		m.set_shader_parameter("rim", 1.0 if rim else 0.0)
		m.set_shader_parameter("edge", 0.0 if dead else 1.0)
		_mats[key] = m
	return _mats[key]


## One flat colour over one of these figures (burning, chilled, poisoned: fx_figures.gd): where it has a dot at all, and not its edge of light.
static var _flat_mat: ShaderMaterial = null
static func flat() -> ShaderMaterial:
	if _flat_mat == null:
		_flat_mat = ShaderMaterial.new()
		_flat_mat.shader = Shader.new()
		_flat_mat.shader.code = "shader_type canvas_item;\nvarying vec4 own;\nvoid vertex() { own = COLOR; }\nvoid fragment() { float d = texture(TEXTURE, UV).r * 255.0; if (d < 0.5 || (d > 2.5 && d < 3.5)) discard; COLOR = own; }"
	return _flat_mat
