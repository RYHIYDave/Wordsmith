## WHAT THE BROKEN TUSK'S FOUR THROW AND THROW UP (perils.gd's marks of kind "a1", through act1/marks.gd OWN, "jungle"):
##   jungle:throw    what the thief has thrown: in the air from its hand (`a`, `b`: the screen's dots) to where it lands at `hit`; there a skull hops, a coal hisses out, a fruit bursts. `c`: which of the three.
##                   (Its red field, and its harm, are perils.gd's own `warn`.)
##   jungle:net      the hunter's net: it opens in the air, wide and slow, and comes down on whoever is there. Then it is
##   jungle:netted   over the hero: he hangs there till he swipes, or it tears a moment later (`held` whom); two rags of it lie on the ground a while.
##   jungle:leaves, jungle:splash, jungle:stones   `a` how many, `c` how far or how high.
extends RefCounted

const OnGround := preload("res://scripts/on_ground.gd")
const Iso := preload("res://scripts/iso.gd")
const Act1 := preload("res://scripts/act1/act1.gd")
const DIR := "res://assets/junglefolk"
const LEAF: Array[Color] = [Color("#1e5634"), Color("#307230"), Color("#4c8e32"), Color("#74aa38"), Color("#a8c446"), Color("#e3b254")]
const WATER: Array[Color] = [Color("#1c5a6a"), Color("#3a8a92"), Color("#7cc0bc"), Color("#d4f0e4")]
const STONE: Array[Color] = [Color("#42485c"), Color("#5c646e"), Color("#767e7e"), Color("#a8aa98")]
const JUICE: Array[Color] = [Color("#961a2e"), Color("#e4443c"), Color("#f89c84")]
static var _pics = null


static func _h(i: int, a: int, s: float) -> float:
	return fposmod(sin(i * 127.1 + a * 311.7 + s * 74.7) * 43758.5453, 1.0)


static func _px(p: Vector2) -> Vector2:
	return Iso.to_screen(p.x, p.y)


## A picture of what is thrown: {tex, off}.
static func thing(list: String, i: int) -> Dictionary:
	if _pics == null:
		_pics = {}
		var j: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/jungle_things.json"))
		var names: Array = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))["jungle_things"]["lists"].map(func(l): return l["name"])
		var sheets: Array = j["sheets"].map(func(n): return load("%s/%s" % [DIR, n]))
		for k in range(0, j["at"].size(), 4):
			var f: Array = j["frames"][int(j["at"][k + 3])]
			var q: Dictionary = j["parts"][int(f[5])]
			var T := AtlasTexture.new()
			T.atlas = sheets[int(f[0])]
			T.region = Rect2(f[1], f[2], f[3], f[4])
			_pics["%s%d" % [names[int(j["at"][k + 1])], int(j["at"][k + 2])]] = {"tex": T, "off": -Vector2(q["ax"], q["ay"]) * 2.0}
	return _pics["%s%d" % [list, i]]


## (a Sprite2D of the mark's own among what stands, or over it all)
static func _sprite(P, p: Dictionary, key := "node") -> Sprite2D:
	if p.has(key) and is_instance_valid(p[key]):
		return p[key]
	var S := Sprite2D.new()
	S.centered = false
	S.material = load("res://scripts/junglefolk/folk.gd").ink()
	S.set_meta("anew", true)
	P.stands.add_child(S)
	p[key] = S
	return S


static func gone(_P, p: Dictionary) -> void:
	for k in ["node", "shade"]:
		if p.has(k) and is_instance_valid(p[k]):
			p[k].queue_free()
		p.erase(k)
	if p.has("held") and is_instance_valid(p["held"]) and str(p["a1"]) == "jungle:netted":
		p["held"].root_t = 0.0


static func stands(_P, _p: Dictionary) -> void:
	pass


static func spots(_P, _p: Dictionary) -> void:
	pass


## The mark of the net that holds the hero now; null: none does.
static func netted(P):
	for p in P.list:
		if str(p.get("a1", "")) == "jungle:netted" and not p.has("free"):
			return p
	return null


