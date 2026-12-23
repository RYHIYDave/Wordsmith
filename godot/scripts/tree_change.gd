## A TREE THAT HAS CHANGED UNDER A SAVED HERO: one rule for every hero. A switch that takes talents out of a tree, or puts others in
## their places, says so here (`CHANGES`). A saved hero who paid for one that is gone has its point back (and with it the points of
## what could only be reached through it: talents.gd clean), and is told once, in his own feed, as he comes in (main.gd say_slot_note).
##   HOW IT KNOWS: a run saved with such a switch on carries its name (`trees`, save.gd run_of; nothing is written while they are all
##   off, so the save is then as it always was). Read back with the switch as it was, nothing is done. Read back with it turned, on or
##   off, the talents of the other way are let go of. So a hero can go from one to the other and back, and never loses a point.
##   A talent that only does its old work in a new way (her Bombs Away, now Drop In) is no other talent: it stays his.
extends RefCounted

const RB := preload("res://scripts/heroes/ranger_bow.gd")
const TK := preload("res://scripts/heroes/tinkerer_turrets.gd")

## By the switch's name: whose tree; `was`, what is in it only while the switch is off; `now`, only while it is on. (Two that share an
## id but are different talents stand in both: her Contraption, which gave her the tap she now begins with, and the Energy Turrets.)
const CHANGES := {
	"rangerbow": {"cls": "ranger", "was": ["huntcompanion", "wildcompanion", "rally"], "now": ["barbedarrows", "leapingtraps", "trapshot"]},
	"tinkturrets": {"cls": "tinkerer", "was": ["contraptions", "cointoss"], "now": ["contraptions", "cointoss"]},
}
const TOLD := "Your talents have changed."


static func is_on(key: String) -> bool:
	match key:
		"rangerbow":
			return RB.RANGER_BOW_TRAPS
		"tinkturrets":
			return TK.TINK_TURRETS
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
	if not left is Array or (left as Array).size() == (r["talents"] as Array).size():
		return false
	var n := 0
	for x in r["talents"]:
		if not main.hero.talents.has(x) or not (left as Array).has(x):
			n += 1
	var first: String = RB.TOLD if main.hero.cls == "ranger" and RB.RANGER_BOW_TRAPS else TOLD
	main.slot_note = (main.slot_note as Array) + [first, "%d talent point%s back. Spend %s on the TALENTS page." % [n, " is" if n == 1 else "s are", "it" if n == 1 else "them"]]
	return true
