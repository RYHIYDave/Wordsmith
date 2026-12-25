## THE CANTOR'S FIGHT DONE OVER (floor 8's boss; CANTOR_FIGHT, act1/cantor_anew.gd, off: `--cantorfight=1`, and only with CANTOR_ANEW: else he is cantor.gd's, to the dot):
## his rules beside those of before. The drawn plan: docs/audit/2026-12-23/cantor-fight/. His pictures: src/art/cantor_fight.ts; what his voice does to the sand, and what of it
## strikes the hero where: cantor_fight_fx.gd.
##   ONE RULE CARRIES IT: WHERE THE SAND HOPS, IT WILL STRIKE; WHERE IT LIES STILL, ONE IS SAFE. Under it that ground is dark, with a rim that glows (cantor_fight_fx.gd SIGN).
##   THE TOLL (toll; within 7.2 tiles), his everyday blow, half of all he does: he throws the great bell over his head and flies after it: at 0.9 s it lies on the rock where the
##     hero was going at 0.42 s; at 1.7 s the canyon tolls it back on the same spot. He hauls at it meanwhile: an opening.
##   THE SAND SINGS (sand): both arms up; from 1.0 s the sand runs together into one of three patterns, never the same twice running; at 2.4 s all the bare ground bursts. Whoever
##     stands on a ridge is not touched. The ridges lie till his next note. From half his life he sings it in two verses: the sand runs on into a second pattern, burst at 3.75 s.
##   THE SHOUT (bellow): a breath of a second; a wall of sand out of his mouth to the canyon's wall; it takes stones out of it (they lie there for the fight: STONES at the most) and
##     comes back. From a wall near by (NEAR) it is still so strong that it throws him down: 2.5 s, his own doing. So it is, however far off the wall, if it stood close behind the hero as he
##     took his aim (BEHIND): one who keeps his distance has the same answer as one beside him, and what is drawn is "stand with the wall close behind you".
##   THE CHOIR: at half his life the sun goes in the dust he has sung up, and four singers climb onto the stones under the wall, low voice to high. HE LEADS THEM (point): his hand
##     goes out at one of them, and 0.7 s after a ridge of sand rolls from there at the hero. One struck down is two of his pipes dark for good, and as much of his life gone as it had.
##   THE CHORD (chord): once below a third of his life, then no sooner than after 28 s: 2.0 s he fills himself, and draws the hero in, slower than one runs; then all that still sings,
##     at once, over the whole ground, with a hole for each voice gone, toward where it stood; or behind a stone. After it he is empty for 3 s (empty).
##   Never the same great move twice within 14 s; after a great one a toll, if the hero is in its reach.
extends "res://scripts/act1/act1.gd"

const Sand := preload("res://scripts/act1/cantor_fight_fx.gd")

