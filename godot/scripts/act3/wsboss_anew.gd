## THE WARPED WORDSMITH PAINTED ANEW (the end of endless mode): the switch, his pictures, their list of colours, his shade. OFF till the owner's yes;
## `--wsbossanew=1` turns it on for a run (main.gd, by anew.gd). His painter and his moves: src/art/wsboss_anew.ts, _boar.ts, _moves.ts (baked by
## tools/wsboss_anew_bake.ts). His rules, their times, reaches and numbers are act3/wsboss.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

static var WSBOSS_ANEW := false

const DIR := "res://assets/monsters/"
const DRAWN := "wsboss_anew"
const SHADE := "wsboss_anew_shade"
## The top of his head, game pixels from the floor: in the saddle, and on foot (his bar and his runes go over it); more in some moves.
const SADDLE := 62.0
const FOOT := 42.0
const HIGH := {"stomp": 14.0, "power": 8.0, "flame": 6.0, "frost": 6.0, "lightning": 6.0, "poison": 6.0}
const ON_FOOT := ["foot", "hailstorm", "spent", "death"]
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 700
static var _lists = null
static var _inks := {}


static func figure_of(figure: String) -> String:
	return DRAWN if WSBOSS_ANEW and figure == "wsboss" else figure


static func lists_of(name: String) -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + "wsboss_anew_lists.json"))
	return _lists[name]


static func ink_of(figure: String) -> Texture2D:
	if not _inks.has(figure):
		_inks[figure] = load(DIR + figure + "_ink.png")
	return _inks[figure]


static func top(sprite: CanvasItem, _name := "") -> float:
	return float(sprite.get_meta("top", SADDLE))


## Each picture of him (monster.gd _show, by anew.gd): the look-up put on, his shadow, his shade.
static func shows(m, list: String, i: int) -> void:
	var s: Sprite2D = m._sprite
	var mine: bool = m.art != null and m.art.name == DRAWN
	var has: bool = s.material != null and s.material.has_meta("clips")
	if not mine:
		if has:
			s.material = null
		for n in ["his_shade", "shade", "fire_pool"]:
			var c = s.get_node_or_null(n)
			if c != null:
				c.visible = false
		return
	if not has:
		s.material = All.ink(ink_of(DRAWN))
	var to: float = FOOT if list in ON_FOOT or (list == "fall" and i > 40) else SADDLE + float(HIGH.get(list, 0.0))
	s.set_meta("top", lerpf(top(s), to, 0.16))
	_shadow(s)
	_pool(m, s, list, i)
	_his_shade(m, s, list, i)


## HIS SHADOW, thrown by the light (from the upper left): the very picture shown, laid down on the floor.
static func _shadow(s: Sprite2D) -> void:
	var sh = s.get_node_or_null("shade")
	if sh == null:
		sh = Sprite2D.new()
		sh.name = "shade"
		sh.centered = false
		sh.show_behind_parent = true
		sh.material = shade()
		s.add_child(sh)
	sh.visible = true
	sh.texture = s.texture
	sh.offset = s.offset
	sh.transform = Transform2D(Vector2(1.0, 0.0), Vector2(-0.5, 0.26), Vector2.ZERO)


## THE FIRE'S LIGHT ON THE FLOOR under his stone: five torn steps from gold to deep red, laid on the flags; less of it the higher the stone is held.
const POOL := """
shader_type canvas_item;
render_mode blend_add;
uniform float strong = 0.8;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float h(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	vec2 q = (UV - 0.5) * 2.0;
	float d = length(q) + 0.16 * (h(at / vec2(5.0, 2.0)) - 0.5) + 0.1 * (h(at / vec2(13.0, 5.0)) - 0.5) + 0.02 * sin(TIME * 9.0);
	float e = floor((1.0 - d) * 5.6 * (0.75 + 0.25 * strong));
	if (e < 1.0) discard;
	vec3 c = e < 2.0 ? vec3(0.17, 0.02, 0.03) : e < 3.0 ? vec3(0.32, 0.06, 0.03) : e < 4.0 ? vec3(0.5, 0.16, 0.04) : e < 5.0 ? vec3(0.66, 0.31, 0.08) : vec3(0.8, 0.5, 0.18);
	COLOR = vec4(c * strong, 1.0);
}
"""
static var _pools: ShaderMaterial = null


