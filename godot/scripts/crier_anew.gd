## THE CRIER PAINTED ANEW (floor 11's boss): the switch, his pictures, his list of colours. OFF till the owner's yes; `--crieranew=1` turns it on for
## a run (main.gd). His painter and his moves: src/art/crier_anew.ts, _moves.ts (baked by tools/crier_anew_bake.ts); what he sends out:
## act2/crier_anew_marks.gd. His rules, their times, reaches and numbers are act2/crier.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

const DRAWN := "crier_anew"
const NEXT := "crier_anew_entrance"
## (and of the new fight, the great bell on his back: tools/crier_fight_scene_bake.ts)
const NEXT_FIGHT := "crier_fight_entrance"
const LISTS := "res://assets/monsters/crier_anew_lists.json"

static var CRIER_ANEW: bool = preload("res://scripts/late_flags.gd").of("crier_anew", "CRIER_ANEW", false)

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
	return (FIGHT if fights() else DRAWN) if CRIER_ANEW and figure == "crier" else figure


## (HIS NEW FIGHT, off: act2/crier_fight.gd; his pictures for it, his body and its layers)
const FIGHT := "crier_fight"
static func fights() -> bool:
	return load("res://scripts/act2/crier_fight.gd").CRIER_FIGHT


static func lists_of(name := "") -> Variant:
	if name == FIGHT:
		return JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/crier_fight_lists.json"))[FIGHT]
	if _lists == null:
		_lists = JSON.parse_string(preload("res://scripts/ink.gd").words(LISTS))[DRAWN]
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
	var mine: bool = art != null and (art.name == DRAWN or art.name == NEXT or art.name == NEXT_FIGHT or art.name == FIGHT)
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
	if m.art.name == FIGHT:
		_hold_fight(m)
		return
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
	if m.art.name == FIGHT:
		_layers(m, _shown, _i)


## HIS TRUMPET AS IT IS BENT, AND THE HOLE IN HIS BELL, over his body: two pictures that go with his own (tools/crier_fight_bake.ts).
static func _layers(m, list: String, i: int) -> void:
	var s: Sprite2D = m._sprite
	var F = m.h2
	for k in ["t", "h"]:
		var name: String = "%s.%s" % [list, k + (str(F.bent) if k == "t" else "")]
		var c: Sprite2D = s.get_node_or_null("layer_" + k)
		if c == null:
			c = Sprite2D.new()
			c.name = "layer_" + k
			c.centered = s.centered
			c.use_parent_material = true
			s.add_child(c)
		if k == "t" and F.bent == 3 and not m.art.has(name):
			name = "%s.t2" % list
		c.visible = s.visible and m.art.has(name) and (k == "t" or F.hole)
		if not c.visible:
			continue
		var f: Dictionary = m.art.frame(m.face.x, m.face.y, name, i)
		c.texture = f["tex"]
		c.offset = f["offset"]
		c.self_modulate = s.self_modulate


## What he may show next, held from the side he is seen from: his stand and his march; the toll; a great move as its wait runs out.
static func _hold_fight(m) -> void:
	var F = m.h2
	var a = m.art
	var here: int = a.side_of(m.face.x, m.face.y)[0]
	# (he has 22 lists: what is not shown is let go of sooner)
	a.keep_ms = 1200
	# (his stand and his march, one group, not while a long move of his is far from its end)
	var want: Array = [] if F.move in ["heave", "grab", "stalk", "ringing", "gape", "still", "slip", "onback", "kick"] or F.move in ["shout", "ears"] and F.t < 1.9 else ["idle", "walk"]
	want.append_array({"": ["toll"], "toll": ["tossed"] if F.clock - F._tossed_at > 8.0 else [], "shout": ["pour"] if F.t < 2.9 else [], "still": ["beat"], "heave": ["grab", "stalk", "bare"], "grab": ["stalk", "bare"], "stalk": ["ring", "take"], "ringing": ["take"], "gape": ["take", "stalk"], "take": ["idle"],
		"lines": ["stride", "kick"], "kick": ["stride"], "stride": ["slip", "onback"], "slip": ["onback"], "onback": ["getup"]}.get(F.move, []))
	if F.move == "" and F.rest < 0.5:
		for g in ["shout", "heave"]:
			if F.clock - float(F.since[g]) > F.AGAIN - 1.5:
				want.append(g)
		if (F.laid == 0 and m.life < m.max_life * 0.7) or (F.laid == 1 and m.life < m.max_life * 0.37):
			want.append("kick")
	if m.life < m.max_life * 0.12:
		want.append("die")
	if F.move in ["shout", "heave", "kick"] or F.bell != null:
		want.append_array(["p.bellh" if F.hole else "p.bell", "p.fall", "p.cut"] if F.move != "shout" else [])
	for l in want:
		a.want(l, here)
		if a.has("%s.t%d" % [l, mini(F.bent, 2)]):
			a.want("%s.t%d" % [l, mini(F.bent, 2)], here)
		if F.hole and a.has(l + ".h"):
			a.want(l + ".h", here)
