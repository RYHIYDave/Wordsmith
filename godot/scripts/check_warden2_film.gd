## THE WARDEN DRAWN ANEW, IN MOTION (act1/warden2.gd). `--only=warden2film --shots=<dir> --phone=1266x585 --touch=1`, with
## `--write-movie <file>.avi` for the film. Floor 1, his hall, he alone in it, drawn from his new pictures and moved by his fight's own
## rules (his swing his only move here: the others are not drawn yet); the hero stands. From each of the eight sides in turn he
## breathes, walks up to the hero, dragging his maul, and strikes. Every frame of it is saved as <dir>/f<n>.png (tools/warden2_film.sh). Each line WARDEN2FILM ...: on which picture his blow landed by the
## rules, from which side, how long he walked; how much his pictures hold at once. The last line WARDEN2FILM DONE.
extends RefCounted

const W2 := preload("res://scripts/act1/warden2.gd")
const SIDES := [["front", Vector2(1, 0)], ["toward", Vector2(1, 1)], ["frontL", Vector2(0, 1)], ["side", Vector2(1, -1)], ["sideL", Vector2(-1, 1)], ["back", Vector2(0, -1)], ["away", Vector2(-1, -1)], ["backL", Vector2(-1, 0)]]

var M
var h
var w = null
var most := 0.0
var hold := false
## (each frame of the film as the phone shows it, saved here: the window is the phone's, the movie's own frames are not)
var out := ""
var n_out := 0


func _held() -> float:
	var n := 0.0
	if w != null and is_instance_valid(w):
		for t in w.art.sheets:
			if t != null:
				n += t.get_width() * t.get_height() * 4.0 / 1048576.0
	return n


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
		# (held where he stands: his gate's own opening would let him go)
		if hold and w != null and is_instance_valid(w):
			w.waits = true
		most = maxf(most, _held())


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	h.walked = 1e6
	M.loot.taught = true
	M.loot.ring_lit = true
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	W2.WARDEN_REDRAW = true
	W2.PARTIAL_OK = true
	M.way_depth = 1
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
		elif is_instance_valid(o):
			M._monsters.list.erase(o)
			o.queue_free()
	print("WARDEN2FILM drawn from ", w.art.name, ", ", w.art.sides, " sides; a move at a time: ", w.art.lazy)
	# (the middle of the open floor about him, with room every way)
	var home: Vector2 = w.world
	var mid := home
	var best := -1.0
	for y in range(-9, 10):
		for x in range(-9, 10):
			var c := home + Vector2(x, y)
			var free := 99.0
			for s in SIDES:
				var d: Vector2 = (s[1] as Vector2).normalized()
				var n := 0.0
				while n < 6.0 and M._monsters.clear(c.x + d.x * n, c.y + d.y * n, 0.6, false):
					n += 0.5
				free = minf(free, n)
			if free - 0.02 * Vector2(x, y).length() > best:
				best = free - 0.02 * Vector2(x, y).length()
				mid = c
	print("WARDEN2FILM the middle of his hall ", mid, ", clear ", snappedf(best, 0.1), " tiles every way")
	w._moves = w._moves.filter(func(m): return m["id"] == "swing")
	h.world = mid
	h._place()
	w.world = mid + Vector2(-5, 0)
	hold = true
	w.waits = true
	w.break_off()
	await _run(5.0)
	for s in SIDES:
		var d: Vector2 = (s[1] as Vector2).normalized()
		var back := minf(best, 5.6 if s == SIDES[0] else 4.6)
		h.world = mid + d * minf(best, 2.6)
		h.face = -d
		h._place()
		w.break_off()
		w.world = mid - d * back
		w.face = d
		w.state = "sleep"
		hold = true
		w.waits = true
		w._bar = 0.0
		w._cd = 0.0
		w._place()
		w._set_list("idle", true)
		if out == "":
			await _run(0.1)
			print("WARDEN2FILM BEGIN ", Engine.get_process_frames())
			out = dir
		await _run(1.6 if s == SIDES[0] else 0.75)
		hold = false
		w.waits = false
		w.seen = true
		w.state = "chase"
		var walked := 0.0
		var guard := 0.0
		while w._list != "swing" and guard < 5.0:
			w._cd = 0.0
			await _run(0.001)
			guard += M.get_process_delta_time()
			if w._list == "walk":
				walked += M.get_process_delta_time()
		var hit := -1
		var left := 0.0
		while w._list == "swing" and left < 2.6:
			if hit < 0 and w.state != "windup":
				hit = int(w._anim_t * 30.0)
			await _run(0.001)
			left += M.get_process_delta_time()
			w._cd = 9.0
		print("WARDEN2FILM %s: walked %.2f s; the rules landed his blow on picture %d (drawn on 21); his swing %.2f s" % [s[0], walked, hit, left])
	print("WARDEN2FILM END ", Engine.get_process_frames())
	print("WARDEN2FILM his pictures hold %.1f MB at the most (the old one 30.4, always)" % most)
	print("WARDEN2FILM DONE")
