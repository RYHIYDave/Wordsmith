## THE WORM OF THE SALT FLAT, FOUGHT (kind "saltworm"; salt.gd FIGHT, off). He is a boss as every other is (his bar, his name, his words,
## his blows by his own roll), run from here; what is seen of him is salt_worm.gd's moves and salt_deep.gd's reflection, on salt.gd's flat.
##   UNDER THE MIRROR IS HIS HOME. Down, nothing reaches him; he is seen swimming under the hero's feet, and where his point stops he comes
##     up. Up, he is struck wherever he stands out of the water: his place (`m.world`) is kept at whatever of him is nearest the hero.
##   THE SALT IS THE HERO'S. He cannot come up through it, so whoever stands on it is hung over and fallen on; it does not break under his
##     fall: he lies felled on it, open, and then it goes with him. Three dry out as each phase begins.
##   PHASE 1: HUNT (the wake; where it has the hero, or has lost its breath, the burst, and he stands there), FALL, ARCHES (each arch laid at
##     the hero as it comes), never the same twice running; after each he stands up beside the hero for STAND seconds, heaving slabs at him.
##   Every blow is told on the floor before it falls (`salt.tell`): the rounds drawn there are the rounds that strike.
##   PHASE 2 (from 66%): the same, and THE BREATH: he draws whoever is loose toward him, and his beam (salt_beam.gd) goes over the lake; what it
##     has burnt glows and bites a second after it. Never one plain sweep: BACK (there, and back past where it began), AGAIN (it stops, and
##     begins again beside the hero the other way), ON (it slows, and goes on round as far as he can turn). Each turn is told: his neck goes
##     back and fills, the lake splits that way, the line is laid where it goes next. Spent, his head lies on the water, open. HIS
##     YOUNG come up out of the broken places (the game's bog leeches in white, standing in), and slabs come from there between his moves.
##   PHASE 3 (from 33%): he waits no more. THE RUSH, every other move: arches, and out of the last straight into the breath. What he breaks
##     stays broken (salt.gd `keep`): black water, burning at its edge, that slows and bites; the salt over it holds.
##   HIS END as it was filmed.
extends "res://scripts/act1/act1.gd"

const Worm := preload("res://scripts/salt_worm.gd")
const Cine := preload("res://scripts/boss_cine.gd")
const Scene := preload("res://scripts/boss_cines/saltworm.gd")
const Ink := preload("res://scripts/salt_ink.gd")

## ALL HIS NUMBERS.
const N := {
	"name": "The Thirst",
	# (as the boss of a floor 25. The game's floors past 20 are its depths: life and blows as at Endless 1 (21), a third more each depth,
	# a depth for every three floors: main.gd DELVE, endless_strength)
	"power": 21.0, "tough": 1.4675,
	# (his kind's own, before that: beside the Moth's 780 x 1.5 x 0.8, 27 to 38)
	# (life: 1300 till the desert was joined; he is in reach a fifth of the time, and a careful Warrior never saw his end)
	"life": 880.0, "dmgMin": 28.0, "dmgMax": 38.0, "xp": 1400.0,
	"r": 1.45, "most": 0.2, "most_big": 0.34,
	# (his phases, by his life)
	"phases": [0.66, 0.33],
	# EACH BLOW: its share of his roll; how far it throws whoever it strikes, tiles
	"burst": {"dmg": 2.4, "throw": 2.6}, "fall": {"dmg": 2.9, "throw": 3.0},
	"gate_up": {"dmg": 1.9, "throw": 1.6}, "gate_in": {"dmg": 2.1, "throw": 1.6}, "crush": {"dmg": 2.8, "throw": 2.2},
	"slab": {"dmg": 1.8, "throw": 0.5},
	# (those that come out of the broken places while he is at something else: softer)
	"rained": {"dmg": 1.1, "throw": 0.3},
	# (a beam strikes no oftener than BEAM_AGAIN; open water bites every CRACK_EVERY, whoever stands in it)
	"beam": {"dmg": 1.7, "throw": 1.2}, "crack": {"dmg": 0.45, "throw": 0.0}, "beam_again": 0.8,
	# (the water boiling under his chin while he breathes: so far round him, so often)
	"boil": {"dmg": 0.7, "throw": 0.9}, "boil_r": 4.1, "boil_every": 0.6, "crack_every": 0.6, "beam_half": 0.75,
	# (what his beam has burnt bites as long as it glows: salt_beam.gd GLOWS)
	"burnt": {"dmg": 0.45, "throw": 0.0}, "burnt_every": 0.6,
	# THE BREATH: how far beside the hero it begins, and how far it goes (degrees), how fast (degrees a second, by phase; ON, once it has slowed);
	# how far past its beginning it comes BACK; how long each turn is told, and how long it is out before it comes AGAIN; how hard he draws
	"beside": 26.0, "round": 46.0, "pace": [34.0, 34.0, 38.0], "slow": 24.0, "past": 22.0, "turn_told": 0.55, "again_told": 0.85, "draw": 2.3, "spent": [3.0, 3.0, 2.0],
	# HIS YOUNG: how many at most, and how often he sends for them, by phase; their life and blows, shares of his own
	"young": [0, 3, 4], "young_every": 8.0, "young_life": 0.022, "young_hit": 0.3,
	# (slabs out of the broken places while he is at something else: how often, by phase)
	"rain": [0.0, 3.0, 2.4],
	# (how long each is told before it, seconds: at 4.6 tiles a second he is out of the widest in 0.6)
	"lock": 0.5, "slab_air": 1.15, "gate_lead": 0.85,
	# (how long he stands, and the slabs he heaves the while: when, from his head's coming round)
	"stand": [3.0, 2.8, 1.7], "slabs": [[0.3, 1.3, 2.3], [0.2, 0.95, 1.7, 2.4], [0.15, 0.8, 1.45]],
	# (how long a wake hunts at most; how long he swims between moves)
	"hunt": 4.6, "swim": 0.95,
	"first": 1.0, "scene_fall": 1.7,
}

