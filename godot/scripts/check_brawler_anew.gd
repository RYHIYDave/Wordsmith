## THE BRAWLER PAINTED ANEW, IN THE RUNNING GAME (--only=brawleranew --cls=brawler --phone=1266x585 --touch=1; baked_hero.gd BRAWLER_ANEW):
##   --place=floor1            on that floor, its nearest monsters round him, the same held moment twice: <dir>/<place>_<moment>_today.png, _new.png (guard, run, hook)
##   --wholly=1                is he new EVERYWHERE with the switch on and today's everywhere with it off, each list as long as today's, each picture there: his own
##                             wraps and the six uniques', dungeon and town, the class card, the figure on the GEAR page, his copy of floor 18. BRAWLERANEW <what>: OK or WRONG
##   --film=1 --brawleranew=1  under Godot's movie writer (tools/brawler_anew_film.sh): a dark floor, a light one, a boss's first half minute. Nobody fells him till its last seconds.
extends "res://scripts/check_warrior_anew.gd"

const Baked := preload("res://scripts/baked_hero.gd")


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	if M._arg("wholly") == "1":
		await _wholly(dir)
		return
	if M._arg("film") == "1":
		await _film()
		return
	h.unhurt = true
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
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss and not near.slice(0, RING.size()).has(o):
			M._monsters.list.erase(o)
			o.queue_free()
	await M._wait(3.5)
	var place: String = M._arg("place")
	for m in [["guard", 0, Vector2(1, 0)], ["run", 0, Vector2(0.4, 1)], ["hook", 1, Vector2(1, 0.2)]]:
		h.life = h.max_life
		h._turn(m[2])
		await M._wait(0.4)
		if m[0] == "run":
			for k in 8:
				h.auto_dir = Iso.to_screen(m[2].x, m[2].y).normalized()
				await M.get_tree().process_frame
		elif m[0] == "hook":
			for k in 90:
				# (tapped till a blow is just landing)
				h.auto_attack = k < 40
				await M.get_tree().process_frame
				if not h.kit.mv.is_empty() and str(h.kit.mv["id"]) == "hook" and int(h.kit.picture(h._side)[1]) >= 12:
					break
		M.get_tree().paused = true
		for on in [false, true]:
			_dress(on)
			for k in 2:
				await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/%s_%s_%s.png" % [dir, place, m[0], "new" if on else "today"])
		print("BRAWLERANEW %s %s: him at %s, %s" % [place, m[0], str(h.get_global_transform_with_canvas().origin), str(h.kit.picture(h._side))])
		_dress(false)
		h.auto_dir = Vector2.ZERO
		M.get_tree().paused = false


func _say(ok: bool, what: String) -> void:
	if not ok:
		wrong += 1
	print("BRAWLERANEW %s: %s" % ["OK" if ok else "WRONG", what])


## Him in today's pictures or in the new ones, this very moment.
func _dress(on: bool) -> void:
	Baked.BRAWLER_ANEW = on
	h._lay_arts(Skins.worn("brawler", h._held, ""))
	h._show()


