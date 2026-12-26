## THE SIX NEW HEROES' WEAPONS (six.gd): what the game's finds hold of the nearest kind is theirs while one of them plays, by name, kind and picture
## (the same numbers, words and colour), and that kind again for anyone else, as the Demon's talons are (demon_talons.gd). A piece turned carries what
## it was made of (`six`), so it can always be turned back: also in a save read with the switch off (`home`), where a scythe in the stash is
## the staff it was made of.
##   THE GLADIATOR finds two, each a way of his: sword and shield, two swords. Which one a piece becomes goes by its own numbers. (There was a third, one long sword, an ARENA SWORD: gone,
##   the owner's word of 24 Dec 2026. One that somebody has is a sword and shield: `mended`, asked wherever pieces are read.)
## Their pictures: assets/loot/six_arms.png (tools/heroes6_arms_icons.py), eight kinds, three of each.
extends RefCounted

const Six := preload("res://scripts/heroes/six.gd")

## [the kind it is made of, [the kinds it becomes]]
const FROM := {
	"necromancer": ["Staff", ["Scythe"]],
	"assassin": ["Demonic Tome", ["Twin Daggers"]],
	"cannoneer": ["Greatsword", ["Cannon"]],
	"gladiator": ["Greatsword", ["Sword and Shield", "Twin Swords"]],
	"cleric": ["Greatsword", ["Flail"]],
	"spellslinger": ["Bow", ["Bone Wands"]],
}
## kind: [picture's row (4 is empty: a saved piece keeps the number of its picture), its three names, plain to best (a base's own place among its kind's three)]
const KINDS := {
	"Scythe": [0, ["Field Scythe", "Bone Scythe", "Grave Scythe"]],
	"Twin Daggers": [1, ["Iron Daggers", "Hooked Daggers", "Night Daggers"]],
	"Cannon": [2, ["Deck Gun", "Brass Gun", "Siege Gun"]],
	"Sword and Shield": [3, ["Iron Sword and Shield", "Steel Sword and Shield", "War Sword and Shield"]],
	"Twin Swords": [5, ["Iron Twin Swords", "Steel Twin Swords", "War Twin Swords"]],
	"Flail": [6, ["Iron Flail", "Steel Flail", "War Flail"]],
	"Bone Wands": [7, ["Bleached Wands", "Horn Wands", "Hunting Wands"]],
}
const BASES := {
	"Staff": ["Walking Staff", "Carved Staff", "Runed Staff"],
	"Demonic Tome": ["Demonic Tome", "Chained Tome", "Pact Tome"],
	"Greatsword": ["Iron Greatsword", "Steel Greatsword", "War Greatsword"],
	"Bow": ["Short Bow", "Horn Bow", "Hunting Bow"],
}
const STARTER := {"necromancer": "mage", "assassin": "warlock", "cannoneer": "warrior", "gladiator": "warrior", "cleric": "warrior", "spellslinger": "ranger"}

const ROWS := 8

const OWN := [["Bone Wands", "res://assets/heroes/spellslinger_anew_wands.png"]]

static var _now := {}


## The loot's own tables read for hero `c`, or put back as they were (loot.gd set_class).
static func install(L, c: String) -> void:
	if L == null:
		return
	var who: String = c if Six.is_six(c) else ""
	if str(_now.get(L.get_instance_id(), "")) == who:
		return
	for t in _tables(L):
		home(t)
	_now = {L.get_instance_id(): who}
	if who != "":
		_pictures(L)
		for t in _tables(L):
			turn(t, who)
		var st: Dictionary = (L._starters[STARTER[who]] as Dictionary).duplicate(true)
		_one(st, who)
		if who == "gladiator":
			_as(st, "Sword and Shield")
		# (the scythe the new Necromancer comes with is known again as her own: heroes/necromancer.gd scythe)
		if who == "necromancer" and preload("res://scripts/heroes/six_art.gd").NECRO_NEW:
			st["first"] = true
		L._starters[who] = st
	L._by_rarity.clear()


static func _tables(L) -> Array:
	return [L._pools, L._full_rares, L._vendors, L.shops, L._gamble]


