## THE FIRE DJINN'S FIGHT (djinn.gd is his body; behind DJINN, off). He goes into one fire and comes out of another; every stall he flings
## burns where it lands: one more door. THE HERO'S ANSWER IS WATER: a blow breaks one of the bazaar's jars, its water runs out the way of
## the blow and shuts the doors it comes to for 12 s; if he stands in one, or is coming out of it, he burns LOW: to be struck for double.
##   WHO STANDS STILL HAS HIM UNDER HIS FEET: a fire opens there, with the same white warning, and he comes up out of it.
##   To 65%: four doors; fists, breath. To 30%: stalls too, up to eight doors, and out twice in a row. Under 30%: the market burns all
##   round, the free square a third less; he stands up in two fires at once, and the one without a lid is smoke.
extends Node

const Iso := preload("res://scripts/iso.gd")
const Ground := preload("res://scripts/djinn_ground.gd")
const Fires := preload("res://scripts/djinn_fires.gd")
const Monster := preload("res://scripts/monster.gd")

## HOW HARD EACH OF HIS BLOWS IS, before what the hero withstands of it
const HARM := {"fists": 345.0, "stall": 322.0, "breath": 292.0, "burst": 260.0, "lantern": 280.0, "burning": 43.0}
const LIFE := 19000.0
## how long the stones tell of a blow, beyond his own wind-up; how long he stands open after; how long he is low
const TELLS := [0.35, 0.22, 0.12]
const OPEN := [1.15, 0.85, 0.65]
const LOW := 5.6
## the free square, from the arena's middle: an oval of half so wide, half so deep; under 30% it shrinks to SHRUNK of that
const FREE_AT := Vector2(0, 95)
const FREE := Vector2(560, 246)
const SHRUNK := 0.816
## the jars about the square, and those by the walls
const JARS := [Vector2(-265, 60), Vector2(-300, 235), Vector2(80, 235), Vector2(200, 40),
	Vector2(-455, -20), Vector2(-190, -135), Vector2(250, -110), Vector2(470, 70)]
const MOST_DOORS := 8

var D
var main
var hero
var town
var m: Monster
var A := Vector2.ZERO
var phase := 1
var st := "lamp"
var t := 0.0
var door = null
var acts: Array = []
var omens: Array = []
var jars: Array = []
var waters: Array = []
var ring: Array = []
var shrink := 1.0
var low_n := 0
var ghost = null
var over := false
var room := Rect2()
var place = null
## the fires that shut the ways out of the square, and the strings of lanterns over it
var gates: Array = []
var strings: Array = []
var clock := 0.0
## (for the checks: what he began, what landed)
var tally := {}
var TELL := 0.35
## THE CALL: at these shares of his life he goes home to his lamp and lights the lanterns again, two strings at a time that cross over
## him, the one over the hero always among them; what burns in them comes down along the string. Nothing strikes him while they burn for him, but the water does. Afterwards every door burns.
const CALLS := [0.88, 0.72, 0.54, 0.36, 0.18]
const VOLLEYS := [6, 7, 7]
const VOLLEY := {"tell": 1.1, "every": 1.2, "r": 64.0, "from": 44.0}
## so long in one place, and he comes up there
const STILL := 2.2
const SWING := 0.36
var called := 0
var volleys: Array = []
var _volley_in := 0.0
var _volleys_left := 0
## (for the pictures: what he does next)
var force := ""
var _twice := false
var _turn_of := 0
var _been: Array = []
var _stood := 0.0
var _stood_at := Vector2.INF
var _last_acts: Array = []
var _burnt_at := -9.0
var _hurt_at := -9.0
var _omen = null
var _immune := false
var _taken := 0.0


## `out`: he is out already, his entrance has shown him
func begin(p, out := false) -> void:
	place = p
	D = p.D
	var his: Monster = p.m
	var r: Rect2 = p.room
	m = his
	room = r
	m.h2.fight = self
	m.held_in = false
	m.max_life = LIFE
	m.life = LIFE
	main = D.main
	hero = D.hero
	town = D.town
	A = town.arena
	D.fight = self
	var M = main._monsters
	# (whoever of the horde is in the square with him has fled for good; the rest wait out of sight)
	town.town.calm(true, town.end)
	for x in M.list.duplicate():
		if is_instance_valid(x) and not x.boss and not x.dead and room.grow(1.0).has_point(x.world):
			M.take_off(x)
	M.wake(m)
	m.wake_up()
	_shut()
	_strings()
	D.night_to = 0.72
	D.lamps_to = 0.0
	if hero.props == null:
		var props = load("res://scripts/props.gd").new()
		props.map = M.map
		props.hero = hero
		props.loot = main.loot
		props.sfx = main.sfx
		M.get_parent().add_child(props)
		hero.props = props
	jars = place.jars
	for j in jars:
		if int(j["prop"]["state"]) != 0:
			j["spilt"] = true
	D.fight = self
	D.wake()
	var eye := Eye.new(self)
	# (his entrance's eye goes on into the fight's: no going back to the hero between)
	if place.eye_from.size() == 2:
		eye.at = place.eye_from[0]
		eye.zoom = place.eye_from[1]
		place.eye_from = []
	add_child(eye)
	if out:
		t = 1.5
	else:
		D.play("laugh", "laugh")
		D._say("stoker_roar", 1.0)
	var L: Sprite2D = D.town_lamp()
	if L != null:
		L.visible = false
	town.town.gather(room)


