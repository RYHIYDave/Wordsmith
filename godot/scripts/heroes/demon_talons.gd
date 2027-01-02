## THE DEMON'S WEAPON (heroes/demon.gd, DEMON_HERO): IRON TALONS, worn over his claws. What the game's finds hold of the Brawler's wraps (the same
## numbers, the greatsword's) is talons while he is the one playing, by name, kind and picture (`turn`): dropped, in the shops, gambled
## for; and wraps again for anyone else. So no other hero's finds change, and no table of the loot's own is written anew.
## HIS THREE UNIQUES, each a Warlock's turned to his ways, made of the wraps' own uniques for their numbers; what they do: demon.gd (wears).
## Their pictures: assets/loot/talons.png (tools/godot_talon_icons.py).
extends RefCounted

const KIND := "Talons"
const NAMES := [["Brawler's Wraps", "Iron Talons"], ["Studded Wraps", "Hooked Talons"], ["War Wraps", "Hell Talons"]]
const ICONS := ["talons:0", "talons:1", "talons:2", "u:dmcollectors", "u:dmlongburn", "u:dmunsigned"]
## [name, whose numbers, whose idea, what it does]
const UNIQUES := {
	"dmcollectors": ["The Debt Collectors", "lastround", "ledgerofdebts", "Claw Rake deals 4% more damage for each Burning enemy in your Blaze, up to 40%."],
	"dmlongburn": ["The Long Burn", "fourthglobe", "burningverse", "Burns you cause never end."],
	"dmunsigned": ["The Unsigned Pair", "winningstreak", "unsignedpact", "Your Blaze does not shrink when nothing Burns."],
}
const TUNE := {"collectors": {"each": 0.04, "most": 0.4}}

static var _turned := {}


## The loot's own tables read for him, or put back as they were (loot.gd set_class).
static func install(L, his: bool) -> void:
	if L == null or bool(_turned.get(L.get_instance_id(), false)) == his:
		return
	_turned = {L.get_instance_id(): his}
	if his:
		_pictures(L)
		_uniques(L)
	for t in [L._pools, L._vendors, L.shops, L._gamble]:
		turn(t, his)
	L._by_rarity.clear()


## Every piece in `o`, however deep, that is wraps made talons; or talons made wraps.
static func turn(o, his: bool) -> void:
	if o is Array:
		for v in o:
			if v is Array or v is Dictionary:
				turn(v, his)
	elif o is Dictionary:
		if o.get("unique") == null:
			_one(o, his)
		for k in o:
			if o[k] is Array or o[k] is Dictionary:
				turn(o[k], his)


static func _one(it: Dictionary, his: bool) -> void:
	var a := 0 if his else 1
	var b := 1 - a
	for k in ["name", "base"]:
		if it.get(k) is String:
			for n in NAMES:
				if (it[k] as String).contains(n[a]):
					it[k] = (it[k] as String).replace(n[a], n[b])
					break
	if it.get("kind") is String and it["kind"] == ("Brawler's Wraps" if his else KIND):
		it["kind"] = KIND if his else "Brawler's Wraps"
	if it.get("icon") is String:
		var from := "wraps:" if his else "talons:"
		if (it["icon"] as String).begins_with(from):
			it["icon"] = ("talons:" if his else "wraps:") + (it["icon"] as String).trim_prefix(from)


static func _pictures(L) -> void:
	if L.sheet == null or L.pics.has(ICONS[0]):
		return
	var src: Image = L.sheet.get_image()
	if src.is_compressed():
		src.decompress()
	src.convert(Image.FORMAT_RGBA8)
	var more: Image = (load("res://assets/loot/talons.png") as Texture2D).get_image()
	if more.is_compressed():
		more.decompress()
	more.convert(Image.FORMAT_RGBA8)
	var img := Image.create(maxi(src.get_width(), more.get_width()), src.get_height() + 1 + 32, false, Image.FORMAT_RGBA8)
	img.blit_rect(src, Rect2i(0, 0, src.get_width(), src.get_height()), Vector2i.ZERO)
	img.blit_rect(more, Rect2i(0, 0, more.get_width(), 32), Vector2i(0, src.get_height() + 1))
	for i in ICONS.size():
		L.pics[ICONS[i]] = {"rect": Rect2(i * 33, src.get_height() + 1, 32, 32), "anchor": Vector2(16, 16)}
	L.sheet = ImageTexture.create_from_image(img)


static func _uniques(L) -> void:
	var defs: Dictionary = L._uniques.get("defs", {})
	for id in UNIQUES:
		var U: Array = UNIQUES[id]
		if defs.has(id) or not defs.has(U[1]):
			continue
		defs[id] = (defs[U[1]] as Dictionary).duplicate(true)
		defs[id].merge({"name": U[0], "cls": "demon", "weapon": "talons", "rolled": []}, true)


## The pieces of his own unique `id`: those of the one it is made from, made his (loot.gd unique_pieces).
static func pieces_of(L, id: String) -> Array:
	var U: Array = UNIQUES[id]
	var all: Array = L.unique_pieces(U[1])
	for it in all:
		_one(it, true)
		it.merge({"name": U[0], "icon": "u:" + id, "unique": id, "ucls": "demon", "uroll": {}, "does": [U[3]]}, true)
	return all
