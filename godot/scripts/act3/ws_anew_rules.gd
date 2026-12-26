## THE WARPED WORDSMITH ANEW, HIS RULES (behind wsboss_anew.gd WSBOSS_ANEW, off; read by wsboss.gd and ws_marks.gd, which without it are as they were). THE FLOW IS TODAY'S: in the
## saddle one word makes one attack, the boar's own moves between; at half his life the boar dies; on foot two words, his and his shade's, make a meld, and the meld the attack.
##   1. WHAT A WORD MAKES DOES NOT CARE WHOM IT HITS: the hammer's third blow, a burning stone, the storm's ball (it strikes at whoever is nearer), the thorns, the ice (the boar slides
##      on it past you). Led onto him or his boar it hurts HIM, and he reels TURNED.secs (`turned`). At most once a word.
##   2. THE MELD CAN BE STRUCK while the two words hang (MELD.hold): struck much harder than this hero strikes as a rule (three quick blows, or one great one), it goes off in his own hands: down BROKEN.secs, his shade blown apart. The next
##      comes quicker and is held up out of reach: never twice running.
##   3. A MOVE CAN HIT: he turns with the hero until LOCK (seconds into the move), what is thrown is thrown ahead of the way the hero runs (`ahead`).
extends RefCounted

const AN := preload("res://scripts/act3/wsboss_anew.gd")

## (as long as src/art/wsboss_anew_moves.ts MELD_N)
## THE FORGE (ws_anew_forge.gd): his word springs up; his shade's fist closes on the other; three blows (`hits`, how hard each: `force`), at the third they are one (`one`); it turns over his staff; the staff swung
## round (`swing`: drawn back, let go) and slammed down. What can be struck out of his hands can be till the third blow, best between two (`soft`: so long after a blow a hero's own counts for less).
const MELD := {"write": [0.04, 0.35], "its": [0.32, 0.7], "hold": [0.7, 1.6], "hits": [31.0 / 30.0, 40.0 / 30.0, 48.0 / 30.0], "force": [0.8, 0.95, 1.3], "one": 48.0 / 30.0, "swing": [1.94, 64.0 / 30.0], "slam": 66.0 / 30.0, "long": 97.0 / 30.0,
	"soft": 0.1, "less": 0.6, "more": 1.2, "low": 0.25}
## (his end as long as it is painted, src/art/wsboss_anew_moves.ts END: struck; the runes run up out of him; his shade drawn in; crushed; dark; the burst; the signs out one by one; the staff falls last)
const DEATH := {"struck": 0.3, "over": [0.3, 2.2], "shade": [1.35, 2.45], "implode": [2.45, 2.72], "dark": [2.6, 3.1], "burst": 3.1, "runes": 150, "staff": 4.85, "long": 5.9}
const ART := {"MELD": MELD, "DEATH": DEATH}
const TURNED := {"secs": 2.0, "life": 0.03}
const BROKEN := {"secs": 2.5, "life": 0.03, "share": 1.7, "least": 0.0105, "most": 0.03, "quick": 1.35}
## (until when he turns with the hero, seconds into each move; his melds till a third of a second before the slam)
const LOCK := {"charge": 0.96, "gore": 0.62, "stomp": 0.5, "frost": 0.78, "meld": 1.87}
const TURN := 5.2
## The hammer: how much quicker it follows for the third blow, and how near him the first two may come (he pulls them off himself).
const HAMMER := {"lag": 2.1, "third": 5.0, "lock": 0.2, "off": 2.5, "near": 1.9}
## The stones: how many are thrown at the hero, how long before they land they are, how near him one must land to strike him.
const STONES := {"aimed": 6, "lead": 0.68, "near": 1.9}
## The storm's ball: pushed off from his hand, harmless so long; how fast; each strike shown so long before it falls, as far round; how often; how near him it takes him for the nearer.
const BALL := {"from": 1.7, "calm": 0.9, "pace": 2.15, "mark": 0.42, "zap": 0.95, "every": 0.85, "near": 2.0}
const THORN := 1.05
## Wildfire: how near a spot catches him as it lights, how near the whole of it as it goes up, and how near the ways between its places then.
const WILD := {"spot": 0.85, "whole": 1.3, "way": 0.75}
## So much harder than today everything of his strikes (his heaviest single blow about a third of a hero).
const HARM := 1.15
## So long his ice lies: long enough for the boar to come over it.
const ICE_LIES := 8.5
## His charge strikes as far to either side of its middle; a thorn shuts on what comes so near it (the first of them thrown where the hero runs to).
const WIDE := 1.6
const GORE_HALF := 1.05
const SNAP := 1.05
## Eruption: the splits (degrees off his way to the hero); the second lot shows `again` seconds after the slam, at where the hero runs to by then, and blows `after` the first; each split's vents, tiles from him.
## (as many vents to a split as lie before the curb, five till 25 December: who keeps far off stands on it too)
const ERUPT := {"fans": [-36.0, 0.0, 36.0], "again": 0.7, "after": 0.95, "from": 1.0, "step": 1.05, "vents": 13, "blow": 0.62, "every": 0.17}
## The boar's stomp from afar: its three rings roll out this much further than where the hero stands, never less far than today's and never further than so many tiles.
const STOMP_FAR := {"past": 0.5, "most": 7.6}
## Contagion spreads so much quicker (its steps shorter).
const SICK := 0.78
## THE STORM: seven strikes in seven places. When each begins to show and how long it shows (seconds from the slam), and where: "him" goes with the hero and falls where he stands, "way" where he is running to,
## "wild" anywhere, "feet" right before the smith himself, the last and greatest. Two pairs overlap: he has to choose a way. No place is struck twice (`apart` tiles between any two). A beat after each the clap.
const STORM := {"strikes": [[0.75, 0.95, "him"], [1.95, 0.9, "him"], [3.1, 0.95, "way"], [3.75, 0.95, "way"], [5.0, 0.9, "wild"], [5.4, 1.0, "wild"], [6.75, 1.2, "feet"]], "apart": 1.5, "clap": 0.24}
## (what comes of a meld lasts so much longer than today's: the next waits for it)
const MORE := {"eruption": 1.5}

