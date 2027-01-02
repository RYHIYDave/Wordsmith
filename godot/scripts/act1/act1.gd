## A KIND OF THE DESCENT'S OWN, run as the game runs it (game/act1_rules/types.ts Act1Rules; game/bosses.ts BossRules step,
## forcedAct, pickAct, startAct, stepAct, endAct, breakOff, blow, rel, peril; render/figure.ts gaitFrame): the common monsters
## of floors 6 to 8 that fight by rules of their own, each a script of its own beside this one, extending it:
##   qgolem.gd (the quarry golem), rubbling.gd, firepot.gd (the firepot thrower), chanter.gd, vulture.gd, crawler.gd (the cliff
##   crawler), devil.gd (the dust devil), scorpion.gd (the canyon scorpion).
## And floors 9 and 10's: wolf.gd (the fog wolf), deer.gd (the twisted deer), leech.gd (the bog leech), spawn.gd (the eyespawn),
##   drowned.gd; floor 9's two side bosses, warchief.gd (the Troll Chieftain) and mistwolf.gd (the Mist Wolf), on f9_boss.gd.
## Each is handed its monster every frame it is awake (monster.gd BOSS_AI, `step`), and as it comes into the world (`begun`:
## the game's `spawned`) and as it falls (`died`).
##   ITS GAIT: it stands; it sets off after a hero further off than it likes (`stopAt` + `slack`), or out of its sight; it is
##     carried over the floor at its pace (straight at him within 2.5 tiles in its sight, else down the flow field), and
##     stops as its walk comes round to its first frame (every `cycle` of it), as near him as it likes to stand, or where an
##     act is ready and he is in its reach. Setting off and stopping are pictures of their own where it has them (`setOff`,
##     `halt`, seconds; 0: its walk loops from its stand). Chilled, it goes slower by the chill's share.
##   ITS ACTS, its basic blow first and its biggest last: the biggest that is ready and that the hero is in reach of (`near`
##     to `far`), in its sight; or one its rules bring (`forced`). It turns to him as one begins and no more; the act's clock
##     runs (chilled, its wind-up slower by two fifths of the chill, until its blow), its pictures by it; what it does at each
##     moment is its kind's (`acting`). Then it waits `after` (Swift: 30% less; a minion's 15%), the act its own `cooldown`.
##   ITS PICTURE when it makes no act: struck, it reels as its picture has it, from the blow; else its setting off, its walk
##     or its stopping by the gait's clock, or its stand.
## What it lays on the floor or sends over it is a mark of perils.gd's, kind "a1", named by the game's own name for it
## (`a1`: "qgolem:boulder"), stepped and drawn by marks.gd as the game's act1 rules and render/act1_fx have it.
extends RefCounted

const CWF := preload("res://scripts/class_words.gd")
const Iso := preload("res://scripts/iso.gd")
const Facings := preload("res://scripts/facings.gd")
const Chained := preload("res://scripts/chained.gd")
const Lanes := preload("res://scripts/lanes.gd")
const Stags0 := preload("res://scripts/stag_anew.gd")
## (defs.ts TUNE.heroRadius; HEAVY.knock: tiles a heavy blow's step knocks him; TUNE.poisonTime)
const HERO_R := 0.3
const HEAVY_KNOCK := 0.6
const POISON_TIME := 4.0
## (sound_families.ts ATK: its attack's sound by its family, heard as each act begins, no oftener than every 0.25 s: game.ts
## atkSound, enemyRec)
const ATK := {"qgolem": "atkStone", "rubbling": "atkStone", "foreman": "atkStone", "firepot": "atkFirepot", "chanter": "atkHex", "vulture": "atkVulture", "crawler": "atkSting", "scorpion": "atkSting",
	# (floors 9 and 10's, and floor 9's two side bosses: act1/wolf.gd, deer.gd, leech.gd, spawn.gd, drowned.gd, warchief.gd, mistwolf.gd)
	"wolf": "atkBite", "mistwolf": "atkBite", "winterwolf": "atkBite", "deer": "atkAntler", "leech": "atkLeech", "spawn": "atkLeech", "drowned": "atkSpirit", "warchief": "atkTroll",
	# (floor 9's boss; a boss's heard at 0.9; the Cantor has none)
	"stag": "atkAntler",
	# (the city's: sound_families.ts ATK)
	"rat": "atkRat", "ratking": "atkRat", "hushed": "atkClub", "watch": "atkClub", "inkling": "atkInk", "bookwarden": "atkBook",
	# (the High City's)
	"qguard": "atkShield", "rshadow": "atkSpirit", "reflection": "atkSpirit", "swan": "atkSwan", "moth": "atkMoth", "footman": "atkSteel",
	"kknight": "atkSteel", "pguard": "atkSpear", "xbow": "atkCrossbow", "rshade": "rshade",
	# (floor 2's wall climbers, the dagger cultist's: climber.gd)
	"climber": "atkDagger"}
