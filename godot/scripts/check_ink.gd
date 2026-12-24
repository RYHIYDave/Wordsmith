## THE FIGURES' PICTURES AT A BYTE A DOT, HELD AGAINST THE SAME OUT OF THEIR PNGS (ink.gd; tools/pack_pictures.py first).
##   --only=inksame --picturelists=1 --shots=<dir>    the running game stood still (time_scale 0) at one moment after another, the whole
##       screen taken with the packed pictures, with the PNGs, and with the packed ones again: the first two must be the same to the last
##       byte (the third says whether the game itself stood still: where it did not, the moment proves nothing and is said so).
##       WS_INK="boss hero relief gear cards" its parts; WS_INK_BOSS="moth 20" the boss and his floor; WS_INK_HERO the hero.
##   --only=inkfigures --picturelists=1               every figure with packed sheets, WS_INK_EACH (6) frames spread over it, drawn both ways
##       under six tints and scales. WS_INK_PART="0/4": the first quarter of them.
##   --only=inkcost --picturelists=0|1                the time a floor and its boss take to come in, and a frame's, WS_INK_BOSS.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")

var M
var h
var dir := ""
var right := 0
var wrong := 0
var unsure := 0
var _n := 0


func _wait(n: int) -> void:
	for i in n:
		await M.get_tree().process_frame


func _shot() -> Image:
	await _wait(3)
	await RenderingServer.frame_post_draw
	return M.get_viewport().get_texture().get_image()


static func differ(a: Image, b: Image) -> Array:
	var x := a.get_data()
	var y := b.get_data()
	if x == y:
		return [0, 0]
	if x.size() != y.size():
		return [x.size(), 255]
	var n := 0
	var most := 0
	for i in x.size():
		if x[i] != y[i]:
			n += 1
			most = maxi(most, absi(x[i] - y[i]))
	return [n, most]


## What moves by the clock on the wall or by chance, whatever the game's time does, taken out of the picture: the rings of the monsters'
## words, the camera's shake, the motes; and chance begun again from one place.
func _still() -> void:
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.words = []
			m.carries = []
	h._kick = 0.0
	h._shake = 0.0
	M._monsters.fx.pn = 0
	# (a blow's hold, which would set the game's time going again as it ends)
	M._monsters.fx.freeze = 0.0
	M._monsters.fx._held = false
	Engine.time_scale = 0.0
	# (the gold ring under the one he aims at)
	for n in M.find_children("*", "", true, false):
		if n.get_script() != null and n.get_script().resource_path == "res://scripts/touch.gd":
			n.lock = null
			n.visible = false
	seed(11)


## `swap(packed)` puts the one or the other on; `on` / `off` bring a state about and end it.
func _same(name: String, swap: Callable, on := Callable(), off := Callable(), tries := 4) -> void:
	var pics: Array = []
	for packed in [true, false, true]:
		await swap.call(packed)
		_still()
		if on.is_valid():
			on.call()
		# (what a state throws up as it begins, by chance)
		await _wait(2)
		M._monsters.fx.pn = 0
		pics.append(await _shot())
		if off.is_valid():
			off.call()
			await _wait(1)
	var d := differ(pics[0], pics[1])
	var c := differ(pics[0], pics[2])
	var ok: bool = d[0] == 0
	var still: bool = c[0] == 0
	if ok:
		right += 1
	elif still:
		wrong += 1
	elif tries > 1:
		# (something of the place itself moved: once more)
		await _same(name, swap, on, off, tries - 1)
		return
	else:
		unsure += 1
	if not ok:
		pics[0].save_png("%s/%02d_packed.png" % [dir, _n])
		pics[1].save_png("%s/%02d_png.png" % [dir, _n])
	elif _n % 4 == 0:
		pics[0].save_png("%s/%02d_same.png" % [dir, _n])
	print("INKSAME %02d %s: %s (packed to PNG: %d bytes differ, most %d; packed to packed: %d)" % [_n, name, "same" if ok else ("DIFFERENT" if still else "not still"), d[0], d[1], c[0]])
	_n += 1


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	seed(7)
	var parts := (OS.get_environment("WS_INK") if OS.has_environment("WS_INK") else "boss hero relief gear cards").split(" ", false)
	for p in parts:
		await call("_" + p)
		Engine.time_scale = 1.0
	print("INKSAME: right %d / wrong %d / not still %d" % [right, wrong, unsure])