var S = null
var W = null
var m = null
var hero = null
var clock := 0.0
var last := ""
var phase := 1
var _later: Array = []
var _life := 0.0
var _begun := false
var _lean := false
var _way := 0
var _rush := false
var _beam_at := -9.0
var _burnt_at := -9.0
var _ways: Array = []
var _crack_at := -9.0
var _boil_at := -9.0
var _young_at := 0.0
var _rain_at := 0.0
var _drew := false
## (the checks: every blow that struck the hero, and every move begun)
var log: Array = []
var made: Array = []


## Him alone on the flat (main.gd _build, FIGHT): the floor's own data made his.
## `pool`: the words found this deep; he carries WORDS of them, new each visit, and what they make of him as of any boss (shuffle_visit.gd
## boss_made: his name, Power's life and blows, Guarding's shield). `only`: these words instead (the checks; ["none"], none).
const Visit := preload("res://scripts/shuffle_visit.gd")
const WORDS := 3

## (how near him the floor's own packs may lie: his ground is his)
const CLEAR := 17.0

static func lay(map, data: Dictionary, pool: Array = [], only: Array = [], alone := true) -> void:
	map.depth = 20
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var ws: Array = Visit.draw_words(pool, WORDS, rng) if only.is_empty() else only.filter(func(w): return w != "none")
	var T: float = N["tough"]
	var life := roundf(float(N["life"]) * (1.0 + 0.4 * (float(N["power"]) - 1.0)) * T)
	var hit := (1.0 + 0.22 * (float(N["power"]) - 1.0)) * T
	data["defs"]["saltworm"] = {"kind": "saltworm", "name": N["name"], "life": N["life"], "dmgMin": N["dmgMin"], "dmgMax": N["dmgMax"], "speed": 0.0, "radius": N["r"],
		"range": 3.0, "windup": 0.8, "cooldown": 2.0, "xp": N["xp"], "ranged": false, "projSpeed": 0, "keepMax": 0, "element": "phys", "aoe": 0, "minDepth": 99, "weight": 0, "size": "boss"}
	var at: Dictionary = {"x": 65.0, "y": 65.0}
	# (his figure is never shown: the flat draws him; a small one of the game's stands in for it)
	var others: Array = [] if alone else (data["monsters"] as Array).filter(func(o): return Vector2(o["x"], o["y"]).distance_to(Vector2(at["x"], at["y"])) > CLEAR)
	data["monsters"] = [{"id": 1 if alone else 99999, "kind": "saltworm", "name": N["name"], "x": at["x"], "y": at["y"], "r": N["r"], "fx": 0.7071, "fy": 0.7071, "life": life, "maxLife": life,
		"dmgMin": float(N["dmgMin"]) * hit, "dmgMax": float(N["dmgMax"]) * hit, "speed": 0.0, "elite": false, "champion": false, "boss": true, "packId": -1, "xp": roundf(float(N["xp"]) * 6.0),
		"seed": 0.5, "figure": "skeleton", "words": ws, "half": [], "carries": ws.slice(0, 1)}]
	var W0: Dictionary = data["monsters"][0]
	var made := Visit.boss_made(W0, ws, data["defs"]["saltworm"], 21)
	var bare := Visit.boss_made(W0, [], data["defs"]["saltworm"], 21)
	W0["name"] = made["name"]
	for k in ["life", "maxLife", "dmgMin", "dmgMax"]:
		W0[k] = roundf(float(W0[k]) * float(made[k]) / float(bare[k]))
	W0["shield"] = roundf(float(W0["life"]) * float(made["shield"]) / float(made["life"]))
	data["monsters"].append_array(others)


func gait() -> Dictionary:
	return {"pace": 1.0, "cycle": 1.0, "setOff": 0.0, "halt": 0.0, "stopAt": 999.0, "slack": 1.0, "trueBack": false}


func shown(_m) -> Dictionary:
	return {"hide": true}


func aloft(_m) -> bool:
	return true


func seen_by(_m) -> bool:
	return true


func sighted(_m, _from: Vector2) -> bool:
	return true


