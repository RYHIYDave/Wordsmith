## THE PRINCE'S NEW FIGHT (floor 17; PRINCE_FIGHT in prince_anew.gd, off: `--princefight=1`, with PRINCE_ANEW): the masked ball is his fight. monster.gd takes this in the
## place of act3/prince.gd while the switch is on. His figure: src/art/prince_fight.ts; his colours: prince_fight_show.gd; what lies on the floor and stands about him, the
## windows' blaze, the clock's hand, the guests, the hold, the mask: prince_fight_hall.gd. (docs/audit/2026-12-23/prince-fight/fight_drawn.png is the plan.)
##   ONE, TWO, THREE (about half of all he does): two cutting steps nearer, then the long lunge at where the hero stood as the third window blazed, half a second before;
##     then he bows, one second. Quicker each third of his life, never under 1.3 s for the three.
##   MAY I HAVE THIS DANCE? (from 13 s on, every 21): whoever keeps away he comes for, whirling over the floor, his cloak catching fire; then his hand held out 0.8 s; whoever is still within reach is taken. The pair turns the way the stick is pushed; the guests come
##     from one side and thrust on the fourth beat: whoever has his back to them is run through.
##   WHICH ONE IS HE? (once in the second third of his life, once in the last): six of him round the hero for 3 s. His cloak has rents. The right one struck: the others were
##     clothes, and he is down. A wrong one, or none: they all thrust.
##   THE CLOCK STRIKES (every 18 s at the soonest): 1.5 s its hand climbs; 1.2 s all stands still, and what moves the hand's shadow cuts. He too: a hero near him as the hand comes
##     up makes him leap, and he cannot stay up on one toe. The first stroke only frightens. (The windows go out one by one as his life goes, for good.)
##   WEAR MINE (once, in the last third): his mask flung on the hero's face. It burns; the guests follow whoever wears it, and run over whoever stands in their way. Rolled off
##     after a second, or gone by itself after five.
##   MIDNIGHT, his end: his own (the mask cracks, nobody in it), the windows out one after another, the guests drop, the clock stops.
##   HIS GUARD: half of a blow from before him is met by his blade while he is up; from the side, from behind, and while he is open, all of it goes in (GUARD).
extends "res://scripts/act3/hc.gd"

const Hall := preload("res://scripts/prince_fight_hall.gd")
const GAIT := {"pace": 4.5, "cycle": 0.4, "setOff": 0.0, "halt": 0.0, "stopAt": 3.4, "slack": 0.8, "trueBack": true}
## (src/art/prince_fight.ts TIMES: his first cut, his second, off the floor, landed)
const T3 := {"one": 0.4, "two": 0.967, "off": 1.5, "land": 1.6, "long": 1.9, "lead": 0.42}
const RATE := [1.0, 1.14, 1.32]
const BLAZE := 0.5
const REACH := {"cut": 2.0, "turn": 2.15, "half": 0.75, "past": 0.7, "far": 5.2, "short": 2.3, "slide": 1.35}
const BOW := {"long": 1.0}
## HIS GUARD: he is a fencer. While he is up, a blow from before him (within `arc` degrees of where he looks) meets his blade: a spark, half a step back, and half of it goes
## through. From the side, from behind, and while he bows, is stuck, cut, on his knees or stunned, all of it. He turns no faster than `turn` a second: one can get round him.
const GUARD := {"front": 0.5, "arc": 62.0, "turn": 2.3, "step": 0.5}
## His life against today's: what the length of the fight asks for beyond what he does (70 to 110 s).
const LIFE := 9.0
const DANCE := {"first": 13.0, "every": 21.0, "ask": 0.8, "from": 10.5, "come": 3.0, "swift": 9.5, "reach": 2.3, "beats": 3.5, "strike": 3.2, "apart": 1.45, "clear": 45.0, "turn": 7.5, "lead": 1.25, "his": 0.05}
const WHICH := {"whirl": 0.95, "time": 3.0, "look": 0.6, "r": 2.7, "n": 6}
const CLOCK := {"first": 7.0, "every": 18.0, "climb": 1.5, "still": 1.2, "grace": 0.28, "near": 4.4, "leap": 0.2, "his": 0.06, "tips": 0.62}
const MASK := {"fly": 1.0, "burn": 0.03, "off": 1.0, "long": 5.0}
const DART := {"long": 0.8, "air": [0.17, 0.6], "carry": 4.6, "every": [2.6, 2.1, 1.7], "keep": [2.8, 6.4], "off": 5.0, "near": 4.6}
## (between two great ones; the same again)
const GAP := 4.5
const AGAIN := 14.0
## What each takes of a hero, his plain blow being 1 (check_prince_fight.gd weighs them)
const DMG := {"cut": 0.17, "turn": 0.2, "lunge": 0.62, "run": 0.64, "thrust": 0.72, "hand": 0.62}
const A := {"three": 0, "bow": 1, "dart": 2, "ask": 3, "hold": 4, "stuck": 5, "fling": 6, "whirl": 7, "choose": 8, "all": 9, "still": 10, "caught": 11, "give": 12, "down": 13, "come": 14}
const ACTS := [
	{"id": "prince:three", "clip": "three", "long": 1.9, "hit": 1.6, "forced": true},
	{"id": "prince:bow", "clip": "bow", "long": 1.0, "hit": 0.0, "forced": true},
	{"id": "prince:dart", "clip": "dart", "long": 0.8, "hit": 0.6, "forced": true},
	{"id": "prince:dance", "clip": "offer", "long": 0.8, "hit": 0.8, "forced": true},
	{"id": "prince:hold", "clip": "pair", "long": 3.5, "hit": 3.2, "forced": true},
	{"id": "prince:stuck", "clip": "stuck", "long": 0.8, "hit": 0.0, "after": 0.5, "forced": true},
	{"id": "prince:fling", "clip": "fling", "long": 0.6, "hit": 0.15, "after": 0.5, "forced": true},
	{"id": "prince:which", "clip": "whirl", "long": 0.95, "hit": 0.9, "forced": true},
	{"id": "prince:choose", "clip": "idle", "long": 3.0, "hit": 3.0, "forced": true},
	{"id": "prince:all", "clip": "three", "long": 0.95, "hit": 0.65, "after": 0.5, "forced": true},
	{"id": "prince:still", "clip": "idle", "long": 1.2, "hit": 1.2, "forced": true},
	{"id": "prince:caught", "clip": "leap", "long": 9.0, "hit": 9.0, "forced": true},
	{"id": "prince:give", "clip": "give", "long": 1.2, "hit": 1.0, "after": 0.3, "forced": true},
	{"id": "prince:down", "clip": "cut", "long": 1.7, "hit": 0.0, "after": 0.3, "forced": true},
	{"id": "prince:come", "clip": "whirl", "long": 1.25, "hit": 9.0, "forced": true},
]

