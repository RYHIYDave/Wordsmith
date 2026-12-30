## THE GUIDE for a new player (game.ts guideStep; its words ui/guide.ts guideBanner, as with a mouse and keys): which prompt
## shows now, in the order the game has them:
##   USE    his first word is on a move: what to press, the move's name with its words, and the word's own plain line (for
##          a while after it is put there)
##   FIGHT  in a fight, till each is done: a line for each move open (TAP to STRIKE, TAP + HOLD to SLAM, SWIPE to LUNGE, or with a
##          mouse LEFT CLICK, RIGHT CLICK, SPACE); each ticked as it is done (game.ts guideRows, updateGuide: `met` once an enemy awake is near him first)
##   SMITH  his first word in hand, whichever it is: put it on Strike (in a fight: when the fight is over)
##   TAKE   a word lying near, before he has set one: walk over it
##   CARRY / RING  the stone in hand: for a few seconds on finding it, and on coming into town with it
##   in town before the ring is lit: MOVE (till 3 tiles walked), then QUEST (talk to the wordsmith), then STAIRS (go down)
##   BODY   the fallen wordsmith in sight and close
##   MOVE   till 3 tiles walked
## The first word's prompts are a new player's lesson: once a word has been set in a move they are over (game.ts endGuide;
## loot.gd `taught`), and a word come by after that is only announced (hud.gd WORD FOUND).
## `point`: what the prompt points at on the screen, an attack's plate (0, 1), the Lunge's button (2); -1 nothing.
## `gesture`: with a finger, the gesture the prompt asks for, drawn as a ghost where it should be made (main.ts hudIn.gesture;
## touch.gd draws it): {kind: stick|tap|hold|flick, at (game pixels on the screen, a tap's or a hold's), dir (the stick's)}.
##
## THE QUEST'S LINE (ui/guide.ts questBanner; game.ts updateSpeak, questGivers, turnInFor; game/quest_marks.ts), when the
## guide has nothing to say: "Speak to the ARMOURER" the moment he has a quest to give (the ring lit), and "Return to the
## ARMOURER" the moment the furnace is out and as the hero comes into a place with that done; the same for the wordsmith
## and his stone. Under it, where they are (in town) or the way back to them (on a floor). It goes when it has been seen 6 s,
## or they have been seen to. (The rune that floats over the one it names: act1/quest610.gd _Marks.)
extends RefCounted

const Words := preload("res://scripts/words.gd")
const QOF := preload("res://scripts/quests_one_floor.gd")

const STEPS := 3.0
## (THE MUSTER ROLL: how far up from the altar's foot the tap's ghost is laid on it, game pixels on the screen)
const ALTAR_TAP_UP := 8.0
## (one of the folk in town: how far up from where he stands the tap's ghost is laid on him)
const FM_TAP_UP := 16.0
## (defs.ts GUIDE.sight: the body, or a word on the floor, is pointed out from this far off)
const SIGHT := 9.0
## (ui/guide.ts pressName, with a mouse: what makes the quick attack, the slow one, the evasive move)
const PRESS := ["LEFT CLICK", "HOLD RIGHT CLICK", "SPACE"]
## (ui/guide.ts pressName, with a finger)
const TOUCH_PRESS := ["TAP", "TAP + HOLD", "SWIPE"]
const SwipeHold := preload("res://scripts/swipe_hold.gd")
const Aimed := preload("res://scripts/aimed.gd")

var main  # main.gd
var use_t := 0.0
## (game.ts guide.set: the move his word was last set on, the one the USE prompt is about)
var at := 0
var point := -1
## (the quest's line: who it names, how long it has yet to be seen, whether it says "Return to"; who had something for him
## a moment ago, whom he was bringing something back for, and the place he was in)
var _speak := {}
## (the armourer's line held aside while floor 3's furnace steps show: _banner_now)
var _speak_held := {}
var _givers: Array = []
var _back := ""
var _place := ""
var _frame := -1
## THE FIGHT'S LESSON (game.ts newGuide: met, quick, slow, evade; the potion's is a lesson of its own: potion_lesson.gd), kept in the save
var met := false
## (THE CHAINED FOE MADE PLAIN: how long the banner of the first chained foe he meets has yet to be seen: chained_rare.gd)
var chained_t := 0.0
## (THE FIRST ROYAL CARD, royal_lesson.gd: how long the line that sends him to the stranger has yet to be seen, whose card; at home, which town it was told in)
var royal_t := 0.0
var royal := ""
var _royal_town := 0
var _royal_home_t := 0.0
## (THE SONGBIRD MADE PLAIN: how long the banner to take the King's broken songbird has yet to be seen: act3/quest1620.gd)
var bird_t := 0.0
var quick := false
var slow := false
var evade := false
## (TUNE.aggroRadius + 1.5, an enemy this near and seen: met)
const MET := 9.0 + 1.5
var gesture := {}
## (ui/guide.ts guideAttack) The attack the prompt asks a word onto just now, out of a fight, or -1: a controller's Y opens the
## inventory there.
var ask_at := -1
## (THE FIRST STRONGHOLD, told once: act1/hold_hint.gd)
var hold_hint := preload("res://scripts/act1/hold_hint.gd").new()