const TOLL := 0
const POINT := 1
const SHOUT := 2
const SAND := 3
const CHORD := 4
const EMPTY := 5
const DOWN := 6
const SAND2 := 7
const GAIT := {"pace": 1.5, "cycle": 1.5, "setOff": 0.0, "halt": 0.0, "stopAt": 3.0, "slack": 0.8, "trueBack": true}
const ACTS := [
	{"id": "cantor:toll", "clip": "toll", "long": 2.1, "hit": 0.9, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 1.0, "near": 0.0, "far": 7.2},
	{"id": "cantor:point", "clip": "point", "long": 1.7, "hit": 1.04, "dmg": 0.9, "cooldown": 14.0, "first": 0.0, "after": 0.3, "near": 0.0, "far": 15.0},
	{"id": "cantor:bellow", "clip": "shout", "long": 2.2, "hit": 1.0, "dmg": 1.0, "cooldown": 14.0, "first": 6.0, "after": 0.3, "near": 0.0, "far": 9.5},
	{"id": "cantor:sand", "clip": "sand", "long": 3.35, "hit": 2.2, "dmg": 1.1, "cooldown": 14.0, "first": 2.4, "after": 0.3, "near": 0.0, "far": 15.0},
	{"id": "cantor:chord", "clip": "chord", "long": 3.05, "hit": 2.0, "dmg": 1.3, "cooldown": 28.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 16.0},
	{"id": "cantor:empty", "clip": "empty", "long": 3.0, "hit": 0.0, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.1, "near": 0.0, "far": 0.0, "forced": true},
	{"id": "cantor:down", "clip": "down", "long": 2.9, "hit": 0.0, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.1, "near": 0.0, "far": 0.0, "forced": true},
	# (the song in two verses, from half his life: as the first pattern bursts the sand runs on into a second)
	{"id": "cantor:sand", "clip": "sand", "long": 4.75, "hit": 2.2, "dmg": 1.1, "cooldown": 14.0, "first": 0.0, "after": 0.3, "near": 0.0, "far": 0.0, "forced": true, "loop": {"at": 0.8, "span": 1.8, "extra": 1.4}},
]
## (the bell on the rock, so far before him, tiles: src/art/cantor_fight.ts placesAt; up in the air from `up`; so far at the most, and back)
const LEAP := {"up": 0.42, "hit": 0.9, "echo": 1.7, "bell": 4.32, "aside": 0.196, "most": 3.1, "back": -3.3, "high": 11.0, "r": 1.35, "echo_dmg": 0.6, "lead": 0.42}
## (`seen`: from when one can tell where the ridges will lie: for the check that plays him)
## (`runs`: the sand's first hop; it bursts 1.2 s after. `wide`: the second verse is the same drawing larger: fewer ridges, farther apart)
const SONG := {"runs": 1.0, "bursts": 2.2, "again": 3.55, "seen": 0.5, "first": 1.18, "wide": 1.38}
const VOICE := {"aim": 0.7, "speed": 10.0, "half": 0.6, "back_half": 0.5, "back_dmg": 0.5, "far": 9.5}
const NEAR := 4.3
const BEHIND := 2.0
## (from four tiles on the wall of sand grows no broader: a column, as drawn; so far to either side of its middle)
const BROAD := 2.4
## (what it costs him, of all his life: his own voice in his face; and swollen by the whole gorge, lured from far)
const OWN_FACE := 0.02
const SWOLLEN := 0.06
const STONES := 6
const LEADS := {"out": 0.34, "aim": 0.78, "rolls": 1.04, "speed": 11.5, "half": 1.9, "long": 16.0}
const ALL := {"from": 0.25, "to": 1.95, "pull": 2.9, "speed": 9.5, "r": 13.0, "gap": 0.34, "hops": 1.05}
const HALF := 0.5
## (he stands open so often, and moves so much: so much more life than before, that he stands 70 to 110 s; each blow so much of his roll)
const LIFE := 3.3
const HARD := 0.76
const THIRD := 1.0 / 3.0
const VOICE_LIFE := 0.045
## (his sounds, each by a name of its own: what is borrowed till they are made)
const SOUNDS := {"bell_lands": ["bell_ring", -5.0, 0.46], "bell_echo": ["bell_muffled", -7.0, 0.5], "song": ["singing_stones", 0.0, 0.8], "bursts": ["explode", -3.0, 0.8], "breath": ["gust", -4.0, 0.7],
	"shout": ["crier_shout", -4.0, 0.66], "wall": ["ledge_crumble", 0.0, 0.75], "face": ["slam", -1.0, 0.75], "voice": ["choir_copy", -3.0, 1.0], "voice_gone": ["choir_silent", -4.0, 1.0],
	"fills": ["eyrie_wind", -4.0, 1.1], "chord": ["explode", 0.0, 0.55], "choir_comes": ["choir_rise", -6.0, 0.7],
	"shout_back": ["gust", -9.0, 0.6], "end": ["boss_roar", 0.0, 1.0], "chord_1": ["choir_copy", -7.0, 0.6], "chord_2": ["choir_copy", -7.0, 0.75], "chord_3": ["choir_copy", -7.0, 0.9], "chord_4": ["choir_copy", -7.0, 1.12]}
## (his own, made for him: each heard at 0 dB in the borrowed one's stead as soon as its file lies in assets/sound: <name>_1.mp3)
const OWN := {"bell_lands": "cantor_bell", "bell_echo": "cantor_echo", "song": "cantor_song", "bursts": "cantor_bursts", "shout": "cantor_shout", "shout_back": "cantor_shout_back", "face": "cantor_fall", "breath": "cantor_breath", "end": "cantor_end", "voice": "cantor_singer",
	"chord_1": "cantor_chord_1", "chord_2": "cantor_chord_2", "chord_3": "cantor_chord_3", "chord_4": "cantor_chord_4"}