## His hall, for as long as he fights in it (prince_fight_hall.gd); null where he is met anywhere else: then he fights without its windows and its clock.
var hall = null
var me = null
## How long the fight has gone; when his great ones ended last, each by name; how many of each he has made.
var t := 0.0
var great_end := -99.0
var last := {}
var made := {}
var next := -1
## How hot his cloak is, and how many rents are in it; whether his face is on another.
var heat := 0.0
var rents := 0
var bare := false
var blows := 0
var _seen_life := 1.0
## (this move's own: the blows it has struck, its marks)
var _hits := {}
var _from := Vector2.ZERO
var _spot := Vector2.ZERO
var _swish: AudioStreamPlayer = null
var _aimed := false
## (how the hero runs, tiles a second)
var _runs := Vector2.ZERO
var _ran_at := Vector2.ZERO
## The hold: the middle of the pair, the way from him to the hero, the way to the guests; and the way he drifts.
var _mid := Vector2.ZERO
var _way := 0.0
var _guests := 0.0
var _drift := Vector2.ZERO
## (how the pair stands on the picture; which side of straight behind him the hero is kept on; where the two were as he took the hand)
var _shown := 0.0
var _kept := 1.0
var _was_at: Array = []
## The six: the others, their places, who is told apart.
var doubles: Array = []
var _told := ""
## The clock: 0 it goes, 1 its hand climbs, 2 it strikes and all stands still; since when; what it has cut in this stroke.
var clock := 0
var clock_t := 0.0
var clock_at := 9.0
var strokes := 0
var _stood := Vector2.ZERO
var _cut := false
var _at := ""
## The mask on the hero's face, for so long.
var worn := -1.0
var _fast := 0.0
var _was := Vector2.ZERO


## Each of his sounds is as loud as it was made (docs/audit/2026-12-24/sounds/prince); one still borrowed (prince_fight_hall.gd SOUNDS), as loud as asked.
static var _turns := {}
static func sound(m, name: String, vol: float) -> void:
	var takes: Array = m.mgr.sfx._takes_of(name)
	var his: bool = not takes.is_empty() and str(takes[0].resource_path).get_file().begins_with("prince_")
	# (of two takes one after the other, never the same twice running: the game's own rule for that begins with three, sfx.gd `_pick`)
	if takes.size() == 2:
		_turns[name] = 1 - int(_turns.get(name, 1))
		m.mgr.sfx._takes[name] = [takes[_turns[name]]]
	m.mgr.sfx.play(name, 0.0 if his else linear_to_db(vol))
	if takes.size() == 2:
		m.mgr.sfx._takes[name] = takes


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


static func phase_of(m) -> int:
	var k: float = m.life / maxf(1.0, m.max_life)
	return 0 if k > 2.0 / 3.0 else (1 if k > 1.0 / 3.0 else 2)


func doing() -> String:
	return "" if act == null else str(ACTS[int(act["i"])]["id"]).get_slice(":", 1)


# --- what is his to be told by the others (monster.gd) ---

## As he comes into the world: his life for this fight.
func begun(m) -> void:
	super(m)
	m.max_life = roundf(m.max_life * LIFE)
	m.life = m.max_life
	Hall.ball_in()
	m.tree_exiting.connect(Hall.ball_out)


## (struck, only the place the blade lands on is lit: prince_fight_show.gd)
func flash_k(_m) -> float:
	return 0.0


## No cry when he is struck; but the rents in his cloak, and what a blow on a bowed neck is worth.
func hurt_voice(m, dmg: float, _crit: bool) -> void:
	if m.dead:
		return
	blows += 1
	if rents < 6 and blows % 7 == 0:
		rents += 1
	if hall != null:
		hall.struck(m, dmg)
	if doing() == "choose" and not _of_dot:
		_right(m)


## (where he looks, turning no faster than he can; when his blade last met one)
var _looks := Vector2.ZERO
var _met := -9.0
var _parry := -9.0
var _rang := -9.0

func bare_to(m) -> bool:
	return doing() in ["bow", "stuck", "caught", "down", "choose"] or m.stun_t > 0.0


## (what struck him last burns or poisons: it is no choice between the six)
var _of_dot := false

func guarded(m, dmg: float, dot: bool) -> float:
	_of_dot = dot
	if dot or bare_to(m) or not before(m, m.mgr.hero):
		return dmg
	if t - _met > 0.3:
		_met = t
		if hall != null:
			hall.clash(m, m.mgr.hero)
		if t - _rang > 1.1:
			_rang = t
			sound(m, "prince_parry", 0.6)
		if doing() == "":
			_parry = t
			preload("res://scripts/boss_voices.gd").cry(m, "laugh")
			carry(m, (m.world - m.mgr.hero.world).normalized() * float(GUARD["step"]))
	return maxf(1.0, dmg * float(GUARD["front"]))


## Whether one stands before him, where his blade is.
func before(m, hero) -> bool:
	var to: Vector2 = hero.world - m.world
	var f: Vector2 = _looks if doing() == "" and _looks != Vector2.ZERO else m.face
	return to.length() < 0.05 or absf(rad_to_deg(f.angle_to(to))) <= float(GUARD["arc"])


## The six stand as one: nobody but the eye tells him from them. In the dance he is not to be thrown off by a blow.
func reachable(_m) -> bool:
	return not hidden()


