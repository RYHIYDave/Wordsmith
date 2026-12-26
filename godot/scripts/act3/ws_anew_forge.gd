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
	# (and onto the stones where the hero is not under it)
	if t > float(M["swing"][1]):
		q = q.lerp(lands(m), smoothstep(float(M["swing"][1]), float(M["slam"]), t))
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
static func _the_one(S, id: String, tick: int, q: Vector2, k: Vector2, heat: float, a := 1.0, layer := 2) -> void:
	var W := words(id)
	var s = S.thing("m_" + id, tick % 3, q, 0.0, a, 1.0, 1.0, layer)
	if s == null:
		return
	_sized(s, "m_" + id, tick % 3, q, 0.0, k, layer)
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
		S.patch("light", hit, Vector2(84, 66) * (0.8 + 0.4 * n / 3.0), Color(K.LIGHT[W[0]], 0.3 * k), 2)
		S.patch("light", hit + Vector2(0, -18), Vector2(76, 62) * (0.8 + 0.4 * n / 3.0), Color(K.LIGHT[W[1]], 0.3 * k), 2)
		S.patch("light", hit, Vector2(46, 26) * (0.8 + 0.4 * n / 3.0), Color(1.0, 0.97, 0.9, 0.3 * k), 2)
		S.light(o + Vector2(-30, 0), 400.0 * great, W[0], 0.3 * k)
		S.light(o + Vector2(30, 0), 330.0 * great, W[1], 0.3 * k)
	if t < float(M["one"]):
		_bands(S, m, id, t)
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
	_bands(S, m, id, t)
	if t >= float(M["slam"]):
		return
	# THEY ARE ONE: white from the blow, it rises, grows, turns once over his staff's head. The hall goes dark about it
	var u1 := t - float(M["one"])
	var q1 := one(m, t)
	var dark := 0.5 * smoothstep(0.05, 0.2, u1)
	# (on the hall behind and under them: he, his shade and the hero stand in the light of the sign)
	S.shade_all(o, dark, Color(0.012, 0.006, 0.03), 1)
	P_()._rimmed(S, q1, 0.55 * smoothstep(0.05, 0.2, u1))
	var breath := 1.0 + 0.05 * sin(P._clock * 23.0)
	var side := Vector2(46, 0)
	# (its light grows as it rises off them: neither he nor his shade is lost in it)
	var aura := 0.12 + 0.5 * smoothstep(0.08, 0.26, u1)
	S.patch("light", q1 - side, Vector2(190, 200) * breath * (0.5 + 0.5 * smoothstep(0.0, 0.24, u1)), Color(K.LIGHT[W[0]], aura), 2)
	S.patch("light", q1 + side, Vector2(190, 200) * breath * (0.5 + 0.5 * smoothstep(0.0, 0.24, u1)), Color(K.LIGHT[W[1]], aura), 2)
	S.patch("light", q1, Vector2(74, 74) * breath, Color(1.0, 0.95, 0.88, 0.3), 2)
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
	_thrown(g, m, id, t)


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


# --- THE WAY A WORD WAS SWUNG: a sheet of its own stuff, as the heroes' are (ws_anew_mats.gd, sheet.gdshader): burnt open as it ages, tongues or splinters at its edge, broken pieces flying off its tail ---

const STUFF := {"fire": ["fire", "sail"], "frost": ["ice", "ice"], "lightning": ["lightning", "volt"], "poison": ["venom", "skin"], "power": ["fire", "power"]}


