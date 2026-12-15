## THE STORY'S LINES' CHECK (`--only=storylines`, story_lines.gd): with its switch off, none said and every text as before; then on,
## each place's lines said there, once, in their order among the lines round them; how many message lines are up together at the
## opening and the ending, and whether any of the story's is pushed off before it can be read (the message lines hold 5); the
## pictures at the phone's size (docs/story/2026-12-15_pictures). Last line: STORYLINES: N checks, M wrong.
extends RefCounted

const SL := preload("res://scripts/story_lines.gd")
const Save := preload("res://scripts/save.gd")
const W := preload("res://scripts/ways.gd")

var M
var h
var n := 0
var bad: Array = []
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	print(("  ok    " if ok else "  WRONG ") + what)
	if not ok:
		bad.append(what)


func _texts() -> Array:
	return M.loot.msgs.map(func(m): return str(m["text"]))


func _count(text: String) -> int:
	return _texts().filter(func(t): return t == text).size()


func _at(text: String) -> int:
	return _texts().find(text)


## Watches `texts` for `secs`: each one's life (loot.gd say) against how long it stayed up; [pushed off early, most up together].
func _watch(texts: Array, secs: float) -> Array:
	var seen := {}
	var most := 0
	var early: Array = []
	var t := 0.0
	while t < secs:
		most = maxi(most, M.loot.msgs.size())
		for m in M.loot.msgs:
			if texts.has(str(m["text"])):
				seen[str(m["text"])] = [float(m["t"]), float(m["life"])]
		for x in texts:
			if seen.has(x) and _at(x) < 0 and float(seen[x][0]) + 0.3 < float(seen[x][1]) and not early.has(x):
				early.append(x)
		await M._wait(0.1)
		t += 0.1
	return [early, most]


func _kill(m) -> void:
	if is_instance_valid(m) and not m.dead:
		m.life = 0.0
		m._die()


func _boss(kind: String):
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == kind and m.boss:
			return m
	return null


func _snap(name: String) -> void:
	if dir != "":
		await M._snap(dir + "/" + name)


