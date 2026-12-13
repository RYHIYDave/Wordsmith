## THE CLASS MELDS, THEIR LOOKS (class_melds_rules.gd; docs/design/class_melds.md), painted in code, crisp, two picture pixels to a
## game pixel. His word on the first looks, 13 Dec 2026: “Pretty underwhelming I gotta say”, “The effects are too small, make them
## bigger”; asked what he meant, “How they look”. So every moment here is drawn BOLD, at its true size on the floor (a tile is 22.6
## by 11.3 game pixels round its middle), to read at the game's camera on a phone, as the big melds' and the bosses' do:
##   SMOKE: thick rolling billows filling a cloud's whole area, dark below and lit above; a burst of smoke thrown out in a ring.
##   FIRE: real tongues of flame, red to orange to yellow to white, flickering and rising; a fireball's flash.
##   LIGHTNING: thick forked bolts, a white core in a yellow glow, with a flash where they strike; from the sky where they fall.
##   FROST: ice that forms (shards growing out of the floor round what it holds) and shatters (the shards flung out).
##   VENOM: bubbling green clouds and drops.
##   A BURST (a blast, a Shockwave, a pull): a flash filling its area, a thick shockwave band running out to its edge (in, for a
##     pull), spikes and debris flung out.
##   A LUNGE: a broad speed ribbon from where he set off to where he landed, his afterimages along it, dust thrown up behind, and an
##     impact burst where he lands.
##   A LINE (a rider, a second leap, a lance, smoke along a line): a broad ribbon with a bright core, a burst at its end.
##   EACH MELD'S SIGNATURE: its own rune (its stone's glyph) flashes big over the moment, in its colour edged with the friend's cyan.
##   HIS UNSTOPPABLE OF THESE: a tall shell of six cyan plates round him, a bright band at his feet in each meld's colour, and each
##     one's aura (Comet's flames, Adder's venom, Inexorable's clock, Outrider's six shards, Thunderstride's crackle).
## The friend's glow cyan; what a monster's twist lays on him in the enemy's pink burning to gold (art/RULEBOOK.md, Pillars 4);
## element colours (fire's orange, frost's pale blue, poison's green, lightning's yellow-white) as the elements are.
extends RefCounted

const CM := preload("res://scripts/class_melds.gd")

const CYAN := [Color("#f2ffff"), Color("#9ff6ff"), Color("#28dcf0"), Color("#1696b4"), Color("#0a4a64")]
const PINK := [Color("#fff0a0"), Color("#ffb070"), Color("#ff4f8a"), Color("#c0206a"), Color("#7a1058")]
const SOOT := [Color("#0c1012"), Color("#1a2224"), Color("#2c3838"), Color("#46585a"), Color("#6e8682"), Color("#a6bcb6")]
const FIRE := [Color("#fffbe0"), Color("#ffe066"), Color("#ffa22a"), Color("#f2581c"), Color("#a8200e")]
const ICE := [Color("#ffffff"), Color("#dff6ff"), Color("#9fd8ff"), Color("#5aa6e6"), Color("#2a5a9a")]
const BOLT := [Color("#ffffff"), Color("#fffbc8"), Color("#ffe85a"), Color("#d6a420")]
const VENOM := [Color("#f4ffc8"), Color("#c8f050"), Color("#8cc228"), Color("#4a7a18"), Color("#24400c")]
## a tile round its middle, on the floor, in game pixels
const TW := 22.6
const TH := 11.3

## what each moment is drawn as (id:what), where it is not by its kind alone
const SIG := {
	"cinderhaze:ignite": "blaze", "cinderhaze:catch": "blaze", "comet:burn": "blaze",
	"rimefog:freeze": "freeze", "floe:chill": "freeze", "floe:frost": "freeze",
	"thunderhead:arc": "arc", "thunderhead:bolt": "arc", "thunderstride:arc": "arc", "thunderstride:bolt": "arc",
	"chokedamp:cough": "venom", "adder:venom": "venom", "adder:cloud": "venom",
	"cannonball:blast": "blast", "cannonball:burst": "blast", "flashpowder:burst": "blast", "flashpowder:flash": "blast",
	"breaker:wave": "blast", "breaker:surge": "blast", "trample:trample": "blast", "broadside:spill": "blast", "blitz:burst": "blast",
	"plume:shards": "shards", "billow:ring": "smokering", "garrote:unseen": "smokering", "wisp:puff": "smokering",
	"billow:puff": "smokering", "smogbank:spread": "smokering", "smogbank:spill": "smokering", "mirage:second": "smokering",
	"haul:pull": "implode", "downdraft:breathe": "implode", "inexorable:stall": "clock", "dusk:still": "clock",
	"runthrough:through": "lance", "runthrough:lance": "lance", "flue:line": "smokeline", "downdraft:huddle": "smokeline",
	"pincer:second": "leap", "outrider:rider": "leap", "mirage:shape": "leap", "ridedown:spirit": "leap", "blitz:spring": "leap",
	"haze:pass": "smokeline", "plume:split": "leap", "rimefog:chill": "freeze", "chokedamp:choke": "venom", "smokestack:slow": "smokering",
	"rasp:bleed": "rune", "blackout:miss": "rune", "wisp:miss": "rune", "blackout:frenzy": "rune",
}
## the moments worth the meld's rune flashing over them
const RUNE := ["crit", "blindside", "hex", "hold", "pin", "cut", "cull", "reap", "heal", "drink", "barrier", "might", "frenzy", "mark",
	"soul", "orb", "ready", "longer", "echo", "unstoppable", "throw", "stagger", "shove", "snare", "fumble", "long", "bleed", "spirit",
	"struck", "shard", "spread", "pass", "lunge", "cloud"]

var fx
var bits: Array = []
## (where the figures stand on the screen this frame: the hero and each monster near him, that smoke and auras thin over them)
var _figs: Array = []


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


## The element of a meld's look: "fire", "ice", "bolt", "venom", or "" (its own colour).
func _el(id: String) -> String:
	var of: Array = CM.T()["of"].get(id, ["", ""])
	for w in of:
		match str(w):
			"fire":
				return "fire"
			"frost":
				return "ice"
			"lightning":
				return "bolt"
			"poison":
				return "venom"
	return ""


