## FLOOR 4'S DIGGERS' BREACH, CLOSE (check_breach.gd's films, `--only=breach --part=close`, or one of close_stills, close_fm,
## close_heap, close_slide, close_dead, close_breach): at the game's camera a figure is small on a phone, so these are filmed close,
## the camera nearer (a camera of the check's own, never the game's), each with a caption saying what is playing. Nothing is changed
## for them: the place's own dark and lights, the Brawler beside the figures for size.
##   close_stills/close_NN_*.png: each of the sixteen pieces close.
##   close_fm_1x, close_fm_third: the lesser fleshmancer's three new clips (at the heap, the raising from the heap, the slide), from
##     the front and the back at once, the Brawler beside him; his stand of today first, to set them against.
##   close_heap_1x, close_heap_third: him at the heap at work, then raising from it: his fire poured down, the shake, two dead up out
##     of its side.
##   close_slide_1x, close_slide_third: the slide: the wind-up, the fan marked, the heap's face cracking, the strike, the wave, the
##     skulls rolling, the dust, the kick, the scree fading.
##   close_dead_1x, close_dead_third: the tide's dead, every list, from the front and the back.
##   close_breach: the breach dark, its pulse, one of the tide stumbling out through it, then going dark with its puff.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const SCREEN := Vector2(1266, 585)

var C  # the check (check_breach.gd)
var M
var h
var R
var cam: Camera2D
var layer: CanvasLayer
var title: Label
var sub: Label
var tags: Array = []
var hidden: Array = []
var look_at := Vector2.ZERO
var look_up := 0.0


func setup(check) -> void:
	C = check
	M = check.M
	h = check.h
	R = check.R


func run(parts: Array) -> void:
	_open()
	if "close_stills" in parts:
		await _stills()
	if "close_fm" in parts:
		await _fm()
	if "close_heap" in parts:
		await _heap()
	if "close_slide" in parts:
		await _slide()
	if "close_dead" in parts:
		await _dead()
	if "close_breach" in parts:
		await _breach()
	_close()


func teardown() -> void:
	pass


func _open() -> void:
	cam = Camera2D.new()
	M._place.add_child(cam)
	for c in M.get_children():
		if c is CanvasLayer and c.visible:
			c.visible = false
			hidden.append(c)
	layer = CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var back := ColorRect.new()
	back.color = Color(0.02, 0.02, 0.05, 0.72)
	back.size = Vector2(SCREEN.x, 74)
	layer.add_child(back)
	title = Label.new()
	title.position = Vector2(22, 6)
	title.add_theme_font_size_override("font_size", 30)
	title.add_theme_color_override("font_color", Color(1, 1, 1))
	layer.add_child(title)
	sub = Label.new()
	sub.position = Vector2(22, 42)
	sub.add_theme_font_size_override("font_size", 20)
	sub.add_theme_color_override("font_color", Color(0.86, 0.86, 0.9))
	layer.add_child(sub)


func _close() -> void:
	_tags([])
	layer.queue_free()
	for c in hidden:
		if is_instance_valid(c):
			c.visible = true
	hidden = []
	h._cam.make_current()
	cam.queue_free()


## The camera on a floor point (tiles from the room's corner), `up` picture pixels above it in the middle of the screen, `zoom` nearer.
func _look(w: Vector2, up: float, zoom: float) -> void:
	look_at = C._at(w.x, w.y)
	look_up = up
	cam.position = Iso.to_screen(look_at.x, look_at.y) - Vector2(0, up)
	cam.zoom = Vector2(zoom, zoom)
	cam.make_current()


## (each frame: the camera kicked with the slide's blow)
func _kicked() -> void:
	cam.position = Iso.to_screen(look_at.x, look_at.y) - Vector2(0, look_up) + R.kick()


func _on_screen(w: Vector2) -> Vector2:
	return (Iso.to_screen(w.x, w.y) - cam.position) * cam.zoom.x + SCREEN / 2.0


func _tags(list: Array) -> void:
	for t in tags:
		t.queue_free()
	tags = []
	for q in list:
		var l := Label.new()
		l.text = q[1]
		l.add_theme_font_size_override("font_size", 20)
		l.add_theme_color_override("font_color", Color(1.0, 0.92, 0.7))
		l.add_theme_color_override("font_outline_color", Color(0, 0, 0))
		l.add_theme_constant_override("outline_size", 6)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.size = Vector2(360, 30)
		l.position = _on_screen(C._at(q[0].x, q[0].y)) + Vector2(-180, 40)
		layer.add_child(l)
		tags.append(l)


