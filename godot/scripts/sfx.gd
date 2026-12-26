## The game's recorded sounds (assets/sound; engine/audio.ts RECORDED_SFX): a sound by its name, and its takes on disk
## as name_1.mp3, name_2.mp3, ...; each play picks one of them, and where there are three takes or more never the one that name
## played last (engine/audio.ts playTake: the sound chat's fourteenth batch; two would only alternate). And each place's sounds
## now and then (a drip, a far door, the breeze): NO CONSTANT SOUND BUT THE MUSIC (the fifteenth batch: game/world_sounds.ts
## WORLD_LOOPS off), so no loop under anything.
extends Node

const DIR := "res://assets/sound/"
const AudioOpts := preload("res://scripts/audio_opts.gd")
const VOICES := 12

## THE NEW SOUND BATCH (docs/sound/new_batch_list.md; his words, 12 Dec 2026: “I need sounds for anything that needs new
## sounds”): the sounds made new for what played nothing or a stand-in, and the recorded files made before and never played
## (level up's name, crits, the hero's fall, footsteps by ground, the melds', Vast's, the bosses' own roars). ON at his yes to the
## films (docs/mockups/new_sounds/), asked whether they go into tonight's update, 12 Dec 2026: “Yes, tonight (Recommended)”;
## `--newsounds=1` (or 0) for a run. Off, every sound is exactly as it was. Its check:
## check_new_sounds.gd, `--only=newsounds`.
static var NEW_SOUNDS := true
static var _new = null
## THE PITCH SPREAD (the web game's PITCH_SPREAD, engine/audio.ts playTake: each take tuned up or down by up to 4% at random, so a
## sound heard again and again is never quite the same). It changes how every hit sounds: OFF until he has heard it and said yes.
## `--sfx_pitch_spread=1` (or 0) for a run. Off, every take plays at its own pitch, as before.
## (ON at his yes, 13 Dec 2026, by pop-up: “Yes, turn it on (Recommended)”)
static var SFX_PITCH_SPREAD := true
const PITCH_SPREAD := 0.04
static var _spread = null
## (for the checks: the pitch the last effect was played at)
var last_pitch := 1.0

var _takes := {}
var _last_take := {}
var _files := {}
var _voices: Array[AudioStreamPlayer] = []
## A SPOKEN LINE IS NEVER CUT OFF BY THE BLOWS AFTER IT (the launch audit's sound part: in a crowd 41 to 52 sounds started in one
## second on the 12 players, each taking the oldest, a boss's line or a death cry included). The voices (a boss's or the hero's or
## the town's line, play_path; the hero's shouts, grunts and death cry, voice) have players of their own, LINES of them, which no
## effect takes: a line takes a free one, or, all four speaking, the one that began longest ago. LIVE.
const LINES := 4
var _lines: Array[AudioStreamPlayer] = []
var _line_at := {}
## (for the checks: the player started last, effect or line)
var last_player: AudioStreamPlayer
var _next := 0
var _amb: Array = []
## (how loud each of the place's sounds now and then is heard now, a share of its own: the braziers' pop by the nearest one,
## town.gd; one not here, at its own)
var amb_near := {}


## A LIMITER ON EVERYTHING (the web game's, engine/audio.ts: "the compressor works as a limiter"; the launch audit's sound part, its
## ten worst's 4: a crowded fight went to full scale 471 times in 27 s on floor 2, 1,105 on floor 12). Godot's hard limiter on the
## Master bus, last of its effects: nothing below its ceiling is touched (no gain before it), so quiet play sounds as it did; a
## pile-up over the ceiling is held under it, not clipped. LIVE. (The ceiling 1 dB under full, not 0.3: held at 0.3, three
## loud fights still touched full, 0.0 to -0.1 dB between one sample and the next; at 1.0, -0.2 to -0.8. Measured 23 Dec 2026.)
const LIMITER := {"ceiling_db": -1.0, "release": 0.1}


