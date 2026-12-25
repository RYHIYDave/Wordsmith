## THE DROWNED EYE'S NEW BODY, ALIVE (floor 10; his switch: eye_anew.gd EYE_ANEW). A drowned giant, waist deep in the fen before the stone. His trunk, jaws and
## wreckage are pictures (src/art/eye_giant.ts, tools/bake_giant.ts; assets/eye_giant). His tentacles, his tongue and his bile are not: each is a line of
## joints moved every frame from what the fight says (act1/colossus_fight.gd: its times, places and reach are the rules'), and painted by eye_giant.gdshader.
## His great eye and his small ones are laid on, each looking at the hero and blinking in its own time.
## THE SPACE: X across the picture, Y up from the water, Z toward the camera, a length across is a game pixel; its middle is HOME, in the water before the
## stone's back edge. A place (u, v) of the stone is W(u, v).
extends RefCounted

const F := preload("res://scripts/act1/colossus_fight.gd")
const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/act1/eye_anew.gd")
const DIR := "res://assets/eye_giant/"
const C30 := 0.8660254
## A tile across; where his middle is.
const TILE := 22.627417
const HOME := Vector2(8.5, -4.6)
const JOINTS := 24
const ROWS := 12
## (rows of the shader's table: the tentacles by their place, the tongue, the bile, his arms where no tentacle of the fight is)
const TONGUE := 8
const BILE := 9
const SPARE := 5

const ALWAYS := ["eye", "small", "wave", "bolt", "men"]

static var man = null
static var held := {}
static var G := {}
static var _tab: Image = null
static var _tab_tex: ImageTexture = null
static var _blank: Texture2D = null


# --- WHAT IS HELD ---

static func ask() -> void:
	if man != null:
		return
	man = JSON.parse_string(FileAccess.get_file_as_string(DIR + "giant.json"))
	for g in man["groups"]:
		man["groups"][g]["dir"] = DIR
	_blank = ImageTexture.create_from_image(Image.create(4, 4, false, Image.FORMAT_R8))
	_tab = Image.create(64, ROWS, false, Image.FORMAT_RGBAF)
	_tab_tex = ImageTexture.create_from_image(_tab)
	var m := Anew.material()
	m.set_shader_parameter("tubes", _tab_tex)
	const RAMPS := ["#05070d #0b1218 #122023 #1b322f #2a4a3c #4b6f4e #93ab74", "#0a1214 #142420 #223a28 #3b5a30 #66803c #a5ab52 #ecdf92",
		"#0a0a10 #181420 #2c222c #46343a #6b5048 #967558 #cdb083", "#0b0613 #1b0c22 #33132c #541f32 #7c3338 #a85a48 #dba27c",
		"#14260c #1f360e #37580f #557a14 #8bb01e #c4dc3a #f2fca0", "#1c1412 #3d2414 #744217 #b4701e #eba632 #ffd866 #fff6c4"]
	var r := Image.create(7, RAMPS.size(), false, Image.FORMAT_RGB8)
	for j in RAMPS.size():
		var q: PackedStringArray = RAMPS[j].split(" ")
		for i in 7:
			r.set_pixel(i, j, Color(q[i]))
	m.set_shader_parameter("ramps", ImageTexture.create_from_image(r))
	var n := Image.create(64, 64, false, Image.FORMAT_R8)
	var rng := RandomNumberGenerator.new()
	rng.seed = 10
	for j in 64:
		for i in 64:
			n.set_pixel(i, j, Color(rng.randf(), 0, 0))
	m.set_shader_parameter("grain", ImageTexture.create_from_image(n))


static func want(groups: Array) -> void:
	ask()
	Anew.step(held)
	for g in groups + ALWAYS:
		if not held.has(g) and man["groups"].has(g):
			held[g] = Anew.fetch("giant." + g, man["groups"][g])
	for g in held.keys():
		if not groups.has(g) and not g in ALWAYS:
			Anew.let_go(held[g])
			held.erase(g)


static func let_go_all() -> void:
	for g in held.keys():
		Anew.let_go(held[g])
	held = {}
	G = {}


## A picture of his: [its texture, its numbers], or [] while it comes.
static func _pic(group: String, k: int) -> Array:
	var h = held.get(group)
	if h == null:
		return []
	var P: Array = man["groups"][group]["pics"]
	var m: Array = P[clampi(k, 0, P.size() - 1)]
	var t := Anew.sheet(h, int(m[0]))
	return [t, m, h] if t != null else []


## (all is drawn on a canvas two picture pixels to a game pixel)
static func _xf(c: CanvasItem, t: Transform2D) -> void:
	if c.material == null:
		c.material = Anew.material()
	c.draw_set_transform_matrix(Transform2D.IDENTITY.scaled(Vector2(2, 2)) * Transform2D(0.0, _off) * t)


static func pic(c: CanvasItem, group: String, k: int, t: Transform2D, alpha := 1.0) -> bool:
	var p := _pic(group, k)
	if p.is_empty():
		return false
	var m: Array = p[1]
	_xf(c, t)
	c.draw_texture_rect_region(p[0], Rect2(m[5], m[6], m[3], m[4]), Rect2(m[1], m[2], m[3], m[4]), Anew.tint(p[2], alpha))
	_xf(c, Transform2D.IDENTITY)
	return true


# --- THE SPACE ---

static func W(u: float, v: float, y := 0.0) -> Vector3:
	return Vector3((u - HOME.x) * TILE, y, (v - HOME.y) * TILE)


## On the picture, from his middle at the water.
static func on(p: Vector3) -> Vector2:
	return Vector2(p.x, p.z * 0.5 - p.y * C30)


static func at(S: Vector2) -> Vector2:
	var w := F.stone_to_world(S, HOME.x, HOME.y)
	return (Iso.to_screen(w.x, w.y) / 2.0).round()


static func h(a: float, b := 0.0) -> float:
	return fposmod(sin(a * 127.1 + b * 311.7) * 43758.5453, 1.0)


static func sm(a: float, b: float, x: float) -> float:
	var k := clampf((x - a) / (b - a), 0.0, 1.0)
	return k * k * (3.0 - 2.0 * k)


# --- HOW HE IS NOW (kept from frame to frame) ---

static func _begin(f) -> void:
	G = {"f": f, "t": 0.0, "arms": {}, "bx": 0.0, "from": 0.0, "to": 0.0, "go": 1.0, "did": 0, "seen": {}, "lean": 0.0, "lean_v": 0.0, "tip": 0.0, "tip_v": 0.0, "squeeze": 0.0,
		"hurt": 0.0, "eye": Vector3(0, 60, 30), "eye_v": Vector3.ZERO, "lids": 1.0, "blink": 3.0, "small": 0.0, "at": {}, "flash": {}, "last_hit": -9.0, "stare": 0.0, "dark": 0.0}


## What pushes him: a blow of his own, a blow he took.
static func shove(by: float) -> void:
	if not G.is_empty():
		G["lean_v"] += by


static var tip := 0.0


static func _step(f, boss, dt: float, hero: Vector2) -> void:
	G["t"] += dt
	var t: float = G["t"]
	# (what he did since: for his weight, for his walking on)
	for a in f.arms:
		var was: String = G["seen"].get(a.id, "")
		var now: String = a.state + ("!" if a.landed else "")
		if was != now:
			if now == "slam!":
				G["did"] += 1
				shove(0.5 * signf(a.u - 8.5 + 0.01))
				G["tip_v"] += 26.0
			elif now == "smash!":
				G["did"] += 1
				shove(0.6 * signf(a.u - 8.5))
			elif now.begins_with("dying"):
				shove(-0.9 * signf(a.u - 8.5 + 0.01))
				G["squeeze"] = 1.0
			G["seen"][a.id] = now
	var B = f.body2
	var bk: String = B.kind + ("!" if B.landed else "") if B != null else ""
	if G["seen"].get("body", "") != bk:
		if bk == "" and G["seen"].get("body", "") != "":
			G["did"] += 1
		G["seen"]["body"] = bk
	var E = f.eye
	var ek: String = E.kind + ("!" if E.landed else "") if E != null else ""
	if G["seen"].get("eye", "") != ek:
		if ek == "slam!":
			G["tip_v"] += 70.0
			shove(0.3)
		if ek == "" and G["seen"].get("eye", "") != "":
			G["did"] += 1
		G["seen"]["eye"] = ek
	# HE WADES: after every second thing he does he is somewhere else before the stone
	var still: bool = f.shovel == null and B == null and E == null and f.mode == "fight" and f.ph > 1
	if still and G["did"] >= 2 and G["go"] >= 1.0:
		G["did"] = 0
		G["from"] = G["bx"]
		var spots: Array = [-74.0, 0.0, 74.0] if f.ph == 2 else [-58.0, 0.0, 58.0]
		spots = spots.filter(func(x): return absf(x - float(G["bx"])) > 20.0)
		var hx := (hero.x - HOME.x) * TILE
		spots.sort_custom(func(p, q): return absf(p - hx) < absf(q - hx))
		G["to"] = spots[0] if randf() < 0.65 else spots[spots.size() - 1]
		G["go"] = 0.0
	# (before his change, his shovel, his gaze he comes back to the middle: they are laid from there)
	if f.mode == "change" or f.shovel != null or (B != null and B.kind == "gaze") or (E != null and E.kind == "gaze"):
		if absf(G["to"]) > 0.1:
			G["from"] = G["bx"]
			G["to"] = 0.0
			G["go"] = 0.0
	if G["go"] < 1.0:
		var was_x: float = G["bx"]
		G["go"] = minf(1.0, G["go"] + dt / 1.5)
		# (two heaves of it, not a slide)
		var k: float = G["go"]
		k = (k * 2.0 - sin(k * 2.0 * TAU) / TAU) / 2.0
		G["bx"] = lerpf(G["from"], G["to"], k)
		G["lean_v"] += (float(G["bx"]) - was_x) * 0.012
	elif f.ph == 1:
		G["bx"] = 60.0 * sin(t * 0.31) * sm(0.0, 3.0, t)
	# (springs: his weight; the stone under the eye's slam)
	G["lean_v"] += (-float(G["lean"]) * 34.0 - float(G["lean_v"]) * 5.0) * dt
	G["lean"] += float(G["lean_v"]) * dt
	G["tip_v"] += (-float(G["tip"]) * 260.0 - float(G["tip_v"]) * 13.0) * dt
	G["tip"] += float(G["tip_v"]) * dt
	tip = G["tip"]
	G["squeeze"] = maxf(0.0, float(G["squeeze"]) - dt * 1.9)
	G["hurt"] = maxf(0.0, float(G["hurt"]) - dt * 5.0)
	var hit = boss.h2.a1.get("hitAt") if boss != null and is_instance_valid(boss) and boss.h2 != null else null
	if hit != null and float(hit) != float(G["last_hit"]):
		G["last_hit"] = float(hit)
		if float(G["t"]) - float(G["seen"].get("winced", -9.0)) > 1.9:
			G["seen"]["winced"] = G["t"]
			G["squeeze"] = 1.0
		G["hurt"] = 1.0
		shove(0.25 * (1.0 if randf() < 0.5 else -1.0))
	# (his small eyes: open once he has seen; shut all together in his gaze, and as he is struck)
	var gaze: bool = (B != null and B.kind == "gaze" and B.t < F.GAZE["long"] - 0.4) or (E != null and E.kind == "gaze" and E.t < F.GAZE["long"] - 0.4)
	var open_to := 0.0
	if f.ph > 1:
		open_to = 1.0
	elif f.mode == "change":
		open_to = sm(3.1, 4.5, f.ph_t)
	if gaze:
		open_to = 0.0
	G["small"] = move_toward(G["small"], open_to, dt * (3.4 if gaze else 1.4))
	G["dark"] = move_toward(G["dark"], 1.0 if gaze else 0.0, dt * (2.4 if gaze else 1.6))


