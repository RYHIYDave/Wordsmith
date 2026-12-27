## THE SIX NEW HEROES' WEAPONS (six.gd): what the game's finds hold of the nearest kind is theirs while one of them plays, by name, kind and picture
## (the same numbers, words and colour), and that kind again for anyone else, as the Demon's talons are (demon_talons.gd). A piece turned carries what
## it was made of (`six`), so it can always be turned back: also in a save read with the switch off (`home`), where a scythe in the stash is
## the staff it was made of.
##   ONE WEAPON IN EACH HAND (27 Dec 2026): the Gunslinger's two wands, the Assassin's two daggers, the Gladiator's sword and shield or two swords are two pieces, a find each: the MAIN HAND's
##   made of the bow, the tome, the greatsword, as the pair was, the same numbers (FROM); the OFF-HAND's of the quivers, focuses and shields the game finds (OFF). THE GLADIATOR'S WAY goes
##   by his off hand: a second sword, two swords; a shield, or nothing, sword and shield. A pair of before, wherever pieces are read, is the main hand's (`mended`), and he who wore
##   one is given its plain fellow once (`both`). No piece of a unique's is ever turned.
## Their pictures: assets/loot/six_arms.png (tools/heroes6_arms_icons.py), ten kinds, three of each.
extends RefCounted

const Six := preload("res://scripts/heroes/six.gd")

## [the kind it is made of, [the kinds it becomes]]
const FROM := {
	"necromancer": ["Staff", ["Scythe"]],
	"assassin": ["Demonic Tome", ["Dagger"]],
	"cannoneer": ["Greatsword", ["Cannon"]],
	"gladiator": ["Greatsword", ["Sword"]],
	"cleric": ["Greatsword", ["Flail"]],
	"spellslinger": ["Bow", ["Bone Wand"]],
}
## Who holds one in each hand, and what the off-hand pieces the game finds become for him: {hero: {the kind it is made of: the kind it becomes}}
const OFF := {
	"assassin": {"Quiver": "Second Dagger", "Focus": "Second Dagger", "Shield": "Second Dagger"},
	"gladiator": {"Shield": "Shield", "Quiver": "Second Sword", "Focus": "Second Sword"},
	"spellslinger": {"Quiver": "Second Wand", "Focus": "Second Wand", "Shield": "Second Wand"},
}
## (what a card calls them, and the hand each goes into)
const SAID := {"Bone Wand": "Wand - Main Hand", "Second Wand": "Wand - Off-Hand", "Dagger": "Dagger - Main Hand", "Second Dagger": "Dagger - Off-Hand", "Sword": "Sword - Main Hand",
	"Second Sword": "Sword - Off-Hand", "Shield": "Shield - Off-Hand"}
## (the pairs of before, each one piece for both hands: what each is now)
const PAIRS := {"Twin Daggers": "Dagger", "Bone Wands": "Bone Wand", "Sword and Shield": "Sword", "Twin Swords": "Sword", "Arena Sword": "Sword"}
## kind: [picture's row (a pair's own row of before is one of its two pieces' now), its three names, plain to best (a base's own place among its kind's three)]
const KINDS := {
	"Scythe": [0, ["Field Scythe", "Bone Scythe", "Grave Scythe"]],
	"Dagger": [1, ["Iron Dagger", "Hooked Dagger", "Night Dagger"]],
	"Cannon": [2, ["Deck Gun", "Brass Gun", "Siege Gun"]],
	"Shield": [3, ["Iron Buckler", "Steel Shield", "War Shield"]],
	"Sword": [4, ["Iron Sword", "Steel Sword", "War Sword"]],
	"Second Sword": [5, ["Iron Sword", "Steel Sword", "War Sword"]],
	"Flail": [6, ["Iron Flail", "Steel Flail", "War Flail"]],
	"Bone Wand": [7, ["Bleached Wand", "Horn Wand", "Hunting Wand"]],
	"Second Wand": [8, ["Bleached Wand", "Horn Wand", "Hunting Wand"]],
	"Second Dagger": [9, ["Iron Dagger", "Hooked Dagger", "Night Dagger"]],
}
const BASES := {
	"Staff": ["Walking Staff", "Carved Staff", "Runed Staff"],
	"Demonic Tome": ["Demonic Tome", "Chained Tome", "Pact Tome"],
	"Greatsword": ["Iron Greatsword", "Steel Greatsword", "War Greatsword"],
	"Bow": ["Short Bow", "Horn Bow", "Hunting Bow"],
	"Shield": ["Iron Buckler", "Steel Shield", "War Shield"],
	"Quiver": ["Hide Quiver", "Leather Quiver", "Studded Quiver"],
	"Focus": ["Glass Focus", "Crystal Focus", "Runed Focus"],
}
const STARTER := {"necromancer": "mage", "assassin": "warlock", "cannoneer": "warrior", "gladiator": "warrior", "cleric": "warrior", "spellslinger": "ranger"}