## WHILE HE IS FOUGHT the hero lies lower and duller, and so does what is borrowed still: by the table of his approved track (sfx.gd `mix`), ["", dB more, false, nothing above so many Hz (0: all)] (sfx.gd `under`)
const UNDER := {"whirl": ["", -4.0, false, 3000], "hit": ["", -3.0, false, 4500], "swing": ["", -3.0, false, 4500], "crit": ["", -3.0, false, 5000], "step_stone": ["", -4.0, false, 0], "ledge_crumble": ["", -4.0, false, 2200], "choir_rise": ["", -1.0, false, 2600], "choir_silent": ["", -1.0, false, 2600],
	"eyrie_wind": ["", -1.0, false, 2600], "cult_hurt": ["", -2.0, false, 3000], "cult_death": ["", -2.0, false, 3000], "monster_die": ["", -2.0, false, 3000], "rare": ["", -2.0, false, 3500]}
## (his echo swells so long before it throws the sand up; his shout comes back rising so long, and ends as it strikes him; his last note is held so long, and he breaks so long after the last blow)
const SWELL := 0.55
const RISES := 0.9
const HELD := 1.7
const BREAKS := 1.35
const TOLLS := 2.35
## (the four voices, low to high: each one note)
const NOTES := [0.6, 0.75, 0.9, 1.12]

## what a check reads: each move, how often it was made and how often it struck the hero (one move once)
static var tally := {}
var told: Array = []
var singers: Array = []
var stones: Array = []
var _was := Vector2.INF
var _vel := Vector2.ZERO
var _next := -1
## (when each great move was last begun: from then its wait is counted, and one broken off waits as long)
var _begun := {}
var _last := -1
var _clock := 0.0
var _keep := Vector2.ZERO
var _up := 0.0
var _landed := {}


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(m) -> void:
	m.max_life = roundf(m.max_life * LIFE)
	m.life = m.max_life
	a1 = {"last": 0, "plate": -1, "gone": 0}


func fx(m) -> Node2D:
	return Sand.of(m)


## `from`: so far into it; `db`: so much more.
func heard(m, what: String, note := 1.0, from := 0.0, db := 0.0) -> void:
	var q: Array = SOUNDS[what]
	if own(what):
		q = [OWN[what], 0.0, 1.0]
	var n: int = m.mgr.sfx.asked
	var before = m.mgr.sfx.last_player
	m.mgr.sfx.play(q[0], float(q[1]) + db)
	var now = m.mgr.sfx.last_player
	if now != null and m.mgr.sfx.asked != n and (now != before or now.playing):
		now.pitch_scale = float(q[2]) * note
		if from > 0.0:
			now.seek(from)


static func own(what: String) -> bool:
	return OWN.has(what) and ResourceLoader.exists("res://assets/sound/%s_1.mp3" % OWN[what])


## THE CHORD IS ALL WHO STILL SING: a voice to each singer not struck down, together (what is borrowed has the burst under it).
func chord_heard(m) -> void:
	preload("res://scripts/boss_voices.gd").cry(m, "roar")
	var his := own("chord_1")
	for i in 4:
		if not (gone_voices() >> i) & 1:
			# (four of one borrowed name in one moment: else only the first would be heard)
			if not his:
				m.mgr.sfx._same_last.erase(SOUNDS["chord_%d" % (i + 1)][0])
			heard(m, "chord_%d" % (i + 1))
		elif i == 0 and his:
			# (the lowest carries the shaking of the gorge: silenced, it is felt still)
			heard(m, "chord_1", 1.0, 0.0, -10.0)
	if not his:
		heard(m, "chord")


## (a danger as a player reads it, for the check that plays him: check_boss_profile.gd)
func tell(fn: Callable, secs: float, until: float, label: String) -> void:
	told.append({"shape": "fn", "fn": fn, "len": secs, "lasts": until, "label": label})


