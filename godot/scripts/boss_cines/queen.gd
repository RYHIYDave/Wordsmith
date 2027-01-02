## THE CARRION QUEEN'S ENTRANCE (floor 7), for boss_cine.gd: HER SHADOW FIRST (its art: src/art/queen_scene.ts, carrion_queen2_entrance.ts
## and queen_perch.ts, baked by tools/bake_queen_entrance.ts). QUEEN_INTRO, on: `--queenintro=0` for a run without.
## HER PERCH IS EMPTY as you come (`wait`): from the moment the floor is laid she is not there to be seen, the place's nest and bones alone.
## No gate: it begins as the hero comes within `meet` tiles of her perch (doors.gd), and he walks the few steps to before it (`walk`).
##   HER SHADOW comes up from behind him, over him and all that stands, up the mountain's shelf and down its face, and off over the drop, one
##   beat of her wings in it; the light goes with it. THE FEATHER turns down through the air and lies before him. Quiet.
##   SHE COMES DOWN out of the top of the picture onto her perch: the rock cracks, stone breaks off the edge and is heard falling a good while
##   after; her wings at their full spread, held; two great slow beats that drive the dust past us; she folds forward to him; SHE SCREAMS, the
##   rings of the cult's fire of her fight's own call going out from her; her name; and she stands as her fight has her.
## IT TOUCHES NOBODY. What of the place stood across her legs is put out of sight under the dust, and is back, and the cracks gone, before the
## fight begins: her ground is the same ground as before.
## HER PICTURES HERE ARE FIGURES OF THEIR OWN (queen_entrance_front, _frontL, _props), as the Chained One's are: her fight's files not touched.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

static var QUEEN_INTRO: bool = preload("res://scripts/late_flags.gd").of("boss_cines/queen", "QUEEN_INTRO", true)

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const BG := preload("res://scripts/act1/boss_ground.gd")
const T := preload("res://scripts/queen_entrance_times.gd")
const DIR := "res://assets/monsters"
const LINE := "SKRAAAAA!"
## (SHE PAINTED ANEW, off: the same scene and times, her new figure: act1/queen_anew.gd)
const Anew := preload("res://scripts/act1/queen_anew.gd")

## (her shadow's passing; the feather's fall; when she comes in at the top of the picture)
const SHADE := [0.1, 1.55]
const FALL := [1.4, 2.4]
const DROP := 2.85
const HIT := DROP + T.LAND
const CRY := DROP + T.SCREAM
const OVER := DROP + T.LONG

const ENTRANCE := {
	"switch": "QUEEN_INTRO",
	"wait": {"at": "gone", "clip": "idle"},
	"meet": 7.0,
	"walk": {"to": "mark", "until": 1.45},
	"cam": "cam",
	"long": OVER,
	"breath": 1.4,
	"no_ring": true,
	## (no roar as she wakes: her own cry once, as she screams)
	"no_roar": true,
	"alone": true,
	"hero_seen": "hero_seen",
	"zoom": 1.0, "ease": 7.0, "line_beside": 14.0,
	## (coming down out of the top of the picture she is outside it by design; the hero in the picture, out of it for her landing, in again)
	"open": [[DROP - 0.1, DROP + T.SPREAD_AT + 0.05]],
	"flips": 2,
	"beats": [
		{"t": SHADE[0] + 0.45, "do": "own", "fn": "far_beat"},
		{"t": DROP, "do": "clip", "clip": "fall", "from": 0.004},
		{"t": DROP, "do": "sound", "name": "gust", "db": -4.0},
		{"t": HIT + 0.02, "do": "sound", "name": "slam", "db": 2.0},
		{"t": HIT, "do": "sound", "name": "explode", "db": -3.0},
		{"t": HIT + 0.02, "do": "kick", "n": 9.0, "down": true},
		{"t": DROP + T.SPREAD_AT + 0.04, "do": "hold", "secs": 0.08},
		{"t": HIT + 0.05, "do": "sound", "name": "ledge_crumble", "db": 1.0},
		{"t": DROP + T.SPREAD_AT, "do": "clip", "clip": "hold", "from": 0.004},
		{"t": DROP + T.SPREAD_AT + 0.5, "do": "sound", "name": "ledge_crumble", "db": -9.0},
		{"t": DROP + T.BEATS, "do": "clip", "clip": "beats", "from": 0.004},
		{"t": DROP + T.BEATS + T.BEAT * 0.45, "do": "sound", "name": "gust", "db": 0.0},
		{"t": DROP + T.BEATS + T.BEAT * 0.55, "do": "kick", "n": 2.4, "down": true},
		{"t": DROP + T.BEATS + T.BEAT * 1.45, "do": "sound", "name": "gust", "db": -2.0},
		{"t": DROP + T.BEATS + T.BEAT * 1.55, "do": "kick", "n": 1.8, "down": true},
		## (the stone, far down, a good while after)
		{"t": HIT + 1.75, "do": "own", "fn": "far_stone"},
		{"t": DROP + T.FOLD, "do": "clip", "clip": "fold", "from": 0.004},
		{"t": CRY + 0.05, "do": "name", "secs": 3.0, "at": 0.8},
		{"t": CRY, "do": "clip", "clip": "scream", "from": 0.004},
		{"t": CRY, "do": "sound", "name": "cqueen_roar", "db": 5.0, "own": "cq_cry"},
		{"t": CRY + 0.03, "do": "own", "fn": "her_line", "secs": T.SETTLE - T.SCREAM, "says": true},
		{"t": CRY + 0.05, "do": "kick", "n": 6.0},
		{"t": CRY + 0.4, "do": "kick", "n": 3.0},
		{"t": DROP + T.SETTLE, "do": "clip", "clip": "settle", "from": 0.004},
	],
}


