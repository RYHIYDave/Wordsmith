## THE DROWNED EYE'S ENTRANCE, ITS STILLS (floor 10; src/art/eye_scene.ts; act1/eye_scene.gd): `--only=eyescene --shots=<dir>
## --pics=<dir of the painted pictures> [--part=ground|poses]`. PICTURES ONLY, nothing moves and nothing of it is in the game.
##   ground: on each of floor 10's layings, the stone as the hero first steps onto it, and as the scene would have it (the camera close).
##   poses:  the scene's moments, each held still, at the phone's size and the scene's own zoom.
extends RefCounted

const F := preload("res://scripts/act1/colossus_fight.gd")
const LAYINGS := ["floor10v3", "floor10v3_n1", "floor10v3_n3", "floor10v3_n4"]

var M
var h
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	M.loot.taught = true
	M.loot.ring_lit = true
	M.visit_roll = false
	var only: String = M._arg("lay")
	for lay in (LAYINGS if only == "all" else [only if only != "" else "floor10v3"]):
		await _come(lay)
		if M._arg("part") == "ground":
			await _ground(lay)
		else:
			await _poses(lay)
	print("EYESCENE: done")


## Onto the stone of floor 10 laid as `lay`, the floor's monsters gone, he himself held still (his fight never begun).
func _come(lay: String) -> void:
	_quiet()
	var NF = preload("res://scripts/new_floor.gd")
	NF.on = lay != "floor10v3"
	if NF.on:
		M.visit_keep = {"place": "floor10", "seed": 1, "layout": lay}
	M.go_to("floor10", "start")
	await M._wait(3.0)
	for m in M._monsters.list.duplicate():
		if not is_instance_valid(m):
			continue
		if m.boss:
			m.set_process(false)
			m.set_physics_process(false)
		else:
			m.visible = false
			m.queue_free()
			M._monsters.list.erase(m)
	M._monsters.set_process(false)
	if M.stone != null:
		M.stone.met = true
	M.sight.see_all()
	_stand(8.5, 10.4)
	await M._wait(1.5)
	_quiet()
	print("EYESCENE %s: the stone at %s, the view %s" % [lay, M.stone.stone, M.get_viewport().get_visible_rect().size])


func _stand(u: float, v: float) -> void:
	h.world = F.stone_to_world(M.stone.stone, u, v)
	h.auto_dir = Vector2.ZERO
	h._turn(Vector2(-sqrt(0.5), -sqrt(0.5)))


func _quiet() -> void:
	M.loot.offer = ""
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	if M._hud != null:
		M._hud.card = {}
		M._hud.floor_card = {}
	if M.guide != null:
		M.guide._speak = {}


func _shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _ground(lay: String) -> void:
	await _shot("%s_step" % lay)


func _poses(_lay: String) -> void:
	var Scene = load("res://scripts/act1/eye_scene.gd")
	var s = Scene.new()
	s.main = M
	s.hero = h
	s.stone = M.stone.stone
	s.pics = M._arg("pics")
	M._monsters.add_child(s)
	var want: String = M._arg("pose")
	for p in Scene.POSES:
		if want != "" and want != p:
			continue
		s.pose(p)
		_stand(s.at.x, s.at.y)
		await M._wait(0.7)
		await _shot(p)
	s.queue_free()

