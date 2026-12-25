## THE BENCH OF THE ATTACKS: the sheet (swipe_true.gd) and the kit (attack_kit.gd) alone, on a floor of tiles, pale to the left and dark to the right, with a blow's own
## clock and dice: the same dots every run. For looking at a material in seconds, and for holding before against after.
##   xvfb-run -a godot --path godot --rendering-driver opengl3 --resolution 1200x520 --script res://scripts/bench_attacks.gd -- --shots=<dir> [--of=fire] [--cases=cut,hit,ring,trail,small,great,ground] [--step=2]
##   --bare=1   nothing but what the attack is made of, on one flat ground (tools/bench_measure.py counts it): cases first,cut,third,whirl (his three cuts and the Whirl)
## Written: <dir>/<case>_<nnn>.png (tools/bench_sheet.py lays them out)
extends SceneTree

const Iso := preload("res://scripts/iso.gd")


## (what the kit and the sheet ask of the game: where things are, who he is, what is in his moves)
class Fx extends Node2D:
	var him
	var monsters = null
	var look = null
	func gx(x: float, y: float) -> float: return roundf((x - y) * 16.0)
	func gy(x: float, y: float) -> float: return roundf((x + y) * 8.0)
	func hero(): return him
	func glow(_x: float, _y: float, _r: float, _d: float, _m := 24) -> void: pass
	func add(_a = 0, _b = 0, _c = 0, _d = 0, _e = 0, _f = 0, _g = 0, _h = 0, _i = 0, _j = 0) -> void: pass


class Load:
	var el := "fire"
	var fronts := []
	var el2 = null
	func r(_i: int) -> Dictionary: return {"element": el, "element2": el2, "size": 1.0}
	func id(_i: int) -> String: return "strike"
	func wfronts(_i: int) -> Array: return fronts


class Him extends Node2D:
	var cls := "warrior"
	var world := Vector2.ZERO
	var _lift := 0.0
	var swipe = null
	var fx
	var face := Vector2(1, 0)
	var loadout := Load.new()
	var art = {"moves": true}
	var Words = preload("res://scripts/words.gd")
	var STRIKE := {"reach": 1.9}
	var WHIRL := {"radius": 2.0}
	var _sprite: Sprite2D
	var id := 7
	func arms() -> String: return ""


class Ground extends Node2D:
	func _draw() -> void:
		var r := RandomNumberGenerator.new()
		r.seed = 3
		for y in range(-14, 15):
			for x in range(-14, 15):
				var c: Vector2 = Iso.to_screen(x, y)
				var k := r.randf_range(-0.04, 0.04)
				var col := Color(0.70 + k, 0.67 + k, 0.65 + k) if c.x < 0.0 else Color(0.13 + k * 0.6, 0.12 + k * 0.6, 0.17 + k * 0.6)
				var pts := PackedVector2Array()
				for q in [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)]:
					pts.append(Iso.to_screen(x + q.x, y + q.y))
				draw_colored_polygon(pts, col)
				pts.append(pts[0])
				draw_polyline(pts, col.darkened(0.3), 2.0)


var fx
var men := []


