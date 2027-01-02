## THE SAVED GAME (main.ts writeSave, readSave; game.ts save, restore; game/state.ts SaveFile, RunSave, Meta): the run in progress,
## so that closing the app, or a phone call, does not end it, and apart from it what outlasts any one character, the Lexicon
## (which words are known, and how much of each; the words kept in it) and the stash. One file in the app's own folder,
## user://wordsmith_save.json: { v: 1, run: {...} or null, meta: {...} }.
##   WHEN (main.ts): every 5 s while he is up and about and nothing is changing place (saveT), and whenever the app is put away
##     or closed (visibilitychange, pagehide: here the system's notices to the app).
##   WHAT (game.ts save): who he is (level, experience, attributes and the points still to place), his gear and his bag, his
##     spare words and those set in each move's slots, his gold, the floors (how far he has reached, the floor he last came up
##     from, how many cleared), the quests (the master rune-stone, the ring, the furnace, the Meldstone, the strongholds' runedust,
##     the feather and the ward-stone's pieces, the muster roll's pages), the words bought from the wordsmith on this visit.
##   BACK (game.ts restore): in his town (the prison town, or the camp from floor 10 on), at its start, his life and his flasks
##     full, as the game brings a run back. (THE TOWN'S STAIRS BLOCKED, main.gd STAIRS_BLOCKED, with its switch on: a hero whose
##     stairs have caved in and who has not reached floor 2 is brought back at the start of floor 1: main.gd open_at.)
## No save is written or read by the checks and shot modes (`--only`, `--shots`): the game's automated tests switch saving off.
extends RefCounted

## (THE TEST PAGE, test_page.gd: with any of its rows on, in a folder of its own)
static var PATH: String = preload("res://scripts/test_page.gd").folder() + "wordsmith_save.json"
const V := 1
const Over := preload("res://scripts/save_over.gd")
const Words := preload("res://scripts/words.gd")

## A SAVE EACH (the launch audit's `one-save`; his pick, 15 Dec 2026, by pop-up: “Yes, a save each (Recommended)”): each hero, a
## class, keeps a run of his own, so that beginning or carrying on with one never costs another. ON since 15 Dec 2026: shown its
## pictures (docs/audit/2026-12-15/save-each/) and asked whether it should be switched on once its last check, carrying on through
## a real restart, had passed (it has: check_save_each_live.gd), his pick: “Yes, switch it on (Recommended)”.
## `--saveeach=1` (or `0`) for a run. The file stays one file, `v: 1`, its `run` the hero in
## play and its `meta` as they were; the other heroes' runs beside them, under `heroes`, by class: { v: 1, run: {...} or null,
## meta: {...}, heroes: { "<cls>": {...}, ... } }, `heroes` left out while there are none (the file then byte for byte as before).
## An older build reads `run` and `meta` and passes `heroes` by: it carries on with the hero in play, and its next write leaves
## `heroes` out (the other heroes are then gone from the file). The Lexicon, the stash and the heroes bought (shop.gd) stay shared.
## Checked by `--only=saveeach` (check_save_each.gd).
static var SAVE_EACH := true
const HEROES := "heroes"
## (the other heroes' runs as the file last read had them, or as this game has put them since: <cls> -> run; never the hero in play)
static var others := {}


static func each_on(main) -> bool:
	if main != null and main.has_method("_arg") and main._arg("saveeach") != "":
		return main._arg("saveeach") == "1"
	return SAVE_EACH


## A saved hero's line, in the start screen's CONTINUE words, his class's name left off: "level 7, dungeon 3, Hardcore".
static func line_of(run: Dictionary) -> String:
	return preload("res://scripts/phone_words.gd").f("level %d, dungeon %d%s", [int(_num(run.get("level"), 1)), maxi(1, int(_num(run.get("depth"), 1))), ", Hardcore" if str(run.get("mode", "")) == "hardcore" and not preload("res://scripts/one_life.gd").on() else ""])


## THE SECOND SLOTS LATER (words.gd SLOTS_LATER; the Story's words, docs/story/slot_moment.md part 2): what he is told once, as he
## comes into town, of the slots an old save had open that have closed (loadout.gd trim: `closed`, `came_back`): the level each
## now opens at; then, if any word went back among his words, each by its name, in capitals, a count where there is more than one.
## [] if nothing closed.
static func slot_lines(L) -> Array:
	var out: Array = []
	var opens: Dictionary = Words.slot_opens()
	if L.closed.has("front") and (opens["front"] as Array).size() > 1:
		out.append("The second word slot IN FRONT of your attacks now opens at level %d." % int(opens["front"][1]))
	if L.closed.has("behind") and (opens["behind"] as Array).size() > 1:
		out.append("The second word slot BEHIND your attacks now opens at level %d." % int(opens["behind"][1]))
	var order: Array = []
	var count := {}
	for w in L.came_back:
		if not count.has(w):
			order.append(w)
		count[w] = int(count.get(w, 0)) + 1
	if not order.is_empty():
		var names: Array = order.map(func(w): return str(Words.word(w)["name"]).to_upper() + (" x%d" % int(count[w]) if int(count[w]) > 1 else ""))
		out.append("Words given back to you: %s." % ", ".join(PackedStringArray(names)))
	return out


