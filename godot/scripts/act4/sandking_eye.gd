## THE CAMERA OF THE KING OF THE OPEN DUNES' FIGHT (act4/sandking.gd): he is the biggest thing there is, so the picture is drawn back and
## looks between the hero and him, a third of the way to him, so that all of him is in it, his tail at its height too, within 8 tiles.
##   The hero is never under the buttons nor the bars along the top (kept clear of both before all else), and never smaller than BACK of what
##   he is. It goes softly: how far it looks from the hero is eased, never where he is, so it neither lags behind him nor jolts as the
##   king goes under or comes up. Under the sand it looks less far, for his ripple goes round and round.
## It lets go when he lies buried, when the hero is far off or has fallen, and while an entrance has the picture (boss_cine.gd).
extends Node

const Cine := preload("res://scripts/boss_cine.gd")
const BACK := 0.8
const EASE := 2.2
const TOWARD := 0.34
const TOWARD_UNDER := 0.2
## (picture pixels: how far his pictures reach over, under and to either side of the ground he stands on: tail and sweep at their widest)
const TALL := 490.0
const LOW := 235.0
const WIDE := 565.0
## (and on the screen: what the bars take at its top, the buttons at its foot; the hero's own height)
const TOP := 62.0
const FOOT := 84.0
const HERO := 92.0
const FAR := 22.0

var m
var hero
## (how far it looks from the hero now)
var look := Vector2.ZERO
var held := false
## (for the checks: how often his picture was cut by the edge while within 8 tiles, frames of how many)
static var cut := 0
static var seen := 0
static var least := 1.0


func _process(dt: float) -> void:
	if not is_instance_valid(m) or not is_instance_valid(hero) or hero._cam == null:
		_let_go()
		return
	if Cine._on != null and is_instance_valid(Cine._on):
		look = Vector2.ZERO
		held = false
		return
	var here: bool = hero.alive and m.state != "sleep" and not m.waits and m.h2.a1.get("grave") == null and hero.world.distance_to(m.world) < FAR
	if not here and not held:
		return
	held = true
	var cam: Camera2D = hero._cam
	var z := cam.zoom.x
	var want := BACK if here else 1.0
	z += (want - z) * (1.0 - exp(-dt * EASE))
	if absf(want - z) < 0.002:
		z = want
	cam.zoom = Vector2(z, z)
	var to := _toward(get_viewport().get_visible_rect().size / 2.0 / z, z) if here else Vector2.ZERO
	look += (to - look) * (1.0 - exp(-dt * EASE * 1.3))
	if not here and look.length() < 0.6 and z == 1.0:
		_let_go()
		return
	hero.lean = look
	if here:
		least = minf(least, z)
		_count(get_viewport().get_visible_rect().size / 2.0 / z, z)


## Where it should look, from the hero: `half` the picture's half size as it is drawn back.
func _toward(half: Vector2, z: float) -> Vector2:
	var b: Vector2 = m.position - hero.position
	var under: bool = m.h2.a1.get("under") != null
	var at := b * (TOWARD_UNDER if under else TOWARD)
	if not under:
		# (all of him in it)
		at.y = clampf(at.y, b.y + LOW - half.y, b.y - TALL + half.y + 24.0) if b.y + LOW - half.y < b.y - TALL + half.y + 24.0 else b.y - TALL + half.y + 24.0
		at.x = clampf(at.x, b.x + WIDE - half.x, b.x - WIDE + half.x)
	# (and the hero clear of the buttons and of the bars, whatever becomes of the king)
	at.y = clampf(at.y, 24.0 - half.y + FOOT / z + 12.0, 24.0 + half.y - TOP / z - HERO)
	at.x = clampf(at.x, -half.x + 150.0, half.x - 150.0)
	return at


func _count(half: Vector2, _z: float) -> void:
	var s: Sprite2D = m._sprite
	if m.h2.a1.get("under") != null or not s.visible or s.texture == null or hero.world.distance_to(m.world) > 8.0:
		return
	seen += 1
	var r := Rect2(m.position + s.position + s.offset * s.scale, s.texture.get_size() * s.scale)
	var eye: Vector2 = hero.position + Vector2(0, -24) + look
	if r.position.y < eye.y - half.y - 4.0 or r.end.y > eye.y + half.y + 4.0 or r.position.x < eye.x - half.x - 4.0 or r.end.x > eye.x + half.x + 4.0:
		cut += 1


func _let_go() -> void:
	look = Vector2.ZERO
	if held and is_instance_valid(hero):
		hero.lean = Vector2.ZERO
		if hero._cam != null:
			hero._cam.zoom = Vector2.ONE
	held = false


func _exit_tree() -> void:
	_let_go()
