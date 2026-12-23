## THE PHYSICIAN PAINTED ANEW (floor 14's boss): the switch, his pictures, his list of colours. OFF till the owner's yes; `--physiciananew=1` turns it
## on for a run (main.gd). His painter and his moves: src/art/physician_anew.ts, _moves.ts (baked by tools/physician_anew_bake.ts); what he sends out:
## act2/ph_anew_marks.gd. His rules, their times, reaches and numbers are act2/physician.gd's, switch on or off.
extends RefCounted

const DRAWN := "physician_anew"
const NEXT := "physician_anew_next"
const LISTS := "res://assets/monsters/physician_anew_lists.json"
const Lens := preload("res://scripts/physician_anew_lens.gd")

static var PHYSICIAN_ANEW := false

## The top of him as he stands, game pixels from the floor (the crown of his hat): over it go his bar, his runes, the word he holds.
const TOP := 50.0
const HIGH := {"draw": 6.0, "operate": 25.0, "rounds": 8.0, "attack": 8.0}
## The word he drew, over the crown of his hat (act2/physician.gd HELD "up", for one a quarter taller).
const WORD_UP := 72.0
## How long after his fall the hero's word on it waits, seconds.
const QUIET := 3.3
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 2500
static var _lists = null
static var _shader: Shader = null
static var _inks := {}


static func top(sprite: CanvasItem) -> float:
	return float(sprite.get_meta("top", TOP))


## Where his lens is `t` seconds into his look or his operation, as his pictures hold it (tiles before him, tiles to his left, dots up).
static func lens_at(move: String, t: float) -> Vector3:
	var L: Array[Vector3] = Lens.OPERATE if move == "operate" else Lens.DIAGNOSE
	return L[clampi(floori(t * 30.0 + 1e-6), 0, L.size() - 1)]


## The figure he is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return DRAWN if PHYSICIAN_ANEW and figure == "physician" else figure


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
	# (his entrance's pictures have their own colours: only his fight's are looked up)
	var mine: bool = art != null and art.name == DRAWN
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine and (not has or str(sprite.get_meta("ink_of", "")) != art.name):
		sprite.material = ink("res://assets/monsters/%s_ink.png" % art.name)
		sprite.set_meta("ink_of", art.name)
	elif has and not mine:
		sprite.material = null


## What he may show next, held while he is near (monsters.gd): his stand, walk and being struck from the side he is seen from and the two beside it (he
## turns as the hero goes round him); his moves from the side he is seen from; his death once he is low.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	if m.h2 != null and m.h2.act != null:
		# (in a move he turns no more: only it, and what comes after it)
		m.art.want("idle", here)
		if m.h2.act["i"] == 2:
			m.art.want("operate", here)
			# (and as the light sees him, for his shadow)
			m.art.want("operate", m.art.side_of(1.0, 1.0)[0])
	else:
		for l in ["idle", "attack", "draw", "diagnose", "rounds"]:
			m.art.want(l, here)
		for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
			var f: Vector2 = m.face.rotated(turn)
			m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.3:
		m.art.want("die", here)
