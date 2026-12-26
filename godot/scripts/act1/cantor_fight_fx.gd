## WHAT THE CANTOR'S VOICE AND HIS BELL DO TO THE SAND OF HIS GORGE (CANTOR_FIGHT: act1/cantor_fight.gd): drawn, and what of it strikes the hero where. One node under perils.gd, run by a mark of its
## own ("cantorf:all", act1/marks.gd), so on the game's own clock.
##   WAVES          every sound of his is a wave of sand that runs out: act1/cantor_wave.gd, one shader: a low ring under the bell, a sharp ridge from each stroke of his hand and each singer,
##                  three fronts as high as a man out of his mouth, the sheet the whirling bell ploughs up, the great wall of his last note.
##   SIGNS          happen in the sand: where it will be struck it is shaken loose, a tone darker, and grains of it dance a hand high (`_dance`); the bell's own shade where it will come down.
##   THROWN SAND    sheets with torn tips that fall back in streaks, and heavy clods: pictures (cantor_sand.png; tools/bake_cantor_sand.py), among what stands.
##   ON THE GROUND  a furrow behind the bell, dark in it, its rim lit; it falls in within a second. Loose stones lie about; they jump as a wave goes under them. Nothing else stays.
##   THE SUN        goes while his last note climbs, some three seconds: his pipes are the lamp, and the hero keeps his own light.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const Wave := preload("res://scripts/act1/cantor_wave.gd")
const Floor := preload("res://scripts/act1/cantor_floor.gd")
const SHEET := "res://assets/act1/cantor_sand.png"
const SAND: Array[Color] = Wave.SAND
## (the bell's own way in the blow, off his figure (src/art/cantor_fight.ts placesAt): [when, before him, to his left (tiles), up (dots)], the bell and then the staff's middle)
const PATH := [[0.56,-2.79,-1.08,55,-1.29,-0.21,71],[0.5767,-2.79,-1.07,72,-1.22,-0.21,78],[0.5933,-2.7,-1.07,94,-1.11,-0.21,87],[0.61,-2.51,-1.05,118,-0.97,-0.22,98],[0.6267,-2.23,-1.03,141,-0.79,-0.22,107],[0.6433,-1.9,-0.99,160,-0.6,-0.23,115],[0.66,-1.54,-0.95,175,-0.39,-0.22,121],[0.6767,-0.99,-0.87,191,-0.12,-0.2,126],[0.6933,-0.25,-0.76,205,0.23,-0.17,131],[0.71,0.61,-0.65,210,0.62,-0.14,131],[0.7267,1.62,-0.53,203,1.06,-0.1,128],[0.7433,3.24,-0.38,144,1.7,-0.05,104],[0.76,3.81,-0.4,49,2.07,-0.05,62],[0.7767,3.93,-0.43,26,2.19,-0.04,37],[0.7933,3.94,-0.46,18,2.19,-0.04,26]]
## (his light, in what glows of the sand at the last)
const PINK := Color8(255, 96, 140)
const GOLD := Color8(255, 214, 120)
## (so far out a ring planes the wind's ripples: his entrance's, a singer's, his own: further out it is too low for it, tiles)
const PLANES := [2.6, 5.0, 7.2]
## (while his last note climbs the sun goes: off the rocks so much; the floor he stands on keeps its light to the rim, or one loses the hero there)
const DARK := 0.36
## (the great lengths of his pipes that are left of him: which way each lies in its picture, how long it is, dots: tools/cantor_thrown.py)
## (and so much further out, and to one side, tiles: laid out evenly round him they were a star)
const LENGTHS := [[-0.42, 76.0, 0.5, 0.55], [0.62, 58.0, 1.15, -0.35], [2.62, 66.0, 0.25, -0.6], [-2.45, 46.0, 1.0, 0.5], [1.95, 38.0, 0.75, 0.7], [-1.2, 54.0, 0.1, -0.75]]

## ON THE GROUND: 0 the sand shaken loose where it will be struck, 1 the bell's shade, 2 the hole it made, 8 the rock round his ground a tone deeper while he fights.
const GROUND := """
shader_type canvas_item;
uniform int mode = 0;
uniform sampler2D ground : filter_linear, repeat_disable;
uniform vec4 box;            // the ground's map: its corner, how many tiles across
uniform vec2 c;              // the middle of it, tiles
uniform vec2 way = vec2(1.0, 0.0);
uniform vec4 a;              // by shape
uniform int shape = 0;       // 0 round (a.x how far), 1 a band round him (a.x to a.y), 2 what is before his mouth (a.x half how wide, a.y how far, a.w to either side)
uniform float k = 1.0;
uniform float hot = 0.5;     // how much of the warning is over
uniform float t = 0.0;
uniform vec3 sand[7] : source_color;
uniform sampler2D dark : filter_nearest, repeat_disable;   // the shade of the wall (cantor_floor.gd)
uniform vec2 dark_at;
uniform bool has_dark = false;
varying vec2 px;
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
vec2 tile(vec2 p) { return vec2(p.y / 16.0 + p.x / 32.0, p.y / 16.0 - p.x / 32.0) / 2.0; }
float off(float x, float y) { return abs(mod(x - y + 3.14159, 6.28318) - 3.14159); }
float floor_at(vec2 w) { return smoothstep(0.55, 0.8, texture(ground, (w - box.xy) / box.zw).r); }
// how far within what will be struck, tiles
float within(vec2 w) {
	vec2 d = w - c;
	float r = length(d);
	if (shape == 0) { return a.x - r; }
	if (shape == 1) { return min(r - a.x, a.y - r); }
	return min(min((a.x - off(atan(d.y, d.x), atan(way.y, way.x))) * r + 0.25, a.w - abs(dot(d, vec2(-way.y, way.x)))), min(r - a.z, a.y - r));
}
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 p = floor(px) + 0.5, w = tile(p), d = w - c;
	float on = floor_at(w);
	if (mode == 8) {
		vec2 far = d / a.x;
		float deep = (1.0 - (on < 0.3 ? 0.0 : on)) * k * clamp((1.0 - dot(far, far)) * 2.0, 0.0, 1.0);
		if (deep < 0.02) { discard; }
		COLOR = vec4(0.13, 0.04, 0.16, deep * 0.4);
	} else if (on < 0.4) { discard; }
	else if (mode == 0) {
		// (it trembles: its torn edge is never quite where it was; within it one smooth tone, and specks of light that come and go)
		float s = floor(t * 15.0), e = within(w) + 0.40 * (n2(p / vec2(15.0, 7.0) + s * 0.31) - 0.5) + 0.16 * (n2(p / vec2(4.0, 2.0) + s) - 0.5);
		if (e < 0.0) { discard; }
		// (two tones darker than the floor, and deeper and deeper till the blow falls: nobody may have to look for it)
		// (in the shade of the wall deeper still, or it is lost there)
		bool shade = has_dark && texelFetch(dark, ivec2(clamp((w - dark_at) * 4.0 + 48.0, vec2(0.0), vec2(95.0))), 0).r > 0.5;
		COLOR = h1(floor(p / vec2(2.0, 1.0)) + s * 7.0) > 0.988 ? vec4(sand[5], 0.8 * k) : vec4(shade ? vec3(0.150, 0.066, 0.170) : mix(sand[1], sand[0], 0.15 + 0.35 * hot), (e < 0.12 ? 0.6 : 1.0) * mix(0.50, 0.72, hot) * k);
	} else if (mode == 1) {
		// (as the bell comes nearer its shade is smaller, darker, and shut; its lip, and where the staff runs up to him)
		float r = length(d) / a.x, lip = mix(1.12, 0.78, k) + 0.03 * sin(atan(d.y, d.x) * 5.0 + floor(t * 15.0)) + 0.05 * (n2(p / vec2(7.0, 4.0) + floor(t * 15.0)) - 0.5);
		float al = dot(d, way), bar = step(abs(dot(d, vec2(-way.y, way.x))), 0.06 + 0.03 * k) * step(0.0, al) * step(al, a.y);
		if (r > lip && bar < 0.5) { discard; }
		float deep = r > lip ? 0.34 * k : (r > lip * 0.80 ? 0.30 + 0.32 * k : 0.40 + 0.42 * k);
		COLOR = vec4(0.16, 0.06, 0.20, deep);
	} else {
		// (a hollow: its wall toward the light in the dark, the one across from it lit, a rim thrown up all round; it falls in)
		float r = length(d) / a.x + 0.10 * (n2(p / vec2(8.0, 4.0)) - 0.5);
		vec2 o = normalize(vec2((d.x - d.y) * 2.0, d.x + d.y) + 0.0001);
		float sun = dot(o, normalize(vec2(-0.86, -0.5)));
		if (r > 1.0) { discard; }
		int q = r > 0.80 ? (sun > 0.0 ? 5 : 4) : (r > 0.62 ? (sun > -0.1 ? 1 : 4) : (r > 0.34 ? (sun > -0.3 ? 0 : 2) : 1));
		COLOR = vec4(sand[q], (r > 0.80 ? 0.85 : 0.92) * k);
	}
}
"""
const VEIL := """
shader_type canvas_item;
render_mode blend_mul;
uniform float k = 0.0;
uniform vec3 him;     // where he stands, and how far his light goes (dots)
uniform vec2 hero;
uniform vec3 ground;  // his floor: its middle, and how far its light goes
uniform vec4 lit[6];  // what burns: where, how far, how much
varying vec2 px;
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float lamp(vec2 p, vec2 at, float r) {
	vec2 d = (p - at) / r;
	float on = length(vec2(d.x, d.y / 0.55)), up = length(vec2(d.x * 1.7, (d.y + 0.32) / 0.75));
	float n = min(on, d.y < 0.0 ? up : on) + 0.12 * (h1(floor(p / vec2(5.0, 2.0))) - 0.5) + 0.16 * (n2(p / vec2(19.0, 8.0)) - 0.5);
	return clamp(floor((1.05 - n) * 6.0), 0.0, 6.0) / 6.0;
}
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 p = floor(px / 2.0) * 2.0 + 1.0;
	vec3 l = vec3(0.47, 0.40, 0.57) + lamp(p, him.xy, him.z) * vec3(0.62, 0.50, 0.40) + lamp(p, hero, 92.0) * vec3(0.30, 0.46, 0.46) + min(1.0, 2.0 * lamp(p, ground.xy, ground.z)) * vec3(0.40, 0.42, 0.32);
	for (int i = 0; i < 6; i++) { if (lit[i].w > 0.0) { l += lamp(p, lit[i].xy, lit[i].z) * lit[i].w * vec3(0.55, 0.40, 0.33); } }
	COLOR = vec4(mix(vec3(1.0), min(l, vec3(1.0)), k), 1.0);
}
"""

