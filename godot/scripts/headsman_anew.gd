## THE HEADSMAN PAINTED ANEW (floor 2's boss): the switch, his pictures, his list of colours, and what his vault does to the yard. OFF till the owner's
## yes; `--headsmananew=1` turns it on for a run (main.gd). His painter and his moves: src/art/headsman_anew.ts, _cloth.ts, _moves.ts, _fx.ts (baked by
## tools/headsman_anew_bake.ts); the slam's pictures: src/art/headsman_anew_slam.ts (tools/headsman_anew_slam_bake.ts). His rules, their times, reaches
## and numbers are headsman.gd's, switch on or off; one thing differs with it on: his left is HIS left whichever way he faces (he is truly turned,
## never a mirror), where the rules took it for the other side when he faced screen-left (headsman.gd hand_of).
extends RefCounted

static var HEADSMAN_ANEW: bool = preload("res://scripts/late_flags.gd").of("headsman_anew", "HEADSMAN_ANEW", false)

const DRAWN := "headsman_anew"
const LISTS := "res://assets/monsters/headsman_anew_lists.json"
const INK := "res://assets/monsters/headsman_anew_ink.png"
const SLAM_INK := "res://assets/fx/headsman_anew_slam_ink.png"
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 300
static var _lists = null
static var _shader: Shader = null


## The figure he is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return DRAWN if HEADSMAN_ANEW and figure == "headsman" else figure


static func lists_of() -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(LISTS))[DRAWN]
	return _lists


## HIS PICTURES ARE ONE BYTE A DOT, each a place in a list of 256 colours: a quarter of the memory. This looks the colour up; and leaves out what
## raised ground stands before, as hide_clip.gd's own does (`pts`, `n`: HideClip.apply sets them on it).
static func ink(list := INK) -> ShaderMaterial:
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
	m.set_shader_parameter("ink", load(list))
	m.set_meta("clips", true)
	return m


static var _flat: ShaderMaterial = null


## One flat colour over his picture (fx_figures.gd: burning, chilled, poisoned): only where there is something of him. (As physician_anew.gd has it.)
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
static func dress(sprite: CanvasItem, art) -> void:
	var mine: bool = art != null and art.name == DRAWN
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine and not has:
		sprite.material = ink()
	elif has and not mine:
		sprite.material = null


## What he may show next, held while he is near (monsters.gd): his stand and walk from the side he is seen from and the two beside it (he turns as the
## hero goes round him); his moves, his dashes and how he is struck from the side he is seen from; his death once he is low.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	m.art._trimmed = 0  # (what he has turned from is let go of at once, not at the next full second)
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	m.art.want("idle", here)
	if m.h2 != null and m.h2.act != null:
		return
	# (a move only as its wait runs out: its place in headsman.gd ACTS, whose clocks `cds` are)
	for q in [["attack", 0], ["dashL", 1], ["dashR", 2], ["flurry", 3], ["wheel", 4], ["vault", 5]]:
		if m.h2 == null or m.h2.cds.size() <= q[1] or float(m.h2.cds[q[1]]) < 0.5:
			m.art.want(q[0], here)
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.3:
		m.art.want("die", here)


# --- WHAT HIS VAULT DOES TO THE YARD (perils.gd vault_mark, vault_slam): in the place of vault_fx.gd's, the same spot, reach and times ------------------

static var _slam := {}
static var keeper: WeakRef = null
static var _kept := Vector2.INF
static var _kept_t := 0.0
static var _tex: Texture2D = null


## What lays them: a node of its own under what draws the floor (or the air), with the look-up on it. It shows what that one's last drawing gave it.
class Slabs extends Node2D:
	var fed := []
	var shown := []

	func turn() -> void:
		if fed.is_empty() and shown.is_empty():
			return
		shown = fed
		fed = []
		queue_redraw()

	func _draw() -> void:
		for s in shown:
			draw_texture_rect_region(s[0], s[1], s[2], s[3])


static func _slabs_of(c: CanvasItem) -> Slabs:
	var n = c.get_node_or_null("HeadsmanSlabs")
	if n == null:
		n = Slabs.new()
		n.name = "HeadsmanSlabs"
		n.material = ink(SLAM_INK)
		c.add_child(n, false, Node.INTERNAL_MODE_BACK)
		c.draw.connect(n.turn)
	return n


static func _pic(c: CanvasItem, at: Vector2, film: String, i: int, a := 1.0, shade := Color.WHITE) -> void:
	if _slam.is_empty():
		_slam = JSON.parse_string(FileAccess.get_file_as_string("res://assets/fx/headsman_anew_slam.json"))
	if _tex == null:
		_tex = load("res://assets/fx/headsman_anew_slam.png")
	var f: Array = _slam["films"][film]
	var p: Array = _slam["pics"][int(f[0]) + clampi(i, 0, int(f[1]) - 1)]
	_slabs_of(c).fed.append([_tex, Rect2((at * 2.0).round() + Vector2(p[4], p[5]), Vector2(p[2], p[3])), Rect2(p[0], p[1], p[2], p[3]), Color(shade, a)])


## The warning, `k` from 0 as he plants the haft to 1 as the blade comes down: the enemy's light come up in the joints of the floor he will strike.
static func mark(c: CanvasItem, at: Callable, x: float, y: float, k: float, t: float) -> void:
	if k > 0.0:
		_pic(c, at.call(x, y), "mark", roundi(k * 8.0), minf(1.0, 0.62 + 0.38 * k + 0.12 * sin(t * 22.0)))


## The floor after the blow, `t` seconds on (`whole`: as long as it lies).
static func slam(c: CanvasItem, at: Callable, x: float, y: float, t: float, whole: float) -> void:
	# (in his own yard his fight keeps it, longer than a vault's floor lies elsewhere: headsman_fight_fx.gd `vaulted`)
	var K = keeper.get_ref() if keeper != null else null
	if K != null and t >= 0.0:
		if _kept != Vector2(x, y) or t < _kept_t:
			K.vaulted(x, y)
		_kept = Vector2(x, y)
		_kept_t = t
		return
	if t >= 0.0 and t < whole:
		_pic(c, at.call(x, y), "floor", int(t * 20.0), 1.0 if t < whole * 0.72 else 1.0 - (t - whole * 0.72) / (whole * 0.28))


static func fire(c: CanvasItem, at: Callable, x: float, y: float, t: float) -> void:
	if t >= 0.0 and t < 0.29:
		_pic(c, at.call(x, y), "fire", int(t * 20.0))


static func over(c: CanvasItem, at: Callable, x: float, y: float, t: float) -> void:
	if t >= 0.0 and t < 1.0:
		_pic(c, at.call(x, y), "over", int(t * 20.0))


## (let go of as the floor is left)
static func drop() -> void:
	keeper = null
	_kept = Vector2.INF
	_tex = null
