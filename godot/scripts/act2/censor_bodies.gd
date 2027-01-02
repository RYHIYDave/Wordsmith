## HE GIVES THEM BODIES (the Censor's own fight, act2/censor_sculptures.gd; `--censorbusts=1`, off): his ink runs down a column, gathers at its foot and stands up, tall and wet, with the
## marble head on its shoulders. One of these is the rules of one of them, on a monster of the floor's own (monsters.gd call_up), whose picture is never shown. Painted by
## src/art/censor_bodies.ts (tools/censor_bodies_bake.ts); the heads are the busts' own (assets/fx/censor_heads.png `up{who}_{way}`).
##   THREE AT A TIME, no more. It comes silently, not fast, its hands before it, from a side of its own (`slot`), and round what stands.
##   WHOM IT REACHES IT HOLDS by the leg for a second, lying (`HOLDS`); and his stroke is on its way to that spot (censor_sculptures.gd `held_at`). It does no harm itself.
##   STRUCK, ONE BLOW: the ink falls together, and the head rolls off it and lies there, whole: he may set it on ink again. WHERE THE DAY LIES, OR A FACE LOOKS, it dries, stands still and crumbles; its head falls with
##   it. So it does too after nine seconds (`LASTS`), if it has not reached him.
##   As he dies they fall where they stand.
extends "res://scripts/act1/act1.gd"

const Busts := preload("res://scripts/act2/censor_busts.gd")
const Mon := preload("res://scripts/monster.gd")
const DIR := "res://assets/fx/"
const PACE := 1.95
const REACH := 1.32
const HOLDS := 1.0
const RISES := 1.15
const FALLS := 0.42
const DRIES := 1.5
const LASTS := 9.0
## (its walk's pictures: how many tiles once round)
const STRIDE := 1.5

