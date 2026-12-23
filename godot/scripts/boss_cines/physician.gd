## THE PHYSICIAN'S ENTRANCE (floor 14), for boss_cine.gd: THE NEXT BED (its art: src/art/physician_next.ts and physician_beds.ts, baked by
## tools/bake_physician_next.ts). Behind PHYSICIAN_INTRO, off: `--physicianintro=1`.
## HE WAITS in the middle of his theatre (`wait`), bent over a man on a table, the wrist in his fingers, his watch up, the one lamp over them.
##   HE COUNTS, and does not look up. The sheet over the face.
##   THE LAMP DRAGGED OVER: hooked by its chain with his cane, off the dead man, over the floor and the hero, to the other table: his floor's
##   own, where it always stands, and it hangs over it as it hangs in his fight. Empty, its straps open.
##   His beak to the hero, the cane at the table: "Hold still. This won't hurt."
## THE MOVING LIGHT IS THE SCENE: the place's own dark is drawn down (look.gd `_dark`) and cut only where the lamp is; whoever stands there is
## drawn again over it, lit from where the lamp is (LIT), and throws a shadow away from it (Scene._shade).
## IT TOUCHES NOBODY, and stands nothing in anyone's way: the dead man's table is the scene's alone and goes in the dark as his fight begins.
extends RefCounted

static var PHYSICIAN_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const DIR := "res://assets/monsters"
const LINE := "Hold still. This won't hurt."

## (the sheet; the cane on the chain; the lamp half way; at rest over the other table; his line; the fight)
const SHEET := 1.9
const TAKE := 3.6
const MID := 4.3
const REST := 5.1
const SAY := 5.7
const OVER := 8.6

const ENTRANCE := {
	"switch": "PHYSICIAN_INTRO",
	"wait": {"at": "at_work", "clip": "idle"},
	"at_once": true,
	"meet": 7.5,
	"walk": {"to": "mark", "until": TAKE - 0.4},
	"cam": "cam",
	"long": OVER,
	"breath": 1.5,
	"no_ring": true, "no_shadow": true, "no_roar": true,
	"zoom": 1.0, "ease": 7.0, "line_gap": 90,
	"beats": [
		{"t": TAKE, "do": "clip", "clip": "drags"},
		{"t": REST, "do": "clip", "clip": "points"},
		{"t": SAY, "do": "own", "fn": "his_line", "secs": 2.4, "says": true},
		{"t": SAY + 0.6, "do": "name", "secs": 2.6, "at": 0.8},
	],
}

## THE FLOOR'S OWN TABLE and its lamp, one picture of the place's look (game pixels, look.gd), and the lamp's glow over it.
const TABLE := Vector2(-2056, 1764)
const TABLE_GLOW := Vector2(-2056, 1740)
## FROM IT, picture pixels: the dead man's table; the hero's mark, and the way there round the tables.
const DEAD := Vector2(-190, 0)
const MARK := Vector2(-76, 16)
const ROUND := Vector2(-62, -26)
## The lamp's height over the floor, where its chain takes it: over the dead man, half way, and over the empty table; its mouth under that.
const UP := [88.0, 66.0, 76.0]
const MOUTH := 12.0


static func scene_of(m):
	return m.get_meta("physician_scene") if m.has_meta("physician_scene") and is_instance_valid(m.get_meta("physician_scene")) else null


## AT HIS WORK, from the moment his floor is laid (boss_cine.gd wait).
static func at_work(m) -> Dictionary:
	if m.mgr == null or m.mgr.map == null or int(m.mgr.map.depth) != 14 or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null \
			or not FileAccess.file_exists(DIR + "/physician_next.json"):
		return {}
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/physician_next.json"))
	var sc := Scene.new()
	sc.m = m
	sc.look = m.mgr.main.look
	sc.pics = data["pics"]
	sc.own_art = m.art
	sc.art = BakedFigure.new(DIR, "physician_next", data["info"], false, false)
	sc.at = TABLE * 2.0 + DEAD + Vector2(sc.pics["stands"][0], sc.pics["stands"][1])
	m.art = sc.art
	m.set_meta("physician_scene", sc)
	m.mgr.add_child(sc)
	return {"at": Iso.to_world(sc.at), "face": Vector2(-1, 1).normalized()}


