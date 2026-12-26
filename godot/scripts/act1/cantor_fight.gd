## THE CANTOR'S FIGHT MADE PLAIN (floor 8's boss; CANTOR_FIGHT, act1/cantor_anew.gd, off: `--cantorfight=1`, and only with CANTOR_ANEW: else he is cantor.gd's, to the dot): his rules.
## His pictures: src/art/cantor_fight.ts; what his voice and his bell do to the sand, and what of it strikes the hero where: cantor_fight_fx.gd, cantor_wave.gd.
##   THE LAW: at any two seconds, small and without sound, anybody can say in three words what happens. SOUND IS SAND THAT RUNS OUT IN A WAVE; the light in his pipes says it is coming.
##   THE BELL (bell; within 6 tiles), his plain blow, a third of all he does at the most: the staff back over his shoulder, the bell behind him like a wrecking ball; at 0.8 s it lies on the sand
##     where the hero was going at 0.42 s. Its shade is the sign. It leaps once and he has to heave it up again.
##   THE WHIRL (whirl): the bell goes round him at the staff's full length, twice, faster; at his feet one is under it. From half his life three times, and he goes toward the hero with it. Then it
##     flies on, drags him two steps and down on his knee: the opening.
##   LISTEN! (listen): bent back like a bow, his pipes fill one after another; three fronts of sand as high as a man, one behind the other, a clear gap between. With a wall of rock close behind the
##     hero the last comes back off it, into his own face: he is thrown down, 2.45 s.
##   THE RINGS (rings): the staff rammed into the sand, the bell on it struck with the flat of his hand, three times, at an uneven beat his arm shows: a ridge of sand runs out over the whole
##     floor each time. One rolls through it.
##   THE CHOIR (choir): four singers stand on their stones round his gorge. They do nothing until he points: that one's pipe fills with light and a ring runs out from its stone. From half his life
##     two of them, then all four, one after another. One struck down is two of his pipes dark for good, and as much of his life gone as it had.
##   THE LAST NOTE (note): below a third, once every 20 s: he rises to all his height, all his pipes fill, the sand creeps toward him and heaps up round him; at 2.4 s it runs out as one great
##     breaking wave. Within its bank, at his feet, or behind a singer's stone, one is safe. After it he is empty (empty, 2.1 s).
##   Never the same great move twice within 14 s (his choir, from half his life, 10); two great ones to a bell.
##   ONLY WHILE HIS LAST NOTE CLIMBS the light goes, some three seconds: his pipes are the lamp.
extends "res://scripts/act1/act1.gd"

const Sand := preload("res://scripts/act1/cantor_fight_fx.gd")

const BELL := 0
const WHIRL := 1
const LISTEN := 2
const RINGS := 3
const CHOIR := 4
const NOTE := 5
const EMPTY := 6
const DOWN := 7
const WHIRL3 := 8
const CHOIR2 := 9
const CHOIR4 := 10
## (the great ones, and which of them each of the three longer ones is)
const GREAT := [WHIRL, LISTEN, RINGS, CHOIR]
const IS := {WHIRL3: WHIRL, CHOIR2: CHOIR, CHOIR4: CHOIR}
const GAIT := {"pace": 1.9, "cycle": 1.2, "setOff": 0.0, "halt": 0.0, "stopAt": 3.2, "slack": 0.5, "trueBack": true}
## (his own pace, tiles a second: his strides are as long as he goes)
const PACE := 2.3
const ACTS := [
	{"id": "cantor:bell", "clip": "bell", "long": 2.05, "hit": 0.8, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.2, "near": 0.0, "far": 6.0},
	{"id": "cantor:whirl", "clip": "wind", "long": 3.77, "hit": 0.62, "dmg": 0.9, "cooldown": 14.0, "first": 2.0, "after": 0.2, "near": 0.0, "far": 5.6},
	{"id": "cantor:listen", "clip": "listen", "long": 3.0, "hit": 1.0, "dmg": 0.6, "cooldown": 14.0, "first": 5.0, "after": 0.15, "near": 0.0, "far": 9.5},
	{"id": "cantor:rings", "clip": "gong", "long": 5.55, "hit": 1.08, "dmg": 0.55, "cooldown": 15.0, "first": 8.5, "after": 0.15, "near": 0.0, "far": 16.0},
	{"id": "cantor:choir", "clip": "lead", "long": 1.45, "hit": 0.95, "dmg": 0.5, "cooldown": 14.0, "first": 0.5, "after": 0.2, "near": 0.0, "far": 16.0},
	{"id": "cantor:note", "clip": "note", "long": 3.4, "hit": 2.4, "dmg": 1.25, "cooldown": 20.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 16.0},
	{"id": "cantor:empty", "clip": "empty", "long": 2.1, "hit": 0.0, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.2, "near": 0.0, "far": 0.0, "forced": true},
	{"id": "cantor:down", "clip": "down", "long": 2.45, "hit": 0.0, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.2, "near": 0.0, "far": 0.0, "forced": true},
	{"id": "cantor:whirl", "clip": "wind", "long": 4.37, "hit": 0.62, "dmg": 0.9, "cooldown": 14.0, "first": 0.0, "after": 0.2, "near": 0.0, "far": 0.0, "forced": true},
	{"id": "cantor:choir", "clip": "lead", "long": 1.95, "hit": 0.95, "dmg": 0.5, "cooldown": 14.0, "first": 0.0, "after": 0.2, "near": 0.0, "far": 0.0, "forced": true},
	{"id": "cantor:choir", "clip": "lead", "long": 3.4, "hit": 0.95, "dmg": 0.5, "cooldown": 14.0, "first": 0.0, "after": 0.2, "near": 0.0, "far": 0.0, "forced": true},
]
## (the bell on the sand, so far before him, so far to his right, tiles: src/art/cantor_fight.ts placesAt; `aim`: from then he goes for that spot; so far on at the most, and back)
const BLOW := {"shows": 0.06, "aim": 0.42, "goes": 0.5, "hit": 0.8, "lands": 1.14, "bell": 3.5, "aside": 0.46, "most": 2.6, "back": -1.7, "r": 1.35, "lead": 0.34}
## (its way: how far out the bell goes; what of the ground is under staff and bell; how fast he turns at first and at last, radians a second; the wind-up; how far it drags him)
const TURN := {"wind": 0.62, "r": 2.92, "in": 1.4, "out": 3.65, "from": 6.63, "to": 14.3, "goes": 1.7, "drags": 2.3, "drag_for": 0.4, "lands": 0.44, "lag": 0.16}
## (`half`: so far to either side of its middle a front strikes, radians; `wide`: so far each of the three is drawn, its ends low in the sand)
const VOICE := {"aim": 0.72, "beat": 0.5, "speed": 7.0, "half": 0.74, "wide": [0.98, 1.06, 1.16], "far": 9.5, "back_speed": 9.0, "back_dmg": 0.6, "mouth": 0.55}
## (his voice comes back off a wall that stands no further than so many tiles behind the hero as he aims)
const BEHIND := 2.2
## (what it costs him, of all his life: his own voice in his face)
const OWN_FACE := 0.05
## THE BEAT OF HIS HAND: when each stroke falls; the one or the other. Never nearer than a man can roll twice.
const BEATS := [[1.08, 2.64, 4.62], [1.08, 3.06, 4.62]]
## (so near the middle of his gorge he stays, tiles; and from there his rings run)
const HOME := 3.2
## (so long he tries to get back there for his last note)
const PATIENCE := 2.4
const RING := {"speed": 7.0, "dies": 13.0, "from": 0.5}
## (when his arm is out at each of them; so long after, the ring runs)
const POINTS := {CHOIR: [0.32], CHOIR2: [0.32, 0.82], CHOIR4: [0.32, 0.80, 1.80, 2.28]}
const ANSWERS := 0.62
const LAST := {"hit": 2.4, "safe": 1.75, "bank": 2.15, "pull": 1.7, "from": 0.5, "speed": 9.0, "r": 13.0}
const HALF := 0.5
const THIRD := 1.0 / 3.0
## (he stands open so often, and moves so much: so much more life than before; each blow so much of his roll: act1/cantor.gd's)
const LIFE := 3.3
const HARD := 0.76
const VOICE_LIFE := 0.045
## (a singer has so many times that himself)
const HARDY := 1.5
## (his sounds, each by a name of its own: what is borrowed till they are made)
const SOUNDS := {"bell_lands": ["bell_ring", -5.0, 0.46], "bell_soft": ["bell_muffled", -8.0, 0.6], "whirl": ["gust", -7.0, 0.8], "breath": ["gust", -4.0, 0.7], "shout": ["crier_shout", -4.0, 0.66],
	"wall": ["ledge_crumble", 0.0, 0.75], "face": ["slam", -1.0, 0.75], "voice": ["choir_copy", -3.0, 1.0], "voice_gone": ["choir_silent", -4.0, 1.0], "ram": ["slam", -8.0, 0.7],
	"ridge": ["step_gravel", -9.0, 0.6], "fills": ["eyrie_wind", -4.0, 1.1], "note": ["explode", 0.0, 0.55], "shout_back": ["gust", -9.0, 0.6], "end": ["boss_roar", 0.0, 1.0],
	"chord_1": ["choir_copy", -7.0, 0.6], "chord_2": ["choir_copy", -7.0, 0.75], "chord_3": ["choir_copy", -7.0, 0.9], "chord_4": ["choir_copy", -7.0, 1.12]}