# --- HIS BODY: which picture ---

static func _body(f) -> Array:
	var t: float = G["t"]
	if f.ph == 1 and f.mode != "change":
		return ["rise", 0]
	if f.ph == 1:
		var p: float = f.ph_t
		if p < 4.15:
			return ["rise", int(25.0 * sm(0.0, 1.0, clampf((p - 0.7) / 2.6, 0.0, 1.0)) + 0.5)]
		if p < 5.35:
			return ["split", int((p - 4.15) * 15.0)]
		return ["stand", int(t * 12.5) % 40]
	if f.ph == 2 and f.mode == "change":
		var p: float = f.ph_t - 0.8
		if p < 0.0:
			return ["stand", int(t * 12.5) % 40]
		# (three heaves)
		var k := clampf(p / 3.4, 0.0, 1.0) * 3.0
		var q := (floorf(k) + sm(0.0, 0.7, k - floorf(k))) / 3.0
		if q >= 1.0:
			return ["last", int(t * 15.0) % 36]
		return ["haul", int(q * 15.0)]
	var sh = f.shovel
	if f.ph == 3 and f.mode == "retch":
		return ["heave", int((f.ph_t - F.Belly.RETCH["out"]) * 15.0)]
	if f.ph == 3 and f.last:
		return ["droop", int(t * 12.0) % 32]
	if f.ph == 3 and sh == null:
		return ["last", int(t * 15.0) % 36]
	if f.ph == 3 and sh.t < 1.3:
		# (he lets go of the edge, falls back off it, and is gone)
		return ["haul", 15 - int(sh.t * 15.0 / 0.45)] if sh.t < 0.45 else ["dive", int((sh.t - 0.45) * 15.0)]
	if sh != null:
		if sh.t < 0.85:
			return ["dive", int(sh.t * 15.0)]
		if sh.t < F.SHOVEL["burst"]:
			return []
		if sh.snapping:
			return ["snap", int(sh.snap * 30.0 * 14.0 / 31.0)]
		if sh.t < F.SHOVEL["burst"] + 14.0 / 15.0:
			return ["burst", int((sh.t - F.SHOVEL["burst"]) * 15.0)]
		if sh.t < F.SHOVEL["back"]:
			return ["gape", int(t * 12.5) % 32]
		if sh.t < F.SHOVEL["back"] + 0.6:
			return ["down", int((sh.t - F.SHOVEL["back"]) * 20.0)]
		return ["dive", 12 - int((sh.t - F.SHOVEL["back"] - 0.6) * 15.0)]
	if f.body2 != null and f.body2.kind == "bile":
		return ["retch", int(f.body2.t * 15.0)]
	return ["stand", int(t * 12.5) % 40]


## At the stone's end, in his shovel.
static func at_end(f) -> bool:
	var sh = f.shovel
	return sh != null and sh.t >= F.SHOVEL["burst"] and sh.t < F.SHOVEL["back"] + 0.6


static func _body_at(f) -> Vector3:
	if at_end(f):
		var x: float = -F.STONE["w"] / 2.0 * TILE - 38.0
		return Vector3(x if f.shovel.end == "l" else -x, 0.0, 214.0)
	return Vector3(G["bx"], 0.0, 0.0)


## How his picture is laid: swayed about the water, turned over at the right end.
static func _lay(f, from: Vector3) -> Transform2D:
	var t: float = G["t"]
	var sway: float = float(G["lean"]) * 0.32 + 0.014 * sin(t * 0.93) + 0.008 * sin(t * 1.71 + 1.0)
	var flip := -1.0 if at_end(f) and f.shovel.end == "r" else 1.0
	return Transform2D(Vector2(flip, 0), Vector2(-sway * flip, 1.0 + 0.008 * sin(t * 1.27)), on(from).round())


# --- HIS TENTACLES: where each joint would be ---

const N := 9


static func _from_water(x: float, z: float, side: float, high: float, t: float) -> Array:
	var out: Array = []
	for i in N:
		var k := float(i) / (N - 1)
		var w := 1.0 if k < 0.7 else 1.0
		var bend := side * (18.0 * sin(k * 3.4 + 0.4) - 26.0 * k * k)
		# (a wave of it from its root out, each its own)
		var wave := (sin(t * 1.35 - k * 4.2 + x) * 13.0 + sin(t * 2.3 - k * 6.5 + x * 2.0) * 5.0) * k
		var y := -26.0 + (high + 26.0) * sin(minf(1.0, k / 0.78) * PI * 0.5) * w
		if k > 0.78:
			var c := (k - 0.78) / 0.22
			y -= high * 0.3 * c * c
			bend -= side * -34.0 * sin(c * 1.9)
		out.append(Vector3(x + bend + wave, y + sin(t * 1.7 - k * 5.0) * 4.0 * k, z + 12.0 * sin(k * 2.6) + cos(t * 1.1 - k * 4.0 + x) * 8.0 * k))
	return out


## An arm at rest: from the shoulder, its elbow out, its fist on the stone's edge, its end feeling along it.
static func _planted(sh: Vector3, x: float, z: float, side: float, t: float, seed: float) -> Array:
	var b := sin(t * 0.8 + seed) * 7.0
	var feel := sin(t * 0.63 + seed * 2.0)
	var pat := maxf(0.0, sin(t * 2.6 + seed)) * maxf(0.0, sin(t * 0.41 + seed * 3.0))
	return [sh, sh + Vector3(side * 44.0, 16.0 + b, 12.0), sh + Vector3(side * 78.0, -26.0 + b, 38.0), Vector3(x + side * 44.0, 58.0 + b * 0.5, z - 6.0), Vector3(x + side * 8.0, 17.0, z + 12.0),
		Vector3(x - side * (24.0 + 8.0 * feel), 9.0, z + 28.0), Vector3(x - side * (52.0 + 22.0 * feel), 8.0 + 16.0 * pat, z + 36.0),
		Vector3(x - side * (72.0 + 30.0 * feel), 14.0 + 34.0 * pat, z + 36.0 + 8.0 * sin(t * 1.3 + seed)), Vector3(x - side * (70.0 + 38.0 * feel), 32.0 + 26.0 * pat, z + 34.0 + 12.0 * sin(t * 1.3 + seed))]


static func _low(x: float, z: float, t: float) -> Array:
	# (the middle one lies low, so that his belly is seen over it: it noses along the edge)
	var a := sin(t * 0.7)
	var b := sin(t * 1.9)
	return [Vector3(x - 4, -30, z - 10), Vector3(x - 8, 2, z - 6), Vector3(x - 6, 30, z + 2), Vector3(x + 12, 46 + 3 * b, z + 12), Vector3(x + 36, 40 + 4 * b, z + 22),
		Vector3(x + 56 + 8 * a, 24, z + 32), Vector3(x + 72 + 14 * a, 13, z + 38), Vector3(x + 88 + 20 * a, 14 + 8 * maxf(0.0, b), z + 38 + 5 * b), Vector3(x + 98 + 26 * a, 26 + 12 * maxf(0.0, b), z + 34 + 9 * b)]


## Along a slam's line, lying on the stone, `writhe` of it still alive.
static func _lying(first: Array, a: Vector2, b: Vector2, writhe: float, up: float, t: float) -> Array:
	var out := first.duplicate()
	var A := W(a.x, a.y)
	var L := W(b.x, b.y) - A
	var side := Vector3(-L.z, 0, L.x).normalized()
	var m := N - out.size()
	for i in m:
		var k := (float(i) + 0.35) / (float(m) - 0.65)
		out.append(A + L * k + side * sin(t * 9.0 - k * 7.0) * writhe * (3.0 + 9.0 * k) + Vector3(0, lerpf(15.0, 7.0, k) + up * sin(k * PI) + (writhe * 26.0 * maxf(0.0, sin(t * 7.0)) if i == m - 1 else 0.0), 0))
	return out


## The same limb stood up over its root and turned down along its line: `turned` for how far along it (0 to 1) its angle from the ground.
static func _pole(first: Array, a: Vector2, b: Vector2, turned: Callable, _t: float) -> Array:
	var out := first.duplicate()
	var A := W(a.x, a.y)
	var L := W(b.x, b.y) - A
	var m := N - out.size()
	var hub := A + Vector3(0, 15, 0)
	for i in m:
		var x := (float(i) + 0.35) / (float(m) - 0.65)
		var an: float = turned.call(x)
		out.append(hub + L * x * cos(an) + Vector3(0, L.length() * x * sin(an) * 0.95 - 8.0 * x, 0))
	return out


static func _raised(sh: Vector3, side: float, from_shoulder: bool, t: float) -> Array:
	var out: Array = []
	for i in N:
		var k := float(i) / (N - 1)
		out.append(sh + Vector3(side * (52.0 * sin(k * 2.4) + 34.0 * k) + sin(t * 5.0 - k * 5.0) * 6.0 * k, (330.0 if from_shoulder else 420.0) * k, 8.0 - 60.0 * k * k))
	return out


