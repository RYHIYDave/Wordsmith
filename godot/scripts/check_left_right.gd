## LEFT AND RIGHT: WHERE A BLOW IS DRAWN, WHERE IT COUNTS AND WHERE ITS WARNING LIES (`--only=leftright`, headless or not;
## `--truehand=1` with facings.gd TRUE_HAND on; `--kinds=headsman,cantor` for some kinds only; `--part=0/4` a quarter of them;
## `--out=<file>` its lines as a table's rows). For every kind that fights by rules of its own (monster.gd BOSS_AI), in every figure
## the floors lay it in, on a bare floor made for it:
##   COUNTED, asked of the fight itself: each of its acts is begun on a hero dead ahead and played out by its own rules (its `step`,
##     and perils.gd's) once for each of a grid of places the hero may stand in, the same to its left as to its right; the places
##     struck, blow by blow, give how far to its TRUE left (the world's, by the way it faces) the ground lies that counts, tiles.
##     Where an act carries it, how far to its true left it goes ("goes").
##   DRAWN, from the baked pictures themselves: what is new in the blow's frame against the one two before it (its middle), seen from
##     every side the figure is shown from; the one place (before it, to its left, up) that explains all of them, each side's as
##     drawn truly or as a mirror's, says which it is, and how far to its true left that side shows it.
##   WARNED: how far to its true left the marks lie that perils.gd holds just before the blow.
##   SHOWN (only with a screen: under xvfb-run, not headless): the same asked of what perils.gd paints for the act (its marks on the
##     floor, what it throws): photographed from every facing with it and without it, a moment before the blow and a moment after.
## The facing it is drawn best from (down and to the right) is the measure; from every other facing, what counts must lie on the
## hand its picture shows: `off` says by how many tiles it does not. Only blows that differ left and right from some facing are
## listed. A line a blow and facing, LEFTRIGHT <OK|WRONG> ...; at the end LEFTRIGHT DONE.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
const Iso := preload("res://scripts/iso.gd")
const Mons := preload("res://scripts/monsters.gd")
const Monster := preload("res://scripts/monster.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")
const DIR := "res://assets/monsters"
const DT := 1.0 / 30.0
## (the hero's places: before it, and to each side)
const FWD := [-0.8, 0.4, 1.3, 2.4, 3.7, 5.4]
const SIDE := [0.0, 0.5, -0.5, 1.2, -1.2, 2.3, -2.3]
## (alike on both sides in all that strikes, only by chance a little more to one: dust and clods flung to both sides as he runs; the
## dashes of a ring whose three gaps lie the same either way)
const DUST := ["warchief:rush", "stoker:burst"]
## (the first look at those whose fights cost most to play: a few places each)
const HEAVY := ["chained", "amalgam", "fleshmancer", "moth", "gqueen", "gking", "rshade", "unfinished", "queen"]
const FEW := [[0.4, 2.4, 4.6], [0.0, 1.2, -1.2]]
## (an act that differs left and right measured closer)
const CLOSE := [0.0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.5, -1.5, 1.8, -1.8, 2.1, -2.1, 2.4, -2.4]
## (less than this to one side is no side; more than this apart is wrong)
const NONE := 0.12
const WRONG := 0.25
const HALF := 20
## (the roll of the dice a fight is played with; what falls elsewhere with another lies on no side by any rule)
var dice := 7
var _dots := 0
## (acts the same on both sides by where they strike, but with something thrown or laid to one side)
const LOOK_ALSO := ["footman:tray", "stoker:rake", "stoker:shovel", "chained:breakL", "chained:breakBall"]

var M
var h
var mgr
var P
var C := Vector2.ZERO
var n := 0
var bad := 0
var rows: Array = []
var _img := {}
var _img_order: Array = []


## The ways a figure is asked to face: each way it has a picture of its own for.
static func ways(art) -> Array:
	var out: Array = []
	for k in 8:
		if art.sides == 8 or k % 2 == 0:
			out.append(Vector2(1, 0).rotated(k * PI / 4.0).snapped(Vector2(1e-6, 1e-6)).normalized())
	return out


static func _left(f: Vector2) -> Vector2:
	return Vector2(f.y, -f.x)


static func way_name(f: Vector2) -> String:
	return ["down-right", "down", "down-left", "left", "up-left", "up", "up-right", "right"][posmod(roundi(f.angle() / (PI / 4.0)), 8)]


# --- WHAT IS DRAWN ---

func _sheet_image(path: String) -> Image:
	if _img.has(path):
		return _img[path]
	if _img_order.size() >= 10:
		_img.erase(_img_order.pop_front())
	# (a packed sheet: its colours looked up, ink.gd)
	var im: Image = Ink.image(load(path)) if path.ends_with(".ink") else Image.load_from_file(ProjectSettings.globalize_path(path))
	im.convert(Image.FORMAT_RGBA8)
	_img[path] = im
	_img_order.append(path)
	return im


## A frame's picture from one facing, half size: [bytes, w, h, left, top], left and top from the figure's floor point.
func _pic(art, f: Vector2, eight: bool, list: String, i: int) -> Array:
	var sl: Array = art.side_of(f.x, f.y, eight)
	var side: int = sl[0]
	var idx: int = art._lists[side][art._names[list]][clampi(i, 0, art.count(side, list) - 1)]
	var fr: Array = art._frames[idx]
	var p: Dictionary = art._parts[int(fr[5])]
	var path: String = art._paths[int(fr[0])]
	var im := _sheet_image(path).get_region(Rect2i(int(fr[1]), int(fr[2]), int(fr[3]), int(fr[4])))
	var d := float(p.get("density", 1))
	if bool(sl[1]):
		im.flip_x()
	var ax := float(p["ax"]) * d
	var left := (ax - float(fr[3])) if bool(sl[1]) else -ax
	# (on the game's own grain, one dot of ours to a game pixel, whatever it was baked at)
	im.resize(maxi(1, roundi(im.get_width() / d)), maxi(1, roundi(im.get_height() / d)), Image.INTERPOLATE_NEAREST)
	return [im.get_data(), im.get_width(), im.get_height(), roundi(left / d), roundi(-float(p["ay"]))]


