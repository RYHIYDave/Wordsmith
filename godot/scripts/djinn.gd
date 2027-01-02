## THE FIRE DJINN, the boss of the oasis town: his body, his moves, his fires, and what he throws (art/djinn_body.ts painted him,
## tools/godot_djinn.ts baked him: assets/djinn/). Behind DJINN: off, nothing here is ever made (`--djinn=1 --place=oasis`; the pictures
## and the film: check_djinn.gd). He does what he is told (`play`, `go_to`); what he does in a fight, and what his blows do: djinn_fight.gd.
##   HE COMES OUT OF FIRES: `doors` are the fires of the square he can go into; each stall he flings lands burning, and is one more.
##   HIS PICTURES ARE A BYTE A DOT: what the dot is and how it is lit. The shader gives the colour and lets the fire boil in his smoke.
extends Node2D

## PICTURES FIRST: off until the yes.
static var DJINN := false

const Iso := preload("res://scripts/iso.gd")
const Fires := preload("res://scripts/djinn_fires.gd")
const DIR := "res://assets/djinn/"
## his foot over the ground when he stands in his lamp, on its heap
const LAMP_UP := 40.0
## where the lamp's heap is, and the fires, from the middle of the arena, in dots
const HEAP := Vector2(0, 64)
const DOORS := [[Vector2(-390, 135), 46.0, 7], [Vector2(-125, 205), 44.0, 7], [Vector2(312, 150), 44.0, 7], [Vector2(72, -72), 44.0, 7]]
## the market burning round them: every stall of the square, and here: where, how wide, how many flames
const BURNING := [[Vector2(-760, 60), 40.0, 5], [Vector2(752, 34), 40.0, 5], [Vector2(-430, 262), 34.0, 4], [Vector2(400, 262), 34.0, 4], [Vector2(-16, 420), 40.0, 5]]

const BODY := """
shader_type canvas_item;
uniform sampler2D tones : filter_nearest;
uniform sampler2D boil : filter_nearest, repeat_enable;
uniform float heat = 0.0;
uniform float ash = 0.0;
uniform float white = 0.0;
uniform float t = 0.0;
// (his double, which is smoke: thinner, and without the lid)
uniform float smoke = 0.0;
// (the lid not yet on his head)
uniform float bare = 0.0;
// (his face brighter than all the rest of him: his entrance)
uniform float face = 0.0;
// HE LEANS TO WHERE THE HERO STANDS: each row of him slid whole dots aside, the higher the further; `cut` his picture on the sheet, `foot`
// its row where he stands
uniform float lean = 0.0;
uniform vec4 cut;
uniform float foot;
// (what is left of his fire keeps its colour: no ash within so many dots of his head)
uniform vec2 head;
void fragment() {
	vec2 at = floor(UV / TEXTURE_PIXEL_SIZE);
	at.x -= floor(lean * pow(clamp((foot - at.y) / 330.0, 0.0, 1.3), 1.4) + 0.5);
	float b = at.x < cut.x || at.x >= cut.x + cut.z || at.y < cut.y || at.y >= cut.y + cut.w ? 0.0 : floor(texelFetch(TEXTURE, ivec2(at), 0).r * 255.0 + 0.5);
	COLOR = vec4(0.0);
	if (b > 0.5) {
		vec2 q = at;
		float n = texture(boil, (q + vec2(0.0, floor(t * 90.0))) / 128.0).r * 0.65 + texture(boil, (q * 2.0 + vec2(31.0, floor(t * 150.0))) / 128.0).r * 0.35 - 0.5;
		if (bare > 0.5 && b > 128.5 && b < 156.5 && at.y < head.y + 6.0 && abs(at.x - head.x) < 90.0) { b = 1.0 + 10.0 * 8.0 + 3.0; }
		if (smoke > 0.5) {
			if (b > 128.5 && b < 156.5 && at.y < head.y + 6.0 && abs(at.x - head.x) < 90.0) { b = 1.0 + 9.0 * 8.0 + 3.0; }
			if (b < 41.0 && n > 0.14) { b = 0.0; }
		}
		if (b > 0.5 && b < 128.5) {
			float h = floor((b - 1.0) / 8.0);
			float s = mod(b - 1.0, 8.0);
			// (the hotter, the steadier: his face stays the brightest thing of him)
			h = clamp(floor(h + 0.5 + n * (h > 10.5 ? 3.4 : (h > 4.5 ? 6.5 : 2.6)) + (h > 10.5 ? 0.7 : 0.0) + heat), 0.0, 15.0);
			if (face > 0.0) {
				float d = distance(at, head) / 56.0;
				h = clamp(floor(h + face * (d < 1.0 ? (h > 6.5 ? 3.0 : 0.0) : -clamp((d - 1.0) * 6.0, 0.0, 2.6) * step(5.5, h)) + 0.5), h > 4.5 ? 5.0 : 0.0, 15.0);
			}
			b = 1.0 + h * 8.0 + s;
		}
		vec3 mine = texelFetch(tones, ivec2(int(b), 0), 0).rgb;
		vec3 cold = texelFetch(tones, ivec2(int(b), 2), 0).rgb;
		// (he goes to ash in patches, not all at once)
		if (b > 0.5) COLOR = vec4(mix(n + 0.5 < ash && distance(at, head) > 62.0 ? cold : mine, vec3(1.0, 0.95, 0.84), white), 1.0);
	}
}
"""

signal mark(name: String)

