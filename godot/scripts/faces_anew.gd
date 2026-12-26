## FLOOR 15 ANEW, THE HALL OF FACES (src/art/face_floor.ts and face_hall.ts made it; solid_place.gd draws it: read its head). Behind places_anew.gd ON,
## off (`--placesanew=15`): off, nothing here is ever made. What only this place has:
##   THE STROKE IS AT WORK (`_work`): in the room he is in a wet stroke creeps along a row, one face in some ten seconds, and strikes it out.
##   THE WINDOWS GO BLIND behind him, one by one (`_blind`): the brush goes over the pane and over its day on the floor, in the ground's own
##     shader: a dot in the light of a blinded window takes the tone it has in the shade.
##   HIS HALL'S ONE WINDOW: its day goes slowly over the round floor (`sun`), and he and the Censor are lit by it and throw their shadows in it.
##   THE BUST WITH HIS OWN HEAD (`_own_tick`), in the last room before the hall: clean till he comes by.
##   INKLINGS COME OUT OF THE FACES (`_drips`): one that wakes or gets up near a face has run down from it; many at once, and the whole row lets go.
extends "res://scripts/solid_place.gd"

const PlacesAnew := preload("res://scripts/places_anew.gd")
const HERE := "res://assets/faces_anew/"
const HEROES := ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]
## (a face in so many seconds: how long it creeps there, how long the stroke itself takes)
const CREEP := 9.4
const STRIKE := 0.42
## (how many blinded windows the shader knows at once: those nearest)
const PANES := 8

const LIGHT := """
uniform vec4 pan[8];
uniform vec4 siz[8];
uniform vec4 sun = vec4(0.0);
uniform vec2 sun_size = vec2(0.0);
uniform vec4 rows = vec4(0.0);
uniform sampler2D sun_pic : filter_nearest;
bool over(vec2 q, vec4 s, float k) {
	float i = floor(q.y / s.y * 5.0);
	float u = q.x / s.x + 0.5;
	if (mod(i, 2.0) > 0.5) u = 1.0 - u;
	float p = k * 5.4 - (4.0 - i);
	return u + 0.05 * sin(q.y * 61.0 + s.z) + 0.04 * sin(q.y * 143.0) < p * 1.12;
}
bool blinded(vec2 f) {
	for (int i = 0; i < 8; i++) {
		if (pan[i].w <= 0.0) continue;
		float zz = (f.x - pan[i].x) / 1.25;
		vec2 q = vec2(f.y + 0.52 * zz - pan[i].y, zz - pan[i].z);
		if (abs(q.x) < siz[i].x * 0.5 + 0.03 && q.y > -0.03 && q.y < siz[i].y + 0.03 && over(q, siz[i], pan[i].w)) return true;
	}
	return false;
}
bool sunny(vec2 f) {
	if (sun.w <= 0.0) return false;
	float zz = (f.x - sun.x) / 1.25;
	vec2 q = vec2((f.y + 0.52 * zz - sun.y) / sun_size.x + 0.5, (zz - sun.z) / sun_size.y);
	return q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0 && texture(sun_pic, q).r > 0.5;
}
int shaded(int n) {
	if (n < 1) return n;
	int t = (n - 1) % 9;
	return t < 5 ? n : (n <= 9 ? n - 4 : n - 3);
}
"""
const GROUND_AT := """
	vec2 w = floor(at) + 0.5;
	vec2 f = vec2(w.x / 32.0 + w.y / 16.0, w.y / 16.0 - w.x / 32.0) * 0.5;
	int t = max(n - 1, 0) % 9;
	if (n > 0 && t >= 5 && blinded(f)) n = shaded(n);
	else if (n > 0 && t < 5 && n - t - 1 == int(rows.x) && sunny(f)) n += min(4, 8 - t);
	else if (n > 0 && t < 5 && n - t - 1 == int(rows.z) - 1 && sun.w > 0.0 && distance(f, sun_mid.xy) < sun_mid.z && sunny(f)) n += 3;
	if (n == int(rows.y) + 8 || n == int(rows.w) + 4) {
		for (int i = 0; i < 8; i++) {
			if (pan[i].w <= 0.0 || siz[i].w < 0.5) continue;
			float p = pan[i].x - 0.2;
			float y = p - w.x / 32.0;
			vec2 q = vec2(y - pan[i].y, ((p + y) * 16.0 - w.y) / 39.2 - pan[i].z);
			if (abs(q.x) < siz[i].x * 0.5 + 0.05 && q.y > -0.05 && q.y < siz[i].y + 0.05 && over(q, siz[i], pan[i].w)) { n = int(rows.w) + 1; break; }
		}
	}
"""

