## THE STORE'S FEATURE GRAPHIC (Google Play's 1024x500 banner; docs/publishing/CLOSED_TEST.md I.9): the game's own pixels only.
## A floor laid as the game lays it (`--place=`), its HUD, small map, hero and monsters put out of sight, the camera where `--cam=`
## says; then the six heroes as the game paints them (their baked frames, assets/heroes, with their scarves, feathers and braids,
## tails.gd, and the pool of light behind each, figure_glow.gd, as hero.gd draws them: two picture pixels to a game pixel) stood
## over it, and the game's name in its own lettering (pixel_font.gd, as the start screen draws it: title.gd). Nothing of the game
## is changed: this only reads it. Pictured at the window's size (960x540 picture pixels); tools cut the banner from it.
##   xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -s res://checks/store_feature_check.gd -- \
##     --place=floor11 --cam=X,Y --feature_dir=<dir> [--feature_sheet=1]
##   <dir>/feature_back.png (the floor alone), <dir>/feature_full.png (the heroes and the name over it); with --feature_sheet=1,
##   <dir>/feature_sides.png instead: each hero from every side, to choose by.
## The three-hero banner (docs/publishing/store/feature_1024x500_three_heroes.png; cut from feature_full.png at 190,114 512x250,
## doubled):
##   ... --place=floor3 --cam=boss --name_at=446,130 --name_big=3 --shadow_alpha=1.0 --shadow_coats=2 --shadow_on_soles=1 \
##     "--heroes=ranger:ranger:dungeon:0:0:0:372:336;warrior:warrior:town:0:0:0:446:328;mage:mage:dungeon:3:0:0:520:336"
extends SceneTree

const BakedHero := preload("res://scripts/baked_hero.gd")
const Tails := preload("res://scripts/tails.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const PF := preload("res://scripts/pixel_font.gd")
const MageLook := preload("res://scripts/heroes/mage_look.gd")

const ORDER := ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]


