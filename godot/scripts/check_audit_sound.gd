## THE LAUNCH AUDIT, SOUND AND MUSIC (docs/audit/2026-12-13/sound-music.md): measures only, changes nothing the game does.
## `--only=auditsound --part=<foes|places|mix> --place=<floor>`; on the report branch audit/sound-music only.
##   foes: each kind of monster on the floor, one at a time, set beside the hero (he cannot die), woken; what every audio player
##     starts in its first 12 s awake, then as it is killed, is printed (AUDITSND lines): the effect's name or the voice file.
##   places: the music each place plays (music.gd: which track, whether it is playing).
##   mix: every monster within 9 tiles woken onto him at once, for `--secs` seconds (default 20), the peak count of players
##     playing at once printed each second (the film of it is the movie writer's, run by tools/audit/sound-music/mix_film.sh).
extends RefCounted

var M
var h
var S
var _last := {}


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_poll()


var _log: Array = []
## Every player under the sound player and the music: a start seen (a new stream, or its position gone back).
func _poll() -> void:
	for p in _players():
		var key: int = p.get_instance_id()
		var was = _last.get(key, null)
		var path := ""
		if p.stream != null:
			path = p.stream.resource_path.get_file()
		var pos: float = p.get_playback_position() if p.playing else -1.0
		if p.playing and (was == null or was[0] != path or pos + 0.02 < float(was[1])):
			_log.append("%s@%s" % [path.get_basename(), str(p.bus)])
		_last[key] = [path, pos if p.playing else 1e9]


func _players() -> Array:
	var out: Array = []
	for n in S.get_children():
		if n is AudioStreamPlayer:
			out.append(n)
	return out


func _playing_now() -> int:
	var c := 0
	for p in _players():
		if p.playing:
			c += 1
	return c


func _take() -> String:
	var counts := {}
	for s in _log:
		counts[s] = int(counts.get(s, 0)) + 1
	_log = []
	var parts: Array = []
	for k in counts:
		parts.append("%s x%d" % [k, counts[k]] if counts[k] > 1 else k)
	return ", ".join(parts) if not parts.is_empty() else "(nothing)"


func _hold_hero() -> void:
	h.max_life = 1e9
	h.life = h.max_life


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	S = main.sfx
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	M.loot.taught = true
	await _wait(2.0)
	_hold_hero()
	var part := str(M._arg("part"))
	if part == "" or part == "foes":
		await _foes()
	elif part == "mix":
		await _mix()
	elif part == "joins":
		await _joins()
	elif part == "first":
		await _first()
	elif part == "places":
		print("AUDITSND place %s music: walk %s fight %s" % [M.place, _track(M.music._walk), _track(M.music._fight)])
		await _wait(3.0)
		print("AUDITSND place %s after 3 s: walk %s fight %s, heard %s" % [M.place, _track(M.music._walk), _track(M.music._fight), _take()])


func _track(t) -> String:
	if t == null or not is_instance_valid(t):
		return "none"
	return "%s (%s, %.1f dB)" % [t.stream.resource_path.get_file() if t.stream != null else "?", "playing" if t.playing else "stopped", t.volume_db]


func _foes() -> void:
	var seen := {}
	var list: Array = []
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not seen.has(o.kind):
			seen[o.kind] = true
			list.append(o)
	print("AUDITSND floor %d kinds %s" % [M.map.depth if M.map != null else -1, seen.keys()])
	for m in list:
		if not is_instance_valid(m) or m.dead:
			continue
		# (the others held still and asleep, far from him)
		for o in M._monsters.list:
			if is_instance_valid(o) and o != m and not o.dead:
				o.process_mode = Node.PROCESS_MODE_DISABLED
		m.process_mode = Node.PROCESS_MODE_INHERIT
		h.world = m.world + Vector2(1.6, 0.0)
		_hold_hero()
		await _wait(0.3)
		_take()
		M._monsters.wake(m)
		await _wait(0.5)
		var woke := _take()
		var t := 0.0
		while t < 12.0 and is_instance_valid(m) and not m.dead:
			_hold_hero()
			h.world = m.world + Vector2(1.6, 0.0) if h.world.distance_to(m.world) > 3.0 else h.world
			await _wait(0.5)
			t += 0.5
		var fight := _take()
		var hits := ""
		if is_instance_valid(m) and not m.dead:
			for i in 6:
				m.damage(m.max_life * 0.06, "phys", i == 0)
				await _wait(0.4)
			hits = _take()
			m.damage(m.max_life * 10.0, "phys", true)
		await _wait(2.5)
		var died := _take()
		print("AUDITSND foe %s (%s)%s | wake: %s | 12 s awake: %s | struck: %s | killed: %s" % [m.kind if is_instance_valid(m) else "?",
			str(m.def.get("name", "")) if is_instance_valid(m) else "", " BOSS" if is_instance_valid(m) and m.boss else "", woke, fight, hits, died])
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.process_mode = Node.PROCESS_MODE_INHERIT


