## PICTURES: THE MUFFLED BELL'S RINGS (act2/bells.gd _Rings), `--only=bellrings [--floor=11] --shots=<dir> --phone=1266x585
## --touch=1`. A Mage on the floor's Bells, asleep and marked (its tile seen: the whole floor seen here): (a) a few tiles from the
## Muffled Bell, its rings round its foot, its name and STRIKE TO BEGIN over it; (b) at about (26.4, 46.0), the place of his
## screenshot of 17 Dec 2026 (“Bella are spawning in the walls?”), where code drawing the rings at half the bell's place put them,
## round world (23.25, 43.75). Pictures only: bell_rings_near.png, bell_rings_his_place.png. Last line BELLRINGS: done.
extends RefCounted


func run(main, hero, dir: String, floor_n: int) -> void:
	var M = main
	var h = hero
	M.set_class("mage", true)
	M.loot.level = 30
	M.loot.ring_lit = true
	M.loot.taught = true
	M.loot.derive()
	h.walked = 50.0
	M.quest1115.clapper = "asked"
	await M.go_to("floor%d" % (floor_n if floor_n >= 11 else 11), "down")
	await M._wait(1.2)
	if M.sight != null:
		M.sight.see_all()
	for o in M._monsters.list:
		if is_instance_valid(o):
			o.queue_free()
	var B = M.bells
	var m: Dictionary = B.D["plan"]["muffled"]
	var mu := Vector2(m["x"], m["y"])
	# (a) a few tiles from it, on open ground
	var near: Vector2 = M._spot_near(mu + Vector2(2.5, 2.5), 2.0, mu + Vector2(2.5, 2.5))
	h.world = near
	h._place()
	h._turn((mu - near).normalized())
	await M._wait(1.0)
	print("BELLRINGS marked %s, the hero at %s, the Muffled Bell at %s" % [B.marked(), h.world, mu])
	await M._snap("%s/bell_rings_near.png" % dir)
	# (b) the place of his screenshot
	h.world = M._spot_near(Vector2(26.4, 46.0), 2.0, Vector2(26.4, 46.0))
	h._place()
	await M._wait(1.0)
	print("BELLRINGS the hero at %s (his screenshot's place), marked %s" % [h.world, B.marked()])
	await M._snap("%s/bell_rings_his_place.png" % dir)
	print("BELLRINGS: done")
