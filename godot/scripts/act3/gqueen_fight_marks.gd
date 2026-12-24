## WHAT THE QUEEN OF GLASS LAYS ON THE FLOOR IN HER NEW FIGHT (act3/gqueen_fight.gd, off with it), all of it of her own stuff:
##   gqueen:f_rake     where the comb will come down: five scratches start in the floor before her, and run on till it does.
##   gqueen:f_furrow   five straight scars of its teeth; the slabs they cross break loose along their joints and tip up, cold light under them, and settle again;
##                     while they stand open they bite whoever stands on them.
##   gqueen:f_lash     where her train will sweep: half a circle scored in the floor, and the sparks and chips it throws along its edge.
##   gqueen:f_line     HER LINE: the squares freeze one after another, then she is over them, splinters fly up behind her, and the ice stays a while:
##                     whoever goes on it slides.
##   gqueen:f_pawn     one of her pieces: it hops square by square at him, and goes over slantwise.
##   gqueen:f_second   the second queen, of glass: one blow with a comb of her own, and she breaks.
##   gqueen:f_door     the glass she walks into.
##   gqueen:f_ring     THE RING OF MIRRORS. In five he stands beside her pale likeness; in one she stands dark and alone.
##   gqueen:f_splinters  the glass of one that was not hers, flying at him who broke it.
##   gqueen:f_sun      three glasses, the dust that shines along the light's way, and the light, leg by leg.
##   gqueen:f_end      her last glass, that cracks as she does.
## Every standing glass (also the twelve of her hall, `stand_hall`): act3/gqueen_things.gd.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const GP := preload("res://scripts/act2/gp.gd")
const A1 := preload("res://scripts/act1/act1.gd")

const VENOM: Array[Color] = [Color("#0c0418"), Color("#4c1068"), Color("#962aaa"), Color("#d860e0"), Color("#fcd6ff")]
const ICE: Array[Color] = [Color("#16225c"), Color("#3a58a8"), Color("#7ca0e2"), Color("#c4dcfc"), Color("#fafdff")]
const RAKE_LONG := 2.3
## (how long the floor stands open after the comb)
const SETTLES := 1.5
const RAKE_HALF := 0.5
const STAYS := 3.6
const MELT := 0.7
const BITE := {"every": 0.7, "half": 0.7}
const Things := preload("res://scripts/act3/gqueen_things.gd")
const PAWN := {"life": 3, "hop": 0.34, "high": 30.0, "idle": 0.35, "lean": 0.55, "fall": 0.17, "r": 1.0, "steps": 7, "most": 17.0, "gap": 0.45}
const SECOND := {"rise": 0.55, "hit": 1.29, "long": 1.85, "reach": 2.3}
const RING := {"r": 3.3, "n": 6, "rise": 0.4, "long": 6.4, "shake": 1.3, "aim": 0.55, "life": 2, "hit": 0.8, "wrong": 0.5, "flies": 0.3}
const SUN := {"rise": 0.45, "from": 0.45, "throws": 1.75, "leg": 0.25, "over": 3.4, "half": 0.5, "every": 1.2, "hit": 0.3, "gone": 0.5}
const END := {"crack": 1.3, "parts": 3.42}
const GOLD: Array[Color] = [Color("#46283c"), Color("#966046"), Color("#ecb254"), Color("#ffe8a0"), Color("#fffffa")]


static func any(m, name: String) -> bool:
	return m.mgr.perils.list.any(func(p): return str(p.get("a1", "")) == name and p.get("src") == m)


static func _glass() -> GDScript:
	return load("res://scripts/gqueen_anew.gd")


static func _free(p: Dictionary, key: String) -> void:
	var n = p.get(key)
	if n != null and is_instance_valid(n):
		n.queue_free()
	p.erase(key)


static func _acting(p: Dictionary) -> bool:
	var src = p.get("src")
	return src != null and is_instance_valid(src) and not src.dead and src.h2 != null and src.h2.act != null and is_same(src.h2.act, p["act"])


static func _fx() -> GDScript:
	return load("res://scripts/act3/gqueen_fight.gd")


static func step(P, p: Dictionary, dt: float) -> bool:
	var hero = P.hero
	match str(p["a1"]):
		"gqueen:f_rake":
			return _acting(p) and float(p["src"].h2.act["t"]) < 0.76
		"gqueen:f_lash":
			if not _acting(p) and float(p["t"]) < 0.5:
				return false
		"gqueen:f_furrow":
			var f := Vector2(p["fx"], p["fy"])
			var d: Vector2 = hero.world - Vector2(p["x"], p["y"])
			var t: float = p["t"]
			if t > 0.25 and t < SETTLES and hero.alive and t >= float(p["a"]) and d.dot(f) > -0.2 and d.dot(f) < RAKE_LONG and absf(d.x * f.y - d.y * f.x) < float(BITE["half"]) and A1.open_to(hero):
				p["a"] = t + float(BITE["every"])
				P._hurt(p, p["dmg"], Vector2(p["x"], p["y"]), "", true)
		"gqueen:f_line":
			if float(p["left"]) < 0.0:
				var src = p["src"]
				if not is_instance_valid(src) or src.dead or src.h2 == null or src.h2.act == null or not (src.h2._id() in ["gqueen:line", "gqueen:fly"]):
					# (she is over it, or never went)
					p["left"] = 0.0
				elif src.h2._id() == "gqueen:fly" and not p.has("gone_at"):
					p["gone_at"] = p["t"]
			else:
				p["left"] = float(p["left"]) + dt
				_slides(P, p, dt)
			_ice(P, p)
			if float(p["left"]) > STAYS + MELT:
				gone(P, p)
				return false
		"gqueen:f_pawn":
			if not _pawn(P, p, dt):
				gone(P, p)
				return false
		"gqueen:f_second":
			if not _second(P, p):
				gone(P, p)
				return false
		"gqueen:f_door":
			if not _door(P, p, dt):
				gone(P, p)
				return false
		"gqueen:f_ring":
			if not _ring(P, p, dt):
				gone(P, p)
				return false
		"gqueen:f_sun":
			if not _sun(P, p, dt):
				gone(P, p)
				return false
		"gqueen:f_splinters":
			if not p["done"] and float(p["t"]) >= float(RING["flies"]):
				p["done"] = 1
				if hero.alive and hero.world.distance_to(Vector2(p["x"], p["y"])) < 0.8 and A1.open_to(hero):
					P._hurt(p, p["dmg"], p["from"])
				shards(P, Vector2(p["x"], p["y"]), 5, 0.8)
		"gqueen:f_end":
			_end(P, p)
			if float(p["t"]) >= float(p["dur"]):
				gone(P, p)
	return float(p["t"]) < float(p["dur"])


static func gone(_P, p: Dictionary) -> void:
	_free(p, "node")
	_free(p, "beam")
	for g in p.get("panes", []):
		if is_instance_valid(g):
			g.queue_free()
	p["panes"] = []


## How far square `i` of a line is frozen, 0 to 1.
static func frozen(p: Dictionary, i: int) -> float:
	var LN: Dictionary = _fx().LN
	var k := clampf((float(p["t"]) - i * float(LN["each"])) / 0.15, 0.0, 1.0)
	if float(p["left"]) >= 0.0:
		k = minf(k, clampf((STAYS + MELT - float(p["left"]) - 0.12 * GP.hash(i, 3, 5)) / MELT, 0.0, 1.0))
	return k


## (on the ice he goes on the way he went)
static func _slides(P, p: Dictionary, dt: float) -> void:
	var hero = P.hero
	var on := Vector2i(floori(hero.world.x), floori(hero.world.y))
	var src = p["src"]
	if not (on in p["line"]) or not hero.alive or not is_instance_valid(src) or src.h2 == null:
		p["slip"] = Vector2.ZERO
		return
	var v: Vector2 = src.h2.a1.get("hv", Vector2.ZERO)
	var s: Vector2 = p.get("slip", Vector2.ZERO)
	s = s.lerp(v, minf(1.0, 1.6 * dt)) if v.length() > 0.5 else s.move_toward(Vector2.ZERO, 2.2 * dt)
	p["slip"] = s
	var go := s * 0.4 * dt
	for ax in [Vector2(go.x, 0), Vector2(0, go.y)]:
		if hero.monsters.clear(hero.world.x + ax.x, hero.world.y + ax.y, 0.3, false):
			hero.world += ax


