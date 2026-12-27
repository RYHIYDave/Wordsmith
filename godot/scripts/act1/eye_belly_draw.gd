## THE DROWNED EYE FROM WITHIN, DRAWN (floor 10, his third act; its rules: eye_belly.gd). There is no other floor: under the black of his shut jaws his belly is
## laid over the hall where the stone was (`open`), the ground one may walk on is his, and everything that stood out there is hidden; under the flood it is all put
## back as it was (`close`). His belly is one picture (assets/eye_giant room) and a shader; his eye, his tongue and their light move; the soldiers are pictures.
extends RefCounted

const F := preload("res://scripts/act1/colossus_fight.gd")
const B := preload("res://scripts/act1/eye_belly.gd")
const Giant := preload("res://scripts/act1/eye_giant.gd")
const Anew := preload("res://scripts/act1/eye_anew.gd")
const Iso := preload("res://scripts/iso.gd")
const C30 := 0.8660254
const GULLET := Vector3(24, 166, -214)
const PICS := ["room", "gullet", "cart", "drowned", "teeth"]
## (where the drowned's pictures of each thing they do begin, and how many of it to a turn)
const DOES := {"walk": [0, 8], "wake": [40, 6], "strike": [70, 6], "fall": [100, 5]}
const EACH := 125

## What is open: {map, was, node, dark, S}; empty: the hall is the hall.
static var now := {}
static var _data: ImageTexture = null
static var _land: ImageTexture = null
static var L := {}
## (HE EATS THE FLOOR, act1/eye_feast_draw.gd: his stomach bare, and its numbers' folder; its picture; his eye drawn by it. Empty: as it is here)
static var own := {}


static func middle(S: Vector2) -> Vector2:
	var w := F.stone_to_world(S, B.MID.x, B.MID.y)
	return (Iso.to_screen(w.x, w.y) / 2.0).round()


static func on(p: Vector2, up := 0.0) -> Vector2:
	return Vector2(p.x, p.y * 0.5 - up * C30)


# --- THE HALL GONE, HIS BELLY THERE ---

static func open(m, S: Vector2) -> void:
	if not now.is_empty():
		return
	B.ask()
	var map = m.mgr.map
	var was := {"fence": map.fence}
	for k in ["tiles", "walk", "shut", "pier", "cut", "step", "nav"]:
		was[k] = map.get(k).duplicate()
	was["height"] = map.height.duplicate()
	for dy in range(-20, 21):
		for dx in range(-20, 21):
			var c := Vector2i(floori(S.x) + dx, floori(S.y) + dy)
			if c.x < 0 or c.y < 0 or c.x >= map.w or c.y >= map.h:
				continue
			var uv := F.world_to_stone(S, c.x + 0.5, c.y + 0.5)
			var q := B.to_px(uv)
			if Vector2(q.x / 400.0, q.y / 290.0).length() > 1.0:
				continue
			var i: int = c.y * map.w + c.x
			map.tiles[i] = 1
			map.carved(c.x, c.y)
			map.walk[i] = 1
			for k in ["shut", "pier", "cut", "step"]:
				var a: PackedByteArray = map.get(k)
				if i < a.size():
					a[i] = 0 if k != "step" else a[i]
					map.set(k, a)
			if i < map.nav.size():
				map.nav[i] = 1
	map.step = PackedByteArray()
	map.fence = func(x: float, y: float, r: float) -> bool: return B.inside(F.world_to_stone(S, x, y), r)
	var P = m.mgr.perils
	var dark := Sheet.new()
	dark.paint = _dark
	dark.show_behind_parent = true
	P.add_child(dark)
	var node := Sheet.new()
	node.paint = _room
	node.show_behind_parent = true
	node.material = _material()
	P.add_child(node)
	# (his belly is on no map: what has been seen of the hall is kept as it was)
	var sight = m.mgr.main.get("sight") if m.mgr.main != null else null
	now = {"sight": sight, "explored": sight.explored.duplicate() if sight != null else null, "map": map, "was": was, "node": node, "dark": dark, "S": S, "hid": {}}
	L = {"t": 0.0, "e": GULLET, "v": Vector3.ZERO, "day": 1.0, "lamp": 0.0, "hot": 0.0, "gape": 0.0, "hit": 0.0, "splash": [], "clock": -1.0, "lids": 0.0}


static func close() -> void:
	if now.is_empty():
		return
	var map = now["map"]
	if map != null:
		for k in now["was"]:
			map.set(k, now["was"][k])
	if now["sight"] != null and is_instance_valid(now["sight"]) and now["sight"].explored.size() == now["explored"].size():
		now["sight"].explored = now["explored"]
	for k in ["node", "dark"]:
		if is_instance_valid(now[k]):
			now[k].queue_free()
	for c in now["hid"]:
		if is_instance_valid(c):
			c.visible = now["hid"][c]
	now = {}


