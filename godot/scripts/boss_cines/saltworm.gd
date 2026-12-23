## THE WORM OF THE SALT FLAT'S ENTRANCE, for boss_cine.gd: THE REFLECTION THAT WALKS ON. Behind SALT_INTRO, off: `--saltintro=1` (with
## `--saltfight=1`).
##   The hero stops. The reflection does not: it goes on, alone, under the still lake. It stops, and looks back up: at the hero; at us. Then it
##   runs. Something huge and dim comes up under it, the light in its crystals going by; the shut head turns up, and opens, petal by petal,
##   round the small running figure; and shuts. A ring of light goes out over the lake. The hero stands with nothing under the feet.
##   One crack runs from under the hero's soles to the edge of the picture; another; and HE COMES UP THROUGH IT, all his height, over the
##   hero, and opens. His name. The fight goes on out of that very picture: his fall.
## IT TOUCHES NOBODY. No sound but the steps, going on when the hero's have stopped, till the mirror cracks. All through the fight the hero has
## no reflection (salt.gd `alone`); when he is dust it climbs back.
## New pictures: his open hand from over it (src/art/salt_moves.ts `maw`, 2.1 MB), let go of as the fight begins. The reflection is the hero's
## own pictures (salt_twin.gd).
extends RefCounted

static var SALT_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const Twin := preload("res://scripts/salt_twin.gd")
const Ink := preload("res://scripts/salt_ink.gd")
const Worm := preload("res://scripts/salt_worm.gd")

## THE TIMES (seconds): the hero led a few steps along the screen, and stops; it goes on; stops; looks at the hero; at us; runs; the head turns up
## under it, open, shut; the hero alone; the first crack, the second; he breaks through; he is over the hero, open; the fight.
const STOP := 0.85
const HALT := STOP + 1.3
const LOOK := HALT + 0.22
const AT_US := LOOK + 0.62
const RUN := AT_US + 0.6
const UNDER := RUN + 0.75
const OPEN := UNDER + 0.35
const SHUT := OPEN + 0.72
const GONE := SHUT + 0.26
const ALONE := GONE + 0.4
const CRACK := GONE + 1.3
const CRACK2 := CRACK + 0.34
const BREAK := CRACK2 + 0.42
const HUNG := BREAK + Worm.RISEN + Worm.PART
const OVER := HUNG + 0.5

const ENTRANCE := {
	"switch": "SALT_INTRO",
	"no_roar": true, "no_line": true,
	"walk": {"to": "mark", "until": STOP},
	"looks": "looks",
	"cam": "cam",
	"long": OVER,
	"no_ring": true,
	"zoom": 1.0, "ease": 14.0,
	"open": [[0.0, OVER]],
	"flips": 3,
	"beats": [
		{"t": 0.0, "do": "own", "fn": "begun"},
		{"t": STOP, "do": "own", "fn": "parts"},
		{"t": SHUT, "do": "own", "fn": "shuts"},
		{"t": GONE, "do": "own", "fn": "ring"},
		{"t": CRACK, "do": "own", "fn": "crack"},
		{"t": CRACK2, "do": "own", "fn": "crack2"},
		{"t": BREAK - Worm.BULGE, "do": "own", "fn": "comes"},
		{"t": BREAK + 0.75, "do": "name", "as": "The Thirst", "secs": 2.2, "at": 0.832},
	],
}


## The water a clear reflection is seen through: the lake's own for its figures, all but still.
static func twin_water(mirror: String) -> String:
	return mirror.replace("0.26)", "0.07)").replace("vec3(0.86, 0.8, 0.9)", "vec3(1.0, 0.97, 1.02)").replace("px = 1.3 *", "px = 0.9 *").replace("+ 0.9 *", "+ 0.5 *")


static func scene_of(c):
	return c.main.salt.stage if c.main != null and c.main.salt != null and is_instance_valid(c.main.salt.stage) else null


static func begun(c, _b) -> void:
	var S = c.main.salt
	if scene_of(c) != null:
		S.stage.queue_free()
	var sc := Scene.new()
	sc.S = S
	sc.c = c
	S.stage = sc
	S.deep.get_parent().add_child(sc)
	S.deep.get_parent().move_child(sc, S.deep.get_index() + 1)
	sc.begin(c.hero)


