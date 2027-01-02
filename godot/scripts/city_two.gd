## THE CITY'S SECOND HALF ANEW (floors 11 to 15): the Mute Hound, the Hushed Watch (a watchman, a sergeant), the Dredger, the Carter, the Orderly and the
## Bookwarden (painted as the keeper of a hall of marble heads: no book any more) painted again (src/art/city_two*.ts, city_hound.ts; baked by
## tools/godot_bake_city_two.ts into assets/city_two). Behind CITY_TWO_ANEW (`--citytwo=1`), OFF; with it off nothing here is reached.
##   What they ARE is untouched: life, pace, reach, harm, sounds, their blows' moments. A figure here has every list the old one has, as long as it
##   was, and keeps the old one's NAME. (As the city's first half: city_small.gd.)
##   NEW TO SEE: `doze`, not yet woken; `wake`; `fly`, a second death, for one struck down as it is thrown, and for one in three of the rest; held by
##   a great blow, bent under it. DEALT OUT, by its own number: which of three lists of colours. THE FALLEN: a tone darker and colder, then two.
##   WHAT FLIES LOOSE AND WHAT IS LEFT: the lantern and its oil, the net, the gurney, the broken marble, paving that gives, the whip's cut
##   (asked by act2/marks11 to 15.gd); and the Bookwarden's sounds, marble on stone (`voice`; tools/city_two_marble.sh).
extends RefCounted

static var CITY_TWO_ANEW: bool = preload("res://scripts/late_flags.gd").of("city_two", "CITY_TWO_ANEW", false)
const OnGround := preload("res://scripts/on_ground.gd")
const Ink := preload("res://scripts/dunefolk/ink.gd")
const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/city_two"
## (the game's figure -> whom it is painted as)
const WHO := {"hound": ["hound"], "watch": ["watchman"], "watch_1": ["sergeant"], "dredger": ["dredger"], "carter": ["carter"], "orderly": ["orderly"], "bookwarden": ["keeper"]}
const KINDS := ["hound", "watch", "dredger", "carter", "orderly", "bookwarden"]
const LAIN := [0.2, 0.7]
const WAKES := 13.0 / 30.0
static var _info = null
static var _loose = null
static var _strips := {}


## A lasting number of its own (0 to n - 1).
static func lot(m, n: int, salt := 0) -> int:
	return absi(hash(int(m.id) * 7919 + salt * 104729)) % n


static func info() -> Dictionary:
	if _info == null:
		_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	return _info


## One just made (monster.gd setup): its pictures the new ones.
static func dress(m) -> void:
	if m.art == null or m.mgr == null or m.art.has_meta("two") or not str(m.kind) in KINDS or preload("res://scripts/hold_list.gd").held(str(m.kind)) or not WHO.has(str(m.art.name)):
		return
	var of: Array = WHO[str(m.art.name)]
	var who: String = of[lot(m, of.size(), 5)]
	var key := "city2_" + who
	if not m.mgr._figures.has(key):
		var fig = m.art.get_script().new(DIR, key, info(), false, true)
		fig.name = m.art.name
		fig.set_meta("two", key)
		m.mgr._figures[key] = fig
	m.art = m.mgr._figures[key]
	m.two = {"key": key, "c": lot(m, int(info()[key]["colours"]), 2), "slept": m.state == "sleep", "woke": -1.0, "thrown": 0.0, "die": ""}


## What is shown of it now, in place of the list its rules set (`own`: what those of its own say already).
static func shown(m, own: Dictionary) -> Dictionary:
	if not m.art.has_meta("two"):
		m._sprite.material = null
		return own
	var d: Dictionary = m.two
	var colours := "%s-c%d" % [d["key"], d["c"]]
	var t: float = m._anim_t
	var out := own
	if m.dead:
		if d["die"] == "":
			d["die"] = "fly" if m.art.has("fly") and (float(d["thrown"]) > 0.0 or lot(m, 3, 9) == 0) else "die"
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
		if art.has("doze"):
			return {"list": "doze", "i": int(t * art.fps("doze")) % art.count(0, "doze")}
		return {}
	if d["slept"]:
		d["slept"] = false
		d["woke"] = 0.0
	if float(d["woke"]) >= 0.0:
		var since: float = d["woke"]
		d["woke"] = since + m.get_process_delta_time()
		if since >= WAKES or not m._list in ["idle", "walk"]:
			d["woke"] = -1.0
		elif art.has("wake"):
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
static func _strip(name: String) -> Dictionary:
	if _loose == null:
		_loose = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/loose.json"))
	if not _strips.has(name):
		var d: Dictionary = _loose[name]
		_strips[name] = {"tex": load("%s/city2_%s.png" % [DIR, name]), "w": int(d["w"]), "h": int(d["h"]), "ax": int(d["ax"]), "ay": int(d["ay"]), "per": int(d["per"])}
	return _strips[name]


