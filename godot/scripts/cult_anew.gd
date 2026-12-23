## THE CULT ANEW: the cultist, the dagger cultist and the high priest painted again (src/art/cult_anew.ts, cult_moves.ts; baked by
## tools/godot_bake_cult.ts into assets/cult). Behind CULT_ANEW (`--cultanew=1`), OFF.
##
## ONLY THEIR PICTURES CHANGE. Each keeps the figure it has always had (`art`, its lists, their lengths, everything the rules ask of it);
## what is DRAWN of it is another, told what the old one would show: which list, how long it has run, which way it faces. So no number and no
## moment of a fight can change by it. Three looks of each (a woman, an old man, a huge one), one to a monster by its number, for good.
## NEW PICTURES the old have not: struck (`reel`), held by a great blow (`knee`), a second death (`burnt`, his own flame takes him).
##
## THEIR SHEETS are a byte a dot, the colours beside them (dunefolk/ink.gd); held while one of them is near him, let go of after. The old
## figures' own sheets are never taken in while the switch is on (baked_figure.gd `stand_in`).
extends RefCounted

static var CULT_ANEW := false

const BakedFigure := preload("res://scripts/baked_figure.gd")
const Ink := preload("res://scripts/dunefolk/ink.gd")
const DIR := "res://assets/cult"
const KINDS := ["cultist", "dagger", "priest"]
const LOOKS := 3
## (as monsters.gd NEAR_FETCH and NEAR_KEEP: how near one is that its pictures are asked for; how long after they are let go of)
const NEAR := 30.0
const KEEP := 12.0
## How long being struck is seen on one who comes on all the same (it takes the last of it at a walk), and standing.
const STRUCK_GOING := 0.3
## How many of a hundred die by their own flame.
const BURNT := {"cultist": 45, "dagger": 25, "priest": 45}
## (the frame of `knee` he is held at while the blow holds him, and how long rising takes)
const KNEE_HELD := 12
const KNEE_RISE := 0.5

static var _lists = null
static var _arts := {}
static var _want := {}


static func stands_in(figure: String) -> bool:
	return CULT_ANEW and figure in KINDS and FileAccess.file_exists("%s/lists.json" % DIR)


## Whether `m` is drawn so.
static func on(m) -> bool:
	return CULT_ANEW and m.art != null and stands_in(m.art.name)


## A lasting number of its own, out of its place among the floor's (0 to n - 1).
static func lot(m, n: int, salt := 0) -> int:
	return absi(hash(int(m.id) * 7919 + salt * 104729)) % n


static func look_of(m) -> int:
	return lot(m, LOOKS)


static func art_of(who: String, look: int):
	var name := "cult_%s%d" % [who, look]
	if not _arts.has(name):
		if _lists == null:
			_lists = JSON.parse_string(FileAccess.get_file_as_string("%s/lists.json" % DIR))
		_arts[name] = BakedFigure.new(DIR, name, _lists, false, true)
	return _arts[name]


## (each frame, monsters.gd) Whose sheets are asked for, and whose let go of.
static func tick(list: Array, hero, dt: float) -> void:
	if not CULT_ANEW:
		return
	if hero != null:
		for m in list:
			if is_instance_valid(m) and on(m) and m.world.distance_to(hero.world) < NEAR:
				_want["cult_%s%d" % [m.art.name, look_of(m)]] = KEEP
				art_of(m.art.name, look_of(m)).fetch()
	for name in _want.keys():
		_want[name] -= dt
		if _want[name] <= 0.0:
			_want.erase(name)
			_arts[name].let_go()


## All of them let go of (a floor left).
static func clear() -> void:
	for name in _arts:
		_arts[name].let_go()
	_want.clear()


## What it shows now: [list, frame], from the list its rules have it in and how long that has run.
static func shown(m, list: String, art) -> Array:
	var t: float = m._anim_t
	if m.dead:
		if list == "die":
			var by_fire: bool = lot(m, 100, 3) < int(BURNT[m.art.name])
			list = "burnt" if by_fire else "die"
	elif m.frozen_t > 0.0:
		return ["idle", 0]
	elif m.stun_t > 0.0 or m.stagger_t > 0.0:
		# (down on his knee while it holds him, and up again as it ends)
		var left: float = maxf(m.stun_t, m.stagger_t)
		var n: int = art.count(0, "knee")
		if left < KNEE_RISE:
			return ["knee", clampi(n - 1 - int(left / KNEE_RISE * float(n - 1 - KNEE_HELD)), KNEE_HELD, n - 1)]
		if not m.has_meta("cult_knee"):
			m.set_meta("cult_knee", Time.get_ticks_msec())
			m.set_meta("cult_knee_t", left)
		return ["knee", mini(KNEE_HELD, int((float(m.get_meta("cult_knee_t")) - left) * 30.0))]
	elif list == "idle" or list == "walk":
		var s: float = m.struck_t
		if s < (art.length("reel") if list == "idle" else STRUCK_GOING):
			return ["reel", int(s * art.fps("reel"))]
	if m.has_meta("cult_knee"):
		m.remove_meta("cult_knee")
	if not art.has(list):
		list = "idle"
	var c: int = art.count(0, list)
	var i := int(t * art.fps(list) + 1e-4)
	return [list, i % c if list == "idle" or list == "walk" else mini(i, c - 1)]


## Its picture laid on its sprite; the frame (for its lights), or {} while its sheets are still on their way.
static func frame_of(m, list: String) -> Dictionary:
	var art = art_of(m.art.name, look_of(m))
	if not art.whole():
		return {}
	var s := shown(m, list, art)
	var f: Dictionary = art.frame(m.face.x, m.face.y, s[0], s[1])
	if m._sprite.material == null or not m._sprite.material.has_meta("figure") or m._sprite.material.get_meta("figure") != art.name:
		m._sprite.material = Ink.ink(DIR, art.name)
	return f


## The picture of one of them that is no monster yet, or none of the floor's (coming up out of its rift: act1/holds.gd; the tide's
## through the breach: diggers_breach.gd): of `art`, its rules' figure, its look by the number `id`, `t` seconds into its `list`.
## {f: the frame, mat: its colours}; {} while its sheets are on their way.
static func picture(art, id: int, face: Vector2, list: String, t: float) -> Dictionary:
	var name := "cult_%s%d" % [art.name, look_of({"id": id})]
	var a = art_of(art.name, look_of({"id": id}))
	_want[name] = KEEP
	a.fetch()
	if not a.whole():
		return {}
	if not a.has(list):
		list = "idle"
	var c: int = a.count(0, list)
	var i := int(t * a.fps(list) + 1e-4)
	return {"f": a.frame(face.x, face.y, list, i % c if list == "idle" or list == "walk" else mini(i, c - 1)), "mat": Ink.ink(DIR, name)}
