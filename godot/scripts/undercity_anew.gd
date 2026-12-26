## FLOOR 12 ANEW, THE UNDERCITY (src/art/undercity_anew.ts made it; solid_place.gd draws it: read its head). Behind places_anew.gd's switch
## (`--placesanew=12`). What only this place has:
##   THE JARS: in each that burns a grain of honey light goes round; now and then one of them speaks and flares.
##   THE WHISPERING WALL: as he comes near, its jars and the light they give sink to a coal; once he has gone by they come back.
##   THE RIVER OF RATS in its trough along the far walls, all one way, never one that turns: one strip of pictures that slides, three deep near the
##     King. It is not to be fought, and it stops for nobody. In his hall they pour out of four pipes and are gone into the wall's foot. AS HE COMES OUT
##     THE RIVER RUNS DRY: he is made of them; it stays dry.
##     Now and then one stops at the edge and looks down; one falls off by the hero's feet, looks at him and runs back up.
##   THE NEAREST JARS turn to him as he goes by, a little brighter; when the King is dead the voices go home, from his hall outward.
##   HIS SLUICES' iron goes up and down with their beat (act2/ratking.gd).
##   THE WATER goes the way the rats go; what stands by it is seen in it, upside down.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/undercity_anew/"
const Places := preload("res://scripts/places_anew.gd")
const RK := preload("res://scripts/act2/ratking.gd")
const RP := preload("res://scripts/act2/rk_paint.gd")
const REACH := 6.0

var _lights_by := {}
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
var _flood: Node2D
var _heads: Array = []       # the wave at its front, HEAD pieces a lane, each standing where it stands
var _head_paint: ShaderMaterial
var _ft := -1.0              # the flood's clock, the peril's own and on till the floor is dry
var _fc := {}
var _sluice = null         # his sluices' peril, while it runs
var _ink = null            # the giant's own shader, given back as this place goes
var _side := Vector2(1, 0)
var _stances: Texture2D
var _stops: Node2D
var _fell: Node2D
var _fall := {}           # the one that has fallen: how long ago, where to, the wall's foot
var _fall_in := 9.0
var _turned := {}         # the jars that turn to him: how far, 0 to 1
var _murmur: AudioStreamPlayer
var _murmur_in := 6.0
var _home := -1.0         # how long ago the King died, seconds; -1: he has not
var _lived := false
var _homing: Array = []
var _gone := {}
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
	await super(place, back, floor_layer)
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
	_flood = Node2D.new()
	_flood.material = _flood_mat()
	_flood.draw.connect(_draw_flood)
	_flat.add_child(_flood)
	_head_paint = _head_mat()
	for n in 5 * HEAD:
		var w := Node2D.new()
		w.visible = false
		w.set_meta("anew", true)
		w.material = _head_paint
		w.draw.connect(_draw_head.bind(n))
		stands.add_child(w)
		_heads.append(w)
	RP.water_elsewhere = true
	_stops = Node2D.new()
	_stops.draw.connect(_draw_stops)
	_flat.add_child(_stops)
	_fell = Node2D.new()
	_fell.visible = false
	_fell.set_meta("anew", true)
	_fell.draw.connect(_draw_fell)
	stands.add_child(_fell)
	_murmur = AudioStreamPlayer.new()
	_murmur.volume_db = -27.0
	_murmur.bus = &"Effects"
	add_child(_murmur)


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _rats == null:
		return
	_whisper(dt)
	_river(dt)
	_stops.queue_redraw()
	_faller(dt)
	_turn_to(dt)
	_go_home(dt)
	_sluices()
	_flood_goes(dt)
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


func clear_variant(name: String) -> void:
	show_variant(name, 0.0)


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
	_sluice = null
	if monsters != null and monsters.perils != null:
		for p in monsters.perils.list:
			if p is Dictionary and str(p.get("a1", "")) == "ratking:sluice":
				t = float(p["t"])
				_sluice = p
	for i in 4:
		_show("sluice%d" % i, clampi(roundi(RK.gate_up(t, i if i < 2 else i + 1) * 4.0), 0, 4) if t >= 0.0 else 0)


## THE WATER THAT COMES OUT OF THEM (where and when it runs is the peril's: act2/ratking.gd flood_span; all here goes by its clock).
##   THE BODY: dark emerald, nearly one tone; two or three long tongues of a lighter green run down it, quick, and bend round what stands in it.
##   THE HEAD: a wave up to his knee, a dark hollow under a torn white lip; it goes as fast as the harm does (the whole hall in a third of a second),
##     breaks on the far wall and falls back.
##   ITS EDGES: no rim; foam where it strikes and behind that, a few rests of it that go slower; here and there a thin sheet run out over the floor.
##   HONEY: a few broken gleams, only where a lamp's light lies on the floor.
##   AFTER: when the gates are shut it breaks into puddles that shrink, and the floor stays dark and wet about two seconds.
const WET := 2.1
const HEAD := 3
const NOISE := """
float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);
}
"""

