## A SIDE BOSS'S ARRIVAL: the four who are fought on the way (the Stoker, the two Keybearers, the Troll Chieftain, the Mist Wolf), three to
## four seconds each, on the stage of the entrances (boss_cine.gd: the bars, the hero held and safe, his bar away, the name). Each a file of
## its own in boss_cines/, with a switch of its own there, off. What they share is here: they have no gate and are not the floor's boss
## (doors.gd knows nothing of them), so this node waits beside each of them and begins it.
##   HE WAITS (`waits`: nothing harms him) at his work, seen from afar, from the moment his floor is laid; it is drawn by his scene's own
##   pictures (assets/arrivals/<act>.json, tools/bake_side_arrivals_acts.ts), he himself not (`cine_unseen`: sight.gd).
##   IT BEGINS as the hero comes within `meet` tiles of him and sees him, or strikes him from hardly further.
##   ONCE: this node goes with it. After a fall he stands and wakes as he always has.
## It takes its pictures in as the hero comes near (AHEAD tiles), and lets go of them all as his fight begins.
extends Node

const Cine := preload("res://scripts/boss_cine.gd")
const Iso := preload("res://scripts/iso.gd")
const Pics := preload("res://scripts/arrival_pics.gd")
const DIR := "res://assets/arrivals"
const AHEAD := 20.0

## (the arrivals that began on this floor, by kind: for the checks)
static var had := {}

var m
var main
var look
var hero
## (the stage's own node while it plays: boss_cine.gd)
var c = null
var t := 0.0
var meet := 8.0
var began := false
## which way round it plays ("a", or "b": mirrored across the screen, painted so), and where the hero walks to
var side := ""
var mark := Vector2.ZERO
var at := Vector2.ZERO
var acts := {}
var _asked: Array = []
var _nodes: Array = []
var _glows: Array = []
var _front: Array = []
var _bits: Bits
var _path: Array = []
var _done := {}


## The one that waits by, or plays for, this boss; null for none.
static func of(boss):
	return boss.get_meta("arrival") if boss != null and boss.has_meta("arrival") and is_instance_valid(boss.get_meta("arrival")) else null


## The floor laid (main.gd): each of the three who come alone, if he is on it and his switch is on. The Keybearers': key_gate.gd.
static func setup(mn, place: Node) -> void:
	had = {}
	if not Cine.BOSS_INTROS or (mn.look == null and mn.lake == null):
		return
	for kind in ["stoker", "warchief", "mistwolf"]:
		if Cine.spec_of(kind).is_empty():
			continue
		for o in mn._monsters.list:
			if is_instance_valid(o) and o.kind == kind and not o.dead:
				lay(kind, o, mn, place)
				break
	# (floor 2's Turnkey, a skeleton by his kind)
	if not Cine.spec_of("turnkey").is_empty():
		for o in mn._monsters.list:
			if is_instance_valid(o) and not o.dead and Cine.kind_of(o) == "turnkey":
				lay("turnkey", o, mn, place)
				break


static func lay(kind: String, boss, mn, place: Node):
	var s = load("%s/%s.gd" % [Cine.DIR, kind]).Scene.new()
	s.m = boss
	s.main = mn
	# (the wolf's frozen lake lays its own ground: snow/wolf_lake.gd)
	s.look = mn.look if mn.look != null else mn.lake
	s.hero = mn.hero
	s.meet = float(Cine.spec_of(kind)["near"])
	if not s.laid():
		s.free()
		return null
	boss.set_meta("arrival", s)
	place.add_child(s)
	return s


func _init() -> void:
	# (after he has set his own picture for the frame)
	process_priority = 50


# ---- what each scene says of its own ----

## Its place found, its waiting picture laid; false: not on this floor's ground (he is as he always was).
func laid() -> bool:
	return false


## Which way round, asked as the hero comes near.
func pick_side() -> String:
	return "a"


func files() -> Array:
	return []


func waiting(_dt: float) -> void:
	pass


func began_now() -> void:
	pass


func play(_dt: float) -> void:
	pass