static func _cut(d: Dictionary, i: int) -> Rect2:
	return Rect2((i % int(d["per"])) * d["w"], (i / int(d["per"])) * d["h"], d["w"], d["h"])


## Picture `i` of `name` standing among the figures for a mark, kept with it under `key`: its foot over `at`, `high` picture pixels up.
static func loose(P, p: Dictionary, key: String, name: String, i: int, at: Vector2, high := 0.0) -> void:
	if P.stands == null:
		return
	var d := _strip(name)
	var s = p.get(key)
	if s == null or not is_instance_valid(s):
		s = P._film_sprite()
		p[key] = s
	var scr := (Iso.to_screen(at.x, at.y) / 2.0).round() * 2.0
	s.texture = d["tex"]
	s.visible = true
	s.region_rect = _cut(d, i)
	s.position = Vector2(scr.x, (at.x + at.y) * 16.0)
	s.offset = Vector2(-d["ax"], scr.y - (at.x + at.y) * 16.0 - d["ay"] - roundf(high))


## The same drawn at once on `c`, a floor's or the air's canvas.
static func laid(c: CanvasItem, name: String, i: int, at: Vector2, high := 0.0, alpha := 1.0) -> void:
	var d := _strip(name)
	var scr := (Iso.to_screen(at.x, at.y) / 2.0).round() * 2.0
	c.draw_texture_rect_region(d["tex"], Rect2(scr - Vector2(d["ax"], d["ay"] + roundf(high)), Vector2(d["w"], d["h"])), _cut(d, i), Color(1, 1, 1, alpha))


## THE NET, `t` seconds after it is let go of, on its way from `from` (its height with it) to `to`; and lain, `t` seconds after it came down.
static func net_flies(c: CanvasItem, from: Vector3, to: Vector2, t: float, flies: float, arc: float) -> void:
	var k := clampf(t / flies, 0.0, 1.0)
	laid(c, "net", mini(7, int(k * 8.0)), Vector2(from.x, from.y).lerp(to, k), 2.0 * (from.z * (1.0 - k) + 4.0 * arc * k * (1.0 - k)))


static func net_lies(c: CanvasItem, at: Vector2, t: float, lies: float) -> void:
	laid(c, "net", 8 if t < 0.07 else 9, at, 0.0, 1.0 - clampf((t - lies) / 0.3, 0.0, 1.0))


## THE GURNEY going the way `f`: standing (`t` under 0), rolling, or `wreck` seconds wrecked.
static func gurney(P, p: Dictionary, at: Vector2, f: Vector2, t: float, wreck: float) -> void:
	var side := (2 if f.x - f.y < 0.0 else 0) + (1 if f.x + f.y < -0.2 else 0)
	var i := 0
	if wreck >= 0.0:
		i = 5 + mini(4, int(wreck * 15.0))
	elif t > 0.0:
		i = 1 + int(t * 20.0) % 4
	loose(P, p, "fx_stand", "gurney", side * 10 + i, at)


# ---------------------------------------------------------------------------------------------------------------- WHAT IS LEFT ON THE FLOOR
const OIL := Vector2(224, 176)
const OIL_AT := Vector2(112, 112)
static var _oil: Texture2D = null


## THE OIL, `t` seconds after the lantern smashed: it bursts, runs out one way down a joint and catches; it burns; the rules' last second it dies down.
## In two halves, behind whoever stands in it and before him (as art/small-trolls lays its fire).
static func oil(P, p: Dictionary, t: float, at: Vector2, burn: float, fade: float) -> void:
	if P.stands == null:
		return
	var gone = p.get("fx_stand")
	if gone != null and is_instance_valid(gone):
		gone.visible = false
	if _oil == null:
		_oil = load(DIR + "/city2_oil.png")
	# (where a pool burns already, one more burns low, turned over and out of its step: the ground is on fire, not carpeted with flames)
	if not p.has("two_low"):
		p["two_low"] = false
		for o in P.list:
			if o != p and str(o.get("a1", "")) == "watch:lantern" and o.has("two_low") and Vector2(o["x"], o["y"]).distance_to(at) < 1.5:
				p["two_low"] = true
	var seed_at := absi(hash(Vector2(p["x"], p["y"])))
	var i := floori(t * 24.0)
	if i >= 9:
		i = (17 if t > burn - fade or p["two_low"] else 9) + posmod(floori(t * 12.0) + seed_at, 8)
	var scr := (Iso.to_screen(at.x, at.y) / 2.0).round() * 2.0
	for row in 2:
		var key := "fx_oil%d" % row
		var s = p.get(key)
		if s == null or not is_instance_valid(s):
			s = P._film_sprite()
			s.texture = _oil
			s.material = Ink.ink(DIR, "city2_oil")
			p[key] = s
		var depth: float = at.x + at.y + [-1.7, 1.1][row]
		s.visible = true
		s.modulate.a = clampf((burn - t) / 0.35, 0.0, 1.0)
		s.flip_h = seed_at % 2 == 1
		s.region_rect = Rect2((i % 13) * OIL.x, (floori(i / 13.0) * 2 + row) * OIL.y, OIL.x, OIL.y)
		s.position = Vector2(scr.x, depth * 16.0)
		s.offset = Vector2(-OIL_AT.x, scr.y - depth * 16.0 - OIL_AT.y)
		# (its flames stand on ground, never in a wall: on_ground.gd)
		OnGround.cut(s, P.map, 26.0)


