## WHAT THE HOLLOW STAG PAINTED ANEW MAKES OF THE CLEARING (stag_marks.gd hands over to it while StagAnew.STAG_ANEW is on). The same marks, places, times and
## reaches as today's; HIS WARNINGS ARE MADE OF HIS OWN WOOD: where a blow will fall, thorned roots push up out of the ground, the enemy's pink at their points,
## higher and hotter as it comes.
##   stag:gore   his gore's sweep: they stand along its outer edge and its two sides; at the blow they are mown off, and three furrows lie torn along it
##   stag:lane   his charge's lane: along both its sides, one after another from him outward; down again behind him
##   stag:edge   the new edge as the wood closes in: round it, from the side the hero is on
##   stag:pine   the pine at the end of his lane
##   stag:wall   the wall: clumps of thorn trunks and roots (`wall`), as wall_at lays them
## Its pictures: src/art/stag_anew_fx.ts, baked by tools/stag_anew_fx_bake.ts; two dots to a game pixel.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const FmPaint := preload("res://scripts/fm_paint.gd")
const SG := preload("res://scripts/act1/stag.gd")
const All := preload("res://scripts/anew.gd")
const SHEET := "res://assets/fx/stag_anew_fx.png"
const CELLS := "res://assets/fx/stag_anew_fx.json"
const EARTH: Array[Color] = [Color("#170f20"), Color("#2c1c2c"), Color("#5a3c38"), Color("#8a6648")]
const HEAT: Array[Color] = [Color("#d82a7a"), Color("#ff8aa4")]
## A shoot every so many tiles.
const EVERY := 0.46
static var _tex: Texture2D = null
static var _cells = null
static var _edges := {}
static var _pine_tex: Texture2D = null
static var _pine_ink: Texture2D = null


static func _ready_up() -> void:
	if _tex == null:
		_tex = load(SHEET)
		_cells = JSON.parse_string(FileAccess.get_file_as_string(CELLS))


static func _old():
	return load("res://scripts/act1/stag_marks.gd")


# --- the wall, among the figures ---

static func stands(P, p: Dictionary) -> void:
	if p["a1"] == "stag:pine" and P.stands != null:
		_pine(P, p)
		return
	if p["a1"] != "stag:wall" or P.stands == null:
		return
	_ready_up()
	var pool: Array = p.get("fx_pool", [])
	p["fx_pool"] = pool
	var used := 0
	for q in _clumps(p):
		var c: Array = _cells["wall"][int(q["kind"])][int(q["i"])]
		if used >= pool.size():
			pool.append(P._film_sprite())
			pool[used].texture = _tex
			pool[used].scale = Vector2(0.5, 0.5)
		var s: Sprite2D = pool[used]
		var scr := Iso.to_screen(q["x"], q["y"])
		s.visible = true
		s.region_rect = Rect2(c[0], c[1], c[2], c[3])
		s.position = scr
		s.offset = Vector2(-float(c[4]), -float(c[5]))
		used += 1
	for j in range(used, pool.size()):
		pool[j].visible = false


## THE PINE HE RUNS INTO: up as he paws, long dead; cracked through by his crown it leans, goes over away from him, shedding needles, and the ground has it again.
## (`hit`: when he struck it; `b`: when it began to go down unstruck, his charge broken off)
static func _pine(P, p: Dictionary) -> void:
	_ready_up()
	var N: Dictionary = _cells["pine"]
	var t: float = p["t"]
	var fps: float = N["fps"]
	var s: Sprite2D
	if p.has("fx_pool"):
		s = p["fx_pool"][0]
	else:
		# (its pictures are one byte a dot, as his own are: anew.gd ink)
		if _pine_tex == null:
			_pine_tex = load("res://assets/fx/stag_anew_pine.png")
			_pine_ink = load("res://assets/fx/stag_anew_pine_ink.png")
		s = P._film_sprite()
		s.texture = _pine_tex
		s.material = All.ink(_pine_ink)
		s.scale = Vector2(0.5, 0.5)
		p["fx_pool"] = [s]
	var c = null
	var hit: float = p["hit"]
	var src = p.get("src")
	if hit > 0.0:
		# (painted falling along his own x first, then an eighth turn to his left, and so on; the floor's y is to his right)
		var way := posmod(roundi(atan2(-float(p["fy"]), float(p["fx"])) / (PI / 4.0)), 8)
		var F: Array = N["down"][way]
		var i := floori((t - hit) * fps)
		var fall: int = N["fall"]
		# (it lies a moment)
		if i >= fall:
			i = maxi(fall - 1, i - 14)
		c = F[i] if i < F.size() else null
	else:
		var going: bool = src == null or not is_instance_valid(src) or src.dead or src.h2 == null or src.h2.act == null or str(src.h2.acts()[src.h2.act["i"]]["id"]) != "stag:charge"
		if going and float(p["b"]) < 0.0:
			p["b"] = t
		var U: Array = N["up"]
		var i := floori((t - 0.24) * 24.0)
		if going:
			i = U.size() - 1 - floori((t - float(p["b"])) * 24.0)
		c = U[mini(i, U.size() - 1)] if i >= 0 else null
	s.visible = c != null
	if c == null:
		if hit > 0.0 or float(p["b"]) >= 0.0:
			p["dur"] = 0.0
		return
	s.region_rect = Rect2(c[0], c[1], c[2], c[3])
	s.position = Iso.to_screen(p["x"], p["y"])
	s.offset = Vector2(-float(c[4]), -float(c[5]))


