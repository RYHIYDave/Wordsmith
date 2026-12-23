## CROWDED FIGHTS CLIP AND CUT THEIR OWN SOUNDS OFF, MENDED (sfx.gd: the web game's guards, engine/audio.ts; the launch audit's sound
## part, docs/audit/2026-12-13/sound-music.md, its ten worst's 4). `--only=crowdsound --part=<check|mix|quiet>`.
##   check: the guards themselves, each a CROWDSOUND line, OK or WRONG, and a total:
##     a limiter on the Master bus (sfx.gd LIMITER); the same sound not started again inside 40 ms (sfx.gd SAME_GAP); a spoken line
##     (a boss's or the hero's, sfx.gd play_path, and his cries) not cut off by the blows after it (sfx.gd LINES: players of their
##     own); the pitch spread (sfx.gd SFX_PITCH_SPREAD) off, every take at its own pitch, and on, each within 4% of it.
##   mix: a crowd woken round the hero, who strikes and whirls at the nearest, for `--secs` s (20): each second, the sounds asked for,
##     started, and how many players were busy (CROWDMIX lines); filmed by tools/crowd_sound_films.sh with the movie writer.
##   quiet: one monster woken beside him (or, in town, nothing): its sounds as they come, for `--secs` s, for the film's loudness.
extends RefCounted

const Sfx := preload("res://scripts/sfx.gd")