## (every frame it is open: what stood in the hall stays hidden, whatever shows it again)
static func hide_hall(stands: Node, layers: Array) -> void:
	for c in stands.get_children() + layers:
		if c == null or not is_instance_valid(c) or not c is CanvasItem or c.has_meta("mon") or c.get("mgr") != null or c.get("max_barrier") != null:
			continue
		if c is Sprite2D or c.has_meta("look") or c in layers:
			if not now["hid"].has(c):
				now["hid"][c] = c.visible
			c.visible = false


static func _material() -> ShaderMaterial:
	var man: Dictionary = own["man"] if not own.is_empty() else Giant.man["belly"]
	if _data == null:
		var f := FileAccess.open((str(own["dir"]) if not own.is_empty() else Giant.DIR) + str(man["file"]), FileAccess.READ)
		var w := int(man["room"]["w"])
		var h := int(man["room"]["h"])
		# (one of two, by what lies in it)
		var which: Array = man[own.get("data", "data")]
		f.seek(int(which[0]))
		_data = ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_RG8, f.get_buffer(int(which[1])).decompress(w * h * 2, FileAccess.COMPRESSION_BROTLI if man.has("br") else FileAccess.COMPRESSION_ZSTD)))
		_land = ImageTexture.create_from_image(B._land)
	var m := ShaderMaterial.new()
	m.shader = load("res://scripts/act1/eye_belly_room.gdshader" if own.is_empty() else "res://scripts/act1/eye_feast_room.gdshader")
	m.set_shader_parameter("ink", Anew._lists_tex)
	m.set_shader_parameter("data", _data)
	m.set_shader_parameter("land", _land)
	m.set_shader_parameter("grain", Anew.material().get_shader_parameter("grain"))
	var hides: Array = []
	for q in B.HIDES:
		hides.append(Vector4(q[0].x, q[0].y, q[1], q[2]))
	m.set_shader_parameter("hides", hides)
	return m


## (a sheet of the ground's own: drawn by whom it is told)
class Sheet extends Node2D:
	var paint: Callable
	func _draw() -> void:
		paint.call(self)


static func _dark(n: Node2D) -> void:
	if not now.is_empty():
		n.draw_rect(Rect2(middle(now["S"]) * 2.0 - Vector2(3200, 2400), Vector2(6400, 4800)), Color("#0b0610"))


static func _room(n: Node2D) -> void:
	var p: Array = [] if now.is_empty() else (own["room"].call() if not own.is_empty() else Giant._pic("room", 0))
	if p.is_empty():
		return
	(n.material as ShaderMaterial).set_shader_parameter("row", float(p[2]["row"]))
	var jump := Vector2(0, roundf(Giant.tip))
	if not own.is_empty():
		# (painted dot for dot)
		n.draw_texture_rect(p[0], Rect2((middle(now["S"]) + jump) * 2.0 + Vector2(p[1][5], p[1][6]), Vector2(p[1][3], p[1][4])), false)
		return
	n.draw_texture_rect(p[0], Rect2((middle(now["S"]) + jump + Vector2(p[1][5], p[1][6])) * 2.0, Vector2(p[1][3], p[1][4]) * 2.0), false)


# --- HOW IT IS NOW ---