static func parts(c, _b) -> void:
	scene_of(c).part()


static func shuts(c, _b) -> void:
	c.m.mgr.sfx.play("mirror_back", -14.0)


static func ring(c, _b) -> void:
	scene_of(c).ring_t = 0.0
	c.m.mgr.sfx.play("singing_stones", -9.0)


static func crack(c, _b) -> void:
	# (his open hand is not seen again: let go of before the fight's pictures come)
	scene_of(c).no_hand()
	scene_of(c).cracks[0]["t"] = 0.0
	c.m.mgr.sfx.play("mirror_crack", 0.0)
	c.hero.kick(2.0)


static func crack2(c, _b) -> void:
	scene_of(c).cracks[1]["t"] = 0.0
	scene_of(c).cracks[2]["t"] = -0.12
	c.m.mgr.sfx.play("mirror_crack", 2.0)
	c.hero.kick(4.0)


## He breaks through, up the screen from the hero, and hangs there till the fight takes him on (salt_worm.gd `wait`).
static func comes(c, _b) -> void:
	var S = c.main.salt
	S.worm.over(c.hero.world, scene_of(c).side)
	S.worm.moves[-1]["wait"] = true
	S.scene_done = c.hero.world
	for g in ["breath", "sway", "over1", "over2", "gate1", "felled1"]:
		Ink.fetch("worm_" + g)


## Where the hero is led: a few steps along the screen, the way the hero was going across it.
static func mark(c) -> Vector2:
	var sc = scene_of(c)
	return sc.mark if sc != null else c.hero.world


static func looks(c) -> Vector2:
	var sc = scene_of(c)
	if sc == null:
		return c.hero.world
	if c.t > BREAK:
		return Worm.off(c.hero.world, 0.5 * sc.side, -0.9)
	return Worm.off(c.hero.world, sc.side, 0.28)


static func _e(a: float, b: float, t: float) -> float:
	return smoothstep(a, b, t)


## THE CAMERA: close on the two; with it as it runs; back as the hand opens; the hero alone, close; then all his height.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c)
	var h: Vector2 = c.hero.position
	if sc == null:
		return {"at": h + Vector2(0, -24), "zoom": 1.0}
	var t: float = c.t
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var s: float = sc.side
	var tw: Vector2 = sc.twin.position if sc.twin != null else h
	var both := (h + tw) / 2.0 + Vector2(0, 2)
	var at := (h + Vector2(24.0 * s, -20)).lerp(both, _e(0.5, STOP + 0.9, t))
	var z := lerpf(1.0, 2.3, _e(0.1, STOP + 0.35, t))
	# (closer to it as it looks up)
	var b := _e(LOOK, AT_US, t)
	at = at.lerp(tw + Vector2(-34.0 * s, 17), b)
	z = lerpf(z, 2.5, b)
	b = _e(RUN, UNDER, t)
	at = at.lerp(tw + Vector2(-26.0 * s, 30), b)
	z = lerpf(z, 1.55, b)
	b = _e(UNDER, OPEN + 0.3, t)
	at = at.lerp(sc.maw_at + Vector2(-14.0 * s, 0), b)
	z = lerpf(z, 1.18, b)
	b = _e(GONE + 0.35, ALONE + 0.65, t)
	at = at.lerp(h + Vector2(0, 6), b)
	z = lerpf(z, 2.3, b)
	b = _e(CRACK, CRACK2 + 0.2, t)
	z = lerpf(z, 1.9, b)
	# (all his height, and the hero under it)
	b = _e(BREAK - 0.1, BREAK + 0.42, t)
	at = at.lerp(h + Vector2(34.0 * s, -205), b)
	z = lerpf(z, 0.81, b)
	b = _e(OVER - 0.35, OVER, t)
	at = at.lerp(h + Vector2(0, -24) + Vector2(26.0 * s, -112), b)
	z = lerpf(z, 1.0, b)
	return {"at": at, "zoom": z * k}


