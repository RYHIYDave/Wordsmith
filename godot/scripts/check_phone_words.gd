## THE PHONE'S WORDS' CHECK (`--only=phonewords`, phone_words.gd): run with `--phonewords=0` and `--phonewords=1`. Off, every line as
## before, to the letter; on, each line of the tables as its new words, a floor's title "Floor N", the small map without "M" with
## touch on, the told-words box's "TAP TO GO ON". Pictures at the phone's size, named _off or _on. Last line: PHONEWORDS: N checks, M wrong.
extends RefCounted

const PW := preload("res://scripts/phone_words.gd")

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	print(("  ok    " if ok else "  WRONG ") + what)
	if not ok:
		bad.append(what)


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	var on := PW.on()
	var sfx := "_on" if on else "_off"
	print("PHONEWORDS: the switch %s" % ("ON" if on else "OFF"))
	await M._wait(0.6)
	# THE TABLES: off, every line as before; on, its new words
	var all := {}
	for k in PW.FLOOR_WORDS:
		all[k] = PW.FLOOR_WORDS[k]
	for k in PW.RING:
		all[k] = PW.RING[k]
	var right := 0
	for k in all:
		if PW.t(k) == (all[k] if on else k):
			right += 1
	_line(right == all.size(), "every line of the tables %s (%d of %d)" % ["its new words" if on else "as before, to the letter", right, all.size()])
	_line(PW.t("Level 4!") == "Level 4!" and PW.t("The way home is open.") == "The way home is open.", "a line not in the tables is never changed")
	var tt: Dictionary = PW.title({"name": "The Warden's Tomb", "level": "Prison Level 1"})
	_line(str(tt["level"]) == ("Prison Floor 1" if on else "Prison Level 1"), "a title's 'Level N': %s" % tt["level"])
	_line(not PW.phone_from_start(), "this machine is not a phone: not counted as touched from the start (%s)" % PW.phone_from_start())
	var shown_dungeon := false
	for v in (PW.FLOOR_WORDS.values() if on else []):
		shown_dungeon = shown_dungeon or str(v).to_lower().contains("dungeon")
	_line(not shown_dungeon, "on: no new line says 'dungeon'")
	# 1. A FLOOR'S TITLE AND THE SMALL MAP
	M.way_depth = maxi(M.way_depth, 2)
	M.go_to("floor2", "down")
	await M._wait(1.2)
	_line(M.place_title() == ("Prison Floor 2" if on else "Prison Level 2"), "floor 2's title: '%s'" % M.place_title())
	var corner: String = M._hud._place_name()
	_line(corner == ("Prison Floor 2" if on else "Prison Level 2"), "the place's name at the top left: '%s'" % corner)
	var cardl: String = str(M._hud.floor_card.get("level", ""))
	_line(cardl == ("Prison Floor 2" if on else "Prison Level 2"), "the floor's card as he comes in: '%s'" % cardl)
	await M._snap(dir + "/01_title_and_map" + sfx + ".png")
	await M._wait(3.5)
	await M._snap(dir + "/01b_small_map" + sfx + ".png")
	# 2. THE TOLD-WORDS BOX
	M.show_words("The wordsmith: \"The ring is dark. Find him. Bring me the stone.\"")
	await M._wait(0.4)
	await M._snap(dir + "/02_words_box" + sfx + ".png")
	M.show_words("")
	# 3. THE WELCOME LINE AND THE RESUME LINE
	M.loot.msgs.clear()
	M.last_floor = 2
	var wl: String = M.welcome_line()
	_line(wl.contains("floor") == on and wl.contains("dungeon") == (not on), "the welcome line: '%s'" % wl)
	M.loot.say(wl, Color.WHITE)
	await M._wait(0.3)
	await M._snap(dir + "/03_welcome" + sfx + ".png")
	var rs: String = preload("res://scripts/save.gd").line_of({"level": 3, "depth": 2, "mode": "normal"})
	_line(rs == ("level 3, floor 2" if on else "level 3, dungeon 2"), "the save's line on the start screen: '%s'" % rs)
	# 4. THE RING LINE, in the gear screen before the ring is lit
	M.go_to("town", "start")
	await M._wait(1.5)
	M.loot.ring_lit = false
	M.loot.quest = ""
	M.loot.words = {}
	M._inv.toggle()
	await M._wait(0.6)
	await M._snap(dir + "/04_ring_line" + sfx + ".png")
	M._inv.toggle()
	print("PHONEWORDS: %d checks, %d wrong" % [n, bad.size()])
	for b in bad:
		print("  WRONG: ", b)
