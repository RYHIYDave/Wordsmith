## THE BATTLE THAT STOPPED, the snow's first floor (src/art/snow_land.ts, tools/godot_snow_battle.ts: assets/battle/).
##   ITS CARD: portal_run.gd CARDS "battle", in floor 7's place (wild_lands.gd); --place=floor7 --wildland=battle for us.
##   THE GROUND comes in by blocks round him, one byte a dot, coloured by one shader; over the ridge the blocks are clear, and there stands
##   THE BACKDROP: the evening and the mountain, and the far army in three depths, each slower than what is nearer (`_far`).
##   THE THAW goes with him (RING tiles to every side), a little behind him: the same shader lays wet ground over the snow, from where he has
##     been in the last CLOSES seconds: wet, then ice, then frost, then snow. No picture of it but one tile of measures (wet.png).
##   THE ARMY is the floor's monsters, frozen (soldier.gd); `_warm` thaws whom the ring takes, and freezes whom it leaves.
##   THE ARROWS hang (one MultiMesh, their shadows another); the ring or a SHOOT takes them: they shake, and fly on, and where each will
##     come down its own shadow runs to on the snow.
##   THE SHOUTS (land.json `shouts`): CHARGE, SHOOT, HALT, struck by any blow of his (hero.gd _break_props).
extends Node2D

const WildLands := preload("res://scripts/wild_lands.gd")
## HOW A SHOUT LOOKS, not chosen yet, one number (`--shout=N`): 1 the word in ice, 2 the breath as a plume of ice, 3 the voice itself as blades
## of ice (no letters); 0 no shouts at all.
static var SHOUT_LOOK := 3

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/battle/"
const RING := 4.0
const LEAVES := 4.35
## (who is not wholly ice hears him from further off: how near he wakes, how far he follows; the rest go by the ring)
const BANDS := {"half": [7.5, 11.0], "xbow": [6.2, 10.5], "engine": [10.5, 15.0]}
## (a great one the ring's edge only touches takes its time, both ways: seconds, and a hand's breadth of floor)
const LAG_IN := 0.28
const LAG_OUT := 0.9
const BREADTH := 0.45
## THE KNOT: so many at a time come within reach of him; the others stand off this far, going round, till a place is free
const REACH_HIM := 12
const STAND_OFF := 3.55
const CLOSES := 3.0
const HIST := 10
const CAST := Vector2(1.42, 0.36)
## (the way the army charges, over the floor)
const CHARGE := Vector2(0.62, -0.785)
const GRAINS := 1500
## (of a hero of that level: an arrow out of the air, which nobody in particular shot: portal_run.gd HOW HARD IT HITS)
const ARROW_SHARE := 0.05

const Folk := preload("res://scripts/snow/folk.gd")
## (what the five others throw and leave, once one of them is here: folk_fx.gd)
var folk = null
var main = null
var hero = null
var monsters = null
var flats: Node2D
var stands: Node2D
var land := {}
## Where the thaw is now, tiles; and where it has been, the newest first.
var ring := Vector2.ZERO
var broken := 0
var jump := 0.0
var stats := {"thawed": 0, "froze": 0, "struck": 0, "flown": 0, "hit_him": 0, "hit_men": 0, "awake_most": 0}
## THE DRUMMER'S FIGHT on this floor's last field (drummer_fight.gd); while it has the field, this round stands still.
const DrummerFight := preload("res://scripts/snow/drummer_fight.gd")
var fight = null
var _hist: Array = []
var _hist_t := 0.0
var _t := 100.0
var _ground: Node2D
var _mat_g: ShaderMaterial
var _blocks := {}
var _coming := {}
var _all := {}
var _back: Node2D
var _sky: Sprite2D
var _far: Array = []
var _fill: Polygon2D
var _casts: Node2D
var _cast_mat: ShaderMaterial
var _chests := {}
var _grains: MultiMesh
var _grain_mat: ShaderMaterial
var _next_grain := 0
var _arrows: Array = []
var _flying: Array = []
var _am: MultiMesh
var _asm: MultiMesh
var _shouts: Array = []
var _bits: Array = []
var _bits_n: Node2D
var _noise_t := 2.0
var _cuts := {}


func _init() -> void:
	land = JSON.parse_string(FileAccess.get_file_as_string(DIR + "land.json"))
	_cuts = JSON.parse_string(FileAccess.get_file_as_string(DIR + "cuts.json"))
	for b in land["blocks"]:
		_all[Vector2i(int(b[0]), int(b[1]))] = true