static var _tex: Texture2D = null
static var _data := {}
static var _shader: Shader = null

var P                        # perils.gd
var m = null                 # him
var rules = null             # cantor_fight.gd
var mid := Vector2.ZERO
var clock := 0.0
var things: Array = []
## (what runs out over the ground: {w: the wave, r, was, kind, ...})
var waves: Array = []
var places: Array = []       # the singers' stones
var deeper := 0.0
var sun := 0.0
var sunk := false
var over := false
var at_dusk := false
## (what is marked just now, for a check: [how it is reckoned, ...])
var marked := {}
## (a check wants the room without them)
var mute := false
var _eye: Node = null
## (his own floor; and how many waves have run over it)
var _floor = null
var _count := 0
## (his singers who fell: {who, at, over: which way he lies, since, bits: the halves of his pipe, buried})
var fallen: Array = []
var _quads := {}
var _asked := {}
var _ground: ImageTexture = null
var _box := Vector4.ZERO
var _open := PackedByteArray()
var _n := 0
## (how long all this takes a frame, microseconds: the most, all of it, how many frames: for a check)
static var took := [0, 0, 0]
var _veil: Node2D = null
var _pool: Array = []
var _show: Array = []
var _grains: Node2D
var _under_: Node2D
var _dots: Array = []
var _lights: Array = []
## (the furrow: [where, when, how broad], its points as the bell went; and the ones before it, falling in)
var _cut: Array = []
var _cuts: Array = []
var _plough = null
## (where he stood and which way the bell was, the picture before; how many pictures it ploughs)
var _ploughs: Array = [Vector2.ZERO, 0.0, 0]
## (so many points of the furrow are of the turning itself)
var _turned := 9999
var _bank = null
## (the streams of sand that creep to him: [which way, how far out it began, how fast, its bend])
var _streams: Array = []
var _creep := 0.0
var _creep_at := Vector2.ZERO
## (the loose stones: {at, k, up, v, turn})
var _loose: Array = []
var _glow_to := 1.0
var _ends_of := {}


static func of(who) -> Node2D:
	var Q = who.mgr.perils
	var n = Q.get_node_or_null("CantorSand")
	if n == null:
		n = load("res://scripts/act1/cantor_fight_fx.gd").new()
		n.name = "CantorSand"
		n.P = Q
		Q.add_child(n)
		Q.list.append({"kind": "a1", "a1": "cantorf:all", "x": who.world.x, "y": who.world.y, "fx": 0.0, "fy": 1.0, "t": 0.0, "hit": 0.0, "dur": 1e9, "dmg": 0.0, "done": 0, "a": 0.0, "b": 0.0, "c": 0.0, "d": 0.0, "hand": 1})
	return n


static func _load() -> void:
	if _tex == null:
		_tex = load(SHEET)
		_data = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act1/cantor_sand.json"))
		_shader = Shader.new()
		_shader.code = GROUND


## BEFORE HE IS MET: his gorge read, the singers' stones in it (cantor_anew.gd `hold`, his entrance's `work_at`).
func stands_ready(who) -> void:
	if m == null:
		m = who
		lay()


## As his fight begins, or his entrance: the ground he sings on, its middle, where its rock is.
func begin(who, by) -> void:
	if m != null and is_instance_valid(m) and not m.dead and rules != null:
		return
	if m != null and (not is_instance_valid(m) or m.dead or m != who):
		# (what was left of the one before is swept up)
		_sweep()
	m = who
	rules = by
	lay()
	if by != null:
		_under(rules.UNDER)


## His ground read, once.
func lay() -> void:
	_load()
	if _ground != null:
		return
	const PLACES := "res://scripts/places_anew.gd"
	at_dusk = ResourceLoader.exists(PLACES) and load(PLACES).ON.has(8)
	mid = m.world
	var area = P.map.area("boss") if P.map.has_method("area") else null
	if area is Dictionary and area.has("blob"):
		mid = Vector2(float(area["blob"]["x"]), float(area["blob"]["y"]))
	# (four dots a tile: where one may stand)
	var n := 24
	var im := Image.create(n * 4, n * 4, false, Image.FORMAT_L8)
	var o := (mid - Vector2(n, n) / 2.0).floor()
	for y in n * 4:
		for x in n * 4:
			im.set_pixel(x, y, Color.WHITE if P.map.fits(o.x + (x + 0.5) / 4.0, o.y + (y + 0.5) / 4.0, 0.02, true) else Color.BLACK)
	_ground = ImageTexture.create_from_image(im)
	_n = n * 4
	_open.resize(_n * _n)
	for i in _n * _n:
		_open[i] = 1 if im.get_pixel(i % _n, i / _n).r > 0.5 else 0
	_box = Vector4(o.x, o.y, n, n)
	places = _stones()
	var gorge = m.mgr.main.prison_anew if m.mgr.main != null else null
	if Floor.can(gorge):
		_floor = Floor.new()
		add_child(_floor)
		move_child(_floor, 0)
		_floor.lay(self, gorge)
	_eye = Eye.new()
	_eye.f = self
	add_child(_eye)
	_under_ = Under.new()
	_under_.f = self
	add_child(_under_)
	_grains = Grains.new()
	_grains.f = self
	add_child(_grains)
	# (a few of them, in heaps of three, at the foot of the stones and along the rim: strewn over his sand they were specks)
	for i in 18:
		var heap := i / 3
		var by: Vector2 = places[heap] if heap < places.size() else mid + Vector2.from_angle(TAU * _h(heap, 51.0)) * 5.6
		var at := by + Vector2.from_angle(TAU * _h(i, 54.0)) * ((1.15 if heap < places.size() else 0.0) + 0.55 * _h(i, 52.0))
		if bare_rock(at) and not places.any(func(q): return q.distance_to(at) < 1.0):
			_loose.append({"at": at, "k": i % 6, "up": 0.0, "v": 0.0, "s": 0.6 + 0.5 * _h(i, 53.0)})


## WHERE HIS SINGERS STAND: round his gorge, the deepest at its left end as one sees it, the last at its right; each stone so far from the wall that one can stand behind it.
func _stones() -> Array:
	var out: Array = []
	for i in 4:
		# (the way up the picture is (-1, -1) on the ground)
		var f := Vector2.from_angle(-PI * 0.75 + [-1.62, -0.56, 0.52, 1.56][i])
		var s := 2.0
		while s < 9.0 and P.map.fits(mid.x + f.x * s, mid.y + f.y * s, 0.4):
			s += 0.2
		out.append(mid + f * clampf(s - 1.55, 2.6, 6.2))
	return out


func _sweep() -> void:
	for w in waves:
		w["w"].free_()
	waves = []
	things = []
	over = false
	sunk = false
	sun = 0.0
	_cut = []
	_cuts = []
	_streams = []
	_plough = null
	_bank = null


## (out of its own map of the ground: asked hundreds of times a frame)
func bare_rock(p: Vector2) -> bool:
	var x := int((p.x - _box.x) * 4.0)
	var y := int((p.y - _box.y) * 4.0)
	return x >= 0 and y >= 0 and x < _n and y < _n and _open[y * _n + x] == 1


## HOW FAR THE SAND GOES from `c`, each way round (tiles, 128 of them): there a wave heaps up and sinks.
## (`c` in the rock itself, a wave that comes out of it: from where the sand begins)
func ends_from(c: Vector2) -> PackedFloat32Array:
	var key := Vector2i((c * 4.0).round())
	if _ends_of.has(key):
		return _ends_of[key]
	var out := PackedFloat32Array()
	for i in 128:
		var f := Vector2.from_angle((i + 0.5) / 128.0 * TAU - PI)
		var r := 0.6
		while r < 3.0 and not bare_rock(c) and not bare_rock(c + f * r):
			r += 0.25
		while r < 14.0 and bare_rock(c + f * r):
			r += 0.25
		# (on the side toward us the light ends half a tile before the floor does: over the rim there is nothing to stand on)
		out.append(maxf(0.8, r - 0.12 - 0.5 * maxf(0.0, (f.x + f.y) * 0.7071)))
	# (a smooth line, short of the notches in the rock: ended in each notch by itself a wave broke into scraps)
	for turn in 2:
		var was := out.duplicate()
		for i in 128:
			var least := INF
			var sum := 0.0
			for j in range(-4, 5):
				least = minf(least, was[(i + j + 128) % 128])
				sum += was[(i + j + 128) % 128]
			out[i] = minf(was[i], lerpf(least, sum / 9.0, 0.45)) if turn == 0 else sum / 9.0
	# (behind a rock that stands out into the sand a wave closes again little by little: cut off there it stood like a wall)
	for turn in 2:
		for i in 256:
			out[i % 128] = minf(out[i % 128], out[(i + 127) % 128] + 0.42)
		for i in range(255, -1, -1):
			out[i % 128] = minf(out[i % 128], out[(i + 1) % 128] + 0.42)
	if _ends_of.size() > 40:
		_ends_of.clear()
	_ends_of[key] = out
	return out


## Whether a wave from `o` comes as far as `p` at all: behind a rock that stands out it does not, and there it strikes nobody.
func comes_to(o: Vector2, p: Vector2) -> bool:
	var d := p - o
	return d.length() < ends_from(o)[int(fposmod(d.angle() / TAU + 0.5, 1.0) * 128.0) % 128] + 0.55


# --- what strikes where (as the rules strike, and as the check that plays him reads it) ---

func near(p: Vector2, c: Vector2, r: float) -> bool:
	return p.distance_to(c) <= r + 0.3


func in_band(p: Vector2, who, r0: float, r1: float) -> bool:
	var r: float = p.distance_to(who.world)
	return r > r0 - 0.1 and r < r1 + 0.25


func in_cone(p: Vector2, at: Vector2, f: Vector2, half: float, far: float) -> bool:
	var d := p - at
	return d.length() < far + 0.6 and absf(angle_difference(d.angle(), f.angle())) < half + 0.3 / maxf(0.5, d.length())


## Whether one of the singers' stones stands between `o` and `p`, and `p` close behind it.
func sheltered(o: Vector2, p: Vector2, more := 0.0) -> bool:
	var d := p - o
	var n := d.length()
	if n < 0.5:
		return false
	for at in places:
		var q: Vector2 = at - o
		var along := q.dot(d / n)
		if along > 0.3 and along < n + 0.2 and n - along < 2.7 and absf(q.cross(d / n)) < 0.86 + more:
			return true
	return false