func reachable(_m) -> bool:
	return W != null and not W.body().is_empty()


## His bar and his name, from his first coming up.
func hittable(_m) -> bool:
	return _begun


## (doors.gd _intro) Met: no wait and no card over an empty flat; his name comes with him, as he first comes up.
## (With his entrance in the game, boss_cine.gd plays it: boss_cines/saltworm.gd; on the game's own retry, neither.)
func cine_intro(mon) -> bool:
	return not Cine.takes(mon)


func hurt_voice(mon, dmg: float, crit: bool) -> void:
	if crit or dmg >= mon.max_life * 0.04:
		mon.mgr.voice("colossus_growl", 2.5, -3.0)


func tick(mon, dt: float, _dist: float, h) -> bool:
	m = mon
	hero = h
	if W == null:
		var main = m.mgr.main
		if main == null or main.salt == null or main.salt.worm == null:
			return true
		S = main.salt
		W = S.worm
		for c in W.struck.get_connections():
			W.struck.disconnect(c["callable"])
		W.struck.connect(_struck_by)
		W.ready_for(FIRST)
		# (those of his later moves: read beside the game, no frame waits for them)
		for g in SOON:
			Ink.fetch("worm_" + g)
		_then(2.5, func(): W.ready_for(SOON))
		_life = m.life
		_then(float(N["first"]) if S.scene_done == Vector2.INF else 0.0, _enter)
	m._bar = 0.0
	# (his time: slowed as every boss's is, by Stilling and by a chill)
	S.pace = m._tk * m.wind_chill()
	dt *= m.wind_chill()
	clock += dt
	for q in _later.duplicate():
		if clock >= q[0]:
			_later.erase(q)
			q[1].call()
	if m.life < _life - 0.5:
		W.flinch()
	_life = m.life
	_stand_where()
	_keep_out(dt)
	hero.surge_k = S.slow_at(hero.world) if S.salt_at(hero.world) == null else 1.0
	_between()
	_draw(dt)
	_sheets()
	_look_up(dt)
	return true


func _of(k: String) -> float:
	return float(N[k][phase - 1])


# --- his pictures held: no more than 45 MB of him at any moment ---

const FIRST := ["rise", "broken", "breath", "sway", "over1", "over2", "gate1", "felled1"]
const SOON := ["gate2", "felled2"]
var _held := 0

func _sheets() -> void:
	# (phase 2: his arches go one way only from here, and the breath's last pictures come)
	if phase >= 2 and _held < 2 and not W.busy("gate"):
		_held = 2
		W.let_go(["gate2"])
		Ink.fetch("worm_spent")
	# (phase 3: he hangs over from one side only)
	if phase >= 3 and _held == 2 and not W.busy("over"):
		_held = 3
		W.let_go(["over2", "felled2"])
	# (near his end: his death's, read beside the game)
	if _held == 3 and m.life < m.max_life * 0.22:
		_held = 4
		Ink.fetch("worm_death")


# --- what goes on between his moves ---

func _between() -> void:
	if not _begun or not hero.alive:
		return
	# (his beam)
	if clock - _beam_at >= float(N["beam_again"]):
		for q in W.rays():
			var c := Geometry2D.get_closest_point_to_segment(hero.world, q[0], q[1])
			if hero.world.distance_to(c) < float(N["beam_half"]) + 0.15 and open_to(hero):
				_beam_at = clock
				_strike("beam", c)
				break
	if clock - _burnt_at >= float(N["burnt_every"]) and clock - _beam_at >= float(N["burnt_every"]) and W.beam.hot(hero.world) and open_to(hero):
		_burnt_at = clock
		_strike("burnt", hero.world + Vector2(0.01, 0.0))
	for q in W.moves:
		if q["kind"] == "breath" and q.get("beam", 0.0) > 0.12:
			W._spray(q["at"] + Vector2.from_angle(randf() * TAU) * randf_range(1.8, float(N["boil_r"])), 3, 3.0, Color("#ff9ab4") if randf() < 0.5 else Color("#fff6f0"), 0.3)
			if hero.world.distance_to(q["at"]) < float(N["boil_r"]) and clock - _boil_at >= float(N["boil_every"]) and open_to(hero):
				_boil_at = clock
				_strike("boil", q["at"])
	if clock - _crack_at >= float(N["crack_every"]) and S.keep and S.sunk(hero.world) and open_to(hero):
		_crack_at = clock
		_strike("crack", hero.world + Vector2(0.01, 0.0))
	# (his young's dead sink soon: they would lie thirty seconds)
	for o in m.mgr.list:
		if is_instance_valid(o) and o.dead and o.has_meta("young") and o._dead_for > 1.4 and o._dead_for < 28.5:
			o._dead_for = 28.5
	# (his young, up out of the broken places)
	if int(N["young"][phase - 1]) > 0 and clock >= _young_at:
		_young_at = clock + float(N["young_every"])
		_young()
	# (slabs out of them, unless he stands and heaves his own)
	if _of("rain") > 0.0 and clock >= _rain_at:
		if not W.moves.any(func(q): return (q["kind"] == "stand" and q["t"] < Worm.BULGE + Worm.RISEN + float(q["stay"])) or (q.get("salt") != null and not q.has("broke"))):
			_rain_at = clock + _of("rain")
			var near: Array = S.broken.map(func(b): return b["at"]).filter(func(p): return p.distance_to(hero.world) < 13.0 and p.distance_to(hero.world) > 1.5)
			var from: Vector2 = near.pick_random() if not near.is_empty() else W.off(hero.world, randf_range(-6.0, 6.0), -5.0)
			S.tell(hero.world, 1.2, float(N["slab_air"]))
			W.heave(from, hero.world, float(N["slab_air"]), "rained")