static func _pool(m, s: Sprite2D, list: String, i: int) -> void:
	var g = s.get_node_or_null("fire_pool")
	var all := bones("stone_" + list)
	if all.is_empty() or (list == "death" and i > 40):
		if g != null:
			g.visible = false
		return
	if g == null:
		if _pools == null:
			_pools = ShaderMaterial.new()
			_pools.shader = Shader.new()
			_pools.shader.code = POOL
		g = Polygon2D.new()
		g.name = "fire_pool"
		g.polygon = PackedVector2Array([Vector2(-150, -75), Vector2(150, -75), Vector2(150, 75), Vector2(-150, 75)])
		g.uv = PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)])
		g.show_behind_parent = true
		var im := Image.create(1, 1, false, Image.FORMAT_L8)
		im.fill(Color.WHITE)
		g.texture = ImageTexture.create_from_image(im)
		g.material = _pools
		s.add_child(g)
		s.move_child(g, 0)
	var q: Array = all[mini(i, all.size() - 1)]
	g.visible = true
	g.position = spun(Vector3(q[0], q[1], 0.0), m)
	g.scale = Vector2.ONE * clampf(0.86 - 0.0016 * float(q[2]), 0.56, 0.84)


static var _shade: ShaderMaterial = null


static func shade() -> ShaderMaterial:
	if _shade == null:
		var sh := Shader.new()
		sh.code = "shader_type canvas_item;\nvoid fragment() { COLOR = vec4(0.03, 0.02, 0.08, 0.4 * step(0.002, texture(TEXTURE, UV).r)); }"
		_shade = ShaderMaterial.new()
		_shade.shader = sh
	return _shade


# --- HIS SHADE (“how about a large pink energy shade that looms above him and mimics his movements”; “I like the old shade better”) ---

## How strongly it is laid under him; how it goes as he is spent; when it rises in the boar's death, and when it is dragged back into him in his own.
const LAID := 0.8
## (how much greater than he: src/art/wsboss_anew.ts)
const SHADE_SIZE := 2.06
const RISE := 3.15
const GONE := 0.93
const BANDS := """
shader_type canvas_item;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform float feet = 0.0;
varying vec2 world;
varying vec4 tint;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	tint = COLOR;
}
float h(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	vec4 c = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint;
	float y = floor(world.y);
	float up = floor(TIME * 40.0);
	float low = clamp((world.y - feet + 62.0) / 88.0, 0.0, 1.0);
	if ((mod(y + up, 7.0) < 1.0 && h(vec2(world.x / 9.0, (y + up) / 7.0)) < 0.72) || h(vec2(world.x / 3.0, (y + up * 1.6) / 4.0)) < 0.8 * low * low) {
		discard;
	}
	COLOR = vec4(c.rgb * (1.0 + 0.12 * sin(TIME * 5.0)), c.a);
}
"""
static var _bands: ShaderMaterial = null


static func _his_shade(m, s: Sprite2D, list: String, i: int) -> void:
	var g = s.get_node_or_null("his_shade")
	var t: float = float(i) / 30.0
	var j := -1
	var a := LAID
	match list:
		"foot":
			j = i / 2
		"hailstorm":
			j = i / 2
		"spent":
			j = floori(t * 7.5)
			var dim := minf(1.0, t / 0.35) * (1.0 - clampf((t - 2.55) / 0.45, 0.0, 1.0))
			a = LAID * (1.0 - 0.62 * dim)
			if dim > 0.5 and i % 8 == 0:
				j = -1
		"fall":
			if t > RISE:
				j = floori((t - RISE) * 10.0)
				a = LAID * clampf(0.3 + (t - RISE) / 0.9, 0.0, 1.0)
		"death":
			if t < GONE:
				j = floori(t * 10.0)
				if t > 0.25 and i % 3 == 0:
					j = -1
	if j < 0:
		if g != null:
			g.visible = false
		return
	var art = m.mgr.figure_of(SHADE)
	if art == null:
		return
	if g == null:
		g = Sprite2D.new()
		g.name = "his_shade"
		g.centered = false
		g.show_behind_parent = true
		if _bands == null:
			_bands = ShaderMaterial.new()
			_bands.shader = Shader.new()
			_bands.shader.code = BANDS
			_bands.set_shader_parameter("ink", ink_of(SHADE))
		g.material = _bands
		s.add_child(g)
		s.move_child(g, 0)
	art.keep_ms = KEEP_MS
	var f: Dictionary = art.frame(m.face.x, m.face.y, list, j, true)
	g.visible = true
	g.texture = f["tex"]
	g.offset = f["offset"]
	g.self_modulate = Color(1, 1, 1, a)
	# (where its feet would be: behind him, a little off the floor)
	_bands.set_shader_parameter("feet", s.get_global_transform().origin.y + (spun(Vector3(-52, -10, 24), m).y) * s.get_global_transform().get_scale().y)