## (sound_families.ts ACT_SOUND: the silent bosses' acts, each the sound of what he does)
const ACT_SOUND := {"crier:swing": "crier_slam", "crier:shout": "crier_shout", "crier:toll": "crier_toll",
	"palimpsest:slam": "palimpsest_slam", "palimpsest:leaves": "palimpsest_whirl", "palimpsest:cuts": "palimpsest_whirl",
	"scraper:snap": "scraper_claw", "scraper:strip": "scraper_claw", "scraper:scour": "scraper_claw",
	"quill:stab": "quill_nib", "quill:write": "quill_nib", "quill:lines": "quill_nib", "quill:swoop": "quill_swoop",
	"censor:redact": "censor_stamp", "censor:blackout": "censor_stamp", "censor:strike": "censor_line", "censor:slash": "censor_line",
	"princess:lash": "princess_vine", "princess:snare": "princess_vine"}
## (chanter.ts CHANTER.ward: the cult's kinds a chanter shields, within `r` tiles of it, each taking `share` less harm)
const WARD := {"r": 4.5, "share": 0.4, "kinds": ["dagger", "cultist", "firepot", "minifm", "priest"]}

## (Monster.gait: how it goes, and how long it has gone so)
var mode := "stand"
var gt := 0.0
## (Monster.moveCd: each act's own wait)
var cds: Array = []
## The act it is making: {i, t, hand, x, y: where the hero stood as it began}; null: none (Monster.act).
var act = null
## What its kind keeps (Monster.a1), by name.
var a1 := {}
## (how long since a blow last landed on it: game.ts struckT)
var _struck := INF


# --- what each kind gives (Act1Rules) ---

## (an act that one sounds in a way of his own: he has done it)
func own_sound(_m, _id: String) -> bool:
	return false


## Its gait: {pace, cycle, setOff, halt, stopAt, slack, trueBack}.
func gait() -> Dictionary:
	return {}


## Its acts: {id, clip, long, hit, dmg, cooldown, first, after, near, far, forced}.
func acts() -> Array:
	return []


## A step of it every frame it is awake, before its gait and acts: true if this step is all it does.
func tick(_m, _dt: float, _dist: float, _hero) -> bool:
	return false


## An act its rules bring whatever else it would do: its index, or -1.
func forced(_m) -> int:
	return -1


## Whether it may make act `a` now, besides its wait and the hero's distance.
func can(_m, _a: Dictionary, _dist: float, _los: bool) -> bool:
	return true


## As an act begins, turned to the hero already.
func start(_m, _a: Dictionary, _hero) -> void:
	pass


## From `t0` to `t1` of act `a`: what it does.
func acting(_m, _a: Dictionary, _t0: float, _t1: float, _dt: float, _hero) -> void:
	pass


## As an act ends.
func end(_m, _a: Dictionary, _hero) -> void:
	pass