static func _step(f, clock: float) -> void:
	var dt := 0.0 if float(L["clock"]) < 0.0 else clampf(clock - float(L["clock"]), 0.0, 0.05)
	L["clock"] = clock
	L["dt"] = dt
	L["t"] += dt
	var b = f.belly
	if b == null or dt <= 0.0:
		return
	var t: float = L["t"]
	var G: Dictionary = Giant.G
	G["t"] = t if not G.has("t") else float(G["t"]) + dt
	G["tip_v"] = float(G.get("tip_v", 0.0)) + (-float(G.get("tip", 0.0)) * 260.0 - float(G.get("tip_v", 0.0)) * 13.0) * dt
	G["tip"] = float(G.get("tip", 0.0)) + float(G["tip_v"]) * dt
	G["small"] = 1.0
	G["squeeze"] = maxf(0.0, float(G.get("squeeze", 0.0)) - dt * 1.9)
	Giant.tip = G["tip"]
	if L.get("was_eye", "") != b.eye:
		if b.eye == "stuck":
			G["tip_v"] += 60.0
			L["splash"].append({"p": b.spot, "t": 0.0, "wet": B.ground(b.spot) < b.level, "wood": b.timber})
		L["was_eye"] = b.eye
	if b.slap >= float(B.SLAP["warn"]) and L.get("slapped", -1.0) < 0.0:
		L["slapped"] = t
		G["tip_v"] -= 190.0
		L["hit"] = 1.0
	if b.slap < 0.0:
		L["slapped"] = -1.0
	L["hit"] = maxf(0.0, float(L["hit"]) - dt * 2.6)
	for s in L["splash"]:
		s["t"] += dt
	L["splash"] = L["splash"].filter(func(s): return s["t"] < 1.2)
	var here: bool = not b.eye in ["away"]
	L["day"] = move_toward(L["day"], 0.62 if b.eye in ["down", "look", "aim"] else (0.82 if here else 1.0), dt * 1.3)
	L["lamp"] = move_toward(L["lamp"], 1.0 if b.eye in ["look", "aim", "strike"] or here and not own.is_empty() else 0.0, dt * 3.5)
	L["hot"] = move_toward(L["hot"], 1.0 if own.is_empty() and b.eye in ["aim", "strike"] else 0.0, dt * 5.0)
	L["gape"] = move_toward(L["gape"], 1.0 if here else 0.0, dt * 2.2)
	# WHERE HIS EYE IS
	var e: Vector3 = L["e"]
	var to := GULLET + Vector3(0, 10, -10)
	var lids := 1.0
	var spot3 := Vector3(b.spot.x, maxf(B.ground(b.spot), b.level) + 17.0, b.spot.y)
	match b.eye:
		"down":
			to = GULLET.lerp(b.eye_at(b.light), Giant.sm(0.15, 0.9, b.eye_t))
			lids = Giant.sm(0.5, 0.85, b.eye_t)
		"look":
			to = b.eye_at(b.light) + (Vector3(sin(t * 1.9) * 9.0, 7.0 * sin(t * 2.7), 0) if own.is_empty() else Vector3.ZERO)
		"aim":
			# (it draws back over itself, trembles, and is still for a blink)
			var k := Giant.sm(0.0, 0.5, b.eye_t)
			var side := -1.0 if b.spot.x > 24.0 else 1.0
			to = b.eye_at(b.spot) + (Vector3(side * 74.0, 44.0, -56.0) if own.is_empty() else Vector3(side * 26.0, 74.0, -30.0)) * k
			if b.eye_t < 0.58:
				to += Vector3(randf() - 0.5, randf() - 0.5, 0) * 5.0 * k
			lids = 1.0 - 0.4 * k
		"strike":
			var k := pow(clampf(b.eye_t / float(B.EYE["strike"]), 0.0, 1.0), 1.6)
			to = e.lerp(spot3, k)
		"stuck":
			var age: float = b.eye_t
			to = spot3 + Vector3(sin(t * 23.0) * 4.0 * exp(-age * 2.0), 9.0 * absf(sin(age * 15.0)) * exp(-age * 6.0), 0)
			# (it pulls to get free, more and more)
			var end: float = b.stays()
			to += Vector3(sin(t * 30.0) * 3.0, 6.0 * absf(sin(t * 11.0)), 0) * Giant.sm(end - 0.9, end, age)
			lids = Giant.sm(0.15, 0.4, age)
		"up":
			to = spot3.lerp(b.eye_at(b.spot), Giant.sm(0.0, float(B.EYE["up"]), b.eye_t))
		"leave":
			to = b.eye_at(b.spot).lerp(GULLET, Giant.sm(0.0, float(B.EYE["leave"]), b.eye_t))
			lids = 1.0 - Giant.sm(0.2, 0.5, b.eye_t)
	if not own.is_empty() and b.eye in ["aim", "strike", "stuck", "up", "load", "burn", "falls"]:
		# (his own way of it: eye_feast_draw.gd `_eye_in`)
		var was := e
		e = own["eye"].call(b, e)
		L["v"] = ((e - was) / dt).limit_length(260.0) if b.eye == "up" else Vector3.ZERO
	elif b.eye in ["strike", "stuck"]:
		L["v"] = Vector3.ZERO
		e = to
	else:
		var stiff := 110.0 if own.is_empty() or b.eye != "look" else 420.0
		L["v"] += ((to - e) * stiff - L["v"] * (15.0 if stiff < 200.0 else 34.0)) * dt
		e += L["v"] * dt
	L["e"] = e
	if b.eye == "falls" or b.eye == "stuck" and b.spent:
		lids = 0.4
	lids *= 1.0 - 0.8 * clampf(float(G["squeeze"]) * 1.3 - 0.3, 0.0, 1.0)
	if fposmod(t, 3.7) < 0.16 and b.eye == "look":
		lids = 0.1
	L["lids"] = lids


static func _tell(f) -> void:
	var node = now.get("node")
	if node == null or not is_instance_valid(node):
		return
	var b = f.belly
	var m: ShaderMaterial = node.material
	m.set_shader_parameter("t", L["t"])
	m.set_shader_parameter("bile", b.level)
	m.set_shader_parameter("swell", sin(clampf(b.swell / (B.SWELL + B.RISE), 0.0, 1.0) * PI) if b.swell >= 0.0 else (1.0 if f.mode == "retch" else 0.0))
	m.set_shader_parameter("day", L["day"])
	m.set_shader_parameter("hot", L["hot"])
	m.set_shader_parameter("lamp", Vector4(b.light.x, b.light.y, float(B.EYE["r"]) * B.TILE * (1.0 - 0.25 * float(L["hot"])), L["lamp"]))
	m.set_shader_parameter("lamp_eye", b.eye_at(b.light))
	m.set_shader_parameter("slap", Vector4(b.slap_side, clampf(b.slap / float(B.SLAP["warn"]), 0.0, 1.0) * (1.0 - Giant.sm(1.35, 1.9, b.slap)) if b.slap >= 0.0 else 0.0, L["hit"], 0))
	if not own.is_empty():
		own["tell"].call(m, b)
	node.queue_redraw()
	now["dark"].queue_redraw()


