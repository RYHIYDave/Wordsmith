## THE MIST ON THE MIST WOLF'S LAKE (snow/wolf_lake.gd), as his drawn page has it (docs/audit/2026-12-23/wolf-fight/fight_drawn.png, its first picture): FIVE BANKS that lie on
## the ice, knee-deep, each with a shape and an end (src/art/wolf_mist.ts paints how high each stands; tools/wolf_mist_bake.ts). Nothing of it lies over the whole picture.
##   ITS COST: a dot of it is asked for only where mist can be (each row's boxes, and how high it stands near there: both baked): what one sees is the same as if all were asked.
##   IN WHOLE DOTS, laid in his page's own steps, six dots high: along each step's upper left edge the moon, its flat top, its darker face. PALER THAN THE ICE, always: its own shade is as light
##   as the lightest ice (as dark as its floor it is a ledge of rock); he is black before it. Its foot thins out over the ice in a few see-through strips, broken.
##   AND IT CREEPS: its rims roll slowly along the wind, also where the bank stays (what does not move is stone).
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
// (risen together, as a ring round the hero: so much of it stands as one low wall, whose top is as uneven as it lay)
uniform float rise = 0.0;
uniform float thin = 0.0;
uniform float clock = 0.0;
// (the cloud before the moon: from where to where its shade lies over the lake: snow/wolf_lake.gd cloud)
uniform vec3 shade = vec3(0.0);
varying vec2 w;
varying flat float foot;
const vec2 FIELD = vec2(512.0, 160.0);
const float TOP = 36.0;
const float HALF = 8.0;
// (where one row of it ends and the next begins wanders, so that who stands between the two is met by a torn edge, not by a ruled one)
const float WANDERS = 7.0;
const float HAIR = 0.013;
// (HIS PAGE'S OWN STEPS, tools/mist_wolf_fight_drawn.py bands: how high each lies; its flat top, its face toward us, how whole it is)
const float HIGH[6] = { 1.5, 7.5, 13.5, 20.45, 27.4, 34.3 };
const int LAID[7] = { 0, 1, 7, 13, 20, 27, 34 };
const vec3 FLAT[6] = { vec3(0.800, 0.838, 0.960), vec3(0.752, 0.797, 0.948), vec3(0.835, 0.872, 0.976), vec3(0.912, 0.936, 0.991), vec3(0.930, 0.950, 0.993), vec3(0.940, 0.958, 0.995) };
const vec3 FACE[6] = { vec3(0.628, 0.674, 0.888), vec3(0.628, 0.674, 0.888), vec3(0.672, 0.718, 0.912), vec3(0.738, 0.784, 0.942), vec3(0.750, 0.795, 0.946), vec3(0.750, 0.795, 0.946) };
const float ROLLS = 2.6;
const ivec2 GRAIN = ivec2(0, 480);
const vec3 PALE = vec3(0.875, 0.905, 0.985);
const vec3 MOON = vec3(0.985, 0.992, 1.0);
void vertex() {
	if (COLOR.r > 0.5 && (tall > 1.0 || rise > 0.0)) { VERTEX.y -= 26.0 * max(0.0, tall - 1.0) + rise + 8.0; }
	// (a hair to the side: where a pixel's middle falls on the border of two dots all the rows are to take the same one, or a dot there is in none of them; the box goes along by the
	// same hair, or a dot on its own border is in no box)
	VERTEX -= HAIR;
	w = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy + HAIR;
	foot = floor((MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).y + 0.5);
}
// (IS THE LINE `s` UNDER THE DOT `at` (of the sheet), `x` to the side, HIGH ENOUGH FOR STEP `k`? `u`: the dot in the bank's field; `ab`: how whole it is at this row's upper and lower end,
// cut or parted, and how far down the row the dot is)
bool on(ivec2 at, vec2 u, int x, int s, int k, vec3 ab) {
	float y = u.y + float(s);
	if (y < 1.0 || y >= FIELD.y - 1.0) { return false; }
	vec2 t = texelFetch(banks, at + ivec2(x, s), 0).rg;
	float h = (t.r + t.g / 256.0) * TOP * tall;
	if (h < 0.5) { return false; }
	if (rise > 0.0) { h += rise * smoothstep(1.0, 9.0, h); }
	// (two slow rolls along the wind, one long, one short, neither of them straight)
	float l = u.x + float(x);
	h += ROLLS * (0.6 * sin(l * 0.038 - clock * 0.52 + 1.6 * sin(y * 0.115 + clock * 0.09)) + 0.4 * sin(l * 0.016 + y * 0.10 - clock * 0.23)) * min(1.0, h / 7.0);
	// (cut or parted it goes down to the ice step by step, over the width of a hero, one step behind the other: never one steep edge)
	float whole = (mix(ab.x, ab.y, clamp(ab.z + float(s) / (2.0 * HALF), 0.0, 1.0)) - 0.16) / 0.66;
	if (whole < 1.2 || thin > 0.06) {
		float rough = texelFetch(banks, GRAIN + ivec2(int(l) & 255, int(y) & 63), 0).r;
		// (thinned it goes from its ends inward, a little sooner here than there: never into crumbs)
		return h * clamp(whole + 0.35 * (rough - 0.5), 0.0, 1.0) - thin * 34.0 * (0.62 + 0.72 * rough) > HIGH[k];
	}
	return h - thin * 34.0 > HIGH[k];
}
void fragment() {
	// (the moon lies broad on the lake's middle, in steps so fine that none is seen as a line. Reckoned here, first of all: within the question below, where it is needed, a renderer without a graphics card loses it at a
	// dot here and there)
	vec2 c_ = (w - (org + span * vec2(0.46, 0.42))) / vec2(780.0, 340.0);
	float g = floor(clamp(1.03 - 0.29 * length(c_), 0.75, 1.03) * 60.0) / 60.0;
	vec2 p = floor(w) + 0.5;
	vec2 u = p - mid + FIELD * 0.5;
	if (u.x < 1.0 || u.x >= FIELD.x - 1.0) { discard; }
	ivec2 at = ivec2(cell + vec2(u.x, u.y + 64.0)) - ivec2(0, 64);
	float dx = p.x - floor(mid.x);
	float row = floor(w.y) - floor(4.0 * sin(dx * 0.055) + 2.6 * sin(dx * 0.131 + 1.3) + 0.5);
	// (which floor of this row can stand up into this dot: from so high to so high)
	int from = int(max(0.0, foot - HALF - row));
	int to = int(foot + HALF - 1.0 - row);
	// (WHICH OF THE STEPS MAY BE HERE AT ALL: the highest of the eight lines from each step's first one on is baked, one look for the eight. None: nothing of what follows is reckoned)
	int can = 0;
	float over = 1.0 / (TOP * tall);
	for (int k = 1; k < 6 && LAID[k] <= to; k++) {
		if (from > LAID[k + 1] || HIGH[k] > 26.0 * tall + rise + 2.0) { continue; }
		float y = u.y + float(LAID[k]);
		if (y >= FIELD.y - 1.0) { break; }
		if (texelFetch(banks, at + ivec2(0, max(LAID[k], int(-u.y) + 1)), 0).b > max(0.49, HIGH[k] - rise - ROLLS) * over) { can |= 1 << k; }
	}
	// (and what lies thin on the ice, see-through, a few dots high at the most: that is laid once, by the row whose own floor it is)
	int low = int(rise / 6.4 + 0.5);
	bool thin_ = low == 0 && from == 0 && to >= 0 && texelFetch(banks, at + ivec2(0, max(0, int(-u.y) + 1)), 0).b > 0.49 * over;
	if (can == 0 && !thin_) { discard; }
	// (WHERE IT IS CUT OR PARTED ITS EDGE IS TORN: it wanders from row to row, so that flat tongues of it lie out into the gap, none as long as the next; they go with the bank)
	float y_ = row - floor(mid.y);
	float torn = floor(15.0 * sin(y_ * 0.21 + 0.7) + 10.0 * sin(y_ * 0.47 + 2.1) + 5.0 * sin(y_ * 0.93));
	float a = texture(cuts, (vec2(p.x + torn, foot - HALF) - org) / span).r;
	float b = texture(cuts, (vec2(p.x + torn, foot + HALF) - org) / span).r;
	vec3 ab = vec3(a, b, (p.y - foot + HALF) / (2.0 * HALF));
	vec4 c = vec4(0.0);
	// (risen, its foot is one face, a step darker, and the light lies on its top as before)
	for (int k = 5; k >= 1; k--) {
		if ((can & (1 << k)) == 0) { continue; }
		int n = max(1, k - low);
		int z = LAID[k + 1];
		if (z >= from && z <= to && on(at, u, 0, z, k, ab)) {
			if (!on(at, u, -2, z - 1, k, ab)) { c = vec4((MOON * 0.8 + FLAT[n] * 0.2) * (0.35 + 0.65 * g), 1.0); }
			else if (!on(at, u, -4, z - 3, k, ab)) { c = vec4((FLAT[n] * 0.55 + PALE * 0.45) * g, 1.0); }
			else { c = vec4(FLAT[n] * g, 1.0); }
			break;
		}
		// (down at the ice its face is no wall: from the fourth dot on it is the thin veil that lies there)
		for (int s = min(z - 1, to); s >= max(k == 1 && low == 0 ? 4 : LAID[k], from); s--) {
			// (and it draws in at its corners, the lower the more: a lump is no box. A gap of two or three dots is no corner)
			int e = min(z - s, 7);
			if (on(at, u, 0, s, k, ab) && (e < 2 || (on(at, u, -e, s, k, ab) || on(at, u, -e - 3, s, k, ab)) && (on(at, u, e, s, k, ab) || on(at, u, e + 3, s, k, ab)))) { c = vec4(FACE[n] * g, 1.0); break; }
		}
		if (c.a > 0.5) { break; }
	}
	if (c.a < 0.5 && thin_) {
		for (int s = 3; s >= 1; s--) {
			if (on(at, u, 0, s, 1, ab)) { c = vec4(FLAT[0] * g, s > 1 ? 0.58 : 0.40); break; }
		}
		// (a strip beside it: a little more of it along its upper edge)
		if (c.a < 0.02 && on(at, u, 0, 1, 0, ab)) { c = vec4(FLAT[0] * g, on(at, u, -1, 0, 0, ab) ? 0.40 : 0.62); }
	}
	if (c.a < 0.02) { discard; }
	if (shade.z > 0.0) {
		float s = w.x + 0.42 * w.y + 30.0 * sin(w.y * 0.019) + 19.0 * sin(w.x * 0.031 + 1.0);
		c.rgb *= mix(vec3(1.0), vec3(0.52, 0.55, 0.72), shade.z * step(shade.x, s) * step(s, shade.y));
	}
	COLOR = c;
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
	var rise := 0.0
	var rise_to := 0.0
	## (a little always: so that all five together never lie over more than a third of the picture)
	var thin := 0.045
	var thin_to := 0.045
	## (how fast it rises or sinks, and is torn away or gathers, a second)
	var quick := 0.8
	var own := 0.0
	var mat: ShaderMaterial
	var rows: Array = []

	func call_to(p, pace_ := 4.0, tall_ := 1.0, quick_ := 1.6, rise_ := 0.0) -> void:
		to = p
		pace = pace_
		tall_to = tall_
		rise_to = rise_
		quick = quick_

	func let_go() -> void:
		to = null
		tall_to = 1.0
		rise_to = 0.0
		quick = 0.7

	## THE WIND TAKES IT (his end): torn thinner and thinner, off with it along `way` (world), from `late` on.
	var off_with := Vector2.ZERO
	var late := 0.0

	func blown_off(way: Vector2, late_: float) -> void:
		off_with = way
		late = late_
		to = null

	func step(dt: float) -> void:
		if off_with != Vector2.ZERO:
			late -= dt
			if late <= 0.0:
				v = v.move_toward(off_with * 4.2, dt * 5.0)
				thin = move_toward(thin, 1.0, dt * 0.62)
			at += v * dt
			return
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
		rise = move_toward(rise, rise_to, dt * quick * 14.0)
		thin = move_toward(thin, thin_to, dt * quick)

	func lay(clock: float, shade: Vector3) -> void:
		var s: Vector2 = Iso.to_screen(at.x, at.y).round()
		var seen: bool = thin < 0.99
		mat.set_shader_parameter("mid", s)
		mat.set_shader_parameter("tall", tall)
		mat.set_shader_parameter("rise", rise)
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
		var R: Array = Q["rows"]
		for j in R.size():
			# (its boxes, no larger than what is ever seen of it; their upper corners told from the lower ones: risen, they go up with it)
			var pts := PackedVector2Array()
			var parts := []
			var ups := PackedColorArray()
			for q in R[j][2]:
				var at := pts.size()
				pts.append_array([Vector2(q[0], q[2]), Vector2(q[1], q[2]), Vector2(q[1], q[3]), Vector2(q[0], q[3])])
				ups.append_array([Color.WHITE, Color.WHITE, Color.BLACK, Color.BLACK])
				parts.append(PackedInt32Array([at, at + 1, at + 2, at + 3]))
			var n := Polygon2D.new()
			n.polygon = pts
			n.polygons = parts
			n.vertex_colors = ups
			n.material = b.mat
			mgr.stands.add_child(n)
			b.rows.append([n, float(R[j][0])])
		banks.append(b)
	for b in banks:
		b.lay(0.0, Vector3.ZERO)


func _process(dt: float) -> void:
	if hero == null or not is_instance_valid(hero):
		return
	t += dt
	for i in range(cuts.size() - 1, -1, -1):
		cuts[i][3] += dt * (14.0 if _held(cuts[i][0], cuts[i][1]) else 1.0)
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


## THE BANK HE IS IN holds together about him, till he bursts out of it: what the hero cuts into it is small, and closed again before one has seen it. (His eyes are low in it, and never over
## bare ice.)
var holds = null


## (does a lane from `a` to `b`, on the small picture, go through that bank: a shot's comes from far off, and goes on far behind it)
func _held(a: Vector2, b: Vector2) -> bool:
	if holds == null:
		return false
	var c: Vector2 = on(holds.at)
	return (Geometry2D.get_closest_point_to_segment(c, a, b) if a != b else a).distance_to(c) < 3.4 * 45.25 * PX


func lane(a: Vector2, b: Vector2, r: float, stay := OPEN, whose = null) -> void:
	if _held(on(a), on(b)):
		super.lane(a, b, r * 0.5, 0.0, whose)
	else:
		super.lane(a, b, r, stay, whose)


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