## The double's own monster: what the hero's blows know him by, his picture his own.
func _made(kind: String, name: String, life: float, r: float) -> Monster:
	var M = main._monsters
	var w := _world(D.HEAP)
	var x := Monster.new()
	x.mgr = M
	x.setup({"kind": kind, "name": name, "x": w.x, "y": w.y, "fx": 0.7, "fy": 0.7, "r": r, "life": life, "maxLife": life, "dmgMin": 1.0, "dmgMax": 1.0,
		"speed": 0.0, "packId": -77, "boss": false, "xp": 0.0}, {"ranged": false, "windup": 1.0, "element": "fire", "name": name}, M._figures.values()[0])
	x.h2.fight = self
	x.set_meta("no_shadow", true)
	x.set_meta("no_lock_ring", true)
	town.stands.add_child(x)
	return x


## (the room's rule, on the screen's places)
func in_room(p: Vector2, more := 0.0) -> bool:
	return room.grow(more).has_point(Iso.to_world(p))


## THE WAYS OUT BURN while he is fought: a fire on every tile and a half where the square opens.
func _shut() -> void:
	var map = main._monsters.map
	var n := 0
	for side in 4:
		var along := Vector2i(1, 0) if side < 2 else Vector2i(0, 1)
		var from := Vector2i(int(room.position.x), int(room.position.y) if side == 0 else int(room.end.y) - 1) if side < 2 else Vector2i(int(room.position.x) if side == 2 else int(room.end.x) - 1, int(room.position.y))
		var out := [Vector2i(0, -1), Vector2i(0, 1), Vector2i(-1, 0), Vector2i(1, 0)][side] as Vector2i
		for i in int(room.size.x if side < 2 else room.size.y):
			var q := from + along * i
			if i % 3 == 0 and map.walkable(q.x, q.y) and map.walkable(q.x + out.x * 2, q.y + out.y * 2):
				var b = Fires.Blaze.new(Iso.to_screen(q.x + 0.5, q.y + 0.5), 30.0, 4, 500 + n)
				n += 1
				b.one = true
				b.power = 0.0
				b.to = 1.2
				b.stand_in(town.stands)
				gates.append(b)


## THE STRINGS: the lanterns that hang from over the heap out to the walls, told apart by which way they go.
func _strings() -> void:
	var L: Array = town.town.land["glows"]
	var all: Array = []
	var c: Vector2 = town.end
	for i in L.size():
		var o := Vector2(L[i][0], L[i][1]) - c
		if o.length() < 19.0 and o.length() > 1.0 and float(L[i][2]) > 2.4 and room.grow(3.0).has_point(c + o):
			all.append({"i": i, "o": o, "a": o.angle(), "up": 14.0 if place.low.has(i) else float(L[i][2]) * 39.2})
	all.sort_custom(func(p, q): return p["a"] < q["a"])
	for q in all:
		if strings.is_empty() or absf(angle_difference(strings[-1]["a"], q["a"])) > 0.13:
			strings.append({"a": q["a"], "of": []})
		strings[-1]["of"].append(q)
		strings[-1]["a"] = q["a"]
	if strings.size() > 1 and absf(angle_difference(strings[0]["a"], strings[-1]["a"])) < 0.2:
		strings[0]["of"].append_array(strings[-1]["of"])
		strings.pop_back()
	strings = strings.filter(func(q): return q["of"].size() >= 4)
	for q in strings:
		q["of"].sort_custom(func(x, y): return x["o"].length() < y["o"].length())


func _exit_tree() -> void:
	if is_instance_valid(town) and is_instance_valid(town.town):
		town.town.calm(false)
		town.town.gather()
	for b in ring + gates:
		if is_instance_valid(b):
			b.gone()
	_drop_omens()
	for q in waters:
		if is_instance_valid(q["w"]):
			q["w"].queue_free()
	_part_ghost()


func _world(p: Vector2) -> Vector2:
	return Iso.to_world(A + p)


func hero_at() -> Vector2:
	return Iso.to_screen(hero.world.x, hero.world.y)


func count(k: String) -> void:
	tally[k] = tally.get(k, 0) + 1


## 0 in the middle of the free square, 1 at its edge
func edge(p: Vector2, k := -1.0) -> float:
	return ((p - A - FREE_AT) / (FREE * (shrink if k < 0.0 else k))).length()


# --- his blows ---

## What stands in a blow's ground is struck. Whether it was.
func struck_by(kind: String, q: Dictionary) -> bool:
	if phase > 1:
		_smash(q)
	if hero.life <= 0.0 or over or not Ground.inside(q, hero_at()):
		return false
	var was: float = hero.life + hero.barrier
	hero.hurt_by(HARM[kind], "fire", [], {}, m)
	if hero.life + hero.barrier < was:
		count("hit " + kind)
		if kind != "burning":
			var o: Vector2 = hero_at() - q["at"]
			hero.knock(Iso.to_world(o if o.length() > 4.0 else Vector2(-D.side, 0.4)).normalized(), 1.6)
			main.fx.hold_for(0.1)
	return true


