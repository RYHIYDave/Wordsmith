## A GREAT BLOW THROWS THE HERO: a thing of its own, for whatever strikes that hard (the king's knight's low sweep first: kknight.gd).
##   HeroFlung.throw_him(hero, from, far, high, more)    `from`: where the blow came from, a point of the floor: he flies straight away from it; `far`: tiles through
##       the air (half a tile more on his back); `high`: how high he goes, in heights of his own; `more`: `air`, seconds off his feet (0.55); `cut`, the way the
##       blade went, for the flash at its edge (across his way, if not given). True: he flies; false: he stood fast (whoever cannot be knocked back is not
##       thrown: hero.gd knock says who), or is in the air already.
##   THE HIT: the game holds three hundredths of a second, one hard flash at the blade's edge. HE FLIES: from the second picture on all but level, his back to the
##     floor, his head foremost, feet and arms after him; his struck picture (every hero has one) turned about his hips, in steps of 15 degrees; always one seen from
##     before, so that he lies on his back whichever way he goes; his shade on the floor below. HE COMES DOWN on his back and slides, a long low puff of pale dust
##     behind him, chips jumping; then on a knee, then up. A WALL he strikes, and drops at its foot. He does nothing else meanwhile, and nothing strikes him until he
##     stands again.
## (hero.gd has the parts: `fling_pic`, `fling_lift`, `_knock`, as the bosses' entrances use them: boss_cine.gd.)
extends Node

const Iso := preload("res://scripts/iso.gd")
const REEL := 46
const TALL := 58.0
const HIPS := 27.0
## (his hips over the floor as he lies on his back)
const LAID := 9.0
const AIR := 0.55
const LIES := 0.17
const KNEE := 0.13
const RISE := 0.1
const SLIDE := 0.5
const STEP := PI / 12.0
const HOLD := 0.03
## (what is broken out of the floor, and its dust: pale stone, three shades)
const STONE: Array[Color] = [Color("#c6cbe0"), Color("#9aa1bf"), Color("#6f769b")]

var hero
var way := Vector2.ZERO
var far := 0.0
var up := 0.0
var air := AIR
var t := 0.0
## ("fly", "drop" at a wall, "lie", "knee", "rise")
var part := "fly"
var pt := 0.0
var _late: Node
var _from := Vector2.ZERO
var _was := Vector2.ZERO
var _asked := 0.0
var _short := 0
var _high := 0.0
var _fell := 0.0
var _lay := 0.0
var _pace := false
var _turn := 0.0
var _flat := 1.0
## (for the checks: tiles through the air, tiles on his back, seconds off his feet, how high his hips were, seconds till he is his own again, struck a wall, the most he was turned)
static var last := {}


static func throw_him(h, from: Vector2, tiles := 3.0, high := 1.5, more := {}) -> bool:
	if not is_instance_valid(h) or not h.alive or h.has_node("flung"):
		return false
	var away: Vector2 = h.world - from
	away = away.normalized() if away.length() > 0.05 else -h.face
	# (whether anything holds him where he stands: his knock's own rules)
	h._knock_t = 0.0
	h.knock(away, 0.0)
	if h._knock_t <= 0.0:
		return false
	h._knock_t = 0.0
	var n := new()
	n.name = "flung"
	n.hero = h
	n.way = away
	n.far = tiles
	n.up = high * TALL
	n.air = float(more.get("air", AIR))
	n._from = h.world
	n._was = h.world
	# (before him in each frame: what he is told to do is taken from him first; and one after him, that lays his picture)
	n.process_priority = h.process_priority - 1
	n._begin(more.get("cut", away.orthogonal()))
	h.add_child(n)
	return true