static func _target(a, f, base: Vector3) -> Array:
	var t: float = G["t"]
	var root := W(a.u, -F.ROOT_OUT)
	var free: bool = f.ph == 1 and f.mode != "change"
	var side := signf(a.u - 8.5)
	var mid: bool = not free and a.k == 1
	var sh := _shoulder(base, side, f)
	var rest: Array = _from_water(root.x, root.z - 22.0, side, 124.0, t) if free else (_low(root.x, root.z, t) if mid else _planted(sh, root.x, root.z, side, t, a.u))
	match a.state:
		"rise":
			var k := sm(0.0, 0.62, a.t / F.ARM["burst"])
			var over := sin(minf(1.0, a.t / F.ARM["burst"]) * PI) * 46.0
			var out: Array = []
			for i in N:
				var q: Vector3 = rest[i]
				out.append(Vector3(q.x, q.y - 230.0 * (1.0 - k) + over * float(i) / N, q.z) if free or mid or i > 1 else q)
			return out
		"slam":
			var hit: float = F.SLAM["hit"]
			var first: Array = [Vector3(root.x, -22, root.z - 18), Vector3(root.x, 24, root.z - 4)] if free or mid else [sh, sh + Vector3(side * 34.0, 6.0, 34.0), Vector3(root.x + side * 12.0, 52.0, root.z - 8.0)]
			if a.t < hit:
				# (it goes up out of the picture, leaning away from where it will fall; hangs there; and is felled: all of it turning over its root, its end last and
				# fastest)
				var k: float = a.t / hit
				var lift := sm(0.0, 0.62, k)
				var pole := func(turned: Callable) -> Array: return _pole(first, F.root_at(a.u), a.line["b"], turned, t)
				if k <= 0.7:
					var up: Array = pole.call(func(_x): return 1.86 + 0.02 * sin(t * 31.0))
					var out: Array = []
					for i in N:
						var q: Vector3 = (rest[i] as Vector3).lerp(up[i], lift)
						q.y += sin(lift * PI) * 34.0 * float(i) / N
						out.append(q)
					return out
				var fall := (k - 0.7) / 0.3
				return pole.call(func(x): return 1.86 * (1.0 - pow(clampf((fall - 0.3 * x) / (1.0 - 0.3 * x), 0.0, 1.0), 2.1)))
			var age: float = a.t - hit
			if a.t < F.SLAM["lying"][1]:
				var jump := 15.0 * absf(sin(age * 17.0)) * exp(-age * 8.0)
				return _lying(first, F.root_at(a.u), a.line["b"], 0.25 + 0.75 * exp(-absf(age - 0.55) * 3.0), jump, t)
			# (dragged back: the end draws in along the line)
			var k := sm(0.0, 1.0, (a.t - F.SLAM["lying"][1]) / (F.SLAM["long"] - F.SLAM["lying"][1]))
			var lie := _lying(first, F.root_at(a.u), (a.line["b"] as Vector2).lerp(F.root_at(a.u), k * 0.8), 0.5, 0.0, t)
			var out: Array = []
			for i in N:
				out.append((lie[i] as Vector3).lerp(rest[i], k * k))
			return out
		"smash":
			var hit: float = F.SMASH["hit"]
			var end := W(-1.79 if a.side == "l" else F.STONE["w"] + 1.79, 1.53)
			var down: Array = [sh, sh + Vector3(side * 50.0, 26.0, 16.0), sh + Vector3(side * 96.0, 4.0, 50.0), Vector3(end.x + side * 24.0, 74.0, end.z - 40.0), Vector3(end.x + side * 14.0, 34.0, end.z - 16.0),
				Vector3(end.x, 6.0, end.z), Vector3(end.x - side * 10.0, -8.0, end.z + 14.0), Vector3(end.x - side * 22.0, -20.0, end.z + 24.0), Vector3(end.x - side * 34.0, -28.0, end.z + 30.0)]
			var up := _raised(sh, side, true, t)
			if a.t < hit:
				var k := sm(0.0, 1.0, a.t / (hit * 0.62))
				var fall := pow(clampf((a.t - hit * 0.7) / (hit * 0.3), 0.0, 1.0), 1.8)
				var out: Array = []
				for i in N:
					out.append((rest[i] as Vector3).lerp(up[i], k).lerp(down[i], fall) + Vector3(side * 40.0, 0, 50.0) * sin(fall * PI) * float(i) / N)
				return out
			var k := sm(0.0, 1.0, (a.t - hit - 0.5) / (F.SMASH["long"] - hit - 0.5))
			var out: Array = []
			for i in N:
				out.append((down[i] as Vector3).lerp(rest[i], k))
			return out
		"under", "duck":
			var k: float = sm(0.0, 0.7, a.t)
			if a.state == "duck":
				k = minf(k, 1.0 - sm(F.GAZE["long"] - 0.7, F.GAZE["long"], f.body2.t if f.body2 != null else 9.0))
			var out: Array = []
			for i in N:
				var q: Vector3 = rest[i]
				out.append(q + Vector3(0, -250.0 * k * k, 0))
			return out
		"dying":
			# IT DIES: it rears, thrashes, goes slack, slides off the edge and under
			var d: float = a.t / F.ARM["death"]
			var wild := (1.0 - sm(0.1, 0.42, d))
			var slack := sm(0.18, 0.55, d)
			var gone := sm(0.5, 1.0, d)
			var out: Array = []
			for i in N:
				var k := float(i) / (N - 1)
				var q: Vector3 = rest[i]
				q += Vector3(sin(t * 21.0 - k * 6.0) * 34.0 * k, (110.0 * k + 30.0 * absf(sin(t * 13.0 - k * 3.0))) * (1.0 if d > 0.02 else 0.0), cos(t * 17.0 - k * 5.0) * 20.0 * k) * wild
				var flat := Vector3(root.x + side * (30.0 - 90.0 * k) + sin(k * 5.0) * 14.0, 5.0, root.z + 6.0 + 26.0 * sin(k * 3.0))
				q = q.lerp(flat, slack if free or mid or i > 1 else slack * 0.8)
				q.y -= 120.0 * gone * gone
				q.z -= 24.0 * gone
				out.append(q)
			return out
	return rest


static func _shoulder(base: Vector3, side: float, f) -> Vector3:
	var name := "shl" if side < 0.0 else "shr"
	var d: Vector2 = G["at"].get(name, on(Vector3(side * 92.0, 138.0, 0.0)))
	d -= on(Vector3(side * 92.0, 138.0, 0.0))
	return base + Vector3(side * 92.0 + d.x, 138.0 - d.y / C30, -4.0)


## A line of joints led after its places: stiff at its root, loose at its end.
static func _led(id, to: Array, dt: float, stiff := 1.0, hard := false) -> Array:
	var A: Dictionary = G["arms"].get(id, {})
	if A.is_empty():
		A = {"p": to.duplicate(), "v": []}
		for i in to.size():
			A["v"].append(Vector3.ZERO)
		G["arms"][id] = A
	var steps := 2
	var q := dt / steps
	for i in to.size():
		var k := float(i) / maxi(1, to.size() - 1)
		if hard or i == 0:
			A["v"][i] = ((to[i] as Vector3) - A["p"][i]) / maxf(dt, 0.001) * 0.2
			A["p"][i] = to[i]
			continue
		var w := lerpf(30.0, 12.0, k) * stiff
		for s in steps:
			A["v"][i] += ((to[i] - A["p"][i]) * w * w - A["v"][i] * 1.35 * w) * q
			A["p"][i] += A["v"][i] * q
	return A["p"]


# --- A TUBE, TOLD TO THE SHADER ---

static func _curve(p: Array, n: int) -> Array:
	var out: Array = []
	var m := p.size()
	for k in n:
		var x := float(k) / (n - 1) * (m - 1)
		var i := mini(m - 2, int(x))
		var t := x - i
		var a: Vector3 = p[maxi(0, i - 1)]
		var b: Vector3 = p[i]
		var c: Vector3 = p[i + 1]
		var d: Vector3 = p[mini(m - 1, i + 2)]
		out.append(0.5 * (2.0 * b + (c - a) * t + (2.0 * a - 5.0 * b + 4.0 * c - d) * t * t + (3.0 * b - a - 3.0 * c + d) * t * t * t))
	return out


## Lay a tube in its row: `r0` thick at its root, `r1` at its end; `belly`: the way its underside looks (the world). What the drawing wants of it.
static func tube(row: int, joints: Array, r0: float, r1: float, belly: Vector3, mat := 0, flash := 0.0, fire := 0.0, dead := 0.0) -> Dictionary:
	var P := _curve(joints, JOINTS)
	var s := 0.0
	var R: Array = []
	var S2: Array = []
	var Us: Array = []
	for i in JOINTS:
		if i > 0:
			s += (P[i] as Vector3).distance_to(P[i - 1])
		S2.append(s)
	for i in JOINTS:
		var k: float = S2[i] / maxf(1.0, s)
		var r := lerpf(r0, r1, pow(k, 0.85)) * (1.0 + 0.05 * sin(k * 19.0 + row))
		if mat == 2:
			r = lerpf(r0, r1, k) * (0.75 + 0.6 * h(i, floorf(float(G["t"]) * 12.0) * 0.0 + row))
		R.append(r)
		var p: Vector3 = P[i]
		var e := on(p)
		_tab.set_pixel(i, row, Color(e.x, e.y, p.y * 0.5 + p.z * C30, r))
		var T: Vector3 = ((P[mini(JOINTS - 1, i + 1)] as Vector3) - P[maxi(0, i - 1)]).normalized()
		var U := (belly - T * belly.dot(T)).normalized()
		Us.append(U)
		# (the shader's own axes: across, up the picture, out of it)
		_tab.set_pixel(24 + i, row, Color(S2[i], U.x, U.y * C30 - U.z * 0.5, U.y * 0.5 + U.z * C30))
	_tab.set_pixel(48, row, Color(mat, s, row * 3.7, fire))
	_tab.set_pixel(49, row, Color(fposmod(float(G["t"]) * 1.7, TAU * 40.0), flash, dead, 0))
	return {"row": row, "p": P, "r": R, "u": Us, "len": s}


## (its pieces from joint `from` to `to`: his arms' roots go behind his jaws)
static func draw_tube(c: CanvasItem, T: Dictionary, alpha := 1.0, from := 0, to := 99) -> void:
	_xf(c, Transform2D.IDENTITY)
	# (in pieces, the farthest first)
	var parts: Array = []
	var i := from
	while i < mini(to, JOINTS - 1):
		var box := Rect2(on(T["p"][i]), Vector2.ZERO)
		var deep := 0.0
		for k in range(maxi(0, i - 1), mini(JOINTS, i + 5)):
			var e := on(T["p"][k])
			var r: float = T["r"][k] + 1.0
			box = box.expand(e - Vector2(r, r)).expand(e + Vector2(r, r))
			deep += T["p"][k].y * 0.5 + T["p"][k].z * C30
		parts.append([deep, i, box])
		i += 3
	parts.sort_custom(func(a, b): return a[0] < b[0])
	for q in parts:
		var b: Rect2 = q[2]
		b.position = b.position.floor()
		b.size = b.size.ceil() + Vector2.ONE
		c.draw_texture_rect_region(_blank, b, b, Color(3.0, float(T["row"]) / 64.0, float(q[1]) / 64.0, alpha))


## Its shadow where the light from above would throw it: on the stone and the water, larger and paler the higher it is.
static func draw_shadow(c: CanvasItem, T: Dictionary, alpha: float) -> void:
	_xf(c, Transform2D.IDENTITY)
	var i := 0
	while i < JOINTS - 1:
		var box := Rect2(Vector2(T["p"][i].x, T["p"][i].z * 0.5), Vector2.ZERO)
		for k in range(maxi(0, i - 1), mini(JOINTS, i + 5)):
			var p: Vector3 = T["p"][k]
			var r: float = T["r"][k] * (1.0 + 0.0016 * maxf(0.0, p.y)) + 1.0
			box = box.expand(Vector2(p.x - r, p.z * 0.5 - r * 0.5)).expand(Vector2(p.x + r, p.z * 0.5 + r * 0.5))
		var b := Rect2(box.position.floor(), box.size.ceil() + Vector2.ONE)
		c.draw_texture_rect_region(_blank, b, b, Color(4.0, float(T["row"]) / 64.0, float(i) / 64.0, alpha))
		i += 3


# --- HIS EYES ---

static func _small(c: CanvasItem, p: Vector2, r: float, ang: float, id: int, hero: Vector2, open := 1.0) -> void:
	var t: float = G["t"]
	# (each blinks in its own time; each opens in its own time after the great one)
	var k := clampf(float(G["small"]) * 1.7 - h(id, 3.0) * 0.7, 0.0, 1.0) * open
	k *= 1.0 - clampf(float(G["squeeze"]) * 1.6, 0.0, 1.0)
	var per := 2.6 + 3.4 * h(id, 5.0)
	if fposmod(t + 9.0 * h(id, 6.0), per) < 0.17:
		k = 0.0
	if k < 0.12:
		return
	var size := 0 if r < 3.3 else (1 if r < 4.4 else (2 if r < 5.8 else 3))
	var lid := 0 if k > 0.7 else (1 if k > 0.35 else 2)
	if ang > PI * 0.5:
		ang -= PI
	elif ang < -PI * 0.5:
		ang += PI
	var d := (hero - p).rotated(-ang)
	var see := 0 if d.x < -60.0 else (2 if d.x > 60.0 else 1)
	pic(c, "small", size * 9 + lid * 3 + see, Transform2D(ang, p.round()))


