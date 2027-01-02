## THE BOSSES OF FLOORS 8 TO 19 PAINTED AGAIN, AS ONE: one table (kind -> his script, his switch), and the one way every picture whose dots are
## PLACES IN A LIST OF COLOURS (one byte a dot) is shown, tinted, cut off and cut in two. The shared scripts (monster.gd, monsters.gd, hide_clip.gd,
## fx_figures.gd, fx_words7.gd, main.gd) ask here; a boss more is a line in ROWS and the functions below in his own script.
##   BOSSES_ANEW, off: `--bossesanew=1`: the eight, their entrances, the four side bosses' arrivals and the city's, the palace's and the mountain's small ones, all on. THE YES IS
##   THIS ONE LINE, `BOSSES_ANEW := true`. Each alone goes on or off by its own flag, read after it (`flags`).
extends RefCounted

const Late := preload("res://scripts/late_flags.gd")

static var BOSSES_ANEW := false

## `arg` his flag; `of` his script, `on` the switch in it; `scene` his entrance (boss_cines/), `intro` its switch and its flag; `names` the figures his
## script draws (monsters.gd redrawn): none, he is drawn by his own rules; `quiet` how long after his fall the
## hero's word on it waits, seconds; `alone`: not among those BOSSES_ANEW turns on (the Moth, till her own yes). His script has: figure_of(figure), lists_of(name), shows(m, list, i), top(sprite, name), hold(m); all static.
const ROWS := {
	"stag": {"arg": "staganew", "of": "stag_anew", "on": "STAG_ANEW", "scene": "stag", "intro": ["ON", "stagintro"], "names": ["stag_anew"], "quiet": 3.2},
	"cantor": {"arg": "cantoranew", "of": "act1/cantor_anew", "on": "CANTOR_ANEW", "scene": "cantor", "intro": ["CANTOR_INTRO", "cantorintro"], "names": ["cantor_anew", "cantor_fight", "cantor_singer0", "cantor_singer1", "cantor_singer2", "cantor_singer3"], "quiet": 2.6},
	"stoker": {"arg": "stokeranew", "of": "stoker_anew", "on": "STOKER_ANEW", "scene": "stoker", "intro": ["STOKER_ARRIVES", "stokerarrives"], "names": ["stoker_anew"], "quiet": 2.8},
	"queen": {"arg": "queenanew", "of": "act1/queen_anew", "on": "QUEEN_ANEW", "scene": "queen", "intro": ["QUEEN_INTRO", "queenintro"], "names": ["queen_anew", "queen_anew_entrance_front", "queen_anew_entrance_frontL"], "quiet": 3.4},
	"crier": {"arg": "crieranew", "of": "crier_anew", "on": "CRIER_ANEW", "scene": "crier", "intro": ["CRIER_INTRO", "crierintro"], "names": ["crier_anew", "crier_anew_entrance", "crier_fight_entrance", "crier_fight"], "quiet": 2.9},
	"physician": {"arg": "physiciananew", "of": "physician_anew", "on": "PHYSICIAN_ANEW", "scene": "physician", "intro": ["PHYSICIAN_INTRO", "physicianintro"], "names": ["physician_anew", "physician_anew_next", "physician_fight"], "quiet": 3.3},
	"censor": {"arg": "censoranew", "of": "censor_anew", "on": "CENSOR_ANEW", "scene": "censor", "intro": ["CENSOR_INTRO", "censorintro"], "names": ["censor_anew"], "quiet": 5.4},
	"princess": {"arg": "princessanew", "of": "princess_anew", "on": "PRINCESS_ANEW", "scene": "princess", "intro": ["PRINCESS_INTRO", "princessintro"], "names": ["princess_anew", "princess_fight"], "quiet": 3.0},
	"prince": {"arg": "princeanew", "of": "prince_anew", "on": "PRINCE_ANEW", "scene": "prince", "intro": ["PRINCE_INTRO", "princeintro"], "names": ["prince_anew", "prince_fight"], "quiet": 3.7},
	"gqueen": {"arg": "gqueenanew", "of": "gqueen_anew", "on": "GQUEEN_ANEW", "scene": "gqueen", "intro": ["GQUEEN_INTRO", "gqueenintro"], "names": ["gqueen_anew", "gqueen_anew_entrance", "gqueen_fight", "gqueen_fight_entrance"], "quiet": 3.5},
	"warchief": {"arg": "chiefanew", "of": "chief_anew", "on": "CHIEF_ANEW", "scene": "warchief", "intro": ["CHIEF_ARRIVES", "chiefarrives"], "names": ["chief_anew"], "quiet": 3.0},
	"gking": {"arg": "gkinganew", "of": "gking_anew", "on": "GKING_ANEW", "scene": "gking", "intro": ["GKING_INTRO", "gkingintro"], "names": ["gking_anew", "gking_anew_1", "gking_anew_2"], "quiet": 3.6},
	"moth": {"arg": "mothanew", "of": "act3/moth_anew", "on": "MOTH_ANEW", "scene": "moth", "intro": ["MOTH_INTRO", "mothintro"], "names": ["moth_anew"], "quiet": 0.0, "alone": true},
	## (floor 13's pair, two of one switch. `apart`: not turned on by BOSSES_ANEW, till they too have the owner's yes)
	"scraper": {"arg": "pairanew", "of": "pair_anew", "on": "PAIR_ANEW", "scene": "scraper_anew", "intro": ["PAIR_ANEW_INTRO", "pairanewintro"], "names": ["lobster"], "quiet": 3.2, "apart": true},
	"quill": {"arg": "pairanew", "of": "pair_anew", "on": "PAIR_ANEW", "scene": "scraper_anew", "intro": ["PAIR_ANEW_INTRO", "pairanewintro"], "names": ["crane"], "quiet": 3.4, "apart": true},
	"wsboss": {"arg": "wsbossanew", "of": "act3/wsboss_anew", "on": "WSBOSS_ANEW", "scene": "wsboss", "intro": ["WS_INTRO", "wsintro"], "names": ["wsboss_anew", "wsboss_anew_shade"], "quiet": 0.0, "alone": true},
	"mistwolf": {"arg": "wolfanew", "of": "act1/mistwolf_anew", "on": "WOLF_ANEW", "scene": "mistwolf", "intro": ["WOLF_ARRIVES", "wolfarrives"], "names": ["mistwolf_anew", "mistwolf_hunt"], "quiet": 2.8},
}
## The old figures drawn anew, and whose they are.
const OLD := {"stoker": "stoker", "stag": "stag", "cantor": "cantor", "queen": "queen", "crier": "crier", "physician": "physician", "censor": "censor", "princess": "princess", "prince": "prince", "gqueen": "gqueen",
	"gking": "gking", "gking_1": "gking", "gking_2": "gking", "moth": "moth", "scraper": "scraper", "quill": "quill", "wsboss": "wsboss", "mistwolf": "mistwolf", "warchief": "warchief", "warchief8": "warchief"}