static func her_line(c, b) -> void:
	c.m.call_line(LINE, float(b["secs"]))


static func _low(c, name: String, db: float, pitch: float) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(name, db)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = pitch


## One slow wingbeat, high up.
static func far_beat(c, _b) -> void:
	_low(c, "gust", -7.0, 0.5)


static func far_stone(c, _b) -> void:
	_low(c, "ledge_crumble", -15.0, 0.8)


static func scene_of(m):
	return m.get_meta("queen_scene") if m.has_meta("queen_scene") and is_instance_valid(m.get_meta("queen_scene")) else null


## Where the hero stands for it: before her perch, on the side her scream goes to (20 degrees off the way her perch faces: queen_scene.ts turnAt).
const MARK := 5.6
static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	if sc == null:
		return c.hero.world
	var a := deg_to_rad(20.0)
	var way: Vector2 = Vector2(cos(a), sin(a)) if sc.view == "front" else Vector2(sin(a), cos(a))
	return sc.world + way * MARK


## HER PERCH, EMPTY: she is on it as her fight has her, and not to be seen till she comes.
static func gone(m) -> Dictionary:
	if not QUEEN_INTRO or m.mgr == null or m.mgr.map == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	var p = BG.of(m.mgr.map.depth).get("perch")
	if p == null:
		return {}
	var view := "front" if float(p["fx"]) > float(p["fy"]) else "frontL"
	var name := ("queen_anew_entrance_" if Anew.QUEEN_ANEW else "queen_entrance_") + view
	if not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [DIR, name]):
		return {}
	var sc := Scene.new()
	sc.m = m
	sc.view = view
	sc.look = m.mgr.main.look
	sc.world = Vector2(p["x"], p["y"])
	sc.at = Iso.to_screen(sc.world.x, sc.world.y) - Vector2(0, float(m.mgr.map.lift_at(sc.world.x, sc.world.y)))
	sc.own_art = m.art
	var own = load("res://scripts/boss_cines/queen.gd")
	sc.art = own.figure(name)
	sc.props = own.figure("queen_entrance_props")
	sc.pics = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + "/queen_entrance_props.json"))["pics"]
	sc.plan = load(DIR + "/queen_entrance_shadow.png")
	m.art = sc.art
	m.set_meta("queen_scene", sc)
	m.mgr.add_child(sc)
	return {"at": sc.world, "face": Vector2(p["fx"], p["fy"])}


