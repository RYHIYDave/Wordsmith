## THE JOINED DESERT'S CHECK (desert.gd PLACES, desert_door.gd, desert_list.gd, desert_way.gd): `--only=desert --desert=1`, at a phone's size
## (--phone=1266x585 --touch=1). `--which=door` (all of them, or `--floors=21,25`): in the practice room he is tapped to the desert's door; its
## list; the floor picked; the game begun again there: the right place, its number, its song, how strong its plain ones are, the pictures and
## memory it holds; a boss there is fought to his death by his own check's player (check_sandking.gd, check_salt_fight.gd); then the way home
## wakes at the place's end, and takes him to town. `--which=off`, with the switch off: no door, no row, no place. `--which=quests`: every laying of every place, with 0, 8 and 20 floors
## cleared: no stronghold, bell, pillar, stone or chained rare of another floor's comes up on it.
extends RefCounted

const Desert := preload("res://scripts/desert.gd")
const Iso := preload("res://scripts/iso.gd")

## (what lasts as the game begins again between the stages)
static var stage := 0
static var todo: Array = []
static var bad := 0

var M
var dir := ""


func _is(ok: bool, what: String) -> void:
	if not ok:
		bad += 1
	print("DESERT %s %s" % ["OK" if ok else "WRONG", what])


func _snap(n: String) -> void:
	await M._snap_plain("%s/%s.png" % [dir, n])


func _tap(p: Vector2) -> void:
	var e := InputEventScreenTouch.new()
	e.position = p * 2.0
	e.pressed = true
	M.get_viewport().push_input(e, true)
	var tree: SceneTree = M.get_tree()
	for i in 3:
		await tree.process_frame
		# (a tap that began the game again: this one is gone, and the check goes on in the new one)
		if not is_instance_valid(M) or not M.is_inside_tree() or M._beginning_again:
			return
	e = InputEventScreenTouch.new()
	e.position = p * 2.0
	M.get_viewport().push_input(e, true)


func _until(ok: Callable, secs: float) -> bool:
	var t := 0.0
	while t < secs and not ok.call():
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	return ok.call()


func run(main, _hero, d: String) -> void:
	M = main
	dir = d
	M.loot.taught = true
	if M._arg("which") == "quests":
		await _quests()
		return
	if M._arg("which") == "whole":
		await _whole()
		return
	if M._arg("which") == "off":
		await _off()
		return
	if stage == 0:
		var F: String = M._arg("floors")
		todo = Array(F.split(",")).map(func(f): return int(f)) if F != "" else range(Desert.FIRST_FLOOR, Desert.FIRST_FLOOR + 5)
		stage = 1
		M.new_hero = {"cls": M._arg("cls") if M._arg("cls") != "" else "warrior", "practice": true}
		M._begin_again()
		return
	if stage == 1:
		await _room()
		return
	await _floor(todo[0])
	todo.pop_front()
	if not todo.is_empty():
		stage = 1
		M.new_hero = {"cls": M.hero.cls, "practice": true}
		M._begin_again()
		return
	print("DESERT DONE%s" % ("" if bad == 0 else ": %d WRONG" % bad))


func _room() -> void:
	await M._wait(0.8)
	var door = M.desert_door
	_is(M.place == "practice" and door != null and door.get_parent() != null, "the desert's door stands in the practice room")
	if bad == 0:
		await _snap("door")
	await _tap(M._touch.to_view(door.at) + Vector2(0, -30))
	_is(await _until(func(): return M.door_list != null, 10.0) and M.get_tree().paused, "tapped, he walks to it and its list opens")
	var L = M.door_list.get_child(0)
	await M.get_tree().process_frame
	await _snap("list")
	var B: Array = L.layout()["buttons"]
	_is(B.size() == 5 and B.all(func(b): return b["r"].size.y >= 18.0), "five places on it: %s" % ", ".join(B.map(func(b): return "%s (%s)" % [b["name"], b["sub"]])))
	await M.get_tree().create_timer(1.6).timeout
	stage = 2
	var b: Dictionary = B.filter(func(q): return q["kind"] == str(todo[0]))[0]
	await _tap(b["r"].get_center())


