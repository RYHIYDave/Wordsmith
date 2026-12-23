## THE WARDEN'S HAMMER NEVER JUMPS (act1/warden2_holds.gd). `--only=warden2holds --shots=<dir> --phone=1266x585 --touch=1`. Floor 1, his hall, he
## alone in it, his fight's own rules, the hero kept from falling; every picture he shows is read, and how far the head of his maul is in it
## from where it was in the one before (warden2_lists.json `at`). Asked: never more than its own width, but in the few pictures of a blow itself.
##   1 he walks off and stops, over and over, near and far from his next blow; 2 each of his four moves from his stand, and out of a walk;
##   3 he dies standing, walking, with it over him, with it in the floor; 4 his blows strike when they did (the seconds from their beginning)
## `WS_W2_HOLDS_FILM=1` (tools/warden2_film.sh): instead, each change by itself, at half speed, its name above; every frame kept.
extends RefCounted

const W2 := preload("res://scripts/act1/warden2.gd")
const Holds := preload("res://scripts/act1/warden2_holds.gd")
const MM := preload("res://scripts/monster_moves.gd")

var M
var h
var w = null
var n := 0
var bad := 0
var most := 0.0
var out := ""
var n_out := 0
var card: Label = null
var home := Vector2.ZERO


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("WARDEN2HOLDS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		if out != "":
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/f%05d.png" % [out, n_out])
			n_out += 1
		t += M.get_process_delta_time()
		h.life = h.max_life
		if w != null and is_instance_valid(w):
			var mb := 0.0
			for s in w.art.sheets:
				if s != null:
					mb += s.get_width() * s.get_height() * 4.0 / 1048576.0
			most = maxf(most, mb)


func _floor(alone := true) -> void:
	w = null
	await M.go_to("floor1", "down")
	var t := 0.0
	while M._going and t < 10.0:
		await _run(0.1)
		t += 0.1
	await _run(0.5)
	if M._hud != null:
		M._hud.floor_card = {}
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o.kind == "warden":
			w = o
		elif is_instance_valid(o) and alone:
			M._monsters.list.erase(o)
			o.queue_free()


## His hall awake: his gate's opening over, the hero well inside.
func _awake() -> void:
	home = w.world
	_put(1.4, _room(), 9.0)
	var t := 0.0
	while t < 8.0:
		await _run(0.1)
		t += 0.1
		if t > 0.5 and not w.waits and M._doors.intro_t <= 0.0:
			break
	w._cd = 9.0
	await _run(1.5)


## The hero set down `far` from him, along `d`; he awake, his next blow `cd` away.
func _put(far: float, d: Vector2, cd: float) -> void:
	h.world = w.world + d * far
	h._place()
	w.face = d
	w.state = "chase"
	w.waits = false
	w._cd = cd


func _room() -> Vector2:
	# (the way with most room before him)
	var best := Vector2(1, 0)
	var most_ := -1.0
	for k in 8:
		var d := Vector2.RIGHT.rotated(TAU * k / 8.0)
		var q := 0.0
		while q < 12.0 and M._monsters.clear(w.world.x + d.x * q, w.world.y + d.y * q, 0.6, false):
			q += 0.5
		if q > most_:
			most_ = q
			best = d
	return best


func _wait_for(l: Array, secs: float) -> bool:
	var t := 0.0
	while t < secs:
		var H = Holds.of(w)
		if H != null and H.list in l:
			return true
		await _run(0.001)
		t += M.get_process_delta_time()
	return false


func _told(what: String) -> void:
	var s: Dictionary = Holds.of(w).seen
	_line((s["jumps"] as Array).is_empty() and int(s["n"]) > 0, "%s: %d pictures, the head of his maul at most %.1f from one to the next (its own width is 27); jumps %s; seams %s" % [what, s["n"], s["most"], s["jumps"], s["went"]])
	Holds.of(w).seen = {"n": 0, "most": 0.0, "jumps": [], "went": {}}


func _ready_(main, hero) -> void:
	M = main
	h = hero
	h.unhurt = true
	h.walked = 1e6
	M.loot.taught = true
	M.loot.ring_lit = true
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	W2.WARDEN_REDRAW = true
	Holds.watch = true
	M.way_depth = 1


func run(main, hero, dir: String) -> void:
	_ready_(main, hero)
	await _floor()
	if OS.get_environment("WS_W2_HOLDS_FILM") == "1":
		await _film(dir)
		return
	var mine: Array = w._moves.duplicate()
	w._moves = []
	await _awake()
	var d := _room()
	# 1
	w._moves = []
	for k in 14:
		_put(6.0 if k % 2 == 0 else 1.4, d, 9.0 if k % 4 < 2 else 0.7)
		await _run([1.6, 1.7, 0.35, 0.5, 0.9, 0.2, 0.6][k % 7])
	_told("walks off and stops, fourteen times, whole and broken off")
	# 2
	for mv in mine:
		for how in ["his stand", "a walk"]:
			w._moves = []
			w.world = home
			w._place()
			if how == "his stand":
				_put(1.4, d, 9.0)
				await _run(2.4)
			else:
				_put(8.0, d, 9.0)
				await _run(1.7)
			var go: Dictionary = mv.duplicate()
			w._moves = [go]
			w._move_cd = [0.0]
			_put(1.4 if mv["id"] == "swing" else 5.0, d, 0.0)
			w._start(0, h, h.world.distance_to(w.world))
			var t := 0.0
			var struck := -1.0
			while t < 3.0 and w.state in ["windup", "recover"]:
				await _run(0.001)
				t += M.get_process_delta_time()
				if struck < 0.0 and w.state == "recover":
					struck = t
			w._cd = 2.0
			await _run(1.5)
			var due: float = float(mv["windup"]) / w._mrate
			_line(absf(struck - due) < 0.06, "%s out of %s strikes %.2f s in (%.2f by his fight)" % [mv["id"], how, struck, due])
			_told("%s out of %s, and after it" % [mv["id"], how])
	# 3
	for how in ["standing", "walking", "over him", "coming down", "in the floor", "held up", "leaping"]:
		await _floor()
		d = _room()
		var all: Array = w._moves.duplicate()
		w._moves = []
		await _awake()
		_put(1.4 if how != "walking" else 8.0, d, 9.0)
		await _run(1.6)
		if not how in ["standing", "walking"]:
			w._moves = [all[2] if how in ["leaping", "held up"] else all[0]]
			w._move_cd = [0.0]
			w._start(0, h, 1.4)
			await _run({"over him": 0.6, "coming down": 0.84, "in the floor": 1.1, "held up": 0.6, "leaping": 0.86}[how])
		w.waits = false
		w.hurt(1e9)
		await _run(2.0)
		_line(w == null or not is_instance_valid(w) or w.dead, "he dies, %s" % how)
		if w != null and is_instance_valid(w):
			_told("he dies, %s" % how)
	print("WARDEN2HOLDS his pictures hold %.1f MB at the most" % most)
	print("WARDEN2HOLDS: %d checks, %d wrong" % [n, bad])


## (the film: each change by itself, at half speed, its name above)
func _film(dir: String) -> void:
	var mine: Array = w._moves.duplicate()
	w._moves = []
	await _awake()
	var L := CanvasLayer.new()
	L.layer = 90
	M.add_child(L)
	card = Label.new()
	card.position = Vector2(0, 26)
	card.size = Vector2(M.get_viewport().get_visible_rect().size.x, 40)
	card.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	card.add_theme_font_size_override("font_size", 26)
	card.add_theme_color_override("font_outline_color", Color.BLACK)
	card.add_theme_constant_override("outline_size", 10)
	L.add_child(card)
	for q in ["_hud", "_mini"]:
		if M.get(q) != null:
			M.get(q).visible = false
	var room := _room()
	for it in [["He walks off with it", "take"], ["He stops, and leans on it", "set"], ["Out of the drag into the swing", "swing"], ["Out of the drag into the lockdown", "lockdown"], ["The iron, the hammer left lying", "bolts"], ["After the blow, on with it", "after"]]:
		w._moves = []
		out = ""
		card.text = ""
		w.world = home
		w._place()
		_put(1.4, room, 9.0)
		await _run(3.0)
		card.text = it[0]
		if it[1] != "take" and it[1] != "after":
			_put(9.0, room, 9.0)
			await _run(1.5)
		Engine.time_scale = 0.5
		if n_out == 0:
			print("WARDEN2FILM BEGIN ", Engine.get_process_frames())
		out = dir
		match it[1]:
			"take":
				await _run(0.25)
				_put(9.0, room, 9.0)
				await _run(1.5)
			"set":
				await _run(0.3)
				h.world = w.world + room * 1.5
				h._place()
				await _run(1.75)
			"after":
				w._moves = [mine[0]]
				w._move_cd = [0.0]
				w._start(0, h, 1.4)
				await _run(0.75)
				h.world = w.world + room * 7.0
				h._place()
				w._cd = 9.0
				await _run(0.6)
				w._cd = 9.0
				await _run(1.2)
			_:
				await _run(0.3)
				var mv: Dictionary = mine.filter(func(x): return x["id"] == it[1])[0]
				h.world = w.world + room * (1.5 if it[1] == "swing" else 3.6)
				h._place()
				w._moves = [mv]
				w._move_cd = [0.0]
				w._start(0, h, h.world.distance_to(w.world))
				await _run(float(mv["windup"]) + 0.45)
		Engine.time_scale = 1.0
	out = ""
	print("WARDEN2FILM END ", Engine.get_process_frames())
	print("WARDEN2FILM DONE")
