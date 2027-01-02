## WHAT THE KING OF THE OPEN DUNES MARKS ON THE SAND BEFORE HE STRIKES IT, in the enemy's pink going to gold as the moment comes:
##   sandking:disc    where his tail comes down, and where he himself comes up (a round, `r` tiles)
##   sandking:lane    the way his crusher or his spear goes (`from` to `to` tiles before him, `half` either side)
##   sandking:ring    what his tail sweeps (from `from` to `to` tiles round him: within it, close in under him, is safe)
##   sandking:pit     the bowl moving: rings of sand running in toward the middle, the pull of it (his last phase)
## `lead`: seconds till the blow; the ground fills toward it. Each lies on the ground as the ground lies (the dunes' own height).
## His rules strike (act4/sandking.gd): nothing here harms.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const DARK := Color("#5c3a4a")
const SHADE := Color("#a8764e")
const LIGHT := Color("#ffe9b0")


static func gone(_P, _p: Dictionary) -> void:
	pass


static func step(_P, p: Dictionary, _dt: float) -> bool:
	var src = p.get("src")
	if src == null or not is_instance_valid(src) or src.dead:
		return false
	# (a mark of a move of his goes with the move)
	if p.get("act") != null and (src.h2.act == null or not is_same(src.h2.act, p["act"])):
		return false
	return float(p["t"]) < float(p["dur"])


static func stands(_P, _p: Dictionary) -> void:
	pass


static func air(_P, _c: CanvasItem, _p: Dictionary) -> void:
	pass


static func glow(_P, _c: CanvasItem, _p: Dictionary) -> void:
	pass


static func spots(_P, _p: Dictionary) -> void:
	pass


## A place on the ground, on the screen (the open dunes' height with it, where he is on them).
static func on(P, w: Vector2) -> Vector2:
	var s := Iso.to_screen(w.x, w.y)
	if P.map != null and P.map.has_method("lift_at"):
		s.y -= P.map.lift_at(w.x, w.y)
	return s


static func draw(P, p: Dictionary) -> void:
	var k := clampf(float(p["t"]) / maxf(0.05, float(p.get("lead", 1.0))), 0.0, 1.0)
	var c := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	match str(p["a1"]):
		"sandking:disc":
			var r := float(p["r"])
			_boil(P, p, c - Vector2(r, r), c + Vector2(r, r), 0.44, func(w: Vector2) -> float: return minf(1.0, k * 1.5) if w.distance_to(c) < r else 0.0)
		"sandking:lane":
			# (it runs from him to where the blow ends)
			var side := Vector2(-f.y, f.x)
			var from := float(p["from"])
			var to := float(p["to"])
			var half := float(p["half"])
			var a := c + f * from
			var b := c + f * to
			var out := Vector2(half, half)
			_boil(P, p, a.min(b) - out, a.max(b) + out, 0.46, func(w: Vector2) -> float:
				var v := w - c
				var along := v.dot(f)
				if absf(v.dot(side)) > half or along < from or along > to:
					return 0.0
				return clampf((k * 1.5 - (along - from) / (to - from)) * 3.0, 0.12, 1.0))
		"sandking:ring":
			# (close in is safe: there the sand lies still)
			var r0 := float(p["from"])
			var r1 := float(p["to"])
			_boil(P, p, c - Vector2(r1, r1), c + Vector2(r1, r1), 0.85, func(w: Vector2) -> float:
				var d := w.distance_to(c)
				return 0.0 if d < r0 or d > r1 else clampf(k * 1.6, 0.15, 1.0))
		"sandking:pit":
			var fade := minf(1.0, float(p["t"]) / 0.4) * minf(1.0, maxf(0.0, float(p["dur"]) - float(p["t"])) / 0.4)
			var reach := float(p["r"])
			for i in 7:
				# (rings of it running in and down, faster as they near the middle)
				var u := fposmod(float(i) / 7.0 - float(p["t"]) * 0.45, 1.0)
				var r := reach * pow(u, 0.75)
				if r < 0.3:
					continue
				var pts := _round(P, c, r, 56, 0.05 * reach * u, float(i))
				pts.append(pts[0])
				P.draw_polyline(pts, Color(Color("#8c5f68"), 0.75 * fade * (1.0 - u * 0.5)), 6.0)
				for q in pts.size():
					pts[q].y -= 5.0
				P.draw_polyline(pts, Color(Color("#f0cc8c"), 0.8 * fade * (1.0 - u * 0.5)), 4.0)


static func _round(P, c: Vector2, r: float, n := 40, wob := 0.0, seed := 0.0) -> PackedVector2Array:
	var out := PackedVector2Array()
	for i in n:
		var a := TAU * i / n
		out.append(on(P, c + Vector2.from_angle(a) * (r + wob * sin(a * 5.0 + seed * 2.1))))
	return out


## THE SAND ITSELF SAYS WHERE HE STRIKES, never a shape drawn on it (the owner's rule for every boss's fight): it sinks dark in torn patches and hops up in
## clods, higher and quicker till the blow is there. `how`: how much of it at a place of the ground, 0 none; `step`, tiles from one clod to the next.
static func _boil(P, p: Dictionary, lo: Vector2, hi: Vector2, step: float, how: Callable) -> void:
	var t := float(p["t"])
	var near: Vector2 = P.hero.world if P.hero != null else (lo + hi) / 2.0
	var big := clampf(step / 0.46, 1.0, 1.6)
	var hops: Array = []
	for iy in range(floori(lo.y / step), ceili(hi.y / step) + 1):
		for ix in range(floori(lo.x / step), ceili(hi.x / step) + 1):
			var h := absi(hash(Vector2i(ix, iy)))
			var w := Vector2(ix + 0.5 + (h % 97) / 97.0 * 0.8 - 0.4, iy + 0.5 + (h / 97 % 89) / 89.0 * 0.8 - 0.4) * step
			if absf(w.x - near.x) + absf(w.y - near.y) > 30.0:
				continue
			var k: float = how.call(w)
			if k <= 0.0:
				continue
			var q := (on(P, w) / 2.0).round() * 2.0
			var wide := roundf((9.0 + h % 9) * big * (0.5 + 0.5 * k)) * 2.0
			P.draw_rect(Rect2(q.x - wide / 2.0, q.y - 4.0, wide, 8.0), Color(DARK, 0.5 * k))
			P.draw_rect(Rect2(q.x - wide / 2.0 + 6.0, q.y - 8.0, wide - 12.0, 16.0), Color(DARK, 0.5 * k))
			if h % 5 < 3:
				hops.append([q, k, h])
	for o in hops:
		var h: int = o[2]
		var k: float = o[1]
		var q: Vector2 = o[0]
		var up := absf(sin(t * (7.0 + 7.0 * k) + h % 63)) * k * (10.0 + h % 17) * big
		var s := (2.0 + h % 3) * 2.0 * (1.0 if big < 1.3 else 1.5)
		q.y = roundf((q.y - up) / 2.0) * 2.0
		P.draw_rect(Rect2(q.x - s, q.y - s, s * 2.0, s * 1.5), SHADE)
		P.draw_rect(Rect2(q.x - s, q.y - s - 2.0, s * 1.5, s), LIGHT)
