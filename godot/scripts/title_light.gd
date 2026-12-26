## THE LIGHT OUT OF THE WHEEL (title_alive.gd begin), painted in the start screen's own small view, dot for dot with the rest of the picture.
##   It breaks out of the hub in broad uneven shafts, six tones from almost white to deep honey, torn by the dust that flies in it (BEHIND: under the
## wheel's stones, the name and the Warrior, who stand dark before it). Then the dust comes before them too, until there is nothing else (BEFORE).
##   There the game takes over. The view comes along (take): it hangs on the window itself, not in the game's scene, so that it stands while the
## game is built behind it, also when the scene is loaded anew (main.gd _begin_again). Once the game is there the dust tears open round the
## middle of the screen, the light goes out in the hub, the last streaks and leaves fly past, and all of it goes by itself. The sounds of the turning
## wheel are played from here for the same reason.
extends CanvasLayer

const Leafs := preload("res://scripts/title_leaf.gd")
const SIZE := Vector2(768, 512)
const HUB := Leafs.HUB
## WHEN, seconds after a game is begun: the first of it is seen in the hub; it breaks out of the wheel; it covers everything. How long it takes to
## open on the game.
const BEGINS := 0.62
const BREAKS := 0.85
const FULL := 1.24
const OPENS := 0.34
## Its six tones, from the hub out.
const INKS := [Color("fffce8"), Color("fef0b8"), Color("f9d976"), Color("ecb64a"), Color("d08a34"), Color("a8652c")]
## THE SHAFTS: which way each goes (degrees: 0 right, 90 down, 180 left), half how broad it is, how strong, when it breaks through. Uneven, as the
## gaps are it falls through: the broadest first, down over the floor to the left, over the middle of the screen; behind the Warrior there is
## hardly any, he stands in its way.
const WAYS := [[150, 11, 1.0, 0.60], [66, 10, 1.0, 0.65], [197, 7.5, 0.9, 0.70], [-34, 10, 0.9, 0.73], [-116, 9, 0.9, 0.77], [10, 7, 0.85, 0.80], [93, 2.6, 0.7, 0.82], [127, 3, 0.7, 0.86], [-76, 3.5, 0.65, 0.86], [35, 2.6, 0.55, 0.88], [175, 2.8, 0.7, 0.90], [-143, 2.4, 0.6, 0.92]]
## The leaves it throws out stand dark before it.
const DARK := [Color("22100f"), Color("3a1b18"), Color("5e3019"), Color("a05a20")]

## What stands before it is dark, the stones and the beam they stand behind, their own light and shade still in them (title_alive.gd).
const SHAPES := "
vec3 against(float l) {
	return l > 0.72 ? vec3(0.408, 0.224, 0.173) : l > 0.50 ? vec3(0.314, 0.165, 0.153) : l > 0.28 ? vec3(0.224, 0.110, 0.129) : vec3(0.129, 0.059, 0.090);
}
const vec3 EDGE = vec3(0.996, 0.941, 0.722);
bool beam(vec2 p) {
	float x = p.x - 345.0;
	return x > 0.0 && x < 335.0 && p.y < 359.0 + 0.0235 * x && p.y > (x < 23.0 ? 328.0 : x > 307.0 ? 331.0 : 336.5 + 0.0185 * x);
}
"