var _all_mats: Array = []
var _sun_pic: Texture2D
var _sun_img: Image
var _sun_now := Vector4.ZERO
var _sun: Dictionary = {}
var _panes: Array = []
var _runs: Array = []
var _drip: Array = []
var _falls: Array = []
var _known := {}
var _births: Array = []
var _wet: Array = []
var _wet_ref := Vector2.ZERO
var _next_blind := 4.0
var _his_bust: Dictionary = {}
var _way: Node2D
var _warp := -9.0
var _floor_stale := false


static func here(where: String, name: String) -> bool:
	return PlacesAnew.ON.has(15) and where == "floor15" and made(HERE, name)


func _mat(code: String) -> ShaderMaterial:
	var c := code
	if code == NUMBERS:
		c = c.replace("void fragment() {", "varying vec2 at;\nuniform vec3 sun_mid = vec3(0.0);\n" + LIGHT + "void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\nvoid fragment() {")
		c = c.replace("	COLOR = n == 0", GROUND_AT + "	COLOR = n == 0")
	elif code == STANDS:
		c = c.replace("varying vec2 at;", LIGHT + "varying vec2 at;")
		c = c.replace("	float a = 1.0;", """	if (live == 0 && n > 0 && (n - 1) % 9 >= 5) {
		float z = (deep - at.y) / 39.2;
		vec2 f = vec2(deep / 16.0 + at.x / 32.0, deep / 16.0 - at.x / 32.0) * 0.5 + vec2(1.25, -0.52) * z;
		if (blinded(f)) n = shaded(n);
	}
	float a = 1.0;""")
	elif code == CAST:
		# (HIS HALL'S FLOOR WET, `whet`: whoever stands on it stands upside down in it, broken by the stones: censor_anew_hall.gd)
		c = c.replace("	vec4 c = texture(TEXTURE, UV);", """	float whet_ = water > 0.5 ? whet : 0.0;
	float row_ = floor(at.y / 2.0);
	vec4 c = texture(TEXTURE, UV + vec2(whet_ > 0.0 ? floor(1.6 * sin(row_ * 0.9 + TIME * 1.7) + 0.5) * TEXTURE_PIXEL_SIZE.x : 0.0, 0.0));""")
		c = c.replace("	if (water > 0.5) COLOR", """	if (whet_ > 0.0 && p.x > 20.0 && p.x < 46.0 && p.y > 19.0 && p.y < 44.0) wet = max(wet, whet_ * step(0.3, fract(sin(dot(vec2(floor(at.x / 13.0 + row_ * 0.37), row_), vec2(12.9898, 78.233))) * 43758.5453)));
	if (water > 0.5) COLOR""")
		c = c.replace("varying vec2 at;", LIGHT + "uniform float whet = 0.0;\nuniform vec4 cbeam[3];\nuniform vec3 cwide[3];\nvarying vec2 at;")
		c = c.replace("	float wet =", """	for (int i = 0; i < 3; i++) if (cwide[i].z > 0.3) {
		vec2 d = p - cbeam[i].xy;
		float u = dot(d, cbeam[i].zw);
		if (u > 0.2 && u < 16.5 && abs(d.x * cbeam[i].w - d.y * cbeam[i].z) < mix(cwide[i].x, cwide[i].y, u / 17.0) * cwide[i].z) lit = 1.0;
	}
	float wet =""")
		c = c.replace("	float wet =", "	if (sunny(p)) lit = 1.0;\n	float wet =")
	var m := super(c)
	if code != DEEP:
		_all_mats.append(m)
		_tell(m)
	return m