func _wholly(dir: String) -> void:
	h.unhurt = true
	M.loot.taught = true
	await M._wait(1.0)
	for group in ["brawler", "brawler-brassknuckles", "brawler-butcherswraps", "brawler-fourthglobe", "brawler-lastround", "brawler-tapedknuckles", "brawler-winningstreak", "cards"]:
		var own: String = group.trim_prefix("brawler-") if group.begins_with("brawler-") else ""
		for place in (["card"] if group == "cards" else (["dungeon", "town"] if own == "" else [own, own + "Town"])):
			Baked.BRAWLER_ANEW = false
			var was := Baked.new("res://assets/heroes", group, place, "brawler" if group == "cards" else "")
			Baked.BRAWLER_ANEW = true
			var now := Baked.new("res://assets/heroes", group, place, "brawler" if group == "cards" else "")
			var bad: Array = []
			var many := 0
			var far := 0.0
			if was.sides() != now.sides() or was._dir != "res://assets/heroes" or now._dir != Baked.BRAWLER_DIR:
				bad.append("sides or folder")
			for v in was.sides():
				for l in was._lists[v].size():
					if was.count(v, l) != now.count(v, l):
						bad.append("side %d list %d: %d, today %d" % [v, l, now.count(v, l), was.count(v, l)])
						continue
					# (every seventh picture looked at: there, and as big and where today's is, to a few dots)
					for i in range(0, was.count(v, l), 7):
						many += 1
						var a: Dictionary = was.frame(v, l, i)
						var b: Dictionary = now.frame(v, l, i)
						if b["tex"] == null or b["tex"].atlas == null:
							bad.append("no picture %d %d %d" % [v, l, i])
							continue
						far = maxf(far, (a["offset"] - b["offset"]).length())
			_say(bad.is_empty() and many > 0 and far < 12.0, "%s, %s: %d pictures looked at, their corners at most %.1f dots from today's %s" % [group, place, many, far, str(bad.slice(0, 3)) if not bad.is_empty() else ""])
	for on in [true, false]:
		Baked.BRAWLER_ANEW = on
		var want := "/brawler_anew/" if on else "/heroes/"
		var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/lists.json"))
		var fig := Figure.new("res://assets/monsters", "reflection_5", data)
		_say(not fig.sheets.is_empty() and fig.sheets.all(func(t): return t != null and t.resource_path.contains("reflection_5_anew") == on), "%s, his copy of floor 18" % ("on" if on else "off"))
		for u in [""] + Skins.OF_UNIQUE["brawler"].keys():
			# (truly worn, as in play: the game dresses him by his gear)
			M.loot.level = 20
			M.loot.gear["mainhand"] = null if u == "" else M.loot.unique_piece(u)
			M.loot.derive()
			if u == "":
				h._lay_arts({})
			await M._wait(0.4)
			await RenderingServer.frame_post_draw
			_say(h._sprite.texture.atlas.resource_path.contains(want + ("brawler-0" if u == "" else "brawler-" + str(Skins.OF_UNIQUE["brawler"][u]) + "-")), "%s, in play with %s" % ["on" if on else "off", u if u != "" else "his own wraps"])
			if on:
				M.get_viewport().get_texture().get_image().save_png("%s/wraps_%s.png" % [dir, u if u != "" else "own"])
		M.loot.gear["mainhand"] = null
		M.loot.derive()
		await M._wait(0.3)
		M._inv.toggle()
		for k in 20:
			await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/gear_%s.png" % [dir, "new" if on else "today"])
		M._inv.toggle()
		await M._wait(0.3)
		var cc = M.cards_up("floor1")
		for k in 60:
			await M.get_tree().process_frame
		_say(cc._art["brawler"].sheets[0].resource_path.contains(want) and cc._art["warlock"].sheets[0].resource_path.contains("/heroes/"), "%s, his class card, and nobody else's" % ("on" if on else "off"))
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/card_%s.png" % [dir, "new" if on else "today"])
		M._cards.queue_free()
		M._cards = null
		M.get_tree().paused = false
		await M._wait(0.3)
	print("BRAWLERANEW wholly done, %d wrong" % wrong)


# ---- THE FILM ----
const Talents := preload("res://scripts/talents.gd")


## As a player that far on: his talent points spent (no NEW TALENT over the picture; check_city_stair.gd).
func _seasoned() -> void:
	M.loot.meld_taught = true
	M.loot.points = 0
	for guard in 40:
		if Talents.spent(h.cls, h.talents) >= Talents.points(M.loot.talent_level()):
			break
		for tl in Talents.tree(h.cls)["talents"]:
			var id: String = tl["id"]
			if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				break
	h.talents_changed()


func _film() -> void:
	h.unhurt = true
	M.loot.taught = true
	for part in [["floor1", 15.0], ["floor6", 15.0], [M._arg("bossfloor") if M._arg("bossfloor") != "" else "floor5", 27.0]]:
		# (on the first floor as he begins; then as one with his talents taken, so that his other blows are seen too)
		if part[0] != "floor1":
			M.loot.level = 20
			_seasoned()
		await M.go_to(part[0], "start")
		await M._wait(1.0)
		h.walked = 9999.0
		var boss = null
		for o in M._monsters.list:
			if is_instance_valid(o) and o.boss:
				boss = o
		var end: bool = part[1] > 20.0
		var packs := {}
		for o in M._monsters.list.duplicate():
			if not is_instance_valid(o) or o.boss:
				continue
			var n: int = packs.get(o.pack_id, 0) + 1
			packs[o.pack_id] = n
			if end or n > 5 or bool(o.elite) or bool(o.champion) or not o.words.is_empty() or str(o.kind).contains("golem") or str(o.kind) in ["firepot", "chanter", "unfinished"]:
				M._monsters.list.erase(o)
				o.queue_free()
		print("FILM fight %s, boss %s, %s" % [part[0], str(boss.kind) if boss != null else "-", h._sprite.texture.atlas.resource_path])
		if end and boss != null:
			# (a few steps off, where the ground between them is open all the way)
			for a in 16:
				var way := Vector2.RIGHT.rotated(PI * 0.75 + a * PI / 8.0)
				h.world = boss.world + way * 3.4
				if range(1, 5).all(func(k): var q: Vector2 = boss.world + way * k; return M.map.walkable(floori(q.x), floori(q.y))):
					break
			h.world = M._free_near(h.world)
			h._place()
			h._turn((boss.world - h.world).normalized())
			await _round(part[1], boss)
		else:
			_to_crowd()
			await _round(part[1], null)
	# (and at the last he falls)
	h.unhurt = false
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.list.erase(o)
			o.queue_free()
	var down := 0
	for k in 300:
		if h.alive:
			h.life = minf(h.life, 1.0)
		else:
			down += 1
		if down > 58:
			break
		await M.get_tree().process_frame
	print("BRAWLERANEW film done, felled: %s, his moves in it: %s" % [str(down > 0), str(seen)])


