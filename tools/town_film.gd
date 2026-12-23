## THE OASIS TOWN'S FOUR ON FILM, in the running town (branch art/desert-town, or once the two have met): figures played from their own bake
## (assets/townfolk), staged against the real hero. It is STAGED: each does what it is told here; their own rules come later.
## Copied to godot/scripts/check_town_film.gd there and run from check_oasis_town.gd by `--town=four` (with --write-movie); `--part=imps` (lizards,
## guards, camel, pack) plays one part; `--stills=1` a picture every half second instead.
extends Node

const Iso := preload("res://scripts/iso.gd")
const Baked := preload("res://scripts/baked_figure.gd")
const Ink := preload("res://scripts/town_ink.gd")
const DIR := "res://assets/townfolk"
var M
var h
var D
var dir := ""
var figs := {}
var moves := {}
var fxs := {}
var fxt := {}
var lists := {}
var acts: Array = []
var flying: Array = []
var _dot: Texture2D
signal tick(dt)
var busy := 0


## ONE OF THEM: its place (tiles), which way it looks, what it is playing.
class Act extends RefCounted:
	var F
	var kind := ""
	var world := Vector2.ZERO
	var way := Vector2(1, 0)
	var list := "idle"
	var t := 0.0
	var rate := 1.0
	var lift := 0.0
	var at0 := Vector2.ZERO
	var once := false
	var over := false
	var gone := false
	var dead := false
	var node: Sprite2D
	var shade: Sprite2D
	var hits: Array = []
	var home := Vector2.ZERO
	var off := Vector2.ZERO

	func side() -> int:
		if absf(way.x) >= absf(way.y):
			return 0 if way.x > 0 else 3
		return 2 if way.y > 0 else 1

	func look(p: Vector2) -> void:
		if p.distance_to(world) > 0.05:
			way = (p - world).normalized()

	func info() -> Dictionary:
		return F.moves[kind][list]

	func _start(l: String, one: bool) -> void:
		list = l
		t = 0.0
		once = one
		over = false
		at0 = world
		hits = []

	func carry(f: float) -> Vector2:
		var c: Array = info()["carry"]
		if c.is_empty():
			return Vector2.ZERO
		var n: int = info()["n"]
		var turns := floorf(f / n) if info()["loop"] else 0.0
		var g := f - turns * n
		var i := clampi(int(g), 0, c.size() - 1)
		var j := mini(i + 1, c.size() - 1)
		var a := lerpf(c[i][0], c[j][0], g - floorf(g)) + turns * float(c[n][0])
		return way * a

	func step(dt: float) -> void:
		t += dt * 30.0 * rate
		var n: int = info()["n"]
		if once and t >= n - 1:
			t = n - 1.0
			over = true
		world = at0 + carry(t)
		show()

	func show() -> void:
		var n: int = info()["n"]
		var f := int(t) % n if info()["loop"] else mini(int(t), n - 1)
		var A = F.figs[kind]
		var idx: int = A._lists[side()][A._names[list]][f]
		var q: Array = A._frames[idx]
		var p: Dictionary = A._parts[int(q[5])]
		node.texture = A._sheet(int(q[0]))
		node.region_rect = Rect2(q[1], q[2], q[3], q[4])
		node.offset = Vector2(-float(p["ax"]) * 2.0, -float(p["ay"]) * 2.0 - lift)
		node.position = (Iso.to_screen(world.x, world.y) + off).round()
		shade.position = Iso.to_screen(world.x, world.y).round() + off

	func loop(l: String, secs: float):
		_start(l, false)
		t = randf() * float(info()["n"]) if l == "idle" else 0.0
		at0 = world - carry(t)
		var left := secs
		while left > 0.0 and not gone:
			left -= await F.tick

	## Once through; `then` when its blow falls (or at frame `on`).
	func play(l: String, then := Callable(), on := -1):
		_start(l, true)
		var when: int = on if on >= 0 else int(info()["hit"])
		while not over and not gone and list == l:
			await F.tick
			if then.is_valid() and t >= when and hits.is_empty():
				hits.append(1)
				then.call()

	## To a place, by its own gait.
	func go(p: Vector2, l := "walk", near := 0.12):
		look(p)
		_start(l, false)
		var left := world.distance_to(p)
		while left > near and not gone:
			await F.tick
			if world.distance_to(p) > left + 0.05:
				break
			left = world.distance_to(p)
		if list == l and not gone:
			_start("idle", false)

	func off_it() -> void:
		gone = true
		node.queue_free()
		shade.queue_free()


