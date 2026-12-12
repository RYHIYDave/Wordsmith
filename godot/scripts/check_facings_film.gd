## THE MONSTERS' TRUE FACINGS ON FILM (docs/art/facings.md; art Monsters 9), for the owner to look at: figures walking round the
## hero (the Brawler standing, his baked pictures) on circles, so that each turns every way, drawn by the game's own figure code
## (baked_figure.gd side_of and frame, the switch FACINGS as asked: --facings=1). Every frame saved as a picture (--shots=<dir>,
## frame_<n>.png, 30 a second), to be made a film (tools/facings_all_film.sh). Each side it is drawn from logged as it changes
## ("FILM <figure> <t> side <s>"), so that a pop between sides can be found.
##   -- --only=facings_film --facings=1 --figures=deer,hound,rat --seconds=12 --zoom=2 --radius=70 --shots=<dir>
extends RefCounted

const BakedFigure := preload("res://scripts/baked_figure.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")
const DIR := "res://assets/monsters"
const FPS := 30.0


func _num(M, key: String, d: float) -> float:
	return float(M._arg(key)) if M._arg(key) != "" else d


func run(M, _hero, _dir: String) -> void:
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	var bl = JSON.parse_string(FileAccess.get_file_as_string("res://assets/breach/lists.json"))
	var names: PackedStringArray = M._arg("figures").split(",", false)
	var seconds := _num(M, "seconds", 12.0)
	var zoom := _num(M, "zoom", 2.0)
	var radius := _num(M, "radius", 70.0)
	var turn := _num(M, "turn", 6.0)
	var shots: String = M._arg("shots")
	var size: Vector2 = M.get_viewport().get_visible_rect().size
	var mid := size * Vector2(0.5, 0.55)
	var layer := CanvasLayer.new()
	layer.layer = 100
	M.add_child(layer)
	var ground := ColorRect.new()
	ground.color = Color("#2a2838")
	ground.size = size
	layer.add_child(ground)
	# (the hero, standing, facing down and to the right)
	var hero = BakedHero.new("res://assets/heroes", "brawler")
	var hs := Sprite2D.new()
	hs.centered = false
	layer.add_child(hs)
	var figs: Array = []
	for k in names.size():
		var name := names[k]
		if not info.has(name) and bl is Dictionary and bl.has(name):
			info[name] = bl[name]
		var f = BakedFigure.new(DIR, name, info)
		var list := "walk" if f.has("walk") else "idle"
		var s := Sprite2D.new()
		s.centered = false
		layer.add_child(s)
		var fps: float = f._fps[f._names[list]] if f._fps[f._names[list]] > 0.0 else 12.0
		# (each on its own circle: spaced round it, every other one going the other way, a little further out)
		figs.append({"name": name, "f": f, "s": s, "list": list, "fps": fps, "a0": TAU * k / names.size(), "dir": 1.0 if k % 2 == 0 else -1.0, "r": radius * (1.0 + 0.25 * (k % 2)), "side": -99})
	var n := int(seconds * FPS)
	for i in n:
		var t := i / FPS
		var hf: Dictionary = hero.frame(0, BakedHero.IDLE, int(t * 10.0) % maxi(1, hero.count(0, BakedHero.IDLE)))
		hs.texture = hf["tex"]
		hs.offset = hf["offset"]
		hs.scale = Vector2.ONE * float(hf["scale"]) * zoom * 0.5
		hs.position = mid
		hs.z_index = int(mid.y)
		for g in figs:
			var a: float = g["a0"] + g["dir"] * TAU * t / turn
			var p := Vector2(cos(a), sin(a)) * float(g["r"])
			var v := Vector2(-sin(a), cos(a)) * float(g["dir"])
			var f = g["f"]
			var cnt: int = f.count(0, g["list"])
			var fr: Dictionary = f.frame(v.x, v.y, g["list"], int(t * float(g["fps"])) % maxi(1, cnt))
			var sl: Array = f.side_of(v.x, v.y)
			var side := int(sl[0]) * (-1 if bool(sl[1]) else 1)
			if side != int(g["side"]):
				print("FILM %s %.3f side %d%s" % [g["name"], t, int(sl[0]), "m" if bool(sl[1]) else ""])
				g["side"] = side
			var s: Sprite2D = g["s"]
			s.texture = fr["tex"]
			s.offset = fr["offset"]
			s.flip_h = fr["flip"]
			s.scale = Vector2.ONE * float(fr["scale"]) * zoom * 0.5
			var at := mid + zoom * Vector2(p.x - p.y, (p.x + p.y) * 0.5)
			s.position = at
			s.z_index = int(at.y)
		await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		if shots != "":
			M.get_viewport().get_texture().get_image().save_png("%s/frame_%04d.png" % [shots, i])
	print("FILM DONE %d frames" % n)