func in_note(p: Vector2, o: Vector2) -> bool:
	return p.distance_to(o) > float(rules.LAST["safe"]) - 0.1 and not sheltered(o, p, -0.15)


## (whether `p` lies in what is marked, for a check)
func in_mark(p: Vector2, q: Array) -> bool:
	match str(q[0]):
		"round":
			return p.distance_to(q[1]) <= float(q[2]) + 0.15
		"band":
			var r := p.distance_to(q[1])
			return r >= float(q[2]) - 0.1 and r <= float(q[3])
		"cone":
			var d: Vector2 = p - q[1]
			return d.length() < float(q[4]) + 0.3 and absf(angle_difference(d.angle(), (q[2] as Vector2).angle())) < float(q[3]) + 0.25 / maxf(0.5, d.length()) and comes_to(q[1], p)
		"note":
			return p.distance_to(q[1]) >= float(rules.LAST["safe"]) and not sheltered(q[1], p) and comes_to(q[1], p)
	return false


## How far it is from `o` along `f` to the canyon's own wall (not the drop, that gives nothing back); INF none within `far`.
func wall_from(o: Vector2, f: Vector2, far: float) -> float:
	var r := 0.5
	while r < far:
		var p := o + f * r
		if not P.map.fits(p.x, p.y, 0.05, true):
			for q in 5:
				var w := o + f * (r + 0.3 * q)
				if P.map.tile(floori(w.x), floori(w.y)) == FloorMap.WALL:
					return r
			return INF
		r += 0.15
	return INF


# --- THE SIGNS ---

## THE BELL'S SHADE at `at`, `hot` of its warning over: it closes, darkens; the sand dances in it.
func shades(at: Vector2, r: float, hot: float) -> void:
	marked["bell"] = ["round", at, r]
	if mute:
		return
	var to: Vector2 = m.world - at
	_ask("shade", 1, at, maxf(r * 1.3, to.length() + 0.3), {"a": Vector4(r, maxf(0.0, to.length() - 0.7), 0, 0), "way": to.normalized(), "k": clampf(hot, 0.0, 1.0)})
	_dance(38, hot, func(i): return at + Vector2.from_angle(TAU * _h(i, 1.0)) * r * sqrt(_h(i, 2.0)))


## All that his whirling bell goes over, round him.
func band(who, r0: float, r1: float, hot: float) -> void:
	marked["whirl"] = ["band", who.world, r0, r1]
	if mute:
		return
	_ask("band", 0, who.world, r1 + 0.6, {"shape": 1, "a": Vector4(r0, r1, 0, 0), "k": minf(1.0, hot * 1.7), "hot": hot})
	var c: Vector2 = who.world
	_dance(170, hot, func(i): return c + Vector2.from_angle(TAU * _h(i, 1.0)) * sqrt(lerpf(r0 * r0, r1 * r1, _h(i, 2.0))))


## What is before his mouth, to the rock, whichever way of it that is nearer or further (as far as his fronts run): it is shaken, and a little of it already creeps to him.
func breath(at: Vector2, f: Vector2, hot: float) -> void:
	var half: float = rules.VOICE["half"]
	var far: float = float(rules.VOICE["far"]) + 0.6
	marked["listen"] = ["cone", at, f, half, far]
	if mute:
		return
	_ask("cone", 0, at, far + 0.8, {"shape": 2, "way": f, "a": Vector4(half, far, 0.7, 99.0), "k": minf(1.0, hot * 1.7), "hot": hot})
	_dance(300, hot, func(i):
		return at + f.rotated(half * (2.0 * _h(i, 1.0) - 1.0)) * (0.9 + (far - 0.9) * sqrt(_h(i, 2.0))))


## Round the foot of what is about to be struck, or to sing.
func dances(at: Vector2, r: float, hot: float) -> void:
	if mute:
		return
	_dance(int(26 * r), hot, func(i): return at + Vector2.from_angle(TAU * _h(i, 1.0)) * r * sqrt(_h(i, 2.0)))


## GRAINS THAT DANCE: `n` of them at the most, each up a hand and down by itself, never twice in one place; at the last they catch his light.
func _dance(n: int, hot: float, where: Callable) -> void:
	var k := clampf(0.35 + 0.8 * hot, 0.0, 1.0)
	for i in n:
		if _h(i, 5.0) > k:
			continue
		var run := clock * (2.4 + 1.5 * _h(i, 3.0)) + _h(i, 4.0)
		var ph := fposmod(run, 1.0)
		var at: Vector2 = where.call(i + 131.0 * fposmod(floorf(run), 11.0))
		if at == Vector2.INF or not bare_rock(at):
			continue
		var col: Color = SAND[6] if i % 3 else SAND[5]
		if hot > 0.62 and i % 2 == 0:
			col = PINK.lerp(GOLD, clampf((hot - 0.75) * 5.0, 0.0, 1.0))
		_dots.append([at, (7.0 + 13.0 * _h(i, 6.0)) * (0.55 + 0.5 * hot) * 4.0 * ph * (1.0 - ph), col, 3.0 if i % 4 == 0 or hot > 0.62 and i % 2 == 0 else 2.0])


static func _h(a: float, b := 0.0) -> float:
	return fposmod(sin(a * 127.1 + b * 311.7) * 43758.5453, 1.0)


# --- WHAT HE DOES ---

## THE BELL ON THE SAND: it bursts up in a crown round it, one low ring runs out two tiles, a hole under it.
func bell(who, at: Vector2, k: float) -> void:
	things.append({"kind": "crown", "at": at, "t": 0.0, "dur": 0.62, "k": 1.2 * k, "by": Iso.to_screen(who.world.x, who.world.y).y})
	things.append({"kind": "hole", "at": at, "t": 0.0, "dur": 1.5, "r": 1.0 * k})
	_run({"kind": "low", "at": at, "r": 0.55, "speed": 5.2, "dies": 2.6 * k, "how": {"high": 9.0 * k, "steep": 0.12, "back": 0.5, "lip": 0.06, "torn": 0.18, "lines": 60.0}})
	_clods(at, int(9 * k), 2.2)
	_lights.append([at, 120.0, 0.8, 0.0, 0.4])
	if _floor != null:
		_floor.dent(at, k)


## And when it has leapt it lands once more, on its own sand.
func thud(_who, at: Vector2) -> void:
	throw_(at + Vector2(0.25, -0.25), Vector2(1, -1), 0.5)
	throw_(at + Vector2(-0.25, 0.25), Vector2(-1, 1), 0.5)
	_run({"kind": "low", "at": at, "r": 0.6, "speed": 4.0, "dies": 1.5, "how": {"high": 5.0, "steep": 0.12, "back": 0.4, "lip": 0.0, "torn": 0.2, "lines": 50.0}})


## A sheet of it thrown the way `way`.
func throw_(at: Vector2, way: Vector2, k := 1.0, wait := 0.0) -> void:
	if not bare_rock(at):
		return
	var s := Iso.to_screen(way.x, way.y)
	var a := atan2(s.y * 2.0, absf(s.x))
	var d := 4 if a > 1.2 else 3 if a > 0.4 else 0 if a > -0.4 else 1 if a > -1.2 else 2
	things.append({"kind": "fan", "at": at, "t": -wait, "dur": 0.5, "pic": "fan%d%s" % [d, "ab"[randi() % 2]], "k": k, "flip": s.x < 0.0})


func _clods(at: Vector2, n: int, far: float) -> void:
	for i in n:
		things.append({"kind": "clod", "at": at, "t": 0.0, "dur": 0.55 + 0.2 * randf(), "v": Vector2.from_angle(randf() * TAU) * far * randf_range(0.5, 1.0) / 0.6, "up": randf_range(130.0, 250.0), "i": randi() % 6})


## THE WHIRLING BELL at `a` (the way it is from him), `turn` the way round it goes: it ploughs the sand up behind it, and leaves a furrow.
func plough(who, c: Vector2, r: float, a: float, turn: int, k: float, t: float) -> void:
	if _plough == null:
		_plough = Wave.new(P.stands, self, c, {"high": 74.0, "steep": 0.30, "back": 0.7, "lip": 0.75, "spray": 16.0, "torn": 0.24, "lobes": 26.0, "lines": 110.0, "tail": 1.9, "turn": float(turn), "near": 0.62, "speed": 8.0, "lit": 0.9}, ends_from(c))
		_cut = []
	_plough.tell({"lead": a, "k": k, "tail": 1.0 + 0.9 * k})
	_plough.step(r + 0.35, t, c)
	if _floor != null and _cut.is_empty():
		_floor.turned(c, r + 0.5)
	var at := c + Vector2.from_angle(a) * r
	if _cut.is_empty():
		_ploughs = [c, a, 0]
	if _cut.is_empty() or (at - _cut[-1][0]).length() > 0.15:
		# (as fast as the bell goes, a furrow from picture to picture had corners: all the way it went between the two)
		var far: float = angle_difference(_ploughs[1], a) if _cut.size() > 0 else 0.0
		var n := maxi(1, ceili(absf(far) / 0.11))
		var luck := randf() * 99.0
		for i in range(1, n + 1):
			var g: Vector2 = (_ploughs[0] as Vector2).lerp(c, float(i) / n) + Vector2.from_angle(float(_ploughs[1]) + far * i / n) * r
			# (it falls in soon behind the bell: never the whole round of it lies there at once, a ring drawn into the sand)
			_cut.append([g, clock - 0.52, 0.95, luck + 7.3 * i])
		_ploughs = [c, a, int(_ploughs[2]) + 1]
		_turned = 9999
		if int(_ploughs[2]) % 4 == 0:
			throw_(at, Vector2.from_angle(a) * 1.0 + Vector2.from_angle(a + turn * PI / 2.0) * 0.5, 0.62)
		if int(_ploughs[2]) % 7 == 0:
			_clods(at, 1, 2.6)
	_jolt(at, 0.9, 70.0)
	var _w = who


## The bell as it drags him: the furrow goes on under it.
func dragged(at: Vector2, way: Vector2, _u: float) -> void:
	_turned = mini(_turned, _cut.size())
	if _cut.is_empty() or (at - _cut[-1][0]).length() > 0.2:
		_cut.append([at, clock, 0.95, randf() * 99.0])
		throw_(at, way.rotated(0.9 if _cut.size() % 2 else -0.9), 0.6)