## (his own, made for him: each heard at 0 dB in the borrowed one's stead as soon as its file lies in assets/sound: <name>_1.mp3)
const OWN := {"bell_lands": "cantor_bell", "bell_soft": "cantor_echo", "shout": "cantor_shout", "shout_back": "cantor_shout_back", "face": "cantor_fall", "breath": "cantor_breath", "end": "cantor_end", "voice": "cantor_singer",
	"ridge": "cantor_ridge", "whirl": "cantor_whirl", "ram": "cantor_ram", "fills": "cantor_fills", "wall": "cantor_wall", "voice_gone": "cantor_voice_gone", "note": "cantor_bursts",
	"chord_1": "cantor_chord_1", "chord_2": "cantor_chord_2", "chord_3": "cantor_chord_3", "chord_4": "cantor_chord_4"}
## WHILE HE IS FOUGHT the hero lies lower and duller, and so does what is borrowed still: by the table of his approved track (sfx.gd `mix`), ["", dB more, false, nothing above so many Hz (0: all)] (sfx.gd `under`)
const UNDER := {"whirl": ["", -4.0, false, 3000], "hit": ["", -3.0, false, 4500], "swing": ["", -3.0, false, 4500], "crit": ["", -3.0, false, 5000], "step_stone": ["", -4.0, false, 0], "ledge_crumble": ["", -4.0, false, 2200], "choir_rise": ["", -1.0, false, 2600], "choir_silent": ["", -1.0, false, 2600],
	"eyrie_wind": ["", -1.0, false, 2600], "cult_hurt": ["", -2.0, false, 3000], "cult_death": ["", -2.0, false, 3000], "monster_die": ["", -2.0, false, 3000], "rare": ["", -2.0, false, 3500]}
## (his last note is held so long, and he breaks so long after the last blow; his shout comes back rising so long, and ends as it strikes him)
const HELD := 1.7
const BREAKS := 1.35
const RISES := 0.9
const TOLLS := 2.35
## (the four voices, low to high: each one note)
const NOTES := [0.6, 0.75, 0.9, 1.12]

## what a check reads: each move, how often it was made and how often it struck the hero (one move once)
static var tally := {}
## (and when each was begun, seconds into the fight; how long he has stood open, and fought)
static var diary: Array = []
static var open_for := [0.0, 0.0]
var told: Array = []
var singers: Array = []
var _was := Vector2.INF
var _vel := Vector2.ZERO
var _next := -1
## (when each great move was last begun: from then its wait is counted, and one broken off waits as long)
var _begun := {}
var _last := -1
## (how many great ones since the last bell)
var _greats := 1
var _clock := 0.0
var _keep := Vector2.ZERO
var _up := 0.0
var _landed := {}
## (his voice is on its way back to him: he stands and listens)
var _comes_back := false


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(m) -> void:
	m.max_life = roundf(m.max_life * LIFE)
	m.life = m.max_life
	a1 = {"last": 0, "gone": 0}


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


## THE LAST NOTE IS ALL WHO STILL SING: a voice to each singer not struck down, together (what is borrowed has the burst under it).
func note_heard(m) -> void:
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
	heard(m, "note", 1.0, 0.0, -2.0 if his else 0.0)


## (a danger as a player reads it, for the check that plays him: check_boss_profile.gd. `more`: "roll", a call that says in how many seconds it is on him: one rolls through it)
func tell(fn: Callable, secs: float, until: float, label: String, more := {}) -> void:
	var d := {"shape": "fn", "fn": fn, "len": secs, "lasts": until, "label": label}
	d.merge(more)
	told.append(d)


## A RIDGE THAT WILL RUN from `at` in `secs`, as a player reads it: where it is by then, and in how many seconds it is on him.
func tell_ring(hero, at: Vector2, secs: float, label: String) -> void:
	var from := _clock + secs
	var v: float = RING["speed"]
	var left := func() -> float: return from - _clock + (hero.world.distance_to(at) - float(RING["from"]) - 0.1) / v
	var still := func(p: Vector2) -> bool: return p.distance_to(at) > (_clock - from) * v + float(RING["from"]) - 0.2 and p.distance_to(at) < float(RING["dies"])
	tell(still, maxf(0.02, left.call()), secs + (float(RING["dies"]) - float(RING["from"])) / v, label, {"roll": left, "from": at})


## (for the check that plays from far: he stands rooted behind his rings or his choir, or lies open: it turns and shoots)
func stands_open() -> bool:
	return helpless() or act != null and int(IS.get(act["i"], act["i"])) in [RINGS, CHOIR]