var main
var hero
var town
var map := {}
var sheets: Array = []
var things: Texture2D
var body: Sprite2D
var held: Sprite2D
var lamp: Node2D
var mat: ShaderMaterial
var behind: Fires.Air
var before: Fires.Air
## what flies and stays where it is as he goes from fire to fire
var air: Fires.Air
var boil: Texture2D
## his fight (djinn_fight.gd), or null: what his blows do is its
var fight = null
## (hushed: he is not out yet; what he does strikes nobody)
var quiet := false
var breath_far := 0.0
var hero_safe := false
var lamp_down := false
var doors: Array = []
var burning: Array = []
var ring: Array = []
var ring_on := 0.0
var ring_to := 1.0
## 1 while he strikes: what circles him keeps behind him, out of the way of his arms and his face
var rear := 0.0
## +1 as he was painted, toward the picture's left; -1 turned over, toward its right
var side := 1.0
var move := "stand"
var at := 0.0
var pic: Array = []
var told: Array = []
var next := "stand"
## how he burns: 1 as he stands, 0 burnt low
var fire := 1.0
var fire_to := 1.0
var night := 0.0
var night_to := 0.0
var home_fire = null
var _t := 0.0
var _hit := 0.0
var _blow := 0.0
var _street: Array = []
var _flown: Array = []
var _shine := 1.0
var _cam_low := 100000.0


func begin(m, h, oasis) -> void:
	main = m
	hero = h
	town = oasis
	map = JSON.parse_string(FileAccess.get_file_as_string(DIR + "djinn.json"))
	for i in int(map["fight"]):
		sheets.append(load(DIR + "body_%d.png" % i))
	sheets.resize(int(map["sheets"]) + 1)
	things = load(DIR + "things.png")
	mat = ShaderMaterial.new()
	mat.shader = Shader.new()
	mat.shader.code = BODY
	mat.set_shader_parameter("tones", load(DIR + "tones.png"))
	boil = _noise()
	mat.set_shader_parameter("boil", boil)
	behind = Fires.Air.new()
	add_child(behind)
	for k in ["stall", "kettle", "rug", "cage"]:
		var a := _thing()
		var b := _thing()
		add_child(a)
		ring.append({"k": k, "far": a, "near": b, "spin": randf() * 8.0, "pace": [2.6, 4.2, 3.4, -3.8][ring.size()]})
	held = _thing()
	add_child(held)
	body = _thing()
	body.material = mat
	add_child(body)
	for q in ring:
		add_child(q["near"])
	before = Fires.Air.new()
	before.z_index = 1
	add_child(before)
	air = Fires.Air.new()
	air.position = town.arena
	air.z_index = 1
	town.stands.add_child(air)
	for d in DOORS:
		doors.append(_door(d[0], d[1], d[2]))
	var over_all: Array = BURNING.duplicate()
	for S in town.town._stalls:
		if (S["px"] as Vector2).distance_to(town.arena) < 640.0:
			over_all.append([S["px"] + Vector2(0, 12) - town.arena, 36.0, 4])
	for i in over_all.size():
		var q: Array = over_all[i]
		var b := Fires.Blaze.new(town.arena + q[0], q[1], q[2], 40 + i)
		b.stand_in(town.stands)
		burning.append(b)
	# (the lamp on its heap, before the foot of his spout)
	lamp = Node2D.new()
	lamp.position = (town.arena + HEAP + Vector2(0, 2)).round()
	lamp.add_child(_thing())
	town.stands.add_child(lamp)
	_place_of(lamp.get_child(0), "lamp_7", Vector2(6, -34), 1.0)
	lamp.visible = false
	stand_at(HEAP, null)
	town.stands.add_child(self)
	_show()
	hush()


## Before he is out: nothing of the square burns, and there is no body yet.
func hush() -> void:
	quiet = true
	body.visible = false
	held.visible = false
	ring_on = 0.0
	ring_to = 0.0
	for b in doors + burning:
		b.power = 0.0
		b.to = 0.0


## He is there, and the market catches round him.
func wake() -> void:
	quiet = false
	body.visible = true
	ring_to = 1.0
	for b in doors + burning:
		b.pace = 1.4
		b.to = 1.0


## THE TOWN'S OWN LAMP on its heap (one slice of the square's pictures): it, for his entrance to play with, and out of sight once he is out.
func town_lamp() -> Sprite2D:
	var at_: Vector2 = town.arena + HEAP
	for k in town.town._blocks:
		for n in town.town._blocks[k]["nodes"]:
			if n is Sprite2D and n.region_enabled and n.region_rect.size.y == 35.0 and absf(n.position.y + n.offset.y - at_.y + 67.0) < 1.5 and absf(n.position.x + n.offset.x - at_.x + 41.0) < 8.0:
				return n
	return null


## He goes, and all that was his: the square as it was.
func leave() -> void:
	for n in [air, lamp] + _cracks + _wrecks + _flown.map(func(q): return q["n"]):
		if is_instance_valid(n):
			n.queue_free()
	for b in doors + burning + _street.map(func(f): return f["b"]):
		if is_instance_valid(b):
			b.gone()
	if is_instance_valid(town) and is_instance_valid(town.town):
		for m in town.lit:
			m.set_shader_parameter("shine", false)
		town.town.lamps_within(town.arena + HEAP, 1e5)
	queue_free()


## THE LANTERNS: how far from the lamp they still burn (dots); all of them, and none, are its ends.
var lamps := 1500.0
var lamps_to := 1500.0
var lamps_pace := 900.0
var _lamps_were := 1500.0


func _lanterns(dt: float) -> void:
	lamps = move_toward(lamps, lamps_to, lamps_pace * dt)
	if absf(lamps - _lamps_were) > 14.0 or (lamps == lamps_to and lamps != _lamps_were):
		_lamps_were = lamps
		town.town.lamps_within(town.arena + HEAP, lamps if lamps < 1499.0 else 1e5)


func _thing() -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.region_enabled = true
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	return s


func _door(p: Vector2, w: float, n: int) -> Fires.Blaze:
	var b := Fires.Blaze.new(town.arena + p, w, n, 7 + doors.size() * 3)
	b.knee = true
	b.stand_in(town.stands)
	return b


