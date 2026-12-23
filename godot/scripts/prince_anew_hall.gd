## THE BLACK ROOM LIT BY ITS WINDOWS for the whole of his fight (THE PRINCE PAINTED ANEW, prince_anew.gd, his switch): every second scarlet window throws its
## long slab of light, lead lozenges and all, straight down the screen across the boards, as in his entrance. Between them it stays dark.
##   ONE POLYGON NODE for all of the slabs, laid once, one draw call; its pattern is the floor's own place (a shader, no picture, no memory). Its numbers
##   change only while the light comes and goes, and while one of Midnight's rings passes: then each slab swings as the ring goes under it.
##   He passes through red light and dark: `lit_at` says which (his edge: prince_anew.gd ink).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const PC := preload("res://scripts/act3/prince.gd")
## The room (tiles), and its windows' slabs: [the wall it stands in (0: the far one, along x; 1: the clock's, along y), where along it, half its width].
## (src/art/masque.ts masqueWindows puts the windows there; floor 17 has one laying)
const ROOM := Rect2(114.0, 24.0, 21.0, 18.0)
const SLABS := [[1, 34.5, 1.9], [0, 116.1, 2.6], [0, 124.5, 2.3], [0, 132.9, 2.0]]
const LONG := 13.5

static var _shader: Shader = null
var m
var k := 0.0
var _pane: Polygon2D
var _mat: ShaderMaterial
var _swing := PackedFloat32Array([0.0, 0.0, 0.0, 0.0])
var _still := false


## The hall's light for the Prince `m`, where his own room is; null elsewhere (a floor he visits).
static func of(boss) -> Node2D:
	var masque = boss.mgr.main.masque if boss.mgr != null and boss.mgr.main != null else null
	if masque == null or not masque.on() or not ROOM.has_point(boss.world):
		return null
	var h = load("res://scripts/prince_anew_hall.gd").new()
	h.m = boss
	boss.mgr.perils.add_child(h)
	boss.mgr.perils.move_child(h, 0)
	return h


## (which way is down the light: how far from its window's wall a place is, and how far across the slab)
static func _along(s: Array, p: Vector2) -> Vector2:
	var v := p.y - ROOM.position.y if int(s[0]) == 0 else p.x - ROOM.position.x
	var mid: float = float(s[1]) - ROOM.position.y if int(s[0]) == 0 else ROOM.position.x - float(s[1])
	return Vector2(v, (p.x - p.y) - mid)


## How far in a slab's light a place is: 0 in the dark, 1 in it; and on which side of the place the nearest slab lies (-1 left on the screen, 1 right).
func lit_at(p: Vector2) -> Vector2:
	var best := 0.0
	var side := 1.0
	var near := INF
	for s in SLABS:
		var q := _along(s, p)
		var out := absf(q.y) - float(s[2])
		if q.x > 0.0 and q.x < LONG:
			best = maxf(best, clampf(-out / 0.35 + 0.5, 0.0, 1.0))
		if absf(q.y) < near:
			near = absf(q.y)
			side = -1.0 if q.y > 0.0 else 1.0
	return Vector2(best * k, side)


