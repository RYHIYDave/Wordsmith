## THE FLESHMANCER'S ENTRANCE (floor 5), for boss_cine.gd: "YOUR BONES WILL SERVE" (its art: src/art/fleshmancer_bones.ts, baked by
## tools/bake_fleshmancer_entrance.ts; how such a scene is made: docs/audit/2026-12-20/boss-intros).
## His own dead lie before him on the floor, as many as his first raising calls up (fleshmancer.gd RAISE.n: three), and he looks down at them.
## The gate falls: he does not look round. He lifts an open hand and they are dragged up with it by the breastbone, toes last; he closes it and
## TEARS it wide, and all they wore and were goes off them as strips of cloth, ash and violet smoke into the skull on his staff. Quiet: bare bones
## hang in the air. They drop, a knee, a hand on the blade, rattle, stand; he glides round behind them; one after another the skulls turn.
## "Your bones will serve." His staff comes down at the hero, and they walk. IT TOUCHES NOBODY.
## AND THEY STAY: they are his first raising (fleshmancer.gd raised_already), and his own first `raise` waits its whole time. Cut short, or on a
## retry, none of that: his fight as it is without the scene.
## HIS PICTURES HERE ARE A FIGURE OF THEIR OWN (fleshmancer_entrance_bones), put on him as he is set there and let go of with the scene; his glide
## and his stand in it are his fight's own. One painting for every laying: he is turned to the left of the screen, his staff in his right hand.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const DIR := "res://assets/monsters"
const FIGURE := "fleshmancer_entrance_bones"
## (HE PAINTED ANEW, off: he and the cloth's flight from a figure of its own; his three dead stay the scene's: fleshmancer_anew.gd)
const Anew := preload("res://scripts/fleshmancer_anew.gd")
const ANEW_FIGURE := "fleshmancer_anew_entrance"
## (HIS NEW FIGHT, off: the body of its first act here too, the borrowed arm on him: src/art/fleshmancer_fight_entrance.ts)
const FIGHT_FIGURE := "fleshmancer_fight_entrance"


static func fights() -> bool:
	return Anew.FLESH_ANEW and Anew._fight().FLESH_FIGHT


static func his_figure() -> String:
	return FIGHT_FIGURE if fights() else ANEW_FIGURE

## (HIS THREE THE PRISON'S NEW DEAD, off: act1/dead2.gd; the bones that hang, drop and turn a figure of their own too, tools/fleshmancer_dead_anew_bake.ts)
const Dead2 := preload("res://scripts/act1/dead2.gd")
## (and as they lie before it, in their robes, out of the cult painted anew, off: cult_anew.gd)
const CultAnew := preload("res://scripts/cult_anew.gd")


## Whose pictures his three are by the two switches: "" the scene's own.
static func dead_figure() -> String:
	if fights():
		return "fleshmancer_dead_both"
	if Dead2.DEAD_ANEW:
		return "fleshmancer_dead_both" if CultAnew.CULT_ANEW else "fleshmancer_dead_anew"
	return "fleshmancer_dead_cult" if CultAnew.CULT_ANEW else ""

const T := preload("res://scripts/fleshmancer_entrance_times.gd")
const LINE := "Your bones will serve."

## (what is played and not drawn, seconds: he goes round behind them; his line; his staff's sweep; they walk; the fight)
const ROUND := [T.STOOD, T.STOOD + 1.35]
const SAY := T.TURNED - 0.35
const LOWER := 8.2
const WALK := LOWER + 0.32
const LONG := LOWER + T.LOWER_LONG + 0.03
## (their pace as they set off, tiles a second; and how long after the scene none of them strikes)
const PACE := 1.1
## (the new dead's walk is drawn for three tiles a second: so much of it at that pace, and their feet do not slide)
const STEPS := 0.37
const CALM := 1.3

## THE SWITCH, on (`--fleshintro=0` for a run without: main.gd): off, he opens as he did before.
static var FLESH_INTRO: bool = preload("res://scripts/late_flags.gd").of("boss_cines/fleshmancer", "FLESH_INTRO", true)