func start(main, hero, town, d: String) -> void:
	M = main
	h = hero
	D = town
	dir = d
	M.add_child(self)
	process_priority = 5
	lists = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	moves = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/moves.json"))
	fxs = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/fx.json"))
	for k in lists:
		figs[k] = Baked.new(DIR, k, lists)
	for k in fxs:
		fxt[k] = load("%s/fx_%s.png" % [DIR, k])
	var img := Image.create(64, 32, false, Image.FORMAT_RGBA8)
	for y in 32:
		for x in 64:
			var r := Vector2((x - 31.5) / 32.0, (y - 15.5) / 16.0).length()
			if r < 1.0:
				img.set_pixel(x, y, Color(0.086, 0.055, 0.157, 0.34 if r > 0.78 else 0.52))
	_dot = ImageTexture.create_from_image(img)


func _process(dt: float) -> void:
	for a in acts.duplicate():
		if a.gone:
			acts.erase(a)
		else:
			a.step(dt)
	for q in flying.duplicate():
		q["t"] += dt
		_fly(q)
	h.life = h.max_life
	tick.emit(dt)


const WIDE := {"town_imp": 26.0, "town_lizard": 62.0, "town_guard": 42.0, "town_camel": 118.0, "town_rider": 42.0}
func put(kind: String, at: Vector2, way := Vector2(1, 0)) -> Act:
	var a := Act.new()
	a.F = self
	a.kind = kind
	a.world = at
	a.home = at
	a.at0 = at
	a.way = way
	a.shade = Sprite2D.new()
	a.shade.texture = _dot
	a.shade.scale = Vector2.ONE * WIDE[kind] / 64.0
	D.flats.add_child(a.shade)
	a.node = Sprite2D.new()
	a.node.centered = false
	a.node.region_enabled = true
	a.node.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	a.node.material = Ink.ink(DIR, kind)
	D.stands.add_child(a.node)
	acts.append(a)
	a.show()
	return a


## A small picture of theirs: flying from one place to another over an arc (`high`, dots), or lying where it is put for `lies` seconds.
func fx(name: String, from: Vector2, to := Vector2.INF, secs := 0.0, h0 := 0.0, high := 0.0, then := Callable(), lies := 0.0, flat := false) -> void:
	var s := Sprite2D.new()
	s.texture = fxt[name]
	s.centered = false
	s.region_enabled = true
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	(D.flats if flat else D.stands).add_child(s)
	var q := {"s": s, "F": fxs[name], "t": 0.0, "from": from, "to": to, "secs": secs, "h0": h0, "high": high, "then": then, "lies": lies, "last": Vector2.INF}
	flying.append(q)
	_fly(q)


func _fly(q: Dictionary) -> void:
	var F: Dictionary = q["F"]
	var s: Sprite2D = q["s"]
	var t: float = q["t"]
	var f := int(t * 30.0 / float(F["step"]))
	var n := int(F["frames"])
	if q["to"] != Vector2.INF:
		var k := clampf(t / float(q["secs"]), 0.0, 1.0)
		var p: Vector2 = (q["from"] as Vector2).lerp(q["to"], k)
		var up := lerpf(q["h0"], 4.0, k) + 4.0 * float(q["high"]) * k * (1.0 - k)
		var at := Iso.to_screen(p.x, p.y) - Vector2(0, up)
		if q["last"] != Vector2.INF and at.distance_to(q["last"]) > 0.3:
			s.rotation = (at - q["last"]).angle()
		q["last"] = at
		s.position = at + Vector2(0, up)
		s.offset = Vector2(-F["ax"], -F["ay"]) + Vector2(0, -up).rotated(-s.rotation)
		if k >= 1.0:
			if (q["then"] as Callable).is_valid():
				(q["then"] as Callable).call()
			flying.erase(q)
			s.queue_free()
			return
	else:
		s.position = Iso.to_screen(q["from"].x, q["from"].y).round()
		s.offset = Vector2(-F["ax"], -F["ay"] - q["h0"])
		var over: bool = t > q["lies"] if q["lies"] > 0.0 else f >= n
		if q["lies"] > 0.0 and t > q["lies"] - 0.6:
			s.modulate.a = clampf((q["lies"] - t) / 0.6, 0.0, 1.0)
		if over:
			flying.erase(q)
			s.queue_free()
			return
	var i := f % n if F["loop"] else mini(f, n - 1)
	s.region_rect = Rect2(i * F["w"], 0, F["w"], F["h"])


