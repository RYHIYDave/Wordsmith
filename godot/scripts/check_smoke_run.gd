## THE RELEASE'S SMOKE RUN (`--only=smokerun --shots=<dir>`; the start screen and a new hero are check_title.gd's `title_live`): the
## game played plainly, a place at a time, for the whole log to be read for script errors: the town; floor 1 for a minute, the gear
## screen opened and shut; floor 12 for a minute; floor 7, him beside the Carrion Queen with her fight begun, and the pictures held
## in memory read there (Performance RENDER_TEXTURE_MEM_USED). He is not harmed (hero.gd unhurt). A line a place, and SMOKERUN.
extends RefCounted

var M
var h
var dir := ""
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("SMOKERUN %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _mb() -> float:
	return Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0


## `secs` of the game's own time, frame by frame.
func _play(secs: float) -> int:
	var t := 0.0
	var frames := 0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		frames += 1
	return frames


func run(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	h.unhurt = true
	# the town
	await M.go_to("town", "gate")
	await _play(10.0)
	await M._snap(dir + "/smoke_town.png")
	_line(M.place == "town" and h.alive, "the town, 10 s (%.0f MB of pictures)" % _mb())
	# floor 1, a minute, the gear screen opened and shut
	await M.go_to("floor1", "down")
	await _play(20.0)
	M._inv.toggle()
	await M._wait(2.0)
	await M._snap(dir + "/smoke_floor1_gear.png")
	var opened: bool = M._inv.visible
	M._inv.toggle()
	await _play(38.0)
	await M._snap(dir + "/smoke_floor1.png")
	_line(M.place == "floor1" and h.alive and opened and not M._inv.visible, "floor 1, a minute, the gear screen opened and shut (%.0f MB)" % _mb())
	# floor 12, a minute
	await M.go_to("floor12", "down")
	await _play(60.0)
	await M._snap(dir + "/smoke_floor12.png")
	_line(M.place == "floor12" and h.alive, "floor 12, a minute (%.0f MB)" % _mb())
	# floor 7: the Carrion Queen, her fight begun
	await M.go_to("floor7", "down")
	await _play(1.5)
	var far := _mb()
	var boss = M._d_boss()
	if boss == null or boss.kind != "queen":
		_line(false, "floor 7: no Carrion Queen found")
	else:
		var perch: Vector2 = boss.world
		h.world = M._free_near(perch + boss.face * 9.0)
		await _play(1.0)
		var at9 := _mb()
		h.world = M._free_near(perch + boss.face * 5.0)
		await _play(8.0)
		var begun: bool = not boss.waits
		await _play(4.0)
		var fight := _mb()
		await M._snap(dir + "/smoke_floor7_queen.png")
		_line(begun and h.alive, "floor 7, beside the Carrion Queen, her fight begun: pictures in memory %.0f MB (on arriving %.0f MB, 9 tiles off %.0f MB)" % [fight, far, at9])
		print("SMOKERUN TEXTURE_MEM floor7: arrived %.1f MB, 9 tiles off %.1f MB, her fight begun %.1f MB" % [far, at9, fight])
	print("SMOKERUN: %d checks, %s" % [n, "all OK" if bad.is_empty() else "WRONG: " + str(bad)])
