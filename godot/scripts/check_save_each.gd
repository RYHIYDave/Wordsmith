## A SAVE EACH, ITS CHECK (save.gd SAVE_EACH; main.gd _title_picked, _title_carried, end_run, _fallen, title_up; the class cards):
## `--only=saveeach --shots=<dir>`. The game's own steps, each one's file read back from the disk (the game's begin-again held off,
## so that the check goes on: what it would bring back is brought back as _ready brings a save back: restore_meta, restore_run,
## set_class, restore_talents, restore_bought). A line a case, OK or WRONG; SAVEEACH: N checks, M wrong.
##   1 today's file (no `heroes`), read with the switch on, brings back the same hero as with it off, key for key; written again it
##     keeps every key of the old run;
##   2 two and then three heroes saved in turn, each brought back equal to what was saved; the Lexicon and the stash the same for all;
##   3 one hero started over: that one gone, the others kept;
##   4 "End run", and a Hardcore hero's death: that one gone, the others kept;
##   5 CONTINUE: the hero last played; with him gone, the start screen offers no CONTINUE and the class cards the heroes still saved;
##   6 the switch off: the file byte for byte today's for the same state; other heroes' runs already in the file kept;
##   7 a write cut short at each of the four steps (save.gd write_text): still a whole save, every hero in it.
extends RefCounted

const Save := preload("res://scripts/save.gd")
var M
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SAVEEACH %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _file() -> Dictionary:
	if not FileAccess.file_exists(Save.PATH):
		return {}
	var d = JSON.parse_string(FileAccess.get_file_as_string(Save.PATH))
	return d if d is Dictionary else {}


func _clear() -> void:
	for p in [Save.PATH, Save.NEW, Save.BAK]:
		if FileAccess.file_exists(p):
			DirAccess.remove_absolute(p)
	Save.others = {}


## A hero brought back from a run, as _ready brings a save back (the meta first, where given).
func _bring_back(run: Dictionary, meta = null) -> void:
	if meta is Dictionary:
		Save.restore_meta(M, meta)
	Save.restore_run(M, run)
	M._restored = run
	M.set_class(str(run.get("cls", "warrior")), false)
	M.restore_talents(run)
	Save.restore_bought(M, run)


## A hero of a class as the game would write him: a test hero for floor `d` brought back and written, then that brought back and
## written again (a test hero is made with the floor's talents whatever his level: the first bringing back keeps only those his
## level allows, talents.gd clean, as it does for any save; the second is the run as the game keeps it).
func _hero(cls: String, d: int) -> Dictionary:
	_bring_back(M.trial_run(cls, d))
	M.hero_mode = "normal"
	_bring_back(JSON.parse_string(JSON.stringify(Save.run_of(M))))
	return JSON.parse_string(JSON.stringify(Save.run_of(M)))


## The keys where two runs differ (by their JSON).
func _diff(a: Dictionary, b: Dictionary) -> Array:
	var out: Array = []
	for k in a:
		if not b.has(k) or JSON.stringify(a[k]) != JSON.stringify(b[k]):
			out.append(k)
	for k in b:
		if not a.has(k):
			out.append(k)
	return out


## The run in play now, as written.
func _now() -> Dictionary:
	return JSON.parse_string(JSON.stringify(Save.run_of(M)))


## A new hero begun after a pick (what _ready does with `fresh` and then writes): a fresh hero of the class, written.
func _begin(cls: String) -> void:
	M.new_hero = {}
	M._restored = {}
	M.set_class(cls, true)
	M.hero_mode = "normal"
	Save.write(M)


func _shared(f: Dictionary) -> String:
	var m: Dictionary = f.get("meta", {})
	return JSON.stringify([m.get("known"), m.get("lexicon"), m.get("stash")])