# --- where a point of his own is on the screen, seen from the side he is painted from ---

const BF := preload("res://scripts/baked_figure.gd")
## (front, back, toward, frontL, sideL, backL, away, side: how far each is turned: src/art/facings_turn.ts EIGHT_VIEW)
const SPIN := [0.0, 90.0, -45.0, -90.0, -135.0, 180.0, 135.0, 45.0]


## (its pixels, half a game pixel)
static func spun(q: Vector3, m) -> Vector2:
	var a := deg_to_rad(SPIN[BF.eight_side(m.face.x, m.face.y)])
	var x := q.x * cos(a) - q.y * sin(a)
	var y := q.x * sin(a) + q.y * cos(a)
	var G := 0.8660254
	return Vector2(G * (x + y), G * 0.5 * (x - y) - q.z)


static var _bones := {}


static func bones(move: String) -> Array:
	if _bones.is_empty():
		_bones = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act3/wsboss_anew_bones.json"))
	return _bones.get(move, [])


# --- his entrance (boss_cines/wsboss.gd): the same scene on the greater pair, seen so much further off (tools/wsboss_anew_scene_bake.ts) ---

static func scene_dir() -> String:
	return "res://assets/ws_entrance_anew/" if WSBOSS_ANEW else "res://assets/ws_entrance/"


static func scene_big() -> float:
	return 1.17 if WSBOSS_ANEW else 1.0


# --- the pieces of his words and his melds, painted anew under today's names (tools/wsboss_anew_fx_bake.ts; ws_paint.gd _pic) ---

static var _things: Texture2D = null
static var _pics := {}


static func things() -> Texture2D:
	if _things == null:
		_things = load("res://assets/act3/wsboss_anew_things.png")
	return _things


static func pics() -> Dictionary:
	if _pics.is_empty():
		_pics = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act3/wsboss_anew_things.json"))
	return _pics


## What he may show next, held while he is near (monsters.gd): in the saddle his stand from the side he is seen from and the two beside it, his moves from the
## side he is seen from; his fall once he is low; on foot his stand, his blow, his rest, and his shade's.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y, true)[0]
	var foot: bool = m.h2 != null and not m.h2.in_saddle()
	var beside: Array = [here]
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		beside.append(m.art.side_of(f.x, f.y, true)[0])
	if foot:
		var sh = m.mgr.figure_of(SHADE)
		for l in ["foot", "hailstorm", "spent"]:
			for v in beside:
				m.art.want(l, v)
			sh.want(l, here)
		for v in beside:
			sh.want("foot", v)
		if m.life < m.max_life * 0.12:
			m.art.want("death", here)
			sh.want("death", here)
		return
	for v in beside:
		m.art.want("idle", v)
	var id: String = m.h2._id() if m.h2 != null else ""
	if id == "wsboss:charge" or id == "wsboss:wheel":
		# (it wheels right round: its next run is seen from the other side)
		var back: int = m.art.side_of(-m.face.x, -m.face.y, true)[0]
		for l in ["charge", "wheel", "winded"]:
			m.art.want(l, here)
			m.art.want(l, back)
	else:
		for l in ["charge", "gore", "stomp", "power", "flame", "frost", "lightning", "poison"]:
			m.art.want(l, here)
	if m.life < m.max_life * 0.6:
		m.art.want("fall", here)
		m.mgr.figure_of(SHADE).want("fall", here)
		m.art.want("foot", here)