var M
var h
var S
var n := 0
var bad := 0


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("CROWDSOUND %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	S = main.sfx
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	M.loot.taught = true
	await _wait(1.5)
	# (WS_SEED: the same fight again, to lay two runs beside each other)
	if OS.get_environment("WS_SEED") != "":
		seed(int(OS.get_environment("WS_SEED")))
	h.max_life = 1e9
	h.life = h.max_life
	match str(M._arg("part")):
		"mix":
			await _mix()
		"quiet":
			await _quiet()
		_:
			await _check()


func _players(bus: String) -> Array:
	var out: Array = []
	for c in S.get_children():
		if c is AudioStreamPlayer and str(c.bus) == bus:
			out.append(c)
	return out


func _check() -> void:
	# 1. THE LIMITER on Master, acting only above its ceiling
	var mi := AudioServer.get_bus_index("Master")
	var lim = null
	for i in AudioServer.get_bus_effect_count(mi):
		var e := AudioServer.get_bus_effect(mi, i)
		if e is AudioEffectHardLimiter and AudioServer.is_bus_effect_enabled(mi, i):
			lim = e
	_line(lim != null, "a limiter on the Master bus: %s" % ("ceiling %.1f dB, pre-gain %.1f dB" % [lim.ceiling_db, lim.pre_gain_db] if lim != null else "none"))
	_line(lim != null and is_zero_approx(lim.pre_gain_db) and lim.ceiling_db <= -0.1 and lim.ceiling_db >= -1.5,
		"it adds nothing below its ceiling (pre-gain 0 dB, ceiling between -1.5 and -0.1 dB)")
	# 2. THE SAME SOUND NOT AGAIN INSIDE 40 MS: five asked in one frame, one started; again 60 ms later, one more
	var was := int(S.played.get("hit", 0))
	for i in 5:
		S.play("hit", -12.0)
	var got := int(S.played.get("hit", 0)) - was
	_line(got == 1, "`hit` asked five times in one frame: started %d (one wanted)" % got)
	await _wait(0.07)
	was = int(S.played.get("hit", 0))
	S.play("hit", -12.0)
	got = int(S.played.get("hit", 0)) - was
	_line(got == 1, "`hit` asked again 70 ms later: started %d (one wanted)" % got)
	was = int(S.played.get("swing", 0))
	var was2 := int(S.played.get("hit", 0))
	S.play("swing", -12.0)
	S.play("hit", -12.0)
	_line(int(S.played.get("swing", 0)) - was == 1, "another sound in the same frame is not held back by it (`swing` started)")
	# 3. A SPOKEN LINE NOT CUT OFF: a boss's line begun, then 30 blows (more than the pool's players) inside its length
	await _wait(0.1)
	var path := "res://assets/voices/real/warden_0_1.ogg"
	S.play_path(path)
	await M.get_tree().process_frame
	var speaker = null
	for c in S.get_children():
		if c is AudioStreamPlayer and c.playing and c.stream != null and c.stream.resource_path == path:
			speaker = c
	_line(speaker != null, "the Warden's line \"On your knees!\" begun (%s)" % ("on a player" if speaker != null else "not found playing"))
	var names := ["hit", "swing", "slam", "atkBones", "hurt", "bones_hurt", "monster_die", "gold", "pickup", "fire", "frost", "zap",
		"shot", "explode", "whirl", "crit", "power", "rune", "atkTroll", "atkBat"]
	for i in 30:
		S.play(names[i % names.size()], -14.0)
		if i % 6 == 5:
			await M.get_tree().process_frame
	var still: bool = speaker != null and speaker.playing and speaker.stream != null and speaker.stream.resource_path == path
	_line(still, "after 30 blows started inside it, the line is still playing: %s" % still)
	# (the hero's cry, as he dies, likewise)
	S.voice(h.cls, "death")
	await M.get_tree().process_frame
	var cry = null
	for c in S.get_children():
		if c is AudioStreamPlayer and c.playing and str(c.bus) == "Voices" and c.stream != null and c.stream.resource_path.get_file().begins_with(h.cls + "_death"):
			cry = c
	for i in 30:
		S.play(names[(i + 7) % names.size()], -14.0)
		if i % 6 == 5:
			await M.get_tree().process_frame
	var cry_on: bool = cry != null and cry.playing and cry.stream.resource_path.get_file().begins_with(h.cls + "_death")
	_line(cry_on, "his death cry, then 30 blows: still playing: %s" % cry_on)
	# 4. THE PITCH SPREAD: off, every take at its own pitch; on, within 4%, and not all the same
	await _wait(0.1)
	var can: bool = S.has_method("set_pitch_spread")
	if can:
		S.set_pitch_spread(false)
	var off_p: Array = []
	for i in 12:
		S.play(names[i], -20.0)
		await _wait(0.05)
	for c in _players("Effects"):
		off_p.append(snappedf(c.pitch_scale, 0.0001))
	_line(off_p.all(func(p): return is_equal_approx(p, 1.0)), "pitch spread OFF (its switch as it ships): every player at pitch 1.0: %s" % [off_p])
	if can:
		S.set_pitch_spread(true)
	var on_p: Array = []
	for i in 24:
		S.play(names[i % names.size()], -20.0)
		on_p.append(float(S.get("last_pitch")) if S.get("last_pitch") != null else 1.0)
		await _wait(0.05)
	var lo: float = on_p.min()
	var hi: float = on_p.max()
	_line(lo >= 0.96 - 1e-6 and hi <= 1.04 + 1e-6 and hi - lo > 0.01, "pitch spread ON: 24 takes between %.3f and %.3f (within 0.96 to 1.04, and spread)" % [lo, hi])
	if can:
		S.set_pitch_spread(false)
	await _wait(0.1)
	print("CROWDSOUND: %d checks, %d WRONG" % [n, bad])


## (the audit's crowd: what each second asked for, started and kept busy)
var _last := {}
var _starts := 0
## (a sound cut off: its player started on another while it still had more than 50 ms to play)
var _cuts := 0
func _poll() -> void:
	for p in S.get_children():
		if not (p is AudioStreamPlayer):
			continue
		var key: int = p.get_instance_id()
		var was = _last.get(key, null)
		var path := ""
		if p.stream != null:
			path = p.stream.resource_path
		var pos: float = p.get_playback_position() if p.playing else -1.0
		if p.playing and (was == null or was[0] != path or pos + 0.02 < float(was[1])):
			_starts += 1
			if was != null and float(was[1]) < 1e8 and was.size() > 2 and float(was[2]) - float(was[1]) > 0.05:
				_cuts += 1
		var length: float = p.stream.get_length() if p.stream != null else 0.0
		_last[key] = [path, pos if p.playing else 1e9, length]


func _busy() -> int:
	var c := 0
	for p in S.get_children():
		if p is AudioStreamPlayer and p.playing:
			c += 1
	return c


func _mix() -> void:
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 20.0
	var k := 0
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and o.world.distance_to(h.world) < 30.0 and k < 25:
			o.world = h.world + Vector2(randf_range(-3.0, 3.0), randf_range(-3.0, 3.0))
			M._monsters.wake(o)
			k += 1
	print("CROWDMIX %d woken round him" % k)
	h.unhurt = true
	var t := 0.0
	var asked0 := _asked()
	var most := 0
	var busiest := 0
	var all := 0
	var sec := 0
	var cuts_all := 0
	while t < secs:
		h.max_life = 1e9
		h.life = h.max_life
		var near = null
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and (near == null or o.world.distance_to(h.world) < near.world.distance_to(h.world)):
				near = o
		if near != null and (near.world - h.world).length() > 0.01:
			h._turn((near.world - h.world).normalized())
		h.auto_attack = true
		h.auto_whirl = true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_poll()
		most = maxi(most, _busy())
		if int(t) > sec:
			sec = int(t)
			var asked := _asked() - asked0
			asked0 = _asked()
			print("CROWDMIX t=%d asked %d started %d cut off %d busy at most %d" % [sec, asked, _starts, _cuts, most])
			cuts_all += _cuts
			_cuts = 0
			busiest = maxi(busiest, _starts)
			all += _starts
			_starts = 0
			most = 0
	print("CROWDMIX done: %d started in %.0f s, the busiest second %d, %d cut off" % [all, secs, busiest, cuts_all])


func _asked() -> int:
	return int(S.get("asked")) if S.get("asked") != null else 0


func _quiet() -> void:
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 12.0
	if M.place != "town":
		var one = null
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and not o.boss and o.kind == "skeleton":
				one = o
				break
		for o in M._monsters.list:
			if is_instance_valid(o) and o != one:
				o.process_mode = Node.PROCESS_MODE_DISABLED
		if one != null:
			one.world = h.world + Vector2(1.6, 0.0)
			M._monsters.wake(one)
	h.unhurt = true
	var t := 0.0
	while t < secs:
		h.max_life = 1e9
		h.life = h.max_life
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	print("CROWDQUIET done, %.0f s" % secs)