func _shot(name: String, what: String, say: String) -> void:
	title.text = what
	sub.text = say
	await M._wait(0.2)
	await RenderingServer.frame_post_draw
	DirAccess.make_dir_recursive_absolute("%s/close_stills" % C.dir)
	M.get_viewport().get_texture().get_image().save_png("%s/close_stills/close_%s.png" % [C.dir, name])


# -------------------------------------------------------------------------------------------------

func _stills() -> void:
	R.clear_puppets()
	R.put_fm(Vector2(-10.7, -16.5))
	h.visible = false
	C._put(5.5, 6.5, Vector2(0, -1))
	_look(Vector2(5.5, 0.0), 40.0, 2.4)
	await _shot("01_breach_dark", "1. THE BREACH, DARK", "three tiles of the chapel's wall broken through, timbered; the miner's lantern on its prop")
	R.pulse_t = R.t - 0.3
	R.rules = false
	await _shot("01_breach_pulse", "1. THE BREACH, AT THE PULSE'S HEIGHT", "its rock lit from within, its rim pink burning to gold, a glow on the chapel's floor")
	R.rules = true
	await M._wait(1.3)
	var td = R.tide_out([Vector2(7.0, 3.0)])
	await M._wait(0.45)
	await _shot("01_breach_tide_out", "1. THE BREACH: ONE OF THE TIDE STUMBLING OUT", "a hand on the prop, bone dust shed from it")
	await M._wait(1.5)
	td.queue_free()
	R.puff_t = R.t - 0.3
	await _shot("01_breach_going_dark", "1. THE BREACH, GOING DARK", "one puff of bone dust rolling out over the chapel's floor")
	h.visible = true
	_look(Vector2(4.6, -5.0), 40.0, 2.0)
	C._put(6.0, -1.5, Vector2(0, -1))
	h.visible = false
	await _shot("02_drift_walls", "2. THE DRIFT'S WALLS, 3. ITS TIMBER SETS, 4. THE RAILS", "raw rock, faceted; drill holes; a lantern and the soot over a hook; a set every three tiles, one split")
	R.sets[1]["t"] = R.t - 0.2
	await _shot("03_set_grit", "3. A SET AS HE PASSES", "grit running from its cap (four frames)")
	_look(Vector2(5.0, -13.2), 30.0, 2.2)
	await _shot("05_passby", "5. THE PASS-BY'S TOOLS; 3. THE FALLEN SET; 4. THE RAILS' BEND", "the rack of picks, shovels and a sledge; a lantern; sacks; the water barrel; a helmet; a pick")
	_look(Vector2(-1.0, -12.2), 30.0, 2.2)
	await _shot("03_drift2", "3. THE SETS OF THE DRIFT'S SECOND LEG; 4. THE RAILS", "the caps across along y; a lantern; the soot over a hook")
	_look(Vector2(-12.0, -15.5), 40.0, 1.8)
	await _shot("06_07_08_gallery", "6. THE GALLERY'S FLOOR, 7. THE CUT, 8. THE HEAP", "bone dust thickening toward the heap; the charnel laid open in section; the heap against it")
	_look(Vector2(-12.5, -17.4), 46.0, 3.0)
	for sz in 3:
		R.heap_sz = sz
		await _shot("08_heap_size%d" % sz, "8. THE HEAP, SIZE %d OF 3" % (sz + 1), "long bones, skulls, ribs, a pick's haft sticking out of it; a step smaller after each slide")
	R.heap_sz = 0
	_look(Vector2(-11.5, -14.0), 40.0, 1.7)
	R.slide()
	await M._wait(0.45)
	await _shot("09_slide_mark", "9. THE SLIDE'S MARK", "the fan from the heap's foot: its edge and arc bright from the first frame, its inside filling outward")
	await M._wait(0.48)
	await _shot("10_slide_wave", "10. THE SLIDE", "the heap's face lets go: a wave of bones over the fan")
	await M._wait(0.5)
	await _shot("10_slide_rolling", "10. THE SLIDE", "skulls bouncing and rolling past its edge")
	await M._wait(1.2)
	await _shot("10_scree", "10. THE SCREE", "loose bones left over the fan's tiles, plain; gone in 4 s, fading its last second")
	await M._wait(3.0)
	R.heap_sz = 0
	R.sl = {}
	_look(Vector2(-17.6, -18.4), 46.0, 2.4)
	await _shot("11_shaft_14_tally", "11. THE SHAFT AND WINDLASS; 14. THE MINERS' TALLY", "the drum, its crank, its rope into the dark, the bucket; strokes in fives cut in the rock")
	R.drop_stone()
	await M._wait(0.05)
	await _shot("11_shaft_stone", "11. A STONE RATTLING DOWN THE SHAFT", "")
	_look(Vector2(-7.6, -12.0), 30.0, 3.0)
	await _shot("12_cart", "12. THE CART ON THE RAILS' END", "heaped with bones instead of ore: the miners' last load")
	_look(Vector2(-19.0, -11.6), 26.0, 3.2)
	await _shot("13_strongbox_shut", "13. THE MINERS' STRONGBOX, SHUT", "iron-banded, a miner's hasp")
	R.box_t = R.t - 0.13
	R.rules = false
	await _shot("13_strongbox_opening", "13. THE MINERS' STRONGBOX, OPENING", "")
	R.box_t = R.t - 1.0
	await _shot("13_strongbox_open", "13. THE MINERS' STRONGBOX, OPEN", "")
	R.rules = true
	R.box_t = -99.0
	h.visible = true
	var d1 = R.puppet(R.dead_art, Vector2(-15.5, -11.5), Vector2(1, 1), "look")
	var d2 = R.puppet(R.dead_art, Vector2(-12.5, -13.0), Vector2(-1, -1), "look")
	d1.play("idle")
	d2.play("idle")
	C._put(-14.0, -12.0, Vector2(1, 1))
	_look(Vector2(-14.0, -12.4), 40.0, 3.0)
	await _shot("15_tide_dead", "15. THE TIDE'S DEAD, BESIDE THE BRAWLER", "the floor's skeleton white with bone dust, front and back")
	d1.queue_free()
	d2.queue_free()
	var f1 = R.puppet(R.fm_art, Vector2(-11.2, -11.4), Vector2(1, 1), "look")
	var f2 = R.puppet(R.fm_art, Vector2(-9.0, -14.0), Vector2(-1, -1), "look")
	f1.play("atHeap")
	f2.play("atHeap")
	C._put(-9.8, -12.0, Vector2(1, 1))
	_look(Vector2(-10.0, -12.6), 46.0, 3.0)
	await _shot("16_fm", "16. THE LESSER FLESHMANCER, BESIDE THE BRAWLER", "front and back; his hem grey with the heap's bone dust")
	f1.queue_free()
	f2.queue_free()
	R.clear_puppets()
	C._line(true, "the close stills")


