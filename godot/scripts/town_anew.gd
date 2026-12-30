## THE PRISON TOWN PAINTED ANEW (src/art/town_anew.ts made it; solid_place.gd draws it: read its head). Behind TOWN_ANEW, OFF (`--townanew=1`): off, nothing here
## is ever made and the town is today's. The map, the squares, the shops, the story are town.gd's, untouched: it tells this place what to show. Only here:
##   THE RING (`show_ring`): all its light lies in rows of colour nobody else has (`head.more.rows`: a stuff's fourth and fifth), so it can be out, run round
##     both ways from the slab, catch each stone, burn, and beat from stone to stone, and nothing of it is baked twice (RING, in the ground's and the stones' colours).
##   THE GATE (`show_gate`): two leaves that go up as one; its bar, a wagon's pole, bends, breaks, and its halves come to lean by the arch.
##   THE STAIRS free or fallen in (`show_stairs`); THE HATCH AND THE CAGE by town_cage.gd's own clock (`show_cage`).
##   IT LIVES (`_live`): fires, each at a pace of its own; sparks when the smith strikes (`spark`); steam over the pot; snow, only outside (it is drawn under the
##     ground's picture); the washing stirs as the gate opens; the horse shifts its weight, lays back an ear, lifts its head; a sleeper breathes, and turns over.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/town_anew/"
## (where this one's files are: camp_anew.gd and the Rim's have their own)
var home := HERE
## (the iron on its anvil, where the sparks fly; the pot, or none)
var iron_at := IRON
var pot_at = POT
static var TOWN_ANEW := false
const CYAN_LIT := Color(0.94, 1.2, 1.32)
## (the pot over the fire, where steam goes up; the iron on the anvil)
const POT := Vector3(4.75, 19.3, 0.72)
const IRON := Vector3(19.45, 8.5, 0.72)

const RING := """
uniform int rf = 1;
uniform int rs = 46;
uniform float ring = 1.0;
uniform float run = 10.0;
uniform float way = 1.0;
uniform float stone = 0.0;
// (n: a dot's number; l: how much of the ring's light is on it, over 1 it flares)
int lit(int n, float l) {
	if (n >= rf + 36 && n < rf + 45) return way > 0.5 ? n : rf + 3;
	if (n >= rs + 36 && n < rs + 45) {
		int t = n - rs - 36;
		if (l <= 0.02) return rs + (t > 6 ? 0 : 1);
		return rs + 36 + clamp(int(float(t) - (1.0 - min(l, 1.0)) * 4.5 + (l > 1.12 ? 1.5 : 0.5)), 0, 8);
	}
	int b = n >= rf + 27 && n < rf + 36 ? rf : n >= rs + 27 && n < rs + 36 ? rs : 0;
	if (b == 0) return n;
	int t = n - b - 27;
	return l < 0.4 ? b + clamp(t - 1, 0, 3) : b + 27 + clamp(t - (l < 0.75 ? 1 : 0), 0, 8);
}
float round_it(vec2 p) {
	vec2 w = vec2(p.x / 32.0 + p.y / 16.0, p.y / 16.0 - p.x / 32.0) * 0.5 - vec2(9.5, 14.5);
	// (the Record Stone's alcove and the pool before it: its own light, not the ring's)
	if (w.x < 0.3 && w.y < -0.9 && dot(w, w) > 10.6) return stone;
	float d = abs(atan(w.x, w.y));
	return d > run ? 0.0 : (run < 3.2 && run - d < 0.22 ? 1.4 : ring);
}
"""

const Grounds := preload("res://scripts/grounds.gd")
var grounds: Grounds = null  # the castle round the hall, its smoke and its lanterns
var _today: Dictionary = {}
var _tagged := {}          # what the ring's stones and its slab are drawn with, by their mark
var _snow: Node2D
var _live_node: Node2D
var _sparks: Array = []    # [at, speed, born, lives]
var _lift: Array = []
var _level := -1.0
var _stir := 0.0           # how hard the washing swings, and how far it has swung
var _was_open := 0.0
var _horse := {"t": 0.0, "next": 3.0, "do": [], "i": 0}
var _sleep: Array = []
var _awake := false
## (THE PORTAL that stands here in the gate's place, portal.gd; or null)
var portal = null


static func here(where: String, name: String) -> bool:
	return TOWN_ANEW and where == "town" and made(HERE, name)