static func count(move: String, struck: bool) -> void:
	if not tally.has(move):
		tally[move] = [0, 0]
	tally[move][1 if struck else 0] += 1


## A blow of his voice on the hero, `k` of his roll: `name` the move's (each time it is made it counts as landed once).
func strikes(m, hero, name: String, k: float, nth: int) -> bool:
	if not hero.alive or m.dead or not open_to(hero):
		return false
	var was: float = hero.life + hero.barrier
	m.fear_move = name
	m.harm_hero(hero, m._roll() * k * HARD)
	m.fear_move = ""
	if hero.life + hero.barrier >= was:
		return false
	if _landed.get(name, -1) != nth:
		_landed[name] = nth
		count(name, true)
	return true


func ahead(hero, secs: float) -> Vector2:
	return hero.world + _vel * secs


func gone_voices() -> int:
	return int(a1.get("gone", 0))


# --- every step ---

func tick(m, dt: float, _dist: float, hero) -> bool:
	_clock += dt
	var F = fx(m)
	F.begin(m, self)
	# (how the hero is going: over the last tenth or so of a second)
	if _was != Vector2.INF and dt > 0.0:
		var v: Vector2 = (hero.world - _was) / dt
		_vel = _vel.lerp(v.limit_length(5.0), clampf(dt * 9.0, 0.0, 1.0))
	_was = hero.world
	_solid(m, hero)
	var share: float = m.life / maxf(1.0, m.max_life)
	if share < HALF and singers.is_empty() and act == null:
		_choir(m, hero)
	for i in singers.size():
		var o = singers[i]
		if not (gone_voices() >> i) & 1 and (not is_instance_valid(o) or o.dead):
			a1["gone"] = gone_voices() | (1 << i)
			heard(m, "voice_gone", NOTES[i])
			# (two of his pipes dark for good: it costs him what that voice had of life. The arrows of one who stands far off find the singers before him: they are not lost)
			m.life = maxf(1.0, m.life - m.max_life * VOICE_LIFE)
	return _homeward(m, dt, hero)


## After each toll he goes on toward the middle of his gorge, stately, till his wait is over: his drawings lie round him, and not a wall behind him.
func _homeward(m, dt: float, hero) -> bool:
	if act != null or _last != TOLL or _next >= 0 or m._cd <= 0.0 or not hero.alive:
		return false
	var to: Vector2 = fx(m).mid - m.world
	if to.length() < 2.4:
		return false
	m.face = m.face.slerp(to.normalized(), clampf(dt * 7.0, 0.0, 1.0)).normalized() if m.face.dot(to) > -0.99 * to.length() else to.normalized()
	m.state = "chase"
	aside(m, dt, float(GAIT["pace"]), hero)
	slide(m, m.face * float(GAIT["pace"]) * m.slow() * dt)
	return true


## (a stone is as solid as it looks: who walks into one goes round it)
func _solid(m, hero) -> void:
	for s in stones:
		for who in [hero, m]:
			var d: Vector2 = who.world - s["at"]
			var r := 0.62 if who == hero else 0.75
			if d.length() < r and (who != hero or hero._act != "lunge") and (who == hero or act == null):
				var to: Vector2 = m.mgr.map.slide(who.world, 0.3, (d.normalized() if d.length() > 0.01 else Vector2(1, 0)) * (r - d.length()))
				who.world = to


func _choir(m, hero) -> void:
	var F = fx(m)
	F.sun_goes()
	m.call_line("My choir, sing!", 2.0)
	heard(m, "choir_comes")
	singers = F.choir_rises(m, hero, m.max_life * VOICE_LIFE)
	# (half his life gone before his first step of all: his waits are not yet set out, act1.gd)
	if POINT < cds.size():
		cds[POINT] = 1.5


# --- which move ---

func forced(_m) -> int:
	return _next


func can(m, a: Dictionary, _dist: float, _los: bool) -> bool:
	match str(a["id"]):
		"cantor:point":
			return singers.any(func(o): return is_instance_valid(o) and not o.dead)
		"cantor:chord":
			# (never without a way out of it: a voice gone, or a stone)
			return m.life < m.max_life * THIRD and (gone_voices() != 0 or not stones.is_empty())
	return true