## `mid` the middle of its way, the newest first; `wide` half its breadth there; `ages` how old each place is (0 now, 1 gone). `n` which of this meld's sheets it is.
static func _sheet(S, n: int, w: String, mid: PackedVector2Array, wide: PackedFloat32Array, ages: PackedFloat32Array, seed: float) -> void:
	var c: Node2D = _leaf(S, n, w)
	var row := K.Mats.row(STUFF[w][1])
	var pts := PackedVector2Array()
	var cols := PackedColorArray()
	var uvs := PackedVector2Array()
	var ids := PackedInt32Array()
	var L := 0.0
	for i in mid.size():
		var d := (mid[mini(i + 1, mid.size() - 1)] - mid[maxi(i - 1, 0)]).normalized().orthogonal()
		if i > 0:
			L += mid[i].distance_to(mid[i - 1])
		# (its map goes past its edge: there its tongues come out)
		pts.append(mid[i] - d * wide[i])
		pts.append(mid[i] + d * wide[i] * 1.8)
		var inner := clampf(ages[i] * 0.55, 0.0, 0.8)
		for v in [0.0, 1.4]:
			cols.append(Color(ages[i], row, 0.0, inner))
			uvs.append(Vector2(L / 190.0 + seed * 0.37, v))
		if i > 0:
			var a := i * 2
			ids.append_array(PackedInt32Array([a - 2, a - 1, a + 1, a - 2, a + 1, a]))
	# (broken off its tail, each going on the way it was swung and falling)
	for i in 22:
		var k := clampi(int(K.B.hh(i, seed + 1.0) * mid.size()), 1, mid.size() - 1)
		var age := ages[k]
		if age < 0.16 or age > 0.98:
			continue
		var on := (mid[k - 1] - mid[k]).normalized()
		var d := on.orthogonal() * (1.0 if K.B.hh(i, seed + 2.0) > 0.35 else -1.0)
		var q := mid[k] + d * wide[k] * (0.4 + 1.5 * age) * (0.5 + K.B.hh(i, seed + 3.0)) + on * 30.0 * age + Vector2(0, 26.0 * age * age)
		var way := on.rotated((K.B.hh(i, seed + 4.0) - 0.5) * 2.4 * (0.3 + age))
		var long := (9.0 + 17.0 * K.B.hh(i, seed + 5.0)) * (1.0 - 0.6 * age)
		var side := way.orthogonal() * long * (0.2 if w in ["frost", "power"] else 0.12)
		var z := pts.size()
		pts.append_array(PackedVector2Array([q + way * long - side, q + way * long + side, q - way * long + side, q - way * long - side]))
		uvs.append_array(PackedVector2Array([Vector2(0, 0), Vector2(0, 1), Vector2(1, 1), Vector2(1, 0)]))
		var tone := Color((1.5 + floorf(4.0 * age)) / 8.0, row, 1.0, 0.0)
		for _j in 4:
			cols.append(tone)
		ids.append_array(PackedInt32Array([z, z + 1, z + 2, z, z + 2, z + 3]))
	c.set_meta("tri", [ids, pts, cols, uvs])
	c.visible = true
	c.queue_redraw()


## (its node, over all, kept by the mark)
static func _leaf(S, n: int, w: String) -> Node2D:
	var L: Array = S.p.get_or_add("leaves", [])
	while L.size() <= n:
		var c := Node2D.new()
		c.draw.connect(func() -> void:
			var q: Array = c.get_meta("tri", [])
			if not q.is_empty() and not (q[0] as PackedInt32Array).is_empty():
				RenderingServer.canvas_item_add_triangle_array(c.get_canvas_item(), q[0], q[1], q[2], q[3]))
		S.homes[2].add_child(c)
		L.append(c)
	L[n].material = K.Mats.mat(STUFF[w][0])
	return L[n]


static func _bands(S, m, id: String, t: float) -> void:
	for c in S.p.get("leaves", []):
		if is_instance_valid(c):
			c.visible = false
	var M := T()
	var W := words(id)
	# (each time its word comes down: over its shoulder, as wide as the word itself)
	var i := 0
	for h in M["hits"]:
		var e := t - float(h)
		if e > -0.05 and e < 0.15 and (i == 0 or t > float(M["hits"][i - 1]) + 0.05):
			var from := its(m, float(h) - 0.0667)
			var to := its(m, minf(t, float(h)))
			var by := from.lerp(to, 0.4) + Vector2((to.x - from.x) * 0.45, -(to.y - from.y) * 0.22)
			if from.distance_to(to) > 20.0:
				var mid := PackedVector2Array()
				var wide := PackedFloat32Array()
				var ages := PackedFloat32Array()
				for j in 29:
					var v := 0.95 - 0.95 * j / 28.0
					mid.append(from.lerp(by, v).lerp(by.lerp(to, v), v))
					wide.append(lerpf(7.0, 22.0, v))
					ages.append(clampf(0.04 + 0.62 * (1.0 - v) + maxf(0.0, e) / 0.15 * 0.75, 0.0, 1.0))
				_sheet(S, 0, W[1], mid, wide, ages, 3.0 + i)
		i += 1


