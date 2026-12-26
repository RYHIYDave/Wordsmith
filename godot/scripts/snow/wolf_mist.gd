## THE MIST ON THE MIST WOLF'S LAKE (snow/wolf_lake.gd), as his drawn page has it (docs/audit/2026-12-23/wolf-fight/fight_drawn.png, its first picture): FIVE BANKS that lie on
## the ice, knee-deep, each with a shape and an end (src/art/wolf_mist.ts paints how high each stands; tools/wolf_mist_bake.ts). Nothing of it lies over the whole picture.
##   IN WHOLE DOTS, laid in steps: along each step's upper left edge the moon, its flat top, its darker front, at the foot the deep blue, and under it its shade on the ice.
##   IT MOVES SLOWLY AND AS ONE MASS (`Bank`): each has its place on the lake and drifts about it, out of the hero's way; it may be called (`call_to`): that is how it says that the wolf
##   is in it. It parts round legs and round stones (`part`), and a blow cuts a lane into it that closes again (`lane`: every blow of the hero's comes here by way of `live`,
##   act1/wolf_ground.gd). Round the hero it is always open: it never stands between him and us.
##   EACH BANK IS CUT INTO ROWS, sixteen dots deep, each a node of its own among what stands: who walks through it is in it, not before it and not behind it.
extends "res://scripts/act1/wolf_ground.gd"

const SHEET := "res://assets/wolf_lake/mist.png"
const HALF := 8.0
## Where the five lie, dots from the lake's middle, and which of the six each is.
const PLACES := [[Vector2(-392, -46), 0], [Vector2(262, -118), 1], [Vector2(436, 34), 4], [Vector2(-300, 128), 2], [Vector2(196, 150), 3]]
## How near a bank comes to the hero of itself, tiles.
const OFF := 4.3

