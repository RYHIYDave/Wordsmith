## THE OTHER TWO TOWNS LOOKED AT (`--only=townanew --town=camp|rim --shots=<dir> --phone=1266x585 --touch=1`; `--campanew=1`, `--rimanew=1` the new ones): from every place
## that matters in it, without buttons, names or signs: <town>_<x>_<y>.png. `--at=x,y;x,y` other places; `--late=1` the camp after all its moments (floor 20 near);
## `--part=cost` what it costs there.
extends "res://scripts/check_town_anew.gd"

const SPOTS := {"town": [Vector2(8.5, 9), Vector2(13, 12)], "camp": [Vector2(13.6, 22.5), Vector2(18, 19), Vector2(26, 21), Vector2(31, 18.6), Vector2(21.5, 24), Vector2(30, 27.5), Vector2(34.6, 23), Vector2(23.5, 31.5)],
	"rim": [Vector2(8.5, 8.4), Vector2(12.5, 4.6), Vector2(17.5, 11.5), Vector2(16, 16), Vector2(10.5, 15.4), Vector2(5.5, 12.5), Vector2(12, 19)]}


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	var town: String = M._arg("town")
	_h.unhurt = true
	_h.walked = 5.0
	var loot = M.loot
	loot.ring_lit = true
	loot.quest = ""
	loot.taught = true
	loot.quest_given = true
	loot.furnace = "done"
	loot.meld_ask = true
	loot.meld = "open"
	loot.level = 20
	loot.derive()
	M.way_depth = 11
	loot.cleared = 10
	if M._arg("late") == "1":
		M.way_depth = 16
		loot.cleared = 15
	if town == "rim" and M._arg("part") == "states":
		await load("res://scripts/check_rim_anew.gd").new().states(M, hero, dir)
		return
	await M.go_to(town, "start")
	await M._wait(1.2)
	var spots: Array = SPOTS[town]
	if M._arg("at") != "":
		spots = Array(M._arg("at").split(";")).map(func(q): return Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1))))
	for q in spots:
		await _put(q, 1.0)
		if M._arg("part") == "cost":
			for i in 40:
				await M.get_tree().process_frame
			print("TOWNANEW cost %s at %s: draw calls %d, textures %.1f MB" % [town, q, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0])
		else:
			await _shot("%s_%s_%s" % [town, String.num(q.x, 1), String.num(q.y, 1)])
	print("TOWNANEW DONE (%s, %s)" % [town, "new" if M.town.anew != null else "today"])


