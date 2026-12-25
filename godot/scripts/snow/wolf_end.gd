## HIS END ON THE FROZEN LAKE (snow/wolf_lake.gd), the beats of his end in the wood (act1/wolf_looks.gd Ending): the snow that hangs in the air stands still,
## and falls, all of it at once, he with it; and as it lies he stands up the lake, before the fall, in the open. It is quiet; stars. The last of the wind sweeps the ice bare, and the lake is a mirror: the fall and the moon stand in it
## upside down, and the wolf too. Thin as breath he looks at the hero; with the last shred he is gone. IN THE ICE HE IS NOT: there he stands a moment longer,
## black and whole, turns round, and trots away under it into the dark.
extends Node

const Iso := preload("res://scripts/iso.gd")
const Looks := preload("res://scripts/act1/wolf_looks.gd")

const FALLS := 0.95
const SWEPT := [1.6, 3.15]
const GONE := 5.4
const TURNS := 6.35
const TROTS := 6.85
const OVER := 10.3
const PACE := 1.9
## Where he may stand then: before the fall's light in the ice, nothing between him and us (dots from the lake's middle).
const STANDS := [Vector2(52, -84), Vector2(-86, -80), Vector2(176, -84)]

const MIRROR := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D pic : filter_nearest, repeat_disable;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform sampler2D drift : filter_linear, repeat_enable;
uniform vec2 org;
uniform vec2 from;
uniform float k = 0.0;
uniform float clock = 0.0;
const vec2 TILE = vec2(1024.0, 512.0);
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 p = floor(w) + 0.5;
	int d = int(texelFetch(pic, ivec2(p - org), 0).r * 255.0 + 0.5) - 1;
	if (d < 0) { discard; }
	// (swept from where he stands outward, ragged along the wind; the snow goes before it in a pale lip)
	vec2 a = vec2(p.x + p.y * 0.40, p.y * 2.0 - p.x * 0.25);
	float n = (texture(grain, vec2(a.x * 0.5, a.y * 0.8) / TILE).r - 0.55) * 520.0 + (texture(drift, vec2(a.x * 0.8 - clock * 60.0, a.y * 1.4) / TILE).g - 0.5) * 190.0;
	float e = k * 2100.0 - 260.0 - length((p - from) * vec2(1.0, 1.9)) + n;
	if (e < 0.0) { discard; }
	vec3 c = texelFetch(tones, ivec2(d, 0), 0).rgb;
	if (e < 16.0 && k < 1.0) { COLOR = vec4(texelFetch(tones, ivec2(15, 0), 0).rgb, 1.0); }
	else if (e < 44.0 && k < 1.0) { COLOR = vec4(texelFetch(tones, ivec2(12, 0), 0).rgb, 0.85); }
	else {
		// (what is light in it stays light; the rest lies deep, in the ice's own green)
		bool moon = d >= 38 && d <= 40;
		float l = dot(c, vec3(0.3, 0.6, 0.1));
		if (!moon) { c = mix(c * vec3(0.56, 0.70, 0.82), vec3(0.045, 0.125, 0.20), 0.30 - 0.22 * l); }
		COLOR = vec4(c, 1.0);
	}
}
"""

var m
var ground
var hero
var lake
var t := 0.0
var _mir: Polygon2D
var _mat: ShaderMaterial
var _he: Twin
var _it: Twin
var _hang: Hang
var _face := Vector2(1, 0)
var _away := Vector2(0, -1)
var _at := Vector2.ZERO
var m_at := Vector2.ZERO
var _from := Vector2.ZERO
var _gait := 0.0


## WHAT STANDS IN THE ICE OF ONE WHO STANDS ON IT: his own picture turned over along the line he stands on (`slope`: how that line falls on the screen).
class Twin extends Sprite2D:
	var of: Sprite2D = null
	var slope := 0.0

	func _init() -> void:
		centered = false

	func stand(at: Vector2) -> void:
		transform = Transform2D(Vector2(1.0, 2.0 * slope), Vector2(0.0, -1.0), at.round())

	func _process(_dt: float) -> void:
		if of == null:
			return
		if not is_instance_valid(of):
			queue_free()
			return
		texture = of.texture
		offset = of.offset
		flip_h = of.flip_h
		region_enabled = of.region_enabled
		if of.region_enabled:
			region_rect = of.region_rect
		visible = of.is_visible_in_tree()
		var g := of.global_transform
		slope = 0.0
		transform = Transform2D(Vector2(g.x.x, 0.0), Vector2(0.0, -g.y.y), (g.origin * Vector2(1, 1)).round())


## THE SNOW THAT HANGS IN THE AIR: it stands still; it falls, all at once; where each flake lands it jumps once and lies.
class Hang extends Node2D:
	var q: Array = []
	var t := 0.0
	var falls := 0.5

	## The snow that he is made of: he falls with it, and stands up out of it there.
	func he(at: Vector2, late: float) -> void:
		for i in 150:
			var a := randf() * TAU
			var o := sqrt(randf())
			q.append([at - position + Vector2(cos(a) * 92.0 * o, 14.0 * randf()), maxf(4.0, 62.0 - sin(a) * 52.0 * o), randi_range(1, 2), late + randf() * 0.16, [2, 3, 4, 4, 6][randi() % 5], randf() * TAU])

	func _init() -> void:
		z_index = 3
		for i in 640:
			q.append([Vector2(randf_range(-900, 900), randf_range(-420, 460)), 30.0 + 460.0 * pow(randf(), 1.3), randi_range(0, 2), randf() * 0.10, [2, 2, 3, 3, 4, 6][randi() % 6], randf() * TAU])

	func _process(dt: float) -> void:
		t += dt
		queue_redraw()
		if t > 3.1:
			queue_free()

	func _draw() -> void:
		const C := [Color("#aebddf"), Color("#d0dcf0"), Color("#f2f8ff")]
		for e in q:
			var s: float = maxf(0.0, t - falls - float(e[3]))
			var h: float = float(e[1]) - 620.0 * s * s - 60.0 * s
			var c: Color = C[e[2]]
			var r := float(e[4])
			if h > 0.0:
				c.a = smoothstep(0.0, 0.25, t)
				var at: Vector2 = (e[0] as Vector2) + Vector2(3.0 * sin(t * 1.1 + float(e[5])) * (1.0 if s <= 0.0 else 0.0), -h)
				# (falling it draws out)
				var long := minf(22.0, r + 26.0 * s)
				draw_rect(Rect2(at.round() - Vector2(0, long), Vector2(r, long)), c)
			else:
				var since := s - (sqrt(3600.0 + 4.0 * 620.0 * float(e[1])) - 60.0) / 1240.0
				if since < 0.34:
					c.a = 1.0 - since / 0.34
					for i in 3:
						draw_rect(Rect2(((e[0] as Vector2) + Vector2((i - 1) * (4.0 + 34.0 * since), -26.0 * sin(PI * since / 0.34) * (0.4 + 0.3 * i))).round(), Vector2(2, 2)), c)


func _ready() -> void:
	lake = ground.lake
	_mat = ShaderMaterial.new()
	_mat.shader = Shader.new()
	_mat.shader.code = MIRROR
	var org: Vector2 = lake.mid + Vector2(lake.land["bare"]["x"], lake.land["bare"]["y"])
	for q in [["pic", load(lake.DIR + "mirror.png")], ["tones", lake.tones], ["grain", load("res://assets/fx/wolf_billows.png")], ["drift", load("res://assets/fx/wolf_drifts.png")], ["org", org]]:
		_mat.set_shader_parameter(q[0], q[1])
	_mir = Polygon2D.new()
	var z := Vector2(lake.land["bare"]["w"], lake.land["bare"]["h"])
	_mir.polygon = PackedVector2Array([org, org + Vector2(z.x, 0), org + z, org + Vector2(0, z.y)])
	_mir.material = _mat
	_mir.visible = false
	lake.flats.add_child(_mir)
	_hang = Hang.new()
	_hang.falls = FALLS
	m.mgr.stands.add_child(_hang)
	_hang.position = _eye_at()
	_hang.he(m.position, 0.0)


func _eye_at() -> Vector2:
	return hero.position + hero.look_up


## (the two of them in the ice: he from then on, wherever he goes; the wolf in its own colours, whatever becomes of him)
func _twins() -> void:
	_he = Twin.new()
	_he.of = hero._sprite
	_he.material = hero._sprite.material
	_he.modulate = Color(0.60, 0.72, 0.90)
	lake.flats.add_child(_he)
	_it = Twin.new()
	_it.material = preload("res://scripts/act1/mistwolf_anew.gd").ink()
	lake.flats.add_child(_it)
	_face = Vector2(1, 0) if m.face.x >= m.face.y else Vector2(0, 1)
	# (he turns his back on him, and goes out of the light that the fall throws into the ice, into the dark beside it)
	_away = Vector2(-1, 1).normalized() if _face.x > 0.0 else Vector2(1, -1).normalized()
	_at = m.world


func _show_it(f: Vector2, list: String, i: int) -> void:
	if not is_instance_valid(m) or m.art == null:
		return
	var n: int = m.art.count(m.art.side_of(f.x, f.y)[0], list)
	if n == 0:
		return
	var got: Dictionary = m.art.frame(f.x, f.y, list, posmod(i, n))
	if got.get("tex") == null or (got["tex"] as AtlasTexture).atlas == null:
		return
	_it.texture = got["tex"]
	_it.offset = got["offset"]
	_it.flip_h = got["flip"]
	var s := Iso.to_screen(f.x, f.y)
	_it.slope = 0.0 if absf(s.x) < 1.0 else clampf(s.y / s.x, -0.5, 0.5)
	_it.scale = Vector2.ONE
	_it.stand(Iso.to_screen(_at.x, _at.y))


func _process(dt: float) -> void:
	if not is_instance_valid(ground) or not is_instance_valid(hero):
		queue_free()
		return
	var was := t
	t += dt
	ground.fresh()
	ground.squall_to = 0.0
	ground.still = true
	ground.amount = 1.0 - smoothstep(0.5, 1.3, t)
	ground.deep = move_toward(ground.deep, 1.0, dt)
	ground.dusk = move_toward(ground.dusk, 0.0, dt * 2.0)
	lake.stars = smoothstep(1.5, 3.1, t)
	if was < FALLS and t >= FALLS:
		lake.sound("wolfn_hush")
		for i in lake.firs.size():
			lake.slides(i, 0.05 + 0.25 * randf())
	if was < SWEPT[0] and t >= SWEPT[0]:
		_twins()
		_mir.visible = true
		_from = Iso.to_screen(m.world.x, m.world.y) if is_instance_valid(m) else hero.position
		_mat.set_shader_parameter("from", _from)
		lake.sound("wolfn_sweep")
		if not ResourceLoader.exists("res://assets/sound/wolfn_sweep_1.mp3"):
			m.mgr.sfx.play("wolfn_wind", -3.0)
	if _mir.visible:
		_mat.set_shader_parameter("k", smoothstep(SWEPT[0], SWEPT[1], t))
		_mat.set_shader_parameter("clock", t)
	if was < TROTS and t >= TROTS:
		lake.sound("wolfn_under")
	if _it != null and is_instance_valid(_it):
		_in_the_ice(dt)
	# (seen in it as soon as the ice under them is swept)
	if _he != null and is_instance_valid(_he) and is_instance_valid(m):
		var far: float = (hero.position - _from).length() / 520.0
		_he.modulate.a = smoothstep(0.35 + 0.35 * far, 0.7 + 0.35 * far, t - SWEPT[0])
	if is_instance_valid(m) and t < 1.6:
		_with_the_snow(was)
	if is_instance_valid(m) and m._sprite != null and t < GONE + 0.2:
		_thins(was)
	_look()
	if t > OVER + 2.5:
		queue_free()


## He falls with the snow; and there he stands.
func _with_the_snow(was: float) -> void:
	if was < 1.07 and t >= 1.07:
		for q in STANDS:
			var w: Vector2 = Vector2(q.x / 32.0 + q.y / 16.0, q.y / 16.0 - q.x / 32.0) * 0.5 + lake.middle
			if w.distance_to(hero.world) > 2.7 or q == STANDS[-1]:
				m.world = w
				break
		m._place()
		var d := Iso.to_screen(hero.world.x - m.world.x, hero.world.y - m.world.y)
		m.face = Vector2(1, 0) if d.x >= 0.0 else Vector2(0, 1)


## Up there: thinner and thinner, paler and paler; the last of him is one eye.
func _thins(was: float) -> void:
	var thin := lerpf(lerpf(1.0, 0.88, smoothstep(0.8, 2.0, t)), 0.5, smoothstep(3.0, 4.1, t)) * (1.0 - smoothstep(4.4, GONE, t))
	thin *= 1.0 - smoothstep(0.66, 0.98, t) + smoothstep(1.15, 1.6, t)
	m._sprite.modulate.a = thin
	var pale := 0.42 * smoothstep(0.9, 2.2, t) + 0.58 * smoothstep(3.0, 4.2, t)
	var c: Color = m._sprite.modulate
	m.modulate = Color(1.0 / maxf(0.3, c.r), 1.0 / maxf(0.3, c.g), 1.0 / maxf(0.3, c.b))
	if m._sprite.material is ShaderMaterial:
		m._sprite.material.set_shader_parameter("ink", preload("res://scripts/act1/mistwolf_anew.gd").breath(0.10 + 0.55 * pale))
	if was < GONE - 0.35 and t >= GONE - 0.35:
		var e := Looks.Eye.new()
		e.right = m.face.x > m.face.y
		e.position = m.position + Vector2(74.0 if e.right else -74.0, 1)
		e.up = 78.0
		e.k = 1.6
		m.mgr.stands.add_child(e)
		e.create_tween().tween_property(e, "want", 0.0, 0.0).set_delay(0.75)
		m.mgr.sfx.play("wolfn_shred", 0.0)


## Down there: he stands as he stood, whole; he turns round; he goes, and the dark takes him.
func _in_the_ice(dt: float) -> void:
	if t < GONE + 0.05 and is_instance_valid(m) and m._sprite != null and m._sprite.texture != null:
		_at = m.world
		m_at = _at
		_it.texture = m._sprite.texture
		_it.offset = m._sprite.offset
		_it.flip_h = m._sprite.flip_h
		_it.slope = 0.5 if _face.x > 0.0 else -0.5
		_it.stand(Iso.to_screen(_at.x, _at.y))
	elif t < TURNS:
		_show_it(_face, "idle", floori(t * 12.0))
	else:
		var u := smoothstep(TURNS, TROTS, t)
		var side: Vector2 = _face.rotated(_face.angle_to(_away) * (roundf(u * 3.0) / 3.0))
		var go := smoothstep(TROTS - 0.25, TROTS + 0.35, t)
		_at += _away * PACE * go * dt
		_gait += dt * lerpf(9.0, 30.0, go)
		_show_it(side.normalized(), "walk", floori(_gait))
	for f in [_face, _face.rotated(_face.angle_to(_away) / 3.0), _face.rotated(_face.angle_to(_away) / 1.5), _away]:
		if t > 3.0 and is_instance_valid(m) and m.art != null:
			m.art.want("walk", m.art.side_of(f.x, f.y)[0])
			m.art.want("idle", m.art.side_of(_face.x, _face.y)[0])
	var dark := smoothstep(TROTS + 2.2, OVER - 0.1, t)
	_it.modulate = Color(1, 1, 1, smoothstep(SWEPT[0] + 0.30, SWEPT[0] + 0.75, t)).lerp(Color(0.16, 0.24, 0.40, 0.0), dark)
	if t > OVER:
		_it.queue_free()
		_it = null


## The whole lake, the fall over it and in it; then down to the one who is still there; then back.
func _look() -> void:
	if not hero.alive or t < FALLS or t > OVER:
		return
	hero.look_pace = 1.7
	if t < GONE - 0.1 or _it == null:
		# (from the moon over the fall down to the moon in the ice, and he in it wherever he stands)
		var top: float = lake.mid.y - 644.0
		var low: float = maxf(lake.mid.y + 192.0, hero.position.y + 40.0)
		hero.look_zoom_want = clampf(hero.get_viewport_rect().size.y / (low - top), 0.62, 0.72)
		hero.look_want = Vector2(lake.mid.x + clampf(hero.position.x - lake.mid.x, -190.0, 190.0), (top + low) / 2.0) - hero.position
	else:
		hero.look_zoom_want = 1.16
		hero.look_pace = 2.0
		# (the picture stands; he goes out of it)
		hero.look_want = Iso.to_screen(m_at.x, m_at.y) + Vector2(70.0 * signf(_away.x - _away.y), 26 + clampf((hero.position.y - lake.mid.y) * 0.25, -20.0, 40.0)) - hero.position