func look_data() -> Dictionary:
	var d: Dictionary = super()
	d["waypoint"] = {"wx": 9.5, "wy": 7.5}
	return d


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = home
	FALL = Vector2(-0.62, 1.15)
	in_shade = Color(0.92, 0.94, 1.1)
	in_light = in_shade
	night_cast = Vector3(0.09, 0.11, 0.3)
	# (whole pictures further on, 1536 x 768 each: the shader's remainder of a number under nought is not the same on every device, and its seam was seen)
	deep_far = [0.5, Vector2(17 + 1536 * 4, 186 + 768 * 4)]
	deep_near = [0.26, Vector2(652 + 1536 * 4, 580 + 768 * 4)]
	dust = Color(0.6, 1.0, 1.0)
	drips = 0.0
	keep_by = 1400.0
	await super(place, back, floor_layer)
	# (no long shadows: the ring's light comes from all round him; the game's own small one is under him)
	_cast.visible = false
	_lift = head["more"].get("lift", [])
	grounds = Grounds.laid(self, place, home, await Ahead.ready("grounds " + home, Grounds.read.bind(home)))
	await Ahead.breath("what lies round it")
	_live_node = Node2D.new()
	_live_node.z_index = 2
	_live_node.draw.connect(_draw_live)
	place.add_child(_live_node)
	_lay_own(floor_layer)


## What only this one has.
func _lay_own(floor_layer: Node2D) -> void:
	_snow = Node2D.new()
	_snow.draw.connect(_draw_snow)
	floor_layer.add_child(_snow)
	floor_layer.move_child(_snow, _under.get_index())
	for i in 5:
		_sleep.append({"next": 9.0 + 23.0 * _rand(i, 4), "turned": false, "t": -1.0, "pace": 3.6 + 1.1 * _rand(i, 6), "from": 9.0 * _rand(i, 7)})
	_lay_dais(Vector2(9.5, 7.5))
	_dais.visible = false
	way_lit(false)


func _materials() -> void:
	var rows: Array = head["more"]["rows"]
	var ground := NUMBERS.replace("void fragment() {", "varying vec2 at;\n" + RING + "void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\nvoid fragment() {").replace("COLOR = n == 0", "n = lit(n, round_it(at));\n\tCOLOR = n == 0")
	var stand := STANDS.replace("//CLOUDED", "varying flat float own;\n" + RING).replace("live = COLOR.r < 0.5 ? 1 : 0;", "live = COLOR.r < 0.5 ? 1 : 0; own = COLOR.b < 0.5 ? COLOR.g * 2.0 : -1.0;").replace("float a = 1.0;", "n = lit(n, own < 0.0 ? ring : own);\n\tfloat a = 1.0;")
	_ground_mat = _mat(ground)
	_stand_mat = _mat(stand)
	for m in [_ground_mat, _stand_mat]:
		m.set_shader_parameter("rf", int(rows[0][0]))
		m.set_shader_parameter("rs", int(rows[1][0]))


func _piece(p: Array, on: Node2D) -> Sprite2D:
	var s: Sprite2D = super(p, on)
	var mark := int(p[7]) if p.size() > 7 else 0
	if mark >= 2:
		if not _tagged.has(mark):
			_tagged[mark] = []
		_tagged[mark].append(s)
		s.self_modulate = Color(1, 0.5, 0)
	return s


## The portal's light on one who stands before it.
func more_light(m) -> Color:
	return portal.on_him(m.world) if portal != null else super(m)


# --- what town.gd tells it ---

func _tell(name: String, v: float) -> void:
	for m in [_ground_mat, _stand_mat]:
		m.set_shader_parameter(name, v)


func _own_light(mark: int, l: float) -> void:
	for s in _tagged.get(mark, []):
		s.self_modulate.g = l * 0.5


