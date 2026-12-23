## THE PAIR'S FIGHT, AS IT WAS DRAWN (floor 13, painted anew, behind pair_anew.gd PAIR_ANEW; docs/audit/2026-12-23/pair/fight_drawn.png): HE CUTS, SHE SEWS. What the
## two do TOGETHER is run from here, one for the two of them, stepped once a frame by whichever of them is stepped first; what each does by itself is
## snipper.gd's (the Scraper) and sewer.gd's (the Quill).
##   THE LINES: three washing lines stand along the far side of the hall, a wet sheet on each. A sheet cut down does not come back.
##   THE SHEET: the Scraper runs to a line, rears and cuts it; the sheet flies up and comes down where the hero is (its shadow goes before it, following him
##     a third of a second, then still). On him: he sees nothing but their shadows on the cloth, goes at half his pace, and is out after three blows, a
##     dash or 4 s. But if the Quill stands under it, it takes HER: she staggers about blind.
##   THE NET: each takes an end of a sheet and they run at him with it. It is patched in one place, and there it is thin: through there he goes free, and
##     they run into each other and lie tied up in it. Anywhere else it takes him along, wraps him and throws him.
##   After every second blow they change places round him. No great move again within 14 s.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Cloth := preload("res://scripts/act2/pair/cloth.gd")
const At := preload("res://scripts/pair_anew_at.gd")
const A1 := preload("res://scripts/act1/act1.gd")

const AGAIN := 14.0
## (after a great move, so long of plain blows)
const PLAIN := 4.2
const FIRST := 3.2
const LINE_LONG := 3.2
const LINE_HIGH := 92.0
const SHEET_FLIES := 1.05
const SHEET_FOLLOWS := 0.33
const SHEET_R := 1.45
const UNDER := 4.0
const UNDER_PACE := 0.45
const BLIND := 3.4
const BLIND_BLOWS := 5
const NET_FROM := 5.4
## (he holds his end two tiles off from him, she hers one: so far from the sheet's middle each runs, that it is 3.5 tiles wide)
const NET_HIS := 3.7
const NET_HERS := 2.7
const NET_PACE := 6.4
const NET_PAST := 3.2
const NET_TAUT := 0.7
const NET_SPAN := 0.5
const PATCH_HALF := 0.62
const TIED := 2.4
const RUN := 6.2

var mgr
var sa = null
var ql = null
var hero
## What they are at together: "" nothing; "to_line", "cut", "falls", "under"; "to_net", "net", "tied".
var at := ""
var t := 0.0
var clock := 0.0
var again := {"sheet": 0.0, "net": 0.0}
var quiet := FIRST
var last := ""
## Their plain blows since they last changed places.
var blows := 0
## (each of the hall's lines: {a, b, cloth, full})
var lines: Array = []
var _posts: Array = []
var _which := -1
var _target := Vector2.ZERO
var _from := PackedVector3Array()
var _sheet = null
var _cover = null
var _uses := 0
var _net := {}
var _wrap := 0.0
var _wrapped = null
var _marks: Node2D
var _frame := -1
var _tidied := 1.0
var _hurt_at := {}
var _litter: Array = []
## (told to a check: what came of each great move)
var told: Array = []


static func of(m):
	var got = m.mgr.get_meta("duet") if m.mgr.has_meta("duet") else null
	if got == null or got.gone():
		if got != null:
			got.done()
		got = load("res://scripts/act2/pair/duet.gd").new()
		got.mgr = m.mgr
		m.mgr.set_meta("duet", got)
	if m.kind == "scraper":
		got.sa = m
	else:
		got.ql = m
	return got


func gone() -> bool:
	return (sa == null or not is_instance_valid(sa)) and (ql == null or not is_instance_valid(ql))


static func up(m) -> bool:
	return m != null and is_instance_valid(m) and not m.dead and m.state != "sleep"


static func ready(m) -> bool:
	return up(m) and m.state != "act" and m.state != "rise" and not m.waits and m.frozen_t <= 0.0 and m.stun_t <= 0.0 and m.stagger_t <= 0.0


## (to its left as the art has it)
static func left(u: Vector2) -> Vector2:
	return Vector2(u.y, -u.x)


static func _sm(v: float) -> float:
	var c := clampf(v, 0.0, 1.0)
	return c * c * (3.0 - 2.0 * c)


# --- THE FRAME'S STEP ---

