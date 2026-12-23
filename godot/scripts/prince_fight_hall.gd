## THE HALL OF THE PRINCE'S NEW FIGHT: what lies on its floor and stands about him (act3/prince_fight.gd tells it; prince_fight_show.gd his colours).
##   THE BLAZE: a window throws its light right across the floor to where he steps: small for one and two, whole for three, half a second before he lands.
##   HIS OWN LIGHT under him, by how hot his cloak is; the hero's, cool.   THE CLOCK'S HAND: a shadow on the floor, burning where it cuts.
##   THE WINDOWS that are dark for good (masque_anew.gd `out`).   THE GUESTS: pictures, not monsters.   HIS BLADE'S OWN SHEET: from where its root and its point were, sixty
##   times a second (src/art/prince_fight.ts bladePath).   THE HOLD: he and his cloak in two pictures, the hero between.   HIS MASK on another's face.
## One node on the floor (one polygon, one shader), one that draws the hand; the rest a handful of sprites.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Show := preload("res://scripts/prince_fight_show.gd")
const ROOM := Rect2(114.0, 24.0, 21.0, 18.0)
## The room's windows as masque_anew.ts lays them: [the wall (1 the clock's, along y; 0 the far one), where along it].
const WINDOWS := [Vector2(114.0, 26.0), Vector2(114.0, 39.5), Vector2(116.1, 24.0), Vector2(120.3, 24.0), Vector2(124.5, 24.0), Vector2(128.7, 24.0), Vector2(132.9, 24.0)]
const CLOCK_AT := Vector2(114.7, 33.5)
const LOOKS := ["dancer_4", "dancer_1", "dancer_8", "dancer_3"]
const GUESTS := 5
## The names his fight's sounds go by, and the game's own files they borrow till they have their own: [file, how loud against what is asked, dB].
const SOUNDS := {"prince_cut": ["swing", -5.0], "prince_turn": ["gust", -5.0], "prince_lunge": ["foe_lunge", 0.0], "prince_ring": ["gust", -1.0], "prince_take": ["lunge", -3.0], "prince_beat": ["step_wood", 1.0],
	"prince_guests": ["atkSpear", -1.0], "prince_stuck": ["stagger_hit", 0.0], "prince_climb": ["crank_gear", -3.0], "prince_clock": ["clock_chime", 0.0], "prince_hand": ["slam", -1.0], "prince_down": ["heavyKick", -4.0],
	"prince_mask_off": ["equip", -3.0], "prince_mask_on": ["hex_on", -2.0], "prince_mask_back": ["equip", -5.0], "prince_puff": ["smoke_puff", -2.0], "prince_crack": ["break_pottery", 0.0], "prince_fog": ["gust", 0.0]}

var m
var r
var masque
var place = null
var grey := 0.0
var gloom := 0.0
var out: Array = []
var _t := 0.0
## [from, to, how hard, its age, how long it comes, how long it stays]
var _beats: Array = []
var _mat: ShaderMaterial
var _pane: Polygon2D
var _hand: Node2D
var _climbs := -1.0
var _sweeps := -1.0
var _from_a := 0.0
var _cut_at := Vector2.INF
var _cut_t := 9.0
var _guests: Array = []
var _g_state := ""
var _g_way := 0.0
var _g_beat := 0
var _g_t := 0.0
var _path := PackedVector2Array()
var _back: Sprite2D
var _front: Sprite2D
var _sheet: Node2D
var _swept: Array = []
var _was := Vector2.ZERO
var _was_t := 0.0
var _mask: Sprite2D
var _fly := {}
var _hit := Vector3.ZERO
var _hit_of = null
var _end := -1.0
var _db := {}
static var _shader: Shader
static var _blades = null


static func of(boss, rules) -> Node2D:
	var main = boss.mgr.main
	if main == null or main.masque == null or not main.masque.on() or not ROOM.has_point(boss.world):
		return null
	var h = load("res://scripts/prince_fight_hall.gd").new()
	h.m = boss
	h.r = rules
	h.masque = main.masque
	h.place = main.prison_anew
	boss.mgr.perils.add_child(h)
	boss.mgr.perils.move_child(h, 0)
	return h