func _floor(n: int) -> void:
	await M._wait(2.5)
	var where := Desert.place_at(n)
	var P: Dictionary = Desert.PLACES[where]
	var D = M.desert
	_is(M.place == where and D != null and int(M.map.depth) == n and M._music_place() == P["song"] and M.music._place == P["song"],
		"floor %d: %s, laid %s, its song %s; the hero level %d, life %d; not saved %s" % [n, where, M.dir_of(where).get_file(), M.music._place, M.loot.level, M.hero.max_life, not M.saving])
	var plain: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.boss and not m.elite and not m.champion)
	if not plain.is_empty():
		var kinds := {}
		for m in M._monsters.list:
			kinds[m.kind] = int(kinds.get(m.kind, 0)) + 1
		var life: Array = plain.map(func(m): return m.max_life)
		var hit: Array = plain.map(func(m): return (m.dmg_min + m.dmg_max) / 2.0)
		life.sort()
		hit.sort()
		print("DESERT   %d of them: %s; the plain one: life %d, blow %d; words on an elite: %s" % [M._monsters.list.size(), kinds, life[life.size() / 2], hit[hit.size() / 2],
			M._monsters.list.filter(func(m): return m.elite or m.champion).map(func(m): return m.words.size())])
	print("DESERT   %s as he comes in: pictures %d MB, memory %d MB" % [where, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0, OS.get_static_memory_usage() / 1048576.0])
	await _snap("in_%d" % n)
	if P["boss"] != "":
		var C = load("res://scripts/" + {"dunes": "check_sandking.gd", "canyon": "check_flood.gd", "oasis_town": "check_djinn.gd", "pyramid_floor": "check_pharaoh2.gd", "salt": "check_salt_fight.gd"}[where]).new()
		await C.run(M, M.hero, dir)
		_is(C.boss != null and (not is_instance_valid(C.boss) or C.boss.dead), "%s fought to his death" % P["boss"])
		await M._wait(1.0)
	var way = M._way
	_is(way != null and M.map.walkable(floori(way.at.x), floori(way.at.y)), "the way home at (%.0f, %.0f)" % [way.at.x, way.at.y])
	for m in M._monsters.list:
		if P["boss"] == "" and is_instance_valid(m) and m.world.distance_to(way.at) < 15.0:
			m.queue_free()
	M.hero.unhurt = true
	M.hero.life = M.hero.max_life
	M.hero.world = M._free_near(way.at + Vector2(1.6, 1.6))
	M.hero._place()
	_is(await _until(func(): return way.awake, 4.0), "it wakes")
	await M._wait(1.2)
	await _snap("way_%d" % n)
	M.hero.world = way.at
	await M._wait(0.1)
	_is(str(M.prompt()[1]) == "way", "on it the button says: %s (he is %.1f from it, alive %s, awake %s)" % [M.prompt()[0], M.hero.world.distance_to(way.at), M.hero.alive, way.awake])
	way.warp()
	_is(await _until(func(): return M.is_home(M.place), 5.0) and M.desert == null, "and he is home: %s" % M.place)
	await M._wait(0.5)


func _off() -> void:
	_is(not Desert.DESERT and M.desert == null, "the switch is off")
	for k in Desert.HANGS:
		_is(load("res://scripts/" + Desert.HANGS[k][0]).get(Desert.HANGS[k][1]) == false, "%s is off with it" % k)
	_is(Desert.rows([]).is_empty() and Desert.last_floor(20) == 20 and Desert.place_at(21) == "floor21" and Desert.asked("town") == "town", "no row in the level select, no number, no name")
	M.go_to("practice", "start")
	await M._wait(1.5)
	_is(M.place == "practice" and M.desert_door == null, "no door in the practice room")
	print("DESERT DONE%s" % ("" if bad == 0 else ": %d WRONG" % bad))


func _quests() -> void:
	var L: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/newfloor/layouts.json"))
	for where in Desert.PLACES:
		if int(Desert.PLACES[where]["n"]) < 0:
			continue
		for w in (L[where]["layings"].map(func(q): return str(q["name"])) if L.has(where) else [where]):
			var got: Array = []
			Desert.laying = w
			for cleared in [0, 8, 20]:
				M.loot.cleared = cleared
				M._build(where, "start")
				for i in 20:
					await M.get_tree().process_frame
				var q = M.quest610
				for one in [["stronghold", q.holds], ["altar rooms", q.rooms], ["pillars", q.pillars], ["stone", M.stone]]:
					if one[1] != null and is_instance_valid(one[1]):
						got.append(one[0])
				if str(q.prompt()[0]) != "" or str(M.quest1115.prompt()[0]) != "":
					got.append("a quest's use")
				if not M.chained_rares.is_empty():
					got.append("a chained rare")
				if M.bells != null and M.bells.on():
					got.append("bells")
			_is(got.is_empty() and M.dir_of(where).get_file() == w, "%s: %s" % [w, "no other floor's quest" if got.is_empty() else got])
	print("DESERT DONE%s" % ("" if bad == 0 else ": %d WRONG" % bad))


