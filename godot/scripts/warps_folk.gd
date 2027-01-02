## THE ENEMIES OF THREE WARPS (warps.gd) AND HOW THEY GO ABOUT: RUNAWAYS, BOUNTY, FEUD. Each such enemy has `warped_by` (monster.gd), one of the classes here: asked each step,
## awake, before its own rules; true if that was its whole step. Its walk and its blow are its own pictures (act1/act1.gd gait, acts). `slip`: what is written over its head.
extends RefCounted

const Act1 := preload("res://scripts/act1/act1.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const SV := preload("res://scripts/shuffle_visit.gd")
const CampChest := preload("res://scripts/camp_chest.gd")
const Who := preload("res://scripts/who_lives.gd")


static func _walk(m, way: Vector2, sp: float, dt: float) -> void:
	m.face = way
	Act1.slide(m, way * sp * m.slow() * dt, 0.42, m.kind == "bat")
	m._set_list("walk")
	if m.h2 is Act1:
		m.h2.mode = "walk"
		m.h2.gt += dt * minf(sp, 2.2 * m.speed) * m.slow() / float(m.h2.gait().get("pace", 2.0))
		m._anim_t = m.h2.gt


static func _stand(m, dt: float) -> void:
	m._set_list("idle")
	if m.h2 is Act1:
		if m.h2.mode != "stand":
			m.h2._to("stand")
		m.h2.gt += dt
		m._anim_t = m.h2.gt


## A plain one of a pack, with nothing about it that others count on.
static func _plain(m) -> bool:
	return is_instance_valid(m) and not m.dead and not m.boss and not m.elite and not m.champion and m.chained == 0 and not m.held_in and m.pack_id >= 0 and m.pack_id < 9100 \
		and m.get("rabble") != true and m.carvers == "" and m.royal == "" and m.warped_by == null


## (monster.gd step) Whether what the hero does to `m` comes before what the warp has it do: his decoy, for one that goes after decoys (one with rules of its own never
## does, act1.gd); his Smoke, where another enemy is near enough to be turned on. Else it would go for him, as on any floor: a Runaway never does. A blow it was in the middle
## of at another enemy is broken off.
static func his_first(m, hero) -> bool:
	if not _his(m, hero):
		return false
	if "blow" in m.warped_by and not m.warped_by.blow.is_empty():
		m.warped_by.blow = {}
		if m.state == "act":
			m.state = "chase"
			m._set_list("idle", true)
	return true


static func _his(m, hero) -> bool:
	if m.h2 == null and not m.mgr.decoys.is_empty() and m.mgr.decoy_for(m) != null:
		return true
	if hero.cw == null or hero.cw.turns(m) < 0:
		return false
	# (one whom Smoke turns on nobody: act1.gd _smoke_turned)
	if m.h2 is Act1:
		var A: Array = m.h2.acts()
		if A.is_empty() or A[0].get("forced", false):
			return false
	# (a swing at another already begun goes on)
	return m._turn_on != null and m.state == "windup" or m.h2 != null and m.h2.get("_smoke_blow") != null or hero.cw.beside(m, 1.4) != null


# --- RUNAWAYS ---

const SACKS := 8
## (pieces of gear in a sack; its gold, a floor's worth of it)
const SACK_GEAR := 2
const SACK_GOLD := [10, 20]
const RUN_LIFE := 3.0
## (who hides, climbs, swims or stands on a wall: no runner)
const NO_RUNNER := ["inkling", "drowned", "spawn", "xbow", "crawler", "leech", "swan", "golem", "kknight", "marksman"]


class Runaway extends RefCounted:
	const Folk := preload("res://scripts/warps_folk.gd")
	## (it runs RUN seconds, then stands REST seconds; slower than a hero, hero.gd SPEED 4.6)
	const RUN := 4.0
	const REST := 2.0
	const PACE := 3.9
	## (he is further off than this: it waits)
	const FAR := 14.0
	var slip := "RUNAWAY"
	var boss_at := Vector2(-999, -999)
	var left := RUN
	var resting := false
	var to := Vector2.INF
	var _again := 0.0

	func step(m, dt: float, hero) -> bool:
		m.state = "chase"
		var d: Vector2 = hero.world - m.world
		if resting:
			left -= dt
			if left <= 0.0:
				resting = false
				left = RUN
			if d.length() > 0.01:
				m.face = d.normalized()
			Folk._stand(m, dt)
			return true
		if not hero.alive or d.length() > FAR:
			Folk._stand(m, dt)
			return true
		left -= dt
		if left <= 0.0:
			resting = true
			left = REST
			to = Vector2.INF
		_again -= dt
		if to == Vector2.INF or _again <= 0.0 or m.world.distance_to(to) < 0.12:
			_again = 0.5
			to = _next(m)
		if to == Vector2.INF:
			Folk._stand(m, dt)
			return true
		Folk._walk(m, (to - m.world).normalized(), PACE, dt)
		return true

	## The middle of the next tile that is further from him by his own way to it (monsters.gd _flow); INF: cornered.
	func _next(m) -> Vector2:
		var map = m.mgr.map
		var f: PackedInt32Array = m.mgr._flow
		var w: int = map.w
		var x := floori(m.world.x)
		var y := floori(m.world.y)
		var i := y * w + x
		if f.size() != w * map.h or f[i] < 0:
			return Vector2.INF
		var best := 0.0
		var out := Vector2.INF
		for dy in range(-1, 2):
			for dx in range(-1, 2):
				var o := (y + dy) * w + x + dx
				if dx == 0 and dy == 0 or o < 0 or o >= f.size() or f[o] <= f[i] or not m.mgr.may_step(x, y, dx, dy):
					continue
				var p := Vector2(x + dx + 0.5, y + dy + 0.5)
				if p.distance_to(boss_at) < 15.0 or not m.mgr.clear(p.x, p.y, minf(m.r, 0.42), m.kind == "bat"):
					continue
				if dx != 0 and dy != 0 and (f[y * w + x + dx] < 0 or f[(y + dy) * w + x] < 0):
					continue
				var way := Vector2(dx, dy).normalized()
				var k: float = float(f[o] - f[i]) / Vector2(dx, dy).length() + 2.5 * way.dot(m.face)
				if out == Vector2.INF or k > best:
					best = k
					out = p
		return out


## SACKS of the floor's plain ones, its quickest folk, spread over the floor, carry a sack each and run.
static func runaways(main, monsters) -> int:
	var boss := _boss(monsters)
	var L: Array = monsters.list.filter(func(m): return _plain(m) and not NO_RUNNER.has(m.kind) and m.art != null and m.art.has("walk") and m.world.distance_to(boss) > 18.0)
	if L.is_empty():
		return 0
	# (the quickest kind of which there are enough)
	var by := {}
	for m in L:
		by.get_or_add(m.kind, []).append(m)
	var kinds: Array = by.keys()
	kinds.sort_custom(func(a, b): return float(monsters._defs[a]["speed"]) > float(monsters._defs[b]["speed"]))
	var can: Array = []
	for k in kinds:
		can.append_array(by[k])
		if can.size() >= SACKS * 3:
			break
	# (one of a pack; where there are too few packs, more of them; where there are too few such folk, the leeches too)
	var got := _spread(can, SACKS, main.map.start)
	for more in [can, L, monsters.list.filter(func(m): return _plain(m) and m.kind in ["leech", "swan"] and m.world.distance_to(boss) > 18.0)]:
		if got.size() < SACKS:
			got.append_array(_spread(more.filter(func(m): return not got.has(m)), SACKS - got.size(), main.map.start))
	for m in got:
		var W := Runaway.new()
		W.boss_at = boss
		m.warped_by = W
		m.rarity = "runaway"
		m.max_life = roundf(m.max_life * RUN_LIFE)
		m.life = m.max_life
		m.words = []
		m.carries = []
		m.half = []
		m.shield = 0.0
	return monsters.list.filter(func(m): return m.warped_by is Runaway).size()


static func _boss(monsters) -> Vector2:
	for m in monsters.list:
		if is_instance_valid(m) and m.boss:
			return m.world
	return Vector2(-999, -999)


## `n` of `L`, each as far as may be from those taken and from `from`, no two of a pack.
static func _spread(L: Array, n: int, from: Vector2) -> Array:
	var out: Array = []
	var near := {}
	for m in L:
		near[m] = m.world.distance_to(from)
	while out.size() < n and not near.is_empty():
		var best = null
		for m in near:
			if best == null or near[m] > near[best]:
				best = m
		out.append(best)
		for m in near.keys():
			if m.pack_id == best.pack_id:
				near.erase(m)
			else:
				near[m] = minf(near[m], m.world.distance_to(best.world))
	return out


## (loot.gd on_kill) What the sack held.
static func sack(loot, at: Vector2) -> void:
	for i in SACK_GEAR:
		loot._item(at, 1)
	loot._gold(at, randi_range(SACK_GOLD[0], SACK_GOLD[1]) * maxi(1, loot.power()))


# --- BOUNTY ---

const MARKS := 3
const MARK_LIFE := 2.0
## (a pack with no rare and no champion in it: its strongest is made as tough as one)
const MARK_LIFE_PLAIN := 5.0
const CHEST_RARES := 3
const CHEST_DUST := 9
## (how far off the way to the boss one may stand, in steps of a walk)
const OFF_WAY := 12


## One with a bounty on it: it fights by its own rules.
class Marked extends RefCounted:
	var slip := "BOUNTY"

	func step(_m, _dt: float, _hero) -> bool:
		return false


class Bounty extends Node:
	const Folk := preload("res://scripts/warps_folk.gd")
	var main
	var marks: Array = []
	var fell := 0
	## (where the chest stands; the chest, one of the floor's props)
	var at := Vector2.INF
	var chest = null

	func _process(_dt: float) -> void:
		if at != Vector2.INF or main == null or marks.is_empty():
			return
		var was := fell
		var last := count()
		if fell == was:
			return
		if fell < marks.size():
			main.loot.say("You defeated %d of the %d enemies with a bounty." % [fell, marks.size()], Color("#ffd24a"))
		else:
			lay_chest(last)
			main.loot.say("You defeated the last enemy with a bounty. A chest stands where that enemy fell.", Color("#ffd24a"))
			main.sfx.play("chest", linear_to_db(0.7))

	## Who of them has fallen; where the last one found fallen stood.
	func count() -> Vector2:
		var last := Vector2.INF
		for q in marks:
			if q["dead"]:
				continue
			var m = q["m"]
			if not is_instance_valid(m) or m.is_queued_for_deletion() or m.dead:
				q["dead"] = true
				fell += 1
				last = q["at"]
			else:
				q["at"] = m.world
		return last

	func lay_chest(near: Vector2) -> void:
		var h: Vector2 = main.hero.world
		at = near
		var found := false
		for r in range(0, 9):
			for a in 12:
				var p: Vector2 = (near + Vector2.from_angle(a * TAU / 12.0) * r * 0.7).floor() + Vector2(0.5, 0.5)
				if not found and main.map.fits(p.x, p.y, 0.9) and p.distance_to(h) > 1.3 and main.map.tile(floori(p.x), floori(p.y)) == FloorMap.FLOOR:
					at = p
					found = true
		chest = CampChest.lay(main, at)
		if chest != null:
			chest.p["i"] = 9002
			chest.p["bounty"] = true


## MARKS of the floor's rares or champions, one early on the way to the boss, one half way, one late, each with a bounty on it.
static func bounty(main, monsters) -> Bounty:
	var way: Array = preload("res://scripts/warps_lay.gd").road(monsters, main.map)
	var H = monsters.horde
	var boss := _boss(monsters)
	var steps := {}
	for m in monsters.list:
		if not is_instance_valid(m) or m.dead or m.boss or m.chained != 0 or m.held_in or m.get("rabble") == true or m.pack_id < 0 or m.pack_id >= 9100 or m.world.distance_to(boss) < 16.0:
			continue
		if way.is_empty():
			steps[m] = m.world.distance_to(main.map.start) / maxf(1.0, boss.distance_to(main.map.start))
			continue
		# (beside the way: the nearest step of it, and no long walk round to it)
		var best := -1
		var bd := 100.0
		for i in range(0, way.size(), 3):
			var d: float = way[i].distance_squared_to(m.world)
			if d < bd:
				bd = d
				best = i
		if best < 0:
			continue
		var i0: int = floori(m.world.y) * main.map.w + floori(m.world.x)
		if H._far[i0] >= 0 and absi(H._far[i0] - best) <= OFF_WAY:
			steps[m] = float(best) / way.size()
	var B := Bounty.new()
	B.main = main
	var packs := {}
	for at in [0.22, 0.52, 0.82]:
		var best = null
		var bk := INF
		for m in steps:
			if packs.has(m.pack_id):
				continue
			var k: float = absf(steps[m] - at) + (0.0 if m.elite or m.champion else 0.5) - 0.0001 * m.max_life / (1.0 + m.max_life)
			if k < bk:
				bk = k
				best = m
		if best == null:
			break
		packs[best.pack_id] = true
		best.warped_by = Marked.new()
		best.max_life = roundf(best.max_life * (MARK_LIFE if best.elite or best.champion else MARK_LIFE_PLAIN))
		best.life = best.max_life
		B.marks.append({"m": best, "at": best.world, "dead": false})
	return B


## (props.gd) The chest opened: what it holds, laid before it.
static func open_bounty(loot, at: Vector2) -> void:
	for i in CHEST_RARES:
		var it = loot.for_him(loot._piece_of(loot._tp(), 2))
		loot._drop("gear", loot._scatter(at + Vector2(0, 0.6)), it["icon"], {"item": it})
	loot.sfx.play("rare", linear_to_db(0.9))
	if loot.main.quest610 != null:
		loot.main.quest610.drop_dust(at + Vector2(0, 0.6), CHEST_DUST)


# --- FEUD ---

const FEUD_LIFE := 1.5
## (what the blows of one take of the other's life in a second, whichever kind, quick or slow; of a rare's, a champion's)
const FEUD_BLOW := 0.06
const FEUD_BLOW_BIG := 0.02
## (loot.gd on_kill: gear, against a plain enemy's)
const FEUD_GEAR := 3.0
## (who lies hidden or is no fighter on his feet takes no side)
const NO_SIDE := ["inkling", "drowned", "spawn", "xbow", "climber"]


class Feuder extends RefCounted:
	const Folk := preload("res://scripts/warps_folk.gd")
	const REACH := 9.0
	## (struck by the hero, it goes for him so long)
	const MAD := 5.0
	var slip := ""
	var side := 0
	## (both sides, [[monsters], [monsters]], the floor's)
	var all: Array
	var foe = null
	var mad := 0.0
	var life := -1.0
	var look := randf() * 0.3
	var cd := randf_range(0.2, 0.9)
	## (its blow at another: {t, hit, long})
	var blow := {}

	func step(m, dt: float, _hero) -> bool:
		if life >= 0.0 and m.life < life - 0.01:
			mad = MAD
			foe = null
		life = m.life
		mad = maxf(0.0, mad - dt)
		cd -= dt
		if not blow.is_empty():
			if m.state != "act":
				blow = {}
				return false
			var t0: float = blow["t"]
			blow["t"] = t0 + dt * m.wind_chill()
			if m.h2 is Act1:
				m._anim_t = blow["t"]
			if t0 < blow["hit"] and blow["t"] >= blow["hit"] and is_instance_valid(foe) and not foe.dead and foe.world.distance_to(m.world) <= _near(m, foe) + 0.5:
				foe.warped_by.struck(foe, float(blow["long"]) + 0.85 * float(m.def["cooldown"]))
				m.mgr.voice("hit", 0.2, -12.0)
			if blow["t"] >= blow["long"]:
				blow = {}
				m.state = "chase"
				cd = float(m.def["cooldown"]) * randf_range(0.7, 1.0)
			return true
		if mad > 0.0 or m.state != "chase" or m.h2 is Act1 and (m.h2.act != null or not m.h2.reachable(m)):
			return false
		look -= dt
		if look <= 0.0:
			look = 0.3
			foe = _find(m)
		if foe == null or not is_instance_valid(foe) or foe.dead:
			foe = null
			return false
		var to: Vector2 = foe.world - m.world
		var d := to.length()
		if d > 0.01:
			m.face = to / d
		if d > _near(m, foe):
			Folk._walk(m, m.face, maxf(1.6, m.speed), dt)
		elif cd <= 0.0:
			blow = _blow(m)
			m.state = "act"
			m._set_list(blow["clip"], true)
			m._anim_t = 0.0
		else:
			Folk._stand(m, dt)
		return true

	func _near(m, o) -> float:
		return 0.75 + m.r + o.r

	## The nearest awake one of the other side it can walk straight to.
	func _find(m):
		var best: Array = []
		for o in all[1 - side]:
			if is_instance_valid(o) and not o.dead and o.state != "sleep" and o.state != "rise":
				var d: float = o.world.distance_squared_to(m.world)
				if d < REACH * REACH:
					best.append([d, o])
		best.sort_custom(func(a, b): return a[0] < b[0])
		for q in best.slice(0, 3):
			if m.mgr.walks(m.world, q[1].world) and (not m.h2 is Act1 or not q[1].h2 is Act1 or q[1].h2.reachable(q[1])):
				return q[1]
		return null

	## Its plainest blow: the act of the shortest reach, its pictures and its moment.
	func _blow(m) -> Dictionary:
		if m.h2 is Act1:
			var best = null
			for a in m.h2.acts():
				if not a.get("forced", false) and m.art.has(str(a["clip"])) and (best == null or float(a["far"]) < float(best["far"])):
					best = a
			if best != null:
				return {"t": 0.0, "clip": str(best["clip"]), "hit": float(best["hit"]), "long": float(best["long"])}
		var w := float(m.def["windup"])
		return {"t": 0.0, "clip": "attack" if m.art.has("attack") else "idle", "hit": w, "long": w + 0.35}

	## One of the other side has struck `m`.
	func struck(m, secs: float) -> void:
		var dmg := maxf(1.0, roundf(m.max_life * secs * (Folk.FEUD_BLOW_BIG if m.elite or m.champion else Folk.FEUD_BLOW)))
		var soak := minf(m.shield, dmg)
		m.shield -= soak
		m.life -= dmg - soak
		life = m.life
		m._flash = 0.12
		m._bar = m.BAR_FOR
		m.struck_t = 0.0
		if m.life <= 0.0:
			m.by_foe = true
			m._die()


## Those of the two sides asleep wake as he comes within SIGHT and sees them.
class Feud extends Node:
	const SIGHT := 12.0
	var main
	var all: Array = [[], []]
	var _in := 0.0

	func _process(dt: float) -> void:
		_in -= dt
		if _in > 0.0 or main == null or main.hero == null or not main.hero.alive:
			return
		_in = 0.3
		for L in all:
			for m in L:
				if is_instance_valid(m) and not m.dead and m.state == "sleep" and m.world.distance_to(main.hero.world) < SIGHT and m.mgr.sees(m.world, main.hero.world):
					m.mgr.wake(m)


## (main.gd _build, who lives there settled) The two kinds, the most of the floor's folk; and in each pack some of each. Their names.
static func feud(main, mdata: Dictionary, files: String) -> Array:
	var rng: RandomNumberGenerator = preload("res://scripts/warps_lay.gd")._dice(main, "feud")
	var n := {}
	var packs := {}
	for m in mdata["monsters"]:
		if Who._apart(m) or int(m.get("packId", -1)) < 0 or NO_SIDE.has(str(m["kind"])):
			continue
		n[m["kind"]] = int(n.get(m["kind"], 0)) + 1
		packs.get_or_add(int(m["packId"]), []).append(m)
	var kinds: Array = n.keys()
	kinds.sort_custom(func(a, b): return n[a] > n[b] or n[a] == n[b] and str(a) < str(b))
	if kinds.size() < 2:
		return []
	kinds = kinds.slice(0, 2)
	for k in packs:
		var s := [[], []]
		for m in packs[k]:
			if kinds.has(m["kind"]):
				s[kinds.find(m["kind"])].append(m)
		var all: int = s[0].size() + s[1].size()
		var few := 0 if s[0].size() < s[1].size() else 1
		var can: Array = s[1 - few].filter(func(m): return Who._may_go(m))
		for i in mini(can.size(), all / 3 - s[few].size()):
			Who._stand_in(can[i], kinds[few], mdata["defs"], files, rng)
	for m in mdata["monsters"]:
		if kinds.has(m["kind"]) and not Who._apart(m):
			for q in ["life", "maxLife"]:
				m[q] = roundf(float(m[q]) * FEUD_LIFE)
	return kinds


static func sides(main, monsters, kinds: Array) -> Feud:
	var F := Feud.new()
	F.main = main
	for m in monsters.list:
		if not is_instance_valid(m) or m.boss or m.get("rabble") == true or m.chained != 0 or m.held_in or m.warped_by != null or not kinds.has(m.kind) or m.pack_id < 0:
			continue
		var W := Feuder.new()
		W.side = kinds.find(m.kind)
		W.all = F.all
		m.warped_by = W
		F.all[W.side].append(m)
	return F