func _ready() -> void:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = """
shader_type canvas_item;
// (each blaze: where its window stands, where its light ends; how hard)
uniform vec4 blaze[3];
uniform vec3 hard = vec3(0.0);
// (his own light under him, the hero's: where, how strong)
uniform vec3 his = vec3(0.0);
uniform vec3 hero = vec3(0.0);
uniform vec4 room;
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void fragment() {
	vec2 w = floor(world / 2.0) * 2.0 + 1.0;
	vec2 p = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5;
	vec3 c = vec3(0.0);
	float a = 0.0;
	if (p.x < room.x || p.y < room.y || p.x > room.z || p.y > room.w) {
		discard;
	}
	// (his: torn steps, violet red, strongest under him)
	float d = length(p - his.xy) / 3.1 + 0.16 * (rnd(floor(w / vec2(8.0, 4.0))) - 0.5);
	float n = clamp(floor((1.05 - d) * 5.0), 0.0, 4.0) / 4.0 * his.z;
	c = vec3(0.62, 0.17, 0.27);
	a = n * 0.42;
	d = length(p - hero.xy) / 1.9 + 0.16 * (rnd(floor(w / vec2(6.0, 4.0)) + 3.0) - 0.5);
	float q = clamp(floor((1.05 - d) * 4.0), 0.0, 3.0) / 3.0 * hero.z;
	c = mix(c, vec3(0.20, 0.42, 0.78), q / max(0.001, q + n));
	a = max(a, q * 0.34);
	for (int i = 0; i < 3; i++) {
		if (hard[i] <= 0.0) continue;
		vec2 way = blaze[i].zw - blaze[i].xy;
		float len = length(way);
		way /= len;
		float v = dot(p - blaze[i].xy, way);
		float u = dot(p - blaze[i].xy, vec2(-way.y, way.x));
		float far = len + 1.5;
		float wide = mix(0.62, 1.28, clamp(v / far, 0.0, 1.0));
		// (three lancets, the middle one the longest, each a point at its end)
		float s = u / wide * 1.5;
		float k = floor(s + 0.5);
		float in_ = abs(s - k);
		float end = far - (abs(k) > 0.5 ? 0.75 : 0.0);
		float lead = 0.42 * sqrt(clamp((end - v) / 1.5, 0.0, 1.0));
		if (v < 0.15 || abs(k) > 1.5 || in_ > lead) continue;
		float bars = abs(fract(v * 0.8) - 0.5);
		if (bars < 0.035) continue;
		float near = 1.0 - smoothstep(0.0, 3.2, length(p - blaze[i].zw));
		float tone = 1.6 + 1.5 * near + 0.6 * (rnd(floor(w / vec2(8.0, 4.0))) - 0.5);
		vec3 f = tone < 1.7 ? vec3(0.70, 0.18, 0.12) : tone < 2.3 ? vec3(0.86, 0.30, 0.14) : tone < 2.9 ? vec3(0.97, 0.48, 0.20) : vec3(1.0, 0.70, 0.36);
		float g = clamp(hard[i], 0.0, 1.0);
		if (rnd(floor(w / 2.0) + float(i)) < g * 1.3) {
			c = f;
			a = max(a, 0.34 + 0.52 * g * (0.55 + 0.45 * near));
		}
	}
	COLOR = vec4(c, a);
}
"""
	_mat = ShaderMaterial.new()
	_mat.shader = _shader
	_mat.set_shader_parameter("room", Vector4(ROOM.position.x + 0.05, ROOM.position.y + 0.05, ROOM.end.x, ROOM.end.y))
	_pane = Polygon2D.new()
	_pane.material = _mat
	var pts := PackedVector2Array()
	for c in [ROOM.position, Vector2(ROOM.end.x, ROOM.position.y), ROOM.end, Vector2(ROOM.position.x, ROOM.end.y)]:
		pts.append(Iso.to_screen(c.x, c.y))
	_pane.polygon = pts
	add_child(_pane)
	_hand = Node2D.new()
	_hand.draw.connect(_draw_hand)
	add_child(_hand)
	var stands = m.mgr.stands
	_sheet = Node2D.new()
	_sheet.draw.connect(_draw_sheet)
	stands.add_child(_sheet)
	for k in 2:
		var s := Sprite2D.new()
		s.centered = false
		s.material = Show.ink()
		s.visible = false
		stands.add_child(s)
		if k == 0:
			_back = s
		else:
			_front = s
	_mask = Sprite2D.new()
	_mask.material = Show.ink(Show.FX)
	_mask.visible = false
	stands.add_child(_mask)
	if _blades == null:
		_blades = JSON.parse_string(FileAccess.get_file_as_string(Show.DIR + "prince_fight.json"))["blades"]
	# (each sound under its own name; its own file, once there is one, is taken in its place)
	var sfx = m.mgr.sfx
	for n in SOUNDS:
		if (sfx._takes_of(n) as Array).is_empty():
			sfx._takes[n] = sfx._takes_of(SOUNDS[n][0])
	tree_exiting.connect(func() -> void:
		for s in [_sheet, _back, _front, _mask] + _guests.map(func(g): return g["s"]):
			if is_instance_valid(s):
				s.queue_free()
		_tell_place([]))


