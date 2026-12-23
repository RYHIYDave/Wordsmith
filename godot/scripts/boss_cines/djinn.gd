## THE FIRE DJINN'S ENTRANCE, for boss_cine.gd: ALL THE TOWN'S FIRE GOES HOME. Behind DJINN_INTRO, off: `--djinnintro=1`.
##   The square at evening, every lantern lit, the old lamp half buried on its heap. The hero steps in. The flames of all the lanterns lean
##   toward the lamp, and there is no wind. One leaves its lantern, a small tongue walking through the air, and is drawn into the spout;
##   another; then all of them, the farthest first, and ring by ring from the outside the town goes out. The strings over the heap burn
##   through and fall on the stones. Close: the hero and the lamp in the dark, its cracks lit one after another; its lid begins to rattle,
##   jumps, rattles. Silence. The lid flies; HE COMES UP OUT OF IT with all the town's fire in him, the size he is fought at, every wall lit
##   at once; catches the lid out of the air, puts it on his head like a hat; and last of all, to the hero's face, he grins. The fight goes
##   on from there, and in it the lanterns are what he lights again.
## IT TOUCHES NOBODY. New pictures: his hat (djinn_moves.ts `hat`, 3.7 MB, let go of as the fight begins); the lid, turning.
extends RefCounted

static var DJINN_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const Fires := preload("res://scripts/djinn_fires.gd")

## THE TIMES (seconds)
const LEAN := 0.5
const FIRST := 1.6
const SECOND := 2.25
const ALL := 2.8
const RINGS := 6
const RING := 0.34
const HOME := 5.3
const FALL := 4.75
const CRACKS := 5.45
const RATTLE := 6.1
const JUMP := 6.5
const HUSH := 6.9
const LID := 7.2
const RISE := 7.25
const HAT := 7.95
const ON := HAT + 11.0 / 30.0
const OVER := 9.65

const ENTRANCE := {
	"switch": "DJINN_INTRO",
	"meet": 9.5,
	"no_roar": true, "no_line": true, "no_ring": true, "no_shadow": true, "alone": true,
	"walk": {"to": "mark", "until": 4.4},
	"looks": "looks",
	"cam": "cam",
	"long": OVER,
	"open": [[LID, RISE + 0.45]],
	"no_sound": {"from": HUSH, "to": LID},
	"beats": [
		{"t": 0.0, "do": "own", "fn": "begun"},
		{"t": LID, "do": "own", "fn": "jumps"},
		{"t": RISE, "do": "own", "fn": "comes"},
		{"t": HAT, "do": "own", "fn": "hat"},
		{"t": HAT - 0.5, "do": "name", "secs": 2.2, "at": 0.8},
		{"t": OVER - 0.02, "do": "own", "fn": "over"},
	],
}


static func place_of(c):
	return c.m.h2.place


static func scene_of(c):
	var P = place_of(c)
	return P.get_meta("scene") if P.has_meta("scene") and is_instance_valid(P.get_meta("scene")) else null


static func begun(c, _b) -> void:
	var P = place_of(c)
	if P.D == null:
		P.make()
	P.D.hush()
	P.town.calm(true, P.end)
	P.town.far_eye = 0.58
	var s := Scene.new()
	s.c = c
	s.P = P
	P.set_meta("scene", s)
	c.m.set_meta("djinn_scene", s)
	c.m.set_meta("drawn_box", s.his_box)
	P.D.air.add_child(s)
	s.begin()


static func jumps(c, _b) -> void:
	var s = scene_of(c)
	s.D._say("fire_pop", 4.0)
	s.D._say("anvil", -8.0)
	s.D._say("explode", -4.0)
	c.hero.kick(3.0)
	# (the fire that throws the lid goes up with it, and has it in its middle: it comes down out of there the size he wears it)
	for i in 26:
		s.D.air.gout(s.home + Vector2(randf_range(-16, 16), randf_range(-60, -30)), Vector2(randf_range(-90, 90), randf_range(-900, -420)), randf_range(0.4, 0.75), 0, 1.0, 20.0, 0.0, 0.75, i % 2)


