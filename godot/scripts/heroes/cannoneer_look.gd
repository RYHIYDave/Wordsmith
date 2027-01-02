## THE CANNONEER'S STAND-IN LOOK (six_look.gd): iron balls, his kegs with their fuse spitting, the great ball coming down; three kegs on his back.
extends "res://scripts/heroes/six_look.gd"

## PAINTED (cannoneer_anew-things): the kegs, the balls, the flash at the mouth, every blast in two lists, one under everybody and one over them; the
## kegs on his back (cannoneer_anew-keg1 to 3) laid over his own picture, each for each.
const SIDES := ["front", "back", "toward", "frontL", "sideL", "backL", "away", "side"]
var _backs: Array = []


## THE CANNONBALL's dust: torn pieces of it out over the floor and stones thrown up, as where the Gryphon Queen strikes (act1/queen_anew.gd dust, stones); half behind him, half
## before him, so that he lies in it.
class Belly extends Node2D:
	const Q := preload("res://scripts/act1/queen_anew.gd")
	var front := false
	var of := 0
	var t := 0.0

	func _process(dt: float) -> void:
		t += dt
		if t > 0.62:
			queue_free()
		queue_redraw()

	func _draw() -> void:
		if front:
			Q.dust(self, Vector2(0, 4), t / 0.5, 92.0, 9, of + 3, Vector2.ZERO, 0.12)
			Q.stones(self, Vector2.ZERO, t, 74.0, 10, of + 5)
		else:
			Q.dust(self, Vector2.ZERO, t / 0.6, 104.0, 15, of, Vector2.ZERO, 0.45)


func things():
	return Sets.get_set("cannoneer_anew-things") if kit.own() else null


## THE LIGHT HIS POWDER THROWS OVER THE FLOOR, as on his page: warm, torn, gone as the fire goes. `r`: tiles.
func _lights(p: Vector2, r: float, dur: float) -> void:
	if kit.large():
		kit.h.first._lit_floor(p, r, dur, kit.h.first._row(1))
		return
	var fx = kit.h.fx
	if fx.Kit.ON:
		var P = fx.kit.pile("fire")
		var had: int = P.glows.size()
		P.glow_on(p, r, dur)
		if P.glows.size() > had:
			P.glows[-1]["fierce"] = true


const BLASTS := {1: 2.5, 2: 3.5, 3: 5.0}
func _blast(n_: String, p: Vector2, big := 1.0) -> void:
	play(things(), n_ + "_floor", p, 0, {"floor": true, "big": big, "up": ground(p)})
	play(things(), n_, p, 0, {"big": big, "up": ground(p)})


## How high the floor is there, dots (a dais, a stair).
func ground(p: Vector2) -> float:
	return kit.h.map.lift_at(p.x, p.y) if kit.h.map != null else 0.0


func stands_now(_dt_: float) -> void:
	var T = things()
	if T == null:
		return
	if kit.large():
		kit.h.first.powder(T)
	else:
		T.relit(kit.h.art._key_now, kit.h.art.more.get("looks", {}).get(kit.h.art._key_now, {}))
	for i in kit.kegs.size():
		var g: Dictionary = kit.kegs[i]
		if g.get("held", false):
			# (in his arms: in his own picture, to the one before he lets go)
			if kit.large():
				if kit.h.first.in_arms() and float(g["age"]) < 0.75:
					continue
			elif str(kit._shown[0]) == "hold" and int(kit._shown[1]) < IN_ARMS and int(kit._shown[1]) >= IN_ARMS - 5 and float(g["age"]) < 0.4:
				continue
			g["held"] = false
			var off := (g["hand"] as Vector2).distance_to(Vector2(g["x"], g["y"]))
			if off > 0.4:
				kit.skids(Kit.slides(off))
		g["slid"] = float(g.get("slid", 0.0)) + _dt_
		stand("keg%d" % i, kit.h.first.barrel(float(g["t"])) if kit.large() else T.pic("keg_lit", clampf(3.0 - float(g["t"]), 0.0, 2.99)), seen_at(g), ground(seen_at(g)), RangeRings.blink(float(g["t"])))
		if rings != null and is_instance_valid(rings) and _stands.get("keg%d" % i) != null:
			rings.edge(_stands["keg%d" % i], Vector2(g["x"], g["y"]), float(g["t"]))


