## THE WARLOCK'S EFFECTS AS THE GAME DRAWS THEM (render/warlock_fx.ts, made of the art chat's own pieces: dev/warlock_fx.ts,
## dev/demon_fx.ts; each painted once, kept here as pictures: assets/heroes/warlock_fx.png, tools/godot_warlock_fx.ts):
##   his bolt in flight       his fire laid on its side, its tail streaming back whichever way it flies (16 ways round)
##   hellOn                   a burst of his fire where the bolt bites
##   burning (hell_t)         tongues of his cyan fire licking up the one burning, round and round
##   curse                    chains of black smoke whipping out from his claw to each it curses, slack, snapped taut, burning away;
##                            a hot cyan brand at each tip
##   cursed (curse_t)         black smoke seeping up off the cursed one, cyan embers in it
##   spread                   its burns leaping in arcs from the one that died to the others, balls of his fire
##   smoke                    a river of black smoke along the floor where he went, puffs billowing up off it, thinning
##   damning                  under each it strikes: the floor cracking open in a star, a hole torn in it, a jet of its fire
##   roar                     the demon formed: a ring thrown out over the floor
##   change                   embers whirling up round him
##   (SHADOW_STEP_LOOK, off)  the smoke step on him: his shape crumbling to smoke where he stood, a cyan edge eating through it;
##                            he streaks through as a knot of his smoke, trailing it; gathered again where he lands, forming from
##                            his feet up; the demon's heavier, in its own black-indigo (below: THE SMOKE STEP'S OWN LOOK)
## On the floor (under the figures) the rivers, the eruptions, the rings; in the air (over them, `air`) the rest. Each lights the
## dark as the game's do (render.ts spot: his bolt).
extends Node2D

const Ink := preload("res://scripts/ink.gd")

const L := preload("res://scripts/fx_looks.gd")
const Warlock := preload("res://scripts/heroes/warlock.gd")
const Iso := preload("res://scripts/iso.gd")

var kit
var loot
var air: Node2D
var _t := 0.0
var _sheet: Texture2D
var _pics := {}
var HELL: Array = []
var SMOKE: Array = []
var chains: Array = []
var rivers: Array = []
## (his Curse thrown, heroes/warlock.gd CURSE_RANGED: a ball of his hellfire arcing to the spot; landed, its ring and a burst)
var throws: Array = []
var leaps: Array = []
var bursts: Array = []
var erupts: Array = []
var rings: Array = []
var embers: Array = []
var waves: Array = []
## (the Bound Demon, standing among the figures: render.ts drawBound)
var _bound_node: Sprite2D = null
const WAVE_AFTER := 0.25

const CHAIN := {"reach": 0.33, "hold": 0.6, "gone": 0.87}
const RIVER := 1.1
const LEAP := 0.42
const BURST := 0.3
const RING := 0.55
const EMBERS := 1.6
const ERUPT := 0.9
const BURN_LOOP := 1.6
const BOLT_WAYS := 16


class _Air extends Node2D:
	var look

	func _draw() -> void:
		# (the look gone a frame before it: brawler_look.gd _Behind)
		if is_instance_valid(look):
			look.draw_air(self)


static func _hash(i: float) -> float:
	var x := sin(i * 61.7 + 7.3) * 43758.5453
	return x - floorf(x)


func _ready() -> void:
	L.ready_up()
	var d: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/warlock_fx.json"))
	_pics = d["pics"]
	for c in d["hell"]:
		HELL.append(Color(c))
	for c in d["smoke"]:
		SMOKE.append(Color(c))
	_sheet = load("res://assets/heroes/warlock_fx.png")
	air = _Air.new()
	air.look = self
	air.z_index = 40
	add_child(air)
	_step_nodes()


func on_event(e: Dictionary, _fx) -> void:
	match str(e.get("t", "")):
		"hellOn":
			bursts.append({"x": e["x"], "y": e["y"], "t": 0.0})
		"curse":
			if not e.get("echo", false) or not (e["to"] as Array).is_empty():
				chains.append({"x": e["x"], "y": e["y"], "to": (e["to"] as Array).duplicate(), "t": 0.0})
		"curseThrow":
			throws.append({"x0": e["x0"], "y0": e["y0"], "x1": e["x1"], "y1": e["y1"], "r": e["r"], "fly": e["fly"], "t": 0.0})
		"smoke":
			rivers.append({"x0": e["x0"], "y0": e["y0"], "x1": e["x1"], "y1": e["y1"], "t": 0.0, "demon": e.get("demon", false)})
			if Warlock.step_look():
				_step_begins(e)
		"damning":
			for a in e["at"]:
				erupts.append({"x": a["x"], "y": a["y"], "t": 0.0})
		"roar":
			rings.append({"x": e["x"], "y": e["y"], "r": e["r"], "t": 0.0})
		"change":
			embers.append({"x": e["x"], "y": e["y"], "t": 0.0})
		# (HIS TREE: Hellwave's row of fires running on ahead; a soul going in, the Bound Demon's rake: a burst; the Bound Demon torn
		# out and burnt out: embers)
		"hellwave":
			waves.append({"x": e["x"], "y": e["y"], "dx": e["dx"], "dy": e["dy"], "far": e["far"], "speed": e["speed"], "t": 0.0})
		"soulIn", "boundRake":
			bursts.append({"x": e["x"], "y": e["y"], "t": 0.0})
		"bound", "boundOut":
			embers.append({"x": e["x"], "y": e["y"], "t": 0.0})


## (the spreading of a cursed one's burns is told by monsters.gd, not by him: fx.gd hands it on here)
func spread(e: Dictionary) -> void:
	for o in e["to"]:
		leaps.append({"x0": e["x"], "y0": e["y"], "x1": o["x"], "y1": o["y"], "t": 0.0})