## (the limiter put on Master once; idempotent)
static func ensure_limiter() -> void:
	var mi := AudioServer.get_bus_index("Master")
	for i in AudioServer.get_bus_effect_count(mi):
		if AudioServer.get_bus_effect(mi, i) is AudioEffectHardLimiter:
			return
	var lim := AudioEffectHardLimiter.new()
	lim.pre_gain_db = 0.0
	lim.ceiling_db = float(LIMITER["ceiling_db"])
	lim.release = float(LIMITER["release"])
	AudioServer.add_bus_effect(mi, lim)


func _ready() -> void:
	# (THE AUDIO OPTIONS' buses, audio_opts.gd: recorded sounds on Effects, voices on Voices, each sent on to Master)
	AudioOpts.ensure_buses()
	ensure_limiter()
	for i in VOICES:
		var p := AudioStreamPlayer.new()
		add_child(p)
		_voices.append(p)
	for i in LINES:
		var p := AudioStreamPlayer.new()
		p.bus = &"Voices"
		add_child(p)
		_lines.append(p)
	# (one heard while the game is held: the revive's question comes up over a paused game, whose players are paused with it)
	_held = AudioStreamPlayer.new()
	_held.process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(_held)


## ENDLESS MODE OPENS, AND THE FOREMAN'S SLAB, HEARD (the switch below the splash's alone; the slab's is SLAB_QUAKE_SOUND) (the launch audit's "Endless mode opens in silence": the big ENDLESS splash had
## no sound, nor the ground shaking under the Quarry Foreman's slab): the splash's own sound, `endless_splash` (endless_splash.gd,
## as its splash begins), and the slab's low rumble, `slab_quake` (act1/foreman.gd "prise", for as long as the ground shakes), both
## made from the game's own sound files (tools/endless_splash_sounds.py). THE SWITCH, ENDLESS_SPLASH_SOUND (the splash's alone):
## ON since 15 Dec 2026: sent the splash's sound and asked by pop-up whether it is right, his pick: “Yes, switch it on
## (Recommended)”. `--endlesssplashsound=1` or 0 for a run; off, exactly as before (the splash silent). The slab's rumble has
## its own switch, SLAB_QUAKE_SOUND (below).
static var ENDLESS_SPLASH_SOUND := true
static var _splash_snd = null


static func splash_sound_on() -> bool:
	if _splash_snd == null:
		_splash_snd = ENDLESS_SPLASH_SOUND
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--endlesssplashsound="):
				_splash_snd = a.split("=", true, 1)[1] == "1"
	return bool(_splash_snd)


## (for the checks: the switch set for this run)
static func set_splash_sound(on: bool) -> void:
	_splash_snd = on


## THE SLAB'S RUMBLE, a switch of its own (his first yes of 15 Dec 2026 was to the splash's sound alone). SLAB_QUAKE_SOUND ON
## since 15 Dec 2026: sent the rumble with the slab's landing and asked whether that night's update should switch it on, his
## pick: “Yes, switch it on (Recommended)”. `--slabquakesound=1` or 0 for a run; off, the slab's old `quake`, which plays nothing.
static var SLAB_QUAKE_SOUND := true
static var _slab_snd = null


static func slab_sound_on() -> bool:
	if _slab_snd == null:
		_slab_snd = SLAB_QUAKE_SOUND
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--slabquakesound="):
				_slab_snd = a.split("=", true, 1)[1] == "1"
	return bool(_slab_snd)


## (for the checks: the switch set for this run)
static func set_slab_sound(on: bool) -> void:
	_slab_snd = on


## The switch, as this run has it (`--newsounds=1` or `0` over NEW_SOUNDS).
static func new_on() -> bool:
	if _new == null:
		_new = NEW_SOUNDS
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--newsounds="):
				_new = a.split("=", true, 1)[1] == "1"
	return bool(_new)


## The pitch spread's switch, as this run has it (`--sfx_pitch_spread=1` or `0` over SFX_PITCH_SPREAD).
static func spread_on() -> bool:
	if _spread == null:
		_spread = SFX_PITCH_SPREAD
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--sfx_pitch_spread="):
				_spread = a.split("=", true, 1)[1] == "1"
	return bool(_spread)


