## IN SIGHT (the launch audit's hidden-fights, 14 Dec 2026; his art rulebook: “The hero and every warning stay in sight”): in the
## 23 boss films the hero was lost under the Carrion Queen for about a second at a time, and the small bosses (the Headsman, the
## Fleshmancer, the Physician, the Princess, the Prince) under a melee hero and his Whirlwind for most of their fights, their warnings
## with them. Two switches, both OFF until he has seen the pictures and said yes; each has a second way to show beside our pick:
##   HERO_WAY (`--herosight=0/1/2`): THE HERO UNDER A FIGURE IN FRONT OF HIM. 1 (our pick): his own outline, friend cyan, thin (one
##     game pixel), drawn through whatever stands in front of him, only where it covers him. 2: he is seen through it, the figure in
##     front thinned over him (his own picture drawn again over it at half strength, only where it covers him), the way a wall in front
##     of him is already seen through.
##   WARN_WAY (`--warnsight=0/1/2`): A BOSS AND HIS WARNINGS UNDER THE HERO AND HIS WHIRLWIND. Both ways: every warning's edge drawn
##     again over the figures and over the hero's blows (a thin line is all edge, so it is drawn whole; a filled ring or lane only its
##     rim), in its own colours. Then 1 (our pick): the boss's outline, the enemy's pink, two game pixels, drawn through the hero (where he stands
##     in front of the boss) and through his Whirlwind and his other blows, only where they cover the boss. 2: the boss seen through
##     them (his own picture drawn again over them at 85%).
## HOW: what is to be seen through is drawn a second time, off the screen, into pictures of the screen's size that hold only it (its
## MASK; SubViewports sharing the game's world, each keeping only its own visibility layer): the hero; the figures in front of him;
## the bosses; what covers a boss (the hero when he is in front of it, and the hero's blows' layer, fx.gd `_air`, where his Whirlwind is drawn, over the place's dark); the warnings
## (perils.gd and what it holds). The hero and the figures go into the masks as copies of their sprites (their own nodes draw their
## life bars and words, which must not be outlined); the copies are on the masks' layers only, never on the screen's. Then three
## passes over the screen read the masks at each dot: the hero's (under the hero's blows, z 40), the boss's and the warnings' (over
## them, z 53, fx.gd Z_AIR); each draws only where its subject is covered, so a figure in plain sight is drawn exactly as before.
extends Node2D

## (the switches: 0 off; 1 our pick; 2 the other way. Read from the command line by main.gd)
static var HERO_WAY := 0
static var WARN_WAY := 0

const FRIEND := Color("#22d0e0")  # friend cyan (fx_uniques.gd RISEN_CYAN's middle)
const ENEMY := Color("#ff4f8a")  # the enemy's pink (boss_shapes.gd PINK)

## (the masks' visibility layers: bit 1 is the screen's own)
const L_WARN := 2
const L_HERO := 4
const L_FRONT := 8
const L_BOSS := 16
const L_HCOVER := 32
const L_OVER := 64
const ALL := 0xFFFFF
## (a small boss: his picture's box at most this many times the hero's)
const SMALL := 4.0
## (how far round the hero his Whirlwind reaches on the screen, picture pixels: the warnings' pass's box)
const WHIRL_ROOM := 160.0

var hero
var monsters
var fx
var perils

## (what it costs, microseconds, summed while `timing`: the check's measure)
var timing := false
var cost_us := 0
var cost_frames := 0

var _vp := {}  # mask name -> SubViewport
var _hero_proxy: Sprite2D
var _proxies := {}  # monster instance id -> Sprite2D (its copy)
var _least := {}  # monster instance id -> the least box seen of it
var _hero_least := INF
var _pass_hero: Node2D
var _pass_boss: Node2D
var _pass_warn: Node2D

