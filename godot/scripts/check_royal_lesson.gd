## THE FIRST ROYAL CARD CALLS ONE TO THE STRANGER (royal_lesson.gd): `--only=royallesson --royallesson=1 --portalrun=1 --touch=1 --phone=1278x589 --safe=89,0,89,32 --shots=<dir>
## --part=play3,play12,held,wait,screen`, by touches as a phone sends them.
##   play3, play12  level 3, level 12: a pack a royal touched killed in the middle of a fight, its card walked over: everything stands still, the large card, DONE, the line; home: the line and
##                  the mark; the stranger used: he offers to show a hand (check_hand_lesson.gd), NOT NOW, his cards; home again: nothing; another card: nothing; a second hero with a card: nothing
##   held           a player who holds cards already and never had this: the line and the mark at home, no large card there; the next card picked up: the large card, no line after it
##   wait           the wordsmith waiting too: his mark alone, then the stranger's; the potion's lesson in the same moment: that one first
##   screen         every royal's large card on this screen: all of it whole, nothing on another
##   (`wait` with `--potionlesson=1`)
## Last line: "ROYALLESSON DONE: N checks, WRONG: [...]".
extends RefCounted

const S := preload("res://scripts/slate.gd")
const PR := preload("res://scripts/portal_run.gd")
const Save := preload("res://scripts/save.gd")

var M
var L
var h
var R
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("ROYALLESSON %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _until(what: Callable, most := 240) -> bool:
	for i in most:
		if what.call():
			return true
		await _frames(1)
	return what.call()


func _tap(at: Vector2) -> void:
	for down in [true, false]:
		var e := InputEventScreenTouch.new()
		e.index = 0
		e.position = M.get_viewport().get_final_transform() * at
		e.pressed = down
		Input.parse_input_event(e)
		await _frames(3)


## (nothing is drawn but for the pictures; it needs --fixed-fps)
func _snap(name_: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	RenderingServer.render_loop_enabled = true
	R.still = true
	await _frames(4)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name_])
	R.still = false
	RenderingServer.render_loop_enabled = false


func run(main, hero, d: String) -> void:
	M = main
	L = M.loot
	R = M.royal_lesson
	dir = d
	RenderingServer.render_loop_enabled = false
	h = hero
	for part in M._arg("part").split(","):
		match part:
			"play3": await _play(3, "masque")
			"play12": await _play(12, "gallery")
			"held": await _held()
			"wait": await _wait_all()
			"screen": await _screen()
	print("ROYALLESSON DONE: %d checks, WRONG: %s" % [n, str(bad)])


## Hero `c`, on level `lv` of the portal run (its card `card`), every earlier talk had; `said` what the player has been told.
func _hero(c: String, lv: int, card: String, said := {}) -> void:
	M.set_class(c, true)
	Save.restore_run(M, {"cls": c, "level": 8, "way": 4, "cleared": lv - 1, "depth": lv, "oneLife": true, "ring": true, "asked": true})
	h = M.hero
	M.one_told = true
	M.portal = {"level": lv, "card": card, "deck": ["ward"], "last": "yard", "talk": {"met": true, "trip": true, "wheel": true, "big": lv, "life": true}}
	M.talk_said = said
	L.word_tried = true
	L.taught = true
	L.offer = ""
	L.points = 0
	L.cards = {}
	L.won_hand = []
	h.walked = 1000.0
	h.unhurt = true
	for k in ["met", "low", "quick", "slow", "evade", "flask"]:
		M.guide.set(k, true)
	for w in L.words.keys():
		L.words[w] = 0
	if h.loadout.fronts(0).is_empty():
		h.loadout.put(0, "front", L.first_word())
	L.derive()


func _go(place: String) -> void:
	M._build(place, "start")
	M._arrived()
	await _frames(40)
	M._hud.floor_card = {}
	await _frames(20)