func _heroes(cls: String) -> Callable:
	var two := {}
	for packed in [true, false]:
		Ink.PICTURE_LISTS = packed
		var a := {}
		for k in h.arts:
			a[k] = BakedHero.new("res://assets/heroes", cls, k)
		two[packed] = a
	Ink.PICTURE_LISTS = true
	if not Ink.listed(two[true].values()[0].sheets[0]) or Ink.listed(two[false].values()[0].sheets[0]):
		push_error("INKSAME: the hero's two are not one packed and one not")
		wrong += 1
	for k in two[true]:
		_break(two[true][k].sheets[0])
	return func(packed: bool) -> void:
		var key = h.arts.find_key(h.art)
		h.arts = two[packed]
		h.art = two[packed][key]


## (WS_INK_BREAK=1: the check's own check: every colour of a packed list one step off in its red, which it must see)
static func _break(tex: Texture2D) -> void:
	if tex == null or OS.get_environment("WS_INK_BREAK") != "1":
		return
	var l: ImageTexture = Ink.sheet_of(tex).get_meta(&"ink_list")
	if l.has_meta(&"broken"):
		return
	l.set_meta(&"broken", true)
	var img := l.get_image()
	for x in img.get_width():
		var c := img.get_pixel(x, 0)
		img.set_pixel(x, 0, Color8(c.r8 + 1 if c.r8 < 255 else 254, c.g8, c.b8, c.a8))
	l.update(img)


## The effects' sheets (perils.gd), packed and not: swapped with the rest. (`_had`: each taken in once, and kept for the place.)
var _had := {}


func _effects() -> Callable:
	var P := preload("res://scripts/perils.gd")
	var two := {true: [], false: []}
	for packed in two:
		Ink.PICTURE_LISTS = packed
		for i in P._fx_sheets.size():
			var at := Ink.path(P.FX_DIR + str(P._fx["sheets"][i]))
			if P._fx_sheets[i] != null and not _had.has(at):
				_had[at] = load(at)
			two[packed].append(_had.get(at))
	Ink.PICTURE_LISTS = true
	return func(packed: bool) -> void:
		for i in P._fx_sheets.size():
			if P._fx_sheets[i] != null:
				P._fx_sheets[i] = two[packed][i] if two[packed][i] != null else P._fx_sheets[i]


class _Films extends Node2D:
	var perils
	var some: Array = []

	func _draw() -> void:
		for i in some.size():
			var e: Array = some[i]
			perils._film_pic(self, e[0], e[1], e[2], Vector2(160 + (i % 6) * 190, 200 + (i / 6) * 180), i % 2 == 1)


## Every film of the effects, three pictures of each of its layers, eighteen on a screen, on a canvas like the floor's and on one that adds.
func _films() -> void:
	var P := preload("res://scripts/perils.gd")
	await _wait(20)
	var all: Array = []
	for name in P._fx["films"]:
		for layer in P._fx["films"][name]["layers"]:
			var L: Array = P._fx["films"][name]["layers"][layer]
			for k in [0.2, 0.5, 0.8]:
				var i := int(L.size() * k)
				if i < L.size() and int(L[i]) >= 0:
					all.append([name, layer, i])
	var part := (OS.get_environment("WS_INK_PART") if OS.has_environment("WS_INK_PART") else "0/1").split("/")
	var layer := CanvasLayer.new()
	layer.layer = 100
	M.add_child(layer)
	var back := ColorRect.new()
	back.color = Color(0.2, 0.25, 0.3)
	back.size = Vector2(4000, 4000)
	layer.add_child(back)
	var on: Array = []
	for added in [false, true]:
		var n := _Films.new()
		n.perils = M._monsters.perils
		if added:
			n.material = preload("res://scripts/figure_glow.gd").added()
		layer.add_child(n)
		on.append(n)
	Engine.time_scale = 0.0
	print("INKSAME: %d pictures of %d films" % [all.size(), P._fx["films"].size()])
	var at := 0
	while at * 18 < all.size():
		if at % int(part[1]) == int(part[0]):
			var some := all.slice(at * 18, at * 18 + 18)
			for e in some:
				P._sheet(int(P._fx["pics"][int(P._fx["films"][e[0]]["layers"][e[1]][e[2]])][0]))
			for n in on:
				n.visible = n == on[(at / int(part[1])) % 2]
				n.some = some
			await _same("films %s to %s%s" % [some[0][0], some[-1][0], ", added" if on[1].visible else ""], _effects(), func(): on.map(func(n): n.queue_redraw()))
			# (let go of, as a phone would not hold them all)
			for i in P._fx_sheets.size():
				P._fx_sheets[i] = null
			_had.clear()
		at += 1
	layer.queue_free()


