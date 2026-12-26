## WHAT THE MIST WOLF'S FIGHT THOUGHT ANEW SHOWS BESIDE THE WOLF AND ITS FOG (act1/wolf_fight.gd): the single eyes that burn in the fog and in the dark
## under the trees, the smoke one of them breathes, the wolves that run in its wave, the wind at its end and the view that wind lays bare. Drawn on the
## picture's own dots, in flat pieces; each stands among what stands, at its own foot.
extends RefCounted

const FOG := [Color("#585a90"), Color("#797dae"), Color("#9fa5cb"), Color("#c9cfe6"), Color("#ecf0fa")]


## ONE EYE: a slanted almond that burns; `lid` 0 a slit; `up` how high over its foot; `k` how big; it looks to the right, or not.
class Eye extends Node2D:
	var up := 34.0
	var k := 2.7
	var right := true
	var open := 0.0
	var want := 1.0
	## (the wolf's own blinks, and breathes)
	var wolf := false
	var flare := 0.0
	var t := 0.0
	var quick := 0.16

	func _process(dt: float) -> void:
		t += dt
		open = move_toward(open, want, dt / quick)
		visible = open > 0.01
		if visible:
			queue_redraw()
		elif want <= 0.0 and t > 0.3:
			queue_free()

	func _p(u: float, v: float) -> Vector2:
		return Vector2((u if right else -u) * k, v * k - up).snapped(Vector2(2, 2))

	func _draw() -> void:
		var lid := open
		if wolf and t > 0.9:
			# (it blinks, every eight tenths of a second)
			var b := fmod(t, 0.8)
			lid *= 0.0 if b < 0.13 else 1.0
		var h := maxf(0.16, lid) * (1.0 + 0.35 * flare)
		for q in [[15.0, 0.10], [10.0, 0.16], [6.5, 0.28]]:
			var pts := PackedVector2Array()
			for i in 12:
				var a := i * TAU / 12.0
				pts.append(Vector2(cos(a) * float(q[0]) * k * (1.0 + 0.5 * flare), sin(a) * float(q[0]) * 0.7 * k - up).snapped(Vector2(2, 2)))
			draw_colored_polygon(pts, Color(0.63, 0.12, 0.15, float(q[1]) * open * (1.0 if lid > 0.3 else 0.5)))
		_shape([[-7.5, -4 * h], [-2, -4.2 * h], [4, -0.8 * h], [7.5, 2.8], [2, 3.6 * h + 0.4], [-4, 1.6 * h]], Color("#1a0814"))
		_shape([[-6, -2.9 * h], [-1.6, -3 * h], [3.4, 0], [5.8, 2.1], [1.6, 2.4 * h], [-3.4, 0.8 * h]], Color("#d62c26"))
		if lid > 0.3:
			_shape([[-4, -2 * h], [-1, -2 * h], [2.6, 0.3], [1.2, 1.6 * h], [-2.6, 0.2 * h]], Color("#ff8a2c"))
			_shape([[-1.6, -1.5 * h], [0.6, -1], [1.6, 0.6], [-0.6, 0.4]], Color("#ffe896"))
		if wolf and t > 0.35:
			_breath(t - 0.35)

	func _shape(q: Array, c: Color) -> void:
		var pts := PackedVector2Array()
		for p in q:
			var s := _p(p[0], p[1])
			if pts.is_empty() or pts[-1] != s:
				pts.append(s)
		if pts.size() > 2 and not Geometry2D.triangulate_polygon(pts).is_empty():
			draw_colored_polygon(pts, c)

	## (its breath: two soft curls of smoke, one taller than the other; each comes out thin, swells, rolls itself up at its top and thins away as the next
	## one starts)
	func _breath(age: float) -> void:
		var s := 1.0 if right else -1.0
		for r in 2:
			var life := fposmod(age - r * 0.35, 1.9) if age > r * 0.35 else -1.0
			if life < 0.0:
				continue
			var out_ := smoothstep(0.0, 0.62, life)
			var thin := 1.0 - smoothstep(1.15, 1.85, life)
			if thin <= 0.0:
				continue
			var way := -s
			var at := Vector2((7.0 - r * 15.0) * s, -up - 5.0 - 20.0 * smoothstep(0.9, 1.9, life))
			var th: float = -PI / 2.0 - [0.12, 0.34][r] * way
			var mid_ := PackedVector2Array()
			var wide := PackedFloat32Array()
			var n: int = [40, 27][r]
			for j in n:
				var u := j / float(n - 1)
				if u > out_ + 0.02:
					break
				# (up in one slow S, and then round and round, closer and closer)
				th += 0.19 * cos(u * [10.0, 7.4][r] + [2.2, 1.2][r] + life * 0.9) * way + (0.20 + 0.42 * smoothstep(0.66, 1.0, u)) * smoothstep(0.60, 0.72, u) * way
				at += Vector2.from_angle(th) * (3.0 if r == 0 else 2.7) * (1.0 - 0.45 * u)
				mid_.append(at)
				wide.append((1.6 + 7.4 * pow(sin(PI * clampf(0.06 + 0.86 * u, 0.0, 1.0)), 0.8)) * (0.8 + 0.7 * smoothstep(0.7, 1.8, life)))
			_ribbon(mid_, wide, 1.0, Color(FOG[2], 0.42 * thin))
			_ribbon(mid_, wide, 0.62, Color(FOG[3], 0.50 * thin))
			_ribbon(mid_, wide, 0.26, Color(FOG[4], 0.55 * thin))

	func _ribbon(mid_: PackedVector2Array, wide: PackedFloat32Array, part: float, c: Color) -> void:
		if mid_.size() < 3:
			return
		var a := PackedVector2Array()
		var b := PackedVector2Array()
		for j in mid_.size():
			var d := (mid_[mini(j + 1, mid_.size() - 1)] - mid_[maxi(j - 1, 0)]).normalized().orthogonal() * maxf(0.8, wide[j] * part)
			a.append((mid_[j] + d).round())
			b.append((mid_[j] - d).round())
		for j in mid_.size() - 1:
			draw_primitive(PackedVector2Array([a[j], a[j + 1], b[j + 1], b[j]]), PackedColorArray([c, c, c, c]), PackedVector2Array())


