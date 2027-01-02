## A TREE THAT HAS CHANGED UNDER A SAVED HERO: one rule for every hero. A switch that takes talents out of a tree, or puts others in
## their places, says so here (`CHANGES`). A saved hero who paid for one that is gone has its point back (and with it the points of
## what could only be reached through it: talents.gd clean), and is told once, in his own feed, as he comes in (main.gd say_slot_note).
##   HOW IT KNOWS: a run saved with such a switch on carries its name (`trees`, save.gd run_of; nothing is written while they are all
##   off, so the save is then as it always was). Read back with the switch as it was, nothing is done. Read back with it turned, on or
##   off, the talents of the other way are let go of. So a hero can go from one to the other and back, and never loses a point.
##   A talent that only does its old work in a new way (her Bombs Away, now Drop In) is no other talent: it stays his.
extends RefCounted

const TK := preload("res://scripts/heroes/tinkerer_turrets.gd")
const Shapes := preload("res://scripts/tree_shapes.gd")

## By the switch's name: whose tree; `was`, what is in it only while the switch is off; `now`, only while it is on. (Two that share an
## id but are different talents stand in both: her Contraption, which gave her the tap she now begins with, and the Energy Turrets.)
const CHANGES := {
	"treeshapes": {"cls": "warrior", "was": ["shieldwall"], "now": [], "told": "The Warrior has a new talent tree."},
	"tinkturrets": {"cls": "tinkerer", "was": ["contraptions", "cointoss", "fortune", "alchemy", "prospector", "smokescreen"],
		"now": ["contraptions", "totem", "assemblyline", "crossfire", "saddleguns", "onthemarch"], "told": "The Tinkerer has new talents: Totem and four more."},
	# (no switch: the Ranger's animals are gone for everybody)
	"noanimals": {"cls": "ranger", "was": ["wildcompanion", "huntcompanion", "rally"], "now": [], "told": "The Ranger has new talents: Running Start, Point Blank and Poison Traps."},
}
const TOLD := "Your talents have changed."


static func is_on(key: String) -> bool:
	match key:
		"noanimals":
			return true
		"tinkturrets":
			return TK.TINK_TURRETS
		"treeshapes":
			return Shapes.now()
	return false


## The switches on that change `cls`'s tree: what his save carries.
static func marks(cls: String) -> Array:
	return CHANGES.keys().filter(func(k): return CHANGES[k]["cls"] == cls and is_on(k))


## His saved talents without those that are gone since run `r` was saved.
static func sift(cls: String, r: Dictionary):
	var list = r.get("talents")
	if not list is Array:
		return list
	var with: Array = r["trees"] if r.get("trees") is Array else []
	var gone: Array = []
	for k in CHANGES:
		if CHANGES[k]["cls"] == cls and is_on(k) != with.has(k):
			gone.append_array(CHANGES[k]["was" if is_on(k) else "now"])
	return list if gone.is_empty() else (list as Array).filter(func(x): return not gone.has(x))


## After his talents are put back (main.gd restore_talents): whether any point came back by this, and then what he is told. The save
## is written at once (main.gd), so that it is once only.
static func mend_save(main, r: Dictionary) -> bool:
	var left = sift(main.hero.cls, r)
	var had: Array = r["trees"] if r.get("trees") is Array else []
	if not left is Array or not CHANGES.keys().any(func(k): return CHANGES[k]["cls"] == main.hero.cls and is_on(k) != had.has(k)):
		return false
	# (those that are gone, and those that hang where he cannot come any more: the Warrior's Thick Skin is the hammer's now)
	var n := 0
	for x in r["talents"]:
		if not main.hero.talents.has(x) or not (left as Array).has(x):
			n += 1
	if n == 0:
		return false
	# (`told`: a row's own words for its new tree, the switch being on)
	var said := TOLD
	for k in marks(main.hero.cls):
		if not (r.get("trees", []) as Array).has(k):
			said = str(CHANGES[k].get("told", TOLD))
	main.slot_note = (main.slot_note as Array) + [said, "%d talent point%s back. Spend %s on the TALENTS page." % [n, " is" if n == 1 else "s are", "it" if n == 1 else "them"]]
	return true


## THE PACK COLLAR called an animal, and there are none: whoever has one finds another of the Ranger's uniques of the same level in
## its place, in the bag, in the stash, or worn. A worn one leaves his amulet's place empty: what he gets is gloves, worn if he has
## none on, else in the first free place of his bag; with no place free it stays where the collar was, to be taken off there.
const COLLAR := "packcollar"
const FOR_COLLAR := "hairtrigger"


static func in_collars_place(loot, it: Dictionary) -> Dictionary:
	var best: Dictionary = {}
	for q in loot.unique_pieces(FOR_COLLAR):
		if best.is_empty() or absi(int(q["ilvl"]) - int(it.get("ilvl", 1))) < absi(int(best["ilvl"]) - int(it.get("ilvl", 1))):
			best = q
	return best.duplicate(true)


static func no_collar(loot, list: Array) -> void:
	for i in list.size():
		if list[i] is Dictionary and list[i].get("unique") == COLLAR:
			list[i] = in_collars_place(loot, list[i])


static func no_collar_run(loot, s: Dictionary) -> void:
	if s.get("bag") is Array:
		no_collar(loot, s["bag"])
	if not s.get("gear") is Dictionary:
		return
	var g: Dictionary = s["gear"]
	for k in g:
		if not (g[k] is Dictionary and g[k].get("unique") == COLLAR):
			continue
		var it := in_collars_place(loot, g[k])
		if g.get("gloves") == null:
			g["gloves"] = it
			g[k] = null
		elif s.get("bag") is Array and (s["bag"] as Array).has(null):
			s["bag"][(s["bag"] as Array).find(null)] = it
			g[k] = null
		elif s.get("bag") is Array and s["bag"].size() < int(loot.bag.size()):
			s["bag"].append(it)
			g[k] = null
		else:
			g[k] = it
		return