func snd(n: String, db := 0.0) -> void:
	M.sfx.play(n, db)


## A blow lands on the hero.
func strike(dmg: float, from: Vector2, far := 0.7, kick := 3.0, high := 26.0) -> void:
	h.hurt(dmg, true)
	h.shake()
	h.kick(kick)
	fx("burst", h.world + Vector2(0.05, 0.05), Vector2.INF, 0.0, high)
	var to: Vector2 = h.world + (h.world - from).normalized() * far
	if M.map.fits(to.x, to.y, 0.4):
		_push = [h.world, to, 0.0]
	snd("hit", -3.0)
var _push: Array = []


func wait(s: float):
	var left := s
	while left > 0.0:
		var dt: float = await tick
		left -= dt
		if not _push.is_empty():
			_push[2] += dt / 0.14
			h.world = (_push[0] as Vector2).lerp(_push[1], minf(1.0, _push[2]))
			if _push[2] >= 1.0:
				_push = []


## (by the thumb's stick, as a player would: touch.gd lays its own word over `auto_dir` every frame)
func steer(w: Vector2) -> void:
	var d := Iso.to_screen(w.x, w.y).normalized() if w != Vector2.ZERO else Vector2.ZERO
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = d != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = d.x
		t.stick["dy"] = d.y
	h.auto_dir = d


## He walks to a place (`most` seconds at the longest).
func he_goes(p: Vector2, near := 0.3, most := 3.0):
	var left := most
	while h.world.distance_to(p) > near and left > 0.0:
		var d: Vector2 = p - h.world
		steer(d)
		left -= await tick
	steer(Vector2.ZERO)


## He turns to one of them and swings; what the swing does is called as it lands.
func he_strikes(a, then := Callable()):
	var d: Vector2 = a.world - h.world
	if d.length() > 1.5:
		await he_goes(a.world - d.normalized() * 1.25, 0.2, 1.4)
	d = a.world - h.world
	steer(d)
	await tick
	await tick
	steer(Vector2.ZERO)
	h.auto_attack = true
	await wait(0.17)
	fx("burst", a.world, Vector2.INF, 0.0, 20.0)
	snd("hit", -4.0)
	if then.is_valid():
		then.call()
	await wait(0.18)


func to_spot(p: Vector2, secs := 1.0):
	h.world = M._free_near(p)
	h.home = h.world
	D._stream(true)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.take_off(m)
	await wait(secs)


func clear() -> void:
	for a in acts.duplicate():
		a.off_it()
	acts.clear()


# ------------------------------------------------------------------------------------------------ what each does
func throws(a: Act, to: Vector2, burns := true):
	a.look(to)
	await a.play("attack", func():
		snd("atkFirepot", -7.0)
		fx("ember", a.world, to, 0.62, 40.0, 58.0, func():
			fx("burst", to)
			snd("fire_pop", -6.0)
			if h.world.distance_to(to) < 0.8:
				strike(9, a.world, 0.25, 2.0)
			elif burns:
				fx("flame", to, Vector2.INF, 0.0, 0.0, 0.0, Callable(), 1.8)))