# --- UNDER AND OVER THE FIGURES ---

## Under them: whatever of him and of the soldiers is farther than the hero.
static func draw(g, S: Vector2, f, hero_w: Vector2, clock: float) -> void:
	if now.is_empty() or f.belly == null:
		return
	_step(f, clock)
	_tell(f)
	var c: CanvasItem = g.c
	var h := B.to_px(F.world_to_stone(S, hero_w.x, hero_w.y))
	L["hero"] = h
	var b = f.belly
	Giant._off = middle(S) + Vector2(0, roundf(Giant.tip))
	if not own.is_empty():
		Giant._off = Vector2.ZERO
		Giant._xf(c, Transform2D.IDENTITY)
		return
	Giant.pic(c, "gullet", roundi(float(L["gape"]) * 4.0), Transform2D(0.0, on(Vector2(GULLET.x, GULLET.z), GULLET.y).round()))
	# (found: the dark of the eye growing where it will come down, a rim running about it)
	if b.eye in ["aim", "strike"]:
		_mark(c, b.spot, clampf(b.eye_t / float(B.EYE["aim"]), 0.0, 1.0) if b.eye == "aim" else 1.0)
	_splashes(c, false)
	_those(c, f, h, true)
	Giant._off = Vector2.ZERO
	Giant._xf(c, Transform2D.IDENTITY)


static func air(g, S: Vector2, f) -> void:
	if now.is_empty() or f.belly == null or not L.has("hero"):
		return
	var c: CanvasItem = g.c
	var b = f.belly
	Giant._off = middle(S) + Vector2(0, roundf(Giant.tip))
	if own.is_empty():
		_those(c, f, L["hero"], false)
		_splashes(c, true)
	if own.is_empty() and b.eye in ["look", "aim"]:
		_beam(c, b)
	Giant._tab_tex.update(Giant._tab)
	Giant._off = Vector2.ZERO
	Giant._xf(c, Transform2D.IDENTITY)


## The soldiers, the cart and his eye, those behind the hero or those before him, the farthest first.
static func _those(c: CanvasItem, f, h: Vector2, behind: bool) -> void:
	var b = f.belly
	var all: Array = []
	for m in b.men:
		all.append([m.p.y, func(): _man(c, b, m)])
	# (the cart is in his picture; it is laid on once more over whoever is behind it)
	if own.is_empty() and not B.on_cart(h) and b.level < 34.0:
		all.append([B.CART.y + 6.0, func(): Giant.pic(c, "cart", 0, Transform2D.IDENTITY)])
	var ez: float = b.spot.y + 8.0 if b.eye in ["strike", "stuck", "up"] else 900.0
	if b.eye != "away" and own.is_empty():
		all.append([ez, func(): _eye(c, b, h)])
	all = all.filter(func(q): return (q[0] < h.y) == behind)
	all.sort_custom(func(p, q): return p[0] < q[0])
	for q in all:
		q[1].call()


static func _man(c: CanvasItem, b, m) -> void:
	var a := atan2(m.face.x, m.face.y)
	var turn := clampi(roundi(absf(a) / 0.785), 0, 4)
	var D: Array = DOES["walk"]
	var k := 0
	match m.state:
		"walk":
			k = int(fposmod(m.walked, 1.0) * 8.0) % 8
		"wake":
			D = DOES["wake"]
			k = clampi(int(m.t / float(B.MEN["wake"]) * 6.0), 0, 5)
		"strike":
			D = DOES["strike"]
			var w: float = B.MEN["wind"]
			k = clampi(int(m.t / w * 3.0), 0, 2) if m.t < w else clampi(3 + int((m.t - w) / float(B.MEN["after"]) * 3.0), 3, 5)
		"reel":
			D = DOES["fall"]
			k = 1 if m.t < 0.5 else 0
		"fall":
			D = DOES["fall"]
			k = clampi(int(m.t / float(B.MEN["fall"]) * 5.0), 0, 4)
	var up := maxf(B.ground(m.p), minf(b.level - 9.0, 40.0))
	var p := on(m.p, up)
	if m.state == "reel":
		p.y -= 16.0 * maxf(0.0, sin(clampf(m.t / 0.4, 0.0, 1.0) * PI))
	Giant._xf(c, Transform2D.IDENTITY)
	var pts := PackedVector2Array()
	for i in 12:
		pts.append(p + Vector2(cos(i / 12.0 * TAU) * 12.0, sin(i / 12.0 * TAU) * 4.5))
	c.draw_colored_polygon(pts, Color(0.02, 0.01, 0.03, 0.45))
	Giant.pic(c, "drowned", (EACH if m.id % 2 == 0 else 0) + int(D[0]) + turn * int(D[1]) + k, Transform2D(Vector2(-1.0 if a < 0.0 else 1.0, 0), Vector2(0, 1), p.round()))
	if b.level - 1.5 > B.ground(m.p) and m.state != "fall":
		# (the bile about his legs)
		Giant._xf(c, Transform2D.IDENTITY)
		var w := on(m.p, b.level)
		for i in 7:
			c.draw_rect(Rect2((w + Vector2(-13.0 + i * 4.0, 1.0 + 1.6 * sin(float(L["t"]) * 5.0 + i + m.id))).round(), Vector2(4, 2)), Color("#9cc42c") if i % 3 else Color("#d6ea58"))