## The great eye at its place, looking at the hero; `lids` 1 open, 0 shut.
static func _great(c: CanvasItem, p: Vector2, hero: Vector2, lids: float, alpha := 1.0) -> void:
	var l := 0 if lids > 0.82 else (1 if lids > 0.52 else (2 if lids > 0.16 else 3))
	if l == 3:
		pic(c, "eye", 30, Transform2D(0.0, p.round()), alpha)
		return
	var x := clampi(roundi((hero.x - p.x) / 74.0) + 2, 0, 4)
	var y := 0 if hero.y - p.y > 70.0 else 1
	pic(c, "eye", l * 10 + y * 5 + x, Transform2D(0.0, p.round()), alpha)


static func _barbs(c: CanvasItem, T: Dictionary) -> void:
	_xf(c, Transform2D.IDENTITY)
	for i in range(3, JOINTS - 4):
		var a := on(T["p"][i])
		var b := on(T["p"][i + 1])
		var t := (b - a).normalized()
		var n := Vector2(-t.y, t.x)
		for s in [-1.0, 1.0]:
			if h(i, s + 4.0) > 0.82:
				continue
			var r: float = T["r"][i]
			var L := 7.0 + 8.0 * h(i, s + 7.0)
			var e: Vector2 = a + n * s * (r + L) - t * L * 0.8
			var q: Vector2 = a + n * s * r * 0.75
			c.draw_colored_polygon(PackedVector2Array([q - t * 3.2, e, q + t * 3.2]), Color("#c0a978"))
			c.draw_colored_polygon(PackedVector2Array([q + t * 0.2, e, q + t * 3.2]), Color("#5a4640"))


# --- HIS TONGUE, and the eye at its end ---

static func _eye_target(f, root: Vector3, base: Vector3, hero: Vector2) -> Array:
	var t: float = G["t"]
	var hx := clampf((hero.x - base.x) * 0.16, -34.0, 34.0)
	var home := base + Vector3(26.0 * sin(t * 0.83) + 9.0 * sin(t * 1.9) + hx, 214.0 + 9.0 * sin(t * 1.37), 58.0 + 12.0 * cos(t * 0.83))
	var lids := 1.0
	var snap := false
	var B = f.body2
	var E = f.eye
	if f.ph == 3:
		home += Vector3(0, -10.0, 34.0)
	if f.last or f.mode == "retch":
		# (half dead: it lies on the stone, drags itself about there a little, lifts, falls back)
		var on_it := W(f.LIES.x, f.LIES.y, 15.0) + Vector3(16.0 * sin(t * 0.9) + hx * 0.5, 9.0 * maxf(0.0, sin(t * 2.1)), 9.0 * sin(t * 0.67))
		home = on_it if f.last else home.lerp(on_it, sm(1.5, 2.6, f.ph_t))
		lids = 0.7 + 0.2 * sin(t * 1.3)
	if f.ph == 2 and f.mode == "change":
		home += Vector3(0, -10.0, 34.0) * clampf(f.ph_t / 4.0, 0.0, 1.0)
	if f.ph == 1 and f.mode == "change":
		# (it comes up out of his throat, shut; opens; looks about; finds the hero)
		var k := sm(4.7, 6.1, f.ph_t)
		home = root.lerp(home, k) + Vector3(0, 0, 30.0 * sin(k * PI))
		lids = sm(6.0, 6.5, f.ph_t)
	if B != null and B.kind == "bile":
		var k := sm(0.1, 0.7, B.t) * (1.0 - sm(1.5, 2.1, B.t))
		home += Vector3(58.0 * k, 20.0 * k, -26.0 * k)
		lids = 1.0 - 0.5 * k
	var g = B if B != null and B.kind == "gaze" else (E if E != null and E.kind == "gaze" else null)
	if g != null:
		var w: float = F.GAZE["warn"]
		var k := sm(0.0, 0.6, g.t) * (1.0 - sm(F.GAZE["long"] - 0.6, F.GAZE["long"], g.t))
		var deg: float = lerpf(g.a0, g.a1, clampf((g.t - w) / F.GAZE["sweep"], 0.0, 1.0))
		home = home.lerp(base + Vector3(sin(deg_to_rad(deg)) * 26.0, 206.0, 76.0), k)
		if g.t < w:
			home.z -= 26.0 * sm(0.3, w, g.t)
			home += Vector3(randf() - 0.5, randf() - 0.5, 0) * 5.0 * sm(0.4, w, g.t)
			lids = 1.0 - 0.75 * sm(0.1, 0.5, g.t)
		else:
			home += Vector3(randf() - 0.5, randf() - 0.5, 0) * 2.4
	if E != null and E.kind == "slam":
		var spot := W(E.at.x, E.at.y, 20.0)
		var hit: float = F.EYE_SLAM["hit"]
		var rear := base + Vector3(-signf(spot.x - base.x + 0.1) * 66.0, 268.0, 34.0)
		if f.last:
			# (no strength left to lift it: it is dragged aside, low, and swung round over the stone)
			rear = Vector3(base.x - signf(spot.x - base.x + 0.1) * 168.0, 74.0, 150.0)
		if E.t < hit:
			var k := sm(0.0, 1.0, E.t / (hit * 0.62))
			var fall := pow(clampf((E.t - hit * 0.7) / (hit * 0.3), 0.0, 1.0), 1.7)
			home = home.lerp(rear, k).lerp(spot, fall) + Vector3(0, 60.0, 90.0) * sin(fall * PI) * 0.6
			lids = 1.0 - sm(0.3, 0.55, E.t)
			snap = fall > 0.0
		elif E.t < F.EYE_SLAM["up"]:
			var age: float = E.t - hit
			home = spot + Vector3(sin(t * 7.0) * 3.0 * exp(-age), 10.0 * absf(sin(age * 16.0)) * exp(-age * 7.0), 0)
			lids = sm(0.35, 0.6, age)
			snap = true
		else:
			home = spot.lerp(home, sm(0.0, 1.0, (E.t - F.EYE_SLAM["up"]) / (F.EYE_SLAM["long"] - F.EYE_SLAM["up"])))
	return [home, lids, snap]


static func _tongue(f, root: Vector3, base: Vector3, hero: Vector2, dt: float) -> Dictionary:
	var t: float = G["t"]
	var q := _eye_target(f, root, base, hero)
	var to: Vector3 = q[0]
	var e: Vector3 = G["eye"]
	if q[2]:
		G["eye_v"] = (to - e) / maxf(dt, 0.001) * 0.1
		e = to if e.distance_to(to) < 40.0 else e.lerp(to, 0.7)
	else:
		G["eye_v"] += ((to - e) * 90.0 - G["eye_v"] * 13.0) * dt
		e += G["eye_v"] * dt
	G["eye"] = e
	# (between them it goes as a tentacle goes: up out of his throat, over, and down to where the eye is; a wave of it from its root)
	var d := e - root
	var far := Vector2(d.x, d.z).length()
	var up := maxf(e.y, root.y + 40.0) + clampf(far * 0.42 - 40.0, 0.0, 120.0) * (1.0 if e.y < 190.0 else 0.3)
	var p1 := root + Vector3(-d.x * 0.25, (up - root.y) * 0.55, 6.0)
	var p2 := Vector3(e.x + (22.0 if d.x >= 0.0 else -22.0) * clampf(far / 90.0, 0.4, 1.4), maxf(up, e.y - 24.0), lerpf(root.z, e.z, 0.72) - 10.0)
	var J: Array = []
	for i in 8:
		var k := i / 7.0
		var a := root.lerp(p1, k).lerp(p1.lerp(p2, k), k)
		var b := p1.lerp(p2, k).lerp(p2.lerp(e, k), k)
		var p := a.lerp(b, k)
		var w := sin(k * PI)
		p.x += (sin(t * 1.7 - k * 4.4) * 20.0 + sin(t * 2.9 - k * 7.0) * 6.0) * w * (0.35 if q[2] else 1.0)
		p.z += cos(t * 1.7 - k * 4.4) * 9.0 * w
		J.append(p)
	J[7] = e
	# (its lids: a blink now and then, quick, both)
	G["blink"] -= dt
	if G["blink"] < 0.0:
		G["blink"] = 2.4 + randf() * 3.6
	var lids: float = q[1]
	if G["blink"] < 0.26 and lids > 0.6:
		lids = absf(G["blink"] - 0.13) / 0.13
	lids *= 1.0 - 0.8 * clampf(float(G["squeeze"]) * 1.3 - 0.3, 0.0, 1.0)
	G["lids"] = lids
	return {"j": J, "e": e, "lids": lids}


# --- ALL OF HIM, under the figures ---

static func draw(g, S: Vector2, f, boss, hero_w: Vector2, clock: float) -> void:
	var c: CanvasItem = g.c
	if G.get("f") != f:
		_begin(f)
		G["clock"] = clock
	var dt := clampf(clock - float(G["clock"]), 0.0, 0.05)
	G["clock"] = clock
	var O := at(S)
	G["O"] = O
	var hs := F.world_to_stone(S, hero_w.x, hero_w.y)
	var hero := on(W(hs.x, hs.y))
	_step(f, boss, dt, hs)
	_wants(f)
	var base := _body_at(f)
	var B := _body(f)
	var lay := _lay(f, base)
	# (what of this picture hangs where)
	G["at"] = {}
	if not B.is_empty() and man["groups"].has(B[0]) and man["groups"][B[0]].has("at"):
		var A: Array = man["groups"][B[0]]["at"]
		var q: Dictionary = A[clampi(int(B[1]), 0, A.size() - 1)]
		for n in q:
			G["at"][n] = lay * Vector2(q[n][0], q[n][1]) - on(base)
	_shade(c, f, base, B)
	# (his tentacles as they are now; those that are his arms begin behind him)
	var order: Array = f.arms.duplicate()
	order.sort_custom(func(a, b): return (1 if a.state == "slam" else 0) * 10 + (1 if a.k == 1 else 0) < (1 if b.state == "slam" else 0) * 10 + (1 if b.k == 1 else 0))
	var limbs: Array = []
	for a in order:
		var T := _arm(f, a, base, dt, boss)
		if not T.is_empty():
			limbs.append(T)
	if (f.ph == 3 or (f.ph == 2 and f.mode == "change")) and not at_end(f) and not B.is_empty() and f.arms.all(func(a): return a.state == "dead" or a.state == "dying"):
		limbs.append_array(_grips(f, base, dt))
	for T in limbs:
		if T["arm"]:
			_draw_from(c, O, func(): draw_tube(c, T, 1.0, 0, 6))
	# HIS BODY
	if not B.is_empty():
		_pic_from(c, O, B[0], int(B[1]), lay, sm(0.0, 1.2, G["t"]) if f.ph == 1 and f.mode != "change" else 1.0)
		_body_eyes(c, O, B, lay, hero)
	if at_end(f):
		_hooks(c, O, f, hero, dt)
	# HIS TONGUE AND THE GREAT EYE (in phase 1 the eye alone, under the water, going to and fro with him)
	if f.ph == 1 and f.mode != "change":
		_lurk(g, c, O, f, base, hero)
	elif not at_end(f) and not B.is_empty() and (f.ph > 1 or f.ph_t > 4.6) and (f.shovel == null or f.shovel.t < 0.3 or (f.shovel.t > F.SHOVEL["back"] + 1.15 and f.mode != "swallow")):
		var r: Vector2 = G["at"].get("root", Vector2(0, -70))
		var root := base + Vector3(r.x, (10.0 - r.y) / C30, 20.0)
		if float(G["t"]) - float(G["seen"].get("tongue", -9.0)) > 0.3:
			# (it was down in him: it comes up out of his throat)
			G["eye"] = root + Vector3(0, 24.0, 12.0)
			G["eye_v"] = Vector3(0, 120.0, 0)
		G["seen"]["tongue"] = G["t"]
		var tg := _tongue(f, root, base, hero, dt)
		var T := tube(TONGUE, tg["j"], 19.0, 12.0, Vector3(0, -1, 0.4), 1, 0.3 * float(G["hurt"]), 1.0)
		if tg["e"].z > 120.0:
			_draw_from(c, O, func(): draw_shadow(c, T, 0.5))
		_draw_from(c, O, func(): _barbs(c, T); draw_tube(c, T))
		var E = f.eye
		if E != null and E.kind == "slam" and E.t < F.EYE_SLAM["hit"]:
			_spot_shadow(g, S, E.at, F.EYE_SLAM["r"], E.t / F.EYE_SLAM["hit"])
		_draw_from(c, O, func(): _great(c, on(tg["e"]), hero, tg["lids"]))
	elif at_end(f):
		var m: Vector2 = G["at"].get("mouth", Vector2(0, -90))
		var flip := 1.0 if f.shovel.end == "l" else -1.0
		G["eye"] = base + Vector3(m.x - 14.0 * flip, (-m.y + 34.0) / C30 + 30.0, 30.0)
		if not (f.shovel.snapping and f.shovel.snap > 0.2) and f.shovel.t < F.SHOVEL["back"] + 0.2:
			_draw_from(c, O, func(): _great(c, on(base) + m + Vector2(-16.0 * flip, -26.0 + 4.0 * sin(float(G["t"]) * 2.0)), hero, G["lids"]))
	# HIS TENTACLES, their shadows first
	for T in limbs:
		_draw_from(c, O, func(): _limb(c, T, hero))
	_tab_tex.update(_tab)
	_xf(c, Transform2D.IDENTITY)


