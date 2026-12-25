## THE WARPED WORDSMITH ANEW: WHAT HIS WORDS MAKE, AND WHAT IT DOES TO THE HALL (behind WSBOSS_ANEW, off; asked by ws_marks.gd in place of ws_paint.gd). Where and when each strikes is
## his rules' (wsboss.gd, ws_marks.gd, ws_anew_rules.gd); drawn as passed on 23 Dec 2026 (docs/audit/2026-12-23/wsboss-look). EVERY WARNING IS THE THING'S OWN: its shadow, its
## glow, the floor cracking where it will come; no dashes, no hoops, no fields. Laid with ws_anew_kit.gd.
##   ground   what lies on the floor: cracks (in the marks' own canvas), and under them light, frost, rot and scorch
##   standing what stands among the figures: hammer, stones, ice, thorns, trees, fires, smoke, the words he and his shade hold
##   air      over all: bolts, sparks, stones flung, the wind's near half
extends RefCounted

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


# === ON THE FLOOR ==========================================================================================================================================

static func ground(P, p: Dictionary) -> void:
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
			g.plates(K.shards(p, "c", o, 105.0, 3.0), K.FIRE, c01(1.4 - t), c01(t / 0.1), c01((float(p["dur"]) - t) / 0.4))
			for j in 3:
				var r := WS.ring_at(j, t, float(p.get("rr", -1.0)))
				if r >= 0.0:
					AF.heave(P, w, r, (0.45 + 0.55 * (1.0 - c01((t - float(S["rings"][j])) / float(S["ringLong"])))) * (1.0 if j == 0 else 0.8))
		"crater":
			# (the hole the hammer left: it stays, and glows till it is cold)
			var f := c01((float(p["dur"]) - t) / 1.5)
			g.plates(K.shards(p, "c", o, 62.0, w.x * 3.1 + w.y), K.FIRE, c01(1.0 - t / (float(p["dur"]) * 0.8)), c01(t / 0.07), f)
			if t < 0.4:
				AF.heave(P, w, 0.5 + 2.6 * (1.0 - pow(1.0 - t / 0.4, 2.0)), 1.0 - t / 0.4)
		"meteor":
			if t < 0.0:
				var k := c01(1.0 + t / 0.45)
				g.plates(K.shards(p, "w", o, 34.0, w.x + w.y * 2.0), K.FIRE, 0.9, k * k, k)
			else:
				var f := c01((float(p["dur"]) - t) / 1.2)
				g.plates(K.shards(p, "c", o, 62.0, w.x + w.y * 2.0), K.FIRE, c01(1.1 - t / float(p["dur"])), c01(t / 0.08), f)
				if t < 0.3:
					AF.heave(P, w, 0.4 + 1.1 * t / 0.3, 1.0 - t / 0.3)
		"ice":
			var F: Dictionary = WS.A("FROST")
			var u := t - float(F["hit"])
			var f := Vector2(p["fx"], p["fy"])
			var reach := 0.6 + (float(F["steps"]) - 1.0) * float(F["step"])
			for i in 3:
				var far: float = reach * [0.2, 0.5, 0.82][i]
				g.plates(K.shards(p, "ice%d" % i, K.at(w + f * far), 45.0 * maxf(1.0, far * sin(deg_to_rad(float(F["fan"])) * 0.5) + 0.35), 90.0 + i), [K.FROST[0], K.FROST[1], K.FROST[2], K.FROST[3], K.FROST[4]], 1.0, c01(u / 0.12 - 0.8 * i), c01((float(p["dur"]) - t) / 0.8), 16.0 * c01(1.0 - (u - 0.08 * i) / 0.3))
		"orb":
			for z in p.get("zq", []):
				var u := (t - float(z["from"])) / maxf(0.05, float(z["at"]) - float(z["from"]))
				if u < 0.0:
					continue
				var zo := K.at(Vector2(z["x"], z["y"]))
				# (where it will strike the stones begin to shine; and a burnt fork stays on them)
				if u < 1.0:
					g.plates(K.shards(z, "c", zo, 34.0, float(z["x"]) * 5.0), K.BOLT, 0.8, u)
				else:
					var since := t - float(z["at"])
					for c in K.fork(z, "f", zo, 92.0, float(z["x"]) * 5.0 + float(z["y"])):
						g.fissure(c, 9.0, K.BOLT, c01(1.0 - since / 0.5), 1.0, c01((2.2 - since) / 0.8))
			var sw := WS.orb_swell(t, float(p.get("bs", -1.0)))
			if sw > 0.0 and t < float(WS.TU("bolt")["life"]) + 0.5:
				g.plates(K.shards(p, "b", o, float(p.get("br", WS.TU("bolt")["burst"]["reach"])) * 40.0, 7.0), K.BOLT, 1.0, sw, c01((float(WS.TU("bolt")["life"]) + 0.5 - t) / 0.4))
		"slamring":
			AF.heave(P, w, WM.slam_ring_at(t), c01(1.0 - 0.7 * t / float(p["dur"])))
			g.plates(K.shards(p, "c", o, 120.0, 5.0), K.FIRE, c01(1.0 - t / float(p["dur"])), c01(t / 0.12), c01((float(p["dur"]) - t) / 0.35))
		"fallring", "deathring":
			AF.heave(P, w, 0.4 + float(WS.A("FALL")["ring"]["reach"]) * (1.0 - pow(1.0 - c01(t / float(p["dur"])), 2.0)), 1.0 - c01(t / float(p["dur"])))
			if name == "fallring":
				g.plates(K.shards(p, "c", o, 110.0, 6.0), K.FIRE, 1.0 - t / float(p["dur"]), c01(t / 0.1), c01((float(p["dur"]) - t) / 0.3))
		"eruption", "thunder", "avalanche", "contagion", "scald", "blight", "hailstorm", "fumes", "wildfire":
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
			if t > 0.12 and t < hit + 0.5:
				var from := Vector2(float(a.get("x0", m.world.x)), float(a.get("y0", m.world.y)))
				var half := WS.sz(m, "charge", "half", AR.WIDE)
				var lock := t >= float(AR.LOCK["charge"])
				var k := c01((t - 0.12) / (float(AR.LOCK["charge"]) - 0.12)) * 0.8 + (0.2 * c01((t - float(AR.LOCK["charge"])) / 0.08) if lock else 0.0)
				for s in [-1.0, 1.0]:
					var o: Vector2 = from + f * 1.5 + f.orthogonal() * s * half * 0.8
					g.fissure(K.rift(o, o + f * maxf(1.0, float(a.get("lane", 6.0)) - 0.4), 11.0 + s), 9.0, K.FIRE, 1.0 if lock else 0.4 + 0.15 * sin(t * 40.0), k, c01((hit + 0.5 - t) / 0.4))
		"gore":
			var hit := float(WS.A("GORE")["hit"])
			if t > 0.16 and t < hit + 0.3:
				var r := WS.sz(m, "gore", "reach", float(WS.TU("gore")["reach"]))
				g.plates(K.shards(p, "gore", K.at(m.world + f * (0.6 + r * 0.5)), r * 27.0, 30.0), K.FIRE, 0.75, c01((t - 0.16) / (hit - 0.2)), c01((hit + 0.3 - t) / 0.3))
		"stomp":
			var hit := float(WS.A("STOMP")["hit"])
			if t > 0.2 and t < hit:
				var at: Vector2 = m.world + f * float(WS.TU("stomp")["foot"])
				g.plates(K.shards(p, "stomp", K.at(at), WS.sz(m, "stomp", "reach", float(WS.TU("stomp")["reach"])) * 45.0, 50.0), K.FIRE, 0.6, pow(c01((t - 0.2) / (hit - 0.2)), 1.5), 0.9)
		"power":
			var hm: Vector2 = m.h2.hammer_at(m)
			for s in WS.D()["slams"]:
				var u := (t - (float(s) - 0.42)) / 0.42
				if u > 0.0 and u < 1.0:
					g.plates(K.shards(p, "power%.2f" % float(s), K.at(hm), WS.sz(m, "power", "reach", float(WS.TU("power")["reach"])) * 45.0, 70.0 + float(s)), K.FIRE, 0.85, u, minf(1.0, u * 3.0))
		"frost":
			# (the cold runs ahead of the ice: five hairs of it, and the stones between go white)
			var F: Dictionary = WS.A("FROST")
			var hit := float(F["hit"])
			if t > 0.18 and t < hit + 0.7:
				var from: Vector2 = m.world + f * float(WS.D()["ice"]["from"])
				var reach := 0.9 + (float(F["steps"]) - 1.0) * float(F["step"])
				var lock := t >= float(AR.LOCK["frost"])
				# (till it is locked they follow him: made afresh as he turns)
				var turn := roundi(f.angle() * 14.0)
				if int(p.get("frost_turn", 99)) != turn and p.has("cuts"):
					for i in 3:
						p["cuts"].erase("frost%d" % i)
				p["frost_turn"] = turn
				for i in 3:
					var far: float = reach * [0.2, 0.5, 0.82][i]
					g.plates(K.shards(p, "frost%d" % i, K.at(from + f * far), 45.0 * maxf(1.0, far * sin(deg_to_rad(float(F["fan"])) * 0.5) + 0.35), 90.0 + i), K.FROST, 0.9 if lock else 0.45, c01((t - 0.18) / (hit - 0.3) * 2.2 - 0.55 * i), c01((hit + 0.7 - t) / 0.4))


