## FLOOR 12 ANEW, THE UNDERCITY (src/art/undercity_anew.ts made it; solid_place.gd draws it: read its head). Behind places_anew.gd's switch
## (`--placesanew=12`). What only this place has:
##   THE JARS: in each that burns a grain of honey light goes round; now and then one of them speaks and flares.
##   THE WHISPERING WALL: as he comes near, its jars and the light they give sink to a coal; once he has gone by they come back.
##   THE RIVER OF RATS in its trough along the far walls, all one way, never one that turns: one strip of pictures that slides, three deep near the
##     King. It is not to be fought, and it stops for nobody. In his hall they pour out of four pipes and are gone into the wall's foot. AS HE COMES OUT
##     THE RIVER RUNS DRY: he is made of them; it stays dry.
##   HIS SLUICES' iron goes up and down with their beat (act2/ratking.gd).
##   THE WATER goes the way the rats go; what stands by it is seen in it, upside down.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/undercity_anew/"
const Places := preload("res://scripts/places_anew.gd")
const RK := preload("res://scripts/act2/ratking.gd")
const REACH := 6.0

var _light_at := {}
var _jars := {}          # the burning jars by cells of eight tiles: [place on the screen, own number, whispers]
var _rats: Node2D
var _dry := 0.0          # 0 to 1: how far the river has run dry
var _hush := 0.0
var _hush_was := -1.0
var _rows := {}
var _night: Image
var _now: Image
var _way: Node2D
var _warp := -9.0
var _boss = null
var _onward := -1.0
var _giant := false
var _streaks := {}        # the lights that go down the water, by cells of eight tiles


static func here(where: String, name: String) -> bool:
	return Places.ON.has(12) and where == "floor12" and made(HERE, name)


func look_data() -> Dictionary:
	var d: Dictionary = super()
	d["traps"] = {"steps": 6, "spots": [], "spikes": []}
	if main == null or main.map == null:
		return d
	if main.map.waypoint is Dictionary:
		d["waypoint"] = {"wx": float(main.map.waypoint["x"]), "wy": float(main.map.waypoint["y"])}
	# (the two voices he is sent for, by the names the quests look for: act2/quest1115.gd, act3/quest1620.gd)
	var v := {}
	for j in [[main.map.jar, 0], [main.map.captain_jar, 1]]:
		if j[0] is Dictionary:
			v["jar%d" % int(j[0]["i"])] = {"kind": "jar", "at": {"tx": int(j[0]["tx"]), "ty": int(j[0]["ty"]), "variant": j[1]}}
	d["variants"] = v
	return d


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	by_day = false
	in_shade = Color(0.98, 0.9, 1.06)
	in_light = Color(1.24, 1.1, 0.9)
	deep_far = [0.5, Vector2(210, 90)]
	deep_near = [0.26, Vector2(-120, 60)]
	super(place, back, floor_layer)
	var more: Dictionary = head["more"]
	for j in more["jars"]:
		var at := Iso.to_screen(j[0], j[1]) - Vector2(0, float(j[2]) * ZPX)
		var c := Vector2i((at / 512.0).floor())
		if not _jars.has(c):
			_jars[c] = []
		_jars[c].append([at.round(), _rand(int(at.x), int(at.y)), int(j[3])])
	_rows = more["rows"]
	_giant = load("res://scripts/act2/ratking.gd").get("RATKING_GIANT") == true
	_night = _tones.get_image()
	_now = _night.duplicate()
	_way = Node2D.new()
	_way.position = Iso.to_screen(float(main.map.waypoint["x"]), float(main.map.waypoint["y"])) if main.map.get("waypoint") is Dictionary else Vector2.INF
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	_rats = Node2D.new()
	_rats.material = _rat_mat()
	_rats.draw.connect(_draw_rats)
	_flat.add_child(_rats)


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _rats == null:
		return
	_whisper(dt)
	_river(dt)
	_sluices()
	if _onward >= 0.0:
		_onward += dt
		_show("onward0", clampi(int(_onward * 9.0), 0, 3))
	var mid := _mid()
	if _way.position != Vector2.INF and _way.position.distance_squared_to(mid) < 640000.0:
		_way.queue_redraw()


# --- what it is told ---

func has_variant(name: String) -> bool:
	return name.begins_with("bell") or name.begins_with("jar") or name in ["muffled", "onward"]


