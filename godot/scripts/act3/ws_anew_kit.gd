## THE PIECES the Warped Wordsmith's anew words are drawn with (ws_anew_paint.gd): a mark's sprites (Set), and what is drawn as pieces (Geo). Colours, shaders, pictures: ws_anew_base.gd.
extends "res://scripts/act3/ws_anew_base.gd"

const B := preload("res://scripts/act3/ws_anew_base.gd")
const AF := preload("res://scripts/act3/ws_anew_floor.gd")
const Mats := preload("res://scripts/act3/ws_anew_mats.gd")

# --- WHAT STANDS AMONG THE FIGURES, AND WHAT LIES UNDER THEM: sprites kept by the mark and used again ---------------------------------------------------------

## One mark's sprites this frame: `stand`s in the figures' own depth, `lay`s on the floor under its cracks, `over`s above all. end() hides what was not used.
class Set:
	var P
	var p: Dictionary
	var n := [0, 0, 0]
	## (sheets that stand, ws_anew_sail.gd)
	var n_sails := 0
	var pools: Array
	var homes: Array

	func _init(P_, p_: Dictionary) -> void:
		P = P_
		p = p_
		if not p.has("fx_pool"):
			p["fx_pool"] = []
		if not p.has("fx_floor"):
			var f := Node2D.new()
			f.show_behind_parent = true
			P.add_child(f)
			p["fx_floor"] = f
			var o := Node2D.new()
			(P._air if P._air != null else P).add_child(o)
			p["fx_over"] = o
			p["laid"] = []
			p["overs"] = []
		pools = [p["fx_pool"], p["laid"], p["overs"]]
		homes = [P.stands, p["fx_floor"], p["fx_over"]]

	func _next(k: int) -> Sprite2D:
		var L: Array = pools[k]
		var s: Sprite2D
		if n[k] < L.size():
			s = L[n[k]]
		else:
			s = Sprite2D.new()
			s.centered = false
			homes[k].add_child(s)
			L.append(s)
		n[k] += 1
		s.visible = true
		s.rotation = 0.0
		s.scale = Vector2.ONE
		return s

	func end() -> void:
		for k in 3:
			for i in range(n[k], pools[k].size()):
				if is_instance_valid(pools[k][i]):
					pools[k][i].visible = false
		if p.has("sails"):
			for i in range(n_sails, p["sails"].size()):
				if is_instance_valid(p["sails"][i]):
					p["sails"][i].visible = false

	## Picture `i` of `name`, its anchor at `o` (canvas), in the depth of `dy` (a canvas y); `up` how much of it is out of the floor (0 to 1), from its foot; `k` its size.
	func thing(name: String, i: int, o: Vector2, dy: float, a := 1.0, up := 1.0, k := 1.0, layer := 0, tint := Color.WHITE) -> Sprite2D:
		if a <= 0.0 or up <= 0.02:
			return null
		var q: Array = B.pic(name, i)
		var s := _next(layer)
		s.texture = B.tex()
		s.material = B.mat("ink")
		s.region_enabled = true
		var foot := float(q[5])
		var shown: float = float(q[3]) if up >= 1.0 else minf(float(q[3]), foot * up + (float(q[3]) - foot) * up)
		s.region_rect = Rect2(q[0], q[1], q[2], shown)
		s.position = Vector2(roundf(o.x), dy if layer == 0 else roundf(o.y))
		s.scale = Vector2(k, k)
		var rise := 0.0 if up >= 1.0 else float(q[3]) - shown
		s.offset = Vector2(-float(q[4]), ((roundf(o.y) - dy) / k if layer == 0 else 0.0) - foot + rise)
		s.modulate = Color(tint, a)
		return s

	## One of Blight's dead trees, `up` how much of it is out of the floor; `name` "tree" as it stands, "gone" withered.
	func tree(name: String, i: int, o: Vector2, up: float, k := 1.0, tint := Color.WHITE) -> void:
		if up <= 0.02:
			return
		var t := B.wood()
		var q: Array = B._woods[name][i]
		var s := _next(0)
		s.texture = t
		s.material = B.mat("wood")
		s.region_enabled = true
		var foot := float(q[5])
		var shown: float = float(q[3]) if up >= 1.0 else foot * up
		s.region_rect = Rect2(q[0], q[1], q[2], shown)
		s.position = o.round()
		s.scale = Vector2(k, k)
		s.offset = Vector2(-float(q[4]), -foot + (0.0 if up >= 1.0 else foot - shown))
		s.modulate = tint

	## A puff of cloud in two colours (`of`: "fumes", "fire", "own"), that opens round the hero where it stands before the hero.
	func cloud(of: String, name: String, i: int, o: Vector2, dy: float, a := 1.0, k := 1.0, light := 1.0) -> void:
		var s := thing(name, i, o, dy, a, 1.0, k)
		if s == null:
			return
		s.material = B.mat("cloud_" + of)
		var before := 0.0
		if P.hero != null and is_instance_valid(P.hero):
			var h: Vector2 = B.at(P.hero.world)
			s.material.set_shader_parameter("hero", h + Vector2(0, -24))
			before = 1.0 if dy > h.y else 0.0
		s.modulate = Color(before, light, 1.0, a)

	## One of those clouds of a few great lobes: round `o` on the floor, `r` wide; `kind` 0 gas, 1 fire, 2 smoke, `u` how far it is through.
	func lobes(kind: int, o: Vector2, r: float, seed: float, g: float, u := 0.0, a := 1.0) -> void:
		# (before the hero or behind: two materials, for only what is before him thins where he stands)
		var before: bool = P.hero != null and is_instance_valid(P.hero) and o.y + r * 0.16 > (B.at(P.hero.world) as Vector2).y
		var name := "lobe_%d%s" % [kind, "_f" if before else ""]
		# (the gas stands as high as November's, twice the hero; its fire a little higher)
		var tall := 1.38 if kind == 0 else 1.14 if kind == 1 else 1.0
		var s := patch(name, o + Vector2(0, (-1.2 if kind == 2 else -1.02 if kind == 3 else -0.41 * tall) * r), Vector2(1.6, 2.0) * r if kind == 2 else Vector2(r, r * tall) * 1.7, Color(fposmod(seed * 0.137 + 0.11, 1.0), g, u, a), 0, o.y + r * 0.16)
		if s != null and before:
			var h: Vector2 = B.at(P.hero.world)
			# (one material to a kind: the hole is where the hero is, and only in what stands before the hero)
			s.material.set_shader_parameter("hero", h + Vector2(0, -26))

	## HEAVY GAS lying round `o`, `r` wide: `kind` 0 to 4, five clouds, none like another; `g` how far it has spread; `warm` 0 to 1 how the side towards `way` (canvas) glows of a cloud that has just gone up there.
	func gas(kind: int, o: Vector2, r: float, g: float, warm := 0.0, way := Vector2.RIGHT, a := 1.0) -> void:
		var before: bool = P.hero != null and is_instance_valid(P.hero) and o.y + r * 0.16 > (B.at(P.hero.world) as Vector2).y
		var turn := floorf(fposmod(way.angle() / TAU, 1.0) * 8.0 + 0.5)
		var s := patch("gas" + ("_f" if before else ""), o + Vector2(0, -0.62 * r), Vector2(1.75, 1.75) * r, Color((kind + 0.5) / 8.0, g, (fposmod(turn, 8.0) + 0.02 + 0.93 * clampf(warm, 0.0, 1.0)) / 8.0, a), 0, o.y + r * 0.16)
		if s != null and before:
			s.material.set_shader_parameter("hero", (B.at(P.hero.world) as Vector2) + Vector2(0, -26))

	## A beam from `a` to `b` (canvas), "fire" or "frost".
	func beam(kind: String, a: Vector2, b: Vector2, on: float) -> void:
		var m := (a + b) * 0.5
		var s := patch("beam_" + kind, m, (b - a).abs() * 0.5 + Vector2(72, 72), Color.WHITE, 0, maxf(m.y, minf(a.y, b.y) + 20.0))
		if s != null:
			s.material.set_shader_parameter("p0", a)
			s.material.set_shader_parameter("p1", b)
			s.material.set_shader_parameter("on", on)

	## A streak of snow, `long` by `wide`, along `way` (canvas).
	func streak(o: Vector2, way: Vector2, long: float, wide: float, a := 1.0) -> void:
		# (never over the rim)
		if not AF.inside(o + way * long * 0.42, 8.0) or not AF.inside(o - way * long * 0.42, 8.0):
			return
		B.tex()
		var s := _next(0)
		s.texture = B._white
		s.material = B.mat("streak")
		s.region_enabled = false
		s.rotation = way.angle()
		s.scale = Vector2(long, wide) / 64.0
		s.position = o
		s.offset = Vector2(-32.0, -32.0)
		s.modulate = Color(1, 1, 1, a)

	## A painted part of one of the heroes' materials by its name (ws_anew_mats.gd), `t` seconds into it (a loop, or played once), its foot at `o`.
	func part(of: String, name: String, t: float, o: Vector2, dy: float, k := 1.0, a := 1.0, loop := false, layer := 0, rate := 0.0) -> bool:
		var A: Dictionary = Mats.pics(of)
		var f: Dictionary = A["pics"][name]
		var m := int(f["at"].size() / 2)
		var i := floori(t * (rate if rate > 0.0 else maxf(1.0, float(f["fps"]))))
		if a <= 0.0 or t < 0.0 or (not loop and i >= m):
			return false
		i = i % m
		var s := _next(layer)
		s.texture = A["tex"]
		s.material = B.mat("tone_" + of)
		s.region_enabled = true
		s.region_rect = Rect2(f["at"][2 * i], f["at"][2 * i + 1], f["w"], f["h"])
		s.scale = Vector2(k, k)
		s.position = Vector2(roundf(o.x), dy if layer == 0 else roundf(o.y))
		s.offset = Vector2(-float(f["ax"]), ((roundf(o.y) - dy) / k if layer == 0 else 0.0) - float(f["ay"]))
		s.modulate = Color(1, 1, 1, a)
		return true

	func flame(name: String, t: float, o: Vector2, dy: float, k := 1.0, a := 1.0, foul := false, loop := true, layer := 0) -> bool:
		return part("foul" if foul else "fire", name, t, o, dy, k, a, loop, layer)

	## A patch made by a shader: `kind`, its middle `o`, its half size `r`; its colour and strength.
	func patch(kind: String, o: Vector2, r: Vector2, col: Color, layer := 1, dy := INF) -> Sprite2D:
		if col.a <= 0.01 or r.x < 1.0 or r.y < 1.0:
			return null
		B.tex()
		var s := _next(layer)
		s.texture = B._white
		# (what lies on the last hall's floor ends at its curb)
		s.material = B.mat(kind + "_floor" if layer == 1 and kind in ["light", "soak", "smoke"] and AF.own() else kind)
		s.region_enabled = false
		s.scale = r / 32.0
		if layer == 0:
			s.position = Vector2(o.x, dy)
			s.offset = Vector2(-32.0, -32.0 + (o.y - dy) * 32.0 / r.y)
		else:
			s.position = o
			s.offset = Vector2(-32.0, -32.0)
		s.modulate = col
		return s

	func light(o: Vector2, r: float, word: String, k: float) -> void:
		var c: Color = B.LIGHT[word]
		patch("light", o, Vector2(r, r * 0.5), Color(c, k))
		if P.look != null and k > 0.05:
			P.look.spot(o / 2.0, r * 0.42, minf(0.9, 0.7 * k))

	## The whole hall darker by `k`, all that stands in it too.
	func shade_all(o: Vector2, k: float, col := Color(0.012, 0.006, 0.03), layer := 2) -> void:
		B.tex()
		var s := _next(layer)
		s.texture = B._white
		s.material = null
		s.region_enabled = false
		s.scale = Vector2(60, 40)
		s.position = o
		s.offset = Vector2(-32.0, -32.0)
		s.modulate = Color(col, k)

	## A soft round of shade on the floor under what hangs or falls over it.
	func dim(o: Vector2, r: float, k: float) -> void:
		patch("shade", o, Vector2(r, r * 0.5), Color(1, 1, 1, B.c01(k)))

	func soak(o: Vector2, r: float, col: Color, k: float) -> void:
		patch("soak", o, Vector2(r, r * 0.5), Color(col, B.c01(k)))

	func smoke(o: Vector2, r: Vector2, col: Color, k: float, dy := INF) -> void:
		patch("smoke", o, r, Color(col, B.c01(k)), 2 if is_inf(dy) else 0, dy)

	## A picture's own shadow, flat on the floor.
	func shadow(name: String, i: int, o: Vector2, k: float, a: float) -> void:
		var q: Array = B.pic(name, i)
		var s := _next(1)
		s.texture = B.tex()
		s.material = B.mat("dark")
		s.region_enabled = true
		s.region_rect = Rect2(q[0], q[1], q[2], q[3])
		s.scale = Vector2(k, k * 0.5)
		s.position = o
		s.offset = Vector2(-float(q[2]) * 0.5, -float(q[3]) * 0.5)
		s.modulate = Color(1, 1, 1, a)


