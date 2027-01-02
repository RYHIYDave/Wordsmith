## THE FLESHMANCER'S NEW FIGHT (docs/audit/2026-12-23/flesh-fight/: his ten moves, drawn first): THE SWITCH, his pictures, what is held of them.
## OFF till the owner's yes; `--fleshfight=1` turns it on for a run (main.gd). It needs FLESH_ANEW (fleshmancer_anew.gd): with either off, he fights as
## he does today, to the dot. His rules: flesh_fight_rules.gd; his bodies, cords, the hand that walks, the heart: flesh_fight_things.gd; what lies on the
## floor and stands in the hall: flesh_fight_fx.gd. His painter: src/art/fleshmancer_fight.ts, _moves.ts (baked by tools/flesh_fight_bake.ts, _props.ts).
extends RefCounted

const Anew := preload("res://scripts/fleshmancer_anew.gd")
const DRAWN := "flesh_fight"
static var FLESH_FIGHT: bool = preload("res://scripts/late_flags.gd").of("flesh_fight", "FLESH_FIGHT", false)
## (HE WITH ONE GREAT ARM IS ANOTHER BODY, off: pictures and rules of its own: flesh_onearm.gd ONE_ARM)
const OneArm := preload("res://scripts/flesh_onearm.gd")

## (his top as he stands, game pixels: over it go his bar and his runes; each of his lists that is higher, by how much)
const TOP := 80.0
const HIGH := {"arm": 44.0, "armB": 44.0, "armT": 30.0, "armTB": 30.0, "rib": 24.0, "takes": 14.0, "burst": 48.0, "puts": 24.0, "idle2": 9.0, "walk2": 9.0, "calls": 18.0, "shakes": 36.0, "slapL": 60.0, "slapR": 60.0, "slap1": 60.0, "idle1": 7.0, "walk1": 9.0}
const KEEP_MS := 700
static var _lists = null


static func on() -> bool:
	return FLESH_FIGHT and Anew.FLESH_ANEW


## His rules as his fight begins (monster.gd setup); null: today's.
static func rules() -> Variant:
	if on() and OneArm.ONE_ARM:
		return load("res://scripts/flesh_onearm_staff.gd").new()
	return load("res://scripts/flesh_fight_rules.gd").new() if on() else null


static func lists_of() -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/%s_lists.json" % DRAWN))[DRAWN]
	return _lists


## What he may show next, held while he is near: what he does now from the side he is seen from and the two beside it; of his moves, what may come next.
static func hold(m) -> void:
	if m.art.name == OneArm.DRAWN:
		OneArm.hold(m)
		return
	m.art.keep_ms = KEEP_MS
	var ai = m.h2
	if ai == null or not ai.has_method("next_lists"):
		return
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	for l in ai.next_lists():
		m.art.want(l, here)
	for turn in [PI / 4.0, -PI / 4.0]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want(ai.stand_list(), m.art.side_of(f.x, f.y)[0])
