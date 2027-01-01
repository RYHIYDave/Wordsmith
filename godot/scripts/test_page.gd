## THE TEST PAGE: the new things switched on and off by a tester himself, on the phone, without a computer.
##   THE SWITCH: TEST_PAGE, OFF since 26 Dec 2026: what stood in its rows is the game's own way (everything_on.gd), and its heroes have come over (save_over.gd). Off, none of
##     this is there and none of its files is ever read. `--testpage=1` for a run with it, where the test switches are open (test_switches.gd).
##   WHO SEES IT: the practice room is everyone's, so it is no gate. What keeps LEVEL SELECT and BOSSES from ordinary players is the hidden
##     page (diag_page.gd: PAUSE, the word Paused tapped five times; or About's VERSION, five times), and that is the gate here too: with
##     TEST_PAGE on it has one more button, NEW THINGS, which marks this phone as a tester's (MARK) and takes him to the practice room.
##     Only on a phone so marked does THE BOARD stand there (test_board.gd), and it opens THE PAGE (test_page_panel.gd).
##   WHAT IT DOES: the rows chosen go into FILE. As the game starts, before anything else asks for a flag (test_switches.gd args), it is
##     read, and the rows' flags count as if they had been given on the command line. A flag given there goes before one of these. The
##     file holds the rows' ids, never flags: only what stands in ROWS can be turned on by it.
##   HIS REAL HEROES ARE SAFE: with any row on, the game keeps its saves in FOLDER (save.gd PATH, daily/daily.gd FILE) and never opens the real
##     ones to write; with every row off it is at the real ones again, which nobody has touched. The title says TEST in a corner. What is
##     bought and the phone's own settings (sound, thumbs) are the same in both. "BRING A HERO OVER" copies a real hero into the test
##     saves: the real file is only read.
##   IF THE GAME CANNOT START with what was chosen, twice running, every row is off again at the third start (`starts`; `settled`).
##
## HOW TO ADD A ROW: one line in ROWS, nothing else anywhere. [id, name, one sentence, [flags], [script, switch]]:
##   id     a short word of its own, never used twice and never changed (it is what the file keeps)
##   name   what a player would call it, up to about 30 letters
##   the sentence   what he will see, up to about 65 letters: it has one line on a phone
##   flags  as on the command line without the dashes, "newfloors=1"; every one must be read in main.gd (or through test_switches.gd)
##          and must be OFF in the code, or OFF here does not mean off. No `only=`, `shots=`, `place=`, `cls=`: those are for checks.
##   the switch   the script under res://scripts/ and the static var in it that is the row's (its first, if it has several). A BUILD THAT DOES
##          NOT HAVE IT DOES NOT SHOW THE ROW, so a row may stand here before its parts have come in.
##   what else it needs (left out: nothing)   [ids]: rows that come on with it, and the page says so; one of them turned off turns it off too
## "all" is no row of its own: it turns every other on, or off (`with_all`).
## The list scrolls under the finger, however many there are. Then: `--only=testpage` (check_test_page.gd).
extends RefCounted

## THE SWITCH.
static var TEST_PAGE := false