# --- PIECES: cracks, bolts, sparks, stones, all of one canvas's in one go ------------------------------------------------------------------------------------

class Geo:
	var v := PackedVector2Array()
	var c := PackedColorArray()
	var ix := PackedInt32Array()

	func quad(a: Vector2, b: Vector2, d: Vector2, e: Vector2, col: Color) -> void:
		var n := v.size()
		v.append(a); v.append(b); v.append(d); v.append(e)
		c.append(col); c.append(col); c.append(col); c.append(col)
		ix.append(n); ix.append(n + 1); ix.append(n + 2); ix.append(n); ix.append(n + 2); ix.append(n + 3)

	func line(a: Vector2, b: Vector2, w: float, w2: float, col: Color) -> void:
		var d := b - a
		if d.length_squared() < 0.01:
			return
		var o := d.orthogonal().normalized()
		quad(a + o * w * 0.5, b + o * w2 * 0.5, b - o * w2 * 0.5, a - o * w * 0.5, col)

	func flush(on: CanvasItem) -> void:
		if not ix.is_empty():
			RenderingServer.canvas_item_add_triangle_array(on.get_canvas_item(), ix, v, c)

	## THE FLOOR SPLIT along `pts` (canvas), as far as `grow` of it: its far lip lit, black, and what burns down in it, `cols`; `hot` how much; `a` how much of it is left.
	func fissure(pts: PackedVector2Array, wide: float, cols: Array, hot: float, grow: float, a := 1.0, seed := 0.0) -> void:
		var n := pts.size() - 1
		if n < 1 or grow <= 0.0 or a <= 0.0:
			return
		var top := minf(float(n), grow * n)
		var L := PackedVector2Array()
		var W := PackedFloat32Array()
		for i in mini(n, ceili(top)) + 1:
			var u := float(i) / n
			var k := minf(1.0, maxf(0.0, top - i) + 0.12)
			L.append(pts[i] if i <= top else pts[i - 1].lerp(pts[i], top - (i - 1)))
			W.append((wide * (1.0 - pow(u, 1.6)) * (0.65 + 0.6 * fposmod(i * 0.618 + seed, 1.0)) + 0.8) * minf(1.0, k * 1.4))
		for pass_ in [[1.55, -1.5, B.STONE[2], a * 0.9], [1.4, 1.0, Color(0.025, 0.015, 0.045), a], [0.95, 1.5, cols[1], a * hot], [0.6, 2.0, cols[2], a * hot], [0.28, 2.0, cols[4], a * hot]]:
			var col := Color(pass_[2], pass_[3])
			if col.a <= 0.02:
				continue
			for i in L.size() - 1:
				var w0: float = W[i] * float(pass_[0])
				var w1: float = W[i + 1] * float(pass_[0])
				var o := Vector2(0, float(pass_[1]))
				var sd := (L[i + 1] - L[i]).orthogonal().normalized()
				sd = Vector2(sd.x, sd.y * 0.75)
				quad(L[i] + sd * w0 * 0.5 + o, L[i + 1] + sd * w1 * 0.5 + o, L[i + 1] - sd * w1 * 0.5 + o, L[i] - sd * w0 * 0.5 + o, col)

	func fan(m: Vector2, q: PackedVector2Array, col: Color, k := 1.0, off := Vector2.ZERO) -> void:
		var n := v.size()
		v.append(m + off)
		c.append(col)
		for i in q.size():
			v.append(m + (q[i] - m) * k + off)
			c.append(col)
			ix.append(n); ix.append(n + 1 + i); ix.append(n + 1 + (i + 1) % q.size())

	## THE FLOOR IN BROAD PLATES (ws_anew_base.gd shards): its own grey stone, broken, each piece tipped its own way with a thickness and a lit edge; between them what burns (or freezes) under them, wide here, a
	## hair there. It breaks from the middle outward by `grow`; `hot` how much it still burns (0: dead black joints), `a` how much of it is left, `heave` how far the plates are thrown up. Fire chars its
	## plates from the middle; frost whitens them.
	func plates(L: Array, cols: Array, hot: float, grow: float, a := 1.0, heave := 0.0) -> void:
		if grow <= 0.0 or a <= 0.02:
			return
		var ice: bool = cols[2] == B.FROST[2]
		var bolt: bool = cols[2] == B.BOLT[2]
		var K := PackedFloat32Array()
		for s in L:
			var k := clampf((grow * 1.25 - float(s[2])) * 5.0, 0.0, 1.0)
			K.append(k)
			if k <= 0.0:
				continue
			# (hotter in the middle, cold first at the edge)
			var h := clampf(hot * 1.5 - float(s[2]) * 0.9, 0.0, 1.0)
			var under := Color(0.03, 0.02, 0.045)
			if ice:
				under = Color("#0c1a34").lerp(Color("#24506e"), h * 0.7)
			else:
				under = under.lerp(cols[1], clampf(h * 2.2, 0.0, 1.0)).lerp(cols[2], clampf(h * 2.0 - 0.7, 0.0, 1.0)).lerp(cols[3], clampf(h * 2.4 - 1.6, 0.0, 1.0))
			fan(s[0], s[1], Color(under, a * k), 1.0, Vector2(0, 1.0))
		for n in L.size():
			var s: Array = L[n]
			var k := K[n]
			if k <= 0.0:
				continue
			var m: Vector2 = s[0]
			var q: PackedVector2Array = s[1]
			var out := float(s[2])
			var i0 := B.hh(roundf(m.x), n)
			var i1 := B.hh(n, roundf(m.y))
			# (tipped: slid a little aside, one side of it higher than the other)
			var slid: Vector2 = Vector2(i1 - 0.5, 0.5 * (i0 - 0.5)) * 7.0 * k
			var tip := Vector2.from_angle(TAU * i1) * (0.05 + 0.13 * i0 * (1.0 - 0.6 * out)) * k
			var up := -(1.0 + 4.0 * i0 * (1.0 - 0.7 * out)) * k - heave * (0.3 + i0) * (1.0 - 0.6 * out)
			var small := 1.0 - (0.05 + 0.13 * i1 * (1.0 - 0.5 * out)) * k
			var t := PackedVector2Array()
			var foot := PackedVector2Array()
			for e in q:
				var d := (e - m) * small
				t.append(m + d + slid + Vector2(0, up - maxf(0.0, d.dot(tip)) * 0.9))
				foot.append(m + d + slid + Vector2(0, 1.5 + minf(3.0, -up * 0.3)))
			var lit := 0.86 + 0.3 * i0 + 0.5 * tip.x
			var stone := Color(0.40 * lit, 0.43 * lit, 0.445 * lit)
			if ice:
				stone = stone.lerp(Color(0.62 * lit, 0.76 * lit, 0.82 * lit), 0.75 * (1.0 - 0.5 * out))
			elif bolt:
				stone = stone.darkened(0.12)
			else:
				stone = stone.lerp(Color("#1c1722"), clampf(1.05 - out * 0.95, 0.0, 0.88) * k)
			for i in t.size():
				var z := (i + 1) % t.size()
				quad(t[i], t[z], foot[z], foot[i], Color(stone.darkened(0.62), a * k))
			fan(m + slid + Vector2(0, up), t, Color(stone, a * k))
			for i in t.size():
				var e0 := t[i]
				var e1 := t[(i + 1) % t.size()]
				if ((e0 + e1) * 0.5 - m - slid).normalized().dot(Vector2(-0.62, -0.78)) > 0.35:
					line(e0, e1, 2.0, 1.0, Color(stone.lightened(0.38), a * k))

	## A bolt from `a` to `b`: a hard thin core, white, one dot or two wide; its colour a dot or two round it; broken at sharp angles; side branches that thin out to nothing, and some of theirs. Another every
	## other picture (`tick`). `w`: how strong (3 a crawler, 15 the greatest): never how thick a pipe.
	func bolt(a: Vector2, b: Vector2, w: float, tick: int, forks := 4, k := 1.0, cols := B.BOLT, jag := 0.17) -> void:
		var L := a.distance_to(b)
		if L < 2.0 or k <= 0.0:
			return
		var strong := clampf(w / 12.0, 0.15, 1.0)
		# (a great one has a trunk: thick from the sky down, its forks as thin as ever)
		var ways := [[_broken(a, b, tick, L * jag * 0.75), 1.0 + 1.5 * smoothstep(8.0, 15.0, w), 0.8]]
		var main: PackedVector2Array = ways[0][0]
		var many := forks + (3 if L > 300.0 else 1)
		for f in many:
			var i := 1 + int(B.hh(tick + f, 21.0) * (main.size() - 2))
			var g: float = (b - a).angle() + (0.35 + 0.6 * B.hh(tick + f, 22.0)) * (1.0 if f % 2 == 0 else -1.0)
			var ln: float = minf(L, 420.0) * (0.12 + 0.24 * B.hh(tick + f, 23.0))
			var q := _broken(main[i], main[i] + Vector2.from_angle(g) * ln, tick * 3 + f, ln * 0.2)
			ways.append([q, 0.7, 0.0])
			if f % 2 == 0 and q.size() > 3:
				var j := q.size() / 2
				ways.append([_broken(q[j], q[j] + Vector2.from_angle(g + (0.7 if f % 4 == 0 else -0.7)) * ln * 0.45, tick * 5 + f, ln * 0.1), 0.45, 0.0])
		for pass_ in [[3.4 + 3.2 * strong, Color(cols[1], 0.42 * k)], [1.4 + 2.0 * strong, Color(cols[3], 0.95 * k)], [0.6 + 1.5 * strong, Color(1.0, 1.0, 0.97, k)]]:
			for q in ways:
				var P: PackedVector2Array = q[0]
				var n := P.size() - 1
				for i in n:
					var w0: float = float(pass_[0]) * float(q[1]) * lerpf(1.0, float(q[2]), float(i) / n)
					var w1: float = float(pass_[0]) * float(q[1]) * lerpf(1.0, float(q[2]), float(i + 1) / n)
					line(P[i], P[i + 1], maxf(0.7, w0), maxf(0.4, w1), pass_[1])

	## THE GREAT BOLT out of the sky onto `to` (November's skyBolt): one channel, jagged at every scale, forking as it comes down and its forks again; white-hot, its yellow round it, his pink round that. It
	## strikes, flickers out, strikes again: `u` seconds since its stroke. `from`: where it comes out of.
	const FLICKER := [1.0, 1.0, 0.85, 0.0, 1.0, 0.9, 0.5, 0.0, 0.45, 0.25, 0.1]
	func sky(from: Vector2, to: Vector2, u: float, seed: int, w := 1.0) -> void:
		var i0 := floori(u * 30.0)
		if u < 0.0 or i0 >= FLICKER.size() or FLICKER[i0] <= 0.0:
			return
		var k: float = FLICKER[i0]
		if i0 >= 4:
			seed += 1
		var L := from.distance_to(to)
		# (its channel: eleven sharp kinks, no two alike)
		var main := PackedVector2Array([from])
		var over := (to - from).orthogonal().normalized()
		var off := 0.0
		# (a longer one has more of them, not longer pieces)
		var pieces := clampi(int(L / 27.0), 12, 28)
		var wide := minf(L, 330.0)
		for i in range(1, pieces):
			var v := (i + (B.hh(seed + i, 81.0) - 0.5) * 0.95) / pieces
			# (it wanders, now a long way, now hardly: a kink, not a saw)
			var step := (0.012 + 0.050 * pow(B.hh(seed + i, 82.0), 1.6)) * (1.0 if B.hh(seed + i, 83.0) > 0.5 + 9.0 * off else -1.0)
			off = clampf(off + step, -0.055, 0.055)
			var q := from.lerp(to, v) + over * wide * off * minf(1.0, (1.0 - v) * 4.0)
			# (and a small tooth on the longer pieces)
			if main[-1].distance_to(q) > 24.0:
				main.append(main[-1].lerp(q, 0.35 + 0.3 * B.hh(seed + i, 84.0)) + over * (B.hh(seed + i, 85.0) - 0.5) * 9.0)
			main.append(q)
		main.append(to)
		var ways := [[main, 2.1, 0.8]]
		var many := 6 + int(5.0 * B.hh(seed, 71.0))
		for f in many:
			var i := 1 + int((0.04 + 0.86 * (f + B.hh(seed + f, 72.0)) / many) * (main.size() - 2))
			var way := (main[mini(i + 2, main.size() - 1)] - main[i]).angle()
			var g := way + (0.45 + 0.6 * B.hh(seed + f, 73.0)) * (1.0 if f % 2 else -1.0)
			var ln := 60.0 + 130.0 * B.hh(seed + f, 74.0)
			var q := _broken(main[i], main[i] + Vector2.from_angle(g) * ln, seed * 3 + f, ln * 0.2)
			ways.append([q, 0.5, 0.15])
			for z in 2:
				if B.hh(seed + f, 75.0 + z) < 0.72 and q.size() > 4:
					var j := int(q.size() * (0.3 + 0.35 * z))
					var l2 := ln * (0.25 + 0.3 * B.hh(seed + f, 77.0 + z))
					ways.append([_broken(q[j], q[j] + Vector2.from_angle(g + (0.7 if (f + z) % 2 else -0.7)) * l2, seed * 5 + f + z, l2 * 0.2), 0.3, 0.1])
		_glare(ways, w, k)

	## (its pink, its yellow, its white)
	func _glare(ways: Array, w: float, k: float) -> void:
		for pass_ in [[8.0, Color(1.0, 0.33, 0.58, k)], [5.6, Color(1.0, 0.90, 0.36, 0.95 * k)], [3.6, Color(1.0, 1.0, 0.97, k)]]:
			for q in ways:
				var P_: PackedVector2Array = q[0]
				var n := P_.size() - 1
				for i in n:
					# (each piece runs a little into the next: no gap at a corner)
					var on := (P_[i + 1] - P_[i]).normalized() * float(pass_[0]) * w * float(q[1]) * 0.3
					line(P_[i] - on, P_[i + 1] + on, maxf(0.8, float(pass_[0]) * w * float(q[1]) * lerpf(1.0, q[2], float(i) / n)), maxf(0.6, float(pass_[0]) * w * float(q[1]) * lerpf(1.0, q[2], float(i + 1) / n)), pass_[1])

	## THE STORM'S SEVEN, no two alike, `kind` 0 to 6: straight down with all its branches; leaning in from far to one side; split in two half way down; crawling along the iron rail of the ring before it leaps;
	## a broom of thin ones; two twisted round each other; the last and greatest, a trunk with a crown of roots over the floor. `edge` (angle -> canvas) where the rail runs.
	func strike(kind: int, from: Vector2, to: Vector2, u: float, seed: int, edge: Callable) -> void:
		var i0 := floori(u * 30.0)
		if u < 0.0 or i0 >= FLICKER.size() or FLICKER[i0] <= 0.0:
			return
		var k: float = FLICKER[i0]
		if i0 >= 4:
			seed += 1
		var hand := 1.0 if B.hh(seed, 5.0) > 0.5 else -1.0
		var ways: Array = []
		var w := 1.0
		match kind:
			0:
				_branch(ways, from, to, seed, 1.9, 7, 1.0)
			1:
				_branch(ways, from + Vector2((250.0 if from.x < 0.0 else -250.0), -6.0), to, seed, 1.9, 5, 1.0)
			2:
				var mid := from.lerp(to, 0.44) + Vector2(-26.0 * hand, 0)
				_branch(ways, from, mid, seed, 2.2, 3, 0.8)
				_branch(ways, mid, to, seed + 3, 1.7, 3, 0.7)
				_branch(ways, mid, to + Vector2(132.0 * hand, -34.0), seed + 7, 1.2, 3, 0.7)
			3:
				# (onto the rail, along it, and off it at him)
				var g1: float = (to / Vector2(45.25, 22.63) - Vector2(0, 384.0 / 22.63)).angle()
				var g0 := g1 + 1.35 * hand
				# (it comes down on that side of it which is nearer the wall)
				if sin(g0) > sin(g1 - 1.35 * hand):
					hand = -hand
					g0 = g1 + 1.35 * hand
				var a: Vector2 = edge.call(g0)
				_branch(ways, Vector2(clampf(a.x, -330.0, 330.0), from.y), a, seed, 1.7, 3, 0.8)
				var rail := PackedVector2Array([a])
				var n := 16
				var far := minf(n, 6.0 + 14.0 * u * 30.0 / 3.0)
				for z in range(1, int(far) + 1):
					rail.append((edge.call(lerpf(g0, g1, float(z) / n)) as Vector2) + Vector2((B.hh(seed + z, 6.0) - 0.5) * 9.0, -9.0 * B.hh(seed + z, 7.0)))
					if z % 3 == 0:
						ways.append([_broken(rail[-1], rail[-1] + Vector2((B.hh(seed + z, 8.0) - 0.5) * 60.0, -22.0 - 34.0 * B.hh(seed + z, 9.0)), seed + z, 9.0), 0.5, 0.1])
				ways.append([rail, 1.7, 1.0])
				if far >= n:
					_branch(ways, rail[-1], to, seed + 9, 1.9, 3, 0.5)
			4:
				for z in 5:
					var e := Vector2((z - 2.0) * 30.0 + 16.0 * (B.hh(seed + z, 10.0) - 0.5), (B.hh(seed + z, 11.0) - 0.5) * 40.0)
					_branch(ways, from + Vector2((z - 2.0) * 52.0, 4.0 * z), to + e * (0.0 if z == 2 else 1.0), seed + z * 5, 1.5 if z == 2 else 0.8, 2, 0.5)
			5:
				var A := PackedVector2Array()
				var C := PackedVector2Array()
				var over := (to - from).orthogonal().normalized()
				for z in 21:
					var v := z / 20.0
					var bow := 24.0 * sin(v * PI * 3.0 + seed) * sin(PI * minf(1.0, v * 1.02))
					var rag := Vector2(B.hh(seed + z, 12.0) - 0.5, B.hh(seed + z, 13.0) - 0.5) * (14.0 if z % 20 else 0.0)
					A.append(from.lerp(to, v) + over * bow + rag)
					C.append(from.lerp(to, v) - over * bow - rag)
				ways.append([A, 1.6, 0.8])
				ways.append([C, 1.2, 0.8])
				for z in 4:
					ways.append([_broken(A[3 + z * 4], A[3 + z * 4] + Vector2.from_angle(0.5 + z * 1.9) * 70.0, seed + z, 14.0), 0.5, 0.1])
			_:
				w = 1.55
				_branch(ways, from, to, seed, 2.6, 9, 1.25)
				_branch(ways, from + Vector2(60.0 * hand, 10.0), from.lerp(to, 0.55), seed + 31, 1.3, 2, 0.6)
				for z in 9:
					var g := TAU * (z + 0.6 * B.hh(seed + z, 14.0)) / 9.0
					var e := Vector2(cos(g), sin(g) * 0.5) * (70.0 + 90.0 * B.hh(seed + z, 15.0))
					ways.append([_broken(to, to + e, seed + z * 3, 12.0), 0.7, 0.1])
		# (where it goes into the stones it runs out in short roots)
		for z in 7 if kind != 6 and (kind != 3 or u > 0.07) else 0:
			var g := TAU * (z + 0.7 * B.hh(seed + z, 16.0)) / 7.0
			ways.append([_broken(to, to + Vector2(cos(g), sin(g) * 0.5) * (22.0 + 34.0 * B.hh(seed + z, 17.0)), seed + z * 3, 6.0), 0.62, 0.1])
		_glare(ways, w, k)

	## One arm of a bolt and what branches off it: `thick`, `many` branches, `long` how long they are.
	func _branch(ways: Array, a: Vector2, b: Vector2, seed: int, thick: float, many: int, long: float) -> void:
		var L := a.distance_to(b)
		var main := _broken(a, b, seed * 7 + 1, L * 0.12)
		ways.append([main, thick, 0.55])
		for f in many:
			var i := 1 + int((0.06 + 0.8 * (f + B.hh(seed + f, 72.0)) / many) * (main.size() - 2))
			var g := (b - a).angle() + (0.45 + 0.6 * B.hh(seed + f, 73.0)) * (1.0 if f % 2 else -1.0)
			var ln := (50.0 + 120.0 * B.hh(seed + f, 74.0)) * long
			var q := _broken(main[i], main[i] + Vector2.from_angle(g) * ln, seed * 3 + f, ln * 0.2)
			ways.append([q, 0.26 * thick, 0.12])
			if q.size() > 5:
				ways.append([_broken(q[q.size() / 2], q[q.size() / 2] + Vector2.from_angle(g - 0.8) * ln * 0.45, seed * 5 + f, ln * 0.1), 0.15 * thick, 0.1])

	## A line broken in two, and each half again, till its pieces are short: sharp angles, no waves.
	func _broken(a: Vector2, b: Vector2, seed: int, off: float) -> PackedVector2Array:
		var P := PackedVector2Array([a, b])
		for d in 6:
			var q := PackedVector2Array([P[0]])
			for i in P.size() - 1:
				var e: Vector2 = P[i + 1] - P[i]
				if e.length() > 9.0:
					q.append(P[i] + e * (0.34 + 0.32 * B.hh(seed + i * 1.7, d + 31.0)) + e.orthogonal().normalized() * (B.hh(seed + i * 2.3, d + 41.0) - 0.5) * 2.0 * off)
				q.append(P[i + 1])
			P = q
			off *= 0.52
		return P

	## Sparks thrown out of `o`, `u` through their life (0 to 1).
	func sparks(o: Vector2, u: float, n: int, r: float, cols: Array, seed: float, up := 0.8, way := INF, spread := PI) -> void:
		if u <= 0.0 or u >= 1.0:
			return
		for i in n:
			var g: float = (way if not is_inf(way) else -PI / 2.0) + (B.hh(i, seed) - 0.5) * 2.0 * (spread if not is_inf(way) else PI)
			var f: float = r * (0.3 + 0.7 * B.hh(i, seed + 1.0))
			var e := 0.22 + 0.78 * (1.0 - (1.0 - u) * (1.0 - u))
			var p := o + Vector2(cos(g) * f * e, sin(g) * f * e * up + 60.0 * u * u)
			var q := o + Vector2(cos(g) * f * (e - 0.05), sin(g) * f * (e - 0.05) * up + 60.0 * maxf(0.0, u - 0.05) * maxf(0.0, u - 0.05))
			line(q, p, 1.0, 2.0 + 1.6 * B.hh(i, seed + 2.0) * (1.0 - u), Color(cols[4 if u < 0.25 else 3 if u < 0.6 else 2], 1.0 - u * u))

	## Broken stone thrown up out of `o` and falling again.
	func chips(o: Vector2, u: float, n: int, r: float, high: float, seed: float, cols := B.STONE) -> void:
		if u <= 0.0 or u >= 1.0:
			return
		for i in n:
			var g: float = TAU * B.hh(i, seed)
			var f: float = r * (0.25 + 0.75 * B.hh(i, seed + 1.0))
			var z: float = high * (0.4 + 0.6 * B.hh(i, seed + 2.0)) * 4.0 * u * (1.0 - u)
			var p := o + Vector2(cos(g) * f * (0.2 + 0.8 * u), sin(g) * f * (0.2 + 0.8 * u) * 0.5 - z)
			var s: float = 2.0 + 4.5 * B.hh(i, seed + 3.0) * B.hh(i, seed + 5.0)
			var t: float = u * 9.0 * (B.hh(i, seed + 4.0) - 0.5) + i
			var a := Vector2.from_angle(t) * s
			var b := Vector2.from_angle(t + 1.7) * s * 0.8
			var al := minf(1.0, (1.0 - u) * 4.0)
			quad(p + a, p + b, p - a * 0.9, p - b, Color(cols[1 + i % 3], al))
			line(p + a, p + b, 1.0, 1.0, Color(cols[4], 0.8 * al))

	## THE SHEET SOMETHING SWUNG LEAVES BEHIND IT: `tips` and `roots`, newest first, close together; white where it is now, torn open where it is old.
	func sheet(tips: PackedVector2Array, roots: PackedVector2Array, cols: Array, seed: float, k := 1.0) -> void:
		var n := tips.size() - 1
		var rows := 9
		for i in n:
			var age := (i + 0.5) / n
			for j in rows:
				var v := (j + 0.5) / rows
				var q: float = 0.6 * B.hh(floorf(i / 3.0) + seed, floorf(j / 2.0)) + 0.4 * B.hh(i * 3.0 + seed, j * 7.0)
				# (its root thins first, its hem is torn, holes open as it ages)
				if v < 0.62 * age * (0.6 + q) or (j == rows - 1 and q < 0.35 + 0.5 * age) or q < (age - 0.35) * 1.45:
					continue
				var heat := 0.9 - 0.95 * age - 0.55 * absf(v - 0.72) + 0.4 * (q - 0.5)
				var u0 := float(j) / rows
				var u1 := float(j + 1) / rows
				quad(roots[i].lerp(tips[i], u0), roots[i].lerp(tips[i], u1), roots[i + 1].lerp(tips[i + 1], u1), roots[i + 1].lerp(tips[i + 1], u0), Color(cols[4 if heat > 0.78 else 3 if heat > 0.52 else 2 if heat > 0.28 else 1], k))
