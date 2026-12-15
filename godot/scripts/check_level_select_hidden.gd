## LEVEL SELECT HIDDEN AT LAUNCH, ITS CHECK (title.gd LEVEL_SELECT_HIDDEN; diag_page.gd level_select): `--only=levelselecthidden
## --shots=<dir>` (pictures at `--phone=1266x585 --touch=1`). The game's begin-again held off, so that the check goes on: the test
## hero a pick would begin is read from what it asks for (main.gd new_hero). A line a case, OK or WRONG; LEVELSELECT: N checks, M wrong.
##   off: OPTIONS offers LEVEL SELECT; floor 6, the Ranger: the test hero for floor 6; the hidden page has no LEVEL SELECT;
##   on, on the start screen: OPTIONS without it; the hidden page (by About) with it, which opens the same floors' page and begins
##     the same test hero;
##   on, in play (A SAVE EACH on: the Warrior in play, the Warlock saved): pause, "Paused" tapped five times, LEVEL SELECT: the hero
##     in play saved first, the start screen up on the floors' page, the pause panel closed; the test hero picked begins as from
##     OPTIONS, and the save is not touched by it: the Warrior's run and the Warlock's as they were.
## Pictured: a_options_without_level_select, b_hidden_page_with_level_select (from the pause panel).
extends RefCounted

const Title := preload("res://scripts/title.gd")
const DP := preload("res://scripts/diag_page.gd")
const Save := preload("res://scripts/save.gd")
var M
var n := 0
var bad: Array = []
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("LEVELSELECT %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _ids(ts) -> Array:
	return ts._items().map(func(m): return m[0])


func _press_item(ts, id: String) -> void:
	var items: Array = ts._items()
	var L: Dictionary = ts.layout()
	for i in items.size():
		if items[i][0] == id:
			ts.press_at((L["rects"][i] as Rect2).get_center())
			await _frames(3)
			return


## From the floors' page: floor 6, the Ranger, CONFIRM; what the game would begin again with.
func _test_hero(ts) -> Dictionary:
	var L: Dictionary = ts._floors_layout()
	ts.press_at((L["floors"][5][1] as Rect2).get_center())
	await M._wait(0.4)
	var cc = ts.cards
	if cc == null:
		return {}
	cc.pointer = Vector2(-50, -50)
	var CL: Dictionary = cc._layout()
	cc.press_at((CL["cards"][(cc.K["order"] as Array).find("ranger")] as Rect2).get_center())
	await _frames(3)
	cc.press_at((CL["confirm"] as Rect2).get_center())
	var t := 0.0
	while M.new_hero.is_empty() and t < 5.0:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	var got: Dictionary = M.new_hero.duplicate()
	M.new_hero = {}
	return got


func run(main, _h, d: String) -> void:
	M = main
	dir = d
	M._beginning_again = true
	var was: bool = Title.LEVEL_SELECT_HIDDEN
	# --- off ---
	Title.LEVEL_SELECT_HIDDEN = false
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await M._wait(0.8)
	await _press_item(ts, "options")
	_line(_ids(ts).has("floors"), "off: OPTIONS offers LEVEL SELECT (%s)" % ", ".join(ts._items().map(func(m): return m[1])))
	ts.page = "diag"
	await _frames(3)
	_line(not DP.layout(ts).has("ls"), "off: the hidden page has no LEVEL SELECT")
	ts.page = "options"
	await _press_item(ts, "floors")
	var off_hero := await _test_hero(ts)
	_line(off_hero.get("cls") == "ranger" and int(off_hero.get("trial", 0)) == 6, "off: floor 6, the Ranger: the test hero for floor 6 (%s)" % off_hero)
	M._title_down()
	# --- on, the start screen ---
	Title.LEVEL_SELECT_HIDDEN = true
	ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await M._wait(0.8)
	await _press_item(ts, "options")
	await M._wait(0.3)
	if dir != "":
		await M._snap("%s/a_options_without_level_select.png" % dir)
	_line(not _ids(ts).has("floors") and _ids(ts).has("practice") and _ids(ts).has("back"), "on: OPTIONS without LEVEL SELECT (%s)" % ", ".join(ts._items().map(func(m): return m[1])))
	ts.page = "diag"
	await _frames(3)
	var L: Dictionary = DP.layout(ts)
	_line(L.has("ls"), "on: the hidden page has LEVEL SELECT (%s)" % [L.get("ls")])
	DP.press(ts, (L["ls"] as Rect2).get_center())
	await _frames(3)
	_line(ts.page == "floors", "on: its LEVEL SELECT opens the same floors' page (page %s)" % ts.page)
	var on_hero := await _test_hero(ts)
	_line(on_hero == off_hero, "on: floor 6, the Ranger: the same test hero (%s)" % on_hero)
	M._title_down()
	# --- on, in play, a save each ---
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
	M._restored = JSON.parse_string(JSON.stringify(Save.run_of(M)))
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
	_line(host != null, "in play: pause, \"Paused\" tapped five times: the hidden page over the paused game")
	if host == null:
		_end(was)
		return
	if dir != "":
		await M._snap("%s/b_hidden_page_with_level_select.png" % dir)
	var Lh: Dictionary = DP.layout(host)
	var before := FileAccess.get_file_as_string(Save.PATH)
	DP.press(host, (Lh["ls"] as Rect2).get_center())
	# (half a second on: the game still held behind the start screen, not let go by the pause panel closed under it)
	await _frames(15)
	var f1: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(Save.PATH))
	ts = M._title.get_child(0) if M._title != null else null
	_line(ts != null and ts.page == "floors" and mini.open == "" and M.get_tree().paused and f1["run"]["cls"] == "warrior" and (f1.get("heroes", {}) as Dictionary).has("warlock"),
		"its LEVEL SELECT: the Warrior saved as he stands (run %s, the Warlock kept), the pause panel closed, the start screen up on the floors' page (%s)" % [f1["run"]["cls"], ts.page if ts != null else "none"])
	var saved := FileAccess.get_file_as_string(Save.PATH)
	var play_hero := await _test_hero(ts)
	var after := FileAccess.get_file_as_string(Save.PATH)
	_line(play_hero == off_hero and after == saved and JSON.parse_string(after)["heroes"]["warlock"] == JSON.parse_string(before)["heroes"]["warlock"],
		"in play: floor 6, the Ranger: the same test hero (%s); the save not touched by it, the Warrior's run and the Warlock's as they were" % play_hero)
	_end(was)


func _end(was: bool) -> void:
	for p in [Save.PATH, Save.NEW, Save.BAK]:
		if FileAccess.file_exists(p):
			DirAccess.remove_absolute(p)
	Title.LEVEL_SELECT_HIDDEN = was
	print("LEVELSELECT: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])