## The middle of what is new in frame `i` against frame `j`, picture pixels from the floor point; INF: nothing much.
func _new_at(art, f: Vector2, eight: bool, list: String, i: int, j: int) -> Vector2:
	var a := _pic(art, f, eight, list, i)
	var b := _pic(art, f, eight, list, j)
	var A: PackedByteArray = a[0]
	var B: PackedByteArray = b[0]
	var sx := 0
	var sy := 0
	var c := 0
	for y in int(a[2]):
		for x in int(a[1]):
			var q: int = (y * int(a[1]) + x) * 4
			if A[q + 3] < 40:
				continue
			var bx: int = x + int(a[3]) - int(b[3])
			var by: int = y + int(a[4]) - int(b[4])
			if bx >= 0 and by >= 0 and bx < int(b[1]) and by < int(b[2]):
				var r: int = (by * int(b[1]) + bx) * 4
				if B[r + 3] >= 40 and absi(A[q] - B[r]) + absi(A[q + 1] - B[r + 1]) + absi(A[q + 2] - B[r + 2]) < 70:
					continue
			sx += x + int(a[3])
			sy += y + int(a[4])
			c += 1
	return Vector2(2.0 * sx / c, 2.0 * sy / c) if c >= 12 else Vector2.INF


## The one place (before it, to its left, up) that best explains what each way shows, each way's left as drawn (`sg` 1) or a mirror's
## (-1): [mean squared miss, its three numbers].
static func _solve(W: Array, pts: Array, sg: Array) -> Array:
	var N := [[0.0, 0.0, 0.0], [0.0, 0.0, 0.0], [0.0, 0.0, 0.0]]
	var R := [0.0, 0.0, 0.0]
	var eq: Array = []
	for k in W.size():
		var f: Vector2 = W[k]
		eq.append([Iso.HW * (f.x - f.y), Iso.HW * sg[k] * (f.y + f.x), 0.0, pts[k].x])
		eq.append([Iso.HH * (f.x + f.y), Iso.HH * sg[k] * (f.y - f.x), -1.0, pts[k].y])
	for e in eq:
		for a in 3:
			R[a] += e[a] * e[3]
			for b in 3:
				N[a][b] += e[a] * e[b]
	var bas := Basis(Vector3(N[0][0], N[1][0], N[2][0]), Vector3(N[0][1], N[1][1], N[2][1]), Vector3(N[0][2], N[1][2], N[2][2]))
	if absf(bas.determinant()) < 1e-6:
		return [1e9, Vector3.ZERO]
	var x := bas.inverse() * Vector3(R[0], R[1], R[2])
	var miss := 0.0
	for e in eq:
		miss += pow(e[0] * x.x + e[1] * x.y + e[2] * x.z - e[3], 2.0)
	return [miss / eq.size(), x]


## WHICH HAND EACH WAY IS DRAWN WITH, told from the pictures of all its acts together: {hand: [1 or -1 a way], sure}.
func _hands(art, eight: bool, lists: Array) -> Dictionary:
	var W := ways(art)
	var many: Array = []
	for list in lists:
		var cnt: int = art.count(0, list)
		if cnt < 6:
			continue
		for s in 5:
			var i := clampi(roundi(cnt * (0.18 + 0.16 * s)), 2, cnt - 1)
			var pts := W.map(func(f): return _new_at(art, f, eight, list, i, i - 2))
			if not pts.has(Vector2.INF):
				many.append(pts)
		if many.size() >= 16:
			break
	var total := func(sg: Array) -> float:
		var t := 0.0
		for pts in many:
			t += _solve(W, pts, sg)[0]
		return t / maxi(1, many.size())
	# (first as the game says it draws them, a side of its own truly, one turned over as a mirror's; a way is held to be the other
	# only where the pictures say so plainly, half as much again better so: a move alike left and right cannot tell)
	var sg: Array = W.map(func(f): return _old(f) if bool(art.side_of(f.x, f.y, eight)[1]) else 1)
	var now: float = total.call(sg)
	var going := true
	while going:
		going = false
		for k in range(1, sg.size()):
			var try: Array = sg.duplicate()
			try[k] = -try[k]
			var v: float = total.call(try)
			if v * 1.5 < now:
				sg = try
				now = v
				going = true
	# (how many times worse the pictures are explained by all those that face screen-left turned over from this)
	var other: Array = range(W.size()).map(func(k): return -sg[k] if W[k].x - W[k].y < -1e-4 else sg[k])
	return {"hand": sg, "sure": float(total.call(other)) / maxf(0.01, now), "n": many.size(), "miss": sqrt(now)}


## The hand the rules have always counted with: turned over facing screen-left.
static func _old(f: Vector2) -> int:
	return -1 if f.x - f.y < -1e-4 else 1


## How far to its true left the pictures of a list carry the whole figure from its first to its last, each way, tiles; [] none.
func _carried(art, eight: bool, list: String, sg: Array) -> Array:
	var W := ways(art)
	var pts := W.map(func(f): return _middle(art, f, eight, list, art.count(0, list) - 1) - _middle(art, f, eight, list, 0))
	return _lefts(W, pts, sg)