## Whether he can do nothing just now: he heaves at his bell, hangs there empty, lies.
func helpless() -> bool:
	if act == null:
		return false
	var t: float = act["t"]
	match int(act["i"]):
		BELL:
			return t > 0.95
		WHIRL, WHIRL3:
			return t > float(TURN["wind"]) + turns_for(3 if int(act["i"]) == WHIRL3 else 2) + float(TURN["lands"])
		EMPTY:
			return true
		DOWN:
			return t > 0.2
	return false


static func count(move: String, struck: bool) -> void:
	if not tally.has(move):
		tally[move] = [0, 0]
	tally[move][1 if struck else 0] += 1


## A blow of his on the hero, `k` of his roll: `name` the move's (each time it is made it counts as landed once).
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


## (the row of his list of colours, tools/bake_cantor_fight.ts: a bit for each voice gone, and one for ash after his last note)
func inks() -> int:
	return gone_voices() + 16 * int(a1.get("ash", 0))


## (for the log of his signs, pair_signs_log.gd: each move that strikes a place on the ground, how much of its warning is over)
func signs() -> Array:
	if act == null:
		return []
	var t: float = act["t"]
	match int(IS.get(act["i"], act["i"])):
		BELL:
			return [{"key": "bell", "k": t / 0.8}]
		WHIRL:
			return [{"key": "whirl", "k": t / 0.62}]
		LISTEN:
			return [{"key": "listen", "k": t}]
		RINGS:
			return [{"key": "rings", "k": t / 1.08}]
		CHOIR:
			return [{"key": "choir", "k": (t - 0.2) / 0.75}]
		NOTE:
			return [{"key": "note", "k": t / 2.4}]
	return []


# --- every step ---

func tick(m, dt: float, _dist: float, hero) -> bool:
	if _clock == 0.0:
		diary = []
		open_for = [0.0, 0.0]
	_clock += dt
	open_for[1] += dt
	if helpless():
		open_for[0] += dt
	var F = fx(m)
	F.begin(m, self)
	# (how the hero is going: over the last tenth or so of a second)
	if _was != Vector2.INF and dt > 0.0:
		var v: Vector2 = (hero.world - _was) / dt
		_vel = _vel.lerp(v.limit_length(5.0), clampf(dt * 9.0, 0.0, 1.0))
	_was = hero.world
	_solid(m, hero, F, dt)
	if singers.is_empty():
		singers = F.choir_rises(m, hero, m.max_life * VOICE_LIFE)
	# (whoever is not on his stone as the fight begins, his entrance not played: up it now)
	if _clock > 0.3:
		for o in singers:
			if is_instance_valid(o) and not o.dead and o.h2.hid:
				o.h2.climbs(0.72)
	for i in singers.size():
		var o = singers[i]
		if not (gone_voices() >> i) & 1 and (not is_instance_valid(o) or o.dead):
			a1["gone"] = gone_voices() | (1 << i)
			heard(m, "voice_gone", NOTES[i])
			diary.append([snappedf(_clock, 0.1), "(voice %d gone)" % (i + 1)])
			# (two of his pipes dark for good: it costs him what that voice had of life. The arrows of one who stands far off find the singers before him: they are not lost)
			m.life = maxf(1.0, m.life - m.max_life * VOICE_LIFE)
			F.cracks(m)
	if _comes_back and act == null:
		m._cd = maxf(m._cd, 0.1)
	return _homeward(m, dt, hero) or _at_once(m, _dist, hero)


## HIS WAIT OVER HE BEGINS OUT OF HIS STRIDE: he does not walk it to its end first (act1.gd step). His last note, once it is due, as soon as he is in the middle.
func _at_once(m, dist: float, hero) -> bool:
	if act != null or _next >= 0 or m._cd > 0.0 or not hero.alive or cds.size() != ACTS.size() or _comes_back:
		return false
	var i := _pick(m, ACTS, dist, dist < 16.0 and m.sees_hero(hero))
	if i < 0:
		return false
	start_act(m, ACTS, i, hero)
	return true


## Between two moves he strides on toward the middle of his gorge till his wait is over: his waves run out round him, and not a wall behind him.
func _homeward(m, dt: float, hero) -> bool:
	if act != null or _next >= 0 or not hero.alive or _comes_back or m._cd > 9.0:
		return false
	var to: Vector2 = _around(m, fx(m).mid - m.world, hero)
	# (his last note he sings in the middle of it, and nowhere else)
	var due: bool = m.life < m.max_life * THIRD and cds.size() > NOTE and cds[NOTE] <= 0.0 and m._cd > -PATIENCE
	# (and before his rings he goes back so far that they run over all the floor)
	# (but he does not go on trying: held up on his way he sings where he stands)
	var rings: bool = m._cd <= 0.0 and m._cd > -1.4 and to.length() > 4.2 and _pick(m, ACTS, m.world.distance_to(hero.world), true) == RINGS
	if to.length() < (3.3 if due or rings else 2.6) or (m._cd <= 0.0 and not due and not rings):
		return false
	for k in cds.size():
		cds[k] -= dt * m.rage()
	m.face = m.face.slerp(to.normalized(), clampf(dt * 7.0, 0.0, 1.0)).normalized() if m.face.dot(to) > -0.99 * to.length() else to.normalized()
	m.state = "chase"
	aside(m, dt, PACE, hero)
	slide(m, m.face * PACE * m.slow() * dt)
	return true


## The way `to`, turned aside so far that it goes past a stone that stands in it, and past the hero.
func _around(m, to: Vector2, hero) -> Vector2:
	var way := to.normalized()
	for at in fx(m).places + [hero.world]:
		var d: Vector2 = at - m.world
		if d.dot(way) > 0.0 and d.length() < minf(2.4, to.length() + 0.6) and absf(way.cross(d)) < 1.3:
			var side := 1.0 if way.cross(d) >= 0.0 else -1.0
			way = way.rotated(-side * (asin(clampf(1.3 / maxf(d.length(), 0.01), 0.0, 1.0)) - asin(clampf(absf(way.cross(d)) / maxf(d.length(), 0.01), 0.0, 1.0))))
	return way * to.length()


## (a stone is as solid as it looks: who walks into one goes round it)
func _solid(m, hero, F, dt: float) -> void:
	for at in F.places:
		for who in [hero, m]:
			var d: Vector2 = who.world - at
			var r := 0.98 if who == hero else 1.1
			if d.length() < r and (who != hero or hero._act != "lunge") and (who == hero or act == null):
				var out := d.normalized() if d.length() > 0.01 else Vector2(1, 0)
				# (he, going straight at it, is led past it)
				var by := out.orthogonal() * (1.0 if out.orthogonal().dot(m.face) >= 0.0 else -1.0) * 1.4 * dt if who == m else Vector2.ZERO
				who.world = m.mgr.map.slide(who.world, 0.3, out * (r - d.length()) + by)


# --- which move ---

func forced(_m) -> int:
	return _next


