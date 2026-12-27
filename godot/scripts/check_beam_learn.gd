## THE MAGE'S BEAM TALENT: WHAT THE GAME DOES (his report of 19 Dec 2026: “Allocating the talent to gain BEAM does change orb”).
## `--only=beamlearn --cls=mage --shots=<dir> --phone=1266x585 --touch=1`. A fresh Mage in town, the ring lit, level 30 (her points),
## two words set in her Orb (FLAME in front, LASTING behind). Every press a finger's tap pushed into the viewport (touch.gd passes it on
## as the phone does), on what the page itself drew there:
##   1. the TALENTS tab; the CHARGED stone, its TAKE; the BEAM stone, its TAKE: her TAP and HOLD after each, the Orb's words, what
##      the page says (its note). talent_taken.png.
##   2. the ATTACKS tab; HOLD's plate; its CHANGE button (its label and size); pressed: HOLD's move, its words; the move begun as HOLD
##      begins it (kit _use_skill 1, on floor 1): what is made; CHANGE pressed round again back to the Orb: its words.
##      attacks_before.png, attacks_after.png.
##   3. BALL taken the same way: TAP and HOLD after; the CHANGE on TAP.
## Lines BEAMLEARN ...; the last BEAMLEARN DONE.
extends RefCounted

const Talents := preload("res://scripts/talents.gd")

var M
var h
var I
var dir := ""


func _frames(n: int) -> void:
	for i in n:
		await M.get_tree().process_frame


## A finger's tap at `p`, the inventory panel's own pixels (its rects), pushed into the viewport.
func _tap(p: Vector2) -> void:
	# (the panel lies in one half of the screen, the game in the other: the panel's pixels to the screen's, as the page maps them
	# back: inventory.gd _to_screen, _to_panel)
	var at: Vector2 = I.get_global_transform_with_canvas() * I._to_screen(p)
	var e := InputEventScreenTouch.new()
	e.index = 0
	e.position = at
	e.pressed = true
	M.get_viewport().push_input(e, true)
	await _frames(3)
	var u := InputEventScreenTouch.new()
	u.index = 0
	u.position = at
	u.pressed = false
	M.get_viewport().push_input(u, true)
	await _frames(4)


func _tab(page: String) -> bool:
	for tb in I._tabs:
		if tb["page"] == page:
			await _tap((tb["r"] as Rect2).get_center())
			return I._page == page
	return false


## The talent `id`'s stone, found by the page's own reading of a point (talents_page.gd stone_at), then its TAKE: [taken, note].
func _take(id: String) -> Array:
	await _frames(2)
	var at := Vector2.INF
	var vr: Rect2 = I.get_rect()
	var y := 0.0
	while y < vr.size.y and at == Vector2.INF:
		var x := 0.0
		while x < vr.size.x:
			if I._tal.stone_at(Vector2(x, y) / I.K) == id:
				at = Vector2(x, y)
				break
			x += 4.0
		y += 4.0
	if at == Vector2.INF:
		return [false, "no stone for %s on the page" % id]
	# (a few pixels into the stone, not its edge)
	await _tap(at + Vector2(4, 4))
	await _frames(2)
	var btn = null
	for b in I._tal_buttons:
		if b[1] == "tal_take" and str(b[2]) == id:
			btn = b
	if btn == null:
		return [false, "its card has no TAKE (sel '%s', note '%s')" % [I._tal.sel, I._note]]
	I._note = ""
	await _tap((btn[0] as Rect2).get_center())
	await _frames(2)
	return [h.talents.has(id), I._note]


func _words(i: int) -> String:
	return "front %s behind %s" % [h.loadout.front[i], h.loadout.behind[i]]


func _state(tag: String) -> void:
	print("BEAMLEARN %s: TAP %s, HOLD %s; the Orb's place (HOLD) %s; TAP's %s; picks %s" % [tag, h.loadout.id(0), h.loadout.id(1), _words(1), _words(0), h.picks])


