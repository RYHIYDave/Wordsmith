## THE HALL OF THE PRINCE'S NEW FIGHT: what lies on its floor and stands about him (act3/prince_fight.gd tells it; prince_fight_show.gd his colours).
##   THE BLAZE: a window throws its light right across the floor to where he steps: small for one and two, whole for three, half a second before he lands.
##   HIS OWN LIGHT under him, by how hot his cloak is; the hero's, cool.   THE CLOCK'S HAND: a shadow on the floor, burning where it cuts.
##   THE WINDOWS that are dark for good (masque_anew.gd `out`).   THE GUESTS: pictures, not monsters.   HIS BLADE'S OWN SHEET: from where its root and its point were, sixty
##   times a second (src/art/prince_fight.ts bladePath).   THE HOLD: he and his cloak in two pictures, the hero between.   HIS MASK on another's face.
## One node on the floor (one polygon, one shader), one that draws the hand; the rest a handful of sprites.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Show := preload("res://scripts/prince_fight_show.gd")
const Fog := preload("res://scripts/prince_fog.gd")
const ROOM := Rect2(114.0, 24.0, 21.0, 18.0)
## The room's windows as masque_anew.ts lays them: [the wall (1 the clock's, along y; 0 the far one), where along it].
const WINDOWS := [Vector2(114.0, 26.0), Vector2(114.0, 39.5), Vector2(116.1, 24.0), Vector2(120.3, 24.0), Vector2(124.5, 24.0), Vector2(128.7, 24.0), Vector2(132.9, 24.0)]
const CLOCK_AT := Vector2(114.7, 33.5)
const GUESTS := 8
## The names his fight's sounds go by, and the game's own files they borrow till they have their own: [file, how loud against what is asked, dB].
const SOUNDS := {"prince_cut": ["swing", -4.0], "prince_turn": ["gust", -3.0], "prince_lunge": ["foe_lunge", 3.0], "prince_ring": ["gust", -1.0], "prince_take": ["prince_turn", 0.0], "prince_beat": ["step_wood", 1.0],
	"prince_guests": ["atkSpear", -1.0], "prince_stuck": ["stagger_hit", 0.0], "prince_parry": ["atkSteel", -7.0], "prince_climb": ["crank_gear", -3.0], "prince_clock": ["clock_chime", 0.0], "prince_hand": ["slam", -1.0], "prince_down": ["heavyKick", -4.0],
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
## (how far the camera has come closer for the dance; the light of three windows gathered on the pair)
var _near := 0.0
## (and how far it has gone back for the clock's stroke, so that the clock, the hero and he are in one picture)
var _far := 0.0
var _lean := Vector2.ZERO
var _sheet: Node2D
var _swept: Array = []
var _was := Vector2.ZERO
var _was_t := 0.0
var _mask: Sprite2D
var _fly := {}
var _hit := Vector3.ZERO
var _hit_of = null
var _end := -1.0
var _over := false
var _seen_through := false
## (his cloak lies on the floor, for so long; below 0: not yet)
var _lies := -1.0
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
uniform float lamp = 0.0;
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
	float d = length(p - his.xy) / mix(3.1, 4.8, lamp) + 0.16 * (rnd(floor(w / vec2(8.0, 4.0))) - 0.5);
	float n = clamp(floor((1.05 - d) * 5.0), 0.0, 4.0) / 4.0 * his.z;
	// (the windows out, he is the lamp)
	c = mix(vec3(0.62, 0.17, 0.27), vec3(0.80, 0.30, 0.20), lamp);
	a = n * mix(0.36, 0.52, lamp);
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
	_mask = Sprite2D.new()
	_mask.material = Show.ink(Show.FX)
	_mask.visible = false
	stands.add_child(_mask)
	if _blades == null:
		_blades = JSON.parse_string(preload("res://scripts/ink.gd").words(Show.DIR + "prince_fight.json"))["blades"]
	# (each sound under its own name; its own file, once there is one, is taken in its place)
	var sfx = m.mgr.sfx
	for n in SOUNDS:
		if (sfx._takes_of(n) as Array).is_empty():
			sfx._takes[n] = sfx._takes_of(SOUNDS[n][0])
	tree_exiting.connect(func() -> void:
		for s in [_sheet, _mask] + _guests.map(func(g): return g["s"]):
			if is_instance_valid(s):
				s.queue_free()
		_near = 0.0
		_far = 0.0
		_look(0.0, true)
		if place != null and is_instance_valid(place) and place.has_method("fought"):
			place.fought(0.0)
		_tell_place([]))
	# (after the hero, who sets the camera anew each frame)
	process_priority = 50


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
	# (the third is the one whose lane has swung to the hero)
	if n == 3 and _sign.has("a") and int(_sign["win"]) >= 0:
		_beats.append([WINDOWS[int(_sign["win"])], to, 1.0, 0.0, secs, 0.55])
		return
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
	_beats.append([WINDOWS[best], to, [0.0, 0.55, 0.75, 1.0][n], 0.0, secs, [0.0, 0.32, 0.32, 0.55][n]])
	if _beats.size() > 3:
		_beats.pop_front()


## WHERE HE WILL STRIKE is told by the windows, and by nothing else (masque_anew.gd `black_room`).
## THE THIRD STEP: as he turns (`seek`) the nearest burning window's lane leaves its place, swings over the floor and comes to lie from him to the hero; as his aim is settled (`lane`) it lies
## still, clear, and burns gold in its last quarter: he comes down it. Its straight sides are what he strikes. Then it goes home, slab by slab.
## THE SIX (`ring`): six lanes, one from each of them, that meet under the hero like the spokes of a rose window; where they meet it burns.
var _sign := {}
var _home := -1
var _home_t := 9.0

func seek(a: Vector2, b: Vector2, half: float) -> void:
	if not _sign.has("a"):
		_sign = {"t": 0.0, "secs": 9.0, "win": _nearest(b)}
	_sign["a"] = a
	_sign["b"] = b
	_sign["half"] = half


func lane(a: Vector2, b: Vector2, half: float, secs: float) -> void:
	seek(a, b, half)
	_sign["still"] = 0.0
	_sign["secs"] = secs


func ring(at: Vector2, radius: float, secs: float, turned := 0.0) -> void:
	_sign = {"at": at, "r": radius, "t": 0.0, "secs": secs, "turned": turned}


func ring_at(at: Vector2) -> void:
	if _sign.has("at"):
		_sign["at"] = at


## The burning window whose lane has the least way to go to lie at `to`; -1 none burns.
func _nearest(to: Vector2) -> int:
	var best := -1
	var least := INF
	for i in WINDOWS.size():
		if out.has(i):
			continue
		var w: Vector2 = WINDOWS[i]
		var d := (w + (Vector2(6.0, 5.1) if w.x <= 114.0 else Vector2(7.05, 6.0))).distance_to(to)
		if d < least:
			least = d
			best = i
	return best


func _tell_place(gone: Array) -> void:
	if place != null and is_instance_valid(place) and place.has_method("windows_out"):
		place.windows_out(gone)


## The light of up to three windows brought together on the pair, for as long as they dance.
func gather(to: Vector2) -> void:
	_beats.clear()
	for i in WINDOWS.size():
		var w: Vector2 = WINDOWS[i]
		if not out.has(i) and _beats.size() < 3 and (to.x - w.x if w.x <= 114.0 else to.y - w.y) > 1.6:
			_beats.append([w, to, 0.62, 0.0, 0.3, 3.4, true])
	for b in _beats:
		b[2] = 0.45 + 0.4 / _beats.size()


func put_out() -> void:
	var left := [6, 0, 4, 2, 5, 3, 1].filter(func(i): return not out.has(i))
	if left.size() > 1 or _end >= 0.0 and not left.is_empty():
		out.append(left[0])
		# (the dark lands a third of a second after: `_darken` in masque_anew.gd is as quick; of many that go at once at midnight, two are heard)
		if _end < 0.0 or left.size() <= 2:
			r.sound(m, "prince_dark", 0.7)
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
	# (a clock's own hand, the length of the hall: a broad shaft from the clock's foot, a ring, a great pointed head)
	var outer: Array = []
	var inner: Array = []
	for i in 33:
		var q := TAU * i / 32.0
		outer.append(P.call(0.60 + cos(q) * 1.75 / L, sin(q) * 1.5))
		inner.append(P.call(0.60 + cos(q) * 1.10 / L, sin(q) * 0.88))
	for i in 32:
		_quad([outer[i], outer[i + 1], inner[i + 1], inner[i]], dark)
	var near := 0.60 - 1.72 / L
	var over := 0.60 + 1.72 / L
	_quad([P.call(0.0, -0.36), P.call(near, -0.22), P.call(near, 0.22), P.call(0.0, 0.36)], dark)
	_quad([P.call(over, -0.22), P.call(0.83, -0.2), P.call(0.83, 0.2), P.call(over, 0.22)], dark)
	_quad([P.call(0.81, -1.1), P.call(1.0, 0.0), P.call(0.83, 0.0)], dark)
	_quad([P.call(0.83, 0.0), P.call(1.0, 0.0), P.call(0.81, 1.1)], dark)
	# (its edge, all round it, none across it)
	var w := 3.0 if hot else 2.0
	for line in [outer, inner, [P.call(near, -0.22), P.call(0.0, -0.36), P.call(0.0, 0.36), P.call(near, 0.22)], [P.call(over, -0.22), P.call(0.826, -0.2), P.call(0.81, -1.1), P.call(1.0, 0.0), P.call(0.81, 1.1), P.call(0.826, 0.2), P.call(over, 0.22)]]:
		_hand.draw_polyline(PackedVector2Array(line), rim, w)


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

## THE BALL: four couples of floor 17's own dancers (dancers_anew.gd: the Hare and the Heron, the Moon and the Bull), pictures and not monsters. They waltz in from the walls two and two;
## two couples part and come at the pair from the one side, a turn nearer with every beat, and whirl into it on the fourth; the other two dance on beyond. They dance after whoever has his face
## on, and drop where they are at midnight. [which body, which of its colours: a couple is two rows]
const Ball := preload("res://scripts/dancers_anew.gd")
const BallInk := preload("res://scripts/dunefolk/ink.gd")
const CAST := [["dance_hare", 3], ["dance_heron", 0], ["dance_moon", 3], ["dance_bull", 0], ["dance_hare", 6], ["dance_heron", 3], ["dance_moon", 6], ["dance_bull", 3]]
## (a turn of the waltz is sixteen pictures, one second; how far the two stand from the middle between them; the whirl of theirs: its first picture, the one that strikes)
const TURN := 16.0
const HOLD := 0.36
const WHIRL := [2, 25]
static var _bodies := {}


## (taken in as he is made, while the floor is laid, so that nothing waits for them in the fight; let go with him)
static func ball_in() -> void:
	for who in CAST:
		_body(who[0])


static func ball_out() -> void:
	_bodies.clear()
	_silks.clear()


static func _body(key: String):
	if not _bodies.has(key):
		_bodies[key] = load("res://scripts/baked_figure.gd").new(Ball.DIR, key, Ball.info())
	return _bodies[key]


## Their colours in his hall: silk by firelight, deeper than in their own bright rooms (his drawn page: green, blue, ochre, violet, silver); what is white on them, mask and glove and cuff, as it was.
static var _silks := {}
static func _silk(colours: String) -> ShaderMaterial:
	if not _silks.has(colours):
		var M: ShaderMaterial = BallInk.ink(Ball.DIR, colours).duplicate()
		var pal: Image = (M.get_shader_parameter("pal") as Texture2D).get_image()
		if pal.is_compressed():
			pal.decompress()
		pal.convert(Image.FORMAT_RGBA8)
		for x in pal.get_width():
			var c := pal.get_pixel(x, 0)
			if c.a > 0.0 and c.s > 0.11:
				pal.set_pixel(x, 0, Color.from_hsv(c.h, minf(0.92, c.s * 1.75), c.v * 0.86, c.a))
		M.set_shader_parameter("pal", ImageTexture.create_from_image(pal))
		_silks[colours] = M
	return _silks[colours]


func _guest(i: int) -> Dictionary:
	var who: Array = CAST[i % CAST.size()]
	var colours := "%s-c%d" % [who[0], who[1]]
	var s := Sprite2D.new()
	s.material = _silk(colours)
	s.centered = false
	m.mgr.stands.add_child(s)
	# (and the guest upside down in the polished floor)
	var low: Sprite2D = null
	if place != null and is_instance_valid(place) and place.has_method("told"):
		low = Sprite2D.new()
		low.material = place._cast_of(1, _silk(colours).get_shader_parameter("pal"), true)
		low.centered = false
		place._cast.add_child(low)
		s.tree_exiting.connect(func() -> void:
			if is_instance_valid(low):
				low.queue_free())
	return {"s": s, "low": low, "at": Vector2.ZERO, "to": Vector2.ZERO, "body": _body(who[0]), "colours": colours, "f": i / 2 * 5.0, "face": Vector2(1, 0), "t": 0.0, "mid": Vector2.ZERO}


## They leave the walls, two and two, from as far off as the hall lets them.
func call_guests(at: Vector2) -> void:
	send_guests(true)
	_g_state = "come"
	_g_t = 0.0
	for i in GUESTS:
		var g := _guest(i)
		var way := Vector2.from_angle(TAU * (i / 2) / (GUESTS / 2) + 0.4)
		g["mid"] = within(at + way * 8.0, 1.0)
		g["to"] = within(at + way * 4.9, 1.0)
		g["at"] = g["mid"]
		_guests.append(g)


func close_guests(way: float) -> void:
	_g_state = "ring"
	_g_way = way
	_g_beat = 0
	_g_t = 0.0
	gather(r._mid)


func guests_step(n: int) -> void:
	_g_beat = n
	if n >= 3:
		_g_wind = 0.0


func guests_thrust() -> void:
	_g_state = "thrust"
	_g_t = 0.0


func send_guests(now := false) -> void:
	_g_wind = -1.0
	if now:
		for g in _guests:
			g["s"].queue_free()
		_guests.clear()
	elif not _guests.is_empty():
		_g_state = "go"
		_g_t = 0.0


## (since the third beat: they wind themselves up)
var _g_wind := -1.0

## One of the two of couple `c` (0 the lady, 1 the gentleman) in the waltz: round the place between them, face to face.
func _waltz(g: Dictionary, i: int) -> void:
	var f := Vector2.from_angle(i / 2 * 1.3 + (PI if i % 2 == 1 else 0.0))
	var turned_: float = floorf(float(g["f"])) / TURN * TAU
	g["at"] = (g["mid"] as Vector2) - f.rotated(turned_) * HOLD
	g["face"] = f


func _step_guests(dt: float) -> void:
	_g_t += dt
	if _g_wind >= 0.0:
		_g_wind += dt
	var still := grey > 0.4
	var go := 0.0 if still else dt
	for i in _guests.size():
		var g: Dictionary = _guests[i]
		var list := "waltz"
		var pic := -1
		# (the first two couples are those who strike)
		var strikes: bool = i < 4 and _g_state in ["ring", "thrust"]
		var pace := 3.6
		if _end < 0.0:
			g["f"] = float(g["f"]) + go * TURN
			match _g_state:
				"ring", "thrust":
					if strikes:
						# (an arc of them on the one side, a turn nearer with every beat)
						var far: float = [5.0, 4.3, 3.5, 2.9][mini(3, _g_beat)]
						if _g_state == "thrust":
							far = 1.75 if _g_t < 0.4 else 2.5
						var to: Vector2 = within(r._mid + Vector2.from_angle(_g_way + (i - 1.5) * 0.52) * far, 0.5) - g["at"]
						g["at"] += to.limit_length((6.5 if _g_state == "ring" else 12.0 if _g_t < 0.4 else 3.0) * go)
						g["mid"] = g["at"]
						g["face"] = (r._mid - g["at"] as Vector2).normalized()
						if _g_wind >= 0.0:
							list = "spin"
							pic = int(WHIRL[0]) + int(_g_wind / 0.8 * (int(WHIRL[1]) - int(WHIRL[0]))) if _g_state == "ring" else int(WHIRL[1]) + int(_g_t * 30.0)
						if _g_state == "thrust" and _g_t > 0.75 and i == 3:
							_g_state = "go"
							_g_t = 0.0
					else:
						# (the other two dance on, round behind it all: along the ring and never through it, so that nobody comes between the pair and the player's eye)
						var goal: float = _g_way + PI + (0.85 if i < 6 else -0.85) + 0.25 * sin(_t * 0.9 + i / 2)
						var from: Vector2 = g["mid"] - r._mid
						var a: float = from.angle() + clampf(angle_difference(from.angle(), goal), -0.5, 0.5)
						g["to"] = within(r._mid + Vector2.from_angle(a) * maxf(5.2, minf(from.length(), 6.0)), 1.0)
				"train":
					# (couple behind couple, the way he went, turning)
					var k := mini(_path.size() - 1, 9 + (i / 2) * 11)
					if k > 0:
						g["to"] = _path[_path.size() - 1 - k]
					pace = 6.2
				"go":
					g["to"] = within(g["mid"] + (g["mid"] - middle()).normalized() * 2.0, 0.6)
					(g["s"] as Sprite2D).modulate.a = clampf(1.4 - _g_t * 1.2, 0.0, 1.0)
			if not strikes:
				g["mid"] += (g["to"] - g["mid"] as Vector2).limit_length(pace * go)
				_waltz(g, i)
			if pic < 0:
				pic = int(g["f"]) % int(TURN)
		else:
			# (midnight: one after another they let go, turn once more by themselves, and lie there as what they came as)
			var late: float = 0.35 + 0.14 * ((i * 5) % GUESTS)
			g["t"] = float(g["t"]) + dt
			if g["t"] < late:
				g["f"] = float(g["f"]) + dt * TURN * 0.6
				_waltz(g, i)
				pic = int(g["f"]) % int(TURN)
			else:
				list = "die"
				pic = int((float(g["t"]) - late) * 24.0) + 4
		_show_guest(g, list, pic)
	if _g_state == "go" and _g_t > 1.2:
		send_guests(true)


func _show_guest(g: Dictionary, list: String, i: int) -> void:
	var body = g["body"]
	var face: Vector2 = g["face"]
	var n: int = body.count(0, list)
	var q: Dictionary = body.frame(face.x, face.y, list, mini(i, n - 1), true)
	var s: Sprite2D = g["s"]
	s.texture = q["tex"]
	s.offset = q["offset"]
	s.flip_h = q["flip"]
	s.position = Iso.to_screen(g["at"].x, g["at"].y).round()
	# (lying there, a tone darker and colder, then two)
	var lain: float = (i - n) / 24.0 if list == "die" else -1.0
	var colours: String = g["colours"] + ("-d2" if lain > 0.7 else "-d1" if lain > 0.0 else "")
	if not g.has("worn") or g["worn"] != colours:
		g["worn"] = colours
		s.material = _silk(colours)
	var low := 1.0 - 0.42 * gloom
	s.self_modulate = Color(low, low, low).lerp(Color(0.62, 0.62, 0.70), grey * 0.8)
	if g["low"] != null and is_instance_valid(g["low"]):
		var u: Sprite2D = g["low"]
		u.texture = s.texture
		u.offset = s.offset
		u.flip_h = s.flip_h
		u.visible = s.modulate.a > 0.5 and _end < 0.0
		u.self_modulate = Color(0.5, 1, 1)
		u.transform = Transform2D(Vector2(1, 0), Vector2(0, -1), s.position)


# --- the mask on another's face ---

func fling_mask(him, hero) -> void:
	_fly = {"t": 0.0, "from": Iso.to_screen(him.world.x, him.world.y) + Vector2(0, -92), "to": hero.world}


var _trod := 0

func wear(hero) -> void:
	_path.clear()
	_trod = 0
	send_guests(true)
	_g_state = "train"
	_g_t = 0.0
	for i in GUESTS:
		var g := _guest(i)
		g["mid"] = within(hero.world + Vector2.from_angle(TAU * (i / 2) / (GUESTS / 2)) * 5.5, 0.8)
		g["to"] = g["mid"]
		g["at"] = g["mid"]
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
		# (no more than five of them count, however many dance)
		if _trod < 5 and not g.get("trod", false) and _g_t > 0.9 and g["at"].distance_to(him.world) < 0.95:
			g["trod"] = true
			_trod += 1
			n += 1
	return n


func _show_mask(dt: float) -> void:
	var hero = m.mgr.hero
	if not _fly.is_empty():
		_fly["t"] += dt
		# (it finds him where he goes; only one who is rolling as it comes lets it by)
		_fly["to"] = hero.world
		var k := clampf(float(_fly["t"]) / 0.32, 0.0, 1.0)
		var to: Vector2 = Iso.to_screen(_fly["to"].x, _fly["to"].y) + Vector2(0, -58)
		_mask.visible = true
		Show.put(_mask, "mask", [0, 3, 4, 2, 7][int(k * 14.0) % 5])
		var at: Vector2 = (_fly["from"] as Vector2).lerp(to, k) + Vector2(0, -26.0 * sin(k * PI))
		_mask.position = Vector2(at.x, maxf(at.y, to.y + 60.0))
		_mask.offset += Vector2(0, at.y - _mask.position.y)
		_mask.scale = Vector2.ONE * 1.4
		if k >= 1.0:
			var on: bool = hero.alive and hero._act != "lunge" and not m.dead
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
## His blade meets the hero's: a star of sparks between the two, as high as a breast.
func clash(him, hero) -> void:
	_sparks.append({"at": him.world.lerp(hero.world, 0.42), "t": 0.0, "s": randi() % 1000, "up": 50.0})


func landed(_him, at: Vector2) -> void:
	_sparks.append({"at": at, "t": 0.0, "s": randi() % 1000})


var _sparks: Array = []


## THE CAMERA in the dance: a third closer, on the place between the two.
func _look(dt: float, away := false) -> void:
	var hero = m.mgr.hero if is_instance_valid(m) else null
	if hero == null or not is_instance_valid(hero) or hero._cam == null:
		return
	# (both of them in the picture: where he would be out of it the eye goes his way, as far as the hero stays well in)
	var off := Vector2.ZERO
	if not away and not m.dead and hero.alive and m.cine == null and r.doing() != "hold":
		var d: Vector2 = Iso.to_screen(m.world.x, m.world.y) - hero.position + Vector2(0, 24)
		off.x = minf(0.0, d.x - 110.0 + 633.0) + maxf(0.0, d.x + 110.0 - 633.0)
		off.y = minf(0.0, d.y - 192.0 + 292.0) + maxf(0.0, d.y + 46.0 - 292.0)
		off = off.clamp(Vector2(-430, -190), Vector2(430, 170))
	# (his end is the picture's middle, however far off he was shot down; then the eye goes back)
	elif not away and m.dead and hero.alive and _end >= 0.0 and _end < 6.6:
		off = ((Iso.to_screen(m.world.x, m.world.y) - hero.position + Vector2(0, -30)) * 0.72).clamp(Vector2(-430, -190), Vector2(430, 170))
		# (and as he lies there the eye goes back till the clock is in it, standing still)
		if _end > 1.9:
			off = _all_of(hero).get_center() - hero.position + Vector2(0, 24)
	_lean = _lean.lerp(off, 1.0 - exp(-dt * (3.5 if not m.dead else 2.2))) if not away else Vector2.ZERO
	if not away and _lean.length() > 0.5:
		hero._cam.offset += _lean.round()
	var was := _near + _far
	_near = move_toward(_near, 1.0 if r.doing() == "hold" and not m.dead and hero.alive and m.cine == null else 0.0, dt * 3.4) if not away else 0.0
	_far = move_toward(_far, 1.0 if hero.alive and m.cine == null and (r.clock > 0 and not m.dead or m.dead and _end > 1.9 and _end < 6.6) else 0.0, dt * (1.5 if not m.dead else 0.8)) if not away else 0.0
	if _near + _far <= 0.0 and was <= 0.0 and not away:
		return
	var k := _near * _near * (3.0 - 2.0 * _near)
	var j := _far * _far * (3.0 - 2.0 * _far)
	var box := _all_of(hero)
	var z := clampf(minf(1266.0 / box.size.x, 584.0 / box.size.y), 0.78, 1.0)
	hero._cam.zoom = Vector2.ONE * (1.0 + k / 3.0) * lerpf(1.0, z, j)
	if not away:
		hero._cam.offset += (Iso.to_screen(r._mid.x, r._mid.y) + Vector2(0, -22) - hero.position) * k
		var half := Vector2(633.0, 292.0) / z - Vector2(70.0, 90.0)
		if not m.dead:
			hero._cam.offset += (box.get_center() - hero.position).clamp(-half, half) * j


## What holds the hero, him and the clock on the wall, on the screen's own floor.
func _all_of(hero) -> Rect2:
	var clock: Vector2 = Iso.to_screen(CLOCK_AT.x, CLOCK_AT.y)
	var him: Vector2 = Iso.to_screen(m.world.x, m.world.y)
	return Rect2(hero.position, Vector2.ZERO).expand(hero.position - Vector2(0, 80)).expand(him).expand(him - Vector2(0, 120)).expand(clock).expand(clock - Vector2(0, 176)).grow(26.0) if not m.dead else Rect2(him, Vector2.ZERO).expand(him + Vector2(-140, 74)).expand(him + Vector2(140, -110)).expand(hero.position + Vector2(0, 30)).expand(hero.position - Vector2(0, 80)).expand(clock).expand(clock - Vector2(30, 168)).grow(14.0)


## THE HERO IS NEVER LOST AMONG THE SIX: whichever of them stands between him and the player's eye is seen through, he himself no less than the others (it tells nobody anything).
func _through(dt: float, hero) -> void:
	var on: bool = r.doing() in ["which", "choose", "all"] and not m.dead and is_instance_valid(hero)
	if not on and not _seen_through:
		return
	_seen_through = on
	# (struck down where he stands before the hero: his end is seen whole)
	if not on:
		m.modulate.a = 1.0
	for d in [m] + r.doubles:
		if not is_instance_valid(d) or d.dead:
			continue
		d.modulate.a = move_toward(d.modulate.a, 0.4 if hides(d, hero) else 1.0, dt * 6.0) if on else 1.0


func hides(d, hero) -> bool:
	var by: Vector2 = d.position - hero.position
	return by.y > -2.0 and by.y < 112.0 and absf(by.x) < 46.0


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
			var on: bool = (u > 0.33 and u < 0.52) or (u > 0.76 and u < 1.05) or (u > 1.49 and u < 1.72) if list == "three" else (u > 0.06 and u < 0.24)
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
	while not _swept.is_empty() and (_swept[0] == null or _swept[0][2] > 0.17):
		_swept.pop_front()


const SWEPT_ENDS := [0.55, 0.8, 0.6, 0.92, 0.75, 1.0]
const SWEPT := [Color(1.0, 0.98, 0.91), Color(1.0, 0.80, 0.40), Color(0.92, 0.34, 0.14), Color(0.46, 0.07, 0.13)]

func _draw_sheet() -> void:
	var o := _sheet.position
	_sheet.draw_set_transform(-o)
	for i in range(1, _swept.size()):
		var a = _swept[i - 1]
		var b = _swept[i]
		if a == null or b == null:
			continue
		# (four steps between two pictures of him, the point carried round his hand and not straight across)
		var va: Vector2 = a[1] - a[0]
		var vb: Vector2 = b[1] - b[0]
		var turn := angle_difference(va.angle(), vb.angle())
		for k in 4:
			var k0 := k / 4.0
			var k1 := (k + 1) / 4.0
			var r0: Vector2 = (a[0] as Vector2).lerp(b[0], k0)
			var r1: Vector2 = (a[0] as Vector2).lerp(b[0], k1)
			var v0 := Vector2.from_angle(va.angle() + turn * k0) * lerpf(va.length(), vb.length(), k0)
			var v1 := Vector2.from_angle(va.angle() + turn * k1) * lerpf(va.length(), vb.length(), k1)
			var age: float = lerpf(a[2], b[2], k1) / 0.17
			for j in SWEPT_ENDS.size():
				var u := 0.76 + 0.04 * j
				# (a rapier leaves a line: only its last hand's breadth, white at the point; behind him it frays out, each hair of it to a length of its own)
				var old := age + (0.42 - 0.42 * j / 5.0)
				if old >= SWEPT_ENDS[j]:
					continue
				var c: Color = SWEPT[mini(3, int(old * 4.0))]
				c.a = 0.94 - 0.5 * old
				var p := PackedVector2Array([r0 + v0 * u, r0 + v0 * (u + 0.04), r1 + v1 * (u + 0.04), r1 + v1 * u])
				if absf(_area(p)) > 0.2:
					_sheet.draw_primitive(p, PackedColorArray([c, c, c, c]), PackedVector2Array())
	for q in _sparks:
		var at: Vector2 = Iso.to_screen(q["at"].x, q["at"].y) - Vector2(0, float(q.get("up", 0.0)))
		var k: float = float(q["t"]) / 0.32
		var met: bool = q.has("up")
		if met and k < 0.45:
			# (steel on steel: a white star with four long points)
			for w in [Vector2(1, 0), Vector2(0, 1), Vector2(0.7, 0.7), Vector2(0.7, -0.7)]:
				var far: float = (24.0 if absf(w.x * w.y) < 0.1 else 11.0) * (1.0 - k)
				_sheet.draw_line(at - w * far, at + w * far, SWEPT[0], 3.0 if k < 0.2 else 2.0)
		for i in 12:
			var h := fposmod(sin(float(int(q["s"]) + i * 57)) * 9137.3, 1.0)
			var d := Vector2.from_angle(i * TAU / 12.0 + h) * Vector2(1.0, 0.9 if met else 0.5)
			var e := at + d * (12.0 + 44.0 * h) * (0.35 + 0.65 * k) - Vector2(0, 26.0 * h * sin(k * PI) - (30.0 * k * k if met else 0.0))
			_sheet.draw_line(e, e + d * 7.0 * (1.0 - k), SWEPT[1 if h > 0.5 else 2], 2.0)
	_sheet.draw_set_transform(Vector2.ZERO)


# --- his end ---

func midnight(him) -> void:
	_end = 0.0
	_climbs = -1.0
	_sweeps = -1.0
	masque.strike(false)
	masque._next = masque._t + 1e6
	r.sound(m, "prince_crack", 0.9)
	preload("res://scripts/boss_voices.gd").cry(him, "death")
	_beats.clear()
	if _guests.is_empty():
		for i in GUESTS:
			var g := _guest(i)
			g["mid"] = within(him.world + Vector2.from_angle(TAU * (i / 2) / (GUESTS / 2) + 0.12) * 4.4, 1.0)
			g["to"] = g["mid"]
			g["at"] = g["mid"]
			g["new"] = true
			_guests.append(g)
	_g_state = "end"
	for g in _guests:
		g["mid"] = g["at"] if _g_state in ["ring", "thrust"] else g["mid"]
		g["to"] = g["mid"]
		g["t"] = 0.0
		(g["s"] as Sprite2D).modulate.a = 0.0 if g.has("new") else 1.0


## How far his coals have gone out, 0 to 1: they burn till the grey is out of him.
func cold() -> float:
	return clampf((_end - 1.2) / 1.8, 0.0, 1.0) if _end >= 0.0 else 0.0


## WHAT LIGHTS THE FLOOR (masque_anew.gd `black_room`): the windows and how they flare, the coals of his cloak where it is in this very picture, the hero, the sign of a blow, the stroke's grey.
var _flick := 0.0
func _light_floor(dt: float) -> void:
	if not _sign.is_empty():
		_sign["t"] = float(_sign["t"]) + dt
		var gone_by: float = _sign["t"]
		if _sign.has("a"):
			gone_by = float(_sign["still"]) + dt if _sign.has("still") else 0.0
			if _sign.has("still"):
				_sign["still"] = gone_by
		# (struck; or he was stopped before he came to it)
		if gone_by > float(_sign["secs"]) + 0.1 or m.dead or r.clock == 2 or r.doing() not in ["three", "all"]:
			if _sign.has("a"):
				_home = _sign["win"]
				_home_t = 0.0
			_sign = {}
	_home_t += dt
	if place == null or not is_instance_valid(place) or not place.has_method("told"):
		return
	_pane.visible = false
	# (his entrance has the floor: boss_cines/prince.gd)
	if m.has_meta("prince_scene"):
		return
	var flare := PackedFloat32Array([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0])
	for b in _beats:
		var k: float = smoothstep(0.0, 1.0, float(b[3]) / float(b[4])) if b[3] < b[4] else clampf(1.0 - (float(b[3]) - float(b[4])) / float(b[5]), 0.0, 1.0)
		var w := WINDOWS.find(b[0])
		if w >= 0:
			flare[w] = maxf(flare[w], (minf(1.0, 3.0 * k) if b.size() > 6 else k) * float(b[2]))
	var hero = m.mgr.hero
	var gone := clampf(out.size() / 7.0, 0.0, 1.0)
	var coat := Vector4.ZERO
	var hot := maxf(0.0, r.heat)
	_flick = fposmod(_flick + dt * 7.0, 1000.0)
	var fire := 1.0 + 0.05 * sin(floorf(_flick) * 2.4)
	var stood: Vector2 = m.world
	if r.doing() == "choose" or r.doing() == "which" or r.doing() == "all":
		# (six of them round one place: one ring of light)
		stood = r._round
		coat = Vector4(stood.x, stood.y, (0.56 + 0.45 * hot) * fire, 4.4)
	elif m.cine == null and _lies < 0.0:
		var g: Array = Show.glow_of(m._sprite)
		if not g.is_empty() and g[3] > 0:
			var off := Vector2(float(g[0]), 0.75 * float(g[2])).limit_length(84.0)
			var p := Vector2(off.x / 32.0 + off.y / 16.0, off.y / 16.0 - off.x / 32.0) * 0.5
			coat = Vector4(m.world.x + p.x, m.world.y + p.y, (0.52 + 0.68 * hot + 0.16 * gone) * fire * clampf(0.75 + float(g[3]) / 160.0, 0.75, 1.15), 2.4 + 1.3 * hot + 0.6 * gone)
	coat.z *= (1.0 - 0.9 * grey) * (1.0 - cold())
	var aim := Vector4.ZERO
	var aim_as := Vector4(0.0, -1.0, 0.0, -1.0)
	var rose := Vector4(0.0, 0.0, 0.0, -1.0)
	var rose_as := Vector2.ZERO
	if _sign.has("a"):
		aim = Vector4(_sign["a"].x, _sign["a"].y, _sign["b"].x, _sign["b"].y)
		# (half how wide; how far its warning has come; how far it has swung; which window's it is)
		aim_as = Vector4(_sign["half"], 0.3 if not _sign.has("still") else 0.34 + 0.66 * clampf(float(_sign["still"]) / float(_sign["secs"]), 0.0, 1.0), smoothstep(0.0, 1.0, float(_sign["t"]) / 0.36), float(_sign["win"]))
	elif not _sign.is_empty():
		rose = Vector4(_sign["at"].x, _sign["at"].y, _sign["r"], clampf(float(_sign["t"]) / float(_sign["secs"]), 0.0, 1.0))
		rose_as = Vector2(_sign["turned"], smoothstep(0.0, 1.0, float(_sign["t"]) / 0.2))
	# (its place is dark while a lane is away; it comes home slab by slab)
	var away := Vector2(-1.0, 0.0)
	if _sign.has("a"):
		away = Vector2(float(_sign["win"]), 1.0)
	elif _home_t < 0.5:
		away = Vector2(float(_home), 1.0 - _home_t / 0.5)
	place.told({"coat": coat, "feet": Vector4(stood.x, stood.y, hero.world.x, hero.world.y), "flare": flare, "drained": grey, "night": gloom, "aim": aim, "aim_as": aim_as, "rose": rose, "rose_as": rose_as, "away": away})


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
		if place != null and is_instance_valid(place) and "stopped" in place:
			place.stopped = _end < 6.4
		# (his cloak on the floor lies under whoever stands there, never over them)
		var stands = m.mgr.hero
		if is_instance_valid(stands) and (_over or _end > 2.4):
			_over = _end > 2.4 and _end < 9.0 and stands.world.distance_to(m.world) < 3.0
			stands.z_index = 1 if _over else 0
		# (one window after another; then only the mask and the hero have any light)
		for i in 7:
			if was < 0.25 + 0.17 * i and _end >= 0.25 + 0.17 * i:
				put_out()
		if was < 1.0 and _end >= 1.0:
			r.sound(m, "prince_fog", 0.8)
			var fog := Fog.new()
			fog.position = Iso.to_screen(m.world.x, m.world.y) + Vector2(0, 3)
			fog.lift = 88.0
			m.mgr.stands.add_child(fog)
		for g in _guests:
			if g.has("new") and _end < 1.0:
				(g["s"] as Sprite2D).modulate.a = clampf(_end / 0.5, 0.0, 1.0)
		if was < 3.1 and _end >= 3.1:
			_lies = 0.0
		gloom = clampf((_end - 0.3) / 1.6, 0.0, 1.0)
		# (three seconds of it as he lies there; then the hall has its light again)
		if _end > 6.2:
			gloom = maxf(0.0, gloom - (_end - 6.2) * 0.6)
			for g in _guests:
				(g["s"] as Sprite2D).modulate.a = clampf(7.4 - _end, 0.0, 1.0)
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
		if b.size() > 6:
			b[1] = r._mid
			if r.doing() != "hold" and b[3] > 0.4:
				b[5] = minf(b[5], b[3] - b[4] + 0.2)
			k = minf(1.0, 3.0 * k)
		on[i] = Vector4(b[0].x, b[0].y, b[1].x, b[1].y)
		hard[i] = maxf(0.02, k) * float(b[2]) * (1.0 - 0.8 * grey)
	_mat.set_shader_parameter("blaze", on)
	_mat.set_shader_parameter("hard", hard)
	_light_floor(dt)
	var warm: float = (0.35 + 0.65 * maxf(0.0, r.heat)) * (1.0 - 0.7 * grey) if not m.dead else maxf(0.0, 0.6 - _end * 0.3)
	_mat.set_shader_parameter("his", Vector3(m.world.x, m.world.y, warm if m.cine == null else 0.0))
	var dark := clampf(out.size() / 7.0, 0.0, 1.0)
	_mat.set_shader_parameter("lamp", dark)
	if place != null and is_instance_valid(place) and place.has_method("fought"):
		if not m.has_meta("prince_scene"):
			place.fought(1.0 if m.cine == null and not m.waits and _end < 6.4 else 0.0)
	_mat.set_shader_parameter("hero", Vector3(hero.world.x, hero.world.y, 0.45 + 0.55 * maxf(dark, gloom)))
	_hand.queue_redraw()
	_step_guests(dt)
	_show_mask(dt)
	_look(dt)
	_through(dt, hero)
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
