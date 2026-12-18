## PICTURES: THE CANNONEER'S KIT, A STAND-IN (heroes/cannoneer.gd; the Warrior's pictures for his body, a stand-in look),
## `--only=cannoneerpics --cannoneer=1 --cls=cannoneer --shots=<dir> --phone=1266x585 --touch=1`. On floor 11, three of the floor's
## monsters held before him: (1) a cannonball in flight; (2) its burst where it struck; (3) a keg put down, its fuse burning; (4) the
## keg in its last second, the ring of where it will reach; (5) the keg going off. Pictures only: cn_1_shot.png, cn_2_burst.png,
## cn_3_keg.png, cn_4_fuse.png, cn_5_boom.png. Last line CNPICS: done.
extends "res://scripts/check_cannoneer.gd"


func pics(main, hero, dir: String) -> void:
	M = main
	h = hero
	M.loot.level = 30
	M.loot.ring_lit = true
	M.loot.taught = true
	M.loot.derive()
	h.walked = 50.0
	M.quest1115.clapper = "asked"
	await M.go_to("floor11", "down")
	await _run(1.0)
	if M.sight != null:
		M.sight.see_all()
	var counts := {}
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.elite and M._monsters._plain.has(m.kind):
			counts[m.kind] = int(counts.get(m.kind, 0)) + 1
	for k in counts:
		if kind == "" or counts[k] > counts[kind]:
			kind = k
	var spot := _open_spot(4.5)
	var K = h.kit
	var way := Vector2.RIGHT
	await _ready_at(K, spot, way)
	var held: Array = [_one(spot + way * 4.0), _one(spot + way * 4.0 + Vector2(0, 1.2)), _one(spot + way * 4.0 + Vector2(0, -1.2))]
	await _run(0.5, held)
	# (1) the ball half way
	K.swing_t = 0.0
	var f0: int = K.fired
	K._use_basic(held[0].world)
	while K.fired == f0:
		await _run(0.02, held)
	await _run(0.18, held)
	await M._snap("%s/cn_1_shot.png" % dir)
	# (2) its burst
	while K.shots.any(func(p): return p.get("cannon", false)):
		await _run(0.02, held)
	await _run(0.05, held)
	await M._snap("%s/cn_2_burst.png" % dir)
	# (3) a keg put down between him and them, he stepping back
	await _run(0.8, held)
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 1]
	h.world = spot + way * 2.2
	h._place()
	var l0: int = K.laid
	K._use_skill(1, held[0].world)
	while K.laid == l0:
		await _run(0.02, held)
	h.world = spot - way * 0.5
	h._place()
	h._turn(way)
	await _run(0.6, held)
	await M._snap("%s/cn_3_keg.png" % dir)
	# (4) its last second
	while not K.kegs.is_empty() and float(K.kegs[0]["t"]) > 0.5:
		await _run(0.02, held)
	await M._snap("%s/cn_4_fuse.png" % dir)
	# (5) going off
	var b0: int = K.blown
	while K.blown == b0:
		await _run(0.02, held)
	await _run(0.05, held)
	await M._snap("%s/cn_5_boom.png" % dir)
	print("CNPICS: done")