func _mix() -> void:
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 20.0
	var n := 0
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.world.distance_to(h.world) < 30.0 and n < 25:
			o.world = h.world + Vector2(randf_range(-3.0, 3.0), randf_range(-3.0, 3.0))
			M._monsters.wake(o)
			n += 1
	print("AUDITSND mix: %d woken round him" % n)
	var t := 0.0
	var most := 0
	var sec_most := 0
	var starts := 0
	h.unhurt = true
	while t < secs:
		_hold_hero()
		# (he fights as the autopilot has him: check_autorun.gd, facing the nearest)
		var near = null
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and (near == null or o.world.distance_to(h.world) < near.world.distance_to(h.world)):
				near = o
		if near != null:
			var to: Vector2 = near.world - h.world
			if to.length() > 0.01:
				h._turn(to.normalized())
		h.auto_attack = true
		h.auto_whirl = true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_poll()
		sec_most = maxi(sec_most, _playing_now())
		if fmod(t, 1.0) < M.get_process_delta_time():
			starts += _log.size()
			print("AUDITSND mix t=%.0f players playing at most %d of %d, starts this second %d: %s" % [t, sec_most, S.VOICES, _log.size(), _take()])
			most = maxi(most, sec_most)
			sec_most = 0
	print("AUDITSND mix done: at most %d of %d players at once, %d starts in %.0f s" % [most, S.VOICES, starts, secs])


# --- THE SECOND PASS: the music's joins in play, and the first minutes as a new Warrior -------------------------------------------

var _clock0 := 0.0
## (the film's clock: --fixed-fps 30, so a frame is 1/30 s of the film, whatever real time does under the movie writer)
func _now() -> float:
	return Engine.get_process_frames() / 30.0

var _mlast := {}
var _msilent := false
## The music each frame: every player under music.gd, its file, where it is, its gain; a line for each change (a track started,
## stopped, gone back to its top, or the whole music silent).
func _music_watch(tag: String) -> void:
	var t := _now()
	var heard := 0.0
	var now := {}
	for n in M.music.get_children():
		if n is AudioStreamPlayer and n.playing and n.stream != null:
			var f: String = n.stream.resource_path.get_file()
			var g: float = db_to_linear(n.volume_db)
			heard += g
			now[n.get_instance_id()] = [f, n.get_playback_position(), g]
	for k in now:
		if not _mlast.has(k):
			print("AUDITJOIN %.2f %s START %s at %.2f s, gain %.2f" % [t, tag, now[k][0], now[k][1], now[k][2]])
		elif float(now[k][1]) + 0.5 < float(_mlast[k][1]) and float(_mlast[k][1]) < 1e5:
			print("AUDITJOIN %.2f %s WENT BACK %s from %.2f to %.2f s" % [t, tag, now[k][0], _mlast[k][1], now[k][1]])
	for k in _mlast:
		if not now.has(k):
			print("AUDITJOIN %.2f %s STOP %s" % [t, tag, _mlast[k][0]])
	var silent := heard < 0.02
	if silent != _msilent:
		print("AUDITJOIN %.2f %s %s (all music gain %.3f)" % [t, tag, "MUSIC SILENT" if silent else "MUSIC BACK", heard])
	_mlast = now
	_msilent = silent


func _wait_m(secs: float, tag: String) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_poll_t(tag)
		_music_watch(tag)


## Every sound started, with its time (the effects' and voices' players).
func _poll_t(tag: String) -> void:
	var t := _now()
	for p in _players():
		var key: int = p.get_instance_id()
		var was = _last.get(key, null)
		var path := ""
		if p.stream != null:
			path = p.stream.resource_path.get_file()
		var pos: float = p.get_playback_position() if p.playing else -1.0
		if p.playing and (was == null or was[0] != path or pos + 0.02 < float(was[1])):
			print("AUDITSTART %.3f %s %s %s" % [t, tag, path.get_basename(), str(p.bus)])
		_last[key] = [path, pos if p.playing else 1e9]