const ROWS := [
	["all", "Everything new", "One press turns on all of it, another turns it all off.", [], ["test_page.gd", "TEST_PAGE"]],
	["run", "The new way to play", "The portal to random floors, one life, the floor of the day.", ["run=1", "portalrun=1"], ["one_run.gd", "RUN"]],
	# (it comes on with the row over it, test_page_panel.gd; off beside it, the runs have today's few monsters: `flags`)
	["crowds", "Crowds", "Very many small enemies. The phone decides how many.", ["hordes=1"], ["horde.gd", "HORDES"]],
	["swipehold", "Swipe rolls, hold it for more", "Swipe rolls, swipe and hold is the big move.", ["swipeholdall=1", "heroedge=1", "crowdblows=1"], ["aimed.gd", "SWIPE_HOLD_ALL"]],
	# (THE HEROES' ROWS, docs/audit/2026-12-24/briefs/join-heroes.md: the six of today with all that is new on them; each row alone, any two, or all)
	["paint", "New paint and new blows", "The six heroes you know, painted anew, with new blows.",
		["warrioranew=1", "warriormoves=1", "paintedmoves=1", "rangeranew=1", "animalsanew=1", "mageanew=1", "brawleranew=1", "tinkereranew=1", "tinkturrets=1", "tinkdragons=1", "demonhero=1", "heroglowbehind=1",
		"swipetrue=1", "cardstrue=1", "talentstrue=1", "heroedge=1", "crowdblows=1"], ["warrior_anew.gd", "ON"]],
	["heroes6", "The new heroes", "Six of them, all open: pick one under NEW GAME.", ["heroes6=1", "heroes6open=1", "necronew=1", "heroedge=1", "crowdblows=1"], ["heroes/six.gd", "HEROES6"]],
	["melds", "New attacks and melds", "Fire, ice, lightning, poison and the melds look new.", ["swipetrue=1", "fireanew=1"], ["attack_kit.gd", "ON"]],
	["floors", "The new floors", "All twenty floors and the last hall painted anew.", ["placesanew=all"], ["places_anew.gd", "ON"]],
	["town", "The new town", "The first town and its people painted anew.", ["townanew=1"], ["town_anew.gd", "TOWN_ANEW"]],
	["items", "The new item pictures", "Everything in the bag and on the ground drawn anew.", ["itemsanew=1"], ["items_anew.gd", "ON"]],
	["title", "The new title screen", "The wheel, the hall behind it, and the way into the game.", ["titleanew=1"], ["title_anew.gd", "PIC"]],
	["menus", "The new menus", "Every page and button in its new look.", ["menusanew=1"], ["slate.gd", "ON"], ["items"]],
	# (with them the signs that warn of their blows in place of red shapes, up close and from far, and how they answer one who keeps away: room_signs.gd, boss_signs.gd, from_far.gd)
	["fights", "The new boss fights", "The finished ones. Every other boss is as today.", ["newfights=done", "roomsigns=1", "farsigns=1", "fromfar=1"], ["anew.gd", "NEW_FIGHTS"]],
	# (dealt with the other levels of the portal's: portal_run.gd CARDS "tusk"; without the portal it stands in floor 9's place)
	["jungle", "The trolls' jungle", "A floor of its own: river, high grass, a stair, the Chieftain.", ["chiefjungle=1"], ["jungle/troll_city.gd", "ON"], ["run", "crowds"]],
	# (its card: portal_run.gd CARDS "mooring", a late one; without the portal it stands in floor 3's place)
	["shore", "The Last Mooring", "A floor of its own: a shore of wrecks, the Chained One.", ["chainedshore=1", "lastmooring=1"], ["shore/ship_shore.gd", "SHORE"], ["run", "crowds"]],
	["monsters", "The new monsters", "The small ones of the prison, mountain, city and palace.",
		["deadanew=1", "cultanew=1", "mountainsmall=1", "golemhurl=1", "mountaintwo=1", "golemright=1", "dancersanew=1", "citysmall=1", "citytwo=1", "palacesmall=1", "palaceguards=1", "smalltrolls=1"], ["city_small.gd", "CITY_SMALL_ANEW"]],
]

const HOME := "user://"
const FOLDER := "user://test/"
const FILE := "user://test/on.json"
const MARK := "user://test/tester"

static var _gate = null
static var _rows = null
static var _on = null


## The rows this build has the parts for. Asked once the game is up, never while the flags are first read (it opens the scripts).
static func rows() -> Array:
	if _rows == null:
		_rows = ROWS.filter(func(r): return _is_here(r) and load("res://scripts/" + r[4][0]).get(r[4][1]) != null)
	return _rows


## (as the game starts, before any script of it may be opened: whether the file is there at all)
static func _is_here(r: Array) -> bool:
	return ResourceLoader.exists("res://scripts/" + r[4][0])


static func gate() -> bool:
	# (THE SHOPS' VERSION has no test page, whatever a former tester's phone still holds: release.gd)
	if preload("res://scripts/release.gd").on():
		return false
	if _gate == null:
		_gate = TEST_PAGE
		if preload("res://scripts/test_switches.gd").open():
			for a in OS.get_cmdline_user_args():
				if a.begins_with("--testpage="):
					_gate = a == "--testpage=1"
	return bool(_gate)


## The ids of the rows this start of the game plays with; none without the gate. Worked out once, as the game starts.
static func chosen() -> Array:
	if _on == null:
		_on = []
		if gate() and FileAccess.file_exists(FILE):
			var d := _read()
			_on = d["rows"]
			if not _on.is_empty():
				var starts := int(d["starts"])
				if starts >= 2:
					# (twice it never got as far as the start screen: all off, and he is at his own heroes again)
					_on = []
					keep([])
				else:
					_put(d["rows"], starts + 1)
	return _on


## Whether anything new is on in this start of the game: it plays with the test saves.
static func on() -> bool:
	return not chosen().is_empty()


## The flags of the rows on, as they would stand on the command line.
static func flags() -> PackedStringArray:
	var out := PackedStringArray()
	for r in ROWS:
		if chosen().has(r[0]):
			for f in r[3]:
				out.append("--" + str(f))
	# (the new way to play has the crowds with it, one_run.gd: with their own row off, without)
	if chosen().has("run") and not chosen().has("crowds"):
		out.append("--hordes=0")
	return out


## Where the game keeps what it saves.
static func folder() -> String:
	return FOLDER if on() else HOME


## (main.gd, the game laid out and up) It starts with these.
static func settled() -> void:
	if on():
		_put(chosen(), 0)


## What the next start will play with, as the file has it now.
static func kept() -> Array:
	return _read()["rows"] if gate() and FileAccess.file_exists(FILE) else []


static func keep(rows: Array) -> bool:
	return _put(rows().map(func(r): return r[0]).filter(func(id): return rows.has(id)), 0)


