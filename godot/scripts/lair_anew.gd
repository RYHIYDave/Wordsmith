## FLOOR 5 ANEW: THE MINE THAT BECOMES HIS TEMPLE (src/art/lair_mine.ts made it; solid_place.gd draws it: read its head). Behind the prison's one
## switch, PRISON_ANEW, off (`--prisonanew=1`). What only this place has:
##   THE LANTERNS swing on their hooks, each in its own time, and whoever stands near one throws his shadow away from it: as it swings the shadow
##     swings. In the temple the braziers and the rift's cracks throw it the same way.
##   THE VEINS ARE THE LIGHT, AND THEY BEAT: every two seconds a brighter stretch runs along them, two beats and a rest, always toward his hall, and
##     in it on round the walls (how far each tile is from his gate is baked: src/art/lair_mine.ts pulse). It is the dots' own shader that does it, for
##     the colours of the veins and of what they light. While he is fought, and under a warning, they burn lower, so that the warning is the brightest.
##   THE POLISHED STONE mirrors him and whoever fights there.
##   TWO DEEPS: under the mine the open pit, under the temple the rows of the bowed; the one goes over into the other as he crosses the threshold.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/lair_anew/"
const REACH := 6.5
## (how wide a lantern's pool is on the floor, tiles: lair_mine.ts POOL)
const POOL := 1.75
const RIM := 48

var _part := PackedByteArray()
var _part_w := 1
var _rows := {}
var _night: Image
var _now: Image
var _breath := 0.6
var _beats: ImageTexture       # which of the colours beat, and how much
var _far: Image                # how far each tile is from his gate: below 0 outside, above in his hall
var _far_tex: ImageTexture
var _beat_mats: Array = []
var _beat_at := 0.0            # where the beat is, tiles
var beat_by := 1.0             # how strong it is (0: it has stopped)
var ended := -1.0              # how long he has been dead, seconds; -1: he lives, or was never here
var _out_by := -1.0            # how far the dark has come, tiles from the far end of his hall
var _hush := 0.0
var _bright := 0.0
var _fight := 0.0         # 0 to 1: he is being fought, and the rift burns at half
var _boss = null
var _wide := -1.0          # how long ago the hero came through the threshold, seconds; -1, not now
var _was_part := 0
var _wide_at := Vector2.ZERO
var _deep2: Array = []
var _in_temple := 0.0
var _temple_door := -1
var _way: Node2D
var _warp := -9.0
var _rims: Node2D
var _rim_of := {}         # each lantern's rim, the points of it that lie open on the floor: worked out once
var _hung: Array = []   # the lanterns: [place, height, node, own time]
var _lights_by := {}     # what gives light, by cells of eight tiles: [place, height, strength, sort, own time]


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	in_shade = Color(0.96, 1.04, 1.32)
	day_shade = in_shade
	deep_far = [0.5, Vector2(300, 40)]
	deep_near = [0.24, Vector2(-289, -96)]
	await super(place, back, floor_layer)
	var more: Dictionary = head["more"]
	_lay_beat(more)
	_part_w = int(more["part"]["w"])
	var runs: Array = more["part"]["runs"]
	for i in range(0, runs.size(), 2):
		var n := PackedByteArray()
		n.resize(int(runs[i + 1]))
		n.fill(int(runs[i]))
		_part.append_array(n)
	var sh: Array = _open(dir + "shared.solid")
	for f in ["far2", "near2"]:
		var s: Polygon2D = _deep[0].duplicate()
		s.texture = ImageTexture.create_from_image(_numbers(dir + "shared.solid", sh[1], sh[0][f]["at"]))
		s.material = _mat(DEEP)
		place.add_child(s)
		place.move_child(s, _deep[1].get_index() + 1 + _deep2.size())
		_deep2.append(s)
	_in_temple = 1.0 if hero != null and part_at(hero.world) == 2 else 0.0
	_temple_door = -1
	for i in main.map.doors.size():
		if str(main.map.doors[i]["kind"]) == "templedoor":
			_temple_door = i
	_way = Node2D.new()
	_way.position = Iso.to_screen(float(main.map.waypoint["x"]), float(main.map.waypoint["y"])) if main.map.get("waypoint") is Dictionary else Vector2.INF
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	_rims = Node2D.new()
	_rims.draw.connect(_draw_rims)
	_flat.add_child(_rims)
	# (the rows that breathe)
	_rows = more["breathes"]
	_night = _tones.get_image()
	_now = _night.duplicate()