## A pack a royal touched killed, one of it still at him, and its card walked over.
func _card_of_a_pack(want := "") -> String:
	var by := {}
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and int(m.pack_id) >= 0 and int(m.get("chained")) != 1 and not M._monsters.shut_in(m):
			by.get_or_add(int(m.pack_id), []).append(m)
	var pack: Array = []
	var had := false
	for k in by:
		if str(by[k][0].royal) != "" and (want == "" or str(by[k][0].royal) == want):
			pack = by[k]
			had = true
			break
	if pack.is_empty():
		pack = by.values()[0]
		for m in pack:
			m.royal = want if want != "" else "queen"
	var r: String = pack[0].royal
	h.world = M._free_near(pack[0].world + Vector2(1.5, 0.0))
	for m in pack:
		m.state = "chase"
	await _until(func(): return M._in_fight(), 90)
	print("  %s: %d of a pack touched by the %s%s, in a fight: %s" % [M.place, pack.size(), r, "" if had else " (none was touched here: touched for the check)", M._in_fight()])
	for m in pack:
		m.hurt(1e9)
	await _until(func(): return L._drops.any(func(d): return d["kind"] == "card"))
	# (somebody else at him as he picks it up)
	for k in by:
		if by[k] != pack:
			by[k][0].world = M._free_near(h.world + Vector2(2.5, 1.0))
			by[k][0].state = "chase"
			break
	for d in L._drops:
		if d["kind"] == "card":
			h.world = M._free_near(d["at"])
	await _until(func(): return int(L.cards.get(r, 0)) > 0, 120)
	return r


func _marks() -> Array:
	return M.quest610.givers()


func _banner() -> Dictionary:
	return M._hud.shown_banner


func _home() -> void:
	PR.of(M)["level"] = int(PR.of(M)["level"])
	await _go("town")
	await _until(func(): return M.town.way_out != null and M.town.way_out.may_tell() and M._speech.talk_line.is_empty(), 400)
	await _frames(6)


func _to_stranger() -> void:
	h.world = M._spot_near(M.town.stranger_at(), 1.3, h.world)
	h._place()
	await _until(func(): return str(M.town.prompt[1]) in ["royalcards", "stranger"], 60)


func _use() -> void:
	var at = M.town.stranger_at()
	await _tap(M._touch.to_view(at) * 2.0 - Vector2(0, 30))
	await _until(func(): return M._inv.visible or M.talk_up(), 40)
	if not M._inv.visible and not M.talk_up():
		print("  (the tap on him opened nothing: the button)")
		M.town._do(M.town.prompt[1])
		await _frames(5)


## The first hand offered to be shown: NOT NOW. Whether it was offered.
func _not_now() -> bool:
	await _until(func(): return M.talk_up(), 40)
	if not M.talk_up():
		return false
	var two: bool = M.talk.choices == ["SHOW ME", "NOT NOW"]
	await _frames(12)
	M.talk._choose("NOT NOW")
	await _until(func(): return M._inv.visible, 40)
	return two