## The prompt for this moment: {caption, text, sub}, or empty. `seen`: it is on the screen (the boss's bar, or the news of a
## word, may be in its place): the quest's line counts only the time it is seen.
## QUEST TALK (main.gd quest_talk_on): each quest under way, its name and its short line, as the left of the screen shows them
## (hud.gd). Floors 1 to 5's three: the wordsmith's Master Rune-stone, the armourer's furnace, the wordsmith's Meldstone. The lines
## cut to a few words each, his word on the phone, 29 Nov 2026: “The quest banner is way too wordy” (the left line, his pick); in
## at his yes to the picture (docs/mockups/quest_words/left_lines_shorter.png): “Yes, new build (Recommended)”.
const QUEST_LOG := {
	"stone": ["THE MASTER RUNE-STONE", "Find the fallen wordsmith."],
	"stoneCarried": ["THE MASTER RUNE-STONE", "Give the wordsmith the stone."],
	"furnace": ["THE FURNACE", "Shut down the furnace."],
	"furnaceGear": ["THE FURNACE", "Set the gear in the crank."],
	"furnaceOut": ["THE FURNACE", "Speak to the armourer."],
	# (floor 3's own steps, main.gd furnace_steps_on: furnace.gd floor_step)
	"furnace_stoker": ["THE FURNACE", "Defeat the Stoker."],
	"furnace_grab": ["THE FURNACE", "Grab the crank gear."],
	"furnace_crank": ["THE FURNACE", "Use the crank to shut down the furnace."],
	"furnace_open": ["THE FURNACE", "The fire is out. Go into the hall."],
	"meld": ["THE MELDSTONE", "Defeat the boss and take the Meldstone."],
	"meldCarried": ["THE MELDSTONE", "Carry the Meldstone to town."],
	# (floors 6 to 10: the mystic's muster roll, act1/quest610.gd MUSTER_QUEST roll_step; docs/story/muster_roll_quest.md section 8)
	"rollFind": ["THE MUSTER ROLL", "Find the stronghold in the Quarry."],
	"rollFindAny": ["THE MUSTER ROLL", "Find a cult stronghold."],
	"rollGuards": ["THE MUSTER ROLL", "Defeat the two guards."],
	"rollTake": ["THE MUSTER ROLL", "Take the guard's word."],
	"rollSpare": ["THE MUSTER ROLL", "Find a spare word. The guards carry a word."],
	"rollAltar": ["THE MUSTER ROLL", "Burn a rune on the altar."],
	"rollDoor": ["THE MUSTER ROLL", "Go through the door."],
	"rollWave": ["THE MUSTER ROLL", "Defeat wave %d of %d."],
	"rollPage": ["THE MUSTER ROLL", "Take the muster roll page."],
	"rollMore": ["THE MUSTER ROLL", "Break strongholds for pages (%d of 3)."],
	"rollBack": ["THE MUSTER ROLL", "Bring the roll to the mystic."],
	# (floors 6 to 10: the mystic's feather, then the ward-stone)
	"feather": ["THE QUEEN'S FEATHER", "Defeat the Queen vulture."],
	"featherCarried": ["THE QUEEN'S FEATHER", "Give the mystic the feather."],
	"wardstone": ["THE WARD-STONE", "Take the ward-stone's pieces (%d of 3)."],
	"wardstoneWhole": ["THE WARD-STONE", "Set the pieces of the ward-stone in the obelisks."],
	"wardstoneDone": ["THE WARD-STONE", "Defeat the Drowned Eye."],
	# (floors 11 to 15: the mystic's jar, then the unstruck pages; the armourer's clapper)
	"jar": ["THE CRIER'S VOICE", "Find a Silent Order jar."],
	"jarCarried": ["THE CRIER'S VOICE", "Bring the jar to the mystic."],
	"pages": ["THE UNSTRUCK PAGES", "Find the pages (%d of 3)."],
	"pagesWhole": ["THE UNSTRUCK PAGES", "Wipe away the Censor's ink."],
	"clapper": ["THE CLAPPER", "Ring every bell in time."],
	"clapperCarried": ["THE CLAPPER", "Take the armourer the clapper."],
	# (floors 16 to 20: the armourer's songbird, the stranger's court, the knight-captain's voice)
	"bird": ["THE SONGBIRD", "Find the parts (%d of 3)."],
	"birdWhole": ["THE SONGBIRD", "Give the armourer the bird."],
	"court": ["THE ROYAL COURT", "Gather the four royals."],
	"courtWhole": ["THE ROYAL COURT", "Bring the cards to the stranger."],
	"captain": ["THE KNIGHT-CAPTAIN", "Return the captain's voice."],
}


## (a quest's line with its count in it)
func _logged(key: String, n := -1) -> Array:
	var q: Array = QUEST_LOG[key]
	return [q[0], str(q[1]) % n if n >= 0 else str(q[1])]


## (how many of a set's three are his: the bits of `v`)
func _bits(v: int) -> int:
	return (v & 1) + ((v >> 1) & 1) + ((v >> 2) & 1)


func quest_log() -> Array:
	var loot = main.loot
	# (THE PORTAL RUN: no quests, no log: portal_run.gd QUESTS)
	if main.PortalRun.quiet(main):
		return [["THE MELDSTONE", STONE_SAYS[stone_step()]]] if stone_step() in ["lies", "carry"] and _stone_t <= 0.0 else []
	if loot == null or main.get("in_endless") == true or int(main.get("trial")) > 0 or main.get("practice") == true:
		return []
	if QOF.on():
		return _log_now()
	var out: Array = []
	if not loot.ring_lit:
		if loot.quest == "heart":
			out.append(QUEST_LOG["stoneCarried"])
		elif loot.quest_given:
			out.append(QUEST_LOG["stone"])
	# (floor 3's own steps while he is on them, whether the armourer has asked or not: furnace.gd floor_step)
	var f = main.get("furnace")
	var fs: String = f.floor_step() if f != null and is_instance_valid(f) else ""
	if fs != "":
		out.append(QUEST_LOG["furnace_" + fs])
	else:
		match str(loot.furnace):
			"asked":
				if not main.OneRun.lost(main, "furnace"):
					out.append(QUEST_LOG["furnace"])
			"gear":
				if not main.OneRun.lost(main, "furnace"):
					out.append(QUEST_LOG["furnaceGear"])
			"out":
				out.append(QUEST_LOG["furnaceOut"])
	if loot.meld == "stone":
		out.append(QUEST_LOG["meldCarried"])
	elif loot.meld_ask and loot.meld == "" and not main.OneRun.lost(main, "meld"):
		out.append(QUEST_LOG["meld"])
	var q6 = main.get("quest610")
	# (THE MUSTER ROLL, asked first: its step, read from what is on the floor)
	if q6 != null:
		var rs: String = q6.roll_step()
		# (ONE RUN, one_run.gd lost: a quest whose floor is behind him leaves no line he can never follow)
		if rs in ["find", "more"] and main.OneRun.lost(main, "roll"):
			rs = ""
		match rs:
			"find":
				out.append(_logged("rollFindAny" if q6.roll_past_quarry() else "rollFind"))
			"guards", "take", "spare", "altar", "door", "page", "back":
				out.append(_logged("roll" + rs.capitalize()))
			"waves":
				var hs = q6.holds
				var hn: int = q6.roll_hold()
				var ql: Array = QUEST_LOG["rollWave"]
				out.append([ql[0], str(ql[1]) % [maxi(1, int(hs.st[hn]["wave"])), int(hs.Q["hold"]["waves"]["n"])]])
			"more":
				out.append(_logged("rollMore", int(q6.roll_pages)))
	if q6 != null:
		match str(q6.feather):
			"asked":
				if not main.OneRun.lost(main, "feather"):
					out.append(_logged("feather"))
			"got":
				out.append(_logged("featherCarried"))
			"given":
				# (and not once the Fen is beaten and its way taken home, the way open to the eleventh: the Drowned Eye is dead, and
				# "Set the pieces of the ward-stone in the obelisks." would send him back to a fight won; mended 2 Dec 2026)
				if int(loot.cleared) < 10 and int(main.way_depth) < 11:
					var p = q6.get("pillars")
					if p != null and is_instance_valid(p) and p.siege_broken():
						out.append(_logged("wardstoneDone"))
					else:
						if q6.taken() < 3 and main.OneRun.lost(main, "wardstone"):
							pass
						else:
							out.append(_logged("wardstone", q6.taken()) if q6.taken() < 3 else _logged("wardstoneWhole"))
	var q11 = main.get("quest1115")
	if q11 != null:
		match str(q11.jar):
			"asked":
				if not main.OneRun.lost(main, "jar"):
					out.append(_logged("jar"))
			"got":
				out.append(_logged("jarCarried"))
			"given":
				if int(loot.cleared) < 15 and not main.OneRun.lost(main, "pages"):
					out.append(_logged("pages", q11.taken()) if q11.taken() < 3 else _logged("pagesWhole"))
		match str(q11.clapper):
			"asked":
				if not main.OneRun.lost(main, "clapper"):
					out.append(_logged("clapper"))
			"got":
				out.append(_logged("clapperCarried"))
	var q16 = main.get("quest1620")
	if q16 != null:
		if str(q16.bird) == "asked" and not main.OneRun.lost(main, "bird"):
			var n := _bits(int(q16.bird_parts))
			out.append(_logged("bird", n) if n < 3 else _logged("birdWhole"))
		if str(q16.court) == "asked":
			out.append(_logged("courtWhole") if q16.court_due() == "courtGive" else _logged("court"))
		if str(q16.captain_jar) == "got" and not main.OneRun.lost(main, "captain"):
			out.append(_logged("captain"))
	# (QUEST PIECES NOT LEFT BEHIND: a quest piece lying here, its quest's line says to pick it up: quest_guard.gd)
	var qg = main.get("quest_guard")
	if qg != null:
		out = qg.log_lines(out)
	return out