func show_variant(name: String, k: float) -> void:
	if name.begins_with("bell") or name == "muffled":
		# (bells.gd: a small bell asleep, awake, rung to one side and the other, hanging still; the great one gagged, loose, rocking)
		var step := roundi(k * 4.0)
		_show("muffled0" if name == "muffled" else name, step if step < 4 else 0)
	elif name.begins_with("jar"):
		_show(name, 1 if k > 0.5 else 0)
		# (told to the look as its own states are: what is taken is taken for whoever asks it)
		if main != null and main.look != null and k > 0.5:
			main.look._shown[name] = {"nodes": [], "hg": [], "hs": []}
	elif name == "onward":
		_show("onward0", roundi(k * 3.0))


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name in ["warp", "onwarp"]:
		_warp = _t - from
	elif name == "onward" and _onward < 0.0:
		# (THE OUTFALL is burst out by the water behind it)
		_onward = from
		var m = _movers.get("onward0")
		if m != null:
			_burst(Iso.to_screen(m["at"].x, m["at"].y) - Vector2(0, 40), 40, 220.0)


func show_trap(i: int, beat: String, k: float, _pressed: bool) -> void:
	if beat == "up":
		_show("trap%d" % i, clampi(ceili(k * 6.0), 0, 6))
	else:
		_show("trap%d" % i, (2 if int(_t * 14.0) % 2 == 0 else 1) if beat == "warn" else 0)


## His sluices' iron, by the peril's own clock.
func _sluices() -> void:
	var t := -1.0
	if monsters != null and monsters.perils != null:
		for p in monsters.perils.list:
			if p is Dictionary and str(p.get("kind", "")) == "ratking:sluice":
				t = float(p["t"])
	for i in 4:
		_show("sluice%d" % i, clampi(roundi(RK.gate_up(t, i if i < 2 else i + 1) * 4.0), 0, 4) if t >= 0.0 else 0)


# --- the whispering wall ---

## (which of its own tones a thing has with no light on it, for each it has in the light)
const LEFT := [0, 1, 2, 2, 3, 3, 3, 4, 4]

func _whisper(dt: float) -> void:
	var near := INF
	for w in head["more"]["whisper"]:
		near = minf(near, Vector2(clampf(hero.world.x, w[0], w[2]), w[1]).distance_to(hero.world) if hero.world.y > float(w[1]) - 1.0 else INF)
	_hush = move_toward(_hush, 1.0 - smoothstep(5.5, 10.0, near), dt / (0.7 if near < 9.0 else 2.4))
	# (they talk among themselves: the whole wall trembles a little while he is far)
	var k := snappedf(lerpf(1.0 + 0.07 * sin(_t * 5.1) * sin(_t * 1.7), 0.34, _hush), 0.02)
	if is_equal_approx(k, _hush_was):
		return
	_hush_was = k
	for q in _rows["whisper"].size():
		var row := int(_rows["whisper"][q])
		for i in 9:
			var c := _night.get_pixel(row + i, 0)
			if q == 0:
				_now.set_pixel(row + i, 0, Color(minf(c.r * k, 1.0), minf(c.g * k * lerpf(0.86, 1.0, k), 1.0), minf(c.b * lerpf(k, 1.0, 0.25), 1.0)))
				continue
			# (what it lay on goes back to its own colours in the dark, a breath of honey left on it, so that no rim of the light is seen)
			var own := _night.get_pixel(int(_rows["dark"][0 if q < 3 else 1]) + int(LEFT[i]), 0)
			_now.set_pixel(row + i, 0, c.lerp(own, _hush * 0.86) * Color(k, k, k) if _hush < 0.01 else c.lerp(own, _hush * 0.86))
	(_tones as ImageTexture).update(_now)


# --- the river of rats ---

const PERIOD := 512
const HIGH := 30
const FRAMES := 4
## (each colour: its dark edge, its back, the honey on it, its tail and feet, its eye)
const FUR := [Color("#160b14"), Color("#54332d"), Color("#93603e"), Color("#b8806c"), Color("#ffe6a4")]
const FUR_BACK := [Color("#120a13"), Color("#382229"), Color("#4d302f"), Color("#74504e"), Color("#d8a060")]