## The boss and the hero, on his floor: his states one by one, then moments of the fight as it comes.
func _boss() -> void:
	for one in (OS.get_environment("WS_INK_BOSS") if OS.has_environment("WS_INK_BOSS") else "moth:20").split(" ", false):
		await _one_boss(one.get_slice(":", 0), one.get_slice(":", 1))
		_had.clear()
		Engine.time_scale = 1.0


func _one_boss(kind: String, floor_n: String) -> void:
	await M.go_to(floor_n if floor_n == "final" else "floor" + floor_n, "down")
	await _wait(20)
	var b = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == kind:
			b = m
	if b == null:
		print("INKSAME: no %s on floor %s" % [kind, floor_n])
		wrong += 1
		return
	h.world = M._free_near(b.world + b.face * 3.0)
	b.wake_up()
	await _wait(150)
	if not is_instance_valid(b):
		print("INKSAME: %s gone before the check began" % kind)
		wrong += 1
		return
	var fig: String = b.art.name
	# (whoever stands near, by the figure he wears: packed and not)
	var arts := {true: {}, false: {}}
	var art_of := func(m, packed: bool):
		var n: String = m.art.name
		if not arts[packed].has(n):
			Ink.PICTURE_LISTS = packed
			arts[packed][n] = BakedFigure.new(M._monsters._figures_dir, n, M._monsters._info)
			Ink.PICTURE_LISTS = true
		return arts[packed][n]
	var hs := _heroes(h.cls)
	var swap := func(packed: bool) -> void:
		for m in M._monsters.list:
			if is_instance_valid(m) and m.art != null and m.world.distance_to(h.world) < 16.0 and M._monsters._info.has(m.art.name) and m.art.count(0, "idle") > 0:
				m.art = art_of.call(m, packed)
		hs.call(packed)
		_effects().call(packed)
		if packed:
			await _wait(2)
			for u in Ink.unread(M.get_tree().root):
				print("INKSAME %s: UNREAD %s" % [fig, u])
				wrong += 1
	Engine.time_scale = 0.0
	await _same(fig + " as he stands", swap)
	for s in [["_flash", 0.1, "struck white"], ["chill_t", 2.0, "chilled"], ["burn_t", 2.0, "burning"], ["poison_t", 2.0, "poisoned"], ["frozen_t", 2.0, "frozen"], ["stagger_t", 1.0, "staggered"], ["stun_t", 1.0, "stunned"]]:
		var was = b.get(s[0])
		await _same("%s %s" % [fig, s[2]], swap, func(): b.set(s[0], s[1]), func(): b.set(s[0], was))
	var st = b.state
	await _same(fig + " coming up out of the floor", swap, func():
		b._arrive = {"age": 0.7, "rise": 1.4, "opened": true}
		b.state = "rise", func():
		b._arrive = {}
		b.state = st)
	var w7 = M._monsters.fx.w7
	var act := {"x": b.world.x, "y": b.world.y, "ids": [b.id], "dx": 1.0, "dy": 0.0, "dur": 0.95, "seed": 5}
	await _same(fig + " tinted by a word (Culling at his neck)", swap, func(): w7.play("culling", "front", act), func(): w7.acts = [])
	await _same(fig + " cut in two by it", swap, func(): w7._pics_cull(w7.play("culling", "front", act.merged({"t": 0.8})), b), func():
		w7.acts = []
		for c in w7._cuts.values():
			if c["node"] != null:
				c["node"].queue_free()
		w7._cuts = {}
		b._sprite.visible = true)
	for k in (int(OS.get_environment("WS_INK_MOMENTS")) if OS.has_environment("WS_INK_MOMENTS") else 14):
		Engine.time_scale = 1.0
		h.life = h.max_life
		b.life = maxf(b.life, b.max_life * (1.0 - 0.05 * k))
		if k % 3 == 1:
			h.world = M._free_near(b.world + Vector2(2.5, 0).rotated(k * 1.1))
		await _wait(23)
		Engine.time_scale = 0.0
		if not is_instance_valid(b):
			break
		await _same("%s in his fight: %s, picture %d, facing %s" % [fig, b._list, int(b._anim_t * b.art.fps(b._list)) if b.art.has(b._list) else -1, b.face.snapped(Vector2(0.1, 0.1))], swap)