func _begin(cut: Vector2) -> void:
	if hero.roll != null and hero.roll.active():
		hero.roll.mv = {}
	if hero._act != "" and hero._act != "lunge":
		hero._end_act()
	if hero.scene_pace <= 0.0:
		_pace = true
		hero.scene_pace = 0.001
	hero._invuln = maxf(hero._invuln, air + LIES + KNEE + RISE + 0.15)
	# (his head goes foremost, to the left or the right of the screen: his picture the one that looks the other way, so that his breast is up as he lies; how far he is
	# turned, by how his way lies on the screen, never far from level; and as long as the floor is seen that way)
	var d := Iso.to_screen(way.x, way.y).normalized()
	var s := 1.0 if d.x > 0.001 or (absf(d.x) <= 0.001 and way.x > way.y) else -1.0
	_turn = s * snappedf(clampf(absf(Vector2.UP.angle_to(d)), deg_to_rad(75.0), deg_to_rad(105.0)), STEP)
	_flat = lerpf(0.78, 1.0, absf(d.x))
	hero.face = Vector2(0, 1) if s > 0.0 else Vector2(1, 0)
	hero._turn(hero.face)
	hero.fling_pic = [REEL, 0.17]
	_late = Late.new()
	_late.of = self
	_late.process_priority = 1000
	add_child(_late)
	last = {}
	if hero.fx != null and is_instance_valid(hero.fx):
		hero.fx.hold_for(HOLD)
	var f := Flash.new()
	var c := Iso.to_screen(cut.x, cut.y).normalized()
	f.way = c if c != Vector2.ZERO else Vector2.RIGHT
	f.position = Vector2(0, -22.0 - (hero._lift as float)) - d * 7.0
	f.z_index = 6
	hero.add_child(f)


## How far he is turned `k` of the way through his flight: from the second picture on all of it.
func _turned(k: float) -> float:
	return snappedf(_turn * clampf(0.45 + k * 9.0, 0.0, 1.0), STEP)


func _process(dt: float) -> void:
	if not is_instance_valid(hero) or not hero.alive:
		_off()
		return
	if dt <= 0.0:
		return
	t += dt
	pt += dt
	hero.held = maxf(hero.held, dt * 1.5)
	hero.auto_attack = false
	hero.auto_whirl = false
	hero.auto_roll = Vector2.INF
	hero.auto_lunge = Vector2.INF
	_asked = 0.0
	match part:
		"fly":
			var k := minf(1.0, t / air)
			hero.fling_lift = 4.0 * up * k * (1.0 - k)
			hero.fling_pic = [REEL, 0.17 + 0.15 * k]
			_go(far * dt / air, dt)
			if t >= air - dt * 0.5:
				_down(false)
		"drop":
			# (struck a wall: down its face, faster and faster)
			_fell += 1500.0 * dt
			hero.fling_lift = maxf(0.0, hero.fling_lift - _fell * dt)
			if hero.fling_lift <= 0.0:
				_down(true)
		"lie":
			var k0 := clampf((pt - dt) / LIES, 0.0, 1.0)
			var k1 := clampf(pt / LIES, 0.0, 1.0)
			if _lay > 0.0:
				# (slower and slower)
				_go(_lay * ((1.0 - (1.0 - k1) ** 2) - (1.0 - (1.0 - k0) ** 2)), dt)
			if pt >= LIES - dt * 0.5:
				_next("knee")
				hero._turn(-way)
		"knee":
			hero.fling_pic = [REEL, 0.36]
			if pt >= KNEE - dt * 0.5:
				_next("rise")
		"rise":
			hero.fling_pic = [REEL, 0.72]
			if pt >= RISE - dt * 0.5:
				last["free"] = t
				last["slid"] = hero.world.distance_to(_from) - float(last["far"])
				hero._invuln = minf(hero._invuln, 0.1)
				_off()


func _next(p: String) -> void:
	part = p
	pt = 0.0


func _go(tiles: float, dt: float) -> void:
	_asked = tiles
	_was = hero.world
	hero._knock = way * tiles * 0.12 / dt
	hero._knock_t = dt


## (after the hero has gone his step) Whether a wall held him.
func _met() -> void:
	if _asked <= 0.0 or part != "fly":
		return
	_short = _short + 1 if (hero.world - _was).dot(way) < _asked * 0.45 else 0
	if _short >= 2:
		_next("drop")
		hero.kick(4.0)
		if hero.sfx != null:
			hero.sfx.play("slam", -11.0)


