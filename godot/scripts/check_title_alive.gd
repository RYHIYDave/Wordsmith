## THE CHECK OF THE LIVING START SCREEN (title_alive.gd, title_light.gd, the chalk of title_anew.gd), in the running game:
##   --only=titlealive --menusanew=1 --titleanew=1 --shots=<dir> --phone=1266x585 --touch=1 [--part=check|chalk|film]
##   check (or no part): the chalk counted, also when a hero is lost or begun anew, and kept in the save's meta; what it holds in memory; CONTINUE,
##     by a press and by Enter, a second press, a new hero from the cards: how long each takes from the press to the game, that the light goes and
##     nothing of it is left; the other three pictures and the old one begin at once, as before. A line a thing, then TITLEALIVE.
##   chalk: the wall with 0, 1, 23 and 98 strokes, a picture each.
##   film: sixteen seconds of it as it stands, three heroes saved, CONTINUE pressed, the town: with --write-movie before the `--`.
extends RefCounted

const Anew := preload("res://scripts/title_anew.gd")
const Live := preload("res://scripts/title_alive.gd")
const Save := preload("res://scripts/save.gd")

var M
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("TITLEALIVE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


## The start screen up with these levels ended: {hero: how many}, the first of them the hero in play; {} for a new player.
func _up(ended: Dictionary, gone := 0) -> Node:
	Save.others = {}
	M._restored = {}
	M.chalk = {"gone": gone, "by": {}}
	for c in ended:
		var run: Dictionary = Save.run_of(M)
		run["cls"] = c
		run["cleared"] = ended[c]
		run["way"] = int(ended[c]) + 1
		run["level"] = maxi(M.loot.level, 1 + int(ended[c])) if c == ended.keys()[0] else 1 + int(ended[c])
		if M._restored.is_empty():
			M._restored = run
		else:
			Save.others[c] = run
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await _frames(2)
	return ts


func _button(ts, id: String) -> Vector2:
	var items: Array = ts._items()
	for i in items.size():
		if items[i][0] == id:
			return (ts.layout()["rects"][i] as Rect2).get_center()
	return Vector2(-1, -1)


func _lights() -> int:
	return M.get_tree().root.get_children().filter(func(c): return c is CanvasLayer and c.get_script() == Live.Light and not c.is_queued_for_deletion()).size()


## From now until the game goes on: seconds of the game's own clock.
func _until_gone(most := 4.0) -> float:
	var t := 0.0
	while M._title != null and t < most:
		await _frames(1)
		t += M.get_process_delta_time()
	return t


func _until_dark(most := 4.0) -> float:
	var t := 0.0
	while _lights() > 0 and t < most:
		await _frames(1)
		t += M.get_process_delta_time()
	return t


func run(main, _hero, d: String) -> void:
	M = main
	dir = d
	var was := [Save.others, M._restored, M.chalk, M.saving, Anew.PIC, Anew.LIVE]
	M.saving = false
	match M._arg("part"):
		"chalk":
			await _wall()
		"film":
			await _film()
		_:
			await _check()
	Save.others = was[0]
	M._restored = was[1]
	M.chalk = was[2]
	Anew.PIC = was[4]
	Anew.LIVE = was[5]
	M.saving = was[3]


# --- the wall ------------------------------------------------------------------------------------------------------------------

func _wall() -> void:
	for k in [0, 1, 23, 98]:
		var ts = await _up({} if k == 0 else {"warrior": mini(k, 20), "ranger": clampi(k - 20, 0, 20), "mage": clampi(k - 40, 0, 20)}, maxi(0, k - 60))
		await M._wait(0.9)
		await M._snap("%s/chalk_%02d.png" % [dir, k])
		print("TITLEALIVE wall: %d levels ended, %d strokes" % [k, ts._pic.live.strokes])
		M._title_down()
		await _frames(3)


# --- the check -----------------------------------------------------------------------------------------------------------------

func _check() -> void:
	# THE COUNT
	M.chalk = {}
	Save.others = {}
	M._restored = {}
	var none: int = Anew.strokes(M)
	M._restored = {"cls": "warrior", "cleared": 7}
	Save.others = {"mage": {"cls": "mage", "cleared": 4.0}, "ranger": {"cls": "ranger"}}
	var three: int = Anew.strokes(M)
	_line(none == 0 and three == 11, "the chalk: no hero, %d strokes; a Warrior with 7 levels ended, a Mage with 4, a Ranger with none: %d" % [none, three])
	M.chalk = Anew.chalk(M, M._restored)
	var same: int = Anew.strokes(M)
	Save.others.erase("mage")
	var lost: int = Anew.strokes(M)
	M.chalk = Anew.chalk(M, M._restored)
	M._restored["cleared"] = 2
	var anew: int = Anew.strokes(M)
	M.chalk = Anew.chalk(M, M._restored)
	M._restored["cleared"] = 5
	var on_: int = Anew.strokes(M)
	_line(same == 11 and lost == 11 and anew == 13 and on_ == 16, "counted again %d; the Mage lost, his stay: %d; the Warrior begun anew with 2 ended: %d; with 5: %d" % [same, lost, anew, on_])
	M.chalk = {"gone": 4, "by": {"warrior": 5}}
	var kept: Dictionary = JSON.parse_string(JSON.stringify({"chalk": M.chalk}))
	var meta: Dictionary = Save.meta_of(M)
	meta["chalk"] = kept["chalk"]
	M.chalk = {}
	Save.restore_meta(M, meta)
	_line(int(M.chalk.get("gone", 0)) == 4 and Anew.strokes(M) == 9, "kept with the Lexicon and brought back: %d strokes" % Anew.strokes(M))
	# THE SAVE (to a file of this check's own, taken away again)
	var paths := [Save.PATH, Save.NEW, Save.BAK]
	Save.PATH = "user://check_title_alive.json"
	Save.NEW = Save.PATH + ".new"
	Save.BAK = Save.PATH + ".bak"
	var pic := Anew.PIC
	M.chalk = {}
	Anew.PIC = 0
	Save.write(M)
	var off: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(Save.PATH))
	Anew.PIC = 1
	Save.write(M)
	var with: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(Save.PATH))
	var more: Array = (with["meta"] as Dictionary).keys().filter(func(k): return not off["meta"].has(k))
	_line(not off["meta"].has("chalk") and more == ["chalk"] and off.keys() == with.keys(), "the save: with the picture off not a word of the chalk; with it on one thing more in its meta, %s" % ", ".join(more))
	for f in [Save.PATH, Save.NEW, Save.BAK]:
		if FileAccess.file_exists(f):
			DirAccess.remove_absolute(f)
	Save.PATH = paths[0]
	Save.NEW = paths[1]
	Save.BAK = paths[2]
	Save._good_save = false
	Save._good_bak = false
	Anew.PIC = pic
	# WHAT IT HOLDS
	var ts = await _up({"warrior": 12, "mage": 9})
	var L = ts._pic.live
	await M._wait(0.5)
	var packed: int = L._data.size()
	var open := 0
	var shown := 0
	for k in L.F:
		open += L.F[k]._raw.size()
		shown += L.F[k].w * L.F[k].h * L.F[k].deep + 1024 if L.F[k].tex != null else 1024
	var view: int = L.vp.size.x * L.vp.size.y * 4
	var turn: int = L.F["turn"].w * L.F["turn"].h * (L.F["turn"].pack + 1)
	var all: int = packed + open + shown + view + turn
	_line(all < 4 * 1024 * 1024 and L.strokes == 21, "what moves, in memory: %.2f MB packed (the wheel's turn among it), %.2f MB unpacked, %.2f MB as pictures, %.2f MB the view they are put together in, %.2f MB more while the wheel turns: %.2f MB; beside it the still, %.2f MB as ever. %d strokes on the wall" % [packed / 1048576.0, open / 1048576.0, shown / 1048576.0, view / 1048576.0, turn / 1048576.0, all / 1048576.0, L._plate.get_width() * L._plate.get_height() * 4 / 1048576.0, L.strokes])
	await M._snap(dir + "/alive_00.png")
	_line(not L._light._behind.visible and not L._light._before.visible and not L._n["dust"].visible and L._light._air.p.is_empty(), "as long as no game is begun: nothing of the light, of its dust or its leaves")
	# CONTINUE
	ts.press_at(_button(ts, "resume"))
	await _frames(1)
	var t0 := await _until_gone()
	var up: bool = M.get_tree().paused
	await M._snap(dir + "/alive_01_light.png")
	var t1 := await _until_dark()
	_line(t0 > 0.9 and t0 < 1.5 and not up and _lights() == 0 and not is_instance_valid(L), "CONTINUE: the wheel turned on, the game goes on %.2f s after the press; the light gone %.2f s later, nothing of it left" % [t0, t1])
	await M._snap(dir + "/alive_02_game.png")
	# A SECOND PRESS
	ts = await _up({"warrior": 12})
	await M._wait(0.2)
	ts.press_at(_button(ts, "resume"))
	await M._wait(0.25)
	ts.press_at(Vector2(300, 120))
	t0 = await _until_gone()
	_line(t0 < 0.12, "pressed again a quarter of a second in: the game at once (%.2f s)" % t0)
	await _until_dark()
	# ENTER
	ts = await _up({"warrior": 12})
	await M._wait(0.2)
	var e := InputEventKey.new()
	e.keycode = KEY_ENTER
	e.pressed = true
	Input.parse_input_event(e)
	t0 = await _until_gone()
	_line(t0 > 0.9 and t0 < 1.55, "Enter: the same (%.2f s)" % t0)
	await _until_dark()
	# A NEW HERO
	ts = await _up({})
	ts.press_at(_button(ts, "new"))
	await M._wait(0.6)
	var cc = ts.cards
	var CL: Dictionary = cc._layout()
	cc.press_at((CL["cards"][(cc.K["order"] as Array).find("mage")] as Rect2).get_center())
	await _frames(3)
	cc.press_at((cc._layout()["confirm"] as Rect2).get_center())
	var ready := 0.0
	while ts.cards != null and not ts._leaving >= 0.0 and ready < 5.0:
		await _frames(1)
		ready += M.get_process_delta_time()
	t0 = await _until_gone()
	_line(t0 > 0.9 and t0 < 1.55 and M.hero.cls == "mage", "a new hero: %.2f s making ready on the card, as before; from there %.2f s to the game (%s)" % [ready, t0, M.hero.cls])
	await _until_dark(6.0)
	await M._snap(dir + "/alive_03_new_hero.png")
	# THE OTHERS
	var took: Array = []
	for k in [[2, true], [3, true], [4, true], [1, false], [0, true]]:
		Anew.PIC = k[0]
		Anew.LIVE = k[1]
		ts = await _up({"warrior": 3})
		ts.press_at(_button(ts, "resume"))
		await _frames(1)
		took.append(await _until_gone())
	_line(took.max() < 0.12 and _lights() == 0, "pictures 2, 3, 4, picture 1 left still, and the ring as it was: the game at once, as before (%s s)" % ", ".join(took.map(func(v): return "%.2f" % v)))
	print("TITLEALIVE: %d checks, WRONG: %s" % [n, bad])


