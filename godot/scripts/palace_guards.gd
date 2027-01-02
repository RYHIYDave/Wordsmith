## THE PALACE'S SOLDIERS ANEW (floors 16 to 19): the Palace Guard in his four looks, the Footman, the Queen's Guard, the Crossbowman and the
## King's Knight painted again (src/art/palace_soldiers*.ts; baked by tools/godot_bake_palace_guards.ts into assets/palace_guards). Behind
## PALACE_GUARDS_ANEW (`--palaceguards=1`), OFF; with it off nothing here is reached.
##   What they ARE is untouched: life, pace, reach, harm, sounds, their blows' moments. A figure here has every list the old one has, as long
##   as it was, and keeps the old one's NAME. (As the palace's small ones: palace_small.gd, whose way this follows.)
##   NEW TO SEE: `doze`, not yet woken; `wake`; `fly`, for one struck down as it is thrown, and for one in three of the rest (never the Knight);
##   held by a great blow, bent under it. DEALT OUT by its number: which of three lists of colours its clothes are in. THE FALLEN: a tone darker
##   and colder, then two.
##   WHAT FLIES LOOSE OF THEM and what they leave is painted with them (`stands`, `draw`, `air`, asked first by act3/marks16 to 19.gd): the partisan
##   and the javelin thrown and stuck, the tray, the fire off the lights, the splinters of glass, the bolt, the broken floor, the banner.
##   The Knight, seen from eight sides, is taken in a move at a time (baked_figure.gd `lazy`).
extends RefCounted

static var PALACE_GUARDS_ANEW: bool = preload("res://scripts/late_flags.gd").of("palace_guards", "PALACE_GUARDS_ANEW", false)
const Ink := preload("res://scripts/dunefolk/ink.gd")
const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/palace_guards"
## (the game's figure -> whom it is painted as)
const WHO := {"pguard": "partisan", "pguard_1": "sworder", "pguard_2": "drawn", "pguard_3": "bare", "footman": "footman", "qguard": "mirror", "xbow": "bowman", "kknight": "knight", "kknight_1": "knightless"}
const KINDS := ["pguard", "footman", "qguard", "xbow", "kknight"]
const LAIN := [0.2, 0.7]
const WAKES := 13.0 / 30.0
static var _info = null
static var _things = null


## A lasting number of its own (0 to n - 1).
static func lot(m, n: int, salt := 0) -> int:
	return absi(hash(int(m.id) * 7919 + salt * 104729)) % n


static func info() -> Dictionary:
	if _info == null:
		_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	return _info


## One just made (monster.gd setup), or one whose look has changed (the guard's weapon thrown, the knight's banner planted): the new pictures.
static func dress(m) -> void:
	if m.art == null or m.mgr == null or m.art.has_meta("guards") or not str(m.kind) in KINDS or preload("res://scripts/hold_list.gd").held(str(m.kind)) or not WHO.has(str(m.art.name)):
		return
	var key: String = "guard_" + str(WHO[str(m.art.name)])
	if not m.mgr._figures.has(key):
		var fig = m.art.get_script().new(DIR, key, info(), false, true)
		fig.name = m.art.name
		fig.set_meta("guards", key)
		m.mgr._figures[key] = fig
	m.art = m.mgr._figures[key]
	if m.guards.is_empty():
		m.guards = {"key": key, "c": lot(m, int(info()[key]["colours"]), 2), "slept": m.state == "sleep", "woke": -1.0, "thrown": 0.0, "die": ""}
	m.guards["key"] = key


## What is shown of it now, in place of the list its rules set (`own`: what those of its own say already).
static func shown(m, own: Dictionary) -> Dictionary:
	if PALACE_GUARDS_ANEW:
		dress(m)
	if not m.art.has_meta("guards"):
		m._sprite.material = null
		return own
	var d: Dictionary = m.guards
	var colours := "%s-c%d" % [d["key"], d["c"]]
	var t: float = m._anim_t
	var out := own
	if m.dead:
		if d["die"] == "":
			d["die"] = "fly" if m.art.has("fly") and (float(d["thrown"]) > 0.0 or (m.kind != "kknight" and lot(m, 3, 9) == 0)) else "die"
		if m._list == "die":
			out = {"list": d["die"], "i": int(t * m.art.fps(d["die"]))}
			var lain: float = t - m.art.length(d["die"])
			colours += "-d2" if lain > LAIN[1] else ("-d1" if lain > LAIN[0] else "")
	else:
		# (struck down within a moment of being thrown is struck down thrown)
		d["thrown"] = 0.4 if not m.thrown.is_empty() else maxf(0.0, float(d["thrown"]) - m.get_process_delta_time())
		if own.is_empty() and m.frozen_t <= 0.0:
			out = _alive(m, d, t)
	ink(m._sprite, colours)
	return out


