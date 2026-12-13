## THE AUDIO OPTIONS, CHECKED (--only=audiooptions; audio_opts.gd, title.gd's page "audio", minimap.gd's pause panel), a line a
## step (OK or WRONG), pictured as it goes (with --shots), in two runs of the game as if the app were started again:
##   THE BUSES: Music, Effects and Voices, each sent on to Master, each at 0 dB (nothing changed at full volume). THE ROUTING: the
##   title theme and the place's walk on Music; a hit (and a click) on Effects; the hero's death cry and a spoken line on Voices.
##   THE SWITCH OFF: the options as they were (SOUND: ON), the pause panel's "Sound on". ON: AUDIO in their place.
##   THE START SCREEN: OPTIONS, AUDIO: the page, its four sliders. Each slider pressed half way: its bus at half (-6 dB), the
##   others as they were; dragged (pictured while held) and let go: where it was let go, kept in the device's settings file. At
##   the far left: OFF, its bus muted; 2%: OFF still; 3%: on again. A finger's touch and drag (touch.gd) moves one as a mouse's.
##   The arrow keys: down a row, right 5%. BACK: the options again.
##   THE PAUSE PANEL: "Audio" in its middle; pressed, the sliders in the panel; each one moves its bus; Back, the pause panel.
##   KEPT WITH THE DEVICE: user://touch.cfg's "audio" section holds the four levels; the hero's save holds none of them.
##   STARTED AGAIN (the scene begun afresh, every bus first put back to full): the four levels read back as the game starts.
## Then the sum, AUDIO OPTIONS.
extends RefCounted

const AudioOpts := preload("res://scripts/audio_opts.gd")
const Save := preload("res://scripts/save.gd")

## (which run of the app this is; the checks' lines so far)
static var stage := 0
static var n := 0
static var bad: Array = []