## The ring as town.gd has it (`_power`): dark, or `g` seconds after the stone was given, or burning. `P`: its times; `caught`: when each stone catches.
func show_ring(pw: Dictionary, P: Dictionary, caught: Array) -> void:
	var g: float = pw.get("g", INF)
	var burn := 0.9 + 0.07 * sin(_t * 1.3) + 0.03 * sin(_t * 3.1)
	if pw.has("dark"):
		_tell("ring", 0.0)
		_tell("run", 10.0)
		_own_light(14, 0.0)
		for i in 6:
			_own_light(2 + 2 * i, 0.0)
		_level = 0.0
	elif g < INF:
		var slab: float = P["slab"]
		_tell("ring", 1.3 if g >= float(P["flare"]) and g < float(P["flare"]) + 0.6 else 1.0)
		_tell("run", -1.0 if g < slab else (g - slab) / (float(P["round"]) - slab) * PI if g < float(P["round"]) else 10.0)
		_own_light(14, clampf((g - float(P["set"])) / (slab - float(P["set"])), 0.0, 1.0))
		for i in 6:
			var c: float = caught[i]
			_own_light(2 + 2 * i, 0.0 if g < c else (1.4 if g < c + 0.4 or (g >= float(P["flare"]) and g < float(P["flare"]) + 0.6) else 0.95))
		_level = clampf((g - slab) / (float(P["round"]) - slab), 0.0, 1.0)
	else:
		# (THE PORTAL drinks of it while it turns and while it stands open)
		var left: float = 1.0 if portal == null else 1.0 - portal.drinks
		burn *= left
		_tell("ring", burn)
		_tell("run", 10.0)
		_own_light(14, burn + 0.05)
		# (the beat goes from stone to stone, and dies away behind it)
		var u := fposmod(_t * 1.1, 6.0)
		for i in 6:
			var since := fposmod(u - float([0, 1, 2, 5, 3, 4][i]), 6.0)
			_own_light(2 + 2 * i, (0.72 + 0.7 * maxf(0.0, 1.0 - since * 0.75)) * left)
		_level = 1.0
	in_light = in_shade.lerp(CYAN_LIT, _level)
	dust.a = _level


## The gate, so far up; its bar across it, coming off (`off` 0 to 1), or lying by.
func show_gate(open: float, off: float) -> void:
	_show("leaves0", clampi(roundi(open * 11.0), 0, 11))
	_show("bar0", clampi(roundi(off * 11.0), 0, 11))
	if open > 0.0 and _was_open == 0.0:
		_stir = 1.0
	_was_open = open


## The smith (town_folk.gd): his shadow on the wall behind him, 0 at rest, 1 the hammer up, 2 down, 3 turned to the coals; whether he has the iron in his tongs.
var iron_gone := false
func smith(shadow: int, has_iron: bool) -> void:
	_show("smithshade0", shadow)
	iron_gone = has_iron
	_show("iron0", 99 if has_iron else 0)


## The Record Stone's alcove, lit by its rift so far (0 to 1; two flat steps on the way: `lit`): daily/day_stone.gd; painted by src/art/town_anew.ts riftLight.
func stone_light(k: float) -> void:
	_ground_mat.set_shader_parameter("stone", k)


func show_stairs(blocked: bool) -> void:
	_show("fallen0", 1 if blocked else 0)


## (for the checks) What is shown now of `what`: which of its pictures; -1 none.
func shown(what: String) -> int:
	var m: Dictionary = _movers[what + "0"]
	var k: int = m["shown"]
	return k if k >= 0 and k < m["steps"].size() and m["steps"][k].size() > 0 and m["steps"][k][0].visible else -1


## (for the checks) Whether something of the place stands on this spot of the floor, seen there; or is painted there behind what hides it.
func stands_on(at: Vector2) -> bool:
	for h in head["more"].get("hidden", []):
		if at.distance_to(Vector2(h[0], h[1])) < 0.1:
			return true
	var q := Iso.to_screen(at.x, at.y)
	for s in _own:
		if s.visible and absf(s.position.y - q.y) < 9.0 and Rect2(s.position + s.offset, s.region_rect.size).has_point(q + Vector2(0, -8)):
			return true
	return false


## The shaft in the corner: the hatch so far open; the cage's floor so many dots over the hall's (none: no cage), its gate so far open.
func show_cage(hatch: float, lift, open: float) -> void:
	_show("hatch0", clampi(roundi(hatch * 5.0), 0, 5))
	var m: Dictionary = _movers["cage0"]
	if lift == null or float(lift) < float(_lift[0]) * ZPX:
		_show("cage0", 99)
		return
	var k := 0
	if open > 0.1:
		k = _lift.size() - 1 + clampi(roundi(open * 3.0), 1, 3)
	else:
		for i in _lift.size():
			if absf(float(_lift[i]) * ZPX - float(lift)) < absf(float(_lift[k]) * ZPX - float(lift)):
				k = i
	_show("cage0", k)
	if k < _lift.size():
		for s in m["steps"][k]:
			if not s.has_meta("y0"):
				s.set_meta("y0", s.offset.y)
			s.offset.y = float(s.get_meta("y0")) + (roundf(float(_lift[k]) * ZPX - float(lift)) if absf(float(lift)) < 6.0 else 0.0)