func _middle(art, f: Vector2, eight: bool, list: String, i: int) -> Vector2:
	var a := _pic(art, f, eight, list, i)
	var A: PackedByteArray = a[0]
	var sum := Vector2.ZERO
	var c := 0
	for y in int(a[2]):
		for x in int(a[1]):
			if A[(y * int(a[1]) + x) * 4 + 3] >= 40:
				sum += Vector2(x, y)
				c += 1
	return 2.0 * (sum / maxi(1, c) + Vector2(a[3], a[4]))


## How far to its true left each way shows what is new at the blow, tiles; [] if there is nothing new to see.
func _drawn(art, eight: bool, list: String, i: int, sg: Array) -> Array:
	var W := ways(art)
	if i < 2:
		return []
	var pts := W.map(func(f): return _new_at(art, f, eight, list, i, i - 2))
	if pts.has(Vector2.INF):
		return []
	return _lefts(W, pts, sg)


static func _lefts(W: Array, pts: Array, sg: Array) -> Array:
	var x: Vector3 = _solve(W, pts, sg)[1]
	var out: Array = []
	for k in W.size():
		var f: Vector2 = W[k]
		var ex: float = pts[k].x - Iso.HW * (f.x - f.y) * x.x
		var ey: float = pts[k].y - Iso.HH * (f.x + f.y) * x.x + x.z
		var a := Iso.HW * (f.x + f.y)
		var b := Iso.HH * (f.y - f.x)
		out.append((a * ex + b * ey) / (a * a + b * b))
	return out


# --- WHAT COUNTS ---

## In place of the Fleshmancer's fire's pictures while blows are only counted: nothing painted (perils.gd _fm_pictures; its rules do
## not ask them anything).
class Unpainted:
	var layers := 0
	var aim2 := 0.0
	var tex := [null, null]
	func frame(_k: int) -> void:
		pass
	func over() -> Array:
		return []


## Bare floor round C, whatever the place had there.
func _bare() -> void:
	var map = M.map
	C = Vector2(floorf(map.w / 2.0) + 0.5, floorf(map.h / 2.0) + 0.5)
	for y in range(maxi(0, int(C.y) - HALF), mini(map.h, int(C.y) + HALF)):
		for x in range(maxi(0, int(C.x) - HALF), mini(map.w, int(C.x) + HALF)):
			var i: int = y * map.w + x
			map.tiles[i] = map.FLOOR
			map.walk[i] = 1
			map.shut[i] = 0
			for g in ["cut", "height", "stair", "step"]:
				if i < map.get(g).size():
					map.get(g)[i] = 0
	map.keep_off = null
	# (and all of one height: a floor whose steps are written down has a ledge at the side of every tile that says nothing, and no body wider than a
	# tile's middle could take a step on it)
	map.step = PackedByteArray()


func _sweep() -> void:
	P.clear()
	# (his pictures still on their way are waited for while he is whole: the game may be drawn meanwhile; then out of the list, then let go of)
	var gone: Array = mgr.list.duplicate()
	for m in gone:
		if is_instance_valid(m):
			for fig in [m.art, m.h2.get("_next") if m.h2 != null else null]:
				if fig is BakedFigure:
					for k in fig._asked.keys():
						ResourceLoader.load_threaded_get(fig._paths[int(k)])
					fig._asked.clear()
	mgr.list.clear()
	for m in gone:
		if is_instance_valid(m):
			m.free()
	gone.clear()
	# (what a boss's rules stand beside him: the Warden's great door)
	for c in mgr.stands.get_children():
		if is_instance_valid(c) and c is Warden.Gate:
			for q in c._dents:
				if is_instance_valid(q):
					q.free()
			c.free()


func _make(rec: Dictionary, f: Vector2):
	var d: Dictionary = rec["m"].duplicate(true)
	d["x"] = C.x
	d["y"] = C.y
	d["fx"] = f.x
	d["fy"] = f.y
	d["packId"] = -1
	d["state"] = "chase"
	d["words"] = []
	var m = Monster.new()
	m.mgr = mgr
	m.setup(d, rec["def"], rec["art"])
	m.state = "chase"
	mgr.stands.add_child(m)
	mgr.list.append(m)
	if rec["kind"] == "patient" and not m.h2.a1.has("bfx"):
		# (a bed to rise from)
		m.h2.a1.merge({"bfx": f.x, "bfy": f.y})
	if rec["kind"] == "chained" and m.h2.get("post") != null:
		# (his post in the middle of the bare floor, where he stands, and no column by it: his chain pulls to no side)
		m.h2.lay(m)
		for c in m.h2.columns:
			m.h2._stand(M.map, c["at"], false)
		m.h2.columns.clear()
		m.h2.mid = C
		m.h2.post = C
	return m


## (THE WARDEN PAINTED ANEW has no table of acts as the others have: his blows, begun at the moment he turns no more: act1/warden_anew.gd)
const Warden := preload("res://scripts/act1/warden_anew.gd")
const WARDENS := [["slam", Warden.SLAM, "hit"], ["side", Warden.SIDE, "from"], ["fling", Warden.FLING, "hit"], ["irons", Warden.IRONS, "hit"]]


static func acts_of(ai) -> Array:
	if ai is Warden:
		return WARDENS.map(func(w): return {"id": "warden:" + w[0], "clip": w[0], "long": w[1]["n"] / Warden.FPS, "hit": w[1][w[2]], "near": w[1].get("near", w[1].get("reach", 2.0)) * 0.5, "far": w[1].get("near", 3.0)})
	if ai.has_method("acts"):
		return ai.acts()
	if ai.has_method("_acts"):
		return ai._acts()
	return ai.get_script().get_script_constant_map().get("ACTS", [])