func _joins() -> void:
	_clock0 = Time.get_ticks_msec() / 1000.0
	h.unhurt = true
	# (the title, and a new Warrior picked: begins in town. In the game the title is raised before the place's music has begun
	# (main.gd _ready pauses the game under it): the place's walk this check had begun is let go of first, so that it is as there)
	M.music.level_music("", false, 0.0)
	await _wait_m(1.0, "before")
	var ts = M.title_up("town")
	await _wait_m(6.0, "title")
	ts.picked.emit("warrior", "normal")
	await _wait_m(8.0, "title->town")
	await M.go_to("floor1", "stairs")
	await _wait_m(8.0, "town->floor1")
	# (a fight: the nearest woken onto him)
	var near = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not o.boss and (near == null or o.world.distance_to(M.hero.world) < near.world.distance_to(M.hero.world)):
			near = o
	if near != null:
		near.world = M.hero.world + Vector2(1.5, 0)
		M._monsters.wake(near)
	await _wait_m(4.0, "fight")
	if near != null and is_instance_valid(near) and not near.dead:
		near.damage(near.max_life * 10.0, "phys", true)
	await _wait_m(9.0, "fight over")
	# (floor 1 to floor 2, down its stairs)
	await M.go_to("floor2", "down")
	await _wait_m(8.0, "floor1->floor2")
	# (to its boss, the Headsman: set beside him, woken)
	var boss = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.boss:
			boss = o
	if boss != null:
		M.hero.world = boss.world + Vector2(2.0, 0)
		M._monsters.wake(boss)
	await _wait_m(8.0, "boss")
	if boss != null and is_instance_valid(boss) and not boss.dead:
		boss.damage(boss.max_life * 10.0, "phys", true)
	await _wait_m(8.0, "boss fallen")
	# (his death: the fall, the card, his button; in a check he is up again where he came in, main.gd death_done)
	M.hero.unhurt = false
	M.hero.max_life = 10.0
	M.hero.life = 1.0
	M.hero.hurt_by(1000.0, "phys", [], {}, null, Vector2.INF, true)
	await _wait_m(6.0, "death")
	if M.get_tree().paused or true:
		M.death_done()
	await _wait_m(6.0, "back up")
	# (the app put away: what main.gd does on NOTIFICATION_APPLICATION_PAUSED outside the checks, the pause panel; then back)
	if M._mini != null:
		M._mini.show_panel("pause")
	await _wait_m(5.0, "paused")
	if M._mini != null:
		M._mini.show_panel("")
	M.get_tree().paused = false
	await _wait_m(5.0, "unpaused")
	# (floor 2 back to town)
	await M.go_to("town", "gate")
	await _wait_m(6.0, "floor2->town")
	print("AUDITJOIN done")


func _first() -> void:
	_clock0 = Time.get_ticks_msec() / 1000.0
	if M._arg("notitle") == "1":
		# (straight onto floor 1 as the autopilot's own runs begin (check_autorun.gd): after a pick from the start screen in a check
		# the autopilot's hero stood still; the title to the game is the joins film's)
		var AR0 = preload("res://scripts/check_autorun.gd").new()
		AR0.M = M
		AR0.h = M.hero
		AR0.dir = M._arg("shots")
		var stop0 := [false]
		var watch0 := func() -> void:
			while not stop0[0]:
				await M.get_tree().process_frame
				_poll_t("floor1")
				_music_watch("floor1")
		watch0.call()
		var r0 = await AR0._play(1, 1.0)
		stop0[0] = true
		print("AUDITFIRST floor 1 played: %s" % str(r0))
		await _wait_m(3.0, "after")
		print("AUDITFIRST done")
		return
	M.music.level_music("", false, 0.0)
	await _wait_m(1.0, "before")
	var ts = M.title_up("town")
	await _wait_m(8.0, "title")
	ts.picked.emit("warrior", "normal")
	await _wait_m(20.0, "town")
	await M.go_to("floor1", "stairs")
	# (the lessons a new player is walked through taken as done, as every check has them: else the autopilot stands waiting on
	# them; what is filmed is a player who has had them)
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	M.loot.taught = true
	await _wait_m(4.0, "arrive")
	var AR = preload("res://scripts/check_autorun.gd").new()
	AR.M = M
	AR.h = M.hero
	AR.dir = M._arg("shots")
	var stop := [false]
	var watch := func() -> void:
		while not stop[0]:
			await M.get_tree().process_frame
			_poll_t("floor1")
			_music_watch("floor1")
	watch.call()
	var r = await AR._play(1, 1.0)
	stop[0] = true
	print("AUDITFIRST floor 1 played: %s" % str(r))
	await _wait_m(4.0, "after")
	print("AUDITFIRST done")
