## THE CELL ROW'S INSIDE ANEW: the prison's row under the yards of floor 2 (src/art/row_anew.ts made it; solid_place.gd draws it: read its head).
## Laid by yard_anew.gd, resting till he goes in; cell_row.gd still says what happens in it (its doors, its prisoners, its key, its gate)
## and tells this which moment of a door is seen. What only this place has:
##   RATS along the walls, that run from him. DRIPS from the vault. MOTES in the moon's slabs (solid_place.gd's own).
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/yard_anew/"
## (row_anew.ts DOOR: shut, three ways shaken, six moments of being flung open, open)
const SHUT := 0
const SHAKEN := [1, 2, 3, 2]
const FLUNG := [4, 5, 6, 7, 8, 9]
const OPEN := 10
## (where the bars of a door are, dots from its tile's own point: the eyes behind them)
const BARS := Vector2(-16.6, -17.0)

## THE TURNKEY'S LANTERN (turnkey_anew.gd lamp_of): its light on the row's own stones, stone by stone in three hard steps: each number is looked up again in a
## small table (`steps`: a dot's own stuff in the torch's rows of colour, a tone or two up; in his shade a tone down). Whoever stands in it throws his shade.
const LIT := """
uniform sampler2D steps : filter_nearest;
uniform sampler2D shifts : filter_nearest;
uniform vec4 lamp = vec4(0.0);
uniform float reach = 3.6;
uniform vec4 body[8];
// (tiles from the screen's dots, on the floor)
vec2 tile_of(vec2 a) { return vec2(a.x / 32.0 + a.y / 16.0, a.y / 16.0 - a.x / 32.0) * 0.5; }
// (the flag a dot is of: row_anew.ts floorOf)
vec2 flag_of(vec2 p) {
	float r = floor(p.y / 0.5), s = texelFetch(shifts, ivec2(int(r) & 255, int(r) >> 8), 0).r * 0.5;
	return vec2((floor((p.x + s) * 2.0) + 0.5) * 0.5 - s, (r + 0.5) * 0.5);
}
// WHAT HIS BLOWS DO TO THE FLOOR BEFORE THEY FALL (turnkey_sign.gd): by whole flags, never by a line. `sign`: him, which (1 his light draws in on what the key
// will sweep; 2 a bolt shoots along under the stones; 3 they rattle where the irons will come), how far; `sign_way`: the way he faces, his side, seconds.
uniform vec4 sign = vec4(0.0);
uniform vec4 sign_way = vec4(1.0, 0.0, 1.0, 0.0);
float rnd(vec2 c, float s) { return fract(sin(dot(floor(c * 4.0 + 0.5), vec2(12.9898, 78.233)) + s) * 43758.5453); }
// (how far along the way of it the flag round `c` lies, 0 at him to 1; below 0: not of it)
float struck(vec2 c) {
	vec2 d = c - sign.xy;
	float a = dot(d, sign_way.xy), b = dot(d, vec2(sign_way.y, -sign_way.x)), l = length(d);
	if (sign.z < 1.5) return l < 2.04 && a > -0.1 * l - 0.16 ? clamp(0.5 + atan(b * sign_way.z, a) / 3.4, 0.0, 1.0) : -1.0;
	if (sign.z < 2.5) return a > -0.15 && a < 2.3 && abs(b) < 0.98 ? clamp(a / 2.3, 0.0, 1.0) : -1.0;
	return a > 0.2 && a < 8.2 && abs(b) < 0.55 + 0.15 * a ? clamp(a / 8.2, 0.0, 1.0) : -1.0;
}
// (how much of it a flag has by now: from him outward, no two at once, all of them by half the warning)
float woken(vec2 c) {
	float o = struck(c);
	return o < 0.0 ? 0.0 : smoothstep(0.0, 0.16, sign.w * 2.4 - o * 0.8 - rnd(c, 1.0) * 0.2);
}
// (how many dots it is lifted out of its bed now)
int lifted(vec2 c) {
	if (sign.z < 1.5) return 0;
	float w = woken(c);
	if (w <= 0.0) return 0;
	float most = sign.z < 2.5 ? 3.0 + 4.0 * sign.w : 1.0 + 3.0 * sign.w, shake = sin(sign_way.w * (38.0 + 14.0 * rnd(c, 2.0)) + 6.28 * rnd(c, 3.0));
	return int(clamp(w * most * (0.35 + 0.65 * rnd(c, 4.0)) + shake * (0.6 + 0.9 * sign.w) + 0.5, 0.0, 7.0));
}
int lamped(int n, vec3 p, vec2 c, float turned) {
	if (lamp.w <= 0.02 || n == 0) return n;
	float d = length(vec3(lamp.xy - c, (lamp.z - p.z) * 0.5));
	float k = lamp.w * 1.36 * (1.0 - d / reach) * turned;
	// (drawn in on what he will sweep: there it burns, all round it goes dark)
	if (sign.z > 0.5 && sign.z < 1.5 && p.z < 0.01) { float w = woken(c); k = mix(k * (1.0 - 0.85 * smoothstep(0.1, 0.6, sign.w)), 0.62 + 0.3 * sign.w, w); if (w > 0.4) return int(texelFetch(steps, ivec2(n, k > 0.75 ? 3 : 2), 0).r * 255.0 + 0.5); }
	if (k <= 0.0) return n;
	// (his shade, the hero's, a warder's: where the way from here to the flame goes through one of them)
	vec2 w = lamp.xy - p.xy;
	float l = length(w);
	for (int i = 0; i < 8; i++) {
		if (body[i].z <= 0.0 || l < 0.01) continue;
		vec2 b = body[i].xy - p.xy;
		float t = dot(b, w) / (l * l);
		if (t <= 0.0 || t >= 1.0) continue;
		float up = mix(p.z, lamp.z, t);
		// (broad at the coat's hem and the shoulders, narrow at the neck, a head)
		float h = up / body[i].w, broad = h < 0.72 ? 1.0 : h < 0.8 ? 0.45 : h < 1.0 ? 0.6 : 0.0;
		if (length(b - w * t) < body[i].z * broad) return int(texelFetch(steps, ivec2(n, 0), 0).r * 255.0 + 0.5);
	}
	int s = k > 0.6 ? 3 : k > 0.34 ? 2 : k > 0.08 ? 1 : -1;
	return s < 0 ? n : int(texelFetch(steps, ivec2(n, s), 0).r * 255.0 + 0.5);
}
"""
## What lies beyond the prison: the moonlit mist it stands in, a few long billows that slide past slowly, in four flat tones (its picture: tools/turnkey_mist_bake.ts).
const MIST := """
shader_type canvas_item;
render_mode unshaded;
uniform vec2 slid = vec2(0.0);
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	ivec2 s = textureSize(TEXTURE, 0);
	int n = int(texelFetch(TEXTURE, ivec2(mod(floor(at + slid) + 0.5, vec2(s))), 0).r * 25.5 + 0.5);
	COLOR = vec4(n >= 4 ? vec3(0.42, 0.51, 0.64) : n == 3 ? vec3(0.37, 0.46, 0.595) : n == 2 ? vec3(0.325, 0.41, 0.55) : vec3(0.28, 0.36, 0.505), 1.0);
}
"""
## (how near the picture keeps to his room's middle while the fight is in it: 0 to the hero, 1 to the room)
const TO_ROOM := 0.62
## (and how much nearer it comes)
const NEARER := 1.25
## (and stays so while he falls, seconds)
const END_FOR := 4.6

