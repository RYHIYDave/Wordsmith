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
	await M._wait(0.6)
	# --- 1, in play: beside a pack
	var m = M._nearest_kind(h.world, M._arg("kind") if M._arg("kind") != "" else "skeleton", 60.0)
	print("NEAR ", m)
	if m != null:
		h.world = M._spot_near(m.world, 3.2, h.world)
	await M._wait(1.6)
	M.get_tree().paused = true
	for i in 3:
		await _shot("play_today_%d" % i)
		M._hud.visible = false
		var hid := []
		for c in M.get_children():
			if c is CanvasLayer and c.visible:
				hid.append(c)
				print("LAYER ", c, " ", c.layer, " ", c.get_script())
		await _shot("play_bare_%d" % i)
		M._hud.visible = true
		M.get_tree().paused = false
		await M._wait(0.45)
		M.get_tree().paused = true
	M.get_tree().paused = false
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
	var T := preload("res://scripts/talents.gd")
	var tree := T.tree("warrior")
	var got := ["greatsword"]
	for i in 6:
		for t in tree["talents"]:
			if not got.has(t["id"]) and T.take_problem("warrior", 20, got, t["id"]) == "" and got.size() < 6 and not T.is_weapon("warrior", t["id"]):
				got.append(t["id"])
				break
	h.talents = got
	h.talents_changed()
	var nxt := ""
	for t in tree["talents"]:
		if not h.talents.has(t["id"]) and T.take_problem("warrior", 20, h.talents, t["id"]) == "" and not T.is_weapon("warrior", t["id"]):
			nxt = t["id"]
			break
	inv._tal.sel = nxt
	await M._wait(0.5)
	await _shot("talents_today")
	var out := {"tree": tree, "taken": h.talents, "sel": nxt, "head": T.points(20) - T.spent("warrior", h.talents), "life": h.life, "nodes": {}, "lines": inv._tal._lines(T.of("warrior", nxt), tree, "warrior")}
	for n in inv._tal.lay["nodes"]:
		out["nodes"][n["def"]["id"]] = [n["c"].x, n["c"].y]
	out["words"] = {}
	inv.visible = false
	M._hud.visible = false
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
	cc._pick("gladiator")
	await M._wait(1.2)
	await _shot("cards_today")
	print("ORDER ", cc.K["order"])
	var vp := SubViewport.new()
	vp.size = Vector2i(640, 560)
	vp.transparent_bg = true
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	vp.process_mode = Node.PROCESS_MODE_ALWAYS
	M.add_child(vp)
	for c in cc.K["order"]:
		var root: Node2D = cc._layers[c]["root"]
		root.get_parent().remove_child(root)
		vp.add_child(root)
		root.visible = true
		cc._layers[c]["aura"].visible = false
		cc._layers[c]["lights"].visible = false
		for o in cc.K["order"]:
			if o != c and cc._layers[o]["root"].get_parent() == vp:
				cc._layers[o]["root"].visible = false
		cc.chosen = c
		for i in 16:
			for j in 3:
				await M.get_tree().process_frame
				root.position = Vector2(320, 440)
				root.scale = Vector2(1, 1) if c == "demon" else Vector2(0.5, 0.5)
			await RenderingServer.frame_post_draw
			var im := vp.get_texture().get_image()
			im.save_png(dir + "/fig_%s_%02d.png" % [c, i])
	print("FIGS DONE")
