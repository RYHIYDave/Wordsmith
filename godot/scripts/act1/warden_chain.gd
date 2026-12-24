## THE WARDEN'S SHACKLE AND ITS BLOCK (act1/warden_anew.gd; pictures: tools/warden_gate_bake.ts shackle, block). Flung ahead of the way the hero goes; round
## an ankle it shuts, and the block at the chain's other end comes down beside them: they can step two tiles from it, no more. His own slam on the
## block breaks it; so do eight blows of the hero's own.
extends Node2D

const Iso := preload("res://scripts/iso.gd")

const SPEED := 15.0
const REACH := 9.5
const CATCH := 0.75
const LONG := 2.0
const BLOWS := 8
const MOST := 14.0

var rules
var boss
var mgr
var gate
var phase := "fly"
var t := 0.0
var from := Vector2.ZERO
var at := Vector2.ZERO
var way := Vector2.RIGHT
var gone := 0.0
var block := Vector2.ZERO
var blows := 0
var _ring: Sprite2D
var _stone: Sprite2D
var _was_n := 0
var _was_a = null
var _shook := 0.0


func _ready() -> void:
	process_priority = 90
	_ring = gate._pic("shackle")
	add_child(_ring)
	_place()


## (his hand, that has the other end)
func _hand() -> Vector2:
	var w: Vector2 = boss.world + rules.look * 1.7 + Vector2(rules.look.y, -rules.look.x) * 0.4 if is_instance_valid(boss) else from
	return Iso.to_screen(w.x, w.y) - Vector2(0, 56)


func _place() -> void:
	position = Iso.to_screen(at.x, at.y)


func bound() -> bool:
	return phase == "bound" or phase == "lands"


func _process(dt: float) -> void:
	if get_tree().paused or mgr == null or mgr.hero == null:
		return
	t += dt
	var h = mgr.hero
	match phase:
		"fly":
			var step := SPEED * dt
			at += way * step
			gone += step
			var to: Vector2 = h.world - at
			if h.alive and not h.untouched() and h._invuln <= 0.0 and to.length() < CATCH + step * 0.5:
				_shut(h)
			elif gone >= REACH or not mgr.clear(at.x, at.y, 0.1, true):
				phase = "back"
				t = 0.0
				rules._tell("the shackle misses")
			_ring.offset = (_ring.get_meta("at") as Vector2) - Vector2(0, roundf(40.0 * maxf(0.0, 1.0 - gone / 4.0)))
		"back":
			# (it lies a moment, and is hauled in along the floor)
			if t > 0.35:
				at = at.move_toward(boss.world if is_instance_valid(boss) else from, 12.0 * dt)
				if not is_instance_valid(boss) or at.distance_to(boss.world) < 1.2:
					queue_free()
		"lands":
			var k := clampf(t / 0.32, 0.0, 1.0)
			at = h.world
			var a := _hand()
			var b := Iso.to_screen(block.x, block.y)
			_stone.position = a.lerp(b, k) - Vector2(0, sin(k * PI) * 70.0) if k < 1.0 else b
			_hold(h)
			if k >= 1.0:
				phase = "bound"
				t = 0.0
				h.kick(3.0)
				mgr.sfx.play("warden_stoneB", 0.8)
				gate.dust(block, 7, 0.8)
		"bound":
			at = h.world
			_hold(h)
			# (each blow of the hero's own goes into the block)
			if _struck_again(h):
				blows += 1
				_shook = 0.12
				if blows % 3 == 0:
					gate.dust(block, 3, 0.4)
			_shook = maxf(0.0, _shook - dt)
			_stone.position = Iso.to_screen(block.x, block.y) + (Vector2(2, 0) if _shook > 0.06 else Vector2.ZERO)
			if blows >= BLOWS or t > MOST or not h.alive or not is_instance_valid(boss) or boss.dead:
				broken("by the hero" if blows >= BLOWS else "let go")
		"off":
			modulate.a = clampf(1.0 - t / 0.4, 0.0, 1.0)
			if t > 0.4:
				queue_free()
	_place()
	# (shut, it is round an ankle, low, and whoever wears it stands before it)
	if bound():
		_ring.scale = Vector2(0.62, 0.62)
		_ring.offset = _ring.get_meta("at")
		position.y -= 1.0
	else:
		_ring.scale = Vector2.ONE
	queue_redraw()


