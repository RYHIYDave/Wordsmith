## PICTURES: THE NECROMANCER'S KIT, A STAND-IN (heroes/necromancer.gd; the Mage's pictures for her body, her dead drawn in code),
## `--only=necromancerpics --necromancer=1 --cls=necromancer --shots=<dir> --phone=1266x585 --touch=1`. On floor 11, the floor's
## monsters held before her: (1) a kill rising as one of her dead; (2) four of her dead round her, waiting; (3) her sweep, her dead
## striking with her; (4) the dead's charge, running at the spot; (5) their burst. Pictures only: nc_1_rise.png, nc_2_dead.png,
## nc_3_strike.png, nc_4_charge.png, nc_5_burst.png. Last line NCPICS: done.
extends "res://scripts/check_necromancer.gd"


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
	# (1) a kill rising
	var weak = _one(spot + way * 1.3)
	weak.life = 1.0
	await _run(0.3, [weak])
	await _tap(K, weak.world, [weak])
	await _run(0.05)
	await M._snap("%s/nc_1_rise.png" % dir)
	# (2) four round her, waiting
	for k in 3:
		K.raise_at(spot + Vector2(-0.8, (k - 1) * 0.9))
	await _run(1.2)
	await M._snap("%s/nc_2_dead.png" % dir)
	# (3) her sweep, her dead striking with her
	var held: Array = [_one(spot + way * 1.5), _one(spot + way * 2.2 + Vector2(0, 1.0)), _one(spot + way * 2.2 + Vector2(0, -1.0))]
	await _run(0.3, held)
	K.swing_t = 0.0
	var s0: int = K.dead_strikes
	K._use_basic(held[0].world)
	while K.dead_strikes == s0:
		await _run(0.02, held)
	await _run(0.03, held)
	await M._snap("%s/nc_3_strike.png" % dir)
	# (4) the dead's charge, running
	await _run(0.5, held)
	h.world = spot - way * 2.0
	h._place()
	await _run(0.8, held)
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 1]
	var b0: int = K.bursts
	K._use_skill(1, held[1].world)
	while K.dead.filter(func(d): return d["state"] == "charge").is_empty() and K.bursts == b0:
		await _run(0.02, held)
	await _run(0.12, held)
	await M._snap("%s/nc_4_charge.png" % dir)
	# (5) the bursts
	while K.bursts == b0:
		await _run(0.02, held)
	await _run(0.08, held)
	await M._snap("%s/nc_5_burst.png" % dir)
	print("NCPICS: done")