func run(main, _h, d: String) -> void:
	M = main
	M.saving = true
	M._beginning_again = true
	if M._arg("pics") == "1":
		await _pics(d)
		return
	var was: bool = Save.SAVE_EACH
	_clear()
	# (the Lexicon and the stash given something of their own, to see them kept for all)
	M.loot.lexicon["power"] = int(M.loot.lexicon.get("power", 0)) + 3
	M.loot.stash.append({"name": "A kept thing", "slot": "ring", "rarity": "magic", "base": "ring", "mods": []})

	# --- 1. today's file, the switch on ---
	Save.SAVE_EACH = false
	var a := _hero("warrior", 3)
	Save.write(M)
	var today := FileAccess.get_file_as_string(Save.PATH)
	var f0 := Save.read()
	_bring_back(f0["run"], f0["meta"])
	var off_back := _now()
	Save.SAVE_EACH = true
	var f1 := Save.read()
	_bring_back(f1["run"], f1["meta"])
	var on_back := _now()
	var d1 := _diff(off_back, on_back)
	_line(not today.contains("\"heroes\"") and d1.is_empty(), "today's file read with the switch on brings back the same hero as with it off (keys differing: %s; %d keys)" % [d1, on_back.size()])
	Save.write(M)
	var again: Dictionary = _file().get("run", {})
	var lost: Array = (f0["run"] as Dictionary).keys().filter(func(k): return not again.has(k))
	_line(lost.is_empty() and _diff(f0["run"], again).is_empty(), "written again with the switch on: every key of the old run kept (missing %s, differing %s)" % [lost, _diff(f0["run"], again)])

	# --- 2. two, then three heroes, saved in turn ---
	var shared0 := _shared(_file())
	M._restored = _file()["run"]
	M._title_picked("ranger", "normal", "town")
	var f2 := _file()
	_line(f2.get("run") == null and (f2.get("heroes", {}) as Dictionary).keys() == ["warrior"] and _diff(f2["heroes"]["warrior"], a).is_empty(),
		"a second hero picked: the Warrior's run kept among the heroes, whole (%s), none in play till the Ranger begins" % [(f2.get("heroes", {}) as Dictionary).keys()])
	_begin("ranger")
	var b := _now()
	M._restored = _file()["run"]
	M._title_picked("mage", "normal", "town")
	_begin("mage")
	var c := _now()
	var f3 := _file()
	var hk: Array = (f3.get("heroes", {}) as Dictionary).keys()
	hk.sort()
	_line(str(f3["run"].get("cls")) == "mage" and hk == ["ranger", "warrior"], "three heroes: the Mage in play, the Warrior and the Ranger kept (%s)" % [hk])
	var each_ok := true
	var said: Array = []
	for pair in [["warrior", a], ["ranger", b], ["mage", c]]:
		M._restored = _file()["run"]
		M._title_carried(pair[0])
		M.carry_on = ""
		var fx := _file()
		_bring_back(fx["run"], fx["meta"])
		var back := _now()
		var dd := _diff(pair[1], back)
		each_ok = each_ok and str(fx["run"].get("cls")) == pair[0] and dd.is_empty() and _shared(fx) == shared0
		said.append("%s %s" % [pair[0], "equal" if dd.is_empty() else "differs in %s" % [dd]])
	_line(each_ok, "each carried on in turn and brought back equal to what was saved, the Lexicon and the stash the same for all: %s" % ", ".join(said))

	# --- 3. one started over ---
	# (in play now: the Mage; the Ranger started over from his card)
	M._restored = _file()["run"]
	M._title_picked("ranger", "normal", "town")
	var f4 := _file()
	var k4: Array = (f4.get("heroes", {}) as Dictionary).keys()
	k4.sort()
	_line(f4.get("run") == null and k4 == ["mage", "warrior"], "the Ranger started over: his save gone, the Mage and the Warrior kept (%s)" % [k4])
	_begin("ranger")

	# --- 4. End run; a Hardcore hero's death ---
	M._restored = _file()["run"]
	M._title_carried("warrior")
	M.carry_on = ""
	var fw := _file()
	_bring_back(fw["run"], fw["meta"])
	M.end_run()
	M.new_hero = {}
	var f5 := _file()
	var k5: Array = (f5.get("heroes", {}) as Dictionary).keys()
	k5.sort()
	_line(f5.get("run") == null and k5 == ["mage", "ranger"], "End run on the Warrior: his gone, the Mage and the Ranger kept (%s)" % [k5])
	# (the Mage carried on, Hardcore, and fallen)
	M._restored = {}
	M._title_carried("mage")
	M.carry_on = ""
	var fm := _file()
	_bring_back(fm["run"], fm["meta"])
	M.hero_mode = "hardcore"
	M._fell_for = -1.0
	var deaths0: int = M.deaths
	M._fallen(0.0)
	M._fell_for = -1.0
	var f6 := _file()
	var k6: Array = (f6.get("heroes", {}) as Dictionary).keys()
	_line(f6.get("run") == null and k6 == ["ranger"] and M.deaths == deaths0 + 1, "a Hardcore Mage fallen: his gone, the Ranger kept (%s), the fallen counted (%d)" % [k6, M.deaths])

	# --- 5. CONTINUE ---
	M._restored = {}
	M._title_carried("ranger")
	M.carry_on = ""
	_line(str(_file()["run"].get("cls")) == "ranger", "CONTINUE takes the hero last played: the file's hero in play is the Ranger (%s)" % _file()["run"].get("cls"))
	var fr := _file()
	_bring_back(fr["run"], fr["meta"])
	M.end_run()
	M.new_hero = {}
	M._restored = {}
	Save.read()
	var ts = M.title_up(M.place)
	var items: Array = ts._items().map(func(m): return m[0])
	var sv: Array = ts.saves.keys()
	_line(not items.has("resume") and sv.is_empty(), "the Ranger's run ended, none left: no CONTINUE (%s), no hero saved on the cards (%s)" % [items, sv])
	M._title_down()
	# (two saved again, none in play: the cards show both, CONTINUE none)
	_begin("warrior")
	var wa := _now()
	M._restored = _file()["run"]
	M._title_picked("brawler", "normal", "town")
	M.new_hero = {}
	M._restored = {}
	Save.read()
	ts = M.title_up(M.place)
	items = ts._items().map(func(m): return m[0])
	sv = ts.saves.keys()
	_line(not items.has("resume") and sv == ["warrior"] and str(ts.saves["warrior"]).begins_with("level "), "none in play, the Warrior saved: no CONTINUE, his card's line \"%s\"" % ts.saves.get("warrior", ""))
	M._title_down()

	# --- 6. the switch off ---
	Save.SAVE_EACH = false
	Save.others = {}
	_bring_back(wa)
	Save.write(M)
	var want := JSON.stringify({"v": Save.V, "run": Save.run_of(M), "meta": Save.meta_of(M)})
	var got := FileAccess.get_file_as_string(Save.PATH)
	_line(got == want, "the switch off, no other hero: the file byte for byte today's (%d bytes, the same: %s)" % [got.length(), got == want])
	Save.others = {"ranger": b}
	Save.write(M)
	var f7 := _file()
	_line((f7.get("heroes", {}) as Dictionary).keys() == ["ranger"] and _diff(f7["heroes"]["ranger"], b).is_empty() and Save.read().get("heroes") is Dictionary and Save.others.has("ranger"),
		"the switch off, another hero already in the file: his run kept as it was, written and read again")
	M._restored = _file()["run"]
	M._title_picked("warrior", "normal", "town")
	M.new_hero = {}
	_line((_file().get("heroes", {}) as Dictionary).has("ranger") and _file().get("run") == null, "the switch off, the hero in play started over: as today (his run gone), the other hero still kept")
	Save.SAVE_EACH = true

	# --- 7. a write cut short ---
	Save.others = {"ranger": b, "warrior": a}
	_bring_back(c)
	Save.write(M)
	var whole := FileAccess.get_file_as_string(Save.PATH)
	var cases := {}
	# 1. NEW cut short, the save as it was
	_clear()
	_put(Save.PATH, whole)
	_put(Save.NEW, whole.substr(0, whole.length() / 2))
	cases["1 NEW cut short"] = _read_all()
	# 2. NEW whole but its read back failed: the save as it was
	_clear()
	_put(Save.PATH, whole)
	_put(Save.NEW, whole)
	cases["2 NEW not read back"] = _read_all()
	# 3. the save moved to BAK, NEW not yet moved
	_clear()
	_put(Save.BAK, whole)
	_put(Save.NEW, whole)
	cases["3 between BAK and the move"] = _read_all()
	# 4. the save broken (cut), BAK whole
	_clear()
	_put(Save.PATH, whole.substr(0, whole.length() - 7))
	_put(Save.BAK, whole)
	cases["4 the save cut, BAK whole"] = _read_all()
	var all_ok := true
	for k in cases:
		all_ok = all_ok and cases[k] == "mage+ranger,warrior"
	_line(all_ok and not Save._whole(whole.substr(0, whole.length() - 1)), "a write cut short at each step: still a whole save, every hero in it: %s; a file cut by one character is not whole" % cases)

	await _own_word()
	_clear()
	Save.SAVE_EACH = was
	print("SAVEEACH: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])


# --- 8. A HERO'S OWN WORD, EACH, HOME FROM LEVEL 5 (class_words.gd OWN_WORD_EACH; main.gd settle_class_words; the first five levels, and that it comes by itself: check_no_words.gd) ---

## The hero in play in town, `lv` levels done.
func _home(lv := 5) -> void:
	M.loot.cleared = lv
	M.loot.ring_lit = true


func _count(w: String) -> int:
	return int(M.loot.words.get(w, 0))


func _own_word() -> void:
	var CW := preload("res://scripts/class_words.gd")
	var was_own: bool = CW.OWN_WORD_EACH
	var was_bought: Dictionary = CW.bought.duplicate()
	var was_paid: Dictionary = CW.paid.duplicate()
	CW.bought = {"warlock": true}
	CW.paid = {"warlock": true}
	M.place = "town"
	var w: String = CW.word_of("warlock")
	# (meta says the Warlock's word was given: the one copy had, long ago, by some hero)
	M.class_words_given = {"warlock": true}
	# off: a new Warlock as today
	CW.OWN_WORD_EACH = false
	_begin("warlock")
	_home()
	var c0 := _count(w)
	M.settle_class_words()
	_line(w != "" and _count(w) == c0 and not _now().has("ownWord"), "OWN_WORD_EACH off: a new Warlock as today, no word of his own (%s %d -> %d), nothing in his run" % [w, c0, _count(w)])
	# on: a new Warlock, whatever meta says: nothing till level 5 is done
	CW.OWN_WORD_EACH = true
	_begin("warlock")
	c0 = _count(w)
	for lv in 5:
		_home(lv)
		M.settle_class_words()
	_line(_count(w) == c0 and not M.own_word_given, "on: a new Warlock, levels 1 to 4 done: none yet (%d -> %d)" % [c0, _count(w)])
	_home()
	M.settle_class_words()
	var mine := _now()
	_line(_count(w) == c0 + 1 and mine.get("ownWord") == true and (_file().get("meta", {}).get("classWords", []) as Array).has("warlock"),
		"on: home from level 5 he is given his own %s (%d -> %d), marked in his own run (ownWord), though meta's classWords already had it" % [w.to_upper(), c0, _count(w)])
	# carried on again: no second
	_bring_back(mine)
	_home()
	c0 = _count(w)
	M.settle_class_words()
	_line(_count(w) == c0, "brought back, his copy had: no second (%d -> %d)" % [c0, _count(w)])
	# a Warlock saved before it, not holding it: once, the first time
	var old: Dictionary = mine.duplicate(true)
	old.erase("ownWord")
	(old["words"] as Dictionary).erase(w)
	_bring_back(old)
	_home()
	c0 = _count(w)
	M.settle_class_words()
	var once: bool = _count(w) == c0 + 1
	_bring_back(_now())
	_home()
	M.settle_class_words()
	_line(once and _count(w) == c0 + 1, "a Warlock saved before it, without the word: given once as he is brought back (%d -> %d), and not again the next time" % [c0, _count(w)])
	# a Warlock saved before it, holding it (among his words; set in a move): none given, marked
	var held: Dictionary = mine.duplicate(true)
	held.erase("ownWord")
	(held["words"] as Dictionary)[w] = 1
	_bring_back(held)
	_home()
	M.settle_class_words()
	var words_ok: bool = _count(w) == 1 and M.own_word_given
	var set_in: Dictionary = mine.duplicate(true)
	set_in.erase("ownWord")
	(set_in["words"] as Dictionary).erase(w)
	_bring_back(set_in)
	_home()
	M.hero.loadout.front[0] = [w]
	M.settle_class_words()
	_line(words_ok and _count(w) == 0 and M.own_word_given and CW.holds(M, w), "a Warlock saved before it who holds it, among his words or set in a move: none given, marked as had")
	# the one copy at buying: as it was, to the hero in play
	M.class_words_given = {}
	_begin("warrior")
	_home()
	c0 = _count(w)
	M.settle_class_words()
	_line(_count(w) == c0 + 1 and M.class_words_given.has("warlock") and not M.own_word_given, "the one copy at buying, as it was: the Warrior in play given the %s (%d -> %d), none of his own" % [w.to_upper(), c0, _count(w)])
	CW.OWN_WORD_EACH = was_own
	CW.bought = was_bought
	CW.paid = was_paid


func _put(path: String, text: String) -> void:
	var f := FileAccess.open(path, FileAccess.WRITE)
	f.store_string(text)
	f.close()


## What a read finds: "<in play>+<the others, sorted>".
func _read_all() -> String:
	var d := Save.read()
	var o: Array = Save.others.keys()
	o.sort()
	return "%s+%s" % [d.get("run", {}).get("cls", "none") if d.get("run") is Dictionary else "none", ",".join(o)]


# --- THE PICTURES FOR HIS YES (`--pics=1 --phone=1266x585 --touch=1 --shop=fake`): the Warrior in play and the Warlock (bought)
# saved, the rest not, the Tinkerer and the Brawler for sale ---

func _wait(s: float) -> void:
	await M._wait(s)


func _shot(dir: String, name: String) -> void:
	await M.get_tree().process_frame
	await M.get_tree().process_frame
	await M._snap("%s/%s.png" % [dir, name])


func _cards_up(ts):
	ts.open_cards()
	await _wait(1.0)
	ts.cards.pointer = Vector2(-50, -50)
	return ts.cards


func _pics(dir: String) -> void:
	var T := preload("res://scripts/title.gd")
	Save.SAVE_EACH = true
	_clear()
	if M.shop != null:
		M.shop.owned["warlock"] = true
	var wl := _hero("warlock", 4)
	Save.others = {}
	var wa := _hero("warrior", 3)
	Save.others = {"warlock": wl}
	Save.write(M)
	var f := Save.read()
	_bring_back(f["run"], f["meta"])
	M._restored = f["run"]
	# a. the start screen, a hero saved
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await _wait(1.5)
	await _shot(dir, "a_title_hero_saved")
	# b. the hero page: two saved, the rest not (the Warlock bought, the Tinkerer and the Brawler for sale)
	var cc = await _cards_up(ts)
	await _wait(0.6)
	await _shot(dir, "b_hero_page_two_saved")
	# c. a saved hero picked: CONTINUE or START OVER
	cc.chosen = "warlock"
	await _wait(0.6)
	await _shot(dir, "c_saved_hero_picked")
	# d. START OVER pressed once: the warning
	var L: Dictionary = cc._layout()
	cc.press_at((L["over"] as Rect2).get_center())
	await _wait(0.4)
	await _shot(dir, "d_start_over_warning")
	print("SAVEEACH pictures: START OVER %s, CONTINUE %s, the note '%s'" % [L.get("over"), L["confirm"], cc.note])
	# e. a hero with no save picked: CONFIRM, nothing lost
	cc.chosen = "ranger"
	await _wait(0.6)
	await _shot(dir, "e_unsaved_hero_picked")
	M._title_down()
	# f. the fork: NEW GAME called HEROES
	T.NEW_GAME = "HEROES"
	ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await _wait(1.5)
	await _shot(dir, "f_fork_title_heroes")
	M._title_down()
	T.NEW_GAME = "NEW GAME"
	# h, i. THE SECOND BUTTON'S NAME (title.gd HEROES_WORD): HEROES with a hero saved; NEW GAME with none
	T.HEROES_WORD = true
	ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await _wait(1.5)
	await _shot(dir, "h_heroes_word_hero_saved")
	var label_saved: String = ts._new_label()
	M._title_down()
	var keep_restored: Dictionary = M._restored
	var keep_others: Dictionary = Save.others
	M._restored = {}
	Save.others = {}
	ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await _wait(1.5)
	await _shot(dir, "i_heroes_word_no_save")
	print("SAVEEACH pictures: HEROES_WORD on: a hero saved '%s', none '%s'" % [label_saved, ts._new_label()])
	M._title_down()
	M._restored = keep_restored
	Save.others = keep_others
	T.HEROES_WORD = false
	# g. the switch off, to compare: the same save, the page as today
	Save.SAVE_EACH = false
	ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await _wait(1.0)
	cc = await _cards_up(ts)
	cc.chosen = "warlock"
	await _wait(0.6)
	await _shot(dir, "g_hero_page_switch_off")
	M._title_down()
	_clear()
	print("SAVEEACH: pictures made")