## (for the checks: the switch set for this run)
func set_pitch_spread(on: bool) -> void:
	_spread = on


## A new sound in place of what played before: `name` with the switch on; with it off `old` exactly as it was (nothing, for "").
func play_new(name: String, volume_db := 0.0, old := "", old_db := 0.0) -> void:
	if new_on():
		play(name, volume_db)
	elif old != "":
		play(old, old_db)


## A new sound heard over a held (paused) game: the revive's question (ad_revive.gd _ask). Off, nothing.
var _held: AudioStreamPlayer
func play_new_held(name: String, volume_db := 0.0) -> void:
	if not new_on() or _held == null:
		return
	var takes: Array = _takes_of(name)
	if takes.is_empty():
		return
	_held.stream = _pick(name, takes)
	_held.volume_db = volume_db
	_held.bus = &"Effects"
	_held.play()
	heard.append([name, _held.stream.resource_path.get_file()])
	played[name] = int(played.get(name, 0)) + 1


## (a new sound that may come often: not again within `gap` seconds of the last of it)
var _new_last := {}
func play_new_gap(name: String, gap: float, volume_db := 0.0) -> void:
	if not new_on() or _clock - float(_new_last.get(name, -1e9)) < gap:
		return
	_new_last[name] = _clock
	play(name, volume_db)


## THE SAME SOUND NOT AGAIN INSIDE 40 MS (the web game's MIN_REPEAT_MS, engine/audio.ts start and playTake): a sound asked for again
## so soon is one sound, not a stack of the same one (a crowd's wake cries, a whirl's hits landing in one frame). By the game's own
## clock. LIVE.
const SAME_GAP := 0.04
## (set while a sound is asked for: it throws dice of its own, and what one hears changes nothing of what the game's dice decide; and it has voices of its own, so that a quick
## bow's arrows do not cut a long one short; none: the game's)
var own_dice: RandomNumberGenerator = null
var _owns: Array[AudioStreamPlayer] = []
func _own_voice() -> AudioStreamPlayer:
	for p in _owns:
		if not p.playing:
			return p
	if _owns.size() < 6:
		_owns.append(AudioStreamPlayer.new())
		add_child(_owns[-1])
		return _owns[-1]
	_owns.append(_owns.pop_front())
	return _owns[-1]
var _same_last := {}
## (for the checks: how many sounds were asked for, heard or not)
var asked := 0


## A CROWD'S BLOWS TOLD APART (`--crowdblows=1`, off; on with the heroes' rows of the test page): of the blows that land and the falls they bring within
## 60 ms, whatever each is called, three are heard, the second and the third each 3 dB lower than the one before; the rest are struck out.
static var CROWD_BLOWS := false
const BLOW := ["hit", "jab", "kick", "heavyKick", "haymaker", "crit", "fire", "frost", "zap", "poison", "shatter", "monster_die", "nc_dead_strike", "as_knife_in", "cn_ball_blow", "gl_disc_hit", "cl_round_hit", "ss_hit"]
const BLOW_GAP := 0.06
const BLOWS := 3
var _blow_at: Array = []
## (for the checks: how many were struck out)
var struck_out := 0
## THE THREE BRIGHTEST, DULLED, on with the same switch: a hero's ice, his bow drawn and the Demon's rake carried 43, 61 and 84 of a hundred parts of what lay over 3,000 Hz in their
## heroes' films (docs/audit/2026-12-24/heroes-join/sounds.json): heard through a filter that takes the top off, nothing else of the mix touched.
const DULL := ["frost", "bowDraw", "rake"]
const DULL_AT := 2200.0
## THE CROWD'S OWN VOICES (one woken, hurt, fallen: bones and bats are eight parts in ten above 3 kHz, and seventeen of them made a hiss of it): with the same switch one in
## VOICE_GAP seconds at most, VOICE_LESS dB lower, through the same filter. A boss's, and a hero's, are left alone.
const VOICE_GAP := 0.11
const VOICE_LESS := 4.0
const STRIKE_GAP := 0.16
var _voice_at := -1e9
var _strike_at := -1e9


