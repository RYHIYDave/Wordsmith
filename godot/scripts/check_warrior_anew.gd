## THE WARRIOR PAINTED ANEW, BESIDE TODAY'S, IN THE RUNNING GAME (--only=warrioranew --cls=warrior --place=floor1 --phone=1266x585
## --touch=1; main.gd's shot mode sends it here): in an open place of the floor, its nearest monsters stood round him; the game is held
## still and the same moment is taken twice, today's pictures of him and the new ones (warrior_anew.gd).
##   <dir>/<place>_<moment>_today.png, ..._new.png      moments: guard, run, strike
##   `--wholly=1`: is he new EVERYWHERE with the switch on and today's everywhere with it off: every weapon of his in a dungeon and in town, his scarf,
## the figure on the GEAR page, his class card, his thrown axe, his reflections. WARRIORANEW <what>: OK or WRONG; <dir>/gear_new.png, card_new.png
##   `--film=1` (under Godot's movie writer: tools/warrior_anew_film.sh): him new in a fight on floor 6 with his great sword, one moment of it held
## still, today beside new, then a fight on floor 8 with his axe and with his hammer. He is played by this script through the game's own moves; nobody
## fells him, and the monsters have few lives, so that the fight moves on.
extends RefCounted

const Ranger := preload("res://scripts/check_ranger_run.gd")
const Anew := preload("res://scripts/warrior_anew.gd")
const Hero := preload("res://scripts/hero.gd")
## (none close below him on the screen: a golem there would stand before him)
const RING := [Vector2(3.0, -1.6), Vector2(-1.4, 3.2), Vector2(-3.0, -1.4), Vector2(4.4, 3.4), Vector2(-0.2, -3.4), Vector2(-3.6, 1.4), Vector2(4.8, 0.4), Vector2(1.0, 4.9)]


const Iso := preload("res://scripts/iso.gd")
const Skins := preload("res://scripts/skins.gd")
const Figure := preload("res://scripts/baked_figure.gd")
var M
var h
var wrong := 0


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
			Anew.ON = anew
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
	Anew.ON = false


func _say(ok: bool, what: String) -> void:
	if not ok:
		wrong += 1
	print("WARRIORANEW %s: %s" % ["OK" if ok else "WRONG", what])


func _wholly(dir: String) -> void:
	h.unhurt = true
	M.loot.taught = true
	await M._wait(1.0)
	var talents := {"": [], "axe": ["battleaxe"], "hammer": ["warhammer"]}
	for on in [true, false]:
		Anew.ON = on
		var is_new := func(path: String) -> bool: return path.get_file().contains("-anew-") or path.get_file().contains("_anew-")
		for arm in talents:
			h.talents = talents[arm]
			h.arm()
			var ids: Array = [""] + Skins.WARRIOR_KIND.keys().filter(func(u): return Skins.WARRIOR_KIND[u] == arm)
			for u in ids:
				h.skin = "-"
				h._held = null if u == "" else {"rarity": 3, "unique": u}
				h._lay_arts(Skins.worn("warrior", h._held, h.arms()))
				var bad: Array = []
				for place in ["dungeon", "town"]:
					for tex in h.arts[place].sheets:
						if is_new.call(tex.resource_path) != on:
							bad.append(tex.resource_path)
				h._show()
				if is_new.call(h._sprite.texture.atlas.resource_path) != on:
					bad.append("the picture shown")
				if h.tails.defs["w-scarf-a"].has("cloth") != on:
					bad.append("his scarf")
				_say(bad.is_empty(), "%s, %s%s: his pictures in a dungeon and in town, and his scarf%s" % ["on" if on else "off", arm if arm != "" else "sword", " " + u if u != "" else "", "" if bad.is_empty() else " " + str(bad)])
		for f in ["reflection", "reflection_6", "reflection_7"]:
			var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/lists.json"))
			var fig := Figure.new("res://assets/monsters", f, data)
			_say(not fig.sheets.is_empty() and fig.sheets.all(func(t): return is_new.call(t.resource_path) == on), "%s, %s" % ["on" if on else "off", f])
		var look = load("res://scripts/heroes/warrior_arms_look.gd").new()
		look.kit = null
		M.add_child(look)
		_say(is_new.call(look._sheet.resource_path) == on and look._pics.has("fly:0") and look._pics.has("glint:0"), "%s, his thrown axe" % ["on" if on else "off"])
		look.queue_free()
		h.talents = []
		h._held = null
		h.arm()
		h._lay_arts({})
		M._inv._doll_tails = null
		M._inv.toggle()
		for k in 20:
			await M.get_tree().process_frame
		_say(M._inv._doll_tails != null and M._inv._doll_tails.defs["w-scarf-a"].has("cloth") == on, "%s, the figure on the GEAR page, his scarf" % ["on" if on else "off"])
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/gear_%s.png" % [dir, "new" if on else "today"])
		M._inv.toggle()
		await M._wait(0.3)
		var cc = M.cards_up("floor1")
		for k in 60:
			await M.get_tree().process_frame
		_say(is_new.call(cc._art["warrior"].sheets[0].resource_path) == on and cc._fig["warrior"]["tails"].defs["w-scarf-a"].has("cloth") == on and not is_new.call(cc._art["mage"].sheets[0].resource_path), "%s, his class card (and nobody else's)" % ["on" if on else "off"])
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/card_%s.png" % [dir, "new" if on else "today"])
		M._cards.queue_free()
		M._cards = null
		M.get_tree().paused = false
		await M._wait(0.3)
	print("WARRIORANEW wholly done, %d wrong" % wrong)


