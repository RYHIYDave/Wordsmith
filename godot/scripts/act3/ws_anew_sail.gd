## THE WALLS HIS FIRE STANDS IN: the heroes' own fire, painted at his size (ws_anew_mats.gd "great", tools/ws_great_fire.py), laid along a path over the floor piece by piece, no two beside
## one another alike or of one height; each piece stands among the figures by its own foot. (Sheets of fire made by a shader were flat orange cloth beside the fire the owner said yes to.)
extends RefCounted

const M := preload("res://scripts/act3/ws_anew_mats.gd")
const B := preload("res://scripts/act3/ws_anew_base.gd")
const AF := preload("res://scripts/act3/ws_anew_floor.gd")
const COLS := {"fire": "great", "foul": "greatfoul"}


## A WALL OF FIRE THAT IS LIT ALONG ITS WAY (`pts`, canvas): each piece shoots up when its place is lit (`born`), stands, leans and is torn off its foot; `life` seconds; as `high` as asked, more here,
## less there. False once all of it is gone.
static func burn(S, name: String, pts: PackedVector2Array, born: PackedFloat32Array, t: float, life: float, high: float, lean: Vector2, seed: float, dy := 0.0) -> bool:
	var any := false
	var great := high >= 125.0
	var step := (66.0 if great else 46.0) * (1.0 if high > 70.0 else 0.8)
	var L := 0.0
	var next := step * 0.35
	var k := 0
	for i in range(1, pts.size()):
		L += pts[i].distance_to(pts[i - 1])
		if L < next and not (k == 0 and i == pts.size() - 1):
			continue
		next += step * (0.8 + 0.45 * B.hh(k, seed + 3.0))
		k += 1
		if not AF.inside(pts[i], 7.6):
			continue
		var s := t - born[i]
		var long := life * (0.82 + 0.4 * B.hh(k, seed + 5.0))
		if s < 0.0 or s >= long:
			any = any or s < 0.0
			continue
		any = true
		# (every third stands lower: a wall has gaps and heads, no hem)
		var tall: float = high * [1.0, 0.72, 0.9][k % 3] * (0.88 + 0.3 * B.hh(k, seed + 7.0))
		# (LOW IN THE MIDDLE OF THE FLOOR, HIGH AT ITS EDGES; and low before the hero, who is never lost behind it)
		tall *= room(S, pts[i])
		var big := tall >= 125.0
		var f: Dictionary = M.pics(COLS[name])["pics"]["wall0" if big else "mid0"]
		var o := pts[i] + Vector2(0.0, (B.hh(k, seed + 9.0) - 0.5) * 9.0)
		var size := snappedf(clampf(tall / (195.0 if big else 110.0), 0.4, 1.2), 0.1)
		S.part(COLS[name], ("wall%d" if big else "mid%d") % (int(k + seed) % 3), s, o, o.y + 1.0 + dy, size, 1.0, false, 0, f["at"].size() / 2.0 / long)
	return any


## How high fire may stand at `q`.
static func room(S, q: Vector2) -> float:
	var mid: Vector2 = B.at(Vector2(12, 12))
	var k := 0.6 + 0.5 * smoothstep(0.25, 0.8, Vector2((q.x - mid.x) / 362.0, (q.y - mid.y) / 181.0).length())
	var hero = S.P.hero
	if hero != null and is_instance_valid(hero):
		var h: Vector2 = B.at(hero.world)
		if q.y > h.y - 4.0 and q.y < h.y + 150.0 and absf(q.x - h.x) < 84.0:
			k = minf(k, 0.24 + 0.5 * clampf((q.y - h.y) / 150.0, 0.0, 1.0))
	return k


## The same fire once it lies low and goes on burning: `k` how much of it is left.
static func smoulder(S, name: String, pts: PackedVector2Array, t: float, high: float, k: float, seed: float, dy := 0.0) -> void:
	if k <= 0.02:
		return
	var L := 0.0
	var next := 14.0
	var n := 0
	for i in range(1, pts.size()):
		L += pts[i].distance_to(pts[i - 1])
		if L < next:
			continue
		n += 1
		next += 58.0 + 62.0 * B.hh(n, seed)
		# (it goes out place by place, not all of it thinner)
		if B.hh(n, seed + 2.0) > k * 1.25 or not AF.inside(pts[i], 7.7):
			continue
		var o := pts[i] + Vector2(0.0, (B.hh(n, seed + 4.0) - 0.5) * 12.0)
		S.part(COLS[name], "low%d" % (int(n + seed) % 3), t + 3.0 * B.hh(n, seed + 6.0), o, o.y + dy, snappedf(clampf(high / 46.0 * (0.62 + 0.6 * B.hh(n, seed + 8.0)), 0.5, 1.1), 0.1), 1.0, true)


## (a smooth random run along a line)
static func _n(x: float) -> float:
	var i := floorf(x)
	var f := x - i
	f = f * f * (3.0 - 2.0 * f)
	return lerpf(B.hh(i, 41.0), B.hh(i + 1.0, 41.0), f)


## A path from `a` to `b` (canvas), a point every dozen dots, wandering by `bow`.
static func path(a: Vector2, b: Vector2, bow: float, seed: float) -> PackedVector2Array:
	var n := maxi(3, roundi(a.distance_to(b) / 12.0))
	var side := (b - a).orthogonal().normalized()
	var q := PackedVector2Array()
	for i in n + 1:
		var u := float(i) / n
		q.append(a.lerp(b, u) + side * Vector2(1.0, 0.6) * bow * (sin(PI * u) * (B.hh(seed, 5.0) - 0.5) * 2.0 + 0.5 * (_n(i * 0.7 + seed) - 0.5)))
	return q


## The points of `pts` laid again a dozen dots apart.
static func even(pts: PackedVector2Array) -> PackedVector2Array:
	var q := PackedVector2Array([pts[0]])
	var left := 12.0
	for i in range(1, pts.size()):
		var a := pts[i - 1]
		var d := a.distance_to(pts[i])
		var s := left
		while s <= d:
			q.append(a.lerp(pts[i], s / d))
			s += 12.0
		left = s - d
	return q


## When each point is lit, the fire running from the first at `pace` dots a second, `from` on.
static func lit(pts: PackedVector2Array, from: float, pace: float) -> PackedFloat32Array:
	var r := PackedFloat32Array()
	var L := 0.0
	for i in pts.size():
		if i > 0:
			L += pts[i].distance_to(pts[i - 1])
		r.append(from + L / pace)
	return r
