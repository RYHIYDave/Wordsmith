## THE QUEST TALK'S PICTURES (main.gd quest_talk_on, speech.gd talk, guide.gd quest_log, hud.gd _quest_log), for his yes: the
## quest givers' words in a box over their heads, and each quest's short line on the left of the screen, through floors 1 to 5's
## three quests in turn, a picture at each. Run with the switch set on, as a phone shows it:
##   xvfb-run -a godot --path godot --rendering-driver opengl3 -- --only=questtalk --questtalk=1 --touch=1 --phone=2532x1170 --shots=<dir>
## A line a step; its last line begins QUESTTALK: and says how many were as they should be.
extends RefCounted

var M
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("QUESTTALK %02d %s: %s" % [n, "ok" if ok else "WRONG", what])


func _log_names() -> Array:
	return M.guide.quest_log().map(func(q): return "%s: %s" % [q[0], q[1]])


func _talk() -> String:
	return str(M._speech.talk_line.get("text", ""))


func run(main, h, dir: String) -> void:
	M = main
	var loot = main.loot
	var smith := Vector2(9.5, 14.5)
	var forge := Vector2(19.5, 7.5)
	await main._wait(0.8)
	h.walked = 5.0

	# --- the wordsmith gives the first quest: his words over his head, the quest on the left
	h.world = main._spot_near(smith, 1.4, h.world)
	await main._wait(0.5)
	main.town._do("talk")
	await main._wait(0.6)
	await main._snap(dir + "/q1_the_wordsmith_asks.png")
	_line(_talk().begins_with("The ring is dark.") and _log_names().size() == 1, "the wordsmith asks: over his head '%s'; on the left %s" % [_talk(), _log_names()])
	await main._wait(float(main._speech.talk_line.get("long", 6.0)) + 0.3)
	await main._snap(dir + "/q2_the_quest_on_the_left.png")
	_line(_talk() == "" and _log_names().size() == 1, "his words gone after their time; the quest stays on the left: %s" % [_log_names()])

	# --- the stone carried
	loot.quest = "heart"
	loot.body_searched = true
	await main._wait(0.3)
	await main._snap(dir + "/q3_carrying_the_stone.png")
	_line(_log_names() == ["THE MASTER RUNE-STONE: Bring the stone to the wordsmith in town."], "carrying the stone: %s" % [_log_names()])

	# --- the stone given: the ring lit, his word; then the armourer's task
	main.town._do("give")
	var t := 0.0
	while not main._inv.visible and t < 8.0:
		await main.get_tree().process_frame
		t += main.get_process_delta_time()
	if main._inv.visible:
		main._inv.toggle()
	await main._wait(0.3)
	_line(loot.ring_lit and _log_names().is_empty(), "the stone given, the ring lit: nothing under way on the left %s" % [_log_names()])
	loot.word_tried = true
	h.world = main._spot_near(forge, 1.5, h.world)
	await main._wait(0.5)
	main.town._do("task")
	await main._wait(0.6)
	await main._snap(dir + "/q4_the_armourer_asks.png")
	_line(_talk().begins_with("The prison's furnace roars again") and _log_names().size() == 1, "the armourer asks: over his head '%s'; on the left %s" % [_talk(), _log_names()])

	# --- floor 3, the quest on the left below ground
	await main.go_to("floor3", "stairs")
	# (the floor's name card up first: the quest's line waits under it, as every line at the top does)
	var tw := 0.0
	while not main._hud.floor_card.is_empty() and tw < 10.0:
		await main.get_tree().process_frame
		tw += main.get_process_delta_time()
	await main._wait(1.0)
	await main._snap(dir + "/q5_floor_3.png")
	_line(_log_names().size() == 1 and _talk() == "", "floor 3: on the left %s; no box below ground" % [_log_names()])
	loot.furnace = "gear"
	await main._wait(0.3)
	await main._snap(dir + "/q6_the_gear_carried.png")
	_line(_log_names() == ["THE FURNACE: Set the gear in the forge crank."], "the gear carried: %s" % [_log_names()])
	loot.furnace = "out"

	# --- back in town: the armourer's word; then the wordsmith's ask for the Meldstone
	await main.go_to("town", "gate")
	await main._wait(0.8)
	h.walked = 5.0
	h.world = main._spot_near(forge, 1.5, h.world)
	await main._wait(0.5)
	main.town._do("task")
	await main._wait(0.6)
	await main._snap(dir + "/q7_the_armourer_rewards.png")
	_line(_talk().begins_with("The forge breathes easy again.") and loot.furnace == "done", "the armourer rewards: over his head '%s'; the furnace's quest %s" % [_talk(), loot.furnace])
	await main._wait(float(main._speech.talk_line.get("long", 6.0)) + 0.3)
	h.world = main._spot_near(smith, 1.4, h.world)
	await main._wait(0.5)
	main.town._do("meldask")
	await main._wait(0.6)
	await main._snap(dir + "/q8_the_wordsmith_asks_for_the_meldstone.png")
	_line(_talk().begins_with("The cult holds the prison yet.") and _log_names().size() == 1, "the wordsmith asks for the Meldstone: over his head '%s'; on the left %s" % [_talk(), _log_names()])
	loot.meld = "stone"
	await main._wait(0.3)
	_line(_log_names() == ["THE MELDSTONE: Bring the Meldstone to the wordsmith."], "the Meldstone carried: %s" % [_log_names()])
	print("QUESTTALK: %d of %d steps as they should be%s" % [n - bad.size(), n, "" if bad.is_empty() else "; not: " + str(bad)])