func on_event(e: Dictionary) -> void:
	var w: String = str(e.get("what", ""))
	var id: String = str(e.get("id", ""))
	var b := e.duplicate()
	b["t"] = 0.0
	b["seed"] = randi() % 100000
	b["foe"] = bool(e.get("foe", false))
	var kind: String = SIG.get("%s:%s" % [id, w], "")
	if kind == "":
		if w == "warn" or w == "spark":
			kind = "warn"
		elif w == "lunge" and e.has("x0"):
			kind = "lunge"
		elif w in ["bolt", "foeWave", "foeBurst"] and b["foe"]:
			kind = "foeblast" if w != "bolt" else "foebolt"
		elif w == "foeLine" or w == "foeGround":
			kind = "foestar"
		elif b["foe"]:
			kind = "foestar"
		elif w == "cloud":
			kind = "cloudlaid"
		elif w in ["spring", "rider", "second", "shape", "split", "spirit", "huddle", "pass"] and e.has("x1"):
			kind = "leap"
		elif e.has("r") and float(e["r"]) >= 0.9:
			kind = "blast"
		else:
			kind = "rune"
	b["kind"] = kind
	b["dur"] = {"warn": float(e.get("secs", 0.6)), "lunge": 0.6, "blast": 0.75, "blaze": 1.1, "freeze": 1.2, "arc": 0.45, "venom": 0.9,
		"shards": 0.7, "smokering": 1.0, "implode": 0.7, "clock": 0.9, "lance": 0.55, "smokeline": 1.2, "leap": 0.55, "rune": 0.95,
		"cloudlaid": 0.8, "foeblast": 0.7, "foebolt": 0.45, "foestar": 0.7}.get(kind, 0.7)
	bits.append(b)
	# (MOVEMENT 7 and the Animations' intro: a heavy landing holds a tenth of a second, and the screen kicks on big casts and hits)
	if fx != null:
		match kind:
			"lunge":
				if float(e.get("far", 0.0)) >= 2.0:
					fx.hold(0.1)
					fx.kick(4.0)
				else:
					fx.kick(2.0)
			"blast", "foeblast":
				fx.hold(0.08)
				fx.kick(5.0)
			"blaze", "arc", "freeze", "implode", "smokering", "shards":
				fx.kick(3.0)
			"leap", "lance":
				fx.kick(2.0)
		if w == "unstoppable":
			fx.kick(3.0)
	# (a moment with the meld's own rune over it, besides its look)
	if kind != "rune" and not b["foe"] and (RUNE.has(w) or kind in ["blaze", "freeze", "blast", "implode", "clock", "shards"]) and w != "lunge":
		var rb := {"kind": "rune", "id": id, "x": e.get("x1", e["x"]) if kind == "leap" else e["x"], "y": e.get("y1", e["y"]) if kind == "leap" else e["y"],
			"t": -0.1, "dur": 0.95, "seed": b["seed"], "foe": false, "glyph_only": true}
		bits.append(rb)


func tick(dt: float) -> void:
	for k in range(bits.size() - 1, -1, -1):
		bits[k]["t"] = float(bits[k]["t"]) + dt
		if float(bits[k]["t"]) >= float(bits[k]["dur"]):
			bits.remove_at(k)


static func _h(seed: int, i: int, j: int) -> float:
	var n := (seed * 374761393 + i * 668265263 + j * 2147483647) & 0x7fffffff
	n = (n ^ (n >> 13)) * 1274126177 & 0x7fffffff
	return float(n % 10007) / 10007.0


static func seed_of(cl: Dictionary) -> int:
	return int(absf(float(cl["x"]) * 131.0 + float(cl["y"]) * 977.0)) % 100000


func _sx(x: float, y: float) -> float:
	return fx.gx(x, y)


func _sy(x: float, y: float) -> float:
	return fx.gy(x, y)


# =====================================================================================================================
# THE BRUSHES (game pixels in, picture pixels drawn). His Art Rulebook, Animations 8 and Pixels 1: effects are pixel art too, crisp,
# two picture pixels to a game pixel, no blur, no smoothing: every corner is put on the game-pixel grid (`_g`), every fill is laid
# in rows of whole game pixels. How art is made 9: no plain ball, box or ring: a shockwave is a jagged, broken band, a flash a
# starburst, a rune a chipped stone. Pixels 4: lit from the upper left (what faces up and left lighter, down and right darker).

## A point of the game's pixels on its grid, in picture pixels.
static func _g(v: Vector2) -> Vector2:
	return Vector2(roundf(v.x), roundf(v.y)) * 2.0


func _poly(c: CanvasItem, pts: Array, col: Color) -> void:
	if col.a <= 0.0 or pts.size() < 3:
		return
	var out := PackedVector2Array()
	for p in pts:
		out.append(_g(p))
	# (a shape grown so thin on the grid that its corners meet is not drawn: Godot refuses it)
	if Geometry2D.triangulate_polygon(out).is_empty():
		return
	c.draw_colored_polygon(out, col)


## A filled oval laid in rows of whole game pixels round (cx, cy), `rx` across its half, `ry` up and down.
func _oval(c: CanvasItem, cx: float, cy: float, rx: float, ry: float, col: Color) -> void:
	if rx < 0.5 or ry < 0.5 or col.a <= 0.0:
		return
	var y0 := floori(cy - ry)
	var y1 := floori(cy + ry)
	for y in range(y0, y1 + 1):
		var v := (float(y) + 0.5 - cy) / ry
		if absf(v) > 1.0:
			continue
		var half := rx * sqrt(1.0 - v * v)
		var x0 := floori(cx - half + 0.5)
		var x1 := floori(cx + half + 0.5)
		if x1 > x0:
			fx.rect(c, x0, y, x1 - x0, 1, col)


## Light from the upper left on a thing facing the way `ang` (0 to the right, down the screen positive): a colour lit or shaded.
static func _lit(col: Color, ang: float) -> Color:
	var face := Vector2(cos(ang), sin(ang)).dot(Vector2(-0.7071, -0.7071))
	return col.lightened(0.35 * face) if face > 0.0 else col.darkened(-0.3 * face)


## A shockwave on the floor round (cx, cy) out to r1, r1 - r0 thick: a jagged band, broken here and there, thicker and thinner
## as it goes, lit from the upper left (`gap`: every gap-th piece left out; `seed` its own shape).
func _band(c: CanvasItem, cx: float, cy: float, r0: float, r1: float, col: Color, seg := 40, gap := 7, turn := 0.0, seed := 0) -> void:
	if r1 <= 1.0 or col.a <= 0.0:
		return
	var mid := Vector2(cx, cy)
	var th := r1 - r0
	for i in seg:
		if gap > 0 and (i + seed) % gap == gap - 1:
			continue
		var a0 := float(i) / seg * TAU + turn
		var a1 := float(i + 1) / seg * TAU + turn
		var j0 := 1.0 + 0.14 * (_h(seed, i, 1) - 0.5)
		var j1 := 1.0 + 0.14 * (_h(seed, i + 1, 1) - 0.5)
		var t0 := th * (0.6 + 0.8 * _h(seed, i, 2))
		var d0 := Vector2(cos(a0), sin(a0) * 0.5)
		var d1 := Vector2(cos(a1), sin(a1) * 0.5)
		_poly(c, [mid + d0 * r1 * j0, mid + d1 * r1 * j1, mid + d1 * (r1 * j1 - t0), mid + d0 * (r1 * j0 - t0)], _lit(col, (a0 + a1) * 0.5))


## A starburst of light at (cx, cy): `n` points, `r` across, its points uneven, not a ball.
func _flash(c: CanvasItem, cx: float, cy: float, r: float, col: Color, seed := 0, n := 8, flat := 0.8) -> void:
	if r < 1.0 or col.a <= 0.0:
		return
	var pts: Array = []
	for i in n * 2:
		var a := float(i) / (n * 2) * TAU + _h(seed, 3, 9) * TAU
		var rr := r * (1.0 if i % 2 == 0 else 0.42) * (0.75 + 0.5 * _h(seed, i, 4))
		pts.append(Vector2(cx + cos(a) * rr, cy + sin(a) * rr * flat))
	_poly(c, pts, col)


## A ribbon from a to b (game pixels), `w0` wide at a and `w1` at b.
func _ribbon(c: CanvasItem, a: Vector2, b: Vector2, w0: float, w1: float, col: Color) -> void:
	var d := b - a
	if d.length() < 0.5 or col.a <= 0.0:
		return
	var n := Vector2(-d.y, d.x).normalized()
	_poly(c, [a + n * w0 * 0.5, b + n * w1 * 0.5, b - n * w1 * 0.5, a - n * w0 * 0.5], col)


