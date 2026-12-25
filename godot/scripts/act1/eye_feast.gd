## THE DROWNED EYE: HE EATS THE FLOOR (floor 10; the switch EYE_FIGHT, off: `--eyefight=1`, and floor 10 painted anew with it). His fight's rules; what the
## game does of them is eye_feast_boss.gd, what is seen eye_feast_draw.gd. Places are of his stone, as colossus_fight.gd's: u along it 0 to 17, v from its far
## edge by the water, 0, to its near one, 11.
##   HE IS UNDER THE WATER. The light that swims there is he: it goes round the stone, stops, and there he comes.
##   ACT ONE, till 62 in a hundred. THE ARM, half of all he does: up out of the water, over, and down across the whole stone; it lies there and can be struck.
##     THE BITE: his light goes in under the stone, the paving hops; he comes up through it, and that piece is gone. Then the water he throws runs out over
##     what is left. HE SPITS what he does not like: a wagon, a ram, a mast; it lies where it fell. THE EYE on its tongue looks, strikes, and sticks.
##     THE JAWS JAM: a wreck lies where he bites: five seconds, his mouth open, the eye bare.
##   (He no longer drinks the swamp dry, the owner, 25 December 2026: "It’s a very cool visual, but honesty unnecessary". What is left of it below, `_drink`, is never
##   begun. In its place, as his second half begins, comes HIS PINK LASER: it follows the hero for a few seconds; who keeps running is safe.)
##   ACT TWO, till 30: besides, his arm sweeps on after it has fallen; and BOTH ARMS RAKE all that lies on the stone into his open mouth: a wreck jams it.
##     (Where the cult's obelisks stand they burn now, and he is warded but in his own mouth; an arm of his that falls across one breaks it.)
##   ACT THREE: all of the stone but an island goes down; he closes over it. HIS STOMACH (eye_belly.gd): what one stands on is what he ate. There the eye bursts.
## Three bites at most, each at one of five places (feast.json `bites`): never beside an obelisk, and no three cut the stone in two.
extends RefCounted

const F := preload("res://scripts/act1/colossus_fight.gd")
const Belly := preload("res://scripts/act1/eye_belly.gd")
const Stone := preload("res://scripts/act1/eye_stone.gd")
const D := "res://assets/eye_feast/"

static var EYE_FIGHT := false

## (his shares of life: his second half begins at the first, he closes over the hero at the second)
const HALF := 0.62
const CLOSES := 0.3
const MOST_BITES := 3
const HERO_R := 0.3

const ARM := {"up": 0.6, "hit": 0.88, "lie": 1.45, "pull": 0.6, "wide": 0.8, "long": 13.5, "sweep": 0.95, "turn": 0.62}
const BITE := {"set": 0.7, "pull": 4.4, "warn": 0.9, "hit": 0.2, "gone": 0.24, "surge": 0.98, "long": 1.16, "run": 8.4, "fast": 10.0}
const JAM := {"come": 0.25, "stay": 5.0, "cracks": 0.95, "long": 0.35}
const SPIT := {"rise": 0.5, "chew": 0.85, "split": 0.45, "throw": 0.42, "fly": 0.64, "skid": 0.5, "r": 1.75, "end": 0.5}
const EYE := {"rise": 0.5, "split": 0.45, "climb": 0.45, "sway": 0.85, "aim": 0.38, "strike": 0.13, "r": 1.35, "stuck": 1.7, "back": 0.4}
## HIS PINK LASER (the owner, 25 December 2026: "I'd like some pink eye lasers tho"; "A big laser that follows you.  Keep running to stay safe"; "Last a few seconds"). He comes up and looks as
## before his eye strikes; `load`: his light turns pink and is drawn into his eye, a thin line shows where it will begin (it holds still for the last `set`); `burn`: it follows the hero over the
## stone, slower than he runs (from `slow` to `fast` tiles a second; he 4.6), and burns who is within `r`; then the eye falls on the stone, spent, and lies there: one strikes it.
const LASER := {"rise": 0.5, "split": 0.45, "climb": 0.45, "load": 1.2, "set": 0.4, "burn": 3.6, "slow": 3.2, "fast": 4.1, "r": 0.8, "tick": 0.36, "fall": 0.44, "lies": 1.5, "back": 0.4}
## (he comes up to it behind one end of the stone, by its far corner: tiles, the left end)
const RAKES_AT := Vector2(-5.8, 0.5)
const RAKE := {"rise": 0.5, "reach": 0.75, "next": 0.13, "holds": 0.2, "sweep": 1.55, "lag": 0.42, "shut": 0.36, "rest": 1.1, "deep": 2.7, "drag": 4.2}
static var DRINK := {"split": 0.9, "sink": 2.3, "lie": 5.2, "back": 6.3, "cross": 1.6, "gap": 0.9, "first": 5.85, "second": 6.25, "long": 9.3, "pull": 1.5}
const CLOSE := {"shake": 1.35, "fall": 0.7, "rise": 0.55, "shut": 1.55, "black": 0.35}
const DIVE := 0.42
## Before he comes up out of the water it swells over him for so long. It is taken from his rest: the fight keeps its measure (`start`: his move's clock begins before 0).
const HILL := 0.36
const SWELLS := ["spit", "eye", "laser", "rake", "drink"]
const SWIM := 15.0
## How hard each strikes, times his own blow; and what is left of it for one it has struck a moment ago (eye_feast_boss.gd).
const HURTS := {"arm": 1.0, "sweep": 0.85, "bite": 2.1, "surge": 0.6, "wreck": 1.3, "eye": 1.35, "rake": 0.9, "jaws": 1.9, "wave": 1.5, "wavelow": 0.8, "clench": 0.7, "beam": 1.5, "laser": 0.5, "gulp": 0.9}
const LEAST_LIFE := {"front": -3.27, "side": 3.05, "sv": 5.4}
## What he does, one after another, in each act; at its end from `again` on. (A move that cannot be made now is passed over.)
const DECK := {1: ["arm", "arm", "spit", "arm", "bite", "arm", "eye", "arm", "spit", "arm", "bite", "arm", "eye", "arm"],
	2: ["laser", "arm", "rake", "arm", "spit", "arm", "bite", "eye", "arm", "laser", "arm", "rake", "arm", "spit", "eye", "arm"]}
const REST := {1: [0.35, 0.6], 2: [0.2, 0.42]}
const GREAT := 14.0

static var man := {}

static func data() -> Dictionary:
	if man.is_empty():
		man = JSON.parse_string(FileAccess.get_file_as_string(D + "feast.json"))
	return man


## Whether his fight is this one: the switch, and floor 10 painted anew under it (its water is what comes up in the holes).
static func on(main) -> bool:
	return EYE_FIGHT and main != null and str(main.get("place")) == "floor10" and preload("res://scripts/places_anew.gd").ON.has(10)


