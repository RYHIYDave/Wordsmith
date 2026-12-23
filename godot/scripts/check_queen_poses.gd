## THE CARRION QUEEN'S ENTRANCE, ITS STILLS (pictures only; nothing of the game reads this): `--only=queenposes --shots=<ABS dir>`, the floor's
## laying by WS_LAYING. The hero set down before her perch, the Queen of her fight put out of sight, the camera where the scene would have it.
## WS_QP=perch: her perch as it is, near and at the game's own zoom. WS_QP=poses: the scene's moments (assets of WS_QP_ART, a folder of pictures).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const BG := preload("res://scripts/act1/boss_ground.gd")

var M
var h
var dir := ""
var boss


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


## The camera held on a point of the screen's world at a zoom, and a picture taken.
func _shot(name: String, at: Vector2, z: float) -> void:
	h.lean = at - h.position - Vector2(0, -24)
	h._cam.zoom = Vector2(z, z)
	h._cam.reset_smoothing()
	await _frames(4)
	h.lean = at - h.position - Vector2(0, -24)
	await M._snap(dir.path_join("%s_%s.png" % [OS.get_environment("WS_LAYING"), name]))


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	var C = load("res://scripts/check_boss_intro.gd").new()
	C.M = M
	C.h = h
	await C._onto(7)
	boss = C._boss("queen")
	h.unhurt = true
	var g: Dictionary = BG.of(7)
	var p := Vector2(g["perch"]["x"], g["perch"]["y"])
	var a := Vector2(g["area"]["x"], g["area"]["y"])
	print("QP laying ", preload("res://scripts/new_floor.gd").pick, " perch ", p, " boss ", boss.world, " way in ", a)
	# (what is floor round her: `.` floor, `#` not; her perch P)
	for y in range(floori(p.y) - 9, floori(p.y) + 12):
		var row := ""
		for x in range(floori(p.x) - 9, floori(p.x) + 12):
			row += "P" if Vector2i(x, y) == Vector2i(p.floor()) else ("." if M.map.walkable(x, y) else "#")
		print("QP ", row)
	if OS.get_environment("WS_QP_BOSS") != "1":
		M._monsters.take_off(boss)
		await _frames(2)
	h.world = M._free_near(p + (a - p).normalized() * 6.0)
	h.face = (p - h.world).normalized()
	h.held = 999.0
	await _frames(20)
	var at: Vector2 = Iso.to_screen(p.x, p.y)
	print("QP at ", at, " hero ", h.position)
	await _shot("perch_game", h.position + Vector2(0, -24), 1.0)
	await _shot("perch_near", at + Vector2(0, -70), 1.7)
	if OS.get_environment("WS_QP") == "poses":
		await _poses(p, at)
	M.get_tree().quit()


# --- the scene's moments, set up by hand from the pictures in WS_QP_ART ---

const SHADOW := """shader_type canvas_item;
render_mode unshaded;
uniform sampler2D plan : filter_nearest;
uniform sampler2D floor_at : filter_nearest;
uniform ivec2 lo;
uniform vec2 at;
uniform vec2 way;
uniform float size = 1.0;
uniform float dark = 0.7;
uniform float foot = 0.0;
uniform bool stands = false;
uniform vec2 lean = vec2(0.012, 0.0);
varying vec2 w;
vec2 tile(vec2 g) { return vec2(g.x / 32.0 + g.y / 16.0, g.y / 16.0 - g.x / 32.0) / 2.0; }
bool floored(vec2 t) { return texelFetch(floor_at, ivec2(floor(t)) - lo, 0).r > 0.75; }
bool walled(vec2 t) { return abs(texelFetch(floor_at, ivec2(floor(t)) - lo, 0).r - 0.5) < 0.2; }
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 p = floor(w / 2.0) * 2.0 + 1.0;
	// (on what stands, the shadow falls where the light through that point would meet the floor: so it bends up over it)
	float h = stands ? max(0.0, foot - p.y) : 0.0;
	vec2 g = vec2(p.x, stands ? max(foot, p.y) : p.y);
	vec2 t = vec2(g.x / 32.0 + g.y / 16.0, g.y / 16.0 - g.x / 32.0) / 2.0 + h * lean;
	float face = 1.0;
	vec2 r = t - at;
	float f = dot(r, way) * 39.19 / size;
	float l = dot(r, vec2(way.y, -way.x)) * 39.19 / size;
	vec2 uv = vec2(0.5 - l / 760.0, 0.5 - f / 460.0);
	if (!stands) {
		// (on the mountain and nowhere else: past its edge, down its face as the light goes, fainter as it goes; never on the land far below)
		vec2 q = p;
		float d = 0.0;
		bool on = floored(t);
		if (!on) {
			// (what stands up out of the floor behind it, the mountain's higher shelves: up its face from its foot)
			for (int i = 0; i < 34 && !on; i++) {
				d -= 8.0;
				on = floored(tile(vec2(p.x, p.y - d)));
			}
			if (!on || !walled(t)) {
				d = 0.0;
				on = false;
				for (int i = 0; i < 30 && !on; i++) {
					d += 8.0;
					on = floored(tile(vec2(p.x, p.y - d)));
				}
				if (!on) discard;
			}
			t = tile(vec2(p.x, p.y - d));
		}
		face = 1.0 - max(d, 0.0) / 260.0;
		r = t - d * lean * 1.2 - at;
		f = dot(r, way) * 39.19 / size;
		l = dot(r, vec2(way.y, -way.x)) * 39.19 / size;
		uv = vec2(0.5 - l / 760.0, 0.5 - f / 460.0);
	}
	float a = (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) ? 0.0 : texture(plan, uv).a;
	COLOR = vec4(0.035, 0.02, 0.075, a * dark * face * step(0.5, texture(TEXTURE, UV).a));
}"""
var art := ""
var ax: Dictionary = {}
var made: Array = []


