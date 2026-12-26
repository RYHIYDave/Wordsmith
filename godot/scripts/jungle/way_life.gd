## WHAT LIVES ALONG THE WAY TO THE TROLL CHIEFTAIN, and what still moves where he has been (jungle/troll_way.gd makes it and steps it). Nothing of it is in anybody's way, nothing of it is
## asked by the rules: a frog that has made its home in his oldest print, fish that stand against the stream, dragonflies, butterflies, a flock that goes up out of the high grass; the stems he has
## broken, that swing the more the later he passed; the last prints, that steam; leaves that come down; late sun between the trunks.
## All of it is thought only near the hero. The little beasts are drawn from the rows of signs below.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Traps := preload("res://scripts/jungle/way_traps.gd")
const TONES := {"o": "1b2a20", "G": "4f8f30", "L": "8cc84a", "D": "2f6430", "B": "e6e2a2", "Y": "f2c444", "K": "14181c", "R": "d8432e", "r": "9c2a2c", "W": "f4ead0", "w": "c8c0a4", "T": "3a8a5c", "g": "5cb04c"}
const FROG := ["..........ooo...", ".........oYKo...", "......oooGYYo...", "....ooLLLGGGGo..", "...oLLLGGGGGGGo.", "..oLGGGGGGGGDDo.", ".oGGGDGGGGGBBBo.", ".oGDDDGGGoBBBo..", ".oDGGGDDooGGo...", "oGGGGGGDoDGGDo..", "ooooooooo.oooo.."]
const HOP := [".............ooo", "...........ooYKo", "........oooLGYYo", "......ooLLGGGGGo", "....ooLLGGGGBBo.", "..ooGGGGGGBBoo..", ".oGGDDGGGDoGGo..", "oGGoooDDoo.oGGo.", "oDo...oGGo..oDo.", "oo.....oGGo..oo.", ".........oo....."]
const BIRD := [
	["....oo........", "...oggo.......", "...ogggo......", "....ogggo.oo..", "TToogggggRRRYo", ".TTTggggRRRRoY", "....oRRRRRo...", "......ooo....."],
	["..............", "..............", "..........oo..", "TTooggggRRRRYo", ".TTTggggRRRRoY", "....oRRRRRo...", "......ooo.....", ".............."],
	["..............", "..........oo..", "TTooRRRRRRRRYo", ".TTTgggRRRRRoY", "....ogggRRo...", "...ogggoo.....", "...oggo.......", "....oo........"]]
## (out of the grass white ones go up, over the stones red)
const WHITE := {"R": "f6f4e6", "g": "cfd8d2", "T": "aab6b4", "Y": "f2b444", "o": "3a4a4e"}
const FLY := [["WW...WW", "WWWoWWW", ".WWoWW.", "..WoW.."], [".WW.WW.", ".WWoWW.", ".WWoWW.", "..WoW.."], ["..WW...", "..WWo..", "..WWo..", "...Wo.."]]
## [where it lands (tiles), how wide there, how long (dots), how strong]
const SHAFTS := [[Vector2(43.6, 133.0), 92.0, 560.0, 0.30], [Vector2(59.4, 133.2), 74.0, 560.0, 0.28], [Vector2(80.6, 131.0), 104.0, 620.0, 0.30], [Vector2(90.8, 136.4), 80.0, 600.0, 0.26],
	[Vector2(75.4, 101.6), 96.0, 600.0, 0.28], [Vector2(83.0, 108.4), 70.0, 560.0, 0.26], [Vector2(46.2, 102.4), 90.0, 600.0, 0.26], [Vector2(56.4, 99.4), 78.0, 560.0, 0.28], [Vector2(43.4, 87.2), 84.0, 560.0, 0.28], [Vector2(50.6, 75.0), 70.0, 520.0, 0.26]]
