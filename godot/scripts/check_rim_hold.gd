## THE RIM'S SHEET HELD ONLY WHERE IT IS SEEN (the memory way, 13 Dec 2026): the Shaft's Rim's picture (assets/rim/pics.png, 4096 x
## 1053, 16.5 MB of pixels) was held the whole game by the shards (shards.gd), on every story floor. Now let go off the Rim and off
## the endless levels. Here: (a) on floor 3, come from the Rim, it is no longer in hand; (b) at the Rim and on an endless level it
## is, and a boss's shard laid there does not wait on it; (c) the way back into the Rim from floor 3: its longest frame, three times
## with the sheet let go and three times with it kept in hand (by this check), so what the letting go costs that way is seen (the
## sheet asked for off the game's thread as the curtain falls: shards.gd coming).
##   --only=rimhold --shots=<dir>      prints "RIM HOLD: ..." lines and "RIM HOLD: right <n> / wrong <n>".
extends RefCounted

const SHEET := "res://assets/rim/pics.png"

var M
var h
var right := 0
var wrong := 0


func _line(ok: bool, what: String) -> void:
	if ok:
		right += 1
	else:
		wrong += 1
	print("RIM HOLD %s: %s" % ["right" if ok else "WRONG", what])


## The longest frame (real time, ms) while going to `where`, from the curtain falling to its lifting.
func _trip(where: String) -> float:
	var most := 0.0
	var last := Time.get_ticks_usec()
	M.go_to(where, "start")
	var t := 0.0
	while t < 3.0:
		await M.get_tree().process_frame
		var now := Time.get_ticks_usec()
		most = maxf(most, (now - last) / 1000.0)
		last = now
		t += M.get_process_delta_time()
		if not M._going and M.place == where and t > 0.5:
			break
	await M._wait(0.5)
	return most


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	await M._wait(0.6)
	_line(not ResourceLoader.has_cached(SHEET) and M.shards._sheet == null, "on %s before the Rim is open: the Rim's sheet not in hand (cached %s)" % [M.place, ResourceLoader.has_cached(SHEET)])
	M.open_endless(20)
	await _trip(M.home_place())
	_line(M.place == "rim" and ResourceLoader.has_cached(SHEET) and M.shards._sheet != null, "at the Rim (%s): its sheet in hand, the shards' too (%s)" % [M.place, M.shards._sheet != null])
	var off := []
	var on := []
	for i in 3:
		await _trip("floor3")
		if i == 0:
			_line(M.place == "floor3" and not ResourceLoader.has_cached(SHEET) and M.shards._sheet == null, "on floor 3 from the Rim (%s): the Rim's sheet let go (cached %s)" % [M.place, ResourceLoader.has_cached(SHEET)])
		off.append(await _trip("rim"))
		await _trip("floor3")
		var keep = load(SHEET)
		on.append(await _trip("rim"))
		keep = null
	off.sort()
	on.sort()
	print("RIM HOLD: the way back into the Rim from floor 3, its longest frame (ms): the sheet let go %s, the sheet kept %s" % [str(off.map(func(x): return snappedf(x, 0.1))), str(on.map(func(x): return snappedf(x, 0.1)))])
	_line(M.place == "rim" and M._curtain.color.a < 0.05, "back at the Rim (%s), the curtain lifted (%.2f)" % [M.place, M._curtain.color.a])
	M.enter_endless()
	await M._wait(3.0)
	var t0 := Time.get_ticks_usec()
	M.shards.lay(0, h.world + Vector2(1.5, 0.0))
	var lay_ms := (Time.get_ticks_usec() - t0) / 1000.0
	_line(M.in_endless and M.shards._sheet != null and lay_ms < 5.0, "on an endless level (%s, in endless %s): the sheet in hand; a shard laid in %.1f ms" % [M.place, M.in_endless, lay_ms])
	if dir != "":
		M.get_viewport().get_texture().get_image().save_png(dir.path_join("rimhold_endless_shard.png"))
	print("RIM HOLD: right %d / wrong %d" % [right, wrong])