func _process(dt: float) -> void:
	_t += dt
	for pair in [[chains, CHAIN["gone"]], [rivers, RIVER], [leaps, LEAP], [bursts, BURST], [erupts, ERUPT], [rings, RING], [embers, EMBERS]]:
		var list: Array = pair[0]
		for i in range(list.size() - 1, -1, -1):
			list[i]["t"] = float(list[i]["t"]) + dt
			if float(list[i]["t"]) >= float(pair[1]):
				list.remove_at(i)
	for i in range(throws.size() - 1, -1, -1):
		var th: Dictionary = throws[i]
		th["t"] = float(th["t"]) + dt
		if float(th["t"]) >= float(th["fly"]):
			rings.append({"x": th["x1"], "y": th["y1"], "r": th["r"], "t": 0.0})
			bursts.append({"x": th["x1"], "y": th["y1"], "t": 0.0})
			throws.remove_at(i)
	for i in range(waves.size() - 1, -1, -1):
		var w: Dictionary = waves[i]
		w["t"] = float(w["t"]) + dt
		if float(w["t"]) >= float(w["far"]) / float(w["speed"]) + WAVE_AFTER:
			waves.remove_at(i)
	_place_bound()
	_step_goes(dt)
	queue_redraw()
	air.queue_redraw()


func _exit_tree() -> void:
	if _bound_node != null and is_instance_valid(_bound_node):
		_bound_node.queue_free()
	_step_clear()


## THE BOUND DEMON (render.ts drawBound): the demon's own pictures, standing among the figures a hair nearer than one on its spot,
## its rake when it rakes, its walk by the floor it covers, its stand; coming in as it is torn out, fading as it burns out.
func _place_bound() -> void:
	var b: Dictionary = kit.bound if kit != null else {}
	var holder = kit.h.get_parent() if kit != null else null
	var art = kit.h.arts.get("demon") if kit != null else null
	if b.is_empty() or holder == null or art == null:
		if _bound_node != null and is_instance_valid(_bound_node):
			_bound_node.queue_free()
		_bound_node = null
		return
	if _bound_node == null or not is_instance_valid(_bound_node) or _bound_node.get_parent() != holder:
		if _bound_node != null and is_instance_valid(_bound_node):
			_bound_node.queue_free()
		_bound_node = Sprite2D.new()
		_bound_node.centered = false
		holder.add_child(_bound_node)
	var B: Dictionary = kit._T()["bound"]
	var C: Dictionary = kit.clips["warlock:demon"]
	var fx: float = b["fx"]
	var fy: float = b["fy"]
	var side := 1 if fx + fy < -0.2 else 0
	var flip := fx - fy < 0.0
	var act: String = b["act"]
	var t: float = b["t"]
	var list := 14 if act == "rake" else (2 if act == "walk" else 0)
	var n: int = art.count(side, list)
	if n == 0:
		list = 0
		n = art.count(side, 0)
	var i := 0
	if list == 14:
		i = mini(n - 1, kit.attack_frame(C["lists"]["14"], t, float(B["hit"])))
	elif list == 2:
		var stride = C.get("walkStride")
		i = posmod(roundi(float(b["walked"]) / float(stride) * n) if stride != null else floori(t * float(C["walkFps"])), maxi(1, n))
	else:
		i = floori(t * float(C["idleFps"])) % maxi(1, n)
	var f: Dictionary = art.frame(side, list, clampi(i, 0, maxi(0, n - 1)))
	Ink.wear(_bound_node, f["tex"])
	_bound_node.offset = f["offset"]
	_bound_node.scale = Vector2(-1.0 if flip else 1.0, 1.0) * float(f["scale"])
	_bound_node.position = Iso.to_screen(float(b["x"]), float(b["y"])) + Vector2(0, 0.32)
	var a := 1.0
	if act == "arrive":
		a = minf(1.0, t / float(B["arrive"]))
	elif act == "out":
		a = maxf(0.0, 1.0 - t / float(B["out"]))
	_bound_node.modulate = Color(1, 1, 1, a)


func _gx(x: float, y: float) -> float:
	var fx = kit.h.fx if kit != null else null
	return fx.gx(x, y) if fx != null and is_instance_valid(fx) else (x - y) * 16.0


func _gy(x: float, y: float) -> float:
	var fx = kit.h.fx if kit != null else null
	return fx.gy(x, y) if fx != null and is_instance_valid(fx) else (x + y) * 8.0


## One of the pieces, its anchor at (x, y) game pixels of the screen, on `c` (picture pixels), `a` faint.
func _piece(c: CanvasItem, key: String, x: float, y: float, a := 1.0) -> void:
	var p = _pics.get(key)
	if p == null:
		return
	c.draw_texture_rect_region(_sheet, Rect2(roundf(x) * 2.0 - float(p[4]), roundf(y) * 2.0 - float(p[5]), p[2], p[3]), Rect2(p[0], p[1], p[2], p[3]), Color(1, 1, 1, a))


