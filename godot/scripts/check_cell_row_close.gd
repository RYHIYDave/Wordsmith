## FLOOR 2'S CELL ROW, CLOSE (check_cell_row.gd's films, `--only=cellrow --part=close`, or one of close_turnkey, close_dead,
## close_door, close_irons): at the game's camera the turnkey and the dead in irons are small and dark on a phone, so these are
## filmed close, the camera nearer (a camera of the check's own, never the game's), each with a caption saying what is playing.
## Nothing of the figures is changed: they stand in the hero's own pool of light, the hero hidden on the spot. (A warm light set
## behind them was tried: the place's glow is laid over everything, so it coloured the figures themselves, and was taken out.)
##   close_<figure>_turning: standing, then walking on the spot, facing each of the eight ways in turn;
##   close_<figure>_clips_1x, close_<figure>_clips_third: every clip in turn, seen from the front and from the side at once, at
##     the game's speed and at a third of it;
##   close_door: a cell door along x, shut, its eyes lit, rattling, banging open (at speed, then again at a third), open, its two
##     dead coming out;
##   close_irons_1x, close_irons_third: the turnkey's irons, his reach for them, the whirl and his line of throw on the floor, the
##     throw, the flight, the hit on the hero's ankles and his walk in them.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const R2 := 0.7071067811865476
const WAYS := [Vector2(1, 0), Vector2(R2, R2), Vector2(0, 1), Vector2(-R2, R2), Vector2(-1, 0), Vector2(-R2, -R2), Vector2(0, -1), Vector2(R2, -R2)]
## (the eight ways as they look on the screen, round from facing you)
const ROUND := [1, 2, 3, 4, 5, 6, 7, 0]
const WAY_SAY := ["toward you, to the right", "toward you", "toward you, to the left", "to the left", "away, to the left", "away from you", "away, to the right", "to the right"]
const SCREEN := Vector2(1266, 585)

var C  # the check (check_cell_row.gd)
var M
var h
var R
var cam: Camera2D
var layer: CanvasLayer
var title: Label
var sub: Label
var tags: Array = []
var hidden: Array = []


func run(check, parts: Array) -> void:
	C = check
	M = check.M
	h = check.h
	R = check.R
	_setup()
	if "close_turnkey" in parts:
		await _figure(R.turnkey_art, "turnkey", "THE TURNKEY", 4.0,
			[["idle", "standing (a key turned over on his ring)"], ["walk", "walking (on the spot)"], ["attack", "the cosh, his blow"],
			["irons", "the irons: unhooked, whirled, flung"], ["reel", "reeling, struck"], ["die", "his death"]])
	if "close_dead" in parts:
		await _figure(R.irons_art, "dead", "THE DEAD IN IRONS", 5.0,
			[["idle", "standing"], ["walk", "walking, the fettered leg dragged (on the spot)"], ["attack", "the blow: both fists, the chain between"],
			["out", "out of a cell: stumbling through the doorway"], ["reel", "reeling, struck"], ["die", "its death, the irons last"]])
	if "close_door" in parts:
		await _door()
	if "close_irons" in parts:
		await _irons()
	_teardown()


# -------------------------------------------------------------------------------------------------
# THE CAMERA AND THE CAPTIONS (the check's own: the game's camera is the hero's and is left as it is)

func _setup() -> void:
	cam = Camera2D.new()
	cam.z_index = 0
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
	sub.add_theme_color_override("font_color", Color(0.75, 0.95, 1.0))
	layer.add_child(sub)


func _teardown() -> void:
	_tags([])
	layer.queue_free()
	for c in hidden:
		if is_instance_valid(c):
			c.visible = true
	hidden = []
	h._cam.make_current()
	cam.queue_free()


## The camera on a floor point (tiles), `up` picture pixels above it in the middle of the screen, `zoom` times nearer.
func _look(w: Vector2, up: float, zoom: float) -> void:
	cam.position = Iso.to_screen(w.x, w.y) - Vector2(0, up)
	cam.zoom = Vector2(zoom, zoom)
	cam.make_current()


## Where a floor point is on the screen (screen pixels), the camera as it is.
func _on_screen(w: Vector2) -> Vector2:
	return (Iso.to_screen(w.x, w.y) - cam.position) * cam.zoom.x + SCREEN / 2.0


## Captions under the figures: [[floor point, text], ...].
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
		l.position = _on_screen(q[0]) + Vector2(-180, 52)
		layer.add_child(l)
		tags.append(l)


# -------------------------------------------------------------------------------------------------
# A FIGURE CLOSE: turning all eight ways, then every clip at speed and at a third