## THE THREE BOWLS stand on the window's side of his hall, not in the middle of his fight (src/art/face_hall.ts BOWLS): the ground they left is free, theirs is shut.
const BOWLS := {1: [Vector2i(31, 31), Vector2i(33, 31), Vector2i(35, 31)], 0: [Vector2i(21, 36), Vector2i(22, 36), Vector2i(23, 36)]}


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	if main != null and main.map != null:
		for open_ in BOWLS:
			for q: Vector2i in BOWLS[open_]:
				main.map.walk[q.y * main.map.w + q.x] = open_
	dir = HERE
	# (THE CENSOR'S SCULPTURES AS THINGS, off: the hall laid without its painted ones on his floor, and they in it: act2/censor_busts.gd)
	var Busts = load("res://scripts/act2/censor_busts.gd")
	if laying == "floor15" and Busts.on() and made(HERE, "floor15_busts"):
		laying = "floor15_busts"
	by_day = false
	in_shade = Color(0.95, 0.95, 1.04)
	day_shade = in_shade
	day_light = in_light
	deep_far = [0.5, Vector2(210, 80)]
	deep_near = [0.26, Vector2(-120, 60)]
	await super(place, back, floor_layer)
	var more: Dictionary = head["more"]
	_sun = more["sun"]
	var data := PackedByteArray()
	var on := false
	for n in _sun["bits"]:
		var part := PackedByteArray()
		part.resize(int(n))
		part.fill(255 if on else 0)
		data.append_array(part)
		on = not on
	_sun_img = Image.create_from_data(int(_sun["W"]), int(_sun["H"]), false, Image.FORMAT_R8, data)
	_sun_pic = ImageTexture.create_from_image(_sun_img)
	for q in more["panes"]:
		var z: float = float(q[2]) + float(q[4]) * 0.5
		_panes.append({"q": q, "mid": Vector2(float(q[0]) + 1.25 * z, float(q[1]) - 0.52 * z), "near": INF, "k": 0.0})
	for r in more["runs"]:
		_show("face%d" % int(r["faces"][0][4]), 3)
		_runs.append({"faces": r["faces"], "i": 1, "t": 0.0, "of": 3})
	_drip = more["drip"]
	var w: Array = more["wet"]
	_wet_ref = Iso.to_screen(float(w[0]), float(w[1])) - Vector2(0, float(w[2]) * ZPX)
	for k in 6:
		var m: Dictionary = _movers["wet%d" % k]
		_wet.append(m["steps"][1][0])
	if more.get("own") != null:
		var o: Array = more["own"]
		var who := HEROES.find(str(hero.cls) if hero != null and hero.get("cls") != null else "warrior")
		_his_bust = {"at": Vector2(float(o[0]), float(o[1])), "z": float(o[2]), "d": float(o[3]), "key": "own%d" % maxi(0, who), "t": -1.0}
		_show(_his_bust["key"], 1)
	_way = Node2D.new()
	_way.position = Iso.to_screen(float(main.map.waypoint["x"]), float(main.map.waypoint["y"])) if main != null and main.map.get("waypoint") is Dictionary else Vector2.INF
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	_tell_all()
	if laying == "floor15_busts":
		Busts.lay(self)


func _tell(m: ShaderMaterial) -> void:
	if head.is_empty() or _sun_pic == null:
		return
	var r: Dictionary = head["more"]["rows"]
	var l: Array = head["more"]["last"]
	m.set_shader_parameter("rows", Vector4(float(r["floor"]) - 1.0, float(r["marble"]), float(r["stone"]), float(r["ink"])))
	m.set_shader_parameter("sun_pic", _sun_pic)
	m.set_shader_parameter("sun_size", Vector2(float(_sun["w"]), float(_sun["h"])))
	m.set_shader_parameter("sun_mid", Vector3(float(l[0]), float(l[1]), float(l[2]) + 0.2))
	m.set_shader_parameter("sun", _sun_now)
	var L := _nearest_blind()
	m.set_shader_parameter("pan", L[0])
	m.set_shader_parameter("siz", L[1])


func _tell_all() -> void:
	for m in _all_mats:
		_tell(m)


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _sun.is_empty():
		return
	# (his hall's day: slowly there and back again, a tile in some ten seconds; only while he is near enough to see it)
	var l: Array = head["more"]["last"]
	var was := _sun_now
	if hero.world.distance_to(Vector2(float(l[0]), float(l[1]))) < 34.0:
		var u := _t * TAU / 110.0
		_sun_now = Vector4(float(_sun["p"]) + snappedf(1.6 * sin(u * 2.0), 1.0 / 32.0), float(_sun["y"]) + snappedf(2.6 * sin(u), 1.0 / 32.0), float(_sun["z"]), 1.0)
	else:
		_sun_now = Vector4.ZERO
	if was != _sun_now:
		for m in _all_mats:
			m.set_shader_parameter("sun", _sun_now)
	_blind(dt)
	_work(dt)
	_own_tick(dt)
	_drips(dt)
	_way.queue_redraw()


