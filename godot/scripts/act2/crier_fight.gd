## THE CRIER'S NEW FIGHT (floor 11; `CRIER_FIGHT`, off: `--crierfight=1`; it needs CRIER_ANEW). In place of act2/crier.gd's moves while it is on. Drawn first:
## docs/audit/2026-12-23/crier-fight/fight_drawn.png, the owner's yes of 23 Dec 2026 ("Yes, the new moves"). HIS HORN AGAINST YOUR NOISE; nothing in his fight takes any sound away (28 Dec 2026: “So he needs a big horn blast sound”):
##   THE TOLL (`toll`), his everyday blow, about half of all he does: he clubs with his handbell; the toll runs on under the stones and comes up where the hero stood at
##     the stroke, `STROKE.later` after. HIS OWN BOOTS COUNT: led under them, it throws him off his feet (`tossed`).
##   HE BLOWS HIS HORN (`shout`): a breath in, then a blast of it down a wedge before him: rain, dust, puddles, leaves, birds and the hero's shots are driven away from the brass; the hero in it is held
##     where he stands by its force (`BLAST.holds`, then he tears loose). It turns after the hero. It ends, and all it drove up comes down at once. A BLOW ON THE GREAT BELL ON HIS BACK chokes it (`ears`).
##   THE DENT: a blow from before him while he breathes in bends his trumpet: the blast goes off to that side from then on; twice; and right round, he blows it into his own
##     face (`still`), and beats it straight again (`beat`).
##   THE GREAT BELL (`heave`): its shadow first; whoever is under it is shut in the dark with his own glow. EVERY BLOW OF HIS CRACKS IT, any move, any way, and those of whoever fights beside him from
##     without (`under`); after some two seconds of them it bursts; the hole stays in the bell he carries, and there every blow counts for more. Who does nothing is rung in it (`stalk`, `ringing`). Then he
##     takes it up again (`take`).
##   THE CARPET (`kick`, `stride`), at two thirds and at one third of his life: the roll first, then he, chin up. Pulled at its end while he is on it: `slip`, `onback`.
##   HIS END: act2/crier_fight_fx.gd plays it over his list `die`.
## What is seen of all that is not himself: act2/crier_fight_fx.gd. His pictures: tools/crier_fight_bake.ts.
extends "res://scripts/act2/crier.gd"

static var CRIER_FIGHT: bool = preload("res://scripts/late_flags.gd").of("act2/crier_fight", "CRIER_FIGHT", false)

const Fx := preload("res://scripts/act2/crier_fight_fx.gd")
const At := preload("res://scripts/act2/crier_fight_at.gd")
const BothSeen := preload("res://scripts/both_seen.gd")
const FIGURE := "crier_fight"

## His march: calm, heavy, a round a second.
const GAIT2 := {"pace": 1.9, "cycle": 1.0, "setOff": 0.2472871273885219, "halt": 0.29379867887472483, "stopAt": 1.75, "slack": 0.35, "trueBack": true}
## (a great move never comes again within so long, seconds)
const AGAIN := 14.0
const LIFE_K := 2.0
## What each blow is of his roll.
const HITS := {"club": 0.62, "toll": 0.6, "fall": 0.95, "bell": 0.35, "ring": 1.15, "roll": 0.35, "tread": 1.05}

const STROKE := {"hit": 0.8, "long": 1.36, "reach": 2.45, "arc": 62.0, "later": 0.7, "r": 1.25, "far": 9.0, "boots": 1.75, "again": 9.0}
const BLAST := {"breath": 0.9, "aims": 0.45, "stands": 2.0, "half": 23.0, "long": 10.0, "turns": 40.0, "holds": 1.2, "falls": 0.22, "out": 0.6}
## (which way his trumpet throws it, degrees to his left)
const BEND := [0.0, 28.0, 56.0, 180.0]
const EARS := 2.5
## THE DENT: near before him, from the moment his trumpet is up (an arrow from afar only rings on it).
const DENT := {"from": 0.42, "near": 2.7, "blows": 1}
## (AGAINST ONE WHO KEEPS OFF, farther than `far` tiles: the toll that has come up runs on once more, to where he will be if he runs straight on (he has to turn, or to stand); and his shot bends the trumpet too, but only into its very mouth, in
## the last of the breath, `late`, from within so many degrees of where it points: he has stood in the way of the blast for it)
const OFF := {"far": 4.5, "runs": 6.0, "ahead": 0.7, "late": 0.62, "mouth": 16.0}
const STILL := 3.0
const BELL := {"shade": 0.55, "gone": 1.0, "falls": 0.45, "half": 1.5, "in": 1.3, "rings": 2.6, "stays": 0.5, "holds": 3.0, "holed": 2.0, "beat": 0.45, "beside": 4.5, "gape": 1.5, "far": 9.0, "hole": 1.5}
## (`holds`: how many plain taps' worth the bell stands: some two seconds of a middling hand; `holed`: once it has been broken before. A move that goes on while it is held is a blow each `beat`;
## what fights beside the hero within `beside` tiles of the bell strikes it from without. `rings`: he comes and rings it so long after, `stays` later for each blow of the hero's)
const CARPET := {"lines": 0.9, "steps": 4.6, "fold": 15.0, "kick": 0.5, "off": 0.95, "long": 11.0, "half": 1.15, "roll": 12.0, "pace": [4.6, 7.0], "reach": 1.05, "end": 2.0, "tail": 1.4, "down": 3.0, "lies": 2.0}

## HIS SOUNDS, made for him (24 Dec 2026): each file carries its own level and is played at 0 dB: [the file, dB]. Two borrowed still: his voice as he comes, and at his end (the
## game's own, darker).
const SOUNDS := {
	"cf_hum": ["cf_hum", 0.0], "cf_swing": ["cf_swing", 0.0], "cf_club": ["cf_club", 0.0], "cf_toll_up": ["cf_toll_up", 0.0], "cf_tossed": ["cf_tossed", 0.0], "cf_breath": ["cf_swell", 0.0],
	"cf_rain_down": ["cf_rain_down", 0.0], "cf_bell_struck": ["cf_bell_struck", 0.0], "cf_bell_tick": ["cf_bell_tick", 0.0], "cf_dent": ["cf_dent", 0.0], "cf_heave": ["cf_heave", 0.0],
	"cf_bell_down": ["cf_bell_down", 0.0], "cf_bell_inside": ["cf_bell_inside", 0.0], "cf_bell_breaks": ["cf_bell_breaks", 0.0], "cf_rung": ["cf_bell_struck", 0.0], "cf_roll": ["cf_roll", 0.0],
	"cf_tread": ["cf_tread", 0.0], "cf_slip": ["cf_slip", 0.0], "cf_on_bell": ["cf_on_bell", 0.0], "cf_beat": ["cf_beat", 0.0], "cf_end_pours": ["cf_end_pours", 0.0], "cf_end_bell": ["cf_end_bell", 0.0],
	"crh_gurgle": ["crh_gurgle", 0.0], "crh_pour": ["crh_pour", 0.0], "crh_pat": ["crh_pat", 0.0], "crh_toot": ["crh_toot", 0.0],
	"cf_end_voice": ["cf_end_voice", -10.0], "cf_horn": ["cf_horn", 0.0], "cf_horn_self": ["cf_horn", -4.0, 0.86], "cf_come": ["crier_shout", -6.0, 0.8],
}
## And what else is heard in another file while he fights: name: [another file for it, dB]. Nothing is turned down for him.
const UNDER := {"crit": ["cf_crit", -3.0]}

