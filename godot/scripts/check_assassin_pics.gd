## PICTURES: THE ASSASSIN'S KIT, A STAND-IN (heroes/assassin.gd; the Brawler's pictures for his body, a stand-in look in cyan),
## `--only=assassinpics --assassin=1 --cls=assassin --shots=<dir> --phone=1266x585 --touch=1`. On floor 11, three of the floor's
## monsters held before him: (1) a stab, three marks over the one it struck; (2) eight marks, the most; (3) the Execute cashing them
## in; (4) the dash, half way through the three; (5) the dash over. Pictures only: as_1_stab.png, as_2_marks.png, as_3_execute.png,
## as_4_dash.png, as_5_dashed.png. Last line ASPICS: done.
extends "res://scripts/check_assassin.gd"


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
	var foe = _one(spot + way * 1.4)
	var others: Array = [_one(spot + way * 2.6 + Vector2(0, 1.2)), _one(spot + way * 2.6 + Vector2(0, -1.2))]
	var held: Array = [foe] + others
	await _run(0.5, held)
	# (1) three stabs, the third just made
	for k in 3:
		await _stab(K, foe.world, held)
		if k < 2:
			await _run(0.1, held)
	await M._snap("%s/as_1_stab.png" % dir)
	# (2) the most marks
	for k in 6:
		await _stab(K, foe.world, held)
		await _run(0.08, held)
	await M._snap("%s/as_2_marks.png" % dir)
	# (3) the Execute
	K._use_skill(1, foe.world)
	await _run(0.07, held)
	await M._snap("%s/as_3_execute.png" % dir)
	# (4) the dash through a line of three, half way
	await _run(0.6, held)
	await _ready_at(K, spot - way * 3.0, way)
	var line: Array = []
	for d in [1.5, 3.0, 4.5]:
		line.append(_one(spot - way * 3.0 + way * d))
	await _run(0.4, line)
	K._use_evasive(spot + way * 3.0, way)
	while not K.move.is_empty() and float(K.move["t"]) < float(AS.SKILLS["dash"]["crouch"]) + float(AS.SKILLS["dash"]["secs"]) * 0.5:
		await _run(0.02, line)
	await M._snap("%s/as_4_dash.png" % dir)
	while not K.move.is_empty():
		await _run(0.02, line)
	await _run(0.05, line)
	await M._snap("%s/as_5_dashed.png" % dir)
	print("ASPICS: done")
