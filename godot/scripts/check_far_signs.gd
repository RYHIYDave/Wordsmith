## THE SIGNS OF SIX BOSSES, SEEN FROM FAR (`--only=farsigns --newfights=<fight> --boss=<kind> --farsigns=1 --placesanew=all --bossintros=0 --shots=<ABS dir> --phone=1266x585
## --touch=1`; tools/far_signs.sh): the Ranger stands six to eight tiles off, each move that strikes a place on the floor is begun, the world is stopped at half its warning
## (`--at=0.5`, or several: 0.2,0.5,0.95) and pictured: <boss>_<move>_<at>_a.png as the phone shows it, _b.png the same picture without boss and hero.
## COVERED: every quarter tile of floor in the picture is asked whether this blow strikes it (the fight's own numbers) and whether the sign changes what is seen there.
## `--pose=slam,towed`: these only. `--way=1,-1`: where the hero stands from him.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Signs := preload("res://scripts/boss_signs.gd")
const CO := preload("res://scripts/chained.gd")

## [the move, the seconds of its clock its warning is there, how far off the hero is, the way he stands from the boss]
const MOVES := {
	"chained": [["slam", 0.12, 0.98, 7.0, Vector2(1, 0.1)], ["towed", 0.05, 0.8, 7.0, Vector2(1, 0.25)], ["sweep", 0.05, 1.4, 7.0, Vector2(1, -0.35)]],
	"ratking": [["shake", 0.75, 1.42, 7.0, Vector2(1, -0.2)], ["roll", 0.0, 1.0, 7.0, Vector2(0.55, 1)], ["string", 0.0, 0.8, 6.2, Vector2(1, -0.3)], ["star", 2.0, 3.12, 6.4, Vector2(1, -0.6)], ["tower", 0.0, 1.95, 6.2, Vector2(1, 0.25)]],
	"princess": [["spear", 0.0, 0.62, 6.6, Vector2(1, 0.3)], ["burst", 0.0, 1.0, 6.4, Vector2(1, 0.2)], ["leap", 0.0, 0.86, 7.0, Vector2(1, 0.3)], ["arrow", 3.27, 4.6, 7.0, Vector2(1, 0.35)]],
	"queen": [["drop", 0.95, 3.2, 7.0, Vector2(1, -0.55)], ["gust", 0.27, 1.07, 5.4, Vector2(1, -0.2)], ["rake", 0.27, 1.07, 2.6, Vector2(1, -0.2)]],
	"stoker": [["slam", 0.0, 0.7, 2.6, Vector2(1, 0.3)], ["blowout", 0.0, 1.3, 6.0, Vector2(1, 0.3)], ["engine", 0.0, 0.8, 6.0, Vector2(1, 0.3)]],
	"moth": [["swarm", 0.3, 1.5, 7.0, Vector2(1, 0.3)], ["eyes", 0.3, 1.4, 7.0, Vector2(1, 0.3)], ["stab", 0.0, 0.55, 6.0, Vector2(1, 0.3)]],
}
const FLOOR := {"chained": 3, "stoker": 3, "queen": 7, "ratking": 12, "princess": 16, "moth": 20}

