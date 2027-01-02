## A CROWD THAT BURNS (`--only=firstfilm --of=burning`, tools/first/burning_film.sh): three, then twelve, then thirty round him, set alight, nobody struck. Any hero (`--cls=`); `--words=fire` for one whose fire is his word's.
##   `--act=cost`: no film: the script time a picture of each crowd.   `--act=still`: no film: a picture of each crowd (<shots>/burn_<hero>_<n>.png).   `--state=poison|chill|shock`: the same crowd in that state beside it.
extends "res://scripts/first/film_demon.gd"


## (whose film it is, the flag says: this one is every hero's)
func ready(_cls: String, _talents: Array = []) -> void:
	who = M._arg("cls")
	await super(who, ["greatsword"] if who == "warrior" else [])


## `n` more of them, from the `from`th place on; each at its own place round him.
func _round(kind: String, from: int, n: int, large := "") -> void:
	for i in range(from, from + n):
		var big_ := large != "" and i == from
		var r := 1.9 + 3.0 * sqrt((i + 0.5) / 30.0)
		_comes(large if big_ else kind, h.world + Vector2.RIGHT.rotated(i * 2.39996 + 0.6) * (4.2 if big_ else r), 1e6, 0.0)


func _burn_all() -> void:
	var state: String = M._arg("state")
	for m in _up():
		if state in ["", "both"]:
			m.set_alight(maxf(1.0, h.avg_hit(0, 0.4)), 60.0)
		if state == "poison":
			m.poison_t = 60.0
			m.poison_dps = 1.0
			m.poison_n = 3
		elif state == "chill":
			m.chill_t = 60.0
		elif state == "shock":
			m.shock_dmg = 1.0
			m.shock_t = 60.0


func _stay(secs: float) -> void:
	h.auto_attack = false
	await _play(secs, func(_t: float) -> void:
		h.auto_dir = Vector2.ZERO
		for m in _up():
			m.speed = 0.0)


func _three(small: Array, large: String, room_: Vector2, _taps: int, black: ColorRect, f0: int) -> void:
	room = room_
	near = 2.0 if M._arg("near") == "" else float(M._arg("near"))
	_begin()
	h._arrive_t = -1.0
	h.world = M._free_near(room)
	h._place()
	h._turn(_w(1, 0.5))
	if str(h.cls) == "demon":
		h.kit._roar_due = false
		h.kit.roar_t = -1.0
	h.look_rise = 6.0
	var act: String = M._arg("act")
	_round(small[0], 0, 3)
	await M._wait(0.4)
	black.visible = false
	print("FILM %.2f demon" % ((Engine.get_process_frames() - f0) / 30.0))
	await _stay(0.5)
	for q in [[3, 3.1], [12, 3.7], [30, 4.2]]:
		if int(q[0]) > 3:
			var had := foes_.size()
			_round(small[0], had, int(q[0]) - had, large if int(q[0]) == 12 else "")
		_burn_all()
		print("FILM %.2f %d burn" % [(Engine.get_process_frames() - f0) / 30.0, q[0]])
		if act == "":
			await _stay(q[1])
			continue
		# (nothing is drawn while they only wait; it wants --fixed-fps, as tools/first/game.sh runs it, and must go if the game ever gets GPU particles)
		RenderingServer.render_loop_enabled = false
		await _stay(2.2)
		RenderingServer.render_loop_enabled = true
		for i in 5:
			await M.get_tree().process_frame
		if act == "still":
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/burn_%s_%d.png" % [dir, h.cls, q[0]])
			continue
		h.fx.timing = true
		h.fx.cost_update = 0
		h.fx.cost_draw = 0
		h.fx.cost_frames = 0
		var all := 0.0
		for i in 90:
			await M.get_tree().process_frame
			all += Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0
		var f := float(maxi(1, h.fx.cost_frames))
		print("CHECK cost %s %d burning: effects %.3f ms (update %.3f, drawing %.3f), all script %.2f ms a picture; sparks and dots in the air %d" % [h.cls, _up().size(), (h.fx.cost_update + h.fx.cost_draw) / 1000.0 / f, h.fx.cost_update / 1000.0 / f, h.fx.cost_draw / 1000.0 / f, all / 90.0, h.fx.pn])
	print("FILM %.2f end" % ((Engine.get_process_frames() - f0) / 30.0))
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()
