## THE MIST WOLF PAINTED ANEW (floor 9's side boss): the switch, its pictures, its list of colours. OFF till the owner's yes; `--wolfanew=1` turns it on for
## a run (anew.gd ROWS). Its painter and its moves: src/art/mist_wolf_anew.ts, _moves.ts (baked by tools/mist_wolf_anew_bake.ts); what it does to the floor
## and the air: act1/mistwolf_fog.gd. Its rules, their times, reaches and numbers are act1/mistwolf.gd's, switch on or off.
extends RefCounted

const All := preload("res://scripts/anew.gd")

const DRAWN := "mistwolf_anew"
const LISTS := "res://assets/monsters/mistwolf_anew_lists.json"
const INK := "res://assets/monsters/mistwolf_anew_ink.png"

static var WOLF_ANEW := false

## The top of it as it stands, game pixels from the floor; how much higher it is in a move (reared up). Over it go its bar and its runes.
const TOP := 58.0
const HIGH := {"attack": 14.0, "claw": 32.0, "howl": 58.0, "cloud": 6.0, "arrive": 26.0}
## How long its sheets are held after they were last shown or asked for (baked_figure.gd keep_ms).
const KEEP_MS := 1200
## Its moves' lists, as its rules number them (mistwolf.gd ACTS).
const MOVES := ["attack", "claw", "lunge", "cloud", "howl"]
static var _lists = null


static func mine(art) -> bool:
	return art != null and art.name == DRAWN


static func top(sprite: CanvasItem, _name := "") -> float:
	return float(sprite.get_meta("top", TOP))


## The figure it is drawn from (monsters.gd redrawn).
static func figure_of(figure: String) -> String:
	return DRAWN if WOLF_ANEW and figure == "mistwolf" else figure


static func lists_of(_name := "") -> Variant:
	if _lists == null:
		_lists = JSON.parse_string(FileAccess.get_file_as_string(LISTS))[DRAWN]
	return _lists


static func ink() -> ShaderMaterial:
	return All.ink(load(INK))


## What it may show next, held while the hero is near (monsters.gd): its stand and its walk from the side it is seen from and the two beside it; its moves
## from the one of the floor's four ways it would square up to; its death once it is low, from every side beside its own.
static func hold(m) -> void:
	m.art.keep_ms = KEEP_MS
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	if m.h2 != null and m.h2.act != null:
		m.art.want("idle", here)
		m.art.want("walk", here)
	else:
		for turn in [0.0, deg_to_rad(45.0), deg_to_rad(-45.0)]:
			var f: Vector2 = m.face.rotated(turn)
			m.art.want("walk", m.art.side_of(f.x, f.y)[0])
		var hero = m.mgr.hero
		if hero != null and is_instance_valid(hero):
			var d: Vector2 = hero.world - m.world
			var to := Vector2(signf(d.x), 0.0) if absf(d.x) > absf(d.y) else Vector2(0.0, signf(d.y))
			# (only those that may come within a second and a half)
			var cds = m.h2.cds if m.h2 != null and m.h2.get("cds") != null else []
			for i in MOVES.size():
				if i >= cds.size() or float(cds[i]) < 1.5:
					m.art.want(MOVES[i], m.art.side_of(to.x, to.y)[0])
	if m.life < m.max_life * 0.3:
		m.art.want("die", here)


## Reared up it is higher than the picture: the eye goes up with it as far as its head and its name need (hero.gd look_want), from the moment it gathers.
static func looked_up_to(m, hero, high: float) -> void:
	if not mine(m.art) or not hero.has_method("kick"):
		return
	var V: Vector2 = hero.get_viewport_rect().size
	var y: float = V.y / 2.0 + 24.0 + (m.position.y - hero.position.y) - (TOP + high) * 2.0 - 30.0
	if y < 26.0:
		hero.look_want = Vector2(0, maxf(-150.0, y - 26.0))


## Each picture of it (monster.gd _show, by anew.gd): its colours looked up while it shows these.
static func shows(m, list: String, _i: int) -> void:
	var s: CanvasItem = m._sprite
	s.set_meta("top", lerpf(top(s), TOP + float(HIGH.get(list, 0.0)), 0.18))
	var has: bool = s.material != null and s.material.has_meta("clips")
	if mine(m.art) and not has:
		s.material = ink()
	elif has and not mine(m.art):
		s.material = null