var move := ""
var t := 0.0
var t0 := 0.0
var K := {}
var clock := 0.0
var rest := 0.5
var since := {"shout": -99.0, "heave": -99.0}
var tolls_since := 1
var laid := 0
## what has been done to him: how his trumpet is bent (0 to 3); the hole in the great bell; the houses' windows lit
var bent := 0
var hole := false
var windows := 0
## the great bell off his back: where it stands; whether the hero is in it, how long, which way his last blow went, how many he has struck, and what they have come to, in taps
var bell = null
var shut := false
var shut_t := 0.0
var spot = null
var blows := 0
var work := 0.0
var _uses := [0, 0, 0]
var _drum := 0.0
var _aside := {}
var _helped := 0.0
## tolls on their way: {from, to, t, mine}
var tolls: Array = []
var fx = null
var _list := "idle"
var _i := 0
var _casts := 0
var _tossed_at := -99.0
var _still_left := 0.0
var _was := Vector2.ZERO
var _vel := Vector2.ZERO
var _rung := -9.0
var _hummed := -9.0
var _quarter := 3
## (for the checks: per move [how often begun, how often it hit the hero])
var told := {}
var diary: Array = []
var _hit_now := {}


static func on() -> bool:
	return CRIER_FIGHT and preload("res://scripts/crier_anew.gd").CRIER_ANEW


func gait() -> Dictionary:
	return GAIT2


func acts() -> Array:
	return []


func begun(m) -> void:
	super(m)
	m.max_life = maxf(1.0, roundf(m.max_life * LIFE_K))
	m.life = m.max_life
	m.speed = GAIT2["pace"]
	m.set_meta("own_ring", true)
	_dress.call_deferred(m)


## (his things round his square: act2/crier_square.gd)
func _dress(m) -> void:
	if is_instance_valid(m) and m.mgr != null and m.mgr.perils != null:
		var sq := preload("res://scripts/act2/crier_square.gd").new()
		sq.m = m
		m.mgr.perils.add_child(sq)


## (a plain hit lights him only where the blade lands: fx `glint`)
func flash_k(_m) -> float:
	return 0.0


## Whether his trumpet gives no light now (monster.gd): bent right round he blows into his own face, and its mouth is not where the straight one glowed.
func unlit() -> bool:
	return bent == 3 and move in ["shout", "still"]


## (the gold ring of whoever is aimed at lies UNDER him: fx)
func own_ring() -> bool:
	return true


## (how high his head is: for his bar and his name)
func head_now() -> float:
	return {"shout": 78.0, "toll": 100.0, "heave": 116.0, "take": 100.0, "stride": 96.0, "kick": 96.0, "lines": 96.0, "onback": 70.0, "tossed": 92.0, "ears": 104.0}.get(move, 80.0)


static var _turns := {}

## One of his sounds; its takes by turns. Gives back what plays it.
static func snd(m, key: String) -> AudioStreamPlayer:
	var S: Array = SOUNDS[key]
	var sfx = m.mgr.sfx
	var n: int = sfx._next
	sfx.play(S[0], float(S[1]))
	if sfx._next == n or sfx.last_player == null:
		return null
	var p: AudioStreamPlayer = sfx.last_player
	var takes: Array = sfx._takes_of(S[0])
	if takes.size() > 1:
		_turns[key] = (int(_turns.get(key, -1)) + 1) % takes.size()
		p.stream = takes[_turns[key]]
		p.play()
	p.pitch_scale = S[2] if S.size() > 2 else 1.0
	p.set_meta("his", [Engine.get_process_frames(), key])
	return p


# --- his clock ---

func step(m, dt: float, hero) -> void:
	if fx == null:
		_first(m)
	clock += dt
	_vel = _vel.lerp((hero.world - _was) / maxf(dt, 0.001) if _was != Vector2.ZERO and hero.world.distance_to(_was) < 0.6 else Vector2.ZERO, 0.25)
	_was = hero.world
	BothSeen.step(hero, [m], [100.0, 150.0, 34.0])
	_strokes(m, hero)
	_tolls(m, dt, hero)
	if move == "":
		_struck = m.struck_t
		super(m, dt, hero)
		rest -= dt
		if mode == "setOff" and clock - _hummed > 5.0 and carries():
			_hummed = clock
			snd(m, "cf_hum")
		if rest <= 0.0 and hero.alive and m.sees_hero(hero) and mode != "setOff":
			_next(m, hero)
		return
	m.state = "act"
	t0 = t
	t += dt
	call("_" + move, m, dt, hero)


## Whether this step passes the moment `when` of his move.
func at(when: float) -> bool:
	return t0 < when and t >= when


func _first(m) -> void:
	fx = Fx.new()
	fx.F = self
	fx.m = m
	m.mgr.perils.add_child(fx)
	m.tree_exiting.connect(func() -> void:
		if is_instance_valid(fx):
			fx.queue_free())
	since = {"shout": clock - AGAIN + 2.5, "heave": clock - AGAIN + 7.0}
	snd(m, "cf_come")


func go(m, next: String, more := {}) -> void:
	_count_up()
	move = next
	t = 0.0
	t0 = 0.0
	K = more
	if next in ["still", "ears", "slip", "tossed", "gape"]:
		diary.append([snappedf(clock, 0.01), next])
	if next in ["toll", "shout", "heave", "kick"]:
		var id: String = {"kick": "carpet", "heave": "bell"}.get(next, next)
		_hit_now = {"id": id, "hit": false}
		var T: Array = told.get(id, [0, 0])
		T[0] += 1
		told[id] = T
		diary.append([snappedf(clock, 0.01), next])
		m.mgr.used["cf_" + id] = m.mgr.used.get("cf_" + id, 0) + 1
	if next == "":
		m.state = "chase"
		act = null
		_to("stand")
		gt = 0.0


func _count_up() -> void:
	pass


func settle(m, wait: float) -> void:
	go(m, "")
	rest = wait * randf_range(0.8, 1.25)