## Whoever is loose drawn toward him while he draws in his breath.
func _draw(dt: float) -> void:
	var p: Array = W.pull()
	if p.is_empty() or hero._act == "lunge":
		return
	var d: Vector2 = p[0] - hero.world
	if d.length() > 3.0:
		hero._slide(d.normalized() * float(p[1]) / 3.4 * float(N["draw"]) * dt)


func _young() -> void:
	var here: int = m.mgr.list.filter(func(o): return is_instance_valid(o) and not o.dead and o.has_meta("young")).size()
	var from: Array = S.broken.filter(func(b): return b["at"].distance_to(hero.world) < 13.0 and b["at"].distance_to(hero.world) > 2.0)
	if from.is_empty():
		from = [{"at": W.off(hero.world, 5.0, -3.0)}, {"at": W.off(hero.world, -5.0, 2.0)}]
	for i in maxi(0, int(N["young"][phase - 1]) - here):
		var at: Vector2 = from[i % from.size()]["at"] + Vector2.from_angle(randf() * TAU) * 0.8
		_then(0.3 * i, func(): _one_young(at))


## (His own young: saltfolk/young.gd, the same that swim in packs on the flat; with the desert's own monsters off, `--ownfolk=0`, bog leeches.)
const Folk := preload("res://scripts/dunefolk/folk.gd")

func _one_young(at: Vector2) -> void:
	if m.dead or not is_instance_valid(m):
		return
	var d := {"kind": "leech", "name": "Young", "r": 0.35, "life": roundf(m.max_life * float(N["young_life"])), "maxLife": roundf(m.max_life * float(N["young_life"])),
		"dmgMin": m.dmg_min * float(N["young_hit"]), "dmgMax": m.dmg_max * float(N["young_hit"]), "speed": 2.6, "elite": false, "champion": false, "boss": false, "figure": "leech",
		"words": [], "half": [], "carries": []}
	if Folk.ON:
		d = Folk.as_one(d, "salt_worm", m.mgr._defs)
		d["name"] = "Young"
		if not m.mgr._figures.has("salt_worm"):
			m.mgr._info.merge(Folk.info())
			m.mgr._figures["salt_worm"] = load("res://scripts/baked_figure.gd").new(Folk.SALT_DIR, "salt_worm", m.mgr._info)
	var o = m.mgr.call_up_as(d, at, 77, hero.world - at)
	if o == null:
		return
	o.set_meta("young", true)
	if not Folk.ON:
		o.look = 1.5
	W._spray(at, 26, 5.0, Color("#fff6f0"), 0.7)
	W.throw_slabs(at, 4, 4.0, 0.3)
	S.ring(at, 60.0)
	W._say("colossus_tentacle", -8.0)


func _then(secs: float, fn: Callable) -> void:
	_later.append([clock + secs, fn])


## Where he is for whoever strikes at him: what of him stands nearest the hero; down, where he swims.
func _stand_where() -> void:
	var best := INF
	for q in W.body():
		var d: float = hero.world.distance_to(q[0]) - q[1]
		if d < best:
			best = d
			m.world = q[0]
			m.r = q[1]
	if best == INF and S.deep.way.size() > 0:
		m.world = S.deep.point()


## Nobody walks through him.
func _keep_out(dt: float) -> void:
	if hero._act == "lunge":
		return
	for q in W.body():
		var d: Vector2 = hero.world - q[0]
		var need: float = q[1] - 0.1
		if d.length() < need:
			var out := d.normalized() if d.length() > 0.05 else Vector2(0.7071, 0.7071)
			hero._slide(out * minf(need - d.length(), 9.0 * dt))


## The picture drawn up toward him while he stands over the hero.
func _look_up(_dt: float) -> void:
	var want := Vector2.ZERO
	for q in W.moves:
		match q["kind"]:
			"over":
				want = Vector2(26.0 * q["side"], -112.0)
			"breath":
				# (his mouth, where it all comes from, kept in the picture, however far down it the hero has gone)
				var o: Vector2 = Iso.to_screen(q["at"].x, q["at"].y) - Iso.to_screen(hero.world.x, hero.world.y)
				if o.length() < 640.0:
					want = Vector2(clampf(o.x * 0.35, -150.0, 150.0), clampf(o.y * 0.62 - 66.0, -185.0, 30.0))
			"stand", "burst":
				var o: Vector2 = Iso.to_screen(q["at"].x, q["at"].y) - Iso.to_screen(hero.world.x, hero.world.y)
				if o.length() < 420.0:
					want = Vector2(clampf(o.x * 0.3, -80.0, 80.0), clampf(o.y * 0.5 - 66.0, -120.0, 30.0))
			"gate":
				want = Vector2(0.0, -56.0)
	if want == Vector2.ZERO and not _lean:
		return
	_lean = true
	hero.lean = hero.lean.lerp(want, 0.06).round() if hero.lean.distance_to(want) > 9.0 else hero.lean.move_toward(want, 1.0)
	if want == Vector2.ZERO and hero.lean == Vector2.ZERO:
		_lean = false