func _tex(name: String) -> ImageTexture:
	return ImageTexture.create_from_image(Image.load_from_file(art.path_join(name + ".png")))


func _put(layer: Node, name: String, at: Vector2, before := 0.0, turn := 0.0) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.texture = _tex(name)
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.offset = -Vector2(ax[name][0], ax[name][1]) - (Vector2(0, before) if turn == 0.0 else Vector2.ZERO)
	s.position = at + Vector2(0, before)
	s.rotation = turn
	layer.add_child(s)
	made.append(s)
	return s


func _clear() -> void:
	for s in made:
		s.queue_free()
	made = []


func _cast(sh: Shader, plan: Texture2D, at: Vector2, way: Vector2, size: float, foot: float, stands: bool) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = sh
	m.set_shader_parameter("plan", plan)
	m.set_shader_parameter("at", at)
	m.set_shader_parameter("way", way)
	m.set_shader_parameter("size", size)
	m.set_shader_parameter("foot", foot)
	m.set_shader_parameter("stands", stands)
	return m


func _sprites(n: Node, out: Array) -> void:
	if n is Sprite2D and n.is_visible_in_tree() and n.texture != null and (n.material == null or n.material is ShaderMaterial):
		out.append(n)
	for c in n.get_children():
		_sprites(c, out)


## Her shadow on the road at a floor point, flying a way: on the floor, and bent up over all that stands in it.
func _shadow(at: Vector2, way: Vector2, size: float) -> void:
	var look = M.look
	var sh := Shader.new()
	sh.code = SHADOW
	var plan := _tex("shadow")
	var c: Vector2 = Iso.to_screen(at.x, at.y)
	# (where the mountain's top is, a dot a tile, round there)
	var lo := Vector2i(floori(at.x) - 48, floori(at.y) - 48)
	var im := Image.create(96, 96, false, Image.FORMAT_R8)
	for y in 96:
		for x in 96:
			var tl: int = M.map.tile(lo.x + x, lo.y + y)
			im.set_pixel(x, y, Color.WHITE if tl != 3 and M.map.walkable(lo.x + x, lo.y + y) else (Color(0.5, 0.5, 0.5) if tl == 2 else Color.BLACK))
	var top := ImageTexture.create_from_image(im)
	# (laid over the ground's own pictures, block by block, each its own mask: on the mountain and nowhere else, never on the sky)
	for b in look._blocks:
		if b["tex"] == null or not (b["rect"] as Rect2).intersects(Rect2(c - Vector2(1000, 700), Vector2(2000, 1400))):
			continue
		var g := Sprite2D.new()
		g.centered = false
		g.texture = b["tex"]
		g.position = (b["rect"] as Rect2).position
		g.material = _cast(sh, plan, at, way, size, 0.0, false)
		g.material.set_shader_parameter("floor_at", top)
		g.material.set_shader_parameter("lo", lo)
		look.flat_layer.add_child(g)
		made.append(g)
	var all: Array = []
	_sprites(look.stands, all)
	var n := 0
	for s in all:
		if made.has(s) or s.global_position.distance_to(c) > 1400.0:
			continue
		var o := Sprite2D.new()
		o.texture = s.texture
		o.centered = s.centered
		o.offset = s.offset
		o.region_enabled = s.region_enabled
		o.region_rect = s.region_rect
		o.hframes = s.hframes
		o.vframes = s.vframes
		o.frame = s.frame
		o.flip_h = s.flip_h
		o.material = _cast(sh, plan, at, way, size, s.global_position.y, true)
		s.add_child(o)
		made.append(o)
		n += 1
	print("QP shadow over ", n, " things that stand")


## The cracks under her, on the rock alone (never over the drop).
func _cracks(at: Vector2, p: Vector2) -> void:
	var im := Image.load_from_file(art.path_join("cracks.png"))
	for y in im.get_height():
		for x in im.get_width():
			var t: Vector2 = Iso.to_world(at + Vector2(x - ax["cracks"][0], y - ax["cracks"][1]))
			if not M.map.walkable(floori(t.x), floori(t.y)):
				im.set_pixel(x, y, Color(0, 0, 0, 0))
	var s := _put(M.look.flat_layer, "cracks", at)
	s.texture = ImageTexture.create_from_image(im)