const VOICED := ["bat", "bones", "book", "bug", "cult", "deer", "devil", "flesh", "hound", "hshape", "hushed", "ink", "leech", "moth", "order", "rat", "rshade", "spirit", "stone", "swan",
	"vulture", "watch", "wolf"]


static func _voice(name: String) -> bool:
	return name.get_slice("_", 1) in ["hurt", "aggro", "death"] and name.get_slice("_", 0) in VOICED


static func _dull_bus() -> StringName:
	if AudioServer.get_bus_index(&"Dulled") < 0:
		AudioServer.add_bus()
		var i := AudioServer.bus_count - 1
		AudioServer.set_bus_name(i, &"Dulled")
		AudioServer.set_bus_send(i, &"Effects")
		var f := AudioEffectLowPassFilter.new()
		f.cutoff_hz = DULL_AT
		f.db = AudioEffectFilter.FILTER_12DB
		AudioServer.add_bus_effect(i, f)
	return &"Dulled"


## How much lower this one is heard; INF: not at all.
func _of_crowd(name: String) -> float:
	if not (name in BLOW or name.ends_with("_death")) or name.begins_with("boss"):
		return 0.0
	_blow_at = _blow_at.filter(func(t): return _clock - t < BLOW_GAP)
	if _blow_at.size() >= BLOWS:
		struck_out += 1
		return INF
	_blow_at.append(_clock)
	return 3.0 * (_blow_at.size() - 1)


## (a film's list of what was played, [second, name, file, dB, pitch]: null, none is kept)
var told = null


## A FIGHT'S OWN MIX, one table for whichever new fight is on: laid by its boss as he begins and taken away after him (headsman_fight.gd MIX, act2/crier_fight.gd
## UNDER, act2/ph_hall.gd OTHERS): a sound's name -> [another's in its place, or "" its own; decibels more; heard once only; nothing of it above so many Hz; at just these decibels, whatever was asked; not again within so many seconds], or null: not heard. A name that
## ends in "_" is all whose names begin so. Empty, everything as ever. (The hero's steps under the Stag and the Chained One: fight_mix.gd.)
var mix := {}:
	set(v):
		mix = v
		mix_till = INF
## (till when by `_clock` it holds, for a fight that says it again as it goes: flesh_fight_rules.gd soften)
var mix_till := INF
var _mix_last := {}


## One file by its own name, as it was cut: no other take, no change of its height.
func play_file(file: String, volume_db := 0.0) -> void:
	var path := "res://assets/sound/%s.mp3" % file
	if not ResourceLoader.exists(path):
		return
	asked += 1
	var p := _voices[_next]
	_next = (_next + 1) % VOICES
	last_player = p
	p.stream = load(path)
	p.volume_db = volume_db
	p.pitch_scale = 1.0
	p.bus = &"Effects"
	p.play()
	heard.append([file, file + ".mp3"])
	if heard.size() > 80:
		heard.pop_front()


