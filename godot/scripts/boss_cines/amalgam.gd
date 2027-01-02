## THE OSSUARY AMALGAMATION'S ENTRANCE (floor 4), for boss_cine.gd: THE HALL IS EMPTY, AND THEN IT STANDS UP (its art:
## src/art/amalgam_scene.ts and amalgam_rise.ts, baked by tools/bake_amalgam_entrance.ts; how such a scene is made:
## docs/audit/2026-12-20/boss-intros).
## You walk in and there is no boss: drifts of bones, the skulls' candles. The gate falls. Nothing. A skull comes rolling out of the
## dark, slower and slower, knocks against the hero's boot, rocks, lies still. Its eyes light; it turns to look up. It is snatched
## back. Then from the drifts, from the corners, from under the hero's feet, THE FLOOD: every bone in the hall over the floor to one
## spot, the drifts run empty, the heap climbs on itself, arms come out of it and haul up the rest; deep in it a mouth lights, and
## opens. IT STANDS UP, held; "Join us.", its arms flung open on the "us". It throws itself down before the hero, the floor breaks
## under its hands, bones leap up in a ring and rain down; and under that rain it is at its fight's own size. The camera goes in on it: it plants
## its arms one after the other and heaves its mouth up at the hero, its name over that; and lets itself down into its fight's stand.
## IT TOUCHES NOBODY: its hands land two tiles short of the hero, and no bone of it strikes.
## IT IS NOT THERE BEFORE IT STANDS UP (`wait`, stand_at): from when the floor is laid it is at its scene's place, unseen, no picture
## of it drawn. Its pictures here are a figure of their own, put on it then and taken off as its fight begins.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const Times := preload("res://scripts/amalgam_entrance_times.gd")
const DIR := "res://assets/monsters"
const Small := preload("res://scripts/amalgam_small.gd")
const Ink := preload("res://scripts/amalgam_ink.gd")
const LINE := "Join us."

# --- WHEN, seconds from the gate's fall ---
const ROLLS := 0.4
const BUMP := 1.85
const LIES := 2.2
const EYES := 2.65
const TURNS := 2.82
const SNATCH := 3.4
const POURS := 3.85
const HEAP := 4.05
const HIT := HEAP + Times.HIT
const SETTLED := HEAP + Times.SETTLED
const OVER := SETTLED + Times.HEAVE

## ITS SWITCH, off: `--amalgamintro=1` (main.gd).
static var AMALGAM_INTRO: bool = preload("res://scripts/late_flags.gd").of("boss_cines/amalgam", "AMALGAM_INTRO", false)

const ENTRANCE := {
	"switch": "AMALGAM_INTRO",
	"wait": {"at": "stand_at", "clip": "idle", "min_lead": 0.0},
	"long": OVER + 0.05,
	"breath": 1.4,
	"no_ring": true,
	## (its camera is its own, below, and out again too)
	"cam": "camera", "cam_out": true,
	"zoom": 2.0, "ease": 9.0,
	"line_beside": 72.0,
	"follow": {"from": HIT - 0.17, "to": HIT, "fwd": Times.SHIFT, "left": 0.0},
	"light": {"r": 120.0, "a": 1.0, "up": 34.0, "pool": "#ff3a78", "pool_a": 0.0, "pool_r": 10.0, "pool_from": 0.0, "pool_in": 0.1},
	"beats": [
		{"t": HEAP, "do": "own", "fn": "begins"},
		{"t": HEAP + Times.SAY, "do": "own", "fn": "his_line", "secs": 1.35, "says": true},
		{"t": HIT, "do": "own", "fn": "lands"},
		{"t": HIT, "do": "kick", "n": 8.0},
		{"t": HIT, "do": "hold", "secs": 0.08},
		{"t": SETTLED, "do": "own", "fn": "heaves"},
		## (its name over its mouth heaved up at the hero: it comes up 1 s after it is asked for, hud.gd NAME_AT)
		{"t": SETTLED + Times.GAPES - 1.05, "do": "name", "secs": 3.0},
		{"t": OVER, "do": "own", "fn": "its_own"},
	],
}

# --- WHERE ---
const HERO_IN := 2.4
const FAR := 6.2
## (how far round from the hero's way in it stands up, degrees: the first with open floor about it, the near walls no nearer than CLEAR
## tiles; no more than 22: past that its fight shows it from its side, its maw turned from the eye)
const OFFS := [22.0, 14.0, 6.0, 0.0]
const CLEAR := 3.9


static func hall(c):
	return c.m.get_meta("amalgam_hall") if is_instance_valid(c.m) and c.m.has_meta("amalgam_hall") else null


static func begins(c, _b) -> void:
	c.m.set_meta("cine_unseen", false)
	c.m.visible = true
	c.m.seen = true
	c.m._set_list("rise", true)
	c.m._anim_t = maxf(0.0, c.t - HEAP)
	c.m._show()


## Its line, in all its voices: its own, and under it the same words again, lower and higher, a breath apart (its own recording).
static func his_line(c, b) -> void:
	c.m.call_line(LINE, float(b.get("secs", 1.3)))
	var H = hall(c)
	if H != null:
		H.voices()


static func lands(c, _b) -> void:
	var m = c.m
	m.world = m.world + m.face.normalized() * Times.SHIFT
	c._moved = true
	m._set_list("down", true)
	m._anim_t = maxf(0.0, c.t - HIT)
	m._place()
	m._show()
	var H = hall(c)
	if H != null:
		H.struck(c)


## In its fight's own body now, and its size: its arms planted one after the other, and its mouth heaved up at the hero.
static func heaves(c, _b) -> void:
	c.m._set_list("heave", true)
	c.m._anim_t = maxf(0.0, c.t - SETTLED)
	c.m._show()


static func its_own(c, _b) -> void:
	var H = hall(c)
	if H != null:
		H.give_back()


static func camera(c, V: Vector2) -> Dictionary:
	var H = hall(c)
	if H == null and is_instance_valid(c.m) and c.m.has_meta("amalgam_over") and c.m.mgr.hero != null:
		# (its scene over and its hall gone, the framing still going out: on the hero, where the scene's own camera left off. Without it the stage
		# aims at the middle between the two of them, and the picture jumps aside)
		return {"at": c.m.mgr.hero.position + Vector2(0, -24), "zoom": 1.0}
	return H.camera(c, V) if H != null else {}


