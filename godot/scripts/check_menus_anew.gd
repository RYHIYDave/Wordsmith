## THE MENUS PAINTED ANEW, USED BY TOUCH (slate.gd; `--only=menusanew --menusanew=1 --shots=<dir> --phone=1266x585 --touch=1`, `--cls=`,
## `--part=play|gear|attacks|card|stats|talents|all`, `dump`: every tree's points where they lie, for tools/menus_anew/trees.ts; `--film=1`: the same, slowly, a ring where the finger is, for a film): the finger goes to each
## button where it stands on the screen and nothing is called behind its back; a line a step, OK or WRONG.
extends RefCounted

const BAG := ["greatsword:0", "greatsword:1", "greatsword:2", "u:windcutter", "battleaxe:0", "warhammer:1", "helm:2", "hood:0", "armor:0", "gloves:2", "boots:0", "belt:2", "ring:1", "amulet:2",
	"bow:1", "staff:2", "wrench:0", "wraps:1", "u:deathknell", "u:rimecrown", "u:vaultdoor", "u:wardenskeys", "u:drownedarm", "u:thickskull"]
const WORN := {"mainhand": "greatsword:1", "helm": "helm:1", "chest": "armor:1", "gloves": "gloves:1", "boots": "boots:1", "belt": "belt:0", "ring1": "ring:2", "ring2": "ring:0", "amulet": "amulet:1"}
const T := preload("res://scripts/talents.gd")
const Slate := preload("res://scripts/slate.gd")