## Soft lumps that come round again every 128 dots.
static func _noise() -> ImageTexture:
	var r := RandomNumberGenerator.new()
	r.seed = 5
	var c := PackedFloat32Array()
	for i in 16 * 16:
		c.append(r.randf())
	var img := Image.create(128, 128, false, Image.FORMAT_L8)
	for y in 128:
		for x in 128:
			var X := x >> 3
			var Y := y >> 3
			var u := smoothstep(0.0, 1.0, (x & 7) / 8.0)
			var v := smoothstep(0.0, 1.0, (y & 7) / 8.0)
			var f := lerpf(lerpf(c[Y * 16 + X], c[Y * 16 + (X + 1) % 16], u), lerpf(c[(Y + 1) % 16 * 16 + X], c[(Y + 1) % 16 * 16 + (X + 1) % 16], u), v)
			img.set_pixel(x, y, Color(f, f, f))
	return ImageTexture.create_from_image(img)


## Put down in a fire (`b`), or in his lamp's place (null).
func stand_at(p: Vector2, b) -> void:
	if home_fire != null:
		home_fire.tones = 1
		home_fire.to = 1.0
		home_fire.low = false
	home_fire = b
	position = (town.arena + p).round()
	body.position.y = 0.0 if b != null else -LAMP_UP
	held.position.y = body.position.y
	if b != null:
		b.tones = 0
		b.low = true


func face(p: Vector2) -> void:
	side = 1.0 if p.x < position.x + 30.0 else -1.0


func _place_of(s: Sprite2D, name: String, p: Vector2, flip: float) -> void:
	var q: Array = map["things"][name]
	s.texture = things
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.scale.x = flip
	s.position = (p + Vector2(float(q[4]) * flip, q[5])).round()
	s.visible = true


## A joint of his as this picture has it (0 left hand, 1 right, 2 head, 3 breast, 4 mouth), from his node.
func joint(i: int) -> Vector2:
	if pic.is_empty():
		return Vector2.ZERO
	var up := clampf(-float(pic[9 + i * 2]) / 330.0, 0.0, 1.3)
	return Vector2((float(pic[8 + i * 2]) + floorf(lean * side * pow(up, 1.4) + 0.5)) * side, float(pic[9 + i * 2]) + body.position.y)


func play(name: String, then := "stand") -> void:
	move = name
	at = 0.0
	next = then
	told = []
	if (name == "swell" or name == "torn") and sheets[int(map["fight"])] == null:
		for i in range(int(map["fight"]), int(map["sheets"])):
			sheets[i] = load(DIR + "body_%d.png" % i)
	_show()


func done(name: String) -> void:
	while move == name:
		await get_tree().process_frame


## A picture of him set in `sp`: the one of `mv` at `when`. Which it is.
func dress(sp: Sprite2D, ma: ShaderMaterial, mv: String, when: float, sd: float, ln: float) -> int:
	var P: Array = map["moves"][mv]["pics"]
	var n := 0
	for i in P.size():
		if float(P[i][0]) <= when + 0.001:
			n = i
	var q: Array = P[n]
	# (his entrance's own pictures are fetched as they are first shown: let go of by it)
	if sheets[int(q[1])] == null:
		sheets[int(q[1])] = load(DIR + "body_%d.png" % int(q[1]))
	sp.texture = sheets[int(q[1])]
	sp.region_rect = Rect2(q[2] - LEAN, q[3], q[4] + LEAN * 2, q[5])
	sp.scale.x = sd
	sp.offset = Vector2(q[6] - LEAN, q[7])
	ma.set_shader_parameter("cut", Vector4(q[2], q[3], q[4], q[5]))
	ma.set_shader_parameter("foot", float(q[3]) - float(q[7]))
	ma.set_shader_parameter("head", Vector2(float(q[2]) - float(q[6]) + float(q[12]), float(q[3]) - float(q[7]) + float(q[13])))
	ma.set_shader_parameter("lean", ln * sd)
	return n


func _show() -> void:
	var n := dress(body, mat, move, at, side, lean)
	pic = map["moves"][move]["pics"][n]
	var k := "%s_%d" % [move, n]
	held.visible = map["things"].has(k)
	if held.visible:
		_place_of(held, k, Vector2(0, body.position.y), side)


func _process(dt: float) -> void:
	_t += dt
	var M: Dictionary = map["moves"][move]
	at += dt * 30.0
	if at < float(M["end"]):
		_show()
	for k in M["marks"]:
		if at >= float(M["marks"][k]) and not told.has(k):
			told.append(k)
			_marked(k)
			mark.emit(k)
	if at >= float(M["end"]):
		if not body.visible:
			# (gone into the fire: he waits there)
			at = float(M["end"]) - 0.01
		elif M["loop"]:
			at = fmod(at, float(M["end"]))
		else:
			var over := at - float(M["end"])
			move = next
			at = over
			told = []
			if next in ["stand", "low", "blow"]:
				next = "stand"
	_show()
	fire = move_toward(fire, fire_to, dt * 1.2)
	_hit = maxf(0.0, _hit - dt)
	mat.set_shader_parameter("t", _t)
	mat.set_shader_parameter("heat", (fire - 1.0) * 0.6)
	mat.set_shader_parameter("ash", (1.0 - fire) * 0.7)
	mat.set_shader_parameter("white", 0.8 if _hit > 0.05 else (0.35 if _hit > 0.0 else 0.0))
	_lean(dt)
	_smears(body.visible and ((move == "fists" and at >= 23.0 and at < 28.5) or (move == "throw" and at >= 31.0 and at < 36.0)))
	_burns(dt)
	_turning(dt)
	_blowing(dt)
	_flying(dt)
	_drinking(dt)
	_lights(dt)


# --- what his fists and his palms leave in the air when they go fast: a torn sheet of his own fire, tongues laid along the way they
# went, broad at the fist and in rags behind, gone in three or four frames ---
var _hands: Array = []


func _smears(on: bool) -> void:
	var now := [joint(0), joint(1)]
	if on and not _hands.is_empty():
		var mid: float = (now[0].x + now[1].x) / 2.0
		for i in 2:
			var o: Vector2 = now[i] - _hands[i]
			if o.length() < 30.0:
				continue
			var n := mini(7, ceili(o.length() / 30.0))
			for k in n:
				# (wide of his head: his face is seen)
				var out := signf(now[i].x - mid) * randf_range(4, 34)
				before.gout(_hands[i] + o * (k + randf()) / n + Vector2(out, 0) - o.normalized() * 40.0, o.normalized() * 260.0, 0.13, 0, 1.0, 0.0, 0.08 + 0.3 * (1.0 - float(k) / n), 0.95, 0 if k % 3 else 1)
	_hands = now if on else []