func play(name: String, volume_db := 0.0) -> void:
	var dull := 0
	if not mix.is_empty() and _clock < mix_till:
		var key := name if mix.has(name) else name.get_slice("_", 0) + "_"
		if mix.has(key):
			var q = mix[key]
			if q == null:
				return
			if q.size() > 2 and q[2]:
				mix[key] = null
			volume_db = float(q[1]) if q.size() > 4 and q[4] else volume_db + float(q[1])
			dull = int(q[3]) if q.size() > 3 else 0
			if q.size() > 5:
				if _clock - float(_mix_last.get(key, -1e9)) < float(q[5]):
					return
				_mix_last[key] = _clock
			if q[0] != "" and not _takes_of(q[0]).is_empty():
				name = q[0]
		# ("*": all but the one named so much softer, for a moment: princess_flock_fx.gd ends)
		if mix.has("*") and not name.begins_with(mix["*"][0]):
			volume_db += float(mix["*"][1])
			if mix["*"].size() > 2:
				dull = int(mix["*"][2]) if dull == 0 else mini(dull, int(mix["*"][2]))
	asked += 1
	var takes: Array = _takes_of(name)
	if takes.is_empty():
		return
	if _clock - float(_same_last.get(name, -1e9)) < SAME_GAP:
		return
	# (and their strikes, bones on bones and bats: as bright, and more often)
	if CROWD_BLOWS and name.begins_with("atk"):
		if _clock - _strike_at < STRIKE_GAP:
			struck_out += 1
			return
		_strike_at = _clock
		volume_db -= VOICE_LESS
	if CROWD_BLOWS and _voice(name):
		if _clock - _voice_at < VOICE_GAP:
			struck_out += 1
			return
		_voice_at = _clock
		volume_db -= VOICE_LESS
	if CROWD_BLOWS:
		var less := _of_crowd(name)
		if less == INF:
			return
		volume_db -= less
	_same_last[name] = _clock
	var p := _voices[_next] if own_dice == null else _own_voice()
	if own_dice == null:
		_next = (_next + 1) % VOICES
	last_player = p
	p.stream = _pick(name, takes)
	p.volume_db = volume_db
	last_pitch = 1.0 + (randf_range(-PITCH_SPREAD, PITCH_SPREAD) if own_dice == null else own_dice.randf_range(-PITCH_SPREAD, PITCH_SPREAD)) if spread_on() else 1.0
	p.pitch_scale = last_pitch
	p.bus = _dull_bus() if CROWD_BLOWS and (name in DULL or _voice(name) or name.begins_with("atk")) else &"Effects"
	if dull > 0:
		p.bus = _dull(dull)
	p.play()
	heard.append([name, p.stream.resource_path.get_file()])
	if told != null:
		told.append([_clock, name, p.stream.resource_path.get_file(), snappedf(volume_db, 0.1), snappedf(last_pitch, 0.01)])
	if heard.size() > 80:
		heard.pop_front()
	played[name] = int(played.get(name, 0)) + 1


## (a bus that lets nothing above `hz` through, on to the Effects; made when first asked for)
static func _dull(hz: int) -> StringName:
	if hz <= 0:
		return &"Effects"
	var name := StringName("Dull%d" % hz)
	if AudioServer.get_bus_index(name) < 0:
		AudioServer.add_bus()
		var i := AudioServer.bus_count - 1
		AudioServer.set_bus_name(i, name)
		AudioServer.set_bus_send(i, &"Effects")
		var f := AudioEffectLowPassFilter.new()
		f.cutoff_hz = float(hz)
		AudioServer.add_bus_effect(i, f)
	return name


## One of its takes; where it has three or more, not the one `key` played last (engine/audio.ts playTake).
func _pick(key: String, takes: Array):
	var pool := takes
	if takes.size() >= 3 and _last_take.has(key):
		pool = takes.filter(func(t): return t != _last_take[key])
	var t = pool.pick_random() if own_dice == null else pool[own_dice.randi() % pool.size()]
	_last_take[key] = t
	return t


## A HERO'S VOICE (engine/audio.ts heroVoice, CRIES, VOICE_TUNE): his own (`who`: his class), as he begins an attack, is hurt,
## dies. Not every time: on an attack one in 42, never within 14.4 s of the last; hurt, a grunt, never within 2.1 s of the last, or
## in its place, rarely, a line (one hurt in 8, never within 25 s of the last); his death always. AND A THIRD AS OFTEN AGAIN, WITH
## MORE TAKES (the sound chat's fourteenth batch, his picks “Hero grunting when hit (Recommended), Hero attack shouts” and “Rarer,
## and more takes (Recommended)”): where those rules would play a shout or a grunt, it plays one time in `keep`, the gap counted
## from the one passed over too. Each picks one of its takes: <who>_attack_a/_b/_c (the shouts), _hurt_a/_c (the grunts), _hurt_b
## (the lines), _death, each _1 and _2. At 0.9.
const VOICE_TUNE := {"attackOne": 42.0, "attackGap": 14.4, "gruntGap": 2.1, "lineOne": 8.0, "lineGap": 25.0, "keep": 3.0, "vol": 0.9}
const CRIES := {"attack": ["attack_a", "attack_b", "attack_c"], "grunt": ["hurt_a", "hurt_c"], "line": ["hurt_b"], "death": ["death"]}
var _cried := {"attack": -1e9, "grunt": -1e9, "line": -1e9}
## (the seconds the voices go by; and, for the checks, the last cry heard: [who, kind])
var _clock := 0.0
var last_cry: Array = []
## (for the checks: the cries passed over, one time in `keep` heard; the last sounds played by name, [name, its take's file])
var passed_over := 0
var heard: Array = []
## (for the checks: how many times each sound has played)
## (for a check: WS_HEARD=1 writes what was heard, and how often, as the run ends)
func _exit_tree() -> void:
	if OS.has_environment("WS_HEARD"):
		print("HEARD " + JSON.stringify(played))