func _flood_mat() -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D ground : filter_nearest;
uniform vec2 size = vec2(1.0);
// (each lane: its near side across the hall; its own clock since it burst; how far its front has come)
uniform vec4 lane[5];
uniform float from = 0.0;
uniform float len = 26.0;
uniform float runs = 3.0;
uniform float drain = 0.8;
uniform float wet = 2.0;
// (what stands in it: where, how thick)
uniform vec3 stands[3];
varying flat int me;
""" + NOISE + """
void vertex() { me = int(COLOR.r * 8.0 + 0.5); }
float warm_at(vec2 w) { int g = int(texture(ground, w * 8.0 / size).r * 255.0 + 0.5); return float(g % 64) / 63.0; }
// (nothing there: a clear dot)
const vec4 NONE = vec4(0.0);
vec4 water(vec2 uv, int l) {
	vec2 s = floor(vec2((uv.x - uv.y) * 32.0, (uv.x + uv.y) * 16.0)) + 0.5;
	vec2 w = vec2(s.x / 32.0 + s.y / 16.0, s.y / 16.0 - s.x / 32.0) * 0.5;
	float u = w.x - from, v = w.y - lane[l].x, t = lane[l].y, front = lane[l].z, seed = float(l) * 17.31;
	if (u < 0.0 || u > len || u > front) return NONE;
	float gone = t - runs - drain * u / len;
	// (its sides wander a little, slow and long, each lane's in its own way)
	float side = min(v + 0.16 * (noise(vec2(u * 0.45, seed)) - 0.3), 3.0 - v + 0.16 * (noise(vec2(u * 0.4, seed + 5.0)) - 0.3));
	// THIN SHEETS that have run out over the floor beside it, and stopped
	bool sheet = false, brim = false;
	if (side < 0.0) {
		float up = v < 1.5 ? 0.0 : 1.0, S = seed + up * 6.1, cell = floor((u + 5.0 * h2(vec2(S, 2.0))) / 6.5), at = (cell + 0.3 + 0.4 * h2(vec2(cell, S))) * 6.5 - 5.0 * h2(vec2(S, 2.0)), big = h2(vec2(cell, S + 3.0));
		// (few, and no two alike: most of its side has none)
		if (big < 0.52) return NONE;
		big = (big - 0.52) / 0.48;
		float grown = 1.0 - exp(-4.0 * max(0.0, t - at / 80.0 - 0.1)), a = (u - at - 0.5 * grown) / (0.6 + 1.3 * big);
		float out_to = (0.25 + 0.5 * big) * sqrt(max(0.0, 1.0 - a * a)) * (0.55 + 0.9 * noise(vec2(u * 1.5, S))) * grown;
		if (abs(a) > 1.0 || -side > out_to) return NONE;
		sheet = true;
		brim = -side > out_to - 0.055 && gone < 0.3;
	}
	if (gone > 0.0) {
		// (over the pool there is nothing left to see: it is water already)
		if (mod(floor(texture(ground, w * 8.0 / size).r * 255.0 + 0.5), 128.0) >= 64.0) return NONE;
		// IT IS GONE FROM HERE: puddles that shrink, the floor dark under them, drying from its edges in
		float n = noise(vec2(u * 0.75, v * 1.25 + seed)) * 0.75 + noise(vec2(u * 2.1 + 7.0, v * 2.6 + seed)) * 0.25;
		float need = 0.3 + 0.42 * gone / wet;
		if (!sheet && n > need && side > 0.12) {
			return n < need + 0.012 && n * 7.0 - floor(n * 7.0) < 2.0 && noise(w * 1.3) > 0.55 ? vec4(0.173, 0.404, 0.322, 1.0) : vec4(0.06, 0.18, 0.184, 1.0);
		}
		float dry = gone / wet + (n - 0.5) * 0.5 + (side < 0.35 ? 0.12 : 0.0);
		if (dry > 1.0) return NONE;
		return vec4(0.05, 0.055, 0.11, dry > 0.8 ? 0.2 : dry > 0.55 ? 0.36 : 0.5);
	}
	if (sheet) return brim ? vec4(0.298, 0.533, 0.384, 1.0) : vec4(0.045, 0.11, 0.135, 0.62);
	// (the way it takes round what stands in it: round each a stream line's own bend)
	float bent = v, foam = 0.0;
	float run2 = u - t * 2.6;
	for (int i = 0; i < 3; i++) {
		float r = stands[i].z;
		if (r <= 0.0) continue;
		vec2 d = w - stands[i].xy;
		float q = length(d), torn = noise(vec2(d.x * 3.5 - t * 8.0, d.y * 5.0 + seed));
		if (q < r * 5.0) bent -= d.y * min(1.0, r * r / max(q * q, 0.01)) * (1.0 - smoothstep(r * 3.0, r * 5.0, q));
		// (heaped before it; two arms of foam that go off behind, and come apart)
		if (d.x < r * 0.35) foam = max(foam, 1.0 - abs(q - r - 0.1) / (0.13 + 0.16 * torn));
		else {
			float arm = abs(abs(d.y) - r * 0.95 - (d.x - 0.35 * r) * 0.2), far = d.x / (r * 2.2 + 2.2);
			if (far < 0.95) foam = max(foam, 1.0 - arm / (0.2 * (1.0 - far)) - far * 0.5 - (torn > 0.55 - 0.1 * far ? 0.0 : 0.8 * far));
			if (abs(d.y) < r * 0.8 && far < 0.7) foam = max(foam, noise(vec2(d.x * 1.8 - t * 3.0, d.y * 3.0)) - 0.2 - far * 0.6);
		}
	}
	vec3 c = vec3(0.062, 0.196, 0.196);
	if (noise(vec2((u - t * 5.0) * 0.16, bent * 0.8 + seed)) > 0.62) c = vec3(0.048, 0.16, 0.172);
	// THE TONGUES: long, smooth, thin at both ends
	for (int k = 0; k < 3; k++) {
		float K = float(k), L = 9.0 + 4.0 * h2(vec2(K, seed)), x = u - t * (7.6 + 1.2 * K) + 40.0 * h2(vec2(K + 3.0, seed)), n = floor(x / L), f = x / L - n;
		if (h2(vec2(n + K * 7.0, seed + 1.0)) < 0.34) continue;
		float mid = 0.55 + 0.95 * K + 0.5 * (h2(vec2(n, seed + K)) - 0.5) + 0.3 * sin(u * 0.55 + seed + K * 2.0 - t * 1.6) + 0.12 * sin(u * 1.3 + seed * 2.0 - t * 3.0);
		float wide = (0.19 + 0.2 * h2(vec2(n + 9.0, seed + K))) * pow(sin(f * 3.14159), 0.7), e = abs(bent - mid);
		if (e < wide) c = e < wide * 0.4 && f > 0.35 && f < 0.93 && wide > 0.24 ? vec3(0.225, 0.47, 0.35) : vec3(0.125, 0.33, 0.28);
	}
	// HONEY: in each stretch of the lane at most one gleam, and only where a lamp's light lies there
	{
		float cell = floor(u / 2.4), cu = (cell + 0.4 + 0.2 * h2(vec2(cell, seed + 11.0))) * 2.4, cv = 0.6 + 1.8 * h2(vec2(cell, seed + 12.0));
		vec2 C = vec2(from + cu, lane[l].x + cv);
		if (warm_at(C) > 0.17 && h2(vec2(cell, seed + 13.0)) > 0.25) {
			vec2 o = vec2((w.x - w.y - C.x + C.y) * 32.0, (w.x + w.y - C.x - C.y) * 16.0);
			float row = floor((o.y + 17.0) / 5.0), beat = floor(t * 9.0);
			if (row >= 0.0 && row < 7.0 && mod(o.y + 17.0, 5.0) < 2.0) {
				float half_w = (10.0 - 1.9 * abs(row - 2.5)) * (0.55 + 0.6 * h2(vec2(row + beat * 3.0, cell + seed))), off = (h2(vec2(row, beat + cell + seed)) - 0.5) * 7.0;
				if (abs(o.x - off) < half_w) c = row > 0.5 && row < 4.5 && abs(o.x - off) < half_w * 0.6 ? vec3(1.0, 0.84, 0.5) : vec3(0.85, 0.55, 0.25);
			}
		}
	}
	// (rests of foam, few, slower than the tongues: a bent thread here and there)
	float th = noise(vec2(run2 * 0.5, bent * 1.1 + seed)), some = noise(vec2(run2 * 0.32 + 20.0, bent * 0.55 + seed));
	if (some > 0.64 && abs(th - 0.5) < 0.6 * abs(th - noise(vec2(run2 * 0.5 + 0.03, bent * 1.1 + 0.09 + seed)))) c = vec3(0.486, 0.675, 0.471);
	// (white and broken for a breath where its head has just gone over; at the gate it leaps from)
	float past = t - u / 80.0;
	foam = max(foam, noise(vec2((u - t * 14.0) * 0.7, bent * 3.0 + seed)) + 0.3 - past * 2.0);
	foam = max(foam, 1.0 - u / (0.35 + 0.5 * noise(vec2(v * 3.0, t * 5.0 + seed))));
	if (side < 0.05 && noise(vec2(run2 * 0.6, seed + 3.0)) > 0.6) foam = max(foam, 0.5);
	if (foam > 0.72) c = vec3(0.925, 0.941, 0.808);
	else if (foam > 0.5) c = vec3(0.722, 0.816, 0.604);
	else if (foam > 0.34) c = vec3(0.298, 0.533, 0.384);
	return vec4(c, 1.0);
}
void fragment() { COLOR = water(UV, me); }
"""
	m.set_shader_parameter("ground", _floor_tex)
	m.set_shader_parameter("size", Vector2(_floor.get_size()))
	m.set_shader_parameter("runs", float(RK.FLOOD["runs"]))
	m.set_shader_parameter("drain", float(RK.FLOOD["drain"]))
	m.set_shader_parameter("wet", WET)
	return m


## THE HEAD of it, seen from before: painted on the upright sheet that stands across the lane where the front is.
func _head_mat() -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = """
shader_type canvas_item;
render_mode unshaded;
// (COLOR: which lane; how high it stands, 1 its whole height; UV: how far across the lane, how high, tiles)
varying flat vec4 told;
uniform float t = 0.0;
""" + NOISE + """
void vertex() { told = COLOR; }
void fragment() {
	float seed = floor(told.r * 8.0 + 0.5) * 9.7, y = UV.x, z = UV.y, up = told.g * 1.6;
	// (its middle ahead of its sides, and torn)
	float o = 0.3 * sin(clamp(y / 3.0, 0.0, 1.0) * 3.14159) - 0.2 + 0.3 * (noise(vec2(y * 1.3 + seed, t * 5.0)) - 0.5);
	y += o; z += 0.816 * o;
	if (y < 0.0 || y > 3.0) discard;
	float ends = min(1.0, min(y, 3.0 - y) / 0.5);
	float H = (0.4 + 0.16 * (noise(vec2(y * 1.7 + seed, t * 6.0)) - 0.4)) * up * sqrt(ends);
	float rag = noise(vec2(y * 6.0 + seed, t * 9.0));
	if (z > H - 0.05 * rag || z < -0.05 - 0.12 * rag) discard;
	// (the lip, its fingers hanging into the hollow)
	float lip = H * (0.66 - 0.34 * smoothstep(0.35, 0.9, noise(vec2(y * 4.2 + seed, floor(t * 15.0) * 0.7))));
	vec3 c = vec3(0.036, 0.098, 0.13);
	if (abs(noise(vec2(y * 2.4 + seed, z * 3.0 - t * 4.0)) - 0.5) < 0.05) c = vec3(0.11, 0.298, 0.267);
	if (z < H * 0.14) c = rag > 0.45 ? vec3(0.722, 0.816, 0.604) : vec3(0.298, 0.533, 0.384);
	if (z > lip) c = z > lip + 0.05 ? vec3(0.965, 0.965, 0.86) : vec3(0.56, 0.72, 0.54);
	COLOR = vec4(c, 1.0);
}
"""
	return m


## Its clock: the peril's while there is one; and after it, till the floor is dry.
func _flood_goes(dt: float) -> void:
	var dries := float(RK.SLUICES["burst"]) + float(RK.FLOOD["runs"]) + float(RK.FLOOD["drain"]) + 0.2 + WET
	if _sluice != null:
		_ft = float(_sluice["t"])
		_fc = RK.cistern_of_peril(_sluice)
	elif _ft >= 0.0:
		# (he fell while it ran: the gates shut at once)
		_ft = maxf(_ft + dt, float(RK.SLUICES["burst"]) + float(RK.FLOOD["runs"])) if _ft > float(RK.SLUICES["burst"]) else -1.0
		if _ft > dries:
			_ft = -1.0
	_flood.visible = _ft > float(RK.SLUICES["burst"])
	if _flood.visible:
		_flood.queue_redraw()
	# (the head: from the gates to the far wall, and there it breaks)
	var L := RK.lanes_for(_fc["across"]) if not _fc.is_empty() else []
	for n in _heads.size():
		var on := false
		var i := n / HEAD
		if _flood.visible and i < L.size():
			var s := _ft - float(RK.SLUICES["burst"]) - i * float(RK.FLOOD["stagger"])
			var end := 2.0 * float(_fc["half"]) / float(RK.FLOOD["front"])
			on = s > 0.0 and s < end + 0.42
			if on:
				var x := float(_fc["x"]) - float(_fc["half"]) + minf(2.0 * float(_fc["half"]) - 0.1, float(RK.FLOOD["front"]) * s)
				var y := float(_fc["y"]) + float(L[i]["y"]) - float(L[i]["half"]) + 3.0 * (n % HEAD + 0.5) / HEAD
				_heads[n].position = Iso.to_screen(x, y).round()
				# (it heaps up on the wall, half as high again, and falls)
				var w := (s - end) / 0.42
				_heads[n].set_meta("up", minf(1.0, 0.5 + s * 8.0) if w < 0.0 else (1.0 + 0.6 * sin(minf(1.0, w * 2.4) * PI * 0.5)) * (1.0 - w * w))
				_heads[n].queue_redraw()
		_heads[n].visible = on
	if _ft >= 0.0:
		_head_paint.set_shader_parameter("t", _ft)


func _draw_head(n: int) -> void:
	var a := float(n % HEAD) / HEAD * 3.0
	var b := a + 3.0 / HEAD
	# (the first and the last a little over the lane's sides, for the wave's bent front)
	a -= 0.5 if n % HEAD == 0 else 0.0
	b += 0.5 if n % HEAD == HEAD - 1 else 0.0
	var mid := 3.0 * (n % HEAD + 0.5) / HEAD
	var P := PackedVector2Array([Vector2(a, -0.6), Vector2(b, -0.6), Vector2(b, 1.1), Vector2(a, 1.1)])
	var at := PackedVector2Array()
	for q in P:
		at.append(Vector2(-(q.x - mid) * 32.0, (q.x - mid) * 16.0 - q.y * ZPX))
	var c := Color(float(n / HEAD) / 8.0, minf(1.0, float(_heads[n].get_meta("up", 1.0)) / 1.6), 0)
	_heads[n].draw_polygon(at, PackedColorArray([c, c, c, c]), P, null)


func _draw_flood() -> void:
	if _ft < 0.0 or _fc.is_empty():
		return
	var L := RK.lanes_for(_fc["across"])
	var long := 2.0 * float(_fc["half"])
	var x0 := float(_fc["x"]) - float(_fc["half"])
	var told := PackedVector4Array()
	for i in 5:
		if i >= L.size():
			told.append(Vector4.ZERO)
			continue
		var y0 := float(_fc["y"]) + float(L[i]["y"]) - float(L[i]["half"])
		var s := _ft - float(RK.SLUICES["burst"]) - i * float(RK.FLOOD["stagger"])
		var front := minf(long, float(RK.FLOOD["front"]) * s)
		told.append(Vector4(y0, s, front, 0))
		if s <= 0.0:
			continue
		var P := PackedVector2Array([Vector2(x0, y0 - 0.8), Vector2(x0 + front, y0 - 0.8), Vector2(x0 + front, y0 + 3.8), Vector2(x0, y0 + 3.8)])
		var c := Color(i / 8.0, 0, 0)
		var at := PackedVector2Array()
		for q in P:
			at.append(Iso.to_screen(q.x, q.y))
		_flood.draw_polygon(at, PackedColorArray([c, c, c, c]), P, null)
	var m: ShaderMaterial = _flood.material
	m.set_shader_parameter("lane", told)
	m.set_shader_parameter("from", x0)
	m.set_shader_parameter("len", long)
	var his := Vector3.ZERO
	if _boss != null and is_instance_valid(_boss) and not _boss.dead and _boss._sprite.visible:
		his = Vector3(_boss.world.x, _boss.world.y, 1.3 if _giant else 0.9)
	m.set_shader_parameter("stands", PackedVector3Array([Vector3(hero.world.x, hero.world.y, 0.3), his, Vector3(x0 + 16.6, float(_fc["y"]) - float(_fc["across"]) / 2.0 + 3.5, 0.6)]))


## Spray: a few drops thrown ahead of its head; and where it strikes what stands in it.
func _draw_spray() -> void:
	if _ft < float(RK.SLUICES["burst"]) or _fc.is_empty():
		return
	for n in _heads.size():
		if not _heads[n].visible:
			continue
		for i in 3:
			var r := _rand(n * 3 + i, 71)
			var u := fposmod(_ft * (4.0 + 2.0 * r) + _rand(n * 3 + i, 73), 1.0)
			var at: Vector2 = _heads[n].position + Vector2((r - 0.5) * 32.0 + u * 26.0, u * 13.0 - 15.0 - 40.0 * (0.4 + r) * u * (1.0 - u))
			var b := 2.0 if i else 3.0
			_air.draw_rect(Rect2(at.round(), Vector2(b, b)), Color(0.965, 0.965, 0.86))
	var L := RK.lanes_for(_fc["across"])
	var S: Array = [[hero.world, 0.3, 14, 30.0]]
	if _boss != null and is_instance_valid(_boss) and not _boss.dead and _boss._sprite.visible:
		S.append([_boss.world, 1.2 if _giant else 0.8, 22, 40.0])
	var n := 0
	for e in S:
		n += 1
		var w: Vector2 = e[0]
		var q := RK.in_cistern(_fc, w.x, w.y)
		if not RK.flooded(q.x, q.y, _ft, _fc["half"], L):
			continue
		for i in int(e[2]):
			var r := _rand(i, 91 + n)
			var u := fposmod(_t * (1.5 + r) + _rand(i, 95 + n) * 7.0, 1.0)
			var a := (_rand(i, 97 + n) - 0.5) * PI
			# (from its near side, thrown up and back along the current)
			var o := Vector2(-cos(a), sin(a)) * float(e[1]) + Vector2(u * 0.9, 0)
			var at := Iso.to_screen(w.x + o.x, w.y + o.y) - Vector2(0, float(e[3]) * (0.5 + r) * 4.0 * u * (1.0 - u))
			var s := 3.0 if i % 3 == 0 else 2.0
			_air.draw_rect(Rect2(at.round(), Vector2(s, s)), Color(0.93, 0.95, 0.82, 0.95) if i % 2 else Color(0.62, 0.78, 0.56, 0.9))


# --- the giant in this light ---

## HE IS PAINTED FOR THE OLD DARK, his fur pale under a veil that is no longer there. Here his one material is given this hall's light: his own
## colours lower and warmer, a warm edge toward the nearest jars, violet dark on the side away from them, in six steps. (His own shader comes back
## as this place goes.)
func _in_his_light() -> void:
	var M: ShaderMaterial = load("res://scripts/act2/ratking_ink.gd").paint()
	_ink = [M, M.shader]
	var sh := Shader.new()
	sh.code = """