## A spike from (cx, cy) the way `ang`, from r0 to r1, `w` wide at its root (flattened as the floor is by `flat`).
func _spike(c: CanvasItem, cx: float, cy: float, ang: float, r0: float, r1: float, w: float, col: Color, flat := 0.5) -> void:
	var dir := Vector2(cos(ang), sin(ang) * flat)
	var nrm := Vector2(-sin(ang) * flat, cos(ang)).normalized()
	var base := Vector2(cx, cy) + dir * r0
	_poly(c, [base + nrm * w * 0.5, Vector2(cx, cy) + dir * r1, base - nrm * w * 0.5], _lit(col, ang))


## A tongue of flame standing at (x, y), `hgt` tall, `wid` wide, flickering with `t`: an honest fire, red to orange to white.
func _flame(c: CanvasItem, x: float, y: float, hgt: float, wid: float, t: float, seed: int, a := 1.0) -> void:
	var fl := 0.85 + 0.15 * sin(t * 23.0 + seed)
	var sway := sin(t * 9.0 + seed * 0.7) * wid * 0.35
	var layers := [[1.0, FIRE[4]], [0.82, FIRE[3]], [0.62, FIRE[2]], [0.4, FIRE[1]], [0.2, FIRE[0]]]
	for L in layers:
		var k: float = float(L[0])
		var hh := hgt * k * fl
		var ww := maxf(1.0, wid * (0.5 + 0.5 * k))
		_poly(c, [Vector2(x - ww, y - ww * 0.3), Vector2(x - ww * 0.8, y - hh * 0.45), Vector2(x + sway * k, y - hh),
			Vector2(x + ww * 0.8, y - hh * 0.45), Vector2(x + ww, y - ww * 0.3), Vector2(x, y + ww * 0.25)], Color(L[1], a))


## A forked bolt from a to b (game pixels), thick, its white core in a glow, its corners on the grid.
func _bolt(c: CanvasItem, a: Vector2, b: Vector2, seed: int, glow: Color, core: Color, wide := 1.0, fork := true) -> void:
	var pts := PackedVector2Array()
	var n := 8
	var d := b - a
	var nrm := Vector2(-d.y, d.x).normalized()
	for i in n + 1:
		var u := float(i) / n
		var j := 0.0 if i == 0 or i == n else (_h(seed, i, 1) - 0.5) * minf(26.0, d.length() * 0.35)
		pts.append(_g(a + d * u + nrm * j))
	var w := 2.0 * maxf(1.0, roundf(wide * 2.0))
	c.draw_polyline(pts, Color(glow, glow.a * 0.5), w * 2.5)
	c.draw_polyline(pts, glow, w * 1.5)
	c.draw_polyline(pts, core, w * 0.5 + 1.0)
	if fork:
		for f in 2:
			var k := 2 + f * 3
			var s0: Vector2 = pts[k] / 2.0
			var e: Vector2 = s0 + (d.normalized().rotated((0.7 if f == 0 else -0.8)) * d.length() * 0.3)
			_bolt(c, s0, e, seed + 7 + f, glow, core, wide * 0.6, false)


## A shard of ice standing out of the floor at (x, y), `len` tall, leaning `ang`: its left face lit, its right in shadow.
func _shard(c: CanvasItem, x: float, y: float, ang: float, len: float, wid: float, a: float) -> void:
	if len < 1.0 or a <= 0.0:
		return
	var dir := Vector2(sin(ang), -cos(ang))
	var nrm := Vector2(dir.y, -dir.x)
	var base := Vector2(x, y)
	var tip := base + dir * len
	_poly(c, [base + nrm * wid, base + dir * len * 0.6 + nrm * wid * 0.7, tip, base], Color(ICE[3], a))
	_poly(c, [base - nrm * wid, base + dir * len * 0.6 - nrm * wid * 0.7, tip, base], Color(ICE[1], a))
	c.draw_line(_g(base), _g(tip), Color(ICE[0], a), 2.0)


## A billow of smoke at (x, y), `s` across: three lumps, dark below, lit above and to the left.
func _puff(c: CanvasItem, x: float, y: float, s: float, a: float, tint := Color(0, 0, 0, 0)) -> void:
	var dark: Color = SOOT[2] if tint.a <= 0.0 else SOOT[2].lerp(tint, 0.35)
	var mid: Color = SOOT[3] if tint.a <= 0.0 else SOOT[3].lerp(tint, 0.45)
	var lit: Color = SOOT[5] if tint.a <= 0.0 else SOOT[5].lerp(tint, 0.5)
	_oval(c, x, y, s, s * 0.72, Color(dark, a))
	_oval(c, x + s * 0.45, y + s * 0.05, s * 0.55, s * 0.45, Color(dark, a))
	_oval(c, x - s * 0.2, y - s * 0.24, s * 0.7, s * 0.52, Color(mid, a))
	_oval(c, x - s * 0.36, y - s * 0.42, s * 0.34, s * 0.26, Color(lit, a * 0.85))


## The meld's rune, big, over (cx, cy): its glyph in its colour on a chipped dark stone, each mark `cell` game pixels, the stone
## edged in the friend's cyan (the enemy's pink for a monster's).
func _glyph(c: CanvasItem, id: String, cx: float, cy: float, cell: float, a: float, foe := false) -> void:
	var rows: Array = CM.T()["glyph"].get(id, [])
	if rows.is_empty() or a <= 0.0:
		return
	var col: Color = _col(id).lightened(0.25) if not foe else PINK[2]
	var lit: Color = CYAN[0] if not foe else PINK[0]
	var edge: Color = CYAN[2] if not foe else PINK[1]
	var R := cell * 5.0
	var stone: Array = []
	for i in 8:
		var ang := TAU * (float(i) + 0.5) / 8.0
		stone.append(Vector2(cx + cos(ang) * R, cy + sin(ang) * R))
	var rim: Array = []
	for i in 8:
		var ang := TAU * (float(i) + 0.5) / 8.0
		rim.append(Vector2(cx + cos(ang) * (R + 1.5), cy + sin(ang) * (R + 1.5)))
	_poly(c, rim, Color(edge, 0.95 * a))
	_poly(c, stone, Color(0.05, 0.05, 0.11, 0.92 * a))
	# (its upper left face lit, as the stones are)
	_poly(c, [stone[4], stone[5], stone[6], Vector2(cx, cy)], Color(0.16, 0.15, 0.24, 0.9 * a))
	var x0 := cx - cell * 3.5
	var y0 := cy - cell * 3.5
	for ry in rows.size():
		for rx in 7:
			var ch := str(rows[ry])[rx]
			if ch == ".":
				continue
			fx.rect(c, roundf(x0 + rx * cell), roundf(y0 + ry * cell), roundf(cell), roundf(cell), Color(lit if ch == "o" else col, a))


# =====================================================================================================================
# ON THE FLOOR

