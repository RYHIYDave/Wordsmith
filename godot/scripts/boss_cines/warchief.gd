## THE TROLL CHIEFTAIN'S ARRIVAL (floor 9, in his camp; arrival.gd; his pictures: src/art/side_arrivals_acts.ts). Behind CHIEF_ARRIVES, off:
## `--chiefarrives=1`. He sits on the ground at his meat, his back to us, a hill of a man. He stops chewing; lays the haunch down; and gets up,
## all at once, round and the club over his head, and the ground he sat on goes up with him. He roars in the turf that comes down round him,
## and the club comes down to his side.
extends RefCounted

static var CHIEF_ARRIVES: bool = preload("res://scripts/late_flags.gd").of("boss_cines/warchief", "CHIEF_ARRIVES", false)

const Anew := preload("res://scripts/chief_anew.gd")
const Arrival := preload("res://scripts/arrival.gd")
const Fight := preload("res://scripts/act1/chief_anew_fight.gd")
const Marks := preload("res://scripts/act1/chief_anew_marks.gd")
const ENTRANCE := {
	"switch": "CHIEF_ARRIVES", "near": 6.0,
	"walk": {"to": "mark", "until": 2.25}, "cam": "cam", "long": 3.7, "breath": 0.9, "ease": 7.0,
	"no_line": true, "no_ring": true, "alone": true,
	"beats": [
		{"t": 1.3, "do": "name", "secs": 2.4, "at": 0.8},
	],
}
const ACT := 0.45
const HEAVE := 1.3
const UP := 1.5


static func mark(c) -> Vector2:
	return Arrival.walk_to(c)


static func cam(c, V: Vector2) -> Dictionary:
	var s = Arrival.of(c.m)
	if s == null:
		return {}
	var k: float = minf(V.x / 1266.0, V.y / 585.0)
	var f: float = -1.0 if s.side == "b" else 1.0
	var a: float = s.e(HEAVE - 0.3, UP - 0.08, c.t)
	var b: float = s.e(2.6, 3.4, c.t)
	var p: Vector2 = (s.at + Vector2(-28 * f, -72)).lerp(s.at + Vector2(-58 * f, -122), a).lerp(s.at + Vector2(-62 * f, -88), b)
	return {"at": p, "zoom": lerpf(lerpf(1.85, 1.34, a), 1.45, b) * k}


