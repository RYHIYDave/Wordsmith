## THE DAILY FLOOR: one floor a day, the same for every player, with a ready-made hero, one try, against the clock. Everything of it
## that needs no internet. What is here: the day, the list of days, the day's own file. The rest, each in its own file beside this:
##   daily_run.gd    the try itself: the day's hero put on his floor, the clock, the fall, the end, the app closed in the middle
##   daily_panel.gd  the panels: the day's (its words moved about), the closed day's, the end
##   day_stone.gd    THE DAY STONE in the town's square, its light and its seals
##   DAILY: OFF; `--daily=1` for a run. It works only with RUN on (one_run.gd): `--run=1 --daily=1`.
## THE DAY turns at one moment all over the world, TURN_HOUR UTC. Its number and its seed come from that alone.
## THE LIST, assets/daily/days.json, is data: a new list is a new file, nothing here changes (tools/daily_days.py writes it; what a day
## holds is said there). It goes round when it is through.
## THE DEAL: main.gd lays the floor by the visit's number (`visit`: its laying, its packs, their kinds and words, the boss's words, the
## chained rare); that number is the day's seed. What is dealt while he plays (the Hush's kinds, bells.gd) goes by `die`: a number of
## the day's own for each place in the order, never the game's running dice. The heroes he owns do not touch it (class_words.gd `forced`).
## ITS OWN FILE, FILE: the days' times, the try under way, the words as he laid them. The save is never written, nor read into the try.
## NO NETWORK: SEND is what a board of times would be sent, written as a try ends and read by nobody.
extends RefCounted

const OneRun := preload("res://scripts/one_run.gd")
const Save := preload("res://scripts/save.gd")
const Words := preload("res://scripts/words.gd")

## THE SWITCH.
static var DAILY := false

# --- NOT DECIDED YET, a constant each ---
## The day's words may be moved about on the moves before the start.
const WORDS_MAY_MOVE := true
## After the try it is closed till the next day (false: the day may be tried again; the last try stands).
const CLOSED_AFTER_TRY := true
## What a day leaves is a seal on the stone and nothing else (nothing else is built).
const SEALS_ONLY := true
## What rising again adds to his time, seconds.
const RISE_ADDS := 1800.0

## The day turns at this hour, UTC; a try begun before it turned counts for GRACE seconds after.
const TURN_HOUR := 7
const GRACE := 3600.0
## (day 1: the days since 1970 of the day it began)
const FIRST := 20810
const DAY := 86400.0

const LIST := "res://assets/daily/days.json"
## (with a hero's switch on, what of a day is another: by the switch, by the day's number: tools/daily_days.py)
const WITH := "res://assets/daily/days_with.json"
## (THE TEST PAGE, test_page.gd: with any of its rows on, in a folder of its own)
static var FILE: String = preload("res://scripts/test_page.gd").folder() + "daily.json"
static var SEND: String = preload("res://scripts/test_page.gd").folder() + "daily_send.json"

static var _list = null
static var _with = null
static var _book = null
## (the checks': seconds the clock on the wall is put on by)
static var now_add := 0.0


## (one_run.gd begin, once RUN is known)
static func begin(main) -> void:
	if main._arg("daily") != "":
		DAILY = main._arg("daily") == "1"


static func on() -> bool:
	return DAILY and OneRun.RUN


# --- the day ---

## The world's clock: seconds since 1970, UTC (`--now=` for the checks).
static func now() -> float:
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--now="):
			return float(a.split("=", true, 1)[1]) + now_add
	return Time.get_unix_time_from_system() + now_add


static func today() -> int:
	return floori((now() - TURN_HOUR * 3600.0) / DAY) - FIRST + 1


## When day `n` begins.
static func begins(n: int) -> float:
	return (n - 1 + FIRST) * DAY + TURN_HOUR * 3600.0


static func seed_of(n: int) -> int:
	return hash("the daily floor, day %d" % n) & 0x7fffffff


