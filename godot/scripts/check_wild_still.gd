## STILLS OF A LAND BEYOND THE TWENTY FLOORS (wild_lands.gd) AS THE PHONE SHOWS IT, in the middle of its fights: `--only=wildstill --lv=7 --wildland=battle --whole=battle
## --cls=warrior --spots=30,60,112 --wait=5 --shots=<folder>`: the hero of that level is set down at these points of the land's own way, one after another, the check's hand
## plays, and after `wait` seconds (and again three seconds on) the picture is kept: <land>_<spot>_<n>.jpg.
extends "res://scripts/check_portal_play_film.gd"


func _whole() -> void:
	RenderingServer.render_loop_enabled = false
	M._title_down()
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	var run: Dictionary = M.trial_run(cls, int(M._arg("lv")) if M._arg("lv") != "" else 7)
	M.set_class(cls, true)
	preload("res://scripts/save.gd").restore_run(M, run.merged({"caved": true, "quest": "", "body": true}, true))
	M.loot.taught = true
	h.walked = 1000.0
	await M._build("floor%d" % int(M.WildLands.LANDS[M._arg("whole")]["floor"]), "start")
	await _play_whole("", 0, "")


func _play_whole(_cls: String, _n: int, _w: String) -> void:
	var W = M.wild
	if W == null:
		print("WILDSTILL no land of its own here")
		return
	var wait := float(M._arg("wait")) if M._arg("wait") != "" else 5.0
	for s in M._arg("spots").split(",", false):
		var p: Array = W.land["way"][int(s)]
		h.world = M._free_near(Vector2(p[0], p[1]))
		h._place()
		h.life = h.max_life
		h.barrier = h.max_barrier
		for k in 2:
			over.t0 = over.clock
			over.secs = wait if k == 0 else 3.0
			enough = false
			h.life = h.max_life
			# (nothing is drawn while he plays, but for the last pictures before one is kept: needs --fixed-fps)
			RenderingServer.render_loop_enabled = false
			await race(M, h)
			RenderingServer.render_loop_enabled = true
			for i in 4:
				await M.get_tree().process_frame
			M.get_viewport().get_texture().get_image().save_jpg("%s/%s_%s_%d.jpg" % [M._arg("shots"), M._arg("whole"), s, k], 0.93)
	print("WILDSTILL DONE")