## WHERE IT STANDS UP: 6 tiles from where the hero is as the gate falls, up the hall, a little to the side; it is put there, unseen, and
## the drifts of bones laid. {} where there is no gate, or no clear floor (then its opening is as it was).
static func stand_at(m) -> Dictionary:
	if m.mgr == null or m.mgr.map == null or m.mgr.main == null or m.mgr.main.look == null or m.has_meta("amalgam_hall"):
		return {}
	var map = m.mgr.map
	for d in map.doors:
		if d["kind"] != "bossgate" or not map.in_room(map.room(int(d["room"])), m.world) or float(d["out"]) < 0.0:
			continue
		var mid := float(d["a"]) + (d["tiles"] as Array).size() / 2.0
		var gate := Vector2(mid, float(d["plane"])) if d["alongX"] else Vector2(float(d["plane"]), mid)
		var hero_at := gate - (Vector2(0, 1) if d["alongX"] else Vector2(1, 0)) * HERO_IN
		var view := "frontL" if d["alongX"] else "front"
		for o in OFFS:
			var a := deg_to_rad(o)
			var at := hero_at - (Vector2(cos(a), -sin(a)) if view == "front" else Vector2(-sin(a), cos(a))) * FAR
			if not m.mgr.clear(at.x, at.y, 0.42) or not [Vector2(CLEAR, 0), Vector2(0, CLEAR), Vector2(-2, 0), Vector2(0, -2)].all(func(v: Vector2) -> bool: return map.walkable(floori(at.x + v.x), floori(at.y + v.y))):
				continue
			var face := Vector2(1, 0) if view == "front" else Vector2(0, 1)
			var on: Vector2 = at + face * Times.SHIFT
			if not m.mgr.clear(on.x, on.y, 0.42):
				continue
			var name := "amalgam_entrance_" + view
			if not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [DIR, name]):
				return {}
			var H := Hall.new()
			m.set_meta("cine_unseen", true)
			H.lay(m, at, hero_at, gate, view, map.room(int(d["room"])))
			return {"at": at, "face": face}
	return {}


