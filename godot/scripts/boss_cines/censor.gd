## THE CENSOR'S ENTRANCE (floor 15, the Reading Room), for boss_cine.gd: HE STRIKES THINGS OUT, AND LAST OF ALL HIS OWN NAME (its art:
## src/art/censor_scene.ts, censor_page.ts, baked by tools/bake_censor_entrance.ts). Behind CENSOR_INTRO, off: `--censorintro=1`.
## AS IT STANDS, HIS POSES ONLY, each held: he strikes out a line; he turns, the brush running; the brush hauled back, his name whole
## across the screen; the name struck out. The motion and the sound go in their place.
## THE NAME AND THE STROKE ARE ON THE SCREEN'S OWN LAYER, and so is he while they are up: his picture is drawn again over the dimmed room,
## where the camera has him. The name is what he is called, THE CENSOR, as big as goes across: the bar over the fight says the rest of it.
## HIS PICTURES HERE ARE FIGURES OF THEIR OWN (censor_entrance, censor_entrance_props), as the Queen's are: his fight's files not touched.
extends RefCounted

static var CENSOR_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const DIR := "res://assets/monsters"
const TURN := 1.6
const NAME := 3.0
const BACK := 3.5
const STRIKE := 4.4
const OVER := 6.0

const ENTRANCE := {
	"switch": "CENSOR_INTRO",
	"wait": {"at": "place", "clip": "line"},
	"meet": 8.0,
	"cam": "cam",
	"long": OVER,
	"breath": 1.4,
	"no_ring": true,
	"zoom": 1.75, "ease": 7.0,
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "line"},
		{"t": TURN, "do": "clip", "clip": "turn"},
		{"t": BACK, "do": "clip", "clip": "back"},
		{"t": STRIKE, "do": "clip", "clip": "through"},
	],
}


static func scene_of(m):
	return m.get_meta("censor_scene") if m.has_meta("censor_scene") and is_instance_valid(m.get_meta("censor_scene")) else null


static func figure(name: String):
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [DIR, name]))
	return BakedFigure.new(DIR, name, data["info"])


## Where he stands at his page: where his fight has him wait.
static func place(m) -> Dictionary:
	if not CENSOR_INTRO or m.mgr == null or m.mgr.main == null or m.mgr.main.look == null or scene_of(m) != null:
		return {}
	if not FileAccess.file_exists(DIR + "/censor_entrance.json"):
		return {}
	var sc := Scene.new()
	sc.m = m
	sc.look = m.mgr.main.look
	sc.world = m.world
	if OS.has_environment("WS_CENSOR_AT"):
		var p := OS.get_environment("WS_CENSOR_AT").split(",")
		sc.world = Vector2(float(p[0]), float(p[1]))
	sc.at = Iso.to_screen(sc.world.x, sc.world.y) - Vector2(0, float(m.mgr.map.lift_at(sc.world.x, sc.world.y)))
	sc.own_art = m.art
	var own = load("res://scripts/boss_cines/censor.gd")
	sc.art = own.figure("censor_entrance")
	sc.props = own.figure("censor_entrance_props")
	sc.pics = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/censor_entrance_props.json"))["pics"]
	sc.tips = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/censor_entrance.json"))["tips"]
	m.art = sc.art
	m.set_meta("censor_scene", sc)
	m.mgr.add_child(sc)
	return {"at": sc.world, "face": Vector2(1, 0)}


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	if sc == null:
		return {"at": c.hero.position + Vector2(0, -24), "zoom": 1.0}
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var at: Vector2 = sc.at + Vector2(10, -96)
	var z := 1.75
	var b := _e(TURN - 0.1, TURN + 0.5, c.t)
	at = at.lerp(sc.at + Vector2(14, -88), b)
	z = lerpf(z, 2.0, b)
	b = _e(NAME - 0.1, NAME + 0.4, c.t)
	at = at.lerp(sc.at + Vector2(0, -62), b)
	z = lerpf(z, 2.4, b)
	return {"at": at, "zoom": z * k}