## THE QUESTS, ONE FLOOR EACH (quests_one_floor.gd): of what is under way, only what can be done on the floor he is on (in town: the
## next), and what he has in hand to bring.
func _log_now() -> Array:
	var loot = main.loot
	var out: Array = []
	var n := QOF.floor_now(main)
	if not loot.ring_lit:
		if loot.quest == "heart":
			out.append(QUEST_LOG["stoneCarried"])
		elif loot.quest_given:
			out.append(QUEST_LOG["stone"])
	var f = main.get("furnace")
	var fs: String = f.floor_step() if f != null and is_instance_valid(f) else ""
	if fs != "":
		out.append(QUEST_LOG["furnace_" + fs])
	elif str(loot.furnace) == "out":
		out.append(QUEST_LOG["furnaceOut"])
	elif n == 3 and str(loot.furnace) in ["asked", "gear"] and not main.PortalRun.on():
		out.append(QUEST_LOG["furnace" if str(loot.furnace) == "asked" else "furnaceGear"])
	if loot.meld == "stone":
		out.append(QUEST_LOG["meldCarried"])
	elif loot.meld_ask and loot.meld == "" and n == 5:
		out.append(QUEST_LOG["meld"])
	var q6 = main.quest610
	var rs: String = q6.roll_step()
	match rs:
		"back", "page":
			out.append(QOF.log_line("roll" + rs.capitalize()))
		"find":
			if n >= 6 and n <= 10:
				out.append(_logged("rollFind" if n == 6 else "rollFindAny"))
		"guards", "take", "spare", "altar", "door":
			out.append(_logged("roll" + rs.capitalize()))
		"waves":
			var ql: Array = QUEST_LOG["rollWave"]
			out.append([ql[0], str(ql[1]) % [maxi(1, int(q6.holds.st[q6.roll_hold()]["wave"])), int(q6.holds.Q["hold"]["waves"]["n"])]])
	if q6.feather == "got":
		out.append(_logged("featherCarried"))
	elif q6.feather == "asked" and n == QOF.FEATHER:
		out.append(_logged("feather"))
	if q6.hunt_whole():
		out.append(QOF.log_line("huntWhole"))
	elif q6.hunt_state == "asked" and n == QOF.HUNT:
		out.append(QOF.log_line("hunt", q6.taken()))
	var q11 = main.quest1115
	if q11.jar == "got":
		out.append(_logged("jarCarried"))
	elif q11.jar == "asked" and n == QOF.JAR:
		out.append(QOF.log_line("jar"))
	if n == QOF.SEALS and int(loot.cleared) < QOF.SEALS and (q11.seals == "asked" or q11.taken() > 0 or not main.is_home(main.place)):
		out.append(QOF.log_line("seals", q11.taken()) if q11.taken() < 3 else QOF.log_line("sealsWhole"))
	if q11.clapper == "got":
		out.append(_logged("clapperCarried"))
	elif q11.clapper == "asked" and n >= 11 and n <= 15:
		out.append(_logged("clapper"))
	var q16 = main.quest1620
	if q16.bird_whole():
		out.append(QOF.log_line("birdWhole"))
	elif q16.bird == "asked" and n == QOF.KEEP:
		out.append(QOF.log_line("bird"))
	if q16.court_due() == "courtGive":
		out.append(_logged("courtWhole"))
	elif q16.court == "asked" and n >= QOF.COURT and n <= 20:
		out.append(_logged("court"))
	if n == QOF.KEEP and not main.is_home(main.place) and q16.captain != null:
		if q16.captain_jar == "got":
			out.append(QOF.log_line("captain"))
		elif q16._jar != null:
			out.append(QOF.log_line("captainFind"))
	if main.get("quest_guard") != null:
		out = main.quest_guard.log_lines(out)
	return out


## THE LINE AT THE TOP, NO FLICKER (the launch audit's `quest-flicker`: on floor 2, the stone carried, the fight's lesson and
## "Return to the WORDSMITH" took turns at the top, the quest's line once gone in 0.3 s): this is the line's one owner, and it
## holds what it shows. A fight is one stretch from its first awake monster near to FIGHT_HOLD seconds after the last (a pack fought
## through, its gaps up to 4.6 s in play, is one; the walk to the next, 7 s and more, is not); and the fight's lesson, the quest's
## line and the empty line after either, once shown, stay READ seconds before another of the three may take the line.
## (check_quest_flicker.gd, `--only=questflicker`)
const FIGHT_HOLD := 5.0
const READ := 3.0
var _fight_left := 0.0
var _shown := ""
var _shown_t := 0.0
var _last := {}
## (whether the empty line now showing came after the fight's lesson or the quest's line)
var _blank_after := false


## Whether a fight is on: an awake monster near (main.gd _in_fight), or one was within FIGHT_HOLD seconds.
func fighting() -> bool:
	return main._in_fight() or _fight_left > 0.0


