## FROM BACK TO BACK, A PROOF: three walking beasts side by side, and the hero crossing from one to the next. Behind HERD_WALK: off, nothing
## here is ever made (`--herdwalk=1 --place=herdwalk`; the film: check_herd_walk.gd).
##   THE BACK HE STANDS ON IS THE GROUND: it never moves in the picture. The map is laid as the three stand when they TOUCH; what moves is the
##     others, against it (`off`), and the forest behind (strips on a layer of the screen's own). So he, his shadow and his ground can never
##     slip against one another. The others move by whole dots only, and what stands on them is carried by the same dots.
##   THE GAP of each pair opens and closes by the clock (`gap`): apart, drawing in, touching for TOUCH seconds, parting. Touching, everything is
##     where the map has it; so whoever steps over the line is simply on the next back, and that back is the ground from then on: no jump.
##   THE EDGE IS A WALL (map.fence): each body is held to the back it is on, and to the next one's ledge while they touch.
##   THE MONSTERS think in their own back's measures: while one takes its step, it and the hero are both brought there (`step`).
## Measures: a back's own (f to its head, l to its left, toward the eye; src/art/beasts_walk.ts), in walk.json.
extends Node2D

## PICTURES FIRST: off until the yes.
static var HERD_WALK := false

const Iso := preload("res://scripts/iso.gd")
const Ink := preload("res://scripts/jungle/louse_ink.gd")
## A pair's round, seconds: apart, drawing in, touching, parting. How far apart they go (tiles).
const APART := 4.4
const IN := 4.6
const TOUCH := 5.4
const PART := 4.6
const WIDE := 9.6
const ROUND := APART + IN + TOUCH + PART
## One whole stride (six legs one after another), seconds; the way the ground goes by, dots a second.
const STRIDE_T := 6.0
const PACE := 46.0
const RISE := 3.0

## A flank that works: the hide over three haunches drawn up and let down by whole dots.
const WORKS := """
shader_type canvas_item;
uniform sampler2D inks : filter_nearest;
uniform vec3 haunch[3];
varying vec2 at;
varying flat vec4 tint;
void vertex() { at = VERTEX; tint = COLOR; }
void fragment() {
	float up = 0.0;
	for (int i = 0; i < 3; i++) {
		vec2 d = (at - haunch[i].xy) / vec2(105.0, 58.0);
		up += haunch[i].z * smoothstep(1.0, 0.25, length(d));
	}
	int i = int(textureLod(TEXTURE, UV + vec2(0.0, floor(up + 0.5) * TEXTURE_PIXEL_SIZE.y), 0.0).r * 255.0 + 0.5);
	if (i == 0) discard;
	COLOR = vec4(texelFetch(inks, ivec2(i, 0), 0).rgb * tint.rgb, 1.0);
}
"""
## A tree that sways: each row of it moved by whole dots, more the higher it is.
const SWAYS := """
shader_type canvas_item;
uniform sampler2D inks : filter_nearest;
uniform float lean = 0.0;
uniform float shiver = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	float h = clamp(-at.y / 200.0, 0.0, 1.2);
	float x = floor(lean * h * sqrt(h) + shiver * h * sin(at.y * 0.09 + TIME * 3.0) + 0.5);
	vec2 uv = UV - vec2(x * TEXTURE_PIXEL_SIZE.x, 0.0);
	if (uv.x < REGION_RECT.x || uv.x > REGION_RECT.x + REGION_RECT.z) discard;
	int i = int(textureLod(TEXTURE, uv, 0.0).r * 255.0 + 0.5);
	if (i == 0) discard;
	COLOR = vec4(texelFetch(inks, ivec2(i, 0), 0).rgb, 1.0);
}
"""

