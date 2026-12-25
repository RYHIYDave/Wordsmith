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
		var c := Color(WATER[0].lerp(Color(fill, 1.0), 0.16), clampf(fill.a * 1.7 + 0.12, 0.0, 0.62))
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
	var n := maxi(20, roundi(la.distance_to(lb) * 13.0))
	if age < 0.7:
		for side in [-1.0, 1.0]:
			for i in n:
				var k := float(i) / n
				# (one sheet, torn: high and low in long waves, holes that open as it rises)
				var crown: float = n1(i * 0.11, seed + side * 3.0)
				var hi: float = 0.35 + 2.1 * crown * crown + 0.22 * n1(i * 0.6, seed + 4.0)
				var vz := sqrt(26.0 * hi)
				var z: float = vz * age - 6.5 * age * age
				if z <= 0.0 or n1(i * 0.31, seed + 8.0 + side) < 0.16 + age * 0.75:
					continue
				var o: Vector2 = off * float(side) * (0.3 + age * (1.5 + 0.7 * crown))
				var q := _P(S, la.x + (lb.x - la.x) * k + o.x, la.y + (lb.y - la.y) * k + o.y)
				var long := roundf(z * clampf(1.1 - age * 1.2, 0.2, 1.0) * UP)
				var top := roundf(q.y - z * UP)
				g.alpha = 0.72
				g.fill = WATER[1]
				g.rect(roundf(q.x), top + long * 0.5, 1, long * 0.5)
				g.alpha = 0.82
				g.fill = WATER[2]
				g.rect(roundf(q.x), top + long * 0.18, 1, long * 0.34)
				g.fill = WATER[4 if crown > 0.5 else 3]
				g.rect(roundf(q.x), top, 1, maxf(1.0, long * 0.18))
				g.alpha = 1.0
				if n1(i * 0.45 + 3.0, seed) > 0.56:
					g.fill = WATER[6 if crown > 0.6 else 5]
					g.rect(roundf(q.x), top, 1, 1 + int(crown * 2.0))
	for i in 44:
		var k := h(seed, i, 21)
		var ang := h(seed, i, 22) * TAU
		var sp := 0.9 + 2.8 * h(seed, i, 23)
		var vz := 3.0 + 6.0 * h(seed, i, 24)
		var z := vz * age - 4.9 * age * age
		if z <= 0.0:
			continue
		var q := _P(S, la.x + (lb.x - la.x) * k + cos(ang) * sp * age, la.y + (lb.y - la.y) * k + sin(ang) * sp * age)
		g.fill = WATER[6 if i % 7 == 0 else (5 if i % 3 == 0 else 3)]
		g.rect(roundf(q.x), roundf(q.y - z * UP), 1, 1 + i % 3)
	g.alpha = 1.0


