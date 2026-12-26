## THE WAY HOME, THE PORTAL RUN'S (portal_run.gd): home_way.gd, but what comes up is no ring of stones: the floor splits, bursts, and out of the break
## the portal's own light tears open, upright, as large as in the wheel in town (portal.gd, its pictures: assets/portal). He walks into it and it
## throws him home. The light he came by into a level is the same, tearing shut behind him.
extends "res://scripts/home_way.gd"

const Portal := preload("res://scripts/portal.gd")
## seconds from the boss's fall: it begins to tear open (the floor bursts at BURST); it stands open, his to walk into
const TEARS := 2.2
const STANDS := 3.1
## how high its middle is over the floor
const HIGH := 74.0

## Its picture's margin: what drips off it hangs there.
const ROOM := 30
const DOOR := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D well : filter_nearest;
uniform sampler2D inks : filter_nearest;
uniform ivec2 mouth = ivec2(110, 144);
uniform int room = 30;
uniform int cols = 10;
uniform int frame = 0;
uniform float open = 0.0;
uniform float hot = 0.0;    // (all of it white: as it tears open, as it has him)
uniform float t = 0.0;
vec3 ink(int n) { return texelFetch(inks, ivec2(clamp(n, 0, 15), 0), 0).rgb; }
float h1(float n) { return fract(sin(n * 78.233) * 43758.5453); }
// (its edge is broken, never still: bites and tongues of light, each with its own slow life; torn wide while it opens)
float edge(float a) {
	float k = a * 7.0, i = floor(k), f = fract(k);
	float s = floor(t * 7.0) / 7.0;
	float r = mix(h1(i) * 0.5 + 0.5 * sin(s * (0.7 + h1(i + 40.0)) + i), h1(i + 1.0) * 0.5 + 0.5 * sin(s * (0.7 + h1(i + 41.0)) + i + 1.0), smoothstep(0.2, 0.8, f));
	return 1.0 - 0.035 + 0.05 * r + 0.018 * (h1(floor(a * 23.0) + floor(t * 5.0)) - 0.5) + (1.0 - open) * 0.3 * (h1(floor(a * 9.0) + floor(t * 14.0) * 3.0) - 0.5);
}
void fragment() {
	ivec2 p = ivec2(floor(UV / TEXTURE_PIXEL_SIZE)) - ivec2(room);
	vec2 q = vec2(p) - vec2(mouth) * 0.5 + 0.5;
	// (a round thing that stands along the floor's one way: 32 dots across and 16 down to a tile, 39.2 up)
	float x = q.x / 32.0, R = 1.68;
	float z = (x * 16.0 - q.y) / 39.2;
	float far = length(vec2(x, z)) / R, a = atan(z, x) + 3.14159;
	float e = open * edge(a) - far;
	vec3 c = vec3(0.0);
	bool lies = open > 0.01 && e > 0.0;
	if (lies) {
		int n = p.x < 0 || p.y < 0 || p.x >= mouth.x || p.y >= mouth.y ? 0 : int(texelFetch(well, ivec2(frame % cols, frame / cols) * mouth + p, 0).r * 255.0 + 0.5);
		// (the white of it is widest at its lower left, as the wheel's; at its upper right there is none)
		float low = clamp(dot(vec2(x, z) / (R * far + 0.001), vec2(-0.72, -0.69)) * 0.5 + 0.5, 0.0, 1.0);
		float white = 0.015 + 0.075 * low * low + 0.03 * (h1(floor(a * 16.0) + floor(t * 4.0)) - 0.5) * low;
		c = e < white ? ink(8) : e < white + 0.055 ? ink(7) : ink(n == 0 ? 6 : n - 1);
		if (hot > 0.0 && far < hot * 1.2) c = ink(far < hot * 0.9 ? 8 : 7);
	} else if (open > 0.3 && abs(x) < R * open * 0.97) {
		// (what runs off its foot: threads of light, some with a drop at the end)
		float col = floor(q.x / 2.0), who = h1(col + 3.0);
		float foot = x * 16.0 + 39.2 * sqrt(max(0.0, R * R * open * open - x * x)) - 3.0;
		float run = who > 0.62 ? (4.0 + 20.0 * h1(col + 9.0)) * (0.55 + 0.45 * sin(t * (0.8 + h1(col)) + col)) * open : 1.0 + 3.0 * h1(col + 5.0);
		float d = q.y - foot;
		if (d >= -3.0 && d < run) { lies = true; c = ink(d > run - 3.0 && who > 0.62 ? 8 : d < run * 0.5 ? 8 : 7); }
		else if (who > 0.8) {
			// (and now and then one lets go)
			float fall = fract(t * (0.5 + 0.4 * h1(col + 11.0)) + who * 7.0) * 26.0;
			if (d >= run + fall && d < run + fall + 3.0 && fall < 20.0) { lies = true; c = ink(7); }
		}
	}
	if (!lies) discard;
	COLOR = vec4(c, 1.0);
}
"""
static var _shared := {}
static var _tex := {}

var _open := 0.0
var _hot := 0.0


static func _made() -> bool:
	if _tex.is_empty() and Portal.made("hall"):
		_shared = Portal._open(Portal.HOME + "shared.solid")
		# (a clean sheet of its size: which dots are light the light itself reckons, so that no dot of another picture stands round it)
		_tex["sheet"] = ImageTexture.create_from_image(Image.create(int(_shared["mouth"][0]) + 2 * ROOM, int(_shared["mouth"][1]) + 2 * ROOM, false, Image.FORMAT_R8))
		_tex["well"] = ImageTexture.create_from_image(Portal._image(_shared, _shared["by"]["well"]))
		_tex["inks"] = Portal._rows(_shared["inks"], 16)
	return not _tex.is_empty()


## The light over the floor's place `p` (its middle's foot), as deep as `d` among what stands.
func _door(p: Vector2, d: float) -> Sprite2D:
	_made()
	var s := Sprite2D.new()
	s.centered = false
	s.texture = _tex["sheet"]
	var W := int(_shared["mouth"][0])
	var H := int(_shared["mouth"][1])
	var corner := Vector2(-W / 2 - ROOM, -H / 2 - ROOM)
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = DOOR
	for k in ["well", "inks"]:
		m.set_shader_parameter(k, _tex[k])
	m.set_shader_parameter("mouth", Vector2i(W, H))
	m.set_shader_parameter("cols", int(_shared["cols"]))
	m.set_shader_parameter("room", ROOM)
	s.material = m
	_stands().add_child(s)
	s.position = Vector2(p.x, d * 16.0)
	s.offset = Vector2(corner.x, p.y - HIGH + corner.y - d * 16.0)
	_tell(s, 0.0, 0.0)
	return s


func _tell(s: Sprite2D, open: float, hot: float) -> void:
	var m: ShaderMaterial = s.material
	m.set_shader_parameter("open", open)
	m.set_shader_parameter("hot", hot)
	m.set_shader_parameter("t", _clock)
	m.set_shader_parameter("frame", posmod(int(_clock * 12.0), int(_shared["round"])))


## Its middle, on the screen's own dots (main.gd _into_light).
func light_at() -> Vector2:
	return _foot() - Vector2(0, HIGH)


## (it swallows him, as the wheel does)
func _hear(key: String, sound: String, db := 1.0, kick := 0.0) -> void:
	if key == "take" and takes != TAKE:
		sound = "pt_in"
	super(key, sound, db, kick)


func _lay() -> void:
	state = "coming"
	if main.Ahead.on(main):
		takes = CLOSE
	_tint = _floor_tint()
	var p := _foot()
	_n["cracks"] = _pic(_flat(), "cracks 1", true)
	_n["cracks"].position = p
	_n["broken"] = _pic(_flat(), "broken")
	_n["broken"].position = p
	_n["broken"].visible = false
	_n["broken"].modulate = _tint
	_n["pool"] = _pool(p, 330.0)
	_n["door"] = _door(p, at.x + at.y - 0.05)
	_reach = 0.95


func _rise(_dt: float) -> void:
	var p := _foot()
	if t < BURST:
		var k := clampf((t - SPLIT) / (BURST - SPLIT), 0.0, 1.0)
		_set_pic(_n["cracks"], "cracks %d" % clampi(1 + int(k * 6.0), 1, 6))
		_hear("quake", "slab_quake", 1.0)
		for i in 5:
			if k > 0.18 * i:
				_hear("tremble%d" % i, "", 0.0, 1.2 + i * 0.7)
		return
	if not _heard.has("burst"):
		_hear("burst", "golem_boulder", 1.0, 12.0)
		sfx.play("slam", 0.0)
		_through()
		_throw(p, 30, 1.7, 1.0)
	if t >= TEARS:
		_hear("tear", "pt_open", 1.0, 9.0)
		# (and his own word on it is over: it stands under his box)
		if main._speech != null and not main._speech.quip.is_empty():
			main._speech.quip["long"] = minf(float(main._speech.quip["long"]), float(main._speech.quip["t"]) + 0.3)
	var k := clampf((t - TEARS) / (STANDS - TEARS), 0.0, 1.0)
	# (it tears open past its size, and draws back into it)
	_open = clampf((1.0 - pow(1.0 - k, 2.6)) * (1.0 + 0.12 * sin(k * PI)), 0.0, 1.0)
	_hot = clampf(1.1 - k * 1.7, 0.0, 1.0) if t >= TEARS else 0.0
	if state == "coming" and t >= STANDS:
		state = "open"
		_say()


func _through() -> void:
	_n["cracks"].visible = false
	_n["broken"].visible = true
	_shut()


## Nothing of it stands in his way; what lies on the floor is put off it.
func _shut() -> void:
	for d in main.loot._drops:
		var q: Vector2 = d["at"]
		if q.distance_to(at) < 1.9:
			d["at"] = main._free_near(at + ((q - at).normalized() if q != at else Vector2(0.7, 0.7)) * 2.6)
			if is_instance_valid(d["node"]):
				d["node"].position = Iso.to_screen(d["at"].x, d["at"].y)


func already(where: Vector2) -> void:
	for k in ["tear"]:
		_heard[k] = true
	_open = 1.0
	super(where)


func _draw_light() -> void:
	var fl := clampf(_take_t / CLOSE, 0.0, 1.0) if _take_t >= 0.0 else 0.0
	# (white as it has him: not where one flies into it, portal_fall.gd)
	_tell(_n["door"], _open * (1.0 if fl < 1.0 else maxf(0.0, 1.0 - (_take_t - CLOSE) / 0.25)), maxf(_hot, fl if takes == TAKE else 0.0))
	var breath := 0.92 + 0.08 * sin(_clock * 2.6)
	var c := clampf((t - SPLIT) / (BURST - SPLIT), 0.0, 1.0)
	_n["pool"].modulate.a = _open * breath * (0.8 + 0.5 * maxf(_hot, fl)) if t >= TEARS else 0.5 * c + 0.08 * sin(_clock * 31.0) * c
	if look != null and at != Vector2.INF:
		var g := Iso.to_screen(at.x, at.y) / 2.0
		if t < TEARS:
			look.spot(g, 95.0, 0.9 * c)
		else:
			look.spot(g, 130.0, 0.95 * _open)
			look.spot(g - Vector2(0, 40), 90.0, 0.8 * _open)


# --- the light he came by

func arrive() -> void:
	_in_at = hero.world
	_in_t = 0.0
	var p: Vector2 = Iso.to_screen(_in_at.x, _in_at.y) - Vector2(0, map.lift_at(_in_at.x, _in_at.y))
	_in_beam = _door(p, _in_at.x + _in_at.y - 0.6)
	_in_pool = _pool(p, 230.0)
	_step_in(0.0)


func _step_in(dt: float) -> void:
	_in_t += dt
	var k := clampf(_in_t / ARRIVE, 0.0, 1.0)
	var left := 1.0 - k * k
	_tell(_in_beam, clampf(1.0 - pow(maxf(0.0, k - 0.25) / 0.75, 2.0), 0.0, 1.0), clampf(1.0 - _in_t / 0.45, 0.0, 1.0))
	_in_pool.modulate.a = left * 0.9
	if look != null:
		look.spot(Iso.to_screen(_in_at.x, _in_at.y) / 2.0, 120.0, 0.9 * left)
	if k >= 1.0:
		_in_t = -1.0
		_in_beam.queue_free()
		_in_pool.queue_free()


func _say() -> void:
	main.loot.say("The level is won. The way home is open.", Color("#7af8f0"))


func exit_labels() -> Array:
	return [{"at": at, "text": "HOME", "lift": 82.0}] if state == "open" else []