## While they whirl, and for the first moment they stand, no blow finds any of the six: a swing begun before does not choose for one.
func hidden() -> bool:
	return doing() == "which" or not doubles.is_empty() and _told == "" and not (doing() == "choose" and float(act["t"]) >= float(WHICH["look"]))


## (the words he carries, over his head: not while he has the hero in his arms, stands among the six, or is dead)
func badges_off() -> bool:
	return doing() in ["ask", "come", "dance", "hold", "which", "choose", "all", "down"]


# --- his step ---

func tick(m, dt: float, dist: float, hero) -> bool:
	if hall == null:
		hall = Hall.of(m, self)
		# (no ring of dots under him, nor under the six: shadows.gd)
		m.set_meta("own_ring", true)
	me = m
	t += dt
	# (how the hero runs: `_three`)
	_runs = _runs.lerp((hero.world - _ran_at) / maxf(dt, 0.001), 1.0 - exp(-dt * 9.0)) if _ran_at != Vector2.ZERO and hero.world.distance_to(_ran_at) < 1.0 else Vector2.ZERO
	_ran_at = hero.world
	_looks = m.face if doing() != "" or _looks == Vector2.ZERO else _looks.rotated(clampf(_looks.angle_to(m.face), -float(GUARD["turn"]) * dt, float(GUARD["turn"]) * dt))
	# (the hall's own chime holds its peace: in his fight the clock strikes when he has it strike)
	if hall != null and hall.masque != null:
		hall.masque._next = maxf(hall.masque._next, hall.masque._t + 6.0)
	var ph := phase_of(m)
	# (the cloak is fanned by his turning, and cools slowly)
	var want := 0.0
	match doing():
		# (it hangs and flies deep red; it is the dance it catches fire in, and the whirl of the six)
		"hold":
			want = 1.0
		"which", "come":
			want = 0.8
		"dance":
			want = 0.35
		"bow", "down", "still":
			want = 0.0
		# (all six burn low, one as the other: only the torn edges of one are gold)
		"choose":
			want = 0.0
		_:
			want = 0.0
	want += 0.06 * ph
	if clock == 2 and doing() != "down":
		want = minf(want, 0.1)
	heat = move_toward(heat, want, dt * (4.0 if want > heat else 0.9))
	if _slip >= 0.0 and t > _slip:
		_slip = -1.0
		if doing() == "choose":
			_wrong(m)
	# (nothing burns on one of the six and not on the others, nor kills one by itself: it is the rents that tell)
	if not doubles.is_empty() and _told == "":
		for d in [m] + doubles:
			if is_instance_valid(d) and not d.dead:
				d.clear_afflictions()
	_clock(m, dt, hero)
	_worn(m, dt, hero)
	for d in doubles:
		if is_instance_valid(d) and not d.dead and d.h2 is Double:
			d.h2.heat = heat
	if clock == 2 and act == null:
		start_act(m, ACTS, A["still"], hero)
	_seen_life = m.life / maxf(1.0, m.max_life)
	# (the windows go out one by one as his life goes: five of the seven by his last tenth, the last two at midnight)
	if hall != null and m.cine == null and doing() not in ["three", "still"] and clock != 2 and hall.out.size() < mini(5, int((1.0 - _seen_life) * 5.6)):
		hall.put_out()
	return false


## WHAT HE DOES NEXT.
func forced(m) -> int:
	var hero = m.mgr.hero
	if next >= 0:
		var n := next
		next = -1
		return n
	if m._cd > 0.0 or not hero.alive or clock == 2:
		return -1
	var dist: float = hero.world.distance_to(m.world)
	if dist > 11.0 or not m.sees_hero(hero):
		return -1
	var ph := phase_of(m)
	# (his face on another: he goes after it, his hand out; no great thing now)
	if worn >= 0.0:
		return -1
	if t - great_end >= GAP and clock == 0:
		var k: float = m.life / maxf(1.0, m.max_life)
		if (k < 0.64 and k > 0.34 and int(made.get("which", 0)) == 0 or k < 0.33 and made.has("mask") and int(made.get("which", 0)) < 2) and ready("which") and dist < 10.0 and hall != null:
			return _great("which", A["whirl"])
		if k < 0.33 and not made.has("mask") and dist < 10.0:
			return _great("mask", A["give"])
		if t >= float(DANCE["first"]) and t - float(last.get("dance", -99.0)) >= float(DANCE["every"]) and dist < float(DANCE["from"]) and hall != null and (k > 0.34 or made.has("mask")):
			return _great("dance", A["come"] if dist > float(DANCE["come"]) else A["ask"])
	if float(a1.get("dart", 0.0)) <= t and dist < 8.5:
		var w := _dart_way(m, hero)
		if w != Vector2.ZERO:
			a1["way"] = w
			return A["dart"]
		a1["dart"] = t + 0.4
	# (whoever keeps off he steps out to the further: `_three`)
	if dist < 9.0:
		return A["three"]
	return -1


func ready(what: String) -> bool:
	return t - float(last.get(what, -99.0)) >= AGAIN


## (counted as it begins, `start`: one he is still walking when it is chosen is chosen again)
func _great(_what: String, i: int) -> int:
	return i


static func _open(m, p: Vector2) -> bool:
	return m.mgr.map.walkable(floori(p.x), floori(p.y))


static func carry(m, d: Vector2) -> void:
	var n := maxi(1, ceili(d.length() / 0.1))
	for i in n:
		var p: Vector2 = m.world + d / n
		if not _open(m, p) or not _open(m, p + d.normalized() * 0.4):
			return
		m.world = p


## (from place to place round the whole hall: toward the next of the places on a ring about its middle, never at the hero, never into a wall)
var _place := randf() * TAU

