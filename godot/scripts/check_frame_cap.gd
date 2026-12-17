## THE FRAME CAP, ITS CHECK (frame_cap.gd): `--only=framecap --shots=<dir> [--framecap=<n>] [--android=1]`, run WITHOUT
## --fixed-fps. Prints the cap in force (Engine.max_fps, and what the hidden page says), the hero's walk in tiles a second by the
## wall clock (his thumb held right and a little down for 1.2 s, in town), and the frames a second by the wall clock over 4 s on
## the start screen (a light scene). Then the hidden page's FRAME CAP button tapped three times (NO CAP, 60, 30, NO CAP: on a
## computer it does nothing): after each, the page's row and Engine.max_fps; pictured at "capped at 60" (p_capped_60).
## THE CAP ON AT 60 ON ANDROID (17 Dec 2026): what each run must find, from its arguments: `--framecap=<n>` on a phone (or acting
## as one): n; else `--android=1`: 60 (the default); else (`--touch=1` alone, a computer): none, Engine.max_fps 0. Each tap then
## steps 60 to 30, 30 to none, none to 60 (on a computer nothing). A line each, OK or WRONG; last "FRAMECAP: N checks, M wrong".
extends RefCounted

var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("FRAMECAP %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	var FC := preload("res://scripts/frame_cap.gd")
	print("FRAMECAP Engine.max_fps %d; the hidden page: %s" % [Engine.max_fps, FC.said()])
	var phone: bool = FC.phone(main)
	var want := 0
	if main._arg("framecap") != "":
		want = maxi(0, int(main._arg("framecap"))) if phone else 0
	elif main._arg("android") == "1":
		want = 60
	_line(Engine.max_fps == want and FC.applied == want, "as the game starts (framecap '%s', android '%s', touch '%s'): Engine.max_fps %d, wanted %d" % [main._arg("framecap"), main._arg("android"), main._arg("touch"), Engine.max_fps, want])
	await main._wait(2.0)
	# (his walk, by the wall clock)
	var stick := {"active": true, "id": 9, "ox": 60.0, "oy": 200.0, "dx": 1.0, "dy": 0.3, "t0": 0, "moved": 30.0}
	main._touch.on = true
	main._touch.stick = stick
	await main.get_tree().process_frame
	var w0: Vector2 = hero.world
	var t0 := Time.get_ticks_usec()
	while Time.get_ticks_usec() - t0 < 1200000:
		main._touch.stick = stick
		await main.get_tree().process_frame
	var secs := float(Time.get_ticks_usec() - t0) / 1000000.0
	var walked: float = hero.world.distance_to(w0)
	main._touch.stick = {"active": false, "id": -1, "ox": 0.0, "oy": 0.0, "dx": 0.0, "dy": 0.0, "t0": 0, "moved": 0.0}
	print("FRAMECAP walk: %.2f tiles in %.2f s = %.2f tiles a second (his pace %.2f along the stick's line)" % [walked, secs, walked / secs, hero.walk_pace()])
	# (frames a second on the start screen, by the wall clock)
	main.title_up(main.place)
	await main._wait(2.0)
	var f0 := Engine.get_process_frames()
	t0 = Time.get_ticks_usec()
	while Time.get_ticks_usec() - t0 < 4000000:
		await main.get_tree().process_frame
	var fps := float(Engine.get_process_frames() - f0) / (float(Time.get_ticks_usec() - t0) / 1000000.0)
	print("FRAMECAP: the start screen at %.1f frames a second by the wall clock (Engine.max_fps %d)" % [fps, Engine.max_fps])
	# (THE HIDDEN PAGE'S FRAME CAP button, three taps)
	var DP := preload("res://scripts/diag_page.gd")
	var ts = main._title.get_child(0)
	ts.pointer = Vector2(-50, -50)
	ts.page = "diag"
	await main._wait(0.5)
	var L: Dictionary = DP.layout(ts)
	var cap: Rect2 = L["cap"]
	var row := func() -> String:
		for part in DP.parts(main):
			for r in part:
				if str(r[0]) == "FRAME CAP":
					return str(r[1])
		return ""
	print("FRAMECAP the button %s game px (BACK %s); before a tap: '%s', Engine.max_fps %d" % [cap, (L["back"] as Rect2).size, row.call(), Engine.max_fps])
	_line(row.call() == (("CAPPED AT %d" % want) if want > 0 else "NO CAP"), "the hidden page's row before a tap: '%s'" % row.call())
	var now := want
	for i in 3:
		ts.press_at(cap.get_center())
		await main._wait(0.4)
		if phone:
			now = {0: 60, 60: 30}.get(now, 0)
		var said: String = ("CAPPED AT %d" % now) if now > 0 else "NO CAP"
		_line(Engine.max_fps == now and row.call().begins_with(said), "tap %d: '%s', Engine.max_fps %d (wanted %d%s)" % [i + 1, row.call(), Engine.max_fps, now, "" if phone else ", a computer: nothing"])
		if now == 60 and d != "":
			await main._snap("%s/p_capped_60.png" % d)
	print("FRAMECAP: %d checks, %d wrong" % [n, bad.size()])
