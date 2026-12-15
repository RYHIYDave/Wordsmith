## THE BOSS DOOR FOR TESTERS ONLY, ITS CHECK (boss_door.gd BOSS_DOOR_TESTERS; diag_page.gd bosses): `--only=bossdoortesters
## --shots=<dir>` (pictures at `--phone=1266x585 --touch=1`). The switch is turned by the check itself (its static), off then on; the
## game begun again between the stages (static vars carry the check on). A line a case, OK or WRONG; BOSSDOORTESTERS: N checks, M wrong.
##   OFF: the start screen's hidden page has no BOSSES; the practice room has its door (as today).
##   ON, the start screen: the hidden page (by About) has BOSSES beside LEVEL SELECT; it opens the door's list over the start screen,
##     the game still held; BACK: the list closed, the hidden page there again, the game still held.
##   ON, in play (A SAVE EACH on: the Warrior in play, the Warlock saved): pause, "Paused" tapped five times, BOSSES: the hero in play
##     saved first (the Warrior's run, the Warlock kept), the page and the pause panel closed, the list over the held game (pictured);
##     the Warden picked: his fight, the door's own (a test hero, not saved); struck down: back in the practice room with the door's
##     line; the save file not touched from the press of BOSSES on.
##   ON, the practice room: no door (no node of it, no "E: Boss door" where it stood), the room itself as today (pictured).
## Pictured: a_practice_room_without_door, b_hidden_page_with_bosses, c_bosses_list_from_hidden_page.
extends RefCounted

const Door := preload("res://scripts/boss_door.gd")
const DP := preload("res://scripts/diag_page.gd")
const Save := preload("res://scripts/save.gd")
const Title := preload("res://scripts/title.gd")

static var stage := 0
static var n := 0
static var bad: Array = []
static var sig := ""
static var was_testers := false
static var was_ls := false

var M
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BOSSDOORTESTERS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _snap(name: String) -> void:
	if dir != "":
		await M._snap("%s/%s.png" % [dir, name])


static func _sig() -> String:
	return FileAccess.get_file_as_string(Save.PATH).md5_text() if FileAccess.file_exists(Save.PATH) else ""


func _list():
	if M.door_list == null or not is_instance_valid(M.door_list):
		return null
	return M.door_list.get_child(0)


## Any node of the door in the tree (its script boss_door.gd).
func _doors(nd: Node) -> int:
	var k := 1 if nd.get_script() == Door else 0
	for c in nd.get_children():
		k += _doors(c)
	return k


func _end() -> void:
	Door.BOSS_DOOR_TESTERS = was_testers
	Title.LEVEL_SELECT_HIDDEN = was_ls
	print("BOSSDOORTESTERS: %d checks, %d wrong" % [n, bad.size()])
	M.get_tree().quit()


func run(main, _h, d: String) -> void:
	M = main
	dir = d
	await _frames(5)
	match stage:
		0:
			await _start()
		1:
			await _room_off()
		2:
			await _fight()
		3:
			await _back()