func _begin(m, A: Array, i: int) -> void:
	var ai = m.h2
	if ai.get("cds") is Array and ai.cds.size() != A.size():
		ai.cds = A.map(func(_a): return 9.0)
	if ai is Warden:
		ai.look = m.face
		ai._begin(m, WARDENS[i][0])
		ai.act["t"] = float(WARDENS[i][1]["aims"])
	elif ai.has_method("start_act"):
		ai.start_act(m, A, i, h)
	elif ai.has_method("_acts") and str(m.kind) != "minifm":
		ai._start(m, A, i, h)
	elif str(m.kind) == "chained" and ai.has_method("index"):
		# (his new fight: by the move's name)
		ai._start(m, str(A[i]["id"]), h)
	elif str(m.kind) == "headsman":
		# (the move itself, not the bounds back before it)
		ai._start(m, i, h, false)
	else:
		ai._start(m, i, h)


func _whole(m) -> void:
	h.life = h.max_life
	h.alive = true
	h._invuln = 0.0
	h.held = 0.0
	h._act = ""
	m.life = m.max_life


## One act played out with the hero at `at` (before it, to its true left): {hits: [[act's clock, picture's clock, list, before it, to its
## true left (as it stood and faced as it began)]], goes: how far to its true left it ends, marks: [[clock, lateral]] }.
func _play(rec: Dictionary, i: int, f: Vector2, at: Vector2, marks := false) -> Dictionary:
	seed(dice)
	var m = _make(rec, f)
	var A := acts_of(m.h2)
	var a: Dictionary = A[i]
	var ahead := clampf((float(a.get("near", 0.0)) + minf(8.0, float(a.get("far", 4.0)))) / 2.0, 1.0, 5.0)
	h.world = C + f * ahead
	_whole(m)
	_begin(m, A, i)
	var out := {"hits": [], "goes": 0.0, "went": Vector2.ZERO, "marks": [], "ended": false}
	if m.h2.act == null:
		_sweep()
		return out
	var act = m.h2.act
	# (one turned square to one of its ways as it begins: the way it faces now)
	f = m.face
	out["face"] = f
	var spot := C + f * at.x + _left(f) * at.y
	var t := 0.0
	var last := 0.0
	var steps := ceili((float(a.get("long", 3.0)) + 1.6) / DT)
	var seen := {}
	for s in steps:
		h.world = spot
		_whole(m)
		var before = h.last_blow
		m._anim_t += DT
		if m.h2.act != null and is_same(m.h2.act, act):
			m.h2.step(m, DT, h)
			t = float(act["t"])
			last = m._anim_t
			if m.h2.act == null or not is_same(m.h2.act, act):
				out["goes"] = (m.world - C).dot(_left(f))
				out["went"] = m.world - C
				out["ended"] = true
		elif P.list.is_empty():
			break
		else:
			t += DT
			if m.h2.act != null:
				m.h2.act = null
				m.state = "chase"
		h.world = spot
		for p in P.list:
			if str(p["kind"]) in ["fm_shards", "fm_rings", "fm_fire"] and not p.has("fm_live"):
				p["fm_live"] = Unpainted.new()
		P._process(DT)
		if not is_same(before, h.last_blow):
			out["hits"].append([t, last, str(a["clip"]), at.x, at.y])
		if marks:
			for p in P.list:
				if not seen.has(p.get_instance_id() if p is Object else hash(p.get("lr_id", -1))) and not p.has("lr_id"):
					p["lr_id"] = seen.size()
					seen[p["lr_id"]] = true
					if p.has("x") and p.has("y"):
						out["marks"].append([t, (Vector2(p["x"], p["y"]) - C).dot(_left(f)), str(p.get("a1", p["kind"])), Vector2(p["x"], p["y"]) - C])
	_sweep()
	return out


## The blows of an act from one facing: [{t, pic, side: how far to its true left its ground lies, n}], and where it goes, its marks.
func _count(rec: Dictionary, i: int, f: Vector2, close := false) -> Dictionary:
	var all: Array = []
	var goes := 0.0
	var went := Vector2.ZERO
	var few: bool = not close and rec["kind"] in HEAVY
	for x in (FEW[0] if few else FWD):
		for y in (FEW[1] if few else (CLOSE if close else SIDE)):
			var r := _play(rec, i, f, Vector2(x, y))
			all.append_array(r["hits"])
			goes = r["goes"]
			went = r["went"]
	var m := _play(rec, i, f, Vector2(-7.0, 0.0), true)
	all.sort_custom(func(p, q): return p[0] < q[0])
	var blows: Array = []
	for q in all:
		if blows.is_empty() or q[0] - blows.back()["end"] > 0.12:
			blows.append({"t": q[0], "pic": q[1], "list": q[2], "end": q[0], "sum": 0.0, "n": 0})
		var b: Dictionary = blows.back()
		b["end"] = q[0]
		b["sum"] += q[4]
		b["n"] += 1
	return {"face": m.get("face", f), "went": m["went"] if m["ended"] else went, "blows": blows, "goes": m["goes"] if m["ended"] else goes, "marks": m["marks"]}


# --- WHO ---