## (round behind the tables, then down between them)
static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	var via: Vector2 = Iso.to_world(TABLE * 2.0 + ROUND)
	if sc != null and not sc.rounded and c.hero.world.distance_to(via) > 0.35:
		return via
	if sc != null:
		sc.rounded = true
	return Iso.to_world(TABLE * 2.0 + MARK)


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA: on the two of them and the lamp; then as near, both tables in it, still.
static func cam(_c, V: Vector2) -> Dictionary:
	var k := minf(V.x / 1266.0, V.y / 585.0)
	return {"at": TABLE * 2.0 + Vector2(-94, -41), "zoom": 3.5 * k}


## HIS LINE beside his hat, over the light: the slip's corner so far from his place on the floor, game pixels.
const LINE_AT := Vector2(11, -49)


static func his_line(c, b: Dictionary) -> void:
	c.m.call_line(LINE, float(b["secs"]))
	var w: float = load("res://scripts/monster.gd").PF.width(LINE) + 10.0
	c.m._say_kept = {"frame": c.m._said_frame, "at": {"x": LINE_AT.x + w / 2.0, "y": LINE_AT.y + 7.0, "tail": false, "put": true}}


## A figure's picture lit by the lamp: `lamp`, where its mouth is from the figure's feet (picture pixels, y down) and how far before it (z).
## The side of it toward the lamp is light, the far side dark, worked out from its own outline; over the lamp's mouth its shade is in the way.
const LIT := """shader_type canvas_item;
render_mode unshaded;
uniform vec3 lamp;
uniform vec4 part;
uniform float power = 1.0;
uniform float base = 0.13;
uniform float over = 0.12;
uniform float edge = 0.3;
uniform float reach = 78.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float there(sampler2D tex, vec2 uv, vec2 px) {
	vec2 q = uv / px;
	return (q.x < part.x || q.y < part.y || q.x >= part.x + part.z || q.y >= part.y + part.w) ? 0.0 : step(0.5, texture(tex, uv).a);
}
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 p = floor(at) + 0.5;
	vec2 d = lamp.xy - p;
	float far = length(vec3(d, lamp.z));
	vec2 to = normalize(d + vec2(0.001));
	// (how much of the figure stands between here and the lamp's side of it)
	float in_way = 0.0;
	for (int i = 0; i < 4; i++) { in_way += there(TEXTURE, UV + to * (2.0 + 3.0 * float(i)) * TEXTURE_PIXEL_SIZE, TEXTURE_PIXEL_SIZE); }
	float flat_on = clamp(0.35 + lamp.z / 60.0, 0.15, 0.8);
	float side = mix(1.0 - in_way / 4.0, 1.0, flat_on);
	// (the shade's shadow: what is over the mouth, the higher the further from it)
	float under = smoothstep(-14.0, 6.0, p.y - lamp.y + abs(d.x) * 0.12);
	float l = side * mix(over, 1.0, under) * clamp(1.75 - far / reach, 0.0, 1.35) * power;
	l = floor(l * 7.0 + 0.5) / 7.0;
	float rim = (1.0 - there(TEXTURE, UV + to * 1.0 * TEXTURE_PIXEL_SIZE, TEXTURE_PIXEL_SIZE)) * clamp(1.9 - far / reach, 0.0, 1.0) * mix(max(over, 0.3), 1.0, under) * power;
	vec3 warm = vec3(1.02, 1.08, 0.84);
	COLOR = vec4(c.rgb * (vec3(0.7, 0.95, 0.9) * base + warm * l) + vec3(0.62, 0.7, 0.42) * rim * edge, c.a);
}"""