func can(m, a: Dictionary, _dist: float, _los: bool) -> bool:
	match str(a["id"]):
		"cantor:choir":
			return singers.any(func(o): return is_instance_valid(o) and not o.dead)
		"cantor:note":
			return m.life < m.max_life * THIRD
	return true


func _pick(m, A: Array, dist: float, los: bool) -> int:
	if not los and dist > 9.0:
		return -1
	var late: bool = m.life < m.max_life * HALF
	if cds[NOTE] <= 0.0 and can(m, A[NOTE], dist, los) and (m.world.distance_to(fx(m).mid) < 3.5 or m._cd < -PATIENCE):
		return NOTE
	var bell: bool = los and dist <= float(A[BELL]["far"])
	if bell and _greats >= 2:
		return BELL
	var ready: Array = []
	for i in GREAT:
		# (from half his life he goes after one with his whirl)
		var far := 9.0 if i == WHIRL and late else float(A[i]["far"])
		if cds[i] <= 0.0 and dist <= far and can(m, A[i], dist, los) and (los or i in [RINGS, CHOIR]) and i != _last:
			ready.append(i)
	if ready.is_empty():
		return BELL if bell and _last != BELL else -1
	# (the one longest not seen; to one close by sooner the whirl, to one far off sooner his voice)
	ready.sort_custom(func(p, q): return _due(p, dist, late) < _due(q, dist, late))
	var got: int = ready[0]
	if got == WHIRL and late:
		return WHIRL3
	if got == CHOIR and late:
		var up := singers.filter(func(o): return is_instance_valid(o) and not o.dead).size()
		a1["led"] = int(a1.get("led", 0)) + 1
		return CHOIR if up < 2 else CHOIR2 if int(a1["led"]) < 2 or up < 3 else CHOIR4
	return got


func _due(i: int, dist: float, late := false) -> float:
	# (from half his life his choir comes round sooner: two of them, and then all who are left)
	return float(_begun.get(i, -30.0 + 3.0 * GREAT.find(i))) + (4.0 if i == WHIRL and dist > 4.5 else 0.0) + (3.0 if i == LISTEN and dist < 1.6 else 0.0) - (9.0 if i == CHOIR and late else 0.0)


## How long until he may do it again.
func _waits(m, i: int) -> float:
	return 10.0 if i == CHOIR and m.life < m.max_life * HALF else float(ACTS[i]["cooldown"])


func start(m, a: Dictionary, hero) -> void:
	_next = -1
	_up = 0.0
	act["n"] = _clock
	var i: int = act["i"]
	var is_ := int(IS.get(i, i))
	if is_ <= NOTE:
		_last = is_
		_greats = 0 if is_ == BELL else _greats + 1
		if is_ != BELL:
			_begun[is_] = _clock
			cds[is_] = _waits(m, is_)
		count(fear_id(a), false)
	else:
		# (up again he does not begin with the plain bell)
		_greats = 0
	diary.append([snappedf(_clock, 0.1), str(a["id"]).trim_prefix("cantor:")])
	match is_:
		DOWN:
			m.face = _keep
			act["hand"] = hand_of(true, m.face, m.art)
		LISTEN:
			m.call_line("LISTEN!", 1.4)
			heard(m, "breath", 1.0, 0.06 if own("breath") else 0.0)
		RINGS:
			act["beat"] = BEATS[randi() % BEATS.size()]
		CHOIR:
			act["who"] = _chosen(hero, (POINTS[i] as Array).size())
		NOTE:
			heard(m, "fills")


## Which of them he points at, one after another: first the one whose ring is soonest at the hero, then one across from it, so that they cross.
func _chosen(hero, n: int) -> Array:
	var up: Array = range(singers.size()).filter(func(i): return is_instance_valid(singers[i]) and not singers[i].dead)
	if n >= 4:
		return up
	up.sort_custom(func(p, q): return absf(singers[p].world.distance_to(hero.world) - 4.5) < absf(singers[q].world.distance_to(hero.world) - 4.5))
	if n == 1 or up.size() < 2:
		return [up[randi() % mini(2, up.size())]]
	var a: int = up[0]
	var b: int = up[1]
	for q in up:
		if absi(q - a) > absi(b - a):
			b = q
	return [a, b]


func _turn(m, to: Vector2) -> void:
	if to.length() > 0.05:
		m.face = to.normalized()
		act["hand"] = hand_of(true, m.face, m.art)


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	var F = fx(m)
	var n := roundi(float(act.get("n", 0.0)) * 1000.0)
	var dmg := float(a["dmg"])
	match int(act["i"]):
		BELL:
			_bell(m, F, n, dmg, t0, t1, dt, hero)
		WHIRL, WHIRL3:
			_whirl(m, F, n, dmg, t0, t1, dt, hero)
		LISTEN:
			_listen(m, F, n, dmg, t0, t1, hero)
		RINGS:
			_rings(m, F, n, dmg, t0, t1, hero)
		CHOIR, CHOIR2, CHOIR4:
			_choir(m, F, n, dmg, t0, t1, hero)
		NOTE:
			_note(m, F, n, dmg, t0, t1, dt, hero)
		EMPTY:
			# (he comes round a little quicker than he sank down)
			m._anim_t = t1 if t1 < 1.2 else 1.2 + (t1 - 1.2) * 1.22
			if crossed(t0, t1, 0.35) or crossed(t0, t1, 0.95):
				F.coughs(m.world + m.face * 1.1, m.face)
		DOWN:
			m._anim_t = t1 if t1 < 1.3 else 1.3 + (t1 - 1.3) * 1.39
			if crossed(t0, t1, 0.05):
				F.cracks(m)
			if t1 < 0.42:
				slide(m, -m.face * 3.4 * (1.0 - t1 / 0.42) * dt)
			if crossed(t0, t1, 0.6):
				F.throw_(m.world - m.face * 0.7, -m.face, 0.7)


# --- THE BELL ---