## What lies on the floor: the smoke steps' rivers, the ground torn open, the demon's roar's ring (warlock_fx.ts drawGround).
func _draw() -> void:
	for r in rivers:
		var k := float(r["t"]) / RIVER
		var len := Vector2(float(r["x1"]) - float(r["x0"]), float(r["y1"]) - float(r["y0"])).length()
		var n := maxi(2, roundi(len * (3.0 if r["demon"] else 2.2)))
		var a := maxf(0.0, 1.0 - k * k)
		for i in n + 1:
			var u := float(i) / n
			# (it lies where he went, rolling on the way he went; puffs billowing up off it as it thins)
			var x := float(r["x0"]) + (float(r["x1"]) - float(r["x0"])) * u + sin(i * 1.7 + _t * 3.0) * 0.08
			var y := float(r["y0"]) + (float(r["y1"]) - float(r["y0"])) * u + cos(i * 1.3 + _t * 3.0) * 0.08
			var rise := k * (10.0 + 8.0 * _hash(i * 3)) * (1.0 if _hash(i) < 0.5 else 0.4)
			_piece(self, "puff:%d" % ((i + floori(_t * 8.0)) % 6), _gx(x, y), _gy(x, y) - rise, a)
	for e in erupts:
		_piece(self, "erupt:%d" % mini(23, floori(float(e["t"]) / ERUPT * 24.0)), _gx(e["x"], e["y"]), _gy(e["x"], e["y"]))
	for r in rings:
		var k := float(r["t"]) / RING
		var col: Color = HELL[2] if k < 0.4 else HELL[1]
		var cx := _gx(r["x"], r["y"])
		var cy := _gy(r["x"], r["y"])
		var rx := float(r["r"]) * 16.0 * (0.3 + k)
		var ry := float(r["r"]) * 8.0 * (0.3 + k)
		var n := maxi(24, roundi(rx * 1.5))
		var pts := PackedVector2Array()
		for i in n + 1:
			var a := float(i) / n * TAU
			pts.append(Vector2(cx + cos(a) * rx, cy + sin(a) * ry) * 2.0)
		draw_polyline(pts, Color(col, 1.0 - k), 2.0)


## What is over everything: the burning and the cursed, the chains, the bolt's burst, the burns leaping, embers, his bolts in flight
## (warlock_fx.ts drawAir, drawBolt).
func draw_air(c: CanvasItem) -> void:
	if kit == null:
		return
	var h = kit.h
	if h.monsters != null:
		for m in h.monsters.list:
			if not is_instance_valid(m) or m.dead:
				continue
			var x := roundf(_gx(m.world.x, m.world.y))
			var y := roundf(_gy(m.world.x, m.world.y))
			if m.curse_t > 0.0:
				_piece(c, "smolder:%d" % (floori((_t + m.id * 0.37) / BURN_LOOP * 16.0) % 16), x, y)
			# (his cyan hellfire is his by design: his word, 23 Nov 2026, “the warlock cyan fire is by design”)
			if m.hell_t > 0.0:
				_piece(c, "burn:%d" % (floori((_t + m.id * 0.53) / BURN_LOOP * 16.0) % 16), x, y)
	# the chains of black smoke, whipping out and slack, snapped taut as he hauls back, burning away to smoke
	for ch in chains:
		var hx := _gx(ch["x"], ch["y"])
		var hy := _gy(ch["x"], ch["y"]) - 20.0
		var ct: float = ch["t"]
		var out := minf(1.0, ct / CHAIN["reach"])
		var fade: float = 1.0 - (ct - CHAIN["hold"]) / (CHAIN["gone"] - CHAIN["hold"]) if ct > CHAIN["hold"] else 1.0
		var slack: float = 1.0 if ct < CHAIN["reach"] else maxf(0.0, 1.0 - (ct - CHAIN["reach"]) / 0.15)
		var j := 0
		for o in ch["to"]:
			var tx := _gx(o["x"], o["y"])
			var ty := _gy(o["x"], o["y"]) - 16.0
			var dx := tx - hx
			var dy := ty - hy
			var len := Vector2(dx, dy).length()
			if len <= 0.0:
				len = 1.0
			var nx := -dy / len
			var ny := dx / len
			var links := maxi(4, roundi(len * out / 3.0))
			var al := maxf(0.0, fade)
			for i in links + 1:
				var u := float(i) / links * out
				var wave := sin(u * 9.0 - _t * 14.0 + j) * 5.0 * slack * sin(PI * u)
				var x := roundf(hx + dx * u + nx * wave)
				var y := roundf(hy + dy * u + ny * wave + sin(PI * u) * 6.0 * slack)
				c.draw_rect(Rect2((x - 1) * 2.0, (y - 1) * 2.0, 4, 4), Color(SMOKE[0] if i % 2 == 0 else SMOKE[1], al))
				if _hash(i * 7 + j) < 0.3:
					c.draw_rect(Rect2(x * 2.0, (y - 2) * 2.0, 2, 2), Color(SMOKE[2], al))
			# (a hot cyan brand at its tip)
			if out >= 1.0:
				var bx := roundf(hx + dx)
				var by := roundf(hy + dy)
				c.draw_rect(Rect2((bx - 1) * 2.0, (by - 1) * 2.0, 6, 6), Color(HELL[2], al))
				c.draw_rect(Rect2(bx * 2.0, by * 2.0, 2, 2), Color(HELL[3], al))
			j += 1
	for b in bursts:
		_piece(c, "burst:%d" % mini(7, floori(float(b["t"]) / BURST * 8.0)), _gx(b["x"], b["y"]), _gy(b["x"], b["y"]) - 14.0)
	for th in throws:
		# (the ball and a tail of it behind, fading: a comet of his hellfire)
		for j in 5:
			var k: float = float(th["t"]) / float(th["fly"]) - j * 0.07
			if k < 0.0:
				continue
			var x := float(th["x0"]) + (float(th["x1"]) - float(th["x0"])) * k
			var y := float(th["y0"]) + (float(th["y1"]) - float(th["y0"])) * k
			var up := sin(PI * k) * 34.0 + 18.0 * (1.0 - k) + 10.0
			_piece(c, "ball:%d" % ((floori(_t * 20.0) + j) % 4), _gx(x, y), _gy(x, y) - up, 1.0 - j * 0.2)
	for l in leaps:
		var k := float(l["t"]) / LEAP
		var x := float(l["x0"]) + (float(l["x1"]) - float(l["x0"])) * k
		var y := float(l["y0"]) + (float(l["y1"]) - float(l["y0"])) * k
		var up := sin(PI * k) * 26.0 + 14.0
		_piece(c, "ball:%d" % (floori(_t * 20.0) % 4), _gx(x, y), _gy(x, y) - up)
	# (HIS TREE: Hellwave, a row of his fires running on ahead along the floor, guttering at its end)
	for w in waves:
		var run: float = float(w["far"]) / float(w["speed"])
		var d: float = minf(float(w["far"]), float(w["speed"]) * float(w["t"]))
		var fade: float = 1.0 - (float(w["t"]) - run) / WAVE_AFTER if float(w["t"]) > run else 1.0
		for i in range(-2, 3):
			for back in [0.0, 0.45]:
				var along: float = maxf(0.0, d - back - absi(i) * 0.12)
				var x: float = float(w["x"]) + float(w["dx"]) * along - float(w["dy"]) * i * 0.38
				var y: float = float(w["y"]) + float(w["dy"]) * along + float(w["dx"]) * i * 0.38
				if back > 0.0 and _hash(i + 7) < 0.4:
					continue
				_piece(c, "ball:%d" % (posmod(floori(_t * 20.0 + i * 2 + back * 10.0), 4)), _gx(x, y), _gy(x, y) - (4.0 if back > 0.0 else 8.0), maxf(0.0, fade))
	# (HIS TREE: Damned Souls, each a ball of his fire flying low, trailing embers)
	if kit != null:
		for so in kit.souls:
			var x := roundf(_gx(so["x"], so["y"]))
			var y := roundf(_gy(so["x"], so["y"]) - 22.0 - sin(float(so["t"]) * 9.0) * 3.0)
			for i in range(1, 6):
				c.draw_rect(Rect2((x - roundf(sin(float(so["t"]) * 7.0 + i) * 2.0)) * 2.0, (y + i * 2) * 2.0, 2, 2), Color(HELL[2] if i < 3 else HELL[1], 0.8 - i * 0.14))
			_piece(c, "ball:%d" % (floori(_t * 20.0) % 4), x, y + 8.0)
	# embers whirling up round him as he changes
	for e in embers:
		var k := float(e["t"]) / EMBERS
		for i in 14:
			var a := _hash(i) * TAU + float(e["t"]) * (2.0 + _hash(i * 3) * 2.0)
			var r := 6.0 + 10.0 * _hash(i * 5) + k * 8.0
			var up := fmod(float(e["t"]) * (16.0 + 14.0 * _hash(i * 7)) + _hash(i * 11) * 30.0, 46.0)
			var x := roundf(_gx(e["x"], e["y"]) + cos(a) * r)
			var y := roundf(_gy(e["x"], e["y"]) - up + sin(a) * r * 0.4)
			c.draw_rect(Rect2(x * 2.0, y * 2.0, 2, 4), Color(HELL[2] if up < 20.0 else HELL[1], 1.0 - k))
	# HIS BOLT in flight: his fire laid on its side, the way it flies on the screen
	for p in kit.shots:
		if p.get("look", "") != "hellbolt" or (h.fx != null and is_instance_valid(h.fx) and h.fx.kit.of_shot(p) != ""):
			continue
		var sdx := (float(p["vx"]) - float(p["vy"])) * 16.0
		var sdy := (float(p["vx"]) + float(p["vy"])) * 8.0
		var way := posmod(roundi(atan2(sdy, sdx) / TAU * BOLT_WAYS) % BOLT_WAYS, BOLT_WAYS)
		_piece(c, "bolt%d:%d" % [way, floori(_t * 20.0) % 6], _gx(p["x"], p["y"]), _gy(p["x"], p["y"]) - 14.0)