func draw_floor(c: CanvasItem) -> void:
	var r = _rules()
	var t: float = fx.clock
	if r != null:
		# HIS CLOUDS OF THESE: the cloud's floor darkened through its area, a thick band of each meld's colour inside its edge
		for cl in r.cw.clouds:
			var ids: Array = r._info(cl).get("melds", [])
			if ids.is_empty():
				continue
			var fade := minf(1.0, minf(float(cl["t"]) / 0.25, (float(cl["dur"]) - float(cl["t"])) / 0.6))
			var cx: float = _sx(cl["x"], cl["y"])
			var cy: float = _sy(cl["x"], cl["y"])
			var R: float = float(cl["r"]) * TW
			_flash(c, cx, cy, R, Color(SOOT[0], 0.45 * fade), seed_of(cl), 14, 0.5)
			for k in ids.size():
				var col := _col(ids[k])
				_band(c, cx, cy, R * (0.86 - 0.1 * k), R * (0.94 - 0.1 * k), Color(col, 0.75 * fade), 64, 6, -t * 0.6)
			_band(c, cx, cy, R * 0.97, R * 1.02, Color(CYAN[2], 0.8 * fade), 64, 4, t * 0.4)
		# HIS UNSTOPPABLE OF THESE: a bright band at his feet in each meld's colour; the auras' floors
		if r.cw.unstop_t > 0.0 and not r.unstop_ids.is_empty():
			var h = r.hero
			var hx: float = _sx(h.world.x, h.world.y)
			var hy: float = _sy(h.world.x, h.world.y)
			var kf: float = minf(1.0, r.cw.unstop_t / 0.4)
			for k in r.unstop_ids.size():
				var id: String = r.unstop_ids[k]
				_band(c, hx, hy, 20.0 + 5.0 * k, 24.0 + 5.0 * k, Color(_col(id), 0.9 * kf), 40, 6, t * (1.2 if k % 2 == 0 else -1.2), k)
				match id:
					"adder":
						_flash(c, hx, hy, 1.2 * TW, Color(VENOM[3], 0.35 * kf), int(t * 3.0), 12, 0.5)
					"comet":
						_flash(c, hx, hy, 1.0 * TW, Color(FIRE[3], 0.3 * kf), int(t * 8.0), 12, 0.5)
					"inexorable":
						pass
						_band(c, hx, hy, 1.5 * TW - 2.0, 1.5 * TW, Color(_col(id), 0.9 * kf), 60, 5, -t * 0.3)
						for j in 12:
							var a := TAU * j / 12.0
							_spike(c, hx + cos(a) * 1.5 * TW * 0.86, hy + sin(a) * 1.5 * TH * 0.86, a, 0.0, 5.0, 2.0, Color(_col(id), kf))
						var hand := t * 2.5
						_spike(c, hx, hy, hand, 0.0, 1.3 * TW, 3.0, Color(CYAN[1], 0.8 * kf))
		# (the shell's far plates and its near glass, under him)
		if r.cw.unstop_t > 0.0 and not r.unstop_ids.is_empty():
			_shell(c, r, t, false)
		# THE ENEMY'S LINES ON THE FLOOR: venom and fire
		for g in r.foe_grounds:
			var k: float = float(g["t"]) / float(g["dur"])
			var fade := minf(1.0, (1.0 - k) / 0.3)
			var a := Vector2(_sx(g["x0"], g["y0"]), _sy(g["x0"], g["y0"]))
			var b := Vector2(_sx(g["x1"], g["y1"]), _sy(g["x1"], g["y1"]))
			_ribbon(c, a, b, 14.0, 14.0, Color(PINK[4] if str(g["kind"]) != "venom" else VENOM[4], 0.55 * fade))
			_ribbon(c, a, b, 7.0, 7.0, Color(PINK[2] if str(g["kind"]) != "venom" else VENOM[2], 0.6 * fade))
	# (the moments' floors: their flashes and shockwaves)
	for b in bits:
		var k: float = clampf(float(b["t"]) / float(b["dur"]), 0.0, 1.0)
		if float(b["t"]) < 0.0:
			continue
		var bx := _sx(b["x"], b["y"])
		var by := _sy(b["x"], b["y"])
		var foe: bool = bool(b["foe"])
		var col: Color = PINK[2] if foe else _col(str(b.get("id", "")))
		var R: float = float(b.get("r", 1.2)) * TW
		match str(b["kind"]):
			"blast", "foeblast", "smokering", "shards":
				var rr := R * (0.2 + 0.85 * sqrt(k))
				_flash(c, bx, by, rr, Color(col if not foe else PINK[3], 0.45 * (1.0 - k)), int(b["seed"]), 12, 0.5)
				_band(c, bx, by, rr - 5.0, rr, Color(CYAN[1] if not foe else PINK[1], 0.95 * (1.0 - k)))
				_band(c, bx, by, rr * 0.7 - 3.0, rr * 0.7, Color(col, 0.7 * (1.0 - k)))
			"implode":
				var rr := R * (1.0 - 0.8 * k)
				_band(c, bx, by, rr - 6.0, rr, Color(col, 0.9 * (1.0 - k * 0.5)))
				_band(c, bx, by, rr * 1.15 - 3.0, rr * 1.15, Color(CYAN[1], 0.6 * (1.0 - k)))
			"clock":
				var rr := R
				pass
				_band(c, bx, by, rr - 4.0, rr, Color(col, 0.9 * (1.0 - k)), 60, 5)
				for j in 12:
					var a := TAU * j / 12.0
					_spike(c, bx + cos(a) * rr * 0.82, by + sin(a) * rr * 0.41, a, 0.0, 7.0, 3.0, Color(CYAN[1], 1.0 - k))
				_spike(c, bx, by, k * TAU * 0.6, 0.0, rr * 0.8, 4.0, Color(CYAN[0], 1.0 - k))
			"blaze":
				_flash(c, bx, by, R * 1.05, Color(FIRE[3], 0.4 * (1.0 - k)), int(b["seed"]), 12, 0.5)
			"freeze":
				var grow := clampf(k / 0.45, 0.0, 1.0)
				_flash(c, bx, by, maxf(R, 18.0) * (0.5 + 0.5 * grow), Color(ICE[2], 0.45 * (1.0 - k * 0.6)), int(b["seed"]), 10, 0.5)
			"venom":
				_flash(c, bx, by, maxf(R, 20.0), Color(VENOM[3], 0.35 * (1.0 - k)), int(b["seed"]), 12, 0.5)
			"warn":
				_flash(c, bx, by, R, Color(PINK[3], 0.25 + 0.25 * k), int(b["seed"]), 12, 0.5)
				_band(c, bx, by, R * (1.0 - 0.7 * k) - 3.0, R * (1.0 - 0.7 * k), Color(PINK[1], 0.9))
				_band(c, bx, by, R - 2.0, R, Color(PINK[2], 0.9))
			"lunge":
				var a2 := Vector2(_sx(b["x0"], b["y0"]), _sy(b["x0"], b["y0"]))
				var b2 := Vector2(_sx(b["x1"], b["y1"]), _sy(b["x1"], b["y1"]))
				_ribbon(c, a2, b2, 10.0, 26.0, Color(col, 0.45 * (1.0 - k)))
				var rr := 0.9 * TW * (0.3 + 0.9 * sqrt(k))
				_band(c, b2.x, b2.y, rr - 4.0, rr, Color(CYAN[1], 0.9 * (1.0 - k)))
			"cloudlaid":
				var rr := R * (0.4 + 0.7 * sqrt(k))
				_band(c, bx, by, rr - 5.0, rr, Color(col, 0.85 * (1.0 - k)))


# =====================================================================================================================
# OVER WHAT STANDS

## How much of an effect is drawn at (px, py), a figure being there: Animations 4, the hero and every monster's wind-up stay in
## sight, so smoke and auras thin to a breath over their bodies.
func _clear_k(px: float, py: float) -> float:
	var k := 1.0
	for f in _figs:
		var dx: float = absf(px - float(f.x))
		var dy: float = float(f.y) - py
		if dx < 13.0 and dy > -6.0 and dy < 40.0:
			k = minf(k, 0.12 + 0.88 * clampf((dx - 6.0) / 7.0, 0.0, 1.0))
	return k