func _kind(b: Dictionary) -> String:
	match str(b.get("caption", "")):
		"HOW TO PLAY":
			return "fight"
		"QUEST":
			return "quest"
	return "" if b.is_empty() else "other"


func banner(seen := true) -> Dictionary:
	# (the game's own time, a frame's once however often it is asked in that frame: not the clock on the wall, so that a slow
	# machine or a held game does not run a line's time out unseen)
	var fr := Engine.get_process_frames()
	var dt := 0.0 if fr == _frame else clampf(main.get_process_delta_time(), 0.0, 0.1)
	_frame = fr
	var held: bool = main.get_tree().paused
	if main._monsters != null and main.hero != null and main._in_fight():
		_fight_left = FIGHT_HOLD
	elif not held:
		_fight_left = maxf(0.0, _fight_left - dt)
	# (while the hold may keep the line before, or the empty line, the line that waits is asked unseen: its clock does not run till
	# it is up, and it is then seen its whole time; asked again, seen, only if the hold keeps nothing)
	var may_hold: bool = _shown_t < READ and ((_shown == "" and _blank_after) or _shown in ["fight", "quest"])
	var b := _banner_now(seen and not may_hold, dt)
	var k := _kind(b)
	if not held:
		_shown_t += dt
	if k != _shown:
		# (the fight's lesson or the quest's line not cut before it is read: kept, as it now is, till READ seconds have passed)
		# (only against each other or an empty line: anything else the game has to say takes the line at once)
		if _shown_t < READ and _shown == "" and _blank_after and k in ["fight", "quest"]:
			point = -1
			gesture = {}
			ask_at = -1
			return {}
		if _shown_t < READ and _shown in ["fight", "quest"] and k in ["fight", "quest", ""]:
			var keep := {}
			if _shown == "fight":
				var rows := rows_now()
				if rows.any(func(r): return not r["done"]) and not main.is_home(main.place):
					point = -1
					gesture = {}
					keep = _fight_banner(rows)
			elif _shown == "quest" and not _speak.is_empty():
				point = -1
				gesture = {}
				ask_at = -1
				if seen and not held:
					_speak["t"] -= dt
				keep = _last
			if not keep.is_empty():
				return keep
	# (not kept: the line now up asked again, seen, that its clock runs this frame as it is shown; a frame's once, nothing begun twice)
	if may_hold and seen:
		b = _banner_now(true, dt)
		k = _kind(b)
	if k != _shown:
		# (the quest's line gone with less of its time left than it takes to read: it has been read, and does not come back for a
		# moment's flash)
		if _shown == "quest" and not _speak.is_empty() and float(_speak["t"]) < READ:
			_speak = {}
			b = _banner_now(seen, 0.0)
			k = _kind(b)
		_blank_after = k == "" and _shown in ["fight", "quest"]
		_shown = k
		_shown_t = 0.0
	_last = b
	return b


func _banner_now(seen: bool, dt: float) -> Dictionary:
	hold_hint.main = main
	hold_hint.mark = null
	point = -1
	gesture = {}
	ask_at = -1
	# (ENDLESS MODE, NO STORY: on an endless level no lesson, no "Speak to" or "Return to" line, no hunt: game.ts storyHere)
	if main.get("in_endless") == true:
		return _stone_line(seen, dt)
	_speak_step()
	_fight_step()
	# (THE CHAINED FOE MADE PLAIN: the first one he meets, what he is and what to do, over anything else for its few seconds)
	if chained_t > 0.0:
		if seen and not main.get_tree().paused:
			chained_t -= dt
		# (his own words for it, 29 Nov 2026: “CHAINED FOES / Free and defeat the Chained Foe to take his word.”; the title big, no
		# caption, at his pick “2, title big (Recommended)”)
		return {"caption": "", "text": "CHAINED FOES", "sub": "Free and defeat the Chained Foe to take the foe's word."}
	var stn: Dictionary = _stone_line(seen, dt)
	if not stn.is_empty():
		return stn
	var ryl: Dictionary = _royal_line(seen, dt)
	if not ryl.is_empty():
		return ryl
	# (THE SONGBIRD MADE PLAIN: the King fallen, the bird before his throne not yet taken; the title big, as the chained foe's;
	# gone once it is taken: act3/quest1620.gd)
	var q16 = main.get("quest1620")
	if bird_t > 0.0 and q16 != null and q16.bird_spot() != null:
		if seen and not main.get_tree().paused:
			bird_t -= dt
		return {"caption": "", "text": q16._t("birdBannerTitle"), "sub": q16._t("birdBanner")}
	# (QUEST PIECES NOT LEFT BEHIND: a quest piece first seen lying, or the way out refused while it lies, the title big, as the
	# songbird's: quest_guard.gd)
	var qg = main.get("quest_guard")
	if qg != null:
		var gb: Dictionary = qg.banner(seen and not main.get_tree().paused, dt)
		if not gb.is_empty():
			return gb
	var b := _lesson()
	if not b.is_empty():
		return b
	# (FLOOR 3'S FURNACE STEP BY STEP, main.gd furnace_steps_on: each step of it told at the top as it changes; while he is on
	# them, the furnace's own steps say what to do, not "Return to the ARMOURER": furnace.gd)
	var f = main.get("furnace")
	if f != null and is_instance_valid(f):
		# (HELD ASIDE, NOT LOST (the launch audit): the armourer's line comes the moment the furnace is out, while the furnace's own
		# step still shows; it was thrown away then, and nothing brought it back on the floor, so once the steps were over (the
		# hall's boss fallen) nothing at the top said where to go. Now it waits while a step shows and is told, its time whole,
		# once they are over, if he still has the armourer's reward to fetch.)
		if f.floor_step() != "" and _speak.get("who", "") == "armourer":
			_speak_held = _speak.duplicate()
			_speak = {}
		elif f.floor_step() == "" and not _speak_held.is_empty():
			if _back_now() == "armourer" and _speak.is_empty():
				_speak = _speak_held
				_speak["t"] = float(main.loot.quest_text["speakSecs"])
			_speak_held = {}
		var fb: Dictionary = f.banner(seen and not main.get_tree().paused, dt)
		if not fb.is_empty():
			return fb
	# (THE FIRST STRONGHOLD: act1/hold_hint.gd; not where the Muster Roll teaches it)
	if main.quest610 == null or not main.quest610.roll_on():
		var hb: Dictionary = hold_hint.banner(seen and not main.get_tree().paused, dt)
		if not hb.is_empty():
			return hb
	# (THE MUSTER ROLL, act1/quest610.gd: each step's line at the top till his first stronghold falls; with a finger at the altar to be
	# given a word, the tap's ghost on it, as on the wordsmith in the first meld)
	var q6 = main.quest610
	if q6 != null:
		var ghost = q6.altar_ghost()
		if ghost != null and _touch() and not (main._inv != null and main._inv.visible):
			gesture = {"kind": "tap", "at": (main._touch.to_view(ghost) - Vector2(0, ALTAR_TAP_UP)).round()}
		var rb: Dictionary = q6.roll_banner(seen and not main.get_tree().paused, dt)
		if not rb.is_empty():
			return rb
	if _speak.is_empty():
		# (QUESTS610, F9_LAIRS: the ward-stone's hunt, DEFEAT each boss, when nothing else is to be said: ui/guide.ts huntBanner)
		return main.quest610.hunt_banner(seen and not main.get_tree().paused, dt) if main.quest610 != null else {}
	# (ONE FLOOR IS ONE RUN: no way to town from inside a floor while its boss lives: "Return to ...", "Speak to ..." a townsman wait,
	# their time kept, till the waypoint home is awake; the knight-captain stands on the floor itself)
	if main.OneFloor.here(main) and str(_speak["who"]) != "knight-captain" and (main.home_way == null or not main.home_way.open()):
		return {}
	if seen and not main.get_tree().paused:
		_speak["t"] -= dt
	var who: String = _speak["who"]
	var where: String = main.loot.quest_text["speakWhere"].get(who, "") if main.is_home(main.place) else main.loot.quest_text["speakBack"]
	# (QUESTS1620: the knight-captain, where he stands: quests1620.ts CAPTAIN_WHERE)
	if who == "knight-captain" and main.quest1620 != null:
		where = str(main.quest1620.Q.get("captainWhere", ""))
	# (his lines, 29 Nov 2026, from the doc of the quests' text: in town "Speak to the ..." with no line under it, whoever it is and
	# whether something is brought back; below ground "Return to the ..." or "Speak to the ..." over "Take the waypoint back to town.")
	if main.is_home(main.place):
		return {"caption": "QUEST", "text": "Speak to the %s." % who.to_upper(), "sub": ""}
	return {"caption": "QUEST", "text": "%s the %s." % ["Return to" if _speak["back"] else "Speak to", who.to_upper()], "sub": where}


