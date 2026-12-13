## LAUNCH AUDIT (text-story, 13 Dec 2026): the longest texts of each kind of card, pictured at the phone's size.
## Not part of the game: copy into godot/scripts/ of a throwaway copy, and add to main.gd beside --only=runebag:
##     if _arg("only") == "audittexts":
##         await load("res://scripts/check_audit_texts.gd").new().run(self, hero, dir); get_tree().quit(); return
## Run: --only=audittexts --paid=1 --shop=fake --classwords=1 --classmelds=1 --phone=1266x585 --touch=1 --shots=<dir>
extends RefCounted

const Words := preload("res://scripts/words.gd")
const Talents := preload("res://scripts/talents.gd")
var M
var h


func _len(wd: Dictionary) -> int:
	var n := 0
	for k in ["about", "frontText", "behindText", "monsterText"]:
		n += str(wd.get(k, "")).length()
	return n


func _card(rb, w: String, dir: String, name: String) -> void:
	rb.open_card(w)
	await M._wait(0.3)
	await M._snap("%s/%s_%s.png" % [dir, name, w])
	rb.card_scroll = 9999.0
	await M._wait(0.3)
	await M._snap("%s/%s_%s_end.png" % [dir, name, w])
	print("AUDIT card %s %s: %d characters" % [name, w, _len(Words.word(w))])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	var inv = M._inv
	var rb = inv._rb
	var loot = M.loot
	await M.go_to("town", "gate")
	await M._wait(0.8)
	loot.ring_lit = true
	loot.quest = ""
	loot.taught = true
	loot.furnace = "done"
	loot.level = 31
	loot.derive()
	var CW = load("res://scripts/class_words.gd")
	CW.bought = {"warlock": true, "tinkerer": true, "brawler": true}
	var D: Dictionary = Words.data()["words"]
	for w in D:
		loot.words[w] = 1
	await M._wait(0.3)
	# the longest of each kind: a base word, a meld, a class meld (three)
	var base := ""
	var meld := ""
	var cms: Array = []
	for w in rb.held_ids():
		var wd: Dictionary = Words.word(w)
		if bool(wd.get("classMeld", false)):
			cms.append(w)
		elif str(wd.get("kind", "")) == "meld" or str(wd.get("kind", "")) == "rank":
			if meld == "" or _len(wd) > _len(Words.word(meld)):
				meld = w
		elif base == "" or _len(wd) > _len(Words.word(base)):
			base = w
	cms.sort_custom(func(a, b): return _len(Words.word(a)) > _len(Words.word(b)))
	print("AUDIT held %d; class melds held %d" % [rb.held_ids().size(), cms.size()])
	inv.toggle()
	inv._press("tab", "attacks")
	await M._wait(0.3)
	inv._press("lex", null)
	await M._wait(0.5)
	await _card(rb, base, dir, "a1_word")
	await _card(rb, meld, dir, "a2_meld")
	for k in mini(3, cms.size()):
		await _card(rb, cms[k], dir, "a3_classmeld%d" % k)
	if rb.has_method("close_card"):
		rb.close_card()
	if inv.visible:
		inv.toggle()
	await M._wait(0.3)
	# the longest talent text of the hero's class
	var tree: Dictionary = Talents.tree(h.cls)
	var tl := ""
	var tn := 0
	for t in tree["talents"]:
		if str(t["text"]).length() > tn:
			tn = str(t["text"]).length()
			tl = str(t["id"])
	if not inv.visible:
		inv.toggle()
	inv._page = "talents"
	inv._tal.sel = tl
	await M._wait(0.4)
	await M._snap("%s/a4_talent_%s.png" % [dir, tl])
	print("AUDIT talent %s: %d characters" % [tl, tn])
	# the longest unique's card, in the bag
	var UT = load("res://scripts/unique_texts.gd")
	var best := ""
	var bn := 0
	for id in UT.TEXTS:
		var n := 0
		for l in UT.TEXTS[id]:
			n += str(l).length()
		if n > bn:
			bn = n
			best = id
	inv._page = "gear"
	inv._lex = false
	inv._press("tab", "gear")
	await M._wait(0.3)
	await M._snap("%s/a5a_gear_page.png" % dir)
	var piece = loot.unique_piece(best)
	if piece != null:
		loot.bag.append(piece)
		inv._hover = {"item": piece, "at": Vector2(140, 300)}
		inv._picked = {"action": "bag", "where": loot.bag.size() - 1, "item": piece}
		await M._wait(0.3)
		await M._snap("%s/a5_unique_%s.png" % [dir, best])
	print("AUDIT unique %s: %d characters" % [best, bn])
