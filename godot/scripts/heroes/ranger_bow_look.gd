## HOW THE RANGER'S THREE TALENTS OF BOW AND TRAPS LOOK (heroes/ranger_bow.gd their rules), all cyan, as what glows on a friend is:
##   BARBED ARROWS  the arrows stand in the enemy, their feathers out toward him; the third in, all three tear out of it and fly off
##                  streaming light, a ring out to where it reaches;
##   LEAPING TRAPS  the trap itself, a bear trap: jaws flung wide on their hinge, up over the floor, over once, down mouth first on the
##                  next enemy and shut, its chain and stake whipping after it (THE PACK COLLAR's the same);
##   TRAP SHOT      the arrow goes on with the trap riding on it, mouth first, chain streaming; what it hits, two great jaws close on
##                  from the left and the right.
## Drawn over the figures by heroes/ranger_look.gd, with swap_draw.gd's pens; the sparks and rings the fight's own (fx.gd).
extends RefCounted

const Fx := preload("res://scripts/fx.gd")
const STEEL := [Color("#39424e"), Color("#7d8a99"), Color("#d6e0ea")]

var look
## Moments being drawn: {k: "rip" or "bite", x, y, t, dur, list}
var acts: Array = []


func _init(l) -> void:
	look = l


func step(dt: float) -> void:
	for a in acts:
		a["t"] = float(a["t"]) + dt
	acts = acts.filter(func(a): return float(a["t"]) < float(a["dur"]))


func on_event(e: Dictionary, fx) -> void:
	var kind := str(e.get("t", ""))
	if not kind in ["barbRip", "trapBite", "trapLeap", "trapLand", "trapShot"]:
		return
	var x: float = e["x"]
	var y: float = e["y"]
	if kind == "barbRip":
		acts.append({"k": "rip", "x": x, "y": y, "t": 0.0, "dur": 0.42, "list": e["list"]})
	elif kind == "trapBite":
		acts.append({"k": "bite", "x": x, "y": y, "t": 0.0, "dur": 0.55})
	elif kind == "trapLand":
		acts.append({"k": "snap", "x": x, "y": y, "t": 0.0, "dur": 0.42, "from": e["from"]})
	if fx == null or not is_instance_valid(fx):
		return
	var C: Array = look._sd.C
	var cy := PackedColorArray([Color.WHITE, C[2], C[1]])
	match kind:
		"barbRip":
			fx.ring(x, y, float(e["r"]), 0.3, cy, false, {"heavy": true})
			fx.streaks(x, y, 22, cy, 11.0, 9.0, {"z": 14.0, "up": 40.0, "life": 0.24})
			fx.spray(x, y, 14, PackedColorArray([Color("#c8283c"), Color("#8a1428")]), 3.0, 90.0, 14.0)
			fx.flash(x, y, 14.0, 0.6, 0.09, cy)
			fx.glow(x, y, 60.0, 0.16, 40)
			fx.hold_for(0.05)
		"trapBite":
			fx.ring(x, y, float(e["r"]) * 1.1, 0.34, cy, false, {"heavy": true, "double": true})
			fx.streaks(x, y, 20, cy, 10.0, 9.0, {"z": 12.0, "up": 30.0, "life": 0.22})
			fx.flash(x, y, 12.0, 0.7, 0.09, cy)
			fx.glow(x, y, 70.0, 0.18, 40)
			fx.kick(3.2)
			fx.hold_for(0.06)
		"trapLeap":
			fx.ring(x, y, 0.9, 0.2, cy, false)
			fx.streaks(x, y, 8, cy, 3.0, 6.0, {"z": 4.0, "up": 130.0, "life": 0.22})
		"trapLand":
			fx.ring(x, y, float(e["r"]), 0.3, cy, false, {"heavy": true})
			fx.spray(x, y, 18, PackedColorArray([Color("#9a8f80"), Color("#6c6258"), C[2]]), 4.0, 110.0, 2.0)
			fx.flash(x, y, 5.0, 0.6, 0.09, cy)
			fx.glow(x, y, 60.0, 0.16, 40)
			fx.hold_for(0.04)
		"trapShot":
			fx.ring(x, y, float(e["r"]), 0.36, cy, false, {"heavy": true, "double": true})
			fx.streaks(x, y, 16, cy, 14.0, 10.0, {"z": 14.0, "dx": e["vx"], "dy": e["vy"], "spread": 0.35, "life": 0.22})


