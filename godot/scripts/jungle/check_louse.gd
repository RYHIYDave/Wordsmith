## THE WALKING BEASTS SEEN (`--only=louse --place=louse --louseproof=1 --shots=<dir> --phone=1266x585 --touch=1`):
##   --herd=1      beasts.png: he stands on a back, the herd going on into the evening
##   else          the mouth's fight, two rounds of it, by a player of its own; `--stills=1.0,3.5`: a picture at each of those seconds
##                 (mouth_<n>.png); with `--write-movie <avi>` a film. `--secs=` how long; `--frames=<dir>` keeps every frame.
## Prints LOUSE lines: what was struck, how long the longest frame took, how much of the pictures is held.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/jungle/louse_ink.gd")

var h
var L


func run(main, hero, dir: String) -> void:
	h = hero
	L = main.louse
	if L == null:
		print("LOUSE WRONG: the switch is off (--louseproof=1 --place=louse)")
		return
	main.loot.taught = true
	h.walked = 9999.0
	h.unhurt = false
	if L.herd:
		h.world = Vector2(L.P["mid"], L.P["mid"])
		h.home = h.world
		h.face = Vector2(0, -1)
		h.lean = Vector2(0, -104)
		await main._wait(5.0)
		await _shot(main, dir + "/beasts.png")
		print("LOUSE herd: %.1f MB of pictures held" % (Ink.held() / 1e6))
		return
	if main._touch != null:
		main._touch.set_process(false)
	var secs := float(main._arg("secs")) if main._arg("secs") != "" else 29.4
	var at: Array = Array(main._arg("stills").split(",", false)).map(func(q): return float(q))
	h.world = L.floor_at(13.4, 1.4)
	h.home = h.world
	# (the place's name come and gone before the round begins)
	L.set_process(false)
	_camera()
	await main._wait(5.0)
	L.set_process(true)
	var t := 0.0
	var n := 0
	var worst := 0.0
	var life: float = h.life
	var lost := 0.0
	var hers := 0
	var was := -1.0
	print("LOUSE FROM %d" % Engine.get_process_frames())
	var acts := ""
	var shot := 0
	while t < secs:
		var a := Time.get_ticks_usec()
		_play()
		_camera()
		await main.get_tree().process_frame
		# (a film as the phone shows it: every frame kept, the sound from --write-movie)
		if main._arg("frames") != "":
			await RenderingServer.frame_post_draw
			main.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [main._arg("frames"), shot], 0.95)
			shot += 1
		if t > 0.5:
			worst = maxf(worst, (Time.get_ticks_usec() - a) / 1000.0)
		t += 1.0 / 30.0
		if L.act != acts:
			acts = L.act
			print("LOUSE   %.2f %s; he at %s" % [t, acts, L.head_at(h.world)])
		if h.life < life - 0.5:
			lost += life - h.life
		if h.life < h.max_life * 0.5:
			h.life = h.max_life
		life = h.life
		if L.queen != null:
			if was >= 0.0 and L.queen.life < was - 0.5:
				hers += 1
			was = L.queen.life
		if n < at.size() and t >= at[n]:
			await _shot(main, "%s/mouth_%d.png" % [dir, n])
			n += 1
	print("LOUSE TO %d" % Engine.get_process_frames())
	print("LOUSE DONE: %.1f s, %d rounds; she was struck %d times, he lost %.0f of %d; her young slain %d of %d; the longest frame %.0f ms; %.1f MB of pictures held" % [
		t, L.rounds, hers, lost, h.max_life, L.young.filter(func(m): return not is_instance_valid(m) or m.dead).size(), L.young.size(), worst, Ink.held() / 1e6])


func _shot(main, path: String) -> void:
	await RenderingServer.frame_post_draw
	main.get_viewport().get_texture().get_image().save_png(path)


## The eye held on the whole head, giving a little as he walks.
func _camera() -> void:
	var me := Iso.to_screen(h.world.x, h.world.y)
	h.lean = (L._mid + Vector2(-150, -22) - me) * 0.9 + Vector2(0, 24)


func _go(f: float, l: float, near := 0.3) -> bool:
	var to: Vector2 = L.floor_at(f, l) - h.world
	if to.length() < near:
		h.auto_dir = Vector2.ZERO
		return true
	h.auto_dir = Iso.to_screen(to.x, to.y).normalized()
	return false


func _play() -> void:
	h.auto_dir = Vector2.ZERO
	var late: bool = L.rounds > 0
	match L.act:
		"shut":
			var near = null
			for m in L.young:
				if is_instance_valid(m) and not m.dead and m.h2 != null and m.h2.t > 1.1 and (near == null or m.world.distance_to(h.world) < near.world.distance_to(h.world)):
					near = m
			if near != null:
				var d: Vector2 = near.world - h.world
				if d.length() > 1.5:
					h.auto_dir = Iso.to_screen(d.x, d.y).normalized() * 0.8
				else:
					h.face = d.normalized()
					h.auto_attack = true
			else:
				_go(13.5, 0.8)
		"opening", "sit":
			_go(14.2, 0.3)
		"wind":
			_go(14.6, 0.3 if not late else 1.0)
		"wait", "strike":
			# (out of her way the first time; the second time too late)
			if not late:
				_go(14.0, 3.6)
			elif L.t > 0.3 or L.act == "strike":
				_go(14.0, 3.6)
		"bury", "turn":
			_go(12.8, 3.0)
		"lie":
			var to: Vector2 = L.her_place() - h.world
			if _go(12.3, 1.9, 0.35) or L.head_at(h.world).y < 2.3:
				h.auto_dir = Vector2.ZERO
				h.face = to.normalized()
				h.auto_attack = true
		"right", "drag", "closing":
			_go(14.2, 2.6)