## A RAT AT THE RUN, forty-four dots long, its picture `f` of four: gathered under itself, thrown forward; what of it is at (x, y): 0 nothing, 1 to 5.
static func _cap(p: Vector2, a: Vector2, b: Vector2, ra: float, rb: float) -> float:
	var t := clampf((p - a).dot(b - a) / maxf(0.01, (b - a).length_squared()), 0.0, 1.0)
	return p.distance_to(a.lerp(b, t)) - lerpf(ra, rb, t)


static func _rat_body(p: Vector2, hump: float) -> float:
	return minf(minf(_cap(p, Vector2(14, 15), Vector2(21, 13.0 - hump), 6.4, 6.2), _cap(p, Vector2(21, 13.0 - hump), Vector2(28, 14.5), 6.2, 4.9)), minf(_cap(p, Vector2(28, 14.5), Vector2(33, 14.5), 4.6, 3.9), _cap(p, Vector2(33, 14.0), Vector2(41, 16.5), 3.9, 1.2)))


static func _rat_at(x: float, y: float, f: int) -> int:
	var st: float = [0.0, 0.55, 1.0, 0.5][f]
	var p := Vector2(x, y)
	var hump := (1.0 - st) * 3.0
	var ear := p.distance_to(Vector2(32.5, 9.6)) - 2.5
	if p.distance_to(Vector2(36.5, 13.6)) < 1.1:
		return 5
	var d := minf(_rat_body(p, hump), ear)
	if d < 0.0:
		if p.distance_to(Vector2(32.5, 9.8)) < 1.3:
			return 4
		if _rat_body(Vector2(x, y - 2.6), hump) > 0.0:
			return 3
		return 1 if y > 18.0 else 2
	# (its tail, that streams behind it; its feet, thrown out or drawn in)
	var tail := minf(_cap(p, Vector2(9, 15), Vector2(3, 12.0 + 3.0 * st), 1.3, 0.9), _cap(p, Vector2(3, 12.0 + 3.0 * st), Vector2(-4, 14.0 - 4.0 * st), 0.9, 0.5))
	var legs := minf(_cap(p, Vector2(14, 19), Vector2(19.0 - 13.0 * st, 25), 1.8, 1.0), _cap(p, Vector2(28, 18), Vector2(24.0 + 12.0 * st, 24.5), 1.5, 0.9))
	legs = minf(legs, _cap(p, Vector2(16, 19), Vector2(23.0 - 13.0 * st, 25), 1.6, 0.9))
	if minf(tail, legs) < 0.0:
		return 4
	return 1 if minf(d, minf(tail, legs)) < 1.1 else 0