const ENTRANCE := {
	"switch": "FLESH_INTRO",
	"wait": {"at": "place_at", "clip": "idle"}, "at_once": true,
	"long": LONG,
	"breath": 1.4,
	"no_ring": true,
	"alone": true,
	"zoom": 2.0, "ease": 10.0,
	"cam": "cam",
	"line_beside": 24.0, "line_gap": 90.0,
	"walks": true,
	"light": {"r": 104.0, "a": 1.0, "up": 26.0, "pool": "#ff4f8a", "pool_a": 0.12, "pool_r": 62.0, "pool_from": -10.0, "pool_in": 0.2},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "scene"},
		## (the hand; the three of them dragged off the stone; and silence)
		{"t": T.RISE, "do": "sound", "name": "reap_rise", "db": -10.0},
		{"t": T.RISE + 0.15, "do": "sound", "name": "step_carpet", "db": -5.0},
		{"t": T.RISE + 0.6, "do": "sound", "name": "step_carpet", "db": -7.0},
		{"t": T.RISE + 1.05, "do": "sound", "name": "bowDraw", "db": -13.0},
		{"t": T.GRIP + 0.05, "do": "sound", "name": "tut_step", "db": -8.0},
		{"t": T.TEAR, "do": "sound", "name": "flesh_tear", "db": -2.0},
		{"t": T.TEAR + 0.1, "do": "kick", "n": 5.0},
		{"t": T.TORN + 0.12, "do": "sound", "name": "fire", "db": -5.0},
		## (they drop, one, two, three; the blades; the rattle)
		{"t": T.LAND, "do": "sound", "name": "atkBones", "db": -5.0},
		{"t": T.LAND, "do": "kick", "n": 1.6},
		{"t": T.LAND + T.APART, "do": "sound", "name": "break_bone", "db": -13.0},
		{"t": T.LAND + 2.0 * T.APART, "do": "sound", "name": "atkBones", "db": -8.0},
		{"t": T.GRAB + 0.08, "do": "sound", "name": "atkSteel", "db": -17.0},
		{"t": T.GRAB + 0.2, "do": "sound", "name": "bones_hurt", "db": -7.0},
		{"t": T.TURN + 0.05, "do": "sound", "name": "tut_step", "db": -5.0},
		{"t": T.TURN + T.TURN_GAP + 0.05, "do": "sound", "name": "tut_step", "db": -5.0},
		{"t": T.TURN + 2.0 * T.TURN_GAP + 0.05, "do": "sound", "name": "tut_step", "db": -4.0},
		{"t": SAY, "do": "own", "fn": "his_line", "secs": 2.2, "says": true},
		{"t": SAY - 0.75, "do": "own", "fn": "his_name", "secs": 3.2},
		{"t": LOWER, "do": "own", "fn": "lower"},
		{"t": LOWER + 0.14, "do": "sound", "name": "swing", "db": -6.0},
		{"t": LOWER + 0.28, "do": "sound", "name": "fire", "db": -8.0},
		{"t": WALK, "do": "sound", "name": "bones_aggro", "db": -7.0},
	],
}

## (how far in from the gate's line the hero stands as it falls, tiles: boss_cines/chained.gd HERO_IN)
const HERO_IN := 2.4
## Where the hero may stand from his place, screen units: to the right (his back half to the gate) first, else to the left, past the dead.
const RIGHT := [150.0, 160.0, 140.0, 170.0]
const LEFT := [-245.0, -255.0, -235.0, -265.0]
const DOWN := [5.0, 15.0, -5.0, 25.0, -15.0, 32.0, -25.0]
## Where he ends, behind his three from where the hero is.
const BEHIND := {"right": Vector2(-52, -52), "left": Vector2(0, 0)}
## (so far clear of the hall's two walls toward the eye, tiles: nothing of them over the scene)
const NEAR_WALL := 3.2


static func _free(m, p: Vector2, room: Dictionary) -> bool:
	for o in [Vector2.ZERO, Vector2(0.5, 0), Vector2(-0.5, 0), Vector2(0, 0.5), Vector2(0, -0.5)]:
		var q: Vector2 = p + o
		if not m.mgr.map.walkable(floori(q.x), floori(q.y)) or not m.mgr.clear(q.x, q.y, 0.3):
			return false
	return p.x < float(room["x"]) + float(room["w"]) - NEAR_WALL and p.y < float(room["y"]) + float(room["h"]) - NEAR_WALL


