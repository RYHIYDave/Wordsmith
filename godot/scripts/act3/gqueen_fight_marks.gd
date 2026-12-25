## WHAT THE QUEEN OF GLASS LAYS ON THE FLOOR IN HER NEW FIGHT (act3/gqueen_fight.gd, off with it), all of it of her own stuff:
##   gqueen:f_rake     where the comb will come down: its sign; and its five teeth tearing the air on their own way (gqueen_fight.json `teeth`).
##   gqueen:f_furrow   what they leave: five torn furrows with poison standing in them. While it glows it bites whoever stands in it; then they lie dry a while.
##   gqueen:f_lash     where her train will sweep: its sign; and the sparks and chips it throws along its edge.
##   gqueen:f_line     HER LINE: the squares freeze one after another, then she is over them, splinters fly up behind her, and the ice stays a while:
##                     whoever goes on it slides.
##   gqueen:f_pawn     one of her pieces: it hops square by square at him, and goes over slantwise.
##   gqueen:f_second   the second queen, of glass: one blow with a comb of her own, and she breaks.
##   gqueen:f_door     the glass she walks into.
##   gqueen:f_ring     THE RING OF MIRRORS. In five he stands beside her pale likeness; in one she stands dark and alone.
##   gqueen:f_splinters  the glass of one that was not hers, flying at him who broke it.
##   gqueen:f_sun      three glasses, the dust that shines along the light's way, and the light, leg by leg.
##   gqueen:f_end      her last glass, that cracks as she does.
## WHERE EACH WILL STRIKE: something goes on in the room there before it does, never a shape drawn on the floor: act3/gqueen_signs.gd.
## Every standing glass (also those of her hall, `stand_hall`): act3/gqueen_things.gd.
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
const Sign := preload("res://scripts/act3/gqueen_signs.gd")
const PAWN := {"life": 3, "hop": 0.34, "high": 30.0, "idle": 0.35, "lean": 0.45, "fall": 0.17, "half": 0.62, "steps": 7, "most": 13.0, "gap": 0.45}
const SECOND := {"rise": 0.55, "hit": 1.29, "long": 1.85, "reach": 2.3}
## (the owner of her ring: “It’s good.  But let’s spread it into a big circle maybe 1/2 the arena in diameter and give each mirror a HP bar”: nine tiles across, as he then saw it)
const RING := {"r": 4.5, "n": 6, "rise": 0.4, "long": 6.4, "shake": 1.3, "aim": 0.55, "life": 2, "hit": 0.8, "wrong": 0.5, "flies": 0.3}
const SUN := {"rise": 0.45, "from": 0.45, "throws": 1.75, "leg": 0.25, "over": 3.4, "half": 0.4, "every": 1.2, "hit": 0.2, "gone": 0.5}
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
			if not _rake(P, p):
				gone(P, p)
				return false
		"gqueen:f_lash":
			if not _acting(p) and float(p["t"]) < 0.5:
				gone(P, p)
				return false
			_lash_sign(P, p)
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
	_free(p, "light")
	for n in p.get("signs", []):
		if is_instance_valid(n):
			n.go()
	p["signs"] = []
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
	var sp = p.get("spikes")
	if sp == null or not is_instance_valid(sp):
		sp = Spikes.new()
		sp.p = p
		n.add_child(sp)
		p["spikes"] = sp
	sp.queue_redraw()
	# (the rime is pink where it grows as she is about to come, and gold at the very last)
	var F: GDScript = _fx()
	var due: float = float(F.LN["go"]) - float(F.LN["turn"])
	var burn := clampf((float(p["t"]) / due - 0.45) / 0.55, 0.0, 1.0) if float(p["left"]) < 0.0 and not p.has("gone_at") else 0.0
	(n.material as ShaderMaterial).set_shader_parameter("burn", burn)
	sp.burn = burn


## Sign `i` of mark `p`, made when first wanted.
static func _sign(P, p: Dictionary, i: int, kind: String):
	var A: Array = p.get("signs", [])
	while A.size() <= i:
		A.append(Sign.made(P, kind))
	p["signs"] = A
	return A[i]


static func _signs_go(p: Dictionary) -> void:
	for n in p.get("signs", []):
		if is_instance_valid(n):
			n.go()
	p["signs"] = []


## THE COMB: shards come up before her, from her outward, over all it will strike (RK: 2.6 tiles and 0.7 of a turn's way to either side; close by nearly all round
## her), where she will be by then, for it carries her on; and for a moment after it the way its teeth went.
static func _rake(P, p: Dictionary) -> bool:
	var F: GDScript = _fx()
	var src = p.get("src")
	if _acting(p):
		var t: float = src.h2.act["t"]
		p["last"] = t
		if t < float(F.RK["hit"]):
			var on: float = float(F.RK["lunge"]) * A1.smooth((float(F.RK["hit"]) - float(F.RK["go"])) / float(F.RK["over"]))
			var n = _sign(P, p, 0, "comb")
			if not p.has("way"):
				p["way"] = src.face
				var f: Vector2 = src.face
				var far: float = float(F.RK["reach"]) + 0.12
				var wide: float = float(F.RK["half"]) + 0.03
				n.strew(far, func(q: Vector2) -> float:
					var r := q.length()
					if r > far or r < 0.3 or absf(f.angle_to(q)) > (wide if r > 1.15 else wide * 2.4):
						return -1.0
					return clampf((r - 0.3) / 2.4, 0.0, 1.0), floori(p["x"] * 7.0) + floori(p["y"] * 13.0))
			n.rise(src.h2.a1.get("from", src.world) + (p["way"] as Vector2) * on, (t - 0.04) / 0.56, (t - 0.5) / 0.22)
		else:
			_signs_go(p)
		return t < 1.05
	# (jerked back, or struck dead, before it was down)
	return false


## THE LASH: the shards come up the way her train will come, from her one side round behind her to the other. She goes nearer to him as she turns: they are where she will
## stand by then.
static func _lash_sign(P, p: Dictionary) -> void:
	var F: GDScript = _fx()
	var LS: Dictionary = F.LS
	var t: float = p["t"]
	var src = p["src"]
	if is_instance_valid(src) and not src.dead and t < float(LS["stop"]):
		p["x"] = src.world.x
		p["y"] = src.world.y
	if t < float(LS["go"]) + 0.1:
		var n = _sign(P, p, 0, "lash")
		if not p.has("ends"):
			p["ends"] = src.world + (src.h2.a1["him"] as Vector2) * float(src.h2.a1["gap"])
			var back := -Vector2(p["fx"], p["fy"]).normalized()
			var far: float = float(p["long"]) + 0.35
			var a: float = float(LS["a"]) + 3.0
			n.strew(far, func(q: Vector2) -> float:
				var r := q.length()
				var g := rad_to_deg(back.angle_to(q))
				if r > far or r < 0.5 or absf(g) > a:
					return -1.0
				return clampf((a - g) / (2.0 * a), 0.0, 1.0), floori(p["x"] * 7.0) + floori(p["y"] * 13.0), 0.38)
		n.rise(p["ends"], (t - 0.02) / 0.44, (t - 0.38) / 0.18)
	else:
		_signs_go(p)


