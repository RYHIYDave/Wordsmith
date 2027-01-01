## ONE LIFE, ITS CHECK AND PICTURES (one_life.gd, ad_revive.gd, minimap.gd), a line a step (OK or WRONG):
##   `--only=onelife --onelife=1 --ad=fake --shop=fake --shots=<dir>`: on a floor and at a boss, a fall with the revive (named, a
##   second in which nothing answers, half his life, once a floor) and without it (lost; the last screen); an ad that does not come;
##   endless; the save in a fight, on the question and after LET GO; a game closed on the question, asked again; a saved Normal hero
##   told once; the hero cards.
##     `--part=town`: its second half alone: closed on the question, a saved hero told once, the cards.
##   `--only=onelife --onelife=0 --ad=fake --shop=fake`: THE SWITCH OFF: the fall, the boss fought again, the save, the cards as before.
##   `--only=onelife_live --onelife=1 --ad=fake --shop=fake`: as in play, through the game begun again: lost, "Next hero", the cards.
extends RefCounted

const OneLife := preload("res://scripts/one_life.gd")
const Save := preload("res://scripts/save.gd")
## (live: 0 before the fall, 1 once the game has begun again)
static var stage := 0
static var stash_was := 0

var M
var h
var R
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("ONELIFE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += 1.0 / 30.0


func _until(cond: Callable, secs: float) -> bool:
	var t := 0.0
	while t < secs:
		if cond.call():
			return true
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	return cond.call()


## A blow of `src`'s that kills him.
func _kill(src) -> void:
	# (nothing touches him while a boss's entrance holds him, scene_safe.gd: struck once it has let him go)
	h.unhurt = true
	await _until(func() -> bool: return not h.untouched(), 30.0)
	h.unhurt = false
	for i in 90:
		if not h.alive:
			return
		h.hurt_by(h.max_life * 20.0, "phys", [], {}, src)
		await M.get_tree().process_frame


## Beside the nearest of the floor's own (or its boss), woken.
func _beside(boss: bool):
	h.unhurt = true
	var pick = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and bool(m.boss) == boss and (pick == null or m.world.distance_to(h.world) < pick.world.distance_to(h.world)):
			pick = m
	if pick == null:
		return null
	h.world = M._spot_near(pick.world, 1.8, h.world)
	h._place()
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 8.0:
			m.wake_up()
	await _run(1.2)
	return pick


func _file_run():
	return Save.read().get("run")


## (after a last screen looked at: up again where he is, the screen gone)
func _up() -> void:
	M._mini.open = ""
	M.get_tree().paused = false
	h._back()
	M._fell_for = -1.0
	if R != null:
		R.state = ""
	await _run(0.3)


func _floor(f: int) -> void:
	await M.go_to("floor%d" % f, "down")
	await _run(1.5)
	h.walked = 1000.0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	R = M._revive
	M.loot.taught = true
	h.walked = 1000.0
	if OneLife.on():
		# (as a hero some way on: things in the stash, words in the Lexicon, so that the last screen has something to say)
		for i in 7:
			M.loot.stash[i] = {"slot": "ring", "name": "check", "rarity": 1}
		M.loot.lexicon = {"fire": 6, "frost": 3}
	M.entry = Save.run_of(M).duplicate(true)
	if OneLife.on() and M._arg("part") == "town":
		await _on_town({})
	elif OneLife.on():
		await _on()
	else:
		await _off()
	if FileAccess.file_exists(Save.PATH):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(Save.PATH))
	print("ONELIFE: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])


func _question(what: String, by: String) -> void:
	var up: bool = await _until(func() -> bool: return R.state == "asking", 2.0)
	R.press("yes")
	R.press("no")
	var held: bool = R.state == "asking"
	var said := OneLife.killed_line(h)
	_line(up and held and said.to_lower().contains(by.to_lower()) and M._fell_for < 0.0 and M.get_tree().paused,
		"%s: the question up, the game held, nothing counted; \"%s\"; both buttons pressed at once answer nothing" % [what, said])


## The line that says where he fell: with the portal on the floor he is on by its number (this check goes straight to the next place, so the portal is still on its first),
## else the dungeon's.
func _fell_where(depth: int) -> String:
	if M.PortalRun.on():
		return "Fell on Floor %d, " % M.PortalRun.level(M)
	return str(preload("res://scripts/phone_words.gd").f("Fell in dungeon %d", [depth]))


func _lost(what: String, depth: int) -> void:
	var d0: int = M.deaths
	var up: bool = await _until(func() -> bool: return M._mini.open == "death", 3.0)
	M._mini._press("death")
	var held: bool = M._mini.open == "death"
	await _run(1.2)
	var i: Dictionary = M.death_info()
	_line(up and held and i["title"] == "YOU DIED" and i["button"] == "Next hero" and ", ".join(i["rows"]).contains("Killed by") and ", ".join(i["rows"]).contains(_fell_where(depth)) and M.fall_lost.is_empty(),
		"%s: lost: %s; \"%s\"; its button \"%s\", dead for its first second; heroes lost %d" % [what, ", ".join(i["rows"]), i["after"], i["button"], maxi(d0, M.deaths)])


func _on() -> void:
	_line(R != null, "the revive is made with the switch, AD_REVIVE itself off")
	_line(Save.line_of({"level": 7, "depth": 3, "mode": "hardcore"}).find("Hardcore") < 0 and M.endless_warn() != "Hardcore", "no word of Hardcore: a saved hero \"%s\"; the endless card \"%s\"" % [Save.line_of({"level": 7, "depth": 3, "mode": "hardcore"}), M.endless_warn()])
	# ON A FLOOR, saving as in play
	var m = await _beside(false)
	M.saving = true
	M.notification(Node.NOTIFICATION_APPLICATION_FOCUS_OUT)
	var r = _file_run()
	_line(r is Dictionary and not r.has("fallen"), "the game put away in the middle of a fight: his run kept, no fall in it")
	var nm := str(m.title)
	await _kill(m)
	await _question("fallen on a floor to %s" % nm, nm)
	r = _file_run()
	_line(r is Dictionary and r.get("fallen") is Dictionary and str(r["fallen"]["place"]) == str(M.place), "closed on the question he is not lost: his run kept, the fall with it (%s)" % str(r.get("fallen") if r is Dictionary else null))
	var kept: Dictionary = r if r is Dictionary else {}
	await _run(0.2)
	await M._snap(dir + "/1_question_first_second.png")
	await _run(1.0)
	await M._snap(dir + "/1_question.png")
	R._ads.answer = "closed"
	R.press("yes")
	await _until(func() -> bool: return R.state == "asking", 5.0)
	_line(R.state == "asking" and R._note != "" and not R.for_nothing() and not h.alive, "the ad shut before its end: the question again (\"%s\"), he is not lost" % R._note)
	await _run(1.2)
	R._ads.answer = "reward"
	R.press("yes")
	var up: bool = await _until(func() -> bool: return h.alive, 6.0)
	var half: float = h.life / h.max_life
	_line(up and absf(half - OneLife.LIFE_BACK) < 0.02 and h._invuln > 0.0 and M.deaths == 0, "the ad watched: up where he fell with %d%% of his life, shielded; no hero lost" % roundi(half * 100.0))
	await _run(0.15)
	await M._snap(dir + "/2_risen.png")
	r = _file_run()
	_line(r is Dictionary and not r.has("fallen") and str(r.get("risenOn", "")) == str(M.place), "saved risen, the floor he rose on kept with him (%s)" % str(r.get("risenOn", "") if r is Dictionary else ""))
	await _run(2.4)
	await _kill(m if is_instance_valid(m) and not m.dead else null)
	await _run(1.2)
	_line(R.state != "asking", "the second fall on the same floor: no question")
	await _lost("the second fall on the floor", 1)
	var f: Dictionary = Save.read()
	_line(f.has("run") and f["run"] == null and f["meta"].get("stash") is Array and int(f["meta"]["deaths"]) == 1, "the save: no run, the stash and the Lexicon kept, one hero lost")
	await M._snap(dir + "/3_lost.png")
	M.saving = false
	await _up()
	# AT A BOSS
	await _floor(2)
	var b = await _beside(true)
	M.boss_fight_begun(h.world)
	await _kill(b)
	_line(not M.retry_here(), "fallen in the boss's fight: he does not wake outside the hall")
	await _question("fallen to the boss of floor 2", str(b.def.get("name", b.title)).split(" ")[-1])
	await _run(1.2)
	R.press("yes")
	await _until(func() -> bool: return h.alive, 6.0)
	_line(h.alive and absf(h.life / h.max_life - 0.5) < 0.02 and is_instance_valid(b) and not b.dead, "risen in the boss's fight at half his life, the boss still there")
	await _run(2.4)
	await _kill(b)
	await _lost("the second fall, to the boss", 2)
	await M._snap(dir + "/4_lost_to_the_boss.png")
	await _up()
	await _floor(3)
	await _kill(null)
	await _until(func() -> bool: return R.state == "asking", 2.0)
	await _run(1.2)
	Input.action_press("pause")
	await _run(0.1)
	Input.action_release("pause")
	_line(R.state == "asking", "Escape (Android's back) on the question lets nobody go")
	R.press("no")
	await _lost("LET GO", 3)
	await _up()
	# NO AD TO BE HAD: none came, as asked for; and none to ask
	await _floor(4)
	# (as _kill: nothing touches him while the floor's arrival holds him)
	h.unhurt = true
	await _until(func() -> bool: return not h.untouched(), 30.0)
	h.unhurt = false
	h.struck_by = ""
	h.trap_by = "a spike trap"
	for i in 90:
		if not h.alive:
			break
		h._invuln = 0.0
		h.hurt(h.max_life * 50.0, true)
		await M.get_tree().process_frame
	h.trap_by = ""
	await _until(func() -> bool: return R.state == "asking", 2.0)
	_line(R.state == "asking" and OneLife.killed_line(h) == "Killed by a spike trap", "a trap by its name: \"%s\"" % OneLife.killed_line(h))
	await _run(1.2)
	_line(not R.for_nothing(), "an ad to be had: WATCH AND RISE")
	R._ads.answer = "no_fill"
	R.press("yes")
	await _run(1.2)
	var after_none: bool = R.state == "asking" and R.for_nothing()
	R._ads.can = false
	await M._snap(dir + "/8_no_ad.png")
	R.press("yes")
	await _run(0.2)
	_line(after_none and h.alive and R.how == "free" and absf(h.life / h.max_life - 0.5) < 0.02, "no ad came: RISE AGAIN, for nothing, half his life")
	R._ads.can = true
	R._ads.answer = "reward"
	await _run(2.4)
	# ENDLESS
	M.in_endless = true
	R.used_on = ""
	var spent: bool = R.can_offer()
	M.risen_on = ""
	# (ONE RUN: past the twentieth floor he may rise once a floor as anywhere, main.gd: "nothing to warn of"; without it never)
	_line(not spent and R.can_offer() == M.OneRun.on() and not M.will_wake(), "on an endless level: %s; he does not wake in town" % ("one rise, as on every floor" if M.OneRun.on() else "no revive, lost, as before"))
	M.in_endless = false
	await _on_town(kept)


## `run` put back as a save is. He has had the wordsmith's first talk, as whoever has been on a floor has: it opens by itself and would hold the game (town_talk.gd by_itself).
func _put_back(run_: Dictionary) -> void:
	Save.restore_run(M, run_)
	load("res://scripts/town_talk.gd").told(M)["met"] = true


## (`--part=town`: this half alone, on a run as the first half would leave it)
func _on_town(kept: Dictionary) -> void:
	if kept.is_empty():
		kept = JSON.parse_string(JSON.stringify(Save.run_of(M)))
		kept["fallen"] = {"place": "floor1", "depth": 1, "by": "a Bone Archer", "of": ""}
	# A GAME CLOSED ON THE QUESTION, carried on in his town
	await M.go_to("town", "start")
	await _run(1.0)
	kept["oneLife"] = true
	_put_back(JSON.parse_string(JSON.stringify(kept)))
	M._restored = kept
	var asked: bool = await _until(func() -> bool: return R.state == "asking", 1.0)
	await _run(1.2)
	R.press("yes")
	await _until(func() -> bool: return h.alive, 6.0)
	_line(asked and h.alive and R.used_on == str(kept["fallen"]["place"]) and M.fallen_run.is_empty(), "closed on the question and carried on: asked again, risen in his town, his one rise of %s spent" % R.used_on)
	await _run(2.4)
	_put_back(JSON.parse_string(JSON.stringify(kept)))
	await _until(func() -> bool: return R.state == "asking", 1.0)
	await _run(1.2)
	R.press("no")
	await _lost("asked again and let go", 1)
	await _up()
	# A NORMAL HERO SAVED BEFORE IT
	var old: Dictionary = Save.run_of(M)
	for k in ["oneLife", "risenOn", "fallen"]:
		old.erase(k)
	old["mode"] = "normal"
	_put_back(old)
	M._restored = old
	var told: bool = await _until(func() -> bool: return M._mini.open == "onelife", 1.0)
	M._mini._press("onelife")
	var held: bool = M._mini.open == "onelife"
	await _run(1.2)
	await M._snap(dir + "/5_told_once.png")
	M._mini._press("onelife")
	await _run(0.5)
	var after: Dictionary = Save.run_of(M)
	var hard: Dictionary = old.duplicate(true)
	hard["mode"] = "hardcore"
	_put_back(hard)
	M._restored = hard
	var told_h: bool = await _until(func() -> bool: return M._mini.open == "onelife", 1.0)
	await _run(1.2)
	M._mini._press("onelife")
	await _run(0.5)
	_line(told_h and str(OneLife.told("hardcore")).contains("always had one life"), "a saved Hardcore hero told once, in words of his own")
	_line(told and held and h.alive and M._mini.open == "" and after.get("oneLife") == true and after["level"] == old["level"], "a saved Normal hero: alive as he was, told once in his town, and it is kept that he was")
	_put_back(after)
	await _run(1.0)
	_line(M._mini.open == "", "carried on again: not told again")
	# THE HERO CARDS
	M.next_mode = "hardcore"
	var ts = M.title_up("town")
	ts.open_cards()
	await _run(0.6)
	_line(ts.cards.no_mode and ts.cards.one_life, "the hero cards: no mode to choose, the line that says what every hero is")
	await M._snap(dir + "/6_cards.png")
	M._title_down()
	# THE ENDLESS LEVELS' SPLASH, its word another
	var layer := CanvasLayer.new()
	layer.layer = 45
	var s := preload("res://scripts/endless_splash.gd").new()
	s.main = M
	s.sfx = M.sfx
	layer.add_child(s)
	M.add_child(layer)
	await _run(0.2)
	s.hold = true
	s.t = 2.6
	s.queue_redraw()
	await _run(0.2)
	_line(s.hard() == "A HERO WHO FALLS CANNOT RISE AGAIN", "the endless splash strikes \"%s\"" % s.hard())
	await M._snap(dir + "/7_endless.png")
	layer.queue_free()


func _off() -> void:
	_line(not OneLife.ONE_LIFE and R == null, "the switch off: nothing of it, no revive made")
	var m = await _beside(false)
	M.hero_mode = "normal"
	await _kill(m)
	var up: bool = await _until(func() -> bool: return M._mini.open == "death", 2.6)
	var i: Dictionary = M.death_info()
	M._mini._press("death")
	await _run(0.2)
	_line(up and i["title"] == "YOU FELL" and i["button"] == "Back to town" and h.struck_by == "" and h.alive, "a Normal hero falls: YOU FELL, \"%s\", nothing named, its button answers at once, as before" % i["line"])
	M.hero_mode = "hardcore"
	await _kill(null)
	await _until(func() -> bool: return M._mini.open == "death", 2.6)
	i = M.death_info()
	_line(i["title"] == "YOU DIED" and i["button"] == "New run" and i["rows"].size() == 3, "a Hardcore hero falls: YOU DIED, \"New run\", as before")
	await _up()
	M.hero_mode = "normal"
	await _floor(2)
	var b = await _beside(true)
	M.boss_fight_begun(h.world)
	await _kill(b)
	_line(M.retry_here(), "fallen to a boss: he wakes outside the hall, as before")
	await _until(func() -> bool: return M._mini.open == "death", 2.6)
	M._mini._press("death")
	await _run(0.5)
	var run_: Dictionary = Save.run_of(M)
	_line(h.alive and not run_.has("oneLife") and not run_.has("risenOn") and not run_.has("fallen"), "up again there; nothing new in the save")
	_line(Save.line_of({"level": 7, "depth": 3, "mode": "hardcore"}).ends_with(", Hardcore") and M.endless_warn() == "Hardcore", "Hardcore's words as before")
	var ts = M.title_up("town")
	ts.open_cards()
	await _run(0.4)
	_line(not ts.cards.no_mode and not ts.cards.one_life, "the hero cards with their mode, as before")
	M._title_down()


## AS IN PLAY: a hero lost on a floor, "Next hero" pressed, the game begun again.
func live(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	R = M._revive
	await _run(0.5)
	if stage == 0:
		M.entry = Save.run_of(M).duplicate(true)
		M.loot.stash[0] = {"slot": "ring", "name": "check", "rarity": 1}
		stash_was = M.loot.stash.filter(func(x): return x != null).size()
		M.risen_on = str(M.place)
		await _kill(null)
		await _until(func() -> bool: return M._mini.open == "death", 3.0)
		await _run(1.2)
		stage = 1
		M._mini._press("death")
		return
	if stage == 2:
		# (a test hero of the level select, floor 3, lost)
		stage = 3
		M.risen_on = str(M.place)
		await _kill(null)
		await _until(func() -> bool: return M._mini.open == "death", 3.0)
		await _run(1.2)
		M._mini._press("death")
		return
	if stage == 3:
		_line(M.trial == 3 and h.alive and h.cls == "mage" and M.place == "floor3" and M._title == null and M._mini.open == "", "a test hero of the level select lost: the same made again (%s, floor %d)" % [h.cls, M.trial])
		print("ONELIFE LIVE: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])
		M.get_tree().quit()
		return
	var ts = M._title.get_child(0) if M._title != null else null
	_line(ts != null and ts.cards != null and M._restored.is_empty() and ts.cards.one_life, "as in play: lost, \"Next hero\": the game begun again at the hero cards, no hero saved")
	_line(M.loot.stash.filter(func(x): return x != null).size() == stash_was and M.deaths == 1, "the stash kept (%d item), one hero lost" % stash_was)
	M._title_picked("ranger", "hardcore", "floor1")
	await _run(0.5)
	var r = _file_run()
	_line(h.cls == "ranger" and M.hero_mode == "normal" and r is Dictionary and r.get("oneLife") == true and M._mini.open == "", "the next hero begun, the one kind, nothing to tell; the stash his to open")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(Save.PATH))
	print("ONELIFE LIVE: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: %s" % [bad]])
	stage = 2
	M.new_hero = {"cls": "mage", "trial": 3}
	M._begin_again()