# ---- THE FILM ----
func _film() -> void:
	h.unhurt = true
	M.loot.taught = true
	for part in [["floor6", [["", 17.0]]], ["floor8", [["battleaxe", 11.0], ["warhammer", 11.0]]]]:
		M.go_to(part[0], "start")
		await M._wait(2.0)
		h.walked = 9999.0
		if M.sight != null:
			M.sight.see_all()
		# (a fight in which he is seen: the great golems, the named and their men, the burning pots and
		# the chanters' pillars away, and of every pack no more than three: more stand over him)
		var packs := {}
		for o in M._monsters.list.duplicate():
			if not is_instance_valid(o) or o.boss:
				continue
			var n: int = packs.get(o.pack_id, 0) + 1
			packs[o.pack_id] = n
			if n > 3 or bool(o.elite) or bool(o.champion) or not o.words.is_empty() or str(o.kind).contains("golem") or str(o.kind) in ["firepot", "chanter", "unfinished"]:
				M._monsters.list.erase(o)
				o.queue_free()
		var kinds := {}
		for o in M._monsters.list:
			if is_instance_valid(o):
				kinds[o.kind] = int(kinds.get(o.kind, 0)) + 1
		print("FILM %s: %s" % [part[0], str(kinds)])
		for w in part[1]:
			h.talents = [w[0]] if w[0] != "" else ["gswhirlwind"]
			h.arm()
			_to_crowd()
			await M._wait(0.4)
			print("FILM fight %s %s, %s" % [part[0], w[0], h._sprite.texture.atlas.resource_path.get_file()])
			await _fight(w[1])
		if part[0] == "floor6":
			await _beside()
	print("WARRIORANEW film done")


func _foes() -> Array:
	var out: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead and not o.boss)
	out.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
	return out


## Down a few steps off the biggest crowd that is left.
func _to_crowd() -> void:
	var all := _foes()
	var best: Array = []
	for m in all:
		var near: Array = all.filter(func(o): return o.world.distance_to(m.world) < 4.5)
		if near.size() > best.size():
			best = near
	if best.is_empty():
		return
	var c := Vector2.ZERO
	for m in best:
		c += m.world / best.size()
	h.world = M._free_near(c + Iso.screen_dir_to_world(Vector2(-1, 0.15)).normalized() * 3.6)
	h._place()
	h._turn((c - h.world).normalized())