## What else BOSSES_ANEW turns on: [its flag, its script, its switch].
const WITH := [["keysarrive", "boss_cines/keyblade", "KEYS_ARRIVE"],
	["citysmall", "city_small", "CITY_SMALL_ANEW"],
	["palacesmall", "palace_small", "PALACE_SMALL_ANEW"], ["mountainsmall", "act1/small_anew", "MOUNTAIN_SMALL_ANEW"],
	["citytwo", "city_two", "CITY_TWO_ANEW"], ["smalltrolls", "small_trolls", "SMALL_TROLLS_ANEW"], ["palaceguards", "palace_guards", "PALACE_GUARDS_ANEW"],
	["mountaintwo", "act1/mountain_two", "MOUNTAIN_TWO_ANEW"], ["dancersanew", "dancers_anew", "DANCERS_ANEW"],
	["turnkeyanew", "turnkey_anew", "TURNKEY_ANEW"]]

static var _of := {}
static var _whose := {}


static func _script(path: String):
	if not _of.has(path):
		_of[path] = load("res://scripts/%s.gd" % path)
	return _of[path]


static func script_of(kind: String):
	return _script(ROWS[kind]["of"])


## The switches as the game starts (main.gd): `arg` its own reader of the command line.
static func flags(arg: Callable) -> void:
	if arg.call("bossesanew") != "":
		BOSSES_ANEW = arg.call("bossesanew") == "1"
	for kind in ROWS:
		var R: Dictionary = ROWS[kind]
		_flag(arg, R["arg"], R["of"], R["on"], R.has("alone") or R.has("apart"))
		_flag(arg, R["intro"][1], "boss_cines/" + R["scene"], R["intro"][0], R.has("alone") or R.has("apart"))
	# (her fight anew has a yes of its own: not BOSSES_ANEW's)
	if arg.call("princessfight") != "":
		_script("princess_anew").PRINCESS_FIGHT = arg.call("princessfight") == "1"
	for w in WITH:
		_flag(arg, w[0], w[1], w[2])
	# (the Censor in the light: with his new fight, or by his own flag)
	_flag(arg, "censorlight", "censor_anew", "IN_LIGHT", true)
	# (his sculptures as things, his fight with them and how he comes in: by its own flag alone, till its yes; only in the light: act2/censor_busts.gd)
	_flag(arg, "censorbusts", "act2/censor_busts", "BUSTS", true)
	# (the quarry golem done right, by his own flag alone: it waits for a yes of its own)
	_flag(arg, "golemright", "act1/mountain_two", "GOLEM_RIGHT", true)
	# (the Cantor's fight done over, off till his yes to it: never by BOSSES_ANEW)
	if arg.call("cantorfight") != "":
		_script("act1/cantor_anew").set("CANTOR_FIGHT", arg.call("cantorfight") == "1")
	# (THE MIST WOLF'S FIGHT THOUGHT ANEW, by its own flag alone: it waits for a yes of its own)
	if arg.call("wolffight") != "":
		_script("act1/wolf_fight").WOLF_FIGHT = arg.call("wolffight") == "1"