static func figure(name: String):
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, name]))
	return BakedFigure.new(DIR, name, data["info"])


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA (boss_cine.gd `cam`): both of them, wide, while her shadow goes over; close on him for the feather; up to her perch a moment
## before she is on it, and held there for all of the great pose and the beats; then in on her and him together for the scream.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	var t: float = c.t
	var him: Vector2 = c.hero.position
	if sc == null:
		return {"at": him + Vector2(0, -24), "zoom": 1.0}
	# (a screen of another shape: as close as this one's 1266 by 585 has it)
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var s := signf(him.x - sc.at.x)
	var at: Vector2 = (him + sc.at) / 2.0 + Vector2(0, -30)
	var z := lerpf(1.0, 1.1, _e(0.2, 1.6, t))
	var b := _e(1.45, 2.1, t)
	at = at.lerp(him + Vector2(-s * 26.0, -44.0), b)
	z = lerpf(z, 1.75, b)
	b = _e(DROP - 0.36, DROP - 0.04, t)
	# (painted anew her feet are as big as he is, and her fingers reach higher: a hair further off, and lower)
	var feet := 7.0 if Anew.QUEEN_ANEW else 0.0
	# (as she lands her wings still stand straight up, 408 dots high: seen whole from further off, and in on her as they open)
	var opens: float = _e(HIT + 0.01, HIT + 0.26, t) if Anew.QUEEN_ANEW else 1.0
	at = at.lerp(sc.at + Vector2(0, lerpf(-184.0, -105.0 + feet, opens)), b)
	z = lerpf(z, lerpf(1.04, 1.68, opens) if Anew.QUEEN_ANEW else 1.78, b)
	# (back as her wings go up, so that the whole of them is in it)
	b = _e(DROP + T.BEATS - 0.12, DROP + T.BEATS + T.BEAT * 0.3, t)
	at = at.lerp(sc.at + Vector2(0, -135), b)
	z = lerpf(z, 1.385 if Anew.QUEEN_ANEW else 1.42, b)
	# (her head and her neck, her wings behind her, and him under her, whole, at the picture's edge)
	b = _e(DROP + T.FOLD + 0.1, CRY - 0.08, t)
	if b > 0.0:
		var box := Rect2(sc.at + Vector2(-60, -150), Vector2(120, 150)).merge(Rect2(him + Vector2(-34, -78), Vector2(68, 88)))
		box = box.expand(sc.at + Vector2(-s * 290.0, -60)).expand(sc.at + Vector2(s * 252.0, lerpf(-181.0, -243.0, _e(DROP + T.SETTLE - 0.1, DROP + T.SETTLE + 0.3, t))))
		var room := Vector2(1266.0 - 16.0, 585.0 * 0.82 - 14.0)
		var zc := clampf(minf(room.x / box.size.x, room.y / box.size.y), 1.0, 1.9)
		# (a push in as she screams)
		zc *= lerpf(0.94, 1.0, _e(CRY - 0.05, CRY + 0.12, t))
		at = at.lerp(box.get_center(), b)
		z = lerpf(z, zc, b)
	return {"at": at, "zoom": z * k}


## THE HERO IN HER GREAT MOMENT: under the picture, out of it. Where he stands on its lower edge (a nearer spot, a squarer screen), more of him
## out than in, he is not drawn from the moment before she is there till the camera takes him in again; and the Warlock as the demon, as big as
## she is, not till she is drawn up: his back lay over her beak in the scream.
static func hero_seen(c) -> float:
	var sc = scene_of(c.m)
	var t: float = c.t
	if sc == null or t < DROP - 0.1:
		return 1.0
	var gone: float = _e(DROP - 0.1, DROP - 0.02, t)
	if c.hero.kit != null and str(c.hero.kit.get("form")) == "demon":
		return maxf(1.0 - gone, _e(DROP + T.SETTLE + 0.1, DROP + T.SETTLE + 0.4, t))
	if not sc.has_meta("under"):
		var V: Vector2 = c.get_viewport().get_visible_rect().size
		var edge: float = sc.at.y - 105.0 + V.y * (0.5 - c.BARS) / (1.78 * minf(V.x / 1266.0, V.y / 585.0))
		sc.set_meta("under", c._hero_box().get_center().y > edge)
	if not sc.get_meta("under"):
		return 1.0
	return maxf(1.0 - gone, _e(DROP + T.FOLD + 0.1, DROP + T.FOLD + 0.2, t))


## THE SCENE'S OWN THINGS, by its clock: that she is not there, her shadow, the feather, what she breaks, the dust, the rings of her scream;
## and her fight's pictures given back to her, at the scene's end or cut short.
class Scene extends Node:
	const SIZE := 1.8
	const SHADOW := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D plan : filter_linear;
