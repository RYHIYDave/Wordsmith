## THE CLASS MELDS, THEIR LOOKS (class_melds_rules.gd; docs/design/class_melds.md), painted in code, crisp, two picture pixels to a
## game pixel, lit from the upper left. Each meld's moments in its own colour (its stone's) with the friend's cyan glow on his side;
## what a monster's twist lays on him in the enemy's pink burning to gold (art/RULEBOOK.md, Pillars 4). From the tellings
## ({t: "cm", id, what, x, y, ...}) and the rules' own state (their clouds, his Unstoppable's twists, the monsters' grounds):
##   A ring thrown out (a burst, a blast, a Shockwave, a pull, a cloud's catching): its colour's ring widening, cyan sparks off it.
##   A line (a lunge's twist, a rider, a second lunge, a spring back, a lance, the smoke along a line, an arc): its colour's streak
##     with cyan along its middle (an arc: a jagged bolt).
##   A moment on one (a critical, a Blindside, a Hex, a hold, a heal, a Barrier): a four-pointed star of its colour, cyan at its heart.
##   His clouds of these: a ring of the meld's colour inside the cloud's cyan edge, motes of it rising.
##   His Unstoppable of these: a ring of each one's colour at his feet; Outrider's six shards circling him.
##   The enemy's: its warning ring closing pink, its bolt and its blast pink and gold, its lines of venom and fire on the floor, the
##     ring of smoke round him edged pink.
extends RefCounted

const CM := preload("res://scripts/class_melds.gd")

const CYAN := [Color("#f2ffff"), Color("#9ff6ff"), Color("#28dcf0"), Color("#1696b4")]
const PINK := [Color("#fff0a0"), Color("#ffb070"), Color("#ff4f8a"), Color("#c0206a"), Color("#7a1058")]
const SOOT := [Color("#1a2224"), Color("#2c3838"), Color("#46585a"), Color("#6e8682")]

const RINGS := ["ignite", "catch", "burst", "blast", "flash", "wave", "surge", "ring", "puff", "spread", "spill", "stall", "pull",
	"breathe", "trample", "unseen", "cough", "frost", "cloud", "foeWave", "foeBurst", "burn", "cloudb"]
const LINES := ["shards", "line", "through", "lance", "split", "pass", "rider", "shape", "second", "spring", "spirit", "huddle",
	"lunge", "foeLine", "ghost"]
const ARCS := ["arc", "bolt"]

var fx
var bits: Array = []


func clear() -> void:
	bits = []


func _rules():
	var h = fx.monsters.hero if fx.monsters != null and is_instance_valid(fx.monsters) else null
	if h == null or not is_instance_valid(h) or h.get("_cw") == null:
		return null
	return h._cw.cm


func alive() -> bool:
	var r = _rules()
	return not bits.is_empty() or (r != null and r.busy())


func _col(id: String) -> Color:
	return Color(str(CM.T()["color"].get(id, "#9ff6ff")))


func on_event(e: Dictionary) -> void:
	var w: String = str(e.get("what", ""))
	var b := e.duplicate()
	b["t"] = 0.0
	b["seed"] = randi() % 100000
	b["foe"] = bool(e.get("foe", false))
	if w == "warn" or w == "spark":
		b["kind"] = "warn"
		b["dur"] = float(e.get("secs", 0.6))
	elif ARCS.has(w):
		b["kind"] = "arc"
		b["dur"] = 0.3
	elif LINES.has(w) and e.has("x1"):
		b["kind"] = "line"
		b["dur"] = 0.4
	elif RINGS.has(w):
		b["kind"] = "ring"
		b["dur"] = 0.45
		if not e.has("r"):
			b["r"] = 1.2
	else:
		b["kind"] = "star"
		b["dur"] = 0.35
	bits.append(b)


func tick(dt: float) -> void:
	for k in range(bits.size() - 1, -1, -1):
		bits[k]["t"] = float(bits[k]["t"]) + dt
		if float(bits[k]["t"]) >= float(bits[k]["dur"]):
			bits.remove_at(k)