const SHADER := """
shader_type canvas_item;
uniform sampler2D subj : filter_nearest;
uniform sampler2D cover : filter_nearest;
uniform vec4 line : source_color = vec4(1.0);
uniform int mode = 1;
uniform float strength = 0.5;
uniform vec2 px = vec2(0.001);
uniform int reach = 2;
bool covered(vec2 q) {
	return texture(subj, q).a > 0.5 && texture(cover, q).a > 0.1;
}
void fragment() {
	vec2 uv = SCREEN_UV;
	vec4 s = texture(subj, uv);
	if (mode == 3) {
		// (a warning's edge: a dot of it with a dot within two of it that is not of it; a thin line is all edge)
		if (s.a < 0.2) { discard; }
		bool edge = false;
		for (int i = -2; i <= 2; i++) {
			for (int j = -2; j <= 2; j++) {
				if (texture(subj, uv + vec2(float(i), float(j)) * px).a < 0.2) { edge = true; }
			}
		}
		if (!edge) { discard; }
		COLOR = vec4(s.rgb / max(s.a, 0.001), clamp(s.a * 1.25, 0.0, 1.0));
	} else if (mode == 1) {
		// (the outline: a dot just outside the subject, with a dot of it within one game pixel that is covered)
		if (s.a > 0.5) { discard; }
		bool hit = false;
		for (int i = -4; i <= 4; i++) {
			for (int j = -4; j <= 4; j++) {
				if (i * i + j * j <= reach * reach && covered(uv + vec2(float(i), float(j)) * px)) { hit = true; }
			}
		}
		if (!hit) { discard; }
		COLOR = line;
	} else {
		// (seen through: the subject's own picture again, where it is covered, at `strength`)
		if (!covered(uv)) { discard; }
		COLOR = vec4(s.rgb / max(s.a, 0.001), strength);
	}
}
"""


## (the switches, from the command line: `--herosight=0/1/2`, `--warnsight=0/1/2`)
static func read_args() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--herosight="):
			HERO_WAY = int(a.get_slice("=", 1))
		elif a.begins_with("--warnsight="):
			WARN_WAY = int(a.get_slice("=", 1))


static func on() -> bool:
	return HERO_WAY > 0 or WARN_WAY > 0


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	process_priority = 1000
	visibility_layer = ALL
	# (the parents of all that goes into a mask must share its layer; they draw nothing of their own)
	var p := get_parent()
	while p is CanvasItem:
		p.visibility_layer = ALL
		p = p.get_parent()
	# (the screen draws none of the masks' layers: their copies are for the masks only)
	get_viewport().canvas_cull_mask &= ~(L_WARN | L_HERO | L_FRONT | L_BOSS | L_HCOVER | L_OVER)
	for k in ["warn", "hero", "front", "boss", "bcover"]:
		var v := SubViewport.new()
		v.world_2d = get_viewport().world_2d
		v.transparent_bg = true
		v.disable_3d = true
		v.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		v.canvas_cull_mask = {"warn": L_WARN, "hero": L_HERO, "front": L_FRONT, "boss": L_BOSS, "bcover": L_HCOVER | L_OVER}[k]
		add_child(v)
		_vp[k] = v
	_hero_proxy = _proxy()
	_pass_hero = _pass(40, "hero", "front", FRIEND, 1 if HERO_WAY == 1 else 2, 0.5)
	_pass_boss = _pass(53, "boss", "bcover", ENEMY, 1 if WARN_WAY == 1 else 2, 0.85)
	# (the boss's outline two game pixels wide: his own edge is dark pink already, and one pixel more of it is not seen)
	(_pass_boss.material as ShaderMaterial).set_shader_parameter("reach", 4)
	_pass_warn = _pass(53, "warn", "warn", Color.WHITE, 3, 1.0)
	_pass_hero.visible = HERO_WAY > 0
	_pass_boss.visible = WARN_WAY > 0
	_pass_warn.visible = WARN_WAY > 0
	# (the hero's blows' layer drawn on its own: its parent fx.gd draws what lies under the figures, which is no cover)
	if WARN_WAY > 0 and fx != null and fx.get("_air") != null:
		fx._air.top_level = true
		fx._air.visibility_layer = 1 | L_OVER
	if WARN_WAY > 0 and perils != null:
		perils.visibility_layer = 1 | L_WARN


