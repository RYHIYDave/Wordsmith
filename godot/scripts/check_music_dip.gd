## THE MUSIC DIPPED UNDER A SPOKEN LINE, CHECKED (music.gd MUSIC_DIP, DIP; sfx.gd play_path). `--only=musicdip --place=floor1`.
## The floor's music playing (its walk, and its fight woken), a Warrior's line said as speech.gd says one, and the music's tracks read:
##   off: no track's level moves with a line; on: down DIP.db within DIP.fall, held while the line lasts, back within DIP.rise after it;
##   two lines, the second begun while it is down: down till the second has ended, back once; and where it must not stay down: a
##   line cut short, a floor changed in the middle of a line, the hero's death in the middle of one, the game paused in the middle
##   of one; the options' MUSIC slider (the Music bus) and the effects (a blow) not touched by it. MUSICDIP lines, OK or WRONG.
extends RefCounted

const LINE := "res://assets/voices/real/warden_0_1.ogg"

var M
var n := 0
var bad := 0
var _ups := 0
var _was_down := false


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("MUSICDIP %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _secs(s: float) -> void:
	var t := 0.0
	while t < s:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_watch()


## (counts the times the dip has come back up)
func _watch() -> void:
	var down: bool = float(M.music.get("dip_db") if M.music.get("dip_db") != null else 0.0) < -0.5
	if _was_down and not down:
		_ups += 1
	_was_down = down


## The music's tracks: [file, its own gain in dB, its volume now]
func _tracks() -> Array:
	var out: Array = []
	for c in M.music.get_children():
		if c is AudioStreamPlayer and c.playing and c.stream != null and "gain" in c:
			out.append([c.stream.resource_path.get_file(), linear_to_db(maxf(float(c.gain), 0.00001)), c.volume_db])
	return out


## How far below its own gain each track is now (the most of them), dB.
func _under() -> float:
	var most := 0.0
	for t in _tracks():
		if float(t[1]) > -60.0:
			most = minf(most, float(t[2]) - float(t[1]))
	return most


## (the dip's numbers, as music.gd has them; before the mend, the ones wanted)
func _D() -> Dictionary:
	return M.music.get_script().get_script_constant_map().get("DIP", {"db": -6.0, "fall": 0.05, "rise": 0.4})


func _dip_set(on: bool) -> void:
	if M.music.has_method("set_dip"):
		M.music.set_dip(on)


func _say() -> float:
	var st = load(LINE)
	M.sfx.play_path(LINE)
	return float(st.get_length())


func run(main, hero, _dir: String) -> void:
	M = main
	if str(M._arg("part")) == "film":
		await film(main, hero)
		return
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	M.loot.taught = true
	hero.unhurt = true
	await _secs(2.0)
	var len_ := float(load(LINE).get_length())
	var mi := AudioServer.get_bus_index("Music")
	var ei := AudioServer.get_bus_index("Effects")
	var bus0 := [AudioServer.get_bus_volume_db(mi), AudioServer.get_bus_volume_db(ei)]
	# OFF
	_dip_set(false)
	var before := _tracks()
	_say()
	await _secs(0.3)
	_line(absf(_under()) < 0.01 and not before.is_empty(), "OFF: a line said, the music's level untouched (%.2f dB under its own; tracks %s)" % [_under(), before.map(func(t): return t[0])])
	await _secs(len_ + 0.5)
	# ON: down, held, back
	_dip_set(true)
	_say()
	await _secs(float(_D()["fall"]) + 0.05)
	_line(absf(_under() - float(_D()["db"])) < 0.2, "ON: within %.2f s of the line the music is down %.1f dB (wanted %.1f)" % [float(_D()["fall"]) + 0.05, _under(), float(_D()["db"])])
	await _secs(maxf(0.0, len_ - 0.3))
	_line(absf(_under() - float(_D()["db"])) < 0.2, "ON: still down near the line's end (%.1f dB, the line %.2f s)" % [_under(), len_])
	await _secs(0.3 + float(_D()["rise"]) + 0.1)
	_line(absf(_under()) < 0.05, "ON: back within %.2f s after the line (%.2f dB)" % [float(_D()["rise"]), _under()])
	# TWO LINES
	_ups = 0
	_say()
	await _secs(len_ * 0.6)
	_say()
	await _secs(len_ * 0.6)
	_line(_under() < -5.0, "two lines, the second begun while it is down: still down after the first has ended (%.1f dB)" % _under())
	await _secs(len_ * 0.4 + float(_D()["rise"]) + 0.2)
	_line(absf(_under()) < 0.05 and _ups == 1, "back after the second, and once only (up %d time(s))" % _ups)
	# A BLOW: not dipped, nothing dipped by it
	M.sfx.play("hit")
	await _secs(0.2)
	_line(absf(_under()) < 0.01, "a blow (`hit`) does not dip the music (%.2f dB)" % _under())
	# A LINE CUT SHORT
	_say()
	await _secs(0.1)
	for c in M.sfx.get_children():
		if c is AudioStreamPlayer and c.stream != null and c.stream.resource_path == LINE:
			c.stop()
	await _secs(len_ + float(_D()["rise"]) + 0.2)
	_line(absf(_under()) < 0.05, "a line cut short: the music back (%.2f dB)" % _under())
	# A FLOOR CHANGED IN THE MIDDLE OF A LINE
	_say()
	await _secs(0.2)
	await M.go_to("floor2", "down")
	await _secs(len_ + float(_D()["rise"]) + 0.5)
	_line(absf(_under()) < 0.05 and not _tracks().is_empty(), "a floor changed in the middle of a line: floor 2's music at its own level (%.2f dB, %s)" % [_under(), _tracks().map(func(t): return t[0])])
	# THE GAME PAUSED IN THE MIDDLE OF A LINE
	_say()
	await _secs(0.2)
	M.get_tree().paused = true
	await _secs(len_ + float(_D()["rise"]) + 0.5)
	var paused_under := _under()
	M.get_tree().paused = false
	await _secs(0.3)
	_line(absf(paused_under) < 0.05 and absf(_under()) < 0.05, "paused in the middle of a line: back while paused (%.2f dB) and after (%.2f dB)" % [paused_under, _under()])
	# HIS DEATH IN THE MIDDLE OF A LINE
	_say()
	await _secs(0.2)
	M.hero.unhurt = false
	M.hero.max_life = 10.0
	M.hero.life = 1.0
	M.hero.hurt_by(1000.0, "phys", [], {}, null, Vector2.INF, true)
	await _secs(len_ + float(_D()["rise"]) + 0.5)
	_line(absf(_under()) < 0.05, "his death in the middle of a line: the music back (%.2f dB, %s)" % [_under(), _tracks().map(func(t): return t[0])])
	# THE OPTIONS' SLIDER AND THE EFFECTS' BUS: untouched throughout
	_line(is_equal_approx(AudioServer.get_bus_volume_db(mi), bus0[0]) and is_equal_approx(AudioServer.get_bus_volume_db(ei), bus0[1]),
		"the Music and Effects buses (the options' sliders) untouched: %.1f, %.1f dB" % [AudioServer.get_bus_volume_db(mi), AudioServer.get_bus_volume_db(ei)])
	_dip_set(false)
	print("MUSICDIP: %d checks, %d WRONG" % [n, bad])


## (the film for his ear: floor 1's fight on, a Warrior's line at 3 s; --part=film)
func film(main, hero) -> void:
	M = main
	for f in ["met", "quick", "slow", "evade", "flask"]:
		M.guide.set(f, true)
	M.loot.taught = true
	hero.unhurt = true
	var near = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not o.boss and (near == null or o.world.distance_to(hero.world) < near.world.distance_to(hero.world)):
			near = o
	if near != null:
		near.world = hero.world + Vector2(4.0, 0.0)
		M._monsters.wake(near)
	await _secs(3.0)
	print("MUSICDIP film: fight music %s, the line at 3 s" % M.music.fighting())
	M.sfx.play_path("res://assets/voices/hero/warrior_0.ogg")
	await _secs(1.4)
	M.sfx.play_path("res://assets/voices/hero/warrior_5.ogg")
	await _secs(3.6)
	print("MUSICDIP film done")