static func _ice(P, p: Dictionary) -> void:
	var n = p.get("node")
	if n == null or not is_instance_valid(n):
		n = Ice.new()
		n.p = p
		P.add_child(n)
		# (under her train)
		P.move_child(n, 0)
		p["node"] = n
	n.queue_redraw()


class Ice extends Node2D:
	var p: Dictionary
	static var _mat: ShaderMaterial

	func _init() -> void:
		if _mat == null:
			_mat = ShaderMaterial.new()
			_mat.shader = Shader.new()
			_mat.shader.code = """
shader_type canvas_item;
render_mode unshaded;
// a square of her floor gone to ice: white rime at its edge, clear and streaked in its middle. UV: in it, -1 to 1 either way; COLOR: r how far, g which.
varying vec2 wp;
float h(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
float sn(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void vertex() { wp = VERTEX; }
void fragment() {
	vec2 q = floor(wp) + 0.5;
	float u = max(abs(UV.x), abs(UV.y));
	float rime = u + 0.24 * (sn(q / vec2(6.0, 3.0) + COLOR.g * 90.0) - 0.5);
	if (rime <= 1.0 - COLOR.r * 1.06) discard;
	float s = mod(floor((q.x + 2.0 * q.y) / 6.0), 4.0);
	vec3 c = rime > 0.86 ? vec3(0.98, 0.992, 1.0) : rime > 0.66 ? vec3(0.77, 0.863, 0.988) : s < 1.5 ? vec3(0.70, 0.80, 0.96) : vec3(0.44, 0.57, 0.85);
	COLOR = vec4(c, rime > 0.66 ? 0.94 : 0.72);
}
"""
		material = _mat

	func _draw() -> void:
		var FM = load("res://scripts/act3/gqueen_fight_marks.gd")
		var L: Array = p["line"]
		for i in range(1, L.size()):
			var k: float = FM.frozen(p, i)
			if k <= 0.0:
				continue
			var s: Vector2i = L[i]
			var pts := PackedVector2Array([Iso.to_screen(s.x, s.y), Iso.to_screen(s.x + 1, s.y), Iso.to_screen(s.x + 1, s.y + 1), Iso.to_screen(s.x, s.y + 1)])
			var c := Color(k, GP.hash(s.x, s.y, 9), 0, 1)
			draw_primitive(pts, PackedColorArray([c, c, c, c]), PackedVector2Array([Vector2(-1, -1), Vector2(1, -1), Vector2(1, 1), Vector2(-1, 1)]))


# --- HER PIECES ---

## Where the three would stand, and the way they go: [[square, way], ...].
static func rows(m, to: Vector2) -> Array:
	var d: Vector2 = to - m.world
	var f := Vector2i(int(signf(d.x)), 0) if absf(d.x) >= absf(d.y) else Vector2i(0, int(signf(d.y)))
	var n := Vector2i(-f.y, f.x) * (1 if m.world.x + m.world.y > to.x + to.y else -1)
	var PT: Dictionary = _fx().PT
	var out: Array = []
	for k in PT["off"]:
		# (their row two squares short of him, on the files either side of his, and one farther out: one hop, and they are at him)
		var s := Vector2i(floori(to.x), floori(to.y)) - f * int(PT["ahead"]) + n * int(k)
		if m.mgr.clear(s.x + 0.5, s.y + 0.5, 0.35, false):
			out.append([s, f])
	return out


static func _mid(s: Vector2i) -> Vector2:
	return Vector2(s) + Vector2(0.5, 0.5)


static func _pawn(P, p: Dictionary, dt: float) -> bool:
	var hero = P.hero
	var src = p["src"]
	var s: Vector2i = p["sq"]
	var f: Vector2i = p["way"]
	p["s"] = float(p["s"]) + dt
	var u: float = p["s"]
	var st: String = p["st"]
	var up := 0.0
	var at := _mid(s)
	var pic := "pawn"
	var shake := 0.0
	var live: bool = src != null and is_instance_valid(src) and not src.dead and not p.get("over", false)
	if not live or float(p["t"]) > float(PAWN["most"]):
		_burst(P, p, at)
		return false
	# (she goes through it: her own doing)
	if src.h2._id() == "gqueen:fly" and src.world.distance_to(at) < 0.8:
		_burst(P, p, at)
		return false
	match st:
		"rise":
			if u >= 0.45:
				p["st"] = "stand"
				p["s"] = 0.0
				_lands(P, p, at)
		"stand":
			var side := 0
			if u > 0.2 and hero.alive:
				for k in [-1, 1]:
					if hero.world.distance_to(_mid(s + f + Vector2i(-f.y, f.x) * k)) < 0.72:
						side = k
			if side != 0:
				p["st"] = "lean"
				p["s"] = 0.0
				p["side"] = side
			elif u > float(PAWN["idle"]):
				# (he has gone by it, or it by him: it is the same all round, and comes after him the other way)
				var off: Vector2 = hero.world - at
				if off.dot(Vector2(f)) < 0.4:
					p["way"] = Vector2i(int(signf(off.x)), 0) if absf(off.x) >= absf(off.y) else Vector2i(0, int(signf(off.y)))
					f = p["way"]
				p["s"] = 0.0
				var to := s + f
				if hero.world.distance_to(_mid(to)) < 0.8:
					# (he stands straight before it: it cannot)
					p["st"] = "stuck"
				elif not hero.monsters.clear(to.x + 0.5, to.y + 0.5, 0.3, false) or int(p["steps"]) >= int(PAWN["steps"]):
					if not src.h2.a1.get("second", false) and int(p["steps"]) >= 3:
						src.h2.a1["second"] = true
						src.h2.peril(src, "gqueen:f_second", at, src.h2.hers(src, "second", {"dur": 9.0, "dmg": float(p["dmg"]) * 1.15}))
					_burst(P, p, at)
					return false
				else:
					p["st"] = "hop"
		"stuck":
			shake = 1.6
			if u > 0.35:
				p["st"] = "stand"
				p["s"] = 0.3
		"hop":
			# (it gathers itself, is up at once, hangs, and comes down with all its weight)
			var k := clampf((u - 0.1) / float(PAWN["hop"]), 0.0, 1.0)
			at = _mid(s).lerp(_mid(s + f), k)
			up = float(PAWN["high"]) * (1.0 - pow(2.0 * k - 1.0, 2.0)) if k < 0.5 else float(PAWN["high"]) * (1.0 - pow(2.0 * k - 1.0, 3.0))
			if k >= 1.0:
				p["sq"] = s + f
				p["steps"] = int(p["steps"]) + 1
				p["st"] = "stand"
				p["s"] = 0.0
				up = 0.0
				_lands(P, p, at)
		"lean":
			pic = _over(p, 1 if u < 0.2 else 2)
			shake = 0.8 if u > 0.3 else 0.0
			if u >= float(PAWN["lean"]):
				p["st"] = "fall"
				p["s"] = 0.0
		"fall":
			pic = _over(p, 3 + mini(3, floori(u / float(PAWN["fall"]) * 4.0)))
			if u >= float(PAWN["fall"]):
				var on := _mid(s + f + Vector2i(-f.y, f.x) * int(p["side"]))
				if hero.alive and hero.world.distance_to(on) <= float(PAWN["r"]) and A1.open_to(hero):
					P._hurt(p, p["dmg"], on)
				hero.kick(2.5)
				_burst(P, p, at.lerp(on, 0.75))
				return false
	var n = p.get("node")
	if n == null or not is_instance_valid(n):
		n = Things.sprite(P.stands)
		p["node"] = n
	Things.wear(n, pic, clampf(u / 0.4, 0.05, 1.0) if st == "rise" else 1.0)
	var scr := Iso.to_screen(at.x, at.y)
	n.position = scr + Vector2(roundf(shake * sin(u * 70.0)), 0)
	n.offset.y -= roundf(up)
	n.modulate = Color(2.2, 2.2, 2.4) if float(p["t"]) - float(p["struck"]) < 0.08 else Color.WHITE
	p["x"] = at.x
	p["y"] = at.y
	p["up"] = up
	return true


