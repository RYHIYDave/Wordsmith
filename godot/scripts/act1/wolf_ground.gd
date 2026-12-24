## THE FOG OF THE MIST WOLF'S GLADE, THAT IS CUT (its fight thought anew: act1/wolf_fight.gd WOLF_FIGHT, off). It lies knee-deep over the whole clearing; every
## blow of the hero's cuts it open down to the bare ground, and it closes again. The wolf is of it: where it is cut away, the wolf cannot be (`at`).
##   ONE SMALL PICTURE, 256 by 256, painted once a frame (`_Cuts` in a SubViewport): how whole the fog is at each place (red), how much it is raised there
##     (green). A cut is three pictures of a soft round laid down; some twenty of them at most are open at once.
##   ONE SHADER over the ground reads it: the fog in terraces, each with its dark side toward us, its pale top, and a bright rim along the edge toward the moon.
##     It is whole, never see-through, so nothing is drawn through anything: from the top terrace down, the first one a dot lies on is its colour.
##   WHO STANDS IN IT is hidden to the knee by a strip of the same fog laid again before each of them (`_Skirt`): being whole, laid twice it is the same.
##   A WEAK PHONE (`low`; by itself, once the frames come slow for two seconds; `--wolflow=1`): two terraces, no rims, no sides: a third of the reading.
extends Node2D

const Iso := preload("res://scripts/iso.gd")

## The glade's fog, while there is one: hero.gd _break_props and fx.gd event hand it every blow.
static var live = null
static var low := false

## So much floor under the small picture, world px (the floor's depth is seen at half its length).
const SPAN := Vector2(832, 416)
const SIDE := 256
const PX := 256.0 / 832.0
## Its depth, world px; how high the raised may stand (green at full).
const DEEP := 19.0
const UP := 128.0
## A cut stays open so long, then closes from its edges in so long, seconds; fire's stays longer.
const OPEN := 3.0
const CLOSE := 2.2
const MOST := 40

