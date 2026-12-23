## THE DROWNED EYE PAINTED AGAIN (eye_anew.gd EYE_ANEW): what his fight throws about, by the light under the water. Asked by act1/colossus_draw.gd in the
## place of its own; the same places, times and reaches. Water is dark with gold in it where it is thin; foam is broken dots; a warning is his own trade:
## the black water he lies in, welling up through the stone where he will strike, its torn rim going from pink to gold.
extends RefCounted

const F := preload("res://scripts/act1/colossus_fight.gd")
const Iso := preload("res://scripts/iso.gd")
const UP := 19.6

const WATER := [Color("#060a10"), Color("#0b181c"), Color("#143029"), Color("#2c4a32"), Color("#6c6a34"), Color("#bb933c"), Color("#f2cc68"), Color("#fff2bc")]


static func h(a: float, b: float = 0.0, c: float = 0.0) -> float:
	return load("res://scripts/act1/colossus_draw.gd").h(a, b, c)


static func n1(x: float, s: float) -> float:
	return load("res://scripts/act1/colossus_draw.gd").n1(x, s)


static func _P(S: Vector2, u: float, v: float) -> Vector2:
	var w := F.stone_to_world(S, u, v)
	return Iso.to_screen(w.x, w.y) / 2.0


## A WARNING: the stone inside `pts` (tiles) gone wet and black, seeping; its rim torn, beads of light creeping along it, `stroke` their colour.
static func seep(g, S: Vector2, pts: Array, fill: Color, stroke: Color, t: float) -> void:
	var rim := PackedVector2Array()
	var seed := float(roundi((pts[0] as Vector2).x * 7.0 + (pts[0] as Vector2).y * 13.0)) if stroke.a <= 0.0 else 3.0
	var mid := Vector2.ZERO
	for q in pts:
		mid += q / pts.size()
	var k := 0
	for i in pts.size():
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[(i + 1) % pts.size()]
		var n := maxi(1, roundi(a.distance_to(b) / 0.4))
		for j in n:
			var q := a.lerp(b, float(j) / n)
			var out := (q - mid).normalized()
			q += out * (n1(k * 0.7 + t * 0.9, seed) - 0.5) * 0.34
			rim.append(_P(S, q.x, q.y))
			k += 1
	if fill.a > 0.0:
		var c := Color(WATER[0].lerp(Color(fill, 1.0), 0.3), clampf(fill.a * 1.7 + 0.12, 0.0, 0.62))
		g.poly(rim, g.a(c))
	if stroke.a <= 0.0:
		return
	# (its rim: the water's lip, in lengths that come and go, thick here and thin there)
	var m := rim.size()
	for i in m:
		var w := n1(i * 0.55 + t * 1.7, seed + 5.0)
		if w < 0.4:
			continue
		var a := rim[i]
		var b := rim[(i + 1) % m]
		g.fill = stroke if w < 0.72 else stroke.lerp(WATER[7], 0.55)
		var steps := maxi(1, int(a.distance_to(b) / 2.0))
		for j in steps:
			var q := a.lerp(b, float(j) / steps)
			g.rect(roundf(q.x), roundf(q.y), 2.0, 1.0 if w < 0.6 else 2.0)
		if h(i, floorf(t * 5.0), 71) < 0.08:
			g.rect(roundf(a.x), roundf(a.y - 3.0 - 4.0 * fposmod(t * 3.0, 1.0)), 1.0, 2.0)


## A TENTACLE SLAPPED DOWN: the water that lay on the stone thrown up either side of it in torn sheets, light in them where they are thin; then rain.
static func slap(g, S: Vector2, s: Dictionary, age: float) -> void:
	var la: Vector2 = s["line"]["a"]
	var lb: Vector2 = s["line"]["b"]
	var seed: float = s["seed"]
	var along := (lb - la).normalized()
	var off := Vector2(-along.y, along.x)
	var n := maxi(20, roundi(la.distance_to(lb) * 9.0))
	if age < 0.75:
		for side in [-1.0, 1.0]:
			for i in n:
				var k := float(i) / n
				var hi := 0.55 + 1.7 * pow(n1(i * 0.23, seed + side * 3.0), 1.4) + 0.5 * h(seed, i, 41)
				var vz := sqrt(2.0 * 13.0 * hi)
				var z := vz * age - 6.5 * age * age
				if z <= 0.0:
					continue
				var o: Vector2 = off * float(side) * (0.35 + age * (1.6 + 1.2 * h(seed, i, 42)))
				var q := _P(S, la.x + (lb.x - la.x) * k + o.x, la.y + (lb.y - la.y) * k + o.y)
				var tail := z * clampf(1.15 - age * 1.9, 0.12, 1.0)
				var top := roundf(q.y - z * UP)
				var long := roundf(tail * UP)
				if n1(i * 0.5 + age * 3.0, seed + 8.0) > 0.36:
					g.alpha = 0.85
					g.fill = WATER[2 if i % 3 != 0 else 1]
					g.rect(roundf(q.x), top + long * 0.35, 2, long * 0.65)
					g.fill = WATER[3 if h(seed, i, 43) < 0.6 else 4]
					g.rect(roundf(q.x), top + 2, 2, long * 0.35)
				g.alpha = 1.0
				g.fill = WATER[6 if h(seed, i, 44) < 0.35 else 5]
				g.rect(roundf(q.x), top, 2, 2)
	for i in 70:
		var k := h(seed, i, 21)
		var ang := h(seed, i, 22) * TAU
		var sp := 0.9 + 2.8 * h(seed, i, 23)
		var vz := 3.0 + 6.0 * h(seed, i, 24)
		var z := vz * age - 4.9 * age * age
		if z <= 0.0:
			continue
		var q := _P(S, la.x + (lb.x - la.x) * k + cos(ang) * sp * age, la.y + (lb.y - la.y) * k + sin(ang) * sp * age)
		g.fill = WATER[4 + i % 4]
		g.rect(roundf(q.x), roundf(q.y - z * UP), 1 + i % 2, 2 + (2 if i % 5 == 0 else 0))
	g.alpha = 1.0