func _dart_way(m, hero) -> Vector2:
	var to: Vector2 = hero.world - m.world
	var d := maxf(to.length(), 1.0)
	var best := Vector2.ZERO
	var least := INF
	# (from one who keeps off, slantwise to within a lunge of him: with every leap he is nearer)
	var most: float = float(DART["keep"][1]) if d < float(DART["off"]) else float(DART["near"])
	var there: Vector2 = m.world + Vector2.from_angle(randf() * TAU) * 3.0
	if hall != null and d < float(DART["off"]):
		if m.world.distance_to(hall.middle() + Vector2.from_angle(_place) * 4.6) < 3.0:
			_place += randf_range(1.5, 2.6)
		there = hall.middle() + Vector2.from_angle(_place) * 4.6
	for k in 24:
		var w := Vector2.from_angle(k / 24.0 * TAU)
		if w.dot(to) / d > 0.8:
			continue
		var e: Vector2 = m.world + w * float(DART["carry"])
		var de: float = hero.world.distance_to(e)
		if de < float(DART["keep"][0]) or de > most or (hall != null and not hall.inside(e, 1.6)):
			continue
		var ok := true
		for s in range(1, 9):
			if not _open(m, m.world + w * float(DART["carry"]) * s / 8.0):
				ok = false
				break
		if ok and e.distance_to(there) < least:
			least = e.distance_to(there)
			best = w
	return best


func start(m, a: Dictionary, hero) -> void:
	_hits = {}
	_aimed = false
	_from = m.world
	var what: String = {"which": "which", "give": "mask", "dance": "dance"}.get(str(a["id"]).get_slice(":", 1), "")
	if what != "":
		made[what] = int(made.get(what, 0)) + 1
		last[what] = t
	match doing():
		"dart":
			a1["dart"] = t + float(DART["every"][phase_of(m)]) * randf_range(0.9, 1.25)
		"three":
			act["rate"] = float(RATE[phase_of(m)])
			a1["leads"] = not a1.get("leads", true)
			act["step"] = clampf((m.world.distance_to(hero.world) - 4.2) / 2.0, 1.1, 2.5)
			if hall != null:
				hall.beat(1, m.world + m.face * 0.9)
		"come":
			sound(m, "prince_ring", 0.7)
		"dance":
			if hall != null:
				hall.call_guests(m.world.lerp(hero.world, 0.5))
			_told = ""
		"which":
			rents = maxi(rents, 3)
			_told = ""
			sound(m, "prince_ring", 0.7)
		"mask", "give":
			sound(m, "prince_mask_off", 0.6)
		"down":
			sound(m, "prince_down", 0.8)
	if a["id"] == "prince:give":
		m.call_line("No mask? Then wear mine.", 1.9)


func end(m, a: Dictionary, hero) -> void:
	match str(a["id"]).get_slice(":", 1):
		"three":
			next = A["bow"]
			m._cd = 0.0
		"bow":
			m._cd = 0.12
		"dart":
			m._cd = 0.05
		"dance":
			if _told == "taken":
				next = A["hold"]
				m._cd = 0.0
			else:
				if hall != null:
					hall.send_guests()
				great_end = t
				m._cd = 0.35
		"come":
			next = A["ask"]
			m._cd = 0.0
		"hold":
			_let_go(m, hero)
		"which":
			next = A["choose"]
			m._cd = 0.0
		"choose":
			_wrong(m)
		"all":
			_undouble(true)
			great_end = t
			m._cd = 0.5
		"stuck", "fling", "give":
			great_end = t
		"down":
			great_end = maxf(great_end, t - 4.0)


func broken(m, a: Dictionary, hero) -> void:
	match str(a["id"]).get_slice(":", 1):
		"hold":
			_let_go(m, hero, false)
		"which", "choose", "all":
			_undouble(false)


func died(m) -> void:
	_undouble(false)
	if worn >= 0.0:
		_mask_off(m, m.mgr.hero)
	if hall != null:
		hall.midnight(m)


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	# (in a check's bare room there is no hall, and nothing but his blade)
	if hall == null and doing() not in ["three", "bow", "dart"]:
		return
	match str(a["id"]).get_slice(":", 1):
		"three":
			_three(m, t0, t1, hero)
		"dart":
			var a0: float = DART["air"][0]
			var a9: float = DART["air"][1]
			if crossed(t0, t1, a0):
				sound(m, "prince_aside", 0.5)
			var d: float = float(DART["carry"]) * (clampf((t1 - a0) / (a9 - a0), 0.0, 1.0) - clampf((t0 - a0) / (a9 - a0), 0.0, 1.0))
			if d > 0.0:
				carry(m, Vector2(a1.get("way", Vector2.ZERO)) * d)
		"dance":
			_ask(m, t0, t1, hero)
		"come":
			_come(m, dt, hero)
		"hold":
			_hold(m, t0, t1, dt, hero)
		"fling":
			if crossed(t0, t1, 0.15) and _told == "hero":
				hero.knock(Vector2.from_angle(_way), 1.6)
		"which":
			_ring(m, t0, t1, hero)
		"all":
			_all(m, t0, t1, hero)
		"caught":
			_caught(m, t1, hero)
		"give":
			if crossed(t0, t1, float(MASK["fly"])) and hall != null:
				hall.fling_mask(m, hero)
				bare = true


# --- ONE, TWO, THREE ---

func _toward(m, d: float, least: float, hero) -> void:
	var to: Vector2 = hero.world - m.world
	var l := to.length()
	if l > least:
		carry(m, m.face * minf(d, l - least))


