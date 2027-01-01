## THE QUEST LINE OF FLOORS 6 TO 10 (game/quests610.ts QUESTS610, F9_LAIRS; game/quest_marks.ts QUEST_MARKS, SPEAK_NEW,
## SPEAK_RETURN; game.ts mysticDue, mysticHandIn, queenDown, sceneStep, scenePan, sceneBars, wantsPiece, dropPiece, piecesMade,
## huntLines, questGivers, turnInFor, updateDrops; render.ts questMarks, drops, standMeldDrop, standMeldMoments, sceneLean;
## render/quest_mark.ts; ui/guide.ts huntBanner), as the game starts. What the hero has done of it is his, and outlasts the place.
##   1. THE MYSTIC'S ASK: once the gate down the mountain is open (way_depth 6), the mystic has a task ("Mystic: a task"): used,
##      she asks for a feather of the Queen vulture, floor 7's boss (town.gd asks `mystic_due`, `mystic_hand_in`).
##   2. THE EYRIE: the first time the Queen falls, "A FEATHER" over her and the feather is plucked ("You pluck the Queen's
##      FEATHER."); and, the first time for this hero, THE SCENE: her death played out (2.2 s), black bars come in across the top
##      and the bottom of the screen and the screen's buttons go; he is walked to the eyrie's edge at 0.7 of his pace (where the
##      game's own queenDown puts it: holds.json `eyrie`), turns to the drop, the picture pans out over it (1.6 s, eased) toward the
##      town far below under the cult's dome (the Ledge Road's sky carries it: look.gd _Sky), the wind swells, it holds on the
##      town (3.4 s) and half a second in he says his line ("So that is what they did to the town."), and it pans back (1.2 s).
##      Nothing harms him while it plays; the player's hands are off him.
##   3. THE FEATHER BROUGHT ("Mystic: the Queen's feather"): she reads the dome in it, and the beasts of the Pinewood carry the
##      ward-stone's pieces (F9_LAIRS: the Mist Wolf, the Troll Chieftain, the Hollow Stag).
##   4. THE PIECES (floor 9, the feather given): each of the three carries its piece; as it falls the piece lies where it fell ("A
##      PIECE OF THE WARD-STONE"), the Meldstone's small picture standing in for it as the game has it, named "Ward-stone piece";
##      taken by walking to it ("You take a piece of the WARD-STONE (k of 3).", and with the third "All three pieces ..."). Coming
##      into the Pinewood after them, the line at the top reads DEFEAT for each boss, ticked off as each falls; 6 s, and 4 s again
##      as each falls (HUNT_LINE), counted only while it is seen.
##   5. THE PILLARS in the Fen (pillars.gd): where the pieces are set.
##   THE QUEST MARKS: the flashing rune of the wordsmith (the friend's cyan) over whoever in town has a quest to give or something
##   to take now, over their head; on a floor, over its waypoint while he brings something back. Not while a scene plays.
##   "SPEAK TO" / "RETURN TO" THE MYSTIC on the line at the top (guide.gd: its givers and whom he brings something back for).
## THE THINGS THAT LIE (the game's drops 'dust', 'piece', 'quest' roll): RUNEDUST (the strongholds' reward: holds.gd) bursting
## up out of the floor, lying in its heap and glittering, coming to him, whirling up round him and into him ("+N RUNEDUST");
## counted as the game counts it (`dust`, shown on the gear screen by the bag; spent at the wordsmith, a meld a runedust: loot.gd
## meld_words); A PAGE OF THE CULT'S MUSTER ROLL (MUSTER: each stronghold won gives one, three at most: `roll_pages`).
## THE MUSTER ROLL, THE MYSTIC'S QUEST THAT TEACHES THE STRONGHOLD (MUSTER_QUEST, below; docs/story/muster_roll_quest.md; game.ts
## rollDue, rollHandIn, layOut, laidOutAgain, pickTaken; its words assets/act1/muster_quest.json). His words, 2 Dec 2026, by pop-up:
## “Use the mystic Muster Roll quest to introduce the stronghold altar mechanics and then we can be done with the stronghold quest”.
##   HER ASK, the gate down the mountain open: the roll asked BEFORE her feather (used once, the roll; again, the feather).
##   IF HE NEVER SPOKE TO HER it starts by itself the first time, on a story floor 6 to 10, he sees a stronghold's guard or comes
##     within 10 tiles of its gate (`roll` "found", "A cult STRONGHOLD." at the top); her ask then waits in town in its own words.
##   THE STEPS (roll_step, read from what is on the floor, never kept): find, guards, take, spare, altar, door, waves, page, more,
##     back; on the left under THE MUSTER ROLL (guide.gd quest_log) at every stronghold till three pages are his; at the top (6 s a
##     step, the furnace's way) only till his first stronghold falls (`roll_taught`: the first page taken; a page in an old save).
##   AT THE ALTAR, not taught: the guide's cyan pointer on the word to give, then the hollow, then OPEN THE DOOR with its cyan line
##     (inventory.gd); with a finger the tap's ghost on the altar (guide.gd).
##   HIS LINE 1 s after his first stronghold falls ("The stronghold falls."), by class (voices.json holdFalls; no takes yet).
##   THE ROLL BROUGHT: she reads it, and lays out his pick of three fully modded rares, a belt, an amulet and a ring, at max(1,
##     power, min(10, floors cleared)) (items.json fullRares 6 to 20), before her table, kept (`roll_pick`, saved as laidOut.mystic)
##     and laid out again in town till one is taken.
## THE ALTAR FOR EVERY PLAYER (ALTAR_FIXES, below): it shows what the hall pays (holds.gd dust_for: 3 / 6 / 9, a melded or ranked
## word counting as two); a finger taps it as a town service is tapped (touch.gd _spot_at); its empty hollow says Tap, Click or
## Press A as he plays; and a page drops only on a story floor, not an endless level.
extends Node

const Iso := preload("res://scripts/iso.gd")
const Loot := preload("res://scripts/loot.gd")
const Pillars := preload("res://scripts/act1/pillars.gd")
const Holds := preload("res://scripts/act1/holds.gd")
const AltarRooms := preload("res://scripts/act1/altar_rooms.gd")
const HandLesson := preload("res://scripts/hand_lesson.gd")
const DoorWords := preload("res://scripts/door_words.gd")
const PF := preload("res://scripts/pixel_font.gd")
const QuestLook := preload("res://scripts/quest_look.gd")
const QOF := preload("res://scripts/quests_one_floor.gd")

## (the bug hunt's fourth round: a quest's rune over a townsman's head, but on his name, put over the name; on at his yes, 25 Nov 2026, "3. Marker clear (Recommended)")
static var MARK_CLEAR := true
## THE MUSTER ROLL (above; docs/story/muster_roll_quest.md section 8). OFF until his yes to the pictures (PICTURES FIRST). It brings
## the altar's tap and its hollow's line by how he plays with it (altar_tap_on, hollow_line), the teaching wanting both.
## (ON since his yes, 3 Dec 2026: “Yes, put it in (Recommended)”)
static var MUSTER_QUEST := true
## THE ALTAR FOR EVERY PLAYER (above): its promise, its tap, its hollow's line, the page only on a story floor. OFF until his yes.
## (ON since his yes, 3 Dec 2026, with the Muster Roll)
static var ALTAR_FIXES := true
const MSG_QUEST := Color("#7af8f0")
const PIECE := Color("#e8dcc0")
const PULL := 3.2
const TAKE := 0.75
const FLY := 9.0
const WAIT := 0.4
## (render/fx.ts QUIP_TIME: how long his line is up)
const QUIP_TIME := 2.6

var main  # main.gd
var Q := {}
var T := {}
## WHAT HE HAS DONE OF IT (game.ts Hero: feather, citySeen, pieces, rollPages, dust)
var feather := ""
var city_seen := false
var pieces := 0
var roll_pages := 0
var dust := 0
## THE MUSTER ROLL (MUSTER_QUEST): "" / "found" (started by itself at a stronghold) / "asked" / "given"; taught (his first stronghold
## broken: the top lines and the altar's pointers over); her pick laid out and not yet taken (game.ts Hero.laidOut.mystic)
var roll := ""
var roll_taught := false
var roll_pick: Array = []
## (THE QUESTS, ONE FLOOR EACH, quests_one_floor.gd: the ward-stone's hunt: "" / "asked" / "given"; its beasts on this floor, [each, its
## name]; where the last of them to fall fell)
var hunt_state := ""
var _beasts: Array = []
var fell_at := Vector2.INF
## (assets/act1/muster_quest.json)
var R := {}
## (this visit's: the steps told at the top, the line at the top now and the one waiting behind it ({key, t}); seconds till his line
## as the stronghold falls, under 0 none; the word each stronghold's guards carried, by its number)
var _roll_told := {}
var _roll_top := {}
var _roll_next := {}
var _roll_line := -1.0
var _guard_words := {}
## (the ward-stone's hunt on the line at the top: {t, fallen}; the eyrie's scene playing: {phase, t, to, side, said})
var hunt := {}
var scene := {}
## (THE TOWN FRAMED for the eyrie's film, _frame_town: the screen's size it was laid for; the side of the screen the drop opens
## on, 0 until it is found; and what it found, for the checks: of the town's cells how many seen, the side, its place in the sky)
var _framed_for := Vector2.ZERO
var eyrie_side := 0.0
var framed := {}
## (floor 10's pillars: pillars.gd)
var pillars
var holds
## (THE DOOR WORDS: Siege burned in on a floor with strongholds of its own, the cult's altar rooms beside them: door_words.gd)
var rooms = null
## (what lies on this floor: {what ("dust", "piece", "roll"), at, node, age, n})
var _things: Array = []
var _marks: Node2D
var _bars: CanvasLayer
var _bar_rects: Array = []
var _quip: Node2D
var _whirls: Array = []
var _clock := 0.0
var _prompt := ["", ""]