# --- what the game reads of a boss's fight by the old one's names ---
var arms: Array = []
var shovel = null
var eye = null
var body2 = null
var last := false
var shielded := false
var ph := 1
var mode := "idle"
var time := 0.0
var ph_t := 0.0
var wake_t := -1.0
var belly: Belly = null
var carry: Array = []
var siege := false
var waves: Array = []
var rains: Array = []
var pools: Array = []
var crash := {}
var slam_rate := 1.0
var eye_rate := 1.0
var gaze_rate := 1.0

# --- his own ---
## {k: which, t: how long, and its own}; empty: he swims.
var mv := {}
var rest := 0.0
var at_deck := 0
var waits := 0
var last_great := {}
## His light: where it is, how strong, how wide it lies.
var light := Vector2(8.5, -5.0)
var lit := 0.0
var to := Vector2(8.5, -3.6)
var side := 0
## What he has bitten off (places in feast.json `bites`), in order; what lies on the stone: {k, at, t, id}; which wrecks he has eaten.
var bites: Array = []
var wrecks: Array = []
var fed: Array = []
var spat := 0
var isle := {}
var surges: Array = []
var hero_was := Vector2(8.5, 9.0)
var hero_v := Vector2.ZERO
var struck := 0.0
var again := 0.0
## (for the checks and films: moves to come before the deck's; life counted down sooner)
static var plan: Array = []
var _id := 1


func begin() -> Array:
	if mode != "idle":
		return []
	mode = "fight"
	ph = 1
	rest = 1.7
	return [{"t": "phase", "ph": 1}]


static func side_out(s: int) -> float:
	return -1.0 if s < 0 else 1.0


## How far (in half widths) a place is outside a bite: the scallops of his teeth; the water's shader and the painter (src/art/eye_feast.ts) say the same.
static func out_of(b: Dictionary, u: float, v: float) -> float:
	var x := (u - float(b["u"])) / float(b["ru"])
	var y := (v - float(b["v"])) / float(b["rv"])
	var f := (atan2(y, x) / TAU + 0.5) * float(data()["teeth"])
	return Vector2(x, y).length() - 1.0 - float(data()["in"]) * (absf((f - floorf(f)) * 2.0 - 1.0) - 0.5)


static func bite_at(i: int) -> Dictionary:
	return data()["bites"][i]


## Whether a body `r` round may stand there now: on what is left of the stone, not in a wreck.
func holds(p: Vector2, r: float) -> bool:
	if not holds_stone(p, r):
		return false
	if mv.get("k", "") == "drink" and float(mv["t"]) > DRINK["sink"]:
		return true
	for w in wrecks:
		if w["t"] >= SPIT["fly"] and _off_wreck(w, p) < r:
			return false
	return true


func holds_stone(p: Vector2, r: float) -> bool:
	if not Stone.stands(p, r):
		return false
	if mv.get("k", "") == "jam":
		var j := bite_at(mv["site"])
		if out_of(j, p.x, p.y) * minf(float(j["ru"]), float(j["rv"])) < r * 0.5:
			return false
	for i in bites:
		var b := bite_at(i)
		if out_of(b, p.x, p.y) * minf(float(b["ru"]), float(b["rv"])) < r * 0.5 + (0.22 if r > 0.0 and Stone.there != null else 0.0):
			return false
	if not isle.is_empty() and (float(isle["k"]) >= 1.0 or mv.get("k", "") == "close" and float(mv.get("t", 0.0)) > 0.4 and r > 0.0) and -out_of(isle, p.x, p.y) * minf(float(isle["ru"]), float(isle["rv"])) < r * 0.5:
		return false
	return true


static func _off_wreck(w: Dictionary, p: Vector2) -> float:
	var half: float = {"wagon": 0.75, "ram": 1.6, "mast": 2.2}[w["k"]]
	var d: Vector2 = p - (w["at"] as Vector2)
	return Vector2(maxf(0.0, absf(d.x) - half), d.y).length() - {"wagon": 0.7, "ram": 0.32, "mast": 0.25}[w["k"]]


## The nearest place to `p` a body may stand on.
func whole(p: Vector2, r := 0.45) -> Vector2:
	var q := Vector2(clampf(p.x, 0.5, 16.5), clampf(p.y, 0.5, 10.5))
	if holds(q, r):
		return q
	var best := Vector2(8.5, 6.0)
	var bd := INF
	for i in 34:
		for j in 22:
			var c := Vector2(0.5 + i * 0.485, 0.5 + j * 0.476)
			var d := c.distance_to(q)
			if d < bd and holds(c, r):
				bd = d
				best = c
	return best


## Where he can be struck now: {at, r}; empty: he is under the water, or shut.
func body_struck() -> Dictionary:
	if mode == "belly":
		return belly.open() if belly != null else {}
	if mode != "fight" or mv.is_empty():
		return {}
	var t: float = mv["t"]
	match mv["k"]:
		"arm":
			if t >= ARM["hit"] and t < float(mv["end"]) + 0.15:
				var on_ := _on_line(mv["root"], _tip(), hero_was)
				var k_: float = on_.distance_to(mv["root"]) / float(ARM["long"])
				return {"at": on_ + (_tip() - (mv["root"] as Vector2)).normalized().orthogonal() * -bend(mv, k_), "r": 1.15}
		"eye":
			if t >= float(mv["hit"]) and t < float(mv["hit"]) + float(EYE["stuck"]):
				return {"at": mv["spot"], "r": 1.6}
		"laser":
			if t >= float(mv["ends"]) + float(LASER["fall"]) and t < float(mv["home"]):
				return {"at": mv["lies"], "r": 1.6}
		"spit", "rise":
			pass
		"jam":
			if t >= JAM["come"] + 0.2 and t < float(JAM["come"]) + float(JAM["stay"]):
				return {"at": jam_eye(), "r": 1.9}
		"rake":
			if mv.get("jam", false) and t >= float(mv["shuts"]) and t < float(mv["shuts"]) + float(JAM["stay"]):
				return {"at": Vector2(2.3 if side < 0 else 14.7, 4.9), "r": 1.9}
			if t >= float(mv["shuts"]) + float(RAKE["shut"]) and t < float(mv["shuts"]) + float(RAKE["shut"]) + float(RAKE["rest"]):
				return {"at": Vector2(0.2 if side < 0 else 16.8, 4.0), "r": 2.4}
	return {}


## (jammed, the eye hangs out of his mouth to the side one can stand on)
func jam_eye() -> Vector2:
	var b := bite_at(mv["site"])
	var at := Vector2(float(b["u"]), float(b["v"]))
	if int(mv["site"]) >= 3:
		return at.lerp(Vector2(8.5, 6.2), 1.12)
	# (straight before him one would see the eye and no tongue: it lies a little to the side)
	return at.lerp(Vector2(8.5, 6.4), 0.68) if absf(at.x - 8.5) > 1.5 else at.lerp(Vector2(11.4, 6.6), 0.92)


## Whether what is struck now is past his ward (his own mouth held open).
func bare() -> bool:
	return mode == "belly" or mv.get("k", "") == "jam" or (mv.get("k", "") == "rake" and mv.get("jam", false))