shader_type canvas_item;
uniform sampler2D inks : filter_nearest;
// (on the screen, toward the light; how strong it is here)
uniform vec2 side = vec2(1.0, 0.0);
uniform float near = 0.5;
varying vec4 tint;
varying vec2 at;
void vertex() { tint = COLOR; at = VERTEX; }
void fragment() {
	int i = int(textureLod(TEXTURE, UV, 0.0).r * 255.0 + 0.5);
	if (i == 0) discard;
	vec3 c = texelFetch(inks, ivec2(i, 0), 0).rgb;
	float light = dot(c, vec3(0.3, 0.55, 0.15));
	// (which side of him: his middle is some fifty dots over his feet)
	float k = dot((at + vec2(0.0, 52.0)) / vec2(92.0, 66.0), normalize(side + vec2(0.0, -0.35)));
	// (what stands out on him takes the light first, what lies in the folds the dark: so no line goes through him)
	k = k * 0.62 + (light - 0.4) * 0.95;
	float s = floor(clamp(k + 0.5, 0.0, 0.999) * 6.0) / 5.0;
	vec3 low = c * vec3(0.5, 0.41, 0.52) + vec3(0.022, 0.012, 0.035);
	vec3 lit = c * mix(vec3(0.86, 0.74, 0.66), vec3(1.0, 0.82, 0.66), near);
	vec3 o = mix(low, lit, s);
	// (the edge itself: where toward the light there is no more of him)
	vec2 px = TEXTURE_PIXEL_SIZE * normalize(side + vec2(0.0, -0.5));
	if (textureLod(TEXTURE, UV + px * 3.0, 0.0).r < 0.002) o = mix(c * vec3(1.0, 0.8, 0.55), vec3(1.0, 0.72, 0.36), 0.55 * (0.5 + 0.5 * near));
	// (what burns in him, his eyes and the light between his teeth, keeps its own colour)
	if (max(c.r, max(c.g, c.b)) > 0.9 && max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)) > 0.35) o = c;
	COLOR = vec4(o, 1.0) * tint;
}
"""
	M.shader = sh


func _exit_tree() -> void:
	RP.water_elsewhere = false
	if _ink != null:
		_ink[0].shader = _ink[1]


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

const PERIOD := 768
const HIGH := 36
const FRAMES := 4
## (a rat's own picture: how wide and high its cell is; six stances: four of the run, looking down over the edge, looking up at him; three sizes)
const CELL := Vector2i(64, 40)
const SIZES := [0.78, 1.0, 1.24]
const RATS := HERE + "rats.solid"
## (each colour: its dark edge, its back, the honey on it, its tail and feet, its eye)
const FUR := [Color("#160b14"), Color("#54332d"), Color("#93603e"), Color("#b8806c"), Color("#ffe6a4")]
const FUR_BACK := [Color("#120a13"), Color("#382229"), Color("#4d302f"), Color("#74504e"), Color("#d8a060")]


## A RAT, forty-four dots long, in stance `f`; what of it is at (x, y): 0 nothing, 1 to 5.
static func _cap(p: Vector2, a: Vector2, b: Vector2, ra: float, rb: float) -> float:
	var t := clampf((p - a).dot(b - a) / maxf(0.01, (b - a).length_squared()), 0.0, 1.0)
	return p.distance_to(a.lerp(b, t)) - lerpf(ra, rb, t)


static func _rat_body(p: Vector2, hump: float, nose: Vector2) -> float:
	return minf(minf(_cap(p, Vector2(14, 15), Vector2(21, 13.0 - hump), 6.4, 6.2), _cap(p, Vector2(21, 13.0 - hump), Vector2(28, 14.5), 6.2, 4.9)), minf(_cap(p, Vector2(28, 14.5), Vector2(33, 14.5), 4.6, 3.9), _cap(p, Vector2(33, 14.0), nose, 3.9, 1.2)))


static func _rat_at(x: float, y: float, f: int) -> int:
	var st: float = [0.0, 0.55, 1.0, 0.5, 0.35, 0.2][f]
	var nose: Vector2 = [Vector2(41, 16.5), Vector2(41, 16.5), Vector2(41, 16.5), Vector2(41, 16.5), Vector2(39, 22.5), Vector2(40.5, 9.0)][f]
	var eye: Vector2 = Vector2(33, 14).lerp(nose, 0.46) + Vector2(0, -1.4)
	var ear_at := Vector2(32.5, 9.6)
	var p := Vector2(x, y)
	var hump := (1.0 - st) * 3.0
	if p.distance_to(eye) < 1.1:
		return 5
	var d := minf(_rat_body(p, hump, nose), p.distance_to(ear_at) - 2.5)
	if d < 0.0:
		if p.distance_to(ear_at) < 1.3:
			return 4
		if _rat_body(Vector2(x, y - 2.6), hump, nose) > 0.0:
			return 3
		return 1 if y > 18.0 else 2
	# (its tail, that streams behind it; its feet, thrown out or drawn in)
	var tail := minf(_cap(p, Vector2(9, 15), Vector2(3, 12.0 + 3.0 * st), 1.3, 0.9), _cap(p, Vector2(3, 12.0 + 3.0 * st), Vector2(-4, 14.0 - 4.0 * st), 0.9, 0.5))
	var hind := Vector2(19.0 - 13.0 * st, 25) if f < 4 else Vector2(16, 25)
	var fore := Vector2(24.0 + 12.0 * st, 24.5) if f < 4 else Vector2(29, 25)
	var legs := minf(_cap(p, Vector2(14, 19), hind, 1.8, 1.0), _cap(p, Vector2(28, 18), fore, 1.5, 0.9))
	legs = minf(legs, _cap(p, Vector2(16, 19), hind + Vector2(4, 0), 1.6, 0.9))
	if minf(tail, legs) < 0.0:
		return 4
	return 1 if minf(d, minf(tail, legs)) < 1.1 else 0


## THE RATS' PICTURES MADE, once, into RATS (check_undercity.gd --part=rats): the strip that slides, and each stance in each size.
static func bake_rats(path: String) -> void:
	var one := {}
	var sheet := Image.create(CELL.x * 6, CELL.y * 3, false, Image.FORMAT_RGBA8)
	for z in 3:
		for f in 6:
			var R := PackedByteArray()
			R.resize(CELL.x * CELL.y)
			for y in CELL.y:
				for x in CELL.x:
					var c := _rat_at((x - 6.0) / SIZES[z] - 5.0, 27.0 - (CELL.y - 2 - y) / float(SIZES[z]), f)
					R[y * CELL.x + x] = c
					if c > 0:
						sheet.set_pixel(f * CELL.x + x, z * CELL.y + y, FUR[c - 1])
			one[z * 6 + f] = R
	var strip := Image.create(PERIOD, HIGH * FRAMES * 2, false, Image.FORMAT_RGBA8)
	for r in 2:
		var pal: Array = FUR if r == 1 else FUR_BACK
		var x := 0
		var n := 0
		while x < PERIOD - 44:
			# (small ones, middling ones, now and then a great one; two or three close, then a gap)
			var q := _rand(n, 71 + r)
			var z := 0 if q < 0.36 else 1 if q < 0.8 else 2
			var up := int(_rand(n, 31 + r) * 3.0)
			var own := int(_rand(n, 33 + r) * 4.0)
			for f in FRAMES:
				var P: PackedByteArray = one[z * 6 + (f + own) % 4]
				for y in HIGH:
					var from := y + CELL.y - HIGH + up
					if from >= CELL.y:
						continue
					for a in CELL.x:
						var c := P[from * CELL.x + a]
						if c > 0:
							strip.set_pixel(posmod(x + a, PERIOD), (r * FRAMES + f) * HIGH + y, pal[c - 1])
			x += int(34.0 * SIZES[z]) + int(_rand(n, 35 + r) * 14.0) + (int(26.0 + 46.0 * _rand(n, 37 + r)) if _rand(n, 36 + r) < 0.3 else 0)
			n += 1
	var out := FileAccess.open(path, FileAccess.WRITE)
	for i in [strip, sheet]:
		var b: PackedByteArray = i.save_webp_to_buffer(false)
		out.store_32(b.size())
		out.store_buffer(b)


## Its strip: FRAMES pictures one under another, each two rows of rats laid end to end, the nearer over the further.
func _rat_mat() -> ShaderMaterial:
	if not FileAccess.file_exists(RATS) or FileAccess.get_file_as_bytes(RATS).is_empty():
		bake_rats(RATS)
	var from := FileAccess.open(RATS, FileAccess.READ)
	var i := Image.new()
	i.load_webp_from_buffer(from.get_buffer(from.get_32()))
	var one := Image.new()
	one.load_webp_from_buffer(from.get_buffer(from.get_32()))
	_stances = ImageTexture.create_from_image(one)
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
	# (as soon as his own pictures are in hand: in his entrance already)
	if _giant and _ink == null and _boss != null and is_instance_valid(_boss) and _boss.art.has_method("pic"):
		_in_his_light()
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
		var c := Color(1.0 if way > 0 else 0.0, (int(r["rows"]) - 1) / 3.0 + 0.01, n / 255.0, (1.0 - _dry) * (0.7 + 0.1 * int(r["rows"])))
		_rats.draw_polygon(PackedVector2Array([A - h, B - h, B, A]), PackedColorArray([c, c, c, c]), PackedVector2Array([Vector2(0, HIGH - h.y), Vector2(long, HIGH - h.y), Vector2(long, HIGH), Vector2(0, HIGH)]), null)


## Rat of size `z` in stance `f`, its feet's middle at `at`, `along` the way its nose points on the screen (its length, its lean), kept between
## `lo` and `hi` across the screen.
func _rat_on(on: CanvasItem, z: int, f: int, at: Vector2, along: Vector2, lo := -INF, hi := INF) -> void:
	var s := signf(along.x) if along.x != 0.0 else 1.0
	var x0 := 0.0
	var x1 := float(CELL.x)
	if s > 0.0:
		x0 = clampf(lo - at.x + 32.0, 0.0, 64.0)
		x1 = clampf(hi - at.x + 32.0, 0.0, 64.0)
	else:
		x0 = clampf(32.0 - (hi - at.x), 0.0, 64.0)
		x1 = clampf(32.0 - (lo - at.x), 0.0, 64.0)
	if x1 - x0 < 2.0:
		return
	on.draw_set_transform_matrix(Transform2D(along, Vector2(0, 1), at.round()))
	on.draw_texture_rect_region(_stances, Rect2(x0 - 32.0, 1.0 - CELL.y, x1 - x0, CELL.y), Rect2(f * CELL.x + x0, z * CELL.y, x1 - x0, CELL.y))
	on.draw_set_transform_matrix(Transform2D.IDENTITY)


## THOSE THAT STOP: now and then one runs along the very edge, stops, looks down at who goes there, and runs on.
func _draw_stops() -> void:
	if _dry > 0.1:
		return
	var mid := _mid()
	var see := Rect2(mid - Vector2(760, 420), Vector2(1520, 840))
	var n := 0
	for r in head["more"]["river"]:
		n += 1
		var fy: bool = str(r["face"]) == "y"
		var p := float(r["p"]) + 0.4
		var A: Vector2 = Iso.to_screen(float(r["a"]) + 0.34, p) if fy else Iso.to_screen(p, float(r["b"]) - 0.34)
		var B: Vector2 = Iso.to_screen(float(r["b"]) - 0.34, p) if fy else Iso.to_screen(p, float(r["a"]) + 0.34)
		var up := Vector2(0, (float(r["z"]) + 0.06) * ZPX)
		A -= up
		B -= up
		if not see.intersects(Rect2(Vector2(A.x, minf(A.y, B.y) - 60), Vector2(B.x - A.x, absf(A.y - B.y) + 80))):
			continue
		var long := B.x - A.x
		var way := float(r["way"]) if fy else -float(r["way"])
		for q in 2:
			var own := _rand(n * 7 + q, 81)
			var runs := long / 190.0
			var turn := runs + 7.0 + 5.0 * own
			var t := _t + own * 40.0
			var k := int(t / turn)
			t = fposmod(t, turn)
			var stop := long * (0.2 + 0.6 * _rand(k * 13 + n + q * 5, 82))
			var stays := 2.2 + 1.6 * _rand(k * 13 + n, 83)
			var at := t * 190.0
			var f := int(_t * 13.0) % 4
			if at > stop:
				at = maxf(stop, (t - stays) * 190.0)
				if at <= stop:
					f = 4
			if at > long:
				continue
			var x := at if way > 0.0 else long - at
			_rat_on(_stops, 1 + (k + q) % 2, f, A + (B - A) * (x / long), Vector2(way, way * (B.y - A.y) / long), A.x, B.x)


## ONE THAT FALLS OFF, where he walks near the wall and nobody is after him: down, by his feet; it looks at him; and up the wall again.
func _faller(dt: float) -> void:
	if _fall.is_empty():
		_fall_in -= dt
		if _fall_in > 0.0 or _dry > 0.0 or hero._cam == null or hero._cam.zoom != Vector2.ONE:
			return
		_fall_in = 1.0
		if monsters != null:
			for m in monsters.list:
				if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(hero.world) < 11.0:
					return
		for r in head["more"]["river"]:
			var fy: bool = str(r["face"]) == "y"
			var u: float = hero.world.x if fy else hero.world.y
			var w: float = (hero.world.y if fy else hero.world.x) - float(r["p"])
			if u < float(r["a"]) + 1.5 or u > float(r["b"]) - 1.5 or w < 0.4 or w > 3.6:
				continue
			var to: Vector2 = hero.world + (Vector2(1.35 * float(r["way"]), -0.45) if fy else Vector2(-0.45, 1.35 * float(r["way"])))
			var i := int(to.y) * int(main.map.w) + int(to.x)
			if to.x < 1.0 or to.y < 1.0 or i >= main.map.walk.size() or main.map.walk[i] != 1:
				continue
			var foot := Vector2(to.x, float(r["p"]) + 0.12) if fy else Vector2(float(r["p"]) + 0.12, to.y)
			# (nothing but floor between the place it lands on and the wall)
			var j := int((to.y + foot.y) / 2.0) * int(main.map.w) + int((to.x + foot.x) / 2.0)
			if main.map.walk[j] != 1:
				continue
			_fall = {"t": 0.0, "to": to, "foot": foot, "z": float(r["z"]), "cried": false}
			_fall_in = 16.0 + 14.0 * _rand(int(_t * 10.0), 84)
			break
		return
	_fall["t"] += dt
	var run: float = (_fall["to"] as Vector2).distance_to(_fall["foot"]) / 5.5
	if _fall["t"] > 0.5 and not _fall["cried"]:
		_fall["cried"] = true
		if main.sfx != null:
			main.sfx.play("rat_aggro", -20.0)
	if _fall["t"] > 2.0 + run + 0.55:
		_fall = {}
		_fell.visible = false
		return
	var t: float = _fall["t"]
	var w: Vector2 = _fall["to"]
	if t < 0.5:
		w = (_fall["foot"] as Vector2).lerp(w, t / 0.5)
	elif t > 2.0:
		w = w.lerp(_fall["foot"], minf(1.0, (t - 2.0) / maxf(0.01, run)))
	_fall["w"] = w
	_fell.visible = true
	_fell.position = Iso.to_screen(w.x, w.y).round()
	_fell.queue_redraw()


func _draw_fell() -> void:
	if _fall.is_empty() or not _fall.has("w"):
		return
	var t: float = _fall["t"]
	var run: float = (_fall["to"] as Vector2).distance_to(_fall["foot"]) / 5.5
	if t < 0.5:
		# (it turns over once as it falls)
		var z := float(_fall["z"]) * (1.0 - (t / 0.5) * (t / 0.5))
		var a := roundf(t / 0.5 * 8.0) / 8.0 * TAU
		_fell.draw_set_transform_matrix(Transform2D(a, Vector2(0, -z * ZPX - 14.0).round()))
		_fell.draw_texture_rect_region(_stances, Rect2(-32, -26, CELL.x, CELL.y), Rect2(2 * CELL.x, CELL.y, CELL.x, CELL.y))
		_fell.draw_set_transform_matrix(Transform2D.IDENTITY)
	elif t < 2.0:
		var to: float = Iso.to_screen(hero.world.x, hero.world.y).x - _fell.position.x
		_rat_on(_fell, 1, 5, Vector2(0, 2.0 - 6.0 * maxf(0.0, sin((t - 0.5) * 12.0)) * maxf(0.0, 1.0 - (t - 0.5) * 3.0)), Vector2(1.0 if to >= 0.0 else -1.0, 0.0))
	elif t < 2.0 + run:
		var d: float = (Iso.to_screen(_fall["foot"].x, _fall["foot"].y) - Iso.to_screen(_fall["to"].x, _fall["to"].y)).x
		_rat_on(_fell, 1, int(t * 13.0) % 4, Vector2(0, 2), Vector2(1.0 if d >= 0.0 else -1.0, 0.0))
	else:
		# (straight up the brick)
		var z := float(_fall["z"]) * minf(1.0, (t - 2.0 - run) / 0.5)
		_fell.draw_set_transform_matrix(Transform2D(-PI / 2.0, Vector2(8, -z * ZPX - 6.0).round()))
		_fell.draw_texture_rect_region(_stances, Rect2(-32, -26, CELL.x, CELL.y), Rect2((int(t * 13.0) % 4) * CELL.x, CELL.y, CELL.x, CELL.y))
		_fell.draw_set_transform_matrix(Transform2D.IDENTITY)


# --- the voices ---

## THE NEAREST SIX TURN TO HIM as he goes by: they grow brighter, and die down behind him; and very low, now and then, one is heard.
func _turn_to(dt: float) -> void:
	var at := Iso.to_screen(hero.world.x, hero.world.y) - Vector2(0, 24)
	var near: Array = []
	if _home < 0.0:
		for cy in range(floori((at.y - 210.0) / 512.0), floori((at.y + 210.0) / 512.0) + 1):
			for cx in range(floori((at.x - 210.0) / 512.0), floori((at.x + 210.0) / 512.0) + 1):
				for j in _jars.get(Vector2i(cx, cy), []):
					if j[2] == 0:
						var d: float = at.distance_squared_to(j[0])
						if d < 44100.0:
							near.append([d, j[0]])
		near.sort_custom(func(a, b): return a[0] < b[0])
		near.resize(mini(6, near.size()))
	var on := {}
	for n in near:
		on[n[1]] = true
		if not _turned.has(n[1]):
			_turned[n[1]] = 0.0
	for k in _turned.keys():
		_turned[k] = move_toward(_turned[k], 1.0 if on.has(k) else 0.0, dt / (0.35 if on.has(k) else 1.3))
		if _turned[k] <= 0.0:
			_turned.erase(k)
	_murmur_in -= dt
	if _murmur_in <= 0.0 and near.size() >= 4 and hero.alive and not (_boss != null and is_instance_valid(_boss) and not _boss.waits and not _boss.dead):
		_murmur_in = 9.0 + 7.0 * _rand(int(_t * 10.0), 85)
		_murmur.stream = load("res://assets/sound/censor_whisper_%s.ogg" % ["a", "b", "c"][int(_t) % 3])
		_murmur.pitch_scale = 0.86 + 0.2 * _rand(int(_t * 10.0), 86)
		_murmur.play()


## HE IS DEAD: the voices go home. From the jars nearest his hall outward, one after another, the light goes up out of the glass and is gone.
const HOME_ONE := 0.045
const HOME_UP := 3.4
func _go_home(dt: float) -> void:
	if _home >= 0.0:
		_home += dt
		return
	if _boss == null or not is_instance_valid(_boss):
		return
	if not _boss.dead:
		_lived = true
	elif _lived:
		_home = 0.0
		var at: Vector2 = Iso.to_screen(_boss.world.x, _boss.world.y)
		for c in _jars:
			for j in _jars[c]:
				if at.distance_squared_to(j[0]) < 1210000.0:
					_homing.append(j[0])
		_homing.sort_custom(func(a, b): return at.distance_squared_to(a) < at.distance_squared_to(b))
		for i in _homing.size():
			_gone[_homing[i]] = 2.2 + i * HOME_ONE


func _draw_home(see: Rect2) -> void:
	for at in _homing:
		var t: float = _home - float(_gone[at])
		if t < 0.0 or not see.grow(260.0).has_point(at):
			continue
		# (the glass it leaves, dark)
		_air.draw_rect(Rect2(at - Vector2(5, 8), Vector2(10, 15)), Color(0.09, 0.17, 0.18, 0.82 * minf(1.0, t * 2.0)))
		if t > HOME_UP:
			continue
		var u := t / HOME_UP
		for q in 9:
			var v := u - q * 0.028
			if v < 0.0:
				break
			var up := 300.0 * v * v + 70.0 * v
			var x := sin(v * 9.0 + at.x) * 13.0 * v
			var s := 10.0 if q == 0 else 6.0 if q < 3 else 4.0 if q < 6 else 2.0
			if q == 0:
				_air.draw_rect(Rect2(((at + Vector2(x, -up)) / 2.0).round() * 2.0 - Vector2(8, 10), Vector2(16, 20)), Color(1.0, 0.72, 0.3, 0.3 * (1.0 - u * u)))
			_air.draw_rect(Rect2(((at + Vector2(x, -up) - Vector2(s, s) / 2.0) / 2.0).round() * 2.0, Vector2(s, s)), Color(1.0, 0.95 - 0.04 * q, 0.72 - 0.05 * q, (1.0 - u * u) * (1.0 - 0.1 * q)))


# --- the light on whoever moves ---

func _lights_near(w: Vector2) -> Array:
	var c := Vector2i((w / 8.0).floor())
	if not _lights_by.has(c):
		var out: Array = []
		for l in head["more"]["rowsOf"]:
			var a := Vector2(l[0], l[1])
			var b := Vector2(l[2], l[3])
			var m := (Vector2(c) + Vector2(0.5, 0.5)) * 8.0
			if Geometry2D.get_closest_point_to_segment(m, a, b).distance_to(m) < 13.0:
				out.append([a, b, float(l[4]), float(l[5])])
		_lights_by[c] = out
	return _lights_by[c]


func _light_one(m, dt: float, seen: Dictionary) -> void:
	var spr: Sprite2D = m._sprite
	if spr == null or not spr.visible or spr.texture == null:
		return
	var id: int = m.get_instance_id()
	seen[id] = true
	var here := at_floor(m.world)
	var want: Color = in_shade.lerp(in_light, clampf(here.g * 1.3, 0.0, 1.0)) * (1.0 if m == hero else 1.12)
	# (THE GIANT, act2/ratking.gd RATKING_GIANT, has this hall's light in his own material: _in_his_light)
	if m == _boss and _giant and spr.material != null:
		want = Color(1.06, 1.02, 1.04)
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
	if m == _boss and _ink != null and best > 0.0:
		var to_it := (Iso.to_screen(from.x, from.y) - Iso.to_screen(m.world.x, m.world.y)).normalized()
		_side = _side.lerp(to_it, minf(1.0, dt * 3.0))
		_ink[0].set_shader_parameter("side", _side)
		_ink[0].set_shader_parameter("near", clampf(best * 1.6, 0.0, 1.0))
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
			s.self_modulate = Color(0.5, 1, 1)
			s.transform = _laid(foot + Vector2(0, 2.0 * sunk), true, m.world) * home
			continue
		var away: Vector2 = m.world - from
		var d := maxf(0.4, away.length())
		var long := clampf(d / maxf(0.6, high), 0.5, 1.9)
		var to := Iso.to_screen(away.x / d * long, away.y / d * long) / ZPX
		var side := Iso.to_screen(-away.y / d, away.x / d).normalized() * 0.55
		if side.x < 0.0:
			side = -side
		s.self_modulate = Color(0.5, clampf(best * 1.1, 0.0, 0.7), 1)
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
	var me := Iso.to_screen(hero.world.x, hero.world.y)
	if _home >= 0.0:
		_draw_home(see)
	# THE GRAIN IN EACH JAR goes round, slowly; every few breaths one of them speaks: it flares, and is quiet
	for cy in range(floori(see.position.y / 512.0), floori(see.end.y / 512.0) + 1):
		for cx in range(floori(see.position.x / 512.0), floori(see.end.x / 512.0) + 1):
			for j in _jars.get(Vector2i(cx, cy), []):
				if not see.has_point(j[0]) or (_home >= 0.0 and _home > float(_gone.get(j[0], INF))):
					continue
				# (not over him, where he stands before it)
				var off: Vector2 = j[0] - me
				if absf(off.x) < 16.0 and off.y < 4.0 and off.y > -66.0:
					continue
				if _turned.has(j[0]):
					var g: float = _turned[j[0]]
					_air.draw_rect(Rect2(j[0] - Vector2(6, 9), Vector2(12, 16)), Color(1.0, 0.74, 0.34, 0.34 * g))
					_air.draw_rect(Rect2(j[0] - Vector2(3, 6), Vector2(6, 11)), Color(1.0, 0.93, 0.66, 0.62 * g))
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
	_draw_spray()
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