## (what his fight adds, censor_anew_hall.gd: how wet his hall's floor is, 0 to 1; whether one of the faces' looks lies at a place)
var whet := 0.0
var looked := Callable()
## (and how much more light than the hall there is on the hero, in its dark: he carries his own)
var on_hero := Color(0, 0, 0, 0)
## (whence a look comes that lies at a place: its way over the floor; none, Vector2.ZERO: who stands in it throws his shadow long down its lane)
var look_way := Callable()
const LONG := 1.45


func _way_at(w: Vector2) -> Vector2:
	return look_way.call(w) if look_way.is_valid() else Vector2.ZERO


func _fall_at(w: Vector2) -> Vector2:
	var d := _way_at(w)
	return super(w) if d == Vector2.ZERO else d * LONG


func _breadth_at(w: Vector2, f: Vector2) -> Vector2:
	var d := _way_at(w)
	if d == Vector2.ZERO:
		return super(w, f)
	var s := Vector2((d.y + d.x) * 32.0, (d.y - d.x) * 16.0) / 39.2
	return s if s.x >= 0.0 else -s


func more_light(m) -> Color:
	return on_hero if m == hero else super(m)


## How the floor is lit at a place, the hall's going day with it.
func at_floor(w: Vector2) -> Color:
	var c := super(w)
	if whet > 0.0 and w.x > 20.0 and w.x < 46.0 and w.y > 19.0 and w.y < 44.0:
		c.b = 1.0
	if looked.is_valid() and looked.call(w):
		c.r = 1.0
	if _sun_now.w > 0.0 and _sun_img != null:
		var zz := (w.x - _sun_now.x) / 1.25
		var x := int(((w.y + 0.52 * zz - _sun_now.y) / float(_sun["w"]) + 0.5) * _sun_img.get_width())
		var y := int((zz - _sun_now.z) / float(_sun["h"]) * _sun_img.get_height())
		if x >= 0 and y >= 0 and x < _sun_img.get_width() and y < _sun_img.get_height() and _sun_img.get_pixel(x, y).r > 0.5:
			c.r = 1.0
	return c


# --- the windows go blind ---

func _nearest_blind() -> Array:
	var L := _panes.filter(func(q): return q["k"] > 0.0)
	if hero != null and is_instance_valid(hero):
		L.sort_custom(func(a, b): return a["mid"].distance_squared_to(hero.world) < b["mid"].distance_squared_to(hero.world))
	var pan := PackedVector4Array()
	var siz := PackedVector4Array()
	for i in PANES:
		if i < L.size():
			var q: Array = L[i]["q"]
			pan.append(Vector4(float(q[0]), float(q[1]), float(q[2]), L[i]["k"]))
			siz.append(Vector4(float(q[3]), float(q[4]), float(q[5]), float(q[6])))
		else:
			pan.append(Vector4.ZERO)
			siz.append(Vector4(1, 1, 0, 0))
	return [pan, siz]


var _blind_seen := Vector2.INF
func _blind(dt: float) -> void:
	var going := false
	var best = null
	var held := 0
	for q in _panes:
		var d: float = q["mid"].distance_to(hero.world)
		q["near"] = minf(q["near"], d)
		if q["k"] > 0.0 and d < 26.0:
			held += 1
		if q["k"] > 0.0 and q["k"] < 1.0:
			going = true
			q["k"] = minf(1.0, q["k"] + dt / 2.2)
			if q["k"] >= 1.0:
				_dark(q["q"])
		elif q["k"] == 0.0 and q["near"] < 6.5 and d > q["near"] + 3.5 and d < 15.0 and (best == null or q["near"] < best["near"]):
			best = q
	_next_blind -= dt
	if best != null and _next_blind <= 0.0 and not going and held < PANES:
		_next_blind = 6.0
		best["k"] = 0.01
		going = true
		_say("censor_line", best["mid"], -13.0, 0.8)
	if going or (held > 0 and _blind_seen.distance_to(hero.world) > 2.0):
		_blind_seen = hero.world
		var L := _nearest_blind()
		for m in _all_mats:
			m.set_shader_parameter("pan", L[0])
			m.set_shader_parameter("siz", L[1])


