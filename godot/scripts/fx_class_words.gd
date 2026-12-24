## THE WORDS THE PAID HEROES UNLOCK, THEIR LOOKS (class_words.gd; docs/design/class_words.md), painted in code, crisp, two picture
## pixels to a game pixel, lit from the upper left; the friend's glow cyan, the enemy's pink. Drawn only with the switch on (nothing
## here is told otherwise):
##   SMOKING in front (cwSmoke, and while what it hit is Smoked): a puff bursts round what it struck, soot and the word's grey-green,
##     a few cyan sparks of the blast in it; then, while it is Smoked, smoke curls up round it from its feet to its head, thinning as
##     the Smoke runs out.
##   SMOKING behind (cwCloud, the rules' clouds): the Smoke Cloud, a dark stain on the floor ringed in a broken cyan line (his, a
##     friend's ground), and over it slow billows of smoke rolling and rising; a puff out from its middle as it is laid.
##   CHARGING in front (cwLunge): the lunge's streak, cyan speed lines from where he was to where he is, three afterimages of light
##     fading along it, dust kicked up where he set off; a long lunge (the harder blow) flares where it ends.
##   CHARGING behind, OF THE UNSTOPPABLE (cwUnstoppable, the rules' unstop_t): as it is gained a cyan shockwave thrown out along the
##     floor from his feet and a swirl; while it lasts a steady double ring at his feet and four upright cyan plates standing round
##     him like a shell, breathing a little, fading in its last moment; whatever he shrugs off (cwShrug) a quick cyan ripple at his
##     feet and sparks struck off the shell.
##   ON A MONSTER: Smoking's blind, a dark vignette closing in round him 1.5 s, its inner edge faintly the enemy's pink; Charging's
##     lunge (cwFoeLunge) a streak of the enemy's pink.
extends RefCounted

const CW := preload("res://scripts/class_words.gd")

## the friend's cyan, light to dark (art/RULEBOOK.md: the friend's glow #28dcf0, its edge #22d0e0)
const CYAN := [Color("#f2ffff"), Color("#9ff6ff"), Color("#28dcf0"), Color("#1696b4"), Color("#0a4a64")]
## the enemy's pink burning to gold (art/RULEBOOK.md: FLAME)
const PINK := [Color("#fff0a0"), Color("#ffb070"), Color("#ff4f8a"), Color("#c0206a"), Color("#7a1058")]
## soot, dark to light
const SOOT := [Color("#0c1012"), Color("#1a2224"), Color("#2c3838"), Color("#46585a"), Color("#6e8682"), Color("#a6bcb6")]

var fx
## the puffs, streaks, flashes: {kind, x, y, t, dur, ...}
var bits: Array = []


func clear() -> void:
	bits = []


func _rules():
	var h = fx.monsters.hero if fx.monsters != null and is_instance_valid(fx.monsters) else null
	if h == null or not is_instance_valid(h):
		return null
	return h.get("_cw")


func alive() -> bool:
	var r = _rules()
	return not bits.is_empty() or (r != null and r.busy())


func on_event(e: Dictionary) -> void:
	# (made of the word's own stuff: attack_kit.gd)
	if fx.kit.his():
		var A = fx.kit.acts
		match str(e["t"]):
			"cwSmoke":
				return
			"cwCloud":
				A.act(fx.kit.pile("smoke"), ["thrown out"], e["x"], e["y"], float(e["r"]), null)
				return
			"cwLunge":
				var a := Vector2(e["x0"], e["y0"])
				var b := Vector2(e["x1"], e["y1"])
				A.flies(fx.kit.pile_of("charging"), a, b + (b - a).normalized(), 0.2, 1.3)
				return
	match str(e["t"]):
		"cwSmoke":
			bits.append({"kind": "puff", "x": e["x"], "y": e["y"], "t": 0.0, "dur": 0.55, "seed": randi() % 100000, "big": bool(e.get("fresh", true))})
		"cwCloud":
			bits.append({"kind": "puff", "x": e["x"], "y": e["y"], "t": 0.0, "dur": 0.7, "seed": randi() % 100000, "big": true, "r": float(e["r"])})
		"cwLunge":
			bits.append({"kind": "lunge", "x0": e["x0"], "y0": e["y0"], "x1": e["x1"], "y1": e["y1"], "t": 0.0, "dur": 0.38, "far": float(e["far"]), "seed": randi() % 100000})
			if float(e["far"]) >= float(CW.T()["charge"]["min"]) - 0.001:
				bits.append({"kind": "flare", "x": e["x1"], "y": e["y1"], "t": 0.0, "dur": 0.3})
		"cwFoeLunge":
			bits.append({"kind": "foelunge", "x0": e["x0"], "y0": e["y0"], "x1": e["x1"], "y1": e["y1"], "t": 0.0, "dur": 0.4, "seed": randi() % 100000})
		"cwUnstoppable":
			bits.append({"kind": "swirl", "x": e["x"], "y": e["y"], "t": 0.0, "dur": 0.45})
			bits.append({"kind": "brace", "x": e["x"], "y": e["y"], "t": 0.0, "dur": 0.4})
		"cwShrug":
			bits.append({"kind": "shrug", "x": e["x"], "y": e["y"], "t": 0.0, "dur": 0.3, "seed": randi() % 100000})