## ONE WORD, OR ONE MELD, TAKES NO MORE THAN THIS OF A HERO, though he stands still in all of it (Flame and Hailstorm took more than a whole life). Each blow takes at most two thirds of what is left of
## it, what it sets burning in him counted with it; a word is over once nothing of it has struck him for `after` seconds. No single blow, no time and no reach is changed by it.
const MOST := {"share": 0.85, "after": 4.0}
const WORD_OF := {"meteor": "flame", "crater": "power", "ice": "frost", "orb": "lightning", "trap": "poison"}

## (no single blow takes more than this of a hero whole, whoever he is and whatever the roll: anew.gd MOST, as in every new fight, said here too for the checks, which had reckoned a blow already cut down to it up again to the top of its roll)
const ONE_BLOW := 0.29
## HE RESTS LESS THAN TODAY'S, before anybody: his pauses so much shorter, winded and spent so long (s).
const REST := {"pause": 0.6, "winded": 2.5, "spent": 2.2}
## WHO KEEPS FAR OFF GETS NO LONGER REST THAN WHO STANDS UNDER HIS BLOWS (those need his pauses to come back in; one who shoots on through them does not): `from` so many tiles, in the mean of the last two
## seconds, his pauses are so much shorter (`pause`), and winded or spent he stands so long (s).
const AFAR := {"from": 4.6, "pause": 0.25, "winded": 1.4, "spent": 1.1}

static var _took := {}
static var _acts: Array = []


static func on() -> bool:
	return AN.WSBOSS_ANEW


## His acts, the meld as long as it is painted.
static func acts(L: Array) -> Array:
	if _acts.is_empty():
		_acts = L.duplicate(true)
		for a in _acts:
			if a["id"] in ["wsboss:charge", "wsboss:gore"]:
				a["dmg"] = float(a["dmg"]) * HARM
			if a["id"] == "wsboss:meld":
				a["long"] = MELD["long"]
				a["hit"] = MELD["slam"]
			if a["id"] == "wsboss:death":
				a["long"] = DEATH["long"]
	return _acts


## Where the hero will be in `secs`, going on as he goes now (no further than a tile and a half off).
static func ahead(w, hero, secs: float) -> Vector2:
	var v: Vector2 = w.a1.get("hv", Vector2.ZERO)
	return hero.world + (v * secs).limit_length(1.5)


## One lot of splits out of `at`, the middle one the way `f`; `w` 0 the first, 1 the second, which is aimed anew when the first is about to blow and stands where the hero stepped to.
static func vents(at: Vector2, f: Vector2, w: int) -> Array:
	var out := []
	var fan := 3 * w
	for a in ERUPT["fans"]:
		for j in int(ERUPT["vents"]):
			var q: Vector2 = at + f.rotated(deg_to_rad(float(a))) * (float(ERUPT["from"]) + float(ERUPT["step"]) * j)
			out.append({"x": q.x, "y": q.y, "t": float(ERUPT["blow"]) + float(ERUPT["every"]) * j + float(ERUPT["after"]) * w, "k": fan * 10.0 + j})
		fan += 1
	return out.filter(func(v): return preload("res://scripts/act3/wsboss.gd").on_arena(v["x"], v["y"], 0.4))


