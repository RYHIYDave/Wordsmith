## THE CULT ANEW: the cultist, the dagger cultist and the high priest painted again (src/art/cult_anew.ts, cult_moves.ts; baked by
## tools/godot_bake_cult.ts into assets/cult). Behind CULT_ANEW (`--cultanew=1`), OFF.
##
## ONLY THEIR PICTURES CHANGE. Each keeps the figure it has always had (`art`, its lists, their lengths, everything the rules ask of it);
## what is DRAWN of it is another, told what the old one would show: which list, how long it has run, which way it faces. So no number and no
## moment of a fight can change by it. Three looks of each (a woman, an old man, a huge one), one to a monster by its number, for good.
## THE FALLEN: once a body has come to rest it goes a tone darker and colder, then two, its planes kept (its list of colours changed for
## another), so that the living and the dead are told apart in a heap.
## THE FLAME (`keyflame`): the fires of his crown and his hem are laid on by the game, tongue by tongue, where his picture says they stand
## (_Fires); from half his life they burn low, and he is lit by them less; as he dies the crown goes out first.
## THE KNIFE (`keyblade`): what he throws is the great key on its chain, and he jerks it back (_KeyFlight, in place of kb_knife's picture).
## NEW PICTURES the old have not: struck (`reel`), held by a great blow (`knee`), a second death (`burnt`, his own flame takes him:
## he sinks, crumbles, and flat torn ash is left of him: ash_remains.gd).
##
## THEIR SHEETS are a byte a dot, the colours beside them (dunefolk/ink.gd); held while one of them is near him, let go of after. The old
## figures' own sheets are never taken in while the switch is on (baked_figure.gd `stand_in`).
extends RefCounted

static var CULT_ANEW := false

const BakedFigure := preload("res://scripts/baked_figure.gd")
const Ink := preload("res://scripts/dunefolk/ink.gd")
const DIR := "res://assets/cult"
const KINDS := ["cultist", "dagger", "priest", "keyblade", "keyflame"]
## (the temple door's two Keybearers, elites, one look each, painted from eight sides: keybearers.gd fights them)
const KIN := {"keyblade": 3, "keyflame": 4}
const LOOKS := 3
## (as monsters.gd NEAR_FETCH and NEAR_KEEP: how near one is that its pictures are asked for; how long after they are let go of)
const NEAR := 30.0
const KEEP := 12.0
## How long being struck is seen on one who comes on all the same (it takes the last of it at a walk), and standing.
const STRUCK_GOING := 0.3
## How many of a hundred die by their own flame.
const BURNT := {"cultist": 45, "dagger": 25, "priest": 45}
## How far into `burnt` he is on his knees and begins to crumble (a share of its pictures; the heap painted after that is not shown).
const CRUMBLES_AT := 0.6
const Ash := preload("res://scripts/ash_remains.gd")
## (the frame of `knee` he is held at while the blow holds him, and how long rising takes)
const KNEE_HELD := 12
const KNEE_RISE := 0.5

## (how long after it has come to rest a body goes one tone darker, and two: seconds)
const LAIN := [0.2, 0.7]

static var _lists = null
static var _arts := {}
static var _want := {}


static func stands_in(figure: String) -> bool:
	return CULT_ANEW and figure in KINDS and not preload("res://scripts/hold_list.gd").held(figure) and FileAccess.file_exists("%s/lists.json" % DIR)


## Whether `m` is drawn so.
static func on(m) -> bool:
	return CULT_ANEW and m.art != null and stands_in(m.art.name)


## A lasting number of its own, out of its place among the floor's (0 to n - 1).
static func lot(m, n: int, salt := 0) -> int:
	return absi(hash(int(m.id) * 7919 + salt * 104729)) % n


