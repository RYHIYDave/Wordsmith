## THE WARPED WORDSMITH ANEW: WHAT HIS WORDS MAKE, AND WHAT IT DOES TO THE HALL (behind WSBOSS_ANEW, off; asked by ws_marks.gd in place of ws_paint.gd). Where and when each strikes is
## his rules' (wsboss.gd, ws_marks.gd, ws_anew_rules.gd); drawn as passed on 23 Dec 2026 (docs/audit/2026-12-23/wsboss-look). EVERY WARNING IS THE THING'S OWN: its shadow, its
## glow, the floor cracking where it will come; no dashes, no hoops, no fields. Laid with ws_anew_kit.gd.
##   ground   what lies on the floor: cracks (in the marks' own canvas), and under them light, frost, rot and scorch
##   standing what stands among the figures: hammer, stones, ice, thorns, trees, fires, smoke, the words he and his shade hold
##   air      over all: bolts, sparks, stones flung, the wind's near half
extends RefCounted

## (his hammer as high as November's, 2.5 of the hero's heights: painted 136 dots high, there 146)
const HAMMER_BIG := 1.1
const K := preload("res://scripts/act3/ws_anew_kit.gd")
const WS := preload("res://scripts/act3/wsboss.gd")
const WM := preload("res://scripts/act3/ws_marks.gd")
const AN := preload("res://scripts/act3/wsboss_anew.gd")
const AR := preload("res://scripts/act3/ws_anew_rules.gd")
const AF := preload("res://scripts/act3/ws_anew_floor.gd")
const Sail := preload("res://scripts/act3/ws_anew_sail.gd")
const Hall := preload("res://scripts/act3/ws_hall.gd")
const RIME := Color("#a8d0f4")
const ROTTEN := Color("#34601c")
const BURNT := Color("#120a12")
const SMOKE := Color("#b8b0c8")
const STEAM := Color("#dedcec")
const FOUL := Color("#8fae48")
const SNOW := Color("#eaf6ff")
const CLOUD := Color("#7468a0")
## Which of the heroes' materials a word is (ws_anew_mats.gd).
const MAT := {"fire": "fire", "frost": "ice", "lightning": "lightning", "poison": "venom", "power": "fire"}
const WORDS := {"power": "power", "flame": "fire", "frost": "frost", "lightning": "lightning", "poison": "poison"}


static func _h(a: float, b: float) -> float:
	return K.hh(a, b)


static func c01(v: float) -> float:
	return clampf(v, 0.0, 1.0)


static func _live(p: Dictionary):
	var m = p.get("src")
	return m if m != null and is_instance_valid(m) and not m.dead and m.h2 != null and m.h2.act != null else null


static func _tick(P, every := 18.0) -> int:
	return floori(P._clock * every)


## Which way a burning stone comes from (canvas, one of a step down).
static func _come(p: Dictionary) -> Vector2:
	return Vector2(0.95 if int(p["a"]) % 2 == 0 else -0.95, -1.0)


## (a mark's place, canvas)
static func _o(p: Dictionary) -> Vector2:
	return K.at(Vector2(p["x"], p["y"]))


## Where his stone is, and where a hand of his shade's is, as his picture has them (canvas).
static func stone(m, list: String, t: float) -> Vector2:
	return K.at(m.world) + _bone(m, AN.bones("stone_" + list), t)


## Between two of his pictures it goes round, not straight across: by its way and its distance from his shoulders.
static func _bone(m, L: Array, t: float) -> Vector2:
	var f := clampf(t * 30.0, 0.0, L.size() - 1.0)
	var a: Array = L[floori(f)]
	var b: Array = L[mini(floori(f) + 1, L.size() - 1)]
	var c := Vector2(0, -100.0 if m.h2 != null and m.h2.in_saddle() else -62.0)
	var p := AN.spun(Vector3(a[0], a[1], a[2]), m) - c
	var q := AN.spun(Vector3(b[0], b[1], b[2]), m) - c
	var u := f - floorf(f)
	return c + Vector2.from_angle(lerp_angle(p.angle(), q.angle(), u)) * lerpf(p.length(), q.length(), u)


static func hand(m, list: String, t: float) -> Vector2:
	var L: Array = AN.bones(list)
	var q: Array = L[clampi(roundi(t * 30.0), 0, L.size() - 1)]
	return K.at(m.world) + AN.spun(Vector3(q[0], q[1], q[2]), m)


static func shade_hand(m, t: float, right := false) -> Vector2:
	var L: Array = AN.bones("shade_hands")
	var q: Array = L[clampi(roundi(t * 30.0), 0, L.size() - 1)]
	var i := 3 if right else 0
	var z: float = AN.SHADE_SIZE
	return K.at(m.world) + AN.spun(Vector3(q[6] + (q[i] - q[6]) * z - 52.0, q[7] + (q[i + 1] - q[7]) * z - 10.0, q[i + 2] * z + 24.0), m)


## (the floor broken in plates of its own: only where the hall painted anew is not there to move its flags)
static func _old(g, L: Array, cols: Array, hot: float, grow: float, a := 1.0, heave := 0.0) -> void:
	if not AF.own():
		g.plates(L, cols, hot, grow, a, heave)


## Where his shade's word stands: a head's width beside its raised hand, on the side away from its head, never before its face, whichever way it is turned.
static func its_word(m, t: float) -> Vector2:
	var h := shade_hand(m, t)
	var face: Vector2 = K.at(m.world) + AN.spun(Vector3(-52.0, -10.0, 186.0), m)
	var staff := shade_hand(m, t, true)
	var d := h.x - face.x
	var way := signf(d) if absf(d) > 14.0 else (1.0 if staff.x <= face.x else -1.0)
	var x := h.x + way * 34.0
	if (x - face.x) * way < 58.0:
		x = face.x + way * 58.0
	return Vector2(x, h.y - 14.0)


## THE DEAD BOAR'S ASH: its whole shape in grey, till the wind takes it over the rim in two seconds, the curve of its tusks last; its shade on the floor goes with it.
static func _blown(P, S, p: Dictionary, t: float, o: Vector2) -> void:
	if t < 0.2 or t > 3.2:
		return
	if not p.has("side"):
		var m = p.get("src")
		p["side"] = AN.BF.eight_side(m.face.x, m.face.y) if m != null and is_instance_valid(m) else 0
	var way := 1.0 if o.x >= K.at(Vector2(12, 12)).x else -1.0
	var u := c01((t - 0.35) / 1.7)
	S.dim(o + Vector2(0, -4), 78.0, 0.5 * (1.0 - u))
	for q in [["ash", u * 1.06], ["ashtusk", c01((t - 1.75) / 0.6) * 1.06]]:
		if q[1] >= 1.05:
			continue
		var g: Array = K.pic(q[0], int(p["side"]))
		var s = S._next(0)
		s.texture = K.tex()
		s.material = K.mat("ash")
		s.material.set_shader_parameter("floor_foot", o)
		s.region_enabled = true
		s.region_rect = Rect2(g[0], g[1], g[2], g[3])
		s.position = o.round()
		s.offset = Vector2(-float(g[4]), -float(g[5]))
		s.modulate = Color(1.0 if way > 0.0 else 0.0, q[1], 1.0, 1.0)


## (the ash on the wind: grains and long thin rags of it, out over the rim and down)
static func _ash_wind(g, t: float, o: Vector2) -> void:
	var way := 1.0 if o.x >= K.at(Vector2(12, 12)).x else -1.0
	for i in 260:
		var w := _h(i, 61.0)
		var y0 := -8.0 - 74.0 * _h(i, 62.0)
		var x0 := (_h(i, 63.0) - 0.5) * 130.0
		# (each leaves as the wind comes to its place)
		var born := 0.35 + 1.55 * (0.5 * c01(0.5 - way * x0 / 170.0) + 0.2 * c01(1.0 + y0 / 90.0) + 0.3 * w)
		var v := (t - born) / (1.0 + 0.7 * _h(i, 64.0))
		if v <= 0.0 or v >= 1.0:
			continue
		var x := x0 + way * (60.0 * v + 330.0 * v * v)
		var y := y0 - 26.0 * sin(v * 3.0 + w * 5.0) * v - 16.0 * v + 70.0 * v * v * v
		var c := Color("#cec8c5") if i % 3 == 0 else (Color("#96908f") if i % 3 == 1 else Color("#5e5863"))
		var q := o + Vector2(x, y)
		var long := (3.0 + 16.0 * v) if i % 4 == 0 else 2.0 + 2.0 * _h(i, 66.0)
		g.line(q, q - Vector2(way * long, -long * 0.14), 2.6 * (1.0 - 0.4 * v), 1.0 if i % 4 == 0 else 2.0, Color(c, 0.95 * (1.0 - v * v)))


# === ON THE FLOOR ==========================================================================================================================================

static var _him = null


static func ground(P, p: Dictionary) -> void:
	if p.get("src") != null:
		_him = p["src"]
	var g := K.Geo.new()
	var name := str(p["a1"]).substr(7)
	var t: float = p["t"]
	var o := _o(p)
	var w := Vector2(p["x"], p["y"])
	match name:
		"show":
			_moves_ground(P, g, p)
		"rings":
			var S: Dictionary = WS.A("STOMP")
			AF.bowl(w, 1.75, t)
			_old(g, K.shards(p, "c", o, 105.0, 3.0), K.FIRE, c01(1.4 - t), c01(t / 0.1), c01((float(p["dur"]) - t) / 0.4))
			for j in 3:
				var r := WS.ring_at(j, t, float(p.get("rr", -1.0)))
				if r >= 0.0:
					AF.heave(P, w, r, (0.45 + 0.55 * (1.0 - c01((t - float(S["rings"][j])) / float(S["ringLong"])))) * (1.0 if j == 0 else 0.8))
		"crater":
			# (the hole the hammer left: it stays, and glows till it is cold)
			var f := c01((float(p["dur"]) - t) / 1.5)
			AF.bowl(w, 1.55, t)
			AF.seam(w, w, 1.2, (0.35 + 0.65 * c01(1.0 - t / 1.4)) * f, "fire")
			_old(g, K.shards(p, "c", o, 62.0, w.x * 3.1 + w.y), K.FIRE, c01(1.0 - t / (float(p["dur"]) * 0.8)), c01(t / 0.07), f)
			if t < 0.4:
				AF.heave(P, w, 0.5 + 2.6 * (1.0 - pow(1.0 - t / 0.4, 2.0)), 1.0 - t / 0.4)
		"meteor":
			if t < 0.0:
				var k := c01(1.0 + t / 0.45)
				# (one thrown at him is put down where he will be only as its sign shows)
				if int(p.get("aim", 0)) != 1:
					AF.round_(w, float(p.get("mr", WS.TU("flame")["reach"])), 1.0 + t / _lead(p), "fire", "heat")
					AF.shade(w, 0.25 + 0.65 * c01(1.0 + t / _lead(p)), 0.35 + 0.6 * c01(1.0 + t / _lead(p)))
				_old(g, K.shards(p, "w", o, 34.0, w.x + w.y * 2.0), K.FIRE, 0.9, k * k, k)
			else:
				var f := c01((float(p["dur"]) - t) / 1.2)
				AF.tile(w, c01(t / 0.06) * f, "ash")
				_old(g, K.shards(p, "c", o, 62.0, w.x + w.y * 2.0), K.FIRE, c01(1.1 - t / float(p["dur"])), c01(t / 0.08), f)
				if t < 0.3 and not AF.own():
					AF.heave(P, w, 0.4 + 1.1 * t / 0.3, 1.0 - t / 0.3)
		"ice":
			var F: Dictionary = WS.A("FROST")
			var u := t - float(F["hit"])
			var f := Vector2(p["fx"], p["fy"])
			var reach := 0.6 + (float(F["steps"]) - 1.0) * float(F["step"])
			for i in 5:
				var q := f.rotated(deg_to_rad(float(F["fan"])) * (i - 2.0) / 5.0)
				AF.seam(w + q * 0.4, w + q * reach * c01(u / float(F["race"]) / 9.0 + 0.1), 0.62, c01((float(p["dur"]) - t) / 1.2) * (0.55 + 0.5 * c01(1.0 - u / 0.7)), "frost")
			AF.bowl(w + f * reach * 0.5, 1.6, u, 1.6)
			for i in 3:
				var far: float = reach * [0.2, 0.5, 0.82][i]
				_old(g, K.shards(p, "ice%d" % i, K.at(w + f * far), 45.0 * maxf(1.0, far * sin(deg_to_rad(float(F["fan"])) * 0.5) + 0.35), 90.0 + i), [K.FROST[0], K.FROST[1], K.FROST[2], K.FROST[3], K.FROST[4]], 1.0, c01(u / 0.12 - 0.8 * i), c01((float(p["dur"]) - t) / 0.8), 16.0 * c01(1.0 - (u - 0.08 * i) / 0.3))
		"orb":
			for z in p.get("zq", []):
				var u := (t - float(z["from"])) / maxf(0.05, float(z["at"]) - float(z["from"]))
				if u < 0.0:
					continue
				var zo := K.at(Vector2(z["x"], z["y"]))
				# (where it will strike the stones begin to shine; and a burnt fork stays on them)
				if u < 1.0:
					AF.round_(Vector2(z["x"], z["y"]), float(p.get("zr", AR.BALL["zap"])), 0.3 + 0.7 * u, "lightning")
					_old(g, K.shards(z, "c", zo, 34.0, float(z["x"]) * 5.0), K.BOLT, 0.8, u)
				else:
					var since := t - float(z["at"])
					AF.seam(Vector2(z["x"], z["y"]), Vector2(z["x"], z["y"]), 1.1, 1.1 * c01(1.0 - since / 0.9), "lightning")
					for c in [] if AF.own() else K.fork(z, "f", zo, 92.0, float(z["x"]) * 5.0 + float(z["y"])):
						g.fissure(c, 9.0, K.BOLT, c01(1.0 - since / 0.5), 1.0, c01((2.2 - since) / 0.8))
			var sw := WS.orb_swell(t, float(p.get("bs", -1.0)))
			# (the round it will burst over goes along under it, a second and a half before it does)
			var left := float(WS.TU("bolt")["life"]) - t
			if left > 0.0 and left < 1.5:
				AF.round_(w, float(p.get("br", WS.TU("bolt")["burst"]["reach"])), 1.0 - left / 1.5, "lightning")
			if sw > 0.0 and t < float(WS.TU("bolt")["life"]) + 0.5:
				if left <= 0.0:
					AF.seam(w, w, float(p.get("br", WS.TU("bolt")["burst"]["reach"])), 1.1 * c01(1.0 + left / 0.5), "lightning")
				AF.bowl(w, 1.5, t - float(WS.TU("bolt")["life"]), 1.2)
				_old(g, K.shards(p, "b", o, float(p.get("br", WS.TU("bolt")["burst"]["reach"])) * 40.0, 7.0), K.BOLT, 1.0, sw, c01((float(WS.TU("bolt")["life"]) + 0.5 - t) / 0.4))
		"trap":
			# (how near one may come to his stone; and, trodden on, how far its cloud will stand)
			if t > 0.0:
				var sp := float(p["a"])
				if sp == 0.0:
					# (it lies quiet; louder as he comes near it)
					var by: float = c01((2.9 - P.hero.world.distance_to(w)) / 1.4) if P.hero != null and is_instance_valid(P.hero) else 0.0
					AF.round_(w, AR.SNAP, (0.42 + 0.24 * by) * c01(t / float(WS.A("SPORE")["sprout"])) * c01((float(p["dur"]) - 1.0 - t) / 0.3), "poison")
				elif t - sp < float(WS.TU("spore")["swell"]) + float(WS.TU("spore")["long"]):
					AF.round_(w, float(WS.TU("spore")["cloud"]["r"]), minf(1.0, 0.5 + 0.5 * (t - sp) / float(WS.TU("spore")["swell"])) if t - sp < float(WS.TU("spore")["swell"]) else 0.6, "poison")
		"slamring":
			AF.bowl(w, 1.9, t)
			AF.heave(P, w, WM.slam_ring_at(t), c01(1.0 - 0.7 * t / float(p["dur"])))
			_old(g, K.shards(p, "c", o, 120.0, 5.0), K.FIRE, c01(1.0 - t / float(p["dur"])), c01(t / 0.12), c01((float(p["dur"]) - t) / 0.35))
		"fallring":
			AF.bowl(w, 2.2, t)
			AF.heave(P, w, 0.4 + float(WS.A("FALL")["ring"]["reach"]) * (1.0 - pow(1.0 - c01(t / float(p["dur"])), 2.0)), 1.0 - c01(t / float(p["dur"])))
			if name == "fallring":
				_old(g, K.shards(p, "c", o, 110.0, 6.0), K.FIRE, 1.0 - t / float(p["dur"]), c01(t / 0.1), c01((float(p["dur"]) - t) / 0.3))
		"eruption", "thunder", "avalanche", "contagion", "scald", "blight", "hailstorm", "fumes", "wildfire", "frostbite":
			_meld_ground(P, g, p, name, t, o)
	g.flush(P)


