## THE CITY'S SECOND HALF ANEW (floors 11 to 15): the Mute Hound, the Hushed Watch (a watchman, a sergeant), the Dredger, the Carter, the Orderly and the
## Bookwarden (painted as the keeper of a hall of marble heads: no book any more) painted again (src/art/city_two*.ts, city_hound.ts; baked by
## tools/godot_bake_city_two.ts into assets/city_two). Behind CITY_TWO_ANEW (`--citytwo=1`), OFF; with it off nothing here is reached.
##   What they ARE is untouched: life, pace, reach, harm, sounds, their blows' moments. A figure here has every list the old one has, as long as it
##   was, and keeps the old one's NAME. (As the city's first half: city_small.gd.)
##   NEW TO SEE: `doze`, not yet woken; `wake`; `fly`, a second death, for one struck down as it is thrown, and for one in three of the rest; held by
##   a great blow, bent under it. DEALT OUT, by its own number: which of three lists of colours. THE FALLEN: a tone darker and colder, then two.
##   WHAT FLIES LOOSE: the lantern, the net, the gurney, the broken marble, the dint in the floor (`loose`..., asked by act2/marks11, 12, 14, 15.gd).
extends RefCounted

static var CITY_TWO_ANEW := false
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
	if m.art == null or m.mgr == null or m.art.has_meta("two") or not str(m.kind) in KINDS or not WHO.has(str(m.art.name)):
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