func _ready() -> void:
	Q = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act1/quest610.json"))
	T = Q["text"]
	R = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act1/muster_quest.json"))
	_bars = CanvasLayer.new()
	_bars.layer = 20
	for i in 2:
		var r := ColorRect.new()
		r.color = Color.BLACK
		r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		r.visible = false
		_bars.add_child(r)
		_bar_rects.append(r)
	add_child(_bars)


func on() -> bool:
	return bool(Q["switches"]["quests610"])


# --- a place come into (main.gd _build) ---

## A place laid out: what of the quest line is on it (game.ts enterDungeon: piecesMade; PILLARS on floor 10's stone), the quest
## marks, the strongholds (holds.gd).
func enter(where: String) -> void:
	_things = []
	_whirls = []
	scene = {}
	hunt = {}
	_beasts = []
	fell_at = Vector2.INF
	_framed_for = Vector2.ZERO
	eyrie_side = 0.0
	framed = {}
	_scene_off()
	pillars = null
	holds = null
	rooms = null
	main.hero.pillars = null
	var stands: Node2D = main.hero.get_parent()
	var place: Node2D = main._place
	_marks = _Marks.new()
	_marks.q = self
	# (drawn last in the game, after the services' names: over the place's dark and over the names, z 60)
	_marks.z_index = 61
	place.add_child(_marks)
	_quip = _Quip.new()
	_quip.q = self
	_quip.z_index = 60
	place.add_child(_quip)
	_roll_told = {}
	_roll_top = {}
	_roll_next = {}
	_roll_line = -1.0
	_guard_words = {}
	# (THE MUSTER ROLL: her pick still laid out for him, laid out again before her as he comes into a town she is in: game.ts
	# laidOutAgain)
	if main.is_home(where):
		if MUSTER_QUEST and not roll_pick.is_empty() and _mystic_at() != null:
			_lay_out_pick()
			main.loot.say(str(R["text"]["offerAgain"]), MSG_QUEST)
	if where == "town":
		return
	var depth: int = main.map.depth
	# (THE CULT'S STRONGHOLDS: holds.gd, where the floor has any)
	if FileAccess.file_exists(Holds.file_of(depth)):
		var h := Holds.new()
		h.main = main
		h.map = main.map
		h.hero = main.hero
		h.monsters = main._monsters
		h.loot = main.loot
		h.sfx = main.sfx
		h.look = main.look
		h.fx = main.fx
		h.stands = stands
		h.flats = main._place.get_child(3)
		place.add_child(h)
		holds = h
		# (THE DOOR WORDS: Siege burned in, the cult's gates at the map's edge beside the floor's own strongholds: door_words.gd)
		var more: int = AltarRooms.gates_for(main, where)
		if more > 0:
			rooms = _altar_rooms(stands, place, more)
	# (STRONGHOLDS ON ANY ENDLESS LEVEL: on a floor with none of its own, the cult's gates at the map's edge: altar_rooms.gd; Siege
	# burned in, twice as many: door_words.gd)
	elif AltarRooms.wanted(main, where):
		holds = _altar_rooms(stands, place, AltarRooms.gates_for(main, where))
	# (ENDLESS MODE, NO STORY: the Pinewood's pieces and the Fen's pillars not on an endless level; the strongholds stay: storyHere)
	var story: bool = main.story_here()
	if depth == 9 and story:
		_pieces_made()
	# (THE QUESTS, ONE FLOOR EACH: nobody asked him in town: told at the floor's first steps)
	if QOF.on() and depth == QOF.FEATHER and story and on() and feather == "" and int(main.trial) <= 0 and not main.PortalRun.mute(main):
		feather = "asked"
		main.loot.say(QOF.t("featherHere"), MSG_QUEST)
	# (FLOOR 10, THE FEN: the cult's three obelisks, the pillars of the Swamp Colossus's third phase)
	if depth == 10 and story and holds != null and holds.data.has("pillars"):
		var p := Pillars.new()
		p.q = self
		p.main = main
		p.at = holds.data["pillars"]
		main._place.get_child(3).add_child(p)
		pillars = p
		main.hero.pillars = p


# --- the mystic (game.ts mysticDue, mysticHandIn) ---

## What the mystic has for this hero: her ask for the feather (the gate down the mountain open), or the feather taken from him; "".
## (THE MUSTER ROLL, MUSTER_QUEST: what he brings first, the feather then the roll, then her ask for the roll, then the feather's:
## the roll asked first, the Quarry's stronghold being nearer than the Queen; game.ts handInNear, the web game the other way round)
func mystic_due() -> String:
	# (THE PORTAL RUN, no quests: portal_run.gd QUESTS)
	if not on() or main.PortalRun.quiet(main):
		return ""
	if feather == "got":
		return "featherGive"
	if hunt_whole():
		return "huntGive"
	var r := roll_due()
	if r == "rollGive":
		return r
	# (THE GATE'S BREATH, town.gd HUSH_SECS: no new ask while the gate is still being unbarred, nor for a moment after)
	if main.town != null and is_instance_valid(main.town) and main.is_home(main.place) and main.town.gate_settling():
		return ""
	if r != "":
		return r
	if QOF.on():
		if feather == "" and QOF.ask(main, QOF.FEATHER):
			return "featherAsk"
		return "huntAsk" if hunt_state == "" and taken() < 3 and QOF.ask(main, QOF.HUNT) else ""
	if feather == "" and int(main.way_depth) >= 6 and not main.OneRun.lost(main, "feather"):
		return "featherAsk"
	return ""


## (game.ts rollDue) The roll brought (three pages his, not given), or her ask for it (the gate down the mountain open, not asked);
## "". Never for a test hero or in the practice room.
func roll_due() -> String:
	if not MUSTER_QUEST or main == null or int(main.get("trial")) > 0 or main.get("practice") == true:
		return ""
	if main.PortalRun.quiet(main):
		return ""
	if roll != "given" and roll_pages >= pages_need():
		return "rollGive"
	if QOF.on() and (QOF.floor_now(main) < 6 or QOF.floor_now(main) > 10):
		return ""
	if (roll == "" or roll == "found") and int(main.way_depth) >= 6 and not main.OneRun.lost(main, "roll"):
		return "rollAsk"
	return ""


## How much of the muster roll he must bring: three pages; QUESTS_ONE_FLOOR on, the one roll the first stronghold leaves.
func pages_need() -> int:
	return 1 if QOF.on() else int(Q["muster"]["pages"])


func mystic_prompt() -> String:
	var due := mystic_due()
	if due.begins_with("hunt"):
		return str(T["featherAskPrompt"])
	if due == "rollAsk" or due == "rollGive":
		return str(R["text"][due + "Prompt"])
	return str(T["featherAskPrompt"]) if due == "featherAsk" else (str(T["featherGivePrompt"]) if due == "featherGive" else "")


func mystic_hand_in() -> void:
	var due := mystic_due()
	if due == "rollAsk":
		# (her ask: in its own words where he has already been at the cult's door)
		var line: String = R["text"]["rollAskFound"] if roll == "found" else R["text"]["rollAsk"]
		if QOF.on():
			line = QOF.t("rollAskFound" if roll == "found" else "rollAsk")
		roll = "asked"
		main.sfx.play("power", linear_to_db(0.6))
		main.giver_says("mystic", line, MSG_QUEST)
		if main.guide != null:
			main.guide.spoken("mystic")
		return
	if due == "rollGive":
		_roll_given()
		if main.guide != null:
			main.guide.spoken("mystic")
		return
	if QOF.on():
		_one_floor_hand_in(due)
		return
	if due == "featherAsk":
		feather = "asked"
		main.sfx.play("power", linear_to_db(0.6))
		main.giver_says("mystic", str(T["featherAsk"]), MSG_QUEST)
	elif due == "featherGive":
		feather = "given"
		main.sfx.play("rare")
		main.giver_says("mystic", str(T["featherGivenBosses"]) if bool(Q["switches"]["f9Lairs"]) else str(T["featherGiven"]), MSG_QUEST)


## (QUESTS_ONE_FLOOR) Her asks for the feather and for the ward-stone; each brought, paid at once: a word; a breastplate.
func _one_floor_hand_in(due: String) -> void:
	var line := ""
	match due:
		"featherAsk":
			feather = "asked"
			line = QOF.t("featherAsk")
		"huntAsk":
			hunt_state = "asked"
			line = QOF.t("huntAsk")
		"featherGive":
			feather = "given"
			if QOF.FEATHER_GIVES == "word":
				line = QOF.t("featherWord", {"w": QOF.give_word(main, QOF.feather_words(main.loot))})
			else:
				line = QOF.t("featherGear")
				var it = QOF.feather_piece(main)
				if it != null:
					QOF.give_piece(main, it)
		"huntGive":
			hunt_state = "given"
			line = QOF.t("huntGive")
			QOF.give_piece(main, QOF.breastplate(main))
		_:
			return
	main.sfx.play("rare" if due.ends_with("Give") else "power", 0.0 if due.ends_with("Give") else linear_to_db(0.6))
	main.giver_says("mystic", line, MSG_QUEST)
	if main.guide != null:
		main.guide.spoken("mystic")


