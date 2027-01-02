## THE CITY'S SMALL ONES ANEW (floors 11 to 15): the Hushed (porter, goodwife, baker), the Silent Scribe, the King's Rat, the Hushed Reaper and
## Gleaner, the Hushed Patient (a man, a woman) and the Inkling painted again (src/art/city_*.ts; baked by tools/godot_bake_city.ts into
## assets/city_small). Behind CITY_SMALL_ANEW (`--citysmall=1`), OFF; with it off nothing here is reached.
##   What they ARE is untouched: life, pace, reach, harm, sounds, their blows' moments. A figure here has every list the old one has, as long
##   as it was; so whatever asks a monster's figure for a list has the answer it always had. The figure keeps the old one's NAME too.
##   NEW TO SEE: `doze`, not yet woken; `wake`, its first third of a second awake; `fly`, a second death, for one struck down as it is thrown,
##   and for one in three of the rest; held by a great blow, bent under it.
##   DEALT OUT, by its own number: which of three lists of colours its clothes (its fur) are in; which of two patients it is.
##   THE FALLEN: come to rest, a tone darker and colder, then two.
##   THEIR SHEETS ARE NUMBERS, one byte a dot, the colours beside them (dunefolk/ink.gd).
extends RefCounted

static var CITY_SMALL_ANEW: bool = preload("res://scripts/late_flags.gd").of("city_small", "CITY_SMALL_ANEW", false)
const Ink := preload("res://scripts/dunefolk/ink.gd")
const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/city_small"
## (the game's figure -> whom it is painted as; more than one: dealt out)
const WHO := {
	"hushed": ["porter"], "hushed_1": ["goodwife"], "hushed_2": ["baker"], "scribe": ["scribe"], "rat": ["rat"], "fieldhand": ["reaper"],
	"fieldhand_1": ["gleaner"], "patient": ["patient", "patientw"], "inkling": ["inkling"], "inkling4": ["inkling"],
}
const KINDS := ["hushed", "scribe", "rat", "fieldhand", "patient", "inkling"]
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
	if m.art == null or m.mgr == null or m.art.has_meta("city") or not str(m.kind) in KINDS or preload("res://scripts/hold_list.gd").held(str(m.kind)) or not WHO.has(str(m.art.name)):
		return
	var of: Array = WHO[str(m.art.name)]
	var who: String = of[lot(m, of.size(), 5)]
	var key := "city_" + who
	if not m.mgr._figures.has(key):
		var fig = m.art.get_script().new(DIR, key, info(), false, true)
		fig.name = m.art.name
		fig.set_meta("city", key)
		m.mgr._figures[key] = fig
	m.art = m.mgr._figures[key]
	m.city = {"key": key, "c": lot(m, int(info()[key]["colours"]), 2), "slept": m.state == "sleep", "woke": -1.0, "thrown": 0.0, "die": ""}


## What is shown of it now, in place of the list its rules set (`own`: what those of its own say already).
static func shown(m, own: Dictionary) -> Dictionary:
	if not m.art.has_meta("city"):
		m._sprite.material = null
		return own
	var d: Dictionary = m.city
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


## THE REAPER'S SICKLE AS IT FLIES (act2/marks13.gd): the one he had in his hand, as large, lying flat over the floor, turning: over the place
## the game has it, `high` its own lengths up.
static func sickle_flies(P, p: Dictionary, at: Vector2, high: float, t: float) -> void:
	const K := 72
	var s = p.get("fx_stand")
	if s == null or not is_instance_valid(s):
		s = P._film_sprite()
		s.texture = load(DIR + "/city_sickle.png")
		p["fx_stand"] = s
	var scr := Iso.to_screen(at.x, at.y)
	s.visible = true
	s.region_rect = Rect2((int(t * 40.0) % 16) * K, 0, K, K)
	s.position = Vector2(scr.x, (at.x + at.y) * 16.0)
	s.offset = Vector2(-K / 2.0, scr.y - (at.x + at.y) * 16.0 - K / 2.0 - high)