var M
var h
var B
var R
var dir := ""
var kind := ""
var _home := Vector2.ZERO


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = M._arg("boss")
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "ranger"
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, FLOOR[kind]))
	M.loot.derive()
	if kind == "chained":
		M.loot.furnace = "out"
	M.go_to("floor%d" % FLOOR[kind], "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and str(m.kind) == kind:
			B = m
	if B == null or B.h2 == null:
		print("FARSIGNS WRONG: no %s" % kind)
		return
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != B and str(m.kind) != "pswan":
			M._monsters.take_off(m)
	if M.sight != null:
		M.sight.see_all()
	if M._touch != null:
		M._touch.set_process(false)
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	h.walked = 9999.0
	h.unhurt = true
	R = B.h2
	B.waits = false
	B.words = []
	B.carries = []
	_home = _middle()
	B.world = _home
	h.world = _home + Vector2(5, 1)
	h._place()
	if kind == "ratking":
		# (none of the quests' pieces that lie about)
		preload("res://scripts/quest_guard.gd").QUEST_PIECE_GUARD = false
		for q in [M.quest1115, M.quest1620]:
			q._jar = null
			if q._jar_name != null and is_instance_valid(q._jar_name):
				q._jar_name.hide()
	if B.state == "sleep":
		B.wake_up()
	await _calm(2.0)
	for c in M.get_tree().root.find_children("*", "CanvasLayer", true, false):
		c.visible = false
	var ats: Array = Array(M._arg("at").split(",", false)).map(func(q): return float(q)) if M._arg("at") != "" else [0.5]
	for q in MOVES[kind]:
		if M._arg("pose") != "" and not q[0] in M._arg("pose").split(","):
			continue
		await _one(q, ats)
	print("FARSIGNS done %s" % kind)


func _middle() -> Vector2:
	match kind:
		"chained":
			return R.post if R.post != Vector2.INF else B.world
		"moth":
			var T: Dictionary = M.map.land["tower"]["top"]
			return Vector2(float(T["cx"]), float(T["cy"]))
		"stoker":
			var A: Dictionary = M.map.arena["room"]
			return Vector2(float(A["x"]) + float(A["w"]) / 2.0 - 2.5, float(A["y"]) + float(A["h"]) / 2.0)
	for r in M.map.rooms:
		if str(r["kind"]) == "boss" and Rect2(r["x"], r["y"], r["w"], r["h"]).grow(1.0).has_point(B.world):
			return Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0) if kind != "queen" else B.world
	return B.world


## Nothing begun, everything of the last one over; he at his place.
func _calm(secs: float) -> void:
	var t := 0.0
	while t < secs:
		_hush()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	M._speech = null


func _hush() -> void:
	h.life = h.max_life
	B.life = maxf(B.life, 1.0)
	B._cd = 9.0
	for q in ["rest"]:
		if R.get(q) != null:
			R.set(q, 99.0)
	if R.get("cds") is Array:
		for k in R.cds.size():
			R.cds[k] = 99.0
	if kind == "chained":
		R._away = 0.0


func _one(q: Array, ats: Array) -> void:
	var id: String = q[0]
	var way: Vector2 = (q[4] as Vector2).normalized()
	if M._arg("way") != "":
		way = Vector2(float(M._arg("way").split(",")[0]), float(M._arg("way").split(",")[1])).normalized()
	_ready_for(id)
	var at_him: Vector2 = _home + way * float(q[3])
	var t := 0.0
	while t < 1.3:
		_hush()
		if kind != "moth":
			B.world = _home
		B.face = way
		h.world = M._free_near(at_him)
		h._place()
		h._turn(-way)
		if kind == "ratking":
			R.heap.become("pile")
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	if kind == "princess":
		B.world = _home
	_start(id)
	var i := 0
	var was := -1.0
	var stuck := 0.0
	while i < ats.size() and stuck < 6.0:
		h.life = h.max_life
		h.world = M._free_near(at_him) if not kind == "moth" else h.world
		h._place()
		await M.get_tree().process_frame
		stuck += M.get_process_delta_time()
		var c := _clock(id)
		if c < was - 0.2 or c < 0.0:
			print("FARSIGNS WRONG: %s %s broke off at %.2f" % [kind, id, was])
			break
		was = c
		if c >= lerpf(q[1], q[2], ats[i]) - 0.01:
			await _picture(id, ats[i], c)
			i += 1
	_stop()
	await _calm(0.5)


## (the life and the shape he has where this move is his)
func _ready_for(id: String) -> void:
	match kind:
		"chained":
			var want := 0 if id == "sweep" else 2
			if want == 2 and R.form != 2:
				R.fell = 0.0
				R.form = 2
				R._become(B, "chained2")
				B.life = B.max_life * 0.6
			_home = R.mid + Vector2(-1.5, 0.5)
		"ratking":
			B.life = B.max_life
		"princess":
			B.life = B.max_life * 0.9
		"stoker":
			R.fierce = false
			B.life = B.max_life * (0.45 if id == "blowout" else 1.0)
		"moth":
			if R.stage != (3 if id in ["swarm", "eyes"] else 2):
				R.stage = 3 if id in ["swarm", "eyes"] else 2
				B.life = B.max_life * (0.3 if R.stage == 3 else 0.6)
				R._last_life = B.life
				R.hour = R.HOUR[R.stage]