func _three(m, t0: float, t1: float, hero) -> void:
	var rate := float(act.get("rate", 1.0))
	if t1 > 0.2 and t0 < 0.42:
		_toward(m, float(act.get("step", 1.1)) * (minf(t1, 0.42) - maxf(t0, 0.2)) / 0.22, 1.5, hero)
	if t1 > 0.62 and t0 < 0.98:
		_toward(m, maxf(1.2, float(act.get("step", 1.2))) * (minf(t1, 0.98) - maxf(t0, 0.62)) / 0.36, 1.5, hero)
	if crossed(t0, t1, float(T3["one"]) - 0.06):
		sound(m, "prince_cut", 0.5)
	if crossed(t0, t1, float(T3["one"])):
		_arc(m, hero, float(REACH["cut"]), 1.15, "cut")
		if hall != null:
			if hall != null:
				hall.beat(2, m.world + m.face * 0.9)
	if crossed(t0, t1, float(T3["two"]) - 0.2):
		sound(m, "prince_turn", 0.65)
		_swish = m.mgr.sfx.last_player
	if crossed(t0, t1, float(T3["two"])):
		_arc(m, hero, float(REACH["turn"]), 2.2, "turn")
	# (the lane's own sound: its tick, 0.46 s after its beginning, falls on the moment the lane lies still, however quick his step is)
	if hall != null and crossed(t0, t1, maxf(float(T3["two"]) + 0.02, float(T3["land"]) - BLAZE * rate) - 0.46 * rate):
		sound(m, "prince_lane", 0.7)
	# (and what is left of his second cut gives way to that tick: it is the warning)
	if hall != null and _swish != null and crossed(t0, t1, maxf(float(T3["two"]) + 0.02, float(T3["land"]) - BLAZE * rate) - 0.12 * rate):
		if is_instance_valid(_swish) and _swish.playing and _swish.stream != null and str(_swish.stream.resource_path).get_file().begins_with("prince_turn"):
			_swish.volume_db -= 3.0
		_swish = null
	# (whoever keeps off and runs: every other time he strikes not at where they are but at where they are running to; the lane shows it)
	var goal: Vector2 = hero.world
	if a1.get("leads", false) and goal.distance_to(m.world) > 3.4 and _runs.length() > 2.0:
		goal += _runs.limit_length(5.0) * float(T3["lead"])
	# (as he turns, the window's own lane of light swings over the floor to the hero and follows him; then it lies still: there he lands, half a second later by the clock on the wall)
	if hall != null and not _aimed and t1 >= 0.62:
		var far: Vector2 = goal - m.world
		hall.seek(m.world, m.world + far.normalized() * (clampf(far.length(), 1.6, float(REACH["far"])) + float(REACH["past"])), float(REACH["half"]) + HERO_R * 0.5)
	if not _aimed and t1 >= maxf(float(T3["two"]) + 0.02, float(T3["land"]) - BLAZE * rate):
		_aimed = true
		_from = m.world
		var to: Vector2 = goal - m.world
		var l := clampf(to.length(), 1.6, float(REACH["far"]))
		if to.length() > 0.01:
			m.face = to.normalized()
		_spot = m.world + m.face * l
		if hall != null:
			if hall != null:
				hall.beat(3, _spot, BLAZE)
				hall.lane(m.world, _spot + m.face * float(REACH["past"]), float(REACH["half"]) + HERO_R * 0.5, BLAZE)
	if crossed(t0, t1, float(T3["off"]) - 0.02):
		sound(m, "prince_lunge", 1.0)
		preload("res://scripts/boss_voices.gd").cry(m, "effort")
		_from = m.world
	if t1 > float(T3["off"]) and t0 < float(T3["land"]):
		var go: float = maxf(0.0, _from.distance_to(_spot) - float(REACH["short"]))
		var k: float = (minf(t1, float(T3["land"])) - maxf(t0, float(T3["off"]))) / (float(T3["land"]) - float(T3["off"]))
		carry(m, m.face * go * k)
	# (and on past it, his heel tearing along the floor: whoever stands in that is struck too)
	if t1 > float(T3["land"]) and t0 < 1.85:
		var e := func(x: float) -> float: return 1.0 - pow(1.0 - clampf((x - float(T3["land"])) / 0.25, 0.0, 1.0), 2.0)
		carry(m, m.face * float(REACH["slide"]) * (e.call(t1) - e.call(maxf(t0, float(T3["land"])))))
	if crossed(t0, t1, float(T3["land"])):
		if hall != null:
			if hall != null:
				hall.landed(m, _spot)
		m.mgr.hero.kick(4.0)
		if _line(hero, _from, _spot + m.face * float(REACH["past"]), float(REACH["half"])) and open_to(hero):
			blow(m, hero, float(DMG["lunge"]))
			knock(hero, _from, 1.0)


func _arc(m, hero, r: float, half: float, what: String) -> void:
	var to: Vector2 = hero.world - m.world
	if _hits.has(what) or to.length() > r + HERO_R or (to.length() > 0.5 and absf(m.face.angle_to(to)) > half) or not open_to(hero):
		return
	_hits[what] = true
	blow(m, hero, float(DMG[what]), false)


static func _line(hero, a: Vector2, b: Vector2, half: float) -> bool:
	var d := b - a
	var k := clampf((hero.world - a).dot(d) / maxf(0.01, d.length_squared()), 0.0, 1.0)
	return hero.world.distance_to(a + d * k) <= half + HERO_R * 0.5


# --- MAY I HAVE THIS DANCE? ---

## Across the floor to whoever stands off, whirling: till he stands before them, or his breath is out.
func _come(m, dt: float, hero) -> void:
	var to: Vector2 = hero.world - m.world
	if to.length() > 0.2:
		m.face = to.normalized()
	if to.length() > 1.75:
		carry(m, m.face * minf(float(DANCE["swift"]) * dt, to.length() - 1.75))
	else:
		act["t"] = float(ACTS[A["come"]]["long"])


func _ask(m, _t0: float, t1: float, hero) -> void:
	# (his hand follows him a little, as a hand held out does)
	var to: Vector2 = hero.world - m.world
	if to.length() > 0.2 and t1 < 0.7:
		m.face = m.face.slerp(to.normalized(), 0.06).normalized()
		# (and he after it, a gliding step: no faster than one walks)
		if to.length() > 1.7 and t1 > 0.15:
			carry(m, m.face * minf(2.6 * (t1 - _t0), to.length() - 1.7))
	if t1 < float(DANCE["ask"]) - 1e-4 or _told != "":
		return
	if to.length() <= float(DANCE["reach"]) and open_to(hero) and hero._act not in ["leap"] and not (hero.roll != null and hero.roll.active()):
		_told = "taken"
		_mid = (m.world + hero.world) / 2.0
		_way = to.angle()
		_drift = (hall.middle() - _mid).normalized() * 0.5
		# (they come from the side he means to turn the other's back to)
		# (and from one of the four sides on which both of the pair are seen whole: the right, the left, the two below)
		var sides := [-45.0, -10.0, 100.0, 135.0].map(func(q): return deg_to_rad(q)).filter(func(q): return absf(angle_difference(q, _way)) > 1.2)
		_guests = sides[randi() % sides.size()]
		_shown = _way
		_was_at = [m.world, hero.world]
		hall.close_guests(_guests)
		sound(m, "prince_take", 0.7)
	else:
		_told = "missed"


