## THE PHONE'S WORDS' CHECK (`--only=phonewords`, phone_words.gd): run with `--phonewords=0` and `--phonewords=1`. Off, every line as
## before, to the letter; on, a floor named by its own name where a line names one floor by its number, the card's small line "Prison,
## Floor 2", the small map without "M" with touch on, "TAP TO GO ON", the ring line. Pictures at the phone's size, named _off or _on.
## Last line: PHONEWORDS: N checks, M wrong.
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
	# THE LINES
	var want := {
		PW.f("Welcome back. The gate leads to dungeon %d.", [2]): "Welcome back. The gate leads to the Headsman's Yard." if on else "Welcome back. The gate leads to dungeon 2.",
		PW.f("Welcome back. The stairs lead to dungeon 1."): "Welcome back. The stairs lead to the Warden's Tomb." if on else "Welcome back. The stairs lead to dungeon 1.",
		PW.f("Fell in dungeon %d", [14]): "Fell in the Physician's Theatre" if on else "Fell in dungeon 14",
		PW.f("Fell in dungeon %d", [0]): "Fell in dungeon 0",
		PW.f("You wake in dungeon 1."): "You wake in the Warden's Tomb." if on else "You wake in dungeon 1.",
		PW.f("Back to dungeon 1"): "Back to the Warden's Tomb" if on else "Back to dungeon 1",
		PW.f("RESPAWN IN DUNGEON 1"): "RESPAWN IN THE WARDEN'S TOMB" if on else "RESPAWN IN DUNGEON 1",
		PW.f("level %d, dungeon %d%s", [3, 14, ", Hardcore"]): "level 3, the Physician's Theatre, Hardcore" if on else "level 3, dungeon 14, Hardcore",
		PW.f("%s, level %d, dungeon %d%s", ["Warrior", 3, 2, ""]): "Warrior, level 3, the Headsman's Yard" if on else "Warrior, level 3, dungeon 2",
		PW.f("No word found yet. The first lies in a satchel, half way through the first dungeon."): "No word found yet. The first lies in a satchel, half way through the Warden's Tomb." if on else "No word found yet. The first lies in a satchel, half way through the first dungeon.",
		PW.t("No word slots until his ring is lit."): "Word slots open once the wordsmith's ring of stones is lit." if on else "No word slots until his ring is lit.",
		PW.card_line("The House of Quiet, Level 14"): "" if on else "The House of Quiet, Level 14",
		PW.f("E: Waypoint: to dungeon %d", [11]): "E: Waypoint: to the Crier's Square" if on else "E: Waypoint: to dungeon 11",
		PW.f("what you found in dungeon %d (%s)", [5, "2 words"]): "what you found in the Fleshmancer's Lair (2 words)" if on else "what you found in dungeon 5 (2 words)",
		PW.place_of({"name": "The Headsman's Yard", "level": "Prison Level 2"}): "The Headsman's Yard" if on else "Prison Level 2",
	}
	for k in want:
		_line(k == want[k], "'%s'" % k)
	_line(PW.t("Level 4!") == "Level 4!" and PW.t("%d dungeon%s cleared, %d monsters slain") == "%d dungeon%s cleared, %d monsters slain", "a line not in the tables, or one that counts floors, never changed")
	var all20 := true
	for i in range(1, 21):
		all20 = all20 and PW.name_of(i) != ""
	_line(all20 and PW.name_of(14) == "The Physician's Theatre", "every floor 1 to 20 has its name from the cards' table (floor 14: %s)" % PW.name_of(14))
	_line(not PW.phone_from_start(), "this machine is not a phone: not counted as touched from the start (%s)" % PW.phone_from_start())
	# 1. FLOOR 2: the top left and the card
	M.way_depth = maxi(M.way_depth, 20)
	M.go_to("floor2", "down")
	await M._wait(1.2)
	var corner: String = M._hud._place_name()
	_line(corner == ("The Headsman's Yard" if on else "Prison Level 2"), "the place's name at the top left: '%s'" % corner)
	var cardl: String = str(M._hud.floor_card.get("level", ""))
	_line(cardl == ("" if on else "Prison Level 2"), "the floor's card's small line: '%s'" % cardl)
	await M._snap(dir + "/01_title_and_map" + sfx + ".png")
	await M._wait(3.5)
	await M._snap(dir + "/01b_small_map" + sfx + ".png")
	# 2. THE TOLD-WORDS BOX
	M.show_words("The wordsmith: \"The ring is dark. Find him. Bring me the stone.\"")
	await M._wait(0.4)
	await M._snap(dir + "/02_words_box" + sfx + ".png")
	M.show_words("")
	# 3. THE WELCOME LINE
	M.loot.msgs.clear()
	M.last_floor = 2
	var wl: String = M.welcome_line()
	M.loot.say(wl, Color.WHITE)
	await M._wait(0.3)
	await M._snap(dir + "/03_welcome" + sfx + ".png")
	# 5. THE LONGEST NAME AT THE TOP LEFT, a quest's banner up, THUMBS_CLEAR on
	preload("res://scripts/thumbs.gd").THUMBS_CLEAR = true
	M.go_to("floor14", "down")
	await M._wait(4.5)
	var c14: String = M._hud._place_name()
	_line(c14 == ("The Physician's Theatre" if on else "The House of Quiet, Level 14"), "floor 14's name at the top left: '%s'; the banner %s" % [c14, M._hud.shown_banner.get("text", "(none)")])
	await M._snap(dir + "/05_longest_name_banner" + sfx + ".png")
	preload("res://scripts/thumbs.gd").THUMBS_CLEAR = false
	# 6. THE DEATH SCREEN
	M.fall_depth = 14
	M.fall_endless = 0
	M.fall_below = false
	M._mini.open = "death"
	await M._wait(0.5)
	var di: Dictionary = M.death_info()
	var rows := " / ".join(di.get("rows", []))
	_line(rows.contains("Fell in the Physician's Theatre" if on else "Fell in dungeon 14"), "the death screen: %s" % rows)
	await M._snap(dir + "/06_death_screen" + sfx + ".png")
	M._mini.open = ""
	M.get_tree().paused = false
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
	# 8. THE WAYPOINT'S LINE in town (the line that named a floor by its number: "Waypoint: to dungeon N")
	M.way_depth = 5
	h.world = M._free_near(M._way.at + Vector2(0.6, 0.6))
	await M._wait(0.8)
	# (the waypoint wakes as he first walks up to it: woken here as if he had)
	M._way.awake = true
	h.world = M._way.at + Vector2(0.4, 0.4)
	await M._wait(0.4)
	var wp: Array = M._way.prompt()
	_line(str(wp[0]) == ("E: Waypoint: to the Fleshmancer's Lair" if on else "E: Waypoint: to dungeon 5"), "the waypoint's line: '%s'" % wp[0])
	await M._snap(dir + "/08_waypoint_line" + sfx + ".png")
	# 7. THE START SCREEN: a saved hero's CONTINUE line, the longest name
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	ts.resume = PW.f("%s, level %d, dungeon %d%s", ["Warrior", 3, 14, ", Hardcore"])
	ts.saved_cls = "warrior"
	await M._wait(0.8)
	await M._snap(dir + "/07_start_screen" + sfx + ".png")
	print("PHONEWORDS: %d checks, %d wrong" % [n, bad.size()])
	for b in bad:
		print("  WRONG: ", b)