static func _eye(c: CanvasItem, b, h: Vector2) -> void:
	var t: float = L["t"]
	var e: Vector3 = L["e"]
	var root := GULLET + Vector3(0, 6, -22)
	var d := e - root
	var low: float = clampf((150.0 - e.y) / 130.0, 0.0, 1.0)
	var p1 := root + Vector3(d.x * 0.1, -14.0, 74.0)
	var p2 := e + Vector3(-d.x * 0.25, 40.0 + 96.0 * low, -54.0 - 20.0 * low)
	var tight: float = Giant.sm(0.0, 0.5, b.eye_t) if b.eye == "aim" else 0.0
	var J: Array = []
	for i in 9:
		var k := i / 8.0
		var a := root.lerp(p1, k).lerp(p1.lerp(p2, k), k)
		var q := p1.lerp(p2, k).lerp(p2.lerp(e, k), k)
		var p := a.lerp(q, k)
		var w := sin(k * PI)
		# (as a snake draws itself together: its bends grow as it is about to strike)
		p.x += (sin(t * 2.1 - k * 5.0) * 15.0 + sin(k * TAU * 1.2) * 46.0 * tight * (1.0 if b.spot.x > 24.0 else -1.0)) * w
		p.y += cos(t * 1.7 - k * 4.0) * 7.0 * w
		J.append(p)
	J[8] = e
	var T := Giant.tube(Giant.TONGUE, J, 23.0, 13.0, Vector3(0, -1, 0.4), 1, 0.3 * float(Giant.G.get("hurt", 0.0)), 0.6)
	Giant.draw_shadow(c, T, 0.4)
	Giant._barbs(c, T)
	Giant.draw_tube(c, T)
	Giant._tab_tex.update(Giant._tab)
	var see: Vector2 = on(h) if not b.eye in ["look", "aim"] else on(b.light)
	Giant._great(c, on(Vector2(e.x, e.z), e.y), see, L["lids"])


## Its light: a shaft of it from the eye to where it falls.
static func _beam(c: CanvasItem, b) -> void:
	var k: float = L["lamp"]
	var e: Vector3 = L["e"]
	var from := on(Vector2(e.x, e.z), e.y) + Vector2(0, 5)
	var to := on(b.light, maxf(B.ground(b.light), b.level))
	var r: float = float(B.EYE["r"]) * B.TILE * (1.0 - 0.25 * float(L["hot"]))
	var col := Color(1.0, 0.82, 0.42).lerp(Color(1.0, 0.36, 0.42), L["hot"])
	Giant._xf(c, Transform2D.IDENTITY)
	for q in [[1.0, 0.10], [0.62, 0.10], [0.3, 0.10]]:
		var w: float = r * float(q[0])
		var pts := PackedVector2Array([from + Vector2(-9.0 * q[0], 0)])
		for i in 13:
			var a := PI - i / 12.0 * PI
			pts.append(to + Vector2(cos(a) * w, sin(a) * w * 0.5))
		pts.append(from + Vector2(9.0 * q[0], 0))
		c.draw_colored_polygon(pts, Color(col, float(q[1]) * k * (0.9 + 0.1 * sin(float(L["t"]) * 17.0))))
	# (dust of his going through it)
	for i in 16:
		var u := fposmod(Giant.h(i, 1.0) + float(L["t"]) * 0.07, 1.0)
		var p := from.lerp(to, u) + Vector2((Giant.h(i, 2.0) - 0.5) * r * 1.4 * u, 0)
		c.draw_rect(Rect2(p.round(), Vector2.ONE), Color(col, 0.5 * k))