## Everything of the run (game.ts save).
static func run_of(main) -> Dictionary:
	var loot = main.loot
	var h = main.hero
	var q = main.quest610
	var run := {
		"v": V,
		# (his class: game.ts save `cls`; NORMAL OR HARDCORE, game/modes.ts, kept for life)
		"cls": h.cls,
		"mode": main.hero_mode,
		"level": loot.level, "xp": loot.xp, "points": loot.points, "attrs": loot.attrs.duplicate(),
		"gear": loot.gear.duplicate(true), "bag": loot.bag.duplicate(true), "words": loot.words.duplicate(),
		"front": h.loadout.front.duplicate(true), "behind": h.loadout.behind.duplicate(true),
		"gold": loot.gold, "kills": loot.kills,
		# (how far through the first lessons he is: game.ts save `guide`, its `walked`)
		"walked": h.walked,
		# (and the fight's lesson: what it has seen done, game.ts save `guide` met, quick, slow, evade)
		"guide": {"met": main.guide.met, "quick": main.guide.quick, "slow": main.guide.slow, "evade": main.guide.evade},
		"depth": main.last_floor, "cleared": loot.cleared, "way": main.way_depth,
		"body": loot.body_searched, "asked": loot.quest_given, "ring": loot.ring_lit and not (main.town != null and is_instance_valid(main.town) and main.town.word_on_its_way()), "quest": loot.quest, "caved": loot.stairs_caved, "morning": loot.morning,
		# (THE TOWN'S CAGE COMES UP THROUGH A TRAP DOOR: he has ridden it up from floor 5, and it stands in town)
		"cageUp": loot.cage_up,
		# (THE CITY TOWN'S MOMENTS, the gatehouse's: the gate dropped behind him; the Order's banner: city_gate.gd)
		"gateDropped": loot.gate_dropped, "banner": loot.banner,
		# (THE CITY TOWN'S MOMENTS: the words flown home over the camp; the hill stair unchained)
		"wordsHome": loot.words_home, "hillStair": loot.hill_stair,
		# (THE TOWN AFTER FLOOR 20: which of the town's four have said their new line to him, speech.gd)
		"town20Said": loot.town20_said,
		# (THE CITY TOWN'S OTHER FOUR MOMENTS: the spout, the oven, the shutters, the carts: city_more.gd)
		"cityWater": loot.city_water, "cityOven": loot.city_oven, "cityShutters": loot.city_shutters, "cityCarts": loot.city_carts,
		"furnace": loot.furnace, "meld": loot.meld, "meldAsk": loot.meld_ask, "toldCarrier": loot.told_carrier,
		# (THE FIRST MELD TAUGHT: a meld made, loot.gd)
		"meldTaught": loot.meld_taught, "meldGave": loot.meld_gave,
		# (THE FIRST BURN, taught at the armourer's hand-in: "due" while it waits, "done" once seen or skipped: loot.gd BURN_TUT)
		"burnTut": loot.burn_tut, "burnRune": loot.burn_rune,
		"chainedBeaten": loot.chained_beaten.duplicate(),
		"chainedTold": loot.chained_told,
		# (FLOOR 6 LONGER, THE CARVERS' FLOOR: the master mason's mallet fallen for him: act1/quarry_carvers.gd)
		"malletTaken": loot.mallet_taken,
		"dust": q.dust if q != null else 0, "feather": q.feather if q != null else "", "citySeen": q.city_seen if q != null else false,
		"pieces": q.pieces if q != null else 0, "rollPages": q.roll_pages if q != null else 0,
		# (THE MUSTER ROLL, act1/quest610.gd: the mystic's ask, the roll brought (game.ts save `roll`); his first stronghold taught)
		"roll": q.roll if q != null else "", "rollTaught": q.roll_taught if q != null else false,
		"wordsBought": range(loot.word_stock.size()).filter(func(i): return loot.word_stock[i] == null),
		# (the run's own number: game.ts save `seed`)
		"seed": main.run_seed,
	}
	# (A NEW WORD SLOT'S MOMENT, words.gd SLOT_MOMENT: the slots a level opened that no word has yet been set in, marked on the gear
	# screen till one is: loadout.gd `fresh`; written only while there are any)
	if not h.loadout.fresh.is_empty():
		run["slotFresh"] = h.loadout.fresh.keys()
	# (THE PORTAL: which of the great ones he has seen look out of it in full, portal_great.gd; written only once there is one)
	if not loot.wheel_met.is_empty():
		run["wheelMet"] = loot.wheel_met.keys()
	# (ENDLESS MODE: the endless level reached and the floor it is, once it is open to him: game.ts save `endless`, `endlessFloor`)
	if int(main.endless) > 0:
		run["endless"] = main.endless
		run["endlessFloor"] = main.endless_floor
		# (DELVE DEEPER: the hero's depth, for good)
		if int(main.delve) > 1:
			run["delve"] = main.delve
	# (THE SHAFT'S RIM: the endless level its record stone was last cut to, the words laid on its gate: game.ts save `rimSeen`, `plan`)
	if int(main.rim_seen) > 0:
		run["rimSeen"] = main.rim_seen
	if not main.plan.is_empty():
		run["plan"] = main.plan.duplicate()
	# (ENDLESS_KEY: the landing open for him: game.ts save `finalOpen`)
	if main.final_open:
		run["finalOpen"] = true
	# (FLOORS 11 TO 15's quests: the jar, the pages, the clapper, and the armourer's pick laid out and not yet taken: game.ts save,
	# act2/quest1115.gd)
	var q11 = main.quest1115
	if q11 != null and q11.on():
		run["jar"] = q11.jar
		run["pages"] = q11.pages
		run["clapper"] = q11.clapper
		if not q11.laid_out.is_empty():
			run["laidOut"] = {"armourer": q11.laid_out.duplicate(true)}
	# (THE MUSTER ROLL: the mystic's pick laid out and not yet taken, beside the armourer's: game.ts save `laidOut`)
	if q != null and not q.roll_pick.is_empty():
		var lo: Dictionary = run.get("laidOut", {})
		lo["mystic"] = q.roll_pick.duplicate(true)
		run["laidOut"] = lo
	# (THE SKILL TREES: the talents taken, and the picks made on them: game.ts save `talents`, `picks`)
	if not h.talents.is_empty():
		run["talents"] = h.talents.duplicate()
	if not h.picks.is_empty():
		run["picks"] = h.picks.duplicate()
	# (A TREE CHANGED BY A SWITCH: which are on, so that a talent gone since gives its point back; nothing while they are off: tree_change.gd)
	var trees: Array = preload("res://scripts/tree_change.gd").marks(h.cls)
	if not trees.is_empty():
		run["trees"] = trees
	# (THE BRAWLER'S COMBOS: his save mended once, heroes/brawler5.gd mend_save)
	if h.cls == "brawler" and preload("res://scripts/heroes/brawler5.gd").on():
		run["b5Mended"] = true
	# (THE VENDORS' NEW STOCK, loot.gd VENDOR_REFRESH: the Armourer's and the Mystic's shelves as they stand, what he bought gone, and
	# when they were stocked, so that closing the app gives back the same shelves and never new ones)
	if loot.VENDOR_REFRESH and int(loot.stocked.get("level", 0)) > 0:
		run["shops"] = loot.shops.duplicate(true)
		run["stocked"] = loot.stocked.duplicate()
	# (THE ROYAL CARDS: the cards he holds, once he has any: game.ts save `cards`)
	if not loot.cards.is_empty():
		run["cards"] = loot.cards.duplicate()
	# (FLOORS 16 TO 20's quests: the songbird, the whole court, the captain's voice: game.ts save, act3/quest1620.gd)
	var q16 = main.get("quest1620")
	if q16 != null and q16.on():
		run["bird"] = q16.bird
		run["birdParts"] = q16.bird_parts
		run["court"] = q16.court
		run["captainJar"] = q16.captain_jar
	# (A FLOOR'S PACKS LAID ANEW EACH VISIT, main.gd SHUFFLE_EACH_VISIT: the floor he is on and the number its packs were dealt by, so that
	# a game brought back onto that floor lays it as before: main.gd visit_keep)
	if str(main.visit_place) != "" and int(main.visit_seed) >= 0:
		run["visit"] = {"place": main.visit_place, "seed": main.visit_seed}
		# (A FLOOR LAID NEW ON EACH VISIT, new_floor.gd: the laying of the floor this visit is, so that it is laid as before)
		var nf = preload("res://scripts/new_floor.gd")
		if nf.on and nf.pick.has(main.visit_place):
			run["visit"]["layout"] = str(nf.pick[main.visit_place])
	# (FLOOR 14: a word the Physician holds is written into the save where it would go back to, as if beaten out of him: game.ts
	# save, inTheSave; the game itself goes on as it is)
	load("res://scripts/act2/physician.gd").in_the_save(run)
	# (THE STORY'S LINES said to him, story_lines.gd: written only once one has been said)
	if not loot.story_said.is_empty():
		run["storySaid"] = loot.story_said.keys()
	# (ONE LIFE, one_life.gd: written only once it has been on for him, so that without it the save is as it was)
	if main.one_told:
		run["oneLife"] = true
	# (ONE RUN, one_run.gd: the step of difficulty his floors past the last built go on from; with its switch off never written)
	if main.OneRun.on() and int(main.endless) > 0:
		run["steps"] = main.steps.duplicate()
		# (at the bottom of the shaft, its boss not yet beaten: brought back into its landing: main.gd _ready)
		if main.place == "final" and (main.final_open or main.at_last_hall()):
			run["atBottom"] = true
	if main.risen_on != "":
		run["risenOn"] = main.risen_on
	# (THE QUESTS, ONE FLOOR EACH, quests_one_floor.gd: written only with its switch on)
	preload("res://scripts/quests_one_floor.gd").save(main, run)
	# (THE RIFT: its one line told: written only once it has been: rift_play.gd)
	if loot.rift_told:
		run["riftTold"] = true
	# (THE PORTAL RUN, portal_run.gd: his level, its place and his deck: written only with its switch on)
	main.PortalRun.save(main, run)
	# (ONE WEAPON IN EACH HAND: that his off hand's plain fellow has been given, once: heroes/six_arms.gd both; in the run of those three heroes alone)
	if load("res://scripts/heroes/six_arms.gd").OFF.has(h.cls):
		run["bothHands"] = true
	return run