static func _meld_ground(P, g, p: Dictionary, name: String, t: float, o: Vector2) -> void:
	var lay: Dictionary = p.get("lay", {})
	var spots: Array = lay.get("spots", [])
	var end := c01((float(p["dur"]) - t) / 0.8)
	var f := Vector2(p["fx"], p["fy"])
	var w := Vector2(p["x"], p["y"])
	match name:
		"eruption":
			# (three splits run out through where the fire will stand)
			var cuts: Dictionary = p.get_or_add("cuts", {})
			if int(p.get("cut_n", 0)) != spots.size():
				p["cut_n"] = spots.size()
				var fans := {}
				for v in spots:
					(fans.get_or_add(roundi((float(v["k"]) - fposmod(float(v["k"]), 10.0)) / 10.0), []) as Array).append(v)
				for k in fans:
					var L: Array = fans[k]
					L.sort_custom(func(a, b): return float(a["t"]) < float(b["t"]))
					var q := PackedVector2Array()
					var from := w + f * 0.8
					for v in L:
						var to := Vector2(v["x"], v["y"])
						q.append_array(K.rift(from, to, 7.0 + from.x, 0.2))
						from = to
					cuts[k] = q
			for k in cuts:
				g.fissure(cuts[k], 13.0, K.FIRE, end, c01((t - (0.7 if int(k) >= 3 else 0.0)) / 0.45), end)
			for v in spots:
				var u := t - float(v["t"])
				if u > 0.0 and u < 0.35:
					AF.heave(P, Vector2(v["x"], v["y"]), 0.35 + 0.8 * u / 0.35, 1.0 - u / 0.35)
		"hailstorm":
			for s in spots:
				if int(s.get("r", 0)) != 2:
					continue
				var u := (t - float(s["t"]) + float(WS.A("HAIL")["boltWarn"])) / float(WS.A("HAIL")["boltWarn"])
				if u > 0.0 and u < 2.4:
					var so := K.at(Vector2(s["x"], s["y"]))
					if u < 1.0:
						s.erase("cuts")
						g.plates(K.shards(s, "c", so, 40.0, float(s["k"])), K.BOLT, 0.8, u)
					else:
						for c in K.fork(s, "f", so, 92.0, float(s["k"])):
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
				if after < 1.4:
					g.plates(K.shards(s, "c", K.at(sw), 62.0 if after < 0.0 else 84.0, float(s["k"])), K.BOLT, 1.0 if after < 0.5 else c01(1.5 - after), u if after < 0.0 else 1.0, c01((1.4 - after) / 0.6))
				var TH: Dictionary = WS.A("THUNDER")
				var cu := after - float(TH["clapAfter"])
				if cu > 0.0 and cu < float(TH["clapLong"]):
					var k := 1.0 - cu / float(TH["clapLong"])
					AF.heave(P, sw, 0.3 + float(p.get("tc", TH["clap"])) * (1.0 - k * k), 0.4 + 0.6 * k)
		"avalanche":
			# (the floor cracks along the way it will come; the strip that is spared stays whole)
			var AV: Dictionary = WS.A("AVAL")
			var out := float(AV["rumble"][1])
			var Pl := WS.place()
			var C := Vector2(Pl["cx"], Pl["cy"])
			var R := float(Pl["floor"])
			var side := Vector2(f.y, -f.x) * float(lay.get("side", 1))
			var a := c01((out + 1.0 - t) / 0.6)
			for i in 7:
				var q := -R * 0.86 + i * (2.0 * R * 0.86 - float(WS.TU2("avalanche")["safe"])) / 6.0
				var half := sqrt(maxf(0.0, R * R - q * q))
				g.fissure(K.rift(C + side * q - f * half, C + side * q + f * half * 0.9, 20.0 + i, 0.2), 8.0, K.FROST, 0.9, c01((t - 0.15 - 0.07 * i) / 0.9), a)
		"contagion":
			_sickness(g, p, lay, t)
		"scald":
			for kind in ["fire", "frost"]:
				var B := WM.scald_beam_at(t, kind)
				if B.is_empty():
					continue
				var d := _beam_way(f, float(B["ang"]))
				if float(B["on"]) <= 0.0:
					# (where a beam will be, the floor splits first)
					var q := WS.to_edge(w.x, w.y, d.x, d.y, 0.1)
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
			for i in cuts.size():
				# (as far as the rot has come from where he struck)
				var come := 0
				for d in cuts[i][1]:
					if float(d) <= k * float(WS.A("BLIGHT_FIELD")["far"]):
						come += 1
				g.fissure(cuts[i][0], 11.0, K.ROT, 0.85 * end, float(come) / maxf(1.0, cuts[i][1].size()), end, i)
			for tr in spots:
				var u := t - float(tr["t"])
				if u > 0.0 and u < 0.3:
					AF.heave(P, Vector2(tr["x"], tr["y"]), 0.3 + 0.7 * u / 0.3, 1.0 - u / 0.3)
		"wildfire":
			for s in spots:
				var u := (t - float(s["t"]) + 0.42) / 0.42
				if u > 0.0 and u < 6.0:
					g.plates(K.shards(s, "c", K.at(Vector2(s["x"], s["y"])), 44.0, float(s["k"])), K.FIRE, 1.0, minf(1.0, u), c01((WM.wild_boom() + 0.8 - t) / 0.5))
		"fumes":
			for s in spots:
				g.plates(K.shards(s, "c", K.at(Vector2(s["x"], s["y"])), 34.0, float(s["k"]) + 3.0), K.ROT, 1.0, c01((t - float(s["t"]) + 0.5) / 0.5), end)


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
			S.soak(o, 62.0, BURNT, 0.9 * c01((dur - t) / 1.5))
			S.light(o, 130.0 + 170.0 * c01(1.0 - t / 0.35), "fire", 0.35 * c01(1.0 - t / dur) + 0.9 * c01(1.0 - t / 0.35))
			if t < 0.5:
				S.smoke(o, Vector2(50 + 60 * t, 20 + 16 * t), SMOKE, 0.9 * (1.0 - t / 0.5), o.y + 1.0)
		"meteor":
			var v := int(p["a"]) % 4
			var fall := float(WS.A("FIRE")["fall"])
			if t < 0.0:
				var lead := float(AR.STONES["lead"]) if int(p.get("aim", 0)) != 0 else 0.9
				if t > -lead and int(p.get("aim", 0)) != 1:
					var k := c01(1.0 + t / lead)
					S.shadow("met%d" % v, 0, o, 0.5 + 1.0 * k, 0.25 + 0.4 * k)
					S.light(o, 70.0 * k, "fire", 0.7 * k * k)
				if t > -fall - 0.12:
					S.thing("met%d" % v, floori(ck * 16.0) % 5, o + _come(p) * 330.0 * (-t / fall), o.y + 1.0, 1.0, 1.0, 1.15)
			else:
				# (it ploughs in at a slant and breaks open, and what burns in it is spilt on along its way: one long tongue)
				var f := c01((dur - t) / 1.0)
				if not p.has("spill"):
					var e := Vector2(-_come(p).x, 0.16 + 0.34 * _h(w.x, w.y)).normalized() * (112.0 + 34.0 * _h(w.y, 3.0))
					p["spill"] = Sail.path(o - e * 0.2, o + e, 22.0, w.x * 3.0 + w.y)
					p["lit"] = Sail.lit(p["spill"], 0.0, 620.0)
				var way: PackedVector2Array = p["spill"]
				S.soak(way[way.size() / 3], 56.0, BURNT, 1.0 * f)
				S.light(way[way.size() / 3], 92.0 + 130.0 * c01(1.0 - t / 0.4), "fire", (0.42 + 0.06 * sin(ck * 13.0 + v)) * f + 0.8 * c01(1.0 - t / 0.4))
				if t < 1.5:
					S.thing("met%d" % v, v, o + Vector2(0, -7), o.y, 1.0, 1.0 - 0.8 * c01((t - 0.7) / 0.7))
				Sail.burn(S, "fire", way, p["lit"], t, 1.15, 168.0, Vector2(-signf(_come(p).x), 0.12), w.x + w.y * 2.0)
				if t > 0.55:
					Sail.smoulder(S, "fire", way.slice(0, clampi(roundi(way.size() * (0.35 + 0.6 * _h(w.y, 9.0))), 4, way.size())), t, 26.0 + 22.0 * _h(w.x, 8.0), f * c01((t - 0.55) / 0.4), w.x * 2.0 + w.y, 1.0)
		"ice":
			var F: Dictionary = WS.A("FROST")
			var fade := c01((dur - t) / 1.0)
			var f := Vector2(p["fx"], p["fy"])
			var reached := 0.6 + maxf(0.0, (t - float(F["hit"]) - 0.04) / float(F["race"])) * float(F["step"])
			var reach := minf(reached, 0.6 + (float(F["steps"]) - 1.0) * float(F["step"]))
			for i in 3:
				var d := reach * (0.3 + 0.3 * i)
				S.soak(K.at(w + f * d), (56.0 + 44.0 * i) * minf(1.0, reach / 3.0) * 1.35, RIME, 0.95 * fade)
			S.light(K.at(w + f * reach * 0.6), 280.0, "frost", 0.75 * c01(1.0 - (t - float(F["hit"])) / 1.6))
			for s in WS.D()["ice"]["steps"]:
				var u := t - float(s["t"])
				var st := float(F["stand"])
				if u <= 0.0 or u > st + 0.25:
					continue
				var q := WS.art_at(w.x, w.y, f.x, f.y, float(s["a"]), float(s["b"]))
				var so := K.at(q)
				var way := (so - o).x >= 0.0
				var far := Vector2(float(s["a"]), float(s["b"])).length() / WS.tile()
				var fan := deg_to_rad(float(F["fan"]))
				var key := "%d,%d" % [roundi((atan2(float(s["b"]), float(s["a"])) / fan + 0.5) * (float(F["lines"]) - 1.0)), roundi((far - 0.6) / float(F["step"]))]
				# (five lines of it racing out, one spike after another, the last of each line the greatest)
				var last := key.get_slice(",", 1) == "10"
				var up := minf(1.0, u / 0.08) if u < st else 1.0 - (u - st) / 0.25
				var v := posmod(roundi(float(s["a"]) * 3.1 + float(s["b"]) * 5.3), 4)
				S.thing("ice%d" % (4 if last else [0, 1, 3, 0][v]), 0 if way else 1, so, so.y, 1.0, up, (0.9 if last else 0.5 + 0.035 * far) + 0.12 * c01(1.0 - absf(u - 0.08) / 0.07))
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
			S.soak(o, 84.0, Color("#77727e"), 0.8 * c01((dur - t) / 4.0))
			S.soak(b, 90.0, BURNT, 0.9 * c01((dur - t) / 4.0))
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
	var r := (30.0 + 26.0 * sw) * minf(1.0, 0.35 + t / 0.5)
	var q := ball_at(p, t)
	S.shadow("met3", 0, o, (0.9 + 0.7 * sw) * minf(1.0, 0.4 + t), 0.55)
	if t - float(p["d"]) < 0.2:
		S.light(K.at(Vector2(p["b"], p["c"])), 330.0, "lightning", 1.3 * c01(1.0 - (t - float(p["d"])) / 0.2))
	S.light(o, 150.0 + 90.0 * sw, "lightning", 0.8 + 0.12 * sin(P._clock * 21.0) + 0.3 * sw)
	S.patch("light", q, Vector2(r, r) * 2.4, Color(K.LIGHT["lightning"], 0.4), 2)
	S.thing("ball%d" % (1 if sw > 0.35 else 0), floori(P._clock * (10.0 + 6.0 * sw)) % 6, q, o.y + 7.0, 1.0, 1.0, r / (34.0 if sw > 0.35 else 30.0))