# -------------------------------------------------------------------------------------------------
# HIS CLIPS CLOSE: front and back at once, the Brawler beside

func _fm() -> void:
	R.clear_puppets()
	R.rules = false
	var c := Vector2(-11.0, -12.5)
	var at_l := c + Vector2(-1.2, 0.9)
	var at_r := c + Vector2(1.0, -1.0)
	var pl = R.puppet(R.fm_art, at_l, Vector2(1, 1), "look")
	var pr = R.puppet(R.fm_art, at_r, Vector2(-1, -1), "look")
	C._put(c.x - 1.7, c.y - 1.6, Vector2(1, 1))
	_look(c, 40.0, 2.6)
	var clips := [["idle", "his stand of today (to set the new ones against)"], ["atHeap", "AT THE HEAP: kneading his fire, a drop of it let fall"],
		["heapRaise", "THE RAISING FROM THE HEAP: claws thrown at it, his fire poured down, the shriek"],
		["slide", "THE SLIDE: arms flung up and held, then dragged down in a flash, then spent"]]
	for take in [["1x", 1.0, "at the game's speed"], ["third", 1.0 / 3.0, "at a third of the game's speed"]]:
		var k: float = take[1]
		var frames := 0
		var cut: Array = []
		for q in clips:
			var secs: float = R.fm_art.length(q[0]) + (0.8 if q[0] != "idle" else 0.0)
			cut.append([frames, q])
			frames += int(ceil(secs * 30.0 / k))
		_tags([[at_l, "from the front"], [at_r, "from the back"], [Vector2(c.x - 1.7, c.y - 1.6), "the Brawler"]])
		Engine.time_scale = k
		var now := [0]
		await C._rec("close_fm_%s" % take[0], frames, func(i):
			for j in cut.size():
				if cut[j][0] == i:
					now[0] = j
					for pp in [pl, pr]:
						pp.play(cut[j][1][0])
			var q: Array = cut[now[0]][1]
			var l: String = q[0]
			var nn: int = R.fm_art.count(0, l)
			var f := int(pl.at * R.fm_art.fps(l))
			f = f % nn if l in ["idle", "atHeap"] else mini(f, nn - 1)
			title.text = "THE LESSER FLESHMANCER  ·  %s" % q[1]
			sub.text = "%d of %d  ·  %s  ·  picture %d of %d (%d a second)" % [now[0] + 1, cut.size(), take[2], f + 1, nn, int(R.fm_art.fps(l))])
		Engine.time_scale = 1.0
	_tags([])
	R.clear_puppets()
	R.rules = true
	C._line(true, "his three new clips filmed close, front and back")