## What he does next. The toll about as often as all the rest; never the same great one twice within AGAIN.
func _next(m, hero) -> void:
	var share: float = m.life / m.max_life
	if (laid == 0 and share <= 2.0 / 3.0) or (laid == 1 and share <= 1.0 / 3.0):
		if _lane(m, hero).length() > 4.0:
			laid += 1
			go(m, "lines")
			return
	var d: float = hero.world.distance_to(m.world)
	var ready: Array = []
	for g in ["shout", "heave"]:
		if clock - float(since[g]) >= AGAIN:
			ready.append(g)
	if not ready.is_empty() and tolls_since >= (1 if d > 4.0 else 2):
		var g: String = "shout" if ready.has("shout") and (d > 4.5 or ready.size() == 1) else ready.pick_random()
		since[g] = clock
		tolls_since = 0
		go(m, g)
		return
	# (far off, he comes on a few steps between two tolls)
	if d > 3.4 and randf() < 0.35 and rest > -0.8:
		return
	if d <= float(STROKE["far"]) + 1.0:
		tolls_since += 1
		go(m, "toll")


func show(list: String, when: float) -> void:
	_list = list
	_i = maxi(0, int(when * float(At.FPS[list]) + 0.001))


func shown(_m) -> Dictionary:
	return {} if move == "" or move == "end" else {"list": _list, "i": _i}


func _show(m) -> void:
	if move == "":
		super(m)


## Turned toward the hero, so many degrees a second.
func turn(m, hero, rate: float, dt: float) -> void:
	var to: Vector2 = hero.world - m.world
	if to.length() > 0.05:
		m.face = m.face.rotated(clampf(m.face.angle_to(to), -deg_to_rad(rate) * dt, deg_to_rad(rate) * dt))


## One of his blows lands. `what`: HITS.
func strike(m, hero, what: String, from: Vector2, push := 0.0) -> bool:
	if not finds(hero):
		return false
	m.fear_move = what
	var before: float = hero.life + hero.barrier
	hero.hurt_by(m._roll() * float(HITS[what]), m.element(), m.words, m.half_of(), m, from)
	m.fear_move = ""
	if push > 0.0:
		knock(hero, from, push)
	var id: String = {"club": "toll", "fall": "shout", "ring": "bell", "roll": "carpet", "tread": "carpet"}.get(what, what)
	if hero.life + hero.barrier < before - 0.5:
		_hit(id)
	return true


## (counted once a move: struck, or held in his blast)
func _hit(id: String) -> void:
	if id == _hit_now.get("id", ""):
		if _hit_now["hit"]:
			return
		_hit_now["hit"] = true
	var T: Array = told.get(id, [0, 0])
	T[1] += 1
	told[id] = T


# --- WHAT THE HERO DOES TO HIM ---

## Every use of a move of the hero's (hero.gd `casts`): at the carpet's end, a pull. (In the bell each is a blow on its wall: `under`.)
func _strokes(m, hero) -> void:
	var n: int = hero.casts
	var new := n - _casts if _casts > 0 else 0
	_casts = maxi(1, n)
	if new <= 0 or not hero.alive:
		return
	if move == "stride" and K.has("end") and not K.has("fold"):
		# (either end of it: the one he comes to, or the one he has just stepped off from)
		if hero.world.distance_to(K["end"]) <= float(CARPET["end"]) and m.world.distance_to(K["end"]) > 1.6 or hero.world.distance_to(K["from"]) <= float(CARPET["tail"]) and m.world.distance_to(K["from"]) > 2.2:
			_pull(m, hero)


## When he rings it: each blow of the hero's shakes it so that he must wait a little: who strikes at once is always out before.
func _rings() -> float:
	return float(BELL["rings"]) + float(BELL["stays"]) * blows


## How many plain taps' worth it stands.
func _need() -> float:
	return float(BELL["holed"] if hole and K.get("holed", true) else BELL["holds"])


# --- UNDER THE GREAT BELL ---

## Each frame, whatever becomes of him meanwhile (fx _process: frozen or stunned he does nothing, and the hero goes on striking).
func under(m, dt: float, hero) -> void:
	if hero == null or not is_instance_valid(hero):
		return
	if not shut:
		_uses = hero.uses.duplicate()
		return
	shut_t += dt
	if not hero.alive:
		_let_out()
		return
	# (he goes nowhere, whatever move he makes; a little off the wall he strikes at, that one sees it split)
	var stands: Vector2 = bell - (spot as Vector2) * 0.3 if spot != null else bell
	hero.world = stands + (hero.world - stands).limit_length(maxf(0.05, 0.42 - shut_t * 1.6))
	hero._place()
	# (the picture comes a third nearer while he is in it, within three tenths of a second; and out again as its side breaks: what is on the glass stays where it is)
	hero.look_zoom_pace = 12.0
	hero.look_zoom_want = 1.35
	# HIS OWN BLOWS: each use of a move, whichever, whichever way
	for i in 3:
		var n: int = int(hero.uses[i]) - int(_uses[i])
		_uses[i] = int(hero.uses[i])
		for k in mini(n, 3):
			if shut:
				_drum = 0.0
				_bell_blow(m, hero, hero.cast_way if hero.cast_way.length() > 0.01 else hero.face, _worth(hero, i), true)
	if not shut:
		return
	# (one that goes on while it is held: a blow a beat)
	var on: bool = hero._act == "whirl" and hero._spun >= 0.0 and not hero._landed or hero.big != null and hero.big.held() and str(hero.big.D["kind"]) != "charge" and hero.big.get("locks") == null
	_drum = _drum + dt if on else 0.0
	if _drum >= float(BELL["beat"]):
		_drum = 0.0
		_bell_blow(m, hero, hero.face.rotated(randf_range(-2.4, 2.4)), 1.0, true)
	# WHOEVER FIGHTS BESIDE HIM, from without
	for q in _beside(hero):
		if not shut:
			return
		var far: Vector2 = (q[1] as Vector2) - (bell as Vector2)
		if far.length() > float(BELL["beside"]):
			continue
		_aside[q[0]] = float(_aside.get(q[0], randf_range(0.2, 0.6))) - dt
		# (no more than half of it is theirs: the bell is his to break)
		if _aside[q[0]] <= 0.0 and _helped < 0.5 * _need():
			_helped += 0.35
			_aside[q[0]] = 0.8
			_bell_blow(m, hero, far, 0.35, false)


## What one use of move `i` is worth on the bell's wall, in plain taps: a strong one more.
static func _worth(hero, i: int) -> float:
	if i == 0:
		return 1.0
	return clampf(hero.avg_hit(i, 1.0) / maxf(1.0, hero.avg_hit(0, 1.0)), 1.25, 2.0) if i == 1 else 2.0