func _poses(p: Vector2, at: Vector2) -> void:
	art = OS.get_environment("WS_QP_ART")
	ax = JSON.parse_string(FileAccess.get_file_as_string(art.path_join("art.json")))
	ax["shadow"] = [380, 230]
	var look = M.look
	var way: Vector2 = (p - h.world).normalized()
	# (the bars, the screen's writing away, and the light of the scene going down)
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	var cl := CanvasLayer.new()
	cl.layer = 60
	M.add_child(cl)
	for y in [0.0, V.y - roundf(V.y * 0.09)]:
		var r := ColorRect.new()
		r.color = Color.BLACK
		r.position = Vector2(0, y)
		r.size = Vector2(V.x, roundf(V.y * 0.09))
		cl.add_child(r)
	M._hud.card_only = true
	M._hud.queue_redraw()
	if M._mini != null:
		M._mini.visible = false
	for c in M.get_children():
		if c is CanvasLayer and c != cl and c != M._hud and c != M._hud.get_parent() and OS.get_environment("WS_QP_UI") == "1":
			print("QP layer ", c.name, " ", c.layer, " ", c.get_script())
	var dim := ColorRect.new()
	dim.color = Color(0.03, 0.02, 0.09, 0.0)
	dim.size = V
	var cd := CanvasLayer.new()
	cd.layer = 1
	M.add_child(cd)
	cd.add_child(dim)
	# THE EMPTY PERCH
	var was: Vector2 = h.world
	var far := 6.0
	while far < 16.0 and M._doors.in_ground(M._free_near(p - way * far)):
		far += 0.5
	h.world = M._free_near(p - way * far)
	await _frames(4)
	print("QP first sight from ", h.world.distance_to(p), " tiles")
	await _shot("1_empty", h.position + Vector2(0, -24), 1.0)
	h.world = was
	await _frames(4)
	# HER SHADOW
	dim.color.a = 0.22
	_shadow(h.world + way * 0.6, way, 1.8)
	await _shot("2_shadow", h.position + Vector2(0, -20) + (at - h.position) * 0.12, 1.0)
	_clear()
	dim.color.a = 0.0
	# THE FEATHER, come down before his feet
	var fa: Vector2 = h.world + way * 2.3
	_put(look.flat_layer, "feather", Iso.to_screen(fa.x, fa.y))
	await _shot("2b_feather", h.position + Vector2(0, -30), 2.0)
	_clear()
	# (what of the place stands across her legs, gone while she has the scene: the nest in one laying, the pole and the stone in another)
	for n in look.stands.get_children():
		if n is Sprite2D and n.texture != null and n.position.distance_to(at) < 260.0 and n.position.y > at.y - 70.0:
			var box := Rect2(n.position + n.offset, n.region_rect.size if n.region_enabled else n.texture.get_size())
			if box.intersects(Rect2(at + Vector2(-46, -110), Vector2(92, 110))):
				n.visible = false
				print("QP put out of the way: ", box.size, " at ", n.position - at)
	# SHE LANDS
	_cracks(at, p)
	_put(look.stands, "dust_far", at, -40.0)
	_put(look.stands, "land", at)
	_put(look.stands, "dust_near", at, 60.0)
	# (the stone broken off the edge, which is behind her and to the side the drop is: going out and down)
	var out: Vector2 = Iso.to_screen(-way.x, -way.y).normalized() * -1.0
	if way.x < 0.0:
		out = Vector2(-1, 0)
	else:
		out = Vector2(1, 0)
	var fly := [["chunk_0", 252, 6, 0.3], ["chunk_1", 176, -44, 1.0], ["chunk_2", 306, -70, 2.0], ["chunk_3", 214, 62, 0.7], ["chunk_4", 138, 30, 1.7], ["chunk_5", 330, 30, 2.4], ["chunk_6", 120, -80, 0.2], ["chunk_6", -90, 74, 1.2], ["chunk_7", 284, 92, 0.0], ["chunk_5", -150, 58, 0.5], ["chunk_7", -190, 20, 0.0]]
	for c in fly:
		c[1] = c[1] * out.x
	for c in fly:
		_put(look.stands, c[0], at + Vector2(c[1], c[2]), 0.0, c[3]).z_index = 1
	var blown := [["blown_0", 236, 20, 0.0], ["blown_1", -262, -120, 0.0], ["blown_2", 128, 52, 0.0], ["blown_3", -62, -176, 0.0], ["blown_4", 96, -186, 0.0]]
	for c in blown:
		_put(look.stands, c[0], at + Vector2(c[1], c[2]), 0.0, c[3]).z_index = 2
	look.spot(at / 2.0 + Vector2(0, -40), 200.0, 1.0)
	await _shot("3_lands", at + Vector2(0, -88), 1.78)
	_clear()
	# SHE SCREAMS
	_cracks(at, p)
	_put(look.stands, "scream_front" if way.x < -0.7 else "scream_frontL", at)
	await _shot("4_scream", at + Vector2(58.0 * (1.0 if way.x < 0.0 else -1.0), -70), 1.45)