func inside(p: Vector2, by := 1.0) -> bool:
	return ROOM.grow(-by).has_point(p) and m.mgr.map.walkable(floori(p.x), floori(p.y))


func within(p: Vector2, by: float) -> Vector2:
	var a := ROOM.grow(-by)
	return Vector2(clampf(p.x, a.position.x, a.end.x), clampf(p.y, a.position.y, a.end.y))


func middle() -> Vector2:
	return ROOM.get_center()


# --- the windows ---

## Step `n` of his three: the window nearest the way there, still lit, throws its light to `to`; the third comes over `secs`.
func beat(n: int, to: Vector2, secs := 0.16) -> void:
	var best := -1
	var least := INF
	for i in WINDOWS.size():
		if out.has(i):
			continue
		var w: Vector2 = WINDOWS[i]
		var way := to - w
		# (not one it would have to throw along its own wall)
		var off: float = way.x if w.x <= 114.0 else way.y
		if off < 1.6:
			continue
		var fall := Vector2(1.0, 0.85) if w.x <= 114.0 else Vector2(0.95, 1.0)
		var bend := absf(way.angle_to(fall)) + 0.03 * way.length()
		if bend < least:
			least = bend
			best = i
	if best < 0:
		best = 2 + randi() % 5 if out.size() >= 7 else [0, 1, 2, 3, 4, 5, 6].filter(func(i): return not out.has(i))[0]
	if n == 1:
		_beats.clear()
	_beats.append([WINDOWS[best], to, [0.0, 0.34, 0.5, 1.0][n], 0.0, secs, [0.0, 0.32, 0.32, 0.55][n]])
	if _beats.size() > 3:
		_beats.pop_front()


func _tell_place(gone: Array) -> void:
	if place != null and is_instance_valid(place) and place.has_method("windows_out"):
		place.windows_out(gone)


func put_out() -> void:
	var left := [6, 0, 4, 2, 5, 3, 1].filter(func(i): return not out.has(i))
	if left.size() > 1 or _end >= 0.0 and not left.is_empty():
		out.append(left[0])
	_tell_place(out)


# --- the clock ---

func climb() -> void:
	_climbs = 0.0
	_from_a = (m.mgr.hero.world - CLOCK_AT).angle()


func strikes(_n: int) -> void:
	_climbs = -1.0
	_sweeps = 0.0
	_cut_at = Vector2.INF
	masque.strike(true)
	# (its own hours wait while he fights)
	masque._next = masque._t + 40.0
	if place != null and place.get("_deep_as") != null:
		place._struck = place._t
		place._deep_as = 0.92


func cuts(at: Vector2) -> void:
	_cut_at = at
	_cut_t = 0.0


func goes_on() -> void:
	_sweeps = -1.0
	masque.strike(false)
	put_out()


func _angle() -> float:
	if _cut_t < 0.3 and _cut_at != Vector2.INF:
		return (_cut_at - CLOCK_AT).angle()
	if _climbs >= 0.0:
		return lerpf(-1.45, -1.05, _climbs / 1.5)
	return lerpf(-1.05, 1.15, clampf(_sweeps / 1.2, 0.0, 1.0))