## An arrow, its head at (hx, hy), pointing the way `a` (radians, on the screen).
func _arrow(d, hx: float, hy: float, a: float, long: float, lit: bool) -> void:
	var u := Vector2(cos(a), sin(a))
	var side := Vector2(-u.y, u.x)
	var b := Vector2(hx, hy) - u * long
	for w in [-1.0, 1.0]:
		Fx.pline(d.c, b.x + side.x * w, b.y + side.y * w, hx + side.x * w, hy + side.y * w, Color("#1c120c"))
	Fx.pline(d.c, b.x, b.y, hx, hy, Color("#e0b47c"))
	# (its feathers: swept back from the shaft on both sides, cyan, white at the tips)
	for k in 5:
		var q: Vector2 = b + u * (k * 1.2)
		for w in [-1.0, 1.0]:
			var out: float = 3.0 if k < 3 else 2.0
			Fx.pline(d.c, q.x, q.y, q.x - u.x * 2.0 + side.x * w * out, q.y - u.y * 2.0 + side.y * w * out, d.C[2] if k < 4 else d.C[1])
	d.dot(b.x, b.y, Color.WHITE, 1, 1)
	if lit:
		d.dot(hx - 1.0, hy - 1.0, Color.WHITE, 3, 3)


## A BEAR TRAP, its hinge at (hx, hy), its mouth the way `mouth` (radians, on the screen): two long jaws bowed out from the hinge,
## `r` long, `open` from 1 (flung wide) to 0 (shut, tip to tip), thick teeth down the inside of each, those of the one between those
## of the other; under the hinge its plate and two springs.
func _trap(d, hx: float, hy: float, r: float, open: float, mouth: float) -> void:
	var up := Vector2(cos(mouth), sin(mouth))
	var side := Vector2(-up.y, up.x)
	var at := Vector2(hx, hy)
	var bar := maxf(2.0, roundf(r * 0.13))
	var put := func(p: Vector2, w: float, col: Color) -> void:
		d.dot(p.x - w * 0.5, p.y - w * 0.5, col, w, w)
	# (the springs: a leaf of steel out to each side of the hinge)
	for s in [-1.0, 1.0]:
		for q in range(0, ceili(r * 0.42), 2):
			var p: Vector2 = at + side * s * q - up * (bar * 0.6 + sin(q / (r * 0.42) * PI) * bar * 0.8)
			put.call(p, bar + 2.0, STEEL[0])
			put.call(p, bar, STEEL[1])
	var teeth := 5 if r > 24.0 else 3
	var tl := r * 0.3
	var tw := maxf(3.0, r * 0.15)
	for edge in [true, false]:
		for s in [-1.0, 1.0]:
			var turn: float = s * open * 1.22
			var u: Vector2 = up.rotated(turn)
			var v: Vector2 = side.rotated(turn) * s
			var n := maxi(8, ceili(r * 1.15 / (bar * 0.7)))
			for i in n + 1:
				var f := float(i) / n
				var p: Vector2 = at + u * r * f + v * sin(f * PI) * r * 0.36
				put.call(p, bar + (2.0 if edge else 0.0), STEEL[0] if edge else (STEEL[2] if s < 0.0 else STEEL[1]))
			for k in teeth:
				var f: float = 0.24 + 0.7 * (k + (0.25 if s < 0.0 else 0.75)) / teeth
				var root: Vector2 = at + u * r * f + v * (sin(f * PI) * r * 0.36 - bar * 0.5)
				for q in ceili(tl):
					var w: float = maxf(1.0, roundf(tw * (1.0 - q / tl)))
					var col: Color = STEEL[0]
					if not edge:
						col = Color.WHITE if q > tl * 0.75 else (d.C[2] if q > tl * 0.4 else STEEL[2])
					put.call(root - v * (q + w * 0.3), w + (2.0 if edge else 0.0), col)
	# (the hinge's pin)
	put.call(at, bar + 3.0, STEEL[0])
	put.call(at, bar + 1.0, d.C[2])