func tick(dt: float) -> void:
	var rules = _rules() if fx.kit.his() else null
	if rules != null:
		for cl in rules.clouds:
			if float(cl["dur"]) - float(cl["t"]) > 0.5:
				var cm = fx.cmfx._rules()
				var ids: Array = cm._info(cl).get("melds", []) if cm != null else []
				var P = fx.kit.pile("smoke" if ids.is_empty() else fx.kit.acts.made(fx.kit.Words.data()["melds"][str(ids[0])]))
				P.ground(Vector2(cl["x"], cl["y"]), float(cl["r"]), cl["t"], cl["dur"], floori(float(cl["x"]) * 7.0 + float(cl["y"]) * 13.0))
		# (whoever is smoked: a head of it comes off him now and then, low, that he is still seen)
		for id in rules.smoked:
			var m = rules.smoked[id]["m"]
			if is_instance_valid(m) and not m.dead and m.visible and randf() < 2.2 * dt:
				fx.kit.pile_of("smoking").stand(m.world + Vector2(randf_range(-0.3, 0.3), randf_range(-0.3, 0.3)), 0.7, 0.8)
	for k in range(bits.size() - 1, -1, -1):
		bits[k]["t"] = float(bits[k]["t"]) + dt
		if float(bits[k]["t"]) >= float(bits[k]["dur"]):
			bits.remove_at(k)


static func _h(seed: int, i: int, j: int) -> float:
	var n := (seed * 374761393 + i * 668265263 + j * 2147483647) & 0x7fffffff
	n = (n ^ (n >> 13)) * 1274126177 & 0x7fffffff
	return float(n % 10007) / 10007.0


## A crisp ellipse of game pixels at (cx, cy) (screen game pixels), half-widths rx, ry; `dither` leaves every other pixel out.
func _blob(c: CanvasItem, cx: float, cy: float, rx: float, ry: float, col: Color, dither := false) -> void:
	if rx < 0.5 or ry < 0.5:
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
		if x1 <= x0:
			continue
		if not dither:
			fx.rect(c, x0, y, x1 - x0, 1, col)
		else:
			var x := x0 + ((x0 + y) & 1)
			while x < x1:
				fx.rect(c, x, y, 1, 1, col)
				x += 2


func _sx(x: float, y: float) -> float:
	return fx.gx(x, y)


func _sy(x: float, y: float) -> float:
	return fx.gy(x, y)


## A flat ring between radii `r0` and `r1` round `mid` (picture pixels), as quads.
func _band(c: CanvasItem, mid: Vector2, r0: float, r1: float, col: Color) -> void:
	var n := 64
	for i in n:
		var a0 := float(i) / n * TAU
		var a1 := float(i + 1) / n * TAU
		var d0 := Vector2(cos(a0), sin(a0))
		var d1 := Vector2(cos(a1), sin(a1))
		c.draw_colored_polygon(PackedVector2Array([mid + d0 * r0, mid + d0 * r1, mid + d1 * r1, mid + d1 * r0]), col)


# --- on the floor ---

func draw_floor(c: CanvasItem) -> void:
	var r = _rules()
	if r == null or fx.kit.his():
		return
	var t: float = fx.clock
	for cl in r.clouds:
		var fade := minf(1.0, minf(float(cl["t"]) / 0.25, (float(cl["dur"]) - float(cl["t"])) / 0.6))
		var cx: float = _sx(cl["x"], cl["y"])
		var cy: float = _sy(cl["x"], cl["y"])
		var R: float = float(cl["r"])
		# (the stain: soot, darkest in the middle)
		_blob(c, cx, cy, R * 16.0, R * 8.0, Color(SOOT[1], 0.42 * fade))
		_blob(c, cx, cy, R * 12.0, R * 6.0, Color(SOOT[0], 0.38 * fade), true)
		# (its edge, his: a broken cyan ring, turning slowly)
		var n := maxi(24, roundi(R * 40.0))
		for i in n:
			if (i + int(t * 6.0)) % 4 == 3:
				continue
			var a := float(i) / n * TAU + t * 0.4
			fx.rect(c, floorf(cx + cos(a) * R * 16.0 + 0.5), floorf(cy + sin(a) * R * 8.0 + 0.5), 1, 1, Color(CYAN[2] if i % 2 == 0 else CYAN[3], 0.75 * fade))


