## THE FLESHMANCER'S ENTRANCE (floor 5), for boss_cine.gd: "YOUR BONES WILL SERVE" (its art: src/art/fleshmancer_bones.ts, baked by
## tools/bake_fleshmancer_entrance.ts; how such a scene is made: docs/audit/2026-12-20/boss-intros).
## His own dead lie before him on the floor, as many as his first raising calls up (fleshmancer.gd RAISE.n: three), and he looks down at them.
## The gate falls: he does not turn. He lifts an open hand and they are lifted with it by the breastbone; he closes it and TEARS it back past
## his shoulder, and all they wore and were goes off them as rags, ash and violet smoke into the skull on his staff; what is left in the air
## is bone. They drop on their feet; their eyes light; they look at the hero, and he behind them. IT TOUCHES NOBODY.
## STILLS ONLY SO FAR: the four moments, each held; the motion between them, the drop, his glide round behind them, the sounds, and the three of
## them staying on as his first raising are not made yet.
## HIS PICTURES HERE ARE A FIGURE OF THEIR OWN (fleshmancer_entrance_bones), put on him as he is set there and taken off as he turns to the hero
## in his fight's own; let go of with the scene. One painting for every laying: he faces the left of the screen, his staff in his right hand.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const Glow := preload("res://scripts/figure_glow.gd")
const DIR := "res://assets/monsters"
const FIGURE := "fleshmancer_entrance_bones"
const LINE := "Your bones will serve."

## (the moments, seconds)
const LIFT := 1.2
const TORN := 2.8
const STAND := 4.4
const SAY := 4.6
const LONG := 8.2

## THE SWITCH, OFF (`--fleshintro=1`: main.gd): off, he opens as he did before.
static var FLESH_INTRO := false

const ENTRANCE := {
	"switch": "FLESH_INTRO",
	"wait": {"at": "place_at", "clip": "idle"},
	"long": LONG,
	"breath": 1.4,
	"no_ring": true,
	"alone": true,
	"zoom": 2.0, "ease": 10.0,
	"cam": "cam",
	"line_beside": 24.0,
	"light": {"r": 104.0, "a": 1.0, "up": 26.0, "pool": "#ff4f8a", "pool_a": 0.12, "pool_r": 62.0, "pool_from": -10.0, "pool_in": 0.2},
	"beats": [
		{"t": LIFT, "do": "clip", "clip": "lift"},
		{"t": TORN, "do": "clip", "clip": "torn"},
		{"t": STAND, "do": "own", "fn": "behind"},
		{"t": SAY, "do": "own", "fn": "his_line", "secs": 2.4, "says": true},
		{"t": SAY - 0.3, "do": "name", "secs": 3.4, "at": 0.81},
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
	if m.mgr == null or m.mgr.map == null or m.has_meta("bones") or not FileAccess.file_exists("%s/%s.json" % [DIR, FIGURE]):
		return {}
	var look = m.mgr.main.look if m.mgr.main != null else null
	if look == null or look.stands == null:
		return {}
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [DIR, FIGURE]))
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
	b.art = BakedFigure.new(DIR, FIGURE, data["info"])
	b.bone = BakedFigure.new(DIR, "skeleton_bones", {"skeleton_bones": m.mgr._info["skeleton"]})
	b.own_art = m.art
	m.art = b.art
	m.set_meta("bones", b)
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
	var k: float = c._ease(clampf((c.t - STAND + 0.1) / 0.5, 0.0, 1.0))
	var x := (minf(-190.0, h.x - 30.0) + maxf(48.0, h.x + 32.0)) / 2.0
	return {"at": home + Vector2(x, lerpf(-34.0, -44.0, k)), "zoom": lerpf(3.0, 2.0, k)}


static func his_line(c, b) -> void:
	c.m.call_line(LINE, float(b.get("secs", 2.4)))
	var s = bones_of(c.m)
	if s != null and s.side == "left":
		# (toward the hero, but over the heads of his three)
		c.m._say_kept = {"frame": c.m._said_frame, "at": {"x": -(c.m.PF.width(LINE) + 10.0) / 2.0 - 18.0, "y": -70.0, "tail": false}}


## Round behind the three, his fight's own pictures on him, turned to the hero.
static func behind(c, _b) -> void:
	var b = bones_of(c.m)
	if b == null:
		return
	c.m.world = b.at + Iso.to_world(BEHIND[b.side])
	b.give_back()
	c._face_hero()