## The hero's helpers that stand by themselves: [which, where].
static func _beside(hero) -> Array:
	var out: Array = []
	var kit = hero.kit
	if kit != null:
		for list in ["contraptions", "golems", "dead"]:
			var those = kit.get(list)
			if those is Array:
				for i in those.size():
					var q = those[i]
					if q is Dictionary and q.has("x") and float(q.get("broke", -1.0)) < 0.0:
						out.append(["%s%d" % [list, i], Vector2(q["x"], q["y"])])
	var c = hero.monsters.main.get("_companions") if hero.monsters != null and hero.monsters.main != null else null
	if c != null and is_instance_valid(c):
		for i in c.pets.size():
			out.append(["pet%d" % i, c.pets[i]["at"]])
	return out


func _bell_blow(m, hero, way: Vector2, worth: float, his: bool) -> void:
	spot = way.normalized() if way.length() > 0.01 else Vector2(1, 0)
	work += worth
	if his:
		blows += 1
	var first: bool = his and blows == 1
	var share: float = clampf(work / _need(), 0.0, 1.0)
	diary.append([snappedf(clock, 0.01), "blow %d at %.2f, %d of 100%s" % [blows, shut_t, roundi(share * 100.0), "" if his else ", from beside"]])
	snd(m, "cf_bell_inside" if his else "cf_bell_tick")
	# (the first answers as hard as any: he sees at once that it can be struck)
	if his:
		hero.kick(5.5 if first else 2.5 + 3.5 * share)
	fx.bell_hit(spot, share, first, worth)
	if work >= _need() - 0.001:
		_broken(m, hero)


## (monster.gd _take) What a blow of the hero's comes to on him, and what else it does.
func weighs(m, dmg: float, skill: int, over_time: bool) -> float:
	var hero = m.mgr.hero
	if over_time or skill < 0 or hero == null or fx == null:
		return dmg
	var way: Vector2 = (hero.world - m.world).normalized()
	var ahead: float = way.dot(m.face)
	fx.glint(way)
	if ahead < -0.3 and carries():
		# (HIS GREAT BELL: a clang)
		if clock - _rung > 0.32:
			_rung = clock
			snd(m, "cf_bell_tick")
			fx.shiver(0.5)
		if move == "shout" and t >= float(BLAST["breath"]) and t < _blast_ends():
			_torn(m, hero)
		return dmg * (float(BELL["hole"]) if hole else 1.0)
	var d: float = hero.world.distance_to(m.world)
	var struck: bool = d <= float(DENT["near"]) and ahead > 0.25 or d > float(OFF["far"]) and t >= float(OFF["late"]) and ahead > cos(deg_to_rad(float(OFF["mouth"])))
	if struck and move == "shout" and t >= float(DENT["from"]) and t < float(BLAST["breath"]) and not K.has("dented"):
		K["knocks"] = int(K.get("knocks", 0)) + 1
		if K["knocks"] < int(DENT["blows"]):
			return dmg
		K["dented"] = true
		diary.append([snappedf(clock, 0.01), "dent"])
		bent = mini(3, bent + 1)
		# (the breath breaks off with it)
		var air = K.get("air")
		if air != null and is_instance_valid(air) and air.playing and str(air.get_meta("his", [0, ""])[1]) == "cf_breath":
			var stop: Tween = air.create_tween()
			stop.tween_property(air, "volume_db", -60.0, 0.02)
			stop.tween_callback(air.stop)
		snd(m, "cf_dent")
		hero.kick(3.0)
		fx.dent(bent)
	return dmg


## Whether the great bell hangs on his back.
func carries() -> bool:
	return bell == null and not (move in ["heave", "grab", "stalk", "ringing", "gape", "take"])


## (iron and brass do not cry out: a dull knock at each quarter of his life, no more)
func hurt_voice(m, _dmg: float, _crit: bool) -> void:
	var q := int(4.0 * m.life / m.max_life)
	if q < _quarter:
		_quarter = q
		snd(m, "cf_bell_tick")
		fx.shiver(1.0)


# --- 1 THE TOLL FOLLOWS YOU ---

func _toll(m, dt: float, hero) -> void:
	show("toll", t)
	if t < 0.45:
		turn(m, hero, 150.0, dt)
	if at(0.58):
		snd(m, "cf_swing")
	if at(float(STROKE["hit"])):
		var to: Vector2 = hero.world - m.world
		var d := to.length()
		var ang := absf(rad_to_deg(m.face.angle_to(to))) if d > 0.05 else 0.0
		var behind: bool = ang > float(STROKE["arc"])
		var where: Vector2 = m.world + to.limit_length(float(STROKE["far"]))
		tolls.append({"from": m.world + m.face * 1.7, "to": where, "t": 0.0, "boots": behind and d <= float(STROKE["boots"]), "on": d > float(OFF["far"])})
		snd(m, "cf_club")
		hero.kick(4.0)
		fx.clubbed(m.world + m.face * 1.75)
		if d <= float(STROKE["reach"]) and ang <= float(STROKE["arc"]):
			strike(m, hero, "club", m.world, 0.5)
	if t >= float(STROKE["long"]):
		settle(m, 0.28)


func _tolls(m, dt: float, hero) -> void:
	for q in tolls.duplicate():
		q["t"] += dt
		if q["t"] < float(STROKE["later"]):
			continue
		tolls.erase(q)
		snd(m, "cf_toll_up")
		fx.tolled(q["to"])
		if not shut and hero.world.distance_to(q["to"]) <= float(STROKE["r"]):
			strike(m, hero, "toll", q["to"], 0.3)
			hero.kick(3.0)
		elif q["on"] and not shut and hero.alive and hero.world.distance_to(m.world) > float(OFF["far"]) and move in ["", "toll"]:
			tolls.append({"from": q["to"], "to": q["to"] + (hero.world + _vel * float(OFF["ahead"]) - (q["to"] as Vector2)).limit_length(float(OFF["runs"])), "t": 0.0, "boots": false, "on": false, "second": true})
		if q["boots"] and m.world.distance_to(q["to"]) <= float(STROKE["boots"]) + 0.2 and move in ["", "toll"] and clock - _tossed_at > float(STROKE["again"]):
			_tossed_at = clock
			go(m, "tossed")
			snd(m, "cf_tossed")
			windows += 1


func _tossed(m, _dt: float, _hero) -> void:
	show("tossed", t)
	if t >= 1.6:
		settle(m, 0.25)


# --- 2 HE BLOWS HIS HORN, AND THE DENT ---

func _blast_ends() -> float:
	return float(BLAST["breath"]) + float(BLAST["stands"])


