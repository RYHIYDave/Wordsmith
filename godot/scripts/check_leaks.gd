## DOES IT GROW? (`--only=leaks --shots=<ABS dir>`, packed: `--main-pack`.) One long game as a player has it: town, every page once, the portal, a level's crowd, its boss, the light
## home, the bag, the next level; a fall for good and the game begun again. After each step a line, LEAKS: static memory, pictures (MB), objects, nodes, orphans, resources, and in town
## how long the game's own work of a frame takes. WS_LEAKS: the levels, "<level>:<card>" each, `fall` a fall for good on the level before it is won, `title` the start screen and
## back (default below). WS_LEAKS_PLAY: seconds of the game in a level's crowd, WS_LEAKS_BOSS: with its boss. WS_LEAKS_KINDS=1: also which kinds of thing there are more of in town than
## the time before, by class and script (only what is a node). Judges nothing: the lines are read.
extends "res://scripts/check_soak.gd"

const PR := preload("res://scripts/portal_run.gd")
const ROUND := "1:prison 2:furnace 3:ossuary 4:yard 5:lair 6:quarry 7:ledge 8:canyon fall 9:garden 10:fen 11:sewers 12:gallery 15:archive"
## (outlives the game begun again)
static var step := 0
static var deep := 1
static var rows := {}
static var t_first := 0
static var tally := {}


func _mem(label: String) -> void:
	for i in 3:
		await M.get_tree().process_frame
	var P := Performance
	print("LEAKS %s | static %.1f most %.1f | pictures %.1f | objects %d nodes %d orphans %d resources %d | %d s" % [label, P.get_monitor(P.MEMORY_STATIC) / 1048576.0,
		P.get_monitor(P.MEMORY_STATIC_MAX) / 1048576.0, P.get_monitor(P.RENDER_TEXTURE_MEM_USED) / 1048576.0, P.get_monitor(P.OBJECT_COUNT), P.get_monitor(P.OBJECT_NODE_COUNT),
		P.get_monitor(P.OBJECT_ORPHAN_NODE_COUNT), P.get_monitor(P.OBJECT_RESOURCE_COUNT), Time.get_ticks_msec() / 1000])


func _kinds(n: Node, by: Dictionary) -> void:
	var s = n.get_script()
	var k := n.get_class() + (" " + str(s.resource_path).get_file() if s != null else "")
	by[k] = int(by.get(k, 0)) + 1
	for c in n.get_children(true):
		_kinds(c, by)


## In town, all settled: what it holds, and a frame's work (the middle of 60).
func _town(label: String) -> void:
	await _wait(3.0)
	var ms: Array = []
	for i in 60:
		await M.get_tree().process_frame
		ms.append(Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0)
	ms.sort()
	await _mem("TOWN %s (frame %.1f ms)" % [label, ms[30]])
	_held(label)
	if OS.get_environment("WS_LEAKS_KINDS") == "1":
		var by := {}
		_kinds(M.get_tree().root, by)
		for k in by:
			if int(by[k]) > int(tally.get(k, 0)) and not tally.is_empty():
				print("LEAKS    more %s: %d, it was %d" % [k, by[k], tally.get(k, 0)])
		tally = by


## WHAT THE SCRIPTS' OWN SHARED LISTS HOLD (WS_LEAKS_HELD=<a json of {script: [its static vars]}>): each one's weight, about, MB; those that grew since the last time, and the heaviest.
static var held_was := {}
var _seen := {}


func _weigh(v, deep_: int) -> float:
	match typeof(v):
		TYPE_STRING, TYPE_STRING_NAME:
			return 32.0 + str(v).length() * 4.0
		TYPE_PACKED_BYTE_ARRAY:
			return 32.0 + v.size()
		TYPE_PACKED_INT32_ARRAY, TYPE_PACKED_FLOAT32_ARRAY:
			return 32.0 + v.size() * 4.0
		TYPE_PACKED_INT64_ARRAY, TYPE_PACKED_FLOAT64_ARRAY, TYPE_PACKED_VECTOR2_ARRAY:
			return 32.0 + v.size() * 8.0
		TYPE_PACKED_COLOR_ARRAY, TYPE_PACKED_VECTOR3_ARRAY:
			return 32.0 + v.size() * 16.0
		TYPE_ARRAY:
			var n := 64.0
			for x in v:
				n += 24.0 + (_weigh(x, deep_ + 1) if deep_ < 12 and typeof(x) > TYPE_FLOAT else 0.0)
			return n
		TYPE_DICTIONARY:
			var n := 128.0
			for k in v:
				n += 88.0 + _weigh(k, deep_ + 1) + (_weigh(v[k], deep_ + 1) if deep_ < 12 and typeof(v[k]) > TYPE_FLOAT else 0.0)
			return n
		TYPE_OBJECT:
			if not is_instance_valid(v) or v is Node or v is Script or _seen.has(v.get_instance_id()):
				return 0.0
			_seen[v.get_instance_id()] = true
			if v is Image:
				return 200.0 + v.get_data_size()
			if v is Texture2D:
				return 200.0 + v.get_width() * v.get_height()
			var n := 300.0
			if v.get_script() != null and deep_ < 12:
				for p in v.get_property_list():
					if int(p["usage"]) & PROPERTY_USAGE_SCRIPT_VARIABLE:
						n += _weigh(v.get(p["name"]), deep_ + 1)
			return n
	return 0.0