## Picture `i` of it going over to its side.
static func _over(p: Dictionary, i: int) -> String:
	var f: Vector2i = p["way"]
	var d := f + Vector2i(-f.y, f.x) * int(p["side"])
	return "pawn_%s_%d" % [{Vector2i(1, 1): "toward", Vector2i(-1, 1): "sideL", Vector2i(-1, -1): "away", Vector2i(1, -1): "side"}[d], i]


static func _lands(P, p: Dictionary, at: Vector2) -> void:
	p["cracks"].append([at, float(p["t"])])
	if at.distance_to(P.hero.world) < 5.0:
		P.hero.kick(1.2)
	_fx().hear(P.sfx, "gqueen_pawn")


static func _burst(P, p: Dictionary, at: Vector2) -> void:
	shards(P, at, 9, 0.9)
	_fx().hear(P.sfx, "gqueen_shatter", 0.6)


## Glass flung up from `at` and lying a moment: a mark of its own.
static func shards(P, at: Vector2, n: int, r: float, high := 20.0) -> void:
	P.list.append({"kind": "a1", "a1": "gqueen:f_shards", "x": at.x, "y": at.y, "fx": 1.0, "fy": 0.0, "t": 0.0, "hit": 0.0, "dur": 1.6, "dmg": 0.0, "done": 0, "a": 0.0, "b": 0.0, "c": 0.0, "d": 0.0,
		"n": n, "r": r, "high": high, "seed": randi() % 997, "src": null, "by": {}})


static func _second(P, p: Dictionary) -> bool:
	var t: float = p["t"]
	var hero = P.hero
	var src = p["src"]
	if src == null or not is_instance_valid(src) or src.dead or t > float(SECOND["long"]):
		shards(P, Vector2(p["x"], p["y"]), 16, 1.3, 60.0)
		_fx().hear(P.sfx, "gqueen_shatter")
		return false
	var at := Vector2(p["x"], p["y"])
	if t < float(SECOND["rise"]):
		var to: Vector2 = hero.world - at
		if to.length() > 0.1:
			p["fx"] = to.normalized().x
			p["fy"] = to.normalized().y
	var f := Vector2(p["fx"], p["fy"])
	var n = p.get("node")
	if n == null or not is_instance_valid(n):
		n = Sprite2D.new()
		n.centered = false
		n.material = _glass().ink(_glass().DRAWN)
		P.stands.add_child(n)
		p["node"] = n
	var u := t - float(SECOND["rise"])
	var fr: Dictionary = src.art.frame(f.x, f.y, "rake" if u > 0.0 else "idle", clampi(int(maxf(0.0, u) * 30.0), 0, 36))
	n.texture = fr["tex"]
	n.offset = fr["offset"]
	n.scale = Vector2.ONE * float(fr["scale"])
	var go := f * 1.0 * A1.smooth((u - 0.67) / 0.16)
	n.position = Iso.to_screen(at.x + go.x, at.y + go.y)
	n.modulate = Color(1.0, 1.35, 2.1, 0.62 * clampf(t / 0.4, 0.0, 1.0))
	if not p["done"] and t >= float(SECOND["hit"]):
		p["done"] = 1
		var d: Vector2 = hero.world - at
		if hero.alive and d.length() < float(SECOND["reach"]) and absf(f.angle_to(d)) < 0.65 and A1.open_to(hero):
			P._hurt(p, p["dmg"], at)
		_fx().hear(P.sfx, "gqueen_furrow", 0.7)
	return true


# --- HER GLASSES ---

## Which way a glass stands so that it is seen broad from where `mid` is looked at.
static func _tag(q: Vector2, mid: Vector2) -> String:
	var d := Iso.to_screen(q.x - mid.x, q.y - mid.y)
	return "p" if d.x * d.y >= 0.0 else "n"


static func _door(P, p: Dictionary, dt: float) -> bool:
	var src = p["src"]
	if (p.get("panes", []) as Array).is_empty():
		p["panes"] = [Things.Pane.new().set_up(P, Vector2(p["x"], p["y"]), "n" if absf((p["way"] as Vector2).x) > 0.5 else "p")]
		p["left"] = -1.0
	var t: float = p["t"]
	var on: bool = is_instance_valid(src) and not src.dead and src.h2._id() in ["gqueen:into", "gqueen:inring"] and t < 2.2
	if not on:
		p["left"] = maxf(0.0, float(p["left"])) + dt
	p["panes"][0].show_it(minf(t / 0.35, 1.0) if on else 1.0 - float(p["left"]) / 0.35, 0, 0.35 if t < 1.6 else 0.0)
	return float(p["left"]) < 0.35


## Six of them round him, she in one.
static func raise_ring(m, hero) -> Dictionary:
	var a0 := randf() * TAU
	var spots: Array = []
	for i in int(RING["n"]):
		var a := a0 + i * TAU / float(RING["n"])
		for r in [1.0, 0.85, 0.7, 0.55]:
			var q: Vector2 = hero.world + Vector2(cos(a), sin(a)) * float(RING["r"]) * float(r)
			if m.mgr.clear(q.x, q.y, 0.3, false) and not spots.any(func(o): return q.distance_to(o) < 1.1):
				spots.append(q)
				break
	# (never one that stands behind another on the screen: hers can be seen)
	var free: Array = range(spots.size()).filter(func(i): return not spots.any(func(o): var e: Vector2 = Iso.to_screen(o.x - spots[i].x, o.y - spots[i].y); return absf(e.x) < 70.0 and e.y > 1.0 and e.y < 100.0))
	var hers: int = free.pick_random() if not free.is_empty() else randi() % spots.size()
	var p: Dictionary = m.h2.peril(m, "gqueen:f_ring", hero.world, {"dur": 1e9, "spots": spots, "true": hers, "life": spots.map(func(_q): return int(RING["life"])),
		"last": spots.map(func(_q): return -9.0), "act": null, "left": -1.0})
	m.h2.heard(m, "gqueen_glass_in")
	return p


static func _ring(P, p: Dictionary, dt: float) -> bool:
	var src = p["src"]
	var spots: Array = p["spots"]
	var t: float = p["t"]
	if (p.get("panes", []) as Array).is_empty():
		p["panes"] = spots.map(func(q): return Things.Pane.new().set_up(P, q, _tag(q, Vector2(p["x"], p["y"]))))
	var on: bool = is_instance_valid(src) and not src.dead and src.h2._id() == "gqueen:inring" and not p.get("over", false)
	if on and t >= float(RING["long"]) - float(RING["aim"]) and not p.has("aim"):
		p["aim"] = P.hero.world
	if not on and float(p["left"]) < 0.0:
		# (found or not: all that are left burst)
		p["left"] = 0.0
		for i in spots.size():
			if not p["panes"][i].gone:
				_breaks(P, p, i, i == int(p["true"]))
	if float(p["left"]) >= 0.0:
		p["left"] = float(p["left"]) + dt
	var left: float = p["left"]
	for i in spots.size():
		var g = p["panes"][i]
		var k := minf(t / float(RING["rise"]), 1.0) if left < 0.0 else clampf(1.0 - (left - 1.6) / 0.5, 0.0, 1.0)
		var late := t > float(RING["long"]) - float(RING["shake"]) and on
		g.show_it(k, 2 if int(p["life"][i]) < int(RING["life"]) else (1 if late else 0), 0.5 if t - float(p["last"][i]) < 0.1 else 0.0, 1.0 if late else 0.0)
		if on and not g.gone:
			g.seen(src, P.hero, P._clock, i == int(p["true"]), i)
	return left < 2.1