## SMOKE from the one eye that goes round him like a fin: dots of it left behind and going up.
class Trail extends Node2D:
	var bits: Array = []

	func puff(at: Vector2, hot: bool) -> void:
		bits.append([at, 0.0, randf_range(1.6, 3.6), hot, randf_range(-9.0, 9.0)])

	func _process(dt: float) -> void:
		for i in range(bits.size() - 1, -1, -1):
			bits[i][1] += dt
			bits[i][0] += Vector2(float(bits[i][4]), -34.0) * dt
			if float(bits[i][1]) > 0.9:
				bits.remove_at(i)
		queue_redraw()

	## (one thin ribbon of it, from the eye up and back, broadest at its middle)
	func _draw() -> void:
		for i in range(1, bits.size()):
			var a: Vector2 = bits[i - 1][0]
			var b: Vector2 = bits[i][0]
			if a.distance_to(b) > 26.0:
				continue
			var n := maxi(1, ceili(a.distance_to(b) / 2.0))
			for j in n:
				var k := j / float(n)
				var u: float = lerpf(bits[i - 1][1], bits[i][1], k) / 0.9
				var w := maxf(2.0, roundf(2.4 * sin(PI * clampf(0.1 + u, 0.0, 1.0))) * 2.0)
				draw_rect(Rect2((a.lerp(b, k) - position - Vector2(w, w) / 2.0).snapped(Vector2(2, 2)), Vector2(w, w)), Color("#ff8a2c") if u < 0.06 else FOG[4 if u < 0.5 else 3])


## MOONLIT MIST AMONG THE TRUNKS behind it as it cries on its rock (its page has a shaft of pale light there): black before the black wood it were not seen.
## Three flat steps, torn; it stands `stays` seconds and goes.
class Behind extends Polygon2D:
	var t := 0.0
	var stays := 2.6
	const CODE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform float k = 0.0;