## THE HALL while it is its scene's: the drifts, the skull, the flood, the rain, its light and its camera, all by the scene's own clock
## (so a held frame holds them too). Every way is laid out beforehand: nothing here is thrown by chance but the dust.
class Hall extends Node:
	var m
	var look
	var here: Vector2
	var hero_at: Vector2
	var gate: Vector2
	var view: String
	var side := 1.0
	var art
	var bones
	var own_art
	var pics: Dictionary
	var loose: Dictionary
	var done := false
	var drifts: Array = []
	var streams: Array = []
	var waves: Array = []
	var hops: Array = []
	var rain: Array = []
	var skull: Sprite2D
	var glow: Node2D
	var pool: Node2D
	var top := 330.0
	var t := -1.0
	var hit_t := -1.0
	var way := Vector2(1, 0)
	var last_knock := 0.0
	var knock_t := -1.0
	var tail: Array = []
	var played := {}
	var told := {"most": 0}
	## (IT FIGHTS AS THE GIANT IT ARRIVES AS, amalgam.gd AMALGAM_GIANT: then every picture of it here is its fight's own body too, amalgam_ink.gd
	## ENTERING, its light its own, and the hall's loose bones as ivory as it is)
	var giant := false
	## THEN ALL THAT LIES, POURS AND ROLLS HERE IS OF ITS OWN BONES TOO (amalgam_small.gd `loose`): the heaps with their shadows, the flood, the loose bones each in
	## eight true turnings, the skull with the fire of its gullet in its sockets, and THE HANDS one can follow from their heap up into its shoulder (`hands`)
	const LOOSE := ["long", "hand", "thigh", "rib", "skull", "shin", "ribs", "long", "blade", "thigh", "jaw", "shin"]
	const HEAPS := 10
	const SKULL_R := 10.2
	var hands: Array = []
	var shades: Array = []
	const KINDS := ["long", "skull", "long", "ribs", "long", "pelvis", "long", "hand"]

	static func scr(p: Vector2) -> Vector2:
		return Iso.to_screen(p.x, p.y)

	static func ease_io(v: float) -> float:
		var k := clampf(v, 0.0, 1.0)
		return k * k * (3.0 - 2.0 * k)

	## (a picture by its number of one of the scene's two figures)
	func _tex(of, s: Sprite2D, i: int) -> void:
		var f: Array = of._frames[i]
		var key := "%s:%d" % [of.name, i]
		if s.get_meta("pic", "") == key:
			return
		s.set_meta("pic", key)
		var p: Dictionary = of._parts[int(f[5])]
		s.texture = of.sheets[int(f[0])]
		s.region_enabled = true
		s.region_rect = Rect2(f[1], f[2], f[3], f[4])
		var d := float(p.get("density", 1))
		s.scale = Vector2.ONE * 2.0 / d
		s.offset = -Vector2(p["ax"], p["ay"]) * d
		s.set_meta("base", s.offset)

	## (the giant's: a picture by its name, in the giant's colours)
	func _own(s: Sprite2D, key: String) -> void:
		if s.get_meta("pic", "") != key:
			s.set_meta("pic", key)
			s.material = Ink.paint()
			Small.on(s, "loose", key)
			s.set_meta("base", s.offset)

	## (a shadow of its own on the floor, under all that stands)
	func _shade(key: String, p: Vector2, a: float) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		look.flat_layer.add_child(s)
		_own(s, key)
		s.position = scr(p)
		s.modulate.a = a
		shades.append(s)
		return s

	func _sprite() -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.visible = false
		look.stands.add_child(s)
		return s

	## (put at a point of the floor, `up` over it; `lit`: 0 as the hall's own dark has it, else over that dark, so bright)
	func _at(s: Sprite2D, p: Vector2, up: float, lit: float) -> void:
		# (in a hall lit anew, by candles, nothing of it is in the dark)
		if lit > 0.0 and m.mgr.main.get("prison_anew") != null:
			lit = lerpf(lit, 1.0, 0.75)
		s.position = scr(p)
		s.offset = (s.get_meta("base") as Vector2) - Vector2(0, up / s.scale.y)
		s.z_index = 51 if lit > 0.0 else 0
		s.modulate = Color(lit, lit, lit) if lit > 0.0 else Color.WHITE
		s.visible = true

	func lay(boss, at: Vector2, h_at: Vector2, g: Vector2, v: String, room: Dictionary) -> void:
		m = boss
		look = m.mgr.main.look
		here = at
		hero_at = h_at
		gate = g
		view = v
		side = 1.0 if view == "front" else -1.0
		way = (hero_at - here).normalized()
		own_art = m.art
		giant = own_art.has_method("enter_ask")
		if giant:
			_giants()
		else:
			_todays()
		m.set_meta("amalgam_hall", self)
		_drifts(room)
		_streams()
		skull = _sprite()
		pool = _lights(func() -> Array: return _pools())
		look.flat_layer.add_child(pool)
		glow = _lights(func() -> Array: return _glows())
		glow.z_index = 52
		look.stands.get_parent().add_child(glow)
		m.mgr.add_child(self)

	func _giants() -> void:
		Small.ask("loose")
		own_art.enter_ask(0 if view == "front" else 6)
		var its: Dictionary = own_art._data["enter"][0 if view == "front" else 1]
		top = 0.0
		for k in its:
			if str(k).begins_with("rise"):
				top = maxf(top, float(its[k][5]))

	func _todays() -> void:
		var name := "amalgam_entrance_" + view
		var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, name]))
		art = BakedFigure.new(DIR, name, data["info"])
		pics = data["pics"]
		top = 0.0
		for i in art.count(0, "rise"):
			var pt: Dictionary = art._parts[int(art._frames[art._lists[0][art._names["rise"]][i]][5])]
			top = maxf(top, float(pt["ay"]) * 2.0)
		var bd: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/amalgam_entrance_bones.json" % DIR))
		bones = BakedFigure.new(DIR, "amalgam_entrance_bones", bd["info"])
		loose = bd["pics"]
		m.art = art

	func _lights(of: Callable) -> Node2D:
		var n := Node2D.new()
		n.material = Glow.added()
		n.draw.connect(func() -> void:
			for l in of.call():
				var c := Color(str(l[2]))
				c.a = l[3]
				var r: float = l[1]
				var k: float = l[4]
				n.draw_texture_rect(Glow.tex(), Rect2(l[0].x - r, l[0].y - r * k, r * 2.0, r * 2.0 * k), false, c))
		return n

	## THE DRIFTS: along the far walls near the gate, and up the hall from it, clear of the near walls and of the gate's own top; none
	## where it will stand.
	func _drifts(room: Dictionary) -> void:
		var map = m.mgr.map
		var along := Vector2(0, 1) if view == "front" else Vector2(1, 0)
		var out := Vector2(1, 0) if view == "front" else Vector2(0, 1)
		var all: Array = []
		for x in range(int(room["x"]), int(room["x"]) + int(room["w"])):
			for y in range(int(room["y"]), int(room["y"]) + int(room["h"])):
				var p := Vector2(x + 0.5, y + 0.5)
				if p.distance_to(hero_at) > 11.0 or not map.walkable(x, y) or not map.walkable(x + 3, y) or not map.walkable(x, y + 3):
					continue
				if not map.walkable(x, y - 1) or not map.walkable(x - 1, y):
					all.append(p + (Vector2(0, 0.35) if not map.walkable(x, y - 1) else Vector2(0.35, 0)) * (3.2 if giant else 1.0))
		all.sort_custom(func(a: Vector2, b: Vector2) -> bool: return a.distance_to(hero_at) < b.distance_to(hero_at))
		all += [hero_at - out * 3.2 - along * 4.6, hero_at - out * 7.4 - along * 4.4, here - out * 3.4 + along * 2.6, here - out * 4.4 - along * 1.6]
		var got: Array = []
		for p in all:
			# (not on the gate's top, as the eye has it: the drift's picture is 55 up and 105 to each side)
			var on: Vector2 = scr(p) - scr(gate)
			if absf(on.x) < 190.0 and on.y < 40.0 and on.y > -215.0:
				continue
			if got.size() < 5 and map.walkable(floori(p.x), floori(p.y)) and p.distance_to(hero_at) > 3.4 and p.distance_to(here) > 3.0 and got.all(func(q: Vector2) -> bool: return q.distance_to(p) > 2.3):
				got.append(p)
		for i in got.size():
			var s := _sprite()
			if giant:
				var sh := _shade("shade%d:0" % (i % 2), got[i], 0.5)
				_own(s, "heap%d:0" % (i % 2))
				_at(s, got[i], 0.0, 0.0)
				drifts.append({"at": got[i], "s": s, "k": i % 2, "shade": sh})
				continue
			_tex(bones, s, int(loose["drift%d" % (i % 2)][0]))
			_at(s, got[i], 0.0, 0.0)
			drifts.append({"at": got[i], "s": s, "k": i % 2})

	## THE FLOOD'S WAYS: a stream out of each drift, others out of the dark from the hall's far corners, one from behind the hero and
	## under his feet; each bent, no two setting off together, all of them at the heap by its last pull.
	func _streams() -> void:
		var from: Array = []
		for d in drifts:
			from.append([d["at"], 0.0, d])
		var u := (here - hero_at).normalized()
		var v := u.orthogonal()
		for q in [here + u * 9.0 + v * 2.0, here + u * 6.0 - v * 7.5, here + v * 9.0 + u * 1.5]:
			from.append([q, 0.12, null])
		from.append([hero_at - u * 1.6 + v * 0.25, 0.05, null])
		for i in from.size():
			var o: Vector2 = from[i][0]
			var mid: Vector2 = (o + here) / 2.0 + (here - o).orthogonal() * (0.22 if i % 2 else -0.22) * (0.0 if i == from.size() - 1 else 1.0)
			var L := 0.0
			var was := o
			for k in range(1, 13):
				var p := _bez(o, mid, k / 12.0)
				L += p.distance_to(was)
				was = p
			var st := {"o": o, "mid": mid, "len": L, "t0": POURS + float(from[i][1]) + 0.07 * i, "drift": from[i][2], "feet": i == from.size() - 1}
			streams.append(st)
			var n := 11 if st["feet"] else 13
			for k in n:
				var s := _sprite()
				waves.append({"s": s, "st": st, "k": k, "head": k == 0, "ph": (i * 3 + k * 5) % 8})
			for k in 8:
				hops.append({"s": _sprite(), "st": st, "k": k, "kind": LOOSE[(i * 5 + k) % LOOSE.size()] if giant else KINDS[(i + k * 3) % KINDS.size()], "ph": i * 2 + k})
			if giant and from[i][2] != null:
				hands.append({"s": _sprite(), "st": st, "ph": i})

	func _bez(o: Vector2, mid: Vector2, k: float) -> Vector2:
		return o.lerp(mid, k).lerp(mid.lerp(here, k), k)

	## (how far along its way a stream's head is, tiles: slow off its heap, then faster and faster)
	func _gone(st: Dictionary) -> float:
		var x := maxf(0.0, t - float(st["t0"]))
		var by := maxf(0.4, HEAP + 0.95 - float(st["t0"]))
		return float(st["len"]) * pow(x / by, 1.7)

	func _flood() -> void:
		var up := clampf((t - HEAP) / 1.3, 0.0, 1.0)
		for w in waves:
			var s: Sprite2D = w["s"]
			var st: Dictionary = w["st"]
			var on: float = _gone(st) - 0.66 * float(w["k"])
			var L: float = st["len"]
			# (into the heap: up its side, and part of it)
			var into := on - (L - 1.1 - 0.35 * up)
			if t < POURS or on <= 0.05 or into > 0.9 or t > HEAP + Times.UP:
				s.visible = false
				continue
			var p := _bez(st["o"], st["mid"], clampf(on / L, 0.0, 1.0))
			if p.distance_to(hero_at) < 1.0:
				s.visible = false
				continue
			if giant:
				_own(s, "flood%d:%d" % [int(w["ph"]) % 3, (int(t * 13.0) + int(w["ph"])) % 8])
			else:
				_tex(bones, s, int(loose["head" if w["head"] else "body"][(int(t * 17.0) + int(w["ph"])) % 8]))
			var near := clampf(1.0 - p.distance_to(here) / 8.5, 0.0, 1.0)
			var near_h := clampf(1.0 - p.distance_to(hero_at) / 4.0, 0.0, 1.0)
			var grown := clampf(on / 0.7, 0.25, 1.0)
			_at(s, p, maxf(0.0, into) * 46.0 * up, 0.44 + 0.48 * maxf(near, near_h) * (0.7 + 0.3 * up))
			s.modulate.a = 1.0 - clampf((into - 0.55) / 0.35, 0.0, 1.0)
			s.scale = Vector2.ONE if grown >= 1.0 else Vector2(1.0, grown)
		for h in hops:
			var s: Sprite2D = h["s"]
			var st: Dictionary = h["st"]
			var L: float = st["len"]
			var on: float = _gone(st) + 0.35 - 1.05 * float(h["k"])
			if t < POURS or on <= 0.1 or on > L + 0.3 or t > HEAP + Times.REARS + 0.15:
				s.visible = false
				continue
			var p := _bez(st["o"], st["mid"], clampf(on / L, 0.0, 1.0))
			# (thrown up off the backs of the others; at the heap, up over it and in at its top)
			var leap := absf(sin(on * 2.3 + float(h["ph"]))) * 24.0
			var last := clampf((on - (L - 1.7)) / 1.7, 0.0, 1.0)
			var high := 10.0 + leap + sin(last * PI * 0.62) * (40.0 + 95.0 * up)
			if p.distance_to(hero_at) < 1.0:
				high = 3.0 + leap * 0.3
			if giant:
				_own(s, "%s:%d" % [h["kind"], (int(t * 12.0) + int(h["ph"])) % 8])
			else:
				_tex(bones, s, int(loose[h["kind"]][(int(t * 15.0) + int(h["ph"])) % 8]))
			var near := maxf(clampf(1.0 - p.distance_to(here) / 8.5, 0.0, 1.0), clampf(1.0 - p.distance_to(hero_at) / 4.0, 0.0, 1.0))
			# (those about the hero's boots are drawn among the figures, so that they go round him and behind him)
			_at(s, p, high, 0.0 if p.distance_to(hero_at) < 1.6 else 0.4 + 0.5 * near)
		for h in hands:
			_hand(h, up)
		for d in drifts:
			var gone := 0.0
			for st in streams:
				if st["drift"] == d:
					gone = clampf(_gone(st) / 8.2, 0.0, 1.0)
			if giant:
				var j := int(gone * HEAPS)
				d["s"].visible = j < HEAPS
				d["shade"].visible = j < HEAPS
				if j < HEAPS:
					_own(d["s"], "heap%d:%d" % [int(d["k"]), j])
					_own(d["shade"], "shade%d:%d" % [int(d["k"]), j])
					_at(d["s"], d["at"], 0.0, 0.0)
				continue
			var i := int(gone * 6.0)
			d["s"].visible = i < 6
			if i < 6:
				_tex(bones, d["s"], int(loose["drift%d" % int(d["k"])][i]))
				_at(d["s"], d["at"], 0.0, 0.0)

	## A HAND ON ITS WAY HOME: out of its heap with the first of the flood, over the backs of the others hand over hand, and up the side of what stands there into its
	## shoulder. The same bones, the same size, as the hand that comes out of it there.
	func _hand(h: Dictionary, up: float) -> void:
		var s: Sprite2D = h["s"]
		var st: Dictionary = h["st"]
		var L: float = st["len"]
		var on: float = _gone(st) - 0.55
		var climb := clampf((on - (L - 1.5)) / 1.9, 0.0, 1.0)
		if t < POURS or on <= 0.15 or climb >= 1.0 or t > HEAP + Times.UP:
			s.visible = false
			return
		var k := clampf(on / L, 0.0, 1.0)
		var p := _bez(st["o"], st["mid"], k)
		var way := _bez(st["o"], st["mid"], minf(1.0, k + 0.05)) - _bez(st["o"], st["mid"], maxf(0.0, k - 0.05))
		_own(s, "crawl%d:%d" % [Ink.eighth(way.x, way.y), (int(on * 2.6) + int(h["ph"])) % 4])
		_at(s, p, 24.0 + 100.0 * climb * climb * maxf(0.35, up), 1.0)
		# (over the others' backs)
		s.z_index = 52
		s.modulate = Color(1.12, 1.1, 1.05)

	## THE SKULL: how far short of where it will lie it is (tiles; below 0, past it: against his boot), as it rolls.
	func _skull() -> void:
		if t < ROLLS or t > SNATCH + 0.32:
			skull.visible = false
			if skull.has_meta("under"):
				skull.get_meta("under").visible = false
			tail = []
			return
		var lies: Vector2 = _boot()
		var name := "roll"
		var i := 0
		var off := 0.0
		if t < BUMP:
			var x := (t - ROLLS) / (BUMP - ROLLS)
			off = 10.5 * pow(1.0 - x, 2.1) - 0.13
			i = posmod(int(roundf(-(off + 0.13) * 39.19 / (SKULL_R if giant else 7.7) / deg_to_rad(22.5))), 16)
		elif t < EYES:
			# (off his boot, back a little, and to and fro on its cheek till it lies)
			var x := t - BUMP
			off = -0.13 * exp(-x * 9.0)
			var a := 34.0 * exp(-x * 7.5) * sin(x * 19.0)
			name = "rock"
			i = clampi(int(roundf(-a / 7.0)) + 5, 0, 10)
		elif t < TURNS:
			name = "light"
			i = mini(int((t - EYES) / 0.05), 2)
		elif t < SNATCH:
			name = "turn"
			i = clampi(int((t - TURNS) / 0.3 * 8.0), 0, 8)
			# (a last small tremble, as the string goes tight)
			if t > SNATCH - 0.09:
				off = 0.03 if int(t * 60.0) % 2 else -0.02
		else:
			var x := (t - SNATCH) / 0.3
			off = 10.5 * x * x
			name = "back"
			i = int((t - SNATCH) * 40.0) % 8
		var p: Vector2 = lies - way_in() * off
		if giant:
			_own(skull, "%s%s:%d" % ["a" if view == "front" else "b", name, i])
		else:
			_tex(art, skull, int(pics[name][i]))
		var dark := clampf(1.0 - off / 6.5, 0.0, 1.0)
		var hop := 0.0
		if t < BUMP:
			hop = absf(sin(off * 2.6)) * 5.0 * clampf(off / 6.0, 0.0, 1.0)
		elif t >= SNATCH:
			hop = 5.0 * sin(minf(1.0, (t - SNATCH) / 0.3) * PI)
		_at(skull, p, hop, 0.5 + 0.42 * dark if t < EYES else 0.6 + 0.35 * dark)
		# (out of the dark: seen through it more and more)
		skull.modulate.a = clampf(1.25 - off / 6.0, 0.0, 1.0) if t < EYES else clampf(1.5 - off / 6.0, 0.0, 1.0)
		if giant:
			if not skull.has_meta("under"):
				skull.set_meta("under", _shade("skullshade:0", p, 0.5))
			var under: Sprite2D = skull.get_meta("under")
			under.visible = true
			under.position = skull.position
			under.modulate.a = 0.5 * skull.modulate.a
		_knocks(off, p)

	func _boot() -> Vector2:
		var h: Vector2 = m.mgr.hero.world if m.mgr.hero != null else hero_at
		return h - (h - here).normalized() * 0.78

	func way_in() -> Vector2:
		var h: Vector2 = m.mgr.hero.world if m.mgr.hero != null else hero_at
		return (h - here).normalized()

	## (its rolling heard: bone on stone at every flag's edge it goes over, near or far, slower and slower)
	func _knocks(off: float, _p: Vector2) -> void:
		if giant:
			# (one roll, from afar to his boot, its knock and its rocking in it; then the pour, from the snatch to the last drag inward)
			if _once("roll", BUMP - 1.44):
				_hear("amg_skull", 0.0)
			if _once("snatch", SNATCH):
				_hear("amg_pour", 0.0)
			return
		if t < BUMP and absf(off - last_knock) >= 0.42 and t - knock_t > 0.075:
			last_knock = off
			knock_t = t
			_hear("bones_hurt", -20.0 + 14.0 * clampf(1.0 - off / 10.0, 0.0, 1.0), 1.55 + 0.12 * sin(off * 7.0))
		if _once("bump", BUMP):
			_hear("atkBones", -2.0, 1.35)
		if _once("rock", BUMP + 0.17):
			_hear("bones_hurt", -11.0, 1.7)
		if _once("snatch", SNATCH):
			_hear("bones_aggro", -2.0, 1.2)

	func _once(what: String, at: float) -> bool:
		if t < at or played.has(what):
			return false
		played[what] = true
		return t < at + 0.3

	func _hear(name: String, db: float, pitch := 1.0) -> void:
		var sfx = m.mgr.sfx
		if sfx == null:
			return
		sfx.play(name, db)
		if sfx.last_player != null:
			sfx.last_player.pitch_scale = pitch

	## THE RATTLE, from everywhere, and building; cut off as it stands up. (And nothing under its line but its breath.)
	func _noise() -> void:
		if giant:
			_his_noise()
			return
		if _once("rattle", POURS - 0.12):
			_hear("f4_bones", -7.0)
			_hold("bones")
		if _once("rattle2", HEAP + 0.25):
			_hear("f4_bones", -7.0, 1.12)
			_hold("bones2")
		for i in 9:
			# (faster and faster)
			if _once("pour%d" % i, POURS + 2.0 * (1.0 - pow(1.0 - i / 9.0, 1.7))):
				_hear("atkBones" if i % 2 else "bones_aggro", -16.0 + 1.1 * i, 0.82 + 0.05 * (i % 4))
				m.mgr.hero.kick(0.35 + 0.18 * i)
		if _once("wall", HEAP + 0.55):
			_hear("f4_wall", -9.0)
			_hold("wall")
		for a in [["arm0", 0.95], ["arm1", 1.18], ["arm2", 1.4], ["arm3", 1.62]]:
			if _once(a[0], HEAP + float(a[1])):
				_hear("slam", -15.0, 1.25)
				m.mgr.hero.kick(1.2)
		if _once("rears", HEAP + Times.REARS):
			_hear("break_bone", -4.0, 0.8)
			_hear("ledge_crumble", -5.0, 0.8)
		if _once("up", HEAP + Times.UP - 0.08):
			_hear("amalgam_roar", -13.0, 0.85)
			m.mgr.hero.kick(3.0)
		if _once("us", HEAP + Times.US):
			_hear("break_bone", -11.0, 1.0)
			m.mgr.hero.kick(2.0)
		if _once("back", HEAP + Times.BACK):
			_hear("amalgam_roar", -2.0, 0.85)
		for i in 6:
			if _once("plant%d" % i, SETTLED + 0.12 + 0.067 * i):
				_hear("slam", -13.0 + 1.4 * i, 1.35 - 0.05 * i)
				m.mgr.hero.kick(0.9 + 0.25 * i)
		if _once("heave", SETTLED + Times.HEAVES):
			_hear("amalgam_roar", 3.0, 0.8)
			m.mgr.hero.kick(3.0)
		# (the long rattles let go of as it stands: the hall quiet for its words)
		var q := clampf((t - (HEAP + Times.REARS + 0.1)) / 0.4, 0.0, 1.0)
		for k in told.get("held", {}):
			var P: Array = told["held"][k]
			if is_instance_valid(P[0]) and P[0].playing and P[0].stream == P[1]:
				if q >= 1.0:
					P[0].stop()
				else:
					P[0].volume_db = float(P[2]) - 40.0 * q

	## (the giant's own sounds, one to each thing he does: docs/audit/2026-12-24/sounds/bones/HOW.md)
	func _his_noise() -> void:
		for i in 9:
			if _once("pour%d" % i, POURS + 2.0 * (1.0 - pow(1.0 - i / 9.0, 1.7))):
				m.mgr.hero.kick(0.35 + 0.18 * i)
		for a in [["arm0", 0.95], ["arm1", 1.18], ["arm2", 1.4], ["arm3", 1.62]]:
			if _once(a[0], HEAP + float(a[1])):
				if a[0] != "arm1":
					_hear("amg_hand", -2.5)
				m.mgr.hero.kick(1.2)
		if _once("rears", HEAP + Times.REARS - 0.05):
			_hear("amg_rise", 0.0)
		if _once("up", HEAP + Times.UP - 0.08):
			m.mgr.hero.kick(3.0)
		if _once("us", HEAP + Times.US):
			m.mgr.hero.kick(2.0)
		if _once("back", HEAP + Times.BACK):
			_hear("amalgam_roar", -3.0, 0.85)
		for i in 6:
			if _once("plant%d" % i, SETTLED + 0.12 + 0.067 * i):
				if i == 0 or i == 4:
					_hear("amg_hand", 0.0)
				m.mgr.hero.kick(0.9 + 0.25 * i)
		if _once("heave", SETTLED + Times.HEAVES):
			m.mgr.hero.kick(3.0)

	func _hold(k: String) -> void:
		var p = m.mgr.sfx.last_player
		if p != null:
			var h: Dictionary = told.get("held", {})
			h[k] = [p, p.stream, p.volume_db]
			told["held"] = h

	func voices() -> void:
		var path := "res://assets/voices/real/amalgam_m0_1.ogg"
		if not ResourceLoader.exists(path):
			return
		for v in [[0.8, -7.0, 0.0], [1.13, -11.0, 0.05], [0.9, -9.0, 0.09]]:
			var p := AudioStreamPlayer.new()
			p.stream = load(path)
			p.pitch_scale = v[0]
			p.volume_db = v[1]
			if AudioServer.get_bus_index("Voices") >= 0:
				p.bus = "Voices"
			add_child(p)
			if float(v[2]) > 0.0:
				get_tree().create_timer(v[2]).timeout.connect(func() -> void:
					if is_instance_valid(p):
						p.play())
			else:
				p.play()

	## IT STRIKES THE FLOOR: the floor broken under its hands (its fight's own ring, harmless, handed to the stage), stone dust, and every
	## loose bone of it leaping up in a ring, to come raining down round it and on it.
	func struck(c) -> void:
		hit_t = t
		var f: Vector2 = m.face.normalized()
		var l := Vector2(f.y, -f.x) * side
		var P = m.mgr.perils
		var A = load("res://scripts/amalgam.gd")
		if giant and m.h2.giant != null:
			m.h2.giant.slams(m.world + f * 1.2)
		for q in ([] if giant else [[here + f * 2.6, 3.2], [here + f * 3.9 + l * 0.95, 1.5], [here + f * 3.9 - l * 0.95, 1.5]]):
			P.am_ring(q[0].x, q[0].y, q[1], A.SLAM_RING)
			c.hand(P.list.back())
		if giant:
			_hear("amg_fall", 0.0)
		else:
			_hear("slam", 2.0)
			_hear("explode", -1.0, 0.85)
			_hear("boss_roar", -5.0)
		if giant and m.h2.giant != null:
			# (the hall's own broken paving leaps, no dust)
			m.h2.giant.leap(here + f * 2.7, 26, 0.9, 3.0, 96.0, false, true)
		elif m.mgr.fx != null:
			var FL = load("res://scripts/fx_looks.gd")
			var dust := PackedColorArray([FL.P["st6"], FL.P["st5"], FL.P["st4"]])
			for q in [here + f * 1.4, here + f * 3.0 + l * 1.2, here + f * 3.0 - l * 1.2, here + f * 4.0]:
				m.mgr.fx.spray(q.x, q.y, 14, dust, 3.4, 120.0, 2.0)
				m.mgr.fx.smoke(q.x, q.y, 1.0, 9)
		var rng := RandomNumberGenerator.new()
		rng.seed = 77
		for i in 104:
			var a := TAU * i / 104.0 * 5.0 + rng.randf_range(-0.2, 0.2)
			var o := Vector2(cos(a), sin(a))
			var r0 := rng.randf_range(0.3, 1.9)
			# (the last of them from high up, straight down over it)
			var over := i % 3 == 0
			rain.append({"s": _sprite(), "from": here + f * 1.7 + o * r0, "to": here + f * (1.3 if over else 1.7) + o * (r0 * 0.9 if over else r0 + rng.randf_range(0.7, 2.3)),
				"high": rng.randf_range(150.0, 260.0) if over else rng.randf_range(60.0, 190.0), "air": rng.randf_range(0.62, 0.74) if over else rng.randf_range(0.4, 0.68),
				"kind": LOOSE[i % LOOSE.size()] if giant else KINDS[i % KINDS.size()], "spin": rng.randf_range(11.0, 20.0) * (1.0 if i % 2 else -1.0), "ph": i % 8})

	func _rain() -> void:
		if hit_t < 0.0:
			return
		if _once("drag", SETTLED - 0.3) and not giant:
			_hear("bones_aggro", -9.0, 0.8)
		if giant and _once("rains", hit_t + 0.4):
			_hear("amg_rain", 0.0)
		for i in (0 if giant else 5):
			if _once("rain%d" % i, hit_t + 0.36 + 0.09 * i):
				_hear("bones_death" if i % 2 else "atkBones", -10.0 - 1.5 * i, 1.0 + 0.07 * i)
		var hero_w: Vector2 = m.mgr.hero.world
		for r in rain:
			var s: Sprite2D = r["s"]
			var x: float = (t - hit_t) / float(r["air"])
			var p: Vector2 = (r["from"] as Vector2).lerp(r["to"], minf(1.0, x))
			var up := 4.0 * float(r["high"]) * x * (1.0 - x) if x < 1.0 else 0.0
			var turn: float = (t - hit_t) * float(r["spin"])
			if x >= 1.0:
				# (one small bounce, and it lies)
				var b: float = (t - hit_t - float(r["air"])) / 0.16
				up = 4.0 * 9.0 * b * (1.0 - b) if b < 1.0 else 0.0
				turn = float(r["air"]) * float(r["spin"]) + minf(b, 1.0) * 1.5
			# (and then all of it is dragged in to what it came off, faster and faster)
			var back := clampf((t - (SETTLED - 0.3) - 0.014 * float(int(r["ph"]))) / 0.34, 0.0, 1.0)
			if back > 0.0:
				var home: Vector2 = here + m.face.normalized() * Times.SHIFT
				p = p.lerp(home, back * back)
				up += 10.0 * sin(back * PI)
				turn += back * 8.0
			if back >= 0.93 or p.distance_to(hero_w) < 1.0:
				s.visible = false
				continue
			if giant:
				_own(s, "%s:%d" % [r["kind"], posmod(int(turn) + int(r["ph"]), 8)])
			else:
				_tex(bones, s, int(loose[r["kind"]][posmod(int(turn) + int(r["ph"]), 8)]))
			_at(s, p, up + 3.0, 0.86)

	# --- its light: the pools on the floor under every figure, the glows over them, the holes in the hall's dark ---
	func _pools() -> Array:
		var out: Array = []
		if t >= EYES and t < SNATCH + 0.2:
			var k := clampf((t - EYES) / 0.12, 0.0, 1.0)
			if giant:
				# (the fire of its gullet, small: a warm breath on the stone before its face)
				out.append([skull.position + Vector2(0, 5), 30.0, "#ff8a4a", 0.4 * k, 0.5])
			else:
				out.append([skull.position + Vector2(0, 4), 80.0, "#ff3a78", 0.6 * k, 0.5])
		var C := scr(here)
		var k := _maw()
		if k > 0.01:
			var on := ease_io((t - (HIT - 0.17)) / 0.17)
			if giant:
				return out
			out.append([C + (scr(Vector2(1, 0) if view == "front" else Vector2(0, 1)) * Times.SHIFT) * on + Vector2(0, 12), 330.0 - 70.0 * on, "#ff3a78", 0.85 * k, 0.5])
		return out

	func _maw() -> float:
		if t < HEAP:
			return 0.0
		# (its fight's own light, amalgam.gd MawLight, takes over from this one as the camera eases out: `maw_in`)
		return (0.3 * clampf((t - HEAP - 0.3) / 0.9, 0.0, 1.0) + 0.7 * ease_io((t - HEAP - Times.LIGHTS) / 0.9)) * (1.0 - ease_io((t - OVER + 0.55) / 0.5))

	func _glows() -> Array:
		if not skull.visible or t < EYES:
			return []
		var k := clampf((t - EYES) / 0.1, 0.0, 1.0)
		# (they flare as they come alight)
		var fl := 1.0 + 0.7 * maxf(0.0, 1.0 - (t - EYES) / 0.25)
		var out: Array = []
		if giant:
			out.append([skull.position + Vector2(0, -13), 11.0 * fl, "#ff9a5c", 0.22 * k, 1.0])
			if t > SNATCH:
				var home := scr(_boot()) - skull.position
				for i in 5:
					out.append([skull.position + home * (i / 5.0) * minf(1.0, 110.0 / maxf(1.0, home.length())) + Vector2(0, -11), 9.0 - i, "#ff9a5c", 0.35 * (1.0 - i / 5.0), 0.6])
			return out
		# (its two eyes, where they are painted: the brightest thing in the hall)
		var f: Array = art._frames[int(str(skull.get_meta("pic")).get_slice(":", 1))]
		var pt: Dictionary = art._parts[int(f[5])]
		for l in pt["lights"]:
			if float(l["r"]) < 7.0:
				var p: Vector2 = skull.position + skull.offset - (skull.get_meta("base") as Vector2) + Vector2(float(l["x"]) - float(pt["ax"]), float(l["y"]) - float(pt["ay"])) * 2.0
				out.append([p, 5.0 * fl, "#ff9ac0", 0.4 * k, 1.0])
				out.append([p, 11.0 * fl, "#ff3a78", 0.13 * k, 1.0])
		if t > SNATCH:
			# (two lines of light where it was)
			var back := scr(_boot()) - skull.position
			for i in 7:
				out.append([skull.position + back * (i / 7.0) * minf(1.0, 130.0 / maxf(1.0, back.length())) + Vector2(0, -9), 12.0 - i, "#ff4f8a", 0.5 * (1.0 - i / 7.0), 0.6])
		return out

	func _holes() -> void:
		var C := scr(here)
		var hp: Vector2 = m.mgr.hero.position
		if t < SNATCH + 0.4:
			if skull.visible:
				look.spot((skull.position + Vector2(0, -6)) / 2.0, 34.0 if t < EYES else 52.0, clampf(0.85 * (1.0 - (skull.position.distance_to(hp)) / 420.0), 0.0, 0.85) if t < EYES else 1.0)
		var d := 1.0 - 0.75 * clampf((t - HEAP - 1.2) / 0.8, 0.0, 1.0)
		for q in drifts:
			if q["s"].visible:
				look.spot((scr(q["at"]) + Vector2(0, -10)) / 2.0, 74.0, 0.85 * d)
		if t > POURS:
			var k := clampf((t - POURS) / 0.9, 0.0, 1.0) * (1.0 - clampf((t - OVER + 0.45) / 0.45, 0.0, 1.0))
			look.spot(C / 2.0, 170.0, 0.95 * k)
			look.spot((C + Vector2(0, -110)) / 2.0, 130.0, 0.8 * k)
			look.spot((hp + Vector2(0, -30)) / 2.0, 60.0, 0.6 * k)

	# --- THE CAMERA: on the hero and the skull; back and over to where the bones are going; back again as it stands, till the whole of it
	# is held, and the hero under it; down with it; and to the hero, as the game has it, as the fight begins ---
	func camera(c, V: Vector2) -> Dictionary:
		var h = m.mgr.hero
		var H: Vector2 = h.position
		var C := scr(here)
		var hb: float = roundf(V.y * c.BARS)
		var room: float = V.y - 2.0 * hb - 2.0 * c.SAFE - 4.0
		var foot := maxf(H.y + 14.0, C.y + 54.0)
		var zc := floorf(room / (foot - (C.y - top - 4.0)) * 40.0) / 40.0
		var S0: Vector2 = (scr(_boot()) + H) / 2.0 + Vector2(-side * 50.0, -44.0)
		var stands := scr(here + (Vector2(1, 0) if view == "front" else Vector2(0, 1)) * Times.SHIFT)
		var shots := [
			[0.0, 0.0, S0, 2.0],
			[SNATCH + 0.05, 0.75, Vector2(C.x * 0.62 + H.x * 0.38, C.y - 62.0), 1.5],
			[HEAP + 1.35, 0.8, Vector2(C.x * 0.62 + H.x * 0.38, (C.y - top - 4.0 + foot) / 2.0), zc],
			[HIT - 0.2, 0.55, Vector2(C.x * 0.42 + H.x * 0.58, (C.y + H.y) / 2.0 - 50.0), 1.5],
			# (IN ON IT as the bones are dragged back to it: its fight's own body fills the picture as the great one did, the hero at its edge)
			[HIT + 0.3, 0.8, stands + (Vector2(side * 64.0, -66.0) if giant else Vector2(side * 76.0, -37.0)), 1.5 if giant else 2.2],
			[OVER - 0.6, 0.6, H + Vector2(0, -24), 1.0],
		]
		var aim: Vector2 = shots[0][2]
		var z: float = shots[0][3]
		for i in range(1, shots.size()):
			var k := ease_io((c.t - float(shots[i][0])) / float(shots[i][1]))
			aim = aim.lerp(shots[i][2], k)
			z = lerpf(z, shots[i][3], k)
		# (a slow closing in on the skull as it looks up)
		if c.t > EYES and c.t < SNATCH + 0.8:
			z += 0.12 * ease_io((c.t - EYES) / (SNATCH - EYES)) * (1.0 - ease_io((c.t - SNATCH - 0.05) / 0.6))
		# (back a little as it draws itself up to fall: room for where it is and where it is going)
		z -= 0.13 * ease_io((c.t - HEAP - Times.BACK) / 0.28) * (1.0 - ease_io((c.t - HIT) / 0.3))
		# (whatever it does, the whole of its picture and of the hero's between the bars)
		if c.t >= HEAP and not done:
			var half: Vector2 = Vector2(V.x / 2.0 - c.SAFE - 4.0, V.y / 2.0 - hb - c.SAFE - 2.0) / z
			var B: Rect2 = c._now_box()
			# (and the pictures just coming: thrown down, it goes further in a frame than the camera can follow after)
			if str(m._list) == "rise":
				var n: int = m.art.count(0, "rise")
				var on := scr(m.face.normalized()) * Times.SHIFT
				for j in range(1, 5):
					var k: int = int(m._anim_t * 30.0) + j
					var f: Dictionary = m.art.frame(m.face.x, m.face.y, "rise" if k < n else "down", k if k < n else 0, false)
					var nb := Rect2(m.position + m._sprite.position + (f["offset"] as Vector2) + (Vector2.ZERO if k < n else on), (f["tex"] as Texture2D).get_size())
					# (as many of them as there is room for with the one now)
					if B.merge(nb).size.y > 2.0 * half.y:
						break
					B = B.merge(nb)
			for ax in 2:
				var lo: float = B.end[ax] - half[ax]
				var hi: float = B.position[ax] + half[ax]
				if lo <= hi:
					# (let go of little by little as the fight takes over: a giant's picture let go of at once would throw the camera aside)
					aim[ax] = lerpf(clampf(aim[ax], lo, hi), aim[ax], ease_io((c.t - OVER + 0.6) / 0.6) if giant else 0.0)
		return {"at": aim, "zoom": z}

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead or not is_instance_valid(look) or look.stands == null:
			_clear()
			return
		var c = m.cine
		if done:
			_clear()
			return
		if c == null or not is_instance_valid(c):
			# (cut short, or his fight taken up without it)
			give_back()
			return
		t = -1.0 if c.waiting else float(c.t)
		# (its fight's own pictures, let go of while the hero is far, read in ahead of it: monsters.gd _hold_near)
		if own_art != null and own_art.near and m.mgr.hero != null and here.distance_to(m.mgr.hero.world) < 22.0:
			m.mgr._far_for[own_art.name] = 0.0
			own_art.fetch()
			own_art.collect()
		if t < 0.0:
			if here.distance_to(m.mgr.hero.world) < 26.0:
				_holes()
			return
		_skull()
		_flood()
		_rain()
		_noise()
		m.set_meta("maw_in", ease_io((t - OVER + 0.55) / 0.5))
		_holes()
		# (over the hall's dark while it is lit by its own fire; and as its fight begins, as the hall has it)
		if t >= HEAP:
			m.z_index = 51
			var b := lerpf(0.88 if giant else 0.62, 1.0, clampf((t - HEAP) / 1.8, 0.0, 1.0)) - 0.17 * ease_io((t - OVER + 0.6) / 0.6)
			m._sprite.modulate = Color(b, b, b)
		glow.queue_redraw()
		pool.queue_redraw()
		var n := 0
		for s in look.stands.get_children():
			if s.has_meta("pic") and s.visible:
				n += 1
		if n > int(told["most"]):
			told["most"] = n
			told["at"] = t

	## Its fight's own pictures on it again: the last here is their first.
	func give_back() -> void:
		if done:
			return
		done = true
		if load("res://scripts/boss_cine.gd").SWEEP_LOG:
			print("AMALGAM HALL: at its fullest %d pictures of the scene's drawn at once (%.2f s)" % [int(told["most"]), float(told.get("at", -1.0))])
		if not is_instance_valid(m):
			return
		m.art = own_art
		if giant:
			own_art.enter_done()
			m.set_meta("amalgam_over", true)
		m.set_meta("cine_unseen", false)
		m.remove_meta("maw_in")
		m.visible = true
		m.seen = true
		m.z_index = 0
		m._sprite.modulate = Color.WHITE
		m._list = ""
		m._set_list("idle", true)
		m._show()

	func _clear() -> void:
		give_back()
		for s in shades:
			if is_instance_valid(s):
				s.queue_free()
		shades.clear()
		if giant:
			Small.gone("loose")
		for a in [waves, hops, hands, rain, drifts]:
			for x in a:
				if is_instance_valid(x["s"]):
					x["s"].queue_free()
			a.clear()
		for n in [skull, glow, pool]:
			if is_instance_valid(n):
				n.queue_free()
		if is_instance_valid(m) and m.has_meta("amalgam_hall"):
			m.remove_meta("amalgam_hall")
		queue_free()
