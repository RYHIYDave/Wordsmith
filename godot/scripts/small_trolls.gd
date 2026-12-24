## THE TROLLS AND THE CULT'S TWO ANEW (floors 1 to 10): the troll brute, the red troll (a lair's guardian), the Troll Bannerman, the fire pot thrower
## and the Chanter painted again (src/art/troll_*.ts; baked by tools/godot_bake_trolls.ts into assets/small_trolls). Behind SMALL_TROLLS_ANEW
## (`--smalltrolls=1`), OFF; with it off nothing here is reached. (As the palace's: palace_small.gd.)
##   What they ARE is untouched: life, pace, reach, harm, sounds, their blows' moments. A figure here has every list the old one has, as long
##   as it was, and keeps the old one's NAME. The trolls are painted from eight true sides, the two of the cult from four.
##   NEW TO SEE: `doze`, not yet woken (sat on the floor); `wake`, its first third of a second awake; `fly`, for one struck down as it is thrown, and
##   for one in three of the rest; held by a great blow, bent under it (the trolls' `held`, the others' `reel`); the pot in the air and its shards.
##   DEALT OUT, by its own number: which of three lists of colours. THE FALLEN: come to rest, a tone darker and colder, then two.
extends RefCounted

static var SMALL_TROLLS_ANEW := false
const Ink := preload("res://scripts/dunefolk/ink.gd")
const DIR := "res://assets/small_trolls"
## (the game's figure -> whom it is painted as; more than one: dealt out)
const WHO := {"brute": "brute", "brute4": "brute", "brute4k": "brute", "guardian": "guard", "guardian4": "guard", "chieftain": "chief", "chief4": "chief", "chief4k": "chief", "firepot": "firepot", "chanter": "chanter"}
const KINDS := ["brute", "chieftain", "firepot", "chanter"]
## (how high its head is, game pixels over the floor: where its bar and its name stand)
const TOPS := {"brute": 41.0, "guard": 57.0, "chief": 56.0, "firepot": 42.0, "chanter": 34.0}
const LAIN := [0.2, 0.7]
const WAKES := 13.0 / 30.0
static var _info = null


## A lasting number of its own (0 to n - 1).
static func lot(m, n: int, salt := 0) -> int:
	return absi(hash(int(m.id) * 7919 + salt * 104729)) % n


static func info() -> Dictionary:
	if _info == null:
		_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
	return _info


## One just made (monster.gd setup): its pictures the new ones.
static func dress(m) -> void:
	if m.art == null or m.mgr == null or m.art.has_meta("trolls") or not str(m.kind) in KINDS or not WHO.has(str(m.art.name)):
		return
	var key: String = "troll_" + str(WHO[str(m.art.name)])
	if not m.mgr._figures.has(key):
		var fig = m.art.get_script().new(DIR, key, info(), false, true)
		fig.name = m.art.name
		fig.set_meta("trolls", key)
		m.mgr._figures[key] = fig
	m.art = m.mgr._figures[key]
	m.trolls = {"key": key, "c": lot(m, int(info()[key]["colours"]), 2), "slept": m.state == "sleep", "woke": -1.0, "thrown": 0.0, "die": ""}


## What is shown of it now, in place of the list its rules set (`own`: what those of its own say already).
static func shown(m, own: Dictionary) -> Dictionary:
	if not m.art.has_meta("trolls"):
		m._sprite.material = null
		return own
	var d: Dictionary = m.trolls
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
		return {"list": "held" if art.has("held") else "reel", "i": 2 if not m.thrown.is_empty() else 5}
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


# --------------------------------------------------------------------------------------------------- THE POT IN THE AIR, AND WHAT IS LEFT OF IT (act1/marks.gd)
const LOOSE := Vector2(96, 72)
const FIRE := Vector2(160, 136)
const FIRE_AT := Vector2(80, 88)
static var _loose: Texture2D = null
static var _fire: Texture2D = null


## The pot `p` in flight at `w` (tiles, and how high): turning over, its fuse streaming behind it (flying to the left, turned over).
static func pot_flies(P, p: Dictionary, w: Vector3, spin: float) -> void:
	var left := float(p["fx"]) - float(p["fy"]) < 0.0
	_put(P, p, "fx_tpot", posmod(floori(float(p["t"]) * 8.0 * spin), 8), Vector2(w.x, w.y), 0.0, w.z, left)


## Down: a burst of torn fire, then the floor burning, low where the hero stands and higher round its edge, and dying down (`k`: how much of it is left, by the rules' own
## clock); its shards lie there while it burns.
static func pot_lies(P, p: Dictionary, since: float, k: float) -> void:
	var s = p.get("fx_tpot")
	if s != null and is_instance_valid(s):
		s.visible = false
	var i := floori(since * 22.0)
	if i >= 9:
		i = (9 if k > 1.0 else 17) + posmod(floori(since * 12.0), 8)
	for row in 2:
		var f = _put(P, p, ["fx_tfire0", "fx_tfire1"][row], 0, Vector2(p["x"], p["y"]), [-1.3, 0.9][row], 0.0, false)
		if f != null:
			f.texture = _fire
			if f.material == null:
				f.material = Ink.ink(DIR, "fire")
			f.region_rect = Rect2(i * FIRE.x, row * FIRE.y, FIRE.x, FIRE.y)
			f.offset += Vector2(48.0, 44.0) - FIRE_AT
			f.visible = k > 0.35
	_put(P, p, "fx_tshard", 8 + mini(6, floori(since * 24.0)), Vector2(p["x"], p["y"]), 0.03, 0.0, false)
	if p.has("fx_tshard"):
		p["fx_tshard"].modulate.a = clampf(k, 0.0, 1.0)


static func _put(P, p: Dictionary, key: String, i: int, at: Vector2, before: float, high: float, flip: bool):
	if P.stands == null:
		return null
	if _loose == null:
		_loose = load(DIR + "/loose.png")
		_fire = load(DIR + "/fire.png")
	var s = p.get(key)
	if s == null or not is_instance_valid(s):
		s = P._film_sprite()
		s.texture = _loose
		p[key] = s
	var scr: Vector2 = P.Iso.to_screen(at.x, at.y)
	var depth := at.x + at.y + before
	s.visible = true
	s.region_rect = Rect2(i * LOOSE.x, 0, LOOSE.x, LOOSE.y)
	s.flip_h = flip
	s.position = Vector2(scr.x, depth * 16.0)
	s.offset = Vector2(-48.0, -44.0 + scr.y - depth * 16.0 - 2.0 * high)
	return s