## The hero on a quiet floor: his words, his warp, his roll, his blows.
func _hero() -> void:
	await M.go_to("floor2", "start")
	await _wait(60)
	var cls: String = OS.get_environment("WS_INK_HERO") if OS.has_environment("WS_INK_HERO") else h.cls
	var swap := _heroes(cls)
	Engine.time_scale = 0.0
	await _same(cls + " standing", swap)
	for s in [["_flash", 0.1, "struck"], ["chill_t", 2.0, "chilled"], ["poison_t", 2.0, "poisoned"], ["frozen_t", 2.0, "frozen"]]:
		var was = h.get(s[0])
		await _same("%s %s" % [cls, s[2]], swap, func(): h.set(s[0], s[1]), func(): h.set(s[0], was))
	var at0 = h._arrive_t
	var for0 = h._arrive_for
	await _same(cls + " warping in", swap, func():
		h._arrive_for = 0.5
		h._arrive_t = 0.2
		h._phased.queue_redraw(), func():
		h._arrive_t = at0
		h._arrive_for = for0
		h._phased.queue_redraw())
	await _same(cls + " warping out, what he was left behind", swap, func():
		h._show()
		h.warp_out()
		h._was["t"] = 0.05
		h._ghost.queue_redraw(), func():
		h._was = {}
		h._ghost.queue_redraw())
	var F = M._monsters.fx.figures
	await _same(cls + "'s after-image, of Swiftness", swap, func():
		h._show()
		F.afterimage(h, Color("#7ce07c"), 0.6, 0.45)
		F.ghosts[-1]["node"].position.x += 40.0, func(): F.clear())
	if h.roll == null:
		h.roll = h.Roll.new(h)
	if h.roll != null:
		await _same(cls + "'s roll, his ghosts behind him", swap, func():
			h.roll.make_fx()
			var was: Vector2 = h.world
			for k in 3:
				h._sprite.texture = h.art.frame(k, 2, k * 3)["tex"]
				h.world = was + Vector2(0.7, 0.2) * (k + 1)
				h.roll._keep_ghost()
			h.world = was
			h._show()
			h.roll.fx.queue_redraw(), func():
			h.roll.ghosts = []
			h.roll.fx.queue_redraw())
	for side in 8:
		var list: int = [0, 2, 14, 19, 20][side % 5]
		if h.art.count(side, list) == 0:
			continue
		var n: int = h.art.count(side, list)
		h.set_process(false)
		h.set_physics_process(false)
		await _same("%s from side %d, list %d" % [cls, side, list], swap, func(): Ink.wear(h._sprite, h.art.frame(side, list, n / 2)["tex"]))
		h.set_process(true)
		h.set_physics_process(true)