uniform sampler2D folds : filter_linear, repeat_disable;
uniform float fold_x;
uniform float fold_w;
uniform float fold_y;
uniform vec2 at;
uniform vec2 way;
uniform float size = 1.8;
uniform float dark = 0.7;
uniform float beat = 0.0;
uniform float foot = 0.0;
uniform bool stands = false;
const vec2 LEAN = vec2(0.012, 0.0);
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 p = floor(w / 2.0) * 2.0 + 1.0;
	// (h: how high over the floor, or how far down the mountain's face, the point is; the floor under it at y)
	float h = 0.0;
	float y = p.y;
	if (stands) {
		h = max(0.0, foot - p.y);
		y = max(foot, p.y);
	} else {
		// (the two folds of the ground, column by column: its front edge, over which it goes down, and the foot of the shelf behind)
		vec2 f = texture(folds, vec2((p.x - fold_x) / fold_w, 0.5)).rg + fold_y;
		if (p.y > f.r) { h = f.r - p.y; y = f.r; }
		else if (p.y < f.g) { h = f.g - p.y; y = f.g; }
	}
	vec2 t = vec2(p.x / 32.0 + y / 16.0, y / 16.0 - p.x / 32.0) / 2.0 + h * LEAN;
	vec2 r = t - at;
	vec2 uv = vec2(0.5 - dot(r, vec2(way.y, -way.x)) * 39.19 / size / 760.0, 0.5 - dot(r, way) * 39.19 / size / 460.0);
	float a = 0.0;
	if (uv.x > 0.01 && uv.y > 0.01 && uv.x < 0.99 && uv.y < 0.99) {
		vec2 cell = vec2(mod(beat, 4.0), floor(beat / 4.0));
		a = step(0.45, texture(plan, (cell + uv) / vec2(4.0, 3.0)).a);
	}
	float down = h < 0.0 ? max(0.0, 1.0 + h / 240.0) : 1.0;
	COLOR = vec4(0.035, 0.02, 0.075, a * dark * down * step(0.5, texture(TEXTURE, UV).a));
}"""
	const FLAME := ["#ffe08a", "#ff9a3c", "#ff4f8a", "#c0206a"]
	var m
	var look
	var view := "front"
	var world: Vector2
	var at: Vector2
	var art
	var own_art
	var props
	var pics: Dictionary
	var plan: Texture2D
	var done := false
	var _shade: Array = []
	var _shaded := false
	var _dim: ColorRect
	var _dim_layer: CanvasLayer
	var _feather: Sprite2D
	var _feather_at := Vector2.INF
	var _cracks: Sprite2D
	var _dust := {}
	var _fly: Array = []
	var _struck := false
	var _hit := HIT
	var _away: Array = []
	var _rings: Node2D
	var _t := 0.0

	func _ready() -> void:
		# (after she has set her own picture for the frame)
		process_priority = 50

	func pic(key: String, i: int) -> Dictionary:
		var f: Array = props._frames[int(pics[key][i])]
		var p: Dictionary = props._parts[int(f[5])]
		var tex := AtlasTexture.new()
		tex.atlas = props.sheets[int(f[0])]
		tex.region = Rect2(f[1], f[2], f[3], f[4])
		return {"tex": tex, "offset": -Vector2(p["ax"], p["ay"]) * float(p.get("density", 1))}

	func put(layer: Node, key: String, i: int, where: Vector2, before := 0.0, big := 1.0) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.set_meta("before", before)
		s.scale = Vector2.ONE * big
		s.position = where + Vector2(0, before)
		show_pic(s, key, i)
		layer.add_child(s)
		return s

	func show_pic(s: Sprite2D, key: String, i: int) -> void:
		var f := pic(key, i)
		Ink.wear(s, f["tex"])
		s.offset = f["offset"] - Vector2(0, float(s.get_meta("before")) / s.scale.y)

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		if c == null:
			if not done:
				_give_back()
			_clear()
			return
		_warm()
		if c.waiting or c.t < DROP:
			m._sprite.visible = false
		if c.waiting:
			return
		var t: float = c.t
		_t = t
		if t >= OVER - 0.001:
			_give_back()
			_clear()
			return
		_shadow_step(t, c)
		_feather_step(t, c)
		# (as her own picture has her claws on the rock, not by the clock: a held frame holds her too)
		if not _struck and (str(m._list) == "hold" or (str(m._list) == "fall" and float(m._anim_t) >= T.LAND)):
			_hit = t
			_strike(c)
		if _struck:
			_break_step(t, dt)
		if t >= CRY and _rings == null:
			_rings = Node2D.new()
			_rings.position = at
			_rings.draw.connect(_draw_rings)
			look.flat_layer.add_child(_rings)
		if _rings != null:
			_rings.queue_redraw()

	## (her fight's pictures, which nothing holds while these are on her, asked for ahead: monsters.gd _hold_queen, what she may show first)
	func _warm() -> void:
		if own_art == null or not own_art.lazy or m.mgr.hero == null or m.world.distance_to(m.mgr.hero.world) > 30.0:
			return
		var was = m.art
		m.art = own_art
		if own_art.name == Anew.DRAWN:
			Anew.hold(m)
		else:
			m.mgr._hold_queen(m)
		m.art = was
		own_art.collect()

	# --- her shadow ---

	## (what the shadow is laid over: the ground's own pictures, block by block, and each thing that stands, the hero among them)
	func _shade_begin(c) -> void:
		_shaded = true
		var sh := Shader.new()
		sh.code = SHADOW
		var f := _folds()
		var near := Rect2(at - Vector2(1000, 700), Vector2(2000, 1400))
		# (a place made solid lays her shadow on itself, ledge_anew.gd `her_own`: only who moves is left to this)
		var solid: bool = look.anew != null and look.anew.has_method("her_own")
		for b in [] if solid else look._blocks:
			if b["tex"] == null or not (b["rect"] as Rect2).intersects(near):
				continue
			var g := Sprite2D.new()
			g.centered = false
			g.texture = b["tex"]
			g.position = (b["rect"] as Rect2).position
			look.flat_layer.add_child(g)
			_shade.append([g, null, _mat(sh, f, 0.0, false)])
			g.material = _shade.back()[2]
		var all: Array = []
		_sprites(look.stands, all)
		for s in all:
			if s.global_position.distance_to(at) > 900.0 or s == m._sprite or (solid and s.has_meta("anew")):
				continue
			var o := Sprite2D.new()
			s.add_child(o)
			_shade.append([o, s, _mat(sh, f, s.global_position.y, true)])
			o.material = _shade.back()[2]
		_dim_layer = CanvasLayer.new()
		_dim_layer.layer = 1
		_dim = ColorRect.new()
		_dim.color = Color(0.03, 0.02, 0.09, 0.0)
		_dim.set_anchors_preset(Control.PRESET_FULL_RECT)
		_dim.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_dim_layer.add_child(_dim)
		add_child(_dim_layer)

	func _sprites(n: Node, out: Array) -> void:
		if n is Sprite2D and n.is_visible_in_tree() and n.texture != null and (n.material == null or n.material is ShaderMaterial):
			out.append(n)
		for k in n.get_children():
			_sprites(k, out)

	func _mat(sh: Shader, f: Dictionary, foot: float, stands: bool) -> ShaderMaterial:
		var q := ShaderMaterial.new()
		q.shader = sh
		q.set_shader_parameter("plan", plan)
		q.set_shader_parameter("folds", f["tex"])
		q.set_shader_parameter("fold_x", f["x"])
		q.set_shader_parameter("fold_w", f["w"])
		q.set_shader_parameter("fold_y", at.y)
		q.set_shader_parameter("size", SIZE)
		q.set_shader_parameter("foot", foot)
		q.set_shader_parameter("stands", stands)
		return q

	## THE GROUND'S TWO FOLDS, smooth: for every 8 of the screen's columns, how far from her perch's height its floor ends below, and begins
	## above. The floor is laid in tiles and drawn as one worn edge: so the tiles' corners are smoothed away.
	func _folds() -> Dictionary:
		var map = m.mgr.map
		var n := 256
		var lo := PackedFloat32Array()
		var hi := PackedFloat32Array()
		var x0 := at.x - n * 4.0
		var last := Vector2(0, 0)
		for i in n:
			var x := x0 + i * 8.0
			var best := Vector2(0, 0)
			var from := INF
			for j in range(-60, 61):
				var y := at.y + 8.0 * j
				var w: Vector2 = Iso.to_world(Vector2(x, y))
				var on: bool = map.walkable(floori(w.x), floori(w.y))
				if on and from == INF:
					from = y
				if from != INF and (not on or j == 60):
					if y - from > best.y - best.x:
						best = Vector2(from - at.y, y - at.y)
					from = INF
			if best == Vector2.ZERO:
				best = last
			last = best
			hi.append(best.x)
			lo.append(best.y)
		var im := Image.create(n, 1, false, Image.FORMAT_RGF)
		for i in n:
			var a := 0.0
			var b := 0.0
			var q := 0.0
			for j in range(-5, 6):
				var wt := 6.0 - absf(j)
				var ij := clampi(i + j, 0, n - 1)
				a += lo[ij] * wt
				b += hi[ij] * wt
				q += wt
			im.set_pixel(i, 0, Color(a / q, b / q, 0))
		return {"tex": ImageTexture.create_from_image(im), "x": x0 - 4.0, "w": n * 8.0}

	func _shadow_step(t: float, c) -> void:
		if t < SHADE[0]:
			return
		if t > SHADE[1]:
			_shade_end()
			return
		if not _shaded:
			_shade_begin(c)
		var k: float = (t - SHADE[0]) / (SHADE[1] - SHADE[0])
		var mk: Vector2 = c.own.mark(c)
		var way: Vector2 = (world - mk).normalized()
		var where: Vector2 = mk + way * lerpf(-16.0, 18.0, k)
		var fr := float(clampi(int(k * 12.0), 0, 11))
		if look.anew != null and look.anew.has_method("her_own"):
			look.anew.her_own(where, way, k)
		for e in _shade:
			if not is_instance_valid(e[0]):
				continue
			if e[1] != null:
				if not is_instance_valid(e[1]):
					continue
				_as(e[0], e[1])
				e[2].set_shader_parameter("foot", e[1].global_position.y if e[1].get_parent() == look.stands else m.mgr.hero.position.y if m.mgr.hero.is_ancestor_of(e[1]) else e[1].global_position.y)
			e[2].set_shader_parameter("at", where)
			e[2].set_shader_parameter("way", way)
			e[2].set_shader_parameter("beat", fr)
		_dim.color.a = 0.3 * sin(PI * clampf(k * 1.05, 0.0, 1.0))

	## (one thing's picture as it is this frame)
	func _as(o: Sprite2D, s: Sprite2D) -> void:
		Ink.wear(o, s.texture)
		o.centered = s.centered
		o.offset = s.offset
		o.region_enabled = s.region_enabled
		o.region_rect = s.region_rect
		o.hframes = s.hframes
		o.vframes = s.vframes
		o.frame = s.frame
		o.flip_h = s.flip_h

	func _shade_end() -> void:
		if look != null and is_instance_valid(look) and look.anew != null and look.anew.has_method("her_own"):
			look.anew.her_own(Vector2.ZERO, Vector2.ZERO, -1.0)
		for e in _shade:
			if is_instance_valid(e[0]):
				e[0].queue_free()
		_shade = []
		if _dim_layer != null:
			_dim_layer.queue_free()
			_dim_layer = null

	# --- the feather ---

	func _feather_step(t: float, c) -> void:
		if t < FALL[0] or _struck:
			return
		if _feather == null:
			var mk: Vector2 = c.hero.world
			var to: Vector2 = mk + (world - mk).normalized() * 2.7
			_feather_at = Iso.to_screen(to.x, to.y)
			_feather = put(look.stands, "feather", 0, _feather_at)
		var k: float = clampf((t - FALL[0]) / (FALL[1] - FALL[0]), 0.0, 1.0)
		if k >= 1.0:
			show_pic(_feather, "feather", 0)
			_feather.position = _feather_at
			_feather.rotation = -0.3
			return
		# (it slides one way and the other as a feather does, turning over at each end of its swing, slower and lower each time)
		var left := 1.0 - k
		var swing := sin(k * TAU * 1.5 + 0.4)
		var n: int = (pics["feather"] as Array).size()
		show_pic(_feather, "feather", int(fposmod(k * 1.5 * n, n)))
		_feather.rotation = lerpf(-0.3, -0.3 + 0.75 * cos(k * TAU * 1.5 + 0.4), minf(1.0, left * 3.0))
		_feather.position = _feather_at + Vector2(46.0 * swing * minf(1.0, left * 2.0), -210.0 * left - 10.0 * absf(swing) * left)

	# --- she lands ---

	const STONES := [[0, 252, 6, 0.3], [1, 176, -44, 1.0], [2, 306, -70, 2.0], [3, 214, 62, 0.7], [4, 138, 30, 1.7], [5, 330, 30, 2.4], [6, 120, -80, 0.2], [6, -90, 74, 1.2],
		[7, 284, 92, 0.0], [5, -150, 58, 0.5], [7, -190, 20, 0.0]]
	const BLOWN := [[1, 176, -52, 0.5], [2, -150, -20, -1.4], [3, -62, -150, 1.9], [4, 96, -160, 2.6]]

	func _strike(c) -> void:
		_struck = true
		if _feather != null:
			_feather.visible = false
		var s := -1.0 if view == "front" else 1.0
		_cracks = put(look.flat_layer, "cracks", 0, at)
		# (in their own colours now, no more by the list: worn, not only laid on, or a packed game shows none of it)
		Ink.wear(_cracks, _on_rock(_cracks))
		_cracks.offset = Vector2(_cracks.offset)
		_dust["dustFar"] = put(look.stands, "dustFar", 0, at, -40.0, 2.0)
		_dust["dustNear"] = put(look.stands, "dustNear", 0, at, 60.0, 2.0)
		# (each stone goes out from the edge so that, a third of a second on, it is where the great picture has it, and on down the drop)
		for e in STONES:
			var where := Vector2(float(e[1]) * s, float(e[2]))
			var v := where * 0.58 / 0.33
			v.y -= 0.5 * 620.0 * 0.33
			var o := put(look.stands, "chunk", int(e[0]), at)
			o.z_index = 1
			_fly.append({"s": o, "from": where * 0.42, "v": v, "g": 620.0, "spin": 3.0 * signf(where.x) * (0.4 + 0.1 * float(e[0])), "turn": float(e[3]) , "t0": _hit, "floor": 1e9 if where.x * s > 100.0 else maxf(14.0, where.y)})
		for e in BLOWN:
			var o2 := put(look.stands, "blown", int(e[0]), at)
			o2.z_index = 2
			var w2 := Vector2(float(e[1]), float(e[2]))
			_fly.append({"s": o2, "from": w2 * 0.35 + Vector2(0, -60), "v": w2 * 1.15 + Vector2(0, 34), "g": 24.0, "spin": 0.9 * signf(w2.x), "turn": float(e[3]), "t0": _hit, "floor": 1e9, "push": 1.0})
		# (what of the place stands across her legs)
		for n in look.stands.get_children():
			if n is Sprite2D and n.texture != null and n.visible and not n.has_meta("before") and n.position.distance_to(at) < 260.0 and n.position.y > at.y - 70.0:
				var box := Rect2(n.position + n.offset, n.region_rect.size if n.region_enabled else n.texture.get_size())
				if box.intersects(Rect2(at + Vector2(-46, -110), Vector2(92, 110))):
					_away.append([n, n.modulate.a])

	## (the cracks on the rock alone, never over the drop)
	func _on_rock(s: Sprite2D) -> ImageTexture:
		var tex: AtlasTexture = s.texture
		var im: Image = Ink.image(tex) if Ink.listed(tex) else tex.atlas.get_image().get_region(Rect2i(tex.region))
		if im.is_compressed():
			im.decompress()
		for y in im.get_height():
			for x in im.get_width():
				if im.get_pixel(x, y).a > 0.0:
					var w: Vector2 = Iso.to_world(at + s.offset + Vector2(x, y))
					if not m.mgr.map.walkable(floori(w.x), floori(w.y)):
						im.set_pixel(x, y, Color(0, 0, 0, 0))
		return ImageTexture.create_from_image(im)

	func _e(a: float, b: float, t: float) -> float:
		return clampf((t - a) / (b - a), 0.0, 1.0)

	func _break_step(t: float, _dt: float) -> void:
		# (THE DUST: burst out as she strikes, hanging while she holds, driven out past us by each of her beats)
		var u := t - _hit
		var b0 := DROP + T.BEATS + T.BEAT * 0.45
		var b1 := b0 + T.BEAT
		var k := 0.36 * sqrt(_e(0.0, 0.34, u)) + 0.08 * _e(0.34, 1.2, u) + 0.26 * sqrt(_e(b0, b0 + 0.5, t)) + 0.3 * sqrt(_e(b1, b1 + 0.55, t))
		var fade := 1.0 - _e(b1 + 0.1, b1 + 0.7, t)
		for key in _dust:
			var s: Sprite2D = _dust[key]
			show_pic(s, key, clampi(roundi(k * 13.0), 0, 13))
			s.modulate.a = fade
		# (the stones and the feathers)
		for e in _fly:
			var s: Sprite2D = e["s"]
			var q: float = t - float(e["t0"])
			var p: Vector2 = Vector2(e["from"]) + Vector2(e["v"]) * q + Vector2(0, 0.5 * float(e["g"]) * q * q)
			if e.has("push"):
				# (hung in the air after the blow, and off again with each beat)
				var far := 0.55 * sqrt(_e(0.0, 0.4, u)) + 0.25 * _e(0.4, 1.2, u) + 1.5 * _e(b0, b0 + 0.6, t) + 2.0 * _e(b1, b1 + 0.6, t)
				p = Vector2(e["from"]) + Vector2(e["v"]) * far + Vector2(0, 14.0 * sin(q * 3.0 + float(e["turn"])))
				s.modulate.a = 1.0 - _e(b1 + 0.2, b1 + 0.7, t)
			if p.y > float(e["floor"]) and q > 0.1:
				p.y = float(e["floor"])
				s.modulate.a = 1.0 - _e(b1, b1 + 0.6, t)
			else:
				s.rotation = float(e["turn"]) + float(e["spin"]) * (q - 0.33)
			s.position = at + p
			s.visible = p.y < 900.0
		# (the place's own things: gone in the burst, back with the last of it before her fight begins; the cracks gone then too)
		var back := _e(DROP + T.SETTLE - 0.1, OVER - 0.1, t)
		for a in _away:
			if is_instance_valid(a[0]):
				a[0].modulate.a = float(a[1]) * maxf(1.0 - _e(0.0, 0.07, u), back)
		if back > 0.0 and not has_meta("puff") and m.mgr.fx != null:
			set_meta("puff", true)
			var FL = load("res://scripts/fx_looks.gd")
			m.mgr.fx.spray(world.x, world.y, 22, PackedColorArray([FL.P["st6"], FL.P["st5"], FL.P["st4"]]), 2.2, 30.0, 2.0)
		if _cracks != null:
			_cracks.modulate.a = 1.0 - back

	# --- her voice: the rings of the cult's fire her fight's call sends out over the rock ---

	func _draw_rings() -> void:
		if Anew.QUEEN_ANEW:
			for i in 4:
				Anew.cry(_rings, (_t - CRY - 0.04 - 0.2 * i) / 0.55, 300.0, 300 + i)
			return
		for i in 4:
			var k: float = (_t - CRY - 0.04 - 0.2 * i) / 0.55
			if k <= 0.0 or k >= 1.0:
				continue
			var r := lerpf(40.0, 260.0, sqrt(k))
			var n := int(r * 0.85)
			for row in 2:
				for j in n:
					if fposmod(sin(j * 12.9898 + row * 78.233 + i * 37.7) * 43758.5453, 1.0) < k * 0.8:
						continue
					var a := TAU * j / n
					var rr := r - row * 8.0 * (1.0 - k)
					var q := Vector2(cos(a) * rr * 1.15, sin(a) * rr * 0.58)
					_rings.draw_rect(Rect2((q / 2.0).floor() * 2.0, Vector2(4, 4) if j % 3 or row else Vector2(6, 6)), Color(FLAME[clampi(int(k * 3.4) + row, 0, 3)]))

	# --- her fight's own again ---

	func _give_back() -> void:
		if done:
			return
		done = true
		if not is_instance_valid(m):
			return
		m.art = own_art
		m._sprite.visible = true
		m._list = ""
		m._set_list("idle", true)
		m._show()

	func _clear() -> void:
		_shade_end()
		for a in _away:
			if is_instance_valid(a[0]):
				a[0].modulate.a = float(a[1])
		_away = []
		for s in [_feather, _cracks, _rings] + _dust.values() + _fly.map(func(e): return e["s"]):
			if s != null and is_instance_valid(s):
				s.queue_free()
		_fly = []
		_dust = {}
		if is_instance_valid(m) and m.has_meta("queen_scene"):
			m.remove_meta("queen_scene")
		queue_free()

	func _exit_tree() -> void:
		_shade_end()