const PAINT := "
uniform sampler2D grain : repeat_enable, filter_linear;
uniform vec2 hub;
uniform vec3 ways[12];
uniform vec3 ink[6];
// (white so far out; so far out between the shafts it ends; how far its dust has flown; how much of what it falls on is still seen in it)
uniform float near = 0.01;
uniform float far = 0.02;
uniform float go = 0.0;
uniform float hall = 0.0;
// (so far out of the wheel it has come; how much brighter there than it will stand)
uniform float front = 1.0;
uniform float flash = 0.0;
// (the floor: how far it has turned to gold, how much of its flags is still seen in it. In the wheel: how bright the place behind is, that shows where it is darker)
uniform float gild = 0.0;
uniform float gold = 0.0;
uniform float place = 0.80;
varying vec2 at;
void vertex() { at = VERTEX; }
float nz(vec2 p, float seed) {
	p += vec2(floor(fract(seed * 0.618) * 64.0), floor(fract(seed * 0.382) * 64.0));
	vec2 i = floor(p);
	vec2 f = p - i;
	return textureLod(grain, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 64.0, 0.0).r;
}
// torn streaks along the light's way: fine across it, long along it, a little larger the further out. q: which way (in turns), how far (its logarithm)
float torn(vec2 q, float seed, vec4 w) {
	// (it does not fly dead straight, as the light does: carried a little the way the wheel turned, and in waves)
	q.x += 0.022 * (q.y - 4.5) + 0.016 * (nz(vec2(q.x * 9.0, (q.y - go) * 2.2), 71.0) - 0.5);
	float z = max(-2.0, (q.y - 3.912) * 1.082);
	float l = floor(z);
	float f = z - l;
	float per = 36.0 * exp2(l);
	float s = 0.0;
	float was = 0.0;
	for (int j = 0; j < 5; j++) {
		float now = j == 0 ? w.x : j == 1 ? w.y : j == 2 ? w.z : j == 3 ? w.w : 0.0;
		s += mix(now, was, f) * nz(vec2(q.x * per, (q.y - go) * per / 31.4), seed + (l + float(j)) * 17.0);
		was = now;
		per *= 2.0;
	}
	return s;
}
vec2 out_of(vec2 p) {
	vec2 d = p - hub;
	return vec2(fract(atan(d.y, d.x) / 6.2831853 + 0.20), log(length(d) + 0.01));
}
// how much of a shaft lies there: 1 its middle, 0 between them
float shaft(vec2 q) {
	float a = (q.x - 0.20) * 360.0;
	float s = 0.0;
	for (int i = 0; i < 12; i++) {
		float d = abs(mod(a - ways[i].x + 180.0, 360.0) - 180.0) / ways[i].y;
		s = max(s, ways[i].z * (1.0 - smoothstep(0.62, 1.30, d)));
	}
	return s;
}
// how strong the light is there, before the dust tears it
float strong(vec2 q, float s) {
	float x = (q.y - log(near)) / (log(far) - log(near));
	// (in the hub too it is not white alone: no more than so much)
	return min(0.955, 1.03 - x * (1.08 - 0.70 * s) + 0.18 * (nz(vec2(q.x * 11.0, (q.y - go) * 1.5), 3.0) - 0.5));
}
// which of its tones; 6: none of it. The dust lies in it in layers, the darker ones nearer to the eye, each torn in its own way
int tone(vec2 q, float l) {
	const float ends[6] = {0.86, 0.70, 0.54, 0.38, 0.20, 0.02};
	int k = 6;
	while (k > 0 && ends[k - 1] - l - 0.75 * (torn(q, float(k) * 31.0 - 26.0, vec4(0.42, 0.30, 0.18, 0.10)) - 0.5) <= 0.0) { k--; }
	if (k == 6) { return 6; }
	// (small shreds in it, lit on the side of the light, in their own shade on the other)
	float r = torn(q, 211.0, vec4(0.0, 0.5, 0.35, 0.15)) - torn(q + vec2(0.0, 0.05), 211.0, vec4(0.0, 0.5, 0.35, 0.15));
	return clamp(r > 0.17 ? k - 1 : r < -0.17 ? k + 1 : k, 0, 5);
}
"
const BEHIND := "shader_type canvas_item;
render_mode unshaded;" + PAINT + SHAPES + "
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 q = out_of(floor(at) + 0.5);
	bool hole = c.a < 0.5;
	float s = shaft(q);
	float l = strong(q, s);
	float seen = hole ? place : 0.0;
	if (!hole) {
		vec2 p = floor(at) + 0.5;
		if (beam(p)) { discard; }
		// (out of the wheel it comes along the shafts first, its head torn; it is never darker than what it falls on)
		float head = log(front) * (0.90 + 0.10 * s) - q.y + 0.9 * (torn(q, 503.0, vec4(0.46, 0.30, 0.16, 0.08)) - 0.5);
		if (head < 0.0) { discard; }
		float lum = dot(c.rgb, vec3(0.3, 0.55, 0.15));
		l += flash * (0.25 + 0.75 * s) - 0.30 * (1.0 - smoothstep(0.0, 0.35, head)) - hall * (1.0 - lum);
		// (the floor turns to gold, its flags and his shade still in it)
		float low = p.y - 359.0 - 0.0235 * (p.x - 345.0);
		if (low > 0.0 && p.y > 360.0) {
			seen = lum * 1.75 * (1.0 - gild);
			l = mix(l, max(l, 0.36 + 0.60 * lum), gold);
			// (he and the beam throw their shade towards the eye, away from the hub: his two legs first, then all of him)
			float a = (q.x - 0.20) * 360.0;
			float his = max(1.0 - smoothstep(1.4, 3.0, min(abs(a - 110.8), abs(a - 104.8))), (1.0 - smoothstep(5.0, 9.0, abs(a - 107.6))) * smoothstep(12.0, 40.0, low));
			l -= gild * max(0.36 * his * (1.0 - 0.5 * smoothstep(20.0, 100.0, low)), 0.30 * (1.0 - smoothstep(4.0, 15.0, low)) * step(345.0, p.x) * step(p.x, 680.0));
			l = max(l, 0.34 * gild);
		}
	}
	int k = tone(q, l);
	// (nothing of it is darker than what it falls on; in the wheel the place behind is bright itself)
	if (k > 5 || dot(ink[k], vec3(0.3, 0.55, 0.15)) < min(seen, 0.9)) { discard; }
	COLOR = vec4(ink[k], 1.0);
}"
const BEFORE := "shader_type canvas_item;
render_mode unshaded;" + PAINT + "
// (how much of all it covers, and where it comes last; how far it has opened on the game, round the middle of the screen first)
uniform float cover = 0.0;
uniform vec4 last[2];
uniform float open = 0.0;
uniform vec4 screen;
void fragment() {
	vec2 p = floor(at) + 0.5;
	vec2 q = out_of(p);
	if (cover < 1.0) {
		float keep = 0.0;
		for (int i = 0; i < 2; i++) { keep = max(keep, 1.0 - smoothstep(0.6, 1.5, length((p - last[i].xy) / last[i].zw))); }
		if (torn(q, 401.0, vec4(0.46, 0.30, 0.16, 0.08)) > cover - 0.24 * keep) { discard; }
	}
	float l = strong(q, shaft(q));
	if (open > 0.0) {
		// (what is left of the light in the hub grows smaller and goes out, before it stands there by itself)
		float r = length(p - hub);
		float n = torn(q, 433.0, vec4(0.46, 0.30, 0.16, 0.08));
		if (mix(0.62 - r / 90.0 + 0.7 * (n - 0.5), n, smoothstep(8.0, 48.0, r)) < 0.10 + 1.40 * open - 0.42 * min(1.3, length((p - screen.xy) / screen.zw)) + 0.10 * clamp(l, 0.0, 1.0)) { discard; }
		// (what it was lit by is gone)
		l -= open * (0.55 + 0.75 * (1.0 - smoothstep(20.0, 80.0, r)));
	}
	COLOR = vec4(ink[min(tone(q, l), 5)], 1.0);
}"