func let_go() -> void:
	pass


## (all he hides: himself; of the two, both)
func them() -> Array:
	return [m]


# ---- the pictures ----

func want(act: String) -> void:
	if acts.has(act):
		return
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [DIR, act]))
	var paths: Array = []
	for i in int(J["sheets"]):
		paths.append("%s/%s-%d.png" % [DIR, act, i])
	acts[act] = {"clips": J["clips"], "paths": paths, "tex": []}
	for p in paths:
		if ResourceLoader.load_threaded_request(p, "Texture2D") == OK:
			_asked.append(p)


## (all it has asked for come in)
func _in() -> bool:
	return _asked.all(func(p): return ResourceLoader.load_threaded_get_status(p) != ResourceLoader.THREAD_LOAD_IN_PROGRESS)


func _tex(act: String, i: int) -> Texture2D:
	var A: Dictionary = acts[act]
	if (A["tex"] as Array).is_empty():
		for p in A["paths"]:
			A["tex"].append(ResourceLoader.load_threaded_get(p) if _asked.has(p) else load(p))
			_asked.erase(p)
	return A["tex"][i]


func sprite(layer: Node, lift := 0) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.region_enabled = true
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.z_index = lift
	layer.add_child(s)
	_nodes.append(s)
	return s


## The picture of `clip` at `when` seconds into it, its floor point at `where`; `before`: sorted as if it stood so many px nearer the eye.
func show(s: Sprite2D, act: String, clip: String, when: float, where: Vector2, before := 0.0) -> void:
	var F: Array = acts[act]["clips"][clip]
	var i := 0
	while i + 1 < F.size() and float(F[i + 1][7]) <= when + 0.001:
		i += 1
	frame(s, act, F[i], where, before)


func frame(s: Sprite2D, act: String, f: Array, where: Vector2, before := 0.0) -> void:
	s.texture = _tex(act, int(f[0]))
	s.region_rect = Rect2(f[1], f[2], f[3], f[4])
	s.position = where + Vector2(0, before)
	s.offset = Vector2(-roundf(f[5]), -roundf(f[6]) - before)
	s.visible = true


func screen(w: Vector2) -> Vector2:
	return Iso.to_screen(w.x, w.y) - Vector2(0, float(main.map.lift_at(w.x, w.y)))


func spot(p: Vector2, r: float, a := 1.0) -> void:
	look.spot(p / 2.0, r, a)


## Light laid over the dark: a soft pool of it.
func glow(p: Vector2, r: Vector2, col: Color) -> Sprite2D:
	var g := GradientTexture2D.new()
	g.fill = GradientTexture2D.FILL_RADIAL
	g.fill_from = Vector2(0.5, 0.5)
	g.fill_to = Vector2(1.0, 0.5)
	g.width = 64
	g.height = 64
	var gr := Gradient.new()
	gr.set_color(0, Color.WHITE)
	gr.set_color(1, Color(1, 1, 1, 0))
	g.gradient = gr
	var s := Sprite2D.new()
	s.texture = g
	s.scale = r * 2.0 / 64.0
	s.position = p
	s.z_index = 52
	s.modulate = col
	var mt := CanvasItemMaterial.new()
	mt.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	s.material = mt
	look.stands.add_child(s)
	_nodes.append(s)
	return s


## The place's own lights near `p`, taken in hand (`dim`), and given back as they were.
func hold_glows(p: Vector2, r: float) -> void:
	for g in look._glow_nodes:
		if is_instance_valid(g) and g.position.distance_to(p) < r:
			_glows.append([g, g.modulate])


func dim(k: float, tint := Color.WHITE) -> void:
	for g in _glows:
		if is_instance_valid(g[0]):
			g[0].modulate = Color(g[1].r * tint.r, g[1].g * tint.g, g[1].b * tint.b, g[1].a * k)