# --- THE WARD-STONE'S HUNT (QUESTS_ONE_FLOOR): floor 9's own task ---

## The ward-stone whole in his hand, not yet brought.
func hunt_whole() -> bool:
	return QOF.on() and on() and hunt_state != "given" and taken() >= 3


## The names of the beasts still to be felled on this floor.
func hunt_left() -> Array:
	return _beasts.filter(func(b): return is_instance_valid(b[0]) and not b[0].dead).map(func(b): return b[1])


## Whether the floor is held open by it: its boss may be down, the way home does not rise yet (home_way.gd).
func hunt_holds() -> bool:
	return QOF.on() and not hunt_left().is_empty()


## Whom the quest's rune stands over on a floor: the beasts of the hunt; the Queen, her feather asked for. (A boss, till his fight
## begins: in it his name is at the top, and the rune would lie on him as he moves.)
func marked() -> Array:
	if not QOF.on() or main.is_home(main.place) or main.map == null:
		return []
	var out: Array = _beasts.map(func(b): return b[0]).filter(func(m): return is_instance_valid(m) and not m.dead and m.seen and (not m.boss or m.state == "sleep"))
	if int(main.map.depth) == QOF.FEATHER and feather == "asked" and main.story_here() and main._monsters != null:
		for m in main._monsters.list:
			if is_instance_valid(m) and m.boss and m.kind == "queen" and not m.dead and m.seen and m.state == "sleep":
				out.append(m)
	return out


# --- who has something for him (game.ts questGivers, turnInFor) ---

## Who in town has a quest for this hero now, to give it or to take what it asked for: a marker floats over each.
func givers() -> Array:
	var loot = main.loot
	var out: Array = []
	# (THE PORTAL RUN: the talk that waits for him: town_talk.gd)
	if main.town != null and is_instance_valid(main.town) and main.town.talker != null and main.town.talker.due() != "":
		out.append("wordsmith")
	elif loot.quest != "" or (loot.meld == "stone" and not loot.MeldLesson.waits(main)) or (not loot.ring_lit and not loot.quest_given) or loot.meld_ask_due() or loot.ring_due() or loot.WordLesson.due(main) or loot.MeldLesson.due(main):
		out.append("wordsmith")
	# (QUESTS1115: the armourer's clapper, the mystic's jar: act2/quest1115.gd)
	var q11 = main.quest1115
	if loot.armourer_due() != "" or loot.burn_tut_offered() or (q11 != null and q11.clapper_due() != ""):
		out.append("armourer")
	if mystic_due() != "" or (q11 != null and q11.jar_due() != ""):
		out.append("mystic")
	# (QUESTS1620: the armourer's songbird, the stranger's whole court: act3/quest1620.gd)
	var q16 = main.get("quest1620")
	if q16 != null and q16.bird_due() != "" and not out.has("armourer"):
		out.append("armourer")
	if q16 != null and q16.court_due() != "":
		out.append("stranger")
	# (a royal's card held, and the first hand not shown yet: he waits, once nobody else does: hand_lesson.gd)
	if out.is_empty() and HandLesson.waits(main):
		out.append("stranger")
	return out


## Whom he brings something back for now (a marker over the floor's waypoint home), or "".
func turn_in_for() -> String:
	var loot = main.loot
	if loot.quest != "" or loot.meld == "stone":
		return "wordsmith"
	if main.PortalRun.quiet(main):
		return ""
	if loot.ring_lit and loot.furnace == "out":
		return "armourer"
	if on() and (feather == "got" or hunt_whole()):
		return "mystic"
	# (THE MUSTER ROLL: three pages his, the roll not given)
	if on() and roll_due() == "rollGive":
		return "mystic"
	# (QUESTS1115)
	if main.quest1115 != null and main.quest1115.on():
		if main.quest1115.jar == "got":
			return "mystic"
		if main.quest1115.clapper == "got":
			return "armourer"
	# (QUESTS1620)
	var q16 = main.get("quest1620")
	if q16 != null and q16.on():
		if q16.bird_whole():
			return "armourer"
		if q16.court_due() == "courtGive":
			return "stranger"
	return ""


# --- a monster fallen (loot.gd on_kill) ---

func killed(m) -> void:
	if not on():
		return
	if m.has_meta("piece"):
		_drop_piece(int(m.get_meta("piece")), m.world)
	if not hunt.is_empty() and main.map != null and main.map.depth == 9:
		for b in Q["pieces"]:
			if b["kind"] == m.kind:
				hunt = {"t": float(Q["hunt"]["fallen"]), "fallen": int(hunt["fallen"]) | (1 << int(b["piece"]))}
	if _beasts.any(func(b): return is_instance_valid(b[0]) and b[0] == m):
		fell_at = m.world
		var left := hunt_left()
		if m.boss and not left.is_empty():
			main.loot.say(QOF.t("huntLeft" if left.size() == 1 else "huntLeft2", {"w": left[0], "v": left[-1]}), MSG_QUEST)
	if m.boss and m.kind == "queen":
		_queen_down(m)


## (game.ts queenDown) The Queen fallen: her feather, the first time; and the eyrie's scene, the first time for this hero.
func _queen_down(m) -> void:
	if feather != "got" and feather != "given" and not main.PortalRun.mute(main):
		feather = "got"
		main.fx.float_text(m.world.x, m.world.y, "A FEATHER", PIECE)
		main.loot.say(str(T["featherGot"]), MSG_QUEST)
	# (THE PORTAL RUN: the town under its dome is no story of it)
	if city_seen or holds == null or not holds.data.has("eyrie") or main.PortalRun.active(main):
		return
	var e: Dictionary = holds.data["eyrie"]
	var side: float = eyrie_side if eyrie_side != 0.0 else float(e["side"])
	scene = {"phase": "wait", "t": 0.0, "to": Vector2(e["to"]["x"], e["to"]["y"]), "side": side, "said": false, "quip": -1.0}


# --- the pieces (game.ts wantsPiece, dropPiece, piecesMade) ---

func taken() -> int:
	return (pieces & 1) + ((pieces >> 1) & 1) + ((pieces >> 2) & 1)


## (those of floor 9 given a piece to carry, so that quest_guard.gd need not ask every monster of the floor)
var bearers: Array = []


func wants_piece(n: int) -> bool:
	if QOF.on():
		return on() and hunt_state != "given" and (pieces & (1 << n)) == 0
	return on() and feather == "given" and (pieces & (1 << n)) == 0


func _drop_piece(n: int, at: Vector2) -> void:
	if not wants_piece(n):
		return
	for t in _things:
		if t["what"] == "piece" and int(t["n"]) == n:
			return
	_thing("piece", main.loot._scatter(at), n)
	main.fx.float_text(at.x, at.y, "A PIECE OF THE WARD-STONE", QuestLook.name_color(PIECE))


## THE PINEWOOD come into after the ward-stone: the Mist Wolf carries the first piece, the Troll Chieftain the second, the Stag the
## third; where one of the first two is not on the floor, its area's piece lies there, or with its lair's guardian.
func _pieces_made() -> void:
	# (THE PORTAL RUN: one level has one boss, and no hunt: portal_run.gd)
	if main.PortalRun.active(main):
		return
	if QOF.on():
		if not on() or hunt_state == "given" or taken() >= 3 or int(main.trial) > 0 or main.practice:
			return
		hunt_state = "asked"
	elif not on() or feather != "given" or taken() >= 3:
		return
	var wolf = null
	var chief = null
	var stag = null
	for m in main._monsters.list:
		if not is_instance_valid(m) or m.dead:
			continue
		if m.kind == "mistwolf" and wolf == null:
			wolf = m
		elif m.kind == "warchief" and chief == null:
			chief = m
		elif m.kind == "stag" and m.boss and stag == null:
			stag = m
	if wolf != null and wants_piece(0):
		wolf.set_meta("piece", 0)
		bearers.append(wolf)
	if chief != null and wants_piece(1):
		chief.set_meta("piece", 1)
		bearers.append(chief)
	var land = main.map.land
	if land != null:
		for a in land.get("areas", []):
			var b := Vector2(a["blob"]["x"], a["blob"]["y"])
			if a["role"] == "side" and wolf == null and wants_piece(0):
				_thing("piece", b, 0)
			elif a["role"] == "lair" and chief == null and wants_piece(1):
				var guard = null
				for m in main._monsters.list:
					if is_instance_valid(m) and not m.dead and not m.boss and (m.champion or m.rarity == "leader") and (guard == null or m.world.distance_to(b) < guard.world.distance_to(b)):
						guard = m
				if guard != null and guard.world.distance_to(b) < maxf(float(a["blob"]["rx"]), float(a["blob"]["ry"])) + 2.0:
					guard.set_meta("piece", 1)
					bearers.append(guard)
				else:
					_thing("piece", b, 1)
	if stag != null and wants_piece(2):
		stag.set_meta("piece", 2)
		bearers.append(stag)
	if QOF.on():
		for m in [wolf, chief, stag]:
			if m != null and m.has_meta("piece"):
				_beasts.append([m, str(Q["pieces"][int(m.get_meta("piece"))]["name"])])
		main.loot.say(QOF.t("huntHere"), MSG_QUEST)
		hunt = {"t": float(Q["hunt"]["enter"]), "fallen": 0}
		return
	if wolf != null or chief != null:
		main.loot.say(str(T["piecesHereBosses"]), MSG_QUEST)
		hunt = {"t": float(Q["hunt"]["enter"]), "fallen": 0}
	else:
		main.loot.say(str(T["piecesHere"]), MSG_QUEST)