## One clump on the sprite `s`, `since` seconds after it burst up, sinking `gone` seconds (less than nothing: not): his entrance's wall (boss_cines/stag.gd).
static func clump(s: Sprite2D, kind: int, at: Vector2, since: float, gone: float) -> void:
	_ready_up()
	var F: Dictionary = _cells["frames"]
	var sink: float = SG.WALL["sink"]
	s.visible = since >= 0.0 and gone < sink
	if not s.visible:
		return
	var i := mini(int(F["rise"]), floori(since * 30.0)) if gone < 0.0 else int(F["sink"]) + mini(int(F["sinkN"]) - 1, floori(gone / sink * int(F["sinkN"])))
	var c: Array = _cells["wall"][kind % _cells["wall"].size()][i]
	s.texture = _tex
	s.scale = Vector2(0.5, 0.5)
	s.region_rect = Rect2(c[0], c[1], c[2], c[3])
	s.position = Iso.to_screen(at.x, at.y)
	s.offset = Vector2(-float(c[4]), -float(c[5]))


## Each clump of it seen now: where, which kind, which picture (stag_marks.gd _clumps, by this one's own pictures).
static func _clumps(p: Dictionary) -> Array:
	var out := []
	var F: Dictionary = _cells["frames"]
	var t: float = p["t"]
	var since := t - float(p["hit"])
	var W: Dictionary = SG.WALL
	var c: float = p["c"]
	var b: float = p["b"]
	var Old = _old()
	var n: int = _cells["wall"].size()
	if c > 0.0 and c < 1.0:
		var struck := float(p["fy"]) >= 0.0
		var sp := Vector2(cos(float(p["fx"])) * float(SG.CLEARING["rx"]) * c, sin(float(p["fx"])) * float(SG.CLEARING["ry"]) * c) if struck else Vector2.ZERO
		for q in Old.wall_at(c):
			var s: float = since - Old._wall_up(q["a"], p["d"])
			if s < 0.0:
				continue
			var i := mini(int(F["rise"]), floori(s * 30.0))
			var broken := t - float(p["fy"]) if struck and Vector2(q["x"], q["y"]).distance_to(sp) <= 1.3 else -1.0
			if broken >= 0.0 and broken < float(W["regrow"]):
				i = int(F["broken"]) + mini(int(F["brokenN"]) - 1, floori(broken / float(W["regrow"]) * int(F["brokenN"])))
			out.append({"x": float(p["x"]) + float(q["x"]), "y": float(p["y"]) + float(q["y"]), "kind": int(q["kind"]) % n, "i": i})
	if b > 0.0 and b < 1.0:
		var gone := since - (float(W["rise"]) + float(W["ripple"]) + SG.WALL_SINK_AFTER)
		if gone < float(W["sink"]):
			var i := int(F["stand"]) if gone < 0.0 else int(F["sink"]) + mini(int(F["sinkN"]) - 1, floori(gone / float(W["sink"]) * int(F["sinkN"])))
			for q in Old.wall_at(b):
				out.append({"x": float(p["x"]) + float(q["x"]), "y": float(p["y"]) + float(q["y"]), "kind": int(q["kind"]) % n, "i": i})
	return out


# --- on the floor ---

## One shoot at the floor point `w`: `up` how far out of the ground (0 to 1), `seed` which; `hot`: the blow about to fall.
static func _shoot(P, w: Vector2, up: float, seed: int, hot: bool) -> void:
	if up <= 0.02:
		return
	var S: Array = _cells["shoot"][1 if hot else 0]
	var c: Array = S[posmod(seed * 7 + 3, S.size())][clampi(floori(up * S[0].size()), 0, S[0].size() - 1)]
	var q := (Iso.to_screen(w.x, w.y) * 2.0).round() / 2.0
	P.draw_texture_rect_region(_tex, Rect2(q.x - float(c[4]) / 2.0, q.y - float(c[5]) / 2.0, float(c[2]) / 2.0, float(c[3]) / 2.0), Rect2(c[0], c[1], c[2], c[3]))