## The storm's strikes, not yet placed: each finds its place as it begins to show (`strike_at`).
static func storm(m) -> Array:
	var out := []
	for s in STORM["strikes"]:
		out.append({"x": m.world.x, "y": m.world.y, "t": float(s[0]), "r": float(s[1]), "k": out.size(), "aim": str(s[2])})
	return out


## Where strike `s` of `L` goes now. Till a quarter of a second before it falls it goes with him, or with where he runs; never onto a place that is struck already.
static func strike_at(s: Dictionary, L: Array, m, hero) -> void:
	var q := Vector2(s["x"], s["y"])
	var new := not s.has("on")
	s["on"] = 1
	match str(s["aim"]):
		"him":
			q = hero.world
		"way":
			# (he stands: to one side of him, then to the other; he runs: before him)
			var run: Vector2 = m.h2.a1.get("hv", Vector2.ZERO)
			var side := Vector2.from_angle(float(int(s["k"]) % 2) * PI + 0.7) * 1.5
			q = hero.world + ((run * 0.85).limit_length(2.6) if run.length() > 1.0 else side)
		"wild":
			if not new:
				return
			for i in 40:
				q = Vector2(12, 12) + Vector2.from_angle(TAU * randf()) * sqrt(randf()) * 6.6
				if q.distance_to(m.world) > 2.4 and L.all(func(o): return is_same(o, s) or not o.has("on") or q.distance_to(Vector2(o["x"], o["y"])) > 2.4):
					break
		"feet":
			if not new:
				return
			var f: Vector2 = hero.world - m.world
			q = m.world + (f.normalized() if f.length() > 0.1 else m.face) * 1.7
	for i in 3:
		for o in L:
			var d := q - Vector2(o["x"], o["y"])
			if o.has("on") and not is_same(o, s) and d.length() < float(STORM["apart"]):
				q = Vector2(o["x"], o["y"]) + (d.normalized() if d.length() > 0.05 else Vector2.from_angle(2.4 * float(s["k"]))) * float(STORM["apart"])
	q = Vector2(12, 12) + (q - Vector2(12, 12)).limit_length(7.3)
	s["x"] = q.x
	s["y"] = q.y


## Which way the rot is laid from `at`, about the way `f`, so that it runs under `q`: turned by as little as it takes, never more than 36 degrees.
static func finger(at: Vector2, f: Vector2, q: Vector2) -> Vector2:
	var WM := load("res://scripts/act3/ws_marks.gd")
	var heave := float(preload("res://scripts/act3/wsboss.gd").A("BLIGHT")["heave"])
	for i in 13:
		for s in [1.0, -1.0]:
			var g := f.rotated(deg_to_rad(3.0 * i * s))
			var p := {"x": at.x, "y": at.y, "fx": g.x, "fy": g.y}
			if WM.blight_reached(p, heave, q.x, q.y):
				return g
	return f


## Whether the hero keeps far off him.
static func afar(w) -> bool:
	return on() and float(w.a1.get("off", 0.0)) >= float(AFAR["from"])


## How long he rests: "pause" times today's; "winded", "spent" in seconds.
static func rest(w, what: String) -> float:
	return float((AFAR if afar(w) else REST)[what]) if on() else 1.0


## Each step, whatever he does (wsboss.gd tick): how the hero runs; blows on the meld he holds. True: it is broken.
static func tick(w, m, dt: float, hero) -> bool:
	var A: Dictionary = w.a1
	var was: Vector2 = A.get("hw", hero.world)
	A["hw"] = hero.world
	if dt > 0.0:
		var v: Vector2 = (hero.world - was) / dt
		# (thrown, or set down elsewhere, is not running)
		A["hv"] = (A.get("hv", Vector2.ZERO) as Vector2).lerp(v if v.length() < 9.0 else Vector2.ZERO, minf(1.0, dt * 9.0))
	A["off"] = lerpf(float(A.get("off", 3.0)), hero.world.distance_to(m.world), minf(1.0, dt / 2.0))
	var had := float(A.get("lifeWas", m.life))
	A["lifeWas"] = m.life
	# (how hard this hero strikes him as a rule, a share of his life a second: what is struck out of his hands is struck harder than that)
	var lost: float = clampf((had - m.life) / m.max_life, 0.0, 0.03)
	A["hard"] = lerpf(float(A.get("hard", 0.009)), lost / maxf(dt, 0.001), minf(1.0, dt / 12.0))
	if w.act == null or w._id() != "wsboss:meld":
		return false
	var t := float(w.act["t"])
	if int(A.get("high", 0)) != 0 or t < float(MELD["hold"][0]) or t > float(MELD["hold"][1]):
		return false
	# (between two blows his grip is loosest)
	var hard := false
	for h in MELD["hits"]:
		hard = hard or (t >= float(h) - 0.04 and t < float(h) + float(MELD["soft"]))
	w.act["lost"] = float(w.act.get("lost", 0.0)) + lost * float(MELD["less"] if hard else MELD["more"])
	if lost > 0.0:
		w.act["struckAt"] = t
	if OS.has_environment("WS_BLOWS") and lost > 0.0:
		print("WSBLOW %.2f %.4f of %.4f" % [t, w.act["lost"], clampf(float(A["hard"]) * float(BROKEN["share"]), float(BROKEN["least"]), float(BROKEN["most"]))])
	if float(w.act["lost"]) < clampf(float(A["hard"]) * float(BROKEN["share"]), float(BROKEN["least"]), float(BROKEN["most"])):
		return false
	broken(w, m, hero)
	return true