func _pick(m, A: Array, dist: float, los: bool) -> int:
	if not los and dist > 9.0:
		return -1
	var ready: Array = []
	for i in [POINT, SHOUT, SAND, CHORD]:
		if cds[i] <= 0.0 and dist <= float(A[i]["far"]) and can(m, A[i], dist, los) and (los or i == SAND):
			ready.append(i)
	# (nothing to stand behind yet, and the chord near: a stone first)
	if m.life < m.max_life * (THIRD + 0.1) and gone_voices() == 0 and stones.is_empty() and ready.has(SHOUT):
		return SHOUT
	var toll: bool = los and dist <= float(A[TOLL]["far"])
	if ready.has(CHORD):
		return CHORD
	if ready.is_empty() or (toll and _last != TOLL and _last >= 0):
		return TOLL if toll else -1
	# (to one who keeps away his voice comes sooner than he does)
	if toll and dist < 5.0 and randf() < 0.15:
		return TOLL
	var got: int = ready[randi() % ready.size()]
	return SAND2 if got == SAND and m.life < m.max_life * HALF else got


func start(m, a: Dictionary, hero) -> void:
	_next = -1
	_up = 0.0
	act["n"] = _clock
	var i: int = act["i"]
	if i <= CHORD or i == SAND2:
		_last = SAND if i == SAND2 else i
		if i != TOLL:
			_begun[_last] = _clock
			if _last < cds.size():
				cds[_last] = float(ACTS[_last]["cooldown"])
		count(fear_id(a), false)
	if i == DOWN:
		m.face = _keep
		act["hand"] = hand_of(true, m.face, m.art)
	if i == SAND or i == SAND2:
		a1["plate"] = fx(m).pattern_for(ahead(hero, 0.5), int(a1["plate"]), float(SONG["first"]))
		m.call_line("Let the stones sing.", 1.8)
	if i == SHOUT:
		m.call_line("LISTEN!", 1.4)
		heard(m, "breath", 1.0, 0.06 if own("breath") else 0.0)
	if i == CHORD:
		heard(m, "fills")


