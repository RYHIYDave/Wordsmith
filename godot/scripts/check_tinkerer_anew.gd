## THE TINKERER PAINTED ANEW (heroes/tinkerer_anew.gd), looked at in the running game: --only=tinkereranew --cls=tinkerer --shots=<dir>
##   (nothing more)   the same moment of the running game twice, TODAY and NEW: in a crowd on floor 1 and on floor 6 (tools/tinkerer_anew_sheet.py phone)
##   --wholly=1       every group of hers, her card, her figure on the GEAR page, her Golem's and her machines' files: new with the switch on, today's with it off
##   --film=1         the film, under Godot's movie writer (tools/tinkerer_anew_film.sh): --tinkereranew=1 --tinkturrets=1
extends RefCounted

const Baked := preload("res://scripts/baked_hero.gd")
const Anew := preload("res://scripts/heroes/tinkerer_anew.gd")
const Iso := preload("res://scripts/iso.gd")
const GROUPS := ["tinkerer", "tinkerer-secondwhistle", "tinkerer-stickywrench", "tinkerer-foremanswrench", "tinkerer-borrowedspanner", "tinkerer-rustywrench", "tinkerer-goldplatedwrench"]

var M
var h
var wrong := 0


func say(ok: bool, what: String) -> void:
	if not ok:
		wrong += 1
	print("TINKERERANEW %s: %s" % ["right" if ok else "WRONG", what])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.level = 40
	h.walked = 9999.0
	if M._arg("film") == "1":
		await film(dir)
		return
	if M._arg("wholly") == "1":
		await wholly(dir)
		return
	await phone(dir)


## Held still, pictured as she is today and as she is painted now.
func _both(name: String, dir: String) -> void:
	Engine.time_scale = 0.0
	var was = h.art
	for on in [false, true]:
		Anew.ON = on
		# (his light behind him, as the new heroes are meant to be seen)
		h.HERO_GLOW_BEHIND = on
		h.art = Baked.new("res://assets/heroes", "tinkerer")
		h.arts["dungeon"] = h.art
		h._show()
		for i in 3:
			await M.get_tree().process_frame
		await M._snap("%s/%s_%s.png" % [dir, name, "new" if on else "today"])
	Anew.ON = false
	h.HERO_GLOW_BEHIND = false
	h.art = was
	h.arts["dungeon"] = was
	Engine.time_scale = 1.0


func phone(dir: String) -> void:
	var ring := [Vector2(2.6, -0.9), Vector2(3.4, -2.6), Vector2(1.2, -3.0), Vector2(-0.8, -2.7), Vector2(-2.6, -2.4), Vector2(-3.0, -0.6), Vector2(-2.7, 1.3), Vector2(-1.2, 3.1), Vector2(4.6, 1.0)]
	for fl in [1, 6, 13]:
		await M.go_to("floor%d" % fl, "start")
		await M._wait(1.2)
		if M.sight != null:
			M.sight.see_all()
		var near: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
		near.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
		if near.size() > 0:
			h.world = M._free_near(near[0].world)
		h._turn(Vector2(1, 0) if fl == 1 else Vector2(0.7, 0.7))
		var t := 0.0
		while t < 6.0:
			for i in near.size():
				if is_instance_valid(near[i]):
					near[i].state = "sleep"
					near[i].world = M._free_near(h.world + ring[i] * 1.2) if i < 9 else h.world + Vector2(60, 60)
					var d: Vector2 = near[i].world - h.world
					if absf(d.x - d.y) < 1.9 and absf(d.x + d.y) < 5.0:
						near[i].world = h.world + Vector2(60, 60)
					near[i]._place()
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _both("floor%d_stand" % fl, dir)
	print("TINKERERANEW pictures done")