static func _mark(c: CanvasItem, p: Vector2, k: float) -> void:
	Giant._xf(c, Transform2D.IDENTITY)
	var m := on(p, maxf(B.ground(p), Giant.G.get("lv", -99.0)))
	var r: float = float(B.EYE["hit"]) * B.TILE
	for q in 3:
		var pts := PackedVector2Array()
		for i in 22:
			var a := i / 22.0 * TAU
			pts.append(m + Vector2(cos(a), sin(a) * 0.5) * r * (0.35 + 0.65 * k) * (1.0 - q * 0.2) * (0.95 + 0.1 * Giant.h(i, q)))
		c.draw_colored_polygon(pts, Color(0.03, 0.0, 0.03, 0.12 + 0.2 * k))
	var rim := Color(1.0, 0.32, 0.42).lerp(Color(1.0, 0.82, 0.38), Giant.sm(0.6, 0.9, k))
	for i in 54:
		if Giant.h(i + floorf(float(L["t"]) * 11.0), 3.0) > 0.4:
			var a := i / 54.0 * TAU
			c.draw_rect(Rect2((m + Vector2(cos(a), sin(a) * 0.5) * r).round(), Vector2(3, 1)), rim)


## Where it came down: bile thrown up in tongues, or splinters, or shreds of him.
static func _splashes(c: CanvasItem, front: bool) -> void:
	Giant._xf(c, Transform2D.IDENTITY)
	for s in L["splash"]:
		var t: float = s["t"]
		var m := on(s["p"], maxf(B.ground(s["p"]), 0.0))
		for i in 34:
			var a := Giant.h(i, 1.0) * TAU
			if (sin(a) > 0.0) != front:
				continue
			var out := Vector2(cos(a), sin(a) * 0.5) * (22.0 + (70.0 + 90.0 * Giant.h(i, 2.0)) * t)
			var up := (150.0 + 150.0 * Giant.h(i, 3.0)) * t - 420.0 * t * t
			if up < -4.0:
				continue
			var p := m + out - Vector2(0, up)
			if s["wood"]:
				var w := Vector2(cos(t * 9.0 + i), sin(t * 9.0 + i)) * (4.0 + 5.0 * Giant.h(i, 4.0))
				c.draw_line(p - w, p + w, Color(["#6d4f3b", "#976f4a", "#48352e"][i % 3]), 2.0)
			else:
				var n := 3.0 + 4.0 * Giant.h(i, 5.0) * (1.0 - t)
				c.draw_rect(Rect2(p.round(), Vector2(n * 0.7, n)), Color((["#9cc42c", "#d6ea58", "#62901c"] if s["wet"] else ["#853f3c", "#b5684e", "#5a2630"])[i % 3]))


# --- HIS JAWS SHUT, SEEN FROM WITHIN ---

## Over all of the picture: `view` what is seen of the world (game pixels).
static func jaws(c: CanvasItem, S: Vector2, view: Rect2, f) -> void:
	var W: Dictionary = B.SWALLOW
	var t: float = f.shovel.t if f.mode == "swallow" and f.shovel != null else 99.0
	if f.mode == "belly" and f.ph_t < 0.7:
		c.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		c.draw_rect(view.grow(40.0), Color(0.02, 0.01, 0.025, 1.0 - Giant.sm(0.15, 0.7, f.ph_t)))
		return
	if t < float(W["teeth"]) or t > 90.0:
		return
	# (they come in from over and under, slow at the slit, then shut)
	var k := Giant.sm(W["teeth"], W["slit"], t)
	var gap := lerpf(view.size.y * 0.72, 112.0, k) * (1.0 - pow(clampf((t - float(W["slit"]) - 0.12) / (float(W["shut"]) - float(W["slit"]) - 0.12), 0.0, 1.0), 2.0)) - 26.0 * Giant.sm(W["shut"] - 0.08, W["shut"], t)
	# (the slit is where the hero is: carried between them)
	var at := F.stone_to_world(S, f.carry[0].x, f.carry[0].y) if f.mode == "swallow" and not f.carry.is_empty() else Vector2.INF
	var m := view.get_center() + Vector2(0, 14)
	if at != Vector2.INF:
		m.y = (at.x + at.y) * 8.0 - float(f.carry[1]) - 15.0
	var s := view.size.x / 860.0
	var from := Giant._off
	Giant._off = Vector2.ZERO
	# (what of the hall is left grows dark but in the slit)
	Giant._xf(c, Transform2D.IDENTITY)
	c.draw_rect(view.grow(40.0), Color(0.02, 0.01, 0.02, 0.35 * k + 0.65 * Giant.sm(W["shut"] - 0.15, W["shut"], t)))
	var jit := Vector2(sin(t * 50.0), cos(t * 43.0)) * 2.0 * k
	var up := m + Vector2(0, -gap / 2.0) + jit
	var dn := m + Vector2(0, gap / 2.0) - jit
	Giant._xf(c, Transform2D.IDENTITY)
	c.draw_rect(Rect2(view.position.x - 40.0, view.position.y - 60.0, view.size.x + 80.0, maxf(0.0, up.y - 180.0 * s - view.position.y + 60.0)), Color("#0a040b"))
	c.draw_rect(Rect2(view.position.x - 40.0, dn.y + 180.0 * s, view.size.x + 80.0, maxf(0.0, view.end.y - dn.y + 60.0)), Color("#0a040b"))
	Giant.pic(c, "teeth", 0, Transform2D(Vector2(s, 0), Vector2(0, s), up.round()))
	Giant.pic(c, "teeth", 1, Transform2D(Vector2(s, 0), Vector2(0, s), dn.round()))
	if t >= float(W["shut"]):
		Giant._xf(c, Transform2D.IDENTITY)
		c.draw_rect(view.grow(40.0), Color(0.02, 0.01, 0.025, Giant.sm(W["shut"], W["shut"] + 0.1, t)))
	Giant._off = from
	Giant._xf(c, Transform2D.IDENTITY)