## (and for whoever walks there: no light falls on the floor there any more)
func _dark(q: Array) -> void:
	var w := float(q[3])
	var x0 := int((float(q[0]) + 1.25 * float(q[2])) * FINE)
	var x1 := int((float(q[0]) + 1.25 * (float(q[2]) + float(q[4]))) * FINE) + 1
	for x in range(maxi(0, x0), mini(_floor.get_width(), x1 + 1)):
		var zz := ((x + 0.5) / FINE - float(q[0])) / 1.25
		var mid := float(q[1]) - 0.52 * zz
		for y in range(maxi(0, int((mid - w / 2.0) * FINE) - 1), mini(_floor.get_height(), int((mid + w / 2.0) * FINE) + 2)):
			var n := int(_floor.get_pixel(x, y).r * 255.0 + 0.5)
			if n >= 128:
				_floor.set_pixel(x, y, Color8(n - 128, 0, 0))
	(_floor_tex as ImageTexture).update(_floor)


# --- the stroke ---

func _say(name: String, at: Vector2, db: float, pitch := 1.0) -> void:
	if monsters == null or monsters.sfx == null or at.distance_to(hero.world) > 13.0:
		return
	monsters.sfx.play(name, db - at.distance_to(hero.world) * 0.6)
	if monsters.sfx.last_player != null:
		monsters.sfx.last_player.pitch_scale = pitch


## The wet stroke shown with its head at a place (x, y, z), on its way along `go`; `d` how deep it sorts.
func _stroke_at(p: Vector3, go: Vector2, d: float) -> void:
	var k := int(_t * 5.0) % 3 + (0 if go.x >= go.y else 3)
	for i in 6:
		_wet[i].visible = i == k
	var s: Sprite2D = _wet[k]
	if not s.has_meta("off"):
		s.set_meta("off", s.offset + s.position)
	var to := (Iso.to_screen(p.x, p.y) - Vector2(0, p.z * ZPX) - _wet_ref).round()
	s.position = Vector2(0, d * Iso.HH)
	s.offset = s.get_meta("off") + to - s.position


func _stroke_off() -> void:
	for s in _wet:
		s.visible = false


func _head_of(f: Array) -> Vector3:
	return Vector3(float(f[0]) + 0.2, float(f[1]) + 0.2, float(f[2]) + 0.02)


func _work(dt: float) -> void:
	if not _his_bust.is_empty() and _his_bust["t"] >= 0.0 and _his_bust["t"] < 2.6:
		return
	var run = null
	var best := 15.0
	for r in _runs:
		if r["i"] >= r["faces"].size():
			continue
		var f: Array = r["faces"][r["i"]]
		var d: float = Vector2(float(f[0]), float(f[1])).distance_to(hero.world)
		if d < best:
			best = d
			run = r
	if run == null:
		_stroke_off()
		return
	run["t"] += dt
	var a: Array = run["faces"][run["i"] - 1]
	var b: Array = run["faces"][run["i"]]
	var go := Vector2(float(b[0]) - float(a[0]), float(b[1]) - float(a[1]))
	var far := go.length()
	var t: float = run["t"]
	# (it creeps; where the next one is far off it hangs dripping at the last and then goes there at one pull)
	var u := t / CREEP
	var k := smoothstep(0.0, 1.0, u) * 0.82 if far < 3.2 else 0.82 * smoothstep(0.86, 1.0, u)
	if t > CREEP:
		var s := (t - CREEP) / STRIKE
		k = lerpf(0.82, 1.12, minf(1.0, s))
		_show("face%d" % int(b[4]), clampi(1 + int(s * 3.0), 1, 3))
		if not run.get("struck", false):
			run["struck"] = true
			_say("censor_line", Vector2(float(b[0]), float(b[1])), -9.0, 1.25)
			_spatter(Vector3(float(b[0]), float(b[1]), float(b[2])), 9)
		if s >= 1.0:
			_show("face%d" % int(b[4]), 3)
			run["i"] += 1
			run["t"] = 0.0
			run["struck"] = false
	var p := _head_of(a).lerp(_head_of(b), k)
	p.z += 0.05 * sin(_t * 1.7) + (0.5 * sin(k * PI) if far >= 3.2 else 0.0)
	_stroke_at(p, go, maxf(float(a[3]), float(b[3])) + 0.6 if far < 3.2 else p.x + p.y + 0.4)
	if int(_t * 2.2) != int((_t - dt) * 2.2):
		_falls.append({"a": p - Vector3(0.1, 0.1, 0.2), "b": Vector3(p.x, p.y, 0.0), "t": 0.0, "n": 1})


