## THE MELD FORGED BEFORE ONE'S EYES (the owner, 25 December, of the end boss: “a little more to show the melds coming together in his attack”), behind WSBOSS_ANEW: his word springs up on his open hand; his shade closes its
## fist on the second, high over them both, and brings it down on his like a smith's hammer, three times, faster each time; at each blow the two drive further into one another, splinters of both fly, a ring of light runs over
## the floor in both colours, pieces of the one stick in the other; at the third they are ONE: the meld's own sign, half in the one colour, half in the other, which turns once over his staff's head while the hall goes dark about
## it; he swings the staff round, slams it down, and what the meld makes bursts out of that sign and runs from there to where it breaks out. All ten go through this same forge, each in its own two colours.
## The figures: src/art/wsboss_anew_moves.ts MELD_N, wsboss_shade.ts; the times: ws_anew_rules.gd MELD. Drawn by ws_anew_paint.gd (`made`, `made_air`, `floor_`, `born`, `born_air`, `apart`).
extends RefCounted

const K := preload("res://scripts/act3/ws_anew_kit.gd")
const AF := preload("res://scripts/act3/ws_anew_floor.gd")
## (how far over his open hand the middle of his word is, how far its own word's from its fist, and how far off his it still stands as each blow lands: wsboss_shade.ts the same)
const WORD_UP := 27.0
const FIST_TO := 30.0
const DRIVEN := [30.0, 17.0, 0.0]
## How large: his word (a third larger than it was), his shade's, and the two made one.
const HIS_BIG := 1.33
const ITS_BIG := 1.06
const ONE_BIG := 1.85
## How much of each word is the other's after so many blows.
const STUCK := [0.0, 0.24, 0.46, 0.46]
const UP := {"hailstorm": true, "thunder": true, "avalanche": true}


## (what is drawn as pieces comes a picture later than the figures and the signs: it is drawn for the moment those show)
static var _t := -9.0


static func P_():
	return load("res://scripts/act3/ws_anew_paint.gd")


static func T() -> Dictionary:
	return load("res://scripts/act3/ws_anew_rules.gd").MELD


static func c01(v: float) -> float:
	return clampf(v, 0.0, 1.0)


## Whose word is which: Power is held by the shade, whoever's it is written as (a hammer is for the one who can lift it).
static func words(id: String) -> Array:
	var L: Array = load("res://scripts/act3/wsboss.gd").D()["melds"][id]["words"]
	return [str(L[1]), "power"] if str(L[0]) == "power" else [str(L[0]), str(L[1])]


static func pic(pre: String, w: String) -> String:
	return pre + ("flame" if w == "fire" else w)


static func heavy(id: String) -> bool:
	return words(id)[1] == "power"


static func list_of(m) -> String:
	return "meldhigh" if int(m.h2.a1.get("high", 0)) != 0 else "hailstorm"


## The second of the picture that is shown (thirty a second), so that what they hold goes with their hands.
static func shown(t: float) -> float:
	return floorf(t * 30.0 + 0.001) / 30.0


## How many blows have fallen, and how long ago the last.
static func blows(t: float) -> Array:
	var n := 0
	var since := 99.0
	for h in T()["hits"]:
		if t >= float(h):
			n += 1
			since = t - float(h)
	return [n, since]


## Where the middle of his word is (canvas).
static func his(m, t: float) -> Vector2:
	return P_().hand(m, list_of(m), shown(t)) + Vector2(0, -WORD_UP)


## Where the middle of his shade's word is: beyond its fist, on the line of its arm; as a blow lands, on his.
static func its(m, t: float) -> Vector2:
	var f: Vector2 = P_().shade_hand(m, shown(t))
	var s: Vector2 = P_().shade_hand(m, shown(t), false, true)
	var q := f + (f - s).normalized() * FIST_TO
	var i := 0
	for h in T()["hits"]:
		var u := shown(t) - float(h)
		if u > -0.05 and u < 0.075:
			q = q.lerp(his(m, float(h)) + Vector2(0, -DRIVEN[i] + 6.0 * c01(u / 0.07)), 0.55 if u < -0.01 else 1.0)
		i += 1
	return q