func _play(lv: int, card: String) -> void:
	# (the other lessons had: a word or a rune found on the way would have the wordsmith or the armourer wait first: part "wait")
	await _hero("warrior", lv, card, {"burnLesson": [1], "wordLesson": [1], "meldLesson": [1]})
	await _go("floor%d" % int(PR.card(card)["floor"]))
	var r: String = await _card_of_a_pack("queen" if lv == 3 else "")
	await _until(func(): return R.up(), 60)
	_line(R.up() and M.get_tree().paused and R.royal == r, "level %d: the %s's card picked up in a fight: everything stands still, the large card (%s)" % [lv, r, R.state])
	await _until(func(): return R.state == "ask")
	var at: Vector2 = h.world
	var life: float = h.life
	await _frames(40)
	_line(R.up() and h.world == at and h.life == life, "nothing moves under it")
	await _snap("card_%d" % lv)
	await _tap(Vector2(30, 300))
	_line(R.state == "ask", "a touch beside: it stays")
	await _tap(R.done_r.get_center() + R.position)
	await _until(func(): return not R.up())
	await _frames(3)
	_line(not M.get_tree().paused and M.talk_said.has(R.CARD) and M._hud.modulate.a == 1.0, "DONE touched: the game goes on")
	var b := _banner()
	_line(b.get("text", "") == "ROYAL CARDS" and str(b.get("sub", "")) == "Bring the %s's card to the STRANGER in town." % R.name_of(M, r), "the line at the top: %s" % str(b))
	await _snap("line_%d" % lv)
	var t := 0.0
	while _banner().get("text", "") == "ROYAL CARDS" and t < 12.0:
		await _frames(1)
		# (while a word just found has its place the line is not there, and its time stands)
		if L.toast.is_empty() and M.slot_toast.is_empty() and M.move_toast.is_empty():
			t += 1.0 / 30.0
	_line(t > 5.0 and t < 7.0, "seen for %.1f s" % t)
	await _card_of_a_pack()
	await _frames(40)
	_line(not R.up(), "another card: no large card")
	# home
	await _home()
	b = _banner()
	_line(b.get("text", "") == "ROYAL CARDS" and str(b.get("sub", "")) == "Show your royal cards to the STRANGER." and _marks() == ["stranger"], "home: %s, the mark over %s" % [str(b), _marks()])
	await _snap("town_%d" % lv)
	await _to_stranger()
	await _snap("town_near_%d" % lv)
	_line(M.town.prompt[1] == "royalcards", "beside him: %s" % str(M.town.prompt))
	await _use()
	var offered: bool = await _not_now()
	_line(offered and M._inv.visible and M._inv.svc == "stranger" and M._inv.gm_cards and M.talk_said.has(R.CALL), "tapped: a hand offered to be shown; NOT NOW: his page, on the cards")
	await _snap("page_%d" % lv)
	M._inv.toggle()
	await _frames(5)
	_line(_marks().is_empty() and _banner().get("text", "") != "ROYAL CARDS", "closed: no mark, no line")
	await _home()
	await _to_stranger()
	_line(_marks().is_empty() and _banner().get("text", "") != "ROYAL CARDS" and M.town.prompt[1] == "stranger", "home again: nothing; he is used as ever")
	# (told by the save: the player's, so a second hero is not called)
	# (the first hand's lesson had, or he would wait for him too: check_hand_lesson.gd)
	M.talk_said["handLesson"] = [1]
	var meta: Dictionary = JSON.parse_string(JSON.stringify(Save.meta_of(M)))
	await _hero("mage", lv, card, meta["townTalk"])
	await _go("floor%d" % int(PR.card(card)["floor"]))
	await _card_of_a_pack()
	await _frames(40)
	var up: bool = R.up()
	await _home()
	_line(not up and not L.cards.is_empty() and _marks().is_empty() and _banner().get("text", "") != "ROYAL CARDS", "a second hero, his first card %s: no large card, no line, no mark" % str(L.cards))


func _held() -> void:
	# (the armourer's lesson had: till then his mark is the first of the two, `wait`)
	await _hero("warrior", 5, "masque", {"burnLesson": [1], "wordLesson": [1], "meldLesson": [1]})
	L.cards = {"king": 1, "queen": 2}
	await _home()
	_line(not R.up() and _banner().get("text", "") == "ROYAL CARDS" and _marks() == ["stranger"], "cards held from before: the line and the mark at home, no large card")
	await _home()
	_line(_banner().get("text", "") == "ROYAL CARDS" and _marks() == ["stranger"] and not M.guide.gesture.is_empty(), "not used: again at the next homecoming, the finger's ring on him")
	await _until(func(): return _banner().get("text", "") != "ROYAL CARDS", 400)
	await _frames(3)
	_line(_marks() == ["stranger"] and M.guide.gesture.is_empty(), "the line gone: the ring gone with it, the mark stays")
	await _to_stranger()
	await _use()
	var offered: bool = await _not_now()
	_line(offered and M._inv.gm_cards and M.talk_said.has(R.CALL), "a hand offered to be shown; NOT NOW: his cards")
	# a pair traded: the words of the page
	var key: String = M._inv.RoyalCards.key_of(L.hands()[0])
	for a in [["cd_hand", key], ["cd_in", null]]:
		await _frames(3)
		for q in M._inv._hits + M._inv._card_buttons.map(func(b): return [b[0], b[1], null]):
			if q[1] == a[0] and (a[1] == null or q[2] == a[1]):
				await _tap(M._inv._to_screen((q[0] as Rect2).get_center()) + M._inv.position)
				break
	await _frames(10)
	_line(not L.won_hand.is_empty() and int(L.cards.get("queen", 0)) == 0 and M.talk_said.has("handLesson"), "the pair of Queens traded: %s" % str(L.won_hand.map(func(i): return L.bag[int(i)]["name"])))
	await _snap("page_traded")
	M._inv.toggle()
	await _go("floor17")
	var r: String = await _card_of_a_pack()
	await _until(func(): return R.up(), 60)
	_line(R.up() and R.royal == r, "the next card picked up: the large card")
	await _until(func(): return R.state == "ask")
	await _tap(R.done_r.get_center() + R.position)
	await _until(func(): return not R.up())
	await _frames(5)
	_line(_banner().get("text", "") != "ROYAL CARDS", "and no line after it: he knows the stranger")