var M
var dir := ""
var shot := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("AUDIO %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _snap(name: String) -> void:
	if dir == "":
		return
	shot += 1
	await M._snap("%s/a%d%02d_%s.png" % [dir, stage, shot, name])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


static func _db(bus: String) -> float:
	return AudioServer.get_bus_volume_db(AudioServer.get_bus_index(bus))


static func _muted(bus: String) -> bool:
	return AudioServer.is_bus_mute(AudioServer.get_bus_index(bus))


## (a bus at a level: its loudness that level's, muted only at 0)
static func _at(bus: String, pct: int) -> bool:
	if int(AudioOpts.level[bus]) != pct:
		return false
	if pct == 0:
		return _muted(bus)
	return not _muted(bus) and absf(_db(bus) - linear_to_db(pct / 100.0)) < 0.01


static func _levels() -> String:
	return ", ".join(AudioOpts.BUSES.map(func(b): return "%s %s" % [b, AudioOpts.shown(b)]))


## The player sfx.gd used last: its bus.
func _last_bus() -> String:
	var s = M.sfx
	# (the spoken lines have players of their own since the crowd mend, sfx.gd LINES: the one started last, whichever it is)
	if s.get("last_player") != null:
		return str(s.last_player.bus)
	return str(s._voices[(s._next - 1 + s.VOICES) % s.VOICES].bus)


## Every level back to 100, and the buses to full (as a fresh start of the app has them, before anything is read back).
static func _all_full() -> void:
	for b in AudioOpts.BUSES:
		AudioOpts.level[b] = 100
		var i := AudioServer.get_bus_index(b)
		if i >= 0:
			AudioServer.set_bus_volume_db(i, 0.0)
			AudioServer.set_bus_mute(i, false)


## A slider's track on the start screen's audio page (`ts`) or the pause panel's (`mm`): the game pixel at `pct` of it.
func _x_at(track: Rect2, pct: float) -> Vector2:
	return Vector2(track.position.x + track.size.x * pct / 100.0, track.get_center().y)


func _title_track(ts, i: int) -> Rect2:
	var L: Dictionary = ts._audio_layout()
	return AudioOpts.parts(L["rows"][i], L["lw"])["track"]


func _pause_track(mm, i: int) -> Rect2:
	var L: Dictionary = mm._audio_layout(floorf(mm.size.x / 2.0), floorf(mm.size.y / 2.0))
	return AudioOpts.parts(L["rows"][i], L["lw"])["track"]


func _key(k: int) -> void:
	var e := InputEventKey.new()
	e.keycode = k
	e.physical_keycode = k
	e.pressed = true
	Input.parse_input_event(e)
	await _frames(2)
	var u := InputEventKey.new()
	u.keycode = k
	u.physical_keycode = k
	u.pressed = false
	Input.parse_input_event(u)
	await _frames(2)


func _touch(idx: int, p: Vector2, pressed: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = idx
	e.position = p * 2.0
	e.pressed = pressed
	Input.parse_input_event(e)
	await _frames(2)


func _mouse(p: Vector2, pressed: bool) -> void:
	var e := InputEventMouseButton.new()
	e.button_index = MOUSE_BUTTON_LEFT
	e.pressed = pressed
	e.button_mask = MOUSE_BUTTON_MASK_LEFT if pressed else 0
	e.position = p * 2.0
	e.global_position = p * 2.0
	Input.parse_input_event(e)
	await _frames(2)


func _mouse_move(p: Vector2) -> void:
	var e := InputEventMouseMotion.new()
	e.button_mask = MOUSE_BUTTON_MASK_LEFT
	e.position = p * 2.0
	e.global_position = p * 2.0
	Input.parse_input_event(e)
	await _frames(2)


func _drag(idx: int, p: Vector2) -> void:
	var e := InputEventScreenDrag.new()
	e.index = idx
	e.position = p * 2.0
	Input.parse_input_event(e)
	await _frames(2)


func run(main, hero, d: String) -> void:
	M = main
	dir = d
	await _frames(10)
	if stage == 1:
		await _again()
		return
	n = 0
	bad = []
	# THE BUSES
	var buses_ok := true
	for b in ["Music", "Effects", "Voices"]:
		var i := AudioServer.get_bus_index(b)
		buses_ok = buses_ok and i > 0 and str(AudioServer.get_bus_send(i)) == "Master" and absf(AudioServer.get_bus_volume_db(i)) < 0.001 and not AudioServer.is_bus_mute(i)
	_line(buses_ok and absf(_db("Master")) < 0.001, "the buses: Music, Effects and Voices, each sent on to Master, each at 0 dB (Master too): nothing changed at full volume")
	# THE ROUTING
	M.sfx.play("hit")
	var hit := _last_bus()
	M.sfx.play("click")
	var click := _last_bus()
	M.sfx.voice(M.hero.cls, "death")
	var cry := _last_bus()
	var spoken := ""
	var line_path := ""
	for f in DirAccess.get_files_at("res://assets/voices/hero"):
		if f.ends_with(".ogg") or f.ends_with(".mp3"):
			line_path = "res://assets/voices/hero/" + f
			break
	if line_path != "":
		M.sfx.play_path(line_path)
		spoken = _last_bus()
	var music_buses: Array = []
	for c in M.music.get_children():
		if c is AudioStreamPlayer:
			music_buses.append(str(c.bus))
	M.music.title_music(true)
	await _frames(2)
	for c in M.music.get_children():
		if c is AudioStreamPlayer and not str(c.bus) in music_buses:
			music_buses.append(str(c.bus))
	M.music.title_music(false)
	_line(hit == "Effects" and click == "Effects", "a hit on Effects (%s), a click on Effects (%s)" % [hit, click])
	_line(cry == "Voices" and spoken == "Voices", "the hero's death cry on Voices (%s), a spoken line (%s) on Voices (%s)" % [cry, line_path.get_file(), spoken])
	_line(not music_buses.is_empty() and music_buses.all(func(x): return x == "Music"), "the music (the place's walk and the title theme) on Music: %s" % ", ".join(music_buses))
	# THE SWITCH OFF (on in the game since his yes, 2 Dec 2026: put off here to see the options as they were)
	AudioOpts.AUDIO_OPTIONS = false
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await _frames(3)
	ts._pressed("options")
	await _frames(2)
	var ids_off: Array = ts._items().map(func(m): return m[0])
	_line(not AudioOpts.AUDIO_OPTIONS and ids_off.has("mute") and not ids_off.has("audio"), "the switch off: the options as they were (%s)" % ", ".join(ts._items().map(func(m): return m[1])))
	# ON
	AudioOpts.AUDIO_OPTIONS = true
	await _frames(2)
	var ids_on: Array = ts._items().map(func(m): return m[0])
	_line(ids_on[0] == "audio" and not ids_on.has("mute"), "the switch on: AUDIO in SOUND's place (%s)" % ", ".join(ts._items().map(func(m): return m[1])))
	await _snap("options_audio")
	ts._pressed("audio")
	await _frames(3)
	await _snap("title_audio")
	_line(ts.page == "audio" and ts._audio_layout()["rows"].size() == 4, "AUDIO pressed: its page, four sliders (MASTER, MUSIC, EFFECTS, VOICES): %s" % _levels())
	# EACH SLIDER, HALF WAY
	for i in 4:
		var b: String = AudioOpts.BUSES[i]
		var before := {}
		for o in AudioOpts.BUSES:
			before[o] = [_db(o), _muted(o)]
		ts.press_at(_x_at(_title_track(ts, i), 50))
		await _frames(3)
		var others := true
		for o in AudioOpts.BUSES:
			if o != b:
				others = others and absf(_db(o) - float(before[o][0])) < 0.001 and _muted(o) == before[o][1]
		_line(_at(b, 50) and others, "%s pressed half way: its bus at 50%% (%.2f dB), the others as they were" % [b, _db(b)])
		ts.press_at(_x_at(_title_track(ts, i), 100))
		await _frames(3)
	# DRAGGED, LET GO, KEPT
	ts.audio_press(_x_at(_title_track(ts, 1), 80))
	await _frames(2)
	ts.audio_drag(_x_at(_title_track(ts, 1), 35))
	ts.pointer = _x_at(_title_track(ts, 1), 35)
	await _frames(3)
	await _snap("title_audio_dragging_music")
	var held: bool = ts.aud_drag == 1 and _at("Music", 35)
	ts.audio_release()
	ts.pointer = Vector2(-50, -50)
	await _frames(2)
	var cf := ConfigFile.new()
	var kept: bool = cf.load(AudioOpts.KEEP) == OK and int(cf.get_value("audio", "music", -1)) == 35
	_line(held and ts.aud_drag == -1 and kept, "MUSIC dragged from 80%% to 35%%: held as it goes, let go there, kept in the device's settings (%s)" % AudioOpts.shown("Music"))
	# MUTE AT THE BOTTOM
	ts.press_at(_x_at(_title_track(ts, 2), 0))
	await _frames(3)
	var off0 := _at("Effects", 0) and AudioOpts.shown("Effects") == "OFF"
	ts.press_at(_x_at(_title_track(ts, 2), 2))
	await _frames(3)
	var off2 := _at("Effects", 0)
	ts.press_at(_x_at(_title_track(ts, 2), 3))
	await _frames(3)
	var on3 := _at("Effects", 3)
	_line(off0 and off2 and on3, "EFFECTS at the far left: OFF, its bus muted; at 2%: OFF still; at 3%: on again (3%)")
	ts.press_at(_x_at(_title_track(ts, 2), 0))
	await _frames(3)
	await _snap("title_audio_effects_off")
	ts.press_at(_x_at(_title_track(ts, 2), 100))
	await _frames(3)
	# A FINGER (touch.gd: a touch on the screen's own things, given to them as a mouse's)
	await _touch(0, _x_at(_title_track(ts, 3), 30), true)
	var t30 := _at("Voices", 30)
	await _drag(0, _x_at(_title_track(ts, 3), 50))
	await _drag(0, _x_at(_title_track(ts, 3), 70))
	var t70: bool = _at("Voices", 70) and ts.aud_drag == 3
	await _touch(0, _x_at(_title_track(ts, 3), 70), false)
	cf = ConfigFile.new()
	cf.load(AudioOpts.KEEP)
	_line(t30 and t70 and ts.aud_drag == -1 and int(cf.get_value("audio", "voices", -1)) == 70, "a finger on VOICES at 30%%, dragged to 70%% and lifted: it follows (%s), kept" % AudioOpts.shown("Voices"))
	# A MOUSE (its button held as it moves)
	await _mouse(_x_at(_title_track(ts, 0), 20), true)
	await _mouse_move(_x_at(_title_track(ts, 0), 45))
	await _mouse_move(_x_at(_title_track(ts, 0), 60))
	var m60: bool = _at("Master", 60) and ts.aud_drag == 0
	await _mouse(_x_at(_title_track(ts, 0), 60), false)
	_line(m60 and ts.aud_drag == -1 and _at("Master", 60), "a mouse on MASTER at 20%%, moved with its button held to 60%% and let go: it follows (%s)" % AudioOpts.shown("Master"))
	ts.press_at(_x_at(_title_track(ts, 0), 100))
	await _frames(3)
	# (a phone again: a real mouse's button turned the touch controls off)
	M._touch.on = true
	# THE ARROW KEYS (from the first row)
	ts.aud_sel = 0
	var m0 := int(AudioOpts.level["Master"])
	await _key(KEY_DOWN)
	await _key(KEY_LEFT)
	var keyed: bool = ts.aud_sel == 1 and int(AudioOpts.level["Music"]) == 30
	await _key(KEY_UP)
	await _key(KEY_LEFT)
	await _key(KEY_RIGHT)
	_line(keyed and int(AudioOpts.level["Master"]) == m0, "the keys: down to MUSIC, left 5%% (35%% to 30%%); up to MASTER, left and right again (%d%%)" % m0)
	# BACK
	var back: Rect2 = ts._audio_layout()["back"]
	ts.press_at(back.get_center())
	await _frames(3)
	_line(ts.page == "options", "BACK: the options again")
	M._title_down()
	M.get_tree().paused = false
	await _frames(5)
	# THE PAUSE PANEL
	var mm = M._mini
	mm.show_panel("pause")
	await _frames(3)
	await _snap("pause_panel")
	var mid: Rect2 = mm._hits.filter(func(h): return h[1] == "sound")[0][0]
	mm._press("sound")
	await _frames(3)
	await _snap("pause_audio")
	_line(mm.audio and mid.size.x > 0.0, "the pause panel: its middle button \"Audio\"; pressed, the sliders in the panel: %s" % _levels())
	var moved := true
	for i in 4:
		var b: String = AudioOpts.BUSES[i]
		mm.audio_press(_x_at(_pause_track(mm, i), 60))
		await _frames(1)
		mm.audio_drag(_x_at(_pause_track(mm, i), 40 + i * 10))
		mm.audio_release()
		await _frames(1)
		moved = moved and _at(b, 40 + i * 10)
	_line(moved, "each of the panel's sliders moves its bus: %s" % _levels())
	# (a finger on the panel's MUSIC, held for the picture)
	await _touch(1, _x_at(_pause_track(mm, 1), 90), true)
	await _drag(1, _x_at(_pause_track(mm, 1), 65))
	await _frames(2)
	await _snap("pause_audio_dragging_music")
	var pheld: bool = mm.aud_drag == 1 and _at("Music", 65)
	await _touch(1, _x_at(_pause_track(mm, 1), 65), false)
	_line(pheld and mm.aud_drag == -1 and _at("Music", 65), "a finger on the panel's MUSIC, dragged from 90% to 65%: it follows, let go there")
	mm._press("sound")
	mm.audio_press((mm._audio_layout(floorf(mm.size.x / 2.0), floorf(mm.size.y / 2.0))["back"] as Rect2).get_center())
	await _frames(3)
	_line(not mm.audio and mm.open == "pause", "Back: the pause panel again")
	mm.show_panel("")
	await _frames(3)
	# KEPT WITH THE DEVICE, NOT THE HERO
	cf = ConfigFile.new()
	var read := cf.load(AudioOpts.KEEP) == OK
	var all_kept := read
	for b in AudioOpts.BUSES:
		all_kept = all_kept and int(cf.get_value("audio", str(b).to_lower(), -1)) == int(AudioOpts.level[b])
	var meta: Dictionary = Save.meta_of(M)
	var in_save := JSON.stringify(meta).to_lower().contains("audio") or JSON.stringify(Save.run_of(M)).to_lower().contains("\"audio\"")
	_line(all_kept and not in_save, "kept in %s, section audio (%s); not in the hero's save" % [AudioOpts.KEEP, ", ".join(AudioOpts.BUSES.map(func(b): return "%s %s" % [str(b).to_lower(), cf.get_value("audio", str(b).to_lower(), "-")]))])
	# STARTED AGAIN: four levels of its own, kept; every bus put back to full; the scene begun afresh
	AudioOpts.set_level("Master", 80)
	AudioOpts.set_level("Music", 40)
	AudioOpts.set_level("Effects", 0)
	AudioOpts.set_level("Voices", 65)
	AudioOpts.save()
	_all_full()
	stage = 1
	M.get_tree().reload_current_scene()


func _again() -> void:
	_line(_at("Master", 80) and _at("Music", 40) and _at("Effects", 0) and _at("Voices", 65), "started again: the levels read back as the game starts: %s" % _levels())
	# (the switch off: nothing read back, every bus at full)
	AudioOpts.AUDIO_OPTIONS = false
	_all_full()
	AudioOpts.restore()
	_line(_at("Master", 100) and _at("Music", 100) and _at("Effects", 100) and _at("Voices", 100), "with the switch off, nothing read back: every bus at full")
	# (the device's file left as a fresh one would be)
	var cf := ConfigFile.new()
	if cf.load(AudioOpts.KEEP) == OK and cf.has_section("audio"):
		cf.erase_section("audio")
		cf.save(AudioOpts.KEEP)
	print("AUDIO OPTIONS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
	M.get_tree().quit()