var hero = null
var monsters = null
var sfx = null
var map = null
var stands: Node2D = null
var at := {}
var P := {}
var t := 0.0
## The back he is on: the ground of the picture.
var on := 0
## How far each back is from where the map has it: dots, whole; and the same in tiles.
var off: Array[Vector2i] = [Vector2i.ZERO, Vector2i.ZERO, Vector2i.ZERO]
var off_w: Array[Vector2] = [Vector2.ZERO, Vector2.ZERO, Vector2.ZERO]
var gaps := [WIDE, WIDE]
var crossings := 0
## Where he looks from: so far over his head (dots).
var look_up := 62.0
var _mid := Vector2.ZERO
var _who := 0
var _home: Array[Vector2] = []
var _legs: Array = []
var _bodies: Array = []
var _trees: Array = []
var _bits: Array = []
var _birds: Array = []
var _bits_n: Node2D
var _birds_n: Node2D
var _far: CanvasLayer
var _far_n: Array = []
var _was_step := -1
var _phase_was := ["", ""]
var _cam_at := Vector2.INF


func _init() -> void:
	at = JSON.parse_string(FileAccess.get_file_as_string(Ink.DIR + "louse.json"))
	P = JSON.parse_string(FileAccess.get_file_as_string("res://assets/herdwalk/walk.json"))
	_mid = Iso.to_screen(P["mid"], P["mid"])
	for o in P["at"]:
		_home.append((_mid + Vector2(float(o[0]) * 45.255, float(o[1]) * 22.627)).round())
	process_priority = 5


func _exit_tree() -> void:
	Ink.drop_all()


# --- places ---

## A place of back `i`, in the map (as they touch).
func spot(i: int, f: float, l: float) -> Vector2:
	var a: float = P["at"][i][0] + (P["F"][0] * f + P["L"][0] * l) * P["k"]
	var b: float = P["at"][i][1] + (P["F"][1] * f + P["L"][1] * l) * P["k"]
	return Vector2(P["mid"] + (a + b) / sqrt(2.0), P["mid"] + (b - a) / sqrt(2.0))


func on_back(i: int, w: Vector2) -> Vector2:
	var d := w - Vector2(P["mid"], P["mid"])
	var a := (d.x - d.y) / sqrt(2.0) - float(P["at"][i][0])
	var b := (d.x + d.y) / sqrt(2.0) - float(P["at"][i][1])
	return Vector2(a * P["F"][0] + b * P["F"][1], a * P["L"][0] + b * P["L"][1]) / float(P["k"])


func touching(pair: int) -> bool:
	return pair >= 0 and pair < 2 and gaps[pair] <= 0.0


## Whether a body `r` round may stand at `w` of the map, on back `i` alone.
func _held(i: int, w: Vector2, r: float) -> bool:
	var q := on_back(i, w)
	var B: Dictionary = P["backs"][i]
	var m: float = r / float(P["k"])
	for tr in B["trees"]:
		if Vector2(q.x - float(tr[1]), q.y - float(tr[2])).length() < 0.42 + m:
			return false
	if B["ruin"] and q.y < -3.5 + m and q.x > 1.9 - m and q.x < 6.2 + m:
		return false
	if Vector2((q.x + 0.6) / (float(P["half"][0]) - m), q.y / (float(P["half"][1]) - m)).length() < 1.0:
		return true
	for e in [["near", 1.0], ["far", -1.0]]:
		if B[e[0]] == null:
			continue
		var s: float = q.y * e[1]
		var pair := i - 1 if e[0] == "near" else i
		var most: float = float(P["lip"]["l"]) + float(P["lip"]["out"]) + (0.3 if touching(pair) else -m)
		if absf(q.x - float(B[e[0]])) < float(P["lip"]["long"]) - m and s > 0.0 and s < most:
			return true
	return false


func _fence(x: float, y: float, r: float) -> bool:
	var w := Vector2(x, y)
	var m := minf(r, 0.4)
	if _held(_who, w, m):
		return true
	return (touching(_who) and _held(_who + 1, w, m)) or (touching(_who - 1) and _held(_who - 1, w, m))