## A WAVE: one long front of black water, its back sloping away under its own light, its face hollow and curling over, the gold from below standing
## through it where it is thin; torn along the top; a rolling mat of broken water at its foot. `d`: which way its back lies (-1 left).
static func wave(g, crest: PackedVector2Array, foot: PackedVector2Array, back: PackedVector2Array, d: float, s: float, t: float) -> void:
	for i in crest.size() - 1:
		var steps := maxi(1, int(maxf(absf(crest[i + 1].x - crest[i].x), absf(crest[i + 1].y - crest[i].y))))
		for j in steps:
			var f: float = float(j) / steps
			var c := crest[i].lerp(crest[i + 1], f)
			var z := foot[i].lerp(foot[i + 1], f)
			var b := back[i].lerp(back[i + 1], f)
			var u: float = i + f
			var hi := z.y - c.y
			var jag := (n1(u * 0.9 + s * 5.0, 21.0) - 0.4) * 9.0 * clampf(hi / 16.0, 0.0, 1.0)
			var top := Vector2(c.x - d * jag * 0.6, c.y - jag)
			# (its back: long low swells across it, dark, a dull light on each)
			var n := int(absf(b.x - c.x))
			for k in range(0, n, 2):
				var q := float(k) / maxi(1, n)
				var swell := n1(u * 0.35 + q * 2.2, 33.0 + floorf(s * 2.0) * 0.0) * 0.5 + 0.5 * sin(q * 9.0 - s * 7.0 + n1(u * 0.4, 5.0) * 5.0)
				g.alpha = 0.92 * (1.0 - q * q)
				g.fill = WATER[4 if swell > 0.86 else (3 if swell > 0.5 else (2 if swell > 0.1 else 1))]
				var y := lerpf(top.y, b.y, pow(q, 0.8))
				g.rect(roundf(c.x + d * k), roundf(y), 2, 2 + roundf((1.0 - q) * 2.0))
			# (its face, from the lip down: thin and lit, then hollow and black, then heaped at the foot)
			g.alpha = 0.95
			var h1 := z.y - top.y
			var cord := n1(u * 0.8 - s * 4.0, 9.0)
			for q in [[0.0, 0.18, 5], [0.18, 0.4, 4], [0.4, 0.74, 2], [0.74, 1.0, 3]]:
				var bend := sin(float(q[0]) * PI) * h1 * 0.22 * d
				var tone: int = q[2]
				if cord > 0.62 and tone < 5:
					tone += 1
				elif cord < 0.3:
					tone = maxi(0, tone - 1)
				g.fill = WATER[tone]
				g.rect(roundf(top.x + (z.x - top.x) * float(q[0]) + bend), roundf(top.y + h1 * float(q[0])), 1, ceilf(h1 * (float(q[1]) - float(q[0]))))
			# (the torn lip: light in lengths, water flung off it)
			g.alpha = 1.0
			if n1(u * 0.7 + s * 6.0, 13.0) > 0.34:
				g.fill = WATER[7 if cord > 0.6 else 6]
				g.rect(roundf(top.x), roundf(top.y), 1, 1 + int(cord * 2.0))
			if h(i * 7 + j, floorf(t * 15.0), 31) < 0.05:
				g.fill = WATER[5]
				g.rect(roundf(top.x + d * 8.0 * h(i, j, floorf(t * 15.0))), roundf(top.y - 2.0 - 12.0 * h(i, j, 32)), 1, 2)
			# (the mat at its foot)
			var m := n1(u * 0.5 - s * 9.0, 41.0)
			var out := 3.0 + 9.0 * m
			g.fill = WATER[2 if m < 0.5 else 3]
			g.rect(roundf(z.x - (out if d > 0.0 else 0.0)), roundf(z.y - 2.0 - 2.0 * m), roundf(out), 2 + int(2.0 * m))
			if m > 0.62 and j % 2 == 0:
				g.fill = WATER[5]
				g.rect(roundf(z.x - d * out), roundf(z.y - 2.0 * m), 2, 1)
	g.alpha = 1.0


## HIS GAZE: blades of fire side by side from his eye to the stone and along it, dark between them, torn at its sides, running out from him.
static func beam(g, S: Vector2, eye: Vector2, land: Vector2, far: Vector2, across: Vector2, gut: float, t: float) -> void:
	const FIRE := [Color("#6e1022"), Color("#c02a20"), Color("#f0701c"), Color("#ffae34"), Color("#ffe27a"), Color("#fffdf0")]
	var half: float = F.GAZE["width"] / 2.0
	var a := _P(S, land.x, land.y)
	var a_side := _P(S, land.x + across.x * half, land.y + across.y * half) - a
	var f := _P(S, far.x, far.y)
	var side2 := Vector2(maxf(9.0, absf(a_side.x)), 0.0)
	for part in 2:
		var p0 := eye if part == 0 else a
		var p1 := a if part == 0 else f
		var s0 := Vector2(8.0, 0.0) if part == 0 else a_side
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