func way_lit(on: bool) -> void:
	_awake = on
	_tell("way", 1.0 if on else 0.0)
	if _dais != null:
		_dais.visible = on


func way_woken() -> void:
	way_lit(true)


## The hammer has come down on the iron: what flies off it.
func spark(hard := 1.0) -> void:
	var at := Iso.to_screen(iron_at.x, iron_at.y) - Vector2(0, iron_at.z * ZPX)
	for i in int(9.0 * hard):
		var a := -PI * (0.12 + 0.76 * _rand(i, int(_t * 60.0)))
		_sparks.append([at, Vector2(cos(a), sin(a) * 0.8) * (60.0 + 110.0 * _rand(int(_t * 60.0), i)), _t, 0.25 + 0.4 * _rand(i, 3 + int(_t * 60.0))])


# --- it lives ---

func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _under == null or rests:
		return
	_lives(dt)
	if _snow != null:
		_snow.queue_redraw()
	if grounds != null:
		grounds.step(_t, _mid())
	_live_node.queue_redraw()


func _lives(dt: float) -> void:
	for i in 6:
		# (none in step with another: each its own pace, and that one uneven)
		if portal != null and portal.ducked:
			_show("fire%d" % i, 99)
			continue
		_show("fire%d" % i, int(_t * (8.2 + 0.7 * i) + 1.3 * sin(_t * (0.7 + 0.13 * i) + i) + i * 3) % 8)
	# THE WASHING: hangs almost still; the draught of the gate takes it, and it swings itself out
	_stir = maxf(0.0, _stir - dt / 7.0)
	var sway := 0.13 * sin(_t * 0.8) + _stir * (0.35 + 0.75 * sin(_t * 2.6)) * minf(1.0, _stir * 2.0)
	_show("washing0", clampi(roundi(5.0 + 5.0 * sway), 0, 10))
	_horse_step(dt)
	for i in 5:
		_sleeper(i, dt)


## THE HORSE: long still; then one of the things a horse does asleep on its feet. (its steps: 0 at rest, 1 2 its ear, 3 to 5 its weight, 6 to 9 its head, 10 to 13 its tail)
const DOES := [[[1, 0.07], [2, 0.12], [1, 0.07], [0, 0.35], [1, 0.07], [2, 0.1], [1, 0.07]], [[3, 0.22], [4, 0.24], [5, 5.0], [4, 0.24], [3, 0.24]], [[6, 0.18], [7, 0.2], [8, 1.4], [9, 0.16], [8, 2.2], [7, 0.24], [6, 0.24]], [[10, 0.12], [11, 0.2], [10, 0.12], [0, 0.1], [12, 0.24], [0, 0.12]], [[3, 0.22], [4, 0.24], [5, 3.0], [13, 0.4], [5, 2.6], [4, 0.24], [3, 0.24]]]
func _horse_step(dt: float) -> void:
	var h := _horse
	h["next"] -= dt
	if h["next"] > 0.0:
		return
	if h["do"].is_empty():
		var n := int(_rand(int(_t * 10.0), 11) * DOES.size()) % DOES.size()
		h["do"] = DOES[n]
		h["i"] = 0
	if h["i"] >= h["do"].size():
		_show("horse0", 0)
		h["do"] = []
		h["next"] = 3.0 + 6.0 * _rand(int(_t * 10.0), 12)
		return
	var s: Array = h["do"][h["i"]]
	_show("horse0", int(s[0]))
	h["next"] = float(s[1])
	h["i"] += 1


