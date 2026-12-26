## THE HERO BEHIND THE WOLF, OR BEHIND HIS ICE (act1/wolf_hunt.gd): the wolf is four times as long as a hero, a piece of the fall as broad as two, and who stands behind either would be
## gone. Where its picture covers the hero, the hero is seen through it: the same picture, thin, over it. Only here, only then, and never anything but the hero himself.
extends Sprite2D

const Iso := preload("res://scripts/iso.gd")

var hero
var m
var ice
var k := 0.0


func _init() -> void:
	name = "wolf_behind"
	z_index = 1
	centered = false
	visible = false
	process_priority = 60


func _process(dt: float) -> void:
	if not is_instance_valid(hero) or not is_instance_valid(m) or m._sprite == null or hero._sprite == null:
		queue_free()
		return
	var S: Sprite2D = hero._sprite
	# (does he cover him: his picture's box, drawn in to where the body is, over the hero's chest)
	var over := false
	if m._sprite.visible and m._sprite.texture != null and not m.dead and m.position.y > hero.position.y + 3.0:
		var size: Vector2 = m._sprite.texture.get_size() * m._sprite.scale
		var at: Vector2 = m.position + m._sprite.position + m._sprite.offset * m._sprite.scale
		over = Rect2(at + size * Vector2(0.10, 0.12), size * Vector2(0.80, 0.80)).has_point(hero.position - Vector2(0, 30))
	if not over and ice != null and is_instance_valid(ice):
		for b in ice.blocks:
			if is_instance_valid(b) and b.state == "stands" and b.position.y > hero.position.y + 3.0 and b.box().has_point(hero.position - Vector2(0, 30)):
				over = true
	k = move_toward(k, 0.55 if over else 0.0, dt * 5.0)
	visible = k > 0.02 and S.is_visible_in_tree()
	if not visible:
		return
	texture = S.texture
	material = S.material
	region_enabled = S.region_enabled
	if S.region_enabled:
		region_rect = S.region_rect
	offset = S.offset
	centered = S.centered
	flip_h = S.flip_h
	rotation = S.rotation
	scale = S.scale * hero.scale
	position = hero.position + S.position
	self_modulate = S.self_modulate
	modulate = Color(hero.modulate.r * S.modulate.r, hero.modulate.g * S.modulate.g, hero.modulate.b * S.modulate.b, k)