static func _breaks(P, p: Dictionary, i: int, loud := true) -> void:
	p["panes"][i].gone = true
	var q: Vector2 = p["panes"][i].w
	shards(P, q, 12, 1.2, 74.0)
	if loud:
		_fx().hear(P.sfx, "gqueen_shatter")
	var src = p["src"]
	if is_instance_valid(src) and src.h2 != null and src.h2.has_method("broken_glass"):
		src.h2.broken_glass(src)


## A BLOW OF HIS on what stands in the hall: `at`, `rad` round it.
static func floor_blow(P, p: Dictionary, at: Vector2, rad: float) -> void:
	var t: float = p["t"]
	match str(p["a1"]):
		"gqueen:f_pawn":
			if Vector2(p["x"], p["y"]).distance_to(at) > rad + 0.5 or t - float(p["struck"]) < float(PAWN["gap"]) or p.get("over", false):
				return
			p["struck"] = t
			p["life"] = int(p["life"]) - 1
			if int(p["life"]) <= 0:
				p["over"] = true
			else:
				P.sfx.play("hit", linear_to_db(0.4))
		"gqueen:f_ring":
			if float(p["left"]) >= 0.0 or t < float(RING["rise"]):
				return
			for i in p["spots"].size():
				var q: Vector2 = p["spots"][i]
				if p["panes"].size() <= i or p["panes"][i].gone or q.distance_to(at) > rad + float(RING["hit"]) or t - float(p["last"][i]) < 0.25:
					continue
				p["last"][i] = t
				p["life"][i] = int(p["life"][i]) - 1
				if int(p["life"][i]) > 0:
					P.sfx.play("hit", linear_to_db(0.4))
					continue
				if i == int(p["true"]):
					p["src"].h2.found_out(p["src"], P.hero)
					return
				_breaks(P, p, i)
				# (not hers: its glass flies at him)
				P.list.append({"kind": "a1", "a1": "gqueen:f_splinters", "x": P.hero.world.x, "y": P.hero.world.y, "fx": 1.0, "fy": 0.0, "from": q, "t": 0.0, "hit": 0.0, "dur": float(RING["flies"]) + 0.05,
					"dmg": p["src"]._roll() * float(RING["wrong"]), "done": 0, "a": 0.0, "b": 0.0, "c": 0.0, "d": 0.0, "src": p["src"], "of": p["src"], "roll_k": 1.0, "fear_move": "wrong glass", "by": p.get("by", {})})
		"gqueen:f_sun":
			if t < float(SUN["rise"]) or p.has("back") or float(p["left"]) >= 0.0:
				return
			for i in p["panes"].size():
				# (or he stands by it as he strikes, whatever his blow was meant for)
				if (p["way"][i + 1] as Vector2).distance_to(at) <= rad + float(SUN["hit"]) or (p["way"][i + 1] as Vector2).distance_to(P.hero.world) <= 1.35:
					p["back"] = i
					_fx().hear(P.sfx, "gqueen_swing")
					return


## The twelve glasses of her hall and her great one at its end, each at its place; as many of them broken as have been.
static func stand_hall(P, p: Dictionary, F: Dictionary) -> void:
	if (p.get("panes", []) as Array).is_empty():
		var QN: GDScript = _fx().get_base_script()
		var A: Array = []
		for i in 12:
			var g: Array = QN.pier_glass(F, i)
			A.append(Things.Pane.new().set_up(P, g[0], "p" if F["along_x"] else "n"))
			# (none on the eye's side of the hall: they would stand with their backs before the fight)
			A[-1].set_meta("near", int(QN.HALL_MIRRORS[i][2]) < 0)
		A.append(Things.Pane.new().set_up(P, F["mirror"], "g"))
		p["panes"] = A
	var broke := int(p.get("broke", 0))
	for i in 13:
		var g = p["panes"][i]
		var n := (i * 5 + 2) % 12
		if i < 12 and n < broke and not g.gone:
			g.gone = true
		if i == 12 and broke >= 12:
			g.gone = float(P._clock) > float(p.get("great", P._clock + 1.9))
			if not p.has("great"):
				p["great"] = P._clock + 1.9
			g.show_it(1.0, 2)
			continue
		g.show_it(0.0 if g.get_meta("near", false) else 1.0, 0)


# --- THE SUN THROWN ---

## The way it will take: from her over three glasses round him to the floor. Twice through where he stands.
static func sun_way(m, hero) -> Dictionary:
	var h: Vector2 = hero.world + (m.h2.a1.get("hv", Vector2.ZERO) as Vector2) * 0.25
	var d: Vector2 = (h - m.world).normalized() if h.distance_to(m.world) > 0.2 else m.face
	var n := Vector2(-d.y, d.x) * (1.0 if randf() < 0.5 else -1.0)
	var fit := func(q: Vector2, from: Vector2) -> Vector2:
		for k in 8:
			if m.mgr.clear(q.x, q.y, 0.35, false):
				break
			q = q.lerp(from, 0.14)
		return q
	# (each turned a little about him, if it would stand before him or before her on the screen)
	var free := func(off: Vector2) -> Vector2:
		for turn in [0.0, 0.35, -0.35, 0.7, -0.7, 1.0, -1.0]:
			var q: Vector2 = fit.call(h + off.rotated(turn), h)
			var hides := false
			for who in [h, m.world]:
				var e: Vector2 = Iso.to_screen(q.x - who.x, q.y - who.y)
				hides = hides or (absf(e.x) < 62.0 and e.y > 0.0 and e.y < 120.0)
			if not hides:
				return q
		return fit.call(h + off, h)
	var a: Vector2 = free.call(d * 2.3 + n * 0.5)
	var b: Vector2 = free.call(n * 3.0 - d * 0.5)
	var c: Vector2 = free.call(d * 0.6 - n * 2.9)
	return {"way": [m.world, a, b, c, fit.call(h - d * 0.9 - n * 1.0, h)], "left": -1.0, "last": -9.0, "lit": 0}


## Its corners on the screen: her sail's middle, the middle of each glass, the floor.
static func _corner(p: Dictionary, i: int) -> Vector2:
	var w: Vector2 = p["way"][i]
	return Iso.to_screen(w.x, w.y) - Vector2(0, [104.0, 62.0, 62.0, 62.0, 0.0][i])


## How far leg `i` has run, 0 to 1.
static func _run_of(p: Dictionary, i: int) -> float:
	return clampf((float(p["t"]) + float(SUN["from"]) * 0.0 - float(SUN["throws"]) - i * float(SUN["leg"])) / 0.09, 0.0, 1.0)