const Kit := preload("res://scripts/heroes/cannoneer.gd")
## The first picture of his hold that has no barrel in it (tools/heroes6_cannoneer_bake.ts).
const IN_ARMS := 13


## Where a barrel is seen: where it left his arms, and from there it skids over the floor to its place.
func seen_at(g: Dictionary) -> Vector2:
	var to := Vector2(g["x"], g["y"])
	if not g.has("hand"):
		return to
	var from: Vector2 = g["hand"]
	if g.get("held", false):
		return from
	return Kit.slid(from, to, float(g.get("slid", 0.0)))


## (after his own picture is chosen: the kegs on his back over it)
func _over_him() -> void:
	while _backs.size() < 3:
		var s := Sprite2D.new()
		s.centered = false
		kit.h.add_child(s)
		kit.h.move_child(s, kit.h._sprite.get_index() + 1 + _backs.size())
		_backs.append(s)
	var a = kit.h.art
	for i in 3:
		var s: Sprite2D = _backs[i]
		var K = Sets.get_set("cannoneer_anew-keg%d" % (i + 1))
		s.visible = kit.own() and K != null and i < kit.on_back() and kit.h._sprite.visible and not (kit.h.first != null and kit.h.first.shows())
		if not s.visible:
			continue
		var n_: String = kit.Art.name_of(int(a.last[1]))
		if a.place_now == "town":
			n_ = {"stand": "town_stand", "run": "town_walk"}.get(n_, n_)
		var L = K.lists.get(n_)
		if L == null or K.count(int(a.last[0]), int(L["at"])) <= int(a.last[2]):
			s.visible = false
			continue
		K.relit(a._key_now, a.more.get("looks", {}).get(a._key_now, {}))
		var f: Dictionary = K.frame(int(a.last[0]), int(L["at"]), int(a.last[2]))
		Ink.wear(s, f["tex"])
		s.position = kit.h._sprite.position
		s.offset = f["offset"]
		s.scale = kit.h._sprite.scale.abs() * float(f["scale"]) / maxf(0.01, float(a.last_scale))
		s.modulate = kit.h._sprite.modulate
		s.self_modulate = kit.h._sprite.self_modulate


## (how far each barrel's blast goes, and its fuse, on the ground)
const RangeRings := preload("res://scripts/range_rings.gd")
var rings = null


func _ready() -> void:
	super()
	process_priority = 50


## (what of his own uniques is seen: cannoneer_own_look.gd; null while he wears none)
var own_l = null
func _own() -> bool:
	if kit.own_u != null and own_l == null:
		own_l = preload("res://scripts/heroes/cannoneer_own_look.gd").new(self)
	return own_l != null


func _process(dt: float) -> void:
	super(dt)
	if kit != null and is_instance_valid(kit.h) and _own():
		own_l.step(dt)
	if kit != null and is_instance_valid(kit.h):
		_over_him()
		if kit.own():
			if rings == null or not is_instance_valid(rings):
				rings = RangeRings.lay(self, kit)
			# (DRAWN NEW: from the thump on, his arms still round it: it counts from there)
			rings.barrels(dt, func(g): return (kit.large() or not g.get("held", false)) and seen_at(g).distance_to(Vector2(g["x"], g["y"])) < 0.02)


func _exit_tree() -> void:
	super()
	if rings != null and is_instance_valid(rings):
		rings.queue_free()
	for s in _backs:
		if is_instance_valid(s):
			s.queue_free()
	_backs.clear()


