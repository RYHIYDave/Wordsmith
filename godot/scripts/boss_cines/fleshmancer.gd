## THE FLESHMANCER'S ENTRANCE (floor 5), for boss_cine.gd: HE IS SEWING (its art: src/art/fleshmancer_sewing.ts, baked by
## tools/bake_fleshmancer_entrance.ts; how such a scene is made: docs/audit/2026-12-20/boss-intros).
## BEFORE YOU COME IN (`wait`) he sews a big dead man together on a slab of stone: the needle down, one long pull of the thread, round and
## round. The gate drops: he does not look. One more stitch, slower; he pulls it tight and cuts it. Silence. The dead man's eyes open; he
## sits up all of a piece, like a lid; his arm comes up last and stops dead: it points at the hero. Held: and only the Fleshmancer's hood
## turns, along the finger, to you. Then the dead man falls back, slab and all go down into the floor, and he goes up over it, his arms
## opening, his staff coming to his hand: "Your bones will serve." His fight's own stand, on clear floor; the fight.
## IT TOUCHES NOBODY, and nothing of it is left on the floor.
## HIS PICTURES HERE ARE A FIGURE OF THEIR OWN (fleshmancer_entrance_side, _sideL), put on him as he is set to his work and taken off as his
## fight begins: only the side his hall shows is read, and it is let go of with the scene. His fight's files are not touched. HIS PLACE NEVER
## CHANGES: from the first he stands, on the floor, where his fight takes him up, behind the slab; his pictures are hung from there.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const Sewing := preload("res://scripts/fleshmancer_sewing.gd")
const T := preload("res://scripts/fleshmancer_entrance_times.gd")
const DIR := "res://assets/monsters"
const LINE := "Your bones will serve."
const OVER := T.SCENE + 0.05

## THE SWITCH, ON since 24 Dec 2026 (`--fleshintro=0`: main.gd): off, he opens as he did before.
static var FLESH_INTRO := true

const ENTRANCE := {
	"switch": "FLESH_INTRO",
	"wait": {"at": "work_at", "clip": "idle", "min_lead": 0.25, "sound": "bowDraw", "db": -15.0, "near": 6.0, "far": 13.0},
	"long": OVER + 0.05,
	"breath": 1.4,
	"no_ring": true,
	"alone": true,
	"hero_out": true,
	"zoom": 3.0, "toward": 1.0, "up": 30.0, "ease": 10.0,
	"cam": "cam",
	"line_beside": 22.0,
	"light": {"r": 104.0, "a": 1.0, "up": 26.0, "pool": "#ff4f8a", "pool_a": 0.14, "pool_r": 62.0, "pool_from": -10.0, "pool_in": 0.2},
	"beats": [
		{"t": 0.0, "do": "clip", "clip": "scene"},
		## (one more stitch: the needle in, wet; the thread drawn, slower; cut; and the music gone with it)
		{"t": T.PRICK - 0.02, "do": "sound", "name": "bleed_cut", "db": -15.0},
		{"t": T.PULL + 0.05, "do": "sound", "name": "bowDraw", "db": -11.0},
		{"t": T.CUT, "do": "sound", "name": "tut_step", "db": -9.0},
		{"t": T.CUT, "do": "own", "fn": "hush", "to": -40.0, "secs": 0.12},
		## (the dead man: his eyes; his bones, sitting up; his arm, stopped dead)
		{"t": T.EYES, "do": "sound", "name": "hex_flare", "db": -14.0},
		{"t": T.SIT, "do": "sound", "name": "atkBones", "db": -7.0},
		{"t": T.SIT + 0.05, "do": "sound", "name": "step_carpet", "db": -4.0},
		{"t": T.POINTS - 0.03, "do": "sound", "name": "break_bone", "db": -8.0},
		{"t": T.POINTS, "do": "kick", "n": 1.6},
		## (he falls back; the stone goes down; the hall's sound comes back with it)
		{"t": T.FELL - 0.02, "do": "sound", "name": "golemPunch", "db": -11.0},
		{"t": T.FELL, "do": "kick", "n": 2.2},
		{"t": T.SINK, "do": "sound", "name": "sealed_door", "db": -9.0},
		{"t": T.SINK, "do": "own", "fn": "hush", "to": 0.0, "secs": 0.9},
		{"t": T.RISE + 0.1, "do": "sound", "name": "gust", "db": -10.0},
		{"t": T.SAY, "do": "own", "fn": "his_line", "secs": T.VOICE, "says": true},
		{"t": T.SINK + 0.35, "do": "own", "fn": "dust"},
		{"t": T.SUNK - 0.55, "do": "own", "fn": "dust"},
		{"t": T.SUNK - 0.2, "do": "own", "fn": "dust"},
		## (his staff, called)
		{"t": T.CALL + 0.05, "do": "sound", "name": "swing", "db": -10.0},
		{"t": T.CAUGHT, "do": "sound", "name": "atkClub", "db": -10.0},
		{"t": T.CAUGHT, "do": "sound", "name": "fire", "db": -7.0},
		{"t": T.CAUGHT, "do": "kick", "n": 1.6},
		{"t": T.CAUGHT + 0.06, "do": "own", "fn": "circle"},
		## (one cut, to the two of them: slid over to the hero, the frame had the hero half in it for a quarter of a second)
		{"t": T.SETTLE - 0.1, "do": "shot", "kind": "both", "zoom": "fit", "most": 1.8, "secs": 0.01},
		{"t": T.SETTLE - 0.75, "do": "name", "secs": 3.4},
		## (out as he folds his arms, so that his line stays by him)
		{"t": T.SETTLE + 0.1, "do": "shot", "kind": "both", "zoom": 1.0, "secs": 0.45},
		{"t": OVER, "do": "own", "fn": "his_own"},
	],
}

