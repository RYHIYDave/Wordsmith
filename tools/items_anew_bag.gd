## A PICTURE OF THE WARRIOR'S BAG, the same things in it, with today's pictures or the new ones (docs/audit/2026-12-24/items/one_page.png, its upper half).
## Not in the game: laid in godot/scripts/ beside the checks for the picture only, and run from main.gd as `--only=itemsbag`.
##   ITEMS_NEW=<folder of <key>.png, ':' written '_'> : what is in it is laid over today's sheets while this runs; nothing is written.
extends RefCounted

const BAG := ["greatsword:0", "greatsword:1", "greatsword:2", "u:windcutter", "battleaxe:0", "warhammer:1", "helm:2", "hood:0", "armor:0", "gloves:2", "boots:0", "belt:2", "ring:1", "amulet:2",
	"bow:1", "staff:2", "wrench:0", "wraps:1", "u:deathknell", "u:rimecrown", "u:vaultdoor", "u:wardenskeys", "u:drownedarm", "u:thickskull"]
const WORN := {"mainhand": "greatsword:1", "helm": "helm:1", "chest": "armor:1", "gloves": "gloves:1", "boots": "boots:1", "belt": "belt:0", "ring1": "ring:2", "ring2": "ring:0", "amulet": "amulet:1"}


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


func run(M, h, dir: String) -> void:
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items.json"))
	var L = M.loot
	var from := OS.get_environment("ITEMS_NEW")
	if from != "":
		var sheet: Image = L.sheet.get_image()
		sheet.convert(Image.FORMAT_RGBA8)
		var hud: Image = M._inv._hud_tex.get_image()
		hud.convert(Image.FORMAT_RGBA8)
		var all := Image.create(maxi(1024, sheet.get_width()), sheet.get_height() + 400, false, Image.FORMAT_RGBA8)
		all.blit_rect(sheet, Rect2i(Vector2i.ZERO, sheet.get_size()), Vector2i.ZERO)
		var n := 0
		for f in DirAccess.get_files_at(from):
			var key := f.trim_suffix(".png").replace("_", ":")
			var p := Image.load_from_file(from + "/" + f)
			p.convert(Image.FORMAT_RGBA8)
			var hp: Array = M._inv._hud["pics"].get(key, [])
			if not hp.is_empty() and hp[2] == p.get_width():
				hud.blit_rect(p, Rect2i(Vector2i.ZERO, p.get_size()), Vector2i(hp[0], hp[1]))
			if L.pics.has(key):
				var at := Vector2i((n % 24) * 42, sheet.get_height() + (n / 24) * 42)
				all.blit_rect(p, Rect2i(Vector2i.ZERO, p.get_size()), at)
				L.pics[key]["rect"] = Rect2(at, p.get_size())
				n += 1
		L.sheet = ImageTexture.create_from_image(all)
		M._inv._hud_tex = ImageTexture.create_from_image(hud)
		print("ITEMS NEW: ", n)
	L.bag.clear()
	for k in BAG:
		var it = _find(data["uniques"]["pieces"], k) if k.begins_with("u:") else _find(data, k)
		# (axes and mauls are made of a great sword's own numbers as they are found: loot.gd `warriorArms`)
		if it == null and (k.begins_with("battleaxe") or k.begins_with("warhammer")):
			it = (_find(data, "greatsword:" + k.get_slice(":", 1)) as Dictionary).duplicate(true)
			it["icon"] = k
			it["kind"] = "Battle Axe" if k.begins_with("b") else "Warhammer"
		if it == null:
			print("NONE ", k)
			continue
		L.bag.append((it as Dictionary).duplicate(true))
	for s in WORN:
		var it = _find(data, WORN[s])
		if L.gear.has(s) and it != null:
			L.gear[s] = (it as Dictionary).duplicate(true)
	for w in ["power", "fire", "frost", "eruption", "lightning", "poison", "swift", "heavy"]:
		L.words[w] = 3
	h.unhurt = true
	L.taught = true
	await M._wait(0.6)
	M._inv.toggle()
	await M._wait(0.8)
	for pg in ["gear", "attacks"]:
		M._inv._press("tab", pg)
		await M._wait(0.6)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png(dir + "/%s_%s.png" % [pg, "new" if from != "" else "today"])
