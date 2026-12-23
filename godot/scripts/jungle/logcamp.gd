## THE LOGGING CAMP'S PEOPLE ON A PLAIN PIECE OF ITS GROUND, a test floor (jungle.gd JUNGLE_CAMP, off: `--camp=1 --place=logcamp`; the floor itself is made
## elsewhere and asks nothing of this file but `War` below the line). Its pictures: assets/logcamp/ (tools/camp_ground.ts); its people: camp_*.gd.
## THE RULE OF THE WAR, all of it: loggers and forest go for each other as long as each has the other; whom he strikes, and those of its side near it, want
## HIM for a while; so does one he stands before as it goes for its foe. Nobody left on the other side: they want him.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Folk := preload("res://scripts/jungle/folk.gd")
const Ink := preload("res://scripts/jungle/herd_ink.gd")
const Foe := preload("res://scripts/jungle/camp_foe.gd")
const DIR := "res://assets/logcamp/"
const KINDS := {"camp_logger": "camp_logger.gd", "camp_hookman": "camp_hookman.gd", "camp_hound": "camp_hound.gd", "camp_vine": "camp_vine.gd", "camp_hornet": "camp_hornet.gd", "camp_felled": "camp_felled.gd"}
## (how far one looks for a foe, tiles; how long the struck one wants him, its mates, one he stands before)
const SIGHT := 11.0
const WANTS := 7.0
const MATES := 4.0
const CROSSED := 2.6
## At most so many stand at him at once; who comes after them goes for the other side, or waits so far off, moving.
const ROUND_HIM := 4
const CLOSE := 4.6
const WAITS := 3.6
const WAIT_PACE := 1.6
const FAR_OFF := Vector2(300, 300)

var hero = null
var monsters = null
var sfx = null
var map = null
var main = null
var stands: Node2D = null
var t2 := 0.0
var on := 0
var _climb := {}
## (for the checks: who struck whom, how often)
var blows := {"hero": 0, "wood": 0, "men": 0}
## (true while the blow that falls is one of their own on each other, not his)
var own_blow := false
var _wants := {}
var _ring: Array = []
var _foes := {}
var _held := {}
var _turns: Array = []
var _flung: Array = []
var _bits: Array = []
var _bits_n: Node2D
var _crawlers: Array = []
var P := {}
var tree := {}
var _tree_n: Node2D
var _shade_n: Node2D
static var _tex := {}


static func picture(name: String) -> Texture2D:
	if not _tex.has(name):
		var b := FileAccess.get_file_as_bytes(DIR + name + ".bin")
		var w := b.decode_u32(0)
		var h := b.decode_u32(4)
		_tex[name] = ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_L8, b.slice(8).decompress(w * h, FileAccess.COMPRESSION_DEFLATE)))
	return _tex[name]