func _figure(art, key: String, who: String, zoom: float, clips: Array) -> void:
	C._clear_puppets()
	R.rules = false
	h.visible = false
	C._walk(Vector2.ZERO)
	var c: Vector2 = C._at(9.0, 2.4)
	h.world = c
	var up := 36.0 if art == R.turnkey_art else 28.0
	_look(c, up, zoom)
	# TURNING: standing, then walking on the spot, facing each way in turn
	var p = R.puppet(art, c - Vector2(R.o), WAYS[1], key)
	p.play("idle")
	await M._wait(0.3)
	var hold := 1.5
	var each := int(hold * 30.0)
	var plan: Array = []
	for l in ["idle", "walk"]:
		for j in 8:
			plan.append([l, ROUND[j], j])
	_tags([])
	await C._rec("close_%s_turning" % key, plan.size() * each, func(i):
		var q: Array = plan[i / each]
		if i % each == 0:
			p.face = WAYS[q[1]]
			p.play(q[0], true)
		title.text = "%s  ·  %s, facing each way in turn" % [who, "standing" if q[0] == "idle" else "walking on the spot"]
		sub.text = "%d of 8:  facing %s" % [int(q[2]) + 1, WAY_SAY[q[1]]])
	p.queue_free()
	R.puppets.erase(p)
	# EVERY CLIP: from the front and from the side at once
	var s := 1.15
	var at_l: Vector2 = c + Vector2(-s, s)
	var at_r: Vector2 = c + Vector2(s, -s)
	var pl = R.puppet(art, at_l - Vector2(R.o), WAYS[0], key)
	var pr = R.puppet(art, at_r - Vector2(R.o), WAYS[3], key)
	zoom *= 0.86
	_look(c, up, zoom)
	for take in [["1x", 1.0, "at the game's speed"], ["third", 1.0 / 3.0, "at a third of the game's speed"]]:
		var k: float = take[1]
		var frames := 0
		var cut: Array = []
		for q in clips:
			var l: String = q[0]
			var secs: float = art.length(l)
			if l == "idle":
				secs *= 2.0 if k == 1.0 else 1.0
			elif l == "walk":
				secs = ceilf((2.4 if k == 1.0 else 1.2) / secs) * secs
			else:
				secs += 0.7 if l != "die" else 1.3
			cut.append([frames, q])
			frames += int(ceil(secs * 30.0 / k))
		for pp in [pl, pr]:
			pp.play("idle")
		_tags([[at_l, "seen from the front"], [at_r, "seen from the side"]])
		Engine.time_scale = k
		var now := [0]
		await C._rec("close_%s_clips_%s" % [key, take[0]], frames, func(i):
			for j in cut.size():
				if cut[j][0] == i:
					now[0] = j
					for pp in [pl, pr]:
						pp.play(cut[j][1][0])
			var q: Array = cut[now[0]][1]
			var n: int = art.count(0, q[0])
			var f := int(pl.at * art.fps(q[0]))
			f = f % n if q[0] in ["idle", "walk"] else mini(f, n - 1)
			title.text = "%s  ·  %s" % [who, q[1]]
			sub.text = "%d of %d  ·  %s  ·  picture %d of %d (%d a second)" % [now[0] + 1, cut.size(), take[2], f + 1, n, int(art.fps(q[0]))])
		Engine.time_scale = 1.0
	_tags([])
	C._clear_puppets()
	h.visible = true
	R.rules = true


# -------------------------------------------------------------------------------------------------
# THE CELL DOOR CLOSE, along x: shut, its eyes lit, rattling, banging open, open, its dead coming out

func _door() -> void:
	C._clear_puppets()
	R.rules = false
	R.woke = 0.0
	var dd: Dictionary = R.doors[1]
	var L: Dictionary = R.data["leaf"]["x"]
	for e in R.doors:
		e["lit_at"] = -1.0
	dd["state"] = "shut"
	dd["inside"] = []
	R._leaf_to(dd, L["shut"])
	R._dust(dd, "head", -1)
	R._dust(dd, "burst", -1)
	R._carve(dd["k"], false)
	var mid: Vector2 = R.door_mid(dd)
	# (the hero out of the picture, near enough for the dead to come to him, his pool on the door)
	h.visible = false
	h.world = mid + Vector2(0.2, 1.9)
	_look(mid + Vector2(0.4, 0.6), 49.0, 3.4)
	var plan := [[0, "shut", "the cell door, shut: a low oak leaf on three straps, a grille at head height"],
		[60, "lit", "the eyes lit in its grille: pink burning to gold, each pair blinking in its own time"],
		[165, "rattle", "rattling: the leaf jolting in its frame, its ring swinging, dust from its head"],
		[285, "bang", "banging open, at the game's speed"],
		[345, "shut2", "shut again, to see it once more"],
		[375, "bang3", "banging open, at a third of the game's speed"],
		[420, "open", "open, flat against the wall: its two dead in irons come out, one at a time"]]
	await C._rec("close_door", 600, func(i): _door_step(i, plan, dd, L))
	Engine.time_scale = 1.0
	C._clear_puppets()
	R.rules = true
	h.visible = true


