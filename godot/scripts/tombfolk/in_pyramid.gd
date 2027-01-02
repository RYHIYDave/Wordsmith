## THE FIVE IN THEIR FLOOR (pyramid_floor.gd hands this its packs): the rows of seated kings, one of whom is no statue; the breaches they leave in the
## painted walls; the swarms; the pillar with the loose drum; and what those who hang on him do to his pace. Made only with the desert's own
## folk on (dunefolk/folk.gd ON).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const HideClip := preload("res://scripts/hide_clip.gd")
const Marks := preload("res://scripts/tombfolk/tomb_marks.gd")
const Sheets := preload("res://scripts/tombfolk/sheets.gd")
const Tomb := preload("res://scripts/tombfolk/tomb.gd")
const Mummy := preload("res://scripts/tombfolk/mummy.gd")
const Mind := preload("res://scripts/tombfolk/swarm_mind.gd")
const TILE := 39.191835884530846
## (how deep his seat is shut to all; how far his waking carries him)
const DEEP := 3
const WAKES := 132.0
const CARRY := 62.0 / 39.191835884530846
const COMES := 1.2
var F
var minds: Array = []
var pillars: Array = []
var row := {}
var pillar := {}
var fallen
var bound
var _slowed := false
var _tick := 0


func _init(on) -> void:
	F = on
	fallen = preload("res://scripts/tombfolk/fallen.gd").new(on)
	bound = preload("res://scripts/tombfolk/bound.gd").new(on)
	for q in F.land["stumps"]:
		pillars.append([Vector2(q[0], q[1]), 0.62])
	for q in F._mirrors:
		pillars.append([q["at"], 0.4])
	_kings()
	for id in F._packs:
		var P: Dictionary = F._packs[id]
		var L: Array = P["all"].filter(func(m): return m.kind == "tomb_scarab")
		for i in range(0, L.size(), 6):
			swarm(L.slice(i, i + 6), P["how"] in ["under", "wall", "rank"])


func swarm(L: Array, under := false) -> void:
	var c := Vector2.ZERO
	for m in L:
		c += m.world / L.size()
	minds.append(Mind.new(F.monsters, L, _room(c, 0.6), pillars, under))


# --- the rows of kings ---

## THREE OF THEM TO A ROW, OR FIVE, where the floor's own data has their places (`statues`). In one row the last that he comes by is the guardian; it is the hall before the gold
## door, and where that has none, the row he comes nearest by.
func _kings() -> void:
	var G = null
	for id in F._packs:
		if F._packs[id]["how"] == "guard":
			G = F._packs[id]
	var R: Array = F.land["statues"]
	var best := 0
	var least := 1e9
	for i in R.size():
		var d: float = _by_way(_mid(R[i]))[0] - (100.0 if R[i]["name"] == "hall3" else 0.0)
		if d < least:
			least = d
			best = i
	for i in R.size():
		var q: Dictionary = R[i]
		var seats: Array = q["seats"].map(func(a): return _seat(q, a))
		# (as he comes: the first he passes first)
		if _by_way(seats[0])[1] > _by_way(seats[-1])[1]:
			seats.reverse()
		var side := 2 if q["wall"] == "y" else 0
		var who: Array = [["brother3", "brother1", "guardian"], ["brother1", "brother3", "brother2"], ["brother3", "brother2", "brother3"]][0 if i == best else 1 + i % 2]
		if seats.size() == 5:
			who = ["brother3", "brother1", "brother2" if i != best else "guardian", "brother3", "brother2"]
		for n in seats.size():
			_shut(seats[n], q, DEEP, 1)
			if who[n] == "guardian" and G != null and not G["all"].is_empty():
				row = {"P": G, "m": G["all"][0], "at": seats[n], "q": q, "out": Vector2(0, 1) if side == 2 else Vector2(1, 0), "side": side, "least": 1e9, "throne": null}
				_seat_him()
			elif who[n] != "guardian":
				Marks.put(F.stands, who[n], side, 0, seats[n])
	if not row.is_empty():
		_pillar()
	# (nobody waits where a king sits)
	for m in F.monsters.list:
		if is_instance_valid(m) and not (not row.is_empty() and m == row["m"]) and not F.monsters.clear(m.world.x, m.world.y, minf(m.r, 0.42)):
			m.world = _room(m.world, minf(m.r, 0.42))