## Which way the wedge goes out of him now.
func out_way(m) -> Vector2:
	return m.face.rotated(-deg_to_rad(BEND[mini(bent, 2)]))


## Whether `p` is in the blast as it goes.
func in_blast(m, p: Vector2, wider := 0.0) -> bool:
	if move != "shout" or t < float(BLAST["breath"]) or t >= _blast_ends() or bent == 3:
		return false
	var d: Vector2 = p - m.world
	var l := d.length()
	return l > 0.4 and l < float(BLAST["long"]) + wider and absf(rad_to_deg(out_way(m).angle_to(d))) < float(BLAST["half"]) + rad_to_deg(atan2(0.35 + wider, l))


func _shout(m, dt: float, hero) -> void:
	var B := float(BLAST["breath"])
	var E := _blast_ends()
	if t < B:
		show("shout", t)
		# (then he has his direction, and there is time to step out of it)
		if t < float(BLAST["aims"]):
			turn(m, hero, 170.0, dt)
		if at(0.12):
			K["air"] = snd(m, "cf_breath")
		return
	if bent == 3:
		go(m, "still")
		fx.self_still()
		return
	if at(B):
		_still_left = float(BLAST["holds"])
		hero.kick(6.0)
		fx.horn("cf_horn")
		fx.blast_begins()
	if t < E:
		# (his own swing in it, coat and bell, once a beat of the horn: fx WAVES)
		show("shout", t if t < 1.0 else 1.0 + 0.4 * fmod(t - B, float(Fx.WAVES["every"])) / float(Fx.WAVES["every"]))
		turn(m, hero, float(BLAST["turns"]), dt)
		var within: bool = in_blast(m, hero.world) and hero.alive
		# (each front of it is felt as it comes to the hero: hard within it, a tremble beside it)
		if floorf((t - B) / float(Fx.WAVES["every"])) != floorf((t0 - B) / float(Fx.WAVES["every"])):
			hero.kick(3.6 if within else 1.5)
		fx.leans(hero, within)
		if within and _still_left > 0.0 and finds(hero):
			_still_left -= dt
			if _still_left < float(BLAST["holds"]) - 0.35:
				_hit("shout")
			hero.held = maxf(hero.held, dt * 1.6)
			if _still_left <= 0.0:
				fx.tears_loose(hero.world)
		return
	if at(E):
		fx.leans(hero, false)
		fx.blast_ends()
		K["under"] = true
	if at(E + float(BLAST["falls"])):
		snd(m, "cf_rain_down")
		hero.kick(5.0)
		if fx.fell_on(hero.world):
			strike(m, hero, "fall", m.world)
	show("shout", 1.4 + (t - E))
	if t >= E + float(BLAST["out"]):
		settle(m, 0.3)


## His blast choked by a blow on his own great bell. (move `ears`, by its old name)
func _torn(m, hero) -> void:
	windows += 1
	fx.horn_off(0.07)
	fx.leans(hero, false)
	# (the clang gives way a little for the first half second, that the shout is heard drowning beside it)
	var clang := snd(m, "cf_bell_struck")
	if clang != null:
		var up: float = clang.volume_db
		var his: Array = clang.get_meta("his")
		clang.volume_db = up - 3.0
		var back: Tween = clang.create_tween()
		back.tween_interval(0.5)
		back.tween_callback(func() -> void:
			if clang.get_meta("his") == his and clang.playing:
				clang.create_tween().tween_property(clang, "volume_db", up, 0.12))
	hero.kick(6.0)
	fx.torn(m.world - m.face * 0.8)
	go(m, "ears")


## THE RAIN HAS RUN INTO HIS HORN: the shout ends in a gurgle; he glares down its mouth, turns it upside down with all of him, and the water pours out; two blows of his hand on it; round, up, and one short sour
## toot: that is the sign that the pause is over. He never lets go of it. (`WET`: as src/art/crier_fight.ts POUR has it.)
const WET := {"pours": 0.88, "slaps": [1.48, 1.76], "toot": 2.26}
## (which picture of the list at which second of the pause: his raised hand is held a moment before each blow, and the horn while the last gush runs out of it)
const PAUSE := [[0.0, 0.0], [0.58, 0.66], [1.37, 1.45], [1.43, 1.45], [1.65, 1.67], [1.71, 1.67], [1.86, 1.82], [1.98, 1.82], [2.26, 2.18], [2.5, 2.5]]

static func paused(when: float) -> float:
	for i in range(1, PAUSE.size()):
		if when <= PAUSE[i][0]:
			return remap(when, PAUSE[i - 1][0], PAUSE[i][0], PAUSE[i - 1][1], PAUSE[i][1])
	return PAUSE[-1][1]


func _ears(m, _dt: float, _hero) -> void:
	if t0 <= 0.0:
		snd(m, "crh_gurgle")
		fx.pours(bent)
	show("pour", paused(t))
	if at(float(WET["pours"]) + 0.04):
		snd(m, "crh_pour")
	for w in WET["slaps"]:
		if at(w):
			snd(m, "crh_pat")
	if at(WET["toot"]):
		snd(m, "crh_toot")
		fx.tooted()
	if t >= EARS:
		settle(m, 0.2)


## The trumpet bent right round: he blows it into his own face, and stands there in it, dazed.
func _still(m, dt: float, _hero) -> void:
	if t0 <= 0.0:
		fx.horn("cf_horn_self")
	show("shout", 0.95)
	if at(STILL):
		fx.horn_off(0.2)
		fx.blast_ends()
		snd(m, "cf_rain_down")
		windows += 1
		go(m, "beat")


func _beat(m, dt: float, _hero) -> void:
	show("beat", t)
	for b in [0.42, 0.62, 0.82, 1.0]:
		if at(b):
			snd(m, "cf_beat")
	if t >= 1.3:
		bent = 0
		settle(m, 0.25)


# --- 3 THE GREAT BELL ---

func _aim(m, hero, ahead: float) -> Vector2:
	var p: Vector2 = hero.world + _vel * ahead
	if not is_open(m, p):
		p = hero.world
	return m.world + (p - m.world).limit_length(float(BELL["far"]))


func _heave(m, dt: float, hero) -> void:
	show("heave", minf(t, 1.49))
	if t < 0.9:
		turn(m, hero, 220.0, dt)
	if at(0.2):
		snd(m, "cf_heave")
	if t < float(BELL["shade"]):
		return
	var lands: float = float(BELL["gone"]) + float(BELL["falls"])
	if not K.has("to"):
		K["to"] = _aim(m, hero, 0.45)
	if t < lands - 0.45:
		# (its shadow goes after him, no faster than he walks)
		K["to"] = (K["to"] as Vector2).move_toward(_aim(m, hero, 0.35), 2.6 * dt)
	if at(float(BELL["gone"])):
		bell = K["to"]
		fx.throw_bell(m.world + m.face * 0.9, bell, float(BELL["falls"]))
	if at(lands):
		_lands(m, hero)
	if t >= 1.5:
		var had := K
		go(m, "grab", had)