## (his blows carry the jars off: the water boils away in them)
func _smash(q: Dictionary) -> void:
	for j in jars:
		if int(j["prop"]["state"]) == 0 and Ground.inside(q, j["at"], 10.0):
			j["his"] = true
			hero.props.strike(Vector2(j["prop"]["x"], j["prop"]["y"]), 0.0)


func tell(kind: int, p: Vector2, r: float, secs: float, way := Vector2(1, 0), far := 0.0):
	var o = Ground.Omen.new(kind, p.round(), r, secs, D.boil, way, far)
	town.under.add_child(o)
	omens.append(o)
	return o


## For whoever looks where to step (check_djinn_fight.gd): the grounds of the blows on their way.
func dangers() -> Array:
	return omens.filter(func(o): return is_instance_valid(o) and o.q["left"] > -0.02).map(func(o): return o.q)


# --- the jars and their water ---

func _spill(j: Dictionary) -> void:
	j["spilt"] = true
	D._place_of(j["s"], "shard_%d" % j["k"], Vector2.ZERO, j["s"].scale.x)
	var p: Vector2 = j["at"]
	for i in 12:
		D.air.spark(p - A + Vector2(randf_range(-10, 10), -30), Vector2(randf_range(-220, 220), randf_range(-300, -60)), 0.6, 3, 700.0)
	if j.get("his", false):
		count("jar lost")
		_steam(p, 7, 70.0)
		D._say("gate_fire_out", -4.0)
		return
	count("jar")
	# (the way of the blow; and it finds the fire nearest that way)
	var way: Vector2 = ((p - hero_at()) * Vector2(1, Ground.DEEP)).normalized()
	var best := 0.75
	var to := way
	for b in D.doors:
		var o: Vector2 = (b.position - p) * Vector2(1, Ground.DEEP)
		if b.wet <= 0.0 and st != "call" and o.length() < Ground.Water.REACH * 0.95 and absf(way.angle_to(o)) < best * (0.6 if b != D.home_fire and b != door else 1.4):
			best = absf(way.angle_to(o))
			to = o.normalized()
	if st == "call":
		var o: Vector2 = (A + D.HEAP - p) * Vector2(1, Ground.DEEP)
		if absf(way.angle_to(o)) < 1.0:
			to = o.normalized()
	var w = Ground.Water.new(p, way.slerp(to, 0.75).normalized(), D.boil, town)
	town.under.add_child(w)
	waters.append({"w": w, "t": 0.0, "done": []})
	D._say("colossus_water_slam", -5.0)
	if OS.has_environment("DJINN_TRACE"):
		print("DJINN trace %.1f water at %s way %s, he %s %s in %s: %.2f s" % [clock, p - A, w.way, st, D.move, (D.home_fire.position - A) if D.home_fire != null else Vector2.ZERO, w.when(D.home_fire.position) if D.home_fire != null else -1.0])


func _steam(p: Vector2, n: int, wide: float) -> void:
	for i in n:
		D.air.steam(p - A + Vector2(randf_range(-wide, wide), randf_range(-40, 0)), Vector2(randf_range(-36, 36), randf_range(-90, -20)), randf_range(1.3, 2.6))


func _run_water(dt: float) -> void:
	for q in waters:
		q["t"] += dt
		if q["t"] > 1.2 or not is_instance_valid(q["w"]):
			continue
		for b in D.doors + D.burning + ring + D._street.map(func(f): return f["b"]):
			if not is_instance_valid(b) or q["done"].has(b) or q["w"].when(b.position) > q["t"]:
				continue
			q["done"].append(b)
			var was: float = b.power
			b.wet = 12.0
			b.white = 0.0
			if was > 0.1:
				_steam(b.position, 5, b.wide)
				D._say("gate_fire_out", -1.0)
			if b == D.home_fire and D.body.visible or b == door and st == "warn":
				_douse(b)
		if st == "call" and q["w"].when(A + D.HEAP) < q["t"]:
			_steam(A + D.HEAP, 6, 60.0)
			_douse(null)
	# (what it has put out smokes on for a while)
	for b in D.doors + ring:
		if b.wet > 8.8 and randf() < dt * 3.5:
			_steam(b.position, 1, b.wide)
	# (off his back and his arms, behind the hero who strikes him)
	if st == "low" and t < 4.2 and randf() < dt * 9.0:
		D.behind.steam(Vector2(randf_range(-210, 210), randf_range(-170, -40)), Vector2(randf_range(-30, 30), -70), randf_range(1.3, 2.4))
	waters = waters.filter(func(q): return q["t"] < 1.3)


## THE WATER TAKES HIS FIRE WITH HIM IN IT: he burns low at once.
func _douse(b) -> void:
	if _immune or over or st == "low":
		return
	count("low")
	low_n += 1
	_drop_omens()
	D._blow = 0.0
	if st == "warn":
		D.stand_at(b.position - A, b)
		D.face(hero_at())
		D.body.visible = true
		_stand_there(b.position)
	_go("low")
	D.fire_to = 0.0
	D.fire = minf(D.fire, 0.45)
	D.play("fall", "low")
	_steam(D.position + Vector2(0, -30), 9, 170.0)
	for i in 14:
		D.behind.steam(Vector2(randf_range(-190, 190), randf_range(-190, -20)), Vector2(randf_range(-50, 50), randf_range(-120, -40)), randf_range(1.5, 2.8))
	D._say("gate_fire_out", 5.0)
	D._say("chained_hurt", 2.0)
	main.fx.kick(4.0)
	main.fx.hold_for(0.08)
	_part_ghost()