## THE NEW FIGHTS, ONE SWITCH, OFF: `--newfights=1` all of them, `--newfights=stag,king` some; on, each fight's own switches below go on together, and the
## floor painted anew that it was made in, where it needs one. Each stays its own: its flag said (`--stagintro=0`, `--placesanew=`) is kept as said.
## For a switch turned in the running game: `new_fights([...])`, before his floor is made. (LEFT AND RIGHT, facings.gd TRUE_HAND, is on for all.)
static var NEW_FIGHTS := false
## THE FINISHED ONES (25 Dec 2026): the only fights the test page turns on, body, moves and entrance (`--newfights=done`, test_page.gd); every other boss is the game's of today,
## in the new halls too. A fight that has its yes: ONE WORD MORE HERE. The testers' boss list goes by it too (boss_door.gd).
const DONE := ["warden", "headsman", "stoker", "chained", "amalgam", "unfinished", "queen", "stag", "eye", "crier", "ratking", "physician", "princess", "prince", "gqueen", "king",
	"cantor", "fleshmancer", "wolf", "moth", "wordsmith", "chieftain", "pair", "censor"]
## HIS HALL LIES IN A LEVEL WITH A SWITCH OF ITS OWN (the Broken Tusk, `--chiefjungle=1`): through the testers' boss list he is met in it whether that is on or off (boss_door.gd `lift`):
## it goes on for that one fight and off again after it. [its script, its switch] each.
const BY_THE_LIST := {"chieftain": [["jungle/troll_city", "ON"]]}
## (those that are on in this start of the game)
static var on_now: Array = []
## A fight more is a line here: [its flag, its script, its switch] each, and `hall`: the floor painted anew it stands in.
const FIGHTS := {
	"warden": {"on": [["wardenanew", "act1/warden_anew", "WARDEN_ANEW"], ["wardenanewintro", "boss_cines/warden_anew", "WARDEN_ANEW_INTRO"]], "hall": 1},
	"turnkey": {"on": [["turnkeyanew", "turnkey_anew", "TURNKEY_ANEW"], ["turnkeycomes", "boss_cines/turnkey", "TURNKEY_COMES"]]},
	"headsman": {"on": [["headsmananew", "headsman_anew", "HEADSMAN_ANEW"], ["headsmanfight", "headsman_fight", "HEADSMAN_FIGHT"]], "hall": 2},
	"chained": {"on": [["chainedanew", "chained_anew", "CHAINED_ANEW"], ["chainedfight", "chained_anew", "CHAINED_FIGHT"]], "hall": 3},
	"stoker": {"on": [["stokeranew", "stoker_anew", "STOKER_ANEW"], ["stokerarrives", "boss_cines/stoker", "STOKER_ARRIVES"]]},
	"amalgam": {"on": [["amalgamgiant", "amalgam", "AMALGAM_GIANT"], ["amalgamintro", "boss_cines/amalgam", "AMALGAM_INTRO"]], "hall": 4},
	"fleshmancer": {"on": [["fleshanew", "fleshmancer_anew", "FLESH_ANEW"], ["fleshfight", "flesh_fight", "FLESH_FIGHT"], ["onearm", "flesh_onearm", "ONE_ARM"], ["fleshintro", "boss_cines/fleshmancer", "FLESH_INTRO"]], "hall": 5},
	"unfinished": {"on": [["unfinishedfight", "act1/unfinished_fight", "UNFINISHED_FIGHT"]], "hall": 6},
	"queen": {"on": [["queenanew", "act1/queen_anew", "QUEEN_ANEW"], ["queenintro", "boss_cines/queen", "QUEEN_INTRO"]]},
	"stag": {"on": [["staganew", "stag_anew", "STAG_ANEW"], ["stagintro", "boss_cines/stag", "ON"]]},
	"pair": {"on": [["pairanew", "pair_anew", "PAIR_ANEW"], ["pairanewintro", "boss_cines/scraper_anew", "PAIR_ANEW_INTRO"]]},
	"cantor": {"on": [["cantoranew", "act1/cantor_anew", "CANTOR_ANEW"], ["cantorfight", "act1/cantor_anew", "CANTOR_FIGHT"], ["cantorintro", "boss_cines/cantor", "CANTOR_INTRO"]]},
	## (his entrance here: boss_cines/eye_anew.gd; eyeintro, boss_cines/eye.gd, belongs to his old fight)
	"eye": {"on": [["eyefight", "act1/eye_feast", "EYE_FIGHT"], ["eyeanewintro", "boss_cines/eye_anew", "EYE_ANEW_INTRO"]], "hall": 10},
	"chieftain": {"on": [["chiefanew", "chief_anew", "CHIEF_ANEW"], ["chiefarrives", "boss_cines/warchief", "CHIEF_ARRIVES"]], "hall": 9},
	"crier": {"on": [["crieranew", "crier_anew", "CRIER_ANEW"], ["crierfight", "act2/crier_fight", "CRIER_FIGHT"], ["crierintro", "boss_cines/crier", "CRIER_INTRO"]]},
	"ratking": {"on": [["ratkingfight", "act2/ratking_fight", "RATKING_FIGHT"], ["ratkingintro", "boss_cines/ratking", "RATKING_INTRO"]], "hall": 12},
	"physician": {"on": [["physiciananew", "physician_anew", "PHYSICIAN_ANEW"], ["physicianfight", "physician_fight", "PHYSICIAN_FIGHT"], ["physicianintro", "boss_cines/physician", "PHYSICIAN_INTRO"]], "hall": 14},
	"censor": {"on": [["censoranew", "censor_anew", "CENSOR_ANEW"], ["censorintro", "boss_cines/censor", "CENSOR_INTRO"], ["censorbusts", "act2/censor_busts", "BUSTS"]], "hall": 15},
	"princess": {"on": [["princessanew", "princess_anew", "PRINCESS_ANEW"], ["princessfight", "princess_anew", "PRINCESS_FIGHT"], ["princessintro", "boss_cines/princess", "PRINCESS_INTRO"]], "hall": 16},
	"prince": {"on": [["princeanew", "prince_anew", "PRINCE_ANEW"], ["princefight", "prince_anew", "PRINCE_FIGHT"], ["princeintro", "boss_cines/prince", "PRINCE_INTRO"]], "hall": 17},
	## (he is met on his frozen lake, a place of its own, and nowhere else: with him in it the pinewood's glade has no wolf: snow/wolf_lake.gd)
	"wolf": {"on": [["wolfanew", "act1/mistwolf_anew", "WOLF_ANEW"], ["wolffight", "act1/wolf_fight", "WOLF_FIGHT"], ["wolfarrives", "boss_cines/mistwolf", "WOLF_ARRIVES"], ["wolfice", "snow/wolf_lake", "WOLF_ICE"]]},
	"gqueen": {"on": [["gqueenanew", "gqueen_anew", "GQUEEN_ANEW"], ["gqueenfight", "act3/gqueen_fight", "GQUEEN_FIGHT"], ["gqueenintro", "boss_cines/gqueen", "GQUEEN_INTRO"], ["gqueenanewintro", "boss_cines/gqueen_anew", "GQUEEN_ANEW_INTRO"]], "hall": 18},
	"king": {"on": [["gkinganew", "gking_anew", "GKING_ANEW"], ["gkingintro", "boss_cines/gking", "GKING_INTRO"]]},
	"moth": {"on": [["mothanew", "act3/moth_anew", "MOTH_ANEW"], ["mothintro", "boss_cines/moth", "MOTH_INTRO"], ["mothlight", "act3/moth_anew_rig", "LIGHT"]], "hall": 20},
	"wordsmith": {"on": [["wsbossanew", "act3/wsboss_anew", "WSBOSS_ANEW"], ["wsintro", "boss_cines/wsboss", "WS_INTRO"]], "hall": 21},
}