## (ui/guide.ts huntBanner) The ward-stone's hunt on the line at the top while it is up: DEFEAT each boss, ticked once he has
## fallen here or his piece is already the hero's. `seen`: it is on the screen, and its time runs.
func hunt_banner(seen: bool, dt: float) -> Dictionary:
	if hunt.is_empty() or float(hunt["t"]) <= 0.0 or main.map == null or main.map.depth != 9 or main.place == "town":
		return {}
	# (it waits behind the floor's name across the screen, as every line at the top does: main.ts FLOOR_CARD_FIRST)
	if main._hud != null and not main._hud.floor_card.is_empty():
		return {}
	if seen:
		hunt["t"] = float(hunt["t"]) - dt
	var lines: Array = []
	for b in Q["pieces"]:
		lines.append({"id": "hunt%d" % int(b["piece"]), "how": "DEFEAT", "what": b["name"], "done": ((int(hunt["fallen"]) | pieces) & (1 << int(b["piece"]))) != 0})
	return {"caption": "QUEST", "text": "", "sub": QOF.t("huntBanner") if QOF.on() else "", "lines": lines}


# --- the strongholds' reward (holds.gd): runedust, a page of the muster roll ---

## (`wait`: seconds it lies hidden under the floor first, its age counted up from -wait: the Fleshmancer's, loot.gd FLESH_DUST,
## DUST_WAIT; the strongholds' and the Bells' none)
func drop_dust(at: Vector2, n: int, wait := 0.0) -> void:
	if main.daily != null:
		return
	_thing("dust", main.loot._scatter(at), n, wait)


## (game.ts rollPageAt, MUSTER) A page of the cult's muster roll, where the stronghold fell, until he has them all.
func roll_page_at(at: Vector2) -> void:
	if not bool(Q["switches"]["muster"]) or main.PortalRun.mute(main):
		return
	# (ALTAR_FIXES: never on an endless level, as the game's own rollPageAt has it)
	if ALTAR_FIXES and not main.story_here():
		return
	var lying := 0
	for t in _things:
		if t["what"] == "roll":
			lying += 1
	if roll_pages + lying >= pages_need() or (QOF.on() and roll == "given"):
		return
	_thing("roll", main.loot.floor_near(at), 0)


func _thing(what: String, at: Vector2, n: int, wait := 0.0) -> void:
	var node := _Thing.new()
	node.q = self
	node.what = what
	node.n = n
	node.age = -wait
	node.position = Iso.to_screen(at.x, at.y)
	main.hero.get_parent().add_child(node)
	var label = null
	if what != "dust":
		label = Loot._Tag.new()
		label.text = str(T["pieceLabel"]) if what == "piece" else (QOF.t("rollLabel") if QOF.on() else str(T["rollLabel"]))
		label.color = PIECE
		label.z_index = 60
		node.add_child(label)
		# (QUEST_ITEM_LOOK: its name in the quests' green, its light and its shaft: quest_look.gd)
		QuestLook.mark(node, label, main.look)
	_things.append({"what": what, "at": at, "node": node, "age": -wait, "n": n})


func _took(t: Dictionary) -> void:
	var h = main.hero
	match t["what"]:
		"dust":
			var n := int(t["n"])
			dust += n
			main.sfx.play("word", linear_to_db(0.7))
			main.fx.float_text(h.world.x, h.world.y, "+%d RUNEDUST" % n, Color(str(Q["dust"]["color"])))
			var w := _Whirl.new()
			w.q = self
			w.n = n
			main._place.add_child(w)
		"piece":
			pieces |= 1 << int(t["n"])
			var k := taken()
			main.fx.float_text(h.world.x, h.world.y, "WARD-STONE %d / 3" % k, QuestLook.name_color(PIECE))
			main.sfx.play("rare")
			main.loot.say(QOF.t("huntPiece", {"k": k}) if QOF.on() else str(T["pieceGot"][k - 1]), MSG_QUEST)
			if k >= 3:
				main.loot.say(QOF.t("huntWhole") if QOF.on() else str(T["piecesWhole"]), MSG_QUEST)
		"roll":
			roll_pages = mini(pages_need(), roll_pages + 1)
			main.sfx.play("rare")
			main.loot.say(QOF.t("rollGot") if QOF.on() else str(T["rollGot"][roll_pages - 1]), MSG_QUEST)
			main.fx.float_text(h.world.x, h.world.y, QOF.t("rollFloat") if QOF.on() else "MUSTER ROLL %d / %d" % [roll_pages, int(Q["muster"]["pages"])], QuestLook.name_color(PIECE))
			# (THE MUSTER ROLL: his first page taken, he is taught; once, at the top, how many he has)
			if MUSTER_QUEST and not roll_taught:
				roll_taught = true
				if roll_on() and (roll == "found" or roll == "asked") and roll_pages < pages_need():
					_tell_top("more")


# --- each frame ---

func _process(dt: float) -> void:
	_clock += dt
	if main == null or main.hero == null:
		return
	_frame_town()
	_step_scene(dt)
	_take_things(dt)
	_roll_tick(dt)
	_prompt = ["", ""]
	if pillars != null and is_instance_valid(pillars) and pillars.near() >= 0:
		_prompt = ["E: " + str(T["pillarPrompt"]), "pillar"]
		if Input.is_action_just_pressed("interact") and main.hero.alive and not main._inv.visible:
			pillars.set_piece(pillars.near())


# --- THE MUSTER ROLL (MUSTER_QUEST; docs/story/muster_roll_quest.md) ---

## Whether the roll's steps are played here: the switch on, the quest line on, a story place, not a test hero or the practice room.
func roll_on() -> bool:
	return MUSTER_QUEST and on() and main != null and not main.PortalRun.quiet(main) and main.story_here() and int(main.get("trial")) <= 0 and main.get("practice") != true


func altar_fixes() -> bool:
	return ALTAR_FIXES


## (ALTAR_FIXES, and MUSTER_QUEST's teaching that wants it) A finger taps a stronghold's altar, its door sealed, as a town service.
func altar_tap_on() -> bool:
	return ALTAR_FIXES or MUSTER_QUEST


## How he plays now: "touch" (fingers), "pad" (a controller), "keys" (a mouse and keys): the altar's lines by it.
func how_played() -> String:
	if main.pad_live:
		return "pad"
	if main._touch != null and main._touch.on:
		return "touch"
	return "keys"


## The altar's empty hollow's faint line (ALTAR_FIXES or MUSTER_QUEST: by how he plays; else the game's, as with a mouse).
func hollow_line() -> String:
	return str(R["hollow"][how_played() if altar_tap_on() else "keys"])


## The step he is on (section 4 of the doc), read from what is on the floor now: "find", "guards", "take", "spare", "altar", "door",
## "waves", "page", "more", "back", or "" (not under way, or given).
func roll_step() -> String:
	if not roll_on() or roll == "" or roll == "given":
		return ""
	if roll_pages >= pages_need():
		return "back"
	for t in _things:
		if t["what"] == "roll":
			return "page"
	var n := roll_hold()
	if n >= 0:
		return _hold_step(n)
	return "more" if roll_pages > 0 else "find"


## Past the Quarry: on a floor deeper, or the Quarry cleared (the left line "Find a cult stronghold.").
func roll_past_quarry() -> bool:
	return int(main.loot.cleared) >= 6 or (not main.is_home(main.place) and main.map != null and int(main.map.depth) > 6)


## The stronghold he is at, not yet won: the hall he is in; else of those whose gate is within MEET tiles or one of whose guards he
## sees, the nearest. -1: none (or not a story floor 6 to 10).
func roll_hold() -> int:
	if holds == null or not is_instance_valid(holds) or main.map == null or main.is_home(main.place):
		return -1
	if int(main.map.depth) < 6 or int(main.map.depth) > 10:
		return -1
	if holds.inside >= 0 and not holds.st[holds.inside]["won"]:
		return holds.inside
	var best := -1
	var bd := INF
	for q in holds.data["holds"]:
		var n := int(q["n"])
		if holds.st[n]["won"]:
			continue
		var d: float = Vector2(float(q["altar"]["x"]), float(q["altar"]["y"])).distance_to(main.hero.world)
		if d > float(R["meet"]) and not _guard_seen(q):
			continue
		if d < bd:
			bd = d
			best = n
	return best


func _hold_step(n: int) -> String:
	var s: Dictionary = holds.st[n]
	if s["entered"]:
		return "waves"
	if s["open"]:
		return "door"
	if not _guards_of(holds.hold(n)).is_empty():
		return "guards"
	if not s["words"].is_empty() or roll_word_for(n) != "":
		return "altar"
	return "take" if _word_lying(holds.hold(n)) else "spare"