const SLANT := 1.32
## THE HEAD OF THE STAIR: his fire is lit up there, its light goes over the last landing; and once, as the hero comes up, he himself goes by between it and him: only his shade is seen, as
## high as the trunks it falls on, with one tusk whole and one broken. Told in his own measure: across, and up from his heels (0) to the top of his head (1).
const GLOW := """
shader_type canvas_item;
render_mode unshaded, blend_add;
uniform float t = 0.0;
uniform float strong = 0.0;
varying vec2 at;
float two(vec2 a) { return mod(2.0 * a.x + 3.0 * a.y, 4.0); }
void vertex() { at = VERTEX; }
void fragment() {
	vec2 g = floor(at);
	float r = length(g * vec2(1.0, 1.75)) / 620.0;
	float jump = 0.86 + 0.08 * sin(t * 9.0) + 0.06 * sin(t * 23.0 + 1.0);
	float grid = (4.0 * two(mod(g, 2.0)) + two(floor(mod(g, 4.0) / 2.0)) + 0.5) / 16.0;
	float q = floor(pow(max(0.0, 1.0 - r), 1.6) * jump * 7.0 + grid) / 7.0;
	COLOR = vec4(vec3(1.0, 0.50, 0.16) * 0.34 * q * strong, 1.0);
}
"""
const SHADE := """
shader_type canvas_item;
render_mode unshaded;
uniform float t = 0.0;
uniform float strong = 0.0;
uniform float walk = 0.0;
uniform vec2 here;       // where it is, from the hall's middle, dots
varying vec2 at;
// (the giants it falls on, the nearest first: foot, how thick, how far the shade is thrown aside on it: troll_city_jungle.ts GIANTS)
const vec4 TRUNK[3] = { vec4(-900.0, 400.0, 104.0, -13.0), vec4(-1210.0, 360.0, 90.0, 11.0), vec4(-1010.0, 150.0, 96.0, 34.0) };
float two(vec2 a) { return mod(2.0 * a.x + 3.0 * a.y, 4.0); }
float h1(float x) { return fract(sin(x * 127.1) * 43758.5453); }
float rod(vec2 p, vec2 a, vec2 b, float ra, float rb) { vec2 d = b - a; float k = clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0); return length(p - a - d * k) - mix(ra, rb, k); }
float egg(vec2 p, vec2 a, vec2 r) { return (length((p - a) / r) - 1.0) * min(r.x, r.y); }
void vertex() { at = VERTEX; }
void fragment() {
	vec2 g = floor(at / 2.0) * 2.0 + 1.0;
	vec2 w = here + g;
	// (it ends where the wall stands on the landing, and beside the wall where the ground begins)
	float foot = w.x > -1112.0 ? 373.0 + (w.x + 829.0) * 0.5 : 254.0 - (w.x + 1112.0) * 0.485;
	foot -= 3.0 * h1(floor(w.x / 6.0));
	if (w.y > foot) { discard; }
	float aside = 46.0, full = 0.3;
	bool wall = w.x > -1123.0 && w.y > 173.0 + (w.x + 1123.0) * 0.5;
	if (wall) { aside = 0.0; full = 1.0; }
	else {
		for (int i = 0; i < 3; i++) {
			float u = (w.x - TRUNK[i].x) / TRUNK[i].z;
			if (abs(u) < 1.0 && w.y < TRUNK[i].y + 14.0) {
				// (round the trunk it bends away; in the ridges of its bark its edge is torn)
				aside = TRUNK[i].w + 30.0 * (1.0 - sqrt(1.0 - u * u)) + 5.0 * h1(floor(w.x / 7.0)) + 3.0 * h1(floor(w.x / 7.0) + floor(w.y / 26.0) * 3.0);
				full = 1.0 - 0.35 * u * u;
				break;
			}
		}
	}
	vec2 p = vec2(g.x + aside, -g.y) / 262.0;
	// (thrown by a fire: it jumps a little, the more the higher)
	p.x += (0.010 * sin(t * 11.0) + 0.006 * sin(t * 27.0)) * p.y;
	p.y *= 1.0 + 0.012 * sin(t * 9.0 + 1.0);
	float st = sin(walk), up = max(0.0, st), dn = max(0.0, -st), a = 9.0;
	vec2 h = p - vec2(0.02 * st, 0.012 * abs(st));
	// (legs and feet, his belly, his shoulders, arms that all but reach the ground; his head between his shoulders, his jaw, a tusk like a sickle and the stump of the other, ears, a tuft)
	a = min(a, rod(p, vec2(-0.16, 0.03+0.05*up), vec2(-0.13, 0.28), 0.075, 0.11));
	a = min(a, rod(p, vec2(0.16, 0.03+0.05*dn), vec2(0.13, 0.28), 0.075, 0.11));
	a = min(a, rod(p, vec2(-0.14, 0.02+0.05*up), vec2(-0.255, 0.02+0.06*up), 0.045, 0.035));
	a = min(a, rod(p, vec2(0.14, 0.02+0.05*dn), vec2(0.255, 0.02+0.06*dn), 0.045, 0.035));
	a = min(a, egg(p, vec2(0.02*st, 0.36), vec2(0.285, 0.205)));
	a = min(a, rod(p, vec2(-0.19, 0.55), vec2(0.19, 0.55), 0.125, 0.125));
	a = min(a, rod(p, vec2(-0.29, 0.55), vec2(-0.41-0.02*st, 0.34), 0.095, 0.07));
	a = min(a, rod(p, vec2(-0.41-0.02*st, 0.34), vec2(-0.39-0.05*st, 0.15+0.05*st), 0.07, 0.08));
	a = min(a, egg(p, vec2(-0.39-0.05*st, 0.12+0.05*st), vec2(0.10, 0.08)));
	a = min(a, rod(p, vec2(0.29, 0.55), vec2(0.41-0.02*st, 0.34), 0.095, 0.07));
	a = min(a, rod(p, vec2(0.41-0.02*st, 0.34), vec2(0.39-0.05*st, 0.15-0.05*st), 0.07, 0.08));
	a = min(a, egg(p, vec2(0.39-0.05*st, 0.12-0.05*st), vec2(0.10, 0.08)));
	a = min(a, egg(h, vec2(0.0, 0.775), vec2(0.145, 0.115)));
	a = min(a, egg(h, vec2(0.0, 0.70), vec2(0.185, 0.09)));
	a = min(a, rod(h, vec2(-0.15, 0.665), vec2(-0.285, 0.70), 0.034, 0.034));
	a = min(a, rod(h, vec2(-0.285, 0.70), vec2(-0.335, 0.80), 0.034, 0.026));
	a = min(a, rod(h, vec2(-0.335, 0.80), vec2(-0.285, 0.93), 0.026, 0.003));
	a = min(a, rod(h, vec2(0.15, 0.665), vec2(0.262, 0.695), 0.034, 0.036));
	a = min(a, rod(h, vec2(-0.11, 0.80), vec2(-0.205, 0.865), 0.045, 0.006));
	a = min(a, rod(h, vec2(0.11, 0.80), vec2(0.205, 0.865), 0.045, 0.006));
	a = min(a, rod(h, vec2(-0.02, 0.86), vec2(-0.075, 0.935), 0.03, 0.004));
	a = min(a, rod(h, vec2(0.00, 0.86), vec2(0.035, 0.955), 0.03, 0.004));
	float grid = (4.0 * two(mod(floor(at / 2.0), 2.0)) + two(floor(mod(floor(at / 2.0), 4.0) / 2.0)) + 0.5) / 16.0;
	float k = smoothstep(0.014, -0.014, a) * strong * full;
	COLOR = vec4(0.04, 0.07, 0.13, 0.60 * floor(k * 4.0 + grid) / 4.0);
}
"""
const HEAD_OF_STAIR := Vector2(46.3, 65.4)
## HIS STEP FAR OFF behind the trees: once where the prints begin to be fresh, once in the camp, three of them each; the ground gives a little, and the water in his prints trembles.
const FAR_STEPS := [Vector2(86.6, 127.6), Vector2(67.2, 102.2)]
## (the giants beside it, that his fire lights too: he goes by over them, from the one end to the other; dots from the hall's middle)
const GIANTS := [Vector2(-806, 362), Vector2(-1400, 366)]
const BUTTERFLIES := [[Vector2(41.4, 131.2), "f6c25a"], [Vector2(75.6, 130.8), "f4ead0"], [Vector2(79.2, 137.6), "f6a04a"], [Vector2(88.0, 131.4), "f4ead0"], [Vector2(83.6, 127.4), "f6c25a"], [Vector2(74.0, 107.4), "f6a04a"], [Vector2(84.4, 104.4), "f4ead0"], [Vector2(53.4, 103.6), "f6c25a"]]
## (nothing that flits, for a picture of somebody: check_troll_way.gd `--what=page`)
var still := false
const DRAGONFLIES := [[Vector2(46.0, 130.6), "e4603a"], [Vector2(55.4, 131.2), "e8b03c"], [Vector2(54.8, 137.8), "e4603a"]]
## THE FLOCKS: where they sit unseen, how near he may come, how many
const FLOCKS := [[Vector2(82.6, 137.8), 5.0, 9], [Vector2(41.6, 88.4), 6.5, 5]]