## HIS DEAD, and what goes off them, played by the scene's own clock; his fight's pictures put back on him at the scene's end or cut short.
class Bones extends Node:
	var m
	var look
	var data: Dictionary
	var art
	var bone
	var own_art
	var at: Vector2
	var side := ""
	var spr: Array = []
	var shade: Array = []
	var stream: Sprite2D
	var lights: Node2D
	var _lit: Array = []
	var given := false

	func _ready() -> void:
		for p in data["places"]:
			var w: Vector2 = at + Iso.to_world(Vector2(p[0], p[1]))
			spr.append(_stand(w, 0.0))
			var s := Sprite2D.new()
			s.texture = Glow.tex()
			s.modulate = Color(0.0, 0.0, 0.02, 0.95)
			s.position = Iso.to_screen(w.x, w.y) - Vector2(0, float(m.mgr.map.lift_at(w.x, w.y)))
			look.flat_layer.add_child(s)
			shade.append(s)
		# (what is torn off them goes behind them all: the farthest of them a hair before it)
		var back: Vector2 = Iso.to_screen(at.x, at.y)
		stream = _stand(at, 0.0)
		stream.position = back + Vector2(0, -31)
		lights = Node2D.new()
		lights.z_index = 51
		lights.material = Glow.added()
		lights.draw.connect(func() -> void:
			for l in _lit:
				var r: float = l["r"]
				lights.draw_texture_rect(Glow.tex(), Rect2(l["at"] - Vector2(r, r), Vector2(r, r) * 2.0), false, l["c"]))
		look.stands.add_child(lights)
		_show("idle", 0.0)

	func _stand(w: Vector2, up: float) -> Sprite2D:
		var s := Sprite2D.new()
		s.centered = false
		s.position = Iso.to_screen(w.x, w.y) - Vector2(0, float(m.mgr.map.lift_at(w.x, w.y)) + up)
		look.stands.add_child(s)
		return s

	func _put(s: Sprite2D, i: int) -> void:
		var f: Array = art._frames[i]
		var p: Dictionary = art._parts[int(f[5])]
		var d := float(p.get("density", 1))
		var tex := AtlasTexture.new()
		tex.atlas = art.sheets[int(f[0])]
		tex.region = Rect2(f[1], f[2], f[3], f[4])
		s.texture = tex
		s.scale = Vector2.ONE * 2.0 / d
		s.offset = -Vector2(p["ax"], p["ay"]) * d
		for l in p.get("lights", []):
			_lit.append({"at": s.position + Vector2(float(l["x"]) - float(p["ax"]), float(l["y"]) - float(p["ay"])) * 2.0, "r": float(l["r"]) * 2.0, "c": Glow.tint(l)})

	func _show(now: String, t: float) -> void:
		_lit.clear()
		var k := ["idle", "lift", "torn"].find(now)
		for i in spr.size():
			var s: Sprite2D = spr[i]
			shade[i].scale = (Vector2(62, 26) if k == 0 else Vector2(56, 26)) / Glow.tex().get_size()
			if k >= 0:
				_put(s, int(data["dead"][k][i]))
				continue
			var w: Vector2 = at + Iso.to_world(Vector2(data["places"][i][0], data["places"][i][1]))
			# (four facings are all it has: the hero square to the side of it, or a little up the screen, it shows its face, not its back)
			var on: Vector2 = m.mgr.hero.position - Iso.to_screen(w.x, w.y)
			var to: Vector2 = Iso.to_world(Vector2(on.x, maxf(on.y, absf(on.x) * 0.2)))
			var f: Dictionary = bone.frame(to.x, to.y, "idle", (int(t * bone.fps("idle")) + i * 4) % bone.count(0, "idle"))
			s.texture = f["tex"]
			s.scale = Vector2.ONE * float(f["scale"])
			s.offset = f["offset"]
			s.flip_h = bool(f["flip"])
			for l in f["lights"]:
				_lit.append({"at": s.position + Vector2(float(l["dx"]), float(l["dy"])) * 2.0, "r": float(l["r"]) * 2.0, "c": Glow.tint(l)})
		if given:
			# (his hood lit from below)
			_lit.append({"at": m.position + Vector2(0, -34), "r": 34.0, "c": Color(1.0, 0.31, 0.54, 0.3)})
		stream.visible = now == "torn"
		if stream.visible:
			var was := stream.position
			_put(stream, int(data["stream"][0]))
			# (its place on the screen is his, wherever it is sorted)
			stream.offset += (Iso.to_screen(at.x, at.y) - Vector2(0, float(m.mgr.map.lift_at(at.x, at.y))) - was) / stream.scale
		lights.queue_redraw()

	func _process(_dt: float) -> void:
		if not is_instance_valid(m) or m.dead or m.cine == null:
			give_back()
			_clear()
			return
		var t := float(m.cine.t) if not m.cine.waiting else 0.0
		_show("stand" if given else str(m._list), t)
		var c: Vector2 = Iso.to_screen(at.x, at.y)
		look.spot((c + Vector2(-112, -30)) / 2.0, 92.0, 1.0)
		for s in spr:
			look.spot((s.position + Vector2(0, -40)) / 2.0, 46.0, 1.0)
		look.spot((m.mgr.hero.position + Vector2(0, -24)) / 2.0, 40.0, 0.7)

	func give_back() -> void:
		if given or not is_instance_valid(m):
			return
		given = true
		m.art = own_art
		m._list = ""
		m._set_list("idle", true)
		m._show()

	func _clear() -> void:
		if is_instance_valid(m):
			m.remove_meta("bones")
		queue_free()

	func _exit_tree() -> void:
		for s in spr + shade + [stream, lights]:
			if is_instance_valid(s):
				s.queue_free()