func _draw_hand() -> void:
	if _climbs < 0.0 and _sweeps < 0.0 and _cut_t >= 0.3:
		return
	var a := _angle()
	var d := Vector2.from_angle(a)
	var n := Vector2(-d.y, d.x)
	var L := 15.5
	if _climbs >= 0.0:
		L = lerpf(1.5, 15.5, smoothstep(0.0, 1.4, _climbs))
	if _cut_t < 0.3 and _cut_at != Vector2.INF:
		L = maxf(9.0, _cut_at.distance_to(CLOCK_AT) + 3.4)
	var P := func(u: float, w: float) -> Vector2:
		var p := CLOCK_AT + d * u * L + n * w
		p = p.clamp(ROOM.position + Vector2(0.1, 0.1), ROOM.end - Vector2(0.1, 0.1))
		return Iso.to_screen(p.x, p.y)
	var hot := _cut_t < 0.3
	var dark := Color(0.93, 0.27, 0.13, 0.95) if hot else Color(0.02, 0.01, 0.05, 0.82 if _sweeps >= 0.0 else 0.66)
	var rim := Color(1.0, 0.78, 0.42) if hot else Color(0.86, 0.26, 0.16, 0.95)
	var parts := [[P.call(0.0, -0.2), P.call(0.58, -0.13), P.call(0.58, 0.13), P.call(0.0, 0.2)], [P.call(0.77, -0.55), P.call(1.0, 0.0), P.call(0.77, 0.55)]]
	var outer := PackedVector2Array()
	var inner := PackedVector2Array()
	for i in 25:
		var q := TAU * i / 24.0
		var rad := 0.1 * L / 15.5 * 15.5 * 0.68
		outer.append(P.call(0.675 + cos(q) * rad / L, sin(q) * rad))
		inner.append(P.call(0.675 + cos(q) * rad * 0.56 / L, sin(q) * rad * 0.56))
	for i in 24:
		_quad([outer[i], outer[i + 1], inner[i + 1], inner[i]], dark)
	for q in parts:
		_quad(q, dark)
	var w := 3.0 if hot else 2.0
	for q in parts + [Array(outer), Array(inner)]:
		var line := PackedVector2Array(q)
		line.append(q[0])
		_hand.draw_polyline(line, rim, w)


func _quad(q: Array, c: Color) -> void:
	var v := PackedVector2Array(q)
	if v.size() > 2 and absf(_area(v)) > 2.0:
		var cs := PackedColorArray()
		cs.resize(v.size())
		cs.fill(c)
		_hand.draw_primitive(v, cs, PackedVector2Array()) if v.size() == 3 or v.size() == 4 else _hand.draw_colored_polygon(v, c)


static func _area(v: PackedVector2Array) -> float:
	var s := 0.0
	for i in v.size():
		s += v[i].cross(v[(i + 1) % v.size()])
	return s * 0.5


# --- the guests ---

func _guest(i: int) -> Dictionary:
	var s := Sprite2D.new()
	s.material = Show.ink(Show.FX)
	m.mgr.stands.add_child(s)
	return {"s": s, "at": Vector2.ZERO, "look": LOOKS[i % 4], "f": randf() * 12.0, "face": Vector2(1, 0), "do": "turn", "t": 0.0}


## They leave the walls: five of them, from as far off as the hall lets them.
func call_guests(at: Vector2) -> void:
	send_guests(true)
	_g_state = "come"
	_g_t = 0.0
	for i in GUESTS:
		var g := _guest(i)
		g["at"] = within(at + Vector2.from_angle(TAU * i / GUESTS + 0.4) * 7.5, 0.6)
		g["to"] = within(at + Vector2.from_angle(TAU * i / GUESTS + 0.4) * 5.0, 0.6)
		_guests.append(g)


func close_guests(way: float) -> void:
	_g_state = "ring"
	_g_way = way
	_g_beat = 0


func guests_step(n: int) -> void:
	_g_beat = n


func guests_thrust() -> void:
	_g_state = "thrust"
	_g_t = 0.0


func send_guests(now := false) -> void:
	if now:
		for g in _guests:
			g["s"].queue_free()
		_guests.clear()
	elif not _guests.is_empty():
		_g_state = "go"
		_g_t = 0.0