## The floor under the lamp: its pool, broken at its edge into dots, blades of it dark between; laid as the floor lies (twice as wide as deep).
const POOL := """shader_type canvas_item;
render_mode unshaded, blend_add;
uniform float a = 1.0;
uniform float turn = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float h(float n) { return fract(sin(n * 91.7) * 437.5); }
void fragment() {
	ivec2 q = ivec2(floor(at));
	vec2 p = (vec2(q) + 0.5) / vec2(150.0, 75.0);
	float r = length(p);
	float g = atan(p.y, p.x) / 6.28318 * 26.0 + turn;
	float blade = mix(h(mod(floor(g), 26.0)), h(mod(floor(g) + 1.0, 26.0)), smoothstep(0.6, 1.0, fract(g)));
	// (each blade of it as long as it is, thinning to its end in dots)
	float v = clamp(1.0 - r / (0.66 + 0.34 * blade), 0.0, 1.0);
	float bayer = (float((q.x & 1) * 2 + ((q.x ^ q.y) & 1)) + 0.5) / 4.0;
	v = floor(sqrt(v) * 5.0 + bayer) / 5.0;
	COLOR = vec4(vec3(0.8, 0.9, 0.55) * v * 0.24, a);
}"""

## The lit air under its mouth, in dots that thin outward.
const HALO := """shader_type canvas_item;
render_mode unshaded, blend_add;
uniform float a = 1.0;
uniform float mid = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	ivec2 q = ivec2(floor(at - vec2(0.0, mid)));
	vec2 p = (vec2(q) + 0.5) / vec2(32.0, 22.0);
	// (a cone, from the width of the mouth out)
	float down = (p.y + 0.1) * 22.0;
	float wide = 8.0 + down * 1.15;
	float in_ = down < 0.0 ? 0.0 : clamp((wide - abs(p.x) * 32.0) / 5.0, 0.0, 1.0);
	float bayer = (float((q.x & 1) * 2 + ((q.x ^ q.y) & 1)) + 0.5) / 4.0;
	float v = floor(pow(clamp(1.0 - p.y, 0.0, 1.0), 1.5) * in_ * 5.0 + bayer) / 5.0;
	COLOR = vec4(vec3(0.95, 1.0, 0.68) * v * 0.5, a);
}"""

const SHADE := """shader_type canvas_item;
render_mode unshaded;
uniform float a = 0.8;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() { COLOR = vec4(0.012, 0.02, 0.02, step(0.5, texture(TEXTURE, UV).a) * a * clamp(1.25 + at.y / 130.0, 0.35, 1.0)); }"""