## The other five, each as his own test hero: standing, struck, in his moves' pictures; the Golem; the Brawler's action lines.
func _crafts() -> void:
	var P = load("res://scripts/check_boss_profile.gd").new()
	P.M = M
	P.h = h
	P.dir = dir
	for cls in (OS.get_environment("WS_INK_HERO") if OS.has_environment("WS_INK_HERO") else "mage ranger warlock tinkerer brawler").split(" ", false):
		Engine.time_scale = 1.0
		P.kind = "headsman"
		await P._trial(cls, 2)
		await _wait(40)
		var two := {}
		for packed in [true, false]:
			Ink.PICTURE_LISTS = packed
			var a := {}
			for k in h.arts:
				var g: String = h.arts[k].group
				a[k] = BakedHero.new("res://assets/heroes", g, h.arts[k].place)
			two[packed] = a
		Ink.PICTURE_LISTS = true
		var look = h.kit.look
		var swap := func(packed: bool) -> void:
			var key = h.arts.find_key(h.art)
			h.arts = two[packed]
			if key != null:
				h.art = two[packed][key]
			if cls == "tinkerer":
				Ink.PICTURE_LISTS = packed
				look._fsheet = load(Ink.path("res://assets/heroes/tinkerer_fx-0.png"))
				for i in look._gsheets.size():
					look._gsheets[i] = load(Ink.path("res://assets/heroes/%s-%d.png" % [look._gsheet_name, i]))
				Ink.PICTURE_LISTS = true
			_effects().call(packed)
		if cls == "tinkerer":
			h.kit._whistle(0, h.world + Vector2(1.5, 0.5), 1.0, 1)
			await _wait(50)
			print("INKSAME: %d golems stand" % h.kit.golems.size())
		Engine.time_scale = 0.0
		await _same(cls + " standing" + (", the Golem by her" if cls == "tinkerer" else ""), swap)
		await _same(cls + " struck", swap, func(): h._flash = 0.1, func(): h._flash = 0.0)
		await _same(cls + " chilled", swap, func(): h.chill_t = 2.0, func(): h.chill_t = 0.0)
		var n_lists: int = h.art._lists[0].size()
		for k in 8:
			var side: int = k % h.art.sides()
			var list := (k * 7 + 14) % n_lists
			while h.art.count(side, list) == 0:
				list = (list + 1) % n_lists
			h.set_process(false)
			h.set_physics_process(false)
			await _same("%s from side %d, list %d" % [cls, side, list], swap, func(): Ink.wear(h._sprite, h.art.frame(side, list, h.art.count(side, list) / 2)["tex"]))
			h.set_process(true)
			h.set_physics_process(true)
		if cls == "brawler":
			# (every move's, and all of them once more: a sheet's place in ink.gd's table may have gone to another's meanwhile)
			var ids: Array = (look.V["moves"] as Dictionary).keys()
			for id in ids + ids:
				await _same("brawler's action lines, " + id, swap, func():
					look.plays = [{"n": -5, "id": id, "x0": h.world.x, "y0": h.world.y, "fx": 1.0, "fy": 0.0, "f": 6.0, "rate": 30.0, "live": false, "struck": []}], func(): look.plays = [])


## Behind raised ground, him and a monster: cut by it (floor 3).
func _relief() -> void:
	var HC := preload("res://scripts/hide_clip.gd")
	await M.go_to("floor3", "start")
	await _wait(60)
	var swap := _heroes(h.cls)
	var found := 0
	for y in M.map.h:
		for x in M.map.w:
			var at := Vector2(x + 0.5, y + 0.5)
			if found >= 5 or (x * 7 + y * 13) % 5 != 0 or not M.map.walkable(x, y) or HC.blocks(M.map, at.x, at.y, M.map.lift_at(at.x, at.y)).is_empty():
				continue
			found += 1
			Engine.time_scale = 1.0
			h.world = at
			await _wait(12)
			Engine.time_scale = 0.0
			await _same("%s behind raised ground at (%d, %d)" % [h.cls, x, y], swap)
			await _same("%s there, chilled and struck" % h.cls, swap, func():
				h.chill_t = 2.0
				h._flash = 0.0, func(): h.chill_t = 0.0)
	if found == 0:
		print("INKSAME: nowhere on floor 3 hides him")
		wrong += 1