static func step(P, p: Dictionary, _dt: float) -> bool:
	var t: float = p["t"]
	var hit := float(p["hit"])
	var at := Vector2(p["x"], p["y"])
	var on := true
	match str(p["a1"]):
		"jungle:throw":
			if t >= hit and int(p["done"]) == 0:
				p["done"] = 1
				P.sfx.play(["jun_mon_skull", "jun_mon_coal", "jun_mon_fruit"][int(p["c"])], linear_to_db(0.8))
			_fly(P, p, t, hit, at)
		"jungle:net":
			if t >= hit and int(p["done"]) == 0:
				p["done"] = 1
				_lands(P, p, at)
				if p.has("caught"):
					on = false
			_net_pic(P, p, t, hit, at)
		"jungle:netted":
			on = _holds(P, p, t)
	on = on and t < float(p["dur"])
	if not on:
		gone(P, p)
	return on


# --- the thief's ---

static func _fly(P, p: Dictionary, t: float, hit: float, at: Vector2) -> void:
	var S := _sprite(P, p)
	var what: String = ["skull", "coal", "fruit"][int(p["c"])]
	var to := _px(at) - Vector2(0, 8)
	var from := Vector2(p["a"], p["b"])
	if t < hit:
		var k := t / hit
		var pic := thing(what, posmod(int(t * 17.0 + float(p["d"])), 8))
		var o := from.lerp(to, k) - Vector2(0, 4.0 * 62.0 * k * (1.0 - k))
		S.texture = pic["tex"]
		S.position = to + Vector2(0, 8)
		S.offset = (o - S.position + pic["off"]).round()
		S.z_index = 1
		return
	S.z_index = 0
	var u := t - hit
	if what == "skull":
		# (it hops three times on, and lies)
		var way := (to - from).normalized() * 26.0
		var x := clampf(u / 0.4, 0.0, 1.0)
		var up := 0.0
		for q in [[0.0, 0.13, 13.0], [0.13, 0.22, 7.0], [0.22, 0.29, 3.0]]:
			if u >= q[0] and u < q[1]:
				var v: float = (u - q[0]) / (q[1] - q[0])
				up = q[2] * 4.0 * v * (1.0 - v)
		var pic := thing("skull", posmod(int(minf(u, 0.4) * 14.0 + float(p["d"])), 8))
		S.texture = pic["tex"]
		S.position = (_px(at) + way * x).round()
		S.offset = pic["off"] - Vector2(0, roundf(up) + 7.0)
	elif what == "coal":
		var pic := thing("coal", posmod(int(float(p["d"])), 8))
		S.texture = pic["tex"]
		S.position = _px(at).round()
		S.offset = pic["off"] - Vector2(0, 6)
	else:
		S.visible = false
	S.modulate.a = clampf((float(p["dur"]) - t) / 0.2, 0.0, 1.0)


# --- the hunter's ---

static func _net_pic(P, p: Dictionary, t: float, hit: float, at: Vector2) -> void:
	if p.has("caught"):
		return
	var S := _sprite(P, p)
	var to := _px(at)
	if t < hit:
		var k := t / hit
		var pic := thing("net", posmod(int(t * 20.0), 8))
		var o := Vector2(p["a"], p["b"]).lerp(to - Vector2(0, 10), k) - Vector2(0, 4.0 * 64.0 * k * (1.0 - k))
		S.texture = pic["tex"]
		# (it opens as it flies)
		var big := lerpf(0.34, 1.0, sqrt(clampf(k * 1.5, 0.0, 1.0)))
		S.position = to + Vector2(0, 20)
		S.scale = Vector2(big, big)
		S.offset = ((o - S.position) / big + pic["off"]).round()
		S.z_index = 1
		return
	S.scale = Vector2.ONE
	S.z_index = 0
	var pic := thing("torn", 0) if int(p["done"]) > 1 else thing("net", 0)
	S.texture = pic["tex"]
	S.position = to - Vector2(0, 30)
	S.offset = pic["off"] + Vector2(0, 30.0)
	# (lain, it lies on the ground, not over a wall)
	OnGround.cut(S, P.map, 8.0)
	S.modulate.a = clampf((float(p["dur"]) - t) / 0.4, 0.0, 1.0)