var _beyond: Polygon2D
## His room (tiles), where it is laid wide; the turnkey, once he is found.
var his := Rect2()
var _tk = null
## (for a film's stills: the lantern's light off)
var no_lamp := false
var _rats: Array = []   # [place, way, its own number, runs until]


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	bare = true
	FALL = Vector2(0.9, -1.5)
	in_shade = Color(0.86, 0.9, 1.1)
	in_light = Color(1.26, 1.24, 1.12)
	super(place, back, floor_layer)
	var r: Array = head["more"]["rect"]
	dust_in = Rect2(r[0], r[1], r[2], r[3])
	_beyond = Polygon2D.new()
	_beyond.polygon = PackedVector2Array([Vector2(-900, -520), Vector2(900, -520), Vector2(900, 520), Vector2(-900, 520)])
	_beyond.color = Color8(22, 28, 60)
	if head["more"].has("his"):
		var q: Array = head["more"]["his"]
		his = Rect2(q[0], q[1], q[2], q[3])
		# (given to it whole: a material laid on before it has its shader stays without one)
		var mist := ShaderMaterial.new()
		mist.shader = Shader.new()
		mist.shader.code = MIST
		_beyond.material = mist
		_beyond.texture = load(HERE + "mist.png")
	place.add_child(_beyond)
	place.move_child(_beyond, back.get_index())
	_deep = [_beyond]