## THE SCENE'S OWN THINGS, by its clock; and all of it given back at its end or cut short.
class Scene extends Node:
	var m
	var look
	var at: Vector2
	var art
	var own_art
	var pics: Dictionary
	var rounded := false
	var _table_item = null
	var _table_glow = null
	var _root: Node2D
	var _floor: Node2D
	var _pool: Sprite2D
	var _stand: Node2D
	var _figs := {}
	var _shades := {}
	var _chain: Node2D
	var _halo: Sprite2D
	var _boards: Node2D
	var _tails: Array = []
	var _pool_was = null
	var _dark_k := 0.0
	## (the lamp: the floor point under it and its height; where the chain is caught, or INF)
	var lamp := Vector2.ZERO
	var up := 97.0
	var caught := Vector2.INF

	func _ready() -> void:
		process_priority = 50

	func _own():
		return load("res://scripts/boss_cines/physician.gd")

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead or m.cine == null or not is_instance_valid(look):
			_end()
			return
		var hero = m.mgr.hero
		if hero == null or not is_instance_valid(hero):
			return
		if _root == null:
			if look._dark == null or look._s_node.is_empty():
				return
			_make()
		var c = m.cine
		var t: float = -1.0 if c.waiting else float(c.t)
		if t >= OVER - 0.001:
			_end()
			return
		if not c.waiting:
			m.mgr._far_for[own_art.name] = 0.0
			own_art.fetch()
			own_art.collect()
			if m.mgr.main.guide != null:
				m.mgr.main.guide.gesture = {}
		# (the theatre goes dark round them as he is come near)
		var want: float = clampf((12.0 - hero.world.distance_to(m.world)) / 4.0, 0.0, 1.0) if t < 0.0 else 1.0
		_dark_k = move_toward(_dark_k, want, dt * 2.0)
		_dark(_dark_k)
		_lamp_at(t)
		_draw_all(t, hero)

	# --- the lamp ---

	func _lamp_at(t: float) -> void:
		var O: Vector2 = TABLE * 2.0
		var A := O + DEAD + Vector2(-47, 2)
		var H := O + Vector2(-102, 2)
		var k := 0.0
		caught = Vector2.INF
		if t < TAKE:
			lamp = A
			up = UP[0]
		elif t < MID:
			k = pow((t - TAKE) / (MID - TAKE), 1.5)
			lamp = A.lerp(H, k)
			up = lerpf(UP[0], UP[1], k)
		else:
			k = _own()._e(MID, REST, t)
			lamp = H.lerp(O, k)
			up = lerpf(UP[1], UP[2], k)
		if str(m._list) == "drags" and t < MID + 0.12:
			caught = at + Vector2(pics["cane"][0], pics["cane"][1])

	func mouth() -> Vector2:
		return lamp - Vector2(0, up - MOUTH)

	# --- the place's own dark, its table and its lamp ---

	func _dark(k: float) -> void:
		var q: ShaderMaterial = look._dark.material
		if _pool_was == null:
			_pool_was = q.get_shader_parameter("pool")
		q.set_shader_parameter("dark_a", lerpf(0.8, 1.32, k))
		q.set_shader_parameter("pool", maxf(1.0, float(_pool_was) * (1.0 - k)))
		look.spot(lamp / 2.0, 74.0, 0.93)

	func _own_table(there: bool) -> void:
		if _table_item != null and is_instance_valid(_table_item):
			_table_item.set_meta("hid", not there)
			_table_item.visible = there and not _table_item.get_meta("fog", false)
		if _table_glow != null and is_instance_valid(_table_glow):
			_table_glow.visible = there and not _table_glow.get_meta("fog", false)

	func _make() -> void:
		var items: Array = look.data["items"]
		for i in mini(items.size(), look._s_node.size()):
			if look._s_node[i] != null and not items[i].has("g") and Vector2(items[i]["x"], items[i]["y"]).distance_to(TABLE) < 0.8:
				_table_item = look._s_node[i]
		for g in look._glow_nodes:
			if g.position.distance_to(TABLE_GLOW * 2.0) < 2.0:
				_table_glow = g
		_own_table(false)
		_root = Node2D.new()
		# (over the place's dark, under his line)
		_root.z_index = 51
		m.mgr.add_child(_root)
		_floor = Node2D.new()
		_root.add_child(_floor)
		_pool = Sprite2D.new()
		_pool.texture = _blank(300, 150)
		_pool.material = _mat(POOL)
		_floor.add_child(_pool)
		_stand = Node2D.new()
		_stand.y_sort_enabled = true
		_root.add_child(_stand)
		var O: Vector2 = TABLE * 2.0
		_put("him", at)
		_put("dead", O + DEAD, "held")
		_put("arm", O + DEAD + Vector2(0, 0.5), "arm")
		# (its picture's point is his place on the floor; it is only laid after the dead man's)
		_figs["arm"].offset += at - _figs["arm"].position
		_put("hero", O + MARK)
		_put("empty", O, "empty")
		_put("lamp", O, "lamp")
		_figs["lamp"].material = null
		_figs["lamp"].modulate = Color(1.32, 1.3, 1.2)
		_halo = Sprite2D.new()
		_halo.texture = _blank(64, 44)
		_halo.scale = Vector2(1.5, 1.5)
		_halo.material = _mat(HALO)
		_stand.add_child(_halo)
		for k in ["him", "hero"]:
			var s := Sprite2D.new()
			s.centered = false
			s.material = _mat(SHADE)
			_floor.add_child(s)
			_shades[k] = s
		var board := Node2D.new()
		board.draw.connect(_shade.bind(board))
		_floor.add_child(board)
		_boards = board
		for front in [false, true]:
			var n := Node2D.new()
			n.draw.connect(func() -> void:
				var h = m.mgr.hero
				h.tails.draw_on(n, 0.0, -h._lift, front, 2.0, n.get_meta("mod", Color.WHITE)))
			n.show_behind_parent = not front
			_figs["hero"].add_child(n)
			_tails.append(n)
		_chain = Node2D.new()
		_chain.draw.connect(_links)
		_stand.add_child(_chain)

	func _blank(w: int, h: int) -> Texture2D:
		var t := PlaceholderTexture2D.new()
		t.size = Vector2(w, h)
		return t

	func _mat(code: String) -> ShaderMaterial:
		var sh := Shader.new()
		sh.code = code
		var q := ShaderMaterial.new()
		q.shader = sh
		return q

	func _put(k: String, p: Vector2, pic := "") -> void:
		var s := Sprite2D.new()
		s.centered = false
		s.position = p
		s.material = _mat(LIT)
		_stand.add_child(s)
		_figs[k] = s
		if pic != "":
			_pic(s, pic)

	## One of the scene's pictures on `s`, its point at the sprite's place.
	func _pic(s: Sprite2D, name: String, lift := 0.0) -> void:
		var f: Array = art._frames[int(pics[name])]
		var p: Dictionary = art._parts[int(f[5])]
		var k := int(f[0])
		if art.sheets[k] == null:
			art.sheets[k] = load(art._paths[k])
		s.texture = art.sheets[k]
		s.region_enabled = true
		s.region_rect = Rect2(f[1], f[2], f[3], f[4])
		s.offset = -Vector2(p["ax"], p["ay"]) * float(p.get("density", 1)) - Vector2(0, lift)

	## As another sprite is this frame.
	func _as(o: Sprite2D, s: Sprite2D) -> void:
		o.visible = s.visible and s.texture != null
		o.texture = s.texture
		o.centered = s.centered
		o.offset = s.offset + s.position
		o.region_enabled = s.region_enabled
		o.region_rect = s.region_rect
		o.flip_h = s.flip_h

	func _light(s: Sprite2D, power := 1.0) -> void:
		var q: ShaderMaterial = s.material
		var L := mouth() - s.position
		q.set_shader_parameter("lamp", Vector3(L.x, L.y - (lamp.y - s.position.y) , (lamp.y - s.position.y) * 2.0))
		var r := s.region_rect if s.region_enabled else Rect2(Vector2.ZERO, s.texture.get_size() if s.texture != null else Vector2.ONE)
		if s.texture is AtlasTexture:
			r = (s.texture as AtlasTexture).region
		q.set_shader_parameter("part", Vector4(r.position.x, r.position.y, r.size.x, r.size.y))
		q.set_shader_parameter("power", power)

	func _draw_all(t: float, hero) -> void:
		_figs["him"].position = m.position
		_as(_figs["him"], m._sprite)
		_figs["hero"].position = hero.position
		_as(_figs["hero"], hero._sprite)
		_pic(_figs["dead"], "covered" if t >= SHEET else "held")
		_figs["arm"].visible = t < SHEET
		_figs["lamp"].position = lamp
		_pic(_figs["lamp"], "lamp", up)
		for k in ["him", "dead", "arm", "hero", "empty"]:
			_light(_figs[k], 0.95 if k == "hero" else 1.45 if k == "dead" else 1.0)
		# (he is the one to be seen, black as he is: the light finds him from further off, and over its shade)
		for k in ["him", "arm"]:
			_figs[k].material.set_shader_parameter("reach", 125.0)
			_figs[k].material.set_shader_parameter("over", 0.55)
			_figs[k].material.set_shader_parameter("power", 1.5)
			_figs[k].material.set_shader_parameter("base", 0.3)
			_figs[k].material.set_shader_parameter("edge", 0.36)
		_figs["dead"].material.set_shader_parameter("reach", 92.0)
		_figs["hero"].material.set_shader_parameter("base", 0.22)
		var near := clampf(1.6 - hero.position.distance_to(lamp) / 90.0, 0.12, 1.0)
		for n in _tails:
			n.set_meta("mod", Color(near, near, near * 0.92, 1.0))
			n.queue_redraw()
		_pool.position = lamp
		_pool.material.set_shader_parameter("turn", lamp.x / 60.0)
		_pool.material.set_shader_parameter("a", _dark_k)
		for k in _shades:
			_shadow(_shades[k], _figs[k])
		_boards.queue_redraw()
		_chain.position = lamp + Vector2(0, 0.3)
		# (behind the shade, as low as its mouth)
		_halo.position = lamp - Vector2(0, 1)
		_halo.offset = Vector2(0, (1.0 - up + MOUTH) / 1.5)
		_halo.material.set_shader_parameter("a", _dark_k)
		_halo.material.set_shader_parameter("mid", _halo.offset.y)
		_chain.queue_redraw()

	# --- the shadows, away from the lamp ---

	func _away(p: Vector2) -> Array:
		var v := (p - lamp) * Vector2(1, 2)
		var far := v.length()
		return [v / maxf(far, 0.01), far]

	func _shadow(o: Sprite2D, s: Sprite2D) -> void:
		o.visible = s.visible
		o.texture = s.texture
		o.offset = s.offset
		o.region_enabled = s.region_enabled
		o.region_rect = s.region_rect
		var w := _away(s.position)
		var u: Vector2 = w[0]
		var k := clampf(float(w[1]) / maxf(20.0, up - MOUTH - 45.0), 0.1, 2.4)
		var side := Vector2(-u.y, u.x)
		if side.x < 0.0:
			side = -side
		# (never thinner than a body is)
		side = (side + Vector2(0.35, 0.0)).normalized()
		o.transform = Transform2D(Vector2(side.x, side.y * 0.5), -Vector2(u.x, u.y * 0.5) * k, s.position)

	## The tables': the board's four corners thrown out on the floor.
	func _shade(on: Node2D) -> void:
		for k in ["dead", "empty"]:
			var c: Vector2 = _figs[k].position
			# (dark in its middle, half dark round it)
			for w: float in [1.12, 0.94]:
				var foot := PackedVector2Array()
				for q: Vector2 in [Vector2(-30, -12), Vector2(30, -12), Vector2(30, 12), Vector2(-30, 12)]:
					var p: Vector2 = c + Vector2((q.x - q.y) * 0.8, (q.x + q.y) * 0.4) * w
					foot.append(p)
					foot.append(p + (p - lamp) * (24.0 * w / maxf(20.0, up - MOUTH - 24.0)))
				# (its last point is its first again)
				var hull := Geometry2D.convex_hull(foot)
				if hull.size() > 3:
					hull.remove_at(hull.size() - 1)
					on.draw_colored_polygon(hull, Color(0.012, 0.02, 0.02, 0.5))

	# --- the chain ---

	func _links() -> void:
		var top := Vector2(0, -up)
		var o: Vector2 = _chain.position
		if caught != Vector2.INF:
			var q := caught - o
			_run(top, q)
			_run(q, q + Vector2(26, -120))
		else:
			_run(top, top + Vector2(0, -150))

	func _run(a: Vector2, b: Vector2) -> void:
		var n := int(a.distance_to(b) / 3.0)
		for i in n:
			var p := a.lerp(b, float(i) / n).floor()
			# (iron, lit near the lamp)
			var l := clampf(1.0 - p.distance_to(Vector2(0, -up)) / 90.0, 0.25, 1.0)
			_chain.draw_rect(Rect2(p, Vector2(2, 2) if i % 2 == 0 else Vector2(1, 2)), Color(0.5 * l, 0.52 * l, 0.5 * l))

	# --- all of it given back ---

	func _end() -> void:
		if is_instance_valid(look) and look._dark != null and _pool_was != null:
			look._dark.material.set_shader_parameter("dark_a", 0.8)
			look._dark.material.set_shader_parameter("pool", _pool_was)
		_own_table(true)
		if _root != null and is_instance_valid(_root):
			_root.queue_free()
		_root = null
		if is_instance_valid(m):
			if m.art == art:
				m.art = own_art
				m._list = ""
				m._set_list("idle", true)
				m._show()
			if m.has_meta("physician_scene"):
				m.remove_meta("physician_scene")
		set_process(false)
		queue_free()
