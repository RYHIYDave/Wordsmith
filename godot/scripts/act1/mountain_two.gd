## THE MOUNTAIN'S SECOND HALF ANEW: the Quarry Golem (6), the Cliff Crawler (7), the canyon scorpion (8), the twisted deer (9), the Eyespawn and the
## Drowned (10) painted again (src/art/mountain2_*.ts, baked by tools/godot_bake_mountain2.ts into assets/mountain2/). MOUNTAIN_TWO_ANEW, OFF till the
## yes; `--mountaintwo=1` for a run. With it off nothing here is reached. (Beside small_anew.gd, the first half, and as it does it.)
##   What they ARE is untouched: life, pace, reach, harm, sounds, their blows' moments: every list the game has of them is as long as it was and as fast,
##   and the figure keeps the old one's NAME, so that whatever asks a monster's figure by name has the answer it always had.
##   NEW BESIDE THOSE LISTS: `doze` and `wake`; `fly`, for one struck down as it is thrown and for one in three of the rest; held by a great blow, bent.
##   THREE LOOKS EACH, by its number: the same pictures in another list of colours (pal_<who>_<n>.png), so that they hold no more.
##   WHAT THEY THROW AND LEAVE is painted with them: the boulder and the glob in the figures' own lists, the rest in the figure two_marks (`stand`, `lie`).
extends RefCounted

static var MOUNTAIN_TWO_ANEW := false
const Ink := preload("res://scripts/dunefolk/ink.gd")
const DIR := "res://assets/mountain2"
## (its kind: the names of the figures the game draws it from today, and whom it is painted as)
const WHO := {
	"qgolem": [["qgolem", "qgolem4"], "golem"], "crawler": [["crawler", "centipede"], "crawler"], "scorpion": [["scorpion"], "scorpion"],
	"deer": [["deer"], "deer"], "spawn": [["spawn", "spawn4"], "spawn"], "drowned": [["drowned"], "drowned"],
}
const LOOKS := 3
const LAIN := [0.2, 0.7]
const COLDER := [Color(0.72, 0.72, 0.84), Color(0.5, 0.5, 0.66)]
const WAKES := 13.0 / 30.0
static var _info = null


## A lasting number of its own (0 to n - 1).
static func lot(m, n: int, salt := 0) -> int:
	return absi(hash(int(m.id) * 7919 + salt * 104729)) % n


## The colours of `who` in its look `n`, on the sprite that shows it. (One tinted by a word, or cut off by a block before it, has a copy of its own: put
## right here.)
static func ink(S: Sprite2D, who: String, n: int) -> void:
	var key := "two_%s_%d" % [who, n]
	var own: ShaderMaterial = Ink.ink(DIR, key, "pal_%s_%d" % [who, n])
	if S.material == null or not S.material.has_meta("figure") or S.material.get_meta("figure") != key or (S.material != own and not S.material.has_meta("cut")):
		S.material = own
	elif S.material.has_meta("cut"):
		S.material.set_shader_parameter("tint", Color(0, 0, 0, 0))


static func figure(mgr, baked: Script, name: String, who: String):
	var key := "two_" + who
	if not mgr._figures.has(key):
		if _info == null:
			_info = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/lists.json"))
		var fig = baked.new(DIR, key, _info, false, true)
		fig.name = name
		fig.set_meta("two", who)
		mgr._figures[key] = fig
	return mgr._figures[key]


## One just made (monster.gd setup).
static func dress(m) -> void:
	if m.art == null or m.mgr == null or m.art.has_meta("two") or not WHO.has(str(m.kind)) or not str(m.art.name) in WHO[str(m.kind)][0]:
		return
	m.art = figure(m.mgr, m.art.get_script(), m.art.name, WHO[str(m.kind)][1])
	m.set_meta("two", {"who": WHO[str(m.kind)][1], "look": lot(m, LOOKS, 2), "slept": m.state == "sleep", "woke": -1.0, "thrown": 0.0, "die": ""})


## What is shown of it now: `own` as its rules have it, or a list of these.
static func shown(m, own: Dictionary) -> Dictionary:
	if not m.art.has_meta("two") or not m.has_meta("two"):
		return own
	var d: Dictionary = m.get_meta("two")
	ink(m._sprite, d["who"], d["look"])
	var t: float = m._anim_t
	if m.dead:
		if d["die"] == "":
			d["die"] = "fly" if float(d["thrown"]) > 0.0 or lot(m, 3, 9) == 0 else "die"
		# (come to rest, a tone darker and colder, then two: never taken for what stands)
		var lain: float = t - m.art.length(d["die"])
		var k: Color = COLDER[1] if lain > LAIN[1] else (COLDER[0] if lain > LAIN[0] else Color.WHITE)
		m._sprite.modulate = Color(k.r, k.g, k.b, m._sprite.modulate.a)
		return {"list": d["die"], "i": int(t * m.art.fps(d["die"]))} if m._list == "die" else own
	# (struck down within a moment of being thrown is struck down thrown)
	d["thrown"] = 0.4 if not m.thrown.is_empty() else maxf(0.0, float(d["thrown"]) - m.get_process_delta_time())
	if not own.is_empty() or m.frozen_t > 0.0 or m.state == "rise":
		return own
	if m.stun_t > 0.0 or m.stagger_t > 0.0 or not m.thrown.is_empty():
		return {"list": "reel", "i": 2 if not m.thrown.is_empty() else 5}
	if m.state == "sleep":
		d["slept"] = true
		return {"list": "doze", "i": 0}
	if d["slept"]:
		d["slept"] = false
		d["woke"] = 0.0
	if float(d["woke"]) >= 0.0:
		var since: float = d["woke"]
		d["woke"] = since + m.get_process_delta_time()
		if since >= WAKES or not m._list in ["idle", "walk", "setOff"]:
			d["woke"] = -1.0
		else:
			return {"list": "wake", "i": int(since * 30.0)}
	return own


## One of its own pictures standing for a mark (act1/marks.gd _fig: the boulder, the glob): in the figure's own colours.
static func loose(S: Sprite2D, fig) -> void:
	if fig != null and fig.has_meta("two"):
		ink(S, fig.get_meta("two"), 0)