static func _sun(P, p: Dictionary, dt: float) -> bool:
	var src = p["src"]
	var t: float = p["t"]
	var hero = P.hero
	if (p.get("panes", []) as Array).is_empty():
		p["panes"] = [1, 2, 3].map(func(i): return Things.Pane.new().set_up(P, p["way"][i], _tag(p["way"][i], hero.world)))
	var on: bool = is_instance_valid(src) and not src.dead and src.h2._id() == "gqueen:sail" and t < float(SUN["over"]) and not p.get("over", false)
	if not on and float(p["left"]) < 0.0:
		p["left"] = 0.0
	if float(p["left"]) >= 0.0:
		p["left"] = float(p["left"]) + dt
	var legs := 4
	if p.has("back"):
		legs = int(p["back"]) + 1
	for i in legs:
		if on and _run_of(p, i) > 0.0 and int(p["lit"]) <= i:
			p["lit"] = i + 1
			p["last"] = -9.0
			if i == 0:
				_fx().hear(P.sfx, "gqueen_beam")
				src.h2.cries(src, "gqueen_roar_1")
			if i == 3:
				hero.kick(1.5)
	if on and p.has("back") and _run_of(p, int(p["back"])) >= 1.0:
		# (it swings round, and she has it herself)
		p["back_at"] = t
		_breaks(P, p, int(p["back"]))
		src.h2.burnt(src, hero)
		p["left"] = 0.0
		on = false
	if on and hero.alive and t - float(p["last"]) >= float(SUN["every"]) and A1.open_to(hero):
		for i in mini(int(p["lit"]), legs):
			var a: Vector2 = p["way"][i]
			var b: Vector2 = p["way"][i + 1]
			# (not at her own feet, nor at a glass's: there it is over him)
			if _fx()._near(hero.world, a.lerp(b, 0.12), b) <= float(SUN["half"]) + (0.3 if i == 3 and hero.world.distance_to(b) < 0.8 else 0.0):
				p["last"] = t
				P._hurt(p, p["dmg"], a)
				break
	for i in 3:
		var g = p["panes"][i]
		var hot := 0.0
		if on and _run_of(p, i) > 0.0:
			hot = 0.55 + 1.6 * maxf(0.0, 1.0 - (t - float(SUN["throws"]) - i * float(SUN["leg"])) / 0.14)
		if p.has("back") and int(p["back"]) == i and not g.gone:
			g.tag = "n" if g.tag == "p" and fmod(t, 0.16) > 0.08 else "p"
		g.show_it(minf(t / float(SUN["rise"]), 1.0) if float(p["left"]) < 0.9 else 1.0 - (float(p["left"]) - 0.9) / 0.4, 0, hot)
	var n = p.get("beam")
	if n == null or not is_instance_valid(n):
		n = Ray.new()
		n.p = p
		P._air.add_child(n)
		p["beam"] = n
	n.queue_redraw()
	return float(p["left"]) < 1.3


## THE LIGHT ITSELF: torn bars of it, white in the middle, gold at its ragged edge, never one even line; and before it, along all its way, the dust.
class Ray extends Node2D:
	var p: Dictionary
	static var _mat: ShaderMaterial

	func _init() -> void:
		if _mat == null:
			_mat = ShaderMaterial.new()
			_mat.shader = Shader.new()
			_mat.shader.code = """
shader_type canvas_item;
render_mode unshaded;
// UV: along it, across it (dots); COLOR: r how strong, g how wide, b the clock's share
varying vec2 wp;
float h(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { wp = VERTEX; }
void fragment() {
	vec2 uv = floor(UV);
	float tick = floor(TIME * 16.0);
	float side = uv.y < 0.0 ? 0.0 : 1.0;
	float blade = floor((uv.x + abs(uv.y) * 1.6) / 9.0);
	float w = COLOR.g * 40.0 * (0.35 + 0.95 * h(vec2(blade, side + tick * 0.37)));
	float a = abs(uv.y);
	if (a > w) discard;
	float bar = h(vec2(floor((uv.x - tick * 7.0 + uv.y * 1.5) / 5.0), 8.0));
	vec3 c = vec3(0.925, 0.698, 0.33); float al = 0.62;
	if (a < w * 0.66) { c = bar < 0.24 ? vec3(0.925, 0.698, 0.33) : vec3(1.0, 0.91, 0.63); al = 0.9; }
	if (a < w * 0.36) { c = bar < 0.1 ? vec3(1.0, 0.91, 0.63) : vec3(1.0, 1.0, 0.98); al = 1.0; }
	COLOR = vec4(c, al * COLOR.r);
}
"""
		material = _mat

	func leg(a: Vector2, b: Vector2, k: float, wide: float) -> void:
		var d := b - a
		var n := Vector2(-d.y, d.x).normalized() * 20.0
		var c := Color(k, wide / 40.0, 0, 1)
		draw_primitive(PackedVector2Array([a + n, b + n, b - n, a - n]), PackedColorArray([c, c, c, c]), PackedVector2Array([Vector2(0, 20), Vector2(d.length(), 20), Vector2(d.length(), -20), Vector2(0, -20)]))

	func _draw() -> void:
		var FM = load("res://scripts/act3/gqueen_fight_marks.gd")
		var t: float = p["t"]
		if p.has("back_at"):
			var since := t - float(p["back_at"])
			if since < 0.5:
				var i := int(p["back"]) + 1
				var src = p["src"]
				var to: Vector2 = FM._corner(p, 0)
				if is_instance_valid(src):
					to = Iso.to_screen(src.world.x, src.world.y) - Vector2(0, 58)
				leg(FM._corner(p, i), to, clampf((0.5 - since) / 0.2, 0.0, 1.0), 15.0)
			return
		if float(p["left"]) >= 0.0:
			return
		for i in (int(p["back"]) + 1 if p.has("back") else 4):
			var r: float = FM._run_of(p, i)
			if r > 0.0:
				var since: float = t - float(FM.SUN["throws"]) - i * float(FM.SUN["leg"])
				var a: Vector2 = FM._corner(p, i)
				leg(a, a.lerp(FM._corner(p, i + 1), r), 1.0, 9.0 + 7.0 * maxf(0.0, 1.0 - since / 0.15))


## The dust along its way: a good second of it before the light, thicker and brighter as it comes.
static func _dust(P, c: CanvasItem, p: Dictionary) -> void:
	var t: float = p["t"]
	var from: float = SUN["from"]
	if t < from or float(p["left"]) >= 0.0:
		return
	var k := clampf((t - from) / (float(SUN["throws"]) - from), 0.0, 1.0)
	for i in 4:
		if _run_of(p, i) > 0.0:
			continue
		var a := _corner(p, i)
		var b := _corner(p, i + 1)
		var long := a.distance_to(b)
		var n := int(long / 4.0)
		for j in n:
			var h1 := GP.hash(j, i, 51)
			var h2 := GP.hash(i, j, 52)
			if h2 > 0.35 + 0.65 * k:
				continue
			var u := fposmod((j + h1) / n + t * 0.05 * (h2 - 0.3), 1.0)
			var q := a.lerp(b, u) + Vector2(sin(t * 2.0 + h1 * 30.0), cos(t * 1.7 + h2 * 30.0)) * (1.5 + 3.5 * h1 * (1.0 - 0.5 * k))
			var on := fposmod(t * 3.0 + h1 * 5.0, 1.0) < 0.35 + 0.5 * k
			c.draw_rect(Rect2(q.floor(), Vector2(2, 1) if h2 < 0.5 else Vector2(2, 2)), GOLD[4 if on else (3 if h1 < 0.5 else 2)])


# --- HER END ---

