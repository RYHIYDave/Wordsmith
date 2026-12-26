## NO WAITING BETWEEN HIS TOWN AND A LEVEL (`--portalahead=0|1`; on with the run: portal_run.gd). Three things, each of use without the others:
##   THE LIGHT GOES ON TURNING (`trip`): the light he walks into fills the screen from its own middle, and turns there while the place he goes to is laid; it
##     draws back into the light he comes out of. Nothing of the game steps meanwhile (`_hold`), nothing is saved, no page opens; the music goes on.
##   A PLACE IS LAID IN PIECES (`cut`): main.gd _build and all it calls stop for a frame wherever they say `await Ahead.breath()` and have used up their share of
##     this one; what is only reckoning (a file read, a picture unpacked) goes to another thread, `await Ahead.aside(work)`. While `cut` is false both are
##     nothing at all: every other way into a place lays it in one go, as ever. The dice are thrown in the same order either way: the same number, the
##     same floor (check_portal_wait.gd `same`).
##   WHAT THE NEXT PLACE NEEDS IS FETCHED WHILE HE IS WHERE HE IS (`_fetch`).
extends Node

const PortalRun := preload("res://scripts/portal_run.gd")
const Iso := preload("res://scripts/iso.gd")
static var AHEAD := false

# --- a place in pieces ---

## A place is being laid under the light, piece by piece.
static var cut := false
## (how long a piece may be, microseconds: the rest of the frame is the light's)
const PIECE := 6000
static var _since := 0
## (for the check: what took longer than a piece, [milliseconds, what was being done])
static var watch := false
static var told: Array = []


## Room for a frame, if this one's share is used up. `what`: what has just been done.
static func breath(what := "") -> void:
	if not cut:
		return
	var took := Time.get_ticks_usec() - _since
	if took < PIECE:
		return
	if watch:
		told.append([took / 1000.0, what])
	await Engine.get_main_loop().process_frame
	_since = Time.get_ticks_usec()


## `work` done on another thread, the light turning; what it gives. Only what touches nothing that is seen or heard.
static func aside(work: Callable) -> Variant:
	if not cut:
		return work.call()
	if watch and Time.get_ticks_usec() - _since > PIECE:
		told.append([(Time.get_ticks_usec() - _since) / 1000.0, "before a work aside"])
	var out := [null]
	var id := WorkerThreadPool.add_task(func() -> void: out[0] = work.call(), true)
	while not WorkerThreadPool.is_task_completed(id):
		await Engine.get_main_loop().process_frame
		_since = Time.get_ticks_usec()
	WorkerThreadPool.wait_for_task_completion(id)
	return out[0]


## Something laid all in one go although a place is being laid in pieces: whoever calls it does not wait.
static func whole(work: Callable) -> Variant:
	var was := cut
	cut = false
	var out = work.call()
	cut = was
	return out


static func a_frame() -> void:
	await Engine.get_main_loop().process_frame
	_since = Time.get_ticks_usec()


## Till `done` says so, a frame at a time (a thing of the place that lays itself in pieces of its own: town.gd). In one go it is done already.
static func till(done: Callable) -> void:
	while cut and not done.call():
		await Engine.get_main_loop().process_frame
		_since = Time.get_ticks_usec()


## A place let go of: its figures a handful at a time, the last laid first; the long lists and pictures they held, aside.
static func let_go(place: Node) -> void:
	if not cut:
		place.free()
		return
	var held: Array = []
	for n in place.get_children():
		if n.get_script() == null:
			continue
		for p in n.get_property_list():
			if int(p["usage"]) & PROPERTY_USAGE_SCRIPT_VARIABLE and int(p["type"]) in [TYPE_NIL, TYPE_OBJECT, TYPE_ARRAY, TYPE_DICTIONARY]:
				var v = n.get(p["name"])
				if typeof(v) in [TYPE_ARRAY, TYPE_DICTIONARY] or typeof(v) == TYPE_OBJECT and is_instance_valid(v) and v is RefCounted:
					held.append(v)
	await breath("what it held")
	for i in range(place.get_child_count() - 1, -1, -1):
		var c := place.get_child(i)
		while c.get_child_count() > 0:
			c.get_child(c.get_child_count() - 1).free()
			await breath("figures let go")
		c.free()
		await breath("let go")
	place.free()
	var box := [held]
	held = []
	await aside(func() -> void: box.clear())