# -------------------------------------------------------------------------------------------------
# AT THE HEAP AND THE RAISING, CLOSE

func _heap() -> void:
	for take in [["1x", 1.0, "at the game's speed", 260], ["third", 1.0 / 3.0, "at a third of the game's speed", 600]]:
		R.clear_puppets()
		R.heap_sz = 0
		R.heap_still = false
		R.sl = {}
		R.put_fm(Vector2(-10.7, -16.5))
		C._put(-13.5, -12.8, Vector2(0.3, -1))
		_look(Vector2(-12.0, -16.6), 44.0, 2.6)
		await M._wait(0.3)
		var k: float = take[1]
		Engine.time_scale = k
		var st := {"raised": -1.0}
		await C._rec("close_heap_%s" % take[0], take[3], func(i):
			var s := float(i) / 30.0 * k
			if st["raised"] < 0.0 and s >= (3.0 if k == 1.0 else 0.6):
				st["raised"] = R.t
				R.raise_from_heap()
			var r: float = R.t - float(st["raised"]) if st["raised"] >= 0.0 else -1.0
			if r < 0.0:
				title.text = "AT THE HEAP: HIS STAND, AT WORK"
				sub.text = "kneading his fire; a drop of it let fall, the heap answering with a slip of bones  ·  %s" % take[2]
			elif r < 0.8:
				title.text = "THE RAISING FROM THE HEAP: HIS CLAWS THROWN AT IT"
				sub.text = take[2]
			elif r < 1.1:
				title.text = "THE RAISING: HIS FIRE POURED DOWN ONTO IT, THE HEAP SHAKING"
				sub.text = "0.6 s of warning before the dead come up  ·  %s" % take[2]
			else:
				title.text = "THE RAISING: THE SHRIEK; TWO DEAD CLAW UP OUT OF ITS SIDE"
				sub.text = "0.16 s apart, 1.4 s each coming up: slow enough to be struck down  ·  %s" % take[2])
		Engine.time_scale = 1.0
	R.clear_puppets()
	C._line(true, "at the heap and the raising from it, filmed close")


# -------------------------------------------------------------------------------------------------
# THE SLIDE, CLOSE

func _slide() -> void:
	var knocked := false
	for take in [["1x", 1.0, "at the game's speed", 240], ["third", 1.0 / 3.0, "at a third of the game's speed", 420]]:
		R.clear_puppets()
		R.heap_sz = 0
		R.heap_still = false
		R.sl = {}
		R.put_fm(Vector2(-10.4, -16.6))
		# (the Brawler stands in the fan: thrown back by the blow)
		C._put(-12.0, -14.4, Vector2(0, -1))
		_look(Vector2(-12.3, -15.0), 40.0, 1.9)
		await M._wait(0.3)
		var k: float = take[1]
		Engine.time_scale = k
		var st := {"t0": -1.0}
		var from: Vector2 = h.world
		await C._rec("close_slide_%s" % take[0], take[3], func(i):
			_kicked()
			if i == 10:
				R.slide()
				st["t0"] = R.t
			var s: float = R.t - float(st["t0"]) if st["t0"] >= 0.0 else -1.0
			if s < 0.0:
				title.text = "THE SLIDE"
				sub.text = take[2]
			elif s < 0.9:
				title.text = "THE WIND-UP: ARMS FLUNG UP AND HELD; THE FAN MARKED"
				sub.text = "its edge and arc bright from the first frame, filling outward; the heap's face cracking  ·  %s" % take[2]
			elif s < 1.3:
				title.text = "THE STRIKE: BOTH HANDS DRAGGED DOWN; THE WAVE OF BONES"
				sub.text = "the freeze, the kick; whoever is in it thrown back 1.2 tiles  ·  %s" % take[2]
			elif s < 2.4:
				title.text = "THE WIND-DOWN: HE SAGS, SPENT; THE SKULLS ROLL ON"
				sub.text = "the heap a step smaller  ·  %s" % take[2]
			else:
				title.text = "THE SCREE"
				sub.text = "loose bones over the fan, plain, 30%% slower to cross; gone in 4 s, fading its last second  ·  %s" % take[2])
		Engine.time_scale = 1.0
		knocked = knocked or h.world.distance_to(from) > 1.0
	R.clear_puppets()
	R.heap_sz = 0
	R.sl = {}
	C._line(knocked, "the slide threw the Brawler, standing in its fan, back 1.2 tiles")