const CODE_ := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D banks : filter_nearest, repeat_disable;
uniform sampler2D cuts : filter_linear, repeat_disable;
uniform vec2 cell;
uniform vec2 mid;
uniform vec2 org;
uniform vec2 span;
uniform float tall = 1.0;
uniform float thin = 0.0;
uniform float clock = 0.0;
// (the cloud before the moon: from where to where its shade lies over the lake: snow/wolf_lake.gd SHADE)
uniform vec3 shade = vec3(0.0);
varying vec2 w;
varying flat float foot;
const vec2 FIELD = vec2(512.0, 160.0);
const float TOP = 36.0;
const float LOW = 2.0;
const float STEP = 5.0;
const float HALF = 8.0;
// (step by step from the lowest: its flat top; the light just inside its edge; its front; its edge under the moon)
const vec3 FLAT[5] = { vec3(0.290, 0.322, 0.588), vec3(0.404, 0.451, 0.718), vec3(0.541, 0.592, 0.824), vec3(0.706, 0.753, 0.922), vec3(0.867, 0.902, 0.980) };
const vec3 NEAR[5] = { vec3(0.349, 0.384, 0.647), vec3(0.478, 0.529, 0.780), vec3(0.624, 0.675, 0.875), vec3(0.788, 0.827, 0.953), vec3(0.922, 0.945, 0.992) };
const vec3 FRONT[5] = { vec3(0.208, 0.235, 0.471), vec3(0.314, 0.349, 0.620), vec3(0.447, 0.494, 0.741), vec3(0.596, 0.647, 0.855), vec3(0.753, 0.796, 0.937) };
const vec3 EDGE[5] = { vec3(0.576, 0.635, 0.831), vec3(0.737, 0.792, 0.929), vec3(0.871, 0.906, 0.980), vec3(0.965, 0.976, 1.0), vec3(1.0, 1.0, 1.0) };
void vertex() {
	if (VERTEX.y < -HALF) { VERTEX.y = -HALF - (-VERTEX.y - HALF) * tall - 2.0; }
	w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	foot = floor((MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).y + 0.5);
}
// (how high it stands over the floor at `q`, `a` to `b` how whole it is at this row's upper and lower end: cut, or parted)
float high(vec2 q, float a, float b) {
	vec2 u = q - mid + FIELD * 0.5;
	if (u.x < 1.0 || u.y < 1.0 || u.x >= FIELD.x - 1.0 || u.y >= FIELD.y - 1.0) { return 0.0; }
	vec2 t = texelFetch(banks, ivec2(cell + u), 0).rg;
	float h = t.r * TOP;
	if (h < 0.6) { return 0.0; }
	h = h * tall + 1.1 * sin(clock * 0.55 + u.x * 0.019 + u.y * 0.07) * min(1.0, h / 7.0);
	h *= smoothstep(0.24, 0.80, mix(a, b, clamp((q.y - foot + HALF) / (2.0 * HALF), 0.0, 1.0)) + (t.g - 0.5) * 0.46);
	return h - thin * 34.0 * (0.30 + 1.35 * t.g);
}
float laid(float h) { return h <= LOW ? 0.0 : LOW + STEP * floor((h - LOW) / STEP); }
void fragment() {
	vec2 p = floor(w) + 0.5;
	float a = texture(cuts, (vec2(p.x, foot - HALF) - org) / span).r;
	float b = texture(cuts, (vec2(p.x, foot + HALF) - org) / span).r;
	float row = floor(w.y);
	float z = min(floor(TOP * tall), foot + HALF - 1.0 - row);
	float least = max(0.0, foot - HALF - row);
	float h = 0.0;
	bool met = false;
	// (what stands nearest to us of this row, dot by dot down to the floor)
	for (int i = 0; i < 17; i++) {
		if (z < least) { break; }
		h = laid(high(vec2(p.x, p.y + z), a, b));
		if (h >= z && h > 0.0) { met = true; break; }
		z -= 1.0;
	}
	if (!met) {
		// (its shade on the ice)
		float s = 0.0;
		for (int i = 2; i < 6; i += 2) { if (laid(high(p - vec2(1.0, float(i)), a, b)) > 0.0) { s = 1.0; } }
		if (s < 0.5 || row < foot - HALF || row >= foot + HALF + 5.0) { discard; }
		COLOR = vec4(0.094, 0.122, 0.298, 0.40);
	} else {
		float many = max(1.0, floor((26.0 * tall - LOW) / STEP));
		bool top = z > h - 0.5;
		float k = top ? (h - LOW) / STEP : z <= LOW ? 0.0 : ceil((z - LOW) / STEP);
		int n = int(clamp(floor(k / many * 4.0 + 0.5), 0.0, 4.0));
		vec3 c = FRONT[n];
		if (top) {
			vec2 q = vec2(p.x, p.y + z);
			c = laid(high(q - vec2(1.0), a, b)) < h ? EDGE[n] : laid(high(q - vec2(3.0), a, b)) < h ? NEAR[n] : FLAT[n];
		}
		COLOR = vec4(c, k < 0.5 ? 0.82 : 1.0);
	}
	if (shade.z > 0.0) {
		float s = w.x + 0.42 * w.y + 30.0 * sin(w.y * 0.019) + 19.0 * sin(w.x * 0.031 + 1.0);
		float in_ = step(shade.x, s) * step(s, shade.y);
		COLOR.rgb *= mix(vec3(1.0), vec3(0.52, 0.55, 0.72), shade.z * in_);
	}
}
"""

var lake
var banks: Array = []
var _sheet_px := Vector2.ZERO
## The stones and the plates, where no mist lies: [world, tiles].
var _stones: Array = []
static var _shader_: Shader = null


## ONE BANK: where it is (world) and where it goes; how high it stands, times what it is painted; how much of it the wind has torn away.
class Bank extends RefCounted:
	var of
	var n := 0
	var kind := 0
	var home := Vector2.ZERO
	var at := Vector2.ZERO
	var v := Vector2.ZERO
	## (called: to a place, so fast, tiles a second; it comes in slowly at the end)
	var to = null
	var pace := 0.0
	var tall := 1.0
	var tall_to := 1.0
	var thin := 0.0
	var thin_to := 0.0
	## (how fast it rises or sinks, and is torn away or gathers, a second)
	var quick := 0.8
	var own := 0.0
	var mat: ShaderMaterial
	var rows: Array = []

	func call_to(p, pace_ := 4.0, tall_ := 1.0, quick_ := 1.6) -> void:
		to = p
		pace = pace_
		tall_to = tall_
		quick = quick_

	func let_go() -> void:
		to = null
		tall_to = 1.0
		quick = 0.7

	func step(dt: float) -> void:
		var want := Vector2.ZERO
		if to != null:
			var d: Vector2 = (to as Vector2) - at
			want = d.normalized() * minf(pace, d.length() * 3.2)
			v = v.move_toward(want, dt * pace * 4.0)
		else:
			# (about its place, so slowly that one sees it only by looking twice; the wind leans on it)
			own += dt
			var p: Vector2 = home + Vector2(0.9 * sin(own * 0.13 + n * 2.1), 0.9 * cos(own * 0.11 + n * 1.3))
			want = (p - at).limit_length(0.55)
			var h = of.hero
			if h != null and is_instance_valid(h):
				var off: Vector2 = at - h.world
				if off.length() < of.OFF:
					want += off.normalized() * (of.OFF - off.length()) * 1.1
			for o in of.banks:
				if o != self:
					var off: Vector2 = at - o.at
					if off.length() < 4.6:
						want += off.normalized() * (4.6 - off.length()) * 0.4
			v = v.move_toward(want.limit_length(1.7), dt * 1.2)
		at += v * dt
		tall = move_toward(tall, tall_to, dt * quick)
		thin = move_toward(thin, thin_to, dt * quick)

	func lay(clock: float, shade: Vector3) -> void:
		var s: Vector2 = Iso.to_screen(at.x, at.y).round()
		var seen: bool = thin < 0.99
		mat.set_shader_parameter("mid", s)
		mat.set_shader_parameter("tall", tall)
		mat.set_shader_parameter("thin", thin)
		mat.set_shader_parameter("clock", clock + n * 7.0)
		mat.set_shader_parameter("shade", shade)
		for q in rows:
			q[0].visible = seen
			q[0].position = s + Vector2(0, float(q[1]) + HALF)

	## Does it lie over `p` (world), its field drawn in by `less` dots?
	func over(p: Vector2, less := 0.0) -> bool:
		var d := Iso.to_screen(p.x - at.x, p.y - at.y)
		var q: Dictionary = of.lake.land_mist["banks"][kind]
		return thin < 0.6 and pow(d.x / (float(q["a"]) - less), 2.0) + pow(d.y / (float(q["b"]) - less * 0.4), 2.0) < 1.0


func lay_on(m, on_) -> void:
	name = "wolf_mist"
	icy = true
	mgr = m.mgr
	hero = mgr.hero
	lake = on_
	rock = lake.block
	stands_at = lake.lees
	home = lake.middle
	mid = lake.mid
	for q in lake.lees:
		_stones.append([Vector2(q[0], q[1]), 0.8])
	for q in lake.land["things"]:
		if str(q[0]).begins_with("small") or q[0] == "boat":
			_stones.append([Iso.to_world(mid + Vector2(q[1], q[2])), 0.7 if q[0] != "boat" else 1.5])
	# (whole over the lake and a little way up its banks; none lies round what stands there: those are parted each frame)
	var im := Image.create(GRID, GRID, false, Image.FORMAT_RGBA8)
	im.fill(Color.WHITE)
	_whole.resize(GRID * GRID)
	_whole.fill(1.0)
	im.resize(SIDE, SIDE, Image.INTERPOLATE_NEAREST)
	_pictures(im)
	_over.visible = false
	lake.flats.add_child(self)
	if _shader_ == null:
		_shader_ = Shader.new()
		_shader_.code = CODE_
	var sheet: Texture2D = load(SHEET)
	for i in PLACES.size():
		var b := Bank.new()
		b.of = self
		b.n = i
		b.kind = PLACES[i][1]
		b.home = Iso.to_world(mid + PLACES[i][0])
		b.at = b.home
		b.own = i * 3.0
		var Q: Dictionary = lake.land_mist["banks"][b.kind]
		b.mat = ShaderMaterial.new()
		b.mat.shader = _shader_
		for q in [["banks", sheet], ["cuts", _view.get_texture()], ["cell", Vector2(Q["at"][0], Q["at"][1])], ["org", mid - SPAN / 2.0], ["span", SPAN]]:
			b.mat.set_shader_parameter(q[0], q[1])
		for r in Q["rows"]:
			var n := Polygon2D.new()
			n.polygon = PackedVector2Array([Vector2(r[1], -HALF - 0.01 - float(r[3])), Vector2(r[2], -HALF - 0.01 - float(r[3])), Vector2(r[2], HALF + 6.0), Vector2(r[1], HALF + 6.0)])
			n.material = b.mat
			mgr.stands.add_child(n)
			b.rows.append([n, float(r[0])])
		banks.append(b)
	for b in banks:
		b.lay(0.0, Vector3.ZERO)


func _process(dt: float) -> void:
	if hero == null or not is_instance_valid(hero):
		return
	t += dt
	for i in range(cuts.size() - 1, -1, -1):
		cuts[i][3] += dt
		if float(cuts[i][3]) > float(cuts[i][4]) + CLOSE:
			cuts.remove_at(i)
	for i in range(blown.size() - 1, -1, -1):
		blown[i][2] += dt
		if float(blown[i][2]) > BLOWN:
			blown.remove_at(i)
	# (round the hero it is open, and before him, toward us, further)
	part(hero.world, 1.25, 1.0)
	part(hero.world + Vector2(0.7, 0.7), 1.15, 1.0)
	for q in _stones:
		part(q[0], q[1], 1.0)
	for b in banks:
		b.step(dt)
		b.lay(t, lake.shade)
	_paint.queue_redraw()


## Before the wolf says what it does this frame (act1/wolf_hunt.gd).
func fresh() -> void:
	parted.clear()


## The bank nearest to `p`, of those that lie whole and are not called.
func nearest(p: Vector2, not_near := Vector2.INF, off := 0.0):
	var best = null
	for b in banks:
		if b.thin > 0.3 or not_near != Vector2.INF and b.at.distance_to(not_near) < off:
			continue
		if best == null or p.distance_to(b.at) < p.distance_to(best.at):
			best = b
	return best


func let_go() -> void:
	for b in banks:
		b.let_go()


## (nothing of the glade's here)
func _moonlight(_near: bool) -> void:
	pass


func _leave() -> void:
	pass