func told(e: Dictionary, fx) -> void:
	if _own() and own_l.told(e, fx):
		return
	# (DRAWN NEW: his shots' fire, his ball and where it strikes are first/cannoneer.gd's)
	if kit.large() and kit.h.first.told(e, self):
		return
	if things() != null:
		var p := Vector2(e.get("x", 0.0), e.get("y", 0.0))
		match str(e["t"]):
			"cnStamp":
				# (his back foot comes down behind the gun: chips and wet dust from under it)
				fx.spray(e["x"], e["y"], 9, PackedColorArray([Color("#c9c6d6"), Color("#8d8ba4"), Color("#5c5a78")]), 2.2, 34.0, 4.0)
				if fx.Kit.ON:
					fx.kit.pile("stone").slabs(p, 3, Vector2.ZERO, 70.0, 3.0)
			"cnKeg":
				# (it lands with a thump: chips of the floor from under it)
				kit.h.kick(1.0)
				if fx.Kit.ON:
					fx.kit.pile("stone").slabs(kit.set_down() if kit.set_down() != Vector2.INF else p, 4, Vector2.ZERO, 80.0, 3.5)
			"cnBelly":
				# (three men's weight flat on the floor: slabs of it jump up all round him, and its dust runs out low to every side)
				if fx.Kit.ON:
					fx.kit.pile("stone").slabs(p, 14, Vector2.ZERO, 150.0, 6.5)
				for front in [false, true]:
					var d := Belly.new()
					d.front = front
					d.of = int(p.x * 31.0 + p.y * 17.0)
					d.position = Iso.to_screen(p.x, p.y) + Vector2(0, 7.0 if front else -3.0)
					kit.h.get_parent().add_child(d)
			"cnBall":
				_lights(p, 1.2, 0.32)
				_blast("burst", p)
			"cnBoom":
				if rings != null and is_instance_valid(rings):
					rings.went(p)
				_lights(p, float(e["r"]) * 0.95, 0.45)
				# (painted for each size, its fire out to the ring, never one blown up: tools/heroes6_cannoneer_barrel_blasts.py)
				var best := 1
				for k in BLASTS:
					if absf(log(BLASTS[k] / float(e["r"]))) < absf(log(BLASTS[best] / float(e["r"]))):
						best = k
				_blast("burst_barrel_%d" % best, p)
			"cnBig":
				_lights(p, float(e["r"]) * 0.75, 0.7)
				_blast("burst_big_%d" % int(e["n"]), p, float(e["r"]) / [2.0, 3.0, 4.0][int(e["n"]) - 1])
			"cnShot":
				_lights(p + Vector2(e["dx"], e["dy"]) * 1.6, 1.0, 0.16)
				var side: int = kit.h._side
				var way = kit.h.art.lists.get(kit._shown[0], {}).get("way")
				var under: bool = way is Array and int(way[side][clampi(kit._shown[1], 0, way[side].size() - 1)][2]) == 0
				# (the taps' fire is painted about the mouth itself, the big one's about his foot: laid where the mouth is in the picture the shot goes off in)
				var up := 0.0
				var L: Dictionary = kit.h.art.lists.get(kit._shown[0], {})
				if not e.get("big", false) and str(kit._shown[0]).begins_with("tap") and L.get("hit") != null:
					var m: Vector2 = kit.h.art.tip(kit._shown[0], side, roundi(float(L["hit"]) * float(L["fps"])))
					if m != Vector2.INF:
						p = kit.h.world + Iso.to_world(Vector2(m.x * 2.0, 0.0))
						up = -m.y * 2.0
				play(things(), ("flash_big_" if e.get("big", false) else "flash_") + SIDES[side], p, 0, {"floor": under, "up": up})
		return
	match str(e["t"]):
		"cnBoom", "cnBig":
			burst(fx, e, 6)
			fx.spray(e["x"], e["y"], 14, PackedColorArray([WOOD[2], WOOD[1], IRON[2]]), 3.0, 90.0, 6.0)
			if e["t"] == "cnBig":
				fx.ring(e["x"], e["y"], float(e["r"]) * 0.6, 0.4, cols(), false, {"delay": 0.06, "heavy": true})
		"cnShot":
			var o := Vector2(e["x"], e["y"]) + Vector2(e["dx"], e["dy"]) * 0.7
			fx.spray(o.x, o.y, 14 if e.get("big", false) else 6, PackedColorArray([IRON[3], IRON[2], CYAN[1]]), 2.4, 40.0, 16.0)


func _keg(c: CanvasItem, o: Vector2, big := 1.0) -> void:
	piece(c, o, [[-8, 0], [8, 0], [10, -11], [8, -22], [-8, -22], [-10, -11]], WOOD[1], 0.0, Vector2.ONE * big)
	piece(c, o, [[-8, 0], [-3, 0], [-4, -22], [-8, -22], [-10, -11]], WOOD[2], 0.0, Vector2.ONE * big)
	for y in [-5, -18]:
		piece(c, o, [[-9, y], [9, y], [9, y - 3], [-9, y - 3]], IRON[1], 0.0, Vector2.ONE * big)