static func look_of(m) -> int:
	if m is Object and m.art != null and KIN.has(m.art.name):
		return KIN[m.art.name]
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
			var by_fire: bool = lot(m, 100, 3) < int(BURNT.get(m.art.name, 0))
			# (three ways to fall, each his own by his number: on his back, on his face, on his side: cult_moves.ts)
			var falls: String = ["die", "die2", "die3"][lot(m, 3, 11)]
			list = "burnt" if by_fire else (falls if art.has(falls) else "die")
	elif m.frozen_t > 0.0:
		return ["idle", 0]
	elif (m.stun_t > 0.0 or m.stagger_t > 0.0) and not art.has("knee"):
		return ["reel", 3]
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
	elif (list == "idle" or list == "walk") and art.has("knee"):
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
	var colours: String = art.name
	if m.dead and s[0] == "burnt":
		var into: float = m._anim_t - art.length("burnt") * CRUMBLES_AT
		if into >= 0.0:
			return _ashes(m, art, f, into)
	if m.dead:
		var lain: float = m._anim_t - art.length(s[0])
		colours += "-d2" if lain > LAIN[1] else ("-d1" if lain > LAIN[0] else "")
	elif m.art.name == "keyflame" and m.life <= m.max_life * 0.5:
		colours += "-low"
	if m._sprite.material == null or not m._sprite.material.has_meta("figure") or m._sprite.material.get_meta("figure") != colours:
		m._sprite.material = Ink.ink(DIR, colours)
	if m.art.name == "keyflame":
		_Fires.on(m, _part(art, m, s[0], s[1]))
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


## He burnt: he crumbles where he kneels, and his ash is laid under him; {} once nothing of himself is left.
static func _ashes(m, art, _f: Dictionary, into: float) -> Dictionary:
	var pal: Texture2D = Ink.ink(DIR, art.name).get_shader_parameter("pal")
	var kneels: Dictionary = art.frame(m.face.x, m.face.y, "burnt", int(art.count(0, "burnt") * CRUMBLES_AT))
	if not m.has_meta("cult_ash"):
		m.set_meta("cult_ash", true)
		var n := Ash.new()
		n.position = m._sprite.position
		n.modulate = m._sprite.modulate
		m.add_child(n)
		m.move_child(n, m._sprite.get_index())
		n.lay(m.art.name, art.frame(m.face.x, m.face.y, "die", 9999), pal, absf(m._sprite.scale.x) / maxf(0.01, float(kneels["scale"])), int(m.id))
		m._sprite.material = Ash.stuff(kneels, pal, 0, int(m.id))
		m._sprite.material.set_meta("figure", art.name + "-ash")
	if into > Ash.CRUMBLES:
		return {}
	m._sprite.material.set_shader_parameter("k", into / Ash.CRUMBLES)
	return kneels


## What the bake says of the picture `m` shows besides its frame (its fires, his hand).
static func _part(art, m, list: String, i: int) -> Dictionary:
	var side: int = art.side_of(m.face.x, m.face.y)[0]
	var at: PackedInt32Array = art._lists[side][art._names[list]]
	return art._parts[int(art._frames[at[clampi(i, 0, at.size() - 1)]][5])]


## THE FLAME'S FIRES: a tongue at each place his picture gives, the far ones behind him, the near ones before; each of its own kind and
## its own moment (tools/godot_bake_cult.ts `extra`: cult_tongues.png, a row a size, three kinds of eight pictures along it).
class _Fires extends Node2D:
	const W := 26
	const H := 34
	static var sheet: Texture2D = null
	var pts: Array = []
	var near := false
	var crown := 0.0
	var hem := 0.0
	var t := 0.0

	static func on(m, part: Dictionary) -> void:
		if not m.has_meta("cult_fires"):
			if sheet == null:
				sheet = load("%s/cult_tongues.png" % DIR)
			var two := []
			for k in 2:
				var n := _Fires.new()
				n.near = k == 1
				m.add_child(n)
				m.move_child(n, m._sprite.get_index() + k)
				two.append(n)
			m.set_meta("cult_fires", two)
		var low: bool = m.life <= m.max_life * 0.5
		for n in m.get_meta("cult_fires"):
			n.pts = part.get("fire", [])
			n.crown = float(n.pts[0]) / 100.0 * (0.5 if low else 1.0) if not n.pts.is_empty() else 0.0
			n.hem = float(n.pts[1]) / 100.0 * (0.5 if low else 1.0) if not n.pts.is_empty() else 0.0
			n.position = m._sprite.position
			n.visible = m._sprite.visible and m.frozen_t <= 0.0 and m._arrive.is_empty()

	func _process(dt: float) -> void:
		t += dt
		if not pts.is_empty() or crown > 0.0:
			queue_redraw()

	## (art/cult_anew.ts tongueSize)
	static func size_at(c: bool, s: float) -> int:
		if s < 0.12:
			return -1
		if c:
			return 3 if s > 1.3 else (2 if s > 0.7 else (1 if s > 0.35 else 0))
		return 2 if s > 1.3 else (1 if s > 0.6 else 0)

	func _draw() -> void:
		var n := 0
		for i in range(2, pts.size(), 3):
			n += 1
			var how: int = int(pts[i + 2])
			if (how & 1 == 1) != near:
				continue
			var z := size_at(how & 2 == 2, crown if how & 2 == 2 else hem)
			if z < 0:
				continue
			var fr := (n * 5 + int(t * 15.0)) % 8
			draw_texture_rect_region(sheet, Rect2(float(pts[i]) - W / 2.0, float(pts[i + 1]) - H + 4.0, W, H), Rect2(((how >> 2) * 8 + fr) * W, z * H, W, H))