var way            # troll_way.gd
var city           # troll_city.gd
var _t := 0.0
var _low: Node2D
var _frog: Node2D
var _f := {"at": Vector2.ZERO, "from": Vector2.ZERO, "to": Vector2.ZERO, "hop": -1.0, "left": 0, "face": 1.0, "gone": false}
var _fish: Array = []
var _rings: Array = []     # [at (dots), born, how large]
var _birds: Array = []     # {at, way, born, high, gone}
var _went: Array = []
var _heard: Array = []
var _steps: Array = []     # when his far steps fall
var _shook := -9.0
var _leaves: Array = []    # [at, speed, born, lives, kind]
var _stems: Array = []
var _shafts: Array = []
var _runs: Array = []
var _long := 0.0
var _glow: Polygon2D
var _shade: Polygon2D
var _warm: Polygon2D
var _by := -1.0            # how long he has been going by
var _trod := 0
var _wade: Node2D          # the water before whoever stands in it
var _sunk := 0.0
var _was := Vector2.INF
static var _pics := {}


## The picture told by `rows` of signs, each sign a square of 2 dots (as the game's own old pictures have it), once; `other`: signs that have another colour here.
static func _pic(key: String, rows: Array, other := {}) -> ImageTexture:
	if not _pics.has(key):
		var i := Image.create(rows[0].length(), rows.size(), false, Image.FORMAT_RGBA8)
		for y in rows.size():
			for x in rows[y].length():
				if rows[y][x] != ".":
					i.set_pixel(x, y, Color("#" + str(other.get(rows[y][x], TONES[rows[y][x]]))))
		i.resize(i.get_width() * 2, i.get_height() * 2, Image.INTERPOLATE_NEAREST)
		_pics[key] = ImageTexture.create_from_image(i)
	return _pics[key]


static func _r(i: int, k: int) -> float:
	return fposmod(sin(i * 127.1 + k * 311.7) * 43758.5453, 1.0)


func lay(w, c, flat: Node2D, stands: Node2D) -> void:
	way = w
	city = c
	_low = Node2D.new()
	_low.draw.connect(_draw_low)
	flat.add_child(_low)
	_frog = Node2D.new()
	_frog.set_meta("anew", true)
	_frog.draw.connect(_draw_frog)
	stands.add_child(_frog)
	_wade = Node2D.new()
	_wade.set_meta("anew", true)
	_wade.draw.connect(_draw_wade)
	stands.add_child(_wade)
	# (in the oldest print that lies in the sun, before the ford)
	var best := 99.0
	for p in way.head["prints"]:
		var at := Vector2(p[0], p[1])
		if absf(at.x - 43.6) < best and at.x < 46.0 and at.y > 130.0:
			best = absf(at.x - 43.6)
			_f["at"] = at
	_runs = way.head["runs"]
	for i in range(1, _runs.size()):
		_long += Vector2(_runs[i][0], _runs[i][1]).distance_to(Vector2(_runs[i - 1][0], _runs[i - 1][1]))
	for i in 6:
		_fish.append({"l": 27.0 + 3.1 * i + _r(i, 1), "s": (_r(i, 2) - 0.5) * 4.0, "dart": 0.0, "n": i, "long": 22.0 + 12.0 * _r(i, 3)})
	for i in way.head["stems"].size():
		var q: Array = way.head["stems"][i]
		var g := {"at": Vector2(q[0], q[1]), "fresh": float(q[3]), "own": i * 1.7, "push": 0.0, "parts": []}
		for key in ["stem%d" % i, "top%d" % i]:
			if city._movers.has(key):
				var s: Sprite2D = city._movers[key]["steps"][0][0]
				city._prop_shadow(city._movers[key])
				g["parts"].append([s, s.offset, s.position, city._movers[key]["shadow"], Iso.to_screen(q[0], q[1]), Vector2(q[0], q[1])])
		_stems.append(g)
	for i in SHAFTS.size():
		var q: Array = SHAFTS[i]
		var p := Polygon2D.new()
		var wide: float = float(q[1]) * 1.1
		var up := Vector2(-SLANT, -1.0) * float(q[2])
		p.polygon = PackedVector2Array([Vector2(-wide, wide * 0.5), Vector2(wide, wide * 0.5), Vector2(wide, 0), Vector2(wide, 0) + up, Vector2(-wide, 0) + up, Vector2(-wide, 0)])
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = city.SHAFT.replace("0.54", "%.2f" % SLANT).replace("vec3(1.0, 0.84, 0.44)", "vec3(1.0, 0.74, 0.34)").replace("(1.0 - 0.35 * up)", "(1.0 - 0.35 * up) * smoothstep(1.0, 0.65, up)")
		for v in [["cloth", city._smoke.material.get_shader_parameter("cloth")], ["broad", float(q[1])], ["reach", float(q[2])], ["strong", float(q[3])], ["own", 11.0 + i * 37.0]]:
			m.set_shader_parameter(v[0], v[1])
		p.material = m
		p.position = Iso.to_screen(q[0].x, q[0].y)
		p.z_index = 2
		city._air.get_parent().add_child(p)
		_shafts.append(p)
	_glow = _sheet(GLOW, HEAD_OF_STAIR, Rect2(-640, -370, 1280, 740))
	_warm = _sheet(GLOW, Vector2(39.6, 73.0), Rect2(-624, -360, 1248, 720))
	_warm.position.y -= 190.0
	_shade = _sheet(SHADE, Vector2(46, 46), Rect2(-240, -316, 460, 320))