func _turn(m, to: Vector2) -> void:
	if to.length() > 0.05:
		m.face = to.normalized()
		act["hand"] = hand_of(true, m.face, m.art)


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	var F = fx(m)
	var n := roundi(float(act.get("n", 0.0)) * 1000.0)
	var dmg := float(a["dmg"])
	match int(act["i"]):
		TOLL:
			_toll(m, F, n, dmg, t0, t1, dt, hero)
		SAND, SAND2:
			if crossed(t0, t1, 0.4):
				hero.kick(2.0)
				heard(m, "song")
				F.song(int(a1["plate"]), float(SONG["runs"]) - 0.4, float(SONG["bursts"]) - 0.4)
			if crossed(t0, t1, float(SONG["runs"]) + float(SONG["seen"])):
				tell(F.on_bare, float(SONG["bursts"]) - t1, float(SONG["bursts"]) - t1 + 0.03, "sand")
			# (the second verse)
			if int(act["i"]) == SAND2:
				if crossed(t0, t1, float(SONG["bursts"]) + 0.15):
					a1["plate"] = F.pattern_for(ahead(hero, 0.3), int(a1["plate"]), float(SONG["wide"]))
					F.song(int(a1["plate"]), 0.0, float(SONG["again"]) - t1)
					heard(m, "song", 1.2)
				if crossed(t0, t1, float(SONG["bursts"]) + 0.15 + float(SONG["seen"])):
					tell(F.on_bare, float(SONG["again"]) - t1, float(SONG["again"]) - t1 + 0.03, "sand")
				if crossed(t0, t1, float(SONG["again"])):
					hero.kick(5.0)
					heard(m, "bursts")
					if F.on_bare(hero.world, 0.0) and strikes(m, hero, "sand", dmg, n):
						knock(hero, m.world, 0.5)
			if crossed(t0, t1, float(SONG["bursts"])):
				hero.kick(5.0)
				heard(m, "bursts")
				if F.on_bare(hero.world, 0.0):
					if strikes(m, hero, "sand", dmg, n):
						knock(hero, m.world, 0.5)
		SHOUT:
			if t1 < float(VOICE["aim"]):
				_turn(m, ahead(hero, 0.25) - m.world)
				F.breath(m.world, m.face, float(VOICE["half"]), clampf(t1 / 0.7, 0.0, 1.0), t1)
			if crossed(t0, t1, float(VOICE["aim"])):
				var at: Vector2 = m.world
				var f: Vector2 = m.face
				# (the wall close behind the hero as he aims: lured)
				var gives: float = F.wall_from(at + f * 0.7, f, float(VOICE["far"]))
				act["lured"] = gives < INF and gives + 0.7 - at.distance_to(hero.world) < BEHIND
				tell(F.in_cone.bind(at, f, float(VOICE["half"]), float(VOICE["far"])), 1.0 - t1, 1.0 - t1 + 0.9, "bellow")
			if t1 < 1.0 and t1 >= float(VOICE["aim"]):
				F.breath(m.world, m.face, float(VOICE["half"]), 1.0, t1)
			if crossed(t0, t1, 1.0):
				hero.kick(6.0)
				heard(m, "shout")
				preload("res://scripts/boss_voices.gd").cry(m, "effort")
				F.shout(m, m.world + m.face * 0.7, m.face, dmg, n, bool(act.get("lured", false)))
		POINT:
			_point(m, F, n, dmg, t0, t1, hero)
		CHORD:
			if t1 >= float(ALL["from"]) and t1 < float(ALL["to"]):
				F.draws(m.world, clampf((t1 - 0.25) / 0.8, 0.0, 1.0))
				var d: Vector2 = m.world - hero.world
				if hero.alive and hero._act != "lunge" and d.length() > 1.3 and not hero.has("resolute"):
					hero.world = m.mgr.map.slide(hero.world, 0.3, d.normalized() * float(ALL["pull"]) * clampf((t1 - 0.25) / 0.5, 0.0, 1.0) * dt)
			if t1 >= float(ALL["from"]) and t1 < float(a["hit"]):
				F.all_sign(m.world, gone_voices(), 0.0, (t1 - 0.2) / 1.8)
			# (the sand hops wherever it will strike: not toward a voice that is gone, not behind a stone)
			if t1 >= float(ALL["hops"]) and t1 < float(a["hit"]):
				F.all_hops(m.world, gone_voices(), clampf((t1 - float(ALL["hops"])) / 0.35, 0.0, 1.0))
			if crossed(t0, t1, float(ALL["hops"]) + 0.15):
				tell(F.in_chord.bind(m.world, gone_voices()), float(a["hit"]) - t1, float(a["hit"]) - t1 + 0.9, "chord")
			if crossed(t0, t1, float(a["hit"])):
				hero.kick(9.0)
				chord_heard(m)
				F.chord(m, m.world, gone_voices(), dmg, n)
		EMPTY:
			if crossed(t0, t1, 0.4) or crossed(t0, t1, 1.45):
				F.coughs(m.world + m.face * 1.1)