func draw_air(c: CanvasItem) -> void:
	var r = _rules()
	var t: float = fx.clock
	_figs = []
	if r != null:
		var h = r.hero
		_figs.append(Vector2(_sx(h.world.x, h.world.y), _sy(h.world.x, h.world.y)))
		if h.monsters != null:
			for m in h.monsters.list:
				if is_instance_valid(m) and not m.dead and m.visible and m.world.distance_to(h.world) < 12.0:
					_figs.append(Vector2(_sx(m.world.x, m.world.y), _sy(m.world.x, m.world.y)))
		_air_clouds(c, r, t)
		_air_unstop(c, r, t)
		_air_smoked(c, r, t)
		# THE SPIRITS OF SMOKE (Censer): a thick wreath of smoke round each
		for sp in r.hero.last.spirits:
			if r.smoke_spirits.has(sp["id"]):
				var sx: float = _sx(sp["x"], sp["y"])
				var sy: float = _sy(sp["x"], sp["y"]) - 12.0
				for i in 8:
					var a := TAU * i / 8.0 + t * 1.4
					_puff(c, sx + cos(a) * 12.0, sy + sin(a) * 6.0 - 6.0 * fmod(t + i * 0.13, 1.0), 6.0, 0.6, _col("censer"))
		# THE ENEMY'S FIRE AND VENOM ON THE FLOOR, standing up
		for g in r.foe_grounds:
			var k: float = float(g["t"]) / float(g["dur"])
			var fade := minf(1.0, (1.0 - k) / 0.3)
			var a := Vector2(_sx(g["x0"], g["y0"]), _sy(g["x0"], g["y0"]))
			var b := Vector2(_sx(g["x1"], g["y1"]), _sy(g["x1"], g["y1"]))
			var n := maxi(3, roundi(a.distance_to(b) / 9.0))
			for i in n + 1:
				var p := a.lerp(b, float(i) / n)
				if str(g["kind"]) == "venom":
					var u := fmod(t * 0.8 + _h(i, 2, 3), 1.0)
					_oval(c, p.x, p.y - u * 14.0, 4.0 * (1.0 - u) + 1.0, 3.0 * (1.0 - u) + 1.0, Color(VENOM[1], 0.8 * fade * (1.0 - u)))
					_oval(c, p.x, p.y - u * 14.0, 2.0, 2.0, Color(PINK[2], 0.6 * fade * (1.0 - u)))
				else:
					_flame_foe(c, p.x, p.y, 16.0 + 6.0 * _h(i, 1, 1), 5.0, t, i, fade)
		# THE RING OF SMOKE ROUND HIM (Smogbank on a monster): thick dark smoke, edged pink
		for g in r.foe_rings:
			var k: float = float(g["t"]) / float(g["dur"])
			var cx := _sx(g["x"], g["y"])
			var cy := _sy(g["x"], g["y"])
			var R: float = float(g["r"]) * TW
			for i in 14:
				var a := TAU * i / 14.0 + t * 0.4
				_puff(c, cx + cos(a) * R, cy + sin(a) * R * 0.5 - 6.0, 9.0, 0.75 * (1.0 - k))
			_band(c, cx, cy, R - 2.0, R + 1.0, Color(PINK[2], 0.8 * (1.0 - k)), 48, 3, t)
	for b in bits:
		if float(b["t"]) < 0.0:
			continue
		_air_bit(c, b, t)


## A flame of the enemy's: pink at its root burning to gold.
func _flame_foe(c: CanvasItem, x: float, y: float, hgt: float, wid: float, t: float, seed: int, a: float) -> void:
	var fl := 0.85 + 0.15 * sin(t * 21.0 + seed)
	for L in [[1.0, PINK[4]], [0.75, PINK[2]], [0.5, PINK[1]], [0.25, PINK[0]]]:
		var k: float = float(L[0])
		var hh := hgt * k * fl
		var ww := wid * (0.5 + 0.5 * k)
		c.draw_colored_polygon(PackedVector2Array([Vector2(x - ww, y) * 2.0, Vector2(x + sin(t * 8.0 + seed) * 2.0, y - hh) * 2.0, Vector2(x + ww, y) * 2.0]), Color(L[1], a))


func _air_clouds(c: CanvasItem, r, t: float) -> void:
	for cl in r.cw.clouds:
		var ids: Array = r._info(cl).get("melds", [])
		if ids.is_empty():
			continue
		var fade := minf(1.0, minf(float(cl["t"]) / 0.3, (float(cl["dur"]) - float(cl["t"])) / 0.7))
		var R: float = float(cl["r"])
		var seed := int(absf(float(cl["x"]) * 131.0 + float(cl["y"]) * 977.0)) % 100000
		var el := ""
		for id in ids:
			if _el(id) != "":
				el = _el(id)
		var tint := Color(0, 0, 0, 0)
		if el == "ice":
			tint = ICE[3]
		elif el == "venom":
			tint = VENOM[2]
		elif el == "fire":
			tint = FIRE[4]
		elif ids.has("thunderhead"):
			tint = Color("#5a5a7a")
		# THICK ROLLING SMOKE, filling the cloud: three layers of billows, the back ones darker, rolling round and rising
		var n := roundi(18.0 + R * 10.0)
		for i in n:
			var u := fmod(t * 0.18 + _h(seed, i, 1), 1.0)
			var a := _h(seed, i, 2) * TAU + t * 0.25 * (1.0 if i % 2 == 0 else -1.0)
			var d := sqrt(_h(seed, i, 3)) * R * 0.92
			var wx: float = float(cl["x"]) + cos(a) * d
			var wy: float = float(cl["y"]) + sin(a) * d
			var bx := _sx(wx, wy)
			var by := _sy(wx, wy) - 4.0 - u * 22.0
			var s := (9.0 + 8.0 * _h(seed, i, 4)) * (0.8 + 0.5 * u)
			var life := minf(1.0, minf(u / 0.15, (1.0 - u) / 0.3))
			_puff(c, bx, by, s, 0.62 * fade * life * _clear_k(bx, by), tint)
		# (each meld's colour in it: motes rising; the elements' own)
		for i in 14:
			var u := fmod(t * 0.4 + _h(seed, i, 5), 1.0)
			var a := _h(seed, i, 6) * TAU
			var d := sqrt(_h(seed, i, 7)) * R * 0.85
			var wx: float = float(cl["x"]) + cos(a) * d
			var wy: float = float(cl["y"]) + sin(a) * d
			var col := _col(ids[i % ids.size()])
			var px := _sx(wx, wy)
			var py := _sy(wx, wy) - 6.0 - u * 30.0
			var al := fade * minf(1.0, minf(u / 0.2, (1.0 - u) / 0.3))
			match el:
				"fire":
					_flame(c, px, py + u * 20.0, 10.0 * (1.0 - u) + 4.0, 3.0, t, i, al * 0.9)
				"ice":
					fx.rect(c, px - 1.0, py - 1.0, 3.0, 3.0, Color(ICE[0], al))
					fx.rect(c, px - 3.0, py, 7.0, 1.0, Color(ICE[1], al * 0.7))
				_:
					fx.rect(c, px - 1.0, py - 1.0, 3.0, 3.0, Color(col.lightened(0.3), al))
		# (Thunderhead's: lightning flickering inside it)
		if ids.has("thunderhead") and fmod(t * 1.7 + seed, 1.0) < 0.18:
			var cx := _sx(cl["x"], cl["y"])
			var cy := _sy(cl["x"], cl["y"]) - 20.0
			_bolt(c, Vector2(cx - R * 10.0, cy - 6.0), Vector2(cx + R * 8.0, cy + 6.0), int(t * 5.0) + seed, Color(BOLT[2], 0.8 * fade), Color(BOLT[0], fade), 0.7, false)