## (monsters.gd: each is in its own back's measures here already)
func laid(w: Vector2) -> Vector2:
	return w


## Which back a place of the map is on: the nearer middle.
func back_of(w: Vector2) -> int:
	var best := 0
	for i in 3:
		if absf(on_back(i, w).y) < absf(on_back(best, w).y):
			best = i
	return best


## A step the edge refused, taken along it.
func _along(w: Vector2, r: float, step: Vector2):
	for a in [25.0, -25.0, 50.0, -50.0, 72.0, -72.0]:
		var to := w + step.rotated(deg_to_rad(a)) * cos(deg_to_rad(a))
		if _fence(to.x, to.y, r):
			return to
	return null


# --- laid ---

func _node(parent: Node, m: ShaderMaterial, what: Callable) -> Node2D:
	var n := Node2D.new()
	n.material = m
	n.draw.connect(func(): what.call(n))
	parent.add_child(n)
	return n


func put(n: CanvasItem, name: String, from := Vector2.ZERO, tint := Color.WHITE) -> void:
	var c: Array = at[name]
	n.draw_texture_rect_region(Ink.sheet(c[0]), Rect2((from + Vector2(c[5], c[6])).round(), Vector2(c[3], c[4])), Rect2(c[1], c[2], c[3], c[4]), tint)


func lay(ground: Node2D, place: Node2D) -> void:
	map.nav = PackedByteArray(Array(P["nav"]).map(func(v): return int(v)))
	map.fence = _fence
	map.rounder = _along
	_lay_far(place)
	# (the furthest first; each one's legs under its own body)
	for i in [2, 1, 0]:
		_legs.push_front(_node(ground, Ink.mat("walkleg"), func(n): _draw_legs(n, i)))
		var m := Ink.mat("walk%d" % i, WORKS, "works%d" % i)
		_bodies.push_front(_node(ground, m, func(n): put(n, "walk_%d" % i)))
	for i in 3:
		for tr in P["backs"][i]["trees"]:
			var w := spot(i, tr[1], tr[2])
			var name: String = tr[0]
			var n := _node(stands, Ink.mat("walktree", SWAYS, "tree%d_%s" % [i, tr]), func(q): put(q, "tree_" + name))
			_trees.append({"n": n, "i": i, "at": Iso.to_screen(w.x, w.y).round(), "stiff": name.begins_with("pillar"), "f": float(tr[1]), "birds": name.begins_with("broad")})
	_bits_n = Node2D.new()
	_bits_n.draw.connect(_draw_bits)
	place.add_child(_bits_n)
	_birds_n = Node2D.new()
	_birds_n.draw.connect(_draw_birds)
	place.add_child(_birds_n)
	_move(0.0)
	_show()


# --- the forest behind, on the screen's own layer ---

func _lay_far(place: Node2D) -> void:
	_far = CanvasLayer.new()
	_far.layer = -5
	place.add_child(_far)
	_far_n.append(_node(_far, Ink.mat("walkfar"), _draw_sky))
	_far_n.append(_node(_far, Ink.mat("walkherd"), _draw_herd))
	_far_n.append(_node(_far, Ink.mat("walkfar"), _draw_strips))


## Where the horizon stands on the screen: he sees it only once nothing is beyond him.
func _horizon() -> float:
	return 128.0 - (_cam_at.y - (_home[2].y - look_up)) * 0.30


func _draw_sky(n: Node2D) -> void:
	var h := _horizon()
	if h > -10.0:
		put(n, "sky", Vector2(-60.0, h + 2.0))
	for i in 3:
		put(n, "strip_0", Vector2(-_wrap(0.10) + i * float(P["period"]), h))


func _wrap(go: float) -> float:
	return fposmod(_cam_at.x * go - t * PACE * go, float(P["period"]))


