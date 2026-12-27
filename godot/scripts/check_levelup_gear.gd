## LEVEL UP ON THE GEAR PAGE, ITS CHECKS AND PICTURES (`--only=levelupgear --touch=1 --cls=mage`; inventory.gd LEVELUP_GEAR, a look
## behind its switch that is off). His words, of the GEAR page at level 2: “The level up buttons are too hidden and not intuitive upon
## level up.  They also don't convey what anyone is getting leveling up one vs another”. A hero of the class asked for (the Mage as
## his, in cloth with barrier; the Ranger in leather with dodge), at level 2 with a point to place, the gear screen open on GEAR:
##   the page as it is (switch OFF) and as it would be (ON); the band only while a point waits; each button's numbers after, the very
##   numbers choose_attr then makes; a press places the point and his numbers count up; the HUD's INVENTORY button glowing with its
##   badge while a point waits, none once it is placed, and a press on it opening on GEAR.
## `--film=<dir>`: the frames of the film (the HUD, the screen opened, the choice read, a press, the numbers counting up).
extends RefCounted

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("LEVELUPGEAR %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## A plain piece of the game's own (assets/loot: the pools of the first floors), by its base's name.
func _base(L, name: String):
	for p in [1, 2, 3]:
		for lst in L._lists_at(p):
			for it in lst:
				if str(it.get("base", "")) == name and int(it["rarity"]) == 0:
					return it.duplicate(true)
	return null


func _dress(L, worn: Dictionary, bag: Array) -> void:
	for s in worn:
		L.gear[s] = worn[s]
	L.bag.clear()
	for it in bag:
		if it != null:
			L.bag.append(it)
	L.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier


func _tap(inv, p: Vector2) -> void:
	for down in [true, false]:
		var ev := InputEventMouseButton.new()
		ev.button_index = MOUSE_BUTTON_LEFT
		ev.pressed = down
		ev.position = inv._to_screen(p)
		inv._gui_input(ev)
		await M.get_tree().process_frame


func _attr_hits(inv) -> Array:
	return inv._hits.filter(func(x): return x[1] == "attr")


## A frame of the film, at the screen's own size.
var _film := ""
var _frame := 0
func _shoot() -> void:
	if _film == "":
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/f%04d.png" % [_film, _frame])
	_frame += 1


func _roll(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		await _shoot()


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	_film = M._arg("film")
	await _wait(1.4)
	h.unhurt = true
	h.walked = 1000.0
	# (the floor's name across the screen gone, so that the HUD is seen)
	M._hud.floor_card = {}
	var L = M.loot
	L.taught = true
	M._touch.on = true
	var inv = M._inv
	var Inv = inv.get_script()
	var cls: String = h.cls
	# (his gear as the class's own: the Mage's staff and cloth (barrier), the Ranger's bow and leather (dodge))
	if cls == "mage":
		_dress(L, {"chest": _base(L, "Linen Robe"), "gloves": _base(L, "Linen Gloves"), "amulet": _base(L, "Quartz Amulet")},
			[_base(L, "Iron Buckler"), _base(L, "Twig Wand"), _base(L, "Iron Cap")])
	elif cls == "ranger":
		_dress(L, {"chest": _base(L, "Hide Jerkin"), "boots": _base(L, "Hide Boots"), "offhand": _base(L, "Hide Quiver")},
			[_base(L, "Hide Gloves"), _base(L, "Jade Amulet")])
	L.level = 2
	L.points = 1
	L.derive()
	h.life = h.max_life
	h.barrier = h.max_barrier
	print("LEVELUPGEAR hero: %s, level %d, str %d dex %d int %d, life %d, barrier %d, dodge %s, aps %.2f, crit %.1f" % [cls, L.level,
		h.stats["str"], h.stats["dex"], h.stats["int"], h.max_life, h.max_barrier, h.stats.get("dodge", 0.0), h.stats["aps"], h.stats["crit_chance"]])
	# (the HUD: the INVENTORY button with the switch off, then on, a point waiting)
	Inv.LEVELUP_GEAR = false
	await _wait(0.4)
	_line(M._hud.lv_badge == 0, "switch off: no badge on INVENTORY (%d)" % M._hud.lv_badge)
	Inv.LEVELUP_GEAR = true
	await _wait(0.4)
	_line(M._hud.lv_badge == 1, "switch on, a point waiting: INVENTORY's badge shows 1 (%d)" % M._hud.lv_badge)
	await M._snap(dir + "/hud_%s.png" % cls)
	L.points = 2
	await _wait(0.2)
	_line(M._hud.lv_badge == 2, "two points: the badge shows 2 (%d)" % M._hud.lv_badge)
	L.points = 1
	# (the GEAR page as it is, the switch off)
	Inv.LEVELUP_GEAR = false
	inv.toggle()
	inv._page = "gear"
	await _wait(0.5)
	await M._snap(dir + "/before_%s.png" % cls)
	var old: Array = _attr_hits(inv)
	# (the menus of today, slate.gd ON, have one look for it, the three large buttons, whatever the switch says; the old ones had three small ones at the foot)
	var today: bool = preload("res://scripts/slate.gd").ON
	_line(old.size() == 3 and ((old[0][0] as Rect2).size.y >= 60.0 if today else (old[0][0] as Rect2).size.y < 30.0), "switch off: %s (%s)" % ["today's menus draw the three large buttons all the same" if today else "the three small +5 buttons at the foot, as before", old.map(func(o): return o[0].size)])
	inv.toggle()
	await _wait(0.2)
	# (a press on INVENTORY with the switch on: open on GEAR, even with a word just come by waiting to be offered)
	Inv.LEVELUP_GEAR = true
	await _wait(0.3)
	L.offered = "fire" if L.words.has("fire") else ""
	await _film_hud()
	var click := InputEventMouseButton.new()
	click.button_index = MOUSE_BUTTON_LEFT
	click.pressed = true
	click.position = M._hud.position + M._hud._inv_button.get_center() * 2.0
	M._hud._input(click)
	_line(inv.visible and inv._page == "gear", "switch on: a press on INVENTORY opens the gear screen on GEAR (%s, %s)" % [inv.visible, inv._page])
	await _wait(0.4)
	await _roll(2.6)
	await M._snap(dir + "/after_%s.png" % cls)
	var hits: Array = _attr_hits(inv)
	_line(hits.size() == 3 and (hits[0][0] as Rect2).size.y >= 30.0, "switch on: LEVEL UP: CHOOSE ONE, three big buttons (%d, %s tall)" % [hits.size(), (hits[0][0] as Rect2).size.y if not hits.is_empty() else 0.0])
	# (each button's numbers after: the very numbers choose_attr then makes)
	var by: Dictionary = inv._lv_changes()
	for a in ["str", "dex", "int"]:
		var before: Dictionary = inv._lv_read()
		var keep := [L.attrs.duplicate(), L.points, h.life, h.barrier, h.mana]
		L.choose_attr(a)
		var real: Dictionary = inv._lv_read()
		L.attrs = keep[0]
		L.points = keep[1]
		L.derive()
		h.life = keep[2]
		h.barrier = keep[3]
		h.mana = keep[4]
		var ok := true
		var said: Array = []
		var shown: Dictionary = {}
		for c in by[a]:
			shown[c[0]] = c
			var want: String = inv._lv_fmt(c[0], real[c[0]], c[3])
			var got: String = inv._lv_fmt(c[0], c[2], c[3])
			said.append("%s %s>%s (real %s)" % [c[0], inv._lv_fmt(c[0], c[1], c[3]), got, want])
			ok = ok and want == got and inv._lv_fmt(c[0], before[c[0]], c[3]) == inv._lv_fmt(c[0], c[1], c[3])
		# (and every number it does not name is one it does not change)
		for k in real:
			if not shown.has(k):
				ok = ok and str(real[k]) == str(before[k])
		# (his hit by its own numbers, those before and after never the same to read: never a share of them)
		if shown.has("hit"):
			var c: Array = shown["hit"]
			ok = ok and inv._lv_fmt("hit", c[1], c[3]) != inv._lv_fmt("hit", c[2], c[3])
		_line(ok and not by[a].is_empty(), "+5 %s: %s" % [a.to_upper(), ", ".join(said)])
	var lines: Dictionary = {}
	for a in ["str", "dex", "int"]:
		lines[a] = inv._lv_lines(a, by[a], 160.0 * inv.K).map(func(l): return l[1] if l[0] == "text" else "(numbers)")
	print("LEVELUPGEAR what the buttons say: %s" % lines)
	# (the band only while a point waits)
	L.points = 0
	await _wait(0.2)
	_line(_attr_hits(inv).is_empty(), "no point: no band, his numbers as ever")
	L.points = 1
	await _wait(0.2)
	_line(_attr_hits(inv).size() == 3, "a point again: the band again")
	# (a press: the Mage on Intelligence, the Ranger on Dexterity; placed, his numbers counting up)
	var pick := "int" if cls == "mage" else "dex"
	var r: Rect2 = _attr_hits(inv)[["str", "dex", "int"].find(pick)][0]
	var was: float = L.attrs[pick]
	await _tap(inv, r.get_center())
	_line(L.points == 0 and L.attrs[pick] == was + 5.0 and not inv._lv_tick.is_empty(), "a press on +5 %s: placed (points %d, %s %d)" % [pick.to_upper(), L.points, pick, L.attrs[pick]])
	await _roll(0.25)
	await M._snap(dir + "/tick_%s.png" % cls)
	await _roll(1.0)
	await M._snap(dir + "/ticked_%s.png" % cls)
	await _roll(1.2)
	_line(inv._lv_tick.is_empty() and _attr_hits(inv).is_empty(), "the count done: his numbers stand, no band")
	inv.toggle()
	await _wait(0.4)
	_line(M._hud.lv_badge == 0, "the point placed: no badge on INVENTORY (%d)" % M._hud.lv_badge)
	await M._snap(dir + "/hud_after_%s.png" % cls)
	# (two points: the choice again after the first is placed)
	L.points = 2
	inv.toggle()
	inv._page = "gear"
	await _wait(0.3)
	await _tap(inv, _attr_hits(inv)[0][0].get_center())
	await _wait(0.4)
	_line(_attr_hits(inv).is_empty() and L.points == 1, "two points, one placed: his numbers count up first")
	await _wait(1.8)
	_line(_attr_hits(inv).size() == 3, "then the choice again for the second")
	inv.toggle()
	Inv.LEVELUP_GEAR = false
	print("LEVELUPGEAR: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


## The film's first second: the HUD, the INVENTORY button glowing with its badge.
func _film_hud() -> void:
	await _roll(1.2)