func plough_ends() -> void:
	if _plough != null:
		waves.append({"kind": "gone", "w": _plough, "r": _plough.r, "was": 0.0, "t": 0.0, "speed": 2.5, "dies": 99.0, "k0": float(_plough.u["k"]), "sinks": 0.28})
		_plough = null


## ONE FRONT OF HIS SHOUT, the `i`th: a piece of the ring, a third of it, as high as a man in its middle, its ends run low into the sand (there it does no harm); each a little wider than
## the one before. The last of them, `strong`, comes back off the rock.
func shout(who, from: Vector2, f: Vector2, dmg: float, n: int, i: int, strong: bool) -> void:
	var V: Dictionary = rules.VOICE
	_run({"kind": "front", "at": from, "r": 0.75, "speed": float(V["speed"]), "dies": float(V["far"]), "f": f, "dmg": dmg, "n": n, "i": i, "strong": strong, "wall": wall_from(from + f * 0.5, f, float(V["far"])) + 0.5,
		"how": {"high": 54.0, "steep": 0.27, "back": 1.15, "lip": 0.34, "spray": 10.0, "torn": 0.14, "lobes": 18.0, "lines": 120.0, "way": f, "half_": float(V["wide"][i]), "runs": 1.0, "near": 0.85, "speed": float(V["speed"])}})
	throw_(from + f * 1.0, f, 0.7)
	var _w = who


## A RIDGE that runs out over the whole of his ground, from `at`.
func ring(who, at: Vector2, dmg: float, n: int, name_: String) -> void:
	var R: Dictionary = rules.RING
	# (`dmg` 0: his entrance's, that harms nobody)
	_run({"kind": "ring", "at": at, "r": float(R["from"]), "speed": float(R["speed"]), "dies": float(R["dies"]), "struck": 1 if dmg <= 0.0 else 0, "dmg": dmg, "n": n, "name": name_, "planes": PLANES[0 if dmg <= 0.0 else 1 if name_ == "choir" else 2],
		"how": {"high": 17.0, "steep": 0.15, "back": 0.85, "lip": 0.14, "spray": 5.0, "torn": 0.2, "lobes": 18.0, "lines": 120.0, "speed": float(R["speed"]), "lee": _lee_of(at)}})
	var _w = who


## THE `i`th SINGER ANSWERS: his pipe fills, the sand dances at the foot of his stone, and after `secs` his ring runs.
func sings(i: int, secs: float) -> void:
	if i < rules.singers.size() and is_instance_valid(rules.singers[i]) and rules.singers[i].h2 is Object and rules.singers[i].h2.has_method("called"):
		rules.singers[i].h2.called(secs)


func answers(who, i: int, at: Vector2, secs: float, dmg: float, n: int) -> void:
	things.append({"kind": "answer", "at": at, "t": 0.0, "dur": secs, "i": i, "dmg": dmg, "n": n, "who": who})


## THE SAND CREEPS TO HIM from all sides, `k` of it, and heaps up round him as a bank; within it one is safe.
func creeps(at: Vector2, k: float, hot: float) -> void:
	marked["note"] = ["note", at]
	_creep = k
	_creep_at = at
	if _bank == null:
		_bank = Wave.new(P.stands, self, at, _wall_of(), ends_from(at))
		_streams = []
	var up := smoothstep(0.12, 1.0, hot)
	_bank.tell({"high": 10.0 + 46.0 * up, "k": minf(1.0, hot * 5.0), "steep": 0.5, "back": 0.42, "lip": 0.02, "spray": 5.0 * up})
	_bank.step(float(rules.LAST["bank"]) + 0.03 * sin(clock * 43.0) * up, clock)


## (what stands in its way: a wave from `at` breaks at each of the singers' stones, and there is none of it close behind them: there one is safe)
func _lee_of(at: Vector2) -> PackedVector4Array:
	var lee := PackedVector4Array()
	for q in places:
		var d: Vector2 = q - at
		lee.append(Vector4(d.angle(), d.length(), 0.80, 1.0 if d.length() > 2.4 else 0.0))
	return lee


func _wall_of() -> Dictionary:
	return {"high": 10.0, "steep": 0.5, "back": 0.42, "lip": 0.02, "spray": 0.0, "torn": 0.30, "lobes": 13.0, "lines": 96.0, "sheets": 1.0, "near": 0.6, "speed": float(rules.LAST["speed"]), "lee": _lee_of(m.world)}


## AND IT BREAKS OUT: one great wall of it, over all his ground.
func breaks_out(who, at: Vector2, dmg: float, n: int) -> void:
	if _bank == null:
		creeps(at, 1.0, 1.0)
	var w = _bank
	_bank = null
	_creep = 0.0
	_count += 1
	waves.append({"kind": "wall", "id": _count, "w": w, "at": at, "r": float(rules.LAST["bank"]), "was": 0.0, "t": 0.0, "speed": float(rules.LAST["speed"]), "dies": float(rules.LAST["r"]), "dmg": dmg, "n": n})
	for i in 7:
		throw_(at + Vector2.from_angle(TAU * i / 7.0) * 1.6, Vector2.from_angle(TAU * i / 7.0), 0.9)
	_lights.append([at, 420.0, 1.0, 0.0, 0.7])
	var _w = who


## (all of them at once, in his entrance: the sand jumps round him, and one low ring)
func swells(at: Vector2) -> void:
	for i in 9:
		throw_(at + Vector2.from_angle(TAU * i / 9.0) * 1.3, Vector2.from_angle(TAU * i / 9.0), 0.8)
	_run({"kind": "low", "at": at, "r": 1.0, "speed": 6.0, "dies": 4.2, "how": {"high": 13.0, "steep": 0.14, "back": 0.7, "lip": 0.1, "torn": 0.18, "lines": 90.0}})
	_lights.append([at, 300.0, 0.9, 0.0, 0.7])


func coughs(at: Vector2, way := Vector2(1, 0)) -> void:
	throw_(at, way, 0.45)


## His pipes crack: splinters of bone and dust out of the tops of them.
func cracks(who) -> void:
	for i in 7:
		things.append({"kind": "shard", "at": who.world - who.face * 0.35, "t": 0.0, "dur": 0.7 + 0.25 * randf(), "v": Vector2.from_angle(randf() * TAU) * randf_range(0.6, 2.2), "up": randf_range(60.0, 190.0), "from": 118.0, "i": randi() % 6, "flip": randf() > 0.5})
	for i in 16:
		things.append({"kind": "dust", "at": who.world - who.face * 0.4 + Vector2.from_angle(randf() * TAU) * 0.25, "t": 0.0, "dur": 0.5 + 0.35 * randf(), "v": Vector2.from_angle(randf() * TAU) * randf_range(0.2, 1.3), "up": randf_range(50.0, 170.0), "from": 128.0})


func sun_goes() -> void:
	sunk = true


func ends() -> void:
	over = true
	sunk = false
	plough_ends()
	if _bank != null:
		waves.append({"kind": "gone", "w": _bank, "r": _bank.r, "was": 0.0, "t": 0.0, "speed": 0.0, "dies": 99.0, "k0": 1.0, "sinks": 0.4})
		_bank = null
	_creep = 0.0


## WHAT IS LEFT OF HIM, `at`: the splinters of his pipes and scraps of his robe come down all round and stay; the bell lies at `bell`, tolls once more after `tolls` seconds, and
## the sand by it jumps.
## (while his pipes burst, one after another, the sand jumps up at his feet; as he breaks it is thrown out all round him)
## `inks`: his list of colours then (cantor_fight.gd `inks`): what was ash in him is ash there.
const ASH := Color(0.78, 0.83, 0.96)
func remains(at: Vector2, face: Vector2, bell_at: Vector2, breaks: float, tolls: float, inks := 0) -> void:
	_bursts(at, face, inks)
	for i in 10:
		var way := Vector2.from_angle(TAU * (i * 0.382 + 0.1))
		throw_(at + way * 0.55, way, 0.5 + 0.3 * i / 9.0, 0.3 + (breaks - 0.42) * i / 9.0)
	for i in 9:
		var way := Vector2.from_angle(TAU * (i + 0.5 * _h(i, 61.0)) / 9.0)
		throw_(at + way * 0.45, way, 0.95 + 0.3 * _h(i, 62.0), breaks + 0.05 * _h(i, 63.0))
	# (six great lengths of his pipes, each fallen away from him the way it lies in its picture; many small ones, all of a size, were letters strewn about; and three heavy pieces of his robe)
	for i in LENGTHS.size():
		var way := (Vector2(1, -1) * cos(LENGTHS[i][0]) + Vector2(1, 1) * sin(LENGTHS[i][0])).normalized()
		var far: float = 0.4 + LENGTHS[i][1] / 90.0 + LENGTHS[i][2]
		var by: Vector2 = at + way.orthogonal() * float(LENGTHS[i][3])
		var to: Vector2 = by + way * far
		while to.distance_to(bell_at) < 0.8 and far < 3.4:
			far += 0.2
			to = by + way * far
		while not bare_rock(to + way * LENGTHS[i][1] / 100.0) and far > 0.5:
			far -= 0.2
			to = by + way * far
		things.append({"kind": "left", "at": at, "to": to, "t": -breaks, "dur": 1e9, "pic": "length", "i": i, "up": 50.0 + 60.0 * _h(i, 23.0), "secs": 0.55 + 0.35 * _h(i, 24.0), "flip": false, "tint": ASH if _burnt(i % 5 + 4, inks) else Color.WHITE})
	# (each where it has most room: away from the bell and from the one before it)
	var laid: Array = [bell_at]
	for i in 3:
		var best := -1.0
		var to := at
		for k in 24:
			var w := at + Vector2.from_angle(TAU * (k % 12) / 12.0) * (0.85 if k < 12 else 1.35)
			var free := INF
			for q in laid:
				free = minf(free, Iso.to_screen(w.x - q.x, w.y - q.y).length() / 45.0 * (1.0 if q == bell_at else 1.25))
			free = minf(free, 2.4) + 0.02 * _h(k + 7 * i, 21.0)
			if bare_rock(w) and free > best:
				best = free
				to = w
		laid.append(to)
		things.append({"kind": "left", "at": at, "to": to, "t": -breaks, "dur": 1e9, "pic": "cloth", "i": i, "flies": true, "up": [58.0, 74.0, 46.0][i], "secs": [0.78, 0.92, 0.66][i], "flip": false})
	things.append({"kind": "last", "at": bell_at, "t": -tolls, "dur": 0.1})


## (whether his pipe `i`, 0 to 8, is ash: burnt out by his last note, or its voice gone)
static func _burnt(i: int, inks: int) -> bool:
	return inks & 16 != 0 or i != 4 and (inks >> (absi(i - 4) - 1)) & 1 != 0