## (a stronghold's guards alive)
func _guards_of(q: Dictionary) -> Array:
	var ids: Array = q["guardIds"].map(func(x): return int(x))
	var out: Array = []
	for m in main._monsters.list:
		if is_instance_valid(m) and not m.dead and ids.has(int(m.pack_id)):
			out.append(m)
	return out


func _guard_seen(q: Dictionary) -> bool:
	for m in _guards_of(q):
		if m.seen:
			return true
	return false


## (a word lying on the floor near stronghold `q`'s altar)
func _word_lying(q: Dictionary) -> bool:
	var a := Vector2(float(q["altar"]["x"]), float(q["altar"]["y"]))
	for d in main.loot._drops:
		if d["kind"] == "word" and (d["at"] as Vector2).distance_to(a) <= float(R["meet"]):
			return true
	return false


## The word to give stronghold `n`'s altar: the guard's word if he holds it and the altar would take it, else his first spare word
## that it would; "".
func roll_word_for(n: int) -> String:
	var loot = main.loot
	for w in _guard_words.get(n, []):
		if int(loot.words.get(w, 0)) > 0 and holds.problem(n, w) == "":
			return w
	for w in loot.held():
		if holds.problem(n, w) == "":
			return w
	return ""


## The altar's teaching (section 4): he has not been taught, the step is `altar`, at stronghold `n`.
func roll_teach_altar(n: int) -> bool:
	return roll_on() and not roll_taught and roll_step() == "altar" and roll_hold() == n


## Where the tap's ghost lies (the altar of the stronghold whose teaching is up, the altar's tap on), or null.
func altar_ghost():
	if not altar_tap_on():
		return null
	var n := roll_hold()
	if n < 0 or not roll_teach_altar(n):
		return null
	var q: Dictionary = holds.hold(n)
	return Vector2(float(q["altar"]["x"]), float(q["altar"]["y"]))


## What of the step is said at the top (its key in muster_quest.json `top`), or "" where nothing is: the Quarry's "find" only in it;
## "spare" only at the altar; "more" told as the first page is taken; "back" is the game's own "Return to the MYSTIC.".
func _top_key(step: String) -> String:
	match step:
		"", "back", "more":
			return ""
		"find":
			return "find" if main.place == "floor6" else ""
		"spare":
			var n := roll_hold()
			return "spare" if n >= 0 and holds.altar_near() == n else ""
	return step


func _tell_top(key: String) -> void:
	var it := {"key": key, "t": float(R["show"])}
	# (the self-start's line holds its time; the step's waits behind it)
	if not _roll_top.is_empty() and _roll_top["key"] == "found" and float(_roll_top["t"]) > 0.0 and key != "found":
		_roll_next = it
	else:
		_roll_top = it
		_roll_next = {}


## (guide.gd banner, after the furnace's and before the "Speak to" line) The roll's line at the top: each step's once a visit as it
## comes, SHOW seconds, counted only while it is seen, waiting behind the floor's name (furnace.gd banner's way); {} else.
func roll_banner(seen: bool, dt: float) -> Dictionary:
	if not roll_on():
		_roll_top = {}
		_roll_next = {}
		return {}
	if not roll_taught and (roll == "found" or roll == "asked"):
		var k := _top_key(roll_step())
		if k != "" and not _roll_told.has(k):
			_roll_told[k] = true
			_tell_top(k)
	if _roll_top.is_empty():
		return {}
	if main._hud != null and not main._hud.floor_card.is_empty():
		return {}
	if seen:
		_roll_top["t"] = float(_roll_top["t"]) - dt
	if float(_roll_top["t"]) <= 0.0:
		_roll_top = _roll_next
		_roll_next = {}
		if _roll_top.is_empty():
			return {}
	var key: String = _roll_top["key"]
	var top: Array = QOF.D()["text"]["rollTop"] if key == "page" and QOF.on() else R["top"][key]
	var text: String = top[0]
	var sub: String = top[1]
	match key:
		"waves":
			text = text % int(Q["hold"]["waves"]["n"])
		"more":
			text = text % [roll_pages, int(Q["muster"]["pages"])]
		"altar":
			sub = str(R["altarSub"][how_played()])
	return {"caption": "QUEST", "text": text, "sub": sub}


## (holds.gd _won) A stronghold won: his line a second after "The stronghold falls." the first time; taught where all three pages
## were his already.
func hold_won(_n: int) -> void:
	if not roll_on() or roll == "given" or roll_taught:
		return
	_roll_line = float(R["lineAfter"])
	if roll_pages >= pages_need():
		roll_taught = true


## Each frame: his line as the stronghold falls; the guards' words noted; the self-start.
func _roll_tick(dt: float) -> void:
	if _roll_line >= 0.0:
		_roll_line -= dt
		if _roll_line < 0.0 and main._speech != null:
			var V: Dictionary = main._speech.V
			main._speech.say(str(V.get("holdFalls", {}).get(main.hero.cls, "")))
	if not roll_on() or holds == null or not is_instance_valid(holds) or main.map == null or main.is_home(main.place):
		return
	if int(main.map.depth) < 6 or int(main.map.depth) > 10:
		return
	for q in holds.data["holds"]:
		for m in _guards_of(q):
			if not m.carries.is_empty():
				_guard_words[int(q["n"])] = m.carries.duplicate()
	# (THE SELF-START: never spoken to her, he comes to a stronghold)
	if roll == "" and main.hero.alive and roll_hold() >= 0:
		roll = "found"
		if not roll_taught:
			_roll_told["found"] = true
			_tell_top("found")


# --- her pick (game.ts rollHandIn, layOut, pickTaken; act2/quest1115.gd the armourer's, its pattern) ---

## The roll given: what it names, and his pick of three fully modded rares laid out before her, at max(1, power, min(10, floors
## cleared)) (the baked levels 6 to 20).
func _roll_given() -> void:
	var loot = main.loot
	roll = "given"
	var P: Dictionary = R["pick"]
	var lv := clampi(maxi(maxi(1, int(main.last_floor)), mini(int(P["most"]), int(loot.cleared))), int(P["low"]), int(P["high"]))
	var pool: Dictionary = loot._full_rares.get(str(lv), {})
	roll_pick = []
	for sl in P["slots"]:
		var l: Array = pool.get(sl, [])
		if not l.is_empty():
			roll_pick.append(l[randi() % l.size()].duplicate(true))
	main.sfx.play("rare")
	main.giver_says("mystic", preload("res://scripts/story_lines.gd").with_order(main.loot, str(R["text"]["rollGiven"])), MSG_QUEST)
	# (THE STORY'S LINES: what the Order does with what it takes, in the message lines as she reads the roll; once)
	preload("res://scripts/story_lines.gd").say_once(main.loot, "order", MSG_QUEST)
	_lay_out_pick()


func _mystic_at():
	if main.town == null or not is_instance_valid(main.town):
		return null
	for st in main.town.data["stations"]:
		if st["kind"] == "mystic":
			return Vector2(float(st["x"]), float(st["y"]))
	return null


## His pick laid out before the mystic, a piece on each of three tiles of floor apart, nearest the hero first (quest1115.gd _lay_out).
func _lay_out_pick() -> void:
	var at0 = _mystic_at()
	if roll_pick.is_empty() or at0 == null:
		return
	var ar: Vector2 = at0
	var P: Dictionary = R["pick"]
	var M = main.map
	var h: Vector2 = main.hero.world
	var spots: Array = []
	for ty in range(floori(ar.y) - 4, floori(ar.y) + 5):
		for tx in range(floori(ar.x) - 4, floori(ar.x) + 5):
			if not M.walkable(tx, ty) or M.walk[ty * M.w + tx] != 1:
				continue
			var p := Vector2(tx + 0.5, ty + 0.5)
			var from := p.distance_to(ar)
			if from < 1.2 or from > float(P["before"]) + 1.6:
				continue
			# (not under his feet: a piece within his reach as it is laid would be his at once, loot.gd GEAR_TAKE)
			if p.distance_to(h) < main.loot.GEAR_TAKE + 0.4:
				continue
			spots.append({"at": p, "d": p.distance_to(h) + 0.5 * absf(from - float(P["before"]))})
	spots.sort_custom(func(a, b): return a["d"] < b["d"])
	var chosen: Array = []
	for sp in spots:
		if chosen.size() >= roll_pick.size():
			break
		var apart := true
		for c in chosen:
			if c.distance_to(sp["at"]) < float(P["apart"]):
				apart = false
		if apart:
			chosen.append(sp["at"])
	main.loot.take_back("mystic")
	for i in roll_pick.size():
		var at: Vector2 = chosen[i] if i < chosen.size() else main.loot.floor_near(ar + Vector2((i - 1) * float(P["apart"]), float(P["before"])))
		main.loot.lay_pick(at, roll_pick[i], "mystic")


## (loot.gd, as he takes one of her pick: already in his bag) The others laid with it go back.
func pick_taken(by: String) -> void:
	if by != "mystic":
		return
	roll_pick = []
	main.loot.say(str(R["text"]["offerTaken"]), MSG_QUEST)


## What E would do here, of the quest line: [shown, what].
func prompt() -> Array:
	# (THE DAILY FLOOR: nothing drops in it, so no altar asks for his words)
	if main.daily != null:
		return ["", ""]
	if holds != null and is_instance_valid(holds) and str(holds.prompt[0]) != "":
		return [holds.prompt[0], "altar"]
	if rooms != null and is_instance_valid(rooms) and str(rooms.prompt[0]) != "":
		return [rooms.prompt[0], "altar"]
	return _prompt


