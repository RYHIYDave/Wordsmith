## THE LEVEL MUSIC (engine/audio.ts levelMusic, game/level_music.ts; the sound chat's tenth batch, his six songs): each
## place's walk, and on the floors its fight. From assets/music (tools/godot_music.mjs: the game's .mp4s made into .ogg, each
## cut at its loop's end, and music.json, the game's table and fades).
##   A PLACE COME INTO: its walk from its start, faded up over 0.6 s (the last place's let go of over 0.6 s). Every walk (each
##   floor's, the prison town's and the Vellum camp's) opens with its song's intro (his words, 22 Nov 2026: "I want the intros
##   in there when you load into a level"; "I'd like the other level soundtracks changed to have the intros as well"): each file
##   is the song from its start and then one loop, and goes round from its `loopStart`, not from 0.
##   A FIGHT STARTS (something awake within 10 tiles of him, game.ts inFight): the fight's loop from its first big hit (its
##   "fight in at"), at full at once; the walk faded to nothing over 0.6 s, still going on underneath.
##   THE FIGHT IS OVER (4 s after the last of them has died or lost him, FIGHT_MUSIC.calm): the fight faded out over 1.5 s and
##   stopped; the walk faded back up over 1.5 s, where it had got to. Never in town.
## Each track's loudness is ramped as the game ramps its gain (straight from one to the other), and turned into decibels.
##   THE BOTTOM OF THE SHAFT (the fight with the Twisted Wordsmith, endless mode's final boss): the title theme as its walk, his
## words to the sound chat, 14 Nov 2026: “i want to use the main theme for the fight with the twisted wordsmith”: from its start
## once, then round between its loop points (music.json `final`), at the level music's gain; no fight music over it.
##   THE TITLE THEME (engine/audio.ts titleMusic), on while the start screen is up: from its start once, then round between its
## two loop points for ever (music.json `title`: the file cut at the loop's end, Godot looping it back to the loop's start), at the
## game's gain for it; the start screen gone, let go of over 0.6 s.
##   A PLACE WITHOUT A SONG YET LENDS ONE (LENT, LEND): only where music.json has no place of its name, so that the loan ends by itself the day its own song is
## in the table. The walk and the fight both, with that song's own loop points and gains. On with the portal run alone (portal_run.gd begin; `--musiclent=0`
## or 1 for a run): there any place may be a hero's third level. Off, such a place is silent, as it was.
extends Node

const DIR := "res://assets/music/"
## Whose songs, the first of them that neither the level before played nor the next one brings (portal_run.gd `song`); by the briefs these places' own songs
## are to be made from. The third of each only where the first two stand on both sides of it.
const LENT := {
	"f16": ["f9", "f7", "f8"],
	"f17": ["f15", "f14", "f11"],
	"f18": ["f14", "f15", "f11"],
	"f19": ["f2", "f12", "f13"],
	"f20": ["f1", "f10", "f15"],
	"rim": ["town"],
}
static var LEND := false
## (game/level_music.ts FIGHT_MUSIC.calm, and defs.ts GUIDE.near: the fight's reach)
const CALM := 4.0
const NEAR := 10.0

var _table := {}
var _fades := {}
var _place := ""
var _walk: _Track
var _fight: _Track
var _fight_on := false
var _calm := INF
var _title: _Track
var _title_d := {}

