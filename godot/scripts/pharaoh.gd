## THE PHARAOH, the boss of the pyramid (the desert's fourth floor; behind DESERT with it). He sits in his gold room at the end of
## pyramid_floor.gd, which makes him (_lay_king), asks him where its beam goes (light) and tells him of a blow (struck).
## src/art/pharaoh_fight.ts painted him, tools/godot_pharaoh.ts baked him (assets/pharaoh: one byte a dot and a list of colours);
## HIS BANDS are laid live: pharaoh_band.gd.
## STEP 2: HIS MOVES. `begin(<move>)` plays one: whip, sweep, catch, hurl; turn_mirror and right_mirror; tear (the great moment), then
## slap and laugh; die. Nobody chooses among them yet: the check does (check_pharaoh.gd), and the fight will.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Band := preload("res://scripts/pharaoh_band.gd")
const DIR := "res://assets/pharaoh/"
const ZPX := 39.2
const S := 0.70711
## His bands, at most.
const BANDS := 6
const PINK := Color("#ff4f8a")

var P = null
var at := Vector2.ZERO
var dais := 0.765
var bands: Array = []
## Awake: his room's camera leans to show him and the hero together.
var awake := false
## (what he is doing, how far into it; what is still to come of it: [seconds, what])
var move := ""
var mt := 0.0
var _todo: Array = []
## throne, storm (unwound), dead
var state := "throne"
## HIS MIRROR, on the floor of his own room, where the sun's beam turns up to the disc on his head; `turned`: struck, the beam is off him.
var mirror := Vector2(0.0, 6.2)
var turned := false
const AWAY := Vector2(0.8, -0.6)
var _swing := 1.0
var _beam_to := Vector3.ZERO
var _lit := 1.0
var _glass_up := true

var _meta := {}
var _sheets: Array = []
var _inks: Texture2D
var _mats := {}
var _body: Sprite2D
var _fists: Sprite2D
var _paint: Sprite2D
var _gone: Sprite2D
var _shut: Sprite2D
var _glass: Sprite2D
var _glint
var _ray: Array = []
var _spark: Node2D
var _under: Node2D
var _shader: Shader
var _foot := Vector3.ZERO
var _foot_shade: Node2D
var _clip := "rest"
var _ct := 0.0
var _clip_then := "rest"
var _frame := -1
var _fx: Array = []
var _told := {}
## his dead: {"node", "p", "is", "t", "pic"}
var dead: Array = []
## the hero he has hold of
var held := {}
var _wrap: Node2D
## unwound: the face and the hands
var face := {}
var hands: Array = []
var _lean := Vector2.ZERO
var _clock := 0.0


func lay(floor_of_it) -> void:
	P = floor_of_it
	at = Vector2(P.land["gold"][0], P.land["gold"][1])
	dais = float(P.land["dais"])
	_foot = Vector3(0, 0, dais)
	_meta = JSON.parse_string(FileAccess.get_file_as_string(DIR + "king.json"))
	for n in int(_meta["sheets"]):
		var b := FileAccess.get_file_as_bytes(DIR + "king_%d.bin" % n)
		var w := b.decode_u32(0)
		var h := b.decode_u32(4)
		_sheets.append(ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_L8, b.slice(8).decompress(w * h, FileAccess.COMPRESSION_DEFLATE))))
	_inks = load(DIR + "king_inks.png")
	_under = Node2D.new()
	P.flats.add_child(_under)
	P.stands.add_child(self)
	_paint = P._kings[0]
	_gone = _on_wall("paint_gone", _mat("wall", 0.0, 0.0, 0.93))
	_shut = _on_wall("paint_shut", _mat("wall2", 0.0, 0.0, 0.86))
	_mat("wall").set_shader_parameter("eat", 1.0)
	_mat("wall2").set_shader_parameter("eat", 1.0)
	_foot_shade = shade(46.0)
	_foot_shade.visible = false
	_body = pic("k0", Vector2.ZERO, 0.0)
	_fists = pic("k0", Vector2.ZERO, 0.0)
	_glass = P._put("mirror2", at.x + mirror.x, at.y + mirror.y)
	_glint = P._glare(90.0)
	for i in 7:
		var n := Node2D.new()
		n.material = P._beam_mat
		P.stands.add_child(n)
		_ray.append(n)
	_spark = Node2D.new()
	_spark.material = CanvasItemMaterial.new()
	_spark.material.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	_spark.draw.connect(_draw_spark)
	P.stands.add_child(_spark)
	for i in BANDS:
		var b = Band.new(self, i)
		bands.append(b)
		b.pts = Band.even(rest_of(i))
		b.wide = Vector3(9, 38, 34)
		b.resting = true
		if i > 3:
			b.hide()
		else:
			_fasten(i)
			b.lay()
	_show()
	_turn_glass()


func linen() -> Shader:
	if _shader == null:
		_shader = Shader.new()
		_shader.code = Band.LINEN
	return _shader


func floor_of(n: Node2D) -> void:
	_under.add_child(n)


## A place of his room (tiles from its middle, z up) on the screen.
func seen(p: Vector3) -> Vector2:
	return Iso.to_screen(at.x + p.x, at.y + p.y) - Vector2(0, p.z * ZPX)


func deep(p: Vector3) -> float:
	return at.x + at.y + p.x + p.y


## Forward from his throne, to his left (the picture's right), up: tiles.
static func fl(f: float, l: float, z := 0.02) -> Vector3:
	return Vector3((f + l) * S, (f - l) * S, z)


## How high the ground is there: his throne's steps.
func ground(p: Vector3) -> float:
	var f := (p.x + p.y) * S
	var l := absf(p.x - p.y) * S
	if f > 1.86 or l > 2.5 or f < -3.0:
		return 0.0
	if f < 1.18 and l < 1.7:
		return dais
	return 0.51 if f < 1.52 and l < 2.1 else 0.255


func hero_at() -> Vector3:
	var h: Vector2 = P.hero.world - at
	return Vector3(h.x, h.y, 0.0)


## A place on him now, by its name (right, left: his hands; rcuff, lcuff, back, disc).
func part(what: String) -> Vector3:
	var v: Array = _meta["from"][str(_frame)][what]
	return _foot + fl(float(v[0]) / ZPX, float(v[1]) / ZPX, float(v[2]) / ZPX)


func _mat(k: String, grey := 0.0, burn := 0.0, bare := 1.0) -> ShaderMaterial:
	if not _mats.has(k):
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = INKED
		m.set_shader_parameter("inks", _inks)
		m.set_shader_parameter("grey", grey)
		m.set_shader_parameter("burn", burn)
		m.set_shader_parameter("lit", bare)
		_mats[k] = m
	return _mats[k]