static func _alive(m, d: Dictionary, t: float) -> Dictionary:
	var art = m.art
	if m.stun_t > 0.0 or m.stagger_t > 0.0 or not m.thrown.is_empty():
		return {"list": "reel", "i": 2 if not m.thrown.is_empty() else 5}
	if m.state == "sleep":
		d["slept"] = true
		return {"list": "doze", "i": int(t * art.fps("doze")) % art.count(0, "doze")}
	if d["slept"]:
		d["slept"] = false
		d["woke"] = 0.0
	if float(d["woke"]) >= 0.0:
		var since: float = d["woke"]
		d["woke"] = since + m.get_process_delta_time()
		if since >= WAKES or not m._list in ["idle", "walk"]:
			d["woke"] = -1.0
		else:
			return {"list": "wake", "i": int(since * 30.0)}
	return {}


## Its list of colours on its sprite. (One tinted by a word, or cut off by a block before it, has a copy of its own: put right here.)
static func ink(S: Sprite2D, colours: String) -> void:
	var M = S.material
	if M == null or not M.has_meta("figure") or M.get_meta("figure") != colours:
		S.material = Ink.ink(DIR, colours)
	elif M.has_meta("cut"):
		M.set_shader_parameter("tint", Color(0, 0, 0, 0))
	elif M != Ink.ink(DIR, colours):
		S.material = Ink.ink(DIR, colours)


# ---------------------------------------------------------------------------------------------------------------- WHAT FLIES LOOSE
const QG := preload("res://scripts/act3/qguard.gd")
const KN := preload("res://scripts/act3/kknight.gd")
const XB := preload("res://scripts/act3/xbow.gd")
const JAV := preload("res://scripts/act3/pguard.gd").JAV
## (art/palace_soldiers.ts PITCH: how steeply the shaft goes in each of its pictures, degrees up)
const PITCH := [24.0, 14.0, 4.0, -8.0, -20.0, -34.0, -50.0]


static func things():
	if _things == null:
		_things = preload("res://scripts/baked_figure.gd").new(DIR, "guard_things", info())
	return _things


## Picture `i` of a thing, from its side `side`, with its floor point at `at`, `high` picture dots over it; kept with the mark under `key`.
static func _put(P, p: Dictionary, key: String, list: String, side: int, i: int, at: Vector2, high := 0.0, depth := 0.0) -> void:
	if P.stands == null:
		return
	var s = p.get(key)
	if s == null or not is_instance_valid(s):
		s = P._film_sprite()
		s.material = Ink.ink(DIR, "guard_things-c0")
		p[key] = s
	var T = things()
	var L: PackedInt32Array = T._lists[side][T._names[list]]
	var f: Array = T._frames[L[clampi(i, 0, L.size() - 1)]]
	var a: Dictionary = T._parts[int(f[5])]
	var scr: Vector2 = Iso.to_screen(at.x, at.y)
	var d := (at.x + at.y + depth) * 16.0
	s.visible = true
	s.texture = T._sheet(int(f[0]))
	s.region_rect = Rect2(f[1], f[2], f[3], f[4])
	s.position = Vector2(scr.x, d)
	s.offset = Vector2(-float(a["ax"]) * 2.0, -float(a["ay"]) * 2.0 + scr.y - d - high)


static func _hide(p: Dictionary, key: String) -> void:
	var s = p.get(key)
	if s != null and is_instance_valid(s):
		s.visible = false


## (of the four: 0 front, 1 back, 2 the front facing left, 3 the back facing left; of the eight, by turns of the picture)
static func _four(f: Vector2) -> int:
	return (1 if f.x + f.y < -0.2 else 0) + (2 if f.x - f.y < 0.0 else 0)


static func _eight(f: Vector2) -> int:
	return posmod(roundi((45.0 - rad_to_deg(f.angle())) / 45.0), 8)