## A copy of a sprite, on no layer of the screen's: set to a mask's layer as it is wanted.
func _proxy() -> Sprite2D:
	var s := Sprite2D.new()
	s.visibility_layer = 0
	add_child(s)
	return s


func _pass(z: int, subj: String, cover: String, col: Color, mode: int, strength: float) -> Node2D:
	var n := Node2D.new()
	n.z_index = z
	n.visibility_layer = 1
	var m := ShaderMaterial.new()
	var sh := Shader.new()
	sh.code = SHADER
	m.shader = sh
	m.set_shader_parameter("subj", _vp[subj].get_texture())
	m.set_shader_parameter("cover", _vp[cover].get_texture())
	m.set_shader_parameter("line", col)
	m.set_shader_parameter("mode", mode)
	m.set_shader_parameter("strength", strength)
	n.material = m
	n.draw.connect(func() -> void: _cover_screen(n))
	add_child(n)
	return n


## (a pass is drawn only over its boxes, in the world: the hero's, each small boss's, the warnings' round the hero and his
## Whirlwind; a shader that reads dots round each dot is dear on a phone, so as few dots as can be. `boxes` laid each frame)
var _boxes := {}  # pass -> Array[Rect2]


func _cover_screen(n: Node2D) -> void:
	for r in _boxes.get(n, []):
		n.draw_rect(r, Color.WHITE)


## (a sprite's box in the world, grown by `by` on every side)
static func _box(s: Sprite2D, by: float) -> Rect2:
	var r := s.get_rect()
	var xf := s.global_transform
	var a := xf * r.position
	var c := xf * (r.position + r.size)
	return Rect2(Vector2(minf(a.x, c.x), minf(a.y, c.y)), (c - a).abs()).grow(by)


## (a copy made like its sprite: the same picture, the same place on the screen)
static func _copy(to: Sprite2D, from: Sprite2D) -> void:
	to.texture = from.texture
	to.centered = from.centered
	to.offset = from.offset
	to.flip_h = from.flip_h
	to.flip_v = from.flip_v
	to.hframes = from.hframes
	to.vframes = from.vframes
	to.frame = from.frame
	to.region_enabled = from.region_enabled
	to.region_rect = from.region_rect
	to.global_transform = from.global_transform
	to.visible = from.is_visible_in_tree() and from.texture != null


## (a sprite's box on the screen, square game pixels)
static func _area(s: Sprite2D) -> float:
	if s.texture == null:
		return 0.0
	var r := s.get_rect()
	var sc := s.global_transform.get_scale().abs()
	return r.size.x * sc.x * r.size.y * sc.y