## HIS PIPES BURST one after another, from the outside in (src/art/cantor.ts CANTOR_DIE): splinters of bone out of each, of ash where he was burnt out.
func _bursts(at: Vector2, face: Vector2, inks: int) -> void:
	var side := Vector2(-face.y, face.x)
	for n in 9:
		var i: int = [0, 8, 1, 7, 2, 6, 3, 5, 4][n]
		for q in 3:
			var v: Vector2 = (side * (i - 4) * 0.35 + Vector2.from_angle(TAU * _h(q * 9 + i, 81.0))) * (0.7 + 1.3 * _h(q * 9 + i, 82.0))
			things.append({"kind": "shard", "at": at - face * 0.5 + side * (i - 4) * 0.1, "t": -(0.36 + 0.085 * n) - 0.03 * q, "dur": 1.2, "v": v, "up": 90.0 + 130.0 * _h(q * 9 + i, 83.0), "from": (146.0 - 13.0 * absi(i - 4)) * (0.95 - 0.3 * q), "i": (q * 9 + i) % 6, "flip": (q + i) % 2 == 0, "tint": ASH if _burnt(i, inks) else Color.WHITE})


## A SINGER COMES DOWN on the sand at `at`, his head the way `head`, in his own way (`voice`: which of the four he is), and his pipe breaks in two beside him.
func falls(who, at: Vector2, head: Vector2, voice: int) -> void:
	# (his pipe in two beside him, on the side we see; of him who lies over his own the half that is under him is in his picture)
	var side := head.rotated(PI / 2.0)
	if side.x + side.y < 0.0:
		side = -side
	var bits: Array = []
	for i in 2:
		if voice == 2 and i == 0:
			continue
		var p: Array = [[0.42, 0.56], [-0.88, 0.42]][i]
		bits.append({"kind": "left", "at": who.world, "to": at + head * float(p[0]) + side * float(p[1]), "t": -0.32, "dur": 1e9, "pic": "half", "i": i, "up": [30.0, 46.0][i], "secs": [0.36, 0.48][i], "flip": (voice + i) % 2 == 1})
	things.append_array(bits)
	things.append({"kind": "thump", "at": at, "t": -0.56, "dur": 0.1})
	fallen.append({"who": who, "at": at, "head": head, "side": side, "voice": voice, "since": clock, "bits": bits, "buried": false})


## THE NEXT WAVE THAT GOES OVER HIM buries him: a long low heap of it lies there then, out of it the end of his pipe.
func _buries(o: Vector2, was: float, r: float, way := 0.0, half := 4.0) -> void:
	for q in fallen:
		var d: Vector2 = q["at"] - o
		var l := d.length()
		if q["buried"] or clock - float(q["since"]) < 0.7 or l <= was or l > r or half < 3.2 and absf(angle_difference(d.angle(), way)) > half or not comes_to(o, q["at"]):
			continue
		q["buried"] = true
		for b in q["bits"]:
			b["dur"] = 0.0
		if is_instance_valid(q["who"]) and q["who"].h2 is Object and "buried" in q["who"].h2:
			q["who"].h2.buried = true


## HIS FOUR SINGERS on their stones, the deepest at the left end as one sees it.
func choir_rises(who, hero, life: float) -> Array:
	var Am = load("res://scripts/amalgam.gd")
	var Rules = load("res://scripts/act1/cantor_fight.gd")
	var out: Array = []
	var def: Dictionary = load("res://scripts/boss_shapes.gd").CHANTER_DEF.duplicate()
	def["name"] = "Singer"
	for i in 4:
		var at: Vector2 = places[i]
		var to: Vector2 = who.world - at
		var o = Am.new_monster(who.mgr, who.get_script(), def, at, to.normalized(), who.pack_id, maxf(1.0, roundf(life * Rules.HARDY)), 0)
		o.h2 = Rules.Singer.new()
		o.h2.voice = i
		o.art = who.mgr.figure_of("cantor_singer%d" % i)
		o.set_meta("choir", who)
		o.set_meta("with_him", true)
		Am.put(who.mgr, o)
		o.wake_up()
		out.append(o)
	var _h2 = hero
	return out


# --- run (the game's own clock) ---

func run(dt: float) -> bool:
	var t0 := Time.get_ticks_usec()
	var stays := _step(dt)
	var us := Time.get_ticks_usec() - t0
	took[0] = maxi(took[0], us)
	took[1] += us
	took[2] += 1
	return stays


## (a wave set going: {kind, at, r, speed, dies, how, ...})
func _run(q: Dictionary) -> Dictionary:
	q["w"] = Wave.new(P.stands, self, q["at"], q["how"], ends_from(q["at"]))
	q["t"] = 0.0
	q["was"] = q["r"]
	_count += 1
	q["id"] = _count
	waves.append(q)
	return q


func _step(dt: float) -> bool:
	clock += dt
	_show.clear()
	# (grains asked for and never drawn, the game's pictures standing still: no heap of them)
	if _dots.size() > 4000:
		_dots = []
	if m == null or _ground == null:
		return true
	if not is_instance_valid(m) or m.dead:
		over = true
		sunk = false
	deeper = move_toward(deeper, 0.0 if over or rules == null else 1.0, dt / 1.6)
	if deeper > 0.0 and not at_dusk:
		_ask("wall", 8, mid, 15.0, {"a": Vector4(14.0, 0, 0, 0), "k": deeper * (1.0 - 0.65 * sun)})
	sun = move_toward(sun, 1.0 if sunk else 0.0, dt / (1.1 if sunk else 0.9))
	for w in waves.duplicate():
		_wave(w, dt)
	waves = waves.filter(func(w):
		if w.get("done", false):
			w["w"].free_()
			return false
		return true)
	# (a bank he was never let to break: he was struck out of it)
	if _bank != null and (rules == null or rules.act == null or int(rules.act["i"]) != int(rules.NOTE)):
		waves.append({"kind": "gone", "w": _bank, "r": _bank.r, "was": 0.0, "t": 0.0, "speed": 0.0, "dies": 99.0, "k0": 1.0, "sinks": 0.4})
		_bank = null
		_creep = 0.0
	_flow(dt)
	for q in things.duplicate():
		q["t"] += dt
		if q["t"] < q["dur"]:
			_one(q, dt)
		elif q["kind"] == "answer":
			_answered(q)
		elif q["kind"] == "last":
			# (it tolls once more where it lies: the sand by it jumps, and all that is loose; no ring, that lay round what is left of him like a rope)
			throw_(q["at"] + Vector2(0.35, -0.35), Vector2(1, -1), 0.45)
			throw_(q["at"] + Vector2(-0.35, 0.35), Vector2(-1, 1), 0.45)
			_jolt(q["at"], 4.5, 95.0)
	things = things.filter(func(q): return q["t"] < q["dur"])
	for i in places.size():
		_show.append(["perch", i, places[i], 0.0, false, 1.0, 1.0, -3.0])
	if _floor != null and _floor.ready_:
		for q in _floor.pipes:
			_show.append(["old", q[1], q[0], 0.0, false, 1.0, 1.0, 0.0])
	for q in fallen:
		if q["buried"]:
			_show.append(["grave", 1 if _floor != null and _floor.in_shade(q["at"]) else 0, q["at"], 0.0, int(q["voice"]) % 2 == 1, 1.0, 1.0, 0.0])
	for q in _loose:
		if q["up"] > 0.0 or q["v"] > 0.0:
			q["v"] -= 520.0 * dt
			q["up"] = maxf(0.0, q["up"] + q["v"] * dt)
			if q["up"] <= 0.0:
				q["v"] = 0.0
	_cuts = _cuts.filter(func(q): return not (q as Array).is_empty() and clock - float(q[-1][1]) < 1.4)
	if _plough == null and not _cut.is_empty() and clock - float(_cut[-1][1]) > 0.15:
		_cuts.append(_cut)
		if _floor != null:
			# (of all its turns only the last)
			var n := mini(_turned, _cut.size())
			_floor.furrow(_cut.slice(maxi(0, n - 52), n))
		_cut = []
	_lights = _lights.filter(func(l): l[3] += dt; return l[3] < l[4])
	if _floor != null:
		_floor.step()
	_stand()
	_lay()
	return not (over and sun <= 0.0 and things.is_empty() and waves.is_empty() and clock > 1.0)


func _strike(q: Dictionary, name: String, k: float, from: Vector2, bit: int, push := 0.8) -> void:
	if int(q.get("struck", 0)) & bit or over or not is_instance_valid(m) or m.dead:
		return
	if rules.strikes(m, P.hero, name, k, int(q["n"])):
		q["struck"] = int(q.get("struck", 0)) | bit
		A1.knock(P.hero, from, push)


## All that lies loose jumps as it goes under it.
func _jolt(at: Vector2, r: float, v: float, ring_ := -1.0) -> void:
	for q in _loose:
		var d: float = q["at"].distance_to(at)
		if q["up"] <= 0.0 and (d < r if ring_ < 0.0 else (d > ring_ and d <= r)):
			q["v"] = v * (0.7 + 0.6 * q["s"])
			q["up"] = 0.5