## Paving that gives (`slam` under a mallet, `dint` under a marble head), or only the dust (`roll`): its pictures 20 a second, the last held, gone by `seen`.
static func gives(c: CanvasItem, name: String, at: Vector2, t: float, seen: float) -> void:
	if t < 0.0 or t >= seen:
		return
	laid(c, name, mini(8 if name == "roll" else 9, floori(t * 20.0)), at, 0.0, 1.0 if name == "roll" else clampf((seen - t) / 0.5, 0.0, 1.0))


## (one of nine ways painted, the other seven of the sixteen those turned over: [which, turned over])
static func _way(f: Vector2) -> Array:
	var k := posmod(roundi(rad_to_deg(atan2(f.y, f.x)) / 22.5), 16)
	return [k - 2, false] if k >= 2 and k <= 10 else [posmod(4 - k, 16) - 2, true]


static func _laid_way(c: CanvasItem, name: String, of: int, i: int, at: Vector2, f: Vector2, alpha: float) -> void:
	var w := _way(f)
	var d := _strip(name)
	var scr := (Iso.to_screen(at.x, at.y) / 2.0).round() * 2.0
	c.draw_set_transform(scr, 0.0, Vector2(-1.0 if w[1] else 1.0, 1.0))
	c.draw_texture_rect_region(d["tex"], Rect2(Vector2(-d["ax"], -d["ay"]), Vector2(d["w"], d["h"])), _cut(d, int(w[0]) * of + i), Color(1, 1, 1, alpha))
	c.draw_set_transform(Vector2.ZERO)


## THE HALBERD'S SPLIT, on from the bite the way he faced; the dust runs out low from the bite.
static func split(c: CanvasItem, at: Vector2, f: Vector2, t: float, seen: float) -> void:
	_laid_way(c, "split", 2, 0 if t < 0.07 else 1, at, f, clampf((seen - t) / 0.5, 0.0, 1.0))
	gives(c, "roll", at, t, 0.45)


## THE WHIP: a rag of torn air where it cracks, and the line it cuts, the dust standing off it.
static func lash_cut(c: CanvasItem, at: Vector2, f: Vector2, t: float, seen: float) -> void:
	_laid_way(c, "lash", 8, mini(7, floori(t * 18.0)), at, f, clampf((seen - t) / 0.35, 0.0, 1.0))


## Where its three cracks will fall: a dusk on the ground that fills, the enemy's pink round it, the rules' own reach; each gone as it is struck.
static func lash_warn(c: CanvasItem, spots: Array, k: float, since: float, cracks: Array, r: float) -> void:
	for i in spots.size():
		var shown := clampf((k - i * 0.22) / 0.3, 0.0, 1.0)
		if shown <= 0.0 or since > float(cracks[i]) - float(cracks[0]):
			continue
		var full := clampf((since + float(cracks[0]) - 0.36) / (float(cracks[i]) - 0.36), 0.0, 1.0)
		var m := Iso.to_screen(spots[i].x, spots[i].y)
		for ring in [[1.0, Color(0.36, 0.08, 0.2, 0.34 * shown)], [full, Color(0.88, 0.16, 0.42, 0.4 * shown)]]:
			if float(ring[0]) < 0.08:
				continue
			var pts := PackedVector2Array()
			for j in 20:
				var a := j / 20.0 * TAU
				pts.append(m + Vector2(cos(a) * 2.0, sin(a)) * r * 22.6 * float(ring[0]))
			c.draw_colored_polygon(pts, ring[1])
		for j in 22:
			var a := (j + 0.5) / 22.0 * TAU
			c.draw_rect(Rect2((m + Vector2(cos(a) * 2.0, sin(a)) * r * 22.6).round() - Vector2.ONE, Vector2(2, 2)), Color(1.0, 0.48, 0.64, shown * 0.9))


# ---------------------------------------------------------------------------------------------------------------- HOW THE BOOKWARDEN SOUNDS
## The family of cries of `kind` (`was`: today's): with the switch on his is marble, no book.
static func voice(kind: String, was: String) -> String:
	return "marble" if kind == "bookwarden" and preload("res://scripts/hold_list.gd").anew(CITY_TWO_ANEW, kind) else was