## Its chain through `pts` (from the trap to the stake's end), links bright and dark by turns, and the stake whipping at the end.
func _chain(d, pts: Array) -> void:
	for i in pts.size():
		var p: Vector2 = pts[i]
		d.dot(p.x - 2.0, p.y - 2.0, STEEL[0], 4, 4)
		d.dot(p.x - 1.0, p.y - 1.0, STEEL[2] if i % 2 else STEEL[1], 2, 2)
	if pts.size() < 2:
		return
	var e: Vector2 = pts[-1]
	var u: Vector2 = (e - (pts[-2] as Vector2)).normalized()
	if u.length() < 0.5:
		u = Vector2(0, 1)
	for q in 9:
		var w := maxf(1.0, 4.0 - q * 0.4)
		d.dot(e.x + u.x * q - w * 0.5, e.y + u.y * q - w * 0.5, STEEL[1] if q < 6 else d.C[2], w, w)


## (Trap Shot) What an arrow carries: a long tail of light, and the jaws round its head.
func carried(d, sx: float, sy: float, u: Vector2, t: float) -> void:
	d.alpha(1.0)
	var side := Vector2(-u.y, u.x)
	for w in [-3.0, -2.0, -1.0, 0.0, 1.0, 2.0, 3.0]:
		var long: float = 58.0 - absf(w) * 13.0
		var a: Vector2 = side * w
		Fx.pline(d.c, sx - u.x * long + a.x, sy - u.y * long + a.y, sx + a.x, sy + a.y, Color(d.C[3] if absf(w) < 1.5 else d.C[2], 0.9 - absf(w) * 0.2))
	d.glow(sx, sy, 13.0, d.C[2], 0.16)
	# (its chain streaming after, whipping)
	var pts: Array = []
	for i in 8:
		pts.append(Vector2(sx, sy) - u * (8.0 + i * 5.0) + side * sin(t * 34.0 - i * 0.9) * i * 0.8)
	_chain(d, pts)
	# (the trap, riding on the arrow mouth first)
	_trap(d, sx - u.x * 8.0, sy - u.y * 8.0, 20.0, 0.62 + 0.1 * sin(t * 30.0), u.angle())


func draw_air(d) -> void:
	if d.fx == null or not is_instance_valid(d.fx):
		return
	d.alpha(1.0)
	var bow = look.kit.bow
	# (the arrows standing in them)
	for x in bow.barbs:
		var at: Vector2 = x["at"]
		for a in x["list"]:
			var jolt: float = maxf(0.0, 1.0 - float(a["t"]) / 0.12) * 2.0
			var u := Vector2(cos(float(a["a"])), sin(float(a["a"])))
			var hx: float = d.gx(at.x, at.y) + float(a["dx"]) + u.x * (2.0 - jolt)
			var hy: float = d.gy(at.x, at.y) - float(a["z"]) + u.y * (2.0 - jolt)
			_arrow(d, hx, hy, float(a["a"]), 21.0, false)
			if x["rip"]:
				d.glow(hx, hy, 9.0, d.C[2], 0.4)
	for l in bow.leaps:
		_leap(d, l)
	for a in acts:
		var k: float = float(a["t"]) / float(a["dur"])
		var cx: float = d.gx(a["x"], a["y"])
		var cy: float = d.gy(a["x"], a["y"]) - 14.0
		if a["k"] == "rip":
			_rip(d, a["list"], cx, cy, k)
		else:
			if a["k"] == "bite":
				_bite(d, cx, cy, k)
			else:
				_snap(d, a, k)
	d.alpha(1.0)


## Torn out: one on through it, two back and fanned wide past him, each streaming light.
func _rip(d, list: Array, cx: float, cy: float, k: float) -> void:
	var far := 62.0 * (1.0 - pow(1.0 - k, 2.2))
	for i in list.size():
		var a: float = float(list[i]["a"]) + [0.0, PI + 0.7, PI - 0.7][i % 3]
		var u := Vector2(cos(a), sin(a))
		var hx := cx + u.x * (12.0 + far)
		var hy := cy + u.y * (12.0 + far) - sin(k * PI) * 10.0
		d.alpha(1.0 - k)
		var side := Vector2(-u.y, u.x)
		for w in [-2.0, -1.0, 0.0, 1.0, 2.0]:
			var tail: float = (12.0 + far) * (1.0 - absf(w) * 0.2)
			Fx.pline(d.c, hx - u.x * tail + side.x * w, hy - u.y * tail + side.y * w, hx + side.x * w, hy + side.y * w, Color(Color.WHITE if w == 0.0 else d.C[2], (1.0 - k) * (0.95 - absf(w) * 0.25)))
		d.alpha(1.0)
		if k < 0.85:
			_arrow(d, hx, hy, a, 21.0, true)