func step(dt: float, h) -> void:
	var f := Engine.get_process_frames()
	if f == _frame:
		return
	_frame = f
	hero = h
	clock += dt
	t += dt
	if lines.is_empty() and up(sa):
		_hang()
	for k in again:
		again[k] = float(again[k]) - dt
	_wave(dt)
	_step_wrap(dt)
	_step_litter(dt)
	_tidy(dt)
	if _marks != null:
		_marks.queue_redraw()
	match at:
		"":
			quiet -= dt
			if quiet <= 0.0:
				_next()
		"to_line":
			_to_line()
		"cut":
			if not _cutting() and t > 0.05:
				_be("")
		"falls":
			_falls(dt)
		"under":
			_under(dt)
		"to_net":
			_to_net()
		"net":
			_run_net(dt)
		"tied":
			if t > TIED:
				_over(PLAIN)


func _be(next: String) -> void:
	at = next
	t = 0.0


func _over(wait: float) -> void:
	_be("")
	quiet = wait


## What comes next: whichever of the two they did not do last, if its fourteen seconds are out and there is room for it.
func _next() -> void:
	if not ready(sa) or not hero.alive:
		return
	for k in (["net", "sheet"] if last == "sheet" else ["sheet", "net"]):
		if float(again[k]) > 0.0:
			continue
		if k == "sheet" and _begin_sheet():
			return
		if k == "net" and _begin_net():
			return
	quiet = 0.5


## Whether one of them may hurt him now: the two together never within a second of one another at their full weight.
func weight(m) -> float:
	var other: float = -9.0
	for k in _hurt_at:
		if k != m.kind:
			other = maxf(other, _hurt_at[k])
	_hurt_at[m.kind] = clock
	return 0.35 if clock - other < 1.0 else 1.0


## After every second blow each is somewhere else: he a third of the way round the hero, she over to the other side.
func change_places() -> void:
	if not ready(sa) or not hero.alive or at != "":
		return
	var a0: float = (sa.world - hero.world).angle()
	for da in [2.0, -2.0, 1.4, -1.4, 2.7]:
		var p: Vector2 = hero.world + Vector2.from_angle(a0 + da) * 3.0
		# (beside him as we see it, rather than between us and him)
		if p.x + p.y > hero.world.x + hero.world.y + 2.6 or not mgr.clear(p.x, p.y, 0.42) or not mgr.sees(p, hero.world):
			continue
		sa.h2.go(sa, p, RUN)
		if ready(ql):
			for db in [PI, PI + 0.7, PI - 0.7]:
				var q: Vector2 = hero.world + Vector2.from_angle(a0 + da + db) * 2.3
				if q.x + q.y < hero.world.x + hero.world.y + 1.6 and mgr.clear(q.x, q.y, 0.42):
					ql.h2.go(ql, q, RUN + 1.0)
					break
		return


# --- THE HALL'S LINES ---

func _free_at(p: Vector2) -> bool:
	return mgr.clear(p.x, p.y, 0.3)


func _hang() -> void:
	var mid: Vector2 = sa.world
	for r in mgr.map.rooms:
		if Rect2(r["x"], r["y"], r["w"], r["h"]).has_point(sa.world):
			mid = Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
	# (along the two far sides, that no sheet ever hangs between us and the fight)
	for want in [[Vector2(1.2, -5.6), Vector2(1, 0)], [Vector2(-5.6, 1.2), Vector2(0, 1)], [Vector2(-4.4, -4.4), Vector2(0.7071, -0.7071)]]:
		var u: Vector2 = want[1]
		for in_ in 14:
			var c: Vector2 = mid + (want[0] as Vector2) * (1.0 - in_ * 0.05)
			var a := c - u * LINE_LONG / 2.0
			var b := c + u * LINE_LONG / 2.0
			if _free_at(a) and _free_at(b) and _free_at(c):
				# (the left one of the two first, as we see it)
				if a.x - a.y > b.x - b.y:
					var s := a
					a = b
					b = s
				_line(a, b)
				break
	_marks = _Marks.new()
	_marks.duet = self
	mgr.perils.add_child(_marks)


func _line(a: Vector2, b: Vector2) -> void:
	var c = Cloth.new()
	c.fps = 9.0
	c.warm = true
	c.pleat = 0.75
	mgr.stands.add_child(c)
	lines.append({"a": a, "b": b, "cloth": c, "full": true, "seed": lines.size() * 1.7})
	for p in [a, b]:
		var post := _Post.new()
		post.position = Iso.to_screen(p.x, p.y)
		post.to = Iso.to_screen(b.x, b.y) - post.position if p == a else Vector2.ZERO
		mgr.stands.add_child(post)
		_posts.append(post)