## A number of the day's own, 0 to 1: the `i`th of what `what` deals.
static func die(n: int, what: String, i: int) -> float:
	return float(hash("%s %d of %d" % [what, i, seed_of(n)]) & 0xffffff) / float(0x1000000)


## How long till the next floor: "9 h 12 min", "12 min".
static func till_next() -> String:
	var m := maxi(1, ceili((begins(today() + 1) - now()) / 60.0))
	return "%d h %d min" % [m / 60, m % 60] if m >= 60 else "%d min" % m


## 7:31; 1:04:09 from an hour on.
static func told(secs: float) -> String:
	var s := floori(secs + 0.0001)
	return "%d:%02d:%02d" % [s / 3600, s / 60 % 60, s % 60] if s >= 3600 else "%d:%02d" % [s / 60, s % 60]


# --- the list ---

static func list() -> Array:
	if _list == null:
		# (`--list=<file>`: another list for a run: tools/daily_tune.py)
		var at := LIST
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--list="):
				at = a.split("=", true, 1)[1]
		var d = JSON.parse_string(FileAccess.get_file_as_string(at)) if FileAccess.file_exists(at) else null
		_list = d["days"] if d is Dictionary and d.get("days") is Array else []
	return _list


## What day `n` is: {floor, name, level_name, laying, cls, level, idea, attrs, gear, front, behind, talents, picks}.
static func entry(n: int) -> Dictionary:
	var L := list()
	if L.is_empty():
		return {}
	var i := posmod(n - 1, L.size())
	var e: Dictionary = L[i]
	for k in switched():
		var o = with()[k].get(str(i + 1)) if with().has(k) else null
		if o is Dictionary:
			e = e.duplicate()
			e.merge(o, true)
	return e


## THE HEROES' SWITCHES that change a day: the Demon in the Warlock's place (heroes/demon.gd), the Tinkerer's turrets. A list given by
## `--list=` is taken as it is.
static func switched() -> Array:
	var out: Array = []
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--list="):
			return out
	if preload("res://scripts/heroes/demon.gd").on():
		# (his name and his moves in the game's tables, before he has ever been played: the day's panel asks for them)
		preload("res://scripts/heroes/demon.gd").install()
		out.append("demonhero")
	if preload("res://scripts/heroes/tinkerer_turrets.gd").TINK_TURRETS:
		out.append("tinkturrets")
	return out


static func with() -> Dictionary:
	if _with == null:
		var d = JSON.parse_string(FileAccess.get_file_as_string(WITH)) if FileAccess.file_exists(WITH) else null
		_with = d if d is Dictionary else {}
	return _with


## What the day was dealt from, as a mark: the list, and with a switch on what it changes.
static func mark() -> String:
	var t := FileAccess.get_file_as_string(LIST)
	var sw := switched()
	return "%08x" % hash(t if sw.is_empty() else t + FileAccess.get_file_as_string(WITH) + str(sw))


static func hero_name(e: Dictionary) -> String:
	return str(Words.data()["classes"][str(e["cls"])]["name"])


## The day's words as the list lays them, or as he has laid them for that day: {front, behind, words (those not on a move)}.
static func laid(n: int) -> Dictionary:
	var b := book()
	if b.get("set") is Dictionary and int(b["set"].get("n", 0)) == n and WORDS_MAY_MOVE:
		return b["set"]
	var e := entry(n)
	return {"n": n, "front": e["front"].duplicate(true), "behind": e["behind"].duplicate(true), "words": {}}


## The day's hero as a run to be put back (save.gd restore_run), on his floor, its deal the day's.
static func run_of(n: int) -> Dictionary:
	var e := entry(n)
	var w := laid(n)
	var d := int(e["floor"])
	return {"cls": e["cls"], "mode": "normal", "level": int(e["level"]), "xp": 0, "points": 0, "attrs": e["attrs"].duplicate(), "gear": e["gear"].duplicate(true),
		"bag": [], "words": w["words"].duplicate(), "front": w["front"].duplicate(true), "behind": w["behind"].duplicate(true),
		"talents": e["talents"].duplicate(), "picks": e.get("picks", {}).duplicate(), "gold": 0, "depth": d, "cleared": d - 1, "way": d, "ring": true,
		"asked": true, "body": true, "caved": true, "meld": "open", "furnace": "done", "meldTaught": true, "burnTut": "done", "oneLife": true, "walked": 1000,
		"guide": {"met": true, "low": true, "quick": true, "slow": true, "evade": true, "flask": true}, "toldCarrier": true, "chainedTold": true,
		"b5Mended": true, "seed": seed_of(n), "visit": {"place": "floor%d" % d, "seed": seed_of(n), "layout": str(e["laying"])}}