## THE MUSIC DIPPED UNDER A SPOKEN LINE (the sound audit's phone-speaker test, way B, docs/mockups/voices/phone_speaker_ways.mp3:
## on a phone's speaker the deep voices sat 4 to 6 dB under the fight music): as a line is said (sfx.gd play_path: a hero's, a
## townsperson's, a boss's), every music track comes down DIP["db"] over DIP["fall"] s, and back over DIP["rise"] s once the last
## line has ended (a line said while it is down keeps it down). Nothing else is dipped: the effects and the voices are on their own
## buses, and the options' MUSIC slider (the Music bus) is not touched. It cannot stay down: the dip is held only until the end of
## the longest line begun (by its length, on the clock the music runs on, paused or not), whatever becomes of the line.
## THE SWITCH, MUSIC_DIP: OFF until he has heard it (`--musicdip=1` or 0 for a run); off, the music is exactly as before.
## (ON at his pick, 13 Dec 2026, by pop-up, of the three ways in the clip: “2 beeps: dip the music (Recommended)”)
static var MUSIC_DIP := true
static var _dip_on = null
const DIP := {"db": -6.0, "fall": 0.05, "rise": 0.4}
## (now: the dip in dB, 0 to DIP.db; the clock; when the last line begun ends)
var dip_db := 0.0
var _dip_clock := 0.0
var _dip_until := -1.0


## The switch, as this run has it.
static func dip_on() -> bool:
	if _dip_on == null:
		_dip_on = MUSIC_DIP
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--musicdip="):
				_dip_on = a.split("=", true, 1)[1] == "1"
	return bool(_dip_on)


## (for the checks: the switch set for this run)
func set_dip(on: bool) -> void:
	_dip_on = on


## A spoken line begun, `secs` long (sfx.gd play_path, by its group "music_dip").
func dip(secs: float) -> void:
	if not dip_on():
		return
	_dip_until = maxf(_dip_until, _dip_clock + maxf(0.0, secs))


## SILENCE, for a scene that has none of it (boss_cines/moth.gd): asked for again every frame, `secs` ahead, and so never left down: it comes back by
## itself, over a second and a half, whatever becomes of the scene (cut short, paused, the floor left).
const HUSH := {"db": -60.0, "fall": 0.45, "rise": 1.5}
var _hush_until := -1.0


func quiet(secs: float) -> void:
	_hush_until = _dip_clock + maxf(0.0, secs)


func _process(dt: float) -> void:
	_dip_clock += dt
	if _dip_clock < _hush_until or dip_db < float(DIP["db"]) - 0.01:
		var to := float(HUSH["db"]) if _dip_clock < _hush_until else float(DIP["db"]) if _dip_clock < _dip_until else 0.0
		dip_db = move_toward(dip_db, to, absf(float(HUSH["db"])) / float(HUSH["fall"] if to < dip_db else HUSH["rise"]) * dt)
		for c in get_children():
			if c is _Track:
				c.apply()
		return
	var want := float(DIP["db"]) if _dip_clock < _dip_until else 0.0
	if dip_db == want:
		return
	if want < dip_db:
		dip_db = maxf(want, dip_db - absf(float(DIP["db"])) / maxf(float(DIP["fall"]), 0.001) * dt)
	else:
		dip_db = minf(want, dip_db + absf(float(DIP["db"])) / maxf(float(DIP["rise"]), 0.001) * dt)
	for c in get_children():
		if c is _Track:
			c.apply()


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	# (THE AUDIO OPTIONS' buses, audio_opts.gd: every track on Music, sent on to Master)
	preload("res://scripts/audio_opts.gd").ensure_buses()
	add_to_group(&"music_dip")
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "music.json"))
	_table = data["places"]
	_fades = data["music"]
	_title_d = data.get("title", {})


## THE TITLE THEME on (the start screen up) or off (call it each frame, or once as it goes).
func title_music(on: bool) -> void:
	if not on:
		if _title != null:
			_stop(_title, 0.6)
			_title = null
		return
	if _title != null or _title_d.is_empty():
		return
	var s: AudioStreamOggVorbis = load(DIR + str(_title_d["file"]))
	s.loop = true
	s.loop_offset = float(_title_d["loopStart"])
	_title = _Track.new()
	_title.gain = float(_title_d["vol"])
	_title.target = _title.gain
	add_child(_title)
	_title.stream = s
	_title.apply()
	_title.play(0.0)


## Is the title theme playing (for the checks)?
func title_playing() -> bool:
	return _title != null and _title.playing