# --- where he can come up ---

func _open(p: Vector2, r := 1.8) -> bool:
	return m.mgr.map.open_at(floori(p.x), floori(p.y)) and p.x + p.y > 46.0 and not S.salted(p, r)


## The first of these places (across the screen, down it, from the hero) where he can come up; INF, none.
func _place_by(at: Vector2, tries: Array) -> Vector2:
	for q in tries:
		var p: Vector2 = W.off(at, q[0], q[1])
		if _open(p):
			return p
	return Vector2.INF


## Salt dried out round the hero, clear of what lies already and of him: `n` of them.
func _salt(n: int) -> void:
	var a0 := randf() * TAU
	for i in n:
		for k in 14:
			var a := a0 + i * TAU / n + k * 0.45
			var p: Vector2 = W.off(hero.world, cos(a) * (6.6 + 0.35 * k), sin(a) * (6.2 + 0.35 * k))
			if not _open(p, 3.4) or S.salts.any(func(s): return s["at"].distance_to(p) < 6.0):
				continue
			S.dry(p, 1, i % 2 == 1)
			break


# --- HIS FIGHT ---

func _enter() -> void:
	_begun = true
	S.alone = Scene.SALT_INTRO
	if S.scene_done != Vector2.INF:
		_from_scene()
		return
	_salt(3)
	if m.mgr.main != null:
		m.mgr.main.boss_card(m.title, 2.6)
	var p := _place_by(hero.world, [[0.6, -5.2], [-0.6, -5.2], [3.0, -4.6], [-3.0, -4.6]])
	S.deep.from(W.off(hero.world, 12.0, 6.0))
	S.deep.swim(hero.world, p if p != Vector2.INF else hero.world, 1.5)
	_then(1.3, func(): _come_up(p if p != Vector2.INF else hero.world, _of("stand") * 0.7))


## The fight goes on out of his entrance's last picture: he hangs over the hero; the place under him is told; he falls.
func _from_scene() -> void:
	var spot: Vector2 = S.scene_done
	S.scene_done = Vector2.INF
	last = "fall"
	made.append([clock, "fall"])
	_salt(3)
	var tellt: float = N["scene_fall"]
	S.tell(spot, 2.6, tellt)
	S.deep.want = 0.0
	_then(tellt - 0.225 - (Worm.HANG - 0.34), func():
		for q in W.moves:
			q.erase("wait"))
	_then(tellt + 0.08, func(): _fallen(spot))


func _next() -> void:
	if m.dead:
		return
	if not hero.alive:
		_then(0.5, _next)
		return
	var now: int = 1 if m.life > m.max_life * float(N["phases"][0]) else (2 if m.life > m.max_life * float(N["phases"][1]) else 3)
	if now > phase:
		phase += 1
		_change()
		return
	var can: Array = [["hunt", "fall", "arches"], ["hunt", "fall", "arches", "breath"], ["hunt", "fall"]][phase - 1].filter(func(k): return k != last)
	var k: String = can.pick_random()
	if phase == 2 and not _drew:
		_drew = true
		k = "breath"
	if phase == 3:
		_rush = not _rush
		if _rush:
			k = "rush"
	# (on the salt nothing can come up under him: he is hung over)
	if S.salt_at(hero.world) != null and last != "fall" and k != "breath" and k != "rush":
		k = "fall"
	last = k
	made.append([clock, k])
	m.mgr.used["saltworm_" + k] = m.mgr.used.get("saltworm_" + k, 0) + 1
	m.call_out("saltworm:" + k)
	if k == "rush":
		_rush_go()
	else:
		call("_" + k)


## A PHASE BEGINS: round under the hero's feet, the whole flat shaken; three patches dry out, white and crackling; and he does not stop.
func _change() -> void:
	made.append([clock, "PHASE %d" % phase])
	m.mgr.used["saltworm_phase%d" % phase] = 1
	last = ""
	_ways.clear()
	S.keep = phase >= 3
	W._say("colossus_roar", 3.0)
	W._say("slab_quake", 0.0)
	hero.kick(9.0)
	_salt(3)
	_young_at = clock + 0.5
	_rain_at = clock + 0.4
	S.deep.swim(hero.world, W.off(hero.world, 5.0 * (1 if randf() < 0.5 else -1), 3.0), 0.9)
	for i in 8:
		S.ring(W.off(hero.world, randf_range(-6, 6), randf_range(-6, 6)), 72.0, randf() * 0.4)
	_then(0.85, _next)


