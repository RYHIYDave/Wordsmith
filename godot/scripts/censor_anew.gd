## THE CENSOR PAINTED ANEW (floor 15's boss): the switch, his pictures, his list of colours, the five strokes that hang about him, and what his ink does
## to the hall. OFF till the owner's yes; `--censoranew=1` turns it on for a run (anew.gd). His painter and his moves: src/art/censor_anew.ts, _moves.ts
## (baked by tools/censor_anew_bake.ts); what he lays on the floor: act2/censor_anew_marks.gd. His rules, their times, reaches and numbers are
## act2/censor.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

const DRAWN := "censor_anew"
const LISTS := "res://assets/monsters/censor_anew_lists.json"
const Hall := "res://scripts/censor_anew_hall.gd"

static var CENSOR_ANEW: bool = preload("res://scripts/late_flags.gd").of("censor_anew", "CENSOR_ANEW", false)
## IN THE LIGHT, off (`--censorlight=1`; it goes on with his new fight, anew.gd new_fights): once he has struck out the light his hall is wet slate and not black, his ink
## shines, the faces about his head are bone white, a face's look lights whom it falls on, the flood stands up, he dries and flakes: censor_anew_hall.gd, act2/censor_fight_marks.gd.
static var IN_LIGHT: bool = preload("res://scripts/late_flags.gd").of("censor_anew", "IN_LIGHT", false)
## (his fight is told of every blow of the hero's, where it fell and how wide: hero.gd; empty while there is none)
static var struck_at := Callable()


## (which move of the hero's it was, 0 his tap, 1 his hold, 2 his swipe; -1, not told)
static var move := -1

static func blow_at(at: Vector2, rad: float, i := -1) -> void:
	if struck_at.is_valid():
		move = i
		struck_at.call(at, rad)

## The top of him as he stands, game pixels from the floor (the highest face of his fan): over it go his bar, his runes, the word he holds.
const TOP := 71.0
const HIGH := {"attack": 3.0, "redact": 16.0, "hush": 6.0, "strike": -4.0}
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 1300
static var _lists = null
static var _inks := {}


static func top(sprite: CanvasItem, _name := "") -> float:
	return float(sprite.get_meta("top", TOP))


## The figure he is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return DRAWN if CENSOR_ANEW and figure == "censor" else figure


static func lists_of(_name := "") -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(LISTS))[DRAWN]
	return _lists


## HIS PICTURES ARE ONE BYTE A DOT, each a place in a list of 256 colours (anew.gd ink).
static func ink(list: String) -> ShaderMaterial:
	if not _inks.has(list):
		_inks[list] = load(list)
	return All.ink(_inks[list])


static func dress(sprite: CanvasItem, art, list := "") -> void:
	sprite.set_meta("top", lerpf(top(sprite), TOP + float(HIGH.get(list, 0.0)), 0.18))
	var mine: bool = art != null and art.name == DRAWN
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine and not has:
		sprite.material = ink("res://assets/monsters/%s_ink.png" % DRAWN)
	elif has and not mine:
		sprite.material = null


## WHERE THE HAIR OF HIS BRUSH IS NOW, from his feet, the picture's dots (tools/censor_anew_bake.ts: x, y of every picture, side by side).
static var _brush = null

static func brush(m) -> Vector2:
	if _brush == null:
		_brush = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/monsters/censor_anew_brush.json"))
	var all = _brush.get(m._list)
	if all == null or m.art == null or m.art.name != DRAWN:
		return Vector2(0, -110)
	var row: Array = all[m.art.side_of(m.face.x, m.face.y)[0]]
	var n := row.size() / 2
	var i := int(m._anim_t * m.art.fps(m._list))
	i = i % n if m._list in ["idle", "walk"] else clampi(i, 0, n - 1)
	return Vector2(row[i * 2], row[i * 2 + 1])


## What he may show next, held while he is near (monsters.gd): his stand, walk and being struck from the side he is seen from and the two beside it; his
## moves from the side he is seen from; his death once he is low.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	m.art.want("idle", here)
	if m.h2 != null and m.h2.act == null:
		# (he turns to the hero as he begins one)
		if m.mgr != null and m.mgr.hero != null and is_instance_valid(m.mgr.hero):
			var to: Vector2 = m.mgr.hero.world - m.world
			here = m.art.side_of(to.x, to.y)[0]
		# (his cut always; of the others those he may begin within a moment)
		m.art.want("attack", here)
		if m.h2.has_method("soon") and m.h2.cds.size() > 0:
			for list in m.h2.soon():
				m.art.want(list, here)
		for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
			var f: Vector2 = m.face.rotated(turn)
			m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.2:
		m.art.want("die", here)


## Each picture of him (monster.gd _show, by anew.gd).
static func shows(m, _shown: String, _i: int) -> void:
	dress(m._sprite, m.art, m._list)
	var s: Sprite2D = m._sprite
	if m.art == null or m.art.name != DRAWN:
		if s.has_meta("strokes") and is_instance_valid(s.get_meta("strokes")):
			s.get_meta("strokes").queue_free()
			s.remove_meta("strokes")
		return
	if not m.dead and (not s.has_meta("strokes") or not is_instance_valid(s.get_meta("strokes"))):
		var st = load("res://scripts/censor_anew_strokes.gd").new()
		st.m = m
		s.add_child(st)
		s.set_meta("strokes", st)
	if not m.has_meta("censor_hall"):
		var h = load(Hall).new()
		h.m = m
		m.set_meta("censor_hall", h)
		m.mgr.add_child(h)