## Where a point of the sheet on line `L` hangs, `u` along it and `v` down it.
func _hung(L: Dictionary, u: float, v: float) -> Vector3:
	var p: Vector2 = (L["a"] as Vector2).lerp(L["b"], 0.05 + 0.9 * u)
	var a := (L["b"] as Vector2) - (L["a"] as Vector2)
	var side := Vector2(-a.y, a.x).normalized()
	var w := clock * 1.6 + float(L["seed"])
	var blow := (sin(u * 11.0 - w) * 0.10 + sin(u * 4.0 - w * 0.6) * 0.09) * v
	p += side * blow
	return Vector3(p.x, p.y, LINE_HIGH - 7.0 * sin(PI * u) - v * (62.0 + 3.0 * sin(u * 9.0 + w)) )


func _wave(dt: float) -> void:
	for L in lines:
		if not L["full"]:
			continue
		var c = L["cloth"]
		if c._due - dt <= 0.0:
			for j in Cloth.NV + 1:
				for i in Cloth.NU + 1:
					c.put(i, j, _hung(L, float(i) / Cloth.NU, float(j) / Cloth.NV))
		var m: Vector2 = ((L["a"] as Vector2) + (L["b"] as Vector2)) / 2.0
		c.lay(m.x + m.y, dt)


# --- THE SHEET COMES DOWN ---

func _begin_sheet() -> bool:
	var best := -1
	var far := 11.0
	for i in lines.size():
		if not lines[i]["full"]:
			continue
		var d: float = sa.world.distance_to(_stand_at(lines[i]))
		if d < far:
			far = d
			best = i
	if best < 0:
		return false
	_which = best
	again["sheet"] = AGAIN
	last = "sheet"
	_be("to_line")
	sa.h2.go(sa, _stand_at(lines[best]), RUN)
	return true


## Where he stands to cut it: before its middle, on the hall's side of it, a claw's length off.
func _stand_at(L: Dictionary) -> Vector2:
	var m: Vector2 = ((L["a"] as Vector2) + (L["b"] as Vector2)) / 2.0
	var a := (L["b"] as Vector2) - (L["a"] as Vector2)
	var side := Vector2(-a.y, a.x).normalized()
	if (side.x + side.y) < 0.0:
		side = -side
	for d in [1.7, 1.4, 2.1]:
		if mgr.clear(m.x + side.x * d, m.y + side.y * d, 0.42):
			return m + side * d
	return m + side


func _to_line() -> void:
	if not up(sa) or t > 3.2:
		_over(1.0)
		return
	if sa.h2.going() or not ready(sa):
		return
	var L: Dictionary = lines[_which]
	var m: Vector2 = ((L["a"] as Vector2) + (L["b"] as Vector2)) / 2.0
	sa.h2.begin(sa, "scraper:cut", hero, (m - sa.world).normalized())
	_be("cut")


func _cutting() -> bool:
	return up(sa) and sa.h2.act != null and sa.h2.doing() == "scraper:cut"


## His shears are shut: the line is through (snipper.gd).
func cut_through() -> void:
	if at != "cut":
		return
	var L: Dictionary = lines[_which]
	L["full"] = false
	_sheet = L["cloth"]
	_sheet.warm = false
	_sheet.pleat = 0.3
	_sheet.fps = 30.0
	_from = _sheet.pts.duplicate()
	_target = hero.world
	_be("falls")


func _falls(dt: float) -> void:
	# (its shadow goes after him a third of a second; then it comes down where it comes down)
	if t < SHEET_FOLLOWS:
		_target = _target.lerp(hero.world, clampf(dt * 14.0, 0.0, 1.0))
	var k := clampf(t / SHEET_FLIES, 0.0, 1.0)
	_lay_flying(_sheet, k, _target)
	if k < 1.0:
		return
	_sound("cloth", 2.0)
	hero.kick(2.0)
	if up(ql) and ql.world.distance_to(_target) < SHEET_R + 0.35 and not ql.h2.aloft(ql):
		told.append("sheet on her")
		_free_sheet()
		ql.h2.begin(ql, "quill:blind", hero, ql.face)
		_over(PLAIN)
	elif hero.alive and hero.world.distance_to(_target) < SHEET_R and not hero.untouched():
		told.append("sheet on him")
		_free_sheet()
		_cover = Cloth.Cover.new()
		_cover.hero = hero
		for m in [sa, ql]:
			if up(m):
				_cover.foes.append(m)
		mgr.stands.get_parent().add_child(_cover)
		_uses = _swings()
		_be("under")
		# (the two draw apart, one to each side of him, and come: he sees which is which by their shadows alone)
		_draw_apart()
	else:
		told.append("sheet on nobody")
		_litter.append([_sheet, 0.0, _sheet.pts.duplicate()])
		_sheet = null
		_over(PLAIN)