# --- HE THROWS IT ALL UP ---

## A shape of his bile, running (eye_giant.gdshader, red 5).
static func _bile(c: CanvasItem, pts: PackedVector2Array, fast: float, t: float, uv := PackedVector2Array()) -> void:
	if uv.is_empty():
		for p in pts:
			uv.append(p / 64.0)
	var cols := PackedColorArray()
	cols.resize(pts.size())
	cols.fill(Color(5.0, fast, t, 1.0))
	c.draw_polygon(pts, cols, uv, Giant._blank)


## The flood: from within it covers the picture; then, seen from his stone, it comes out of him.
static func flood(c: CanvasItem, view: Rect2, f) -> void:
	var W: Dictionary = B.RETCH
	if f.mode != "retch" or f.ph_t < W["flood"] or f.ph_t > float(W["out"]) + 0.35:
		return
	var k := Giant.sm(W["flood"], W["out"], f.ph_t)
	var off := Giant.sm(W["out"], float(W["out"]) + 0.35, f.ph_t)
	Giant._off = Vector2.ZERO
	Giant._xf(c, Transform2D.IDENTITY)
	for q in 2:
		var pts := PackedVector2Array([view.position + Vector2(-20, view.size.y + 40)])
		var y0: float = view.end.y + 30.0 - (view.size.y + 90.0) * clampf(k * 1.2 - q * 0.05, 0.0, 1.0) + (view.size.y + 90.0) * off
		for i in 61:
			var x := view.position.x - 20.0 + (view.size.x + 40.0) * i / 60.0
			pts.append(Vector2(x, minf(view.end.y + 38.0, y0 + 14.0 * sin(i * 0.33 + f.ph_t * 9.0 + q) + 6.0 * sin(i * 1.3 - f.ph_t * 14.0) + 7.0 * Giant.h(i, floorf(f.ph_t * 15.0)))))
		pts.append(view.end + Vector2(20, 40))
		if q == 0:
			c.draw_colored_polygon(pts, Color("#e4f27a"))
		else:
			_bile(c, pts, -1.6 if off <= 0.0 else 2.0, f.ph_t)
	for i in 60:
		var p := view.position + Vector2(Giant.h(i, 1.0) * view.size.x, view.size.y * (1.0 + Giant.h(i, 2.0) - 1.3 * k + off))
		c.draw_circle(p, 2.0 + 5.0 * Giant.h(i, 3.0), Color("#c4dc3a") if i % 2 else Color("#37580f"))