## What outlasts the character (game/state.ts Meta): the Lexicon and the stash; whether he has been shown how to play.
static func meta_of(main) -> Dictionary:
	var meta := _meta_of(main)
	# (THE PORTAL RUN: what of the town's lines he has heard: town_talk.gd; written only once there is some)
	if Over.done:
		meta[Over.DONE] = true
	# (THE POTION SHOWN, once for every player: potion_lesson.gd)
	if main.potion_told:
		meta["potionTold"] = true
	# (UNDER THE CRIER'S GREAT BELL, once for every player: that it can be struck: act2/crier_fight_fx.gd)
	if main.bell_told:
		meta["bellTold"] = true
	if not main.talk_said.is_empty():
		meta["townTalk"] = main.talk_said.duplicate(true)
	return meta


## (THE RECORD STONE) The deepest level the hero saved as `run` has beaten: 21, 22 ... past the twentieth.
static func deepest_of(run: Dictionary) -> int:
	var deep := int(_num(run.get("endless"), 0))
	if deep > 0:
		return 20 + deep - 1
	var p = run.get("portal")
	return maxi(clampi(int(_num(run.get("cleared"), 0)), 0, 20), int(_num(p.get("level"), 1)) - 1 if p is Dictionary else 0)


## The first start with the stone's records: filled from the heroes that player has.
static func fill_deepest(main, runs: Array) -> void:
	for r in runs:
		if r is Dictionary and str(r.get("cls", "")) != "" and deepest_of(r) > 0:
			main.deepest[str(r["cls"])] = maxi(int(main.deepest.get(str(r["cls"]), 0)), deepest_of(r))