## What his moves show on the floor before they strike.
static func _moves_ground(P, g, p: Dictionary) -> void:
	var m = _live(p)
	if m == null:
		return
	var id: String = m.h2._id().substr(7)
	var t := float(m.h2.act["t"])
	var a: Dictionary = m.h2.a1
	var f := Vector2(float(a.get("fx", m.face.x)), float(a.get("fy", m.face.y)))
	match id:
		"charge":
			# (two splits run out along the way it will come; they follow till it has its mind made up, and then they burn)
			var hit := float(WS.A("CHARGE_STRIKE")[1])
			# (THE LANE, all that the boar runs over, from its haunches to where it comes to stand; what it has run over is let go)
			var sk := float(WS.A("CHARGE_SKID")[1])
			if t < sk:
				var o0 := Vector2(float(a.get("x0", m.world.x)), float(a.get("y0", m.world.y)))
				var back: Vector2 = o0 if t < float(WS.A("CHARGE_STRIKE")[0]) else m.world
				AF.lane(back - f * 1.4, o0 + f * (WS.carried(sk, float(a.get("scale", 1.0))) + 1.9), WS.sz(m, "charge", "half", AR.WIDE), t / float(WS.A("CHARGE_STRIKE")[0]))
			if not AF.own() and t > 0.12 and t < hit + 0.5:
				var from := Vector2(float(a.get("x0", m.world.x)), float(a.get("y0", m.world.y)))
				var half := WS.sz(m, "charge", "half", AR.WIDE)
				var lock := t >= float(AR.LOCK["charge"])
				var k := c01((t - 0.12) / (float(AR.LOCK["charge"]) - 0.12)) * 0.8 + (0.2 * c01((t - float(AR.LOCK["charge"])) / 0.08) if lock else 0.0)
				AF.seam(from + f * 1.2, from + f * (1.2 + maxf(0.6, float(a.get("lane", 6.0)) - 1.6) * k), half * 0.85, (1.0 if lock else 0.42 + 0.1 * sin(t * 40.0)) * c01((hit + 0.5 - t) / 0.4))
				for s in ([] if AF.own() else [-1.0, 1.0]):
					var o: Vector2 = from + f * 1.5 + f.orthogonal() * s * half * 0.8
					g.fissure(K.rift(o, o + f * maxf(1.0, float(a.get("lane", 6.0)) - 0.4), 11.0 + s), 9.0, K.FIRE, 1.0 if lock else 0.4 + 0.15 * sin(t * 40.0), k, c01((hit + 0.5 - t) / 0.4))
		"gore":
			var hit := float(WS.A("GORE")["hit"])
			if t < hit + 0.04:
				AF.piece(m.world, f, AR.GORE_HALF, WS.sz(m, "gore", "reach", float(WS.TU("gore")["reach"])), t / hit)
			if not AF.own() and t > 0.16 and t < hit + 0.3:
				var r := WS.sz(m, "gore", "reach", float(WS.TU("gore")["reach"]))
				AF.seam(m.world + f * 0.9, m.world + f * (0.3 + r), 0.95 * c01((t - 0.1) / 0.3), (0.35 + 0.7 * c01((t - 0.16) / (hit - 0.2))) * c01((hit + 0.3 - t) / 0.3))
				_old(g, K.shards(p, "gore", K.at(m.world + f * (0.6 + r * 0.5)), r * 27.0, 30.0), K.FIRE, 0.75, c01((t - 0.16) / (hit - 0.2)), c01((hit + 0.3 - t) / 0.3))
		"stomp":
			var hit := float(WS.A("STOMP")["hit"])
			if t < hit:
				AF.round_(m.world + f * float(WS.TU("stomp")["foot"]), m.h2.stomp_reach(m) + WS.sz(m, "stomp", "band", float(WS.TU("stomp")["band"])), t / hit)
			if not AF.own() and t > 0.2 and t < hit:
				var at: Vector2 = m.world + f * float(WS.TU("stomp")["foot"])
				AF.seam(at, at, WS.sz(m, "stomp", "reach", float(WS.TU("stomp")["reach"])) * c01((t - 0.15) / (hit - 0.25)), 0.35 + 0.7 * c01((t - 0.2) / (hit - 0.2)))
				_old(g, K.shards(p, "stomp", K.at(at), WS.sz(m, "stomp", "reach", float(WS.TU("stomp")["reach"])) * 45.0, 50.0), K.FIRE, 0.6, pow(c01((t - 0.2) / (hit - 0.2)), 1.5), 0.9)
		"power":
			var hm: Vector2 = m.h2.hammer_at(m)
			# (the round it comes down on goes with its shadow, from one blow to the next)
			var was := float(WS.A("POWER")["cast"])
			for s in WS.D()["slams"]:
				if t > was and t <= float(s):
					var near := (t - was) / (float(s) - was)
					AF.round_(hm, WS.sz(m, "power", "reach", float(WS.TU("power")["reach"])), 0.12 + 0.88 * near, "power")
					# (its own great shade, square as its head, blacker and blacker; the stones sag under it)
					AF.shade(hm, 0.85 + 0.55 * near, 0.38 + 0.56 * near, true)
				was = float(s) + 0.2
			for s in ([] if AF.own() else WS.D()["slams"]):
				var u := (t - (float(s) - 0.42)) / 0.42
				if u > 0.0 and u < 1.0:
					AF.seam(hm, hm, WS.sz(m, "power", "reach", float(WS.TU("power")["reach"])) * minf(1.0, 0.4 + u), 0.35 + 0.75 * u, "fire")
					_old(g, K.shards(p, "power%.2f" % float(s), K.at(hm), WS.sz(m, "power", "reach", float(WS.TU("power")["reach"])) * 45.0, 70.0 + float(s)), K.FIRE, 0.85, u, minf(1.0, u * 3.0))
		"death":
			var v := t - float(WS.A("DEATH")["burst"])
			if v > 0.0 and v < 1.3:
				AF.wave(m.world, RING_OUT * v, 1.0)
		"meld":
			# (FROSTBITE: while its words hang one sees already where the gale will not reach: the round about him, its edge gold; all the rest of the floor grows cold. Whoever strikes from afar has the time to run in)
			if m.h2.meld_of() == "frostbite" and t > float(AR.MELD["its"][1]) - 0.3:
				_calm(m.world, (t - float(AR.MELD["its"][1]) + 0.3) / (float(AR.MELD["slam"]) + float(WS.A("FROSTBITE")["gale"][0]) - float(AR.MELD["its"][1]) + 0.3))
		"frost":
			# (the cold runs ahead of the ice: five hairs of it, and the stones between go white)
			var F: Dictionary = WS.A("FROST")
			var hit := float(F["hit"])
			if t < hit:
				# (all five lines of it, as wide as the ice strikes)
				var s0: Vector2 = m.world + f * float(WS.D()["ice"]["from"])
				for i in int(F["lines"]):
					var q := f.rotated(deg_to_rad(float(F["fan"])) * (float(i) / (float(F["lines"]) - 1.0) - 0.5))
					AF.way(s0 + q * 0.6, s0 + q * (0.6 + (float(F["steps"]) - 1.0) * float(F["step"])), WS.sz(m, "frost", "reach", float(WS.TU("frost")["reach"])) + 0.25, t / hit, "frost")
			if not AF.own() and t > 0.18 and t < hit + 0.7:
				var from: Vector2 = m.world + f * float(WS.D()["ice"]["from"])
				var reach := 0.9 + (float(F["steps"]) - 1.0) * float(F["step"])
				var lock := t >= float(AR.LOCK["frost"])
				# (till it is locked they follow him: made afresh as he turns)
				var turn := roundi(f.angle() * 14.0)
				if int(p.get("frost_turn", 99)) != turn and p.has("cuts"):
					for i in 3:
						p["cuts"].erase("frost%d" % i)
				p["frost_turn"] = turn
				for i in 5:
					var q := f.rotated(deg_to_rad(float(F["fan"])) * (i - 2.0) / 5.0)
					AF.seam(from, from + q * reach * c01((t - 0.18) / (hit - 0.25)), 0.5, (0.95 if lock else 0.5) * c01((hit + 0.7 - t) / 0.4), "frost")
				for i in 3:
					var far: float = reach * [0.2, 0.5, 0.82][i]
					_old(g, K.shards(p, "frost%d" % i, K.at(from + f * far), 45.0 * maxf(1.0, far * sin(deg_to_rad(float(F["fan"])) * 0.5) + 0.35), 90.0 + i), K.FROST, 0.9 if lock else 0.45, c01((t - 0.18) / (hit - 0.3) * 2.2 - 0.55 * i), c01((hit + 0.7 - t) / 0.4))


## How long before it lands a stone's sign shows.
static func _lead(p: Dictionary) -> float:
	return float(AR.STONES["lead"]) if int(p.get("aim", 0)) != 0 else 1.0


## Frostbite's: the whole floor but the calm round him, `k` how near the gale is.
static func _calm(w: Vector2, k: float) -> void:
	var E := float(WS.TU2("frostbite")["eye"])
	AF.about(w, E, 24.0, k, "frost")
	AF.safe(w, E, c01(k * 1.6))


## The rot's own map, made once: how far from its root each place is (0 to 1), a byte a dot, half as fine as his rules have it; and its room in tiles.
static var _rot_map: ImageTexture = null
static func rot_map() -> ImageTexture:
	if _rot_map == null:
		var F: Dictionary = WS.A("BLIGHT_FIELD")
		var n := int(F["w"])
		var h := int(F["h"])
		var L: Array = F["at"]
		var far := float(F["far"])
		var b := PackedByteArray()
		b.resize((n / 2) * (h / 2))
		for j in h / 2:
			for i in n / 2:
				var d := 999.0 * far
				for z in 4:
					var e := float(L[(j * 2 + z / 2) * n + i * 2 + z % 2])
					if e >= 0.0:
						d = minf(d, e)
				b[j * (n / 2) + i] = 255 if d > far else mini(252, int(d / far * 252.0))
		_rot_map = ImageTexture.create_from_image(Image.create_from_data(n / 2, h / 2, false, Image.FORMAT_L8, b))
	return _rot_map


static func _rot_box() -> Vector4:
	var F: Dictionary = WS.A("BLIGHT_FIELD")
	return Vector4(float(F["x0"]) - 0.5, float(F["y0"]) - 0.5, float(F["w"]), float(F["h"])) / WS.tile()


static func _meld_ground(P, g, p: Dictionary, name: String, t: float, o: Vector2) -> void:
	var lay: Dictionary = p.get("lay", {})
	var spots: Array = lay.get("spots", [])
	var end := c01((float(p["dur"]) - t) / 0.8)
	var f := Vector2(p["fx"], p["fy"])
	var w := Vector2(p["x"], p["y"])
	match name:
		"eruption":
			# (THREE SPLITS out of his staff, along the joints, through where the fire will stand: only one lot of them at a time, the first shut before the next opens)
			var cuts: Dictionary = p.get_or_add("cuts", {})
			if int(p.get("cut_n", 0)) != spots.size():
				p["cut_n"] = spots.size()
				var fans := {}
				for v in spots:
					(fans.get_or_add(roundi((float(v["k"]) - fposmod(float(v["k"]), 10.0)) / 10.0), []) as Array).append(v)
				for k in fans:
					var L: Array = fans[k]
					L.sort_custom(func(a, b): return float(a["t"]) < float(b["t"]))
					var end_ := Vector2(L[-1]["x"], L[-1]["y"])
					var on := (end_ - w).normalized()
					cuts[k] = AF.along(w + f * 0.5, Vector2(12, 12) + (end_ + on * 1.3 - Vector2(12, 12)).limit_length(7.4))
			for k in cuts:
				var from: float = float(AR.ERUPT["again"]) + 0.12 if int(k) >= 3 else 0.0
				var shut: float = 99.0 if int(k) >= 3 else 1.75
				g.fissure(cuts[k], 15.0, K.FIRE, end, c01((t - from) / 0.42), minf(end, c01((shut - t) / 0.35)))
			for v in spots:
				var u := t - float(v["t"])
				var begun: float = float(AR.ERUPT["again"]) if float(v["k"]) >= 30.0 else 0.0
				if u < 0.0:
					AF.round_(Vector2(v["x"], v["y"]), float(WS.TU2("eruption")["reach"]), 0.25 + 0.75 * (t - begun) / maxf(0.1, float(v["t"]) - begun), "fire")
				AF.bowl(Vector2(v["x"], v["y"]), 0.85, u, 1.0)
				# (molten in its joints till it is cold)
				if u > 0.0:
					AF.seam(Vector2(v["x"], v["y"]), Vector2(v["x"], v["y"]), 0.72, c01(1.15 - u / 2.4), "fire")
		"hailstorm":
			for s in spots:
				if int(s.get("r", 0)) != 2:
					# (each stone's own small round, in the last half second of its fall)
					var v := 1.0 + (t - float(s["t"])) / 0.55
					if v > 0.0 and v < 1.0:
						AF.round_(Vector2(s["x"], s["y"]), float(WS.TU2("hail")["reach"]), 0.25 + 0.75 * v, "frost")
						AF.shade(Vector2(s["x"], s["y"]), 0.12 + 0.34 * v, 0.4 + 0.5 * v)
						AF.star(Vector2(s["x"], s["y"]), v, float(s.get("k", 0.0)))
					continue
				var u := (t - float(s["t"]) + float(WS.A("HAIL")["boltWarn"])) / float(WS.A("HAIL")["boltWarn"])
				if u > 0.0 and u < 2.4:
					var so := K.at(Vector2(s["x"], s["y"]))
					AF.bowl(Vector2(s["x"], s["y"]), 1.0, (u - 1.0) * float(WS.A("HAIL")["boltWarn"]), 1.0)
					if u < 1.0:
						s.erase("cuts")
						AF.round_(Vector2(s["x"], s["y"]), float(WS.TU2("hail")["bolt"]["reach"]), 0.1 + 0.9 * u, "lightning")
						_old(g, K.shards(s, "c", so, 40.0, float(s["k"])), K.BOLT, 0.8, u)
					else:
						AF.seam(Vector2(s["x"], s["y"]), Vector2(s["x"], s["y"]), 1.2, 1.1 * c01((2.4 - u) / 1.4), "lightning")
						for c in [] if AF.own() else K.fork(s, "f", so, 92.0, float(s["k"])):
							g.fissure(c, 9.0, K.BOLT, c01(1.6 - u * 0.6), 1.0, c01((2.4 - u) / 1.0))
		"thunder":
			for s in spots:
				var warn := float(s.get("r", 0.6))
				var u := (t - float(s["t"])) / warn
				if u <= 0.0:
					continue
				var after := t - float(s["t"]) - warn
				var sw := Vector2(s["x"], s["y"])
				if after < 0.0:
					s.erase("cuts")
				AF.bowl(sw, 1.5, after, 1.5)
				if after < 0.0:
					AF.round_(sw, float(WS.TU2("thunder")["reach"]), u, "lightning")
				elif after < 0.5:
					AF.seam(sw, sw, float(WS.TU2("thunder")["reach"]), 1.1 * c01((0.5 - after) / 0.4), "lightning")
				if after < 1.4:
					_old(g, K.shards(s, "c", K.at(sw), 62.0 if after < 0.0 else 84.0, float(s["k"])), K.BOLT, 1.0 if after < 0.5 else c01(1.5 - after), u if after < 0.0 else 1.0, c01((1.4 - after) / 0.6))
				var TH: Dictionary = WS.A("THUNDER")
				var cu := after - float(AR.STORM["clap"])
				if cu > 0.0 and cu < float(TH["clapLong"]):
					var k := 1.0 - cu / float(TH["clapLong"])
					AF.heave(P, sw, 0.3 + float(p.get("tc", TH["clap"])) * (1.0 - k * k), 0.4 + 0.6 * k)
					AF.rings_of = 3.0
		"avalanche":
			# (the floor cracks along the way it will come; the strip that is spared stays whole)
			var AV: Dictionary = WS.A("AVAL")
			var out := float(AV["rumble"][1])
			var Pl := WS.place()
			var C := Vector2(Pl["cx"], Pl["cy"])
			var R := float(Pl["floor"])
			var side := Vector2(f.y, -f.x) * float(lay.get("side", 1))
			var a := c01((out + 1.0 - t) / 0.6)
			var lane := R - float(WS.TU2("avalanche")["safe"]) * 0.5
			# (AS HE PICKED IT: the whole floor in the pink of every warning on the ground, but the strip, its edge gold; it goes as the tail of the snow goes by)
			AF.snowed(f, side, R - float(WS.TU2("avalanche")["safe"]), c01((t - float(AV["red"][0])) / (float(AV["red"][1]) - float(AV["red"][0]))) * a, float(WM.avalanche_at(t)["tail"]) - R if float(WM.avalanche_at(t)["tail"]) > 0.0 else -99.0)
			# (THE JOINTS OF ITS LANE LIGHT UP from the rim it breaks over, and run ahead of it; the strip that is spared stays dark)
			var go := c01((t - 0.12) / 0.8)
			for i in 3:
				var q := -R + (2.0 * R - float(WS.TU2("avalanche")["safe"])) * (i + 0.5) / 3.0
				var half := sqrt(maxf(0.0, R * R - q * q))
				var wide := (2.0 * R - float(WS.TU2("avalanche")["safe"])) / 6.0
				var front := c01(float(WM.avalanche_at(t)["front"]) / (2.0 * R))
				if front < 0.95:
					AF.seam(C + side * q + f * (-half + 2.0 * half * front), C + side * q + f * (-half + 2.0 * half * maxf(front, go)), wide, (0.55 + 0.4 * go) * a, "frost")
			void_(lane)
			for i in (0 if AF.own() else 7):
				var q := -R * 0.86 + i * (2.0 * R * 0.86 - float(WS.TU2("avalanche")["safe"])) / 6.0
				var half := sqrt(maxf(0.0, R * R - q * q))
				g.fissure(K.rift(C + side * q - f * half, C + side * q + f * half * 0.9, 20.0 + i, 0.2), 8.0, K.FROST, 0.9, c01((t - 0.15 - 0.07 * i) / 0.9), a)
		"contagion":
			if not AF.own():
				_sickness(g, p, lay, t)
		"scald":
			# (the round he freezes about himself, and then heats till it boils: the joints say how far)
			var SC: Dictionary = WS.A("SCALD")
			var r := float(SC["r"])
			if t < float(SC["flash"]) + 0.3:
				var hot := t > float(SC["heat"][0])
				if not AF.own():
					AF.seam(w, w, r * c01(t / 0.3), 0.95 * c01((float(SC["flash"]) + 0.3 - t) / 0.3), "fire" if hot else "frost")
			# (what the steam will scald: not the ground close about him; its edge stays as long as the steam does)
			if t < float(SC["flash"]) + float(SC["hang"]):
				AF.about(w, float(WS.TU2("scald")["inner"]), float(WS.TU2("scald")["outer"]), t / float(SC["flash"]) if t < float(SC["flash"]) else 0.6, "fire" if t > float(SC["heat"][0]) else "frost")
			for kind in ["fire", "frost"]:
				var B := WM.scald_beam_at(t, kind)
				if B.is_empty():
					continue
				var d := _beam_way(f, float(B["ang"]))
				if float(B["on"]) <= 0.0:
					# (where a beam will be, the floor splits first)
					var q := WS.to_edge(w.x, w.y, d.x, d.y, 0.1)
					AF.lane(w + d * 0.4, w + d * (q + 0.3), float(WS.TU2("scald")["beam"]["half"]), 0.15 + 0.85 * (t - float(SC["tele"][0])) / (float(SC["beams"][0]) - float(SC["tele"][0])), kind)
					if AF.own():
						continue
					g.fissure(K.rift(w + d * 0.5, w + d * q, 12.0), 7.0, K.OF[kind], 1.0, c01((t - float(WS.A("SCALD")["tele"][0])) / 0.4))
		"blight":
			var cuts: Array = p.get_or_add("roots", [])
			if cuts.is_empty():
				for q in WS.A("BLIGHT_FINGERS"):
					var L := PackedVector2Array()
					var pts: Array = q["pts"]
					for i in range(0, pts.size(), maxi(1, pts.size() / 16)):
						var a := WS.own(w.x, w.y, f.x, f.y, float(pts[i][0]), float(pts[i][1]))
						L.append(K.at(a) + Vector2(_h(i, 3.0) - 0.5, _h(i, 5.0) - 0.5) * 9.0)
					var far: Array = []
					var b0 := WS.own(w.x, w.y, f.x, f.y, float(WS.A("BLIGHT_AT")[0]), 0.0)
					for i in range(0, pts.size(), maxi(1, pts.size() / 16)):
						far.append(WS.own(w.x, w.y, f.x, f.y, float(pts[i][0]), float(pts[i][1])).distance_to(b0) * WS.tile())
					cuts.append([L, far])
				if cuts.is_empty():
					cuts.append([PackedVector2Array(), []])
			var B: Dictionary = WS.A("BLIGHT")
			var k := c01((t - float(B["spread"][0])) / (float(B["spread"][1]) - float(B["spread"][0])))
			if t < float(B["heave"]):
				AF.rotten(rot_map(), w, f, _rot_box(), k, 0.12 + 0.88 * t / float(B["heave"]))
			for i in cuts.size():
				# (as far as the rot has come from where he struck)
				var come := 0
				for d in cuts[i][1]:
					if float(d) <= k * float(WS.A("BLIGHT_FIELD")["far"]):
						come += 1
				g.fissure(cuts[i][0], 6.0 if AF.own() and t < float(B["heave"]) else 11.0, K.ROT, 0.85 * end, float(come) / maxf(1.0, cuts[i][1].size()), end, i)
			for tr in spots:
				var u := t - float(tr["t"])
				if u > 0.0 and u < 0.3 and not AF.own():
					AF.heave(P, Vector2(tr["x"], tr["y"]), 0.3 + 0.7 * u / 0.3, 1.0 - u / 0.3)
				if int(tr["k"]) % 3 == 0:
					AF.bowl(Vector2(tr["x"], tr["y"]), 0.9, u, 1.2)
		"wildfire":
			for s in spots:
				var u := (t - float(s["t"]) + 0.42) / 0.42
				if u > 0.0 and u < 1.0:
					AF.round_(Vector2(s["x"], s["y"]), AR.WILD["spot"], 0.15 + 0.85 * u, "fire")
				if u >= 1.0 and t < WM.wild_boom() + 0.8:
					AF.tile(Vector2(s["x"], s["y"]), 1.0, "ash")
				if u > 0.0 and u < 6.0:
					_old(g, K.shards(s, "c", K.at(Vector2(s["x"], s["y"])), 44.0, float(s["k"])), K.FIRE, 1.0, minf(1.0, u), c01((WM.wild_boom() + 0.8 - t) / 0.5))
			# (AND THE WHOLE OF IT before it goes up: about every fire, and along every way between them)
			var v := 1.0 + (t - WM.wild_boom()) / 1.1
			if v > 0.0 and v < 1.0:
				for s in spots:
					AF.round_(Vector2(s["x"], s["y"]), AR.WILD["whole"], v, "fire")
				for l in lay.get("links", []):
					AF.way(Vector2(spots[int(l[0])]["x"], spots[int(l[0])]["y"]), Vector2(spots[int(l[1])]["x"], spots[int(l[1])]["y"]), AR.WILD["way"], v, "fire")
		"frostbite":
			var FB: Dictionary = WS.A("FROSTBITE")
			if t < float(FB["gale"][0]):
				_calm(w, lerpf(0.92, 1.0, t / float(FB["gale"][0])))
			elif t < float(FB["gale"][1]):
				# (dark stones, ice in their joints, under the driven snow; the calm is bare paving within its gold edge)
				AF.about(w, float(WS.TU2("frostbite")["eye"]), 24.0, 0.6 * c01((float(FB["gale"][1]) - t) / 0.4), "frost")
				AF.safe(w, float(WS.TU2("frostbite")["eye"]), 1.0)
		"fumes":
			for s in spots:
				# (as far as each will reach and go up, from its first breath till it burns)
				var from := float(s["t"]) - 0.35
				var boom := float(s.get("done", 99.0))
				if t > from and t < boom:
					AF.round_(Vector2(s["x"], s["y"]), float(s.get("r", 1.5)), minf(0.6, 0.15 + 0.5 * (t - from)) if t < boom - 0.6 else 0.6 + 0.4 * (1.0 - (boom - t) / 0.6), "poison" if t < boom - 0.45 else "fire")
				_old(g, K.shards(s, "c", K.at(Vector2(s["x"], s["y"])), 34.0, float(s["k"]) + 3.0), K.ROT, 1.0, c01((t - float(s["t"]) + 0.5) / 0.5), end)


