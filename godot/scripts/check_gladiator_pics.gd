## PICTURES: THE GLADIATOR'S BASE KIT, A STAND-IN (heroes/gladiator.gd; the Warrior's pictures for his body, the favour a cyan bar),
## `--only=gladiatorpics --gladiator=1 --cls=gladiator --shots=<dir> --phone=1266x585 --touch=1`. On floor 11, the floor's monsters
## held round him: (1) a thrust, the favour a third full; (2) a stylish hit after a sidestep; (3) the favour full; (4) the finisher.
## Pictures only: gl_1_thrust.png, gl_2_stylish.png, gl_3_full.png, gl_4_finisher.png. Last line GLPICS: done.
extends "res://scripts/check_gladiator.gd"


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
	var held: Array = [_one(spot + way * 1.4), _one(spot - way * 1.5), _one(spot + Vector2(0, 1.6))]
	await _run(0.4, held)
	K.favour = 9.0
	await _tap(K, held[0].world, held)
	await M._snap("%s/gl_1_thrust.png" % dir)
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 1]
	h.world = spot - Vector2(0, 1.5)
	h._place()
	K._use_evasive(spot, Vector2(0, 1))
	while not K.move.is_empty():
		await _run(0.02, held)
	h._turn(way)
	await _tap(K, held[0].world, held)
	await M._snap("%s/gl_2_stylish.png" % dir)
	K.favour = float(GL.TUNE["full"])
	await _run(0.5, held)
	await M._snap("%s/gl_3_full.png" % dir)
	var f0: int = K.finishers
	K._use_skill(1, held[0].world)
	while K.finishers == f0:
		await _run(0.02, held)
	await _run(0.08, held)
	await M._snap("%s/gl_4_finisher.png" % dir)
	print("GLPICS: done")