func _draw_apart() -> void:
	var was := Vector2.INF
	for w in [[sa, 3.4, 5.0], [ql, 3.6, 5.6]]:
		if not up(w[0]) or not ready(w[0]):
			continue
		var best := Vector2.INF
		var most := -INF
		for i in 12:
			var v := Vector2.from_angle(i * TAU / 12.0)
			var p: Vector2 = hero.world + v * float(w[1])
			if not mgr.clear(p.x, p.y, 0.42) or not mgr.sees(p, hero.world):
				continue
			# (beside him on the picture, and far from the other)
			var good := absf(v.x - v.y) * 1.2 + (minf(5.0, p.distance_to(was)) if was != Vector2.INF else -0.3 * p.distance_to(w[0].world))
			if good > most:
				most = good
				best = p
		if best != Vector2.INF:
			was = best
			w[0].h2.go(w[0], best, w[2])


## She does not stand between us and him: her place is over there, on his far side.
func _tidy(dt: float) -> void:
	_tidied -= dt
	if _tidied > 0.0 or at != "" or not ready(ql) or ql.h2.going():
		return
	if ql.world.x + ql.world.y < hero.world.x + hero.world.y + 0.4:
		return
	_tidied = 2.5
	var away: Vector2 = (sa.world - hero.world).normalized() if up(sa) else Vector2(0.7, -0.7)
	var best := Vector2.INF
	var least := INF
	for i in 10:
		var v := Vector2.from_angle(PI * 0.75 + i * PI / 9.0)
		var p: Vector2 = hero.world + v * 2.4
		if not mgr.clear(p.x, p.y, 0.42) or v.dot(away) > 0.6:
			continue
		var cost := p.distance_to(ql.world) + maxf(0.0, v.dot(away)) * 2.0
		if cost < least:
			least = cost
			best = p
	if best != Vector2.INF:
		ql.h2.go(ql, best, RUN)


## The sheet on its way: torn off its line end by end, up over them, open like a hand, and down.
func _lay_flying(c, k: float, to: Vector2) -> void:
	var W := Cloth.NU + 1
	for j in Cloth.NV + 1:
		for i in W:
			var u := float(i) / Cloth.NU
			var v := float(j) / Cloth.NV
			var a := _from[j * W + i]
			# (the cut end goes first)
			var q := _sm(clampf((k - 0.16 * u) / 0.8, 0.0, 1.0))
			# (flat: along the picture's width, a little in the round)
			var e := Vector2(u * 2.0 - 1.0, v * 2.0 - 1.0)
			var r := 1.0 - 0.16 * absf(e.x * e.y)
			var flat := to + Vector2(e.x * 1.25 + e.y * 1.0, -e.x * 1.25 + e.y * 1.0) * r * SHEET_R * 0.66
			var belly := (1.0 - e.length_squared() * 0.5) * 26.0 * sin(PI * clampf(k * 1.1, 0.0, 1.0))
			var ripple := 7.0 * sin(u * 9.0 + v * 4.0 + k * 9.0) * (1.0 - k)
			var p := Vector2(a.x, a.y).lerp(flat, q)
			var z := lerpf(a.z, 44.0 * (1.0 - _sm((k - 0.72) / 0.28)) + 2.0, q) + 60.0 * sin(PI * q) * (1.0 - 0.3 * v) + belly + ripple
			c.put(i, j, Vector3(p.x, p.y, maxf(0.0, z)))
	c.shadow = 0.0
	c.lay(lerpf(_from[0].x + _from[0].y, to.x + to.y + 1.2, k), 1.0)


func _swings() -> int:
	return int(hero.uses[0]) + int(hero.uses[1]) + 100 * int(hero.uses[2])


func _under(dt: float) -> void:
	var n := _swings() - _uses
	if n >= 100 or hero._act == "lunge":
		_out(true)
		return
	while _cover != null and _cover.cuts < mini(n, 3):
		_cover.slash()
		mgr.sfx.play("flesh_tear", -9.0)
	hero.chill(0.12, 1.0 - UNDER_PACE)
	if n >= 3 or t >= UNDER or not hero.alive or _cover == null or not (up(sa) or up(ql)):
		_out(n >= 3)


func _out(by_him: bool) -> void:
	told.append("out from under after %.1f s%s" % [t, "" if by_him else ", by itself"])
	if _cover != null and is_instance_valid(_cover):
		_cover.throw_off()
	_cover = null
	_sound("cloth", -6.0)
	_over(PLAIN)


func under() -> bool:
	return at == "under"


# --- THE NET ---

const EIGHT := 8

func _clear_run(a: Vector2, u: Vector2, far: float) -> float:
	var d := 0.0
	while d < far:
		if not mgr.clear(a.x + u.x * (d + 0.3), a.y + u.y * (d + 0.3), 0.36):
			return d
		d += 0.3
	return far