func run(main, hero, shots: String) -> void:
	M = main
	h = hero
	dir = shots
	h.unhurt = true
	await M._wait(0.6)
	var D := SL.D()
	_line(not D.is_empty(), "the one file of the lines read (%s)" % SL.FILE)
	var ASK: String = preload("res://scripts/town.gd").ASK
	var R: Dictionary = M.quest610.R
	var given := str(R["text"]["rollGiven"])
	# ---- OFF: none said, every text as before ----
	SL.STORY_LINES = false
	var before: int = M.loot.msgs.size()
	_line(ASK.begins_with("The wordsmith: \"The ring is dark.") and given.begins_with("The mystic reads the roll:"), "off: the wordsmith's errand and the mystic's reading as today (the lines never touch them)")
	_line(SL.way_home(12, W.HOME_OPEN) == W.HOME_OPEN and W.HOME_OPEN == "The siege magic falters. The way home is open.", "off: floors 11 to 15's way-open line as today")
	var said_off := false
	for k in ["opening", "cult", "order", "censorFall", "mothTop", "mothFall", "ending", "firstShard", "warpedDown", "warpedFall"]:
		said_off = said_off or SL.say_once(M.loot, k, Color.WHITE)
	_line(not said_off and M.loot.msgs.size() == before and M.loot.story_said.is_empty(), "off: no place says anything, nothing marked said")
	_line(not Save.run_of(M).has("storySaid"), "off: the save as before (no storySaid)")
	# ---- ON ----
	SL.STORY_LINES = true
	var L1: Array = SL.lines("opening")
	_line(L1.size() == 2 and str(L1[0]).begins_with("You guarded a caravan"), "the opening's first line in its 'guard' form (pickOpening %s)" % D.get("pickOpening"))
	D["pickOpening"] = "plain"
	_line(str(SL.lines("opening")[0]) == "You came up the mountain with a caravan, on the trail of a wordsmith who went on ahead.", "pickOpening 'plain' gives the line with nothing new said of the hero")
	D["pickOpening"] = "guard"
	_line(str(SL.lines("warpedFall")[0]).begins_with("Like the wordsmith in the crypt"), "the last fall's line A (pickWarpedFall %s)" % D.get("pickWarpedFall"))
	# (the lessons taught, as for a hero who has walked to the wordsmith and fought down to these floors: no HOW TO PLAY over the pictures)
	M.loot.taught = true
	h.walked = 100.0
	var OP := SL.text("opening")
	# 1. THE OPENING: never to a trial's hero, in the practice room, or anywhere but the prison town
	M.trial = 1
	M.loot.msgs.clear()
	M.go_to("town", "start")
	await M._wait(2.0)
	_line(_count(OP) == 0 and not M.loot.story_said.has("opening"), "1 a trial's hero in town: no opening")
	M.trial = 0
	M.practice = true
	M.go_to("town", "start")
	await M._wait(2.0)
	_line(_count(OP) == 0 and not M.loot.story_said.has("opening"), "1 the practice room's hero in town: no opening")
	M.practice = false
	for pl in ["camp", "rim"]:
		M.go_to(pl, "start")
		await M._wait(2.0)
		_line(M.place != pl or (_count(OP) == 0 and not M.loot.story_said.has("opening")), "1 in the %s (%s): no opening" % [pl, M.place])
	# 1. THE OPENING: the first time in town
	M.loot.msgs.clear()
	M.go_to("town", "start")
	await M._wait(2.5)
	_line(_count(OP) == 1 and OP == str(L1[0]) + " " + str(L1[1]), "1 the opening: its two lines in town, as one message, in order (%s)" % [_texts()])
	await _snap("01_opening.png")
	var w := await _watch([OP], 12.0)
	_line((w[0] as Array).is_empty(), "1 the opening: neither pushed off before it is read (most up together: %d)" % w[1])
	M.go_to("town", "start")
	await M._wait(2.0)
	_line(_count(OP) == 0, "1 the opening: not said again on coming back to town")
	# 2. THE WORDSMITH'S ERRAND: his box as today; the cult's line in the message lines
	var cult := str(SL.lines("cult")[0])
	M.loot.msgs.clear()
	M.town._do("talk")
	await M._wait(0.6)
	var box := str(M._speech.talk_line.get("text", ""))
	_line(box == ASK.substr(ASK.find("\"") + 1, ASK.rfind("\"") - ASK.find("\"") - 1), "2 the wordsmith's box: his errand as today, to the letter (%d letters)" % box.length())
	_line(_count(cult) == 1, "2 the cult's line in the message lines as he gives it (%s)" % [_texts()])
	await _snap("02_wordsmith_box.png")
	M.town._do("talk")
	await M._wait(0.3)
	_line(_count(cult) == 1, "2 the cult's line once: asked again, not said again")
	await M._wait(float(M._speech.talk_line.get("long", 0.0)))
	# 3. THE MUSTER ROLL READ: her box as today; the Order's line in the message lines
	M.loot.msgs.clear()
	M.quest610._roll_given()
	await M._wait(0.6)
	var order := str(SL.lines("order")[0])
	var quote := str(M._speech.talk_line.get("text", ""))
	_line(quote.ends_with("through the sewers.") and _count(order) == 1, "3 the mystic's quote as today (%d letters); the Order's line in the message lines (%s)" % [quote.length(), _texts()])
	await _snap("03_mystic_box.png")
	await M._wait(float(M._speech.talk_line.get("long", 0.0)))
	# 4. THE WAY HOME, floors 11 to 15 (and 10 as before)
	_line(SL.way_home(10, W.HOME_OPEN) == W.HOME_OPEN and SL.way_home(16, "x") == "x", "4 floor 10 and 16 on: their way-open lines as today")
	M.go_to("floor12", "down")
	await M._wait(2.5)
	M.loot.msgs.clear()
	M.say_way("onward", true, true)
	_line(_count(str(SL.lines("wayHome")[0])) == 1 and _count(W.HOME_OPEN) == 0, "4 floor 12, the way open: the new line, not the siege's (%s)" % [_texts()])
	# 5. THE CENSOR'S FALL (the check's hero made high enough that no burst of "Level N!" lines follows a boss's fall here)
	M.loot.level = maxi(int(M.loot.level), 40)
	M.go_to("floor15", "down")
	await M._wait(3.0)
	var cz = _boss("censor")
	_line(cz != null, "5 floor 15: the Censor there")
	if cz != null:
		h.world = M._free_near(cz.world + Vector2(2.0, 0.5))
		await M._wait(1.0)
		M.loot.msgs.clear()
		_kill(cz)
		await M._wait(0.8)
		_line(_count(str(SL.lines("censorFall")[0])) == 1, "5 the Censor's fall: its line (%s)" % [_texts()])
		await _snap("05_censor_fall.png")
	# 6, 7, 8. THE TOWER TOP: the Moth's two, then the ending
	M.go_to("floor20", "down")
	await M._wait(3.0)
	var moth = _boss("moth")
	_line(moth != null and M.tower.on(), "6 floor 20: the Moth on the top, the tower's way up")
	if moth != null:
		M.loot.msgs.clear()
		M.tower._through(true)
		var g := 0.0
		while (M.tower._going or not M.tower.on_top(h.world)) and g < 8.0:
			await M._wait(0.2)
			g += 0.2
		await M._wait(0.5)
		h.world = M._free_near(moth.world + Vector2(3.0, 1.0))
		if moth.state == "sleep":
			moth.wake_up()
		var top := str(SL.lines("mothTop")[0])
		var t := 0.0
		while _count(top) == 0 and t < 8.0:
			await M._wait(0.2)
			t += 0.2
		_line(_count(top) == 1 and M.tower.shut, "6 the Moth wakes, the trapdoor slams: its line (%.1f s; on top %s, moth %s, shut %s, going %s, hero %s, moth at %s, split %s)" % [t, M.tower.on_top(h.world), moth.state, M.tower.shut, M.tower._going, h.world, moth.world, M.tower.plan.get("split")])
		await M._wait(0.6)
		await _snap("06_tower_top.png")
		_kill(moth)
		await M._wait(1.2)
		_line(_count(str(SL.lines("mothFall")[0])) == 1, "7 the Moth's fall: its line (%s)" % [_texts()])
		await _snap("07_moth_fall.png")
		await M._wait(7.0)
		_line(SL.once(M.loot, "mothTop") == false and SL.once(M.loot, "mothFall") == false, "6, 7 each once: not to be said again")
		# 8. the ending, by the floor's own way on
		M.loot.msgs.clear()
		M.ways._go()
		await M._wait(0.2)
		var E: Array = SL.lines("ending")
		var cl := "The Quiet Tower, Level 20 cleared."
		var tx := _texts()
		var ei: int = -1
		for i in tx.size():
			if str(tx[i]).begins_with("Endless mode is open"):
				ei = i
		var EN := SL.text("ending")
		_line(_at(cl) >= 0 and _at(cl) < _at(EN) and _at(EN) < ei and EN == str(E[0]) + " " + str(E[1]), "8 the ending (one message): after '%s', before 'Endless mode is open...' (%s)" % [cl, tx])
		_line(int(M.endless) >= 1, "8 floor 20 beaten: main.endless %d (the hero's 'floor 20 cleared'; loot.cleared reads %d)" % [M.endless, M.loot.cleared])
		var w8 := await _watch([EN], 3.0)
		_line((w8[0] as Array).is_empty(), "8 the ending: neither pushed off (most up together: %d)" % w8[1])
		await _snap("08_ending.png")
		if M.fanfare != null:
			await M._wait(1.0)
			await _snap("08b_ending_under_fanfare.png")
			var s = M.fanfare.get_child(0)
			s.done.emit()
			await M._wait(0.5)
		_line(_at(EN) >= 0, "8 after endless mode's splash and card: the ending still up (%s)" % [_texts()])
		await _snap("08c_ending_after_fanfare.png")
	# 10. THE FIRST SHARD
	M.quarters = 0
	M.endless = 1
	M.endless_floor = 5
	M.go_endless()
	await M._wait(2.5)
	var fb = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			fb = m
	if fb != null:
		h.world = M._free_near(fb.world + Vector2(2.5, 0))
		M.loot.on_kill(fb)
		await M._wait(0.1)
		if not M.shards._things.is_empty():
			M.loot.msgs.clear()
			h.world = M.shards._things[0]["at"]
			await M._wait(1.0)
			var sh := str(SL.lines("firstShard")[0])
			_line(_at("A Tablet Shard. 1 of 4 (kept with the stash).") >= 0 and _at(sh) == _at("A Tablet Shard. 1 of 4 (kept with the stash).") + 1, "10 the first shard: its line just after the shard's (%s)" % [_texts()])
			await _snap("10_first_shard.png")
	_line(fb != null, "10 endless 1, floor 5: its boss there")
	# 11, 12. THE LAST FIGHT
	M.final_open = true
	M.loot.msgs.clear()
	M.enter_final()
	var dn := str(SL.lines("warpedDown")[0])
	await M._wait(0.2)
	_line(_count(dn) == 0, "11 going down: not said as he goes (the arena's title to come)")
	var gt := 0.0
	var title_up_when_said := false
	while _count(dn) == 0 and gt < 12.0:
		await M._wait(0.1)
		gt += 0.1
	title_up_when_said = not M._hud.card.is_empty() or not M._hud.floor_card.is_empty()
	_line(_count(dn) == 1 and M.place == "final" and not title_up_when_said, "11 at the bottom: its line once the big title has gone (%.1f s after going down; %s)" % [gt, _texts()])
	await _snap("11_going_down.png")
	var ws = _boss("wsboss")
	if ws != null:
		h.world = M._free_near(ws.world + Vector2(2.5, 0.5))
		await M._wait(1.5)
		M.loot.msgs.clear()
		_kill(ws)
		await M._wait(1.0)
		var fl := str(SL.lines("warpedFall")[0])
		_line(_at("The Warped Wordsmith is undone.") >= 0 and _at(fl) == _at("The Warped Wordsmith is undone.") + 1, "12 his fall: its line just after 'undone' (%s)" % [_texts()])
		await _snap("12_warped_fall.png")
	_line(ws != null, "12 the last fight: the Warped Wordsmith there")
	# THE SAVE: what was said kept in the run; a save from before, what he is past counts as told
	var run: Dictionary = Save.run_of(M)
	_line(run.get("storySaid", []) is Array and (run["storySaid"] as Array).has("opening") and (run["storySaid"] as Array).has("ending"), "the run's save keeps what was said (%s)" % [run.get("storySaid")])
	var sb: Dictionary = SL.said_before({"quest_given": true, "cleared": 14}, {"way_depth": 16, "endless": 0})
	_line(sb.has("opening") and sb.has("cult") and sb.has("censorFall") and not sb.has("mothTop"), "a save from before, past floor 15: told the opening, the cult and the Censor's, not the Moth's (%s)" % [sb.keys()])
	var s15: Dictionary = SL.said_before({"quest_given": true, "cleared": 15}, {"way_depth": 1, "endless": 0})
	_line(s15.has("censorFall") and not s15.has("mothTop"), "a save from before, loot.cleared 15 (way_depth 1): told the Censor's (%s)" % [s15.keys()])
	var sc20: Dictionary = SL.said_before({"quest_given": true, "cleared": 20}, {"way_depth": 16, "endless": 0})
	_line(sc20.has("mothTop") and sc20.has("ending"), "a save from before, loot.cleared 20 (endless 0): told the Moth's and the ending (%s)" % [sc20.keys()])
	var s20: Dictionary = SL.said_before({"quest_given": true, "cleared": 19}, {"way_depth": 16, "endless": 1})
	_line(s20.has("mothTop") and s20.has("mothFall") and s20.has("ending"), "a save from before, loot.cleared 19 and endless 1 (floor 20 beaten, no endless level cleared): told the Moth's and the ending (%s)" % [s20.keys()])
	print("STORYLINES: %d checks, %d wrong" % [n, bad.size()])
	for b in bad:
		print("  WRONG: ", b)