func _spatter(at: Vector3, n: int) -> void:
	var o := Iso.to_screen(at.x, at.y) - Vector2(0, at.z * ZPX)
	for i in n:
		var r := _rand(int(_t * 60.0) + i, i)
		_bits.append([o, Vector2(40.0 + 90.0 * r, -70.0 + 90.0 * _rand(i, int(_t * 60.0))), _t, 0.35 + 0.3 * r, 3.0 + 3.0 * r, Color("#14121f")])


## THE UNFINISHED ONE WITH HIS OWN HEAD: the stroke is at the end of the row; he comes near, it is there in a breath, and strikes him too.
func _own_tick(dt: float) -> void:
	if _his_bust.is_empty():
		return
	if _his_bust["t"] < 0.0:
		if _his_bust["at"].distance_to(hero.world) < 4.6:
			_his_bust["t"] = 0.0
		return
	if _his_bust["t"] > 3.4:
		return
	var was: float = _his_bust["t"]
	_his_bust["t"] += dt
	var t: float = _his_bust["t"]
	var to := Vector3(_his_bust["at"].x + 0.26, _his_bust["at"].y + 0.32, _his_bust["z"] - 0.02)
	if t < 1.9:
		_stroke_at(to + Vector3(4.6, 0.3, 0.1) * (1.0 - smoothstep(0.0, 1.0, t / 1.9) * 0.86), Vector2(0, 1), _his_bust["d"] + 0.9)
	elif t < 2.4:
		var s := (t - 1.9) / 0.5
		_stroke_at(to + Vector3(0.65, 0.05, 0.02) * (1.0 - s * 1.5), Vector2(0, 1), _his_bust["d"] + 0.9)
		_show(_his_bust["key"], clampi(2 + int(s * 3.0), 2, 4))
		if was < 1.9:
			_say("censor_line", _his_bust["at"], -3.0, 0.9)
			_spatter(to, 16)
	else:
		_show(_his_bust["key"], 4)
		_stroke_off()


# --- they run down from the faces and get up ---

func _drips(dt: float) -> void:
	if monsters != null:
		var born := 0
		for m in monsters.list:
			if not is_instance_valid(m) or m.kind != "inkling" or m.dead:
				continue
			var id: int = m.get_instance_id()
			var up: bool = m.state != "sleep"
			if not _known.has(id):
				# (one that is there at once as he comes in lay there before; one made while he is here has just come)
				_known[id] = up and _t < 1.0
			if up and not _known[id]:
				_known[id] = true
				if m.world.distance_to(hero.world) < 16.0:
					_run_down(m.world)
					born += 1
			elif not up:
				_known[id] = false
		if born > 0:
			_births.append([_t, born])
	while not _births.is_empty() and _t - _births[0][0] > 1.5:
		_births.pop_front()
	var many := 0
	for b in _births:
		many += b[1]
	if many >= 5:
		_births.clear()
		_let_go()
	var left: Array = []
	for f in _falls:
		f["t"] += dt
		if f["t"] < 0.75:
			left.append(f)
	_falls = left


## From the nearest face down to where one gets up.
func _run_down(at: Vector2) -> void:
	var best = null
	var bd := 5.0
	for f in _drip:
		var d := Vector2(float(f[0]), float(f[1])).distance_to(at)
		if d < bd:
			bd = d
			best = f
	if best != null:
		_falls.append({"a": Vector3(float(best[0]) + 0.2, float(best[1]) + 0.2, float(best[2])), "b": Vector3(at.x, at.y, 0.0), "t": 0.0, "n": 12})