## THE BEAT. A place's phase is how far it is from his gate, along the floor. The dots of what burns and of what it lights are asked for it.
const APART := 13.0           # tiles from one pair of beats to the next
const EVERY := 2.0            # seconds from one to the next
const BEAT := """
uniform sampler2D beats : filter_nearest;
uniform sampler2D far : filter_linear;
uniform vec2 whole = vec2(1.0);
uniform float gone = 0.0;
uniform float force = 0.0;
uniform int rift = 0;
// (his end: how far the dark has come out along the veins from the far end of his hall, tiles; how much of the grey day is there)
uniform float out_by = -1.0;
uniform float day = 0.0;
float along(vec2 p) {
	p = floor(p / 4.0) * 4.0 + 2.0;
	return texture(far, vec2(p.x / 64.0 + p.y / 32.0, p.y / 32.0 - p.x / 64.0) / whole).r;
}
float beat(float a0, int n) {
	float k = texelFetch(beats, ivec2(n, 0), 0).r;
	if (k == 0.0 || force == 0.0) return 0.0;
	float u = fract((a0 - gone) / APART);
	// (two soft rises and a rest)
	float a = smoothstep(0.0, 0.15, u) * (1.0 - smoothstep(0.15, 0.28, u));
	float b = smoothstep(0.24, 0.42, u) * (1.0 - smoothstep(0.42, 0.68, u));
	return floor(max(a * 0.7, b) * 24.0 + 0.5) / 24.0 * k * force;
}
"""


func _lay_beat(more: Dictionary) -> void:
	var b: Dictionary = more["beat"]
	var raw := Marshalls.base64_to_raw(b["far"])
	var f := PackedFloat32Array()
	f.resize(raw.size() / 2)
	for i in f.size():
		f[i] = raw.decode_u16(i * 2) / 64.0 - 512.0
	_far = Image.create_from_data(int(b["w"]), int(b["h"]), false, Image.FORMAT_RF, f.to_byte_array())
	var half := _far.duplicate()
	half.convert(Image.FORMAT_RH)
	_far_tex = ImageTexture.create_from_image(half)
	var which := Image.create(256, 1, false, Image.FORMAT_RGB8)
	for q in [[int(more["breathes"]["rift"]), 1.0, 0]] + more["breathes"]["glow"].map(func(g): return [int(g[0]), 0.85, int(g[1])]):
		for i in 9:
			# (how strongly it beats; how many places before it in the list the same tone lies without that light)
			which.set_pixel(int(q[0]) + i, 0, Color8(int(255.0 * float(q[1])), int(q[2]), 0))
	_beats = ImageTexture.create_from_image(which)
	for m in _beat_mats:
		_beat_told(m)


func _beat_told(m: ShaderMaterial) -> void:
	m.set_shader_parameter("beats", _beats)
	m.set_shader_parameter("rift", int(head["more"]["breathes"]["rift"]))
	m.set_shader_parameter("far", _far_tex)
	m.set_shader_parameter("whole", Vector2(_far.get_size()))


func _mat(code: String) -> ShaderMaterial:
	var m := super(code)
	if code != NUMBERS and code != STANDS:
		return m
	var c := m.shader.code
	if code == NUMBERS:
		c = c.replace("void fragment() {", "varying vec2 at;\nvoid vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\n" + BEAT + "void fragment() {")
	else:
		c = c.replace("void vertex()", BEAT + "void vertex()")
	# (`swell`: where the beat passes the vein's core is a dot wider on each side. In his hall his own light lies over the floor and makes it pale: there the veins' light is laid
	# deeper beforehand, so that it comes out as it is everywhere)
	var swell := """
	if (up > 0.4 && (n < rift || n > rift + 8)) {
		vec2 e = 1.0 / vec2(textureSize(TEXTURE, 0));
		for (int i = 0; i < 4; i++) {
			vec2 o = i == 0 ? vec2(e.x, 0.0) : i == 1 ? vec2(-e.x, 0.0) : i == 2 ? vec2(0.0, e.y) : vec2(0.0, -e.y);
			int m = int(texture(TEXTURE, UV + o).r * 255.0 + 0.5);
			if (m > rift + 3 && m < rift + 9) { n = rift + 5; COLOR.rgb = texelFetch(tones, ivec2(n, 0), 0).rgb; break; }
		}
	}
""" if code == NUMBERS else ""
	var tail := """
	float a0 = along(at);
	float up = beat(a0, n);
SWELL	vec2 own = texelFetch(beats, ivec2(n, 0), 0).rg;
	bool core = n >= rift && n < rift + 9;
	bool his = a0 > 0.0;
	// (what it lights grows hotter, not paler)
	COLOR.rgb = min(COLOR.rgb * (vec3(1.0) + up * (core ? vec3(1.15) : vec3(1.15, 0.38, 0.52))) + up * (core ? vec3(0.045, 0.03, 0.04) : vec3(0.03, 0.0, 0.01)), vec3(1.0));
	if (own.r > 0.0 && his) COLOR.rgb *= core ? vec3(1.0, 0.8, 0.9) : vec3(0.62, 0.4, 0.56);
	if (own.r > 0.0 && out_by >= 0.0) {
		// (the light goes out: what it lay on is there again as it is by itself; the vein itself is black)
		if (40.0 - a0 < out_by) COLOR.rgb = core ? texelFetch(tones, ivec2(rift, 0), 0).rgb * 0.4 : texelFetch(tones, ivec2(n - int(own.g * 255.0 + 0.5) - ((n - 1) % 9 > 0 ? 1 : 0), 0), 0).rgb;
	}
	// (a lamp's warmth stays warm)
	if (day > 0.0 && n > 0 && COLOR.r < COLOR.b * 1.2) {
		float l = dot(COLOR.rgb, vec3(0.3, 0.59, 0.11));
		float k = day * floor(clamp((out_by - 40.0 + a0) / 14.0, 0.0, 1.0) * 4.0) / 4.0;
		COLOR.rgb = mix(COLOR.rgb, vec3(l) * vec3(1.42, 1.56, 1.66) + vec3(0.02, 0.026, 0.032), k);
	}
}
""".replace("SWELL", swell.trim_prefix("\n"))
	m.shader.code = c.replace("APART", str(APART)).left(-3).rstrip("}\n ") + tail
	_beat_mats.append(m)
	if _far_tex != null:
		_beat_told(m)
	return m


