## THE CHAINED ONE'S NEW FIGHT (floor 3's boss; the owner's yes to his page, 23 Dec 2026: docs/audit/2026-12-23/chained-fight/fight_drawn.png, the hook gone and
## THE SWEEP in its place). OFF: `--chainedfight=1` turns it on for a run (main.gd), and CHAINED_ANEW with it, whose painter his pictures are of. With it off he
## fights as chained.gd has him. A CHAIN HAS A LENGTH: that is his whole fight.
##   ON THE CHAIN (form 0). A great chain runs from his collar to THE POST in the middle of the pit. He goes no further from it than it lets him; the floor is worn
##     pale as far as his claws reach (reach()).
##     THE LOOSE CHAIN (`lash`, his everyday blow, about half of all he does): the chain of his wrist across and back; turned to the hero till AIM_TILL before each.
##       A column between them: it winds round it and holds him by the arm (`caught`).
##     THE END OF THE CHAIN (`charge`): he runs at the hero, faster than he is, ahead of the way he goes. The chain ends: `yank`, on his back, open. And THE POST GIVES
##       half a tile that way each time, GIVES times at most.
##     ROUND THE POST (`round`): once round it on the end of his chain, whoever is within it is swept. Led round it by the hero he winds himself up (`wound`), shorter
##       with each turn, till he is fast to it (`bound`, open), and tears round it to get off.
##     THE SWEEP (`sweep`): the hero outside his circle longer than AWAY: twice round over his head, then the loose chain at its whole length flat over the hall once
##       round, as far as the walls. Swiped over at the right moment, or a column stood behind: it holds HIM. Whom it catches is dragged in, and gets one plain blow.
##   THE CAGE BREAKS (at CAGE_AT of his life: form 1): it bursts, he roars, every fire goes out. THE DARK, DARK_FOR seconds at most, or till a blow lights a fire basket.
##     BY HIS NOSE: he goes along the way the hero WALKED, and leaps where it ends (`maul`). A swipe leaves none; the way cold, he casts about. Struck, he knows where the hero is.
##   LOOSE (at LOOSE_AT, three quarters of his life, the owner's word: form 2; the cage goes shortly before): he tears the post out and it is his: THE SLAM and THE TOW, which drags him after it. Each column it strikes breaks stone off it, four
##     sizes; of the bare ring he has nothing: he sits and looks at it.
##   HIS END: he goes to the gate, and his chains drag him down.
## What is seen of the chain, the post, the columns, the fires and the dark is chained_fight_fx.gd's; his pictures' own numbers chained_fight_marks.gd's.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const CO := preload("res://scripts/chained.gd")
const Anew := preload("res://scripts/chained_anew.gd")
const Marks := preload("res://scripts/chained_fight_marks.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const HERO_R := 0.3
const SHORE := preload("res://scripts/shore/ship_shore.gd")

## His life against today's (450 at floor 3, before the floor's own scale), and how hard each of his blows is against his roll (boss_fear.gd's "hit" on top).
const LIFE := 2.1
const HIT := {"lash": 0.2, "sweep": 0.3, "charge": 0.7, "round": 0.6, "maul": 0.6, "snap": 0.3, "slam": 0.85, "towed": 0.7}
## The great moves: never the same one again within GREAT seconds. `first`: from the fight's (or his form's) beginning.
const GREAT := 14.0
## ON HIS SHORE (`ashore`; in the prison all this stays off) his great moves come up close too, and the lash no more than IN_A_ROW times one after
## another, nor oftener than OF_ALL of all he does: after a great one a lash, then whichever great one he has made least; nothing due, the soonest.
const SHORE_GREAT := 9.0
const IN_A_ROW := 2
const OF_ALL := 0.4
const ACTS := [
	{"id": "lash", "clip": "lash", "near": 0.0, "far": 3.9, "first": 0.0}, {"id": "sweep", "clip": "wind", "near": 0.0, "far": 16.0, "first": 1.0},
	{"id": "charge", "clip": "charge", "near": 0.0, "far": 14.0, "first": 3.0}, {"id": "round", "clip": "gather", "near": 0.0, "far": 6.0, "first": 9.0},
	{"id": "maul", "clip": "maul", "near": 0.0, "far": 1.7, "first": 0.0}, {"id": "cage", "clip": "cage", "forced": true, "near": 0.0, "far": 0.0, "first": 0.0},
	{"id": "tear", "clip": "tear", "forced": true, "near": 0.0, "far": 0.0, "first": 0.0}, {"id": "slam", "clip": "slam", "near": 0.0, "far": 9.0, "first": 1.0},
	{"id": "towed", "clip": "heave", "near": 0.0, "far": 9.0, "first": 6.0}, {"id": "caught", "clip": "caught", "near": 0.0, "far": 0.0, "first": 0.0},
	{"id": "yank", "clip": "yank", "near": 0.0, "far": 0.0, "first": 0.0}, {"id": "bound", "clip": "bound", "near": 0.0, "far": 0.0, "first": 0.0},
	{"id": "sat", "clip": "sat", "near": 0.0, "far": 0.0, "first": 0.0},
]
const OPEN := ["caught", "yank", "bound", "sat"]
const CAGE_AT := 0.9
const LOOSE_AT := 0.75
const DARK_FOR := 20.0
## (on his shore: the sky opens again by itself)
const SHORE_DARK := 4.0
## (tiles: how far his neck may go from the post, how much further his claws reach; the post's give, and how often)
const CHAIN := [3.3, 4.2]
const CLAWS := 2.5
const GIVE := 0.5
const GIVES := 5
const AWAY := 2.0
const FromFar := preload("res://scripts/from_far.gd")
## (his pace by how free he is, tiles a second; by his nose; at a run)
const PACE := [1.7, 2.1, 2.7]
const NOSE := 3.1
## (seconds without a trail before he casts about for the hero)
const COLD := 1.2
const RUN := 6.6
const STOP := 1.55
## THE LASH, on its pictures' clock (30 a second; `rate` times as fast): its two blows; he turns with the hero till AIM_TILL before each.
const LASH := {"rate": 1.15, "hits": [26.0 / 30.0, 52.0 / 30.0], "long": 2.2, "reach": 4.15, "half": 0.95, "after": 0.75}
const AIM_TILL := 0.5
const CAUGHT := 2.0
## THE SWEEP: wound up; once round; from where the chain bites (nearer to him it goes over one); how much of a turn before the hero it begins
const SWEEP := {"wind": 1.05, "round": 1.3, "near": 0.9, "far": 15.0, "lead": 0.45, "rest": 0.45, "drag": 15.0}
const CHARGE := {"set": 0.6, "ahead": 0.4, "r": 1.05, "most": 1.7}
const YANK := {"long": 2.8, "up": 2.1}
const ROUND := {"gather": 0.8, "round": 1.25, "r": 2.6, "claws": 1.5, "rest": 0.35}
const BOUND_FOR := 2.2
const MAUL := {"hit": 0.46, "long": 1.0, "ahead": 1.35, "r": 1.35}
const CAGE := {"burst": 1.5, "dark": 1.95, "long": 3.0, "r": 2.4}
const TEAR := {"out": 1.5, "long": 2.6}
## (loose, there is no staying out of his reach: the chain runs out through his hands, `out` tiles of it, for whoever keeps off)
const SLAM := {"hit": 0.98, "long": 2.4, "at": 4.6, "out": 8.0, "least": 4.0, "r": 2.2, "lock": 0.4, "under": 0.95}
const TOWED := {"heave": 0.8, "turn": 1.15, "turns": 1.5, "r": 4.0, "out": 6.9, "band": 1.35, "pace": 3.4}
const SAT_FOR := 2.2

var act = null
var cds: Array = []
var form := 0
var mode := "stand"
var gt := 0.0
## (where the pit is: its middle, and how far its walls are from it; the post; how often it has given)
var mid := Vector2.INF
var half := Vector2(12, 12)
var post := Vector2.INF
var given := 0
## (how he is wound round it: radians, more than a turn and the chain is short)
var wound := 0.0
var _way_was := INF
## Its columns: {at, hp (2 whole, 1 cracked, 0 gone)}; its fire baskets: {at, lit}.
var columns: Array = []
var baskets: Array = []
var dark := 0.0
## 4: all its stone on it; 0: the ring alone.
var stone := 4
var fell := -1.0
var fx = null
## (what of his blows is seen from far off, before they fall: chained_signs.gd)
var signs = null
## The way the hero WALKED: [where, when], broken by a swipe.
var trail: Array = []
var _hero_was := Vector2.INF
var _swiped := 0.0
var _hero_v := Vector2.ZERO
var _away := 0.0
var _knows := 0.0
var _cold := 0.0
var _clock := 0.0
var _co := CO.new()
var _life_was := -1.0
## How often each of his moves was made, and how often it struck (the checks).
var used := {}
var struck := {}
## (his choosing on the shore: what he chose last, how many lashes one after another, of how many moves in all, the great one before)
var ashore := false
var _last := ""
var _row := 0
var _chosen := 0
var _lashes := 0
var _great := ""
var given_way := Vector2.ZERO


static func on() -> bool:
	return Anew.CHAINED_FIGHT


static func index(id: String) -> int:
	for i in ACTS.size():
		if ACTS[i]["id"] == id:
			return i
	return -1


# --- THE PIT ---------------------------------------------------------------------------------------------------------------------------------------------

func begun(m) -> void:
	(func() -> void:
		if is_instance_valid(m) and m.mgr != null and m.mgr.perils != null and fx == null:
			lay(m)).call_deferred()


## The post, the columns and the fires, laid in the middle of whatever hall he stands in.
func lay(m) -> void:
	if mid != Vector2.INF or m.mgr == null or m.mgr.map == null:
		return
	var map = m.mgr.map
	var box := Rect2()
	for r in map.rooms:
		var q := Rect2(float(r["x"]), float(r["y"]), float(r["w"]), float(r["h"]))
		if q.has_point(m.world):
			box = q
	if box.size.x < 8.0 or box.size.y < 8.0:
		box = Rect2(m.world - Vector2(10, 10), Vector2(20, 20))
	half = Vector2(minf(box.size.x, 28.0), minf(box.size.y, 28.0)) / 2.0
	mid = box.get_center()
	post = mid
	var k := minf(1.0, minf(half.x, half.y) / 12.0)
	for d in [Vector2(-1, -1), Vector2(1, -1), Vector2(1, 1), Vector2(-1, 1)]:
		var at: Vector2 = (mid + d * 4.7 * k).floor() + Vector2(0.5, 0.5)
		if map.walkable(int(at.x), int(at.y)):
			columns.append({"at": at, "hp": 2, "since": -9.0})
			_stand(map, at, true)
	for d in [Vector2(-9.5, 2.0), Vector2(5.0, -9.0), Vector2(9.0, 5.0), Vector2(-5.0, 9.0)]:
		var at: Vector2 = mid + d * Vector2(half.x, half.y) / 12.0
		if map.walkable(int(at.x), int(at.y)):
			baskets.append({"at": at, "lit": true})
	# (on his shore what is seen of it is the shore's: shore/shore_fight.gd)
	ashore = m.mgr.main != null and m.mgr.main.prison_anew is SHORE
	fx = load("res://scripts/shore/shore_fight.gd" if ashore else "res://scripts/chained_fight_fx.gd").new()
	fx.begin(m, self)
	signs = preload("res://scripts/boss_signs.gd").begin("res://scripts/chained_signs.gd", m, self)


## (a column's tile holds a body and a shot, as a wall does; broken, it is floor again)
func _stand(map, at: Vector2, up: bool) -> void:
	var i: int = int(at.y) * map.w + int(at.x)
	map.walk[i] = 0 if up else 1
	map.shut[i] = 1 if up else 0


func reach() -> float:
	return CHAIN[mini(form, 1)] + CLAWS


## How far his neck may be from the post now: wound round it, less.
func leash() -> float:
	return maxf(0.9, float(CHAIN[mini(form, 1)]) - 0.55 * maxf(0.0, absf(wound) - PI * 0.7))


func inside(p: Vector2) -> bool:
	return p.distance_to(post) <= reach()


## (at three quarters he tears the post out, and that is not skipped, however hard he is struck: he is not brought under it till the post is out)
func life_floor(m) -> float:
	return m.max_life * LOOSE_AT if form < 2 and fell < 0.0 else 0.0


## A column struck by his chain, or by the stone (`by` 2: gone at once).
func _hit_column(m, c: Dictionary, by: int) -> void:
	c["hp"] = maxi(0, int(c["hp"]) - by)
	c["since"] = _clock
	if int(c["hp"]) == 0:
		_stand(m.mgr.map, c["at"], false)
		_break(m, c["at"], false)
		_sound(m, "cf_column", -2.0)


## The standing column between `a` and `b`, null if none (`w`: how near the way must pass it).
func between(a: Vector2, b: Vector2, w := 0.6) -> Variant:
	for c in columns:
		if int(c["hp"]) <= 0:
			continue
		var d := b - a
		var u: float = (c["at"] - a).dot(d) / maxf(0.01, d.length_squared())
		if u > 0.12 and u < 1.0 and (a + d * u).distance_to(c["at"]) <= w:
			return c
	return null


## A blow of the hero's on the floor there (perils.gd floor_blow): a dead fire basket by it burns again, and the dark is over.
func floor_blow(m, at: Vector2, rad: float) -> void:
	if dark <= 0.0:
		return
	for b in baskets:
		if not b["lit"] and at.distance_to(b["at"]) <= rad + 0.7:
			_light(m, b)
			return


func _light(m, b) -> void:
	dark = 0.0
	for q in baskets:
		q["lit"] = q == b or form >= 2 or q["at"].distance_to(b["at"]) < 0.1
	_sound(m, "cf_fire_on", -3.0)


# --- EACH STEP -------------------------------------------------------------------------------------------------------------------------------------------

func step(m, dt: float, hero) -> void:
	if mid == Vector2.INF:
		lay(m)
		if mid == Vector2.INF:
			return
	_clock += dt
	if cds.is_empty():
		for a in ACTS:
			cds.append(float(a["first"]) if not ashore or a["id"] != "round" else 3.5)
		m.max_life *= LIFE
		m.life *= LIFE
		_life_was = m.life
		m._cd = 0.6
	for k in cds.size():
		cds[k] -= dt
	_watch(m, dt, hero)
	if act != null and m.state != "act":
		_break_off(m, hero)
	# (the post is torn out AT three quarters of his life, not when he has done with what he is at)
	if act != null and form == 1 and m.life <= m.max_life * LOOSE_AT and act["id"] != "tear" and not (FromFar.one(m.mgr.hero) and act["id"] == "sweep"):
		_break_off(m, hero)
		_end(m, 0.0)
	if act != null:
		_step_act(m, dt, hero)
		_tether(m)
		return
	m._cd -= dt * m.rage()
	m.state = "chase"
	# (come from his entrance, farther off than his chain is long: he goes back into his circle on his own feet, drawn, and does nothing else)
	var back: Vector2 = post - m.world
	if form < 2 and back.length() > leash() + 0.7:
		var stood: Vector2 = m.world
		_walk(m, dt, back, 3.4, back)
		# (caught on a thing or a corner on that way he would stand there for good, and be brought no lower than three quarters of his life: nothing holds him on it)
		if m.world.distance_to(stood) < 3.4 * dt * 0.5:
			m.world = stood + back.normalized() * 3.4 * dt
		return
	var want := _choose(m, hero)
	if want != "":
		_start(m, want, hero)
		if ashore:
			_count(want)
			# (in the dark, near enough to smell: he leaps at where the hero stands)
			if want == "maul":
				act["leap"] = hero.world
				trail.clear()
				_sound(m, "cf_grunt", -4.0)
		return
	if dark > 0.0 and form == 1:
		_nose(m, dt, hero)
	else:
		_go(m, dt, hero)
	_tether(m)


## What he knows of the hero: the way he walked, whether he is outside his circle, whether he has just struck him.
func _watch(m, dt: float, hero) -> void:
	var at: Vector2 = hero.world
	if _hero_was == Vector2.INF:
		_hero_was = at
	var step := at - _hero_was
	_hero_was = at
	var fast: bool = step.length() > 0.45 or hero._act == "lunge"
	_swiped = 0.16 if fast else maxf(0.0, _swiped - dt)
	_hero_v = _hero_v.lerp(step / maxf(dt, 0.001) if not fast else Vector2.ZERO, minf(1.0, dt * 9.0))
	if fast and not trail.is_empty() and trail[-1] != null:
		trail.append(null)
	elif not fast and step.length() > 0.004 and (trail.is_empty() or trail[-1] == null or at.distance_to(trail[-1][0]) > 0.34):
		trail.append([at, _clock])
	while trail.size() > 60 or (not trail.is_empty() and trail[0] != null and _clock - float(trail[0][1]) > 6.0) or (not trail.is_empty() and trail[0] == null):
		trail.pop_front()
	var out: bool = not inside(at) if form < 2 else at.distance_to(m.world) > 6.2
	# (from_far.gd, off: a step into his circle and out again does not make him forget who keeps away)
	_away = _away + dt if out and hero.alive else (maxf(0.0, _away - dt * 0.7) if FromFar.one(m.mgr.hero) and hero.alive and at.distance_to(m.world) > 4.5 else 0.0)
	_knows = 1.6 if m.life < _life_was - 0.01 else maxf(0.0, _knows - dt)
	_life_was = m.life
	if dark > 0.0:
		dark = maxf(0.0, dark - dt)
		if dark == 0.0:
			for b in baskets:
				b["lit"] = true
			_sound(m, "cf_fire_on", -6.0)
	# (how he is wound round the post)
	if form < 2:
		var d: Vector2 = m.world - post
		if d.length() > 0.45:
			var a := d.angle()
			if _way_was != INF and (act == null or str(act["id"]) != "round"):
				wound += wrapf(a - _way_was, -PI, PI)
			_way_was = a


func _choose(m, hero) -> String:
	if form == 0 and m.life < m.max_life * CAGE_AT:
		return "cage"
	if form == 1 and m.life <= m.max_life * LOOSE_AT:
		# (from_far.gd, off: his life held at three quarters, one who stands off has the chain once more before the post comes out: else his two changes, one after the other, ask nothing of
		# them for ten seconds)
		if FromFar.one(m.mgr.hero) and hero.alive and hero.world.distance_to(m.world) > 4.6 and hero.world.distance_to(m.world) < 16.0 and cds[index("sweep")] <= 0.0:
			return "sweep"
		return "tear"
	if form < 2 and absf(wound) > PI * 0.7 and leash() <= 1.25:
		return "bound"
	if not hero.alive or m._cd > 0.0:
		return ""
	var dist: float = hero.world.distance_to(m.world)
	if dist > 17.0:
		return ""
	var ready := func(id: String) -> bool:
		var a: Dictionary = ACTS[index(id)]
		return cds[index(id)] <= 0.0 and dist >= float(a["near"]) and dist <= float(a["far"])
	# (from_far.gd, off: one who stands off as it begins has the chain at once, not a run his own chain stops short of them)
	if (_away >= AWAY or FromFar.one(m.mgr.hero) and form < 2 and dist > 4.6) and ready.call("sweep"):
		return "sweep"
	var smells: bool = dark > 0.0 and form == 1
	# (on his shore: the fires just out he cannot see where, so once all the way round; then by his nose, a lash and a leap by turns)
	if smells and ashore and _great != "round" and ready.call("round") and hero.world.distance_to(post) < float(ROUND["r"]) + float(ROUND["claws"]):
		return "round"
	if smells and ashore and (_last == "lash" or _enough()):
		if (_knows > 0.0 or dist < 1.5) and dist < 2.6:
			return "maul"
	if smells:
		return "lash" if (_knows > 0.0 or dist < 1.5) and dist < 2.6 else ""
	if ashore:
		return _by_turns(m, hero, dist, ready)
	if form == 2 and stone > 0:
		if ready.call("towed") and _clock - fell > 3.5:
			return "towed"
		if ready.call("slam"):
			return "slam"
	if form < 2:
		if ready.call("charge") and not (FromFar.one(m.mgr.hero) and dist > 5.4) and between(m.world, hero.world, 0.9) == null:
			return "charge"
		if ready.call("round") and hero.world.distance_to(post) < float(ROUND["r"]) + float(ROUND["claws"]):
			return "round"
	if ready.call("lash"):
		return "lash"
	return ""


## Whether another lash now would be one too many.
func _enough() -> bool:
	return _row >= IN_A_ROW or _chosen >= 3 and _lashes + 1 > (_chosen + 1) * OF_ALL


func _count(id: String) -> void:
	if not id in ["lash", "sweep", "charge", "round", "maul", "slam", "towed"]:
		return
	_chosen += 1
	_last = id
	if id == "lash":
		_row += 1
		_lashes += 1
	else:
		_row = 0
		_great = id


## (on his shore) A great one, a lash, another great one: which.
func _by_turns(m, hero, dist: float, ready: Callable) -> String:
	var lash: bool = ready.call("lash") and not _enough()
	if lash and _last != "lash":
		return "lash"
	var best := ""
	var soon := ""
	for id in (["slam", "towed", "sweep"] if form == 2 else ["sweep", "charge", "round"]):
		if id == _great:
			continue
		if id in ["slam", "towed"] and (stone <= 0 or dist > 9.0) or id == "towed" and _clock - fell <= 3.5:
			continue
		if id == "charge" and (FromFar.one(m.mgr.hero) and dist > 5.4 or dist > 14.0 or between(m.world, hero.world, 0.9) != null):
			continue
		if id == "round" and hero.world.distance_to(post) >= float(ROUND["r"]) + float(ROUND["claws"]):
			continue
		if cds[index(id)] <= 0.0 and (best == "" or int(used.get(id, 0)) < int(used.get(best, 0))):
			best = id
		if cds[index(id)] < 6.0 and (soon == "" or cds[index(id)] < cds[index(soon)]):
			soon = id
	if best != "":
		return best
	if lash:
		return "lash"
	return soon if dist <= 3.9 else ""


func _start(m, id: String, hero) -> void:
	var i := index(id)
	var a: Dictionary = ACTS[i]
	var to: Vector2 = hero.world - m.world
	if not id in ["caught", "yank", "bound", "sat", "round"] and to.length() > 0.05:
		m.face = to.normalized()
	m.state = "act"
	act = {"i": i, "id": id, "t": 0.0, "rate": float(LASH["rate"]) if id == "lash" else 1.0, "hit": false, "s": 1.0 if randf() < 0.5 else -1.0, "a": 0.0, "clip": "", "at": hero.world, "seen": false}
	used[id] = int(used.get(id, 0)) + 1
	m.mgr.used[id] = m.mgr.used.get(id, 0) + 1
	cds[i] = (SHORE_GREAT if ashore else GREAT) if id in ["sweep", "charge", "round", "slam", "towed"] else 0.0
	# (from_far.gd, off: while the post holds him nothing else of his comes as far: the chain again, sooner)
	if FromFar.one(m.mgr.hero) and id == "sweep" and form < 2 and to.length() > 4.6:
		cds[i] = 4.0
	_clip(m, str(a["clip"]), 0.0)
	match id:
		"sweep":
			_away = 0.0
			_sound(m, "cf_wind")
		"charge":
			_sound(m, "cf_grunt", -4.0)
		"round":
			act["a"] = (m.world - post).angle()
			act["r"] = maxf(0.8, (m.world - post).length())
			if absf(wound) > PI * 0.7:
				act["s"] = -signf(wound)
			m.face = _along(act["a"], act["s"])
			_sound(m, "cf_taut")
		"bound":
			_sound(m, "cf_taut")
		"cage":
			_sound(m, "cf_cage")
		"tear":
			_sound(m, "cf_tear")
			m.call_line("MINE!", 1.6)
		"slam", "towed":
			_sound(m, "cf_heave", -3.0)
		"yank":
			_sound(m, "cf_yank")
		"sat":
			_sound(m, "cf_thud", -3.0)


## His picture: list `l`, `t` seconds into it.
func _clip(m, l: String, t: float) -> void:
	if act != null and act["clip"] != l:
		act["clip"] = l
		if m.art.lazy:
			m.art.want(l, m.art.side_of(m.face.x, m.face.y)[0])
		m._set_list(l, true)
	m._anim_t = t


## A SPIN list: he faces `way`; his side the nearest of eight, and what is left of it by the picture (an eighth of a side each).
func _spin(m, l: String, way: float) -> void:
	var side := floorf(way / (PI / 4.0) + 1e-4)
	var left := way - side * PI / 4.0
	# (the pictures turn him to HIS LEFT, which on the floor is the way angles fall)
	var k := 0
	if left > PI / 32.0:
		side += 1.0
		k = clampi(roundi((PI / 4.0 - left) / (PI / 16.0)), 0, 3)
	m.face = Vector2.from_angle(side * PI / 4.0)
	_clip(m, l, (k + 0.5) * 0.05 if k > 0 else 0.001)
	act["way"] = way


static func _along(a: float, s: float) -> Vector2:
	return Vector2.from_angle(a + s * PI / 2.0)


func _turn(m, hero) -> void:
	var to: Vector2 = hero.world + _hero_v * 0.12 - m.world
	if to.length() > 0.05:
		m.face = to.normalized()


func _end(m, after: float) -> void:
	act = null
	m.state = "chase"
	mode = "stand"
	gt = 0.0
	m._cd = after
	m._set_list("idle", true)


func _then(m, id: String, hero) -> void:
	act = null
	_start(m, id, hero)


func _break_off(m, hero) -> void:
	act = null
	mode = "stand"
	hero.held = 0.0


func _step_act(m, dt: float, hero) -> void:
	var t0: float = act["t"]
	act["t"] = t0 + dt * float(act["rate"])
	var t: float = act["t"]
	match str(act["id"]):
		"lash": _lash(m, t0, t, hero)
		"sweep": _sweep(m, t0, t, dt, hero)
		"charge": _charge(m, t0, t, dt, hero)
		"round": _round(m, t0, t, dt, hero)
		"maul": _maul(m, t0, t, hero)
		"cage": _cage(m, t0, t, hero)
		"tear": _tear(m, t0, t, hero)
		"slam": _slam(m, t0, t, hero)
		"towed": _towed(m, t0, t, dt, hero)
		"caught":
			_clip(m, "caught", fmod(t, 0.8))
			if t >= CAUGHT:
				_end(m, 0.35)
		"yank":
			_clip(m, "yank", minf(t, 2.79))
			if t0 < 0.36 and t >= 0.36:
				_puff(m, m.world, 3)
				_sound(m, "cf_thud")
			if t >= float(YANK["long"]):
				_end(m, 0.2)
		"bound":
			_clip(m, "bound", fmod(t, 0.9))
			if t >= BOUND_FOR:
				_then(m, "round", hero)
		"sat":
			_clip(m, "sat", minf(t, 2.19))
			if t >= SAT_FOR:
				_end(m, 0.3)


static func _at(t0: float, t1: float, at: float) -> bool:
	return t0 < at and t1 >= at


## THE LOOSE CHAIN, across and back.
func _lash(m, t0: float, t: float, hero) -> void:
	_clip(m, "lash", minf(t, float(LASH["long"]) - 0.01))
	var rate: float = LASH["rate"]
	for i in 2:
		var h: float = LASH["hits"][i]
		if t < h - AIM_TILL * rate and (i == 0 or t > float(LASH["hits"][0]) + 0.2):
			_turn(m, hero)
		if _at(t0, t, h - 0.1 - 0.1 * rate):
			_sound(m, "cf_swing", -5.0)
		if not _at(t0, t, h):
			continue
		var c: Variant = between(m.world, hero.world)
		if c != null and m.world.distance_to(c["at"]) < float(LASH["reach"]) + 0.3 and m.face.dot((c["at"] - m.world).normalized()) > 0.8:
			_catch(m, c, hero)
			return
		var r := CO.from_figure(m.world, m.face, 1, hero.world)
		if r.x > -0.3 and r.x <= float(LASH["reach"]) and absf(r.y) <= float(LASH["half"]) + HERO_R:
			_blow(m, hero, "lash")
			hero.kick(2.0)
		var tip := CO.beside(m.world, m.face, 1, 3.3, 0.0)
		m.mgr.perils.list.append({"kind": "co_puff", "x": tip.x, "y": tip.y, "k": i, "t": 0.0})
	# (the hero gone from before him, the backhand is not made at the air)
	if t > float(LASH["hits"][0]) + 0.28 and t < float(LASH["hits"][1]) - 0.45 and hero.world.distance_to(m.world) > 5.2:
		_end(m, 0.05)
		return
	if t >= float(LASH["long"]):
		_end(m, float(LASH["after"]))


## His chain wound round a column: it holds him by the arm.
func _catch(m, c: Dictionary, hero) -> void:
	m.face = (c["at"] - m.world).normalized()
	_hit_column(m, c, 1)
	_sound(m, "cf_wrap")
	hero.kick(2.0)
	_then(m, "caught", hero)
	act["col"] = c


## THE SWEEP.
func _sweep(m, t0: float, t: float, dt: float, hero) -> void:
	var w: float = SWEEP["wind"]
	if act.has("drag"):
		_drag_in(m, t, dt, hero)
		return
	if t < w:
		_clip(m, "wind", t)
		if t < w - 0.12:
			_turn(m, hero)
		# (heard before it is seen)
		if _at(t0, t, w - 0.55) and not ashore:
			_sound(m, "cf_sweep")
		return
	if ashore and _at(t0, t, w):
		# (on the sand its height comes 0.58 s into it: there the furrow passes the hero, SWEEP lead)
		_sound(m, "cf_sweep")
	if not act["seen"]:
		act["seen"] = true
		# (from the far side of him, so that it is seen coming)
		act["a"] = (hero.world - m.world).angle() - float(act["s"]) * TAU * float(SWEEP["lead"])
		act["from"] = m.world
	var u0 := clampf((t0 - w) / float(SWEEP["round"]), 0.0, 1.0)
	var u := clampf((t - w) / float(SWEEP["round"]), 0.0, 1.0)
	var s: float = act["s"]
	var a0: float = float(act["a"]) + s * TAU * u0
	var a1: float = float(act["a"]) + s * TAU * u
	act["now"] = a1
	act["out"] = clampf((t - w) / 0.22, 0.0, 1.0)
	_spin(m, "swing", a1)
	if u0 < 1.0 and hero.alive and not act["hit"]:
		var d: Vector2 = hero.world - m.world
		if s * wrapf(d.angle() - a0, -PI, PI) >= -0.02 and s * wrapf(d.angle() - a1, -PI, PI) <= 0.02 and u > 0.05:
			act["hit"] = true
			var c: Variant = between(m.world, hero.world, 0.75)
			if c != null:
				_catch(m, c, hero)
				return
			if d.length() > float(SWEEP["near"]) and _swiped <= 0.0 and hero._invuln <= 0.0:
				_blow(m, hero, "sweep")
				hero.kick(3.0)
				_sound(m, "cf_wrap")
				act["drag"] = t
				return
	if t >= w + float(SWEEP["round"]) + float(SWEEP["rest"]):
		_end(m, 0.25)


## Caught by it, he is dragged in hand over hand, and gets one plain blow.
func _drag_in(m, t: float, dt: float, hero) -> void:
	var d: Vector2 = hero.world - m.world
	_spin(m, "swing", d.angle())
	act["now"] = d.angle()
	if not hero.alive or d.length() <= 1.35 or t - float(act["drag"]) > 1.4:
		hero.held = 0.0
		_then(m, "maul", hero)
		return
	hero.held = maxf(hero.held, 0.06)
	_co._drag(m, hero, hero.world - d.normalized() * minf(float(SWEEP["drag"]) * dt, d.length() - 1.25))


## THE END OF THE CHAIN.
func _charge(m, t0: float, t: float, dt: float, hero) -> void:
	var set_: float = CHARGE["set"]
	if t < set_:
		_clip(m, "charge", 0.02)
		var lead: Vector2 = hero.world + _hero_v * (float(CHARGE["ahead"])) - m.world
		if lead.length() > 0.05:
			m.face = lead.normalized()
		return
	_clip(m, "charge", fmod(t - set_, 0.5))
	if fmod(t0 - set_, 0.25) > fmod(t - set_, 0.25):
		_puff(m, m.world, 1)
	# (he bends his way a little after one who only walks)
	var to: Vector2 = hero.world - m.world
	if to.length() > 0.8:
		var off := wrapf(to.angle() - m.face.angle(), -PI, PI)
		m.face = m.face.rotated(clampf(off, -1.3 * dt, 1.3 * dt))
	var ease := clampf((t - set_) / 0.18, 0.3, 1.0)
	_co._carry(m, m.face * RUN * ease * dt)
	if not act["hit"] and hero.alive and to.length() < float(CHARGE["r"]) + HERO_R and m.face.dot(to.normalized()) > -0.2 and _swiped <= 0.0:
		act["hit"] = true
		_blow(m, hero, "charge")
		_co._knock(m.world, hero, 1.2)
		hero.kick(4.0)
	var d: Vector2 = m.world - post
	if d.length() >= leash() - 0.05 and d.dot(m.face) > 0.0:
		# (his neck stops, and the rest of him goes on)
		var c: Variant = between(m.world, m.world + m.face * 2.4, 0.8)
		if given < GIVES:
			given += 1
			if ashore:
				m.mgr.sfx.play("moor_anchor_give", 0.0)
			given_way = m.face * GIVE
			var np := post + given_way
			if absf(np.x - mid.x) < half.x - 6.0 and absf(np.y - mid.y) < half.y - 6.0:
				post = np
		hero.kick(5.0)
		m.mgr.perils.list.append({"kind": "co_snap", "x": post.x, "y": post.y, "r": 1.0, "t": 0.0})
		if fx != null:
			fx.jerked()
		_then(m, "yank", hero)
		if c != null:
			_hit_column(m, c, 1)
		return
	if t > set_ + float(CHARGE["most"]):
		_end(m, 0.2)


## ROUND THE POST, on the end of his chain.
func _round(m, t0: float, t: float, dt: float, hero) -> void:
	var g: float = ROUND["gather"]
	var s: float = act["s"]
	if t < g:
		_clip(m, "gather", minf(t, 0.79))
		act["r"] = move_toward(float(act["r"]), float(ROUND["r"]), dt * 2.4)
		m.world = _clear_at(m, post + Vector2.from_angle(act["a"]) * float(act["r"]))
		m.face = _along(act["a"], s)
		return
	var turn: float = TAU * dt / float(ROUND["round"]) * s
	var a0: float = act["a"]
	act["a"] = a0 + turn
	act["done"] = float(act.get("done", 0.0)) + absf(turn)
	m.world = _clear_at(m, post + Vector2.from_angle(act["a"]) * float(ROUND["r"]))
	m.face = _along(act["a"], s)
	_clip(m, "round", fmod(t - g, 0.5))
	if fmod(t0 - g, 0.16) > fmod(t - g, 0.16):
		_puff(m, m.world, 1)
	if not act["seen"]:
		act["seen"] = true
		_sound(m, "cf_grunt")
	if _at(t0, t, g + 0.45):
		_sound(m, "cf_round")
	var d: Vector2 = hero.world - post
	if hero.alive and _clock - float(act.get("last", -9.0)) > 1.2 and d.length() < float(ROUND["r"]) + float(ROUND["claws"]) and s * wrapf(d.angle() - a0, -PI, PI) >= -0.35 and s * wrapf(d.angle() - float(act["a"]), -PI, PI) <= 0.35 and _swiped <= 0.0:
		act["last"] = _clock
		act["hit"] = true
		_blow(m, hero, "round")
		_co._knock(post, hero, 1.4)
		hero.kick(3.0)
	if float(act["done"]) >= TAU + (absf(wound) if absf(wound) > PI else 0.0) * 0.6:
		wound = 0.0
		_way_was = INF
		_end(m, float(ROUND["rest"]))


func _clear_at(m, p: Vector2) -> Vector2:
	return p if m.mgr.clear(p.x, p.y, 0.35) else m.world


## ONE PLAIN BLOW with both fists.
func _maul(m, t0: float, t: float, hero) -> void:
	_clip(m, "maul", minf(t, 0.99))
	var at: Vector2 = act["leap"] if act.has("leap") else CO.beside(m.world, m.face, 1, float(MAUL["ahead"]), 0.0)
	if act.has("leap") and t < float(MAUL["hit"]):
		var d: Vector2 = at - m.world
		if d.length() > 1.2:
			_co._carry(m, d.normalized() * minf(d.length() - 1.2, 7.0 * (t - t0)))
			m.face = d.normalized()
	if _at(t0, t, float(MAUL["hit"])):
		if hero.alive and hero.world.distance_to(at) <= float(MAUL["r"]) + HERO_R and _swiped <= 0.0:
			_blow(m, hero, "maul")
			_co._knock(m.world, hero, 0.8)
		_puff(m, at, 2)
		hero.kick(3.0)
		_sound(m, "cf_thud", -1.0)
	if t >= float(MAUL["long"]) + (0.7 if act.has("leap") else 0.0):
		_end(m, 0.25)


## THE CAGE BREAKS; and the first open roar he has had in years.
func _cage(m, t0: float, t: float, hero) -> void:
	_clip(m, "cage", minf(t, 2.99))
	if _at(t0, t, float(CAGE["burst"])):
		if hero.world.distance_to(m.world) <= float(CAGE["r"]):
			_blow(m, hero, "snap")
			_co._knock(m.world, hero, 1.2)
		m.mgr.perils.list.append({"kind": "co_snap", "x": m.world.x, "y": m.world.y, "r": float(CAGE["r"]), "t": 0.0})
		hero.kick(6.0)
		_sound(m, "cf_roar")
		if fx != null:
			fx.roared()
	if _at(t0, t, float(CAGE["dark"])):
		for b in baskets:
			b["lit"] = false
		dark = SHORE_DARK if ashore else DARK_FOR
		trail.clear()
		_sound(m, "cf_fire_out", -2.0)
	if t >= float(CAGE["long"]):
		form = 1
		_away = 0.0
		cds[index("charge")] = 6.0
		cds[index("round")] = 0.0 if ashore else 9.0
		wound = 0.0
		_become(m, "chained1")
		_end(m, 0.3)


## THE POST TORN OUT.
func _tear(m, t0: float, t: float, hero) -> void:
	if t0 == 0.0:
		dark = 0.0
		for b in baskets:
			b["lit"] = true
		# (from the post away: the chain over his shoulder)
		var d: Vector2 = m.world - post
		m.face = d.normalized() if d.length() > 0.3 else Vector2(1, 0)
		act["way"] = m.face.angle()
	_clip(m, "tear", minf(t, 2.59))
	if t < float(TEAR["out"]) and (post - m.world).length() < 2.2:
		_co._carry(m, m.face * 1.6 * (t - t0))
	if _at(t0, t, float(TEAR["out"])):
		fell = _clock
		stone = 4
		if hero.world.distance_to(post) <= 2.0:
			_blow(m, hero, "snap")
			_co._knock(post, hero, 1.2)
		_break(m, post, true)
		hero.kick(7.0)
		_sound(m, "cf_post_out")
	if t >= float(TEAR["long"]):
		form = 2
		_away = 0.0
		cds[index("slam")] = 0.4
		cds[index("towed")] = 6.0
		_become(m, "chained2")
		_end(m, 0.25)


## THE SLAM: the stone up behind him and down.
func _slam(m, t0: float, t: float, hero) -> void:
	_clip(m, "slam", minf(t, 2.39))
	var hit: float = SLAM["hit"]
	if t < hit - float(SLAM["lock"]):
		_turn(m, hero)
		act["at"] = m.world + m.face * clampf(hero.world.distance_to(m.world) + _hero_v.dot(m.face) * 0.45, float(SLAM["least"]), float(SLAM["out"]))
	if _at(t0, t, hit):
		var at: Vector2 = act["at"]
		if hero.alive and slammed(m, hero.world, 0.1) and _swiped <= 0.0:
			_blow(m, hero, "slam")
			_co._knock(at, hero, 1.2)
		hero.kick(7.0)
		_sound(m, "cf_slam")
		for c in columns:
			if int(c["hp"]) > 0 and c["at"].distance_to(at) < 1.7:
				_hit_column(m, c, 2)
				_chip(m, at)
	if t >= float(SLAM["long"]):
		if stone <= 0:
			_then(m, "sat", hero)
		else:
			_end(m, 0.25)


## Under the stone, or under him: he comes down with it at his whole length.
func slammed(m, p: Vector2, pad: float) -> bool:
	if p.distance_to(act["at"]) <= float(SLAM["r"]) + pad:
		return true
	var r := CO.from_figure(m.world, m.face, 1, p)
	return r.x > -0.4 and r.x < float(SLAM["least"]) and absf(r.y) < float(SLAM["under"]) + pad


func _chip(m, at: Vector2) -> void:
	stone = maxi(0, stone - 1)
	if fx != null:
		fx.chipped(at)
	_sound(m, "cf_chip")


## THE TOW: he is light and the stone is not.
func _towed(m, t0: float, t: float, dt: float, hero) -> void:
	var hv: float = TOWED["heave"]
	if t < hv:
		_clip(m, "heave", minf(t, 0.79))
		# (he turns to where it shall set out from, and hauls it there)
		act["a"] = (hero.world - m.world).angle() - float(act["s"]) * 2.2
		m.face = Vector2.from_angle(act["a"])
		if _at(t0, t, hv - 0.1):
			_sound(m, "cf_tow")
		return
	if not act["seen"]:
		act["seen"] = true
	var s: float = act["s"]
	var a0: float = act["a"]
	act["a"] = a0 + s * TAU * dt / float(TOWED["turn"])
	act["done"] = float(act.get("done", 0.0)) + TAU * dt / float(TOWED["turn"])
	# (the chain let out for whoever keeps off, taken in again as he is dragged nearer)
	act["r"] = move_toward(float(act.get("r", TOWED["r"])), clampf(hero.world.distance_to(m.world), float(TOWED["r"]), float(TOWED["out"])), 6.0 * dt)
	_spin(m, "towed", act["a"])
	var to: Vector2 = hero.world - m.world
	# (the stone goes for the hero, not he: he is dragged to where it reaches him, away from one at his feet as well)
	if absf(to.length() - 3.4) > 0.3 and to.length() > 0.05:
		_co._carry(m, to.normalized() * signf(to.length() - 3.4) * float(TOWED["pace"]) * dt)
	var at := stone_at(m)
	if hero.alive and not act["hit"] and _swiped <= 0.0 and to.length() > 1.3 and to.length() < float(act["r"]) + float(TOWED["band"]) and s * wrapf(to.angle() - a0, -PI, PI) >= -0.2 and s * wrapf(to.angle() - float(act["a"]), -PI, PI) <= 0.2:
		act["hit"] = true
		_blow(m, hero, "towed")
		_co._knock(m.world, hero, 1.6)
		hero.kick(5.0)
	for c in columns:
		if int(c["hp"]) > 0 and c["at"].distance_to(at) < 1.25:
			_hit_column(m, c, 2)
			_chip(m, c["at"])
			hero.kick(4.0)
	if float(act["done"]) >= TAU * float(TOWED["turns"]) or stone <= 0:
		_then(m, "sat", hero)


## Where the stone is, on the floor under it.
func stone_at(m) -> Vector2:
	if act != null and str(act["id"]) == "towed" and act["clip"] == "towed":
		return m.world + Vector2.from_angle(act["a"]) * float(act.get("r", TOWED["r"]))
	return m.world


# --- GOING ---------------------------------------------------------------------------------------------------------------------------------------------------

func _go(m, dt: float, hero) -> void:
	var to: Vector2 = hero.world - m.world
	var dist := to.length()
	var sp: float = float(PACE[form]) * (1.2 if form == 2 and stone == 0 else 1.0) * m.slow() * m.rage()
	var v := Vector2.ZERO
	if hero.alive and dist > STOP + (0.5 if mode == "stand" else 0.0) and dist < 18.0:
		v = to / dist if m.mgr.sees(m.world, hero.world) else m.mgr.flow_dir(m.world)
		if form < 2:
			# (at the end of his chain he goes round along it, not on)
			var d: Vector2 = m.world - post
			if d.length() > leash() - 0.12 and d.dot(v) > 0.0:
				var n := d.normalized()
				var side := v - n * v.dot(n)
				# (nothing to be had there: he walks his circle, this way and that, as he has for years)
				if side.length() < 0.3:
					side = n.orthogonal() * (1.0 if fmod(_clock, 5.0) < 2.5 else -1.0)
					sp *= 0.7
				v = side
	_walk(m, dt, v, sp, to)


## BY HIS NOSE: to the way the hero went, and along it; at its end he leaps.
func _nose(m, dt: float, hero) -> void:
	var goal = null
	var last = null
	var from := trail.rfind(null)
	var seg: Array = trail.slice(from + 1)
	# (a swipe just made: the way before it is what he has)
	if seg.size() < 3 and from > 0:
		var b := trail.slice(0, from)
		var g := b.rfind(null)
		seg = b.slice(g + 1)
	if not seg.is_empty():
		last = seg[-1][0]
		var near := 0
		for i in seg.size():
			if m.world.distance_to(seg[i][0]) < m.world.distance_to(seg[near][0]):
				near = i
		goal = seg[mini(near + 2, seg.size() - 1)][0]
	var pace := NOSE
	_cold = _cold + dt if goal == null else 0.0
	if goal == null:
		if _cold < COLD or not hero.alive:
			_walk(m, dt, Vector2.ZERO, 1.0, m.face, "sniff")
			return
		# (the way gone cold: he casts about, slower, this side and that, and the hero who only stands there is what he finds)
		var to: Vector2 = hero.world - m.world
		goal = m.world + to.rotated(0.5 * sin(_clock * 2.6))
		last = hero.world if _cold > COLD + 0.9 else m.world + to.normalized() * 9.0
		pace *= 0.55
	var far: float = m.world.distance_to(last)
	if far < 2.3 and m._cd <= 0.0 and inside(last):
		m.face = (last - m.world).normalized() if far > 0.05 else m.face
		_start(m, "maul", hero)
		m.face = (last - m.world).normalized() if far > 0.05 else m.face
		act["leap"] = last
		if ashore:
			_count("maul")
		_cold = 0.0
		trail.clear()
		_sound(m, "cf_grunt", -4.0)
		return
	var v: Vector2 = (goal - m.world).normalized() if m.world.distance_to(goal) > 0.1 else Vector2.ZERO
	var d: Vector2 = m.world - post
	if d.length() > leash() - 0.12 and d.dot(v) > 0.0:
		var n := d.normalized()
		v = v - n * v.dot(n)
		if v.length() < 0.25:
			v = Vector2.ZERO
	_walk(m, dt, v, pace * m.slow(), goal - m.world, "sniff")


## Carried over the floor at his pace; his pictures by the ground he covers.
func _walk(m, dt: float, v: Vector2, sp: float, look: Vector2, list := "walk") -> void:
	if v.length() > 0.05:
		m.face = v.normalized()
		_co._carry(m, v.normalized() * sp * dt)
		if list == "sniff":
			gt += dt * sp / NOSE
			m._set_list("sniff")
			m._anim_t = fmod(gt, 0.8)
			mode = "sniff"
			return
		if mode == "stand" or mode == "sniff" or mode == "halt":
			mode = "setOff"
			gt = 0.0
		gt += dt * sp / 1.32
		if mode == "setOff":
			m._set_list("setOff")
			m._anim_t = minf(gt, 0.38)
			if gt >= 0.389:
				mode = "walk"
				gt = 0.0
		else:
			m._set_list("walk")
			m._anim_t = fmod(gt, 2.0)
		return
	if look.length() > 0.05:
		m.face = look.normalized()
	if list == "sniff":
		gt += dt * 0.35
		m._set_list("sniff")
		m._anim_t = fmod(gt, 0.8)
		mode = "sniff"
		return
	if mode == "walk" or mode == "setOff":
		mode = "halt"
		gt = 0.0
	if mode == "halt":
		gt += dt
		m._set_list("halt")
		m._anim_t = minf(gt, 0.38)
		if gt >= 0.389:
			mode = "stand"
		return
	mode = "stand"
	m._set_list("idle")


## No further than his chain.
func _tether(m) -> void:
	if form >= 2 or (act != null and act["id"] == "tear" and fell >= 0.0):
		return
	var d: Vector2 = m.world - post
	var l := leash() + (0.35 if act != null and act["id"] == "yank" else 0.0)
	if d.length() > l:
		var p := post + d.normalized() * l
		if m.mgr.clear(p.x, p.y, 0.3):
			m.world = m.world.move_toward(p, 0.16)


## DAZED (monster.gd _take asks): the chain of his arm fast round a column, or his great chain snapped tight: he takes half as much again, from everybody.
const DAZED := {"caught": 1.5, "yank": 1.5}
func more(_m) -> float:
	return float(DAZED.get(str(act["id"]), 1.0)) if act != null else 1.0


# --- WHAT HE DOES TO THE HERO, HIS VOICE, HIS FIGURES ---------------------------------------------------------------------------------------------------------

func _blow(m, hero, id: String) -> void:
	if not hero.alive:
		return
	struck[id] = int(struck.get(id, 0)) + 1
	m.twice_act(hero, float(HIT[id]))
	m.fear_move = id
	m.harm_hero(hero, m._roll() * float(HIT[id]))
	m.fear_move = ""


func _break(_m, at: Vector2, great: bool) -> void:
	if fx != null:
		fx.crater(at, great)


func _puff(m, at: Vector2, n: int) -> void:
	for i in n:
		m.mgr.perils.list.append({"kind": "co_puff", "x": at.x + randf_range(-0.4, 0.4) * (n - 1), "y": at.y + randf_range(-0.4, 0.4) * (n - 1), "k": randi() % 2, "t": 0.0})


## HIS SOUNDS, each behind a name of its own, all borrowed from the game's own files till he has a set: [file, how loud, pitch].
const SOUND := {
	"cf_swing": ["swing", -3.0, 0.8], "cf_wind": ["whirl", -7.0, 0.7], "cf_sweep": ["f3_chains", -1.0, 0.8], "cf_wrap": ["chain_snap", -7.0, 0.9],
	"cf_taut": ["f3_chains", -7.0, 0.7], "cf_yank": ["chain_snap", 0.0, 0.75], "cf_thud": ["slam", -3.0, 0.7], "cf_round": ["whirl", -4.0, 0.6],
	"cf_cage": ["f3_bars", -5.0, 0.8], "cf_roar": ["chained_roar", 1.0, 0.85], "cf_fire_out": ["furnace_out", -4.0, 1.0], "cf_fire_on": ["fire", -5.0, 0.8],
	"cf_tear": ["f4_wall", -3.0, 0.8], "cf_post_out": ["explode", -1.0, 0.7], "cf_slam": ["explode", 0.0, 0.8], "cf_tow": ["whirl", -3.0, 0.5],
	"cf_chip": ["golem_boulder", -4.0, 0.8], "cf_column": ["golem_boulder", -1.0, 0.65], "cf_pain": ["chained_hurt", -4.0, 0.8], "cf_end": ["chained_death", 0.0, 0.85],
}


## HIS OWN SET (made for him, the owner's film of 24 Dec 2026; the table: docs/audit/2026-12-24/sounds/chained/HOW.md): [file, dB on what it was made at, pitch]. What was
## borrowed stays under it, heard only if a file is not there. ("" : that before it is both, the grinding and the break.) The last six are the game's own, made darker.
const OWN := {
	"cf_swing": ["chained_swing", 0.0, 1.0], "cf_wind": ["chained_wind", 0.0, 1.0], "cf_sweep": ["chained_sweep", 0.0, 1.0], "cf_wrap": ["chained_round", 0.0, 1.0],
	"cf_round": ["chained_round", 0.0, 1.0], "cf_yank": ["chained_taut", 0.0, 1.0], "cf_taut": ["chained_taut", -4.4, 1.0], "cf_grunt": ["chained_breath", 0.0, 1.0],
	"cf_thud": ["chained_fall", 0.0, 1.0], "cf_cage": ["chained_cage", 0.0, 1.0], "cf_tear": ["chained_post", 0.0, 1.0], "cf_post_out": ["", 0.0, 1.0],
	"cf_slam": ["chained_stone", 0.0, 1.0], "cf_tow": ["chained_whirl", 0.0, 1.0],
	"cf_pain": ["chained_cry", -7.0, 0.8], "cf_roar": ["chained_bellow", 1.0, 0.85], "cf_end": ["chained_last", 0.0, 0.85], "cf_fire_out": ["chained_dark", -7.0, 1.0],
	"cf_fire_on": ["chained_lit", -9.0, 0.8], "cf_chip": ["chained_chip", -8.0, 0.8],
}


## ON HIS SHORE what is made for it (docs/audit/2026-12-25/chained-shore/SOUNDS.md): the anchor for the post, the masts for the columns, wet sand for stone.
const ON_SHORE := {
	"cf_taut": ["moor_chain_taut", -3.0, 1.0], "cf_yank": ["moor_chain_taut", 0.0, 1.0], "cf_tear": ["moor_anchor_out", 0.0, 1.0], "cf_slam": ["moor_anchor_land", 0.0, 1.0], "cf_tow": ["moor_anchor_whirl", 0.0, 1.0],
	"cf_chip": ["moor_mast_chip", 0.0, 1.0], "cf_column": ["moor_mast_fall", 0.0, 1.0], "cf_fire_out": ["moor_fires_out", 0.0, 1.0],
	"cf_sweep": ["moor_furrow", 0.0, 1.0], "cf_thud": ["moor_thud", 0.0, 1.0],
}


func _sound(m, name: String, db := 0.0) -> void:
	if OWN.has(name):
		var own: Array = ON_SHORE[name] if ashore and ON_SHORE.has(name) else OWN[name]
		if own[0] == "" and not m.mgr.sfx._takes_of("chained_post").is_empty():
			return
		if own[0] != "" and not m.mgr.sfx._takes_of(own[0]).is_empty():
			m.mgr.sfx.play(own[0], float(own[1]))
			if float(own[2]) != 1.0 and m.mgr.sfx.last_player != null and is_instance_valid(m.mgr.sfx.last_player):
				m.mgr.sfx.last_player.pitch_scale = float(own[2])
			if heard != null:
				heard.append([_clock, name, own[0], float(own[1]), own[2]])
			return
	if not SOUND.has(name):
		return
	var q: Array = SOUND[name]
	var sfx = m.mgr.sfx
	sfx.play(q[0], float(q[1]) + db)
	if sfx.last_player != null and is_instance_valid(sfx.last_player):
		sfx.last_player.pitch_scale = float(q[2])
	if heard != null:
		heard.append([_clock, name, q[0], float(q[1]) + db, q[2]])


var heard = null


## (struck, he does not cry out: monster.gd asks here)
func hurt_voice(m, _dmg: float, _crit: bool) -> void:
	var q := ceili(4.0 * m.life / m.max_life)
	if q < int(_quarter):
		_quarter = q
		_sound(m, "cf_pain", -3.0)


var _quarter := 4


## A PLAIN HIT LIGHTS HIM WHERE THE BLADE LANDS (monster.gd asks how much of him is lit whole: nothing): on the hero's side of him, at the hero's own height.
func flash_k(m) -> float:
	var mat = m._sprite.material
	if mat == null or m.mgr.hero == null:
		return 0.0
	if m._flash <= 0.0:
		if _lit:
			_lit = false
			mat.set_shader_parameter("hit", Vector4.ZERO)
		return 0.0
	if not _lit:
		_lit = true
		var d: Vector2 = Iso.to_screen(m.mgr.hero.world.x - m.world.x, m.mgr.hero.world.y - m.world.y)
		_lit_at = Vector2(clampf(d.x * 0.45, -17.0, 17.0) + randf_range(-4, 4), clampf(d.y * 0.4, -8.0, 7.0) - randf_range(20, 34))
	mat.set_shader_parameter("hit", Vector4(m.global_position.x + _lit_at.x * 2.0, m.global_position.y + _lit_at.y * 2.0, 26.0, clampf(m._flash / 0.1, 0.0, 1.0)))
	return 0.0


var _lit := false
var _lit_at := Vector2.ZERO


## (sfx_log.gd and the checks ask for his moves so)
func acts() -> Array:
	return ACTS


func _become(m, figure: String) -> void:
	var was = m.art
	m.art = BakedFigure.new(m.mgr._figures_dir, Anew.figure_of(figure), Anew.info(), false, true)
	m.art.near = false
	hold(m)
	if was != null and not m.mgr.list.any(func(o): return is_instance_valid(o) and o != m and o.art == was):
		was.let_go()


## What he may show next, held while he is near (chained_anew.gd hold): from the side he is seen from and the hero's, his stand, his walk and the moves he may choose.
func hold(m) -> void:
	var art = m.art
	if art == null or not art.lazy:
		return
	art.keep_ms = 320
	art.collect()
	var side := func(v: Vector2) -> int: return art.side_of(v.x, v.y)[0]
	var here: int = side.call(m.face)
	if m.life < m.max_life * 0.12 and form == 2:
		art.want("die", side.call(gate(m) - m.world))
	if act != null:
		art.want(str(act["clip"]), here)
		var id := str(act["id"])
		if id == "sweep":
			art.want("swing", side.call(Vector2.from_angle(float(act.get("now", m.face.angle())) + float(act["s"]) * 0.9)))
			art.want("swing", here)
		elif id == "towed":
			for k in 2:
				art.want("towed", side.call(Vector2.from_angle(float(act["a"]) + float(act["s"]) * 0.8 * k)))
			if float(act.get("done", 0.0)) > TAU * float(TOWED["turns"]) - 1.6:
				art.want("sat", side.call(Vector2.from_angle(float(act["a"]) + float(act["s"]) * (TAU * float(TOWED["turns"]) - float(act["done"])))))
			return
		elif id == "round":
			for k in 3:
				art.want("round", side.call(_along(float(act["a"]) + float(act["s"]) * 0.8 * k, act["s"])))
			if float(act["t"]) > float(ROUND["gather"]):
				return
		elif id == "charge":
			art.want("yank", here)
		elif id in ["lash", "sweep"]:
			art.want("caught", here)
		art.want("idle", here)
		return
	var hero = m.mgr.hero
	var to: Vector2 = hero.world - m.world if hero != null else m.face
	var there: int = side.call(to)
	for v in [m.face, to, to.rotated(0.78), to.rotated(-0.78)]:
		art.want("idle", side.call(v))
		if dark > 0.0 and form == 1:
			art.want("sniff", side.call(v))
	for l in (["lash", "maul"] if form < 2 else ["lash"]):
		art.want(l, there)
	for id in ["sweep", "charge", "slam", "towed"]:
		if cds.size() > 0 and cds[index(id)] < 1.0 and art.has(ACTS[index(id)]["clip"]) and (id != "sweep" or _away > 0.8 or ashore):
			art.want(ACTS[index(id)]["clip"], there)
	if form == 0 and m.life < m.max_life * (CAGE_AT + 0.1):
		art.want("cage", there)
	if form == 1 and m.life < m.max_life * (LOOSE_AT + 0.12):
		art.want("tear", side.call(m.world - post))


## Where in his picture the game's own iron is held: `what` 0 his collar, 1 his right cuff, 2 his two fists' middle, 3 his back: [where on the floor, game pixels up].
func held_at(m, what: int) -> Array:
	var l: String = m._list
	var of: Dictionary = Marks.AT[clampi(int(m.art.name.right(1)), 0, 2)]
	if not of.has(l):
		l = "idle"
	var q: Array = of[l]
	var fps := Anew.fps_of(m.art.name, l)
	var i := clampi(floori(m._anim_t * fps + 1e-3), 0, q.size() / 12 - 1) * 12 + what * 3
	var f: Vector2 = Vector2.from_angle(act["way"]) if act != null and act.has("way") and l in ["swing", "towed"] else snap(m.face)
	return [Vector2(m.world.x + f.x * q[i] + f.y * q[i + 1], m.world.y + f.y * q[i] - f.x * q[i + 1]), float(q[i + 2])]


## The way his picture faces: the nearest of his eight sides.
static func snap(f: Vector2) -> Vector2:
	return Vector2.from_angle(roundf(f.angle() / (PI / 4.0)) * PI / 4.0)


## The way out of his pit that he goes for at his end.
func gate(m) -> Vector2:
	var w = m.mgr.map.ways
	if w != null and w is Dictionary and w.get("exit") != null:
		var e: Dictionary = w["exit"]
		var p := Vector2(float(e["a"]) + 1.0, float(e["line"]) + 0.5) if e["alongX"] else Vector2(float(e["line"]) + 0.5, float(e["a"]) + 1.0)
		if p.distance_to(mid) < half.length() + 6.0:
			return p
	return mid + Vector2(-half.x, 0)


## HIS END (monster.gd _die): whatever he was in is over; loose, whatever held him; chained_fight_fx.gd turns him to the gate and walks him there.
func died(m) -> void:
	if m.mgr.hero != null:
		m.mgr.hero.held = 0.0
	act = null
	dark = 0.0
	for b in baskets:
		b["lit"] = true
	for c in columns:
		if int(c["hp"]) > 0:
			_stand(m.mgr.map, c["at"], false)
	if form < 2:
		if fell < 0.0:
			fell = _clock
			_break(m, post, true)
		form = 2
		_become(m, "chained2")
	# (he turns from the hero to the gate first, as he stands: chained_fight_fx.gd _end)
	m._set_list("idle", true)
	m.art.want("die", m.art.side_of((gate(m) - m.world).x, (gate(m) - m.world).y)[0])
	if fx != null:
		fx.dying()
	_sound(m, "cf_end")


# --- WHAT A PLAYER READS (the profile fight, check_boss_profile.gd): each move once, as its warning shows ----------------------------------------------------------

func dangers(m) -> Array:
	if act == null or act.get("told", false):
		return []
	var id := str(act["id"])
	var t: float = act["t"]
	var w: Vector2 = m.world
	var pad := 0.25
	match id:
		"lash":
			var n := int(act.get("n", 0))
			if n == 0 and t > 0.2 or n == 1 and t > float(LASH["hits"][0]) + 0.3:
				act["n"] = n + 1
				if n == 1:
					act["told"] = true
				var left: float = (float(LASH["hits"][n]) - t) / float(LASH["rate"])
				return [{"shape": "fn", "fn": func(p: Vector2) -> bool:
					var r := CO.from_figure(m.world, m.face, 1, p)
					return r.x > -0.5 and r.x < float(LASH["reach"]) + pad and absf(r.y) < float(LASH["half"]) + HERO_R + pad and between(m.world, p) == null, "len": left, "until_in": left + 0.05}]
		"sweep":
			if act["seen"]:
				act["told"] = true
				var left: float = float(SWEEP["lead"]) * float(SWEEP["round"])
				return [{"shape": "fn", "fn": func(p: Vector2) -> bool: return between(m.world, p, 0.6) == null, "len": left, "until_in": left + 0.04}]
		"charge":
			if t > 0.2:
				act["told"] = true
				var f: Vector2 = m.face
				var left: float = float(CHARGE["set"]) - t + maxf(0.1, m.mgr.hero.world.distance_to(w) / RUN - 0.1)
				var far := 9.0
				return [{"shape": "fn", "fn": func(p: Vector2) -> bool:
					var r := CO.from_figure(w, f, 1, p)
					return r.x > -0.3 and r.x < far and absf(r.y) < 1.7 and p.distance_to(post) < reach() + 0.2, "len": left, "until_in": left + 0.5}]
		"round":
			if t > 0.15:
				act["told"] = true
				var left: float = maxf(0.3, float(ROUND["gather"]) - t + 0.15)
				return [{"shape": "circle", "c": post, "r": float(ROUND["r"]) + float(ROUND["claws"]) + pad, "len": left, "until_in": left + float(ROUND["round"])}]
		"maul":
			act["told"] = true
			var at: Vector2 = act["leap"] if act.has("leap") else CO.beside(w, m.face, 1, float(MAUL["ahead"]), 0.0)
			return [{"shape": "circle", "c": at, "r": float(MAUL["r"]) + HERO_R + pad, "len": float(MAUL["hit"]) - t, "until_in": float(MAUL["hit"]) - t + 0.03}]
		"cage":
			if t > 0.4:
				act["told"] = true
				return [{"shape": "circle", "c": w, "r": float(CAGE["r"]) + pad, "len": float(CAGE["burst"]) - t, "until_in": float(CAGE["burst"]) - t + 0.03}]
		"tear":
			if t > 0.4:
				act["told"] = true
				return [{"shape": "circle", "c": post, "r": 2.0 + pad, "len": float(TEAR["out"]) - t, "until_in": float(TEAR["out"]) - t + 0.03}]
		"slam":
			if t >= float(SLAM["hit"]) - float(SLAM["lock"]) - 0.3:
				act["told"] = true
				var left: float = float(SLAM["hit"]) - t
				return [{"shape": "fn", "fn": func(p: Vector2) -> bool: return act != null and act["id"] == "slam" and slammed(m, p, pad + 0.1), "len": left, "until_in": left + 0.03}]
		"towed":
			if t > 0.25:
				act["told"] = true
				var left: float = maxf(0.2, float(TOWED["heave"]) - t + 0.3)
				return [{"shape": "fn", "fn": func(p: Vector2) -> bool:
					var d := p.distance_to(m.world)
					return d > 1.1 and d < float(TOWED["out"]) + float(TOWED["band"]) + pad, "len": left, "until_in": left + float(TOWED["turn"]) * float(TOWED["turns"])}]
	return []