func _toll(m, F, n: int, dmg: float, t0: float, t1: float, dt: float, hero) -> void:
	var L := LEAP
	var spot := func() -> Vector2:
		var to: Vector2 = ahead(hero, float(L["lead"])) - m.world
		# (to one close by he leaps back, and lays it where that one will come after him)
		var d := clampf(to.length() - 1.0 * clampf((float(L["bell"]) - to.length()) / 2.5, 0.0, 1.0), 1.0, float(L["bell"]) + float(L["most"]))
		return m.world + (to.normalized() if to.length() > 0.05 else m.face) * d
	if t1 < float(L["up"]):
		_turn(m, (ahead(hero, 0.2) - m.world).rotated(-float(L["aside"])))
		if t1 > 0.15:
			F.hops(spot.call(), float(L["r"]), clampf((t1 - 0.15) / 0.3, 0.0, 1.0) * 0.6, t1 / float(L["hit"]))
	if crossed(t0, t1, float(L["up"])):
		var s: Vector2 = spot.call()
		# (the bell comes down a little to his right)
		_turn(m, (s - m.world).rotated(-float(L["aside"])))
		act["spot"] = s
		act["dir"] = (s - m.world).normalized()
		act["go"] = m.world.distance_to(s) - float(L["bell"])
		tell(F.near.bind(s, float(L["r"])), float(L["hit"]) - t1, float(L["echo"]) - t1 + 0.05, "toll")
	if not act.has("spot"):
		return
	var at: Vector2 = act["spot"]
	if t1 < float(L["hit"]) + 0.05 and t0 >= float(L["up"]) - dt:
		var k0 := clampf((t0 - float(L["up"])) / (float(L["hit"]) - float(L["up"])), 0.0, 1.0)
		var k1 := clampf((t1 - float(L["up"])) / (float(L["hit"]) - float(L["up"])), 0.0, 1.0)
		slide(m, act["dir"] * float(act["go"]) * (k1 - k0))
		_up = float(L["high"]) * (0.6 + 0.35 * absf(float(act["go"]))) * 4.0 * k1 * (1.0 - k1)
		F.hops(at, float(L["r"]), 1.0, t1 / float(L["hit"]))
	if crossed(t0, t1, float(L["hit"])):
		_up = 0.0
		hero.kick(5.0)
		heard(m, "bell_lands")
		F.bell(at, m.world, float(L["r"]))
		if hero.world.distance_to(at) <= float(L["r"]) + 0.15:
			if strikes(m, hero, "toll", dmg, n):
				knock(hero, at, 0.7)
		F.answer(at, float(L["echo"]) - float(L["hit"]))
	if t1 > float(L["hit"]) and t1 < float(L["echo"]):
		F.hops(at, float(L["r"]), 0.45 + 0.55 * (t1 - 0.9) / 0.8, 0.2 + 0.8 * (t1 - 0.9) / 0.8)
	if own("bell_echo") and crossed(t0, t1, float(L["echo"]) - SWELL):
		heard(m, "bell_echo")
	if crossed(t0, t1, float(L["echo"])):
		hero.kick(3.0)
		if not own("bell_echo"):
			heard(m, "bell_echo")
		F.echo(at, float(L["r"]))
		if hero.world.distance_to(at) <= float(L["r"]) + 0.15:
			strikes(m, hero, "toll", dmg * float(L["echo_dmg"]), n)


func _point(m, F, n: int, dmg: float, t0: float, t1: float, hero) -> void:
	var L := LEADS
	if not act.has("who"):
		# (the one whose ridge has the best way to him: near enough to be soon there, never through the leader himself)
		var best = null
		for i in singers.size():
			var o = singers[i]
			if not is_instance_valid(o) or o.dead:
				continue
			var s: float = absf(o.world.distance_to(hero.world) - 5.0) + randf() * 3.0
			if best == null or s < best[0]:
				best = [s, i]
		if best == null:
			return
		act["who"] = best[1]
	var o = singers[act["who"]]
	if not is_instance_valid(o) or o.dead:
		return
	if t1 < float(L["rolls"]):
		_turn(m, o.world - m.world)
	if t1 >= float(L["out"]) and t1 < float(L["aim"]):
		act["way"] = (ahead(hero, 0.4 + o.world.distance_to(hero.world) / float(L["speed"]) * 0.6) - o.world).normalized()
	if crossed(t0, t1, float(L["out"])):
		F.sings(int(act["who"]))
	if not act.has("way"):
		return
	if t1 >= float(L["out"]) and t1 < float(L["rolls"]):
		F.lane(o.world, act["way"], float(L["half"]), clampf((t1 - 0.34) / 0.3, 0.0, 1.0), 0.05 + 0.95 * (t1 - 0.34) / 0.7)
	if crossed(t0, t1, float(L["aim"])):
		tell(F.in_lane.bind(o.world, act["way"], float(L["half"])), float(L["rolls"]) - t1 + o.world.distance_to(hero.world) / float(L["speed"]), 1.9, "point")
	if crossed(t0, t1, float(L["rolls"])):
		heard(m, "voice", NOTES[int(act["who"])])
		hero.kick(2.0)
		F.rolls(m, int(act["who"]), o.world, act["way"], dmg, n)


func end(m, a: Dictionary, _hero) -> void:
	_up = 0.0
	var i := ACTS.find(a)
	if i == CHORD:
		_next = EMPTY
		_keep = m.face
	if i == SAND2:
		i = SAND
	if _begun.has(i) and i < cds.size():
		cds[i] = float(ACTS[i]["cooldown"]) - (_clock - float(_begun[i]))