const CODE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest, repeat_disable;
uniform float dark = 0.0;
// (dry, 0 to 1: grey, cracked; `gone`: how far it has crumbled, from the shoulders down; `foot`, `high`: where it stands, how high it is)
uniform float dry = 0.0;
uniform float gone = 0.0;
uniform float foot = 0.0;
uniform float high = 76.0;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (n == 0) discard;
	int t = (n - 1) % 9;
	vec3 c = mix(texelFetch(tones, ivec2(n, 0), 0).rgb, texelFetch(tones, ivec2(n, 1), 0).rgb * 1.12 + vec3(0.004, 0.008, 0.02), dark);
	vec2 e = TEXTURE_PIXEL_SIZE;
	// (the enemy's edge, one dot of it, as he has it himself)
	// (a drip or a finger one dot thin stays black, else it is a pink scribble)
	bool l = texture(TEXTURE, UV + e * vec2(-1.0, 0.0)).r < 0.002, r1 = texture(TEXTURE, UV + e * vec2(1.0, 0.0)).r < 0.002, u = texture(TEXTURE, UV + e * vec2(0.0, -1.0)).r < 0.002, d = texture(TEXTURE, UV + e * vec2(0.0, 1.0)).r < 0.002;
	if ((l || r1 || u || d) && !(l && r1) && !(u && d)) c = mix(c, vec3(0.78, 0.24, 0.46), 0.8);
	if (dark > 0.0) {
		// (black on wet slate: a cold broken edge from above, as he has it too)
		bool air = texture(TEXTURE, UV + e * vec2(-1.0, -1.0)).r < 0.002 || texture(TEXTURE, UV + e * vec2(0.0, -1.0)).r < 0.002;
		if (air && fract(sin(dot(floor(at / vec2(5.0, 7.0)), vec2(12.9898, 78.233))) * 43758.5453) > 0.4) c = mix(c, vec3(0.56, 0.68, 0.84), 0.72 * dark);
	}
	if (dry > 0.0) {
		vec2 g = floor(at / vec2(5.0, 4.0));
		float r = fract(sin(dot(g, vec2(39.3, 11.1))) * 4375.85);
		float left = clamp((foot - at.y) / high, 0.0, 1.0);
		if (gone * 1.3 > 1.0 - left + 0.28 * r) discard;
		vec3 ash = vec3(0.32, 0.33, 0.36) * (0.8 + 0.09 * float(t) + 0.22 * r);
		c = mix(c, ash, step(r * 0.8, dry));
		if (dry > 0.5 && r < 0.13) c = vec3(0.08, 0.085, 0.11);
	}
	COLOR = vec4(c, 1.0);
}
"""

static var _told: Dictionary = {}
static var _shader: Shader = null
## (the checks: how many rose, how many held him, how each ended)
static var counted := {}

var boss
var who := 0
var is_now := "rise"
var at_t := 0.0
var walked := 0.0
var slot := 0.0
var from := Vector3.ZERO
var way := Vector2(1, 1)
var _body: Sprite2D
var _head: Sprite2D
var _mat: ShaderMaterial
var _me
var _wet_for := 0.0
var _gone := false


static func told() -> Dictionary:
	if _told.is_empty():
		_told = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + "censor_bodies.json"))
	return _told


static func count(what: String) -> void:
	counted[what] = int(counted.get(what, 0)) + 1


## One of them stands up at `at`, with the head `who_` that was `head_from` (x, y, and how high) a moment ago.
static func raise_one(he, at: Vector2, who_: int, head_from: Vector3, slot_: float):
	var mgr = he.mgr
	var hero = mgr.hero
	var to: Vector2 = hero.world - at
	var kind: String = "inkling"
	var b = mgr.call_up(kind, at, -77, to)
	if b == null:
		return null
	var h = load("res://scripts/act2/censor_bodies.gd").new()
	b.h2 = h
	h.boss = he
	h.who = who_
	h.from = head_from
	h.slot = slot_
	h.way = to.normalized() if to.length() > 0.1 else Vector2(0.7, 0.7)
	h._ready_on(b)
	count("rose")
	return b


func _ready_on(b) -> void:
	_me = b
	b.r = 0.32
	b.max_life = 40.0
	b.life = 40.0
	b.xp = 0
	b.carries = []
	b.set_meta("own_ring", true)
	b.set_meta("no_loot", true)
	if _shader == null:
		_shader = Shader.new()
		_shader.code = CODE
	_body = Sprite2D.new()
	_body.centered = false
	_body.region_enabled = true
	_body.texture = load(DIR + "censor_bodies.png")
	_mat = ShaderMaterial.new()
	_mat.shader = _shader
	_mat.set_shader_parameter("tones", load(DIR + "censor_busts_tones.png"))
	_body.material = _mat
	b.add_child(_body)
	_head = Sprite2D.new()
	_head.centered = false
	_head.region_enabled = true
	_head.texture = load(DIR + "censor_heads.png")
	_head.material = Busts.live.bits_mat if Busts.here() else _mat
	b.add_child(_head)
	_draw(b)


func gait() -> Dictionary:
	return {"pace": PACE, "cycle": 0.1, "setOff": 0.0, "halt": 0.0, "stopAt": 1.0, "slack": 0.3, "trueBack": true}


func acts() -> Array:
	return []


func shown(_m) -> Dictionary:
	return {"hide": true}


func reachable(_m) -> bool:
	return is_now in ["walk", "hold"]


func flash_k(_m) -> float:
	return 0.0


func own_end() -> bool:
	return true


func own_voice(_m, _what := "") -> bool:
	return true


func struck_voice(_m) -> void:
	pass


func badges_off() -> bool:
	return true


## One blow, whatever it is worth, and it is over; what burns or poisons does nothing to stone.
func takes(m, _dmg: float, _skill: int, over_time: bool) -> float:
	if over_time or not reachable(m):
		return 0.0
	return m.life + m.shield + 1.0


func step(m, dt: float, hero) -> void:
	if Busts.here() and Busts.live.m != null and is_instance_valid(Busts.live.m) and Busts.live.m.h2 != null and Busts.live.m.h2.film_dice.is_valid():
		Busts.live.m.h2.film_dice.call()
	at_t += dt
	m._bar = 0.0
	var live: bool = boss != null and is_instance_valid(boss) and not boss.dead
	match is_now:
		"rise":
			if at_t >= RISES:
				_now("walk")
		"walk":
			_walk(m, dt, hero)
			if hero.alive and live and m.world.distance_to(hero.world) < REACH and open_to(hero) and boss.h2.may_hold():
				_now("hold")
				way = (hero.world - m.world).normalized()
				count("held")
				boss.h2.held_at(hero, self)
		"hold":
			if at_t > 0.12 and at_t < HOLDS and hero.alive:
				if m.world.distance_to(hero.world) < REACH + 0.7:
					hero.root_t = maxf(hero.root_t, 0.1)
				else:
					at_t = HOLDS
			if at_t >= HOLDS + 0.25:
				# (it has done what it was made for: it lets go, and is ink)
				_fall(m, false)
				return
	if live and (is_now in ["walk", "hold"] and _dry(m.world) or (is_now == "walk" and at_t > LASTS)):
		_wet_for += dt
		if _wet_for > 0.25:
			_now("dry")
			if boss.h2.has_method("stone"):
				boss.h2.later(maxf(0.0, DRIES - 0.86), boss.h2.stone.bind(boss, "cenb_dry"))
			m.r = 0.0
			count("dried")
	else:
		_wet_for = 0.0
	if is_now == "dry" and at_t > DRIES:
		_drop_head(m, Vector2.ZERO)
		_away(m)
		return
	if not live and is_now in ["rise", "walk", "hold"]:
		_fall(m, false)
		return
	_draw(m)


func _now(next: String) -> void:
	is_now = next
	at_t = 0.0


## Whether the day lies there, or a face looks there.
func _dry(w: Vector2) -> bool:
	if boss.h2.light.lit(w):
		return true
	return preload("res://scripts/act2/censor_fight_marks.gd").day_at(boss.mgr.perils, w)


## Toward the hero, at first toward a place beside him that is its own; round what stands; round the light, if it can.
func _walk(m, dt: float, hero) -> void:
	var to: Vector2 = hero.world
	var d: float = m.world.distance_to(to)
	if d > 2.6:
		to += Vector2.from_angle(slot) * minf(2.2, (d - 2.0) * 0.7)
	if Busts.here():
		to = Busts.live.way_round(m.world, to, 0.34)
	var want: Vector2 = (to - m.world).normalized()
	way = way.rotated(clampf(way.angle_to(want), -3.2 * dt, 3.2 * dt)).normalized()
	# (it gets out of the pool first, slowly)
	var sp: float = PACE * smoothstep(0.0, 0.5, at_t) * m.slow()
	var was: Vector2 = m.world
	slide(m, way * sp * dt, 0.3)
	if m.world.distance_to(was) < sp * dt * 0.3:
		slot += 1.3 * dt
	walked += m.world.distance_to(was)
	m.face = way


## Struck: the marble bursts, the ink falls together. (Dead already: monster.gd _die.)
func died(m) -> void:
	_burst(m, true)


func _fall(m, struck: bool) -> void:
	_burst(m, struck)
	_away(m)


func _burst(m, struck: bool) -> void:
	if _gone:
		return
	_gone = true
	count("struck" if struck else "fell")
	var he: Vector2 = m.mgr.hero.world
	var on: Vector2 = (m.world - he).normalized() if struck else Vector2.ZERO
	var B = Busts.live if Busts.here() else null
	if B != null:
		var h := {"who": who, "at": m.world + way * 0.2, "z": 1.75 if is_now != "hold" else 0.6, "v": on * 4.0, "vz": 1.5}
		if struck:
			# (the head off its shoulders: it falls, rolls a little way, and lies; there where nothing stands in its way, or it would burst on a column)
			h.merge({"vz": 2.4, "v": _clear_way(h["at"], on, 2.0) * randf_range(2.6, 3.4), "bounces": 9, "lasts": true, "drag": 2.1}, true)
			B._splinters(h["at"], float(h["z"]) - 0.2, on, 4)
			B.throw(h)
			B.crown_off(who, h["at"], float(h["z"]) + 0.2, on.rotated(randf_range(-1.2, 1.2)))
			if boss != null and is_instance_valid(boss) and boss.h2 != null:
				boss.h2.stone(boss, "cenb_down")
		else:
			_drop_head(m, on)
	# (what is left of it plays on by itself)
	var f := Falls.new()
	f.k = 0.0
	f.way = side_of(way)
	f.mat = _mat
	f.position = m.position
	f.dark = B.dark if B != null else 0.0
	f.world = m.world
	f.dry = is_now == "dry"
	# (THE LITTLE RED BAR, as over every enemy that is hurt: one blow is all it has, so it is there with the blow and runs out with it. None in a film with nothing on the glass)
	f.bar = struck and Mon.RED_BARS and not preload("res://scripts/bare_film.gd").ON
	m.mgr.stands.add_child(f)
	if boss != null and is_instance_valid(boss) and boss.h2 != null:
		boss.h2.peril(boss, "sculp:puddle", m.world, {"dur": 5.0, "a": 0.62, "no": randi()})
	for s in [_body, _head]:
		if s != null and is_instance_valid(s):
			s.visible = false


## The way nearest to `f` on which nothing stands for `far` tiles.
static func _clear_way(at: Vector2, f: Vector2, far: float) -> Vector2:
	for deg in [0.0, 25.0, -25.0, 50.0, -50.0, 80.0, -80.0, 115.0, -115.0, 150.0, -150.0, 180.0]:
		var q := f.rotated(deg_to_rad(deg))
		if Busts.live.along(at, q, far, 0.34).is_empty():
			return q
	return f


func _drop_head(m, on: Vector2) -> void:
	if not Busts.here():
		return
	Busts.live.crown_off(who, m.world + way * 0.15, 1.9 if is_now != "hold" else 0.8, way.rotated(randf_range(-1.2, 1.2)) * 0.6)
	Busts.live.throw({"who": who, "at": m.world + way * 0.15, "z": 1.7 if is_now != "hold" else 0.6, "v": _clear_way(m.world, on if on != Vector2.ZERO else way, 1.4) * 1.5, "vz": 0.4, "bounces": 9, "lasts": true, "drag": 2.6})
	_head.visible = false


## Gone from the floor without a death of its own (nobody has struck it).
func _away(m) -> void:
	if is_now == "dry":
		count("crumbled")
	m.dead = true
	m.state = "dead"
	# (after everybody's step: taken off in the middle of it, the next in the list was passed over and lost, and stood there frozen till the end of the fight)
	m.mgr.take_off.call_deferred(m)


static func side_of(w: Vector2) -> int:
	return posmod(roundi(rad_to_deg(w.angle()) / 45.0), 8)


static func put(s: Sprite2D, list: String, side: int, i: int) -> Vector2:
	var T := told()
	i = clampi(i, 0, int(T["lists"][list]) - 1)
	var p: Array = T["pics"]["%s_%d_%d" % [list, side, i]]
	s.region_rect = Rect2(p[0], p[1], p[2], p[3])
	s.offset = -Vector2(p[4], p[5])
	return Vector2(p[6], p[7])


## Which side of the head is shown for each of the body's: turned a step toward us, so that there is a face on those shoulders (from the side the veiled one was a white lump of folds).
const LOOKS := [0, 1, 2, 2, 3, 5, 7, 0]


func _draw(m) -> void:
	if _gone or _body == null:
		return
	var side := side_of(way)
	var T := told()
	var neck: Vector2
	match is_now:
		"rise":
			neck = put(_body, "rise", side, int(at_t / RISES * int(T["lists"]["rise"])))
		"hold":
			neck = put(_body, "hold", side, int(clampf(at_t / HOLDS, 0.0, 0.999) * int(T["lists"]["hold"])))
		_:
			neck = put(_body, "walk", side, int(walked / STRIDE * 12.0) % 12)
	_body.position = m._sprite.position
	if not Busts.here():
		return
	var B = Busts.live
	var p: Array = B.pics["up%d_%d" % [who, LOOKS[side]]]
	_head.region_rect = Rect2(p[0], p[1], p[2], p[3])
	_head.offset = -Vector2(p[4], p[5])
	var at: Vector2 = m._sprite.position + neck + Vector2(0, 2)
	if is_now == "rise":
		# (the ink has taken it off its breast, and carries it down, and up again)
		var home: Vector2 = Iso.to_screen(from.x, from.y) - Vector2(0, from.z * 39.2) - m.position
		var k := smoothstep(0.0, 0.42, at_t / RISES)
		at = home.lerp(at, k) - Vector2(0, 10.0 * sin(PI * k))
	_head.position = at.round()
	_head.self_modulate = Color(0.8 if is_now != "dry" else 1.0, 0, 0, 1)
	_mat.set_shader_parameter("dark", B.dark)
	if is_now == "dry":
		_mat.set_shader_parameter("dry", smoothstep(0.0, 0.45, at_t))
		_mat.set_shader_parameter("gone", smoothstep(0.75, DRIES, at_t))
		_mat.set_shader_parameter("foot", m.global_position.y)
		_head.position.y += 60.0 * pow(smoothstep(0.9, DRIES, at_t), 2.0) * 0.0


## What is left as it falls together, and then the pool alone (its mark on the floor: censor_sculpture_marks.gd).
class Falls:
	extends Node2D
	var k := 0.0
	var way := 0
	var mat
	var dark := 0.0
	var world := Vector2.ZERO
	var dry := false
	var bar := false
	var _s: Sprite2D

	func _ready() -> void:
		_s = Sprite2D.new()
		_s.centered = false
		_s.region_enabled = true
		_s.texture = load("res://assets/fx/censor_bodies.png")
		_s.material = mat
		add_child(_s)
		visible = not dry
		z_index = 60 if bar else 0
		_s.z_index = -60 if bar else 0

	func _draw() -> void:
		if not bar:
			return
		draw_set_transform(Vector2(0, -112), 0.0, Vector2(2, 2))
		var w: float = Mon.BAR_WIDE[0]
		draw_rect(Rect2(-w / 2.0 - 1.0, -1.0, w + 2.0, 4.0), Mon.INK)
		draw_rect(Rect2(-w / 2.0, 0.0, w, 2.0), Mon.BL1)
		draw_rect(Rect2(-w / 2.0, 0.0, maxf(0.0, roundf(w * (1.0 - k * 1.9))), 2.0), Mon.BL4)

	func _process(dt: float) -> void:
		if bar:
			queue_redraw()
		k += dt / 0.42
		if k >= 1.0:
			queue_free()
			return
		load("res://scripts/act2/censor_bodies.gd").put(_s, "fall", way, int(k * 9.0))
