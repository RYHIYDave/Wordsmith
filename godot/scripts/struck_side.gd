## STRUCK (with the attack kit on: attack_kit.gd ON): not the whole of him white for four pictures, but the side the blow came from, for the one picture after it. A picture of its own
## laid over his: one more draw call for each one struck, in that picture only; made the first time he is struck and kept. (The kit off: monster.gd's own white, as ever.)
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
const Numbered := preload("res://scripts/numbered.gd")
const CODE := "shader_type canvas_item;
render_mode unshaded;
uniform vec2 from = vec2(1.0, 0.0);
float solid(sampler2D tex, vec2 uv, vec4 box) {
	return (uv.x < box.x || uv.y < box.y || uv.x > box.x + box.z || uv.y > box.y + box.w) ? 0.0 : texture(tex, uv).a;
}
void fragment() {
	if (solid(TEXTURE, UV, REGION_RECT) < 0.5) {
		discard;
	}
	vec2 px = TEXTURE_PIXEL_SIZE * from;
	if (solid(TEXTURE, UV + px * 3.0, REGION_RECT) < 0.5) {
		COLOR = vec4(1.0);
	} else if (solid(TEXTURE, UV + px * 7.0, REGION_RECT) < 0.5) {
		COLOR = vec4(1.0, 1.0, 1.0, 0.5);
	} else {
		discard;
	}
}
"
static var _sh: Shader
## (the same for one whose pictures are numbers, the bosses and the small ones painted anew: whether there is anything of him at a dot, his list of colours
## says; read as a picture, his whole box would be him: numbered.gd)
static var _sh_listed: Shader


## `m` shown now with his picture `sp`: lit on the side `from` (tiles, where the blow came from) if he was struck since he was last shown.
static func show(m, sp: Sprite2D, from: Vector2) -> void:
	var o = sp.get_meta(&"struck") if sp.has_meta(&"struck") else null
	if not m.side_lit:
		if o != null and is_instance_valid(o):
			o.visible = false
		return
	m.side_lit = false
	if sp.texture == null or not sp.visible:
		return
	if o == null or not is_instance_valid(o):
		if _sh == null:
			_sh = Shader.new()
			_sh.code = CODE
		o = Sprite2D.new()
		o.name = "Struck"
		o.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		o.material = ShaderMaterial.new()
		o.material.shader = _sh
		sp.add_child(o)
		sp.set_meta(&"struck", o)
	var colours := Numbered.list(sp.material)
	if colours == null:
		if o.has_meta(&"listed"):
			o.remove_meta(&"listed")
			o.material = ShaderMaterial.new()
			o.material.shader = _sh
		Ink.wear_like(o, sp)
	else:
		if not o.has_meta(&"listed"):
			if _sh_listed == null:
				_sh_listed = Shader.new()
				_sh_listed.code = CODE.replace("uniform vec2 from", "uniform sampler2D list : filter_nearest, repeat_disable;\nuniform vec2 from").replace(
					"0.0 : texture(tex, uv).a", "0.0 : texture(tex, uv).a * texelFetch(list, ivec2(int(texture(tex, uv).r * 255.0 + 0.5), 0), 0).a")
			o.set_meta(&"listed", true)
			o.material = ShaderMaterial.new()
			o.material.shader = _sh_listed
			o.material.set_meta(&"looks_up", true)
		o.material.set_shader_parameter("list", colours)
		o.texture = sp.texture
	o.centered = sp.centered
	o.offset = sp.offset
	o.flip_h = sp.flip_h
	o.region_enabled = sp.region_enabled
	o.region_rect = sp.region_rect
	var d: Vector2 = from - m.world
	var way := Vector2(d.x - d.y, (d.x + d.y) * 0.5).normalized() if d.length() > 0.01 else Vector2(0.0, -1.0)
	if sp.flip_h:
		way.x = -way.x
	o.material.set_shader_parameter("from", way)
	o.visible = true
	# (that one picture and no more, though the game holds still on the blow)
	if not RenderingServer.frame_post_draw.is_connected(o.hide):
		RenderingServer.frame_post_draw.connect(o.hide, CONNECT_ONE_SHOT)
