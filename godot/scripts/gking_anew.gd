## THE KING PAINTED ANEW (floor 19's boss): the switch, his pictures, their list of colours. OFF till the owner's yes; `--gkinganew=1` turns it on for a
## run (main.gd). His painter and his moves: src/art/gking_anew.ts, _moves.ts (baked by tools/gking_anew_bake.ts); what he sends out:
## act3/gk_anew_marks.gd. His rules, their times, reaches and numbers are act3/gking.gd's, switch on or off.
extends RefCounted

static var GKING_ANEW := false

const LISTS := "res://assets/monsters/gking_anew_lists.json"
const INK := "res://assets/monsters/gking_anew_ink.png"
## (his three figures: the Hush on his back; he alone; the Hush alone)
const DRAWN := {"gking": "gking_anew", "gking_1": "gking_anew_1", "gking_2": "gking_anew_2"}
const NAMES := ["gking_anew", "gking_anew_1", "gking_anew_2"]
## The top of him as he stands, game pixels from the floor (the Hush's head; his crown): over it go his bar and his runes. And higher in some moves.
const TOP := {"gking_anew": 80.0, "gking_anew_1": 63.0, "gking_anew_2": 80.0}
const HIGH := {"decree": 6.0, "weight": 12.0, "climbOff": 6.0}
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 1600
static var _lists = null
static var _shader: Shader = null
static var _ink: Texture2D = null


static func is_drawn(name: String) -> bool:
	return name in NAMES


## The figure one of his is drawn from (monsters.gd redrawn, act3/gking.gd).
static func figure_of(figure: String) -> String:
	return DRAWN[figure] if GKING_ANEW and DRAWN.has(figure) else figure


static func lists_of(name: String) -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(LISTS))
	return _lists[name]


static func top(sprite: CanvasItem, name: String) -> float:
	return float(sprite.get_meta("top", TOP[name]))


## HIS PICTURES ARE ONE BYTE A DOT, each a place in a list of 256 colours: a quarter of the memory. This looks the colour up; and leaves out what
## raised ground stands before, as hide_clip.gd's own does (`pts`, `n`: HideClip.apply sets them on it).
static func ink() -> ShaderMaterial:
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
	if _ink == null:
		_ink = load(INK)
	var m := ShaderMaterial.new()
	m.shader = _shader
	m.set_shader_parameter("ink", _ink)
	m.set_meta("clips", true)
	return m


const Light := preload("res://scripts/act3/gk_anew_light.gd")


## WHAT OF HIM KEEPS ITS LIGHT WHATEVER THE ROOM DOES (the Hush's face, his beard, the cold edge down his light side): drawn once more over the dark
## (act3/gk_anew_light.gd), as much of each as the second row of his colours says. `m`: he; `body`: it is he and not
## the Hush by itself: a little of the dark is taken off him too.
static func keep_light(sprite: Sprite2D, m, body := true) -> void:
	var l = sprite.get_node_or_null("KeepsLight")
	if l == null:
		l = Light.new()
		l.name = "KeepsLight"
		sprite.add_child(l)
	l.of = m
	l.body = body
	l.asked = Engine.get_process_frames()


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
	var mine: bool = art != null and is_drawn(art.name)
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine:
		# (his bar and his runes ride up out of his way as he hauls his sword up: `top`)
		var to: float = float(TOP[art.name]) + float(HIGH.get(list, 0.0))
		sprite.set_meta("top", lerpf(top(sprite, art.name), to, 0.14))
		if not has:
			sprite.material = ink()
	elif has:
		sprite.material = null


## What he may show next, held while he is near (monsters.gd): his stand, walk and being struck from the side he is seen from and the two beside it (he
## turns as the hero goes round him); his moves from the sides they can be from; his death once he is low; the Hush only when it is let off him.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	if m.h2 != null and m.h2.act != null:
		# (in a move he turns no more: only it, and what comes after it)
		m.art.want("idle", here)
		if str(m.h2.acts()[m.h2.act["i"]]["id"]) == "gking:climb":
			m.mgr.figure_of("gking_anew_1").want("idle", here)
			m.mgr.figure_of("gking_anew_2").want("idle", here)
	else:
		m.art.want("attack", here)
		# (his other blows are square to the hall: from the side he is square to as he stands)
		var sq: Vector2 = m.h2.square_of(m.face) if m.h2 != null and m.h2.has_method("square_of") else m.face
		var to: int = m.art.side_of(sq.x, sq.y)[0]
		for l in ["decree", "weight", "curtains"]:
			m.art.want(l, to)
		if int(m.form) == 0 and m.life < m.max_life * 0.42:
			m.art.want("climbOff", here)
		for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
			var f: Vector2 = m.face.rotated(turn)
			m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.12:
		m.art.want("die", here)


## THE FLOOR FEELS HIS STEPS: called each frame he is shown (monster.gd); on the picture a foot of his comes down on in his walk, a small kick of the
## camera, less the further off he is; and in his charge at every stride.
static func steps(m, list: String, i: int) -> void:
	var was: int = m.get_meta("gk_step", -1)
	var now := -1
	if list == "walk":
		now = 0 if i < 9 else 1
	elif list == "attack" and m._anim_t > 0.8 and m._anim_t < 1.7:
		now = 2 + floori((m._anim_t - 0.72) / 0.25)
	if now != was:
		m.set_meta("gk_step", now)
		if now >= 0 and was >= 0 and m.mgr != null and m.mgr.hero != null:
			var d: float = m.world.distance_to(m.mgr.hero.world)
			var k := (2.4 if list == "attack" else 1.3) * clampf(1.0 - (d - 3.0) / 9.0, 0.0, 1.0)
			if k > 0.2:
				m.mgr.hero.kick(k)
