## ENEMIES CAN'T SEE HIM (the Assassin's Gone and Vanish, with the free roll: free_roll.gd; heroes/assassin.gd). For `t` seconds:
##   ONE ABOUT TO STRIKE finishes the blow where he last saw him.
##   ANYBODY ELSE stands and looks about, turning from side to side; nobody walks after him.
##   A BOSS goes on with his moves at the place where he last saw him.
##   WHOM HE STRIKES knows him again, and only that one.
## How: each monster's step is made with the hero standing, for that step alone, where it last saw him (`at`), and nothing it does there can touch him, unless he stands there
## still (NEAR). What lies on the floor already, what is in the air already, strikes where it strikes: that needs no eyes.
extends RefCounted

const NEAR := 0.7
## (how one looks about: this far to a side, and how long a side)
const TURN := 1.2
const SIDE := 0.45

var h
var t := 0.0
var whole := 1.0
var at := Vector2.ZERO
## (who knows him again: {instance id: true})
var knows := {}
## (which way each looked as it lost him)
var _faced := {}
## (now, for one step: nothing is rolled through, nothing found)
var away := false


func _init(hero) -> void:
	h = hero


func on() -> bool:
	return t > 0.0 and h.alive


func vanish(secs: float) -> void:
	if t <= 0.0:
		knows.clear()
		_faced.clear()
	at = h.world
	t = maxf(t, secs)
	whole = t


func step(dt: float) -> void:
	if t <= 0.0:
		return
	t = maxf(0.0, t - dt)
	if t <= 0.0:
		stop()


func stop() -> void:
	t = 0.0
	knows.clear()
	_faced.clear()


func struck(m) -> void:
	if t > 0.0:
		knows[m.get_instance_id()] = true


## Whether `m` cannot see him now.
func lost(m) -> bool:
	return on() and not knows.has(m.get_instance_id())


## A step of monster `m` (monsters.gd _process), who has lost him.
func of(m, dt: float) -> void:
	if m.dead or m.waits or m.state in ["sleep", "rise"] or not m.seen:
		m.step(dt, h)
		return
	var busy: bool = m.state != "chase"
	if m.h2 != null and m.h2.get("act") != null:
		busy = true
	var held: bool = m.frozen_t > 0.0 or m.stun_t > 0.0 or m.stagger_t > 0.0 or not m.thrown.is_empty()
	if not m.boss and not busy and not held:
		m.lost_him = true
		m.step(dt, h)
		m.lost_him = false
		return
	var real: Vector2 = h.world
	if real.distance_to(at) <= NEAR:
		m.step(dt, h)
		return
	var inv: float = h._invuln
	h.world = at
	h._invuln = maxf(inv, 1.0)
	away = true
	m.step(dt, h)
	away = false
	# (whatever moved him in that step moves him where he is)
	h.world = real + (h.world - at) if h._clear(real.x + h.world.x - at.x, real.y + h.world.y - at.y) else real
	h._invuln = inv


## (monster.gd step, `lost_him`) Turned from side to side, its own standing picture.
func turns(m) -> void:
	var id: int = m.get_instance_id()
	if not _faced.has(id):
		_faced[id] = [m.face, float(id % 97) / 97.0]
	var f: Array = _faced[id]
	# (a moment as it stood; then to one side and to the other, no two of them together)
	var k: float = (whole - t) / SIDE - float(f[1]) * 0.8
	if k < 0.0:
		return
	m.face = (f[0] as Vector2).rotated(TURN if (int(k) + id) % 2 == 0 else -TURN)
