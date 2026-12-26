## THE TALKING FACES IN THE PANEL, as the phone shows them: `--only=talkfaces --portalrun=1 --shots=<dir> --phone=1266x585 --touch=1`. A picture each: today's
## (`now.png`), and each look with its line and how far through the talk it is (`<look>.png`), the town and the wheel behind.
extends RefCounted

const Faces := preload("res://scripts/talk_faces.gd")
const Panel_ := preload("res://scripts/talk_panel.gd")
const PR := preload("res://scripts/portal_run.gd")
const SAID := [
	["now", "You're here about the hero job? Great, it just opened up. Again.", 0],
	["straight", "Hit them until they turn into loot.", 3],
	["brow", "You're here about the hero job? Great, it just opened up. Again.", 0],
	["sidelong", "I built this portal myself, so you might want to stand back a little.", 1],
	["shrug", "Beat the boss and the way home opens. If you don't, you live there now. Briefly.", 4],
	["sizes", "If you go down, I can stand you back up once. After that, I'm selling your boots.", 1],
	["pleased", "Every fifth level is a BIG boss. Same idea, more screaming.", 2],
]


func run(M, h, dir: String) -> void:
	var C = load("res://scripts/check_portal_run.gd").new()
	C.M = M
	C.h = h
	C._put({"cls": "warrior", "level": 2, "way": 2, "cleared": 1, "depth": 2, "oneLife": true, "ring": true, "asked": true})
	M._one_life_new()
	M.loot.taught = true
	h.walked = 1000.0
	M.portal = {"level": 2, "card": "yard", "deck": ["ward"], "last": "prison", "talk": {"met": true, "trip": true, "wheel": true, "big": 2}}
	M._build("town", "start")
	M._arrived()
	h.world = M._free_near(M.town.smith_at() + Vector2(1.3, 0.4))
	h._place()
	await M._wait(1.2)
	# (what he calls out as one comes near is over)
	M._speech.talk_line = {}
	await M._wait(0.4)
	M._speech.talk_line = {}
	await M._wait(0.1)
	for q in SAID:
		Faces.TALK_FACES = q[0] != "now"
		Faces.LOOK = q[0]
		var L: Array = [q[1], q[1], q[1], q[1], q[1]]
		var p = Panel_.open(M, M.town, "wordsmith", L)
		p.at = q[2]
		var t0 := Time.get_ticks_msec()
		while p.t < 0.5 and Time.get_ticks_msec() - t0 < 8000:
			await M.get_tree().process_frame
		await M._snap("%s/%s.png" % [dir, q[0]])
		print("TALKFACES %s: dot of the town on the screen %s, window %s" % [q[0], M.town.get_global_transform_with_canvas().get_scale(), p._frame.size])
		p.close()
		await M._wait(0.2)
	print("TALKFACES DONE")
