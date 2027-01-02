## THE PYRAMID'S OWN ON THE SALT FLAT, a crust of salt on them: the scarabs in their swarms (tombfolk/swarm_mind.gd, six monsters a swarm) and
## the jackal priests. salt.gd makes this as its packs are laid (`_tomb`, as the pyramid has its own) and steps it. THE WATER SHOWS THE
## BEETLES TOO: they are no monsters' pictures but the swarm's own, so they are drawn once more here, turned over, all of them on one node.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Mind := preload("res://scripts/tombfolk/swarm_mind.gd")
const Tomb := preload("res://scripts/tombfolk/tomb.gd")
const CRUST := """
shader_type canvas_item;
varying vec2 at;
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	float l = dot(c.rgb, vec3(0.4, 0.45, 0.15));
	if (r2(floor(UV / TEXTURE_PIXEL_SIZE / 2.0)) > 0.66 && l > 0.1) c.rgb = mix(vec3(0.60, 0.55, 0.74), vec3(0.98, 0.94, 0.97), min(1.0, l * 2.2));
	COLOR = c * COLOR;
}
"""
var S
var minds: Array = []
var _mat: ShaderMaterial
var _wet: Node2D
var _slowed := false


func _init(on) -> void:
	S = on
	_mat = ShaderMaterial.new()
	_mat.shader = Shader.new()
	_mat.shader.code = CRUST
	_wet = Node2D.new()
	_wet.material = S._mirror.material
	_wet.draw.connect(_draw_wet)
	S._mirror.get_parent().add_child(_wet)
	S._mirror.get_parent().move_child(_wet, S._mirror.get_index() + 1)


## (tomb.gd asks its floor's `_tomb` for this too: one that comes alone)
func swarm(L: Array) -> void:
	var c := Vector2.ZERO
	for m in L:
		c += m.world / L.size()
	var q := Mind.new(S.monsters, L, c, [])
	for b in q.S.B:
		b["s"].material = _mat
	minds.append(q)


func step(dt: float) -> void:
	minds = minds.filter(func(q): return q.step(dt))
	var on: bool = minds.any(func(q): return q.on_him())
	if on or _slowed:
		S.hero.nettle_k = 0.8 if on else 1.0
		_slowed = on
	_wet.queue_redraw()


func _draw_wet() -> void:
	var see: Rect2 = S._seen()
	for q in minds:
		var c := Iso.to_screen(q.S.lead.x, q.S.lead.y)
		if not see.has_point(c):
			continue
		var how := Color(S.shiver(q.S.lead), 1, 1, 0.8)
		for b in q.S.B:
			var s: Sprite2D = b["s"]
			if s.visible:
				_wet.draw_set_transform_matrix(Transform2D(Vector2(1, 0), Vector2(0, -1), Vector2(0, 2.0 * roundf(Iso.to_screen(b["p"].x, b["p"].y).y))))
				_wet.draw_texture_rect_region(s.texture, Rect2(s.position + s.offset, s.region_rect.size), s.region_rect, how)


func gone() -> void:
	if _slowed and is_instance_valid(S.hero):
		S.hero.nettle_k = 1.0
	minds = []
	Tomb._due = {}
	Tomb._linens = {}
