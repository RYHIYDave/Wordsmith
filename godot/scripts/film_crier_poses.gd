## THE CRIER'S ENTRANCE, ITS GREAT POSES AS STILLS (step one: docs/audit/2026-12-23/crier). Nothing of the game reads this file.
## `--only=crierposes --shots=<ABS dir>` with WS_CRIER_PROPS=<ABS dir>, the pictures `npx tsx tools/bake_crier_entrance.ts props <dir>` made: the
## real floor 11, the real light, the camera his scene would have. The hero is a Warrior.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const Save := preload("res://scripts/save.gd")
const Ground := preload("res://scripts/act1/boss_ground.gd")
## (src/art/crier_scene.ts SCENE_WAY; how far off he halts; how far he has marched to it)
const WAY := Vector2(0.4695, -0.8829)
const FAR := 7.0
const MARCH := 4.5

var M
var h
var look
var pics := {}
var props := ""
var laid: Array = []
var bars: CanvasLayer


func pic(n: String, world: Vector2, layer: Node, up := 0.0, sort := 0.0) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = ImageTexture.create_from_image(Image.load_from_file(props.path_join(n + ".png")))
	s.centered = false
	s.position = Iso.to_screen(world.x, world.y) + Vector2(0, sort)
	s.offset = -Vector2(pics[n]["ax"], pics[n]["ay"]) - Vector2(0, up + sort)
	layer.add_child(s)
	laid.append(s)
	return s


func glow(at: Vector2, r: float, c: Color) -> void:
	var g := Sprite2D.new()
	g.texture = Glow.tex()
	g.material = Glow.added()
	g.position = at
	g.scale = Vector2.ONE * (2.0 * r / g.texture.get_width())
	g.modulate = c
	g.z_index = 51
	look.stands.add_child(g)
	laid.append(g)


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	props = OS.get_environment("WS_CRIER_PROPS")
	pics = JSON.parse_string(FileAccess.get_file_as_string(props.path_join("list.json")))
	M.set_class("warrior", true)
	Save.restore_run(M, M.trial_run("warrior", 11))
	M.loot.derive()
	await M.go_to("floor11", "down")
	await M._wait(1.0)
	look = M.look
	var boss = null
	for m in M._monsters.list.duplicate():
		if m.boss:
			boss = m
		else:
			M._monsters.take_off(m)
	if M.sight != null:
		M.sight.see_all()
	# (where his ground meets one who comes in by its lane, as doors.gd asks)
	var met := Vector2(78.0, 58.5)
	while not Ground.inside(Ground.of(11), met) and met.x < 95.0:
		met.x += 0.05
	print("CRIERPOSES he stands at %s, his ground meets the hero at %s" % [boss.world, met])
	h.world = met
	h.held = 99.0
	var at: Vector2 = met + WAY * FAR
	boss.world = Vector2(100, 66)
	boss.visible = false
	h.face = WAY
	M._hud.visible = false
	if M._mini != null:
		M._mini.visible = false
	if M._touch != null:
		M._touch.visible = false
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	bars = CanvasLayer.new()
	bars.layer = 20
	M.add_child(bars)
	for i in 2:
		var r := ColorRect.new()
		r.color = Color.BLACK
		r.size = Vector2(V.x, roundf(V.y * 0.09))
		r.position = Vector2(0, 0 if i == 0 else V.y - r.size.y)
		bars.add_child(r)
	await M._wait(1.2)
	var only := OS.get_environment("WS_CRIER_STILL")
	# [name, his picture, where he is, the camera's place (from him to the hero, and up), zoom]
	for S in [["first", "march", at + WAY * MARCH, 0.45, 40.0, 1.0], ["halt", "halt", at, 0.12, 60.0, 1.7], ["breath", "breath", at, 0.2, 62.0, 1.6], ["shout", "shout", at, 0.5, 62.0, 1.2]]:
		if only != "" and only != S[0]:
			continue
		var him: Vector2 = S[2]
		var state: String = {"first": "hang", "halt": "hang", "breath": "lean", "shout": "flat"}[S[0]]
		_square(at, state)
		var foot := Iso.to_screen(him.x, him.y)
		var bell: Vector2 = foot + {"first": Vector2(-55, -80), "halt": Vector2(-46, -106), "breath": Vector2(-56, -112), "shout": Vector2(-79, -58)}[S[0]]
		var sh := Sprite2D.new()
		sh.texture = Glow.tex()
		sh.position = foot
		sh.scale = Vector2(120.0, 52.0) / float(sh.texture.get_width())
		sh.modulate = Color(0, 0, 0, 0.75)
		look.flat_layer.add_child(sh)
		laid.append(sh)
		pic(S[1], him, look.stands)
		glow(bell, 40.0 if S[0] in ["breath", "shout"] else 22.0, Color("#ff5a8a", 0.55))
		h._sprite.visible = S[0] != "shout"
		h._tails_back.visible = S[0] != "shout"
		h._tails_front.visible = S[0] != "shout"
		if S[0] == "shout":
			pic("ground", him, look.flat_layer)
			var rg := pic("rings", him, look.stands, 0.0, 40.0)
			rg.modulate.a = 0.85
			pic("hero", h.world, look.stands)
		h.face = (him - h.world).normalized()
		var z: float = S[5]
		var aim: Vector2 = (foot + Vector2(0, -S[4])).lerp(h.position + Vector2(0, -S[4]), S[3])
		for i in 30:
			h.held = 99.0
			h._cam.zoom = Vector2(z, z)
			h.lean = aim - h.position - Vector2(0, -24)
			look.spot(foot / 2.0 + Vector2(0, -30), 90.0, 1.0)
			await M.get_tree().process_frame
		await M._snap(dir.path_join("crier_%s.png" % S[0]))
		print("CRIERPOSES %s at %s, hero %s, zoom %.2f" % [S[0], him, h.world, z])
		for s in laid:
			s.queue_free()
		laid = []


## His square dressed: banners and lanterns along its two far walls, as the air has them.
func _square(at: Vector2, state: String) -> void:
	var lamp: String = {"hang": "lit", "lean": "lean", "flat": "out"}[state]
	var n := 0
	for y in [46.5, 49.0, 51.5, 54.0, 61.5, 64.0, 66.5]:
		n += 1
		var w := Vector2(82.05, y)
		# (drawn toward the bell as he breathes in, thrown from it as he shouts)
		var past: bool = y > at.y - 0.5
		var side: String = ("back" if past else "on") if state == "lean" else ("on" if past else "back")
		if n % 2 == 1:
			pic("banner_w_%s_%s" % [side, state], w, look.stands, 0.0, 3.0)
		else:
			pic("lamp_w_%s_%s" % [side, lamp], w, look.stands, 0.0, 3.0)
			if lamp != "out":
				glow(Iso.to_screen(w.x, w.y) + Vector2(18, -70), 60.0, Color("#ffb060", 0.42))
	if state == "flat":
		pic("slates", Vector2(82.05, 54.5), look.stands, 0.0, 4.0)
		pic("slates2", Vector2(82.05, 50.0), look.stands, 0.0, 4.0)
