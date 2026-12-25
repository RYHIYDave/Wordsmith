## THE CHAINED ONE'S ENTRANCE (floor 3), for boss_cine.gd: HE PULLS THE PILLARS DOWN (its art: src/art/chained_scene.ts and
## chained_pillars.ts, baked by tools/bake_chained_entrance.ts; how such a scene is made: docs/audit/2026-12-20/boss-intros).
## HE HANGS BEFORE YOU COME IN (`wait`): from the moment the floor is laid, by the wrists, before two pillars of his hall's own stone
## (work_at: his place, and the pillars stood behind him), one slow breath round and round, his chains creaking.
## The gate drops: his cage flares and his head comes up to the hero, held dead still; his feet are dragged under him; THE HAUL, a strain
## that grows, the pillars bending over him, splitting; they go, he is flung one stride out of it and they come down BEHIND him; he throws
## both fists up and wide, roaring, his chains flying over him; draws himself up through the dust, "Mmmph... FREE...", dead still for the whole of it; then into his fight's own stand, his name, the fight.
## IT DOES NOT TOUCH THE HERO (the owner, 22 Dec 2026: "It doesn't always need to hit the character.  It's fine if that's the idea, but let's
## not fall into a pattern"): thin dust along the floor past the hero's feet, no more. What is left of the pillars lies flat, walked over.
## HIS PICTURES HERE ARE A FIGURE OF THEIR OWN (chained_entrance_front, _frontL), put on him as he is hung up and taken off as his fight
## begins: only the front his hall shows is read, and it is let go of with the scene. His fight's files are not touched.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const Times := preload("res://scripts/chained_entrance_times.gd")
const DIR := "res://assets/monsters"
## (HE PAINTED ANEW, off: the same scene and times, he and his pillars from pictures of their own, a byte a dot: chained_anew.gd)
const Anew := preload("res://scripts/chained_anew.gd")
const GO := Times.GO
const CRASH := Times.CRASH
const SAY := Times.SCENE
const T_SETTLE := SAY + Times.VOICE + 0.1
const OVER := T_SETTLE + Times.SETTLE
const LINE := "Mmmph... FREE..."

const ENTRANCE := {
	"wait": {"at": "work_at", "clip": "idle", "min_lead": 0.4, "sound": "f3_chains", "db": -9.0, "near": 6.0, "far": 13.0},
	"long": OVER + 0.1,
	"breath": 1.4,
	## (the dotted ring of his words is not drawn under him while it plays: shadows.gd)
	"no_ring": true,
	## (close on him from the gate to the end of the great pose, the hero out of the frame: boss_cine.gd; one move in, one move out)
	"hero_out": true,
	"zoom": 1.7, "toward": 1.35, "up": 112.0, "ease": 10.0,
	"line_beside": 16.0,
	## (one stride out of it: his pictures carry him so far; his place goes on by it as his fight takes him up)
	"follow": {"from": GO - 0.04, "to": GO + 0.23, "fwd": FWD, "left": 0.0},
	"both": {"from": Times.ROAR_END, "to": Times.ROAR_END + 0.5},
	"light": {"r": 104.0, "a": 1.0, "up": 44.0, "pool": "#ff7a4a", "pool_a": 0.22, "pool_r": 52.0, "pool_from": -10.0, "pool_in": 0.2},
	"beats": [
		{"t": 0.0, "do": "own", "fn": "his_way"},
		{"t": 0.0, "do": "clip", "clip": "scene"},
		{"t": 0.02, "do": "sound", "name": "fire", "db": -8.0},
		{"t": Times.FEET, "do": "sound", "name": "f3_chains", "db": -13.0},
		## (the iron drawn tight under the haul; his voice is kept for the great pose)
		{"t": Times.HAUL, "do": "own", "fn": "strain"},
		## (each jerk: the chains run out through the rings; at the third they catch, and the stone goes)
		{"t": Times.JERK_1, "do": "sound", "name": "chain_snap", "db": -19.0},
		{"t": Times.JERK_1, "do": "kick", "n": 1.0},
		{"t": Times.JERK_2, "do": "sound", "name": "chain_snap", "db": -17.0},
		{"t": Times.JERK_2, "do": "kick", "n": 1.6},
		{"t": Times.JERK_3, "do": "sound", "name": "chain_snap", "db": -15.0},
		{"t": Times.JERK_3, "do": "kick", "n": 2.4},
		{"t": Times.CAUGHT, "do": "sound", "name": "ledge_crumble", "db": -14.0},
		{"t": Times.CAUGHT, "do": "kick", "n": 2.6},
		{"t": GO, "do": "sound", "name": "chain_snap", "db": -4.0},
		{"t": CRASH - 0.14, "do": "sound", "name": "slam", "db": -7.0},
		{"t": CRASH, "do": "sound", "name": "slam", "db": 3.0},
		{"t": CRASH, "do": "sound", "name": "explode", "db": 1.0},
		{"t": CRASH, "do": "kick", "n": 6.0},
		{"t": CRASH, "do": "hold", "secs": 0.09},
		{"t": CRASH, "do": "own", "fn": "floor_dust"},
		## (the great pose: his roar, over the crash; the last of the stones off his shoulders as he lets it down)
		{"t": Times.ROAR - 0.06, "do": "sound", "name": "chained_roar", "db": 1.0},
		{"t": Times.ROAR_END, "do": "own", "fn": "shed"},
		{"t": CRASH + 0.1, "do": "sound", "name": "ledge_crumble", "db": -1.0},
		{"t": CRASH + 0.45, "do": "sound", "name": "ledge_crumble", "db": -9.0},
		{"t": Times.RISEN - 0.4, "do": "sound", "name": "f3_chains", "db": -8.0},
		{"t": Times.STRODE, "do": "own", "fn": "stride"},
		## (as his arms come down and he draws himself up, the camera eases back to both of them, there before his line)
		{"t": Times.ROAR_END + 0.05, "do": "shot", "kind": "both", "zoom": "fit", "most": 1.8, "secs": 0.3},
		{"t": SAY, "do": "own", "fn": "his_line", "secs": Times.VOICE, "says": true},
		{"t": T_SETTLE, "do": "clip", "clip": "settle"},
		{"t": T_SETTLE + 0.1, "do": "sound", "name": "f3_chains", "db": -10.0},
		{"t": OVER - 0.7, "do": "name", "secs": 3.4},
		{"t": OVER - 0.5, "do": "shot", "kind": "both", "zoom": 1.0, "secs": 0.6},
		{"t": OVER, "do": "own", "fn": "his_own"},
	],
}
## (how far on his fight takes him up, tiles, from where he hung: written with his pictures, `shift`; the middle of the two fronts' for the camera)
const FWD := 3.0