## The nearest place to `p` that a body `r` wide may stand, the kings in their seats.
func _room(p: Vector2, r: float) -> Vector2:
	for i in 140:
		var q := p + Vector2.from_angle(i * 2.4) * 0.09 * i
		if F.monsters.clear(q.x, q.y, r):
			return q
	return p


func _seat(q: Dictionary, along: float) -> Vector2:
	return Vector2(along, float(q["at"]) + float(q.get("off", 1.4))) if q["wall"] == "y" else Vector2(float(q["at"]) + float(q.get("off", 1.4)), along)


func _mid(q: Dictionary) -> Vector2:
	return _seat(q, q["seats"][q["seats"].size() / 2])


## [how near his way comes to `p`, how far along it that is]
func _by_way(p: Vector2) -> Array:
	var W: Array = F.land["way"]
	var out := [1e9, 0.0]
	var s := 0.0
	for i in W.size() - 1:
		var a := Vector2(W[i][0], W[i][1])
		var b := Vector2(W[i + 1][0], W[i + 1][1])
		var c := Geometry2D.get_closest_point_to_segment(p, a, b)
		if c.distance_to(p) < out[0] - 0.01:
			out = [c.distance_to(p), s + a.distance_to(c)]
		s += a.distance_to(b)
	return out


func _shut(at: Vector2, q: Dictionary, deep: int, v: int) -> void:
	for d in DEEP:
		var along: float = at.x if q["wall"] == "y" else at.y
		for a in range(floori(along - 1.05), floori(along + 1.05) + 1):
			var x: int = a if q["wall"] == "y" else int(q["at"]) + d
			var y: int = int(q["at"]) + d if q["wall"] == "y" else a
			F.map.shut[y * F.map.w + x] = v if d < deep else 0


func _seat_him() -> void:
	var m = row["m"]
	m.world = row["at"]
	m.face = row["out"]
	m.held_in = true
	m.h2.a1["sit"] = true
	m.h2.a1["wake"] = -1.0
	m.h2.a1["down"] = -1.0
	m.h2.a1["fell"] = false
	m.h2.a1["half"] = false
	m.h2.act = null
	m.state = "sleep"
	m.life = m.max_life
	row["least"] = 1e9
	row.erase("from")
	row["P"]["at"] = row["at"]
	row["P"]["out"] = false
	row["P"].erase("coming")
	if row["throne"] != null and is_instance_valid(row["throne"]):
		row["throne"].queue_free()
	row["throne"] = null
	_shut(row["at"], row["q"], DEEP, 1)


## THE PILLAR WITH THE LOOSE DRUM: the stump of the floor's nearest his row, ours put in its place.
func _pillar() -> void:
	var at := Vector2.INF
	for q in F.land["stumps"]:
		var p := Vector2(q[0], q[1])
		if p.distance_to(row["at"]) < 11.0 and (at == Vector2.INF or p.distance_to(row["at"]) < at.distance_to(row["at"])):
			at = p
	if at == Vector2.INF:
		at = _bare_place()
		if at == Vector2.INF:
			return
		F.map.shut[int(at.y) * F.map.w + int(at.x)] = 1
		pillars.append([at, 0.62])
	for s in F.stands.get_children():
		if s is Sprite2D and s.material == F._ground_mat and absf(s.position.y - (at.x + at.y) * Iso.HH) < 12.0 and (s.position + s.offset + s.region_rect.size / 2.0).distance_to(Iso.to_screen(at.x, at.y)) < 70.0:
			s.visible = false
	var S := Marks.put(F.stands, "pillar", 0, 0, at)
	pillar = {"at": at, "taken": false, "node": S, "show": func(f: int): Marks.show(S, "pillar", 0, f, at)}
	row["m"].h2.a1["pillar"] = pillar


## (no stump of the floor's by his row: a place on the bare floor before it, off the hero's way, clear of mirrors, traps and what stands)
func _bare_place() -> Vector2:
	var best := Vector2.INF
	var c: Vector2 = row["at"] + row["out"] * 5.5
	for y in range(-6, 7):
		for x in range(-6, 7):
			var p := Vector2(floorf(c.x) + x + 0.5, floorf(c.y) + y + 0.5)
			var off: Vector2 = p - row["at"]
			if off.dot(row["out"]) < 4.2 or off.length() > 8.5 or _by_way(p)[0] < 1.6 or (best != Vector2.INF and p.distance_to(c) >= best.distance_to(c)):
				continue
			if not F.monsters.clear(p.x, p.y, 1.45) or F._mirrors.any(func(q): return q["at"].distance_to(p) < 3.0):
				continue
			if F.land["plates"].any(func(q): return Rect2(q["x"], q["y"], q["w"], q["h"]).grow(1.0).has_point(p)) or F.land["blades"].any(func(q): return Vector2(q["x"], q["y"]).distance_to(p) < 4.0) or F.map.props.any(func(q): return Vector2(q["x"], q["y"]).distance_to(p) < 1.6):
				continue
			best = p
	return best


