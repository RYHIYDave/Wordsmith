## THE CRIER PAINTED ANEW (floor 11's boss): the switch, his pictures, his list of colours. OFF till the owner's yes; `--crieranew=1` turns it on for
## a run (main.gd). His painter and his moves: src/art/crier_anew.ts, _moves.ts (baked by tools/crier_anew_bake.ts); what he sends out:
## act2/crier_anew_marks.gd. His rules, their times, reaches and numbers are act2/crier.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

const DRAWN := "crier_anew"
const NEXT := "crier_anew_entrance"
const LISTS := "res://assets/monsters/crier_anew_lists.json"

static var CRIER_ANEW := false

## The top of him as he stands, game pixels from the floor (the crown of his hat): over it go his bar, his runes, the word he holds.
const TOP := 62.0
const HIGH := {"attack": 12.0, "shout": 38.0, "proclaim": 24.0, "crowd": 42.0}
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 1100
static var _lists = null
static var _inks := {}


static func top(sprite: CanvasItem, _name := "") -> float:
	return float(sprite.get_meta("top", TOP))


## The figure he is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return DRAWN if CRIER_ANEW and figure == "crier" else figure


static func lists_of(_name := "") -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(LISTS))[DRAWN]
	return _lists


## HIS PICTURES ARE ONE BYTE A DOT, each a place in a list of 256 colours: a quarter of the memory. This looks the colour up; and leaves out what
## raised ground stands before, as hide_clip.gd's own does (`pts`, `n`: HideClip.apply sets them on it).
static func ink(list: String) -> ShaderMaterial:
	if not _inks.has(list):
		_inks[list] = load(list)
	return All.ink(_inks[list])


## The look-up put on what shows him (monster.gd), and taken off it when it shows another figure.
static func dress(sprite: CanvasItem, art, list := "") -> void:
	# (his bar and his runes ride up out of his way as he hauls his cane or his lens up: `top`)
	sprite.set_meta("top", lerpf(top(sprite), TOP + float(HIGH.get(list, 0.0)), 0.18))
	var mine: bool = art != null and (art.name == DRAWN or art.name == NEXT)
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine and (not has or str(sprite.get_meta("ink_of", "")) != art.name):
		sprite.material = ink("res://assets/monsters/%s_ink.png" % art.name)
		sprite.set_meta("ink_of", art.name)
	elif has and not mine:
		sprite.material = null


## What he may show next, held while he is near (monsters.gd): his stand, march and being struck from the side he is seen from and the two beside it (he
## turns as the hero goes round him); his moves from the side he is seen from, his shout from the four he may shout down his square; his death once he
## is low.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	if m.h2 != null and m.h2.act != null:
		# (in a move he turns no more: only it, and what comes after it)
		m.art.want("idle", here)
		return
	for l in ["idle", "attack"]:
		m.art.want(l, here)
	# (a move with a wait on it only as its wait runs out: act2/crier.gd ACTS)
	var soon := func(i: int) -> bool: return m.h2 == null or m.h2.cds.size() <= i or float(m.h2.cds[i]) < 1.2
	if soon.call(2):
		m.art.want("proclaim", here)
	if soon.call(3):
		m.art.want("crowd", here)
	# (down his square along the floor's way nearest the hero: crier.gd axis)
	var ax: Vector2 = Vector2(signf(m.face.x), 0.0) if absf(m.face.x) >= absf(m.face.y) else Vector2(0.0, signf(m.face.y))
	if soon.call(1):
		m.art.want("shout", m.art.side_of(ax.x, ax.y)[0])
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.12:
		m.art.want("die", here)


## Each picture of a boss of this kind (monster.gd _show, by anew.gd): list `list`, its frame `i`.
static func shows(m, _shown: String, _i: int) -> void:
	dress(m._sprite, m.art, m._list)