func _bell(m, F, n: int, dmg: float, t0: float, t1: float, _dt: float, hero) -> void:
	var L := BLOW
	var aside_ := asin(clampf(float(L["aside"]) / float(L["bell"]), -1.0, 1.0))
	if t1 < float(L["aim"]):
		var to: Vector2 = ahead(hero, float(L["lead"])) - m.world
		var d := clampf(to.length(), float(L["bell"]) + float(L["back"]), float(L["bell"]) + float(L["most"]))
		act["spot"] = m.world + (to.normalized() if to.length() > 0.05 else m.face) * d
		_turn(m, (act["spot"] - m.world).rotated(-aside_))
	if crossed(t0, t1, float(L["shows"])):
		var A: Dictionary = act
		tell(func(p: Vector2) -> bool: return A.has("spot") and F.near(p, A["spot"], float(L["r"])), float(L["hit"]) - t1, float(L["hit"]) - t1 + 0.05, "bell")
	if crossed(t0, t1, float(L["aim"])):
		var s: Vector2 = act.get("spot", m.world + m.face * float(L["bell"]))
		act["spot"] = s
		_turn(m, (s - m.world).rotated(-aside_))
		act["dir"] = (s - m.world).normalized()
		act["go"] = m.world.distance_to(s) - Vector2(float(L["bell"]), float(L["aside"])).length()
	if not act.has("spot"):
		return
	var at: Vector2 = act["spot"]
	if t1 >= float(L["shows"]) and t1 < float(L["hit"]):
		F.shades(at, float(L["r"]), (t1 - float(L["shows"])) / (float(L["hit"]) - float(L["shows"])))
	if act.has("go") and t1 >= float(L["goes"]) and t0 < float(L["hit"]):
		var g := func(t: float) -> float: return smoothstep(0.0, 1.0, clampf((t - float(L["goes"])) / (float(L["hit"]) - float(L["goes"])), 0.0, 1.0))
		slide(m, act["dir"] * float(act["go"]) * (g.call(t1) - g.call(t0)))
	if crossed(t0, t1, float(L["hit"])):
		hero.kick(8.0)
		heard(m, "bell_lands")
		F.bell(m, at, 1.0)
		if hero.world.distance_to(at) <= float(L["r"]) + 0.15:
			if strikes(m, hero, "bell", dmg, n):
				knock(hero, at, 0.9)
	if crossed(t0, t1, float(L["lands"])):
		hero.kick(2.0)
		F.thud(m, at)


# --- THE WHIRL ---

## How long he turns, so many times round.
static func turns_for(turns: int) -> float:
	return 2.0 * TAU * turns / (float(TURN["from"]) + float(TURN["to"]))


## How long after he began to turn he has come round so far (radians).
static func _turned_at(g: float, T: float) -> float:
	var a: float = (float(TURN["to"]) - float(TURN["from"])) / (2.0 * T)
	return (-float(TURN["from"]) + sqrt(float(TURN["from"]) * float(TURN["from"]) + 4.0 * a * g)) / (2.0 * a)


func _whirl(m, F, n: int, dmg: float, t0: float, t1: float, dt: float, hero) -> void:
	var L := TURN
	var turns := 3 if int(act["i"]) == WHIRL3 else 2
	var T := turns_for(turns)
	var from: float = L["wind"]
	var ends := from + T
	if t1 < 0.42:
		_turn(m, ahead(hero, 0.3) - m.world)
	# (one sound to a turn, loudest in its middle, a little higher each time)
	for i in turns:
		var note := 1.0 + 0.075 * i
		if crossed(t0, t1, from + _turned_at((i + 0.5) * TAU, T) - 0.4 / note):
			heard(m, "whirl", note)
	if t1 < ends:
		F.band(m, float(L["in"]) + 0.1, float(L["out"]), clampf(t1 / from, 0.0, 1.0) if t1 < from else 1.0 - 0.75 * clampf((t1 - from) / T, 0.0, 1.0))
	if crossed(t0, t1, 0.42):
		act["f0"] = m.face
		tell(F.in_band.bind(m, float(L["in"]) - 0.1, float(L["out"]) + 0.1), from - t1 + 0.1, ends - t1 + 0.1, "whirl")
	if t1 < from or not act.has("f0"):
		return
	var hand: int = act["hand"]
	# (round to his left; at the last so far that it flies on toward the hero, if he is not far off that way)
	var round_ := func(t: float) -> float:
		var u := clampf(t - from, 0.0, T)
		return float(L["from"]) * u + (float(L["to"]) - float(L["from"])) * u * u / (2.0 * T)
	if t1 < ends + 0.001 or t0 < ends:
		var over: float = act.get("over", 0.0)
		if t1 > from + 0.55 * T:
			var want := _flies(m, F, hand, hero)
			act["over"] = move_toward(over, want, dt * 2.4)
		var g0: float = round_.call(maxf(t0, from)) + over
		var g1: float = round_.call(minf(t1, ends)) + float(act.get("over", 0.0))
		m.face = (act["f0"] as Vector2).rotated(-g1 * hand)
		var beat := floori(g1 / TAU)
		var home: Vector2 = F.mid - m.world
		if home.length() > (HOME if turns == 3 else 1.2):
			slide(m, home.normalized() * float(L["goes"]) * 1.2 * m.slow() * dt)
		elif turns == 3 and hero.alive and m.world.distance_to(hero.world) > 1.0:
			slide(m, (hero.world - m.world).normalized() * float(L["goes"]) * m.slow() * dt)
		# (the bell's own way: a little behind where he looks)
		var b0: float = (act["f0"] as Vector2).angle() - (g0 - float(L["lag"])) * hand
		var b1: float = (act["f0"] as Vector2).angle() - (g1 - float(L["lag"])) * hand
		F.plough(m, m.world, float(L["r"]), b1, -hand, clampf((t1 - from) / 0.25, 0.0, 1.0), t1 - from)
		var d: Vector2 = hero.world - m.world
		var r := d.length()
		var swept := fposmod(-hand * (d.angle() - b0) + 0.24, TAU) <= absf(g1 - g0) + 0.48
		if r >= float(L["in"]) and r <= float(L["out"]) and swept and int(act.get("struck", -1)) != beat:
			if strikes(m, hero, "whirl", dmg, n):
				act["struck"] = beat
				hero.kick(5.0)
				knock(hero, m.world, 1.3)
		if beat > int(act.get("beat", 0)):
			act["beat"] = beat
			hero.kick(1.5)
	if t0 < ends and t1 >= ends:
		act["fly"] = m.face
		m.face = (act["f0"] as Vector2).rotated(-(float(turns) * TAU + float(act.get("over", 0.0))) * hand)
		act["fly"] = m.face
		F.plough_ends()
	if t1 >= ends and act.has("fly"):
		var u0 := clampf((t0 - ends) / float(L["drag_for"]), 0.0, 1.0)
		var u1 := clampf((t1 - ends) / float(L["drag_for"]), 0.0, 1.0)
		var e := func(u: float) -> float: return 1.0 - (1.0 - u) * (1.0 - u)
		slide(m, act["fly"] * float(L["drags"]) * (e.call(u1) - e.call(u0)))
		var bell: Vector2 = beside(m.world, act["fly"], hand, lerpf(2.8, 3.5, u1), -0.4)
		if t0 < ends + float(L["lands"]):
			F.dragged(bell, act["fly"], u1)
			if hero.world.distance_to(bell) < 0.95 and not act.get("ran", false):
				act["ran"] = true
				if strikes(m, hero, "whirl", dmg, n):
					knock(hero, m.world, 1.2)
		if crossed(t0, t1, ends + float(L["lands"])):
			hero.kick(6.0)
			heard(m, "bell_soft")
			F.bell(m, bell, 0.72)


## Which way his bell flies at the end, so much further round than he began: at the hero, unless it would drag him out to the rim.
func _flies(m, F, hand: int, hero) -> float:
	var f0: float = (act["f0"] as Vector2).angle()
	var at := clampf(-hand * angle_difference(f0, (hero.world - m.world).angle()), -0.7, 0.7)
	var best := at
	var least := INF
	for i in 9:
		var g := -0.7 + 1.4 * i / 8.0
		var ends: Vector2 = m.world + Vector2.from_angle(f0 - g * hand) * float(TURN["drags"])
		var cost := absf(g - at) + 1.4 * maxf(0.0, ends.distance_to(F.mid) - HOME)
		if cost < least:
			least = cost
			best = g
	return best