func _wave(q: Dictionary, dt: float) -> void:
	q["t"] += dt
	var w = q["w"]
	var h: Vector2 = P.hero.world
	var was: float = q["r"]
	if q["kind"] == "gone":
		w.tell({"k": float(q["k0"]) * maxf(0.0, 1.0 - float(q["t"]) / float(q["sinks"])), "rag": clampf(float(q["t"]) / float(q["sinks"]) * 0.8, 0.0, 0.8)})
		w.step(was + float(q["speed"]) * dt, q["t"])
		q["r"] = was + float(q["speed"]) * dt
		q["done"] = float(q["t"]) >= float(q["sinks"])
		return
	var r: float = was + float(q["speed"]) * dt
	q["r"] = r
	var at: Vector2 = q["at"]
	var dies: float = q["dies"]
	if _floor != null and q["kind"] != "back":
		var kind: String = q["kind"]
		if kind == "front":
			_floor.ran(q["id"], at, r, (q["f"] as Vector2).angle(), float(rules.VOICE["half"]) + 0.12)
		else:
			_floor.ran(q["id"], at, r, 0.0, 4.0, kind != "low", float(q.get("planes", 99.0)), kind == "wall")
	match str(q["kind"]):
		"low":
			# (out, slower and slower, and it lies down)
			var u := clampf((r - 0.5) / maxf(0.1, dies - 0.5), 0.0, 1.0)
			q["speed"] = maxf(0.6, float(q["speed"]) - 5.0 * dt)
			w.tell({"k": clampf(minf(1.0, float(q["t"]) * 16.0) * (1.0 - u * u), 0.0, 1.0)})
			w.step(r, q["t"])
			_jolt(at, r, 60.0, was)
			q["done"] = r >= dies or float(q["t"]) > 2.0
		"ring":
			w.tell({"k": clampf(minf(1.0, 0.35 + float(q["t"]) * 5.0), 0.0, 1.0)})
			w.step(r, q["t"])
			_buries(at, was, r)
			_jolt(at, r, 105.0, was)
			var d := h.distance_to(at)
			if d >= was - 0.18 and d <= r + 0.22 and not sheltered(at, h) and comes_to(at, h):
				_strike(q, str(q["name"]), q["dmg"], at, 1, 0.8)
			q["done"] = r >= dies
		"front":
			_front(q, h, was, r)
		"back":
			_back(q, dt, h)
		"wall":
			var t: float = q["t"]
			w.tell({"high": lerpf(56.0, 96.0, clampf(t / 0.10, 0.0, 1.0)), "steep": lerpf(0.5, 0.42, clampf(t / 0.1, 0.0, 1.0)), "back": lerpf(0.42, 2.3, clampf(t / 0.28, 0.0, 1.0)), "lip": lerpf(0.02, 0.85, clampf(t / 0.12, 0.0, 1.0)), "spray": 24.0, "k": clampf((dies - r) / 3.0, 0.0, 1.0)})
			w.step(r, q["t"])
			_buries(at, was, r)
			_jolt(at, r, 190.0, was)
			_lights.append([at, 90.0 + r * 40.0, 0.6 * clampf((dies - r) / 3.0, 0.0, 1.0), 0.0, 0.001])
			var d := h.distance_to(at)
			# (as it breaks out it strikes from its inner foot on, as its sign says)
			if d >= maxf(float(rules.LAST["safe"]), was - 0.3 if t > 0.08 else 0.0) and d <= r + 0.3 and not sheltered(at, h) and comes_to(at, h):
				_strike(q, "note", q["dmg"], at, 1, 1.6)
			q["done"] = r >= dies


## A FRONT OF HIS SHOUT: out to the wall; and from there, the last of them, back.
func _front(q: Dictionary, h: Vector2, was: float, r: float) -> void:
	var V: Dictionary = rules.VOICE
	var w = q["w"]
	var at: Vector2 = q["at"]
	var f: Vector2 = q["f"]
	var wall: float = q["wall"]
	w.tell({"k": clampf(minf(1.0, 0.45 + float(q["t"]) * 4.0) * clampf((float(q["dies"]) + 0.6 - r) / 1.4, 0.0, 1.0), 0.0, 1.0)})
	w.step(r, q["t"])
	_jolt(at, r, 120.0, was)
	_buries(at, was, r, f.angle(), float(V["half"]) + 0.1)
	var d := h - at
	var l := d.length()
	if absf(angle_difference(d.angle(), f.angle())) <= float(V["half"]) + 0.25 / maxf(0.5, l) and (l >= was - 0.3 or was < 1.0) and l <= r + 0.3 and comes_to(at, h):
		_strike(q, "listen", q["dmg"], at, 1, 1.0)
	if wall < INF and was < wall and r >= wall:
		_at_the_rock(at + f * (wall - 0.3), f, int(q["i"]))
		if bool(q["strong"]):
			rules._comes_back = true
			var back: float = V["back_speed"]
			var o := at + f * (wall + 0.6)
			# (it stands heaped against the rock a moment, and comes)
			_run({"kind": "back", "at": o, "r": 0.4, "speed": 0.0, "dies": wall + 2.4, "f": -f, "dmg": q["dmg"], "n": int(q["n"]) + 1, "waits": 0.16, "goes": back, "far": wall + 0.6,
				"how": {"high": 100.0, "steep": 0.38, "back": 1.5, "lip": 0.75, "spray": 12.0, "torn": 0.16, "lobes": 14.0, "lines": 130.0, "way": -f, "half_": 1.05, "broad": 3.6, "runs": 1.0, "near": 0.85}})
			things.append({"kind": "crown", "at": at + f * (wall - 0.5), "t": 0.0, "dur": 0.62, "k": 1.25, "by": INF})
	q["done"] = r >= float(q["dies"]) + 0.6


## AND FROM THE ROCK BACK, one great one, narrower: over the hero, and into his own face.
func _back(q: Dictionary, dt: float, h: Vector2) -> void:
	var w = q["w"]
	var f: Vector2 = q["f"]
	var at: Vector2 = q["at"]
	q["waits"] = float(q["waits"]) - dt
	if float(q["waits"]) > 0.0:
		q["r"] = 0.9 + 0.5 * (1.0 - float(q["waits"]) / 0.16)
		w.tell({"k": 1.0 - float(q["waits"]) / 0.3})
	else:
		if not q.has("rises"):
			q["rises"] = true
			var till: float = (float(q["far"]) - 0.6) / float(q["goes"])
			rules.heard(m, "shout_back", 1.0, clampf(float(rules.RISES) - till, 0.0, 0.7) if rules.own("shout_back") else 0.0)
		q["r"] = float(q["r"]) + float(q["goes"]) * dt
		w.tell({"k": clampf((float(q["dies"]) - float(q["r"])) / 1.0, 0.0, 1.0)})
	w.step(q["r"], q["t"])
	if _floor != null:
		_floor.ran(q["id"], at, q["r"], f.angle(), 0.8)
	_jolt(at, q["r"], 130.0, float(q["r"]) - 0.4)
	var d := h - at
	if absf(angle_difference(d.angle(), f.angle())) <= 0.8 and absf(d.cross(f)) <= 2.55 and absf(d.length() - float(q["r"])) < 0.35:
		_strike(q, "listen", float(q["dmg"]) * float(rules.VOICE["back_dmg"]), at, 2, 0.9)
	if is_instance_valid(m) and not m.dead and not q.get("spent", false) and m.world.distance_to(at) <= float(q["r"]) + 0.35:
		q["spent"] = true
		for i in 5:
			throw_(m.world + f * 0.3 + f.orthogonal() * (i - 2) * 0.3, f.rotated((i - 2) * 0.5), 1.0)
		_clods(m.world, 6, 2.0)
		rules.thrown_down(m, P.hero, at)
	if float(q["r"]) >= float(q["dies"]):
		q["done"] = true
		rules._comes_back = false


## The rock gives a little: chips of it, and dust down its face.
func _at_the_rock(at: Vector2, f: Vector2, i: int) -> void:
	P.hero.kick(4.0)
	if i == 0:
		rules.heard(m, "wall")
	for q in 3:
		throw_(at + f.orthogonal() * (q - 1) * 0.9, -f, 0.8 + 0.2 * (q % 2), 0.03 * q)
	_clods(at, 6, 2.4)
	_lights.append([at, 130.0, 0.6, 0.0, 0.5])


func _answered(q: Dictionary) -> void:
	var i: int = q["i"]
	if over or not is_instance_valid(m) or m.dead or i >= rules.singers.size() or not is_instance_valid(rules.singers[i]) or rules.singers[i].dead:
		return
	rules.heard(m, "voice", rules.NOTES[i])
	if waves.filter(func(w): return w["kind"] == "ring" and float(w["r"]) < 6.0).size() < 2:
		rules.heard(m, "ridge", 1.0, 0.0, -6.0)
	P.hero.kick(3.0)
	ring(m, q["at"], q["dmg"], q["n"], "choir")


func _one(q: Dictionary, _dt: float) -> void:
	var t: float = q["t"]
	var at: Vector2 = q["at"]
	match str(q["kind"]):
		"crown":
			var i := mini(17, int(18.0 * pow(t / float(q["dur"]), 0.72)))
			var y: float = Iso.to_screen(at.x, at.y).y
			# (what is behind the bell behind him too, whose picture the bell is in; what is before it before him)
			_show.append(["crownB", i, at, 0.0, false, q["k"], 1.0, (minf(0.0, float(q["by"]) - y) if q["by"] < INF else 0.0) - 2.0])
			_show.append(["crownF", i, at, 0.0, false, q["k"], 1.0, (maxf(0.0, float(q["by"]) - y) if q["by"] < INF else 0.0) + 2.0])
		"hole":
			_ask("hole%d" % (int(at.x * 7.0) % 3), 2, at, float(q["r"]) + 0.2, {"a": Vector4(float(q["r"]) * (0.7 + 0.3 * minf(1.0, t * 8.0)), 0, 0, 0), "k": clampf((float(q["dur"]) - t) * 1.6, 0.0, 1.0)})
		"fan":
			if t >= 0.0:
				_show.append([q["pic"], mini(14, int(t * 30.0)), at, 0.0, q["flip"], q["k"], 1.0, 0.0])
		"clod":
			var up: float = float(q["up"]) * t - 420.0 * t * t
			if up > -2.0:
				_show.append(["bit", q["i"], at + q["v"] * t, maxf(0.0, up), false, 1.0, 1.0, 0.0])
		"shard":
			var up: float = float(q["from"]) + float(q["up"]) * t - 420.0 * t * t
			if t >= 0.0 and up > -2.0:
				_show.append(["splinter", q["i"], at + q["v"] * t, maxf(0.0, up), (int(t * 14.0) % 2 == 0) != q["flip"], 0.7, 1.0, 0.0, q.get("tint", Color.WHITE)])
		"dust":
			var up: float = float(q["from"]) + float(q["up"]) * t - 300.0 * t * t
			_dots.append([at + q["v"] * t, maxf(0.0, up), SAND[5], 3.0 if t < 0.25 else 2.0])
		"left":
			if t >= 0.0:
				var u: float = minf(1.0, t / float(q["secs"]))
				if q.has("flies") and u < 0.93:
					# (heavy cloth: it swings over once on its way, and is down)
					_show.append(["flies", int(q["i"]) * 2 + (1 if u > 0.5 else 0), at.lerp(q["to"], u), 4.0 * u * (1.0 - u) * float(q["up"]) + 60.0 * (1.0 - u) * (1.0 - u), false, 1.0, 1.0, 0.0])
					return
				_show.append([q["pic"], q["i"], at.lerp(q["to"], u), 4.0 * u * (1.0 - u) * float(q["up"]) + 60.0 * (1.0 - u) * (1.0 - u), (int(t * 12.0) % 2 == 0) != q["flip"] if u < 1.0 else q["flip"], 1.0, 1.0, 0.0, q.get("tint", Color.WHITE)])
		"thump":
			if t >= 0.0 and not q.has("done"):
				q["done"] = true
				throw_(at + Vector2(0.3, -0.3), Vector2(1, -1), 0.5)
				throw_(at + Vector2(-0.3, 0.3), Vector2(-1, 1), 0.5)
		"answer":
			var k := t / float(q["dur"])
			marked["choir%d" % int(q["i"])] = ["round", at, 1.6]
			dances(at + Vector2(0.4, 0.4), 1.9, k)


