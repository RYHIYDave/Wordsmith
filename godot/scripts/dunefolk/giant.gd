## THE SAND GIANT: ONE GREAT BLOW. He comes on slowly, each step sinking, the pillar dragged behind him, and he does one thing: he hauls it up
## over his head, hangs there, and brings it down a house's length before him. WHERE IT WILL LAND IS MARKED on the sand from the moment he
## begins, and does not move again: whoever is under it is struck for all he has and thrown. He is a long time getting it out of the sand.
## He dies stone by stone, and HIS STONES STAY where they fell.
extends "res://scripts/dunefolk/folk.gd"

const GAIT := {"pace": 0.75, "cycle": 26.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.9, "slack": 0.5, "trueBack": true}
const ACTS := [
	{"id": "dune_giant:pillar", "clip": "attack", "long": 116.0 / 30.0, "hit": 52.0 / 30.0, "dmg": 1.0, "cooldown": 1.2, "first": 0.4, "after": 1.0, "near": 0.0, "far": 4.9},
]
## (the middle of what the pillar comes down on, its length from his feet to its great end at 144 of his own lengths: src/art/
## desert_giant.ts; how far round that it strikes: the ring is all of it, and nothing outside the ring is ever struck)
const FALLS := 3.1
const R := 2.2
const THROWN := 2.6


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(_m) -> void:
	a1 = {"step": 0.0}


func tick(m, dt: float, _dist: float, hero) -> bool:
	if m.state == "act" or mode != "walk":
		return false
	# (each foot as it comes down: its thud, its sand; felt by one near him)
	var ph := fmod(gt, 52.0 / FPS) * FPS
	for at in [[1.0, -0.5], [27.0, 0.5]]:
		if float(a1["step"]) < float(at[0]) and ph >= float(at[0]) or (ph < float(a1["step"]) and ph >= float(at[0]) and float(at[0]) < 2.0):
			puff(m, m.world + m.face * 0.4 + left_of(m.face) * float(at[1]), 24.0)
			sound(m, "slam", 0.28)
			if hero.world.distance_to(m.world) < 6.0:
				hero.kick(1.2)
	a1["step"] = ph
	return dt < 0.0


func start(m, _a: Dictionary, _hero) -> void:
	peril(m, "dune:pillar", m.world + m.face * FALLS, {"hit": 52.0 / FPS, "dur": 52.0 / FPS + 2.6, "a": R, "b": 3.6 - FALLS})
	sound(m, "atkStone", 0.9)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	if crossed(t0, t1, 50.0 / FPS):
		sound(m, "swing", 1.0)
	if crossed(t0, t1, float(a["hit"])):
		var at: Vector2 = m.world + m.face * FALLS
		sound(m, "slam", 1.0)
		sound(m, "slab_quake", 0.8)
		puff(m, m.world + m.face * 3.6, 92.0)
		var d: float = hero.world.distance_to(at)
		hero.kick(9.0 if d < 7.0 else 4.0)
		if d <= R:
			# (thrown on past the pillar's end, and off to the side he was on)
			var way: Vector2 = (hero.world - at) * 0.6 + m.face
			hit_hero(m, hero, a, way, THROWN, 9.0)
	if crossed(t0, t1, 78.0 / FPS):
		sound(m, "ledge_crumble", 0.6)


## HIS STONES STAY: his last picture left lying where he fell, for as long as the floor is.
func died(m) -> void:
	sound(m, "ledge_crumble", 1.0)
	var S := Sprite2D.new()
	S.centered = false
	S.visible = false
	m.mgr.stands.add_child(S)
	var n: int = m.art.count(0, "die")
	var f: Dictionary = m.art.frame(m.face.x, m.face.y, "die", n - 1)
	S.texture = f["tex"]
	S.offset = f["offset"]
	S.flip_h = f["flip"]
	S.scale = Vector2.ONE * float(f["scale"]) * m.look
	S.position = m.position + m._sprite.position
	var tree = m.get_tree()
	if tree == null:
		S.visible = true
		return
	# (shown once he lies: his own fall is drawn till then, and the same picture over it after)
	tree.create_timer(float(n) / m.art.fps("die") + 0.1).timeout.connect(func(): if is_instance_valid(S): S.visible = true)
	for q in [[0.55, 34.0], [0.9, 30.0], [1.3, 40.0], [1.75, 48.0], [2.55, 46.0]]:
		tree.create_timer(float(q[0])).timeout.connect(_fallen.bind(m, float(q[1])))


func _fallen(m, size: float) -> void:
	if not is_instance_valid(m):
		return
	puff(m, m.world + Vector2(randf_range(-0.6, 0.6), randf_range(-0.6, 0.6)), size)
	sound(m, "slam" if size > 44.0 else "ledge_crumble", 0.5)
	if m.mgr.hero != null:
		m.mgr.hero.kick(2.5)