## THE MELDSTONE'S QUEST (the owner, 30 Dec 2026: “Make sure you get a quest to pick up the meldstone and bring it to the wordsmith”), for every hero who finds one or carries one, read off
## what is so now, and so the same after the game is closed and opened: "lies", it stands where the boss fell; "carry", taken, still on the floor; "give", home with it; "" none.
## Its line stands as long as the step does: on a floor at the top for the royal card's LINE seconds, then small at the left (`quest_log`), for the rest of the floor (on a phone the box
## would lie over the place he walks on); in town at the left from the first. The royal card's own line waits till this quest is over. The way there: the quests' rune over the stone, the way home, the wordsmith, at the picture's edge
## while it is out of sight (act1/quest610.gd); on the map (plain_map.gd); in town the finger's ghost on him.
func stone_step() -> String:
	var loot = main.loot
	if loot == null or not main.PortalRun.on() or not main.PortalRun._his(main) or main.map == null:
		return ""
	if loot.meld == "stone":
		return "give" if main.is_home(main.place) else "carry"
	return "lies" if stone_at() != null else ""


## Where a Meldstone stands on this floor, come to rest; null, none.
func stone_at():
	if main.loot.meld != "" or main.is_home(main.place):
		return null
	for d in main.loot._drops:
		if d["kind"] == "stone" and float(d["age"]) >= main.loot.STONE_STANDS:
			return d["at"]
	return null


const STONE_SAYS := {"lies": "Pick up the MELDSTONE.", "carry": "Bring the MELDSTONE to the WORDSMITH in town.", "give": "Give the MELDSTONE to the WORDSMITH."}
## (the step last told, on which floor's laying, and how long its box at the top has yet to be seen)
var _stone_told := ""
var _stone_t := 0.0


func _stone_line(seen := false, dt := 0.0) -> Dictionary:
	var step := stone_step()
	var told := "%s %d" % [step, main.map.get_instance_id() if main.map != null else 0]
	if told != _stone_told:
		_stone_told = told
		_stone_t = main.royal_lesson.LINE
	var says := ""
	match step:
		"lies", "carry":
			if _stone_t <= 0.0:
				return {}
			if seen and not main.get_tree().paused:
				_stone_t -= dt
			says = STONE_SAYS[step]
		"give":
			var town = main.town
			if town == null or not is_instance_valid(town) or town.way_out == null or not town.way_out.may_tell() or main._inv.visible or main.talk_up() \
					or main._speech != null and not main._speech.talk_line.is_empty():
				return {}
			says = STONE_SAYS[step]
			# (not while another's mark stands first, the armourer's: one way at a time)
			if _touch() and town.smith_at() != null and main.quest610 != null and main.quest610.givers().has("wordsmith"):
				gesture = {"kind": "tap", "at": (main._touch.to_view(town.smith_at()) - Vector2(0, FM_TAP_UP)).round()}
	return {} if says == "" else {"caption": "", "text": "THE MELDSTONE", "sub": says}


## (THE FIRST ROYAL CARD, royal_lesson.gd) On the level, right after the large card: whose card goes to the stranger; at home, once each time he comes, while the stranger has his mark: to show him
## the cards, the finger's ghost on him meanwhile.
func _royal_line(seen: bool, dt: float) -> Dictionary:
	if stone_step() != "":
		return {}
	var home: bool = main.is_home(main.place)
	if home:
		var town = main.town
		if town == null or not is_instance_valid(town) or not town.royal_calls() or town.way_out == null or not town.way_out.may_tell() or main._inv.visible or main.talk_up() \
				or main._speech != null and not main._speech.talk_line.is_empty():
			return {}
		if _royal_town != town.get_instance_id():
			_royal_town = town.get_instance_id()
			_royal_home_t = main.royal_lesson.LINE
	var left := _royal_home_t if home else royal_t
	if left <= 0.0:
		return {}
	# (the finger's ghost on him as long as the line stands, no longer)
	if home and _touch() and main.town.stranger_at() != null:
		gesture = {"kind": "tap", "at": (main._touch.to_view(main.town.stranger_at()) - Vector2(0, FM_TAP_UP)).round()}
	if seen and not main.get_tree().paused:
		left -= dt
	if home:
		_royal_home_t = left
	else:
		royal_t = left
	return {"caption": "", "text": "ROYAL CARDS", "sub": "Show your royal cards to the STRANGER." if home else "Bring the %s's card to the STRANGER in town." % main.royal_lesson.name_of(main, royal)}