# --- drawn ---

## THE STREAMS THAT CREEP TO HIM: long and low, each by itself, bending; they thin out behind and pour into the bank.
func _flow(dt: float) -> void:
	var want := int(92.0 * _creep)
	while _streams.size() < want:
		_streams.append([randf() * TAU, 2.2 + 6.5 * sqrt(randf()), 2.4 + 2.6 * randf(), randf() * TAU, 0.0])
	for s in _streams:
		s[1] -= float(s[2]) * (0.6 + 0.9 * _creep) * dt
		s[4] = minf(1.0, float(s[4]) + dt * 4.0)
		if float(s[1]) < 1.9:
			if _streams.size() <= want:
				s[0] = randf() * TAU
				s[1] = 5.0 + 4.5 * sqrt(randf())
				s[3] = randf() * TAU
				s[4] = 0.0
			else:
				s[1] = -1.0
	_streams = _streams.filter(func(s): return float(s[1]) > 0.0) if _creep > 0.0 else []


func _ask(key: String, mode: int, at: Vector2, r: float, u: Dictionary) -> void:
	var n = _quads.get(key)
	if n == null:
		n = Quad.new()
		var M := ShaderMaterial.new()
		M.shader = _shader
		M.set_shader_parameter("mode", mode)
		M.set_shader_parameter("ground", _ground)
		M.set_shader_parameter("box", _box)
		M.set_shader_parameter("sand", PackedColorArray(SAND))
		n.material = M
		_quads[key] = n
		add_child(n)
		move_child(n, 0 if _floor == null else 1)
	n.size = Rect2(Iso.to_screen(at.x, at.y) - Vector2(r * 45.3, r * 22.7), Vector2(r * 90.6, r * 45.4))
	if mode == 0 and _floor != null and _floor.shade_map != null:
		n.material.set_shader_parameter("dark", _floor.shade_map)
		n.material.set_shader_parameter("dark_at", mid)
		n.material.set_shader_parameter("has_dark", true)
	n.material.set_shader_parameter("c", u.get("c", at))
	n.material.set_shader_parameter("t", fposmod(clock, 60.0))
	for q in u:
		if q != "c":
			n.material.set_shader_parameter(q, u[q])
	_asked[key] = true


class Quad extends Node2D:
	var size := Rect2():
		set(v):
			if v != size:
				size = v
				queue_redraw()

	func _draw() -> void:
		draw_rect(size, Color.WHITE)


## Under all that stands: the furrow, the streams, the loose stones.
class Under extends Node2D:
	var f

	func _draw() -> void:
		var S: Array = f.SAND
		for c in f._cuts + [f._cut]:
			_furrow(c, S)
		# (the singers' stones throw one: the light falls in from the upper left; in the shade of the wall hardly any)
		for i in f.places.size():
			var c := Iso.to_screen(f.places[i].x, f.places[i].y)
			var all := PackedVector2Array()
			for q in 18:
				var w := Vector2(cos(TAU * q / 18.0) * 40.0, sin(TAU * q / 18.0) * 19.0)
				all.append(c + w)
				all.append(c + w * 0.92 + Vector2(37, 13))
			var dark: bool = f._floor != null and f._floor.in_shade(f.places[i] + Vector2(0.75, -0.35))
			draw_colored_polygon(Geometry2D.convex_hull(all).slice(1), Color(0.16, 0.06, 0.20, 0.20 if dark else 0.36))
		# (the shade under each who fell, a little toward the right as every shade here)
		for q in f.fallen:
			var k := clampf((f.clock - float(q["since"])) / 0.5, 0.0, 1.0)
			if not q["buried"] and is_instance_valid(q["who"]) and k > 0.0:
				var c := Iso.to_screen(q["at"].x, q["at"].y) + Vector2(5, 3)
				var a: float = 0.46 * k * q["who"].modulate.a
				# (along him as he lies)
				var heap: bool = int(q["voice"]) == 3
				for w in [[0.62 if heap else 0.96, 0.46 if heap else 0.38], [0.5 if heap else 0.78, 0.36 if heap else 0.28]]:
					var ring_ := PackedVector2Array()
					for i in 20:
						var on: Vector2 = q["head"] * cos(TAU * i / 20.0) * float(w[0]) * (0.94 + 0.12 * f._h(i, 91.0 + int(q["voice"]))) + q["side"] * sin(TAU * i / 20.0) * float(w[1])
						ring_.append(c + Iso.to_screen(on.x, on.y) * (0.6 + 0.4 * k))
					draw_colored_polygon(ring_, Color(0.16, 0.06, 0.20, a * 0.6))
		for s in f._streams:
			_stream(s, S)
		for q in f._loose:
			var L: Array = f._data["pics"]["bit"]
			var r: Array = L[int(q["k"]) % L.size()]
			var at := Iso.to_screen(q["at"].x, q["at"].y).round()
			draw_rect(Rect2(at.x - 3, at.y - 1, 9, 3), Color(0.16, 0.06, 0.20, 0.45))
			draw_texture_rect_region(f._tex, Rect2(at.x - float(r[4]), at.y - float(r[5]) - roundf(q["up"]) - 2, r[2], r[3]), Rect2(r[0], r[1], r[2], r[3]))

	## (dark and as if wet in it, a broken lit rim on the side away from the light, torn all along, crumbs of it to both sides; it falls in from its older end)
	func _furrow(c: Array, S: Array) -> void:
		var H := func(i: int, j: float) -> float: return f._h(float(c[i][3]), j) - 0.5
		for i in range(1, c.size()):
			var a: Array = c[i - 1]
			var b: Array = c[i]
			var k := clampf((1.0 - (f.clock - float(b[1]))) / 0.5, 0.0, 1.0)
			if k <= 0.0 or not f.bare_rock(b[0]) or not f.bare_rock(a[0]):
				continue
			var p := Iso.to_screen(a[0].x, a[0].y)
			var q := Iso.to_screen(b[0].x, b[0].y)
			var n0 := _across(c, i - 1)
			var n1 := _across(c, i)
			var lit := 1.0 if n1.x + n1.y * 2.0 < 0.0 else -1.0
			var w0: float = float(a[2]) * k * lit
			var w1: float = float(b[2]) * k * lit
			# (from, to, how much each edge of it wanders, its tone)
			for e in [[0.26, -0.24, 0.16, 2], [0.13, -0.19, 0.14, 1], [-0.21, -0.33, 0.20, 5]]:
				var j: float = float(e[3])
				var wide0: float = H.call(i - 1, 9.0) + 0.35 if e[3] == 5 else 1.0
				var wide1: float = H.call(i, 9.0) + 0.35 if e[3] == 5 else 1.0
				if wide0 <= 0.0 and wide1 <= 0.0:
					continue
				var in0: float = float(e[0]) + float(e[2]) * H.call(i - 1, j)
				var in1: float = float(e[0]) + float(e[2]) * H.call(i, j)
				var out0: float = lerpf(in0, float(e[1]) + float(e[2]) * H.call(i - 1, j + 0.5), clampf(wide0 * 1.4, 0.0, 1.0))
				var out1: float = lerpf(in1, float(e[1]) + float(e[2]) * H.call(i, j + 0.5), clampf(wide1 * 1.4, 0.0, 1.0))
				_quad([p + n0 * in0 * w0, q + n1 * in1 * w1, q + n1 * out1 * w1, p + n0 * out0 * w0], S[int(e[3])])
			if k > 0.4:
				var g: Vector2 = q + n1 * H.call(i, 21.0) * 1.7 * float(b[2])
				draw_rect(Rect2(g.round(), Vector2(3, 2) if H.call(i, 22.0) > 0.2 else Vector2(2, 1)), S[5 if H.call(i, 23.0) > 0.0 else 1])

	func _quad(P4: Array, col: Color) -> void:
		draw_primitive(PackedVector2Array(P4), PackedColorArray([col, col, col, col]), PackedVector2Array([Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO]))

	func _across(c: Array, i: int) -> Vector2:
		var d: Vector2 = c[mini(i + 1, c.size() - 1)][0] - c[maxi(i - 1, 0)][0]
		d = d.normalized()
		return Iso.to_screen(-d.y, d.x)

	## (a thread of sand that runs to him, its head foremost, thin as a stroke of the pen)
	func _stream(s: Array, S: Array) -> void:
		var o: Vector2 = f._creep_at
		var long: float = 0.9 + float(s[2]) * 0.42
		var last := Vector2.INF
		var w_last := 0.0
		for j in 7:
			var u := j / 6.0
			var r: float = float(s[1]) + long * u
			var g := o + Vector2.from_angle(float(s[0]) + 0.05 * r + 0.02 * sin(r * 2.0 + float(s[3]))) * r
			var w: float = 1.5 * (1.0 - u) * minf(1.0, 0.45 + u * 5.0) * float(s[4])
			if r < 1.9 or not f.bare_rock(g):
				last = Vector2.INF
				continue
			var p := Iso.to_screen(g.x, g.y)
			if last != Vector2.INF:
				var n := (p - last).orthogonal().normalized()
				_quad([last + n * (w_last + 0.3), p + n * (w + 0.3), p - n * (w + 0.3), last - n * (w_last + 0.3)], S[6] if j < 3 and float(s[3]) > 4.4 else S[5] if j < 5 else S[4])
			last = p
			w_last = w


class Grains extends Node2D:
	var f

	func _draw() -> void:
		for q in f._dots:
			var s := Iso.to_screen(q[0].x, q[0].y).round()
			draw_rect(Rect2(s.x, s.y, q[3] + 1.0, 1.0), Color(0.2, 0.1, 0.16, 0.5))
			draw_rect(Rect2(s.x, s.y - roundf(q[1]) - q[3], q[3], q[3]), q[2])
		f._dots = []