uniform float t = 0.0;
varying vec2 v;
void vertex() { v = VERTEX; }
void fragment() {
	vec2 p = floor(v) + 0.5;
	// (a shaft of it, leaning as the moon does, broad and torn at its foot)
	float x = (p.x + 0.30 * (p.y + 150.0)) / (150.0 + 0.10 * (p.y + 330.0));
	float y = (p.y + 140.0) / 230.0;
	float n = texture(grain, (p * vec2(1.3, 0.62) + vec2(t * 16.0, -t * 3.0)) / vec2(1024.0, 512.0)).r;
	float f = texture(grain, (p * vec2(2.2, 1.1) - vec2(t * 22.0, 0.0)) / vec2(1024.0, 512.0)).g - 0.5;
	float e = k * 1.15 - x * x * 0.9 - y * y * 0.75 + (n - 0.55) * 0.75 + f * 0.5 - 1.5 * smoothstep(-90.0, 10.0, p.y);
	if (e < 0.10) { discard; }
	COLOR = e > 0.78 ? vec4(0.66, 0.71, 0.87, 0.72) : e > 0.42 ? vec4(0.50, 0.55, 0.74, 0.62) : vec4(0.36, 0.41, 0.60, 0.50);
}"""

	func _ready() -> void:
		polygon = PackedVector2Array([Vector2(-330, -370), Vector2(330, -370), Vector2(330, 90), Vector2(-330, 90)])
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = CODE
		m.set_shader_parameter("grain", load("res://assets/fx/wolf_billows.png"))
		material = m

	func _process(dt: float) -> void:
		t += dt
		material.set_shader_parameter("k", smoothstep(0.0, 0.7, t) * (1.0 - smoothstep(stays, stays + 0.8, t)))
		material.set_shader_parameter("t", t)
		if t > stays + 0.9:
			queue_free()


## THE WIND: long shreds of the fog, lens after lens, all one way; as many as `much` says.
class Wind extends Node2D:
	const WAY := Vector2(0.97, -0.22)
	var much := 0.0
	var t := 0.0
	var box := Vector2(760, 420)
	var _q: Array = []

	func _ready() -> void:
		z_index = 3
		for i in 64:
			_q.append([randf(), randf(), randf_range(0.7, 1.35), randf_range(20.0, 86.0), randi() % 3, randf()])

	func _process(dt: float) -> void:
		t += dt
		visible = much > 0.01
		queue_redraw()

	func _draw() -> void:
		for i in _q.size():
			var q: Array = _q[i]
			if float(q[5]) > much:
				continue
			var u := fposmod(float(q[0]) + t * 0.85 * float(q[2]), 1.0)
			var at := Vector2((u - 0.5) * box.x * 2.0, (float(q[1]) - 0.5) * box.y * 1.6 + 26.0 * sin(u * 7.0 + float(q[1]) * 20.0)) + WAY * 40.0 * u
			var L: float = float(q[3])
			# (a wisp: thick before its middle, thin at both ends, bent as the air bends it)
			var bow := (0.10 + 0.22 * float(q[1])) * sin(t * 2.0 * float(q[2]) + float(q[0]) * 9.0)
			var wide := L * 0.085 + 1.5
			var top := PackedVector2Array()
			var under := PackedVector2Array()
			for j in 9:
				var v := j / 8.0
				var c0 := at + WAY * L * (v * 2.0 - 1.0) + WAY.orthogonal() * L * bow * (1.0 - pow(v * 2.0 - 1.0, 2.0)) + Vector2(0, 0.10 * L * sin(v * 8.0 + float(q[0]) * 20.0))
				var w := wide * pow(sin(PI * pow(v, 0.7)), 1.3) + 0.8
				top.append((c0 + Vector2(0, -w)).round())
				under.append((c0 + Vector2(0, w * 0.7)).round())
			var c: Color = FOG[1 + int(q[4])]
			for j in 8:
				draw_primitive(PackedVector2Array([top[j], top[j + 1], under[j + 1], under[j]]), PackedColorArray([c, c, c, c]), PackedVector2Array())
			draw_polyline(top, FOG[mini(4, 2 + int(q[4]))], 2.0)


## THE VIEW: laid behind the glade's own rim (tools/mist_wolf_vista.py), as a bank of fog drifts off it; it closes again when the wolf is long gone.
class View extends Sprite2D:
	var t := 0.0
	var stays := 7.5
	const CODE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform float bare = 0.0;
uniform float t = 0.0;
void fragment() {
	vec2 d = floor(UV / TEXTURE_PIXEL_SIZE);
	vec4 c = texture(TEXTURE, UV);
	// (blown clear from the left; what still covers it goes ragged, its edge pale)
	float n = texture(grain, d / vec2(210.0, 90.0) + vec2(-t * 0.35, 0.0)).r + 0.4 * texture(grain, d / vec2(70.0, 26.0) + vec2(-t * 0.6, 0.0)).g;
	float side = smoothstep(0.0, 0.06, UV.x) * smoothstep(0.0, 0.06, 1.0 - UV.x);
	float e = bare * 2.3 - UV.x * 0.75 - n * 0.6 - (1.0 - side) * 0.7;
	if (c.a < 0.5 || e < 0.0) { discard; }
	COLOR = e < 0.05 ? vec4(0.93, 0.94, 0.98, 1.0) : e < 0.14 ? vec4(0.62, 0.65, 0.80, 1.0) : e < 0.24 ? vec4(mix(c.rgb, vec3(0.40, 0.43, 0.62), 0.7), 1.0) : vec4(c.rgb, 1.0);
}"""

	func _ready() -> void:
		texture = load("res://assets/fx/wolf_vista.png")
		scale = Vector2(2, 2)
		centered = false
		offset = Vector2(-texture.get_width() / 2.0, -texture.get_height() + 8.0)
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = CODE
		m.set_shader_parameter("grain", load("res://assets/fx/wolf_fog.png"))
		material = m

	func _process(dt: float) -> void:
		t += dt
		var k := smoothstep(0.0, 1.5, t) * (1.0 - smoothstep(stays, stays + 2.2, t))
		material.set_shader_parameter("bare", k)
		material.set_shader_parameter("t", t)
		if t > stays + 2.3:
			queue_free()


