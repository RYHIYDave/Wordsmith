## FROM BACK TO BACK SEEN AND MEASURED (`--only=herdwalk --place=herdwalk --herdwalk=1 --shots=<dir> --phone=1266x585 --touch=1`): one take by a
## player of its own, who is told nothing but what is on the screen: he goes to the ledge, waits for the backs to touch, crosses, fights what
## comes, goes on. `--secs=`, `--stills=3,9.5` (walk_<n>.png), `--frames=<dir>` every frame, `--write-movie` for its sound.
## It measures what the eye would feel first, every frame: his ground against him, each monster against its own back (dots), and that nothing
## jumps as the ground of the picture changes.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/jungle/louse_ink.gd")

var h
var W
var M
var _seen := {}
var slip := 0.0
var jump := 0.0
var stood := 0


func run(main, hero, dir: String) -> void:
	h = hero
	M = main
	W = main.louse
	if W == null or not W.has_method("pair_at"):
		print("HERDWALK WRONG: the switch is off (--herdwalk=1 --place=herdwalk)")
		return
	main.loot.taught = true
	h.walked = 9999.0
	h.unhurt = false
	if main._touch != null:
		main._touch.set_process(false)
	var secs := float(main._arg("secs")) if main._arg("secs") != "" else 48.0
	var at: Array = Array(main._arg("stills").split(",", false)).map(func(q): return float(q))
	# (the place's name come and gone first; the walk's clock from here)
	await main._wait(4.6)
	W.t = 0.0
	var t := 0.0
	var n := 0
	var shot := 0
	var worst := 0.0
	var lost := 0.0
	var life: float = h.life
	var told := ""
	print("HERDWALK FROM %d" % Engine.get_process_frames())
	while t < secs:
		var a := Time.get_ticks_usec()
		_play()
		await main.get_tree().process_frame
		_measure()
		if main._arg("frames") != "":
			await RenderingServer.frame_post_draw
			main.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [main._arg("frames"), shot], 0.95)
			shot += 1
		elif t > 0.5:
			worst = maxf(worst, (Time.get_ticks_usec() - a) / 1000.0)
		t += 1.0 / 30.0
		var now := "on back %d; %s, %s" % [W.on, W.pair_at(0, W.t)["what"], W.pair_at(1, W.t)["what"]]
		if now != told:
			told = now
			print("HERDWALK   %.1f %s; he at %s; monsters by back %s" % [t, now, W.on_back(W.on, h.world).snappedf(0.1), _by_back()])
		lost += maxf(0.0, life - h.life)
		if h.life < h.max_life * 0.4:
			h.life = h.max_life
		life = h.life
		if n < at.size() and t >= at[n]:
			await RenderingServer.frame_post_draw
			main.get_viewport().get_texture().get_image().save_png("%s/walk_%d.png" % [dir, n])
			n += 1
	print("HERDWALK DONE: %.1f s; %d crossings; he lost %.0f of %d; standing %d of %d; pictures held %.1f MB; the longest frame %.0f ms" % [t, W.crossings, lost, h.max_life, M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size(), 10, Ink.held() / 1e6, worst])
	print("HERDWALK SLIP: a standing monster against its back %.2f dots at most (%d frames of them); the ground at a crossing jumped %.2f dots" % [slip, stood, jump])


func _by_back() -> Array:
	var n := [0, 0, 0]
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead:
			n[m.get_meta("back", 0)] += 1
	return n


var _cross_was := 0
var _ground := Vector2.INF

func _measure() -> void:
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead:
			continue
		var i: int = m.get_meta("back", -1)
		if i < 0:
			continue
		# (where it is drawn on its own back's picture; one asleep takes no step of its own)
		var p: Vector2 = m.position - (W._bodies[i] as Node2D).position
		var was = _seen.get(m)
		if was != null and was[0] == i and m.state == "sleep":
			slip = maxf(slip, (p - was[1]).length())
			stood += 1
		_seen[m] = [i, p]
	# (the first back's and the new one's places as he crosses: neither may leap)
	var g: Vector2 = (W._bodies[W.on] as Node2D).position
	if W.crossings != _cross_was:
		_cross_was = W.crossings
		jump = maxf(jump, (g - Vector2(W._home[W.on])).length())


func _to(i: int, f: float, l: float, near := 0.35) -> bool:
	var d: Vector2 = W.spot(i, f, l) - h.world
	if d.length() < near:
		h.auto_dir = Vector2.ZERO
		return true
	h.auto_dir = Iso.to_screen(d.x, d.y).normalized()
	return false


var _over := -1

func _play() -> void:
	h.auto_dir = Vector2.ZERO
	# (once he goes over he goes over, striking what stands in his way)
	if _over >= 0:
		if (W.on == _over and absf(W.on_back(_over, h.world).y) < 4.4) or (W.on != _over and not W.touching(mini(W.on, _over))):
			_over = -1
		else:
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 1.3:
					h.face = (m.world - h.world).normalized()
					h.auto_attack = true
					return
			_to(_over, float(W.P["backs"][_over]["near"]), 3.2, 0.2)
			return
	# (whatever is close is fought first)
	var foe = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.state != "rise":
			var d: float = m.world.distance_to(h.world)
			if d < 3.4 and (foe == null or d < foe.world.distance_to(h.world)) and W._fence((m.world.x), (m.world.y), 0.1):
				foe = m
	var i: int = W.on
	var B: Dictionary = W.P["backs"][i]
	var going: bool = i < 2 and W.touching(i) and W.pair_at(i, W.t)["k"] < 0.7
	if foe != null and not (going and absf(W.on_back(i, h.world).y) > 5.0):
		var d: Vector2 = foe.world - h.world
		h.face = d.normalized()
		if d.length() > 1.5:
			h.auto_dir = Iso.to_screen(d.x, d.y).normalized()
		else:
			h.auto_attack = true
		return
	if i == 2:
		# (nothing beyond: he goes to the far side and looks out)
		_to(2, 0.0, -3.6)
		return
	var f: float = B["far"]
	if going:
		_over = i + 1
	else:
		_to(i, f, -5.6)