## THE PICTURE A LITTLE HIGHER while he fights, so that his pipes never leave it: as far up as his crown asks, no further than keeps the hero clear of the buttons.
## (after the hero has set his camera, each frame: hero.gd _process)
class Eye extends Node:
	const TOP := 46.0
	const FOOT := 104.0
	const LEAN := 110.0
	var f
	var lean := 0.0

	func _init() -> void:
		process_priority = 100

	func _process(dt: float) -> void:
		var m = f.m
		var hero = f.P.hero
		var cam: Camera2D = hero._cam if hero != null else null
		if cam == null:
			return
		var to := 0.0
		if m != null and is_instance_valid(m) and not m.dead and f.rules != null and m.get("cine") == null and hero.alive and hero.world.distance_to(m.world) < 12.0:
			var H: float = f.get_viewport().get_visible_rect().size.y / cam.zoom.y
			var c: float = cam.global_position.y + cam.offset.y
			var high: float = 192.0 + (m.h2.lift(m) if m.h2 != null else 0.0) + (62.0 if m.h2 != null and m.h2.act != null and str(m.h2.acts()[m.h2.act["i"]]["id"]) == "cantor:note" else 0.0)
			var short: float = m.position.y - high - (c - H / 2.0 + TOP / cam.zoom.y)
			var room: float = c + H / 2.0 - FOOT / cam.zoom.y - hero.position.y
			to = clampf(short, -minf(LEAN, maxf(0.0, room)), 0.0)
		lean += (to - lean) * (1.0 - exp(-dt * 3.2))
		if absf(lean) > 0.5:
			cam.offset.y += roundf(lean)


func _lay() -> void:
	for key in _quads:
		_quads[key].visible = _asked.has(key)
	_asked = {}
	_grains.queue_redraw()
	_under_.queue_redraw()
	if sun > 0.0 and _veil == null:
		_veil = Quad.new()
		_veil.z_index = 39
		# (its code before it is put on: a material keeps the kind of shader it was given)
		var S := Shader.new()
		S.code = VEIL
		_veil.material = ShaderMaterial.new()
		_veil.material.shader = S
		add_child(_veil)
	if _veil != null:
		_veil.visible = sun > 0.0
		var M: ShaderMaterial = _veil.material
		var T := get_viewport().get_canvas_transform().affine_inverse()
		var box := T * Rect2(Vector2.ZERO, get_viewport().get_visible_rect().size)
		_veil.size = box.grow(60.0)
		M.set_shader_parameter("k", sun * DARK)
		if is_instance_valid(m):
			var s := Iso.to_screen(m.world.x, m.world.y)
			var alight := 1.0
			if m.h2 != null and m.h2.act != null:
				alight = {"cantor:note": 1.5, "cantor:empty": 0.75, "cantor:down": 0.75, "cantor:rings": 1.15, "cantor:listen": 1.25}.get(str(m.h2.acts()[m.h2.act["i"]]["id"]), 1.0)
			_glow_to = lerpf(_glow_to, alight, 0.12)
			M.set_shader_parameter("him", Vector3(s.x, s.y, (0.0 if m.dead else 235.0) * _glow_to + 1.0))
		M.set_shader_parameter("hero", Iso.to_screen(P.hero.world.x, P.hero.world.y))
		var middle := Iso.to_screen(mid.x, mid.y)
		M.set_shader_parameter("ground", Vector3(middle.x, middle.y, 520.0))
		var lit := PackedVector4Array()
		if rules != null:
			for i in rules.singers.size():
				var o = rules.singers[i]
				if is_instance_valid(o) and not o.dead:
					var s := Iso.to_screen(o.world.x, o.world.y)
					lit.append(Vector4(s.x, s.y - 20.0, 80.0, 1.2 if o.h2 != null and "since" in o.h2 and o.h2.since >= 0.0 else 0.5))
		for l in _lights:
			if lit.size() < 6:
				var s := Iso.to_screen(l[0].x, l[0].y)
				lit.append(Vector4(s.x, s.y, l[1], l[2] * (1.0 - l[3] / maxf(l[4], 0.01)) if l[4] > 0.01 else l[2]))
		while lit.size() < 6:
			lit.append(Vector4(0, 0, 1, 0))
		M.set_shader_parameter("lit", lit)


## (how low the hero and the rest lie while he is fought: sfx.gd `mix`)
func _under(table: Dictionary) -> void:
	if P != null and is_instance_valid(P) and P.sfx != null and is_instance_valid(P.sfx):
		P.sfx.mix = table


## (what stands is not under it but among what stands on the floor: it goes with it)
func _exit_tree() -> void:
	_under({})
	for w in waves:
		w["w"].free_()
	waves = []
	for w in [_plough, _bank]:
		if w != null:
			w.free_()
	_plough = null
	_bank = null
	for s in _pool:
		if is_instance_valid(s):
			s.queue_free()
	_pool = []


## What stands, in the painter's order: [its picture, which, where, up, turned over, how large, how much of it, how much later (dots down the picture) it is drawn than where it stands, and its tint].
func _stand() -> void:
	if P.stands == null:
		return
	while _pool.size() < _show.size():
		var s := Sprite2D.new()
		s.centered = false
		s.texture = _tex
		s.region_enabled = true
		P.stands.add_child(s)
		_pool.append(s)
	for i in _pool.size():
		var s: Sprite2D = _pool[i]
		if i >= _show.size():
			s.visible = false
			continue
		var q: Array = _show[i]
		var L: Array = _data["pics"][q[0]]
		var r: Array = L[int(q[1]) % L.size()]
		var at := Iso.to_screen(q[2].x, q[2].y).round()
		var k: float = q[5]
		s.visible = true
		s.region_rect = Rect2(r[0], r[1], r[2], r[3])
		s.flip_h = q[4]
		s.scale = Vector2(k, k)
		s.position = at + Vector2(0, float(q[7]))
		s.offset = Vector2(-(float(r[2]) - float(r[4])) if q[4] else -float(r[4]), -float(r[5]) - (float(q[3]) + float(q[7])) / k)
		s.modulate = Color(q[8] if q.size() > 8 else Color.WHITE, q[6])


## The bell's sheet through the air (cantor_anew.gd `shows`, on him): one torn sheet of dust, from its own path, broad where the bell is now.
class Sweep extends Node2D:
	var of

	func _process(_dt: float) -> void:
		queue_redraw()

	func _draw() -> void:
		var m = of
		if m == null or not is_instance_valid(m) or m.h2 == null or m.h2.act == null or m.dead or str(m.h2.acts()[m.h2.act["i"]]["id"]) != "cantor:bell":
			return
		# (as far as his picture is: never before the bell)
		var T: float = floorf(float(m.h2.act["t"]) * 30.0 + 0.01) / 30.0 + 0.015
		if T < 0.58 or T > 0.87:
			return
		var hand: int = m.h2.act["hand"]
		var here := Iso.to_screen(m.world.x, m.world.y)
		var pt := func(i: int, o: int) -> Vector2:
			var q: Array = PATH[i]
			var w := A1.beside(m.world, m.face, hand, q[1 + o], q[2 + o])
			return Iso.to_screen(w.x, w.y) - here - Vector2(0, float(q[3 + o]))
		# (one sheet of dust: as broad as the staff is long where the bell is now, narrower and narrower behind, to a point; its inner edge torn, slits in it)
		for i in PATH.size() - 1:
			if T < PATH[i + 1][0] or T - PATH[i][0] > 0.12:
				continue
			for q in 3:
				var u0 := clampf(1.0 - (T - lerpf(PATH[i][0], PATH[i + 1][0], q / 3.0)) / 0.12, 0.0, 1.0)
				var u1 := clampf(1.0 - (T - lerpf(PATH[i][0], PATH[i + 1][0], (q + 1) / 3.0)) / 0.12, 0.0, 1.0)
				if u1 <= 0.0:
					continue
				var a0: Vector2 = pt.call(i, 0).lerp(pt.call(i + 1, 0), q / 3.0)
				var a1: Vector2 = pt.call(i, 0).lerp(pt.call(i + 1, 0), (q + 1) / 3.0)
				var b0: Vector2 = pt.call(i, 3).lerp(pt.call(i + 1, 3), q / 3.0)
				var b1: Vector2 = pt.call(i, 3).lerp(pt.call(i + 1, 3), (q + 1) / 3.0)
				var j := i * 3 + q
				var out0 := 1.0 + 0.16 * minf(1.0, u0 * 2.0) - 0.07 * _hh(j, 1.0)
				var out1 := 1.0 + 0.16 * minf(1.0, u1 * 2.0) - 0.07 * _hh(j + 1, 1.0)
				var in0 := minf(out0, lerpf(out0, 0.42, pow(u0, 0.8)) + 0.34 * _hh(j, 2.0) * u0)
				var in1 := minf(out1, lerpf(out1, 0.42, pow(u1, 0.8)) + 0.34 * _hh(j + 1, 2.0) * u1)
				for s in 8:
					if s > 0 and _hh(s, floorf(j / 4.0)) > 0.30 + 0.66 * u1:
						continue
					var c0 := Color(SAND[5 if s < 2 else 4 if s < 5 else 3], 0.86 if s < 5 else 0.62)
					var e0 := s / 8.0
					var e1 := (s + 1) / 8.0
					draw_primitive(PackedVector2Array([b0.lerp(a0, lerpf(out0, in0, e0)), b1.lerp(a1, lerpf(out1, in1, e0)), b1.lerp(a1, lerpf(out1, in1, e1)), b0.lerp(a0, lerpf(out0, in0, e1))]), PackedColorArray([c0, c0, c0, c0]), PackedVector2Array([Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO]))

	static func _hh(a: float, b: float) -> float:
		return fposmod(sin(a * 127.1 + b * 311.7) * 43758.5453, 1.0)


# --- the mark that runs it (act1/marks.gd OWN "cantorf") ---

static func step(Q, _p: Dictionary, dt: float) -> bool:
	var n = Q.get_node_or_null("CantorSand")
	if n == null or n.is_queued_for_deletion():
		return false
	if n.run(dt):
		return true
	n.clear()
	return false


static func gone(Q, _p: Dictionary) -> void:
	var n = Q.get_node_or_null("CantorSand")
	if n != null:
		n.clear()


func clear() -> void:
	for s in _pool:
		if is_instance_valid(s):
			s.free()
	_pool = []
	_dots = []
	_sweep()
	_under({})
	name = "CantorSandGone"
	queue_free()


static func stands(_Q, _p: Dictionary) -> void:
	pass


static func draw(_Q, _p: Dictionary) -> void:
	pass


static func air(_Q, _c: CanvasItem, _p: Dictionary) -> void:
	pass


static func spots(_Q, _p: Dictionary) -> void:
	pass