# --- the light ---

const LIGHT := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D inks : filter_nearest;
uniform vec2 size = vec2(1266.0, 585.0);
uniform float each = 2.0;
uniform vec2 mid = vec2(633.0, 292.0);
uniform float reach = 0.0;
uniform float hot = 1.0;
uniform float t = 0.0;
float h1(vec2 n) { return fract(sin(dot(n, vec2(12.9898, 78.233))) * 43758.5453); }
// (what lies round it, `w` pieces to a round: the last meets the first)
float rag(vec2 p, float w) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	float a = mod(i.x, w), b = mod(i.x + 1.0, w);
	return mix(mix(h1(vec2(a, i.y)), h1(vec2(b, i.y)), f.x), mix(h1(vec2(a, i.y + 1.0)), h1(vec2(b, i.y + 1.0)), f.x), f.y);
}
void fragment() {
	vec2 q = floor(UV * size / each) - floor(mid / each) + 0.5;
	float r = length(q), l = log(r + 14.0), a = atan(q.y, q.x) / 6.2831853 + 0.5;
	// (its edge torn, as the wheel's own light is)
	float e = reach - r - reach * 0.16 * (rag(vec2(a * 17.0 + t * 0.4, floor(t * 12.0)), 17.0) - 0.2) - 10.0 * h1(vec2(floor(a * 60.0), floor(t * 14.0)));
	if (e < 0.0) discard;
	// (rags of light that wind in to its middle and go round it, the long ones slow, the short ones quick)
	float slow = rag(vec2(a * 5.0 + l * 1.7 - t * 0.55, l * 1.5 + t * 1.1), 5.0);
	float quick = rag(vec2(a * 9.0 + l * 3.1 - t * 1.25, l * 4.0 + t * 2.6), 9.0);
	float k = slow * 0.62 + quick * 0.38 + 0.34 * smoothstep(90.0, 8.0, r) + hot;
	int n = k > 0.66 ? 8 : k > 0.42 ? 7 : k > 0.27 ? 6 : 5;
	if (e < 5.0) n = 8;
	else if (e < 12.0) n = 7;
	COLOR = vec4(texelFetch(inks, ivec2(n, 0), 0).rgb, 1.0);
}
"""
## (seconds: it fills the screen; its first white thins; it draws back)
const FILLS := 0.2
const THINS := 0.45
const BACK := 0.45

var main = null
## A trip is on: from the light's first step over the screen till it has drawn back.
var going := false
var _layer: CanvasLayer
var _rect: ColorRect
var _mat: ShaderMaterial
var _lit := -1.0
var _kept: Array = []
var _hid: Array = []


static func on(main_) -> bool:
	return AHEAD and PortalRun.on() and main_.get("ahead") != null


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_layer = CanvasLayer.new()
	# (over the screen's own things and the curtain)
	_layer.layer = 60
	_layer.visible = false
	add_child(_layer)
	_rect = ColorRect.new()
	_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_mat = ShaderMaterial.new()
	_mat.shader = Shader.new()
	_mat.shader.code = LIGHT
	_rect.material = _mat
	_layer.add_child(_rect)


func _process(_dt: float) -> void:
	if _lit < 0.0:
		return
	var s := Time.get_ticks_msec() / 1000.0 - _lit
	_mat.set_shader_parameter("t", s)
	_mat.set_shader_parameter("hot", clampf(1.0 - (s - FILLS) / THINS, 0.0, 1.0))


func _far(mid: Vector2) -> float:
	var far := 0.0
	var each := _each()
	for c in [Vector2.ZERO, Vector2(1, 0), Vector2(0, 1), Vector2.ONE]:
		far = maxf(far, mid.distance_to(c * _rect.size))
	return far / each * 1.25 + 14.0


func _each() -> float:
	return maxf(1.0, absf(main.get_viewport().get_canvas_transform().x.x))


## A point of the place, in its own dots, on the glass.
func _glass(at: Vector2) -> Vector2:
	return main.get_viewport().get_canvas_transform() * at


func _set_mid(at: Vector2) -> float:
	var mid := _glass(at)
	_mat.set_shader_parameter("size", _rect.size)
	_mat.set_shader_parameter("each", _each())
	_mat.set_shader_parameter("mid", mid)
	return _far(mid)


## From the light at `from` (the place's own dots) to the place `lay` lays, out of the light at `out` there (asked once he is there).
func trip(from: Vector2, lay: Callable, out: Callable) -> void:
	going = true
	if not _mat.get_shader_parameter("inks") is Texture2D:
		preload("res://scripts/home_light.gd")._made()
		_mat.set_shader_parameter("inks", preload("res://scripts/home_light.gd")._tex["inks"])
	_layer.visible = true
	_lit = Time.get_ticks_msec() / 1000.0
	var far := _set_mid(from)
	await _run(FILLS, func(k: float) -> void: _mat.set_shader_parameter("reach", far * k * k))
	_hold(true)
	# (a frame to be seen whole before any work is begun)
	await get_tree().process_frame
	_since = Time.get_ticks_usec()
	cut = true
	await lay.call()
	await breath("the last of it")
	cut = false
	# (seen for the first time under the light: what the picture card has never drawn is made ready there)
	if is_instance_valid(main._place):
		main._place.visible = true
	_hold(false)
	for i in 2:
		await get_tree().process_frame
	far = _set_mid(out.call())
	_mat.set_shader_parameter("reach", far)
	await _run(BACK, func(k: float) -> void:
		_set_mid(out.call())
		_mat.set_shader_parameter("reach", far * (1.0 - k) * (1.0 - k)))
	_layer.visible = false
	_lit = -1.0
	going = false


## `secs` of the clock on the wall, a frame of it never longer than a twentieth: what was late is not leapt over.
func _run(secs: float, tell: Callable) -> void:
	var s := 0.0
	var was := Time.get_ticks_usec()
	while s < secs:
		tell.call(s / secs)
		await get_tree().process_frame
		var now := Time.get_ticks_usec()
		s += minf((now - was) / 1000000.0, 0.05)
		was = now
	tell.call(1.0)


## Nothing of the game steps while a place is laid: held as by a page over it, and what goes on under a page held too, its own things away. The music and
## what is heard go on; the thumbs are followed, but move nothing (touch.gd).
func _hold(on_: bool) -> void:
	if on_:
		get_tree().paused = true
		_kept = []
		_hid = []
		_hold_in(main)
		if main._touch != null:
			main._touch.set_process(false)
		main.sfx.process_mode = Node.PROCESS_MODE_ALWAYS
		return
	for k in _kept:
		if is_instance_valid(k[0]):
			k[0].process_mode = k[1]
	for l in _hid:
		if is_instance_valid(l):
			l.visible = true
	_kept = []
	_hid = []
	main.sfx.process_mode = Node.PROCESS_MODE_INHERIT
	if main._touch != null:
		main._touch.set_process(true)
	get_tree().paused = false


func _hold_in(n: Node) -> void:
	for c in n.get_children():
		if c == self or c == main._place or c == main.music or c == main.sfx or c == main._touch:
			continue
		if c.process_mode in [Node.PROCESS_MODE_ALWAYS, Node.PROCESS_MODE_WHEN_PAUSED]:
			_kept.append([c, c.process_mode])
			c.process_mode = Node.PROCESS_MODE_DISABLED
		if c is CanvasLayer and c.visible:
			_hid.append(c)
			c.visible = false
		_hold_in(c)