## An act broken off before its end (stunned, staggered, run from, drawn off by a decoy): what its end puts right that must not be
## left so (hidden on the climb, under the water, in bed, holding him), and nothing more of its end. (A crawler stunned on its
## climb stayed hidden for good and could not be struck: the bug hunt's sixth round, 25 Nov 2026.)
func broken(_m, _a: Dictionary, _hero) -> void:
	pass


## As it comes into the world.
func spawned(_m) -> void:
	pass


## As it falls.
func died(_m) -> void:
	pass


## Whether the hero's blows reach it now.
func reachable(_m) -> bool:
	return true


## Up in the air, over what is on the ground: it neither jostles nor is jostled by what stands under it.
func aloft(_m) -> bool:
	return false


## How far up off the floor it is drawn now, game pixels (less than 0: let down under the floor's edge).
func lift(_m) -> float:
	return 0.0


## Its picture in place of the one its gait and acts give: {} as they give; {list, i}; {hide: true}, nothing.
func shown(_m) -> Dictionary:
	return {}


# --- the game's running of it (game/bosses.ts) ---

## As it comes into the world (monster.gd setup: the floor's monsters.json; the game's `spawned`).
func begun(m) -> void:
	spawned(m)


## A step of it, awake (monster.gd step hands it here; not while it is frozen, stunned or staggered).
func step(m, dt: float, hero) -> void:
	_struck = m.struck_t
	var to: Vector2 = hero.world - m.world
	var dist := to.length()
	# (its wait runs down every step, whatever it is doing: game.ts updateMonsters; FRENZIED, on it, the faster the more it is
	# hurt, its acts' own waits and its pace too: bosses.ts step `rage`)
	var rage: float = m.rage()
	m._cd -= dt * rage
	_drop_act(m, hero)
	if tick(m, dt, dist, hero):
		_show(m)
		return
	var G := gait()
	var A := acts()
	if cds.size() != A.size():
		cds = []
		for a in A:
			cds.append(float(fear_a(m, a, "first")) * randf_range(0.7, 1.2))
	for k in cds.size():
		cds[k] -= dt * rage
	if act != null:
		_step_act(m, A, dt, hero)
		return
	m.state = "chase"
	# (SMOKE TURNS THEM ON EACH OTHER: in his smoke, it strikes the enemy nearest to it in place of him: class_words.gd turns)
	if hero.cw != null and _smoke_turned(m, A, dt, hero.cw, rage):
		return
	var los: bool = hero.alive and dist < 16.0 and m.sees_hero(hero)
	var f := forced(m)
	var want := f if f >= 0 else (_pick(m, A, dist, los) if m._cd <= 0.0 and hero.alive else -1)
	var moving := mode == "setOff" or mode == "walk" or mode == "halt"
	# (it sets off after a hero who is further off than it likes, or out of its sight)
	# (FLOOR 6 LONGER, THE CARVERS' FLOOR: a half-cut golem held in the wall never sets off: act1/quarry_carvers.gd)
	# (SMOKE FAIR, class_words.gd: lost to his smoke and its way nowhere yet (the breather, or there where it last saw him), it
	# stands looking: it does not set off, nor creep on along its facing: monster.gd lost_way)
	var held: bool = not los and m.cw_lost and CWF.smoke_fair_on() and m.lost_way() == Vector2.ZERO
	var go: bool = hero.alive and f < 0 and want < 0 and m.carvers != "held" and not held and (dist > float(G["stopAt"]) + float(G["slack"]) or (not los and dist > 1.2))
	if not moving:
		gt += dt
		if dist > 0.01:
			m.face = to / dist
		if want >= 0:
			start_act(m, A, want, hero)
			return
		if go:
			_to("setOff")
		_show(m)
		return
	# CARRIED OVER THE FLOOR AT ITS PACE, from the first moment of setting off to the last of stopping
	# (THE HIGH CITY, FLOOR 16: and in the Swan Gardens' nettles, act3/garden.gd)
	var sp: float = m.speed * m.slow() * rage * m.nettle_k * float(Fear.val(str(m.kind), "pace", 1.0))
	var v := Vector2.ZERO
	if dist > 0.01:
		v = to / dist if dist < 2.5 and los else Lanes.way(m, hero)
		# (SMOKE FAIR, class_words.gd: lost to his smoke, it goes to where it last saw him, and waits there: monster.gd lost_way)
		if not los and m.cw_lost:
			v = m.lost_way()
	if mode != "halt" and v != Vector2.ZERO:
		m.face = v
	if not held:
		slide(m, m.face * sp * dt)
	var before := gt
	gt += dt * sp / float(G["pace"])
	# (it means to stop where its walk next comes round to its first frame: an act is ready and the hero in its reach, or
	# there is no way on; or, there, stopping would leave it as near him as it likes to stand)
	var stop := want >= 0 or f >= 0 or v == Vector2.ZERO
	var here: bool = stop or (los and dist - float(G["pace"]) * float(G["halt"]) <= float(G["stopAt"]))
	if mode == "setOff":
		if gt >= float(G["setOff"]):
			_to("halt" if here else "walk")
	elif mode == "walk":
		if here and floori(gt / float(G["cycle"])) > floori(before / float(G["cycle"])):
			_to("halt")
	elif gt >= float(G["halt"]):
		_to("stand")
	_show(m)