# -------------------------------------------------------------------------------------------------
# THE TIDE'S DEAD, CLOSE

func _dead() -> void:
	R.clear_puppets()
	R.rules = false
	var c := Vector2(-14.0, -12.0)
	var at_l := c + Vector2(-1.0, 0.8)
	var at_r := c + Vector2(0.9, -0.9)
	var pl = R.puppet(R.dead_art, at_l, Vector2(1, 1), "look")
	var pr = R.puppet(R.dead_art, at_r, Vector2(-1, -1), "look")
	C._put(c.x - 2.2, c.y - 2.0, Vector2(1, 1))
	_look(c, 34.0, 3.0)
	var clips := [["idle", "standing, dust sifting off it"], ["walk", "walking, shedding its dust"], ["attack", "its blow"],
		["out", "stumbling out of the breach, a hand on the prop"], ["heapOut", "clawing up out of the heap's side"],
		["crawl", "up out of the floor, as the raised dead"], ["die", "falling, at his fall"]]
	for take in [["1x", 1.0, "at the game's speed"], ["third", 1.0 / 3.0, "at a third of the game's speed"]]:
		var k: float = take[1]
		var frames := 0
		var cut: Array = []
		for q in clips:
			var secs: float = R.dead_art.length(q[0])
			if q[0] in ["idle", "walk"]:
				secs = maxf(secs, 2.0 * k)
			secs += 0.6
			cut.append([frames, q])
			frames += int(ceil(secs * 30.0 / k))
		_tags([[at_l, "from the front"], [at_r, "from the back"]])
		Engine.time_scale = k
		var now := [0]
		await C._rec("close_dead_%s" % take[0], frames, func(i):
			for j in cut.size():
				if cut[j][0] == i:
					now[0] = j
					for pp in [pl, pr]:
						pp.play(cut[j][1][0])
			var q: Array = cut[now[0]][1]
			title.text = "THE TIDE'S DEAD  ·  %s" % q[1]
			sub.text = "%d of %d  ·  %s" % [now[0] + 1, cut.size(), take[2]])
		Engine.time_scale = 1.0
	_tags([])
	R.clear_puppets()
	R.rules = true
	C._line(true, "the tide's dead filmed close, front and back")


# -------------------------------------------------------------------------------------------------
# THE BREACH, CLOSE

func _breach() -> void:
	R.clear_puppets()
	R.gone_dark = false
	R.heap_still = false
	R.puff_t = -99.0
	R.put_fm(Vector2(-10.7, -16.5))
	C._put(5.5, 6.0, Vector2(0, -1))
	_look(Vector2(5.5, 0.4), 40.0, 2.4)
	await M._wait(0.3)
	var plan := [[0, "THE BREACH, DARK", "the chapel's stone cracked back from the way through; the mine's brown rock in the break; the props"],
		[40, "THE PULSE", "the enemy's pink burning to gold on the rock inside and the floor before it: up in 0.3 s, down over a second"],
		[110, "THE TIDE: ONE OF THE DEAD STUMBLES OUT", "a hand on the prop; bone dust shed from it"],
		[230, "THE PULSE AGAIN, AT A RAISING", ""],
		[290, "GOING DARK, AT HIS FALL", "one puff of bone dust rolling out over the chapel's floor; its glow gone for good"]]
	await C._rec("close_breach", 380, func(i):
		for q in plan:
			if q[0] == i:
				title.text = q[1]
				sub.text = q[2]
		if i == 40 or i == 230:
			R.pulse()
		if i == 110:
			R.tide_out([Vector2(7.5, 2.0), Vector2(10.0, 5.5)])
		if i == 290:
			R.fall())
	R.clear_puppets()
	R.gone_dark = false
	R.heap_still = false
	C._line(true, "the breach filmed close: dark, its pulse, the tide out of it, going dark")
