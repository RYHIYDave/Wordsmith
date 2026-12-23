## THE TROLL CHIEFTAIN PAINTED ANEW (floor 9's side boss): the switch, his pictures, their list of colours. OFF till the owner's yes; `--chiefanew=1` turns
## it on for a run (anew.gd flags). His painter and his moves: src/art/chief_anew.ts, _moves.ts (baked by tools/chief_anew_bake.ts); his arrival's pictures:
## chief_anew_scene.ts (tools/bake_side_arrivals_acts.ts); what he does to the ground: act1/chief_anew_marks.gd. His rules, their times, reaches and numbers
## are act1/warchief.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

static var CHIEF_ANEW := false

const DRAWN := "chief_anew"
const LISTS := "res://assets/monsters/chief_anew_lists.json"
const INK := "res://assets/monsters/chief_anew_ink.png"
## The top of him as he stands, game pixels from the floor (his antlers' tips): over it go his bar and the signs of his words. Higher in some moves.
const TOP := 104.0
const HIGH := {"attack": 14.0, "slam": 74.0, "warcry": 24.0, "rush": 10.0}
## How long his sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 450
static var _lists = null
static var _ink: Texture2D = null


static func top(sprite: CanvasItem, _name := "") -> float:
	return float(sprite.get_meta("top", TOP))


## The figure he is drawn from (act1/warchief.gd figure_of; monsters.gd).
static func figure_of(figure: String) -> String:
	return DRAWN if CHIEF_ANEW and (figure == "warchief" or figure == "warchief8") else figure


static func lists_of(_name := "") -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(LISTS))[DRAWN]
	return _lists


## (his pictures' places looked up in his list of colours, put on what shows him, and taken off it when it shows another figure)
static func dress(sprite: CanvasItem, art, list := "") -> void:
	var mine: bool = art != null and art.name == DRAWN
	var has: bool = sprite.material != null and sprite.material.has_meta("clips")
	if mine:
		sprite.set_meta("top", lerpf(top(sprite), TOP + float(HIGH.get(list, 0.0)), 0.16))
		if not has:
			if _ink == null:
				_ink = load(INK)
			sprite.material = All.ink(_ink)
	elif has:
		sprite.material = null


## What he may show next, held while he is near (monsters.gd): his stand and walk from the side he is seen from and the two beside it; his blows from the
## way he would be turned to for them, each only as its wait runs out; his death once he is low.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	m.art.want("idle", here)
	if m.life < m.max_life * 0.07:
		m.art.want("die", here)
	if m.h2 != null and m.h2.act != null:
		return
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("idle", m.art.side_of(f.x, f.y)[0])
	var hero = m.mgr.hero
	if m.h2 == null or hero == null:
		return
	var Stoker = preload("res://scripts/stoker.gd")
	var sq: Vector2 = Stoker.FRAMES[Stoker.nearest_frame(hero.world - m.world)]["f"]
	var to: int = m.art.side_of(sq.x, sq.y)[0]
	if m._cd > 0.4 and not m.h2.cds.is_empty():
		return
	# (his smash, which has no wait; and of the others that are ready and reach that far only one, the rarest: the rest are asked for as he begins them)
	m.art.want("attack", to)
	var d: float = hero.world.distance_to(m.world)
	for q in [["warcry", 3], ["rush", 2], ["slam", 1]]:
		if m.h2.cds.size() > q[1] and float(m.h2.cds[q[1]]) < 0.4 and (q[0] != "rush" or d > 1.6) and (q[0] != "slam" or d > 1.2):
			m.art.want(q[0], to)
			return


## Each picture of a boss of this kind (monster.gd _show, by anew.gd).
static func shows(m, list: String, _i: int) -> void:
	dress(m._sprite, m.art, list)
	if CHIEF_ANEW:
		_him = m


static var _him = null
static var _up := 0.0


## (from, to, seconds of the move; how high he is then, his antlers and all, world px)
const TALL := {"slam": [0.34, 1.0, 392.0], "warcry": [0.8, 1.95, 282.0], "attack": [0.95, 1.28, 282.0]}


## HIS FACE STAYS IN THE PICTURE while he is in the air or at his full height: how far up it goes with him (the hero lower in it, never down to the buttons), as much as his
## head needs from where he stands, and gently back. Nothing for one far from him.
static func look_up(h, dt: float) -> float:
	if not CHIEF_ANEW:
		return 0.0
	var need := 0.0
	if _him != null and is_instance_valid(_him) and not _him.dead and TALL.has(_him._list) and _him.h2 != null and _him.h2.act != null and h.world.distance_to(_him.world) < 9.0:
		var t: float = _him.h2.act["t"]
		var T: Array = TALL[_him._list]
		if t > float(T[0]) and t < float(T[1]):
			var half: float = h.get_viewport_rect().size.y / 2.0
			need = clampf((h.global_position.y - 24.0 - half) - (_him.global_position.y - float(T[2])), 0.0, 165.0)
	_up = move_toward(_up, need, dt * (760.0 if need > _up else 420.0))
	return _up