## THE BREATH. He comes up well up the screen from the hero, draws in, and his beam goes over the water, one way and then otherwise.
func _breath() -> void:
	var at := _place_by(hero.world, [[0.6, -7.4], [-0.6, -7.4], [3.0, -7.0], [-3.0, -7.0], [0.0, -9.0], [5.5, -6.0], [-5.5, -6.0]])
	if at == Vector2.INF:
		_up_by(_of("stand"))
		return
	S.deep.swim(hero.world, at, 0.6)
	_then(0.45, func():
		S.tell(at, 1.9, float(N["lock"]) + Worm.BULGE)
		_then(float(N["lock"]), func(): _breathe(at)))


## (which way round `at` the hero is, degrees)
func _here(at: Vector2) -> float:
	var d: Vector2 = hero.world - at
	return clampf(rad_to_deg(atan2(d.x - d.y, d.x + d.y)), -40.0, 40.0)


func _breathe(at: Vector2) -> void:
	if _ways.is_empty():
		_ways = ["back", "again", "on"] if phase < 3 else ["again", "back"]
	var how: String = _ways.pop_front()
	made.append([clock, how])
	# (it begins beside the hero and comes toward him: whichever way there is more room to go)
	var here := _here(at)
	var s := 1.0 if here < 0.0 else -1.0
	var from := clampf(here - s * float(N["beside"]), -64.0, 64.0)
	var to := clampf(from + s * float(N["round"]), -64.0, 64.0)
	var pace := _of("pace")
	var go := func(a: float, b: float, v: float) -> Dictionary: return {"secs": maxf(0.1, absf(b - a) / v), "from": a, "to": b, "on": true}
	var plan: Array = [{"secs": 0.22, "from": from, "to": from, "on": true}, go.call(from, to, pace)]
	var turn: float = N["turn_told"]
	match how:
		"back":
			var past := clampf(from - s * float(N["past"]), -64.0, 64.0)
			plan.append({"secs": turn, "from": to, "to": to, "on": true, "then": past})
			plan.append(go.call(to, past, pace))
		"on":
			plan.append({"secs": turn, "from": to, "to": to, "on": true, "then": s * 64.0})
			plan.append(go.call(to, s * 64.0, float(N["slow"])))
		"again":
			turn = N["again_told"]
			# (where it begins again is settled as it goes out: beside the hero, wherever he is by then)
			plan.append({"secs": turn, "from": to, "to": to, "on": false, "then": to})
			plan.append(go.call(to, to - s * float(N["round"]), pace))
	plan.append({"secs": 0.2, "from": plan[-1]["to"], "to": plan[-1]["to"], "on": true})
	var m2: Dictionary = W.breath_as(at, plan, _of("spent"))
	_then(Worm.BULGE, func(): S.deep.want = 0.0)
	var t0 := Worm.BULGE + Worm.RISEN + Worm.TURN
	_then(t0, func():
		# (where it begins, told while he draws in; and the water under his chin, told, and boiling as long as he breathes)
		_tell_line(at, from, Worm.SUCK + 0.1)
		S.tell(at, float(N["boil_r"]), Worm.SUCK))
	t0 += Worm.SUCK
	_then(t0, func(): S.tell(at, float(N["boil_r"]), m2["long"]))
	_then(t0 + float(plan[0]["secs"]) + float(plan[1]["secs"]), func():
		if how == "again":
			var now := _here(at)
			var a := clampf(now + s * float(N["beside"]), -64.0, 64.0)
			var b := clampf(a - s * float(N["round"]), -64.0, 64.0)
			plan[2]["to"] = a
			plan[2]["then"] = b
			plan[3]["from"] = a
			plan[3]["to"] = b
			plan[4]["from"] = b
			plan[4]["to"] = b
			_tell_line(at, a, turn + 0.1)
		else:
			var w := signf(float(plan[2]["then"]) - to)
			_tell_line(at, to + w * 11.0, turn))
	_then(t0 + float(m2["long"]) + 0.55 + _of("spent") + 0.7, _next)


func _tell_line(at: Vector2, deg: float, secs: float) -> void:
	var q: Array = Worm.line_at(at, deg)
	S.tell(q[0], float(N["beam_half"]), secs, q[1])


## THE RUSH: arches, and out of the last of them straight into the breath.
func _rush_go() -> void:
	_arches(3, true)


## He comes up at `p` and stands: told, the round he breaks open strikes.
func _come_up(p: Vector2, stay: float) -> void:
	S.tell(p, 1.9, float(N["lock"]) + Worm.BULGE)
	S.deep.to(p)
	_then(float(N["lock"]), func():
		_way = (_way + 1) % 3
		W.stand(p, stay, _way if phase < 3 or _way != 2 else 0)
		_then(Worm.BULGE + 0.02, func(): S.deep.want = 0.0)
		for t in N["slabs"][phase - 1]:
			if t < stay - 0.4:
				_then(Worm.BULGE + Worm.RISEN + t, func(): _slab(p))
		_then(Worm.BULGE + Worm.RISEN + Worm.LOOK_UP + stay + 0.15, _next))