# --- what he does ---

func _go(s: String) -> void:
	st = s
	t = 0.0


func _drop_omens() -> void:
	for v in volleys:
		for q in v["s"]["of"]:
			q["on"] = false
			if is_instance_valid(town.town):
				town.town.lamp(q["i"], false)
	volleys = []
	D.lights = []
	for o in omens:
		if is_instance_valid(o):
			o.queue_free()
	omens = []
	_omen = null


func _stand_there(p: Vector2) -> void:
	m.world = Iso.to_world(p)


func _sink() -> void:
	_go("sink")
	_immune = false
	# (from 65% down he is out and gone again, and out once more, every other time)
	_turn_of += 1
	_twice = phase > 1 and _turn_of % 2 == 0
	if D.home_fire != null:
		D.home_fire.to = 1.7
	D._say("fire", -2.0)
	D.ring_to = 0.0
	D.play("sink", "sink")
	if ghost != null:
		ghost.leave()


## Which fire he comes out of: one that burns, the hero before it and not far, and not the one he went into.
func _choose(not_these: Array, ghost_room := false):
	var h := hero_at()
	var best = null
	var most := -1e9
	for b in D.doors:
		if b.wet > 0.0 or b in not_these or edge(b.position) > 0.96:
			continue
		var o: Vector2 = h - b.position
		# (never the same corner over and over: where he was lately, no)
		if b in _been:
			continue
		if ghost_room and not_these.any(func(n): return n != null and is_instance_valid(n) and absf(n.position.x - b.position.x) < 330.0):
			continue
		var s := randf() * 130.0
		s -= absf(o.y - (95.0 if phase == 1 else 56.0)) * (1.4 if o.y > 10.0 else 4.0)
		s -= maxf(0.0, absf(o.x) - 150.0) * 0.7
		if s > most:
			most = s
			best = b
	return best


## WHO STANDS STILL: a fire of its own under his feet (it burns only while the djinn has to do with it).
func _under(was):
	if _stood < STILL:
		return null
	var h := hero_at()
	if edge(h) > 0.9:
		return null
	count("under him")
	for b in D.doors:
		if b != was and b.wet <= 0.0 and ((b.position - h) * Vector2(1, Ground.DEEP)).length() < 90.0:
			return b
	if ((A + D.HEAP - h) * Vector2(1, Ground.DEEP)).length() < 130.0:
		return null
	var b = D._door(h - A, 40.0, 6)
	b.power = 0.0
	b.set_meta("brief", true)
	D.doors.append(b)
	return b


func _shut_brief(b) -> bool:
	if b == null or not b.has_meta("brief"):
		return false
	D.doors.erase(b)
	_been.erase(b)
	D.home_fire = null
	b.to = 0.0
	b.create_tween().tween_callback(b.gone).set_delay(1.0)
	return true


## (the nearest that burns at all, when none is as he would have it)
func _any(not_these: Array):
	var best = null
	for b in D.doors:
		if b.wet <= 0.0 and not b in not_these and edge(b.position) < 1.0 and (best == null or hero_at().distance_to(b.position) < hero_at().distance_to(best.position)):
			best = b
	return best


func _physics_like(dt: float) -> void:
	if not over and hero.life > 0.0 and not room.grow(-1.4).has_point(hero.world):
		var to: Vector2 = town.end - hero.world
		hero.world += to.normalized() * dt * 6.0
		_singe()
	if phase < 3 and shrink > 0.99:
		return
	shrink = move_toward(shrink, SHRUNK, dt * 0.07)
	for i in ring.size():
		var a := TAU * (i + 0.5) / ring.size()
		var p: Vector2 = A + FREE_AT + Vector2(cos(a), sin(a)) * FREE * (shrink * 1.07)
		ring[i].position = p.round()
		ring[i].front.position = p.round() + Vector2(0, 14)
	var e := edge(hero_at())
	if e > 1.0 and hero.life > 0.0 and not over:
		hero.world = hero.world + (Iso.to_world(A + FREE_AT) - hero.world).normalized() * dt * minf(5.4, 3.0 + (e - 1.0) * 14.0)
		_singe()


## fire underfoot: a little, again and again
func _singe() -> void:
	if clock - _burnt_at < 0.45:
		return
	_burnt_at = clock
	struck_by("burning", {"kind": 0, "at": hero_at(), "r": 40.0})


