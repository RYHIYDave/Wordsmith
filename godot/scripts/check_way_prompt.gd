## THE WAYPOINT'S PROMPT TELLS THE TRUTH, CHECKED (waypoint.gd PROMPT_TRUTH; quest_guard.gd would_refuse, WAYHOME_CARRIED). `--only=
## wayprompt --shots=<dir> --touch=1 --phone=1266x585 [--wayprompt=0|1] [--wayhome9=0|1] [--wpcases=free,carried,lying]`. Floor 9 (today's
## laying), he set on its waypoint, the monsters held still, past the floor's name card (3.4 s), in each case:
##   free      the ward-stone quest not given: nothing would refuse it;
##   carried   the quest given, the three carriers alive (held while WAYHOME_CARRIED is off);
##   lying     the quest given and a carrier (not the Stag) felled 6 tiles off, his piece lying there.
## Each: what the waypoint's prompt says, whether the guard would refuse the waypoint home, and the button's picture (cut from the
## screen at twice its size: <dir>/button_<case>.png, and the whole screen <dir>/screen_<case>.png). WANTED: with PROMPT_TRUTH on,
## "Waypoint: held by the quest" exactly while it would be refused, else "Waypoint: to town"; off, "Waypoint: to town" always. Runs on
## a game without PROMPT_TRUTH too (main), for the pictures to set beside. One line a case, WAYPROMPT ... OK or WRONG; the last line
## WAYPROMPT DONE.
extends RefCounted

const NewFloor := preload("res://scripts/new_floor.gd")

var M
var h
var dir := ""
var wrong := 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	h.walked = 1000.0
	M.loot.taught = true
	# (untyped, so that this runs on a game without the switches)
	var WP = load("res://scripts/waypoint.gd")
	var truth: bool = WP.get("PROMPT_TRUTH") == true
	var cases: Array = Array(M._arg("wpcases").split(",", false)) if M._arg("wpcases") != "" else ["free", "carried", "lying"]
	var q6 = M.quest610
	for c in cases:
		q6.feather = "" if c == "free" else "given"
		q6.pieces = 0
		M.go_to("town", "start")
		await M._wait(1.2)
		while M._going:
			await M._wait(0.1)
		M.way_depth = maxi(M.way_depth, 9)
		NewFloor.on = true
		NewFloor.last.erase("floor9")
		M.visit_keep = {"place": "floor9", "seed": 4242, "layout": "floor9"}
		M._build("floor9", "way")
		M._arrived()
		M._monsters.process_mode = Node.PROCESS_MODE_DISABLED
		if c == "lying":
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and m.has_meta("piece") and str(m.kind) != "stag":
					m.world = M._free_near(M._way.at + Vector2(6, 0))
					m.dead = true
					q6.killed(m)
					break
		h.world = M._free_near(M._way.at)
		h._place()
		await M._wait(4.0)
		var G = M.quest_guard
		var would: bool = G.would_refuse(true) if G.has_method("would_refuse") else G.pieces().size() > 0
		var p: Array = M.prompt()
		var said := str(p[0])
		var want := "E: Waypoint: held by the quest" if truth and would else "E: Waypoint: to town"
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		img.save_png("%s/screen_%s.png" % [dir, c])
		var b: Rect2 = M._hud._use_button
		var r := Rect2i(Vector2i(b.position * 2.0 + M._hud.position) - Vector2i(6, 6), Vector2i(b.size * 2.0) + Vector2i(12, 12))
		var crop := img.get_region(r)
		crop.resize(crop.get_width() * 2, crop.get_height() * 2, Image.INTERPOLATE_NEAREST)
		crop.save_png("%s/button_%s.png" % [dir, c])
		var ok := said == want and b.size.x > 0.0
		if not ok:
			wrong += 1
		print("WAYPROMPT %s: %s (PROMPT_TRUTH %s): would the waypoint home be refused: %s; it says '%s' (wanted '%s'); the button at %s" % [
			"OK" if ok else "WRONG", c, "on" if truth else "off", would, said, want, str(r)])
		M._monsters.process_mode = Node.PROCESS_MODE_INHERIT
	NewFloor.on = false
	M.visit_keep = {}
	print("WAYPROMPT DONE (PROMPT_TRUTH %s): %d cases, %d WRONG" % ["on" if truth else "off", cases.size(), wrong])
