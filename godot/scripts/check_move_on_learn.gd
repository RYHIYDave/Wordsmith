## MOVE ON LEARN: THE PROOF AND THE PICTURES (hero.gd MOVE_ON_LEARN, move_learned, move_unlearned; inventory.gd _tal_press).
## `--only=moveonlearn --cls=mage --shots=<dir> --phone=1266x585 --touch=1`. A fresh Mage in town, level 30, FLAME and LASTING set
## in her HOLD's place. Twice, the switch off and then on, from no talents: CHARGED and BEAM taken (the page's own TAKE), then
## KINDLING and BALL; then BALL and BEAM undone in town (the page's own UNDO, its gold given). Each step: TAP, HOLD, the words in
## the HOLD place, the page's note. Wanted, off: TAP wave and HOLD orb throughout, no note; on: BEAM taken makes HOLD the beam, BALL
## taken makes TAP the ball, each with its line, the words where they were; each undone puts the old move back. Then, the switch on,
## the pictures by a finger's taps: learn_beam_on.png and learn_ball_on.png (the page with its line, and the game with the HUD's
## plates once DONE is pressed, side by side). Lines MOVEONLEARN ...; the last MOVEONLEARN DONE: n, m WRONG.
extends "res://scripts/check_beam_learn.gd"

const HeroS := preload("res://scripts/hero.gd")

var n := 0
var wrong := 0


func _ok(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		wrong += 1
	print("MOVEONLEARN %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _now() -> String:
	return "TAP %s, HOLD %s, HOLD's words %s / %s" % [h.loadout.id(0), h.loadout.id(1), h.loadout.front[1], h.loadout.behind[1]]


func _words_ok() -> bool:
	return h.loadout.front[1].has("fire") and h.loadout.behind[1].has("lasting")


func _fresh() -> void:
	h.talents.clear()
	h.picks.clear()
	h.talents_changed()
	h.swap()


func _round(on: bool) -> void:
	HeroS.MOVE_ON_LEARN = on
	_fresh()
	var tag := "on" if on else "off"
	I._note = ""
	I._tal_press("tal_take", "charged")
	I._note = ""
	I._tal_press("tal_take", "beam")
	var said_beam: String = I._note
	_ok(h.loadout.id(1) == ("beam" if on else "orb") and h.loadout.id(0) == "wave" and _words_ok() and (said_beam == "BEAM is on HOLD now. Change it on the ATTACKS page." if on else said_beam == ""),
		"switch %s, BEAM taken: %s; the page said '%s'" % [tag, _now(), said_beam])
	I._tal_press("tal_take", "kindling")
	I._note = ""
	I._tal_press("tal_take", "ball")
	var said_ball: String = I._note
	_ok(h.loadout.id(0) == ("ball" if on else "wave") and h.loadout.id(1) == ("beam" if on else "orb") and _words_ok() and (said_ball == "BALL is on TAP now. Change it on the ATTACKS page." if on else said_ball == ""),
		"switch %s, BALL taken: %s; the page said '%s'" % [tag, _now(), said_ball])
	M.loot.gold = 100000
	I._tal_press("tal_undo", "ball")
	_ok(not h.talents.has("ball") and h.loadout.id(0) == "wave" and h.loadout.id(1) == ("beam" if on else "orb") and _words_ok(),
		"switch %s, BALL undone: %s" % [tag, _now()])
	I._tal_press("tal_undo", "beam")
	_ok(not h.talents.has("beam") and h.loadout.id(0) == "wave" and h.loadout.id(1) == "orb" and _words_ok(),
		"switch %s, BEAM undone: %s" % [tag, _now()])


func _picture(id: String, before: Array, path: String) -> void:
	for b in before:
		await _take(b)
	var r: Array = await _take(id)
	await _frames(3)
	await M._snap(dir + "/_page.png")
	print("MOVEONLEARN picture %s: taken %s, the page said '%s'; %s" % [id, r[0], I._note, _now()])
	# (DONE pressed: the game, its HUD's plates)
	await _tap((I._done as Rect2).get_center())
	await _frames(8)
	await M._snap(dir + "/_game.png")
	var a := Image.load_from_file(dir + "/_page.png")
	var b := Image.load_from_file(dir + "/_game.png")
	var out := Image.create(a.get_width() * 2 + 16, a.get_height(), false, a.get_format())
	out.fill(Color(1, 1, 1))
	out.blit_rect(a, Rect2i(Vector2i.ZERO, a.get_size()), Vector2i.ZERO)
	out.blit_rect(b, Rect2i(Vector2i.ZERO, b.get_size()), Vector2i(a.get_width() + 16, 0))
	out.save_png(path)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	I = M._inv
	h.unhurt = true
	var L = M.loot
	L.taught = true
	L.ring_lit = true
	L.word_tried = true
	L.level = 30
	h.walked = 50.0
	L.derive()
	await _frames(10)
	if not M.is_home(M.place):
		await M.go_to("town", "up")
		var t0 := 0.0
		while M._going and t0 < 10.0:
			await _frames(3)
			t0 += 0.1
		await _frames(20)
	L.words = {"fire": 1, "lasting": 1}
	h.loadout.put(1, "front", "fire")
	h.loadout.put(1, "behind", "lasting")
	h.loadout.refresh()
	print("MOVEONLEARN a fresh %s in %s; %s" % [h.cls, M.place, _now()])
	I.open_on(0)
	await _frames(6)
	await _tab("talents")
	await _round(false)
	await _round(true)
	# --- the pictures, the switch on, by taps
	HeroS.MOVE_ON_LEARN = true
	_fresh()
	await _picture("beam", ["charged"], dir + "/learn_beam_on.png")
	I.open_on(0)
	await _frames(6)
	await _tab("talents")
	await _picture("ball", ["kindling"], dir + "/learn_ball_on.png")
	print("MOVEONLEARN DONE: %d, %d WRONG" % [n, wrong])