## Whether `m` is the boss of one of the new fights, its switch on.
static func fight_name(m, turnkey := false) -> String:
	return "turnkey" if turnkey else fight_of(str(m.kind))


## The name in FIGHTS of the boss `kind`.
static func fight_of(kind: String) -> String:
	return str({"gking": "king", "scraper": "pair", "quill": "pair", "wsboss": "wordsmith", "mistwolf": "wolf", "warchief": "chieftain"}.get(kind, kind))


static func new_fight(m, turnkey := false) -> bool:
	var n := fight_name(m, turnkey)
	if not FIGHTS.has(n) or (n == "turnkey" and not turnkey):
		return false
	return FIGHTS[n]["on"].all(func(w): return "intro" in w[0] or w[0] == "lastanew" or w[0] == "mothlight" or "arrives" in w[0] or "comes" in w[0] or Late.said(w[1], w[2]))


## (main.gd, once every other switch is read)
static func fights_flag(arg: Callable) -> void:
	var said: String = arg.call("newfights")
	if said == "done":
		NEW_FIGHTS = true
		new_fights(DONE, true, arg)
	elif said != "" and said != "0" and said != "1":
		new_fights(Array(said.split(",", false)), true, arg)
	elif said == "1" or (NEW_FIGHTS and said != "0"):
		NEW_FIGHTS = true
		new_fights(FIGHTS.keys(), true, arg)