const ROWS := 10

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
		# (the scythe the new Necromancer comes with is known again as her own: heroes/necromancer.gd scythe)
		if who == "necromancer" and preload("res://scripts/heroes/six_art.gd").NECRO_NEW:
			st["first"] = true
		L._starters[who] = st
	L._by_rarity.clear()
	# (the stranger's pieces are read when he throws: read again for whoever plays now)
	L._gamble_at = -1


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
	if it.has("six") or not it.has("name"):
		return
	if OFF.has(c) and str(it.get("slot", "")) == "offhand" and (OFF[c] as Dictionary).has(it.get("kind")):
		_as(it, OFF[c][it["kind"]])
		return
	if it.get("kind") != F[0]:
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
	# (a rare one's own name says what it is by its last word, and a wand is no lens)
	var last: String = str(it["name"]).get_slice(" ", str(it["name"]).get_slice_count(" ") - 1)
	if str(kind).begins_with("Second ") and CALLED.has(last):
		it["name"] = str(it["name"]).trim_suffix(last) + str(CALLED[last])
	it["base"] = nb
	it["kind"] = kind
	# (the picture of its rarity, as every weapon's)
	it["icon"] = "six:%d" % (int(KINDS[kind][0]) * 3 + clampi(int(str(w.get("icon", "")).get_slice(":", 1)), 0, 2))
	if it.has("hands"):
		# (one weapon in each hand: the main hand's takes one, an off-hand piece none, as the game's own)
		it["hands"] = int(w["hands"]) if BASES_OFF.has(w["kind"]) else (1 if SAID.has(kind) else 2)


## The last word of a rare quiver's, focus's or shield's name, and what it is of a wand, a dagger, a sword: the words the game's own weapons have.
const CALLED := {"Feather": "Sting", "Nest": "Bite", "Flight": "Song", "Barb": "Fang", "Sheaf": "Spite", "Volley": "Wrath", "Flock": "Call", "Hail": "Ruin",
	"Whisper": "Song", "Lens": "Bane", "Riddle": "Spite", "Sigil": "Scar", "Dream": "Howl", "Glyph": "Scar", "Prism": "Thirst", "Orb": "Bite",
	"Shelter": "Bane", "Wall": "Ruin", "Aegis": "Wrath", "Rampart": "Scar", "Barrier": "Bite", "Bulwark": "Fang", "Refuge": "Call", "Bastion": "Howl"}
const BASES_OFF := ["Shield", "Quiver", "Focus"]


## Is `it` one of the pieces of those who hold one in each hand?
static func one_hand(it) -> bool:
	return it is Dictionary and it.get("six") is Dictionary and SAID.has(str(it.get("kind", "")))


## (loot.gd _with_props) `it`, split or bound, of another colour than it was: its own picture of that colour.
static func recoloured(it: Dictionary) -> void:
	if not it.get("six") is Dictionary or not KINDS.has(str(it.get("kind", ""))):
		return
	var q := clampi(int(it.get("rarity", 0)), 0, 2)
	it["six"]["icon"] = "%s:%d" % [str(it["six"].get("icon", "")).get_slice(":", 0), q]
	it["icon"] = "six:%d" % (int(KINDS[str(it["kind"])][0]) * 3 + q)


## What an empty hand of his shows faintly ("" for any other slot, any other hero): of an off hand, a shield for the Gladiator.
static func ghost(c: String, slot: String) -> String:
	if not OFF.has(c) or not slot in ["mainhand", "offhand"]:
		return ""
	return "six:%d" % (int(KINDS[FROM[c][1][0] if slot == "mainhand" else OFF[c]["Shield"]][0]) * 3)


## (loot.gd _shop_piece) The kinds a vendor sells of `slot`, as hero `c` finds them; a Gladiator's shields where his second swords are sold.
static func sold_as(c: String, slot: String, want: Array) -> Array:
	if not OFF.has(c) or want.is_empty():
		return want
	var out: Array = []
	for k in want:
		var to: String = str(k)
		if slot == "offhand":
			to = str(OFF[c].get(k, k))
		elif k == FROM[c][0]:
			to = str(FROM[c][1][0])
		if not out.has(to):
			out.append(to)
	if c == "gladiator" and slot == "offhand" and not out.has("Shield"):
		out.append("Shield")
	return out