var played := {}


func voice(who: String, cry: String) -> void:
	var s := _clock
	if cry == "attack":
		if s - _cried["attack"] < VOICE_TUNE["attackGap"] or randf() * VOICE_TUNE["attackOne"] >= 1.0:
			return
		if randf() * VOICE_TUNE["keep"] >= 1.0:
			_cried["attack"] = s
			passed_over += 1
			return
		if _cry(who, "attack"):
			_cried["attack"] = s
		return
	if cry == "hurt":
		if s - _cried["line"] >= VOICE_TUNE["lineGap"] and randf() * VOICE_TUNE["lineOne"] < 1.0 and _cry(who, "line"):
			_cried["line"] = s
			_cried["grunt"] = s
			return
		if s - _cried["grunt"] < VOICE_TUNE["gruntGap"]:
			return
		if randf() * VOICE_TUNE["keep"] >= 1.0:
			_cried["grunt"] = s
			passed_over += 1
			return
		if _cry(who, "grunt"):
			_cried["grunt"] = s
		return
	_cry(who, "death")


## A LINE OF HIS THAT BELONGS TO A MOMENT: take `take` of his cry `cry`, one time in `one_in`, and never sooner after his last than his cries come.
func voice_now(who: String, cry: String, take: int, one_in: float) -> void:
	if _clock - _cried["attack"] < VOICE_TUNE["attackGap"] or randf() * one_in >= 1.0:
		return
	var takes: Array = _takes_of("%s_%s" % [who, cry])
	if takes.size() < take:
		return
	_cried["attack"] = _clock
	var p := _line_player()
	p.stream = takes[take - 1]
	p.volume_db = linear_to_db(VOICE_TUNE["vol"])
	p.bus = &"Voices"
	p.play()
	last_cry = [who, "attack"]


func _cry(who: String, kind: String) -> bool:
	var takes: Array = []
	for t in CRIES[kind]:
		takes.append_array(_takes_of("%s_%s" % [who, t]))
	if takes.is_empty():
		return false
	var p := _line_player()
	p.stream = _pick("voice:%s:%s" % [who, kind], takes)
	p.volume_db = linear_to_db(VOICE_TUNE["vol"])
	p.bus = &"Voices"
	p.play()
	last_cry = [who, kind]
	return true