## how far his shoulders are leaned toward the hero, dots at his chest (+ to the right); most LEAN
const LEAN := 84.0
var lean := 0.0
var _leaning := 0.0


## He does not look past the hero: heavy, he comes round to him slowly and settles. In a blow he goes where the blow goes.
func _lean(dt: float) -> void:
	var to := 0.0
	if hero != null and not dead and move in ["stand", "laugh", "draw", "blow", "fists", "burst", "unblow"]:
		to = clampf((Iso.to_screen(hero.world.x, hero.world.y).x - position.x + side * 90.0) * 0.32, -56.0, 56.0)
	if move in ["throw", "sink", "torn", "swell", "hurt", "fall", "low", "rise"]:
		to = 0.0
	_leaning += ((to - lean) * 26.0 - _leaning * 8.5) * dt
	lean = clampf(lean + _leaning * dt, -64.0, 64.0)


# --- what comes off him of itself ---
var _owed := 0.0


func _burns(dt: float) -> void:
	var there: bool = body.visible and pic[5] > 60
	_owed += dt * (26.0 if there else 0.0)
	while _owed > 1.0:
		_owed -= 1.0
		var foot := Vector2(0, body.position.y)
		if fire > 0.5:
			# (sparks up out of the spout and off his hands; now and then a tongue of smoke from his shoulders)
			before.spark(foot + Vector2(randf_range(-16, 16), randf_range(-20, 4)), Vector2(randf_range(-90, 90), randf_range(-260, -90)), randf_range(0.5, 1.1), 0, 60.0)
			if randf() < 0.5:
				before.spark(joint(randi() % 2) + Vector2(randf_range(-20, 20), randf_range(-14, 14)), Vector2(randf_range(-40, 40), randf_range(-150, -50)), randf_range(0.4, 0.9), 0, -40.0)
			# (smoke and sparks out from under the lid)
			if randf() < (0.8 if move in ["laugh", "blow", "swell"] else 0.35):
				before.spark(joint(2) + Vector2(randf_range(-44, 44), -52), Vector2(randf_range(-120, 120), randf_range(-240, -90)), randf_range(0.4, 0.8), 0, 60.0)
			if randf() < 0.14:
				behind.gout(joint(2) + Vector2(randf_range(-30, 30), -50), Vector2(randf_range(-24, 24), -60), 1.0, 0, 0.0, 60.0, 0.4)
			if randf() < 0.16:
				behind.gout(joint(3) + Vector2(randf_range(-110, 110), randf_range(-60, -20)), Vector2(randf_range(-20, 20), -50), 1.3, 0, 0.0, 60.0, 0.42)
			if randf() < 0.09 and not move in ["burst", "sink", "torn"]:
				before.gout(foot + Vector2(randf_range(-22, 22), randf_range(-6, 6)), Vector2(randf_range(-50, 50), -70), 0.42, 0, -2.0, 40.0, 0.12, 0.45)
		elif randf() < 0.8:
			# (burnt low: he smokes like a wet fire)
			behind.gout(joint(3) + Vector2(randf_range(-130, 130), randf_range(-40, 20)), Vector2(randf_range(-14, 14), -60), 2.0, 2, -9.0, 34.0, 0.3)


# --- the market's things, going slowly round him in his heat ---
func _turning(dt: float) -> void:
	ring_on = move_toward(ring_on, ring_to if fire > 0.5 and _over <= 0.0 else 0.0, dt * 1.6)
	rear = move_toward(rear, 0.0 if move in ["stand", "laugh"] else 1.0, dt * 3.0)
	for i in ring.size():
		var q: Dictionary = ring[i]
		q["far"].visible = false
		q["near"].visible = false
		if ring_on <= 0.02 or q.get("gone", 0.0) > 0.0:
			q["gone"] = q.get("gone", 0.0) - dt
			continue
		var a := _t * 0.55 + i * TAU / 4.0 + 0.6
		var deep := lerpf(sin(a), -0.35 - 0.65 * absf(sin(a)), rear)
		var near := deep > 0.0
		# (high behind him, low before him, wide of his hands)
		var up := lerpf(205.0, 62.0, (deep + 1.0) / 2.0) + 9.0 * sin(_t * 2.1 + i * 2.0)
		var p := Vector2(cos(a) * 318.0 * ring_on, deep * 78.0 * ring_on - up * (0.25 + 0.75 * ring_on)) + Vector2(0, body.position.y)
		var n := posmod(int(floor(_t * q["pace"] + q["spin"])), 8)
		_place_of(q["near"] if near else q["far"], "%s_%d" % [q["k"], n], p, 1.0)
		if randf() < dt * 7.0:
			(before if near else behind).spark(p + Vector2(randf_range(-30, 30), randf_range(-30, 30)), Vector2(-sin(a) * 60.0, -40), 0.7, 0, 30.0)


