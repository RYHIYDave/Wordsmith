## THE TROLLS' CITY, the Troll Chieftain's hall in the jungle (src/art/troll_city.ts made it: its ground, its light, what stands in it; troll_city_jungle.ts the forest round it;
## solid_place.gd draws it: read its head). OFF: `--chiefjungle=1` lays it in place of floor 9 (main.gd _files_today: assets/trollcity/), with him alone in it. Off, nothing here is ever made.
## The way through the jungle to it comes with the jungle's own levels. What only this place has:
##   HIGH NOON THROUGH A ROOF OF LEAVES (`_draw_air`): a few broad warm shafts between the trunks, none over the middle, where he is fought; dust that turns in them; a leaf that falls.
##   ITS TREES (`_trees`): those he can tear out, the same that then lie in his hands (chief_jungle_tree.ts); one goes thin while somebody stands behind it.
##   WHAT HIS FIGHT ASKS (act1/chief_anew_fight.gd): `camp_pieces()`, `camp_down(mover)`, as the pinewood's camp has them; `jungle()`: its trees and its earth are of the jungle.
##   THE FIRST SIGHT OF IT (chief_anew.gd look_up): while he still lies there as a hill, the picture goes up and back till the great head is in it whole.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/troll_city/"
## The name its files go by (assets/trollcity/, assets/looks/trollcity.json).
const FILES := "trollcity"
static var ON := false
## (on the street that leads to him, the stair behind one: where the testers' boss list sets the hero down)
const STREET := Vector2(46.0, 60.0)