static func ball_at(p: Dictionary, t: float) -> Vector2:
	return _o(p) + Vector2(0, -52.0 + 4.0 * sin(t * 3.0))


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
	S.light(o, 110.0, "poison", 0.7 * a)
	S.thing("pstone", 6, o, o.y - 30.0, a)
	var R := float(WS.TU("spore")["cloud"]["r"]) * 44.0
	S.thing("pcloud", clampi(floori(v * 8.0), 0, 7), o + Vector2(0, 8), o.y + 14.0, 1.0, 1.0, R / 58.0)
	S.thing("pcloud", clampi(floori(v * 8.0 + 0.6), 0, 7), o + Vector2(-R * 0.3, 2), o.y - 8.0, 0.9, 1.0, R / 74.0)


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
				S.thing("pcloud", clampi(floori(u * 16.0), 0, 7), q + Vector2(0, 24), dy, c01((0.4 - u) / 0.2), 1.0, 0.7)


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
				S.shadow("met3", 0, K.at(m.world + f * 1.2), 1.0 + 2.6 * c01((t - 0.2) / (hit - 0.3)), 0.6)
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
				S.shadow("met3", 0, q, (1.0 + 0.9 * low) * born, (0.3 + 0.4 * low) * (1.0 - gone))
				S.light(q, 110.0, "fire", (0.3 + 0.5 * low) * (1.0 - gone))
				S.thing("ham", pic, q + Vector2(0, -up), q.y - 7.0, 1.0 - gone, 1.0, 0.7 + 0.3 * born)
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
	var dim := 0.5 * smoothstep(1.2, 2.5, t) + 0.24 * smoothstep(float(D["dark"][0]), float(D["dark"][0]) + 0.12, t) if t < burst else 0.34 * (1.0 - smoothstep(burst + 1.2, burst + 2.4, t))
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
		S.thing("burst", int(v * 16.0), b, o.y, 1.0, 1.0, 1.0, 2)
	# (his signs hang there only once the tongues have thinned)
	for q in K.pic_list("left"):
		var left := float(q[2]) - v
		if left <= 0.0 or v < 0.34:
			continue
		var sp := 1.0 - pow(1.0 - c01(v / 0.8), 3.0)
		var at := b + Vector2(cos(q[0]) * q[1] * sp, 38.0 + sin(q[0]) * q[1] * 0.5 * sp - q[3] * sp + 5.0 * v - 2.5 * sin(v * 2.0 + q[0]))
		var heat := 3 if left < 0.12 else (2 if left < 0.3 else (1 if left < 0.55 else 0))
		S.thing("sign%d_%d" % [int(q[4]), int(q[5])], heat, at, o.y, 1.0, 1.0, 1.0, 2)


