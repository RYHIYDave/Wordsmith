## ONE OF THE SALT FLAT'S THREE AS A PUPPET: its pictures, stood and mirrored on the flat, played as it is told. The film of their moves is made
## with these (check_salt_folk.gd); their own rules are the next step's, and will show them the same way.
extends RefCounted

const Colours := preload("res://scripts/saltfolk/salt_colours.gd")
const Fx := preload("res://scripts/saltfolk/salt_fx.gd")
const Iso := preload("res://scripts/iso.gd")
const FPS := 30.0
var kind := ""
var art
var S
var world := Vector2.ZERO
var face := Vector2(1, 0)
var list := "idle"
var t := 0.0
var speed := 1.0
var back := false
var loops := true
var wide := 16.0
var wake = null
var said := {}
var sprite := Sprite2D.new()
var wet := Sprite2D.new()
var shade := Polygon2D.new()
var gone := false


func _init(k: String, flat, at: Vector2, to: Vector2, l := "idle") -> void:
	kind = k
	S = flat
	art = Colours.art(k)
	world = at
	face = to
	list = l
	for s in [sprite, wet]:
		s.centered = false
	sprite.material = Colours.own(k)
	wet.material = Colours.mirrored(k, S)
	wet.modulate = Color(0, 1, 1, 0.8)
	wide = {"salt_worm": 11.0, "salt_crab": 27.0, "salt_cultist": 19.0}[k]
	S.stands.add_child(sprite)
	var under: Node = S._mirror.get_parent()
	under.add_child(wet)
	under.move_child(wet, S._mirror.get_index() + 1)
	var pts := PackedVector2Array()
	for i in 20:
		pts.append(Vector2(cos(i * TAU / 20.0), sin(i * TAU / 20.0) * 0.44) * wide)
	shade.polygon = pts
	shade.color = Color(0.09, 0.05, 0.15, 0.42)
	S.flats.add_child(shade)
	step(0.0)


func play(l: String, loop := false, sp := 1.0, from := 0.0) -> void:
	list = l
	loops = loop
	speed = sp
	t = from
	back = false


func frame() -> int:
	var n: int = art.count(0, list)
	var f := int(t * FPS)
	f = posmod(f, n) if loops else mini(f, n - 1)
	return n - 1 - f if back else f


func done() -> bool:
	return not loops and t * FPS >= art.count(0, list)


func step(dt: float) -> void:
	t += dt * speed
	var p := Iso.to_screen(world.x, world.y).round()
	var F: Dictionary = art.frame(face.x, face.y, list, frame())
	sprite.texture = F["tex"]
	sprite.offset = F["offset"]
	sprite.position = p
	# (the same picture turned over at its foot: read out of its sheet, as the flat's mirror needs a region of its own)
	var tex: AtlasTexture = F["tex"]
	wet.texture = tex.atlas
	wet.region_enabled = true
	wet.region_rect = tex.region
	wet.flip_v = true
	wet.offset = Vector2(F["offset"].x, -(tex.region.size.y + F["offset"].y))
	wet.position = p
	var under: bool = kind == "salt_worm" and list in ["walk", "attack", "idle", "reel"]
	wet.visible = sprite.visible and not (kind == "salt_worm" and list == "walk")
	shade.visible = sprite.visible and not under
	shade.position = p
	if wake != null and is_instance_valid(wake):
		wake.reach_to(p)


## One step of `v` tiles; crabs go sideways: which of their two ways is told by which side of them it lies on.
func go(v: Vector2) -> void:
	world += v


func swims(yes: bool) -> void:
	if yes and wake == null:
		wake = Fx.make("wake", Vector2.ZERO, 1.0)
		var under: Node = S._mirror.get_parent()
		under.add_child(wake)
		under.move_child(wake, S._mirror.get_index())
	elif not yes and wake != null:
		if is_instance_valid(wake):
			wake.on = false
		wake = null


func free_it() -> void:
	swims(false)
	gone = true
	for n in [sprite, wet, shade]:
		n.queue_free()