## (SMOKE TURNS THEM ON EACH OTHER) In his smoke and another enemy near: it walks up to that one and strikes it with its basic blow, in
## that blow's own pictures and at its own pace; one that shoots bashes who stands by it. What the blow does is his: class_words.gd turned_blow.
## {on, t, i: which of his moves' smoke}, or null. Whether it did (its step is then over).
var _smoke_blow = null


func _smoke_turned(m, A: Array, dt: float, cw, rage: float) -> bool:
	if A.is_empty() or A[0].get("forced", false):
		return false
	var a: Dictionary = A[0]
	var blow_far := clampf(float(a["far"]) - HERO_R, 0.6, 1.4)
	if _smoke_blow != null:
		var t0: float = _smoke_blow["t"]
		_smoke_blow["t"] = t0 + dt * (m.wind_chill() if t0 < float(a["hit"]) else 1.0)
		m._anim_t = act_clock(a, _smoke_blow["t"])
		var o = _smoke_blow["on"]
		if crossed(t0, _smoke_blow["t"], float(a["hit"])) and is_instance_valid(o) and not o.dead and o.world.distance_to(m.world) - o.r <= blow_far + 0.6:
			cw.turned_blow(m, o, int(_smoke_blow["i"]))
		if float(_smoke_blow["t"]) >= float(a["long"]):
			_smoke_blow = null
			m._cd = float(a["after"]) * randf_range(0.9, 1.15)
			cds[0] = maxf(cds[0], float(a.get("cooldown", 0.0)))
			_to("stand")
			m._set_list("idle", true)
		return true
	var i: int = cw.turns(m)
	if i < 0 or aloft(m) or m.carvers == "held" or forced(m) >= 0:
		return false
	var by = cw.beside(m, blow_far)
	if by == null:
		return false
	var to: Vector2 = by[0].world - m.world
	if to.length() > 0.01:
		m.face = to.normalized()
	if float(by[1]) > blow_far + 0.2:
		if mode != "walk":
			_to("walk")
		var sp: float = m.speed * m.slow() * rage * m.nettle_k
		slide(m, m.face * sp * dt)
		gt += dt * sp / float(gait()["pace"])
		_show(m)
		return true
	if m._cd <= 0.0 and cds[0] <= 0.0:
		_smoke_blow = {"on": by[0], "t": 0.0, "i": i}
		_to("stand")
		m._set_list(a["clip"], true)
		return true
	if mode != "stand":
		_to("stand")
	gt += dt
	_show(m)
	return true


