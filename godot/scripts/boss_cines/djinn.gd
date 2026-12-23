## THE FIRE DJINN'S ENTRANCE, for boss_cine.gd: ALL THE TOWN'S FIRE GOES HOME. Behind DJINN_INTRO, off: `--djinnintro=1`.
##   The square at evening, every lantern lit, the old lamp half buried on its heap. The hero steps in. The flames of all the lanterns lean
##   toward the lamp, and there is no wind. One leaves its lantern, a small tongue walking through the air, and is drawn into the spout;
##   another; then all of them, from every roof and arch, till the square is dark blue and only the lamp's seams glow, brighter and brighter,
##   and its lid begins to rattle. Silence. The lid jumps; HE COMES UP OUT OF IT with all the town's fire in him, the size he is fought at,
##   every wall lit at once; catches the lid out of the air, and puts it on his head like a hat. His name. The fight goes on from there, and
##   in it the lanterns are what he lights again.
## IT TOUCHES NOBODY. New pictures: his hat (djinn_moves.ts `hat`, 3.7 MB, let go of as the fight begins); the lid, turning.
extends RefCounted

static var DJINN_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const Fires := preload("res://scripts/djinn_fires.gd")

## THE TIMES (seconds)
const LEAN := 0.5
const FIRST := 1.75
const SECOND := 2.35
const ALL := 3.0
const LAST := 4.7
const HOME := 5.6
const HUSH := 5.95
const LID := 6.5
const RISE := 6.55
const HAT := 7.3
const ON := HAT + 11.0 / 30.0
const OVER := 8.8