func _sheet(code: String, at: Vector2, r: Rect2) -> Polygon2D:
	var p := Polygon2D.new()
	p.polygon = PackedVector2Array([r.position, Vector2(r.end.x, r.position.y), r.end, Vector2(r.position.x, r.end.y)])
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	p.material = m
	p.position = Iso.to_screen(at.x, at.y)
	p.z_index = 2
	p.visible = false
	city._air.get_parent().add_child(p)
	return p


## His fire over the last landing, and he goes by it once: six steps, the ground gives a little under each; then something very large lies down.
func _step_top(dt: float) -> void:
	var h: Vector2 = way.hero.world
	var near := clampf((82.5 - h.y) / 5.0, 0.0, 1.0) if h.x < 60.0 else 0.0
	_glow.visible = near > 0.0
	if near > 0.0:
		_glow.material.set_shader_parameter("t", _t)
		_glow.material.set_shader_parameter("strong", near)
	_warm.visible = near > 0.0 and _by < 5.2
	if _warm.visible:
		_warm.material.set_shader_parameter("t", _t + 0.4)
		_warm.material.set_shader_parameter("strong", 1.25 * smoothstep(77.5, 74.0, h.y) * smoothstep(5.0, 4.0, _by))
	if _by < 0.0 and h.y < 74.6 and h.x < 60.0:
		_by = 0.0
	if _by < 0.0 or _by > 6.0:
		return
	_by += dt
	var u := _by / 3.9
	# (one looks up after him, a little)
	way.hero.look_up.y = -96.0 * smoothstep(0.0, 0.5, _by) * smoothstep(5.2, 4.0, _by)
	_shade.visible = u < 1.0
	if u < 1.0:
		var M: ShaderMaterial = _shade.material
		M.set_shader_parameter("t", _t)
		M.set_shader_parameter("walk", u * 3.0 * TAU)
		# (heavy on each foot: he gets on by steps, not evenly)
		var on: float = u + 0.012 * sin(u * 3.0 * TAU * 2.0)
		var here: Vector2 = GIANTS[0].lerp(GIANTS[1], on).round() - Vector2(0, roundf(5.0 * absf(sin(u * 3.0 * TAU))))
		_shade.position = city._mid_at + here
		M.set_shader_parameter("here", here)
		M.set_shader_parameter("strong", smoothstep(0.0, 0.12, u) * smoothstep(1.0, 0.88, u))
		if int(u * 6.0) > _trod:
			_trod = int(u * 6.0)
			way.hero.kick(2.5)
			_far_step(1.0)
	elif _trod < 90:
		if _by > 4.6:
			_trod = 90
			way.hero.kick(6.0)
			way.main.sfx.play("jun_lies_down")
			leaves_up(Iso.to_screen(h.x, h.y) + Vector2(0, -260), 14)


func _here(at: Vector2, by := 720.0) -> bool:
	var d: Vector2 = Iso.to_screen(at.x, at.y) - Iso.to_screen(way.hero.world.x, way.hero.world.y)
	return absf(d.x) < by and absf(d.y) < by * 0.62


func step(dt: float) -> void:
	_t += dt
	_step_gate()
	if not way.on(way.hero.world):
		return
	for p in _shafts:
		p.material.set_shader_parameter("t", _t)
	_step_frog(dt)
	_step_fish(dt)
	_step_stems(dt)
	_step_birds()
	_step_far()
	_step_top(dt)
	_step_wade(dt)
	_step_others(_wade.get_parent())
	_low.queue_redraw()


# --- the foot of his hall ---

## NOBODY OF THE WAY GOES INTO HIS HALL: where the stair is behind him and the street begins, whoever came after him stands and looks after him, the small ones run, and no crowd
## begins any more. (He turns back: they are as they were.)
const GATE := 65.5
var _gone_in := false
var _beat := 0
var _after: Array = []   # who came after him


func _step_gate() -> void:
	_beat += 1
	var h: Vector2 = way.hero.world
	var now := h.y < (GATE + 1.5 if _gone_in else GATE) and h.x < 70.0
	if way.monsters == null or not now and not _gone_in or now == _gone_in and _beat % 8 != 0:
		return
	if now and not _gone_in:
		_after = way.monsters.list.filter(func(m): return is_instance_valid(m) and not m.boss and not m.rabble and m.world.y > GATE - 6.0)
	_gone_in = now
	var horde = way.monsters.horde
	if horde != null and now:
		for c in horde.crowds:
			c["state"] = "done"
			c["births"] = []
	if now:
		for m in way.monsters.list:
			if is_instance_valid(m) and m.rabble and not m.dead:
				if not m.seen:
					horde.gone(m)
				else:
					m.wake_up()
					m.runs = maxf(m.runs, 1.5)
	for m in _after:
		if is_instance_valid(m) and not m.dead and (not now or m.state != "act"):
			m.waits = now


# --- the frog ---

func _step_frog(dt: float) -> void:
	if _f["gone"]:
		return
	var h: Vector2 = way.hero.world
	if _f["hop"] < 0.0 and _f["left"] == 0 and h.distance_to(_f["at"]) < 2.4:
		# (into the river, three leaps of it)
		_f["left"] = 3
		way.traps._sound("jun_frog", 1.0, _f["at"])
	if _f["hop"] < 0.0 and _f["left"] > 0:
		_f["hop"] = 0.0
		_f["from"] = _f["at"]
		_f["to"] = _f["at"] + Vector2(1.45, -0.6)
	if _f["hop"] >= 0.0:
		_f["hop"] += dt / 0.34
		if _f["hop"] > 1.2:
			_f["at"] = _f["to"]
			_f["hop"] = -1.0
			_f["left"] -= 1
			_rings.append([Iso.to_screen(_f["at"].x, _f["at"].y), _t, 10.0 if _f["left"] > 0 else 26.0])
			if _f["left"] == 0:
				_f["gone"] = true
				_frog.visible = false
				way.traps._sound("jun_frog_jump", 1.0, _f["at"])
		else:
			_f["at"] = _f["from"].lerp(_f["to"], minf(1.0, _f["hop"]))
	_frog.position = Iso.to_screen(_f["at"].x, _f["at"].y)
	_frog.queue_redraw()