## `eat`: he comes undone, turn by turn of his linen.
const INKED := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D inks : filter_nearest;
uniform float grey = 0.0;
uniform float burn = 0.0;
uniform float lit = 1.0;
uniform float white = 0.0;
uniform float eat = 0.0;
varying vec4 tint;
void vertex() { tint = COLOR; }
void fragment() {
	int i = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (i == 0) discard;
	if (eat > 0.0) {
		vec2 p = UV / TEXTURE_PIXEL_SIZE;
		float t = floor((p.y + 0.35 * p.x) / 6.0);
		float r = fract(sin(t * 91.7) * 437.5);
		if (fract((p.x * 0.6 + r * 60.0) / 60.0) * 0.5 + r * 0.5 < eat * 1.02) discard;
	}
	vec3 c = mix(texelFetch(inks, ivec2(i, 0), 0).rgb, texelFetch(inks, ivec2(i, 1), 0).rgb, grey);
	if (burn > 0.0) {
		float l = dot(c, vec3(0.4, 0.45, 0.15));
		c = mix(vec3(0.98, 0.62, 0.16), vec3(1.0, 0.99, 0.90), smoothstep(0.05, 0.5, l));
	}
	COLOR = vec4(mix(c * lit, vec3(1.0, 0.98, 0.9), white) * tint.rgb, tint.a);
}
"""


## One of his pictures, among the figures at the depth `d` (its x + y), its own point at `p` on the screen.
func pic(name: String, p: Vector2, d: float, mat := "own") -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.region_enabled = true
	s.material = _mat(mat)
	P.stands.add_child(s)
	turn_to(s, name, p, d)
	return s


func turn_to(s: Sprite2D, name: String, p: Vector2, d: float) -> void:
	var r: Array = _meta["pics"][name]
	s.texture = _sheets[int(r[0])]
	s.region_rect = Rect2(r[1], r[2], r[3], r[4])
	s.position = Vector2(0, d * Iso.HH)
	s.offset = p.round() + Vector2(r[5], r[6]) - s.position


func _on_wall(name: String, m: ShaderMaterial) -> Sprite2D:
	var s := Sprite2D.new()
	var r: Array = _meta["pics"][name]
	s.texture = _sheets[int(r[0])]
	s.centered = false
	s.region_enabled = true
	s.region_rect = Rect2(r[1], r[2], r[3], r[4])
	s.position = _paint.position
	s.material = m
	_paint.get_parent().add_child(s)
	return s


## A soft dark place on the floor.
func shade(wide: float) -> Node2D:
	var n := Node2D.new()
	n.draw.connect(func() -> void:
		n.draw_circle(Vector2.ZERO, wide, Color(0.03, 0.015, 0.09, 0.24))
		n.draw_circle(Vector2.ZERO, wide * 0.72, Color(0.03, 0.015, 0.09, 0.28)))
	n.scale = Vector2(1, 0.5)
	floor_of(n)
	return n


func say(name: String, db := 0.0) -> void:
	P.main.sfx.play(name, db)


# --- THE LIGHT ---

## WHERE THE BEAM GOES from the door (pyramid_floor.gd _trace, the door open): to his mirror, and from it wherever he has it (`_aim`).
func light(segs: Array, from: Vector3) -> void:
	if state == "throne" or _glass_up:
		segs.append([from, Vector3(at.x + mirror.x, at.y + mirror.y, from.z), true])
	_aim(0.0)
	segs.append([Vector3(at.x + mirror.x, at.y + mirror.y, from.z), Vector3(at.x + _beam_to.x, at.y + _beam_to.y, _beam_to.z), true, "his"])
	if not _glass_up:
		segs[-1][0] = from


func _aim(dt: float) -> void:
	_swing = minf(1.0, _swing + dt / 0.42)
	var to: Vector3
	if not _glass_up:
		to = Vector3(-2.4, -2.4, 4.2) if state != "dead" else Vector3(face["p"].x, face["p"].y, 0.2)
		_beam_to = _beam_to.lerp(to, minf(1.0, dt * 2.6)) if dt > 0.0 else to
		return
	var k := 1.0 - pow(1.0 - _swing, 3.0)
	if not turned:
		k = 1.0 - k
	if k <= 0.0:
		_beam_to = part("disc") + Vector3(0.06, 0.06, 0.0)
		return
	# (off his crown, down on the floor, and round over it to the foot of the wall)
	var way := Vector2(0.05, -1.0).normalized()
	way = way.rotated(way.angle_to(AWAY) * k)
	var e := mirror + way * lerpf(4.0, 10.6, k)
	_beam_to = Vector3(e.x, e.y, 0.05)


func _turn_glass() -> void:
	var way := Vector2(_beam_to.x, _beam_to.y) - mirror
	P._swap(_glass, "mirror%d" % P._facing({"way": way.normalized(), "back": Vector2(0, 1)}), at.x + mirror.x, at.y + mirror.y)
	P._glare_at(_glint, seen(Vector3(mirror.x, mirror.y, 1.6)), deep(Vector3(mirror.x, mirror.y, 0)) + 0.6)


func _shine(dt: float) -> void:
	_aim(dt)
	var on: bool = P._door_open
	_glint.visible = on and _glass_up
	_glass.visible = _glass_up
	var S0: Array = P._segs
	if on and not S0.is_empty() and S0[-1].size() > 3:
		S0[-1][1] = Vector3(at.x + _beam_to.x, at.y + _beam_to.y, _beam_to.z)
		var a3: Vector3 = S0[-1][0]
		var a := Iso.to_screen(a3.x, a3.y) - Vector2(0, a3.z * ZPX)
		var b := seen(_beam_to)
		var side := (b - a).normalized().orthogonal() * 12.0
		var long := a.distance_to(b)
		for i in _ray.size():
			var k0 := float(i) / _ray.size()
			var k1 := float(i + 1) / _ray.size()
			var n: Node2D = _ray[i]
			n.visible = true
			n.position = Vector2(0, lerpf(a3.x + a3.y, deep(_beam_to), (k0 + k1) / 2.0) * Iso.HH)
			var p0 := a.lerp(b, k0) - n.position
			var p1 := a.lerp(b, k1) - n.position
			Band._strip(n, PackedVector2Array([p0 - side, p0 + side, p1 - side, p1 + side]), PackedVector2Array([Vector2(k0 * long, -1), Vector2(k0 * long, 1), Vector2(k1 * long, -1), Vector2(k1 * long, 1)]), PackedColorArray([Color.WHITE, Color.WHITE, Color.WHITE, Color.WHITE]))
	else:
		for n in _ray:
			n.visible = false
	_spark.visible = on
	_spark.position = Vector2(0, (deep(_beam_to) + 0.6) * Iso.HH)
	_spark.queue_redraw()
	if _swing < 1.0:
		_turn_glass()


## Where the beam strikes: a few broken dots of light, thrown up and away from it; never down over his face.
func _draw_spark() -> void:
	var o := seen(_beam_to) - _spark.position
	var up := state == "throne" and not turned
	var beat := int(_clock * 12.0)
	for i in 44:
		var a := fmod(i * 2.39996, TAU)
		if up:
			a = -PI * (0.08 + 0.84 * fmod(i * 0.618, 1.0))
		var r := 5.0 + 27.0 * fmod(i * 0.37 + 0.11 * float((beat + i) % 5), 1.0)
		var q := (o + Vector2.from_angle(a) * r).snapped(Vector2(2, 2))
		var s := 2.0 if (i + beat) % 3 else 4.0
		_spark.draw_rect(Rect2(q, Vector2(s, s)), Color(1.0, 0.86, 0.5, 0.75 * (1.0 - r / 36.0)))


# --- HIS BANDS AT REST ---

## Where band `i` lies when he does nothing: from his cuffs and his back in loose, flat folds down the steps.
func rest_of(i: int) -> Array:
	var m := -1.0 if i % 2 == 0 else 1.0
	var b := _frame if _frame >= 0 else int(_meta["clips"]["rest"][0][1])
	var v: Array = _meta["from"][str(b)]["back" if i > 1 else ("rcuff" if m < 0 else "lcuff")]
	var root := Vector3(0, 0, dais) + fl(float(v[0]) / ZPX, float(v[1]) / ZPX, float(v[2]) / ZPX)
	if i < 2:
		return [root, fl(0.75, 0.86 * m, 1.15), fl(1.0, 1.0 * m, 0.80), fl(1.12, 1.5 * m, 0.79), fl(1.4, 1.3 * m, 0.53), fl(1.65, 0.75 * m, 0.4), fl(2.0, 1.1 * m, 0.1), fl(2.25, 1.9 * m), fl(2.6, 1.5 * m), fl(2.95, 0.8 * m), fl(3.35, 1.3 * m), fl(3.7, 2.2 * m), fl(4.15, 2.0 * m)]
	if i < 4:
		return [root, fl(-0.35, 0.62 * m, 1.7), fl(-0.2, 1.05 * m, 0.80), fl(0.35, 1.5 * m, 0.79), fl(0.55, 1.95 * m, 0.53), fl(0.95, 1.7 * m, 0.53), fl(1.3, 2.3 * m, 0.27), fl(1.6, 2.9 * m, 0.1), fl(1.5, 3.7 * m), fl(2.05, 3.1 * m), fl(2.45, 3.3 * m), fl(2.4, 4.2 * m), fl(2.95, 4.5 * m)]
	return [root, fl(-0.4, 0.5 * m, 2.0), fl(-0.5, 1.0 * m, 1.0), fl(-0.7, 1.6 * m, 0.8)]


func _fasten(i: int) -> void:
	bands[i].hold_to(part.bind("back" if i > 1 else ("rcuff" if i == 0 else "lcuff")))


func _to_rest(i: int, secs := 1.1) -> void:
	_fasten(i)
	bands[i].grips = []
	bands[i].wear({"wide": Vector3(9, 38, 34), "turn": 0.15, "turns": 0.1, "by": 1.0, "tight": 0.0, "lit": 0.15}, secs)
	bands[i].go([[secs, rest_of(i)]], 0.35)
	bands[i].resting = true


# --- HIS BODY'S PICTURES ---

func play(clip: String, then := "rest") -> void:
	_clip = clip
	_clip_then = then
	_ct = 0.0


func _show() -> void:
	var L: Array = _meta["clips"][_clip]
	var end: float = L[-1][0]
	if _ct >= end:
		if _clip == _clip_then or _clip_then == "":
			_ct = fmod(_ct, end) if _clip == _clip_then else end
		else:
			_clip = _clip_then
			_ct -= end
			L = _meta["clips"][_clip]
	var k := 0
	while k < L.size() - 1 and float(L[k + 1][0]) <= _ct + 0.0001:
		k += 1
	_frame = int(L[k][1])
	_body.visible = state == "throne"
	_fists.visible = false
	if not _body.visible:
		return
	var d := deep(_foot) - (0.2 if _foot.z > 0.3 else 0.0)
	turn_to(_body, "k%d" % _frame, seen(_foot), d)
	if _meta["pics"].has("f%d" % _frame) and (not held.is_empty() or _clip in ["whip", "cast"]):
		_fists.visible = true
		_fists.material = _body.material
		turn_to(_fists, "f%d" % _frame, seen(_foot), deep(_foot) + 4.0)


# --- WHAT HE DOES ---

func _then(t: float, f: Callable) -> void:
	_todo.append([t, f])


func begin(what: String) -> void:
	move = what
	mt = 0.0
	_todo = []
	call("_do_" + what)


func busy() -> bool:
	return not _todo.is_empty()


## The hero struck by one of his, at `p`: harm, and which way it throws him.
func _hits(harm: float, way: Vector2, far: float) -> void:
	var h = P.hero
	_told["hits"] = int(_told.get("hits", 0)) + 1
	h.hurt(harm)
	if way != Vector2.ZERO:
		h.knock(way.normalized(), far)
	h.shake()
	burst(hero_at() + Vector3(0, 0, 0.8), 10, "#fff0b0", 150.0)


## THE WHIP. His hand goes back first and the band runs out behind him along the wall: a full second. Then all of him after it.
func _do_whip() -> void:
	play("whip")
	say("gust", -4.0)
	var b = bands[1]
	b.hold_to(part.bind("left"))
	b.grips = []
	b.ripple_k = 0.5
	var h := hero_at()
	var o := Vector2(1.6, 0.4)
	var way := (Vector2(h.x, h.y) - o).normalized()
	var far := 9.4
	while far > 3.0 and ((o + way * far).x > 8.8 or (o + way * far).y > 8.8):
		far -= 0.1
	var e := o + way * far
	var E := Vector3(e.x, e.y, 0.03)
	var hand := _foot + fl(0.9, 1.3, 1.9)
	b.wear({"wide": Vector3(20, 40, 30), "turn": 0.2, "turns": 0.5, "tight": 0.1, "lit": 0.3}, 0.3)
	b.go([
		[0.38, [hand, fl(1.4, 2.2, 3.4), fl(2.4, 3.4, 3.9), fl(3.6, 3.7, 2.6), fl(4.4, 3.2, 1.1)], "out"],
		[0.95, [hand + Vector3(0, 0, 0.8), Vector3(1.4, -2.6, 4.5), Vector3(3.4, -4.9, 4.3), Vector3(6.0, -5.6, 3.6), Vector3(8.6, -5.6, 2.9)], "io"],
		[1.10, [hand, Vector3(1.9, -0.6, 4.6), Vector3(3.6, -1.6, 5.8), Vector3(5.8, -2.6, 5.9), Vector3(8.0, -3.2, 4.8)], "in"],
		[1.17, [hand + Vector3(0.3, 0.1, -0.2), _on(o, way, far * 0.25, 2.3), _on(o, way, far * 0.5, 1.9), _on(o, way, far * 0.75, 1.0), _on(o, way, far * 0.9, 0.35), E], "in"],
		[1.5, [hand + Vector3(0.3, 0.1, -0.4), _on(o, way, far * 0.2, 0.9), _on(o, way, far * 0.4, 0.1), _on(o, way, far * 0.6, 0.02), _on(o, way, far * 0.8, 0.02), E], "io"],
		[1.7, [hand + Vector3(0.3, 0.1, -0.4), _on(o, way, far * 0.2, 0.7), _on(o, way, far * 0.4, 0.02), _on(o, way, far * 0.6, 0.02), _on(o, way, far * 0.8, 0.02), E], "io"],
	], 0.07)
	# (told: the line it will take)
	_warn(1.26, func(n: Node2D, t: float) -> void:
		var s := way.orthogonal() * 0.55
		var k := minf(1.0, t / 0.35)
		var q := [o + way * 1.4 - s, o + way * lerpf(1.4, far, k) - s, o + way * lerpf(1.4, far, k) + s, o + way * 1.4 + s]
		_lane(n, q, 0.10 + 0.16 * t))
	_then(0.75, func() -> void: say("lunge_charge", -8.0))
	_then(1.08, func() -> void:
		say("whirl", -2.0)
		say("lunge", -2.0)
		b.wear({"turns": 0.12, "tight": 0.6, "lit": 0.4}, 0.1))
	_then(1.27, func() -> void:
		b.ripple = 0.0
		_broken(E, way, 2.7)
		say("chain_snap", 0.0)
		say("slab_quake", -5.0)
		P.hero.kick(5.0)
		var q := Geometry2D.get_closest_point_to_segment(Vector2(hero_at().x, hero_at().y), o, e)
		if q.distance_to(Vector2(hero_at().x, hero_at().y)) < 0.75:
			_hits(14.0, way.orthogonal() * (1.0 if way.orthogonal().dot(Vector2(hero_at().x, hero_at().y) - q) >= 0.0 else -1.0) + way * 0.6, 1.5))
	_then(1.75, _to_rest.bind(1, 1.2))
	_then(2.9, func() -> void: pass)


static func _on(o: Vector2, way: Vector2, r: float, z: float) -> Vector3:
	return Vector3(o.x + way.x * r, o.y + way.y * r, z)


## TWO AT ONCE, swept in over the floor from both sides; between them, where they stop, a gap.
func _do_sweep() -> void:
	play("sweep")
	say("gust", -3.0)
	var h := hero_at()
	var mid := clampf(rad_to_deg(atan2((h.x - h.y) * S, (h.x + h.y) * S)) + (26.0 if h.x < h.y else -26.0), -24.0, 24.0)
	var half := 15.0
	var hit := [false]
	for i in 2:
		var m := -1.0 if i == 0 else 1.0
		var b = bands[i]
		b.hold_to(part.bind("right" if i == 0 else "left"))
		b.wear({"wide": Vector3(18, 38, 34), "turn": 0.1, "turns": 0.5 if i == 0 else 0.3, "tight": 0.2, "lit": 0.3}, 0.4)
		var a_of := func(t: float, k: float) -> float:
			return lerpf(82.0 * m, mid + half * m, Band.eased((t - 1.02 - 0.12 * k) / 0.42, "io"))
		b.follow(func(t: float) -> Array:
			var out: Array[Vector3] = []
			var up := 1.0 - smoothstep(0.75, 1.02, t)
			for j in Band.HOLD:
				var k := float(j) / (Band.HOLD - 1)
				var a := deg_to_rad(a_of.call(t, k))
				var r := lerpf(1.0, 8.6, k)
				var z := lerpf(2.1, 0.42, smoothstep(0.0, 0.3, k)) + up * (2.6 * sin(k * PI * 0.8) + 0.4 * sin(t * 6.0 + k * 5.0)) + 0.2 * sin(k * 9.0 - t * 14.0) * k
				var p := fl(cos(a) * r, sin(a) * r, maxf(0.05, z))
				p.x = minf(p.x, 9.0)
				p.y = minf(p.y, 9.0)
				out.append(Vector3(maxf(p.x, -5.9), maxf(p.y, -5.9), p.z))
			return out, 0.6)
		_then(1.05, func() -> void: pass)
		for q in 9:
			var t := 1.06 + q * 0.06
			_then(t, func() -> void:
				var w := hero_at()
				var a := rad_to_deg(atan2((w.x - w.y) * S, (w.x + w.y) * S))
				var now: float = a_of.call(t, 0.6)
				var before: float = a_of.call(t - 0.06, 0.6)
				burst(fl(cos(deg_to_rad(now)) * 7.0, sin(deg_to_rad(now)) * 7.0, 0.2), 3, "#d8c48e", 60.0)
				if not hit[0] and absf(now - before) > 0.2 and (a - now) * m >= -2.0 and (a - before) * m <= 2.0 and Vector2(w.x, w.y).length() < 8.6:
					hit[0] = true
					_hits(12.0, Vector2(fl(0, -m).x, fl(0, -m).y), 2.0))
	_warn(1.45, func(n: Node2D, t: float) -> void:
		for m in [-1.0, 1.0]:
			var q := [Vector2.ZERO]
			var a0 := deg_to_rad(mid + half * m)
			for j in 9:
				var a := lerpf(a0, deg_to_rad(82.0 * m), j / 8.0 * minf(1.0, t / 0.4))
				var p := fl(cos(a) * 8.4, sin(a) * 8.4)
				q.append(Vector2(clampf(p.x, -6.0, 9.0), clampf(p.y, -6.0, 9.0)))
			q[0] = Vector2(fl(cos(a0) * 2.4, sin(a0) * 2.4).x, fl(cos(a0) * 2.4, sin(a0) * 2.4).y)
			_lane(n, q, 0.08 + 0.12 * t))
	_then(1.02, func() -> void:
		say("whirl", 0.0)
		say("wave", -4.0))
	_then(1.55, func() -> void:
		say("slam", -3.0)
		P.hero.kick(3.0)
		for m in [-1.0, 1.0]:
			var a := deg_to_rad(mid + half * m)
			for r in [4.0, 6.0, 8.0]:
				burst(fl(cos(a) * r, sin(a) * r, 0.1), 6, "#d8c48e", 90.0))
	_then(1.95, func() -> void:
		_to_rest(0, 1.1)
		_to_rest(1, 1.1))
	_then(3.1, func() -> void: pass)


## IT TAKES HOLD: thrown at him; round him it goes, a turn at a time; then he is hauled in to the throne. Every blow tears a turn off.
func _do_catch() -> void:
	play("cast", "")
	say("gust", -5.0)
	var b = bands[1]
	b.hold_to(part.bind("left"))
	b.wear({"wide": Vector3(16, 32, 24), "turn": 0.1, "turns": 0.5, "tight": 0.2, "lit": 0.3}, 0.3)
	var h := hero_at()
	var L := fl(1.5, 1.1, 2.0)
	b.go([
		[0.42, [L, fl(1.2, 2.6, 1.4), fl(0.8, 4.0, 0.7), fl(1.6, 5.4, 0.9), fl(2.8, 5.9, 1.6)], "io"],
		[0.72, [L, fl(0.8, 2.6, 1.9), fl(0.4, 4.2, 1.6), fl(0.9, 5.7, 2.2), fl(2.0, 6.4, 3.0)], "io"],
		[0.9, [L, L.lerp(h, 0.35) + Vector3(0, 0, 0.9), L.lerp(h, 0.7) + Vector3(0, 0, 1.0), h + Vector3(0.1, 0.1, 1.0)], "in"],
		[1.02, [L, L.lerp(h, 0.35) + Vector3(0, 0, 0.7), L.lerp(h, 0.7) + Vector3(0, 0, 0.7), h + Vector3(-0.2, -0.2, 1.1)], "io"],
	], 0.04)
	_warn(0.95, func(n: Node2D, t: float) -> void:
		n.draw_set_transform(seen(h), 0.0, Vector2(1, 0.5))
		n.draw_circle(Vector2.ZERO, 38.0, Color(PINK, 0.12 + 0.12 * t))
		n.draw_arc(Vector2.ZERO, 38.0, 0, TAU, 40, PINK, 3.0)
		n.draw_arc(Vector2.ZERO, lerpf(80.0, 38.0, minf(1.0, t / 0.9)), 0, TAU, 40, Color(PINK, 0.6), 2.0))
	_then(0.76, func() -> void: say("whirl", -3.0))
	_then(0.96, func() -> void:
		if hero_at().distance_to(h) < 0.95:
			_seize()
		else:
			say("swing", -4.0)
			_to_rest(1, 1.2)
			play("rest")
			_todo = [])


func _seize() -> void:
	say("hook", 0.0)
	held = {"turns": 0, "t": 0.0, "pull": 0.0, "from": hero_at(), "to": hero_at(), "trail": [], "wait": 0.0, "tilt": 0.0, "jerk": 0.0}
	_wrap = Node2D.new()
	P.stands.add_child(_wrap)
	for i in 5:
		var r: Array = _meta["pics"]["wrap%d" % i]
		var s := Sprite2D.new()
		s.texture = _sheets[int(r[0])]
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(r[1], r[2], r[3], r[4])
		s.offset = Vector2(r[5], r[6])
		s.material = _mat("own")
		s.visible = false
		_wrap.add_child(s)
	var b = bands[1]
	b.weight = false
	b.wear({"wide": Vector3(20, 24, 18), "turn": 0.0, "turns": 0.0, "tight": 1.0, "lit": 0.35}, 0.3)
	b.follow(func(t: float) -> Array:
		var a: Vector3 = part("left")
		var e: Vector3 = hero_at() + Vector3(-0.16, -0.16, 1.02)
		var out: Array[Vector3] = []
		# (slack between two pulls, a rope in one)
		var sag: float = 0.55 * (1.0 - clampf(held.get("jerk", 0.0) * 1.6, 0.0, 1.0)) + 0.05
		for j in Band.HOLD:
			var k := float(j) / (Band.HOLD - 1)
			out.append(a.lerp(e, k) - Vector3(0, 0, sag * sin(k * PI) + 0.03 * sin(t * 40.0 + k * 20.0) * held.get("jerk", 0.0)))
		return out, 0.12)
	var f := _fx_new(99.0, func(n: Node2D, _t: float) -> void:
		# (what his heels plough up: two furrows, broken tile at their lips)
		var T: Array = held.get("trail", n.get_meta("trail", []))
		n.set_meta("trail", T)
		for s in [-0.15, 0.15]:
			if T.size() < 2:
				break
			var l := PackedVector2Array()
			for q in T.size():
				l.append(seen(T[q] + fl(0, s) + Vector3(0, 0, -0.02)) - n.position)
			n.draw_polyline(l, Color("#d8c48e", 0.6), 7.0)
			n.draw_polyline(l, Color("#0c0818"), 3.0)
			for q in range(0, T.size(), 2):
				var o := l[q] + Vector2(4.0 * sin(q * 2.3), 3.0 * cos(q * 1.7) - 2.0)
				n.draw_colored_polygon(PackedVector2Array([o + Vector2(-4, 1), o + Vector2(0, -3), o + Vector2(4, 0), o + Vector2(1, 3)]), [Color("#3a4490"), Color("#dc9a34"), Color("#5a64b0")][q % 3]), true)
	f["trail"] = true


func _hold_on(dt: float) -> void:
	var h = P.hero
	held["t"] += dt
	held["wait"] = maxf(0.0, held["wait"] - dt)
	held["jerk"] = maxf(0.0, held["jerk"] - dt * 1.7)
	h.root_t = maxf(h.root_t, 0.1)
	var T: float = held["t"]
	# (wound on, one after the other, a jerk each)
	if T < 0.85 and held["turns"] < mini(5, 1 + int(T / 0.16)) and not held.has("wound"):
		_wrap.get_child(held["turns"]).visible = true
		held["turns"] += 1
		held["jerk"] = 0.8
		held["tilt"] += 0.05
		say("jab", -7.0)
		h.kick(1.0)
		if held["turns"] == 5:
			held["wound"] = true
			play("heave", "heave")
			held["pull"] = 0.0
			_ct = 0.0
	if held.has("wound") and _clip == "heave":
		if held["pull"] > _ct:
			held["pulled"] = false
		held["pull"] = _ct
		if _ct > 0.06 and not held.get("pulled", false):
			held["pulled"] = true
			held["jerk"] = 1.0
			held["from"] = hero_at()
			var way := Vector2(hero_at().x - 1.2, hero_at().y - 1.2)
			held["to"] = hero_at() - Vector3(way.x, way.y, 0).normalized() * minf(1.15, maxf(0.0, way.length() - 1.6))
			held["go"] = 0.0
			say("colossus_tentacle_drag", -3.0)
			h.kick(2.0)
	if held.has("go") and held["go"] < 1.0:
		held["go"] = minf(1.0, held["go"] + dt / 0.36)
		var p: Vector3 = held["from"].lerp(held["to"], Band.eased(held["go"], "out"))
		h.world = at + Vector2(p.x, p.y)
		h.home = h.world
		held["trail"].append(Vector3(p.x, p.y, 0.02))
		burst(p, 2, "#d8c48e", 70.0)
	h.face = Vector2(-1, -1).normalized()
	# (laid back against it)
	var to: float = (0.30 + 0.16 * held["jerk"]) * (1.0 if held.has("wound") else 0.5)
	held["tilt"] = lerpf(held["tilt"], to, minf(1.0, dt * 14.0))
	h._sprite.rotation = held["tilt"]
	_wrap.position = seen(hero_at()) + Vector2(0, 1)
	_wrap.rotation = held["tilt"]


## A blow of the hero's while he is held: the topmost turn torn off him.
func _tear_off() -> void:
	if held["wait"] > 0.0 or not held.has("wound"):
		return
	held["wait"] = 0.3
	held["turns"] -= 1
	_wrap.get_child(held["turns"]).visible = false
	say("page_turn", 2.0)
	say("jab", -4.0)
	P.hero.kick(1.6)
	scraps(hero_at() + Vector3(0, 0, 0.75), 9, 170.0)
	if held["turns"] <= 0:
		_let_go()


func _let_go() -> void:
	P.hero._sprite.rotation = 0.0
	for f in _fx:
		if f.has("trail"):
			f["node"].set_meta("trail", held["trail"])
			f["life"] = f["t"] + 5.0
	held = {}
	_wrap.queue_free()
	_wrap = null
	say("hit", -2.0)
	say("palimpsest_hurt", -4.0)
	play("freed")
	var b = bands[1]
	b.weight = true
	b.wear({"wide": Vector3(18, 32, 28), "turns": 0.6, "tight": 0.0}, 0.2)
	b.go([[0.22, [part("left"), fl(1.6, 1.6, 3.4), fl(2.2, 2.6, 4.4), fl(3.6, 3.0, 3.8), fl(4.6, 2.4, 2.4)], "out"], [0.6, [part("left"), fl(1.4, 2.0, 2.9), fl(2.2, 3.0, 2.4), fl(3.4, 3.3, 1.0), fl(4.4, 2.8, 0.1)], "in"]], 0.1)
	_todo = []
	_then(mt + 0.75, _to_rest.bind(1, 1.1))
	_then(mt + 1.9, func() -> void: pass)


## ONE OF HIS DEAD THROWN: a band takes him by the feet, lifts him over the king's head, and lets go.
func _do_hurl() -> void:
	var who := {}
	for d in dead:
		if d["is"] == "lain" and (who.is_empty() or d["p"].distance_to(fl(3.5, -3.5)) < who["p"].distance_to(fl(3.5, -3.5))):
			who = d
	play("hurl")
	var b = bands[0]
	b.hold_to(part.bind("right"))
	b.wear({"wide": Vector3(16, 32, 24), "turn": 0.1, "turns": 0.45, "tight": 0.2, "lit": 0.25}, 0.3)
	b.weight = false
	var to := hero_at()
	var from: Vector3 = who["p"] if not who.is_empty() else fl(3.5, -3.5)
	var R := fl(0.6, -1.0, 3.6)
	b.go([
		[0.42, [R, fl(1.4, -1.8, 3.4), from.lerp(R, 0.3) + Vector3(0, 0, 1.6), from + Vector3(0, 0, 0.25)], "io"],
		[0.95, [R, fl(0.8, -1.6, 4.6), fl(0.2, -1.6, 5.4), fl(-0.4, -0.6, 5.9)], "io"],
		[1.07, [R, fl(0.6, -1.4, 4.7), fl(-0.2, -1.2, 5.4), fl(-1.0, -0.4, 5.6)], "io"],
		[1.2, [R, fl(1.6, -1.3, 3.8), fl(2.8, -0.9, 3.8), fl(3.9, -0.4, 3.3)], "in"],
		[1.5, [R, fl(1.8, -1.4, 2.4), fl(3.0, -1.2, 1.2), fl(4.0, -0.9, 0.2)], "out"],
	], 0.06)
	say("colossus_grip", -5.0)
	_warn(1.72, func(n: Node2D, t: float) -> void:
		if t < 0.5:
			return
		n.draw_set_transform(seen(to), 0.0, Vector2(1, 0.5))
		n.draw_circle(Vector2.ZERO, 50.0, Color(PINK, 0.05 + 0.12 * t))
		n.draw_arc(Vector2.ZERO, 50.0, 0, TAU, 40, PINK, 3.0))
	_then(0.47, func() -> void:
		if not who.is_empty():
			who["is"] = "taken"
		say("bones_aggro", -4.0))
	_then(1.1, func() -> void:
		say("whirl", -2.0)
		say("lunge", -4.0))
	_then(1.24, func() -> void:
		if who.is_empty():
			return
		who["is"] = "thrown"
		who["t"] = 0.0
		who["from"] = who["p"]
		who["to"] = to)
	_then(1.72, func() -> void:
		say("break_bone", 0.0)
		say("slam", -4.0)
		P.hero.kick(3.5)
		scraps(to + Vector3(0, 0, 0.3), 14, 150.0)
		for q in 3:
			burst(to, 8, "#d8c48e", 100.0)
		if hero_at().distance_to(to) < 0.95:
			_hits(12.0, Vector2(1, 1), 1.2))
	_then(1.8, func() -> void:
		b.weight = true
		_to_rest(0, 1.1))
	_then(2.9, func() -> void: pass)


## THE LAST MIRROR struck: the light swings off him and over the floor; his gold goes grey, his bands drop.
func turn_mirror() -> void:
	if turned or state != "throne" or not _glass_up:
		return
	if not held.is_empty():
		_let_go()
	turned = true
	_swing = 0.0
	move = "sag"
	mt = 0.0
	_todo = []
	say("mirror_swing", 0.0)
	say("bell_ring", -10.0)
	P.hero.kick(1.5)
	burst(Vector3(mirror.x, mirror.y, 1.6), 14, "#fff0b0", 150.0)
	play("slump", "sag")
	_then(0.1, func() -> void: say("palimpsest_hurt", 0.0))
	for i in 4:
		_then(0.12 + i * 0.09, func() -> void:
			bands[i].weight = true
			_fasten(i)
			bands[i].wear({"wide": Vector3(15, 27, 25), "tight": 0.0, "lit": 0.05}, 0.5)
			bands[i].drop(true, Vector3(0, 0, 0.6)))
	_then(0.75, func() -> void:
		say("smoke_puff", -2.0)
		P.hero.kick(1.2))
	_scorch()


func right_mirror() -> void:
	mt = 0.0
	move = "right"
	_todo = []
	var b = bands[2]
	var g := Vector3(mirror.x, mirror.y, 0)
	say("gust", -5.0)
	b.wear({"wide": Vector3(16, 32, 22), "turns": 0.5, "lit": 0.25}, 0.3)
	b.weight = false
	b.go([
		[0.5, [part("back"), fl(0.2, -1.5, 2.6), fl(1.2, -3.0, 3.2), g + Vector3(0.2, -1.6, 2.6), g + Vector3(0.5, -0.5, 1.3)], "io"],
		[0.8, [part("back"), fl(0.4, -1.4, 2.0), fl(1.4, -2.9, 2.2), g + Vector3(0.2, -1.2, 1.7), g + Vector3(0.45, 0.1, 1.3), g + Vector3(-0.1, 0.5, 1.1)], "io"],
		[1.05, [part("back"), fl(0.2, -1.6, 2.2), fl(1.0, -3.1, 2.5), g + Vector3(-0.3, -1.2, 1.9), g + Vector3(-0.4, -0.2, 1.4), g + Vector3(0.1, 0.4, 1.2)], "in"],
	], 0.05)
	_then(0.85, func() -> void:
		turned = false
		_swing = 0.0
		say("mirror_swing", -2.0))
	_then(1.2, func() -> void:
		play("wake")
		say("mirror_rise", -4.0)
		say("palimpsest_roar", -8.0)
		b.weight = true
		for i in 4:
			_to_rest(i, 1.0))
	_then(2.4, func() -> void: pass)


## THE GREAT MOMENT. His own bands lift him off the throne and set him down on his floor; both hands go into his breast; he pulls.
func _do_tear() -> void:
	play("rise", "")
	say("choir_rise", 0.0)
	say("colossus_rise", -6.0)
	var up := func(t: float) -> void:
		var k := Band.eased((t - 0.35) / 1.75, "io")
		var p := Vector3.ZERO.lerp(Vector3(3.1, 3.1, 0), k)
		var z := lerpf(dais, 0.0, Band.eased((t - 1.2) / 0.9, "in")) + 1.25 * sin(clampf((t - 0.35) / 1.75, 0.0, 1.0) * PI)
		_foot = Vector3(p.x, p.y, maxf(0.0, z))
	_told["lift"] = up
	for i in [2, 3]:
		var m := -1.0 if i == 2 else 1.0
		bands[i].wear({"wide": Vector3(24, 32, 28), "turns": 0.3, "tight": 0.8, "lit": 0.25}, 0.4)
		bands[i].follow(func(t: float) -> Array:
			var a: Vector3 = part("back") + fl(0, 0.35 * m)
			var g := fl(-0.6, 1.5 * m, 0.8)
			return Band.even([a, a.lerp(g, 0.25) + Vector3(0, 0, 1.5) + fl(0, 0.5 * m, 0.0), a.lerp(g, 0.7) + Vector3(0, 0, 1.3 * (1.0 - smoothstep(1.7, 2.3, t))) + fl(0, 0.6 * m, 0.0), g, fl(0.9, 2.3 * m, 0.4), fl(1.8, 3.2 * m, 0.05)]), 0.4)
	for i in [0, 1]:
		bands[i].drop(true)
	_then(0.4, func() -> void: P.hero.kick(1.5))
	_then(2.1, func() -> void:
		say("slam", -5.0)
		P.hero.kick(2.5)
		for q in 5:
			burst(_foot + fl(0.2, q * 0.3 - 0.6), 5, "#d8c48e", 70.0)
		for i in [2, 3]:
			bands[i].drop(true))
	_then(2.6, func() -> void:
		play("tear", "")
		say("lunge_charge", -3.0)
		say("damning", -4.0))
	# (3.5: it goes; for a third of a second he stands open, and there is nobody in there)
	_then(3.52, func() -> void:
		say("shatter", 0.0)
		say("patient_scream", -4.0)
		P.hero.kick(8.0)
		_flash())
	_then(3.86, func() -> void:
		say("curse", 0.0)
		say("f13_whirl", -2.0)
		P.hero.kick(5.0)
		_glass_up = false
		burst(Vector3(mirror.x, mirror.y, 1.4), 26, "#fff0b0", 220.0)
		say("mirror_break", -2.0)
		P._trace()
		scraps(_foot + Vector3(-0.7, -0.7, 2.6), 34, 330.0)
		_curse(_foot)
		_whirl(0.55))
	for i in 12:
		_then(3.7 + i * 0.06, func() -> void:
			_mat("wall").set_shader_parameter("eat", 1.0 - (i + 1) / 12.0)
			if i == 11:
				_paint.visible = false)
	# (5.2: and he himself comes undone, till there is nothing where he was)
	for i in 20:
		_then(5.3 + i * 0.05, func() -> void: _body_mat().set_shader_parameter("eat", (i + 1) / 20.0))
	_then(5.35, func() -> void:
		say("page_turn", 0.0)
		say("f13_whirl", -4.0)
		scraps(_foot + Vector3(0, 0, 1.6), 30, 180.0))
	_then(5.75, _loosen)
	_then(7.0, func() -> void: pass)


func _body_mat() -> ShaderMaterial:
	_body.material = _mat("undone")
	return _mat("undone")


## Six bands round and round, out from him over the whole room (`secs`: how long till they are there).
func _whirl(secs: float) -> void:
	var how := [[165.0, -1.0, 6.6, 3.2, 1.3, 42.0], [-75.0, 1.0, 7.0, 3.6, 2.2, 42.0], [165.0, -0.62, 6.2, 5.0, 4.4, 34.0], [-75.0, 0.6, 6.8, 5.4, 3.6, 34.0], [200.0, -1.2, 4.4, 2.2, 0.9, 32.0], [-110.0, 1.24, 5.4, 2.0, 0.5, 32.0]]
	for i in BANDS:
		var w: Array = how[i]
		var b = bands[i]
		if b.hidden:
			b.pts = Band.even([part("back"), part("back") + Vector3(-0.2, -0.2, 0.3)])
			b.hidden = false
		b.weight = i < 4
		b.hold_to(part.bind(["right", "left", "right", "left", "back", "back"][i]))
		b.wear({"wide": Vector3(16, w[5], float(w[5]) * 0.7), "turn": 0.4 + i, "turns": 0.8, "tight": 0.2, "lit": 0.35}, secs)
		b.follow(_round.bind(i, w), secs)
	_spin = 0.0
	_storming = 0.0


var _spin := 0.0
var _storming := -1.0
## Where band `i` runs in the whirl; and, as `_storming` goes to 1, in the storm: farther out, round the middle of the room, higher
## behind and low before, so that the floor he fights on is clear.
func _round(t: float, i: int, w: Array) -> Array:
	var out: Array[Vector3] = []
	var u := Band.eased(_storming, "io")
	var grow := Band.eased(t / 0.7, "out")
	var c := _foot.lerp(Vector3(1.4, 1.4, 0), u)
	var way := signf(w[1])
	for q in Band.HOLD:
		var k := float(q) / (Band.HOLD - 1)
		var a: float = deg_to_rad(w[0]) + float(w[1]) * lerpf(1.0, 0.85, u) * TAU * k + way * (_spin + 0.9 * (1.0 - grow) - 0.6 * k)
		var r := lerpf(1.1, lerpf(1.9, w[2], pow(k, 0.7)), grow)
		r = lerpf(r, (lerpf(2.4, 6.5, sqrt(k)) if i < 3 else 5.3 + 0.62 * (i - 3)) + 0.3 * sin(_clock * 1.7 + i), u)
		var z := lerpf(2.6, w[4], k) + (float(w[3]) - 2.4) * sin(k * PI) + 0.35 * sin(k * 12.0 + i - _clock * 5.0)
		z = lerpf(z, [3.9, 4.4, 2.6, 1.7, 3.4, 5.0][i] + 0.6 * sin(k * 7.0 + i * 2.0 - _clock * 3.4), u)
		var near := cos(a - PI / 4.0)
		if near > 0.0:
			# (each on a way of its own: they never cross there)
			z = lerpf(z, 0.62 + 0.28 * sin(k * 9.0 + i - _clock * 4.0) + u * 0.5 * absf(i - 4.0), minf(1.0, near * 1.25))
			r = lerpf(r, maxf(r, lerpf(2.4, 6.7, u)) if i < 3 else maxf(r, lerpf(2.4, 5.6 + 0.62 * (i - 3), u)), near)
		var p := Vector3(c.x + cos(a) * r, c.y + sin(a) * r, maxf(0.4, z))
		if i < 3 and u > 0.0:
			# (what holds to the face and the hands streams away behind them, up and back: never over his face)
			var o: Vector3 = face["p"] if i == 2 else hands[i]["p"]
			var b := deg_to_rad([262.0, 188.0, 225.0][i] + 34.0 * sin(_clock * 0.9 + i * 2.0) * k)
			var far := 7.2 * k
			var s := Vector3(o.x + cos(b) * far, o.y + sin(b) * far, o.z + 2.1 * sin(k * PI * 0.8) + 0.55 * sin(k * 9.0 - _clock * 6.0) * k)
			s += Vector3(-sin(b), cos(b), 0) * 1.1 * sin(k * 6.0 - _clock * 3.2 + i) * k
			p = p.lerp(s, u)
		out.append(_in(p))
	return out


## (kept off the walls)
static func _in(p: Vector3) -> Vector3:
	return Vector3(clampf(p.x, -5.8, 9.6), clampf(p.y, -5.8, 9.6), p.z)


## THE FACE AND THE HANDS, out of the place where he was; the bands go over to them.
func _loosen() -> void:
	var o := _foot
	face = {"p": o + Vector3(0, 0, 3.4), "v": Vector3.ZERO, "to": Vector3(1.4, 1.2, 3.0), "yaw": 0.0, "laugh": 0.0, "grow": 0.45, "sh": shade(52.0), "is": "roam"}
	face["n"] = pic("mask_4_0", Vector2.ZERO, 0.0, "face")
	hands = []
	for s in [-1.0, 1.0]:
		var h := {"p": o + fl(0.8, 0.95 * s, 2.7), "v": Vector3.ZERO, "to": o + fl(0.5, 3.0 * s, 3.0), "f": 0.0, "s": s, "grow": 0.45, "sh": shade(34.0), "is": "roam", "t": 0.0, "k": "R" if s < 0 else "L"}
		h["n"] = pic("hand%s_0" % h["k"], Vector2.ZERO, 0.0, "face")
		hands.append(h)
	_storm()
	get_tree().create_timer(0.6).timeout.connect(func() -> void: state = "storm" if state == "throne" else state)


func _storm() -> void:
	_storming = 0.001
	for i in BANDS:
		var b = bands[i]
		b.weight = i in [3, 4]
		# (three still hold to what they were: the face's, and each hand's at its wrist)
		if i < 3:
			b.hold_to((func() -> Vector3: return face["p"] + Vector3(-0.3, -0.3, 0.2)) if i == 2 else (func() -> Vector3: return hands[i]["p"] + Vector3(-0.1, -0.1, lerpf(-0.75, 0.75, hands[i]["f"] / 7.0))))
		else:
			b.hold_to(Callable())
		b.wear({"wide": Vector3(16 if i < 3 else 22, 38, 26), "turn": 0.0 if i < 3 else i * 1.3, "turns": 0.7, "tight": 0.2, "lit": 0.35}, 0.8)


## A HAND over him, its shadow growing under it; and down flat.
func slap(which: int) -> void:
	var h: Dictionary = hands[which]
	h["is"] = "slap"
	h["t"] = 0.0
	h["hit"] = false
	say("colossus_lunge", -5.0)


## The face stops, and laughs: that is when it can be struck.
func laugh() -> void:
	face["is"] = "laugh"
	face["t"] = 0.0
	say("princess_roar", -2.0)


func _spring(o: Dictionary, dt: float, w: float) -> void:
	var a: Vector3 = (o["to"] - o["p"]) * w * w - o["v"] * w * 1.5
	o["v"] += a * dt
	o["p"] += o["v"] * dt


func _unwound(dt: float) -> void:
	var h := hero_at()
	if face["is"] in ["roam", "laugh"]:
		if face["is"] == "roam":
			face["to"] = Vector3(1.5 + 2.0 * sin(_clock * 0.9), 1.3 + 1.7 * cos(_clock * 1.23), 3.0 + 0.35 * sin(_clock * 2.1))
			face["laugh"] = move_toward(face["laugh"], 0.0, dt * 4.0)
		else:
			face["t"] += dt
			var w := (h * Vector3(1, 1, 0) - Vector3(1, 1, 0)).normalized()
			face["to"] = h - w * 1.7 + Vector3(0, 0, 1.75 + 0.10 * absf(sin(face["t"] * 11.0)))
			face["laugh"] = 0.5 + 0.5 * absf(sin(face["t"] * 11.0))
		_spring(face, dt, 4.5)
		var d: Vector3 = h - face["p"]
		var l := (d.x - d.y) * S
		face["yaw"] = lerpf(face["yaw"], clampf(l * 0.8, -4.0, 4.0), minf(1.0, dt * 6.0))
		face["grow"] = minf(1.0, face["grow"] + dt * 1.3)
		turn_to(face["n"], "mask_%d_%d" % [clampi(roundi(face["yaw"]) + 4, 0, 8), roundi(face["laugh"] * 2.0)], Vector2.ZERO, 0.0)
		_sized(face)
	face["white"] = move_toward(face.get("white", 0.0), 0.0, dt * 6.0)
	_mat("face").set_shader_parameter("white", face["white"])
	for o in hands:
		if o["is"] == "roam":
			o["to"] = Vector3(1.4, 1.4, 0) + fl(0.6 + 1.3 * sin(_clock * 1.1 + o["s"]), o["s"] * (3.4 + 0.7 * cos(_clock * 1.4 + o["s"])), 2.9 + 0.5 * sin(_clock * 1.9 + o["s"] * 2.0))
			o["f"] = move_toward(o["f"], 0.0, dt * 14.0)
			_spring(o, dt, 5.0)
		elif o["is"] == "slap":
			o["t"] += dt
			var t: float = o["t"]
			if t < 0.72:
				o["aim"] = h
				o["to"] = h + Vector3(-0.25, -0.25, 3.3 + 0.7 * smoothstep(0.5, 0.72, t))
				o["f"] = move_toward(o["f"], 3.0, dt * 6.0)
				_spring(o, dt, 9.0)
			elif t < 0.92:
				o["p"] = o["p"].lerp(o["aim"] + Vector3(-0.25, -0.25, 4.1 + 0.04 * sin(t * 90.0)), minf(1.0, dt * 16.0))
			elif t < 1.04:
				var k := (t - 0.92) / 0.12
				o["p"] = (o["aim"] + Vector3(-0.35, -0.35, 4.1)).lerp(o["aim"] + Vector3(-0.35, -0.35, 0.32), k * k)
				o["f"] = lerpf(3.0, 7.0, k)
			elif not o["hit"]:
				o["hit"] = true
				o["p"] = o["aim"] + Vector3(-0.35, -0.35, 0.32)
				o["v"] = Vector3.ZERO
				o["f"] = 7.0
				say("slab_quake", 0.0)
				say("slam", -1.0)
				P.hero.kick(7.0)
				_broken(o["aim"], Vector2(1, 1).normalized(), 1.9, true)
				for q in 4:
					burst(o["aim"], 9, "#d8c48e", 140.0)
				if h.distance_to(o["aim"]) < 1.15:
					_hits(18.0, Vector2(h.x - o["aim"].x + 0.01, h.y - o["aim"].y), 1.4)
			elif t > 1.55:
				o["is"] = "roam"
		o["grow"] = minf(1.0, o["grow"] + dt * 1.4)
		if o["is"] in ["roam", "slap"]:
			turn_to(o["n"], "hand%s_%d" % [o["k"], clampi(roundi(o["f"]), 0, 7)], Vector2.ZERO, 0.0)
			_sized(o)
	for o in hands + [face]:
		var s: Node2D = o["sh"]
		s.position = seen(Vector3(o["p"].x, o["p"].y, 0))
		var k: float = clampf(1.25 - o["p"].z * 0.16, 0.5, 1.2)
		s.scale = Vector2(k, k * 0.5)


## (set where it is, at its size: it grows as it comes out of him)
func _sized(o: Dictionary) -> void:
	var n: Sprite2D = o["n"]
	var p: Vector3 = o["p"]
	var part_of: Vector2 = n.offset + n.position
	n.position = Vector2(0, deep(p) * Iso.HH)
	n.scale = Vector2.ONE * float(o["grow"])
	n.offset = (seen(p) - n.position) / float(o["grow"]) + part_of
	n.offset = n.offset.round()


## HIS END. The bands fall out of the air one after another, like cut rope; the hands; the face, that rings on the stone, spins, lies
## still and goes out. The light of the door finds it. On the wall he is painted again, his eyes shut.
func _do_die() -> void:
	state = "dead"
	face["is"] = "dying"
	face["laugh"] = 1.0
	say("princess_death", 0.0)
	P.hero.kick(5.0)
	for i in BANDS:
		_then(0.25 + i * 0.36, func() -> void:
			var b = bands[[3, 5, 4, 1, 2, 0][i]]
			b.hold_to(Callable())
			b.weight = false
			b.wear({"tight": 0.0, "lit": 0.05}, 1.0)
			b.drop(false, Vector3(randf_range(-0.8, 0.8), randf_range(-0.8, 0.8), 0.4))
			say("chain_snap", -7.0)
			say("smoke_puff", -5.0))
	for q in 2:
		_then(1.5 + q * 0.42, func() -> void:
			hands[q]["is"] = "fall"
			hands[q]["v"] = Vector3(0, 0, 0.6))
	_then(2.5, func() -> void:
		face["is"] = "fall"
		face["t"] = 0.0
		face["v"] = Vector3((3.4 - face["p"].x) * 0.9, (3.4 - face["p"].y) * 0.9, 1.4))
	_then(6.3, func() -> void:
		say("choir_silent", -4.0)
		say("mirror_back", -8.0))
	for i in 24:
		_then(6.3 + i * 0.07, func() -> void:
			_mat("wall2").set_shader_parameter("eat", 1.0 - (i + 1) / 24.0)
			if i == 23:
				_gone.visible = false)
	_then(9.0, func() -> void: pass)


func _dying(dt: float) -> void:
	for o in hands:
		if o["is"] != "fall":
			continue
		o["v"].z -= 13.0 * dt
		o["p"] += o["v"] * dt
		o["f"] = move_toward(o["f"], 7.0, dt * 12.0)
		if o["p"].z < 0.3:
			o["p"].z = 0.3
			o["is"] = "still"
			o["f"] = 7.0
			say("coin", -2.0)
			say("golem_hammer", -9.0)
			burst(o["p"], 8, "#d8c48e", 70.0)
			P.hero.kick(1.5)
		turn_to(o["n"], "hand%s_%d" % [o["k"], roundi(o["f"])], Vector2.ZERO, 0.0)
		_sized(o)
	if face["is"] == "dying":
		face["p"] += Vector3(0.03 * sin(_clock * 60.0), -0.03 * sin(_clock * 60.0), 0)
		turn_to(face["n"], "mask_%d_%d" % [clampi(roundi(face["yaw"]) + 4, 0, 8), 2 if fmod(_clock, 0.2) < 0.1 else 1], Vector2.ZERO, 0.0)
		_sized(face)
	elif face["is"] == "fall":
		face["t"] += dt
		face["v"].z -= 13.0 * dt
		face["p"] += face["v"] * dt
		turn_to(face["n"], "mask_fall_%d" % clampi(int(face["t"] * 9.0), 0, 5), Vector2.ZERO, 0.0)
		if face["p"].z < 0.35:
			face["p"].z = 0.35
			face["n_hit"] = int(face.get("n_hit", 0)) + 1
			say("bell_ring", -1.0 - 4.0 * face["n_hit"])
			say("coin", 0.0)
			P.hero.kick(4.0 / face["n_hit"])
			burst(face["p"], 12, "#fff0b0", 130.0)
			if face["n_hit"] < 3:
				face["v"] = Vector3(face["v"].x * 0.5, face["v"].y * 0.5, 4.2 / face["n_hit"])
				face["t"] = 0.4
			else:
				face["is"] = "spin"
				face["t"] = 0.0
				face["a"] = 4.0
				face["tick"] = 0.0
		_sized(face)
	elif face["is"] == "spin":
		# (as a plate does: round and round, slower, lower, and all at once still)
		face["t"] += dt
		var rate := 15.0 * pow(maxf(0.0, 1.0 - face["t"] / 2.0), 0.7)
		face["a"] = fmod(face["a"] + rate * dt * 1.6, 16.0)
		face["tick"] += rate * dt
		if face["tick"] > 4.0:
			face["tick"] = 0.0
			say("click", -4.0)
		face["p"].z = 0.12 + 0.2 * maxf(0.0, 1.0 - face["t"] / 2.0)
		if face["t"] < 2.0:
			turn_to(face["n"], "mask_spin_%d" % (int(face["a"]) % 16), Vector2.ZERO, 0.0)
		else:
			face["is"] = "out"
			face["t"] = 0.0
			say("golem_hammer", -12.0)
			turn_to(face["n"], "mask_still", Vector2.ZERO, 0.0)
		_sized(face)
	elif face["is"] == "out":
		face["t"] += dt
		_mat("face").set_shader_parameter("grey", 0.75 * smoothstep(0.2, 1.4, face["t"]))
	for o in hands + [face]:
		o["sh"].position = seen(Vector3(o["p"].x, o["p"].y, 0))
		var k: float = clampf(1.2 - o["p"].z * 0.16, 0.5, 1.2)
		o["sh"].scale = Vector2(k, k * 0.5)


# --- A BLOW OF THE HERO'S (pyramid_floor.gd struck) ---

var _blow_in := 0.0

func struck(where: Vector2, rad: float) -> void:
	if not awake or _blow_in > 0.0:
		return
	var w := where - at
	if not held.is_empty():
		_tear_off()
		return
	if state == "throne" and _glass_up and not turned and w.distance_to(mirror) < rad + 0.7:
		_blow_in = 0.3
		turn_mirror()
		return
	if state == "throne" and w.distance_to(Vector2(1.3, 1.3)) < rad + 1.3:
		_blow_in = 0.25
		if turned:
			_told["hurt"] = int(_told.get("hurt", 0)) + 1
			if _clip != "slump":
				play("flinch", "sag")
			_pain(Vector3(1.0, 1.0, 1.9))
		else:
			# (while he is lit it glances off him, with a ring of gold)
			say("colossus_ward_ping", -2.0)
			var o := Vector3(1.0, 1.0, 1.9)
			_fx_new(0.35, func(n: Node2D, t: float) -> void:
				var k := t / 0.35
				n.draw_arc(seen(o) - n.position, 14.0 + 46.0 * k, 0, TAU, 32, Color(1.0, 0.85, 0.4, 1.0 - k), 5.0 * (1.0 - k) + 1.0), false, 3.0)
	elif state == "storm" and face["is"] == "laugh" and w.distance_to(Vector2(face["p"].x, face["p"].y)) < rad + 1.5:
		_blow_in = 0.3
		face["white"] = 1.0
		face["v"] += Vector3(face["p"].x - w.x, face["p"].y - w.y, 0.3).normalized() * 9.0
		face["is"] = "roam"
		_pain(face["p"])


func _pain(p: Vector3) -> void:
	say("palimpsest_hurt", -2.0)
	say("hit", -3.0)
	P.hero.kick(2.0)
	burst(p, 12, "#fff0b0", 170.0)
	scraps(p, 6, 130.0)


# --- WHAT GOES WITH IT ---

## Something seen for a while: `f`(its node, seconds since) draws it.
func _fx_new(life: float, f: Callable, on_floor := false, d := 0.0) -> Dictionary:
	var n := Node2D.new()
	if on_floor:
		floor_of(n)
	else:
		n.position = Vector2(0, (at.x + at.y + d) * Iso.HH)
		P.stands.add_child(n)
	var o := {"node": n, "t": 0.0, "life": life}
	n.draw.connect(func() -> void: f.call(n, o["t"]))
	_fx.append(o)
	return o


func _warn(life: float, f: Callable) -> void:
	_fx_new(life, f, true)


## A piece of floor told in the enemy's pink: its places (tiles), how strong.
func _lane(n: Node2D, q: Array, a: float) -> void:
	var p := PackedVector2Array()
	for v in q:
		p.append(seen(Vector3(v.x, v.y, 0)))
	n.draw_colored_polygon(p, Color(PINK, a))
	p.append(p[0])
	n.draw_polyline(p, Color(PINK, minf(1.0, 0.35 + a * 2.0)), 2.0)


func burst(p: Vector3, n: int, colour: String, power: float) -> void:
	P.burst(at + Vector2(p.x, p.y), n, power, colour, maxf(6.0, p.z * ZPX))


## The floor broken: cracks, stone thrown up, a star of gold and pink.
func _broken(p: Vector3, way: Vector2, long: float, round_it := false) -> void:
	var sd := randi()
	var rng := RandomNumberGenerator.new()
	_fx_new(7.0, func(n: Node2D, t: float) -> void:
		rng.seed = sd
		var fade := clampf((7.0 - t) / 1.5, 0.0, 1.0)
		for i in 15:
			var along := i < 5 and not round_it
			var a := way.angle() + PI + (rng.randf_range(-0.22, 0.22) if along else rng.randf_range(-PI, PI))
			var r := long * (rng.randf_range(0.7, 1.3) if along else rng.randf_range(0.35, 0.75)) * minf(1.0, 0.4 + t / 0.1)
			var line := PackedVector2Array([seen(Vector3(p.x, p.y, 0))])
			for s in 5:
				var q := Vector2.from_angle(a + rng.randf_range(-0.34, 0.34)) * r * (s + 1) / 5.0
				line.append(seen(Vector3(p.x + q.x, p.y + q.y, 0)))
			if t < 0.8:
				n.draw_polyline(line, Color(PINK, 0.75 * (1.0 - t / 0.8)), 5.0)
			n.draw_polyline(line, Color(0.047, 0.031, 0.094, fade), 3.0), true)
	_fx_new(0.16, func(n: Node2D, t: float) -> void:
		rng.seed = sd + 1
		var u := seen(p) - n.position
		var k := 1.0 - 0.5 * t / 0.16
		for i in 13:
			var d := Vector2.from_angle(-PI * (0.04 + 0.92 * i / 12.0))
			var s := d.orthogonal() * rng.randf_range(3.0, 6.0) * k
			n.draw_colored_polygon(PackedVector2Array([u - s, u + d * rng.randf_range(34, 84), u + s]), Color("#ffb070") if i % 2 else PINK)
		for i in 11:
			var d := Vector2.from_angle(-PI * (0.02 + 0.96 * i / 10.0))
			var s := d.orthogonal() * 4.0 * k
			n.draw_colored_polygon(PackedVector2Array([u - s, u + d * rng.randf_range(20, 46), u + s]), Color("#fff6d0")), false, p.x + p.y + 0.9)
	for c in ["#3a4490", "#dc9a34", "#5a64b0"]:
		burst(p + Vector3(0, 0, 0.1), 7, c, 190.0)


## Torn bits of him, thrown and falling as cloth does: slow, turning over.
func scraps(p: Vector3, n: int, power: float) -> void:
	var L: Array = []
	for i in n:
		var a := randf() * TAU
		var v := randf_range(0.3, 1.0) * power / 45.0
		L.append([p, Vector3(cos(a) * v, sin(a) * v, randf_range(0.4, 1.0) * power / 50.0), randf() * TAU, randf_range(5, 13), randf_range(2, 3.6), randf_range(3.0, 8.0)])
	_fx_new(3.2, func(m: Node2D, t: float) -> void:
		for e in L:
			var q: Vector3 = e[0] + e[1] * (1.0 - exp(-2.2 * t)) / 2.2 - Vector3(0, 0, 1.0 * t * t * 0.6 + 0.3 * t)
			q += Vector3(0.12, -0.12, 0) * sin(t * e[5] + e[2])
			var g := ground(q)
			var flat := q.z < g + 0.03
			if flat:
				q.z = g + 0.02
			var o := seen(q) - m.position
			var d: Vector2 = Vector2.from_angle(float(e[2]) + (0.0 if flat else t * float(e[5]) * 0.5)) * float(e[3])
			d.y *= 0.55
			var turn := 1.0 if flat else absf(cos(t * float(e[5]))) * 0.8 + 0.2
			var s: Vector2 = d.orthogonal().normalized() * float(e[4]) * turn
			var fade := clampf((3.2 - t) / 0.5, 0.0, 1.0)
			var line := PackedVector2Array([o - d - s, o + s * 1.4 - s, o + d - s, o + d + s, o + s * 2.4, o - d + s])
			m.draw_colored_polygon(PackedVector2Array([o - d - s, o + d - s, o + d + s, o - d + s]), Color(Color("#8d7478") if not flat and cos(t * float(e[5])) < 0.0 else Color("#dfc9a0"), fade))
			line = PackedVector2Array([o - d - s, o + d - s, o + d + s, o - d + s, o - d - s])
			m.draw_polyline(line, Color(0.1, 0.07, 0.157, fade), 1.0), false, p.x + p.y + (0.8 if p.z < 2.0 else -0.6))


## The burnt line the beam leaves over his floor.
func _scorch() -> void:
	_fx_new(9.0, func(n: Node2D, t: float) -> void:
		var fade := clampf((9.0 - t) / 2.0, 0.0, 1.0)
		var hot := turned and _swing > 0.6
		for q in [[9.0, Color("#0c0818", 0.6 * fade)], [5.0, Color("#c0541c", 0.75 * fade)], [2.5, Color("#ffd07a", fade)], [1.0, Color("#fffbe8", fade)]]:
			if not hot and q[0] < 9.0:
				continue
			var l := PackedVector2Array()
			for i in 30:
				var w := mirror + AWAY * (2.4 + i * 0.283)
				l.append(seen(Vector3(w.x, w.y, 0)) + Vector2(0, 1.4 * sin(i * 1.9)))
			if t > 0.4:
				n.draw_polyline(l, q[1], q[0]), true)


## THE CURSE: one ring, out over the floor from under him; every one of his dead it passes gets up, and the spearmen leave his walls.
func _curse(p: Vector3) -> void:
	_told["ring"] = 0.0
	var done := {}
	_fx_new(1.6, func(n: Node2D, t: float) -> void:
		var r := 11.0 * Band.eased(t / 1.5, "out")
		var a0 := clampf((1.6 - t) / 0.7, 0.0, 1.0)
		n.draw_set_transform(seen(p), 0.0, Vector2(1.0, 0.5))
		var w := r * 45.25
		for q in [[0.80, 60.0, 0.10], [0.90, 34.0, 0.20], [0.965, 14.0, 0.45]]:
			n.draw_arc(Vector2.ZERO, w * float(q[0]), 0, TAU, 80, Color(1.0, 0.31, 0.54, q[2] * a0), q[1])
		n.draw_arc(Vector2.ZERO, w, 0, TAU, 80, Color(PINK, a0), 7.0)
		n.draw_arc(Vector2.ZERO, w - 2.0, 0, TAU, 80, Color(1.0, 0.94, 0.63, a0), 2.5)
		for d in dead:
			if not done.has(d) and d["is"] in ["lain", "wall"] and p.distance_to(d["p"]) < r:
				done[d] = true
				d["is"] = "wakes" if d["is"] == "lain" else "steps"
				d["t"] = 0.0
				say("bones_aggro", -8.0), true)


## (white for an instant: not the whole screen, a round of it where he is)
func _flash() -> void:
	var o := _foot + Vector3(0, 0, 2.6)
	_fx_new(0.12, func(n: Node2D, t: float) -> void:
		for i in 18:
			var d := Vector2.from_angle(i * TAU / 18.0 + 0.1)
			var s := d.orthogonal() * (13.0 if i % 2 else 7.0)
			n.draw_colored_polygon(PackedVector2Array([seen(o) - n.position - s, seen(o) - n.position + d * (330.0 if i % 2 else 210.0) * (0.6 + t * 4.0), seen(o) - n.position + s]), Color(1.0, 0.96, 0.8, 0.85) if i % 2 else Color(PINK, 0.7)), false, _foot.x + _foot.y - 0.6)


# --- HIS DEAD ---

## ONE OF HIS MUMMIES laid in the room: "lain" on the floor, or in the "wall" (`side` x or y: figure `fig` of the floor's is his shape).
## THEIRS GO IN HERE: this and _his_dead are all there is of them; what gets up should be the game's own (art/desert-pyramid-monsters),
## made at `d["p"]` when `d["is"]` becomes "up".
func lay_dead(p: Vector3, how := "lain", k := 0, side := "", fig := -1) -> void:
	var d := {"p": p, "is": how, "t": 0.0, "k": k, "side": side, "fig": fig, "node": null}
	if how == "lain":
		d["node"] = pic("lain%d" % (0 if k % 2 == 0 else 2), seen(p), deep(p))
	dead.append(d)


func _his_dead(dt: float) -> void:
	for d in dead:
		d["t"] += dt
		var p: Vector3 = d["p"]
		match d["is"]:
			"taken":
				var e: Vector3 = bands[0].end_at
				d["p"] = e
				turn_to(d["node"], ["lain0", "lain2", "lain0"][int(d["t"] * 5.0) % 3], seen(e) + Vector2(0, 6), deep(e) + 0.4)
			"thrown":
				var k := clampf(d["t"] / 0.48, 0.0, 1.0)
				var q: Vector3 = d["from"].lerp(d["to"], k)
				d["p"] = q
				d["node"].rotation = 0.0
				turn_to(d["node"], ["lain0", "lain2"][int(d["t"] * 14.0) % 2], seen(q), deep(q) + 0.3)
				if k >= 1.0:
					d["is"] = "gone"
					d["node"].visible = false
			"wakes":
				turn_to(d["node"], "lain1", seen(p) + Vector2(0, -3.0 * absf(sin(d["t"] * 9.0))), deep(p))
				if d["t"] > 0.75:
					d["is"] = "up"
					d["t"] = 0.0
					burst(p, 6, "#d8c48e", 60.0)
			"steps":
				var i := mini(3, int(d["t"] / 0.17))
				if d["node"] == null:
					d["node"] = P._put("mummy_%s%d" % [d["side"], i], at.x + p.x, at.y + p.y)
					P._dress(d["fig"], "gone", "on")
					burst(p, 8, "#ead2a0", 80.0)
				P._swap(d["node"], "mummy_%s%d" % [d["side"], i], at.x + p.x, at.y + p.y)
				if d["t"] > 0.75:
					d["node"].queue_free()
					d["p"] = p + (Vector3(1.0, 0, 0) if d["side"] == "x" else Vector3(0, 1.0, 0))
					d["node"] = pic("mummy0", Vector2.ZERO, 0.0)
					d["is"] = "up"
			"up":
				if d["node"] == null:
					d["node"] = pic("mummy0", Vector2.ZERO, 0.0)
				if not d.has("sh"):
					d["sh"] = shade(17.0)
				d["sh"].position = seen(d["p"])
				var right: bool = hero_at().x - hero_at().y < p.x - p.y
				turn_to(d["node"], "mummy%d" % (0 if right else 1), seen(p), deep(p))
				if P._door_open and turned and _swing > 0.7:
					var a := mirror
					var b := mirror + AWAY * 10.0
					if Geometry2D.get_closest_point_to_segment(Vector2(p.x, p.y), a, b).distance_to(Vector2(p.x, p.y)) < 0.5:
						d["is"] = "burns"
						d["t"] = 0.0
						_mat("burn", 0.0, 1.0)
						d["node"].material = _mat("burn")
						say("seal_burn", -8.0)
				if state == "dead":
					d["is"] = "falls"
					d["t"] = 0.0
					d["wait"] = randf_range(0.6, 2.4)
			"burns":
				if fmod(d["t"], 0.1) < dt:
					burst(p, 4, "#fff0b0", 90.0)
				if d["t"] > 0.9:
					scraps(p + Vector3(0, 0, 0.8), 8, 90.0)
					d["is"] = "gone"
					d["node"].visible = false
					d["sh"].visible = false
			"falls":
				if d["t"] > d["wait"]:
					d["is"] = "gone"
					scraps(p + Vector3(0, 0, 0.8), 7, 70.0)
					burst(p, 6, "#d8c48e", 60.0)
					say("smoke_puff", -10.0)
					d["sh"].visible = false
					turn_to(d["node"], "lain0" if d["k"] % 2 == 0 else "lain2", seen(p), deep(p))


# --- THE CAMERA ---

## It leans by itself, slowly, to show him and the hero together, and never so far that the hero is within a fifth of the picture of an
## edge; for the great moment it looks up at him and the white shape over him.
func _look(dt: float) -> void:
	var h = P.hero
	if not awake:
		if _lean != Vector2.ZERO:
			_lean = _lean.lerp(Vector2.ZERO, minf(1.0, dt * 2.0))
			if _lean.length() < 0.5:
				_lean = Vector2.ZERO
			h.lean = _lean
		return
	var view: Vector2 = h.get_viewport_rect().size / h._cam.zoom
	var me: Vector2 = h.position - Vector2(0, 34)
	var o := seen(Vector3.ZERO)
	var want := o + Vector2((me.x - o.x) * 0.35, 46.0)
	if move == "tear":
		want = o + Vector2((me.x - o.x) * 0.2, 6.0)
	elif state == "storm":
		want = o + Vector2((me.x - o.x) * 0.45, lerpf(20.0, me.y - o.y, 0.3))
	elif state == "dead":
		want = o + Vector2(0, 0.0)
	want.x = clampf(want.x, me.x - view.x * 0.3, me.x + view.x * 0.3)
	want.y = clampf(want.y, me.y - view.y * 0.3, me.y + view.y * 0.3)
	var to: Vector2 = want - h.position + Vector2(0, 24)
	_lean += (to - _lean) * minf(1.0, dt * 2.2)
	h.lean = _lean.round()


func _process(dt: float) -> void:
	if P == null or P.hero == null or not is_instance_valid(P.hero):
		return
	# (far from him nothing of his is moved)
	if P.hero.world.distance_to(at) > 26.0:
		return
	_clock += dt
	mt += dt
	_blow_in = maxf(0.0, _blow_in - dt)
	_ct += dt
	if _storming >= 0.0:
		_spin += dt * lerpf(2.1, 1.0, _storming)
		if _storming > 0.0:
			_storming = minf(1.0, _storming + dt / 1.3)
	if move == "tear" and _clip == "rise":
		_told["lift"].call(mt)
	if state == "throne":
		_show()
		_foot_shade.visible = _foot != Vector3(0, 0, dais) and _body.visible
		if _foot_shade.visible:
			_foot_shade.position = seen(Vector3(_foot.x, _foot.y, ground(_foot)))
	else:
		_body.visible = false
		_fists.visible = false
		_foot_shade.visible = false
	var due := []
	for e in _todo:
		if e[0] <= mt:
			due.append(e)
	due.sort_custom(func(a, b): return a[0] < b[0])
	for e in due:
		_todo.erase(e)
	for e in due:
		e[1].call()
	if not held.is_empty():
		_hold_on(dt)
	if not face.is_empty():
		if state == "dead":
			_dying(dt)
		else:
			_unwound(dt)
	var want := 0.0 if not turned else 1.0
	_lit = move_toward(_lit, 1.0 - want, dt / 0.45)
	if state == "throne" and _body.material != _mats.get("undone"):
		_mat("own_body").set_shader_parameter("grey", 1.0 - _lit)
		_body.material = _mat("own_body")
	for i in BANDS:
		if state == "throne" and _glass_up and _lit < 1.0 or _told.get("greyed", false):
			bands[i].grey(1.0 - _lit)
			_told["greyed"] = _lit < 1.0
		bands[i].step(dt)
	_his_dead(dt)
	_shine(dt)
	_look(dt)
	for f in _fx.duplicate():
		f["t"] += dt
		if f["t"] > f["life"]:
			f["node"].queue_free()
			_fx.erase(f)
		else:
			f["node"].queue_redraw()