## HOW HIS ARM LIES: never straight. Tiles to its left of the line from its root, `k` of the way along it: an S, and the tip curled in.
static func bend(M: Dictionary, k: float) -> float:
	var s: float = float(M.get("s", 1.0))
	return s * (1.32 * sin(k * 7.4 + 0.2) * smoothstep(0.0, 0.24, k) + 1.5 * pow(maxf(0.0, k - 0.8) / 0.2, 2.0))


static func _on_line(a: Vector2, b: Vector2, p: Vector2) -> Vector2:
	var e := b - a
	var k := clampf((p - a).dot(e) / maxf(0.01, e.length_squared()), 0.16, 0.95)
	return a + e * k


func _tip() -> Vector2:
	return (mv["root"] as Vector2) + Vector2.from_angle(float(mv["way"]) + float(mv.get("swept", 0.0))) * float(ARM["long"])


# --- a step ---

func step(dt: float, p: Vector2, dodging: bool) -> Array:
	var ev: Array = []
	time += dt
	ph_t += dt
	struck = maxf(0.0, struck - dt * 4.0)
	hero_v = hero_v.lerp((p - hero_was) / maxf(dt, 0.001), minf(1.0, dt * 9.0)) if p.distance_to(hero_was) < 1.5 else Vector2.ZERO
	hero_was = p
	if mode == "belly":
		belly.step(dt, p, dodging, {"eye": 1.4}, ev)
		if not belly.fly.is_empty():
			carry = belly.carried()
		return ev
	if mode == "swallow":
		_swallow(dt, p, ev)
		return ev
	if mode != "fight":
		return ev
	for w in wrecks:
		var was: float = w["t"]
		w["t"] = was + dt
		if was < SPIT["fly"] and w["t"] >= SPIT["fly"]:
			ev.append({"t": "wreck", "u": w["at"].x, "v": w["at"].y, "k": w["k"]})
			w["hit"] = not dodging and _off_wreck(w, p) < HERO_R + 1.0
			if w["hit"]:
				_hurt(ev, "wreck", (p - (w["at"] as Vector2)).normalized() * 1.6, 0.25)
		elif was >= SPIT["fly"] and w["t"] < SPIT["fly"] + SPIT["skid"] and not w.get("dragged", false):
			# (it does not stop where it falls: it skids on, planks before it, and takes along who thought it was over)
			var on: Vector2 = (w["at"] as Vector2) + Vector2(w["skids"], 2.6) * dt * (1.0 - (float(w["t"]) - float(SPIT["fly"])) / float(SPIT["skid"]))
			if on.y < 9.8 and on.x > 1.4 and on.x < 15.6 and holds_stone(on, 0.7):
				w["at"] = on
			if not w["hit"] and not dodging and _off_wreck(w, p) < HERO_R + 0.7:
				w["hit"] = true
				_hurt(ev, "wreck", Vector2(float(w["skids"]) * 0.4, 1.6), 0.25)
			if not holds(p, HERO_R) and _fly.is_empty():
				_throw(p, ev, 0.25, 12.0)
	_surge(dt, p, dodging, ev)
	_carry(dt)
	if mv.is_empty():
		_swim(dt)
		rest -= dt
		lit = move_toward(lit, 1.0, dt * 2.2)
		if next_ == "" and rest <= HILL:
			next_ = _picks(p)
			if next_ == "arm":
				# (his eye stops and looks; the water boils where the arm will come)
				to = light
				stirs = _arm_place(p)
				ev.append({"t": "armStirs", "u": stirs.x, "v": stirs.y, "way": (p - stirs).angle()})
		if next_ != "" and (rest <= 0.0 or next_ in SWELLS):
			var k_ := next_
			next_ = ""
			start(k_, p, ev)
	else:
		mv["t"] = float(mv["t"]) + dt
		call("_" + str(mv["k"]), dt, p, dodging, ev)
	return ev


func _swim(dt: float) -> void:
	# (an arm of his is on its way, elsewhere: his eye stays where it is, and looks on)
	if stirs != Vector2.INF:
		return
	# (round the stone, never under it but to bite)
	var round_at := _round(light)
	var want := _round(to)
	var d := fposmod(want - round_at + 0.5, 1.0) - 0.5
	var go := signf(d) * minf(absf(d), SWIM / 66.0 * dt)
	var q := _from_round(round_at + go)
	light = light.move_toward(q, SWIM * 1.5 * dt)
	if absf(d) < 0.02:
		side = -side if side != 0 else 1
		to = _from_round(_round(light) + 0.18 * (1.0 if randf() < 0.5 else -1.0))


## A place round the stone as a share of the way about it; and back: a rounded way, 2.6 tiles out.
static func _round(p: Vector2) -> float:
	return fposmod(atan2((p.y - 5.5) / 8.4, (p.x - 8.5) / 11.6) / TAU, 1.0)


static func _from_round(k: float) -> Vector2:
	var a := k * TAU
	var c := Vector2(cos(a), sin(a))
	var m := pow(pow(absf(c.x), 4.0) + pow(absf(c.y), 4.0), -0.25)
	return Vector2(8.5, 5.5) + c * m * Vector2(11.0, 7.9)


func _great(k: String) -> bool:
	return time - float(last_great.get(k, -99.0)) >= GREAT


var next_ := ""
## What he does next, begun at once.
func _choose(p: Vector2, ev: Array) -> void:
	start(_picks(p), p, ev)


func _picks(p: Vector2) -> String:
	var k := ""
	var told := not plan.is_empty()
	if told:
		k = plan.pop_front()
	else:
		var deck: Array = DECK[ph]
		for i in deck.size():
			var q: String = deck[at_deck % deck.size()]
			at_deck += 1
			if q == "arm" or (_great(q) and not (q == "bite" and _site(p) < 0)):
				k = q
				break
	if k == "" or (k == "bite" and _site(p) < 0):
		k = "arm"
	# (he bites where one stands: while one stands at none of the places left, an arm first, four at most)
	if k == "bite" and not told and waits < 4 and not under(_site(p), p):
		waits += 1
		at_deck -= 1
		k = "arm"
	elif k == "bite":
		waits = 0
	if k != "arm":
		last_great[k] = time
	return k


## Whether one stands on that place.
static func under(i: int, p: Vector2) -> bool:
	if i < 0:
		return false
	var b := bite_at(i)
	return out_of(b, p.x, p.y) < -0.05


## The place he bites: the one the hero stands on; else the nearest to the hero of those left, one where a wreck lies before the rest; -1: none is near enough, or he has had his three.
func _site(p: Vector2) -> int:
	if bites.size() >= MOST_BITES:
		return -1
	var best := -1
	var bd := 7.6
	for i in data()["bites"].size():
		if bites.has(i):
			continue
		var b := bite_at(i)
		var d := Vector2(float(b["u"]), float(b["v"])).distance_to(p)
		for w in wrecks:
			if out_of(b, w["at"].x, w["at"].y) < 0.2:
				d -= 2.6
		if under(i, p):
			d -= 9.0
		if d < bd:
			bd = d
			best = i
	return best