## The light his bolts cast in the dark (render.ts spot, a hero's projectile: 26 game pixels round).
func lights(spot: Callable, fx) -> void:
	for p in kit.shots:
		spot.call(fx.gx(p["x"], p["y"]), fx.gy(p["x"], p["y"]) - 10.0, 26.0, 0.8)
	_step_lights(spot, fx)


# =====================================================================================================================
# THE SMOKE STEP'S OWN LOOK (heroes/warlock.gd SHADOW_STEP_LOOK, off till his yes; his words, 6 Dec 2026: “The shadow step has no
# look for the demon or the warlock”). As the game has it he slides along in his run, the river on the floor behind him and nothing
# on him. With it:
#   WHERE HE LEAVES   his shape stays standing a breath, gone dark as his smoke, and crumbles away top first in lumps a game pixel
#                     or two across, a cyan edge eating through it, cyan motes flying off; a burst of his smoke billowing out of it,
#                     rimmed in cyan (not where Phantom Step leaves his shadow standing: it stands there instead)
#   ON THE WAY        he goes as smoke: a knot of it rolling along where he is, what is left of his shape in flecks in it, trailing
#                     puffs and streaks behind (speed lines, dark and cyan); his smoke gathering where he will land
#   WHERE HE LANDS    he forms again out of it from his feet up, the cyan edge rising through him, whole the moment the step ends;
#                     the smoke thrown out low along the floor, a cyan ring
# All of it in the step's own time (0.28 s; the demon's 0.3), the last of the smoke thinning a breath after. The demon's is heavier
# and bigger, twice the smoke, in its own black-indigo, the friend's cyan edge kept, the screen kicked as it goes. Pixel art as the
# rest: his smoke's own puffs (the river's), lumps and motes on the game's grain; nothing glows but the friend's cyan.