## (loot.gd gamble_kinds) What the stranger throws for, as hero `c` finds it: `of`, which of the stranger's own kinds each is made of (his off hand's are one).
static func thrown_for(c: String, kinds: Array) -> Array:
	var out: Array = []
	var at := {}
	for i in kinds.size():
		var k: Dictionary = (kinds[i] as Dictionary).duplicate()
		var of := str(k["name"])
		var to := ""
		if of == FROM[c][0]:
			to = FROM[c][1][0]
		elif OFF[c].has(of):
			to = OFF[c][of]
		if to == "":
			k["of"] = [i]
			out.append(k)
		elif at.has(to):
			at[to]["of"].append(i)
		else:
			k["name"] = {"Main Hand": "Main-hand ", "Off-Hand": "Off-hand "}[str(SAID[to]).get_slice(" - ", 1)] + str(SAID[to]).get_slice(" - ", 0).to_lower() if to != "Shield" else "Shield"
			k["icon"] = "six:%d" % (int(KINDS[to][0]) * 3)
			k["of"] = [i]
			at[to] = k
			out.append(k)
	return out


## A piece out of the stash, which every hero shares, into the hands of `c`: his own kind where he holds one in each hand; anybody else's, what it was made of.
static func handed(it: Dictionary, c: String) -> void:
	if one_hand(it):
		home(it)
	if OFF.has(c):
		turn(it, c)


## The plain fellow for his off hand: made of the game's own plainest focus, or shield (nothing in it that makes his blow another): a shield, or a second sword for a Gladiator of `two`.
static func fellow(L, c: String, two := false) -> Dictionary:
	var of := "Shield" if c == "gladiator" and not two else "Focus"
	for q in L._pools:
		for it in L._pools[q]:
			var was: Dictionary = it["six"] if it.get("six") is Dictionary else it
			if was.get("kind") == of and str(it.get("slot", "")) == "offhand" and int(it.get("rarity", 0)) == 0 and int(it.get("affixes", 0)) == 0 and int(it.get("ilvl", 0)) == 1:
				var out: Dictionary = (it as Dictionary).duplicate(true)
				home(out)
				_one(out, c)
				return out
	return {}


## (the checks) The Gladiator of `L` made to fight one way, "two" or "shield": the plain piece for it in his off hand, a sword of his own in the other.
static func arm(L, way: String) -> void:
	L.gear["offhand"] = fellow(L, "gladiator", way == "two")
	if L.gear.get("mainhand") is Dictionary:
		_one(L.gear["mainhand"], "gladiator")


## A SAVED RUN of one of the three, `s`, as it is read: a pair, wherever it lies, is the main hand's piece, and what is of the game's own for either hand is his; then, once for a run (`bothHands`),
## the off hand empty that could hold something, its plain fellow in it.
static func both(L, s: Dictionary) -> void:
	var c := str(s.get("cls", ""))
	if not OFF.has(c) or not Six.on():
		return
	var g: Dictionary = s["gear"] if s.get("gear") is Dictionary else {}
	var two: bool = g.get("mainhand") is Dictionary and str(g["mainhand"].get("kind", "")) == "Twin Swords"
	mended(s)
	for k in ["gear", "bag", "shops", "sold", "keep"]:
		if s.get(k) is Dictionary or s.get(k) is Array:
			turn(s[k], c)
	if s.get("bothHands") == true:
		return
	s["bothHands"] = true
	if s.get("gear") is Dictionary and not g.get("offhand") is Dictionary and int(g["mainhand"].get("hands", 1) if g.get("mainhand") is Dictionary else 1) != 2:
		var it := fellow(L, c, two)
		if not it.is_empty():
			g["offhand"] = it


## The Gladiator's way with `off` in his off hand: "two" or "shield" (nothing there: as with the shield).
static func way_of(off) -> String:
	return "two" if off is Dictionary and str(off.get("kind", "")) == "Second Sword" else "shield"


## Every piece in `o`, however deep, that is a pair of before (or an Arena Sword, a way of the Gladiator's that went earlier) made the main hand's piece: the same numbers, words, rarity.
static func mended(o) -> void:
	if o is Array:
		for v in o:
			if v is Array or v is Dictionary:
				mended(v)
	elif o is Dictionary:
		if PAIRS.has(str(o.get("kind", ""))) and o.get("six") is Dictionary:
			_as(o, PAIRS[o["kind"]])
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