func _draw_frog() -> void:
	var hop: float = _f["hop"]
	if hop >= 0.0 and hop <= 1.0:
		_frog.draw_rect(Rect2(-13, -4, 25, 5), Color(0.08, 0.16, 0.12, 0.4))
		_frog.draw_texture(_pic("hop", HOP), Vector2(-17, -20.0 - 2.0 * roundf(46.0 * hop * (1.0 - hop))))
		return
	_frog.draw_rect(Rect2(-13, -2, 28, 5), Color(0.08, 0.16, 0.12, 0.45))
	_frog.draw_texture(_pic("frog", FROG), Vector2(-16, -20))
	# (it breathes; now and then it shuts its eye)
	if fposmod(_t, 1.3) < 0.5:
		_frog.draw_rect(Rect2(6, -8, 6, 2), Color("#fbf8cc"))
	if fposmod(_t, 3.7) < 0.14:
		_frog.draw_rect(Rect2(4, -18, 4, 2), Color("#4f8f30"))


# --- the river ---

## [where, which way the stream runs there] so far along it.
func _run(l: float) -> Array:
	for i in range(1, _runs.size()):
		var a := Vector2(_runs[i - 1][0], _runs[i - 1][1])
		var b := Vector2(_runs[i][0], _runs[i][1])
		var n := a.distance_to(b)
		if l <= n or i == _runs.size() - 1:
			return [a.lerp(b, l / n), (b - a) / n]
		l -= n
	return [Vector2.ZERO, Vector2.RIGHT]


func _step_fish(dt: float) -> void:
	if not _here(Vector2(50, 134), 1100.0):
		return
	for q in _fish:
		var r := _run(q["l"])
		var at: Vector2 = r[0] + Vector2(-r[1].y, r[1].x) * q["s"]
		q["at"] = at
		q["way"] = -r[1]
		if at.distance_to(way.hero.world) < 2.3 and q["dart"] <= 0.0:
			q["dart"] = 1.0
			q["flee"] = 1.0 if (at - way.hero.world).dot(r[1]) > 0.0 else -1.0
		q["dart"] = maxf(0.0, q["dart"] - dt * 1.1)
		# (it stands against the stream, gives way a little, takes it back)
		q["l"] = clampf(q["l"] + dt * (0.28 * sin(_t * 0.5 + q["n"] * 2.0) + float(q.get("flee", 1.0)) * 7.0 * q["dart"] * q["dart"]), 20.0, _long - 9.0)
		if q["dart"] > 0.0:
			q["way"] = r[1] * q["flee"]
		if _r(int(_t * 60.0), 7 + int(q["n"])) > 0.9992:
			_rings.append([Iso.to_screen(at.x, at.y), _t, 14.0])
	_rings = _rings.filter(func(e): return _t - e[1] < 1.6)


func _draw_low() -> void:
	if way.hero == null or not is_instance_valid(way.hero):
		return
	for q in _fish:
		if not q.has("at") or not _here(q["at"]):
			continue
		var p := Iso.to_screen(q["at"].x, q["at"].y)
		var v: Vector2 = (Iso.to_screen(q["way"].x, q["way"].y)).normalized()
		var n := Vector2(-v.y, v.x)
		var up := PackedVector2Array()
		var dn := PackedVector2Array()
		var L: float = q["long"]
		var fast: float = 5.0 + 16.0 * q["dart"]
		for k in 8:
			var u := k / 7.0
			var wag := sin(_t * fast - u * 4.0 + q["n"]) * u * u * 4.0
			var half: float = [0.6, 2.6, 3.6, 3.6, 2.8, 1.6, 0.9, 3.4][k] * L / 28.0
			var at: Vector2 = p + v * L * (0.5 - u) + n * wag
			up.append(at + n * half)
			dn.append(at - n * half)
		dn.reverse()
		up.append_array(dn)
		_low.draw_colored_polygon(up, Color(0.05, 0.17, 0.21, 0.62))
		# (its back, a shade lighter)
		_low.draw_line(p + v * L * 0.34, p - v * L * 0.12 + n * sin(_t * fast - 2.4 + q["n"]) * 0.8, Color(0.36, 0.60, 0.50, 0.55), 1.0)
	# (his step far off: the water in every print of his shivers, ring in ring)
	var shook := _t - _shook
	if shook < 0.9:
		for p in way.head["prints"]:
			if not _here(Vector2(p[0], p[1]), 640.0):
				continue
			var at := Iso.to_screen(p[0], p[1])
			for j in 2:
				var r := 4.0 + 13.0 * shook - 5.0 * j
				if r < 2.0:
					continue
				var L := PackedVector2Array()
				for i in 13:
					L.append((at + Vector2(cos(i * TAU / 12.0) * r, sin(i * TAU / 12.0) * r * 0.5)).round())
				_low.draw_polyline(L, Color(0.80, 0.93, 0.80, 0.85 * (1.0 - shook / 0.9)), 1.0)
	for e in _rings:
		var u: float = (_t - e[1]) / 1.6
		for j in 2:
			var r: float = e[2] * (0.25 + 1.1 * u) - j * 6.0
			if r < 2.0:
				continue
			for k in 5:
				var a: float = k * TAU / 5.0 + e[1] + j
				var L := PackedVector2Array()
				for i in 5:
					L.append((e[0] + Vector2(cos(a + i * 0.2), sin(a + i * 0.2) * 0.5) * r).round())
				_low.draw_polyline(L, Color(0.78, 0.90, 0.74, 0.9 * (1.0 - u)), 1.0)