func _hold(m, t0: float, t1: float, dt: float, hero) -> void:
	if not hero.alive or m.dead:
		next = -1
		act["t"] = float(ACTS[A["hold"]]["long"])
		return
	hero.held = maxf(hero.held, 0.12)
	# (the pair answers the first push at once: the hero's side of it swings the way he is pushed; let go of, the other leads)
	var push := pushed(hero)
	if t1 < float(DANCE["strike"]):
		# (with every beat he leads: a third of a turn toward the blades; the push brings the pair back)
		var beat := fposmod(t1, 0.8)
		if t1 > 0.8 and t1 < 2.75 and beat < 0.26:
			var lead := angle_difference(_way, _guests)
			_way += (1.0 if lead >= 0.0 else -1.0) * minf(absf(lead), 8.0 * dt)
		elif push != Vector2.ZERO:
			_way += clampf(angle_difference(_way, push.angle()), -float(DANCE["turn"]) * dt, float(DANCE["turn"]) * dt)
			_mid = hall.within(_mid + push * 0.9 * dt, 2.6)
		else:
			_way += clampf(angle_difference(_way, _guests), -float(DANCE["lead"]) * dt, float(DANCE["lead"]) * dt)
		_mid = hall.within(_mid + _drift * dt, 2.6)
	# (a pair at arm's length, hand in hand, going round the place between them; let be, they rock a little with the beats)
	var sway := 0.3 * sin(t1 / 1.6 * TAU) * smooth(clampf((float(DANCE["strike"]) - t1) * 2.5, 0.0, 1.0)) if push == Vector2.ZERO or absf(angle_difference(_way, push.angle())) < 0.05 else 0.0
	# (never the hero behind him, where nothing would be seen: past that place they go round in a blink)
	var up := -PI * 0.75
	var off := angle_difference(up, _way + sway)
	var clear := deg_to_rad(float(DANCE["clear"]))
	if absf(off) > 0.12:
		_kept = signf(off)
	var want := up + _kept * clear if absf(off) < clear else _way + sway
	_shown += clampf(angle_difference(_shown, want), -15.0 * dt, 15.0 * dt)
	var d := Vector2.from_angle(_shown)
	var apart := float(DANCE["apart"])
	var come := smooth(t1 / 0.22)
	m.world = (_was_at[0] as Vector2).lerp(_mid - d * apart / 2.0, come)
	m.face = d
	hero.world = (_was_at[1] as Vector2).lerp(_mid + d * apart / 2.0, come)
	hero._turn(-d)
	hero._place()
	for b in 4:
		if crossed(t0, t1, 0.8 * (b + 1)) and b < 3:
			hall.guests_step(b + 1)
			sound(m, "prince_beat", 0.5)
	if crossed(t0, t1, float(DANCE["strike"])):
		hall.guests_thrust()
		sound(m, "prince_guests", 0.8)
		var k := cos(angle_difference(_way, _guests))
		if k > 0.12:
			_told = "hero"
			hero._invuln = 0.0
			blow(m, hero, float(DMG["run"]), false)
			hero.kick(7.0)
		elif k < -0.12:
			_told = "him"
			hall.struck(m, 1.0, true)
			hero.kick(7.0)
			sound(m, "prince_stuck", 0.9)
			preload("res://scripts/boss_voices.gd").cry(m, "hurt")
			_lose(m, float(DANCE["his"]))
			rents = mini(6, rents + 1)
		else:
			_told = "nobody"


## The way the hero is pushed, on the floor: keys, a stick, a thumb; none, ZERO.
static func pushed(hero) -> Vector2:
	var keys := Input.get_vector("move_left", "move_right", "move_up", "move_down")
	return Iso.screen_dir_to_world(keys + hero.auto_dir)


func _lose(m, share: float) -> void:
	m.life = maxf(1.0, m.life - m.max_life * share)
	m._bar = 2.0


func _let_go(m, hero, whole := true) -> void:
	hero.held = 0.0
	if hall != null:
		hall.send_guests()
	great_end = t
	if not whole:
		return
	m._cd = 0.0
	if _told == "him":
		next = A["stuck"]
	else:
		next = A["fling"]


# --- WHICH ONE IS HE? ---

## One of the five who are only his clothes: a monster like any other to the hero's blows; one blow and there is nobody in it.
class Double extends "res://scripts/act3/hc.gd":
	var of
	var slot := 0
	var heat := 0.0
	var rents := 0
	var bare := false
	var hall = null
	func gait() -> Dictionary:
		return {"pace": 4.5, "cycle": 0.4, "setOff": 0.0, "halt": 0.0, "stopAt": 99.0, "slack": 1.0, "trueBack": true}
	func acts() -> Array:
		return []
	func step(m, dt: float, _hero) -> void:
		gt += dt
		var q: Dictionary = of.pose_of(slot + 1)
		m.world = q["at"]
		m.face = q["face"]
		m._set_list(q["list"])
		m._anim_t = q["t"] + (0.37 * slot if q["list"] == "idle" else 0.0)
	func flash_k(_m) -> float:
		return 0.0
	func call_to_chime(_m) -> void:
		pass
	func reachable(_m) -> bool:
		return not of.hidden()
	## (nobody in them: they fall in a heap at once, and are gone before the next thing begins)
	func shown(m) -> Dictionary:
		if not m.dead:
			return {}
		m.modulate.a = clampf((1.15 - m._dead_for) / 0.35, 0.0, 1.0) * (0.4 if hall != null and m._dead_for < 0.75 and hall.hides(m, m.mgr.hero) else 1.0)
		if m._dead_for > 1.2:
			m.mgr.take_off.call_deferred(m)
		return {"list": "die", "i": clampi(17 + int(m._dead_for * 24.0), 17, 36)}
	func died(m) -> void:
		if hall != null:
			hall.puff(m)
		of.took(m)