static func _meta_of(main) -> Dictionary:
	var loot = main.loot
	# (and the heroes lost: game.ts die, `meta.deaths`, the Lexicon's count of the fallen)
	return {"known": loot.known.duplicate(true), "meldsMade": loot.melds_made.duplicate(), "lexicon": loot.lexicon.duplicate(), "stash": loot.stash.duplicate(true), "taught": loot.taught, "deaths": main.deaths,
		# (the mode the next hero is made in: the class cards remember it, main.ts meta.mode)
		"mode": main.next_mode,
		# (ABILITIES: COOLDOWNS or MANA: the device's choice, main.ts meta.limit)
		"limit": loot.limit,
		# (ENDLESS MODE: the deepest endless level any of his heroes has cleared: game.ts meta.bestEndless)
		"bestEndless": main.best_endless,
		# (DELVE DEEPER: the deepest any of his heroes has gone)
		"bestDelve": main.best_delve,
		# (DELVE DEEPER: each hero's deepest, the record stone's leaderboard)
		"bestDelveBy": main.delve_best_by.duplicate(true),
		# (THE RECORD STONE: the deepest level beaten with each hero, whatever becomes of the hero; and whose is new since the stone's page was last open: record_page.gd)
		"deepest": main.deepest.duplicate(), "deepestNew": main.deepest_new.keys(),
		# (ENDLESS_KEY: the shards of the tablet held, the account's, kept with the stash: game.ts meta.quarters)
		"quarters": main.quarters,
		# (the Rim's gate explained, the first time its page opened: inventory.gd _gate_help)
		"gateTaught": main.gate_taught}


## Written (main.ts writeSave). Not while he is down, nor between places: the run as it stands at a quiet moment. A FALLEN HERO
## (game/modes.ts): `run` given, the run to keep in place of his (a Normal hero, as he will wake in town: main.gd wake_save), or
## null for none (a Hardcore hero, lost: the Lexicon and the stash kept).
##   SAFELY (the launch audit: the save opened for writing itself, an app killed mid-write left it broken, and the next read gave
## nothing, the next write going over it for good). In four steps, each leaving a save that can be read whatever stops it:
##   1. the whole of it written to NEW, beside the save, and closed; 2. NEW read back and parsed (not the save as written: nothing
##   else is touched, the save as it was); 3. the save moved to BAK (a BAK there before removed first, a good one; one that cannot be
##   read moved aside: aside()); 4. NEW moved to the save. Windows will not move a file onto one that is there, so each step moves
##   onto a name that is free. Stopped between 3 and 4, the save is missing and NEW whole: read() takes NEW. Stopped in 1 or 2,
##   NEW is broken and the save as it was: read() takes the save, and NEW is written over next time (it was never a save).
static var NEW: String = PATH + ".new"
static var BAK: String = PATH + ".bak"
## (what is known good, so that a write reads back only what it wrote: the save and BAK as last written or read whole)
static var _good_save := false
static var _good_bak := false
## (where a save was found by the last read(): "save", "new", "bak" or "" none; and what was moved aside, for the checks)
static var found := ""
static var put_aside: Array = []


static func write(main, run = false) -> bool:
	var file := {"v": V, "run": run_of(main) if run is bool else run, "meta": meta_of(main)}
	# (ONE FLOOR IS ONE RUN: the floor he is on as it stands, to be picked up again: floor_keep.gd; {} with its switch off)
	if run is bool:
		var keep: Dictionary = preload("res://scripts/floor_keep.gd").of(main)
		if not keep.is_empty():
			file["run"]["keep"] = keep
		# (closed on the question after a fall, and written before it is asked again, as when a talent tree has changed meanwhile: the
		# question stays with him, or a second closing would let him off it: main.gd _one_life_step)
		if not main.fallen_run.is_empty():
			file["run"]["fallen"] = main.fallen_run
	# (A SAVE EACH: the other heroes' runs beside, the hero in play never among them; kept as they are with the switch off too, so
	# that a game played with it off loses none of them)
	if file["run"] is Dictionary:
		others.erase(str(file["run"].get("cls", "")))
	if not others.is_empty():
		file[HEROES] = others
	# (THE CHALK ON THE START SCREEN'S WALL, title_anew.gd: written only with its switch on, or once it has been)
	if preload("res://scripts/title_anew.gd").on() and "chalk" in main:
		main.chalk = preload("res://scripts/title_anew.gd").chalk(main, file["run"])
	if "chalk" in main and not main.chalk.is_empty():
		file["meta"]["chalk"] = main.chalk.duplicate(true)
	return write_text(JSON.stringify(file))


## The four steps, for a save's text already made (write; the checks).
static func write_text(text: String) -> bool:
	if not Over.may_write(PATH):
		return false
	# 1. NEW
	var f := FileAccess.open(NEW, FileAccess.WRITE)
	if f == null:
		return false
	f.store_string(text)
	var ok := f.get_error() == OK
	f.close()
	# 2. read back
	if not ok or FileAccess.get_file_as_string(NEW) != text or not _whole(text):
		return false
	# 3. the save to BAK
	if FileAccess.file_exists(PATH):
		if FileAccess.file_exists(BAK):
			if _good_bak or _whole(FileAccess.get_file_as_string(BAK)):
				DirAccess.remove_absolute(BAK)
			else:
				aside(BAK)
		if _good_save or _whole(FileAccess.get_file_as_string(PATH)):
			if DirAccess.rename_absolute(PATH, BAK) != OK:
				return false
			_good_bak = true
		else:
			aside(PATH)
	# 4. NEW to the save
	if DirAccess.rename_absolute(NEW, PATH) != OK:
		_good_save = false
		return false
	_good_save = true
	return true