const GROUND := """
shader_type canvas_item;
uniform vec4 snow[18] : source_color;
uniform sampler2D wet : filter_nearest, repeat_disable;
uniform vec2 been[10];
uniform float jump = 0.0;
const vec3 EARTH[7] = vec3[7](vec3(0.102, 0.071, 0.149), vec3(0.173, 0.11, 0.173), vec3(0.259, 0.165, 0.204), vec3(0.369, 0.243, 0.243), vec3(0.494, 0.337, 0.275), vec3(0.784, 0.439, 0.353), vec3(0.941, 0.627, 0.439));
const vec3 CAUGHT[7] = vec3[7](vec3(0.165, 0.157, 0.314), vec3(0.227, 0.227, 0.424), vec3(0.329, 0.329, 0.549), vec3(0.478, 0.471, 0.69), vec3(0.659, 0.627, 0.8), vec3(0.847, 0.769, 0.863), vec3(1.0, 0.941, 0.918));
varying vec2 world;
void vertex() { world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	int d = int(texture(TEXTURE, UV).r * 255.0 / 12.0 + 0.5) - 1;
	if (d < 0) discard;
	vec3 c = snow[d].rgb;
	vec2 p = floor(world);
	if (jump > 0.0 && d > 3) {
		// (THE FIRST BEAT: the snow leaps off the whole field, in clods, their shade under them, and falls)
		float hop = sin(jump * 3.1416);
		vec2 g = floor(p / 2.0) * 2.0;
		ivec2 high = ivec2(int(mod(g.x, 512.0)), 256 + int(mod(g.y + 34.0 * hop, 256.0)));
		ivec2 low = ivec2(int(mod(g.x, 512.0)), 256 + int(mod(g.y - 5.0, 256.0)));
		float lim = 0.75 - 0.115 * min(1.0, hop * 1.5);
		if (texelFetch(wet, high, 0).r > lim) c = texelFetch(wet, high - ivec2(0, 3), 0).r > lim ? snow[10].rgb : snow[8].rgb;
		else if (texelFetch(wet, low, 0).r > lim) c = snow[max(2, d - 4)].rgb;
	}
	// (the nearest in time of the places the thaw has been that reaches here)
	vec2 far = (p - been[0]) / vec2(260.0, 130.0);
	vec2 far9 = (p - been[9]) / vec2(260.0, 130.0);
	vec2 far5 = (p - been[5]) / vec2(260.0, 130.0);
	if (min(dot(far, far), min(dot(far9, far9), dot(far5, far5))) < 4.0) {
		ivec2 q = ivec2(int(mod(p.x, 512.0)), int(mod(p.y, 256.0)));
		float n = texelFetch(wet, q + ivec2(512, 0), 0).r;
		float t = -1.0;
		float edge = 9.0;
		for (int i = 0; i < 10; i++) {
			vec2 o = (p - been[i]) / vec2(181.0, 90.5);
			// (where he was a while ago it has closed in from its edge: the way behind him runs out thin)
			float e = length(o) * (1.0 + float(i) * 0.115) + (n - 0.5) * (0.5 - float(i) * 0.03);
			if (e < 1.05) { t = float(i) / 9.0; edge = e; break; }
		}
		if (t >= 0.0) {
			bool shut = d < 5;
			float isle = texelFetch(wet, q + ivec2(0, 256), 0).r;
			if (edge > 0.93) {
				// (the snow's broken lip: in its own blue shade, and only where it looks at the sun a thin line of light)
				vec2 o = normalize((p - been[int(t * 9.0 + 0.5)]) / vec2(181.0, 90.5));
				if (edge < 0.99 && t < 0.45) c = snow[shut ? 1 : 3 + int(n * 1.5)].rgb;
				else if (edge < 1.02 && dot(o, vec2(0.93, 0.36)) > 0.45 && !shut) c = snow[9].rgb;
			}
			else if (edge > 0.93 - isle * 0.5) {
				// (SLUSH: grey and blue, and the brown ground coming through it in torn patches)
				float s = isle * 0.7 + n * 0.3;
				if (t > 0.3) c = s > 0.55 ? snow[d].rgb : snow[shut ? 2 : (s > 0.45 ? 6 : 5)].rgb;
				else c = s > 0.62 ? snow[shut ? 3 : 6].rgb : (s > 0.5 ? snow[shut ? 2 : 4].rgb : (s > 0.43 ? mix(snow[2].rgb, EARTH[2], 0.5) : EARTH[1 + int(n * 1.9)]));
			}
			else {
				float need = 0.82 - edge * 0.3;
				if (edge > 0.52 && isle > need) c = snow[isle < need + 0.03 ? 3 : (shut ? 4 : (isle > need + 0.1 ? 7 : 5))].rgb;
				else {
					int k = int(texelFetch(wet, q, 0).r * 255.0 / 32.0 + 0.5);
					if (shut) k = max(0, k - 1);
					c = EARTH[k];
					float age = t + (n - 0.5) * 0.3 * min(1.0, t * 9.0);
					if (age > 0.12) {
						float frost = texelFetch(wet, q + ivec2(512, 256), 0).r;
						if (frost < age * 1.3 - 0.12) c = frost < age * 1.3 - 0.26 ? snow[d].rgb : snow[shut ? 3 : 6].rgb;
						else c = CAUGHT[frost > 0.99 ? 6 : clamp(int(float(k) * 0.8 + age * 1.6), 0, 5)];
					}
				}
			}
			// (the last of it goes under the snow)
			if (t > 0.85 && n > 0.45) c = snow[d].rgb;
		}
	}
	COLOR = vec4(c, 1.0);
}
"""


