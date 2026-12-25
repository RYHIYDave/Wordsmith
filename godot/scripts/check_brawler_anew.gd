## THE BRAWLER PAINTED ANEW, IN THE RUNNING GAME (--only=brawleranew --cls=brawler --phone=1266x585 --touch=1; baked_hero.gd BRAWLER_ANEW):
##   --place=floor1            on that floor, its nearest monsters round him, the same held moment twice: <dir>/<place>_<moment>_today.png, _new.png (guard, run, hook)
##   --wholly=1                is he new EVERYWHERE with the switch on and today's everywhere with it off, each list as long as today's, each picture there: his own
##                             wraps and the six uniques', dungeon and town, the class card, the figure on the GEAR page, his copy of floor 18. BRAWLERANEW <what>: OK or WRONG
##   --film=1 --brawleranew=1  under Godot's movie writer (tools/brawler_anew_film.sh): floor 2 and floor 6, every punch and kick he has, his jump, his roll, his fall at the end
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
## Row by row, a floor's: the stone that makes the row's third hit (or none), and what is pressed: T a tap, H a hold, S a swipe onto the nearest of them (after
## punches the hammerfist, after kicks the flying knee), D a jump out of the way, R his roll.
const ROWS := {
	"floor2": [["", "TTT"], ["", "HHH"], ["", "R"], ["", "HT"], ["vuppercut", "TTT"], ["", "TTS"], ["vleapkick", "HHH"], ["", "D"], ["", "THT"]],
	"floor6": [["vjumpknee", "HHH"], ["", "TTT"], ["", "R"], ["", "HHS"], ["vuppercut", "TTT"], ["", "D"], ["vleapkick", "HHH"]],
}
## (the moves he was seen in, and for how many pictures)
var seen := {}
var down := 0


func _film() -> void:
	h.unhurt = true
	M.loot.taught = true
	for place in ROWS:
		await M.go_to(place, "start")
		await M._wait(1.0)
		h.walked = 9999.0
		if M.sight != null:
			M.sight.see_all()
		var packs := {}
		for o in M._monsters.list.duplicate():
			if not is_instance_valid(o) or o.boss:
				continue
			var n: int = packs.get(o.pack_id, 0) + 1
			packs[o.pack_id] = n
			if n > 4 or bool(o.elite) or bool(o.champion) or not o.words.is_empty() or str(o.kind).contains("golem") or str(o.kind) in ["firepot", "chanter", "unfinished", "cultist"]:
				M._monsters.list.erase(o)
				o.queue_free()
		print("FILM fight %s, %s" % [place, h._sprite.texture.atlas.resource_path])
		# (on open ground, that nothing of the floor's stands before him; they come to him)
		var finder := Ranger.new()
		finder.M = M
		finder.h = h
		h.world = finder._open_spot(5)
		h._place()
		for row in ROWS[place]:
			h.talents = [] if row[0] == "" else [row[0]]
			await _row(row[1])
	# (and at the last he falls: nobody near him, so that he is seen)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.list.erase(o)
			o.queue_free()
	await M._wait(0.6)
	h.unhurt = false
	h.life = 0.0
	h._fall()
	var fell: bool = not h.alive
	while down < 62:
		down += 1
		await M.get_tree().process_frame
	print("BRAWLERANEW film done, felled: %s, his moves in it: %s" % [str(fell), str(seen)])


func _tick() -> void:
	await M.get_tree().process_frame
	h.life = h.max_life
	# (no poison, chill or fire laid over his colours: he is what is looked at)
	h.poison_t = 0.0
	h.chill_t = 0.0
	h.burn_t = 0.0
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.boss:
			o.life = minf(maxf(o.life, 30.0) if h.kit.r5_n > 0 else o.life, 90.0)
	if not h.kit.mv.is_empty():
		var id := str(h.kit.mv["id"])
		seen[id] = int(seen.get(id, 0)) + 1


## Up to the nearest of them (the next brought to the edge of the picture if none is near); then the row, pressed as a thumb would.
func _row(keys: String) -> void:
	var foe = null
	for k in 150:
		var near := _foes()
		if near.is_empty():
			break
		foe = near[0]
		var to: Vector2 = foe.world - h.world
		# (far off, or something in his way: they come to him)
		if to.length() > 7.0 or k == 36:
			for i in mini(3, near.size()):
				near[i].world = M._free_near(h.world + Iso.screen_dir_to_world(Vector2(1.0, 0.3)).normalized() * (1.6 if k == 36 else 4.0) + Vector2(i % 2, i / 2) * 1.0)
				near[i]._place()
			continue
		if to.length() < 1.45 and h.kit.mv.is_empty():
			break
		h.auto_dir = Iso.to_screen(to.x, to.y).normalized() if to.length() >= 1.45 else Vector2.ZERO
		await _tick()
	h.auto_dir = Vector2.ZERO
	h.kit.r5_n = 0
	for c in keys:
		if is_instance_valid(foe) and not foe.dead:
			h._turn((foe.world - h.world).normalized())
		var way: Vector2 = h.face
		if c == "S" or c == "D" or c == "R":
			# (what was pressed before is played out first)
			for k in 90:
				if h.kit.mv.is_empty() and h.kit.queue.is_empty():
					break
				await _tick()
		match c:
			"T":
				h.auto_attack = true
			"H":
				h.auto_whirl = true
			"S":
				h.auto_lunge = foe.world if is_instance_valid(foe) else h.world + way * 2.5
			"D":
				h.auto_lunge = M._free_near(h.world + Vector2(-way.y, way.x) * 2.2)
			"R":
				h.auto_roll = M._free_near(h.world + Vector2(way.y, -way.x) * 3.0)
		for k in 9:
			await _tick()
	for k in 100:
		if h.kit.mv.is_empty() and h.kit.queue.is_empty() and k > 8:
			break
		await _tick()
	for k in 4:
		await _tick()
