## THE LIGHT OF A LESSON, one for all of them (potion_lesson.gd, burn_lesson.gd): everything stands still and is dark but the one thing to touch; a cyan ring closes on it
## again and again, a finger comes down on it, and a line stands beside it (each lesson writes its own). Drawn on whatever canvas item is given, in the screen's dots.
## THE CALM WAY, the town lessons' (lesson.gd; the owner, 27 Dec 2026, of the crafting lesson: “The crafting quest is a bit much.”, and his pick, that it is too dark and flashy): half as dark, one
## thin ring resting round the thing, no finger, nothing white (`CALM`, `rest`, `edge`). The potion's lesson, in the middle of a fight, keeps the first way.
extends RefCounted

const S := preload("res://scripts/slate.gd")
## (the dark comes in so fast, seconds; how dark)
const COMES := 0.16
const DARK := Color(0.02, 0.016, 0.1, 0.7)
## (once round of the ring and the finger; the ring from so far out, dots from the middle, to so near the thing's edge; how long it flares at a touch that missed)
const ROUND := 1.25
const FAR := 78.0
const NEAR := 12.0
const FLARE := 0.35
## (the calm way: how dark, and how fast it comes and goes; the ring so far from the thing's edge, breathing so many dots in so many seconds, swelling so many once at a touch that missed;
## what was touched is edged so long)
const CALM := Color(0.02, 0.016, 0.1, 0.35)
const SOFT := 0.3
const RESTS := 14.0
const BREATHES := 2.0
const BREATH := 2.0
const SWELLS := 7.0
const EDGE := 0.3


## How far the ring's round is at `t` seconds, 0 to 1.
static func round_at(t: float) -> float:
	return fmod(t / ROUND, 1.0)


## How plain the ring and the finger are at `q` of the round, `k` of the dark there.
static func plain(q: float, k := 1.0) -> float:
	return k * minf(1.0, q / 0.12) * (1.0 if q < 0.88 else (1.0 - q) / 0.12)


## Dark over `all` but for the `holes`; `k` how dark, 0 to 1. (In rows from edge to edge of them, so that nothing is darkened twice.)
static func dark(ci: CanvasItem, all: Rect2, holes: Array, k: float, of := DARK) -> void:
	if k <= 0.0:
		return
	var c := Color(of, of.a * k)
	var hs: Array = holes.map(func(h): return Rect2((h as Rect2).position.round(), (h as Rect2).size.round()).intersection(all)).filter(func(h): return h.has_area())
	var ys: Array = [all.position.y, all.end.y]
	for h in hs:
		for y in [h.position.y, h.end.y]:
			if not ys.has(y):
				ys.append(y)
	ys.sort()
	for i in ys.size() - 1:
		var x := all.position.x
		var here: Array = hs.filter(func(h): return h.position.y <= ys[i] and h.end.y >= ys[i + 1])
		here.sort_custom(func(a, b): return a.position.x < b.position.x)
		for h in here:
			if h.position.x > x:
				ci.draw_rect(Rect2(x, ys[i], h.position.x - x, ys[i + 1] - ys[i]), c)
			x = maxf(x, h.end.x)
		if x < all.end.x:
			ci.draw_rect(Rect2(x, ys[i], all.end.x - x, ys[i + 1] - ys[i]), c)


## The ring at `q` of its round, closing on the thing at `r`: a circle round a square thing, longer round a long one. (`from`: from no farther out than this, a thing with letters beside it.)
static func ring(ci: CanvasItem, r: Rect2, q: float, k := 1.0, from := INF) -> void:
	var a := plain(q, k)
	if a > 0.0:
		round_it(ci, r, lerpf(minf(from, maxf(FAR - r.size.y / 2.0, 34.0)), NEAR, smoothstep(0.0, 1.0, minf(1.0, q / 0.5))), 5.0, Color(S.CYAN, a))


## (`left`: of FLARE, what is still to come) Touched elsewhere: the ring flares.
static func flare(ci: CanvasItem, r: Rect2, left: float) -> void:
	if left > 0.0:
		var f := left / FLARE
		round_it(ci, r, NEAR + 26.0 * (1.0 - f), 8.0, Color(1, 1, 1, f))


## The calm ring round `r`, `t` seconds after it came (`k` how plain): it breathes; `left` of FLARE after a touch elsewhere it swells once.
static func rest(ci: CanvasItem, r: Rect2, t: float, left := 0.0, k := 1.0) -> void:
	round_it(ci, r, RESTS + BREATHES * sin(t / BREATH * TAU) + SWELLS * sin(clampf(left / FLARE, 0.0, 1.0) * PI), 3.0, Color(S.CYAN, k * smoothstep(0.0, SOFT, t)))


## What was touched, or has come, `t` seconds ago: an edge of the friend's cyan that fades.
static func edge(ci: CanvasItem, r: Rect2, t: float) -> void:
	if t < EDGE:
		var c := Color(S.CYAN, 0.9 * (1.0 - smoothstep(0.0, EDGE, t)))
		var o := r.grow(3.0)
		for q in [Rect2(o.position, Vector2(o.size.x, 3)), Rect2(o.position.x, o.end.y - 3.0, o.size.x, 3), Rect2(o.position.x, o.position.y + 3.0, 3, o.size.y - 6.0), Rect2(o.end.x - 3.0, o.position.y + 3.0, 3, o.size.y - 6.0)]:
			ci.draw_rect(q, c)


## A line of `w` dots round `r`, `out` from it.
static func round_it(ci: CanvasItem, r: Rect2, out: float, w: float, c: Color) -> void:
	var rad := roundf(r.size.y * 0.5 + out)
	var side := maxf(0.0, (r.size.x - r.size.y) / 2.0)
	var mid := r.get_center()
	var ps := PackedVector2Array()
	# (down its right end, along its foot, up its left one)
	for half in 2:
		for i in 37:
			var a := float(i + half * 36) / 72.0 * TAU - PI / 2.0
			ps.append(mid + Vector2(cos(a), sin(a)) * rad + Vector2(side if half == 0 else -side, 0))
	ps.append(ps[0])
	ci.draw_polyline(ps, Color(S.INK, 0.7 * c.a), w + 4.0)
	ci.draw_polyline(ps, c, w)


## The finger at `q` of the round, coming down on the thing at `r` from below (`hud`: hud.gd, whose dots it is made of).
static func finger(ci: CanvasItem, hud, r: Rect2, q: float, k := 1.0) -> void:
	if q <= 0.5:
		return
	var a := plain(q, k)
	var down := smoothstep(0.5, 0.64, q)
	var at := r.get_center() + (Vector2(10, 24) * r.size.y / 46.0 + Vector2(14, 30) * (1.0 - down)).round()
	hud._dots_disc(ci, at, 20.0, Color(S.INK, 0.6 * a * down))
	hud._dots_disc(ci, at, 16.0 if down < 1.0 else 14.0, Color(1, 1, 1, 0.92 * a * down))


## Whether the finger is drawn: he plays with fingers.
static func fingers(main) -> bool:
	return main._touch != null and main._touch.on and not main.pad_live