func _draw_herd(n: Node2D) -> void:
	var h := _horizon()
	if h < -120.0:
		return
	# (they go the same way at the same pace: they stay beside him, the forest goes by them)
	for q in [[640.0, -22.0, 9.0], [1190.0, -19.0, 4.0], [290.0, -14.0, 0.0], [905.0, -16.0, 15.0]]:
		var x: float = q[0] - (_cam_at.x - _home[2].x) * 0.12 + 7.0 * sin(t * 0.21 + q[2])
		put(n, "far_%d" % (int(t * 24.0 / STRIDE_T + q[2]) % 24), Vector2(x, h + q[1]))


func _draw_strips(n: Node2D) -> void:
	var h := _horizon()
	var low: float = _cam_at.y - (_home[2].y - look_up)
	var size := get_viewport_rect().size
	for j in range(1, 16):
		# (past the seventh the nearest three again, further down: he looks into the deep)
		var i := j if j < 7 else 4 + (j % 3)
		var D: Dictionary = P["depth"][mini(j, 6)]
		var down: float = float(D["down"]) + maxf(0.0, j - 6.0) * 74.0
		var y := roundf(h + down - low * (0.12 + 0.36 * minf(1.0, j / 6.0)))
		if y > size.y + 70.0 or y < -210.0:
			continue
		var go: float = float(D["go"]) + 0.012 * maxf(0.0, j - 6.0)
		var x := -_wrap(go) - 137.0 * j
		while x < size.x:
			if x > -float(P["period"]):
				put(n, "strip_%d" % i, Vector2(roundf(x), y))
			x += float(P["period"])


# --- the walk ---

## Where pair `p` is in its round: {what, k (how far through it), g (tiles apart)}.
func pair_at(p: int, when: float) -> Dictionary:
	var u := fposmod(when + (0.0 if p == 0 else ROUND * 0.5) - 1.0, ROUND)
	if u < APART:
		return {"what": "apart", "k": u / APART, "g": WIDE - 0.35 * sin(u / APART * PI)}
	u -= APART
	if u < IN:
		var k := u / IN
		return {"what": "in", "k": k, "g": WIDE * (1.0 - smoothstep(0.0, 1.0, k))}
	u -= IN
	if u < TOUCH:
		return {"what": "touch", "k": u / TOUCH, "g": 0.0}
	u -= TOUCH
	return {"what": "part", "k": u / PART, "g": WIDE * smoothstep(0.0, 1.0, u / PART)}


func _rise(when: float) -> float:
	return RISE * sin(when * TAU / (STRIDE_T * 0.5))


func _move(_dt: float) -> void:
	for p in 2:
		gaps[p] = pair_at(p, t)["g"]
	for i in 3:
		# (from the back he stands on out: the gaps between, added up)
		var g := 0.0
		for p in range(mini(i, on), maxi(i, on)):
			g += gaps[p]
		var way := 1.0 if i < on else -1.0
		var free := minf(1.0, g / 2.0)
		var slip := 0.55 * sin(t * 0.43 + i * 2.1) * free
		var a: float = (P["L"][0] * way * g + P["F"][0] * slip)
		var b: float = (P["L"][1] * way * g + P["F"][1] * slip)
		var px := Vector2(a * 45.255, b * 22.627 + (_rise(t + 0.9 * i) - _rise(t)) * free)
		off[i] = Vector2i(px.round())
		off_w[i] = Iso.to_world(Vector2(off[i]))


func _process(dt: float) -> void:
	if hero == null or not is_instance_valid(hero) or not hero.is_inside_tree():
		return
	# (which back he is on: it can change only while two touch, when nothing is out of its place)
	var now := back_of(hero.world)
	if absi(now - on) == 1 and touching(mini(now, on)) and absf(on_back(on, hero.world).y) > float(P["lip"]["l"]) + float(P["lip"]["out"]) + 0.12:
		on = now
		crossings += 1
	var was := off_w.duplicate()
	t += dt
	_move(dt)
	# (what stands on the others goes with them, by the same dots)
	if monsters != null:
		monsters.carried = self
		for m in monsters.list:
			if is_instance_valid(m):
				var i := _back_for(m, was)
				m.world += off_w[i] - was[i]
				m.position = Iso.to_screen(m.world.x, m.world.y)
		_cargo()
	_who = on
	_steps()
	_move_bits(dt)
	_show()