func _start(id: String) -> void:
	match kind:
		"chained":
			R._start(B, id, h)
		"ratking":
			R.go(B, id)
		"stoker":
			R._start(B, R.MOVES.find_custom(func(a): return a["id"] == id), h)
		"queen":
			R.start_act(B, R.acts(), R.acts().find_custom(func(a): return a["id"] == "queen:" + id), h)
		"princess":
			var A: Array = R.acts()
			if id == "leap":
				R._plan("ride")
				R.a1["ri"] = 1
				R.a1["rn"] = 99
				R._lap_of(B)
				for s in R.birds():
					s.h2.order("ride")
				R.a1["rn"] = int(R.RIDE["laps"])
			R.start_act(B, A, A.find_custom(func(a): return a["id"] == "princess:" + id), h)
		"moth":
			R.go(B, id)


func _stop() -> void:
	match kind:
		"chained":
			R._end(B, 9.0)
			h.held = 0.0
		"ratking":
			R.go(B, "")
			R.heap.become("pile")
		"princess":
			R.act = null
			B.state = "chase"
			R.a1["ri"] = 0
			R._home()
		"queen":
			pass


func _clock(id: String) -> float:
	match kind:
		"ratking":
			return R.t if R.move == id else -1.0
		"moth":
			return R.t if R.move == id else -1.0
		"princess":
			if id in ["arrow", "burst"]:
				return R.plan_t
			if id == "spear":
				_spear += M.get_process_delta_time() if R.act != null or _spear > 0.0 else 0.0
				return _spear
	return float(R.act["t"]) if R.act != null else -1.0


var _spear := 0.0


## Whether this blow strikes one who stands at `p`, by the fight's own numbers.
func _struck(id: String, p: Vector2) -> bool:
	var o: Vector2 = B.world
	var d: Vector2 = p - o
	match kind + ":" + id:
		"chained:slam":
			return R.slammed(B, p, 0.0)
		"chained:towed":
			return d.length() > 1.3 and d.length() < clampf(h.world.distance_to(o), float(R.TOWED["r"]), float(R.TOWED["out"])) + float(R.TOWED["band"])
		"chained:sweep":
			return d.length() > float(R.SWEEP["near"]) and R.between(o, p, 0.75) == null
		"ratking:shake":
			return Signs.now != null and is_instance_valid(Signs.now) and Signs.now.has_method("under_a_rat") and Signs.now.under_a_rat(p)
		"ratking:roll":
			var f: Vector2 = R.K.get("dir", B.face)
			return d.dot(f) > -0.5 and absf(d.dot(f.orthogonal())) <= float(R.ROLL["half"][R.size]) and d.dot(f) < Signs.open_way(B, o, f, 15.0) + 0.5
		"ratking:string":
			return d.length() >= float(R.STRING["near"]) and d.length() <= float(R.STRING["reach"][R.size]) + 0.3
		"ratking:star":
			return d.length() <= float(R.STAR["blow"])
		"ratking:tower":
			var f := Vector2.from_angle(R.heap.yaw)
			return d.dot(f) > -0.5 and d.dot(f) < float(R.Heap.HIGH[R.size]) + 0.6 and absf(d.dot(f.orthogonal())) <= float(R.TOWER["half"][R.size])
		"queen:drop":
			return d.length() <= 2.8
		"queen:gust":
			return R.gust_strikes(d.dot(B.face), d.dot(B.face.orthogonal()))
		"queen:rake":
			return R.rake_strikes(d.dot(B.face), d.dot(B.face.orthogonal()))
		"stoker:blowout":
			var f := d.normalized()
			return d.length() > 0.5 and d.length() < R.reach(B, o, f) + 0.1
		"stoker:slam":
			var f: Vector2 = R.act["way"]
			var T: Array = R.table(R.act["list"])["blade"][21]
			return d.dot(f) > float(T[1]) - 1.05 and d.dot(f) < float(T[2]) + 0.18 and absf(d.cross(f)) < R.FLAT + 0.18
	if Signs.now != null and is_instance_valid(Signs.now) and Signs.now.has_method("strikes"):
		return Signs.now.strikes(id, p)
	return false


func _shot() -> Image:
	for i in 3:
		await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	return M.get_viewport().get_texture().get_image()