const MAW := """
uniform vec4 fire;
uniform vec4 gems;
uniform float seen = 0.0;
uniform float up = 0.0;
void fragment() {
	vec2 q = floor(wp / 2.0);
	vec2 uv = UV + vec2(floor((1.0 - up) * (1.3 * sin(q.y * 0.5 + now * 2.0) + 0.9 * sin(q.y * 1.2 - now * 3.0)) + 0.5), 0.0) * TEXTURE_PIXEL_SIZE;
	float v = floor(textureLod(TEXTURE, uv, 0.0).r * 255.0 + 0.5);
	if (v < 0.5) discard;
	float away = length(wp - mid);
	if (v >= fire.x && v <= fire.y) v = clamp(v + floor(0.5 + 0.9 * sin(now * 11.0 + q.y * 0.2 + 1.5 * sin(q.x * 0.15 + now * 4.0))), fire.x, fire.y);
	vec3 c = texelFetch(worm_inks, ivec2(int(v), 0), 0).rgb;
	// (under the water: dim, and into the dark the further down he goes; what burns in him is not dimmed, and lights the hand round it)
	vec3 low = mix(vec3(0.13, 0.08, 0.26), c * vec3(0.60, 0.50, 0.80), 0.35 + 0.65 * dot(c, vec3(0.33)));
	float lit = up * (1.0 - smoothstep(60.0, 260.0, away));
	if (v >= fire.x && v <= fire.y) c = mix(low, c, 0.4 + 0.6 * up);
	else if (v >= gems.x && v <= gems.y) c = c * (0.6 + 0.5 * pow(0.5 + 0.5 * sin(away * 0.03 - now * 6.0), 2.0));
	else c = mix(low, c * vec3(1.0, 0.90, 0.94), lit);
	COLOR = vec4(c, seen * (1.0 - smoothstep(210.0, 420.0, away)));
}
"""