func _begin_net() -> bool:
	if not ready(ql):
		return false
	var best := {}
	var least := INF
	for i in EIGHT:
		var u := Vector2.from_angle(i * TAU / EIGHT)
		# (never straight across the picture: the sheet would be seen edge on, and one of them before the other)
		if absf(u.x + u.y) < 0.5:
			continue
		for from in [NET_FROM, NET_FROM - 1.1]:
			for by in [0.0, 0.5, -0.5]:
				var c: Vector2 = hero.world - u * from + left(u) * by
				var s := c - left(u) * NET_HIS
				var q := c + left(u) * NET_HERS
				if not mgr.clear(s.x, s.y, 0.42) or not mgr.clear(q.x, q.y, 0.42) or not mgr.sees(s, hero.world) or not mgr.sees(q, hero.world):
					continue
				var far := minf(_clear_run(s, u, from + NET_PAST), _clear_run(q, u, from + NET_PAST))
				if far < from + 0.8:
					continue
				# (the shorter way for both; and rather toward us than away)
				var cost: float = maxf(sa.world.distance_to(s), ql.world.distance_to(q) * 0.7) - 0.25 * far - 2.2 * (u.x + u.y) + absf(by) * 0.6 + (NET_FROM - from) * 0.8
				if cost < least:
					least = cost
					best = {"u": u, "s": s, "q": q, "far": far}
	if best.is_empty():
		return false
	_net = best
	_net["gone"] = 0.0
	# (never where he stands: a good step to one side of him)
	var c: Vector2 = (best["s"] as Vector2) + left(best["u"]) * NET_HIS
	var him: float = (hero.world - c).dot(left(best["u"]))
	var by := 1.05 if randf() < 0.5 else -1.05
	_net["patch"] = him + by if absf(him + by) < 1.2 else him - by
	_net["done"] = 0
	again["net"] = AGAIN
	last = "net"
	_be("to_net")
	sa.h2.go(sa, best["s"], RUN + 0.8)
	ql.h2.go(ql, best["q"], RUN + 1.6)
	return true


func _to_net() -> void:
	if not up(sa) or not up(ql) or t > 2.6:
		_stop_going()
		_over(1.0)
		return
	if sa.h2.going() or ql.h2.going() or not ready(sa) or not ready(ql):
		return
	var u: Vector2 = _net["u"]
	sa.h2.begin(sa, "scraper:net", hero, u)
	ql.h2.begin(ql, "quill:net", hero, u)
	var c = Cloth.new()
	mgr.stands.add_child(c)
	c.shadow = 0.36
	_sheet = c
	_sound("tight", -5.0)
	_be("net")


func _stop_going() -> void:
	for m in [sa, ql]:
		if up(m):
			m.h2.stop_going()


func _netting(m, id: String) -> bool:
	return up(m) and m.h2.act != null and m.h2.doing() == id and m.frozen_t <= 0.0 and m.stun_t <= 0.0 and m.stagger_t <= 0.0


## Where the sheet's two ends are held: his shears' points, her needle's (tiles, and dots up).
func net_ends() -> Array:
	var i := clampi(int(float(sa.h2.act["t"]) if sa.h2.act != null else 0.0) * 24, 0, At.CLAW_NET.size() - 1)
	if sa.h2.act != null:
		i = clampi(int(A1.act_clock(sa.h2.acts()[sa.h2.act["i"]], sa.h2.act["t"]) * 24.0), 0, At.CLAW_NET.size() - 1)
	var u: Vector2 = _net["u"]
	var a: Vector3 = At.CLAW_NET[i]
	var b: Vector3 = At.POINT_NET[i]
	var pa: Vector2 = sa.world + u * a.x + left(u) * a.y
	var pb: Vector2 = ql.world + u * b.x + left(u) * b.y
	return [Vector3(pa.x, pa.y, a.z), Vector3(pb.x, pb.y, b.z)]