class Ice extends Node2D:
	var p: Dictionary
	static var _code: Shader

	func _init() -> void:
		if _code == null:
			_code = Shader.new()
			_code.code = """
shader_type canvas_item;
render_mode unshaded;
// a square of her floor gone to ice: white rime at its edge, clear and streaked in its middle. UV: in it, -1 to 1 either way; COLOR: r how far, g which, b and a the way
// it creeps, from the square before it to the one after. burn: the rime's own edge pink, then gold, as she is about to come.
uniform float burn = 0.0;
varying vec2 wp;
float h(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
float sn(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void vertex() { wp = VERTEX; }
void fragment() {
	vec2 q = floor(wp) + 0.5;
	float u = max(abs(UV.x), abs(UV.y));
	float rime = u + 0.24 * (sn(q / vec2(6.0, 3.0) + COLOR.g * 90.0) - 0.5);
	vec2 w = COLOR.ba * 2.0 - 1.0;
	float on = 0.5 + 0.5 * dot(UV, w) / max(abs(w.x) + abs(w.y), 0.01) + 0.34 * (sn(q / vec2(9.0, 4.0) + COLOR.g * 50.0) - 0.5);
	float come = COLOR.r * 1.5 - on;
	if (come <= 0.0 || rime <= 1.0 - COLOR.r * 1.4) discard;
	float s = mod(floor((q.x + 2.0 * q.y) / 6.0), 4.0);
	vec3 c = rime > 0.86 ? vec3(0.98, 0.992, 1.0) : rime > 0.66 ? vec3(0.77, 0.863, 0.988) : s < 1.5 ? vec3(0.70, 0.80, 0.96) : vec3(0.44, 0.57, 0.85);
	float al = rime > 0.66 || come < 0.12 ? 0.94 : 0.72;
	if (come < 0.12) c = vec3(0.98, 0.992, 1.0);
	float r = h(floor(q / 2.0) * 0.731);
	if (burn > 0.0 && rime > 0.80 && r < burn * 1.5) c = burn > 0.62 ? vec3(1.0, 0.91, 0.63) : vec3(1.0, 0.42, 0.62);
	COLOR = vec4(c, al);
}
"""
		material = ShaderMaterial.new()
		material.shader = _code

	func _draw() -> void:
		var FM = load("res://scripts/act3/gqueen_fight_marks.gd")
		var L: Array = p["line"]
		for i in range(1, L.size()):
			var k: float = FM.frozen(p, i)
			if k <= 0.0:
				continue
			var s: Vector2i = L[i]
			var pts := PackedVector2Array([Iso.to_screen(s.x, s.y), Iso.to_screen(s.x + 1, s.y), Iso.to_screen(s.x + 1, s.y + 1), Iso.to_screen(s.x, s.y + 1)])
			var w: Vector2i = s - (L[i - 1] as Vector2i)
			var c := Color(k, GP.hash(s.x, s.y, 9), 0.5 + 0.5 * w.x, 0.5 + 0.5 * w.y)
			draw_primitive(pts, PackedColorArray([c, c, c, c]), PackedVector2Array([Vector2(-1, -1), Vector2(1, -1), Vector2(1, 1), Vector2(-1, 1)]))


## The points of ice that stand along a frozen square's edges, over it.
class Spikes extends Node2D:
	var p: Dictionary
	var burn := 0.0

	func _draw() -> void:
		var FM = load("res://scripts/act3/gqueen_fight_marks.gd")
		var L: Array = p["line"]
		for i in range(1, L.size()):
			var k: float = FM.frozen(p, i)
			if k < 0.6:
				continue
			var s: Vector2i = L[i]
			for j in 7:
				var u := GP.hash(i * 7 + j, s.x, 13)
				var e := j % 4
				var q: Vector2 = [Vector2(u, 0), Vector2(1, u), Vector2(u, 1), Vector2(0, u)][e]
				var at := Iso.to_screen(s.x + q.x, s.y + q.y).round()
				var high := (4.0 + 9.0 * GP.hash(s.y, i * 5 + j, 14)) * (k - 0.6) / 0.4
				var lean := (GP.hash(j, i, 15) - 0.5) * 5.0
				if high < 1.5:
					continue
				draw_colored_polygon(PackedVector2Array([at + Vector2(-2, 0), at + Vector2(lean, -high), at + Vector2(2, 0)]), ICE[3 if j % 2 else 2])
				draw_line(at + Vector2(-2, 0), at + Vector2(lean, -high), ICE[4] if burn < 0.2 or j % 3 == 0 else (Color("#ff6b9e") if burn < 0.62 else GOLD[3]), 1.0)


# --- HER PIECES ---

## Where the three would stand, and the way they go: [[square, way], ...].
static func rows(m, to: Vector2) -> Array:
	var d: Vector2 = to - m.world
	var f := Vector2i(int(signf(d.x)), 0) if absf(d.x) >= absf(d.y) else Vector2i(0, int(signf(d.y)))
	var n := Vector2i(-f.y, f.x) * (1 if m.world.x + m.world.y > to.x + to.y else -1)
	var PT: Dictionary = _fx().PT
	var out: Array = []
	for k in PT["off"]:
		# (their row two squares short of him, his own file its middle: one hop, and those beside it are at him)
		var s := Vector2i(floori(to.x), floori(to.y)) - f * int(PT["ahead"]) + n * int(k)
		if m.mgr.clear(s.x + 0.5, s.y + 0.5, 0.35, false):
			out.append([s, f])
	return out


static func _mid(s: Vector2i) -> Vector2:
	return Vector2(s) + Vector2(0.5, 0.5)


## ONE AFTER ANOTHER, never more than two at once: whether this one may set out now.
static func _its_turn(P, p: Dictionary, src) -> bool:
	var busy := 0
	for q in P.list:
		if str(q.get("a1", "")) != "gqueen:f_pawn" or is_same(q, p):
			continue
		if q["st"] in ["hop", "lean", "fall"]:
			busy += 1
	if busy >= 2:
		return false
	# (a breath between one setting out and the next)
	return P._clock - float(src.h2.a1.get("piece_at", -9.0)) > 0.22