func _wait_all() -> void:
	await _hero("warrior", 5, "masque")
	L.cards = {"king": 1}
	M.portal["talk"]["trip"] = false
	M.portal["talk"]["back"] = true
	await _home()
	_line(_marks() == ["wordsmith"] and _banner().get("text", "") != "ROYAL CARDS", "the wordsmith waits too: the mark over %s alone, the line %s" % [_marks(), str(_banner().get("text", ""))])
	await _to_stranger()
	_line(M.town.prompt[1] == "stranger", "the stranger is used as ever meanwhile")
	M.portal["talk"]["trip"] = true
	await _frames(8)
	_line(_marks() == ["armourer"] and _banner().get("text", "") != "ROYAL CARDS", "he heard out, the armourer's lesson not had: the mark over %s alone, the line %s" % [_marks(), str(_banner().get("text", ""))])
	# NOT NOW, and he waits no more on this homecoming: the stranger's turn
	M.burn_lesson.later()
	await _frames(6)
	if M._inv.visible:
		M._inv.toggle()
	await _frames(12)
	_line(_marks() == ["stranger"] and _banner().get("text", "") == "ROYAL CARDS", "NOT NOW to the armourer: the mark over %s, the line %s" % [_marks(), str(_banner().get("text", ""))])
	M.talk_said["burnLesson"] = [1]
	await _frames(8)
	_line(_marks() == ["stranger"], "his lesson had: the mark over %s" % [_marks()])
	# the potion's lesson in the same moment
	await _hero("warrior", 5, "masque")
	M.potion_told = false
	await _go("floor17")
	h.unhurt = false
	L.potions = 3
	L._card_taken("king", h.world)
	h.life = h.max_life * 0.3
	await _until(func(): return M.potion_lesson.up() or R.up(), 60)
	var first: String = "potion" if M.potion_lesson.up() else ("card" if R.up() else "none")
	var both: bool = M.potion_lesson.up() and R.up()
	if M.potion_lesson.up():
		await _frames(30)
		both = both or R.up()
		M.potion_lesson.drink()
	await _until(func(): return R.up(), 120)
	_line(first == "potion" and not both and R.up() and not M.potion_lesson.up(), "hurt as he picks it up: the %s's lesson first, the card after it" % first)
	if R.up():
		await _until(func(): return R.state == "ask")
		await _tap(R.done_r.get_center() + R.position)
		await _until(func(): return not R.up())


func _screen() -> void:
	await _hero("warrior", 5, "masque")
	await _go("floor17")
	var view: Rect2 = Rect2(Vector2.ZERO, M.get_viewport().get_visible_rect().size)
	for r in ["princess", "prince", "queen", "king"]:
		M.talk_said = {}
		R.begin(r)
		await _until(func(): return R.state == "ask")
		await _snap("screen_%s" % r)
		var rs: Array = R.texts.map(func(q): return q[1]) + [R.card_r, R.done_r]
		var ok: bool = rs.all(func(q): return view.grow(-6.0).encloses(Rect2(q.position + R.position, q.size)))
		for i in rs.size():
			for j in range(i + 1, rs.size()):
				ok = ok and not (rs[i] as Rect2).intersects(rs[j])
		_line(ok and R.texts.size() >= 2, "%s: on %s the card %s, %d lines, DONE %s" % [r, view.size, R.card_r, R.texts.size(), R.done_r])
		await _tap(R.done_r.get_center() + R.position)
		await _until(func(): return not R.up())
		_line(not R.up(), "%s: DONE" % r)