## His shape going to smoke and coming back (his own picture, its frame's region in `region`): `amount` 0 whole, 1 gone; `dark` how far
## he has gone to his smoke's colour. Lumps of two game pixels and grains of one; the top goes first and comes back last.
const DISSOLVE := """
shader_type canvas_item;
uniform float amount = 0.0;
uniform float dark = 0.0;
uniform vec4 smoke_col : source_color = vec4(0.157, 0.133, 0.18, 1.0);
uniform vec4 edge_col : source_color = vec4(0.133, 0.816, 0.878, 1.0);
uniform vec4 hot_col : source_color = vec4(0.722, 1.0, 0.973, 1.0);
uniform vec4 region = vec4(0.0, 0.0, 1.0, 1.0);
uniform float seed = 0.0;
uniform bool inked = false;
// (THE DEMON PAINTED ANEW: he goes in long slanted rags, dark at their torn edge, an ember of cyan only here and there: heroes/demon_look.gd)
uniform bool rags = false;
uniform sampler2D inks : filter_nearest, repeat_disable;
varying vec4 tint;
void vertex() {
	tint = COLOR;
}
const float EDGE = 0.06;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed * 17.13) * 43758.5453); }
void fragment() {
	vec4 c = texture(TEXTURE, UV);
	// (THE DEMON PAINTED ANEW: his dots say which colour of a list: heroes/demon_inks.gd)
	if (inked) {
		c = vec4(texelFetch(inks, ivec2(int(c.r * 255.0 + 0.5), 0), 0).rgb, c.a) * tint;
	} else {
		c *= COLOR;
	}
	vec2 loc = UV / TEXTURE_PIXEL_SIZE - region.xy;
	vec2 g = floor(loc / 2.0);
	float yk = clamp(loc.y / max(region.w, 1.0), 0.0, 1.0);
	float n = hash(floor(g / 4.0)) * 0.3 + hash(floor(g / 2.0) + 7.0) * 0.16 + hash(g + 31.0) * 0.08 + yk * 0.46;
	float ember = 1.0;
	if (rags) {
		float across = g.x + g.y * 0.42 + 3.0 * sin(g.y * 0.11 + seed);
		float strip = floor(across / 7.0);
		float in_it = abs(fract(across / 7.0) - 0.5) * 2.0;
		n = hash(vec2(strip, 3.0)) * 0.42 + (1.0 - in_it) * 0.14 + yk * 0.44;
		ember = step(0.86, hash(vec2(strip, floor(g.y / 5.0))));
	}
	float a = amount * (1.0 + EDGE);
	if (n < a - EDGE) {
		c.a = 0.0;
	} else if (n < a) {
		c.rgb = ember < 0.5 ? smoke_col.rgb : (n < a - EDGE * 0.45 ? hot_col.rgb : edge_col.rgb);
	} else {
		c.rgb = mix(c.rgb, smoke_col.rgb + c.rgb * 0.3, dark);
	}
	COLOR = c;
}
"""
## (the rim node's: each puff's shape solid in one colour, however thin the smoke inside it)
const RIM_FLAT := """
shader_type canvas_item;
varying vec4 tint;
void vertex() {
	tint = COLOR;
}
void fragment() {
	COLOR = vec4(tint.rgb, tint.a * step(0.04, texture(TEXTURE, UV).a));
}
"""
## (his smoke's colour on his shape; the demon's black-indigo, its puffs tinted to it)
const STEP_SMOKE := Color("#28222e")
const STEP_SMOKE_DEMON := Color("#15152c")
const DEMON_TINT := Color(0.62, 0.66, 1.05)
## (the dark under his puffs, and under the demon's)
const STEP_FILL := Color("#141018")
const STEP_FILL_DEMON := Color("#07070f")
## (how big he is, game pixels: half as wide, as tall; the demon's)
const STEP_BODY := {"w": 11.0, "h": 34.0}
const STEP_BODY_DEMON := {"w": 26.0, "h": 80.0}
## (how long his shape stands crumbling where he left)
const GHOST_SECS := 0.34
const GHOST_SECS_DEMON := 0.42

var _steps: Array = []
var _puffs: Array = []
var _motes: Array = []
var _streaks: Array = []
var _ghosts: Array = []
var _mover: Sprite2D = null
var _step_rim: Node2D
var _step_air: Node2D
var _dissolve: Shader
var _seed := 0


class _StepRim extends Node2D:
	var look

	func _draw() -> void:
		# (the look gone a frame before it: brawler_look.gd _Behind)
		if is_instance_valid(look):
			look.draw_step(self, true)


class _StepAir extends Node2D:
	var look

	func _draw() -> void:
		# (the look gone a frame before it: brawler_look.gd _Behind)
		if is_instance_valid(look):
			look.draw_step(self, false)


## (his shape on the way: it follows his picture after he has been moved and drawn, frame by frame)
class _Mover extends Sprite2D:
	var look

	func _process(_dt: float) -> void:
		# (his old look gone a frame before it: brawler_look.gd _Behind)
		if is_instance_valid(look):
			look._mover_follows(self)


func _step_nodes() -> void:
	_dissolve = Shader.new()
	_dissolve.code = DISSOLVE
	_step_rim = _StepRim.new()
	_step_rim.look = self
	_step_rim.z_index = 39
	var flat := ShaderMaterial.new()
	flat.shader = Shader.new()
	flat.shader.code = RIM_FLAT
	_step_rim.material = flat
	add_child(_step_rim)
	_step_air = _StepAir.new()
	_step_air.look = self
	_step_air.z_index = 41
	add_child(_step_air)


## (for its check: how much of it there is now)
func step_seen() -> Dictionary:
	var g := 0
	for gh in _ghosts:
		if is_instance_valid(gh["node"]):
			g += 1
	return {"ghosts": g, "puffs": _puffs.size(), "steps": _steps.size(), "mover": _mover != null and is_instance_valid(_mover)}


func _rand() -> float:
	_seed += 1
	return _hash(float(_seed) * 1.37 + 0.5)


func _dissolver(demon: bool) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = _dissolve
	m.set_shader_parameter("smoke_col", STEP_SMOKE_DEMON if demon else STEP_SMOKE)
	m.set_shader_parameter("edge_col", HELL[1] if HELL.size() > 1 else Color("#22d0e0"))
	m.set_shader_parameter("hot_col", HELL[2] if HELL.size() > 2 else Color("#b8fff8"))
	m.set_shader_parameter("seed", _rand() * 40.0)
	return m