## (for the checks: what became of her pieces)
static var told := {}
static func _tell(what: String) -> void:
	told[what] = int(told.get(what, 0)) + 1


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
		_tell("over" if p.get("over", false) else ("old" if live else "she died"))
		_burst(P, p, at)
		return false
	# (she goes through it: her own doing)
	if src.h2._id() == "gqueen:fly" and src.world.distance_to(at) < 0.8:
		_tell("she flew through")
		_burst(P, p, at)
		return false
	match st:
		"rise":
			if u >= 0.45:
				p["st"] = "stand"
				p["s"] = 0.0
				_lands(P, p, at)
		"stand" when not _its_turn(P, p, src):
			# (two of them are on their way: this one waits, and is still)
			p["s"] = minf(u, 0.21)
		"stand":
			var side := 0
			if u > 0.2 and hero.alive:
				# (at where he will be: it leans when he is on that square, or about to be)
				var to: Vector2 = hero.world + (src.h2.a1.get("hv", Vector2.ZERO) as Vector2) * 0.32
				for k in [-1, 1]:
					if to.distance_to(_mid(s + f + Vector2i(-f.y, f.x) * k)) < 0.62:
						side = k
			if side != 0:
				_tell("leans")
				_fx().take(P.sfx, "gqueen_square")
				src.h2.a1["piece_at"] = P._clock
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
						src.h2.peril(src, "gqueen:f_second", at, src.h2.hers(src, "second", {"dur": 9.0, "dmg": float(p["dmg"]) * 1.92}))
					_burst(P, p, at)
					return false
				else:
					p["st"] = "hop"
					src.h2.a1["piece_at"] = P._clock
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
				if hero.alive and absf(hero.world.x - on.x) <= float(PAWN["half"]) and absf(hero.world.y - on.y) <= float(PAWN["half"]) and A1.open_to(hero):
					_tell("strikes")
					P._hurt(p, p["dmg"], on)
				hero.kick(2.5)
				_burst(P, p, at.lerp(on, 0.75))
				return false
	if st == "lean" or st == "fall":
		var on := _mid(s + f + Vector2i(-f.y, f.x) * int(p["side"]))
		var k := 1.0 if st == "fall" else u / float(PAWN["lean"])
		p["on"] = on
		p["near"] = k
	var n = p.get("node")
	if n == null or not is_instance_valid(n):
		n = Things.sprite(P.stands)
		p["node"] = n
	Things.wear(n, pic, clampf(u / 0.4, 0.05, 1.0) if st == "rise" else 1.0)
	n.visible = st != "rise" or u > 0.0
	var scr := Iso.to_screen(at.x, at.y)
	n.position = scr + Vector2(roundf(shake * sin(u * 70.0)), 0)
	n.offset.y -= roundf(up)
	n.modulate = Color(2.2, 2.2, 2.4) if float(p["t"]) - float(p["struck"]) < 0.08 else Color.WHITE
	# (he behind it is seen through it)
	var off := Iso.to_screen(hero.world.x - at.x, hero.world.y - at.y)
	p["thin"] = move_toward(float(p.get("thin", 1.0)), 0.5 if absf(off.x) < 24.0 and off.y < -2.0 and off.y > -58.0 else 1.0, dt * 6.0)
	n.modulate.a = p["thin"]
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
	# (five of them come down one after another: one is heard for two that fall close together, every second one softer, and those far from him hardly)
	var a1: Dictionary = p["src"].h2.a1
	var since: float = P._clock - float(a1.get("knock_at", -9.0))
	if since < 0.42:
		return
	a1["knock_at"] = P._clock
	a1["knock_soft"] = since < 1.0 and not a1.get("knock_soft", false)
	_fx().hear(P.sfx, "gqueen_pawn", (0.7 if a1["knock_soft"] else 1.0) * (1.0 if at.distance_to(P.hero.world) < 5.0 else 0.6))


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
		n.material = Things.glassy()
		P.stands.add_child(n)
		p["node"] = n
	var u := t - float(SECOND["rise"])
	var fr: Dictionary = src.art.frame(f.x, f.y, "rake" if u > 0.0 else "idle", clampi(int(maxf(0.0, u) * 30.0), 0, 36))
	n.texture = fr["tex"]
	n.offset = fr["offset"]
	n.scale = Vector2.ONE * float(fr["scale"])
	var go := f * 1.0 * A1.smooth((u - 0.67) / 0.16)
	n.position = Iso.to_screen(at.x + go.x, at.y + go.y)
	n.modulate = Color(1, 1, 1, 0.9 * clampf(t / 0.4, 0.0, 1.0))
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
	# (as into water: from where her hand goes in, ring after ring)
	p["panes"][0].rings(t - float(_fx().IN["go"]))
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
		# (six breaks round him, no two neighbours alike)
		p["panes"] = range(spots.size()).map(func(i): return Things.Pane.new().set_up(P, spots[i], _tag(spots[i], Vector2(p["x"], p["y"])), [0, 3, 1, 4, 2, 3][i % 6]))
	var on: bool = is_instance_valid(src) and not src.dead and src.h2._id() == "gqueen:inring" and not p.get("over", false)
	if on and t >= float(RING["long"]) - float(RING["aim"]) and not p.has("aim"):
		p["aim"] = P.hero.world
		_fx().take(P.sfx, "gqueen_shards", 3)
	if not on and float(p["left"]) < 0.0:
		# (found or not: all that are left burst)
		p["left"] = 0.0
		_fx().goes_dark(P, P.sfx, true)
		for i in spots.size():
			if not p["panes"][i].gone:
				_breaks(P, p, i, i == int(p["true"]))
	if float(p["left"]) >= 0.0:
		p["left"] = float(p["left"]) + dt
	var left: float = p["left"]
	if p.has("aim") and left < 0.0:
		# (hers is not found: shards spring up one after another from her glass toward him, the way she will come over the floor)
		var from: Vector2 = spots[int(p["true"])]
		var d: Vector2 = (p["aim"] as Vector2) - from
		var k := (t - float(RING["long"]) + float(RING["aim"])) / float(RING["aim"])
		if d.length() > 0.2:
			var n = _sign(P, p, 0, "way")
			if n._sites.is_empty():
				var f := d.normalized()
				var far := d.length() + 1.6
				var half: float = float(_fx().FLY_HALF) + 0.05
				n.strew(far, func(q: Vector2) -> float:
					var ahead := q.dot(f)
					if ahead < 0.35 or ahead > far or absf(q.x * f.y - q.y * f.x) > half:
						return -1.0
					return ahead / far, floori(from.x * 7.0) + floori(from.y * 13.0), 0.29)
			n.rise(from, k * 1.25, (k - 0.5) / 0.4)
	elif left >= 0.0:
		_signs_go(p)
	for i in spots.size():
		var g = p["panes"][i]
		var k := minf(t / float(RING["rise"]), 1.0) if left < 0.0 else clampf(1.0 - (left - 1.6) / 0.5, 0.0, 1.0)
		var late := t > float(RING["long"]) - float(RING["shake"]) and on
		g.show_it(k, 2 if int(p["life"][i]) < int(RING["life"]) else (1 if late else 0), 0.5 if t - float(p["last"][i]) < 0.1 else 0.0, 1.0 if late else 0.0)
		if on and not g.gone:
			g.seen(src, P.hero, P._clock, i == int(p["true"]), i)
	return left < 2.1


## (each glass's bar of life over it, as a monster's: his word, “give each mirror a HP bar”; over everything that stands)
static func _bars(c: CanvasItem, p: Dictionary) -> void:
	if float(p["left"]) >= 0.0 or float(p["t"]) < float(RING["rise"]):
		return
	const W := 44.0
	for i in p["spots"].size():
		if p["panes"].size() <= i or p["panes"][i].gone:
			continue
		var s := Iso.to_screen(p["spots"][i].x, p["spots"][i].y)
		var at := (s - Vector2(W * 0.5, 146.0)).round()
		var k := clampf(float(p["life"][i]) / float(RING["life"]), 0.0, 1.0)
		c.draw_rect(Rect2(at - Vector2(2, 2), Vector2(W + 4, 10)), Color("#100c18"))
		c.draw_rect(Rect2(at, Vector2(W, 6)), Color("#3a1428"))
		c.draw_rect(Rect2(at, Vector2(roundf(W * k), 6)), Color("#ff3a78"))
		c.draw_rect(Rect2(at, Vector2(roundf(W * k), 2)), Color("#ffd0e4"))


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
				_fx().goes_dark(P, P.sfx)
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