# --- a beat of a move ---
func _marked(k: String) -> void:
	var fx = main.fx
	match move + ":" + k:
		"sink:gone":
			body.visible = false
			_burst_of(Vector2(0, body.position.y), 14, 210.0)
		"burst:slap":
			_say("slam", -3.0)
			fx.kick(3.0)
			# (from under his palm, behind the hand: the hand on the stones is what is to be seen)
			for i in 9:
				var a := PI + i * PI / 8.0
				behind.gout(joint(0) + Vector2(cos(a) * 40.0, 10.0 + sin(a) * 16.0), Vector2(cos(a) * 330.0, sin(a) * 90.0), 0.5, 0, 0.0, 20.0, 0.05, 0.6)
		"burst:out":
			_say("explode", 0.0)
			_say("fire", 2.0)
			_say("boss_roar", 0.0)
			fx.kick(5.0)
			# (it goes up round him and behind him: he is what is seen)
			for i in 22:
				var a := i * TAU / 22.0
				behind.gout(Vector2(cos(a) * 60.0, body.position.y - 50.0 + sin(a) * 26.0), Vector2(cos(a) * 640.0, sin(a) * 260.0) * randf_range(0.5, 1.15) - Vector2(0, randf_range(80, 420)), randf_range(0.45, 0.8), 0, 0.0, 40.0, 0.05, 0.66)
			for i in 50:
				var a := randf() * TAU
				before.spark(Vector2(0, body.position.y - 40.0), Vector2(cos(a) * 420.0, sin(a) * 200.0 - randf_range(200, 700)), randf_range(0.6, 1.3))
			_strike(position + Vector2(0, 10), 138.0, 12.0, "burst")
		"throw:grab":
			_say("break_wood", -6.0)
			for q in ring:
				if q["k"] == "stall":
					q["gone"] = 6.0
		"throw:loose":
			_say("punchWhoosh", 2.0)
			_say("fire", -2.0)
			fx.kick(2.5)
			_loose_stall()
		"fists:land":
			_land_fists()
		"draw:blow":
			_say("fire", 3.0)
			_say("chained_roar", -2.0)
			_blow = 1.0
			_step = 0.0
			_run = 0.0
			_scorched = false
			_from_mouth = 0.0
		"fall:down":
			_say("slam", 0.0)
			fx.kick(3.6)
			for i in 12:
				before.gout(joint(i % 2) + Vector2(randf_range(-30, 30), 0), Vector2(randf_range(-160, 160), randf_range(-60, 0)), 1.0, 2, -9.0, 20.0, 0.5)
		"torn:claw":
			_say("slam", 0.0)
			fx.kick(5.0)
		"torn:gone":
			body.visible = false


func _say(name: String, db: float) -> void:
	if main.sfx != null:
		main.sfx.play(name, db)


func _burst_of(p: Vector2, n: int, fast: float) -> void:
	for i in n:
		var a := randf() * TAU
		before.gout(p + Vector2(cos(a) * 30.0, sin(a) * 14.0), Vector2(cos(a), sin(a) * 0.5) * randf_range(0.3, 1.0) * fast + Vector2(0, -fast * 0.4), randf_range(0.45, 0.85), 0, 0.0, 60.0, 0.05, 0.8 if i % 3 == 0 else 0.55)
	for i in n * 2:
		var a := randf() * TAU
		before.spark(p, Vector2(cos(a), sin(a) * 0.6) * randf_range(0.4, 1.6) * fast + Vector2(0, -fast * 0.7), randf_range(0.5, 1.2))


## What stands within `r` dots of a place on the ground is hurt and thrown from it. Pictures only: he is never let die of it.
func _strike(p: Vector2, r: float, dmg: float, kind := "") -> bool:
	if quiet or hero_safe:
		return false
	if fight != null:
		return fight.struck_by(kind, {"kind": 0, "at": p, "r": r})
	if hero == null or hero.life <= 0.0:
		return false
	var h: Vector2 = Iso.to_screen(hero.world.x, hero.world.y)
	var o := h - p
	if Vector2(o.x, o.y * 1.9).length() > r:
		return false
	var w: Vector2 = Iso.to_world(o if o.length() > 4.0 else Vector2(-side, 0.4)).normalized()
	hero.hurt(dmg, true)
	hero.knock(w, 2.6)
	main.fx.hold_for(0.1)
	return true


func _land_fists() -> void:
	var p := (joint(0) + joint(1)) / 2.0 + Vector2(0, 8)
	_say("colossus_smash", 2.0)
	_say("explode", 0.0)
	main.fx.kick(7.0)
	main.fx.hold_for(0.1)
	# (its cracks lie on the stones, under all that stands)
	var c := Sprite2D.new()
	c.texture = load(DIR + "crack.png")
	c.material = Fires.Kit.mat(Vector2.ONE)
	(c.material as ShaderMaterial).shader = _still_cells()
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	c.position = (position + p).round()
	c.set_meta("t", 0.0)
	town.under.add_child(c)
	_cracks.append(c)
	# a ring of fire runs out over the stones; sparks and chips go up
	# (it opens from under the fists outward, along the ground: his face and the hero stay in sight)
	for i in 30:
		var a := i * TAU / 30.0
		(before if sin(a) > -0.2 else behind).gout(p + Vector2(cos(a) * 120.0, sin(a) * 40.0), Vector2(cos(a) * 760.0, sin(a) * 300.0) * randf_range(0.78, 1.12), randf_range(0.4, 0.62), 0, 0.0, 14.0, 0.1, 0.72)
	for i in 6:
		var k := -1.0 if i % 2 else 1.0
		before.gout(p + Vector2(k * randf_range(110, 150), 0), Vector2(k * randf_range(120, 260), randf_range(-420, -240)), 0.6, 0, 0.0, 30.0, 0.1, 0.66)
	for i in 60:
		var a := randf() * TAU
		before.spark(p + Vector2(randf_range(-80, 80), 0), Vector2(cos(a) * 340.0, sin(a) * 120.0 - randf_range(160, 520)), randf_range(0.6, 1.3))
	_strike(position + (Vector2(-120.0 * side, 113.0) if fight != null else p), 205.0, 18.0, "fists")


var _cracks: Array = []
var _wrecks: Array = []
static var _still: Shader


## (the same shader for one lone picture: its numbers uniforms, not an instance's)
static func _still_cells() -> Shader:
	if _still == null:
		_still = Shader.new()
		_still.code = Fires.CELLS.replace("varying vec4 c;", "uniform vec4 c;").replace("\tc = INSTANCE_CUSTOM;\n", "").replace("if (hole < c.w)", "").replace("0).rgb, 1.0)", "0).rgb, c.w)")
	return _still


# --- THE STALL IN THE AIR: over and over, burning; where it comes down, one more fire he can come out of ---
var aim := Vector2.INF


