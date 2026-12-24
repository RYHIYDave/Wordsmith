## THE SWIPE IS THE SHEET THE BLADE SWEEPS (swipe_true.gd), in the running game (--only=swipetrue --cls=warrior --warrioranew=1 --warriormoves=1 --place=floor6):
##   --film=stills [--ways=0,3] [--both=1]   every picture round every blow, cut out round him: <dir>/<today|new>_<way>_<move>_<nn>.png (tools/swipe_stills.py lays them out)
##   --film=fire --cases=cuts,whirl,lunge,erupt,crowd   the same of FIRE_ANEW (attack_kit.gd): <dir>/<today|new>_<case>_<nnn>.png and blows.json (tools/fire_stills.py)
##   --film=firetwo --floor=<floor> [--dark=1] [--once=1], --film=firefight   the film of it (tools/fire_film.sh)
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
## (some of the floor's own plain ones, kept out of sight till they are struck)
var pack := []
## (who is taken first of all, if the floor has them)
var first_of := "dagger"


func run(main, hero, to: String) -> void:
	M = main
	h = hero
	dir = to
	h.unhurt = true
	M.loot.taught = true
	h.walked = 9999.0
	arms = M._arg("arms")
	match M._arg("film"):
		"all", "allfilm", "allmeasure":
			await _place_him(1.3 if h.cls == "demon" else 2.0)
			var F = load("res://scripts/film_swipe_heroes.gd").new(self)
			await {"all": F.stills, "allfilm": F.film, "allmeasure": F.measure}[M._arg("film")].call()
		"stills":
			await _place_him(2.0)
			await _stills()
		"fire":
			await _place_him(2.0, 12)
			await _fire(M._arg("cases").split(","))
		"firetwo":
			await preload("res://scripts/film_swipe_true.gd").new().fire_two(self)
		"materials":
			await preload("res://scripts/film_swipe_true.gd").new().materials(self)
		"materialpack":
			await preload("res://scripts/film_swipe_true.gd").new().material_pack(self)
		"floors":
			await load("res://scripts/film_floors.gd").new().run(self)
		"cover":
			await load("res://scripts/film_every_hero.gd").new().cover(self)
		"left":
			await load("res://scripts/film_what_is_left.gd").new().run(self)
		"every":
			await load("res://scripts/film_every_hero.gd").new().run(self)
		"owner":
			await load("res://scripts/film_every_hero.gd").new().owner(self)
		"inarow":
			await preload("res://scripts/film_swipe_true.gd").new().in_a_row(self)
		"firefight":
			await preload("res://scripts/film_swipe_true.gd").new().fire_fight(self)
		"two":
			await preload("res://scripts/film_swipe_true.gd").new().run(self)
		"fight":
			await preload("res://scripts/film_swipe_true.gd").new().fight(self)
		_:
			await preload("res://scripts/measure_swipe_true.gd").new().run(self)


## An empty piece of floor, nothing of the screen's own on it.
func _place_him(zoom: float, keep := 0) -> void:
	# (--same=1: the same floor, the same men, the same dice, each run: so that stills of before and after can be held against each other dot for dot)
	var dice := func() -> void: seed(5)
	if M._arg("same") == "1":
		seed(5)
		M.get_tree().process_frame.connect(dice)
	M.go_to("floor6" if M._arg("floor") == "" else M._arg("floor"), "start")
	await M._wait(4.0)
	# (hooded men with daggers first, then whoever else of the plain ones is there)
	for first in [0, 1, 2]:
		for o in M._monsters.list:
			# (whoever goes in iron or behind a shield last of all: a blow is hardly seen on him)
			var plain: bool = str(o.kind) == first_of if first == 0 else (first == 2 or not (str(o.kind).contains("knight") or str(o.kind).contains("guard") or str(o.kind).contains("shield") or str(o.kind).contains("captain") or str(o.kind).contains("golem") or float(o.r) > 0.42))
			if pack.size() < keep and is_instance_valid(o) and not pack.has(o) and plain and not o.boss and not o.dead and not o.elite and not o.champion and o.words.is_empty():
				pack.append(o)
	if M.get_tree().process_frame.is_connected(dice):
		M.get_tree().process_frame.disconnect(dice)
		seed(5)
	print("PACK ", pack.map(func(o): return o.kind))
	empty()
	var finder = preload("res://scripts/check_ranger_run.gd").new()
	finder.M = M
	finder.h = h
	spot = M._free_near(finder._open_spot(6) + Iso.screen_dir_to_world(Vector2(-0.4, 1.0)).normalized() * 2.5)
	h._cam.zoom *= zoom
	if M._arg("dark") == "1":
		await _darkest()
	if arms != "":
		arm_him(arms)


## The darkest open place of the floor: he is set down in some, and the picture round him is looked at.
func _darkest() -> void:
	var map = M._monsters.map
	var best := 9.0
	var found: Vector2 = spot
	var tried := 0
	seed(4)
	for k in 900:
		if tried >= 26:
			break
		var p := Vector2(randi_range(4, map.w - 5) + 0.5, randi_range(4, map.h - 5) + 0.5)
		var open := true
		for dy in range(-3, 4):
			for dx in range(-3, 4):
				open = open and map.walkable(int(p.x) + dx, int(p.y) + dy)
		for pr in map.props:
			open = open and p.distance_to(Vector2(float(pr["x"]), float(pr["y"]))) > 3.5
		if not open:
			continue
		tried += 1
		h.world = p
		h._place()
		await frames(3)
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		var c := Vector2i(img.get_size() / 2)
		var all := 0.0
		var top := 0.0
		for y in range(-190, 200, 14):
			for x in range(-300, 301, 14):
				if absi(x) < 60 and y > -120 and y < 60:
					continue
				var l := img.get_pixelv(c + Vector2i(x, y)).get_luminance()
				all += l
				top += 1.0 if l > 0.45 else 0.0
		var mark := all / 1100.0 + top / 120.0
		# (not the black outside the walls: a floor is seen)
		if mark < best and all / 1100.0 > 0.07:
			best = mark
			found = p
	spot = found
	print("DARK ", spot, " ", best, " of ", tried)