func _lands(m, hero) -> void:
	snd(m, "cf_bell_down")
	hero.kick(7.0)
	fx.bell_down(bell, hole)
	var d: float = hero.world.distance_to(bell)
	if d <= float(BELL["in"]) and hero.alive and hero._invuln > 0.0:
		hero.rolled_through(m)
	if d <= float(BELL["in"]) and hero._act != "lunge" and hero.alive and hero._invuln <= 0.0:
		strike(m, hero, "bell", bell)
		shut = hero.alive
		shut_t = 0.0
		spot = null
		blows = 0
		work = 0.0
		_drum = 0.0
		_aside = {}
		_helped = 0.0
		_uses = hero.uses.duplicate()
		fx.shut_in(true)
	elif d <= float(BELL["half"]) + 0.5:
		knock(hero, bell, 0.6)


func _let_out() -> void:
	shut = false
	fx.shut_in(false)


## Out through its side.
func _broken(m, hero) -> void:
	hole = true
	windows += 1
	snd(m, "cf_bell_breaks")
	hero.kick(7.0)
	_let_out()
	var way: Vector2 = spot
	for k in 12:
		var w: Vector2 = way.rotated((k + 1) / 2 * 0.5 * (1 if k % 2 else -1))
		if m.mgr.clear(bell.x + w.x * 1.7, bell.y + w.y * 1.7, 0.3):
			way = w
			break
	hero.world = bell + way * 1.7
	hero._invuln = maxf(hero._invuln, 0.35)
	fx.bell_open(bell, way)
	go(m, "gape", {"to": bell})


func _grab(m, _dt: float, _hero) -> void:
	show("grab", t)
	if t >= 0.6:
		go(m, "stalk", K)


## He comes to it, his trumpet for a maul.
func _stalk(m, dt: float, hero) -> void:
	var to: Vector2 = bell - m.world
	var d := to.length()
	var near := 2.9 if shut else 1.25
	if d > 0.05:
		m.face = to / d
	if d > near + 0.06:
		var left: float = maxf(0.15, _rings() - 0.4 - shut_t) if shut else 9.0
		var pace: float = clampf((d - near) / left, 3.0, 5.2) if shut else 3.0
		slide(m, m.face * minf(pace * dt, d - near))
		# (something in his way: he does not tread on the spot, he reaches for it from where he is)
		K["stuck"] = float(K.get("stuck", 0.0)) + dt if m.world.distance_to(bell) > float(K.get("was", 99.0)) - pace * dt * 0.3 else 0.0
		K["was"] = m.world.distance_to(bell)
		show("stalk", fmod(t * pace / 3.0, 0.9))
		if t < 5.0 and (shut or K["stuck"] < 0.2):
			return
	elif shut:
		if shut_t < _rings() - 0.4:
			show("bare", fmod(t, 2.0))
			return
		go(m, "ringing", {"to": bell})
		return
	go(m, "take", {"to": bell})


func _ringing(m, dt: float, hero) -> void:
	show("ring", t)
	if at(0.4):
		snd(m, "cf_rung")
		hero.kick(8.0)
		windows += 1
		fx.rung(bell)
		if shut:
			_let_out()
			hero._invuln = 0.0
			strike(m, hero, "ring", m.world)
			knock(hero, m.world, 1.0)
	if t >= 1.0:
		go(m, "stalk", {"to": bell})


## Before the hole in it, and nobody inside.
func _gape(m, _dt: float, _hero) -> void:
	show("bare", 0.9 + 0.1 * sin(t * 9.0))
	if t >= float(BELL["gape"]):
		go(m, "stalk", {"to": bell})


func _take(m, dt: float, _hero) -> void:
	if t0 <= 0.0:
		var to: Vector2 = bell - m.world
		if to.length() > 0.05:
			m.face = to.normalized()
	show("take", t)
	if at(0.24):
		fx.bell_up()
	if t >= 0.86:
		bell = null
	if t >= 1.78:
		settle(m, 0.2)


# --- 4 THE CARPET ---

## The way and the length of his lane: along the paving, one of its four ways, the one the hero is more down than across.
func _lane(m, hero) -> Vector2:
	var to: Vector2 = hero.world + _vel * 0.3 - m.world
	var f := Vector2(signf(to.x), 0.0) if absf(to.x) >= absf(to.y) else Vector2(0.0, signf(to.y))
	return f * minf(float(CARPET["long"]), open_run(m, m.world, f) - 0.4)


## (before the kick: a few of his great steps, till the hero is down the line of the paving before him; the roll is on his shoulder)
func _lines(m, dt: float, hero) -> void:
	if t0 <= 0.0:
		var f := _lane(m, hero).normalized()
		K["f"] = f
		K["n"] = f.orthogonal()
	var n: Vector2 = K["n"]
	var off: float = (hero.world + _vel * 0.25 - m.world).dot(n)
	var go_on: float = clampf(off, -1.0, 1.0)
	if absf(off) > 0.2 and t < float(CARPET["lines"]):
		slide(m, n * signf(off) * minf(absf(off), float(CARPET["steps"]) * dt))
		m.face = m.face.slerp(((K["f"] as Vector2) + n * go_on * 0.8).normalized(), minf(1.0, dt * 10.0)) if m.face.dot(K["f"]) > -0.9 else K["f"]
		show("stride", fmod(t * 1.15, 0.8))
		return
	go(m, "kick", {"f": K["f"]})


func _kick(m, dt: float, hero) -> void:
	show("kick", t)
	if not K.has("f"):
		K["f"] = _lane(m, hero).normalized()
	m.face = K["f"]
	if at(0.03):
		fx.roll_down(m.world, K["f"])
	if at(float(CARPET["kick"])):
		var L: Vector2 = K["f"] * minf(float(CARPET["long"]), open_run(m, m.world, K["f"]) - 0.4)
		K["from"] = m.world
		K["end"] = m.world + L
		snd(m, "cf_roll")
		hero.kick(2.5)
		fx.carpet_out(m.world, K["end"], float(CARPET["roll"]))
	if t > float(CARPET["kick"]):
		var L: Vector2 = K["end"] - K["from"]
		var gone: float = 1.0 + (t - float(CARPET["kick"])) * float(CARPET["roll"])
		var r := from_figure(K["from"], L.normalized(), 1, hero.world)
		if not K.has("rolled") and gone < L.length() + 0.4 and absf(r.x - gone) < 0.7 and absf(r.y) < float(CARPET["half"]):
			K["rolled"] = true
			strike(m, hero, "roll", m.world, 0.5)
	if t >= float(CARPET["off"]):
		go(m, "stride", K)