static func _end(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var src = p.get("src")
	var at := Vector2(p["x"], p["y"])
	# (the picture is still kept in her hall)
	if t < 8.0 and is_instance_valid(src) and src is Node and src.h2 != null and src.h2.has_method("_eye_on"):
		src.h2._eye_on(src, P.hero)
	if (p.get("panes", []) as Array).is_empty():
		# (behind her as the eye sees it)
		p["panes"] = [Things.Pane.new().set_up(P, at + Vector2(-1.15, -0.95), "f")]
	var g = p["panes"][0]
	# (her own lines run from 1.3 to 3.0, and she comes apart from 3.42 on: src/art/gqueen_fight_end.ts END; her sound is of the same length)
	if t >= END["parts"] and not g.gone:
		g.gone = true
		shards(P, g.w, 26, 1.7, 110.0)
		P.hero.kick(3.0)
	if t >= END["crack"] and int(p["done"]) == 0:
		p["done"] = 1
		_fx().hear(P.sfx, "gqueen_end")
		if is_instance_valid(src) and src is Node and src.h2 != null:
			src.h2.cries(src, "gqueen_death")
	g.show_it(minf(t / 0.5, 1.0) if t < 7.6 else 1.0 - (t - 7.6) / 0.8, 0 if t < END["crack"] else (1 if t < 2.0 else 2), 0.25 if t < END["crack"] else 0.0)
	if is_instance_valid(src) and src is Node and t < END["crack"]:
		g.seen(src, P.hero, 0.0, true, 0)
		g.him.visible = false
		g.her.scale *= 1.1
	else:
		g.her.visible = false
	var T = src.h2.train if is_instance_valid(src) and src.h2 != null else null
	if T != null and is_instance_valid(T):
		T.glassy = clampf((t - END["crack"]) / 1.7, 0.0, 1.0)
		if t >= END["parts"] + 0.35 and not p.has("tore"):
			p["tore"] = true
			for i in range(1, T.left + 1, 2):
				shards(P, T.P[i], 5, 0.7, 16.0)
			src.set_meta("glass_gone", true)
			T.visible = false


# --- on the floor ---

static func draw(P, p: Dictionary) -> void:
	match str(p["a1"]):
		"gqueen:f_rake":
			if _acting(p):
				var src = p["src"]
				var t: float = src.h2.act["t"]
				_scratches(P, src.world + src.face * 1.9, src.face, clampf((t - 0.15) / 0.58, 0.0, 1.0), 0.0, 1.0)
		"gqueen:f_lash":
			_scored(P, p)
		"gqueen:f_furrow":
			var t: float = p["t"]
			_gashes(P, Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), t, clampf((float(p["dur"]) - t) / 0.6, 0.0, 1.0))
		"gqueen:f_pawn":
			for q in p["cracks"]:
				_crack(P, q[0], float(p["t"]) - float(q[1]))
			if float(p.get("up", 0.0)) > 0.0 or p["st"] == "lean":
				# (its shade: under it as it hops; where it will come down as it leans)
				var at := Vector2(p["x"], p["y"])
				var f: Vector2i = p["way"]
				if p["st"] == "lean":
					at = _mid((p["sq"] as Vector2i) + f + Vector2i(-f.y, f.x) * int(p["side"]))
				var k := clampf(float(p["s"]) / float(PAWN["lean"]), 0.0, 1.0) if p["st"] == "lean" else 0.7
				_shade(P, at, 0.3 + 0.55 * k, 0.6 * k)
		"gqueen:f_shards":
			var t: float = p["t"]
			for i in int(p["n"]):
				if t < _lies(p, i):
					continue
				var a := clampf((float(p["dur"]) - t) / 0.4, 0.0, 1.0)
				var h := GP.hash(i + int(p["seed"]), 6, 61)
				var q := _shard(p, i, _lies(p, i))
				slab(P, q, 5.5 + 7.0 * GP.hash(i + int(p["seed"]), 2, 61), h * TAU + _lies(p, i) * 5.0, 0.0, i + int(p["seed"]), a)
		"gqueen:f_ring":
			if p.has("aim") and float(p["left"]) < 0.0:
				# (where she will come over the floor)
				var from: Vector2 = p["spots"][int(p["true"])]
				var to: Vector2 = p["aim"]
				var k := clampf((float(p["t"]) - float(RING["long"]) + float(RING["aim"])) / 0.4, 0.0, 1.0)
				var d := to - from
				if d.length() > 0.2:
					for i in 3:
						_line_crack(P, from, d.normalized(), (d.length() + 1.6) * k, (i - 1) * 0.42, i)
		"gqueen:f_sun":
			if float(p["left"]) < 0.0:
				_sun_floor(P, p)


## A square cracked where a piece came down on it.
static func _crack(P, at: Vector2, t: float) -> void:
	var a := clampf((3.0 - t) / 0.8, 0.0, 1.0)
	if a <= 0.0:
		return
	var c := Iso.to_screen(at.x, at.y)
	for i in 8:
		var h := GP.hash(i, floori(at.x), 71)
		var w := i * TAU / 8.0 + (h - 0.5) * 0.6
		var m := c + Vector2(cos(w) * 11.0, sin(w) * 5.5)
		var e := c + Vector2(cos(w + (h - 0.5) * 0.7) * (17.0 + 12.0 * h), sin(w + (h - 0.5) * 0.7) * (8.0 + 6.0 * h))
		P.draw_line(c + (m - c) * 0.4, m, Color(ICE[0], a), 3.0)
		P.draw_line(m, e, Color(ICE[0], a), 2.0)
		P.draw_line(m + Vector2(0, 1), e + Vector2(0, 1), Color(ICE[3], 0.7 * a), 1.0)
	if t < 0.3:
		# (dust pressed out from under it)
		for i in 12:
			var w := i * TAU / 12.0
			var d := 14.0 + 46.0 * sqrt(t / 0.3)
			P.draw_rect(Rect2((c + Vector2(cos(w) * d, sin(w) * d * 0.5)).floor(), Vector2(3, 2)), Color(0.72, 0.74, 0.88, 1.0 - t / 0.3))


static func _shade(P, at: Vector2, r: float, a: float) -> void:
	var c := Iso.to_screen(at.x, at.y)
	var o := PackedVector2Array()
	for i in 14:
		var w := i * TAU / 14.0
		var k := 1.0 if i % 2 == 0 else 0.93
		o.append(c + Vector2(cos(w) * 45.0, sin(w) * 22.5) * r * k)
	P.draw_colored_polygon(o, Color(0.03, 0.03, 0.12, a))


static func _line_crack(P, from: Vector2, f: Vector2, long: float, side: float, seed_: int) -> void:
	var n := Vector2(f.y, -f.x)
	var m := maxi(2, int(long / 0.3))
	var was := Vector2.ZERO
	for i in m + 1:
		var q := from + f * long * i / m + n * (side + (GP.hash(i, seed_, 33) - 0.5) * 0.16)
		var s := Iso.to_screen(q.x, q.y)
		if i > 0:
			P.draw_line(was + Vector2(0, 1), s + Vector2(0, 1), Color(ICE[0], 0.95), 3.0)
			P.draw_line(was, s, ICE[4 if i % 3 else 3], 1.0 if i % 2 else 2.0)
		was = s


## The light it lays on the floor under its way, and where it burns.
static func _sun_floor(P, p: Dictionary) -> void:
	for i in 4:
		if (p.has("back") and i > int(p["back"])) or _run_of(p, i) <= 0.0:
			continue
		var a: Vector2 = p["way"][i]
		var b: Vector2 = p["way"][i + 1]
		var n := maxi(2, int(a.distance_to(b) / 0.42))
		for j in n:
			var q := a.lerp(b, (j + 0.5) / n)
			var h := GP.hash(j, i, 91 + floori(P._clock * 9.0) % 3)
			var c := Iso.to_screen(q.x, q.y)
			var o := PackedVector2Array()
			for k in 8:
				var w := k * TAU / 8.0
				o.append(c + Vector2(cos(w) * 30.0, sin(w) * 14.0) * (0.55 + 0.6 * GP.hash(k, j + i * 20, 93)))
			P.draw_colored_polygon(o, Color(GOLD[2], 0.10 + 0.12 * h))
		if i == 3:
			var c := Iso.to_screen(b.x, b.y)
			for r in 3:
				var o := PackedVector2Array()
				for k in 12:
					var w := k * TAU / 12.0
					o.append(c + Vector2(cos(w) * 34.0, sin(w) * 17.0) * (1.0 - r * 0.28) * (0.75 + 0.4 * GP.hash(k, r + floori(P._clock * 14.0), 95)))
				P.draw_colored_polygon(o, Color(GOLD[2 + r], 0.75))


## Five lines torn the way `f` from `at`: hairline cracks that run out ahead of the comb's teeth, `k` how far.
static func _scratches(P, at: Vector2, f: Vector2, k: float, _deep: float, a: float) -> void:
	if k <= 0.0 or a <= 0.0:
		return
	for i in 5:
		var long: float = RAKE_LONG * [0.8, 0.95, 1.0, 0.92, 0.74][i] * k
		_line_crack(P, at, f, long, (i / 4.0 - 0.5) * 2.0 * RAKE_HALF * 1.15, i)