## His picture as it is now onto `sp`, and its frame's region into its shader.
func _copy_picture(sp: Sprite2D, src: Sprite2D) -> void:
	Ink.wear(sp, src.texture)
	sp.centered = src.centered
	sp.offset = src.offset
	sp.scale = src.scale
	sp.position = src.position
	var reg := Rect2(0, 0, 1, 1)
	if src.texture is AtlasTexture:
		reg = (src.texture as AtlasTexture).region
	elif src.texture != null:
		reg = Rect2(Vector2.ZERO, src.texture.get_size())
	(sp.material as ShaderMaterial).set_shader_parameter("region", Vector4(reg.position.x, reg.position.y, reg.size.x, reg.size.y))


func _step_begins(e: Dictionary) -> void:
	var demon: bool = e.get("demon", false)
	var echo: bool = e.get("echo", false)
	var dur: float = float(Warlock.W["step"]["demonSecs"] if demon else Warlock.W["step"]["secs"])
	_steps.append({"x0": float(e["x0"]), "y0": float(e["y0"]), "x1": float(e["x1"]), "y1": float(e["y1"]), "demon": demon, "echo": echo,
		"t": 0.0, "dur": dur, "gathered": false, "landed": false})
	if echo or kit == null:
		return
	var h = kit.h
	if h == null or not is_instance_valid(h) or h._sprite == null:
		return
	# his shape left standing where he stood, crumbling (where Phantom Step leaves his shadow, the shadow stands there instead)
	if not h.has("phantomstep"):
		var holder = h.get_parent()
		if holder != null:
			var node := Node2D.new()
			node.position = h.position
			var sp := Sprite2D.new()
			sp.material = _dissolver(demon)
			_copy_picture(sp, h._sprite)
			node.add_child(sp)
			holder.add_child(node)
			_ghosts.append({"node": node, "sp": sp, "t": 0.0, "life": GHOST_SECS_DEMON if demon else GHOST_SECS, "demon": demon,
				"x": float(e["x0"]), "y": float(e["y0"])})
	_burst(float(e["x0"]), float(e["y0"]), demon, "out")
	if demon:
		h.kick(2.0)
	if _mover == null or not is_instance_valid(_mover):
		_mover = _Mover.new()
		_mover.look = self
		_mover.process_priority = 1000
		_mover.material = _dissolver(demon)
		h.add_child(_mover)
	else:
		(_mover.material as ShaderMaterial).set_shader_parameter("smoke_col", STEP_SMOKE_DEMON if demon else STEP_SMOKE)
	_mover_follows(_mover)


## His shape on the way (after he is moved and his picture chosen): his own picture hidden, this in its place, gone to smoke but for
## flecks, forming again from the feet up over the step's second half; gone, and his picture whole, the moment the step ends.
func _mover_follows(sp: Sprite2D) -> void:
	var h = kit.h if kit != null else null
	var going: bool = h != null and is_instance_valid(h) and not kit.move.is_empty() and str(kit.move.get("kind", "")) == "smoke" and Warlock.step_look()
	if not going:
		if h != null and is_instance_valid(h) and h.alive and h._sprite != null:
			h._sprite.modulate.a = 1.0
		if _mover == sp:
			_mover = null
		sp.queue_free()
		return
	var k: float = clampf(float(kit.move["t"]) / maxf(0.001, float(kit.move["dur"])), 0.0, 1.0)
	h._sprite.modulate.a = 0.0
	_copy_picture(sp, h._sprite)
	var m := sp.material as ShaderMaterial
	m.set_shader_parameter("amount", 0.8 * (1.0 - smoothstep(0.45, 0.97, k)))
	m.set_shader_parameter("dark", 1.0 - smoothstep(0.7, 1.0, k))


## Smoke thrown: "out" billowing out of his shape where he leaves, "land" low along the floor where he lands, "gather" drawing in to
## where he will land; cyan motes with it.
func _burst(x: float, y: float, demon: bool, kind: String) -> void:
	var B: Dictionary = STEP_BODY_DEMON if demon else STEP_BODY
	var big := 1.7 if demon else 1.0
	var n := 0
	match kind:
		"out":
			n = 20 if demon else 12
			for i in n:
				var a := _rand() * TAU
				var r := _rand()
				_puffs.append({"x": x, "y": y, "ox": cos(a) * float(B["w"]) * r, "oy": -float(B["h"]) * (0.1 + 0.85 * _rand()),
					"vx": cos(a) * (18.0 + 24.0 * _rand()) * big, "vy": -(10.0 + 22.0 * _rand()) * big, "t": 0.0,
					"life": (0.34 + 0.16 * _rand()) * (1.15 if demon else 1.0), "i": _seed, "demon": demon, "rim": 0.9})
			for i in (18 if demon else 12):
				_mote(x, y, B, demon, 40.0 * big)
		"land":
			n = 16 if demon else 10
			for i in n:
				var a := float(i) / n * TAU + _rand() * 0.4
				_puffs.append({"x": x, "y": y, "ox": cos(a) * 4.0 * big, "oy": sin(a) * 2.0 * big - 2.0,
					"vx": cos(a) * (46.0 + 14.0 * _rand()) * big, "vy": sin(a) * (23.0 + 7.0 * _rand()) * big - 6.0, "t": 0.0,
					"life": (0.3 + 0.12 * _rand()) * (1.15 if demon else 1.0), "i": _seed, "demon": demon, "rim": 0.75, "drag": 4.0})
			for i in (14 if demon else 8):
				_mote(x, y, B, demon, 34.0 * big)
			rings.append({"x": x, "y": y, "r": 2.2 if demon else 1.1, "t": 0.0})
		"gather":
			n = 14 if demon else 9
			for i in n:
				var a := float(i) / n * TAU + _rand() * 0.5
				var r := float(B["w"]) * (1.6 + 0.8 * _rand())
				_puffs.append({"x": x, "y": y, "sx": cos(a) * r, "sy": sin(a) * r * 0.5 - float(B["h"]) * (0.15 + 0.6 * _rand()),
					"ox": 0.0, "oy": 0.0, "t": 0.0, "life": 0.0, "i": _seed, "demon": demon, "rim": 0.7, "in": true})