## Where what they made hangs: from his hand up over his staff's head, and with it as he swings it.
static func one(m, t: float) -> Vector2:
	var M := T()
	var list := list_of(m)
	var c: Vector2 = K.at(m.world) + Vector2(0, -62.0)
	var r: Vector2 = P_().stone(m, list, minf(t, float(M["slam"])))
	var over := (r - c).normalized()
	var q := r + over * lerpf(60.0, 26.0, smoothstep(float(M["swing"][1]) - 0.03, float(M["slam"]), t))
	return his(m, float(M["one"])).lerp(q, smoothstep(float(M["one"]) + 0.03, float(M["one"]) + 0.24, t))


## One sign, only those of its splinters whose number lies between `lo` and `hi`; `heat` how white.
static func shards(S, name: String, i: int, q: Vector2, dy: float, k: Vector2, lo: float, hi: float, heat := 0.0, layer := 0) -> void:
	if hi <= lo:
		return
	var s = S.thing(name, i, q, dy, 1.0, 1.0, 1.0, layer)
	if s == null:
		return
	s.material = K.B.mat("shard")
	s.modulate = Color(lo, hi, clampf(heat, 0.0, 1.0), 1.0)
	_sized(s, name, i, q, dy, k, layer)


## (`thing` sizes both ways alike: a sign struck is flat for a blink)
static func _sized(s, name: String, i: int, q: Vector2, dy: float, k: Vector2, layer: int) -> void:
	var a: Array = K.B.pic(name, i)
	s.scale = k
	s.offset = Vector2(-float(a[4]), ((roundf(q.y) - dy) / k.y if layer == 0 else 0.0) - float(a[5]))


## A ring of light that runs over the floor.
static func hoop(S, o: Vector2, r: float, w: String, a: float) -> void:
	if a > 0.02 and r > 4.0:
		S.patch("hoop", o, Vector2(r, r * 0.5), Color(K.LIGHT[w], a))


## What they made: its own sign, half in the one colour, half in the other, burning. `kx`, `ky` its size either way; `heat` how white.
static func _the_one(S, id: String, tick: int, q: Vector2, k: Vector2, heat: float, a := 1.0) -> void:
	var W := words(id)
	var s = S.thing("m_" + id, tick % 3, q, 0.0, a, 1.0, 1.0, 2)
	if s == null:
		return
	_sized(s, "m_" + id, tick % 3, q, 0.0, k, 2)
	var mat: ShaderMaterial = K.B.mat("forged")
	s.material = mat
	mat.set_shader_parameter("mid", q)
	mat.set_shader_parameter("heat", heat)
	mat.set_shader_parameter("la", PackedColorArray(K.OF[W[0]]))
	mat.set_shader_parameter("lb", PackedColorArray(K.OF[W[1]]))


