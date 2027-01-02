## THE SIX NEW HEROES' TREES (six.gd): each hero's in a file of its own (tree_<id>.gd), laid into the talents' own tables as the Demon's is
## (demon_tree.gd make).
extends RefCounted

const TREES := {
	"necromancer": preload("res://scripts/heroes/tree_necromancer.gd"),
	"assassin": preload("res://scripts/heroes/tree_assassin.gd"),
	"cannoneer": preload("res://scripts/heroes/tree_cannoneer.gd"),
	"gladiator": preload("res://scripts/heroes/tree_gladiator.gd"),
	"cleric": preload("res://scripts/heroes/tree_cleric.gd"),
	"spellslinger": preload("res://scripts/heroes/tree_spellslinger.gd"),
}


static func has_node(cls: String, id: String) -> bool:
	return TREES.has(cls) and TREES[cls].NODES.has(id)


## NODES: id: [name, path, at, from, big, its words, its rune]
static func make(cls: String, like: Dictionary) -> Dictionary:
	var S = TREES[cls]
	var out := {}
	for k in like:
		var v = like[k]
		out[k] = [] if v is Array else ({} if v is Dictionary else v)
	var all: Array = []
	var by := {}
	for id in S.NODES:
		var n: Array = S.NODES[id]
		var t := {"id": id, "name": n[0], "path": n[1], "at": (n[2] as Array).duplicate(), "from": (n[3] as Array).duplicate(), "joined": (n[3] as Array).duplicate(),
			"big": n[4], "text": n[5], "word": null, "mods": [], "remade": false, "pick": null, "works": true, "rows": n[6]}
		if load("res://scripts/first/first.gd").on(cls):
			t.merge((S.get_script_constant_map().get("FIRST", {}) as Dictionary).get(id, {}), true)
		all.append(t)
		by[id] = t
	for t in all:
		for f in t["from"]:
			by[f]["joined"].append(t["id"])
	out.merge({"talents": all, "paths": S.PATHS.duplicate(true), "figures": S.FIGURES.duplicate(true), "root": null, "room": S.ROOM.duplicate(), "square": false,
		"shape": S.SHAPE, "draft": false}, true)
	return out