func _mote(x: float, y: float, B: Dictionary, demon: bool, speed: float) -> void:
	var a := _rand() * TAU
	_motes.append({"x": x, "y": y, "ox": cos(a) * float(B["w"]) * _rand(), "oy": -float(B["h"]) * _rand(),
		"vx": cos(a) * speed * (0.4 + _rand()), "vy": -speed * (0.3 + 0.9 * _rand()), "t": 0.0, "life": 0.22 + 0.18 * _rand(),
		"hot": _rand() < 0.35, "demon": demon})


func _step_goes(dt: float) -> void:
	for i in range(_steps.size() - 1, -1, -1):
		var st: Dictionary = _steps[i]
		st["t"] = float(st["t"]) + dt
		var k: float = float(st["t"]) / float(st["dur"])
		var demon: bool = st["demon"]
		var B: Dictionary = STEP_BODY_DEMON if demon else STEP_BODY
		if k < 1.0:
			# on the way: a trail of his smoke where he is, and streaks
			var x: float = lerpf(st["x0"], st["x1"], k)
			var y: float = lerpf(st["y0"], st["y1"], k)
			var dx := _gx(st["x1"], st["y1"]) - _gx(st["x0"], st["y0"])
			var dy := _gy(st["x1"], st["y1"]) - _gy(st["x0"], st["y0"])
			var len := maxf(1.0, Vector2(dx, dy).length())
			for j in (4 if demon else 3):
				_puffs.append({"x": x, "y": y, "ox": (_rand() - 0.5) * float(B["w"]) * 1.2, "oy": -float(B["h"]) * (0.05 + 0.8 * _rand()),
					"vx": -dx / len * 10.0, "vy": -dy / len * 10.0 - 12.0, "t": 0.0, "life": 0.3 + 0.15 * _rand(), "i": _seed,
					"demon": demon, "rim": 0.0})
			if not st["echo"]:
				for j in (3 if demon else 2):
					_streaks.append({"x": x, "y": y, "ox": (_rand() - 0.5) * float(B["w"]), "oy": -float(B["h"]) * (0.1 + 0.75 * _rand()),
						"dx": -dx / len, "dy": -dy / len, "len": (12.0 + 16.0 * _rand()) * (1.5 if demon else 1.0), "t": 0.0, "life": 0.16,
						"cyan": _rand() < 0.5})
			if not st["echo"] and not st["gathered"] and k >= 0.4:
				st["gathered"] = true
				var left := (1.0 - k) * float(st["dur"]) + 0.04
				var n0 := _puffs.size()
				_burst(st["x1"], st["y1"], demon, "gather")
				for p in range(n0, _puffs.size()):
					_puffs[p]["life"] = left
		elif not st["landed"]:
			st["landed"] = true
			if not st["echo"]:
				_burst(st["x1"], st["y1"], demon, "land")
		if st["landed"]:
			_steps.remove_at(i)
	for list in [_puffs, _motes, _streaks]:
		for i in range(list.size() - 1, -1, -1):
			var p: Dictionary = list[i]
			p["t"] = float(p["t"]) + dt
			if float(p["t"]) >= float(p["life"]):
				list.remove_at(i)
				continue
			if p.has("vx"):
				var drag: float = float(p.get("drag", 2.0))
				p["ox"] = float(p["ox"]) + float(p["vx"]) * dt
				p["oy"] = float(p["oy"]) + float(p["vy"]) * dt
				p["vx"] = float(p["vx"]) * maxf(0.0, 1.0 - drag * dt)
				p["vy"] = float(p["vy"]) * maxf(0.0, 1.0 - drag * dt)
	# his shape where he left, crumbling; motes flying off what is going
	for i in range(_ghosts.size() - 1, -1, -1):
		var g: Dictionary = _ghosts[i]
		g["t"] = float(g["t"]) + dt
		var node = g["node"]
		if float(g["t"]) >= float(g["life"]) or not is_instance_valid(node):
			if is_instance_valid(node):
				node.queue_free()
			_ghosts.remove_at(i)
			continue
		var k: float = float(g["t"]) / float(g["life"])
		var m := (g["sp"] as Sprite2D).material as ShaderMaterial
		m.set_shader_parameter("amount", 0.06 + 0.94 * pow(k, 0.8))
		m.set_shader_parameter("dark", minf(1.0, float(g["t"]) / 0.07))
		var B: Dictionary = STEP_BODY_DEMON if g["demon"] else STEP_BODY
		if _rand() < 0.5:
			_motes.append({"x": g["x"], "y": g["y"], "ox": (_rand() - 0.5) * float(B["w"]) * 1.6, "oy": -float(B["h"]) * (1.0 - k) * (0.6 + 0.4 * _rand()),
				"vx": (_rand() - 0.5) * 30.0, "vy": -20.0 - 30.0 * _rand(), "t": 0.0, "life": 0.22 + 0.15 * _rand(), "hot": _rand() < 0.4, "demon": g["demon"]})
	if _step_rim != null:
		_step_rim.queue_redraw()
		_step_air.queue_redraw()


## A puff of his smoke at picture pixels (px, py) of its anchor: `col` its colour (white for itself; a flat one on the rim node).
func _puff_at(c: CanvasItem, key: String, px: float, py: float, col: Color) -> void:
	var p = _pics.get(key)
	if p == null:
		return
	c.draw_texture_rect_region(_sheet, Rect2(px - float(p[4]), py - float(p[5]), p[2], p[3]), Rect2(p[0], p[1], p[2], p[3]), col)