func _step_guests(dt: float) -> void:
	_g_t += dt
	var hero = m.mgr.hero
	var still := grey > 0.4
	for i in _guests.size():
		var g: Dictionary = _guests[i]
		var pace := 3.4
		match _g_state:
			"ring":
				# (an arc of them on the one side, a step nearer each beat, their blades out from the second on)
				var far: float = [5.2, 4.4, 3.5, 2.75][mini(3, _g_beat)]
				g["to"] = within(r._mid + Vector2.from_angle(_g_way + (i - 2) * 0.42) * far, 0.5)
				pace = 6.5
			"thrust":
				g["to"] = within(r._mid + Vector2.from_angle(_g_way + (i - 2) * 0.42) * (1.75 if _g_t < 0.45 else 2.3), 0.5)
				pace = 14.0 if _g_t < 0.45 else 3.0
				if _g_t > 0.7:
					_g_state = "go"
					_g_t = 0.0
			"train":
				var k := mini(_path.size() - 1, 9 + i * 8)
				if k > 0:
					g["to"] = _path[_path.size() - 1 - k] + Vector2(0.45, -0.45) * (1 if i % 2 == 0 else -1)
				pace = 6.0
			"go":
				g["to"] = within(g["at"] + (g["at"] - middle()).normalized() * 2.0, 0.4)
				(g["s"] as Sprite2D).modulate.a = clampf(1.4 - _g_t * 1.2, 0.0, 1.0)
		var to: Vector2 = g["to"] - g["at"]
		if not still and to.length() > 0.05:
			g["at"] += to.limit_length(pace * dt)
		var look_at: Vector2 = (r._mid if _g_state in ["ring", "thrust"] else hero.world) - g["at"]
		if look_at.length() > 0.1:
			g["face"] = look_at.normalized()
		var s: Sprite2D = g["s"]
		var out_: bool = _g_state == "thrust" or _g_state == "ring" and _g_beat >= 2
		if _end >= 0.0:
			g["t"] = float(g["t"]) + dt
			Show.put(s, g["look"] + ":fall:0", mini(7, int(maxf(0.0, float(g["t"]) - 0.25 * i) * 7.0)))
		elif out_:
			Show.put(s, "%s:thrust:%d" % [g["look"], _thrust_side(g["face"])], 3 if _g_state == "thrust" else 1)
		else:
			if not still:
				g["f"] = float(g["f"]) + dt * 11.0
			Show.put(s, g["look"] + ":turn:0", int(g["f"]))
		s.position = Iso.to_screen(g["at"].x, g["at"].y)
		var low := 1.0 - 0.55 * gloom
		s.self_modulate = Color(low, low, low).lerp(Color(0.62, 0.62, 0.70), grey * 0.8)
	if _g_state == "go" and _g_t > 1.2:
		send_guests(true)


## The dancers' four sides as they are drawn: down right, up right, down left, up left.
func _thrust_side(f: Vector2) -> int:
	var right := f.x - f.y >= 0.0
	var up := f.x + f.y < 0.0
	return (1 if up else 0) if right else (3 if up else 2)


## (their blades, drawn over them: from the hand that is out, on the way they face)
func _blade_of(g: Dictionary) -> void:
	var at := Iso.to_screen(g["at"].x, g["at"].y) + Vector2(0, -46)
	var f: Vector2 = g["face"]
	var d := Iso.to_screen(f.x, f.y).normalized()
	var a := at + d * 15.0
	var L := 40.0 if _g_state == "thrust" and _g_t < 0.45 else 30.0
	var e := a + d * L + Vector2(0, 4)
	_sheet.draw_line(a, e, Color(0.11, 0.06, 0.16), 5.0)
	_sheet.draw_line(a, e, Color(1.0, 0.95, 0.82) if _g_state == "thrust" else Color(0.86, 0.88, 0.95), 2.0)
	_sheet.draw_line(a + Vector2(-d.y, d.x) * 4.0, a - Vector2(-d.y, d.x) * 4.0, Color(0.95, 0.76, 0.28), 2.0)


# --- the mask on another's face ---

func fling_mask(him, hero) -> void:
	_fly = {"t": 0.0, "from": Iso.to_screen(him.world.x, him.world.y) + Vector2(0, -92), "to": hero.world}


