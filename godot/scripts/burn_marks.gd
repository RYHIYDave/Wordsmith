## THE FLAMES ON WHOEVER BURNS, the same few for every hero's fire (fx.gd ambient tells who burns, each frame): small, off the shoulder and the back he turns away, never over
## his face, and the fewer the more burn: two each, one from five in sight, one low one from twelve, and then no light of its own. A large one has three, no larger.
## Nothing of it is white and nothing is added up. PICTURES ONLY: what Burn does stays the rules'. The pictures: tools/burn_small.py.
extends RefCounted

const Monster := preload("res://scripts/monster.gd")

const W := 14.0
const H := 22.0
const WARM := 0
const CYAN := 1
const GREEN := 2
## (only counted: what he burns with is shown otherwise, fire and frost as steam)
const NONE := -1
## Where each stands: [behind him (+) or before him, how far up him], shares of his half width and his height; a large one's three.
const AT := [[0.72, 0.6], [0.95, 0.3]]
const AT_LARGE := [[0.9, 0.62], [-0.85, 0.24], [1.15, 0.26]]

## From twelve: so much of its height, and so much lower on him.
const LOW := 0.85


## One that burns: `up`, how tall each of its flames stands now, 0 to 1 (`most` the tallest).
class One:
	var m: Monster
	var id := 0
	var hue := 0
	var told := true
	var side := 0.0
	var large := false
	var up: Array[float] = [0.0, 0.0, 0.0]
	var most := 0.0
	var tall := 60.0


var fx
## How many burn in sight: up at once, down slowly.
var many := 0.0
## 0 few, 1 from five, 2 from twelve (with room between, that one more or less does not flicker)
var band := 0
var _low := 1.0
var _t := 0.0
## id: its One
var _on := {}
var _told := 0
var _sheet: Texture2D
var _caught := 0.0


func _init(on) -> void:
	fx = on


func clear() -> void:
	_on.clear()
	many = 0.0
	band = 0
	_told = 0


## It burns, this frame.
func tell(m, hue: int) -> void:
	_told += 1
	if hue == NONE:
		return
	var id: int = m.get_instance_id()
	var q: One = _on.get(id)
	if q == null:
		q = One.new()
		q.m = m
		q.id = int(m.id) % 997
		q.large = m.boss or float(m.r) > 0.5
		_on[id] = q
	q.hue = hue
	q.told = true


## How much of its own light one that burns still casts: all of it up to four, none from twelve.
func glow() -> float:
	return clampf((12.0 - many) / 8.0, 0.0, 1.0)


## How many sparks fly off one as its Burn bites.
func sparks() -> int:
	return 2 if band == 0 else (1 if band == 1 or randf() < 0.3 else 0)


## One catches fire: whether its flash is shown (two at once, not a whole crowd's).
func catches() -> bool:
	_caught += 1.0
	return band == 0 and _caught <= 2.0


func tick(dt: float) -> void:
	_t += dt
	_caught = maxf(0.0, _caught - dt * 6.0)
	many = lerpf(many, _told, 1.0 - exp(-dt * (14.0 if _told > many else 1.6)))
	_told = 0
	if many > 11.5 or (band == 2 and many > 10.4):
		band = 2
	elif many > 4.6 or (band >= 1 and many > 4.2):
		band = 1
	else:
		band = 0
	_low = move_toward(_low, LOW if band == 2 else 1.0, dt * 1.2)
	var few: int = 2 if band == 0 else 1
	var few_large: int = 2 if band == 2 else 3
	for id in _on.keys():
		var q: One = _on[id]
		if not is_instance_valid(q.m):
			_on.erase(id)
			continue
		var on := q.told
		q.told = false
		# (the side he turns away; toward the eye or from it: the side it was. It changes sides only once it has died down)
		var f: float = q.m.face.x - q.m.face.y
		var side := q.side
		if absf(f) > 0.35:
			side = -signf(f)
		elif side == 0.0:
			side = 1.0 if q.id % 2 == 0 else -1.0
		var stands := on and side == q.side
		var n := few_large if q.large else few
		# (all as they should be: nothing to do, as for most of a crowd most of the time)
		if not stands or q.up[0] < 1.0 or q.up[n - 1] < 1.0 or (n < 3 and q.up[n] > 0.0):
			q.most = 0.0
			for k in 3:
				q.up[k] = move_toward(q.up[k], 1.0 if stands and k < n else 0.0, dt * (3.0 if stands else 5.0))
				q.most = maxf(q.most, q.up[k])
			if q.most <= 0.0:
				if on:
					q.side = side
				else:
					_on.erase(id)
					continue
			var sp: Sprite2D = q.m._sprite
			if sp != null and sp.texture != null:
				q.tall = clampf(-sp.offset.y * sp.scale.y, 26.0, 300.0)


func draw(c: CanvasItem) -> void:
	if _on.is_empty():
		return
	if _sheet == null:
		_sheet = load("res://assets/heroes/burn_small.png")
	var beat := floori(_t * 12.0)
	var sunk := (1.0 - _low) / (1.0 - LOW) * 0.16
	for q: One in _on.values():
		if q.most <= 0.03 or not is_instance_valid(q.m) or not q.m.visible:
			continue
		# (a quarter of him; a large one's no larger)
		var size := clampf(q.tall * 0.25 / 19.0, 0.55, 1.2) * _low
		var half: float = q.tall * (0.24 if q.large else 0.17) * q.side
		var at: Array = AT_LARGE if q.large else AT
		var foot := q.m.position
		for k in at.size():
			var up := q.up[k]
			if up <= 0.03:
				continue
			var p := (foot + Vector2(half * at[k][0], -q.tall * (at[k][1] - (0.0 if q.large else sunk)))).round()
			var w := W * size * (0.6 + 0.4 * up)
			var h := H * size * up
			c.draw_texture_rect_region(_sheet, Rect2(p.x - w * 0.5, p.y - h, w, h), Rect2((beat + q.id * 3 + k * 5) % 8 * W, q.hue * H, W, H))