## AMONG THE FIGURES, up to the slam.
static func made(P, S, m, t: float, o: Vector2) -> void:
	var id: String = m.h2.meld_of()
	if id == "":
		return
	_t = t
	var M := T()
	var W := words(id)
	var b := blows(t)
	var n: int = b[0]
	var since: float = b[1]
	var dy := o.y + 46.0
	var burn := 12 + floori(P._clock * 12.0) % 4
	var great := 1.3 if heavy(id) and n == 3 else 1.0
	# (each blow: white where they meet, both colours over everybody, for a blink)
	if n > 0 and since < 0.17:
		var hit: Vector2 = his(m, float(M["hits"][n - 1])) + Vector2(0, -DRIVEN[n - 1] * 0.5)
		var k := pow(1.0 - since / 0.17, 1.6) * float(M["force"][n - 1])
		S.patch("light", hit, Vector2(150, 120) * (0.7 + 0.5 * n / 3.0), Color(K.LIGHT[W[0]], 0.26 * k), 2)
		S.patch("light", hit + Vector2(0, -18), Vector2(120, 110) * (0.7 + 0.5 * n / 3.0), Color(K.LIGHT[W[1]], 0.26 * k), 2)
		S.patch("light", hit, Vector2(46, 26) * (0.8 + 0.4 * n / 3.0), Color(1.0, 0.97, 0.9, 0.4 * k), 2)
		S.light(o + Vector2(-30, 0), 400.0 * great, W[0], 0.3 * k)
		S.light(o + Vector2(30, 0), 330.0 * great, W[1], 0.3 * k)
	if t < float(M["one"]):
		var a := his(m, t)
		var u := (t - float(M["write"][0])) / (float(M["write"][1]) - float(M["write"][0]))
		var hurt := c01(1.0 - (t - float(m.h2.act.get("struckAt", -9.0))) / 0.18)
		var flat := exp(-since * 13.0) if n > 0 else 0.0
		var mixed: float = STUCK[n]
		if u > 0.0:
			# (sprung up out of his palm: a little too large, then as large as it is)
			var big := HIS_BIG * (smoothstep(0.0, 0.5, u) * 1.28 - 0.28 * smoothstep(0.5, 1.0, u)) * (1.0 + 0.25 * hurt)
			var q := a + Vector2(0, 26.0 * (1.0 - smoothstep(0.0, 0.55, u)))
			var k := Vector2(big * (1.0 + 0.34 * flat), big * (1.0 - 0.36 * flat))
			S.patch("light", q, Vector2(104, 92), Color(K.LIGHT[W[0]], 0.5 * c01(u * 2.0)), 2)
			S.light(o + Vector2((a - o).x, 0), 230.0, W[0], (0.95 if u < 1.0 else 0.7) * c01(u * 2.0) + 0.4 * hurt)
			var i := clampi(floori(u * 26.0), 3, 11) if u < 0.42 else burn
			shards(S, pic("r_", W[0]), i, q, dy, k, mixed * 0.3, 1.0, maxf(maxf(0.8 * (1.0 - u), 0.45 * flat), 0.7 * hurt))
			# (what of the other sticks in it)
			shards(S, pic("q_", W[1]), burn, q + Vector2(3.0, -5.0), dy + 0.5, k * 0.82, 0.0, mixed, 0.45 * flat)
		var v := (t - float(M["its"][0])) / (float(M["its"][1]) - float(M["its"][0]))
		if v > 0.0:
			var s := its(m, t)
			# (its fist closes on it: pressed small, then out again)
			var grip := sin(PI * c01((v - 0.5) / 0.4))
			var big := ITS_BIG * (0.55 + 0.45 * smoothstep(0.0, 0.45, v)) * (1.0 - 0.2 * grip)
			var fk := Vector2(big * (1.0 + 0.3 * flat), big * (1.0 - 0.34 * flat))
			var i := clampi(floori(v / 0.45 * 12.0), 0, 11) if v < 0.45 else burn
			S.patch("light", s, Vector2(128, 112), Color(K.LIGHT[W[1]], 0.5 * c01(v * 2.0) + 0.3 * grip), 2)
			S.light(o + Vector2((s - o).x * 0.8, 14), 250.0, W[1], 0.75 * c01(v * 2.0))
			shards(S, pic("q_", W[1]), i, s, dy + 1.0, fk, mixed * 0.25, 1.0, maxf(0.45 * flat, 0.6 * grip))
			shards(S, pic("r_", W[0]), burn, s + Vector2(-2.0, 7.0), dy + 1.5, fk * 1.3, 0.0, mixed * 0.8, 0.45 * flat)
		return
	if t >= float(M["slam"]):
		return
	# THEY ARE ONE: white from the blow, it rises, grows, turns once over his staff's head. The hall goes dark about it
	var u1 := t - float(M["one"])
	var q1 := one(m, t)
	var dark := 0.5 * smoothstep(0.05, 0.2, u1)
	S.shade_all(o, dark)
	var breath := 1.0 + 0.05 * sin(P._clock * 23.0)
	var side := Vector2(46, 0)
	S.patch("light", q1 - side, Vector2(190, 200) * breath, Color(K.LIGHT[W[0]], 0.62), 2)
	S.patch("light", q1 + side, Vector2(190, 200) * breath, Color(K.LIGHT[W[1]], 0.62), 2)
	S.patch("light", q1, Vector2(74, 74) * breath, Color(1.0, 0.95, 0.88, 0.45 + 0.25 * exp(-u1 * 9.0)), 2)
	S.light(o + Vector2(-40, 0), 300.0, W[0], 0.5)
	S.light(o + Vector2(40, 0), 260.0, W[1], 0.5)
	var turn := TAU * smoothstep(0.1, float(M["swing"][0]) - float(M["one"]) + 0.02, u1)
	var kx := cos(turn)
	var k1 := lerpf(1.15, ONE_BIG, smoothstep(0.03, 0.24, u1)) * (1.0 + 0.3 * exp(-u1 * 10.0))
	_the_one(S, id, floori(P._clock * 14.0), q1, Vector2(k1 * (signf(kx) if kx != 0.0 else 1.0) * maxf(0.16, absf(kx)), k1), 0.8 * exp(-u1 * 11.0))