## With --tinkereranew=1: every group of hers read from her new files, each list as long as today's and every picture there; her card, her figure on the
## GEAR page; with it off, today's own files. Then her Golem's and her machines' files.
func wholly(dir: String) -> void:
	var on: bool = Anew.ON
	for g in GROUPS + ["cards"]:
		var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/%s.json" % g))
		var places := {}
		for k in data["keys"]:
			if k["cls"] == "tinkerer":
				places[k["place"]] = true
		for place in places:
			Anew.ON = false
			var was := Baked.new("res://assets/heroes", g, place, "tinkerer")
			Anew.ON = true
			var now := Baked.new("res://assets/heroes", g, place, "tinkerer")
			var lists := 0
			var bad := 0
			var pics := 0
			for side in was.sides():
				for l in was._lists[side].size():
					if was.count(side, l) != now.count(side, l):
						bad += 1
					if was.count(side, l) > 0:
						lists += 1
					for i in now.count(side, l):
						var f := now.frame(side, l, i)
						pics += 1
						if f["tex"].region.size.x < 4.0 or f["tex"].atlas == null:
							bad += 1
			var path: String = now.sheets[0].resource_path
			say(bad == 0 and _png(path).begins_with(Anew.DIR) and _png(was.sheets[0].resource_path).begins_with("res://assets/heroes/"), "%s %s: %d lists, %d pictures, %d not as long or not there; %s" % [g, place, lists, pics, bad, path])
	Anew.ON = on
	# (where she wears it: on the floor, with a unique wrench, and on the GEAR page)
	await M.go_to("floor1", "start")
	await M._wait(0.6)
	var want := Anew.DIR if on else "res://assets/heroes/"
	say(_png(h.art.sheets[0].resource_path).begins_with(want), "in the dungeon: " + h.art.sheets[0].resource_path)
	# (her Golem is today's, switch on or off: tinkerer_anew.gd GOLEM)
	say(Anew.file("golem_wheel.json") == "res://assets/heroes/golem_wheel.json", "her Golem is today's")
	for f in ["tinkerer_fx.json"]:
		say(FileAccess.file_exists(Anew.file(f)) or ResourceLoader.exists(Anew.file(f)), "her %s: %s" % [f, Anew.file(f)])
	var tag := "new" if on else "today"
	await M._snap("%s/wholly_%s.png" % [dir, tag])
	var Sk := preload("res://scripts/skins.gd")
	for u in Sk.OF_UNIQUE["tinkerer"].keys():
		M.loot.gear["mainhand"] = M.loot.unique_piece(u)
		M.loot.derive()
		await M._wait(0.3)
		say(_png(h.art.sheets[0].resource_path).begins_with(want) and str(h.skin) != "", "in her hands %s: %s" % [u, h.art.sheets[0].resource_path])
	M.loot.gear["mainhand"] = null
	M.loot.derive()
	M._inv.toggle()
	await M._wait(0.8)
	await M._snap("%s/doll_%s.png" % [dir, tag])
	M._inv.toggle()
	M.cards_up(M.place)
	await M._wait(0.8)
	await M._snap("%s/card_%s.png" % [dir, tag])
	print("TINKERERANEW wholly done, %d wrong" % wrong)


## THE FILM: she plays a dark floor and a light one with her three turrets, one kind a fight, then a boss with the third.
func film(_dir: String) -> void:
	h.HERO_GLOW_BEHIND = true
	for one in [["floor2", "bombs", 11.0], ["floor2", "energy", 11.0], ["floor6", "flames", 15.0]]:
		if M.place != one[0]:
			await M.go_to(one[0], "start")
			await M._wait(1.4)
			_thin()
		h.walked = 9999.0
		_turret(one[1])
		_to_crowd()
		await M._wait(0.4)
		print("FILM fight ", one[0], " ", h.kit.ammo())
		await _fight(one[2], false)
	_turret("energy")
	for o in M._monsters.list:
		if is_instance_valid(o) and o.boss and not o.dead:
			h.world = M._free_near(o.world + Vector2(3.5, 3.5))
			h._place()
			print("FILM boss ", o.kind)
			await _fight(20.0, true)
			break
	print("TINKERERANEW film done")


## Which turret her tap throws (her tree's pick), the old ones gone.
func _turret(kind: String) -> void:
	if not h.talents.has("contraptions"):
		h.talents.append("contraptions")
	h.picks["contraptions"] = kind
	h.kit.contraptions.clear()