func _process(dt: float) -> void:
	# (taken off the floor to be laid anew: djinn_place.gd puts all of this away)
	if not is_instance_valid(m) and not over:
		return
	clock += dt
	t += dt
	omens = omens.filter(func(o): return is_instance_valid(o) and not o.is_queued_for_deletion())
	for j in jars:
		if int(j["prop"]["state"]) != 0 and not j.has("spilt"):
			_spill(j)
	_run_water(dt)
	m.seen = D.body.visible and not over
	if over:
		return
	_physics_like(dt)
	if hero.life <= 0.0:
		if st != "won":
			_go("won")
			_drop_omens()
			if D.body.visible:
				D.play("laugh", "laugh")
			D._say("stoker_roar", 1.0)
		return
	_stood += dt
	if _stood_at.distance_to(hero_at()) > 70.0:
		_stood_at = hero_at()
		_stood = 0.0
	_step_volleys(dt)
	for f in D._street:
		if is_instance_valid(f["b"]) and f["b"].to > 0.0 and f["b"].wet <= 0.0 and f["t"] > 0.25 and Ground.inside({"kind": 0, "at": f["b"].position, "r": 42.0}, hero_at()):
			_singe()
			break
	match st:
		"lamp":
			if t > 1.9 and not m.waits:
				_sink()
		"sink":
			if not D.body.visible:
				var was = D.home_fire
				if _shut_brief(was):
					was = null
				if called < CALLS.size() and m.life / m.max_life < CALLS[called]:
					_call(was)
					return
				door = _under(was)
				if door == null:
					door = _choose([was])
				if door == null:
					door = _any([was])
				if door == null:
					# (every door shut: he waits under the stones for one to burn again)
					D.home_fire = null
					if was != null:
						was.low = false
						was.to = 1.0
						was.tones = 1
					return
				_warn()
		"warn":
			door.white = minf(1.0, t / 0.7 * 1.6) * (0.82 + 0.18 * sin(t * 40.0))
			if randf() < dt * 40.0:
				D.air.spark(door.position - A + Vector2(randf_range(-40, 40), -20), Vector2(randf_range(-60, 60), randf_range(-420, -200)), 0.7)
			if t >= 0.7:
				_emerge()
		"burst":
			if D.move != "burst":
				if _twice:
					_sink()
				else:
					_next_act()
		"tell":
			_aim_on(dt)
			if t >= TELL:
				_go("act")
				D.play(acts[0], "blow" if acts[0] == "draw" else "stand")
		"act":
			_aim_on(dt)
			if acts[0] == "draw":
				if D.move == "blow" and t > 24.0 / 30.0 + D.breath_far / 620.0:
					D.play("unblow")
				if D.move == "stand":
					_act_over()
			elif D.move != acts[0] or D.at > 50.0 and acts.size() > 1:
				_act_over()
		"open":
			if t > OPEN[phase - 1]:
				_sink()
		"call":
			_calling(dt)
		"low":
			if t > LOW and D.move == "low":
				_immune = true
				D.fire_to = 1.0
				D.play("rise")
				# (his fire comes back into him all at once: who still stands under him is thrown off)
				_omen = tell(0, D.position + Vector2(0, 10), 150.0, 0.8)
				_go("rise")
		"rise":
			if t >= 0.8 and is_instance_valid(_omen) and not _omen.has_meta("done"):
				_omen.set_meta("done", true)
				D._say("explode", -2.0)
				D._burst_of(Vector2(0, -10), 26, 520.0)
				main.fx.kick(3.5)
				struck_by("burst", _omen.q)
			if D.move != "rise" and t >= 0.8:
				_sink()


func _warn() -> void:
	_go("warn")
	count("out")
	_been.append(door)
	if _been.size() > 2:
		_been.pop_front()
	door.pace = 3.0
	door.to = 1.9
	D._say("fire_pop", 2.0)
	D._say("fire", 0.0)
	tell(0, door.position + Vector2(0, 10), 138.0, 0.7 + 11.0 / 30.0)
	_stand_there(door.position)
	if phase == 3 and ghost == null and not _twice:
		var other = _choose([door], true)
		if other != null:
			ghost = Ghost.new(self, other)
			town.stands.add_child(ghost)
			tell(0, other.position + Vector2(0, 10), 138.0, 0.7 + 11.0 / 30.0)


func _emerge() -> void:
	door.tones = 0
	D.stand_at(door.position - A, door)
	D.face(hero_at())
	D.body.visible = true
	D.play("burst")
	door.create_tween().tween_property(door, "white", 0.0, 0.2)
	door.pace = 1.0
	door.to = 1.0
	D.ring_to = 1.0
	var n: int = [2, 3, 3][phase - 1]
	acts = []
	for i in n:
		acts.append("")
	_go("burst")


func _next_act() -> void:
	if acts.is_empty():
		_go("open")
		D.play("stand")
		return
	var o: Vector2 = (hero_at() - D.position) * Vector2(1, Ground.DEEP)
	var near := o.length() < 300.0
	var can: Array = ["fists", "fists", "draw"] if near else ["draw", "draw"]
	if phase > 1 and D.doors.size() < MOST_DOORS and not _last_acts.has("throw"):
		can = ["throw"]
	elif phase > 1:
		can.append("throw")
	can = can.filter(func(a): return _last_acts.is_empty() or a != _last_acts[-1] or can.count(a) == can.size())
	var a: String = can.pick_random() if force == "" else force
	force = ""
	_last_acts.append(a)
	if _last_acts.size() > 3:
		_last_acts.pop_front()
	acts[0] = a
	count(a)
	D.face(hero_at())
	_go("tell")
	match a:
		"fists":
			_omen = tell(0, D.position + Vector2(-120.0 * D.side, 113.0), 205.0, TELL + 27.0 / 30.0)
		"draw":
			D.aim = hero_at()
			_omen = tell(1, D.position, 84.0, TELL + 24.0 / 30.0)
			_lane()
		"throw":
			D.aim = hero_at()
			_omen = tell(2, D.aim, 150.0, TELL + 35.0 / 30.0 + 0.7)