static func _beam_way(f: Vector2, ang: float) -> Vector2:
	var ca := cos(ang)
	var sa := sin(ang)
	return Vector2(f.x * ca + f.y * sa, f.y * ca - f.x * sa)


## CONTAGION: the sickness runs from stone to stone in veins, every one out of the one that gave it: a wave of them over the whole floor, bright at its front, black behind.
static func _sickness(g, p: Dictionary, lay: Dictionary, t: float) -> void:
	var G: Dictionary = lay.get("grid", {})
	if G.is_empty():
		return
	var n := int(G["n"])
	var at: PackedFloat64Array = G["at"]
	var from: PackedInt32Array = G["from"]
	var z := float(G["size"])
	if not G.has("pts"):
		var L := PackedVector2Array()
		for k in n * n:
			L.append(K.at(Vector2(float(G["x0"]) + (k % n + 0.5 + (_h(k, 1.0) - 0.5) * 0.8) * z, float(G["y0"]) + (k / n + 0.5 + (_h(k, 2.0) - 0.5) * 0.8) * z)))
		G["pts"] = L
	var pts: PackedVector2Array = G["pts"]
	var sick := float(WS.A("CONTAGION")["sick"])
	for k in n * n:
		var u := t - at[k]
		if u < -0.32 or u > sick + 1.0 or from[k] < 0:
			continue
		var a := pts[from[k]]
		var b := pts[k]
		var m := a.lerp(b, 0.5) + (b - a).orthogonal() * (_h(k, 4.0) - 0.5) * 0.7
		if u < 0.0:
			# (it feels its way: a hair of light where it will be in a moment)
			var e := a.lerp(m, 1.0 + u / 0.32)
			g.line(a, e, 2.0, 1.0, Color(K.ROT[2], 0.8))
			continue
		var on := u < sick
		var fade := 1.0 if on else c01(1.0 - (u - sick) / 1.0)
		# (few broad roots, many hairs; it shines where it breaks through and goes dark behind)
		var wd := (9.0 if _h(k, 6.0) < 0.26 else 2.2) * (1.0 if on else 0.75)
		var young := c01(1.0 - (u - 0.2) / 0.5)
		for q in [[a, m], [m, b]]:
			g.line(q[0], q[1], wd + 4.0, wd + 3.0, Color(0.05, 0.07, 0.04, 0.72 * fade))
			if on:
				g.line(q[0], q[1], wd, wd * 0.8, (K.ROT[1] as Color).lerp(K.ROT[2], young))
				if young > 0.05 or wd > 5.0:
					g.line(q[0], q[1], wd * 0.4, wd * 0.3, (K.ROT[2] as Color).lerp(K.ROT[4], young))


# === AMONG THE FIGURES, AND THE LIGHT UNDER THEM =============================================================================================================

static func standing(P, p: Dictionary) -> void:
	if P.stands == null:
		return
	var S := K.Set.new(P, p)
	var name := str(p["a1"]).substr(7)
	var t: float = p["t"]
	var o := _o(p)
	var w := Vector2(p["x"], p["y"])
	var dur := float(p["dur"])
	var ck: float = P._clock
	match name:
		"show":
			_moves_stand(P, S, p)
		"rings":
			S.light(o, 260.0, "fire", c01(1.0 - t / 0.8))
			S.smoke(o, Vector2(70 + 60 * t, 24 + 14 * t), SMOKE, 0.85 * c01(1.0 - t / 0.7), o.y + 2.0)
		"crater":
			S.soak(o, 62.0, BURNT, (0.35 if AF.own() else 0.9) * c01((dur - t) / 1.5))
			S.light(o, 130.0 + 170.0 * c01(1.0 - t / 0.35), "fire", 0.35 * c01(1.0 - t / dur) + 0.9 * c01(1.0 - t / 0.35))
			if t < 0.5:
				S.smoke(o, Vector2(50 + 60 * t, 20 + 16 * t), SMOKE, 0.9 * (1.0 - t / 0.5), o.y + 1.0)
		"meteor":
			var v := int(p["a"]) % 4
			var fall := float(WS.A("FIRE")["fall"])
			if t < 0.0:
				var lead := float(AR.STONES["lead"]) if int(p.get("aim", 0)) != 0 else 0.9
				if t > -lead and int(p.get("aim", 0)) != 1 and AF.own():
					S.dim(o, 9.0 + 14.0 * c01(1.0 + t / lead), 0.3)
				elif t > -lead and int(p.get("aim", 0)) != 1:
					var k := c01(1.0 + t / lead)
					S.dim(o, 9.0 + 20.0 * k, 0.25 + 0.4 * k)
					S.light(o, 70.0 * k, "fire", 0.7 * k * k)
				if t > -fall - 0.12:
					S.thing("met%d" % v, floori(ck * 16.0) % 5, o + _come(p) * 330.0 * (-t / fall), o.y + 1.0, 1.0, 1.0, 1.15)
			else:
				# (ONE FIRE on the one stone it lies on, which is ash round it; three sizes; each goes out by itself, down to an ember)
				var left := dur - t
				var z := int(_h(w.x * 3.0, w.y) * 3.0) % 3
				var k: float = [0.62, 0.85, 1.12][z] * Sail.room(S, o)
				var a := K.at(AF.flag(w)) if AF.own() else o
				if not AF.own():
					S.soak(o, 34.0, Color("#77727e"), 0.9 * c01(left / 0.8))
				S.light(a, 58.0 + 26.0 * z + 120.0 * c01(1.0 - t / 0.3), "fire", (0.5 + 0.08 * sin(ck * 13.0 + v)) * c01(left / 0.6) + 0.7 * c01(1.0 - t / 0.3))
				S.thing("met%d" % v, v, a + Vector2(0, -4), a.y - 2.0, 1.0, c01(left / 0.5), 0.8)
				if t < 0.62:
					S.part("great", "mid%d" % (v % 3), t, a + Vector2(0, 5), a.y + 2.0, k * 1.1, 1.0, false, 0, 24.0)
				if t > 0.42 and left > 0.5:
					S.part("great", "low%d" % (v % 3), t + v, a + Vector2(0, 7), a.y + 3.0, k * 0.95 * c01((t - 0.42) / 0.2) * (0.55 + 0.45 * c01((left - 0.5) / 0.9)), 1.0, true)
				elif left <= 0.5:
					S.smoke(a + Vector2(0, -10.0 - 20.0 * (0.5 - left)), Vector2(17, 13), SMOKE, 0.7 * left / 0.5, a.y + 3.0)
		"ice":
			var F: Dictionary = WS.A("FROST")
			var fade := c01((dur - t) / 1.0)
			var f := Vector2(p["fx"], p["fy"])
			var reached := 0.6 + maxf(0.0, (t - float(F["hit"]) - 0.04) / float(F["race"])) * float(F["step"])
			var reach := minf(reached, 0.6 + (float(F["steps"]) - 1.0) * float(F["step"]))
			for i in 3:
				var d := reach * (0.3 + 0.3 * i)
				S.soak(K.at(w + f * d), (56.0 + 44.0 * i) * minf(1.0, reach / 3.0) * 1.35, RIME, 0.7 * fade)
			S.light(K.at(w + f * reach * 0.6), 280.0, "frost", 0.75 * c01(1.0 - (t - float(F["hit"])) / 1.6))
			for s in WS.D()["ice"]["steps"]:
				var u := t - float(s["t"])
				var st := float(F["stand"])
				if u <= 0.0 or u > st + 0.25:
					continue
				var q := WS.art_at(w.x, w.y, f.x, f.y, float(s["a"]), float(s["b"]))
				var so := K.at(q)
				if not AF.inside(so, 7.75):
					continue
				var way := (so - o).x >= 0.0
				var far := Vector2(float(s["a"]), float(s["b"])).length() / WS.tile()
				var fan := deg_to_rad(float(F["fan"]))
				var key := "%d,%d" % [roundi((atan2(float(s["b"]), float(s["a"])) / fan + 0.5) * (float(F["lines"]) - 1.0)), roundi((far - 0.6) / float(F["step"]))]
				# (a field of clean spikes that shoots up in a wave outward, leaning away from him: waist high near him, over the hero's head in its middle, no two beside one another alike; it breaks off from the near end)
				var last := key.get_slice(",", 1) == "10"
				var row := far / (0.6 + (float(F["steps"]) - 1.0) * float(F["step"]))
				var odd := _h(float(s["a"]), float(s["b"]))
				var tall := (28.0 + 50.0 * sin(PI * clampf(row * 0.86 + 0.02, 0.0, 1.0)) + (16.0 if last else 0.0)) * (0.78 + 0.42 * odd)
				if odd < 0.2:
					tall *= 0.55
				so += Vector2(15.0 * (_h(float(s["b"]), 7.0) - 0.5), 9.0 * (_h(float(s["a"]), 9.0) - 0.5))
				var up := minf(1.0, u / 0.08) if u < st else 1.0 - (u - st) / 0.25
				var v := posmod(roundi(float(s["a"]) * 3.1 + float(s["b"]) * 5.3), 4)
				var pic := clampi(roundi((tall - 30.0) / 12.0), 0, 4)
				var side := (so - o).normalized().x
				S.thing("spike%d" % pic, (0 if side < 0.0 else 1) if absf(side) > 0.5 else (2 if side < 0.0 else 3), so, so.y, 1.0, up, tall / (30.0 + 12.0 * pic) + 0.14 * c01(1.0 - absf(u - 0.08) / 0.07))
				if not last:
					continue
				S.light(so, 120.0, "frost", 0.5 * up)
				# (where it breaks out, and where it goes down again: snow thrown up over its foot)
				var puff := c01(1.0 - absf(u - 0.05) / 0.22) if u < st else c01(1.0 - absf(u - st - 0.12) / 0.2)
				if puff > 0.05:
					S.smoke(so + Vector2(0, -2), Vector2(74, 24) * (0.7 + 0.5 * c01(u / 0.3)), SNOW, 0.95 * puff, so.y + 9.0)
		"orb":
			_ball(P, S, p, t, o)
		"trap":
			_thorn(P, S, p, t, o, w)
		"fallring", "deathring", "slamring":
			S.light(o, 330.0, "pink" if name == "deathring" else "fire", 0.9 * c01(1.0 - t / dur))
		"scorch":
			var b := K.at(Vector2(p["b"], p["c"]))
			_blown(P, S, p, t, o)
			S.soak(b, 60.0, BURNT, 0.4 * c01((1.9 - t) / 0.9))
		"burst":
			# (the meld gone off in his own hands)
			var L: Array = WS.D()["melds"][str(p["meld"])]["words"]
			var q := o + Vector2(0, -34)
			S.light(o, 330.0, str(L[0]), 1.1 * c01(1.0 - t / 0.5))
			S.light(o, 240.0, str(L[1]), 0.9 * c01(1.0 - t / 0.8))
			for i in 2:
				var kind: String = MAT.get(str(L[i]), "fire")
				S.part(kind, "burst%d" % i if kind != "fire" and kind != "foul" else "blast%d" % i, t * 0.9, o + Vector2(-30 + 60 * i, 12), o.y + 6.0 + i)
				if kind in ["fire", "foul"]:
					if not p.has("spill"):
						p["spill"] = Sail.path(o + Vector2(-110, -14), o + Vector2(110, 20), 24.0, 3.0)
						p["lit"] = Sail.lit(p["spill"], 0.0, 2400.0)
					Sail.burn(S, kind, p["spill"], p["lit"], t, 0.85, 190.0, Vector2(0.8, 0.2), 5.0)
			S.smoke(q, Vector2(90 + 120 * t, 54 + 60 * t), (K.LIGHT[str(L[1])] as Color).lerp(Color.WHITE, 0.45), 1.1 * c01(1.0 - t / dur), o.y + 5.0)
		"eruption", "hailstorm", "thunder", "avalanche", "scald", "blight", "fumes", "wildfire", "frostbite", "contagion":
			_meld_stand(P, S, p, name, t, o, w)
	S.end()


## The storm's ball: a shell of torn dark light, black iron turning in it.
static func _ball(P, S, p: Dictionary, t: float, o: Vector2) -> void:
	var life := float(WS.TU("bolt")["life"])
	if t > life:
		var u := (t - life) / 0.45
		S.light(o, 420.0, "lightning", 1.2 * c01(1.0 - u))
		S.smoke(o + Vector2(0, -52), Vector2(60 + 130 * u, 46 + 80 * u), CLOUD, 1.0 - u, o.y + 4.0)
		return
	var sw := WS.orb_swell(t, float(p.get("bs", -1.0)))
	var r := (40.0 + 15.0 * sw) * minf(1.0, 0.35 + t / 0.5)
	var q := ball_at(p, t)
	S.dim(o, (44.0 + 14.0 * sw) * minf(1.0, 0.4 + t), 0.62)
	if t - float(p["d"]) < 0.2:
		S.light(K.at(Vector2(p["b"], p["c"])), 330.0, "lightning", 1.3 * c01(1.0 - (t - float(p["d"])) / 0.2))
	S.light(o, 150.0 + 90.0 * sw, "lightning", 0.8 + 0.12 * sin(P._clock * 21.0) + 0.3 * sw)
	S.patch("light", q, Vector2(r, r) * 2.4, Color(K.LIGHT["lightning"], 0.4), 2)
	S.thing("ball%d" % (1 if sw > 0.35 else 0), floori(P._clock * (10.0 + 6.0 * sw)) % 5, q, o.y + 7.0, 1.0, 1.0, r / (49.0 if sw > 0.35 else 40.0))


static func ball_at(p: Dictionary, t: float) -> Vector2:
	return _o(p) + Vector2(0, -76.0 + 4.0 * sin(t * 3.0))


## A trap: its seed flying to where it falls; its thorns laid open; a step too near, and it snaps over whoever is there, and stinks.
static func _thorn(P, S, p: Dictionary, t: float, o: Vector2, w: Vector2) -> void:
	var SP: Dictionary = WS.A("SPORE")
	if t < 0.0:
		if not p.has("t0"):
			p["t0"] = minf(t, -0.05)
			var m = p.get("src")
			p["hx"] = hand(m, "poison", 0.95) if m != null and is_instance_valid(m) else o
		var u := c01(1.0 - t / float(p["t0"]))
		var a: Vector2 = p["hx"]
		var q := a.lerp(o, u) + Vector2(0, -170.0 * u * (1.0 - u))
		S.thing("pod", floori(P._clock * 14.0) % 5, q, maxf(a.y, o.y) + 1.0)
		S.shadow("pod", 0, a.lerp(o, u) + Vector2(0, 40.0 * (1.0 - u)), 0.8, 0.4)
		return
	var sp := float(p["a"])
	var swell := float(WS.TU("spore")["swell"])
	var fade := 1.0 if sp != 0.0 else c01((float(p["dur"]) - t) / 0.7)
	S.soak(o, 34.0 * minf(1.0, 0.4 + t), ROTTEN, 0.85 * fade)
	if sp == 0.0:
		var grow := t / float(SP["sprout"])
		S.light(o, 46.0, "poison", (0.45 + 0.16 * sin(t * 5.0 + w.x)) * fade * minf(1.0, grow))
		S.thing("pstone", mini(3, floori((0.5 + 0.5 * sin(t * 4.0 + w.x)) * 4.0)), o, o.y - 30.0, fade, 1.0, minf(1.0, 0.55 + 0.45 * grow))
		if grow < 1.6:
			S.smoke(o, Vector2(30 + 20 * grow, 12 + 6 * grow), SMOKE, 0.8 * (1.0 - grow / 1.6), o.y + 1.0)
		return
	var u := t - sp
	if u < swell:
		S.light(o, 80.0, "poison", 1.0)
		S.thing("pstone", 4 + mini(1, floori(u / swell * 2.0)), o, o.y - 30.0, 1.0, 1.0, 1.0 + 0.12 * u / swell)
		return
	var v := (u - swell) / float(WS.TU("spore")["long"])
	var a := c01((1.0 - v) * 3.0)
	S.thing("pstone", 6, o, o.y - 30.0, a)
	var R := float(WS.TU("spore")["cloud"]["r"]) * 44.0
	# (the stone cracks, light comes up from under it, and the cloud swells up out of it: the hand that made the fumes, Poison's own green)
	S.light(o, 62.0, "poison", 1.0 * c01(1.0 - v * 1.4))
	S.patch("light", o + Vector2(0, -8), Vector2(26, 34) * (1.0 - 0.5 * v), Color(0.72, 1.0, 0.35, 0.9 * c01(1.0 - v * 2.2)), 0, o.y + 2.0)
	S.soak(o, R * 0.9, ROTTEN, 0.6 * a)
	# (103 dots by 87 in his pick)
	S.lobes(3, o + Vector2(0, 6), 69.0, w.x * 3.0 + w.y, c01(1.0 - pow(1.0 - c01(v * 3.4), 2.4)), c01((v - 0.45) / 0.55))