func _loose_stall() -> void:
	var from := joint(0) * 0.5 + joint(1) * 0.5
	var goal: Vector2 = aim if aim != Vector2.INF else (Iso.to_screen(hero.world.x, hero.world.y) if hero != null else position + Vector2(-side * 300, 60))
	var s := _thing()
	var n := Node2D.new()
	n.add_child(s)
	var fl := Fires.Blaze.new(Vector2.ZERO, 34.0, 4, 77)
	fl.tones = 0
	n.add_child(fl)
	n.add_child(fl.front)
	n.z_index = 1
	town.stands.add_child(n)
	_flown.append({"n": n, "s": s, "fl": fl, "from": position + from, "to": goal, "t": 0.0, "last": 0.7, "side": side})


func _flying(dt: float) -> void:
	for c in _cracks:
		c.set_meta("t", c.get_meta("t") + dt)
		var u: float = c.get_meta("t")
		(c.material as ShaderMaterial).set_shader_parameter("c", Vector4(0, 0, -maxf(0.0, u - 0.5) * 3.2, clampf(3.4 - u * 0.8, 0.0, 1.0)))
		if u > 4.5:
			c.queue_free()
	_cracks = _cracks.filter(func(c): return c.get_meta("t") <= 4.5)
	for q in _flown:
		q["t"] += dt
		var u: float = minf(1.0, q["t"] / q["last"])
		var p: Vector2 = (q["from"] as Vector2).lerp(q["to"], u) - Vector2(0, 96.0 * 4.0 * u * (1.0 - u))
		q["n"].position = p
		_place_of(q["s"], "fly_%d" % (int(q["t"] * 17.0) % 8), Vector2.ZERO, q["side"])
		q["fl"].position = Vector2(0, 26)
		q["fl"].front.position = Vector2(0, 40)
		q["fl"].power = 1.0
		var o := p - position
		before.gout(o + Vector2(randf_range(-40, 40), randf_range(-30, 30)), Vector2(randf_range(-30, 30), -20), 0.6, 0, 0.0, 40.0, 0.1)
		before.spark(o, Vector2(randf_range(-120, 120), randf_range(-160, 40)), 0.8)
		if u >= 1.0:
			_crashed(q)
	_flown = _flown.filter(func(q): return q["t"] < q["last"])


func _crashed(q: Dictionary) -> void:
	q["n"].queue_free()
	_say("break_wood", 3.0)
	_say("explode", 1.0)
	_say("break_pottery", 0.0)
	main.fx.kick(6.0)
	var p: Vector2 = q["to"]
	_burst_of(p - position, 26, 460.0)
	_strike(p, 150.0, 16.0, "stall")
	# the wreck: on its side, and burning
	var w := _thing()
	_place_of(w, "fly_3", Vector2.ZERO, q["side"])
	var n := Node2D.new()
	n.position = p.round()
	w.position.y += -34.0
	w.material = _sunk()
	n.add_child(w)
	town.stands.add_child(n)
	_wrecks.append(n)
	var d := _door(p - town.arena, 52.0, 8)
	d.tones = 0
	d.power = 1.9
	d.to = 1.0
	d.pace = 0.5
	doors.append(d)
	get_tree().create_timer(1.4).timeout.connect(func(): if is_instance_valid(d) and d != home_fire: d.tones = 1)


## (the wreck charred: its colours drunk by the fire)
static var _char: ShaderMaterial


static func _sunk() -> ShaderMaterial:
	if _char == null:
		_char = ShaderMaterial.new()
		_char.shader = Shader.new()
		_char.shader.code = "shader_type canvas_item;\nvoid fragment() {\n\tvec4 c = texture(TEXTURE, UV);\n\tCOLOR = vec4(c.rgb * vec3(0.5, 0.36, 0.4), c.a);\n}\n"
	return _char


# --- THE BREATH: out of his mouth onto the stones, and down the street ---
var _from_mouth := 0.0
var _run := 0.0


## Which way it runs: from under his mouth toward `aim` (or the hero), on the ground.
func _way() -> Vector2:
	var goal: Vector2 = aim if aim != Vector2.INF else Iso.to_screen(hero.world.x, hero.world.y)
	return goal - position


func _blowing(dt: float) -> void:
	for f in _street:
		f["t"] += dt
		if f["t"] > 0.75:
			f["b"].to = 0.0
		if f["t"] > 1.5:
			f["b"].gone()
	_street = _street.filter(func(f): return f["t"] <= 1.5)
	if _blow <= 0.0:
		_run = 0.0
		return
	if move == "blow" or (move == "draw" and at > 21.0):
		var m := joint(4)
		var w := _way()
		var hits := w.normalized() * 120.0
		_from_mouth += dt * 70.0
		while _from_mouth > 1.0:
			_from_mouth -= 1.0
			var to := hits + Vector2(randf_range(-30, 30), randf_range(-14, 14)) - m
			before.gout(m + to * randf() * 0.25, to * randf_range(2.6, 3.4) , randf_range(0.42, 0.6), 0, 1.0, 10.0)
		_run += dt * 620.0
		var n := w.normalized()
		var across := Vector2(-n.y, n.x * 0.5)
		while _step < _run:
			_step += 34.0
			if _step < (breath_far - 50.0 if fight != null else w.length() + 420.0):
				var wide := 26.0 + _step * 0.07
				var p := position + hits + n * _step
				if fight == null or fight.in_room(p):
					var b := Fires.Blaze.new(p + across * randf_range(-wide, wide), 30.0, 4, int(_step))
					b.one = true
					b.tones = 0
					b.power = 1.7
					b.to = 1.0
					b.white = 0.25
					b.thin = _hides(b.position)
					b.stand_in(town.stands)
					_street.append({"b": b, "t": 0.0})
					if not _scorched and _strike(p, 84.0, 6.0, "breath"):
						_scorched = true
					main.fx.kick(2.2)
					for i in 3:
						before.gout(p - position + Vector2(randf_range(-40, 40), -10), n * 260.0 + Vector2(randf_range(-60, 60), -90), 0.7, 0)
	else:
		_blow = 0.0
		_step = 0.0