func wear(hero) -> void:
	_path.clear()
	send_guests(true)
	_g_state = "train"
	_g_t = 0.0
	for i in GUESTS:
		var g := _guest(i)
		g["at"] = within(hero.world + Vector2.from_angle(TAU * i / GUESTS) * 5.5, 0.6)
		g["to"] = g["at"]
		g["trod"] = false
		_guests.append(g)


func unwear(_hero) -> void:
	_mask.visible = false
	send_guests()


## How many of the ball have just run over him.
func trample(him) -> int:
	var n := 0
	if _g_state != "train":
		return 0
	for g in _guests:
		if not g.get("trod", false) and _g_t > 0.9 and g["at"].distance_to(him.world) < 0.95:
			g["trod"] = true
			n += 1
	return n


func _show_mask(dt: float) -> void:
	var hero = m.mgr.hero
	if not _fly.is_empty():
		_fly["t"] += dt
		var k := clampf(float(_fly["t"]) / 0.32, 0.0, 1.0)
		var to: Vector2 = Iso.to_screen(_fly["to"].x, _fly["to"].y) + Vector2(0, -58)
		_mask.visible = true
		Show.put(_mask, "mask", [0, 3, 4, 2, 7][int(k * 14.0) % 5])
		var at: Vector2 = (_fly["from"] as Vector2).lerp(to, k) + Vector2(0, -26.0 * sin(k * PI))
		_mask.position = Vector2(at.x, maxf(at.y, to.y + 60.0))
		_mask.offset += Vector2(0, at.y - _mask.position.y)
		_mask.scale = Vector2.ONE * 1.4
		if k >= 1.0:
			var on: bool = hero.alive and hero.world.distance_to(_fly["to"]) < 0.95 and r.open_to(hero) and not m.dead
			_fly = {}
			_mask.scale = Vector2.ONE
			_mask.visible = false
			r.masked(m, hero, on)
		return
	if r.worn < 0.0 or m.dead:
		_mask.visible = false
		return
	# (on his face: as his picture is turned; from behind it is not seen)
	var side: int = hero._side
	_mask.visible = side in [0, 2, 3, 4, 7]
	Show.put(_mask, "mask", side)
	var lean: float = {0: 3.0, 2: 0.0, 3: -3.0, 4: -4.0, 7: 4.0}.get(side, 0.0)
	_mask.position = hero.position + Vector2(0, 0.6)
	_mask.offset += Vector2(lean, -57.0 - hero._lift)


# --- the blow, the hold, his blade ---

func struck(him, _dmg: float, big := false) -> void:
	var hero = m.mgr.hero
	var from: Vector2 = Iso.to_screen(hero.world.x, hero.world.y)
	var at: Vector2 = Iso.to_screen(him.world.x, him.world.y)
	_hit = Vector3(at.x + clampf((from.x - at.x) * 0.3, -16.0, 16.0), at.y - 62.0 + clampf((from.y - at.y) * 0.3, -8.0, 14.0), 1.5 if big else 1.0)
	_hit_of = him


func hit_on(him) -> Vector3:
	return _hit if him == _hit_of else Vector3.ZERO


func puff(d) -> void:
	r.sound(m, "prince_puff", 0.7)
	if m.mgr.hero != null and m.mgr.hero.fx != null:
		m.mgr.hero.fx.glow(d.world.x, d.world.y, 40.0, 0.3)


## He lands: the floor throws up what lies on it, a few sparks, gone in a blink.
func landed(_him, at: Vector2) -> void:
	_sparks.append({"at": at, "t": 0.0, "s": randi() % 1000})


var _sparks: Array = []


func _hold_pictures() -> void:
	var on: bool = r.doing() == "hold" and not m.dead
	_back.visible = on
	_front.visible = on
	if not on:
		return
	var i := int(float(r.act["t"]) * 10.0) % 8
	var hero = m.mgr.hero
	var a: float = Iso.to_screen(m.world.x, m.world.y).y
	var b: float = hero.position.y
	for q in [[_back, "holdb", minf(a, b) - 1.0], [_front, "holdf", maxf(a, b) + 1.0]]:
		var s: Sprite2D = q[0]
		var f: Dictionary = m.art.frame(m.face.x, m.face.y, q[1], i)
		if f.is_empty() or f.get("tex") == null:
			s.visible = false
			continue
		s.texture = f["tex"]
		s.scale = Vector2.ONE * float(f["scale"])
		var at := Iso.to_screen(m.world.x, m.world.y)
		s.position = Vector2(at.x, q[2])
		s.offset = f["offset"] + Vector2(0, (at.y - float(q[2])) / s.scale.y)
		Show.tell(s.material, m)