func _materials() -> void:
	super()
	if not head["more"].has("rows"):
		return
	var steps := ImageTexture.create_from_image(_steps(head["more"]["rows"]))
	var shifts := Image.create(256, 2, false, Image.FORMAT_RF)
	for i in 512:
		shifts.set_pixel(i & 255, i >> 8, Color(_h2(i, 3, 62), 0, 0))
	var sh := ImageTexture.create_from_image(shifts)
	var g := NUMBERS.get_slice("void fragment() {", 0) + LIT + GROUND
	# (what stands: each dot is as deep as its piece stands, so it is known how high it is)
	var s: String = (_stand_mat.shader.code as String).replace("void vertex() {", LIT + "void vertex() {") \
			.replace("	COLOR = vec4(texelFetch(tones", "	if (live == 0) { vec2 e = floor(at) + 0.5; vec3 p = vec3(tile_of(vec2(e.x, deep)), (deep - e.y) / 39.2); if (p.z > -0.05) n = lamped(n, p, p.xy, 0.85); }\n	COLOR = vec4(texelFetch(tones")
	for q in [[_ground_mat, g], [_stand_mat, s]]:
		q[0].shader = Shader.new()
		q[0].shader.code = q[1]
		q[0].set_shader_parameter("steps", steps)
		q[0].set_shader_parameter("shifts", sh)


## (solid/shapes.ts h2)
static func _h2(i: int, j: int, s: int) -> float:
	var n := _i32(_i32(i * 374761393) + _i32(j * 668265263) + _i32(s * 1442695041))
	n = _i32((n ^ ((n & 0xffffffff) >> 13)) * 1274126177)
	n = _i32((n ^ ((n & 0xffffffff) >> 15)) * 1911520717)
	return float((n ^ ((n & 0xffffffff) >> 16)) & 0xffffffff) / 4294967296.0


static func _i32(v: int) -> int:
	v &= 0xffffffff
	return v - 0x100000000 if v >= 0x80000000 else v