func start(k: String, p: Vector2, ev: Array) -> void:
	mv = {"k": k, "t": -HILL if k in SWELLS else 0.0}
	match k:
		"arm":
			# (out of the water anywhere but by his eye; across the hero, and on)
			mv["root"] = stirs if stirs != Vector2.INF else _arm_place(p)
			arm_was = mv["root"]
			stirs = Vector2.INF
			mv["s"] = 1.0 if randf() < 0.5 else -1.0
			mv["end"] = float(ARM["hit"]) + float(ARM["lie"]) + (float(ARM["sweep"]) if ph > 1 and randf() < 0.55 else 0.0)
			mv["sweeps"] = float(mv["end"]) > float(ARM["hit"]) + float(ARM["lie"]) + 0.1
			for i in 10:
				mv["way"] = (p - (mv["root"] as Vector2)).angle()
				_past_post(9.0)
			ev.append({"t": "armUp2"})
		"bite":
			mv["site"] = _site(p)
			ev.append({"t": "biteWarn"})
		"laser":
			mv["u"] = clampf(p.x, 5.4, 11.6)
			ev.append({"t": "rises2"})
			mv["fires"] = float(LASER["rise"]) + float(LASER["split"]) + float(LASER["climb"]) + float(LASER["load"])
			mv["ends"] = float(mv["fires"]) + float(LASER["burn"])
			mv["home"] = float(mv["ends"]) + float(LASER["fall"]) + float(LASER["lies"])
			mv["spot"] = p
			mv["v"] = Vector2.ZERO
			mv["lies"] = goes_in(Vector2(float(mv["u"]) + (2.9 if float(mv["u"]) < 8.5 else -2.9), 3.7))
		"spit", "eye":
			mv["u"] = clampf(p.x, 4.2, 12.8)
			mv["up"] = 0.0
			ev.append({"t": "rises2"})
			if k == "eye":
				mv["hit"] = float(EYE["rise"]) + float(EYE["split"]) + float(EYE["climb"]) + float(EYE["sway"]) + float(EYE["aim"]) + float(EYE["strike"])
				mv["spot"] = p
			else:
				var next: String = ["wagon", "mast", "ram"][spat % 3]
				mv["what"] = next
		"rake":
			side = -1 if light.x < 8.5 else 1
			mv["shuts"] = float(RAKE["rise"]) + float(RAKE["reach"]) + float(RAKE["holds"]) + float(RAKE["sweep"]) + float(RAKE["lag"])
			ev.append({"t": "rises2"})
		"drink":
			ev.append({"t": "drinks"})


## WHERE HIS ARM COMES UP: anywhere in the water round the stone, another place each time, and never where his eye is (the owner, 25 December: "The tentacles don’t come out
## of the eye, you know what I mean?  They can pop up randomly anywhere."). From where it reaches whom he wants, and so that it does not lie over his eye.
static var ways: Array = []          # (told by a check: shares of the way round)
var stirs := Vector2.INF
var arm_was := Vector2.INF
func _arm_place(p: Vector2) -> Vector2:
	if not ways.is_empty():
		return _root(_from_round(float(ways.pop_front())))
	var best := Vector2.INF
	var most := -INF
	for i in 60:
		var r := _root(_from_round(randf_range(0.43, 1.07)))
		var d := r.distance_to(p)
		# (how far from his eye it LOOKS: what lies further back is seen nearer together)
		var good := 10.0 * minf(((r - light) * Vector2(1.0, 0.6)).length() - 7.4, 0.0) + minf(11.8 - d, 0.0) + minf(d - 5.0, 0.0)
		for a: float in ([0.0] if ph < 2 else [-0.62, -0.3, 0.0, 0.3, 0.62]):
			var e := r + (p - r).normalized().rotated(a) * float(ARM["long"])
			# (as the picture shows it: what lies high on the stone is seen further back)
			var see := light + Vector2(0.0, 1.8)
			good += (3.0 if a == 0.0 else 1.0) * minf(Geometry2D.get_closest_point_to_segment(see, r, e).distance_to(see) - 4.0, 0.0)
		if arm_was != Vector2.INF:
			good += 0.5 * minf(r.distance_to(arm_was) - 4.0, 0.0)
		if good >= 0.0:
			return r
		if good > most:
			most = good
			best = r
	return best


## (2 tiles off the stone, on the side of `R`; not out of the corner of the picture's foot)
static func _root(R: Vector2) -> Vector2:
	var q := R
	q.x = clampf(q.x, -2.1, 19.1)
	q.y = clampf(q.y, -2.2, 12.2)
	if q.y > 9.5 and q.x > 0.0 and q.x < 17.0:
		# (before the stone he would hide it: the ends instead)
		q = Vector2(-2.1 if q.x < 8.5 else 19.1, 8.6)
	return q


func _done(after := -1.0) -> void:
	mv = {}
	rest = after if after >= 0.0 else randf_range(REST[ph][0], REST[ph][1])
	# (he comes up somewhere else each time: from an end or from behind, never where he was)
	var ways: Array = [0.47, 0.03, 0.62, 0.75, 0.88].filter(func(k): return absf(fposmod(k - _round(light) + 0.5, 1.0) - 0.5) > 0.16)
	to = _from_round(ways[randi() % ways.size()] + randf_range(-0.03, 0.03))


func _hurt(ev: Array, by: String, push := Vector2.ZERO, secs := 0.0) -> void:
	ev.append({"t": "hurt", "by": by, "mult": HURTS[by], "du": push.x, "dv": push.y, "secs": secs})


## How far on it is that the stone goes down round the island, 0 to 1: a sett here and there while it shakes, then faster and faster.
static func goes_down(t: float) -> float:
	return pow(clampf((t - 0.45) / (float(CLOSE["shake"]) + float(CLOSE["fall"]) - 0.45), 0.0, 1.0), 1.7)


## The hero thrown through the air to the nearest whole stone.
var _fly := {}
func _throw(p: Vector2, ev: Array, secs := 0.42, high := 70.0) -> void:
	_fly = {"from": p, "to": whole(p, 0.6), "t": 0.0, "secs": secs, "high": high}
	carry = [p, 0.0]
	ev.append({"t": "thrown"})


func _carry(dt: float) -> void:
	carry = []
	if _fly.is_empty():
		return
	_fly["t"] += dt
	var k := clampf(float(_fly["t"]) / float(_fly["secs"]), 0.0, 1.0)
	carry = [(_fly["from"] as Vector2).lerp(_fly["to"], k), 4.0 * float(_fly["high"]) * k * (1.0 - k)]
	if k >= 1.0:
		_fly = {}


# --- the arm ---

