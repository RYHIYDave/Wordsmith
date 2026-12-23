## THE WARRIOR PAINTED ANEW, BESIDE TODAY'S, IN THE RUNNING GAME (--only=warrioranew --cls=warrior --place=floor1 --phone=1266x585
## --touch=1; main.gd's shot mode sends it here): in an open place of the floor, its nearest monsters stood round him; the game is held
## still and the same moment is taken twice, today's pictures of him and the new ones (hero.gd WARRIOR_ANEW).
##   <dir>/<place>_<moment>_today.png, ..._new.png      moments: guard, run, strike
extends RefCounted

const Ranger := preload("res://scripts/check_ranger_run.gd")
const Hero := preload("res://scripts/hero.gd")
## (none close below him on the screen: a golem there would stand before him)
const RING := [Vector2(3.0, -1.6), Vector2(-1.4, 3.2), Vector2(-3.0, -1.4), Vector2(4.4, 3.4), Vector2(-0.2, -3.4), Vector2(-3.6, 1.4), Vector2(4.8, 0.4), Vector2(1.0, 4.9)]


func run(M, h, dir: String) -> void:
	h.unhurt = true
	# (no HOW TO PLAY over the pictures)
	M.loot.taught = true
	h.walked = 9999.0
	await M._wait(1.0)
	var finder := Ranger.new()
	finder.M = M
	finder.h = h
	h.world = finder._open_spot(5)
	h._place()
	var near: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.boss and not o.dead and not o.elite and not o.champion and o.words.is_empty())
	near.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
	for k in mini(RING.size(), near.size()):
		near[k].world = h.world + RING[k]
		near[k]._place()
		Ranger._still(near[k])
	# (the rest of the floor's sent away, that no spell of theirs comes down on him in the picture)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss and not near.slice(0, RING.size()).has(o):
			M._monsters.list.erase(o)
			o.queue_free()
	await M._wait(3.5)
	h.life = h.max_life
	var place: String = M._arg("place")
	for m in [["guard", Hero.BakedHero.IDLE, 0, Vector2(1, 0)], ["run", Hero.BakedHero.WALK, 3, Vector2(0, 1)], ["strike", Hero.BakedHero.ATTACK, 11, Vector2(1, 0)]]:
		h.face = m[3]
		await M._wait(0.3)
		M.get_tree().paused = true
		for anew in [false, true]:
			Hero.WARRIOR_ANEW = anew
			h._lay_arts({})
			h._list = m[1]
			h._landing = true
			h._t = (m[2] + 0.5) / 30.0
			h._show()
			for k in 2:
				await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_%s.png" % [dir, place, m[0], "new" if anew else "today"])
		print("WARRIORANEW %s %s: him at %s, %s" % [place, m[0], str(h.get_global_transform_with_canvas().origin), str(h._sprite.texture.region)])
		h._landing = false
		h._list = Hero.BakedHero.IDLE
		M.get_tree().paused = false
	Hero.WARRIOR_ANEW = false
