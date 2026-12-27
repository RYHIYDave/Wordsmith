## THE HERO STRUCK OFF HIS FEET BY A GREAT BLOW: hero.gd's own throw (`fling_lift`, `fling_pic`, `_knock`: the one the bosses' entrances use, boss_cine.gd
## _fling_step), let into a fight: up at once the way he is sent, his body tipped back over his heels, only the picture lifted, his shadow on the floor below; down
## hard, dust and chips out of the floor, the last of the way on a knee; and up again. While it lasts he does nothing else. Walls stop him (his own knock's slide);
## whoever cannot be knocked back (Resolute, a planted Smash, the Cleric in his swing: hero.gd knock) is not thrown.
##   HeroFlung.throw_him(hero, way, far, up, secs)   false: he stood fast
extends Node

const REEL := 46
const FALL := 57
const DOWN_AT := 0.62
const SKID := 0.12
const RISE := 0.2
## (how much of the way he is through the air, the rest on the floor)
const AIR := 0.88
## (what is broken out of the floor: pale stone, two shades)
const STONE: Array[Color] = [Color("#b4bbd4"), Color("#8d95b6"), Color("#666e94")]

var hero
var way := Vector2.ZERO
var far := 0.0
var up := 0.0
var secs := 0.0
var t := 0.0
var down := false
## (for the checks: [tiles gone, seconds off the floor, dots at the highest, seconds till he is his own again])
static var last := []
var _from := Vector2.ZERO
var _high := 0.0
var _pace := false


static func throw_him(h, dir: Vector2, tiles: float, dots := 46.0, air := 0.44) -> bool:
	if not is_instance_valid(h) or not h.alive or h.has_node("flung"):
		return false
	# (whether anything holds him where he stands: his knock's own rules)
	h._knock_t = 0.0
	h.knock(dir, 0.0)
	if h._knock_t <= 0.0:
		return false
	var n := new()
	n.name = "flung"
	n.hero = h
	n.way = dir.normalized()
	n.far = tiles
	n.up = dots
	n.secs = air
	n._from = h.world
	# (before him in each frame: what he is told to do is taken from him first)
	n.process_priority = h.process_priority - 1
	n._begin()
	h.add_child(n)
	return true


func _begin() -> void:
	if hero.roll != null and hero.roll.active():
		hero.roll.mv = {}
	if hero._act != "" and hero._act != "lunge":
		hero._end_act()
	if hero.scene_pace <= 0.0:
		_pace = true
		hero.scene_pace = 0.001
	hero.face = -way
	_air(0.0)


func _air(k: float) -> void:
	hero.fling_lift = 4.0 * up * k * (1.0 - k)
	_high = maxf(_high, hero.fling_lift)
	hero.fling_pic = [REEL, minf(k * 0.9, 0.999)]
	# (tipped back the way he flies: his feet leave the floor first)
	var s: float = signf((way.x - way.y) if absf(way.x - way.y) > 0.05 else 1.0)
	_tip(s * 1.05 * sin(PI * clampf(k * 1.08, 0.0, 1.0)))


## Tipped `r` round his feet, and what hangs on him (his scarf, his cloak's ends: hero.gd _tails_back, _tails_front) with him.
func _tip(r: float) -> void:
	if hero._sprite == null:
		return
	hero._sprite.rotation = r
	var foot := Vector2(0.0, -((hero.map.lift_at(hero.world.x, hero.world.y) if hero.map != null else 0.0) + hero.fling_lift))
	for c in [hero._tails_back, hero._tails_front]:
		if c != null:
			c.rotation = r
			c.position = foot - foot.rotated(r) if r != 0.0 else Vector2.ZERO


func _process(dt: float) -> void:
	if not is_instance_valid(hero) or not hero.alive:
		_off()
		return
	if dt <= 0.0:
		return
	var was := t
	t += dt
	hero.held = maxf(hero.held, dt * 1.5)
	hero.auto_attack = false
	hero.auto_whirl = false
	hero.auto_roll = Vector2.INF
	hero.auto_lunge = Vector2.INF
	if t < secs:
		hero._knock = way * far * AIR * (dt / secs) * 0.12 / dt
		hero._knock_t = dt
		_air(t / secs)
		return
	if not down:
		down = true
		hero.fling_lift = 0.0
		_tip(0.0)
		hero.kick(3.0)
		_dust()
		last = [0.0, t, _high, 0.0]
	var on := t - secs
	if on < SKID:
		hero._knock = way * far * (1.0 - AIR) * ((minf(t, secs + SKID) - maxf(was, secs)) / SKID) * 0.12 / dt
		hero._knock_t = dt
		hero.fling_pic = [FALL, DOWN_AT]
	elif on < SKID + RISE:
		hero.fling_pic = [FALL, DOWN_AT * (1.0 - (on - SKID) / RISE)]
	else:
		last = [hero.world.distance_to(_from), last[1], last[2], t]
		_off()


func _off() -> void:
	if is_instance_valid(hero):
		hero.fling_lift = 0.0
		hero.fling_pic = []
		_tip(0.0)
		if _pace:
			hero.scene_pace = 0.0
			_pace = false
	name = "flung_over"
	queue_free()


func _exit_tree() -> void:
	if _pace and is_instance_valid(hero):
		_off()


## Where he comes down: chips of the floor thrown up and on the way he flew, and a low burst of dust.
func _dust() -> void:
	var fx = hero.fx
	if fx == null or not is_instance_valid(fx):
		return
	var at: Vector2 = hero.world
	# (out from under him to both sides and on before him, never up over his face; back on the floor in half a second)
	for i in 36:
		var w := way.rotated((randf_range(0.5, 1.7)) * (1.0 if i % 2 else -1.0) if i % 5 else randf_range(-0.4, 0.4)) * randf_range(1.4, 3.8)
		fx.add(at.x + w.x * 0.14, at.y + w.y * 0.14, randf_range(0.0, 3.0), w.x, w.y, randf_range(14.0, 52.0), randf_range(0.26, 0.48), STONE[i % 3], 2.0 if i % 3 == 0 else 1.0, 210.0)
	for i in 20:
		var w := way.rotated((randf_range(0.7, 2.2)) * (1.0 if i % 2 else -1.0)) * randf_range(1.0, 2.2)
		fx.add(at.x + w.x * 0.2, at.y + w.y * 0.2, 1.0, w.x, w.y, randf_range(4.0, 12.0), randf_range(0.22, 0.4), STONE[1 + i % 2], 2.0, -4.0)
	if hero.sfx != null:
		hero.sfx.play("slam", -13.0)