## On his back.
func _down(at_wall: bool) -> void:
	hero.fling_lift = 0.0
	hero.fling_pic = [REEL, 0.32]
	_lay = 0.0 if at_wall else SLIDE
	last = {"far": 0.0, "air": t, "high": _high, "wall": at_wall, "turned": rad_to_deg(absf(_turn))}
	hero.kick(4.0)
	if hero.sfx != null:
		hero.sfx.play("slam", -10.0)
	var p := Puff.new()
	p.way = way
	p.long = maxf(0.18, _lay)
	p.at = hero.world
	p.position = hero.position + Vector2(0, -1)
	hero.get_parent().add_child(p)
	_next("lie")


## HIS PICTURE LAID (after hero.gd has shown him): turned about his hips, they as high as he flies; and what hangs on him, his scarf and his cloak's ends, with him.
func lay() -> void:
	if not is_instance_valid(hero) or hero._sprite == null or part in ["knee", "rise"]:
		_stand()
		return
	_met()
	if part == "lie" and float(last.get("far", 1.0)) == 0.0:
		last["far"] = hero.world.distance_to(_from)
	var k := clampf(t / air, 0.0, 1.0)
	var r := _turned(k) if part == "fly" else _turn
	var flat := lerpf(1.0, _flat, clampf(r / _turn, 0.0, 1.0))
	var hips := lerpf(HIPS, LAID, clampf(k * 1.4, 0.0, 1.0)) if part == "fly" else LAID
	_high = maxf(_high, hips + hero.fling_lift)
	var S: Sprite2D = hero._sprite
	S.rotation = r
	S.scale.y *= flat
	S.position = Vector2(0.0, -(hero._lift + hips)).round() + Vector2(0.0, HIPS * flat).rotated(r)
	for c in [hero._tails_back, hero._tails_front]:
		if c != null:
			c.rotation = r
			c.scale = Vector2(1.0, flat)
			c.position = S.position + Vector2(0.0, hero._lift * flat).rotated(r)
	# (what is laid over his picture dot on dot: the Cannoneer's kegs)
	for c in hero.get_children():
		if c is Sprite2D and c.is_in_group("worn"):
			c.rotation = r
			c.position = S.position
			c.scale.y = c.scale.x * S.scale.y / maxf(0.01, absf(S.scale.x))


func _stand() -> void:
	if not is_instance_valid(hero):
		return
	for c in hero.get_children():
		if c is Sprite2D and c.is_in_group("worn"):
			c.rotation = 0.0
			c.position = Vector2(0.0, -hero._lift)
	for c in [hero._sprite, hero._tails_back, hero._tails_front]:
		if c != null:
			c.rotation = 0.0
			if c != hero._sprite:
				c.scale = Vector2.ONE
			c.position = Vector2(0.0, -hero._lift) if c == hero._sprite else Vector2.ZERO


func _off() -> void:
	if is_instance_valid(hero):
		hero.fling_lift = 0.0
		hero.fling_pic = []
		_stand()
		if hero._sprite != null:
			hero._sprite.position.y = 0.0 - (hero.map.lift_at(hero.world.x, hero.world.y) if hero.map != null else 0.0)
		if _pace:
			hero.scene_pace = 0.0
			_pace = false
	name = "flung_over"
	set_process(false)
	if _late != null:
		_late.set_process(false)
	queue_free()


func _exit_tree() -> void:
	if _pace and is_instance_valid(hero):
		_off()


class Late extends Node:
	var of

	func _process(_dt: float) -> void:
		of.lay()


## ONE HARD FLASH where the edge met him: two slivers of light crossed, the long one along the blade's way; there for a moment, and gone.
class Flash extends Node2D:
	const LASTS := 0.05
	var way := Vector2.RIGHT
	var t := 0.0

	func _process(dt: float) -> void:
		t += dt
		if t > LASTS:
			queue_free()
		queue_redraw()

	func _sliver(w: Vector2, long: float, wide: float, c: Color) -> void:
		var s := w.orthogonal() * wide * 0.5
		draw_colored_polygon(PackedVector2Array([-w * long, -w * long * 0.12 + s, w * long * 0.8, -w * long * 0.12 - s]), c)

	func _draw() -> void:
		var k := 1.0 - 0.5 * t / LASTS
		var a := way.orthogonal().rotated(0.35)
		_sliver(way, 58.0 * k, 17.0 * k, Color("#9fb4ea"))
		_sliver(a, 27.0 * k, 12.0 * k, Color("#9fb4ea"))
		_sliver(-a, 20.0 * k, 10.0 * k, Color("#9fb4ea"))
		_sliver(way, 46.0 * k, 9.0 * k, Color.WHITE)
		_sliver(a, 18.0 * k, 7.0 * k, Color.WHITE)
		_sliver(-a, 13.0 * k, 6.0 * k, Color.WHITE)