## Every kind with rules of its own, in every figure the floors lay it in: {m, def, art, name, floor}.
func _who() -> Array:
	var info: Dictionary = mgr._info
	for extra in ["res://assets/cellrow/lists.json", "res://assets/breach/lists.json", "res://assets/climber/lists.json"]:
		var got = JSON.parse_string(preload("res://scripts/ink.gd").words(extra)) if preload("res://scripts/ink.gd").words_here(extra) else null
		if got is Dictionary:
			for k in got:
				if not info.has(k):
					info[k] = got[k]
	var only: Array = Array(M._arg("kinds").split(",", false))
	var seen := {}
	var out: Array = []
	for fl in range(1, 21):
		for v in ["", "v2", "v3", "v4"]:
			var path := "res://assets/floor%d%s/monsters.json" % [fl, v]
			if not preload("res://scripts/ink.gd").words_here(path):
				continue
			var data: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words(path))
			for k in data["defs"]:
				if not mgr._defs.has(k):
					mgr._defs[k] = data["defs"][k]
			for m in data["monsters"]:
				var kind := str(m["kind"])
				if not (Monster.BOSS_AI.has(kind) or str(m.get("row", "")) == "turnkey" or (kind == "warden" and Warden.WARDEN_ANEW)) or kind == "eye":
					continue
				# (the same body in another colour is the same body: a figure's first look stands for all)
				var figure := str(m["figure"])
				if kind == "moth" and not only.has(kind):
					# (minutes of painting to play her out: `--kinds=moth` on its own)
					continue
				var key := kind + ":" + figure.split("_")[0] + (str(m.get("form", 0)) if kind in ["pguard", "rshadow", "order", "watch", "fieldhand"] else "")
				if seen.has(key) or (not only.is_empty() and not only.has(kind) and not only.has(str(m.get("row", "")))):
					continue
				seen[key] = true
				var drawn: String = Mons.redrawn(Mons.Unfinished.figure_of(Mons.Crawler.figure_of(Mons.Warchief.figure_of(figure))))
				if drawn != figure and not info.has(drawn):
					info[drawn] = Mons.Crawler.lists_of(info[figure]) if drawn == Mons.Crawler.DRAWN else (Mons.redrawn_lists(drawn) if Mons.redrawn_lists(drawn) != null else info[figure])
				out.append({"m": m, "def": data["defs"][kind], "figure": figure, "drawn": drawn, "kind": kind, "floor": fl})
	return out


static func eight_of(kind: String, art) -> bool:
	return kind == "wsboss" or (art.sides == 8 and (kind in ["warchief", "foreman", "unfinished"] or art.name in Monster.CELL_ROW_FIGURES or art.name in Monster.CLIMBER_FIGURES))


func _side(v: float) -> String:
	return "%s %.2f" % ["left" if v > 0.0 else "right", absf(v)] if absf(v) >= NONE else "middle"


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	mgr = M._monsters
	P = mgr.perils
	for o in [M, h, mgr, P]:
		o.set_process(false)
		o.set_physics_process(false)
	h.practice = true
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	mgr.main = null
	# (his fire's pictures painted on the spot: thousands of fights a minute, no worker thread may be left behind)
	preload("res://scripts/fm_paint.gd").threads = false
	_sweep()
	_bare()
	# (nor the bars and the map in the corner, which ask the floor that is no longer there)
	for c in M.get_children():
		if c is CanvasLayer:
			c.visible = false
	for c in mgr.stands.get_children():
		if c is CanvasItem:
			c.visible = false
	var who := _who()
	var part: PackedStringArray = M._arg("part").split("/")
	if part.size() == 2:
		# (the slow ones, those with fire and the dead, dealt round first)
		var slow := ["chained", "fleshmancer", "cantor", "amalgam", "moth", "gqueen", "rshade", "gking", "stoker", "keyblade", "princess", "headsman"]
		who.sort_custom(func(a, b): return slow.find(a["kind"]) > slow.find(b["kind"]) if slow.has(a["kind"]) or slow.has(b["kind"]) else a["floor"] * 1000 + str(a["figure"]).hash() % 1000 < b["floor"] * 1000 + str(b["figure"]).hash() % 1000)
		who = range(who.size()).filter(func(k): return k % int(part[1]) == int(part[0])).map(func(k): return who[k])
	for rec in who:
		_kind(rec)
		if DisplayServer.get_name() != "headless":
			for i in rec.get("look", []):
				await _shown(rec, i)
		# (its pictures let go of: all of them together are more than this machine holds)
		rec.erase("art")
		_img.clear()
		_img_order.clear()
		P.warm([])
	if M._arg("out") != "":
		var fa := FileAccess.open(M._arg("out"), FileAccess.WRITE)
		fa.store_string("\n".join(rows) + "\n")
		fa.close()
	print("LEFTRIGHT DONE%s: %d kinds, %d blows and facings that differ left and right, %d wrong" % [" (part %s)" % M._arg("part") if part.size() == 2 else "", who.size(), n, bad])