func _held(label: String) -> void:
	if not OS.has_environment("WS_LEAKS_HELD"):
		return
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(OS.get_environment("WS_LEAKS_HELD")))
	var now := {}
	var sum := 0.0
	_seen = {}
	for f in all:
		if not ResourceLoader.has_cached(f):
			continue
		var s = load(f)
		for v in all[f]:
			var w := _weigh(s.get(v), 0) / 1048576.0
			if w > 0.02:
				now["%s %s" % [str(f).trim_prefix("res://scripts/"), v]] = w
				sum += w
	var ks := now.keys()
	ks.sort_custom(func(a, b): return now[a] > now[b])
	print("LEAKS HELD %s: %.1f MB in shared lists, %d scripts in hand; most: %s" % [label, sum, all.keys().filter(func(f): return ResourceLoader.has_cached(f)).size(),
		", ".join(PackedStringArray(ks.slice(0, 14).map(func(k): return "%s %.1f" % [k, now[k]])))])
	var up := ks.filter(func(k): return now[k] > float(held_was.get(k, 0.0)) + 0.05)
	if not held_was.is_empty():
		print("LEAKS HELD    grew: %s" % ", ".join(PackedStringArray(up.map(func(k): return "%s %.2f (%.2f)" % [k, now[k], held_was.get(k, 0.0)]))))
	held_was = now


func _pages() -> void:
	_let_go()
	if not M._inv.visible:
		M._inv.toggle()
	for p in ["gear", "attacks", "talents", "gear"]:
		M._inv._page = p
		await _wait(0.5)
	M._inv.toggle()
	await _wait(0.3)
	for p in ["map", "pause", "options", "audio"]:
		if p == "map" and M.is_home(M.place):
			continue
		M._mini.show_panel(p)
		await _wait(0.4)
		M._mini.show_panel("")
		await _wait(0.1)
	M.get_tree().paused = false


func _there(want: Callable) -> bool:
	_laying = true
	var t0 := Time.get_ticks_msec()
	while (not want.call() or M._going) and Time.get_ticks_msec() - t0 < 240000:
		await M.get_tree().process_frame
	_laying = false
	_last = 0
	return want.call()


func _level(lv: int, card: String, fall: bool) -> void:
	var f: int = int((PR.BIG if PR.BIG.has(card) else PR.CARDS)[card]["floor"])
	M.portal["level"] = lv
	M.portal["card"] = card
	M.way_depth = lv
	M.endless = 0
	M.loot.cleared = lv - 1
	deep = lv
	_at("to %d %s" % [lv, card])
	var t0 := Time.get_ticks_msec()
	M.go_portal()
	if not await _there(func(): return M.place == "floor%d" % f):
		_say("LOST: %s, in %s" % [card, M.place])
		return
	var flew := (Time.get_ticks_msec() - t0) / 1000.0
	await _wait(0.5)
	h.unhurt = true
	await _mem("%s come to (flight %.1f s)" % [card, flew])
	_at("walks and fights")
	await _play(float(OS.get_environment("WS_LEAKS_PLAY")) if OS.has_environment("WS_LEAKS_PLAY") else 12.0, _to_foe)
	await _mem("%s, its crowd" % card)
	var b = _boss()
	if b != null:
		h.world = M._spot_near(b.world, 5.0, h.world)
		b.wake_up()
		_at("his boss")
		await _play(float(OS.get_environment("WS_LEAKS_BOSS")) if OS.has_environment("WS_LEAKS_BOSS") else 25.0, _to_boss)
	await _mem("%s, its boss" % card)
	if fall:
		return
	for i in 12:
		b = _boss()
		if b == null:
			break
		h.scene_on = false
		b.hurt(1e9)
		await _wait(1.5)
	if _boss() != null:
		_say("HIS BOSS STANDS: %s, life %.0f" % [card, _boss().life])
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m):
				M._monsters.take_off(m)
	await _wait(4.0)
	await _pages()
	_let_go()
	t0 = Time.get_ticks_msec()
	M.go_home()
	if not await _there(func(): return M.is_home(M.place)):
		_say("LOST: not home from %s, in %s" % [card, M.place])
	flew = (Time.get_ticks_msec() - t0) / 1000.0
	if M._inv.visible:
		M._inv.toggle()
	M._mini.show_panel("")
	M.get_tree().paused = false
	await _town("after %s (home %.1f s)" % [card, flew])


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	secs = 90.0
	var list := (OS.get_environment("WS_LEAKS") if OS.has_environment("WS_LEAKS") else ROUND).split(" ", false)
	rng.seed = 7
	seed(7)
	await _mem("START" if step == 0 else "BEGUN AGAIN")
	var c: String = M._arg("cls") if M._arg("cls") != "" else "brawler"
	M.set_class(c, true)
	Save.restore_run(M, {"cls": c, "level": maxi(1, deep), "way": deep, "cleared": deep - 1, "depth": deep, "oneLife": true, "ring": true})
	M.portal = PR.fresh()
	M.loot.taught = true
	M.one_told = true
	M.trial = 0
	h.unhurt = true
	_laying = true
	M._build("town", "start")
	M._arrived()
	_laying = false
	M._kit_look()
	await _town("at first" if step == 0 else "in the new game")
	await _pages()
	await _town("its pages seen")
	while step < list.size():
		var w: String = list[step]
		step += 1
		if w == "title":
			M.title_up(M.place)
			await _wait(2.0)
			M._title_down()
			await _wait(1.0)
			await _mem("TITLE seen")
			continue
		if w == "fall":
			continue
		var falls: bool = step < list.size() and list[step] == "fall"
		await _level(int(w.get_slice(":", 0)), w.get_slice(":", 1), falls)
		if falls:
			step += 1
			deep += 1
			await _fall("for good")
			await _wait(3.0)
			if not M._beginning_again:
				print("LEAKS fallen, and not begun again: begun again by hand")
				M._begin_again()
			await never
	print("LEAKS DONE, %d stills" % stills)
