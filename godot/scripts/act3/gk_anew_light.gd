## THE LIGHT THE KING PAINTED ANEW KEEPS (gking_anew.gd keep_light): a child of the sprite that shows him or the Hush, over the room's dark (look.gd's, which
## lies at 50), showing the same picture but only those of its colours that keep their light, each as much as his list of colours says (its second row).
## Where the hero stands before him it is left out round the hero, and it goes where his picture goes: faded, hidden, cut away with it.
extends Sprite2D

const INK := "res://assets/monsters/gking_anew_ink.png"
const Iso := preload("res://scripts/iso.gd")
static var _shader: Shader = null
## Whose it is (monster.gd); `body`: his own picture, not the Hush's by itself.
var of = null
var body := true
var asked := 0


func _init() -> void:
	centered = false
	z_as_relative = false
	z_index = 51
	process_priority = 900
	if _shader == null:
		_shader = Shader.new()
		_shader.code = """
shader_type canvas_item;
uniform sampler2D ink : filter_nearest, repeat_disable;
uniform vec2 hero = vec2(-99999.0);
varying vec2 world;
varying vec4 tint;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	tint = COLOR;
}
void fragment() {
	int i = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec4 c = texelFetch(ink, ivec2(i, 0), 0);
	float keep = i == 0 ? 0.0 : texelFetch(ink, ivec2(i, 1), 0).r;
	vec2 d = (world - hero) / vec2(30.0, 46.0);
	keep *= smoothstep(0.8, 1.1, length(d));
	COLOR = vec4(c.rgb, c.a * keep * tint.a);
}
"""
	material = ShaderMaterial.new()
	material.shader = _shader
	material.set_meta("looks_up", true)
	material.set_shader_parameter("ink", load(INK))


func _process(_dt: float) -> void:
	var p := get_parent() as Sprite2D
	# (his picture shown in his own colours, and asked for this moment: not another figure's, not one a word has changed)
	visible = p != null and p.texture != null and p.material != null and p.material.has_meta("clips") and Engine.get_process_frames() - asked < 3
	if not visible:
		return
	texture = p.texture
	offset = p.offset
	flip_h = p.flip_h
	region_enabled = p.region_enabled
	region_rect = p.region_rect
	self_modulate.a = p.self_modulate.a
	var hero = _hero()
	material.set_shader_parameter("hero", hero.global_position + Vector2(0, -34) if hero != null and hero.global_position.y > p.global_position.y - 4.0 else Vector2(-99999, 0))
	# (and a little of the dark off him, so that he is found at once wherever in the hall he stands)
	if body and of != null and is_instance_valid(of) and of.mgr != null and of.mgr.perils != null and of.mgr.perils.look != null and p.is_visible_in_tree():
		of.mgr.perils.look.spot(Iso.to_screen(of.world.x, of.world.y) / 2.0 + Vector2(0, -30), 92.0, 0.42)


func _hero():
	return of.mgr.hero if of != null and is_instance_valid(of) and of.mgr != null else null