## CONTAGION'S CARPET: the sickness itself, over every place it has come to, by the very times its harm goes by.
static func _carpet(S, lay: Dictionary, mid: Vector2, R: float, t: float, left: float) -> void:
	var G: Dictionary = lay.get("grid", {})
	if G.is_empty():
		return
	var n := int(G["n"])
	if not G.has("map"):
		var im := Image.create(n, n, false, Image.FORMAT_RF)
		for k in n * n:
			im.set_pixel(k % n, k / n, Color(minf(99.0, float(G["at"][k])) if int(G["from"][k]) >= 0 or float(G["at"][k]) < 50.0 else 99.0, 0, 0))
		G["map"] = ImageTexture.create_from_image(im)
	var s = S.patch("sick", mid, Vector2(R * 46.0, R * 23.0), Color.WHITE)
	if s != null:
		s.material.set_shader_parameter("when", G["map"])
		s.material.set_shader_parameter("grid", Vector3(float(G["x0"]) - 12.0, float(G["y0"]) - 12.0, float(G["size"]) * n))
		s.material.set_shader_parameter("now", t)
		s.material.set_shader_parameter("lasts", float(WS.A("CONTAGION")["sick"]))
		s.material.set_shader_parameter("left", left)


## POISON LOOSE: torn flat veils over one another, creeping over the paving, knee high, seen through.
static func _veils(S, o: Vector2, r: float, a: float, seed: float) -> void:
	if a <= 0.05:
		return
	S.soak(o, r * 0.95, Color("#8a9440"), 0.5 * a)
	S.patch("veil", o, Vector2(r * 1.1, r * 0.52), Color(fposmod(seed * 0.37, 1.0), 0, 0, 0.95 * a))
	S.patch("veil", o + Vector2(r * 0.08, -9.0), Vector2(r * 0.9, r * 0.40), Color(fposmod(seed * 0.61 + 0.3, 1.0), 0, 0, 0.9 * a), 0, o.y - r * 0.1)
	S.patch("veil", o + Vector2(-r * 0.1, -4.0 + r * 0.14), Vector2(r * 0.85, r * 0.30), Color(fposmod(seed * 0.83 + 0.6, 1.0), 0, 0, 0.72 * a), 0, o.y + r * 0.3)


## HE WRITES HIS WORD ON THE AIR, stroke by stroke, the bare symbol, before his open hand; it burns there; then what it makes comes out of it (“just the symbol carved into it ... have him like create it”).
## Where it stands (canvas), `t` seconds into the word's move, once it goes: Power's out over the hero, Flame's straight up, Frost's into the floor before him, Lightning's swells, Poison's bursts.
const GOES := {"power": ["POWER", "cast"], "flame": ["FIRE", "burst"], "frost": ["FROST", "hit"], "lightning": ["BOLT", "crack"], "poison": ["SPORE", "burst"]}


static func rune_at(m, id: String) -> Vector2:
	var W: Dictionary = WS.A(GOES[id][0])
	var h := hand(m, id, (float(W["write"][0]) + float(W["write"][1])) * 0.5)
	var o := K.at(m.world)
	return h + Vector2(16.0 if h.x >= o.x else -16.0, -14.0)


static func _his_rune(P, S, m, id: String, t: float, o: Vector2) -> void:
	if not GOES.has(id):
		return
	var W: Dictionary = WS.A(GOES[id][0])
	var w0 := float(W["write"][0])
	var w1 := float(W["write"][1])
	var go := float(W[GOES[id][1]])
	if t < w0:
		return
	var q := rune_at(m, id)
	var dy := o.y + 46.0
	var burn := 12 + floori(P._clock * 12.0) % 4
	var word: String = WORDS[id]
	if t < go:
		S.patch("light", q, Vector2(74, 64), Color(K.LIGHT[word], 0.4 * c01((t - w0) / 0.3)), 2)
		var i := clampi(floori((t - w0) / (w1 - w0) * 12.0), 0, 11) if t < w1 else burn
		S.thing("r_" + id, i, q, dy, 1.0, 1.0, 1.0 + (0.12 * sin((t - w1) * 40.0) * c01((t - w1) * 6.0) if t > w1 else 0.0))
		return
	var u := t - go
	match id:
		"power":
			var to := K.at(m.h2.hammer_at(m)) + Vector2(0, -190)
			if u < 0.26:
				var e := smoothstep(0.0, 0.16, u)
				S.thing("r_power", burn, q.lerp(to, e) + Vector2(0, -60.0 * e * (1.0 - e)), maxf(dy, to.y + 200.0), c01((0.26 - u) / 0.08), 1.0, 1.0 + 0.5 * e)
		"flame":
			if u < 0.5:
				S.thing("r_flame", burn, q + Vector2(0, -1500.0 * u * u - 260.0 * u), dy)
		"frost":
			var f := Vector2(float(m.h2.a1.get("fx", m.face.x)), float(m.h2.a1.get("fy", m.face.y)))
			if u < 0.16:
				S.thing("r_frost", burn, q.lerp(K.at(m.world + f * 1.7), pow(u / 0.12, 2.0) if u < 0.12 else 1.0), dy, c01((0.16 - u) / 0.05))
		"lightning":
			if u < 0.16:
				S.thing("r_lightning", burn, q, dy, c01((0.16 - u) / 0.1), 1.0, 1.0 + 4.0 * u)
		"poison":
			if u < 0.4:
				S.patch("light", q, Vector2(60, 50) * (1.0 + 2.0 * u), Color(K.LIGHT["poison"], 0.8 * (1.0 - u / 0.4)), 2)


## What his moves hold up and throw.
static func _moves_stand(P, S, p: Dictionary) -> void:
	var m = _live(p)
	if m == null:
		return
	var id: String = m.h2._id().substr(7)
	var t := float(m.h2.act["t"])
	var a: Dictionary = m.h2.a1
	var f := Vector2(float(a.get("fx", m.face.x)), float(a.get("fy", m.face.y)))
	var o := K.at(m.world)
	var ck: float = P._clock
	var H: Array = Hall.of_act(id, t)
	if not H.is_empty():
		Hall.ask(P, S, H[0], H[1], m.world)
	_his_rune(P, S, m, id, t, o)
	match id:
		"charge":
			var L0 := float(WS.A("CHARGE")["launch"][0])
			if t > L0 and t < L0 + 0.9:
				for i in 3:
					var u := fposmod(t * 3.4 + i / 3.0, 1.0)
					var q := K.at(m.world - f * (1.0 + 1.6 * u))
					S.smoke(q + Vector2(0, -10.0 - 12.0 * u), Vector2(34 + 26 * u, 17 + 14 * u), SMOKE, 0.95 * (1.0 - u), q.y - 4.0)
			elif t < L0 and t > 0.3:
				var q := K.at(m.world - f * 1.1)
				S.smoke(q + Vector2(0, -6), Vector2(36, 15), SMOKE, 0.7, q.y - 2.0)
		"stomp":
			var hit := float(WS.A("STOMP")["hit"])
			if t > 0.2 and t < hit:
				S.dim(K.at(m.world + f * 1.2), 40.0 + 62.0 * c01((t - 0.2) / (hit - 0.3)), 0.5)
		"power":
			var PW: Dictionary = WS.A("POWER")
			if t < float(PW["cast"]) - 0.2:
				return
			# (the rune goes out over the hero, and out of it the hammer: upright, the top of its head first, over its shadow, straight down three times. He is seen before it: it stands behind him)
			var q := K.at(m.h2.hammer_at(m))
			var up := 150.0
			var pic := 0
			for s in WS.D()["slams"]:
				var u := t - float(s)
				if u > -0.16 and u <= 0.0:
					up = 150.0 * (1.0 - pow(1.0 + u / 0.16, 2.0))
					pic = 1 if u < -0.08 else 2
				elif u > 0.0 and u < 0.2:
					up = 0.0
					pic = 3
				elif u >= 0.2 and u < 0.42 and s != WS.D()["slams"][2]:
					up = 150.0 * smoothstep(0.2, 0.42, u)
					pic = 2
			var gone := c01((t - float(WS.D()["slams"][2]) - 0.3) / 0.35)
			var born := c01((t - float(PW["cast"]) - 0.12) / 0.14)
			var low := 1.0 - up / 150.0
			if born > 0.0:
				if not AF.own():
					S.dim(q, (40.0 + 26.0 * low) * born, (0.3 + 0.35 * low) * (1.0 - gone))
				S.light(q, 110.0, "fire", (0.3 + 0.5 * low) * (1.0 - gone))
				S.thing("ham", 1 if up < 60.0 or pic == 3 else 0, q + Vector2(1.6 * sin(t * 61.0) if up > 120.0 else 0.0, -up + (6.0 if up < 1.0 else 0.0)), q.y + 9.0, 1.0 - gone, 1.0, (0.35 + 0.65 * born) * HAMMER_BIG)
			if t < 3.0:
				S.light(o, 150.0, "power", 0.4)
		"flame":
			if t > 0.2 and t < 1.5:
				S.light(o, 200.0, "fire", 0.85 * c01((t - 0.2) / 0.4) * c01((1.5 - t) / 0.4))
		"frost":
			if t > 0.15 and t < 1.5:
				S.light(o, 220.0, "frost", 0.9 * c01((t - 0.15) / 0.4) * c01((1.5 - t) / 0.4))
				var u := t - float(WS.A("FROST")["hit"])
				if u > 0.0:
					S.smoke(K.at(m.world + f * 1.6), Vector2(50 + 60 * u, 18), SNOW, c01(1.0 - u / 0.5), o.y + 30.0)
		"lightning":
			if t > 0.25 and t < 1.2:
				S.light(o, 260.0, "lightning", (0.7 + 0.5 * _h(_tick(P, 14.0), 3.0)) * c01((t - 0.25) / 0.2) * c01((1.2 - t) / 0.3))
		"poison":
			if t > 0.2 and t < 1.4:
				S.light(o, 170.0, "poison", 0.75 * c01((t - 0.2) / 0.3) * c01((1.4 - t) / 0.4))
		"meld":
			_meld_made(P, S, m, t, o)
			var hangs := float(AR.MELD["its"][1]) - 0.3
			if m.h2.meld_of() == "frostbite" and t > hangs:
				_wreath(S, o, float(WS.TU2("frostbite")["eye"]), 0.15 + 0.85 * c01((t - hangs) / 0.7), ck)
		"death":
			_he_ends(P, S, m, t, o)


## HIS END, one thing after another: struck; the bolts climb him and his signs run up out of his skin, more and more; his shade drawn in (wsboss_anew.gd); all light runs to him and he is crushed to a
## point; dark for half a second, the hall only just to be seen; the burst; his signs over the whole floor, out one by one; the staff falls last.
static func _he_ends(P, S, m, t: float, o: Vector2) -> void:
	var D: Dictionary = WS.A("DEATH")
	var heart := o + Vector2(-4, -42)
	var burst := float(D["burst"])
	var over := smoothstep(float(D["over"][0]), float(D["over"][1]), t)
	var tk := floori(P._clock * 15.0)
	# (the hall dims as its light runs to him, and is dark; it comes back while the signs go out)
	var dim := 0.5 * smoothstep(1.2, 2.5, t) + 0.24 * smoothstep(float(D["dark"][0]), float(D["dark"][0]) + 0.12, t) if t < burst else 0.34 * (1.0 - smoothstep(burst + 0.9, burst + 1.9, t))
	if dim > 0.01:
		S.shade_all(o, dim)
	if t < float(D["implode"][1]):
		S.light(o, 150.0 + 190.0 * over, "pink", 0.35 + 0.8 * over)
		if t > float(D["struck"]):
			var k := c01((t - 0.3) / 0.5) * c01((float(D["implode"][1]) - t) / 0.1)
			S.thing("climb0", tk % 6, o, o.y - 1.0, k)
			S.thing("climb1", (tk * 5 + 2) % 6, o, o.y, k, 1.0, 1.0, 2)
			S.patch("light", heart, Vector2(70, 84) * (0.6 + 0.8 * over), Color(K.LIGHT["pink"], 0.55 * over), 2)
		for i in roundi(4.0 + 26.0 * over):
			var u := fposmod(_h(i, 4.0) + t * (0.8 + 0.5 * _h(i, 5.0)), 1.0)
			if t < 0.4 and i > 3:
				break
			var g := TAU * _h(i, 6.0) + 2.2 * u
			var r := 7.0 + 12.0 * u + 30.0 * u * u * (0.4 + _h(i, 7.0))
			S.thing("sign%d_%d" % [i % 6, 1 if i % 5 == 0 else 0], 0 if u < 0.6 else (1 if u < 0.8 else 2), heart + Vector2(3.0 + cos(g) * r, 34.0 - 26.0 * _h(i, 8.0) - 92.0 * u + sin(g) * r * 0.35), o.y, 1.0, 1.0, 1.0, 2)
	elif t < burst:
		# (one point of light)
		S.patch("light", heart, Vector2(26, 26), Color(1.0, 0.6, 0.5, 0.9), 2)
		S.patch("light", heart, Vector2(9, 9), Color(1.0, 1.0, 1.0, 1.3), 2)
	else:
		_he_is_gone(S, o, t - burst)


static func _he_is_gone(S, o: Vector2, v: float) -> void:
	var b := o + Vector2(-4, -42)
	S.light(o, 620.0, "pink", 1.3 * c01(1.0 - v / 1.3))
	if v < 0.5:
		S.light(o, 200.0, "fire", 1.2 * (1.0 - v / 0.5))
		S.patch("light", b, Vector2(210, 150) * (0.4 + v), Color(1.0, 0.62, 0.7, 1.2 * (1.0 - v / 0.5)), 2)
	# (THE POINT GOES OUT AS ONE RING through the joints of the whole paving, pink to gold; as it passes, out of the joints his signs rise, tiny, and blink out one by one)
	var reach := RING_OUT * v
	for q in K.pic_list("left"):
		var w := _sign_at(q)
		var from: float = w.distance_to(_tile_of(o)) / RING_OUT
		var u := v - from
		var left := 0.55 * from + float(q[2]) * 0.86 - v
		if u <= 0.0 or left <= 0.0:
			continue
		var at := K.at(w) + Vector2(1.6 * sin(v * 5.0 + float(q[0])), -4.0 - 22.0 * (1.0 - pow(1.0 - c01(u / 1.1), 2.0)) - 5.0 * u)
		# (each flickers once before it goes)
		if left < 0.34 and left > 0.24:
			continue
		var heat := 3 if u < 0.1 else (2 if left < 0.14 else (0 if u > 0.4 else 1))
		S.thing("sign%d_%d" % [int(q[4]), int(q[5])], heat, at, K.at(w).y, c01(left / 0.08), 1.0, 1.0, 2)
	if reach < 17.0:
		S.light(o, 200.0 + 300.0 * v, "pink", 0.5 * c01(1.0 - v / 0.9))


## How fast the ring runs, tiles a second; where one of his signs rises: at a joint of the paving somewhere on the round floor.
const RING_OUT := 15.0


static func _tile_of(o: Vector2) -> Vector2:
	return Vector2(o.x / 32.0 + o.y / 16.0, o.y / 16.0 - o.x / 32.0) * 0.5


static func _sign_at(q: Array) -> Vector2:
	var r := sqrt(fposmod(float(q[1]) * 0.731, 1.0)) * 6.9 + 0.5
	var w := Vector2(12, 12) + Vector2.from_angle(float(q[0]) * 1.7) * r
	# (on the ring's own joint nearest to it)
	var d := w - Vector2(12, 12)
	var k := roundf((d.length() - 2.3) / 0.9)
	return Vector2(12, 12) + d.normalized() * clampf(2.3 + 0.9 * k, 0.85, 7.7)


## THE MELD BEING MADE: the word on his tongs, the word in his shade's hand, brought together, and driven down.
static func _meld_made(P, S, m, t: float, o: Vector2) -> void:
	var M: Dictionary = AR.MELD
	var id: String = m.h2.meld_of()
	if id == "":
		return
	var L: Array = WS.D()["melds"][id]["words"]
	var list := "meldhigh" if int(m.h2.a1.get("high", 0)) != 0 else "hailstorm"
	var q := _held(m, list, t)
	var s := its_word(m, t)
	var dy := o.y + 46.0
	if t < float(M["melded"]):
		# (hers comes first: Power is held by the shade, whoever's it is written as: a hammer is for the one who can lift it)
		var mine := str(L[0])
		var its := str(L[1])
		if mine == "power":
			mine = str(L[1])
			its = "power"
		var ka := c01((t - float(M["write"][0])) / 0.4)
		var kb := c01((t - float(M["its"][0])) / 0.45)
		var e := smoothstep(float(M["hold"][1]), float(M["meet"]), t)
		var hang := t > float(M["hold"][0]) and t < float(M["hold"][1])
		var hurt := c01(1.0 - (t - float(m.h2.act.get("struckAt", -9.0))) / 0.18)
		var pulse := 1.0 + (0.1 * sin(P._clock * 26.0) if hang else 0.0) + 0.35 * hurt
		var mid := _meets(m, list, t, q, s)
		# (they hang, his at his hand and its at its own; then they wheel round one another, closer and faster, and meet)
		var spin := e * e * 7.5
		var a := mid + (q - mid).rotated(spin) * (1.0 - e)
		var b := mid + (s - mid).rotated(spin) * (1.0 - e)
		word(P, S, mine, a, dy, ka * pulse, hurt, t - float(M["write"][0]), 0.52, "r_")
		word(P, S, its, b, dy - 1.0, kb, 0.0, t - float(M["its"][0]), 0.5, "q_")
		S.light(o + Vector2((q - o).x, 0), 230.0, mine, 0.75 * ka + 0.4 * hurt)
		S.light(o + Vector2((s - o).x * 0.8, 14), 250.0, its, 0.75 * kb)
		if e > 0.0:
			# (as they meet it is the brightest thing in the hall)
			var both: Color = (K.LIGHT[mine] as Color).lerp(K.LIGHT[its], 0.5)
			S.patch("light", mid, Vector2(210, 170) * e, Color(both, 0.62 * e), 2)
			S.patch("light", mid, Vector2(58, 50) * e, Color(1.0, 0.95, 0.88, 1.0 * e), 2)
			S.light(o, 460.0 * e, mine, 0.9 * e)
	elif t < float(M["slam"]) + 0.12:
		var c: Color = (K.LIGHT[str(L[0])] as Color).lerp(K.LIGHT[str(L[1])], 0.5)
		# (the meld's own rune, over him; then driven down into the floor by his staff)
		var from := _meets(m, list, float(M["meet"]), _held(m, list, float(M["meet"])), its_word(m, float(M["meet"])))
		var dn := c01((t - float(M["slam"]) + 0.09) / 0.09)
		var g := from.lerp(o + Vector2((stone(m, list, float(M["slam"])) - o).x * 0.8, 10.0), dn * dn)
		S.patch("light", g, Vector2(170, 140), Color(c, 0.6), 2)
		S.thing("m_" + id, floori(P._clock * 14.0) % 3, g, dy + 40.0, c01((float(M["slam"]) + 0.12 - t) / 0.1), 1.0, 1.0 + 0.5 * c01(1.0 - (t - float(M["melded"])) / 0.08))
		S.light(o, 380.0, str(L[0]), 1.0)
		S.light(o, 300.0, str(L[1]), 0.9)
	else:
		var k := c01(1.0 - (t - float(M["slam"]) - 0.12) / 0.8)
		S.light(q, 360.0, str(L[0]), 0.9 * k)
		S.light(q, 260.0, str(L[1]), 0.8 * k)


