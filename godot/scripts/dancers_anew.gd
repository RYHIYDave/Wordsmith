## THE DANCERS AND THE SHADES ANEW (floors 17, 18, 20): the masked dancers (four bodies: the hare and the heron, the Moon and the bull; six rooms'
## colours), the hero's Reflections (his new body in a mirror broken into nine pieces), the Hushed Shape and the Rime Shade painted again
## (src/art/dancers_anew.ts, shades_anew.ts, reflections_broken.ts; baked by tools/godot_bake_dancers.ts into assets/dancers_small). Behind
## DANCERS_ANEW (`--dancersanew=1`), OFF; with it off nothing here is reached.
##   What they ARE is untouched: life, pace, reach, harm, sounds, their blows' moments. A figure here has every list the old one has, as long
##   as it was, and keeps the old one's NAME. (As the palace's: palace_small.gd.)
##   NEW TO SEE: `doze`, not yet woken (a dancer still waltzes with his partner; alone, he sleeps in a bow); `wake`, its first third of a second
##   awake; `fly`, for one struck down as it is thrown, and for one in three of the rest; held by a great blow, bent under it.
##   DEALT OUT, by its own number: which list of colours it is in (a dancer always in his room's).
##   THE FALLEN: come to rest, a tone darker and colder, then two.
extends RefCounted

static var DANCERS_ANEW: bool = preload("res://scripts/late_flags.gd").of("dancers_anew", "DANCERS_ANEW", false)
const Ink := preload("res://scripts/dunefolk/ink.gd")
const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/dancers_small"
const KINDS := ["dancer", "reflection", "hshape", "rshade"]
## (a dancer's form is his room twice, and one for the gentleman: every other room the other pair)
const BODY := [["hare", "heron"], ["moon", "bull"]]
const LOTS := 3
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


## Whom the game's figure `of` is painted as, and the first of its lists of colours; "" none.
static func who(of: String) -> Array:
	var form := int(of.get_slice("_", 1)) if of.contains("_") else 0
	match of.get_slice("_", 0):
		"dancer":
			var room := form >> 1
			return ["dance_" + str(BODY[room % 2][form % 2]), (room >> 1) * LOTS]
		"reflection":
			return ["dance_refl%d" % form, 0]
		"hshape":
			return ["dance_shape", 0]
		"rshade":
			return ["dance_rime", 0]
	return ["", 0]


## One just made (monster.gd setup): its pictures the new ones.
static func dress(m) -> void:
	if m.art == null or m.mgr == null or m.art.has_meta("dance") or not str(m.kind) in KINDS or preload("res://scripts/hold_list.gd").held(str(m.kind)):
		return
	var w := who(str(m.art.name))
	var key: String = w[0]
	if key == "" or not info().has(key):
		return
	# (each of the game's figures its own, under its own name, though two of one body are read from one file)
	var mine := "%s:%s" % [key, m.art.name]
	if not m.mgr._figures.has(mine):
		var fig = m.art.get_script().new(DIR, key, info(), false, true)
		fig.name = m.art.name
		fig.set_meta("dance", key)
		m.mgr._figures[mine] = fig
	m.art = m.mgr._figures[mine]
	m.dance = {"key": key, "c": int(w[1]) + lot(m, LOTS, 2), "slept": m.state == "sleep", "woke": -1.0, "thrown": 0.0, "die": ""}


## What is shown of it now, in place of the list its rules set (`own`: what those of its own say already).
static func shown(m, own: Dictionary) -> Dictionary:
	if not m.art.has_meta("dance"):
		m._sprite.material = null
		return own
	var d: Dictionary = m.dance
	var colours := "%s-c%d" % [d["key"], d["c"]]
	var t: float = m._anim_t
	var out := own
	if m.dead:
		if d["die"] == "":
			d["die"] = "fly" if m.art.has("fly") and (float(d["thrown"]) > 0.0 or lot(m, 3, 9) == 0) else "die"
		if m._list == "die" and not own.has("hide"):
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
		# (a Reflection's is called `struck`: it never had a `reel`, and the rules ask whether there is one)
		return {"list": "reel" if art.has("reel") else "struck", "i": 2 if not m.thrown.is_empty() else 5}
	if m.state == "sleep":
		d["slept"] = true
		return {"list": "doze", "i": int(t * art.fps("doze")) % art.count(0, "doze")}
	if d["slept"]:
		d["slept"] = false
		d["woke"] = 0.0 if art.has("wake") else -1.0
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


## WHAT IS SHUT ROUND THE HERO (marks20.gd): `dance_coils` the Shape's arms, in its own slates; `dance_ice` the Rime Shade's ice over his legs: the
## far half behind him, the near before; `k` the picture, -1 none any more.
static var _round := {}


static func round_him(P, p: Dictionary, what: String, k: int, at: Vector2) -> void:
	if P.stands == null:
		return
	if not _round.has(what):
		_round[what] = preload("res://scripts/baked_figure.gd").new(DIR, what, info())
	for h in [["fx_far", "far", -0.04], ["fx_near", "near", 0.04]]:
		var s = p.get(h[0])
		if s == null or not is_instance_valid(s):
			if k < 0:
				continue
			s = P._film_sprite()
			s.region_enabled = false
			p[h[0]] = s
		s.visible = k >= 0
		if k < 0:
			continue
		var f: Dictionary = _round[what].frame(1.0, 0.0, h[1], k)
		var scr := Iso.to_screen(at.x, at.y)
		var depth: float = at.x + at.y + float(h[2])
		s.texture = f["tex"]
		ink(s, what + "-c0")
		s.position = Vector2(scr.x, depth * 16.0)
		s.offset = Vector2(f["offset"]) + Vector2(0.0, scr.y - depth * 16.0)


## Over the tips of what they wear, game pixels from the floor under them (bars_by_figure.gd); -1: as it was.
const TOPS := {"dance_hare": 43.0, "dance_heron": 41.0, "dance_moon": 40.0, "dance_bull": 40.0, "dance_shape": 38.0, "dance_rime": 40.0}


static func top_of(of: String) -> float:
	return -1.0 if preload("res://scripts/hold_list.gd").held(of) else float(TOPS.get(who(of)[0], -1.0))
