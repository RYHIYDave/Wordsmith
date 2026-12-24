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

static var PALACE_GUARDS_ANEW := false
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
	if m.art == null or m.mgr == null or m.art.has_meta("guards") or not str(m.kind) in KINDS or not WHO.has(str(m.art.name)):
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
const FT := preload("res://scripts/act3/footman.gd")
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
			if id == "footman:tray" and T >= float(FT.THROW["hit"]) and T < float(FT.THROW["catch"]):
				var w: Vector2 = FT.tray_at(src, T - float(FT.THROW["hit"]), P._fx["tables"].get("ft_tray", []))
				_put(P, p, "fx_g", "tray_fly", 0, int(T * 30.0) % 4, w, 46.0)
			elif id == "footman:fire" and T >= float(FT.SWING["hit"]):
				var i := int((T - float(FT.SWING["hit"])) * 15.0)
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
			# THE FLOOR BROKEN: its edges thrown up on either side as the crack runs out, one after another; they lie askew, and sink
			var C: Dictionary = KN.CRACK
			var f := Vector2(p["fx"], p["fy"])
			for i in 14:
				var u := (i + 0.5) / 14.0
				var since := t - u * 0.16
				var sink := clampf((t - float(C["hold"]) + 0.15 * u) / 0.5, 0.0, 1.0)
				if since < 0.0 or sink >= 1.0:
					_hide(p, "fx_g%d" % i)
					continue
				var h := absi(hash(int(p["x"] * 64.0) * 31 + i * 977))
				var side := (1.0 if i % 2 == 1 else -1.0) * (0.42 + 0.03 * (h % 10))
				var w := at + f * lerpf(float(C["from"]), float(C["reach"]), u) + Vector2(-f.y, f.x) * side
				var k := 0 if since < 0.05 else (1 if since < 0.12 else 2)
				var jump := 14.0 * sin(clampf(since / 0.16, 0.0, 1.0) * PI)
				_put(P, p, "fx_g%d" % i, "slab", 0, (h / 10) % 6 + 6 * k, w, jump)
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
			var C: Dictionary = KN.CRACK
			var f := Vector2(p["fx"], p["fy"])
			var l := Vector2(-f.y, f.x)
			var from: float = C["from"]
			var out := lerpf(from, float(C["reach"]), clampf(t / 0.16, 0.0, 1.0))
			var shut := 1.0 - clampf((t - float(C["hold"])) / 0.55, 0.0, 1.0)
			if shut <= 0.0 or out <= from + 0.1:
				return true
			# A RIFT with an inside: its lip lit where the light comes, its wall, its dark; broad under the blade, crooked, ending in a point
			var salt := int(p["x"] * 64.0)
			for layer in [[1.5, Color("#6f7488")], [1.12, Color("#2b2d48")], [0.72, Color("#0a0916")]]:
				var a := PackedVector2Array()
				var b := PackedVector2Array()
				var n := 16
				for i in n + 1:
					var u := float(i) / n
					var d := from + (float(C["reach"]) - from) * u
					if d > out:
						break
					var side := (float(absi(hash(salt + i * 91)) % 100) / 100.0 - 0.5) * 0.42 * minf(1.0, u * 5.0)
					var w: float = (0.30 * (1.0 - u) + 0.05) * float(layer[0]) * shut * (0.7 + 0.6 * float(absi(hash(salt + i * 57)) % 100) / 100.0)
					var c := at + f * d + l * side
					a.append(Iso.to_screen(c.x + l.x * w, c.y + l.y * w))
					b.append(Iso.to_screen(c.x - l.x * w, c.y - l.y * w))
				for i in a.size() - 1:
					P.draw_primitive(PackedVector2Array([a[i], a[i + 1], b[i + 1], b[i]]), PackedColorArray([layer[1]]), PackedVector2Array())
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


