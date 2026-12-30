## A PLACE IS A FLOOR (28 Dec 2026: “Let's change levels for the portal to Floors”), TWO PICTURES: `--only=floorwords --portalrun=1 --shots=<dir> --phone=2556x1179 --safe=177,0,177,63 --touch=1`:
##   town_wheel_*.png  the portal's panel in town, the way to floor 7 in it; floor_7_*.png  the card across the screen as he comes onto it
extends "res://scripts/check_portal_run.gd"


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	_put({"cls": "warrior", "level": 6, "way": 7, "cleared": 6, "depth": 6, "oneLife": true, "ring": true, "asked": true})
	M.loot.taught = true
	h.walked = 1000.0
	M.portal = {"level": 7, "card": "pinewood", "deck": ["ward", "gate"], "last": "pinewood"}
	M.way_depth = 7
	M._build(M.home_place(), "start")
	M._arrived()
	await M._wait(1.0)
	var t := 0.0
	var i := 0
	var P = M.town.portal if M.town != null and M.town.get("portal") != null else null
	print("FLOORWORDS town %s portal %s" % [M.place, P])
	_through()
	while t < 26.0 and i < 40:
		await M._wait(0.5)
		t += 0.5
		await M._snap(d + "/t_%02d.png" % i)
		i += 1
		if M.place.begins_with("floor") and M._hud.floor_card.is_empty() and t > 4.0:
			break
	print("FLOORWORDS at %s, %s" % [M.place, PR.name_here(M)])