func _kind(rec: Dictionary) -> void:
	var t0 := Time.get_ticks_msec()
	rec["art"] = BakedFigure.new(DIR, rec["drawn"], mgr._info, false, true)
	var art = rec["art"]
	var kind: String = rec["kind"]
	var W := ways(art)
	var m = _make(rec, Vector2(1, 0))
	var A := acts_of(m.h2)
	if m.art != null and m.art != art:
		# (one who puts on another figure as he is made: the Turnkey painted anew)
		art = m.art
		rec["art"] = art
	_sweep()
	var eight := eight_of(kind, art)
	var clips: Array = []
	for a in A:
		if art.has(a["clip"]) and not clips.has(a["clip"]):
			clips.append(a["clip"])
	# (which hand each way's pictures show; a figure whose pictures are not baked as others' are has none to ask)
	var H := _hands(art, eight, clips) if not clips.is_empty() and art.sides >= 2 else {"hand": W.map(func(_f): return 1), "sure": 0.0, "n": 0, "miss": 0.0}
	var mir := W.map(func(f): return bool(art.side_of(f.x, f.y, eight)[1]))
	print("LEFTRIGHT %s (%s, %d sides%s): drawn hand by the pictures %s, %d moments; the other hand facing screen-left explains them %.1f times worse" % [kind, art.name, art.sides, ", mirrored" if mir.has(true) else "",
		" ".join(H["hand"].map(func(v): return "+" if v > 0 else "-")), H["n"], H["sure"]])
	rec["H"] = H
	if M._arg("look") == "all":
		# (nothing counted: only what every act of its lays and throws, seen)
		rec["look"] = range(A.size()).filter(func(i): return not A[i].get("bound", false) and not str(A[i]["id"]) in ["princess:leap", "unfinished:rockslide"])
		return
	for i in A.size():
		if A[i].get("bound", false):
			continue
		if str(A[i]["id"]) in ["princess:leap", "unfinished:rockslide", "gqueen:glass"] or (str(A[i]["id"]) == "physician:bed" and preload("res://scripts/physician_fight.gd").on()):
			# (the Physician's bed on wheels in his new fight: down the ward, by the room, too)
			# (from place to place round her arena; down the lanes of its terrace; out of a glass behind him, the way he does not
			# face: by the room or by the hero, not by a side of its own)
			continue
		if str(A[i]["id"]).contains(":glide") or str(A[i]["id"]) in ["lady:left", "lady:right"]:
			continue
		if kind == "chained" and str(A[i]["id"]) in ["breakL", "breakBall"]:
			# (his chains broken: a ring round him, alike on both sides; what they leave lying is looked at, _shown)
			rec["look"] = rec.get("look", []) + [i]
			continue
		var got: Array = W.map(func(f): return null)
		var t1 := Time.get_ticks_msec()
		got[0] = _count(rec, i, W[0])
		got[W.size() / 2] = _count(rec, i, W[W.size() / 2])
		# (the same on both sides seen from the front and from the back: the same from all)
		if Time.get_ticks_msec() - t1 > 3000:
			print("LEFTRIGHT   (%s: %.1f s)" % [A[i]["id"], (Time.get_ticks_msec() - t1) / 1000.0])
		var also: bool = "%s:%s" % [kind, str(A[i]["id"]).get_slice(":", str(A[i]["id"]).get_slice_count(":") - 1)] in LOOK_ALSO
		if also:
			rec["look"] = rec.get("look", []) + [i]
		if not also and not _handed(got[0]) and not _handed(got[W.size() / 2]):
			if art.sides != 8:
				continue
			got[1] = _count(rec, i, W[1])
			if not _handed(got[1]):
				continue
		# (what is only chance, left out before anything is measured closer)
		if not also:
			dice = 8
			var two: Array = [got[0], got[W.size() / 2]]
			_drop_chance(two, _count(rec, i, W[0]))
			# (held against the way up and to the right, which shows its own left as the front does, mirrored or not)
			var by: int = W.size() * 3 / 4
			got[by] = _count(rec, i, W[by])
			_drop_fixed(two, two[0], got[by])
			dice = 7
			if not _handed(two[0]) and not _handed(two[1]) and (got[1] == null or not _handed(got[1])):
				continue
		for k in W.size():
			got[k] = _count(rec, i, W[k], not also)
		dice = 8
		_drop_chance(got, _count(rec, i, W[0], not also))
		_drop_fixed(got, got[0].duplicate(true), got[W.size() * 3 / 4].duplicate(true))
		dice = 7
		if range(W.size()).all(func(k): return not _handed(got[k])) and not also:
			continue
		if not also:
			rec["look"] = rec.get("look", []) + [i]
		_judge(rec, A[i], art, eight, W, H, got)
	_glides(kind, rec, W, H)
	print("LEFTRIGHT %s took %.1f s" % [kind, (Time.get_ticks_msec() - t0) / 1000.0])


# --- WHAT PERILS.GD PAINTS ---

## Nothing of the place on the screen but what stands among the figures and what perils.gd draws.
func _alone() -> void:
	var way := {}
	for o in [P, mgr.stands]:
		while o != null:
			way[o] = true
			o = o.get_parent()
	for o in way:
		if o == P or o == mgr.stands:
			continue
		for c in o.get_children():
			if not way.has(c) and (c is CanvasItem or c is CanvasLayer):
				c.visible = false


func _photo() -> Image:
	P.queue_redraw()
	P._air.queue_redraw()
	P._glow.queue_redraw()
	await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	var im: Image = M.get_viewport().get_texture().get_image()
	im.convert(Image.FORMAT_RGBA8)
	return im


## The middle of what perils.gd shows of act `i` facing `f` at `t` seconds of its clock, picture pixels from its floor point; INF none.
func _seen(rec: Dictionary, i: int, f: Vector2, t: float) -> Vector2:
	seed(7)
	var m = _make(rec, f)
	var A := acts_of(m.h2)
	h.world = C + f * clampf((float(A[i].get("near", 0.0)) + minf(8.0, float(A[i].get("far", 4.0)))) / 2.0, 1.0, 5.0)
	_whole(m)
	_begin(m, A, i)
	# (out of the way of everything, where nothing of his is seen)
	h.world = C
	h._place()
	h.visible = false
	var act = m.h2.act
	var now := 0.0
	while act != null and now < t:
		_whole(m)
		h.world = C - f * 7.0
		if m.h2.act != null and is_same(m.h2.act, act):
			m.h2.step(m, DT, h)
		else:
			break
		now += DT
		P._process(DT)
	m.modulate.a = 0.0
	m._lights.modulate.a = 0.0
	h.modulate.a = 0.0
	if h.fx != null and h.fx is CanvasItem:
		h.fx.visible = false
	h.world = C
	h._place()
	_alone()
	var with := await _photo()
	var kept: Array = P.list
	P.list = []
	var shown: Array = mgr.stands.get_children().filter(func(c): return c is CanvasItem and c != m and c.visible)
	for c in shown:
		c.visible = false
	var without := await _photo()
	P.list = kept
	if M._arg("photos") != "":
		with.save_png("%s/%s_%s_%.2f.png" % [M._arg("photos"), str(A[i]["id"]).replace(":", "_"), way_name(f), t])
	var a := with.get_data()
	var b := without.get_data()
	var w := with.get_width()
	var sum := Vector2.ZERO
	var c := 0
	# (every dot of every third row: what is stippled lies on every other)
	for y in range(0, with.get_height(), 3):
		for x in w:
			var q := (y * w + x) * 4
			if absi(a[q] - b[q]) + absi(a[q + 1] - b[q + 1]) + absi(a[q + 2] - b[q + 2]) > 36:
				sum += Vector2(x, y)
				c += 1
	_sweep()
	_dots = c
	if c < 12:
		return Vector2.INF
	return M.get_viewport().get_canvas_transform().affine_inverse() * (sum / c) - Iso.to_screen(C.x, C.y)


