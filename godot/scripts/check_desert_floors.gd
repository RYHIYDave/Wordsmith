## THE DESERT'S FLOORS AS THE PHONE SHOWS THEM: a card laid as through the portal, the hero never falls, a picture at each place asked for.
##   --only=desertfloors --portalrun=1 --splash=0 --whole=<card> --lv=12 --cls=warrior --seed=1 --shots=<dir> --phone=1266x585 --touch=1
##     --spots=70:60,110:90   tiles; each: set down there, `--wait=3` seconds, a picture (and how many are awake about him)
##     --boss=40              set down before the boss, and that many seconds of the fight by the automatic hand, a picture every --each=2 seconds
##     --nohud=1              without the buttons
extends "res://scripts/check_portal_play_film.gd"


## (what he was struck for, in whole lives; he is whole again at once)
var _lost := 0.0


func _shot(name: String) -> void:
	# (nobody looking, --headless: the numbers alone, many times faster)
	if DisplayServer.get_name() == "headless":
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir_(), name])


func dir_() -> String:
	return M._arg("shots")


func _near(r: float) -> int:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.visible and m.world.distance_to(h.world) < r).size()


func _play_whole(_cls: String, n: int, _w: String) -> void:
	var card: String = M._arg("whole")
	# (no film of it)
	rec = false
	RenderingServer.render_loop_enabled = true
	M.get_tree().process_frame.connect(func() -> void:
		if h.alive:
			_lost += (h.max_life - h.life) / h.max_life
			h.life = h.max_life)
	if M._arg("nohud") == "1":
		M._hud.visible = false
	print("DESERT %s: laid as %s out of %s; %d of them; %s" % [card, M.place, M.files_of(M.place), M._monsters.list.size(), str(_kinds())])
	var wait := float(M._arg("wait")) if M._arg("wait") != "" else 3.0
	for s in M._arg("spots").split(",", false):
		var at := Vector2(float(s.get_slice(":", 0)), float(s.get_slice(":", 1)))
		h.world = M._free_near(at)
		await _go(wait)
		await _shot("%s_%s" % [card, s.replace(":", "_")])
		print("DESERT at %s: %d about him" % [h.world, _near(12.0)])
	if M._arg("boss") != "":
		var b = _the_boss()
		if b == null:
			print("DESERT no boss")
		else:
			print("DESERT boss %s %s life %d blows %d-%d at %s" % [b.kind, b.def.get("name", ""), b.max_life, b.dmg_min, b.dmg_max, b.world])
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.boss and m.world.distance_to(b.world) < 16.0:
					m.visible = false
			_lost = 0.0
			h.world = M._free_near(b.world + Vector2(-8.4, 2.0))
			var secs := float(M._arg("boss"))
			var each := float(M._arg("each")) if M._arg("each") != "" else 2.0
			var t := 0.0
			var i := 0
			over.secs = secs + 5.0
			race(M, h)
			while t < secs and is_instance_valid(b) and not b.dead:
				await _go(each)
				t += each
				i += 1
				await _shot("%s_boss_%02d" % [card, i])
				if is_instance_valid(b) and not b.dead and i % 5 == 0:
					print("DESERT  %3.0f s: %.2f of him" % [t, b.life / b.max_life])
			print("DESERT boss after %.0f s: life %.2f of him; the hero would have lost %.2f lives" % [t, (maxf(0.0, b.life) / b.max_life) if is_instance_valid(b) and not b.dead else 0.0, _lost])
	print("DESERT DONE")
	M.get_tree().quit()


func _kinds() -> Dictionary:
	var k := {}
	for m in M._monsters.list:
		k[m.kind] = int(k.get(m.kind, 0)) + 1
	return k