static func _h(seed: int, i: int, j: int) -> float:
	var n := (seed * 374761393 + i * 668265263 + j * 2147483647) & 0x7fffffff
	n = (n ^ (n >> 13)) * 1274126177 & 0x7fffffff
	return float(n % 10007) / 10007.0


func _sx(x: float, y: float) -> float:
	return fx.gx(x, y)


func _sy(x: float, y: float) -> float:
	return fx.gy(x, y)


## A ring of game pixels round (cx, cy) (screen game pixels), flattened to the floor; `gap` leaves every gap-th out.
func _ring(c: CanvasItem, cx: float, cy: float, rr: float, col: Color, gap := 0, turn := 0.0) -> void:
	var n := maxi(16, roundi(rr * 2.6))
	for i in n:
		if gap > 0 and i % gap == gap - 1:
			continue
		var a := float(i) / n * TAU + turn
		fx.rect(c, floorf(cx + cos(a) * rr + 0.5), floorf(cy + sin(a) * rr * 0.5 + 0.5), 1, 1, col)


func _star(c: CanvasItem, cx: float, cy: float, s: float, col: Color, core: Color) -> void:
	fx.pline(c, cx - s, cy, cx + s, cy, col)
	fx.pline(c, cx, cy - s, cx, cy + s, col)
	fx.pline(c, cx - s * 0.4, cy - s * 0.4, cx + s * 0.4, cy + s * 0.4, Color(col, col.a * 0.7))
	fx.pline(c, cx - s * 0.4, cy + s * 0.4, cx + s * 0.4, cy - s * 0.4, Color(col, col.a * 0.7))
	fx.rect(c, floorf(cx), floorf(cy), 1, 1, core)


# --- on the floor ---

func draw_floor(c: CanvasItem) -> void:
	var r = _rules()
	if r == null:
		return
	var t: float = fx.clock
	# HIS CLOUDS OF THESE: a ring of each meld's colour inside the cloud's cyan edge
	for cl in r.cw.clouds:
		var info: Dictionary = r._info(cl)
		var ids: Array = info.get("melds", [])
		if ids.is_empty():
			continue
		var fade := minf(1.0, minf(float(cl["t"]) / 0.25, (float(cl["dur"]) - float(cl["t"])) / 0.6))
		var cx: float = _sx(cl["x"], cl["y"])
		var cy: float = _sy(cl["x"], cl["y"])
		var R: float = float(cl["r"]) * 16.0
		for k in ids.size():
			_ring(c, cx, cy, R * (0.82 - 0.08 * k), Color(_col(ids[k]), 0.7 * fade), 5, -t * 0.5)
	# THE ENEMY'S LINES ON THE FLOOR: venom and fire, pink burning to gold
	for g in r.foe_grounds:
		var k: float = float(g["t"]) / float(g["dur"])
		var fade := minf(1.0, (1.0 - k) / 0.3)
		var x0 := _sx(g["x0"], g["y0"])
		var y0 := _sy(g["x0"], g["y0"])
		var x1 := _sx(g["x1"], g["y1"])
		var y1 := _sy(g["x1"], g["y1"])
		var n := maxi(2, roundi(Vector2(x1 - x0, y1 - y0).length() / 4.0))
		for i in n + 1:
			var u := float(i) / float(n)
			var px := lerpf(x0, x1, u) + (_h(i, 3, 1) - 0.5) * 4.0
			var py := lerpf(y0, y1, u) + (_h(i, 5, 2) - 0.5) * 2.0
			var flick := 0.6 + 0.4 * sin(t * 9.0 + i)
			var col: Color = PINK[2] if str(g["kind"]) == "venom" else (PINK[1] if i % 2 == 0 else PINK[0])
			fx.rect(c, floorf(px), floorf(py), 2, 1, Color(col, fade * flick))
			if str(g["kind"]) != "venom" and i % 3 == 0:
				fx.rect(c, floorf(px), floorf(py - 2.0 - 3.0 * fmod(t * 2.0 + u, 1.0)), 1, 1, Color(PINK[0], fade * 0.8))
	# THE RING OF SMOKE ROUND HIM (Smogbank on a monster): dark smoke edged pink
	for g in r.foe_rings:
		var k: float = float(g["t"]) / float(g["dur"])
		var cx := _sx(g["x"], g["y"])
		var cy := _sy(g["x"], g["y"])
		_ring(c, cx, cy, float(g["r"]) * 16.0, Color(SOOT[1], 0.8 * (1.0 - k)), 0, t * 0.3)
		_ring(c, cx, cy, float(g["r"]) * 16.0 + 1.0, Color(PINK[3], 0.7 * (1.0 - k)), 3, t * 0.3)