func _shown(rec: Dictionary, i: int) -> void:
	# (from the four corners: every figure has a picture of its own from each, and one turned square stands so)
	var W0 := ways(rec["art"])
	var W := W0.filter(func(f): return absf(f.x * f.y) < 0.1)
	var m = _make(rec, W[0])
	var a: Dictionary = acts_of(m.h2)[i].duplicate()
	if not str(a["id"]).begins_with(rec["kind"]):
		a["id"] = "%s:%s" % [rec["kind"], a["id"]]
	_sweep()
	var H: Array = W.map(func(f): return rec["H"]["hand"][_nearest(W0, f)])
	var old := W.map(_old)
	var told := false
	for t in [float(a["hit"]) - 0.1, float(a["hit"]) + 0.12, float(a["hit"]) + 0.28, float(a["hit"]) + 0.5]:
		var pts: Array = []
		var most := 0
		for f in W:
			pts.append(await _seen(rec, i, f, t))
			most = maxi(most, _dots)
		if pts.has(Vector2.INF):
			if most >= 60:
				# (well seen from one side and not from another: a picture missing; the last few dots of what fades are none)
				told = true
				n += 1
				bad += 1
				print("LEFTRIGHT WRONG %s, what it lays and throws at %.2f s: nothing of it seen facing %s" % [a["id"], t, ", ".join(range(W.size()).filter(func(k): return pts[k] == Vector2.INF).map(func(k): return way_name(W[k])))])
			continue
		var own: Array = _solve(W, pts, H)
		var turned: Array = _solve(W, pts, old)
		# (nothing of it to one side: nothing to tell)
		if maxf(absf(own[1].y), absf(turned[1].y)) < NONE:
			continue
		if M._arg("photos") != "":
			print("LEFTRIGHT    %s %.2f s: %s; own %.1f %s, turned %.1f %s" % [a["id"], t, pts, own[0], own[1], turned[0], turned[1]])
		if a["id"] in DUST and (t < float(a["hit"]) or t > float(a["hit"]) + 0.1 and t < float(a["hit"]) + 0.2):
			continue
		# (what is as well explained either way tells nothing)
		if maxf(own[0], turned[0]) < 4.0 * minf(own[0], turned[0]) or absf(own[0] - turned[0]) < 1.0:
			continue
		told = true
		var ok: bool = own[0] < turned[0]
		n += 1
		if not ok:
			bad += 1
		var side: float = own[1].y if ok else turned[1].y
		print("LEFTRIGHT %s %s, what it lays and throws at %.2f s: %s of it, seen from every facing %s (misses %.1f dots so, %.1f as the other)" % ["OK" if ok else "WRONG", a["id"], t, _side(side),
			"on the side his body shows" if ok else "turned over as a mirror's, though his body is not", sqrt(minf(own[0], turned[0])), sqrt(maxf(own[0], turned[0]))])
		rows.append("| %d | %s | what it lays and throws, %.2f s | every facing | by the body | - | %s | %s | %s |" % [rec["floor"], a["id"], t, _side(side) + ("" if ok else ", turned over facing screen-left"), "yes" if ok else "**NO**",
			"0.00" if ok else "%.2f" % (2.0 * absf(side))])
	if not told and M._arg("look") != "all":
		print("LEFTRIGHT    %s: what it lays and throws is as good as alike on both sides" % a["id"])


## The ladies and the Hush's shapes glide round the hero, one way or the other (`side`: 1 to their own true left, facing him), and
## show a glide to the left or to the right for it: the picture asked for must be the one their pictures' hand makes it.
func _glides(kind: String, rec: Dictionary, W: Array, H: Dictionary) -> void:
	if not kind in ["lady", "hshape"]:
		return
	var art = rec["art"]
	for k in W.size():
		var m = _make(rec, W[k])
		var ok := true
		for side in [1, -1]:
			m.h2.a1["side"] = side
			var left: bool = m.h2._wanted(m, 6.0) == "lady:left" if kind == "lady" else str(m.h2.glide_for(side, m.face, 3.0, art)).begins_with("hshape:glideL")
			ok = ok and left == (side * int(H["hand"][k]) > 0)
		n += 1
		bad += 0 if ok else 1
		print("LEFTRIGHT %s %s:glide, facing %s: the picture it glides in is %s" % ["OK" if ok else "WRONG", kind, way_name(W[k]), "the way it goes" if ok else "the other way's"])
		rows.append("| %d | %s:glide | the way it goes round him | %s | by its hand | %s | - | %s | - |" % [rec["floor"], kind, way_name(W[k]), "the same way" if ok else "the other way", "yes" if ok else "**NO**"])
	_sweep()


