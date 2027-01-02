## THE PALACE'S SMALL ONES ANEW (floors 16 to 20): the Wild Swan, the Hushed Groom and the Hushed Gardener, the Lady-in-Waiting, the Silent Order
## (17's guests, 19's armed last, 20's last masks) and the Royal Shadows painted again (src/art/palace_*.ts; baked by tools/godot_bake_palace.ts
## into assets/palace_small). Behind PALACE_SMALL_ANEW (`--palacesmall=1`), OFF; with it off nothing here is reached.
##   What they ARE is untouched: life, pace, reach, harm, sounds, their blows' moments. A figure here has every list the old one has, as long
##   as it was, and keeps the old one's NAME. (As the city's: city_small.gd.)
##   NEW TO SEE: `doze`, not yet woken (a shadow lies flat on the floor with nobody over it); `wake`, its first third of a second awake; `fly`, for
##   one struck down as it is thrown, and for one in three of the rest; held by a great blow, bent under it; the swan's `run`, its charge.
##   DEALT OUT, by its own number: which list of colours its clothes are in; which of two swans it is (one has a torn wing).
##   THE FALLEN: come to rest, a tone darker and colder, then two.
extends RefCounted

static var PALACE_SMALL_ANEW: bool = preload("res://scripts/late_flags.gd").of("palace_small", "PALACE_SMALL_ANEW", false)
const Ink := preload("res://scripts/dunefolk/ink.gd")
const DIR := "res://assets/palace_small"
## (the game's figure -> whom it is painted as; more than one: dealt out)
const WHO := {
	"swan": ["swan", "swant"], "gardener": ["gardener"], "groom": ["groom"], "lady": ["lady"],
	"order": ["guest"], "order_1": ["armed"], "order_2": ["mask"],
	"rshadow": ["princess"], "rshadow_1": ["prince"], "rshadow_2": ["queen"], "rshadow_3": ["king"],
}
const KINDS := ["swan", "gardener", "groom", "lady", "order", "rshadow"]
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
	if m.art == null or m.mgr == null or m.art.has_meta("palace") or not str(m.kind) in KINDS or preload("res://scripts/hold_list.gd").held(str(m.kind)) or not WHO.has(str(m.art.name)):
		return
	var of: Array = WHO[str(m.art.name)]
	var key: String = "palace_" + str(of[lot(m, of.size(), 5)])
	if not m.mgr._figures.has(key):
		var fig = m.art.get_script().new(DIR, key, info(), false, true)
		fig.name = m.art.name
		fig.set_meta("palace", key)
		m.mgr._figures[key] = fig
	m.art = m.mgr._figures[key]
	m.palace = {"key": key, "c": lot(m, int(info()[key]["colours"]), 2), "slept": m.state == "sleep", "woke": -1.0, "thrown": 0.0, "die": ""}


## What is shown of it now, in place of the list its rules set (`own`: what those of its own say already).
static func shown(m, own: Dictionary) -> Dictionary:
	if not m.art.has_meta("palace"):
		m._sprite.material = null
		return own
	var d: Dictionary = m.palace
	var colours := "%s-c%d" % [d["key"], d["c"]]
	var t: float = m._anim_t
	var out := own
	if m.dead:
		if d["die"] == "":
			d["die"] = "fly" if m.art.has("fly") and (float(d["thrown"]) > 0.0 or (m.kind != "rshadow" and lot(m, 3, 9) == 0)) else "die"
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
	# (THE SWAN'S CHARGE, act3/swan.gd: its rules quicken its waddle; here it runs)
	if m._list == "walk" and art.has("run") and m.h2 != null and float(m.h2.a1.get("ch", 0.0)) > 0.0:
		return {"list": "run", "i": int(t * art.fps("run")) % art.count(0, "run")}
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
