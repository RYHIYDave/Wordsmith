## THE PRINCESS PAINTED ANEW (floor 16's boss): the switch, her pictures, her list of colours, her shadow. OFF till the owner's yes; `--princessanew=1` turns it
## on for a run (main.gd). Her painter and her moves: src/art/princess_anew.ts, _moves.ts, _steed.ts (baked by tools/princess_anew_bake.ts); what she sends out:
## princess_anew_fx.gd. Her rules, their times, reaches and numbers are act3/princess.gd's, switch on or off.
extends RefCounted

const DRAWN := "princess_anew"
const FAR := "princess_anew_entrance_far"
const NEAR := "princess_anew_entrance_near"
const DIR := "res://assets/monsters/"

static var PRINCESS_ANEW := false

## The top of her as she hangs in the air, her crown too, game pixels from the floor: over it go the runes of what she carries (monster.gd _head).
const TOP := 50.0
const HIGH := {"rideLeap": 46.0, "rideForm": 30.0, "rideEnd": 12.0, "vow": 8.0, "eleven": 8.0, "snare": 8.0}
## How long her sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 1500

static var _lists = null
static var _shader: Shader = null
static var _inks := {}
static var _fx: Dictionary = {}
static var _fx_sheets := {}


## The figure she is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return DRAWN if PRINCESS_ANEW and figure == "princess" else figure


static func lists_of() -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + "princess_anew_lists.json"))[DRAWN]
	return _lists


## HER PICTURES ARE ONE BYTE A DOT, each a place in a list of 256 colours: a quarter of the memory. This looks the colour up; and leaves out what
## raised ground stands before, as hide_clip.gd's own does (`pts`, `n`: HideClip.apply sets them on it). `struck`: the hero's word's tint on her
## as it lands, and how much of it (fx_words7.gd look_on).
static func ink(figure: String) -> ShaderMaterial:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = """
shader_type canvas_item;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform int n = 0;
uniform vec2 pts[48];
uniform vec4 struck = vec4(0.0);
varying vec2 world;
varying vec4 tint;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	tint = COLOR;
}
bool inside(vec2 p, int b) {
	for (int k = 0; k < 6; k++) {
		vec2 a = pts[b * 6 + k];
		vec2 e = pts[b * 6 + (k + 1) % 6] - a;
		vec2 q = p - a;
		if (e.x * q.y - e.y * q.x < 0.0) {
			return false;
		}
	}
	return true;
}
void fragment() {
	for (int b = 0; b < n; b++) {
		if (inside(world, b)) {
			discard;
		}
	}
	vec4 c = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint;
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a), c.a);
}
"""
	var m := ShaderMaterial.new()
	m.shader = _shader
	if not _inks.has(figure):
		_inks[figure] = load(DIR + figure + "_ink.png")
	m.set_shader_parameter("ink", _inks[figure])
	m.set_meta("clips", true)
	return m


static var _flat: ShaderMaterial = null


## One flat colour over her picture (fx_figures.gd: burning, chilled, poisoned): only where there is something of her.
static func flat() -> ShaderMaterial:
	if _flat == null:
		var sh := Shader.new()
		sh.code = "shader_type canvas_item;\nvarying vec4 tint;\nvoid vertex() { tint = COLOR; }\nvoid fragment() { COLOR = vec4(tint.rgb, tint.a * step(0.002, texture(TEXTURE, UV).r)); }"
		_flat = ShaderMaterial.new()
		_flat.shader = sh
	return _flat


## A picture of hers in its own colours (fx_words7.gd: a body cut in two).
static func coloured(img: Image, from: ShaderMaterial) -> Image:
	var inks: Image = (from.get_shader_parameter("ink") as Texture2D).get_image()
	if inks.is_compressed():
		inks.decompress()
	var out := Image.create(img.get_width(), img.get_height(), false, Image.FORMAT_RGBA8)
	for y in img.get_height():
		for x in img.get_width():
			var i := roundi(img.get_pixel(x, y).r * 255.0)
			if i > 0:
				out.set_pixel(x, y, inks.get_pixel(i, 0))
	return out