## THE DUST HE DRAWS OUT OF THE FLOOR as he slides on his back: one long low drift of it along the way he came, highest where he struck the floor, thinning out behind,
## rolling back and to the near side, torn along its top; down again in half a second; and chips that jump.
class Puff extends Node2D:
	const LASTS := 0.62
	var way := Vector2.RIGHT
	var long := 0.5
	var at := Vector2.ZERO
	var t := 0.0
	var salt := randi() % 1000

	func _h(i: int, j: int) -> float:
		return float(absi(hash(salt * 7919 + i * 131 + j * 17)) % 1000) / 1000.0

	func _process(dt: float) -> void:
		t += dt
		if t > LASTS:
			queue_free()
		queue_redraw()

	func _draw() -> void:
		var o := Iso.to_screen(at.x, at.y)
		var l := way.orthogonal()
		# (`l` to the near side: what rolls out there is seen before him, not beside his shoulders)
		if l.x + l.y < 0.0:
			l = -l
		# (ten rags of it from behind where he struck to a little past where he comes to rest, each low and broad, one into the next)
		var L := []
		for i in 10:
			var u := i / 9.0
			var born := 0.13 * u
			var k := (t - born) / (LASTS - born - 0.1 * _h(i, 1))
			if k <= 0.0 or k >= 1.0:
				continue
			var w: Vector2 = at + way * (lerpf(-0.55, long + 0.25, u) - 0.45 * (1.0 - u) * k) + l * (0.1 + 0.3 * _h(i, 2) + 0.25 * k * (_h(i, 3) - 0.3))
			L.append([Iso.to_screen(w.x, w.y) - o, k, i, 0.6 + 0.4 * sin(PI * u)])
		L.sort_custom(func(x, y): return x[0].y < y[0].y)
		for layer in 2:
			for q in L:
				var c: Vector2 = q[0]
				var k: float = q[1]
				var i: int = q[2]
				var grown: float = minf(1.0, 0.45 + k * 3.0) * float(q[3]) * (1.0 - k * k)
				var broad := (17.0 + 12.0 * _h(i, 4)) * minf(1.0, 0.6 + k * 1.6) * (1.0 if layer == 0 else 0.74)
				var tall := (12.0 + 9.0 * _h(i, 5)) * grown * (1.0 if layer == 0 else 0.55)
				if tall < 1.0:
					continue
				var top := PackedVector2Array([c + Vector2(-broad, 0)])
				for j in 9:
					var x := (j + 0.5) / 9.0 * 2.0 - 1.0
					var h := sqrt(1.0 - x * x) * (0.62 + 0.62 * _h(i * 11 + j, 6 + layer))
					top.append((c + Vector2(x * broad, -tall * h)).round())
				top.append(c + Vector2(broad, 0))
				top.append(c + Vector2(broad * 0.5, 2.5))
				top.append(c + Vector2(-broad * 0.5, 2.5))
				var col := Color(STONE[1 - layer], (0.62 if layer == 0 else 0.8) * (1.0 - k * k * k))
				if not Geometry2D.triangulate_polygon(top).is_empty():
					draw_colored_polygon(top, col)
		for i in 16:
			var u := _h(i, 30)
			var s := t - u * 0.1
			var v := 70.0 + 90.0 * _h(i, 31)
			var z := v * s - 420.0 * s * s
			if s < 0.0 or z < 0.0:
				continue
			var w := at + way * (long * u + s * (0.8 + 1.8 * _h(i, 32))) + l * (_h(i, 33) - 0.5) * (0.4 + 5.0 * s)
			var c := Iso.to_screen(w.x, w.y) - o
			var b := 2.0 + floorf(2.0 * _h(i, 34))
			draw_rect(Rect2((c - Vector2(b * 0.5, z + b)).round(), Vector2(b, b)), STONE[i % 2])
			draw_rect(Rect2((c - Vector2(b * 0.5, z)).round(), Vector2(b, 1.0)), STONE[2])