## (everything of him is drawn from his middle: the canvas moved there for the while)
static var _off := Vector2.ZERO
static func _draw_from(c: CanvasItem, O: Vector2, what: Callable) -> void:
	_off = O
	what.call()
	_off = Vector2.ZERO


static func _pic_from(c: CanvasItem, O: Vector2, group: String, k: int, lay: Transform2D, alpha := 1.0) -> void:
	_draw_from(c, O, func(): pic(c, group, k, lay, alpha))


static func _wants(f) -> void:
	var w: Array = []
	if f.ph == 1 and f.mode != "change":
		w = ["rise"] + (["split", "stand"] if f.mode == "between" else [])
	elif f.ph == 1:
		w = ["rise", "split", "stand"] if f.ph_t < 4.2 else ["split", "stand", "retch"]
	elif f.ph == 2 and f.mode == "fight":
		if f.shovel != null:
			w = ["dive", "burst", "gape", "snap", "down"] + (["stand", "retch"] if f.shovel.t > 7.0 else [])
		else:
			w = ["stand", "retch"] + (["dive", "burst", "gape", "snap", "down"] if f.shovel_in < 3.0 else [])
	elif f.ph == 2:
		w = ["stand", "haul", "last"]
	elif f.last or f.mode == "retch":
		w = ["heave", "droop", "end"]
	elif f.mode == "belly":
		w = ["room", "gullet", "cart", "drowned"] + (["teeth"] if f.ph_t < 1.0 else []) + (["heave", "droop"] if f.ph_t > 6.0 else [])
	else:
		w = ["last", "haul", "dive", "burst", "gape", "snap", "teeth"]
		if f.mode == "swallow":
			w = ["last", "haul", "dive"] if f.shovel.t < 1.3 else []
			w += ["burst", "gape", "snap", "teeth", "room", "gullet", "cart", "drowned"]
	want(w)


# --- the parts ---

## His dark on the water about him; where he breaks it, foam.
static func _shade(c: CanvasItem, f, base: Vector3, B: Array) -> void:
	var O: Vector2 = G["O"]
	var t: float = G["t"]
	var up := 1.0
	if f.ph == 1 and f.mode != "change":
		up = 0.45
	if B.is_empty():
		return
	_draw_from(c, O, func():
		_xf(c, Transform2D.IDENTITY)
		var m := on(base) + Vector2(0, 8)
		for q in 5:
			var k := 1.0 - q / 5.0
			var pts := PackedVector2Array()
			for i in 30:
				var a := i / 30.0 * TAU
				pts.append(m + Vector2(cos(a) * 150.0 * (0.55 + 0.45 * k), sin(a) * 56.0 * (0.55 + 0.45 * k)) * (0.96 + 0.08 * h(i, q)))
			c.draw_colored_polygon(pts, Color(0.02, 0.045, 0.06, 0.17 * up))
		for r in 4:
			for i in 74:
				var a := i / 74.0 * TAU + r
				var w := h(floorf(i / 3.0), r + floorf(t * 1.3 + r * 0.25))
				if w < 0.5 + r * 0.06:
					continue
				var grow := 1.0 + fposmod(t * 0.35 + r * 0.25, 1.0) * 0.5
				var p := m + Vector2(cos(a) * 104.0 * grow, sin(a) * 42.0 * grow)
				if p.y < m.y - 20.0 and r < 1:
					continue
				c.draw_rect(Rect2(p.round(), Vector2(2 + int(w * 4.0), 1)), Color(0.93, 0.87, 0.6, (0.8 - 0.5 * (grow - 1.0) * 2.0) * up)))


static func _body_eyes(c: CanvasItem, O: Vector2, B: Array, lay: Transform2D, hero: Vector2) -> void:
	if G["small"] < 0.03 or not man["groups"][B[0]].has("eyes") or _pic(B[0], int(B[1])).is_empty():
		return
	var E: Array = man["groups"][B[0]]["eyes"]
	var L: Array = E[clampi(int(B[1]), 0, E.size() - 1)]
	_draw_from(c, O, func():
		for e in L:
			var p := lay * Vector2(e[0], e[1])
			var a: float = e[3]
			if lay.x.x < 0.0:
				a = PI - a
			_small(c, p, e[2], wrapf(a, -PI, PI), int(e[4]), hero))


## Under the water, in his first act: his eye, going to and fro with the wreck that stands out over him.
static func _lurk(g, c: CanvasItem, O: Vector2, f, base: Vector3, hero: Vector2) -> void:
	var a := 0.0 if f.mode == "idle" else (1.0 if f.wake_t < 0.0 else sm(F.WAKE["lurk"][0], F.WAKE["lurk"][1], f.wake_t))
	if a <= 0.0:
		return
	var t: float = G["t"]
	# (at first where his entrance has it; then it comes forward, under the stone's edge)
	var come := sm(1.6, 4.6, t)
	var p := on(base) + Vector2(-13.5, -18.0).lerp(Vector2(6.0 * sin(t * 1.1), 24.0 + 3.0 * sin(t * 1.7)), come)
	G["eye"] = base + Vector3(0, 40, 30)
	_draw_from(c, O, func():
		_xf(c, Transform2D.IDENTITY)
		for q in 4:
			var pts := PackedVector2Array()
			for i in 24:
				var an := i / 24.0 * TAU
				pts.append(p + Vector2(cos(an) * (74.0 - q * 12.0), sin(an) * (34.0 - q * 5.0)))
			c.draw_colored_polygon(pts, Color(0.55, 0.16, 0.05, 0.10 * a))
		var lids := 1.0
		if fposmod(t, 4.3) < 0.2:
			lids = 0.3
		_great(c, p, hero, lids, 0.44 * a)
		# (the water goes over it)
		_xf(c, Transform2D.IDENTITY)
		for i in 26:
			var y := p.y - 24.0 + i * 2.0
			var w := h(i, floorf(t * 3.0 + i * 0.37))
			if w > 0.45:
				c.draw_rect(Rect2(Vector2(p.x - 60.0 + 90.0 * h(i, 2.0) + 8.0 * sin(t * 1.4 + i), y).round(), Vector2(8 + 26 * w, 1)), Color(0.03, 0.09, 0.1, 0.55 * a) if i % 3 else Color(0.95, 0.72, 0.32, 0.3 * a)))
	g.alpha = 1.0


## A tentacle of the fight as it is now: its tube, and what its drawing wants; empty: not to be seen.
static func _arm(f, a, base: Vector3, dt: float, boss) -> Dictionary:
	if a.state == "dead" or (a.state == "under" and (a.t > 0.9 or f.shovel == null)):
		return {}
	if f.shovel != null and at_end(f) and a.state != "dying":
		return {}
	var free: bool = f.ph == 1 and f.mode != "change"
	var mid: bool = not free and a.k == 1
	var to := _target(a, f, base)
	var hard: bool = a.state == "slam" and a.t > F.SLAM["hit"] * 0.8 and a.t < F.SLAM["hit"] + 0.06
	if a.state == "smash" and a.t > F.SMASH["hit"] * 0.86 and a.t < F.SMASH["hit"] + 0.05:
		hard = true
	if a.state == "rise" and a.t < 0.05:
		hard = true
	var p := _led(a.id, to, dt, 1.5 if a.state in ["slam", "smash", "rise", "dying"] else 0.62, hard)
	# (struck: it jerks away, pales, its eyes squeeze shut)
	var flash := 0.0
	for q in boss.mgr.list:
		if is_instance_valid(q) and not q.dead and q.kind == "eye" and q.h2 != null and q.h2.a1.get("arm", -1) == a.id:
			var was: float = G["flash"].get(a.id, 0.0)
			if q._flash > was + 0.01:
				for i in range(3, N):
					G["arms"][a.id]["v"][i] += Vector3(randf_range(-1, 1) * 60.0, 60.0 + 90.0 * randf(), -120.0) * float(i) / N * (0.4 if a.state == "slam" else 1.0)
				G["seen"]["sq%d" % a.id] = G["t"]
			G["flash"][a.id] = q._flash
			flash = clampf(q._flash * 5.0, 0.0, 0.3)
	var side := signf(a.u - 8.5)
	var lies: float = 1.0 if a.state == "slam" and a.t > F.SLAM["hit"] * 0.7 else 0.0
	var belly := Vector3(-side * 0.55, -0.35, 0.75).lerp(Vector3(-side * 0.5, 0.55, 0.65), lies)
	var thick := 21.0 if free else (18.0 if mid else 30.0)
	var T := tube(a.k if not free else 3 + a.k, p, thick, 5.0 if not mid else 4.5, belly, 0, flash, 0.0, 0.75 * sm(0.3, 0.9, a.t / F.ARM["death"]) if a.state == "dying" else 0.0)
	T["arm"] = not free and not mid
	T["id"] = 100 + a.k * 40
	T["open"] = clampf((float(G["t"]) - float(G["seen"].get("sq%d" % a.id, -9.0)) - 0.25) * 4.0, 0.0, 1.0) * (0.0 if a.state == "dying" else 1.0)
	T["all"] = free
	T["shade"] = 0.0 if a.state in ["under", "duck"] else 0.3
	if a.state == "slam" and a.line != null and a.t < F.SLAM["hit"]:
		T["line"] = a.line
		T["k"] = a.t / F.SLAM["hit"]
	return T