## WHETHER HE HAS GONE BY the one who is no statue: he has crossed before the seat; or has come near and is going again; or stands at his feet; or
## nobody else of the hall is left.
func passed(P: Dictionary, near: float, h: Vector2) -> bool:
	if row.is_empty():
		return near < 6.0
	row["least"] = minf(row["least"], near)
	if near < 2.4:
		return true
	if near > 17.0 or not F.monsters.sees(row["at"] + row["out"] * 2.4, h):
		return false
	# (across the row: which side of the seat he came from, and that he is over on the other)
	var o: Vector2 = row["out"]
	var side: float = (h - row["at"]).dot(Vector2(o.y, o.x))
	if not row.has("from") and absf(side) > 1.5:
		row["from"] = signf(side)
	if row.has("from") and side * float(row["from"]) < -1.2:
		return true
	return (row["least"] < 11.5 and near > row["least"] + 1.8) or (str(row["q"]["name"]) == "hall3" and F._alone(P))


## He gets up: true, it is ours to do.
func gets_up(P: Dictionary) -> bool:
	if row.is_empty() or P != row["P"]:
		return false
	var m = row["m"]
	m.h2.a1["sit"] = false
	m.h2.a1["wake"] = 0.0
	F.main.sfx.play("ledge_crumble", -3.0)
	F.hero.kick(1.5)
	return true


## Given up: a statue again, in his own seat.
func rests(P: Dictionary) -> bool:
	if row.is_empty() or P != row["P"]:
		return false
	if is_instance_valid(row["m"]) and not row["m"].dead:
		_seat_him()
		F._say("a statue again")
	return true


func _wake(dt: float) -> void:
	if row.is_empty() or not is_instance_valid(row["m"]):
		return
	var m = row["m"]
	if m.dead:
		# (what is left of him is a statue, and stays)
		m._dead_for = minf(m._dead_for, 20.0)
		return
	var f0 := float(m.h2.a1["wake"])
	if f0 < 0.0 or not m.held_in:
		return
	var f1 := f0 + dt * 30.0
	m.h2.a1["wake"] = f1
	for q in [[74.0, 1.0], [92.0, 0.7], [106.0, 0.7]]:
		if f0 < q[0] and f1 >= q[0]:
			F.hero.kick(5.0 * q[1] if F.hero.world.distance_to(m.world) < 9.0 else 1.5)
			F.main.sfx.play("slam", -2.0 if q[1] == 1.0 else -6.0)
			F.burst(m.world + row["out"] * 0.8, 10, 90.0, "#d6a765")
			if q[0] == 74.0:
				row["throne"] = Marks.put(F.stands, "throne", row["side"], 0, row["at"])
				row["throne"].position.y -= 6.0
				row["throne"].offset.y += 6.0
	if f1 >= WAKES:
		m.h2.a1["wake"] = -1.0
		_shut(row["at"], row["q"], 2, 1)
		m.world = row["at"] + row["out"] * CARRY
		m.held_in = false
		m.state = "sleep"
		F.monsters.wake(m)
		m._cd = 0.4
		F._say("the guardian up")


# --- out of the walls, up out of the floor ---

static func _h(a: int, b: int) -> float:
	return fposmod(sin(a * 127.1 + b * 311.7) * 43758.5453, 1.0)


