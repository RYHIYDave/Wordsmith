## MOVE ON LEARN: THE PROOF AND THE PICTURES (hero.gd MOVE_ON_LEARN, move_learned, move_unlearned, learn_lines; inventory.gd
## _tal_press; talents_page.gd _lines).
## `--only=moveonlearn --cls=mage --shots=<dir> --phone=1266x585 --touch=1`. A fresh Mage in town, level 30, FLAME and LASTING set
## in her HOLD's place. Twice, the switch off and then on, from no talents: CHARGED and BEAM taken (the page's own TAKE), then
## KINDLING and BALL; then BALL and BEAM undone in town (the page's own UNDO, its gold given). Each step: TAP, HOLD, the words in
## the HOLD place, the page's note (none any more, either way), the card's own lines (hero.gd learn_lines). Wanted, off: TAP wave and
## HOLD orb throughout, no lines; on: BEAM taken makes HOLD the beam, BALL taken makes TAP the ball, each card with its two lines in
## cyan, the words where they were; each undone puts the old move back. Then, the switch on, by a finger's taps, the screen as it is:
## card_beam.png, card_ball.png, card_spear.png (the TALENTS page right after each is taken: its card, whole on the screen, with its
## lines); attacks_button.png (the ATTACKS page, HOLD's plate tapped); HOLD changed back to the Orb by its CHANGE; card_not_on.png
## (BEAM's card: "BEAM is not on an attack."). Lines MOVEONLEARN ...; the last MOVEONLEARN DONE: n, m WRONG.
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
	_ok(h.loadout.id(1) == ("beam" if on else "orb") and h.loadout.id(0) == "wave" and _words_ok() and said_beam == "" and _lines_are("beam", ["BEAM is on HOLD now.", "Change it on the ATTACKS page."] if on else []),
		"switch %s, BEAM taken: %s; the page's note '%s'; the card's lines %s" % [tag, _now(), said_beam, _card_lines("beam")])
	I._tal_press("tal_take", "kindling")
	I._note = ""
	I._tal_press("tal_take", "ball")
	var said_ball: String = I._note
	_ok(h.loadout.id(0) == ("ball" if on else "wave") and h.loadout.id(1) == ("beam" if on else "orb") and _words_ok() and said_ball == "" and _lines_are("ball", ["BALL is on TAP now.", "Change it on the ATTACKS page."] if on else []),
		"switch %s, BALL taken: %s; the page's note '%s'; the card's lines %s" % [tag, _now(), said_ball, _card_lines("ball")])
	M.loot.gold = 100000
	I._tal_press("tal_undo", "ball")
	_ok(not h.talents.has("ball") and h.loadout.id(0) == "wave" and h.loadout.id(1) == ("beam" if on else "orb") and _words_ok(),
		"switch %s, BALL undone: %s" % [tag, _now()])
	I._tal_press("tal_undo", "beam")
	_ok(not h.talents.has("beam") and h.loadout.id(0) == "wave" and h.loadout.id(1) == "orb" and _words_ok(),
		"switch %s, BEAM undone: %s" % [tag, _now()])


## The lines talent `id`'s card would draw (talents_page.gd _lines), those in the page's PICK colour only.
func _card_lines(id: String) -> Array:
	var tp = I._tal
	if not (tp.lay.get("at", {}) as Dictionary).has(id):
		return ["(the page not laid out)"]
	var out: Array = []
	for l in tp._lines(tp.lay["at"][id]["def"], tp.lay["tree"], h.cls):
		if l["color"] == I.PICK:
			out.append(l["text"])
	return out


func _lines_are(id: String, want: Array) -> bool:
	return " ".join(PackedStringArray(_card_lines(id))) == " ".join(PackedStringArray(want))


## Talent `id`'s stone tapped (its card opens).
func _open_card(id: String) -> bool:
	await _frames(2)
	var vr: Rect2 = I.get_rect()
	var y := 0.0
	while y < vr.size.y:
		var x := 0.0
		while x < vr.size.x:
			if I._tal.stone_at(Vector2(x, y) / I.K) == id:
				await _tap(Vector2(x, y) + Vector2(4, 4))
				await _frames(3)
				return I._tal.sel == id
			x += 4.0
		y += 4.0
	return false