## It comes down: over him; over one or two of his own.
static func _lands(P, p: Dictionary, at: Vector2) -> void:
	var src = p.get("src")
	P.sfx.play("jun_hun_net_land", linear_to_db(1.0))
	var h = P.hero
	if h != null and h.alive and h.world.distance_to(at) <= float(p["c"]) + 0.15 and Act1.open_to(h) and netted(P) == null:
		p["caught"] = true
		h.root_t = maxf(h.root_t, float(p["holds"]))
		h.kick(4.0)
		h._tell({"t": "text", "x": h.world.x, "y": h.world.y, "text": "Swipe!", "color": "#ff8a80"})
		P.list.append({"kind": "a1", "a1": "jungle:netted", "x": h.world.x, "y": h.world.y, "fx": 1.0, "fy": 0.0, "t": 0.0, "hit": float(p["holds"]), "dur": float(p["holds"]) + 2.2, "dmg": 0.0, "done": 0, "a": 0.0, "b": 0.0, "c": 0.0, "d": 0.0,
			"hand": 1, "src": null, "by": p["by"], "fig": null, "held": h})
	if src == null or not is_instance_valid(src):
		return
	var n := 0
	for m in src.mgr.list:
		if n < 4 and is_instance_valid(m) and not m.dead and m != src and not m.boss and m.r < 0.9 and not Act1.away(m) and m.world.distance_to(at) <= float(p["c"]):
			m.stun_for(float(p["foes"]), "", true)
			n += 1
	if n > 0:
		p["dur"] = maxf(float(p["dur"]), float(p["hit"]) + float(p["foes"]) + 0.4)


## It holds him till he swipes, or till it tears.
static func _holds(P, p: Dictionary, t: float) -> bool:
	var h = p["held"]
	if h == null or not is_instance_valid(h) or not h.alive:
		return false
	var S := _sprite(P, p)
	if not p.has("free"):
		S.position = _px(h.world) + Vector2(0, 1)
		var pic := thing("over", 0)
		S.texture = pic["tex"]
		# (he struggles in it)
		var w := sin(t * 23.0) * (1.6 if t < 0.35 else 0.8)
		S.offset = pic["off"] + Vector2(roundf(w), 0)
		S.scale = Vector2(1.0, lerpf(1.25, 1.0, clampf(t / 0.12, 0.0, 1.0)))
		if h._act == "lunge" or t >= float(p["hit"]):
			p["free"] = t
			p["x"] = h.world.x
			p["y"] = h.world.y
			h.root_t = 0.0
			P.sfx.play("jun_hun_net_tear", linear_to_db(1.0))
			P.list.append({"kind": "a1", "a1": "jungle:leaves", "x": h.world.x, "y": h.world.y, "fx": 1.0, "fy": 0.0, "t": 0.0, "hit": 0.0, "dur": 0.8, "dmg": 0.0, "done": 0, "a": 8.0, "b": t, "c": 30.0, "d": 0.0, "hand": 1, "src": null, "by": p["by"], "fig": null})
		return true
	var u := t - float(p["free"])
	var pic := thing("torn", 0)
	S.scale = Vector2.ONE
	S.texture = pic["tex"]
	S.position = _px(Vector2(p["x"], p["y"])) - Vector2(0, 26)
	S.offset = pic["off"] + Vector2(0, 26)
	S.modulate.a = clampf((1.7 - u) / 0.5, 0.0, 1.0)
	return u < 1.7


# --- drawn on the floor, and over all that stands ---