## Where he holds the first word: off his open hand, on the side away from him.
static func _held(m, list: String, t: float) -> Vector2:
	var h := hand(m, list, t)
	return h + Vector2(16.0 if h.x >= K.at(m.world).x else -16.0, -16.0)


## Where the two meet: over his head, between him and his shade.
static func _meets(m, _list: String, _t: float, _q: Vector2, _s: Vector2) -> Vector2:
	return K.at(m.world) + Vector2(0, -150.0)


## A word held up: its bare symbol, written stroke by stroke (`since` it was begun, `long` it takes), then burning. `pre`: his ("r_") or his shade's greater ("q_").
static func word(P, S, w: String, q: Vector2, dy: float, k: float, hurt: float, since: float, long: float, pre: String) -> void:
	if since < 0.0:
		return
	var id := "flame" if w == "fire" else w
	var i := clampi(floori(since / long * 12.0), 0, 11) if since < long else 12 + floori(P._clock * 12.0) % 4
	S.patch("light", q, Vector2(74, 64) * (1.0 if pre == "r_" else 1.5), Color(K.LIGHT[w], 0.4 * c01(since / 0.3)), 2)
	S.thing(pre + id, i, q, dy, 1.0, 1.0, 0.8 + 0.2 * k)
	if hurt > 0.0:
		S.smoke(q, Vector2(40, 34) * k, Color.WHITE, hurt, dy + 1.0)


static func _meld_stand(P, S, p: Dictionary, name: String, t: float, o: Vector2, w: Vector2) -> void:
	var lay: Dictionary = p.get("lay", {})
	var spots: Array = lay.get("spots", [])
	var dur := float(p["dur"])
	var end := c01((dur - t) / 0.8)
	var ck: float = P._clock
	var f := Vector2(p["fx"], p["fy"])
	var Pl := WS.place()
	var C := Vector2(Pl["cx"], Pl["cy"])
	var R := float(Pl["floor"])
	var mid := K.at(C)
	# (both its words on the hall, for as long as it is at work)
	for q in WS.D()["melds"][name]["words"]:
		Hall.ask(P, S, str(q), 0.85 * c01(t / 0.5) * end, w)
	match name:
		"eruption":
			var E: Dictionary = WS.A("ERUPT")
			for v in spots:
				var u := t - float(v["t"])
				var q := K.at(Vector2(v["x"], v["y"]))
				if not AF.inside(q, 7.8):
					continue
				if u > -0.62 and u < 0.0:
					var k := 1.0 + u / 0.62
					S.light(q, 74.0 * k, "fire", k)
				elif u >= 0.0 and u < float(E["hold"]) + float(E["cool"]):
					# (the vents go up one behind another, away from him, no two of a height)
					var n := int(v["k"])
					var h: float = [0.5, 0.86, 0.66, 1.08, 0.8][n % 5] * (0.9 + 0.25 * _h(n, 6.0)) * Sail.room(S, q)
					var great := h > 0.72
					S.light(q, 110.0, "fire", 0.8 * c01(1.0 - u / 1.5))
					S.soak(q, 30.0, BURNT, 0.8 * c01((2.0 - u) / 0.6))
					S.part("fire", "column", u, q + Vector2(0, 8), q.y + 3.0, h)
					if h > 0.85:
						S.part("fire", "blast%d" % (n % 2), u - 0.03, q + Vector2(0, 10), q.y + 4.0, 0.8)
					if u > 0.75:
						S.part("great", "low%d" % (n % 3), u + n, q + Vector2(0, 8), q.y + 4.0, 0.55 * c01((float(E["hold"]) + float(E["cool"]) - u) / 0.5), 1.0, true)
		"hailstorm":
			S.soak(mid, R * 47.0, RIME, 0.35 * c01(t / 1.0) * end)
			S.light(mid, R * 44.0, "frost", 0.3 * end)
			_storm(P, S, mid, t, c01(t / 0.7) * c01((float(WS.A("HAIL")["gone"][0]) + 0.6 - t) / 0.6), _struck(spots, t, true))
			var H: Dictionary = WS.A("HAIL")
			for s in spots:
				var u := t - float(s["t"])
				var q := K.at(Vector2(s["x"], s["y"]))
				if int(s.get("r", 0)) == 2:
					if u > -float(H["boltWarn"]) and u < 0.4:
						S.light(q, 90.0 + (130.0 if u > 0.0 else 0.0), "lightning", c01(1.0 + u / float(H["boltWarn"])) if u < 0.0 else 1.1 * (1.0 - u / 0.4))
					continue
				var v := int(s["k"]) % 6
				if u > -float(H["fall"]) - float(H["warn"]) and u < 0.0:
					S.dim(q, 5.0 + 11.0 * c01(1.0 + u / 0.8), 0.55)
				if u > -float(H["fall"]) and u < 0.0:
					S.thing("hail", [1, 2, 4, 5, 2, 5][v], q + Vector2(0.16, -1.0) * 300.0 * (-u / float(H["fall"])), q.y, 1.0, 1.0, 1.15)
				elif u >= 0.0 and u < 0.2:
					S.smoke(q + Vector2(0, -3), Vector2(19 + 40 * u, 9 + 14 * u), SNOW, 1.0 - u / 0.2, q.y + 1.0)
		"thunder":
			_storm(P, S, mid, t, c01(t / 0.6) * end, _struck(spots, t, false))
			for s in spots:
				var warn := float(s.get("r", 0.6))
				var u := t - float(s["t"])
				if u < 0.0:
					continue
				var after := u - warn
				var q := K.at(Vector2(s["x"], s["y"]))
				if after < 0.0:
					S.light(q, 60.0 + 60.0 * u / warn, "lightning", 0.8 * u / warn)
				elif after < 0.8:
					S.light(q, 360.0 if str(s.get("aim", "")) != "feet" else 520.0, "lightning", 1.2 * c01(1.0 - after / 0.6))
					# (for a tenth of a second it lights the stairs, the galleries, the bellies of the clouds, and one side of everybody)
					if after < 0.17:
						var flash := 1.0 if after < 0.1 else 0.45
						AF.flash(q + Vector2(0, -90), flash)
						_rimmed(S, q, flash)
					S.smoke(q, Vector2(50 + 90 * after, 20 + 20 * after), SMOKE, 0.9 * (1.0 - after / 0.8), q.y + 4.0)
		"avalanche":
			_avalanche(P, S, p, lay, t, f, C, R)
		"contagion":
			S.light(mid, R * 40.0, "poison", 0.35 * end)
			_carpet(S, lay, mid, R, t, end)
			for s in spots:
				var u := t - float(s["t"])
				var q := K.at(Vector2(s["x"], s["y"]))
				if u > -0.3:
					S.light(q, 130.0, "poison", 0.9 * c01(1.0 - u / 2.5))
					S.soak(q, 64.0 * c01((u + 0.3) / 0.3), ROTTEN, 0.9 * c01((3.0 - u) / 0.8))
		"scald":
			var SC: Dictionary = WS.A("SCALD")
			var flash := float(SC["flash"])
			var hang := flash + float(SC["hang"])
			S.soak(o, 122.0, RIME.lerp(Color("#f08a78"), c01((t - float(SC["heat"][0])) / 0.6)), 1.25 * c01(t / 0.3) * c01((flash + 0.3 - t) / 0.3))
			if t > float(SC["heat"][0]) and t < flash:
				S.light(o, 190.0, "fire", c01((t - float(SC["heat"][0])) / 0.6))
			# (steam begins to rise off it, thread by thread)
			if t > float(SC["heat"][0]) and t < flash + 0.1:
				for i in 12:
					var g := TAU * _h(i, 41.0)
					var v := fposmod(t * 1.7 + _h(i, 42.0), 1.0)
					S.smoke(o + Vector2(cos(g) * 96.0 * _h(i, 43.0), sin(g) * 46.0 * _h(i, 43.0) - 40.0 * v), Vector2(15 + 12 * v, 20 + 14 * v), STEAM, 0.9 * (1.0 - v) * c01((t - float(SC["heat"][0])) / 0.3), o.y + sin(g) * 46.0)
			if t > flash - 0.1 and t < hang:
				var a := c01((t - flash + 0.1) / 0.25) * c01((hang - t) / 0.6)
				# (the ice he laid goes up as steam)
				_steam(P, S, o, w, f, t, a)
			for kind in ["fire", "frost"]:
				var B := WM.scald_beam_at(t, kind)
				if B.is_empty():
					continue
				var d := _beam_way(f, float(B["ang"]))
				var far := WS.to_edge(w.x, w.y, d.x, d.y, 0.0)
				var a := K.at(w + d * 0.35)
				var b := K.at(w + d * far)
				var gone := t - float(SC["beams"][0])
				if gone > 0.0:
					var sw = S.patch("swept_" + kind, mid, Vector2(R * 46.0, R * 23.0), Color(1, 1, 1, 1))
					if sw != null:
						sw.material.set_shader_parameter("him", w - Vector2(12, 12))
						sw.material.set_shader_parameter("ang", d.angle())
						sw.material.set_shader_parameter("turn", 1.0 if kind == "fire" else -1.0)
						sw.material.set_shader_parameter("back", clampf(deg_to_rad(float(SC["turn"])) * gone, 0.01, 1.7))
						sw.material.set_shader_parameter("c1", Color("#c8501c") if kind == "fire" else Color("#8fb8d8"))
						sw.material.set_shader_parameter("c2", Color("#ffb648") if kind == "fire" else Color("#e6f5ff"))
				for i in 3:
					S.light(a.lerp(b, 0.25 + 0.3 * i), 120.0, kind, 0.7 * maxf(0.25, float(B["on"])))
				if float(B["on"]) <= 0.0:
					continue
				var hit := K.at(w + d * WS.to_edge(w.x, w.y, d.x, d.y, CURB))
				S.beam(kind, K.at(w + d * 0.35) + Vector2(0, -34), hit + Vector2(0, -16), float(B["on"]))
				_at_curb(S, kind, hit, (hit - K.at(w)).normalized(), t, float(B["on"]))
		"blight":
			var B: Dictionary = WS.A("BLIGHT")
			var k := c01(t / float(B["spread"][1]))
			var at := WS.own(w.x, w.y, f.x, f.y, float(WS.A("BLIGHT_AT")[0]), 0.0)
			# (nothing green beside the rot itself while it warns; the stain comes with the trees)
			var up_ := c01((t - float(B["heave"])) / 0.3) if AF.own() else 1.0
			S.soak(K.at(at), 330.0 * maxf(0.12, k), ROTTEN, 0.8 * end * up_)
			S.light(K.at(at), 330.0 * maxf(0.2, k), "poison", 0.55 * end * up_)
			var n := 0
			for tr in spots:
				n += 1
				var u := t - float(tr["t"])
				# (every other one: few and great, not a wood)
				if u < 0.0:
					continue
				var q := K.at(Vector2(tr["x"], tr["y"]))
				if not AF.inside(q, 7.8):
					continue
				# (ALL OF THEM, as tall as he picked them: they punch up in a wave out from the rune, stand, go grey and lose their limbs, and sink back into the rot)
				var dies := t - WOOD_DIES - 0.45 * _h(n, 5.0)
				var up := minf(1.0, u / 0.16) * (1.0 - smoothstep(0.45, 1.25, dies))
				var big := (0.86 + 0.16 * _h(n, 9.0)) * (1.0 + 0.10 * c01(1.0 - absf(u - 0.17) / 0.10))
				S.dim(q + Vector2(16, 5), 34.0, 0.5 * up)
				S.tree("tree" if dies < 0.0 else "gone", (int(tr["k"]) * 3 + n) % 8, q, up, big)
				S.light(q, 60.0, "poison", 0.5 * up)
			var wood: ShaderMaterial = K.mat("wood")
			if S.P.hero != null and is_instance_valid(S.P.hero):
				wood.set_shader_parameter("hero", K.at(S.P.hero.world))
			wood.set_shader_parameter("him", K.at(p["src"].world) if p.get("src") != null and is_instance_valid(p["src"]) else Vector2(-9999, -9999))
		"fumes":
			for s in spots:
				var q := K.at(Vector2(s["x"], s["y"]))
				var r := float(s.get("r", 1.5)) * WM.fumes_spread_at(s, t) * 45.0
				var boom := t - float(s.get("done", 99.0))
				var g_: float = WM.fumes_spread_at(s, t)
				var whole := float(s.get("r", 1.5)) * 45.0 * 1.12
				# (THE CLOUD, low and broad; it goes up WHOLE as one rolling fireball; black smoke rolls up off it and thins over scorched stones)
				if boom < 0.0 and r > 2.0:
					S.soak(q, r, ROTTEN, 0.6)
					S.dim(q, r * 1.1, 0.2)
					# (the side of it toward a cloud that has just gone up glows of that)
					var warm := 0.0
					var way := Vector2.RIGHT
					for o2 in spots:
						var since := t - float(o2.get("done", 99.0))
						if since > 0.0 and since < 0.85:
							var d := K.at(Vector2(o2["x"], o2["y"])) - q
							var k2 := c01(1.0 - since / 0.85) * c01(1.6 - d.length() / 330.0)
							if k2 > warm:
								warm = k2
								way = d
					S.light(q, r * 1.25, "poison", 0.5 * g_)
					S.gas(int(s["k"]) % 5, q, whole, g_, warm, way)
				elif boom >= 0.0:
					S.soak(q, whole * 1.05, Color("#1a1214"), 1.0 * c01((2.4 - boom) / 1.0))
					if boom < 0.55:
						S.light(q, 330.0, "fire", 1.2 * c01(1.0 - boom / 0.6))
						S.lobes(1, q, whole, float(s["k"]), 1.0, c01(boom / 0.5), c01((0.55 - boom) / 0.1))
					if boom > 0.26 and boom < 2.0:
						S.lobes(2, q + Vector2(0, -8), whole, float(s["k"]) + 3.0, 1.0, c01((boom - 0.26) / 1.74), c01((boom - 0.26) / 0.18))
			# (the spark that goes from one to the next)
			if t > 0.2:
				var next = null
				for s in spots:
					if t < float(s.get("done", 99.0)) and (next == null or float(s["done"]) < float(next["done"])):
						next = s
				if next != null and float(next["done"]) - t < 0.42:
					var u := 1.0 - (float(next["done"]) - t) / 0.42
					var q := o.lerp(K.at(Vector2(next["x"], next["y"])), u) + Vector2(0, -44.0 - 90.0 * u * (1.0 - u))
					S.flame("flame1", ck, q + Vector2(0, 8), maxf(o.y, q.y) + 60.0, 0.6)
		"wildfire":
			var boom := t - WM.wild_boom()
			var paths := _wild_ways(p, lay, spots)
			for s in spots:
				var u := t - float(s["t"])
				var q := K.at(Vector2(s["x"], s["y"]))
				if u > -0.42 and u < 0.0:
					S.light(q, 60.0, "fire", 1.0 + u / 0.42)
				elif u >= 0.0 and boom < 1.2:
					S.soak(q, 36.0, BURNT, 0.9 * c01((1.2 - boom) / 0.5))
					S.light(q, 86.0 if boom < 0.0 else 200.0, "fire", 0.6 if boom < 0.0 else c01(1.0 - boom / 0.9))
			# (a fire that runs along the cracks from one place to the next, low; and all of it stands up at once and falls over: larger here, smaller there)
			for W in paths:
				var s0: float = W[2]
				if t < s0:
					continue
				var way: PackedVector2Array = W[0]
				if boom < 0.0:
					Sail.burn(S, "fire", way, W[1], t, 0.8, 58.0 * float(W[3]), Vector2(W[4], 0.1), float(W[5]))
					Sail.smoulder(S, "fire", way, t, (34.0 + 26.0 * c01(1.0 + boom / 0.5)) * float(W[3]), c01((t - float(W[1][-1])) / 0.3), float(W[5]), 1.0)
				else:
					Sail.burn(S, "fire", way, W[6], boom, 1.3, 215.0 * float(W[3]), Vector2(W[4], 0.2), float(W[5]) + 2.0)
		"frostbite":
			var FB: Dictionary = WS.A("FROSTBITE")
			var on := c01(t / 0.35) * c01((float(FB["gale"][1]) + 0.4 - t) / 0.6)
			var E := float(WS.TU2("frostbite")["eye"])
			_gale(P, S, o, w, mid, R, E, on, ck)


## Wildfire's ways: [its points, when each is lit, when it begins, how large it is, which way it falls, its seed, and when each stands up as the whole goes up].
static func _wild_ways(p: Dictionary, lay: Dictionary, spots: Array) -> Array:
	if p.has("ways"):
		return p["ways"]
	var L: Array = []
	var tied := {}
	var i := 0
	for l in lay.get("links", []):
		var a: Dictionary = spots[int(l[0])]
		var b: Dictionary = spots[int(l[1])]
		tied[int(l[0])] = true
		tied[int(l[1])] = true
		if float(a["t"]) > float(b["t"]):
			var c := a
			a = b
			b = c
		_wild_way(L, Sail.path(K.at(Vector2(a["x"], a["y"])), K.at(Vector2(b["x"], b["y"])), 14.0, i * 3.0), float(b["t"]), i)
		i += 1
	for k in spots.size():
		if not tied.has(k):
			var q := K.at(Vector2(spots[k]["x"], spots[k]["y"]))
			var e := Vector2(38.0, 16.0 * (_h(k, 3.0) - 0.5))
			_wild_way(L, Sail.path(q - e, q + e, 10.0, k * 5.0), float(spots[k]["t"]), 100 + k)
	p["ways"] = L
	return L


static func _wild_way(L: Array, way: PackedVector2Array, from: float, i: int) -> void:
	var up := PackedFloat32Array()
	for k in way.size():
		up.append(0.22 * _h(i, 6.0) + 0.012 * k)
	L.append([way, Sail.lit(way, from, 420.0), from, 0.62 + 0.6 * _h(i, 2.0), 0.9 if _h(i, 4.0) > 0.5 else -0.9, i * 1.7, up])


static func void_(_x) -> void:
	pass


## THE HERO in a bolt's light: the side of him that looks at `q`. It hangs on his own picture and takes his frame right before each picture is drawn, so that it never trails behind him.
static var _rim: Sprite2D = null
static var _rim_till := -1


static func _rimmed(S, q: Vector2, k: float) -> void:
	var hero = S.P.hero
	if hero == null or not is_instance_valid(hero) or hero._sprite == null:
		return
	if _rim == null or not is_instance_valid(_rim) or _rim.get_parent() != hero._sprite:
		_rim = Sprite2D.new()
		_rim.centered = false
		hero._sprite.add_child(_rim)
		if not RenderingServer.frame_pre_draw.is_connected(_rim_on):
			RenderingServer.frame_pre_draw.connect(_rim_on)
	_rim.material = K.mat("rimlit_r" if q.x >= K.at(hero.world).x else "rimlit_l")
	_rim.modulate = Color(1.0, 1.0, 1.0, k)
	_rim_till = Engine.get_process_frames() + 1


static func _rim_on() -> void:
	if _rim == null or not is_instance_valid(_rim):
		RenderingServer.frame_pre_draw.disconnect(_rim_on)
		return
	_rim.visible = Engine.get_process_frames() <= _rim_till
	var h := _rim.get_parent() as Sprite2D
	if _rim.visible and h != null:
		_rim.texture = h.texture
		_rim.offset = h.offset
		_rim.flip_h = h.flip_h
		_rim.region_enabled = h.region_enabled
		_rim.region_rect = h.region_rect


