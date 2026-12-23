## WHAT THE UNFINISHED (floor 6's boss) LAYS ON THE FLOOR AND SENDS ACROSS IT: perils.gd's marks of kind "a1" named "unfinished:"
## (marks.gd hands them here), stepped as its rules step them (game/act1_rules/unfinished.ts stepPeril) and drawn as
## render/act1_fx/unfinished.ts draws them, in the game's own pictures (films `uf_` of tools/godot_fx.ts: art/unfinished.ts
## hurledBlock, boulderRolling, stompCracks; art/boss_shots.ts drawBallCrash) and the game's warning marks (perils.gd _sweep_ring,
## _aim_line: art/boss_shots.ts drawSweepRing, art/mob_shots.ts drawAimLine; drawSkullShadow, here).
##   unfinished:stomp   its ring of warning round where its foot will come down, while its knee is up (its act's own).
##   unfinished:cracks  the terrace cracked out from under its foot, growing, then lying; fading at the last (1.5 s).
##   unfinished:block   the hurled block: its shadow where it will come down from when it is aimed (`c`: when it is let go;
##                      `a`, `b` where from), faint as it is held up, darker and wider as it falls; tumbling end over end along its
##                      arc; landing (`hit`), the floor cracked there; then lying as cover, a block of the floor (`d`: its tile,
##                      and 1), crumbling at the last.
##   unfinished:lane    a lane of the rockslide (`a`, `b` its start at the cliff's foot, `fx`, `fy` its way, `c` its length): marked
##                      on the floor, its dots running the way the boulder will roll; its boulder dropping in at `hit` and rolling
##                      down it (`d` how far), breaking at its end (`done` 2).
extends RefCounted

const Fair := preload("res://scripts/fair.gd")