## THE UNSTOPPABLE'S SHELL: six tall plates of cyan light round him. `near` false: the far plates, filled, and the near ones' faint
## glass (drawn on the floor, under him); true: the near plates' bright edges only (over him).
func _shell(c: CanvasItem, r, t: float, near: bool) -> void:
	var h = r.hero
	var hx: float = _sx(h.world.x, h.world.y)
	var hy: float = _sy(h.world.x, h.world.y)
	var kf: float = minf(1.0, r.cw.unstop_t / 0.4)
	var br := 0.92 + 0.08 * sin(t * 7.0)
	for i in 6:
		var a := TAU * (float(i) + 0.5) / 6.0 + t * 0.9
		var front := sin(a) > 0.0
		var px := hx + cos(a) * 20.0 * br
		var py := hy + sin(a) * 10.0 * br
		var w := 6.0 * absf(sin(a)) + 3.0
		var tall := 42.0
		var lean := cos(a) * 3.0
		var q := [Vector2(px - w, py), Vector2(px - w * 0.8 + lean, py - tall), Vector2(px + w * 0.8 + lean, py - tall), Vector2(px + w, py)]
		if not near:
			_poly(c, q, Color(_lit(CYAN[2], a + PI), (0.12 if front else 0.5) * kf))
			if not front:
				c.draw_line(_g(q[1]), _g(q[2]), Color(CYAN[0], 0.9 * kf), 4.0)
		elif front:
			c.draw_line(_g(q[1]), _g(q[2]), Color(CYAN[0], kf), 4.0)
			c.draw_line(_g(q[0]), _g(q[1]), Color(CYAN[1], 0.9 * kf), 2.0)
			c.draw_line(_g(q[3]), _g(q[2]), Color(CYAN[2], 0.8 * kf), 2.0)
			# (a spark running up each edge)
			var u := fmod(t * 1.8 + i * 0.37, 1.0)
			fx.rect(c, roundf(lerpf(q[0].x, q[1].x, u)) - 1.0, roundf(lerpf(q[0].y, q[1].y, u)) - 1.0, 2.0, 2.0, Color(CYAN[0], kf))


func _air_unstop(c: CanvasItem, r, t: float) -> void:
	if r.cw.unstop_t <= 0.0 or r.unstop_ids.is_empty():
		return
	var h = r.hero
	var hx: float = _sx(h.world.x, h.world.y)
	var hy: float = _sy(h.world.x, h.world.y)
	var kf: float = minf(1.0, r.cw.unstop_t / 0.4)
	var br := 0.92 + 0.08 * sin(t * 7.0)
	# THE SHELL'S NEAR PLATES: only their bright edges over him (the far ones, and the near ones' faint glass, are drawn under him on
	# the floor: Animations 4, nothing covers the hero)
	_shell(c, r, t, true)
	# EACH ONE'S AURA
	for id in r.unstop_ids:
		var col := _col(id)
		match id:
			"comet":
				for i in 7:
					var a := TAU * i / 7.0 + t * 1.5
					var fpx := hx + cos(a) * 0.9 * TW
					var fpy := hy + sin(a) * 0.9 * TH
					_flame(c, fpx, fpy, 18.0, 5.0, t, i, 0.85 * kf * (_clear_k(fpx, fpy - 9.0) if sin(a) > 0.0 else 1.0))
			"adder":
				for i in 10:
					var a := TAU * i / 10.0 + t * 0.7
					var u := fmod(t * 0.6 + i * 0.1, 1.0)
					var vpx := hx + cos(a) * TW
					var vpy := hy + sin(a) * TH - u * 12.0
					_puff(c, vpx, vpy, 7.0, 0.55 * kf * (1.0 - u) * _clear_k(vpx, vpy), VENOM[2])
			"outrider":
				var cnt := int(CM.tune("outrider").get("shards", 6))
				var ring: float = float(CM.tune("outrider").get("ring", 1.3))
				for j in cnt:
					var a: float = TAU * float(j) / float(cnt) + r.clock * 4.0
					var px: float = hx + cos(a) * ring * TW
					var py: float = hy + sin(a) * ring * TH - 12.0
					var dir := Vector2(-sin(a), cos(a) * 0.5).normalized()
					c.draw_colored_polygon(PackedVector2Array([(Vector2(px, py) + dir * 9.0) * 2.0, Vector2(px, py - 4.0) * 2.0, (Vector2(px, py) - dir * 9.0) * 2.0, Vector2(px, py + 4.0) * 2.0]), Color(col, kf))
					fx.rect(c, px - 1.0, py - 1.0, 2.0, 2.0, Color(CYAN[0], kf))
					_ribbon(c, Vector2(px, py) - dir * 9.0, Vector2(px, py) - dir * 22.0, 5.0, 0.5, Color(col, 0.4 * kf))
			"thunderstride":
				if fmod(t * 6.0, 1.0) < 0.5:
					var a := _h(int(t * 6.0), 1, 1) * TAU
					_bolt(c, Vector2(hx, hy - 30.0), Vector2(hx + cos(a) * 26.0, hy + sin(a) * 12.0), int(t * 6.0), Color(BOLT[2], 0.8 * kf), Color(BOLT[0], kf), 0.6, false)
			"ambuscade", "gallop", "hamstring":
				for i in 4:
					var u := fmod(t * 1.6 + i * 0.25, 1.0)
					_puff(c, hx - h.face.x * 14.0 * u * 2.0, hy - h.face.y * 7.0 * u * 2.0 - 6.0, 6.0 + 6.0 * u, 0.5 * kf * (1.0 - u), col if id != "ambuscade" else Color(0, 0, 0, 0))


func _air_smoked(c: CanvasItem, r, t: float) -> void:
	for key in r.cw.smoked:
		var s: Dictionary = r.cw.smoked[key]
		var m = s["m"]
		if not is_instance_valid(m) or m.dead or not m.visible:
			continue
		var ids: Array = r.fs(int(s.get("i", -1)))
		if ids.is_empty():
			continue
		var id: String = ids[0]
		var mx := _sx(m.world.x, m.world.y)
		var my := _sy(m.world.x, m.world.y)
		var left := clampf(float(s["t"]) / 0.8, 0.0, 1.0)
		match _el(id):
			"ice":
				for j in 6:
					var a := TAU * j / 6.0
					_shard(c, mx + cos(a) * 9.0, my + sin(a) * 4.5, cos(a) * 0.5, 12.0, 3.0, 0.8 * left)
			"venom":
				for j in 5:
					var u := fmod(t * 0.9 + j * 0.2, 1.0)
					_oval(c, mx + (_h(int(key) % 9973, j, 1) - 0.5) * 18.0, my - 8.0 - u * 26.0, 4.0 * (1.0 - u) + 1.0, 4.0 * (1.0 - u) + 1.0, Color(VENOM[1], 0.8 * left * (1.0 - u)))
			"fire":
				for j in 3:
					_flame(c, mx + (j - 1) * 7.0, my, 10.0, 3.0, t, j + int(key) % 97, 0.7 * left)
			"bolt":
				if fmod(t * 4.0 + float(int(key) % 13), 1.0) < 0.25:
					_bolt(c, Vector2(mx - 10.0, my - 28.0), Vector2(mx + 8.0, my - 4.0), int(t * 4.0) + int(key) % 997, Color(BOLT[2], 0.8 * left), Color(BOLT[0], left), 0.5, false)
			_:
				_band(c, mx, my, 9.0, 12.0, Color(_col(id), 0.7 * left), 32, 3, t)