## {at: his place, side: which side of him the hero is on, hero}; {} where nowhere is clear.
static func place(m, places: Array) -> Dictionary:
	var map = m.mgr.map
	for d in map.doors:
		if d["kind"] != "bossgate" or not map.in_room(map.room(int(d["room"])), m.world):
			continue
		var room: Dictionary = map.room(int(d["room"]))
		var inn := -float(d["out"])
		var mid := float(d["a"]) + (d["tiles"] as Array).size() / 2.0
		var gate := Vector2(mid, float(d["plane"])) if d["alongX"] else Vector2(float(d["plane"]), mid)
		var hero_at := gate + (Vector2(0, inn) if d["alongX"] else Vector2(inn, 0)) * HERO_IN
		for side in ["right", "left"]:
			for dy in DOWN:
				for dx in (RIGHT if side == "right" else LEFT):
					var at: Vector2 = hero_at - Iso.to_world(Vector2(dx, dy))
					var all := [at, at + Iso.to_world(BEHIND[side])]
					for p in places:
						all.append(at + Iso.to_world(Vector2(p[0], p[1])))
					if all.all(func(q): return _free(m, q, room)):
						return {"at": at, "side": side, "hero": hero_at, "off": Vector2(dx, dy)}
	return {}


static func place_at(m) -> Dictionary:
	if m.mgr == null or m.mgr.map == null or m.has_meta("bones") or not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [DIR, FIGURE]):
		return {}
	var look = m.mgr.main.look if m.mgr.main != null else null
	if look == null or look.stands == null:
		return {}
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, FIGURE]))
	var P := place(m, data["places"])
	if OS.has_environment("WS_BOSSINTRO_FILM") or load("res://scripts/boss_cine.gd").SWEEP_LOG:
		print("FLESHMANCER BONES %s" % P)
	if P.is_empty():
		return {}
	var b := Bones.new()
	b.m = m
	b.data = data
	b.at = P["at"]
	b.side = P["side"]
	b.look = look
	b.fig = dead_figure()
	# (the scene's own sheets are held only while something of them is shown)
	if not (Anew.FLESH_ANEW and dead_figure() != ""):
		b.art = BakedFigure.new(DIR, FIGURE, data["info"])
	b.his = b.art
	b.streams = b.art
	if Anew.FLESH_ANEW:
		var own: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, his_figure()]))
		b.his = BakedFigure.new(DIR, his_figure(), own["info"])
		b.streams = b.his
		data["stream"] = own["stream"]
		data["stream_from"] = own["stream_from"]
	if dead_figure() != "":
		var theirs: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, dead_figure()]))
		b.art = BakedFigure.new(DIR, dead_figure(), theirs["info"])
		data["dead"] = theirs["dead"]
		data["blades"] = theirs["blades"]
		if Dead2.DEAD_ANEW or fights():
			for n in theirs["looks"]:
				b.bones.append(Dead2.figure(m.mgr, BakedFigure, "skeleton", int(n)))
	if b.bones.is_empty():
		b.bone = BakedFigure.new(DIR, "skeleton_bones", {"skeleton_bones": m.mgr._info["skeleton"]})
	b.own_art = m.art
	m.art = b.his
	m.set_meta("bones", b)
	m.set_meta("fleshmancer_scene", b)
	m.mgr.add_child(b)
	return {"at": P["at"], "face": P["hero"] - P["at"]}


static func bones_of(m) -> Node:
	var b = m.get_meta("bones") if m.has_meta("bones") else null
	return b if b != null and is_instance_valid(b) else null


