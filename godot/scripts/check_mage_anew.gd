## THE MAGE PAINTED ANEW, PICTURED: --only=mageanew --shots=<dir>. She stands in a crowd on a dark floor (1) and a
## light one (6); each moment held still and pictured twice, in today's pictures and in the new ones (baked_hero.gd MAGE_ANEW, turned
## between the two). Needs the few lists of tools/mage_anew_bake.ts.
extends RefCounted

const BakedHero := preload("res://scripts/baked_hero.gd")


func run(M, h, dir: String) -> void:
	h.unhurt = true
	M.loot.level = 40
	M.loot.taught = true
	h.walked = 50.0
	# (where the nine stand, round from her left: nobody between her and the eye)
	var ring := [Vector2(2.6, -0.9), Vector2(3.4, -2.6), Vector2(1.2, -3.0), Vector2(-0.8, -2.7), Vector2(-2.6, -2.4), Vector2(-3.0, -0.6), Vector2(-2.7, 1.3), Vector2(-1.2, 3.1), Vector2(4.6, 1.0)]
	var clips: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/clips.json"))["tails"]
	var anew: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words(BakedHero.ANEW_DIR + "/tails.json"))
	var sets := {}
	M.set_class("mage", true)
	for on in [false, true]:
		BakedHero.MAGE_ANEW = on
		sets[on] = BakedHero.new("res://assets/heroes", "mage")
	BakedHero.MAGE_ANEW = false
	M.way_depth = 7
	for fl in [1, 6]:
		await M.go_to("floor%d" % fl, "start")
		await M._wait(1.2)
		if M.sight != null:
			M.sight.see_all()
		# (the floor's own monsters, the nearest nine, stood round her)
		var near: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
		near.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
		if near.size() > 0:
			h.world = M._free_near(near[0].world)
		near = near.filter(func(m): return is_instance_valid(m) and not m.dead)
		h._turn(Vector2(1, 0) if fl == 1 else Vector2(0.7, 0.7))
		# (held asleep round her till the floor's name and its call are gone, then pictured)
		var t := 0.0
		while t < 9.0:
			for i in near.size():
				if is_instance_valid(near[i]):
					near[i].state = "sleep"
					near[i].world = M._free_near(h.world + ring[i] * (1.0 if fl == 1 else 1.3)) if i < 9 else h.world + Vector2(60, 60)
					# (none right behind her or before her as the eye sees it, where a wall has pushed him in)
					var d: Vector2 = near[i].world - h.world
					if absf(d.x - d.y) < 1.9 and absf(d.x + d.y) < 5.0:
						near[i].world = h.world + Vector2(60, 60)
					near[i]._place()
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.life = h.max_life
		for moment in ["stand"]:
			Engine.time_scale = 0.0
			for on in [false, true]:
				# (today: her light over her, as it is; new: behind her)
				h.HERO_GLOW_BEHIND = on
				h.art = sets[on]
				h.arts["dungeon"] = sets[on]
				for id in h.tails.chains:
					h.tails.chains[id]["def"] = (anew if on and anew.has(id) else clips)[id]
				for i in 3:
					await M.get_tree().process_frame
				await M._snap("%s/f%d_%s_%s.png" % [dir, fl, moment, "new" if on else "today"])
			h.HERO_GLOW_BEHIND = false
			h.art = sets[false]
			h.arts["dungeon"] = sets[false]
			Engine.time_scale = 1.0
			print("MAGEANEW floor %d %s: %d monsters round her" % [fl, moment, mini(9, near.size())])
			await M._wait(1.2)