func _arm(dt: float, p: Vector2, dodging: bool, ev: Array) -> void:
	var t: float = mv["t"]
	if t < ARM["up"]:
		# (it follows him while it rears, ahead of the way he runs; then its line holds)
		var ahead := p + hero_v.limit_length(5.0) * 0.26
		var way_ := ahead - (mv["root"] as Vector2)
		# (so that its bend goes over him, not the line of it)
		var want := way_.angle() - atan2(bend(mv, clampf(way_.length() / float(ARM["long"]), 0.0, 1.0)), maxf(1.0, way_.length()))
		mv["way"] = lerp_angle(float(mv["way"]), want, minf(1.0, dt * 12.0))
		_past_post(5.0 * dt)
	if t >= ARM["hit"] and not mv.get("landed", false):
		mv["landed"] = true
		ev.append({"t": "armHit", "u": p.x})
		if not dodging and _under(p):
			var a := Vector2.from_angle(float(mv["way"])).orthogonal()
			_hurt(ev, "arm", a * signf(a.dot(p - (mv["root"] as Vector2))) * 1.0, 0.2)
		_breaks(ev)
	if mv["sweeps"] and t > float(ARM["hit"]) + 0.55:
		# (it does not lie still: it drags on, to the side he went)
		if not mv.has("turn"):
			var a := Vector2.from_angle(float(mv["way"])).orthogonal()
			mv["turn"] = -signf(a.dot(p - (mv["root"] as Vector2)) + 0.001)
			mv["swept_hit"] = false
			mv["stop"] = _till_post(float(mv["turn"]))
			ev.append({"t": "armSweeps"})
		var k := clampf((t - float(ARM["hit"]) - 0.55) / float(ARM["sweep"]), 0.0, 1.0)
		mv["swept"] = float(mv["turn"]) * minf(float(ARM["turn"]) * smoothstep(0.0, 1.0, k), float(mv["stop"]))
		if k < 1.0 and k > 0.06 and not mv["swept_hit"] and not dodging and _under(p):
			mv["swept_hit"] = true
			_hurt(ev, "sweep", Vector2.from_angle(float(mv["way"])).orthogonal() * -float(mv["turn"]) * 1.8, 0.3)
		if k < 1.0:
			_breaks(ev)
	if t >= float(mv["end"]) + float(ARM["pull"]):
		_done()


## AN OBELISK STANDS BEFORE EACH END OF THE STONE: an arm from there comes up beside it, so that it falls past it and never through it, nor drags through it
## (the owner, 25 December: "I want you to really be careful of the water and the platform clipping with the body and tentacles"). One that burns he may fall across: it breaks.
var burns := [false, false, false]
func _past_post(most: float) -> void:
	var r: Vector2 = mv["root"]
	var i := 0 if r.x < 8.5 else 1
	var post: Vector2 = F.EYE3["pillars"][i]
	var way := Vector2.from_angle(float(mv["way"]))
	var d := (post.x - r.x) / way.x if absf(way.x) > 0.15 else -1.0
	if burns[i] or d <= 0.0 or d > 6.0:
		return
	var y := r.y + way.y * d - way.orthogonal().y * bend(mv, d / float(ARM["long"]))
	if not mv.has("by"):
		mv["by"] = 1.0 if y >= post.y else -1.0
	var need: float = (2.8 if mv["sweeps"] else 1.9) - float(mv["by"]) * (y - post.y)
	if need > 0.0:
		mv["root"] = Vector2(r.x, clampf(r.y + float(mv["by"]) * minf(need, most), -2.2, 12.2))


## (and dragged across the stone it stops at one that stands in its way)
func _till_post(turn: float) -> float:
	var most: float = ARM["turn"]
	for i in 3:
		var to_: Vector2 = F.EYE3["pillars"][i] - (mv["root"] as Vector2)
		var d := to_.length()
		var k := d / float(ARM["long"])
		if burns[i] or k > 1.03:
			continue
		var off := wrapf(to_.angle() - float(mv["way"]) - atan2(bend(mv, minf(k, 1.0)), d), -PI, PI) * turn
		if off > 0.0:
			most = minf(most, maxf(0.0, off - asin(minf(1.0, (0.85 + lerpf(1.25, 0.25, minf(k, 1.0))) / d))))
	return most


func _under(p: Vector2, wide := -1.0) -> bool:
	var a: Vector2 = mv["root"]
	var e := _tip() - a
	var k := (p - a).dot(e) / e.length_squared()
	if k < 0.0 or k > 1.0:
		return false
	var off := -(p - a).dot(e.normalized().orthogonal())
	return absf(off - bend(mv, k)) < (float(ARM["wide"]) if wide < 0.0 else wide) * lerpf(1.15, 0.6, k) + HERO_R


## Whether his arm's end gets round what stands there (an obelisk: it breaks under his hold).
static func grips(M: Dictionary, foot: Vector2) -> bool:
	var way := Vector2.from_angle(float(M["way"]))
	var d: Vector2 = foot - (M["root"] as Vector2)
	var k := d.dot(way) / float(ARM["long"])
	return k > 0.62 and k < 1.08 and absf(-d.dot(way.orthogonal()) - bend(M, minf(1.0, k))) < 2.9


## (an obelisk under it breaks)
func _breaks(ev: Array) -> void:
	for i in 3:
		var foot: Vector2 = F.EYE3["pillars"][i]
		if _under(foot, 1.0) or grips(mv, foot):
			ev.append({"t": "breaks", "i": i})


# --- the bite ---

func _bite(dt: float, p: Vector2, dodging: bool, ev: Array) -> void:
	var t: float = mv["t"]
	# (till 0.7 s before his teeth meet his light follows who runs; there it stops, and there he bites)
	if not mv.has("jam"):
		mv["site"] = maxi(_site(p), mv["site"]) if _site(p) < 0 else _site(p)
		if t >= float(BITE["warn"]) + float(BITE["hit"]) - float(BITE["set"]):
			mv["jam"] = -1
			for i in wrecks.size():
				if wrecks[i]["t"] > SPIT["fly"] and out_of(bite_at(mv["site"]), wrecks[i]["at"].x, wrecks[i]["at"].y) < 0.12:
					mv["jam"] = i
	var b := bite_at(mv["site"])
	var c := Vector2(float(b["u"]), float(b["v"]))
	light = light.lerp(c, minf(1.0, dt * 9.0))
	var T: float = BITE["warn"]
	if t < T:
		# (the stone gives under him who is near: it tips toward the mouth that comes; one runs up it)
		var off := out_of(b, p.x, p.y) * minf(float(b["ru"]), float(b["rv"]))
		if mv.has("jam") and off < 5.0 and off > -1.6:
			var pull := (c - p).normalized() * float(BITE["pull"]) * dt * (1.0 - 0.5 * clampf(off / 5.0, 0.0, 1.0))
			ev.append({"t": "pull", "du": pull.x, "dv": pull.y})
		return
	if int(mv["jam"]) >= 0:
		var w: Dictionary = wrecks[mv["jam"]]
		wrecks.remove_at(mv["jam"])
		var s: int = mv["site"]
		mv = {"k": "jam", "t": t - T, "site": s, "w": w["k"], "was": w["at"], "id": w["id"], "burst": mv.get("burst", false)}
		ev.append({"t": "jams", "u": c.x, "v": c.y})
		if not dodging and out_of(b, p.x, p.y) < -0.35:
			_hurt(ev, "beam")
		# (his jaws stand where the floor was: nobody stands in them)
		if not holds(p, HERO_R):
			_throw(p, ev, 0.36, 46.0)
		return
	if t >= T + float(BITE["hit"]) and not mv.get("hit", false):
		mv["hit"] = true
		ev.append({"t": "teeth"})
		ev.append({"t": "bites", "u": c.x, "v": c.y})
		# (his jaws are wider than the hole they leave)
		if out_of(b, p.x, p.y) < 0.16:
			if not dodging:
				_hurt(ev, "bite")
	if t >= T + float(BITE["gone"]) and not mv.get("gone", false):
		mv["gone"] = true
		_take(mv["site"], p, ev)
	if t >= T + float(BITE["surge"]) and not mv.get("ran", false):
		mv["ran"] = true
		surges.append({"at": c, "t": 0.0, "hit": false})
		ev.append({"t": "falls", "u": c.x, "v": c.y})
	if t >= T + float(BITE["long"]):
		_done(0.55)