func _back_for(m, o: Array) -> int:
	var i: int = m.get_meta("back", -1)
	if i < 0:
		i = back_of(m.world)
		m.set_meta("back", i)
		# (laid as they touch: brought to where its back is now)
		m.world += o[i]
	# (it steps over as he does, while they touch)
	var j := back_of(m.world - o[i])
	if absi(j - i) == 1 and touching(mini(i, j)) and o[i] == Vector2.ZERO and o[j] == Vector2.ZERO:
		i = j
		m.set_meta("back", i)
	return i


## WHAT LIES ON A BACK GOES WITH IT: gold and finds, a cultist's fire, the ground the hero's words leave, the marks of blows. Each keeps in
## its own record which back it is on and how far that had moved when it was last set right.
func _cargo() -> void:
	for l in [monsters.loot._drops if monsters.loot != null else [], monsters.perils.list if monsters.perils != null else [], hero.wakes.list if hero.wakes != null else [], hero.fx.decals if hero.fx != null else []]:
		for d in l:
			var flat: bool = d.has("x") and d.has("y")
			if not flat and not (d.has("at") and d["at"] is Vector2):
				continue
			var w := Vector2(d["x"], d["y"]) if flat else d["at"] as Vector2
			if not d.has("_back"):
				var i := on
				for j in 3:
					if _held(j, w - off_w[j], 0.0):
						i = j
						break
				d["_back"] = i
				d["_was"] = off_w[i]
			var o: Vector2 = off_w[d["_back"]]
			if o == d["_was"]:
				continue
			w += o - (d["_was"] as Vector2)
			d["_was"] = o
			if flat:
				d["x"] = w.x
				d["y"] = w.y
			else:
				d["at"] = w
				if d.get("node") != null and is_instance_valid(d["node"]):
					d["node"].position = Iso.to_screen(w.x, w.y)


## (monsters.gd _process) One of them takes its step on its own back: he and it brought there, and what it looses brought away again.
func step(m, dt: float) -> void:
	var i: int = m.get_meta("back", -1)
	if i < 0:
		i = _back_for(m, off_w)
	var o: Vector2 = off_w[i]
	_who = i
	if o == Vector2.ZERO:
		m.step(dt, hero)
	else:
		var n: int = monsters._arrows.size()
		var q: int = monsters.perils.list.size()
		m.world -= o
		hero.world -= o
		m.step(dt, hero)
		hero.world += o
		m.world += o
		m._place()
		for a in monsters._arrows.slice(n):
			a["pos"] += o
		for a in monsters.perils.list.slice(q):
			if a.has("x") and a.has("y"):
				a["x"] += o.x
				a["y"] += o.y
	_who = on


# --- shown ---

