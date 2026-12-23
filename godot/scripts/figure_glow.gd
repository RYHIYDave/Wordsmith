## A FIGURE'S POOL OF LIGHT (engine/px.ts glowOf, drawAura): a soft round pool, painted once (a radial gradient, full at its middle,
## 0.45 at 0.45 of its reach, nothing at its edge, 64 x 64) and laid on ADDED, stretched to the light's reach, in the light's colour
## and strength. A frame's `aura` (the bake's part: {x, y, r, color, a}, game pixels) is the pool behind a hero, laid just before
## his picture.
extends RefCounted

static var _tex: Texture2D = null
static var _add: CanvasItemMaterial = null


## The pool, in white: a Sprite2D with it takes the light's colour and strength as its modulate.
static func tex() -> Texture2D:
	if _tex == null:
		var img := Image.create(64, 64, false, Image.FORMAT_RGBA8)
		for y in 64:
			for x in 64:
				var d := Vector2(x + 0.5 - 32.0, y + 0.5 - 32.0).length() / 32.0
				var a := 1.0 - 0.55 * d / 0.45 if d < 0.45 else (0.45 * (1.0 - (d - 0.45) / 0.55) if d < 1.0 else 0.0)
				img.set_pixel(x, y, Color(1, 1, 1, a))
		_tex = ImageTexture.create_from_image(img)
	return _tex


## The blend a light is laid with ('lighter').
static func added() -> CanvasItemMaterial:
	if _add == null:
		_add = CanvasItemMaterial.new()
		_add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	return _add


static var _under: ShaderMaterial = null


## A LIGHT THAT DOES NOT WASH OUT WHAT IS BRIGHT (hero.gd HERO_GLOW_BEHIND): laid twice in one shape, first with this, which takes from the
## ground the share of itself that the light brings, then added: so much of the light as the ground has not already. On a dark floor all
## of it, on a pale one hardly any; nothing of the screen is read.
static func under() -> ShaderMaterial:
	if _under == null:
		_under = ShaderMaterial.new()
		_under.shader = Shader.new()
		_under.shader.code = """shader_type canvas_item;
render_mode blend_mul, unshaded;
varying vec4 tint;
void vertex() { tint = COLOR; }
void fragment() { COLOR = vec4(vec3(1.0) - tint.rgb * tint.a * texture(TEXTURE, UV).a, 1.0); }
"""
	return _under


## A light's colour with its strength as alpha (px.ts addLight: its `a`, 0.5 where it has none, times `strength`).
static func tint(l: Dictionary, strength := 1.0) -> Color:
	var c := Color(str(l["color"]))
	c.a = clampf(float(l.get("a", 0.5)) * strength, 0.0, 1.0)
	return c