## THE MELD GOES OFF IN HIS OWN HANDS.
static func broken(w, m, hero) -> void:
	var A: Dictionary = w.a1
	# (the half-forged thing flies apart where he held it)
	var held: Vector2 = load("res://scripts/act3/ws_anew_forge.gd").his(m, float(w.act["t"])) - load("res://scripts/act3/ws_anew_kit.gd").at(m.world) if w.act != null else Vector2(0, -34)
	A["highNext"] = 1
	A["quick"] = 1
	A["spentNext"] = 0
	A["brokenAt"] = float(A.get("clock", 0.0))
	A["brokeN"] = int(A.get("brokeN", 0)) + 1
	w.peril(m, "wsboss:burst", m.world, {"dur": 0.9, "fx": m.face.x, "fy": m.face.y, "meld": w.meld_of(), "held": held})
	_lose(m, float(BROKEN["life"]))
	# (every sound of the forge and both their voices stop; both words burst)
	load("res://scripts/act3/ws_anew_sounds.gd").forge_stops(m)
	w.sound(m, "wsg_broken", 1.0)
	preload("res://scripts/boss_voices.gd").cry(m, "hurt")
	hero.kick(8.0)
	w.start_act(m, w.acts(), w.ix("spent"), hero)
	w.act["until"] = float(BROKEN["secs"])
	w.act["down"] = 1


## His own word has him: he is hurt and reels (in the saddle; not as the boar dies). `word` whose doing.
static func turned(w, m, hero, word: String) -> bool:
	var A: Dictionary = w.a1
	if not on() or m == null or not is_instance_valid(m) or m.dead or not w.in_saddle() or w._id() == "wsboss:fall" or int(A.get("fallDue", 0)) != 0:
		return false
	var now := float(A.get("clock", 0.0))
	if OS.has_environment("WS_BLOWS"):
		print("WSTURN %s now %.1f, last %.1f" % [word, now, float(A.get("turnedAt", -99.0))])
	if now < float(A.get("turnedAt", -99.0)) + 5.0:
		return false
	A["turnedAt"] = now
	A["turnedN"] = int(A.get("turnedN", 0)) + 1
	(A.get_or_add("turnedBy", []) as Array).append(word)
	A["runs"] = 0
	A["wheel"] = 0
	A["windNext"] = 0
	A["fx"] = m.face.x
	A["fy"] = m.face.y
	w.sound(m, "wsn_turned", 1.0)
	preload("res://scripts/boss_voices.gd").cry(m, "hurt")
	hero.kick(6.0)
	_lose(m, float(TURNED["life"]))
	if m.dead:
		return true
	w.start_act(m, w.acts(), w.ix("winded"), hero)
	w.act["until"] = float(TURNED["secs"])
	w.act["turned"] = word
	return true


static func _lose(m, share: float) -> void:
	m._take(m.max_life * share, "phys", true, true, [], false, false)


## He turns with the hero until the move is locked: true, still turning.
static func turns(w, m, hero, id: String, t1: float, dt: float) -> bool:
	if not LOCK.has(id) or t1 > float(LOCK[id]):
		return false
	var to: Vector2 = ahead(w, hero, 0.22) - m.world
	if to.length() < 0.05:
		return true
	var d: float = wrapf(to.angle() - m.face.angle(), -PI, PI)
	m.face = m.face.rotated(clampf(d, -TURN * dt, TURN * dt))
	w.a1["fx"] = m.face.x
	w.a1["fy"] = m.face.y
	return true