# --- its own file ---

static func book() -> Dictionary:
	if _book == null:
		_book = {}
		for p in [FILE, FILE + ".new"]:
			if FileAccess.file_exists(p):
				var d = JSON.parse_string(FileAccess.get_file_as_string(p))
				if d is Dictionary and int(d.get("v", 0)) == 1:
					_book = d
					break
		if not _book.get("days") is Dictionary:
			_book["days"] = {}
		_book["v"] = 1
	return _book


## Written beside itself first, then put in its place: stopped anywhere, one of the two can be read.
static func write() -> bool:
	return _put(FILE, JSON.stringify(book()))


static func _put(path: String, text: String) -> bool:
	var f := FileAccess.open(path + ".new", FileAccess.WRITE)
	if f == null:
		return false
	f.store_string(text)
	var ok := f.get_error() == OK
	f.close()
	if not ok:
		return false
	if FileAccess.file_exists(path):
		DirAccess.remove_absolute(path)
	return DirAccess.rename_absolute(path + ".new", path) == OK


## Whether it is there for him: floor 1 beaten once, by any hero of his (kept from then on, whatever becomes of the hero).
static func open_to(main) -> bool:
	if not on() or list().is_empty():
		return false
	if book().get("open", false) == true:
		return true
	var beaten := false
	if main.trial == 0 and not main.practice:
		for r in [main._restored] + Save.others.values():
			beaten = beaten or (r is Dictionary and int(r.get("cleared", 0)) >= 1)
		beaten = beaten or int(main.loot.cleared) >= 1
	if beaten:
		book()["open"] = true
		write()
	return beaten


## The try he is in the middle of, {} none. One left lying past its day and the hour after is over, without a time.
static func held() -> Dictionary:
	var r = book().get("run")
	if not r is Dictionary or r.is_empty():
		return {}
	if now() < begins(int(r["n"]) + 1) + GRACE:
		return r
	book().erase("run")
	if not book()["days"].has(str(int(r["n"]))):
		book()["days"][str(int(r["n"]))] = {"home": false, "late": true}
	write()
	return {}


## The day a panel or the stone is about: the one he is in the middle of, else today.
static func shown() -> int:
	var r := held()
	return int(r["n"]) if not r.is_empty() else today()


## "open", "half" (in the middle of it) or "done".
static func state(n: int) -> String:
	if not held().is_empty() and int(held()["n"]) == n:
		return "half"
	return "done" if CLOSED_AFTER_TRY and book()["days"].has(str(n)) else "open"


static func result(n: int) -> Dictionary:
	var r = book()["days"].get(str(n))
	return r if r is Dictionary else {}


## The try over: its time kept, and what a board of times would be sent.
static func over(n: int, r: Dictionary) -> void:
	book().erase("run")
	book().erase("set")
	book()["days"][str(n)] = r
	if not book().has("me"):
		var id := ""
		for i in 16:
			id += "0123456789abcdef"[randi() % 16]
		book()["me"] = id
	write()
	if r.get("home", false):
		_put(SEND, JSON.stringify({"day": n, "ms": int(r["ms"]), "clean": r["clean"], "data": mark(), "who": book()["me"]}))


## The seals the stone wears: of the last `most` days, oldest first: 0 none, 1 a seal, 2 a clean day's.
static func seals(most: int) -> Array:
	var out: Array = []
	for n in range(today() - most + 1, today() + 1):
		var r := result(n)
		out.append(0 if not r.get("home", false) else 2 if r.get("clean", false) else 1)
	return out