## (his stride's way is a little to one side or the other of his facing, by which front he is seen from: the stage told of it)
static func his_way(c, _b) -> void:
	var pil = c.m.get_meta("pillars") if c.m.has_meta("pillars") else null
	if pil == null:
		return
	c.spec = c.spec.duplicate(true)
	c.spec["follow"]["fwd"] = pil.shift.x
	c.spec["follow"]["left"] = pil.shift.y * float(c.Facings.hand(c.m.art, c.m.face))

static func his_line(c, b) -> void:
	c.m.call_line(LINE, float(b.get("secs", 2.4)))

static func strain(c, _b) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play("f3_chains", -11.0)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = 0.62

static func shed(c, _b) -> void:
	if c.m.mgr.fx == null:
		return
	var FL = load("res://scripts/fx_looks.gd")
	c.m.mgr.fx.spray(c.m.world.x, c.m.world.y, 10, PackedColorArray([FL.P["st6"], FL.P["st5"], FL.P["st4"]]), 0.8, 30.0, 52.0)

## Thin dust along the floor past the hero's feet, from him outward: nothing in it strikes.
static func floor_dust(c, _b) -> void:
	if c.m.mgr.fx == null or not is_instance_valid(c.hero):
		return
	var from: Vector2 = c.m.world
	var way: Vector2 = c.hero.world - from
	for i in 5:
		var p: Vector2 = from + way * (0.55 + 0.14 * i) + way.orthogonal().normalized() * (0.5 if i % 2 else -0.5)
		c.m.mgr.fx.smoke(p.x, p.y, 0.6, 2)

## HIS STRIDE DONE: his place goes on to where his pictures have carried him, and they are hung from there from now on (list `rise`), in the
## same frame: nothing of him is seen to move; his light, his ring on the floor and his line are with him.
static func stride(c, _b) -> void:
	var m = c.m
	var pil = m.get_meta("pillars") if m.has_meta("pillars") else null
	if pil == null:
		return
	var f: Vector2 = m.face.normalized()
	m.world = m.world + f * pil.shift.x + Vector2(f.y, -f.x) * pil.shift.y
	c._moved = true
	m._set_list("rise", true)
	m._anim_t = maxf(0.0, c.t - Times.STRODE)
	m._place()
	m._show()

## His fight's own pictures on him again: his last here is their first.
static func his_own(c, _b) -> void:
	var pil = c.m.get_meta("pillars") if c.m.has_meta("pillars") else null
	if pil != null and is_instance_valid(pil):
		pil.give_back()