## A run straight through, alight: fire left where it ran.
func burns_through(a: Act, to: Vector2, hits_him := true):
	snd("fire", -8.0)
	a.look(to)
	a._start("run", false)
	var laid := 0.0
	var struck := not hits_him
	var left: float = a.world.distance_to(to)
	var far := left
	while left > 0.2 and not a.gone:
		await tick
		var gone_by: float = far - a.world.distance_to(to)
		while laid < gone_by - 0.4:
			laid += 0.1 + randf() * 0.16
			var p: Vector2 = a.at0 + a.way * laid + a.way.orthogonal() * (randf() - 0.5) * 0.62
			fx("lick" if randf() < 0.68 else "flame", p, Vector2.INF, 0.0, 0.0, 0.0, Callable(), 1.1 + randf() * 1.7)
			flying.back()["t"] = randf() * 0.5
		if not struck and a.world.distance_to(h.world) < 0.7:
			struck = true
			strike(12, a.world, 0.6, 3.0, 16.0)
		if a.world.distance_to(to) > left + 0.05:
			break
		left = a.world.distance_to(to)
	if a.list == "run" and not a.gone:
		a._start("idle", false)


func bursts(a: Act) -> void:
	a.dead = true
	snd("monster_die", -5.0)
	snd("fire_pop", -4.0)
	await a.play("die")
	await wait(1.2)
	a.off_it()


## Thrown from another's back, over and over in the air to a place.
func thrown(at: Vector2, to: Vector2, h0: float, high: float, secs: float, then := Callable()) -> Act:
	var b := put("town_imp", at, (to - at).normalized())
	b._start("tumble", false)
	_arc(b, at, to, h0, high, secs, then)
	return b


func _arc(b: Act, at: Vector2, to: Vector2, h0: float, high: float, secs: float, then: Callable):
	var t := 0.0
	while t < secs and not b.gone:
		t += await tick
		var k := minf(1.0, t / secs)
		b.at0 = at.lerp(to, k)
		b.lift = lerpf(h0, 0.0, k) + 4.0 * high * k * (1.0 - k)
	b.lift = 0.0
	b.world = to
	if then.is_valid():
		then.call()


func part_imps(c: Vector2):
	await he_goes(c, 0.3, 1.0)
	var I: Array = []
	for q in [[-5.6, -1.6], [-6.4, 0.2], [-5.4, 1.6], [-7.0, -0.6]]:
		I.append(put("town_imp", c + Vector2(q[0], q[1]), Vector2(1, 0)))
	var pair := put("town_imp", c + Vector2(-0.6, -6.4), Vector2(0, 1))
	I[0].go(c + Vector2(-2.6, -1.5))
	I[1].go(c + Vector2(-2.9, 0.3), "bowl")
	I[2].go(c + Vector2(-2.2, 2.0), "lantern")
	I[3].go(c + Vector2(-4.1, -0.5))
	pair.go(c + Vector2(0.2, -2.9), "ride")
	snd("devil_aggro", -9.0)
	await wait(1.9)
	for i in [0, 3]:
		I[i].look(h.world)
		I[i].loop("idle", 9.0)
	await wait(0.4)
	throws(I[0], h.world)
	await wait(1.5)
	# the double jump: heaved off the other's back, and off nothing again, over his head
	pair.look(h.world)
	pair.play("toss", func():
		snd("whistle", -10.0)
		thrown(pair.world, h.world + Vector2(0.9, 1.9), 44.0, 52.0, 0.8, func():
			fx("puff", h.world + Vector2(0.9, 1.9))))
	await wait(1.25)
	var over: Act = acts.back()
	over.look(h.world)
	over.loop("idle", 0.6)
	pair.loop("idle", 9.0)
	await wait(0.25)
	await burns_through(I[3], c + Vector2(3.8, 0.4))
	I[3].look(h.world)
	I[3].loop("idle", 9.0)
	await wait(0.3)
	# one squeals: all of them at once
	I[0].look(h.world)
	I[0].play("squeal")
	await wait(0.3)
	snd("devil_aggro", -2.0)
	snd("spirit_aggro", -9.0)
	await wait(0.45)
	for a in [I[1], I[2], I[3], pair, over]:
		a.go(h.world + (a.world - h.world).normalized() * 0.8)
		a.rate = 1.5
	await wait(0.55)
	for a in [I[1], pair, over]:
		await he_strikes(a, func(): bursts(a))
	await wait(0.2)
	await he_strikes(I[2], func(): bursts(I[2]))
	# (one put out: a cold stone, and it rolls)
	I[3].rate = 1.0
	await he_strikes(I[3], func():
		snd("frost", -5.0)
		I[3].play("quench"))
	await wait(0.5)
	I[3]._start("stone", false)
	I[3].look(I[3].world + Vector2(1, 0))
	_roll(I[3], I[3].world + Vector2(2.2, 0.9))
	snd("roll_tumble", -6.0)
	await wait(1.0)


