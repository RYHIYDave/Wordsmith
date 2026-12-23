## THE BOSS DOOR'S CHECK (boss_door.gd, boss_list.gd, boss_fight.gd): `--only=bossdoor [--cls=warrior]`, at a phone's size
## (--phone=1266x585 --touch=1). The game begun again in the practice room; then, as a finger does it:
##   the door there (door.png); a TAP on it walks him to it and opens the list (list.png); every boss of the list a button a thumb
##   can press, the Warped Wordsmith last and marked; a tap on BACK closes it; E at the door opens it again.
##   EVERY BOSS LISTED, one after the other, tapped: the game begun again in his hall (his floor, or the bottom of the shaft), his
##   boss there, alive, the hero his class, strong for it (the level select's hero of the floor after), his flasks full, falling
##   possible (not the practice room's), nothing saved. Most are left by the pause panel's Leave ("You left the fight."); the
##   Warden is struck down (back with "beaten in"); the Warped Wordsmith's fight is pictured as it begins (hall.png) and the hero
##   falls there (back with "Fell to", back.png).
##   THE TUNED VERSION: a boss whose switch is off with an entry in the table (the Headsman's switch turned off by the check for
##   it; and any kind the game has so, the Warped Wordsmith once his tuning is in) fights by his entry in the door, the list saying
##   TUNED; his switch off again back in the practice room. Every other boss's switch as the game has it.
##   NOTHING SAVED: the save file as it was before.
## `--only=bossdoorfilm`: the film, about 20 s: tapped, he walks to the door, the list, the Warped Wordsmith picked, his fight
## begins (<shots>/film/NNNN.jpg, then <shots>/door_film.mp4 by ffmpeg).
extends RefCounted

const Door := preload("res://scripts/boss_door.gd")
const Fear := preload("res://scripts/boss_fear.gd")
const Save := preload("res://scripts/save.gd")
const Iso := preload("res://scripts/iso.gd")

## (what lasts as the game begins again between the stages)
static var stage := 0
static var n := 0
static var bad: Array = []
static var todo: Array = []
static var save_was := ""
static var live_was := {}
static var test_off := ""
static var expect := ""
static var frame := 0
static var t_start := 0

var M
var dir := ""
var film := false


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BOSSDOOR %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _snap(name: String) -> void:
	await M._snap("%s/%s.png" % [dir, name])


## The save file as it is ("" none).
static func _save_sig() -> String:
	if not FileAccess.file_exists(Save.PATH):
		return ""
	return FileAccess.get_file_as_string(Save.PATH).md5_text()


## A finger's tap at (x, y), game pixels: down, then up a few frames later, as the phone sends it.
func _tap(p: Vector2) -> void:
	var e := InputEventScreenTouch.new()
	e.index = 0
	e.position = p * 2.0
	e.pressed = true
	M.get_viewport().push_input(e, true)
	var tree: SceneTree = M.get_tree()
	for i in 3:
		await tree.process_frame
		# (a tap that began the game again: this game is gone, and the check goes on in the new one)
		if not is_instance_valid(M) or not M.is_inside_tree() or M._beginning_again:
			return
	var u := InputEventScreenTouch.new()
	u.index = 0
	u.position = p * 2.0
	u.pressed = false
	M.get_viewport().push_input(u, true)
	await _frames(2)


func _list():
	if M.door_list == null or not is_instance_valid(M.door_list):
		return null
	return M.door_list.get_child(0)


func _button(L, kind: String) -> Dictionary:
	for b in L.layout()["buttons"]:
		if str(b["kind"]) == kind:
			return b
	return {}


func _said(prefix: String) -> String:
	for m in M.loot.msgs:
		if str(m["text"]).begins_with(prefix):
			return str(m["text"])
	return ""


## Waits until `cond` holds (or `secs` pass): whether it did.
func _until(cond: Callable, secs: float) -> bool:
	var t := 0.0
	while t < secs:
		if cond.call():
			return true
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		if film:
			await _film_frame()
	return cond.call()