## THE LANE HE AIMS DOWN: as long, as broad and as red as it was, drawn out from his wall; its edges scratched into the floor by long slivers, and
## down its middle the shadows of the bolt to come, closer together as he steadies. Then it is held, brighter: the warning.
static func _lane(P, m, T: float, long: float) -> void:
	var g0: float = XB.SHOT["line"]
	if T < g0 or T >= float(XB.SHOT["strike"]):
		return
	var from: float = XB.LANE["from"]
	var half: float = float(XB.LANE["wide"]) / 2.0
	var reach := from + (long - from) * clampf((T - g0) / 0.14, 0.0, 1.0)
	var steady := T >= 1.22
	var f: Vector2 = m.face
	var l := Vector2(-f.y, f.x)
	var A: Vector2 = m.world + f * from
	var B: Vector2 = m.world + f * reach
	if reach - from < 0.2:
		return
	var bed := PackedVector2Array()
	for v in [A + l * half, B + l * half, B - l * half, A - l * half]:
		bed.append(Iso.to_screen(v.x, v.y))
	P.draw_colored_polygon(bed, Color(0.42, 0.03, 0.05, 0.42 if steady else 0.28))
	var edge := Color("#ff6a4c") if steady else Color("#c8281e")
	var d := from
	var i := 0
	while d < reach - 0.05:
		var n := 0.75 + 0.5 * float(absi(hash(i * 13 + int(m.id))) % 100) / 100.0
		for s in [half, -half]:
			_sliver(P, m.world + f * d + l * s, m.world + f * minf(reach, d + n + 0.12) + l * s, 0.1 if steady else 0.075, edge)
		d += n
		i += 1
	_sliver(P, B - l * (half + 0.05), B + l * (half + 0.05), 0.1, edge)
	var gap := 1.5 if not steady else 1.0
	var run := fposmod(T * 3.0, gap)
	d = from + run
	while d < reach - 0.5:
		_sliver(P, m.world + f * d, m.world + f * (d + 0.55), 0.2, Color(0.75, 0.13, 0.1, 0.75))
		d += gap


## THE BANNER'S REACH. As it is driven in, the dust of the floor goes out from its foot in torn rags; the floor lies broken there; and at its edge, as
## far as it reaches, long tongues of old gold lie in a ring, their points to the banner, drifting round it: within them they hit harder.
static func _rally(P, p: Dictionary, at: Vector2, t: float) -> void:
	var cut: float = t - float(p["d"]) if float(p["d"]) >= 0.0 else -1.0
	if cut < 1.6:
		_blot(P, at, 0.42, Color("#4a4e66"), 3)
		_blot(P, at, 0.3, Color("#12101f"), 3)
		for i in 5:
			var h := float(absi(hash(i * 71 + 9)) % 100) / 100.0
			var a := i / 5.0 * TAU + h * 0.9
			_sliver(P, at, at + Vector2.from_angle(a) * (0.55 + 0.35 * h), 0.3, Color("#12101f"))
	if t < 0.5:
		var k := 1.0 - pow(1.0 - clampf(t / 0.26, 0.0, 1.0), 2.0)
		var gone := clampf((t - 0.16) / 0.34, 0.0, 1.0)
		var r := float(KN.BANNER["wave"]) * k
		for i in 22:
			var h := float(absi(hash(i * 37 + 3)) % 100) / 100.0
			var a := i / 22.0 * TAU + h * 0.2
			var u := Vector2.from_angle(a)
			var v := Vector2(-u.y, u.x)
			var w := (0.3 + 0.5 * h) * (1.0 - gone * 0.6)
			var q := at + u * r * (0.86 + 0.14 * h)
			_sliver(P, q - v * w - u * 0.3 * h, q + v * w, 0.34 * (1.0 - gone), Color("#8a6a78") if i % 3 else Color("#d8a0b0"))
	var on := clampf((t - 0.15) / 0.35, 0.0, 1.0) * (1.0 if cut < 0.0 else 1.0 - clampf(cut / 0.5, 0.0, 1.0))
	if on <= 0.0:
		return
	var R: float = KN.BANNER["reach"]
	var turn := t * 0.05
	for i in 40:
		var h := float(absi(hash(i * 53 + 11)) % 100) / 100.0
		var a := i / 40.0 * TAU + turn
		var u := Vector2.from_angle(a)
		var tail := Vector2.from_angle(a + 0.13 + 0.05 * h)
		var big := i % 4 == 0
		_sliver(P, at + u * R, at + tail * R * 0.985, 0.2 * on, Color("#6c4438"))
		_sliver(P, at + u * R, at + Vector2.from_angle(a + 0.05) * (R - (1.15 if big else 0.4 + 0.3 * h) * on), (0.34 if big else 0.2) * on, Color("#c49a54") if big else Color("#9e7240"))
		if big:
			_sliver(P, at + u * (R - 0.08), at + Vector2.from_angle(a + 0.035) * (R - 0.75 * on), 0.12 * on, Color("#f8eab4"))


static func _blot(P, at: Vector2, r: float, c: Color, salt: int) -> void:
	var pts := PackedVector2Array()
	for i in 9:
		var a := i / 9.0 * TAU
		var k := r * (0.7 + 0.5 * float(absi(hash(salt * 31 + i * 7)) % 100) / 100.0)
		pts.append(Iso.to_screen(at.x + cos(a) * k, at.y + sin(a) * k))
	P.draw_colored_polygon(pts, c)


## Over what stands.
static func air(_P, c: CanvasItem, p: Dictionary) -> bool:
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
	return false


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