## A PACK COMES: each mummy out of the wall by a breach of its own. Not every other man of the wall: some of them stay painted, and he who was to come
## of them comes beside his neighbour; none stands just where the painted one stood; no two breaches side by side are alike.
func begin_coming(P: Dictionary) -> void:
	P["coming"] = 0.0
	var h: Vector2 = F.hero.world
	var L: Array = P["all"].filter(func(m): return is_instance_valid(m) and not m.dead)
	var figs: Array = P["figs"].duplicate()
	var line: Array = []
	if not figs.is_empty():
		figs.sort_custom(func(a, b): return F._fig[int(a)]["along"] < F._fig[int(b)]["along"])
		var shape := randi() % 5
		for i in figs.size():
			var f: Dictionary = F._fig[int(figs[i])]
			var whole: bool = i > 0 and i % 5 == 2 + (i / 5) % 2 and absf(float(f["along"]) - float(F._fig[int(figs[i - 1])]["along"])) < 1.5
			shape = (shape + 1 + int(_h(int(figs[i]), 3) * 3.99)) % 5
			var a := float(f["along"]) + (_h(int(figs[i]), 1) - 0.5) * 0.3
			if whole:
				a = float(line[-1]["along"]) + 0.62
			line.append({"fig": -1 if whole else int(figs[i]), "f": f, "along": a, "shape": shape + (5 if _h(int(figs[i]), 2) < 0.5 else 0)})
	var foot := func(q: Dictionary) -> Vector2: return Vector2(q["f"]["at"], q["along"]) if q["f"]["x"] else Vector2(q["along"], q["f"]["at"])
	var walls := line.duplicate()
	walls.sort_custom(func(a, b): return foot.call(a).distance_squared_to(h) < foot.call(b).distance_squared_to(h))
	P["line"] = []
	var bugs := {}
	var gap: float = {"under": 0.05, "wall": 0.24, "rank": 0.05}[P["how"]]
	var n := 0
	for m in L:
		if m.kind == "tomb_scarab":
			if m.h2.mind != null and not bugs.has(m.h2.mind):
				bugs[m.h2.mind] = true
				m.h2.mind.rise()
			m.set_meta("row_hidden", false)
			m.held_in = false
			m.wake_up()
			continue
		var q := {"m": m, "at": n * gap + randf() * 0.15, "is": 0, "wall": null, "pic": null}
		if m.kind == "tomb_mummy" and not walls.is_empty():
			q["wall"] = walls.pop_front()
			q["foot"] = foot.call(q["wall"])
		P["line"].append(q)
		n += 1
	F.hero.kick(2.6 if P["how"] == "rank" else 1.0)
	F.main.sfx.play("ledge_crumble" if P["how"] == "rank" else "break_pottery", -1.0 if P["how"] == "rank" else -6.0)


## FROM TWO SIDES: a pack that goes for him calls one more, the nearest that still waits; and one that lies under the floor comes up BEHIND him, whichever
## side the first is on. No more than AWAKE at once, and none is
## called while CALLS_TILL are up already.
const AWAKE := 58
const CALLS := 25.0
const CALLS_TILL := 16
func _awake() -> int:
	Mummy._look(F.monsters)
	return Mummy._awake.size()


func both_sides(P: Dictionary) -> void:
	if P["how"] == "guard" or P.has("call") or _awake() + P["all"].size() > CALLS_TILL:
		return
	var h: Vector2 = F.hero.world
	var best = null
	for id in F._packs:
		var Q: Dictionary = F._packs[id]
		if Q == P or Q["out"] or Q.has("call") or not Q["how"] in ["stand", "under"] or Q.get("bait", false) or Q["all"].is_empty():
			continue
		var d: float = Q["at"].distance_to(h)
		if d < CALLS and (best == null or d < best["at"].distance_to(h)):
			best = Q
	if best == null:
		return
	best["call"] = 1.6
	F._say("called")
	if best["how"] == "under":
		var away: Vector2 = (h - P["at"]).normalized() if h.distance_to(P["at"]) > 0.5 else -F.hero.face
		var to := Vector2.INF
		for k in [0.0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5]:
			for far in [4.6, 3.6]:
				var p: Vector2 = h + away.rotated(k) * far
				if to == Vector2.INF and F.monsters.clear(p.x, p.y, 0.9) and F.monsters.sees(p, h):
					to = p
		if to == Vector2.INF:
			return
		best["at"] = to
		for m in best["all"]:
			if is_instance_valid(m) and not m.dead:
				m.world = _room(to + Vector2.from_angle(randf() * TAU) * randf() * 1.9, minf(m.r, 0.42))
				if m.kind == "tomb_scarab" and m.h2.mind != null:
					m.h2.mind.put(to)


## (one called: its moment has come)
func called(P: Dictionary, dt: float) -> bool:
	if not P.has("call"):
		return false
	P["call"] = float(P["call"]) - dt
	return float(P["call"]) <= 0.0