## How far he can run from `at` the way `f`: to the far side of the floor, though he stands by its wall (today's stops at once there).
static func room(at: Vector2, f: Vector2, wall: float) -> float:
	var P: Dictionary = preload("res://scripts/act3/wsboss.gd").place()
	var r := float(P["floor"]) - wall
	var d := at - Vector2(float(P["cx"]), float(P["cy"]))
	var b := d.dot(f)
	var q := b * b - d.length_squared() + r * r
	return maxf(0.0, sqrt(q) - b) if q > 0.0 else 0.0


## Whether `q` is on the ice one of his Frosts has left (its fan, as far as it has run).
static func on_ice(m, q: Vector2) -> bool:
	var W = m.h2
	var F: Dictionary = W.A("FROST")
	for p in m.mgr.perils.list:
		if p.get("kind") != "a1" or str(p["a1"]) != "wsboss:ice" or float(p["t"]) > float(p["dur"]) - 0.7 or float(p["t"]) < float(F["hit"]) + 0.6:
			continue
		var r: Vector2 = W.rel_of(p["x"], p["y"], p["fx"], p["fy"], q.x, q.y)
		if r.x > 0.2 and r.x < 0.6 + (float(F["steps"]) - 1.0) * float(F["step"]) + 0.4 and absf(atan2(r.y, r.x)) <= deg_to_rad(float(F["fan"]) / 2.0 + 4.0):
			return true
	return false


## How much of `mult` one more blow of this word may still have.
static func room_left(hero, p: Dictionary, mult: float) -> float:
	var word := _word(p)
	var w: Dictionary = _took.get(word, {})
	if word == "" or w.is_empty() or int(w["who"]) != hero.get_instance_id() or hero.unhurt:
		return mult
	if _now() - float(w["at"]) > float(MOST["after"]):
		_took.erase(word)
		return mult
	# (what of it reaches him and takes nothing any more is still the same word)
	w["at"] = _now()
	var room: float = float(MOST["share"]) * (hero.max_life + hero.max_barrier) - float(w["sum"])
	var each: float = maxf(float(w["per"]), 0.001)
	# (never more than two thirds of what is left: so the last blow still tells, and none is for nothing)
	var may := room * 0.67 / each
	return mult if mult <= may else (may if may > mult * 0.03 else 0.0)


## What still burns and rots in him: it is of the word that lit it, and counted as it is lit.
static func pending(hero) -> float:
	return maxf(0.0, hero.burn_t) * hero.burn_dps + maxf(0.0, hero.poison_t) * hero.poison_dps


## What he has left once that is over: his life, and the shield over it.
static func left_of(hero) -> float:
	return hero.life + hero.barrier - pending(hero)


## (what it took: `lost` for a blow of `mult`, what it set burning in him with it)
static func took(hero, p: Dictionary, lost: float, mult: float) -> void:
	var word := _word(p)
	if word == "" or lost <= 0.0:
		return
	var w: Dictionary = _took.get(word, {"sum": 0.0, "per": 0.0})
	w["sum"] = float(w["sum"]) + lost
	w["per"] = maxf(float(w["per"]), lost / maxf(mult, 0.001))
	w["at"] = _now()
	w["who"] = hero.get_instance_id()
	_took[word] = w
	if OS.has_environment("WS_BLOWS"):
		print("WSTOOK %s %.2f: %.1f, in all %.0f%%, burning %.1f" % [word, _now(), lost, 100.0 * float(w["sum"]) / (hero.max_life + hero.max_barrier), pending(hero)])


static func _word(p: Dictionary) -> String:
	var n := str(p["a1"]).substr(7)
	# (the ring of the slam that makes a meld is of that meld)
	if n == "slamring":
		var m = p.get("src")
		return str(m.h2.meld_of()) if m != null and is_instance_valid(m) and m.h2 != null else ""
	return str(WORD_OF.get(n, n if n in ["eruption", "hailstorm", "thunder", "avalanche", "contagion", "scald", "blight", "fumes", "wildfire", "frostbite"] else ""))


## (the game's own clock: it runs slower and faster with it)
static func _now() -> float:
	return Engine.get_physics_frames() / float(Engine.physics_ticks_per_second)


## A blow of his own body's or the hammer's that is part of a word: struck through here it counts with the rest of that word.
static func strike(m, hero, dmg: float, mark: String) -> void:
	var p := {"a1": "wsboss:" + mark, "src": m}
	var k := room_left(hero, p, 1.0) if on() else 1.0
	if k <= 0.0:
		return
	var had := left_of(hero)
	m.harm_hero(hero, dmg * k)
	if on():
		took(hero, p, had - left_of(hero), k)