## Read (main.ts readSave): the save; where it is missing or cannot be read, NEW (a write stopped between its last two steps) and
## then BAK (the save before). {} where none can be read. A file that cannot be read, or of another version, is never removed nor
## written over: moved aside, under a name of its own (aside()). A save as it is today read exactly as before.
static func read() -> Dictionary:
	found = ""
	_good_save = false
	_good_bak = false
	for at in [[PATH, "save"], [NEW, "new"], [BAK, "bak"]]:
		if not FileAccess.file_exists(at[0]):
			continue
		var text := FileAccess.get_file_as_string(at[0])
		if not _whole(text):
			# (NEW broken is a write stopped before it was done: never a save, written over next time)
			if at[1] != "new":
				aside(at[0])
			continue
		found = at[1]
		if at[1] == "new" and not FileAccess.file_exists(PATH) and DirAccess.rename_absolute(NEW, PATH) == OK:
			_good_save = true
		elif at[1] == "save":
			_good_save = true
		elif at[1] == "bak":
			_good_bak = true
		# (EVERYTHING IS ON: one from before it taken over, a copy of it kept beside: save_over.gd)
		var d: Dictionary = Over.take(JSON.parse_string(text), text, PATH)
		# (A SAVE EACH: the other heroes' runs, kept for the next write; a hero's that is not a run, or the hero in play's, left out)
		others = {}
		if d.get(HEROES) is Dictionary:
			var in_play: String = str(d["run"].get("cls", "")) if d.get("run") is Dictionary else ""
			for c in d[HEROES]:
				if d[HEROES][c] is Dictionary and str(c) != in_play:
					others[str(c)] = d[HEROES][c]
		# (THE DEMON's save with his switch off, heroes/demon.gd: there is no such hero. Kept among the others, not opened: opened, he came
		# back a Warrior, and the next write went over the real Warrior's own save)
		if d.get("run") is Dictionary and str(d["run"].get("cls", "")) == "demon" and not load("res://scripts/heroes/demon.gd").on():
			others["demon"] = d["run"]
			d["run"] = null
		# (THE SIX NEW HEROES' the same, heroes/six.gd)
		if d.get("run") is Dictionary and load("res://scripts/heroes/six.gd").not_here(str(d["run"].get("cls", ""))):
			others[str(d["run"]["cls"])] = d["run"]
			d["run"] = null
		return d
	others = {}
	# (no save of his own: a tester's, if there is one)
	var t: Dictionary = Over.take({}, "", PATH)
	if t.get(HEROES) is Dictionary:
		others = t[HEROES]
	return t


## A save's text whole: it parses, and it is of this version.
static func _whole(text: String) -> bool:
	if text == "":
		return false
	var d = JSON.parse_string(text)
	return d is Dictionary and int(_num(d.get("v", 0), 0)) == V


## A file that cannot be read moved aside: `<name>.unread-<the time>[-n]`, never written over.
static func aside(path: String) -> String:
	var stamp := Time.get_datetime_string_from_system(true).replace(":", "").replace("-", "")
	var to := "%s.unread-%s" % [path, stamp]
	var k := 1
	while FileAccess.file_exists(to):
		k += 1
		to = "%s.unread-%s-%d" % [path, stamp, k]
	if DirAccess.rename_absolute(path, to) != OK:
		return ""
	put_aside.append(to)
	return to


static func _num(v, d: float) -> float:
	return float(v) if (v is float or v is int) else d


## The Lexicon and the stash put back (cleanMeta).
static func restore_meta(main, m: Dictionary) -> void:
	preload("res://scripts/heroes/brawler5.gd").rename_pieces(m)
	var loot = main.loot
	if m.get("known") is Dictionary:
		loot.known = m["known"]
	preload("res://scripts/lexicon_melds.gd").read(loot, m.get("meldsMade"))
	main.talk_said = m["townTalk"].duplicate(true) if m.get("townTalk") is Dictionary else {}
	if m.get("lexicon") is Dictionary:
		loot.lexicon = {}
		for w in m["lexicon"]:
			if int(m["lexicon"][w]) > 0:
				loot.lexicon[w] = int(m["lexicon"][w])
	if m.get("stash") is Array:
		preload("res://scripts/tree_change.gd").no_collar(loot, m["stash"])
		for i in mini(loot.stash.size(), m["stash"].size()):
			loot.stash[i] = m["stash"][i] if m["stash"][i] is Dictionary else null
			if loot.stash[i] != null:
				load("res://scripts/heroes/six_arms.gd").mended(loot.stash[i])
			# (one of THE SIX NEW HEROES' weapons, their switch off: what it was made of again: heroes/six_arms.gd)
			if loot.stash[i] != null and loot.stash[i].has("six") and not load("res://scripts/heroes/six.gd").on():
				load("res://scripts/heroes/six_arms.gd").home(loot.stash[i])
	loot.taught = m.get("taught", false) == true
	main.deaths = maxi(0, int(_num(m.get("deaths"), 0)))
	if m.get("chalk") is Dictionary and "chalk" in main:
		main.chalk = {"gone": maxi(0, int(_num(m["chalk"].get("gone"), 0))), "by": m["chalk"].get("by") if m["chalk"].get("by") is Dictionary else {}}
	main.best_endless = maxi(0, int(_num(m.get("bestEndless"), 0)))
	main.best_delve = maxi(1, int(_num(m.get("bestDelve"), 1)))
	main.deepest = {}
	if m.get("deepest") is Dictionary:
		for c in m["deepest"]:
			if int(_num(m["deepest"][c], 0)) > 0:
				main.deepest[str(c)] = int(_num(m["deepest"][c], 0))
	main.deepest_new = {}
	if m.get("deepestNew") is Array:
		for c in m["deepestNew"]:
			main.deepest_new[str(c)] = true
	main.delve_best_by = {}
	var by = m.get("bestDelveBy", {})
	if by is Dictionary:
		for c in by:
			if by[c] is Dictionary:
				main.delve_best_by[str(c)] = {"depth": maxi(0, int(_num(by[c].get("depth"), 0))), "endless": maxi(0, int(_num(by[c].get("endless"), 0)))}
	main.quarters = int(_num(m.get("quarters"), 0)) & 15
	main.gate_taught = m.get("gateTaught", false) == true
	main.potion_told = m.get("potionTold", false) == true
	main.bell_told = m.get("bellTold", false) == true
	main.next_mode = "hardcore" if m.get("mode") == "hardcore" else "normal"
	# (the mana option gone: always cooldowns, loot.gd set_limit)
	loot.limit = "cooldown"