## What falls elsewhere with another roll of the dice (`again`: the first facing's, rolled again) is left out, from every facing.
static func _drop_chance(got: Array, again: Dictionary) -> void:
	var one: Dictionary = got[0]
	var gone := {}
	for q in one["marks"].size():
		var name: String = one["marks"][q][2]
		if q >= again["marks"].size() or again["marks"][q][2] != name or absf(again["marks"][q][1] - one["marks"][q][1]) > 0.1:
			gone[name] = true
	var blows: bool = one["blows"].size() != again["blows"].size()
	for j in one["blows"].size():
		blows = blows or absf(one["blows"][j]["sum"] / one["blows"][j]["n"] - again["blows"][j]["sum"] / again["blows"][j]["n"]) > 0.2
	var goes: bool = absf(one["goes"] - again["goes"]) > 0.1
	for g in got:
		g["marks"] = g["marks"].filter(func(m): return not gone.has(m[2]))
		if blows:
			g["blows"] = []
		if goes:
			g["goes"] = 0.0


## What lies in the same place of the room whichever way it faces (skulls falling all over the hall, the glass she goes into) is on no
## side of it: left out, and with such marks the blows they make.
static func _drop_fixed(got: Array, a: Dictionary, b: Dictionary) -> void:
	var fixed := {}
	for q in a["marks"].size():
		if q < b["marks"].size() and a["marks"][q][3].length() > 0.3 and a["marks"][q][3].distance_to(b["marks"][q][3]) < 0.1:
			fixed[a["marks"][q][2]] = true
	var goes: bool = a["went"].length() > 0.3 and a["went"].distance_to(b["went"]) < 0.1
	for g in got:
		g["marks"] = g["marks"].filter(func(m): return not fixed.has(m[2]))
		if not fixed.is_empty():
			g["blows"] = []
		if goes:
			g["goes"] = 0.0


func _handed(c: Dictionary) -> bool:
	if absf(c["goes"]) >= NONE:
		return true
	for b in c["blows"]:
		if absf(b["sum"] / b["n"]) >= NONE:
			return true
	for q in c["marks"]:
		if absf(q[1]) >= NONE:
			return true
	return false


func _judge(rec: Dictionary, a: Dictionary, art, eight: bool, W: Array, H0: Dictionary, got: Array) -> void:
	# (the hand of the way it really faces as it strikes, turned square or not)
	var at := range(W.size()).map(func(k): return _nearest(W, got[k]["face"]))
	var H := {"hand": at.map(func(k): return H0["hand"][k])}
	var id := str(a["id"])
	if not id.begins_with(rec["kind"]):
		id = "%s:%s" % [rec["kind"], id]
	for j in got[0]["blows"].size():
		var b0: Dictionary = got[0]["blows"][j]
		var drawn: Array = _drawn(art, eight, b0["list"], floori(b0["pic"] * art.fps(b0["list"]) + 0.01), H0["hand"]) if art.has(b0["list"]) else []
		drawn = at.map(func(k): return drawn[k]) if not drawn.is_empty() else []
		var c0: float = b0["sum"] / b0["n"]
		for k in W.size():
			if j >= got[k]["blows"].size():
				_say(rec, id, "blow %d at %.2f s" % [j + 1, b0["t"]], W[k], drawn[k] if not drawn.is_empty() else null, NAN, _mark(got[k], b0["t"]), NAN)
				continue
			var b: Dictionary = got[k]["blows"][j]
			var c: float = b["sum"] / b["n"]
			_say(rec, id, "blow %d at %.2f s" % [j + 1, b0["t"]], W[k], drawn[k] if not drawn.is_empty() else null, c, _mark(got[k], b0["t"]), absf(c - H["hand"][k] * c0))
	var goes := false
	for g in got:
		goes = goes or absf(g["goes"]) >= NONE
	if goes:
		var car: Array = _carried(art, eight, str(a["clip"]), H0["hand"]) if art.has(str(a["clip"])) else []
		car = at.map(func(k): return car[k]) if not car.is_empty() else []
		for k in W.size():
			_say(rec, id, "goes", W[k], car[k] if not car.is_empty() and absf(car[k]) >= NONE else null, got[k]["goes"], null, absf(got[k]["goes"] - H["hand"][k] * got[0]["goes"]))
	# (what it lays or looses to one side, where the places struck do not tell: the marks' own)
	for q in got[0]["marks"].size():
		var some := false
		for g in got:
			some = some or (q < g["marks"].size() and absf(g["marks"][q][1]) >= NONE)
		if not some:
			continue
		for k in W.size():
			if q < got[k]["marks"].size():
				var v: float = got[k]["marks"][q][1]
				_say(rec, id, "mark %s at %.2f s" % [got[0]["marks"][q][2], got[0]["marks"][q][0]], W[k], null, null, v, absf(v - H["hand"][k] * float(got[0]["marks"][q][1])))


static func _nearest(W: Array, f: Vector2) -> int:
	var best := 0
	for k in W.size():
		if f.dot(W[k]) > f.dot(W[best]) + 1e-4:
			best = k
	return best


## The last mark laid before the blow: how far to its true left; null none.
func _mark(c: Dictionary, t: float) -> Variant:
	var v = null
	for q in c["marks"]:
		if q[0] < t - 0.05:
			v = q[1]
	return v


func _say(rec: Dictionary, id: String, what: String, f: Vector2, drawn, counted, warned, off: float) -> void:
	n += 1
	var ok := not is_nan(off) and off <= WRONG
	if not ok:
		bad += 1
	var d := _side(drawn) if drawn != null else "-"
	var c := "-" if counted == null else ("none" if is_nan(counted) else _side(counted))
	var w := _side(warned) if warned != null else "-"
	var far := "?" if is_nan(off) else "%.2f" % off
	print("LEFTRIGHT %s %s, %s, facing %s: drawn %s, counted %s, warned %s, off %s" % ["OK" if ok else "WRONG", id, what, way_name(f), d, c, w, far])
	rows.append("| %d | %s | %s | %s | %s | %s | %s | %s | %s |" % [rec["floor"], id, what, way_name(f), d, c, w, "yes" if ok else "**NO**", far])