## A CROWD COMES: the whole row lets go at once: every face of it still clean is struck, and all of it runs.
func _let_go() -> void:
	var run = null
	var best := 13.0
	for r in _runs:
		for f in r["faces"]:
			var d := Vector2(float(f[0]), float(f[1])).distance_to(hero.world)
			if d < best:
				best = d
				run = r
	if run == null:
		return
	for i in run["faces"].size():
		var f: Array = run["faces"][i]
		_show("face%d" % int(f[4]), 3)
		_falls.append({"a": Vector3(float(f[0]) + 0.2, float(f[1]) + 0.2, float(f[2])), "b": Vector3(float(f[0]) + 0.9, float(f[1]) + 0.9, 0.0), "t": -0.05 * i, "n": 10})
		_spatter(Vector3(float(f[0]), float(f[1]), float(f[2])), 5)
	run["i"] = run["faces"].size()
	_say("pitch_pour", hero.world, -7.0)


func _draw_air() -> void:
	super()
	var dark := Color("#14121f")
	var wet := Color("#6e7894")
	for f in _falls:
		var n: int = f["n"]
		for i in n:
			var u: float = (f["t"] - 0.022 * i) / 0.45
			if u < 0.0 or u > 1.0:
				continue
			var p: Vector3 = f["a"].lerp(f["b"], u)
			var up: float = lerpf(f["a"].z, 0.0, u * u)
			var at := (Iso.to_screen(p.x, p.y) - Vector2(0, up * ZPX)).round()
			if n == 1:
				_air.draw_rect(Rect2(at - Vector2(1, 3), Vector2(3, 6)), dark)
				continue
			# (a string of drops of all sizes, torn off a thread of it; it sways as it falls)
			var r := _rand(i * 7, int(f["a"].x * 9.0))
			at.x += roundf(sin(i * 1.3 + f["a"].x) * 3.0)
			var big := roundf(1.0 + 4.0 * r * r + (2.0 if i == 0 else 0.0))
			_air.draw_rect(Rect2(at - Vector2(big, big), Vector2(big * 2.0, big * 2.0 + 2.0)), dark)
			_air.draw_rect(Rect2(at - Vector2(1, big + 5.0 * r + 3.0), Vector2(2, 5.0 * r + 4.0)), dark)
			if big > 3.0:
				_air.draw_rect(Rect2(at - Vector2(big - 1.0, big - 1.0), Vector2(2, 2)), wet)


# --- what the ways, the bells and the traps ask ---

func look_data() -> Dictionary:
	var d: Dictionary = super()
	d["traps"] = {"steps": 6, "spots": [], "spikes": []}
	if main != null and main.map != null and main.map.waypoint is Dictionary:
		d["waypoint"] = {"wx": float(main.map.waypoint["x"]), "wy": float(main.map.waypoint["y"])}
	return d


func show_trap(i: int, beat: String, k: float, _pressed: bool) -> void:
	if beat == "up":
		_show("trap%d" % i, clampi(ceili(k * 6.0), 0, 6))
	else:
		_show("trap%d" % i, (2 if int(_t * 14.0) % 2 == 0 else 1) if beat == "warn" else 0)


func show_variant(name: String, k: float) -> void:
	var key := name + "0" if name in ["onward", "muffled"] else name
	if _movers.has(key):
		_show(key, clampi(roundi(k * (_movers[key]["steps"].size() - 1)), 0, _movers[key]["steps"].size() - 1))


func has_variant(name: String) -> bool:
	return name == "onward" or name == "muffled" or _movers.has(name)


func clear_variant(name: String) -> void:
	show_variant(name, 0.0)


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name in ["warp", "onwarp"]:
		_warp = _t - from


## What is alive in the waypoint's stone: a ring, eight marks in it, and light that goes up; a warp: a column of it.
func _draw_way() -> void:
	if _way.position == Vector2.INF or _way.position.distance_squared_to(_mid()) > 900000.0:
		return
	var up := Vector2(0, -0.2 * ZPX)
	var a := 0.7 + 0.3 * sin(_t * 2.2)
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
	var since := _t - _warp
	for i in (40 if since < 0.7 else 9):
		var r := _rand(i, 77)
		var u := fposmod(_t * (0.25 + 0.2 * r) * (5.0 if since < 0.7 else 1.0) + r * 5.0, 1.0)
		_way.draw_rect(Rect2((up + Vector2(cos(r * 40.0) * 26.0, sin(r * 40.0) * 13.0 - u * (150.0 if since < 0.7 else 58.0))).round(), Vector2(2, 2 if r < 0.5 else 4)), Color(0.16, 0.78, 0.92, (1.0 - u) * 0.95))