func _roll(a: Act, to: Vector2):
	var from: Vector2 = a.world
	a.look(to)
	var t := 0.0
	while t < 1.1 and not a.gone:
		t += await tick
		a.at0 = from.lerp(to, 1.0 - pow(1.0 - minf(1.0, t / 1.1), 2.0))
		a.rate = maxf(0.0, 1.6 * (1.0 - t / 1.1))


## The fuse, the bite, and its fire along the floor.
func bites(a: Act, at: Vector2, hits_him := true):
	a.look(at)
	snd("furnace_out", -14.0)
	var done := {}
	await a.play("attack", func():
		snd("atkBite", -2.0)
		snd("fire", -8.0)
		if hits_him and h.world.distance_to(a.world + a.way * 1.6) < 1.9:
			strike(16, a.world, 0.9, 4.0, 14.0)
		done["x"] = true)


func dies(a: Act, s := "bug_death", stays := 1.4) -> void:
	a.dead = true
	snd(s, -3.0)
	await a.play("die")
	await wait(stays)
	a.off_it()


func part_lizards(c: Vector2):
	var L: Array = [put("town_lizard", c + Vector2(-3.3, 0.2), Vector2(1, 0)), put("town_lizard", c + Vector2(1.4, -3.6), Vector2(0, 1)), put("town_lizard", c + Vector2(2.9, 2.6), Vector2(-1, 0))]
	for a in L:
		a.loop("idle", 20.0)
	await wait(0.7)
	he_goes(c + Vector2(-0.8, 0.1), 0.2, 1.2)
	await wait(0.6)
	await bites(L[0], h.world)
	L[0].loop("idle", 9.0)
	# (the next: he sees the fuse run, and is not there)
	L[1].go(h.world + Vector2(0.1, -2.2))
	await wait(0.55)
	bites(L[1], h.world, false)
	await wait(0.45)
	he_goes(h.world + Vector2(1.8, -0.6), 0.2, 0.8)
	await wait(1.0)
	await he_strikes(L[1], func(): dies(L[1]))
	await L[2].go(h.world + (L[2].world - h.world).normalized() * 1.5)
	L[2].look(h.world)
	await L[2].play("whip", func():
		snd("swing", -2.0)
		strike(10, L[2].world, 0.6, 3.0, 10.0))
	L[2].loop("idle", 9.0)
	await he_strikes(L[2], func(): L[2].play("reel"))
	await he_strikes(L[2], func(): dies(L[2]))
	await wait(0.7)


## Four as one.
const ROW := 0.98
func row(G: Array, how: Callable) -> void:
	for a in G:
		if not a.dead and not a.gone:
			how.call(a)


func tread(G: Array, secs: float):
	# (the ground says it: one foot, all of them)
	var left := secs
	while left > 0.0:
		snd("step_stone", 2.0)
		snd("atkShield", -17.0)
		for a in G:
			if not a.dead and not a.gone:
				fx("puff", a.world + a.way * 0.25)
		await wait(0.4)
		left -= 0.4


func drill(G: Array, hits_him := true):
	row(G, func(a): a.play("attack"))
	await wait(9.0 / 30.0)
	_stamp(G)
	await wait(9.0 / 30.0)
	_stamp(G)
	await wait(9.0 / 30.0)
	snd("atkSpear", 0.0)
	snd("lunge", -4.0)
	if hits_him and G.any(func(a): return not a.dead and not a.gone and a.world.distance_to(h.world) < 3.0):
		strike(20, G[1].world, 1.3, 5.0)


func _stamp(G: Array) -> void:
	snd("slam", -8.0)
	snd("atkShield", -9.0)
	h.kick(2.0)
	for a in G:
		if not a.dead and not a.gone:
			fx("stamp", a.world + a.way * 0.3, Vector2.INF, 0.0, 0.0, 0.0, Callable(), 0.0, true)