## ONE ASLEEP: a breath in, a longer one out, a rest; every minute or so he turns over (steps 3 to 6), and later back.
func _sleeper(i: int, dt: float) -> void:
	var s: Dictionary = _sleep[i]
	s["next"] -= dt
	if s["next"] <= 0.0 and s["t"] < 0.0:
		s["t"] = 0.0
	if s["t"] >= 0.0:
		s["t"] += dt
		var k: float = s["t"] / 1.5
		if k >= 1.0:
			s["t"] = -1.0
			s["turned"] = not s["turned"]
			s["next"] = 40.0 + 50.0 * _rand(i, int(_t))
		else:
			_show("sleeper%d" % i, (6 - int(k * 4.0)) if s["turned"] else (3 + int(k * 4.0)))
			return
	var u := fposmod((_t + float(s["from"])) / float(s["pace"]), 1.0)
	var b := 1 if u < 0.12 else 2 if u < 0.42 else 1 if u < 0.6 else 0
	_show("sleeper%d" % i, (6 if s["turned"] else 0) + b)


## (his own window opens only when something that stands really hides him: here everything is wanted seen)
var _hid := 0.0
func _windows(dt: float) -> void:
	super(dt)
	var hp := Iso.to_screen(hero.world.x, hero.world.y)
	_hid = move_toward(_hid, 1.0 if _hidden(hp - Vector2(0, 34), hero.position.y, Vector2(11, 24)) else 0.0, dt / 0.2)
	var wide: PackedVector4Array = _stand_mat.get_shader_parameter("wide")
	wide[0] = Vector4(80, 78, _hid, 0.2)
	_stand_mat.set_shader_parameter("wide", wide)


## SNOW, under the hall's own picture and over what lies beyond it: so it falls outside, past the window and through the open gate, and not on the floor.
func _draw_snow() -> void:
	var mid := _mid()
	for i in 260:
		var near := _rand(i, 1)
		var v := Vector2(-14.0 - 10.0 * near, 26.0 + 34.0 * near)
		var p := Vector2(_rand(i, 2) * 1400.0, _rand(i, 3) * 700.0) + v * _t + Vector2(sin(_t * (0.6 + near) + i) * 9.0, 0) - mid * (0.4 + 0.5 * near)
		p = Vector2(fposmod(p.x, 1400.0) - 700.0, fposmod(p.y, 700.0) - 350.0) + mid
		_snow.draw_rect(Rect2(p.round(), Vector2(2, 2) if near > 0.72 else Vector2(1, 1)), Color(0.84, 0.9, 0.97, 0.55 + 0.4 * near) if not by_day else Color(1, 1, 1, 0.7))


func _draw_live() -> void:
	# (sparks: short strokes the way they fly, white, then orange, then gone; some hop once on the floor)
	var left: Array = []
	for s in _sparks:
		var u: float = _t - s[2]
		if u > s[3]:
			continue
		left.append(s)
		var p: Vector2 = s[0] + s[1] * u + Vector2(0, 260.0 * u * u)
		var q: Vector2 = s[0] + s[1] * maxf(0.0, u - 0.03) + Vector2(0, 260.0 * maxf(0.0, u - 0.03) ** 2)
		var c := Color("#fffbe0") if u < s[3] * 0.35 else Color("#ffc062") if u < s[3] * 0.75 else Color("#c84a26")
		_live_node.draw_rect(Rect2(p.round(), Vector2(2, 2)), c)
		_live_node.draw_rect(Rect2(((p + q) * 0.5).round(), Vector2(1, 1)), c)
	_sparks = left
	# (steam over the pot: heaps that swell, thin from below and are gone; two flat tones, lighter on top)
	if pot_at == null:
		return
	var o := Iso.to_screen(pot_at.x, pot_at.y) - Vector2(0, pot_at.z * ZPX)
	for i in 6:
		var u := fposmod(_t * 0.21 + i / 6.0 + 0.05 * sin(i * 4.0), 1.0)
		var at := o + Vector2(sin(u * 4.0 + i * 1.7) * 5.0 + u * 6.0, -46.0 * u)
		var r := 2.0 + 6.0 * u
		var a := 0.34 * minf(1.0, u * 6.0) * (1.0 - u)
		for y in range(-int(r), int(r) + 1, 2):
			var w := roundf(sqrt(maxf(0.0, r * r - y * y)) * (0.8 + 0.4 * _rand(i, y + 20)) / 2.0) * 2.0
			_live_node.draw_rect(Rect2((at + Vector2(-w, y)).round(), Vector2(w * 2.0, 2)), Color(0.86, 0.84, 0.92, a) if y < 0 else Color(0.6, 0.58, 0.76, a))