const CODE := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D cuts : filter_linear, repeat_disable;
uniform sampler2D grain : filter_linear, repeat_enable;
uniform vec2 org;
uniform vec2 span;
uniform float clock = 0.0;
uniform float deep = 19.0;
uniform float thick = 1.0;
uniform int n = 4;
uniform float gap = 6.0;
uniform float foot = -1e9;
uniform float full = 1.0;
uniform float dusk = 0.0;
varying vec2 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
const vec3 R0 = vec3(0.172, 0.180, 0.345);
const vec3 R1 = vec3(0.243, 0.247, 0.447);
const vec3 R2 = vec3(0.345, 0.353, 0.565);
const vec3 R3 = vec3(0.475, 0.490, 0.682);
const vec3 R4 = vec3(0.625, 0.648, 0.798);
const vec3 R5 = vec3(0.790, 0.813, 0.900);
const vec3 R6 = vec3(0.925, 0.940, 0.980);
vec3 ramp(float i) { i = max(i, 0.0); return i < 1.0 ? mix(R0, R1, i) : i < 2.0 ? mix(R1, R2, i - 1.0) : i < 3.0 ? mix(R2, R3, i - 2.0) : i < 4.0 ? mix(R3, R4, i - 3.0) : i < 5.0 ? mix(R4, R5, i - 4.0) : mix(R5, R6, min(1.0, i - 5.0)); }
// (how high the fog stands over a point of the floor)
float H(vec2 q) {
	vec2 m = texture(cuts, (q - org) / span).rg;
	float b = texture(grain, (q + vec2(clock * 5.0, clock * 0.7)) / vec2(512.0, 256.0)).r;
	float f = texture(grain, (q + vec2(-clock * 3.0, clock * 0.4)) / vec2(512.0, 256.0)).g - 0.5;
	float lie = smoothstep(0.25, 0.75, m.r + f * 0.5);
	return deep * clamp(0.04 + thick * (2.15 * b - 0.52) + 0.55 * f, 0.0, 1.3) * lie + m.g * 128.0 * clamp(0.85 + 0.5 * (b - 0.47) + 2.6 * f, 0.4, 1.7) * smoothstep(0.08, 0.4, m.r + f * 0.4);
}
void fragment() {
	vec2 p = floor(w) + 0.5;
	float wob = foot > -1e8 ? (texture(grain, vec2(p.x / 160.0, 0.37)).r - 0.5) * 16.0 : 0.0;
	float row = foot + wob;
	vec4 c = vec4(0.0);
	for (int k = n - 1; k >= 0; k--) {
		float z = 1.5 + gap * float(k);
		vec2 q = p + vec2(0.0, z);
		if (q.y < row) { break; }
		float t = 1.0 + (n < 7 ? min(1.0, z / deep) : float(k) / float(n - 1)) * 3.9;
		float lit = texture(grain, p / vec2(1500.0, 700.0) + vec2(0.2, 0.1)).r;
		float g = floor(clamp(0.50 + 1.12 * lit, 0.70, 1.24) * 14.0) / 14.0;
		float hh = H(q);
		if (hh > z) {
			// (what is thrown up over the rest catches the moon)
			float up = texture(cuts, (q - org) / span).g;
			g = mix(g, 1.16, 0.8 * smoothstep(0.03, 0.12, up));
			t += 0.8 * smoothstep(0.03, 0.12, up);
			// (the wall it makes of it is dark)
			g *= 1.0 - dusk * (0.34 + 0.16 * smoothstep(0.1, 0.5, up));
			t -= dusk * 2.1 * smoothstep(0.05, 0.3, up);
			vec3 a = ramp(t);
			// (a rim along a crest, not along every step of a slope)
			if (full > 0.5 && hh < z + gap * 1.7 && (dusk < 0.5 || up < 0.12 || hh > up * 118.0)) {
				if (H(q + vec2(-2.0, -1.0)) <= z) { a = mix(a, R6, 0.8); g = 0.35 + 0.65 * g; }
				else if (H(q + vec2(-4.0, -3.0)) <= z) { a = mix(a, R5, 0.45); }
			}
			c = vec4(min(a * g, vec3(1.0)), 1.0);
			break;
		}
		if (full > 0.5 && k > 0 && (H(q - vec2(0.0, gap * 0.35)) > z || H(q - vec2(0.0, gap * 0.8)) > z)) {
			float su = smoothstep(0.03, 0.12, texture(cuts, (q - org) / span).g);
			c = vec4(mix(R0, ramp(t), 0.74 + 0.16 * su + 0.10 * dusk) * mix(g, 1.15, 0.8 * su) * (1.0 - 0.42 * dusk), 1.0);
			break;
		}
	}
	if (c.a < 0.5) { discard; }
	c.rgb = mix(c.rgb, c.rgb * vec3(0.84, 0.93, 1.08), dusk);
	COLOR = c;
}"""

static var _sh: Shader = null
static var _soft: GradientTexture2D = null
static var _heap: GradientTexture2D = null

var hero
var mgr
var look
var home := Vector2.ZERO      # the clearing's middle, world
var mid := Vector2.ZERO       # and on the screen
var t := 0.0
## How much of it there is, 0 to 1 (it gathers as the hero comes, and goes with the wind); how deep it lies, times.
var amount := 1.0
var deep := 1.0
## How dark it has grown (its ring of eyes).
var dusk := 0.0
## The place, if it is painted anew (pinewood_anew.gd): the hour over it is its own then, and what stands in the glade is known: [[x, y, stone or tree], ...].
var place = null
var stands_at: Array = []
var runners: Array = []
## (who else stands in it, said each frame: [name, world, half its width]: its arrival)
var before: Array = []
var rock := Vector2.INF
var hole := Vector2.INF
## [from, to (floor lengths of the small picture), half its width there, seconds since, how long it stays, how much of it (0 to 1), whose]
var cuts: Array = []
## What raises it this frame: [place on the screen, half its width, half its depth, how high (world px), which way it lies]; and what parts it: [place, radius, how much].
var raised: Array = []
var parted: Array = []
## Whole banks of it, crest to crest: [[place, up its crest's one side, crest, down the other: small-picture points; height px], ...] along it.
var banks: Array = []
var _view: SubViewport
var _paint: Node2D
var _over: Node2D
var _sheet: Polygon2D
var _skirts := {}
var _slow := 0.0
var _whole := PackedFloat32Array()


## The clearing's own fog, made as the hero comes near: `m` the wolf.
static func of(m):
	if live != null and is_instance_valid(live):
		return live
	if m.mgr == null or m.mgr.hero == null or m.mgr.hero.monsters == null or m.mgr.stands == null:
		return null
	var L = m.mgr.main.look if m.mgr.main != null else null
	if L == null or L.flat_layer == null:
		return null
	live = new()
	live._lay(m, L)
	return live


func _lay(m, L) -> void:
	name = "wolf_ground"
	mgr = m.mgr
	hero = mgr.hero
	look = L
	home = m.world
	# (the clearing: what may be walked on within ten tiles of its middle, reached from it, its edge soft)
	var open := {}
	var from := home
	var go: Array = [Vector2i(floori(home.x), floori(home.y))]
	open[go[0]] = true
	while not go.is_empty():
		var q: Vector2i = go.pop_back()
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var r: Vector2i = q + d
			if not open.has(r) and mgr.map.walkable(r.x, r.y) and Vector2(r - Vector2i(from)).length() < 8.5:
				open[r] = true
				go.append(r)
	# (its middle is the middle of what is open there, not where the wolf happens to lie)
	var sum := Vector2.ZERO
	for q in open:
		sum += Vector2(q) + Vector2(0.5, 0.5)
	home = sum / open.size()
	mid = Iso.to_screen(home.x, home.y).round()
	var im := Image.create(64, 64, false, Image.FORMAT_RGBA8)
	for y in 64:
		for x in 64:
			var s := mid + (Vector2(x + 0.5, y + 0.5) / 64.0 - Vector2(0.5, 0.5)) * SPAN
			var w := Vector2(s.x / 32.0 + s.y / 16.0, s.y / 16.0 - s.x / 32.0) * 0.5
			var far := 1.0 - smoothstep(8.4, 10.0, w.distance_to(home))
			im.set_pixel(x, y, Color(far if open.has(Vector2i(floori(w.x), floori(w.y))) else 0.0, 0, 0, 1))
	im.resize(32, 32, Image.INTERPOLATE_BILINEAR)
	im.resize(SIDE, SIDE, Image.INTERPOLATE_CUBIC)
	_whole.resize(64 * 64)
	for y in 64:
		for x in 64:
			_whole[y * 64 + x] = im.get_pixel(x * 4 + 2, y * 4 + 2).r
	if _soft == null:
		var g := Gradient.new()
		g.offsets = PackedFloat32Array([0.0, 0.6, 1.0])
		g.colors = PackedColorArray([Color.WHITE, Color.WHITE, Color(1, 1, 1, 0)])
		_soft = GradientTexture2D.new()
		_soft.gradient = g
		_soft.fill = GradientTexture2D.FILL_RADIAL
		_soft.fill_from = Vector2(0.5, 0.5)
		_soft.fill_to = Vector2(1.0, 0.5)
		_soft.width = 64
		_soft.height = 64
	if _heap == null:
		_heap = _soft.duplicate()
		var g2 := Gradient.new()
		g2.offsets = PackedFloat32Array([0.0, 0.3, 0.65, 1.0])
		g2.colors = PackedColorArray([Color.WHITE, Color(1, 1, 1, 0.82), Color(1, 1, 1, 0.3), Color(1, 1, 1, 0)])
		_heap.gradient = g2
	_view = SubViewport.new()
	_view.size = Vector2i(SIDE, SIDE)
	_view.disable_3d = true
	_view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	_view.render_target_clear_mode = SubViewport.CLEAR_MODE_ALWAYS
	add_child(_view)
	var back := Sprite2D.new()
	back.texture = ImageTexture.create_from_image(im)
	back.centered = false
	_view.add_child(back)
	_over = _Cuts.new()
	_over.g = self
	_over.up = true
	_over.material = CanvasItemMaterial.new()
	_over.material.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	_view.add_child(_over)
	_paint = _Cuts.new()
	_paint.g = self
	_paint.material = CanvasItemMaterial.new()
	_paint.material.blend_mode = CanvasItemMaterial.BLEND_MODE_SUB
	_view.add_child(_paint)
	place = mgr.main.prison_anew
	if place != null and place.head.has("more") and (place.head["more"] as Dictionary).has("den"):
		# (its own mist lies here now; its rock, its hollow and its stones are the den's: src/art/pinewood_things.ts)
		var den: Dictionary = place.head["more"]["den"]
		place.set("mist", false)
		rock = Vector2(den["rock"][0], den["rock"][1])
		hole = Vector2(den["hole"][0], den["hole"][1])
		stands_at = den["stands"]
	else:
		_old_out()
	if mgr.main.has_method("_arg") and mgr.main._arg("wolflow") == "1":
		low = true
	look.flat_layer.add_child(self)
	_sheet = _poly(Rect2(mid - SPAN / 2.0 - Vector2(0, 60), SPAN + Vector2(0, 60)))
	_sheet.z_index = 0
	look.flat_layer.add_child(_sheet)


## The old drifts of mist painted on its ground and the shaft of light over it, out (the look's own pieces of these two sizes, near it).
const OLD_MIST := Vector2(200, 80)
const OLD_SHAFT := Vector2(200, 320)


func _old_out() -> void:
	for n in look.floor_layer.get_children():
		if not ("gone" in n and "items" in n):
			continue
		var hid := false
		for i in n.items.size():
			var it: Array = n.items[i]
			if str(it[0]) != "" and look._pics.has(it[0]) and look._pics[it[0]]["rect"].size == OLD_MIST and (it[1] as Vector2).distance_to(mid) < 700.0:
				n.gone[i] = 1
				hid = true
		if hid:
			n.queue_redraw()
	for n in mgr.stands.get_children():
		if n is Sprite2D and n.region_enabled and n.region_rect.size == OLD_SHAFT and n.position.distance_to(mid) < 500.0:
			n.set_meta("wolf_out", true)
			n.self_modulate.a = 0.0


func _poly(box: Rect2) -> Polygon2D:
	if _sh == null:
		_sh = Shader.new()
		_sh.code = CODE
	var p := Polygon2D.new()
	p.polygon = PackedVector2Array([box.position, Vector2(box.end.x, box.position.y), box.end, Vector2(box.position.x, box.end.y)])
	var s := ShaderMaterial.new()
	s.shader = _sh
	s.set_shader_parameter("cuts", _view.get_texture())
	s.set_shader_parameter("grain", load("res://assets/fx/wolf_fog.png"))
	s.set_shader_parameter("org", mid - SPAN / 2.0)
	s.set_shader_parameter("span", SPAN)
	p.material = s
	return p


func _exit_tree() -> void:
	_leave()
	if live == self:
		live = null


## World to the small picture.
func on(p: Vector2) -> Vector2:
	var s := Iso.to_screen(p.x, p.y) - mid
	return Vector2(s.x * PX + SIDE / 2.0, s.y * PX * 2.0 + SIDE / 2.0)


## How whole the fog is at `p`, 0 (bare ground, or none lies there) to 1: the same cuts, reckoned.
func at(p: Vector2) -> float:
	var q := on(p)
	var x := clampi(floori(q.x / 4.0), 0, 63)
	var y := clampi(floori(q.y / 4.0), 0, 63)
	var k := _whole[y * 64 + x] * amount
	for c in cuts:
		var d: Vector2 = c[1] - c[0]
		var u := clampf((q - (c[0] as Vector2)).dot(d) / d.length_squared(), 0.0, 1.0) if d.length_squared() > 0.01 else 0.0
		var r := q.distance_to((c[0] as Vector2) + d * u)
		k *= 1.0 - _k(c) * clampf((float(c[2]) * _w(c) * 1.25 - r) / (float(c[2]) * 0.4), 0.0, 1.0)
	return k


## How much of a cut is still open, and how wide it still is.
static func _k(c: Array) -> float:
	return float(c[5]) * (1.0 - smoothstep(float(c[4]) + CLOSE * 0.35, float(c[4]) + CLOSE, float(c[3]))) * minf(1.0, float(c[3]) / 0.05 + 0.4)


static func _w(c: Array) -> float:
	return 1.0 - 0.6 * smoothstep(float(c[4]), float(c[4]) + CLOSE, float(c[3]))


# --- what cuts it ---

## Cut open from `a` to `b` (world), `r` tiles to either side. `whose`: a blow that goes on (a shot flying) draws its last cut longer.
func lane(a: Vector2, b: Vector2, r: float, stay := OPEN, whose = null) -> void:
	if amount < 0.05 or a.distance_to(home) > 14.0 and b.distance_to(home) > 14.0:
		return
	var A := on(a)
	var B := on(b)
	# (a tile is 45 of the floor's own px, so 13.9 of the small picture's)
	var W := maxf(4.5, r * 45.25 * PX)
	if whose != null:
		for i in range(cuts.size() - 1, maxi(-1, cuts.size() - 9), -1):
			var c: Array = cuts[i]
			if c[6] == whose and (c[1] as Vector2).distance_to(A) < W * 2.4 + 8.0:
				# (still going the same way: longer)
				var d0: Vector2 = c[1] - c[0]
				var d1: Vector2 = B - c[0]
				if d0.length() < 6.0 or absf(d0.angle_to(d1)) < 0.16:
					c[1] = B
					c[2] = maxf(c[2], W)
					c[3] = minf(c[3], 0.1)
					return
				break
	# (one laid where one of the same lies already: that one again)
	for c in cuts:
		if (c[0] as Vector2).distance_to(A) < 5.0 and (c[1] as Vector2).distance_to(B) < 5.0 and absf(float(c[2]) - W) < 4.0:
			c[3] = minf(c[3], 0.1)
			c[4] = maxf(c[4], stay)
			return
	if cuts.size() >= MOST:
		cuts.pop_front()
	cuts.append([A, B, W, 0.0, stay, 1.0, whose])


## Every blow of the hero's that breaks what stands about breaks the fog (hero.gd _break_props): `r` tiles round `p`, by his move `i`.
func struck(i: int, p: Vector2, r: float) -> void:
	var fire: bool = hero != null and hero.loadout != null and str(hero.loadout.r(i).get("element", "")) == "fire"
	if r >= 1.0:
		lane(p, p, r * (1.1 if fire else 0.92), OPEN * (1.6 if fire else 1.0))
	else:
		# (a stroke's own lane is told by its swing; a shot's furrow is one, however many steps it flies)
		lane(p, p, maxf(0.62, r), OPEN * (1.6 if fire else 1.0), "m%d" % i)


## What the rules tell the looks (fx.gd event): what else of his goes through it.
const ROUNDS := {"roar": 0.9, "shrapnel": 0.8, "blaze": 1.1, "pyre": 1.1, "curse": 0.8, "tar": 0.7}


func told(e: Dictionary) -> void:
	match str(e.get("t", "")):
		"swing":
			var a := Vector2(e["x"], e["y"])
			var way := Vector2(e["dx"], e["dy"])
			lane(a + way * 0.35, a + way * (float(e["reach"]) + 0.9), 0.7)
		"beam":
			lane(Vector2(e["x0"], e["y0"]), Vector2(e["x1"], e["y1"]), maxf(0.6, float(e["w"])), OPEN, "beam")
		"arc":
			if not e.get("sky", false):
				lane(Vector2(e["x0"], e["y0"]), Vector2(e["x1"], e["y1"]), 0.45, OPEN * 0.7)
		"golemShot":
			lane(Vector2(e["x0"], e["y0"]), Vector2(e["x1"], e["y1"]), 0.55)
		"golemCharged":
			lane(Vector2(e["x0"], e["y0"]), Vector2(e["x1"], e["y1"]), maxf(0.45, float(e["r"]) * 0.8))
		"teslaZap":
			var from := Vector2(e["x"], e["y"])
			for q in e["to"]:
				var to := Vector2(q["x"], q["y"])
				lane(from, to, 0.45, OPEN * 0.7)
				from = to
		"hellwave":
			var a := Vector2(e["x"], e["y"])
			lane(a, a + Vector2(e["dx"], e["dy"]) * float(e["far"]), 0.6, OPEN * 1.6)
		"damning":
			for q in e["at"]:
				var c: Vector2 = q if q is Vector2 else Vector2(q["x"], q["y"])
				lane(c, c, 0.8, OPEN * 1.4)
		"burst":
			if float(e.get("r", 0.0)) > 0.0:
				var fire: bool = str(e.get("el", "")) == "fire"
				var c := Vector2(e["x"], e["y"])
				lane(c, c, float(e["r"]) * (1.1 if fire else 0.9), OPEN * (1.6 if fire else 1.0))
		_:
			if ROUNDS.has(e.get("t", "")) and float(e.get("r", 0.0)) > 0.0:
				var c := Vector2(e["x"], e["y"])
				lane(c, c, float(e["r"]) * float(ROUNDS[e["t"]]), OPEN * 1.3)


## Is what cuts it cutting it at `p` now (his blow, this very moment), `r` tiles off at most?
func cut_now(p: Vector2, r: float) -> bool:
	var q := on(p)
	for c in cuts:
		if float(c[3]) > 0.12:
			continue
		var d: Vector2 = c[1] - c[0]
		var u := clampf((q - (c[0] as Vector2)).dot(d) / d.length_squared(), 0.0, 1.0) if d.length_squared() > 0.01 else 0.0
		if q.distance_to((c[0] as Vector2) + d * u) < float(c[2]) + r * 45.25 * PX:
			return true
	return false


## All that is open closes now (its wave has gone over it): as if its time were up.
func heal() -> void:
	for c in cuts:
		c[3] = maxf(float(c[3]), float(c[4]) + CLOSE * 0.4)


# --- what raises it: said each frame it does ---

## A hump `up` world px high at `p`, `wide` tiles either way along `way`, `deep_` across it.
func hump(p: Vector2, wide: float, deep_: float, up: float, way := Vector2(1, 0)) -> void:
	raised.append([on(p), wide * 45.25 * PX, deep_ * 45.25 * PX, up, on(p + way) - on(p)])


## A BANK of it: `line` its crest (world), `ups` how high at each point (world px), `out` which way it falls away at each (world, one tile), so far on the
## side it comes from (`steep`) and so far behind (`slope`), tiles.
func bank(line: PackedVector2Array, ups: PackedFloat32Array, out: PackedVector2Array, steep: float, slope: float) -> void:
	var q: Array = []
	for i in line.size():
		q.append([on(line[i] - out[i] * steep), on(line[i]), on(line[i] + out[i] * slope * 0.4), on(line[i] + out[i] * slope), ups[i] / UP])
	banks.append(q)


## How far it is cut open at `p` (0: not at all), whether fog ever lay there or not.
func opened(p: Vector2) -> float:
	var q := on(p)
	var k := 1.0
	for c in cuts:
		var d: Vector2 = c[1] - c[0]
		var u := clampf((q - (c[0] as Vector2)).dot(d) / d.length_squared(), 0.0, 1.0) if d.length_squared() > 0.01 else 0.0
		k *= 1.0 - _k(c) * clampf((float(c[2]) * _w(c) * 1.25 - q.distance_to((c[0] as Vector2) + d * u)) / (float(c[2]) * 0.4), 0.0, 1.0)
	return 1.0 - k


## Pressed down at `p`, `r` tiles round, `k` of it.
func part(p: Vector2, r: float, k: float) -> void:
	parted.append([on(p), r * 45.25 * PX, k])


class _Cuts extends Node2D:
	var g
	var up := false

	func _draw() -> void:
		if up:
			for q in g.raised:
				var a: float = (q[4] as Vector2).angle()
				draw_set_transform(q[0], a, Vector2(float(q[1]), float(q[2])) / 32.0)
				draw_texture(g._heap, Vector2(-32, -32), Color(0, float(q[3]) / UP, 0))
			draw_set_transform(Vector2.ZERO)
			for b in g.banks:
				for i in b.size() - 1:
					var a: Array = b[i]
					var c: Array = b[i + 1]
					var ka: float = a[4]
					var kc: float = c[4]
					if ka < 0.01 and kc < 0.01:
						continue
					for j in 3:
						var lo := [0.0, 1.0, 0.82][j] as float
						var hi := [1.0, 0.82, 0.0][j] as float
						draw_primitive(PackedVector2Array([a[j], a[j + 1], c[j + 1], c[j]]), PackedColorArray([Color(0, ka * lo, 0), Color(0, ka * hi, 0), Color(0, kc * hi, 0), Color(0, kc * lo, 0)]), PackedVector2Array())
			return
		if g.amount < 1.0:
			draw_set_transform(Vector2.ZERO)
			draw_rect(Rect2(0, 0, SIDE, SIDE), Color(1.0 - g.amount, 0, 0))
		for q in g.parted:
			var r := float(q[1]) / 32.0
			draw_set_transform(q[0], 0.0, Vector2(r, r))
			draw_texture(g._soft, Vector2(-32, -32), Color(float(q[2]), 0, 0))
		for c in g.cuts:
			var k: float = g._k(c)
			if k <= 0.0:
				continue
			var w: float = float(c[2]) * g._w(c) * 1.35
			var d: Vector2 = c[1] - c[0]
			var L := d.length()
			var col := Color(k, 0, 0)
			draw_set_transform(c[0], d.angle() if L > 0.01 else 0.0, Vector2.ONE)
			draw_texture_rect_region(g._soft, Rect2(-w, -w, w, w * 2.0), Rect2(0, 0, 32, 64), col)
			if L > 0.01:
				draw_texture_rect_region(g._soft, Rect2(0, -w, L, w * 2.0), Rect2(31.5, 0, 1, 64), col)
			draw_texture_rect_region(g._soft, Rect2(L, -w, w, w * 2.0), Rect2(32, 0, 32, 64), col)


# --- each frame ---

func _process(dt: float) -> void:
	if hero == null or not is_instance_valid(hero):
		return
	t += dt
	var near: bool = hero.world.distance_to(home) < 22.0
	visible = near
	_sheet.visible = near
	_view.render_target_update_mode = SubViewport.UPDATE_ALWAYS if near else SubViewport.UPDATE_DISABLED
	for i in range(cuts.size() - 1, -1, -1):
		cuts[i][3] += dt
		if float(cuts[i][3]) > float(cuts[i][4]) + CLOSE:
			cuts.remove_at(i)
	if not near:
		return
	# (a phone that cannot keep up: the frames of the last two seconds)
	_slow = maxf(0.0, _slow + (dt if dt > 0.030 and dt < 0.2 else -dt * 0.5))
	if _slow > 2.0 and OS.has_feature("mobile"):
		low = true
	var top := 1.3 * DEEP * deep
	for q in raised:
		top = maxf(top, DEEP * deep + float(q[3]))
	for b in banks:
		for q in b:
			top = maxf(top, DEEP * deep + float(q[4]) * UP)
	_give(_sheet.material, -1e9, top)
	_skirt("hero", hero.world, 64.0, top)
	for m in mgr.list:
		if is_instance_valid(m) and not m.dead and m.visible and m.world.distance_to(home) < 11.0:
			_skirt(m.get_instance_id(), m.world, 150.0 if m.kind == "mistwolf" else 60.0, top)
	if hero.kit != null and hero.kit.get("golems") != null:
		for g in hero.kit.golems:
			_skirt("golem%s" % g["id"], Vector2(g["x"], g["y"]), 60.0, top)
	if top > DEEP * 1.6:
		# (it stands high: what stands in the glade stands in it)
		for i in stands_at.size():
			var p := Vector2(stands_at[i][0], stands_at[i][1])
			if p.distance_to(hero.world) < 11.0:
				_skirt("stand%d" % i, p, 74.0, top)
		if rock != Vector2.INF:
			_skirt("rock", rock + Vector2(0.9, 0.9), 96.0, top)
	for q in before:
		_skirt(q[0], q[1], q[2], top)
	before = []
	# (and the wolves that run in its wave: wolf_fight.gd)
	for w in runners:
		if is_instance_valid(w) and w.visible:
			_skirt(w.get_instance_id(), Iso.to_world(w.position), 120.0, top)
	for k in _skirts.keys():
		if _skirts[k][1] != Engine.get_process_frames():
			_skirts[k][0].queue_free()
			_skirts.erase(k)
	if place == null:
		_moonlight(near)
	_over.queue_redraw()
	_paint.queue_redraw()


## Before the wolf says what it does this frame (wolf_fight.gd).
func fresh() -> void:
	raised.clear()
	parted.clear()
	banks.clear()


func _give(s: ShaderMaterial, foot: float, top: float) -> void:
	var n := maxi(2, ceili((top - 1.5) / 6.0))
	var gap := 6.0
	if n > 11:
		n = 11
		gap = (top - 1.5) / 11.0
	if low:
		n = 2
		gap = (top - 1.5) / 2.4
	s.set_shader_parameter("n", n)
	s.set_shader_parameter("gap", gap)
	s.set_shader_parameter("clock", t)
	s.set_shader_parameter("deep", DEEP * deep)
	s.set_shader_parameter("foot", foot)
	s.set_shader_parameter("dusk", dusk)
	s.set_shader_parameter("full", 0.0 if low else 1.0)


## THE CLEARING BY MOONLIGHT: what the wood is painted with goes blue and dark as he comes into it; whoever moves in it, and the fog, keep their own colours.
const NIGHT := Color(0.56, 0.68, 1.0)
var _dusk := 0.0


func _moonlight(_near: bool) -> void:
	var k := 1.0 - smoothstep(9.0, 17.0, hero.world.distance_to(home))
	k *= amount if amount < 1.0 and not hero.alive else 1.0
	_dusk = k
	var c := Color.WHITE.lerp(NIGHT, k)
	look.floor_layer.modulate = c
	var s = mgr.stands
	s.modulate = c
	var own := Color(1.0 / c.r, 1.0 / c.g, 1.0 / c.b)
	_keep(hero, own)
	for m in mgr.list:
		if is_instance_valid(m):
			_keep(m, own)
	for q in _skirts:
		_keep(_skirts[q][0], own)


func _keep(n: CanvasItem, own: Color) -> void:
	n.modulate = Color(own.r, own.g, own.b, n.modulate.a)


func _leave() -> void:
	if place != null:
		if is_instance_valid(place):
			place.set("mist", true)
		return
	if look != null and is_instance_valid(look) and look.floor_layer != null:
		look.floor_layer.modulate = Color.WHITE
	if mgr != null and is_instance_valid(mgr) and is_instance_valid(mgr.stands):
		mgr.stands.modulate = Color.WHITE
	if hero != null and is_instance_valid(hero):
		_keep(hero, Color.WHITE)


## The strip of it before one who stands at `p`, `wide` world px to either side.
func _skirt(who, p: Vector2, wide: float, top: float) -> void:
	var s := Iso.to_screen(p.x, p.y).round()
	var g = _skirts.get(who)
	if g == null:
		var q := _poly(Rect2(-wide, -top - 8.0, wide * 2.0, top + 60.0))
		mgr.stands.add_child(q)
		g = [q, 0, top]
		_skirts[who] = g
	g[1] = Engine.get_process_frames()
	if absf(float(g[2]) - top) > 1.0:
		g[2] = top
		g[0].polygon = PackedVector2Array([Vector2(-wide, -top - 8.0), Vector2(wide, -top - 8.0), Vector2(wide, 52), Vector2(-wide, 52)])
	g[0].position = s + Vector2(0, 0.6)
	_give(g[0].material, s.y, top)