## WADING: the hero stands lower where the river is, and the water goes over his legs before him; a ring round him, and one left behind him every other step.
func _step_wade(dt: float) -> void:
	var h = way.hero
	var deep: float = way.wet(h.world) if h._act != "lunge" and way.traps.net["state"] != 1 else 0.0
	var was := _sunk
	_sunk = move_toward(_sunk, 19.0 * deep, dt * 110.0)
	if _sunk > 0.0 or was > 0.0:
		h.wade(roundf(_sunk))
	_wade.visible = _sunk > 1.0
	if not _wade.visible:
		return
	_wade.position = h.position + Vector2(0, 1)
	_wade.queue_redraw()
	if _was.distance_to(h.world) > 0.85:
		_was = h.world
		_rings.append([Iso.to_screen(h.world.x, h.world.y), _t, 24.0])


## (whoever else is in the river: its feet are under water, the water parts before them; one lip to each, sorted with it)
const LIPS := 16
var _lips: Array = []      # [node, whose]


func _step_others(stands: Node2D) -> void:
	var n := 0
	if way.monsters != null and way.hero.world.y > 104.0 and way.hero.world.x < 74.0:
		for m in way.monsters.list:
			if n >= LIPS:
				break
			if not is_instance_valid(m) or m.dead or not m.visible or m.world.x > 64.0 or m.world.y < 108.0 or m.pop > 2.0 or way.wet(m.world) < 0.25:
				continue
			if m.h2 != null and m.h2.has_method("aloft") and m.h2.aloft(m):
				continue
			if n >= _lips.size():
				var q := Node2D.new()
				q.set_meta("anew", true)
				stands.add_child(q)
				_lips.append([q, null])
				q.draw.connect(_draw_lip.bind(n))
			_lips[n][1] = m
			_lips[n][0].visible = true
			_lips[n][0].position = Iso.to_screen(m.world.x, m.world.y).round() + Vector2(0, 1)
			_lips[n][0].queue_redraw()
			n += 1
	for i in range(n, _lips.size()):
		_lips[i][0].visible = false
		_lips[i][1] = null


func _draw_lip(i: int) -> void:
	var m = _lips[i][1]
	var on: Node2D = _lips[i][0]
	if m == null or not is_instance_valid(m):
		return
	var T: Array = way.head["river"]["tones"]
	var deep: float = way.wet(m.world)
	var wide: float = clampf(m.r * 44.0 * m.look, 11.0, 58.0) if m.kind != "crawler" else 27.0
	var own: int = m.id % 97
	# (the old turtle on her feet: round each of the four; else, a stone, round all of her)
	if m.kind == "jungle_turtle" and not m.dead and str(m.h2.a1.get("how", "")) == "up" and m.h2._spin_t() < -0.4:
		var f: Vector2 = [Vector2(1, 0), Vector2(0, -1), Vector2(0, 1), Vector2(-1, 0)][int(m.art.side_of(m.face.x, m.face.y)[0])]
		for q in [Vector2(0.98, 1.0), Vector2(0.82, -1.02), Vector2(-1.0, 1.0), Vector2(-1.1, -0.98)]:
			var o: Vector2 = f * q.x + Vector2(-f.y, f.x) * q.y
			_lip(on, Iso.to_screen(o.x, o.y).round() + Vector2(0, 2), 17.0, own + int(q.x * 40.0), deep, T)
		return
	_lip(on, Vector2.ZERO, wide, own, deep, T)


## One lip of water, its middle at `mid`.
func _lip(on: Node2D, mid: Vector2, wide: float, own: int, deep: float, T: Array) -> void:
	on.draw_set_transform(mid)
	# (the water over its feet: a crescent before it, its edge broken)
	var up := PackedVector2Array()
	var low := PackedVector2Array()
	for k in 13:
		var a := PI * (0.04 + 0.92 * k / 12.0)
		var r := wide * (1.0 + 0.05 * sin(k * 2.3 + own + _t * 3.0))
		up.append(Vector2(cos(a) * r, sin(a) * r * 0.40 - minf(9.0, wide * 0.3)))
		low.append(Vector2(cos(a) * (r + 3.0), sin(a) * (r + 3.0) * 0.42 + 2.0))
	var three := PackedInt32Array()
	for k in 12:
		three.append_array([k, k + 1, k + 13, k + 1, k + 14, k + 13])
	RenderingServer.canvas_item_add_triangle_array(on.get_canvas_item(), three, up + low, PackedColorArray([Color(Color("#" + str(T[3])), 0.86 * minf(1.0, deep * 1.6))]))
	for k in 2:
		var w := wide + 2.0 + (5.0 + wide * 0.12) * k + 1.5 * sin(_t * 3.0 + k + own)
		var many := int(clampf(w * 1.1, 16.0, 60.0))
		for z in many:
			if _r(z + 50 * k + own, int(_t * 4.0 + z * 0.3)) < 0.30 + 0.25 * k:
				continue
			var a := PI * (-0.12 + 1.24 * z / float(many))
			on.draw_rect(Rect2(Vector2(cos(a) * w, sin(a) * w * 0.40 - (minf(8.0, wide * 0.26) if k == 0 else 0.0)).round(), Vector2(3, 1)), Color("#" + str(T[7 if k == 0 else 5])))


func _draw_wade() -> void:
	var T: Array = way.head["river"]["tones"]
	var pale := Color("#" + str(T[7]))
	var mid := Color("#" + str(T[5]))
	# (the water parts round him: a bright broken lip before him, a softer one farther out)
	for k in 2:
		var wide := 15.0 + 9.0 * k + 2.0 * sin(_t * 3.0 + k)
		for i in range(-18, 19):
			var a := PI * 0.5 + i * PI / 26.0
			if _r(i + 50 * k, int(_t * 5.0 + i * 0.3)) < 0.22 + 0.25 * k:
				continue
			var at := Vector2(cos(a) * wide, sin(a) * wide * 0.36 - 1.0).round()
			_wade.draw_rect(Rect2(at, Vector2(3, 1)), pale if k == 0 else mid)


# --- the stems he has broken ---