func _shut(h) -> void:
	phase = "lands"
	t = 0.0
	rules.caught(self)
	mgr.sfx.play("warden_shackle", 0.0)
	at = h.world
	block = h.world
	for k in 16:
		var a: float = way.angle() + 1.1 * (1.0 if k % 2 else -1.0) + k * 0.4
		var q: Vector2 = h.world + Vector2.from_angle(a) * 1.25
		if mgr.clear(q.x, q.y, 0.4):
			block = q
			break
	_stone = gate._pic("block")
	_stone.position = _hand()
	mgr.stands.add_child(_stone)
	_struck_again(h)


## Whether the hero has begun a blow since this was last asked, whatever their weapon.
func _struck_again(h) -> bool:
	var a = h.kit.get("attack") if h.kit != null else null
	var n: int = h.uses[0] + h.uses[1]
	var yes := false
	if a is Dictionary and (h.kit.get("mv") == null):
		yes = not a.is_empty() and not is_same(a, _was_a)
	else:
		yes = n != _was_n
	_was_a = a
	_was_n = n
	return yes


## No farther from the block than the chain lets them.
func _hold(h) -> void:
	var d: Vector2 = h.world - block
	if d.length() > LONG:
		h.world = block + d.normalized() * LONG
		h._place()


## His stone has come down at `p`.
func struck(p: Vector2) -> void:
	if bound() and p.distance_to(block) < 1.55:
		broken("by his own hammer")


func broken(how: String) -> void:
	if phase == "off":
		return
	phase = "off"
	t = 0.0
	rules._tell("the block broken " + how)
	mgr.sfx.play("warden_stoneB", 0.8)
	gate.dust(block, 9, 1.0)
	gate.lie(block, "rubble")
	if _stone != null:
		_stone.queue_free()
		_stone = null


func _exit_tree() -> void:
	if _stone != null and is_instance_valid(_stone):
		_stone.queue_free()


## THE CHAIN, link by link, a flat one and one on edge by turns; it hangs a little and lies on the floor.
static func links(on: CanvasItem, a: Vector2, b: Vector2, sag: float, dim := 1.0) -> void:
	var n := maxi(2, int(a.distance_to(b) / 7.0))
	for i in n + 1:
		var k := float(i) / n
		var p := (a.lerp(b, k) + Vector2(0, sag * 4.0 * k * (1.0 - k))).round()
		var hi := Color("#b9c2d2") * Color(dim, dim, dim, 1)
		var lo := Color("#3a4468") * Color(dim, dim, dim, 1)
		if i % 2:
			on.draw_rect(Rect2(p + Vector2(-4, -2), Vector2(8, 5)), Color("#0c0c22"))
			on.draw_rect(Rect2(p + Vector2(-3, -1), Vector2(6, 3)), hi)
			on.draw_rect(Rect2(p + Vector2(-1, 0), Vector2(2, 1)), Color("#0c0c22"))
		else:
			on.draw_rect(Rect2(p + Vector2(-2, -3), Vector2(5, 6)), Color("#0c0c22"))
			on.draw_rect(Rect2(p + Vector2(-1, -2), Vector2(2, 4)), lo.lerp(hi, 0.45))


func _draw() -> void:
	if phase == "off":
		return
	var me := -position
	if phase == "fly" or phase == "back":
		links(self, me + _hand(), Vector2(0, _ring.offset.y - (_ring.get_meta("at") as Vector2).y - 6), 6.0 if phase == "fly" else 34.0)
	elif _stone != null:
		var slack := clampf(1.0 - at.distance_to(block) / LONG, 0.0, 1.0)
		links(self, me + _stone.position - Vector2(0, 10), Vector2(0, -5), 4.0 + 16.0 * slack)