## ITS END (wolf_fight.gd died): the first wind in this wood blows the fog out of it, and what was behind the fog is seen; it stands in the open, thin as
## breath, and looks at him; with the last shred it is gone.
class Ending extends Node:
	var m
	var ground
	var hero
	var wind: Wind
	var view = null
	var t := 0.0
	const GONE := 5.0
	const FAR := 0.93

	func _ready() -> void:
		wind = Wind.new()
		m.mgr.stands.add_child(wind)
		m.mgr.sfx.play("wolfn_wind", 0.0)

	func _process(dt: float) -> void:
		if not is_instance_valid(ground) or not is_instance_valid(hero):
			queue_free()
			return
		var was := t
		t += dt
		ground.fresh()
		ground.amount = 1.0 - smoothstep(0.15, 1.7, t)
		ground.deep = move_toward(ground.deep, 1.0, dt)
		ground.dusk = move_toward(ground.dusk, 0.0, dt * 2.0)
		wind.much = smoothstep(0.0, 0.5, t) * (1.0 - 0.72 * smoothstep(1.4, 2.4, t)) * (1.0 - smoothstep(GONE - 0.5, GONE + 0.8, t))
		wind.position = hero.position
		if was < 0.55 and t >= 0.55:
			view = View.new()
			var top: float = ground.mid.y - 175.0
			if ground.rock != Vector2.INF:
				top = preload("res://scripts/iso.gd").to_screen(ground.rock.x, ground.rock.y).y - 6.0
			view.position = Vector2(hero.position.x, top)
			m.mgr.stands.add_child(view)
		# (the eye goes up to it, and comes down again)
		if t > 0.5 and t < 6.2 and hero.alive:
			hero.look_pace = 2.4
			# (as far as the moon is whole in it, and he still in it at its foot; a little further off)
			var high_: float = (view.position.y - 404.0 if view != null and is_instance_valid(view) else ground.mid.y - 480.0) + 292.0 / FAR
			hero.look_zoom_want = FAR
			# (it is miles off: as he goes it goes with him, and its ends are never seen)
			if view != null and is_instance_valid(view):
				view.position.x = roundf(hero.position.x)
			hero.look_want = Vector2(0, clampf(high_ + 24.0 - hero.position.y, -258.0, -90.0))
		if is_instance_valid(m) and m._sprite != null:
			var thin := lerpf(lerpf(0.96, 0.84, smoothstep(0.4, 1.6, t)), 0.5, smoothstep(2.6, 3.7, t)) * (1.0 - smoothstep(4.0, GONE, t))
			m._sprite.modulate.a = thin
			# (paler and paler: it is only its fog now. Its own colours, not the night's blue)
			var pale := 0.42 * smoothstep(0.4, 1.8, t) + 0.58 * smoothstep(2.6, 3.8, t)
			var c: Color = m._sprite.modulate
			m.modulate = Color(1.0 / maxf(0.3, c.r), 1.0 / maxf(0.3, c.g), 1.0 / maxf(0.3, c.b))
			if m._sprite.material is ShaderMaterial:
				m._sprite.material.set_shader_parameter("ink", preload("res://scripts/act1/mistwolf_anew.gd").breath(0.10 + 0.55 * pale))
			# (the wind has carried it back from him a little: it stands in the open)
			var off: Vector2 = m.world - hero.world
			if t < 1.4 and off.length() < 3.6:
				var way: Vector2 = off.normalized() if off.length() > 0.2 else Vector2(-1, -1).normalized()
				var to: Vector2 = m.world + (way + (ground.home - m.world).limit_length(0.5)).normalized() * 1.9 * dt
				if m.mgr.clear(to.x, to.y, 0.4, false):
					m.world = to
					m._place()
			if was < GONE - 0.35 and t >= GONE - 0.35:
				var e := Eye.new()
				e.right = m.face.x > m.face.y
				e.position = m.position + Vector2(74.0 if e.right else -74.0, 1)
				e.up = 78.0
				e.k = 1.6
				m.mgr.stands.add_child(e)
				e.create_tween().tween_property(e, "want", 0.0, 0.0).set_delay(0.75)
				m.mgr.sfx.play("wolfn_shred", 0.0)
		if t > 12.0:
			wind.queue_free()
			queue_free()