func _run_net(dt: float) -> void:
	if not _netting(sa, "scraper:net") or not _netting(ql, "quill:net"):
		# (one of them stopped: the sheet falls between them)
		for m in [sa, ql]:
			if up(m) and m.h2.act != null and m.h2.doing() in ["scraper:net", "quill:net"]:
				m.h2.let_go(m)
		_drop(_sheet)
		_sheet = null
		_over(2.0)
		return
	var u: Vector2 = _net["u"]
	var ends := net_ends()
	_lay_net(ends)
	if t < NET_TAUT:
		return
	var a := Vector2(ends[0].x, ends[0].y)
	var b := Vector2(ends[1].x, ends[1].y)
	var before: float = (hero.world - (a + b) / 2.0).dot(u)
	var go := minf(NET_PACE * dt, float(_net["far"]) - float(_net["gone"]))
	for m in [sa, ql]:
		m.world += u * go
	_net["gone"] = float(_net["gone"]) + go
	var way := b - a
	var along: float = (hero.world - a).dot(way) / maxf(way.length_squared(), 0.01)
	if int(_net["done"]) == 0 and before <= go + 0.22 and before > -0.7 and along > -0.02 and along < 1.02:
		var off: float = absf(along * way.length() - way.length() / 2.0 - float(_net["patch"]))
		if off <= PATCH_HALF:
			_through()
			return
		if A1.open_to(hero) and not hero.untouched():
			_caught(u)
			return
		# (over it with a dash: it goes on without him)
		_net["done"] = 1
	if float(_net["gone"]) >= float(_net["far"]) - 0.01:
		told.append("net past him")
		for m in [sa, ql]:
			m.h2.let_go(m)
		_drop(_sheet)
		_sheet = null
		_over(PLAIN)


func boss_ready() -> bool:
	return up(sa) and up(ql) and sa.h2.act != null and ql.h2.act != null


func _lay_net(ends: Array) -> void:
	var a: Vector3 = ends[0]
	var b: Vector3 = ends[1]
	var u: Vector2 = _net["u"]
	var on := clampf((t - NET_TAUT) / 0.2, 0.0, 1.0)
	var out := _sm(t / 0.34)
	var wide := Vector2(a.x, a.y).distance_to(Vector2(b.x, b.y))
	for j in Cloth.NV + 1:
		for i in Cloth.NU + 1:
			var k := float(i) / Cloth.NU
			var v := float(j) / Cloth.NV
			var p := a.lerp(b, k)
			var bow := sin(PI * k)
			var blow := (0.62 * on * (0.35 + 0.65 * v) + 0.09 * sin(k * 17.0 + t * 21.0) * v) * bow
			var q := Vector2(p.x, p.y) - u * blow
			var z := lerpf(p.z, minf(a.z, b.z) + 4.0, bow * 0.35) - (15.0 - 9.0 * minf(1.0, t / NET_TAUT)) * bow - v * out * (54.0 + 3.0 * sin(k * 15.0 + t * 17.0))
			_sheet.put(i, j, Vector3(q.x, q.y, maxf(1.0, z)))
	var mid := 0.5 + float(_net["patch"]) / maxf(wide, 0.1)
	_sheet.patch = Vector2(mid - PATCH_HALF / wide, mid + PATCH_HALF / wide)
	var c := (Vector2(a.x, a.y) + Vector2(b.x, b.y)) / 2.0 - u * 0.3 * on
	_sheet.lay(c.x + c.y, 1.0)


## Through the patch: it tears; the two are snatched together by what they hold, and lie tied up in it.
func _through() -> void:
	told.append("through the patch")
	_net["done"] = 1
	mgr.sfx.play("flesh_tear", -5.0)
	_sound("cloth", -5.0)
	_rags(hero.world, 14)
	_free_sheet()
	var c: Vector2 = (sa.world + ql.world) / 2.0 + (_net["u"] as Vector2) * 0.5
	var l := left(_net["u"])
	for m in [sa, ql]:
		m.h2.let_go(m)
	sa.h2.a1["to"] = c - l * 0.85
	ql.h2.a1["to"] = c + l * 0.75
	sa.h2.begin(sa, "scraper:tied", hero, l)
	ql.h2.begin(ql, "quill:tied", hero, -l)
	_sound("shell", -3.0)
	hero.kick(4.0)
	_be("tied")


func _caught(u: Vector2) -> void:
	told.append("caught in the net")
	_net["done"] = 1
	_free_sheet()
	_wrap = 0.85
	_wrapped = _Wrap.new()
	_wrapped.hero = hero
	mgr.stands.add_child(_wrapped)
	ql.fear_move = "net"
	ql.h2.blow(ql, hero, 1.0 * weight(ql), false)
	ql.fear_move = ""
	hero.knock(u, 2.4)
	hero.root_by_meld(0.6)
	hero.kick(5.0)
	_sound("cloth", -2.0)
	for m in [sa, ql]:
		m.h2.let_go(m)
	_over(PLAIN)


func _free_sheet() -> void:
	if _sheet != null and is_instance_valid(_sheet):
		_sheet.queue_free()
	_sheet = null


func _step_wrap(dt: float) -> void:
	if _wrapped == null:
		return
	_wrap -= dt
	if _wrap <= 0.0 or not hero.alive:
		if is_instance_valid(_wrapped):
			_wrapped.queue_free()
			_rags(hero.world, 8)
		_wrapped = null