# --- LISTEN! ---

func _listen(m, F, n: int, dmg: float, t0: float, t1: float, hero) -> void:
	var V := VOICE
	if t1 < float(V["aim"]):
		_turn(m, ahead(hero, 0.25) - m.world)
	if t1 < 1.0:
		F.breath(m.world, m.face, t1)
	if crossed(t0, t1, 0.08):
		var off: float = maxf(0.0, m.world.distance_to(hero.world) - 1.0) / float(V["speed"])
		tell(func(p: Vector2) -> bool: return F.in_cone(p, m.world, m.face, float(V["half"]), float(V["far"])), 1.0 - t1 + off, 1.0 + 2.0 * float(V["beat"]) - t1 + off + 0.1, "listen")
	if crossed(t0, t1, float(V["aim"])):
		var at: Vector2 = m.world + m.face * float(V["mouth"])
		# (the wall close behind the hero as he aims: lured)
		var gives: float = F.wall_from(at, m.face, float(V["far"]))
		act["strong"] = gives < INF and gives + float(V["mouth"]) - m.world.distance_to(hero.world) < BEHIND
	for i in 3:
		if crossed(t0, t1, 1.0 + i * float(V["beat"])):
			hero.kick(7.0 if i == 0 else 4.5)
			if i == 0:
				heard(m, "shout")
			F.shout(m, m.world, m.face, dmg, n * 4 + i, i, i == 2 and bool(act.get("strong", false)))


# --- THE RINGS ---

func _rings(m, F, n: int, dmg: float, t0: float, t1: float, hero) -> void:
	var S: Array = act["beat"]
	var post: Vector2 = beside(m.world, m.face, act["hand"], 0.6, -0.38)
	if t1 < 0.3:
		_turn(m, hero.world - m.world)
	if crossed(t0, t1, 0.36):
		hero.kick(3.0)
		heard(m, "ram")
		F.throw_(post, Vector2(1, 0.2), 0.6)
		F.throw_(post, Vector2(-0.4, 1), 0.6)
	# (his pictures: the staff rammed; then each stroke: his arm drawn back as long as its beat, the slap, and let go)
	var u := t1
	if t1 > 0.5:
		var k := 0
		while k < 3 and t1 >= float(S[k]) + 0.32:
			k += 1
		if k >= 3:
			u = 1.4 + (t1 - float(S[2]) - 0.32)
		elif t1 >= float(S[k]):
			u = 1.08 + (t1 - float(S[k]))
		else:
			var from: float = 0.5 if k == 0 else float(S[k - 1]) + 0.32
			var left: float = float(S[k]) - t1
			# (drawn back at once, all of him, and held there straining for as long as the beat is; the slap itself always as quick)
			var back := clampf((t1 - from) / minf(0.46, maxf(0.1, float(S[k]) - 0.14 - from)), 0.0, 1.0)
			u = 1.08 - left if left < 0.08 else 0.5 + 0.5 * smoothstep(0.0, 1.0, back) - (0.034 if back >= 1.0 and int(t1 * 15.0) % 2 else 0.0)
			F.dances(post, 1.5, clampf(1.0 - left / 0.6, 0.0, 1.0))
	m._anim_t = u
	for k in 3:
		if crossed(t0, t1, float(S[k]) - 0.8):
			tell_ring(hero, post, float(S[k]) - t1, "rings")
		if crossed(t0, t1, float(S[k])):
			hero.kick(5.0)
			heard(m, "bell_lands", [1.0, 1.08, 0.94][k])
			F.ring(m, post, dmg, n * 4 + k, "rings")
			heard(m, "ridge", 1.0, 0.0, -4.0)


# --- THE CHOIR ---

func _choir(m, F, n: int, dmg: float, t0: float, t1: float, hero) -> void:
	var P: Array = POINTS[act["i"]]
	var W: Array = act["who"]
	# (whom he is at, or going for next)
	var k := 0
	while k + 1 < P.size() and t1 >= float(P[k]) + 0.14:
		k += 1
	var since := t1 - float(P[k])
	var o = singers[W[k]] if k < W.size() else null
	if o != null and is_instance_valid(o) and since < 0.05:
		var to: Vector2 = (o.world - m.world).normalized()
		m.face = m.face.slerp(to, 0.35).normalized() if m.face.dot(to) > -0.98 else to
		act["hand"] = hand_of(true, m.face, m.art)
	# (his arm up behind him, and out; from one to the next the same way back up, and out)
	if since >= -0.17 or k == 0:
		m._anim_t = maxf(0.0, 0.32 + since)
	else:
		m._anim_t = lerpf(0.32, 0.15, clampf((t1 - float(P[k - 1]) - 0.14) / maxf(0.02, float(P[k]) - 0.31 - float(P[k - 1])), 0.0, 1.0))
	# (fewer left than he has beats for: he is done after the last of them)
	if W.size() < P.size() and t1 > float(P[W.size() - 1]) + 1.1:
		act["t"] = maxf(t1, float(ACTS[act["i"]]["long"]))
	for i in mini(P.size(), W.size()):
		var s = singers[W[i]]
		var up: bool = is_instance_valid(s) and not s.dead
		if crossed(t0, t1, float(P[i])) and up:
			F.sings(int(W[i]), ANSWERS)
			hero.kick(1.0)
			tell_ring(hero, s.world, ANSWERS, "choir")
			F.answers(m, int(W[i]), s.world, ANSWERS, dmg, n * 4 + i)


# --- THE LAST NOTE ---

func _note(m, F, n: int, dmg: float, t0: float, t1: float, dt: float, hero) -> void:
	var L := LAST
	if t1 < 0.3:
		_turn(m, hero.world - m.world)
	var hit: float = L["hit"]
	if crossed(t0, t1, 0.12):
		F.sun_goes()
	if crossed(t0, t1, hit + 0.45):
		F.sunk = false
	# (it has burnt them out: as the light sinks in his pipes it leaves ash behind, for good)
	if crossed(t0, t1, hit + 0.36):
		a1["ash"] = 1
	if crossed(t0, t1, float(L["from"])):
		tell(F.in_note.bind(m.world), hit - t1, hit - t1 + 1.3, "note")
	if t1 >= 0.3 and t1 < hit:
		var k := clampf((t1 - 0.3) / 1.6, 0.0, 1.0)
		F.creeps(m.world, k, t1 / hit)
		var d: Vector2 = m.world - hero.world
		if hero.alive and hero._act != "lunge" and d.length() > float(L["safe"]) - 0.5 and not hero.has("resolute"):
			hero.world = m.mgr.map.slide(hero.world, 0.3, d.normalized() * float(L["pull"]) * smoothstep(0.0, 1.0, k) * dt)
		# (his scarf is drawn toward him too)
		if "scene_wind" in hero:
			hero.scene_wind = -1.3 * k * signf(hero.face.dot(d) + 0.001)
	if crossed(t0, t1, hit):
		if "scene_wind" in hero:
			hero.scene_wind = 0.0
		hero.kick(11.0)
		note_heard(m)
		F.breaks_out(m, m.world, dmg, n)