func floor_things() -> void:
	if _own():
		own_l.floor_(self)
	if things() != null:
		# (each barrel's own shadow, away from the light)
		for g in kit.kegs:
			var o := at(seen_at(g), ground(seen_at(g))) + Vector2(7.0, 1.0)
			var round_ := PackedVector2Array()
			for i in 14:
				var a := i * TAU / 14.0
				round_.append(o + Vector2(cos(a) * 16.0, sin(a) * 6.5))
			draw_colored_polygon(round_, Color(0.04, 0.03, 0.1, 0.5))
		for b in kit.balls:
			ring_on(self, b["to"], kit.ring_r(b["step"]), CYAN[1], 2.0)
		return
	for g in kit.kegs:
		var o := at(Vector2(g["x"], g["y"]))
		_keg(self, o)
		var left: float = g["t"]
		draw_line(o + Vector2(0, -22), o + Vector2(3, -30), IRON[2], 2.0)
		if floori(_t * (3.0 + 12.0 * clampf(1.0 - left / 3.0, 0.0, 1.0))) % 2 == 0:
			piece(self, o + Vector2(3, -32), [[-4, 0], [0, -6], [4, 0], [0, 5]], CYAN[0])
		if left <= 1.0:
			ring_on(self, Vector2(g["x"], g["y"]), kit.keg_r(), Color(CYAN[1], 1.0 - left * 0.6))
	for b in kit.balls:
		ring_on(self, b["to"], kit.ring_r(b["step"]), CYAN[1], 3.0)


func _ball(c: CanvasItem, o: Vector2, r: float) -> void:
	piece(c, o, [[-r, -r * 0.4], [-r * 0.4, -r], [r * 0.4, -r], [r, -r * 0.4], [r, r * 0.4], [r * 0.4, r], [-r * 0.4, r], [-r, r * 0.4]], IRON[0])
	piece(c, o, [[-r * 0.8, -r * 0.3], [-r * 0.3, -r * 0.8], [r * 0.1, -r * 0.6], [-r * 0.5, r * 0.1]], IRON[2])


func shot(c: CanvasItem, p: Dictionary) -> void:
	if kit.large() and p.get("cannon", false):
		return
	if things() != null:
		# (still in the fire at the mouth: a dark dot in the middle of it was an eye)
		if int(p["skill"]) == 0 and float(p["age"]) < 0.09:
			return
		if not p.has("off"):
			var m: Vector2 = kit.tip()
			p["off"] = (at(kit.h.world) + m - at(Vector2(p["x"], p["y"]))) if m != Vector2.INF and int(p["skill"]) == 0 else Vector2(0, -34)
		lay(c, things().pic("ball", p["age"]), at(Vector2(p["x"], p["y"])) + (p["off"] as Vector2).lerp(Vector2(0, -30), clampf(float(p["age"]) / 0.15, 0.0, 1.0)))
		return
	var o := at(Vector2(p["x"], p["y"]), 34.0)
	var u: Vector2 = (Iso.to_screen(p["vx"], p["vy"]) - Iso.to_screen(0, 0)).normalized()
	for i in 3:
		piece(c, o - u * (16.0 + i * 12.0), [[-6, -3], [2, -6], [6, 2], [-1, 6]], Color(IRON[3], 0.5 - 0.14 * i), i * 1.3)
	_ball(c, o, 9.0)


func air_things(c: CanvasItem) -> void:
	if _own():
		own_l.air(c)
	if kit.large():
		return
	for b in kit.balls:
		if float(b["t"]) < 0.0:
			continue
		var q: float = clampf(float(b["t"]) / float(b["dur"]), 0.0, 1.0)
		if things() != null:
			lay(c, things().pic("ball_big", b["t"]), at((b["from"] as Vector2).lerp(b["to"], q), 40.0 + sin(q * PI) * 190.0))
			continue
		_ball(c, at((b["from"] as Vector2).lerp(b["to"], q), 40.0 + sin(q * PI) * 190.0), 16.0)


func worn_on(c: CanvasItem, f: Vector2) -> void:
	for i in n:
		_keg(c, f + Vector2((i - 1) * 13.0, -38), 0.55)