## A great trap under the crowd: its two jaws, flung wide, close on it from the left and the right, and hold.
func _bite(d, cx: float, cy: float, k: float) -> void:
	var open := 1.0 if k < 0.2 else maxf(0.0, 1.0 - pow((k - 0.2) / 0.14, 2.0))
	d.alpha(1.0 if k < 0.65 else 1.0 - (k - 0.65) / 0.35)
	# (shut, it jumps with its own force)
	var jump: float = 3.0 * maxf(0.0, 1.0 - absf(k - 0.38) / 0.06)
	_trap(d, cx, cy + 20.0 - jump, 58.0, open, -PI / 2.0)
	d.alpha(1.0)


## The trap come down on one: mouth first over it, snapping shut, its chain falling slack behind.
func _snap(d, a: Dictionary, k: float) -> void:
	var gx: float = d.gx(a["x"], a["y"])
	var gy: float = d.gy(a["x"], a["y"])
	var back := signf(d.gx(a["from"].x, a["from"].y) - gx)
	back = 1.0 if back == 0.0 else back
	d.alpha(1.0 if k < 0.6 else 1.0 - (k - 0.6) / 0.4)
	var pts: Array = []
	for i in 9:
		pts.append(Vector2(gx + back * (4.0 + i * 4.5), minf(gy + 2.0, gy - 28.0 + i * 5.0 + k * 34.0) - absf(sin(i * 1.1 + k * 9.0)) * 3.0 * (1.0 - k)))
	_chain(d, pts)
	_trap(d, gx, gy - 31.0 + 3.0 * maxf(0.0, 1.0 - k / 0.2), 30.0, maxf(0.0, 1.0 - k / 0.16) * 0.75, PI / 2.0)
	d.alpha(1.0)


## The trap in the air: up out of the floor with its jaws flung wide, over once, and down mouth first, its light and its chain
## and stake whipping after it, its shadow under it.
func _leap(d, l: Dictionary) -> void:
	var from: Vector2 = l["from"]
	var to: Vector2 = l["to"]
	var spot := func(k: float) -> Vector2:
		var w := from.lerp(to, k)
		return Vector2(d.gx(w.x, w.y), d.gy(w.x, w.y) - 4.0 - 26.0 * k - sin(k * PI) * 48.0)
	var k := clampf(float(l["t"]), 0.0, 1.0)
	var g := from.lerp(to, k)
	d.alpha(0.4)
	d.dot(d.gx(g.x, g.y) - 9.0, d.gy(g.x, g.y) - 1.0, Color.BLACK, 18, 4)
	d.alpha(1.0)
	var was: Vector2 = spot.call(maxf(0.0, k - 0.45))
	for i in range(1, 11):
		var q: Vector2 = spot.call(maxf(0.0, k - 0.45) + minf(k, 0.45) * i / 10.0)
		for w in [-1.0, 0.0, 1.0]:
			Fx.pline(d.c, was.x, was.y + w, q.x, q.y + w, Color(d.C[3] if w == 0.0 else d.C[2], 0.6 * i / 10.0))
		was = q
	var pts: Array = []
	for i in range(1, 10):
		var q: Vector2 = spot.call(maxf(0.0, k - i * 0.045))
		pts.append(q + Vector2(cos(i * 0.8 - k * 14.0), sin(i * 1.1 - k * 14.0)) * i * 0.9)
	_chain(d, pts)
	# (over once and down on its mouth: a turn and a half, the way it goes)
	var on := 1.0 if d.gx(to.x, to.y) >= d.gx(from.x, from.y) else -1.0
	var turned: float = smoothstep(0.08, 0.92, k) * 3.0 * PI * on
	_trap(d, was.x, was.y, 26.0, minf(1.0, 0.5 + k * 2.5) * (1.0 if k < 0.85 else 0.85), -PI / 2.0 + turned)