func run(main, hero, d: String) -> void:
	M = main
	dir = d
	film = M._arg("only") == "bossdoorfilm"
	await _frames(5)
	match stage:
		0:
			t_start = Time.get_ticks_msec()
			save_was = _save_sig()
			live_was = Fear.LIVE.duplicate()
			_line(Door.on(), "the switch BOSS_DOOR on (%s)" % Door.BOSS_DOOR)
			M.new_hero = {"cls": M._arg("cls") if M._arg("cls") != "" else "warrior", "practice": true}
			stage = 1
			M._begin_again()
		1:
			if film:
				await _film_room()
			else:
				await _room()
		2:
			if film:
				await _film_fight()
			else:
				await _fight()
		3:
			await _back()


# --- the check -------------------------------------------------------------------------------------------------------------

func _room() -> void:
	# (THE BOSS DOOR THE TESTERS' ALONE, boss_door.gd BOSS_DOOR_TESTERS: no door in the room; its list opened as the hidden page's
	# BOSSES opens it, and the rest as with the door)
	if Door.testers(M):
		_line(M.practice and M.place == "practice" and M.practice_door == null, "the switch BOSS_DOOR_TESTERS on: the practice room without its door")
		await M._wait(0.6)
		Door.list_for(M)
		await _frames(3)
		await _list_lines()
		return
	var door = M.practice_door
	_line(M.practice and M.place == "practice" and door != null and is_instance_valid(door) and door.get_parent() != null,
		"the practice room, its door at (%.1f, %.1f), %.1f tiles from where he comes in" % [Door.AT.x, Door.AT.y, Door.AT.distance_to(M.hero.world)])
	await M._wait(0.6)
	await _snap("door")
	# (a tap on the door, as a finger does: he walks to it, and it opens)
	var at: Vector2 = M._touch.to_view(Door.AT) + Vector2(0, -30)
	var from: Vector2 = M.hero.world
	await _tap(at)
	var opened: bool = await _until(func(): return M.door_list != null, 10.0)
	_line(opened and M.get_tree().paused, "a tap on the door: he walked from (%.1f, %.1f) to (%.1f, %.1f) and the list opened, the game held (%s)" % [from.x, from.y, M.hero.world.x, M.hero.world.y, M.get_tree().paused])
	await _list_lines(true)


## The list's own lines (up), then each boss picked in turn. `door`: closed by BACK and opened again at the door by E.
func _list_lines(door := false) -> void:
	var L = _list()
	if L != null:
		L.pointer = Vector2(-50, -50)
	await _frames(4)
	await _snap("list")
	if L != null:
		L.pointer = null
	var B: Array = L.layout()["buttons"] if L != null else []
	var kinds: Array = B.map(func(b): return str(b["kind"]))
	var want: Array = Door.all().map(func(b): return str(b[0]))
	_line(kinds == want, "the list: %d bosses, %s" % [kinds.size(), ", ".join(B.map(func(b): return str(b["name"])))])
	var least := 999.0
	for b in B:
		least = minf(least, (b["r"] as Rect2).size.y)
	_line(least >= 24.0, "every button at least %d game pixels tall (%d screen pixels on this phone)" % [least, least * float(DisplayServer.window_get_size().y) / L._H()])
	_line(not B.is_empty() and str(B[B.size() - 1]["kind"]) == "wsboss" and B[B.size() - 1]["finale"], "the Warped Wordsmith last, the finale")
	# (BACK, tapped)
	await _tap((L.layout()["back"] as Rect2).get_center())
	await _frames(3)
	_line(M.door_list == null and not M.get_tree().paused, "BACK tapped: the list closed, the game going on")
	if door:
		# (E at the door: open again)
		M.hero.world = Door.spot()
		await _frames(2)
		_line(str(M.prompt()[0]) == "E: Boss door", "at the door, E says \"%s\"" % M.prompt()[0])
		Input.action_press("interact")
		await _frames(2)
		Input.action_release("interact")
		await _frames(2)
		_line(M.door_list != null, "E at the door: the list again")
	else:
		Door.list_for(M)
		await _frames(2)
		_line(M.door_list != null, "opened again as the hidden page opens it: the list again")
	# THE TUNED VERSION: the Headsman's switch turned off (his entry in the table), to be fought by his entry in the door; and any boss
	# the game has so already
	test_off = "headsman"
	Fear.set_live(test_off, false)
	await _frames(2)
	L = _list()
	var waiting: Array = Door.all().filter(func(b): return Door.waiting_tuned(str(b[0]))).map(func(b): return str(b[0]))
	_line(Fear.TABLE.has(test_off) and waiting.has(test_off) and bool(_button(L, test_off)["tuned"]), "the Headsman's switch turned off for the check: his button says TUNED; waiting so: %s" % ", ".join(waiting))
	todo = Door.all().map(func(b): return str(b[0]))
	if M._arg("bosses") != "":
		todo = Array(M._arg("bosses").split(","))
	await _pick(todo[0])


