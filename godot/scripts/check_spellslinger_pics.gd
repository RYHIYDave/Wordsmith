## PICTURES: THE SPELLSLINGER'S KIT, A STAND-IN (heroes/spellslinger.gd; the Ranger's pictures for his body, a stand-in look in cyan),
## `--only=spellslingerpics --spellslinger=1 --cls=spellslinger --shots=<dir> --phone=1266x585 --touch=1`. On floor 11, three of the
## floor's monsters held before him: (1) his spell-bullets in flight from the two wands in turn; (2) the reload, the six pips spinning in;
## (3) the nova as the wands snap full; (4) the hammer fanned; (5) the quick-draw roll's bullet as he comes up. Pictures only:
## ss_1_shots.png, ss_2_reload.png, ss_3_nova.png, ss_4_fan.png, ss_5_draw.png. Last line SSPICS: done.
extends "res://scripts/check_spellslinger.gd"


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
	_clear()
	var spot := _open_spot(4.5)
	var K = h.kit
	var way := Vector2.RIGHT
	var foes: Array = []
	for a in [-0.35, 0.0, 0.35]:
		foes.append(_one(spot + Vector2(cos(a), sin(a)) * 4.0))
	h.world = spot
	h._place()
	h._turn(way)
	await _run(0.5, foes)
	# (1) three taps, the third bullet just away
	for k in 3:
		K.swing_t = 0.0
		var left: int = K.loaded
		K._use_basic(spot + way * 4.0)
		while K.loaded == left:
			await _run(0.02, foes)
		if k < 2:
			await _run(0.12, foes)
	await _run(0.06, foes)
	await M._snap("%s/ss_1_shots.png" % dir)
	# (2) three more, and the reload half done
	for k in 3:
		K.swing_t = 0.0
		var left: int = K.loaded
		K._use_basic(spot + way * 4.0)
		while K.loaded == left:
			await _run(0.02, foes)
		await _run(0.1, foes)
	while K.reload_k() < 0.55:
		await _run(0.02, foes)
	await M._snap("%s/ss_2_reload.png" % dir)
	# (3) the nova, just after the wands snap full
	var n0: int = K.novas
	while K.novas == n0:
		await _run(0.02, foes)
	await _run(0.08, foes)
	await M._snap("%s/ss_3_nova.png" % dir)
	# (4) the hammer fanned
	await _run(0.6, foes)
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 2]
	K._use_skill(1, spot + way * 4.0)
	while K.shots.filter(func(p): return int(p["skill"]) == 1).is_empty():
		await _run(0.02, foes)
	await _run(0.1, foes)
	await M._snap("%s/ss_4_fan.png" % dir)
	# (5) the quick-draw roll, sideways; the bullet he draws as he comes up
	await _run(0.6, foes)
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [1, 1, 2]
	h.world = spot + Vector2(0.0, -1.7)
	h._place()
	K._use_evasive(h.world + Vector2(0.0, 3.4), Vector2.DOWN)
	var d0: int = K.draws
	while K.draws == d0:
		await _run(0.02, foes)
	await _run(0.1, foes)
	await M._snap("%s/ss_5_draw.png" % dir)
	print("SSPICS: done")