var _room: Node2D
var _behind: Node2D
var _before: Node2D
var _blown: Node2D
var _air := Leafs.Flat.new()
var _leaves: Array = []
var _go := 0.0
var _view: SubViewport = null
var _show: Node2D = null
var _wait := -1
var _t := 0.0
var _players := {}


func _init() -> void:
	layer = 110
	process_mode = Node.PROCESS_MODE_ALWAYS


# --- in the picture (title_alive.gd) ------------------------------------------------------------------------------------------------

## What of it lies under the stones: put into the picture's `room` where it is called; `plate` draws the picture it falls on.
func behind(room: Node2D, plate: Callable) -> void:
	_room = room
	_behind = _put(BEHIND, plate)


## What of it comes before everything, and the leaves it throws out: on top of all.
func before() -> void:
	_before = _put(BEFORE, func(ci: Node2D) -> void: ci.draw_rect(Rect2(Vector2.ZERO, SIZE), Color.WHITE))
	_before.material.set_shader_parameter("last", PackedVector4Array([Vector4(447, 306, 52, 74), Vector4(512, 268, 58, 26)]))
	_blown = _put("", _air.draw)
	var r := RandomNumberGenerator.new()
	r.seed = 12
	for i in 46:
		# (which way, how far out as the light is full, how much faster than the dust, how large, how it lies and tumbles)
		_leaves.append([TAU * fposmod(i * 0.618034 + r.randf_range(-0.05, 0.05), 1.0), lerpf(4.0, 6.3, fposmod(i * 0.7548777, 1.0)), r.randf_range(0.95, 1.25), lerpf(8.0, 30.0, pow(r.randf(), 1.6)), r.randf() * TAU, r.randf_range(-5.0, 5.0), r.randf() * TAU, r.randf_range(-9.0, 9.0), r.randf_range(-0.6, 0.6)])