# --- WHAT IS LEFT LYING ---

## A sheet let go of: it falls together where it is, lies, and is soaked away.
func _drop(c) -> void:
	if c != null and is_instance_valid(c):
		_litter.append([c, 0.0, c.pts.duplicate()])


func _step_litter(dt: float) -> void:
	var keep: Array = []
	for L in _litter:
		var c = L[0]
		if not is_instance_valid(c):
			continue
		L[1] = float(L[1]) + dt
		var k: float = L[1]
		if k > 3.4:
			c.queue_free()
			continue
		if k < 0.45:
			var mid := Vector2.ZERO
			for p in c.pts:
				mid += Vector2(p.x, p.y)
			mid /= c.pts.size()
			var src: PackedVector3Array = L[2]
			for n in src.size():
				var p := src[n]
				var f := _sm(k / 0.4)
				var g := Vector2(p.x, p.y).lerp(mid, 0.28 * f)
				c.pts[n] = Vector3(g.x, g.y, lerpf(p.z, 4.0 + 3.0 * sin((n % (Cloth.NU + 1)) * 0.62 + (n / (Cloth.NU + 1)) * 0.5), f))
			c.patch = Vector2(2.0, 2.0)
			c.shadow = 0.0
			c.lay(mid.x + mid.y - 0.6, 1.0)
		c.alpha = clampf((3.4 - k) / 0.9, 0.0, 1.0)
		if c.alpha < 1.0:
			c.queue_redraw()
		keep.append(L)
	_litter = keep


func _rags(at_: Vector2, n: int) -> void:
	var r := _Rags.new()
	r.n = n
	r.position = Iso.to_screen(at_.x, at_.y)
	mgr.stands.add_child(r)


## One of them falls, or all is over: nothing of what they were at together is left hanging in the air.
func fell(m) -> void:
	_stop_going()
	if _cover != null and is_instance_valid(_cover):
		_cover.throw_off()
	_cover = null
	if at == "net":
		_drop(_sheet)
	elif at == "falls" and _sheet != null:
		_drop(_sheet)
	_sheet = null
	var o = ql if m == sa else sa
	if up(o) and o.h2.act != null and o.h2.doing() in ["scraper:net", "quill:net"]:
		o.h2.let_go(o)
	_over(PLAIN)


func done() -> void:
	for x in _posts:
		if is_instance_valid(x):
			x.queue_free()
	for L in lines:
		if is_instance_valid(L["cloth"]):
			L["cloth"].queue_free()


## Their sounds, by what they are; made ones take their places here (docs/audit/2026-12-23/pair/sounds.json).
const SOUNDS := {"snip": ["scraper_claw", -5.0, 1.35], "cloth": ["owl_ruffle", -2.0, 0.8], "tight": ["gust", -8.0, 1.5], "shell": ["slam", -9.0, 0.8], "up": ["gust", -9.0, 0.9]}
var heard: Array = []
var _heard_at := -9.0

func _sound(name: String, db := 0.0) -> void:
	# (at most one of them in a quarter of a second)
	if clock - _heard_at < 0.25:
		return
	_heard_at = clock
	var s: Array = SOUNDS[name]
	mgr.sfx.play(s[0], float(s[1]) + db * 0.5)
	if mgr.sfx.last_player != null:
		mgr.sfx.last_player.pitch_scale = s[2]
	heard.append([clock, name, s[0], float(s[1]) + db * 0.5])


# --- WHAT IS DRAWN OF IT ---

