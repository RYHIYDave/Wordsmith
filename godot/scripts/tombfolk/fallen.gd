## WHAT LIES ON THE PYRAMID'S FLOOR AFTER A FIGHT (src/art/tomb_fallen.ts): a mummy that has come apart leaves linen settled flat, dust, a skull or a hand,
## under all that stands. Three seconds, and it sinks into its own dust; a thin drift is left, and that goes too. A DOZEN lie whole at a time, no more:
## the oldest goes first.
extends RefCounted

const Marks := preload("res://scripts/tombfolk/tomb_marks.gd")
const MOST := 12
const COMES := 0.75
const LIES := 3.4
const SINKS := 1.6
const DRIFT := 9.0
const GOES := 3.0
const STEPS := 6
var F
var L: Array = []


func _init(on) -> void:
	F = on


func lay(m) -> void:
	var n := randi() % 8
	var S := Marks.put(F.flats, "fallen", 0, n * STEPS, m.world, true)
	S.modulate.a = 0.0
	# (half of them the other way round)
	if randf() < 0.5:
		S.flip_h = true
	L.append({"S": S, "n": n, "t": 0.0, "at": m.world, "of": m.get_instance_id(), "step": -1})
	var whole := L.filter(func(q): return q["t"] < LIES)
	for i in whole.size() - MOST:
		whole[i]["t"] = LIES


## (raised again by the priest: nothing of it lies there any more)
func taken(m) -> void:
	for q in L:
		if q["of"] == m.get_instance_id():
			q["t"] = maxf(q["t"], LIES + SINKS + DRIFT + GOES * 0.8)


func step(dt: float) -> void:
	for q in L:
		q["t"] += dt
		var t: float = q["t"]
		var S: Sprite2D = q["S"]
		S.modulate.a = clampf((t - COMES) / 0.35, 0.0, 1.0) * clampf((LIES + SINKS + DRIFT + GOES - t) / GOES, 0.0, 1.0)
		var k := 0 if t < LIES else (clampi(1 + int((t - LIES) / SINKS * 4.0), 1, 4) if t < LIES + SINKS else 5)
		if k != q["step"]:
			q["step"] = k
			Marks.show(S, "fallen", 0, int(q["n"]) * STEPS + k, q["at"])
			if S.flip_h:
				# (turned over about its own place)
				var on: Vector2 = preload("res://scripts/iso.gd").to_screen(q["at"].x, q["at"].y).round()
				S.offset.x = 2.0 * on.x - S.offset.x - S.region_rect.size.x
	L = L.filter(func(q):
		if q["t"] < LIES + SINKS + DRIFT + GOES:
			return true
		q["S"].queue_free()
		return false)


func whole() -> int:
	return L.filter(func(q): return q["t"] < LIES).size()