## (more lights on the ground, given by his fight: the lanterns he lights again)
var lights: Array = []
var his_light := 0.0
var _step := 0.0
var _scorched := false


# --- INTO ONE FIRE, OUT OF ANOTHER ---
func go_to(b: Fires.Blaze, warn := 0.75) -> void:
	ring_to = 0.0
	if home_fire != null:
		home_fire.to = 1.7
	_say("fire", -2.0)
	play("sink", "sink")
	while body.visible:
		await get_tree().process_frame
	# (the fire he will come out of flares white first)
	b.pace = 3.0
	b.to = 1.9
	_say("fire_pop", 2.0)
	var t := 0.0
	while t < warn:
		var dt := get_process_delta_time()
		t += dt
		b.white = minf(1.0, t / warn * 1.6) * (0.82 + 0.18 * sin(t * 40.0))
		if randf() < dt * 40.0:
			before.spark(b.position - position + Vector2(randf_range(-40, 40), -20), Vector2(randf_range(-60, 60), randf_range(-420, -200)), 0.7)
		await get_tree().process_frame
	b.tones = 0
	stand_at(b.position - town.arena, b)
	if hero != null:
		face(Iso.to_screen(hero.world.x, hero.world.y))
	body.visible = true
	play("burst")
	get_tree().create_tween().tween_property(b, "white", 0.0, 0.2)
	b.pace = 1.0
	b.to = 1.0
	await done("burst")
	ring_to = 1.0


func struck() -> void:
	_hit = 0.12
	_say("chained_hurt", 0.0)
	play("hurt")


# --- THE DEATH: every fire of the square goes into him; he cannot hold it; the lamp has him back ---
var _drink := 0.0
var _pour := 0.0
var _over := 0.0
var _spin := 0.0
var _spun := 0.0
var dead := false


func die() -> void:
	dead = true
	fire_to = 1.0
	ring_to = 1.0
	if fight != null and home_fire != null:
		# (his lamp calls him: down through the stones, and up out of it)
		fire = 1.0
		play("sink", "sink")
		while body.visible:
			await get_tree().process_frame
		stand_at(HEAP, null)
		face(Iso.to_screen(hero.world.x, hero.world.y))
		body.visible = true
	_say("chained_roar", 2.0)
	play("swell", "torn")
	_drink = 0.01
	while move == "swell":
		await get_tree().process_frame
	_drink = 0.0
	# (white, for one held breath; then it takes him)
	_say("explode", 3.0)
	_say("colossus_death_burst", 2.0)
	main.fx.kick(7.0)
	main.fx.hold_for(0.12)
	_hit = 0.1
	for i in 60:
		var a := randf() * TAU
		before.spark(joint(3), Vector2(cos(a), sin(a) * 0.7) * randf_range(200, 700), randf_range(0.6, 1.2))
	for i in 18:
		var a := i * TAU / 18.0
		behind.gout(joint(3), Vector2(cos(a) * 620.0, sin(a) * 420.0), 0.5, 0, 1.0, 20.0, 0.05, 0.6)
	_over = 0.01
	while body.visible:
		await get_tree().process_frame
	_say("gate_fire_out", 3.0)
	# the lamp, thrown off its heap by the last of him, spins on the stones and comes to rest
	lamp_down = true
	lamp.visible = true
	var L0 := town_lamp()
	if L0 != null:
		L0.visible = false
	var from := lamp.position
	var h: Vector2 = Iso.to_screen(hero.world.x, hero.world.y) if hero != null else from + Vector2(-132, 40)
	var to := h + (from - h).normalized() * 52.0 + Vector2(0, 6)
	if from.distance_to(h) < 110.0:
		to = from + (h - from).normalized() * 74.0
	var L: Sprite2D = lamp.get_child(0)
	_spin = 26.0
	# (it leaps, leaps again, and rolls to the hero's feet)
	for hop in [[0.4, 84.0, 0.5], [0.26, 30.0, 0.78], [0.62, 0.0, 1.0]]:
		var t := 0.0
		var a: Vector2 = lamp.position
		var b: Vector2 = from.lerp(to, hop[2])
		while t < hop[0]:
			var dt := get_process_delta_time()
			t += dt
			_spun += dt * (_spin if hop[1] > 0.0 else 15.0)
			var u: float = minf(1.0, t / hop[0])
			lamp.position = a.lerp(b, u if hop[1] > 0.0 else 1.0 - (1.0 - u) * (1.0 - u)).round()
			var base := lerpf(-34.0, 0.0, clampf(lamp.position.distance_to(from) / maxf(1.0, to.distance_to(from)) * 2.2, 0.0, 1.0))
			_place_of(L, "lamp_%d" % posmod(int(_spun), 12), Vector2(0, base - 4.0 * hop[1] * u * (1.0 - u)), 1.0)
			await get_tree().process_frame
		if hop[1] > 0.0:
			_say("coin", 2.0)
			_say("anvil", -16.0)
	_spin = 8.0
	while _spin > 0.6:
		var dt := get_process_delta_time()
		_spin *= exp(-dt * 2.2)
		_spin -= dt * 1.4
		_spun += dt * _spin
		_place_of(L, "lamp_%d" % posmod(int(_spun), 12), Vector2(0, -1.0 if posmod(int(_spun * 2.0), 2) and _spin < 7.0 else 0.0), 1.0)
		await get_tree().process_frame
	_say("click", 0.0)
	# (and quietly the town's lanterns burn again, from the lamp outward)
	await get_tree().create_timer(0.7).timeout
	night_to = 0.0
	lamps_to = 1500.0
	lamps_pace = 520.0