## BEFORE EVERYTHING, up to the slam: sparks and splinters of both, the way its word came down, what runs to the one, the way it was swung.
static func made_air(P, g, m, t: float, o: Vector2, tk: int) -> void:
	var id: String = m.h2.meld_of()
	if id == "":
		return
	if absf(t - _t) < 0.12:
		t = _t
	var M := T()
	var W := words(id)
	var ca: Array = K.OF[W[0]]
	var cb: Array = K.OF[W[1]]
	# (as each word comes)
	g.sparks(his(m, 0.12), (t - float(M["write"][0])) / 0.4, 22, 84.0, ca, 3.0, 1.1, -PI / 2.0, 1.1)
	g.sparks(its(m, 0.5), (t - float(M["its"][0]) - 0.17) / 0.35, 24, 96.0, cb, 7.0)
	if t < float(M["one"]):
		for z in [[W[0], his(m, t), float(M["write"][0]), 1.0], [W[1], its(m, t), float(M["its"][0]) + 0.1, 1.3]]:
			if t > float(z[2]):
				var f := t * 2.2 + float(z[3])
				g.sparks(z[1], fposmod(f, 1.0), 9, 50.0 * float(z[3]), K.OF[z[0]], floorf(f))
				if z[0] == "lightning":
					for i in 2:
						var a := i * PI + tk * 0.9
						g.bolt(z[1] + Vector2.from_angle(a) * 26.0 * float(z[3]), z[1] + Vector2.from_angle(a + 1.0) * 28.0 * float(z[3]), 2.0, tk * 7 + i, 0, 1.0, K.BOLT, 0.4)
	var i := 0
	for h in M["hits"]:
		var e := t - float(h)
		var at: Vector2 = his(m, float(h)) + Vector2(0, -float(DRIVEN[i]) * 0.5)
		# (the way it came down: a torn sheet of its own colour, gone a tenth of a second after)
		if e > -0.07 and e < 0.12 and (i == 0 or t > float(M["hits"][i - 1]) + 0.05):
			var tips := PackedVector2Array()
			var roots := PackedVector2Array()
			var from := its(m, float(h) - 0.0667)
			var to := its(m, minf(t, float(h)))
			# (over its shoulder, not straight across; as wide as the word itself, and from where the word is now back up)
			var by := from.lerp(to, 0.4) + Vector2((to.x - from.x) * 0.45, -(to.y - from.y) * 0.22)
			if from.distance_to(to) > 20.0:
				for j in 27:
					var v := 0.93 - 0.93 * j / 26.0
					var q := from.lerp(by, v).lerp(by.lerp(to, v), v)
					var d := (from.lerp(by, minf(1.0, v + 0.05)).lerp(by.lerp(to, minf(1.0, v + 0.05)), minf(1.0, v + 0.05)) - from.lerp(by, v - 0.05).lerp(by.lerp(to, v - 0.05), v - 0.05)).normalized().orthogonal()
					var wide := lerpf(8.0, 27.0, v)
					tips.append(q - d * wide)
					roots.append(q + d * wide)
			if tips.size() > 2:
				g.sheet(tips, roots, cb, floorf(t * 30.0), c01((0.12 - e) / 0.08))
		if e > 0.0 and e < 0.7:
			var f := float(M["force"][i]) * (1.25 if i == 2 and heavy(id) else 1.0)
			g.sparks(at, 0.1 + e / 0.55, roundi(26 * f), 270.0 * f, ca, 11.0 + i, 0.75)
			g.sparks(at, 0.1 + e / 0.64, roundi(26 * f), 310.0 * f, cb, 21.0 + i, 0.75)
			g.chips(at + Vector2(0, 20), e / 0.6, roundi(12 * f), 170.0 * f, 60.0, 31.0 + i, [ca[1], ca[2], ca[3], ca[3], ca[4]])
			g.chips(at + Vector2(0, 20), e / 0.66, roundi(12 * f), 190.0 * f, 66.0, 41.0 + i, [cb[1], cb[2], cb[3], cb[3], cb[4]])
		i += 1
	var u := t - float(M["one"])
	if u > 0.1 and t < float(M["swing"][0]) + 0.02:
		# (all light runs to it)
		var q := one(m, t)
		for z in 3:
			var v := fposmod(u * 3.2 + z / 3.0, 1.0)
			g.sparks(q, clampf(1.0 - v, 0.02, 0.98), 13, 150.0, ca if z % 2 else cb, floorf(u * 3.2 + z / 3.0) * 5.0 + z)
	if t > float(M["swing"][0]) + 0.05 and t < float(M["slam"]) + 0.14:
		# (the way he swung it: the one colour within, the other without)
		var c: Vector2 = K.at(m.world) + Vector2(0, -62.0)
		for z in [[0.5, 1.02, ca], [1.0, 1.45, cb]]:
			var tips := PackedVector2Array()
			var roots := PackedVector2Array()
			for j in 50:
				var tt := minf(t, float(M["slam"])) - j * 0.003
				if tt < float(M["swing"][1]) - 0.03:
					break
				var a: Vector2 = P_().stone(m, list_of(m), tt) - c
				tips.append(c + a * float(z[1]))
				roots.append(c + a * float(z[0]))
			if tips.size() > 2:
				g.sheet(tips, roots, z[2], floorf(t * 30.0), c01((float(M["slam"]) + 0.14 - t) / 0.1))


