## THE THINGS IN THE BAG PAINTED ANEW (items_anew.gd), checked and pictured: `--only=itemsanew [--itemsanew=1] [--cls=<id>] --shots=<dir>`.
## Every picture the game asks for by name is there, in its slot's size, each stone too; the bag, the runes, the ATTACKS page, and gear lying on the ground.
extends RefCounted

const Anew := preload("res://scripts/items_anew.gd")
var bad := 0
var n := 0


func _l(good: bool, what: String) -> void:
	n += 1
	if not good:
		bad += 1
	print("ITEMSANEW %s %s" % ["ok" if good else "WRONG", what])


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


func _asked(d, into: Dictionary) -> void:
	if d is Dictionary:
		# (`warriorArms` names a kind by its stem, without a quality: no picture)
		if d.get("icon") is String and ":" in d["icon"]:
			into[d["icon"]] = true
		for k in d:
			_asked(d[k], into)
	elif d is Array:
		for x in d:
			_asked(x, into)


func _snap(M, dir: String, name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, name, "new" if Anew.ON else "today"])


func run(M, h, dir: String) -> void:
	var L = M.loot
	var inv = M._inv
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items.json"))
	# EVERY PICTURE ASKED FOR IS THERE
	var asked := {}
	_asked(data, asked)
	var none: Array = asked.keys().filter(func(k): return not L.pics.has(k))
	_l(none.is_empty(), "%d pictures the items ask for, missing: %s" % [asked.size(), none])
	var old: Array = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/icons.json"))
	var gone: Array = old.filter(func(p): return not L.pics.has(p["key"])).map(func(p): return p["key"])
	_l(gone.is_empty(), "%d pictures of today's sheet, missing: %s" % [old.size(), gone])
	var size: Vector2 = L.sheet.get_size()
	var out: Array = L.pics.keys().filter(func(k): return not Rect2(Vector2.ZERO, size).encloses(L.pics[k]["rect"]))
	_l(out.is_empty(), "every place lies on the sheet (%s): %s" % [size, out])
	if Anew.ON:
		var img: Image = L.sheet.get_image()
		var empty := []
		var odd := []
		for k in L.pics:
			var r := Rect2i(L.pics[k]["rect"])
			var u := img.get_region(r).get_used_rect()
			if u.size.x < 8 or u.size.y < 8:
				empty.append(k)
			if r.size.x % 2 or r.size.y % 2 or (asked.has(k) and r.size.x > 40):
				odd.append(k)
		_l(empty.is_empty(), "no picture is empty: %s" % [empty])
		_l(odd.is_empty(), "each is even, and none that lies in a slot is over 40 dots: %s" % [odd])
		var small: Array = asked.keys().filter(func(k): return Anew.large(k).is_empty())
		_l(small.is_empty(), "each has its large picture: missing %s" % [small])
		print("ITEMSANEW NOTE large sheet %s" % [Anew.large("greatsword:0")[0].get_size()])
	print("ITEMSANEW NOTE sheet %s, hud %s, %.1f MB together" % [size, M._hud._tex.get_size(), (size.x * size.y + M._hud._tex.get_size().x * M._hud._tex.get_size().y) * 4.0 / 1048576.0])
	# THE BAG, ITS UNIQUES, 24 AT A TIME
	L.taught = true
	h.unhurt = true
	for w in ["power", "fire", "frost", "eruption", "lightning", "poison", "swift", "heavy", "thunder", "avalanche"]:
		L.words[w] = 3
	var u: Array = asked.keys().filter(func(k): return k.begins_with("u:"))
	var plain: Array = asked.keys().filter(func(k): return not k.begins_with("u:") and not k.begins_with("quest"))
	u.sort()
	plain.sort()
	for s in {"mainhand": "greatsword:1", "helm": "helm:2", "chest": "armor:1", "gloves": "gloves:1", "boots": "boots:1", "belt": "belt:0", "ring1": "ring:2", "ring2": "ring:0", "amulet": "amulet:1"}.keys():
		var it = _find(data, {"mainhand": "greatsword:1", "helm": "helm:2", "chest": "armor:1", "gloves": "gloves:1", "boots": "boots:1", "belt": "belt:0", "ring1": "ring:2", "ring2": "ring:0", "amulet": "amulet:1"}[s])
		if it != null and L.gear.has(s):
			L.gear[s] = (it as Dictionary).duplicate(true)
	await M._wait(0.5)
	inv.toggle()
	await M._wait(0.6)
	var all: Array = plain + u
	for i in 3:
		L.bag.clear()
		for k in all.slice([0, plain.size(), plain.size() + 60][i], [24, plain.size() + 24, plain.size() + 84][i]):
			var it = _find(data, k)
			if it != null:
				L.bag.append((it as Dictionary).duplicate(true))
		await M._wait(0.3)
		await _snap(M, dir, "bag%d" % i)
	# (the arms, turned into his own where he is one of the six or the Demon, as the loot's tables are: six_arms.gd, demon_talons.gd)
	L.bag.clear()
	for k in ["greatsword", "staff", "bow", "tome", "wraps", "wrench", "sword", "wand"]:
		for q in 3:
			var it = _find(data, "%s:%d" % [k, q])
			if it != null:
				L.bag.append((it as Dictionary).duplicate(true))
	var theirs := ""
	if preload("res://scripts/heroes/six.gd").is_six(h.cls):
		preload("res://scripts/heroes/six_arms.gd").turn(L.bag, h.cls)
		theirs = "six:"
	elif h.cls == "warlock":
		preload("res://scripts/heroes/demon_talons.gd").turn(L.bag, true)
		theirs = "talons:"
	_l(theirs == "" or L.bag.any(func(it): return str(it["icon"]).begins_with(theirs)), "%s finds arms of his own (%s)" % [h.cls, theirs])
	if Anew.ON and theirs != "":
		_l(L.bag.all(func(it): return not str(it["icon"]).begins_with(theirs) or L.pics[it["icon"]]["rect"].size == Vector2(40, 40)), "and they are the ones painted anew")
	var lost: Array = L.bag.filter(func(it): return not L.pics.has(it["icon"])).map(func(it): return it["icon"])
	_l(lost.is_empty(), "%s: his arms have their pictures: %s, missing %s" % [h.cls, L.bag.map(func(it): return it["icon"]), lost])
	await M._wait(0.3)
	await _snap(M, dir, "arms_" + h.cls)
	inv._press("tab", "attacks")
	await M._wait(0.4)
	await _snap(M, dir, "attacks")
	inv.toggle()
	await M._wait(0.4)
	_l(true, "the bag opened three times, the attacks' page")
	# ON THE GROUND: gold in its three heaps, a drop of life, gear of each quality
	var lie := [["gold", "gold:0"], ["gold", "gold:1"], ["gold", "gold:2"], ["orb", "orb"]] + ["greatsword:0", "helm:1", "armor:2", "u:widowfall", "u:rimecrown", "ring:1"].map(func(k): return ["gear", k])
	for i in lie.size():
		var at: Vector2 = h.world + Vector2.from_angle(i * TAU / lie.size()) * 2.6
		var it = _find(data, lie[i][1]) if lie[i][0] == "gear" else null
		if lie[i][0] == "gear" and it == null:
			continue
		L._drop(lie[i][0], at, lie[i][1], {"item": (it as Dictionary).duplicate(true)} if it != null else {"amount": 5})
	await M._wait(0.25)
	await _snap(M, dir, "ground")
	print("ITEMSANEW DONE: %d, %d WRONG" % [n, bad])