func _door_step(i: int, plan: Array, dd: Dictionary, L: Dictionary) -> void:
	for j in plan.size():
		var q: Array = plan[j]
		if q[0] != i:
			continue
		title.text = "THE CELL DOOR, ALONG X  ·  %s" % ["shut", "its eyes lit", "rattling", "banging open", "shut again", "banging open, slowed", "open"][j]
		sub.text = q[2]
		match q[1]:
			"lit":
				dd["lit_at"] = R.t
			"rattle":
				dd["state"] = "rattle"
				dd["t"] = 0.0
			"bang":
				dd["jostle"] = Vector2.ZERO
				R._dust(dd, "head", -1)
				R.open_door(dd)
			"shut2":
				dd["state"] = "shut"
				R._leaf_to(dd, L["shut"])
				R._dust(dd, "burst", -1)
				R._carve(dd["k"], false)
			"bang3":
				Engine.time_scale = 1.0 / 3.0
				R.open_door(dd)
			"open":
				Engine.time_scale = 1.0
				R.rules = true
				R.fill(dd, 2)
				dd["state"] = "open"
				dd["t"] = 0.0


# -------------------------------------------------------------------------------------------------
# THE IRONS CLOSE: his reach, the whirl, the warning line, the throw, the flight, the hit on the ankles

func _irons() -> void:
	var tm: Dictionary = R._turnkey_times()
	for take in [["close_irons_1x", 1.0, "at the game's speed", 120], ["close_irons_third", 1.0 / 3.0, "at a third of the game's speed", 340]]:
		C._clear_puppets()
		R.rules = true
		h.visible = true
		var tk = R.put_turnkey(Vector2(29.6, 0.2), Vector2(-1, 0))
		tk.state = "hunt"
		tk.cool = 99.0
		h.world = C._at(26.6, 3.2)
		h.face = (tk.world - h.world).normalized()
		C._walk(Vector2.ZERO)
		var mid: Vector2 = (tk.world + h.world) / 2.0
		_look(mid, 30.0, 3.0)
		await M._wait(0.3)
		R.throw_irons()
		Engine.time_scale = take[1]
		var hit := [-1]
		await C._rec(take[0], take[3], func(i):
			var tt: float = tk.at if tk.list == "irons" else 99.0
			var say := ""
			var what := ""
			if not R.irons.is_empty() and R.irons["state"] == "ankles":
				if hit[0] < 0:
					hit[0] = i
				var since: float = float(R.irons["t"])
				if since < 0.3:
					what = "THE HIT: the irons wrap his ankles with a clank of sparks"
					say = "plain iron, no glow"
				else:
					what = "IN IRONS: he walks 40% slower for 2.5 s"
					say = "the chain swinging at his feet as he walks"
				var walk_from: int = hit[0] + int(0.3 * 30.0 / float(take[1]))
				# (half a second's walk down the screen: clear of the caption, his feet and the irons still in the picture)
				if i >= walk_from and i < walk_from + int(0.5 * 30.0 / float(take[1])):
					C._walk(Vector2(R2, R2))
				else:
					C._walk(Vector2.ZERO)
			elif not R.irons.is_empty() and R.irons["state"] == "fly":
				what = "THE FLIGHT: spinning end over end on their chain, down to his ankles"
				say = "five turns a second, 14 tiles a second"
			elif not R.irons.is_empty():
				what = "THE IRONS lie where they fell"
			elif tt < float(tm["unhook"]):
				what = "THE WIND-UP: he reaches for the irons on his hook"
			elif tt < float(tm["hold"]):
				what = "THE WIND-UP: he whirls them overhead; his line of throw on the floor"
				say = "the warning line, pink burning to gold, following the hero"
			elif tt < float(tm["throw"]) + 0.05:
				what = "THE WARNING LINE holds still: its last 0.2 s"
				say = "the moment to step off it"
			else:
				what = "THE TURNKEY"
			title.text = what
			sub.text = ("%s  ·  " % say if say != "" else "") + take[2])
		Engine.time_scale = 1.0
		C._walk(Vector2.ZERO)
		C._line(hit[0] >= 0, "%s: the irons met him on the ankles" % take[0])
		await M._wait(2.6)
	C._clear_puppets()