## THE FLOOR UNDER THE FORGE: the stones jolt at each blow, a short ring runs out over them in each of the two colours.
static func floor_(P, S, m, t: float) -> void:
	var id: String = m.h2.meld_of()
	if id == "":
		return
	var M := T()
	var W := words(id)
	var at: Vector2 = K.at(m.world)
	var i := 0
	for h in M["hits"]:
		var e := t - float(h)
		var f := float(M["force"][i]) * (1.25 if i == 2 and heavy(id) else 1.0)
		if e >= 0.0 and e < 0.42:
			var far := 70.0 + 95.0 * f
			var v := 1.0 - pow(1.0 - e / 0.42, 2.2)
			if S != null:
				hoop(S, at, 24.0 + far * v, W[0], 1.1 * (1.0 - e / 0.42))
				hoop(S, at, 10.0 + far * 0.78 * v, W[1], 1.0 * (1.0 - e / 0.42))
			else:
				AF.wave(m.world, 0.4 + 2.6 * f * v, 0.62 * f * (1.0 - e / 0.42))
		i += 1


# --- WHAT THE MELD MAKES COMES OUT OF THAT SIGN: from where his staff struck, seen by the meld's own mark (`t` seconds since the slam) ---

## Where on the floor it struck.
static func struck_at(p: Dictionary) -> Vector2:
	if not p.has("forge"):
		var m = p.get("src")
		if m != null and is_instance_valid(m) and m.h2 != null:
			p["forge"] = P_().stone(m, list_of(m), float(T()["slam"])) + Vector2(0, -4)
		else:
			p["forge"] = K.at(Vector2(p["x"], p["y"]))
	return p["forge"]