## THE MELD BEING MADE: the word on his tongs, the word in his shade's hand, brought together, and driven down.
static func _meld_made(P, S, m, t: float, o: Vector2) -> void:
	var M: Dictionary = AR.MELD
	var id: String = m.h2.meld_of()
	if id == "":
		return
	var L: Array = WS.D()["melds"][id]["words"]
	var list := "meldhigh" if int(m.h2.a1.get("high", 0)) != 0 else "hailstorm"
	var q := _held(m, list, t)
	var s := shade_hand(m, t)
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
		var from := _meets(m, list, float(M["meet"]), _held(m, list, float(M["meet"])), shade_hand(m, float(M["meet"])))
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
				if u > -0.62 and u < 0.0:
					var k := 1.0 + u / 0.62
					S.light(q, 74.0 * k, "fire", k)
				elif u >= 0.0 and u < float(E["hold"]) + float(E["cool"]):
					S.light(q, 150.0, "fire", 0.9 * c01(1.0 - u / 1.7))
					S.soak(q, 42.0, BURNT, 0.9 * c01((2.0 - u) / 0.6))
					S.part("fire", "blast%d" % (int(v["k"]) % 2), u, q + Vector2(0, 12), q.y + 4.0)
			# (out of each split one sheet of fire, lit as it breaks open, that stands up and falls over away from him)
			var cuts: Dictionary = p.get("cuts", {})
			var walls: Dictionary = p.get_or_add("walls", {})
			for k in cuts:
				if not walls.has(k) or int(walls[k][2]) != spots.size():
					var line := Sail.even(cuts[k])
					var t0 := 99.0
					var t1 := 0.0
					for v in spots:
						if roundi((float(v["k"]) - fposmod(float(v["k"]), 10.0)) / 10.0) == int(k):
							t0 = minf(t0, float(v["t"]))
							t1 = maxf(t1, float(v["t"]))
					var born := PackedFloat32Array()
					for i in line.size():
						born.append(lerpf(t0 - 0.05, t1, float(i) / maxi(1, line.size() - 1)))
					walls[k] = [line, born, spots.size()]
				var W: Array = walls[k]
				var out: Vector2 = (W[0][-1] - W[0][0]).normalized()
				Sail.burn(S, "fire", W[0], W[1], t, 1.25, 205.0, Vector2(out.x * 0.7 + (0.5 if int(k) % 2 else -0.5), 0.15), float(k) * 3.0 + w.x)
				Sail.smoulder(S, "fire", W[0], t, 24.0, c01((t - float(W[1][-1]) - 0.5) / 0.4) * c01((dur - 0.3 - t) / 1.0), float(k) + 9.0, 1.0)
		"hailstorm":
			S.soak(mid, R * 47.0, RIME, 0.5 * c01(t / 1.0) * end)
			S.light(mid, R * 44.0, "frost", 0.35 * end)
			for i in 6:
				S.smoke(mid + Vector2((i - 2.5) * 118.0 + 30.0 * sin(ck * 0.3 + i), -262.0 - 34.0 * _h(i, 31.0)), Vector2(120.0 + 110.0 * _h(i, 32.0), 34.0 + 34.0 * _h(i, 33.0)), CLOUD, 0.95 * c01(t / 0.7) * c01((float(WS.A("HAIL")["gone"][0]) + 0.6 - t) / 0.6))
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
					S.shadow("hail", v % 3, q, 0.5 + 0.9 * c01(1.0 + u / 0.8), 0.5)
				if u > -float(H["fall"]) and u < 0.0:
					S.thing("hail", v, q + Vector2(0.16, -1.0) * 300.0 * (-u / float(H["fall"])), q.y)
				elif u >= 0.0 and u < 0.75:
					S.thing("ice%d" % (0 if v % 3 else 1), v % 2, q + Vector2(0, 3), q.y, 1.0, 1.0 - c01((u - 0.45) / 0.3))
		"thunder":
			for i in 5:
				S.smoke(mid + Vector2((i - 2.0) * 130.0 + 24.0 * sin(ck * 0.4 + i), -268.0 - 34.0 * _h(i, 31.0)), Vector2(130.0 + 110.0 * _h(i, 32.0), 34.0 + 34.0 * _h(i, 33.0)), CLOUD, 0.95 * c01(t / 0.6) * end)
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
					S.light(q, 360.0, "lightning", 1.2 * c01(1.0 - after / 0.6))
					S.smoke(q, Vector2(50 + 90 * after, 20 + 20 * after), SMOKE, 0.9 * (1.0 - after / 0.8), q.y + 4.0)
		"avalanche":
			_avalanche(P, S, p, lay, t, f, C, R)
		"contagion":
			S.light(mid, R * 40.0, "poison", 0.35 * end)
			for s in spots:
				var u := t - float(s["t"])
				var q := K.at(Vector2(s["x"], s["y"]))
				if u > -0.3:
					S.light(q, 130.0, "poison", 0.9 * c01(1.0 - u / 2.5))
					S.soak(q, 64.0 * c01((u + 0.3) / 0.3), ROTTEN, 0.9 * c01((3.0 - u) / 0.8))
				if u > 0.0 and u < 2.4:
					S.thing("pcloud", clampi(floori(u / 2.4 * 8.0), 0, 7), q + Vector2(0, 6), q.y, 1.0, 1.0, 0.95)
		"scald":
			var SC: Dictionary = WS.A("SCALD")
			var flash := float(SC["flash"])
			var hang := flash + float(SC["hang"])
			S.soak(o, 124.0, RIME, c01(t / 0.35) * c01(1.0 - (t - float(SC["heat"][0])) / 0.8))
			if t > float(SC["heat"][0]) and t < flash:
				S.light(o, 190.0, "fire", c01((t - float(SC["heat"][0])) / 0.6))
			if t > flash - 0.1 and t < hang:
				var a := c01((t - flash + 0.1) / 0.25) * c01((hang - t) / 0.6)
				# (the ice he laid goes up as steam: splinters flung, and clouds that roll up off the stones, no two alike)
				if t < flash + 0.8:
					S.part("steam", "burst0", t - flash, o + Vector2(-54, 24), o.y + 30.0)
					S.part("steam", "burst1", t - flash - 0.05, o + Vector2(60, 14), o.y + 20.0)
				for i in 13:
					var g := TAU * _h(i, 5.0)
					var rr := 60.0 + 52.0 * _h(i, 6.0)
					var q := o + Vector2(cos(g) * rr, sin(g) * rr * 0.5)
					var at := fposmod(ck * (0.5 + 0.3 * _h(i, 7.0)) + _h(i, 8.0), 1.0)
					S.part("steam", "puff%d" % (i % 4), at, q + Vector2(26.0 * at, 0), q.y, 1.0, a * c01(at * 5.0), false, 0, 14.0)
				# (a great cloud of it, that hides him)
				for i in 7:
					S.smoke(o + Vector2((i - 3.0) * 34.0, -26.0 - 22.0 * (i % 3) + 6.0 * sin(ck * 1.3 + i)), Vector2(96.0 + 20.0 * (i % 2), 62.0), STEAM, 1.0 * a, o.y + 8.0 + (i - 3) * 2.0)
			for kind in ["fire", "frost"]:
				var B := WM.scald_beam_at(t, kind)
				if B.is_empty():
					continue
				var d := _beam_way(f, float(B["ang"]))
				var far := WS.to_edge(w.x, w.y, d.x, d.y, 0.0)
				var a := K.at(w + d * 0.35)
				var b := K.at(w + d * far)
				for i in 3:
					S.light(a.lerp(b, 0.25 + 0.3 * i), 120.0, kind, 0.7 * maxf(0.25, float(B["on"])))
				if float(B["on"]) <= 0.0:
					continue
				var j = S._next(0)
				j.texture = K._white
				j.region_enabled = false
				j.material = K.mat("jet_" + kind)
				j.rotation = (b - a).angle()
				j.scale = Vector2(a.distance_to(b), 46.0) / 64.0
				j.position = Vector2(a.x, a.y - 22.0)
				j.offset = Vector2(0.0, -32.0)
				j.z_index = 0
				j.modulate = Color(1, 1, 1, float(B["on"]))
				if kind == "frost":
					for i in 4:
						var q := a.lerp(b, (i + 0.9) / 4.4)
						S.thing("ice%d" % (2 + i % 2), int(b.x > a.x) ^ (i % 2), q + Vector2(0, 7), q.y + 5.0, 1.0, 0.8 + 0.2 * sin(ck * 9.0 + i))
				else:
					S.flame("blast1", fposmod(ck, 0.6), b + Vector2(0, 8), b.y + 3.0, 0.7)
		"blight":
			var B: Dictionary = WS.A("BLIGHT")
			var k := c01(t / float(B["spread"][1]))
			var at := WS.own(w.x, w.y, f.x, f.y, float(WS.A("BLIGHT_AT")[0]), 0.0)
			S.soak(K.at(at), 330.0 * maxf(0.12, k), ROTTEN, 0.8 * end)
			S.light(K.at(at), 330.0 * maxf(0.2, k), "poison", 0.55 * end)
			var life := float(WS.D()["fig"]["TREE_LIFE"]) if WS.D()["fig"].has("TREE_LIFE") else 3.0
			var n := 0
			for tr in spots:
				n += 1
				var u := t - float(tr["t"])
				# (every other one: few and great, not a wood)
				if u < 0.0 or n % 2 == 0:
					continue
				var q := K.at(Vector2(tr["x"], tr["y"]))
				var up := (minf(1.0, u / 0.16) + 0.0) * c01((dur - 0.2 - t) / 0.7)
				S.thing("tree%d" % (int(tr["k"]) % 4), n / 2 % 2, q, q.y, 1.0, up, 1.4 + 0.16 * c01(1.0 - absf(u - 0.16) / 0.12))
				S.light(q, 60.0, "poison", 0.5 * up)
			void_(life)
		"fumes":
			for s in spots:
				var q := K.at(Vector2(s["x"], s["y"]))
				var r := float(s.get("r", 1.5)) * WM.fumes_spread_at(s, t) * 45.0
				var boom := t - float(s.get("done", 99.0))
				if boom < 0.0 and r > 2.0:
					S.soak(q, r, ROTTEN, 0.8)
					S.light(q, r * 1.2, "poison", 0.5)
					for i in 3:
						S.smoke(q + Vector2((i - 1) * r * 0.42, -12.0 - 8.0 * (i % 2)), Vector2(r * 0.66, r * 0.42), FOUL, 0.95, q.y + (i - 1) * r * 0.22)
				elif boom >= 0.0 and boom < 1.4:
					S.soak(q, r, BURNT, 0.9 * c01((1.4 - boom) / 0.6))
					S.light(q, 320.0, "fire", 1.15 * c01(1.0 - boom / 0.7))
					S.part("fire", "blast0", boom, q + Vector2(0, 12), q.y + 3.0)
					S.part("foul", "blast1", boom - 0.06, q + Vector2(-r * 0.5, 4), q.y - 6.0)
					# (the whole cloud goes up as one sheet, and rolls over)
					if not s.has("spill"):
						var g := PI * _h(float(s["k"]), 4.0)
						var e := Vector2(cos(g), 0.45 * sin(g)) * r * 1.15
						s["spill"] = Sail.path(q - e, q + e, r * 0.8, float(s["k"]))
						s["lit"] = Sail.lit(s["spill"], 0.0, 900.0)
					Sail.burn(S, "fire", s["spill"], s["lit"], boom, 1.2, 200.0, Vector2(0.9 if int(s["k"]) % 2 else -0.9, 0.2), float(s["k"]) * 2.0)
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
			S.soak(mid, R * 47.0, RIME, 0.62 * on)
			S.light(o, E * 52.0, "fire", 0.75 * on)
			# (one sheet of wind: its far half under the figures, its near half over them)
			S.patch("gale_frost", o, Vector2(1.0, 0.5) * E * 45.0 / 0.27, Color(0.0, 0, 0, on))
			S.patch("gale_frost", o, Vector2(1.0, 0.5) * E * 45.0 / 0.27, Color(1.0, 0, 0, on * 0.9), 2)
			# (torn snow driven round him, thick outside the calm; within it the floor is bare and lit)
			for i in 34:
				var g := TAU * _h(i, 11.0) + ck * (1.5 + 0.7 * _h(i, 12.0))
				var r := E * 45.0 * (1.28 + 2.3 * _h(i, 13.0))
				var q := o + Vector2(cos(g) * r, sin(g) * r * 0.5)
				S.smoke(q + Vector2(0, -14.0 - 30.0 * _h(i, 14.0)), Vector2(58.0 + 40.0 * _h(i, 15.0), 13.0 + 12.0 * _h(i, 16.0)), SNOW, 0.8 * on, q.y)
			for i in 14:
				var g := TAU * _h(i, 1.0) + ck * (1.6 + _h(i, 2.0))
				var r := E * 45.0 * (1.35 + 2.0 * _h(i, 3.0))
				var q := o + Vector2(cos(g) * r, sin(g) * r * 0.5)
				S.thing("hail", i % 6, q + Vector2(0, -16.0 - 30.0 * _h(i, 4.0)), q.y, on)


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