## A limb drawn: its shadow (or, about to fall, the dark laid along its line), it, his eyes up its underside.
static func _limb(c: CanvasItem, T: Dictionary, hero: Vector2) -> void:
	if T.has("line"):
		_line_shadow(c, T["line"], T["k"])
	elif T["shade"] > 0.0:
		draw_shadow(c, T, T["shade"])
	draw_tube(c, T, 1.0, 6 if T["arm"] else 0)
	var was: float = G["small"]
	if T["all"]:
		G["small"] = 1.0
	for i in range(6 if T["arm"] else 4, JOINTS - 4, 2):
		var U: Vector3 = T["u"][i]
		var P: Vector3 = T["p"][i]
		if U.y * 0.5 + U.z * C30 < 0.35 or P.y < 4.0 or h(i, T["id"] * 0.025 - 0.5) > 0.74:
			continue
		var r: float = T["r"][i]
		var d := on(T["p"][i + 1]) - on(P)
		_small(c, on(P + U * r), clampf(r * (0.24 + 0.14 * h(i, 9.0)), 2.6, 7.0), d.angle(), int(T["id"]) + i, hero, T["open"])
	G["small"] = was


## Black water runs down the line where a tentacle will fall, in its own shape: thick at its root, thin at its end.
static func _line_shadow(c: CanvasItem, line: Dictionary, k: float) -> void:
	_xf(c, Transform2D.IDENTITY)
	var a := W(line["a"].x, line["a"].y)
	var b := W(line["b"].x, line["b"].y)
	var d := b - a
	var n := Vector3(-d.z, 0, d.x).normalized()
	var run := sm(0.0, 0.62, k)
	if run < 0.01:
		return   # (its first instant: no length yet, no shape to fill)
	var t: float = G["t"]
	for q in [[1.0, Color(0.02, 0.04, 0.06, 0.5 + 0.3 * k)], [0.62, Color(0.01, 0.015, 0.03, 0.75)]]:
		var l := PackedVector2Array()
		var r := PackedVector2Array()
		for i in 25:
			var x := i / 24.0 * run
			var w: float = lerpf(15.0, 8.0, x) * float(q[0]) * (0.86 + 0.3 * h(i, 3.0) + 0.08 * sin(t * 6.0 + i)) * (1.0 if i < 23 else 0.5)
			l.append(on(a + d * x + n * w))
			r.append(on(a + d * x - n * w))
		r.reverse()
		l.append_array(r)
		c.draw_colored_polygon(l, q[1])
	# (its torn rim: beads of light creeping out along it, from rose to gold)
	var rim := Color(1.0, 0.32, 0.42).lerp(Color(1.0, 0.82, 0.38), sm(0.6, 0.9, k))
	for s in [-1.0, 1.0]:
		for i in 60:
			var x := (i + 0.5) / 60.0
			if x > run or h(i + floorf(t * 9.0), s + 3.0) < 0.42:
				continue
			var p := on(a + d * x + n * s * (lerpf(15.0, 8.0, x) + 1.0))
			c.draw_rect(Rect2(p.round(), Vector2(2, 1)), Color(rim, 0.9))


static func _spot_shadow(g, S: Vector2, at2: Vector2, r: float, k: float) -> void:
	var c: CanvasItem = g.c
	var O: Vector2 = G["O"]
	var t: float = G["t"]
	_draw_from(c, O, func():
		_xf(c, Transform2D.IDENTITY)
		var m := on(W(at2.x, at2.y))
		var R := r * TILE * (1.7 - 0.7 * sm(0.0, 1.0, k))
		# (the lid's own shape: a long drop drawn out to two corners)
		for q in 3:
			var pts := PackedVector2Array()
			for i in 32:
				var a := i / 32.0 * TAU
				var e := 1.0 + 0.22 * pow(absf(cos(a)), 6.0)
				pts.append(m + Vector2(cos(a) * R * e, sin(a) * R * 0.5) * (1.0 - q * 0.17) * (0.97 + 0.06 * h(i, q)))
			c.draw_colored_polygon(pts, Color(0.01, 0.015, 0.03, 0.12 + 0.24 * k))
		var rim := Color(1.0, 0.32, 0.42).lerp(Color(1.0, 0.82, 0.38), sm(0.6, 0.9, k))
		for i in 80:
			if h(i + floorf(t * 9.0), 5.0) < 0.5:
				continue
			var a := i / 80.0 * TAU
			c.draw_rect(Rect2((m + Vector2(cos(a) * r * TILE * (1.0 + 0.22 * pow(absf(cos(a)), 6.0)), sin(a) * r * TILE * 0.5)).round(), Vector2(2, 1)), Color(rim, 0.85)))


## His arms while they are only his arms: holding the stone's edge.
static func _grips(f, base: Vector3, dt: float) -> Array:
	var t: float = G["t"]
	var out: Array = []
	for i in 2:
		var side := -1.0 if i == 0 else 1.0
		var sh := _shoulder(base, side, f)
		var up := 1.0
		if f.ph == 2:
			up = sm(0.7 + i * 1.1, 1.5 + i * 1.1, f.ph_t)
		var e := W(8.5 + side * 5.9, 0.0)
		var pull := 5.0 * sin(t * 2.1 + i)
		var to: Array = [sh, sh + Vector3(side * 50.0, 24.0 + pull, 18.0), sh + Vector3(side * 92.0, -8.0 + pull, 46.0), Vector3(e.x + side * 30.0, 66.0 + pull, e.z - 20.0), Vector3(e.x + side * 12.0, 22.0, e.z - 2.0),
			Vector3(e.x - side * 4.0, 9.0, e.z + 18.0), Vector3(e.x - side * 24.0, 8.0, e.z + 34.0 + 5.0 * sin(t * 1.3 + i * 2)), Vector3(e.x - side * 44.0, 8.0, e.z + 42.0 + 8.0 * sin(t * 1.3 + i * 2)), Vector3(e.x - side * 58.0 - 6.0 * sin(t * 2.0), 13.0 + 8.0 * maxf(0.0, sin(t * 3.0 + i)), e.z + 40.0)]
		for q in range(2, N):
			to[q] = (to[q] as Vector3) + Vector3(0, -200.0 * (1.0 - up) + 60.0 * sin(up * PI), 0)
		var T := tube(SPARE + i, _led("grip%d" % i, to, dt, 0.8), 30.0, 6.0, Vector3(-side * 0.5, 0.2, 0.75))
		T.merge({"arm": true, "id": 300 + i * 40, "open": 1.0, "all": false, "shade": 0.35})
		out.append(T)
	return out


## In his shovel: his long arms reach along the stone's two edges past everything on it, and scrape it all toward his jaws.
static func _hooks(c: CanvasItem, O: Vector2, f, hero: Vector2, dt: float) -> void:
	var sh = f.shovel
	var left: bool = sh.end == "l"
	var s := 1.0 if left else -1.0
	var x0: float = (0.0 if left else F.STONE["w"])
	for e in 2:
		var edge := "back" if e == 0 else "near"
		var front := INF
		var reach := 0.0
		var rest := 5.2
		for q in F.SHOVEL["hooks"] if f.mode != "swallow" else [{"at": F.Belly.SWALLOW["scrape"], "edge": edge}]:
			if q["edge"] != edge:
				continue
			var dtm: float = sh.t - q["at"]
			var got := F.hook_front(sh.end, dtm)
			if got != INF:
				front = got
				reach = 1.0
			elif dtm >= -0.75 and dtm < F.HOOK["scrape"][0]:
				# (it goes out along the edge, high, and comes down at the far end)
				var k := sm(-0.75, F.HOOK["scrape"][0], dtm)
				front = lerpf(x0 + s * rest, x0 + s * (F.STONE["w"] + 1.4), k)
				reach = sm(0.7, 1.0, k)
			elif dtm >= F.HOOK["scrape"][1] and dtm < F.HOOK["scrape"][1] + 0.5:
				front = x0 + s * lerpf(0.7, rest, sm(0.0, 1.0, (dtm - F.HOOK["scrape"][1]) / 0.5))
				reach = 1.0 - sm(0.0, 1.0, (dtm - F.HOOK["scrape"][1]) / 0.5)
		if front == INF:
			front = x0 + s * (rest + 0.6 * sin(float(G["t"]) * 1.1 + e * 2.0))
		var v0 := -0.7 if e == 0 else F.STONE["d"] + 0.5
		var v1: float = lerpf(v0, F.HOOK["reach"]["back"] - 0.4 if e == 0 else F.STONE["d"] - F.HOOK["reach"]["near"] + 0.4, reach)
		var near := x0 - s * 3.4
		var high := 26.0 * (1.0 - reach) + 10.0
		var to: Array = [W(near - s * 1.2, 3.4 if e == 0 else 6.0, 60.0), W(near + s * 0.4, 0.2 if e == 0 else 9.4, 46.0)]
		for i in 4:
			var k := (i + 1) / 4.0
			to.append(W(lerpf(near + s * 1.4, front, k), v0 + 0.25 * sin(k * 6.0 + float(G["t"]) * 3.0), high + 8.0 * sin(k * PI)))
		to.append(W(front + s * 0.5, lerpf(v0, v1, 0.34), high))
		to.append(W(front + s * 0.4, lerpf(v0, v1, 0.7), high - 2.0))
		to.append(W(front - s * 0.2, v1, high - 1.0))
		var fresh: bool = not G["arms"].has("hook%d" % e) or sh.t < F.SHOVEL["burst"] + 0.1
		if fresh:
			G["arms"].erase("hook%d" % e)
		var up := sm(F.SHOVEL["burst"], F.SHOVEL["burst"] + 0.8, sh.t) * (1.0 - sm(F.SHOVEL["back"], F.SHOVEL["back"] + 0.6, sh.t))
		for i in N:
			to[i] = (to[i] as Vector3) + Vector3(0, -150.0 * (1.0 - up), 0)
		var p := _led("hook%d" % e, to, dt, 1.6, reach >= 1.0)
		var T := tube(SPARE + e, p, 27.0, 6.0, Vector3(-s * 0.4, 0.25, 0.8 if e == 0 else 0.2))
		_draw_from(c, O, func():
			draw_shadow(c, T, 0.45)
			draw_tube(c, T)
			for k in range(3, JOINTS - 3, 2):
				var U: Vector3 = T["u"][k]
				if U.y * 0.5 + U.z * C30 < 0.35 or h(k, e + 2.0) > 0.7:
					continue
				var d := on(T["p"][k + 1]) - on(T["p"][k])
				_small(c, on(T["p"][k] + U * T["r"][k]), clampf(T["r"][k] * 0.28, 2.6, 7.0), d.angle(), 400 + e * 40 + k, hero))


# --- OVER THE FIGURES ---

## Where his eye is on the picture, game pixels.
static func eye(S: Vector2) -> Vector2:
	return at(S) + on(G["eye"]) if not G.is_empty() else Vector2.INF