func _start() -> void:
	was_testers = Door.BOSS_DOOR_TESTERS
	was_ls = Title.LEVEL_SELECT_HIDDEN
	# (LEVEL SELECT on the hidden page too, as both will be there at launch: title.gd LEVEL_SELECT_HIDDEN)
	Title.LEVEL_SELECT_HIDDEN = true
	# --- OFF ---
	Door.BOSS_DOOR_TESTERS = false
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await M._wait(0.6)
	ts.page = "diag"
	await _frames(3)
	_line(not DP.layout(ts).has("bd"), "off: the hidden page has no BOSSES (LEVEL SELECT %s)" % DP.layout(ts).has("ls"))
	M._title_down()
	# --- ON, the start screen ---
	Door.BOSS_DOOR_TESTERS = true
	ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await M._wait(0.6)
	ts.page = "diag"
	await _frames(3)
	var L: Dictionary = DP.layout(ts)
	var clear: bool = L.has("bd") and not (L["bd"] as Rect2).intersects(L["copy"]) and not (L["bd"] as Rect2).intersects(L["cap"]) and (not L.has("ls") or not (L["bd"] as Rect2).intersects(L["ls"])) and DP.drawn_bottom <= (L["bd"] as Rect2).position.y + 1.0
	_line(L.has("bd") and clear, "on: the hidden page (by About) has BOSSES %s, clear of LEVEL SELECT %s, FRAME CAP and COPY" % [L.get("bd"), L.get("ls")])
	DP.press(ts, (L["bd"] as Rect2).get_center())
	await _frames(3)
	var Ls = _list()
	var kinds: Array = Ls.layout()["buttons"].map(func(b): return str(b["kind"])) if Ls != null else []
	_line(Ls != null and M.door_list.layer > M._title.layer and M.get_tree().paused and kinds == Door.all().map(func(b): return str(b[0])),
		"on: its BOSSES opens the door's list over the start screen (layer %s over %s), %d bosses, the game held" % [M.door_list.layer if M.door_list != null else -1, M._title.layer, kinds.size()])
	if Ls != null:
		Ls.press_at((Ls.layout()["back"] as Rect2).get_center())
	await _frames(3)
	_line(M.door_list == null and M._title != null and ts.page == "diag" and M.get_tree().paused, "on: BACK: the list closed, the hidden page there again, the game still held behind the start screen")
	M._title_down()
	# --- ON, in play, a save each ---
	Save.SAVE_EACH = true
	M.saving = true
	for p in [Save.PATH, Save.NEW, Save.BAK]:
		if FileAccess.file_exists(p):
			DirAccess.remove_absolute(p)
	Save.others = {}
	Save.restore_run(M, M.trial_run("warlock", 4))
	M.set_class("warlock", false)
	var wl: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	Save.restore_run(M, M.trial_run("warrior", 3))
	M.set_class("warrior", false)
	Save.others = {"warlock": wl}
	Save.write(M)
	M.get_tree().paused = false
	await M._wait(0.5)
	var mini = M._mini
	mini.show_panel("pause")
	await _frames(4)
	for i in 5:
		DP.pause_tap(mini)
		await _frames(2)
	await M._wait(0.6)
	var host = DP.host
	_line(host != null and DP.layout(host).has("bd") and DP.layout(host).has("ls"), "in play: pause, \"Paused\" tapped five times: the hidden page, LEVEL SELECT and BOSSES on it")
	if host == null:
		_end()
		return
	await _snap("b_hidden_page_with_bosses")
	var Lh: Dictionary = DP.layout(host)
	DP.press(host, (Lh["bd"] as Rect2).get_center())
	# (half a second on: the game still held behind the list, not let go by the pause panel closed under it)
	await _frames(15)
	var f1: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(Save.PATH))
	var Lp = _list()
	_line(Lp != null and mini.open == "" and DP.host == null and M.get_tree().paused and f1["run"]["cls"] == "warrior" and (f1.get("heroes", {}) as Dictionary).has("warlock"),
		"its BOSSES: the Warrior saved as he stands (run %s, the Warlock kept %s), the page and the pause panel closed (page %s, panel \"%s\"), the list over the held game (%s, held %s)" % [f1["run"]["cls"], (f1.get("heroes", {}) as Dictionary).has("warlock"), "open" if DP.host != null else "closed", mini.open, Lp != null, M.get_tree().paused])
	if Lp == null:
		_end()
		return
	Lp.pointer = Vector2(-50, -50)
	await _frames(3)
	await _snap("c_bosses_list_from_hidden_page")
	sig = _sig()
	var b: Dictionary = {}
	for x in Lp.layout()["buttons"]:
		if str(x["kind"]) == "warden":
			b = x
	stage = 2
	Lp.press_at((b["r"] as Rect2).get_center())


func _fight() -> void:
	var F = M.boss_fight
	await M._wait(1.0)
	_line(F != null and F.kind == "warden" and M.place == Door.place_of("warden") and M.hero.cls == "warrior" and not M.saving and M.trial == Door.hero_floor("warden") and not M.practice,
		"the Warden picked there: his fight, the door's own (in %s, the hero a %s, test hero for floor %d, not saved: saving %s)" % [M.place, M.hero.cls, M.trial, M.saving])
	if F == null:
		_end()
		return
	var t := 0.0
	while not F.begun and t < 8.0:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	await M._wait(1.0)
	stage = 3
	await M._d_kill(F.targets[0])


func _back() -> void:
	var said := ""
	for m in M.loot.msgs:
		if str(m["text"]).begins_with("The Warden beaten in"):
			said = str(m["text"])
	_line(M.practice and M.place == "practice" and M.boss_fight == null and said != "", "struck down: back in the practice room, as from the door, told \"%s\"" % said)
	var f2: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(Save.PATH)) if FileAccess.file_exists(Save.PATH) else {}
	_line(_sig() == sig and str(f2.get("run", {}).get("cls", "")) == "warrior" and (f2.get("heroes", {}) as Dictionary).has("warlock"),
		"the save not touched by the fight: as at the press of BOSSES (the Warrior's run, the Warlock kept)")
	# --- ON, the practice room ---
	_line(M.practice_door == null and _doors(M) == 0, "on: the practice room has no door (no node of it)")
	# (pictured from where he comes in, as the door's own check pictures the room with it: check_boss_door.gd door.png)
	M.loot.taught = true
	M.hero.walked = 9999.0
	await M._wait(0.6)
	await _snap("a_practice_room_without_door")
	M.hero.world = Door.spot()
	await _frames(3)
	_line(str(M.prompt()[0]) != "E: Boss door", "on: where the door stood, nothing to use (E says \"%s\")" % M.prompt()[0])
	# --- OFF, the practice room ---
	Door.BOSS_DOOR_TESTERS = false
	M.new_hero = {"cls": "warrior", "practice": true}
	stage = 1
	M._begin_again()


func _room_off() -> void:
	await M._wait(0.5)
	_line(M.practice and M.practice_door != null and is_instance_valid(M.practice_door) and _doors(M) == 1, "off: the practice room has its door, as today")
	_end()