## Among the figures. True: this was one of theirs, and is drawn.
static func stands(P, p: Dictionary) -> bool:
	if preload("res://scripts/hold_list.gd").held(str(p["a1"]).get_slice(":", 0)):
		return false
	var t: float = p["t"]
	var at := Vector2(p["x"], p["y"])
	match str(p["a1"]):
		"pguard:jav":
			var f := Vector2(p["fx"], p["fy"])
			var pike: bool = int(p["b"]) == 0
			var hit: float = p["hit"]
			if t < hit:
				# (from his hand, over, and down on its point: so high that its end is in the ground as it lands)
				var k := clampf(t / hit, 0.0, 1.0)
				var c: float = p["c"]
				var x := at - f * (c - lerpf(0.9, c - 0.35, k))
				var h0 := 58.0
				var up := 6.0 + 3.0 * c
				var high := h0 * (1.0 - k) + 4.0 * up * k * (1.0 - k) + 22.0 * k
				var way := rad_to_deg(atan2((-h0 + 22.0 + 4.0 * up * (1.0 - 2.0 * k)) / 39.2, maxf(1.0, c - 1.2)))
				var best := 0
				for i in PITCH.size():
					if absf(PITCH[i] - way) < absf(PITCH[best] - way):
						best = i
				_put(P, p, "fx_g", "pike_fly" if pike else "jav_fly", _four(f), best, x, high)
				return true
			var u := t - hit
			var q := 0
			if u < float(JAV["quiver"]):
				q = [1, 0, 2, 0][int(u * 24.0) % 4]
			_put(P, p, "fx_g", "pike_stuck" if pike else "jav_stuck", _four(f), q, at)
			if u < 0.5:
				_put(P, p, "fx_t", "turf", 0, int(u / 0.5 * 8.0), at, 0.0, 0.05)
			else:
				_hide(p, "fx_t")
			return true
		"footman:show":
			var src = p.get("src")
			_hide(p, "fx_g")
			if src == null or not is_instance_valid(src) or src.dead or src.h2 == null or not is_same(src.h2.act, p["act"]):
				return true
			var T: float = src.h2.act["t"]
			var id := str(src.h2.acts()[src.h2.act["i"]]["id"])
			if id == "footman:tray" and T >= float(load("res://scripts/act3/footman.gd").THROW["hit"]) and T < float(load("res://scripts/act3/footman.gd").THROW["catch"]):
				var w: Vector2 = load("res://scripts/act3/footman.gd").tray_at(src, T - float(load("res://scripts/act3/footman.gd").THROW["hit"]), P._fx["tables"].get("ft_tray", []))
				_put(P, p, "fx_g", "tray_fly", 0, int(T * 30.0) % 4, w, 46.0)
			elif id == "footman:fire" and T >= float(load("res://scripts/act3/footman.gd").SWING["hit"]):
				var i := int((T - float(load("res://scripts/act3/footman.gd").SWING["hit"])) * 15.0)
				if i < 14:
					_put(P, p, "fx_g", "fire", _four(src.face), i, src.world, 0.0, 0.05)
			return true
		"qguard:fan":
			var f := Vector2(p["fx"], p["fy"])
			for i in int(QG.FAN["count"]):
				var s: Vector2 = QG.shard_at(at, f, i, t)
				if int(p["a"]) & (1 << i) or s == Vector2.INF:
					_hide(p, "fx_g%d" % i)
					continue
				_put(P, p, "fx_g%d" % i, "splinter", _eight(f.rotated(deg_to_rad(float(QG.FAN["ways"][i])))), int(t * 24.0 + i) % 2, s, 40.0)
			return true
		"kknight:crack":
			# THE FLOOR BROKEN: six slabs of it tipped up at the cleft's edge, one after another as it runs out; they lie askew, and sink back
			var C: Dictionary = KN.CRACK
			for i in SLABS.size():
				var u: float = SLABS[i][0]
				var since := t - u * 0.16
				var sink := clampf((t - float(C["hold"]) + 0.15 * u) / 0.5, 0.0, 1.0)
				if since < 0.0 or sink >= 1.0:
					_hide(p, "fx_g%d" % i)
					continue
				var h := absi(hash(int(p["x"] * 64.0) * 31 + i * 977))
				var k := 0 if since < 0.05 else (1 if since < 0.12 else 2)
				var jump := 14.0 * sin(clampf(since / 0.16, 0.0, 1.0) * PI)
				_put(P, p, "fx_g%d" % i, "slab", 0, (h / 10) % 6 + 6 * k, _slab_at(p, i), jump)
				var S: Sprite2D = p["fx_g%d" % i]
				# (sinking: less and less of it over the floor)
				if sink > 0.0:
					var full: float = S.region_rect.size.y
					S.region_rect.size.y = maxf(1.0, full * (1.0 - sink))
					S.offset.y += full * sink
			return true
		"kknight:banner":
			var cut: float = t - float(p["d"]) if float(p["d"]) >= 0.0 else -1.0
			var struck: float = t - float(p["b"]) if float(p["b"]) >= 0.0 else 9.0
			if cut >= 0.0:
				_put(P, p, "fx_g", "banner_cut", 0, int(cut * 14.0), at)
			elif struck < 0.32 or t < 0.32:
				_put(P, p, "fx_g", "banner_struck", 0, int(minf(struck, t) * 12.5), at)
			else:
				_put(P, p, "fx_g", "banner", 0, int(t * 8.0) % 12, at)
			return true
	return false


