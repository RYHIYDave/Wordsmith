## STILLS OF THE CANTOR'S ENTRANCE IN THE GAME (step 1; not the entrance): each pose's picture (tools/cantor_scene_peek.ts) stood where
## the scene would have it, the entrance's own camera and bars on it, and the screen kept. To run it: this file copied for the run to
## godot/scripts/boss_cines/cantor.gd (never committed there), WS_CANTOR_STILLS=<the peek's folder>, WS_CANTOR_OUT=<a folder>,
## WS_LAYING=<one of floor 8's>, WS_BOSSINTRO_FILM=1 and --only=bossintro --bosskind=cantor --bossintros=1.
extends RefCounted
const Iso := preload("res://scripts/iso.gd")
const ENTRANCE := {
	"long": 9.0, "zoom": 1.8, "toward": 1.0, "up": 92.0, "ease": 10.0, "hero_out": true, "no_ring": true,
	"beats": [{"t": 0.0, "do": "own", "fn": "stills"}],
}
## (where he stops in each laying, his echoes D tiles to either side of him across the screen, and where he starts his walk)
const STOP := {"floor8v3": Vector2(24, 22), "floor8v3_n1": Vector2(22.5, 43.5), "floor8v3_n2": Vector2(48, 22), "floor8v3_n3": Vector2(36, 21.5)}
const D := 2.2
## (how far past the last floor he can walk on the rock's drawn face is, tiles)
const FACE := 0.45
const Glow := preload("res://scripts/figure_glow.gd")

## The day sunk to `a` behind them (over the walls, under the figures), and a light at each of `at`: [place, colour, strength].
static func light(c, a: float, at: Array) -> Array:
	var out := []
	var dim := Polygon2D.new()
	dim.polygon = PackedVector2Array([Vector2(-900, -700), Vector2(900, -700), Vector2(900, 700), Vector2(-900, 700)])
	dim.position = c.m.position
	dim.color = Color(0.09, 0.03, 0.12, a)
	dim.z_index = 1
	c.m.mgr.main.look.stands.add_child(dim)
	out.append(dim)
	for q in at:
		for big in [[Vector2(300, 330), Vector2(0, -90), 1.0], [Vector2(230, 100), Vector2(0, 0), 0.5]]:
			var s := Sprite2D.new()
			s.texture = Glow.tex()
			s.material = Glow.added()
			s.scale = big[0] / 64.0
			s.position = Iso.to_screen(q[0].x, q[0].y) + big[1]
			s.modulate = Color(q[1], q[2] * big[2])
			s.z_index = 1
			c.m.mgr.main.look.stands.add_child(s)
			out.append(s)
	return out

static func pic(c, key: String, at: Vector2, info: Dictionary, before := 0.0) -> Sprite2D:
	var look = c.m.mgr.main.look
	var s := Sprite2D.new()
	s.centered = false
	s.texture = ImageTexture.create_from_image(Image.load_from_file(OS.get_environment("WS_CANTOR_STILLS").path_join(key + ".png")))
	s.position = Iso.to_screen(at.x, at.y) + Vector2(0, before)
	s.offset = -Vector2(info[key]["ax"], info[key]["ay"]) - Vector2(0, before)
	s.z_index = 2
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

## The camera set by hand: its middle `off` (screen units) from where he stops, at `z`: the scene's own shot of the three is still to be written.
static func look_at(c, M: Vector2, off: Vector2, z: float) -> void:
	c.set_process(false)
	c.hero._cam.zoom = Vector2(z, z)
	c.hero.lean = Iso.to_screen(M.x, M.y) + off - c.hero.position - Vector2(0, -24)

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
	c.m.modulate.a = 0.0
	for n in c.main.get_children():
		if n.get_script() != null and str(n.get_script().resource_path).ends_with("touch.gd"):
			n.visible = false
	c.m.world = far
	c.m._place()
	var on: Array = [pic(c, "far", far, info), pic(c, "haze", far + Vector2(0.9, 0.9), info)]
	c._beat({"do": "shot", "kind": "both", "zoom": 1.0, "secs": 0.1, "t": c.t})
	await tree.create_timer(1.0).timeout
	await snap(c, lay + "_far")
	c._shot = {}
	c._hero_in = 0
	for s in on: s.queue_free()
	var shots := {
		"walk": [["walk", M - Vector2(1.0, 1.0)], ["haze", far - Vector2(0.2, 0.2)]],
		"out": [["stand", M], ["outL", L - Vector2(wl + FACE, 0)], ["outR", R - Vector2(0, wr + FACE)]],
		"three": [["answer", M], ["answerL", L], ["answerR", R]],
	}
	for k in shots:
		c.m.world = shots[k][0][1]
		c.m._place()
		on = []
		if k == "out":
			on = light(c, 0.2, [[shots[k][1][1], Color("#ff4f8a"), 0.22], [shots[k][2][1], Color("#ff4f8a"), 0.22]])
		if k == "three":
			on = light(c, 0.5, [[M, Color("#ffb070"), 0.4], [L, Color("#ff4f8a"), 0.34], [R, Color("#ff4f8a"), 0.34]])
		for q in shots[k]: on.append(pic(c, q[0], q[1], info))
		# (the hero whole in the frame, or whole out of it: in _n2 and _n3 he is close by on the left)
		var near: bool = lay in ["floor8v3_n2", "floor8v3_n3"]
		if k == "out":
			look_at(c, M, Vector2(-10.0 if near else 0.0, -84.0), 1.5 if near else 1.6)
		else:
			look_at(c, M if k == "three" else shots[k][0][1], Vector2(34.0 if near else 0.0, -100.0), 1.8)
		await tree.create_timer(0.8).timeout
		await snap(c, lay + "_" + k)
		for s in on: s.queue_free()
	tree.quit()