## The cult's altar rooms on this floor, `want` of them at most (altar_rooms.gd), or null where none could be laid.
func _altar_rooms(stands: Node2D, place: Node2D, want: int):
	var ar = AltarRooms.new()
	ar.main = main
	ar.map = main.map
	ar.hero = main.hero
	ar.monsters = main._monsters
	ar.loot = main.loot
	ar.sfx = main.sfx
	ar.look = main.look
	ar.fx = main.fx
	ar.stands = stands
	ar.flats = main._place.get_child(3)
	ar.mdata = main.floor_mdata
	ar.seed = main.altar_seed
	ar.want = want
	place.add_child(ar)
	if ar.data["holds"].is_empty():
		ar.queue_free()
		return null
	return ar


func _take_things(dt: float) -> void:
	var h = main.hero
	var keep: Array = []
	for t in _things:
		if not is_instance_valid(t["node"]):
			continue
		t["age"] = float(t["age"]) + dt
		t["node"].age = t["age"]
		var took := false
		if h.alive and float(t["age"]) >= WAIT:
			if t["at"].distance_to(h.world) <= PULL:
				t["at"] = t["at"].move_toward(h.world, FLY * dt)
				t["node"].position = Iso.to_screen(t["at"].x, t["at"].y)
			if t["at"].distance_to(h.world) <= TAKE:
				took = true
		if took:
			t["node"].queue_free()
			_took(t)
		else:
			keep.append(t)
	_things = keep


# --- THE EYRIE'S SCENE (game.ts sceneStep, scenePan, sceneBars; render.ts sceneLean; main.ts its black bars) ---

func _step_scene(dt: float) -> void:
	if scene.is_empty():
		return
	var h = main.hero
	var E: Dictionary = Q["eyrie"]
	h._invuln = maxf(h._invuln, 0.2)
	h.scene_pace = 0.0001
	h.auto_dir = Vector2.ZERO
	scene["t"] = float(scene["t"]) + dt
	var t: float = scene["t"]
	match scene["phase"]:
		"wait":
			if t >= float(E["after"]):
				scene["phase"] = "walk"
				scene["t"] = 0.0
		"walk":
			var d: Vector2 = scene["to"] - h.world
			if d.length() > 0.25 and t < float(E["walk"]):
				var way := d.normalized()
				h.scene_pace = float(E["pace"])
				h.auto_dir = Iso.to_screen(way.x, way.y).normalized()
			else:
				# (there: he turns to the drop, and the picture pans out over it; the wind swells)
				var side: float = scene["side"]
				h.face = Vector2(side, -side).normalized()
				scene["phase"] = "out"
				scene["t"] = 0.0
				main.sfx.play("eyrie_wind")
		"out":
			if t >= float(E["out"]):
				scene["phase"] = "hold"
				scene["t"] = 0.0
		"hold":
			if not scene["said"] and t >= float(E["say"]):
				scene["said"] = true
				scene["quip"] = 0.0
			if t >= float(E["hold"]):
				scene["phase"] = "back"
				scene["t"] = 0.0
		"back":
			if t >= float(E["back"]):
				city_seen = true
				scene = {}
				_scene_off()
				return
	if float(scene.get("quip", -1.0)) >= 0.0:
		scene["quip"] = float(scene["quip"]) + dt
	h.lean = scene_lean(float(scene["side"]), main.get_viewport().get_visible_rect().size) * scene_pan()
	# (no buttons; black bars across the top and the bottom of the screen, as a film's)
	main._hud.visible = false
	main._mini.visible = false
	var full: Vector2 = main.get_viewport().get_visible_rect().size
	var bar := roundf(full.y * 0.11 * scene_bars())
	_bar_rects[0].visible = true
	_bar_rects[1].visible = true
	_bar_rects[0].position = Vector2.ZERO
	_bar_rects[0].size = Vector2(full.x, bar)
	_bar_rects[1].position = Vector2(0, full.y - bar)
	_bar_rects[1].size = Vector2(full.x, bar)


## The picture's lean, all the way out: out over the drop toward the town, a share of the screen's width at most, and up a tenth
## of its height (render.ts sceneLean; picture pixels, the game's pixels doubled).
func scene_lean(side: float, size: Vector2) -> Vector2:
	var E: Dictionary = Q["eyrie"]
	var vs := size / 2.0
	return Vector2(side * minf(vs.x * float(E["share"]), float(E["most"])), -vs.y * 0.1) * 2.0


## THE TOWN FRAMED (the eyrie's film). His words, 1 Dec 2026, on his iPhone: “Also when the cinematic played after I killed the
## carrion queen, I couldn't see the town behind the mountain”. The game lays the town in the Ledge Road's sky past the edge of
## the eyrie nearest her ground's middle, on the side of the screen that edge lies (holds.json `side`; the game's queenDown and
## render/outdoor.ts paintTownLayer). On the Ledge Road as it is laid now that edge is the eyrie's far one, up the screen and only
## a little to its right: so the picture leaned right, onto the mountain, and the town lay behind the eyrie's rock and the
## mountain's. Now, as the floor is come into (again if the screen's size changes; never while the film plays), each way the
## picture can lean is tried from where the film stands him, the town's own picture laid along the sky at every place in reach,
## and where most of it is seen (the ground's own picture not painted there, between the film's bars, not behind him) is where it
## lies in the sky, and the way the picture leans. Its picture, its height in the sky and the sky's slide are the game's own.
const FRAME_CELL := 16.0


func _frame_town() -> void:
	if holds == null or city_seen or not scene.is_empty() or main.look == null or not (holds.data as Dictionary).has("eyrie"):
		return
	var size: Vector2 = main.get_viewport().get_visible_rect().size
	if size == _framed_for or size.x <= 0.0:
		return
	_framed_for = size
	var sky = main.look.sky_town()
	if sky == null:
		return
	var t0 := Time.get_ticks_usec()
	var tw: Dictionary = sky.S["town"]
	var horizon := float(sky.S["horizon"])
	# (the town's own picture in cells of FRAME_CELL: those with anything of it painted)
	var timg: Image = sky.town.get_image()
	if timg == null:
		return
	if timg.is_compressed():
		timg.decompress()
	var C := int(FRAME_CELL)
	var cols := ceili(timg.get_width() / FRAME_CELL)
	var rows := ceili(timg.get_height() / FRAME_CELL)
	var mask: Array[Vector2i] = []
	for b in rows:
		for a in cols:
			var cell := Rect2i(a * C, b * C, mini(C, timg.get_width() - a * C), mini(C, timg.get_height() - b * C))
			if not timg.get_region(cell).is_invisible():
				mask.append(Vector2i(a, b))
	if mask.is_empty():
		return
	_town_mask = mask
	# (where the town's picture stands on the screen up and down: the sky's own, look.gd _Sky)
	var top := roundf(size.y / 4.0 - horizon / 2.0) * 2.0
	var ty := top + float(tw["y"]) + horizon
	var bar := roundf(size.y * 0.11)
	var e: Dictionary = holds.data["eyrie"]
	var stand := Iso.to_screen(float(e["to"]["x"]), float(e["to"]["y"]))
	var imgs := {}
	var best := {"seen": -1, "side": 0.0, "ox": 0.0, "lo": 0, "hi": 0}
	var across := ceili(size.x / FRAME_CELL)
	for side in [float(e["side"]), -float(e["side"])]:
		var lean := scene_lean(side, size)
		# (the middle of the picture as the film holds on the town: where he stands, the camera's own lift, the lean; and he on it)
		var mid: Vector2 = stand + Vector2(0, -24) + lean
		var him: Vector2 = size / 2.0 + Vector2(0, 24) - lean
		# (each cell of the screen across the town's band: is the sky seen there?)
		var open := {}
		for j in rows:
			for i in across:
				var p := Vector2((i + 0.5) * FRAME_CELL, ty + (j + 0.5) * FRAME_CELL)
				if p.y < bar or p.y >= size.y - bar:
					continue
				if absf(p.x - him.x) < 36.0 and p.y > him.y - 110.0 and p.y < him.y + 10.0:
					continue
				if main.look.ground_painted(mid - size / 2.0 + p, imgs):
					continue
				open[Vector2i(i, j)] = true
		# (the town's picture laid at each place along the band: how much of it is seen)
		var ox: float = size.x / 2.0 - mid.x
		for k in range(-cols, across):
			var seen := 0
			for c in mask:
				if open.has(Vector2i(k + c.x, c.y)):
					seen += 1
			# (of the places where most is seen, the middle one: the town well inside the open sky, not at its edge)
			if seen > int(best["seen"]):
				best = {"seen": seen, "side": side, "ox": ox, "lo": k, "hi": k}
			elif seen == int(best["seen"]) and best["side"] == side and int(best["hi"]) == k - 1:
				best["hi"] = k
	imgs.clear()
	if int(best["seen"]) <= 0:
		return
	eyrie_side = float(best["side"])
	sky.town_x = floorf((int(best["lo"]) + int(best["hi"])) / 2.0) * FRAME_CELL - float(best["ox"]) / 2.0
	framed = {"seen": int(best["seen"]), "of": mask.size(), "side": eyrie_side, "x": sky.town_x, "ms": (Time.get_ticks_usec() - t0) / 1000}