## THE FLOOR BROKEN by the comb: where its five teeth came down five straight scars, over two or three squares; and those squares break loose along their own
## joints and tip up at one edge, so that one sees how thick they are, with a cold blue light under them, as if the floor were a pane over ice. They settle
## within SETTLES; a thin line of each scar stays till the mark goes.
static func _gashes(P, at: Vector2, f: Vector2, t: float, a: float) -> void:
	var n := Vector2(f.y, -f.x)
	var up := clampf(t / 0.07, 0.0, 1.0) * (1.0 - A1.smooth((t - 0.75) / (SETTLES - 0.75)))
	# (a knock as they fall back)
	if t > SETTLES:
		up = 0.08 * maxf(0.0, sin((t - SETTLES) * 20.0)) * maxf(0.0, 1.0 - (t - SETTLES) * 4.0)
	# (the three squares most crossed; each its corners' height: back, right, front, left)
	var tall := {}
	if up > 0.01:
		var n_of := {}
		for i in 5:
			for k in 12:
				var q := at + f * (0.1 + k * 0.19) + n * (i / 2.0 - 1.0) * RAKE_HALF * 1.1
				var c := Vector2i(floori(q.x), floori(q.y))
				n_of[c] = int(n_of.get(c, 0)) + 1
		var cells: Array = n_of.keys()
		cells.sort_custom(func(p, q): return n_of[p] > n_of[q] or (n_of[p] == n_of[q] and p.x < q.x))
		cells = cells.slice(0, 3)
		cells.sort_custom(func(p, q): return p.x + p.y < q.x + q.y)
		for i in cells.size():
			var c: Vector2i = cells[i]
			var high := (22.0 + 8.0 * GP.hash(c.x, c.y, 37)) * up * (1.0 if i % 2 == 0 else 0.72)
			# (the edge that rises faces the eye, now the one, now the other)
			var right: bool = (absf(f.x) >= absf(f.y)) == (i % 2 == 0)
			tall[c] = [0.0, high, high * 0.75, 0.0] if right else [0.0, 0.0, high * 0.75, high]
			_tipped(P, c, tall[c], right, up, t, a, i)
	for i in 5:
		var v := (i / 4.0 - 0.5) * 2.0
		var from := at + n * v * RAKE_HALF * 1.1 - f * 0.12 * absf(v)
		var long: float = RAKE_LONG * [0.8, 0.95, 1.05, 0.97, 0.78][i] * minf(1.0, 0.4 + t / 0.06)
		var was := Vector2.INF
		var cell := Vector2i(-9999, 0)
		for k in 25:
			var q := from + f * long * k / 24.0
			var c := Vector2i(floori(q.x), floori(q.y))
			var s := Iso.to_screen(q.x, q.y)
			if tall.has(c):
				var g: Array = tall[c]
				var x := q.x - c.x
				var y := q.y - c.y
				s.y -= float(g[1]) * x * (1.0 - y) + float(g[2]) * x * y + float(g[3]) * (1.0 - x) * y
			if was != Vector2.INF and c == cell:
				if up > 0.02:
					P.draw_line(was, s, Color(0.05, 0.06, 0.2, a), 2.0 if k > 2 and k < 22 else 1.0)
					P.draw_line(was + Vector2(0, -1), s + Vector2(0, -1), Color(0.55, 0.78, 1.0, a * minf(1.0, 0.35 + up)), 1.0)
				else:
					P.draw_line(was, s, Color(0.10, 0.11, 0.27, 0.75 * a), 1.0)
			was = s
			cell = c
	if t < 0.5:
		# (corners of slabs and dust, thrown up along them)
		for i in 15:
			var h := GP.hash(i, 3, 27)
			var h2 := GP.hash(3, i, 28)
			var q := at + f * RAKE_LONG * h + n * (h2 - 0.5) * 1.3
			var k := t / 0.5
			var c := Iso.to_screen(q.x, q.y) + Vector2((h2 - 0.5) * 70.0 * k, -(80.0 + 70.0 * h) * k * (1.0 - k) * 1.6)
			if i % 3:
				P.draw_rect(Rect2(c.floor(), Vector2(4, 3)), Color(Color("#8a8eb8"), 1.0 - k * k))
			else:
				var r := 4.0 + 4.0 * h2
				P.draw_colored_polygon(PackedVector2Array([c + Vector2(-r, 0), c + Vector2(-r * 0.2, -r * 0.8), c + Vector2(r, -r * 0.2), c + Vector2(r * 0.4, r * 0.7)]), Color(Color("#a4a9d0"), 1.0 - k * k))


## One square of the floor broken loose, its corners `lift` high: tipped up at the edge that faces the eye (`right` or left of the front corner).
static func _tipped(P, c: Vector2i, lift: Array, right: bool, k: float, t: float, a: float, i: int) -> void:
	var w := Vector2(c)
	var S: Array = [w, w + Vector2(1, 0), w + Vector2(1, 1), w + Vector2(0, 1)].map(func(z): return Iso.to_screen(z.x, z.y))
	var mid: Vector2 = (S[0] + S[2]) * 0.5
	var hall: Dictionary = _fx().hall_frame(P.hero.monsters.main)
	var red: bool = not hall.is_empty() and absf((w + Vector2(0.5, 0.5) - Vector2(hall["x"], hall["y"])).dot(hall["v"])) < 1.0
	var top := Color("#4a2d78") if red else (Color("#8388b6") if (c.x + c.y) % 2 == 0 else Color("#5c608c"))
	# (the light under it: brightest where the gap is widest)
	var g := (0.8 + 0.2 * sin(t * 30.0 + i)) * minf(1.0, k * 2.5)
	var B := Color(0.14, 0.30, 0.72, a * minf(1.0, k * 4.0))
	var L := Color(0.60, 0.86, 1.0, a * g)
	var cols := [B, L if right else B, L, B if right else L]
	P.draw_primitive(PackedVector2Array(S), PackedColorArray(cols), PackedVector2Array())
	var T: Array = []
	for j in 4:
		T.append(mid + (S[j] - mid) * 0.95 - Vector2(0, lift[j]))
	var thick := Vector2(0, 7.0 * minf(1.0, k * 3.0))
	# (its two edges that face the eye: the tipped one, and the one that slopes down from it)
	for e in ([[2, 3], [1, 2]] if right else [[1, 2], [2, 3]]):
		var lit_: bool = (e[0] == 1) == right
		_quad(P, [T[e[0]], T[e[1]], T[e[1]] + thick, T[e[0]] + thick], Color(top.darkened(0.42 if lit_ else 0.6), a))
		P.draw_line(T[e[0]] + thick, T[e[1]] + thick, Color(0.6, 0.84, 1.0, 0.85 * a * minf(1.0, k * 2.0)), 1.0)
	_quad(P, T, Color(top.lightened(0.08), a))
	for e in [[1, 2], [2, 3]]:
		P.draw_line(T[e[0]], T[e[1]], Color(ICE[4], a), 1.0)
	P.draw_line(T[0], T[1], Color(0.1, 0.11, 0.27, a), 1.0)
	P.draw_line(T[0], T[3], Color(0.1, 0.11, 0.27, a), 1.0)


static func _quad(P, q: Array, c: Color) -> void:
	P.draw_primitive(PackedVector2Array(q), PackedColorArray([c, c, c, c]), PackedVector2Array())