func _arg(name: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--" + name + "="):
			return a.split("=", true, 1)[1]
	return ""


func _initialize() -> void:
	_run()


func _man(at: Vector2) -> Him:
	var h := Him.new()
	h.world = at
	h.position = Iso.to_screen(at.x, at.y)
	var s := Sprite2D.new()
	s.centered = false
	s.texture = _figure()
	s.offset = Vector2(-20, -66)
	h._sprite = s
	h.add_child(s)
	return h


## (a man of clay)
func _figure() -> Texture2D:
	var i := Image.create(40, 70, false, Image.FORMAT_RGBA8)
	for y in 70:
		for x in 40:
			var X := absf(x - 19.5)
			var on := (Vector2(X, y - 10.0).length() < 8.0) or (y > 17 and y < 44 and X < 12.0 - absf(y - 24.0) * 0.12) or (y >= 44 and y < 68 and X < 10.0 and X > 2.0)
			if on:
				i.set_pixel(x, y, Color(0.36, 0.3, 0.42) if x > 14 else Color(0.5, 0.43, 0.56))
	return ImageTexture.create_from_image(i)


func _run() -> void:
	await process_frame
	var Kit = load("res://scripts/attack_kit.gd")
	var Swipe = load("res://scripts/swipe_true.gd")
	load("res://scripts/fx_looks.gd").ready_up()
	Kit.ON = true
	Swipe.ON = true
	var of := _arg("of") if _arg("of") != "" else "fire"
	var dir := _arg("shots")
	var step := int(_arg("step")) if _arg("step") != "" else 2
	var cases: PackedStringArray = (_arg("cases") if _arg("cases") != "" else "cut,hit,ring,trail,small,great,ground").split(",")
	var cam := Node2D.new()
	cam.position = Vector2(600, 290)
	root.add_child(cam)
	RenderingServer.set_default_clear_color(Color(0.05, 0.04, 0.1))
	for c in cases:
		for n in cam.get_children():
			n.free()
		if _arg("bare") != "1":
			cam.add_child(Ground.new())
		fx = Fx.new()
		cam.add_child(fx)
		var kit = Kit.new()
		kit.fx = fx
		fx.set_meta("kit", kit)
		men = []
		var foes := []
		# (one on the pale floor, one in the dark; each struck by one before him)
		for x0 in [-350.0, 210.0]:
			var at: Vector2 = Iso.to_world(Vector2(x0, 0))
			var h = load("res://scripts/bench_attacks.gd").Him2(self, at, fx, kit)
			h.loadout.el = {"ice": "frost", "venom": "poison", "steam": "fire"}.get(of, of)
			h.loadout.el2 = "frost" if of == "steam" else null
			men.append(h)
			cam.add_child(h)
			var f := _man(at + Vector2(1.2, -1.2) * 0.95)
			f.id = 9 if x0 < 0.0 else 34
			foes.append(f)
			cam.add_child(f)
			if _arg("bare") == "1":
				h._sprite.self_modulate.a = 0.0
				f._sprite.self_modulate.a = 0.0
		fx.him = men[0]
		var pile = kit.pile(of) if kit.has_method("pile") else kit
		seed(17)
		for k in {"cut": 40, "second": 40, "third": 44, "whirl": 44, "hit": 40, "ring": 40, "trail": 36, "small": 50, "great": 80, "ground": 60}[c]:
			for j in 2:
				var h = men[j]
				var t: Vector2 = foes[j].world
				fx.him = h
				match c:
					"cut", "second", "third", "whirl":
						var list: int = {"cut": 14, "second": 19, "third": 20, "whirl": 44}[c]
						# (by the bench's own clock alone)
						Swipe.of(h).set_process(false)
						var on: int = {"cut": 9, "second": 9, "third": 11, "whirl": 8}[c]
						if k < on + 7:
							Swipe.of(h).shown(list, 0, k, 1.0 / 30.0)
						else:
							Swipe.of(h).shown(-1, 0, 0, 1.0 / 30.0)
						if k == on:
							pile.struck(t.x, t.y, foes[j])
							if c == "whirl":
								pile.ring(h.world.x, h.world.y, 2.0, false)
							else:
								pile.blast(t.x, t.y, 1.0, false)
						if k > on and _arg("bare") != "1":
							pile.body(foes[j])
					"hit":
						if k == 2:
							pile.struck(t.x, t.y, foes[j])
							pile.blast(t.x, t.y, 1.0, false)
						if k > 2:
							pile.body(foes[j])
					"ring":
						if k == 2:
							pile.ring(h.world.x, h.world.y, 2.0, false)
					"trail":
						if k < 9:
							h.world += Vector2(0.22, -0.22)
							h.position = Iso.to_screen(h.world.x, h.world.y)
							pile.trail(h.world)
					"small", "great":
						if k == 2:
							pile.clock += 1.0
							pile.erupt(t.x, t.y, 1.2 if c == "small" else 2.0, c == "great")
					"ground":
						pile.pool(t, 1.4, k / 60.0)
			fx.him = men[0]
			kit.tick(1.0 / 30.0)
			if _arg("bare") == "1":
				for q in kit.piles.values():
					for n in [q._warm, q._dim]:
						if n != null:
							n.visible = false
			await process_frame
			await RenderingServer.frame_post_draw
			if k % step == 0:
				root.get_texture().get_image().save_png("%s/%s_%03d.png" % [dir, c, k])
		kit.clear()
	print("BENCH done")
	quit()


static func Him2(me, at: Vector2, f, kit) -> Him:
	var h: Him = me._man(at)
	h.fx = BenchFx.new(f, kit)
	return h


## (the sheet asks his fx for the kit)
class BenchFx extends Node:
	var kit
	var _f
	func _init(f, k) -> void:
		_f = f
		kit = k
	func add(_a = 0, _b = 0, _c = 0, _d = 0, _e = 0, _f2 = 0, _g = 0, _h = 0, _i = 0, _j = 0) -> void: pass