## (An old save) Has he a melded or ranked word: found (the meta's `known`, read first) or held (the run's words).
static func melded_before(loot, s: Dictionary) -> bool:
	var W := preload("res://scripts/words.gd")
	var ids: Array = []
	for w in loot.known:
		if loot.known[w] is Dictionary and loot.known[w].get("found", false) == true:
			ids.append(str(w))
	if s.get("words") is Dictionary:
		for w in s["words"]:
			if int(_num(s["words"][w], 0)) > 0:
				ids.append(str(w))
	for w in ids:
		if loot._words["color"].has(w) and (W.is_meld(w) or W.is_rank(w)):
			return true
	return false


## The run put back (game.ts restore), before his town is laid out.
static func restore_run(main, s: Dictionary) -> void:
	# (THE BRAWLER'S COMBOS: a Fourth Globe he holds named The Hat Trick, heroes/brawler5.gd)
	preload("res://scripts/heroes/brawler5.gd").rename_pieces(s)
	var loot = main.loot
	# (THE PACK COLLAR is gone with the animals: another of the Ranger's uniques in its place: tree_change.gd)
	preload("res://scripts/tree_change.gd").no_collar_run(loot, s)
	# (ONE WEAPON IN EACH HAND: a pair of before is the main hand's piece, and its plain fellow given once: heroes/six_arms.gd)
	load("res://scripts/heroes/six_arms.gd").both(loot, s)
	load("res://scripts/heroes/six_arms.gd").mended(s)
	var h = main.hero
	var q = main.quest610
	# (NORMAL OR HARDCORE: a hero saved before there were modes, Normal: game/modes.ts MODE_BEFORE)
	main.hero_mode = "hardcore" if s.get("mode") == "hardcore" else "normal"
	# (ONE LIFE, one_life.gd: whether he has been told; the floor he last rose on; and, closed on the question, the fall it asks of)
	main.one_told = s.get("oneLife", false) == true
	main.risen_on = str(s.get("risenOn", ""))
	main.fallen_run = s["fallen"] if s.get("fallen") is Dictionary else {}
	loot.level = maxi(1, int(_num(s.get("level"), 1)))
	loot.xp = maxf(0.0, _num(s.get("xp"), 0.0))
	loot.points = maxi(0, int(_num(s.get("points"), 0)))
	if s.get("attrs") is Dictionary:
		for k in ["str", "dex", "int"]:
			loot.attrs[k] = _num(s["attrs"].get(k), loot.attrs[k])
	if s.get("gear") is Dictionary:
		for slot in loot.gear:
			loot.gear[slot] = s["gear"].get(slot) if s["gear"].get(slot) is Dictionary else null
	if s.get("bag") is Array:
		loot.bag = s["bag"].filter(func(it): return it is Dictionary).slice(0, loot.BAG)
	if s.get("words") is Dictionary:
		loot.words = {}
		for w in s["words"]:
			if loot._words["color"].has(w):
				loot.words[w] = maxi(0, int(s["words"][w]))
	loot.gold = maxi(0, int(_num(s.get("gold"), 0)))
	h.walked = maxf(0.0, _num(s.get("walked"), 0.0))
	var gq = s.get("guide")
	if gq is Dictionary:
		for k in ["met", "quick", "slow", "evade"]:
			main.guide.set(k, gq.get(k) == true)
	loot.kills = maxi(0, int(_num(s.get("kills"), 0)))
	main.last_floor = maxi(1, int(_num(s.get("depth"), 1)))
	loot.cleared = maxi(0, int(_num(s.get("cleared"), 0)))
	main.way_depth = maxi(1, int(_num(s.get("way"), 1)))
	# (the run's own number; ENDLESS MODE: the endless level reached and its floor, a floor past the last built not one)
	main.run_seed = int(_num(s.get("seed"), 0))
	if main.run_seed == 0:
		main.run_seed = randi()
	main.endless = maxi(0, int(_num(s.get("endless"), 0)))
	# (A FLOOR'S PACKS LAID ANEW EACH VISIT: the visit he was on, good for the first place laid now: main.gd _visit_seed_for)
	var vk = s.get("visit")
	main.visit_keep = {"place": str(vk.get("place", "")), "seed": int(_num(vk.get("seed"), -1)), "layout": str(vk.get("layout", ""))} if vk is Dictionary else {}
	main.delve = maxi(1, int(_num(s.get("delve"), 1)))
	main.steps = main.OneRun.steps_of(s)
	var ef := int(_num(s.get("endlessFloor"), 0))
	main.endless_floor = (ef if ef >= 1 and ef <= main.last_built() else main.endless_floor_for(main.endless, 0)) if main.endless > 0 else 0
	main.rim_seen = clampi(int(_num(s.get("rimSeen"), 0)), 0, main.endless)
	main.final_open = s.get("finalOpen") == true
	main.plan = (s.get("plan") as Array).filter(func(w): return w is String) if s.get("plan") is Array else []
	loot.body_searched = s.get("body", false) == true
	loot.stairs_caved = s.get("caved", false) == true
	# (THE TOWN'S STAIRS BLOCKED, main.gd STAIRS_BLOCKED, with its switch on: a hero who has reached floor 2 has his stairs fallen,
	# whatever his save says of them: one saved before the stairs caved in (26 Nov 2026) came down them whole, and would
	# otherwise be the very player who walks down them from town and ends up on floor 1 again. Nothing new is kept)
	if main.stairs_blocked_on() and main.way_depth >= 2:
		loot.stairs_caved = true
	# (a game saved before the night came in, and already up from floor 5: the morning come)
	loot.morning = s.get("morning", false) == true or main.way_depth >= 6 or loot.cleared >= 5
	loot.cage_up = cage_up_of(s, loot.morning)
	# (THE CITY TOWN'S MOMENTS, the gatehouse's, city_gate.gd. A save from before them has no such lines: read by what it holds, so
	# that no film is ever seen late: the gate dropped if he has been past floor 10 (the camp his town, `way` 11 or more), the
	# banner down if he has been past the Crier (into floor 12: `cleared` 11 or more, or `way` 12))
	loot.gate_dropped = s["gateDropped"] if s.get("gateDropped") is bool else main.way_depth >= 11
	loot.banner = str(s["banner"]) if s.get("banner") is String and str(s["banner"]) in ["", "due", "down"] else ("down" if loot.cleared >= 11 or main.way_depth >= 12 else "")
	loot.words_home = s.get("wordsHome", false) == true
	loot.town20_said = (s.get("town20Said") as Array).filter(func(w): return w is String) if s.get("town20Said") is Array else []
	loot.hill_stair = s.get("hillStair", false) == true
	# (THE CITY TOWN'S OTHER FOUR MOMENTS, city_more.gd: a save from before them read by what it holds, so that no film is seen late:
	# each "on" if he has been past its floor's boss, the carts hauled open if he has been into floor 11)
	loot.city_water = _city_flag(s, "cityWater", loot.cleared >= 12 or main.way_depth >= 13)
	loot.city_oven = _city_flag(s, "cityOven", loot.cleared >= 13 or main.way_depth >= 14)
	loot.city_shutters = _city_flag(s, "cityShutters", loot.cleared >= 14 or main.way_depth >= 15)
	loot.city_carts = s["cityCarts"] if s.get("cityCarts") is bool else (loot.cleared >= 10 or main.way_depth >= 12)
	loot.quest_given = s.get("asked", false) == true
	loot.ring_lit = s.get("ring", false) == true
	# (THE STORY'S LINES said to him, story_lines.gd; a save from before them: what he is past counts as told)
	loot.story_said = {}
	if s.get("storySaid") is Array:
		for k in s["storySaid"]:
			loot.story_said[str(k)] = true
	else:
		loot.story_said = preload("res://scripts/story_lines.gd").said_before(loot, main)
	loot.quest = "heart" if s.get("quest", "") == "heart" else ""
	loot.furnace = str(s.get("furnace", "")) if s.get("furnace", "") in ["asked", "gear", "out", "done"] else ""
	loot.meld = str(s.get("meld", "")) if s.get("meld", "") in ["stone", "open"] else ""
	loot.meld_ask = s.get("meldAsk", false) == true
	# (THE FIRST MELD TAUGHT, loot.gd meld_taught; a save from before it, the Meldstone given: taught if a melded or ranked word is
	# among the words he has found or holds, else it waits: docs/story/first_meld_tutorial.md section 3)
	if s.has("meldTaught"):
		loot.meld_taught = s["meldTaught"] == true
	else:
		loot.meld_taught = loot.meld == "open" and melded_before(loot, s)
	# (THE FIRST BURN, loot.gd BURN_TUT: a save from before it has not been shown it, and is not: its hand-in is behind it or not)
	loot.burn_tut = str(s.get("burnTut", "")) if s.get("burnTut", "") in ["due", "done"] else ""
	# (a save from before the lesson: his two words came with the stone)
	loot.meld_gave = str(s["meldGave"]) if s.get("meldGave", "") in ["given", "old"] else ("old" if loot.meld == "open" else "")
	loot.burn_rune = str(s.get("burnRune", "")) if loot.BurnLesson.DAMAGE.has(str(s.get("burnRune", ""))) else ""
	loot.told_carrier = s.get("toldCarrier", false) == true
	loot.chained_told = s.get("chainedTold", false) == true
	loot.wheel_met = {}
	if s.get("wheelMet") is Array:
		for n in s["wheelMet"]:
			loot.wheel_met[int(_num(n, 0))] = true
	loot.rift_told = s.get("riftTold", false) == true
	loot.mallet_taken = s.get("malletTaken", false) == true
	loot.chained_beaten = (s.get("chainedBeaten") as Array).filter(func(f): return f is float or f is int).map(func(f): return int(f)) if s.get("chainedBeaten") is Array else []
	if q != null:
		q.dust = maxi(0, int(_num(s.get("dust"), 0)))
		q.feather = str(s.get("feather", "")) if s.get("feather", "") in ["asked", "got", "given"] else ""
		q.city_seen = s.get("citySeen", false) == true
		q.pieces = clampi(int(_num(s.get("pieces"), 0)), 0, 7)
		q.roll_pages = maxi(0, int(_num(s.get("rollPages"), 0)))
		# (THE MUSTER ROLL: no `roll` kept (a save from before it), her ask still to come; a page held means he has broken a
		# stronghold, so he has been taught: docs/story/muster_roll_quest.md section 7)
		q.roll = str(s.get("roll", "")) if s.get("roll", "") in ["found", "asked", "given"] else ""
		q.roll_taught = s.get("rollTaught", false) == true or q.roll_pages > 0
		var lo = s.get("laidOut")
		q.roll_pick = []
		if lo is Dictionary and lo.get("mystic") is Array:
			q.roll_pick = lo["mystic"].filter(func(it): return it is Dictionary).slice(0, 3)
	# (FLOORS 11 TO 15's quests: game.ts restore, cleanLaidOut: up to three pieces of the armourer's pick)
	var q11 = main.quest1115
	if q11 != null:
		var step := func(v) -> String: return str(v) if v in ["asked", "got", "given"] else ""
		q11.jar = step.call(s.get("jar", ""))
		q11.pages = clampi(int(_num(s.get("pages"), 0)), 0, 7)
		q11.clapper = step.call(s.get("clapper", ""))
		var lo = s.get("laidOut")
		q11.laid_out = []
		if lo is Dictionary and lo.get("armourer") is Array:
			q11.laid_out = lo["armourer"].filter(func(it): return it is Dictionary).slice(0, 3)
	# (THE VENDORS' NEW STOCK, loot.gd VENDOR_REFRESH: the shelves put back, each piece checked as the bag's are; A SAVE WITHOUT THEM
	# (from before they were kept, or a test hero's) is stocked for where he is as he first comes into town: main.gd _build)
	if loot.VENDOR_REFRESH:
		var sh = s.get("shops")
		var st = s.get("stocked")
		if sh is Dictionary and sh.get("armourer") is Array and sh.get("mystic") is Array and st is Dictionary and int(_num(st.get("level"), 0)) >= 1:
			for id in ["armourer", "mystic"]:
				loot.shops[id] = (sh[id] as Array).filter(func(it): return it is Dictionary).slice(0, int(loot._tune.get("shopSize", 10)))
			loot.stocked = {"floors": maxi(0, int(_num(st.get("floors"), 0))), "level": maxi(1, int(_num(st.get("level"), 1)))}
		else:
			loot.stocked = {"floors": 0, "level": 0}
	# (THE ROYAL CARDS: game.ts restore, cleanCards)
	loot.cards = load("res://scripts/act3/royal_cards.gd").clean(s.get("cards"))
	# (FLOORS 16 TO 20's quests: game.ts restore)
	var q16 = main.get("quest1620")
	if q16 != null:
		q16.bird = str(s.get("bird", "")) if s.get("bird", "") in ["asked", "mended"] else ""
		q16.bird_parts = clampi(int(_num(s.get("birdParts"), 0)), 0, 7)
		q16.court = str(s.get("court", "")) if s.get("court", "") in ["asked", "given"] else ""
		q16.captain_jar = str(s.get("captainJar", "")) if s.get("captainJar", "") in ["got", "given"] else ""
	# his moves' slots: the words set in each, as they were (a word no longer one of the game's is let go)
	h.loadout.closed = {}
	h.loadout.came_back = []
	for side in ["front", "behind"]:
		var got = s.get(side)
		if not (got is Array) or got.size() != 3:
			continue
		var into: Array = h.loadout.front if side == "front" else h.loadout.behind
		for i in 3:
			into[i] = (got[i] as Array).map(func(w): return w if (w is String and loot._words["color"].has(w)) else null) if got[i] is Array else []
	loot.derive()
	h.loadout.set_level(loot.level, loot.ring_lit)
	# (THE SECOND SLOTS LATER, words.gd SLOTS_LATER; docs/gameplay/word_slots_later.md b 3: a hero saved with a word in a slot that
	# has since closed: it moves to an empty open slot on its side of the same move, or goes back among his words, never lost; and
	# he is told once, as he comes into town: main.gd slot_note, the Story's lines, docs/story/slot_moment.md part 2)
	for w in h.loadout.trim():
		loot.words[w] = int(loot.words.get(w, 0)) + 1
	main.slot_note = slot_lines(h.loadout) if Words.slots_later_on() else []
	h.loadout.closed = {}
	h.loadout.came_back = []
	# (A NEW WORD SLOT'S MOMENT, words.gd SLOT_MOMENT: the slots opened and not yet filled, marked still: those still there, empty)
	h.loadout.fresh = {}
	if s.get("slotFresh") is Array:
		for key in s["slotFresh"]:
			var p: PackedStringArray = str(key).split(":")
			if p.size() != 3 or not (p[1] in ["front", "behind"]):
				continue
			var g: Array = h.loadout.slots(clampi(int(p[0]), 0, 2), p[1])
			if int(p[0]) >= 0 and int(p[0]) <= 2 and int(p[2]) >= 0 and int(p[2]) < g.size() and g[int(p[2])] == null:
				h.loadout.fresh[str(key)] = true
	main.PortalRun.restore(main, s)
	preload("res://scripts/quests_one_floor.gd").restore(main, s)
	# (THE PORTAL RUN, no quests: what of one is in his hand, paid: portal_gifts.gd)
	if main.PortalRun.on() and main.PortalRun.quiet(main):
		preload("res://scripts/portal_gifts.gd").paid(main)
	# (a check's hero, WS_REAL: his talents with him, which a save's own way in puts back itself)
	if s.get("real") == true:
		main.restore_talents(s)
		loot.derive()
	# (back in his town, his life and his flasks full: game.ts restore)
	h.life = h.max_life
	loot.potions = loot.POTIONS


