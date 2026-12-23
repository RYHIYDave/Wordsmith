## STILLS OF THE CANTOR'S ENTRANCE IN THE GAME (step 1; not the entrance): each pose's picture (tools/cantor_scene_peek.ts) stood where
## the scene would have it, the entrance's own camera and bars on it, and the screen kept. To run it: this file copied for the run to
## godot/scripts/boss_cines/cantor.gd (never committed there), WS_CANTOR_STILLS=<the peek's folder>, WS_CANTOR_OUT=<a folder>,
## WS_LAYING=<one of floor 8's>, WS_BOSSINTRO_FILM=1 and --only=bossintro --bosskind=cantor --bossintros=1.
extends RefCounted
const Iso := preload("res://scripts/iso.gd")
const ENTRANCE := {
	"long": 14.0, "zoom": 1.8, "toward": 1.0, "up": 92.0, "ease": 10.0, "hero_out": true,
	"beats": [{"t": 0.0, "do": "own", "fn": "stills"}],
}
## (where he stops in each laying, his echoes D tiles to either side of him across the screen, and where he starts his walk)
const STOP := {"floor8v3": Vector2(24, 22), "floor8v3_n1": Vector2(22, 44), "floor8v3_n2": Vector2(47, 21), "floor8v3_n3": Vector2(35, 22)}
const D := 2.2

static func pic(c, key: String, at: Vector2, info: Dictionary, before := 0.0) -> Sprite2D:
	var look = c.m.mgr.main.look
	var s := Sprite2D.new()
	s.centered = false
	s.texture = ImageTexture.create_from_image(Image.load_from_file(OS.get_environment("WS_CANTOR_STILLS").path_join(key + ".png")))
	s.position = Iso.to_screen(at.x, at.y) + Vector2(0, before)
	s.offset = -Vector2(info[key]["ax"], info[key]["ay"]) - Vector2(0, before)
	look.stands.add_child(s)
	return s

static func wall(c, p: Vector2, way: Vector2) -> float:
	var k := 0.0
	while k < 12.0 and c.m.mgr.map.walkable(floori(p.x + way.x * k), floori(p.y + way.y * k)):
		k += 0.05
	return k

static func snap(c, name: String) -> void:
	await RenderingServer.frame_post_draw
	c.get_viewport().get_texture().get_image().save_png(OS.get_environment("WS_CANTOR_OUT").path_join(name + ".png"))

static func stills(c, _b) -> void:
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(OS.get_environment("WS_CANTOR_STILLS").path_join("stills.json")))
	var lay := OS.get_environment("WS_LAYING")
	var M: Vector2 = STOP[lay]
	var L := M + Vector2(-D, D)
	var R := M + Vector2(D, -D)
	var wl := wall(c, L, Vector2(-1, 0))
	var wr := wall(c, R, Vector2(0, -1))
	var far := M - Vector2(2.7, 2.7)
	print("CANTOR STILLS %s: hero %s, he waits at %s, stops %s, walls %.2f and %.2f tiles behind his echoes' places" % [lay, c.hero.world, c.m.world, M, wl, wr])
	var tree: SceneTree = c.get_tree()
	c.m._sprite.self_modulate.a = 0.0
	c.m.world = far
	c.m._place()
	var on: Array = [pic(c, "far", far, info), pic(c, "haze", far + Vector2(0.9, 0.9), info)]
	await snap(c, lay + "_far")
	for s in on: s.queue_free()
	var shots := {
		"walk": [["walk", M - Vector2(1.0, 1.0)], ["haze", far - Vector2(0.2, 0.2)]],
		"out": [["stand", M], ["outL", L - Vector2(wl - 0.1, 0)], ["outR", R - Vector2(0, wr - 0.1)]],
		"three": [["answer", M], ["answerL", L], ["answerR", R]],
	}
	for k in shots:
		c.m.world = shots[k][0][1]
		c.m._place()
		on = []
		for q in shots[k]: on.append(pic(c, q[0], q[1], info))
		await tree.create_timer(2.0).timeout
		await snap(c, lay + "_" + k)
		for s in on: s.queue_free()
	c.m._sprite.self_modulate.a = 1.0