## A piece of the stone gone for good; who stood on it thrown to what is left.
func _take(i: int, p: Vector2, ev: Array) -> void:
	bites.append(i)
	fed.append("stone")
	var b := bite_at(i)
	for w in wrecks.duplicate():
		if out_of(b, w["at"].x, w["at"].y) < 0.1:
			wrecks.erase(w)
			fed.append(w["k"])
	ev.append({"t": "gone", "i": i})
	if not holds(p, HERO_R):
		_throw(p, ev)


## The water he throws up as he falls back runs out over what is left.
func _surge(dt: float, p: Vector2, dodging: bool, ev: Array) -> void:
	for s in surges:
		s["t"] = float(s["t"]) + dt
		var r: float = 2.6 + float(BITE["fast"]) * float(s["t"])
		var d: float = p.distance_to(s["at"])
		if not s["hit"] and r <= BITE["run"] and d < r and d > r - 1.5:
			s["hit"] = true
			if not dodging:
				_hurt(ev, "surge", (p - (s["at"] as Vector2)).normalized() * 1.3, 0.3)
	surges = surges.filter(func(s): return float(s["t"]) < 1.3)


func _jam(dt: float, p: Vector2, dodging: bool, ev: Array) -> void:
	var t: float = mv["t"]
	var b := bite_at(mv["site"])
	light = light.lerp(Vector2(float(b["u"]), float(b["v"])), minf(1.0, dt * 5.0))
	var over: float = float(JAM["come"]) + float(JAM["stay"])
	if t >= 0.133 and not mv.get("clamps", false):
		mv["clamps"] = true
		ev.append({"t": "clamps"})
	if t > over - float(JAM["cracks"]) and not mv.get("cracks", false):
		mv["cracks"] = true
		ev.append({"t": "cracks"})
	if t >= over and not mv.get("shut", false):
		mv["shut"] = true
		ev.append({"t": "bites", "u": float(b["u"]), "v": float(b["v"])})
		if out_of(b, p.x, p.y) < 0.0 and not dodging:
			_hurt(ev, "jaws")
		_take(mv["site"], p, ev)
		fed.append(mv["w"])
	if t >= over + float(JAM["long"]):
		surges.append({"at": Vector2(float(b["u"]), float(b["v"])), "t": 0.0, "hit": false})
		ev.append({"t": "falls", "u": float(b["u"]), "v": float(b["v"])})
		_done(0.7)


# --- before the far side: he spits, he looks ---

func _front(dt: float) -> void:
	light = light.lerp(Vector2(float(mv["u"]), -3.2), minf(1.0, dt * 7.0))


func _spit(dt: float, p: Vector2, _dodging: bool, ev: Array) -> void:
	_front(dt)
	var t: float = mv["t"]
	var out: float = float(SPIT["rise"]) + float(SPIT["chew"]) + float(SPIT["split"]) + float(SPIT["throw"])
	if t > float(SPIT["rise"]) and not mv.get("chews", false):
		mv["chews"] = true
		ev.append({"t": "chews"})
	if t >= out - 0.26 and not mv.get("throws", false):
		mv["throws"] = true
		ev.append({"t": "throws"})
	if t >= out and not mv.get("flew", false):
		mv["flew"] = true
		spat += 1
		var at := p + hero_v.limit_length(4.0) * 0.55
		at = _lands(Vector2(clampf(at.x, 1.8, 15.2), clampf(at.y, 1.4, 9.4)))
		wrecks.append({"k": mv["what"], "at": at, "t": 0.0, "id": _id, "from": float(mv["u"]), "skids": signf(at.x - float(mv["u"])) * 1.4, "hit": false})
		_id += 1
		ev.append({"t": "spits"})
	if t >= out + float(SPIT["end"]) + DIVE:
		_done(0.45)


## (it stays where it falls: on whole stone, not on another wreck)
func _lands(p: Vector2) -> Vector2:
	var best := p
	var bd := INF
	for i in 25:
		var q := p + Vector2(i % 5 - 2, i / 5 - 2) * 0.9
		q = Vector2(clampf(q.x, 1.8, 15.2), clampf(q.y, 1.4, 9.4))
		var ok := holds(q, 0.8) and holds(q + Vector2(1.3, 0), 0.3) and holds(q - Vector2(1.3, 0), 0.3)
		for w in wrecks:
			ok = ok and (w["at"] as Vector2).distance_to(q) > 2.8
		if ok and q.distance_to(p) < bd:
			bd = q.distance_to(p)
			best = q
	return best


func _eye(dt: float, p: Vector2, dodging: bool, ev: Array) -> void:
	_front(dt)
	var t: float = mv["t"]
	var hit: float = mv["hit"]
	if t < hit - float(EYE["strike"]) - float(EYE["aim"]) * 0.45:
		mv["spot"] = (mv["spot"] as Vector2).lerp(p + hero_v.limit_length(5.0) * 0.3, minf(1.0, dt * 9.0))
	elif not mv.has("held"):
		mv["held"] = true
		mv["spot"] = goes_in(mv["spot"])
	if t > hit - float(EYE["strike"]) - float(EYE["aim"]) and not mv.get("aims", false):
		mv["aims"] = true
		ev.append({"t": "eyeAims"})
	if t >= hit and not mv.get("landed", false):
		mv["landed"] = true
		ev.append({"t": "eyeStrikes", "u": mv["spot"].x, "v": mv["spot"].y})
		if not dodging and p.distance_to(mv["spot"]) < float(EYE["r"]) + HERO_R:
			_hurt(ev, "eye", (p - (mv["spot"] as Vector2)).normalized() * 1.4, 0.25)
	if t >= hit + float(EYE["stuck"]) + float(EYE["back"]) + DIVE:
		_done(0.4)


