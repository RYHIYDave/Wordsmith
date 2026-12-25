## NOTHING OVER A BOSS'S END (boss_end.gd): `--only=bossend [--who=warden,queen] --shots=<dir> --phone=1266x585 --touch=1`. Each boss on his own floor, a level's point and a
## talent's waiting and a line at the side, is struck dead: while his end plays no word, no button of either, no banner; after it one word of the hero's and the button there.
## A picture a second in, and one a second after. A line each, OK or WRONG; the sum, BOSSEND.
extends RefCounted

const Door := preload("res://scripts/boss_door.gd")


func run(M, h, dir: String) -> void:
	var n := 0
	var bad: Array = []
	var who: Array = Array(str(M._arg("who")).split(",")) if M._arg("who") != "" else Door.all().map(func(b): return b[0]).filter(func(k): return not k in ["wsboss", "quill"])
	h.unhurt = true
	M.loot.taught = true
	for k in who:
		await M.go_to(Door.place_of(k), "down")
		await M._wait(1.0)
		var b = null
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and str(m.kind) == k and b == null:
				b = m
			elif is_instance_valid(m) and not (k == "scraper" and str(m.kind) == "quill"):
				M._monsters.list.erase(m)
				m.queue_free()
		if b == null:
			print("BOSSEND %s: not on this floor" % k)
			continue
		h.world = M._free_near(b.world + Vector2(2.0, 2.0))
		h._place()
		h.life = h.max_life
		b.state = "chase"
		b.waits = false
		M.loot.points = 1
		await M._wait(1.5)
		var S = M._speech
		S.heard.clear()
		var all: Array = [b]
		if k == "scraper":
			all = M._monsters.list.filter(func(m): return is_instance_valid(m) and str(m.kind) in ["scraper", "quill"])
		var wrong := []
		for m in all:
			m.last_skill = 0
			m.life = 0.0
			m._die()
			if m != all[-1]:
				await M._wait(1.0)
				if not S.heard.is_empty() or S._late != "":
					wrong.append("a word on the first of two")
		M.loot.say("A line at the side", Color.WHITE)
		var secs: float = S._end_t
		var t := 0.0
		var shot := false
		while S.hushed() and t < 40.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if S.hushed() and (not S.quip.is_empty() or M._hud._level_button.has_area() or M._hud._talent_button.has_area() or not M._hud.shown_banner.is_empty()) and M._hud.is_visible_in_tree() and t > 0.6 and wrong.size() < 3:
				wrong.append("%.1f s in: word %s, buttons %s %s, banner %s" % [t, S.quip, M._hud._level_button, M._hud._talent_button, M._hud.shown_banner])
			if not shot and t >= 1.0:
				shot = true
				await M._snap("%s/%s_1.png" % [dir, k])
		await M._wait(1.0)
		await M._snap("%s/%s_2.png" % [dir, k])
		if S.heard.size() != 1:
			wrong.append("words after it: %s" % [S.heard])
		if not M._hud._level_button.has_area():
			wrong.append("no LEVEL UP after it")
		n += 1
		if not wrong.is_empty():
			bad.append(k)
		print("BOSSEND %s %s: %.2f s, then %s %s" % ["OK" if wrong.is_empty() else "WRONG", k, secs, S.heard, wrong])
	print("BOSSEND: %d bosses, wrong %s" % [n, bad])