var _slot := 0
var _carried = null
var _turned := 0.0
var _round := Vector2.ZERO


## Where the one in place `i` (0 to 5) is, how he looks: [he himself in place `_slot`].
func place_of(i: int) -> Dictionary:
	var ang := (i * TAU / 6.0) + _turned
	var r := float(WHICH["r"])
	var k := 1.0
	if doing() == "which":
		k = smooth(float(act["t"]) / 0.45)
	var p := _round + Vector2.from_angle(ang) * r * k
	if doing() == "all" and float(act["t"]) > 0.55:
		p = p.lerp(_round, 0.55 * clampf((float(act["t"]) - 0.55) / 0.1, 0.0, 1.0))
	return {"at": p, "face": (_round - p).normalized() if k > 0.05 else Vector2(1, 0)}


func pose_of(slot: int) -> Dictionary:
	var q := place_of((_slot + slot) % 6)
	match doing():
		"which":
			q["list"] = "whirl"
			q["t"] = fmod(float(act["t"]) + slot * 0.11, 0.66)
		"all":
			q["list"] = "three"
			q["t"] = 0.95 + float(act["t"])
		_:
			q["list"] = "idle"
			q["t"] = t
	return q


func _ring(m, t0: float, t1: float, hero) -> void:
	if hall == null:
		return
	if t0 <= 0.0:
		_round = hall.within(hero.world, 3.3)
		# (they come to stand with a gap toward the player's eye, so that the hero is seen between them; and he never where he would face that eye and hide his cloak)
		_slot = [0, 1, 4, 5][randi() % 4]
		# (nothing over him or on him that the others have not: the runes he carries, what burns on him)
		_carried = m.carries
		m.carries = []
		for k in ["burn_t", "poison_t", "bleed_t", "chill_t", "shock_t"]:
			if m.get(k) != null:
				m.set(k, 0.0)
		for i in 5:
			var d = m.mgr.call_up("dancer", m.world, m.pack_id, m.face, {}, true)
			if d == null:
				continue
			var D := Double.new()
			D.of = self
			D.slot = i
			D.hall = hall
			d.h2 = D
			d.art = m.art
			d.life = 1.0
			d.max_life = 1.0
			d.xp = 0.0
			d.r = m.r
			d.title = ""
			d.set_meta("prince_double", true)
			d.set_meta("own_ring", true)
			doubles.append(d)
	var u := clampf(t1 / 0.95, 0.0, 1.0)
	_turned = PI * 5.0 / 12.0 - 3.4 * 0.95 * ((1.0 - u) - (1.0 - u * u * u) + (1.0 - u * u * u * u) / 2.0)
	# (the hero stands in the middle of it: what whirls about him moves with him till it stops)
	if t1 < 0.7:
		_round = _round.lerp(hall.within(hero.world, 3.3), 0.2)
	_stand(m)


func _stand(m) -> void:
	var q := place_of(_slot)
	m.world = q["at"]
	m.face = q["face"]


var _slip := -1.0

## One of the others is struck.
func took(d) -> void:
	doubles.erase(d)
	# (one swing that finds him and one of the others is the right one: judged a frame later)
	if doing() == "choose":
		_slip = t


func _wrong(m, _d = null) -> void:
	if _told != "":
		return
	_told = "wrong"
	next = A["all"]
	if act != null and doing() == "choose":
		act["t"] = float(ACTS[A["choose"]]["long"]) - 0.01
	if m != null:
		m._cd = 0.0


func _right(m) -> void:
	if _told != "":
		return
	_told = "right"
	preload("res://scripts/boss_voices.gd").cry(m, "hurt")
	made["right"] = int(made.get("right", 0)) + 1
	_undouble(true)
	act = null
	_to("stand")
	m.state = "chase"
	m._cd = 0.0
	next = A["down"]
	m.mgr.hero.kick(5.0)


func _undouble(fall: bool) -> void:
	if _carried != null and me != null and is_instance_valid(me):
		me.carries = _carried
		_carried = null
	var was := doubles
	doubles = []
	for d in was:
		if not is_instance_valid(d) or d.dead:
			continue
		d.set_meta("with_him", true)
		if fall:
			d.life = 0.0
			d._die()
		else:
			d.mgr.take_off(d)


func _all(m, t0: float, t1: float, hero) -> void:
	if t0 <= 0.0:
		_round = _round.lerp(hero.world, 1.0) if hero.world.distance_to(_round) < 2.2 else _round
		if hall != null:
			hall.ring(_round, 2.0, 0.65, _turned)
			sound(m, "prince_six", 0.8)
	# (their points follow him for a quarter of a second; then the light lies where they will meet, and he must be out of it)
	elif t1 < 0.24:
		_round = _round.lerp(hero.world, 0.4)
		if hall != null:
			hall.ring_at(_round)
	if crossed(t0, t1, 0.24) and hall != null:
		hall.beat(3, _round, 0.41)
	if crossed(t0, t1, 0.55):
		sound(m, "prince_lunge", 1.0)
		preload("res://scripts/boss_voices.gd").cry(m, "roar")
	_stand(m)
	if crossed(t0, t1, 0.65):
		hero.kick(7.0)
		if hero.world.distance_to(_round) < 2.0 and open_to(hero):
			blow(m, hero, float(DMG["thrust"]), false)


# --- THE CLOCK STRIKES ---