## (the stall's shadow goes after him till a third of a second before it is let go; then it stays where it is)
func _aim_on(dt: float) -> void:
	if not is_instance_valid(_omen):
		return
	var h := hero_at()
	if acts[0] == "draw" and _omen.t < TELL + 0.3:
		# (his face goes after him as he draws in, till he has breath enough)
		D.aim = (D.aim as Vector2).move_toward(h, dt * 230.0)
		_lane()
	if acts[0] != "throw" or _omen.t > TELL + (0.8 if phase == 2 else 0.95):
		return
	if edge(h) > 0.86:
		h = A + FREE_AT + (h - A - FREE_AT) / edge(h) * 0.86
	if acts[0] == "throw":
		h = _clear(h)
	D.aim = (D.aim as Vector2).move_toward(h, dt * 260.0)
	_omen.move_to(D.aim)


## Where a stall may come down: not on another fire, nor on his lamp's heap (one door apart from the next).
func _clear(p: Vector2) -> Vector2:
	for n in 3:
		for q in D.doors.map(func(b): return b.position) + [A + D.HEAP]:
			var o: Vector2 = (p - q) * Vector2(1, Ground.DEEP)
			if o.length() < 175.0:
				p = q + (o.normalized() if o.length() > 1.0 else Vector2(0.6, 0.8)) * 178.0 / Vector2(1, Ground.DEEP)
	return p


func _lane() -> void:
	var w: Vector2 = D.aim - D.position
	if w.length() < 60.0:
		w = Vector2(-D.side, 0.5) * 60.0
	var n := w.normalized()
	D.breath_far = clampf(w.length() + 240.0, 380.0, 640.0)
	_omen.q["way"] = (n * Vector2(1, Ground.DEEP)).normalized()
	_omen.q["far"] = D.breath_far * (n * Vector2(1, Ground.DEEP)).length()
	_omen.move_to(D.position + n * 70.0)


func _act_over() -> void:
	acts.pop_front()
	_omen = null
	_next_act()


# --- the lanterns ---
func _call(was) -> void:
	called += 1
	count("call")
	_twice = false
	_part_ghost()
	if was != null:
		was.to = 1.0
	door = null
	D.stand_at(D.HEAP, null)
	D.face(hero_at())
	_stand_there(D.position)
	D.body.visible = true
	D.play("burst", "laugh")
	D._say("stoker_roar", 1.0)
	D.ring_to = 1.0
	_volleys_left = VOLLEYS[phase - 1]
	_volley_in = 0.9
	_go("call")


func _calling(dt: float) -> void:
	if D.move == "stand":
		D.play("laugh", "laugh")
	_volley_in -= dt
	if _volley_in <= 0.0 and _volleys_left > 0:
		_volleys_left -= 1
		_volley_in = VOLLEY["every"] + (0.2 if phase == 1 else 0.0)
		var n := strings.size()
		# (the one over the hero, and one that crosses it: the next on the side he stands, then the one across the lamp, by turns)
		var o: Vector2 = Iso.to_world(hero_at() - (A + D.HEAP))
		var first := 0
		for i in n:
			if absf(angle_difference(strings[i]["a"], o.angle())) < absf(angle_difference(strings[first]["a"], o.angle())):
				first = i
		var on := 1 if angle_difference(strings[first]["a"], o.angle()) > 0.0 else -1
		# (from his second part on, every other time, its fire is blown over to where the hero stands, as far as SWING: between two strings is no place to rest)
		_light(first, clampf(angle_difference(strings[first]["a"], o.angle()), -SWING, SWING) if phase > 1 and _volleys_left % 2 == 0 else 0.0)
		if n > 1:
			_light(posmod(first + (on if _volleys_left % 2 else on * maxi(1, n / 2)), n))
	if _volleys_left <= 0 and volleys.is_empty() and _volley_in < 0.3:
		for b in D.doors:
			b.wet = 0.0
		_sink()


## A string of lanterns lit again, from over the lamp outward: the stones under it glow; then their fire comes down.
func _light(i: int, turn := 0.0) -> void:
	var S: Dictionary = strings[i]
	var far: Vector2 = (S["of"][-1]["o"] as Vector2).rotated(turn)
	var end: Vector2 = Iso.to_screen(far.x, far.y)
	var way: Vector2 = (end * Vector2(1, Ground.DEEP)).normalized()
	var o = tell(1, A + D.HEAP + end.normalized() * VOLLEY["from"], VOLLEY["r"], VOLLEY["tell"], way, (end * Vector2(1, Ground.DEEP)).length() - VOLLEY["from"])
	volleys.append({"s": S, "t": 0.0, "o": o, "q": o.q, "end": end, "turn": turn, "fell": 0.0, "hit": false})
	D._say("fire_pop", 0.0)