## Where it runs to: the places it breaks out at first; else up into the clouds; else out over the floor all round.
static func ways(p: Dictionary, id: String) -> Array:
	if p.has("ways"):
		return p["ways"]
	var out: Array = []
	var g := struck_at(p)
	if UP.has(id):
		for i in 7:
			out.append([g + Vector2((i - 3) * 58.0 + 30.0 * (K.B.hh(i, 3.0) - 0.5), -430.0 - 60.0 * K.B.hh(i, 4.0)), 0.3 + 0.12 * K.B.hh(i, 5.0), 0.0])
	else:
		var L: Array = (p.get("lay", {}).get("spots", []) as Array).duplicate()
		L.sort_custom(func(a, b): return float(a["t"]) < float(b["t"]))
		for s in L.slice(0, 9):
			out.append([K.at(Vector2(s["x"], s["y"])), clampf(float(s["t"]), 0.16, 0.42), 26.0])
		if out.is_empty():
			for i in 9:
				var w := Vector2(12, 12) + Vector2.from_angle(TAU * (i + 0.5 * K.B.hh(i, 6.0)) / 9.0) * 6.8
				out.append([K.at(w), 0.34 + 0.1 * K.B.hh(i, 7.0), 14.0])
	p["ways"] = out
	return out


static func born(P, S, p: Dictionary, id: String, t: float) -> void:
	if t > 0.75:
		return
	var W := words(id)
	var g := struck_at(p)
	var k := c01(1.0 - t / 0.6)
	S.light(g + Vector2(-34, 0), 400.0, W[0], 0.6 * k)
	S.light(g + Vector2(34, 0), 330.0, W[1], 0.6 * k)
	hoop(S, g, 30.0 + 250.0 * (1.0 - pow(1.0 - c01(t / 0.5), 2.0)), W[0], 1.3 * c01(1.0 - t / 0.5))
	hoop(S, g, 16.0 + 190.0 * (1.0 - pow(1.0 - c01(t / 0.55), 2.0)), W[1], 1.2 * c01(1.0 - t / 0.55))
	if t < 0.2:
		# (beaten flat on the stones, white, and burst)
		var e := t / 0.2
		S.patch("light", g + Vector2(0, -10), Vector2(150, 70) * (0.8 + 0.6 * e), Color(1.0, 0.95, 0.86, 0.45 * (1.0 - e)), 2)
		_the_one(S, id, floori(P._clock * 14.0), g + Vector2(0, -10), Vector2(ONE_BIG * (1.25 + 0.5 * e), ONE_BIG * (0.62 - 0.2 * e)), 0.75 * e * e, c01((1.0 - e) * 2.0))
	for i in 2:
		var kind: String = P_().MAT.get(W[i], "fire")
		if W[i] != "power" and (i == 0 or W[0] != W[1]):
			S.part(kind, ("blast%d" if kind in ["fire", "foul"] else "burst%d") % i, t * 0.95, g + Vector2(-20 + 40 * i, 8), g.y + 8.0 + i, 1.15)


static func born_air(P, g, p: Dictionary, id: String, t: float, tk: int) -> void:
	if t > 0.75:
		return
	var W := words(id)
	var o := struck_at(p)
	g.sparks(o, t / 0.6, 46, 300.0, K.OF[W[0]], 5.0, 0.8)
	g.sparks(o, t / 0.7, 46, 260.0, K.OF[W[1]], 9.0, 0.8)
	var i := 0
	for w in ways(p, id):
		var to: Vector2 = w[0]
		var u := t / float(w[1])
		var cols: Array = K.OF[W[i % 2]]
		if u < 1.0:
			var e := 1.0 - pow(1.0 - u, 1.5)
			var up := func(v: float) -> Vector2: return o.lerp(to, v) + Vector2(0, -4.0 * float(w[2]) * v * (1.0 - v))
			var q: Vector2 = up.call(e)
			var way: Vector2 = (up.call(maxf(0.0, e - 0.06)) - q).normalized()
			# (a thin torn streak, what flies off it falling behind)
			for z in 3:
				var off := way.orthogonal() * (z - 1) * 5.0
				g.line(q + off + way * (46.0 + 26.0 * K.B.hh(i, z + tk * 1.0)), q + off * 0.4, 0.6, [2.0, 3.6, 2.0][z], Color(cols[2 if z != 1 else 3], 0.85))
			g.line(q + way * 26.0, q - way * 3.0, 1.0, 2.2, cols[4])
			for z in 9:
				var v := e - 0.05 - 0.5 * K.B.hh(i, z + 11.0)
				if v > 0.0:
					var b: Vector2 = up.call(v)
					var d := Vector2((K.B.hh(i + z, 12.0) - 0.5) * 22.0, 26.0 * (e - v) - 8.0 * K.B.hh(z, i + 13.0))
					g.line(b + d, b + d + way * (3.0 + 5.0 * K.B.hh(z, 14.0)), 1.0, 2.4, Color(cols[2 + z % 3], c01(1.4 - 2.4 * (e - v))))
		else:
			g.sparks(to, (t - float(w[1])) / 0.3, 12, 62.0, cols, 3.0 + i)
		i += 1