func _stride(m, dt: float, hero) -> void:
	if _folded(m, dt, hero):
		return
	var L: Vector2 = K["end"] - K["from"]
	var f := L.normalized()
	m.face = f
	var pace: float = lerpf(CARPET["pace"][0], CARPET["pace"][1], clampf(t / 1.2, 0.0, 1.0))
	K["foot"] = float(K.get("foot", 0.0)) + pace / 5.0 * dt
	show("stride", fmod(K["foot"], 0.8))
	if (m.world - K["from"]).dot(f) < L.length() - 0.3:
		m.world += f * pace * dt
	if int(float(K["foot"]) / 0.4) > int((float(K["foot"]) - pace / 5.0 * dt) / 0.4):
		snd(m, "cf_tread")
		hero.kick(1.5)
	if not K.has("trod") and hero.world.distance_to(m.world) <= float(CARPET["reach"]) + 0.2:
		K["trod"] = true
		strike(m, hero, "tread", m.world, 1.0)
	if not K.has("fold") and m.world.distance_to(K["end"]) < 0.5 or not K.has("fold") and (m.world - K["from"]).dot(f) >= L.length() - 0.4:
		fx.carpet_goes(float(CARPET["lies"]))
		settle(m, 0.35)


## The rug pulled: a fold runs along it from the end the hero has, to him, and throws him.
func _pull(m, hero) -> void:
	var near: bool = hero.world.distance_to(K["from"]) < hero.world.distance_to(K["end"])
	var end: Vector2 = K["from"] if near else K["end"]
	K["fold"] = 0.0
	K["fold_at"] = end
	hero.kick(2.0)
	fx.carpet_pulled(end)


## Whether the fold is under him by now.
func _folded(m, dt: float, hero) -> bool:
	if not K.has("fold"):
		return false
	K["fold"] += dt * float(CARPET["fold"])
	if K["fold"] < m.world.distance_to(K["fold_at"]) - 0.3:
		return false
	snd(m, "cf_slip")
	hero.kick(3.0)
	go(m, "slip", {"f": m.face})
	return true


func _slip(m, dt: float, _hero) -> void:
	show("slip", t)
	slide(m, (K["f"] as Vector2) * 2.4 * dt)
	if t >= 0.5:
		snd(m, "cf_on_bell")
		m.mgr.hero.kick(7.0)
		windows += 1
		fx.torn(m.world)
		go(m, "onback")


func _onback(m, _dt: float, _hero) -> void:
	show("onback", fmod(t, 1.2))
	if t >= float(CARPET["down"]):
		fx.carpet_goes(float(CARPET["lies"]))
		go(m, "getup")


func _getup(m, _dt: float, _hero) -> void:
	show("getup", t)
	if t >= 0.9:
		settle(m, 0.25)


# --- HIS END ---

func died(m) -> void:
	tolls.clear()
	if fx != null:
		fx.horn_off(0.3)
		fx.leans(m.mgr.hero, false)
	if shut:
		_let_out()
	move = "end"
	diary.append([snappedf(clock, 0.01), "end"])
	if fx != null:
		fx.end(bell == null)
	# (his end is looked at: near enough to see him, far enough to see the windows light)
	preload("res://scripts/end_look.gd").on(m, m.mgr.hero, 1.3, 6.2, 62.0)


# --- WHERE IT WILL STRIKE ---

## The very ground his blows will strike (a hero whose middle stands outside it is not touched), as outlines on the floor's plane, each with how far on its wind-up is, 0 to 1:
## [{key, out, k, hurts: s until it strikes}, ...]. Made of the numbers the blows themselves are reckoned with (_toll, _tolls, fx `fell_on`, _lands, _kick, _stride). Drawn by the fx; read by the checks.
func signs() -> Array:
	var out: Array = []
	var m = fx.m if fx != null and is_instance_valid(fx) else null
	if m == null or not is_instance_valid(m) or m.dead:
		return out
	var H := float(STROKE["hit"])
	var L := float(STROKE["later"])
	match move:
		"toll":
			if t < H:
				out.append({"key": "club", "out": _wedge(m, m.world, m.face, float(STROKE["arc"]), float(STROKE["reach"]), 0.0), "k": t / H, "hurts": H - t})
				# (where the toll will come up it is as yet wherever the hero goes: it stays where he is at the stroke)
				var hero = m.mgr.hero
				if t > 0.1 and hero != null:
					out.append({"key": "toll", "out": _round(m.world + (hero.world - m.world).limit_length(float(STROKE["far"])), float(STROKE["r"])), "k": (t - 0.1) / (H + L - 0.1), "hurts": H + L - t})
		"shout":
			var B := float(BLAST["breath"])
			var E := _blast_ends() + float(BLAST["falls"])
			if bent < 3 and t < E:
				var way: Vector2 = out_way(m) if t < _blast_ends() or fx == null or not fx._sil.has("way") else fx._sil["way"]
				out.append({"key": "shout", "out": _wedge(m, m.world, way, float(BLAST["half"]), float(BLAST["long"]), 0.35), "k": t / B if t < B else 0.4 + 0.6 * (t - B) / (E - B), "hurts": maxf(0.0, B - t)})
		"heave":
			var lands: float = float(BELL["gone"]) + float(BELL["falls"])
			if K.has("to") and t < lands:
				out.append({"key": "bell", "out": _round(K["to"], float(BELL["in"])), "k": (t - float(BELL["shade"])) / (lands - float(BELL["shade"])), "hurts": lands - t})
		"lines", "kick":
			if K.has("f"):
				var f: Vector2 = K["f"]
				var long: float = minf(float(CARPET["long"]), open_run(m, m.world, f) - 0.4) if not K.has("end") else (K["end"] as Vector2).distance_to(m.world)
				var k: float = 0.4 * t / float(CARPET["lines"]) if move == "lines" else (0.4 + 0.6 * t / float(CARPET["kick"]) if t < float(CARPET["kick"]) else 1.0)
				out.append({"key": "carpet", "out": _strip(m.world, f, minf(long + 1.1, open_run(m, m.world, f) + 0.1), float(CARPET["reach"]) + 0.2), "k": minf(k, 1.0), "hurts": maxf(0.0, float(CARPET["kick"]) - t) if move == "kick" else 1.0})
		"stride":
			if K.has("end") and not K.has("fold") and not K.has("trod"):
				var f: Vector2 = m.face
				out.append({"key": "carpet", "out": _strip(m.world, f, maxf(0.6, minf(((K["end"] as Vector2) - m.world).dot(f) + 0.85, open_run(m, m.world, f) + 0.1)), float(CARPET["reach"]) + 0.2), "k": 1.0, "hurts": 0.2})
	for q in tolls:
		var second: bool = q.get("second", false)
		out.append({"key": "toll on" if second else "toll", "out": _round(q["to"], float(STROKE["r"])), "k": 0.1 + 0.9 * float(q["t"]) / L if second else (H - 0.1 + float(q["t"])) / (H + L - 0.1), "hurts": L - float(q["t"])})
	return out