func arm_him(what: String) -> void:
	h.talents = [{"axe": "battleaxe", "hammer": "warhammer"}.get(what, what)]
	h.arm()
	h._lay_arts({})


func empty() -> void:
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not pack.has(o):
			M._monsters.list.erase(o)
			o.queue_free()
	bare()


## (`with_all`: the whole screen of the phone stays: a real fight)
var with_all := false


func bare() -> void:
	if with_all:
		return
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
	h.poison_t = 0.0
	h.burn_t = 0.0
	h._whirl_cd = 0.0
	h._lunge_cd = 0.0
	h._last_swing = -10.0
	h._combo_next = false
	if h.moves != null:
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


## `n` to strike, standing still: one before him, or a dozen round him; the rest out of the way.
func targets(n: int, way: Vector2) -> Array:
	var out := []
	for k in pack.size():
		var m = pack[k]
		m.speed = 0.0
		m.max_life = 99999.0
		m.life = 99999.0
		m.state = "recover"
		m._t = 1e9
		m._cd = 1e9
		m._move = -1
		m._set_list("idle")
		m.burn_t = 0.0
		m.world = spot + (way.rotated(TAU * k / maxf(1.0, n)) * (1.35 if n == 1 or k % 2 == 0 else 1.85) if k < n else Vector2(60.0 + k, -60.0))
		m.face = -way
		m._place()
		if k < n:
			out.append(m)
	return out


func _fire(cases: PackedStringArray) -> void:
	var Kit = preload("res://scripts/attack_kit.gd")
	h.fx.holds = false
	h.fx.timing = true
	var blows := {}
	for on in ([false, true] if M._arg("both") != "0" else [true]):
		Swipe.ON = on
		Kit.ON = on
		for c in cases:
			var way: Vector2 = Iso.screen_dir_to_world(Vector2(1, 0.25 if c == "erupt" else 0.0).normalized()).normalized()
			empty()
			h.fx.kit.clear()
			back(way)
			h.talents = []
			h.arm()
			var mv: int = {"whirl": 1, "lunge": 2, "crowd": 1}.get(c, 0)
			M._w_put(h, mv, "front", ["eruption" if c == "erupt" else (M._arg("of") if M._arg("of") != "" else "fire")])
			await frames(100)
			back(way)
			var foes := targets({"crowd": 12, "lunge": 0}.get(c, 1), way)
			await frames(8)
			back(way)
			if c == "erupt":
				h.melds.heat[0] = int(h.Words.TEN_TUNE["eruptionEvery"])
			if c == "lunge":
				h.world = spot - way * 1.4
				h._place()
				h.auto_lunge = h.world + way * 2.8
			if M._arg("same") == "1":
				seed(9)
			var was := false
			var hits := []
			var worst := 0
			var all := 0
			var some := 0
			var most := 0
			for k in {"cuts": 92, "whirl": 44, "lunge": 44, "erupt": 64, "crowd": 40}[c]:
				if M._arg("same") == "1":
					seed(900 + k)
				h.auto_attack = (c == "cuts" and k < 64) or (c == "erupt" and k < 4)
				h.auto_whirl = (c == "whirl" or c == "crowd") and k < 3
				await RenderingServer.frame_post_draw
				if h._landed and not was:
					hits.append(k)
				if c == "lunge" and h._landing and hits.is_empty():
					hits.append(k)
				was = h._landed
				worst = maxi(worst, h.fx.kit.spent)
				if h.fx.kit.laid > 0:
					all += h.fx.kit.spent
					some += 1
				most = maxi(most, h.fx.kit.laid)
				var img: Image = M.get_viewport().get_texture().get_image()
				var o: Vector2 = h.get_global_transform_with_canvas().origin
				var w := 760 if c in ["erupt", "crowd"] else 560
				img.convert(Image.FORMAT_RGBA8)
				var shot := Image.create(w, 560, false, Image.FORMAT_RGBA8)
				shot.blit_rect(img, Rect2i(maxi(0, int(o.x) - w / 2 + 40), maxi(0, int(o.y) - 420), w, 560), Vector2i.ZERO)
				shot.save_png("%s/%s_%s_%03d.png" % [dir, "new" if on else "today", c, k])
				await M.get_tree().process_frame
			blows["%s|%s" % ["new" if on else "today", c]] = hits
			print("FIRE %s %s: blows at %s; %d struck; the kit %d us a frame, at worst %d, %d triangles" % ["new" if on else "today", c, str(hits), foes.size(), all / maxi(1, some), worst, most])
	var f := FileAccess.open(dir + "/blows_%s.json" % "_".join(cases), FileAccess.WRITE)
	f.store_string(JSON.stringify(blows))
	f.close()
	print("FIRE done")