## On the floor, under the figures.
static func draw(P, p: Dictionary) -> bool:
	if preload("res://scripts/hold_list.gd").held(str(p["a1"]).get_slice(":", 0)):
		return false
	var t: float = p["t"]
	var at := Vector2(p["x"], p["y"])
	match str(p["a1"]):
		"pguard:jav":
			# (the turf broken where it stands)
			if t >= float(p["hit"]):
				_blot(P, at, 0.3, Color("#1c1a2c"), 5)
				_blot(P, at + Vector2(0.05, 0.03), 0.17, Color("#0d0b18"), 8)
			return true
		"kknight:crack":
			_cleft(P, p, t)
			return true
		"kknight:cut":
			_cut(P, p, at, t)
			_sparks(P, p, t, false)
			return true
		"xbow:show":
			var m = p.get("src")
			if m != null and is_instance_valid(m) and not m.dead and m.state == "act" and m.h2 != null and is_same(m.h2.act, p["act"]):
				_lane(P, m, float(m.h2.act["t"]), float(m.h2.act.get("a", XB.LANE["tiles"])))
			return true
		"kknight:banner":
			_rally(P, p, at, t)
			return true
	return false


## A sliver on the floor: from `a` to `b` (tiles), `w` tiles broad at its middle, pointed at both its ends.
static func _sliver(P, a: Vector2, b: Vector2, w: float, c: Color) -> void:
	var d := (b - a).normalized()
	var s := Vector2(-d.y, d.x) * w * 0.5
	var m := a.lerp(b, 0.42)
	var q := PackedVector2Array()
	for v in [a, m + s, b, m - s]:
		q.append(Iso.to_screen(v.x, v.y))
	if (q[2] - q[0]).length() > 2.0 and (q[1] - q[3]).length() > 0.8:
		P.draw_colored_polygon(q, c)


## THE LANE HE AIMS DOWN, in the place and for the time it always was: a faint breath of pink light on the floor, as broad as the bolt will strike;
## as he steadies it draws together into one thin line, brighter: then he looses.
static func _lane(P, m, T: float, long: float) -> void:
	var g0: float = XB.SHOT["line"]
	var g1: float = XB.SHOT["strike"]
	if T < g0 or T >= g1:
		return
	var from: float = XB.LANE["from"]
	var reach := from + (long - from) * clampf((T - g0) / 0.14, 0.0, 1.0)
	if reach - from < 0.2:
		return
	var k := clampf((T - g0) / (g1 - g0), 0.0, 1.0)
	var half: float = lerpf(float(XB.LANE["wide"]) / 2.0, 0.05, k * k * (3.0 - 2.0 * k))
	var f: Vector2 = m.face
	var l := Vector2(-f.y, f.x)
	for layer in [[half, Color(0.85, 0.24, 0.47, 0.10 + 0.22 * k)], [half * 0.45, Color(1.0, 0.45, 0.62, 0.14 + 0.3 * k)], [0.028, Color(1.0, 0.72, 0.8, 0.35 + 0.5 * k)]]:
		var h: float = layer[0]
		var q := PackedVector2Array()
		for v in [m.world + f * from + l * h * 0.4, m.world + f * (from + 0.8) + l * h, m.world + f * (reach - 0.3) + l * h, m.world + f * reach, m.world + f * (reach - 0.3) - l * h, m.world + f * (from + 0.8) - l * h, m.world + f * from - l * h * 0.4]:
			q.append(Iso.to_screen(v.x, v.y))
		if reach - from > 1.3:
			P.draw_colored_polygon(q, layer[1])


## THE BANNER'S REACH. Its cloth makes its own wind: as it is driven in, and now and again while it stands, dust runs outward from it, low over the
## slabs; where the wind ends, as far as it reaches, a few stones of the floor shine gold: inside them they hit harder.
static func _rally(P, p: Dictionary, at: Vector2, t: float) -> void:
	var cut: float = t - float(p["d"]) if float(p["d"]) >= 0.0 else -1.0
	if cut < 1.6:
		_blot(P, at, 0.42, Color("#4a4e66"), 3)
		_blot(P, at, 0.3, Color("#12101f"), 3)
		for i in 5:
			var h := float(absi(hash(i * 71 + 9)) % 100) / 100.0
			var a := i / 5.0 * TAU + h * 0.9
			_sliver(P, at, at + Vector2.from_angle(a) * (0.55 + 0.35 * h), 0.3, Color("#12101f"))
	# (the first gust, as far as it strikes, thick; then a thin one every two seconds, out to its reach)
	if t < 0.55:
		_dust(P, at, float(KN.BANNER["wave"]) * (1.0 - pow(1.0 - clampf(t / 0.3, 0.0, 1.0), 2.0)), 26, 0.36, 0.62 * (1.0 - clampf((t - 0.2) / 0.35, 0.0, 1.0)), 1)
	var on := clampf((t - 0.15) / 0.35, 0.0, 1.0) * (1.0 if cut < 0.0 else 1.0 - clampf(cut / 0.5, 0.0, 1.0))
	if on <= 0.0:
		return
	var R: float = KN.BANNER["reach"]
	var u := fmod(t, 2.0) / 1.3
	if t > 0.5 and u < 1.0:
		_dust(P, at, lerpf(1.2, R, u), 20, 0.16, 0.3 * on * (1.0 - u) * minf(1.0, u * 5.0), int(t / 2.0) + 2)
	# (slabs of the floor itself, square to it, glowing up through their own stone: round and loose they were taken for dropped coins)
	for i in 14:
		var h := float(absi(hash(i * 53 + 11)) % 100) / 100.0
		var q := ((at + Vector2.from_angle((i + 0.4 * h) / 14.0 * TAU) * (R - 0.2)) * 2.0).floor() / 2.0 + Vector2(0.25, 0.25)
		var lit := (0.55 + 0.2 * sin(t * 2.6 + i * 1.7)) * on
		_slab(P, q, 0.25, Color(0.55, 0.36, 0.14, 0.55 * lit))
		_slab(P, q, 0.19, Color(0.85, 0.62, 0.26, 0.75 * lit))
		_sliver(P, q + Vector2(-0.15, 0.13 * (h - 0.5)), q + Vector2(0.15, -0.16 * (h - 0.5)), 0.05, Color(1.0, 0.93, 0.68, lit))


