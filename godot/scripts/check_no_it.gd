## EVERY TEXT ABOUT WORDS, MELDS, TALENTS AND ATTACKS, AS THE PLAYER GETS IT (`--only=noit --shots=<dir>`): written out from the running game, its switches as they stand,
## to <dir>/texts.json, [where, text] each: docs/audit/2026-12-27/no_it/no_it.py reads it and says which do not name what they speak of. (The owner, 27 Dec 2026: “Stop
## using “it” fix the description”.)
extends RefCounted

const HEROES := ["warrior", "ranger", "mage", "brawler", "tinkerer", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]


## `--part=fit` (with a screen): every word read on the smallest panel there is for it (the wordsmith's shelf on a phone, 525 x 280 dots), each of its four texts:
## how many lose a line at the panel's foot (pages_anew.gd word_panel draws no line past it).
func _fit(main) -> void:
	var P := load("res://scripts/pages_anew.gd")
	var S := preload("res://scripts/slate.gd")
	var L = main.loot
	var ci := Control.new()
	var layer := CanvasLayer.new()
	layer.layer = 100
	main.add_child(layer)
	layer.add_child(ci)
	var now := ["power", "front"]
	var drawn: Array = [[]]
	ci.draw.connect(func():
		drawn[0] = []
		P.word_panel(ci, L, "", Rect2(100, 180, 525, 280), now[0], now[1]))
	S.ear = func(_kind, c, _r, s, _n, _al, _c, _sh):
		if c == ci:
			drawn[0].append(s)
	var n := 0
	if main._place != null:
		main._place.visible = false
	var cut: Array = []
	for w in main.Words.data()["words"]:
		for side in ["front", "behind", "gear", "monster"]:
			L._know(w)[side] = true
			now[0] = w
			now[1] = side
			ci.queue_redraw()
			await main.get_tree().process_frame
			await RenderingServer.frame_post_draw
			var want: String = str(P.word_text(L, w, side)[0]).replace("\n", " ").strip_edges()
			var got := " ".join(PackedStringArray(drawn[0]))
			n += 1
			if want != "" and not got.contains(want.get_slice(" ", want.get_slice_count(" ") - 1)) or not got.ends_with(want.right(12)):
				cut.append("%s.%s" % [w, side])
	S.ear = Callable()
	print("NOIT FIT %d texts of words on the small panel, %d cut off: %s" % [n, cut.size(), cut])


func run(main, _hero, dir: String) -> void:
	if main._arg("part") == "fit":
		await _fit(main)
		return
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
	if main._arg("part") == "says":
		_says(kept)
		return
	var f := FileAccess.open(dir.path_join("texts.json"), FileAccess.WRITE)
	f.store_string(JSON.stringify(kept, " "))
	f.close()
	print("NOIT %d texts, %d different" % [out.size(), kept.size()])


## THE FOUR RULES (say_rules.json; `--only=noit --part=says`, no screen needed): every text the cards show, as the running game has it, sentence by sentence: what names
## nothing, says not what happens, says not how much. The last line must say 0 fail, before every update (docs/handoff.md). (The owner, 27 Dec 2026: “Describe what is happening.”)
func _says(kept: Array) -> void:
	var rules: Array = []
	for r in JSON.parse_string(FileAccess.get_file_as_string("res://scripts/say_rules.json"))["rules"]:
		var x := RegEx.new()
		x.compile("(?i)" + str(r[1]))
		rules.append([r[0], x])
	var ok: Array = JSON.parse_string(FileAccess.get_file_as_string("res://scripts/say_ok.json"))
	var cut := RegEx.new()
	cut.compile("(?<=[.!?])\\s+|\\n")
	var seen := {}
	var bad := 0
	for q in kept:
		for s in cut.sub(str(q[1]), "\u0001", true).split("\u0001"):
			if seen.has(s) or s in ok:
				continue
			seen[s] = true
			for r in rules:
				if (r[1] as RegEx).search(s) != null:
					bad += 1
					print("NOIT %s | %s | %s" % [r[0], q[0], s])
					break
	print("NOIT SAYS %d texts, %d sentences, %d fail" % [kept.size(), seen.size(), bad])