## THE GLASSES OF HER HALL, blue and whole as the fight begins: five along its long back wall, each before one of its arches, one on the wall beside her great glass, and that one.
## Flat against the walls: the floor is free for the two of them. Each that breaks in her moves is one of these, and is not put back. [along the hall, across it, tiles; which of
## them breaks as the how manieth]
const HALL := [[-9.9, 9.15, 2], [-5.5, 9.15, 0], [-1.1, 9.15, 4], [3.3, 9.15, 1], [7.7, 9.15, 3], [-10.65, -6.1, 5]]
static func hall_place(F: Dictionary, i: int) -> Vector2:
	return Vector2(F["x"], F["y"]) + (F["u"] as Vector2) * float(HALL[i][0]) + (F["v"] as Vector2) * float(HALL[i][1])


static func stand_hall(P, p: Dictionary, F: Dictionary) -> void:
	if (p.get("panes", []) as Array).is_empty():
		var A: Array = []
		for i in HALL.size():
			A.append(Things.Pane.new().set_up(P, hall_place(F, i), "p" if F["along_x"] == (i < 5) else "n", i))
		A.append(Things.Pane.new().set_up(P, F["mirror"], "g"))
		p["panes"] = A
	var broke := int(p.get("broke", 0))
	for i in HALL.size():
		var g = p["panes"][i]
		if int(HALL[i][2]) * 2 < broke and not g.gone:
			g.gone = true
		g.show_it(1.0, 0)
		if not g.gone:
			g.mirrors(p.get("src"), P.hero, F["v"] if i < 5 else F["u"])
	# (each that goes takes its light with it: gallery_anew.gd _quieter)
	p["dark"] = (p["panes"] as Array).reduce(func(n, g): return n + (1 if g.gone else 0), 0)
	for g in p["panes"]:
		g.dusk = 0.90 - 0.017 * int(p["dark"])
	var great = p["panes"][HALL.size()]
	if broke >= 12:
		if not p.has("great"):
			p["great"] = P._clock + 1.9
		if not great.gone and float(P._clock) > float(p["great"]):
			_fx().goes_dark(P, P.sfx)
		great.gone = float(P._clock) > float(p["great"])
	great.show_it(1.0, 2 if broke >= 12 else 0)
	if not great.gone:
		great.mirrors(p.get("src"), P.hero, F["u"])


# --- THE SUN THROWN ---

## THE WAY IT WILL TAKE, the page's greatest picture: from her at one end of the hall over where he stands to a glass at the other end; from it to one far out on the side that has
## the more room; and from that back across her own beam to a third: a triangle as large as the hall. {way, left, last, lit}
static func sun_way(m, hero) -> Dictionary:
	var open := func(q: Vector2) -> bool: return m.mgr.clear(q.x, q.y, 0.4, false)
	var out := func(from: Vector2, d: Vector2, most: float) -> float:
		var far := 0.0
		while far < most and open.call(from + d * (far + 0.25)):
			far += 0.25
		return far
	var s: Vector2 = m.world
	var h: Vector2 = hero.world + (m.h2.a1.get("hv", Vector2.ZERO) as Vector2) * 0.3
	# (through him; but never so steep that it would not go down the length of the hall)
	var F: Dictionary = _fx().hall_frame(m.mgr.main)
	var mid: Vector2 = Vector2(F["x"], F["y"]) if not F.is_empty() else h
	var axis: Vector2 = (mid - s).normalized() if mid.distance_to(s) > 1.5 else m.face
	var d: Vector2 = (h - s).normalized() if h.distance_to(s) > 0.5 else axis
	d = axis.rotated(clampf(axis.angle_to(d), -0.55, 0.55))
	var long: float = maxf(2.0, out.call(s, d, 15.0) - 0.3)
	var a := s + d * long
	var n := Vector2(-d.y, d.x)
	var best := 0.0
	var b := s + d * long * 0.6
	for side in [1.0, -1.0]:
		for u in [0.72, 0.6, 0.48]:
			var foot := s + d * long * float(u)
			var room: float = out.call(foot, n * side, 7.5)
			# (rather toward the eye, as on the page, and never right before him)
			var q: Vector2 = foot + n * side * maxf(0.8, room - 0.3)
			var e: Vector2 = Iso.to_screen(q.x - h.x, q.y - h.y)
			var is_worth := room + (0.8 if (n * side).x + (n * side).y > 0.0 else 0.0) - (3.0 if absf(e.x) < 60.0 and e.y > 0.0 and e.y < 120.0 else 0.0)
			if is_worth > best:
				best = is_worth
				b = q
	# (on the side away from the eye, whichever side the other stands on: the light passes before this glass, and no way crosses another in the open)
	var beyond := n if n.x + n.y < 0.0 else -n
	var c0 := s + d * long * 0.27
	# (just beside the first way, so that the last one closes the triangle; but so far off it that a shot at her down that way does not strike this glass by chance)
	var c := c0 + beyond * clampf(out.call(c0, beyond, 1.25) - 0.2, 0.3, 0.9)
	return {"way": [s, a, b, c], "left": -1.0, "last": -9.0, "lit": 0}


## Where she goes to throw it from: that end of the hall, on the picture's left or its right, that he is farther from.
static func sun_spot(m, hero) -> Vector2:
	var F: Dictionary = _fx().hall_frame(m.mgr.main)
	if F.is_empty():
		return m.world
	var mid := Vector2(F["x"], F["y"])
	var best: Vector2 = m.world
	var most := -INF
	for w in [Vector2(-1.0, 0.86), Vector2(1.0, -0.86), Vector2(-1.0, 0.55), Vector2(1.0, -0.55)]:
		var d := (w as Vector2).normalized()
		var far := 0.0
		while far < 8.6 and m.mgr.clear((mid + d * (far + 0.3)).x, (mid + d * (far + 0.3)).y, 0.45, false):
			far += 0.3
		var q := mid + d * maxf(0.0, far - 0.7)
		var worth: float = q.distance_to(hero.world) - 0.45 * q.distance_to(m.world) + far * 0.3
		if worth > most:
			most = worth
			best = q
	return best


## Its corners on the screen: her sail's middle, the middle of each glass, the floor.
static func _corner(p: Dictionary, i: int) -> Vector2:
	var w: Vector2 = p["way"][i]
	return Iso.to_screen(w.x, w.y) - Vector2(0, [104.0, 62.0, 62.0, 62.0][i])


## How far leg `i` has run, 0 to 1.
static func _run_of(p: Dictionary, i: int) -> float:
	return clampf((float(p["t"]) + float(SUN["from"]) * 0.0 - float(SUN["throws"]) - i * float(SUN["leg"])) / 0.09, 0.0, 1.0)