## (the moves he was seen in, and for how many pictures)
var seen := {}


## `secs` of a fight: up to the nearest (or the boss), his taps and holds in turn, a swipe now and then, a step away after a row of blows.
func _round(secs: float, boss) -> void:
	var t := 0.0
	var row := 0
	var next_swipe := 2.6
	var away := 0.0
	var press := 0.0
	var spot: Vector2 = h.world
	var stuck := 0.0
	const PRESSES := ["tap", "tap", "tap", "hold", "tap", "hold", "tap", "hold", "hold", "tap", "tap", "hold", "hold", "hold"]
	while t < secs:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		away -= dt
		press -= dt
		h.life = maxf(h.life, h.max_life * 0.6)
		# (no poison, chill or fire laid over his colours, and never more than two of a boss's raised dead round him: he is what is looked at)
		h.poison_t = 0.0
		h.chill_t = 0.0
		h.burn_t = 0.0
		if boss != null:
			for o in _foes().slice(2):
				M._monsters.list.erase(o)
				o.queue_free()
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.boss:
				o.life = minf(o.life, 90.0)
			elif is_instance_valid(o):
				o.life = maxf(o.life, o.max_life * 0.6)
		if not h.kit.mv.is_empty():
			seen[str(h.kit.mv["id"])] = int(seen.get(str(h.kit.mv["id"]), 0)) + 1
		var foe = boss
		if boss == null:
			var near := _foes()
			stuck = stuck + dt if h.world.distance_to(spot) < 0.25 and h.kit.mv.is_empty() else 0.0
			if stuck == 0.0:
				spot = h.world
			if near.is_empty() or near[0].world.distance_to(h.world) > 9.0 or stuck > 1.0:
				if stuck > 1.0 and not near.is_empty():
					M._monsters.list.erase(near[0])
					near[0].queue_free()
				stuck = 0.0
				# (the next of them come to him from the edge of the picture: no cut)
				var from: Vector2 = Iso.screen_dir_to_world(Vector2(1.0 if row % 2 == 0 else -1.0, 0.35)).normalized() * 7.5
				for k in mini(5, near.size()):
					near[k].world = M._free_near(h.world + from + Vector2(k % 3 - 1, k / 3) * 1.2)
					near[k]._place()
				continue
			foe = near[0]
		if not is_instance_valid(foe) or foe.dead:
			break
		if boss != null:
			stuck = stuck + dt if h.world.distance_to(spot) < 0.1 and h.kit.mv.is_empty() and h.world.distance_to(boss.world) > 2.6 and h.auto_dir != Vector2.ZERO else 0.0
			spot = h.world
			if stuck > 0.6:
				# (something in his way: round it)
				away = 0.6
				stuck = 0.0
		var to: Vector2 = foe.world - h.world
		var far := to.length()
		var scr: Vector2 = Iso.to_screen(to.x, to.y).normalized()
		if t > next_swipe and far < 5.0:
			next_swipe = t + 3.7
			h.auto_dir = Vector2.ZERO
			h.auto_lunge = foe.world if int(t) % 2 == 0 else M._free_near(h.world + Vector2(-to.y, to.x).normalized() * 2.2)
			press = 0.15
		elif away > 0.0:
			h.auto_dir = (-scr + scr.orthogonal() * 0.8).normalized()
		elif far > (2.2 if boss != null else 1.5):
			h.auto_dir = scr
		else:
			h.auto_dir = Vector2.ZERO
			h._turn(to.normalized())
			if press <= 0.0:
				if PRESSES[row % PRESSES.size()] == "tap":
					h.auto_attack = true
				else:
					h.auto_whirl = true
				row += 1
				press = 0.42
				if row % 9 == 0:
					away = 0.7
	h.auto_dir = Vector2.ZERO