## THE TOWN'S CAGE (town_cage_ride.gd): whether he has ridden it up from floor 5, so that it stands in his town. As the save says
## (`cageUp`, written since 29 Nov 2026 at every ride up, the film switched on or not). A SAVE FROM BEFORE THAT has no such line,
## and is read by what it does hold, `morning` as it was just read back (above): the morning comes only with the ride up
## (ways.gd), so a save that says `morning` has ridden it, and one that says it has not, or says nothing of it (from before the
## night, 27 Nov 2026), has ridden it if he has been out of the prison since (the gate down the mountain unbarred, floor 6 or
## deeper reached or come into: `way` 6 or more, `cleared` 5 or more). So a hero already up has his cage standing and never sees
## its film late; one who has not been up has none.
static func cage_up_of(s: Dictionary, morning: bool) -> bool:
	if s.get("cageUp") is bool:
		return s["cageUp"]
	return morning


## The words he had bought from the wordsmith on this visit, gone from his shelf again (game.ts restore, wordsBought): once his
## town is laid out and the shelf rolled.
static func restore_bought(main, s: Dictionary) -> void:
	var loot = main.loot
	if s.get("wordsBought") is Array:
		for i in s["wordsBought"]:
			var k := int(i)
			if k >= 0 and k < loot.word_stock.size():
				loot.word_stock[k] = null


## (THE CITY TOWN'S OTHER FOUR MOMENTS) One of city_more.gd's flags read back: as saved, or, from a save before them, "on" if `past`.
static func _city_flag(s: Dictionary, key: String, past: bool) -> String:
	if s.get(key) is String and str(s[key]) in ["", "due", "on"]:
		return str(s[key])
	return "on" if past else ""