## A broad flat piece of mirror, four or five cornered, as it turns over: white along the edge that takes the light, dark along the other.
static func slab(c: CanvasItem, at: Vector2, r: float, turn: float, roll: float, seed_: int, a := 1.0) -> void:
	var n := 4 + (seed_ & 1)
	var flat := 0.3 + 0.7 * absf(cos(roll)) if roll != 0.0 else 0.5
	var pts := PackedVector2Array()
	for i in n:
		var w := turn + (i + 0.4 * GP.hash(seed_, i, 41)) * TAU / n
		pts.append(at + Vector2(cos(w), sin(w) * flat) * r * (0.8 + 0.4 * GP.hash(i, seed_, 42)))
	var tone := GP.hash(seed_, 3, 43) + (0.5 if roll != 0.0 and absf(sin(roll)) > 0.9 else 0.0)
	c.draw_colored_polygon(pts, Color(Color("#dfe8ff") if tone > 0.95 else (Color("#a9bdf0") if tone > 0.62 else (Color("#5f74bd") if tone > 0.3 else Color("#2b2f6e"))), a))
	for i in n:
		var p := pts[i]
		var q := pts[(i + 1) % n]
		var m := (p + q) * 0.5 - at
		c.draw_line(p, q, Color(ICE[4], a) if m.x + m.y * 1.6 < 0.0 else Color(ICE[0], a), 1.0)


## WHERE HER TRAIN WILL SWEEP: half a circle scored in the floor, fine at first, from her one side round behind her to the other; then, as it goes over it, sparks and
## chips off its edge; the scores stay a moment.
static func _scored(P, p: Dictionary) -> void:
	var F: GDScript = _fx()
	var LS: Dictionary = F.LS
	var t: float = p["t"]
	var src = p["src"]
	if is_instance_valid(src) and not src.dead and t < float(LS["stop"]):
		p["x"] = src.world.x
		p["y"] = src.world.y
	var c := Vector2(p["x"], p["y"])
	var w := Vector2(p["fx"], p["fy"]).angle()
	var r: float = p["long"]
	var a := clampf((float(p["dur"]) - t) / 0.7, 0.0, 1.0)
	var done: float = F.tail_at(t - 0.08) if t > float(LS["go"]) else 400.0
	for ring in 3:
		var rr: float = r * [1.0, 0.8, 0.56][ring] + 0.05
		var was := Vector2.INF
		for i in 25:
			var g := 180.0 + float(LS["a"]) - i * float(LS["a"]) / 12.0
			if i / 24.0 > clampf((t - 0.06) / 0.4, 0.0, 1.0):
				break
			var wob := (GP.hash(i, ring, 51) - 0.5) * 0.09
			var q := c + Vector2.from_angle(w + deg_to_rad(g)) * (rr + wob)
			var s := Iso.to_screen(q.x, q.y)
			if was != Vector2.INF and (ring == 0 or GP.hash(i, ring, 52) > 0.35):
				var torn: bool = g >= done
				P.draw_line(was + Vector2(0, 1), s + Vector2(0, 1), Color(ICE[0], 0.9 * a), 4.0 if torn else 2.0)
				P.draw_line(was, s, Color(ICE[4 if i % 3 else 3], a), 2.0 if torn and ring == 0 else 1.0)
			was = s


## (what flies off the edge of it as it sweeps)
static func _sparks(c: CanvasItem, p: Dictionary) -> void:
	var F: GDScript = _fx()
	var LS: Dictionary = F.LS
	var t: float = p["t"]
	var w := Vector2(p["fx"], p["fy"]).angle()
	for i in 44:
		var h := GP.hash(i, 1, 55)
		var h2 := GP.hash(i, 2, 55)
		var u := (i + h) / 44.0
		var born := float(LS["go"]) + (float(LS["stop"]) - float(LS["go"])) * u + 0.1
		var k := (t - born) / (0.22 + 0.24 * h2)
		if k < 0.0 or k > 1.0:
			continue
		var g := w + deg_to_rad(float(F.tail_at(born - 0.1)))
		var d := Vector2.from_angle(g)
		var q := Vector2(p["x"], p["y"]) + d * float(p["long"]) * (0.55 + 0.5 * h) + (d.rotated(-PI / 2.0) * 1.5 + d * 0.8) * k * (0.5 + 0.6 * h2)
		var s := Iso.to_screen(q.x, q.y) - Vector2(0, (14.0 + 34.0 * h2) * 4.0 * k * (1.0 - k) * 0.7)
		if i % 4 == 0:
			slab(c, s, 4.0 + 4.0 * h, h * 6.0 + k * 5.0, h * 5.0 + k * 9.0, i)
		else:
			var e := d.rotated(-PI / 2.0)
			var v := Iso.to_screen(e.x, e.y).normalized() * (5.0 + 8.0 * h) * (1.0 - k)
			c.draw_line(s - v, s, Color(ICE[4] if i % 3 else ICE[2], 1.0 - k * k), 2.0 if h2 > 0.5 else 1.0)


# --- over what stands: the splinters that fly up where she went ---

static func _lies(p: Dictionary, i: int) -> float:
	return 0.28 + 0.3 * GP.hash(i + int(p["seed"]), 4, 61) + float(p["high"]) * 0.0022


## Where splinter `i` of a burst is, `t` seconds after.
static func _shard(p: Dictionary, i: int, t: float) -> Vector2:
	var end := _lies(p, i)
	var k := clampf(t / end, 0.0, 1.0)
	var a := i * 2.4 + int(p["seed"]) + GP.hash(i + int(p["seed"]), 5, 61)
	var d := float(p["r"]) * (0.25 + 0.85 * GP.hash(i + int(p["seed"]), 7, 61)) * (1.0 - pow(1.0 - k, 1.8))
	var from := float(p["high"]) * GP.hash(i + int(p["seed"]), 8, 61)
	return Iso.to_screen(float(p["x"]) + cos(a) * d, float(p["y"]) + sin(a) * d) - Vector2(0, from * (1.0 - k * k) + (24.0 + 30.0 * GP.hash(i + int(p["seed"]), 9, 61)) * 4.0 * k * (1.0 - k) * 0.6)


static func air(P, c: CanvasItem, p: Dictionary) -> void:
	if str(p["a1"]) == "gqueen:f_shards":
		var t: float = p["t"]
		for i in int(p["n"]):
			if t < _lies(p, i):
				var h := GP.hash(i + int(p["seed"]), 6, 61)
				slab(c, _shard(p, i, t), 6.5 + 9.0 * GP.hash(i + int(p["seed"]), 2, 61), h * TAU + t * 5.0, t * 9.0 + h * 6.0, i + int(p["seed"]))
		return
	if str(p["a1"]) == "gqueen:f_lash":
		_sparks(c, p)
		return
	if str(p["a1"]) == "gqueen:f_splinters":
		var a := Iso.to_screen(p["from"].x, p["from"].y) - Vector2(0, 60)
		var b := Iso.to_screen(p["x"], p["y"]) - Vector2(0, 28)
		for i in 9:
			var h := GP.hash(i, 4, 71)
			var k := clampf(float(p["t"]) / float(RING["flies"]) * (0.75 + 0.35 * h), 0.0, 1.0)
			var off := Vector2(GP.hash(i, 5, 71) - 0.5, GP.hash(i, 6, 71) - 0.5)
			slab(c, a.lerp(b, k) + off * lerpf(60.0, 30.0, k), 6.0 + 7.0 * h, h * TAU + k * 3.0, h * 6.0 + k * 7.0, i)
		return
	if str(p["a1"]) == "gqueen:f_sun":
		_dust(P, c, p)
		return
	if str(p["a1"]) != "gqueen:f_line" or not p.has("gone_at"):
		return
	var since: float = float(p["t"]) - float(p["gone_at"])
	if since > 0.75:
		return
	var L: Array = p["line"]
	for i in range(1, L.size()):
		var t := since - i * 0.045
		if t < 0.0 or t > 0.5:
			continue
		var s: Vector2i = L[i]
		for j in 3:
			var h := GP.hash(i, j, 21)
			var h2 := GP.hash(j, i, 22)
			var at := Iso.to_screen(s.x + h, s.y + h2) + Vector2((h - 0.5) * 90.0, (h2 - 0.5) * 30.0) * t - Vector2(0, (90.0 + 110.0 * h2) * t - 420.0 * t * t)
			slab(c, at, 4.5 + 6.0 * h2, h * TAU + t * 5.0, t * 12.0 + h * 6.0, i * 3 + j, clampf((0.5 - t) / 0.15, 0.0, 1.0))