func _process(_dt: float) -> void:
	var t0 := Time.get_ticks_usec()
	var vp := get_viewport()
	var size := Vector2i(vp.get_visible_rect().size)
	for k in _vp:
		var v: SubViewport = _vp[k]
		if v.size != size:
			v.size = size
		v.canvas_transform = vp.canvas_transform
	var px := Vector2(1.0 / maxf(1.0, size.x), 1.0 / maxf(1.0, size.y))
	for n in [_pass_hero, _pass_boss, _pass_warn]:
		(n.material as ShaderMaterial).set_shader_parameter("px", px)
		n.queue_redraw()
	var hs: Sprite2D = hero.get("_sprite") if hero != null and is_instance_valid(hero) else null
	if hs != null:
		_copy(_hero_proxy, hs)
		if _hero_proxy.visible:
			_hero_least = minf(_hero_least, _area(_hero_proxy))
	var hy: float = hero.global_position.y if hs != null else INF
	var hero_front_of_boss := false
	var seen := {}
	if monsters != null and is_instance_valid(monsters):
		for m in monsters.list:
			if not is_instance_valid(m) or m.get("_sprite") == null:
				continue
			var id: int = m.get_instance_id()
			seen[id] = true
			if not _proxies.has(id):
				_proxies[id] = _proxy()
			var s: Sprite2D = _proxies[id]
			_copy(s, m._sprite)
			var layer := 0
			# (in front of the hero: drawn after him, stands.gd's y-sort)
			if HERO_WAY > 0 and m.global_position.y > hy:
				layer |= L_FRONT
			# (only a SMALL boss: one whose picture is at most SMALL times the hero's; a great one is not lost under him)
			# (judged by the least box seen of each, his standing picture, as a blow's picture is wider than he is)
			if s.visible:
				_least[id] = minf(float(_least.get(id, INF)), _area(s))
			if WARN_WAY > 0 and m.boss and not m.dead and float(_least.get(id, INF)) <= SMALL * _hero_least:
				layer |= L_BOSS
				if hy > m.global_position.y:
					hero_front_of_boss = true
			s.visibility_layer = layer
	for id in _proxies.keys():
		if not seen.has(id):
			_proxies[id].queue_free()
			_proxies.erase(id)
			_least.erase(id)
	_hero_proxy.visibility_layer = (L_HERO if HERO_WAY > 0 else 0) | (L_HCOVER if hero_front_of_boss else 0)
	if WARN_WAY > 0 and perils != null and is_instance_valid(perils):
		for c in perils.get_children():
			if c is CanvasItem:
				c.visibility_layer = 1 | L_WARN
	# (the passes' boxes: the hero's; each small boss's; the warnings' round the hero, wide enough for his Whirlwind)
	var hb: Array = []
	var wb: Array = []
	if _hero_proxy.visible:
		hb.append(_box(_hero_proxy, 8.0))
		wb.append(_box(_hero_proxy, WHIRL_ROOM))
	var bb: Array = []
	for id in _proxies:
		var p: Sprite2D = _proxies[id]
		if p.visible and p.visibility_layer & L_BOSS:
			bb.append(_box(p, 12.0))
			wb.append(_box(p, 8.0))
	_boxes[_pass_hero] = hb
	_boxes[_pass_boss] = bb
	_boxes[_pass_warn] = wb
	if timing:
		cost_us += Time.get_ticks_usec() - t0
		cost_frames += 1


## (each pass and its mask shown or hidden at once: the check's before and after in one frame)
func show_ways(on: bool) -> void:
	_pass_hero.visible = on and HERO_WAY > 0
	_pass_boss.visible = on and WARN_WAY > 0
	_pass_warn.visible = on and WARN_WAY > 0


## (the check's: both switches set at once, the passes' ways with them; 0, 0 hides all and stops the masks, as when it is off)
func set_ways(h: int, w: int) -> void:
	HERO_WAY = h
	WARN_WAY = w
	(_pass_hero.material as ShaderMaterial).set_shader_parameter("mode", 1 if h == 1 else 2)
	(_pass_boss.material as ShaderMaterial).set_shader_parameter("mode", 1 if w == 1 else 2)
	_pass_hero.visible = h > 0
	_pass_boss.visible = w > 0
	_pass_warn.visible = w > 0
	for k in _vp:
		_vp[k].render_target_update_mode = SubViewport.UPDATE_ALWAYS if h > 0 or w > 0 else SubViewport.UPDATE_DISABLED


## (the check's: how much of a subject is covered, from its masks as last drawn: [dots of it, dots of it covered])
func covered(subj: String, cover: String) -> Vector2i:
	var a: Image = _vp[subj].get_texture().get_image()
	var b: Image = _vp[cover].get_texture().get_image()
	if a == null or b == null:
		return Vector2i.ZERO
	var n := 0
	var c := 0
	var w := a.get_width()
	var h := a.get_height()
	for y in range(0, h, 2):
		for x in range(0, w, 2):
			if a.get_pixel(x, y).a > 0.5:
				n += 1
				if b.get_pixel(x, y).a > 0.1:
					c += 1
	return Vector2i(n, c)


## (the check's: how many dots of the warnings' mask are drawn, a quarter of them looked at)
func warn_dots() -> int:
	var a: Image = _vp["warn"].get_texture().get_image()
	if a == null:
		return 0
	var n := 0
	for y in range(0, a.get_height(), 2):
		for x in range(0, a.get_width(), 2):
			if a.get_pixel(x, y).a > 0.2:
				n += 1
	return n