static func comes(c, _b) -> void:
	var D = scene_of(c).D
	_gathered(c)
	D.body.visible = true
	D.hero_safe = true
	D.mat.set_shader_parameter("bare", 1.0)
	D.side = 1.0
	D.play("burst")


## (the eye close by, and about to be far: the town's stands in a few drawings from here on, as in his fight)
static func _gathered(c) -> void:
	place_of(c).town.gather(place_of(c).room)


static func hat(c, _b) -> void:
	scene_of(c).D.play("hat")


## The fight has him now.
static func over(c, _b) -> void:
	var s = scene_of(c)
	var last := cam(c, c.get_viewport().get_visible_rect().size)
	place_of(c).eye_from = [last["at"], last["zoom"]]
	s.done()
	place_of(c).meet(true)


## Where the hero stands for it, left of the lamp; from the far side of it, round the heap.
static func mark(c) -> Vector2:
	var A: Vector2 = place_of(c).arena
	var to := Vector2(-132, 66)
	var lamp := Vector2(0, 64)
	var h: Vector2 = (Iso.to_screen(c.hero.world.x, c.hero.world.y) - A - lamp) * Vector2(1, 1.9)
	var m := (to - lamp) * Vector2(1, 1.9)
	if Geometry2D.get_closest_point_to_segment(Vector2.ZERO, h, m).length() < 118.0:
		var turn := angle_difference(h.angle(), m.angle())
		if absf(turn) > 0.35:
			to = lamp + Vector2.from_angle(h.angle() + clampf(turn, -0.6, 0.6)) * 150.0 / Vector2(1, 1.9)
	# (and round a jar that stands in the way)
	var at: Vector2 = h / Vector2(1, 1.9) + lamp
	var way := (to - at).normalized()
	for j in place_of(c).jars:
		var o: Vector2 = j["at"] - A - at
		if int(j["prop"]["state"]) == 0 and o.length() < 74.0 and o.dot(way) > 0.0 and o.length() < (to - at).length() and absf(o.cross(way)) < 38.0:
			to = at + (way + way.orthogonal() * (-1.4 if o.cross(way) > 0.0 else 1.4)).normalized() * 40.0
	return Iso.to_world(A + to)


static func looks(c) -> Vector2:
	return place_of(c).end


## THE CAMERA: the square and its lights; back, as they come from every roof; close on the lamp and the hero in the dark; and out to all of him.
static func cam(c, V: Vector2) -> Dictionary:
	var P = place_of(c)
	var A: Vector2 = P.arena
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var t: float = c.t
	# (time, where from the arena's middle, zoom)
	var K := [[0.0, Vector2(-60, 40), 0.92], [1.6, Vector2(-50, 20), 0.96], [3.0, Vector2(-30, 0), 0.74], [4.7, Vector2(-30, 10), 0.72], [5.5, Vector2(-62, 24), 3.0], [6.1, Vector2(-62, 24), 3.0], [LID, Vector2(-54, 22), 3.5], [RISE + 0.34, Vector2(-30, -172), 0.63], [HAT + 0.1, Vector2(-34, -168), 0.645], [HAT + 0.95, Vector2(-46, -122), 0.755], [OVER, Vector2(-46, -120), 0.77]]
	var i := 0
	while i < K.size() - 2 and t >= K[i + 1][0]:
		i += 1
	var u := clampf((t - K[i][0]) / (K[i + 1][0] - K[i][0]), 0.0, 1.0)
	u = 1.0 - (1.0 - u) * (1.0 - u) if K[i][0] == LID else u * u * (3.0 - 2.0 * u)
	# (thrown back by it: wide first, then up along him)
	return {"at": A + (K[i][1] as Vector2).lerp(K[i + 1][1], u * u if K[i][0] == LID else u), "zoom": lerpf(K[i][2], K[i + 1][2], u) * k}