static func _mat(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	return m


func lay(ground: Node2D, map) -> void:
	_make_back(ground)
	_ground = Node2D.new()
	ground.add_child(_ground)
	_mat_g = _mat(GROUND)
	var tones := PackedColorArray()
	for c in land["snow"]:
		tones.append(Color(c))
	while tones.size() < 18:
		tones.append(Color.WHITE)
	_mat_g.set_shader_parameter("snow", tones)
	_mat_g.set_shader_parameter("wet", load(DIR + "wet.png"))
	_casts = Node2D.new()
	_cast_mat = _mat("shader_type canvas_item;\nvoid fragment() { if (texture(TEXTURE, UV).r < 0.002 || texture(TEXTURE, UV).a < 0.5) discard; COLOR = vec4(0.24, 0.27, 0.56, 0.55); }")
	_casts.material = _cast_mat
	_casts.draw.connect(_draw_casts)
	flats.add_child(_casts)
	_make_arrows()
	_lay_things()
	_lay_chests(map)
	_make_grains()
	_make_shouts()


func begin() -> void:
	ring = hero.world
	for i in HIST:
		_hist.append(ring)
	_stream(true)
	_place_back()
	fight = DrummerFight.new()
	add_child(fight)
	fight.lay(self)
	_lay_folk()
	var loot = main.loot
	var pool: Array = loot.drops_at(loot.power()).filter(func(w): return loot.pics.has("word:" + str(w)))
	if not pool.is_empty():
		loot._word(Vector2(land["word"][0], land["word"][1]), str(pool.pick_random()), true)


## (THE BOSS DOOR) Whether one is of the Drummer's own men.
func his(m) -> bool:
	return fight != null and fight.men.has(m)


## (THE BOSS DOOR) Where one comes onto his field: on the way, so far before him that he still stands in his ice.
func at_his_door() -> Vector2:
	var him := Vector2(land["spots"]["boss"][0], land["spots"]["boss"][1])
	for p in land["way"]:
		if Vector2(p[0], p[1]).distance_to(him) < 15.0:
			return Vector2(p[0], p[1])
	return him


func _process(dt: float) -> void:
	if fight != null and fight.on:
		return
	_t += dt
	_grain_mat.set_shader_parameter("now", _t)
	if hero == null or not is_instance_valid(hero) or monsters == null or _hist.is_empty():
		return
	_stream()
	_place_back()
	if hero.world.distance_to(ring) > 8.0:
		ring = hero.world
	ring = ring.lerp(hero.world, 1.0 - exp(-dt * 5.5))
	_hist_t += dt
	if _hist_t >= CLOSES / HIST:
		_hist_t = 0.0
		_hist.push_front(ring)
		_hist.resize(HIST)
	_hist[0] = ring
	var been := PackedVector2Array()
	for p in _hist:
		been.append(Iso.to_screen(p.x, p.y))
	_mat_g.set_shader_parameter("been", been)
	_warm(dt)
	_turns(dt)
	_clear_him(dt)
	_still = _still + dt if hero.world.distance_to(_stood) < 0.7 else 0.0
	if _still == 0.0:
		_stood = hero.world
	_fly(dt)
	_bits_go(dt)
	_casts.queue_redraw()
	for i in _chests:
		var q: Array = _chests[i]
		if int(q[0]["state"]) != 0 and q[1].region_rect.position.x == 0.0:
			q[1].region_rect.position.x = 56.0
	_noise(dt)


# --- the army ---

func _warm(dt: float) -> void:
	var awake := 0
	for m in monsters.list:
		if not is_instance_valid(m) or m.dead or not m.kind.begins_with("snow_"):
			continue
		var s = m.h2
		var d2: float = m.world.distance_squared_to(ring)
		var k: String = m.kind.substr(5)
		var big: bool = k in Folk.KINDS and s is Folk
		if s.frozen:
			var r: float = BANDS[k][0] if BANDS.has(k) and big else RING
			s.warm = s.warm + dt if d2 < r * r else 0.0
			if s.halted <= 0.0 and not s.for_good and hero.alive and s.warm > 0.0 and (not big or s.warm >= LAG_IN or d2 < (r - 0.8) * (r - 0.8)):
				s.thaw(m)
				stats["thawed"] += 1
			continue
		awake += 1
		if not s.charge.is_empty():
			continue
		var out: float = (BANDS[k][1] if BANDS.has(k) and big else LEAVES) + (BREADTH if big else 0.0)
		if d2 < out * out:
			s.calm = 0.0
			s.angry = false
			continue
		# (one struck in his ice comes for as long as the hero is anywhere he might reach)
		s.calm = 0.0 if s.angry and m.world.distance_squared_to(hero.world) < s.REACH * s.REACH else s.calm + dt
		if s.calm > (s.CALM if s.angry else (LAG_OUT if big else 0.12)) and not (s._thawing or s.shiver >= 0.0):
			s.freeze(m)
			stats["froze"] += 1
	stats["awake_most"] = maxi(stats["awake_most"], awake)


## THE FIVE OTHERS where the way has them (land.json `folk`), in their ice, looking down the way he comes.
func _lay_folk() -> void:
	var i := 0
	for q in land.get("folk", []):
		Folk.put(monsters, str(q["k"]), Vector2(q["x"], q["y"]), -CHARGE.rotated((i % 3 - 1) * 0.12), 900 + i)
		i += 1


## THE LAST FIELD: the five others are gone from the floor as its fight begins (their pictures make room for his), and what they threw.
func folk_off(_at: Vector2) -> void:
	for m in monsters.list.duplicate():
		if is_instance_valid(m) and m.h2 is Folk:
			monsters.take_off(m)
	if folk != null:
		for q in folk.stuck:
			q["s"].queue_free()
		for k in ["stuck", "bolts", "balls", "shades", "ways", "bits"]:
			folk.get(k).clear()
	for k in Folk.KINDS:
		monsters._figures.erase("snow_" + k)


## THE HERO FELL IN HIS FIGHT and is up again outside the field (main.gd _retry_wake): the Drummer as the floor laid him, whole, in his ice, and his
## army with him.
func again() -> void:
	fight.leave()
	fight.queue_free()
	fight = DrummerFight.new()
	add_child(fight)
	fight.short = true
	fight.lay(self)
	ring = hero.world
	for i in _hist.size():
		_hist[i] = ring


## SIX AT A TIME: the nearest of the awake have a place by him, and keep it till they fall or he has left them; the great ones take theirs first.
var _turn_t := 0.0
func _turns(dt: float) -> void:
	_turn_t -= dt
	if _turn_t > 0.0:
		return
	_turn_t = 0.2
	var free := REACH_HIM
	var men: Array = []
	for m in monsters.list:
		if not is_instance_valid(m) or m.dead or not m.kind.begins_with("snow_") or m.h2.frozen:
			continue
		var d: float = m.world.distance_to(hero.world)
		if m.h2 is Folk:
			free -= 1 if d < 3.2 else 0
		else:
			men.append([d - (1.1 if m.h2.turn else 0.0), m])
	men.sort_custom(func(a, b): return a[0] < b[0])
	for i in men.size():
		men[i][1].h2.turn = i < maxi(2, free)
	stats["near_most"] = maxi(int(stats.get("near_most", 0)), men.filter(func(q): return q[1].world.distance_to(hero.world) < 2.5).size())


## HE IS SEEN: whoever stands before him on the picture is seen through while he does.
func _clear_him(dt: float) -> void:
	for m in monsters.list:
		if not is_instance_valid(m) or m.dead or not m.kind.begins_with("snow_"):
			continue
		var d: Vector2 = m.position - hero.position
		var over: bool = d.y > 2.0 and d.y < (150.0 if m.kind == "snow_engine" else 62.0) and absf(d.x) < (90.0 if m.kind == "snow_engine" else (46.0 if m.h2 is Folk else 24.0))
		if over or m.modulate.a < 1.0:
			m.modulate.a = move_toward(m.modulate.a, 0.42 if over else 1.0, dt * 5.0)


## A man struck in his ice (soldier.gd step): he and those right beside him are out of it, and come.
func struck_ice(m) -> void:
	stats["struck"] += 1
	# (on the Drummer's field nobody moves but at his beat)
	if fight != null and fight.on:
		m.state = "sleep"
		return
	for o in monsters.list:
		if is_instance_valid(o) and not o.dead and o.kind.begins_with("snow_") and o.h2.frozen and o.world.distance_squared_to(m.world) < 1.9 * 1.9:
			o.h2.halted = 0.0
			o.h2.thaw(o, true)


# --- the shouts ---

func _make_shouts() -> void:
	_bits_n = Node2D.new()
	_bits_n.z_index = 1
	_bits_n.draw.connect(_draw_bits)
	add_child(_bits_n)
	if SHOUT_LOOK == 0:
		return
	_shout_tex = load(DIR + "shouts%d.png" % SHOUT_LOOK)
	var tex := _shout_tex
	for q in land["shouts"]:
		var c: Dictionary = _cuts["shouts"]["%s_%d" % [q["word"], SHOUT_LOOK]]
		var s := Sprite2D.new()
		s.texture = tex
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(c["x"], c["y"], c["w"], c["h"])
		var at := Iso.to_screen(q["x"], q["y"]).round()
		# (among what stands, as deep as the snow under its middle)
		s.position = at + Vector2(100, 6)
		s.offset = Vector2(-c["ax"], -c["ay"]) - Vector2(100, 6)
		stands.add_child(s)
		_shouts.append({"word": str(q["word"]), "at": Vector2(q["x"], q["y"]), "pack": int(q["pack"]), "node": s, "cut": c, "left": true})


var _shout_tex: Texture2D = null


## A blow of his at `at`, `rad` tiles round (hero.gd _break_props): the shout it reaches breaks, and does what it says.
func struck(at: Vector2, rad: float) -> void:
	if folk != null:
		folk.struck(at, rad)
	for q in _shouts:
		if not q["left"]:
			continue
		var a: Vector2 = q["at"] + CHARGE * 0.5
		var b: Vector2 = q["at"] + Vector2(0.69, -0.72) * 5.0
		if Geometry2D.get_closest_point_to_segment(at, a, b).distance_to(at) <= rad + 0.75:
			_break(q, at)
			return


func _break(q: Dictionary, at: Vector2) -> void:
	q["left"] = false
	broken += 1
	var s: Sprite2D = q["node"]
	s.visible = false
	var c: Dictionary = q["cut"]
	var o: Vector2 = s.position + s.offset
	var hit := Iso.to_screen(at.x, at.y) - Vector2(0, 40)
	for y in range(0, int(c["h"]), 13):
		for x in range(0, int(c["w"]), 13):
			var p := o + Vector2(x, y)
			var away := p - hit
			_bits.append({"r": Rect2(c["x"] + x, c["y"] + y, minf(13, c["w"] - x), minf(13, c["h"] - y)), "p": p, "v": Vector2(90 + randf() * 170, -50 - randf() * 120) + away.normalized() * (40 + randf() * 90), "a": 0.0, "w": randf_range(-9, 9), "t": -away.length() / 900.0, "floor": s.position.y + randf_range(-6, 26)})
	main.sfx.play("shatter", -1.0)
	hero.kick(3.0)
	match q["word"]:
		"CHARGE":
			main.sfx.play("boss_roar", -6.0)
			for m in monsters.list:
				if is_instance_valid(m) and not m.dead and m.kind == "snow_spear" and m.pack_id == q["pack"]:
					m.h2.run_off(m, CHARGE)
		"SHOOT":
			main.sfx.play("volley", -2.0)
			var g := Iso.to_screen(at.x, at.y)
			for a in _arrows:
				if a["is"] == "hangs" and absf(a["p"].x - g.x) < 760.0 and absf(a["p"].y - g.y) < 420.0:
					_loose(a, true)
		"HALT":
			main.sfx.play("frost", 0.0)
			for m in monsters.list:
				if is_instance_valid(m) and not m.dead and m.kind.begins_with("snow_") and m.world.distance_to(at) < 10.0:
					if m.h2.frozen:
						m.h2.halted = 3.0
					else:
						m.h2.freeze(m, 3.0)


func _bits_go(dt: float) -> void:
	if _bits.is_empty() and _breaths.is_empty():
		return
	for b in _breaths:
		b["t"] += dt
		b["p"] += b["v"] * dt * (1.0 - b["t"]) + Vector2(0, -16.0 * dt)
	_breaths = _breaths.filter(func(b): return b["t"] < 0.8)
	for b in _bits:
		b["t"] += dt
		if b["t"] > 0.0:
			b["v"].y += 620.0 * dt
			b["p"] += b["v"] * dt
			b["a"] += b["w"] * dt
			if b["p"].y > b["floor"] and b["v"].y > 0.0:
				b["p"].y = b["floor"]
				b["v"] = Vector2(b["v"].x * 0.35, -b["v"].y * 0.2)
				b["w"] *= 0.4
	_bits = _bits.filter(func(b): return b["t"] < 1.5)
	_bits_n.queue_redraw()


func _draw_bits() -> void:
	_draw_breaths()
	_bits_n.draw_set_transform(Vector2.ZERO)
	for b in _bits:
		_bits_n.draw_set_transform((b["p"] as Vector2).round() + b["r"].size / 2.0, snappedf(b["a"], 0.4), Vector2.ONE)
		_bits_n.draw_texture_rect_region(_shout_tex, Rect2(-b["r"].size / 2.0, b["r"].size), b["r"], Color(1, 1, 1, clampf((1.5 - b["t"]) * 3.0, 0.0, 1.0)))


# --- the arrows ---

func _quad(w: float, h: float) -> ArrayMesh:
	var v := PackedVector2Array([Vector2(-w / 2, -h / 2), Vector2(w / 2, -h / 2), Vector2(-w / 2, h / 2), Vector2(w / 2, h / 2)])
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = v
	a[Mesh.ARRAY_TEX_UV] = PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(0, 1), Vector2(1, 1)])
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLE_STRIP, a)
	return m