## A slab heaved at where the hero is going.
func _slab(from: Vector2) -> void:
	if not hero.alive:
		return
	var at: Vector2 = hero.world
	var d := at - from
	S.tell(at, 1.2, float(N["slab_air"]))
	# (from beside him, never up across his face)
	W.heave(W.off(from, (3.1 if W.off(Vector2.ZERO, 1.0, 0.0).dot(d) >= 0.0 else -3.1), 0.5), at, float(N["slab_air"]))


## Up beside the hero, for the hero's blows.
func _up_by(stay: float) -> void:
	var p := _place_by(hero.world, [[1.6, -2.9], [-1.6, -2.9], [3.3, -1.4], [-3.3, -1.4], [3.4, 1.0], [-3.4, 1.0], [0.0, -5.0], [5.0, 0.0], [-5.0, 0.0]])
	if p == Vector2.INF:
		_next()
		return
	S.deep.swim(hero.world.lerp(p, 0.25), p, 0.6)
	_then(0.45, func(): _come_up(p, stay))


## HUNT: off from under the hero's feet to the edge of sight, and back at the hero on the water.
func _hunt() -> void:
	var side := 1.0 if randf() < 0.5 else -1.0
	var from := _place_by(hero.world, [[9.2 * side, -2.2], [-9.2 * side, -2.2], [8.0 * side, 4.0], [-8.0 * side, 4.0], [9.2 * side, 1.0]])
	if from == Vector2.INF:
		_arches()
		return
	S.deep.swim(hero.world, from, float(N["swim"]))
	_then(float(N["swim"]), func():
		W.wake(from, float(N["hunt"]), _caught)
		_track())


func _track() -> void:
	if S.wake.is_empty():
		return
	S.deep.to(S.wake["tip"])
	# (bare salt before him: the line dies on it, and he goes up over whoever stands there)
	if S.salt_at(S.wake["tip"] + S.wake["dir"] * 0.8) != null:
		for q in W.moves.duplicate():
			if q["kind"] == "wake":
				W._end(q)
		S.wake = {}
		W._spray(S.deep.point(), 30, 4.0, Color("#fffaf2"), 1.0)
		W._say("mirror_crack", -4.0)
		_fall()
		return
	_then(0.0, _track)


func _caught(p: Vector2) -> void:
	if not _open(p, 1.6):
		_fall()
		return
	_come_up(p, _of("stand"))


## FALL: up the screen from the hero, over; down on where the hero was.
func _fall() -> void:
	if last != "fall":
		last = "fall"
		made.append([clock, "fall"])
	var side0 := _side_over(hero.world)
	S.deep.swim(hero.world, W.off(hero.world, -Worm.SPOT.x * (side0 if side0 != 0 else 1), -Worm.SPOT.y), 0.7)
	_then(0.7, func():
		# (the place is where the hero is as he begins to come up: his hole goes with it)
		var spot: Vector2 = hero.world
		var side := _side_over(spot)
		if side == 0:
			# (no water to come up through there: at the hero by another way)
			_up_by(_of("stand"))
			return
		var hole: Vector2 = W.off(spot, -Worm.SPOT.x * side, -Worm.SPOT.y)
		if S.deep.point().distance_to(hole) > 0.5:
			S.deep.swim(S.deep.point().lerp(hole, 0.5), hole, 0.3)
		# (his hole told, and the place under him from the moment he stands over it)
		S.tell(hole, 1.9, Worm.BULGE + 0.1)
		W.over(spot, side)
		_then(Worm.BULGE, func(): S.deep.want = 0.0)
		_then(Worm.BULGE + Worm.RISEN, func(): S.tell(spot, 2.6, Worm.PART + Worm.HANG + 0.225))
		_then(Worm.BULGE + Worm.RISEN * 0.5, func(): _slab(hole))
		_then(Worm.BULGE + Worm.RISEN + Worm.PART + Worm.HANG + 0.3, func(): _fallen(spot)))


## From which side he can hang over `spot`: 1 the right, -1 the left, 0 neither.
func _side_over(spot: Vector2) -> int:
	var first := 1 if fmod(clock, 2.0) < 1.0 else -1
	# (from the right only in his last phase: the other's pictures are let go)
	for s in ([first, -first] if phase < 3 else [1]):
		if _open(W.off(spot, -Worm.SPOT.x * s, -Worm.SPOT.y), 1.7):
			return s
	return 0


func _fallen(spot: Vector2) -> void:
	var down: bool = W.moves.any(func(q): return q["kind"] == "over" and q.get("salt") != null)
	_then(Worm.FELLED + 0.7 if down else 0.7, func():
		S.deep.from(spot)
		if phase == 3:
			_next()
		else:
			_up_by(_of("stand")))