## (put to sleep in the middle of an act, as the hero fell, or stopped in it, and woken again: it is broken off)
func _drop_act(m, hero) -> void:
	if act != null and m.state != "act":
		var was: Dictionary = act
		act = null
		var A0 := acts()
		if int(was.get("i", -1)) >= 0 and int(was["i"]) < A0.size():
			broken(m, A0[int(was["i"])], hero)
		_to("stand")


## (A BOSS'S ENTRANCE holds the hero, scene_safe.gd) Set aside: its act, broken off, is over; its pictures walking at `sp` tiles a
## second, or standing.
func aside(m, dt: float, sp: float, hero) -> void:
	_struck = m.struck_t
	_drop_act(m, hero)
	if sp > 0.0:
		if mode != "walk":
			_to("walk")
		gt += dt * sp / float(gait().get("pace", 2.0))
	else:
		if mode != "stand":
			_to("stand")
		gt += dt
	_show(m)


func _to(next: String) -> void:
	mode = next
	gt = 0.0


## pickAct: the biggest ready act it is in reach of, the hero in its sight; -1, none (it comes on, or waits).
func _pick(m, A: Array, dist: float, los: bool) -> int:
	for i in range(A.size() - 1, -1, -1):
		var a: Dictionary = A[i]
		if a.get("forced", false) or cds[i] > 0.0:
			continue
		if dist < float(fear_a(m, a, "near")) or dist > float(fear_a(m, a, "far")):
			continue
		if not can(m, a, dist, los) or not los:
			continue
		return i
	return -1


## startAct: turned to the hero, and from here on turned no more until it is over; its attack heard by its family.
func start_act(m, A: Array, i: int, hero) -> void:
	var a: Dictionary = A[i]
	var to: Vector2 = hero.world - m.world
	if to.length() > 0.01:
		m.face = to.normalized()
	m.state = "act"
	act = {"i": i, "t": 0.0, "hand": hand_of(gait()["trueBack"], m.face, m.art), "x": hero.world.x, "y": hero.world.y}
	m._set_list(a["clip"], true)
	var named: String = str(a["id"]).replace(":", "_")
	m.mgr.used[named] = m.mgr.used.get(named, 0) + 1
	# (a silent boss's act: the sound of what he does, sound_families.ts ACT_SOUND; else its attack, by its family: game.ts atkSound)
	if own_sound(m, a["id"]):
		pass
	elif ACT_SOUND.has(a["id"]):
		m.mgr.voice(ACT_SOUND[a["id"]], 0.3, linear_to_db(0.9))
	elif Stags0.his_wolf(m):
		Stags0.bite(m)
	# (one with a voice of its own for each moment of its moves: mistwolf.gd HEARD, painted anew)
	elif has_method("struck_voice") and call("own_voice", m):
		pass
	elif has_method("hushed") and call("hushed", m):
		# (one with sounds of his own: act1/chief_anew_fight.gd)
		pass
	elif ATK.has(m.kind) and not (m.kind == "stag" and Stags0.STAG_ANEW) and not (m.kind == "moth" and preload("res://scripts/anew.gd").on("moth")):
		# (the Moth anew is silent but for her wings: the wind of each blow is its own sound, act3/moth.gd)
		m.mgr.voice(ATK[m.kind], 0.25, linear_to_db(0.9 if m.boss else 0.6))
	# (BY HIS PROFILE: his move's clock, and its pictures, run `rate` times as fast; his start may set a rate of its own over it)
	var fr := float(fear_a(m, a, "rate"))
	if fr != 1.0:
		act["rate"] = fr
	start(m, a, hero)
	# (THE BOSSES CALL OUT THEIR BIG MOVES: bosses.ts startAct, bossCall; the Unfinished's and the Cantor's scripts keep their own)
	if not get_script().get_script_constant_map().has("CALLS"):
		m.call_out(str(a["id"]), i == 0)