func _make_arrows() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	for q in land["swarms"]:
		for i in int(q["n"]):
			var p := Vector2(q["x"] + rng.randf_range(-1, 1) * 260.0, q["y"] + (rng.randf() + rng.randf() - 1.0) * 130.0)
			_arrows.append({"p": p, "h": rng.randf_range(96, 140), "turn": rng.randf_range(-0.36, -0.12), "is": "hangs", "t": 0.0, "wait": rng.randf_range(0.3, 0.75), "i": _arrows.size()})
	var tex: Texture2D = load(DIR + "arrow.png")
	for k in 2:
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_2D
		mm.mesh = _quad(28, 7) if k == 0 else _quad(25, 2)
		mm.instance_count = _arrows.size()
		var n := MultiMeshInstance2D.new()
		n.multimesh = mm
		if k == 0:
			_am = mm
			n.texture = tex
			n.z_index = 1
			add_child(n)
		else:
			_asm = mm
			n.modulate = Color(0.24, 0.27, 0.56, 0.75)
			flats.add_child(n)
	for a in _arrows:
		_set_arrow(a)


func _set_arrow(a: Dictionary) -> void:
	var p: Vector2 = a["p"]
	var h: float = a["h"]
	if a["is"] == "gone":
		_am.set_instance_transform_2d(a["i"], Transform2D(0.0, Vector2(-1e6, 0)))
		_asm.set_instance_transform_2d(a["i"], Transform2D(0.0, Vector2(-1e6, 0)))
		return
	_am.set_instance_transform_2d(a["i"], Transform2D(a["turn"], (p - Vector2(0, h)).round()))
	_asm.set_instance_transform_2d(a["i"], Transform2D(-0.2, (p + CAST * h).round()))