static func _sun(P, p: Dictionary, dt: float) -> bool:
	var src = p["src"]
	var t: float = p["t"]
	var hero = P.hero
	if (p.get("panes", []) as Array).is_empty():
		var c: Vector2 = ((p["way"][0] as Vector2) + p["way"][1] + p["way"][2]) / 3.0
		p["panes"] = [1, 2, 3].map(func(i): return Things.Pane.new().set_up(P, p["way"][i], _tag(p["way"][i], c), i + 1))
	var on: bool = is_instance_valid(src) and not src.dead and src.h2._id() == "gqueen:sail" and t < float(SUN["over"]) and not p.get("over", false)
	if not on and float(p["left"]) < 0.0:
		p["left"] = 0.0
	if float(p["left"]) >= 0.0:
		p["left"] = float(p["left"]) + dt
	var legs := 3
	if p.has("back"):
		legs = int(p["back"]) + 1
	# (where it will burn: each leg's own way over the floor, from the first of the dust till it runs it)
	for i in 3:
		var A: Vector2 = p["way"][i]
		var B: Vector2 = p["way"][i + 1]
		var from := A.lerp(B, 0.12)
		if on and i < legs and _run_of(p, i) <= 0.0:
			var due: float = float(SUN["throws"]) + i * float(SUN["leg"])
			var k := (t - float(SUN["from"])) / (due - float(SUN["from"]))
			_sign(P, p, i, "sun").gather(from, B - from, float(SUN["half"]) + 0.08, k, (k - 0.7) / 0.3)
		elif (p.get("signs", []) as Array).size() > i and is_instance_valid(p["signs"][i]):
			p["signs"][i].go()
	# (it ends in a held breath 1.13 s on, and the light comes right on it)
	if on and t >= float(SUN["throws"]) - 1.13 and not p.has("dusted"):
		p["dusted"] = true
		_fx().take(P.sfx, "gqueen_dust")
	for i in legs:
		if on and _run_of(p, i) > 0.0 and int(p["lit"]) <= i:
			p["lit"] = i + 1
			p["last"] = -9.0
			if i == 0:
				_fx().hear(P.sfx, "gqueen_beam")
				src.h2.cries(src, "gqueen_roar_1")
			if i == 0:
				hero.kick(2.5)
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
			if _fx()._near(hero.world, a.lerp(b, 0.12), b) <= float(SUN["half"]):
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
	_sun_light(P, p, on, legs)
	return float(p["left"]) < 1.3


## The light it lays on the floor under its way, warm, in hard steps; the paving's joints are seen in it.
static func _sun_light(P, p: Dictionary, on: bool, legs: int) -> void:
	var n = p.get("light")
	if n == null or not is_instance_valid(n):
		n = SunFloor.new()
		# (the shader whole before it is worn: one given its words afterwards is not taken)
		var sh := Shader.new()
		sh.code = _fx().Train._glow_shader().code.replace("vec3(0.27, 0.27, 0.29)", "vec3(0.62, 0.50, 0.28)")
		var mat := ShaderMaterial.new()
		mat.shader = sh
		n.material = mat
		n.material.set_shader_parameter("gives", 1.5)
		P.add_child(n)
		P.move_child(n, 0)
		p["light"] = n
	var st := PackedVector4Array()
	var k := 1.0 if on else clampf(1.0 - float(p["left"]) / 0.25, 0.0, 1.0)
	for i in p["way"].size():
		var w: Vector2 = p["way"][i]
		var lit: bool = i <= legs and (i == 0 or _run_of(p, i - 1) > 0.0) and _run_of(p, 0) > 0.0
		st.append(Vector4(w.x, w.y, 0.12, (0.86 if lit else 0.0) * k))
	while st.size() < 7:
		st.append(st[st.size() - 1])
	n.material.set_shader_parameter("st", st)
	var from := Vector2(INF, INF)
	var to := Vector2(-INF, -INF)
	for q in p["way"]:
		var s := Iso.to_screen(q.x, q.y)
		from = from.min(s)
		to = to.max(s)
	n.box = Rect2(from - Vector2(80, 40), to - from + Vector2(160, 80))
	n.queue_redraw()


class SunFloor extends Node2D:
	var box := Rect2()
	func _draw() -> void:
		draw_rect(box, Color.WHITE)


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
	float w = COLOR.g * 40.0 * (0.62 + 0.62 * h(vec2(blade, side + tick * 0.37)));
	float a = abs(uv.y);
	if (a > w) discard;
	float bar = h(vec2(floor((uv.x - tick * 7.0 + uv.y * 1.5) / 5.0), 8.0));
	vec3 c = vec3(0.925, 0.698, 0.33); float al = 0.62;
	if (a < w * 0.66) { c = bar < 0.24 ? vec3(0.925, 0.698, 0.33) : vec3(1.0, 0.91, 0.63); al = 0.9; }
	if (a < w * 0.42) { c = bar < 0.1 ? vec3(1.0, 0.91, 0.63) : vec3(1.0, 1.0, 0.98); al = 1.0; }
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
		for i in (int(p["back"]) + 1 if p.has("back") else 3):
			var r: float = FM._run_of(p, i)
			if r > 0.0:
				var since: float = t - float(FM.SUN["throws"]) - i * float(FM.SUN["leg"])
				var a: Vector2 = FM._corner(p, i)
				leg(a, a.lerp(FM._corner(p, i + 1), r), 1.0, 12.0 + 7.0 * maxf(0.0, 1.0 - since / 0.15))