## The fight of `kind` through the boss list begins (`to`), or is over: what is on for it alone. Whether it was one of these.
## The scripts of `kind`'s new fight and of how he comes in, taken in while his floor is laid (monsters.gd _who_and_what; perhaps on another thread: nothing is put down here, the engine keeps them).
static func take_in(kind: String) -> void:
	for w in FIGHTS.get(fight_of(kind), {}).get("on", []):
		load("res://scripts/%s.gd" % w[1])
	if ROWS.has(kind):
		load("res://scripts/%s.gd" % ROWS[kind]["of"])
	# (and what the fight itself read from the disk in its midst: the risen giant, the Stoker's hall)
	for p in {"amalgam": ["amalgam_giant", "amalgam_crumbs"], "stoker": ["stoker_anew_hall", "stoker_signs"], "queen": ["act1/queen_signs"],
			"censor": ["censor_anew_hall", "censor_anew_strokes"], "moth": ["act3/moth_fight_fx"]}.get(kind, []):
		load("res://scripts/%s.gd" % p)


static var _listed := ""
static func by_the_list(kind: String, to: bool) -> bool:
	var n := fight_of(kind) if to else _listed
	if not BY_THE_LIST.has(n) or not on_now.has(n) or (to and _script(BY_THE_LIST[n][0][0]).get(BY_THE_LIST[n][0][1])):
		return false
	_listed = n if to else ""
	for w in BY_THE_LIST[n]:
		_script(w[0]).set(w[1], to)
	return true