## THE REST OF HER, WITH THE SWITCH ON: --only=mageanewrest --mageanew=1 --heroglowbehind=1. Every one of her files asked for, each of its lists as
## long as today's and each picture there; then her doll in the inventory, her class card, her in town, and each other staff in her hands.
func rest(M, h, dir: String) -> void:
	h.unhurt = true
	var right := 0
	var wrong := 0
	for one in [["mage", "dungeon", ""], ["mage", "town", ""], ["cards", "card", "mage"]] + ["crook", "ebb", "icicle", "resonance", "rod", "walkingstick"].map(func(k): return ["mage-" + k, k, ""]) + ["crook", "ebb", "icicle", "resonance", "rod", "walkingstick"].map(func(k): return ["mage-" + k, k + "Town", ""]):
		BakedHero.MAGE_ANEW = false
		var was := BakedHero.new("res://assets/heroes", one[0], one[1], one[2])
		BakedHero.MAGE_ANEW = true
		var now := BakedHero.new("res://assets/heroes", one[0], one[1], one[2])
		var same: bool = now._dir == BakedHero.ANEW_DIR and was.sides() == now.sides()
		var many := 0
		var off := 0
		for v in was.sides():
			for l in 133:
				if was.count(v, l) != now.count(v, l):
					same = false
				for i in range(0, was.count(v, l), 5):
					many += 1
					if one[2] == "mage" and was._lists[v][l][i] == 0 and now._lists[v][l][i] == 0:
						continue
					var a: Dictionary = was.frame(v, l, i)["part"]
					var b: Dictionary = now.frame(v, l, i)["part"]
					# (where her braids hang from, measured from her feet: the same place to a hair)
					for k in a.get("tails", []).size():
						var p: Dictionary = a["tails"][k]
						var q: Dictionary = b["tails"][k]
						if absf((p["x"] - a["ax"]) - (q["x"] - b["ax"])) > 0.01 or absf((p["y"] - a["ay"]) - (q["y"] - b["ay"])) > 0.01 or p["over"] != q["over"]:
							off += 1
		if same and off == 0:
			right += 1
		else:
			wrong += 1
		print("MAGEANEWREST %s %s: %s, %d pictures looked at, %d with a braid elsewhere" % [one[0], one[1], "all there" if same else "NOT THE SAME LISTS", many, off])
	M.set_class("mage", true)
	await M.go_to("floor6", "start")
	await M._wait(1.0)
	var Sk := preload("res://scripts/skins.gd")
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.world = h.world + Vector2(60, 60)
			m._place()
	M.loot.level = 20
	for u in Sk.OF_UNIQUE["mage"].keys():
		M.loot.gear["mainhand"] = M.loot.unique_piece(u)
		M.loot.derive()
		h._turn(Vector2(1, 0))
		await M._wait(0.6)
		await M._snap("%s/staff_%s.png" % [dir, u])
		print("MAGEANEWREST in her hands %s: %s from %s" % [u, h.skin, h.art._dir])
	M.loot.gear["mainhand"] = null
	M.loot.derive()
	M._inv.toggle()
	await M._wait(0.8)
	await M._snap("%s/doll.png" % dir)
	M._inv.toggle()
	M.cards_up(M.place)
	await M._wait(0.8)
	await M._snap("%s/card.png" % dir)
	print("MAGEANEWREST: right %d / wrong %d" % [right, wrong])


## HERO_GLOW_BEHIND ON EVERY HERO: --only=heroglow. Each of the six, standing alone on floor 6 and on floor 1, his light as it is and behind him.
func glow(M, h, dir: String) -> void:
	h.unhurt = true
	h.walked = 50.0
	for fl in [6, 1]:
		await M.go_to("floor%d" % fl, "start")
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.world = h.world + Vector2(60, 60)
				m._place()
		h.world = M._free_near(h.world + Vector2(2.6, 2.6))
		for c in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]:
			M.set_class(c, true)
			h._turn(Vector2(1, 0))
			await M._wait(0.5)
			Engine.time_scale = 0.0
			for on in [false, true]:
				h.HERO_GLOW_BEHIND = on
				for i in 3:
					await M.get_tree().process_frame
				await M._snap("%s/glow_%d_%s_%d.png" % [dir, fl, c, int(on)])
			h.HERO_GLOW_BEHIND = false
			Engine.time_scale = 1.0
	print("HEROGLOW done")