## WHAT TRAILS THE SIGN AS HE SWINGS IT DOWN is made of what it is, no band of anything: torn tongues of flame, needles of ice, forked sparks, shards of force, drops with a tail; each kind on its own side of it, thrown
## outward by the swing, never more than a third of its way long, gone a seventh of a second after the slam.
static func _thrown(g, m, id: String, t: float) -> void:
	var M := T()
	var s0 := float(M["swing"][1]) - 0.02
	var s1 := float(M["slam"])
	if t < s0 or t > s1 + 0.15:
		return
	var W := words(id)
	var c: Vector2 = K.at(m.world) + Vector2(0, -62.0)
	var head := minf(t, s1)
	for i in 190:
		var z := i % 2
		var born := lerpf(s0, s1, (i + 5.0 * K.B.hh(i, 51.0)) / 194.0)
		# (only what left it in the last third of its way)
		if born > head or head - born > 0.021:
			continue
		var at := one(m, born)
		var way := (one(m, born + 0.006) - one(m, born - 0.006)).normalized()
		var out := (at - c).normalized() * (1.0 if z == 1 else -1.0)
		var age := (t - born) / 0.19
		if age >= 1.0:
			continue
		var fly := (way * (0.25 + 0.5 * K.B.hh(i, 52.0)) + out * (0.45 + 0.75 * K.B.hh(i, 53.0))).normalized()
		var q := at + out * (12.0 + 38.0 * K.B.hh(i, 54.0)) - way * 30.0 * K.B.hh(i, 55.0) + fly * (95.0 + 90.0 * K.B.hh(i, 56.0)) * (1.0 - pow(1.0 - age, 2.0)) + Vector2(0, 40.0 * age * age)
		_piece(g, W[z], q, fly, (9.0 + 30.0 * pow(K.B.hh(i, 57.0), 1.7)) * (1.0 - 0.75 * age), age, i)


## One piece of a word's own stuff at `q`, flying along `way`, `r` long; `age` 0 to 1: crisp, in stepped tones.
static func _piece(g, w: String, q: Vector2, way: Vector2, r: float, age: float, i: int) -> void:
	var C: Array = K.OF[w]
	var o := way.orthogonal()
	var hot := 0 if age < 0.35 else 1 if age < 0.7 else 2
	match w:
		"fire":
			# (a tongue: broad at its root, bent, torn to a point; dark, orange, yellow)
			var bend := o * r * 0.35 * (1.0 if i % 4 < 2 else -1.0)
			for z in [[1.0, C[2 - mini(hot, 1)]], [0.66, C[3 - mini(hot, 1)]], [0.34, C[4 - hot]]]:
				var k: float = z[0]
				var a := q + way * r * 0.5 * k
				var mid := q - way * r * 0.35 * k + bend * k * 0.5
				var tip := q - way * r * 1.25 * k + bend * k
				g.quad(a + o * r * 0.1 * k, mid + o * r * 0.3 * k, mid - o * r * 0.3 * k, a - o * r * 0.1 * k, z[1])
				g.quad(mid + o * r * 0.3 * k, tip, tip, mid - o * r * 0.3 * k, z[1])
		"frost":
			# (a needle, one flank lit)
			var a := q + way * r * 1.1
			var b := q - way * r * 0.7
			g.quad(a, q + o * r * 0.15, b, q, C[4 - mini(hot, 1)])
			g.quad(a, q, b, q - o * r * 0.15, C[2])
		"lightning":
			var a := q
			for z in 3:
				var b := a - way.rotated((0.9 if (z + i) % 2 else -0.9)) * r * 0.55
				g.line(a, b, 4.2 - z, 3.2 - z, C[2])
				g.line(a, b, 2.2 - 0.6 * z, 1.6 - 0.5 * z, C[4 - mini(hot, 1)])
				if z == 1:
					g.line(a, a - way.rotated(1.5 if i % 4 < 2 else -1.5) * r * 0.5, 2.0, 0.8, C[3])
				a = b
		"poison":
			# (a drop and its tail)
			var n := r * 0.3
			for z in [[1.0, C[1]], [0.72, C[2]], [0.36, C[4 - mini(hot, 1)]]]:
				var k: float = n * float(z[0])
				var d := q - way * 1.0
				g.quad(d + way * k, d + o * k, d - way * k, d - o * k, z[1])
				g.quad(d + (way + o) * k * 0.72, d + (o - way) * k * 0.72, d - (way + o) * k * 0.72, d + (way - o) * k * 0.72, z[1])
				g.line(d, d - way * r * 1.3 * float(z[0]), k * 1.3, 0.6, z[1])
		_:
			# (a shard of force: broken, one face lit)
			var e := way.rotated(age * 3.0 * (1.0 if i % 4 < 2 else -1.0))
			var f := e.orthogonal()
			g.quad(q + e * r * 0.7, q + f * r * 0.34, q - e * r * 0.55 + f * r * 0.1, q, C[3 if hot < 2 else 2])
			g.quad(q + e * r * 0.7, q, q - e * r * 0.55 + f * r * 0.1, q - f * r * 0.3, C[1 if hot else 2])