## Where his eye goes into the stone when it strikes at `p`: the nearest place that holds all of it: stone all round, no wreck, clear of the edges, of the holes and of the obelisk at the near
## edge (which would stand before it). Never so far off that who stands at `p` is not struck.
func goes_in(p: Vector2) -> Vector2:
	var best := p
	for room in [1.0, 0.7, 0.4]:
		var least := 1.3
		for i in 21:
			for j in 21:
				var c := Vector2(clampf(p.x, 1.5, 15.5), clampf(p.y, 1.2, 9.6)) + Vector2(i - 10, j - 10) * 0.13
				var d := c.distance_to(p) + (0.45 if c.y > 4.6 and absf(c.x - 8.5) < 1.15 else 0.0)
				if d < least and c.x > 1.4 and c.x < 15.6 and c.y > 1.1 and c.y < 9.7 and Stone.past(c) < -room and holds(c, 2.0 * room - 0.44):
					least = d
					best = c
		if best != p:
			return best
	return whole(Vector2(clampf(p.x, 0.6, 16.4), clampf(p.y, 0.6, 10.4)), 0.5)


# --- his pink laser ---

func _laser(dt: float, p: Vector2, dodging: bool, ev: Array) -> void:
	_front(dt)
	var t: float = mv["t"]
	var fires: float = mv["fires"]
	if t < fires - float(LASER["set"]):
		mv["spot"] = (mv["spot"] as Vector2).lerp(p, minf(1.0, dt * 8.0))
	if t >= fires - float(LASER["load"]) and not mv.get("loads", false):
		mv["loads"] = true
		ev.append({"t": "laserLoads"})
	if t >= fires and not mv.get("burns", false):
		mv["burns"] = true
		ev.append({"t": "laserBurns", "u": mv["spot"].x, "v": mv["spot"].y})
	if t >= fires and t < float(mv["ends"]):
		# (after him: it swings round behind who turns, never as quick as he; who stands still has it over him)
		var way: Vector2 = p - (mv["spot"] as Vector2)
		var quick := lerpf(float(LASER["slow"]), float(LASER["fast"]), smoothstep(0.0, float(LASER["burn"]) * 0.7, t - fires))
		mv["v"] = (mv["v"] as Vector2).lerp(way.normalized() * quick * minf(1.0, way.length() / 0.4), minf(1.0, dt * 5.5))
		mv["spot"] = ((mv["spot"] as Vector2) + (mv["v"] as Vector2) * dt).clamp(Vector2(-0.4, -0.4), Vector2(17.4, 11.2))
		mv["sears"] = float(mv.get("sears", 0.0)) - dt
		if not dodging and p.distance_to(mv["spot"]) < float(LASER["r"]) + HERO_R and float(mv["sears"]) <= 0.0:
			mv["sears"] = LASER["tick"]
			_hurt(ev, "laser")
	if t >= float(mv["ends"]) and not mv.get("out", false):
		mv["out"] = true
		ev.append({"t": "laserEnds"})
	if t >= float(mv["ends"]) + float(LASER["fall"]) and not mv.get("fell", false):
		mv["fell"] = true
		ev.append({"t": "eyeFalls", "u": mv["lies"].x, "v": mv["lies"].y})
	if t >= float(mv["home"]) + float(LASER["back"]) + DIVE:
		_done(0.4)


# --- both arms rake ---

## Where the front of an arm is along the stone (0 the far one, 1 the near one); INF: not sweeping.
func rake_front(which: int) -> float:
	var s: float = float(mv["t"]) - float(RAKE["rise"]) - float(RAKE["reach"]) - float(RAKE["holds"]) - which * float(RAKE["lag"])
	if s < 0.0 or s > float(RAKE["sweep"]):
		return INF
	var k := s / float(RAKE["sweep"])
	k = k * k * (3.0 - 2.0 * k) * 0.45 + k * 0.55
	var u := lerpf(17.2, 0.6, k)
	return u if side < 0 else 17.0 - u


func _rake(dt: float, p: Vector2, dodging: bool, ev: Array) -> void:
	var t: float = mv["t"]
	light = light.lerp(Vector2(RAKES_AT.x if side < 0 else 17.0 - RAKES_AT.x, RAKES_AT.y - 1.0), minf(1.0, dt * 7.0))
	# (they come down along the far edge and the near one, the near one a moment later; and drag)
	for i in 2:
		if t >= float(RAKE["rise"]) + float(RAKE["reach"]) + i * float(RAKE["next"]) and int(mv.get("slams", 0)) == i:
			mv["slams"] = i + 1
			ev.append({"t": "rakeSlams", "i": i})
	if t > float(RAKE["rise"]) + float(RAKE["reach"]) + float(RAKE["holds"]) and not mv.get("goes", false):
		mv["goes"] = true
		ev.append({"t": "rakes"})
	var s := -1.0 if side < 0 else 1.0
	for i in 2:
		var u := rake_front(i)
		if u == INF:
			continue
		var was: float = mv.get("was%d" % i, 17.2 if side < 0 else -0.2)
		mv["was%d" % i] = u
		var mine := func(v: float) -> bool: return v < 6.3 if i == 0 else v > 4.9
		if mine.call(p.y) and minf(was, u) - 0.75 < p.x and p.x < maxf(was, u) + 0.75:
			if not dodging:
				if time - float(mv.get("raked%d" % i, -9.0)) > 2.0:
					mv["raked%d" % i] = time
					_hurt(ev, "rake", Vector2(s * float(RAKE["drag"]), 0.0), 0.62)
		for w in wrecks:
			if w["t"] > SPIT["fly"] and mine.call(w["at"].y) and minf(was, u) - 1.0 < w["at"].x and w["at"].x < maxf(was, u) + 1.0:
				# (what lies there goes along)
				w["at"] = Vector2(u + s * 1.0, lerpf(w["at"].y, 4.0, minf(1.0, dt * 2.0)))
				w["dragged"] = true
	if t >= float(mv["shuts"]) and not mv.has("done"):
		mv["done"] = true
		for w in wrecks.duplicate():
			if w.get("dragged", false) and absf(w["at"].x - (0.0 if side < 0 else 17.0)) < 3.4:
				if not mv.get("jam", false):
					mv["jam"] = true
					mv["w"] = w["k"]
				wrecks.erase(w)
				fed.append(w["k"])
			else:
				w.erase("dragged")
		if mv.get("jam", false):
			ev.append({"t": "jams"})
		else:
			ev.append({"t": "bites", "u": -1.6 if side < 0 else 18.6, "v": 3.2})
			var into := p.x if side < 0 else 17.0 - p.x
			if into < float(RAKE["deep"]) and absf(p.y - 4.0) < 3.6 and not dodging:
				_hurt(ev, "jaws", Vector2(-s * 3.0, 0.0), 0.3)
	var over: float = float(mv["shuts"]) + (float(JAM["stay"]) if mv.get("jam", false) else 0.0)
	if mv.get("jam", false) and t > over - float(JAM["cracks"]) and not mv.get("cracks", false):
		mv["cracks"] = true
		ev.append({"t": "cracks"})
	if t >= over + float(RAKE["shut"]) + float(RAKE["rest"]) + DIVE:
		_done(0.4)


