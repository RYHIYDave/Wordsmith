## THE STOKER PAINTED ANEW (floor 3's side boss): the switch, his pictures, their list of colours, his fire's light on the floor. OFF till the owner's yes;
## `--stokeranew=1` turns it on for a run (anew.gd). His painter: src/art/stoker_anew.ts, _moves.ts, _fall.ts (baked by tools/stoker_anew_bake.ts); what he
## sends out: stoker_anew_fx.gd. His rules, their times, reaches and numbers are stoker.gd's, switch on or off.
extends RefCounted

const Fx := preload("res://scripts/stoker_anew_fx.gd")

static var STOKER_ANEW := false

const LISTS := "res://assets/monsters/stoker_anew_lists.json"
const INK := "res://assets/monsters/stoker_anew_ink.png"
const NAME := "stoker_anew"
## The top of him as he stands (his flue), game pixels from the floor: over it go his bar and his runes; and lower when he is bent.
const TOP := 78.0
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 700
static var _lists = null
static var _ink: Texture2D = null


static func figure_of(figure: String) -> String:
	return NAME if STOKER_ANEW and figure == "stoker" else figure


static func lists_of(name: String) -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(LISTS))
	return _lists[name]


static func top(_sprite: CanvasItem, _name: String) -> float:
	return TOP


## His pictures are one byte a dot, each a place in a list of 256 colours (anew.gd ink).
static func ink() -> ShaderMaterial:
	if _ink == null:
		_ink = load(INK)
	return load("res://scripts/anew.gd").ink(_ink)


## What he may show next, held while he is near (anew.gd holds): his stand, walk and being struck from the side he is seen from and the two beside it; his
## moves from the one of four he will turn square to; his death once he is low.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	m.art.want("idle", here)
	if m.h2 == null or m.h2.act == null:
		var hero = m.mgr.hero
		if hero != null and is_instance_valid(hero):
			var S = load("res://scripts/stoker.gd")
			var sq: Vector2 = S.FRAMES[S.nearest_frame(hero.world - m.world)]["f"]
			var to: int = m.art.side_of(sq.x, sq.y)[0]
			# (only what he may use from where the hero is: stoker.gd ACTS near, far)
			var d: float = hero.world.distance_to(m.world)
			if d > 3.0 or float(m.h2.cds[1] if m.h2 != null and m.h2.cds.size() > 1 else 0.0) > 0.0:
				m.art.want("attack", to)
			if d < 5.0 and (m.h2 == null or m.h2.cds.size() < 2 or float(m.h2.cds[1]) < 1.0):
				m.art.want("rake", to)
			if m.life < m.max_life * 0.37 and (m.h2 == null or m.h2.cds.size() < 3 or float(m.h2.cds[2]) < 0.8):
				m.art.want("burst", to)
		for turn in ([PI / 4.0, -PI / 4.0] if m.life >= m.max_life * 0.12 else []):
			var f: Vector2 = m.face.rotated(turn)
			m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.12:
		m.art.want("die", here)


## Each picture of him (monster.gd _show, by anew.gd): list `list`, its frame `i`.
static func shows(m, list: String, i: int) -> void:
	var mine: bool = m.art != null and m.art.name == NAME
	var sprite: Sprite2D = m._sprite
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine and not has:
		sprite.material = ink()
	elif has and not mine:
		sprite.material = null
	if mine:
		Fx.gleam(m, list, i)