static func top(sprite: CanvasItem) -> float:
	return float(sprite.get_meta("top", TOP))


## The look-up put on what shows her (monster.gd _show), and taken off it when it shows another figure; and her shadow on the grass.
static func dress(m, sprite: CanvasItem, art, list: String) -> void:
	# (her runes ride up out of her way as she rises: `top`)
	sprite.set_meta("top", lerpf(top(sprite), TOP + float(HIGH.get(list, 0.0)), 0.18))
	var mine: bool = art != null and (art.name == DRAWN or art.name == FAR or art.name == NEAR)
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine and (str(sprite.get_meta("ink_of", "")) != art.name or not has):
		sprite.material = ink(art.name)
		sprite.set_meta("ink_of", art.name)
	elif has and not mine:
		sprite.material = null
	var sh = sprite.get_node_or_null("shade")
	if art != null and art.name == DRAWN:
		if sh == null:
			sh = Sprite2D.new()
			sh.name = "shade"
			sh.centered = false
			sh.show_behind_parent = true
			sh.material = shade()
			sprite.add_child(sh)
		sh.visible = true
	elif sh != null:
		sh.visible = false


## HER SHADOW, thrown by the light (from the upper left, before her): the very picture shown, laid down on the grass. After the picture is set: monster.gd.
static func lay_shade(sprite: Sprite2D) -> void:
	var sh = sprite.get_node_or_null("shade")
	if sh == null or not sh.visible:
		return
	sh.texture = sprite.texture
	sh.offset = sprite.offset
	sh.transform = Transform2D(Vector2(1.0, 0.0), Vector2(-0.52, 0.27), Vector2.ZERO)


static var _shade: ShaderMaterial = null


static func shade() -> ShaderMaterial:
	if _shade == null:
		var sh := Shader.new()
		sh.code = "shader_type canvas_item;\nvoid fragment() { COLOR = vec4(0.035, 0.03, 0.11, 0.42 * step(0.002, texture(TEXTURE, UV).r)); }"
		_shade = ShaderMaterial.new()
		_shade.shader = sh
	return _shade


## What she may show next, held while she is near (monsters.gd): her stand and her glide from the side she is seen from and the two beside it; her moves
## from the side she is seen from; her death once she is low. In a move she turns no more: it, and what comes after it.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	if m.h2 != null and m.h2.act != null:
		m.art.want("idle", here)
		if m.h2.riding():
			m.art.want("rideLeap", here)
			for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
				var g: Vector2 = m.face.rotated(turn)
				m.art.want("rideLeap", m.art.side_of(g.x, g.y)[0])
			m.art.want("rideEnd", here)
		return
	for l in ["idle", "attack", "snare", "eleven", "vow"]:
		m.art.want(l, here)
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.72:
		m.art.want("rideForm", here)
	if m.life < m.max_life * 0.3:
		m.art.want("die", here)


# --- the pictures of what she sends out, a byte a dot like her (tools/princess_anew_fx_bake.ts) ---

static func fx() -> Dictionary:
	if _fx.is_empty():
		_fx = JSON.parse_string(FileAccess.get_file_as_string(DIR + "princess_anew_fx.json"))
	return _fx


static func fx_n(what: String) -> int:
	return (fx()["pics"][what] as Array).size()


## Picture `i` of `what`: its sheet, its place on it, and where its corner lies from its floor point.
static func fx_pic(what: String, i: int) -> Dictionary:
	var L: Array = fx()["pics"][what]
	var f: Array = _fx["frames"][int(L[clampi(i, 0, L.size() - 1)])]
	var p: Dictionary = _fx["parts"][int(f[5])]
	var s := int(f[0])
	if not _fx_sheets.has(s):
		_fx_sheets[s] = load(DIR + str(_fx["sheets"][s]))
	return {"tex": _fx_sheets[s], "r": Rect2(f[1], f[2], f[3], f[4]), "o": -Vector2(p["ax"], p["ay"]) * float(p["density"])}


static func drop_fx() -> void:
	_fx_sheets.clear()