# --- WHAT THE MELD MAKES COMES OUT OF THAT SIGN: from where his staff struck, seen by the meld's own mark (`t` seconds since the slam) ---

## Where on the stones the sign comes down: under his staff's head; but a step short of a hero who stands there, or beside one, so that the hero is seen.
static func lands(m) -> Vector2:
	var s: Vector2 = P_().stone(m, list_of(m), float(T()["slam"])) + Vector2(0, -4)
	var hero = m.mgr.hero if m.mgr != null else null
	if hero == null or not is_instance_valid(hero):
		return s
	var h: Vector2 = K.at(hero.world)
	var o: Vector2 = K.at(m.world)
	var free := func(q: Vector2) -> bool: return absf(q.x - h.x) > 86.0 or q.y - h.y > 34.0 or h.y - q.y > 78.0
	if free.call(s):
		return s
	var best := s
	var least := INF
	for r in [40.0, 70.0, 100.0, 130.0, 160.0]:
		for i in 16:
			var q := s + Vector2.from_angle(TAU * i / 16.0) * Vector2(r, r * 0.6)
			# (no nearer to him than his own feet's room, and on the round floor)
			var cost: float = r + (60.0 if Vector2(q.x - o.x, (q.y - o.y) * 2.0).length() < 96.0 else 0.0)
			if free.call(q) and AF.inside(q, 6.9) and cost < least:
				least = cost
				best = q
	return best


## Where on the floor it struck.
static func struck_at(p: Dictionary) -> Vector2:
	if not p.has("forge"):
		var m = p.get("src")
		if m != null and is_instance_valid(m) and m.h2 != null:
			p["forge"] = lands(m)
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
	S.light(g + Vector2(-34, 0), 400.0, W[0], 0.4 * k)
	S.light(g + Vector2(34, 0), 330.0, W[1], 0.4 * k)
	S.dim(g, 92.0, 0.75 * c01(1.0 - t / 0.3))
	hoop(S, g, 30.0 + 250.0 * (1.0 - pow(1.0 - c01(t / 0.5), 2.0)), W[0], 1.3 * c01(1.0 - t / 0.5))
	hoop(S, g, 16.0 + 190.0 * (1.0 - pow(1.0 - c01(t / 0.55), 2.0)), W[1], 1.2 * c01(1.0 - t / 0.55))
	if t < 0.3:
		# (beaten flat on the stones, white, and burst)
		var e := t / 0.3
		_the_one(S, id, floori(P._clock * 14.0), g, Vector2(ONE_BIG * (1.2 + 0.25 * e), ONE_BIG * (0.66 - 0.1 * e)), 0.6 * e * e, c01((1.0 - e) * 2.5), 1)
	for i in 2:
		var kind: String = P_().MAT.get(W[i], "fire")
		if W[i] != "power" and (i == 0 or W[0] != W[1]):
			# (it lies there a blink, whole, before it goes up)
			S.part(kind, ("blast%d" if kind in ["fire", "foul"] else "burst%d") % i, t - 0.12, g + Vector2(-20 + 40 * i, 8), g.y + 8.0 + i, 1.15)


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


# --- THE WORDS HE CALLS, over the sign each names: the player's own names for them (assets/words/words.json), each in its colour, what they make in both; as large as his lines were ---

static var _names := {}