const ENTRANCE := {
	"switch": "DJINN_INTRO",
	"meet": 9.5,
	"no_roar": true, "no_line": true, "no_ring": true, "no_shadow": true, "alone": true,
	"walk": {"to": "mark", "until": 1.2},
	"looks": "looks",
	"cam": "cam",
	"long": OVER,
	"open": [[0.0, OVER]],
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
	var s := Scene.new()
	s.c = c
	s.P = P
	P.set_meta("scene", s)
	P.D.air.add_child(s)
	s.begin()


static func jumps(c, _b) -> void:
	var s = scene_of(c)
	s.D._say("fire_pop", 4.0)
	s.D._say("anvil", -8.0)
	c.hero.kick(1.5)


static func comes(c, _b) -> void:
	var D = scene_of(c).D
	D.body.visible = true
	D.hero_safe = true
	D.mat.set_shader_parameter("bare", 1.0)
	D.side = 1.0 if c.hero.position.x < D.position.x else -1.0
	D.play("burst")


static func hat(c, _b) -> void:
	scene_of(c).D.play("hat")


## The fight has him now.
static func over(c, _b) -> void:
	var s = scene_of(c)
	s.D.mat.set_shader_parameter("bare", 0.0)
	s.D.lights = []
	s.D.his_light = 0.0
	s.D.hero_safe = false
	s.D.lamps = 0.0
	s.D.lamps_to = 0.0
	s.D.sheets[int(s.D.map["sheets"])] = null
	s.lamp_back()
	s.queue_free()
	place_of(c).meet(true)


static func mark(c) -> Vector2:
	return Iso.to_world(place_of(c).arena + Vector2(-205, 50))


static func looks(c) -> Vector2:
	return place_of(c).end


## THE CAMERA: the square and its lights; back, as they come from every roof; close on the lamp and the hero in the dark; and out to all of him.
static func cam(c, V: Vector2) -> Dictionary:
	var P = place_of(c)
	var A: Vector2 = P.arena
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var t: float = c.t
	# (time, where from the arena's middle, zoom)
	var K := [[0.0, Vector2(-60, 40), 0.92], [1.7, Vector2(-50, 20), 0.96], [3.2, Vector2(-30, 0), 0.8], [5.0, Vector2(-30, 10), 0.78], [6.2, Vector2(-118, 30), 1.9], [LID, Vector2(-118, 30), 1.94], [RISE + 0.42, Vector2(-30, -106), 0.72], [OVER, Vector2(-30, -102), 0.735]]
	var i := 0
	while i < K.size() - 2 and t >= K[i + 1][0]:
		i += 1
	var u := clampf((t - K[i][0]) / (K[i + 1][0] - K[i][0]), 0.0, 1.0)
	u = 1.0 - (1.0 - u) * (1.0 - u) if K[i][0] == LID else u * u * (3.0 - 2.0 * u)
	return {"at": A + (K[i][1] as Vector2).lerp(K[i + 1][1], u), "zoom": lerpf(K[i][2], K[i + 1][2], u) * k}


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
	const TRAIL := 6
	const SEAMS := """
shader_type canvas_item;
uniform sampler2D tones : filter_nearest;
uniform sampler2D boil : filter_nearest, repeat_enable;
uniform float glow = 0.0;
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
	float crack = min(abs(sin(a * 2.5 + 0.4)) * l * 0.4 + max(0.0, l - 27.0) * 0.5, abs(sin(a * 5.5 + 1.1)) * l * 0.2 + max(0.0, l - 17.0) * 0.6 + 0.4);
	float seam = min(abs(l - 11.0), l < 11.0 ? 9.0 : crack);
	float w = glow * 3.6;
	COLOR = vec4(0.0);
	if (have > 0.002 && seam < w) {
		float heat = clamp(floor(6.5 + 9.0 * glow * (1.0 - 0.5 * seam / max(w, 0.01)) + 1.5 * sin(t * 21.0 + q.x * 0.3)), 5.0, 15.0);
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
			far = maxf(far, o.length())
			L.append({"i": i, "g": g, "p": (g - Vector2(0, float(all[i][2]) * 39.2 - 4.0)).round(), "far": o.length(), "ph": fmod(i * 0.618, 1.0), "gone": false})
		# (one, and one more, go first and alone, near enough to be seen)
		var one = null
		var two = null
		for q in L:
			# (one here, one there: so that they come from every side all the while, as rivers do; the far ones set out sooner)
			q["t0"] = lerpf(ALL, LAST, clampf(0.72 * q["ph"] + 0.28 * (1.0 - q["far"] / far), 0.0, 1.0))
			q["secs"] = 0.55 + q["far"] / 1150.0
			var h: float = q["g"].y - q["p"].y
			if h > 90.0 and q["far"] > 330.0 and q["far"] < 560.0:
				if q["g"].x < -120.0 and q["g"].y > -80.0 and (one == null or absf(q["far"] - 430.0) < absf(one["far"] - 430.0)):
					one = q
				if q["g"].x > 150.0 and (two == null or absf(q["far"] - 470.0) < absf(two["far"] - 470.0)):
					two = q
		if one != null:
			one["t0"] = FIRST
			one["secs"] = 1.5
			one["big"] = true
		if two != null:
			two["t0"] = SECOND
			two["secs"] = 1.25
			two["big"] = true
		fl = Fires.Kit.many(Vector2.ONE, false, Fires.Kit._tongue, Fires.Kit._turned, L.size() * TRAIL)
		add_child(fl)
		_lamp()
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

	func lamp_back() -> void:
		if is_instance_valid(town_lamp):
			town_lamp.visible = true

	## (cut short: the scene gone before its end)
	func _exit_tree() -> void:
		lamp_back()

	func _process(dt: float) -> void:
		if not is_instance_valid(c):
			return
		var t: float = c.t
		_fly(t, dt)
		_glow(t, dt)
		_was = t

	func _fly(t: float, dt: float) -> void:
		var n := 0
		var mm := fl.multimesh
		var lean := smoothstep(LEAN, LEAN + 1.1, t)
		var seen: Array = []
		# (the walls and the stones they lit go dark from the far roofs inward)
		var out := lerpf(1500.0, 0.0, smoothstep(ALL + 0.2, HOME - 0.1, t))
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
				var v := clampf(u - k * (62.0 if q.has("big") else 40.0) / way.length() * (1.1 - 0.5 * u), 0.0, 1.0)
				if v <= 0.0 or v >= 1.0:
					continue
				v = v * v * (1.6 - 0.6 * v)
				var at := q["p"].lerp(mid, v).lerp(mid.lerp(spout, v), v) as Vector2
				var to: Vector2 = (mid - q["p"]).lerp(spout - mid, v)
				# (it walks: a step, and a step)
				if q.has("big"):
					at.y -= 9.0 * absf(sin(u * 17.0))
				var z := (1 if k == 0 else 2) if not q.has("big") else (0 if k == 0 else 1)
				_lay(mm, n, at, to.angle(), z * 2 + (n + k) % 2, mini(4, k + int(fmod(t * 14.0 + k, 2.0))), [198.0, 134.0, 84.0][z], 1 if v < 0.8 else 0)
				n += 1
				if k == 0:
					seen.append(at)
				if k == 0 and randf() < dt * 9.0:
					D.air.spark(at, to.normalized() * -60.0 + Vector2(randf_range(-30, 30), randf_range(-60, 10)), 0.6, 1, 60.0)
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

	func _glow(t: float, _dt: float) -> void:
		if low == null:
			return
		var g := clampf((t - FIRST - 1.2) / (HOME - FIRST - 1.2), 0.0, 1.0) * 0.62 + 0.38 * smoothstep(HOME, LID, t)
		if t > RISE + 0.1:
			g = 0.0
		seams.material.set_shader_parameter("glow", g)
		seams.material.set_shader_parameter("t", t)
		if t > HOME - 0.6 and t < LID and randf() < _dt * 26.0 * g:
			D.air.spark(home + Vector2(randf_range(-16, 14), -58), Vector2(randf_range(-26, 26), randf_range(-120, -40)), 0.7, 0, -20.0)
		if t > HOME - 0.6 and t < RISE + 0.05:
			D.his_light = 1.0
			D.lights.append(Vector4(P.arena.x + home.x, P.arena.y + home.y + 6.0, 120.0 + 170.0 * g, 0.25 + 1.35 * g + 0.12 * sin(t * 27.0)))
		# (the lid: it lifts and knocks, faster, till the hush: then it is still)
		var k := smoothstep(HOME - 0.3, HUSH, t) if t < HUSH else 0.0
		var hop := floorf(absf(sin(t * 34.0)) * 5.0 * k)
		top.position = low.position - Vector2(-roundf(sin(t * 23.0) * 1.4 * k), 9.0 + hop)
		if hop > 3.0 and _shake < t:
			_shake = t + 0.12
			D._say("click", 1.0)
		if t >= LID:
			top.visible = false
			var u := t - LID
			if t < HAT:
				# (up it goes, turning over and over; and it comes down the size he wears it, out of the fire he comes up in)
				var hand: Vector2 = D.position - P.arena + Vector2(-86.0 * D.side, -452.0)
				var v := u / (HAT - LID)
				var at := (home + Vector2(0, -66)).lerp(hand, v) - Vector2(0, 190.0 * 4.0 * v * (1.0 - v) * 0.55)
				lid.visible = true
				D._place_of(lid, "lid_%d" % (int(u * 22.0) % 8), Vector2.ZERO, 1.0)
				var s := clampf(0.42 + 1.1 * v, 0.42, 1.0)
				lid.scale = Vector2(s, s)
				lid.position = (at + lid.position * s).round()
			elif t < ON:
				var j: Vector2 = D.position - P.arena + D.joint(1)
				D._place_of(lid, "lid_0", j + Vector2(26.0 * D.side, 4.0), D.side)
				lid.scale = Vector2(D.side, 1)
			else:
				lid.visible = false
				D.mat.set_shader_parameter("bare", 0.0)
		if t >= RISE:
			# (every wall at once)
			D.his_light = 1.0
			var b := maxf(0.0, 1.0 - (t - RISE - 0.3) / 1.6) * smoothstep(RISE, RISE + 0.25, t)
			D.lights = [Vector4(P.arena.x + home.x, P.arena.y + home.y, 1250.0, 1.5 * b)]