func _ready() -> void:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = """
shader_type canvas_item;
// (each: 0 or 1 its wall, its middle across the screen's way, half its width, how it swings)
uniform vec4 slab[4];
uniform vec2 wall;
uniform float reach = 13.5;
uniform float shown = 0.0;
varying vec2 world;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}
float rnd(vec2 p) {
	return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}
void fragment() {
	vec2 w = floor(world) + 0.5;
	vec2 p = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5;
	float s = p.x - p.y;
	float al = 0.0;
	vec3 c = vec3(0.0);
	for (int i = 0; i < 4; i++) {
		float v = slab[i].x < 0.5 ? p.y - wall.y : p.x - wall.x;
		// (it swings from its window's foot, the further from it the wider)
		float u = s - slab[i].y - slab[i].w * v / reach;
		// (the pointed head of the window at its far end)
		float h = clamp((v - (reach - 3.2)) / 3.2, 0.0, 1.0);
		float e = slab[i].z * (0.9 + 0.1 * v / reach) * sqrt(max(0.0, 1.0 - h * h)) - abs(u);
		if (v < 0.12 || e <= 0.0) {
			continue;
		}
		float a = u * 0.62 + v * 0.5, b = u * 0.62 - v * 0.5;
		float lead = min(abs(a - floor(a + 0.5)), abs(b - floor(b + 0.5)));
		float bright = 1.0 - 0.55 * v / reach;
		float tone = 1.0 + 2.1 * bright + 0.9 * (rnd(vec2(floor(a), floor(b))) - 0.5) + 0.35 * (rnd(floor(w / 2.0)) - 0.5);
		c = tone < 1.5 ? vec3(0.30, 0.06, 0.06) : tone < 2.1 ? vec3(0.42, 0.08, 0.07) : tone < 2.7 ? vec3(0.55, 0.12, 0.08) : tone < 3.3 ? vec3(0.68, 0.17, 0.10) : vec3(0.80, 0.25, 0.13);
		al = (0.5 + 0.34 * bright) * shown;
		if (lead < 0.045 || e < 0.07) {
			c = vec3(0.11, 0.03, 0.04);
		}
	}
	COLOR = vec4(c, al);
}
"""
	_mat = ShaderMaterial.new()
	_mat.shader = _shader
	_mat.set_shader_parameter("wall", ROOM.position)
	_mat.set_shader_parameter("reach", LONG)
	_pane = Polygon2D.new()
	_pane.material = _mat
	# (each slab a leaning four-cornered piece of floor, cut to the room: one node, one call)
	var pts := PackedVector2Array()
	var polys: Array = []
	var a := ROOM.position
	var b := ROOM.end
	var room := PackedVector2Array([a, Vector2(b.x, a.y), b, Vector2(a.x, b.y)])
	for s in SLABS:
		var mid: float = float(s[1]) - a.y if int(s[0]) == 0 else a.x - float(s[1])
		var w: float = float(s[2]) + 0.7
		var strip := PackedVector2Array()
		for q in [[mid - w, 50.0], [mid + w, 50.0], [mid + w, 200.0], [mid - w, 200.0]]:
			strip.append(Vector2((q[1] + q[0]) / 2.0, (q[1] - q[0]) / 2.0))
		for piece in Geometry2D.intersect_polygons(strip, room):
			var idx := PackedInt32Array()
			for q in piece:
				idx.append(pts.size())
				pts.append(Iso.to_screen(q.x, q.y))
			polys.append(idx)
	_pane.polygon = pts
	_pane.polygons = polys
	add_child(_pane)
	_tell()


func _tell() -> void:
	var u: Array = []
	for i in SLABS.size():
		var s: Array = SLABS[i]
		u.append(Vector4(s[0], float(s[1]) - ROOM.position.y if int(s[0]) == 0 else ROOM.position.x - float(s[1]), s[2], _swing[i]))
	_mat.set_shader_parameter("slab", u)
	_mat.set_shader_parameter("shown", k)
	_pane.visible = k > 0.003


func _process(dt: float) -> void:
	if not is_instance_valid(m):
		queue_free()
		return
	# (in as his entrance's own light goes out; out once his coat has lain down)
	var on := 1.0
	if m.dead:
		on = 1.0 if m._dead_for < 3.4 else 0.0
	elif m.cine != null and is_instance_valid(m.cine):
		var C = load("res://scripts/boss_cines/prince.gd")
		on = 1.0 if not m.cine.waiting and float(m.cine.t) > C.SPLIT + 0.45 else 0.0
	var was := k
	k = move_toward(k, on, dt * (0.4 if m.dead else 1.6))
	var moved := false
	var sw := PackedFloat32Array([0.0, 0.0, 0.0, 0.0])
	for p in m.mgr.perils.list:
		if str(p.get("a1", "")) != "prince:chime":
			continue
		var u := float(p["t"]) - float(p["d"])
		if u < 0.0:
			continue
		var r := float(PC.CHIME["speed"][int(p["b"])]) * u
		for i in SLABS.size():
			# (a place half way down it)
			var s: Array = SLABS[i]
			var at := Vector2(float(s[1]) + 6.0, ROOM.position.y + 6.0) if int(s[0]) == 0 else Vector2(ROOM.position.x + 6.0, float(s[1]) + 6.0)
			var q := r - at.distance_to(Vector2(p["x"], p["y"]))
			if q > 0.0 and q < 6.0:
				sw[i] += 1.5 * exp(-0.55 * q) * sin(q * 2.4) * (1.0 - q / 6.0)
				moved = true
	if k != was or moved or not _still:
		_swing = sw
		_still = not moved
		_tell()