func _clock(m, dt: float, hero) -> void:
	if hall == null:
		return
	clock_t += dt
	match clock:
		0:
			# (in the last third the mask and the six come first)
			if _seen_life < 0.34 and (not made.has("mask") or int(made.get("which", 0)) < 2) or t < clock_at or not hero.alive or doing() in ["come", "dance", "hold", "stuck", "fling", "which", "choose", "all", "give", "down"] or worn >= 0.0 or next >= 0 or t - great_end < GAP:
				return
			clock = 1
			clock_t = 0.0
			hall.climb()
			sound(m, "prince_climb", 0.8)
		1:
			# (a hero near him as the hand comes up: he cannot keep from leaping at him)
			if clock_t >= float(CLOCK["climb"]) - float(CLOCK["leap"]) and doing() in ["", "bow", "dart", "three"] and not (doing() == "three" and float(act["t"]) > 1.0):
				if hero.world.distance_to(m.world) <= float(CLOCK["near"]) and m.sees_hero(hero) and doing() != "caught":
					act = null
					m.state = "chase"
					start_act(m, ACTS, A["caught"], hero)
					sound(m, "prince_lunge", 0.7)
			if clock_t < float(CLOCK["climb"]):
				return
			clock = 2
			clock_t = 0.0
			strokes += 1
			_cut = false
			_stood = hero.world
			_at = hero._act
			hall.strikes(strokes)
			sound(m, "prince_clock", 1.0)
			if strokes == 1:
				m.call_line("The clock strikes twelve!", 1.8)
			# (what he was at: his lunge catches him on one toe, all else is left where it was)
			if doing() == "three" and float(act["t"]) >= float(T3["off"]) - 0.1 and float(act["t"]) <= float(T3["land"]) + 0.12:
				act = null
				m.state = "chase"
				start_act(m, ACTS, A["caught"], hero)
				act["t"] = 0.3
			elif doing() != "caught":
				act = null
				m.state = "chase"
				start_act(m, ACTS, A["still"], hero)
			# (a move of the hero's begun before the stroke is stopped for him)
			hero.held = maxf(hero.held, 0.12)
		2:
			# (what he was at as it struck is forgiven him till it is over; only what he begins now counts)
			# (and no longer than six tenths of a second: one who hacks on and on is cut)
			if _at != "" and (hero._act != _at or clock_t > 0.6):
				_at = ""
			if clock_t < float(CLOCK["grace"]) or _at != "":
				_stood = hero.world
			elif not _cut and hero.alive and (hero.world.distance_to(_stood) > 0.16 or hero._act != ""):
				_cut = true
				hall.cuts(hero.world)
				hero.kick(6.0)
				sound(m, "prince_hand", 0.9)
				if strokes > 1 and open_to(hero):
					blow(m, hero, float(DMG["hand"]), false)
			if clock_t >= float(CLOCK["still"]):
				clock = 0
				clock_at = t + float(CLOCK["every"])
				great_end = t
				hall.goes_on()


## Caught by the stroke: on one toe, then not.
func _caught(m, t1: float, hero) -> void:
	if clock == 1:
		if t1 < 0.26:
			_toward(m, 0.12, 1.3, hero)
		return
	var u := clock_t
	if u >= float(CLOCK["tips"]) + 0.3:
		hall.cuts(m.world)
		hall.struck(m, 1.0, true)
		hero.kick(8.0)
		sound(m, "prince_hand", 1.0)
		_lose(m, float(CLOCK["his"]))
		rents = mini(6, rents + 1)
		made["cut"] = int(made.get("cut", 0)) + 1
		act = null
		m.state = "chase"
		m._cd = 0.0
		start_act(m, ACTS, A["down"], hero)


# --- WEAR MINE ---

## (prince_fight_hall.gd: the mask has come to him, or gone by)
func masked(m, hero, on: bool) -> void:
	if not on:
		bare = false
		return
	worn = 0.0
	_fast = 0.0
	_was = hero.world
	hall.wear(hero)
	sound(m, "prince_mask_on", 0.9)


func _worn(m, dt: float, hero) -> void:
	if worn < 0.0:
		return
	worn += dt
	var burn: float = hero.max_life * float(MASK["burn"]) * dt
	hero.life = maxf(1.0, hero.life - burn) if hero.alive else hero.life
	# (rolled off: whatever his own way of getting out of things is, he goes faster than he can run)
	var v: float = hero.world.distance_to(_was) / maxf(dt, 0.001)
	_was = hero.world
	_fast = _fast + dt if v > 7.5 else 0.0
	if worn >= float(MASK["long"]) or not hero.alive or m.dead or (worn >= float(MASK["off"]) and (_fast > 0.06 or hero._act == "lunge")):
		_mask_off(m, hero)
		return
	# (the whole ball after him, over whoever is in its way)
	var n: int = hall.trample(m)
	if n > 0:
		_lose(m, 0.012 * n)
		a1["trod"] = int(a1.get("trod", 0)) + n
		if int(a1["trod"]) >= 2 and doing() in ["", "dart", "three", "bow"]:
			a1["trod"] = -99
			act = null
			m.state = "chase"
			start_act(m, ACTS, A["down"], hero)
			hero.kick(6.0)


func _mask_off(m, hero) -> void:
	worn = -1.0
	bare = false
	great_end = t
	hall.unwear(hero)
	if not m.dead:
		sound(m, "prince_mask_back", 0.6)
		preload("res://scripts/boss_voices.gd").cry(m, "hurt")


# --- his pictures (monster.gd _show) ---

func shown(m) -> Dictionary:
	if m.dead:
		return {}
	match doing():
		"hold":
			return {"list": "pair", "i": int(float(act["t"]) * 10.0) % 8}
		"":
			m.face = _looks if _looks != Vector2.ZERO else m.face
			if t - _parry < 0.4:
				return {"list": "parry", "i": mini(7, int((t - _parry) * 20.0))}
		"all":
			return {"list": "three", "i": floori((0.95 + float(act["t"])) * 20.0)}
		"which", "come":
			return {"list": "whirl", "i": int(float(act["t"]) * 15.0) % 10}
		"choose":
			return {"list": "idle", "i": int(t * 5.0) % 12}
		"still":
			return {"list": "idle", "i": 3}
		"caught":
			if clock == 1 or float(act["t"]) < 0.3:
				return {"list": "leap", "i": mini(5, floori(float(act["t"]) * 20.0))}
			var u := clock_t - float(CLOCK["tips"])
			if u < 0.0:
				return {"list": "toe", "i": int(clock_t * 12.0) % 8}
			return {"list": "tip", "i": mini(5, floori(u * 20.0))}
	return {}