## One hero, drawn as hero.gd draws him: the pool of light (added), the tails behind, the frame, the tails over, his own lights.
class Fig extends Node2D:
	var art: BakedHero
	var tails: Tails
	var side := 0
	var list := 0
	var fr := 0
	var f: Dictionary = {}
	var u := 2.0
	var shadow := true
	## (the game's SHADOW is 0.7; `--shadow_alpha=` to set it for the picture)
	var shadow_alpha := 0.7
	## (`--shadow_coats=`: the blot laid that many times over, so its soft rim reads on a dark floor; its place and size the game's)
	var shadow_coats := 1
	## (`--shadow_on_soles=1`: the blot's middle where his soles meet the floor, read from the frame's own pixels (`feet()`), in
	## place of the game's anchor point, which in a frame facing us sits a few pixels up his shins)
	var shadow_on_soles := false
	var aura := Node2D.new()
	var lights := Node2D.new()

	func setup(a: BakedHero, t: Tails, s: int, l: int, k: int) -> void:
		art = a
		tails = t
		side = s
		list = l
		fr = k
		aura.material = Glow.added()
		aura.show_behind_parent = true
		aura.draw.connect(_draw_aura)
		add_child(aura)
		lights.material = Glow.added()
		lights.draw.connect(_draw_lights)
		add_child(lights)
		var n := art.count(side, list)
		f = art.frame(side, list, clampi(fr, 0, maxi(0, n - 1))) if n > 0 else art.frame(side, 0, 0)

	func tick(dt: float) -> void:
		var p: Dictionary = f["part"]
		var way := -1.0 if BakedHero.SIDES[side] in ["frontL", "sideL", "backL"] else 1.0
		tails.step(dt, p.get("tails", []), float(p["ax"]), float(p["ay"]), way, position.x / 2.0, position.y / 2.0)
		tails.refresh()
		queue_redraw()
		aura.queue_redraw()
		lights.queue_redraw()

	func _draw_aura() -> void:
		var p: Dictionary = f["part"]
		var au = p.get("aura")
		if au == null:
			return
		var r := float(au["r"]) * u
		aura.draw_texture_rect(Glow.tex(), Rect2((float(au["x"]) - float(p["ax"])) * u - r, (float(au["y"]) - float(p["ay"])) * u - r, r * 2.0, r * 2.0), false, Glow.tint(au))

	func _draw_lights() -> void:
		var p: Dictionary = f["part"]
		for l in p.get("lights", []):
			var r := float(l["r"]) * u
			lights.draw_texture_rect(Glow.tex(), Rect2((float(l["x"]) - float(p["ax"])) * u - r, (float(l["y"]) - float(p["ay"])) * u - r, r * 2.0, r * 2.0), false, Glow.tint(l))
		for l in tails.lights():
			var r := float(l["r"]) * u
			lights.draw_texture_rect(Glow.tex(), Rect2(float(l["x"]) * u - r, float(l["y"]) * u - r, r * 2.0, r * 2.0), false, Glow.tint(l))

	## Where his soles meet the floor, picture pixels from his anchor: the lowest few rows of the frame's opaque pixels, split into
	## feet by the columns they fill; the middle of those feet across, the mean of their lowest rows down.
	func feet() -> Vector2:
		if _feet_at != null:
			return _feet_at
		_feet_at = _find_feet()
		return _feet_at

	var _feet_at = null

	func _find_feet() -> Vector2:
		var p: Dictionary = f["part"]
		var tex: AtlasTexture = f["tex"]
		var img: Image = tex.atlas.get_image()
		if img.is_compressed():
			img.decompress()
		var r := Rect2i(tex.region)
		var low := -1
		for y in range(r.size.y - 1, -1, -1):
			for x in r.size.x:
				if img.get_pixel(r.position.x + x, r.position.y + y).a > 0.5:
					low = y
					break
			if low >= 0:
				break
		if low < 0:
			return Vector2.ZERO
		var band := 12
		var bottom := {}
		for x in r.size.x:
			for y in range(low, maxi(-1, low - band), -1):
				if img.get_pixel(r.position.x + x, r.position.y + y).a > 0.5:
					bottom[x] = y
					break
		var groups: Array = []
		var last := -9
		for x in r.size.x:
			if not bottom.has(x):
				continue
			if x != last + 1:
				groups.append([])
			groups[-1].append(x)
			last = x
		var sx := 0.0
		var sy := 0.0
		for g in groups:
			var b := 0
			for x in g:
				b = maxi(b, int(bottom[x]))
			sx += (float(g[0]) + float(g[-1]) + 1.0) / 2.0
			sy += float(b)
		sx /= groups.size()
		sy /= groups.size()
		var k := float(p["w"]) * u / float(r.size.x)
		return Vector2((sx - float(p["ax"]) * r.size.x / float(p["w"])) * k, (sy - float(p["ay"]) * r.size.y / float(p["h"])) * k)

	func _draw() -> void:
		var p: Dictionary = f["part"]
		var tex: AtlasTexture = f["tex"]
		var ax := float(p["ax"])
		var ay := float(p["ay"])
		# (his soft shadow under him, the game's own: shadows.gd, the hero's 0.36 tiles round at SHADOW 0.7, its blot mage_look.gd)
		if shadow:
			var w := 0.36 * 22.6 * 1.5 * 2.0 * u / 2.0
			var hh := 0.36 * 11.3 * 1.5 * 2.0 * u / 2.0
			var at := feet() if shadow_on_soles else Vector2.ZERO
			for _c in shadow_coats:
				draw_texture_rect(MageLook.blot(), Rect2(at.x - w, at.y - hh, w * 2.0, hh * 2.0), false, Color(1, 1, 1, shadow_alpha))
		tails.draw_on(self, 0.0, 0.0, false, u)
		draw_texture_rect_region(tex.atlas, Rect2(-ax * u, -ay * u, float(p["w"]) * u, float(p["h"]) * u), tex.region)
		tails.draw_on(self, 0.0, 0.0, true, u)


## The name of the game, as the start screen draws it (title.gd: PF, its text colour, the call's shadow), `big` game pixels to its own.
class Name extends Node2D:
	var text := "WORDSMITH"
	var big := 3
	var col := Color("#f0e8ff")
	var shadow := Color("#e0287a")
	var ink := Color("#0e0c24")

	func _draw() -> void:
		# (a game pixel is two picture pixels: drawn at scale 2)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		# (a thin ring of ink round it, so it reads over the stone; then the name as the title draws it)
		for d in [Vector2(-1, 0), Vector2(1, 0), Vector2(0, -1), Vector2(0, 1), Vector2(-1, -1), Vector2(1, 1), Vector2(-1, 1), Vector2(1, -1)]:
			PF.draw(self, text, d.x, d.y, ink, {"align": "center", "scale": big, "shadow": ink})
		PF.draw(self, text, 0.0, 0.0, col, {"align": "center", "scale": big, "shadow": shadow})