## WHERE THE CAMERA LOOKS till the scene's first shot, [seconds, right, up], screen units from where he stands (right: toward the side of the
## screen he faces), eased from one to the next: the slab and all of it in the frame; then up with him as he goes up, and over to the hero's
## side, room there for his line. From the first shot on, the stage's own.
const LOOKS_AT := [[0.0, 6.0, 30.0], [T.SAT, 14.0, 30.0], [T.FALL + 0.05, 14.0, 30.0], [T.SAY - 0.12, 95.0, 30.0], [T.CALL - 0.1, 95.0, 33.0], [T.CALL + 0.22, 95.0, 65.0]]


static func cam(c, V: Vector2) -> Dictionary:
	if not c._shot.is_empty():
		return {}
	var i := 0
	while i < LOOKS_AT.size() - 2 and c.t >= float(LOOKS_AT[i + 1][0]):
		i += 1
	var a: Array = LOOKS_AT[i]
	var b: Array = LOOKS_AT[mini(i + 1, LOOKS_AT.size() - 1)]
	var k: float = c._ease(clampf((c.t - float(a[0])) / maxf(0.01, float(b[0]) - float(a[0])), 0.0, 1.0))
	var side := -1.0 if c.m.face.x - c.m.face.y < 0.0 else 1.0
	var z := float(ENTRANCE["zoom"])
	var at: Vector2 = c.m.position + Vector2(side * lerpf(float(a[1]), float(b[1]), k), -lerpf(float(a[2]), float(b[2]), k))
	# (on a narrow screen, the least to the side that keeps his own picture whole)
	var him: Rect2 = c._now_box()
	var wide := V.x / 2.0 / z
	if him.size.x <= 2.0 * wide:
		at.x = clampf(at.x, him.end.x - wide, him.position.x + wide)
	return {"at": at, "zoom": z}



static func his_line(c, b) -> void:
	c.m.call_line(LINE, float(b.get("secs", 2.4)))


static func table_of(m) -> Node:
	var t = m.get_meta("slab") if m.has_meta("slab") else null
	return t if t != null and is_instance_valid(t) else null


## His staff in his hand, his power is on him again: the circle under him, as his fight has it (perils.gd fm_circle).
static func circle(c, _b) -> void:
	c.spec = c.spec.duplicate(true)
	c.spec["no_ring"] = false


## THE SILENCE: the music let down to `to` dB of itself over `secs`, and back.
static func hush(c, b) -> void:
	var t = table_of(c.m)
	if t != null:
		t.hush_to(float(b["to"]), float(b["secs"]))


## Dust along the slab's foot, as the floor takes it.
static func dust(c, _b) -> void:
	var t = table_of(c.m)
	if t == null or c.m.mgr.fx == null:
		return
	var FL = load("res://scripts/fx_looks.gd")
	for i in 6:
		var p: Vector2 = t.at + (t.w["u"] * (22.0 + 20.0 * i) - t.w["far"] * 22.0) / Sewing.TILE
		c.m.mgr.fx.spray(p.x, p.y, 7, PackedColorArray([FL.P["st6"], FL.P["st5"], FL.P["st4"]]), 0.7, 22.0, 1.0)


## His fight's own pictures on him again: his last here is their first.
static func his_own(c, _b) -> void:
	var t = table_of(c.m)
	if t != null:
		t.give_back()


