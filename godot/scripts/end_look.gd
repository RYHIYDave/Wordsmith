## A BOSS'S END IS LOOKED AT: from the blow that fells him the picture goes to him and near, stays till his end has played and a while after it, and goes back to the hero.
## The hero stays in it, wherever he goes: it leans no further from him than that (hero.gd look_want, look_zoom_want: asked for each frame).
##   EndLook.on(m, hero, how near (1 as ever), seconds, how high over his feet it looks, screen dots, how long it takes to go back)
extends Node

const Iso := preload("res://scripts/iso.gd")

var m
var hero
var near := 1.4
var secs := 5.0
var high := 60.0
var back := 1.2
var t := 0.0
var _spot := Vector2.ZERO
var _place := ""


static func on(who, him, zoom: float, long: float, up := 60.0, home := 1.2) -> void:
	if him == null or not is_instance_valid(him) or who.mgr == null:
		return
	var n = load("res://scripts/end_look.gd").new()
	n.m = who
	n.hero = him
	n.near = zoom
	n.secs = long
	n.high = up
	n.back = home
	n._spot = Iso.to_screen(who.world.x, who.world.y)
	n._place = str(who.mgr.main.place) if who.mgr.main != null else ""
	n.process_priority = -10
	who.mgr.add_child(n)


func _process(dt: float) -> void:
	t += dt
	if t > secs + back or not is_instance_valid(hero) or not hero.alive or hero.scene_on or hero.monsters == null or (hero.monsters.main != null and str(hero.monsters.main.place) != _place):
		queue_free()
		return
	var k := 1.0 - smoothstep(secs, secs + back, t)
	var see: Vector2 = hero.get_viewport_rect().size / near
	var c := _spot - Vector2(0, high)
	c.x = clampf(c.x, hero.position.x - see.x * 0.5 + 70.0, hero.position.x + see.x * 0.5 - 70.0)
	c.y = clampf(c.y, hero.position.y - see.y * 0.5 + 24.0, hero.position.y + see.y * 0.5 - 90.0)
	hero.look_pace = 4.0
	hero.look_want = (c - hero.position + Vector2(0, 24)) * k + Vector2(0.01, 0)
	hero.look_zoom_want = lerpf(1.0, near, k)