func part_guards(c: Vector2):
	var G: Array = []
	for i in 4:
		G.append(put("town_guard", c + Vector2(-6.6, (i - 1.5) * ROW), Vector2(1, 0)))
	row(G, func(a): a.go(Vector2(c.x - 2.6, a.world.y)))
	await tread(G, 1.9)
	await drill(G)
	await wait(0.85)
	# from the front the shield takes it
	var a1: Act = G[1]
	await he_strikes(a1, func():
		snd("atkShield", 0.0)
		a1.play("block"))
	await wait(0.15)
	# round their side
	await he_goes(G[3].world + Vector2(0.6, 1.6), 0.4, 1.4)
	var e: Act = G[3]
	await he_strikes(e, func(): e.play("reel"))
	await he_strikes(e, func(): falls_empty(e))
	await wait(0.35)
	row(G, func(a): a.look(a.world + Vector2(0, 1)))
	await wait(0.5)
	await he_strikes(G[2], func(): falls_empty(G[2]))
	he_goes(h.world + Vector2(2.4, 0.6), 0.3, 1.0)
	await wait(1.75)
	# nobody strikes the heap: he pulls himself together
	snd("chain_snap", -4.0)
	e.play("rise", func(): snd("furnace_out", -6.0), 30)
	await wait(1.6)
	e.dead = false
	e.go(h.world - (h.world - e.world).normalized() * 1.5, "bent")
	await wait(1.1)


func falls_empty(a: Act):
	a.dead = true
	snd("atkSteel", -2.0)
	a.play("die")
	for q in [[0.42, "atkShield", -5.0], [0.22, "atkSteel", -8.0], [0.2, "break_bone", -12.0], [0.25, "atkShield", -9.0], [0.24, "bell_muffled", -9.0], [0.3, "atkSteel", -12.0]]:
		await wait(q[0])
		if a.list != "die":
			return
		snd(q[1], q[2])


func hoofs(a: Act, l: String):
	while not a.gone and a.list == l:
		snd("step_earth", 1.0)
		snd("step_stone", -3.0)
		if randf() < 0.7:
			snd("coin", -15.0)
		await wait(0.13)


## The hook, at the gallop, past him.
func hooks(a: Act, from: Vector2, to: Vector2):
	a.world = from
	a.look(to)
	a._start("gallop", false)
	hoofs(a, "gallop")
	# (so far before him that the hook comes down on him)
	var reach: float = 18.0 / 30.0 * 6.6 + 2.05
	while (h.world - a.world).dot(a.way) > reach and not a.gone:
		await tick
	snd("lunge_charge", -6.0)
	hoofs_on(a)
	await a.play("attack", func():
		snd("hook", 0.0)
		snd("swing", 0.0)
		if h.world.distance_to(a.world) < 4.2:
			strike(26, a.world, 1.5, 6.0, 30.0))
	a._start("gallop", false)


func hoofs_on(a: Act):
	await tick
	hoofs(a, "attack")