## stepAct: its clock runs (chilled, slower until its blow), its pictures by it, and what it does at each moment is done.
func _step_act(m, A: Array, dt: float, hero) -> void:
	var a: Dictionary = A[act["i"]]
	var t0: float = act["t"]
	# (`rate`: an act made quicker, the Troll Chieftain's in his rage: act.rate)
	act["t"] = minf(float(a["long"]), t0 + dt * float(act.get("rate", 1.0)) * (m.wind_chill() if t0 < float(a["hit"]) else 1.0))
	var t1: float = act["t"]
	m._anim_t = act_clock(a, t1)
	var was = act
	# (BY HIS PROFILE: which move's blow it is, for its own blow multiplier, `<kind>.<move>.hit`: hero.gd _boss_own)
	m.fear_move = fear_id(a)
	acting(m, a, t0, t1, dt, hero)
	m.fear_move = ""
	# (the act itself may have ended it)
	if m.dead or act == null or not is_same(act, was):
		return
	if t1 >= float(a["long"]):
		_end(m, a, hero)


## actClock (game/bosses.ts): where in its pictures an act `t` seconds in is, its `loop` ({at, span, extra}) played round and round
## (the ladies' glides, a whirl held).
static func act_clock(a: Dictionary, t: float) -> float:
	var L = a.get("loop")
	if L == null or t < float(L["at"]) + float(L["span"]):
		return t
	if t < float(L["at"]) + float(L["span"]) + float(L["extra"]):
		return float(L["at"]) + fmod(t - float(L["at"]), float(L["span"]))
	return t - float(L["extra"])


## endAct: it stands as its pictures leave it, and waits its moment (Swift: shorter).
func _end(m, a: Dictionary, hero) -> void:
	var swift: float = 1.0 - 0.3 * m.word_share("swift")
	var i: int = act["i"]
	m.state = "chase"
	act = null
	_to("stand")
	m._cd = float(fear_a(m, a, "after")) * swift * randf_range(0.9, 1.15)
	if float(fear_a(m, a, "cooldown")) > 0.0:
		cds[i] = float(fear_a(m, a, "cooldown")) * swift
	m._set_list("idle", true)
	end(m, a, hero)
	# (BY HIS PROFILE: a move chained on at once as this one ends, `chain`, if it is ready, the hero in its reach and his sight)
	var ch := str(fear_a(m, a, "chain"))
	if ch == "" or m.dead or act != null or not hero.alive:
		return
	var A := acts()
	for j in A.size():
		if fear_id(A[j]) != ch or cds[j] > 0.0:
			continue
		var dist: float = hero.world.distance_to(m.world)
		if dist < float(fear_a(m, A[j], "near")) or dist > float(fear_a(m, A[j], "far")) or not m.sees_hero(hero):
			return
		if can(m, A[j], dist, true):
			start_act(m, A, j, hero)
		return


# --- BY HIS PROFILE (boss_fear.gd; docs/gameplay/bosses_and_barrier.md part h): a boss kind's levers, read from his FEAR entry
# while BOSS_FEAR and his own switch are on (Fear.has), else his act's own. Each move is named in his entry by its id without his
# kind's prefix ("stag:gore" is "gore"): `--fear=stag.gore.rate=1.5`. ---

const Fear := preload("res://scripts/boss_fear.gd")


## A move's name in his FEAR entry: its id without his kind's prefix.
static func fear_id(a: Dictionary) -> String:
	var id := str(a["id"])
	var c := id.find(":")
	return id.substr(c + 1) if c >= 0 else id


## A number of move `a`'s ("rate", "after", "cooldown", "first", "near", "far", "chain"): his entry's, his switch on; else its own.
func fear_a(m, a: Dictionary, key: String):
	var dflt = a.get(key, 1.0 if key == "rate" else ("" if key == "chain" else 0.0))
	if not Fear.has(str(m.kind)):
		return dflt
	return Fear.move(str(m.kind), fear_id(a), key, dflt)