func _step_stems(dt: float) -> void:
	for g in _stems:
		var near: bool = _here(g["at"], 860.0)
		for q in g["parts"]:
			q[0].visible = near and not city.rests
			if q[3] != null:
				q[3].visible = near
		if not near or g["parts"].size() < 2:
			continue
		if way.hero.world.distance_to(g["at"]) < 1.0:
			g["push"] = minf(1.0, g["push"] + dt * 5.0)
		else:
			g["push"] = maxf(0.0, g["push"] - dt * 0.5)
		var f: float = g["fresh"]
		var a: float = _t * 3.6 + g["own"]
		var amp: float = (1.5 + 9.0 * f * f) * (0.75 + 0.25 * sin(_t * 0.31 + g["own"])) + 7.0 * g["push"]
		var sway: float = amp * sin(a)
		var high: float = 88.0
		var foot: Vector2 = Iso.to_screen(g["at"].x, g["at"].y)
		_lean(g["parts"][0], foot, Vector2(-sway / high, 0.012 * absf(sway)), Vector2.ZERO)
		# (what hangs from it comes after, and swings further)
		var late: float = amp * 2.3 * sin(a - 1.1)
		_lean(g["parts"][1], foot - Vector2(0, high), Vector2(-late / 66.0, 0.0), Vector2(sway, 0.012 * absf(sway) * 6.0).round())


## A picture leaned over: every dot goes `by` for each dot it lies under `about`; and all of it `off`. Its shade with it.
func _lean(q: Array, about: Vector2, by: Vector2, off: Vector2) -> void:
	var s: Sprite2D = q[0]
	var tied: Vector2 = about - q[2]
	var M := Transform2D(Vector2(1, 0), Vector2(by.x, 1.0 + by.y), Vector2.ZERO)
	s.offset = q[1] + M.affine_inverse() * (off - by * tied.y)
	s.transform = Transform2D(M.x, M.y, q[2])
	if q[3] != null:
		q[3].offset = s.offset
		q[3].transform = city._laid(q[4], false, q[5]) * Transform2D(M.x, M.y, q[2] - q[4])


# --- the flocks ---

func _far_step(loud: float) -> void:
	_shook = _t
	way.hero.kick(2.5 * loud)
	way.main.sfx.play("jun_far_step", linear_to_db(loud))


func _step_far() -> void:
	for i in FAR_STEPS.size():
		if not i in _heard and way.hero.world.distance_to(FAR_STEPS[i]) < 2.6:
			_heard.append(i)
			for k in 3:
				_steps.append(_t + 0.2 + 0.95 * k)
	while not _steps.is_empty() and _t >= _steps[0]:
		_steps.pop_front()
		_far_step(0.7)


func _step_birds() -> void:
	for i in FLOCKS.size():
		var q: Array = FLOCKS[i]
		if i in _went or way.hero.world.distance_to(q[0]) > q[1]:
			continue
		_went.append(i)
		way.traps._sound("jun_flock", 1.0, q[0], 20.0)
		for k in q[2]:
			var at: Vector2 = q[0] + Vector2(_r(k, 21 + i) - 0.5, _r(k, 31 + i) - 0.5) * 4.6
			_birds.append({"at": Iso.to_screen(at.x, at.y), "way": Vector2(130.0 + 80.0 * _r(k, 41), -36.0 + 90.0 * (_r(k, 51) - 0.5)), "born": _t + 0.07 * k + 0.1 * _r(k, 61), "up": 95.0 + 60.0 * _r(k, 71), "n": k, "tile": at, "white": i == 0})
	for b in _birds:
		if not b.has("rose") and _t > b["born"]:
			b["rose"] = true
			way.grass.press(b["tile"], 26.0, 0.8, 0.8)
			leaves_up(b["at"] - Vector2(0, 20), 2)
	_birds = _birds.filter(func(b): return _t - b["born"] < 5.0)


func leaves_up(at: Vector2, n: int) -> void:
	for i in n:
		var a := randf() * TAU
		var fast := randf_range(40.0, 170.0)
		_leaves.append([at + Vector2(cos(a), sin(a) * 0.5) * randf_range(4.0, 34.0), Vector2(cos(a) * fast, sin(a) * fast * 0.4 - randf_range(80.0, 240.0)), _t, randf_range(1.0, 1.9), randi() % 4, at.y + randf_range(-10.0, 26.0)])


# --- the air ---

const LEAF := ["e3b254", "74aa38", "e47a38", "a8c446"]


func air(on: Node2D) -> void:
	if way.hero == null or not is_instance_valid(way.hero) or not way.on(way.hero.world):
		return
	var mid: Vector2 = Iso.to_screen(way.hero.world.x, way.hero.world.y)
	_steam(on)
	# (leaves that come down, each over its own place)
	var c := (mid / Vector2(460.0, 360.0)).floor()
	for cy in range(int(c.y) - 1, int(c.y) + 3):
		for cx in range(int(c.x) - 2, int(c.x) + 3):
			for k in 2:
				var n := cx * 57 + cy * 131 + k * 17
				var rate := 0.07 + 0.03 * _r(n, 1)
				var turn := floorf(_t * rate + _r(n, 2))
				var u := fposmod(_t * rate + _r(n, 2), 1.0)
				var foot := Vector2(cx, cy) * Vector2(460.0, 360.0) + Vector2(_r(n + int(turn), 3) * 460.0, _r(n + int(turn), 4) * 360.0)
				var fall := minf(1.0, u / 0.8)
				var p := foot + Vector2(34.0 * sin(fall * 15.0 + n) * (1.0 - fall * 0.6) - 60.0 * (1.0 - fall), -400.0 * (1.0 - fall))
				var wide := 2.0 + 4.0 * absf(sin(fall * 21.0 + n)) if fall < 1.0 else 6.0
				on.draw_rect(Rect2((p / 2.0).round() * 2.0, Vector2(roundf(wide / 2.0) * 2.0, 2)), Color(Color("#" + LEAF[posmod(n, 4)]), minf(1.0, (1.0 - u) * 8.0) * minf(1.0, u * 12.0)))
	for q in _leaves:
		var u: float = _t - q[2]
		var p: Vector2 = q[0] + q[1] * (1.0 - exp(-2.2 * u)) / 2.2 + Vector2(10.0 * sin(u * 9.0 + q[3] * 20.0) * minf(1.0, u), 120.0 * u * u * 0.6)
		p.y = minf(p.y, q[5])
		var wide := 2.0 + 4.0 * absf(sin(u * 13.0 + q[3] * 30.0))
		on.draw_rect(Rect2((p / 2.0).round() * 2.0, Vector2(roundf(wide / 2.0) * 2.0 + 2.0, 2)), Color(Color("#" + LEAF[q[4]]), clampf((q[3] - u) * 3.0, 0.0, 1.0)))
	_leaves = _leaves.filter(func(q): return _t - q[2] < q[3])
	for i in 0 if still else BUTTERFLIES.size():
		_flutter(on, i)
	for i in 0 if still else DRAGONFLIES.size():
		_dart(on, i)
	for b in _birds:
		_bird(on, b)