## The first dungeon's own prompts. (None for a test hero: the game's forTrial makes its Game without a guide.)
func _lesson() -> Dictionary:
	if int(main.get("trial")) > 0 or main.get("practice") == true:
		return {}
	var hero = main.hero
	var loot = main.loot
	var town: bool = main.is_home(main.place)
	var L = hero.loadout
	# (and till the move is used, the armourer's task waiting on it: loot.gd word_tried)
	if (use_t > 0.0 or not loot.word_tried) and (not L.fronts(at).is_empty() or not L.behinds(at).is_empty()):
		# (what the word is doing there, in the word's own plain line)
		var f: Array = L.fronts(at)
		var says: String = Words.word(f[0])["frontText"] if not f.is_empty() else Words.word(L.behinds(at)[0])["behindText"]
		point = at
		# (the word may be on the swipe: the Ranger's first goes on Trap)
		if _touch():
			gesture = {"kind": _flick()} if at == 2 else _on_monster("tap" if at == 0 else "hold")
		return {"caption": "WORDSMITHING", "text": "%s: %s" % [press_name(at), str(L.r(at)["name"]).to_upper()], "sub": says}
	# FIGHT: in a fight, a line for each move open till each is done
	var fight: bool = not town and fighting()
	var rows := rows_now()
	if fight and rows.any(func(r): return not r["done"]):
		return _fight_banner(rows)
	if loot.lesson():
		# (the word in his bag, not yet on an attack: the wordsmith shows him how, word_lesson.gd)
		if loot.first_spare() != "":
			return {}
		var lying: String = _word_near(hero.world)
		if lying != "":
			return {"caption": "WORDSMITHING", "text": "A power word: %s" % str(Words.word(lying)["name"]).to_upper(), "sub": "Walk over the rune to pick up the word."}
	# (THE PORTAL RUN: the talk that waits for him at the wordsmith: town_talk.gd)
	if town and main.PortalRun.on() and main.town != null and is_instance_valid(main.town) and main.town.talker != null and main.town.way_out.wheel != null:
		var out = main.town.way_out
		if out.first_walk():
			# (his first steps: the stick itself, drawn by hud.gd _first_hint, and no box)
			return {}
		if not out.may_tell() or main.town.talker.by_itself():
			return {}
	if town and main.town != null and is_instance_valid(main.town) and main.town.talker != null and main.town.talker.calls():
		return {"caption": "WORDSMITHING", "text": "Talk to the WORDSMITH", "sub": _go_up() if main.town.talker.how() else ""}
	if loot.quest != "":
		if loot.prompt_t > 0.0:
			if town:
				return {"caption": "WORDSMITHING", "text": "Bring the MASTER RUNE-STONE to the wordsmith.", "sub": ""}
			# (THE STAIRS CAVED IN behind him, his words: "push deeper into the prison", till a waypoint up is reached: main.gd
			# caved_below; then the waypoint takes him up)
			if main.OneFloor.here(main):
				return {"caption": "WORDSMITHING", "text": "You carry the MASTER RUNE-STONE", "sub": "Beat this floor's boss: the way home opens as the boss falls." if main.PortalRun.on() else "Beat this floor's boss: the waypoint home wakes as the boss falls."}
			if main.caved_below():
				return {"caption": "WORDSMITHING", "text": "Push deeper into the prison", "sub": "Find your way back to the Wordsmith."}
			if main.cave_in_on() and loot.stairs_caved:
				return {"caption": "WORDSMITHING", "text": "You carry the MASTER RUNE-STONE", "sub": "Use the waypoint and speak to the wordsmith in town."}
			return {"caption": "WORDSMITHING", "text": "You carry the MASTER RUNE-STONE", "sub": "Take the stone to the wordsmith in town."}
		return {}
	if town and not loot.ring_lit:
		if hero.walked < STEPS:
			return _move_banner()
		if loot.quest_given:
			# (THE TOWN'S STAIRS BLOCKED, the Story lane's line: the waypoint is the way down: main.gd town_stairs_blocked)
			if main.PortalRun.on():
				return {}
			if main.has_method("town_stairs_blocked") and main.town_stairs_blocked():
				return {"caption": "WORDSMITHING", "text": "Take the WAYPOINT down", "sub": "Find the fallen wordsmith, and bring back the stone."}
			return {"caption": "WORDSMITHING", "text": "Take the STAIRS down", "sub": "Find the fallen wordsmith, and bring back the stone."}
		return {"caption": "WORDSMITHING", "text": "Talk to the WORDSMITH", "sub": _go_up()}
	var b = loot._body
	if not town and b != null and not b["searched"] and b["node"] != null and hero.world.distance_to(b["at"]) < SIGHT and main.sees(hero.world, b["at"]):
		if _touch():
			gesture = {"kind": "tap", "at": (main._touch.to_view(b["at"]) - Vector2(0, 4)).round()}
		return {"caption": "WORDSMITHING", "text": "Examine the fallen Wordsmith.", "sub": ""}
	if hero.walked < STEPS:
		return _move_banner()
	# (THE STAIRS CAVED IN behind him on floor 1, the stone not yet found: his words, "push deeper into the prison")
	if not town and main.place == "floor1" and main.caved_below() and not loot.ring_lit and not loot.body_searched:
		return {"caption": "WORDSMITHING", "text": "Push deeper into the prison", "sub": "Find the fallen wordsmith and the stone."}
	return {}


## (game.ts updateGuide) What the fight's lesson has seen done, and whether it has begun: a move once used, an enemy awake and near once seen. A test hero has no lessons.
func _fight_step() -> void:
	if int(main.get("trial")) > 0 or main.get("practice") == true or main.loot.taught:
		return
	var h = main.hero
	if h == null:
		return
	quick = quick or int(h.uses[0]) > 0
	slow = slow or int(h.uses[1]) > 0
	evade = evade or int(h.uses[2]) > 0
	if not met and main._monsters != null:
		for m in main._monsters.list:
			if is_instance_valid(m) and not m.dead and m.seen and m.world.distance_to(h.world) < MET:
				met = true
				break


## (game.ts guideRows, with FIRST_LEVELS) The lines of the fight's lesson showing, each with whether it is done: only the moves
## open, each as it opens.
func rows_now() -> Array:
	if not met or main.loot.taught:
		return []
	var h = main.hero
	var out: Array = [{"id": "quick", "done": quick}]
	if h.move_open(1):
		out.append({"id": "slow", "done": slow})
	if h.move_open(2):
		out.append({"id": "evade", "done": evade})
	return out