func part_camel(c: Vector2):
	var K := put("town_camel", c + Vector2(-3.5, -0.1), Vector2(1, 0))
	K._start("idle", false)
	snd("troll_aggro", -12.0)
	await wait(0.9)
	# the spit, and it sticks
	var at: Vector2 = h.world
	K.look(at)
	K.play("spit", func():
		snd("colossus_retch", -7.0)
		fx("gob", K.world + K.way * 1.9, at, 0.34, 88.0, 6.0, func():
			snd("leech", -3.0)
			fx("splat", at, Vector2.INF, 0.0, 0.0, 0.0, Callable(), 5.0, true)
			strike(8, K.world, 0.15, 2.0)
			h.chill(3.0, 0.5)))
	await wait(1.55)
	# he runs him down, down the screen
	hooks(K, h.world + Vector2(-10.0, -0.85), h.world + Vector2(12, -0.85))
	await wait(2.35)
	# and back, up the screen: over the other flank
	hooks(K, h.world + Vector2(9.6, -0.85), h.world + Vector2(-12, -0.85))
	await wait(2.3)
	K.world = h.world + Vector2(-4.6, -2.3)
	K.go(h.world + Vector2(0.4, -2.3))
	await wait(1.9)
	K.way = Vector2(1, 0)
	K._start("idle", false)
	# he comes up beside it: it does not look
	await he_goes(K.world + Vector2(-0.75, 2.0), 0.2, 0.8)
	K.play("kick", func():
		snd("heavyKick", 0.0)
		strike(22, K.world + Vector2(-0.7, 0), 1.6, 5.0))
	await wait(1.1)
	# struck out of the saddle
	await he_strikes(K, func(): K.play("reel"))
	await he_strikes(K, func(): snd("troll_hurt", -5.0))
	var R := put("town_rider", K.world, K.way)
	K.play("buck", func(): snd("heavyKick", -6.0))
	snd("lunge", -4.0)
	R.play("fly", func(): snd("slam", -6.0), 19)
	await wait(0.78)
	K.look(K.world + Vector2(1, 0.05))
	K._start("wild", false)
	hoofs(K, "wild")
	he_goes(h.world + Vector2(-0.2, -0.8), 0.2, 0.8)
	await wait(0.8)
	# on foot
	var back: Vector2 = R.world - R.way * (132.0 * 1.1 / 39.19)
	R.world = back
	R.go(h.world - (h.world - R.world).normalized() * 2.4)
	await wait(0.4)
	R.look(h.world)
	await R.play("attack", func():
		snd("swing", 0.0)
		snd("hook", -3.0)
		if h.world.distance_to(R.world) < 3.6:
			strike(18, R.world, 0.9, 4.0))
	K.off_it()
	await he_strikes(R, func(): dies(R, "monster_die", 4.0))
	# the beast comes back by itself through the lot of them, and goes down
	var W := put("town_camel", h.world + Vector2(-8.0, -1.7), Vector2(1, 0))
	W._start("wild", false)
	hoofs(W, "wild")
	await wait(0.95)
	W.play("buck", func(): snd("heavyKick", -3.0))
	await wait(0.75)
	await he_strikes(W, Callable())
	snd("troll_death", -5.0)
	W.play("die")
	he_goes(h.world + Vector2(-1.7, 1.5), 0.2, 1.0)
	for q in [[0.42, 4.0], [0.46, 6.0], [0.87, 2.0]]:
		await wait(q[0])
		snd("slam", -6.0)
		h.kick(q[1])
	await wait(0.6)


