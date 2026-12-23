## THE SWIPE IS THE SHEET THE BLADE SWEEPS (swipe_true.gd), in the running game (--only=swipetrue --cls=warrior --warrioranew=1 --warriormoves=1 --place=floor6):
##   --film=stills [--ways=0,3] [--both=1]   every picture round every blow, cut out round him: <dir>/<today|new>_<way>_<move>_<nn>.png (tools/swipe_stills.py lays them out)
##   --film=two       (under Godot's movie writer: tools/swipe_film.sh) today's swipe and the new, the same moves by the same clock
##   --film=fight     a real fight with the new one
##   (nothing more)   THE MEASURE: how far the sheet's front edge lies from the blade as the painter painted it, every weapon, side and blow. SWIPE <what>: OK or WRONG
extends RefCounted

const Swipe := preload("res://scripts/swipe_true.gd")
const Moves := preload("res://scripts/warrior_moves.gd")
const Iso := preload("res://scripts/iso.gd")
const WAYS := [Vector2(1, 0), Vector2(1, 0.5), Vector2(0, 1), Vector2(-1, 0.5), Vector2(-1, 0), Vector2(-1, -0.5), Vector2(0, -1), Vector2(1, -0.5)]
var M
var h
var spot: Vector2
var dir := ""
var arms := ""


func run(main, hero, to: String) -> void:
	M = main
	h = hero
	dir = to
	h.unhurt = true
	M.loot.taught = true
	h.walked = 9999.0
	arms = M._arg("arms")
	match M._arg("film"):
		"stills":
			await _place_him(2.0)
			await _stills()
		"two":
			await preload("res://scripts/film_swipe_true.gd").new().run(self)
		"fight":
			await preload("res://scripts/film_swipe_true.gd").new().fight(self)
		_:
			await preload("res://scripts/measure_swipe_true.gd").new().run(self)


## An empty piece of floor, nothing of the screen's own on it.
func _place_him(zoom: float) -> void:
	M.go_to("floor6", "start")
	await M._wait(4.0)
	empty()
	var finder = preload("res://scripts/check_ranger_run.gd").new()
	finder.M = M
	finder.h = h
	spot = M._free_near(finder._open_spot(6) + Iso.screen_dir_to_world(Vector2(-0.4, 1.0)).normalized() * 2.5)
	h._cam.zoom *= zoom
	if arms != "":
		arm_him(arms)


func arm_him(what: String) -> void:
	h.talents = [{"axe": "battleaxe", "hammer": "warhammer"}.get(what, what)]
	h.arm()
	h._lay_arts({})


func empty() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			M._monsters.list.erase(o)
			o.queue_free()
	bare()


func bare() -> void:
	for n in M.find_children("*", "CanvasLayer", true, false):
		n.visible = false
	for n in ["_hud", "_mini", "_touch"]:
		var o = M.get(n)
		if o != null and is_instance_valid(o) and "visible" in o:
			o.visible = false


func back(way: Vector2) -> void:
	h.auto_attack = false
	h.auto_whirl = false
	h._act = ""
	h._landing = false
	h.world = spot
	h._place()
	h._turn(way)
	h.life = h.max_life
	h.mana = h.max_mana
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	h._last_swing = -10.0
	h._combo_next = false
	h.moves.moved()


func frames(n: int, each := Callable()) -> void:
	for k in n:
		if each.is_valid():
			each.call(k)
		await M.get_tree().process_frame


func _stills() -> void:
	var fx = h.fx
	if fx != null:
		fx.holds = false
	# (which picture of the run is which: six round each blow, for tools/swipe_stills.py)
	var at := {}
	var ways: Array = Array(M._arg("ways").split(",")) if M._arg("ways") != "" else ["0", "3"]
	for on in ([false, true] if M._arg("both") != "0" else [true]):
		Swipe.ON = on
		for w in ways:
			var way: Vector2 = Iso.screen_dir_to_world(WAYS[int(w)].normalized()).normalized()
			back(way)
			if arms == "":
				h.talents = []
				h.arm()
			await frames(20)
			for mv in ["cuts", "whirl", "lunge"]:
				back(way)
				await frames(12)
				if mv == "lunge":
					h.auto_lunge = h.world + way * 3.0
				var hits := []
				var was := -1
				var n: int = {"cuts": 76, "whirl": 20, "lunge": 20}[mv]
				for k in n:
					h.auto_attack = mv == "cuts" and k < 64
					h.auto_whirl = mv == "whirl" and k < 3
					await RenderingServer.frame_post_draw
					var img: Image = M.get_viewport().get_texture().get_image()
					var c: Vector2 = h.get_global_transform_with_canvas().origin
					var r := Rect2i(int(c.x) - 240, int(c.y) - 290, 480, 420)
					var shot := Image.create(480, 420, false, Image.FORMAT_RGBA8)
					img.convert(Image.FORMAT_RGBA8)
					shot.blit_rect(img, r, Vector2i(maxi(0, -r.position.x), maxi(0, -r.position.y)))
					shot.save_png("%s/%s_%s_%s_%02d.png" % [dir, "new" if on else "today", w, mv, k])
					var pic: int = h._strike_frame() if h._act == "strike" else (int(h._act_t * 30.0 * h._spin_k) if h._act == "whirl1" else -1)
					if mv == "cuts" and pic >= 9 and (was < 9 or was > pic):
						hits.append([k - 1, k, k + 1, k + 2, k + 3, k + 5])
					if mv == "whirl" and pic >= 5 and was < 5:
						hits.append([k - 1, k, k + 1, k + 2, k + 4, k + 7])
					if mv == "lunge" and h._act == "lunge":
						was = k
					elif mv == "lunge" and was >= 0 and hits.is_empty():
						hits.append([was - 7, was - 5, was - 3, was - 1, was + 2, was + 4])
					if mv != "lunge":
						was = pic
					await M.get_tree().process_frame
				h.auto_attack = false
				at["%s|%s|%s" % ["new" if on else "today", w, mv]] = hits
	var f := FileAccess.open(dir + "/at.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(at))
	f.close()
	print("STILLS done ", at)
