## EVERY SOUND WRITTEN DOWN (a check's own; the game never loads it): laid over the game's sound node for one run, it plays all exactly as sfx.gd does and
## keeps of each: when (the picture then being drawn), its name and file, how loud, its pitch, who asked for it (the calls that led to it), what was struck in
## that same moment; and of what was asked for and not heard, how many. The music, and the place's own air (AIR), are recorded besides, by themselves.
##   SfxLog.put_on(main, clock, boss) ... log.write(path)       (check_stag_anew.gd `--soundlog=<json>`)
extends "res://scripts/sfx.gd"

const AIR := ["songbird", "breeze", "fire_pop"]
var main
var clock: Callable
var boss
var log := []
var unheard := {}
var _open := []
var _lives := {}


static func put_on(M, clock_of: Callable):
	var s = M._monsters.sfx
	var kept := {}
	for q in s.get_property_list():
		if q["usage"] & PROPERTY_USAGE_SCRIPT_VARIABLE:
			kept[q["name"]] = s.get(q["name"])
	s.set_script(load("res://scripts/sfx_log.gd"))
	for k in kept:
		s.set(k, kept[k])
	s.main = M
	s.clock = clock_of
	# (the music by itself, after all that is done to it; the air on its way to the effects)
	_tap(&"MusicOut", &"Master")
	AudioServer.set_bus_send(AudioServer.get_bus_index(&"Music"), &"MusicOut")
	_tap(&"AirOut", &"Master")
	# (a bus sends only to one before it: the air's own stands after the effects')
	AudioServer.move_bus(AudioServer.get_bus_index(&"AirOut"), AudioServer.bus_count)
	AudioServer.set_bus_send(AudioServer.get_bus_index(&"AirOut"), &"Effects")
	s.set_process(true)
	return s


static func _tap(name: StringName, to: StringName) -> void:
	AudioServer.add_bus(1)
	AudioServer.set_bus_name(1, name)
	AudioServer.set_bus_send(1, to)
	var r := AudioEffectRecord.new()
	AudioServer.add_bus_effect(1, r)
	r.set_recording_active(true)


func _by() -> Array:
	var out := []
	for f in get_stack():
		var src := str(f["source"]).get_file()
		if src == "sfx_log.gd" or src == "sfx.gd":
			continue
		out.append("%s:%s:%d" % [src, f["function"], f["line"]])
		if out.size() >= 7:
			break
	return out


func _note(name: String, p: AudioStreamPlayer, db: float) -> void:
	var a = boss.h2.act if boss != null and is_instance_valid(boss) and boss.h2 != null else null
	var e := {"at": clock.call(), "name": name, "file": p.stream.resource_path.get_file(), "db": db, "by": _by(), "act": (str(a["id"]) if a.has("id") else (boss.h2.acts() if boss.h2.has_method("acts") else boss.h2.ACTS)[a["i"]]["id"]) if a != null else "", "act_t": a["t"] if a != null else 0.0}
	log.append(e)
	_open.append([e, p])


func play(name: String, volume_db := 0.0) -> void:
	var turn := _next
	var next: AudioStreamPlayer = _voices[_next]
	var left := next.stream.get_length() - next.get_playback_position() if next.playing and next.stream != null else 0.0
	var was: String = next.stream.resource_path.get_file() if next.stream != null else ""
	var before := last_player
	last_player = null
	super(name, volume_db)
	if last_player == null:
		last_player = before
		unheard[name] = int(unheard.get(name, 0)) + 1
		return
	# (one with voices of its own cuts nobody short)
	if _next == turn:
		left = 0.0
	# (played by another name and as loud as a fight has it: sfx.gd `mix`)
	name = heard[-1][0]
	volume_db = last_player.volume_db
	if AIR.has(name) or name.begins_with("amb_"):
		last_player.bus = &"AirOut"
	_note(name, last_player, volume_db)
	if left > 0.05:
		log[-1]["cuts"] = [was, snappedf(left, 0.01)]


func _cry(who: String, kind: String) -> bool:
	var ok := super(who, kind)
	if ok:
		_note("%s_%s" % [who, kind], last_player, last_player.volume_db)
	return ok


## (one file by its own name: under the name its takes go by, without their number)
func play_file(file: String, volume_db := 0.0) -> void:
	var before := asked
	super(file, volume_db)
	if asked != before:
		_note(file.rstrip("0123456789").trim_suffix("_"), last_player, volume_db)


func play_path(path: String, volume_db := 0.0) -> void:
	var before := last_player
	var at := _line_at.duplicate()
	super(path, volume_db)
	if _line_at != at or last_player != before:
		_note(path.get_file().get_basename(), last_player, volume_db)


func _process(dt: float) -> void:
	super(dt)
	_close()
	_lives = {}
	for m in main._monsters.list:
		if is_instance_valid(m):
			_lives[m] = m.life


## What was struck in the moment gone by, and the pitch each was given after it began.
func _close() -> void:
	if _open.is_empty():
		return
	var hit := []
	for m in _lives:
		if is_instance_valid(m) and m.life < _lives[m] - 0.01:
			hit.append(m.kind)
	for q in _open:
		q[0]["pitch"] = snappedf(q[1].pitch_scale, 0.001)
		q[0]["struck"] = hit
	_open = []


func write(path: String) -> void:
	_close()
	FileAccess.open(path, FileAccess.WRITE).store_string(JSON.stringify({"log": log, "unheard": unheard}))
	for b in [&"MusicOut", &"AirOut"]:
		var r: AudioEffectRecord = AudioServer.get_bus_effect(AudioServer.get_bus_index(b), 0)
		r.set_recording_active(false)
		r.get_recording().save_to_wav("%s_%s.wav" % [path.get_basename(), b])