func _own(name: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = Folk.LOOK
	m.set_shader_parameter("inks", load(DIR + name + "_inks.png"))
	return m


func _exit_tree() -> void:
	_tex.clear()
	Ink.drop_all()


func lay(ground: Node2D, place: Node2D) -> void:
	P = JSON.parse_string(FileAccess.get_file_as_string(DIR + "camp.json"))
	# (their own colours, as painted: the herd's hours colour nothing here)
	Ink.set_light(3.0)
	var g := Node2D.new()
	g.material = _own("ground")
	g.draw.connect(func(): g.draw_texture(picture("ground"), Iso.to_screen(map.w * 0.5, map.h * 0.5) - Vector2(P["ground"][0], P["ground"][1]) * 0.5))
	ground.add_child(g)
	_shade_n = Node2D.new()
	_shade_n.draw.connect(_draw_shade)
	ground.add_child(_shade_n)
	_tree_n = Node2D.new()
	_tree_n.material = _own("tree")
	_tree_n.draw.connect(_draw_tree)
	stands.add_child(_tree_n)
	_bits_n = Node2D.new()
	_bits_n.draw.connect(_draw_bits)
	place.add_child(_bits_n)
	set_process(true)


func people() -> void:
	monsters.carried = self
	var i := 0
	for m in monsters.list:
		dress(m, i)
		i += 1


## One of the camp's people, whatever floor it is on: its own rules and pictures.
func dress(m, i: int) -> void:
	if not KINDS.has(m.kind):
		return
	var F = load("res://scripts/jungle/" + KINDS[m.kind]).new()
	F.S = self
	F.n = m.id
	F.idx = i
	m.set_meta("b", 0)
	m.h2 = F
	F.begin(m)


# ------------------------------------------------------------------------------------------------ WAR

static func side_of(m) -> String:
	return "men" if m.kind in ["camp_logger", "camp_hookman", "camp_hound"] else "wood"


func laid(w: Vector2) -> Vector2:
	return w


## (monsters.gd _process) One takes its step, and he it goes for is him or one of the others.
func step(m, dt: float) -> void:
	if m.state == "sleep" and not m.dead and KINDS.has(m.kind):
		# (it knows of nobody further off than its own kind notices: a bush only of who nearly treads on it)
		var near: float = m.h2.notice()
		for o in monsters.list:
			if is_instance_valid(o) and not o.dead and o.state != "sleep" and KINDS.has(o.kind) and side_of(o) != side_of(m) and o.world.distance_to(m.world) < near:
				m.wake_up()
				break
		if m.state == "sleep" and hero.world.distance_to(m.world) > near:
			hero.world += FAR_OFF
			m.step(dt, hero)
			hero.world -= FAR_OFF
			return
	m.step(dt, aim(m))


func wants_him(m) -> bool:
	return float(_wants.get(m, 0.0)) > t2


func aim(m):
	if m.dead or m.state == "sleep":
		return hero
	var f = _foes.get(m)
	# (a blow once begun is finished on whom it was begun)
	if m.h2 != null and m.h2.act != "" and m.has_meta("at_him"):
		if m.get_meta("at_him"):
			return hero
		if f != null and is_instance_valid(f.m):
			return f
	var got = null
	if not wants_him(m):
		if f != null and is_instance_valid(f.m) and not f.m.dead and f.m.world.distance_to(m.world) < SIGHT and t2 < f.until:
			got = f
		else:
			got = _nearest(m, SIGHT)
			if got != null:
				got.until = t2 + 3.0
				_foes[m] = got
			else:
				_foes.erase(m)
		# (he stands between them)
		if got != null and hero.alive:
			var d0: float = hero.world.distance_to(m.world)
			if d0 < 2.3 and d0 < got.world.distance_to(m.world) and Geometry2D.get_closest_point_to_segment(hero.world, m.world, got.world).distance_to(hero.world) < 0.6:
				_wants[m] = t2 + CROSSED
				got = null
	# (a fifth has no room there: it turns on the nearest of the other side, however he has angered it; if there is none, it waits its turn)
	m.set_meta("waits", false)
	if got == null and not _room(m):
		got = _nearest(m, SIGHT)
		if got == null:
			m.set_meta("waits", true)
		else:
			got.until = t2 + 2.0
			_foes[m] = got
			_wants.erase(m)
	elif got != null:
		_ring.erase(m)
	m.set_meta("at_him", got == null)
	return hero if got == null else got


func _nearest(m, best: float):
	var got = null
	for o in monsters.list:
		if not is_instance_valid(o) or o.dead or o.state == "sleep" or not KINDS.has(o.kind) or side_of(o) == side_of(m):
			continue
		# (those already well beset count as further off, so that they pair off and do not heap)
		var d: float = o.world.distance_to(m.world) + 1.3 * _on(o, m)
		if d < best:
			best = d
			got = o
	return null if got == null else Foe.new(self, got)


## Whether there is a place at him for `m`: one that has it keeps it till it goes for another, dies or is left behind; the nearer of two comes first.
func _room(m) -> bool:
	_ring = _ring.filter(func(q): return is_instance_valid(q) and not q.dead and q.world.distance_to(hero.world) < _close(q) + 1.0)
	if _ring.has(m) or m.world.distance_to(hero.world) > _close(m):
		return true
	if _ring.size() < ROUND_HIM:
		_ring.append(m)
		return true
	return false


## (the great one rolls in from far: its place is kept from there)
func _close(m) -> float:
	return 7.5 if m.kind == "camp_felled" else CLOSE


## Waiting: round him, a step and a half off from those at him, each its own way about.
func wait_way(m) -> Vector2:
	var v: Vector2 = m.world - hero.world
	var d := maxf(v.length(), 0.01)
	return (v.orthogonal() / d * (1.0 if m.id % 2 == 0 else -1.0) + v / d * clampf((WAITS - d) * 1.6, -1.0, 1.6)).normalized()


## The way for the great one: to the far side of him from the eye (up the picture), round him and never over him, so that it hides nobody.
const BEHIND_HIM := Vector2(-0.7071, -0.7071)
func far_side(m) -> Vector2:
	var goal: Vector2 = hero.world + BEHIND_HIM * 2.5
	var to: Vector2 = goal - m.world
	var v: Vector2 = m.world - hero.world
	if v.length() < 3.4 and Geometry2D.get_closest_point_to_segment(hero.world, m.world, goal).distance_to(hero.world) < 1.9:
		var a := v.orthogonal().normalized()
		return (a * (1.0 if a.dot(to) >= 0.0 else -1.0) + v.normalized() * clampf(2.7 - v.length(), -0.5, 1.0)).normalized()
	return to


func _on(o, but) -> int:
	var n := 0
	for m in _foes:
		if m != but and is_instance_valid(m) and not m.dead and _foes[m].m == o:
			n += 1
	return n


## He struck `m`: it wants him, and its own near it.
func struck(m) -> void:
	if own_blow:
		return
	_wants[m] = t2 + WANTS
	for o in monsters.list:
		if is_instance_valid(o) and not o.dead and KINDS.has(o.kind) and side_of(o) == side_of(m) and o.world.distance_to(m.world) < 4.5:
			_wants[o] = maxf(float(_wants.get(o, 0.0)), t2 + MATES)


## A blow of `src` on `m`, one of theirs on another.
func between(src, m, dmg: float) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	if src != null:
		blows[side_of(m)] += 1
		# (among themselves the great one counts for less, or the forest would win every time)
		if src.kind == "camp_felled":
			dmg *= 0.5
	own_blow = true
	m.damage(maxf(1.0, roundf(dmg)))
	own_blow = false


## Everyone `m` is at war with now, and him, for whom `where` (a place -> true) holds: struck once each. How many.
func sweep(m, where: Callable, dmg: float, knock := 0.6) -> int:
	var n := 0
	if hero.alive and where.call(hero.world):
		m.harm_hero(hero, dmg)
		hero.knock((hero.world - m.world).normalized(), knock)
		hero.kick(4.0)
		blows["hero"] += 1
		n += 1
	for o in monsters.list.duplicate():
		if is_instance_valid(o) and o != m and not o.dead and o.state != "sleep" and KINDS.has(o.kind) and side_of(o) != side_of(m) and where.call(o.world):
			between(m, o, dmg)
			shove(o, (o.world - m.world).normalized() * knock)
			n += 1
	return n


func shove(m, by: Vector2) -> void:
	if is_instance_valid(m) and not m.dead and m.kind != "camp_felled":
		flung(m, by, 0.16)


## Held by something (a dog's teeth, a creeper) for `secs`: it goes at a third of its pace.
func hold(m, secs: float) -> void:
	_held[m] = t2 + secs


func pace_of(m) -> float:
	return 0.35 if float(_held.get(m, 0.0)) > t2 else 1.0


# --- what folk.gd's kinds ask of a floor ---

func turn(m, secs: float, most := 2) -> bool:
	if not m.get_meta("at_him", true):
		return true
	_turns = _turns.filter(func(q): return q[1] > t2 and is_instance_valid(q[0]) and not q[0].dead)
	if _turns.size() >= most:
		return false
	for q in _turns:
		if absf(q[1] - t2 - secs) < 0.3:
			return false
	_turns.append([m, t2 + secs])
	return true


func flung(m, by: Vector2, secs: float) -> void:
	_flung.append([m, by, secs, 0.0])


func landed(w: Vector2, n := 6) -> void:
	burst(w, n, [Color("#8e5636"), Color("#d8a262"), Color("#6b3d30")], 60.0, 90.0)


func burst(w: Vector2, n: int, c: Array, wide: float, up: float, way := Vector2.ZERO) -> void:
	var p := Iso.to_screen(w.x, w.y)
	var s := Iso.to_screen(way.x, way.y).normalized() if way != Vector2.ZERO else Vector2.ZERO
	for i in n:
		_bits.append({"p": p + Vector2(randf_range(-8, 8), randf_range(-4, 4)), "z": 1.0, "v": s * randf_range(20, 150) + Vector2(randf_range(-wide, wide), randf_range(-wide, wide) * 0.4), "up": randf_range(0.3, 1.0) * up, "c": c[i % c.size()], "s": 2 + i % 3, "t": 0.0})


func leaves(w: Vector2, n: int) -> void:
	burst(w, n, [Color("#28784a"), Color("#5ca042"), Color("#a8c848"), Color("#175058")], 80.0, 160.0)


func crawler(w: Vector2, side: int) -> void:
	var c := Node2D.new()
	c.material = Ink.mat("folk_vine|0", Folk.LOOK)
	stands.add_child(c)
	var q := {"n": c, "w": w, "s": side, "t": 0.0, "f": -1}
	c.draw.connect(func():
		var s: Array = Folk.info("vine")["clips"]["creeper"]["p"][maxi(0, q["f"])][q["s"]]
		c.draw_texture_rect_region(Ink.sheet("folk_vine"), Rect2(s[5], s[6], s[3], s[4]), Rect2(s[1], s[2], s[3], s[4])))
	_crawlers.append(q)


# ------------------------------------------------------------------------------------------------ THE TREE
## IT COMES DOWN across them all: `foot` its foot; it falls to the right of the screen. The sign is its shade: first a thin line of dark along where it will lie, then
## all of it; wood cracks; then it is there. Whoever lies under it is dead, of either side; he loses three tenths of his life and is thrown clear.
const SIGN := 2.0
const FALLS := 0.72
const HALF := 1.25

func fell(foot: Vector2) -> void:
	tree = {"w": foot, "t": 0.0, "f": 0, "down": false, "cr": 0}
	_tree_n.position = Iso.to_screen(foot.x, foot.y)
	_tree_n.queue_redraw()
	sfx.play("break_wood", -2.0)


func along() -> Vector2:
	return Iso.to_world(Vector2(1, 0)).normalized()


func under(w: Vector2, more := 0.0) -> bool:
	if tree.is_empty() or tree["down"]:
		return false
	var v: Vector2 = w - tree["w"]
	var a := along()
	var f := v.dot(a)
	return f > 0.6 and f < float(P["long"]) / 45.255 + 1.6 and absf(v.dot(a.orthogonal())) < HALF + more + (0.9 if f > 13.0 else 0.0)


## Which way out from under it is shorter.
func out_of(w: Vector2) -> Vector2:
	var o := along().orthogonal()
	return o if (w - (tree["w"] as Vector2)).dot(o) >= 0.0 else -o


func _step_tree(dt: float) -> void:
	if tree.is_empty():
		return
	tree["t"] += dt
	var t: float = tree["t"]
	_shade_n.queue_redraw()
	if tree["cr"] < 3 and t > [0.5, 1.0, 1.5][tree["cr"]]:
		tree["cr"] += 1
		sfx.play("break_wood", -3.0 + tree["cr"])
		burst(tree["w"], 14, [Color("#e0964c"), Color("#f8c470"), Color("#ffe6a0")], 70, 150)
	var k := clampf((t - SIGN) / FALLS, 0.0, 1.0)
	# (slow off the stump, then all its weight at once)
	var f := 1 if t > 1.0 and k <= 0.0 else 0
	if k > 0.0:
		f = 1 + int(7.99 * k * k * (0.45 + 0.55 * k))
	if t > SIGN and t - dt <= SIGN:
		sfx.play("gust", 0.0)
	if tree["down"]:
		f = 7 if t - SIGN - FALLS < 0.09 else 8
	if f != tree["f"]:
		tree["f"] = f
		_tree_n.queue_redraw()
	if k >= 1.0 and not tree["down"]:
		var hit: Array = []
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and under(m.world):
				hit.append(m)
		var him: bool = hero.alive and under(hero.world)
		var out := out_of(hero.world)
		tree["down"] = true
		tree["hit"] = hit.size()
		for m in hit:
			tree[side_of(m)] = int(tree.get(side_of(m), 0)) + 1
			between(null, m, m.life + 1.0)
		if him:
			hero.hurt(hero.max_life * 0.3, true)
			hero.knock(out, 2.0)
			tree["him"] = true
		hero.kick(9.0)
		sfx.play("slam", 2.0)
		sfx.play("slab_quake", -1.0)
		sfx.play("break_wood", 1.0)
		var a := along()
		for i in 16:
			var w: Vector2 = tree["w"] + a * (1.0 + i * 1.08)
			for o in [-1.0, 1.0]:
				burst(w + a.orthogonal() * o * 1.0, 5, [Color("#8e5636"), Color("#d8a262"), Color("#4a2a2e")], 40, 130, a.orthogonal() * o)
		for i in 5:
			leaves(tree["w"] + a * (13.0 + i), 16)
	# (it lies, and is taken away again: this is only a test floor)
	_tree_n.modulate.a = clampf((SIGN + FALLS + 9.0 - t) / 1.5, 0.0, 1.0) if tree["down"] else 1.0
	if t > SIGN + FALLS + 9.0:
		tree = {}
		_tree_n.queue_redraw()
		_shade_n.queue_redraw()


func _draw_tree() -> void:
	if tree.is_empty():
		return
	var c: Array = P["tree"][tree["f"]]
	_tree_n.draw_texture_rect_region(picture("tree"), Rect2(c[4], c[5], c[2], c[3]), Rect2(c[0], c[1], c[2], c[3]))


func _draw_shade() -> void:
	if tree.is_empty():
		return
	var t: float = tree["t"]
	var k := clampf(t / SIGN, 0.0, 1.0)
	var p := Iso.to_screen(tree["w"].x, tree["w"].y)
	var L: float = P["long"]
	var a := (0.24 + 0.4 * k) * (clampf((SIGN + FALLS + 9.0 - t) / 1.5, 0.0, 1.0))
	# (in steps of the picture's dots: longer and broader as it comes nearer)
	var to := L * (0.35 + 0.65 * minf(1.0, k * 1.5)) + 40.0
	var w := lerpf(16.0, 40.0, k)
	var x := 10.0
	while x < to:
		# (a ragged edge, not a toothed one: slow waves, no two alike)
		var r := w * (1.0 - 0.28 * x / L) + 2.6 * sin(x * 0.047) + 2.0 * sin(x * 0.021 + 2.0) + 1.4 * sin(x * 0.113)
		if x > L * 0.66:
			r += (20.0 + 9.0 * sin(x * 0.041 + 1.0) + 6.0 * sin(x * 0.097)) * k * smoothstep(L * 0.66, L * 0.76, x)
		r *= minf(1.0, (to - x) / 40.0 + 0.25)
		var e := roundf(r / 2.0) * 2.0
		_shade_n.draw_rect(Rect2((p + Vector2(x, -e)).round(), Vector2(4, e * 2.0)), Color(0.07, 0.05, 0.2, a))
		x += 4.0


## (who stands in its shade is dark himself)
func dark_at(w: Vector2) -> float:
	if tree.is_empty() or tree["down"] or not under(w):
		return 0.0
	return 0.42 * clampf(float(tree["t"]) / SIGN, 0.0, 1.0)


# ------------------------------------------------------------------------------------------------ EVERY FRAME

func _process(dt: float) -> void:
	if hero == null or not is_instance_valid(hero) or monsters == null:
		return
	t2 += dt
	for d in [_wants, _foes, _held]:
		for m in d.keys():
			if not is_instance_valid(m):
				d.erase(m)
	_step_tree(dt)
	for q in _flung:
		var m = q[0]
		if not is_instance_valid(m):
			q[3] = 9.0
			continue
		q[3] += dt
		m.world = map.slide(m.world, 0.05, (q[1] as Vector2) * dt / float(q[2]))
		m.position = Iso.to_screen(m.world.x, m.world.y)
	_flung = _flung.filter(func(q): return q[3] < q[2])
	_apart(dt)
	for b in _bits:
		b["t"] += dt
		b["p"] += b["v"] * dt
		b["up"] -= 640.0 * dt
		b["z"] = maxf(0.0, b["z"] + b["up"] * dt)
		if b["z"] <= 0.0:
			b["v"] *= 0.8
	_bits = _bits.filter(func(b): return b["t"] < 0.75)
	_bits_n.queue_redraw()
	for q in _crawlers:
		q["t"] += dt
		var s := Iso.to_world(Vector2.from_angle(q["s"] * PI / 4.0) * Vector2(1, 0.5)).normalized()
		q["w"] += s * dt * 0.9
		q["n"].position = Iso.to_screen(q["w"].x, q["w"].y)
		q["n"].modulate.a = clampf(5.0 - q["t"], 0.0, 1.0)
		var f := int(q["t"] * 9.0) % 6
		if f != q["f"]:
			q["f"] = f
			q["n"].queue_redraw()
		if q["t"] > 5.0:
			q["n"].queue_free()
	_crawlers = _crawlers.filter(func(q): return q["t"] <= 5.0)


## No two of them in one place: the living give way to each other, the great one to nobody.
func _apart(dt: float) -> void:
	var L: Array = []
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and KINDS.has(m.kind) and m.state != "sleep":
			L.append(m)
	for i in L.size():
		for j in range(i + 1, L.size()):
			var a = L[i]
			var b = L[j]
			var v: Vector2 = b.world - a.world
			var need: float = _wide(a) + _wide(b)
			var d := v.length()
			if d >= need or (a.h2.act == "hold" and b.h2.act == "hold"):
				continue
			var o := v / d if d > 0.01 else Vector2.RIGHT.rotated(i * 1.7 + j)
			var by := minf((need - d) * 0.5, 2.6 * dt)
			if a.kind != "camp_felled":
				a.world = map.slide(a.world, 0.25, -o * by * (2.0 if b.kind == "camp_felled" else 1.0))
			if b.kind != "camp_felled":
				b.world = map.slide(b.world, 0.25, o * by * (2.0 if a.kind == "camp_felled" else 1.0))


## (nobody stands inside a trunk: he is shouldered out of it)
func shoulder(m, dt: float) -> void:
	var v: Vector2 = hero.world - m.world
	if hero.alive and v.length() < 1.3 and v != Vector2.ZERO:
		hero.world = map.slide(hero.world, 0.3, v.normalized() * minf(1.3 - v.length(), 5.0 * dt))


func _wide(m) -> float:
	return {"camp_felled": 1.15, "camp_hookman": 0.5, "camp_hornet": 0.25}.get(m.kind, 0.4)


func _draw_bits() -> void:
	for b in _bits:
		var s: float = b["s"]
		var p: Vector2 = (b["p"] - Vector2(0, b["z"]) - Vector2(s, s) * 0.5).round()
		_bits_n.draw_rect(Rect2(p, Vector2(s, s)), b["c"])
		_bits_n.draw_rect(Rect2(p, Vector2(s, 1)), (b["c"] as Color).lightened(0.25))