func broken(_m, _a: Dictionary, _hero) -> void:
	_up = 0.0


## His own voice in his face: thrown down, whatever he was at.
func thrown_down(m, hero, from: Vector2, share := OWN_FACE) -> void:
	if m.dead or (act != null and int(act["i"]) == DOWN):
		return
	_keep = (from - m.world).normalized() if from.distance_to(m.world) > 0.05 else m.face
	_up = 0.0
	act = null
	m.state = "chase"
	start_act(m, ACTS, DOWN, hero)
	m.life = maxf(1.0, m.life - m.max_life * share)
	heard(m, "face")
	preload("res://scripts/boss_voices.gd").cry(m, "hurt")
	count("own_face", false)
	hero.kick(4.0)


func died(m) -> void:
	var F = fx(m)
	F.ends()
	peril(m, "cantor:end", m.world, {"dur": 3.2})
	# (his last note tears him apart: seen from near, whole, and two seconds after it)
	preload("res://scripts/end_look.gd").on(m, m.mgr.hero, 1.6, 5.4, 72.0)
	if own("end"):
		heard(m, "end", 1.0, HELD - BREAKS)
	m.get_tree().create_timer(BREAKS).timeout.connect(func() -> void: if is_instance_valid(m): preload("res://scripts/boss_voices.gd").cry(m, "death"))
	# (what is left of him: the bell lies where his picture lays it, src/art/cantor_anew_moves.ts BELL_ROLL; it tolls once more)
	var hand := hand_of(true, m.face, m.art)
	F.remains(m.world, beside(m.world, m.face, hand, 0.36, 0.97), BREAKS, TOLLS)
	m.get_tree().create_timer(TOLLS).timeout.connect(func() -> void: if is_instance_valid(m): heard(m, "bell_lands", 1.0, 0.0, -5.0))
	for o in singers:
		if is_instance_valid(o) and not o.dead:
			o.life = 1.0
			o.hurt(2.0)


func lift(_m) -> float:
	return _up


## Struck as he walks, he walks on.
func shown(m) -> Dictionary:
	if m.dead or m.state == "act" or mode != "walk" or not m.art.has("reel") or m.struck_t >= m.art.length("reel"):
		return {}
	return {"list": "walk", "i": floori(maxf(0.0, gt) * m.art.fps("walk") + 1e-6) % maxi(1, m.art.count(0, "walk"))}


## (a blow lights him only where the blade lands: act1/cantor_anew.gd `blade`)
func flash_k(_m) -> float:
	return 0.0


# --- ONE OF HIS SINGERS: he stands on his stone and sings; he does nothing else ---
class Singer extends "res://scripts/act1/act1.gd":
	var sings := 0.0
	var clock := 0.0

	func gait() -> Dictionary:
		return {"pace": 1.0, "cycle": 1.0, "setOff": 0.0, "halt": 0.0, "stopAt": 99.0, "slack": 9.0, "trueBack": true}

	func step(m, dt: float, hero) -> void:
		_struck = m.struck_t
		clock += dt
		sings = maxf(0.0, sings - dt)
		m.state = "chase"
		var to: Vector2 = hero.world - m.world
		if to.length() > 0.05 and sings <= 0.0:
			m.face = to.normalized()
		if _struck < m.art.length("reel"):
			m._set_list("reel")
			m._anim_t = _struck
		elif sings > 0.0:
			m._set_list("idle")
			m._anim_t = clock
		else:
			m._set_list("idle")
			m._anim_t = clock

	func shown(m) -> Dictionary:
		return {"list": "sing", "i": int(clock * 10.0) % 6} if sings > 0.0 and not m.dead and _struck > 0.3 else {}

	## (the blow turns him side on: he falls across the picture. Fallen toward or away from it he looked to be standing still)
	func died(m) -> void:
		m.face = Vector2(1, -1).normalized() * (1.0 if m.face.x - m.face.y >= 0.0 else -1.0)

	func lift(m) -> float:
		return 0.0 if m.dead else 9.0