## Its strip: FRAMES pictures one under another, each two rows of rats laid end to end, the nearer over the further.
func _rat_mat() -> ShaderMaterial:
	var i := Image.create(PERIOD, HIGH * FRAMES * 2, false, Image.FORMAT_RGBA8)
	var one: Array = []
	for f in FRAMES:
		var R := PackedByteArray()
		R.resize(50 * HIGH)
		for y in HIGH:
			for x in 50:
				R[y * 50 + x] = _rat_at(x - 5.0, y + 2.0, f)
		one.append(R)
	for r in 2:
		var x := 0
		var n := 0
		var pal: Array = FUR if r == 1 else FUR_BACK
		while x < PERIOD - 30:
			var up := int(_rand(n, 31 + r) * 4.0)
			var own := int(_rand(n, 33 + r) * 4.0)
			for f in FRAMES:
				var P: PackedByteArray = one[(f + own) % 4]
				for y in range(up, HIGH):
					for a in 50:
						var c := P[y * 50 + a]
						if c > 0:
							i.set_pixel(posmod(x + a, PERIOD), (r * FRAMES + f) * HIGH + y - up, pal[c - 1])
			x += 31 + int(_rand(n, 35 + r) * 17.0)
			n += 1
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D rats : filter_nearest, repeat_enable;
uniform float t = 0.0;
// UV: along the trough and up it, in dots; COLOR: r which way they go, g how many deep (thirds), b which stretch, a how much of them is there
void fragment() {
	vec4 say = COLOR;
	float way = say.r > 0.5 ? 1.0 : -1.0;
	vec2 q = floor(UV);
	int deep = int(say.g * 3.0 + 0.5);
	bool down = say.b > 0.99;
	vec4 c = vec4(0.0);
	for (int k = deep; k >= 0; k--) {
		// (the further the higher and the slower)
		float s = floor(t * (down ? 260.0 : 190.0 - 34.0 * float(k)) / 2.0) * 2.0;
		float x = q.x * way - s + float(k) * 137.0 + floor(say.b * 255.0) * 53.0;
		float y = q.y + float(k) * (down ? 15.0 : 13.0);
		if (y < 0.0 || y >= HIGHT) continue;
		float f = mod(floor(t * 13.0 + float(k)), 4.0);
		// (thinner and thinner as it runs dry: gaps come down the trough)
		if (fract(sin(floor(x / 96.0) * 12.9898 + float(k)) * 43758.5453) > say.a) continue;
		vec4 p = texelFetch(rats, ivec2(int(mod(x, PERIODF)), int(y + HIGHT * (f + (k > 0 ? 0.0 : 4.0)))), 0);
		if (p.a > 0.5) c = p;
	}
	COLOR = c;
}
""".replace("HIGHT", "%d.0" % HIGH).replace("PERIODF", "%d.0" % PERIOD)
	m.set_shader_parameter("rats", ImageTexture.create_from_image(i))
	return m


## He comes out: from that moment none runs any more.
func _river(dt: float) -> void:
	if _boss == null and monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and m.boss:
				_boss = m
	var out: bool = _boss == null or not is_instance_valid(_boss) or _boss.dead or (not _boss.waits and _boss.world.distance_to(hero.world) < 26.0)
	if out:
		_dry = move_toward(_dry, 1.0, dt / 2.5)
	_rats.visible = _dry < 1.0
	_rats.material.set_shader_parameter("t", fposmod(_t, 1000.0))
	_rats.queue_redraw()


func _draw_rats() -> void:
	var mid := _mid()
	var see := Rect2(mid - Vector2(760, 420), Vector2(1520, 840))
	var n := 0
	# (THE FALLS in his hall: over the lip of each pipe, down, and in at the wall's foot)
	for f in head["more"]["falls"]:
		var top := (Iso.to_screen(f[0], f[1]) - Vector2(0, float(f[2]) * ZPX)).round()
		if not see.has_point(top):
			continue
		var w := roundf(float(f[4]) * 32.0)
		var drop := Vector2(0, roundf((float(f[2]) - float(f[3])) * ZPX))
		var l := Vector2(-w, -w * 0.5)
		var c := Color(1.0, 2.0 / 3.0 + 0.01, 1.0, 1.0 - _dry)
		# (each stretch of it a little out from the wall in the middle, as what pours does)
		_rats.draw_polygon(PackedVector2Array([top + l, top - l, top - l + drop, top + l + drop]), PackedColorArray([c, c, c, c]), PackedVector2Array([Vector2(0, HIGH), Vector2(0, HIGH - w * 2.0), Vector2(drop.y, HIGH - w * 2.0), Vector2(drop.y, HIGH)]), null)
	for r in head["more"]["river"]:
		n += 1
		var fy: bool = str(r["face"]) == "y"
		var a := float(r["a"]) + 0.34
		var b := float(r["b"]) - 0.34
		# (the middle of the trough)
		var p := float(r["p"]) + 0.2
		var A: Vector2 = Iso.to_screen(a, p) if fy else Iso.to_screen(p, b)
		var B: Vector2 = Iso.to_screen(b, p) if fy else Iso.to_screen(p, a)
		var up := Vector2(0, (float(r["z"]) + 0.02) * ZPX)
		A = (A - up).round()
		B = (B - up).round()
		if not see.intersects(Rect2(Vector2(A.x, minf(A.y, B.y) - 60), Vector2(B.x - A.x, absf(A.y - B.y) + 80))):
			continue
		var h := Vector2(0, float(HIGH + 13 * (int(r["rows"]) - 1)))
		var long := B.x - A.x
		# (face y: x grows to the right along it; face x: it runs the other way on the screen)
		var way := int(r["way"]) if fy else -int(r["way"])
		var c := Color(1.0 if way > 0 else 0.0, (int(r["rows"]) - 1) / 3.0 + 0.01, n / 255.0, 1.0 - _dry)
		_rats.draw_polygon(PackedVector2Array([A - h, B - h, B, A]), PackedColorArray([c, c, c, c]), PackedVector2Array([Vector2(0, HIGH - h.y), Vector2(long, HIGH - h.y), Vector2(long, HIGH), Vector2(0, HIGH)]), null)


# --- the light on whoever moves ---

func _lights_near(w: Vector2) -> Array:
	var c := Vector2i((w / 8.0).floor())
	if not _light_at.has(c):
		var out: Array = []
		for l in head["more"]["rowsOf"]:
			var a := Vector2(l[0], l[1])
			var b := Vector2(l[2], l[3])
			var m := (Vector2(c) + Vector2(0.5, 0.5)) * 8.0
			if Geometry2D.get_closest_point_to_segment(m, a, b).distance_to(m) < 13.0:
				out.append([a, b, float(l[4]), float(l[5])])
		_light_at[c] = out
	return _light_at[c]


func _light_one(m, dt: float, seen: Dictionary) -> void:
	var spr: Sprite2D = m._sprite
	if spr == null or not spr.visible or spr.texture == null:
		return
	var id: int = m.get_instance_id()
	seen[id] = true
	var here := at_floor(m.world)
	var want: Color = in_shade.lerp(in_light, clampf(here.g * 1.3, 0.0, 1.0)) * (1.0 if m == hero else 1.12)
	# (THE GIANT, act2/ratking.gd RATKING_GIANT, is painted for the old dark, which lay over him: here his own brown is given back to him)
	if m == _boss and _giant:
		want *= Color(0.66, 0.6, 0.62)
	var now: Color = _lit.get(id, want)
	now = now.lerp(want, minf(1.0, dt * 10.0))
	_lit[id] = now
	spr.modulate = Color(now.r, now.g, now.b, spr.modulate.a)
	if not _shades.has(id):
		var two: Array = []
		for i in 2:
			var s := Sprite2D.new()
			_cast.add_child(s)
			two.append(s)
		_shades[id] = two
	# (the row of jars that is strongest on him: from its nearest point, and low, so that his shadow is long)
	var best := 0.0
	var from := Vector2.ZERO
	var high := 0.9
	for l in _lights_near(m.world):
		var p := Geometry2D.get_closest_point_to_segment(m.world, l[0], l[1])
		var d := p.distance_to(m.world)
		var k: float = l[2] / (1.0 + d * d / 5.0) * clampf((REACH + 1.0 - d) / 2.0, 0.0, 1.0)
		if k > best:
			best = k
			from = p
			high = l[3]
	var foot := Iso.to_screen(m.world.x, m.world.y)
	var home: Transform2D = Transform2D(0.0, -foot) * (_cast.global_transform.affine_inverse() * spr.global_transform)
	var sunk := float(head["more"]["sunk"]) * ZPX
	for i in 2:
		var s: Sprite2D = _shades[id][i]
		s.visible = spr.modulate.a > 0.5 and (_by_water(m.world) if i == 0 else best > 0.12)
		if not s.visible:
			continue
		s.material = _cast_mat(spr, i == 0)
		s.texture = spr.texture
		s.region_enabled = spr.region_enabled
		s.region_rect = spr.region_rect
		s.hframes = spr.hframes
		s.vframes = spr.vframes
		s.frame = spr.frame
		s.offset = spr.offset
		s.centered = spr.centered
		s.flip_h = spr.flip_h
		if i == 0:
			# (the water lies lower than he stands: he is seen that much deeper in it)
			s.transform = _laid(foot + Vector2(0, 2.0 * sunk), true) * home
			continue
		var away: Vector2 = m.world - from
		var d := maxf(0.4, away.length())
		var long := clampf(d / maxf(0.6, high), 0.5, 1.9)
		var to := Iso.to_screen(away.x / d * long, away.y / d * long) / ZPX
		var side := Iso.to_screen(-away.y / d, away.x / d).normalized() * 0.55
		if side.x < 0.0:
			side = -side
		s.self_modulate = Color(0, clampf(best * 1.1, 0.0, 0.7), 1)
		s.transform = Transform2D(side, -to, foot) * home


## Whether there is water before him, down the screen, or wet floor under him.
func _by_water(w: Vector2) -> bool:
	for q in [0.0, 0.7, 1.4, 2.4, 3.4]:
		if at_floor(w + Vector2(q, q)).b > 0.5:
			return true
	return false


func _cast_of(sort: int, pal, water: bool) -> ShaderMaterial:
	var m := super(sort, pal, water)
	if not m.has_meta("under"):
		m.set_meta("under", true)
		m.set_shader_parameter("every", 1.0)
		m.set_shader_parameter("shade", Vector3(0.12, 0.06, 0.15))
		m.set_shader_parameter("sunk", float(head["more"]["sunk"]) * ZPX if water else 0.0)
		m.set_shader_parameter("wet_by", Vector3(0.42, 0.62, 0.58))
		m.set_shader_parameter("wet_and", Vector3(0.02, 0.09, 0.08))
	return m


func _prop_shadow(_m: Dictionary) -> void:
	pass


## (no flame burns here: the lights of the whispering wall are its jars)
func _make_flames() -> void:
	pass


# --- the waypoint ---

func _draw_way() -> void:
	if _way.position == Vector2.INF:
		return
	var up := Vector2(0, -0.2 * ZPX)
	var a := 0.7 + 0.3 * sin(_t * 2.2)
	var dark := PackedVector2Array()
	for i in 24:
		dark.append(up + Vector2(cos(TAU * i / 24.0) * 32.0, sin(TAU * i / 24.0) * 16.0))
	_way.draw_colored_polygon(dark, Color(0.03, 0.08, 0.15, 0.82))
	for i in 72:
		var u := TAU * i / 72.0
		_way.draw_rect(Rect2((up + Vector2(cos(u) * 28.0, sin(u) * 14.0)).snapped(Vector2(2, 2)) - Vector2(1, 1), Vector2(4, 2)), Color(0.08, 0.72, 0.86, a) if i % 9 < 7 else Color(0.5, 0.95, 1.0, a))
	for i in 8:
		var u := TAU * (i + 0.5) / 8.0
		for r in range(8, 22, 3):
			_way.draw_rect(Rect2((up + Vector2(cos(u) * r, sin(u) * r * 0.5)).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(0.06, 0.56, 0.72, a))
	for i in 9:
		var r := _rand(i, 77)
		var u := fposmod(_t * (0.25 + 0.2 * r) + r * 5.0, 1.0)
		_way.draw_rect(Rect2((up + Vector2(cos(r * 40.0) * 26.0, sin(r * 40.0) * 13.0 - u * 58.0)).round(), Vector2(2, 2 if r < 0.5 else 4)), Color(0.16, 0.78, 0.92, (1.0 - u) * 0.95))


# --- what stirs ---

## (the light that goes down the water of a square of eight tiles: [place, own number, along x])
func _streaks_of(c: Vector2i) -> Array:
	if not _streaks.has(c):
		var out: Array = []
		var M = main.map
		for i in 46:
			var s := c.x * 7919 + c.y * 104729 + i
			var w := (Vector2(c) + Vector2(_rand(s, 1), _rand(s, 2))) * 8.0
			var t := int(w.y) * int(M.w) + int(w.x)
			if w.x < 1 or w.y < 1 or w.x >= M.w - 1 or w.y >= M.h - 1 or int(M.tiles[t]) != 3:
				continue
			out.append([w, _rand(s, 3), int(M.tiles[t - 1]) == 3 and int(M.tiles[t + 1]) == 3])
		_streaks[c] = out
	return _streaks[c]


## (how long the last of it took, millionths of a second: check_undercity.gd --part=cost)
var drew := 0


func _draw_air() -> void:
	var from := Time.get_ticks_usec()
	var mid := _mid()
	var see := Rect2(mid - Vector2(660, 320), Vector2(1320, 640))
	var u0 := (_t - _warp) / 0.6
	if u0 >= 0.0 and u0 < 1.0 and _way != null and _way.position != Vector2.INF:
		for c in [[26.0, Color(0.2, 0.7, 0.85, 0.5)], [16.0, Color(0.45, 0.95, 1.0, 0.75)], [7.0, Color(0.95, 1.0, 1.0, 0.95)]]:
			var w: float = roundf(c[0] * (1.0 - u0) / 2.0) * 2.0
			if w > 0.0:
				_air.draw_rect(Rect2(_way.position - Vector2(w, 230.0), Vector2(w * 2.0, 224.0)), c[1])
	# THE GRAIN IN EACH JAR goes round, slowly; every few breaths one of them speaks: it flares, and is quiet
	for cy in range(floori(see.position.y / 512.0), floori(see.end.y / 512.0) + 1):
		for cx in range(floori(see.position.x / 512.0), floori(see.end.x / 512.0) + 1):
			for j in _jars.get(Vector2i(cx, cy), []):
				if not see.has_point(j[0]):
					continue
				var r: float = j[1]
				var dim: float = 1.0 - 0.85 * _hush if j[2] == 1 else 1.0
				var u := _t * (0.9 + 0.8 * r) + r * 50.0
				var at: Vector2 = j[0] + Vector2(roundf(cos(u) * 2.5), roundf(sin(u * 1.3) * 5.0))
				_air.draw_rect(Rect2(at, Vector2(2, 2)), Color(1.0, 0.97, 0.82, dim * (0.55 + 0.45 * sin(u * 2.1))))
				var talks := fposmod(_t * 0.09 + r * 7.0, 1.0)
				if talks < 0.05 and dim > 0.6:
					var k := sin(talks / 0.05 * PI)
					_air.draw_rect(Rect2(j[0] - Vector2(4, 7), Vector2(8, 13)), Color(1.0, 0.9, 0.6, 0.75 * k))
					_air.draw_rect(Rect2(j[0] - Vector2(6, 4), Vector2(12, 8)), Color(1.0, 0.8, 0.42, 0.45 * k))
	# THE WATER GOES: short lights on it, down the way the rats go
	var sunk := float(head["more"]["sunk"]) * ZPX
	var here := Vector2i((hero.world / 8.0).floor())
	for cy in range(here.y - 2, here.y + 3):
		for cx in range(here.x - 2, here.x + 3):
			for s in _streaks_of(Vector2i(cx, cy)):
				var u := fposmod(_t * (0.12 + 0.1 * s[1]) + s[1] * 9.0, 1.0)
				var w: Vector2 = s[0] + (Vector2(1.6, 0) if s[2] else Vector2(0, 1.6)) * (u - 0.5)
				var at := Iso.to_screen(w.x, w.y) + Vector2(0, sunk)
				if not see.has_point(at):
					continue
				var f := at_floor(w)
				if f.b < 0.5:
					continue
				var c := Color(1.0, 0.86, 0.5) if f.g > 0.25 else Color(0.36, 0.66, 0.5)
				_air.draw_rect(Rect2((at / 2.0).round() * 2.0, Vector2(4 + 2 * int(s[1] * 4.0), 2)), Color(c, sin(u * PI) * (0.75 if f.g > 0.25 else 0.55)))
	# (and it drips from the vault: a drop, and the two it breaks into)
	for q in 14:
		var r := _rand(q, 61)
		var turn := floorf(_t * 0.5 + r * 9.0)
		var w: Vector2 = hero.world + (Vector2(_rand(int(turn) + q * 31, 62), _rand(int(turn) + q * 31, 63)) - Vector2(0.5, 0.5)) * 26.0
		var t := int(w.y) * int(main.map.w) + int(w.x)
		if w.x < 1 or w.y < 1 or w.x >= main.map.w or w.y >= main.map.h or int(main.map.tiles[t]) in [0, 2]:
			continue
		var z := fposmod(_t * 0.5 + r * 9.0, 1.0) * 5.0
		var at := Iso.to_screen(w.x, w.y) + Vector2(0, sunk if int(main.map.tiles[t]) == 3 else 0.0)
		if z < 1.4:
			_air.draw_rect(Rect2((at - Vector2(0, (1.4 - z) * 150.0)).round(), Vector2(2, 9)), Color(0.72, 0.86, 0.74, 0.7))
		elif z < 1.9:
			var e := (z - 1.4) / 0.5
			_air.draw_rect(Rect2((at + Vector2(-2.0 - 5.0 * e, -4.0 * e)).round(), Vector2(2, 2)), Color(0.72, 0.86, 0.74, 1.0 - e))
			_air.draw_rect(Rect2((at + Vector2(1.0 + 5.0 * e, -5.0 * e)).round(), Vector2(2, 2)), Color(0.72, 0.86, 0.74, 1.0 - e))
	var left: Array = []
	for b in _bits:
		var u: float = _t - b[2]
		if u < b[3]:
			left.append(b)
			var s: float = b[4] * (1.0 + 1.5 * u / b[3])
			_air.draw_rect(Rect2(((b[0] + b[1] * u + Vector2(0, 90.0 * u * u) - Vector2(s, s) / 2.0) / 2.0).round() * 2.0, Vector2(s, s).snapped(Vector2(2, 2))), Color(b[5], b[5].a * (1.0 - u / b[3])))
	_bits = left
	drew = Time.get_ticks_usec() - from