func end(m, a: Dictionary, _hero) -> void:
	_up = 0.0
	var i := ACTS.find(a)
	if i == NOTE:
		_next = EMPTY
		_keep = m.face
	i = int(IS.get(i, i))
	if _begun.has(i):
		cds[i] = _waits(m, i) - (_clock - float(_begun[i]))


func broken(m, _a: Dictionary, hero) -> void:
	_up = 0.0
	fx(m).sunk = false
	if hero != null and "scene_wind" in hero:
		hero.scene_wind = 0.0
	fx(m).plough_ends()


## His own voice in his face: thrown down, whatever he was at.
func thrown_down(m, hero, from: Vector2, share := OWN_FACE) -> void:
	_comes_back = false
	if m.dead or (act != null and int(act["i"]) == DOWN):
		return
	if act != null:
		broken(m, ACTS[act["i"]], hero)
	_keep = (from - m.world).normalized() if from.distance_to(m.world) > 0.05 else m.face
	act = null
	m.state = "chase"
	start_act(m, ACTS, DOWN, hero)
	m.life = maxf(1.0, m.life - m.max_life * share)
	heard(m, "face")
	count("own_face", false)
	hero.kick(6.0)


func died(m) -> void:
	var F = fx(m)
	if "scene_wind" in m.mgr.hero:
		m.mgr.hero.scene_wind = 0.0
	F.ends()
	peril(m, "cantor:end", m.world, {"dur": 3.2, "a": 1})
	# (his last note tears him apart: seen from near, whole, and two seconds after it)
	preload("res://scripts/end_look.gd").on(m, m.mgr.hero, 1.6, 5.4, 72.0)
	if own("end"):
		heard(m, "end", 1.0, HELD - BREAKS)
	m.get_tree().create_timer(BREAKS).timeout.connect(func() -> void: if is_instance_valid(m): preload("res://scripts/boss_voices.gd").cry(m, "death"))
	# (what is left of him: the bell lies where his picture lays it, src/art/cantor_anew_moves.ts BELL_ROLL; it tolls once more)
	var hand := hand_of(true, m.face, m.art)
	F.remains(m.world, m.face, beside(m.world, m.face, hand, 0.36, 0.97), BREAKS, TOLLS, inks())
	m.get_tree().create_timer(TOLLS).timeout.connect(func() -> void: if is_instance_valid(m): heard(m, "bell_lands", 1.0, 0.0, -5.0))
	all_down(m)


## His singers with him, one after another, not from one end to the other.
func all_down(m) -> void:
	var at := 0.0
	for i: int in FALL_ORDER:
		var o = singers[i] if i < singers.size() else null
		if o == null or not is_instance_valid(o) or o.dead:
			continue
		var down := func() -> void:
			if is_instance_valid(o) and not o.dead:
				o.life = 1.0
				o.hurt(2.0)
		if at <= 0.0:
			down.call()
		else:
			m.get_tree().create_timer(at).timeout.connect(down)
		at += float(FALL_APART[i])


## (which of them goes down after which, and how long after the one before each of them: seconds)
const FALL_ORDER := [1, 3, 0, 2]
const FALL_APART := [0.27, 0.19, 0.2, 0.13]


func lift(_m) -> float:
	return _up


## (which way each of his eight pictures looks: src/art/sides_more.ts MORE_WAY, in the order they are baked in)
const LOOKS := [Vector2(1, 0), Vector2(0, -1), Vector2(0.7071, 0.7071), Vector2(0, 1), Vector2(-0.7071, 0.7071), Vector2(-1, 0), Vector2(-0.7071, -0.7071), Vector2(0.7071, -0.7071)]


## In his whirl the picture that looks where he looks; and struck as he walks, he walks on.
func shown(m) -> Dictionary:
	if m.dead:
		return {}
	if m.state == "act" and act != null and int(act["i"]) in [WHIRL, WHIRL3]:
		var t: float = act["t"]
		var T := turns_for(3 if int(act["i"]) == WHIRL3 else 2)
		if t < float(TURN["wind"]):
			return {"list": "wind", "i": mini(floori(t * 30.0 + 1e-4), m.art.count(0, "wind") - 1)}
		if t < float(TURN["wind"]) + T:
			var side: int = m.art.side_of(m.face.x, m.face.y)[0]
			var off := -rad_to_deg(angle_difference((LOOKS[side] as Vector2).angle(), m.face.angle())) * int(act["hand"])
			return {"list": "spin", "i": clampi(floori((off + 22.5) / 11.25), 0, 3) + (4 if t > float(TURN["wind"]) + 0.42 * T else 0)}
		return {"list": "fly", "i": mini(floori((t - float(TURN["wind"]) - T) * 30.0 + 1e-4), m.art.count(0, "fly") - 1)}
	if m.state == "act" or mode != "walk" or not m.art.has("reel") or m.struck_t >= m.art.length("reel"):
		return {}
	return {"list": "walk", "i": floori(maxf(0.0, gt) * m.art.fps("walk") + 1e-6) % maxi(1, m.art.count(0, "walk"))}


## (a blow lights him only where the blade lands: act1/cantor_anew.gd `blade`)
func flash_k(_m) -> float:
	return 0.0