## (ui/guide.ts guideBanner 'fight'; main.ts hudIn.gesture) The fight's lesson as the prompt draws it, a line for each; what it
## points at (the dodge); and with a finger the gesture the next line asks for.
func _fight_banner(rows: Array) -> Dictionary:
	var h = main.hero
	var t: bool = _touch()
	var skills: Array = main._hud._skills() if main._hud != null else []
	var how := {}
	var what := {}
	for i in 3:
		var id: String = ["quick", "slow", "evade"][i]
		how[id] = press_name(i)
		var sk: Dictionary = Words.skill(h.loadout.id(i))
		what[id] = "to %s" % str(sk.get("verb", sk.get("name", ""))).to_upper()
		# (THE NEW SWIPE+HOLD MOVES, aimed.gd: the swipe kept down makes the class's own new move, named so)
		if i == 2 and SwipeHold.on and Aimed.verb(h) != "":
			what[id] = "to %s" % Aimed.verb(h)
	var lines: Array = []
	var open: Array = []
	for r in rows:
		lines.append({"id": r["id"], "how": how[r["id"]], "what": what[r["id"]], "done": r["done"]})
		if not r["done"]:
			open.append(r["id"])
	point = 2 if open.has("evade") else -1
	if t and not open.is_empty():
		match open[0]:
			"quick":
				gesture = _on_monster("tap")
			"slow":
				gesture = _on_monster("hold")
			"evade":
				gesture = {"kind": _flick()}
	return {"caption": "HOW TO PLAY", "text": "", "sub": "", "lines": lines}


## (main.ts, the 'move' step) The walking thumb's ghost, pushed the way the dungeon goes: toward the nearest enemy (in town, with
## none, a step up and to the right of him), as it lies on the screen.
func _stick_ghost() -> void:
	if not _touch():
		return
	var h = main.hero
	var to: Vector2 = h.world + Vector2(1, -1)
	var best := INF
	if main._monsters != null:
		for m in main._monsters.list:
			if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < best:
				best = m.world.distance_to(h.world)
				to = m.world
	gesture = {"kind": "stick", "dir": main._touch.to_view(to) - main._touch.to_view(h.world)}


## (main.ts onMonster) A tap's or a hold's ghost: on the nearest enemy seen if the right thumb can reach it there (the screen's right
## half, clear of its edges); otherwise out on the right, where a tap aims itself. Empty with none seen.
func _on_monster(kind: String) -> Dictionary:
	var h = main.hero
	var near = null
	for m in main._monsters.list:
		if is_instance_valid(m) and not m.dead and m.seen and (near == null or m.world.distance_to(h.world) < near.world.distance_to(h.world)):
			near = m
	if near == null:
		return {}
	var s: Vector2 = main._touch.to_view(near.world) - Vector2(0, 10)
	var v: Vector2 = main._touch.view_size()
	# (THE SIDES SWAPPED, touch.gd swapped: the attacks' thumb is the left one, its half the left)
	var sw: bool = main._touch.swapped()
	var reach: bool = (s.x <= v.x * 0.55 and s.x >= 12.0 if sw else s.x >= v.x * 0.45 and s.x <= v.x - 12.0) and s.y >= 60.0 and s.y <= v.y - 50.0
	return {"kind": kind, "at": s.round() if reach else Vector2(roundf(v.x * (0.28 if sw else 0.72)), roundf(v.y * 0.56))}


## The word lying nearest him on the floor, within sight (ui/guide.ts guideWord), or "".
func _word_near(from: Vector2) -> String:
	var best := ""
	var best_d := SIGHT
	for d in main.loot._drops:
		if d["kind"] == "word" and d["at"].distance_to(from) < best_d:
			best_d = d["at"].distance_to(from)
			best = d["word"]
	return best


## Who in town has a quest for this hero now, to give it or to take what it asked for (game.ts questGivers): the wordsmith
## (his first quest; the stone), the armourer (the furnace; its reward).
func _givers_now() -> Array:
	var loot = main.loot
	var out: Array = []
	if main.PortalRun.quiet(main):
		return out
	# (THE FIRST MELD is not counted here: this list makes the "Speak to" line at the top, and the tutorial's own banner is the top's
	# line in town, nothing on a floor (docs/story/first_meld_tutorial.md section 3); his rune over him is quest610.gd givers')
	if loot.quest != "" or (not loot.ring_lit and not loot.quest_given):
		out.append("wordsmith")
	if loot.armourer_due() != "":
		out.append("armourer")
	# (QUESTS610: the mystic, her ask for the Queen's feather and the feather brought: act1/quest610.gd)
	if main.quest610 != null and main.quest610.mystic_due() != "":
		out.append("mystic")
	# (QUESTS1115: the armourer's clapper, the mystic's jar: act2/quest1115.gd)
	var q11 = main.quest1115
	if q11 != null and q11.clapper_due() != "" and not out.has("armourer"):
		out.append("armourer")
	if q11 != null and q11.jar_due() != "" and not out.has("mystic"):
		out.append("mystic")
	# (QUESTS1620: the armourer's songbird, the stranger's whole court: act3/quest1620.gd)
	var q16 = main.quest1620
	if q16 != null and q16.bird_due() != "" and not out.has("armourer"):
		out.append("armourer")
	if q16 != null and q16.court_due() != "":
		out.append("stranger")
	return out


## Whom the hero brings something back for, or has done something for (game.ts turnInFor), or "".
func _back_now() -> String:
	var loot = main.loot
	if main.PortalRun.quiet(main):
		return ""
	if loot.quest != "":
		return "wordsmith"
	if loot.ring_lit and loot.furnace == "out":
		return "armourer"
	if main.quest610 != null and main.quest610.on() and (main.quest610.feather == "got" or main.quest610.hunt_whole()):
		return "mystic"
	# (THE MUSTER ROLL: three pages his, the roll not given: act1/quest610.gd)
	if main.quest610 != null and main.quest610.on() and main.quest610.roll_due() == "rollGive":
		return "mystic"
	# (QUESTS1115)
	if main.quest1115 != null and main.quest1115.on():
		if main.quest1115.jar == "got":
			return "mystic"
		if main.quest1115.clapper == "got":
			return "armourer"
	# (QUESTS1620)
	var q16 = main.quest1620
	if q16 != null and q16.on():
		if q16.bird_whole():
			return "armourer"
		if q16.court_due() == "courtGive":
			return "stranger"
	return ""


## (game.ts updateSpeak, with SPEAK_NEW and SPEAK_RETURN) Whoever has something for him now: the moment one of them is new,
## the line; on coming into town, whoever waits there, what he brings back first; on coming into a floor, what he brings
## back; and the moment he has something to bring back that he had not a moment before.
## (THE MUSTER ROLL, act1/quest610.gd) He has spoken to `who`: its "Speak to" line has done its work and goes, so that her words
## over her head are not under it.
func spoken(who: String) -> void:
	if not _speak.is_empty() and _speak["who"] == who:
		_speak = {}