func _step_volleys(dt: float) -> void:
	D.lights = []
	for v in volleys:
		v["t"] += dt
		var u: float = v["t"] / VOLLEY["tell"]
		var L: Array = v["s"]["of"]
		for k in L.size():
			var q: Dictionary = L[k]
			var on: bool = u > 0.45 * k / L.size() and u < 1.0
			if q.get("on", false) != on:
				q["on"] = on
				town.town.lamp(q["i"], on)
			if on:
				var p: Vector2 = Iso.to_screen(q["o"].x, q["o"].y) + D.HEAP - Vector2(0, q["up"] - 6.0)
				if randf() < dt * (7.0 + 16.0 * u):
					D.air.gout(p + Vector2(randf_range(-4, 4), 0), Vector2(randf_range(-14, 14), -46), 0.4, 1, 1.0, 20.0, 0.05, 0.8, 2)
		if u < 1.0:
			for k in [0.3, 0.75]:
				D.lights.append(Vector4(A.x + D.HEAP.x + v["end"].x * k, A.y + D.HEAP.y + v["end"].y * k, 240.0, 0.9 * u))
		else:
			# (down they come, from the lamp outward)
			if v["fell"] == 0.0:
				D._say("fire", 2.0)
				main.fx.kick(2.0)
			var was: float = v["fell"]
			v["fell"] = minf(1.0, was + dt / 0.28)
			for q in L:
				var at: float = q["o"].length() / L[-1]["o"].length()
				if at > was and at <= v["fell"]:
					var o: Vector2 = (q["o"] as Vector2).rotated(v["turn"])
					var g: Vector2 = Iso.to_screen(o.x, o.y) + D.HEAP
					var from: Vector2 = Iso.to_screen(q["o"].x, q["o"].y) + D.HEAP - Vector2(0, q["up"])
					for i in 3:
						D.air.gout(from.lerp(g, 0.7 - 0.3 * i) + Vector2(randf_range(-12, 12), 0), (g - from).normalized() * 620.0 + Vector2(randf_range(-20, 20), 0), 0.3, 1, 2.0, 0.0, 0.05, 0.7, 1)
					var b = Fires.Blaze.new(A + g, 30.0, 4, int(g.x))
					b.tones = 1
					b.one = true
					b.power = 1.5
					b.white = 0.3
					b.knee = true
					b.thin = D._hides(b.position)
					b.stand_in(town.stands)
					D._street.append({"b": b, "t": 0.1})
			if not v["hit"]:
				v["hit"] = struck_by("lantern", v["q"])
	volleys = volleys.filter(func(v): return v["fell"] < 1.0)


# --- his life ---

func _phase(n: int) -> void:
	phase = n
	TELL = TELLS[n - 1]
	count("phase %d at %.0f" % [n, clock])
	D._say("boss_roar", 2.0)
	main.fx.kick(4.0)
	if n == 3:
		for i in 14:
			var b = Fires.Blaze.new(A + FREE_AT, 34.0, 4, 300 + i)
			b.one = true
			b.power = 0.0
			b.to = 1.15
			b.pace = 0.5
			b.stand_in(town.stands)
			ring.append(b)
		D._say("explode", 0.0)


func hurt(dmg: float) -> void:
	D._hit = maxf(D._hit, 0.05)
	_taken += dmg
	var k := m.life / m.max_life
	if phase < 2 and k < 0.65:
		_phase(2)
	if phase < 3 and k < 0.30:
		_phase(3)
	# (THE MARK: at once he breaks off and goes home to call the lanterns; burnt low, he lies till he may rise, or till the next mark)
	var at_: int = called + (1 if st == "low" else 0)
	if at_ < CALLS.size() and k < CALLS[at_] and st in ["burst", "tell", "act", "open", "low", "rise"] and not over:
		_drop_omens()
		D._blow = 0.0
		D.fire_to = 1.0
		_sink()
	if clock - _hurt_at > 1.4 and dmg > m.max_life * 0.012:
		_hurt_at = clock
		D._say("chained_hurt", -3.0)
	if m.life <= 1.0 and not over:
		_end()


## HIS END: he is torn down into his lamp first (djinn.gd die), and only then has he fallen, by the game's own rules.
func _end() -> void:
	over = true
	count("dead at %.0f" % clock)
	_drop_omens()
	_part_ghost()
	D._blow = 0.0
	for b in ring + gates:
		b.to = 0.0
	# (out of the reach of the thumb's aim while he is torn down)
	m.world = _world(Vector2(0, -2600))
	await D.die()
	m.world = Iso.to_world(D.lamp.position)
	gone = true
	m._take(99.0, "phys", false, false, [], false, true)
	await get_tree().create_timer(1.3).timeout
	left = true
	town.town.calm(false)


var gone := false
var left := false


func _part_ghost() -> void:
	if ghost != null:
		ghost.apart()