## Many, the farthest up the screen first. Each [where, how far up, which].
## `ways`: the lines they stand on, runs of floor points: the ground is cracked open along each, torn, the pink down in it.
static func _shoots(P, L: Array, hot: bool, ways: Array, open: float) -> void:
	for way in ways:
		for i in range(1, way.size()):
			var a: Vector2 = Iso.to_screen(way[i - 1].x, way[i - 1].y)
			var b: Vector2 = Iso.to_screen(way[i].x, way[i].y)
			var n := maxi(1, ceili(a.distance_to(b)))
			for j in n:
				var q := a.lerp(b, float(j) / n).round()
				var tear := FmPaint.hash3(floori(q.x / 3.0), floori(q.y / 2.0), 61)
				if tear > 0.25 + 0.7 * open:
					continue
				var off := roundf((FmPaint.hash3(floori(q.x / 5.0), floori(q.y / 5.0), 62) - 0.5) * 5.0)
				P.draw_rect(Rect2(q.x, q.y + off - 1.0, 1.0, 3.0), EARTH[0])
				if tear < 0.42 * open + 0.08:
					P.draw_rect(Rect2(q.x, q.y + off, 1.0, 1.0), HEAT[1 if hot else 0])
	L.sort_custom(func(a, b): return a[0].x + a[0].y < b[0].x + b[0].y)
	for s in L:
		_shoot(P, s[0], s[1], s[2], hot)


## How far one is up that begins at `from`, the blow at `hit`, now `m`: out at once, then higher, straining.
static func _grown(m: float, from: float, hit: float) -> float:
	if m < from:
		return 0.0
	return clampf(0.42 * SG.smooth((m - from) / 0.14) + 0.58 * SG.smooth((m - from) / maxf(0.05, hit - from)) + 0.05 * sin(m * 46.0 + from * 90.0), 0.0, 1.0)


static func draw(P, p: Dictionary) -> void:
	_ready_up()
	var t: float = p["t"]
	var at := Vector2(p["x"], p["y"])
	var src = p.get("src")
	if p["a1"] == "stag:lane":
		_lane(P, at, Vector2(p["fx"], p["fy"]), t, p["d"])
		return
	if src == null or not is_instance_valid(src) or src.h2 == null or src.h2.act == null:
		return
	var T: float = src.h2.act["t"]
	if p["a1"] == "stag:gore":
		_gore(P, src.world, T, src.face)
	elif p["a1"] == "stag:edge" and T <= float(SG.CLOSE["hit"]) + 0.03:
		var a1: Dictionary = src.h2.a1
		var stages: Array = SG.CLOSE["stages"]
		var h: Vector2 = P.hero.world
		var to := atan2(h.y - at.y, h.x - at.x)
		_edge(P, at, stages[mini(stages.size() - 1, int(a1.get("stage", 0)) + 1)], T, atan2(sin(to) / float(SG.CLEARING["ry"]), cos(to) / float(SG.CLEARING["rx"])))


static func _lane(P, at: Vector2, d: Vector2, t: float, run: float) -> void:
	var C: Dictionary = SG.CHARGE9
	var aim: float = C["aim"]
	if t < aim or t >= float(C["crash"]):
		return
	var long: float = float(C["lane"]) if run >= SG.CHARGE9_CARRIED - 0.05 else run + 1.5
	var nrm := Vector2(-d.y, d.x)
	var gone := minf(SG.carry(t), run)
	var hit: float = C["strike"][0]
	var L := []
	var n := floori((long - 0.8) / EVERY)
	for i in n + 1:
		var a := 0.8 + i * EVERY
		# (behind him they go down again)
		if a < gone + 0.6 and gone > 0.0:
			continue
		var up := _grown(t, aim + 0.3 * a / long, hit)
		for s in [-1.0, 1.0]:
			L.append([at + d * a + nrm * s * float(C["half"]), up, i * 2 + int(s)])
	# (and across its end)
	for k in 3:
		if long > gone + 0.6:
			L.append([at + d * (long + 0.15) + nrm * (k - 1) * 0.45, _grown(t, aim + 0.3, hit), k + 40])
	var from := maxf(0.8, gone + 0.6)
	var up_to := 0.8 + (long - 0.65) * clampf((t - aim) / 0.3, 0.0, 1.0)
	var ways := []
	if up_to > from:
		for s in [-1.0, 1.0]:
			ways.append([at + d * from + nrm * s * float(C["half"]), at + d * up_to + nrm * s * float(C["half"])])
	_shoots(P, L, t > hit - 0.26, ways, clampf((t - aim) / 0.6, 0.0, 1.0))