## The last of his prints still steam: thin threads that curl and part.
func _steam(on: Node2D) -> void:
	for p in way.head["prints"]:
		if float(p[2]) < 0.84 or not _here(Vector2(p[0], p[1])):
			continue
		var at: Vector2 = Iso.to_screen(p[0], p[1])
		var much: float = clampf((float(p[2]) - 0.84) / 0.16, 0.25, 1.0)
		for k in 3:
			var high := (30.0 + 22.0 * _r(k, 5)) * (0.6 + 0.6 * much)
			for i in 13:
				var u := (i + 0.5) / 13.0
				var s: float = u * 6.0 - _t * 1.5 + k * 2.1 + float(p[0])
				var thick: float = 0.5 + 0.5 * sin(u * 9.0 - _t * 2.3 + k * 1.9 + float(p[1]))
				if thick < 0.3:
					continue
				var x: float = (k - 1) * 9.0 + (1.0 + 7.0 * u) * sin(s) + 7.0 * u * u
				on.draw_rect(Rect2((at + Vector2(x, -4.0 - u * high)).round(), Vector2(2 if u < 0.7 else 3, 3)), Color(0.95, 0.95, 0.86, 0.52 * much * thick * (1.0 - u)))


func _flutter(on: Node2D, i: int) -> void:
	var q: Array = BUTTERFLIES[i]
	if not _here(q[0], 860.0):
		return
	var t := _t + i * 11.0
	var w: Vector2 = q[0] + Vector2(1.6 * sin(t * 0.43) + 0.5 * sin(t * 1.3), 1.4 * sin(t * 0.37 + 1.0) + 0.4 * sin(t * 1.7))
	var at := Iso.to_screen(w.x, w.y)
	var up := 26.0 + 10.0 * sin(t * 0.9) + 4.0 * sin(t * 6.0)
	on.draw_rect(Rect2((at - Vector2(4, 0)).round(), Vector2(8, 2)), Color(0.08, 0.16, 0.12, 0.35))
	var k: int = [0, 1, 2, 1][int(t * 13.0) % 4]
	on.draw_texture(_pic("fly%d" % k, FLY[k]), (at - Vector2(7, up)).round(), Color("#" + str(q[1])))


func _dart(on: Node2D, i: int) -> void:
	var q: Array = DRAGONFLIES[i]
	if not _here(q[0], 860.0):
		return
	# (it stands in the air, and is somewhere else)
	var n := floorf(_t / 1.7 + i * 0.37)
	var u := fposmod(_t / 1.7 + i * 0.37, 1.0)
	var spot := func(k: int) -> Vector2: return q[0] + Vector2(_r(k, 81 + i) - 0.5, _r(k, 91 + i) - 0.5) * 4.6
	var a: Vector2 = spot.call(int(n))
	var b: Vector2 = spot.call(int(n) + 1)
	var w := a.lerp(b, smoothstep(0.0, 0.22, u))
	var at := (Iso.to_screen(w.x, w.y) - Vector2(0, 30.0 + 3.0 * sin(_t * 5.0 + i))).round()
	var right := 1.0 if Iso.to_screen(b.x - a.x, b.y - a.y).x > 0.0 else -1.0
	on.draw_rect(Rect2(at + Vector2(-5, 30), Vector2(12, 2)), Color(0.05, 0.14, 0.14, 0.35))
	on.draw_rect(Rect2(at + Vector2(-14.0 if right > 0.0 else -2.0, 0), Vector2(16, 2)), Color("#" + str(q[1])))
	on.draw_rect(Rect2(at + Vector2(2 if right > 0.0 else -4, -2), Vector2(4, 4)), Color("#5a2a24"))
	var up := int(_t * 40.0) % 2 == 0
	on.draw_rect(Rect2(at + Vector2(-5, -8 if up else -3), Vector2(3, 8)), Color(0.92, 0.98, 0.92, 0.6))
	on.draw_rect(Rect2(at + Vector2(2, -10 if up else -3), Vector2(3, 10)), Color(0.92, 0.98, 0.92, 0.6))


func _bird(on: Node2D, b: Dictionary) -> void:
	var u: float = _t - b["born"]
	if u < 0.0:
		return
	var g: Vector2 = b["at"] + b["way"] * (u + 0.35 * u * u)
	var high: float = b["up"] * u * (1.0 + 0.25 * u) + 10.0
	on.draw_rect(Rect2((g - Vector2(9, 0)).round(), Vector2(18, 4)), Color(0.06, 0.14, 0.10, maxf(0.0, 0.4 - 0.16 * u)))
	# (hard at first, then it lets itself be carried between two strokes)
	var beat: float = _t * (15.0 if u < 1.0 else 11.0) + b["n"] * 1.3
	var k: int = [0, 1, 2, 1][int(beat) % 4] if u < 1.4 or fposmod(u + b["n"] * 0.21, 1.1) < 0.7 else 1
	var pic := _pic("white%d" % k, BIRD[k], WHITE) if b["white"] else _pic("bird%d" % k, BIRD[k])
	on.draw_texture(pic, (g - Vector2(14, high + 8.0)).round())