static func _read() -> Dictionary:
	var d = JSON.parse_string(FileAccess.get_file_as_string(FILE))
	var rows: Array = []
	if d is Dictionary and d.get("rows") is Array:
		for r in ROWS:
			if (d["rows"] as Array).has(r[0]) and _is_here(r):
				rows.append(r[0])
	return {"rows": rows, "starts": int(d.get("starts", 0)) if d is Dictionary else 0}


static func _put(rows: Array, starts: int) -> bool:
	return _write(FILE, JSON.stringify({"rows": rows, "starts": starts}))


static func _write(path: String, text: String) -> bool:
	DirAccess.make_dir_recursive_absolute(FOLDER)
	var f := FileAccess.open(path, FileAccess.WRITE)
	if f == null:
		return false
	f.store_string(text)
	return f.get_error() == OK


# --- rows that go together ---

## The name of the row `id`.
static func name_of(id: String) -> String:
	for r in ROWS:
		if r[0] == id:
			return r[1]
	return id


## `on` with the row `id` pressed: [the rows on now, what else changed with it: ids]. What needs another turns it on; what another needs, turned off,
## takes that one with it. "all" stands on while every other row does.
static func pressed(on_: Array, id: String) -> Array:
	var every: Array = rows().map(func(r): return r[0])
	if id == "all":
		return [[] if on_.has("all") else every, []]
	var out := on_.filter(func(q): return q != "all")
	var also: Array = []
	if out.has(id):
		out.erase(id)
		for r in rows():
			if r.size() > 5 and r[5].has(id) and out.has(r[0]):
				out.erase(r[0])
				also.append(r[0])
	else:
		out.append(id)
		for r in rows():
			if r[0] == id and r.size() > 5:
				for q in r[5]:
					if not out.has(q):
						out.append(q)
						also.append(q)
		# (the crowds come on with the new way to play; their own row turns them off again)
		if id == "run" and not out.has("crowds"):
			out.append("crowds")
	if every.all(func(q): return q == "all" or out.has(q)):
		out.append("all")
	return [out, also]


# --- whose phone it is ---

static func tester() -> bool:
	return gate() and FileAccess.file_exists(MARK)


static func mark_tester() -> void:
	if gate() and not tester():
		_write(MARK, "1")


# --- a hero brought over ---

const SAVE := "wordsmith_save.json"


## A save read and left alone: the file itself, or, where it is missing or broken, what the game would take in its place.
static func _save_in(dir: String) -> Dictionary:
	for end in ["", ".new", ".bak"]:
		var p := dir + SAVE + str(end)
		if FileAccess.file_exists(p):
			var d = JSON.parse_string(FileAccess.get_file_as_string(p))
			if d is Dictionary and int(d.get("v", 0)) == 1:
				return d
	return {}


## His real heroes: class -> his run.
static func real_heroes() -> Dictionary:
	var d := _save_in(HOME)
	var out := {}
	if d.get("heroes") is Dictionary:
		for c in d["heroes"]:
			if d["heroes"][c] is Dictionary:
				out[str(c)] = d["heroes"][c]
	if d.get("run") is Dictionary:
		out[str(d["run"].get("cls", "warrior"))] = d["run"]
	return out


## A COPY of the real hero of class `c` put into the test saves, in place of any test hero of that class; the other test heroes, their
## stash and their Lexicon as they are. With no test save yet, the real stash and Lexicon are copied with him.
## Only while the game saves nothing of its own (the practice room): what it has in mind would go over it.
static func bring(c: String) -> bool:
	var run = real_heroes().get(c)
	if not run is Dictionary:
		return false
	var d := _save_in(FOLDER)
	if d.is_empty():
		d = {"v": 1, "run": null, "meta": (_save_in(HOME).get("meta", {}) as Dictionary).duplicate(true)}
	var others: Dictionary = d["heroes"] if d.get("heroes") is Dictionary else {}
	if d.get("run") is Dictionary and str(d["run"].get("cls", "")) != c:
		others[str(d["run"].get("cls", ""))] = d["run"]
	others.erase(c)
	d["run"] = run.duplicate(true)
	d.erase("heroes")
	if not others.is_empty():
		d["heroes"] = others
	var text := JSON.stringify(d)
	# (beside it first, then in its place: stopped anywhere, one of the two can be read)
	var p := FOLDER + SAVE
	if not _write(p + ".new", text) or FileAccess.get_file_as_string(p + ".new") != text:
		return false
	if FileAccess.file_exists(p):
		DirAccess.remove_absolute(p)
	return DirAccess.rename_absolute(p + ".new", p) == OK


# --- the game begun anew ---

## Whether the game can close and open itself here: on a computer it can; no phone lets an app do it.
static func can_restart() -> bool:
	return not OS.has_feature("mobile") and not OS.has_feature("web")


static func restart(main) -> void:
	OS.set_restart_on_exit(true, OS.get_cmdline_args() + (PackedStringArray(["--"]) + OS.get_cmdline_user_args() if not OS.get_cmdline_user_args().is_empty() else PackedStringArray()))
	main.get_tree().quit()