## What stands between the eye and a box round him (near trees, a post) thinned to `k` while it plays; given back whole.
func hold_front(p: Vector2, box: Rect2) -> void:
	for n in look.stands.get_children():
		if not (n is Sprite2D) or n.texture == null or n.position.y <= p.y + 2.0 or _nodes.has(n) or not n.visible:
			continue
		var sz: Vector2 = (n.region_rect.size if n.region_enabled else n.texture.get_size()) * n.scale
		var r := Rect2(n.position + n.offset * n.scale - (sz / 2.0 if n.centered else Vector2.ZERO), sz)
		if r.intersects(box):
			_front.append([n, n.self_modulate.a])


func thin(k: float) -> void:
	for q in _front:
		if is_instance_valid(q[0]):
			q[0].self_modulate.a = float(q[1]) * k


func sound(name: String, db := 0.0, pitch := 1.0) -> void:
	var sfx = m.mgr.sfx
	sfx.play(name, db)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = pitch


## True once, at `when` or the first frame after it.
func due(what: String, when: float) -> bool:
	if t < when or _done.has(what):
		return false
	_done[what] = true
	return true


static func e(a: float, b: float, v: float) -> float:
	var k := clampf((v - a) / (b - a), 0.0, 1.0)
	return k * k * (3.0 - 2.0 * k)


## (what flies: sparks, clods' crumbs, drops: squares of the game's own dots, each thrown, falling, gone on the floor)
class Bits:
	extends Node2D
	var list: Array = []

	func throw(p: Vector2, up: float, v: Vector2, vz: float, col: Color, size: float, life := 9.0, g := 620.0) -> void:
		list.append([p, up, v, vz, col, size, life, g])

	func step(dt: float) -> void:
		for b in list:
			b[0] += b[2] * dt
			b[1] += b[3] * dt
			b[3] -= b[7] * dt
			b[6] -= dt
		list = list.filter(func(b): return b[1] > 0.0 and b[6] > 0.0)
		queue_redraw()

	func _draw() -> void:
		for b in list:
			var q: Vector2 = (b[0] - Vector2(0, b[1])).floor()
			# (as long as it is quick: a short stroke along its way, never a dot)
			var d: Vector2 = Vector2(b[2].x, b[2].y - b[3]) * 0.016
			draw_line(q, q - d, b[4], b[5])


func bits() -> Bits:
	if _bits == null:
		_bits = Bits.new()
		_bits.z_index = 52
		look.stands.add_child(_bits)
		_nodes.append(_bits)
	return _bits


# ---- how it goes ----

func _hide(on: bool) -> void:
	for o in them():
		if o == null or not is_instance_valid(o):
			continue
		if on:
			o.waits = true
			o.set_meta("cine_unseen", true)
			o.visible = false
		else:
			o.waits = false
			if o.has_meta("cine_unseen"):
				o.remove_meta("cine_unseen")
			o.visible = true


func _process(dt: float) -> void:
	if m == null or not is_instance_valid(m) or m.dead or them().any(func(o): return o == null or not is_instance_valid(o) or o.dead):
		_end()
		return
	if _bits != null:
		_bits.step(dt)
	if not began:
		_hide(true)
		var d: float = hero.world.distance_to(m.world)
		if side == "" and d < AHEAD:
			side = pick_side()
			for a in files():
				want(a)
		if side == "" or not _in():
			return
		waiting(dt)
		if hero.alive and not hero.scene_on and side != "" and ready_now(d):
			begin()
		return
	if c == null or not is_instance_valid(c) or c._out:
		_end()
		return
	t = c.t
	play(dt)


func ready_now(d: float) -> bool:
	return (d <= meet or (d <= meet + 4.0 and m._not_yet_t > 0.0)) and m.mgr.sees(m.world, hero.world)


func begin() -> float:
	began = true
	had[Cine.kind_of(m)] = int(had.get(Cine.kind_of(m), 0)) + 1
	began_now()
	for o in them():
		o.wake_up()
	var long: float = Cine.begin(m, hero, main)
	c = m.cine
	if c != null:
		for o in them():
			if o != m:
				c.other = o
				o.cine = c
	return long