## Whether a stroke has just come down (0 to 1): [how strongly, where on the screen's width].
static func _struck(spots: Array, t: float, hail: bool) -> Array:
	var best := [0.0, 0.0]
	for s in spots:
		if hail and int(s.get("r", 0)) != 2:
			continue
		var u: float = t - float(s["t"]) - (0.0 if hail else float(s.get("r", 0.6)))
		var k: float = c01(1.0 - u / 0.38) if u >= 0.0 else 0.0
		if k > best[0]:
			best = [k, K.at(Vector2(s["x"], s["y"])).x]
	return best


## THE STORM: towers of cloud standing under the upper gallery, behind the floor, none like its neighbour; lit from inside as a stroke comes out of them.
static func _storm(P, S, mid: Vector2, t: float, a: float, hit: Array) -> void:
	var y := _sky_y(P)
	# (the hall flashes as it strikes)
	if float(hit[0]) > 0.55:
		S.shade_all(mid, 0.16 * (float(hit[0]) - 0.55) / 0.45, Color(0.86, 0.86, 1.0))
	for q in [[1, -236.0, -10.0, 0.86, 0.0], [2, 224.0, -4.0, 0.95, 1.7], [0, -76.0, -18.0, 1.0, 3.1], [1, 122.0, 5.0, 0.74, 4.4]]:
		var o := Vector2(mid.x + float(q[1]) + 16.0 * sin(t * 0.42 + float(q[4])), y + float(q[2]) - 40.0 * (1.0 - a))
		var inner := 0.42 * float(_h(floorf(t * 9.0), float(q[4])) > 0.86)
		var near := maxf(c01(1.25 - absf(float(hit[1]) - o.x) / 260.0) * float(hit[0]), inner)
		S.thing("tower", q[0], o, mid.y - 214.0 + float(q[4]), a, 1.0, q[3], 0, Color(1.0 + 1.1 * near, 1.0 + 1.0 * near, 1.0 + 1.25 * near))
		if near > 0.05:
			S.patch("light", o + Vector2(0, -44.0 * float(q[3])), Vector2(120, 74) * float(q[3]), Color(0.78, 0.74, 1.0, 1.1 * near), 0, mid.y - 208.0)
	# (the belly the stroke comes out of lights up round its top)
	if float(hit[0]) > 0.05:
		for z in [[92.0, 30.0, Color(0.80, 0.66, 1.0, 0.8)], [44.0, 17.0, Color(1.0, 0.90, 0.78, 1.0)]]:
			S.patch("light", Vector2(float(hit[1]), y - 26.0), Vector2(z[0], z[1]), Color(z[2], (z[2] as Color).a * float(hit[0])), 0, mid.y - 200.0)
	# (its shade rolls over the paving)
	for i in 4:
		var u := fposmod(t * 0.055 + 0.25 * i, 1.0)
		S.dim(mid + Vector2(-330.0 + 660.0 * u, 74.0 * sin(i * 2.3 + t * 0.2)), 118.0 + 34.0 * _h(i, 88.0), 0.30 * a * sin(PI * u))


## How high the storm hangs (canvas): its flat bellies over his shade's head.
static func _sky_y(P) -> float:
	var y := 384.0 - 196.0
	var m = _him
	if m != null and is_instance_valid(m) and m.h2 != null and not m.h2.in_saddle():
		y = minf(y, K.at(m.world).y + AN.spun(Vector3(-52.0, -10.0, 216.0), m).y)
	return y


## When Blight's trees begin to die (seconds from the slam): they have stood two seconds.
const WOOD_DIES := 3.7
const WOOD_GREY := [Color("#383742"), Color("#504f58"), Color("#88878a")]


## Out of which place of the storm a stroke comes that falls on `q`.
static func _belly(P, q: Vector2) -> Vector2:
	return Vector2(clampf(q.x * 0.86 + 26.0, -300.0, 300.0), _sky_y(P) - 32.0)


## ONE OF THE FUMES' CLOUDS round `o`, `r` wide: a few great billows of unequal size, small ones only at its rim, sulphur in the light, olive in its folds; its lee side torn to wisps that creep over the floor.
static func _fume(P, S, o: Vector2, r: float, seed: float, of: String, a: float) -> void:
	var way := 1.0 if _h(seed, 3.0) > 0.5 else -1.0
	var ck: float = P._clock
	var quick := 3.0 if of == "fumes" else 13.0
	S.dim(o, r * 1.05, 0.45 * a)
	if of == "fumes":
		for i in 4:
			var u := fposmod(ck * 0.22 + 0.25 * i + seed, 1.0)
			var q := o + Vector2(-way * r * (0.75 + 0.95 * u), r * (0.34 * (i - 1.5) / 1.5))
			if AF.inside(q, 7.9):
				S.smoke(q + Vector2(0, -3), Vector2(r * (0.5 + 0.3 * u), 7.0 + 3.0 * _h(i, seed)), Color("#b0a648"), 0.85 * (1.0 - u) * a, q.y - 2.0)
	# [across, down, up (shares of r), size, how lit]
	var L := [[-0.10, -0.16, 0.24, 0.80, 1.06], [0.46, -0.04, 0.05, 0.60, 0.86], [-0.52, 0.06, 0.0, 0.48, 0.72], [0.12, 0.22, 0.0, 0.56, 0.94]]
	for i in 7:
		var g := TAU * (i + 0.7 * _h(i, seed + 4.0)) / 7.0
		L.append([cos(g) * (0.86 + 0.16 * _h(i, seed + 5.0)), sin(g) * 0.42, 0.0, 0.17 + 0.13 * _h(i, seed + 6.0), 0.66 + 0.3 * _h(i, seed + 7.0)])
	for i in L.size():
		var b: Array = L[i]
		var z: float = b[3] * (0.88 + 0.24 * _h(i, seed + 8.0))
		var q := o + Vector2(way * float(b[0]) * r, float(b[1]) * r + 8.0)
		var great := i < 4
		S.cloud(of, "puff%d" % (4 + (i + int(seed)) % 2 if great else i % 4), floori(ck * quick + i * 1.3) % 4, q + Vector2(0, -float(b[2]) * r + 2.0 * sin(ck * 1.4 + i)), q.y, a, z * r / (52.0 if great else 34.0), b[4])


## Whether what stands at `q` would hide the hero.
static func _before(S, q: Vector2) -> bool:
	var hero = S.P.hero
	if hero == null or not is_instance_valid(hero):
		return false
	var h: Vector2 = K.at(hero.world)
	return q.y > h.y and q.y < h.y + 110.0 and absf(q.x - h.x) < 46.0


## How much of a cloud's puff may be seen, its foot at `q`, `up` over it: little where the hero is behind it.
static func _veiled(S, q: Vector2, up: float, r: float) -> float:
	var hero = S.P.hero
	if hero == null or not is_instance_valid(hero):
		return 1.0
	var h: Vector2 = K.at(hero.world)
	if h.y > q.y or absf(h.x - q.x) > r + 16.0 or h.y - 46.0 > q.y or h.y < q.y - up - r * 1.5:
		return 1.0
	return 0.0 if absf(h.x - q.x) < r * 0.55 + 10.0 else 0.35


## SCALD'S STEAM: one great heaped cloud as high as his shade's shoulders, only its head and the ring of its staff looking out; both beams light it from within.
static func _steam(P, S, o: Vector2, w: Vector2, f: Vector2, t: float, a: float) -> void:
	S.dim(o + Vector2(-14, 4), 132.0, 0.4 * a)
	var ways: Array = []
	for kind in ["fire", "frost"]:
		var B := WM.scald_beam_at(t, kind)
		if not B.is_empty():
			var d := _beam_way(f, float(B["ang"]))
			ways.append([(K.at(w + d) - o).normalized(), Color(1.28, 0.80, 0.42) if kind == "fire" else Color(0.62, 0.90, 1.22), 0.45 + 0.55 * float(B["on"])])
	# (great heads and small, no two rows alike, leaning to one side; the lowest in their own shade; the front ones before him and his shade)
	var i := 0
	for row in [[13, 128.0, 0.0, 0.95], [12, 126.0, 26.0, 1.0], [11, 124.0, 54.0, 1.0], [10, 118.0, 82.0, 1.0], [9, 106.0, 108.0, 1.0], [7, 84.0, 130.0, 0.96], [5, 54.0, 146.0, 0.9]]:
		for j in int(row[0]):
			i += 1
			var g := TAU * (j + 0.8 * _h(i, 3.0)) / float(row[0]) + float(row[2])
			var e := Vector2(cos(g), sin(g) * 0.46) * float(row[1]) * (0.7 + 0.42 * _h(i, 4.0)) * (0.35 + 0.65 * a)
			var foot := o + Vector2(-20.0 - 0.1 * float(row[2]), 6) + e
			# (nothing of it stands up behind his shade's head)
			if e.y < -12.0 and float(row[2]) > 30.0:
				continue
			var up := (float(row[2]) + 22.0 * (_h(i, 7.0) - 0.4) * c01(float(row[2]) / 20.0)) * (0.3 + 0.7 * a) + 5.0 * sin(P._clock * 1.6 + i)
			var great := _h(i, 8.0) < 0.3
			var c := Color(0.74, 0.79, 0.88).lerp(Color(1.0, 1.0, 1.0), c01(up / 120.0 + 0.3 * _h(i, 5.0)))
			# (each beam lights its own side of it, as deep as it goes)
			for v in ways:
				var near: float = c01(Vector2(e.x, e.y * 2.0).normalized().dot(v[0]) * 0.9 + 0.12) * float(v[2]) * c01(1.1 - up / 185.0) * (0.72 + 0.4 * _h(i, 9.0))
				c = c.lerp(v[1], 0.95 * near)
			var name := "puff%d" % (4 + i % 2 if great else i % 4)
			S.thing(name, floori(P._clock * 3.2 + i * 1.3) % 4, foot + Vector2(0, -up), maxf(foot.y, o.y + 3.0) if e.y > -20.0 else foot.y, a * _veiled(S, foot, up, 36.0), 1.0, float(row[3]) * (0.8 + 0.35 * _h(i, 6.0)), 0, c)
	# (thin steam torn off it to one side)
	for k in 5:
		var u := fposmod(P._clock * 0.35 + k * 0.2, 1.0)
		S.smoke(o + Vector2(50.0 + 80.0 * u + 12.0 * k, -50.0 - 10.0 * k - 40.0 * u), Vector2(34 + 40 * u, 16 + 14 * u), STEAM, a * 0.8 * (1.0 - u), o.y + 30.0)


## (THE WREATH, as November's: a closed bank of whirling snow round the calm, just outside it, higher behind him than before; within it the paving is bare and dark; there from the moment his words hang, low, and rising)
static func _wreath(S, o: Vector2, E: float, on: float, ck: float) -> void:
	for i in 30:
		var g := TAU * (i + 0.35 * _h(i, 22.0)) / 30.0 + ck * 0.8
		var r := E * 45.25 * (1.12 + 0.07 * _h(i, 23.0))
		var q := o + Vector2(cos(g) * r, sin(g) * r * 0.5)
		if not AF.inside(q, 7.9):
			continue
		var before := sin(g) > 0.15
		var z := 0.50 + 0.26 * _h(i, 24.0) if not before else 0.30 + 0.14 * _h(i, 24.0)
		S.thing("puff%d" % (i % 4), floori(ck * 6.0 + i) % 4, q + Vector2(0, 5), q.y, on, 1.0, z, 0, Color(0.93, 0.98, 1.0) if i % 3 else Color(0.80, 0.90, 1.0))

## FROSTBITE: a gale out of him over the whole floor to its curb; round him the calm, a broken wall of whirling snow about it, clear paving within.
static func _gale(P, S, o: Vector2, w: Vector2, mid: Vector2, R: float, E: float, on: float, ck: float) -> void:
	if not AF.own():
		S.soak(mid, R * 47.0, RIME, 0.4 * on)
	var s = S.patch("driven", mid, Vector2(R * 46.0, R * 23.0), Color(1, 1, 1, on))
	if s != null:
		s.material.set_shader_parameter("him", w - Vector2(12, 12))
		s.material.set_shader_parameter("eye", E + 0.05)
	S.light(o, E * 44.0, "fire", 0.5 * on)
	_wreath(S, o, E, on, ck)
	# (against the curb drifts of unequal height, here and there, the curb seen between)
	for i in 26:
		var tall := _h(i, 61.0)
		if tall < 0.36:
			continue
		var g := TAU * (i + 0.6 * _h(i, 62.0)) / 26.0
		var q := K.at(Vector2(12, 12) + Vector2.from_angle(g) * 7.6)
		# (heaped high in the few, low in the others; along the sides, where the curb runs up and down the picture, narrow)
		var flat := absf(sin(g + PI * 0.25))
		S.thing("crest%d" % (i % 2), i % 6, q + Vector2(0, 5), q.y, on, (0.42 + 0.2 * tall) * on, (0.2 + 0.42 * (tall - 0.3)) * (0.7 + 0.3 * flat))
		if flat > 0.86:
			S.thing("bank", i % 3, q + Vector2(0, 3), q.y + 0.5, on, 1.0, 0.55 + 0.4 * tall)
	# (torn snow driven off it, along the floor)
	for i in 26:
		var g := TAU * _h(i, 1.0) + 0.3
		var u := fposmod(ck * (0.55 + 0.3 * _h(i, 2.0)) + _h(i, 3.0), 1.0)
		var r := lerpf(E + 0.5, 9.0, u)
		var q := w + Vector2.from_angle(g + 0.32 * r * 0.16) * r
		if q.distance_to(Vector2(12, 12)) > 7.6:
			continue
		var c := K.at(q)
		S.smoke(c + Vector2(0, -6.0 - 14.0 * _h(i, 4.0)), Vector2(40 + 26 * u, 10 + 8 * u), SNOW, 0.75 * on, c.y)


## AVALANCHE, "a freight train of snow": a front of it a man and a half high comes in over the far rim, its crest tumbling, and crosses the floor; behind it the snow streams, torn drifts, billows, dust;
## a few boulders sunk in it, each with its wake; it parts round him. The strip that is spared is clean paving, a bank of snow along it.
static func _avalanche(P, S, p: Dictionary, lay: Dictionary, t: float, f: Vector2, C: Vector2, R: float) -> void:
	var AV: Dictionary = WS.A("AVAL")
	var A := WM.avalanche_at(t)
	var side := Vector2(f.y, -f.x) * float(lay.get("side", 1))
	var safe := float(WS.TU2("avalanche")["safe"])
	var out := float(AV["rumble"][1])
	var edge := R - safe
	var him = p.get("src")
	var hw: Vector2 = him.world if him != null and is_instance_valid(him) else C
	var ck: float = P._clock
	S.light(K.at(C + side * (R - safe * 0.5)), 120.0, "fire", 0.5 * c01(t / 0.4) * c01((float(p["dur"]) - 0.6 - t) / 0.5))
	var front := float(A["front"]) - R
	var tail := float(A["tail"]) - R
	var way := (K.at(f) - K.at(Vector2.ZERO)).normalized()
	if float(A["front"]) <= 0.0:
		# (THE WARNING: snow dust and pebbles trickle over the rim and down its lane, more and more; its head shows over the rim)
		for i in 44:
			var q := -R + (R + edge) * _h(i, 3.0)
			var half := sqrt(maxf(0.0, R * R - q * q)) - 0.25
			var far := 5.5 * c01(t / out) * _h(i, 4.0) + 0.4
			var u := fposmod(t * (0.8 + 0.6 * _h(i, 5.0)) + _h(i, 6.0), 1.0)
			if t < 0.25 + 0.9 * _h(i, 7.0):
				continue
			var o := K.at(C + side * q + f * (-half + far * u))
			if i % 4 == 0:
				S.thing("hail", i % 3, o + Vector2(0, -3.0 - 9.0 * absf(sin(u * 14.0))), o.y, 1.0 - u * u, 1.0, 0.7)
			else:
				S.smoke(o + Vector2(0, -5), Vector2(30 + 26 * u, 10 + 7 * u), SNOW, 0.85 * (1.0 - u), o.y)
		var up := c01((t - out + 0.7) / 0.7)
		if up > 0.0:
			for i in 9:
				var q := -R * 0.94 + i * (R * 0.94 + edge - 0.7) / 8.0
				var b := C + side * q - f * sqrt(maxf(0.0, R * R - q * q)) * 0.97
				var o := K.at(b)
				S.thing("crest%d" % (i % 2), floori(ck * 9.0 + i) % 6, o + Vector2(0, 40.0 * (1.0 - up)), o.y - 4.0, up, 1.0, 0.8)
		return
	var fade := c01((float(p["dur"]) - t) / 1.0)
	if tail >= R:
		S.light(K.at(C), R * 44.0, "frost", 0.4 * fade)
	# (what is left when it has gone by: rags of it, melting)
	if front >= R:
		S.soak(K.at(C - side * safe * 0.5), (R - safe * 0.5) * 44.0, RIME, 0.75 * fade)
	if tail < R:
		var s = S.patch("river", K.at(C), Vector2(R * 46.0, R * 23.0), Color.WHITE)
		if s != null:
			s.material.set_shader_parameter("way", f)
			s.material.set_shader_parameter("side", side)
			s.material.set_shader_parameter("ends", Vector4(front, tail if tail > -R + 0.05 else -R - 4.0, edge, 0.0))
			s.material.set_shader_parameter("him", hw - C)
	if tail < R:
		# THE HEAD
		if front < R - 0.1:
			for i in 16:
				var q := -R * 0.96 + i * (R * 0.96 + edge - 0.55) / 15.0
				var half := sqrt(maxf(0.0, R * R - q * q)) - 0.3
				var s := front - 1.1 * _h(i, 8.0)
				if s > half or s < -half - 0.6:
					continue
				var b := C + side * q + f * s
				if (b - hw).length() < 1.5:
					continue
				var o := K.at(b)
				S.thing("crest%d" % (i % 2), floori(ck * 16.0 + i * 2) % 6, o, o.y, 1.0, 1.0, 0.92 + 0.2 * _h(i, 9.0))
				S.streak(K.at(b + f * 0.7) + Vector2(0, -7), way, 130.0, 34.0)
				if i % 2 == 0:
					S.streak(K.at(b + f * (1.3 + 0.5 * _h(i, 10.0))) + Vector2(0, -4), way, 110.0, 18.0)
		# WHERE IT COMES IN, over the far rim: the same tumbling head stands there and goes on pouring as long as it streams
		for i in 13:
			var q := -R * 0.94 + i * (R * 0.94 + edge - 0.7) / 12.0
			var b := C + side * q - f * (sqrt(maxf(0.0, R * R - q * q)) * 0.97 - 0.35 * _h(i, 51.0))
			if front < -R + 2.5 or tail > -R + 1.5 or (b - hw).length() < 1.6:
				continue
			var o := K.at(b)
			S.thing("crest%d" % (i % 2), floori(ck * 13.0 + i * 2) % 6, o + Vector2(0, 6), o.y, 1.0, 1.0, 0.62 + 0.2 * _h(i, 52.0))
			S.streak(K.at(b + f * 1.1) + Vector2(0, -3), way, 150.0, 34.0)
		# TEN ROLLING MASSES, each as long as the hero or twice, light on top and blue behind, tumbling down it as long as it runs
		for i in 11:
			var q := -R * 0.92 + (i + 0.25 + 0.5 * _h(i, 61.0)) * (R * 0.92 + edge - 0.8) / 11.0
			var half := sqrt(maxf(0.0, R * R - q * q)) - 0.7
			var s := -half + fposmod((t - out) * (7.5 + 2.5 * _h(i, 62.0)) + 2.0 * half * _h(i * 3.0, 63.0), 2.0 * half)
			var b := C + side * q + f * s
			var e := b - hw
			if s > front - 1.0 or s < tail + 0.3 or e.length() < 1.9 or (e.dot(f) > 0.0 and e.dot(f) < 3.0 and absf(e.dot(side)) < 1.5):
				continue
			var k := 0.50 + 0.42 * _h(i, 64.0)
			var o := K.at(b)
			S.thing("crest%d" % (i % 2), floori(ck * 15.0 + i * 5) % 6, o + Vector2(0, 5.0 - 7.0 * absf(sin(t * 6.0 + i * 2.0))), o.y, 1.0, 0.72, k)
			S.streak(o - way * 74.0 * k + Vector2(0, -8), way, 170.0 * k + 40.0, 40.0 * k)
		# LONG MASSES OF POWDER hurled along it, and lines of speed
		for i in 52:
			var q := -R + (R + edge - 0.7) * _h(i, 17.0)
			var half := sqrt(maxf(0.0, R * R - q * q)) - 0.9
			var s := -half + fposmod((t - out) * (9.0 + 4.0 * _h(i, 18.0)) + 2.0 * half * _h(i, 19.0), 2.0 * half)
			var b := C + side * q + f * s
			var e := b - hw
			if s > front - 0.8 or s < tail or e.length() < 1.7 or (e.dot(f) > 0.0 and e.dot(f) < 3.8 and absf(e.dot(side)) < 1.3):
				continue
			S.streak(K.at(b) + Vector2(0, -7), way, 130.0 + 110.0 * _h(i, 20.0), 20.0 + 26.0 * _h(i, 21.0))
		# FIVE BOULDERS, sunk to the half, snow on them, each pushing a wake before it
		for i in 5:
			var q := -R * 0.8 + i * (R * 0.8 + edge - 1.0) / 4.0
			var half := sqrt(maxf(0.0, R * R - q * q)) - 0.6
			var s := -half + fposmod((t - out) * 5.6 + 2.0 * half * _h(i, 27.0), 2.0 * half)
			var b := C + side * q + f * s
			if s > front - 0.8 or s < tail + 0.4 or (b - hw).length() < 2.0:
				continue
			var o := K.at(b)
			S.thing("crag", i % 3, o + Vector2(0, 6.0 - 3.0 * absf(sin(t * 7.0 + i))), o.y, 1.0, 1.0, 1.0, 0, Color(0.86, 1.06, 1.3))
			S.streak(K.at(b - f * 1.2) + Vector2(0, -2), way, 120.0, 22.0)
	# THE BANK along the strip that is spared: knee high, there as soon as the snow has come so far, and gone with it
	fade = minf(fade, c01(1.0 - (t - out - float(AV["cross"]) - float(AV["stream"]) - float(AV["tail"])) / 0.4))
	var L := sqrt(maxf(0.0, R * R - edge * edge)) - 0.3
	var steep := absf(way.y) > 0.3
	for i in 26 if steep else 15:
		var s := -L + 2.0 * L * i / (25.0 if steep else 14.0)
		if s > front:
			continue
		if steep:
			# (it runs up the picture: narrow heaps one behind another, not a ladder of long ones)
			var h_ := K.at(C + side * (edge - 0.2 + 0.18 * _h(i, 42.0)) + f * s)
			S.thing("crest%d" % (i % 2), i % 6, h_ + Vector2(0, 6), h_.y, fade, 0.4 + 0.16 * _h(i, 43.0), 0.3 + 0.16 * _h(i, 44.0))
			continue
		var o := K.at(C + side * (edge - 0.12) + f * s)
		S.thing("bank", i % 3, o, o.y, fade, 1.0, 0.72 + 0.22 * _h(i, 41.0))
	# (snow goes over the far rim after it, and falls)
	if front >= R - 0.2 and tail < R:
		for i in 26:
			var q := -R * 0.94 + (R * 0.94 + edge - 0.6) * _h(i, 45.0)
			var b := C + side * q + f * (sqrt(maxf(0.0, R * R - q * q)) + 0.15)
			var u := fposmod(t * 1.6 + _h(i, 46.0), 1.0)
			var o := K.at(b)
			var away := (K.at(C + f) - K.at(C)) * 0.9 * u
			# (at the back it goes down behind the floor)
			S.thing("puff%d" % (i % 4), floori(ck * 9.0 + i) % 4, o + away + Vector2(0, 230.0 * u * u), o.y - 60.0 if away.y < 0.0 else o.y + 40.0, (1.0 - u) * (0.0 if away.y < 0.0 and u > 0.35 else 1.0), 1.0, 0.75 * (1.0 - 0.4 * u), 0, Color(0.86, 0.94, 1.0))