func _show() -> void:
	# (the camera on whole dots, its rise the back's own: the ground, he and his shadow go up and down as one)
	var me: Vector2 = Iso.to_screen(hero.world.x, hero.world.y) if hero != null else _home[0]
	var want := me - Vector2(0, look_up)
	if hero != null and hero._cam != null:
		# (what a blow shook it by this frame, kept)
		var shake: Vector2 = hero._cam.offset - Vector2(0, -24) - hero.lean
		_cam_at = want
		hero._cam.offset = (want + Vector2(0, _rise(t)) + (shake if shake.length() < 40.0 else Vector2.ZERO)).round() - hero.position
	else:
		_cam_at = want
	for i in 3:
		var p := _home[i] + Vector2(off[i])
		(_legs[i] as Node2D).position = p
		(_legs[i] as Node2D).queue_redraw()
		(_bodies[i] as Node2D).position = p
		var h := PackedVector3Array()
		for q in 3:
			var c := _place_on([7.4, -1.2, -9.4][q], 5.4, -1.9)
			h.append(Vector3(c.x, c.y, roundf(3.4 * sin((t / STRIDE_T + [0.0, 0.36, 0.7][q] + i * 0.23) * TAU))))
		(_bodies[i] as Node2D).material.set_shader_parameter("haunch", h)
	for tr in _trees:
		var n: Node2D = tr["n"]
		n.position = tr["at"] + Vector2(off[tr["i"]])
		if not tr["stiff"]:
			# (a beat after the step: heavy heads swing late)
			var u: float = t + 0.9 * tr["i"] - 0.55 - 0.04 * float(tr["f"])
			n.material.set_shader_parameter("lean", 7.0 * sin(u * TAU / (STRIDE_T * 0.5)) + 2.0 * sin(u * 0.9))
			n.material.set_shader_parameter("shiver", 0.7)
	for n in _far_n:
		n.queue_redraw()
	_bits_n.queue_redraw()
	_birds_n.queue_redraw()


## A place of a back on its own picture.
func _place_on(f: float, l: float, u: float) -> Vector2:
	var k: float = P["k"]
	return Vector2((P["F"][0] * f + P["L"][0] * l) * k * 45.255, (P["F"][1] * f + P["L"][1] * l) * k * 22.627 - u * k * 39.192)


func _draw_legs(n: Node2D, i: int) -> void:
	var N := int(P["stride"])
	for e in [-1.0, 1.0]:
		for q in 3:
			var ph := fposmod(t / STRIDE_T + [0.0, 0.36, 0.7][q] + (0.5 if e > 0.0 else 0.0) + i * 0.23, 1.0)
			put(n, "leg_%d" % (int(ph * N) % N), _place_on([7.4, -1.2, -9.4][q], 4.4 * e, -2.6), Color.WHITE if e > 0.0 else Color(0.5, 0.62, 0.7))


# --- what is heard and what flies ---

func _steps() -> void:
	var s := int(t / (STRIDE_T * 0.25))
	if s != _was_step:
		_was_step = s
		# (a foot comes down, far below: his own beast's nearer, the others' softer)
		sfx.play("slab_quake" if s % 2 == 0 else "colossus_water_slam", -13.0 if s % 2 == 0 else -21.0)
		if s % 5 == 2:
			sfx.play("breeze", -9.0)
	for p in 2:
		var w := pair_at(p, t)
		var near := p == on or p == on - 1
		if w["what"] != _phase_was[p]:
			_phase_was[p] = w["what"]
			if near:
				match w["what"]:
					"touch":
						sfx.play("golem_boulder", -2.0)
						sfx.play("colossus_growl", -6.0)
						hero.kick(2.6)
						_rub(p, 46, 1.0)
						_flock(p)
					"part":
						sfx.play("colossus_grip", -8.0)
						_rub(p, 20, 0.6)
		if not near:
			continue
		# (stones off the ledges while they draw in and as they are about to part: the way is about to open, or to shut)
		if (w["what"] == "in" and w["k"] > 0.6 and randf() < 0.4) or (w["what"] == "touch" and w["k"] > 0.74 and randf() < 0.55):
			_stone(p)
			if randf() < 0.12:
				sfx.play("ledge_crumble", -10.0)
		if w["what"] == "touch" and randf() < 0.18:
			_rub(p, 2, 0.35)
		if w["what"] == "touch" and w["k"] > 0.05 and fmod(w["k"] * TOUCH, 1.9) < 0.034:
			sfx.play("f4_wall", -13.0)


## The line where pair `p` touches, on the picture: `x` along it.
func _line(p: int, x: float) -> Vector2:
	var w := spot(p, x, -(float(P["lip"]["l"]) + float(P["lip"]["out"])))
	return Iso.to_screen(w.x, w.y) + Vector2(off[p])