## A number of his own (his entry's, his switch on), else `dflt`.
static func fear_k(m, key: String, dflt):
	if not Fear.has(str(m.kind)):
		return dflt
	return Fear.val(str(m.kind), key, dflt)


## render/figure.ts gaitFrame, for one making no act: struck, it reels as its picture has it, from the blow; else its setting
## off, its walk or its stopping by the gait's clock; else its stand.
func _show(m) -> void:
	if m.state == "act":
		return
	if m.art.has("reel") and _struck < m.art.length("reel"):
		m._set_list("reel")
		m._anim_t = _struck
		return
	var list := "idle"
	if mode == "walk":
		list = "walk"
	elif (mode == "setOff" or mode == "halt") and m.art.has(mode):
		list = mode
	m._set_list(list)
	m._anim_t = gt


# --- what they share (game/facing.ts, game/bosses.ts) ---

## handOf: 1 if its left in its picture is the world's left of the way it faces, -1 if its right is. `true_back`: its pictures
## from behind are painted as the camera truly sees it; the others' are painted turned over.
## (LEFT AND RIGHT: which hand figure `art` is drawn with, facings.gd `hand`)
static func hand_of(true_back: bool, f: Vector2, art = null) -> int:
	return Facings.hand(art, f, true_back)


## beside: a point `fwd` tiles before a figure at `at` facing `f` and `left` tiles to the left it is drawn with.
static func beside(at: Vector2, f: Vector2, hand: int, fwd: float, left: float) -> Vector2:
	return Vector2(at.x + f.x * fwd + f.y * hand * left, at.y + f.y * fwd - f.x * hand * left)


## fromFigure: where `p` is from a figure at `at` facing `f`: (tiles before it, tiles to the left it is drawn with).
static func from_figure(at: Vector2, f: Vector2, hand: int, p: Vector2) -> Vector2:
	var d := p - at
	return Vector2(d.x * f.x + d.y * f.y, (d.x * f.y - d.y * f.x) * hand)


## Whether the moment `when` falls in this step, from `t0` to `t1` (the rules' `at`).
static func crossed(t0: float, t1: float, when: float) -> bool:
	return t0 < when and t1 >= when


static func clamp01(v: float) -> float:
	return clampf(v, 0.0, 1.0)


static func smooth(v: float) -> float:
	var k := clamp01(v)
	return k * k * (3.0 - 2.0 * k)


## rel: where the hero is from it as it acts (tiles before it, and to the left it is drawn with).
func rel(m, hero) -> Vector2:
	return from_figure(m.world, m.face, act["hand"] if act != null else 1, hero.world)


## blow: what one of its blows does to the hero, `mult` times its blow, with its words (hurtHero(roll, monsterElement(m),
## m.words, m)); with TWIN on it, it comes again a moment after (monster.gd twice_act); `again` false for a blow that comes
## again and again of itself (the Devil's twister scouring him at its foot, the Rat King's swarm biting).
func blow(m, hero, mult: float, again := true) -> void:
	if hero.alive:
		m.harm_hero(hero, m._roll() * mult)
		if again:
			m.twice_act(hero, mult)


## Whether the hero can be struck now (the game not over; not unhurtable; not in the air of his lunge: h.move).
static func open_to(hero) -> bool:
	return hero.alive and hero._invuln <= 0.0 and hero._act != "lunge"


## The same, asked last of all, where a blow has found him: only his roll saved him, and he has rolled through it (hero.gd rolled_through).
static func finds(hero) -> bool:
	if open_to(hero):
		return true
	if hero.alive:
		hero.rolled_through("act")
	return false


## knockHero: a blow from `from` knocks the hero back `share` of a heavy blow's step (walls stop him).
static func knock(hero, from: Vector2, share: float) -> void:
	var way: Vector2 = hero.world - from
	hero.knock(way.normalized() if way.length() >= 0.01 else -hero.face, HEAVY_KNOCK * share)