## STRUCK OUT OF HIS HANDS: the half-forged thing flies apart, the splinters of both signs, each its own way, from `q` (canvas).
static func apart(S, id: String, q: Vector2, dy: float, t: float) -> void:
	if t > 0.8:
		return
	var W := words(id)
	for i in 14:
		var w: int = i % 2
		var c := i / 2
		var way := Vector2.from_angle(TAU * (i + 0.6 * K.B.hh(i, 2.0)) / 14.0)
		var far := 95.0 + 110.0 * K.B.hh(i, 3.0)
		var e := 1.0 - pow(1.0 - t / 0.8, 2.0)
		var at := q + Vector2(way.x, way.y * 0.7) * far * e + Vector2(0, 130.0 * t * t)
		if t > 0.55 and i % 3 == int(t * 30.0) % 3:
			continue
		shards(S, pic("r_" if w == 0 else "q_", W[w]), 13, at, dy, Vector2.ONE * (HIS_BIG if w == 0 else ITS_BIG), c / 7.0, (c + 1) / 7.0, 0.9 * (1.0 - t / 0.35))


# --- ONE WORD, ON THE BOAR: struck once out of the saddle's iron ---

## When the staff's foot strikes the iron (seconds into the word's move: src/art/wsboss_anew_moves.ts RAP).
const RAP := 0.2


## Where: the horn of his saddle, before him.
static func iron(m) -> Vector2:
	var AN = load("res://scripts/act3/wsboss_anew.gd")
	return K.at(m.world) + AN.spun(Vector3(14.0, -9.0, 62.0), m)


## His word from the blow till it burns over his hand: true, drawn.
static func sprung(P, S, m, id: String, t: float, q: Vector2, dy: float) -> bool:
	if t < RAP:
		return true
	var u := (t - RAP) / 0.2
	var w: String = P_().WORDS[id]
	var a := iron(m)
	if u < 1.6:
		var k := c01(1.0 - u / 1.6)
		S.patch("light", a, Vector2(92, 74), Color(K.LIGHT[w], 0.9 * k), 2)
		S.patch("light", a, Vector2(34, 26), Color(1.0, 0.96, 0.88, 1.2 * k * k), 2)
		S.light(K.at(m.world), 330.0, w, 0.9 * k)
		hoop(S, K.at(m.world), 40.0 + 90.0 * u, w, 0.9 * k)
	if u >= 1.0:
		return false
	var e := 1.0 - pow(1.0 - u, 2.0)
	var at := a.lerp(q, e) + Vector2(0, -34.0 * 4.0 * e * (1.0 - e) * 0.5)
	var big := 0.45 + 0.85 * smoothstep(0.0, 0.6, u) - 0.3 * smoothstep(0.6, 1.0, u)
	shards(S, "r_" + id, 12 + floori(P._clock * 12.0) % 4, at, dy, Vector2(big, big), 0.0, 1.0, 1.0 - u)
	return true


static func sprung_air(g, m, id: String, t: float) -> void:
	var cols: Array = K.OF[P_().WORDS[id]]
	g.sparks(iron(m), (t - RAP) / 0.45, 34, 150.0, cols, 6.0, 0.9)
	g.chips(iron(m), (t - RAP) / 0.55, 12, 90.0, 40.0, 8.0, [cols[1], cols[2], cols[3], cols[3], cols[4]])