## THE PILLARS, THE DUST AND WHAT IS LEFT: stood behind him as he is hung up, each picture round its own point on the floor, played by his
## scene's own clock (so a held frame holds them too). It also puts his fight's pictures back on him, at the scene's end or cut short.
class Pillars extends Node:
	var m
	var look
	var art
	var own
	var pics: Dictionary
	var shift: Vector2
	var foot: Vector2
	var base: Vector2
	var spr := {}
	var laid := false
	var done := false
	## THE HALL GIVES HIM THE LIGHT: the fire grates of its floor sunk to a third as his cage flares, and back as his fight begins (each a dark laid
	## over the grate itself, under every figure, and its glow taken down: [the dark, the glow, the glow's own strength]); and its hanging
	## chains that cross him or his pillars faded out from the gate's fall till then.
	var grates: Array = []
	var hung: Array = []
	var dim := 0.0
	var gone := 0.0
	const DIM := 0.67

	func _hall() -> void:
		var glows: Array = look.data.get("glows", [])
		for i in mini(glows.size(), look._glow_at.size()):
			var r := float(glows[i][3])
			var n = look._glow_at[i]
			# (a floor grate's glow is 60 across, the great one's 168; a wall's torch 56, a basket 29)
			if n == null or r < 59.0:
				continue
			var at: Vector2 = Vector2(float(glows[i][1]), float(glows[i][2])) * 2.0
			if at.distance_to(base) > 900.0:
				continue
			var half := 2.0 if r > 100.0 else 0.5
			var p := Polygon2D.new()
			p.polygon = PackedVector2Array([Iso.to_screen(-half, -half), Iso.to_screen(half, -half), Iso.to_screen(half, half), Iso.to_screen(-half, half)])
			p.position = at
			p.color = Color(0.03, 0.02, 0.05, 0.0)
			look.flat_layer.add_child(p)
			grates.append([p, n, n.modulate.a])
		var over := Rect2(base + Vector2(-230, -330), Vector2(460, 420))
		for s in look.stands.get_children():
			if s is Sprite2D and s.region_enabled and s.region_rect.size == Vector2(32, 238) and over.intersects(Rect2(s.position + s.offset, s.region_rect.size)):
				hung.append(s)

	func _light(dt: float, on: bool, seen: bool) -> void:
		dim = move_toward(dim, 1.0 if on else 0.0, dt / 0.3)
		gone = move_toward(gone, 1.0 if seen else 0.0, dt / 0.35)
		for g in grates:
			if is_instance_valid(g[0]) and is_instance_valid(g[1]):
				g[0].color.a = DIM * dim
				g[1].modulate.a = float(g[2]) * (1.0 - DIM * dim)
		for s in hung:
			if is_instance_valid(s):
				s.modulate.a = 1.0 - gone

	func _pic(key: String, at: Vector2, before: float) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		# (sorted so far up the screen from its own foot: the dust behind the pillars, what boils over them before them, all of it behind him)
		s.position = base + at + Vector2(0, before)
		s.set_meta("before", before)
		if Anew.is_his(art.name):
			s.material = Anew.ink(Anew.ink_of(art.name))
		s.visible = false
		look.stands.add_child(s)
		spr[key] = s
		return s

	func _show(key: String, name: String, i: int) -> void:
		var s: Sprite2D = spr[key]
		var fr: Array = pics[name]["frames"]
		if i < 0 or i >= fr.size():
			s.visible = false
			return
		var f: Dictionary = own.pic(art, int(fr[i]))
		Ink.wear(s, f["tex"])
		s.offset = f["offset"] - Vector2(0, float(s.get_meta("before")) / float(f["scale"]))
		s.scale = Vector2.ONE * float(f["scale"])
		s.visible = true

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		if not done and c == null:
			# (cut short)
			give_back()
		var t := 0.0
		if done:
			t = 99.0
		elif str(m._list) == "scene":
			t = float(m._anim_t)
		elif str(m._list) == "rise":
			t = float(c.t)
		elif str(m._list) == "settle":
			t = float(c.t)
		# (his fight's pictures, let go of while he hangs far off, read in ahead of it once the hero is near: monsters.gd _hold_near)
		if not done and own_art != null and own_art.near and m.mgr.hero != null and m.world.distance_to(m.mgr.hero.world) < 22.0:
			m.mgr._far_for[own_art.name] = 0.0
			own_art.fetch()
			own_art.collect()
		if t >= float(pics["leftL"]["from"]) and not laid:
			laid = true
			for k in ["L", "R"]:
				spr[k].visible = false
				var f: Dictionary = own.pic(art, int(pics["left" + k]["frames"][0]))
				var s := Sprite2D.new()
				s.centered = false
				Ink.wear(s, f["tex"])
				s.offset = f["offset"]
				s.scale = Vector2.ONE * float(f["scale"])
				s.position = base + own.at_px(pics["left" + k]["at"], str(art.name))
				s.name = "chained_pillar_left_" + k
				if Anew.is_his(art.name):
					s.material = Anew.ink(Anew.ink_of(art.name))
				look.flat_layer.add_child(s)
		if not laid:
			for k in ["L", "R"]:
				var nm := "stand"
				if t >= Times.GO:
					nm = "fall"
				elif t >= Times.HAUL:
					nm = "haul"
				var P: Dictionary = pics[nm + k]
				_show(k, nm + k, mini(int((t - float(P["from"])) * float(P["fps"])) if nm != "stand" else 0, (P["frames"] as Array).size() - 1))
		for k in ["dust", "dustNear"]:
			_show(k, k, int(floorf((t - float(pics[k]["from"])) * float(pics[k]["fps"]))) if t >= float(pics[k]["from"]) else -1)
		_light(dt, not done and t > 0.0, not done and c != null and not c.waiting)
		if done and dim <= 0.0 and gone <= 0.0:
			_clear()

	var own_art

	func give_back() -> void:
		if done:
			return
		done = true
		if not is_instance_valid(m):
			return
		m.art = own_art
		m._list = ""
		m._set_list("idle", true)
		m._show()

	func _clear() -> void:
		dim = 0.0
		gone = 0.0
		_light(0.0, false, false)
		for g in grates:
			if is_instance_valid(g[0]):
				g[0].queue_free()
		grates = []
		hung = []
		for k in spr:
			if is_instance_valid(spr[k]):
				spr[k].queue_free()
		spr = {}
		if is_instance_valid(m):
			m.remove_meta("pillars")
		queue_free()