## His picture on the GEAR page.
func _gear() -> void:
	var swap := _heroes(h.cls)
	M._inv.toggle()
	Engine.time_scale = 0.0
	await _wait(5)
	await _same(h.cls + " on the GEAR page", swap)
	M._inv.toggle()
	await _wait(5)


## A figure painted one byte a dot from birth, its list beside it, against the same figure as a PNG of colours: WS_INK_BORN="born png" (a trial:
## both made by hand from one figure; the game has no such pair).
func _born() -> void:
	var w := OS.get_environment("WS_INK_BORN").split(" ")
	await _wait(20)
	Ink.PICTURE_LISTS = false
	var info: Dictionary = M._monsters._info.duplicate()
	info[w[0]] = info[w[1]]
	var two := {true: BakedFigure.new(M._monsters._figures_dir, w[0], info), false: BakedFigure.new(M._monsters._figures_dir, w[1], info)}
	Ink.PICTURE_LISTS = true
	if not Ink.listed(two[true].sheets[0]) or Ink.listed(two[false].sheets[0]):
		push_error("INKSAME: the two are not one with a list and one without")
		wrong += 1
	var s := Sprite2D.new()
	s.centered = false
	s.z_index = 100
	s.position = h.position
	h.get_parent().add_child(s)
	Engine.time_scale = 0.0
	var flat := preload("res://scripts/fx_figures.gd")
	for list in ["idle", "attack", "die"]:
		for look in ["plain", "white", "flat"]:
			var on := func(p2: bool) -> void:
				var f: Dictionary = two[p2].frame(1.0, 0.0, list, 2)
				s.material = flat._flat_material() if look == "flat" else null
				s.self_modulate = Color(2.4, 2.4, 2.4) if look == "white" else Color.WHITE
				s.modulate = Color(0.4, 0.8, 1.0, 0.5) if look == "flat" else Color.WHITE
				s.offset = f["offset"]
				s.scale = Vector2.ONE * float(f["scale"])
				Ink.wear(s, f["tex"])
			await _same("%s, %s: its own list against its PNG" % [list, look], on)
	s.queue_free()


## The class cards: the six heroes, standing, and warping away.
func _cards() -> void:
	var cc = M.cards_up("town")
	await _wait(10)
	var two := {}
	for packed in [true, false]:
		Ink.PICTURE_LISTS = packed
		two[packed] = {}
		for c in cc._art:
			two[packed][c] = BakedHero.new("res://assets/heroes", "cards", "card", c)
	Ink.PICTURE_LISTS = true
	var swap := func(packed: bool) -> void: cc._art = two[packed]
	Engine.time_scale = 0.0
	await _same("the class cards", swap)
	# (as the one picked warps away: the card's own node told)
	var c0: String = cc._art.keys()[0]
	cc.set_process(false)
	for gone in [0.0, 0.4]:
		var on := func():
			for c in cc._fig:
				cc._fig[c]["shown"] = cc._art[c].frame(0, 0, 0)
				cc._fig[c]["gone"] = gone
				cc._layers[c]["body"].queue_redraw()
		await _same("the cards' heroes held, %.1f gone" % gone, swap, on)
	print("INKSAME: cards of %d heroes, the first %s" % [cc._art.size(), c0])


## `--inkwatch=1`, beside any other check: every third frame every sprite in the tree asked whether it reads the sheet it shows; each that
## does not said once.
static func watch(main) -> void:
	var seen := {}
	var n := [0]
	print("INKWATCH on, lists ", Ink.PICTURE_LISTS)
	main.get_tree().process_frame.connect(func() -> void:
		n[0] += 1
		if n[0] % 3 == 0:
			for u in Ink.unread(main.get_tree().root):
				if not seen.has(u):
					seen[u] = true
					print("INKWATCH UNREAD ", u)
		if n[0] % 300 == 0:
			print("INKWATCH %d frames, %d unread" % [n[0], seen.size()]))