class Scene extends Node2D:
	var S
	var c
	var hero
	var twin = null
	var side := 1
	var mark := Vector2.ZERO
	var maw_at := Vector2.ZERO
	var ring_t := -1.0
	var cracks: Array = []
	var _parted := false
	var _maw: Node2D
	var _lid: Node2D
	var _lines: Node2D
	var _mat: ShaderMaterial
	var _j := {}
	var _tex: Texture2D
	var _swam := false
	var _stepped := 0.0

	func begin(h) -> void:
		hero = h
		# (across the screen the way the hero was going; dead up or down it, toward the middle of the flat)
		var go: Vector2 = Iso.to_screen(h.face.x, h.face.y)
		var to_him: Vector2 = Iso.to_screen(c.m.world.x - h.world.x, c.m.world.y - h.world.y)
		side = 1 if (go.x if absf(go.x) > 0.3 * absf(go.y) else to_him.x + 0.01) >= 0.0 else -1
		mark = Worm.off(h.world, 4.4 * side, 0.0)
		# (what he comes up in, read beside the game; the rest of his pictures as he breaks through: `comes`)
		for g in ["rise", "broken", "over1" if side > 0 else "over2"]:
			Ink.fetch("worm_" + g)
		_tex = Ink.sheet("worm_maw")
		_j = JSON.parse_string(FileAccess.get_file_as_string(Ink.DIR + "worm_maw.json"))
		var inks: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(Ink.DIR + "worm_inks.json"))
		_mat = S._made(S.SKY + "uniform sampler2D worm_inks : filter_nearest;\nuniform vec2 mid;\n" + MAW)
		_mat.set_shader_parameter("worm_inks", load(Ink.DIR + "worm_inks.png"))
		_mat.set_shader_parameter("fire", Vector4(inks["fire"][0], inks["fire"][1], 0, 0))
		_mat.set_shader_parameter("gems", Vector4(inks["rose"][0], inks["violet"][1], 0, 0))
		_maw = Node2D.new()
		_maw.material = _mat
		_maw.draw.connect(_draw_maw.bind(_maw, false))
		add_child(_maw)
		twin = Twin.new()
		add_child(twin)
		twin.begin(h)
		twin.visible = false
		# (a breath of the water in it: hardly any, it is to be seen)
		twin.material = S._made(load("res://scripts/boss_cines/saltworm.gd").twin_water(S.MIRROR))
		_lid = Node2D.new()
		_lid.material = _mat
		_lid.draw.connect(_draw_maw.bind(_lid, true))
		add_child(_lid)
		_lines = Node2D.new()
		_lines.draw.connect(_draw_lines)
		add_child(_lines)

	## (the hero has stopped; it has not)
	func part() -> void:
		_parted = true
		S.alone = true
		twin.at = hero.world
		twin.way = Worm.off(Vector2.ZERO, side, 0.0)
		twin.visible = true
		var o: Vector2 = Iso.to_screen(hero.world.x, hero.world.y)
		cracks = [_crack(o, Vector2(side * 1.0, -0.34)), _crack(o, Vector2(-side * 1.0, 0.18)), _crack(o, Vector2(side * 0.35, 0.8))]

	func _crack(from: Vector2, way: Vector2) -> Dictionary:
		var pts := PackedVector2Array([from])
		var arms: Array = []
		var d := way.normalized()
		var p := from
		for i in 90:
			var turn := randf_range(-0.8, 0.8)
			p += Vector2(d.rotated(turn).x, d.rotated(turn).y) * randf_range(5.0, 24.0)
			pts.append(p)
			if i > 1 and randf() < 0.42:
				var a := PackedVector2Array([p])
				var e := d.rotated(randf_range(0.5, 1.1) * (1 if randf() < 0.5 else -1))
				var q := p
				for j in randi_range(2, 5):
					q += e.rotated(randf_range(-0.7, 0.7)) * randf_range(4.0, 17.0) * Vector2(1.0, 0.7)
					a.append(q)
				arms.append([i, a])
		return {"pts": pts, "arms": arms, "t": -9.0}

	func _process(dt: float) -> void:
		if not is_instance_valid(hero):
			return
		var over: bool = not is_instance_valid(c) or c._out
		var t: float = c.t if not over else 99.0
		if _parted and twin != null and t < GONE:
			var go := Worm.off(Vector2.ZERO, side, 0.0)
			var v := 0.0
			if t < HALT:
				v = 2.5
				twin.pace = 17.0
			elif t < RUN:
				twin.pace = 0.0
				# (back at the hero; then out of the picture, at us)
				twin.way = Worm.off(Vector2.ZERO, -side, 0.1) if t < AT_US else Worm.off(Vector2.ZERO, -0.15 * side, 1.0)
				if t < LOOK:
					twin.way = go
			else:
				twin.way = go
				twin.pace = 34.0
				v = 5.0 if t < OPEN else 5.0 * maxf(0.12, 1.0 - (t - OPEN) / 0.4)
			twin.at += go * v * dt
			# (its steps heard, when the hero's have stopped)
			if v > 1.0 and t < OPEN:
				_stepped += dt * v
				if _stepped > 0.95:
					_stepped = 0.0
					S.sfx.play(hero.step_sound(), -13.0)
					S.ring(twin.at, 26.0, 0.0, 0.5)
			twin.clear = 0.96 if t < SHUT + 0.14 else maxf(0.0, 0.96 - (t - SHUT - 0.14) / 0.1)
			if t < OPEN + 0.25:
				maw_at = twin.position + Vector2(0, 30)
			S.calm_at = twin.position + Vector2(0, 24)
		if twin != null:
			twin.step(dt)
			twin.visible = _parted and t < GONE
		S.calm = move_toward(S.calm, 1.0 if _parted and t < CRACK else 0.0, dt * (1.6 if t < CRACK else 3.0))
		# (him, coming up along the way it runs, from behind)
		if t >= AT_US + 0.15 and not _swam:
			_swam = true
			var p: Vector2 = twin.at
			S.deep.from(Worm.off(p, -13.0 * side, 5.5))
			S.deep.swim(Worm.off(p, -3.0 * side, 1.6), Worm.off(p, 4.2 * side, 0.7), UNDER - AT_US + 0.1)
		if t >= UNDER + 0.1:
			S.deep.want = 0.0
		var on := t >= UNDER and t < ALONE + 0.3
		if _tex != null:
			_maw.visible = on
			_lid.visible = on and t >= SHUT + 0.07
		if on and _tex != null:
			# (its middle on his own picture: what is drawn is told in the picture's own dots)
			_mat.set_shader_parameter("mid", Vector2(0, -50))
			_mat.set_shader_parameter("up", _e2(OPEN - 0.1, OPEN + 0.35, t) * (1.0 - _e2(SHUT + 0.16, GONE + 0.3, t)))
			_mat.set_shader_parameter("seen", _e2(UNDER, UNDER + 0.3, t) * (1.0 - _e2(GONE + 0.05, ALONE + 0.25, t)))
			_maw.queue_redraw()
			_lid.queue_redraw()
		if ring_t >= 0.0:
			ring_t += dt
			# (the light he shut on, going out over the lake: salt.gd lit_wave)
			var u := clampf(ring_t / 1.5, 0.0, 1.0)
			S.wave_at = maw_at
			S.wave_r = 150.0 + 1050.0 * (1.0 - pow(1.0 - u, 1.7))
			S.wave_k = smoothstep(0.0, 0.08, ring_t) * pow(1.0 - u, 0.7)
		var left := false
		for q in cracks:
			if q["t"] > -5.0:
				q["t"] += dt
				left = left or q["t"] < 3.2
		_lines.queue_redraw()
		# (over, and the last crack mended: nothing of it is left)
		if over and not left:
			end()

	static func _e2(a: float, b: float, t: float) -> float:
		return smoothstep(a, b, t)

	func no_hand() -> void:
		if _tex == null:
			return
		_maw.queue_free()
		_lid.queue_free()
		_maw = null
		_lid = null
		_tex = null
		S._mats.erase(_mat)
		_mat = null
		Ink.drop("worm_maw")

	func end() -> void:
		no_hand()
		S._mats.erase(twin.material)
		S.calm = 0.0
		S.wave_k = 0.0
		if S.stage == self:
			S.stage = null
		queue_free()

	func _frame(t: float) -> int:
		if t < OPEN:
			return 0
		if t < SHUT:
			return [1, 2, 3, 4, 5][mini(4, int((t - OPEN) / 0.1))]
		return [3, 2, 1, 0][mini(3, int((t - SHUT) / 0.06))]

	func _draw_maw(n: Node2D, lid: bool) -> void:
		var i := _frame(c.t if is_instance_valid(c) else 99.0)
		if lid and i > 3:
			return
		var f: Array = _j["lists"]["maw"][i]
		# (his body trails off behind, the way he came)
		n.draw_set_transform((maw_at + Vector2(0, 50)).round(), 0.0, Vector2(-side, 1))
		var k := 0
		while k < f.size():
			n.draw_texture_rect_region(_tex, Rect2(f[k + 4], f[k + 5], f[k + 2], f[k + 3]), Rect2(f[k], f[k + 1], f[k + 2], f[k + 3]))
			k += 6

	func _draw_lines() -> void:
		for q in cracks:
			if q["t"] < 0.0:
				continue
			var n: int = mini(q["pts"].size(), 2 + int(q["t"] / 0.24 * q["pts"].size()))
			var fade := 1.0 - clampf((q["t"] - 2.0) / 1.2, 0.0, 1.0)
			_line(q["pts"].slice(0, n), 1.0, fade)
			for e in q["arms"]:
				if int(e[0]) < n - 1:
					_line(e[1], 0.6, fade)

	func _line(p: PackedVector2Array, k: float, fade: float) -> void:
		if p.size() < 2:
			return
		# (a split in glass, one line of it: black in it, one lip catching the light; wide under the soles, a hair at its end; slivers sprung
		# out of it)
		var i := 0
		while i < p.size() - 1:
			var run := p.slice(i, mini(p.size(), i + 9))
			var w := k * maxf(1.4, 8.0 - i * 0.12)
			_lines.draw_polyline(run, Color(0.07, 0.03, 0.17, 0.95 * fade), w)
			var lip := PackedVector2Array()
			for q in run:
				lip.append(q - Vector2(0, w * 0.5))
			_lines.draw_polyline(lip, Color(1.0, 0.95, 0.93, fade), maxf(1.2, w * 0.3))
			i += 8
		if k >= 1.0:
			for j in range(2, p.size() - 1, 5):
				var g := fmod(j * 0.618, 1.0)
				var d := (p[j + 1] - p[j]).normalized()
				var n := d.orthogonal() * (1.0 if j % 2 else -1.0) * (5.0 + 9.0 * g)
				_lines.draw_colored_polygon(PackedVector2Array([p[j], p[j] + d * (12.0 + 16.0 * g), p[j] + d * 6.0 + n]), Color(0.80, 0.66, 0.86, 0.75 * fade))