var M
var h
var L
var inv
var dir := ""
var n := 0
var bad: Array = []
var film := false
var _finger: Control = null
var _at := Vector2(-100, -100)
var _down := false


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("MENUSANEW %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _find(d, icon: String):
	if d is Dictionary:
		if str(d.get("icon", "")) == icon and d.has("name") and d.has("slot"):
			return d
		for k in d:
			var r = _find(d[k], icon)
			if r != null:
				return r
	elif d is Array:
		for x in d:
			var r = _find(x, icon)
			if r != null:
				return r
	return null


func _shot(name: String) -> void:
	if film:
		return
	await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _wait(s: float) -> void:
	await M.get_tree().create_timer(s if film else minf(s, 0.35), true).timeout


func _touch(at: Vector2, down: bool, drag := false) -> void:
	var win: Transform2D = M.get_viewport().get_final_transform()
	var p: Vector2 = win * at
	var e: InputEvent
	if drag:
		e = InputEventScreenDrag.new()
		e.position = p
		e.relative = p - win * _at
	else:
		e = InputEventScreenTouch.new()
		e.position = p
		e.pressed = down
	_at = at
	_down = down
	Input.parse_input_event(e)


## A tap at `at`, a place on the screen (the view's dots).
func tap(at: Vector2, hold := 0.08) -> void:
	if film:
		var from := _at if _at.x >= 0.0 else at + Vector2(120, 80)
		for i in 9:
			_at = from.lerp(at, smoothstep(0.0, 1.0, (i + 1) / 9.0))
			await M.get_tree().process_frame
	_touch(at, true)
	await M.get_tree().create_timer(hold, true).timeout
	_touch(at, false)
	await _wait(0.75)


func drag(a: Vector2, b: Vector2) -> void:
	_touch(a, true)
	await M.get_tree().create_timer(0.1, true).timeout
	for i in 14:
		_touch(a.lerp(b, (i + 1) / 14.0), true, true)
		await M.get_tree().process_frame
	await M.get_tree().create_timer(0.1, true).timeout
	_touch(b, false)
	await _wait(0.8)


## (a place of the gear screen's own lay, on the view)
func on(r: Rect2) -> Vector2:
	return inv._to_screen(r.get_center()) + inv.position


## (a place of the HUD's, in its game pixels, on the view)
func hud(r: Rect2) -> Vector2:
	return r.get_center() * 2.0 + M._hud.position


func tab(pg: String) -> void:
	for t in inv._tabs:
		if t["page"] == pg:
			await tap(on(t["r"]))
			return


func dress() -> void:
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items.json"))
	L.bag.clear()
	for k in (BAG.slice(0, 5) + BAG.slice(6, 12) + BAG.slice(18, 24) if film else BAG.slice(0, 23)):
		var it = _find(data["uniques"]["pieces"], k) if k.begins_with("u:") else _find(data, k)
		if it == null and (k.begins_with("battleaxe") or k.begins_with("warhammer")):
			it = (_find(data, "greatsword:" + k.get_slice(":", 1)) as Dictionary).duplicate(true)
			it["icon"] = k
			it["kind"] = "Battle Axe" if k.begins_with("b") else "Warhammer"
		if it != null:
			L.bag.append((it as Dictionary).duplicate(true))
	for s in WORN:
		var it = _find(data, WORN[s])
		if L.gear.has(s) and it != null:
			L.gear[s] = (it as Dictionary).duplicate(true)
	h.unhurt = true
	h.walked = 9999.0
	L.word_tried = true
	L.taught = true
	L.level = 20
	L.gold = 1240
	L.ring_lit = true
	L.derive()
	h.life = h.max_life
	for w in ["power", "fire", "frost", "eruption", "lightning", "poison", "swift", "heavy"]:
		L.words[w] = 3
	M._w_put(h, 0, "front", [])
	h.loadout.put(0, "front", "frost")
	h.loadout.put(0, "behind", "fire")
	h.loadout.put(1, "front", "power")
	for k in ["met", "low", "quick", "slow", "evade", "flask"]:
		M.guide.set(k, true)
	if h.cls == "warrior":
		h.talents = ["greatsword", "sweepingcut", "drilledleap", "giantslayer", "footwork"]
		h.talents_changed()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	L = M.loot
	inv = M._inv
	dir = d
	film = M._arg("film") == "1"
	var part: String = M._arg("part") if M._arg("part") != "" else "all"
	var layer := CanvasLayer.new()
	layer.layer = 200
	M.add_child(layer)
	_finger = Control.new()
	_finger.process_mode = Node.PROCESS_MODE_ALWAYS
	_finger.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_finger.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.add_child(_finger)
	if film:
		_finger.draw.connect(func():
			if _at.x >= 0.0:
				_finger.draw_circle(_at, 17.0 if _down else 24.0, Color(1, 1, 1, 0.5 if _down else 0.22))
				_finger.draw_arc(_at, 24.0, 0.0, TAU, 32, Color(0, 0, 0, 0.5), 3.0))
		M.get_tree().process_frame.connect(func(): _finger.queue_redraw())
	dress()
	await M.get_tree().create_timer(5.0 if part != "gearonly" else 0.5).timeout
	print("SCREEN ", M.get_viewport().get_visible_rect().size, " hud ", M._hud.position, M._hud.size, " inv ", inv.position, inv.size)
	if part == "dump":
		_dump()
		return
	if part in ["play", "playgear", "all"]:
		await _play()
	if part in ["gear", "playgear", "all"]:
		await _gear()
	if part in ["attacks", "all"]:
		await _attacks()
	if part in ["card", "all"]:
		await _rune_card()
	if part in ["talents", "all"]:
		await _talents()
	if part in ["stats", "all"]:
		await _stats()
	if part in ["panels", "all"]:
		await _panels()
	if part in ["title", "all"]:
		await _title()
	if part in ["heroes", "all"]:
		await _heroes()
	print("MENUSANEW: %d checks, WRONG: %s" % [n, str(bad)])


func _clear_of_edges(rs: Array, name: String) -> void:
	var view: Rect2 = M.get_viewport().get_visible_rect()
	var small: Array = []
	var out: Array = []
	for q in rs:
		var r: Rect2 = q[1]
		if minf(r.size.x, r.size.y) < 65.5:
			small.append("%s %.0fx%.0f" % [q[0], r.size.x, r.size.y])
		if r.position.x < 39.0 or r.end.x > view.size.x - 39.0 or r.position.y < 0.0 or r.end.y > view.size.y:
			out.append("%s %s" % [q[0], r])
	_line(out.is_empty(), "%s: everything one presses within the safe edges %s" % [name, str(out)])
	print("  under a thumb's 66 dots: ", small)


func _play() -> void:
	var kind: String = M._arg("kind") if M._arg("kind") != "" else "skeleton"
	var m = M._nearest_kind(h.world, kind, 90.0)
	if m != null:
		h.world = M._free_near(m.world - Vector2(1, 1).normalized() * 5.0)
	await M.get_tree().create_timer(0.4).timeout
	await _shot("play")
	var H = M._hud
	var rs: Array = [["flask", H._flask], ["pack", H._inv_button], ["lunge", H._lunge]]
	for i in H._plates.size():
		rs.append(["attack%d" % i, H._plates[i]])
	rs = rs.map(func(q): return [q[0], Rect2(q[1].position * 2.0 + H.position, q[1].size * 2.0)])
	var W := floorf(M._mini.size.x / 2.0)
	for q in [["map", M._mini._map_r(W)], ["pause", M._mini._pause_r(W)]]:
		rs.append([q[0], Rect2(q[1].position * 2.0 + M._mini.position, q[1].size * 2.0)])
	_clear_of_edges(rs, "in play")
	if film:
		# (a few blows struck by his own thumb, then the menus)
		for i in 5:
			await tap(Vector2(820, 330) + Vector2(20 * (i % 2), -14 * i), 0.06)
		await _wait(0.5)
	# the pause button, and out again
	if not film:
		await tap(hud(M._mini._pause_r(W)))
		_line(M._mini.open == "pause", "the pause button tapped: the pause panel")
		await _shot("pause")
		M._mini.show_panel("")
		await _wait(0.3)
	var p0: int = L.potions
	h.life = h.max_life * 0.4
	await tap(hud(H._flask))
	_line(L.potions == p0 - 1, "the flask tapped: drunk (%d, %d left)" % [p0, L.potions])
	await _shot("play_drunk")


func _gear() -> void:
	if not inv.visible:
		await tap(hud(M._hud._inv_button))
	_line(inv.visible and inv._page == "gear", "the pack tapped: the gear screen, on GEAR")
	if not inv.visible:
		inv.toggle()
		await _wait(0.4)
	await _wait(0.8)
	await _shot("gear")
	var rs: Array = [["DONE", inv._done], ["RUNES", inv._lex_r]]
	for t in inv._tabs:
		rs.append([t["page"], t["r"]])
	for c in inv._cells:
		rs.append(["cell " + str(c["where"]), c["r"]])
	_clear_of_edges(rs.map(func(q): return [q[0], Rect2(inv._to_screen(q[1].position) + inv.position, q[1].size)]), "gear")
	# a sword of the bag: its card, side by side with his own, put on
	var cell := {}
	for c in inv._cells:
		if not c["worn"] and c["item"] != null and str(c["item"]["icon"]) == "greatsword:2":
			cell = c
	await tap(on(cell["r"]))
	_line(not inv._picked.is_empty() and inv._picked["item"] == cell["item"], "a sword of the bag tapped: its card")
	await _wait(0.6)
	await _shot("gear_card")
	await _press_card("gb_compare")
	_line(inv._gb_view == "compare", "COMPARE: his own beside it")
	await _wait(0.9)
	await _shot("gear_compare")
	var was = L.gear["mainhand"]
	await _press_card("pick_do")
	_line(L.gear["mainhand"] != was and str(L.gear["mainhand"]["icon"]) == "greatsword:2", "EQUIP: on him")
	await _wait(0.5)
	# the runes over the game's half, and away
	await tap(on(inv._lex_r))
	_line(inv._lex and inv._rb_on == "game", "RUNES: all his words over the game's half")
	await _wait(0.8)
	await _shot("gear_runes")
	await tap(on(inv._lex_r))
	_line(not inv._lex, "RUNES again: away")
	# a unique's long card
	for c in inv._cells:
		if not c["worn"] and c["item"] != null and str(c["item"]["icon"]) == "u:vaultdoor":
			await tap(on(c["r"]))
	await _shot("gear_unique")
	await tap(inv._to_screen(Vector2(inv._hw() - 4.0, inv._strip_y - 2.0)) + inv.position)
	# a word in hand
	if not inv._pouch.is_empty():
		await tap(on(inv._pouch[0]["r"]))
		_line(inv._word != "", "a word tapped: in hand, its card (%s)" % inv._word)
		await _shot("gear_word")
		await tap(on(inv._pouch[0]["r"]))
	if film and M._arg("part") == "playgear":
		await tap(on(inv._done))
		await _wait(1.0)
	if not film:
		L.points = 2
		await _wait(0.3)
		await _shot("gear_levelup")
		var hit := Rect2()
		for q in inv._hits:
			if q[1] == "attr" and q[2] == "str":
				hit = q[0]
		await tap(on(hit))
		_line(L.points == 1, "+5 STRENGTH tapped: placed")
		await _shot("gear_levelup_after")
		L.points = 0
		inv._lv_tick = {}


func _press_card(id: String) -> void:
	for b in inv._card_buttons:
		if b[1] == id:
			await tap(inv._to_screen(b[0].get_center()) + inv.position)
			return
	print("  no button ", id)


func _attacks() -> void:
	if not inv.visible:
		inv.toggle()
		await _wait(0.3)
	await tab("attacks")
	_line(inv._page == "attacks", "ATTACKS tapped")
	await _wait(0.6)
	await _shot("attacks")
	for i in [1, 2, 0]:
		if inv._plates[i] != null:
			await tap(on(inv._plates[i]))
			_line(inv._focus == i, "move %d tapped: read out" % (i + 1))
			await _shot("attacks_move%d" % (i + 1))
	# a word dragged into the second place in front of his tap
	var to := {}
	for c in inv._slots:
		if c["i"] == 0 and c["side"] == "front" and c["word"] == null:
			to = c
	var from := Rect2()
	for c in inv._pouch:
		if c["w"] == "swift":
			from = c["r"]
	if not to.is_empty() and from.has_area():
		await drag(on(from), on(to["r"]))
		_line(h.loadout.front[0].has("swift"), "SWIFT dragged onto the tap: %s" % str(h.loadout.front[0]))
		await _shot("attacks_set")
		await _wait(1.0)
	for c in inv._slots:
		if c["i"] == 0 and c["word"] == "frost":
			await tap(on(c["r"]))
			await _shot("attacks_look")
			break


func _stats() -> void:
	if not inv.visible:
		inv.toggle()
		await _wait(0.3)
	await tab("stats")
	_line(inv._page == "stats", "STATS tapped")
	await _wait(0.8)
	await _shot("stats")
	await tap(on(inv._done))
	_line(not inv.visible, "DONE: back in the game")


## A rune held in the bag: its card, its three texts, and closed.
func _rune_card() -> void:
	if not inv.visible:
		inv.toggle()
		await _wait(0.3)
	await tab("attacks")
	if not inv._lex:
		await tap(on(inv._lex_r))
	await _wait(0.5)
	for q in inv._rb.hits:
		if q[1] == "tile" and str(q[2]) == "frost":
			await tap(on(q[0]), 0.7)
			break
	_line(inv._rb.card == "frost", "FROST held: its card")
	await _shot("card_front")
	for k in ["behind", "monster"]:
		for q in inv._rb.hits:
			if q[1] == "side" and str(q[2]) == k:
				await tap(on(q[0]))
				break
		_line(inv._rb.nu.side == k, "%s tapped: what it does there" % k.to_upper())
		await _shot("card_" + k)
	if not film:
		inv._rb.open_card("eruption")
		await _wait(0.3)
		await _shot("card_meld")
	for q in inv._rb.hits:
		if q[1] == "card_away" and (q[0] as Rect2).size.y < 120.0:
			await tap(on(q[0]))
			break
	_line(inv._rb.card == "", "CLOSE: back in the bag")
	await tap(on(inv._lex_r))


func _talents() -> void:
	L.level = 25
	if not inv.visible:
		inv.toggle()
		await _wait(0.3)
	await tab("talents")
	_line(inv._page == "talents", "TALENTS tapped")
	await _wait(0.6)
	await _shot("talents")
	var lay: Dictionary = inv._tal.lay
	var small := 999.0
	for q in lay["nodes"]:
		small = minf(small, minf(q["r"].size.x, q["r"].size.y) * 2.0)
	print("  the least place a talent has for a finger: ", small)
	var pick := {}
	for q in lay["nodes"]:
		if T.take_problem(h.cls, L.talent_level(), h.talents, q["def"]["id"]) == "" and not T.is_weapon(h.cls, q["def"]["id"]):
			pick = q
	if pick.is_empty():
		return
	await tap(on(Rect2(pick["r"].position * 2.0, pick["r"].size * 2.0)))
	_line(inv._tal.sel == pick["def"]["id"], "a talent tapped: its card (%s)" % pick["def"]["name"])
	await _wait(0.8)
	await _shot("talents_card")
	for b in inv._tal_buttons:
		if b[1] == "tal_take":
			await tap(on(b[0]))
			break
	_line(h.talents.has(pick["def"]["id"]), "TAKE: his")
	await _wait(0.6)
	await _shot("talents_taken")
	inv._tal.sel = ""


## Where every talent of every tree lies on its picture: <shots>/trees.json.
func _dump() -> void:
	var A = load("res://scripts/talents_anew.gd")
	var out := {}
	for c in ["warrior", "ranger", "mage", "demon", "tinkerer", "brawler", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger", "warlock"]:
		var t: Dictionary = T.tree(c)
		var at: Dictionary = A.places(c, t)
		var ns := []
		for q in t["talents"]:
			ns.append({"id": q["id"], "name": q["name"], "path": q["path"], "big": q["big"], "from": q["from"], "p": [at[q["id"]].x, at[q["id"]].y], "text": q["text"]})
		out[c] = {"shape": t["shape"], "paths": t["paths"], "nodes": ns}
	var f := FileAccess.open(dir + "/trees.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(out))
	f.close()


## CHOOSE YOUR HERO: every tile tapped, its hero in the light; with a shop, saves and one life, and without them.
func _heroes() -> void:
	for way in (["plain", "shop"] if M._arg("way") == "" else [M._arg("way")]):
		if way == "shop":
			M.shop.on = true
			M.shop.owned = {"warlock": 1, "gladiator": 1}
		var ts = M.title_up(M.place)
		await _wait(0.4)
		ts.open_cards()
		var cc = ts.cards
		cc.no_mode = true
		cc.one_life = true
		cc.saves = {"warrior": "level 7, dungeon 3", "mage": "level 12, dungeon 5"} if way == "shop" else {}
		# (what is picked is only written down here: the game goes on as it is)
		for sg in [cc.picked, cc.carried]:
			for q in sg.get_connections():
				sg.disconnect(q["callable"])
		var got: Array = []
		cc.picked.connect(func(c, _m): got.append(c))
		cc.carried.connect(func(c): got.append("on:" + c))
		await _wait(0.6)
		await _shot("heroes_" + way)
		var wrong: Array = []
		for i in cc.K["order"].size():
			await tap(cc._layout()["cards"][i].get_center() * 2.0)
			if cc.chosen != cc.K["order"][i]:
				wrong.append(cc.K["order"][i])
			if cc.chosen in ["demon", "cleric", "warrior", "tinkerer"]:
				await _shot("hero_%s_%s" % [way, cc.chosen])
		_line(wrong.is_empty() and cc.K["order"].size() >= 12, "%s: each of the %d heroes tapped is the one chosen %s" % [way, cc.K["order"].size(), str(wrong)])
		var Ly: Dictionary = cc._layout()
		_clear_of_edges(["back", "confirm", "over"].filter(func(k): return Ly.has(k)).map(func(k): return [k, Rect2(Ly[k].position * 2.0, Ly[k].size * 2.0)]), "heroes, " + way)
		await tap(Ly["cards"][0].get_center() * 2.0)
		await tap(Ly["confirm"].get_center() * 2.0)
		await M.get_tree().create_timer(3.0, true).timeout
		_line(got == (["warrior"] if way == "plain" else ["on:warrior"]), "%s: the Warrior chosen and CONFIRM (or CONTINUE) tapped: %s" % [way, str(got)])
		M._title_down()
		M.get_tree().paused = false
		await _wait(0.2)


## The panels of the pause button and of the fall, by touch. (With --onelife=1 --ad=fake --shop=fake the fall asks as ONE LIFE does.)
func _panels() -> void:
	var m = M._mini
	var btn := func(id: String) -> Vector2:
		for q in m._hits:
			if q[1] == id:
				return (q[0] as Rect2).get_center() * 2.0 + m.position
		return Vector2(-1, -1)
	await tap(hud(m._pause_r(floorf(m.size.x / 2.0))))
	_line(m.open == "pause", "the pause button tapped: the pause panel")
	await _shot("p_pause")
	_clear_of_edges(m._hits.map(func(q): return [q[1], Rect2(q[0].position * 2.0 + m.position, q[0].size * 2.0)]), "the pause panel")
	var was: String = M._touch.label()
	await tap(btn.call("aim"))
	_line(M._touch.label() != was, "the attacks' switch tapped: %s, then %s" % [was, M._touch.label()])
	await tap(btn.call("aim"))
	await tap(btn.call("sound"))
	_line(m.audio, "AUDIO tapped: the sliders")
	var AO = preload("res://scripts/audio_opts.gd")
	var before: int = AO.level["Music"]
	var LL: Dictionary = m._audio_layout(m.size.x / 2.0, m.size.y / 2.0)
	var pp: Dictionary = AO.parts(LL["rows"][1], LL["lw"])
	var tr: Rect2 = pp["track"]
	await drag(tr.end * 2.0 + m.position - Vector2(20, 6), tr.position * 2.0 + m.position + Vector2(tr.size.x * 0.8, 6))
	_line(absi(int(AO.level["Music"]) - 40) <= 3, "MUSIC drawn to two fifths: %d, then %d" % [before, AO.level["Music"]])
	await _shot("p_audio")
	AO.set_level("Music", before)
	AO.save()
	await tap(btn.call("audio_back"))
	_line(not m.audio and m.open == "pause", "BACK tapped: the pause panel again")
	if btn.call("quit").x > 0.0:
		await tap(btn.call("quit"))
		_line(m.end_armed == m._end_asks(), "END RUN or GIVE UP tapped once: only asked")
		await _shot("p_end")
	await tap(btn.call("resume"))
	_line(m.open == "", "RESUME tapped: the game goes on")
	if not M.is_home(M.place):
		await tap(hud(m._map_r(floorf(m.size.x / 2.0))))
		_line(m.open == "map", "the small map tapped: the large one")
		await _shot("p_map")
		await tap(M.get_viewport().get_visible_rect().size / 2.0)
		_line(m.open == "", "tapped again: gone")
	M.fall_lost = {}
	for what in ["death", "onelife"]:
		m.show_panel(what)
		await _wait(0.3)
		await _shot("p_%s_wait" % what)
		await M.get_tree().create_timer(1.3, true).timeout
		await _shot("p_" + what)
		_line(m._hits.size() == 1, "%s: one button" % what)
		m.show_panel("")
		await _wait(0.2)
	var a = M._revive
	if a != null:
		h.struck_by = "Skeleton"
		h.life = 0.0
		h._fall("skeleton")
		await M.get_tree().create_timer(2.0, true).timeout
		if a.state != "asking":
			a._ask()
		await M.get_tree().create_timer(1.5, true).timeout
		await _shot("p_revive")
		_clear_of_edges(a._hits.map(func(q): return [q[1], Rect2(q[0].position * 2.0 + a.position, q[0].size * 2.0)]), "the fall's question")
		for q in a._hits:
			if q[1] == "yes":
				await tap((q[0] as Rect2).get_center() * 2.0 + a.position)
				break
		_line(a.state in ["watching", ""], "WATCH tapped: %s" % a.state)
		await _shot("p_revive_watch")
		await M.get_tree().create_timer(4.0, true).timeout
		_line(h.alive, "the ad watched: he stands again")


## The start screen and its pages, by touch.
func _title() -> void:
	var ts = M.title_up(M.place)
	ts.resume = "Warrior, level 7, dungeon 3"
	await _wait(0.6)
	var item := func(id: String) -> Vector2:
		var it: Array = ts._items()
		for i in it.size():
			if it[i][0] == id:
				return (ts.layout()["rects"][i] as Rect2).get_center() * 2.0
		return Vector2(-1, -1)
	var all := func(name: String) -> void:
		var it: Array = ts._items()
		_clear_of_edges(range(it.size()).map(func(i): return [it[i][0], Rect2(ts.layout()["rects"][i].position * 2.0, ts.layout()["rects"][i].size * 2.0)]), name)
	await _shot("t_menu")
	all.call("the start screen")
	await tap(item.call("options"))
	_line(ts.page == "options", "OPTIONS tapped")
	await _shot("t_options")
	all.call("the options")
	await tap(item.call("audio"))
	_line(ts.page == "audio", "AUDIO tapped")
	await _shot("t_audio")
	await tap(ts._audio_layout()["back"].get_center() * 2.0)
	_line(ts.page == "options", "BACK tapped: the options")
	await tap(item.call("about"))
	_line(ts.page == "about", "ABOUT tapped")
	await _shot("t_about")
	var s0: float = ts.ab_scroll
	await drag(M.get_viewport().get_visible_rect().size * Vector2(0.5, 0.7), M.get_viewport().get_visible_rect().size * Vector2(0.5, 0.3))
	_line(ts.ab_scroll > s0 + 20.0, "the text drawn up by a finger: %d" % ts.ab_scroll)
	await tap(ts._about_layout()["back"].get_center() * 2.0)
	ts.page = "floors"
	await _wait(0.3)
	await _shot("t_floors")
	await tap(ts._floors_layout()["back"].get_center() * 2.0)
	await tap(item.call("back"))
	_line(ts.page == "menu", "BACK tapped: the start screen")
	for w in ["power", "fire", "frost", "lightning", "poison", "swift", "heavy", "eruption"]:
		var k: Dictionary = L._know(w)
		for q in ["found", "front", "behind", "gear", "dungeon"]:
			k[q] = true
	L.lexicon["frost"] = 2
	await tap(item.call("lexicon"))
	_line(ts.lex_open, "LEXICON tapped")
	var LL: Dictionary = ts._lex_layout()
	for c in LL["cells"]:
		if c[1] == "frost":
			await tap(c[0].get_center() * 2.0)
	_line(ts._lex_layout()["open"] == "frost", "FROST tapped: its page")
	await _shot("t_lexicon")
	for i in [1, 2, 3]:
		await tap(ts._lex_layout()["sides"][i][0].get_center() * 2.0)
		await _shot("t_lexicon_%d" % i)
	_line(ts.Pages.lex_side == "dungeon", "its four texts tapped one after the other")
	await tap(ts._lex_layout()["tabs"][1].get_center() * 2.0)
	await _shot("t_lexicon_tab")
	_line(ts.lx_tab == 1, "the second page tapped")
	await tap(ts._lex_layout()["close"].get_center() * 2.0)
	_line(not ts.lex_open, "CLOSE tapped")
	M._title_down()
	M.get_tree().paused = false
	await _wait(0.2)