static func _gore(P, B: Vector2, m: float, face: Vector2) -> void:
	var G: Dictionary = SG.GORE9
	var aim := face.angle()
	var half := deg_to_rad(float(G["arc"]) / 2.0)
	var near: float = G["near"]
	var reach: float = G["reach"]
	var hit: float = G["hit"]
	if m > 0.1 and m < hit and not SG.Signs.ON:
		var L := []
		var n := roundi(2.0 * half * reach / EVERY)
		for i in n + 1:
			var a := -half + 2.0 * half * i / n
			L.append([B + Vector2.from_angle(aim + a) * reach, _grown(m, 0.1 + 0.2 * absf(a) / half, hit), i])
		for s in [-1.0, 1.0]:
			var r := near + 0.75
			while r < reach - 0.2:
				L.append([B + Vector2.from_angle(aim + s * half) * r, _grown(m, 0.3, hit), roundi(r * 5.0) + int(s)])
				r += EVERY
		var k := clampf((m - 0.1) / 0.2, 0.0, 1.0)
		var arc := []
		for i in 31:
			arc.append(B + Vector2.from_angle(aim + half * k * (i / 15.0 - 1.0)) * reach)
		var ways := [arc]
		if k >= 1.0:
			for s in [-1.0, 1.0]:
				ways.append([B + Vector2.from_angle(aim + s * half) * (near + 0.5), B + Vector2.from_angle(aim + s * half) * reach])
		_shoots(P, L, m > hit - 0.26, ways, clampf((m - 0.1) / 0.5, 0.0, 1.0))
	var s := m - hit
	if s >= 0.0 and s < 1.2:
		# (three furrows, torn from his right to his left, deep in the middle, falling in)
		for g in 3:
			var r0: float = [1.35, 2.1, 2.8][g]
			var N := roundi(290.0 * r0 / 2.0)
			var to := clampf(s / 0.05 * 0.7 + 0.3, 0.0, 1.0)
			var shut := clampf((s - 0.55) / 0.65, 0.0, 1.0)
			for i in N:
				var u := float(i) / N
				if u > to:
					break
				var tear := FmPaint.hash3(i / 3, g, 893)
				var w := B + Vector2.from_angle(aim - half * 0.92 + 1.84 * half * u) * (r0 + 0.1 * sin(u * 9.0 + g * 2.0) + 0.05 * (tear - 0.5))
				var deep := sin(PI * clampf(u * 1.04, 0.0, 1.0)) * (1.0 - shut) * (0.6 + 0.5 * tear)
				if deep < 0.16:
					continue
				var q := (Iso.to_screen(w.x, w.y) * 2.0).round() / 2.0
				P.draw_rect(Rect2(q.x, q.y - 1.6 * deep, 1.0, 1.0), EARTH[2])
				P.draw_rect(Rect2(q.x, q.y - 0.6 * deep, 1.0, 2.6 * deep), EARTH[0])
				P.draw_rect(Rect2(q.x, q.y + 2.0 * deep, 1.0, 1.0), EARTH[3] if tear > 0.45 else EARTH[2])


## The new edge: where they stand is worked out once for each stage.
static func _edge(P, o: Vector2, k: float, m: float, from: float) -> void:
	var key := roundi(k * 1000.0)
	if not _edges.has(key):
		var pts := []
		var last := SG.edge(0.0, k)
		var gone := 0.0
		for i in range(1, 1441):
			var e := SG.edge(i / 1440.0 * TAU, k)
			gone += e.distance_to(last)
			last = e
			if gone >= EVERY * 1.25:
				gone = 0.0
				pts.append([e, i / 1440.0 * TAU])
		_edges[key] = pts
	var hit: float = SG.CLOSE["hit"]
	var L := []
	var i := 0
	for e in _edges[key]:
		var w: Vector2 = o + e[0] * (1.0 + 0.012 * (i % 3 - 1))
		var away := absf(angle_difference(e[1], from)) / PI
		L.append([w, _grown(m, 0.02 + 0.33 * away, hit), i])
		i += 1
	var ways := []
	var run := []
	for q in 241:
		var a := from + (q / 120.0 - 1.0) * PI * clampf(m / 0.35, 0.0, 1.0)
		run.append(o + SG.edge(a, k))
	ways.append(run)
	_shoots(P, L, m > hit - 0.35, ways, clampf(m / 0.7, 0.0, 1.0))
