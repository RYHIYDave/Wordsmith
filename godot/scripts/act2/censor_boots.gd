## THE HERO IN HIS INK (act2/censor_fight_marks.gd; censor_anew.gd IN_LIGHT): he keeps his colours and stands in it to the ankles: the lowest dots of his own picture are ink,
## with one wet light; free of it, it runs off him in drops. (Elsewhere what slows him turns him pale: fx_figures.gd _hero_tint; not in this fight: `in_ink`.) It shows, and does nothing.
extends Node2D

const InkArt := preload("res://scripts/ink.gd")
const DEEP := Color("#05060e")
const HIGH := 8.0
const LONG := 0.12
const CODE := """
shader_type canvas_item;
render_mode unshaded;
uniform float foot = 0.0;
uniform float high = 8.0;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 q = floor(at);
	float up = foot - q.y + 1.2 * sin(q.x * 0.9) - 1.0 * step(0.6, fract(sin(floor(q.x / 3.0) * 91.7) * 437.5));
	// (one wet light, on the edge of each boot, over the ink's own line)
	bool lit = up > high - 5.0 && up < high - 2.0 && texture(TEXTURE, UV - vec2(TEXTURE_PIXEL_SIZE.x * 2.0, 0.0)).a < 0.5;
	COLOR = vec4(lit ? vec3(0.64, 0.74, 0.83) : up > high - 2.0 ? vec3(0.063, 0.094, 0.157) : vec3(0.02, 0.024, 0.055), step(0.5, c.a) * step(up, high) * (c.g > 0.62 && c.g > c.r + 0.2 ? 0.0 : 1.0));
}
"""
static var _shader: Shader = null
var hero
var _over: Sprite2D
var _k := 0.0
var _in := false
var _drops: Array = []


func _ready() -> void:
	z_index = 1
	z_as_relative = true
	if _shader == null:
		_shader = Shader.new()
		_shader.code = CODE
	_over = Sprite2D.new()
	_over.centered = false
	var M := ShaderMaterial.new()
	M.shader = _shader
	_over.material = M
	add_child(_over)


## `clock`: the perils', as the ink last touched him.
static func wet(h, clock: float) -> void:
	h.set_meta("in_ink", clock)
	h.set_meta("in_ink_at", Time.get_ticks_msec())
	if not h.has_meta("ink_boots") or not is_instance_valid(h.get_meta("ink_boots")):
		var b = new()
		b.hero = h
		h.add_child(b)
		h.set_meta("ink_boots", b)


func _process(dt: float) -> void:
	var sp: Sprite2D = hero._sprite
	var was := _in
	_in = Engine.get_process_frames() - int(get_meta("seen", -99)) < 4
	if hero.has_meta("in_ink"):
		hero.remove_meta("in_ink")
		set_meta("seen", Engine.get_process_frames())
		_in = true
	if was and not _in:
		for i in 11:
			_drops.append([Vector2(randf_range(-9.0, 9.0), randf_range(-13.0, -2.0)) + hero.global_position, Vector2(randf_range(-46.0, 46.0), randf_range(-70.0, -10.0)), 0.0, 1.0 + float(i % 3 == 0)])
	_k = move_toward(_k, 1.0 if _in else 0.0, dt / (LONG if _in else 0.5))
	_over.visible = _k > 0.02 and sp.visible and hero.alive
	if _over.visible:
		InkArt.wear(_over, sp.texture)
		_over.region_enabled = sp.region_enabled
		_over.region_rect = sp.region_rect
		_over.offset = sp.offset
		_over.flip_h = sp.flip_h
		_over.scale = sp.scale
		_over.position = sp.position
		_over.centered = sp.centered
		(_over.material as ShaderMaterial).set_shader_parameter("foot", hero.global_position.y + 10.0)
		(_over.material as ShaderMaterial).set_shader_parameter("high", HIGH * _k)
	for q in _drops:
		q[2] += dt
		q[0] += q[1] * dt
		q[1].y += 380.0 * dt
	_drops = _drops.filter(func(q): return q[2] < 0.42)
	queue_redraw()


func _draw() -> void:
	for q in _drops:
		var at: Vector2 = (to_local(q[0])).round()
		draw_rect(Rect2(at, Vector2(1.0 + q[3], 2.0 + q[3])), DEEP)
