## THE LIGHT OUT OF THE WHEEL (title_alive.gd begin): it breaks out of the wheel in long flat beams, covers the screen, and breaks up again over the game.
##   It hangs on the window itself, not in the game's scene, so that it stands while the game is built behind it, also when the scene is loaded
## anew (main.gd _begin_again); and it goes by itself once the game is seen. The sounds of the turning wheel are played from here for the same reason.
extends CanvasLayer

const RAYS := "shader_type canvas_item;
render_mode unshaded;
// (all in the painting's own dots, `dot_` of the screen's each. The light stands round `mid`, so far out as `core`; from it go beams, each
// a flat wedge of its own breadth, broader and broader until no gap is left. `open`: it breaks up again round `mid2`, the beams thin and fly out)
uniform vec2 size;
uniform float dot_ = 2.0;
uniform vec2 mid;
uniform vec2 mid2;
uniform float core = 0.0;
uniform float reach = 0.0;
uniform float wide = 0.0;
uniform float fill = 0.0;
uniform float open = -1.0;
uniform float gone = 0.0;
varying vec2 at;
void vertex() { at = UV; }
float h(float n) { return fract(sin(n * 91.7 + 3.1) * 4375.5); }
// how deep in a beam this angle lies: 1 its middle, 0 its edge, less: between two; k how broad they are by now
float beam(vec2 d, float n, float seed, float k) {
	float a = (atan(d.y, d.x) / 6.2831853 + 0.5) * n;
	float best = -9.0;
	for (float j = -1.0; j < 1.5; j += 1.0) {
		float i = mod(floor(a) + j, n);
		float c = floor(a) + j + 0.5 + 0.5 * (h(i + seed) - 0.5);
		float w = 1.25 * smoothstep(0.55 * h(i * 1.7 + seed), 1.0, k) + 0.05 * step(h(i * 1.7 + seed) * 0.5, k);
		best = max(best, 1.0 - abs(a - c) / max(w, 0.0001));
	}
	return best;
}
void fragment() {
	vec2 p = floor(at * size / dot_) + 0.5;
	vec2 d = p - floor(mid / dot_);
	float r = length(d);
	float b = beam(d, 15.0, 4.0, wide);
	vec4 c = vec4(0.0);
	// (each beam runs out to a point; the light in the wheel has no edge of its own, it goes over into them)
	b -= max(0.0, 1.0 - (reach - r) / 110.0);
	// (at last their dark sides grow together, along the beams)
	if (b <= 0.0 && b > -fill) { b = 0.01; }
	if (r < core * (1.0 + 0.3 * clamp(b, -1.0, 1.0))) { b = 1.0; }
	if (b > 0.0) { c = vec4(b > 0.62 ? vec3(0.996, 0.988, 0.890) : b > 0.28 ? vec3(0.980, 0.957, 0.690) : vec3(0.937, 0.867, 0.486), 1.0); }
	if (open >= 0.0) {
		vec2 e = p - floor(mid2 / dot_);
		float q = length(e);
		float g = beam(e, 13.0, 31.0, 1.0 - gone) - max(0.0, 1.0 - (q - open) / 130.0);
		if (g <= 0.0) { c = vec4(0.0); }
		else if (g < 0.18) { c.rgb = vec3(0.937, 0.867, 0.486); }
		else if (g < 0.44) { c.rgb = vec3(0.980, 0.957, 0.690); }
	}
	COLOR = c;
}"
## (how long the light takes to open on the game)
const OPENS := 0.36

var _r: ColorRect
var _m: ShaderMaterial
var _wait := -1
var _t := 0.0
var _dot := 2.0
var _players := {}
var _last := 0


func _init() -> void:
	layer = 110
	process_mode = Node.PROCESS_MODE_ALWAYS


func _ready() -> void:
	_r = ColorRect.new()
	_r.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_m = ShaderMaterial.new()
	_m.shader = Shader.new()
	_m.shader.code = RAYS
	_r.material = _m
	_r.visible = false
	add_child(_r)


## From the light that fills the wheel (`k` 0) until it covers every corner (1).
func grow(k: float, mid: Vector2, dot_: float) -> void:
	k = clampf(k, 0.0, 1.0)
	_dot = dot_
	_r.visible = true
	_m.set_shader_parameter("size", _r.size)
	_m.set_shader_parameter("dot_", dot_)
	_m.set_shader_parameter("mid", mid)
	_m.set_shader_parameter("core", lerpf(78.0, _reach(mid) * 0.24, k * k))
	_m.set_shader_parameter("reach", 110.0 + _reach(mid) * minf(1.05, 0.10 + 2.6 * k))
	_m.set_shader_parameter("wide", 0.68 * k * (0.45 + 0.55 * k))
	_m.set_shader_parameter("fill", 1e6 if k >= 1.0 else 7.0 * pow(maxf(0.0, (k - 0.5) / 0.5), 2.0))


func full(mid: Vector2, dot_: float) -> void:
	grow(1.0, mid, dot_)


## (to the furthest corner, in the painting's dots)
func _reach(mid: Vector2) -> float:
	var s := _r.size
	var out := 0.0
	for c in [Vector2.ZERO, Vector2(s.x, 0), Vector2(0, s.y), s]:
		out = maxf(out, mid.distance_to(c))
	return out / _dot


## It covers everything: the game may take over now. It opens as soon as the game runs again.
func wait_for_game() -> void:
	_wait = 0
	_last = Time.get_ticks_msec()


func _process(dt: float) -> void:
	if _wait < 0:
		return
	if _t <= 0.0:
		# (a new scene, or a floor being built, takes one long picture or two: it opens after the first short one, at the latest after the tenth)
		var now := Time.get_ticks_msec()
		var took := now - _last
		_last = now
		_wait += 1
		if _wait < 3 or (took > 90 and _wait < 10):
			return
	_t += minf(dt, 0.05)
	var k := _t / OPENS
	var mid := _r.size / 2.0
	_m.set_shader_parameter("size", _r.size)
	_m.set_shader_parameter("mid2", mid)
	_m.set_shader_parameter("open", lerpf(-130.0, _reach(mid) * 1.02, k * k))
	_m.set_shader_parameter("gone", minf(1.0, k * 1.15))
	if k >= 1.0:
		_r.visible = false
		# (the last sounds of the wheel are heard to their end)
		if _players.values().all(func(p: AudioStreamPlayer) -> bool: return not p.playing):
			queue_free()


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