## THIRTY TOGETHER as the bazaar takes fire: 18 imps, 5 lizards, 5 guards (four abreast and one who has been broken), the camel raider... and him.
func part_pack(c: Vector2):
	var near: Array = D._stalls.duplicate()
	near.sort_custom(func(a, b): return a["at"].distance_to(c) < b["at"].distance_to(c))
	# two of them on the lamp string
	for q in [[Vector2(-44, 60), 0.0], [Vector2(8, 88), 9.0], [Vector2(118, 116), 17.0]]:
		var w := Iso.to_world(Iso.to_screen(h.world.x, h.world.y) + q[0])
		var s := put("town_imp", w, Vector2(1, 0))
		s._start("swing", false)
		s.t = q[1]
	var G: Array = []
	for i in 4:
		G.append(put("town_guard", c + Vector2(-5.6, (i - 1.5) * ROW + 0.4), Vector2(1, 0)))
	var bent := put("town_guard", c + Vector2(-6.4, 3.4), Vector2(1, 0))
	bent.go(c + Vector2(-2.6, 2.2), "bent")
	var L: Array = []
	for q in [[3.8, 3.6], [-0.6, 5.2], [5.6, 1.2], [-3.4, -4.4], [4.6, -3.0]]:
		var a := put("town_lizard", c + Vector2(q[0], q[1]), Vector2(-1, 0))
		a.look(c)
		a.loop("idle", 1.0 + randf())
		L.append(a)
	# the one that lights the stall, a lantern in its fist
	var lit := put("town_imp", near[0]["at"] + Vector2(1.6, 3.4), Vector2(0, -1))
	lit.go(near[0]["at"] + Vector2(0.4, 1.5), "lantern")
	var I: Array = [lit]
	for i in 12:
		var a := put("town_imp", c + Vector2.from_angle(-0.9 + i * 0.36) * (4.6 + (i % 3) * 1.1), Vector2(-1, 0))
		I.append(a)
		a.go(c + (a.world - c).normalized() * (2.9 + (i % 4) * 0.6), ["walk", "bowl", "ride", "walk"][i % 4])
	snd("devil_aggro", -5.0)
	row(G, func(a): a.go(a.world + Vector2(2.7, 0)))
	tread(G, 1.3)
	await wait(0.9)
	D._catch(near[0], 14.0)
	snd("fire", -2.0)
	for a in I.slice(1):
		a.look(h.world)
		a.loop("idle", 1.0)
	await wait(0.5)
	throws(I[1], h.world)
	throws(I[5], h.world + Vector2(0.8, 0.8))
	throws(I[8], near[1]["at"], false)
	drill(G)
	await wait(1.0)
	D._catch(near[1], 14.0)
	bites(L[0], h.world)
	L[1].go(h.world + Vector2(0.2, 1.8))
	L[2].go(h.world + Vector2(1.9, 0.3))
	var K := put("town_camel", c + Vector2(1.0, -10.0), Vector2(0, 1))
	hooks(K, h.world + Vector2(0.9, -10.5), h.world + Vector2(0.9, 12))
	await wait(0.5)
	for a in I.slice(2, 5):
		if a.list != "attack":
			burns_through(a, h.world + (h.world - a.world).normalized() * 3.6)
			await wait(0.22)
	bites(L[2], h.world)
	await wait(0.35)
	D._catch(near[2], 14.0)
	I[9].look(h.world)
	I[9].play("squeal")
	await wait(0.35)
	snd("devil_aggro", 0.0)
	for a in I:
		if a.list in ["idle", "walk", "bowl", "ride"]:
			a.rate = 1.45
			a.go(h.world + (a.world - h.world).normalized() * (1.0 + randf() * 1.3))
	for i in 6:
		var best: Act = null
		for a in I:
			if not a.dead and not a.gone and a.list != "die" and (best == null or a.world.distance_to(h.world) < best.world.distance_to(h.world)):
				best = a
		if best != null:
			var b := best
			await he_strikes(b, func(): bursts(b))
		if i == 1:
			row(G, func(a): a.go(a.world + a.way * 0.9))
			tread(G, 0.4)
		if i == 2:
			hooks(K, h.world + Vector2(9.5, -0.9), h.world + Vector2(-12, -0.9))
			D._catch(near[3], 14.0)
	row(G, func(a): a.look(h.world))
	drill(G)
	h.auto_whirl = true
	await wait(0.9)
	h.auto_whirl = false
	for a in I + L:
		if not a.dead and not a.gone and a.world.distance_to(h.world) < 2.4:
			if a.kind == "town_imp":
				bursts(a)
			else:
				dies(a)
	falls_empty(G[2])
	# (and the beast once more, through all that is left of them, as the last stalls go up)
	hooks(K, h.world + Vector2(-9.6, -0.85), h.world + Vector2(12, -0.85))
	for i in range(4, mini(6, near.size())):
		D._catch(near[i], 14.0)
	for a in I:
		if not a.dead and not a.gone and a.list == "idle":
			a.look(h.world)
			a.play("squeal")
	snd("devil_aggro", -3.0)
	await wait(2.1)


func run():
	h.life = h.max_life
	D.fire_held = true
	D._packs = {}
	var R := {}
	for q in D.land["roll"]:
		R[str(q[0])] = Vector2(q[1], q[2])
	var sq: Vector2 = R["the square"] + Vector2(10, 5)
	var bz: Vector2 = R["the bazaar"] + Vector2(-2, 1)
	var only := str(M._arg("part"))
	await to_spot(sq if only != "pack" else bz, 9.0)
	print("FILM BEGINS AT FRAME %d" % Engine.get_frames_drawn())
	for p in ["imps", "lizards", "guards", "camel", "pack"]:
		if only != "" and only != p:
			continue
		if p == "pack":
			await to_spot(bz, 0.7)
		else:
			await to_spot(sq, 0.35)
		print("PART %s AT FRAME %d" % [p, Engine.get_frames_drawn()])
		await call("part_" + p, sq if p != "pack" else bz)
		clear()
		steer(Vector2.ZERO)
	print("FILM ENDS AT FRAME %d" % Engine.get_frames_drawn())