## THE CAMERA: him, his dead and the hero, all in it, from first to last.
static func cam(c, _V: Vector2) -> Dictionary:
	var b = bones_of(c.m)
	if b == null:
		return {}
	var home: Vector2 = Iso.to_screen(b.at.x, b.at.y)
	var h: Vector2 = c.hero.position - home
	# (close, three dots of the screen to one of theirs, while the hero is in it so; back to two as he comes round behind them)
	var k: float = c._ease(clampf((c.t - T.STOOD + 0.2) / 0.7, 0.0, 1.0))
	var x := (minf(-190.0, h.x - 30.0) + maxf(48.0, h.x + 32.0)) / 2.0
	# (painted anew he stands higher, the fire on his staff higher still: the picture let up a little)
	if fights():
		# (let out as the great arm tears up and wide: all of it in the picture)
		var w: float = c._ease(clampf((c.t - T.GRIP + 0.3) / 0.5, 0.0, 1.0)) * (1.0 - c._ease(clampf((c.t - T.QUIET) / 0.6, 0.0, 1.0)))
		return {"at": home + Vector2(x + 8.0, lerpf(-57.5, -62.0, k) - 26.0 * w), "zoom": lerpf(2.45, 1.8, k) - 0.3 * w}
	if Anew.FLESH_ANEW:
		return {"at": home + Vector2(x, lerpf(-47.0, -50.0, k)), "zoom": lerpf(3.0, 2.0, k)}
	return {"at": home + Vector2(x, lerpf(-34.0, -44.0, k)), "zoom": lerpf(3.0, 2.0, k)}


static func his_line(c, b) -> void:
	c.m.call_line(LINE, float(b.get("secs", 2.4)))
	var s = bones_of(c.m)
	if s != null and s.side == "left":
		# (toward the hero, but over the heads of his three)
		c.m._say_kept = {"frame": c.m._said_frame, "at": {"x": -(c.m.PF.width(LINE) + 10.0) / 2.0 - 18.0, "y": -70.0, "tail": false}}


## His name, low, without the words he carries (with them it runs from edge to edge).
static func his_name(c, b) -> void:
	if c.main != null:
		c.main.boss_card("The Fleshmancer", float(b["secs"]))
		if c.main._hud != null:
			c.main._hud.card["at"] = 0.81


static func lower(c, _b) -> void:
	var b = bones_of(c.m)
	if b != null:
		b.lower()