# === OVER ALL ================================================================================================================================================

static func air(P, c: CanvasItem, p: Dictionary) -> void:
	var g := K.Geo.new()
	var name := str(p["a1"]).substr(7)
	var t: float = p["t"]
	var o := _o(p)
	match name:
		"show":
			_moves_air(P, g, p)
		"rings":
			g.chips(o, t / 0.7, 30, 170.0, 34.0, 3.0)
			g.sparks(o, t / 0.45, 30, 150.0, K.FIRE, 4.0, 0.6)
		"crater":
			g.chips(o, t / 0.7, 34, 190.0, 46.0, float(p["x"]))
			g.sparks(o, t / 0.45, 44, 210.0, K.FIRE, 5.0, 0.6)
		"meteor":
			var fall := float(WS.A("FIRE")["fall"])
			if t < 0.0 and t > -fall - 0.12:
				# (what burns on its far side, streaming back up the way it came)
				var q := o + _come(p) * 330.0 * (-t / fall)
				_tail(g, q, _come(p).normalized(), 120.0, 17.0, _tick(P, 24.0) + float(p["a"]) * 7.0, K.FIRE)
			elif t >= 0.0:
				g.chips(o, t / 0.6, 16, 120.0, 44.0, float(p["x"]))
				g.sparks(o, t / 0.5, 24, 130.0, K.FIRE, float(p["y"]), 0.9)
		"scorch":
			if t < 3.8:
				_ash_wind(g, t, o)
		"ice":
			for z in WS.D()["ice"]["steps"]:
				var u := t - float(z["t"]) - float(WS.A("FROST")["stand"])
				if u > 0.0 and u < 0.4:
					var q := K.at(WS.art_at(float(p["x"]), float(p["y"]), float(p["fx"]), float(p["fy"]), float(z["a"]), float(z["b"])))
					if AF.inside(q, 7.75):
						g.chips(q + Vector2(0, -14), u / 0.4, 7, 34.0, 20.0, float(z["a"]) + float(z["b"]), [K.FROST[1], K.FROST[2], K.FROST[3], K.FROST[4], K.FROST[4]])
		"orb":
			var life := float(WS.TU("bolt")["life"])
			var q := ball_at(p, t)
			var tk := _tick(P, 16.0)
			var gone := t - float(p["d"])
			if t < life:
				# (between its strikes it crackles, short and close to its skin, all round)
				var r := 40.0 + 15.0 * WS.orb_swell(t, float(p.get("bs", -1.0)))
				for i in 4:
					var a := TAU * _h(tk + i * 5.0, 3.0)
					var b := a + (0.5 + 0.8 * _h(tk + i, 4.0)) * (1.0 if i % 2 else -1.0)
					g.bolt(q + Vector2.from_angle(a) * r * 0.98, q + Vector2.from_angle(b) * r * (1.05 + 0.32 * _h(tk + i, 5.0)), 1.6, tk * 7 + i, 0, 1.0, K.BOLT, 0.34)
			if gone >= 0.0 and gone < 0.26 and t < life:
				# (IT ZAPS: down into the stones, and from there over the floor to the very edge of what it strikes, no two of a length; a few up and out)
				var to := K.at(Vector2(p["b"], p["c"]))
				var k := 1.0 - 0.6 * gone / 0.26
				g.bolt(q, to, 13.0 * k, tk * 3, 1)
				_forks(g, to, float(AR.BALL["zap"]) * 45.25, 8, tk, 4.5 * k, 1.0)
				for i in 4:
					var a := -PI * (0.12 + 0.25 * i + 0.1 * _h(tk, i))
					g.bolt(q + Vector2.from_angle(a) * 36.0, q + Vector2.from_angle(a) * (70.0 + 46.0 * _h(tk + i, 8.0)), 3.5 * k, tk * 5 + i, 1, 1.0, K.BOLT, 0.2)
				g.sparks(to, gone / 0.4, 16, 80.0, K.BOLT, float(p["d"]))
			var u := (t - life) / 0.4
			if u >= 0.0 and u < 1.0:
				# (it goes up in one trunk, and three strokes come down round where it hung)
				g.sky(q + Vector2(50, -620), q, t - life, int(p["d"] * 10.0) + 5)
				_forks(g, o, float(p.get("br", WS.TU("bolt")["burst"]["reach"])) * 45.25 * minf(1.0, u / 0.15), 13, tk, 9.0 * (1.0 - u), 1.0 - u * 0.4)
				for i in 3:
					var e := Vector2.from_angle(TAU * i / 3.0 + float(p["x"]))
					var R := float(p.get("br", WS.TU("bolt")["burst"]["reach"])) * 45.0
					var to := o + Vector2(e.x, e.y * 0.5) * R * 0.78
					if u > 0.12 * i:
						g.sky(to + Vector2(70.0 * e.x, -620), to, t - life - 0.05 * i, 11 + i * 7, 0.6)
				g.chips(o, u * 0.7, 24, 190.0, 40.0, 8.0)
		"trap":
			var sp := float(p["a"])
			if sp != 0.0:
				var since := t - sp - float(WS.TU("spore")["swell"])
				g.chips(o, since / 0.45, 12, 40.0, 26.0, float(p["x"]))
		"burst":
			var L: Array = WS.D()["melds"][str(p["meld"])]["words"]
			g.sparks(o + Vector2(0, -34), t / 0.6, 50, 230.0, K.OF[str(L[0])], 2.0, 0.9)
			g.sparks(o + Vector2(0, -34), t / 0.75, 50, 200.0, K.OF[str(L[1])], 9.0, 0.9)
		"slamring", "fallring", "deathring":
			if name == "deathring":
				g.sparks(o + Vector2(0, -30), t / 0.7, 46, 300.0, K.PINK, 3.0, 0.7)
			else:
				g.chips(o, t / 0.7, 30, 220.0, 40.0, 2.0)
				g.sparks(o, t / 0.5, 40, 200.0, K.FIRE, 3.0, 0.6)
		"eruption":
			for v in p.get("lay", {}).get("spots", []):
				var u := t - float(v["t"])
				if u > 0.0 and u < 1.0:
					var q := K.at(Vector2(v["x"], v["y"]))
					g.chips(q, u / 0.9, 15, 110.0, 74.0, float(v["k"]))
					g.sparks(q + Vector2(0, -40), u / 0.7, 16, 110.0, K.FIRE, float(v["k"]), 1.1)
		"hailstorm":
			var H: Dictionary = WS.A("HAIL")
			for s in p.get("lay", {}).get("spots", []):
				var u := t - float(s["t"])
				var q := K.at(Vector2(s["x"], s["y"]))
				if int(s.get("r", 0)) == 2:
					g.sky(_belly(P, q), q, u, 100 + int(s["k"]) * 7, 0.85)
					g.sparks(q, u / 0.4, 20, 100.0, K.BOLT, float(s["k"]))
				elif u > -float(H["fall"]) and u < 0.0:
					var e := q + Vector2(0.16, -1.0) * 300.0 * (-u / float(H["fall"]))
					g.line(e + Vector2(13, -84), e + Vector2(0, -4), 1.0, 7.0, Color(K.FROST[3], 0.5))
					g.line(e + Vector2(9, -58), e + Vector2(0, -4), 1.0, 3.0, Color(K.FROST[4], 0.9))
				elif u >= 0.0 and u < 0.35:
					g.chips(q, u / 0.35, 11, 52.0, 20.0, float(s["k"]), [K.FROST[1], K.FROST[2], K.FROST[3], K.FROST[4], K.FROST[4]])
		"blight":
			# (broken stone and splinters as each breaks out; and as its limbs come off)
			var n := 0
			for tr in p.get("lay", {}).get("spots", []):
				n += 1
				var q := K.at(Vector2(tr["x"], tr["y"]))
				if not AF.inside(q, 7.8):
					continue
				var u := t - float(tr["t"])
				if u > 0.0 and u < 0.7:
					g.chips(q, u / 0.7, 9, 60.0, 54.0, float(tr["k"]))
				var d := t - WOOD_DIES - 0.45 * _h(n, 5.0)
				if d > 0.0 and d < 0.8:
					for i in 9:
						var x := (_h(i, n + 3.0) - 0.5) * 120.0
						var from := -100.0 - 110.0 * _h(i, n + 4.0)
						var y := minf(4.0 * _h(i, n + 6.0), from + 420.0 * d * d)
						var at := q + Vector2(x + 20.0 * d, y)
						var e := Vector2.from_angle(d * 9.0 * (_h(i, 7.0) - 0.5) + i * 2.0) * (5.0 + 9.0 * _h(i, n + 5.0))
						g.line(at - e, at + e, 2.4, 1.2, Color(WOOD_GREY[i % 3], c01((0.8 - d) / 0.2)))
		"thunder":
			var wet := c01((t - 0.5) / 0.5) * c01((float(p["dur"]) - t) / 0.8)
			for i in 90:
				var x := (_h(i, 81.0) - 0.5) * 660.0
				var y0 := _sky_y(P) - 6.0
				var v := fposmod(P._clock * (1.5 + 0.5 * _h(i, 82.0)) + _h(i, 83.0), 1.0)
				var foot := 384.0 - 150.0 * sqrt(maxf(0.0, 1.0 - pow(x / 350.0, 2.0))) + 300.0 * _h(i, 84.0) * sqrt(maxf(0.0, 1.0 - pow(x / 350.0, 2.0)))
				var a := Vector2(x + 16.0, lerpf(y0, foot, v))
				g.line(a, a + Vector2(-3, 15), 1.0, 1.4, Color(0.72, 0.82, 0.96, 0.55 * wet))
			for s in p.get("lay", {}).get("spots", []):
				var u := t - float(s["t"]) - float(s.get("r", 0.6))
				var q := K.at(Vector2(s["x"], s["y"]))
				var great := str(s.get("aim", "")) == "feet"
				g.strike([0, 1, 3, 2, 4, 5, 6][int(s["k"]) % 7], _belly(P, q), q, u, 40 + int(s["k"]) * 9 + int(absf(q.x)), func(a: float) -> Vector2: return K.at(Vector2(12, 12) + Vector2.from_angle(a - PI / 4.0) * 8.75))
				g.chips(q, u / 0.8, 54 if great else 30, 290.0 if great else 200.0, 80.0 if great else 48.0, float(s["k"]))
				g.sparks(q, u / 0.5, 70 if great else 40, 280.0 if great else 190.0, K.BOLT, float(s["k"]) + 2.0, 0.6)
				# (THE CLAP: the rain that stands on the stones jumps up in one wave from the place outward)
				var TH: Dictionary = WS.A("THUNDER")
				var cu := (u - float(AR.STORM["clap"])) / float(TH["clapLong"])
				if cu > 0.0 and cu < 1.25:
					var far := 0.3 + (float(p.get("tc", TH["clap"])) + 1.6) * (1.0 - pow(1.0 - minf(1.0, cu / 1.25), 2.0))
					for i in 74:
						var a := TAU * (i + 0.8 * _h(i, 91.0)) / 74.0
						var back := 0.75 * _h(i, 92.0)
						var w2 := Vector2(s["x"], s["y"]) + Vector2.from_angle(a) * maxf(0.2, far - back)
						if w2.distance_to(Vector2(12, 12)) > 7.8:
							continue
						var b := K.at(w2)
						var high := (12.0 + 30.0 * _h(i, 93.0)) * sin(PI * c01(1.0 - back / 0.75)) * c01(1.35 - cu)
						g.line(b + Vector2(0, -high * 0.35), b + Vector2(cos(a) * 5.0, -high), 1.2, 2.6, Color(0.72, 0.84, 1.0, 0.95))
						if i % 2 == 0:
							g.line(b + Vector2(-5, -high * 0.2), b + Vector2(-9, -high * 0.72), 1.0, 2.0, Color(0.90, 0.96, 1.0, 0.9))
							g.line(b + Vector2(5, -high * 0.2), b + Vector2(9, -high * 0.66), 1.0, 2.0, Color(0.60, 0.72, 0.98, 0.9))
				if u < 0.0 and u > -float(s.get("r", 0.6)) and _h(_tick(P, 12.0), float(s["k"])) < 0.5:
					g.bolt(_belly(P, q), _belly(P, q) + Vector2(-20, 70), 2.5, _tick(P, 12.0), 3, 0.7)
		"avalanche":
			var A := WM.avalanche_at(t)
			if float(A["front"]) > 0.0 and float(A["tail"]) < float(A["span"]):
				var Pl := WS.place()
				var f := Vector2(p["fx"], p["fy"])
				var q := K.at(Vector2(Pl["cx"], Pl["cy"]) + f * minf(float(A["front"]) - float(Pl["floor"]), float(Pl["floor"]) - 1.0))
				var u := fposmod(t * 1.7, 1.0)
				g.chips(q, u, 34, 320.0, 50.0, floorf(t * 1.7), K.FROST)
		"contagion":
			# (it jumps: a spark over from where it is to where it breaks out next)
			var L: Array = p.get("lay", {}).get("spots", [])
			for i in L.size():
				var u := t - float(L[i]["t"])
				if u > -0.22 and u < 0.05:
					var a := o + Vector2(0, -50) if i == 0 else K.at(Vector2(L[i - 1]["x"], L[i - 1]["y"]))
					g.bolt(a, K.at(Vector2(L[i]["x"], L[i]["y"])), 4.0, _tick(P, 20.0), 4, 1.0, [K.ROT[0], K.ROT[1], K.ROT[2], K.ROT[3], K.ROT[4]])
			for s in L:
				g.sparks(K.at(Vector2(s["x"], s["y"])), (t - float(s["t"])) / 0.6, 22, 90.0, K.ROT, float(s["x"]))
			_leaps(g, p.get("lay", {}), t, _tick(P, 30.0))
		"wildfire":
			var L: Array = p.get("lay", {}).get("spots", [])
			var boom := WM.wild_boom()
			if t < boom + 0.12:
				var tk := _tick(P, 13.0)
				for l in p.get("lay", {}).get("links", []):
					var a: Dictionary = L[int(l[0])]
					var b: Dictionary = L[int(l[1])]
					if t < maxf(float(a["t"]), float(b["t"])):
						continue
					g.bolt(K.at(Vector2(a["x"], a["y"])) + Vector2(0, -10), K.at(Vector2(b["x"], b["y"])) + Vector2(0, -10), 1.0 + 3.0 * c01(1.0 - (boom - t) / 0.4), tk * 3 + int(l[0]) * 17 + int(l[1]), 2, 1.0, [K.FIRE[1], K.FIRE[2], K.FIRE[2], K.BOLT[3], K.BOLT[4]], 0.13)
			for s in L:
				var u := t - boom
				if u > 0.0 and u < 0.8:
					g.sparks(K.at(Vector2(s["x"], s["y"])) + Vector2(0, -40), u / 0.7, 14, 120.0, K.FIRE, float(s["k"]), 1.1)
		"fumes":
			for s in p.get("lay", {}).get("spots", []):
				var u := t - float(s.get("done", 99.0))
				if u > 0.0 and u < 0.9:
					g.sparks(K.at(Vector2(s["x"], s["y"])) + Vector2(0, -20), u / 0.8, 34, 170.0, K.FIRE, float(s["k"]), 1.0)
		"frostbite":
			# (splinters of ice and drops of his pink venom hurled along with it, from the calm to the curb)
			var on := c01(t / 0.5) * c01((float(WS.A("FROSTBITE")["gale"][1]) - t) / 0.4)
			var w := Vector2(p["x"], p["y"])
			for i in 84 if on > 0.0 else 0:
				var u := fposmod(P._clock * (0.8 + 0.5 * _h(i, 31.0)) + _h(i, 32.0), 1.0)
				var a := TAU * _h(i, 33.0)
				var r := lerpf(2.3, 12.0, u)
				var a1 := a + 0.05 * r
				var q := w + Vector2.from_angle(a1) * r
				if q.distance_to(Vector2(12, 12)) > 7.8:
					continue
				var at := K.at(q) + Vector2(0, -8.0 - 26.0 * _h(i, 34.0))
				var d := (K.at(w + Vector2.from_angle(a1 + 0.06) * (r + 0.55)) - K.at(q)) * (0.7 + 0.5 * _h(i, 35.0))
				g.line(at - d, at, 0.8, 3.2, Color(K.PINK[2] if i % 4 == 0 else K.FROST[3], 0.95 * on))
				g.line(at - d * 0.3, at, 0.8, 1.6, Color(1, 1, 1, on))
		"scald":
			g.sparks(o + Vector2(0, -20), (t - float(WS.A("SCALD")["flash"])) / 0.6, 40, 170.0, K.FROST, 3.0)
			for kind in ["fire", "frost"]:
				var B := WM.scald_beam_at(t, kind)
				if B.is_empty() or float(B["on"]) <= 0.0:
					continue
				var w := Vector2(p["x"], p["y"])
				var d := _beam_way(Vector2(p["fx"], p["fy"]), float(B["ang"]))
				_off_beam(g, kind, K.at(w + d * 0.35) + Vector2(0, -34), K.at(w + d * WS.to_edge(w.x, w.y, d.x, d.y, CURB)) + Vector2(0, -16), t, float(B["on"]))
				var hit := K.at(w + d * WS.to_edge(w.x, w.y, d.x, d.y, CURB)) + Vector2(0, -14)
				for i in 3:
					g.sparks(hit, fposmod(t * 2.6 + i / 3.0, 1.0), 14, 78.0, K.FIRE if kind == "fire" else K.FROST, floorf(t * 2.6 + i / 3.0) + i * 7.0, 0.9, -PI / 2.0, 1.3)
	g.flush(c)