func _put(code: String, draws: Callable) -> Node2D:
	var c := Node2D.new()
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	if code != "":
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = code
		m.set_shader_parameter("grain", grain())
		m.set_shader_parameter("hub", HUB)
		m.set_shader_parameter("ways", _ways(9.0))
		m.set_shader_parameter("ink", PackedVector3Array(INKS.map(func(c_: Color): return Vector3(c_.r, c_.g, c_.b))))
		c.material = m
	c.draw.connect(draws.bind(c))
	_room.add_child(c)
	return c


static func _ways(t: float) -> PackedVector3Array:
	return PackedVector3Array(WAYS.map(func(w): return Vector3(w[0], w[1], float(w[2]) * smoothstep(float(w[3]), float(w[3]) + 0.14, t))))


static var _grain: ImageTexture = null


## 64 x 64 numbers by chance: the dust is made of them.
static func grain() -> ImageTexture:
	if _grain == null:
		var r := RandomNumberGenerator.new()
		r.seed = 5
		var b := PackedByteArray()
		b.resize(4096)
		for i in 4096:
			b[i] = r.randi() % 256
		_grain = ImageTexture.create_from_image(Image.create_from_data(64, 64, false, Image.FORMAT_R8, b))
	return _grain


## (the picture it falls on is another one: the tablet's form)
func redraw() -> void:
	_behind.queue_redraw()


## As long as no game is begun nothing of it is seen, and nothing is reckoned.
func rest() -> void:
	_behind.visible = false
	_before.visible = false


## `t` seconds since the game was begun.
func burn(t: float) -> void:
	var k := clampf((t - BEGINS) / (FULL - BEGINS), 0.0, 1.0)
	_go = 2.5 * (1.0 - exp(-maxf(0.0, t - BEGINS) * 2.4))
	_behind.visible = k > 0.0
	_before.visible = t > 1.07
	for n in [_behind, _before]:
		if n.visible:
			var m: ShaderMaterial = n.material
			m.set_shader_parameter("near", exp(lerpf(log(3.0), log(34.0), pow(k, 0.50))))
			m.set_shader_parameter("far", exp(lerpf(log(30.0), log(950.0), pow(k, 0.45))))
			m.set_shader_parameter("go", _go)
			m.set_shader_parameter("ways", _ways(t))
			m.set_shader_parameter("hall", 0.34 * (1.0 - smoothstep(1.0, 1.22, t)))
			m.set_shader_parameter("front", exp(lerpf(log(120.0), log(1400.0), pow(clampf((t - BREAKS) / 0.21, 0.0, 1.0), 0.8))))
			m.set_shader_parameter("gold", smoothstep(BREAKS + 0.04, BREAKS + 0.16, t) * (1.0 - smoothstep(1.06, 1.20, t)))
			m.set_shader_parameter("place", 0.80 * (1.0 - smoothstep(0.94, 1.05, t)))
			m.set_shader_parameter("gild", smoothstep(BREAKS + 0.04, BREAKS + 0.16, t))
			m.set_shader_parameter("flash", 0.42 * (1.0 - smoothstep(BREAKS + 0.05, FULL - 0.06, t)))
	_before.material.set_shader_parameter("cover", 0.24 + 0.82 * pow(maxf(0.0, (t - 1.07) / (FULL - 1.07)), 1.4) if t < FULL else 2.0)
	_throw()