## ARCHES: three in a row across the screen; each laid at the hero as it comes; told where it leaves the water and where it goes in; the
## last of a row to the left comes down flat along its line.
func _arches(n := 3, rush := false) -> void:
	# (from the right only once his second phase has begun: the other's pictures are let go)
	var way := -1 if randf() < 0.65 or phase > 1 else 1
	# (the first at the edge of sight, the second's head down on the hero, the third up beside him)
	var from: Vector2 = W.off(hero.world, -way * 14.4, 0.0)
	S.deep.swim(hero.world, from, float(N["swim"]))
	_then(float(N["swim"]) - 0.2, func():
		_then(0.4, func(): S.deep.want = 0.0)
		_arch(from, way, n, rush))


func _arch(near: Vector2, way: int, left: int, rush: bool) -> void:
	# (his next hole: on along his way from where he went in, and over toward the hero as far as he can turn)
	var o: Vector2 = Iso.to_screen(hero.world.x, hero.world.y) - Iso.to_screen(near.x, near.y)
	var b := clampf(o.y / Worm.PXB, -3.4, 3.4)
	var at := Vector2.INF
	for e in [0.0, 1.8, -1.8, 3.6, -3.6, 5.4, -5.4]:
		var p: Vector2 = W.off(near, 0.0, b + e)
		if at == Vector2.INF and _open(p, 1.5) and _open(_far_end(p, way), 1.5):
			at = p
	if at == Vector2.INF:
		if rush:
			_breath()
		else:
			_up_by(_of("stand"))
		return
	var end := _far_end(at, way)
	var lead: float = N["gate_lead"]
	var falls := left == 1 and way < 0
	S.tell(at, 1.6, lead)
	S.tell(end, 1.9, lead + Worm.LEAD * 0.86)
	_then(lead - 0.02, func(): W.gates(at, 1, way, falls))
	if falls:
		_then(lead + 0.75, func(): S.tell(W.off(at, 0.0, 0.8), 1.5, Worm.LEAD + 0.2, W.off(end, 0.0, 0.8)))
	if left > 1:
		_then(lead + Worm.LEAD * 0.86 - 0.45, func(): _arch(W.off(end, way * Worm.GAP, 0.0), way, left - 1, rush))
	else:
		_then(lead + Worm.LEAD + (1.9 if falls else 0.75), func():
			S.deep.from(end)
			if rush:
				_breath()
			elif phase == 3:
				_next()
			else:
				_up_by(_of("stand")))


static func _far_end(p: Vector2, way: int) -> Vector2:
	return Worm.off(p, absf(Worm.GATE.x) * way, Worm.GATE.y * way)


# --- what strikes ---

func _struck_by(kind: String, at: Vector2, far: float) -> void:
	if m == null or m.dead or hero == null or not is_instance_valid(hero) or not N.has(kind) or kind == "beam":
		return
	var p: Vector2 = hero.world
	var from := at
	if kind == "crush":
		from = Geometry2D.get_closest_point_to_segment(p, W.line[0], W.line[1])
		far = 1.5
	if p.distance_to(from) > far or not open_to(hero):
		return
	_strike(kind, from)


## The most a blow of his takes of a whole hero, whatever word he carries (hero.gd _hurt_by; Precise and Bleeding made every slab two fifths of
## one, and five of them the hero's end): himself coming down on the hero, or a slab of what he throws.
func most() -> float:
	return N["most_big"] if m.fear_move in ["fall", "burst", "crush"] else N["most"]


func _strike(kind: String, from: Vector2) -> void:
	var p: Vector2 = hero.world
	var B: Dictionary = N[kind]
	var before: float = hero.life + hero.barrier
	m.fear_move = kind
	blow(m, hero, float(B["dmg"]))
	m.fear_move = ""
	var how: Dictionary = hero.last_blow
	log.append([clock, kind, before - hero.life - hero.barrier, "blocked" if how.get("blocked", false) else ("dodged" if how.get("dodged", false) else "")])
	var out: Vector2 = (p - from).normalized() if p.distance_to(from) > 0.05 else -hero.face
	if float(B["throw"]) > 0.0:
		hero.knock(out, B["throw"])


## His end: whatever he was at is left, his young fall with him, the water mends, and he goes as he was filmed, by the hero.
func died(mon) -> void:
	_later.clear()
	S.untell()
	W.clear()
	S.deep.want = 0.0
	S.pace = 1.0
	S.ended = true
	S.mend_all(5.0)
	hero.surge_k = 1.0
	W.let_go(["over1", "over2", "gate1", "gate2", "felled1", "felled2", "sway", "spent"])
	for o in mon.mgr.list.duplicate():
		if is_instance_valid(o) and o != mon and o.has_meta("young"):
			if not o.dead:
				o._die()
			o._dead_for = maxf(o._dead_for, 28.3)
	# (his length along the flat, up the screen from the hero, off the horizon)
	var at: Vector2 = W.off(hero.world, 0.6, -4.2)
	if at.x + at.y < 52.0:
		at = W.off(hero.world, 0.6, 4.6)
	W.death(at)
	mon.mgr.used["saltworm_death"] = 1


## (monster.gd _die) How long his death plays: what he drops is held till then.
func death_long() -> float:
	return 8.6