## The fights `names` turned on (or off) with all that is theirs. `arg`: main.gd's reader, for what a run's own flags say of one of the switches.
static func new_fights(names: Array, to := true, arg := Callable()) -> void:
	for n in names:
		if not FIGHTS.has(str(n)):
			push_error("newfights: no fight is called %s (%s)" % [n, ", ".join(FIGHTS.keys())])
			continue
		on_now.erase(str(n))
		if to:
			on_now.append(str(n))
		var F: Dictionary = FIGHTS[str(n)]
		for w in F["on"]:
			if not arg.is_valid() or arg.call(w[0]) == "":
				Late.put(w[1], w[2], to)
		if str(n) == "censor" and (not arg.is_valid() or arg.call("censorlight") == ""):
			Late.put("censor_anew", "IN_LIGHT", to)
		if str(n) == "gqueen" and Late.said("act3/gqueen_fight", "GQUEEN_FIGHT") == to:
			# (in it she is drawn in pictures of their own)
			_script("gqueen_anew").DRAWN = "gqueen_fight" if to else "gqueen_anew"
		if not F.has("hall"):
			continue
		var hall: int = F["hall"]
		if hall <= 5:
			if not arg.is_valid() or arg.call("floor%danew" % hall) != "0":
				_script("prison_whole").for_fight("floor%d" % hall, to)
		elif not arg.is_valid() or arg.call("placesanew") == "":
			var on_: Array = _script("places_anew").ON.filter(func(q): return int(q) != hall)
			_script("places_anew").ON = on_ + [hall] if to else on_


static func _flag(arg: Callable, name: String, path: String, on: String, alone := false) -> void:
	var said: String = arg.call(name)
	if said != "":
		Late.put(path, on, said == "1")
	elif BOSSES_ANEW and not alone:
		Late.put(path, on, true)


# --- his figure (monsters.gd) ---

static func figure_of(figure: String) -> String:
	return script_of(OLD[figure]).figure_of(figure) if OLD.has(figure) else figure


## Whose the figure `name` is, "" nobody's here.
static func whose(name: String) -> String:
	if _whose.is_empty():
		for kind in ROWS:
			for n in ROWS[kind]["names"]:
				_whose[n] = kind
	return _whose.get(name, "")


static func lists_of(name: String) -> Variant:
	var kind := whose(name)
	return null if kind == "" else script_of(kind).lists_of(name)


## (one of these, held a move at a time while he is near: whether it is one)
static func holds(m, near: bool) -> bool:
	if not ROWS.has(m.kind) or whose(m.art.name) == "":
		return false
	if near:
		script_of(m.kind).hold(m)
	return true


# --- as he is shown (monster.gd) ---

static func shows(m, list: String, i: int) -> void:
	if not (ROWS[m.kind]["names"] as Array).is_empty():
		script_of(m.kind).shows(m, list, i)


## How far up his head is, game pixels; less than nothing: not one of these.
static func top(m) -> float:
	if m.art == null:
		return -1.0
	if m.h2 != null and m.h2.has_method("head_now"):
		return m.h2.head_now()
	var kind := whose(m.art.name)
	return -1.0 if kind == "" else script_of(kind).top(m._sprite, m.art.name)


## How far over his feet what he says stands (monster.gd say): a taller one's over the runes he carries, as it stood over them.
static func said(m, lift: float) -> float:
	return maxf(lift, float(script_of("gking").TOP[m.art.name]) + 36.0) if m.kind == "gking" and m.art != null and whose(m.art.name) == "gking" else lift


static func quiet(m) -> float:
	if m.h2 != null and m.h2.has_method("quiet"):
		return m.h2.quiet()
	if m.h2 != null and m.h2.has_method("fall_secs"):
		return m.h2.fall_secs() + 0.3
	# (the Mist Wolf's fight thought anew: its end is longer, and looked at: act1/wolf_looks.gd Ending)
	if m.kind == "mistwolf" and m.h2 != null and m.h2.has_method("fog_at"):
		return 7.0
	# (the Troll Chieftain's end is longer: act1/chief_anew_end.gd)
	if m.kind == "warchief" and on(m.kind):
		return script_of(m.kind).END_QUIET
	return float(ROWS[m.kind].get("quiet", 0.0)) if on(m.kind) else 0.0


# --- A FALLEN BOSS HURTS NOBODY ---