## His button tapped (the list up).
func _pick(kind: String) -> void:
	var L = _list()
	if L == null:
		M.hero.world = Door.spot()
		await _frames(2)
		if M.practice_door != null:
			M.practice_door.open_list()
		else:
			Door.list_for(M)
		await _frames(3)
		L = _list()
	var b: Dictionary = _button(L, kind)
	stage = 2
	await _tap((b["r"] as Rect2).get_center())


func _fight() -> void:
	var kind: String = todo[0]
	var F = M.boss_fight
	await M._wait(1.0)
	var ok: bool = F != null and F.kind == kind and M.place == Door.place_of(kind) and not F.targets.is_empty()
	var got: Array = F.targets.map(func(m): return "%s %s" % [m.kind, "alive" if is_instance_valid(m) and not m.dead else "DOWN"]) if F != null else []
	var kinds_ok: bool = F != null and F.targets.size() == Door.kinds_of(kind).size() and F.targets.all(func(m): return is_instance_valid(m) and not m.dead and Door.kinds_of(kind).has(str(m.kind)))
	var others: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not F.targets.has(m) and not m.summoned).size() if F != null else -1
	var hf: int = Door.hero_floor(kind)
	var lvl_ok: bool = M.loot.level == int(M.trial_run(M.hero.cls, hf)["level"])
	_line(ok and kinds_ok and M.hero.alive and not M.hero.practice and not M.practice and not M.saving and M.trial == hf and lvl_ok and M.loot.potions == M.loot.POTIONS,
		"%s: in %s, %s; the hero a %s, level %d (the level select's for floor %d), flasks %d of %d, can fall (%s), not saved (%s); %.1f tiles from him; others on the floor %d" % [
		kind, M.place, ", ".join(got), M.hero.cls, M.loot.level, hf, M.loot.potions, M.loot.POTIONS, not M.hero.practice, not M.saving,
		M.hero.world.distance_to(F.targets[0].world) if F != null and not F.targets.is_empty() else -1.0, others])
	await _snap("at_%02d_%s" % [Door.all().map(func(b): return str(b[0])).find(kind) + 1, kind])
	for k in Door.kinds_of(kind):
		if k == test_off or (Fear.TABLE.has(k) and live_was.has(k) and not bool(live_was[k])) or (Fear.TABLE.has(k) and not live_was.has(k)):
			_line(Fear.live(k) and Fear.has(k) and Door.lifted.has(k), "%s: his switch off in the game, his table entry here: on for this fight (live %s, by his entry %s, life x%s)" % [k, Fear.live(k), Fear.has(k), Fear.val(k, "life", 1.0)])
		else:
			_line(Fear.live(k) == bool(live_was.get(k, false)), "%s: his switch as the game has it (%s)" % [k, Fear.live(k)])
	if kind == "wsboss":
		# (the fight as it begins: he wakes on his boar)
		await M._wait(2.0)
		await _snap("hall")
		await _until(func(): return F.begun, 6.0)
		await M._wait(3.0)
		_line(F.begun, "the Warped Wordsmith's fight begun (%.1f s of it)" % F.t)
		# (the hero, standing his ground and striking at nothing, falls to him: struck down as in the game; after a minute, made to)
		M.hero.unhurt = false
		expect = "Fell to the Warped Wordsmith after"
		stage = 3
		var fell: bool = await _until(func(): return not M.hero.alive, 60.0)
		if not fell:
			M.hero.life = 0.0
			M.hero._fall()
		await M._wait(1.0)
		_line(not M.hero.alive and M._mini.open != "death", "he fell (%s, after %.0f s of the fight, the flasks untouched): no death screen, back in a moment" % ["struck down by him" if fell else "made to", F.t])
	elif kind == "warden":
		await _until(func(): return F.begun, 8.0)
		await M._wait(1.0)
		expect = "The Warden beaten in"
		stage = 3
		await M._d_kill(F.targets[0])
	else:
		await M.scene_over()
		await _until(func(): return F.begun, 5.0)
		expect = "You left the fight."
		stage = 3
		M._mini._press("quit")