## A picture of the scene's by its number, as baked_figure.gd frame gives one of a list's.
static func pic(art, i: int) -> Dictionary:
	var f: Array = art._frames[i]
	var p: Dictionary = art._parts[int(f[5])]
	var d := float(p.get("density", 1))
	var tex := AtlasTexture.new()
	tex.atlas = art.sheets[int(f[0])]
	tex.region = Rect2(f[1], f[2], f[3], f[4])
	return {"tex": tex, "offset": -Vector2(p["ax"], p["ay"]) * d, "scale": 2.0 / d}


## A point of the scene (his own lengths: forward, to his left) on the screen from his feet.
static func at_px(at: Array, name: String) -> Vector2:
	var w := ways("frontL" if name.ends_with("frontL") else "front")
	var p: Vector2 = (w["fwd"] * float(at[0]) + w["left"] * float(at[1])) / 39.19
	return Iso.to_screen(p.x, p.y)


## He is hung up at `at`: the scene's pictures of him put on him, his pillars stood behind him.
static func hang_up(m, at: Vector2, view: String) -> bool:
	var look = m.mgr.main.look if m.mgr.main != null else null
	var name := (Anew.ENTRANCE_FIGHT + "_" if Anew.CHAINED_ANEW and Anew.CHAINED_FIGHT else "chained_anew_entrance_" if Anew.CHAINED_ANEW else "chained_entrance_") + view
	if look == null or look.flat_layer == null or not preload("res://scripts/ink.gd").words_here("%s/%s.json" % [DIR, name]):
		return false
	var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [DIR, name]))
	var p := Pillars.new()
	p.m = m
	p.look = look
	p.own = load("res://scripts/boss_cines/chained.gd")
	p.art = BakedFigure.new(DIR, name, data["info"])
	p.own_art = m.art
	p.pics = data["pics"]
	p.shift = Vector2(data["shift"]["fwd"], data["shift"]["left"])
	p.base = Iso.to_screen(at.x, at.y) - Vector2(0, float(m.mgr.map.lift_at(at.x, at.y)))
	p._pic("dust", Vector2.ZERO, -70.0)
	for k in ["L", "R"]:
		p._pic(k, at_px(p.pics["stand" + k]["at"], name), 0.0)
	p._pic("dustNear", Vector2.ZERO, -4.0)
	m.art = p.art
	m.set_meta("pillars", p)
	p._hall()
	m.mgr.add_child(p)
	return true