func _picture(id: String, at: float, c: float) -> void:
	M.get_tree().paused = true
	var name := "%s/%s_%s_%02d" % [dir, kind, id, roundi(at * 100.0)]
	var a: Image = await _shot()
	a.save_png(name + "_a.png")
	var off := _figures()
	for n in off:
		n.visible = false
	for n in M.find_children("*", "Node2D", true, false):
		if n.get_script() != null and str(n.get_script().resource_path).ends_with("shadows.gd"):
			n.queue_redraw()
	# (the floor drawn again without them: a hidden rat still lay on it with its own small shadow, and the measure took that for the sign)
	Signs.redraw(M._monsters.perils)
	var b: Image = await _shot()
	b.save_png(name + "_b.png")
	Signs.mute = true
	Signs.redraw(M._monsters.perils)
	var no: Image = await _shot()
	Signs.mute = false
	Signs.redraw(M._monsters.perils)
	# (which of the floor is to be seen at all: a sheet of one colour laid on it, under all that stands)
	var sheet := Polygon2D.new()
	sheet.polygon = PackedVector2Array([Vector2(-1500, -1500), Vector2(1500, -1500), Vector2(1500, 1500), Vector2(-1500, 1500)])
	sheet.position = Iso.to_screen(h.world.x, h.world.y)
	sheet.color = Color(0, 1, 0)
	M._monsters.perils.add_child(sheet)
	var bare: Image = await _shot()
	sheet.free()
	# (what of the struck floor the sign is on)
	var all := 0
	var on := 0
	var beside := 0
	var out := 0
	var T: Transform2D = M._monsters.perils.get_global_transform_with_canvas()
	var mask := Image.create(b.get_width(), b.get_height(), false, Image.FORMAT_RGB8)
	var o: Vector2 = h.world
	for y in range(-52, 52):
		for x in range(-52, 52):
			var p := (o * 4.0).floor() / 4.0 + Vector2(x, y) * 0.25 + Vector2(0.125, 0.125)
			if not (M.map.walkable(floori(p.x), floori(p.y)) if kind == "queen" else M.map.open_at(floori(p.x), floori(p.y))):
				continue
			var s := T * Iso.to_screen(p.x, p.y)
			if s.x < 8 or s.y < 8 or s.x > b.get_width() - 9 or s.y > b.get_height() - 9:
				continue
			var hits := _struck(id, p)
			var g: Color = bare.get_pixel(int(s.x), int(s.y))
			if g.g < g.r + 0.12 or g.g < g.b + 0.12 or g.is_equal_approx(b.get_pixel(int(s.x), int(s.y))):
				continue
			var n := 0
			for j in range(-3, 4, 2):
				for i in range(-6, 7, 2):
					var u: Color = b.get_pixel(int(s.x) + i, int(s.y) + j)
					var v: Color = no.get_pixel(int(s.x) + i, int(s.y) + j)
					if absf(u.r - v.r) + absf(u.g - v.g) + absf(u.b - v.b) > 0.09:
						n += 1
			var seen := n >= 7
			all += int(hits)
			on += int(hits and seen)
			out += int(not hits)
			beside += int(seen and not hits)
			for j in range(-2, 3):
				for i in range(-4, 5):
					mask.set_pixel(int(s.x) + i, int(s.y) + j, Color(0.9 if hits else 0.15, 0.9 if seen else 0.15, 0.15))
	mask.save_png(name + "_m.png")
	print("FARSIGNS %s %s at %.2f s (%d of 100 of its warning), hero %.1f off: covered %d of 100 of what is struck (%d quarter tiles); %d beside it" % [kind, id, c, roundi(at * 100), h.world.distance_to(B.world), roundi(100.0 * on / maxf(1.0, all)), all, beside])
	for n in off:
		if is_instance_valid(n):
			n.visible = true
	M.get_tree().paused = false


## What is taken out of the second picture: the two of them, and what is a part of him.
func _figures() -> Array:
	var out: Array = [h, B]
	match kind:
		"chained":
			for k in R.fx._spr:
				if str(k).rstrip("0123456789") in ["g", "c", "n", "l", "lh", "stone"]:
					out.append(R.fx._spr[k])
		"ratking":
			var H = R.heap
			for r in H.rats + [H.king]:
				out.append(r.n)
			for j in H.jars:
				out.append(j["s"])
			out.append_array([H.knot, H.crown])
		"princess":
			for s in R.birds():
				out.append(s)
	return out.filter(func(n): return n != null and n is CanvasItem and is_instance_valid(n) and n.visible)
