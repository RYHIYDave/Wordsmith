extends RefCounted
## (a picture run only: five screens of the running game, with and without its menus; the heroes cut out)
const BAG := ["greatsword:0", "greatsword:1", "greatsword:2", "u:windcutter", "battleaxe:0", "warhammer:1", "helm:2", "hood:0", "armor:0", "gloves:2", "boots:0", "belt:2", "ring:1", "amulet:2",
	"bow:1", "staff:2", "wrench:0", "wraps:1", "u:deathknell", "u:rimecrown", "u:vaultdoor", "u:wardenskeys", "u:drownedarm", "u:thickskull"]
const WORN := {"mainhand": "greatsword:1", "helm": "helm:1", "chest": "armor:1", "gloves": "gloves:1", "boots": "boots:1", "belt": "belt:0", "ring1": "ring:2", "ring2": "ring:0", "amulet": "amulet:1"}
var M
var dir := ""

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

func _shot(n: String) -> void:
	await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir + "/" + n + ".png")
	print("SHOT ", n)

func run(main, h, d: String) -> void:
	M = main
	dir = d
	var L = M.loot
	var part: String = M._arg("part")
	if part == "cards":
		await _cards()
		return
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items.json"))
	L.bag.clear()
	for k in BAG:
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
	print("PUT ", h.loadout.put(0, "front", "frost"), "|", h.loadout.put(0, "behind", "fire"), "|", h.loadout.put(1, "front", "power"))
	var T := preload("res://scripts/talents.gd")
	var tree := T.tree("warrior")
	h.talents = ["greatsword", "sweepingcut", "drilledleap", "giantslayer", "footwork"]
	for i in 8:
		if T.points(20) - T.spent("warrior", h.talents) > 0:
			for t in tree["talents"]:
				if not h.talents.has(t["id"]) and t["path"] == "gsword" and T.take_problem("warrior", 20, h.talents, t["id"]) == "" and not T.is_weapon("warrior", t["id"]):
					h.talents = h.talents + [t["id"]]
					break
	h.talents_changed()
	print("TALENTS ", h.talents, " ", T.points(20), " ", T.spent("warrior", h.talents))
	await M._wait(5.0)
	var m = M._nearest_kind(h.world, M._arg("kind"), 90.0)
	if m != null:
		# (--up=1: the hero up the screen from the pack, the room's floor running down before him)
		h.world = M._free_near(m.world - Vector2(1, 1).normalized() * 4.5) if M._arg("up") == "1" else M._spot_near(m.world, 6.0, h.world)
	h.life = h.max_life
	M.guide.met = true
	M.guide.low = true
	M.guide.quick = true
	M.guide.slow = true
	M.guide.evade = true
	M.guide.flask = true
	M.guide.at = 1
	await M._wait(0.35)
	for i in 6:
		M.get_tree().paused = true
		await _shot("play_today_%d" % i)
		M._hud.visible = false
		M._mini.visible = false
		await _shot("play_bare_%d" % i)
		M._hud.visible = true
		M._mini.visible = true
		M.get_tree().paused = false
		await M._wait(0.22)
	print("LIFE ", h.life)
	if M._arg("part") == "play":
		return
	var inv = M._inv
	for r in ["guide", "tips"]:
		if r in M:
			print(r, " ", M.get(r))
	inv.toggle()
	await M._wait(0.8)
	inv._press("tab", "gear")
	await M._wait(0.5)
	await _shot("gear_today")
	var d2 := {}
	d2["does"] = {}
	inv._press("tab", "attacks")
	inv._focus = 0
	inv._press("lex", null)
	await M._wait(0.4)
	inv._rb.open_card("frost")
	await M._wait(0.4)
	await _shot("attacks_today")
	inv._rb.card = ""
	inv._press("lex", null)
	inv._press("tab", "talents")
	L.level = 25
	L.derive()
	var nxt := ""
	for t in tree["talents"]:
		if not h.talents.has(t["id"]) and T.take_problem("warrior", 25, h.talents, t["id"]) == "" and not T.is_weapon("warrior", t["id"]):
			nxt = t["id"]
			break
	inv._tal.sel = nxt
	await M._wait(0.5)
	await _shot("talents_today")
	var out := {"tree": tree, "taken": h.talents, "sel": nxt, "head": T.points(25) - T.spent("warrior", h.talents), "life": h.life, "nodes": {}, "lines": inv._tal._lines(T.of("warrior", nxt), tree, "warrior")}
	for n in inv._tal.lay["nodes"]:
		out["nodes"][n["def"]["id"]] = [n["c"].x, n["c"].y]
	out["words"] = {}
	inv.visible = false
	M._hud.visible = false
	M._mini.visible = false
	await _shot("half_bare")
	var hp := []
	for i in 3:
		hp.append([h.loadout.r(i)["name"], hit(inv, i), inv._pace(i)[0]])
	out["moves"] = hp
	var f := FileAccess.open(dir + "/info.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(out, " "))
	f.close()

func hit(inv, i):
	return inv.hit_range(i)

func _cards() -> void:
	var cc = M.cards_up(M.place)
	cc.pointer = Vector2(2, 2)
	await M._wait(1.5)
	cc.no_mode = true
	cc.one_life = true
	cc.chosen = "gladiator"
	await M._wait(1.2)
	await _shot("cards_today")
	print("ORDER ", cc.K["order"])
	var vp := SubViewport.new()
	vp.size = Vector2i(900, 900)
	vp.transparent_bg = true
	vp.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST
	var big := float(M._arg("big"))
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.process_mode = Node.PROCESS_MODE_ALWAYS
	M.add_child(vp)
	vp.canvas_transform = Transform2D(Vector2(big, 0), Vector2(0, big), Vector2(400, 700) - Vector2(98, 206) * big)
	cc.chosen = ""
	for c in cc.K["order"]:
		var root: Node2D = cc._layers[c]["root"]
		root.get_parent().remove_child(root)
		vp.add_child(root)
		cc._layers[c]["aura"].visible = false
		cc._layers[c]["lights"].visible = false
	for pass_n in 2:
		for c in cc.K["order"]:
			for o in cc.K["order"]:
				cc._layers[o]["root"].visible = o == c
			if pass_n == 1:
				if not c in ["gladiator", "warrior", "demon"]:
					continue
				cc.chosen = c
				await M._wait(0.6)
			for i in (12 if pass_n == 1 else 1):
				for j in 2:
					await M.get_tree().process_frame
				await RenderingServer.frame_post_draw
				vp.get_texture().get_image().save_png(dir + "/fig%s_%s_%s%02d.png" % [M._arg("big").replace(".", ""), c, "r" if pass_n == 1 else "s", i])
			print("AT ", c, " ", cc._layers[c]["root"].position)
	print("FIGS DONE")