## (a tone less, tried, and it lay under him like a brown rug)
## The ground's own dot: its number, looked up in the lantern's light; and where a blow is coming, its flag risen out of its bed, what lies under it seen in the joints.
const GROUND := """
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 e = floor(at) + 0.5, p = tile_of(e), c = flag_of(p), uv = UV;
	bool near = sign.z > 0.5 && length(p - sign.xy) < (sign.z > 2.5 ? 9.0 : 3.2), side = false;
	if (near && sign.z > 1.5) {
		for (int q = 7; q >= 0; q--) {
			vec2 p1 = tile_of(e + vec2(0.0, float(q))), c1 = flag_of(p1);
			int up = lifted(c1);
			if (up >= q && (up > 0 || q == 0)) { side = up > q; p = p1; c = c1; uv.y = min(UV.y + float(q) * TEXTURE_PIXEL_SIZE.y, 1.0 - 0.5 * TEXTURE_PIXEL_SIZE.y); break; }
		}
	}
	int n = int(texture(TEXTURE, uv).r * 255.0 + 0.5);
	n = lamped(n, vec3(p, 0.0), c, 1.0);
	vec4 o = n == 0 ? vec4(0.0) : vec4(texelFetch(tones, ivec2(n, 0), 0).rgb, 1.0);
	if (near && n > 0) {
		float w = woken(c);
		if (side) o.rgb = o.rgb * 0.38;
		else if (w > 0.0 && sign.z > 1.5) o.rgb *= 1.0 + 0.3 * w;
		// (his light all on the stones he will sweep, and none left for those about them: by whole flags, farther out one here, one there)
		else if (sign.z < 1.5) o.rgb *= w > 0.4 ? vec3(1.0) + vec3(0.28, 0.24, 0.16) * smoothstep(0.1, 0.6, sign.w) : vec3(1.0 - (0.2 + 0.16 * rnd(c, 10.0)) * smoothstep(0.1, 0.5, sign.w) * step(length(c - sign.xy), 1.7 + 1.5 * rnd(c, 9.0)));
		// (in the joints between two such flags, never along the last of them: something burns down there, pink, and gold before it comes; broken, no two alike)
		vec2 f = p - c;
		float jx = 0.25 - abs(f.x), jy = 0.25 - abs(f.y), wide = 0.03 + 0.035 * sign.w;
		if (w > 0.3 && min(jx, jy) < wide * (0.4 + 0.9 * rnd(floor(e / 5.0), 7.0))) {
			vec2 c2 = flag_of(p + (jx < jy ? vec2(sign.x * 0.0 + (f.x > 0.0 ? 0.09 : -0.09), 0.0) : vec2(0.0, f.y > 0.0 ? 0.09 : -0.09)));
			if (woken(c2) > 0.3 && rnd(c + c2, 5.0) < 0.35 + 0.6 * sign.w && rnd(floor(e / 3.0), 6.0) > 0.16) {
				float h = sign.w + 0.18 * (rnd(c + c2, 8.0) - 0.5);
				o.rgb = h > 0.92 ? vec3(1.0, 0.95, 0.68) : h > 0.78 ? vec3(1.0, 0.60, 0.38) : h > 0.5 ? vec3(1.0, 0.31, 0.54) : h > 0.28 ? vec3(0.753, 0.125, 0.416) : vec3(0.478, 0.063, 0.345);
			}
		}
	}
	COLOR = o;
}
"""
const LIFTS := [[], [1, 1, 2, 3, 4, 5, 6, 7, 7], [2, 2, 3, 3, 4, 5, 6, 7, 8], [3, 3, 4, 4, 5, 6, 7, 8, 8]]
## Every number of the place in the lantern's light: row 0, in somebody's shade; 1 to 3, the light's three steps, the furthest first.
static func _steps(rows: Array) -> Image:
	var im := Image.create(256, 4, false, Image.FORMAT_R8)
	for n in 256:
		for l in 4:
			im.set_pixel(n, l, Color8(n, 0, 0))
	for m in rows:
		var warm: bool = int(m[1]) != int(m[0])
		for w in 3 if warm else 1:
			for i in 9:
				var n := int(m[w]) + i
				im.set_pixel(n, 0, Color8(int(m[w]) + maxi(0, i - 1), 0, 0))
				for l in [1, 2, 3]:
					# (each tone stays a step from the next, so that the stones keep their joints in it; moss between them takes the light as straw does)
					var to: Array = m if warm else rows[2] if m == rows[3] else m
					im.set_pixel(n, l, Color8(int(to[maxi(w, mini(2, l))]) + (LIFTS[l][i] if warm else maxi(0, LIFTS[l][i] - 2) if m == rows[3] else i), 0, 0))
	return im


## The lantern as it is now: where, how strong; and who stands about it.
func _lantern() -> void:
	const New := preload("res://scripts/turnkey_anew.gd")
	if _tk == null or not is_instance_valid(_tk):
		_tk = null
		for m in monsters.list if monsters != null and New.TURNKEY_ANEW else []:
			if is_instance_valid(m) and New.mine(m):
				_tk = m
	var L := Vector4.ZERO
	var who: Array = []
	if _tk != null and not no_lamp:
		L = New.lamp_of(_tk)
		if not _tk.dead:
			who.append(Vector4(_tk.world.x, _tk.world.y, 0.34, 2.15))
		if hero.alive:
			who.append(Vector4(hero.world.x, hero.world.y, 0.27, 1.5))
		for m in monsters.list:
			if who.size() < 8 and is_instance_valid(m) and m != _tk and not m.dead and m.world.distance_squared_to(_tk.world) < 14.0:
				who.append(Vector4(m.world.x, m.world.y, 0.2, 1.4))
	lamp = L
	while who.size() < 8:
		who.append(Vector4.ZERO)
	# (what his next blow does to the floor)
	var s1 := Vector4.ZERO
	var s2 := Vector4(1, 0, 1, _t)
	var told = _tk.h2.get("_sign") if _tk != null and not _tk.dead and _tk.h2 != null else null
	if told != null and is_instance_valid(told) and told.what != "":
		s1 = Vector4(_tk.world.x, _tk.world.y, {"round": 1.0, "down": 2.0, "irons": 3.0}[told.what], told.k)
		s2 = Vector4(_tk.face.x, _tk.face.y, told.way, fposmod(_t, 60.0))
	for q in [_ground_mat, _stand_mat]:
		q.set_shader_parameter("sign", s1)
		q.set_shader_parameter("sign_way", s2)
		q.set_shader_parameter("lamp", L)
		q.set_shader_parameter("body", who)


var lamp := Vector4.ZERO