func _fight(secs: float) -> void:
	var t := 0.0
	var next := {"hold": 1.6, "leap": 3.6, "roll": 5.6}
	var hold := 0.0
	var away := 0.0
	var spot: Vector2 = h.world
	var stuck := 0.0
	while t < secs:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		hold -= dt
		away -= dt
		h.life = maxf(h.life, h.max_life * 0.5)
		h.auto_whirl = hold > 0.0
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.boss:
				o.life = minf(o.life, 26.0)
		var near := _foes()
		# (a wall between them, or one that cannot be come to: on to others)
		stuck = stuck + dt if h.world.distance_to(spot) < 0.25 and h._act == "" else 0.0
		if stuck == 0.0:
			spot = h.world
		if stuck > 0.7 and not near.is_empty():
			M._monsters.list.erase(near[0])
			near[0].queue_free()
			near = []
			stuck = 0.0
		if near.is_empty() or near[0].world.distance_to(h.world) > 9.0:
			h.auto_dir = Vector2.ZERO
			h.auto_whirl = false
			_to_crowd()
			await M._wait(0.25)
			t += 0.25
			continue
		var to: Vector2 = near[0].world - h.world
		var far := to.length()
		var scr: Vector2 = Iso.to_screen(to.x, to.y).normalized()
		if hold > 0.0:
			h.auto_dir = scr if far > 0.8 else Vector2.ZERO
		elif t > next["hold"] and far < 2.2:
			next["hold"] = t + 4.6
			hold = 1.3
		elif t > next["leap"] and far > 2.0 and far < 6.0:
			next["leap"] = t + 4.2
			h.auto_dir = Vector2.ZERO
			h.auto_lunge = near[0].world
		elif t > next["roll"]:
			next["roll"] = t + 5.0
			away = 0.55
			h.auto_roll = M._free_near(h.world - to.normalized() * 2.5 + Vector2(-to.y, to.x).normalized())
		elif away > 0.0:
			h.auto_dir = -scr
		elif far > 1.35:
			h.auto_dir = scr
		else:
			h.auto_dir = Vector2.ZERO
			h._turn(to.normalized())
			h.auto_attack = true
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO


## One moment held still: as he is drawn today at the left, painted anew at the right, three times as big, four and a half seconds.
func _beside() -> void:
	# (his strike, seen from in front, the blade drawn back, nothing flashing over him)
	var S: Array = Hero.BakedHero.SIDES
	# (one of them left, down and to the right of him, that nobody stands before him)
	_to_crowd()
	var one = _foes()[0]
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o != one and not o.boss:
			M._monsters.list.erase(o)
			o.queue_free()
	for k in 60:
		await M.get_tree().process_frame
		one.life = one.max_life
	for k in 240:
		await M.get_tree().process_frame
		h.life = h.max_life
		one.life = one.max_life
		var near := _foes()
		if near.is_empty() or near[0].world.distance_to(h.world) > 1.6:
			if not near.is_empty():
				h.world = M._free_near(near[0].world + Iso.screen_dir_to_world(Vector2(-1, -0.55)).normalized() * 1.5)
				h._place()
		if not near.is_empty():
			h._turn((near[0].world - h.world).normalized())
		if S[h._side] in ["front", "frontL", "side", "toward"] and h._list == Hero.BakedHero.ATTACK and h._t * 30.0 >= 4.0 and h._t * 30.0 < 8.0:
			break
		h.auto_attack = true
	M.get_tree().paused = true
	var size: Vector2 = M.get_viewport().get_visible_rect().size
	var got: Array = []
	for on in [false, true]:
		Anew.ON = on
		h._lay_arts({})
		h._show()
		for k in 2:
			await RenderingServer.frame_post_draw
		got.append(M.get_viewport().get_texture().get_image())
	var layer := CanvasLayer.new()
	layer.layer = 120
	layer.process_mode = Node.PROCESS_MODE_ALWAYS
	M.add_child(layer)
	var at: Vector2 = h.get_global_transform_with_canvas().origin
	var real := Vector2(got[0].get_size())
	var px := real.x / size.x
	for i in 2:
		var w := int(real.x / 6.0)
		var hh := int(real.y / 3.0)
		var from := Vector2i(int(at.x * px - w / 2.0), int(at.y * px - hh * 0.72)).clamp(Vector2i.ZERO, Vector2i(real) - Vector2i(w, hh))
		var r := TextureRect.new()
		r.texture = ImageTexture.create_from_image(got[i].get_region(Rect2i(from, Vector2i(w, hh))))
		r.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		r.position = Vector2(size.x / 2.0 * i, 0)
		r.size = Vector2(size.x / 2.0 - (2.0 if i == 0 else 0.0), size.y)
		layer.add_child(r)
		var l := Label.new()
		l.text = ["TODAY", "NEW"][i]
		l.position = Vector2(size.x / 2.0 * i + 18.0, 10.0)
		l.add_theme_font_size_override("font_size", int(size.y / 14.0))
		l.add_theme_color_override("font_outline_color", Color("#0e0c24"))
		l.add_theme_constant_override("outline_size", 8)
		layer.add_child(l)
	print("FILM beside (%s, picture %d)" % [S[h._side], int(h._t * 30.0)])
	for k in 135:
		await M.get_tree().process_frame
	layer.queue_free()
	M.get_tree().paused = false