## (the most one blow of his takes of the hero, life and barrier together: no single blow over 30%)
const MOST := 0.29
## (so much of his harm, his switch on: the Cantor felled the one who never dodges in 6 fights of 10, in 3 of 12 with it off)
const SHARE := {"cantor": 0.8}


static func on(kind: String) -> bool:
	return ROWS.has(kind) and Late.said(ROWS[kind]["of"], ROWS[kind]["on"])


## Whether what `src` sent out hurts no more (perils.gd _hurt): one of these, his switch on, and fallen; or one of his calling, gone with him.
static func fallen(src) -> bool:
	return src != null and is_instance_valid(src) and src is Node and src.get("dead") == true and (src.has_meta("with_him") or on(str(src.get("kind"))))


## He has fallen (monster.gd _die, after his own rules' `died`): those he called up go down with him, wherever they stand. (The Crier's Hushed, the
## patients the Physician raised. The Queen's copies of the hero break in glass: gqueen_anew_fall.gd.)
static func fell(m) -> void:
	if not on(m.kind):
		return
	# (nor does what his blows left on the hero go on: poison, fire, bleeding)
	var h = m.mgr.hero
	if h != null and is_instance_valid(h):
		for k in ["burn_t", "poison_t", "bleed_t"]:
			h.set(k, 0.0)
	for o in m.mgr.list.duplicate():
		if not is_instance_valid(o) or o.dead or o == m:
			continue
		if (m.kind == "crier" and o.has_meta("crier_called")) or (m.kind == "physician" and o.h2 != null and int(o.h2.a1.get("called", -1)) == m.id):
			o.set_meta("with_him", true)
			o.life = 0.0
			o._die()


# --- PICTURES THAT ARE PLACES IN A LIST OF COLOURS ----------------------------------------------------------------------------------------------------

const DesertInk := preload("res://scripts/dunefolk/ink.gd")

## What every shader of theirs has, before its own `fragment`: what raised ground stands before is left out (`cut_off()`, by the numbers hide_clip.gd
## gives: `pts`, `n`), and a word's tint on him as it lands (`struck`, how much of it its fourth: fx_words7.gd look_on).
const HEAD := """
shader_type canvas_item;
uniform int n = 0;
uniform vec2 pts[48];
uniform vec4 struck = vec4(0.0);
varying vec2 world;
varying vec4 tint;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	tint = COLOR;
}
bool cut_off(vec2 p) {
	for (int b = 0; b < n; b++) {
		bool within = true;
		for (int k = 0; k < 6; k++) {
			vec2 a = pts[b * 6 + k];
			vec2 e = pts[b * 6 + (k + 1) % 6] - a;
			vec2 q = p - a;
			if (e.x * q.y - e.y * q.x < 0.0) {
				within = false;
				break;
			}
		}
		if (within) {
			return true;
		}
	}
	return false;
}
"""
const PLAIN := """
uniform sampler2D ink : filter_nearest, repeat_disable;
void fragment() {
	if (cut_off(world)) {
		discard;
	}
	vec4 c = texelFetch(ink, ivec2(int(texture(TEXTURE, UV).r * 255.0 + 0.5), 0), 0) * tint;
	COLOR = vec4(mix(c.rgb, struck.rgb, struck.a), c.a);
}
"""
static var _shaders := {}
static var _flats := {}


## A material of theirs by its shader's own part, its list of colours `inks` (a picture 256 across).
static func ink(inks: Texture2D, own := PLAIN) -> ShaderMaterial:
	if not _shaders.has(own):
		_shaders[own] = Shader.new()
		_shaders[own].code = HEAD + own
	var M := ShaderMaterial.new()
	M.shader = _shaders[own]
	M.set_shader_parameter("ink", inks)
	M.set_meta("clips", true)
	return M


## Whether what `s` shows now are such numbers: the eight's, the desert's and the city's folk's (dunefolk/ink.gd).
## (One that only leaves out what is behind raised ground, `clips`, and has no `struck` in its shader, knows nothing of a word's tint: the Warden's, the
## Headsman's and others' of the prison's line, the giant Amalgamation's: those go by numbered.gd. The shader itself says it: nobody need be marked.)
static var _knows := {}
static func listed(s) -> bool:
	if s == null or s.material == null:
		return false
	if s.material.has_meta("figure") or s.material.has_meta("listed"):
		return true
	if not s.material.has_meta("clips"):
		return false
	var sh: Shader = s.material.shader
	if not _knows.has(sh):
		_knows[sh] = sh != null and sh.code.contains("uniform vec4 struck")
	return _knows[sh]