func _hit(action: String, arg) -> Variant:
	# (the move's card has its button on it: inventory_anew.gd attack_card)
	for x in I._hits + I._card_buttons.map(func(b): return [b[0], b[1], null]):
		if x[1] == action and (arg == null or x[2] == arg):
			return x
	return null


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
	# (in town: where a talent is also undone)
	if not M.is_home(M.place):
		await M.go_to("town", "up")
		var t0 := 0.0
		while M._going and t0 < 10.0:
			await _frames(3)
			t0 += 0.1
		await _frames(20)
	print("BEAMLEARN a fresh %s, level %d, in %s" % [h.cls, L.level, M.place])
	# (two words set in her Orb, as a player would have them by now, and none spare: the first word's lesson done)
	L.words = {"fire": 1, "lasting": 1}
	var p1: String = h.loadout.put(1, "front", "fire")
	var p2: String = h.loadout.put(1, "behind", "lasting")
	h.loadout.refresh()
	print("BEAMLEARN words set in the Orb: FLAME '%s', LASTING '%s' (a problem, if any)" % [p1, p2])
	print("BEAMLEARN spare words %d; the first word's lesson waits %s" % [L.spare(), L.first_word_waits()])
	_state("before")
	# --- 1. THE TALENTS page
	I.open_on(0)
	await _frames(6)
	var on_t: bool = await _tab("talents")
	print("BEAMLEARN the TALENTS tab pressed: on it %s" % on_t)
	for id in ["charged", "nova"]:
		var r: Array = await _take(id)
		print("BEAMLEARN %s TAKE pressed: taken %s; the page said '%s'" % [id.to_upper(), r[0], r[1]])
		_state("after %s" % id)
	await _frames(4)
	await M._snap(dir + "/talent_taken.png")
	print("BEAMLEARN on the screen the moment NOVA is taken: the page's note '%s'; the card's buttons %s" % [I._note, I._tal_buttons.map(func(b): return [b[1], b[2]])])
	# --- 2. THE ATTACKS page
	var on_a: bool = await _tab("attacks")
	await _frames(3)
	var plate = I._plates[1] if I._plates.size() > 1 else null
	print("BEAMLEARN the ATTACKS tab pressed: on it %s; HOLD's plate %s" % [on_a, plate])
	if plate != null:
		await _tap((plate as Rect2).get_center())
	await _frames(3)
	await M._snap(dir + "/attacks_before.png")
	var ch = _hit("change_on", null)
	if ch == null:
		print("BEAMLEARN no CHANGE button for HOLD on the ATTACKS page (its choices %s)" % [h.move_choices(1)])
	else:
		var r: Rect2 = ch[0]
		print("BEAMLEARN HOLD's CHANGE button: at %s, %.0f by %.0f panel pixels (%.0f by %.0f game pixels); its choices %s" % [r.position, r.size.x, r.size.y, r.size.x / I.K, r.size.y / I.K, h.move_choices(1)])
		await _tap(r.get_center())
		await _frames(3)
		_state("CHANGE pressed once")
		await M._snap(dir + "/attacks_after.png")
		var ch2 = _hit("change_on", null)
		while ch2 != null and h.loadout.id(1) != "orb":
			await _tap((ch2[0] as Rect2).get_center())
			await _frames(3)
			ch2 = _hit("change_on", null)
			if h.loadout.id(1) == "orb":
				break
		_state("CHANGE pressed round to the Orb again")
		# (and to the Beam again, to cast it)
		var ch3 = _hit("change_on", null)
		while ch3 != null and h.loadout.id(1) != "nova":
			await _tap((ch3[0] as Rect2).get_center())
			await _frames(3)
			ch3 = _hit("change_on", null)
	# --- 3. BALL
	var on_t2: bool = await _tab("talents")
	var rk: Array = await _take("kindling")
	print("BEAMLEARN KINDLING TAKE pressed: taken %s; the page said '%s'" % [rk[0], rk[1]])
	print("BEAMLEARN BALL: the game's own word on taking it now: '%s'" % Talents.take_problem(h.cls, L.talent_level(), h.talents, "ball"))
	var rb: Array = await _take("ball")
	print("BEAMLEARN BALL TAKE pressed (TALENTS tab %s): taken %s; the page said '%s'" % [on_t2, rb[0], rb[1]])
	_state("after ball")
	await _tab("attacks")
	await _frames(3)
	var plate0 = I._plates[0] if I._plates.size() > 0 else null
	if plate0 != null:
		await _tap((plate0 as Rect2).get_center())
		await _frames(3)
	var c0 = _hit("change_on", null)
	print("BEAMLEARN TAP's CHANGE button %s; its choices %s" % [("'%s'" % [c0[0]]) if c0 != null else "none", h.move_choices(0)])
	if c0 != null:
		await _tap((c0[0] as Rect2).get_center())
		await _frames(3)
		_state("TAP's CHANGE pressed once")
	I.visible = false
	await _frames(3)
	# --- the HOLD begun, in town (the trip down waits on a fade that does not end under this check)
	var hold_now: String = h.loadout.id(1)
	h.mana = h.max_mana
	var aim: Vector2 = h.world + Vector2(3, 0)
	h.kit._use_skill(1, aim)
	var began := false
	var kinds: Array = []
	for f in 40:
		await _frames(1)
		if not h.kit.channel.is_empty() or not h.kit.windup.is_empty():
			began = true
			kinds.append(str(h.kit.channel.get("kind", h.kit.windup.get("kind", ""))))
	print("BEAMLEARN HOLD begun in town (HOLD set to %s; its move's kind '%s'): begun %s; in town %s; open %s" % [hold_now, str(h.kit._def(1).get("kind", "")), began, h.in_town, h.move_open(1)])
	print("BEAMLEARN DONE")