func _sweep(dt: float) -> void:
	var list := ""
	var t := 0.0
	match r.doing():
		"three":
			list = "three"
			t = r.act["t"]
		"all":
			list = "three"
			t = 0.95 + float(r.act["t"])
		"caught":
			list = "leap"
			t = r.act["t"]
	var here := Iso.to_screen(m.world.x, m.world.y)
	if list != "" and t > _was_t and t - _was_t < 0.2:
		var side: int = m.art.side_of(m.face.x, m.face.y)[0]
		var B: Array = _blades[list][side]
		var n := maxi(1, ceili((t - _was_t) * 120.0))
		for i in n:
			var u := lerpf(_was_t, t, (i + 1.0) / n)
			var on: bool = (u > 0.33 and u < 0.47) or (u > 0.64 and u < 1.06) or (u > 1.49 and u < 1.68) if list == "three" else (u > 0.06 and u < 0.24)
			if not on:
				continue
			var x := u * 60.0
			var p: Array = B[clampi(floori(x), 0, B.size() - 1)]
			var q: Array = B[clampi(floori(x) + 1, 0, B.size() - 1)]
			var k := x - floorf(x)
			var at := _was.lerp(here, (i + 1.0) / n)
			_swept.append([at + Vector2(lerpf(p[0], q[0], k), lerpf(p[1], q[1], k)), at + Vector2(lerpf(p[2], q[2], k), lerpf(p[3], q[3], k)), 0.0, randi() % 997])
	else:
		if not _swept.is_empty():
			_swept.append(null)
	_was_t = t if list != "" else 0.0
	_was = here
	for q in _swept:
		if q != null:
			q[2] += dt
	while not _swept.is_empty() and (_swept[0] == null or _swept[0][2] > 0.15):
		_swept.pop_front()


const SWEPT := [Color(1.0, 0.98, 0.91), Color(1.0, 0.80, 0.40), Color(0.92, 0.34, 0.14), Color(0.46, 0.07, 0.13)]

func _draw_sheet() -> void:
	var o := _sheet.position
	_sheet.draw_set_transform(-o)
	for i in range(1, _swept.size()):
		var a = _swept[i - 1]
		var b = _swept[i]
		if a == null or b == null:
			continue
		var age: float = b[2] / 0.15
		var c: Color = SWEPT[mini(3, int(age * 4.0))]
		c.a = 0.92 * (1.0 - age * 0.55)
		for j in 7:
			# (torn: it breaks up from its root and from its old end)
			if fposmod(sin(float(int(b[3]) * 7 + j * 131)) * 4375.5, 1.0) > 0.55 + 0.5 * (j / 6.0) + 0.35 * (1.0 - age) - 0.25 * age:
				continue
			var u := 0.30 + 0.10 * j
			var v := u + 0.10
			var p := PackedVector2Array([a[0].lerp(a[1], u), a[0].lerp(a[1], v), b[0].lerp(b[1], v), b[0].lerp(b[1], u)])
			if absf(_area(p)) > 0.6:
				_sheet.draw_primitive(p, PackedColorArray([c, c, c, c]), PackedVector2Array())
	for q in _sparks:
		var at: Vector2 = Iso.to_screen(q["at"].x, q["at"].y)
		var k: float = float(q["t"]) / 0.32
		for i in 12:
			var h := fposmod(sin(float(int(q["s"]) + i * 57)) * 9137.3, 1.0)
			var d := Vector2.from_angle(i * TAU / 12.0 + h) * Vector2(1.0, 0.5)
			var e := at + d * (12.0 + 44.0 * h) * (0.35 + 0.65 * k) - Vector2(0, 26.0 * h * sin(k * PI))
			_sheet.draw_line(e, e + d * 7.0 * (1.0 - k), SWEPT[1 if h > 0.5 else 2], 2.0)
	if _g_state in ["ring", "thrust"] and (_g_state == "thrust" or _g_beat >= 2) and _end < 0.0:
		for g in _guests:
			_blade_of(g)
	_sheet.draw_set_transform(Vector2.ZERO)