## False: all of it is out.
func come(P: Dictionary, dt: float) -> bool:
	P["coming"] = float(P["coming"]) + dt
	var on := false
	for q in P["line"]:
		var m = q["m"]
		if q["is"] == 2 or not is_instance_valid(m) or m.dead:
			# (its picture is its own: it gone, nothing stands half out of the wall)
			q["pic"] = null
			continue
		on = true
		var t: float = float(P["coming"]) - float(q["at"])
		if t < 0.0:
			continue
		if q["wall"] != null:
			_through(q, m, dt)
		else:
			_up(q, m, t)
	return on


func _through(q: Dictionary, m, dt: float) -> void:
	var W: Dictionary = q["wall"]
	var out := Vector2(1, 0) if W["f"]["x"] else Vector2(0, 1)
	if q["is"] == 0:
		q["is"] = 1
		m.world = q["foot"] + out * 22.0 / TILE
		m.face = out
		m.h2.a1["out"] = 0.0
		q["pic"] = m._sprite
		m.set_meta("row_hidden", false)
		F._say("stepped out")
	var f0 := float(m.h2.a1["out"])
	var f1 := f0 + dt * 30.0 * COMES
	m.h2.a1["out"] = f1
	if f0 < 18.0 and f1 >= 18.0:
		# (of some only the white of the plaster is left where they were painted; the others are broken through, their heads still on the wall)
		if int(W["fig"]) >= 0 and _h(int(W["fig"]), 7) < 0.4:
			F._dress(int(W["fig"]), "gone")
		var S := Marks.put(F._people.get_parent(), "hole", 0 if W["f"]["x"] else 2, int(W["shape"]), m.world, true)
		S.get_parent().move_child(S, F._people.get_index() + 1)
		F.burst(q["foot"] + out * 0.25, 9, 80.0, "#fff3d6", 50.0)
		F.main.sfx.play("f1_stone", -5.0)
	if f1 >= 34.0:
		# (from here on he can be struck: tick has the rest of it, mummy.gd)
		q["is"] = 2
		m.held_in = false
		m.wake_up()


func _up(q: Dictionary, m, t: float) -> void:
	if q["is"] == 0:
		q["is"] = 1
		# (never on top of him)
		var off: Vector2 = m.world - F.hero.world
		if off.length() < 1.6:
			m.world = _room(F.hero.world + (off.normalized() if off.length() > 0.05 else Vector2.RIGHT.rotated(q["at"] * 60.0)) * 1.8, minf(m.r, 0.42))
		F.burst(m.world, 7, 90.0, "#d6a765")
		m.set_meta("row_hidden", false)
	var k := t / 0.5
	if k < 1.0:
		m.pop = -30.0 * (1.0 - k) * (1.0 - k)
		var s := Iso.to_screen(m.world.x, m.world.y) + Vector2(0, 3)
		HideClip.apply(m._sprite, PackedVector2Array([s + Vector2(-90, 0), s, s + Vector2(90, 0), s + Vector2(90, 130), s + Vector2(0, 130), s + Vector2(-90, 130)]))
		return
	q["is"] = 2
	m.pop = 0.0
	HideClip.apply(m._sprite, PackedVector2Array())
	m.held_in = false
	m.wake_up()


# --- every step ---

func step(dt: float) -> void:
	_tick += 1
	_wake(dt)
	minds = minds.filter(func(q): return q.step(dt))
	if _tick % 4 == 0:
		Tomb.others(F.monsters)
	# WHAT HANGS ON HIM SLOWS HIM: one mummy, two, three; a swarm a little
	var held := Mummy.on_him(F.monsters)
	var n := held.size()
	bound.step(dt, held)
	fallen.step(dt)
	var k: float = Mummy.HANGS["slow"][mini(n, 3)]
	if minds.any(func(q): return q.on_him()):
		k *= 0.8
	if k < 1.0 or _slowed:
		F.hero.nettle_k = k
		_slowed = k < 1.0


func gone() -> void:
	if _slowed and is_instance_valid(F.hero):
		F.hero.nettle_k = 1.0
	minds = []
	Mummy._awake = []
	Mummy._hung = []
	Mummy._coming = []
	Mummy._seen_at = -1
	Tomb._hot = {}
	Tomb._linens = {}
	Tomb._due = {}
	Sheets.forget()