## Flat on the floor: the falling sheet's shadow; the shadow of the shears that go back to cut.
class _Marks extends Node2D:
	const Iso2 := preload("res://scripts/iso.gd")
	var duet

	func _draw() -> void:
		if duet.at == "falls":
			var k: float = clampf(duet.t / duet.SHEET_FLIES, 0.0, 1.0)
			var pts := PackedVector2Array()
			var R: float = duet.SHEET_R * (0.5 + 0.55 * k)
			for i in 40:
				var a := i * TAU / 40.0
				var r := R * (1.0 + 0.05 * sin(a * 7.0 + 1.0) + 0.04 * sin(a * 11.0 + duet.t * 9.0))
				var w: Vector2 = duet._target + Vector2(cos(a), sin(a)) * r
				pts.append(Iso2.to_screen(w.x, w.y).round())
			draw_colored_polygon(pts, Color(0.08, 0.05, 0.22, 0.18 + 0.42 * k))
		var m = duet.sa
		if duet.up(m) and m.h2.act != null and m.h2.doing().begins_with("scraper:snip"):
			_shears(m)

	## The shears' own shadow runs out over the ground to where they will shut.
	func _shears(m) -> void:
		var t: float = m.h2.act["t"]
		var S = m.h2
		if t >= S.HIT:
			return
		var k := clampf(t / S.HIT, 0.0, 1.0)
		var u: Vector2 = m.face
		var l: Vector2 = duet.left(u) * float(m.h2.side())
		var far := lerpf(1.9, 3.5, k * k)
		var gap := 0.5 * (1.0 - 0.5 * k)
		for s in [1.0, -1.0]:
			var pts := PackedVector2Array()
			for q in [Vector2(1.2, 0.36), Vector2(lerpf(1.2, far, 0.45), 0.30 + s * (gap + 0.16)), Vector2(far, 0.28 + s * gap * 0.55), Vector2(lerpf(1.2, far, 0.5), 0.30 + s * gap * 0.32)]:
				var w: Vector2 = m.world + u * q.x + l * q.y
				pts.append(Iso2.to_screen(w.x, w.y).round())
			if Geometry2D.triangulate_polygon(pts).size() > 0:
				draw_colored_polygon(pts, Color(0.08, 0.04, 0.2, 0.2 + 0.4 * k))


## A line's post; from the first of the two the line goes to the other.
class _Post extends Node2D:
	const HIGH := 95.0
	var to := Vector2.ZERO

	func _draw() -> void:
		draw_line(Vector2(0, 0), Vector2(0, -HIGH) * 0.3 + Vector2(HIGH * 0.42, HIGH * 0.5), Color(0.08, 0.05, 0.22, 0.4), 4.0)
		draw_rect(Rect2(-2, -HIGH, 5, HIGH), Color("30224a"))
		draw_rect(Rect2(-1, -HIGH, 2, HIGH), Color("7c5a66"))
		draw_rect(Rect2(-3, -HIGH - 3, 7, 4), Color("4a3458"))
		if to != Vector2.ZERO:
			var was := Vector2(0, -HIGH + 2)
			for i in range(1, 13):
				var k := i / 12.0
				var p := Vector2(0, -HIGH + 2).lerp(to + Vector2(0, -HIGH + 2), k) + Vector2(0, 7.0 * sin(PI * k))
				draw_line(was, p, Color("2a1e40"), 2.0)
				was = p


## He is wrapped up in it.
class _Wrap extends Node2D:
	const Cl := preload("res://scripts/act2/pair/cloth.gd")
	var hero
	var age := 0.0

	func _process(dt: float) -> void:
		age += dt
		if hero != null and is_instance_valid(hero):
			position = hero.position + Vector2(0, 1)
		queue_redraw()

	func _draw() -> void:
		for i in 4:
			var y := -14.0 - i * 13.0
			var tilt := (7.0 if i % 2 else -7.0) + 2.0 * sin(age * 25.0 + i)
			var w := 19.0 - absf(i - 1.4) * 2.0
			var p := PackedVector2Array([Vector2(-w, y - tilt - 6), Vector2(w, y + tilt - 6), Vector2(w, y + tilt + 7), Vector2(-w, y - tilt + 7)])
			draw_colored_polygon(p, Cl.LINEN[4 + i % 2])
			draw_line(p[0], p[1], Cl.LINEN[6], 2.0)
			draw_line(p[3], p[2], Cl.LINEN[2], 2.0)
			draw_line(p[1], p[2], Cl.RIM, 1.0)
			draw_line(p[0], p[3], Cl.RIM, 1.0)


## Scraps torn off and flying.
class _Rags extends Node2D:
	const Cl := preload("res://scripts/act2/pair/cloth.gd")
	var n := 12
	var age := 0.0

	func _process(dt: float) -> void:
		age += dt
		if age > 0.8:
			queue_free()
		queue_redraw()

	func _draw() -> void:
		for i in n:
			var a := i * 2.399
			var v := 50.0 + 70.0 * fposmod(i * 0.618, 1.0)
			var p := Vector2(cos(a) * v * age * 1.3, sin(a) * v * age * 0.6 - 34.0 - 95.0 * age + 190.0 * age * age)
			var big := 5.0 + 5.0 * fposmod(i * 0.414, 1.0)
			var f := cos(age * 14.0 + i)
			var col: Color = Cl.GOLD[2 + i % 2] if i % 3 == 0 else Cl.LINEN[4 + i % 3]
			draw_colored_polygon(PackedVector2Array([p, p + Vector2(big, -2.0 * f - 2.0), p + Vector2(big + 2.0, 3.0 * f + 3.0), p + Vector2(1.0, 4.0 + f)]), Color(col, clampf((0.8 - age) / 0.25, 0.0, 1.0)))