static func _round(c: Vector2, r: float) -> PackedVector2Array:
	var P := PackedVector2Array()
	for i in 28:
		P.append(c + Vector2.from_angle(TAU * i / 28.0) * r)
	return P


## (from round about him, along his way, to so far before him)
static func _strip(o: Vector2, f: Vector2, to: float, half: float) -> PackedVector2Array:
	var n := f.orthogonal() * half
	var P := PackedVector2Array([o + f * to - n, o + f * to + n])
	for i in 13:
		P.append(o + n.rotated(-PI * i / 12.0) if n.rotated(-PI / 2.0).dot(f) < 0.0 else o + n.rotated(PI * i / 12.0))
	return P


var _rays := {}

## (`deg` to either side of `way`, and `body` tiles broader all along; no farther out than there is ground to stand on: no mark lies over a house)
func _wedge(m, o: Vector2, way: Vector2, deg: float, long: float, body: float) -> PackedVector2Array:
	var n := 12
	if _rays.get("long", 0.0) != long or (_rays["way"] as Vector2).dot(way) < 0.9994 or (_rays["o"] as Vector2).distance_to(o) > 0.1:
		var ends := PackedFloat32Array()
		for i in n + 1:
			var u := way.rotated(deg_to_rad(deg) * (2.0 * i / n - 1.0))
			var d := 1.0
			var last := 1.0
			while d < long and d - last < 1.3:
				d += 0.4
				if m.mgr.map.fits(o.x + u.x * d, o.y + u.y * d, 0.1):
					last = d
			ends.append(long if long - last < 0.5 else last)
		_rays = {"long": long, "way": way, "o": o, "ends": ends}
	var P := PackedVector2Array()
	var side := way.orthogonal()
	P.append(o + way.rotated(-deg_to_rad(deg)) * 0.4 + side * (body if side.dot(way.rotated(-deg_to_rad(deg))) > 0.0 else -body))
	for i in n + 1:
		var u := way.rotated(deg_to_rad(deg) * (2.0 * i / n - 1.0))
		P.append(o + u * float(_rays["ends"][i]) + side * body * (signf(side.dot(u)) if i in [0, n] else 0.0))
	P.append(o + way.rotated(deg_to_rad(deg)) * 0.4 + side * (body if side.dot(way.rotated(deg_to_rad(deg))) > 0.0 else -body))
	return P


# --- read by the checks (check_boss_profile.gd): what he is at, and what is coming ---

const READ := ["toll", "shout", "bell", "carpet", "open", "beat"]
const AS := {"toll": "toll", "shout": "shout", "heave": "bell", "grab": "bell", "stalk": "bell", "ringing": "bell", "take": "bell", "lines": "carpet", "kick": "carpet", "stride": "carpet",
	"tossed": "open", "ears": "open", "still": "open", "gape": "open", "slip": "open", "onback": "open", "getup": "open", "beat": "beat"}
var _reads = null
var _marked := {}

func read_acts() -> Array:
	return READ.map(func(q): return {"id": "crier:" + q, "hit": 0.0})


func read_act():
	if not AS.has(move):
		# (his toll is still under the stones)
		if move == "" and not tolls.is_empty() and _reads != null:
			return _reads
		_reads = null
		return null
	var i := READ.find(AS[move])
	if _reads == null or int(_reads["i"]) != i or i <= 1 and t < float(_reads["t"]):
		_reads = {"i": i, "t": t}
	_reads["t"] = t
	return _reads


func stands_open() -> bool:
	return AS.get(move, "") in ["open", "beat"] or move in ["grab", "take"] or move == "stalk" and not shut


## The dangers that show since the last asking, as a player reads them: each lives on in `signs` till it has struck.
func told_now() -> Array:
	var now := {}
	var out: Array = []
	for s in signs():
		var key: String = s["key"]
		now[key] = true
		if _marked.has(key):
			continue
		var fn := func(p: Vector2) -> bool:
			for q in signs():
				# (the toll is nowhere yet before the stroke)
				if q["key"] == key and not (key == "toll" and move == "toll" and t < float(STROKE["hit"])):
					if Geometry2D.is_point_in_polygon(p, q["out"]):
						return true
					var O: PackedVector2Array = q["out"]
					for i in O.size():
						if Geometry2D.get_closest_point_to_segment(p, O[i], O[(i + 1) % O.size()]).distance_to(p) < 0.3:
							return true
			return false
		out.append({"shape": "fn", "fn": fn, "len": float(s["hurts"]), "lasts": {"club": 0.8, "toll": 1.45, "toll on": 0.72, "shout": 3.2, "bell": 0.95, "carpet": 4.5}[key], "label": "crier:" + key})
	_marked = now
	return out


# --- for the hand that plays (check_crier_fight.gd): whether `p` will be struck within `soon` seconds ---

func danger(m, p: Vector2, soon: float) -> bool:
	for q in tolls:
		if float(STROKE["later"]) - float(q["t"]) < soon + 0.25 and p.distance_to(q["to"]) < float(STROKE["r"]) + 0.3:
			return true
	var to: Vector2 = p - m.world
	match move:
		"toll":
			return t < float(STROKE["hit"]) and float(STROKE["hit"]) - t < soon and to.length() < float(STROKE["reach"]) + 0.25 and absf(rad_to_deg(m.face.angle_to(to))) < float(STROKE["arc"]) + 10.0
		"shout":
			if t < float(BLAST["breath"]):
				return float(BLAST["breath"]) - t < soon and absf(rad_to_deg(out_way(m).angle_to(to))) < float(BLAST["half"]) + 8.0 and to.length() < float(BLAST["long"]) + 0.5
			return in_blast(m, p, 0.5) or (t >= _blast_ends() and t < _blast_ends() + float(BLAST["falls"]) and fx.fell_on(p))
		"heave":
			return K.has("to") and t < float(BELL["gone"]) + float(BELL["falls"]) and p.distance_to(K["to"]) < float(BELL["half"]) + 0.35
		"kick", "stride":
			if not K.has("end"):
				return false
			var L: Vector2 = K["end"] - K["from"]
			var r := from_figure(m.world, L.normalized(), 1, p)
			return r.x > -0.8 and p.distance_to(K["from"]) < L.length() + 1.0 and absf(r.y) < float(CARPET["half"]) + 0.4
	return false