## EACH BOSS WHOLE AFTER A FALL, twice running (`--which=whole --floors=21,22`): the hero comes in, the fight is noted, the boss is brought low, he
## falls, presses the button: one boss, at his place, waiting, his life and his blows what they were as his floor was laid.
func _whole() -> void:
	var F: String = M._arg("floors")
	var h = M.hero
	for n in (Array(F.split(",")).map(func(f): return int(f)) if F != "" else range(Desert.FIRST_FLOOR, Desert.FIRST_FLOOR + 5)):
		var where := Desert.place_at(n)
		var kind: String = Desert.PLACES[where]["boss"]
		M.set_class("warrior", true)
		load("res://scripts/save.gd").restore_run(M, M.trial_run("warrior", n))
		M.loot.derive()
		M.hero_mode = "normal"
		M.in_endless = false
		h.stays_down = true
		h.unhurt = true
		await M.go_to(where, "down")
		await M._wait(2.0)
		for m in M._monsters.list.duplicate():
			if is_instance_valid(m) and not m.boss:
				M._monsters.take_off(m)
		if where == "pyramid_floor":
			M.desert.open_door("the check")
			await M._wait(2.0)
		var his := func() -> Array: return M._monsters.list.filter(func(m): return is_instance_valid(m) and m.kind == kind and m.boss and not m.is_queued_for_deletion())
		if his.call().size() != 1:
			_is(false, "%s: %d of him as his floor is laid" % [kind, his.call().size()])
			continue
		var b = his.call()[0]
		var first := [b.max_life, snappedf(b.dmg_min, 0.1), snappedf(b.dmg_max, 0.1), b.world]
		for time in 2:
			b = his.call()[0]
			h.world = M._free_near(b.world + Vector2(6.5, 6.5))
			h.home = h.world
			var t := 0.0
			while t < 45.0 and (M.retry.is_empty() or t < 3.0):
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				if is_instance_valid(b) and M.retry.is_empty() and h.world.distance_to(b.world) > 3.5 and h._act == "":
					var to: Vector2 = (b.world - h.world).normalized() * 3.0 * M.get_process_delta_time()
					if M._monsters.clear(h.world.x + to.x, h.world.y + to.y, 0.3):
						h.world += to
			_is(not M.retry.is_empty(), "%s, time %d: the fight begun and noted (%.0f s)" % [kind, time + 1, t])
			await M._wait(6.0)
			if his.call().is_empty():
				_is(false, "%s is gone" % kind)
				break
			b = his.call()[0]
			b.life = b.max_life * 0.3
			await M._wait(0.5)
			h.unhurt = false
			h._invuln = 0.0
			h.life = 0.0
			h._fall()
			await _until(func(): return M._mini.open == "death", 8.0)
			_is(M._mini.open == "death" and M.fall_retry, "%s, time %d: he falls, and may fight again" % [kind, time + 1])
			M._mini._press("death")
			await M._wait(1.0)
			h.unhurt = true
			var L: Array = his.call()
			var ok: bool = L.size() == 1
			if ok:
				var m = L[0]
				ok = m.life == m.max_life and m.max_life == first[0] and snappedf(m.dmg_min, 0.1) == first[1] and snappedf(m.dmg_max, 0.1) == first[2] and m.world.distance_to(first[3]) < 0.1 and m.state == "sleep"
				print("DESERT   %s: life %d of %d (laid %d), blows %.1f to %.1f (laid %.1f to %.1f), %.1f from his place, %s" % [kind, m.life, m.max_life, first[0], m.dmg_min, m.dmg_max, first[1], first[2], m.world.distance_to(first[3]), m.state])
			_is(ok, "%s, time %d: he stands there whole, one of him (%d)" % [kind, time + 1, L.size()])
			if L.size() != 1:
				break
	print("DESERT DONE%s" % ("" if bad == 0 else ": %d WRONG" % bad))