## The dust along its way: a good second of it before the light, thicker and brighter as it comes.
static func _dust(P, c: CanvasItem, p: Dictionary) -> void:
	var t: float = p["t"]
	var from: float = SUN["from"]
	if t < from or float(p["left"]) >= 0.0:
		return
	var k := clampf((t - from) / (float(SUN["throws"]) - from), 0.0, 1.0)
	for i in 3:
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
	if not p.has("dies"):
		# (never close by her great glass or a wall, where the frames would hide her: her last glide takes her clear of them)
		p["dies"] = Vector2(p["x"], p["y"])
		var F: Dictionary = _fx().hall_frame(P.hero.monsters.main)
		if not F.is_empty():
			var q := Vector2(clampf(p["x"], F["x"] - 7.0, F["x"] + 8.0), clampf(p["y"], F["y"] - 6.0, F["y"] + 6.5))
			# (nor onto him)
			var from: Vector2 = q - P.hero.world
			if q != p["dies"] and from.length() < 1.6:
				q = P.hero.world + (from.normalized() if from.length() > 0.1 else Vector2(1, 0)) * 1.8
			if P.hero.monsters.clear(q.x, q.y, 0.4, false):
				p["x"] = q.x
				p["y"] = q.y
	var at := Vector2(p["x"], p["y"])
	if t < 0.7 and is_instance_valid(src) and src is Node:
		src.world = (p["dies"] as Vector2).lerp(at, A1.smooth(t / 0.6))
	# (the picture goes to her: she and her glass near its middle, he still in it)
	if t < 14.0:
		var off := Iso.to_screen(at.x - P.hero.world.x, at.y - P.hero.world.y) + Vector2(0, -44)
		P.hero.look_pace = 2.2
		P.hero.look_want = Vector2(clampf(off.x * 0.8, -300.0, 300.0), clampf(off.y * 0.9, -170.0, 170.0))
	if (p.get("panes", []) as Array).is_empty():
		_last_glass(P, p, src, at)
	var g = p["panes"][0]
	# (whole again, if she was half seen through for him who stood behind her: gqueen_fight.gd _let_him_be_seen)
	if is_instance_valid(src) and src is Node and t < 1.0 and src.get("_sprite") != null:
		src._sprite.modulate.a = move_toward(src._sprite.modulate.a, 1.0, 6.0 * P.get_process_delta_time())
	# (she turns to it as she sinks)
	if is_instance_valid(src) and src is Node and t < 1.0:
		var was: float = p["from"]
		src.face = Vector2.from_angle(was + wrapf((p["way"] as Vector2).angle() - was, -PI, PI) * A1.smooth(t / 0.8))
	# (her own lines run from 1.3 to 3.0, and she comes apart from 3.42 on: src/art/gqueen_fight_end.ts END; her sound is of the same length)
	# (the glass goes on standing, cracked as she was: for once it has told the truth)
	if t >= END["parts"] and not p.has("fell"):
		p["fell"] = 1
		P.hero.kick(3.0)
	if t >= END["crack"] and int(p["done"]) == 0:
		p["done"] = 1
		_fx().hear(P.sfx, "gqueen_end")
		if is_instance_valid(src) and src is Node and src.h2 != null:
			src.h2.cries(src, "gqueen_death")
	g.show_it(minf(t / 0.5, 1.0) if t < 15.0 else 1.0 - (t - 15.0) / 0.8, 0 if t < END["crack"] else (1 if t < 2.0 else 2), 0.25 if t < END["crack"] else 0.0)
	# (it gives her back as she kneels, and the crack runs through both)
	if is_instance_valid(src) and src is Node and t < float(END["parts"]):
		g.kneels(src, p["way"])
	else:
		g.her.visible = false
	var T = src.h2.train if is_instance_valid(src) and src.h2 != null else null
	if T != null and is_instance_valid(T):
		T.glassy = clampf((t - END["crack"]) / 1.7, 0.0, 1.0)
		# (gone up like a sail as she was struck: it comes down with her)
		T.sail = move_toward(T.sail, 0.0, 2.4 * P.get_process_delta_time())
		if t >= END["parts"] + 0.35 and not p.has("tore"):
			p["tore"] = true
			for i in range(1, T.left + 1, 2):
				shards(P, T.P[i], 5, 0.7, 16.0)
			src.set_meta("glass_gone", true)
			T.visible = false


## Her last glass, one she can look into from where she kneels: at the side of the picture he does not stand on, or before her if she is turned from the eye.
## [the way to it, how it stands, how far off]
const LAST := [[Vector2(1, -1), "f", 2.1], [Vector2(-1, 1), "f", 2.1], [Vector2(-1, -1), "f", 1.5], [Vector2(-1, 0), "g", 1.5]]
static func _last_glass(P, p: Dictionary, src, at: Vector2) -> void:
	var face: Vector2 = src.face if is_instance_valid(src) and src is Node else Vector2(1, 1)
	var best: Array = LAST[0]
	var least := INF
	for q in LAST:
		var d := (q[0] as Vector2).normalized()
		var spot := at + d * float(q[2])
		var cost := absf(face.angle_to(d)) * 0.5 + (0.0 if (q[0] as Vector2).x * (q[0] as Vector2).y < 0.0 else 1.4)
		if P.hero.world.distance_to(spot) < 1.6 or (P.hero.world - at).normalized().dot(d) > 0.6:
			cost += 3.0
		if not P.hero.monsters.clear(spot.x, spot.y, 0.5, false):
			cost += 6.0
		if cost < least:
			least = cost
			best = q
	p["way"] = (best[0] as Vector2).normalized()
	p["from"] = face.angle()
	p["panes"] = [Things.Pane.new().set_up(P, at + p["way"] * float(best[2]), best[1])]


# --- on the floor ---

static func draw(P, p: Dictionary) -> void:
	match str(p["a1"]):
		"gqueen:f_rake":
			if _rake_behind(p):
				_claws(P, p)
		"gqueen:f_furrow":
			var t: float = p["t"]
			_furrows(P, Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), t, clampf((float(p["dur"]) - t) / 0.6, 0.0, 1.0))
		"gqueen:f_pawn":
			for q in p["cracks"]:
				_crack(P, q[0], float(p["t"]) - float(q[1]))
			if p["st"] in ["lean", "fall"] and p.has("on"):
				_tips(P, Vector2(p["x"], p["y"]), p["on"], float(p["near"]))
			if float(p.get("up", 0.0)) > 0.0:
				# (its shade under it as it hops)
				_shade(P, Vector2(p["x"], p["y"]), 0.3 + 0.55 * 0.7, 0.42)
		"gqueen:f_shards":
			var t: float = p["t"]
			for i in int(p["n"]):
				if t < _lies(p, i):
					continue
				var a := clampf((float(p["dur"]) - t) / 0.4, 0.0, 1.0)
				var h := GP.hash(i + int(p["seed"]), 6, 61)
				var q := _shard(p, i, _lies(p, i))
				slab(P, q, 5.5 + 7.0 * GP.hash(i + int(p["seed"]), 2, 61), h * TAU + _lies(p, i) * 5.0, 0.0, i + int(p["seed"]), a)


## Where a piece came down: rime shoots in from the four corners of its square, branching, and melts; and dust is pressed out from under it.
static func _crack(P, at: Vector2, t: float) -> void:
	if t > 0.95:
		return
	var s := Vector2(floorf(at.x), floorf(at.y))
	var mid := s + Vector2(0.5, 0.5)
	var a := clampf((0.95 - t) / 0.45, 0.0, 1.0)
	var grown := A1.smooth(t / 0.2)
	var seed_ := int(s.x) * 7 + int(s.y) * 13
	for c in 4:
		var corner: Vector2 = s + [Vector2(0.03, 0.03), Vector2(0.97, 0.03), Vector2(0.97, 0.97), Vector2(0.03, 0.97)][c]
		var way := (mid - corner).normalized()
		# (three ferns out of each: one inward, one along either edge)
		for f in 3:
			var turn: float = [0.0, 0.62, -0.62][f] + (GP.hash(c, f, seed_ + 3) - 0.5) * 0.3
			var far: float = ([0.44, 0.40, 0.38][f] as float) * (0.75 + 0.4 * GP.hash(f, c, seed_ + 5)) * grown
			var d := way.rotated(turn)
			var was := corner
			var n := 4
			for i in range(1, n + 1):
				var q: Vector2 = corner + d * far * float(i) / n + d.orthogonal() * (GP.hash(i, c * 3 + f, seed_) - 0.5) * 0.05
				var tone: Color = ICE[4 if i < 3 else 3]
				P.draw_line(Iso.to_screen(was.x, was.y).round(), Iso.to_screen(q.x, q.y).round(), Color(tone, a), 2.0 if i == 1 else 1.0)
				# (its barbs, shorter toward the tip)
				if i < n and (f == 0 or i == 2):
					for side in [1.0, -1.0]:
						var b: Vector2 = q + d.rotated(side * 0.85) * far * 0.30 * (1.0 - float(i) / (n + 0.6)) * (0.6 + 0.8 * GP.hash(i, f, seed_ + int(side) + 9))
						P.draw_line(Iso.to_screen(q.x, q.y).round(), Iso.to_screen(b.x, b.y).round(), Color(ICE[3], a * 0.9), 1.0)
				was = q
	if t < 0.3:
		var c := Iso.to_screen(at.x, at.y)
		for i in 12:
			var w := i * TAU / 12.0
			var d := 14.0 + 46.0 * sqrt(t / 0.3)
			P.draw_rect(Rect2((c + Vector2(cos(w) * d, sin(w) * d * 0.5)).floor(), Vector2(3, 2)), Color(0.72, 0.74, 0.88, 1.0 - t / 0.3))