const Iso := preload("res://scripts/iso.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const UFR := preload("res://scripts/act1/unfinished.gd")

## (art/new_mobs3.ts TILE3: a figure's own lengths to a tile)
const TILE3 := 39.191835884530846
## (render/act1_fx/unfinished.ts ROUND: how far round a boulder is rolled a tile; DROP_HIGH: how high it drops in from, game
## pixels; SHADOW_WIDE: the block's shadow as it lands, as wide as what it strikes, game pixels, half)
const ROUND := 2.0 * PI * 24.0 / TILE3
const DROP_HIGH := 40.0
const SHADOW_WIDE := 23.0
## (made again: his block's shadow as it comes down, as wide as what it strikes, game pixels, half)
const SHADOW_WIDE_2 := 30.0
## (art/unfinished.ts BLOCK_H[2], BLOCK_FLY_Z: the block's middle as it lies, and the height its flying pictures are hung from,
## in its own lengths; art/boss_shots.ts BALL_CRASH_FOR)
const BLOCK_Z := 23.0
const BLOCK_FLY_Z := 44.0
const CRASH_FOR := 1.4
## (art/palette.ts P.black)
const BLACK := Color("#07050a")
## MADE AGAIN (act1/unfinished.gd UF2; his word, 8 Dec 2026: “Redo means redo, not reuse”): what he throws, sends rolling and lays on
## the floor, his own pictures on a sheet of his own (tools/godot_bake_unfinished2_fx.py: assets/fx/uf2fx.png, uf2fx.json): his block,
## a slab of the cliff's stone, tumbling, lying, cracked through; his boulder, rough-cut, rolling; the terrace cracked under his foot and
## his fist, its fire cooling; the crash where his rocks come down. And his own warnings in place of the game's rings and lines: the
## stomp's cracks racing out, glowing, where it will land; his fist's shadow growing where it will fall; dust and pebbles running down
## a boulder's lane before it.
const FX2 := "res://assets/fx/uf2fx"
## (his boulder's round, his own lengths: 22; how far it rolls an eighth of a turn, tiles)
const ROUND2 := 2.0 * PI * 22.0 / TILE3
## (his chunks of the terrace hung from 20 of his lengths up in their pictures: tools/unfinished2_fx_pics.ts; the fall of a flung
## one, his lengths a second each second)
const CHUNK_Z := 20.0
const FLING_G := 1250.0
static var _fx2 = null
static var _tex2: Texture2D = null


static func fx2() -> Dictionary:
	if _fx2 == null:
		_fx2 = JSON.parse_string(FileAccess.get_file_as_string(FX2 + ".json")) if FileAccess.file_exists(FX2 + ".json") else {"pics": {}}
		_tex2 = load(FX2 + ".png") if ResourceLoader.exists(FX2 + ".png") else null
	return _fx2


## One of his own pictures drawn on the floor, its floor point at `at` (tiles), tinted `tint`.
static func _pic2(P, name: String, at: Vector2, tint := Color(1, 1, 1, 1)) -> void:
	var q = fx2()["pics"].get(name)
	if q == null or _tex2 == null or tint.a <= 0.0:
		return
	var o := Iso.to_screen(at.x, at.y)
	P.draw_texture_rect_region(_tex2, Rect2(o + Vector2(q[4], q[5]), Vector2(q[2], q[3])), Rect2(q[0], q[1], q[2], q[3]), tint)


## One of his own pictures standing among the figures for a mark (kept under `key`, gone with it): as perils.gd _film_set sets one.
static func _stand2(P, p: Dictionary, key: String, name: String, at: Vector2, depth: float, flip := false, high := 0.0, alpha := 1.0) -> void:
	var q = fx2()["pics"].get(name)
	if q == null or _tex2 == null or P.stands == null:
		_hide(p, key)
		return
	var s = p.get(key)
	if s == null or not is_instance_valid(s):
		s = P._film_sprite()
		p[key] = s
	var scr := Iso.to_screen(at.x, at.y)
	s.visible = true
	s.texture = _tex2
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.flip_h = flip
	s.modulate = Color(1, 1, 1, alpha)
	s.position = Vector2(scr.x, depth * 16.0)
	s.offset = Vector2(-(float(q[4]) + float(q[2])) if flip else float(q[4]), float(q[5]) + scr.y - depth * 16.0 - 2.0 * high)


## A shadow on the floor, his own (made again): dithered on the game's grain, `k` 0 faint and small to 1 dark and `wide` (half, game
## pixels) as wide as it gets.
static func _shadow2(P, at: Vector2, k: float, wide: float) -> void:
	var o := (Iso.to_screen(at.x, at.y) / 2.0).round() * 2.0
	var rx := (3.0 + (wide - 3.0) * k) * 2.0
	var ry := rx / 2.0
	var dark := 0.2 + 0.6 * k
	var y := -ry
	while y <= ry:
		var x := -rx
		while x <= rx:
			var d := Vector2(x / rx, y / ry).length()
			if d <= 1.0:
				var b := (int(x / 2.0) & 3) * 4 + (int(y / 2.0) & 3)
				if float((b * 7) % 16) / 16.0 < dark * (1.2 - d):
					P.draw_rect(Rect2(o + Vector2(x, y), Vector2(2, 2)), Color(BLACK, 0.55))
			x += 2.0
		y += 2.0


static func step(P, p: Dictionary, dt: float) -> bool:
	var hero = P.hero
	var h: Vector2 = hero.world
	var t: float = p["t"]
	var at := Vector2(p["x"], p["y"])
	var src = p.get("src")
	match str(p["a1"]):
		"unfinished:stomp":
			if src == null or not is_instance_valid(src) or src.dead or src.state != "act" or src.h2.act == null:
				return false
			var a: Dictionary = src.h2.acts()[src.h2.act["i"]]
			if UFR.move_of(a) != "stomp" or float(src.h2.act["t"]) >= float(a["hit"]):
				return false
		"unfinished:fist":
			if src == null or not is_instance_valid(src) or src.dead or src.state != "act" or src.h2.act == null:
				return false
			var a: Dictionary = src.h2.acts()[src.h2.act["i"]]
			if UFR.move_of(a) != "slam" or float(src.h2.act["t"]) >= float(a["hit"]):
				return false
		"unfinished:smash":
			if src == null or not is_instance_valid(src) or src.dead or src.state != "act" or src.h2.act == null:
				return false
			var a: Dictionary = src.h2.acts()[src.h2.act["i"]]
			if UFR.move_of(a) != "rockslide" or float(src.h2.act["t"]) >= float(UFR.uf()["slide"]["hits"][0]):
				return false
		"unfinished:fall":
			# (a rock off the cliff: it strikes as it lands, once)
			if int(p["done"]) == 0 and t >= float(p["hit"]):
				p["done"] = 1
				var F: Dictionary = UFR.UF_2["fall"]
				if h.distance_to(at) <= float(F["r"]) + A1.HERO_R * 0.5 and hero.alive and A1.open_to(hero):
					P._hurt(p, p["dmg"], at)
					A1.knock(hero, at, 0.8)
				hero.kick(3.0)
				P.sfx.play("slam", linear_to_db(0.45))
		"unfinished:block":
			var H: Dictionary = UFR.uf()["hurl"]
			if int(p["done"]) == 0 and t >= float(p["hit"]):
				# (it lands: what is under it is struck, and thrown off)
				p["done"] = 1
				var hd := h.distance_to(at)
				if hd <= float(H["r"]) + A1.HERO_R * 0.5 and hero.alive:
					P._hurt(p, p["dmg"], at)
					A1.knock(hero, at, 1.0)
					# (and he is thrown out from under it, as far as the floor lets him)
					var out := float(H["half"]) + A1.HERO_R + 0.15 - hd
					if out > 0.0 and hero._act != "lunge":
						var u: Vector2 = (h - at) / hd if hd > 0.01 else -hero.face
						hero._slide(u * out)
				hero.kick(4.0)
				P.sfx.play("slam", linear_to_db(0.8))
				# (as many as may lie: the oldest crumbles)
				var lying: Array = []
				for q in P.list:
					if q["kind"] == "a1" and q["a1"] == "unfinished:block" and int(q["done"]) != 0 and float(q["dur"]) - float(q["t"]) > float(H["crumble"]):
						lying.append(q)
				if lying.size() > int(H["blocks"]):
					var old: Dictionary = lying[0]
					for q in lying:
						if float(q["t"]) > float(old["t"]):
							old = q
					old["dur"] = float(old["t"]) + float(H["crumble"])
			var map = P.map
			# (lying, it is a block of the floor: once nobody stands where it lies)
			if int(p["done"]) != 0 and int(p["d"]) == 0 and float(p["dur"]) - t > float(H["crumble"]):
				var tx := floori(at.x)
				var ty := floori(at.y)
				if map.walkable(tx, ty) and not _near(h, tx, ty, A1.HERO_R) and not _crowded(src, P, tx, ty):
					map.walk[ty * map.w + tx] = 0
					p["d"] = ty * map.w + tx + 1
			# (crumbling, it is floor again)
			if int(p["d"]) != 0 and float(p["dur"]) - t <= float(H["crumble"]):
				gone(P, p)
		"unfinished:lane":
			var S: Dictionary = UFR.uf()["slide"]
			# (the boulder comes down off the cliff, then rolls: harming the hero once if it meets him; breaking where the floor ends,
			# on a wall or on a hurled block)
			if t >= float(p["hit"]) + float(S["drop"]) and int(p["done"]) != 2:
				var map = P.map
				var f := Vector2(p["fx"], p["fy"])
				var was: float = p["d"]
				var roll := minf(dt, t - float(p["hit"]) - float(S["drop"])) * float(S["speed"])
				var steps := maxi(1, ceili(roll / 0.2))
				for s in range(1, steps + 1):
					var d := was + roll * s / steps
					var q := Vector2(p["a"], p["b"]) + f * d
					var ahead := q + f * float(S["r"]) * 0.5
					var blocked: bool = d >= float(p["c"]) or not map.walkable(floori(ahead.x), floori(ahead.y)) or _on_block(P, q, float(S["r"]) + float(UFR.uf()["hurl"]["half"]))
					p["x"] = q.x
					p["y"] = q.y
					p["d"] = d
					if blocked:
						p["done"] = 2
						p["hit"] = t
						p["dur"] = t + float(S["burst"])
						P.sfx.play("slam", linear_to_db(0.3))
						hero.kick(1.0)
						break
					if int(p["done"]) == 0 and h.distance_to(q) <= float(S["r"]) + A1.HERO_R * 0.6 and A1.open_to(hero):
						p["done"] = 1
						P._hurt(p, p["dmg"], q)
						A1.knock(hero, q + Vector2(-f.y, f.x) * 0.01, 1.0)
						# (MADE AGAIN: a whole line comes down; one boulder of a wave strikes him, not two side by side)
						if p.has("w"):
							for o in P.list:
								if o["kind"] == "a1" and o["a1"] == "unfinished:lane" and o.get("w") == p["w"] and int(o["done"]) == 0:
									o["done"] = 1
	return float(p["t"]) < float(p["dur"])


## Whether a body `r` round at `w` is over tile (tx, ty) (stepPeril `near`).
static func _near(w: Vector2, tx: int, ty: int, r: float) -> bool:
	return absf(w.x - (tx + 0.5)) < 0.5 + r and absf(w.y - (ty + 0.5)) < 0.5 + r


static func _crowded(src, P, tx: int, ty: int) -> bool:
	var mgr = src.mgr if src != null and is_instance_valid(src) else null
	if mgr == null:
		return false
	for o in mgr.list:
		if is_instance_valid(o) and not o.dead and _near(o.world, tx, ty, minf(o.r, 0.42)):
			return true
	return false


## Whether a hurled block lies within `r` of `q`.
static func _on_block(P, q: Vector2, r: float) -> bool:
	for o in P.list:
		if o["kind"] == "a1" and o["a1"] == "unfinished:block" and int(o["done"]) != 0 and Vector2(o["x"], o["y"]).distance_to(q) < r:
			return true
	return false


## A block lying no more: its tile floor again (it crumbles; or the hero has fallen and what was sent out is gone: perils.gd clear).
static func gone(P, p: Dictionary) -> void:
	if str(p.get("a1", "")) == "unfinished:block" and int(p.get("d", 0)) != 0:
		P.map.walk[int(p["d"]) - 1] = 1
		p["d"] = 0


# --- among the figures ---

static func stands(P, p: Dictionary) -> void:
	var t: float = p["t"]
	if UFR.UF2:
		_stands2(P, p, t)
		return
	match str(p["a1"]):
		"unfinished:block":
			if not P.has_film("uf_block"):
				return
			if int(p["done"]) == 0:
				# (flying from its hands to where it comes down, tumbling end over end: its frames an eighth of a turn each)
				if t < float(p["c"]):
					_hide(p, "fx_stand")
					return
				var k := A1.clamp01((t - float(p["c"])) / maxf(0.01, float(p["hit"]) - float(p["c"])))
				var from := Vector3(float(p["a"]) * TILE3, float(p["b"]) * TILE3, float(UFR.uf()["hurl"]["from"][2]) * TILE3)
				var to := Vector3(float(p["x"]) * TILE3, float(p["y"]) * TILE3, BLOCK_Z)
				var q := from.lerp(to, k)
				q.z += 70.0 * sin(PI * k)
				var w := Vector2(q.x, q.y) / TILE3
				P._film_one(p, "fx_stand", P._still("uf_block", "stand", floori((t - float(p["c"])) * 12.0) % 4), w, w.x + w.y, false, (q.z - BLOCK_FLY_Z) / 2.0)
			elif float(p["dur"]) - t > float(UFR.uf()["hurl"]["crumble"]) * 0.5:
				# (lying where it fell: cover)
				P._film_one(p, "fx_stand", P._still("uf_block", "stand", 4), Vector2(p["x"], p["y"]), float(p["x"]) + float(p["y"]))
			else:
				_hide(p, "fx_stand")
		"unfinished:lane":
			if t < float(p["hit"]) or int(p["done"]) == 2 or not P.has_film("uf_boulder"):
				_hide(p, "fx_stand")
				return
			# (the boulder dropping off the cliff's foot, then rolling down its lane: painted rolling along the floor's y; along its x,
			# turned over)
			var u := A1.clamp01((t - float(p["hit"])) / float(UFR.uf()["slide"]["drop"]))
			var i := floori(float(p["d"]) / ROUND * 8.0) % 8
			P._film_one(p, "fx_stand", P._still("uf_boulder", "stand", i), Vector2(p["x"], p["y"]), float(p["x"]) + float(p["y"]), float(p["fx"]) > 0.5, DROP_HIGH * (1.0 - u) * (1.0 - u))


## (MADE AGAIN) His block tumbling through the air and lying, then cracked through as it crumbles; his boulder dropping in and rolling.
static func _stands2(P, p: Dictionary, t: float) -> void:
	var H: Dictionary = UFR.uf()["hurl"]
	match str(p["a1"]):
		"unfinished:quake":
			# CHUNKS OF THE TERRACE flung high out of the crater, tumbling; down, a bounce, lying, gone
			var R: float = UFR.UF_2["quake"]["reach"][p["size"]] if UFR.UF_2["quake"].has("reach") else 2.5
			var sd: int = int(p.get("seed", 0))
			for i in int(p["n"]):
				var key := "fx_c%d" % i
				var hz := fmod(sin(float(sd + i) * 12.9898) * 43758.5453, 1.0)
				hz = absf(hz)
				var an := (float(i) + hz * 0.8) / float(p["n"]) * TAU
				var vz := 380.0 + 300.0 * fmod(hz * 7.31, 1.0)
				var fly := 2.0 * vz / FLING_G
				var far := R * (0.45 + 0.55 * fmod(hz * 3.17, 1.0))
				var big := fmod(hz * 5.71, 1.0) < 0.55
				var tt := t
				var z := 0.0
				var d := far
				if tt < fly:
					z = vz * tt - 0.5 * FLING_G * tt * tt
					d = far * tt / fly
				elif tt < fly * 1.3:
					# (one bounce, low)
					var b := tt - fly
					var vb := vz * 0.22
					z = maxf(0.0, vb * b - 0.5 * FLING_G * b * b)
					d = far * (1.0 + 0.12 * b / (fly * 0.3))
				else:
					d = far * 1.12
				if tt > fly + 2.2:
					_hide(p, key)
					continue
				var w := Vector2(p["x"], p["y"]) + Vector2(cos(an), sin(an)) * d
				var spin := floori(tt * 16.0 + float(i) * 3.0) % 8 if tt < fly * 1.3 else i % 8
				var fade := 1.0 - A1.clamp01((tt - fly - 1.6) / 0.6)
				_stand2(P, p, key, ("chunk%d" if big else "bit%d") % spin, w, w.x + w.y, false, z / 2.0 - CHUNK_Z * 0.3, fade)
		"unfinished:fall":
			# A ROCK OFF THE CLIFF: dropping out of the sky the last moment before it lands, shattering as it does
			var F: Dictionary = UFR.UF_2["fall"]
			var hit: float = p["hit"]
			if t < hit - float(F["drop"]) or t >= hit:
				_hide(p, "fx_stand")
				return
			var u := A1.clamp01((t - (hit - float(F["drop"]))) / float(F["drop"]))
			var at := Vector2(p["x"], p["y"])
			_stand2(P, p, "fx_stand", "boulder%d" % (int(p.get("seed", 0)) % 8), at, at.x + at.y, false, float(F["sky"]) * (1.0 - u * u))
		"unfinished:block":
			if int(p["done"]) == 0:
				if t < float(p["c"]):
					_hide(p, "fx_stand")
					return
				var k := A1.clamp01((t - float(p["c"])) / maxf(0.01, float(p["hit"]) - float(p["c"])))
				var from := Vector3(float(p["a"]) * TILE3, float(p["b"]) * TILE3, float(H["from"][2]) * TILE3)
				var to := Vector3(float(p["x"]) * TILE3, float(p["y"]) * TILE3, BLOCK_Z)
				var q := from.lerp(to, k)
				q.z += 80.0 * sin(PI * k)
				var w := Vector2(q.x, q.y) / TILE3
				_stand2(P, p, "fx_stand", "block_fly%d" % (floori((t - float(p["c"])) * 14.0) % 8), w, w.x + w.y, false, (q.z - BLOCK_FLY_Z) / 2.0)
			else:
				var left: float = float(p["dur"]) - t
				_stand2(P, p, "fx_stand", "block_split" if left <= float(H["crumble"]) * 1.6 else "block_lie", Vector2(p["x"], p["y"]), float(p["x"]) + float(p["y"]))
				if left <= float(H["crumble"]) * 0.4:
					_hide(p, "fx_stand")
		"unfinished:lane":
			if t < float(p["hit"]) or int(p["done"]) == 2:
				_hide(p, "fx_stand")
				return
			var u := A1.clamp01((t - float(p["hit"])) / float(UFR.uf()["slide"]["drop"]))
			var i := floori(float(p["d"]) / ROUND2 * 8.0) % 8
			_stand2(P, p, "fx_stand", "boulder%d" % i, Vector2(p["x"], p["y"]), float(p["x"]) + float(p["y"]), float(p["fx"]) > 0.5, DROP_HIGH * (1.0 - u) * (1.0 - u))


static func _hide(p: Dictionary, key: String) -> void:
	var s = p.get(key)
	if s != null and is_instance_valid(s):
		s.visible = false


# --- on the floor (in perils.gd _draw) ---

static func draw(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var at := Vector2(p["x"], p["y"])
	var src = p.get("src")
	if UFR.UF2:
		_draw2(P, p, t, at, src)
		return
	match str(p["a1"]):
		"unfinished:stomp":
			# THE STOMP'S WARNING: a ring round where its foot will come down, as far as it strikes, brightening as it holds its knee up
			if src == null or not is_instance_valid(src) or src.h2.act == null:
				return
			var a: Dictionary = src.h2.acts()[src.h2.act["i"]]
			var S: Dictionary = UFR.uf()["stomp"]
			var T: float = src.h2.act["t"]
			var o := A1.beside(src.world, src.face, src.h2.act["hand"], S["at"][0], S["at"][1])
			var from := float(S["warnFrom"]) - (Fair.STOMP_SOONER if Fair.FAIR_FLOORS else 0.0)
			P._sweep_ring(o.x, o.y, S["r"], A1.clamp01((T - from) / (float(a["hit"]) - from - 0.05)), P._clock)
		"unfinished:fist":
			# (MADE AGAIN: where his fist will come down, a ring brightening as it is wound up over his head)
			if src == null or not is_instance_valid(src) or src.h2.act == null:
				return
			var a: Dictionary = src.h2.acts()[src.h2.act["i"]]
			var S: Dictionary = UFR.uf()["slam"]
			var T: float = src.h2.act["t"]
			var o := A1.beside(src.world, src.face, src.h2.act["hand"], S["fist"][0], S["fist"][1])
			P._sweep_ring(o.x, o.y, S["r"], A1.clamp01((T - float(S.get("warnFrom", 0.4))) / (float(a["hit"]) - float(S.get("warnFrom", 0.4)) - 0.05)), P._clock)
		"unfinished:cracks":
			# (the terrace cracked out from under its foot, growing, then lying; fading at the last)
			if P.has_film("uf_cracks"):
				_pic(P, P, "uf_cracks", "floor", mini(3, floori(t / 0.06)), at, A1.clamp01((float(p["dur"]) - t) / 1.5))
		"unfinished:block":
			if int(p["done"]) == 0:
				# (its shadow where it will come down: faint as it is held up, darker and wider as it falls)
				var c: float = p["c"]
				var k := 0.12 * A1.clamp01(t / 0.3) if t < c else 0.12 + 0.88 * A1.clamp01((t - c) / maxf(0.01, float(p["hit"]) - c))
				_shadow(P, at, 1.0 - k, 1.0, SHADOW_WIDE)
			elif t - float(p["hit"]) < CRASH_FOR:
				_crash(P, at, t - float(p["hit"]))
			if int(p["done"]) != 0 and float(p["dur"]) - t <= float(UFR.uf()["hurl"]["crumble"]):
				_crash(P, at, 0.3 + float(UFR.uf()["hurl"]["crumble"]) - (float(p["dur"]) - t))
		"unfinished:lane":
			# (the lane marked on the floor, the way the boulder will roll, till it has gone by; then where it broke)
			if int(p["done"]) != 2:
				var s := Vector2(p["a"], p["b"])
				P._aim_line(s, s + Vector2(p["fx"], p["fy"]) * float(p["c"]), A1.clamp01(t / 0.35), P._clock)
			else:
				_crash(P, at, 0.2 + (t - float(p["hit"])))


## (MADE AGAIN) His warnings and what he leaves on the floor.
static func _draw2(P, p: Dictionary, t: float, at: Vector2, src) -> void:
	var U: Dictionary = UFR.uf()
	match str(p["a1"]):
		"unfinished:stomp", "unfinished:fist":
			# HIS WARNINGS: where his foot will come down, the cracks racing out from it, glowing pink, brighter as his knee rises; where
			# his fist will fall, its shadow growing darker and wider, and the small cracks under it waking
			if src == null or not is_instance_valid(src) or src.h2.act == null:
				return
			var a: Dictionary = src.h2.acts()[src.h2.act["i"]]
			var T: float = src.h2.act["t"]
			var stomp: bool = p["a1"] == "unfinished:stomp"
			var S: Dictionary = U["stomp"] if stomp else U["slam"]
			var pt: Array = S["at"] if stomp else S["fist"]
			var o := A1.beside(src.world, src.face, src.h2.act["hand"], pt[0], pt[1])
			var from := float(S.get("warnFrom", 0.4))
			# (FAIR FLOORS: the stomp told sooner: fair.gd)
			if stomp and Fair.FAIR_FLOORS:
				from -= Fair.STOMP_SOONER
			var k := A1.clamp01((T - from) / (float(a["hit"]) - from - 0.05))
			if k <= 0.0:
				return
			var pulse := 0.85 + 0.15 * sin(P._clock * 18.0)
			if not stomp:
				_shadow2(P, o, k, 30.0)
			_pic2(P, ("warn_stomp_%d" if stomp else "warn_slam_%d") % mini(3, floori(k * 4.5)), o, Color(1, 1, 1, (0.35 + 0.55 * k) * pulse))
		"unfinished:smash":
			# (where his clasped fists will come down: the cracks racing out, glowing, as they are swung up over his head)
			if src == null or not is_instance_valid(src) or src.h2.act == null:
				return
			var S: Dictionary = U["slide"]
			var T: float = src.h2.act["t"]
			var o := A1.beside(src.world, src.face, src.h2.act["hand"], S["fist"][0], S["fist"][1])
			var k := A1.clamp01((T - 0.9) / (float(S["hits"][0]) - 0.95))
			if k <= 0.0:
				return
			_shadow2(P, o, k, 34.0)
			_pic2(P, "warn_fist_%d" % mini(3, floori(k * 4.5)), o, Color(1, 1, 1, (0.35 + 0.55 * k) * (0.85 + 0.15 * sin(P._clock * 18.0))))
		"unfinished:quake":
			# THE CRATER, burst open in a flash, its fire cooling, lying, fading at the last; THE QUAKE rolling out over the first half second
			var sz: String = p["size"]
			var n := mini(3, floori(t / 0.04)) if t < 0.16 else mini(7, 4 + floori((t - 0.16) / 0.6))
			_pic2(P, "crater_%s_%d" % [sz, n], at, Color(1, 1, 1, A1.clamp01((float(p["dur"]) - t) / 1.5)))
			if t < 0.5:
				_pic2(P, "quake_%s_%d" % [sz, mini(7, floori(t * 16.0))], at)
		"unfinished:fall":
			# ITS SHADOW where it will land, darker and wider as it comes; its crash as it does
			if t < 0.0:
				return
			var hit: float = p["hit"]
			if t < hit:
				_shadow2(P, at, A1.clamp01(t / hit), 28.0)
			else:
				_crash2(P, at, t - hit)
		"unfinished:cracks":
			# THE TERRACE CRACKED under his foot or his fist: opening, its fire cooling, lying; fading at the last (1.5 s)
			var big: bool = not p.get("small", false)
			var n := mini(3, floori(t / 0.06)) if t < 0.24 else mini(7, 4 + floori((t - 0.24) / 0.5))
			_pic2(P, ("cracks_%d" if big else "cracks_s_%d") % n, at, Color(1, 1, 1, A1.clamp01((float(p["dur"]) - t) / 1.5)))
		"unfinished:block":
			if int(p["done"]) == 0:
				# (where it will come down: its shadow, faint as it is held up, darker and wider as it falls)
				var c: float = p["c"]
				var k := 0.12 * A1.clamp01(t / 0.3) if t < c else 0.12 + 0.88 * A1.clamp01((t - c) / maxf(0.01, float(p["hit"]) - c))
				_shadow2(P, at, k, SHADOW_WIDE_2)
			elif t - float(p["hit"]) < CRASH_FOR:
				_crash2(P, at, t - float(p["hit"]))
		"unfinished:lane":
			# THE BOULDER'S LANE, before it: dust and pebbles running down it from the cliff's foot, more of the lane stirring as it comes
			if int(p["done"]) != 2:
				var s := Vector2(p["a"], p["b"])
				var f := Vector2(p["fx"], p["fy"])
				var long: float = p["c"]
				var come := A1.clamp01(t / maxf(0.2, float(p["hit"])))
				var gone: float = float(p["d"]) if t >= float(p["hit"]) else -1.0
				var n := floori(long / 0.55)
				var odd := absi(int(p.get("k", 0))) % 2 == 1
				for j in n:
					var d0 := float(j) * 0.55
					if d0 > long * (0.15 + 0.85 * come) or d0 < gone:
						continue
					var h0 := fmod(float(j) * 0.618, 1.0)
					var d := d0 + fmod(t * 2.6 + h0, 0.55)
					var w := s + f * d + Vector2(-f.y, f.x) * (h0 - 0.5) * 0.5
					var sc := Iso.to_screen(w.x, w.y)
					var hop := absf(sin((t * 7.0 + h0 * 6.0))) * 6.0
					var c := ((sc / 2.0).round() * 2.0)
					# (a puff of the cliff's dust, low: on every other lane, every other step, so that a whole line is not too much to draw)
					if not odd and j % 2 == 0:
						var pr := 3.0 + 3.0 * h0 + 2.0 * come
						var yy := -pr
						while yy <= pr:
							var xx := -pr * 1.6
							while xx <= pr * 1.6:
								if Vector2(xx / 1.6, yy).length() <= pr and (int(xx / 2.0 + yy / 2.0) & 1) == 0:
									P.draw_rect(Rect2(c + Vector2(xx, yy - 2.0), Vector2(2, 2)), Color("#bcb4c4", 0.55 * (0.4 + 0.6 * come)))
								xx += 2.0
							yy += 2.0
					# (a pebble hopping down it)
					P.draw_rect(Rect2(c + Vector2(0, -4.0 - hop), Vector2(4, 4)), Color("#4a4356"))
					P.draw_rect(Rect2(c + Vector2(0, -4.0 - hop), Vector2(2, 2)), Color("#a39bae"))
			else:
				_crash2(P, at, 0.2 + (t - float(p["hit"])))


## (MADE AGAIN) Where his block comes down, or a boulder breaks: his crash, `t` seconds after.
static func _crash2(P, at: Vector2, t: float) -> void:
	if t < 0.0 or t >= CRASH_FOR:
		return
	_pic2(P, "crash_%d" % mini(20, floori(t * 15.0)), at)


static func air(_P, _c: CanvasItem, _p: Dictionary) -> void:
	pass


static func spots(_P, _p: Dictionary) -> void:
	pass


## A picture of a film's layer drawn with its floor point at `at` (tiles) on `c`, as faded as `alpha`.
static func _pic(P, c: CanvasItem, name: String, layer: String, i: int, at: Vector2, alpha := 1.0) -> void:
	var L: Array = P._fx["films"][name]["layers"].get(layer, [])
	if i < 0 or i >= L.size() or int(L[i]) < 0 or alpha <= 0.0:
		return
	var q: Array = P._fx["pics"][int(L[i])]
	var o := Iso.to_screen(at.x, at.y)
	c.draw_texture_rect_region(P._sheet(int(q[0])), Rect2(o + Vector2(q[5], q[6]), Vector2(q[3], q[4])), Rect2(q[1], q[2], q[3], q[4]), Color(1, 1, 1, alpha))


## WHERE THE BLOCK COMES DOWN, AND WHERE A BOULDER BREAKS (art/boss_shots.ts drawBallCrash, the game's own film), `t` seconds after.
static func _crash(P, at: Vector2, t: float) -> void:
	if t < 0.0 or t >= CRASH_FOR or not P.has_film("uf_crash"):
		return
	P._film_floor("uf_crash", t, at)


## (art/mob_shots.ts drawSkullShadow) A shadow on the floor at `at` under something `z` of `top` up, wider as it comes down (its half
## width `widest` game pixels as it lands).
static func _shadow(P, at: Vector2, z: float, top: float, widest: float) -> void:
	var near := 1.0 - A1.clamp01(z / maxf(1e-6, top))
	var rx := 3.0 + (widest - 3.0) * near
	var o := (Iso.to_screen(at.x, at.y) / 2.0).round() * 2.0
	var pts := PackedVector2Array()
	for i in 32:
		var ang := float(i) / 32.0 * TAU
		pts.append(o + Vector2(cos(ang) * rx, sin(ang) * rx / 2.0) * 2.0)
	P.draw_colored_polygon(pts, Color(BLACK, 0.25 + 0.5 * near))