## HIS DEAD, and what goes off them, played by the scene's own clock; his place and his fight's pictures through the rest of it; and what he has at
## its end. Cut short, everything of it gone at once.
class Bones extends Node:
	var m
	var look
	var data: Dictionary
	var art
	## (him: the scene's own figure, or the one painted anew)
	var his
	## (whose the pictures of what is torn off them are; the three's own pictures once they stand: one for all, or the prison's new dead, one each)
	var streams
	var bone
	var bones: Array = []
	var fig := ""
	var own_art
	var at: Vector2
	var side := ""
	var spr: Array = []
	var blades: Array = []
	var shade: Array = []
	var stream: Sprite2D
	var lights: Node2D
	var _lit: Array = []
	var given := false
	var over := false
	var _t := -1.0

	func _ready() -> void:
		for i in data["places"].size():
			var w := _place(i)
			var s := Sprite2D.new()
			s.texture = Glow.tex()
			s.modulate = Color(0.0, 0.0, 0.02, 0.95)
			s.position = _on_floor(w)
			look.flat_layer.add_child(s)
			shade.append(s)
			var b := Sprite2D.new()
			b.centered = false
			b.position = _on_floor(w)
			look.flat_layer.add_child(b)
			blades.append(b)
			spr.append(_stand(w))
			if fig != "":
				b.material = Anew.ink("%s/%s_ink.png" % [DIR, fig])
				spr[i].material = b.material
			_put(b, int(data["blades"][i]))
		# (what is torn off them goes behind them all: sorted a hair behind the farthest of them, its place on the screen his)
		stream = _stand(at)
		if Anew.FLESH_ANEW:
			stream.material = Anew.ink("%s/%s_ink.png" % [DIR, load("res://scripts/boss_cines/fleshmancer.gd").his_figure()])
		stream.position = _on_floor(at) + Vector2(0, -31)
		lights = Node2D.new()
		lights.z_index = 51
		lights.material = Glow.added()
		lights.draw.connect(func() -> void:
			for l in _lit:
				var r: float = l["r"]
				lights.draw_texture_rect(Glow.tex(), Rect2(l["at"] - Vector2(r, r), Vector2(r, r) * 2.0), false, l["c"]))
		look.stands.add_child(lights)
		_show(0.0)

	func _place(i: int) -> Vector2:
		return at + Iso.to_world(Vector2(data["places"][i][0], data["places"][i][1]))

	func _on_floor(w: Vector2) -> Vector2:
		return Iso.to_screen(w.x, w.y) - Vector2(0, float(m.mgr.map.lift_at(w.x, w.y)))

	func _stand(w: Vector2) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.position = _on_floor(w)
		look.stands.add_child(s)
		return s

	func _put(s: Sprite2D, i: int) -> void:
		var of = streams if s == stream else art
		var f: Array = of._frames[i]
		var p: Dictionary = of._parts[int(f[5])]
		var d := float(p.get("density", 1))
		var tex := AtlasTexture.new()
		tex.atlas = of.sheets[int(f[0])]
		tex.region = Rect2(f[1], f[2], f[3], f[4])
		Ink.wear(s, tex)
		s.scale = Vector2.ONE * 2.0 / d
		s.offset = -Vector2(p["ax"], p["ay"]) * d
		for l in p.get("lights", []):
			_lit.append({"at": s.position + Vector2(float(l["x"]) - float(p["ax"]), float(l["y"]) - float(p["ay"])) * 2.0, "r": float(l["r"]) * 2.0, "c": Glow.tint(l)})

	## Where one of them is on the floor, and how far round its walk, `t` seconds in.
	func _walks(i: int, t: float) -> Vector2:
		var w := _place(i)
		var k := maxf(0.0, t - WALK - 0.06 * i)
		return w + (m.mgr.hero.world - w).normalized() * PACE * k

	func _show(t: float) -> void:
		_lit.clear()
		var f := int(floorf(t * 30.0 + 0.001))
		for i in spr.size():
			var s: Sprite2D = spr[i]
			var up: float = smoothstep(T.RISE + 0.6, T.HUNG, t) * (1.0 - smoothstep(T.DROP + T.APART * i, T.LAND + T.APART * i, t))
			var flat := 1.0 - smoothstep(T.RISE + 0.3, T.RISE + 1.3, t)
			shade[i].scale = Vector2(56.0 + 10.0 * flat - 12.0 * up, 27.0 - 5.0 * up) / Glow.tex().get_size()
			# (a pale light on each, so that they are seen for what they are wherever in the hall they lie; gone as the camera draws back)
			var pale := 1.0 - smoothstep(T.STOOD, T.UP, t)
			if pale > 0.01:
				_lit.append({"at": s.position + Vector2(0, -10.0 - 34.0 * up), "r": 62.0, "c": Color(0.66, 0.6, 0.86, (0.28 if i == 1 else 0.2) * pale)})
			blades[i].visible = t < T.GRAB + T.APART * i - 0.001
			if t < T.TURNED:
				var of: Array = data["dead"]["R" if side == "right" else "L"][i]
				_put(s, int(of[mini(f, of.size() - 1)]))
				continue
			var w := _walks(i, t)
			s.position = _on_floor(w)
			shade[i].position = s.position
			# (four facings are all it has: turned to its nearer front, its face and not its back)
			var to := Vector2(1, 0) if side == "right" else Vector2(0, 1)
			var list := "walk" if t >= WALK + 0.06 * i else "idle"
			var on: float = t - (WALK + 0.06 * i if list == "walk" else T.TURNED)
			var it = bone if bones.is_empty() else bones[i]
			if not bones.is_empty():
				s.material = Dead2.ink("pal_robe")
				on *= STEPS if list == "walk" else 1.0
			var p: Dictionary = it.frame(to.x, to.y, list, int(on * it.fps(list)) % it.count(0, list))
			if bones.is_empty():
				Ink.wear(s, p["tex"])
			else:
				s.texture = p["tex"]
			s.scale = Vector2.ONE * float(p["scale"])
			s.offset = p["offset"]
			s.flip_h = bool(p["flip"])
			for l in p["lights"]:
				_lit.append({"at": s.position + Vector2(float(l["dx"]), float(l["dy"])) * 2.0, "r": float(l["r"]) * 2.0, "c": Glow.tint(l)})
		if given:
			# (his hood lit from below)
			_lit.append({"at": m.position + Vector2(0, -34), "r": 34.0, "c": Color(1.0, 0.31, 0.54, 0.1 if Anew.FLESH_ANEW else 0.3)})
		var g := f - int(data["stream_from"])
		stream.visible = g >= 0 and g < data["stream"].size() and int(data["stream"][g]) >= 0
		if stream.visible:
			_put(stream, int(data["stream"][g]))
			stream.offset += (_on_floor(at) - stream.position) / stream.scale
		lights.queue_redraw()

	## He, once he stands as in his fight: round behind them in his fight's own glide, then turned to the hero, a facing at a time.
	func _round(t: float) -> void:
		if not given:
			own(true)
		var to: Vector2 = BEHIND[side]
		var from: float = ROUND[0]
		var k := smoothstep(0.0, 1.0, clampf((t - from) / (float(ROUND[1]) - from), 0.0, 1.0)) if to != Vector2.ZERO else 1.0
		m.world = at + Iso.to_world(to) * k
		var ways := [Vector2(0, 1), Vector2(1, 1), Vector2(1, 0)] if side == "right" else [Vector2(0, 1), Vector2(-1, 1)]
		var turn: float = (t - float(ROUND[1]) + 0.16) / 0.12 if side == "right" else (t - from - 0.35) / 0.12
		m.face = (ways[clampi(int(floorf(turn)) + 1, 0, ways.size() - 1)] as Vector2).normalized()
		var list := "walk" if k > 0.02 and k < 0.98 else "idle"
		if m.art == own_art and str(m._list) != list:
			m._set_list(list, true)

	func _process(_dt: float) -> void:
		if not is_instance_valid(m):
			queue_free()
			return
		var c = m.cine
		if c == null or m.dead:
			# (its end, or cut short: only at its end are they his)
			if _t >= LONG - 0.1 and not m.dead and m.mgr.hero.alive:
				var spots: Array = []
				for i in spr.size():
					spots.append(_walks(i, LONG))
				m.h2.raised_already(m, spots, m.mgr.hero, bone if bones.is_empty() else bones, (LONG - WALK) * (1.0 if bones.is_empty() else STEPS), CALM)
			own(false)
			_clear()
			return
		# (his light on the floor violet, and thin: it is on his edges, never a pool that bleaches him)
		if not has_meta("lit") and load("res://scripts/boss_cines/fleshmancer.gd").fights():
			set_meta("lit", true)
			c.spec = c.spec.duplicate()
			c.spec["light"] = c.spec["light"].duplicate()
			c.spec["light"]["pool"] = "#5a3cb0"
			c.spec["light"]["pool_a"] = 0.07
		if c.waiting:
			_spots()
			return
		_t = maxf(0.0, float(c.t))
		# (the music let down while they hang, till they are on their feet)
		if _t >= T.RISE + 0.9 and _t < T.LAND and m.mgr.main != null and m.mgr.main.music != null:
			m.mgr.main.music.quiet(0.2)
		if _t >= T.STOOD:
			_round(_t)
			if m.art == his and _t >= LOWER + T.LOWER_LONG:
				own(true)
		_show(_t)
		_spots()

	func _spots() -> void:
		var c: Vector2 = Iso.to_screen(at.x, at.y)
		look.spot((c + Vector2(-112, -30)) / 2.0, 92.0, 1.0)
		for s in spr:
			for up in [-62, -22]:
				look.spot((s.position + Vector2(0, up)) / 2.0, 44.0, 1.0)
		look.spot((m.mgr.hero.position + Vector2(0, -24)) / 2.0, 40.0, 0.7)

	func lower() -> void:
		m.art = his
		m._list = ""
		m._set_list("lowerR" if side == "right" else "lowerL", true)
		m._show()

	## His fight's own pictures on him; cut short, he is stood where the scene has him.
	func own(shown: bool) -> void:
		if not is_instance_valid(m) or m.art == own_art:
			given = true
			return
		given = true
		m.art = own_art
		m._list = ""
		m._set_list("idle", true)
		if shown or not m.dead:
			m._show()

	func _clear() -> void:
		if over:
			return
		over = true
		if is_instance_valid(m):
			m.remove_meta("bones")
			m.remove_meta("fleshmancer_scene")
		queue_free()

	func _exit_tree() -> void:
		for s in spr + blades + shade + [stream, lights]:
			if is_instance_valid(s):
				s.queue_free()
