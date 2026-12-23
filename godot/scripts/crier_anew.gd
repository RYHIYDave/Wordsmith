## THE CRIER PAINTED ANEW (floor 11's boss): the switch, his pictures, his list of colours. OFF till the owner's yes; `--crieranew=1` turns it on for
## a run (main.gd). His painter and his moves: src/art/crier_anew.ts, _moves.ts (baked by tools/crier_anew_bake.ts); what he sends out:
## act2/crier_anew_marks.gd. His rules, their times, reaches and numbers are act2/crier.gd's, switch on or off.
extends RefCounted

const DRAWN := "crier_anew"
const NEXT := "crier_anew_entrance"
const LISTS := "res://assets/monsters/crier_anew_lists.json"

static var CRIER_ANEW := false

## The top of him as he stands, game pixels from the floor (the crown of his hat): over it go his bar, his runes, the word he holds.
const TOP := 62.0
const HIGH := {"attack": 12.0, "shout": 38.0, "proclaim": 24.0, "crowd": 42.0}
## How long after his fall the hero's word on it waits, seconds.
const QUIET := 2.9
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 1100
static var _lists = null
static var _shader: Shader = null
static var _inks := {}


static func top(sprite: CanvasItem) -> float:
	return float(sprite.get_meta("top", TOP))


## The figure he is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return DRAWN if CRIER_ANEW and figure == "crier" else figure


static func lists_of() -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(LISTS))[DRAWN]
	return _lists


## HIS PICTURES ARE ONE BYTE A DOT, each a place in a list of 256 colours: a quarter of the memory. This looks the colour up; and leaves out what
## raised ground stands before, as hide_clip.gd's own does (`pts`, `n`: HideClip.apply sets them on it).
static func ink(list: String) -> ShaderMaterial:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = """
shader_type canvas_item;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform int n = 0;
uniform vec2 pts[48];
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
	COLOR = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint;
}
"""
	var m := ShaderMaterial.new()
	m.shader = _shader
	if not _inks.has(list):
		_inks[list] = load(list)
	m.set_shader_parameter("ink", _inks[list])
	m.set_meta("clips", true)
	return m


static var _flat: ShaderMaterial = null


## One flat colour over his picture (fx_figures.gd: burning, chilled, poisoned): only where there is something of him.
static func flat() -> ShaderMaterial:
	if _flat == null:
		var sh := Shader.new()
		sh.code = "shader_type canvas_item;\nvarying vec4 tint;\nvoid vertex() { tint = COLOR; }\nvoid fragment() { COLOR = vec4(tint.rgb, tint.a * step(0.002, texture(TEXTURE, UV).r)); }"
		_flat = ShaderMaterial.new()
		_flat.shader = sh
	return _flat


## A picture of his in its own colours (fx_words7.gd: a body cut in two).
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


## The look-up put on what shows him (monster.gd), and taken off it when it shows another figure.
static func dress(sprite: CanvasItem, art, list := "") -> void:
	# (his bar and his runes ride up out of his way as he hauls his cane or his lens up: `top`)
	sprite.set_meta("top", lerpf(top(sprite), TOP + float(HIGH.get(list, 0.0)), 0.18))
	var mine: bool = art != null and (art.name == DRAWN or art.name == NEXT)
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine and (not has or str(sprite.get_meta("ink_of", "")) != art.name):
		sprite.material = ink("res://assets/monsters/%s_ink.png" % art.name)
		sprite.set_meta("ink_of", art.name)
	elif has and not mine:
		sprite.material = null


## What he may show next, held while he is near (monsters.gd): his stand, march and being struck from the side he is seen from and the two beside it (he
## turns as the hero goes round him); his moves from the side he is seen from, his shout from the four he may shout down his square; his death once he
## is low.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	if m.h2 != null and m.h2.act != null:
		# (in a move he turns no more: only it, and what comes after it)
		m.art.want("idle", here)
		return
	for l in ["idle", "attack"]:
		m.art.want(l, here)
	# (a move with a wait on it only as its wait runs out: act2/crier.gd ACTS)
	var soon := func(i: int) -> bool: return m.h2 == null or m.h2.cds.size() <= i or float(m.h2.cds[i]) < 1.2
	if soon.call(2):
		m.art.want("proclaim", here)
	if soon.call(3):
		m.art.want("crowd", here)
	# (down his square along the floor's way nearest the hero: crier.gd axis)
	var ax: Vector2 = Vector2(signf(m.face.x), 0.0) if absf(m.face.x) >= absf(m.face.y) else Vector2(0.0, signf(m.face.y))
	if soon.call(1):
		m.art.want("shout", m.art.side_of(ax.x, ax.y)[0])
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.12:
		m.art.want("die", here)