## (how far in from the gate's line the hero stands as it falls behind him, tiles)
const HERO_IN := 2.4
## (how his scene is turned more toward the eye than his facing, 0 not at all: src/art/chained_pillars.ts SCENE_TURN, degrees; and where his pillars
## stand from him, PILLAR_AT, tiles: behind him, and to each side)
const TURN := 0.0
const BACK := 64.0 / 39.19
const SIDE := 47.0 / 39.19
## (half a pillar's foot, tiles)
const FOOT := 23.0 / 39.19
## (where the hero is from where he hangs: how far, tiles, and how many degrees from the way his fight faces him, to the side away from the
## eye; the first with clear floor under him and both his pillars. SO FAR OFF, AND SO FAR TO THAT SIDE, that the hero is out of the close frame
## while he hauls, whole, and not half in at its corner (the camera went to and fro over it at 6.8 tiles); and that when his fight takes him
## up, a stride nearer, no first blow of his is on the hero but his hook. Clear of the torches of the hall's far walls and of its hanging
## chains. In the hall whose gate is in the nearer wall (_N): between its great fire grate and the small ones,
## none of them under him.)
const FAR := [9.6, 9.3, 9.0, 8.7, 8.4, 8.1]
const OFF_N := [23.0, 21.0, 24.0, 18.0, 30.0]
const FAR_N := [9.8, 9.6, 9.4, 9.0]
const OFF := [36.0, 40.0, 30.0, 24.0, 10.0]
const OFF_L := [45.0, 42.0, 48.0, 36.0, 30.0]


## The way he faces in his scene, on the floor, and which of his two fronts it is painted from: "front" (toward +x) or "frontL" (toward +y).
static func ways(view: String) -> Dictionary:
	var a := deg_to_rad(TURN)
	if view == "front":
		return {"fwd": Vector2(cos(a), sin(a)), "left": Vector2(sin(a), -cos(a)), "face": Vector2(1, 0)}
	return {"fwd": Vector2(sin(a), cos(a)), "left": Vector2(cos(a), -sin(a)), "face": Vector2(0, 1)}


## His pillars' middles, he being at `at`: [his left's, his right's].
static func pillars(at: Vector2, view: String) -> Array:
	var w := ways(view)
	return [at - w["fwd"] * BACK + w["left"] * SIDE, at - w["fwd"] * BACK - w["left"] * SIDE]


static func _clear(m, p: Vector2, r: float) -> bool:
	for dx in [-r, r]:
		for dy in [-r, r]:
			if not m.mgr.map.walkable(floori(p.x + dx), floori(p.y + dy)):
				return false
	return m.mgr.clear(p.x, p.y, minf(r, 0.42))


## WHERE HE HANGS: in front of his hall's gate, about 6 tiles from where the hero stands as it falls, on open floor, seen from in front of him
## whichever wall the gate is in: he is never put where the eye would see his back. {} where nowhere is clear.
static func work_at(m) -> Dictionary:
	if m.mgr == null or m.mgr.map == null or m.has_meta("pillars"):
		return {}
	var map = m.mgr.map
	for d in map.doors:
		if d["kind"] != "bossgate" or not map.in_room(map.room(int(d["room"])), m.world):
			continue
		var inn := -float(d["out"])
		var mid := float(d["a"]) + (d["tiles"] as Array).size() / 2.0
		var gate := Vector2(mid, float(d["plane"])) if d["alongX"] else Vector2(float(d["plane"]), mid)
		var hero_at := gate + (Vector2(0, inn) if d["alongX"] else Vector2(inn, 0)) * HERO_IN
		# (which of his two fronts the eye sees: his other one where the gate is in the far wall along y)
		var view := "frontL" if not d["alongX"] and inn > 0.0 else "front"
		var offs: Array = OFF_L if view == "frontL" else (OFF if d["alongX"] else OFF_N)
		var fars: Array = FAR_N if view == "front" and not d["alongX"] else FAR
		for k in offs.size() * fars.size():
			var a := deg_to_rad(float(offs[k / fars.size()]))
			var way := Vector2(cos(a), -sin(a)) if view == "front" else Vector2(-sin(a), cos(a))
			var at := hero_at - way * float(fars[k % fars.size()])
			var ok := _clear(m, at, 0.42)
			# (and where his stride takes him: src/art/chained_scene.ts, 118 of his lengths on)
			ok = ok and _clear(m, at + ways(view)["fwd"] * 118.0 / 39.19, 0.42)
			for p in pillars(at, view):
				ok = ok and _clear(m, p, FOOT)
			if ok:
				if not hang_up(m, at, view):
					return {}
				return {"at": at, "face": ways(view)["face"], "view": view, "hero": hero_at}
	return {}