## (whoever stands in the lantern's light is warmed by it, in two steps; he himself has it painted on him)
func more_light(m) -> Color:
	if m == _tk and lamp.w > 0.02:
		# (he is never blue with the night: his own lantern is on him)
		return Color(0.16, 0.1, -0.08, 0.0)
	if lamp.w <= 0.02:
		return Color(0, 0, 0, 0)
	var k: float = lamp.w * (1.0 - Vector2(lamp.x, lamp.y).distance_to(m.world) / 3.4)
	return Color(0.34, 0.16, -0.14, 0.0) if k > 0.5 else Color(0.18, 0.08, -0.08, 0.0) if k > 0.12 else Color(0, 0, 0, 0)


## THE FIGHT FILLS THE PICTURE: while he is in the turnkey's room and the turnkey is not down, the picture keeps toward the room's middle.
func _look_in() -> void:
	if not his.has_area() or _tk == null or (_tk.dead and _tk._dead_for > END_FOR) or hero.scene_on or not hero.alive or not his.grow(0.5).has_point(hero.world):
		return
	var mid := his.get_center() + Vector2(-0.3, -0.3)
	var to: Vector2 = (Iso.to_screen(mid.x, mid.y) - Iso.to_screen(hero.world.x, hero.world.y)) * TO_ROOM
	hero.look_want = to if to.length() > 1.0 else Vector2(0, 0.01)
	hero.look_pace = 2.4
	hero.look_zoom_want = NEARER


## The door of cell `i` at a moment of it: "shut", "rattle0" to "rattle3", "bang0" to "bang5", "open".
func cell_door(i: int, what: String) -> void:
	var n := int(what.right(1))
	_show("cell%d" % i, SHAKEN[n] if what.begins_with("rattle") else FLUNG[n] if what.begins_with("bang") else OPEN if what == "open" else SHUT)
	var m = _movers.get("cell%d" % i)
	if m == null:
		return
	var at := Iso.to_screen(m["at"].x, m["at"].y)
	if what == "bang0":
		_burst(at - Vector2(0, 30), 14, 150.0)
	elif what == "bang1":
		_burst(at + Vector2(-30, -34), 18, 110.0)
	elif what.begins_with("rattle"):
		_burst(at - Vector2(0, 66), 2, 14.0)


func _process(dt: float) -> void:
	super(dt)
	if rests or _beyond == null:
		return
	_beyond.position = _mid()
	if his.has_area():
		_beyond.material.set_shader_parameter("slid", (_mid() * 0.72 + Vector2(fposmod(_t * 6.0, 1024.0), 0.0)).round())
		_lantern()
		_look_in()
	if main != null and main._veil != null:
		main._veil.material.set_shader_parameter("deep", 0.1)


func _draw_air() -> void:
	super()
	var mid := _mid()
	# (a rat now and then along the foot of a wall, gone into the dark again)
	for i in 5:
		var u := fposmod(_t * (0.09 + 0.03 * _rand(i, 1)) + _rand(i, 2), 1.0)
		if u > 0.3:
			continue
		var s := int(_t * (0.09 + 0.03 * _rand(i, 1)) + _rand(i, 2)) * 17 + i
		var w: Vector2 = (hero.world / 6.0).floor() * 6.0 + Vector2(_rand(s, 3) * 14.0 - 7.0 + u * 22.0 * (1.0 if i & 1 else -1.0), floorf(_rand(s, 4) * 8.0) - 4.0 + 0.16)
		if main.map == null or not main.map.walkable(floori(w.x), floori(w.y)) or main.map.walkable(floori(w.x), floori(w.y) - 1) or w.distance_squared_to(hero.world) < 3.0:
			continue
		var at := Iso.to_screen(w.x, w.y).round()
		var f := 1.0 if i & 1 else -1.0
		var lit := 0.35 + 0.65 * at_floor(w).r
		var c := Color(0.30, 0.25, 0.33) * (0.7 + lit)
		c.a = 1.0
		var hop := float(int(_t * 16.0 + i) % 2)
		_air.draw_rect(Rect2(at + Vector2(-5, -5 - hop), Vector2(9, 4)), c)
		_air.draw_rect(Rect2(at + Vector2(4.0 * f - 2.0, -4 - hop + f), Vector2(4, 3)), c)
		_air.draw_rect(Rect2(at + Vector2(-6.0 * f - 4.0, -3 - f), Vector2(8, 1)), c * Color(0.8, 0.7, 0.8))
