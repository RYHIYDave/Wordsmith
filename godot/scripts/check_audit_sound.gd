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