## --only=inkfights: whole fights, WS_INK_FIGHTS="queen:mage chained:tinkerer", WS_INK_SECS (40) each, his life brought down evenly; every
## fifth frame every sprite in the tree asked whether it reads the sheet it shows.
func fights(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var Profile := load("res://scripts/check_boss_profile.gd")
	var secs := float(OS.get_environment("WS_INK_SECS")) if OS.has_environment("WS_INK_SECS") else 40.0
	for one in OS.get_environment("WS_INK_FIGHTS").split(" ", false):
		var P = Profile.new()
		P.M = M
		P.h = h
		P.dir = dir
		P.kind = one.get_slice(":", 0)
		var seen := {}
		var rec := {"n": 0, "t": 0.0, "read": 0, "marks": {}}
		var tick := func() -> void:
			rec["n"] += 1
			h.life = h.max_life
			var b = P._boss
			if b != null and is_instance_valid(b):
				rec["t"] += M.get_process_delta_time()
				b.life = minf(b.life, b.max_life * maxf(0.04, 1.0 - 0.96 * float(rec["t"]) / secs))
			if rec["n"] % 5 == 0:
				for u in Ink.unread(M.get_tree().root):
					seen[u] = int(seen.get(u, 0)) + 1
				rec["read"] += 1
		M.get_tree().process_frame.connect(tick)
		await P._fight(one.get_slice(":", 1), int(Profile.FLOOR_OF[P.kind]), "good", secs)
		M.get_tree().process_frame.disconnect(tick)
		for u in seen:
			print("INKFIGHTS %s: UNREAD %s (%d times)" % [one, u, seen[u]])
		wrong += 1 if not seen.is_empty() or rec["t"] < 5.0 else 0
		right += 1 if seen.is_empty() and rec["t"] >= 5.0 else 0
		print("INKFIGHTS %s: %.0f s fought, the tree read %d times, %d unread" % [one, rec["t"], rec["read"], seen.size()])
	print("INKFIGHTS: right %d / wrong %d" % [right, wrong])


## Every packed figure, a few of its frames, drawn both ways one after the other in the same places.
func figures(main, d: String) -> void:
	M = main
	dir = d
	var each := int(OS.get_environment("WS_INK_EACH")) if OS.has_environment("WS_INK_EACH") else 6
	var part := (OS.get_environment("WS_INK_PART") if OS.has_environment("WS_INK_PART") else "0/1").split("/")
	var layer := CanvasLayer.new()
	layer.layer = 100
	M.add_child(layer)
	M.get_tree().paused = true
	var back := ColorRect.new()
	back.color = Color(0.2, 0.3, 0.25)
	back.size = Vector2(4000, 4000)
	layer.add_child(back)
	var names: Array = []
	for folder in ["monsters", "heroes"]:
		for f in DirAccess.get_files_at("res://assets/" + folder):
			if f.ends_with(".json"):
				names.append(folder + "/" + f.get_basename())
	names.sort()
	var seen := 0
	for ni in names.size():
		if ni % int(part[1]) != int(part[0]):
			continue
		var folder: String = names[ni].get_base_dir()
		var j = JSON.parse_string(FileAccess.get_file_as_string("res://assets/%s.json" % names[ni]))
		if not (j is Dictionary) or not (j.get("sheets") is Array) or not j.has("frames"):
			continue
		# (every frame it has, its packs' with them: [sheet's name, rect])
		var all: Array = []
		for f in j["frames"]:
			all.append([j["sheets"][int(f[0])], Rect2(f[1], f[2], f[3], f[4])])
		for p in j.get("packs", []):
			for f in p["frames"]:
				all.append([p["sheet"], Rect2(f[0], f[1], f[2], f[3])])
		if all.is_empty():
			continue
		var bad := 0
		var none := 0
		for k in mini(each, all.size()):
			var fr: Array = all[int((k + 0.5) * all.size() / mini(each, all.size()))]
			var png := "res://assets/%s/%s" % [folder, fr[0]]
			var ink := Ink.path(png)
			if ink == png:
				none += 1
				continue
			var pics: Array = []
			for tex in [load(ink), load(png)]:
				var ns: Array = []
				for i in 6:
					var s := Sprite2D.new()
					var at := AtlasTexture.new()
					at.atlas = tex
					at.region = fr[1]
					s.centered = false
					s.position = Vector2(10 + 200 * i, 10 + 20.3 * i)
					s.scale = Vector2.ONE * [1.0, 1.0, 0.75, 1.3, 0.5, 1.0][i]
					s.flip_h = i % 2 == 1
					s.self_modulate = [Color.WHITE, Color(2.4, 2.4, 2.4), Color(1, 1, 1, 0.4), Color(2.0, 0.7, 0.7), Color(0.3, 0.2, 0.5, 0.8), Color.WHITE][i]
					if i == 5:
						s.modulate = Color(0.9, 1, 0.8, 0.7)
					Ink.wear(s, at)
					layer.add_child(s)
					ns.append(s)
				await _wait(1)
				await RenderingServer.frame_post_draw
				pics.append(M.get_viewport().get_texture().get_image())
				for s in ns:
					s.free()
			if pics[0].get_data() != pics[1].get_data():
				bad += 1
				pics[0].save_png("%s/%s_%d_packed.png" % [dir, names[ni].replace("/", "_"), k])
				pics[1].save_png("%s/%s_%d_png.png" % [dir, names[ni].replace("/", "_"), k])
			seen += 1
		if bad > 0 or none > 0:
			print("INKFIGURES %s: %d of its pictures DIFFERENT, %d with no packed sheet" % [names[ni], bad, none])
		wrong += 1 if bad > 0 else 0
		unsure += 1 if none > 0 else 0
		right += 1 if bad == 0 and none == 0 else 0
	print("INKFIGURES: right %d / wrong %d / not packed %d (%d pictures)" % [right, wrong, unsure, seen])


## What it costs: the floor's coming in, his sheets' taking in, and the frames as he fights. The middle and the longest.
func cost(main, hero, _d: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	seed(7)
	var w := (OS.get_environment("WS_INK_BOSS") if OS.has_environment("WS_INK_BOSS") else "moth 20").split(" ")
	await _wait(30)
	var t0 := Time.get_ticks_usec()
	await M.go_to("floor" + w[1], "down")
	await _wait(2)
	var took := (Time.get_ticks_usec() - t0) / 1000.0
	await _wait(20)
	var b = M._d_boss()
	h.world = M._free_near(b.world + b.face * 3.0)
	b.wake_up()
	BakedFigure.at_once = 0
	BakedFigure.at_once_ms = 0.0
	var ms: Array = []
	var last := Time.get_ticks_usec()
	for i in 600:
		await M.get_tree().process_frame
		var now := Time.get_ticks_usec()
		ms.append((now - last) / 1000.0)
		last = now
		h.life = h.max_life
		b.life = b.max_life if is_instance_valid(b) else 0.0
	ms.sort()
	# (a figure's sheets taken in one after another, as they are when one is wanted at once)
	var list: Array = []
	for i in mini(24, b.art._paths.size()):
		list.append(b.art._paths[i * b.art._paths.size() / mini(24, b.art._paths.size())])
	var t1 := Time.get_ticks_usec()
	for p in list:
		ResourceLoader.load(p, "", ResourceLoader.CACHE_MODE_IGNORE)
	var each := (Time.get_ticks_usec() - t1) / 1000.0 / list.size()
	print("INKCOST lists %s: floor in %.0f ms | frame middle %.1f, 95%% %.1f, longest %.1f ms | waited for a sheet %d times, longest %.0f ms | a sheet taken in %.1f ms | engine %.0f MB" % [
		Ink.PICTURE_LISTS, took, ms[ms.size() / 2], ms[int(ms.size() * 0.95)], ms[-1], BakedFigure.at_once, BakedFigure.at_once_ms, each,
		Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0])