## game.ts slide, for it: the step along x kept if its body (no bigger than 0.42 round) is clear there, then the step along y;
## `fly`: over the open grid (floor or pit), as what flies goes.
static func slide(m, step: Vector2, r := 0.42, fly := false) -> void:
	var rr := minf(m.r, r)
	var was: Vector2 = m.world
	if m.mgr.clear(m.world.x + step.x, m.world.y, rr, fly):
		m.world.x += step.x
	if m.mgr.clear(m.world.x, m.world.y + step.y, rr, fly):
		m.world.y += step.y
	if m.world == was:
		# (it may stand in a solid, every step out of it refused: free_place.gd)
		m.world = preload("res://scripts/free_place.gd").loose(m, step.length(), rr, fly)


## game.ts isOpen: open ground, and not the wall half of a tile cut corner to corner.
static func is_open(m, p: Vector2) -> bool:
	return m.mgr.map.open_at(floori(p.x), floori(p.y)) and not m.mgr.map.in_wall(p.x, p.y)


## A sound of the game's, as loud as the game plays it (g.sfx: 1, full).
static func sound(m, name: String, vol: float) -> void:
	m.mgr.sfx.play(name, linear_to_db(vol))


## A word over the hero, rising and gone (game.ts emit 'text': "Grabbed", "Poisoned").
static func word(m, hero, text: String, color: Color) -> void:
	if preload("res://scripts/bare_film.gd").ON:
		return
	var w := Chained.Word.new()
	w.text = text
	w.color = color
	w.position = Iso.to_screen(hero.world.x, hero.world.y)
	m.mgr.stands.add_child(w)


## BossRules.peril: a mark of its kind's on the floor at `p`, named `name` (perils.gd "a1"; marks.gd steps and draws it), with
## the words of its blow as it was made (el, words, half); `more` its own numbers (t, hit, dur, dmg, a, b, c, d, el, ...).
func peril(m, name: String, p: Vector2, more := {}) -> Dictionary:
	var q := {"kind": "a1", "a1": name, "x": p.x, "y": p.y, "fx": m.face.x, "fy": m.face.y, "t": 0.0, "hit": 0.0, "dur": 1.0, "dmg": 0.0,
		"done": 0, "a": 0.0, "b": 0.0, "c": 0.0, "d": 0.0, "hand": act["hand"] if act != null else 1, "src": m, "by": m.blow(), "fig": m.art}
	q.merge(more, true)
	m.mgr.perils.list.append(q)
	return q


## THE CHANTER'S WARD (chanter.ts wardOf, index.ts act1Ward; game.ts damageMonster): how much less harm `m` takes now from the
## chanters round it, the strongest of them: while a chanter lives and is awake, each of the cult's other kinds within 4.5
## tiles of it takes 40% less harm from everything (not another chanter, nor itself). The harm `dmg` as it is warded: a whole
## number, 1 at least (game.ts `Math.max(1, Math.round(dmg * (1 - ward)))`).
static func warded(mgr, m, dmg: float) -> float:
	if mgr == null or not WARD["kinds"].has(m.kind) or m.dead:
		return dmg
	var best := 0.0
	for o in mgr.list:
		if not is_instance_valid(o) or o == m or o.dead or o.kind != "chanter" or o.state == "sleep":
			continue
		if o.world.distance_to(m.world) <= float(WARD["r"]):
			best = maxf(best, float(WARD["share"]))
	return maxf(1.0, floorf(dmg * (1.0 - best) + 0.5)) if best > 0.0 else dmg


## Whether `m` is away from what stands on the ground (game.ts updateMonsters `away`): up in the air, or out of reach under
## the lip: it neither jostles nor is jostled, nor is held off the hero.
static func away(m) -> bool:
	return m.h2 != null and m.h2.has_method("aloft") and (m.h2.aloft(m) or not m.h2.reachable(m))