var _town_mask: Array[Vector2i] = []


## (for the checks) What of the town is seen on the screen now, as _frame_town counts it: its cells seen, of how many; where its
## picture is on the screen.
func town_seen_now() -> Dictionary:
	# (the Ledge Road anew tells it of its own town: ledge_anew.gd)
	if main.look != null and main.look.anew != null and main.look.anew.has_method("town_seen"):
		return main.look.anew.town_seen()
	var sky = main.look.sky_town() if main.look != null else null
	if sky == null or _town_mask.is_empty():
		return {"seen": 0, "of": maxi(1, _town_mask.size()), "at": Vector2.ZERO}
	var vp: Viewport = main.get_viewport()
	var size: Vector2 = vp.get_visible_rect().size
	var c: Vector2 = vp.get_camera_2d().get_screen_center_position()
	var horizon := float(sky.S["horizon"])
	var at := Vector2(sky.town_x + (size.x / 2.0 - c.x) / 2.0, roundf(size.y / 4.0 - horizon / 2.0) * 2.0 + float(sky.S["town"]["y"]) + horizon)
	var him: Vector2 = main.hero.position - (c - size / 2.0)
	var bar := float(_bar_rects[0].size.y) if _bar_rects[0].visible else 0.0
	var imgs := {}
	var seen := 0
	for m in _town_mask:
		var p: Vector2 = at + (Vector2(m) + Vector2(0.5, 0.5)) * FRAME_CELL
		if p.x < 0.0 or p.x >= size.x or p.y < bar or p.y >= size.y - bar:
			continue
		if absf(p.x - him.x) < 36.0 and p.y > him.y - 110.0 and p.y < him.y + 10.0:
			continue
		if main.look.ground_painted(c - size / 2.0 + p, imgs):
			continue
		seen += 1
	return {"seen": seen, "of": _town_mask.size(), "at": at}


func scene_pan() -> float:
	if scene.is_empty():
		return 0.0
	var E: Dictionary = Q["eyrie"]
	var t: float = scene["t"]
	match scene["phase"]:
		"out":
			return _ease(minf(1.0, t / float(E["out"])))
		"hold":
			return 1.0
		"back":
			return 1.0 - _ease(minf(1.0, t / float(E["back"])))
	return 0.0


func scene_bars() -> float:
	if scene.is_empty():
		return 0.0
	var t: float = scene["t"]
	if scene["phase"] == "wait":
		return minf(1.0, t / 0.6)
	if scene["phase"] == "back":
		return 1.0 - minf(1.0, t / float(Q["eyrie"]["back"]))
	return 1.0


static func _ease(k: float) -> float:
	return k * k * (3.0 - 2.0 * k)


func _scene_off() -> void:
	if main == null:
		return
	if main.hero != null:
		main.hero.scene_pace = 0.0
		main.hero.auto_dir = Vector2.ZERO
		main.hero.lean = Vector2.ZERO
	if main._hud != null:
		main._hud.visible = true
	if main._mini != null:
		main._mini.visible = true
	for r in _bar_rects:
		r.visible = false


## A THING LYING (render.ts drops, standMeldDrop): runedust bursting up out of the floor and lying in its heap (art/meld_drops.ts:
## its spill over 0.75 s, then its heap's round of 16 at 10 a second; heapOf: two or fewer, four or fewer, more), glittering, its
## light on the floor; a piece of the ward-stone or a page of the muster roll, hopping as it lands (9 game pixels over 0.4 s),
## named over it. Each the game's own picture (tools/godot_fx.ts `rd_`, `q6_`), where its film is made.
class _Thing extends Node2D:
	var q
	var what := ""
	var n := 0
	var age := 0.0
	var _pic
	var _own: Sprite2D

	func _ready() -> void:
		# (its picture stands among the figures by its own depth: loot.gd _FilmPic, beside this in the same layer)
		_pic = Loot._FilmPic.new()
		get_parent().add_child.call_deferred(_pic)

	func _exit_tree() -> void:
		if _pic != null and is_instance_valid(_pic):
			_pic.queue_free()

	func _process(_dt: float) -> void:
		if _pic == null or not _pic.is_inside_tree():
			return
		# (held under the floor while it waits: nothing of it seen, no glow; it cannot be taken till WAIT after it is out)
		if age < 0.0:
			_pic.visible = false
			return
		var d := position.y / 16.0
		if what == "dust":
			var heap := 0 if n <= 2 else (1 if n <= 4 else 2)
			var spill: float = float(q.Q["dust"]["spill"])
			if age < spill:
				_pic.put("rd_spill_%d" % heap, mini(floori(age * 30.0), floori(spill * 30.0) - 1), position, d - 0.2)
			else:
				_pic.put("rd_heap_%d" % heap, floori(q._clock * float(q.Q["dust"]["fps"])) % 16, position, d - 0.2)
			# (its glow on the floor round it)
			if q.main.look != null:
				q.main.look.spot(position / 2.0 + Vector2(0, -3), 14.0, 0.35)
			return
		var pop := sin(age / 0.4 * PI) * 9.0 if age < 0.4 else 0.0
		# (QUESTS_ONE_FLOOR: the muster roll its own picture)
		if what == "roll" and QOF.on():
			_pic.visible = false
			if _own == null:
				_own = QOF.picture("roll")
				add_child(_own)
			_own.position.y = -roundf(pop) * 2.0
			return
		_pic.put("q6_piece" if what == "piece" else "q6_roll", 0, position, d - 0.2, pop * 2.0)


## RUNEDUST TAKEN (render.ts standMeldMoments, its whirls): it whirls up round him and pours into him, behind him and in front, a
## little bigger the more there was (0.85, 1, 1.15).
class _Whirl extends Node:
	var q
	var n := 0
	var t := 0.0
	var _back
	var _front

	func _ready() -> void:
		var stands: Node = q.main.hero.get_parent()
		_back = Loot._FilmPic.new()
		_front = Loot._FilmPic.new()
		stands.add_child.call_deferred(_back)
		stands.add_child.call_deferred(_front)

	func _exit_tree() -> void:
		for p in [_back, _front]:
			if p != null and is_instance_valid(p):
				p.queue_free()

	func _process(dt: float) -> void:
		t += dt
		var k := floori(t * 30.0)
		var most := floori(float(q.Q["dust"]["whirl"]) * 30.0)
		if k >= most:
			queue_free()
			return
		if not _back.is_inside_tree():
			return
		var h = q.main.hero
		var scale := 0.85 if n <= 2 else (1.0 if n <= 4 else 1.15)
		var hd: float = h.world.x + h.world.y
		_back.put("rd_whirl_back", k, h.position, hd - 0.02, 0.0, scale)
		_front.put("rd_whirl_front", k, h.position, hd + 0.02, 0.0, scale)