# --- ONE OF HIS SINGERS: he stands on his stone and does nothing until he is pointed at; then his pipe fills with light, and he sings one note ---
class Singer extends "res://scripts/act1/act1.gd":
	## (so high is his stone, dots)
	const STONE := 34.0
	## (not on his stone yet, unseen; how long he has been climbing it, below 0: he is up; and how long that takes)
	var hid := true
	var rises := -1.0
	var up_in := 0.72
	var home := Vector2.INF
	## (how long since he was pointed at; how long till he sings; he sings so long)
	var since := -1.0
	var fills := 0.62
	const HOLDS := 0.7
	var clock := 0.0

	func gait() -> Dictionary:
		return {"pace": 1.0, "cycle": 1.0, "setOff": 0.0, "halt": 0.0, "stopAt": 99.0, "slack": 9.0, "trueBack": true}

	## (an entrance clears the floor of whoever is in its way: scene_safe.gd. He is on his stone, and stays there)
	func midway(_m) -> bool:
		return true

	func called(secs: float) -> void:
		since = 0.0
		fills = secs

	## WHO SHOOTS AT THE CANTOR SHOOTS PAST THEM: up there one is struck only by whoever comes to his stone, or turns to him and means him (monsters.gd shut_in: `unseen`).
	func _meant(m, hero) -> bool:
		var d: Vector2 = m.world - hero.world
		if d.length() < 1.75:
			return true
		if absf(angle_difference(d.angle(), (hero.face as Vector2).angle())) > 0.16:
			return false
		var he = m.get_meta("choir") if m.has_meta("choir") else null
		return he == null or not is_instance_valid(he) or he.dead or absf(angle_difference((he.world - hero.world).angle(), (hero.face as Vector2).angle())) > 0.3

	## Up his stone from behind it.
	func climbs(secs: float) -> void:
		hid = false
		rises = 0.0
		up_in = secs

	func step(m, dt: float, hero) -> void:
		_struck = m.struck_t
		clock += dt
		if home == Vector2.INF:
			home = m.world
		if rises >= 0.0:
			rises += dt
			if rises >= up_in:
				rises = -1.0
		# (the way up the picture is (-1, -1) on the ground)
		m.world = home + Vector2(-0.5, -0.5) * (1.0 - _u())
		if since >= 0.0:
			since += dt
			if since > fills + HOLDS:
				since = -1.0
		m.state = "chase"
		m.unseen = hid or not _meant(m, hero)
		var to: Vector2 = hero.world - m.world
		if to.length() > 0.05 and since < 0.0:
			m.face = to.normalized()
		if _struck < m.art.length("reel") and since < 0.0:
			m._set_list("reel")
			m._anim_t = _struck
		else:
			m._set_list("idle")
			m._anim_t = clock

	## (how far up he is)
	func _u() -> float:
		return 0.0 if hid else 1.0 if rises < 0.0 else smoothstep(0.0, 1.0, minf(1.0, rises / up_in * 1.15))

	func shown(m) -> Dictionary:
		if hid and not m.dead or buried:
			return {"hide": true}
		if rises >= 0.0 and not m.dead:
			return {"list": "climb", "i": mini(floori(rises / up_in * m.art.count(0, "climb")), m.art.count(0, "climb") - 1)}
		if since < 0.0 or m.dead:
			return {}
		return {"list": "sing", "i": clampi(floori(since / fills * 7.0), 0, 6) if since < fills else 7 + int((since - fills) * 14.0) % 7}

	## STRUCK DOWN he goes over the edge of his stone toward the middle of the place and comes down on the sand clear of it, EACH OF THE FOUR IN HIS OWN WAY (src/art/cantor_fallen.ts): on his face, on his
	## side, on his back over his pipe, down on his knees. His pipe breaks beside him. The next wave that goes over him buries him (act1/cantor_fight_fx.gd `falls`, `_buries`).
	## `voice`: which of the four he is. LIES: where his head lies from the way he looks (degrees to his left), and how far his middle is that way from where his feet stood (tiles): as painted.
	## TURNS: how far round from the way he falls his head comes to lie (degrees). HEADS: the ways a head may lie: never straight up or down the picture (there he looked to be standing).
	var voice := 0
	const LIES := [[0.0, 0.66], [90.0, 0.53], [180.0, 0.57], [0.0, 0.13]]
	const TURNS := [10.0, 80.0, -60.0, 25.0]
	const HEADS := [Vector2(1, 0), Vector2(0.7071, -0.7071), Vector2(0, -1), Vector2(-1, 0), Vector2(-0.7071, 0.7071), Vector2(0, 1)]
	var fell := 0.0
	var lies := Vector2.INF
	var buried := false
	func died(m) -> void:
		m.unseen = false
		var he = m.get_meta("choir") if m.has_meta("choir") else null
		if home == Vector2.INF:
			home = m.world
		var F = Sand.of(he) if he != null and is_instance_valid(he) else null
		var to: Vector2 = (F.mid if F != null else m.mgr.hero.world) - home
		to = to.normalized() if to.length() > 0.1 else Vector2(1, 1).normalized()
		var far := 1.62
		while far > 0.95 and not m.mgr.map.fits((home + to * far).x, (home + to * far).y, 0.2, true):
			far -= 0.1
		# (of the ways a head may lie the nearest to his own that none who lies there has)
		var want := to.rotated(deg_to_rad(float(TURNS[voice])))
		var taken: Array = F.fallen.map(func(q): return q["head"]) if F != null else []
		var head: Vector2 = HEADS[0]
		var best := -9.0
		for h: Vector2 in HEADS:
			var fits: float = h.dot(want) - (3.0 if h in taken else 0.0)
			if fits > best:
				best = fits
				head = h
		m.face = head.rotated(deg_to_rad(float(LIES[voice][0])))
		lies = home + to * far - head * float(LIES[voice][1])
		if F != null:
			F.falls(m, home + to * far, head, voice)

	## HIS SOUNDS, made for him (docs/audit/2026-12-26/sounds/cantor_singers): struck, the breath is knocked out of his long pipe, as often as a cultist cries out; and as he comes down on the sand his
	## pipe breaks beside him. When all of them go with him at his end three are heard, each softer than the one before.
	const STRUCK := "cantor_singer_struck"
	const DOWN := "cantor_singer_down"
	const DOWN_AT := 0.47
	func hurt_own(m, dmg: float, crit: bool) -> bool:
		m.mgr.hurt_tick = (m.mgr.hurt_tick + 1) % 6
		if crit or dmg >= m.max_life * 0.25 or m.mgr.hurt_tick == 0:
			m.mgr.voice(STRUCK, 0.7, 0.0, m.mgr.ENEMY_KEEP["hurt"])
		return true

	func own_voice(m, what := "") -> bool:
		if what != "death":
			return true
		# (which of its takes and how high is settled as he dies, heard as he comes down)
		var take: String = "%s_%d" % [DOWN, [1, 2].pick_random()]
		var high := randf_range(0.94, 1.06)
		var he = m.get_meta("choir") if m.has_meta("choir") else null
		var nth := 0
		if he != null and is_instance_valid(he) and he.dead and he.h2 != null and "a1" in he.h2:
			nth = int(he.h2.a1.get("down", 0))
			he.h2.a1["down"] = nth + 1
		if nth < 3:
			m.get_tree().create_timer(DOWN_AT).timeout.connect(func() -> void: if is_instance_valid(m): _heard_down(m.mgr.sfx, take, -3.0 * nth, high))
		return true

	func _heard_down(sfx, take: String, db: float, high: float) -> void:
		sfx.play_file(take, db)
		sfx.last_player.pitch_scale = high
		if sfx.told != null:
			sfx.told.append([sfx._clock, DOWN, take + ".mp3", db, snappedf(high, 0.01)])

	func lift(_m) -> float:
		return STONE / 2.0 * _u() * (1.0 - fell * fell)

	## (monster.gd asks one who is dead each step; false: his body fades as any does. A tone darker than one who lives)
	func lying(m, dt: float) -> bool:
		if fell < 1.0 and lies != Vector2.INF:
			fell = minf(1.0, fell + dt / 0.62)
			m.world = home.lerp(lies, smoothstep(0.0, 1.0, fell))
			m._place()
		var k := clampf(m._dead_for / 0.9, 0.0, 1.0)
		m.modulate = Color(lerpf(1.0, 0.82, k), lerpf(1.0, 0.78, k), lerpf(1.0, 0.87, k), m.modulate.a)
		return false