# --- the film ------------------------------------------------------------------------------------------------------------------

func _film() -> void:
	# (a Warrior as he is after seventeen levels, main.gd trial_run: his level, his gear and words, his points spent; and some gold)
	Save.restore_run(M, M.trial_run("warrior", 18))
	M.loot.derive()
	M.loot.gold = 1240
	M.last_floor = 18
	# (no lesson over the town: a test hero has none, guide.gd)
	M.trial = 18
	# (with `--portalrun=1`, where that is built: his next level is the one after those he has ended, and the portal in town says so)
	if ResourceLoader.exists("res://scripts/portal_run.gd") and load("res://scripts/portal_run.gd").on():
		load("res://scripts/portal_run.gd").deal(load("res://scripts/portal_run.gd").of(M), M.last_floor)
	var ts = await _up({"warrior": 17, "ranger": 12, "mage": 9}, 9)
	var from := Engine.get_frames_drawn()
	print("TITLEALIVE film: begins at picture %d" % from)
	while ts.t < 15.4:
		await _frames(1)
	print("TITLEALIVE film: CONTINUE at picture %d" % Engine.get_frames_drawn())
	ts.press_at(_button(ts, "resume"))
	await _until_gone()
	print("TITLEALIVE film: the game at picture %d" % Engine.get_frames_drawn())
	await M._wait(2.2)
	print("TITLEALIVE film: ends at picture %d" % Engine.get_frames_drawn())