## THE SLAB AND THE DEAD MAN, played by the scene's own clock, stood just behind him (what they hide of him is not in his pictures); the hush;
## and it puts his fight's pictures back on him, at the scene's end or cut short.
class Slab extends Node:
	var m
	var art
	var own_art
	var pics: Array
	var at: Vector2
	var w: Dictionary
	var spr: Sprite2D
	var done := false
	var _bus := -1
	var _bus_db := 0.0
	var _k := 0.0
	var _to := 0.0
	var _over := 0.1

	func hush_to(db: float, secs: float) -> void:
		if _bus < 0:
			_bus = AudioServer.get_bus_index("Music")
			if _bus < 0:
				return
			_bus_db = AudioServer.get_bus_volume_db(_bus)
		_to = db
		_over = maxf(0.01, absf(db - _k) / secs)

	func _loud() -> void:
		if _bus >= 0:
			AudioServer.set_bus_volume_db(_bus, _bus_db)
			_bus = -1

	func _show(i: int) -> void:
		if i < 0:
			spr.visible = false
			return
		var f: Dictionary = pic(art, i)
		spr.texture = f["tex"]
		spr.scale = Vector2.ONE * float(f["scale"])
		spr.offset = f["offset"] + Vector2(0, 2.0 / float(f["scale"]))
		spr.visible = true

	func _process(dt: float) -> void:
		if not is_instance_valid(m) or m.dead:
			_clear()
			return
		var c = m.cine
		if c == null and not done:
			# (cut short)
			give_back()
		if done:
			_clear()
			return
		if _bus >= 0:
			_k = move_toward(_k, _to, _over * dt)
			AudioServer.set_bus_volume_db(_bus, _bus_db + _k)
			if _to == 0.0 and _k == 0.0:
				_loud()
		var i := int(floorf(maxf(0.0, float(c.t)) * 30.0 + 0.001)) if str(m._list) == "scene" else 0
		_show(int(pics[i]) if i < pics.size() else -1)
		# (his fight's pictures, let go of while he is far off, read in ahead of it once the hero is near: monsters.gd _hold_near)
		if own_art != null and own_art.near and m.mgr.hero != null and m.world.distance_to(m.mgr.hero.world) < 22.0:
			m.mgr._far_for[own_art.name] = 0.0
			own_art.fetch()
			own_art.collect()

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
		_loud()
		if is_instance_valid(spr):
			spr.queue_free()
		if is_instance_valid(m):
			m.remove_meta("slab")
		queue_free()

	func _exit_tree() -> void:
		_loud()

	static func pic(a, i: int) -> Dictionary:
		var f: Array = a._frames[i]
		var p: Dictionary = a._parts[int(f[5])]
		var d := float(p.get("density", 1))
		var tex := AtlasTexture.new()
		tex.atlas = a.sheets[int(f[0])]
		tex.region = Rect2(f[1], f[2], f[3], f[4])
		return {"tex": tex, "offset": -Vector2(p["ax"], p["ay"]) * d, "scale": 2.0 / d}


## WHERE HE WORKS: fleshmancer_sewing.gd place; the scene's pictures of him put on him, the slab stood before the eye. {} where nowhere is clear.
static func work_at(m) -> Dictionary:
	if m.mgr == null or m.mgr.map == null or m.has_meta("slab"):
		return {}
	var look = m.mgr.main.look if m.mgr.main != null else null
	var P := Sewing.place(m)
	if P.is_empty() or look == null or look.stands == null:
		return {}
	if load("res://scripts/boss_cine.gd").SWEEP_LOG:
		print("FLESHMANCER SEWS %s" % P)
	var name := "fleshmancer_entrance_%s" % P["view"]
	if not FileAccess.file_exists("%s/%s.json" % [DIR, name]):
		return {}
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [DIR, name]))
	var w := Sewing.ways(P["view"])
	var stood: Vector2 = P["at"] + (w["u"] * float(data["place"]["along"]) + w["far"] * float(data["place"]["far"])) / Sewing.TILE
	var t := Slab.new()
	t.m = m
	t.at = P["at"]
	t.w = w
	t.art = BakedFigure.new(DIR, name, data["info"])
	t.own_art = m.art
	t.pics = data["dead"]
	t.spr = Sprite2D.new()
	t.spr.centered = false
	t.spr.name = "fleshmancer_slab"
	# (sorted a hair behind him: he is drawn over it)
	t.spr.position = Iso.to_screen(stood.x, stood.y) - Vector2(0, float(m.mgr.map.lift_at(stood.x, stood.y)) + 2.0)
	look.stands.add_child(t.spr)
	m.art = t.art
	m.set_meta("slab", t)
	t._show(int(t.pics[0]))
	m.mgr.add_child(t)
	return {"at": stood, "face": w["u"], "view": P["view"], "hero": P["hero"]}