func _thin() -> void:
	var packs := {}
	for o in M._monsters.list.duplicate():
		if not is_instance_valid(o) or o.boss:
			continue
		var n: int = packs.get(o.pack_id, 0) + 1
		packs[o.pack_id] = n
		if n > 5 or bool(o.elite) or bool(o.champion) or str(o.kind) in ["qgolem", "firepot", "minifm", "chanter", "cultist", "priest"]:
			M._monsters.list.erase(o)
			o.queue_free()


func _foe(boss: bool):
	var best = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and bool(o.boss) == boss and (best == null or o.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = o
	return best


func _to_crowd() -> bool:
	var best := []
	for o in M._monsters.list:
		if not is_instance_valid(o) or o.dead or o.boss:
			continue
		var by: Array = M._monsters.list.filter(func(q): return is_instance_valid(q) and not q.dead and not q.boss and q.world.distance_to(o.world) < 4.0)
		if by.size() > best.size():
			best = by
	if best.is_empty():
		return false
	var c := Vector2.ZERO
	for o in best:
		c += o.world / best.size()
	# (on open ground some way off, nothing of the floor's within two tiles: she is to be seen)
	var at: Vector2 = M._free_near(c + Iso.screen_dir_to_world(Vector2(-1, -0.6)).normalized() * 5.0)
	for k in 72:
		var p: Vector2 = c + Iso.screen_dir_to_world(Vector2.UP.rotated((k % 12 - 6) * PI / 6.0)).normalized() * (5.0 + 0.6 * (k / 12))
		var open := true
		for d in [Vector2.ZERO, Vector2(2, 0), Vector2(-2, 0), Vector2(0, 2), Vector2(0, -2), Vector2(1, 1), Vector2(-1, -1)]:
			if not M.map.walkable(floori(p.x + d.x), floori(p.y + d.y)):
				open = false
		if open and not M._monsters.map.props.any(func(pr): return p.distance_to(Vector2(float(pr["x"]), float(pr["y"]))) < 2.4):
			at = p
			break
	h.world = at
	h._place()
	h.face = (c - h.world).normalized()
	return true


func _fight(secs: float, boss: bool) -> void:
	var t := 0.0
	# (no Golem: he is to be made again)
	var next := {"leap": 5.0, "roll": 8.0}
	var side := 1.0
	var way := Vector2.ZERO
	var turn := 0.0
	while t < secs:
		var dt: float = M.get_process_delta_time()
		t += dt
		turn -= dt
		h.life = h.max_life
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.boss:
				o.life = minf(o.life, 16.0)
				o.speed = minf(o.speed, 1.1)
		var foe = _foe(boss)
		if foe == null or (not boss and foe.world.distance_to(h.world) > 11.0):
			h.auto_dir = Vector2.ZERO
			if boss or not _to_crowd():
				break
			await M._wait(0.3)
			t += 0.3
			continue
		var to: Vector2 = foe.world - h.world
		var near: float = to.length()
		var scr: Vector2 = Iso.to_screen(to.x, to.y).normalized()
		if turn <= 0.0:
			turn = 0.8
			side = -side
			way = (-scr * 0.9 + scr.orthogonal() * side * 0.45).normalized() if near < 4.8 else (scr.orthogonal() * side if fmod(t, 4.0) < 2.0 else (scr if near > 7.0 else Vector2.ZERO))
			var ahead: Vector2 = h.world + Iso.screen_dir_to_world(way).normalized() * 1.5
			if way != Vector2.ZERO and not M.map.walkable(floori(ahead.x), floori(ahead.y)):
				way = -way
		h.auto_dir = way
		if t > next["leap"]:
			next["leap"] = t + 7.0
			h.auto_lunge = M._free_near(h.world - to.normalized() * 4.0 + to.orthogonal().normalized() * side)
		elif t > next["roll"]:
			next["roll"] = t + 7.5
			h.auto_roll = M._free_near(h.world + Iso.screen_dir_to_world(scr.orthogonal() * side).normalized() * 3.0)
		else:
			h.auto_attack = fmod(t, 3.0) < 1.6
		await M.get_tree().process_frame
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false


## (a packed sheet, ink.gd, by the name of the PNG it was made from)
static func _png(p: String) -> String:
	return p.replace("res://assets/ink/", "res://assets/")