var _still := 0.0
var _stood := Vector2.INF
func _loose(a: Dictionary, now := false) -> void:
	a["is"] = "shakes"
	a["t"] = a["wait"] * (0.5 if now else 1.0)
	_flying.append(a)
	stats["flown"] += 1


func _fly(dt: float) -> void:
	var r := Iso.to_screen(ring.x, ring.y)
	for a in _arrows:
		if a["is"] == "hangs" and absf(a["p"].x - r.x) < 181.0 and absf(a["p"].y - r.y) < 90.0:
			_loose(a)
	var landed := 0
	for a in _flying:
		match a["is"]:
			"shakes":
				a["t"] -= dt
				_set_arrow(a)
				if fmod(a["t"], 0.08) > 0.04:
					_am.set_instance_transform_2d(a["i"], Transform2D(a["turn"] + 0.09, (a["p"] - Vector2(0, a["h"])).round()))
				if a["t"] <= 0.0:
					a["is"] = "flies"
					a["t"] = 0.0
					a["from"] = a["p"]
					a["high"] = a["h"]
					a["by"] = Vector2(400, -72)
					# (one who stands still is where they come down: two in three of those over or behind him; its shadow runs to him before it)
					var him: Vector2 = Iso.to_screen(hero.world.x, hero.world.y) - a["p"]
					if _still > 0.45 and a["i"] % 3 != 0 and him.x > -50.0 and him.length() < 620.0:
						a["by"] = him + Vector2(randf_range(-26, 26), randf_range(-13, 13))
					grains(a["p"] - Vector2(0, a["h"]), 3, 40.0)
			"flies":
				# (on, along the charge, nosing over; its shadow runs ahead to where it will come down)
				a["t"] += dt
				var k: float = minf(1.0, a["t"] / 0.85)
				a["p"] = a["from"] + a["by"] * k
				a["h"] = maxf(4.0, a["high"] * (1.0 + 0.25 * k - 1.25 * k * k))
				a["turn"] = lerpf(-0.22, 0.42, k)
				_set_arrow(a)
				if k >= 1.0:
					a["is"] = "stuck"
					a["t"] = 5.0 + randf() * 3.0
					a["turn"] = 0.75
					# (its head in the snow: what stands of it comes to his knee)
					a["h"] = 6.0
					_set_arrow(a)
					landed += 1
					_land(a)
			"stuck":
				a["t"] -= dt
				if a["t"] <= 0.0:
					a["is"] = "gone"
					_set_arrow(a)
	if landed > 0:
		main.sfx.play("arrowLand", -8.0)
	_flying = _flying.filter(func(a): return a["is"] != "gone")