## HIS BILE on its way: a rope of it out of his throat, its head going before, its tail following it down.
static func bile(g, S: Vector2, f) -> void:
	var B = f.body2
	var L: Dictionary = F.BODY2["bile"]
	if B == null or B.kind != "bile" or B.t < L["release"] or B.t > L["land"] + 0.4 or G.is_empty():
		return
	var c: CanvasItem = g.c
	var m: Vector2 = G["at"].get("mouth", Vector2(0, -86))
	var a := Vector3(float(G["bx"]) + m.x, (40.0 - m.y) / C30, 80.0)
	var b := W(B.at.x, B.at.y, 4.0)
	var way: float = L["land"] - L["release"]
	var head := clampf((B.t - L["release"]) / way, 0.0, 1.0)
	var tail := clampf((B.t - L["release"] - 0.5) / way, 0.0, 1.0)
	var J: Array = []
	for i in 9:
		var k := lerpf(tail, head, i / 8.0)
		var p := a.lerp(b, k)
		p.y += 130.0 * 4.0 * k * (1.0 - k) * 0.5
		p.x += sin(k * 11.0 - float(G["t"]) * 9.0) * 4.0
		J.append(p)
	if (J[0] as Vector3).distance_to(J[8]) < 6.0:
		return
	var T := tube(BILE, J, 9.0, 15.0, Vector3(0, 0, 1), 2)
	_tab_tex.update(_tab)
	_draw_from(c, at(S), func():
		draw_shadow(c, T, 0.4)
		draw_tube(c, T)
		_xf(c, Transform2D.IDENTITY)
		for i in 40:
			var k := h(i, 1.0) * 22.0
			var p: Vector3 = (T["p"][int(k)] as Vector3)
			var q := on(p) + Vector2((h(i, 2.0) - 0.5) * 34.0, fposmod(h(i, 3.0) * 30.0 + float(G["t"]) * 60.0, 30.0))
			c.draw_rect(Rect2(q.round(), Vector2(1 + i % 2, 2 + i % 3)), [Color("#8bb01e"), Color("#c4dc3a"), Color("#557a14")][i % 3])
		# (what was in him: a helmet, a bone)
		var hp := on(T["p"][15])
		c.draw_circle(hp, 6.0, Color("#6a452f"))
		c.draw_rect(Rect2((hp + Vector2(-9, 0)).round(), Vector2(18, 2)), Color("#a9754a"))
		c.draw_rect(Rect2((hp + Vector2(-4, 2)).round(), Vector2(8, 5)), Color("#d8cfa0"))
		c.draw_line(on(T["p"][8]) + Vector2(-9, -4), on(T["p"][8]) + Vector2(8, 5), Color("#e8dfb4"), 2.0))
	_xf(c, Transform2D.IDENTITY)


## HIS GAZE: the hall goes dark but for his eye.
static func dark(g, S: Vector2) -> void:
	if G.is_empty() or G["dark"] <= 0.01:
		return
	var c: CanvasItem = g.c
	_xf(c, Transform2D.IDENTITY)
	var O := at(S)
	var e := O + on(G["eye"])
	# (round his eye it stays light: rings, darker outward)
	var a: float = 0.13 * float(G["dark"])
	for q in 5:
		var r := 54.0 + q * 34.0
		var pts := PackedVector2Array()
		var ring := 26
		for i in ring + 1:
			var an := i / float(ring) * TAU
			pts.append(e + Vector2(cos(an) * r, sin(an) * r * 0.86))
		for i in ring + 1:
			var an := (1.0 - i / float(ring)) * TAU
			pts.append(e + Vector2(cos(an), sin(an)) * 1400.0)
		var idx := PackedInt32Array()
		for i in ring:
			idx.append_array([i, i + 1, 2 * ring + 1 - i, i + 1, 2 * ring - i, 2 * ring + 1 - i])
		var cols := PackedColorArray()
		cols.resize(pts.size())
		cols.fill(Color(0.01, 0.012, 0.03, a))
		RenderingServer.canvas_item_add_triangle_array(c.get_canvas_item(), idx, pts, cols)


## A WAVE: slices of it one behind another from the stone's back edge to the near one, each as its own water stands; it curls over as it comes.
static func wave(g, S: Vector2, w, t: float) -> void:
	var c: CanvasItem = g.c
	var s: float = w.t
	var from_left: bool = w.from == "l"
	var O := at(S)
	var form := sm(-0.06, 0.26, s)
	if form < 0.3:
		return
	_draw_from(c, O, func():
		var v := -0.7
		var i := 0
		var crest := PackedVector2Array()
		var fwd := 1.0 if from_left else -1.0
		while v <= F.STONE["d"] + 0.9:
			var fr := F.wave_front(w.from, s, clampf(v, 0.0, F.STONE["d"]))
			if w.meets:
				fr = minf(fr, F.STONE["w"] / 2.0) if from_left else maxf(fr, F.STONE["w"] / 2.0)
			# (its lip breaks along it, running from the back edge to the near one)
			var turn := clampi(int(s * 1.7 + 0.5 * sin(v * 0.8 + s * 2.0) - v * 0.03), 0, 2)
			var kind: int = turn * 4 + (1 if i % 8 == 4 else [0, 2, 3, 2][int(i / 3.0) % 4])
			var hi := form * lerpf(1.02, 0.78, clampf(v / F.STONE["d"], 0.0, 1.0)) * (0.94 + 0.1 * sin(s * 6.0 + v * 1.3))
			if v > F.STONE["d"]:
				hi *= 0.6
			var p := on(W(fr, v)).round()
			pic(c, "wave", kind, Transform2D(Vector2(1.0 if from_left else -1.0, 0), Vector2(0, hi), p))
			crest.append(p + Vector2(0, -[44.0, 56.0, 50.0][turn] * hi))
			v += 0.42
			i += 1
		# (its lip breaks white, along it: thick here, torn there; water flung on ahead of it)
		_xf(c, Transform2D.IDENTITY)
		for k in crest.size() - 1:
			for q in 5:
				var p := crest[k].lerp(crest[k + 1], q / 5.0)
				var w2 := h(k * 5 + q, floorf(s * 9.0))
				var soft := 0.5 + 0.5 * sin(k * 0.55 + s * 5.0) * sin(k * 0.23 - s * 2.0)
				if soft > 0.3:
					c.draw_rect(Rect2((p + Vector2(fwd * 2.0 * w2 - 2.0, w2 * 2.0)).round(), Vector2(3 + int(4.0 * soft * w2), 1 + int(soft * 1.9))), Color("#e8f3dc") if w2 > 0.4 else Color("#a8c7a4"))
				# (where the lip comes over)
				if soft > 0.5 and s > 0.5:
					c.draw_rect(Rect2((p + Vector2(fwd * (24.0 + 9.0 * w2), 20.0 + 5.0 * w2)).round(), Vector2(2 + q % 2, 2)), Color("#a8c7a4") if w2 > 0.5 else Color("#e8f3dc"))
				if w2 > 0.84:
					c.draw_rect(Rect2((p + Vector2(fwd * (16.0 + 34.0 * w2), -6.0 - 24.0 * h(k, q + 1.0))).round(), Vector2(1 + q % 2, 2)), Color("#e8f3dc")))
	_xf(c, Transform2D.IDENTITY)


## THE CRASH, where two waves meet: a pillar of water, its tongues torn off it.
static func pillar(g, S: Vector2, s: float) -> void:
	var c: CanvasItem = g.c
	var m := on(W(F.STONE["w"] / 2.0, F.CRASH["v"]))
	const WATER := ["#0c2429", "#143a38", "#21554a", "#3d7a5c", "#86ab78", "#e2ecc4"]
	_draw_from(c, at(S), func():
		_xf(c, Transform2D.IDENTITY)
		for i in 30:
			var a := (h(i, 1.0) - 0.5) * 2.0
			var late := 0.12 * absf(a) + 0.08 * h(i, 6.0)
			var q := s - late
			if q <= 0.0:
				continue
			var vz := (330.0 - 170.0 * absf(a)) * (0.7 + 0.5 * h(i, 2.0))
			var top := vz * q - 330.0 * q * q
			var foot := maxf(0.0, 400.0 * q * q - 60.0) if q > 0.38 else 0.0
			if top <= foot or top < 4.0:
				continue
			var x := m.x + a * (30.0 + 70.0 * q) + a * 16.0
			var y := m.y + (h(i, 3.0) - 0.5) * 16.0
			var w := (7.0 + 7.0 * h(i, 4.0)) * (1.0 - 0.4 * minf(1.0, q))
			var lean := a * 34.0 * q
			var n := int((top - foot) / 3.0)
			for k in n:
				var u := float(k) / maxi(1, n)
				var z := foot + (top - foot) * u
				var r := w * pow(1.0 - u, 0.6) * (0.75 + 0.5 * h(k, i))
				if u > 0.6 and h(k + i * 7, floorf(s * 14.0)) < (u - 0.6) * 1.4:
					continue
				var col := 5 if u > 0.86 else clampi(int(0.6 + h(k * 0.37 + i, 8.0) * 3.2 + u * 1.2), 0, 4)
				c.draw_rect(Rect2(roundf(x + lean * u * u - r), roundf(y - z), roundf(r * 2.0), 3), Color(WATER[col]))
				if col < 5:
					c.draw_rect(Rect2(roundf(x + lean * u * u - r), roundf(y - z), 2, 3), Color(WATER[5 if h(k, i + 2.0) > 0.4 else 4])))
	_xf(c, Transform2D.IDENTITY)


## THE SIEGE'S BOLTS are torn out of his own back: flung up by a shrug, gone out of the picture, down where the shadow says; and there they stand.
static func bolts(g, S: Vector2, f, kept: Array, now: float, over: bool) -> void:
	if G.is_empty():
		return
	var c: CanvasItem = g.c
	_draw_from(c, at(S), func():
		var i := 0
		for r in f.rains:
			i += 1
			var k: float = r.t / F.RAIN["warn"]
			var to := on(W(r.u, r.v))
			var kind := int(h(r.u, r.v) * 2.99)
			if not over:
				if k < 1.0:
					# (its shadow: a long thing coming down on its point)
					_xf(c, Transform2D.IDENTITY)
					var w := lerpf(26.0, 15.0, k)
					var pts := PackedVector2Array()
					for q in 18:
						var a := q / 18.0 * TAU
						pts.append(to + Vector2(cos(a) * w, sin(a) * w * 0.42) * (0.9 + 0.2 * h(q, r.u)))
					c.draw_colored_polygon(pts, Color(0.01, 0.015, 0.03, 0.18 + 0.42 * k))
					c.draw_line(to, to + Vector2(lerpf(46.0, 8.0, k), lerpf(-14.0, -3.0, k)), Color(0.01, 0.015, 0.03, 0.2 + 0.4 * k), 4.0)
					var rim := Color(1.0, 0.32, 0.42).lerp(Color(1.0, 0.82, 0.38), sm(0.6, 0.9, k))
					for q in 26:
						if h(q + floorf(float(G["t"]) * 9.0), r.u) > 0.5:
							var a := q / 26.0 * TAU
							c.draw_rect(Rect2((to + Vector2(cos(a), sin(a) * 0.5) * F.RAIN["r"] * TILE).round(), Vector2(2, 1)), Color(rim, 0.85))
				continue
			if k < 0.34:
				var b: Vector2 = on(Vector3(G["bx"], 0, 0)) + G["at"].get("back", Vector2(0, -180)) + Vector2((h(r.v, r.u) - 0.5) * 130.0, 10.0)
				var q := k / 0.34
				var p := b + Vector2((to.x - b.x) * 0.2 * q, -260.0 * q * (1.4 - 0.4 * q))
				pic(c, "bolt", kind, Transform2D(PI + (to.x - b.x) * 0.0012 + q * 2.0 * (1.0 if to.x > b.x else -1.0) * 0.3, p.round()))
			elif k > 0.74 and k < 1.0:
				var q := (k - 0.74) / 0.26
				pic(c, "bolt", kind, Transform2D(0.16, (to + Vector2(48.0, -330.0) * (1.0 - q)).round()))
		if over:
			for b in kept:
				var age: float = now - float(b["at"])
				var to := on(W(b["u"], b["v"]))
				var kind := int(h(b["u"], b["v"]) * 2.99)
				# (it stands, quivering; then falls to pieces and is gone)
				var q := 0.16 + 0.12 * sin(age * 46.0) * exp(-age * 7.0)
				var sink := sm(1.7, 2.3, age)
				pic(c, "bolt", kind, Transform2D(q + sink * 0.9, (to + Vector2(0, 3)).round()), 1.0 - sink)
				_xf(c, Transform2D.IDENTITY)
				if age < 0.6:
					for i2 in 16:
						var a := h(i2, b["u"]) * TAU
						var z := 90.0 * h(i2, 4.0) * age - 190.0 * age * age
						if z > 0.0 or age < 0.05:
							c.draw_rect(Rect2((to + Vector2(cos(a) * 60.0 * age, sin(a) * 30.0 * age - z)).round(), Vector2(2, 2)), Color(["#565069", "#a39cb0", "#73563f"][i2 % 3])))
	_xf(c, Transform2D.IDENTITY)