func _speak_step() -> void:
	var due := _givers_now()
	var back := _back_now()
	var secs: float = main.loot.quest_text["speakSecs"]
	if _place != main.place:
		_speak_held = {}
		var who: String = back if back != "" else (due[0] if main.is_home(main.place) and not due.is_empty() else "")
		if who != "":
			_speak = {"who": who, "t": secs, "back": who == back}
	elif back != "" and back != _back:
		_speak = {"who": back, "t": secs, "back": true}
	else:
		for w in due:
			if not _givers.has(w):
				_speak = {"who": w, "t": secs, "back": w == back}
				break
	_givers = due
	_back = back
	_place = main.place
	# (QUESTS1620: the knight-captain's line stays while his voice is in hand: game.ts updateSpeak)
	var kept: bool = not _speak.is_empty() and _speak["who"] == "knight-captain" and main.quest1620 != null and main.quest1620.captain_jar == "got" and not main.is_home(main.place)
	if not _speak.is_empty() and (_speak["t"] <= 0.0 or (not due.has(_speak["who"]) and not kept)):
		_speak = {}


## (ui/guide.ts: `touch`) Whether he is playing with fingers.
## (ui/guide.ts pressName, padPress) What makes move `i`: with a controller RT, LT (HOLD LT for one that goes on while held), A;
## with a finger TAP, TAP + HOLD, SWIPE; with a mouse LEFT CLICK, RIGHT CLICK (HOLD RIGHT CLICK), SPACE.
func press_name(i: int) -> String:
	var channel := false
	if i == 1:
		var skills: Array = main._hud._skills() if main._hud != null else []
		channel = skills.size() > 1 and str(skills[1].get("key", "")).begins_with("HOLD")
	# (SWIPE+HOLD, switched on: the swipe move is a swipe that rests, A or Space held; swipe_hold.gd)
	var sh: bool = i == 2 and SwipeHold.on
	if _pad():
		return "HOLD A" if sh else ["RT", "HOLD LT" if channel else "LT", "A"][i]
	if _touch():
		return "SWIPE + HOLD" if sh else TOUCH_PRESS[i]
	return "HOLD SPACE" if sh else ["LEFT CLICK", "HOLD RIGHT CLICK" if channel else "RIGHT CLICK", "SPACE"][i]


## The swipe move's ghost: a flick; SWIPE+HOLD on (swipe_hold.gd), a flick and then the thumb kept down (touch.gd _ghost "flickhold").
func _flick() -> String:
	return "flickhold" if SwipeHold.on else "flick"


## (ui/guide.ts 'move') The first prompt: how to walk.
func _move_banner() -> Dictionary:
	_stick_ghost()
	if _pad():
		return {"caption": "HOW TO PLAY", "text": "LEFT STICK to MOVE", "sub": "The right stick aims."}
	# (THE SIDES SWAPPED, touch.gd swapped: the right thumb moves him)
	if _touch() and main._touch.swapped():
		return {"caption": "HOW TO PLAY", "text": "RIGHT THUMB to MOVE", "sub": "Put your thumb down anywhere on the right and push."}
	return {"caption": "HOW TO PLAY", "text": "LEFT THUMB to MOVE" if _touch() else "W A S D to MOVE", "sub": "Put your thumb down anywhere on the left and push." if _touch() else ""}


func _go_up() -> String:
	return "Go up to the wordsmith in the ring of stones and press B." if _pad() else ("Tap the wordsmith in the ring of stones." if _touch() else "Go up to the wordsmith in the ring of stones and press E.")


## THE GUIDE'S POINTER drawn on another screen (THE FIRST MELD on the wordsmith's half: inventory.gd, rune_bag.gd, meld_stone.gd),
## as hud.gd draws it on the flask: its bobbing arrow (hud.gd _arrow, row for row) pointing down at (x, y), or `up` from under it
## where there is no room over the thing (the MELD tab at the screen's top); in game pixels, on `ci` drawn at two to a game pixel.
const POINT_C := Color("#7af8f0")
const POINT_INK := Color("#120d18")


static func point_arrow(ci: CanvasItem, x: float, y: float, t: float, up := false) -> void:
	var bob := roundf(absf(sin(t * 5.0)) * 3.0)
	var rows := [[0, 0], [-1, 1], [-2, 2], [-3, 3], [-1, 1], [-1, 1], [-1, 1]]
	for pass_ in [[1.0, 1.0, POINT_INK], [0.0, 0.0, POINT_C]]:
		for i in rows.size():
			var k: float = i + 1 + bob
			var yy: float = (y + k - 1.0) if up else (y - k)
			ci.draw_rect(Rect2(x + rows[i][0] + pass_[0], yy + pass_[1], rows[i][1] - rows[i][0] + 1, 1), pass_[2])


## (THE MUSTER ROLL, the altar's hollow) The same arrow on its side, its point at (x, y) and pointing left, bobbing to and fro.
static func point_arrow_left(ci: CanvasItem, x: float, y: float, t: float) -> void:
	var bob := roundf(absf(sin(t * 5.0)) * 3.0)
	var rows := [[0, 0], [-1, 1], [-2, 2], [-3, 3], [-1, 1], [-1, 1], [-1, 1]]
	for pass_ in [[1.0, 1.0, POINT_INK], [0.0, 0.0, POINT_C]]:
		for i in rows.size():
			var k: float = i + 1 + bob
			ci.draw_rect(Rect2(x + k - 1.0 + pass_[0], y + rows[i][0] + pass_[1], 1, rows[i][1] - rows[i][0] + 1), pass_[2])


## (hud.gd, the flask's: its edge lit as it pulses, three times a second) A box's edge, game pixels.
static func point_edge(ci: CanvasItem, r: Rect2, t: float) -> void:
	if int(floorf(t * 3.0)) % 2 != 0:
		return
	ci.draw_rect(Rect2(r.position.x, r.position.y, r.size.x, 1), POINT_C)
	ci.draw_rect(Rect2(r.position.x, r.end.y - 1, r.size.x, 1), POINT_C)
	ci.draw_rect(Rect2(r.position.x, r.position.y, 1, r.size.y), POINT_C)
	ci.draw_rect(Rect2(r.end.x - 1, r.position.y, 1, r.size.y), POINT_C)


func _pad() -> bool:
	return main != null and main.pad_live


func _touch() -> bool:
	return main != null and main._touch != null and main._touch.on