## [where it lands (dots from the middle), how wide there, how long, how strong]
const SHAFTS := [[Vector2(-140, -186), 84.0, 640.0, 0.36], [Vector2(190, -196), 56.0, 640.0, 0.28], [Vector2(420, -110), 96.0, 660.0, 0.34], [Vector2(-590, 176), 92.0, 720.0, 0.32]]
## A shaft as the logging camp paints them (jungle_camp.ts shafts): bars of light side by side, dark between them, in the picture's own dots; it frays out over the ground, no edge anywhere.
const SHAFT := """
shader_type canvas_item;
render_mode unshaded, blend_add;
uniform sampler2D cloth : filter_linear, repeat_enable;
uniform float broad = 60.0;
uniform float reach = 600.0;
uniform float strong = 0.3;
uniform float own = 0.0;
uniform float t = 0.0;
varying vec2 at;
float two(vec2 a) { return mod(2.0 * a.x + 3.0 * a.y, 4.0); }
void vertex() { at = VERTEX; }
void fragment() {
	vec2 g = floor(at);
	float up = -g.y / reach;
	float w = broad * (1.0 - 0.3 * clamp(up, 0.0, 1.0));
	float u = (g.x - 0.54 * g.y) / w;
	float bar = texture(cloth, vec2(u * 46.0 + own, own * 3.0 + t * 0.9) / 320.0).r;
	float torn = texture(cloth, vec2(g.x * 1.3 + own, g.y * 2.4) / 320.0).r;
	float foot = smoothstep(-0.05, 0.10, up + (torn - 0.5) * 0.14);
	float p = (0.35 + 1.1 * smoothstep(0.30, 0.72, bar)) * (1.0 - abs(u * u * u)) * foot * (1.0 - 0.35 * up) * (0.9 + 0.1 * sin(t * 0.5 + own));
	float grid = (4.0 * two(mod(g, 2.0)) + two(floor(mod(g, 4.0) / 2.0)) + 0.5) / 16.0;
	float q = floor(p * 5.0 + grid) / 5.0;
	// (AND THE PATCH IT MAKES: a round of light where it lands, as wide as it is, broken into coins by the leaves it came through, in two steps)
	float r = length(g / vec2(broad * 1.04, broad * 0.52));
	float leaf = texture(cloth, vec2(g.x * 2.6 + own * 5.0 + 3.0 * sin(t * 0.4), g.y * 5.2 + own) / 320.0).r;
	float coin = smoothstep(1.0, 0.55, r) * 0.55 + leaf;
	float pool = r < 1.0 ? (coin > 0.98 ? 1.0 : coin > 0.74 ? 0.55 : 0.0) : 0.0;
	q = max(q * step(abs(u), 1.0) * smoothstep(0.35, 0.75, r + max(0.0, up) * 6.0), pool);
	COLOR = vec4(vec3(1.0, 0.84, 0.44) * strong * q, step(0.001, q));
}
"""
const SMOKE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D cloth : filter_linear, repeat_enable;
uniform float t;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	// (at: from the fire's middle, up is below 0. Three thin wisps out of one place: each curls the more the higher it is, drifts to the right, parts and is gone)
	vec2 g = floor(at) + 0.5;
	vec4 c = vec4(0.0);
	for (int i = 0; i < 3; i++) {
		float n = float(i), high = 128.0 + 30.0 * fract(n * 0.62 + 0.2);
		float u = -g.y / high;
		if (u < 0.02 || u > 1.0) { continue; }
		float s = u * high * 0.052 - t * (1.15 + 0.12 * n) + n * 2.3;
		float mid = 26.0 * u * u * (1.0 + 0.25 * n) + (n - 1.0) * 2.0 + (3.0 + 15.0 * u) * sin(s) * smoothstep(0.0, 0.25, u) + 6.0 * u * sin(s * 2.1 + n);
		// (it moves with the air: a stretch of it is thick, the next all but torn through)
		float thick = texture(cloth, vec2(n * 71.0, g.y * 1.1 + t * 21.0) / 320.0).r;
		float half_ = (2.2 + 6.5 * u) * smoothstep(0.22, 0.6, thick) * (1.0 - smoothstep(0.6, 1.0, u));
		float slope = abs(cos(s)) * (3.0 + 15.0 * u) * 0.052;
		float d = (g.x - mid) / sqrt(1.0 + slope * slope);
		if (abs(d) > half_) { continue; }
		float e = d / max(half_, 0.8);
		vec3 col = e < -0.25 ? vec3(0.90, 0.90, 0.82) : e < 0.45 ? vec3(0.76, 0.78, 0.72) : vec3(0.60, 0.64, 0.62);
		float a = 0.78 * (1.0 - u * u) * (1.0 - 0.4 * abs(e));
		// (its end goes in single dots, no edge of it is a line)
		float grain = fract(sin(dot(floor(g), vec2(12.9898, 78.233))) * 43758.5453);
		if (grain > 1.35 - u - 0.4 * abs(e)) { continue; }
		c = vec4(mix(col, c.rgb, c.a), max(c.a, a));
	}
	COLOR = c;
}
"""

var _trees: Array = []     # {node, shade, at, gone, thin}
var _smoke: Polygon2D
var _roast: Roast
var _dice := RandomNumberGenerator.new()
var _shafts: Array = []
var _mid_at := Vector2.ZERO
## THE WAY TO IT, in the same map: what of it moves (jungle/troll_way.gd).
const Way := preload("res://scripts/jungle/troll_way.gd")
var way: Way


static func here(_where: String, name: String) -> bool:
	return ON and name == FILES and made(HERE, name)


func jungle() -> bool:
	return true


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	FALL = Vector2(0.16, -0.5)
	night_cast = Vector3(0.12, 0.20, 0.13)
	day_cast = night_cast
	thrown = Color(0.62, 0.50, 0.34)
	in_shade = Color(0.76, 0.88, 0.84)
	in_light = Color(1.06, 1.05, 0.98)
	day_shade = in_shade
	day_light = in_light
	run_by = Vector2.ZERO
	await super(place, back, floor_layer)
	# (the forest on every side: the sky is never seen)
	_deep[0].visible = false
	var more: Dictionary = head["more"]
	_mid_at = Iso.to_screen(more["fire"][0], more["fire"][1])
	var sh: Array = _open(dir + "shared.solid")
	_smoke = Polygon2D.new()
	_smoke.polygon = PackedVector2Array([Vector2(-40, -156), Vector2(100, -156), Vector2(100, 0), Vector2(-40, 0)])
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = SMOKE
	m.set_shader_parameter("cloth", ImageTexture.create_from_image(_numbers(dir + "shared.solid", sh[1], sh[0]["smoke"]["at"])))
	_smoke.material = m
	_smoke.position = _mid_at - Vector2(0, 34)
	_smoke.z_index = 2
	place.add_child(_smoke)
	_roast = Roast.new()
	_roast.position = _mid_at + Vector2(0, 2)
	_roast.set_meta("anew", true)
	_roast.hiss = _hiss
	stands.add_child(_roast)
	_over_roast()
	for i in SHAFTS.size():
		var q: Array = SHAFTS[i]
		var p := Polygon2D.new()
		var w: float = float(q[1]) * 1.1
		var up := Vector2(-0.54, -1.0) * float(q[2])
		p.polygon = PackedVector2Array([Vector2(-w, w * 0.5), Vector2(w, w * 0.5), Vector2(w, 0), Vector2(w, 0) + up, Vector2(-w, 0) + up, Vector2(-w, 0)])
		var b := ShaderMaterial.new()
		var code := Shader.new()
		code.code = SHAFT
		b.shader = code
		for v in [["cloth", m.get_shader_parameter("cloth")], ["broad", float(q[1])], ["reach", float(q[2])], ["strong", float(q[3])], ["own", i * 37.0]]:
			b.set_shader_parameter(v[0], v[1])
		p.material = b
		p.position = _mid_at + q[0]
		p.z_index = 2
		place.add_child(p)
		_shafts.append(p)
	for i in more["camps"].size():
		_prop_shadow(_movers["camp%d" % i])
	for i in more["pulls"].size():
		_tree(i, Vector2(more["pulls"][i][0], more["pulls"][i][1]))
	way = Way.new()
	way.main = main
	way.hero = hero
	way.monsters = monsters
	add_child(way)
	way.lay(self, _flat, stands)


## Who waits on the way (main.gd _build, the floor's monsters about to be laid): junglefolk/way_folk.gd.
func folk(data: Dictionary) -> void:
	var W := preload("res://scripts/junglefolk/way_folk.gd")
	if W.here(main):
		W.lay(main, data, main.map)


## (its smoke goes up from over the roast; from the fire, once the spit is empty)
func _over_roast() -> void:
	_smoke.position = _mid_at - Vector2(0, 80 if _roast.hangs else 34)


## The fat has run into the fire: one hiss, softer the further off the hero is, none beyond the clearing. (Its own dice: chief_anew_fight.gd HALL.)
func _hiss() -> void:
	if hero == null or not is_instance_valid(hero) or monsters == null or monsters.sfx == null:
		return
	var far: float = hero.world.distance_to(Vector2(head["more"]["fire"][0], head["more"]["fire"][1]))
	if far < 11.0:
		monsters.sfx.own_dice = _dice
		monsters.sfx.play("chiefj_fat", -10.0 * clampf((far - 4.0) / 7.0, 0.0, 1.0))
		monsters.sfx.own_dice = null


## He tears it off: the spit is empty from now on.
func roast_taken() -> void:
	if _roast != null and _roast.hangs:
		_roast.hangs = false
		_roast.queue_redraw()
		_over_roast()


## THE HAUNCH ON HIS SPIT, over the fire from the first (assets/trollcity/scars.png `roast0`..: src/art/chief_jungle_meat.ts): it turns, slowly; its fat drips, and hisses in the flames.
class Roast extends Node2D:
	const UP := 59.0
	const TURNS := 0.38
	var hangs := true
	var t := 0.0
	var next := 0.4
	var drops: Array = []
	var fell := 0
	var hiss: Callable

	func _process(dt: float) -> void:
		t += dt
		if hangs:
			next -= dt
			if next <= 0.0:
				next = 0.35 + 0.7 * randf()
				fell += 1
				# (a drop makes a spark; every seventh time it runs: a whole gush of it, and the fire flares, and hisses once)
				drops.append({"x": roundf(randf_range(-26.0, 30.0)), "t": 0.0, "n": randf() * 50.0, "runs": fell % 7 == 4})
		for q in drops:
			q["t"] += dt
			if q["runs"] and q["t"] >= 0.46 and q["t"] - dt < 0.46:
				hiss.call()
		drops = drops.filter(func(q): return q["t"] < 0.9)
		queue_redraw()

	func _draw() -> void:
		var G := preload("res://scripts/act1/chief_jungle_ground.gd")
		if hangs:
			G.put(self, "roast%d" % (int(t / TURNS) % 16), Vector2(0, -UP - 2.0))
		for q in drops:
			var u: float = q["t"]
			# (it gathers, falls, and where it falls the flames jump, and it goes off in a wisp)
			var runs: bool = q["runs"]
			for z in (4 if runs else 1):
				var dx: float = q["x"] + [0.0, 3.0, -4.0, 6.0][z]
				var v := u - 0.02 * z
				if v > 0.0 and v < 0.3:
					draw_rect(Rect2(dx, -UP + 20.0, 1, 2 if v < 0.18 else 3), Color("#f2cc7a"))
				elif v > 0.0 and v < 0.46:
					draw_rect(Rect2(dx, roundf(lerpf(-UP + 21.0, -16.0, ((v - 0.3) / 0.16) ** 2.0)), 1, 5 if runs else 3), Color("#ffe2a0"))
			if u >= 0.46:
				var k := (u - 0.46) / 0.44
				var x: float = clampf(q["x"], -12.0, 12.0) * (0.4 if runs else 1.0)
				var on := k / (0.8 if runs else 0.4)
				if on < 1.0:
					var h := roundf((25.0 if runs else 8.0) * sin(on * PI))
					draw_rect(Rect2(x - 1, -18.0 - h, 2, h), Color("#ffc466"))
					draw_rect(Rect2(x - 2, -16.0 - h * 0.5, 4, h * 0.5), Color("#f8a446"))
					if runs:
						# (tongues to both sides of it, each its own height, a bright heart)
						draw_rect(Rect2(x - 6, -15.0 - roundf(h * 0.55), 3, roundf(h * 0.55)), Color("#f08434"))
						draw_rect(Rect2(x + 4, -15.0 - roundf(h * 0.7), 3, roundf(h * 0.7)), Color("#f8a446"))
						draw_rect(Rect2(x - 1, -15.0 - roundf(h * 0.4), 3, roundf(h * 0.4)), Color("#fff2c0"))
				for i in (9 if runs else 2):
					var a := fposmod(sin(q["n"] + i * 7.3) * 43.7, 1.0)
					draw_rect(Rect2(roundf(x + (a - 0.5) * (30.0 if runs else 16.0) + 5.0 * k), roundf(-22.0 - 34.0 * k * (0.6 + 0.6 * a)), 2 if k < 0.5 else 1, 2 if k < 0.5 else 1), Color(0.95, 0.94, 0.86, 0.75 * (1.0 - k)))


## One of the trees he can tear out, and the shade of its roof on the grass, torn, a little to the right of it: it is noon.
func _tree(i: int, at: Vector2) -> void:
	var n: Sprite2D = preload("res://scripts/act1/chief_anew_fight.gd").tree_of("tree%d" % (i % 3))
	n.position = Iso.to_screen(at.x, at.y)
	n.set_meta("anew", true)
	stands.add_child(n)
	var s := Polygon2D.new()
	var v := PackedVector2Array()
	for k in 44:
		var a := TAU * k / 44.0
		var r := 1.0 + 0.10 * sin(a * 5.0 + i) + 0.09 * (_rand(k, i) - 0.5) - (0.12 if k % 3 == 0 else 0.0)
		v.append((Vector2(66.0 + cos(a) * 84.0 * r, -16.0 + sin(a) * 33.0 * r) / 2.0).round() * 2.0)
	s.polygon = v
	s.color = Color(0.09, 0.20, 0.17, 0.42)
	s.position = n.position
	_flat.add_child(s)
	_trees.append({"node": n, "shade": s, "at": at, "gone": false})


func held() -> String:
	return "%.1f MB held" % [(_most * BLOCK * BLOCK + _sheet.get_width() * _sheet.get_height() + _floor.get_width() * _floor.get_height()) / 1048576.0]


func _process(dt: float) -> void:
	# (the hall has high noon, the way to it a late sun: how the shades of all that moves lie)
	if hero != null and is_instance_valid(hero):
		FALL = Way.LATE if Way.on(hero.world) else Vector2(0.16, -0.5)
	super(dt)
	if hero == null or not is_instance_valid(hero) or _under == null or rests:
		return
	_smoke.material.set_shader_parameter("t", _t)
	for p in _shafts:
		p.material.set_shader_parameter("t", _t)
	for q in _trees:
		if q["gone"] or not is_instance_valid(q["node"]):
			continue
		var n: Sprite2D = q["node"]
		var behind := false
		for w in [hero.world] + (monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).map(func(m): return m.world) if monsters != null else []):
			var p: Vector2 = Iso.to_screen(w.x, w.y) - n.position
			behind = behind or (p.y < -24.0 and p.y > -230.0 and absf(p.x) < 92.0)
		n.modulate.a = move_toward(n.modulate.a, 0.42 if behind else 1.0, dt * 3.0)


# --- the air ---

func _draw_air() -> void:
	super()
	if way != null:
		way.air(_air)
	# (now and then a leaf comes down out of the roof, turning)
	for k in 7:
		var u := fposmod(_t * (0.05 + 0.02 * _rand(k, 41)) + _rand(k, 42), 1.0)
		var x := (_rand(k, 43 + int(_t * (0.05 + 0.02 * _rand(k, 41)) + _rand(k, 42))) - 0.5) * 900.0
		var y := (_rand(k, 44) - 0.5) * 360.0
		var p := _mid_at + Vector2(x + 26.0 * sin(u * 17.0 + k), y - 420.0 * (1.0 - u))
		var wide := 2.0 + 4.0 * absf(sin(u * 23.0 + k))
		_air.draw_rect(Rect2((p / 2.0).round() * 2.0, Vector2(roundf(wide / 2.0) * 2.0, 2)), Color([Color("#e3b254"), Color("#74aa38"), Color("#e47a38"), Color("#a8c446")][k % 4], minf(1.0, (1.0 - u) * 8.0)))


# --- what his fight is told ---

## WHAT STANDS IN HIS CAMP: {pieces: [{mover, what, node, at}], edge: [{mover, node, at}] (trees he can tear out), fire: {node, at}}.
func camp_pieces() -> Dictionary:
	var more: Dictionary = head["more"]
	var out := {"pieces": [], "edge": [], "fire": {}}
	for i in more["camps"].size():
		var c: Array = more["camps"][i]
		out["pieces"].append({"mover": "camp%d" % i, "what": str(c[0]), "node": _movers["camp%d" % i]["steps"][0][0], "at": Vector2(c[1], c[2])})
	for i in _trees.size():
		if not _trees[i]["gone"]:
			out["edge"].append({"mover": "pull%d" % i, "node": _trees[i]["node"], "at": _trees[i]["at"]})
	var at := Vector2(more["fire"][0], more["fire"][1])
	for f in _flames:
		if f[0].distance_to(Iso.to_screen(at.x, at.y)) < 24.0:
			out["fire"] = {"node": f[1], "at": at}
	return out


## One of them goes down (its splinters lie there) or is torn out.
func camp_down(mover: String) -> void:
	if mover.begins_with("pull"):
		var q: Dictionary = _trees[int(mover.trim_prefix("pull"))]
		q["gone"] = true
		q["node"].visible = false
		q["shade"].visible = false
		_burst(q["node"].position - Vector2(0, 16), 22, 150.0)
		return
	var m = _movers.get(mover)
	if m == null:
		return
	_show(mover, 1)
	if m["shadow"] != null:
		m["shadow"].visible = false
	_burst(Iso.to_screen(m["at"].x, m["at"].y) - Vector2(0, 16), 18, 140.0)


## The top of the great head, on the screen's own dots (chief_anew.gd look_up).
func great_head() -> Vector2:
	return _mid_at + Vector2(-34, -500)
