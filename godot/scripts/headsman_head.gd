## ONE OF THE HEADS OUT OF HIS BASKET (headsman_fight.gd), one of the monsters while it lives, so that every blow finds it: flung out in an arc, it
## hops after the hero, snaps at him, bites (little) and holds on, slowing him, till he strikes or dodges. Struck, it flies the way of the blow; into
## its headsman, if he stands that way, and he has it on his arm. After its eight seconds it lies still and sinks away.
extends RefCounted

const FIGURE := "headsman_head"
const LIVE := 8.0
const PACE := 4.3
const BITE := 0.04
## (how far off the way of the blow he may stand and be hit)
const TOWARD := 0.62
const DEF := {"name": "Head", "life": 1, "dmgMin": 1, "dmgMax": 1, "speed": 4.3, "radius": 0.3, "range": 1, "windup": 0.3, "cooldown": 1, "xp": 0, "ranged": false, "projSpeed": 0, "keepMax": 0, "element": "phys", "aoe": 0, "size": "small"}

var boss = null
var how := "flung"     # flung, hops, holds, flies, lies
var t := 0.0
var age := 0.0
var from := Vector2.ZERO
var to := Vector2.ZERO
var secs := 0.5
var up := 0.0
var quiet := false
var who := 0
var snap := 0.0
var _off := Vector2.ZERO
var _uses := 0


static func make(m, at: Vector2, land: Vector2, long: float, man := 0):
	var art = m.h2.figure(m, FIGURE)
	if art == null:
		return null
	var q = m.get_script().new()
	q.mgr = m.mgr
	q.setup({"kind": FIGURE, "id": 200000 + randi() % 90000, "x": at.x, "y": at.y, "fx": 1.0, "fy": 0.0, "r": 0.3, "life": 50.0, "maxLife": 50.0, "dmgMin": 1.0, "dmgMax": 1.0, "speed": PACE, "packId": -9, "boss": false, "name": "Head"}, DEF, art)
	q.h2 = load("res://scripts/headsman_head.gd").new()
	q.h2.boss = m
	q.h2.who = man % 3
	q.h2.from = at
	q.h2.to = land
	q.h2.secs = long
	q.state = "chase"
	q.seen = true
	m.mgr.stands.add_child(q)
	m.mgr.list.append(q)
	return q


func life_floor(_m) -> float:
	return 1.0


func lift(_m) -> float:
	return up


func shown(m) -> Dictionary:
	# (which of the three men it was: `walk`, `walk1`, `walk2`)
	var l: String = {"flung": "fly", "flies": "fly", "hops": "walk", "holds": "bite", "lies": "idle"}[how] + (str(who) if who > 0 else "")
	return {"list": l, "i": int(t * m.art.fps(l)) % m.art.count(0, l) if how != "lies" else 1}


## (his moves counted: a blow or a dodge of his begun)
static func _busy(hero) -> int:
	return int(hero.uses[0]) + int(hero.uses[1]) + int(hero.uses[2]) + (hero.roll.rolls if hero.roll != null else 0)


## (no life over it: monster.gd bar_up)
func no_bar() -> bool:
	return true


func step(m, dt: float, hero) -> void:
	t += dt
	age += dt
	snap -= dt
	if m._bar > 0.0:
		m._bar = 0.0
	if (quiet or age > LIVE or not is_instance_valid(boss)) and how in ["hops", "holds"]:
		_be("lies")
	if m.struck_t < dt * 1.5 and m.struck_t < 0.05 and how in ["hops", "holds", "flung"]:
		_struck(m, hero)
	match how:
		"flung":
			var k := minf(1.0, t / secs)
			m.world = from.lerp(to, k)
			up = 30.0 * 4.0 * k * (1.0 - k)
			m.face = (to - from).normalized() if to != from else m.face
			if k >= 1.0:
				up = 0.0
				_be("hops")
				snap = 0.25
		"hops":
			var d: Vector2 = hero.world - m.world
			if d.length() > 0.02:
				m.face = d.normalized()
			# (it goes in hops, and stands a moment between two)
			var u := fposmod(t, 0.43) / 0.43
			var way: Vector2 = d.normalized() if d.length() < 2.0 else m.mgr.flow_dir(m.world)
			for o in boss.h2.heads if is_instance_valid(boss) else []:
				if o != m and is_instance_valid(o) and o.world.distance_to(m.world) < 0.6:
					way += (m.world - o.world) * 0.9
			var s := way.normalized() * PACE * (1.25 if u < 0.8 else 0.0) * dt
			if m.mgr.clear(m.world.x + s.x, m.world.y, 0.2):
				m.world.x += s.x
			if m.mgr.clear(m.world.x, m.world.y + s.y, 0.2):
				m.world.y += s.y
			if d.length() < 0.62 and snap <= 0.0 and hero.alive and hero._invuln <= 0.0 and not hero.untouched():
				_be("holds")
				_off = (m.world - hero.world).normalized() * 0.34
				_uses = _busy(hero)
				var b = boss.h2
				b.used["bite"] = b.used.get("bite", 0) + 1
				b.landed["bite"] = b.landed.get("bite", 0) + 1
				hero.hurt_by(hero.max_life * BITE, "phys", [], {}, null, m.world, true)
				# (two of them at once are heard as one)
				if b._clock - b.bite_said > 0.3:
					b.bite_said = b._clock
					b.snd(boss, "bite")
		"holds":
			m.world = hero.world + _off
			up = 13.0
			m.face = -_off.normalized()
			hero.chill(0.2, 0.28)
			if not hero.alive:
				_be("lies")
			elif _busy(hero) != _uses:
				# (shaken off: it is thrown clear, and comes again)
				from = m.world
				to = boss.h2._floor_near(boss, hero.world + _off.normalized() * 2.4)
				secs = 0.34
				_be("flung")
				snap = 3.0
		"flies":
			m.world += to * 13.0 * dt
			up = maxf(4.0, up)
			if is_instance_valid(boss) and not boss.dead and m.world.distance_to(boss.world) < 0.9 and boss.h2.reachable(boss):
				boss.h2.bitten(boss)
				_gone(m)
				return
			if t > 0.55 or not m.mgr.map.walkable(floori(m.world.x), floori(m.world.y)):
				m.world -= to * 13.0 * dt
				up = 0.0
				age = maxf(age, LIVE - 3.0)
				_be("hops")
				snap = 0.6
		"lies":
			up = 0.0
			m.modulate.a = clampf((1.9 - t) / 0.5, 0.0, 1.0)
			m._sprite.modulate = m._sprite.modulate.lerp(Color(0.5, 0.5, 0.62), minf(1.0, dt * 5.0))
			if t > 1.9:
				_gone(m)


func _be(what: String) -> void:
	how = what
	t = 0.0


## (nothing strikes one that lies)
func reachable(_m) -> bool:
	return how != "lies" and how != "flies"


func _struck(m, hero) -> void:
	var way: Vector2 = m.world - hero.world
	way = way.normalized() if way.length() > 0.05 else hero.face
	if is_instance_valid(boss) and not boss.dead:
		var b: Vector2 = boss.world - m.world
		if absf(way.angle_to(b)) < TOWARD and b.length() < 7.0:
			way = b.normalized()
	to = way
	up = 9.0
	m.face = way
	_be("flies")
	m.mgr.used["head struck"] = m.mgr.used.get("head struck", 0) + 1


func _gone(m) -> void:
	m.mgr.take_off(m)
