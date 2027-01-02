## THE PHYSICIAN PAINTED ANEW (floor 14's boss): the switch, his pictures, his list of colours. OFF till the owner's yes; `--physiciananew=1` turns it
## on for a run (main.gd). His painter and his moves: src/art/physician_anew.ts, _moves.ts (baked by tools/physician_anew_bake.ts); what he sends out:
## act2/ph_anew_marks.gd. His rules, their times, reaches and numbers are act2/physician.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

const DRAWN := "physician_anew"
const NEXT := "physician_anew_next"
## (and of the new fight, his needle in the place of the cane: src/art/physician_fight_next.ts)
const NEXT_FIGHT := "physician_fight_next"
const LISTS := "res://assets/monsters/physician_anew_lists.json"
const Fight := preload("res://scripts/physician_fight.gd")
const Lens := preload("res://scripts/physician_anew_lens.gd")

static var PHYSICIAN_ANEW: bool = preload("res://scripts/late_flags.gd").of("physician_anew", "PHYSICIAN_ANEW", false)

## The top of him as he stands, game pixels from the floor (the crown of his hat): over it go his bar, his runes, the word he holds.
const TOP := 50.0
const HIGH := {"draw": 6.0, "operate": 25.0, "rounds": 8.0, "attack": 8.0}
## The word he drew, over the crown of his hat (act2/physician.gd HELD "up", for one a quarter taller).
const WORD_UP := 72.0
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 2500
static var _lists = null
static var _inks := {}


static func top(sprite: CanvasItem, _name := "") -> float:
	return float(sprite.get_meta("top", TOP))


## Where his lens is `t` seconds into his look or his operation, as his pictures hold it (tiles before him, tiles to his left, dots up).
static func lens_at(move: String, t: float) -> Vector3:
	var L: Array[Vector3] = Lens.OPERATE if move == "operate" else Lens.DIAGNOSE
	return L[clampi(floori(t * 30.0 + 1e-6), 0, L.size() - 1)]


## The figure he is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	# (HIS NEW FIGHT, off: its own pictures of him: physician_fight.gd)
	if figure == "physician" and Fight.on():
		return Fight.DRAWN
	return DRAWN if PHYSICIAN_ANEW and figure == "physician" else figure


static func lists_of(name := "") -> Variant:
	if name == Fight.DRAWN:
		return Fight.lists_of()
	if _lists == null:
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(LISTS))[DRAWN]
	return _lists


## HIS PICTURES ARE ONE BYTE A DOT, each a place in a list of 256 colours: a quarter of the memory. This looks the colour up; and leaves out what
## raised ground stands before, as hide_clip.gd's own does (`pts`, `n`: HideClip.apply sets them on it).
static func ink(list: String, own := All.PLAIN) -> ShaderMaterial:
	if not _inks.has(list):
		_inks[list] = load(list)
	return All.ink(_inks[list], own)


## The look-up put on what shows him (monster.gd), and taken off it when it shows another figure.
static func dress(sprite: CanvasItem, art, list := "") -> void:
	# (his bar and his runes ride up out of his way as he hauls his cane or his lens up: `top`)
	var new: bool = art != null and art.name == Fight.DRAWN
	sprite.set_meta("top", lerpf(top(sprite), Fight.TOP + float(Fight.HIGH.get(list, 0.0)) if new else TOP + float(HIGH.get(list, 0.0)), 0.18))
	# (his entrance's pictures have their own colours: only his fight's are looked up)
	var mine: bool = art != null and (art.name == DRAWN or new)
	# (his new fight: what is in his glass is its colour)
	var of := "" if art == null else (str(art.name) + (":" + str(sprite.get_meta("juice", "")) if new else ""))
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine and (not has or str(sprite.get_meta("ink_of", "")) != of):
		sprite.material = ink(Fight.ink(str(sprite.get_meta("juice", ""))), Fight.LIT) if new else ink("res://assets/monsters/%s_ink.png" % art.name)
		sprite.set_meta("ink_of", of)
	elif has and not mine:
		sprite.material = null


## What he may show next, held while he is near (monsters.gd): his stand, walk and being struck from the side he is seen from and the two beside it (he
## turns as the hero goes round him); his moves from the side he is seen from; his death once he is low.
static func hold(m) -> void:
	if m.art.name == Fight.DRAWN:
		Fight.hold(m)
		return
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	if m.h2 != null and m.h2.act != null:
		# (in a move he turns no more: only it, and what comes after it)
		m.art.want("idle", here)
		if m.h2.act["i"] == 2:
			m.art.want("operate", here)
			# (and as the light sees him, for his shadow)
			m.art.want("operate", m.art.side_of(1.0, 1.0)[0])
	else:
		for l in ["idle", "attack", "draw", "diagnose", "rounds"]:
			m.art.want(l, here)
		for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
			var f: Vector2 = m.face.rotated(turn)
			m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.3:
		m.art.want("die", here)


## Each picture of a boss of this kind (monster.gd _show, by anew.gd): list `list`, its frame `i`.
static func shows(m, _shown: String, _i: int) -> void:
	dress(m._sprite, m.art, m._list)