## So much of a hero of the level he is on, before his armour: what hurts him here and is no one's own blow.
func share_of_him(k: float) -> float:
	var P := preload("res://scripts/portal_run.gd")
	var n: int = P.level_of(main) if P.active(main) else int(main.map.depth)
	return k * P.whole(main, n, hero) / (1.0 - P._at(P.CUT, n))


func _land(a: Dictionary) -> void:
	var w := Iso.to_world(a["p"])
	grains(a["p"], 4, 50.0)
	if hero.alive and hero._invuln <= 0.0 and hero._act != "lunge" and w.distance_to(hero.world) < 0.55:
		stats["hit_him"] += 1
		hero.hurt_by(share_of_him(ARROW_SHARE), "phys", [], {}, null, w)
	for m in monsters.list:
		# (one in his ice turns it: nobody far ahead is woken by an arrow)
		if is_instance_valid(m) and not m.dead and m.world.distance_squared_to(w) < 0.2 and not (m.kind.begins_with("snow_") and m.h2.frozen):
			stats["hit_men"] += 1
			m.hurt(16.0)
			return


# --- ice and snow thrown up ---

const GRAIN := """
shader_type canvas_item;
uniform float now = 0.0;
varying flat vec4 c;
void vertex() {
	float t = now - INSTANCE_CUSTOM.x;
	float life = 0.35 + abs(INSTANCE_CUSTOM.w) * 0.45;
	float on = t >= 0.0 && t < life ? 1.0 : 0.0;
	float big = INSTANCE_CUSTOM.w > 0.86 ? 6.0 : (INSTANCE_CUSTOM.w > 0.5 ? 4.0 : 2.0);
	VERTEX = on * (VERTEX * big + floor(vec2(INSTANCE_CUSTOM.y * t, INSTANCE_CUSTOM.z * t + 210.0 * t * t)));
	c = vec4(mod(INSTANCE_CUSTOM.w * 37.0, 1.0) > 0.45 ? vec3(1.0, 0.95, 0.91) : (INSTANCE_CUSTOM.w > 0.5 ? vec3(0.62, 0.58, 0.89) : vec3(0.95, 0.78, 0.72)), 1.0);
}
void fragment() { COLOR = c; }
"""