## One flat colour over the picture `s` shows (fx_figures.gd: burning, chilled, poisoned): on each dot as much as there is of it in its list of colours,
## or a coloured box lies there. One a list.
static func flat(s) -> ShaderMaterial:
	var inks: Texture2D = s.material.get_shader_parameter("pal" if s.material.has_meta("figure") else "ink")
	if not _flats.has(inks):
		var M := ShaderMaterial.new()
		if _flats.is_empty():
			M.shader = Shader.new()
			M.shader.code = "shader_type canvas_item;\nuniform sampler2D ink : filter_nearest;\nuniform float part = 1.0;\nvarying vec4 tint;\nvoid vertex() { tint = COLOR; }\nvoid fragment() { vec4 t = texture(TEXTURE, UV); COLOR = vec4(tint.rgb, part * tint.a * t.a * texelFetch(ink, ivec2(int(t.r * 255.0 + 0.5), 0), 0).a); }"
		else:
			M.shader = _flats.values()[0].shader
		M.set_shader_parameter("ink", inks)
		# (the Prince of the new fight, prince_fight_show.gd: a third of it, or his black and his white-gold are mud under it)
		M.set_shader_parameter("part", 0.3 if s.material.has_meta("pf") else 1.0)
		M.set_meta("looks_up", true)
		_flats[inks] = M
	return _flats[inks]


## A word's tint on it, null none (fx_words7.gd look_on): laid on by its own look-up; that put aside, its places would be shown for colours.
static func strike(s: Sprite2D, tint) -> void:
	if s.material.has_meta("figure"):
		if tint != null:
			DesertInk.tinted(s, Color(tint[0], tint[1]))
	else:
		s.material.set_shader_parameter("struck", Color(tint[0], tint[1]) if tint != null else Color(0, 0, 0, 0))


## What of it falls inside the blocks `pts` not drawn (hide_clip.gd apply); false: not one of these.
static func clipped(s: CanvasItem, pts: PackedVector2Array) -> bool:
	if not listed(s):
		return false
	if s.material.has_meta("figure"):
		DesertInk.clipped(s, pts)
		return true
	var most := pts.duplicate()
	most.resize(48)
	s.material.set_shader_parameter("pts", most)
	s.material.set_shader_parameter("n", mini(pts.size() / 6, 8))
	return true


## The picture `s` shows, in its own colours, for what cuts a body in two (fx_words7.gd _cut_show).
static func picture(s: Sprite2D) -> Image:
	var tex: Texture2D = s.texture
	var img: Image
	if tex is AtlasTexture:
		var all: Image = tex.atlas.get_image()
		if all.is_compressed():
			all.decompress()
		img = all.get_region(Rect2i(tex.region))
	else:
		img = tex.get_image()
		if img.is_compressed():
			img.decompress()
	if s.material.has_meta("figure"):
		return DesertInk.in_colour(img, s.material)
	# (a live picture has the place in its red, and more in its green and blue: act3/moth_anew_rig.gd)
	img.convert(Image.FORMAT_L8 if img.get_format() == Image.FORMAT_L8 or not s.material.has_meta("moth") else Image.FORMAT_R8)
	var inks: Image = (s.material.get_shader_parameter("ink") as Texture2D).get_image()
	if inks.is_compressed():
		inks.decompress()
	var row := int(s.material.get_shader_parameter("row")) if s.material.get_shader_parameter("row") != null else 0
	var of: Array[Color] = []
	for i in inks.get_width():
		of.append(inks.get_pixel(i, row))
	var out := Image.create_empty(img.get_width(), img.get_height(), false, Image.FORMAT_RGBA8)
	var d := img.get_data()
	var w := img.get_width()
	for i in d.size():
		if d[i] > 0:
			out.set_pixel(i % w, i / w, of[d[i]])
	return out