## THE ONE THAT IS ONLY SMOKE: he stands up as he does, without the lid; a blow goes through him, and he is gone.
class Ghost:
	extends Node2D
	var fight
	var D
	var b
	var body: Sprite2D
	var mat: ShaderMaterial
	var m
	var move := ""
	var at := 0.0
	var t := 0.0
	var side := 1.0
	var done := false

	func _init(f, fire) -> void:
		fight = f
		D = f.D
		b = fire
		position = b.position
		b.pace = 3.0
		b.to = 1.9
		body = D._thing()
		mat = D.mat.duplicate()
		mat.set_shader_parameter("smoke", 1.0)
		mat.set_shader_parameter("heat", -0.05)
		mat.set_shader_parameter("ash", 0.0)
		body.material = mat
		body.visible = false
		add_child(body)
		side = 1.0 if f.hero_at().x < position.x + 30.0 else -1.0
		m = f._made("djinnsmoke", "smoke", 30.0, 1.25)
		m.world = Iso.to_world(position)
		fight.main._monsters.list.append(m)
		m.wake_up()

	func _process(dt: float) -> void:
		t += dt
		at += dt * 30.0
		if move == "":
			b.white = minf(1.0, t / 0.7 * 1.6) * (0.82 + 0.18 * sin(t * 40.0))
			if t >= 0.7:
				move = "burst"
				at = 0.0
				body.visible = true
				b.tones = 0
				b.low = true
				b.to = 1.0
				b.pace = 1.0
				b.create_tween().tween_property(b, "white", 0.0, 0.2)
		elif at >= float(D.map["moves"][move]["end"]):
			if move == "sink":
				_free()
				return
			move = "laugh" if move == "burst" else ("stand" if move == "laugh" and randf() < 0.4 else move)
			at = 0.0
		if move != "":
			D.dress(body, mat, move, at, side, 0.0)
			mat.set_shader_parameter("t", t)

	func leave() -> void:
		if move != "" and move != "sink":
			move = "sink"
			at = 0.0
		elif move == "":
			_free()

	func apart() -> void:
		if done:
			return
		if body.visible:
			for i in 22:
				D.air.gout(position - D.town.arena + Vector2(randf_range(-130, 130), randf_range(-330, -20)), Vector2(randf_range(-150, 150), randf_range(-160, 20)), randf_range(0.7, 1.4), 2, -9.0, 50.0, 0.2)
			D._say("fire", -4.0)
		_free()

	func _free() -> void:
		if done:
			return
		done = true
		b.tones = 1
		b.low = false
		b.white = 0.0
		b.to = 1.0
		fight.ghost = null
		if is_instance_valid(m) and not m.dead:
			fight.main._monsters.list.erase(m)
			m.queue_free()
		queue_free()


## THE CAMERA OF THE FIGHT: between him and the hero, as far out as it takes for his head and his lifted fists to be whole and the hero
## above the buttons; it comes and goes slowly. After the hero's own step, which sets his camera.
class Eye:
	extends Node
	var f
	var at := Vector2.INF
	var zoom := 1.0
	const LEAST := 0.645
	var held: Array = []

	func _init(fight) -> void:
		f = fight
		process_priority = 100

	func _process(dt: float) -> void:
		var cam: Camera2D = f.hero._cam
		if cam == null:
			return
		var h: Vector2 = f.hero_at()
		var size: Vector2 = f.main.get_viewport().get_visible_rect().size
		var him: Vector2 = f.D.position
		if f.st == "warn" and f.door != null:
			him = f.door.position
		if f.over:
			him = f.D.lamp.position
		var box := Rect2(h - Vector2(150, 90), Vector2(300, 100))
		box = box.merge(Rect2(him - Vector2(190, 462), Vector2(380, 478)))
		if f.ghost != null and absf(f.ghost.position.x - h.x) < 1000.0:
			box = box.merge(Rect2(f.ghost.position - Vector2(120, 400), Vector2(240, 400)))
		if f.over and f.D.lamp_down:
			box = Rect2(h - Vector2(260, 210), Vector2(520, 230))
		if f.left:
			box = Rect2(h - Vector2(100, 90), Vector2(200, 100))
		# (the boss's bar above, the buttons below)
		var z := clampf(minf((size.y - 50.0 - 92.0) / box.size.y, (size.x - 40.0) / box.size.x), LEAST, 1.0)
		if at == Vector2.INF:
			at = h - Vector2(0, 24)
			zoom = cam.zoom.x
		zoom = lerpf(zoom, z, 1.0 - exp(-dt * (4.2 if z < zoom else 1.2)))
		var to := box.get_center() + Vector2(0, (92.0 - 50.0) / 2.0 / zoom)
		# (never his own feet under the buttons, whoever stands where)
		var half := size / 2.0 / zoom
		to.y = maxf(to.y, h.y + 14.0 - half.y + 92.0 / zoom)
		at = at.lerp(to, 1.0 - exp(-dt * 3.4))
		at.y = maxf(at.y, h.y + 10.0 - half.y + 80.0 / zoom)
		cam.zoom = Vector2.ONE * zoom
		# (his own camera's trembling kept, its leaning not)
		cam.offset = at - f.hero.position + (cam.offset - Vector2(0, -24) - f.hero.lean).limit_length(16.0)
		if held.is_empty():
			held = [cam.limit_left, cam.limit_right, cam.limit_top, cam.limit_bottom]
			cam.limit_left = -10000000
			cam.limit_right = 10000000
			cam.limit_top = -10000000
			cam.limit_bottom = 10000000
		if f.left and zoom > 0.99:
			queue_free()

	func _exit_tree() -> void:
		if is_instance_valid(f.hero) and f.hero._cam != null:
			f.hero._cam.zoom = Vector2.ONE
			# (the floor's own edges given back to his camera: without them it showed the dark beyond the town)
			if not held.is_empty():
				f.hero._cam.limit_left = held[0]
				f.hero._cam.limit_right = held[1]
				f.hero._cam.limit_top = held[2]
				f.hero._cam.limit_bottom = held[3]