## A WAVE's skin over its body (the body as it was): no white cap; light standing in the thin of it, the cords of it running down its face, torn at the top.
static func wave_skin(g, crest: PackedVector2Array, foot: PackedVector2Array, d: float, s: float, t: float) -> void:
	for i in crest.size() - 1:
		var a := crest[i]
		var b := crest[i + 1]
		var steps := maxi(1, int(maxf(absf(b.x - a.x), absf(b.y - a.y)) / 2.0))
		for j in steps:
			var f: float = float(j) / steps
			var q := a.lerp(b, f)
			var z := foot[i].lerp(foot[i + 1], f)
			var hi := z.y - q.y
			var c := n1((i + f) * 1.1 - s * 5.0, 9.0)
			# (thin at the top: the gold comes through)
			g.alpha = 0.8
			g.fill = WATER[4]
			g.rect(roundf(q.x), roundf(q.y + 1), 2, roundf(hi * (0.1 + 0.16 * c)))
			if c > 0.52:
				g.fill = WATER[5]
				g.rect(roundf(q.x - d), roundf(q.y + hi * (0.08 + 0.1 * c)), 1, roundf(hi * 0.42 * c))
			if c < 0.3:
				g.fill = WATER[0]
				g.rect(roundf(q.x), roundf(q.y + hi * 0.3), 2, roundf(hi * 0.5))
			g.alpha = 1.0
			var w := n1((i + f) * 1.9 + s * 8.0, 13.0)
			if w > 0.5:
				g.fill = WATER[7 if w > 0.8 else 6]
				g.rect(roundf(q.x + (w - 0.5) * 6.0 * d), roundf(q.y - (w - 0.5) * 9.0), 2, 1 + (1 if w > 0.7 else 0))
			if h(i * 7 + j, floorf(t * 15.0), 31) < 0.12:
				g.fill = WATER[6]
				g.rect(roundf(q.x + d * 7.0 * h(i, j, floorf(t * 15.0))), roundf(q.y - 3.0 - 13.0 * h(i, j, 32)), 1, 2)


## HIS GAZE: blades of fire side by side from his eye to the stone and along it, dark between them, torn at its sides, running out from him.
static func beam(g, S: Vector2, eye: Vector2, land: Vector2, far: Vector2, across: Vector2, gut: float, t: float) -> void:
	const FIRE := [Color("#4a0a36"), Color("#a3145c"), Color("#f03a72"), Color("#ff8a48"), Color("#ffd062"), Color("#fff6cc")]
	var half: float = F.GAZE["width"] / 2.0
	var a := _P(S, land.x, land.y)
	var a_side := _P(S, land.x + across.x * half, land.y + across.y * half) - a
	var f := _P(S, far.x, far.y)
	var side2 := Vector2(maxf(5.0, absf(a_side.x)), 0.0)
	for part in 2:
		var p0 := eye if part == 0 else a
		var p1 := a if part == 0 else f
		var s0 := Vector2(4.0, 0.0) if part == 0 else a_side
		var s1 := side2 if part == 0 else a_side
		var long := p0.distance_to(p1)
		var n := maxi(2, int(long / 9.0))
		for b in 11:
			var o := (b - 5) / 5.0
			var heart := 1.0 - absf(o)
			for i in n:
				var k0 := float(i) / n
				var run := n1(i * 0.8 - t * 22.0 + b * 5.3, 50.0 + b)
				if run < 0.34 - 0.3 * heart:
					continue
				var k1 := float(i + 1) / n
				var sh := o * (1.18 + 0.35 * (n1(i * 1.3 - t * 17.0, b + 80.0) - 0.5))
				var w0 := (s0.lerp(s1, k0)) * sh
				var w1 := (s0.lerp(s1, k1)) * sh
				var c := clampi(int(heart * 4.0 + (run - 0.3) * 3.4), 0, 5)
				if b % 3 == 1 and run < 0.62:
					c = maxi(0, c - 3)
				g.c.draw_line((p0.lerp(p1, k0) + w0).round(), (p0.lerp(p1, k1) + w1).round(), Color(FIRE[c], (0.55 + 0.45 * heart) * gut), 1.0 + 1.6 * run)
	# (where it comes down: torn tongues, no star)
	for i in 16:
		var q := a.lerp(f, h(i, 3) * 1.0)
		var hi := (3.0 + 11.0 * n1(i * 2.1 - t * 11.0, 77.0)) * gut
		g.fill = FIRE[2 + i % 3]
		g.rect(roundf(q.x + (h(i, floorf(t * 20.0), 4) - 0.5) * 12.0), roundf(q.y - hi), 1 + i % 2, roundf(hi * 0.7))