## THE VEINS' LIGHT ON WHOEVER STANDS NEAR: an edge of pink on him from below, on the side where the vein lies, two steps of it.
const UNDER := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D pal : filter_nearest;
uniform int sort = 0;
uniform float side = 0.0;
uniform float force = 0.0;
bool there(sampler2D t, vec2 uv) {
	vec4 c = texture(t, uv);
	if (sort == 3) c = texelFetch(pal, ivec2(int(c.r * 255.0 + 0.5), textureSize(pal, 0).y > 1 ? int(c.a * 255.0 + 0.5) : 0), 0);
	else if (sort > 0) return c.r > 0.002;
	return c.a > 0.5;
}
void fragment() {
	if (!there(TEXTURE, UV)) discard;
	vec2 s = TEXTURE_PIXEL_SIZE;
	float k = !there(TEXTURE, UV + vec2(0.0, s.y * 3.0)) ? 0.95 : !there(TEXTURE, UV + vec2(0.0, s.y * 7.0)) ? 0.5 : 0.0;
	float d = side > 0.0 ? s.x : -s.x;
	if (abs(side) > 0.25) k = max(k, !there(TEXTURE, UV + vec2(d * 3.0, 0.0)) ? 0.95 : !there(TEXTURE, UV + vec2(d * 6.0, 0.0)) ? 0.5 : 0.0);
	COLOR = vec4(1.0, 0.36, 0.62, k * force);
}
"""
var _unders := {}
var _under_code: Shader


func _under_one(m, spr: Sprite2D) -> void:
	var id: int = m.get_instance_id()
	var s: Sprite2D = _unders[id] if _unders.has(id) and is_instance_valid(_unders[id]) else null
	# (which way the veins lie, and how near: the floor's own light, asked for round him)
	var way := Vector2.ZERO
	var most := 0.0
	for i in 8:
		var d := Vector2.from_angle(TAU * i / 8.0)
		var f := at_floor(m.world + d * 0.9)
		if f.r > 0.5:
			way += d * f.g
			most = maxf(most, f.g)
	var force := clampf(most * 1.1, 0.0, 0.8) * (0.7 + 0.5 * beat_at(m.world)) * spr.modulate.a
	if force < 0.08:
		if s != null:
			s.visible = false
			s.texture = null
		return
	if s == null:
		s = Sprite2D.new()
		s.set_meta("anew", true)
		if _under_code == null:
			_under_code = Shader.new()
			_under_code.code = UNDER
		s.material = ShaderMaterial.new()
		s.material.shader = _under_code
		s.material.set_meta(&"looks_up", true)
		spr.add_child(s)
		_unders[id] = s
	var tex := Twins.thrown(spr)
	var pal = NumberedArt.list(spr.material)
	var sort := 1 if pal != null else 0
	if pal == null and InkArt.listed(tex):
		pal = InkArt.sheet_of(tex).get_meta(&"ink_list")
		sort = 3
	s.visible = true
	s.texture = tex
	s.region_enabled = spr.region_enabled
	s.region_rect = spr.region_rect
	s.hframes = spr.hframes
	s.vframes = spr.vframes
	s.frame = spr.frame
	s.offset = spr.offset
	s.centered = spr.centered
	s.flip_h = spr.flip_h
	var at := Iso.to_screen(way.x, way.y).normalized().x if way.length() > 0.15 else 0.0
	s.material.set_shader_parameter("side", -at if spr.flip_h else at)
	s.material.set_shader_parameter("force", snappedf(force, 0.05))
	s.material.set_shader_parameter("sort", sort)
	if pal != null:
		s.material.set_shader_parameter("pal", pal)


## How strongly the beat is felt at a place just now, 0 to 1 (as the shader has it).
func beat_at(w: Vector2) -> float:
	if _far == null or w.x < 0.0 or w.y < 0.0 or w.x >= _far.get_width() or w.y >= _far.get_height():
		return 0.0
	var u := fposmod((_far.get_pixel(int(w.x), int(w.y)).r - _beat_at) / APART, 1.0)
	return maxf(smoothstep(0.0, 0.15, u) * (1.0 - smoothstep(0.15, 0.28, u)) * 0.7, smoothstep(0.24, 0.42, u) * (1.0 - smoothstep(0.42, 0.68, u))) * beat_by


## 1 the mine, 2 the temple.
func part_at(w: Vector2) -> int:
	var i := int(w.y) * _part_w + int(w.x)
	return _part[i] if i >= 0 and i < _part.size() else 1


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _part.is_empty():
		return
	_in_temple = move_toward(_in_temple, 1.0 if part_at(hero.world) == 2 else 0.0, dt / 0.7)
	for i in 2:
		_deep[i].material.set_shader_parameter("shown", 1.0 if _in_temple < 1.0 else 0.0)
		_deep2[i].visible = _in_temple > 0.0
		_deep2[i].position = _deep[i].position
		_deep2[i].material.set_shader_parameter("slid", _deep[i].material.get_shader_parameter("slid"))
		_deep2[i].material.set_shader_parameter("shown", _in_temple)
	_breathe(dt)
	_come_through(dt)
	var mid := _mid()
	for l in _hung:
		var on: bool = absf(l[4].x - mid.x) < 800.0 and absf(l[4].y - mid.y) < 500.0
		l[2].visible = on
		if on:
			l[2].rotation = snappedf(_swing(l[3]) * 0.2, 0.02)
	if _way.position != Vector2.INF and _way.position.distance_squared_to(mid) < 640000.0:
		_way.queue_redraw()
	_rims.queue_redraw()
	_mats_wet()


## How far a lantern has swung, -1 to 1: a long slow swing that dies and is taken up again by the draught.
func _swing(own: float) -> float:
	# (one in three hangs in the draught and swings wide, its light with it; the others hardly stir)
	return sin(_t * 1.9 + own * 40.0) * (0.55 + 0.45 * sin(_t * 0.31 + own * 17.0)) * (1.9 if own < 0.34 else 0.4)


func _open_at(w: Vector2) -> bool:
	return w.x >= 0.0 and w.y >= 0.0 and w.x < main.map.w and w.y < main.map.h and main.map.walk[int(w.y) * main.map.w + int(w.x)] == 1


## THE POOLS SWING WITH THEIR LANTERNS: on the side it swings to, the light runs out a little past the pool's painted rim; on the other the dark
## comes in over it. (The painted rim's own line: src/art/solid/world.ts, a lamp with a hard edge.)
func _draw_rims() -> void:
	var mid := _mid()
	for l in _hung:
		if absf(l[4].x - mid.x) > 900.0 or absf(l[4].y - mid.y) > 560.0:
			continue
		var c: Vector2 = l[0]
		if not _rim_of.has(c):
			var pts: Array = []
			for i in RIM + 1:
				var a := TAU * i / RIM
				var rr := POOL / (1.0 + 0.045 * sin(3.0 * (a + PI) + c.x * 7.0) + 0.03 * sin(7.0 * (a + PI) + c.y * 5.0))
				var n := Vector2.from_angle(a)
				pts.append([rr, n, at_floor(c + n * rr * 0.93).g > 0.22 and at_floor(c + n * rr * 1.1).g < 0.3 and _open_at(c + n * rr * 1.1)])
			_rim_of[c] = pts
		var s := snappedf(_swing(l[3]) * 0.55, 0.05)
		if absf(s) < 0.05:
			continue
		# (it swings across the screen: along x and against y)
		var way := Vector2(0.7071, -0.7071) * s
		var up := Vector2(0, main.map.lift_at(c.x, c.y)) if main != null else Vector2.ZERO
		var P: Array = _rim_of[c]
		for side in [1.0, -1.0]:
			var ok := func(i: int) -> bool: return P[i % RIM][2] and P[i % RIM][1].dot(way) * side > 0.03
			var from := 0
			while from < RIM and ok.call(from):
				from += 1
			var a := PackedVector2Array()
			var b := PackedVector2Array()
			for i in range(from, from + RIM + 1):
				if ok.call(i) and i < from + RIM:
					var p: Array = P[i % RIM]
					var q0: Vector2 = c + p[1] * p[0]
					var q1: Vector2 = c + p[1] * (p[0] + p[1].dot(way))
					a.append(((Iso.to_screen(q0.x, q0.y) - up) / 2.0).round() * 2.0)
					b.append(((Iso.to_screen(q1.x, q1.y) - up) / 2.0).round() * 2.0)
				elif not a.is_empty():
					if a.size() > 2:
						b.reverse()
						a.append_array(b)
						if not Geometry2D.triangulate_polygon(a).is_empty():
							_rims.draw_colored_polygon(a, Color(0.56, 0.37, 0.22, 0.85) if side > 0.0 else Color(0.115, 0.125, 0.215, 0.86))
					a = PackedVector2Array()
					b = PackedVector2Array()


# --- the temple's door, the waypoint ---

## Its unlocking (temple.gd): the first chain falls, the second, then the leaves slide apart into the front.
func show_variant(name: String, k: float) -> void:
	if name == "shaft":
		# (the cage comes down the shaft: slow at the last)
		_show("shaft0", 1 + roundi(12.0 * sqrt(clampf(k, 0.0, 1.0))) if k > 0.0 else 0)
		return
	if name != "temple":
		return
	var t := k * 4.5
	_show("chain0", 1 if t > 0.5 else 0)
	_show("chain1", 1 if t > 1.6 else 0)
	show_door(_temple_door, clampf((t - 2.9) / 1.6, 0.0, 1.0))


func has_variant(name: String) -> bool:
	return name in ["temple", "shaft"]


## A warp on the waypoint: a column of the friend's light.
func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name in ["warp", "onwarp"]:
		_warp = _t - from


## What is alive in the waypoint's stone: a ring, eight marks in it, and light that goes up.
func _draw_way() -> void:
	if _way.position == Vector2.INF:
		return
	var up := Vector2(0, -0.2 * ZPX)
	var a := 0.7 + 0.3 * sin(_t * 2.2)
	# (the dais in shade, so that it stands out in the brightest light)
	var dark := PackedVector2Array()
	for i in 24:
		dark.append(up + Vector2(cos(TAU * i / 24.0) * 32.0, sin(TAU * i / 24.0) * 16.0))
	_way.draw_colored_polygon(dark, Color(0.03, 0.08, 0.15, 0.82))
	for i in 72:
		var u := TAU * i / 72.0
		var c := Color(0.08, 0.72, 0.86, a) if i % 9 < 7 else Color(0.5, 0.95, 1.0, a)
		_way.draw_rect(Rect2((up + Vector2(cos(u) * 28.0, sin(u) * 14.0)).snapped(Vector2(2, 2)) - Vector2(1, 1), Vector2(4, 2)), c)
	for i in 8:
		var u := TAU * (i + 0.5) / 8.0
		for r in range(8, 22, 3):
			_way.draw_rect(Rect2((up + Vector2(cos(u) * r, sin(u) * r * 0.5)).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(0.06, 0.56, 0.72, a))
	for i in 9:
		var r := _rand(i, 77)
		var u := fposmod(_t * (0.25 + 0.2 * r) + r * 5.0, 1.0)
		_way.draw_rect(Rect2((up + Vector2(cos(r * 40.0) * 26.0, sin(r * 40.0) * 13.0 - u * 58.0)).round(), Vector2(2, 2 if r < 0.5 else 4)), Color(0.16, 0.78, 0.92, (1.0 - u) * 0.95))


# --- the rift ---

## HIS END: the beat stumbles, slows and stops; then the light goes out, from the far end of his hall to his gate and on out along the veins; a cold grey day comes after it.
const STOPS := 3.4
func _end(dt: float) -> void:
	if ended < 0.0:
		if _boss != null and is_instance_valid(_boss) and _boss.dead:
			ended = 0.0
		return
	ended += dt
	beat_by = 1.0 - smoothstep(STOPS * 0.55, STOPS, ended)
	_out_by = maxf(-1.0, (ended - STOPS) * 17.0)


## (how fast the beat runs then: it trips, catches itself, trips again)
func _pace() -> float:
	return maxf(0.0, (1.0 - ended / STOPS) * (1.15 + 0.85 * sin(ended * 7.3) * smoothstep(0.0, 0.5, ended)))


## Whether the veins' light has gone out at a place.
func gone_out(w: Vector2) -> bool:
	return ended >= 0.0 and _far != null and w.x >= 0.0 and w.y >= 0.0 and w.x < _far.get_width() and w.y < _far.get_height() and 40.0 - _far.get_pixel(int(w.x), int(w.y)).r < _out_by


func at_floor(w: Vector2) -> Color:
	var c := super(w)
	return Color(0.0, 0.0, c.b) if c.r > 0.5 and gone_out(w) else c


func _breathe(dt: float) -> void:
	var held := false
	if monsters != null and monsters.perils != null:
		for p in monsters.perils.list:
			if p is Dictionary and str(p.get("kind", "")) in ["warn", "lane", "fm_shards", "fm_rings", "fm_fire", "fm_pit"]:
				held = true
				break
	_hush = move_toward(_hush, 1.0 if held else 0.0, dt / 0.25)
	_end(dt)
	_beat_at = fposmod(_beat_at + dt * APART / EVERY * (_pace() if ended >= 0.0 else 1.0), APART * 64.0)
	var strong := beat_by * lerpf(1.0, 0.45, maxf(_hush, _fight))
	for m in _beat_mats:
		m.set_shader_parameter("gone", _beat_at)
		m.set_shader_parameter("force", strong)
		if ended >= 0.0:
			m.set_shader_parameter("out_by", _out_by)
			m.set_shader_parameter("day", 0.8 * smoothstep(STOPS + 0.6, STOPS + 5.0, ended))
	var b := beat_at(hero.world)
	# (HE FIGHTS: it goes down to half and stays there, and under a warning lower still: what he sends is the brightest thing there)
	if _boss == null and monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and m.boss and not m.dead:
				_boss = m
	var fought: bool = is_instance_valid(_boss) and not _boss.dead and not _boss.waits and _boss.world.distance_to(hero.world) < 24.0
	_fight = move_toward(_fight, 1.0 if fought else 0.0, dt / 1.0)
	var k := snappedf(lerpf(lerpf(0.86, 0.6, _hush), lerpf(0.72, 0.55, _hush), _fight), 0.01)
	_breath = b
	if is_equal_approx(k, _bright):
		return
	_bright = k
	for q in [[_rows["rift"], 0]] + _rows["glow"]:
		for i in 9:
			var c := _night.get_pixel(int(q[0]) + i, 0)
			# (dimmer it goes to violet, not to grey; what it lies on is never darker for it than where it does not reach: the stuff's own tones begin
			# `q[1]` places before these)
			var own := _night.get_pixel(int(q[0]) - q[1] + maxi(0, i - 2), 0) if q[1] > 0 else Color(0, 0, 0)
			_now.set_pixel(int(q[0]) + i, 0, Color(clampf(c.r * k, own.r, 1.0), clampf(c.g * k * lerpf(k, 1.0, 0.4), own.g, 1.0), clampf(c.b * lerpf(k, 1.0, 0.35), own.b, 1.0)))
	(_tones as ImageTexture).update(_now)


# --- the threshold ---

const WIDE := 0.84

## HE COMES THROUGH THE THRESHOLD: the view draws back a little and up to the two who bear it, stays a breath and comes in again. Nothing stops
## for it, he goes on as he likes; whatever else moves the camera (an entrance, the bag) has the word before it.
func _come_through(dt: float) -> void:
	var cam: Camera2D = hero._cam
	var part := part_at(hero.world)
	if part == 2 and _was_part == 1 and _wide < 0.0 and cam != null and cam.zoom == Vector2.ONE and hero.lean == Vector2.ZERO:
		for w in head["more"]["ways"]:
			var to := Vector2(float(w["a"]) + 1.5, float(w["line"]) + 0.5) if w["alongX"] else Vector2(float(w["line"]) + 0.5, float(w["a"]) + 1.5)
			if to.distance_to(hero.world) < 4.0:
				_wide = 0.0
				_wide_at = Iso.to_screen(to.x, to.y) - Vector2(0, 3.0 * ZPX)
	_was_part = part
	if _wide < 0.0:
		return
	_wide += dt
	var k := smoothstep(0.0, 0.55, _wide) * (1.0 - smoothstep(1.7, 2.7, _wide))
	if _wide >= 2.7 or cam.zoom.x > 1.0 or part != 2 and _wide > 0.6:
		_wide = -1.0 if _wide >= 2.7 or cam.zoom.x > 1.0 else maxf(_wide, 1.7)
		if _wide < 0.0:
			cam.zoom = Vector2.ONE if cam.zoom.x <= 1.0 else cam.zoom
			hero.lean = Vector2.ZERO
			return
	cam.zoom = Vector2.ONE * lerpf(1.0, WIDE, k)
	hero.lean = ((_wide_at - hero.position - Vector2(0, -24)) * 0.55).limit_length(150.0) * k


# --- the light on whoever moves ---

func _lights_near(w: Vector2) -> Array:
	var c := Vector2i((w / 8.0).floor())
	if not _lights_by.has(c):
		var out: Array = []
		for l in head["lamps"]:
			var p := Vector2(l[0], l[1])
			if p.distance_to((Vector2(c) + Vector2(0.5, 0.5)) * 8.0) < 16.0:
				out.append([p, float(l[2]), float(l[3]), int(l[4]) if l.size() > 4 else 0, _rand(int(p.x * 7.0), int(p.y * 7.0))])
		_lights_by[c] = out
	return _lights_by[c]


func _light_one(m, dt: float, seen: Dictionary) -> void:
	var spr: Sprite2D = m._sprite
	if spr == null or not spr.visible or spr.texture == null:
		return
	var id: int = m.get_instance_id()
	seen[id] = true
	var here := at_floor(m.world)
	var pink := here.r > 0.5
	# (warm by a lantern, pink over a crack, else the dark of the place)
	# (his own stand dark on dark stone: in the temple they have more light on them than the floor)
	var want: Color = in_shade.lerp(Color(1.2, 1.13, 1.24), 1.0 if part_at(m.world) == 2 else 0.0) + (Color(0.34, -0.02, 0.2, 0.0) if pink else Color(0.36, 0.2, -0.16, 0.0)) * here.g
	# (one who says himself how the place lies on him: his own colours stand, flesh_fight_rules.gd)
	if "h2" in m and m.h2 != null and m.h2.has_method("own_light"):
		want = m.h2.own_light(want)
	var now: Color = _lit.get(id, want)
	now = now.lerp(want, minf(1.0, dt * 10.0))
	_lit[id] = now
	spr.modulate = Color(now.r, now.g, now.b, spr.modulate.a)
	_under_one(m, spr)
	if not _shades.has(id):
		var two: Array = []
		for i in 2:
			var s := Sprite2D.new()
			_cast.add_child(s)
			two.append(s)
		_shades[id] = two
	# (the lamp that is strongest on him)
	var best := 0.0
	var from := Vector2.ZERO
	var high := 1.5
	for l in _lights_near(m.world):
		var p: Vector2 = l[0]
		if l[3] == 1:
			p += Vector2(0.35, -0.35) * _swing(l[4])
		var d := p.distance_to(m.world)
		# (a lantern's pool has a rim: inside it he throws a shadow, past it none)
		var k: float = clampf((POOL + 0.3 - d) / 0.7, 0.0, 1.0) * 0.8 if l[2] > 3.0 else l[2] / (1.0 + d * d / 7.0) * clampf((REACH + 1.5 - d) / 2.0, 0.0, 1.0)
		if k > best:
			best = k
			from = p
			high = l[1]
	var lift: float = main.map.lift_at(m.world.x, m.world.y) if main != null and main.map != null else 0.0
	var foot := Iso.to_screen(m.world.x, m.world.y) - Vector2(0, lift)
	var home: Transform2D = Transform2D(0.0, -foot) * (_cast.global_transform.affine_inverse() * spr.global_transform)
	# (one whose shade is painted with him, as it truly falls from a body that lies half across the floor: flesh_onearm_rules.gd)
	var painted: bool = "h2" in m and m.h2 != null and m.h2.has_method("own_shade") and m.h2.own_shade()
	for i in 2:
		var s: Sprite2D = _shades[id][i]
		s.visible = not painted and spr.modulate.a > 0.5 and (here.b > 0.5 or at_floor(m.world + Vector2(1.2, 1.2)).b > 0.5 if i == 0 else best > 0.12)
		if not s.visible:
			# (its last picture let go of: a boss's scene must not lie in memory for a shadow nobody sees)
			s.texture = null
			continue
		s.material = _cast_mat(spr, i == 0)
		s.texture = Twins.thrown(spr)
		s.region_enabled = spr.region_enabled
		s.region_rect = spr.region_rect
		s.hframes = spr.hframes
		s.vframes = spr.vframes
		s.frame = spr.frame
		s.offset = spr.offset
		s.centered = spr.centered
		s.flip_h = spr.flip_h
		if i == 0:
			s.self_modulate = Color(0.5 + lift / 100.0, 1, 1)
			s.transform = _laid(foot, true, m.world) * home
			continue
		# (away from the lamp: long where it hangs low or far)
		var away: Vector2 = m.world - from
		var d := maxf(0.4, away.length())
		var long := clampf(d / maxf(0.5, high - 0.7), 0.35, 1.9)
		var to := Iso.to_screen(away.x / d * long, away.y / d * long) / ZPX
		var side := Iso.to_screen(-away.y / d, away.x / d).normalized() * 0.55
		if side.x < 0.0:
			side = -side
		s.self_modulate = Color(0.5 + lift / 100.0, clampf(best * 1.1, 0.0, 0.72), 1)
		s.transform = Transform2D(side, -to, foot) * home


func _cast_of(sort: int, pal, water: bool) -> ShaderMaterial:
	var m := super(sort, pal, water)
	if not m.has_meta("lair"):
		m.set_meta("lair", true)
		m.set_shader_parameter("every", 1.0)
		m.set_shader_parameter("shade", Vector3(0.09, 0.07, 0.17))
	return m


func _mats_wet() -> void:
	var t := _in_temple
	for k in _cast_mats:
		if k.ends_with("w"):
			_cast_mats[k].set_shader_parameter("wet_by", Vector3(0.45, 0.6, 0.72).lerp(Vector3(0.62, 0.5, 0.72), t))
			_cast_mats[k].set_shader_parameter("wet_and", Vector3(0.02, 0.05, 0.08).lerp(Vector3(0.05, 0.02, 0.09), t))


## (a chest and a keg stand in many lights here: the soft dark under them is enough)
func _prop_shadow(_m: Dictionary) -> void:
	pass


# --- what burns ---

func _make_flames() -> void:
	var all: Array = head["lamps"]
	head["lamps"] = all.filter(func(l): return l.size() < 5)
	super()
	head["lamps"] = all
	for l in all:
		if l.size() < 5 or int(l[4]) != 1:
			continue
		var at := Iso.to_screen(l[0], l[1]) - Vector2(0, float(l[2]) * ZPX)
		# (it turns about its hook, 11 dots over its flame)
		var s := Sprite2D.new()
		s.texture = _sheet
		s.material = _stand_mat
		s.self_modulate = Color(0, 1, 1)
		s.region_enabled = true
		s.region_rect = Rect2(_flame_at + Vector2i(170, 0), Vector2(12, 19))
		s.centered = false
		s.offset = Vector2(-6, 0)
		var hook := (at - Vector2(0, 11)).round()
		var y := (float(l[0]) + float(l[1]) + 0.2) * Iso.HH
		var n := Node2D.new()
		n.position = Vector2(hook.x, y)
		n.set_meta("anew", true)
		s.position = Vector2(0, hook.y - y)
		n.add_child(s)
		stands.add_child(n)
		_hung.append([Vector2(l[0], l[1]), float(l[2]), s, _rand(int(float(l[0]) * 7.0), int(float(l[1]) * 7.0)), hook])


## A miner's lantern, eleven dots by nineteen (today's size): ring, cap, four wires, the flame behind them (its colours: solid_place.gd LIVE, from the fifth).
func _live(sheet: Image, at: Vector2i) -> void:
	super(sheet, at)
	for q in [[5, 0, 1, 4, 6], [4, 3, 3, 1, 5], [2, 4, 7, 2, 6], [1, 6, 9, 1, 5], [2, 7, 7, 8, 7], [3, 8, 5, 6, 8], [4, 9, 3, 4, 9], [4, 10, 3, 2, 10], [2, 7, 1, 8, 5], [8, 7, 1, 8, 5], [1, 15, 9, 1, 5], [2, 16, 7, 2, 6], [2, 18, 7, 1, 5]]:
		sheet.fill_rect(Rect2i(at.x + 170 + q[0], at.y + q[1], q[2], q[3]), Color8(q[4], 0, 0))


# --- what falls and what rises ---

## In the mine water drips from the dark, and dust hangs round the lanterns; in the temple flakes of light go up out of the cracks.
func _draw_air() -> void:
	var here := Vector2i((hero.world / 8.0).floor())
	var u0 := (_t - _warp) / 0.6
	if u0 >= 0.0 and u0 < 1.0 and _way != null and _way.position != Vector2.INF:
		for c in [[26.0, Color(0.2, 0.7, 0.85, 0.5)], [16.0, Color(0.45, 0.95, 1.0, 0.75)], [7.0, Color(0.95, 1.0, 1.0, 0.95)]]:
			var w: float = roundf(c[0] * (1.0 - u0) / 2.0) * 2.0
			if w > 0.0:
				_air.draw_rect(Rect2(_way.position - Vector2(w, 230.0), Vector2(w * 2.0, 224.0)), c[1])
	var mid := _mid()
	# (DUST comes down out of the giant's cracked shoulder as he goes under)
	var from: Array = head["more"].get("dust", [])
	if from.size() == 3 and Vector2(from[0], from[1]).distance_to(hero.world) < 4.5:
		var at0 := Iso.to_screen(from[0], from[1]) - Vector2(0, float(from[2]) * ZPX)
		for q in 34:
			var r := _rand(q, 211)
			var u := fposmod(_t * (0.55 + 0.35 * r) + r * 11.0, 1.0)
			_air.draw_rect(Rect2(((at0 + Vector2((_rand(q, 212) - 0.5) * (8.0 + 26.0 * u), u * u * float(from[2]) * ZPX)) / 2.0).round() * 2.0, Vector2(2, 2 if q % 3 else 4)), Color(0.86, 0.78, 0.7, 0.75 * (1.0 - u)))
	for cy in range(here.y - 2, here.y + 3):
		for cx in range(here.x - 2, here.x + 3):
			for q in 26:
				var s := cx * 7919 + cy * 104729 + q
				var w := Vector2(cx + _rand(s, 1), cy + _rand(s, 2)) * 8.0
				var at := Iso.to_screen(w.x, w.y)
				if absf(at.x - mid.x) > 680.0 or absf(at.y - mid.y) > 480.0:
					continue
				var f := at_floor(w)
				var r := _rand(s, 3)
				if part_at(w) == 2:
					if f.r > 0.5 and f.g > 0.35:
						var u := fposmod(_t * (0.1 + 0.12 * r) + r * 9.0, 1.0)
						var a := (1.0 - u) * minf(1.0, u * 6.0) * (0.5 + 0.5 * _breath)
						_air.draw_rect(Rect2((at + Vector2(sin(u * 7.0 + r * 30.0) * 7.0, -u * 120.0)).round(), Vector2(2, 2 if r > 0.4 else 4)), Color(1.0, 0.62, 0.78, a))
				elif q < 2 and w.x >= 0.0 and w.y >= 0.0 and w.x < main.map.w and w.y < main.map.h and main.map.walk[int(w.y) * main.map.w + int(w.x)] == 1:
					var z := fposmod(_t * 0.55 + r * 9.0, 1.7) * 5.0
					if z < 4.2:
						_air.draw_rect(Rect2((at - Vector2(0, (4.2 - z) * ZPX)).round(), Vector2(2, 9)), Color(0.75, 0.86, 0.9, 0.75))
					elif z < 5.0:
						var e := (z - 4.2) / 0.8
						_air.draw_rect(Rect2((at + Vector2(-2.0 - 5.0 * e, -4.0 * e)).round(), Vector2(2, 2)), Color(0.75, 0.86, 0.9, 1.0 - e))
						_air.draw_rect(Rect2((at + Vector2(1.0 + 5.0 * e, -5.0 * e)).round(), Vector2(2, 2)), Color(0.75, 0.86, 0.9, 1.0 - e))
				elif f.g > 0.3 and q > 1 and q < 14:
					var u := _t * (0.15 + 0.2 * r) + r * 60.0
					_air.draw_rect(Rect2((at + Vector2(cos(u) * 12.0, sin(u) * 6.0 - 20.0 - 60.0 * _rand(s, 4))).round(), Vector2(2, 2)), Color(1.0, 0.86, 0.56, (0.1 + 0.5 * maxf(0.0, sin(u * 3.0))) * f.g))
	var left: Array = []
	for b in _bits:
		var u: float = _t - b[2]
		if u < b[3]:
			left.append(b)
			var s: float = b[4] * (1.0 + 1.5 * u / b[3])
			_air.draw_rect(Rect2(((b[0] + b[1] * u + Vector2(0, 90.0 * u * u) - Vector2(s, s) / 2.0) / 2.0).round() * 2.0, Vector2(s, s).snapped(Vector2(2, 2))), Color(b[5], b[5].a * (1.0 - u / b[3])))
	_bits = left