## WHERE ONE OF HER PIECES WILL COME DOWN: its own shade tips over the floor before it, longer and darker as it leans, and the square under it gives: it breaks into four slabs
## of that very square, each as thick as the paving is, that tilt and stand apart; what is in the gaps is pink, then gold.
const SHAPE := [[0.0, 0.36], [0.10, 0.37], [0.18, 0.27], [0.36, 0.15], [0.56, 0.12], [0.60, 0.21], [0.66, 0.21], [0.69, 0.12], [0.76, 0.2], [0.86, 0.23], [0.95, 0.16], [1.0, 0.03]]
static func _tips(P, at: Vector2, on: Vector2, k: float) -> void:
	var s := Vector2(floorf(on.x), floorf(on.y))
	var seed_ := int(s.x) * 7 + int(s.y) * 13
	# (the square and a third of a tile of those round it, its rim as it broke: six slabs, no two alike)
	var mid_ := s + Vector2(0.5, 0.5)
	var rim: Array = []
	for i in 10:
		var w := (i + 0.5 * GP.hash(i, seed_, 81)) * TAU / 10.0
		var d := Vector2.from_angle(w)
		rim.append(mid_ + d * minf(0.88, 0.62 / maxf(absf(d.x), absf(d.y))) * (0.92 + 0.3 * GP.hash(i, seed_, 84)))
	var m1 := mid_ + Vector2(-0.16 + 0.12 * GP.hash(1, seed_, 85), -0.20)
	var m2 := mid_ + Vector2(0.14, 0.10 + 0.14 * GP.hash(2, seed_, 85))
	var plates := [[rim[8], rim[9], rim[0], m2, m1], [rim[0], rim[1], rim[2], m2], [rim[2], rim[3], m2], [rim[3], rim[4], rim[5], m1, m2], [rim[5], rim[6], m1], [rim[6], rim[7], rim[8], m1]]
	var give := clampf((k - 0.05) / 0.35, 0.0, 1.0)
	if give > 0.0:
		var top := _square_colour(P, s)
		var hot := Color("#ff4f8a") if k < 0.72 else GOLD[3]
		var S := PackedVector2Array(rim.map(func(q): return Iso.to_screen(q.x, q.y)))
		P.draw_colored_polygon(S, Color(0.04, 0.03, 0.13).lerp(hot, clampf((k - 0.12) / 0.3, 0.0, 1.0)))
		var order := range(6)
		order.sort_custom(func(a, b): return plates[a].reduce(func(t, q): return t + q.x + q.y, 0.0) / plates[a].size() < plates[b].reduce(func(t, q): return t + q.x + q.y, 0.0) / plates[b].size())
		for i in order:
			var pts: Array = plates[i]
			var mid := Vector2.ZERO
			for q in pts:
				mid += q / float(pts.size())
			# (tipped so that its upper side is seen: its far edge goes up, never past edge on)
			var lean := Vector2.from_angle(-0.75 * PI + (GP.hash(i, seed_, 83) - 0.5) * 2.4)
			var high := (3.0 + 5.0 * GP.hash(i, seed_, 82)) * give * (0.7 + 0.5 * k)
			var steep := (12.0 + 12.0 * GP.hash(i, seed_, 86)) * give * (0.6 + 0.5 * k)
			var o := PackedVector2Array()
			for q in pts:
				# (a little smaller than its place, so that the gaps are seen; one side of it up in the air)
				var w: Vector2 = mid + ((q as Vector2) - mid) * (1.0 - 0.3 * give)
				o.append(Iso.to_screen(w.x, w.y) - Vector2(0, maxf(0.0, high + steep * ((q as Vector2) - mid).dot(lean))))
			var tone: float = [0.10, -0.24, 0.22, -0.10, 0.16, -0.18][i]
			# (two tones off the floor round it: darker where a window's light lies, lighter where none does)
			tone += -0.34 if top.get_luminance() > 0.42 else 0.12
			var col := top.lightened(tone) if tone > 0.0 else top.darkened(-tone)
			var under := PackedVector2Array()
			for q in o:
				under.append(q + Vector2(0, 9))
			_fan(P, under, top.darkened(0.72))
			_fan(P, o, col)
			for n in o.size():
				var e := o[(n + 1) % o.size()] - o[n]
				# (its upper edges take the light)
				if e.x >= 0.0:
					P.draw_line(o[n], o[(n + 1) % o.size()], Color("#e6ecff"), 1.0)
				else:
					# (and what burns under them runs along the edges on the eye's side)
					P.draw_line(o[n] + Vector2(0, 1), o[(n + 1) % o.size()] + Vector2(0, 1), hot, 2.0)
	# (its shade, over them)
	var way := (on - at)
	var n := Vector2(-way.y, way.x).normalized()
	var long := lerpf(0.3, 1.45, minf(1.0, k * 1.1)) / maxf(0.01, way.length())
	var o := PackedVector2Array()
	for q in SHAPE:
		var w: Vector2 = at + way * float(q[0]) * long + n * float(q[1])
		o.append(Iso.to_screen(w.x, w.y))
	for i in range(SHAPE.size() - 1, -1, -1):
		var w: Vector2 = at + way * float(SHAPE[i][0]) * long - n * float(SHAPE[i][1])
		o.append(Iso.to_screen(w.x, w.y))
	P.draw_colored_polygon(o, Color(0.03, 0.03, 0.13, 0.26 + 0.24 * k))


## (a slab from its middle out: however it is tipped, it can be drawn)
static func _fan(P, o: PackedVector2Array, col: Color) -> void:
	var c := Vector2.ZERO
	for q in o:
		c += q / float(o.size())
	var pts := PackedVector2Array(o)
	pts.append(c)
	var of := PackedInt32Array()
	for n in o.size():
		of.append_array([o.size(), n, (n + 1) % o.size()])
	var cols := PackedColorArray()
	cols.resize(pts.size())
	cols.fill(col)
	RenderingServer.canvas_item_add_triangle_array(P.get_canvas_item(), of, pts, cols)


## What a square of her floor looks like: light or dark, or the carpet, in a window's light or out of it.
static func _square_colour(P, s: Vector2) -> Color:
	var main = P.hero.monsters.main
	var F: Dictionary = _fx().hall_frame(main)
	var mid := s + Vector2(0.5, 0.5)
	var red: bool = not F.is_empty() and absf((mid - Vector2(F["x"], F["y"])).dot(F["v"])) < 1.4
	var light: bool = (int(s.x) + int(s.y)) % 2 == 0
	var place = main.look.anew if main.look != null else null
	var lit: bool = place != null and is_instance_valid(place) and place.has_method("at_floor") and place.at_floor(mid).r > 0.5
	if lit:
		return Color("#9b93a0") if red else (Color("#b5b2a5") if light else Color("#a4a29a"))
	return Color("#45306e") if red else (Color("#5d6184") if light else Color("#434768"))