## Over, or cut short: he is there himself, in his fight's first stance, and nothing of it is left.
func _end() -> void:
	if m != null and is_instance_valid(m):
		let_go()
		_hide(false)
		for o in them():
			if o != null and is_instance_valid(o) and not o.dead:
				if began:
					o.face = (hero.world - o.world).normalized() if hero.world.distance_to(o.world) > 0.01 else o.face
				o._set_list("idle", true)
				o._place()
				o._show()
		if m.has_meta("arrival"):
			m.remove_meta("arrival")
	_clean()
	set_process(false)
	queue_free()


func _clean() -> void:
	for g in _glows:
		if is_instance_valid(g[0]):
			g[0].modulate = g[1]
	_glows = []
	thin(1.0)
	_front = []
	for n in _nodes:
		if is_instance_valid(n):
			n.queue_free()
	_nodes = []
	acts = {}


func _exit_tree() -> void:
	_clean()


## (boss_cine.gd `walk`) Where the hero goes, on the way to the scene's mark: round him and round what stands about, never through.
static func walk_to(cine) -> Vector2:
	var s = of(cine.m)
	return s._next(cine.hero.world) if s != null else cine.hero.world


func _next(from: Vector2) -> Vector2:
	if _path.is_empty():
		_path = way_to(from, mark)
	while _path.size() > 1 and from.distance_to(_path[0]) < 0.45:
		_path.pop_front()
	return _path[0]


## The way over the floor, two steps to a tile, its corners only.
func way_to(from: Vector2, to: Vector2) -> Array:
	var o := (from.min(to) - Vector2(5, 5)).floor()
	var n := Vector2i(((from.max(to) + Vector2(5, 5)).ceil() - o) * 2.0)
	var g := AStarGrid2D.new()
	g.region = Rect2i(Vector2i.ZERO, n)
	g.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
	g.update()
	var a := Vector2i(((from - o) * 2.0).round())
	var b := Vector2i(((to - o) * 2.0).round())
	for x in n.x:
		for y in n.y:
			var c := Vector2i(x, y)
			if c != a and c != b and not _walks(o + Vector2(c) / 2.0):
				g.set_point_solid(c)
	var out: Array = []
	for c in g.get_id_path(a, b, true):
		out.append(o + Vector2(c) / 2.0)
	if out.is_empty():
		return [to]
	out[-1] = to
	# (straight from corner to corner)
	var kept: Array = []
	var at_i := 0
	var here := from
	while at_i < out.size() - 1:
		var k := out.size() - 1
		while k > at_i + 1 and not _straight(here, out[k]):
			k -= 1
		at_i = k
		here = out[k]
		kept.append(here)
	return kept if not kept.is_empty() else [to]


func _walks(w: Vector2) -> bool:
	return main.map.walkable(floori(w.x), floori(w.y)) and m.mgr.clear(w.x, w.y, 0.42) and them().all(func(q): return q.world.distance_to(w) > 1.25)


func _straight(a: Vector2, b: Vector2) -> bool:
	var L := a.distance_to(b)
	var d := 0.25
	while d < L:
		if not _walks(a.lerp(b, d / L)):
			return false
		d += 0.25
	return true


## The nearest place to `w` a body may stand; INF for none within `far`.
func stand_near(w: Vector2, far := 1.0) -> Vector2:
	var r := 0.0
	while r <= far:
		for k in (1 if r == 0.0 else 12):
			var p := w + Vector2.from_angle(TAU * k / 12.0) * r
			if main.map.walkable(floori(p.x), floori(p.y)) and m.mgr.clear(p.x, p.y, 0.42):
				return p
		r += 0.25
	return Vector2.INF


## How far the floor runs open from a place, the ways nearest the eye: what is close to its near edge is behind the wood.
func open_before(w: Vector2) -> float:
	var out := 99.0
	for d in [Vector2(1, 1), Vector2(1, 0), Vector2(0, 1), Vector2(1, 0.5), Vector2(0.5, 1)]:
		var n := 0.0
		while n < 9.0 and main.map.walkable(floori(w.x + d.x * n), floori(w.y + d.y * n)):
			n += 0.5
		out = minf(out, n * (d.x + d.y))
	return out
