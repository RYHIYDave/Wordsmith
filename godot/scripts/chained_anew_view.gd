## THE CAMERA WHILE HE HOLDS THE BALL OVER HIS HEAD (chained_anew.gd CHAINED_ANEW only): up, and OFF of its size off, so that neither his hands nor his cage
## touch his name at the top of the screen; as he lets it go, back. Put on the hero by chained.gd as the move begins; it gives the camera back by itself,
## whatever becomes of him or of the move, and does nothing while a scene has the camera.
extends Node

const Cine := preload("res://scripts/boss_cine.gd")

## (at most 8% off)
const OFF := 0.92
## (from, till: seconds of the move's own clock)
const FROM := 1.2
const TILL := 2.36
const IN := 0.32
const OUT := 0.45
## (his height with it held over him, and what his name and its bar, the signs of his words and his call take of the screen: pixels)
const TALL := 222.0
const NAME := 134.0
const MOST := 180.0

var m
var hero
## (for the check: how far it has come, 0 to 1, and where his height comes to on the screen)
var k := 0.0
var top := 999.0


func _process(dt: float) -> void:
	if not is_instance_valid(hero) or hero._cam == null:
		queue_free()
		return
	if Cine._on != null and is_instance_valid(Cine._on):
		queue_free()
		return
	var act = m.h2.act if is_instance_valid(m) and not m.dead and m.h2 != null else null
	var his: bool = act != null and m.h2.ACTS[int(act["i"])]["id"] == "ball" and hero.alive
	var t: float = float(act["t"]) if his else 99.0
	k = move_toward(k, 1.0 if t >= FROM and t < TILL else 0.0, dt / (IN if t < TILL else OUT))
	if k <= 0.0 and t >= FROM:
		hero.lean = Vector2.ZERO
		hero._cam.zoom = Vector2.ONE
		queue_free()
		return
	var e := k * k * (3.0 - 2.0 * k)
	var z := lerpf(1.0, OFF, e)
	hero._cam.zoom = Vector2(z, z)
	if is_instance_valid(m):
		# (as far up as it must be, and no farther than MOST)
		var half: float = m.get_viewport().get_visible_rect().size.y / 2.0
		var up: float = m.position.y - TALL - (hero.position.y - 24.0)
		_need = clampf(up + (half - NAME) / OFF, -MOST, 0.0)
		top = half + (up - hero.lean.y) * z
	hero.lean = Vector2(0.0, _need * e)


var _need := 0.0


static func begin(boss, who) -> void:
	if who == null or who._cam == null or who.has_node("CoView"):
		return
	var v = (load("res://scripts/chained_anew_view.gd") as GDScript).new()
	v.name = "CoView"
	v.m = boss
	v.hero = who
	who.add_child(v)