## On his stone: the rope of it out of his mouth, thick as he is; the lake it makes, gone again; men and timber flung with it.
static func spew(g, S: Vector2, f, over: bool) -> void:
	var W: Dictionary = B.RETCH
	var s: float = f.ph_t - float(W["out"]) if f.mode == "retch" else (f.ph_t if f.last else -1.0)
	if f.mode == "fight" and f.last:
		s = f.time - float(Giant.G.get("spewed", -99.0))
	elif s >= 0.0:
		Giant.G["spewed"] = f.time - s
	if s < 0.0 or s > 6.0:
		return
	var c: CanvasItem = g.c
	var O := Giant.at(S)
	Giant._off = O
	Giant._xf(c, Transform2D.IDENTITY)
	var land := Giant.W(8.6, 5.6)
	if not over:
		# (the lake: spreads, stands, dries from its rim)
		var r := 178.0 * Giant.sm(0.05, 0.7, s) * (1.0 - 0.9 * Giant.sm(2.6, 5.8, s))
		if r > 6.0:
			var m := Giant.on(land)
			for q in 2:
				var pts := PackedVector2Array()
				for i in 72:
					var a := i / 72.0 * TAU
					var lobe := 0.86 + 0.09 * sin(a * 2.0 + 0.7) + 0.07 * sin(a * 5.0 + 2.0) + 0.04 * sin(a * 11.0) + 0.02 * Giant.h(i, 5.0)
					pts.append((m + Vector2(cos(a), sin(a) * 0.4) * (r * lobe - q * 4.0)).round())
				if q == 0:
					c.draw_colored_polygon(pts, Color("#c4dc3a"))
				else:
					_bile(c, pts, 0.12, s)
			for i in 24:
				var a := Giant.h(i, 1.0) * TAU
				var p := m + Vector2(cos(a), sin(a) * 0.4) * r * 0.8 * Giant.h(i, 2.0)
				c.draw_circle(p, (1.5 + 3.0 * Giant.h(i, 3.0)) * fposmod(s * 0.8 + Giant.h(i, 4.0), 1.0), Color("#dcee70"))
		Giant._off = Vector2.ZERO
		Giant._xf(c, Transform2D.IDENTITY)
		return
	if s < 1.0:
		# (a fall of it as wide as his throat, wider as it comes; torn at both sides; it lands, and is cut off behind)
		var mouth: Vector2 = Giant.G.get("at", {}).get("mouth", Vector2(0, -86))
		var from := Vector2(float(Giant.G["bx"]), 0.0) + mouth + Vector2(0, -6)
		var to := Giant.on(land)
		var head := clampf(s / 0.2, 0.0, 1.0)
		var tail := clampf((s - 0.62) / 0.36, 0.0, 1.0)
		if head - tail > 0.05:
			var left := PackedVector2Array()
			var right := PackedVector2Array()
			var ul := PackedVector2Array()
			var ur := PackedVector2Array()
			var L0 := from.distance_to(to)
			for i in 25:
				var k := lerpf(tail, head, i / 24.0)
				var y := lerpf(from.y, to.y, k * k * 0.55 + k * 0.45)
				var x := lerpf(from.x, to.x, k) + 3.0 * sin(k * 8.0 - s * 26.0)
				var w := lerpf(24.0, 66.0, pow(k, 1.4)) * (0.6 if i == 0 else 1.0)
				var a := w + 5.0 * sin(i * 1.7 - s * 40.0) + 6.0 * Giant.h(i, floorf(s * 20.0))
				var b := w + 5.0 * sin(i * 2.1 - s * 36.0) + 6.0 * Giant.h(i, floorf(s * 20.0) + 7.0)
				left.append(Vector2(x - a, y))
				right.append(Vector2(x + b, y))
				ul.append(Vector2(-a, k * L0) / 64.0)
				ur.append(Vector2(b, k * L0) / 64.0)
			right.reverse()
			ur.reverse()
			var rim := PackedVector2Array()
			for p in left:
				rim.append(p + Vector2(-3, 0))
			for p in right:
				rim.append(p + Vector2(3, 0))
			c.draw_colored_polygon(rim, Color("#dcee70"))
			left.append_array(right)
			ul.append_array(ur)
			_bile(c, left, 5.0, s, ul)
			# (where it comes down: thrown up round it)
			if head >= 1.0:
				for i in 60:
					var a := Giant.h(i, 11.0) * TAU
					var q := fposmod(s * 2.4 + Giant.h(i, 12.0), 1.0)
					var p := to + Vector2(cos(a) * (56.0 + 80.0 * q), sin(a) * (20.0 + 30.0 * q) - 150.0 * q * (1.0 - q) * Giant.h(i, 13.0))
					c.draw_rect(Rect2(p.round(), Vector2(3 + i % 4, 3 + i % 5)), Color(["#c4dc3a", "#8bb01e", "#f2fca0"][i % 3]))
	Giant._xf(c, Transform2D.IDENTITY)
	for i in 46:
		var u := s - 0.12 - 0.5 * Giant.h(i, 1.0)
		if u < 0.0 or u > 1.1:
			continue
		var a := (Giant.h(i, 2.0) - 0.5) * 2.6
		var p := Giant.on(Vector3(sin(a) * 210.0 * u, maxf(2.0, 120.0 + 120.0 * u - 320.0 * u * u), 90.0 + cos(a) * 160.0 * u))
		if i < 7:
			# (men)
			Giant.pic(c, "men", i, Transform2D(a * 2.0 + u * 5.0 * (1.0 if i % 2 else -1.0), p.round()), 1.0 - Giant.sm(0.95, 1.1, u))
			Giant._xf(c, Transform2D.IDENTITY)
		elif i < 18:
			var w := Vector2(cos(a * 3.0 + u * 8.0), sin(a * 3.0 + u * 8.0)) * (9.0 + 9.0 * Giant.h(i, 3.0))
			c.draw_line(p - w, p + w, Color("#1d1412"), 5.0)
			c.draw_line(p - w, p + w, Color(["#6d4f3b", "#976f4a"][i % 2]), 3.0)
		else:
			c.draw_rect(Rect2(p.round(), Vector2(3 + i % 3, 4 + i % 4)), Color(["#8bb01e", "#c4dc3a", "#557a14"][i % 3]))
	Giant._off = Vector2.ZERO
	Giant._xf(c, Transform2D.IDENTITY)
