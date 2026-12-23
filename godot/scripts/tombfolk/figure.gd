## ONE OF THE PYRAMID'S FIVE STOOD IN THE HALL and moved by its own pictures: where it is (tiles), which of its four sides, which move, how far in.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Sheets := preload("res://scripts/tombfolk/sheets.gd")
## (the way each side goes: down right, up right, down left, up left)
const WAYS := [Vector2(1, 0), Vector2(0, -1), Vector2(0, 1), Vector2(-1, 0)]
const TILE := 39.191835884530846
const FPS := 30.0
var K: Dictionary
var kind := ""
var at := Vector2.ZERO
var side := 0
var move := "stand"
var t := 0.0
## How fast its move plays; off the floor by (lengths): a jar's lip, a jolt.
var pace := 1.0
var high := 0.0
## (a jolt going through it: seconds left of it)
var jolt := 0.0
var done := false
## Moved by whoever sends it (a crowd that makes room), not by its own walk.
var led := false
var sprite: Sprite2D
var blot: Sprite2D
var low := false
var _over: Callable


func _init(on: Node2D, floor_on: Node2D, what: String, p: Vector2, s := 0, m := "stand", soft: Texture2D = null, wide := 0.0, flat := false) -> void:
	kind = what
	K = Sheets.of(what)
	at = p
	side = s
	low = flat
	if wide > 0.0:
		blot = Sprite2D.new()
		blot.texture = soft
		blot.scale = Vector2(wide * 50.0, wide * 25.0) / 64.0
		blot.modulate = Color(0.05, 0.02, 0.08, 0.6)
		floor_on.add_child(blot)
	sprite = Sprite2D.new()
	sprite.centered = false
	sprite.region_enabled = true
	sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	sprite.material = K["ink"]
	(floor_on if flat else on).add_child(sprite)
	play(m)


func play(m: String, s := -1, over := Callable()) -> void:
	# (what a move carried it, it has been carried)
	at = here()
	move = m
	t = 0.0
	done = false
	_over = over
	if s >= 0:
		side = s
	_show()


func frame() -> int:
	var M: Dictionary = K["moves"][move]
	var n := int(M["frames"])
	return posmod(int(t * FPS + 0.001), n) if M["loop"] else mini(int(t * FPS + 0.001), n - 1)


## Where it stands now, its move's own carrying counted.
func here() -> Vector2:
	if K.is_empty() or not K["moves"].has(move):
		return at
	var M: Dictionary = K["moves"][move]
	return at + WAYS[side] * float(M["carry"][frame()]) / TILE if M.has("carry") else at


func step(dt: float) -> void:
	var M: Dictionary = K["moves"][move]
	t += dt * pace
	jolt = maxf(0.0, jolt - dt)
	if M.has("pace") and not led:
		at += WAYS[side] * float(M["pace"]) * FPS * dt * pace / TILE
	if not M["loop"] and not done and t * FPS >= float(M["frames"]):
		done = true
		if _over.is_valid():
			_over.call()
	_show()


func _show() -> void:
	if sprite == null:
		return
	var M: Dictionary = K["moves"][move]
	var S: Dictionary = M["sides"]
	var q: Array = K["pics"][int(S.get(str(side), S.values()[0])[frame()])]
	var w := here()
	var on := Iso.to_screen(w.x, w.y).round()
	var up := high + 7.0 * sin(jolt / 0.24 * PI) if jolt > 0.0 else high
	sprite.texture = K["sheets"][int(q[0])]
	sprite.region_rect = Rect2(q[1], q[2], q[3], q[4])
	if low:
		sprite.position = on + Vector2(q[5], q[6])
	else:
		sprite.position = Vector2(0, (w.x + w.y) * Iso.HH)
		sprite.offset = on + Vector2(q[5], float(q[6]) - up) - sprite.position
	if blot != null:
		blot.position = on


func free_all() -> void:
	sprite.queue_free()
	if blot != null:
		blot.queue_free()
