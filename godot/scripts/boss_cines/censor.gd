## THE CENSOR'S ENTRANCE (floor 15, the Reading Room), for boss_cine.gd: HE STRIKES THINGS OUT, AND LAST OF ALL HIS OWN NAME (its art:
## src/art/censor_scene.ts, censor_page.ts, baked by tools/bake_censor_entrance.ts). Behind CENSOR_INTRO, off: `--censorintro=1`.
## AT HIS WORK as you come (`wait`): his back to you before a page taller than himself, the books whispering. It begins as the hero comes
## within `meet` tiles of him, and the hero walks on to beside the page (`walk`).
##   THREE LINES struck out, one after the other: each line's light goes out under his brush, and with it one layer of the whispering. In the
##   third the brush STOPS half way. His head comes round; what is left of the line goes out; silence. Then the disc, then the brush.
##   HIS NAME slams on, far too big. He tips his head and reads it.
##   THE STROKE: the brush out of the game and across the screen, edge to edge, and his name is struck out. Held, silent.
##   The ink runs, takes the letters with it, and is gone off the foot of the screen: behind it he stands as his fight has him.
## IT TOUCHES NOBODY. HE NEVER SPEAKS (`silent`), and makes no sound of his own.
## THE NAME AND THE STROKE ARE ON THE SCREEN'S OWN LAYER, and so is he while they are up. The name is what he is called, THE CENSOR, as big
## as goes across any screen: the bar over the fight says the rest of it.
## THE INK ENDS WHERE THE BRUSH IS: on the page by his picture's own point (`tips`), over the name by where the great brush is drawn.
## HIS PICTURES HERE ARE FIGURES OF THEIR OWN (censor_entrance, censor_entrance_props), as the Queen's are: his fight's files not touched.
extends RefCounted

static var CENSOR_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const T := preload("res://scripts/censor_entrance_times.gd")
const DIR := "res://assets/monsters"
## (the ink across the name from edge to edge between these)
const LAID := T.STRIKE + T.OUT + T.ACROSS

const ENTRANCE := {
	"switch": "CENSOR_INTRO",
	"silent": true,
	"wait": {"at": "place", "clip": "idle"},
	"meet": 8.0,
	"walk": {"to": "mark", "until": 2.6},
	"cam": "cam",
	"long": T.LONG,
	"breath": 1.4,
	"no_ring": true,
	"zoom": 1.7, "ease": 7.0,
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "work"},
		{"t": T.TURN, "do": "clip", "clip": "turn"},
		{"t": T.NAME, "do": "clip", "clip": "read"},
		{"t": T.NAME, "do": "sound", "name": "slam", "db": 3.0},
		{"t": T.NAME, "do": "sound", "name": "censor_stamp", "db": 2.0},
		{"t": T.HAUL, "do": "clip", "clip": "haul"},
		{"t": T.HAUL + 0.1, "do": "sound", "name": "swing", "db": -7.0},
		{"t": T.STRIKE, "do": "clip", "clip": "strike"},
		{"t": T.STRIKE, "do": "sound", "name": "censor_line", "db": 5.0},
		{"t": T.STRIKE + T.OUT, "do": "sound", "name": "pitch_pour", "db": -1.0},
		{"t": LAID, "do": "sound", "name": "explode", "db": -3.0},
		{"t": LAID, "do": "sound", "name": "colossus_bile_splash", "db": -1.0},
		{"t": T.HELD, "do": "clip", "clip": "held"},
		{"t": LAID + 0.42, "do": "own", "fn": "drip", "pitch": 1.5},
		{"t": LAID + 0.68, "do": "own", "fn": "drip", "pitch": 1.9},
		{"t": LAID + 0.86, "do": "own", "fn": "drip", "pitch": 1.7},
		{"t": T.MELT + 0.05, "do": "sound", "name": "pitch_pour", "db": -6.0},
	],
}


