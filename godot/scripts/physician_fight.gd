## THE PHYSICIAN'S NEW FIGHT (floor 14; the owner's yes to its drawing, docs/audit/2026-12-23/physician-fight/fight_drawn.png: "Yes, the new moves"): the
## switch and his pictures. OFF; `--physicianfight=1` turns it on for a run (main.gd), and with it the figure painted anew (physician_anew.gd
## PHYSICIAN_ANEW), which it stands on. His rules: act2/ph_fight.gd; what stands and lies in his hall (beds, lamp, broken boards, leeches): act2/ph_hall.gd;
## his painter: src/art/physician_fight.ts, baked by tools/physician_fight_bake.ts.
extends RefCounted

static var PHYSICIAN_FIGHT := false

const DRAWN := "physician_fight"
const LISTS := "res://assets/monsters/physician_fight_lists.json"
const KEYS := "res://assets/monsters/physician_fight_keys.json"
const RULES := "res://scripts/act2/ph_fight.gd"
## The crown of his hat over the floor, game pixels, standing; in a list, that much more (or less).
const TOP := 52.0
const HIGH := {"rap": 14.0, "clubhit": 12.0, "clubidle": 8.0, "clubwalk": 8.0, "die": 10.0, "ratrun": -26.0, "ratidle": -26.0, "op": -4.0, "push": 2.0}
static var _lists = null
static var _keys = null


static func on() -> bool:
	return PHYSICIAN_FIGHT and load("res://scripts/physician_anew.gd").PHYSICIAN_ANEW


static func flags(arg: Callable) -> void:
	if arg.call("physicianfight") != "":
		PHYSICIAN_FIGHT = arg.call("physicianfight") == "1"
		if PHYSICIAN_FIGHT:
			load("res://scripts/physician_anew.gd").PHYSICIAN_ANEW = true


static func lists_of() -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(LISTS))[DRAWN]
	return _lists


## Where the middle of his glass, the needle's point and his lens are in a picture of his: [mid, tip, lens], dots from his floor point; [] if he has none.
static func keys_of(list: String, side: int, i: int) -> Array:
	if _keys == null:
		_keys = JSON.parse_string(FileAccess.get_file_as_string(KEYS))
	var L = _keys.get(list)
	if L == null or side >= L.size() or L[side] == null or i >= L[side].size() or L[side][i] == null:
		return []
	var q: Array = L[side][i]
	return [Vector2(q[0], q[1]), Vector2(q[2], q[3]), Vector2(q[4], q[5])]


## The list of colours he is looked up in: what is in the glass `juice` ("", "red", "green", "blue").
static func ink(juice: String) -> String:
	return "res://assets/monsters/%s_ink%s.png" % [DRAWN, "" if juice == "" else "_" + juice]


static func hold(m) -> void:
	m.art.keep_ms = 3000
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	for l in ["idle", "rap", "needle", "lens"]:
		m.art.want(l, here)
	var h = m.h2
	if h != null and h.get("dose") != null:
		if h.dose == "red" or h.act != null:
			m.art.want("clubidle", here)
			m.art.want("clubhit", here)
			m.art.want("ratrun", here)
		if h.half:
			for l in ["fling", "push", "op"]:
				m.art.want(l, here)
	if m.life < m.max_life * 0.25:
		for s in [4, 7]:
			m.art.want("die", s)