## The card as drawn now: whole on the screen? [ok, what]
func _card_whole() -> Array:
	var c: Dictionary = I._tal.card
	if not c.has("r"):
		return [false, "no card drawn"]
	var r: Rect2 = c["r"]
	var sr := Rect2(r.position * I.K, r.size * I.K)
	var vh: float = I._vh()
	var ok := sr.position.y >= 0.0 and sr.end.y <= vh and sr.position.x >= 0.0
	return [ok, "card at y %.0f to %.0f of the screen's %.0f (panel pixels), x %.0f wide %.0f" % [sr.position.y, sr.end.y, vh, sr.position.x, sr.size.x]]


func _shot(id: String, path: String, want: Array) -> void:
	await _frames(4)
	await M._snap(path)
	var whole: Array = _card_whole()
	_ok(I._tal.sel == id and _lines_are(id, want) and I._note_t <= 0.0 and whole[0],
		"%s: the card open %s, its cyan lines %s; a note at the foot %s; %s; %s" % [path.get_file(), I._tal.sel == id, _card_lines(id), I._note_t > 0.0, whole[1], _now()])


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
	var Inv := preload("res://scripts/inventory.gd")
	var Bars := preload("res://scripts/bars_by_figure.gd")
	_ok(HeroS.MOVE_ON_LEARN and Inv.CHANGE_READS and Bars.GUARDIAN_TOP, "as the game starts: MOVE_ON_LEARN %s, CHANGE_READS %s, GUARDIAN_TOP %s" % [HeroS.MOVE_ON_LEARN, Inv.CHANGE_READS, Bars.GUARDIAN_TOP])
	I.open_on(0)
	await _frames(6)
	await _tab("talents")
	await _round(false)
	await _round(true)
	# --- the pictures, the switch on, by taps, the screen as it is
	HeroS.MOVE_ON_LEARN = true
	_fresh()
	await _frames(3)
	for pair in [["charged", "beam", "BEAM is on HOLD now."], ["kindling", "ball", "BALL is on TAP now."], ["bittercold", "spear", "SPEAR is on TAP now."]]:
		var r0: Array = await _take(pair[0])
		var r1: Array = await _take(pair[1])
		print("MOVEONLEARN %s taken %s, %s taken %s" % [pair[0], r0[0], pair[1], r1[0]])
		await _shot(pair[1], dir + "/card_%s.png" % pair[1], [pair[2], "Change it on the ATTACKS page."])
	# (the ATTACKS page: HOLD's plate tapped, its CHANGE button's words)
	await _tab("attacks")
	await _frames(3)
	if I._plates.size() > 1:
		await _tap((I._plates[1] as Rect2).get_center())
	await _frames(4)
	await M._snap(dir + "/attacks_button.png")
	var ch = _hit("change", 1)
	_ok(ch != null, "attacks_button.png: HOLD's CHANGE button %s; HOLD %s" % [ch[0] if ch != null else "none", h.loadout.id(1)])
	# (HOLD changed back to the Orb by its CHANGE)
	var k := 0
	while ch != null and h.loadout.id(1) != "orb" and k < 8:
		await _tap((ch[0] as Rect2).get_center())
		await _frames(3)
		ch = _hit("change", 1)
		k += 1
	_ok(h.loadout.id(1) == "orb", "HOLD changed back to the Orb by %d CHANGE taps: %s" % [k, _now()])
	await _tab("talents")
	var opened: bool = await _open_card("beam")
	print("MOVEONLEARN BEAM's card opened %s" % opened)
	await _shot("beam", dir + "/card_not_on.png", ["BEAM is not on an attack.", "Put it on at the ATTACKS page."])
	# (the switch off again: no lines on the card at all)
	HeroS.MOVE_ON_LEARN = false
	_ok(_card_lines("beam").is_empty() and _card_lines("spear").is_empty(), "switch off: BEAM's and SPEAR's cards have no such lines %s %s" % [_card_lines("beam"), _card_lines("spear")])
	HeroS.MOVE_ON_LEARN = true
	print("MOVEONLEARN DONE: %d, %d WRONG" % [n, wrong])