## THE SCENE'S OWN THINGS, by its clock: the page and its light; the screen's own layer (the room dimmed, he, his name, the stroke).
class Scene extends Node:
	var m
	var look
	var world: Vector2
	var at: Vector2
	var art
	var own_art
	var props
	var pics: Dictionary
	var tips: Dictionary
	var _page: Array = []
	var _lit: Array = []
	var _bar: Array = []
	var _layer: CanvasLayer
	var _dim: ColorRect
	var _him: Sprite2D
	var _card: Control
	var _t := 0.0

	func _ready() -> void:
		process_priority = 50

	func pic(key: String, i: int) -> Dictionary:
		var f: Array = props._frames[int(pics[key][i])]
		var p: Dictionary = props._parts[int(f[5])]
		var tex := AtlasTexture.new()
		tex.atlas = props.sheets[int(f[0])]
		tex.region = Rect2(f[1], f[2], f[3], f[4])
		return {"tex": tex, "offset": -Vector2(p["ax"], p["ay"]) * float(p.get("density", 1))}

	func put(key: String, i: int, z: int, glow := false) -> Sprite2D:
		var f := pic(key, i)
		var s := Sprite2D.new()
		s.centered = false
		s.texture = f["tex"]
		s.offset = f["offset"]
		# (behind him: on the floor a little further from the eye)
		s.position = at + Vector2(12, -18)
		s.z_index = z
		if glow:
			s.material = CanvasItemMaterial.new()
			s.material.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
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
		if _page.is_empty():
			put("page", 0, 0)
			for i in 3:
				_lit.append(put("lit", i, 0, true))
			for i in 3:
				_bar.append(put("bar", i, 0))
				_bar[i].visible = false
		look.spot(at + Vector2(0, -90), 150.0, 0.9)
		if c.waiting:
			return
		var t: float = c.t
		_t = t
		if t >= OVER - 0.001:
			_clear()
			return
		# (the line he is on struck out as far as his brush; the others when he turns)
		for i in 3:
			var far := 1.0 if t >= TURN else (_cut_at() if i == 0 else 0.0)
			_show(_bar[i], 0.0, far)
			_show(_lit[i], far, 1.0)
		if t >= NAME:
			_screen(t)

	## (how far along the page his brush's point is, from the page's left edge, of its width)
	func _cut_at() -> float:
		return 0.5 + (float(tips["line"][0]) - 6.0 - 12.0) / 316.0

	func _show(s: Sprite2D, a: float, b: float) -> void:
		if not s.has_meta("whole"):
			s.set_meta("whole", (s.texture as AtlasTexture).region)
			s.set_meta("off", s.offset)
		var R: Rect2 = s.get_meta("whole")
		# (the picture trimmed: its own left edge is its offset from the page's middle)
		var left: float = float((s.get_meta("off") as Vector2).x) + 158.0
		var x0 := clampf(roundf(a * 316.0) - left, 0.0, R.size.x)
		var x1 := clampf(roundf(b * 316.0) - left, 0.0, R.size.x)
		s.visible = x1 - x0 >= 1.0
		if s.visible:
			(s.texture as AtlasTexture).region = Rect2(R.position + Vector2(x0, 0), Vector2(x1 - x0, R.size.y))
			s.offset = (s.get_meta("off") as Vector2) + Vector2(x0, 0)

	func _screen(t: float) -> void:
		if _layer == null:
			_layer = CanvasLayer.new()
			_layer.layer = 21
			add_child(_layer)
			_card = Control.new()
			_card.set_anchors_preset(Control.PRESET_FULL_RECT)
			_card.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_card.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			_card.draw.connect(_draw_card)
			_layer.add_child(_card)
		_card.queue_redraw()

	const PF := preload("res://scripts/pixel_font.gd")
	const Hud := preload("res://scripts/hud.gd")
	const Glow := preload("res://scripts/figure_glow.gd")

	## (a point of the world on the screen now)
	func _on_screen(p: Vector2) -> Vector2:
		return m.get_viewport().get_canvas_transform() * p

	func _draw_card() -> void:
		var V := _card.size
		var t := _t
		var struck := t >= STRIKE
		var name := "THE CENSOR"
		var on := clampf((t - NAME) / 0.12, 0.0, 1.0)
		# (as big as goes across: whole dots of the game's, two of the screen's each)
		var scale := int(floorf((V.x / 2.0 - 24.0) / PF.width(name)))
		var h := 9.0 * scale
		var mid := V.y * 0.68
		# (the room put down behind him; his name's own light over all of it, edge to edge)
		_card.draw_rect(Rect2(Vector2.ZERO, V), Color(0.03, 0.02, 0.05, 0.72 * on))
		for i in 24:
			var y := mid + (i - 11.5) * 22.0
			var a := exp(-pow((i - 11.5) / 6.0, 2.0)) * on
			_card.draw_rect(Rect2(0, y - 11.0, V.x, 22.0), Color(0.86, 0.36, 0.16, 0.62 * a))
		# (he, over the dark: his own picture where the camera has him)
		var sp: Sprite2D = m._sprite
		var z: float = m.get_viewport().get_canvas_transform().get_scale().x
		if sp != null and sp.texture != null:
			var o := _on_screen(sp.global_position)
			_card.draw_set_transform(o, 0.0, Vector2.ONE * z * sp.scale.x)
			_card.draw_texture_rect_region(sp.texture, Rect2(sp.offset, sp.region_rect.size if sp.region_enabled else sp.texture.get_size()), sp.region_rect if sp.region_enabled else Rect2(Vector2.ZERO, sp.texture.get_size()))
		# (his name, as every boss's is lettered: hud.gd _boss_card)
		_card.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		var cx := roundf(V.x / 4.0)
		var y := roundf(mid / 2.0 - h / 2.0)
		var k := maxi(1, scale / 3)
		PF.draw(_card, name, cx + k, y + 2 * k, Hud.ENEMY_DEEP, {"align": "center", "scale": scale})
		for d in [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]:
			PF.draw(_card, name, cx + d[0] * k, y + d[1] * k, Hud.ENEMY_EDGE, {"align": "center", "scale": scale})
		PF.draw(_card, name, cx, y, Hud.ENEMY_LIGHT, {"align": "center", "scale": scale})
		PF.draw(_card, name, cx, y, Hud.ENEMY_GOLD, {"align": "center", "scale": scale, "from": roundf(h * 0.55)})
		if struck:
			var f := pic("stroke", 0)
			var T: AtlasTexture = f["tex"]
			_card.draw_set_transform(Vector2(V.x / 2.0, mid), 0.0, Vector2(2, 2))
			_card.draw_texture(T, f["offset"])
		_card.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	func _clear() -> void:
		for s in _page:
			if is_instance_valid(s):
				s.queue_free()
		_page = []
		if is_instance_valid(m):
			if m.art == art:
				m.art = own_art
				m._list = ""
				m._set_list("idle", true)
				m._show()
			if m.has_meta("censor_scene"):
				m.remove_meta("censor_scene")
		queue_free()