func _drinking(dt: float) -> void:
	if body.visible and (move == "swell" and _drink > 0.35 or move == "torn"):
		# (it breaks out of the cracks in him, upward, and takes his smoke with it)
		_pour += dt * (16.0 + minf(30.0, _drink * 18.0) if move == "swell" else 46.0)
		while _pour > 1.0:
			_pour -= 1.0
			var k := randf()
			var p := joint(3) + Vector2(randf_range(-115, 115), randf_range(-70, 70)) if k < 0.7 else (joint(2) + Vector2(randf_range(-40, 40), randf_range(-20, 20)) if k < 0.85 else joint(randi() % 2))
			var o := p.x - joint(3).x
			(before if randf() < 0.45 else behind).gout(p, Vector2(o * 1.6 + randf_range(-60, 60), randf_range(-520, -240)), randf_range(0.5, 0.85), 0, 1.0, 130.0, 0.0, 1.0)
			if randf() < 0.6:
				behind.gout(p + Vector2(0, -50), Vector2(o * 0.8 + randf_range(-40, 40), randf_range(-260, -120)), randf_range(0.9, 1.6), 0, -9.0, 150.0, 0.25)
	if _drink > 0.0:
		_drink += dt
		var c := joint(3)
		for b in doors + burning:
			var o: Vector2 = b.position - position
			# (the near fires first, the far ones last; each is drawn up tall before it goes)
			var when := 0.1 + o.length() / 760.0
			if _drink > when - 0.25 and _drink < when:
				b.pace = 5.0
				b.to = 1.9
			elif _drink >= when and b.to > 0.0:
				b.pace = 2.4
				b.to = 0.0
				_say("fire", -5.0)
			if _drink >= when - 0.1 and b.power > 0.05:
				for k in 2:
					var d := c - o + Vector2(randf_range(-40, 40), randf_range(-40, 40))
					behind.gout(o + Vector2(randf_range(-30, 30), -40), d * 2.75, 0.5, 0 if k else 1, 1.0, 0.0, 0.08, 0.45)
					before.spark(o + Vector2(randf_range(-30, 30), -40), d * 1.7, 0.6, 1, 0.0)
		if randf() < dt * 24.0:
			main.fx.kick(minf(4.0, 0.8 + _drink * 2.0))
	if _over > 0.0:
		_over += dt
		night_to = 1.0
		if body.visible:
			# (what he is made of goes down into the spout before him)
			var hole := Vector2(0, body.position.y)
			for k in 4:
				var a := randf() * TAU
				var p := Vector2(cos(a) * 260.0, sin(a) * 90.0 - 90.0) + hole
				before.spark(p, (hole - p) * 3.2, 0.36, 0, 0.0)
			if randf() < 0.5:
				var a := PI + randf() * PI
				var p := Vector2(cos(a) * 200.0, sin(a) * 110.0 - 40.0) + hole
				behind.gout(p, (hole - p) * 3.0, 0.4, 0, 0.0, 0.0, 0.25, 0.6)
			if randf() < dt * 14.0:
				main.fx.kick(2.0)


# --- THE LIGHT: his, and the market's, on the ground and the walls ---
## Does what burns there stand between the hero and the eye? Then a third of it is left.
func _hides(p: Vector2) -> bool:
	if hero == null:
		return false
	var o: Vector2 = p - Iso.to_screen(hero.world.x, hero.world.y)
	return o.y > -6.0 and o.y < 185.0 and absf(o.x) < 92.0


func _lights(dt: float) -> void:
	for b in doors + burning + _street.map(func(f): return f["b"]) + (fight.ring + fight.gates if fight != null else []):
		b.thin = _hides(b.position)
	_lanterns(dt)
	night = move_toward(night, night_to, dt * 0.7)
	if town.lit.is_empty():
		return
	# (as he comes up out of his fire nothing burns before him; as he stands in it, low)
	if home_fire != null and is_instance_valid(home_fire):
		home_fire.none = move in ["burst", "fall", "low"] and at < 24.0 or move == "low"
	_shine = move_toward(_shine, ((0.35 + 0.65 * fire) * (1.0 + minf(1.0, _drink * 0.6)) * (1.0 if _over <= 0.0 else maxf(0.25, 1.0 - _over * 0.5))) if body.visible else 0.0, dt * 4.0)
	var flick := 1.0 + 0.07 * sin(_t * 13.0) + 0.05 * sin(_t * 31.0)
	var f: Array = [Vector4(position.x, position.y, 470.0, _shine * 1.7 * flick)]
	var hue: Array = [1.0]
	for q in lights:
		f.append(q)
		hue.append(his_light)
	for q in _flown:
		f.append(Vector4(q["n"].position.x, q["n"].position.y + 90.0, 230.0, 0.8))
		hue.append(1.0)
	var all: Array = doors + burning + (fight.ring if fight != null else [])
	# (the hottest first: there are ten lights)
	all.sort_custom(func(a, b): return a.power + a.white + (0.5 if a.tones == 0 else 0.0) > b.power + b.white + (0.5 if b.tones == 0 else 0.0))
	for d in all:
		if f.size() >= 10:
			break
		if d.power < 0.05:
			continue
		f.append(Vector4(d.position.x, d.position.y, 230.0 + d.white * 120.0, minf(1.6, d.power) * (0.85 + d.white * 0.7)))
		hue.append(1.0 if d.tones == 0 else 0.0)
	if _blow > 0.0 and _street.size() and f.size() < 11:
		var s = _street[_street.size() - 1]["b"]
		f[f.size() - 1] = Vector4(s.position.x, s.position.y, 300.0, 1.1)
		hue[f.size() - 1] = 1.0
	# (the last of him, in the lamp: a small light, going out as it comes to rest)
	if dead and not body.visible and f.size() < 10:
		f.append(Vector4(lamp.position.x, lamp.position.y, 210.0, 0.45 + minf(1.1, _spin * 0.1)))
		hue.append(1.0)
	while f.size() < 10:
		f.append(Vector4.ZERO)
		hue.append(0.0)
	for m in town.lit:
		m.set_shader_parameter("fires", PackedVector4Array(f.slice(0, 10)))
		m.set_shader_parameter("hue", PackedFloat32Array(hue.slice(0, 10)))
		m.set_shader_parameter("night", night)
		m.set_shader_parameter("shine", true)
		m.set_shader_parameter("out_at", Vector3(town.arena.x + HEAP.x, town.arena.y + HEAP.y, lamps if lamps < 1499.0 else 1e5))