func _make_grains() -> void:
	_grains = MultiMesh.new()
	_grains.transform_format = MultiMesh.TRANSFORM_2D
	_grains.use_custom_data = true
	_grains.mesh = _quad(1, 1)
	_grains.instance_count = GRAINS
	for i in GRAINS:
		_grains.set_instance_custom_data(i, Color(-1000, 0, 0, 0))
	_grain_mat = _mat(GRAIN)
	var n := MultiMeshInstance2D.new()
	n.multimesh = _grains
	n.material = _grain_mat
	n.z_index = 1
	add_child(n)


func grains(s: Vector2, n: int, force: float, high := 0.0) -> void:
	for i in n:
		_grains.set_instance_transform_2d(_next_grain, Transform2D(0.0, (s + Vector2(randf_range(-10, 10), randf_range(-4, 4) - randf() * high)).round()))
		_grains.set_instance_custom_data(_next_grain, Color(_t + randf() * 0.05, randf_range(-1, 1) * force, -randf_range(0.2, 1.0) * force * 1.3, randf()))
		_next_grain = (_next_grain + 1) % GRAINS


## His breath as he wakes: a soft heap of steam, gone upward and thinner (seen against the cold: the shader of the grains is not for it).
var _breaths: Array = []
func breath(m) -> void:
	var f: Vector2 = Iso.to_screen(m.face.x, m.face.y).normalized()
	_breaths.append({"p": Iso.to_screen(m.world.x, m.world.y) + Vector2(0, -56) + f * 11.0, "v": f * 26.0, "t": 0.0, "s": randf() * 9.0})


func _draw_breaths() -> void:
	for b in _breaths:
		var k: float = b["t"] / 0.8
		for i in 5:
			var r := (2.0 + 5.5 * sqrt(k)) * (1.0 - 0.14 * i)
			var at: Vector2 = b["p"] + Vector2(sin(b["s"] + i * 2.1) * r * 0.8, -i * 2.2 * k - cos(b["s"] + i * 1.7) * r * 0.35)
			var c := Color(1.0, 0.94, 0.9) if i > 2 else Color(0.86, 0.78, 0.86)
			_bits_n.draw_rect(Rect2((at - Vector2(r, r * 0.6)).snapped(Vector2(2, 2)), Vector2(r * 2, r * 1.2).snapped(Vector2(2, 2))), Color(c, 0.5 * (1.0 - k)))
			_bits_n.draw_rect(Rect2((at - Vector2(r * 0.65, r * 0.95)).snapped(Vector2(2, 2)), Vector2(r * 1.3, r * 1.9).snapped(Vector2(2, 2))), Color(c, 0.35 * (1.0 - k)))


var _crack_t := 0.0
func bursts(p: Vector2) -> void:
	grains(Iso.to_screen(p.x, p.y), 20, 105.0, 52.0)
	if _t - _crack_t > 0.09:
		_crack_t = _t
		main.sfx.play("break_glass" if randf() < 0.5 else "crystal", -11.0)


# --- the ground, the backdrop, what stands ---

func _stream(now := false) -> void:
	var cam := get_viewport().get_camera_2d()
	var c: Vector2 = Iso.to_screen(hero.world.x, hero.world.y) if now or cam == null else cam.get_screen_center_position()
	var half := get_viewport_rect().size / 2.0 / (cam.zoom if cam != null else Vector2.ONE)
	var size := float(land["block"])
	var a := ((c - half - Vector2(220, 160)) / size).floor()
	var b := ((c + half + Vector2(220, 160)) / size).floor()
	for y in range(int(a.y), int(b.y) + 1):
		for x in range(int(a.x), int(b.x) + 1):
			var k := Vector2i(x, y)
			if _blocks.has(k) or not _all.has(k):
				continue
			var path := DIR + "g_%d_%d.png" % [x, y]
			if now:
				_put(k, load(path))
			elif not _coming.has(k):
				_coming[k] = path
				ResourceLoader.load_threaded_request(path)
	for k in _coming.keys():
		var st := ResourceLoader.load_threaded_get_status(_coming[k])
		if st == ResourceLoader.THREAD_LOAD_LOADED:
			_put(k, ResourceLoader.load_threaded_get(_coming[k]))
			_coming.erase(k)
			break
		elif st != ResourceLoader.THREAD_LOAD_IN_PROGRESS:
			_coming.erase(k)
	var far := Rect2(c - half, half * 2.0).grow(size * 1.1)
	for k in _blocks.keys():
		if not far.intersects(Rect2(Vector2(k) * size, Vector2(size, size))):
			_blocks[k].queue_free()
			_blocks.erase(k)


func _put(k: Vector2i, tex: Texture2D) -> void:
	if _blocks.has(k):
		return
	var s := Sprite2D.new()
	s.texture = tex
	s.centered = false
	s.material = _mat_g
	s.position = Vector2(k) * float(land["block"])
	_ground.add_child(s)
	_blocks[k] = s


## The ridge's line over the screen at `x` (picture pixels), smoothed `wide` to either side.
func ridge(x: float, wide := 0.0) -> float:
	var R: Array = land["ridge"]
	var u := (x - float(land["sx"]) - float(land["ridge_from"])) / float(land["ridge_step"])
	if wide <= 0.0:
		var i := clampi(int(floorf(u)), 0, R.size() - 2)
		return lerpf(R[i], R[i + 1], clampf(u - i, 0.0, 1.0))
	var s := 0.0
	for k in 9:
		s += ridge(x + (k - 4) / 4.0 * wide)
	return s / 9.0