static func _slab(P, at: Vector2, r: float, c: Color) -> void:
	if c.a > 0.02:
		P.draw_colored_polygon(PackedVector2Array([Iso.to_screen(at.x - r, at.y - r), Iso.to_screen(at.x + r, at.y - r), Iso.to_screen(at.x + r, at.y + r), Iso.to_screen(at.x - r, at.y + r)]), c)


## Dust running outward, `r` tiles off `at`: torn rags of it, each its own length, trailing back toward where it came from.
static func _dust(P, at: Vector2, r: float, n: int, w: float, a: float, salt: int) -> void:
	if a <= 0.02 or r < 0.3:
		return
	for i in n:
		var h := float(absi(hash(i * 37 + salt * 101)) % 100) / 100.0
		var g := float(absi(hash(i * 59 + salt * 17)) % 100) / 100.0
		var u := Vector2.from_angle((i + 0.8 * h) / n * TAU)
		var head := r * (0.82 + 0.18 * g)
		_sliver(P, at + u.rotated(0.12 * (g - 0.5)) * maxf(0.2, head - 0.5 - 0.9 * h), at + u * head, w * (0.6 + 0.8 * g), Color(0.55, 0.54, 0.62, a) if i % 3 else Color(0.74, 0.72, 0.76, a))


static func _blot(P, at: Vector2, r: float, c: Color, salt: int) -> void:
	if r < 0.03:
		return
	var pts := PackedVector2Array()
	for i in 9:
		var a := i / 9.0 * TAU
		var k := r * (0.7 + 0.5 * float(absi(hash(salt * 31 + i * 7)) % 100) / 100.0)
		pts.append(Iso.to_screen(at.x + cos(a) * k, at.y + sin(a) * k))
	P.draw_colored_polygon(pts, c)


## Over what stands.
static func air(_P, c: CanvasItem, p: Dictionary) -> bool:
	if preload("res://scripts/hold_list.gd").held(str(p["a1"]).get_slice(":", 0)):
		return false
	match str(p["a1"]):
		"qguard:x", "qguard:fan":
			# (the blades' own sheets are in the figure's pictures; the splinters stand among the figures)
			return true
		"xbow:show":
			var m = p.get("src")
			if m == null or not is_instance_valid(m) or m.dead or m.state != "act" or m.h2 == null or not is_same(m.h2.act, p["act"]):
				return true
			_bolt(c, m, float(m.h2.act["t"]), float(m.h2.act.get("a", XB.LANE["tiles"])))
			return true
		"kknight:cut":
			_sparks(c, p, float(p["t"]), true)
			return true
	return false


## THE OVERHEAD BLOW'S CLEFT (kknight.gd CRACK), of one family with the sweep's scratch: how far along it its slabs stand, and on which side
const SLABS := [[0.13, 1.0], [0.25, -1.0], [0.39, 1.0], [0.5, -1.0], [0.67, 1.0], [0.79, -1.0]]
const CLEFT_FROM := -0.35