# --- he drinks the swamp; it comes back ---

## HIS SECOND HALF: what he is at he goes on with.
func second_half(ev: Array) -> void:
	ph = 2
	ph_t = 0.0
	at_deck = 0
	next_ = "" if next_ != "arm" else next_
	ev.append({"t": "phase", "ph": 2})


func turn_over(what: String, p: Vector2, ev: Array) -> void:
	# (what he was doing he leaves as it stands, but never a bite half done)
	mv = {}
	next_ = ""
	start(what, p, ev)
	if what == "close":
		ev.append({"t": "breaksUp"})
		# (in the middle: there his jaws come up clear of the obelisks at its two ends)
		isle = {"u": 8.5, "v": 6.0, "ru": 3.3, "rv": 2.7, "k": 0.0}


## Which of his three gulps it is (0 to 2; 3: all of it is drunk) and how far on in it, 0 to 1.
const GULPS := 3
static func gulp_at(t: float) -> Vector2:
	var a: float = DRINK["split"]
	var x := (t - a) / (float(DRINK["sink"]) - a) * GULPS
	if x <= 0.0:
		return Vector2.ZERO
	return Vector2(GULPS, 0.0) if x >= GULPS else Vector2(floorf(x), x - floorf(x))


## How hard he draws now, 0 to 1: in with his breath, then his jaws go to and he swallows.
static func draws(t: float) -> float:
	var g := gulp_at(t)
	return smoothstep(0.0, 0.16, g.y) * (1.0 - smoothstep(0.60, 0.70, g.y))


## How much of the water is gone, 0 to 1: a step with every gulp.
static func gone_down(t: float) -> float:
	var g := gulp_at(t)
	return minf(1.0, (g.x + smoothstep(0.12, 0.66, g.y)) / GULPS)


## (it comes twice: the first lower, the second DRINK gap later, as high as a house)
func wave_v(n := 0) -> float:
	return lerpf(-7.0, 15.0, (float(mv["t"]) - float(DRINK["back"]) - n * float(DRINK["gap"])) / float(DRINK["cross"]))


func _drink(dt: float, p: Vector2, dodging: bool, ev: Array) -> void:
	var t: float = mv["t"]
	light = light.lerp(Vector2(8.5, -4.6), minf(1.0, dt * 5.0))
	# THREE GULPS: with each all of it runs to him and drags the hero along: he must run against it; who is drawn to the edge is bitten and spat back
	var g := gulp_at(t)
	var k := draws(t)
	if k > 0.0:
		ev.append({"t": "pull", "du": (8.5 - p.x) * 0.16 * k * dt, "dv": -float(DRINK["pull"]) * k * dt})
		if p.y < 0.62 and k > 0.5 and int(mv.get("bit", 0)) != int(g.x) + 1 and not dodging:
			mv["bit"] = int(g.x) + 1
			_hurt(ev, "gulp", Vector2(0.0, 3.4), 0.34)
	if int(mv.get("gulps", 0)) < int(g.x) + 1 and g.y > 0.0:
		mv["gulps"] = int(g.x) + 1
		ev.append({"t": "gulps", "n": int(g.x)})
	for q in [["first", "told", "waveComes"], ["second", "told2", "waveComes2"]]:
		if t > float(DRINK[q[0]]) and not mv.get(q[1], false):
			mv[q[1]] = true
			ev.append({"t": q[2]})
	if t > float(DRINK["back"]) and not mv.get("rolls", false):
		mv["rolls"] = true
		ev.append({"t": "waveRolls"})
	for n in 2:
		var hit := "hit%d" % n
		if mv.get(hit, false) or t < float(DRINK["back"]) + n * float(DRINK["gap"]) or wave_v(n) <= p.y - 0.2:
			continue
		# (each is as deep as it looks: a leap begun too soon comes down in it; on a wreck one is over both)
		var over := false
		for w in wrecks:
			over = over or _off_wreck(w, p) < 0.5
		if over or wave_v(n) > p.y + (2.4 if n == 0 else 3.6):
			mv[hit] = true
		elif not dodging:
			mv[hit] = true
			_hurt(ev, "wavelow" if n == 0 else "wave", Vector2(0.0, 1.6 if n == 0 else 3.0), 0.3 if n == 0 else 0.4)
	if t >= DRINK["long"]:
		ph = 2
		ph_t = 0.0
		at_deck = 0
		ev.append({"t": "phase", "ph": 2})
		if not holds(p, HERO_R):
			_throw(p, ev, 0.25, 10.0)
		_done(0.5)


# --- he closes over what is left ---

func _close(dt: float, p: Vector2, _dodging: bool, ev: Array) -> void:
	var t: float = mv["t"]
	light = light.lerp(Vector2(isle["u"], isle["v"]), minf(1.0, dt * 4.0))
	if t >= CLOSE["shake"]:
		if float(isle["k"]) <= 0.0:
			ev.append({"t": "sinks"})
			for w in wrecks.duplicate():
				if out_of(isle, w["at"].x, w["at"].y) > -0.15:
					wrecks.erase(w)
					fed.append(w["k"])
		isle["k"] = minf(1.0, (t - float(CLOSE["shake"])) / float(CLOSE["fall"]))
	# (as his stone is painted, each sett goes in its own time: who stands on one that goes is thrown to what stays)
	if Stone.there != null and t > 0.4 and not mv.has("thrown") and _fly.is_empty() and not Stone.sett(p) and p.x > 0.0 and p.x < 17.0 and p.y > 0.0 and p.y < 11.0:
		mv["thrown"] = true
		_throw(p, ev)
		if float(isle["k"]) >= 1.0 and not mv.has("thrown"):
			mv["thrown"] = true
			if not holds(p, HERO_R):
				_throw(p, ev)
	if t >= float(CLOSE["shake"]) + float(CLOSE["fall"]) + 0.55:
		mode = "swallow"
		ph = 3
		ph_t = 0.0
		mv = {}
		ev.append({"t": "swallow"})


func _swallow(dt: float, p: Vector2, ev: Array) -> void:
	_carry(dt)
	var c := Vector2(isle["u"], isle["v"])
	if ph_t > CLOSE["rise"] and _fly.is_empty():
		carry = [p.lerp(c, minf(1.0, dt * 3.0)), 0.0]
	if ph_t >= float(CLOSE["rise"]) + float(CLOSE["shut"]) + float(CLOSE["black"]):
		mode = "belly"
		ph_t = 0.0
		wrecks = []
		_fly = {}
		carry = [Belly.to_stone(belly_start()), 0.0]
		belly = Belly.new()
		ev.append({"t": "gulp"})
		belly.begin(ev)
		ev.append({"t": "belly"})


static func belly_start() -> Vector2:
	return Vector2(-40, 60)


func arm_of(_i: int):
	return null


func body_killed() -> void:
	mode = "won"
	ph_t = 0.0
	mv = {}