## THE GREAT KEY, thrown on its chain: over where the game's own thrown knife is (`p`, perils.gd kb_knife), and jerked back when that is
## spent, so that he has it in his hand again as his pictures do (frame 33 of the throw's 37, let go on 19).
static func key_flies(perils, p: Dictionary) -> void:
	if p.has("cult_key"):
		return
	p["cult_key"] = true
	var n := _KeyFlight.new()
	n.p = p
	n.m = p.get("thrower")
	n.at = Vector2(p["x"], p["y"])
	n.hand_at = func(): return _hand_of(n.m)
	perils.stands.add_child(n)


## Where his left fist is in the picture of his throw he shows now, from the floor under him, dots.
static func _hand_of(m) -> Vector2:
	var a = art_of("keyblade", 3)
	var q: Array = _part(a, m, "throw", int(m._anim_t * 30.0)).get("hand", []) if a.whole() else []
	return Vector2(q[0], q[1]) if not q.is_empty() else Vector2(0, -64)


class _KeyFlight extends Node2D:
	const Iso := preload("res://scripts/iso.gd")
	const K := 72
	const HOME := 14.0 / 30.0
	static var sheet: Texture2D = null
	var p: Dictionary
	var m = null
	var at := Vector2.ZERO
	var from := Vector2.ZERO
	var back := -1.0
	var long := 0.2
	var hand := Vector2(0, -64)
	var hand_at: Callable

	func _ready() -> void:
		if sheet == null:
			sheet = load("%s/cult_key.png" % DIR)
		position = Iso.to_screen(at.x, at.y)

	func _process(dt: float) -> void:
		if m == null or not is_instance_valid(m) or m.dead:
			queue_free()
			return
		if back < 0.0:
			at = Vector2(p["x"], p["y"])
			if p["done"] or float(p["t"]) > 1.0:
				back = 0.0
				from = at
				long = maxf(0.16, HOME - float(p["t"]))
		else:
			back += dt
			var k := clampf(back / long, 0.0, 1.0)
			at = from.lerp(m.world + (from - m.world).normalized() * 0.5, k * k)
			if k >= 1.0:
				queue_free()
				return
		if m._list == "throw":
			hand = hand_at.call()
		position = Iso.to_screen(at.x, at.y)
		queue_redraw()

	func _draw() -> void:
		var way: Vector2 = p["way"]
		var i := posmod(roundi(atan2(way.x - way.y, way.x + way.y) / (TAU / 16.0)), 16)
		var c := Vector2(0.0, -2.0 * float(p["high"]))
		# (the chain, from its bow to his fist: iron, a link a dash, sagging as it comes slack)
		var along := (Iso.to_screen(way.x, way.y) - Iso.to_screen(0, 0)).normalized()
		var a := c - along * 13.0
		var b: Vector2 = m.position + m._sprite.position + hand - position
		var n := maxi(2, int(a.distance_to(b) / 6.0))
		var sag := 5.0 if back < 0.0 else 16.0 * (1.0 - clampf(back / long, 0.0, 1.0))
		for j in range(1, n):
			var k := float(j) / n
			var q := (a.lerp(b, k) + Vector2(0, sag * 4.0 * k * (1.0 - k))).round()
			var big := j % 2 == 0
			draw_rect(Rect2(q - Vector2(2, 1), Vector2(5, 3) if big else Vector2(3, 3)), Color("#1b1938"))
			draw_rect(Rect2(q - Vector2(1, 1), Vector2(3, 1) if big else Vector2(2, 1)), Color("#c2c6e4"))
			draw_rect(Rect2(q - Vector2(1, 0), Vector2(3, 1) if big else Vector2(1, 1)), Color("#55548c"))
		draw_texture_rect_region(sheet, Rect2(c - Vector2(K, K) / 2.0, Vector2(K, K)), Rect2(i * K, 0, K, K))