var M
var dir := ""
var figs: Array = []


func _arg(k: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.substr(k.length() + 3)
	return ""


func _initialize() -> void:
	dir = _arg("feature_dir")
	DirAccess.make_dir_recursive_absolute(dir)
	change_scene_to_file("res://scenes/main.tscn")
	_go.call_deferred()


func _wait(s: float) -> void:
	await create_timer(s).timeout


func _snap(path: String) -> void:
	await RenderingServer.frame_post_draw
	root.get_texture().get_image().save_png(path)


func _go() -> void:
	await _wait(5.0)
	M = current_scene
	print("FEATURE main: ", M, " size ", root.get_texture().get_size())
	M._hud.visible = false
	if M._mini != null:
		M._mini.visible = false
	if M.guide != null:
		M.guide._speak = {}
	var h = M.hero
	h.unhurt = true
	# (`--cam=X,Y`: where the camera stands, in tiles; `--cam=boss[,dx,dy]`: the floor's boss's ground, before he is put away)
	if _arg("cam") != "":
		var c := _arg("cam").split(",")
		if c[0] == "boss":
			var b = M._d_boss()
			h.world = (b.world if b != null else h.world) + (Vector2(float(c[1]), float(c[2])) if c.size() >= 3 else Vector2.ZERO)
		else:
			h.world = Vector2(float(c[0]), float(c[1]))
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.queue_free()
	await _wait(1.0)
	h.visible = false
	await _wait(1.0)
	M._hud.visible = false
	await _snap("%s/feature_back.png" % dir)
	var layer := CanvasLayer.new()
	layer.layer = 120
	root.add_child(layer)
	var D: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/heroes/clips.json"))
	if _arg("feature_sheet") != "":
		# (each hero from every side, eight across: to choose by)
		var back := ColorRect.new()
		back.color = Color("#1a1648")
		back.size = Vector2(960, 540)
		layer.add_child(back)
		for i in ORDER.size():
			var art := BakedHero.new("res://assets/heroes", ORDER[i], _arg("sheet_place") if _arg("sheet_place") != "" else "dungeon")
			for s in art.sides():
				var fg := Fig.new()
				fg.setup(art, Tails.new(D["tails"]), s, 0, 0)
				fg.position = Vector2(60 + s * 115, 85 + i * 88)
				layer.add_child(fg)
				figs.append(fg)
	else:
		# `--heroes=cls:group:place:side:list:frame:x:y;...` (x, y: his feet, picture pixels)
		for spec in _arg("heroes").split(";"):
			var q := spec.split(":")
			if q.size() < 8:
				continue
			var art := BakedHero.new("res://assets/heroes", q[1], q[2], q[0] if q[1] == "cards" else "")
			var fg := Fig.new()
			fg.setup(art, Tails.new(D["tails"]), int(q[3]), int(q[4]), int(q[5]))
			if _arg("shadow_alpha") != "":
				fg.shadow_alpha = float(_arg("shadow_alpha"))
			if _arg("shadow_coats") != "":
				fg.shadow_coats = int(_arg("shadow_coats"))
			fg.shadow_on_soles = _arg("shadow_on_soles") == "1"
			if fg.shadow_on_soles:
				print("FEET %s side %s: the soles %s picture px from the anchor" % [q[0], q[3], fg.feet()])
			fg.position = Vector2(float(q[6]), float(q[7]))
			layer.add_child(fg)
			figs.append(fg)
		figs.sort_custom(func(a, b): return a.position.y < b.position.y)
		for k in figs.size():
			layer.move_child(figs[k], k)
		if _arg("name_at") != "":
			var nm := Name.new()
			var c := _arg("name_at").split(",")
			nm.position = Vector2(float(c[0]), float(c[1]))
			nm.big = int(_arg("name_big")) if _arg("name_big") != "" else 3
			layer.add_child(nm)
	# (the tails let hang and stir a while, as they would standing)
	for i in 90:
		for fg in figs:
			fg.tick(1.0 / 60.0)
		await process_frame
	await _snap("%s/%s.png" % [dir, "feature_sides" if _arg("feature_sheet") != "" else "feature_full"])
	print("FEATURE DONE ", dir)
	quit()