## Every piece in `o`, however deep, of the kind his weapon is made of, made his.
static func turn(o, c: String) -> void:
	if o is Array:
		for v in o:
			if v is Array or v is Dictionary:
				turn(v, c)
	elif o is Dictionary:
		if o.get("unique") == null:
			_one(o, c)
		for k in o:
			if k != "six" and (o[k] is Array or o[k] is Dictionary):
				turn(o[k], c)


## Every piece in `o`, however deep, that was made one of theirs made what it was.
static func home(o) -> void:
	if o is Array:
		for v in o:
			if v is Array or v is Dictionary:
				home(v)
	elif o is Dictionary:
		if o.get("six") is Dictionary:
			var was: Dictionary = o["six"]
			o.erase("six")
			o.merge(was, true)
		for k in o:
			if o[k] is Array or o[k] is Dictionary:
				home(o[k])


static func _one(it: Dictionary, c: String) -> void:
	var F: Array = FROM[c]
	if it.has("six") or it.get("kind") != F[0] or not it.has("name"):
		return
	var to: Array = F[1]
	_as(it, to[0] if to.size() == 1 else to[posmod(hash([it["name"], it.get("mods", []), it.get("ilvl", 0)]), to.size())])


static func _as(it: Dictionary, kind: String) -> void:
	if not it.has("six"):
		var was := {}
		for k in ["name", "base", "kind", "icon", "hands"]:
			if it.has(k):
				was[k] = it[k]
		it["six"] = was
	var w: Dictionary = it["six"]
	var tier := maxi(0, (BASES[w["kind"]] as Array).find(w.get("base", "")))
	var nb: String = KINDS[kind][1][tier]
	it["name"] = str(w["name"]).replace(str(w.get("base", "")), nb) if w.get("base") != null else nb
	it["base"] = nb
	it["kind"] = kind
	# (the picture of its rarity, as every weapon's)
	it["icon"] = "six:%d" % (int(KINDS[kind][0]) * 3 + clampi(int(str(w.get("icon", "")).get_slice(":", 1)), 0, 2))
	if it.has("hands"):
		it["hands"] = 2


## The Gladiator's way with `it` in his hands: "two" or "shield".
static func way_of(it) -> String:
	return "two" if it is Dictionary and str(it.get("kind", "")) == "Twin Swords" else "shield"


## Every piece in `o`, however deep, that is an Arena Sword made a sword and shield: the same numbers, words, rarity.
static func mended(o) -> void:
	if o is Array:
		for v in o:
			if v is Array or v is Dictionary:
				mended(v)
	elif o is Dictionary:
		if str(o.get("kind", "")) == "Arena Sword" and o.get("six") is Dictionary:
			_as(o, "Sword and Shield")
		for k in o:
			if k != "six" and (o[k] is Array or o[k] is Dictionary):
				mended(o[k])


## His class's own kind to be found now ("" for a hero not of the six): of several, one of them.
static func own(c: String) -> String:
	return str((FROM[c][1] as Array).pick_random()) if Six.is_six(c) else ""


static func _pictures(L) -> void:
	if L.sheet == null or L.pics.has("six:0"):
		return
	var src: Image = _rgba(L.sheet)
	var more: Image = _rgba(load("res://assets/loot/six_arms.png"))
	# (a hero's own weapons painted with him, in place of the drawn ones: <id>_anew_wands.png, 33 apart)
	for q in OWN:
		if ResourceLoader.exists(q[1]):
			var his: Image = _rgba(load(q[1]))
			for i in 3:
				more.blit_rect(his, Rect2i(i * 33, 0, 32, 32), Vector2i((int(KINDS[q[0]][0]) * 3 + i) * 33, 0))
	var top := src.get_height() + 1
	var img := Image.create(maxi(src.get_width(), more.get_width()), top + more.get_height(), false, Image.FORMAT_RGBA8)
	img.blit_rect(src, Rect2i(0, 0, src.get_width(), src.get_height()), Vector2i.ZERO)
	img.blit_rect(more, Rect2i(0, 0, more.get_width(), more.get_height()), Vector2i(0, top))
	for i in ROWS * 3:
		L.pics["six:%d" % i] = {"rect": Rect2(i * 33, top, 32, 32), "anchor": Vector2(16, 16)}
	L.sheet = ImageTexture.create_from_image(img)


static func _rgba(t: Texture2D) -> Image:
	var i := t.get_image()
	if i.is_compressed():
		i.decompress()
	i.convert(Image.FORMAT_RGBA8)
	return i