func _rub(p: int, n: int, k: float) -> void:
	var f0: float = P["backs"][p]["far"]
	for i in n:
		var at_ := _line(p, f0 + randf_range(-3.0, 3.0))
		_bits.append({"p": at_, "z": randf_range(-4, 6), "v": Vector2(randf_range(-80, 80), randf_range(-26, 26)) * k, "up": randf_range(50, 230) * k, "c": [Color("#18452f"), Color("#3f7038"), Color("#8a9f42"), Color("#3a4354"), Color("#716f69"), Color("#5c443c")][randi() % 6], "s": 2 + randi() % 4, "t": 0.0, "fall": i % 3 == 0})


func _stone(p: int) -> void:
	# (off the further back's ledge, down its flank, where he can see it fall)
	var w := spot(p + 1, float(P["backs"][p + 1]["near"]) + randf_range(-2.0, 2.0), float(P["lip"]["l"]) + float(P["lip"]["out"]) - 0.1)
	_bits.append({"p": Iso.to_screen(w.x, w.y) + Vector2(off[p + 1]), "z": 0.0, "v": Vector2(randf_range(-16, 16), randf_range(4, 16)), "up": randf_range(10, 50), "c": [Color("#9d7950"), Color("#716f69"), Color("#5c443c")][randi() % 3], "s": 3 + randi() % 5, "t": 0.0, "fall": true})


func _flock(p: int) -> void:
	sfx.play("f11_pigeons", -5.0)
	for tr in _trees:
		if not tr["birds"] or (tr["i"] != p and tr["i"] != p + 1):
			continue
		for i in 9:
			_birds.append({"p": (tr["n"] as Node2D).position + Vector2(randf_range(-40, 40), randf_range(-130, -90)), "v": Vector2(randf_range(60, 190), randf_range(-120, -50)), "t": -randf() * 0.5, "b": randf() * 9.0, "big": 3 + randi() % 3})


func _move_bits(dt: float) -> void:
	for b in _bits:
		b["t"] += dt
		if b["fall"]:
			# (past the edge, down into the gap, going by with the forest)
			b["p"] += b["v"] * dt + Vector2(PACE * 0.4 * dt, 0)
			b["up"] -= 420.0 * dt
			b["z"] += b["up"] * dt
		elif b["z"] > 0.0 or b["up"] > 0.0:
			b["p"] += b["v"] * dt
			b["up"] -= 640.0 * dt
			b["z"] = maxf(0.0, b["z"] + b["up"] * dt)
	_bits = _bits.filter(func(b): return b["t"] < (0.95 if b["fall"] else 1.3))
	for b in _birds:
		b["t"] += dt
		if b["t"] > 0.0:
			b["v"] += Vector2(30, -14) * dt
			b["p"] += b["v"] * dt
	_birds = _birds.filter(func(b): return b["t"] < 5.0)


func _draw_bits() -> void:
	for b in _bits:
		var s: float = b["s"]
		var p: Vector2 = (b["p"] - Vector2(0, b["z"]) - Vector2(s, s) * 0.5).round()
		_bits_n.draw_rect(Rect2(p, Vector2(s, s)), b["c"])
		_bits_n.draw_rect(Rect2(p, Vector2(s, 1)), (b["c"] as Color).lightened(0.25))


func _draw_birds() -> void:
	for b in _birds:
		if b["t"] < 0.0:
			continue
		var p: Vector2 = (b["p"] as Vector2).round()
		var up := roundf(2.6 * sin(b["b"] + b["t"] * 17.0))
		var n: int = b["big"]
		for k in range(-n, n + 1):
			var y := roundf(-absf(k) / n * up * 1.6)
			_birds_n.draw_rect(Rect2(p + Vector2(k, y), Vector2(1, 2 if absi(k) < 2 else 1)), Color("#fff0c8") if k < 1 else Color("#c9b9a0"))
