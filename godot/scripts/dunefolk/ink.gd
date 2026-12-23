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
varying vec4 own;
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void vertex() { own = COLOR; }
void fragment() {
	vec4 t = texture(TEXTURE, UV);
	vec3 c = texelFetch(pal, ivec2(int(t.r * 255.0 + 0.5), 0), 0).rgb;
	float a = t.a;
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