static func drip(c, b) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play("step_water", -9.0)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = float(b["pitch"])


static func scene_of(m):
	return m.get_meta("censor_scene") if m.has_meta("censor_scene") and is_instance_valid(m.get_meta("censor_scene")) else null


static func json(name: String) -> Dictionary:
	return JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [DIR, name]))


## WHERE HE STANDS AT HIS PAGE: in the open middle of the room's near half, eight tiles from where his fight has him wait. There the lectern
## of his stolen book, its candle stands and two chandeliers are across his robe and the page; and this is the nearest ground where
## nothing at all is between the page and the eye (measured from the floor's own pictures, for him, his brush and the page's whole width).
const OFF := Vector2(-4.0, 7.0)
static func place(m) -> Dictionary:
	if not CENSOR_INTRO or m.mgr == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	if not FileAccess.file_exists(DIR + "/censor_entrance.json"):
		return {}
	var sc := Scene.new()
	sc.m = m
	sc.look = m.mgr.main.look
	sc.world = m.world + OFF
	sc.at = Iso.to_screen(sc.world.x, sc.world.y) - Vector2(0, float(m.mgr.map.lift_at(sc.world.x, sc.world.y)))
	sc.own_art = m.art
	var him := json("censor_entrance")
	var things := json("censor_entrance_props")
	sc.art = BakedFigure.new(DIR, "censor_entrance", him["info"])
	sc.tips = him["tips"]
	sc.hands = him["hands"]
	sc.props = BakedFigure.new(DIR, "censor_entrance_props", things["info"])
	sc.pics = things["pics"]
	sc.runs = things["runs"]
	sc.touch = Vector2(things["touch"][0], things["touch"][1])
	m.art = sc.art
	m.set_meta("censor_scene", sc)
	m.mgr.add_child(sc)
	return {"at": sc.world, "face": Vector2(1, 0)}


## Where the hero stands for it: whole in the picture, clear of the page, of him and of his brush.
static func mark(c) -> Vector2:
	var sc = scene_of(c.m)
	if sc == null:
		return c.hero.world
	# (come in on his other side: round before him first, clear of his skirts)
	if c.hero.position.x < sc.at.x + 10.0:
		return sc.world + Vector2(2.4, 1.8)
	return sc.world + Vector2(4.6, -2.6)


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA: the whole page, him and the hero, held still; in on him a little as he turns; and, unseen under the name, to where he will
## stand and the hero before him.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	if sc == null:
		return {"at": c.hero.position + Vector2(0, -24), "zoom": 1.0}
	# (as close as holds all of it between the bars, on a screen of any shape: from past his skirts at the page's left to past the hero)
	var room := Vector2(V.x - 16.0, V.y * 0.82 - 14.0)
	var wide := minf(room.x / 550.0, room.y / 276.0)
	var at: Vector2 = sc.at + Vector2(14, -103)
	var z := wide
	var b := _e(T.TURN, T.TURNED, c.t)
	z = lerpf(z, minf(wide * 1.06, room.y / 262.0), b)
	if c.t >= T.NAME + 0.1:
		at = sc.at + (Vector2(100, -66) if c.t >= T.MELT - 0.35 else Vector2(40, -74))
		z = minf(room.x / (420.0 if c.t >= T.MELT - 0.35 else 540.0), room.y / 240.0)
	return {"at": at, "zoom": z}