# --- over what stands ---

func draw_air(c: CanvasItem) -> void:
	var r = _rules()
	var t: float = fx.clock
	if r != null:
		# THE SMOKE CLOUDS: billows rolling and rising over each
		for cl in ([] if fx.kit.his() else r.clouds):
			var fade := minf(1.0, minf(float(cl["t"]) / 0.25, (float(cl["dur"]) - float(cl["t"])) / 0.6))
			var R: float = float(cl["r"])
			var seed := int(absf(float(cl["x"]) * 131.0 + float(cl["y"]) * 977.0)) % 100000
			var n := roundi(7.0 + R * 6.0)
			for i in n:
				var u := fmod(t * 0.22 + _h(seed, i, 1), 1.0)
				var a := _h(seed, i, 2) * TAU + t * 0.3 * (1.0 if i % 2 == 0 else -1.0)
				var d := sqrt(_h(seed, i, 3)) * R * 0.85
				var wx: float = float(cl["x"]) + cos(a) * d
				var wy: float = float(cl["y"]) + sin(a) * d
				var bx := _sx(wx, wy)
				var by := _sy(wx, wy) - 4.0 - u * 26.0
				var size := (5.0 + 5.0 * _h(seed, i, 4)) * (0.7 + 0.6 * u)
				var life := minf(1.0, minf(u / 0.2, (1.0 - u) / 0.35))
				var al := 0.36 * fade * life
				_blob(c, bx, by, size, size * 0.72, Color(SOOT[2], al))
				_blob(c, bx - size * 0.25, by - size * 0.25, size * 0.6, size * 0.45, Color(SOOT[4], al * 0.7))
				_blob(c, bx - size * 0.35, by - size * 0.4, size * 0.25, size * 0.2, Color(SOOT[5], al * 0.6))
		# THE SMOKED: smoke curling up round each, thinning as it runs out
		for id in ({} if fx.kit.his() else r.smoked):
			var s: Dictionary = r.smoked[id]
			var m = s["m"]
			if not is_instance_valid(m) or m.dead or not m.visible:
				continue
			var left := clampf(float(s["t"]) / 0.8, 0.0, 1.0)
			var mx := _sx(m.world.x, m.world.y)
			var my := _sy(m.world.x, m.world.y)
			var tall := 30.0
			var seed := int(id) % 100000
			for i in 9:
				var u := fmod(t * 0.55 + _h(seed, i, 1), 1.0)
				var side := (_h(seed, i, 2) - 0.5) * 22.0
				var bx := mx + side + sin(t * 2.0 + i) * 3.0
				var by := my - 2.0 - u * tall
				var size := 3.0 + 4.0 * _h(seed, i, 3) * (0.6 + u)
				var al := 0.62 * left * minf(1.0, minf(u / 0.15, (1.0 - u) / 0.4))
				_blob(c, bx, by, size, size * 0.75, Color(SOOT[3], al))
				_blob(c, bx - 1.0, by - 1.0, size * 0.5, size * 0.4, Color(SOOT[5], al * 0.7))
		# THE UNSTOPPABLE: a steady double ring at his feet, four upright plates round him like a shell, breathing a little
		if r.unstop_t > 0.0:
			var h = r.hero
			var hx := _sx(h.world.x, h.world.y)
			var hy := _sy(h.world.x, h.world.y)
			var k := minf(1.0, r.unstop_t / 0.4)
			var br := 0.85 + 0.15 * sin(t * 6.0)
			for ring in [[12.0, CYAN[2], 0.9], [9.0, CYAN[1], 0.55]]:
				var n := 36
				for i in n:
					var a := float(i) / n * TAU
					fx.rect(c, floorf(hx + cos(a) * float(ring[0]) + 0.5), floorf(hy + sin(a) * float(ring[0]) * 0.5 + 0.5), 1, 1, Color(ring[1], float(ring[2]) * k))
			# (the shell: four plates on the diagonals, each an upright bar of light with a bright edge, a little lean out at its top)
			for i in 4:
				var a := TAU * (float(i) + 0.5) / 4.0 + t * 0.6
				var px := hx + cos(a) * 11.0 * br
				var py := hy + sin(a) * 5.5 * br
				var front := sin(a) > 0.0
				var al := (0.85 if front else 0.45) * k
				fx.pline(c, px, py - 2.0, px + cos(a) * 1.5, py - 20.0, Color(CYAN[2], al))
				fx.pline(c, px + 1.0, py - 3.0, px + 1.0 + cos(a) * 1.5, py - 19.0, Color(CYAN[0], al * 0.8))
				fx.rect(c, floorf(px + cos(a) * 1.5 + 0.5), floorf(py - 21.0 + 0.5), 1, 1, Color(CYAN[0], al))
		# THE BLIND: a dark vignette closing in round him, its inner edge faintly pink
		if r.blind_t > 0.0:
			var h = r.hero
			var hx := _sx(h.world.x, h.world.y)
			var hy := _sy(h.world.x, h.world.y) - 14.0
			var k := minf(1.0, minf(r.blind_t / 0.35, (float(CW.T()["smoke"]["blind"]) - r.blind_t) / 0.15 + 0.2))
			var inner := 44.0 + (1.0 - k) * 140.0
			# (in picture pixels, two to a game pixel; out past the screen's edge)
			# (bands of 6 game pixels laid edge to edge, darker outward, then dark out past any screen; in picture pixels, two to a
			# game pixel)
			var mid := Vector2(hx, hy) * 2.0
			for ring in 10:
				var r0 := (inner + ring * 6.0) * 2.0
				_band(c, mid, r0, r0 + 12.0, Color(0.02, 0.01, 0.04, clampf(0.45 + ring * 0.055, 0.0, 0.96) * k))
			_band(c, mid, (inner + 60.0) * 2.0, 6000.0, Color(0.02, 0.01, 0.04, 0.96 * k))
			c.draw_arc(Vector2(hx, hy) * 2.0, inner * 2.0, 0.0, TAU, 128, Color(PINK[3], 0.3 * k), 2.0)
	for b in bits:
		var k: float = float(b["t"]) / float(b["dur"])
		match str(b["kind"]):
			"puff":
				var bx := _sx(b["x"], b["y"])
				var by := _sy(b["x"], b["y"]) - 14.0
				var R: float = float(b.get("r", 1.0))
				var n := 10 if bool(b["big"]) else 5
				for i in n:
					var a := _h(int(b["seed"]), i, 1) * TAU
					var sp := (14.0 + 10.0 * _h(int(b["seed"]), i, 2)) * R * (1.0 - (1.0 - k) * (1.0 - k) * 0.0)
					var px := bx + cos(a) * sp * k
					var py := by + sin(a) * sp * k * 0.55 - k * 6.0
					var size := (3.0 + 4.0 * _h(int(b["seed"]), i, 3)) * (0.6 + k)
					_blob(c, px, py, size, size * 0.75, Color(SOOT[2], 0.75 * (1.0 - k)))
					_blob(c, px - 1.0, py - 1.0, size * 0.55, size * 0.42, Color(SOOT[4], 0.6 * (1.0 - k)))
				# (the blast's cyan sparks in it)
				for i in 5:
					var a := _h(int(b["seed"]), i, 7) * TAU
					var d := (6.0 + 16.0 * k) * R
					fx.rect(c, floorf(bx + cos(a) * d), floorf(by + sin(a) * d * 0.6 - k * 4.0), 1, 1, Color(CYAN[1] if i % 2 == 0 else CYAN[2], 1.0 - k))
			"lunge", "foelunge":
				var C := CYAN if str(b["kind"]) == "lunge" else PINK
				var x0 := _sx(b["x0"], b["y0"])
				var y0 := _sy(b["x0"], b["y0"]) - 12.0
				var x1 := _sx(b["x1"], b["y1"])
				var y1 := _sy(b["x1"], b["y1"]) - 12.0
				var fade := 1.0 - k
				# (speed lines, staggered)
				for i in 5:
					var off := (float(i) - 2.0) * 3.0
					var dir := Vector2(x1 - x0, y1 - y0)
					var nrm := Vector2(-dir.y, dir.x).normalized() if dir.length() > 0.01 else Vector2(0, 1)
					var s0 := clampf(k * 1.6 - 0.1 * i, 0.0, 1.0)
					var a := Vector2(x0, y0) + dir * s0 + nrm * off
					var e := Vector2(x0, y0) + dir * minf(1.0, s0 + 0.55) + nrm * off
					fx.pline(c, a.x, a.y, e.x, e.y, Color(C[1] if i % 2 == 0 else C[2], fade * (1.0 if absf(off) < 4.0 else 0.6)))
				# (afterimages of light along it)
				if str(b["kind"]) == "lunge":
					for i in 3:
						var u := (float(i) + 1.0) / 4.0
						var ax := lerpf(x0, x1, u)
						var ay := lerpf(y0, y1, u)
						var al := fade * (0.25 + 0.2 * u)
						_blob(c, ax, ay + 2.0, 5.0, 11.0, Color(CYAN[3], al), true)
						_blob(c, ax, ay - 8.0, 3.0, 3.0, Color(CYAN[2], al))
					# (dust where he set off)
					for i in 6:
						var a := _h(int(b["seed"]), i, 4) * TAU
						var d := 3.0 + 10.0 * k
						fx.rect(c, floorf(x0 + cos(a) * d), floorf(y0 + 12.0 + sin(a) * d * 0.4 - k * 3.0), 1, 1, Color(SOOT[5], 0.8 * fade))
			"flare":
				var bx := _sx(b["x"], b["y"])
				var by := _sy(b["x"], b["y"]) - 12.0
				var s := 4.0 + 10.0 * k
				var col := Color(CYAN[0] if k < 0.4 else CYAN[2], 1.0 - k)
				fx.pline(c, bx - s, by, bx + s, by, col)
				fx.pline(c, bx, by - s * 0.7, bx, by + s * 0.7, col)
				fx.pline(c, bx - s * 0.5, by - s * 0.35, bx + s * 0.5, by + s * 0.35, Color(CYAN[1], 0.7 * (1.0 - k)))
				fx.pline(c, bx - s * 0.5, by + s * 0.35, bx + s * 0.5, by - s * 0.35, Color(CYAN[1], 0.7 * (1.0 - k)))
			"brace":
				var bx := _sx(b["x"], b["y"])
				var by := _sy(b["x"], b["y"])
				var rr := 6.0 + 26.0 * k
				var n := 40
				for i in n:
					if i % 4 == 3:
						continue
					var a := float(i) / n * TAU
					fx.rect(c, floorf(bx + cos(a) * rr + 0.5), floorf(by + sin(a) * rr * 0.5 + 0.5), 1, 1, Color(CYAN[0] if k < 0.3 else CYAN[2], 1.0 - k))
			"shrug":
				var bx := _sx(b["x"], b["y"])
				var by := _sy(b["x"], b["y"])
				var rr := 8.0 + 10.0 * k
				for i in 24:
					var a := float(i) / 24.0 * TAU
					fx.rect(c, floorf(bx + cos(a) * rr + 0.5), floorf(by + sin(a) * rr * 0.5 + 0.5), 1, 1, Color(CYAN[1], 1.0 - k))
				for i in 5:
					var a := _h(int(b["seed"]), i, 1) * PI + PI
					var l := 4.0 + 6.0 * k
					var sx0 := bx + cos(a) * 10.0
					var sy0 := by - 10.0 + sin(a) * 8.0
					fx.pline(c, sx0, sy0, sx0 + cos(a) * l, sy0 + sin(a) * l, Color(CYAN[0], 1.0 - k))
			"swirl":
				var bx := _sx(b["x"], b["y"])
				var by := _sy(b["x"], b["y"])
				for i in 18:
					var a := float(i) / 18.0 * TAU + k * 7.0
					var rr := 4.0 + 12.0 * k
					fx.rect(c, floorf(bx + cos(a) * rr + 0.5), floorf(by + sin(a) * rr * 0.5 - k * 10.0 * float(i % 3) / 2.0 + 0.5), 1, 1, Color(CYAN[1] if i % 2 == 0 else CYAN[2], 1.0 - k))
			"crack":
				var bx := _sx(b["x"], b["y"])
				var by := _sy(b["x"], b["y"]) - 16.0
				for i in 6:
					var a := _h(int(b["seed"]), i, 1) * TAU
					var l := 5.0 + 9.0 * _h(int(b["seed"]), i, 2)
					var mid := Vector2(bx + cos(a) * l * 0.5 + 2.0 * sin(i), by + sin(a) * l * 0.5)
					fx.pline(c, bx, by, mid.x, mid.y, Color(CYAN[0], 1.0 - k))
					fx.pline(c, mid.x, mid.y, bx + cos(a) * l, by + sin(a) * l, Color(CYAN[2], 1.0 - k))