func _back() -> void:
	var kind: String = todo[0]
	var said := _said(expect)
	_line(M.practice and M.place == "practice" and M.hero.practice and M.boss_fight == null and said != "" and not M.saving,
		"after %s: back in the practice room, told \"%s\"" % [kind, said])
	for k in Door.kinds_of(kind):
		_line(Fear.live(k) == (bool(live_was.get(k, false)) and k != test_off) and Door.lifted.is_empty(), "%s: his switch back as it was (%s)" % [k, Fear.live(k)])
	if kind == "wsboss":
		await M._wait(0.4)
		await _snap("back")
	todo.pop_front()
	if not todo.is_empty():
		await _pick(todo[0])
		return
	Fear.set_live(test_off, bool(live_was.get(test_off, false)))
	_line(_save_sig() == save_was, "nothing saved: the save file as it was (%s)" % ("none" if save_was == "" else save_was))
	print("BOSSDOOR %d lines, %d WRONG %s, %.0f s" % [n, bad.size(), bad, (Time.get_ticks_msec() - t_start) / 1000.0])
	M.get_tree().quit()


# --- the film --------------------------------------------------------------------------------------------------------------

func _film_frame() -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	DirAccess.make_dir_recursive_absolute(dir + "/film")
	img.save_jpg("%s/film/%04d.jpg" % [dir, frame], 0.9)
	frame += 1


func _film_for(secs: float) -> void:
	var k := int(secs * 30.0)
	for i in k:
		await M.get_tree().process_frame
		await _film_frame()


func _film_room() -> void:
	frame = 0
	await _film_for(2.5)
	# (tapped: he walks to the door, and its list opens)
	await _tap(M._touch.to_view(Door.AT) + Vector2(0, -30))
	await _until(func(): return M.door_list != null, 10.0)
	if _list() != null:
		_list().pointer = Vector2(-50, -50)
	await _film_for(3.0)
	var L = _list()
	var b: Dictionary = _button(L, "wsboss")
	var c: Vector2 = (b["r"] as Rect2).get_center()
	# (the finger over the finale a moment, then it taps)
	for i in 20:
		L.pointer = c.lerp(c, 1.0)
		await M.get_tree().process_frame
		await _film_frame()
	stage = 2
	await _tap(c)


func _film_fight() -> void:
	await _film_for(4.0)
	# (and he fights back: a thumb's taps on the right of the screen, each a blow at the one the aim help is locked onto)
	var V: Vector2 = M._touch.view_size()
	for k in 18:
		var e := InputEventScreenTouch.new()
		e.index = 1
		e.position = Vector2(V.x * 0.78, V.y * 0.55) * 2.0
		e.pressed = true
		M.get_viewport().push_input(e, true)
		await _film_for(0.1)
		var u := InputEventScreenTouch.new()
		u.index = 1
		u.position = e.position
		u.pressed = false
		M.get_viewport().push_input(u, true)
		await _film_for(0.4)
	await _film_for(0.0)
	var out := []
	var code := OS.execute("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "30", "-i", dir + "/film/%04d.jpg", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23", "-movflags", "+faststart", dir + "/door_film.mp4"], out, true)
	print("BOSSDOOR film: %d frames, ffmpeg %d %s" % [frame, code, out])
	M.get_tree().quit()