## Lightning over the floor out of `o` as far as `r` (canvas): `n` strokes round it, uneven, the longest to its very edge.
static func _forks(g, o: Vector2, r: float, n: int, tk: int, w: float, k: float) -> void:
	for i in n:
		var a := TAU * (i + 0.7 * _h(tk + i, 11.0)) / n
		var long := r * (1.0 if i % 3 == 0 else 0.62 + 0.36 * _h(tk + i, 12.0))
		g.bolt(o, o + Vector2(cos(a), sin(a) * 0.5) * long, w * (0.7 + 0.5 * _h(i, 13.0)), tk * 13 + i * 3, 1, k, K.BOLT, 0.24)


## What burns behind a thing that flies.
static func _tail(g, q: Vector2, way: Vector2, long: float, wide: float, tick: float, cols: Array) -> void:
	var sd := way.orthogonal()
	for pass_ in [[1.0, cols[1]], [0.76, cols[2]], [0.5, cols[3]], [0.26, cols[4]]]:
		var L: float = long * (0.35 + 0.65 * float(pass_[0]))
		var was := q - way * 4.0
		var w0: float = wide * 0.7 * float(pass_[0])
		for i in 7:
			var u := (i + 1) / 7.0
			var p := q + way * L * u + sd * (_h(tick + i, 2.0) - 0.5) * wide * 1.1 * u
			var w1: float = wide * float(pass_[0]) * (1.0 if i < 1 else 1.0 - u) * (0.7 + 0.6 * _h(tick + i, 4.0))
			g.quad(was + sd * w0, p + sd * w1, p - sd * w1, was - sd * w0, pass_[1])
			was = p
			w0 = w1
		# (a rag torn off it)
		if float(pass_[0]) > 0.7:
			var e := q + way * L * (1.05 + 0.2 * _h(tick, 7.0)) + sd * (_h(tick, 8.0) - 0.5) * wide
			g.quad(e + sd * 4.0, e + way * 14.0, e - sd * 3.0, e - way * 5.0, pass_[1])


static func _moves_air(P, g, p: Dictionary) -> void:
	var m = _live(p)
	if m == null:
		return
	var id: String = m.h2._id().substr(7)
	var t := float(m.h2.act["t"])
	var o := K.at(m.world)
	var tk := _tick(P, 16.0)
	if id == "death" and t > 1.7 and t < 2.72:
		# (all light of the hall runs to him, over the floor and out of the air)
		var h := o + Vector2(-4, -42)
		for i in 90:
			var u := fposmod(_h(i, 2.0) + t * 1.5, 1.0)
			var an := TAU * _h(i, 1.0) + 1.1 * u
			var r := 330.0 * pow(1.0 - u, 1.4) + 9.0
			var v := Vector2(cos(an), sin(an) * 0.62)
			g.line(h + v * r, h + v * (r + 7.0 + 20.0 * (1.0 - u)), 2.0, 0.8, K.PINK[4] if u > 0.7 else (K.PINK[3] if u > 0.35 else K.PINK[2]))
	match id:
		"charge":
			var S0 := float(WS.A("CHARGE_STRIKE")[0])
			var SK: Array = WS.A("CHARGE_SKID")
			if t > S0 and t < float(SK[1]):
				var f := Vector2(float(m.h2.a1.get("fx", 1.0)), float(m.h2.a1.get("fy", 0.0)))
				var way := (K.at(f) - K.at(Vector2.ZERO)).normalized()
				_tail(g, stone(m, "charge", t), (-way + Vector2(0, -0.55)).normalized(), 92.0, 10.0, _tick(P, 24.0), K.FIRE)
				var u := fposmod(t * 4.0, 1.0)
				g.chips(o - way * 30.0, u, 16, 90.0, 30.0, floorf(t * 4.0))
				if t > float(SK[0]):
					g.sparks(o + way * 26.0, u, 18, 90.0, K.FIRE, floorf(t * 4.0), 0.4, way.angle(), 0.8)
		"gore":
			var hit := float(WS.A("GORE")["hit"])
			if t > hit - 0.1 and t < hit + 0.5:
				var tips := PackedVector2Array()
				var roots := PackedVector2Array()
				for i in 46:
					var tt := t - i * 0.004
					if tt < hit - 0.14:
						break
					var h := tusk(m, tt)
					var c := o + Vector2(0, -46)
					tips.append(h + (h - c) * 0.2)
					roots.append(h.lerp(c, 0.3))
				g.sheet(tips, roots, [Color("#463c52"), Color("#685a6c"), Color("#927e7c"), Color("#d8c0a4"), Color("#fff6e2")], floorf(t * 30.0), c01((hit + 0.5 - t) / 0.3))
				g.chips(tusk(m, hit - 0.06), (t - hit + 0.08) / 0.7, 26, 120.0, 60.0, 6.0)
				g.sparks(tusk(m, hit), (t - hit) / 0.4, 26, 130.0, K.FIRE, 8.0, 0.9, -1.0, 1.2)
		"flame":
			var gone := t - float(WS.A("FIRE")["burst"])
			if gone > 0.0 and gone < 0.5:
				_tail(g, rune_at(m, "flame") + Vector2(0, -1500.0 * gone * gone - 260.0 * gone + 18.0), Vector2(0, 1), 40.0 + 300.0 * gone, 13.0, tk * 1.0, K.FIRE)
			g.sparks(rune_at(m, "flame"), gone / 0.5, 34, 120.0, K.FIRE, 3.0, 1.2, -1.3, 0.9)
		"power":
			for s in WS.D()["slams"]:
				# (straight above it, short and torn)
				var u := t - float(s)
				if u > -0.13 and u < 0.05:
					_tail(g, K.at(m.h2.hammer_at(m)) + Vector2(0, -150.0 * (1.0 - pow(1.0 + minf(u, 0.0) / 0.16, 2.0)) - 92.0), Vector2(0, -1), 58.0 * c01((0.05 - u) / 0.08), 6.0, tk * 1.0, K.RED)
		"frost":
			var hit := float(WS.A("FROST")["hit"])
			if t > hit:
				g.sparks(o + _ahead(m) * 1.7, (t - hit) / 0.5, 34, 130.0, K.FROST, 2.0, 0.8)
				g.chips(o + _ahead(m) * 1.7, (t - hit) / 0.6, 20, 120.0, 30.0, 2.0, K.FROST)
		"lightning":
			if t > 0.34 and t < 0.86:
				# (it comes down the whole shaft into what he writes, for a blink at a time)
				var q := rune_at(m, "lightning")
				if _h(floorf(tk / 2.0), 7.0) < 0.62:
					g.bolt(q + Vector2(70 - 140 * _h(floorf(tk / 2.0), 4.0), -820), q, 9.0, int(tk / 2.0) * 3, 3, 1.0, K.BOLT, 0.06)
				g.sparks(q, fposmod(t * 3.0, 1.0), 14, 70.0, K.BOLT, floorf(t * 3.0))
		"meld":
			_meld_air(P, g, m, t, o, tk)


## One tile the way he looks (canvas).
static func _ahead(m) -> Vector2:
	return K.at(Vector2(float(m.h2.a1.get("fx", m.face.x)), float(m.h2.a1.get("fy", m.face.y)))) - K.at(Vector2.ZERO)


## The way his stone went, from `from` to `to` seconds: a sheet along its own path, gone a sixth of a second after.
static func _swung(g, m, list: String, t: float, from: float, to: float, cols: Array) -> void:
	if t < from or t > to + 0.16:
		return
	var tips := PackedVector2Array()
	var roots := PackedVector2Array()
	for i in 54:
		var tt := minf(t, to) - i * 0.003
		if tt < from:
			break
		var a := stone(m, list, tt)
		var c := K.at(m.world) + Vector2(0, -100.0 if m.h2.in_saddle() else -62.0)
		tips.append(a + (a - c) * 0.08)
		roots.append(a.lerp(c, 0.24))
	g.sheet(tips, roots, cols, floorf(t * 30.0), c01((to + 0.16 - t) / 0.12))


static func tusk(m, t: float) -> Vector2:
	return K.at(m.world) + _bone(m, AN.bones("tusk_gore"), t)


static func _meld_air(P, g, m, t: float, o: Vector2, tk: int) -> void:
	var M: Dictionary = AR.MELD
	var id: String = m.h2.meld_of()
	if id == "":
		return
	var L: Array = WS.D()["melds"][id]["words"]
	var list := "meldhigh" if int(m.h2.a1.get("high", 0)) != 0 else "hailstorm"
	var q := _held(m, list, t)
	var s := its_word(m, t)
	var mine := str(L[1] if str(L[0]) == "power" else L[0])
	var its := "power" if str(L[0]) == "power" else str(L[1])
	if t < float(M["meet"]):
		for z in [[mine, q, float(M["write"][0]), 1.0], [its, s, float(M["its"][0]), 1.45]]:
			var u: float = t - float(z[2])
			if u < 0.0:
				continue
			g.sparks(z[1], fposmod(t * 2.2 + float(z[3]), 1.0), 12, 46.0 * float(z[3]), K.OF[z[0]], floorf(t * 2.2 + float(z[3])))
			if z[0] == "lightning":
				for i in 2:
					var a := i * PI + tk * 0.9
					g.bolt(z[1] + Vector2.from_angle(a) * 22.0 * float(z[3]), z[1] + Vector2.from_angle(a + 1.0) * 24.0 * float(z[3]), 2.0, tk * 7 + i, 0, 1.0, K.BOLT, 0.4)
		# (they pull at one another, harder and harder, while they hang)
		if t > float(M["hold"][0]) and _h(tk, 6.0) < 0.35 + 0.5 * (t - float(M["hold"][0])):
			g.bolt(s, q, 1.6, tk * 3, 1, 0.8, K.OF[mine if tk % 2 else its], 0.1)
	else:
		g.sparks(stone(m, list, 2.12), (t - float(M["melded"])) / 0.5, 40, 170.0, K.OF[its], 4.0)
		g.sparks(stone(m, list, float(M["slam"])), (t - float(M["slam"])) / 0.55, 50, 220.0, K.OF[mine], 5.0, 0.7)
		g.chips(stone(m, list, float(M["slam"])), (t - float(M["slam"])) / 0.7, 34, 190.0, 50.0, 7.0)


## CONTAGION leaps from flag to flag: an arc of real lightning out of a sick one onto the next, all along its front (`tk`: thirtieths of a second).
static func _leaps(g, lay: Dictionary, t: float, tk: int) -> void:
	var G: Dictionary = lay.get("grid", {})
	if G.is_empty():
		return
	var n := int(G["n"])
	var z := float(G["size"])
	var x0 := float(G["x0"])
	var y0 := float(G["y0"])
	for k in n * n:
		var u := t - float(G["at"][k])
		if u < -0.10 or u > 0.16 or int(G["from"][k]) < 0 or _h(k, 91.0) > 0.12:
			continue
		var b := Vector2(k % n + 0.5, k / n + 0.5)
		var f := int(G["from"][k])
		var way := (b - Vector2(f % n + 0.5, f / n + 0.5)).normalized().rotated((_h(k, 92.0) - 0.5) * 1.3)
		var long := 0.55 + 0.5 * _h(k, 93.0)
		var A := K.at(Vector2(x0, y0) + (b * z) - way * long)
		var Z := K.at(Vector2(x0, y0) + (b * z) + way * long)
		if not AF.inside(Z, 7.9) or not AF.inside(A, 7.9):
			continue
		var seed := k * 3 + tk / 2
		# (close over the paving, never upright: what goes to the side goes along the floor)
		var L := _low(g._broken(A, Z, seed, A.distance_to(Z) * 0.16), A, Z)
		var ways := [[L, 1.0]]
		for i in 2 + int(_h(seed, 94.0) * 2.0):
			var from: Vector2 = L[1 + int((L.size() - 2) * _h(seed + i, 95.0))]
			var e := Vector2.from_angle((Z - A).angle() + (0.5 + 0.6 * _h(seed + i, 96.0)) * (1.0 if i % 2 else -1.0)) * (15.0 + 17.0 * _h(seed + i, 97.0))
			e.y *= 0.55
			ways.append([_low(g._broken(from, from + e, seed * 3 + i, 4.0), from, from + e), 0.5])
		for pass_ in [[6.4, Color(0.36, 0.86, 0.16, 0.85)], [3.9, Color(0.84, 1.0, 0.42, 1.0)], [2.1, Color(1.0, 1.0, 0.96, 1.0)]]:
			for q in ways:
				var W: PackedVector2Array = q[0]
				for i in W.size() - 1:
					var thin := float(q[1]) * (1.0 - 0.75 * absf(float(i) / (W.size() - 1) - (0.45 if q[1] == 1.0 else 0.0)))
					var on := (W[i + 1] - W[i]).normalized() * float(pass_[0]) * thin * 0.3
					g.line(W[i] - on, W[i + 1] + on, float(pass_[0]) * thin, float(pass_[0]) * thin, pass_[1])


## A broken line laid down on the floor: how far it strays up or down the picture halved.
static func _low(L: PackedVector2Array, a: Vector2, b: Vector2) -> PackedVector2Array:
	var out := PackedVector2Array()
	for q in L:
		var on := Geometry2D.get_closest_point_to_segment(q, a, b)
		out.append(Vector2(q.x, lerpf(on.y, q.y, 0.6) - 3.0))
	return out


## Where the two beams strike: the curb (so far beyond the paving's edge, tiles, to_edge).
const CURB := -0.42


## A beam bursts on the curb: flame up the stone, or frost.
static func _at_curb(S, kind: String, hit: Vector2, way: Vector2, t: float, on: float) -> void:
	S.light(hit, 130.0, kind, 1.2 * on)
	var along := way.orthogonal()
	if kind == "fire":
		for i in 5:
			var o := hit + Vector2(along.x, along.y * 0.6) * (i - 2) * 13.0
			S.flame("flame1", t + i * 0.13, o + Vector2(0, 6), hit.y + 16.0 + i % 2, on * (1.0 - 0.16 * absi(i - 2)) * (0.95 + 0.2 * _h(floorf(t * 9.0), i)))
	else:
		for i in 5:
			var o := hit + Vector2(along.x, along.y * 0.6) * (i - 2) * 12.0
			S.thing("spike%d" % (3 - absi(i - 2)), i % 4, o + Vector2(0, 6), hit.y + 15.0, on, 0.75 + 0.25 * _h(floorf(t * 12.0), i))
		for i in 4:
			var u := fposmod(t * 1.9 + i * 0.25, 1.0)
			S.thing("puff%d" % (i % 4), floori(t * 12.0 + i) % 4, hit + Vector2((_h(i, 71.0) - 0.5) * 54.0, 4.0 - 34.0 * u), hit.y + 17.0, on * (1.0 - u), 1.0, 0.45 + 0.4 * u, 0, Color(0.92, 0.98, 1.06))


## What flies out of the two beams: embers and smoke off the fire, splinters of ice and frost off the cold.
static func _off_beam(g, kind: String, a: Vector2, b: Vector2, t: float, on: float) -> void:
	for i in 34:
		var u := fposmod(t * (1.5 + _h(i, 81.0)) + _h(i, 82.0), 1.0)
		var life := floorf(t * (1.5 + _h(i, 81.0)) + _h(i, 82.0))
		var side := (_h(i, 83.0 + life) - 0.5) * 2.0
		var v := lerpf(0.08, 0.92, _h(i, 84.0 + life))
		var p := a.lerp(b, v) + (b - a).normalized() * 70.0 * u
		if not AF.inside(p, 8.0):
			continue
		if kind == "fire":
			p += Vector2(side * 14.0, -46.0 * u - 8.0 * absf(side) - 6.0)
			var q := p - (b - a).normalized() * 6.0 + Vector2(0, 4.0)
			g.line(q, p, 1.2, 2.8 * (1.0 - 0.5 * u), Color(K.FIRE[4 if u < 0.3 else 3 if u < 0.65 else 2], on * (1.0 - u * u)))
		else:
			p += (b - a).normalized().orthogonal() * side * (14.0 + 26.0 * u) + Vector2(0, -8.0 * u)
			var d := (b - a).normalized() * (5.0 + 6.0 * _h(i, 85.0)) + Vector2(0, -2.0)
			g.line(p - d, p + d * 0.4, 0.8, 3.6, Color(K.FROST[2], on * (1.0 - u)))
			g.line(p - d * 0.6, p + d * 0.4, 0.8, 1.8, Color(1, 1, 1, on * (1.0 - u)))


## This frame's lights are given with the light on the floor (ws_anew_kit.gd light).
static func spots(_P, _p: Dictionary) -> void:
	pass