# --- over what stands ---

func draw_air(c: CanvasItem) -> void:
	var r = _rules()
	var t: float = fx.clock
	if r != null:
		# HIS CLOUDS OF THESE: motes of each meld's colour rising
		for cl in r.cw.clouds:
			var ids: Array = r._info(cl).get("melds", [])
			if ids.is_empty():
				continue
			var R: float = float(cl["r"])
			var seed := int(absf(float(cl["x"]) * 131.0 + float(cl["y"]) * 977.0)) % 100000
			for i in 8:
				var u := fmod(t * 0.35 + _h(seed, i, 1), 1.0)
				var a := _h(seed, i, 2) * TAU
				var d := sqrt(_h(seed, i, 3)) * R * 0.8
				var wx: float = float(cl["x"]) + cos(a) * d
				var wy: float = float(cl["y"]) + sin(a) * d
				var col := _col(ids[i % ids.size()])
				fx.rect(c, floorf(_sx(wx, wy)), floorf(_sy(wx, wy) - 4.0 - u * 24.0), 1, 1, Color(col, 0.9 * minf(1.0, minf(u / 0.2, (1.0 - u) / 0.3))))
		# HIS UNSTOPPABLE OF THESE: a ring of each one's colour at his feet; Outrider's shards circling
		if r.cw.unstop_t > 0.0 and not r.unstop_ids.is_empty():
			var h = r.hero
			var hx: float = _sx(h.world.x, h.world.y)
			var hy: float = _sy(h.world.x, h.world.y)
			var kf: float = minf(1.0, r.cw.unstop_t / 0.4)
			for k in r.unstop_ids.size():
				var id: String = r.unstop_ids[k]
				_ring(c, hx, hy, 15.0 + 2.0 * k, Color(_col(id), 0.8 * kf), 4, t * (1.5 if k % 2 == 0 else -1.5))
				if id == "outrider":
					var cnt := int(CM.tune("outrider").get("shards", 6))
					for j in cnt:
						var a: float = TAU * float(j) / float(cnt) + r.clock * 4.0
						var ring: float = float(CM.tune("outrider").get("ring", 1.3))
						var px: float = _sx(h.world.x + cos(a) * ring, h.world.y + sin(a) * ring)
						var py: float = _sy(h.world.x + cos(a) * ring, h.world.y + sin(a) * ring) - 10.0
						fx.pline(c, px - 2.0, py + 1.0, px + 2.0, py - 1.0, Color(_col(id), kf))
						fx.rect(c, floorf(px), floorf(py), 1, 1, Color(CYAN[0], kf))
				elif id == "inexorable" or id == "adder" or id == "comet":
					var rr: float = 16.0 * (1.5 if id == "inexorable" else (1.2 if id == "adder" else 1.0))
					_ring(c, hx, hy, rr, Color(_col(id), 0.45 * kf), 2, -t * 0.8)
		# THE SPIRITS OF SMOKE (Censer): a grey-green wreath round each
		for sp in r.hero.last.spirits:
			if r.smoke_spirits.has(sp["id"]):
				var sx: float = _sx(sp["x"], sp["y"])
				var sy: float = _sy(sp["x"], sp["y"]) - 10.0
				for i in 6:
					var a := TAU * i / 6.0 + t * 1.2
					fx.rect(c, floorf(sx + cos(a) * 7.0), floorf(sy + sin(a) * 4.0 - 4.0 * fmod(t + i * 0.17, 1.0)), 2, 2, Color(SOOT[3], 0.7))
	for b in bits:
		var k: float = float(b["t"]) / float(b["dur"])
		var foe: bool = bool(b["foe"])
		var col: Color = PINK[2] if foe else _col(str(b["id"]))
		var glow: Color = PINK[0] if foe else CYAN[1]
		var bx := _sx(b["x"], b["y"])
		var by := _sy(b["x"], b["y"])
		match str(b["kind"]):
			"ring":
				var R: float = float(b.get("r", 1.2)) * 16.0
				var rr := R * (0.25 + 0.75 * sqrt(k))
				_ring(c, bx, by, rr, Color(col, 1.0 - k), 0, k * 2.0)
				_ring(c, bx, by, rr * 0.8, Color(glow, 0.7 * (1.0 - k)), 3, -k * 2.0)
				for i in 6:
					var a := _h(int(b["seed"]), i, 1) * TAU
					var d := rr * (0.9 + 0.3 * _h(int(b["seed"]), i, 2))
					fx.rect(c, floorf(bx + cos(a) * d), floorf(by + sin(a) * d * 0.5 - 4.0 - k * 8.0), 1, 1, Color(glow, 1.0 - k))
			"line":
				var x0: float = _sx(b.get("x0", b["x"]), b.get("y0", b["y"]))
				var y0: float = _sy(b.get("x0", b["x"]), b.get("y0", b["y"])) - 10.0
				var x1 := _sx(b["x1"], b["y1"])
				var y1 := _sy(b["x1"], b["y1"]) - 10.0
				var fade := 1.0 - k
				var s0 := clampf(k * 1.8 - 0.2, 0.0, 1.0)
				var dir := Vector2(x1 - x0, y1 - y0)
				var nrm := Vector2(-dir.y, dir.x).normalized() if dir.length() > 0.01 else Vector2(0, 1)
				for i in 3:
					var off := (float(i) - 1.0) * 2.0
					var a := Vector2(x0, y0) + dir * s0 + nrm * off
					var e2 := Vector2(x0, y0) + dir * minf(1.0, s0 + 0.7) + nrm * off
					fx.pline(c, a.x, a.y, e2.x, e2.y, Color(col if i != 1 else glow, fade))
				_star(c, x1, y1, 3.0 + 4.0 * k, Color(col, fade), Color(CYAN[0] if not foe else PINK[0], fade))
			"arc":
				var x0b: float = _sx(b["x"], b["y"])
				var y0b: float = _sy(b["x"], b["y"]) - 12.0
				var x1b: float = _sx(b.get("x1", b["x"]), b.get("y1", b["y"]))
				var y1b: float = _sy(b.get("x1", b["x"]), b.get("y1", b["y"])) - (12.0 if b.has("x1") else 60.0)
				var p := Vector2(x0b, y0b)
				var steps := 6
				for i in steps:
					var u := float(i + 1) / steps
					var q := Vector2(lerpf(x0b, x1b, u), lerpf(y0b, y1b, u))
					if i < steps - 1:
						q += Vector2((_h(int(b["seed"]), i, 1) - 0.5) * 8.0, (_h(int(b["seed"]), i, 2) - 0.5) * 6.0)
					fx.pline(c, p.x, p.y, q.x, q.y, Color(glow if i % 2 == 0 else (PINK[0] if foe else Color("#fff6a8")), 1.0 - k))
					p = q
				_star(c, x0b, y0b, 4.0, Color(col, 1.0 - k), Color(glow, 1.0 - k))
			"warn":
				var R2: float = float(b.get("r", 1.0)) * 16.0
				_ring(c, bx, by, R2 * (1.0 - 0.6 * k), Color(PINK[2], 0.5 + 0.5 * k), 2, k * 3.0)
				_ring(c, bx, by, R2, Color(PINK[1], 0.5), 4)
			"star":
				_star(c, bx, by - 14.0 - k * 6.0, 3.0 + 5.0 * k, Color(col, 1.0 - k), Color(glow, 1.0 - k))