## ROUND TWO'S PICTURES (`--only=storylines2 --storylines=1`): the givers' boxes before and after TALK_CLEAR, and with places 2 and 3
## in them (lines.json inBoxes, with TALK_CLEAR); the ending's own card (ENDING_CARD) and endless mode's card after it.
## Last line: STORYLINES2: N checks, M wrong.
func run2(main, hero, shots: String) -> void:
	M = main
	h = hero
	dir = shots
	h.unhurt = true
	await M._wait(0.6)
	SL.STORY_LINES = true
	var HUD := preload("res://scripts/hud.gd")
	var D := SL.D()
	M.loot.taught = true
	h.walked = 100.0
	M.go_to("town", "start")
	await M._wait(2.0)
	var ASK: String = preload("res://scripts/town.gd").ASK
	var cult := str(SL.lines("cult")[0])
	var order := str(SL.lines("order")[0])
	# the errand given once, so that the quest's banner stands at the top as it does when he comes back to the wordsmith
	M.town._do("talk")
	await M._wait(float(M._speech.talk_line.get("long", 0.0)) + 0.3)
	for st in [["a_before", false, false], ["b_talkclear", true, false], ["c_inboxes", true, true]]:
		HUD.TALK_CLEAR = st[1]
		D["inBoxes"] = st[2]
		M.loot.story_said.erase("cult")
		M.loot.story_said.erase("order")
		M.loot.msgs.clear()
		M.town._do("talk")
		await M._wait(0.6)
		var box := str(M._speech.talk_line.get("text", ""))
		var banner_drawn: bool = not M._hud.shown_banner.is_empty() and not (HUD.TALK_CLEAR and not M._speech.talk_line.is_empty())
		if st[2]:
			_line(box.begins_with(cult + " The ring is dark.") and _count(cult) == 0, "%s: the cult's line first in the wordsmith's box, not in the message lines (%d letters)" % [st[0], box.length()])
		else:
			_line(box.begins_with("The ring is dark.") and _count(cult) == 1, "%s: the wordsmith's box as today; the cult's line in the message lines" % st[0])
		_line(banner_drawn == (not st[1]), "%s: the quest's banner %s while he speaks" % [st[0], "drawn" if banner_drawn else "stepped aside"])
		await _snap("r2_02%s_wordsmith.png" % st[0])
		await M._wait(float(M._speech.talk_line.get("long", 0.0)) + 0.3)
		_line(M._speech.talk_line.is_empty() and not M._hud.shown_banner.is_empty(), "%s: his box gone, the banner back" % st[0])
		M.loot.msgs.clear()
		M.quest610._roll_given()
		await M._wait(0.6)
		var q := str(M._speech.talk_line.get("text", ""))
		if st[2]:
			_line(q.ends_with("through the sewers. " + order) and _count(order) == 0, "%s: the Order's line last in the mystic's box (%d letters)" % [st[0], q.length()])
		else:
			_line(q.ends_with("through the sewers.") and _count(order) == 1, "%s: the mystic's box as today; the Order's line in the message lines" % st[0])
		await _snap("r2_03%s_mystic.png" % st[0])
		await M._wait(float(M._speech.talk_line.get("long", 0.0)) + 0.3)
	HUD.TALK_CLEAR = false
	D["inBoxes"] = false
	# THE ENDING'S OWN CARD
	SL.ENDING_CARD = true
	M.loot.msgs.clear()
	M.loot.story_said.erase("ending")
	var opened: bool = M.open_endless(20)
	_line(opened and _count(SL.text("ending")) == 0, "the ending card on: endless opens, the ending not said in the message lines (%s)" % [_texts()])
	M.endless_fanfare()
	var g := 0.0
	while M.ending_card == null and g < 5.0:
		await M._wait(0.1)
		g += 0.1
	_line(M.ending_card != null and M.fanfare == null, "the ending's card up first, before endless mode's")
	await M._wait(0.8)
	await _snap("r2_08d_ending_card.png")
	if M.ending_card != null:
		M.ending_card.get_child(0).go_on()
	g = 0.0
	while M.fanfare == null and g < 5.0:
		await M._wait(0.1)
		g += 0.1
	_line(M.fanfare != null, "then endless mode's splash and card")
	await M._wait(4.0)
	await _snap("r2_08e_endless_card_after.png")
	if M.fanfare != null:
		M.fanfare.get_child(0).done.emit()
	await M._wait(0.5)
	_line(M.loot.story_said.has("ending") and _count(SL.text("ending")) == 0, "the ending told once, on its card only")
	print("STORYLINES2: %d checks, %d wrong" % [n, bad.size()])
	for b in bad:
		print("  WRONG: ", b)
