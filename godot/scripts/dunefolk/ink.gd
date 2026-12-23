## THE COLOURS OF THE DESERT'S FIGURES (dunefolk/, canyonfolk/), and what the sand does to their dead. It leans on no other script.
extends RefCounted

## THEIR SHEETS ARE NUMBERS (tools/godot_bake_desert.ts): which of the figure's own colours each dot is, and how clear; this gives the
## colours back. `sunk` (0 to 1): how much of it the sand has taken, from the foot of the picture up, its edge running with grains.
const COLOURS := """
shader_type canvas_item;
uniform sampler2D pal : filter_nearest;
uniform vec4 tint = vec4(0.0);
uniform float sunk = 0.0;
uniform vec4 part = vec4(0.0, 0.0, 1.0, 1.0);
uniform vec3 sand[4];
uniform int n = 0;
uniform vec2 pts[48];
varying vec2 world;
varying vec4 own;
bool inside(vec2 p, int b) {
	for (int k = 0; k < 6; k++) {
		vec2 u = pts[b * 6 + k];
		vec2 e = pts[b * 6 + (k + 1) % 6] - u;
		vec2 q = p - u;
		if (e.x * q.y - e.y * q.x < 0.0) return false;
	}
	return true;
}
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void vertex() { own = COLOR; world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	for (int b = 0; b < n; b++) if (inside(world, b)) discard;
	vec4 t = texture(TEXTURE, UV);
	vec4 ink = texelFetch(pal, ivec2(int(t.r * 255.0 + 0.5), 0), 0);
	vec3 c = ink.rgb;
	// (a sheet of one byte a dot, the salt flat's, has its clearness in its list of colours; the others' are all whole there)
	float a = t.a * ink.a;
	if (sunk > 0.0) {
		vec2 p = floor(UV / TEXTURE_PIXEL_SIZE) - part.xy;
		float up = 1.0 - p.y / part.w;
		vec2 g = floor(p / 2.0);
		float at = sunk * 1.45 - 0.2 + 0.07 * sin(p.x * 0.16) + 0.05 * sin(p.x * 0.41 + 2.0) + (r2(g) - 0.5) * 0.1;
		if (up < at - 0.16 || (a < 0.9 && r2(g + 9.0) < sunk * 1.6)) a = 0.0;
		else if (up < at && a > 0.9) c = sand[int(r2(g + floor(sunk * 24.0)) * 3.99)];
	}
	COLOR = vec4(mix(c, tint.rgb, tint.a), a) * own;
}
"""
const SANDS: Array[Color] = [Color("#8c5f68"), Color("#c48f5a"), Color("#e0b26c"), Color("#f4d69a")]
static var _inks := {}


## The colours of `figure`, for a picture of its own to be drawn with.
static func ink(dir: String, figure: String) -> ShaderMaterial:
	if not _inks.has(figure):
		var M := ShaderMaterial.new()
		if _inks.is_empty():
			var sh := Shader.new()
			sh.code = COLOURS
			M.shader = sh
		else:
			M.shader = _inks.values()[0].shader
		M.set_shader_parameter("pal", load("%s/%s-pal.png" % [dir, figure]))
		M.set_shader_parameter("sand", PackedVector3Array(SANDS.map(func(c): return Vector3(c.r, c.g, c.b))))
		M.set_meta("figure", figure)
		_inks[figure] = M
	return _inks[figure]


## (a word's colour laid over it for a moment: fx_words7.gd look_on)
static func tinted(S: Sprite2D, col: Color) -> void:
	var M: ShaderMaterial = S.material.duplicate()
	M.set_shader_parameter("tint", col)
	S.material = M


## (what of it falls inside the blocks `pts`, six corners each, is not drawn: hide_clip.gd apply)
static func clipped(S: CanvasItem, pts: PackedVector2Array) -> void:
	if pts.is_empty():
		if int(S.material.get_shader_parameter("n") if S.material.get_shader_parameter("n") != null else 0) > 0:
			S.material.set_shader_parameter("n", 0)
		return
	if not S.material.has_meta("cut"):
		S.material = S.material.duplicate()
		S.material.set_meta("cut", true)
	var full := pts.duplicate()
	full.resize(48)
	S.material.set_shader_parameter("pts", full)
	S.material.set_shader_parameter("n", pts.size() / 6)


## (a picture of a sheet of theirs as it looks, for what cuts a body in two: fx_words7.gd _image_of)
static func in_colour(img: Image, M: ShaderMaterial) -> Image:
	var pal: Image = (M.get_shader_parameter("pal") as Texture2D).get_image()
	var out := Image.create(img.get_width(), img.get_height(), false, Image.FORMAT_RGBA8)
	for y in img.get_height():
		for x in img.get_width():
			var q := img.get_pixel(x, y)
			if q.a > 0.0:
				out.set_pixel(x, y, Color(pal.get_pixel(q.r8, 0), q.a))
	return out


static var _flat: ShaderMaterial = null


## One flat colour over a picture of theirs (fx_figures.gd: burning, chilled, poisoned): only where there is something of it.
static func flat() -> ShaderMaterial:
	if _flat == null:
		var sh := Shader.new()
		sh.code = "shader_type canvas_item;\nvarying vec4 tint;\nvoid vertex() { tint = COLOR; }\nvoid fragment() { vec4 t = texture(TEXTURE, UV); COLOR = vec4(tint.rgb, tint.a * step(0.002, t.r) * step(0.5, t.a)); }"
		_flat = ShaderMaterial.new()
		_flat.shader = sh
	return _flat