# --- his end ---

func midnight(him) -> void:
	_end = 0.0
	_climbs = -1.0
	_sweeps = -1.0
	masque.strike(false)
	masque._next = masque._t + 1e6
	r.sound(m, "prince_crack", 0.9)
	_beats.clear()
	if _guests.is_empty():
		for i in GUESTS:
			var g := _guest(i)
			g["at"] = within(him.world + Vector2.from_angle(TAU * i / GUESTS + 0.7) * 4.6, 0.6)
			g["to"] = g["at"]
			_guests.append(g)
	_g_state = "end"
	for g in _guests:
		g["to"] = g["at"]
		g["t"] = 0.0
		(g["s"] as Sprite2D).modulate.a = 1.0


func _process(dt: float) -> void:
	if not is_instance_valid(m):
		queue_free()
		return
	_t += dt
	var hero = m.mgr.hero
	_hit.z = maxf(0.0, _hit.z - dt * 7.0)
	if _climbs >= 0.0:
		_climbs += dt
	if _sweeps >= 0.0:
		_sweeps += dt
	_cut_t += dt
	grey = move_toward(grey, 1.0 if _sweeps >= 0.0 and _end < 0.0 else 0.0, dt * (5.0 if _sweeps >= 0.0 else 3.0))
	if _end >= 0.0:
		var was := _end
		_end += dt
		# (one window after another; then only the mask and the hero have any light)
		for i in 7:
			if was < 0.25 + 0.17 * i and _end >= 0.25 + 0.17 * i:
				put_out()
		if was < 1.0 and _end >= 1.0:
			r.sound(m, "prince_fog", 0.8)
		gloom = clampf((_end - 0.3) / 1.6, 0.0, 1.0)
		if _end > 6.5:
			gloom = maxf(0.0, gloom - (_end - 6.5) * 0.5)
			for g in _guests:
				(g["s"] as Sprite2D).modulate.a = clampf(7.6 - _end, 0.0, 1.0)
	# --- the floor's light
	var on := [Vector4.ZERO, Vector4.ZERO, Vector4.ZERO]
	var hard := Vector3.ZERO
	for i in range(_beats.size() - 1, -1, -1):
		var b: Array = _beats[i]
		b[3] += dt
		var k: float = smoothstep(0.0, 1.0, float(b[3]) / float(b[4])) if b[3] < b[4] else 1.0 - (float(b[3]) - float(b[4])) / float(b[5])
		if b[3] > float(b[4]) + float(b[5]):
			_beats.remove_at(i)
			continue
		on[i] = Vector4(b[0].x, b[0].y, b[1].x, b[1].y)
		hard[i] = maxf(0.02, k) * float(b[2]) * (1.0 - 0.8 * grey)
	_mat.set_shader_parameter("blaze", on)
	_mat.set_shader_parameter("hard", hard)
	var warm: float = (0.35 + 0.65 * r.heat) * (1.0 - 0.7 * grey) if not m.dead else maxf(0.0, 0.6 - _end * 0.3)
	_mat.set_shader_parameter("his", Vector3(m.world.x, m.world.y, warm if m.cine == null else 0.0))
	var dark := clampf(out.size() / 7.0, 0.0, 1.0)
	_mat.set_shader_parameter("hero", Vector3(hero.world.x, hero.world.y, 0.45 + 0.55 * maxf(dark, gloom)))
	_hand.queue_redraw()
	_step_guests(dt)
	_show_mask(dt)
	_hold_pictures()
	_sweep(dt)
	for q in _sparks:
		q["t"] += dt
	_sparks = _sparks.filter(func(q): return q["t"] < 0.32)
	_sheet.position = Vector2(0, maxf(Iso.to_screen(m.world.x, m.world.y).y, 0.0) + 2.0)
	_sheet.queue_redraw()
	if r.worn >= 0.0:
		if _path.is_empty() or _path[_path.size() - 1].distance_to(hero.world) > 0.12:
			_path.append(hero.world)
	if m.mgr.main != null and m.mgr.main.look != null and m.mgr.main.prison_anew == null and m.seen:
		m.mgr.main.look.spot((m.global_position + Vector2(0, -50)) / 2.0, 70.0, 0.5)