static func draw(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var hit := float(p["hit"])
	var at := _px(Vector2(p["x"], p["y"]))
	match str(p["a1"]):
		"jungle:throw", "jungle:net":
			# (its shade runs before it over the ground)
			if t < hit:
				var k := t / hit
				var o := Vector2(p["a"], p["b"]).lerp(at, k)
				o.y = maxf(o.y, lerpf(float(p["b"]) + 60.0, at.y, k))
				var r := lerpf(3.0, 9.0, k) if str(p["a1"]) == "jungle:throw" else lerpf(14.0, 46.0, k)
				P.draw_set_transform(o.round(), 0.0, Vector2(1.0, 0.5))
				P.draw_circle(Vector2.ZERO, r, Color(0.06, 0.1, 0.12, 0.42))
				P.draw_set_transform(Vector2.ZERO)


static func air(_P, c: CanvasItem, p: Dictionary) -> void:
	var t: float = p["t"]
	var at := _px(Vector2(p["x"], p["y"]))
	var s: float = p["b"]
	match str(p["a1"]):
		"jungle:throw":
			var u := t - float(p["hit"])
			if u < 0.0:
				if int(p["c"]) == 1:
					# (a hot coal leaves sparks)
					var k := t / float(p["hit"])
					for i in 5:
						var q := maxf(0.0, k - 0.035 * (i + 1))
						var o: Vector2 = Vector2(p["a"], p["b"]).lerp(at - Vector2(0, 8), q) - Vector2(0, 4.0 * 62.0 * q * (1.0 - q))
						c.draw_rect(Rect2((o + Vector2(_h(i, 1, floorf(t * 20.0)) * 8.0 - 4.0, _h(i, 2, floorf(t * 20.0)) * 8.0 - 4.0)).round(), Vector2(3, 3) if i < 2 else Vector2(2, 2)), [Color("#fff0a0"), Color("#ffb070"), Color("#f68832")][i % 3])
				return
			match int(p["c"]):
				1:
					for i in 9:
						var v := clampf(u / 0.7, 0.0, 1.0)
						var o := at + Vector2((_h(i, 3, p["d"]) - 0.5) * 22.0 + 8.0 * v * sin(i + u * 6.0), -6.0 - (26.0 + 26.0 * _h(i, 4, p["d"])) * v)
						c.draw_rect(Rect2((o / 2.0).round() * 2.0, Vector2(4, 4) if v < 0.5 else Vector2(2, 2)), Color(0.86, 0.88, 0.82, 0.8 * (1.0 - v)))
				2:
					_burst(c, at, u, 16, 30.0, JUICE, float(p["d"]), 0.42)
		"jungle:leaves":
			_burst(c, at, t, int(p["a"]), float(p["c"]), LEAF, s, 0.85, 0.35)
		"jungle:splash":
			_burst(c, at, t, int(p["a"]), float(p["c"]), WATER, s, 0.55)
		"jungle:stones":
			for i in int(p["a"]):
				var a := _h(i, 1, s) * TAU
				var v := 26.0 + 50.0 * _h(i, 2, s)
				var up := float(p["c"]) * (0.5 + 0.5 * _h(i, 3, s))
				var long := 0.34 + 0.2 * _h(i, 4, s)
				var k := minf(1.0, t / long)
				var o := at + Vector2(cos(a), sin(a) * 0.5) * v * k - Vector2(0, 4.0 * up * k * (1.0 - k) + 30.0 * (1.0 - k))
				var z := 4.0 + 2.0 * floorf(3.0 * _h(i, 5, s))
				var A := clampf((2.2 - t) / 0.5, 0.0, 1.0)
				o = (o / 2.0).round() * 2.0
				c.draw_rect(Rect2(o - Vector2(z / 2.0, z), Vector2(z, z)), Color(STONE[1], A))
				c.draw_rect(Rect2(o - Vector2(z / 2.0, z), Vector2(z - 2.0, 2)), Color(STONE[3], A))
				c.draw_rect(Rect2(o - Vector2(z / 2.0, 2), Vector2(z, 2)), Color(STONE[0], A))


## A handful of it thrown out and falling: `long` seconds; `float_`: how much of it hangs in the air.
static func _burst(c: CanvasItem, at: Vector2, t: float, n: int, size: float, C: Array[Color], s: float, long: float, float_ := 0.0) -> void:
	for i in n:
		var l := long * (0.6 + 0.4 * _h(i, 4, s))
		var k := t / l
		if k > 1.0 or k < 0.0:
			continue
		var a := _h(i, 1, s) * TAU
		var o := at + Vector2(cos(a), sin(a) * 0.5) * size * (0.35 + 0.65 * _h(i, 2, s)) * (1.0 - (1.0 - k) * (1.0 - k)) - Vector2(0, size * (0.5 + 0.7 * _h(i, 3, s)) * 4.0 * k * (1.0 - k) * (1.0 - 0.4 * float_) + 6.0)
		if float_ > 0.0:
			o.x += 5.0 * sin(t * 9.0 + i)
		var z := 4.0 if _h(i, 5, s) > 0.45 and k < 0.7 else 2.0
		c.draw_rect(Rect2((o / 2.0).round() * 2.0, Vector2(z, 2.0 if float_ > 0.0 and sin(t * 14.0 + i) > 0.0 else z)), Color(C[int(_h(i, 6, s) * (C.size() - 0.01))], minf(1.0, (1.0 - k) * 3.0)))