class Scene:
	extends "res://scripts/arrival.gd"
	## [picture, where from his seat, how far before it is sorted, how big, how high it jumps, when it goes]; those before him small and low
	const SLABS := [[0, Vector2(-92, -34), 0.0, 0.85, 54.0, 0.0], [1, Vector2(118, -22), 0.0, 0.95, 60.0, 0.03], [3, Vector2(62, 34), 10.0, 0.7, 20.0, 0.05],
		[4, Vector2(48, -84), 0.0, 0.8, 90.0, 0.02], [5, Vector2(-34, 40), 10.0, 0.6, 16.0, 0.06], [3, Vector2(150, -96), 0.0, 0.7, 110.0, 0.05], [5, Vector2(-130, -92), 0.0, 0.65, 100.0, 0.04]]
	## (painted anew: his ground by his own painter, src/art/chief_anew_ground.ts)
	const P_ANEW := {0: "turf0", 1: "turf1", 3: "turf2", 4: "turf3", 5: "turf4"}
	const P := {0: "turf_0", 1: "turf_1", 3: "turf_3", 4: "turf_4", 5: "turf_5"}
	var him: Sprite2D
	var meat: Sprite2D
	var pit: Sprite2D
	var slabs: Array = []
	var clods: Array = []
	var fires: Array = []
	var chew := 0.0
	var marks := {}

	func laid() -> bool:
		# (his seat: in his own camp, as far up it from the near trees as leaves the hero room before him)
		var best := -1e9
		var seat := Vector2.INF
		for dx in range(-9, 10):
			for dy in range(-9, 10):
				var w: Vector2 = m.world + Vector2(dx, dy)
				if not main.map.walkable(floori(w.x), floori(w.y)) or not m.mgr.clear(w.x, w.y, 0.9):
					continue
				var open := 0
				for q in [Vector2(-1.55, 4.0), Vector2(4.0, -1.55)]:
					var h: Vector2 = w + q
					if main.map.walkable(floori(h.x), floori(h.y)) and m.mgr.clear(h.x, h.y, 0.42) and m.mgr.sees(w, h):
						open += 1
				if open == 0:
					continue
				var sc: float = minf(open_before(w), 7.0) * 4.0 + open * 2.0 - w.distance_to(m.world) * 0.3
				if sc > best:
					best = sc
					seat = w
		if seat == Vector2.INF:
			return false
		m.world = seat
		m.face = Vector2(-1, -1).normalized()
		m._place()
		at = screen(seat)
		for q in [["a", Vector2(-1.55, 4.0)], ["b", Vector2(4.0, -1.55)]]:
			var h: Vector2 = stand_near(seat + q[1], 0.5)
			if h != Vector2.INF and m.mgr.sees(seat, h):
				marks[q[0]] = h
		if marks.is_empty():
			return false
		him = sprite(look.stands)
		return true

	func pick_side() -> String:
		var s := "a"
		if not marks.has("a") or (marks.has("b") and hero.world.distance_to(marks["b"]) < hero.world.distance_to(marks["a"])):
			s = "b"
		mark = marks[s]
		return s

	## A piece of the ground: painted anew, his own; else as before.
	func _piece(on: Node, name: String, where: Vector2, before := 0.0, big := 1.0) -> Sprite2D:
		if not Anew.CHIEF_ANEW:
			return Pics.put(on, name, where, before, big)
		var n := Fight.thing(name)
		var q: Rect2 = n.region_rect
		var pic := AtlasTexture.new()
		pic.atlas = n.texture
		pic.region = q
		n.texture = pic
		n.region_enabled = false
		n.scale = Vector2.ONE * big
		n.position = where + Vector2(0, before)
		n.offset -= Vector2(0, before / big)
		on.add_child(n)
		return n

	func files() -> Array:
		return [_sits(), _act()]

	## (painted anew, `--chiefanew=1`: his own pictures, the same clips at the same moments)
	func _sits() -> String:
		return "chief_anew_sits" if Anew.CHIEF_ANEW else "chief_sits_act"

	func _act() -> String:
		return ("chief_anew_" if Anew.CHIEF_ANEW else "chief_") + side

	func _sit(dt: float) -> void:
		chew = fposmod(chew + dt / 1.1, 1.0)
		var F: Array = acts[_sits()]["clips"]["sits"]
		frame(him, _sits(), F[int(chew * F.size()) % F.size()], at)

	func waiting(dt: float) -> void:
		var was := chew
		_sit(dt)
		if chew < was:
			var v: float = m.mgr.sfx.by_nearness(m.world.distance_to(hero.world), 5.0, 13.0)
			if v > 0.02:
				sound("flesh_tear", -12.0 + linear_to_db(v), 0.7)

	func began_now() -> void:
		hold_front(at, Rect2(at + Vector2(-120, -210), Vector2(240, 215)))
		# (the camp's own light is fire: none of its violet on him while it plays, but fire's, on the ground)
		hold_glows(at, 260.0)
		for q in _front.duplicate():
			var n: Sprite2D = q[0]
			var sz: Vector2 = (n.region_rect.size if n.region_enabled else n.texture.get_size()) * n.scale
			var foot: Vector2 = n.position + n.offset * n.scale + Vector2(sz.x / 2.0, sz.y)
			if sz.x < 130.0 and sz.y < 130.0 and _glows.any(func(g): return g[0].position.distance_to(foot) < 70.0):
				_front.erase(q)
				fires.append([n, n.modulate])
		pit = _piece(look.flat_layer, "pit" if Anew.CHIEF_ANEW else "chief_pit", at + Vector2(8, 2))
		pit.visible = false
		_nodes.append(pit)
		for q in SLABS:
			var f := -1.0 if side == "b" else 1.0
			var p: Vector2 = at + Vector2(q[1].x * f, q[1].y)
			var s := _piece(look.stands, (P_ANEW if Anew.CHIEF_ANEW else P)[q[0]], p, q[2], q[3])
			s.region_enabled = true
			s.visible = false
			_nodes.append(s)
			slabs.append([s, q, s.position.y, s.texture.get_size(), -s.offset.y - float(q[2]) / float(q[3])])
		meat = sprite(look.stands)
		meat.visible = false


	func play(dt: float) -> void:
		var f := -1.0 if side == "b" else 1.0
		var act := _act()
		var given: float = e(3.0, 3.65, t)
		var orange := Color.WHITE.lerp(Color(1.0, 1.22, 0.3), e(0.0, 0.35, t) * (1.0 - given))
		dim(1.0, orange)
		for q in fires:
			if is_instance_valid(q[0]):
				q[0].modulate = Color(q[1].r * orange.r, q[1].g * orange.g, q[1].b * orange.b, q[1].a)
		thin(1.0 - 0.8 * e(0.1, 0.6, t) * (1.0 - given))
		if t < ACT:
			_sit(dt * (1.0 if chew > 0.02 else 0.0))
		else:
			show(him, act, "him", t, at)
		if due("stops", ACT):
			if not Anew.CHIEF_ANEW:
				sound("troll_hurt", -7.0, 0.7)
		if due("lays", 1.0):
			if Anew.CHIEF_ANEW:
				sound("chief_curls", -0.9, 1.0)
			else:
				sound("step_earth", 4.0, 0.6)
		if t >= 1.02:
			# (the haunch: where he laid it, thrown with the rest, down again behind)
			var a := t - HEAVE
			var q := Vector2(-96 * f, -18) if a < 0.0 else Vector2(-96 * f - 60 * f * minf(a, 0.94), -18 - 84 * minf(a, 0.94))
			var up := 0.0 if a < 0.0 else maxf(0.0, 330.0 * a - 350.0 * a * a)
			var F: Array = acts[_sits()]["clips"]["haunch"]
			frame(meat, _sits(), F[int(maxf(0.0, minf(a, 0.85)) * 15.0) % F.size()], at + q)
			meat.offset.y -= up
			meat.modulate.a = 1.0 - e(3.2, 3.65, t)
		if due("gather", 1.12):
			if not Anew.CHIEF_ANEW:
				sound("troll_aggro", -5.0, 0.65)
		if due("heave", HEAVE + 0.04):
			if not Anew.CHIEF_ANEW:
				sound("ledge_crumble", 3.0, 0.75)
				sound("shock_ground", 2.0, 0.8)
			hero.kick(6.0)
			Marks.of_place(look.get("anew") != null and look.anew.has_method("camp_pieces"))
			var ground: Array = [Marks.SOIL[1], Marks.SOIL[2], Marks.SOIL[0], Marks.TURF[1]] if Anew.CHIEF_ANEW else [Color("#4e3827"), Color("#6e5139"), Color("#33241a"), Color("#586838")]
			for i in 60:
				var g := randf() * TAU
				var r := randf_range(20, 90)
				var p := at + Vector2(cos(g) * r, sin(g) * r * 0.5)
				# (up and out; nothing high before him)
				var high := randf_range(60, 330) if sin(g) < 0.2 else randf_range(20, 110)
				bits().throw(p, 2.0, Vector2(cos(g) * randf_range(20, 190), sin(g) * randf_range(10, 80)), high, ground[i % 4], [2.0, 4.0, 3.0][i % 3])
			for i in 11:
				var g := TAU * i / 11.0 + 0.3
				var s := _piece(look.stands, ("clod%d" if Anew.CHIEF_ANEW else "clod_%d") % (i % 8), at)
				_nodes.append(s)
				clods.append([s, at + Vector2(cos(g) * 50, sin(g) * 25), Vector2(cos(g) * randf_range(70, 190), sin(g) * randf_range(40, 80)), randf_range(150, 330) if sin(g) < 0.2 else randf_range(60, 120), s.offset])
		if due("up", UP):
			sound("troll_aggro", 4.0 if Anew.CHIEF_ANEW else 5.0, 0.62)
			# (painted anew he wakes with one growl and no roar: his voice is rare, and his war cry is kept for the fight)
			if not Anew.CHIEF_ANEW:
				sound("boss_roar", 0.0, 0.8)
			m.mgr.fx.hold_for(0.05)
		if due("stamp", 1.62):
			if Anew.CHIEF_ANEW:
				sound("chief_slam", -0.4, 1.0)
			else:
				sound("slam", 3.0, 0.8)
			hero.kick(9.0)
			hero.kick_down = true
		if due("club", 2.74):
			if not Anew.CHIEF_ANEW:
				sound("slab_quake", 0.0, 0.9)
			hero.kick(4.5)
			for i in 16:
				bits().throw(at + Vector2(-108 * f, 20), 2.0, Vector2(randf_range(-110, 110), randf_range(-40, 40)), randf_range(30, 150), Marks.SOIL[2] if Anew.CHIEF_ANEW else Color("#6e5139"), 3.0)
		# THE GROUND: each slab up out of it, tipped as it is torn, over, and down into it again
		var a := t - HEAVE - 0.04
		pit.visible = a > 0.04
		pit.modulate.a = 1.0 - e(2.3, 3.5, t)
		for s in slabs:
			var q: Array = s[1]
			var b: float = a - float(q[5])
			var n: Sprite2D = s[0]
			var sz: Vector2 = s[3]
			n.visible = b > 0.0
			if b <= 0.0:
				continue
			var out: float = minf(1.0, b / 0.13) * (1.0 - e(0.85, 1.25, b))
			var fall: float = clampf(b / 0.85, 0.0, 1.0)
			var up: float = float(q[4]) * 4.0 * fall * (1.0 - fall)
			var shown := roundf(sz.y * out)
			# (what is still in the ground, or gone down into it again, not drawn: from its foot up)
			n.region_rect = Rect2(0, 0, sz.x, maxf(1.0, shown))
			n.visible = shown > 2.0
			n.position.y = float(s[2])
			n.offset.y = -shown + (sz.y - float(s[4])) * float(out) - (up + float(q[2])) / float(q[3])
		for k in clods:
			k[1] += k[2] * dt
			k[3] -= 620.0 * dt
			k[4].y -= k[3] * dt
			var n: Sprite2D = k[0]
			n.position = k[1]
			n.offset = k[4]
			if k[3] < 0.0 and k[4].y > 0.0:
				n.visible = false


	func let_go() -> void:
		for q in fires:
			if is_instance_valid(q[0]):
				q[0].modulate = q[1]