## THE QUEST MARKS (render.ts questMarks; render/quest_mark.ts drawRuneMark, SMALL_NOTES.questRune on): the wordsmith's great rune
## in the friend's cyan, its seam of deep indigo, at the game's fine grain, bobbing, its glow breathing; every 1.6 s it flashes
## white-hot, its glow thrown wide, rays shot out of it. In town over whoever has something for him (over his head, or over his
## name where the two would lie one on the other); on a floor over its waypoint, 40 game pixels up, while he brings something
## back and it has been seen.
class _Marks extends Node2D:
	const NAME_LIFT := {"gate": 74, "stash": 26, "lexicon": 40, "mystic": 86, "wordsmith": 44, "armourer": 50, "stranger": 40}
	const WAY_MARK_LIFT := 40.0
	var q

	## `foot` (game pixels), or the place nearest it where the whole rune is in the picture.
	const STONE_LIFT := 34.0

	func _in_view(foot: Vector2) -> Vector2:
		var to: Transform2D = get_viewport().get_canvas_transform()
		var view := Rect2(Vector2.ZERO, get_viewport_rect().size)
		var hud = q.main._hud
		var safe := Rect2(hud.position, hud.size * hud.scale) if hud != null and hud.size.x > 0.0 else view
		var v := to * (foot * 2.0)
		var k := to.get_scale().x * 2.0
		v.x = clampf(v.x, safe.position.x + 12.0 * k, safe.end.x - 12.0 * k)
		v.y = clampf(v.y, view.position.y + 24.0 * k, view.end.y - 6.0 * k)
		return to.affine_inverse() * v / 2.0

	func _process(_dt: float) -> void:
		queue_redraw()

	func _draw() -> void:
		if not bool(q.Q["switches"]["questMarks"]) or not q.scene.is_empty():
			return
		var main = q.main
		var at: Array = []
		if main.is_home(main.place) and main.town != null:
			var who: Array = q.givers()
			for s in main.town.data["stations"]:
				if not who.has(s["kind"]):
					continue
				# (HIS LESSONS, word_lesson.gd, meld_lesson.gd: his rune waits while his own words are in the box over his head, where it
				# would lie on their last line)
				if s["kind"] == "wordsmith" and (main.loot.WordLesson.due(main) or main.loot.MeldLesson.due(main)) and main._speech != null and str(main._speech.talk_line.get("who", "")) == "wordsmith":
					continue
				var name := Iso.to_screen(float(s["x"]), float(s["y"])) / 2.0 - Vector2(0, float(NAME_LIFT.get(s["kind"], 40)))
				var head = null
				for f in main.town._folk:
					if f["kind"] == s["kind"] and f["node"].texture != null:
						head = f["node"].position / 2.0 + Vector2(0, f["node"].offset.y / 2.0)
				var foot := Vector2(head.x, head.y - 4.0) if head != null and absf(head.y - name.y) > 14.0 else Vector2(name.x, name.y - 4.0)
				# (MARK_CLEAR, on at his yes: over his head but on his name, the rune (17 high, bobbing 2) is put over the name's
				# slip instead (town.gd: name.y - 1 to + 6); it hid the ARMOURER's middle, the bug hunt's fourth round, 25 Nov 2026)
				if q.MARK_CLEAR and foot.y + 2.5 > name.y - 1.0 and foot.y - 18.5 < name.y + 6.0:
					foot = Vector2(name.x, name.y - 4.0)
				# (THE FIRST ROYAL CARD: he stands in the far corner, out of the picture from where one comes home: his rune at the edge nearest him, so that the way to him is seen: royal_lesson.gd)
				# (THE MELDSTONE'S QUEST: the wordsmith's the same, while he is brought it: guide.gd stone_step)
				if s["kind"] == "stranger" and HandLesson.waits(main) or s["kind"] == "wordsmith" and main.guide.stone_step() == "give":
					foot = _in_view(foot)
				at.append(foot)
		# (ONE FLOOR IS ONE RUN: over the waypoint home at the floor's end, once it is there)
		elif main.OneFloor.here(main):
			if q.turn_in_for() != "" and main.home_way != null and main.home_way.open():
				# (over its name: home_light.gd exit_labels)
				var up: float = WAY_MARK_LIFT + 30.0
				for l in main.home_way.exit_labels():
					up = maxf(up, float(l["lift"]) + 12.0)
				var way := Iso.to_screen(main.home_way.at.x, main.home_way.at.y) / 2.0 - Vector2(0, up)
				at.append(_in_view(way) if main.guide.stone_step() == "carry" else way)
			# (THE MELDSTONE'S QUEST: over the stone where it stands: guide.gd stone_step)
			var lies = main.guide.stone_at()
			if lies != null:
				at.append(_in_view(Iso.to_screen(lies.x, lies.y) / 2.0 - Vector2(0, STONE_LIFT)))
		elif main.map != null and main.map.waypoint != null and q.turn_in_for() != "":
			var w := Vector2(float(main.map.waypoint["x"]), float(main.map.waypoint["y"]))
			if main.look != null and main.look.data.has("waypoint"):
				w = Vector2(float(main.look.data["waypoint"]["wx"]), float(main.look.data["waypoint"]["wy"]))
			if main.sight == null or main.sight.seen_at(w):
				at.append(Iso.to_screen(w.x, w.y) / 2.0 - Vector2(0, WAY_MARK_LIFT))
		# (THE CHAINED FOE MADE PLAIN: over each chained foe he has seen, while his chains hold, over his CHAINED slip: chained_rare.gd)
		if not main.is_home(main.place) and main.get("chained_rares") != null and preload("res://scripts/chained_rare.gd").signs():
			for cr in main.chained_rares:
				if is_instance_valid(cr) and cr.held() and cr.told:
					var m = cr.m
					var head: float = m._head() + m._lift / 2.0
					var stack := 15.0 + 13.0 + 11.0 + 6.0 if not m.carries.is_empty() else 30.0
					at.append(m.position / 2.0 - Vector2(0, head + stack))
		# (THE QUESTS, ONE FLOOR EACH: over each beast of the ward-stone's hunt, and the Queen, her feather asked for, once seen)
		for m in q.marked():
			at.append(m.position / 2.0 - Vector2(0, m._head() + m._lift / 2.0 + (45.0 if not m.carries.is_empty() else 30.0)))
		# (THE SONGBIRD MADE PLAIN: over the broken bird's name before the throne, the King fallen: act3/quest1620.gd)
		var q16 = main.get("quest1620")
		if not main.is_home(main.place) and q16 != null:
			var bm = q16.bird_mark()
			if bm != null:
				at.append(bm)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		for p in at:
			_rune(p.round(), q._clock)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	static func _half(v: float) -> float:
		return roundf(v * 2.0) / 2.0

	## The glow's picture (the canvas's radial gradient): its middle the friend's cyan, or white-hot in a flash, fading straight
	## out to nothing at its rim; its strength laid on as it is drawn.
	var _glows := {}

	func _glow(hot: bool) -> Texture2D:
		if _glows.has(hot):
			return _glows[hot]
		var g := Gradient.new()
		g.set_color(0, Color8(224, 255, 252, 255) if hot else Color8(122, 248, 240, 255))
		g.set_color(1, Color8(122, 248, 240, 0))
		var tex := GradientTexture2D.new()
		tex.gradient = g
		tex.fill = GradientTexture2D.FILL_RADIAL
		tex.fill_from = Vector2(0.5, 0.5)
		tex.fill_to = Vector2(1.0, 0.5)
		tex.width = 64
		tex.height = 64
		_glows[hot] = tex
		return tex

	func _flash(t: float) -> float:
		var F: Dictionary = q.Q["marks"]["flash"]
		var every: float = F["every"]
		var p := fposmod(t, every)
		if p < float(F["rise"]):
			return p / float(F["rise"])
		var k := 1.0 - (p - float(F["rise"])) / float(F["fall"])
		return k * k if k > 0.0 else 0.0

	func _rune(foot: Vector2, t: float) -> void:
		var M: Dictionary = q.Q["marks"]
		var rows: Array = M["rune"]
		var w := float(str(rows[0]).length()) / 2.0
		var h := float(rows.size()) / 2.0
		var x0 := _half(foot.x - w / 2.0)
		var y0 := _half(foot.y - h + 0.5 + sin(t * 3.2) * 2.0)
		var f := _flash(t)
		var cx := x0 + w / 2.0
		var cy := y0 + h / 2.0
		# (its glow, soft, breathing a little; thrown wide in its flash)
		var r := 12.0 + float(M["flash"]["glow"]) / 2.0 * f * 2.0
		var a := minf(0.9, 0.3 + 0.08 * sin(t * 3.2 + 1.0) + 0.45 * f)
		draw_texture_rect(_glow(f > 0.5), Rect2(cx - r, cy - r, r * 2.0, r * 2.0), false, Color(1, 1, 1, a))
		# (its rays, in its flash: up, down and to its sides, long; between them, short)
		if f > 0.04:
			var from := minf(w, h) / 2.0 + 1.0
			for k8 in 8:
				var ang := k8 * PI / 4.0
				var long := ((float(M["flash"]["rays"]) if k8 % 2 == 0 else float(M["flash"]["rays"]) * 0.45) / 2.0) * f
				var s := 0.0
				while s < long:
					var col := Color("#ffffff") if s < long * 0.45 else (Color("#a0fcf6") if s < long * 0.8 else Color("#58ecec"))
					var thick := 1.0 if s < long * 0.5 else 0.5
					draw_rect(Rect2(_half(cx + cos(ang) * (from + s) - thick / 2.0), _half(cy + sin(ang) * (from + s) - thick / 2.0), thick, thick), col)
					s += 0.5
		var tones: Dictionary = M["hot"] if f > 0.35 else M["colors"]
		for j in rows.size():
			var row: String = rows[j]
			var i := 0
			while i < row.length():
				var c := row[i]
				var n := 1
				while i + n < row.length() and row[i + n] == c:
					n += 1
				if c != ".":
					draw_rect(Rect2(x0 + i / 2.0, y0 + j / 2.0, n / 2.0, 0.5), Color(str(tones[c])))
				i += n


## HIS LINE AT THE EDGE (render/fx.ts quip): over his head on a dark slip, its tail pointing down at him, white (gold for its first
## tenth of a second), lifting 4 game pixels as it comes; up QUIP_TIME, going over its last 0.4 s.
class _Quip extends Node2D:
	var q

	func _process(_dt: float) -> void:
		queue_redraw()

	func _draw() -> void:
		var qt: float = float(q.scene.get("quip", -1.0)) if not q.scene.is_empty() else -1.0
		if qt < 0.0 or qt > QUIP_TIME:
			return
		var text: String = q.T["eyrie"]
		var h = q.main.hero
		var a := 1.0 if qt < QUIP_TIME - 0.4 else maxf(0.0, (QUIP_TIME - qt) / 0.4)
		var w := PF.width(text) + 10.0
		var p: Vector2 = h.position / 2.0
		var y := roundf(p.y) - 52.0 - roundf(minf(1.0, qt / 0.12) * 4.0)
		var foot := y + 1.0 + 10.0
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		var ink := Color(Color("#120d18"), 0.72 * a)
		draw_rect(Rect2(roundf(p.x) - floorf(w / 2.0), y - 3.0, w, 14.0), ink)
		draw_rect(Rect2(roundf(p.x) - 2.0, foot, 5, 1), ink)
		draw_rect(Rect2(roundf(p.x) - 1.0, foot + 1.0, 3, 1), ink)
		draw_rect(Rect2(roundf(p.x), foot + 2.0, 1, 1), ink)
		PF.draw(self, text, roundf(p.x), y, Color(Color("#ffd27a") if qt < 0.1 else Color.WHITE, a), {"align": "center", "shadow": Color(Color("#120d18"), a)})
		draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