## The song of `place`: its own, or the first lent to it that is not one of `not_these`; "" none.
func song_of(place: String, not_these := []) -> String:
	if _table.has(place):
		return place
	if not LEND or not LENT.has(place):
		return ""
	var may: Array = LENT[place].filter(func(s): return _table.has(s))
	var free: Array = may.filter(func(s): return not not_these.has(s))
	return "" if may.is_empty() else str((may if free.is_empty() else free)[0])


## Each frame: `place` a key of the table ("town", "f1" ... "f10": the Wilds' too, floors 6 to 10; "" none), `fight` whether
## something awake is near him.
func level_music(place: String, fight_now: bool, dt: float) -> void:
	var here := place if _table.has(place) else ""
	if here != _place:
		for t in [_walk, _fight]:
			if t != null:
				_stop(t, _fades["leave"])
		_walk = null
		_fight = null
		_fight_on = false
		_calm = INF
		_place = here
	if here == "":
		return
	var P: Dictionary = _table[here]
	if _walk == null:
		_walk = _start(P["walk"], 0.0, 0.0)
		_walk.fade(0.0 if _fight_on else _vol(), _fades["walkIn"])
	# (game/level_music.ts fightMusic: on from the moment of a fight until CALM seconds after it; never in town)
	if not P.has("fight"):
		_calm = INF
	elif fight_now:
		_calm = 0.0
	else:
		_calm += dt
	var on := P.has("fight") and _calm < CALM
	if on and not _fight_on:
		var F: Dictionary = P["fight"]
		_fight = _start(F, float(F.get("fightIn", 0.0)), _vol())
		_fight_on = true
		_walk.fade(0.0, _fades["walkDown"])
	elif not on and _fight_on:
		if _fight != null:
			_stop(_fight, _fades["fightOut"])
		_fight = null
		_fight_on = false
		_walk.fade(_vol(), _fades["walkBack"])


## Is the fight's music on (for the shots)?
func fighting() -> bool:
	return _fight_on


func _vol() -> float:
	return float(_fades["vol"])


## The song of a place read before it is begun (portal_ahead.gd): from any thread, held till then.
var _taken_in = null
func take_in(place: String) -> void:
	_taken_in = load(DIR + str(_table[place]["walk"]["file"])) if _table.has(place) and ResourceLoader.exists(DIR + str(_table[place]["walk"]["file"])) else null


func _start(t: Dictionary, at: float, gain: float) -> _Track:
	var s: AudioStreamOggVorbis = load(DIR + t["file"])
	s.loop = true
	# (a loop that is not from 0, the title theme's in the final arena: from its start once, then round from `loopStart`)
	s.loop_offset = float(t.get("loopStart", 0.0))
	var tr := _Track.new()
	tr.gain = gain
	tr.target = gain
	add_child(tr)
	tr.stream = s
	tr.apply()
	tr.play(clampf(at, 0.0, maxf(0.0, float(t["loop"]) - 0.01)))
	return tr


func _stop(t: _Track, over: float) -> void:
	t.fade(0.0, over)
	t.free_when_silent = true


## One track playing: its loudness (0 to 1, as the game's gain) ramped straight to a target over so many seconds.
class _Track extends AudioStreamPlayer:
	var gain := 0.0
	var target := 0.0
	var rate := 0.0
	var free_when_silent := false

	func _ready() -> void:
		process_mode = Node.PROCESS_MODE_ALWAYS
		bus = &"Music"

	func fade(to: float, over: float) -> void:
		target = to
		rate = absf(to - gain) / maxf(over, 0.001)

	func apply() -> void:
		var p = get_parent()
		volume_db = linear_to_db(maxf(gain, 0.00001)) + (float(p.dip_db) if p != null and "dip_db" in p else 0.0)

	func _process(dt: float) -> void:
		if gain != target:
			gain = move_toward(gain, target, rate * dt)
			apply()
		if free_when_silent and gain <= 0.0:
			queue_free()