## The cleft's middle `u` of the way along it (0 at the blade, 1 its end), and half its breadth there, tiles.
static func _cleft_at(p: Dictionary, u: float) -> Array:
	var C: Dictionary = KN.CRACK
	var f := Vector2(p["fx"], p["fy"])
	var salt := int(float(p["x"]) * 64.0)
	var x := u * 15.0
	var i := int(x)
	var bend := func(n: int) -> float: return float(absi(hash(salt + n * 91)) % 100) / 100.0 - 0.5
	var side: float = lerpf(bend.call(i), bend.call(i + 1), x - i) * 0.4 * smoothstep(0.0, 0.12, u)
	var from: float = float(C["from"]) + CLEFT_FROM
	# (a point at the blade, broadest a third of the way out, and out in a point)
	var wide: float = 0.27 * pow(minf(1.0, u / 0.3), 0.75) * pow(clampf((1.0 - u) / 0.7, 0.0, 1.0), 0.8) * (0.72 + 0.56 * (0.5 + float(bend.call(i + 40))))
	return [Vector2(p["x"], p["y"]) + f * lerpf(from, float(C["reach"]), u) + Vector2(-f.y, f.x) * side, wide]


static func _slab_at(p: Dictionary, i: int) -> Vector2:
	var q := _cleft_at(p, float(SLABS[i][0]))
	return (q[0] as Vector2) + Vector2(-float(p["fy"]), float(p["fx"])) * float(SLABS[i][1]) * (float(q[1]) + 0.2)


## THE CLEFT: deep indigo between two torn edges, its wall a shade lighter where one looks in, its upper lip pale; chips along it; a shade under each slab. It shuts again.
static func _cleft(P, p: Dictionary, t: float) -> void:
	var C: Dictionary = KN.CRACK
	var out := clampf(t / 0.16, 0.0, 1.0)
	var shut := 1.0 - clampf((t - float(C["hold"])) / 0.55, 0.0, 1.0)
	if shut <= 0.0 or out <= 0.02:
		return
	var f := Vector2(p["fx"], p["fy"])
	var l := Vector2(-f.y, f.x)
	# (`l` to the side further from the eye: the upper lip)
	if l.x + l.y > 0.0:
		l = -l
	var salt := int(float(p["x"]) * 64.0)
	var n := 40
	var up := PackedVector2Array()
	var mid := PackedVector2Array()
	var low := PackedVector2Array()
	for i in n + 1:
		var u := out * float(i) / n
		var q := _cleft_at(p, u)
		# (while it runs it ends in a point all the while)
		var w: float = float(q[1]) * shut * minf(1.0, (out - u) * 7.0 + (1.0 if out >= 1.0 else 0.0))
		var c: Vector2 = q[0]
		var tear := 0.8 + 0.4 * float(absi(hash(salt + i * 57)) % 100) / 100.0
		up.append(Iso.to_screen(c.x + l.x * w * tear, c.y + l.y * w * tear))
		mid.append(Iso.to_screen(c.x + l.x * w * 0.25, c.y + l.y * w * 0.25))
		low.append(Iso.to_screen(c.x - l.x * w * (1.9 - tear), c.y - l.y * w * (1.9 - tear)))
	for i in SLABS.size():
		var u: float = SLABS[i][0]
		if out > u:
			# (the shade each throws, to the lower right as all things here do)
			var g := _slab_at(p, i)
			var at := Iso.to_screen(g.x, g.y) + Vector2(5, 1)
			P.draw_colored_polygon(PackedVector2Array([at + Vector2(-15, 0), at + Vector2(-5, -5), at + Vector2(12, -4), at + Vector2(23, 1), at + Vector2(12, 6), at + Vector2(-7, 5)]), Color(0.08, 0.08, 0.24, 0.42 * shut))
	for i in n:
		if up[i].distance_to(low[i]) + up[i + 1].distance_to(low[i + 1]) < 0.8:
			continue
		# (its wall, seen under the upper lip; and its depth)
		_quad(P, up[i], up[i + 1], mid[i + 1], mid[i], Color("#33366a"))
		_quad(P, mid[i], mid[i + 1], low[i + 1], low[i], Color("#1b1b48"))
	for i in n:
		var k := minf(1.0, up[i].distance_to(low[i]) / 5.0) * shut
		if k > 0.12:
			P.draw_line(up[i] - Vector2(0, 0.6), up[i + 1] - Vector2(0, 0.6), Color(0.72, 0.75, 0.86, 0.9 * k), 1.0 + k)
			P.draw_line(low[i] + Vector2(0, 0.6), low[i + 1] + Vector2(0, 0.6), Color(0.42, 0.45, 0.62, 0.7 * k), 1.0)
	for i in 16:
		var h := float(absi(hash(salt + i * 311)) % 1000) / 1000.0
		var e := float(absi(hash(salt + i * 173 + 5)) % 1000) / 1000.0
		var u := 0.06 + 0.86 * (i + h) / 16.0
		if u > out:
			continue
		var q := _cleft_at(p, u)
		var c: Vector2 = (q[0] as Vector2) + l * (float(q[1]) + 0.12 + 0.4 * e) * (1.0 if i % 2 else -1.0)
		var s := Iso.to_screen(c.x, c.y)
		var b := 2.0 + 3.0 * h
		P.draw_colored_polygon(PackedVector2Array([s, s + Vector2(b, -b * 0.5), s + Vector2(b * 1.5, b * 0.2), s + Vector2(b * 0.5, b * 0.6)]), Color(0.6, 0.63, 0.75, 0.95 * shut))
		P.draw_line(s + Vector2(b * 0.2, b * 0.75), s + Vector2(b * 1.4, b * 0.5), Color(0.14, 0.14, 0.34, 0.6 * shut), 1.0)