const DEPTHS := [[0.3, 58.0, 0.3], [0.45, 44.0, 0.6], [0.65, 26.0, 1.0]]


func _make_back(on: Node2D) -> void:
	_back = Node2D.new()
	on.add_child(_back)
	_sky = Sprite2D.new()
	_sky.centered = false
	_sky.texture = load(DIR + "sky.png")
	_back.add_child(_sky)
	_fill = Polygon2D.new()
	_fill.color = Color("#cf9fb6")
	_back.add_child(_fill)
	for k in 3:
		var s := Sprite2D.new()
		s.centered = false
		s.texture = load(DIR + "far%d.png" % (k + 1))
		s.texture_repeat = CanvasItem.TEXTURE_REPEAT_ENABLED
		s.region_enabled = true
		_back.add_child(s)
		_far.append(s)


## Each depth as far along as its share of his way, and leaning with the ridge the more the nearer it is.
func _place_back() -> void:
	var cam := get_viewport().get_camera_2d()
	var c: Vector2 = cam.get_screen_center_position() if cam != null else Iso.to_screen(hero.world.x, hero.world.y)
	var half := get_viewport_rect().size / 2.0 / (cam.zoom if cam != null else Vector2.ONE)
	var on := clampf((c.x - float(land["sx"])) / float(land["long"]), 0.0, 1.0)
	var ry := ridge(c.x, 420.0)
	var lean := (ridge(c.x + 520.0, 160.0) - ridge(c.x - 520.0, 160.0)) / 1040.0
	var left := c.x - half.x - 20.0
	var wide := half.x * 2.0 + 40.0
	_back.visible = ry > c.y - half.y - 260.0
	_sky.position = Vector2(left - 380.0 - on * (2048.0 - wide - 400.0), ry - 212.0).round()
	# (the evening goes on over the picture's top)
	if _sky.position.y > c.y - half.y:
		_sky.position.y = lerpf(_sky.position.y, c.y - half.y, 1.0) if _sky.position.y - (c.y - half.y) < 60.0 else _sky.position.y
	for k in 3:
		var D: Array = DEPTHS[k]
		var s: Sprite2D = _far[k]
		var tex := s.texture.get_size()
		s.region_rect = Rect2(floorf(fposmod(c.x * float(D[0]), 1024.0)), 0, wide, tex.y)
		var sl := lean * float(D[2])
		s.transform = Transform2D(Vector2(1, sl), Vector2(0, 1), Vector2(left, ry - float(D[1]) - sl * wide / 2.0).round())
	var top := ry - 38.0
	_fill.polygon = PackedVector2Array([Vector2(left, top - lean * 0.3 * wide / 2.0), Vector2(left + wide, top + lean * 0.3 * wide / 2.0), Vector2(left + wide, ry + 260), Vector2(left, ry + 260)])


func _lay_things() -> void:
	var tex: Texture2D = load(DIR + "things.png")
	for t in land["things"]:
		var c: Dictionary = _cuts["things"][t["k"]]
		var s := Sprite2D.new()
		s.texture = tex
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(c["x"], c["y"], c["w"], c["h"])
		s.position = Vector2(t["x"], t["y"])
		s.offset = Vector2(-c["ax"], -c["ay"])
		stands.add_child(s)


func _lay_chests(map) -> void:
	var tex: Texture2D = load(DIR + "chest.png")
	for p in map.props:
		if p["kind"] != "chest":
			continue
		var s := Sprite2D.new()
		s.texture = tex
		s.centered = false
		s.region_enabled = true
		s.region_rect = Rect2(0, 0, 56, 64)
		s.position = Iso.to_screen(p["x"], p["y"])
		s.offset = Vector2(-28, -48)
		stands.add_child(s)
		_chests[int(p["i"])] = [p, s]


## THE LONG SHADOWS: each one's own picture, laid down over the snow away from the sun.
func _draw_casts() -> void:
	if monsters == null or hero == null:
		return
	var c := Iso.to_screen(hero.world.x, hero.world.y)
	for m in monsters.list:
		if not is_instance_valid(m) or m._sprite == null or not m.visible or m.dead or m._sprite.texture == null:
			continue
		if absf(m.position.x - c.x) > 860.0 or absf(m.position.y - c.y) > 420.0:
			continue
		_casts.draw_set_transform_matrix(Transform2D(Vector2(1, 0), -CAST, m.position))
		_casts.draw_texture(m._sprite.texture, m._sprite.offset)
	_casts.draw_set_transform_matrix(Transform2D.IDENTITY)


# --- the noise ---

## SILENCE at first, but for the wind; with every shout broken more of the battle is heard.
func _noise(dt: float) -> void:
	_noise_t -= dt
	if _noise_t > 0.0:
		return
	if broken == 0:
		_noise_t = randf_range(5.0, 9.0)
		main.sfx.play("breeze", -9.0)
		return
	_noise_t = randf_range(0.7, 1.5) * 5.0 / (broken + 1.0)
	main.sfx.play(["atkShield", "atkSteel", "watch_aggro", "atkSpear", "arrowHit", "swing"][randi() % 6], -24.0 + broken * 1.1)