static func _shade(P, at: Vector2, r: float, a: float) -> void:
	var c := Iso.to_screen(at.x, at.y)
	var o := PackedVector2Array()
	for i in 14:
		var w := i * TAU / 14.0
		var k := 1.0 if i % 2 == 0 else 0.93
		o.append(c + Vector2(cos(w) * 45.0, sin(w) * 22.5) * r * k)
	P.draw_colored_polygon(o, Color(0.03, 0.03, 0.12, a))


## WHAT THE COMB'S TEETH LEAVE, the page's: five torn furrows, thin where a tooth went in, deep, thin again where it came out, black along their far side, and her
## poison standing in them. It glows as long as it bites (SETTLES), then it has dried and they lie dark till the mark goes.
static func _furrows(P, at: Vector2, f: Vector2, t: float, a: float) -> void:
	var n := Vector2(f.y, -f.x)
	var wet := clampf(1.0 - (t - SETTLES) / 0.3, 0.0, 1.0)
	var flare := maxf(0.0, 1.0 - t / 0.25)
	const WIDE := [2.0, 4.0, 5.0, 6.0, 6.0, 5.0, 4.0, 3.0, 1.0]
	for i in 5:
		var v := (i / 4.0 - 0.5) * 2.0
		var long: float = (RAKE_LONG + 0.15) * [0.8, 0.95, 1.0, 0.92, 0.74][i] * minf(1.0, 0.35 + t / 0.07)
		var pts := PackedVector2Array()
		for k in 10:
			var q := at + n * v * RAKE_HALF * (1.0 + 0.24 * k / 9.0) + f * (long * k / 9.0 - 0.12 * absf(v)) + n * (GP.hash(k, i, 33) - 0.5) * 0.09
			pts.append(Iso.to_screen(q.x, q.y))
		for k in 9:
			var w: float = WIDE[k]
			var up := Vector2(0, -2)
			P.draw_line(pts[k] + up, pts[k + 1] + up, Color(0.03, 0.01, 0.08, a), w)
			if w > 1.0:
				P.draw_line(pts[k], pts[k + 1], Color(VENOM[1].lerp(Color(0.10, 0.08, 0.22), 1.0 - wet), a), w)
				P.draw_line(pts[k] + Vector2(0, 1), pts[k + 1] + Vector2(0, 1), Color(VENOM[2].lerp(VENOM[4], flare).lerp(Color(0.15, 0.12, 0.30), 1.0 - wet), a), maxf(1.0, w - 2.0))
				if w > 4.0:
					P.draw_line(pts[k] + Vector2(0, 1), pts[k + 1] + Vector2(0, 1), Color(VENOM[3].lerp(VENOM[4], flare), a * wet), 1.0)
			# (the lip of the stone, broken up on the near side)
			P.draw_line(pts[k] + Vector2(0, w * 0.5 + 1.0), pts[k + 1] + Vector2(0, w * 0.5 + 1.0), Color(0.53, 0.55, 0.74, 0.75 * a), 1.0)
		if wet > 0.0:
			# (its light in it: a few bright places that crawl along)
			for k in 4:
				var u := fposmod(GP.hash(k, i, 41) + t * 0.18, 1.0) * 8.0
				var c := pts[int(u)].lerp(pts[int(u) + 1], u - int(u)) + Vector2(0, 1)
				P.draw_rect(Rect2(c.floor(), Vector2(3.0 + 4.0 * GP.hash(i, k, 42), 1)), Color(VENOM[4 if k == 0 else 3], wet * a))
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


## THE FIVE TEETH IN THE AIR, the page's: a round bow BEFORE her, from over her head down to where the comb has come down, five thin torn streaks one in another, violet where
## they began, white at the teeth; gone in a quarter of a second. Its foot is where the teeth are (gqueen_fight.json `teeth`), its middle her breast. Turned from the eye she
## stands before it (`_rake_behind`): then it is drawn on the floor's side of her.
const BOW := {"from": 122.0, "mid": [5.0, 58.0], "gone": 0.24}
static func _claws(c: CanvasItem, p: Dictionary) -> void:
	var F: GDScript = _fx()
	var D: Dictionary = F.teeth()
	if D.is_empty() or not p.has("last") or not p.has("way"):
		return
	var src = p["src"]
	if not is_instance_valid(src):
		return
	var now: float = p["last"]
	var go: float = F.RK["go"]
	var hit: float = F.RK["hit"]
	var fade := clampf(1.0 - (now - hit) / float(BOW["gone"]), 0.0, 1.0)
	if now < go + 0.01 or fade <= 0.0:
		return
	var f: Vector2 = F.side_way(p["way"])
	var from: Vector2 = src.h2.a1.get("from", src.world)
	var at := from + (p["way"] as Vector2) * float(F.RK["lunge"]) * A1.smooth((now - go) / float(F.RK["over"]))
	# (the middle tooth as it lands: how far before her, how high)
	var q: Array = D["at"][clampi(roundi((hit + 0.015 - float(D["from"])) * float(D["fps"])), 0, D["at"].size() - 1)]
	var tip := Vector2(float(q[6]) - float(BOW["mid"][0]), float(q[8]) - float(BOW["mid"][1]))
	var side: float = float(q[7])
	var r := tip.length()
	var end := rad_to_deg(tip.angle())
	var done := clampf((now - go) / (hit - go), 0.0, 1.0)
	# (its tail lets go as it fades)
	var tail := lerpf(float(BOW["from"]), 40.0, 1.0 - fade)
	for i in 5:
		var v := i / 2.0 - 1.0
		var head := lerpf(float(BOW["from"]), end, done)
		var first := tail - 7.0 * absf(v)
		var was := Vector2.INF
		for j in 33:
			var u := j / 32.0
			var g := deg_to_rad(lerpf(first, head, u))
			var x := float(BOW["mid"][0]) + cos(g) * (r + v * 10.0)
			var z := float(BOW["mid"][1]) + sin(g) * (r + v * 10.0)
			var w: Vector2 = A1.beside(at, f, 1, x * F.Train.LEN, (side + v * 9.0) * F.Train.LEN)
			var s := Iso.to_screen(w.x, w.y) - Vector2(0, maxf(0.0, z) * F.Train.HIGH)
			if was != Vector2.INF and (u > 0.8 or GP.hash(j, i, 77) > 0.14):
				var tone := 2 if u < 0.38 else (3 if u < 0.72 else 4)
				c.draw_line(was, s, Color(VENOM[tone], minf(1.0, 0.25 + 1.1 * u) * minf(1.0, fade * 1.5)), 1.0 if u < 0.3 else (2.0 if i % 2 == 0 or u > 0.7 else 1.0))
			was = s


static func _rake_behind(p: Dictionary) -> bool:
	return p.has("way") and (p["way"] as Vector2).x + (p["way"] as Vector2).y < -0.25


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
	if str(p["a1"]) == "gqueen:f_rake":
		if not _rake_behind(p):
			_claws(c, p)
		return
	if str(p["a1"]) == "gqueen:f_ring":
		_bars(c, p)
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