## THE STANDOUT SOUNDS NOW AND THEN (game/world_sounds.ts AMBIENT, AMBIENT_FLOORS, ambientWants; main.ts): each of a place's on
## its own countdown, at random between `from` and `to` seconds, the first one too, from coming into the place; at `vol` (times
## amb_near's share for it, where it is heard by nearness); the countdowns stand still while the game is paused. The fifteenth
## batch's: the hearth gone, a gust of breeze in through the door in its place (three takes), every 13 to 30 s, in the camp (the
## castle hall's is the same, the castle hall not yet on: art/castle_hall.ts CASTLE_HALL); a brazier's pop every 10 to 25 s, heard
## only right beside one (FIRE_REACH: at full within 1 tile, nothing past 2.5); each floor's half as often as the eleventh batch's.
const AMBIENT := {
	"hall": {"name": "breeze", "from": 13.0, "to": 30.0, "vol": 0.9},
	"camp": {"name": "breeze", "from": 13.0, "to": 30.0, "vol": 0.9},
	"fire": {"name": "fire_pop", "from": 10.0, "to": 25.0, "vol": 2.15},
}
const AMBIENT_FLOORS := {
	1: [{"name": "amb_f1", "from": 10.0, "to": 30.0, "vol": 1.0}],
	2: [{"name": "amb_f2", "from": 16.0, "to": 40.0, "vol": 1.0}],
	3: [{"name": "amb_f3", "from": 12.0, "to": 32.0, "vol": 1.0}],
	4: [{"name": "amb_f4", "from": 16.0, "to": 40.0, "vol": 1.13}],
	6: [{"name": "amb_f6", "from": 20.0, "to": 48.0, "vol": 1.0}],
	7: [{"name": "amb_f7", "from": 20.0, "to": 50.0, "vol": 1.0}],
	8: [{"name": "amb_f8", "from": 50.0, "to": 100.0, "vol": 1.0}],
	10: [{"name": "amb_f10", "from": 6.0, "to": 20.0, "vol": 2.36}, {"name": "amb_f10_bog", "from": 12.0, "to": 30.0, "vol": 1.16}],
	14: [{"name": "amb_f14", "from": 16.0, "to": 40.0, "vol": 1.28}],
}
const FIRE_REACH := {"near": 1.0, "far": 2.5}


## A place come into: its sounds now and then (a list of AMBIENT's), each countdown begun afresh.
func ambient(list: Array) -> void:
	_amb = []
	amb_near.clear()
	for a in list:
		var d: Dictionary = a.duplicate()
		d["left"] = randf_range(float(a["from"]), float(a["to"]))
		_amb.append(d)


## (the names of the place's sounds now and then, for the checks)
func ambient_names() -> Array:
	return _amb.map(func(a): return a["name"])


## (world_sounds.ts byNearness) How loud a sound `d` tiles away is heard: full within `near`, nothing past `far`.
static func by_nearness(d: float, near: float, far: float) -> float:
	if d <= near:
		return 1.0
	if d >= far:
		return 0.0
	return 1.0 - (d - near) / (far - near)


func _process(dt: float) -> void:
	_clock += dt
	for a in _amb:
		a["left"] -= dt
		if a["left"] > 0.0:
			continue
		a["left"] = randf_range(float(a["from"]), float(a["to"]))
		var vol: float = float(a["vol"]) * float(amb_near.get(a["name"], 1.0))
		if vol > 0.02:
			play(a["name"], linear_to_db(minf(vol, 4.0)))


## A sound file of its own (a boss's called line in his voice, assets/voices: monsters.gd speak; what the hero and the town's
## people say, speech.gd), played as a take is, on the Voices bus.
func play_path(path: String, volume_db := 0.0) -> void:
	if not _files.has(path):
		_files[path] = load(path) if ResourceLoader.exists(path) else null
	if _files[path] == null:
		return
	var p := _line_player()
	p.stream = _files[path]
	p.volume_db = volume_db
	p.bus = &"Voices"
	p.play()
	# (THE MUSIC DIPPED UNDER A SPOKEN LINE, music.gd MUSIC_DIP: off, nothing)
	get_tree().call_group(&"music_dip", &"dip", float(p.stream.get_length()))


func _takes_of(name: String) -> Array:
	if _takes.has(name):
		return _takes[name]
	var takes := []
	for i in range(1, 10):
		var path := "%s%s_%d.mp3" % [DIR, name, i]
		if not ResourceLoader.exists(path):
			break
		takes.append(load(path))
	_takes[name] = takes
	return takes


## (A SPOKEN LINE'S PLAYER: one of LINES, a free one, else the one whose line began longest ago)
func _line_player() -> AudioStreamPlayer:
	var best: AudioStreamPlayer = null
	for p in _lines:
		if not p.playing:
			best = p
			break
		if best == null or float(_line_at.get(p.get_instance_id(), 0.0)) < float(_line_at.get(best.get_instance_id(), 0.0)):
			best = p
	_line_at[best.get_instance_id()] = _clock
	last_player = best
	return best