## AVALANCHE: ice and boulders the whole hall wide, one strip along its edge spared; it parts round him and his shade.
static func _avalanche(P, S, p: Dictionary, lay: Dictionary, t: float, f: Vector2, C: Vector2, R: float) -> void:
	var AV: Dictionary = WS.A("AVAL")
	var A := WM.avalanche_at(t)
	var side := Vector2(f.y, -f.x) * float(lay.get("side", 1))
	var safe := float(WS.TU2("avalanche")["safe"])
	var out := float(AV["rumble"][1])
	var him = p.get("src")
	var hw: Vector2 = him.world if him != null and is_instance_valid(him) else C
	# (the wall it breaks out of; the strip where it does not come, warm)
	var wall := K.at(C - f * R)
	var a := c01(t / 0.5) * c01((float(p["dur"]) - t) / 0.8)
	S.light(wall, 330.0, "frost", 0.9 * a)
	S.light(K.at(C + side * (R - safe * 0.5)), 150.0, "fire", 0.85 * c01(t / 0.4) * c01((float(p["dur"]) - 0.6 - t) / 0.5))
	if t < out + 0.4:
		for i in 9:
			var q := -R * 0.8 + i * (R * 1.6 - safe) / 8.0
			var b := C + side * q - f * (sqrt(maxf(0.0, R * R - q * q)) - 0.1)
			var o := K.at(b)
			S.thing("ice%d" % (3 + i % 3), 0 if f.x - f.y >= 0.0 else 1, o + Vector2(sin(t * 60.0 + i) * 1.6, 0), o.y, 1.0, c01((t - 0.2 - 0.09 * _h(i, 3.0) * 9.0) / 0.35))
	if float(A["front"]) <= 0.0:
		return
	var front := float(A["front"]) - R
	var tail := float(A["tail"]) - R
	S.soak(K.at(C), R * 46.0, RIME, 0.8 * c01((float(p["dur"]) - t) / 1.0))
	S.light(K.at(C), R * 44.0, "frost", 0.6 * c01((float(p["dur"]) - t) / 1.0))
	if tail > R - 0.2:
		return
	# (the snow itself: a river of it from wall to wall, its front rolling over, thrown up where it breaks)
	for i in 64:
		var q := -R + (2.0 * R - safe - 0.5) * (floorf(i / 8.0) + _h(i, 17.0)) / 8.0
		var half := sqrt(maxf(0.0, R * R - q * q)) - 0.2
		var s := -half + fposmod((t - out) * 10.0 + 2.0 * half * (i % 8) / 8.0, 2.0 * half)
		if i % 8 == 0 and front > -half and front < half:
			s = front
		elif s > front or s < tail:
			continue
		var b := C + side * q + f * s
		if (b - hw).length() < 1.7:
			continue
		var o := K.at(b)
		var lead := c01(1.0 - (front - s) / 2.0)
		S.smoke(o + Vector2(0, -10.0 - 26.0 * lead), Vector2(76.0 + 22.0 * _h(i, 18.0), 34.0 + 26.0 * lead), SNOW, 1.0, o.y - 6.0 + 12.0 * lead)
	for i in 58:
		var q := -R + (2.0 * R - safe - 0.25) * _h(i, 7.0)
		var half := sqrt(maxf(0.0, R * R - q * q)) - 0.1
		# (each comes down the hall again and again while it runs; the first of them are its front)
		var pace := 9.0 + 4.0 * _h(i, 8.0)
		var s := -half + fposmod((t - out) * pace + 2.0 * half * _h(i, 9.0), 2.0 * half)
		if s > front or s < tail or (i % 5 == 0 and front < half):
			if i % 5 == 0 and front > -half and front < half:
				s = front
			else:
				continue
		var b := C + side * q + f * s
		# (round him, not through him)
		var d := b - hw
		if d.length() < 2.1:
			var away := d.dot(side)
			b += side * (1.0 if away >= 0.0 else -1.0) * (2.1 - absf(away)) * 0.9
			if (b - hw).length() < 1.3 or (b - C).dot(side) > R - safe:
				continue
		var o := K.at(b)
		var rock := i % 3 != 0
		var hop := absf(sin(t * (5.0 + 3.0 * _h(i, 4.0)) + i)) * 20.0
		if rock:
			S.thing("rock%d" % (i % 4), floori(t * 11.0 + i) % 5, o + Vector2(0, -14.0 - hop), o.y)
		else:
			S.thing("ice%d" % (1 + i / 3 % 4), (i / 3 % 2) if f.x - f.y >= 0.0 else 1, o + Vector2(0, 4), o.y, 1.0, 0.8 + 0.2 * sin(t * 13.0 + i))
	for i in 9:
		var q := -R * 0.92 + i * (R * 1.84 - safe) / 8.0
		var half := sqrt(maxf(0.0, R * R - q * q))
		var s := clampf(front, -half, half) if front < half else -half + fposmod(t * 8.0 + i * 3.7, 2.0 * half)
		var b := C + side * q + f * s
		if (b - hw).length() < 1.9:
			continue
		var o := K.at(b)
		S.smoke(o + Vector2(0, -20), Vector2(70, 40), SNOW, 0.95 * c01((R - tail) / 2.0), o.y + 6.0)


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
		"orb":
			var life := float(WS.TU("bolt")["life"])
			var q := ball_at(p, t)
			var tk := _tick(P, 16.0)
			if t < life:
				pass
			if t - float(p["d"]) < 0.16 and t < life:
				g.bolt(q, K.at(Vector2(p["b"], p["c"])) + Vector2(0, -4), 9.0, tk * 3, 1)
				g.sparks(K.at(Vector2(p["b"], p["c"])), (t - float(p["d"])) / 0.4, 16, 80.0, K.BOLT, float(p["d"]))
			var u := (t - life) / 0.4
			if u >= 0.0 and u < 1.0:
				# (it goes up in one trunk, and three strokes come down round where it hung)
				g.bolt(q + Vector2(40, -860), q, 15.0 * (1.0 - u) + 1.0, tk * 11, 2, 1.0 - u * 0.5, K.BOLT, 0.055)
				for i in 3:
					var e := Vector2.from_angle(TAU * i / 3.0 + float(p["x"]))
					var R := float(p.get("br", WS.TU("bolt")["burst"]["reach"])) * 45.0
					var to := o + Vector2(e.x, e.y * 0.5) * R * 0.78
					if u > 0.12 * i:
						g.bolt(to + Vector2(70.0 * e.x, -760), to, 11.0 * (1.0 - u) + 1.0, tk * 11 + i, 1, 1.0 - u * 0.5, K.BOLT, 0.055)
				g.chips(o, u * 0.7, 24, 190.0, 40.0, 8.0)
		"trap":
			var sp := float(p["a"])
			if sp != 0.0:
				g.sparks(o + Vector2(0, -12), (t - sp - 0.2) / 0.5, 18, 80.0, K.ROT, float(p["x"]))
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
					if u >= 0.0 and u < 0.2:
						g.bolt(q + Vector2(90, -900), q, 11.0, _tick(P, 20.0) * 3 + int(s["k"]), 1, 1.0 - u * 2.0, K.BOLT, 0.055)
					g.sparks(q, u / 0.4, 20, 100.0, K.BOLT, float(s["k"]))
				elif u > -float(H["fall"]) and u < 0.0:
					var e := q + Vector2(0.16, -1.0) * 300.0 * (-u / float(H["fall"]))
					g.line(e + Vector2(6, -46), e, 1.0, 3.0, Color(K.FROST[2], 0.75))
				elif u >= 0.0 and u < 0.35:
					g.chips(q, u / 0.35, 6, 46.0, 14.0, float(s["k"]), K.FROST)
		"thunder":
			for s in p.get("lay", {}).get("spots", []):
				var u := t - float(s["t"]) - float(s.get("r", 0.6))
				var q := K.at(Vector2(s["x"], s["y"]))
				if u >= 0.0 and u < 0.42:
					g.bolt(q + Vector2(90, -900), q + Vector2(0, -44), 17.0 * (1.0 - u / 0.5), _tick(P, 20.0) * 3 + int(s["k"]), 2, 1.0 - u * 1.4, K.BOLT, 0.055)
				g.chips(q, u / 0.8, 30, 200.0, 48.0, float(s["k"]))
				g.sparks(q, u / 0.5, 40, 190.0, K.BOLT, float(s["k"]) + 2.0, 0.6)
				if u < 0.0 and u > -float(s.get("r", 0.6)) and _h(_tick(P, 12.0), float(s["k"])) < 0.5:
					g.bolt(q + Vector2(80, -900), q + Vector2(40, -300), 2.5, _tick(P, 12.0), 3, 0.7)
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
		"scald":
			g.sparks(o + Vector2(0, -20), (t - float(WS.A("SCALD")["flash"])) / 0.6, 40, 170.0, K.FROST, 3.0)
	g.flush(c)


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
	var s := shade_hand(m, t)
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
		_swung(g, m, list, t, float(M["slam"]) - 0.13, float(M["slam"]) + 0.02, K.OF[mine])
		g.sparks(stone(m, list, 2.12), (t - float(M["melded"])) / 0.5, 40, 170.0, K.OF[its], 4.0)
		g.sparks(stone(m, list, float(M["slam"])), (t - float(M["slam"])) / 0.55, 50, 220.0, K.OF[mine], 5.0, 0.7)
		g.chips(stone(m, list, float(M["slam"])), (t - float(M["slam"])) / 0.7, 34, 190.0, 50.0, 7.0)


## This frame's lights are given with the light on the floor (ws_anew_kit.gd light).
static func spots(_P, _p: Dictionary) -> void:
	pass