## THE SCENE'S OWN THINGS, by its clock: the page and its light, the whispering; the screen's own layer (the room dimmed, he, his name, the
## stroke); and his fight's pictures given back to him, at the scene's end or cut short.
class Scene extends Node:
	const PF := preload("res://scripts/pixel_font.gd")
	const Hud := preload("res://scripts/hud.gd")
	const PAGE_W := 316.0
	## (the page: on the floor a little further from the eye than he is)
	const PAGE_AT := Vector2(30, -18)
	const VOICES := ["censor_whisper_a", "censor_whisper_b", "censor_whisper_c"]
	## (over look.gd's glows, 51)
	const OVER_GLARE := 52
	const LOUD := [-3.0, -5.0, -4.0]
	const MELT := """shader_type canvas_item;
render_mode unshaded, blend_premul_alpha;
uniform float m = 0.0;
uniform vec2 size = vec2(1266.0, 585.0);
float h1(float n) { return fract(sin(n * 127.1 + 74.7) * 43758.5453); }
float soft(float x) { float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
void fragment() {
	vec2 p = floor(UV * size / 2.0) * 2.0;
	float col = floor(p.x / 6.0);
	float late = 0.34 * soft(col / 13.0) + 0.07 * soft(col / 4.0 + 40.0);
	float k = max(0.0, m - late);
	float fall = k * k * 3.6 * size.y;
	vec4 c = texture(TEXTURE, vec2(UV.x, UV.y - fall / size.y));
	// (the ink takes the letters and their light with it)
	c.rgb = mix(c.rgb, vec3(0.012, 0.012, 0.02) * c.a, smoothstep(0.08, 0.75, m));
	float lip = p.y - fall;
	if (k > 0.0) {
		if (lip < 0.0) c = vec4(0.0);
		else if (lip < 4.0) c = vec4(0.36, 0.36, 0.46, 1.0);
	}
	COLOR = c;
}"""
	var m
	var look
	var world: Vector2
	var at: Vector2
	var art
	var own_art
	var props
	var pics: Dictionary
	var tips: Dictionary
	var hands: Array
	var runs: Array
	var touch: Vector2
	var done := false
	var _page: Array = []
	var _lit: Array = []
	var _bar: Array = []
	var _cut := [-1e9, 1e9, -1e9]
	var _layer: CanvasLayer
	var _sub: SubViewport
	var _shown: TextureRect
	var _card: Control
	var _light: GradientTexture2D
	var _t := 0.0
	var _voices: Array = []
	var _scratch: AudioStreamPlayer
	var _bus := -1
	var _bus_was := 0.0

	func _ready() -> void:
		# (after he has set his own picture for the frame)
		process_priority = 50
		for i in 3:
			_voices.append(_player(VOICES[i]))
		_scratch = _player("censor_scratch")

	func _player(name: String) -> AudioStreamPlayer:
		var p := AudioStreamPlayer.new()
		var path := "res://assets/sound/%s.ogg" % name
		if ResourceLoader.exists(path):
			p.stream = load(path).duplicate()
			p.stream.loop = true
		p.bus = &"Effects"
		p.volume_db = -60.0
		add_child(p)
		return p

	func pic(key: String, i: int) -> Dictionary:
		var f: Array = props._frames[int(pics[key][i])]
		var p: Dictionary = props._parts[int(f[5])]
		return {"tex": props.sheets[int(f[0])], "rect": Rect2(f[1], f[2], f[3], f[4]), "offset": -Vector2(p["ax"], p["ay"]) * float(p.get("density", 1))}

	func put(key: String, i: int) -> Sprite2D:
		var f := pic(key, i)
		var s := Sprite2D.new()
		s.centered = false
		s.texture = f["tex"]
		s.region_enabled = true
		s.region_rect = f["rect"]
		s.offset = f["offset"]
		s.position = at + PAGE_AT
		s.set_meta("whole", f["rect"])
		s.set_meta("off", f["offset"])
		look.stands.add_child(s)
		_page.append(s)
		return s

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		if c == null:
			_clear()
			return
		if _page.is_empty() and not done:
			put("page", 0)
			for i in 3:
				_lit.append(put("lit", i))
			for i in 3:
				_bar.append(put("bar", i))
		_t = c.t if not c.waiting else -1.0
		_sound(c)
		if _t >= T.LONG - 0.001:
			_clear()
			return
		if _t < T.NAME + 0.1:
			var on: float = _point(2)
			look.spot((at + Vector2(30, -70)) / 2.0, 165.0, 1.0)
			# (and on him, wherever along it he is)
			look.spot((at + Vector2(on, -80)) / 2.0, 90.0, 0.9)
			m.set_meta("drawn_on", world + Vector2(on, -on) / 64.0)
			# (over the room's dark and its candles' glare, which else wash him out as he looks round; not while the hero goes by before him)
			if _t >= 0.0:
				m.z_index = OVER_GLARE if absf(c.hero.position.x - at.x - on) > 80.0 else 0
			_strike_page()
		else:
			if m.z_index == OVER_GLARE:
				m.z_index = 0
			m.remove_meta("drawn_on")
			look.spot((at + Vector2(0, -60)) / 2.0, 90.0, 0.95 - 0.35 * clampf((_t - T.LONG + 0.35) / 0.35, 0.0, 1.0))
			for s in _page:
				s.visible = false
		# (made a moment before it is wanted, so that its first frame has something in it)
		if _t >= T.NAME - 0.15:
			_screen()
			_shown.visible = _t >= T.NAME
		if _t >= T.MELT - 0.35 and not done:
			_give_back(c)

	# --- the page ---

	## (of the picture he is drawn with now, from the scene's floor point: how far along, 0, and how high, 1, his brush's point is; where he stands, 2)
	func _point(what: int) -> float:
		var L: Array = tips.get(str(m._list), [])
		if L.is_empty():
			return 0.0
		var i: int = int(float(m._anim_t) * (24.0 if str(m._list) == "idle" else 30.0) + 0.001)
		i = posmod(i, L.size()) if str(m._list) == "idle" else clampi(i, 0, L.size() - 1)
		return float(L[i][what])

	## EACH LINE BLACK AS FAR AS HIS BRUSH HAS BEEN, and no further; what is left of the third goes out as he looks round.
	func _strike_page() -> void:
		var x: float = _point(0) - PAGE_AT.x - 5.0
		if _t < T.A:
			_cut[0] = maxf(_cut[0], x)
		elif _t < T.B0 - 0.04:
			_cut[0] = 1e9
		elif _t < T.B - 0.09:
			_cut[0] = 1e9
			_cut[1] = minf(_cut[1], x + 5.0)
		else:
			_cut[1] = -1e9
			if _t >= T.C0 - 0.04 and _t < T.TURN:
				_cut[2] = maxf(_cut[2], x)
		_show(_bar[0], -1e9, _cut[0])
		_show(_lit[0], _cut[0], 1e9)
		_show(_bar[1], _cut[1], 1e9 if _cut[1] < 1e8 else -1e9)
		_show(_lit[1], -1e9, _cut[1])
		_show(_bar[2], -1e9, _cut[2])
		_show(_lit[2], _cut[2], 1e9)
		var left := 1.0 - clampf((_t - T.TURN - 0.12) / 0.22, 0.0, 1.0)
		if left < 1.0 and left > 0.0 and int(_t * 30.0) % 3 == 0:
			left *= 0.4
		_lit[2].modulate.a = left

	## (a picture of the page's shown from `a` to `b` along it, from its middle)
	func _show(s: Sprite2D, a: float, b: float) -> void:
		var R: Rect2 = s.get_meta("whole")
		var left: float = (s.get_meta("off") as Vector2).x
		var x0 := clampf(roundf(a - left), 0.0, R.size.x)
		var x1 := clampf(roundf(b - left), 0.0, R.size.x)
		s.visible = x1 - x0 >= 1.0
		if s.visible:
			s.region_rect = Rect2(R.position + Vector2(x0, 0), Vector2(x1 - x0, R.size.y))
			s.offset = (s.get_meta("off") as Vector2) + Vector2(x0, 0)

	# --- what is heard ---

	func _sound(c) -> void:
		var near := 1.0
		if c.waiting:
			near = m.mgr.sfx.by_nearness(m.world.distance_to(m.mgr.hero.world), 9.0, 20.0)
		elif _bus < 0:
			_bus = AudioServer.get_bus_index(&"Music")
			if _bus >= 0:
				_bus_was = AudioServer.get_bus_volume_db(_bus)
		# (voice by voice: the first gone with the first line, the second with the second, the last as he looks at you)
		var gone := [clampf((_t - 0.2) / (T.A - 0.2), 0.0, 1.0), clampf((_t - T.B0) / (T.B - T.B0), 0.0, 1.0), clampf((_t - T.TURN - 0.1) / 0.22, 0.0, 1.0)]
		for i in 3:
			_level(_voices[i], near * (1.0 - float(gone[i])), LOUD[i])
		var going := 0.0
		if c.waiting or _t < T.A or (_t > T.B0 and _t < T.B) or (_t > T.C0 and _t < T.C - 0.06):
			going = near
		_level(_scratch, going, -9.0)
		if _bus >= 0:
			var k := 1.0 - clampf(_t / 1.2, 0.0, 1.0)
			if _t >= T.MELT:
				k = clampf((_t - T.MELT) / (T.LONG - T.MELT), 0.0, 1.0)
			AudioServer.set_bus_volume_db(_bus, _bus_was + linear_to_db(maxf(k, 0.0001)))

	func _level(p: AudioStreamPlayer, k: float, db: float) -> void:
		if k <= 0.003 or p.stream == null:
			if p.playing:
				p.stop()
			return
		p.volume_db = db + linear_to_db(k)
		if not p.playing:
			p.play(randf() * float(p.stream.get_length()))

	func _hear_again() -> void:
		if _bus >= 0:
			AudioServer.set_bus_volume_db(_bus, _bus_was)
			_bus = -1

	# --- the screen's own layer ---

	func _screen() -> void:
		var V: Vector2 = m.get_viewport().get_visible_rect().size
		if _layer == null:
			_layer = CanvasLayer.new()
			_layer.layer = 21
			add_child(_layer)
			_sub = SubViewport.new()
			_sub.transparent_bg = true
			_sub.disable_3d = true
			_sub.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST
			_sub.size = Vector2i(V)
			_sub.render_target_update_mode = SubViewport.UPDATE_ALWAYS
			_layer.add_child(_sub)
			_card = Control.new()
			_card.size = V
			_card.draw.connect(_draw_card)
			_sub.add_child(_card)
			_shown = TextureRect.new()
			_shown.texture = _sub.get_texture()
			_shown.size = V
			_shown.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_shown.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			var sh := Shader.new()
			sh.code = MELT
			_shown.material = ShaderMaterial.new()
			_shown.material.shader = sh
			_shown.material.set_shader_parameter("size", V)
			_layer.add_child(_shown)
		var k := clampf((_t - T.MELT) / (T.LONG - T.MELT - 0.02), 0.0, 1.0)
		_shown.material.set_shader_parameter("m", k)
		if k <= 0.0:
			_card.queue_redraw()
		else:
			_sub.render_target_update_mode = SubViewport.UPDATE_DISABLED

	## (his name's own light on the dark: brightest behind the letters, gone toward the top)
	func _wash() -> GradientTexture2D:
		if _light == null:
			var g := Gradient.new()
			g.interpolation_mode = Gradient.GRADIENT_INTERPOLATE_CUBIC
			g.offsets = PackedFloat32Array([0.0, 0.25, 0.5, 0.75, 1.0])
			g.colors = PackedColorArray([Color(0.6, 0.2, 0.14, 0.0), Color(0.72, 0.28, 0.16, 0.3), Color(0.95, 0.5, 0.2, 0.8), Color(0.72, 0.28, 0.16, 0.45), Color(0.6, 0.2, 0.14, 0.2)])
			_light = GradientTexture2D.new()
			_light.gradient = g
			_light.width = 4
			_light.height = 292
			_light.fill_to = Vector2(0, 1)
		return _light

	const NAME := "THE CENSOR"
	var _him := []

	## A list of his at a moment of the scene: its picture, as the figure has it.
	func _of(list: String, from: float, fps: float) -> Dictionary:
		var n: int = (tips[list] as Array).size()
		return art.frame(1.0, 0.0, list, clampi(int((_t - from) * fps + 0.001), 0, n - 1))

	func _lay(f: Dictionary) -> void:
		if f.is_empty():
			return
		_card.draw_texture(f["tex"], f["offset"])

	func _draw_card() -> void:
		var V := _card.size
		var t := _t
		var s := t - T.STRIKE
		var over := s >= 0.0
		# (the letters as big as goes across: whole dots, two of the screen's each; all of it goes by them)
		var scale := int(floorf((V.x / 2.0 - 24.0) / PF.width(NAME)))
		var h := 9.0 * scale
		var g := scale / 10.0
		# (he behind them, from the waist up over them, as big as the room over them lets him be)
		var z := minf(V.y / 585.0 * 2.72, V.x / 330.0)
		var feet := Vector2(roundf(V.x / 2.0), roundf(V.y * 0.82))
		var top := feet.y - 58.0 * z
		var mid := roundf((top + h) / 2.0) * 2.0
		# (it comes down on the screen; the stroke jars it)
		var u := t - T.NAME
		var jar := 0.0
		for e in [[u, 13.0], [t - LAID + 0.03, 20.0]]:
			if float(e[0]) >= 0.0:
				jar += float(e[1]) * exp(-float(e[0]) * 13.0) * sin(float(e[0]) * 75.0 + 1.2)
		var J := Vector2(0, roundf(jar / 2.0) * 2.0)
		# (the room put down behind him; at the end there is nothing but him and the ink)
		var dim := lerpf(0.78, 1.0, clampf((s - 0.1) / 0.5, 0.0, 1.0))
		_card.draw_rect(Rect2(Vector2.ZERO, V), Color(0.03, 0.02, 0.05, dim))
		_card.draw_texture_rect(_wash(), Rect2(0, mid - V.y * 0.62, V.x, V.y * 1.24), false)
		# (he)
		var at_him := Transform2D(0.0, Vector2.ONE * z, 0.0, feet)
		_card.draw_set_transform_matrix(at_him)
		if t < T.HAUL:
			_lay(_of("read", T.NAME, 20.0))
		elif t < T.STRIKE:
			_lay(_of("haul", T.HAUL, 30.0))
		elif t < T.HELD:
			_lay(_of("strike", T.STRIKE, 30.0))
		else:
			_lay(_of("held", T.HELD, 15.0))
		# (his name, lettered as every boss's is: hud.gd _boss_card; it comes at you out of the screen and stops)
		var big := 1.0 + 0.9 * pow(1.0 - clampf(u / 0.1, 0.0, 1.0), 2.0)
		_card.draw_set_transform(Vector2(V.x / 2.0, mid) + J, 0.0, Vector2(2, 2) * big)
		var y := -roundf(h / 2.0)
		var k := maxi(1, scale / 3)
		PF.draw(_card, NAME, k, y + 2 * k, Hud.ENEMY_DEEP, {"align": "center", "scale": scale})
		for d in [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]:
			PF.draw(_card, NAME, d[0] * k, y + d[1] * k, Hud.ENEMY_EDGE, {"align": "center", "scale": scale})
		PF.draw(_card, NAME, 0, y, Color.WHITE if u < 0.14 else Hud.ENEMY_LIGHT, {"align": "center", "scale": scale})
		if u >= 0.14:
			PF.draw(_card, NAME, 0, y, Hud.ENEMY_GOLD, {"align": "center", "scale": scale, "from": roundf(h * 0.55)})
		# THE STROKE, as far as the great brush has been
		var S := _brush_at(s, V, mid, g, at_him)
		var end: float = V.x + 40.0 if s >= T.OUT + T.ACROSS else (float(S["ink"]) if over and s >= T.OUT else -1.0)
		if end > 0.0:
			var f := pic("stroke", 0)
			var R: Rect2 = f["rect"]
			var o: Vector2 = f["offset"]
			_card.draw_set_transform(Vector2(V.x / 2.0, mid) + J, 0.0, Vector2(2, 2) * g)
			var w := clampf((end - V.x / 2.0) / (2.0 * g) - o.x, 0.0, R.size.x)
			if w >= 1.0:
				_card.draw_texture_rect_region(f["tex"], Rect2(o, Vector2(w, R.size.y)), Rect2(R.position, Vector2(w, R.size.y)))
			_runs(s - T.OUT, V, g)
		if over and t < T.HELD:
			_great(S, V)
		# (the white of its coming, and of the blow)
		var white := clampf(1.0 - (u - 0.05) / 0.13, 0.0, 1.0) if u < 0.2 else 0.0
		if white > 0.0:
			_card.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			_card.draw_rect(Rect2(Vector2.ZERO, V), Color(1.0, 0.97, 0.88, white))

	## THE INK RUNNING DOWN from the stroke's lower edge, each run from when the brush went by it.
	func _runs(s: float, V: Vector2, g: float) -> void:
		var INK := [Color("#020203"), Color("#2c2c3c"), Color("#5c5c76"), Color("#a6a6c4")]
		for r in runs:
			var x := float(r[0])
			var by := (0.5 + x * 2.0 * g / V.x) * T.ACROSS
			var a := (s - by - 0.05 - 0.28 * float(r[4])) / 0.75
			if a <= 0.0 or absf(x) * 2.0 * g > V.x / 2.0 + 10.0:
				continue
			var w := float(r[1])
			var long := roundf(float(r[3]) * (1.0 - pow(1.0 - minf(a, 1.0), 2.2)) + maxf(0.0, a - 1.0) * 5.0)
			var y := float(r[2])
			_card.draw_rect(Rect2(x - 2, y, w + 4, minf(3.0, long)), INK[0])
			_card.draw_rect(Rect2(x - 1, y, w + 2, minf(7.0, long)), INK[0])
			_card.draw_rect(Rect2(x, y, w, long), INK[0])
			if long > 8.0:
				_card.draw_rect(Rect2(x, y + 8, 1, long - 8.0), INK[1])
			# (the bead at its foot)
			var b := maxf(3.0, w)
			_card.draw_rect(Rect2(x - 1, y + long - b, w + 2, b), INK[0])
			_card.draw_rect(Rect2(x, y + long, w, 1.0 + floorf(w / 4.0)), INK[0])
			_card.draw_rect(Rect2(x - 1, y + long - b + 1, 1, b - 1.0), INK[3] if w > 4.0 else INK[2])

	## WHERE THE GREAT BRUSH IS, `s` seconds into the stroke: out from his hand to the screen's left edge, growing; across; back to his hand.
	func _brush_at(s: float, V: Vector2, mid: float, g: float, him: Transform2D) -> Dictionary:
		var full := 2.0 * g * 0.98
		var small := full * 0.24
		var y := mid - touch.y * full
		var edge := touch.x * full
		var a := Vector2(-edge - 30.0 * g, y)
		var b := Vector2(V.x - edge + 60.0 * g, y - 26.0 * g)
		var T0: Array = (tips["haul"] as Array).back()
		var T1: Array = (tips["held"] as Array)[0]
		# (its brass, not its point, is what he has at the end of the shaft)
		var brass: float = 32.0 * him.get_scale().x
		var p := Vector2.ZERO
		var big := full
		var tilt := 0.0
		if s < T.OUT:
			var k := clampf(s / T.OUT, 0.0, 1.0)
			p = (him * Vector2(T0[0], T0[1]) + Vector2(0.79, 0.61) * brass).lerp(a, k)
			big = lerpf(small, full, k * k)
			tilt = lerpf(1.9, 0.25, k)
		elif s < T.OUT + T.ACROSS:
			var k := (s - T.OUT) / T.ACROSS
			p = a.lerp(b, k)
			p.y += 10.0 * g * sin(k * PI)
			tilt = lerpf(0.25, -0.35, k)
		else:
			var k := clampf((s - T.OUT - T.ACROSS) / T.BACK, 0.0, 1.0)
			p = b.lerp(him * Vector2(T1[0], T1[1]) + Vector2(-0.95, 0.3) * brass, k)
			big = lerpf(full, small, 1.0 - (1.0 - k) * (1.0 - k))
			tilt = lerpf(-0.35, -1.88, 1.0 - pow(1.0 - k, 3.0))
		return {"p": p, "big": big, "tilt": tilt, "ink": p.x + (Vector2(touch.x, touch.y).rotated(tilt) * big).x, "him": him, "s": s}

	func _great(S: Dictionary, _V: Vector2) -> void:
		var i := clampi(int(float(S["s"]) * 30.0 + 0.001), 0, hands.size() - 1)
		var hand: Vector2 = (S["him"] as Transform2D) * Vector2(hands[i][0], hands[i][1])
		var p: Vector2 = S["p"]
		var big: float = S["big"]
		var way := (p - hand).normalized()
		var n := Vector2(-way.y, way.x)
		if n.y > 0.0:
			n = -n
		var w0 := 6.0
		var w1 := 9.0 * big
		# (its shaft, from his hands to the brass, wider as it comes nearer: laid in lengths, so that its bands stand square)
		var f := pic("shaft", 0)
		var R: Rect2 = f["rect"]
		var size: Vector2 = (f["tex"] as Texture2D).get_size()
		var from := hand - way * 26.0
		_card.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		var N := 10
		for j in N:
			var u0 := pow(float(j) / N, 1.4)
			var u1 := pow(float(j + 1) / N, 1.4)
			var A := from.lerp(p, u0)
			var B := from.lerp(p, u1)
			var a0 := lerpf(w0, w1, u0)
			var a1 := lerpf(w0, w1, u1)
			var x0 := (R.position.x + R.size.x * j / N) / size.x
			var x1 := (R.position.x + R.size.x * (j + 1) / N) / size.x
			var y0 := (R.position.y + 0.5) / size.y
			var y1 := (R.end.y - 0.5) / size.y
			_card.draw_polygon(PackedVector2Array([A + n * a0, B + n * a1, B - n * a1, A - n * a0]), PackedColorArray([Color.WHITE]),
				PackedVector2Array([Vector2(x0, y0), Vector2(x1, y0), Vector2(x1, y1), Vector2(x0, y1)]), f["tex"])
		var hd := pic("broom", 0)
		_card.draw_set_transform(p, float(S["tilt"]), Vector2.ONE * big)
		_card.draw_texture_rect_region(hd["tex"], Rect2(hd["offset"], (hd["rect"] as Rect2).size), hd["rect"])
		_card.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# --- his fight's own again ---

	## (while the ink covers all of the screen)
	func _give_back(c = null) -> void:
		if done:
			return
		done = true
		if not is_instance_valid(m) or m.art != art:
			return
		if c != null:
			c._face_hero()
		m.art = own_art
		m._list = ""
		m._set_list("idle", true)
		m._show()

	func _clear() -> void:
		_hear_again()
		if is_instance_valid(m) and m.z_index == OVER_GLARE:
			m.z_index = 0
		_give_back()
		for s in _page:
			if is_instance_valid(s):
				s.queue_free()
		_page = []
		if is_instance_valid(m) and m.has_meta("censor_scene"):
			m.remove_meta("censor_scene")
			m.remove_meta("drawn_on")
		queue_free()

	func _exit_tree() -> void:
		_hear_again()