## The leaves: thrown out of the hub, larger and faster the nearer they come.
func _throw() -> void:
	_air.clear()
	var seen := Rect2(-_room.position, _room.get_viewport_rect().size)
	for q in _leaves:
		var r := exp(float(q[1]) + (_go - 1.93) * float(q[2]))
		var l := minf(float(q[3]) * r / 260.0, 44.0)
		var at := HUB + Vector2(cos(q[0]), sin(q[0])) * r
		if l < 0.8 or not seen.grow(l * 1.5).has_point(at):
			continue
		Leafs.one(_air, at, l, float(q[4]) + float(q[5]) * _go * 0.3, float(q[6]) + float(q[7]) * _go * 0.3, float(q[8]), DARK)
	_blown.queue_redraw()


# --- over the game ------------------------------------------------------------------------------------------------------------------

## It covers everything: the game may take over now. The view it is painted in comes along, shown as `like` showed it, and nothing else of the picture.
func take(view: SubViewport, like: Node2D, base: Vector2i) -> void:
	burn(FULL)
	for c in _room.get_children():
		if c != _before and c != _blown:
			_room.remove_child(c)
			c.queue_free()
	_room.position = -Vector2(base)
	var half := Vector2(view.size) * 0.5
	_before.material.set_shader_parameter("screen", Vector4(base.x + half.x, base.y + half.y, half.x, half.y))
	_view = view
	_view.reparent(self, false)
	_view.transparent_bg = true
	_show = Node2D.new()
	_show.texture_filter = like.texture_filter
	_show.material = like.material
	_show.transform = like.get_global_transform_with_canvas()
	_show.draw.connect(func() -> void: _show.draw_texture(_view.get_texture(), Vector2(base)))
	add_child(_show)
	_wait = 0


func _process(dt: float) -> void:
	if _wait < 0:
		return
	if _t <= 0.0:
		# (a new scene, or a floor being built, takes one long picture or two: it opens after the first short one, at the latest after the tenth)
		_wait += 1
		if _wait < 3 or (dt > 0.09 and _wait < 10):
			_on(minf(dt, 0.05) * 1.35)
			return
	_t += minf(dt, 0.05)
	var k := _t / OPENS
	if k < 1.0:
		_before.material.set_shader_parameter("open", k)
		_on(minf(dt, 0.05) * lerpf(1.35, 6.0, k))
		return
	if _show != null:
		_show.queue_free()
		_view.queue_free()
		_show = null
	# (the last sounds of the wheel are heard to their end)
	if _players.values().all(func(p: AudioStreamPlayer) -> bool: return not p.playing):
		queue_free()


## Its dust and its leaves fly on by so much.
func _on(by: float) -> void:
	_go += by
	_before.material.set_shader_parameter("go", _go)
	_throw()


## A sound of the wheel's, by its file; the rolling ends as the stone falls into its place.
func sound(file: String, what: String) -> void:
	var path := "res://assets/sound/%s.mp3" % file
	if not ResourceLoader.exists(path):
		return
	var p := AudioStreamPlayer.new()
	p.stream = load(path)
	p.bus = &"Effects" if AudioServer.get_bus_index("Effects") >= 0 else &"Master"
	# (against the title's quiet music: heavy, but nobody jumps)
	p.volume_db = {"roll": -5.0, "open": -6.0, "clack": -4.0}.get(what, -3.0)
	add_child(p)
	p.play()
	_players[what] = p
	if what == "lock" and _players.has("roll"):
		var t := create_tween()
		t.tween_property(_players["roll"], "volume_db", -50.0, 0.10)
		t.tween_callback(_players["roll"].stop)
