## THE PRINCE'S OPENING LINE (doors.gd LINES "prince"; assets/voices/real/voices.json, prince_m0_1.ogg). `--only=princeline
## --shots=<ABS dir> --phone=1266x585 --touch=1`. Floor 17, the Black Room: the hero set down by him as the voices check sets him by
## each boss (check_glows.gd voices), so that the game's own gate and opening (doors.gd _intro) begin the fight. Read back: the line
## over him (his `_said`), the take heard (monsters.gd said_aloud, the [kind, line] speak() records as it plays the file, and how
## long the take is), his name across the screen (hud card). line.png at the moment the line stands over him. Then every boss's
## opening line's take, its length against doors.gd SAY_FOR. Lines PRINCELINE ...; the last PRINCELINE DONE: n, m WRONG.
extends RefCounted

const Doors := preload("res://scripts/doors.gd")
const LINE := "No mask? Then wear mine."

var M
var h
var n := 0
var wrong := 0


func _ok(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		wrong += 1
	print("PRINCELINE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.level = 40
	M.loot.derive()
	M.way_depth = maxi(M.way_depth, 17)
	await M.go_to("floor17", "down")
	await M._wait(0.8)
	var b = M._d_boss()
	_ok(b != null and b.kind == "prince", "floor 17's boss: %s" % (b.kind if b != null else "none"))
	if b == null:
		print("PRINCELINE DONE: %d, %d WRONG" % [n, wrong])
		return
	var met: int = M._monsters.said_aloud.size()
	h.world = M._free_near(b.world + Vector2(3.0, 0.0))
	var shown := false
	var t := 0.0
	# (HIS ENTRANCE in the game, boss_cines/prince.gd: his line comes out of his bow, and his name after it)
	var scene: bool = load("res://scripts/boss_cine.gd").takes(b)
	while t < (14.0 if scene else 3.0) and not shown:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		shown = b._said == LINE and b._said_t > 0.0
	# (the line risen into its place)
	await M._wait(0.25)
	var said: Array = M._monsters.said_aloud.slice(met)
	var left: float = b._said_t
	await M._snap(dir + "/line.png")
	t = 0.0
	while scene and t < 8.0 and str(M._hud.card.get("name", "")) != b.title:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	var card: Dictionary = M._hud.card.duplicate()
	print("PRINCELINE as the picture is taken: him visible %s, seen %s, drawn alpha %.2f, his act %s, state %s, %.1f tiles from the hero" % [b.visible, b.seen, b.modulate.a * b.self_modulate.a, b.h2.act if b.h2 != null else null, b.state, b.world.distance_to(h.world)])
	await M._wait(1.0)
	await M._snap(dir + "/line_later.png")
	print("PRINCELINE 1 s later (line_later.png): him visible %s, seen %s, his act %s, the line '%s' %.2f s left, the name card %s" % [b.visible, b.seen, b.h2.act if b.h2 != null else null, b._said, b._said_t, M._hud.card.get("name", "")])
	var st = load("res://assets/voices/real/prince_m0_1.ogg")
	var secs: float = st.get_length() if st != null else 0.0
	_ok(shown and left > 0.0, "the line over him: '%s', up for %.2f s in all (%.2f s left)" % [b._said, b._said_secs, left])
	_ok(said.has(["prince", LINE]), "the take heard: speak() played it, said aloud %s; the take %.2f s long" % [said, secs])
	_ok(str(card.get("name", "")) == b.title, "his name across the screen: '%s' (his title '%s')" % [card.get("name", ""), b.title])
	_ok(absf(b._said_secs - maxf(Doors.SAY_FOR, secs)) < 0.05, "the line shown as long as the longer of SAY_FOR %.1f s and the take %.2f s: %.2f s" % [Doors.SAY_FOR, secs, b._said_secs])
	# (every boss's opening line's take, against SAY_FOR)
	var V: Dictionary = preload("res://scripts/monsters.gd").voices()
	var longer: Array = []
	for kind in Doors.LINES:
		for line in Doors.LINES[kind]:
			for f in V["voices"].get(kind, {}).get(str(line), []):
				var s = load("res://assets/voices/" + str(f))
				var l: float = s.get_length() if s != null else 0.0
				print("PRINCELINE take %s '%s': %s %.2f s%s" % [kind, line, f, l, " (longer than SAY_FOR)" if l > Doors.SAY_FOR else ""])
				if l > Doors.SAY_FOR:
					longer.append("%s %.2f" % [kind, l])
	print("PRINCELINE takes longer than SAY_FOR %.1f s: %s" % [Doors.SAY_FOR, longer])
	print("PRINCELINE DONE: %d, %d WRONG" % [n, wrong])