func _air_bit(c: CanvasItem, b: Dictionary, t: float) -> void:
	var k: float = clampf(float(b["t"]) / float(b["dur"]), 0.0, 1.0)
	var foe: bool = bool(b["foe"])
	var id: String = str(b.get("id", ""))
	var col: Color = PINK[2] if foe else _col(id)
	var glow: Color = PINK[0] if foe else CYAN[1]
	var bx := _sx(b["x"], b["y"])
	var by := _sy(b["x"], b["y"])
	var seed: int = int(b["seed"])
	var R: float = float(b.get("r", 1.2)) * TW
	var fade := 1.0 - k
	match str(b["kind"]):
		"rune":
			# THE MELD'S RUNE flashing big over the moment, rising a little, with a burst of spikes behind it
			var up := 54.0 + 14.0 * k
			var pop := minf(1.0, k / 0.12)
			var a := minf(1.0, (1.0 - k) / 0.35)
			if not bool(b.get("glyph_only", false)):
				for i in 10:
					var ang := TAU * i / 10.0 + seed
					_spike(c, bx, by - 14.0, ang, 4.0, 14.0 + 18.0 * sqrt(k), 4.0, Color(col, 0.9 * fade), 1.0)
				_flash(c, bx, by - 14.0, 12.0 * (1.0 - k) + 3.0, Color(CYAN[0], 0.8 * fade), seed)
			_glyph(c, id, bx, by - up, 2.6 * (0.6 + 0.4 * pop), a)
		"blast", "foeblast":
			# A BURST: a white flash, a fireball of its colour, spikes and debris flung out
			var rr := R * (0.25 + 0.8 * sqrt(k))
			_flash(c, bx, by - 10.0, rr * 0.6 * (1.0 - k) + 5.0, Color(col, 0.75 * fade), seed, 9)
			_flash(c, bx, by - 10.0, rr * 0.32 * (1.0 - k) + 3.0, Color(PINK[0] if foe else CYAN[0], 0.9 * fade), seed + 1, 7)
			for i in 14:
				var ang := _h(seed, i, 1) * TAU
				_spike(c, bx, by - 6.0, ang, rr * 0.3, rr * (0.75 + 0.35 * _h(seed, i, 2)), 4.0, Color(col if i % 2 == 0 else glow, fade))
			for i in 10:
				var ang := _h(seed, i, 3) * TAU
				var d := rr * (0.4 + 0.7 * k)
				fx.rect(c, bx + cos(ang) * d, by + sin(ang) * d * 0.5 - 20.0 * k * (1.0 - k) * 4.0 * _h(seed, i, 4), 2.0, 2.0, Color(glow, fade))
		"blaze":
			# FIRE: tongues of flame across its area, up, roaring, then dying down; a fireball's flash at its heart
			var n := roundi(8.0 + R / 3.0)
			var rise := minf(1.0, k / 0.2)
			for i in n:
				var a := _h(seed, i, 1) * TAU
				var d := sqrt(_h(seed, i, 2)) * maxf(R, 14.0) * 0.9
				var px := bx + cos(a) * d
				var py := by + sin(a) * d * 0.5
				_flame(c, px, py, (16.0 + 14.0 * _h(seed, i, 3)) * rise * (1.0 - k * 0.7), 5.0 + 2.0 * _h(seed, i, 4), t, i + seed, fade)
			_flash(c, bx, by - 12.0, 16.0 * (1.0 - k), Color(FIRE[0], 0.8 * fade), seed, 9)
			for i in 10:
				var u := fmod(k * 1.5 + _h(seed, i, 5), 1.0)
				fx.rect(c, bx + (_h(seed, i, 6) - 0.5) * R * 1.6, by - 10.0 - u * 40.0, 2.0, 2.0, Color(FIRE[1], fade * (1.0 - u)))
		"freeze":
			# FROST: shards of ice grow out of the floor in a ring round it, hold, then shatter, flung out
			var grow := clampf(k / 0.45, 0.0, 1.0)
			var shatter := clampf((k - 0.6) / 0.4, 0.0, 1.0)
			var RR := maxf(R, 18.0)
			for i in 12:
				var a := TAU * i / 12.0 + _h(seed, i, 1) * 0.3
				var d := RR * (0.35 + 0.35 * _h(seed, i, 2)) + shatter * RR * 0.9
				var px := bx + cos(a) * d
				var py := by + sin(a) * d * 0.5 - shatter * 20.0 * (1.0 - shatter) * 2.0
				_shard(c, px, py, cos(a) * 0.6 + shatter * 3.0 * _h(seed, i, 3), (14.0 + 10.0 * _h(seed, i, 4)) * grow * (1.0 - shatter * 0.5), 4.0, (1.0 - shatter))
			if shatter > 0.0:
				for i in 16:
					var a := _h(seed, i, 7) * TAU
					var d := RR * (0.3 + 1.3 * shatter)
					fx.rect(c, bx + cos(a) * d, by + sin(a) * d * 0.5 - 14.0 * (1.0 - shatter), 2.0, 2.0, Color(ICE[0], 1.0 - shatter))
			_flash(c, bx, by - 10.0, 12.0 * (1.0 - grow) + 3.0, Color(ICE[0], 0.7 * fade), seed, 6)
		"arc", "foebolt":
			# LIGHTNING: a thick forked bolt from where it leaps to where it strikes (from the sky where it falls), a flash at each end
			var glow2: Color = PINK[1] if foe else BOLT[2]
			var core: Color = PINK[0] if foe else BOLT[0]
			var a2 := Vector2(_sx(b.get("x1", b["x"]), b.get("y1", b["y"])), _sy(b.get("x1", b["x"]), b.get("y1", b["y"])) - 14.0)
			var e2 := Vector2(bx, by - 12.0)
			if not b.has("x1") or a2.distance_to(e2) < 4.0:
				a2 = e2 + Vector2(-12.0, -90.0)
			var flick := 1.0 if fmod(b["t"] * 20.0, 1.0) < 0.75 else 0.4
			_bolt(c, a2, e2, seed + int(b["t"] * 12.0), Color(glow2, fade * flick), Color(core, fade), 1.2)
			_flash(c, e2.x, e2.y + 6.0, 18.0 * fade + 4.0, Color(core, 0.7 * fade), seed, 9, 0.55)
			_flash(c, a2.x, a2.y, 9.0 * fade + 2.0, Color(glow2, 0.6 * fade), seed + 3, 6)
		"venom":
			# VENOM: a cloud of green bubbling up and spreading, drops flung out
			var RR := maxf(R, 20.0)
			for i in 12:
				var a := _h(seed, i, 1) * TAU
				var d := sqrt(_h(seed, i, 2)) * RR * (0.4 + 0.6 * sqrt(k))
				_puff(c, bx + cos(a) * d, by + sin(a) * d * 0.5 - 8.0 - k * 10.0, (7.0 + 5.0 * _h(seed, i, 3)) * (0.7 + 0.5 * k), 0.8 * fade, VENOM[2])
			for i in 10:
				var a := _h(seed, i, 4) * TAU
				var d := RR * (0.3 + 0.9 * k)
				_oval(c, bx + cos(a) * d, by + sin(a) * d * 0.5 - 18.0 * k * (1.0 - k) * 3.0, 2.5, 2.5, Color(VENOM[1], fade))
		"shards":
			# Plume's soot shards: six dark spears flung out from the cloud's heart, trailing smoke
			var n := 6
			var len := float(CM.tune("plume").get("shardLen", 3.0)) * TW
			for i in n:
				var a := TAU * i / n
				var d := len * sqrt(k)
				var tip := Vector2(bx + cos(a) * d, by + sin(a) * d * 0.5 - 10.0)
				var tail := Vector2(bx + cos(a) * d * 0.4, by + sin(a) * d * 0.2 - 10.0)
				_ribbon(c, tail, tip, 2.0, 7.0, Color(SOOT[1], 0.9 * fade))
				_ribbon(c, tail, tip, 1.0, 3.0, Color(col.lightened(0.3), fade))
				_puff(c, tail.x, tail.y, 6.0, 0.6 * fade)
		"smokering":
			# A BURST OF SMOKE thrown out in a ring to its edge, thick, rolling outward and rising
			var rr := maxf(R, 16.0) * (0.25 + 0.85 * sqrt(k))
			for i in 18:
				var a := TAU * i / 18.0 + _h(seed, i, 1) * 0.3
				var spx := bx + cos(a) * rr
				var spy := by + sin(a) * rr * 0.5 - 6.0 - k * 10.0
				_puff(c, spx, spy, (9.0 + 4.0 * _h(seed, i, 2)) * (0.7 + 0.6 * k), 0.8 * fade * _clear_k(spx, spy), col)
			for i in 8:
				var a := TAU * i / 8.0 + seed
				fx.rect(c, bx + cos(a) * rr * 1.05, by + sin(a) * rr * 0.52 - 8.0, 2.0, 2.0, Color(CYAN[1], fade))
		"implode":
			# A PULL: streaks of its colour drawn in from the edge to the heart
			var RR := maxf(R, 18.0)
			for i in 16:
				var a := TAU * i / 16.0 + seed
				var d0 := RR * (1.0 - 0.7 * k)
				var d1 := d0 + 18.0 * fade
				_ribbon(c, Vector2(bx + cos(a) * d1, by + sin(a) * d1 * 0.5 - 6.0), Vector2(bx + cos(a) * d0, by + sin(a) * d0 * 0.5 - 6.0), 1.0, 5.0, Color(col if i % 2 == 0 else glow, fade))
			_flash(c, bx, by - 10.0, 11.0 * k + 3.0, Color(CYAN[0], 0.7 * k * fade + 0.2), seed, 7)
		"clock":
			pass
		"lance":
			# A LANCE: a broad beam of white light down its line, then thinning
			var a2 := Vector2(bx, by - 12.0)
			var e2 := Vector2(_sx(b.get("x1", b["x"]), b.get("y1", b["y"])), _sy(b.get("x1", b["x"]), b.get("y1", b["y"])) - 12.0)
			_ribbon(c, a2, e2, 14.0 * fade, 18.0 * fade, Color(col, 0.7 * fade))
			_ribbon(c, a2, e2, 6.0 * fade, 8.0 * fade, Color(CYAN[0], fade))
			for i in 6:
				var u := float(i) / 6.0
				var p := a2.lerp(e2, u)
				_spike(c, p.x, p.y, (e2 - a2).angle() + PI * 0.5, 0.0, 10.0 * fade, 3.0, Color(CYAN[1], fade), 1.0)
				_spike(c, p.x, p.y, (e2 - a2).angle() - PI * 0.5, 0.0, 10.0 * fade, 3.0, Color(CYAN[1], fade), 1.0)
		"smokeline":
			# SMOKE ALONG A LINE: billows rising all along it
			var a2 := Vector2(bx, by)
			var e2 := Vector2(_sx(b.get("x1", b["x"]), b.get("y1", b["y"])), _sy(b.get("x1", b["x"]), b.get("y1", b["y"])))
			var n := maxi(4, roundi(a2.distance_to(e2) / 8.0))
			for i in n + 1:
				var p := a2.lerp(e2, float(i) / n)
				var u := clampf(k * 1.4 - float(i) / n * 0.4, 0.0, 1.0)
				_puff(c, p.x, p.y - 6.0 - u * 14.0, 8.0 + 4.0 * u, 0.8 * (1.0 - u) * minf(1.0, u * 6.0 + 0.2), col)
		"leap", "lunge":
			# A LEAP OR A LUNGE: a broad speed ribbon, afterimages along it, dust where it set off, a burst where it lands
			var a2 := Vector2(_sx(b.get("x0", b["x"]), b.get("y0", b["y"])), _sy(b.get("x0", b["x"]), b.get("y0", b["y"])) - 12.0)
			var e2 := Vector2(_sx(b.get("x1", b["x"]), b.get("y1", b["y"])), _sy(b.get("x1", b["x"]), b.get("y1", b["y"])) - 12.0)
			var s0 := clampf(k * 2.2 - 0.6, 0.0, 1.0)
			var tail := a2.lerp(e2, s0)
			_ribbon(c, tail, e2, 4.0, 20.0, Color(col, 0.75 * fade))
			_ribbon(c, tail, e2, 2.0, 9.0, Color(CYAN[1], 0.9 * fade))
			for i in 5:
				var off := (float(i) - 2.0) * 6.0
				var d := e2 - a2
				var nrm := Vector2(-d.y, d.x).normalized() if d.length() > 0.1 else Vector2(0, 1)
				fx.pline(c, tail.x + nrm.x * off, tail.y + nrm.y * off, e2.x + nrm.x * off - d.normalized().x * 10.0, e2.y + nrm.y * off - d.normalized().y * 10.0, Color(CYAN[0], 0.8 * fade))
			for i in 3:
				var u := (float(i) + 1.0) / 4.0
				var p := a2.lerp(e2, u)
				_oval(c, p.x, p.y + 2.0, 6.0, 13.0, Color(col, 0.3 * fade))
			for i in 6:
				var a := _h(seed, i, 1) * TAU
				_puff(c, a2.x + cos(a) * 10.0 * (0.4 + k), a2.y + 12.0 + sin(a) * 4.0 * (0.4 + k) - k * 6.0, 6.0 + 5.0 * k, 0.7 * fade, Color("#8a7a66"))
			var impact := clampf((k - 0.15) / 0.85, 0.0, 1.0)
			for i in 10:
				var ang := TAU * i / 10.0 + seed
				_spike(c, e2.x, e2.y, ang, 4.0 + 8.0 * impact, 10.0 + 26.0 * sqrt(impact), 5.0, Color(col if i % 2 == 0 else CYAN[1], 1.0 - impact), 0.6)
			_flash(c, e2.x, e2.y, 18.0 * (1.0 - impact) + 3.0, Color(CYAN[0], 0.8 * (1.0 - impact)), seed, 9)
		"cloudlaid":
			# A CLOUD OF THESE LAID: a blast of smoke out from its heart
			for i in 14:
				var a := TAU * i / 14.0 + seed
				var d := R * 0.9 * sqrt(k)
				var lpx := bx + cos(a) * d
				var lpy := by + sin(a) * d * 0.5 - 8.0
				_puff(c, lpx, lpy, 10.0 * (0.6 + 0.6 * k), 0.75 * fade * _clear_k(lpx, lpy), col)
		"warn":
			pass
		"foestar":
			# A MONSTER'S TWIST ON HIM: a pink burst burning to gold round him
			for i in 10:
				var ang := TAU * i / 10.0 + seed
				_spike(c, bx, by - 16.0, ang, 6.0, 14.0 + 16.0 * sqrt(k), 4.0, Color(PINK[2] if i % 2 == 0 else PINK[1], fade), 1.0)
			_flash(c, bx, by - 16.0, 10.0 * fade + 3.0, Color(PINK[0], 0.9 * fade), seed, 7)
			if id != "":
				_glyph(c, id, bx, by - 46.0 - 8.0 * k, 2.2, minf(1.0, fade / 0.4) * 0.9, true)