static func _quad(P, a: Vector2, b: Vector2, c: Vector2, d: Vector2, col: Color) -> void:
	P.draw_primitive(PackedVector2Array([a, b, c, d]), PackedColorArray([col, col, col, col]), PackedVector2Array())


## THE LOW SWEEP'S POINT ON THE STONE (kknight.gd SWEEP): where it is `deg` round him, `off` tiles nearer to him or further out.
static func _kiss(p: Dictionary, deg: float, off := 0.0) -> Vector2:
	var r: float = KN.blade_out(deg) - 0.08 + off
	return KN.beside(Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), int(p["hand"]), cos(deg_to_rad(deg)) * r, sin(deg_to_rad(deg)) * r)


## How far round the point has cut, `t` seconds after it first touched.
static func _cut_to(t: float) -> float:
	return minf(float(KN.SWEEP["cut"][1]), KN.blade_at(t + float(KN.SWEEP["blade"][1][0])))


## A SCRATCH IN THE PAVING, as the point goes over it: the stone laid open pale, under it a lip a tone darker than the floor; broadest where the blade was lowest,
## broken where it skipped, a few chips beside it. Gone after three seconds.
static func _cut(P, p: Dictionary, _at: Vector2, t: float) -> void:
	var d0: float = KN.SWEEP["cut"][0]
	var d1: float = KN.SWEEP["cut"][1]
	var to := _cut_to(t)
	var seen := 1.0 - clampf((t - float(KN.SWEEP["cut_long"]) + 0.9) / 0.9, 0.0, 1.0)
	var salt := int(float(p["x"]) * 64.0)
	var n := 40
	var was := Vector2.INF
	for i in n + 1:
		var u := float(i) / n
		var deg := lerpf(d0, d1, u)
		if deg > to:
			break
		var h := float(absi(hash(salt + i * 91)) % 100) / 100.0
		# (its line all but true: a little out and in, slowly)
		var q := _kiss(p, deg, 0.035 * sin(u * 9.0 + salt % 7) + 0.012 * (h - 0.5))
		var now := Iso.to_screen(q.x, q.y)
		# (it skips where a slab stands lower)
		if was != Vector2.INF and absf(u - 0.2) > 0.03 and absf(u - 0.62) > 0.02 and absf(u - 0.86) > 0.025:
			var w := 1.0 + 1.6 * sin(PI * u) * (0.75 + 0.5 * h)
			P.draw_line(was + Vector2(0, w * 0.5 + 0.7), now + Vector2(0, w * 0.5 + 0.7), Color(0.16, 0.17, 0.38, 0.5 * seen), 1.4)
			P.draw_line(was, now, Color(0.66, 0.69, 0.8, (0.6 + 0.3 * h) * seen), w)
		# (chips off its lip)
		if h > 0.8 and i > 4 and i < n - 4:
			var c := now + Vector2(24.0 * (h - 0.9), 4.0 + 14.0 * (h - 0.8))
			P.draw_colored_polygon(PackedVector2Array([c, c + Vector2(3.0, -1.4), c + Vector2(4.6, 0.6), c + Vector2(1.4, 1.8)]), Color(0.6, 0.63, 0.75, 0.9 * seen))
			P.draw_line(c + Vector2(0.4, 2.0), c + Vector2(4.2, 1.8), Color(0.16, 0.17, 0.38, 0.5 * seen), 1.0)
		was = now


