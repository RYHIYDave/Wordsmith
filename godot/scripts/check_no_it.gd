## EVERY TEXT ABOUT WORDS, MELDS, TALENTS AND ATTACKS, AS THE PLAYER GETS IT (`--only=noit --shots=<dir>`): written out from the running game, its switches as they stand,
## to <dir>/texts.json, [where, text] each: docs/audit/2026-12-27/no_it/no_it.py reads it and says which do not name what they speak of. (The owner, 27 Dec 2026: “Stop
## using “it” fix the description”.)
extends RefCounted

const HEROES := ["warrior", "ranger", "mage", "brawler", "tinkerer", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]


func run(main, _hero, dir: String) -> void:
	var out: Array = []
	var W = main.Words
	var Talents := load("res://scripts/talents.gd")
	var True := load("res://scripts/cards_true.gd")
	for c in HEROES:
		main.set_class(c, true)
	var D: Dictionary = W.data()
	for w in D["words"]:
		for k in ["about", "frontText", "behindText", "monsterText"]:
			out.append(["word %s.%s" % [w, k], str(D["words"][w].get(k, ""))])
	for w in D["page"]:
		for g in D["page"][w].get("gear", []) + D["page"][w].get("gearMana", []) + [D["page"][w].get("note", "")]:
			out.append(["page %s" % w, str(g)])
	for w in D["words"]:
		if W.is_meld(w):
			out.append(["foe %s" % w, str(load("res://scripts/foe_words.gd").page(w))])
	for s in D["skills"]:
		out.append(["attack %s" % s, str(True.move(s, str(D["skills"][s].get("desc", ""))))])
	for c in HEROES:
		out.append(["hero %s" % c, str(D["classes"][c].get("blurb", ""))])
		var t: Dictionary = Talents.tree(c)
		for n in t.get("nodes", t.get("talents", [])):
			out.append(["talent %s.%s" % [c, n["id"]], str(True.talent(c, str(n["id"]), str(n["text"])))])
	# (what a word does on each attack, line by line, as ATTACKS says it)
	for c in HEROES:
		main.set_class(c, true)
		for i in 3:
			var id: String = main.hero.loadout.id(i)
			for w in D["words"]:
				for r in [W.resolve(id, [w], [], main.hero.loadout._d, c), W.resolve(id, [], [w], main.hero.loadout._d, c)]:
					for l in r["lines"].slice(1):
						out.append(["line %s.%s" % [id, w], str(l)])
	var seen := {}
	var kept: Array = []
	for q in out:
		if q[1] != "" and not seen.has(q[1]):
			seen[q[1]] = true
			kept.append(q)
	var f := FileAccess.open(dir.path_join("texts.json"), FileAccess.WRITE)
	f.store_string(JSON.stringify(kept, " "))
	f.close()
	print("NOIT %d texts, %d different" % [out.size(), kept.size()])