# --- HIS ENTRANCE (boss_cines/eye.gd): his first two tentacles heave up out of the water ---

## Tentacle `n` (0 left, 1 right), `s` seconds after it breaks the water: up, over its height, hung there streaming, back into its stand.
static func rearing(n: int, s: float) -> Array:
	var root := W(F.ROOTS[1][n], -F.ROOT_OUT)
	var side := -1.0 if n == 0 else 1.0
	var t: float = G["t"] if G.has("t") else 0.0
	var up := 1.0 - pow(1.0 - clampf(s / 0.75, 0.0, 1.0), 2.4)
	var rest := sm(1.45, 2.4, s)
	var out: Array = []
	var stand := _from_water(root.x, root.z - 22.0, side, 124.0, t)
	for i in N:
		var k := float(i) / (N - 1)
		var y := -26.0 + 236.0 * k - 60.0 * k * k * sm(0.5, 1.5, s)
		var p := Vector3(root.x + side * (22.0 * sin(k * 2.7) + 60.0 * k * k * sm(0.3, 1.3, s)) + sin(s * 3.1 - k * 4.0) * 9.0 * k, y - 290.0 * (1.0 - up), root.z - 22.0 + 26.0 * sin(k * 2.4))
		out.append(p.lerp(stand[i], rest))
	return out


## Both of them on the scene's own canvas, whose middle is the fight's HIS_PLACE.
static func draw_rearing(c: CanvasItem, s: float, hero: Vector2) -> void:
	ask()
	want(["rise", "stand"])
	if G.is_empty():
		G = {"t": 0.0, "small": 0.0, "squeeze": 0.0}
	_off = on(W(F.HIS_PLACE.x, F.HIS_PLACE.y)) * -1.0
	for n in 2:
		var side := -1.0 if n == 0 else 1.0
		var T := tube(3 + n, rearing(n, s), 21.0, 5.0, Vector3(-side * 0.55, -0.35, 0.75))
		T.merge({"arm": false, "id": 100 + n * 40, "open": sm(0.9, 1.5, s), "all": true, "shade": 0.3})
		_limb(c, T, hero)
	_tab_tex.update(_tab)
	_off = Vector2.ZERO
	_xf(c, Transform2D.IDENTITY)
	c.draw_set_transform(Vector2.ZERO)


# --- HIS END ---

## `s` seconds from the killing blow. His eye comes low over the stone, swollen; it bursts; the light runs out of him; his arms slide off the edge; he runs
## down into himself, the drowned drift out of him and sink, and the wreckage goes last.
static func death(g, S: Vector2, s: float, clock: float) -> void:
	var c: CanvasItem = g.c
	if G.is_empty():
		return
	G["end"] = s
	var dt := clampf(clock - float(G["clock"]), 0.0, 0.05)
	G["clock"] = clock
	G["t"] += dt
	G["lean_v"] += (-float(G["lean"]) * 34.0 - float(G["lean_v"]) * 5.0) * dt
	G["lean"] += float(G["lean_v"]) * dt
	G["tip_v"] += (-float(G["tip"]) * 260.0 - float(G["tip_v"]) * 13.0) * dt
	G["tip"] += float(G["tip_v"]) * dt
	tip = G["tip"]
	G["dark"] = move_toward(G["dark"], 0.0, dt)
	var hung: bool = G.get("f") != null and G["f"].last
	want(["droop" if hung else "last", "end"])
	var fk := s * 30.0
	var D: Dictionary = F.DEATH
	var O: Vector2 = G["O"]
	G["bx"] = lerpf(G["bx"], 0.0, 1.0 - exp(-dt * 1.4))
	var base := Vector3(G["bx"], 0, 0)
	var B: Array = ["droop" if hung else "last", int(float(G["t"]) * (15.0 + 20.0 * sm(0.0, 1.0, s))) % (32 if hung else 36)]
	var e0: float = float(D["burst"]) + 6.0
	if fk >= e0:
		B = ["end", int(clampf((fk - e0) / (float(D["gone"]) - e0), 0.0, 1.0) * 43.0)]
	G["squeeze"] = 0.0
	G["small"] = 1.0 - sm(D["burst"], D["melt"][0] + 20, fk)
	var t: float = G["t"]
	var shake := Vector2(sin(t * 61.0), sin(t * 47.0)) * 3.0 * sm(0.2, 1.1, s) * (1.0 - sm(D["burst"], D["burst"] + 24, fk))
	var lay := Transform2D(Vector2(1, 0), Vector2(-float(G["lean"]) * 0.32, 1.0), (on(base) + shake).round())
	G["at"] = {}
	var A: Dictionary = man["groups"][B[0]]["at"][int(B[1])]
	for n in A:
		G["at"][n] = lay * Vector2(A[n][0], A[n][1]) - on(base)
	var gone := sm(D["sink"][1] + 6, D["sink"][1] + 40, fk)
	var limbs: Array = []
	var hero := on(W(8.5, 6.0))
	for T in _slipping(base, fk, dt):
		_draw_from(c, O, func(): draw_tube(c, T, 1.0, 0, 6))
		limbs.append(T)
	_pic_from(c, O, B[0], int(B[1]), lay, 1.0 - gone)
	if gone < 0.3:
		_body_eyes(c, O, B, lay, hero)
	# (his tongue: low over the stone, the eye wide and swollen; burst, it falls slack across the edge and is drawn under)
	var r: Vector2 = G["at"].get("root", Vector2(0, -70))
	var root := base + Vector3(r.x, maxf(4.0, (10.0 - r.y) / C30), 20.0)
	var slack := sm(D["burst"], D["burst"] + 16, fk)
	var under := sm(D["melt"][0] - 8, D["melt"][0] + 52, fk)
	var to := Vector3(5.0, 150.0, 152.0) + Vector3(sin(t * 40.0), cos(t * 33.0), 0) * 3.0
	to = to.lerp(Vector3(26.0, 9.0, 176.0), slack) + Vector3(0, -40.0, -120.0) * under
	G["eye_v"] += ((to - G["eye"]) * 90.0 - G["eye_v"] * 13.0) * dt
	G["eye"] += G["eye_v"] * dt
	var e: Vector3 = G["eye"]
	if under < 0.98:
		var J: Array = []
		for i in 8:
			var k := i / 7.0
			var p := root.lerp(e, k)
			p.y += (50.0 * (1.0 - slack) + 12.0) * sin(k * PI)
			p.x += sin(t * (1.7 + 6.0 * (1.0 - slack)) - k * 5.0) * 10.0 * sin(k * PI)
			J.append(p)
		var T := tube(TONGUE, J, 19.0, 12.0, Vector3(0, -1, 0.4), 1, 0.0, 1.0 - slack, 0.8 * sm(D["burst"], D["melt"][1], fk))
		_draw_from(c, O, func():
			draw_shadow(c, T, 0.45 * (1.0 - under))
			_barbs(c, T)
			draw_tube(c, T)
			if fk < D["burst"]:
				_great(c, on(e), hero, 1.0)
				if fk > D["burst"] - 14:
					_xf(c, Transform2D.IDENTITY)
					c.draw_circle(on(e), 30.0 * (fk - D["burst"] + 14.0) / 14.0, Color(1.0, 0.9, 0.55, 0.5)))
	for T in limbs:
		_draw_from(c, O, func():
			draw_shadow(c, T, T["shade"])
			draw_tube(c, T, 1.0, 6))
	_tab_tex.update(_tab)
	# THE DROWNED drift out of his opened belly, turn over, and go down
	if held.has("men"):
		_draw_from(c, O, func():
			for i in 9:
				var q := (fk - float(D["melt"][0]) - i * 13.0) / 30.0
				if q < 0.0 or q > 4.2:
					continue
				var a := (0.25 + 0.75 * h(i, 1.0)) * (1.0 if i % 2 else -1.0)
				var p := on(Vector3(a * (74.0 + 62.0 * sm(0.0, 3.2, q)), 0, 46.0 + 30.0 * sm(0.0, 2.0, q) * h(i, 2.0))) + Vector2(0, 2.0 * sin(q * 2.0 + i))
				pic(c, "men", i % 8, Transform2D(a * 0.5 + 0.2 * sin(q + i), p.round()), sm(0.0, 0.5, q) * (1.0 - sm(2.6, 4.2, q))))
	_xf(c, Transform2D.IDENTITY)


## His arms as he dies: they hold; they let go; they slide off the stone and under.
static func _slipping(base: Vector3, fk: float, dt: float) -> Array:
	var D: Dictionary = F.DEATH
	var t: float = G["t"]
	var out: Array = []
	for i in 2:
		var side := -1.0 if i == 0 else 1.0
		var sh := _shoulder(base, side, null) - Vector3(0, 90.0 * sm(D["melt"][0], D["melt"][1], fk), 0)
		var ed := W(8.5 + side * 5.9, 0.0)
		var off := sm(D["tear"] + i * 14, D["melt"][0] + 40 + i * 14, fk)
		var dn := sm(D["melt"][0] + 10, D["melt"][1] + 10, fk)
		if dn > 0.98:
			continue
		var J: Array = [sh, sh + Vector3(side * 50.0, 24.0 - 60.0 * off, 18.0), sh + Vector3(side * 92.0, -8.0 - 60.0 * off, 46.0), Vector3(ed.x + side * 30.0, lerpf(66.0, 10.0, off), ed.z - 20.0), Vector3(ed.x + side * 12.0, lerpf(22.0, 6.0, off), ed.z - 2.0 - 30.0 * off),
			Vector3(ed.x - side * 4.0, 9.0, ed.z + 18.0 - 46.0 * off), Vector3(ed.x - side * 24.0, 8.0, ed.z + 34.0 - 60.0 * off), Vector3(ed.x - side * 44.0, 8.0, ed.z + 42.0 - 64.0 * off), Vector3(ed.x - side * 58.0, 9.0, ed.z + 40.0 - 60.0 * off)]
		for q in N:
			J[q] = (J[q] as Vector3) + Vector3(0, -150.0 * dn * dn, 0)
			if fk < D["tear"]:
				J[q] += Vector3(sin(t * 30.0 - q), absf(sin(t * 23.0 + q)) * 2.0, 0) * float(q) * 0.7
		var T := tube(SPARE + i, _led("grip%d" % i, J, dt, 0.9), 30.0, 6.0, Vector3(-side * 0.5, 0.2, 0.75), 0, 0.0, 0.0, 0.8 * sm(D["tear"], D["melt"][1], fk))
		T["shade"] = 0.35 * (1.0 - dn)
		out.append(T)
	return out