## THE SPARKS OFF IT: steel on stone: short hot streaks thrown on the way the blade goes, up and down again, out within a third of a second.
## They come off where it bites (KISSES, degrees round him), a fan of them each time. `near`: those nearer to the eye than he is, over the figures; else the rest,
## under them (from behind they flew across his back).
const KISSES := [[-44.0, 9], [-8.0, 17], [18.0, 11]]
static func _sparks(c: CanvasItem, p: Dictionary, t: float, near: bool) -> void:
	if t > 0.6:
		return
	var salt := int(float(p["y"]) * 64.0)
	var i := -1
	for z in KISSES.size() * 20:
		var kiss: Array = KISSES[z / 20]
		if z % 20 >= int(kiss[1]):
			continue
		i += 1
		var h := float(absi(hash(salt + i * 71)) % 1000) / 1000.0
		var g := float(absi(hash(salt + i * 131 + 7)) % 1000) / 1000.0
		var e := float(absi(hash(salt + i * 211 + 3)) % 1000) / 1000.0
		var deg: float = float(kiss[0]) + 7.0 * (h - 0.5)
		var a := _kiss(p, deg)
		if (a.x + a.y > float(p["x"]) + float(p["y"])) != near:
			continue
		# (when the point was there)
		var born := 0.0
		while born < 0.2 and _cut_to(born) < deg:
			born += 0.005
		born += 0.03 * g
		var u := t - born
		var life := 0.16 + 0.24 * g
		if u < 0.0 or u > life:
			continue
		var b := _kiss(p, deg + 14.0, -0.35 + 1.5 * e)
		var way := (Iso.to_screen(b.x, b.y) - Iso.to_screen(a.x, a.y)).normalized() * (90.0 + 420.0 * g * g)
		var up := 40.0 + 260.0 * h * h
		var at := func(s: float) -> Vector2: return Iso.to_screen(a.x, a.y) + way * s + Vector2(0, -up * s + 620.0 * s * s)
		var head: Vector2 = at.call(u)
		var tail: Vector2 = at.call(maxf(0.0, u - 0.012 - 0.03 * e))
		var k := u / life
		c.draw_line(tail, head, Color("#d85a1c") if k > 0.6 else Color("#fab448"), 2.0 if e < 0.6 else 3.0)
		if k < 0.5:
			c.draw_rect(Rect2(head - Vector2(1, 1), Vector2(2, 2)), Color("#fff2b8"))


## THE BOLT: half way down the lane as he looses it, at its end in the next moment; the air torn behind it, in rags.
static func _bolt(c: CanvasItem, m, T: float, long: float) -> void:
	var s0: float = XB.SHOT["strike"]
	var s1: float = XB.SHOT["hit"]
	if T < s0 or T >= s1 + 0.2:
		return
	var from: float = XB.LANE["from"]
	var head := from + (long - from) * 0.5 if T < s1 else long
	var gone := clampf((T - s1) / 0.2, 0.0, 1.0)
	var up := Vector2(0, -44)
	var at := func(d: float) -> Vector2: return Iso.to_screen(m.world.x + m.face.x * d, m.world.y + m.face.y * d) + up
	var way: Vector2 = ((at.call(head) as Vector2) - (at.call(from) as Vector2)).normalized()
	var side := Vector2(-way.y, way.x)
	for i in 5:
		var h := float(absi(hash(i * 71 + 3)) % 100) / 100.0
		var a := lerpf(from, head, clampf(0.12 * i + 0.55 * gone + 0.1 * h, 0.0, 1.0))
		var b := lerpf(a, head, 0.55 + 0.45 * h)
		var o := side * (i - 2) * 1.7
		var w := (2.6 - absf(i - 2) * 0.7) * (1.0 - gone)
		var A: Vector2 = (at.call(a) as Vector2) + o * 1.6
		var B: Vector2 = (at.call(b) as Vector2) + o * 0.4
		if A.distance_to(B) > 4.0 and w > 0.3:
			c.draw_colored_polygon(PackedVector2Array([A, B + side * w, B + way * 6.0, B - side * w]), [Color("#ffd8b8"), Color("#e8a184"), Color("#fff4e4"), Color("#e8a184"), Color("#b8646a")][i])
	# (itself: a thick shaft, a square iron head, two stiff feathers; it stands in what stopped it)
	var tip: Vector2 = at.call(head)
	c.draw_line(tip - way * 30.0, tip - way * 6.0, Color("#40243e"), 4.0)
	c.draw_line(tip - way * 30.0 - side, tip - way * 6.0 - side, Color("#b48664"), 2.0)
	c.draw_colored_polygon(PackedVector2Array([tip - way * 9.0 + side * 4.0, tip + way * 4.0, tip - way * 9.0 - side * 4.0]), Color("#c4cad4"))
	for s in [1.0, -1.0]:
		c.draw_colored_polygon(PackedVector2Array([tip - way * 20.0, tip - way * 32.0 + side * 6.0 * s, tip - way * 34.0]), Color("#dcd6cc") if s < 0.0 else Color("#8c8a9e"))
	if T >= s1:
		for i in 9:
			var h := float(absi(hash(i * 37 + 5)) % 100) / 100.0
			var a := h * TAU
			var r := 6.0 + 60.0 * (T - s1) * (0.6 + h) * 3.0
			var q := tip + Vector2(cos(a) * r, sin(a) * r * 0.7 + 60.0 * gone * gone)
			var z := 5.0 * (1.0 - gone)
			if z > 1.0:
				c.draw_colored_polygon(PackedVector2Array([q, q + Vector2(z, z * 0.3), q + Vector2(z * 0.4, z)]), Color("#a4a0a4") if i % 3 else Color("#5c566c"))