static func name_of(id: String) -> String:
	if _names.is_empty():
		_names = JSON.parse_string(FileAccess.get_file_as_string("res://assets/words/words.json"))["words"]
	return str(_names["fire" if id == "flame" else id]["name"]).to_upper()


## What stands there now: [the name, its colours, its middle and its lower edge (canvas), half how wide its sign is, how strongly].
static func _calls(m) -> Array:
	if m.h2 == null or m.h2.act == null or m.dead or m.cine != null:
		return []
	var id: String = str(m.h2._id()).substr(7)
	var t := float(m.h2.act["t"])
	var seen := func(from: float, to: float) -> float: return c01((t - from) / 0.08) * c01((to - t) / 0.12)
	var out: Array = []
	if P_().GOES.has(id):
		var q: Vector2 = P_().rune_at(m, id)
		out.append([name_of(id), [K.OF[P_().WORDS[id]][3]], q + Vector2(0, -27), 24.0, seen.call(RAP, RAP + 0.95), 1.0])
	elif id == "meld" and m.h2.meld_of() != "":
		var M := T()
		var W := words(m.h2.meld_of())
		out.append([name_of(W[0]), [K.OF[W[0]][3]], his(m, 0.3) + Vector2(0, -34), 30.0, seen.call(0.03, float(M["its"][0]) + 0.16), 1.0])
		out.append([name_of(W[1]), [K.OF[W[1]][3]], its(m, clampf(t, float(M["its"][0]) + 0.12, float(M["hits"][0]) - 0.1)) + Vector2(0, -38), 36.0, seen.call(float(M["its"][0]) + 0.1, float(M["hits"][0]) + 0.02), 1.0])
		out.append([name_of(m.h2.meld_of()), [K.OF[W[0]][3], K.OF[W[1]][3]], one(m, float(M["one"]) + 0.28) + Vector2(0, -64), 60.0, seen.call(float(M["one"]), float(M["slam"])), 1.5])
	return out.filter(func(c): return float(c[4]) > 0.0)


static func called(m) -> void:
	var c = m.get_node_or_null("called")
	if c == null:
		c = Node2D.new()
		c.name = "called"
		c.z_index = 52
		c.draw.connect(func() -> void: _write(c, m))
		m.add_child(c)
	c.queue_redraw()


static func _write(c: Node2D, m) -> void:
	for q in _calls(m):
		var w: float = m.PF.width(q[0]) + 10.0
		var at: Vector2 = (c.global_transform.affine_inverse() * (q[2] as Vector2)) * 0.5
		# (its sign goes up to the edge of the picture: then beside it, on the side with the more room)
		var xf: Transform2D = c.get_global_transform_with_canvas()
		var top: float = (xf * (at * 2.0 + Vector2(0, -32))).y
		if top < 5.0:
			var x: float = (xf * (at * 2.0)).x
			var side := 1.0 if x < c.get_viewport_rect().size.x * 0.5 else -1.0
			at += Vector2(side * (float(q[3]) * 0.5 + w * 0.5 + 3.0), float(q[3]) * 0.5 + 9.0)
		at = at.round()
		var a: float = q[4]
		# (no slip behind it: crisp letters, edged in ink all round; the meld's name half as large again)
		var big: float = q[5]
		c.draw_set_transform(at * 2.0 * (1.0 - big), 0.0, Vector2(2, 2) * big)
		var s: String = q[0]
		var half := s.length() if (q[1] as Array).size() < 2 else ceili(s.length() / 2.0)
		var left := at.x - floorf(w / 2.0) + 5.0
		var right: float = left + m.PF.width(s) - m.PF.width(s.substr(half))
		for d in [Vector2(-1, 0), Vector2(1, 0), Vector2(0, -1), Vector2(0, 1), Vector2(-1, -1), Vector2(1, -1), Vector2(-1, 1), Vector2(1, 1), Vector2(0, 2)]:
			m.PF.draw(c, s, left + d.x, at.y - 11.0 + d.y, Color(m.SAY_INK, a))
		m.PF.draw(c, s.substr(0, half), left, at.y - 11.0, Color(q[1][0], a))
		if half < s.length():
			m.PF.draw(c, s.substr(half), right, at.y - 11.0, Color(q[1][1], a))
	c.draw_set_transform(Vector2.ZERO)