## WHAT FLIES AND GLOWS: every lantern's own flame, where the clock has it.
class Scene:
	extends Node2D
	var c
	var P
	var D
	var L: Array = []
	var fl: MultiMeshInstance2D
	var spout := Vector2.ZERO
	var home := Vector2.ZERO
	var low: Sprite2D
	var top: Sprite2D
	var seams: Sprite2D
	var lid: Sprite2D
	var town_lamp: Sprite2D
	var _was := 0.0
	var _shake := 0.0
	var _far := 1000.0
	var fallen: Array = []
	var _lit := 0
	var _smoke := 0.0
	const TRAIL := 7
	const BURNT := 7.0
	const SEAMS := """
shader_type canvas_item;
uniform sampler2D tones : filter_nearest;
uniform sampler2D boil : filter_nearest, repeat_enable;
uniform float glow = 0.0;
// (how many of its cracks are alight)
uniform float n = 0.0;
uniform float t = 0.0;
uniform vec2 at;
void fragment() {
	float have = texture(TEXTURE, UV).r;
	vec2 q = floor(UV / TEXTURE_PIXEL_SIZE) - at;
	// (its seams: round under the lid; and down its belly from there, forking and running out, where years have cracked it)
	vec2 p = (q - vec2(36.0, 9.0)) / vec2(1.0, 0.62);
	float l = length(p);
	float bend = 0.5 * sin(l * 0.31 + p.x * 0.09) + 0.26 * sin(l * 0.83 + 1.7);
	float a = atan(p.y, p.x) + bend * 0.55;
	float crack = min(abs(sin(a * 2.5 + 0.4)) * l * 0.4 + max(0.0, l - 36.0) * 0.5, abs(sin(a * 5.5 + 1.1)) * l * 0.2 + max(0.0, l - 26.0) * 0.6 + 0.3);
	// (one after another, here and there round it; the seam under the lid the last)
	float turn = floor((atan(p.y, p.x) + 3.1415927) / 1.0472);
	float lit = clamp(n - mod(turn * 5.0 + 2.0, 6.0), 0.0, 1.0);
	float ring = clamp(n - 6.0, 0.0, 1.0);
	float seam = min(abs(l - 11.0) + (1.0 - ring) * 99.0, (l < 11.0 ? 9.0 : crack) + max(0.0, l - 8.0 - 34.0 * lit) + (lit < 0.02 ? 99.0 : 0.0));
	float w = (0.7 + 0.75 * glow) * step(0.01, n);
	COLOR = vec4(0.0);
	if (have > 0.002 && seam < w) {
		float heat = clamp(floor(8.5 + 7.0 * glow * (1.0 - 0.5 * seam / max(w, 0.01)) + 1.5 * sin(t * 21.0 + q.x * 0.3)), 6.0, 15.0);
		COLOR = vec4(texelFetch(tones, ivec2(int(4.0 + heat * 8.0), 0), 0).rgb, 1.0);
	} else if (have > 0.002) {
		COLOR = vec4(1.0, 0.36, 0.3, floor(glow * (0.62 - l * 0.012) * 8.0) / 8.0);
	}
}
"""

	func begin() -> void:
		D = P.D
		Fires.Kit.fetch()
		home = D.HEAP
		spout = home + Vector2(-38, -48)
		var town = P.town
		var all: Array = town.land["glows"] + town.land["glow_stalls"]
		var far := 0.0
		for i in all.size():
			var g: Vector2 = Iso.to_screen(all[i][0], all[i][1]) - P.arena
			var o: Vector2 = (g - home) * Vector2(1, 1.9)
			if o.length() > 1500.0 or absf(g.x) > 1000.0:
				continue
			if absf(g.x) < 860.0 and absf(g.y) < 470.0:
				far = maxf(far, o.length())
			L.append({"i": i, "g": g, "p": (g - Vector2(0, float(all[i][2]) * 39.2 - 4.0)).round(), "far": o.length(), "ph": fmod(i * 0.618, 1.0), "gone": false})
		far = minf(far, 960.0)
		_far = far
		# (one, and one more, go first and alone, near enough to be seen)
		var one = null
		var two = null
		for q in L:
			# (ring by ring, the outermost first; within its ring one here, one there)
			q["ring"] = clampi(int(RINGS * (1.0 - q["far"] / far)), 0, RINGS - 1)
			q["t0"] = ALL + RING * (q["ring"] + 0.65 * q["ph"])
			q["secs"] = 0.5 + q["far"] / 1500.0
			var h: float = q["g"].y - q["p"].y
			if h > 90.0 and q["far"] > 330.0 and q["far"] < 560.0:
				if q["g"].x < -120.0 and q["g"].y > -80.0 and (one == null or absf(q["far"] - 430.0) < absf(one["far"] - 430.0)):
					one = q
				if q["g"].x > 150.0 and (two == null or absf(q["far"] - 470.0) < absf(two["far"] - 470.0)):
					two = q
		if one != null:
			one["t0"] = FIRST
			one["secs"] = 1.3
			one["big"] = true
		if two != null:
			two["t0"] = SECOND
			two["secs"] = 1.1
			two["big"] = true
		fl = Fires.Kit.many(Vector2.ONE, false, Fires.Kit._tongue, Fires.Kit._turned, L.size() * TRAIL)
		add_child(fl)
		_lamp()
		_hung(far)
		D.lamps = 1500.0
		D.lamps_to = 1500.0
		D.night_to = 0.0

	func _lamp() -> void:
		town_lamp = D.town_lamp()
		if town_lamp == null:
			return
		var foot: Vector2 = town_lamp.position - P.arena
		var r: Rect2 = town_lamp.region_rect
		var up := 9.0
		for k in 3:
			var s := Sprite2D.new()
			s.texture = town_lamp.texture
			s.centered = false
			s.region_enabled = true
			s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			s.region_rect = [Rect2(r.position + Vector2(0, up), r.size - Vector2(0, up)), Rect2(r.position, Vector2(r.size.x, up)), r][k]
			s.position = foot + town_lamp.offset + (Vector2(0, up) if k == 0 else Vector2.ZERO)
			if k < 2:
				s.material = town_lamp.material
			else:
				var sh := Shader.new()
				sh.code = SEAMS
				var ma := ShaderMaterial.new()
				ma.shader = sh
				ma.set_shader_parameter("tones", load("res://assets/djinn/tones.png"))
				ma.set_shader_parameter("boil", D.boil)
				ma.set_shader_parameter("at", r.position)
				s.material = ma
			add_child(s)
			move_child(s, k)
			if k == 0:
				low = s
			elif k == 1:
				top = s
			else:
				seams = s
		town_lamp.visible = false
		lid = D._thing()
		lid.visible = false
		add_child(lid)

	## THE STRINGS THAT HANG BETWEEN THE EYE AND THE LAMP burn through as the last of the fire goes, and lie on the stones from then on
	## (nearer than BURNT tiles nothing is left of them; till the square is laid anew: djinn_place.gd strings_back).
	func _hung(_far: float) -> void:
		var near := Rect2(-295, -58, 480, 172)
		var L_: Array = []
		var them := {}
		for k in P.town._blocks:
			var B: Dictionary = P.town._blocks[k]
			for n in B["nodes"]:
				if not (n is Sprite2D and n.region_enabled and n.material == B["mat"]):
					continue
				var r := Rect2(n.position + n.offset - P.arena, n.region_rect.size)
				var foot: float = n.position.y - P.arena.y
				if foot - r.end.y < 40.0 or not P.room.has_point(Iso.to_world(Vector2(r.get_center().x, foot) + P.arena)):
					continue
				var o: Vector2 = Iso.to_world(Vector2(r.get_center().x, foot) - home)
				var q := {"n": n, "a": o.angle(), "o": o.length(), "by": foot - r.end.y, "was": n.offset.y, "x": r.get_center().x, "foot": foot}
				L_.append(q)
				if near.intersects(r):
					them[roundi(q["a"] * 12.0)] = true
		for q in L_:
			var a := roundi(q["a"] * 12.0)
			if them.has(a) or them.has(a - 1) or them.has(a + 1):
				q["t0"] = FALL + (0.03 * q["o"] if q["o"] < BURNT else 0.03 * BURNT + 0.05 * (q["o"] - BURNT))
				fallen.append(q)
		P.fallen = fallen
		# (and what of the lanterns' light hung on them lies with them)
		P.low = {}
		var G: Array = P.town.land["glows"]
		for i in G.size():
			var g: Vector2 = Iso.to_screen(G[i][0], G[i][1]) - P.arena
			var o := Iso.to_world(g - home)
			if float(G[i][2]) > 2.4 and fallen.any(func(q): return absf(angle_difference(q["a"], o.angle())) < 0.14 and absf(q["o"] - o.length()) < 1.6):
				P.low[i] = true

	func _drop(t: float, dt: float) -> void:
		for q in fallen:
			if t < q["t0"] or q.get("down", false):
				continue
			var u: float = t - q["t0"]
			var by: float = minf(q["by"], 900.0 * u * u)
			if is_instance_valid(q["n"]):
				q["n"].offset.y = q["was"] + roundf(by)
			if q["o"] < BURNT:
				# (burnt to nothing where it hung, in small flames and sparks)
				q["down"] = true
				if is_instance_valid(q["n"]):
					q["n"].offset.y = q["was"]
					q["n"].visible = false
				if randf() < 0.6:
					D.air.gout(Vector2(q["x"], q["foot"] - q["by"]), Vector2(randf_range(-16, 16), randf_range(-60, 20)), 0.35, 1, 0.0, 30.0, 0.1, 0.9, 2)
				D.air.spark(Vector2(q["x"], q["foot"] - q["by"]), Vector2(randf_range(-40, 40), randf_range(-20, 60)), 0.7, 1, 300.0)
				continue
			if not q.has("lit"):
				q["lit"] = true
				if randf() < 0.5:
					D.air.gout(Vector2(q["x"], q["foot"] - q["by"]), Vector2(randf_range(-20, 20), 60), 0.4, 1, 0.0, 20.0, 0.1, 0.9, 2)
			if by >= q["by"]:
				q["down"] = true
				if randf() < 0.4:
					D.air.spark(Vector2(q["x"], q["foot"]), Vector2(randf_range(-60, 60), randf_range(-120, -40)), 0.5, 1)
				if randf() < 0.12:
					D._say("break_pottery", -14.0)
		# (their ends smoke on)
		_smoke -= dt
		if t > FALL + 0.6 and t < LID and _smoke < 0.0:
			_smoke = 0.14
			var ends: Array = fallen.filter(func(q): return q.get("down", false) and q["o"] >= BURNT and q["o"] < BURNT + 1.2)
			if not ends.is_empty():
				var q: Dictionary = ends.pick_random()
				D.air.gout(Vector2(q["x"], q["foot"] - 4.0), Vector2(randf_range(-8, 8), -30), 1.1, 2, -9.0, 26.0, 0.35, 1.0, 2)

	## (all that the scene set: as the fight, or the square asleep, has it. Cut short too: the scene gone before its end)
	func put_away() -> void:
		P.town.far_eye = 1.0
		for q in fallen:
			if is_instance_valid(q["n"]):
				q["n"].visible = q["o"] >= BURNT
				if q["o"] >= BURNT:
					q["n"].offset.y = q["was"] + q["by"]
		for i in P.low:
			P.town.lamp_down(i, true)
		if is_instance_valid(town_lamp):
			town_lamp.visible = true
		if is_instance_valid(D):
			for k in ["bare", "face"]:
				D.mat.set_shader_parameter(k, 0.0)
			D.lights = []
			D.his_light = 0.0
			D.hero_safe = false
			D.lamps = 0.0
			D.lamps_to = 0.0
			D.sheets[int(D.map["sheets"])] = null

	func done() -> void:
		put_away()
		if is_instance_valid(P.m):
			P.m.remove_meta("djinn_scene")
			P.m.remove_meta("drawn_box")
		P.remove_meta("scene")
		queue_free()

	## CUT SHORT (the hero fallen, or he himself gone): all of it away, and the town as it was.
	func cut() -> void:
		done()
		P.town.calm(false)
		P.town.gather()
		P._away()

	## (where his own picture is now, for the check: the heap and the lamp till he is out)
	func his_box() -> Rect2:
		if not D.body.visible:
			return Rect2(P.arena + home + Vector2(-46, -72), Vector2(90, 84))
		var b: Sprite2D = D.body
		var w: float = b.region_rect.size.x - 2.0 * D.LEAN
		var x: float = b.offset.x + D.LEAN
		return Rect2(D.position + b.position + Vector2(x if b.scale.x > 0.0 else -x - w, b.offset.y), Vector2(w, b.region_rect.size.y))

	func _process(dt: float) -> void:
		if not is_instance_valid(c) or c._out or not c.hero.alive or not is_instance_valid(P.m):
			cut()
			return
		var t: float = c.t
		_fly(t, dt)
		_drop(t, dt)
		_glow(t, dt)
		_was = t

	func _fly(t: float, dt: float) -> void:
		var n := 0
		var mm := fl.multimesh
		var lean := smoothstep(LEAN, LEAN + 1.1, t)
		var seen: Array = []
		# (what each ring lit goes dark with it: the walls, the stones, from the outside in)
		var gone := clampf((t - ALL - 0.2) / RING, 0.0, RINGS)
		var edge := func(k: float) -> float: return 1500.0 if k < 0.5 else _far * (1.0 - k / RINGS)
		var out := lerpf(edge.call(floorf(gone)), edge.call(minf(RINGS, floorf(gone) + 1.0)), smoothstep(0.0, 0.6, fmod(gone, 1.0)))
		for q in L:
			var u: float = (t - q["t0"]) / q["secs"]
			var way: Vector2 = spout - q["p"]
			if u < 0.0:
				# (in its lantern: up, then drawn out thin and long toward the lamp, trembling the harder the nearer its time)
				var a := lerp_angle(-PI / 2.0 + 0.12 * sin(t * 9.0 + q["ph"] * 40.0), way.angle(), lean * 0.92) + 0.07 * lean * sin(t * 31.0 + q["ph"] * 60.0)
				# (small and upright; then drawn out long)
				var near: bool = lean > 0.7
				var size := 84.0 if near else 50.0
				# (a tongue flies head first: its rags lie the way it leans, so it is laid heading away)
				var d := Vector2.from_angle(a)
				_lay(mm, n, q["p"] + d * (20.0 if near else 8.0 + 5.0 * lean), a + PI, 4 + n % 2 if near else 6 + n % 2, (int(t * 12.0 + q["ph"] * 9.0) % 3), size, 1)
				n += 1
				continue
			if not q["gone"]:
				q["gone"] = true
				P.town.lamp(q["i"], false)
				if q.has("big"):
					D._say("fire_pop", -4.0)
			if u >= 1.12:
				continue
			# (through the air: up over the stones, then faster and faster down into the spout)
			var side := -1.0 if q["ph"] < 0.5 else 1.0
			var mid: Vector2 = q["p"].lerp(spout, 0.45) + Vector2(0, -70.0 - 0.1 * way.length()) + way.orthogonal().normalized() * side * 46.0
			for k in TRAIL:
				# (torn: some of it missing, none of it in line, no two alike)
				var h := fposmod(sin(q["ph"] * 91.7 + k * 12.9 + floorf(t * 11.0 + q["ph"] * 5.0) * 4.1) * 437.5, 1.0)
				var h2 := fposmod(h * 57.3, 1.0)
				if k > 1 and h < 0.3:
					continue
				var v := clampf(u - (k + (0.6 * h2 if k else 0.0)) * (60.0 if q.has("big") else 40.0) / way.length() * (1.1 - 0.5 * u), 0.0, 1.0)
				if v <= 0.0 or v >= 1.0:
					continue
				v = v * v * (1.6 - 0.6 * v)
				var at := q["p"].lerp(mid, v).lerp(mid.lerp(spout, v), v) as Vector2
				var to: Vector2 = (mid - q["p"]).lerp(spout - mid, v)
				# (it walks: a step, and a step)
				if q.has("big"):
					at.y -= 9.0 * absf(sin(u * 17.0))
				var z := (1 if k == 0 else 2) if not q.has("big") else (0 if k == 0 else 1)
				# (into the spout head first, and thinner as it goes in: none of it past it)
				if v > 0.72:
					z = 2
				at -= to.normalized() * [80.0, 54.0, 34.0][z] * smoothstep(0.55, 1.0, v)
				if k > 0:
					at += to.orthogonal().normalized() * (h - 0.5) * (12.0 + 7.0 * k) + Vector2(0, -3.0 * k)
				_lay(mm, n, at, to.angle() + (0.0 if k == 0 else (h2 - 0.5) * 0.9), z * 2 + int(h2 * 2.0), mini(5, int(k * 0.8) + int(h * 2.0)), [198.0, 134.0, 84.0][z], 1 if v < 0.8 else 0)
				n += 1
				if k == 0:
					seen.append(at)
				if k == 0 and randf() < dt * 9.0:
					D.air.spark(at, to.normalized() * -60.0 + Vector2(randf_range(-50, 50), randf_range(-60, 30)), 0.8, 1, 120.0)
		mm.visible_instance_count = n
		D.lamps = clampf(out, 0.0, 1500.0) if t < HOME else 0.0
		D.lamps_to = D.lamps
		D.night_to = 0.0 if t < ALL else (1.0 if t < RISE else 0.72)
		# (the streams light what they pass over: a few of them, far from one another)
		D.lights = []
		D.his_light = 0.0
		if t < HOME:
			for at in seen:
				var g: Vector2 = Vector2(at.x, at.y + 90.0) + P.arena
				if D.lights.size() < 6 and D.lights.all(func(q): return Vector2(q.x, q.y).distance_to(g) > 210.0):
					D.lights.append(Vector4(g.x, g.y, 230.0, 0.75))

	func _lay(mm: MultiMesh, i: int, p: Vector2, a: float, kind: int, stage: int, size: float, tones: int) -> void:
		mm.set_instance_transform_2d(i, Transform2D(Vector2(size, 0), Vector2(0, size), p.round()))
		mm.set_instance_custom_data(i, Color(kind * 6 + stage, tones + (0.5 if i % 3 == 0 else 0.0), 0.0, fposmod(a / TAU, 1.0)))

	func _glow(t: float, dt: float) -> void:
		if low == null:
			return
		var g := 0.3 * clampf((t - FIRST - 1.2) / (HOME - FIRST - 1.2), 0.0, 1.0) + 0.7 * smoothstep(CRACKS, LID, t)
		# (its cracks, one after another, each with its own small sound; the last goes round under the lid)
		var n := clampf((t - CRACKS) / (JUMP - CRACKS) * 7.0, 0.0, 7.0)
		n = floorf(n) + smoothstep(0.0, 0.55, fmod(n, 1.0))
		if t > RISE + 0.1:
			g = 0.0
			n = 0.0
		if ceili(n) > _lit:
			_lit = ceili(n)
			D._say("break_pottery", -13.0 + _lit)
			D._say("fire_pop", -12.0 + _lit)
			for i in 5:
				D.air.spark(home + Vector2(randf_range(-24, 20), randf_range(-54, -30)), Vector2(randf_range(-70, 70), randf_range(-150, -60)), 0.5, 0, 240.0)
		seams.material.set_shader_parameter("glow", g)
		seams.material.set_shader_parameter("n", n)
		seams.material.set_shader_parameter("t", t)
		if t > CRACKS and t < LID and randf() < dt * 26.0 * g:
			D.air.spark(home + Vector2(randf_range(-16, 14), -58), Vector2(randf_range(-26, 26), randf_range(-120, -40)), 0.7, 0, -20.0)
		if t > HOME - 0.6 and t < RISE + 0.05:
			D.his_light = 1.0
			D.lights.append(Vector4(P.arena.x + home.x, P.arena.y + home.y + 6.0, 110.0 + 150.0 * g, 0.2 + 1.2 * g + 0.12 * sin(t * 27.0)))
		# (the lid: it begins to rattle; jumps, and one sees what is under it; rattles, harder; and is still)
		var k := 0.0
		if t < JUMP:
			k = smoothstep(RATTLE - 0.1, JUMP, t) * 0.7
		elif t > JUMP + 0.2 and t < HUSH:
			k = 1.2
		var hop := floorf(absf(sin(t * 34.0)) * 3.5 * k)
		if t >= JUMP and t < JUMP + 0.2:
			var v := (t - JUMP) / 0.2
			hop = roundf(13.0 * 4.0 * v * (1.0 - v))
			if _was < JUMP:
				D._say("anvil", -10.0)
				c.hero.kick(1.0)
				for i in 5:
					D.air.gout(home + Vector2(randf_range(-10, 8), -56), Vector2((i - 2) * 60.0, randf_range(-150, -80)), 0.32, 0, 1.0, 10.0, 0.1, 0.8, 2)
		top.position = low.position - Vector2(-roundf(sin(t * 23.0) * 1.4 * k), 9.0 + hop)
		if hop > 2.0 and k > 0.0 and _shake < t:
			_shake = t + 0.1
			D._say("click", 1.0)
		if t >= LID:
			var u := t - LID
			# (up it goes, into the fire that throws it, and is seen no more)
			top.position.y = low.position.y - 9.0 - 620.0 * u
			top.visible = u < 0.1
			var from := 0.34
			if u >= from and t < HAT:
				# (and high over him, out of the top of the fire: turning over and over, down to his hand)
				var hand: Vector2 = D.position - P.arena + Vector2(-86.0 * D.side, -452.0)
				var v := (u - from) / (HAT - LID - from)
				var at := (home + Vector2(20, -380)).lerp(hand, v) - Vector2(0, 90.0 * 4.0 * v * (1.0 - v))
				lid.visible = true
				D._place_of(lid, "lid_%d" % (int(u * 22.0) % 8), at, 1.0)
				if v < 0.4 and randf() < dt * 60.0:
					D.air.gout(at + Vector2(randf_range(-30, 30), 10), Vector2(randf_range(-40, 40), 120), 0.4, 0, 0.0, 20.0, 0.1, 0.9, 1)
			elif t >= HAT and t < ON:
				var j: Vector2 = D.position - P.arena + D.joint(1)
				D._place_of(lid, "lid_0", j + Vector2(26.0 * D.side, 4.0), D.side)
			else:
				lid.visible = false
			if t >= ON:
				if _was < ON:
					D._say("anvil", -12.0)
					D._say("click", 3.0)
				D.mat.set_shader_parameter("bare", 0.0)
			# (his face the lightest thing in the town)
			D.mat.set_shader_parameter("face", smoothstep(HAT - 0.3, HAT + 0.3, t) * (1.0 - smoothstep(OVER - 0.25, OVER, t)))
		if t >= RISE:
			# (every wall at once)
			D.his_light = 1.0
			var b := maxf(0.0, 1.0 - (t - RISE - 0.3) / 1.6) * smoothstep(RISE, RISE + 0.25, t)
			D.lights = [Vector4(P.arena.x + home.x, P.arena.y + home.y, 1250.0, 1.5 * b)]