## The smoke step's smoke (`rim`: its cyan edge, the puffs' shapes flat a game pixel out each way, under them), its motes and streaks.
func draw_step(c: CanvasItem, rim: bool) -> void:
	var cy: Color = HELL[1] if HELL.size() > 1 else Color("#22d0e0")
	var hot: Color = HELL[2] if HELL.size() > 2 else Color("#b8fff8")
	var all: Array = []
	for p in _puffs:
		var k: float = float(p["t"]) / maxf(0.001, float(p["life"]))
		var ox: float = p["ox"]
		var oy: float = p["oy"]
		var a := 1.0 - k * k
		if p.get("in", false):
			var e := 1.0 - pow(1.0 - k, 2.0)
			ox = float(p["sx"]) * (1.0 - e)
			oy = float(p["sy"]) * (1.0 - e) + (-12.0 if p["demon"] else -6.0) * e
			a = minf(1.0, float(p["t"]) / 0.06)
		all.append([p, _gx(p["x"], p["y"]) + ox, _gy(p["x"], p["y"]) + oy, a, k])
	# (the knot of smoke he is, rolling where he is on the way)
	for st in _steps:
		if st["echo"] or st["landed"]:
			continue
		var k: float = clampf(float(st["t"]) / float(st["dur"]), 0.0, 1.0)
		var x: float = lerpf(st["x0"], st["x1"], k)
		var y: float = lerpf(st["y0"], st["y1"], k)
		var B: Dictionary = STEP_BODY_DEMON if st["demon"] else STEP_BODY
		var n := 7 if st["demon"] else 5
		for j in n:
			var a := float(j) / n * TAU + float(st["t"]) * 9.0
			var fake := {"i": j * 2 + floori(float(st["t"]) * 20.0), "demon": st["demon"], "rim": 0.85, "t": 0.0}
			all.append([fake, _gx(x, y) + cos(a) * float(B["w"]) * 0.7, _gy(x, y) - float(B["h"]) * (0.25 + 0.5 * float(j) / n) + sin(a) * 3.0, 1.0 - 0.6 * smoothstep(0.6, 1.0, k), 0.0])
	# (on the rim node: every puff's shape a game pixel out each way in cyan, then every puff's shape filled dark over that, so what
	# is left of the cyan is a crisp edge round the smoke, not showing through it)
	for ps in ([0, 1] if rim else [2]):
		for q in all:
			var p: Dictionary = q[0]
			var key := "puff:%d" % (posmod(int(p["i"]) + floori(float(p["t"]) * 10.0), 6))
			var px := roundf(float(q[1])) * 2.0
			var py := roundf(float(q[2])) * 2.0
			var a: float = q[3]
			if ps == 0:
				# (the edge goes well before the smoke does: stacked round many puffs, a faint edge would tint it all cyan)
				var ra: float = float(p["rim"]) * a * a * a * pow(1.0 - float(q[4]), 2.0)
				if ra <= 0.02:
					continue
				for o in [Vector2(-2, 0), Vector2(2, 0), Vector2(0, -2), Vector2(0, 2)]:
					_puff_at(c, key, px + o.x, py + o.y, Color(cy, ra))
			elif ps == 1:
				_puff_at(c, key, px, py, Color(STEP_FILL_DEMON if p["demon"] else STEP_FILL, minf(1.0, a * 1.6)))
			else:
				var t: Color = DEMON_TINT if p["demon"] else Color.WHITE
				_puff_at(c, key, px, py, Color(t.r, t.g, t.b, a))
	if rim:
		return
	for s in _streaks:
		var k: float = float(s["t"]) / float(s["life"])
		var x0 := _gx(s["x"], s["y"]) + float(s["ox"])
		var y0 := _gy(s["x"], s["y"]) + float(s["oy"])
		var col: Color = cy if s["cyan"] else (SMOKE[1] if SMOKE.size() > 1 else Color("#28222e"))
		var len: float = float(s["len"]) * (1.0 - k * 0.5)
		for j in int(len):
			c.draw_rect(Rect2(roundf(x0 + float(s["dx"]) * j) * 2.0, roundf(y0 + float(s["dy"]) * j) * 2.0, 2, 2), Color(col, (1.0 - k) * (1.0 - float(j) / len)))
	for m in _motes:
		var k: float = float(m["t"]) / float(m["life"])
		var x := roundf(_gx(m["x"], m["y"]) + float(m["ox"]))
		var y := roundf(_gy(m["x"], m["y"]) + float(m["oy"]))
		c.draw_rect(Rect2(x * 2.0, y * 2.0, 2, 2), Color(hot if m["hot"] else cy, 1.0 - k))


## The light of it in the dark: his shape crumbling, the knot of him on the way.
func _step_lights(spot: Callable, fx) -> void:
	for g in _ghosts:
		var k: float = float(g["t"]) / float(g["life"])
		spot.call(fx.gx(g["x"], g["y"]), fx.gy(g["x"], g["y"]) - (30.0 if g["demon"] else 16.0), 34.0 if g["demon"] else 22.0, 0.6 * (1.0 - k))
	for st in _steps:
		if st["echo"]:
			continue
		var k: float = clampf(float(st["t"]) / float(st["dur"]), 0.0, 1.0)
		var x: float = lerpf(st["x0"], st["x1"], k)
		var y: float = lerpf(st["y0"], st["y1"], k)
		spot.call(fx.gx(x, y), fx.gy(x, y) - (30.0 if st["demon"] else 14.0), 30.0 if st["demon"] else 20.0, 0.5)


func _step_clear() -> void:
	for g in _ghosts:
		if is_instance_valid(g["node"]):
			g["node"].queue_free()
	_ghosts.clear()
	if _mover != null and is_instance_valid(_mover):
		_mover.queue_free()
	_mover = null
	if kit != null and kit.h != null and is_instance_valid(kit.h) and kit.h.alive and kit.h._sprite != null:
		kit.h._sprite.modulate.a = 1.0
	_steps.clear()
	_puffs.clear()
	_motes.clear()
	_streaks.clear()
