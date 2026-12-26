## THE PAIR PAINTED ANEW, IN THE RUNNING GAME (`--only=pairpainted --pairanew=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 13, their ground.
##   `--what=poses`  each of their moves begun and pictured at the seconds POSES says, the hero before them; the sheet, the sewing; both deaths (`--pose=<name>`: one)
##   `--what=look`   the two and the hero side by side, standing (with `--pairanew=0` for today's); `--burn=1`: burning, poisoned, chilled
##   `--what=sides`  blade and torn cloth side by side: `--pose=snap|scour|stab` from six ways it may face (two of them midway between two of its painted
##     sides, the worst there is), some ten pictures a second round the blow; cut to what is round it: sides_<move>_<way>_<n>.png
##   `--what=bare`   the hall with nobody in it, from nine places (tools/pair_fight_drawn.ts paints over them)
##   `--what=fields` the clouds' shade elsewhere on this floor: five places of the way, a cloud's rim over the middle of the picture (fields_<n>.png)
##   `--what=signs`  the ground each move marks, against the ground it strikes: a picture at half its warning (sign_<move>.png), and the hero set down at random within a tile of the mark's rim, in
##     and out of it, `--tries=40` times a move, the move played: is he struck where it is marked, and only there (faster with --headless and `--pictures=0`)
##   `--what=marks [--at=rip,net]`  each of their signs at a quarter, a half and its last moment; `_room`: the same moment without the two and the hero, `_none`: without the sign too, `_in.json`: the
##                   places that will be struck (tools/sign_covers.py reads them)
##   `--what=fight`  a real fight, all three lives real, the hero played by `_play`: `--secs=70`. Prints PAIRFIGHT lines. For a film: `--frames=<dir>` keeps
##     every picture as the phone shows it, the sound from --write-movie. `--hold=1`: neither falls before each of their moves has been seen
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const SR := preload("res://scripts/act2/scraper.gd")
const QL := preload("res://scripts/act2/quill.gd")
const Pair := preload("res://scripts/pair_anew.gd")
const Bare := preload("res://scripts/bare_film.gd")

## [name, whose, act, seconds into it, where the hero stands from it (tiles)]
const POSES := [
	["snap", "scraper", 0, [0.36, 0.47, 0.51, 0.62], Vector2(3.4, 0.3)], ["scour", "scraper", 2, [0.86, 0.96, 1.03, 1.2, 1.45, 1.8], Vector2(3.0, 0.9)],
	["rush", "scraper", 1, [0.5, 0.68, 0.85, 1.05, 1.3], Vector2(4.4, 0.2)], ["stab", "quill", 0, [0.44, 0.56, 0.62, 0.86], Vector2(2.4, 0.0)],
	["lines", "quill", 1, [0.55, 0.8, 1.12, 1.45, 1.7, 2.1], Vector2(3.3, 0.6)],
]

var M
var h
var boss
var quill
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var what: String = M._arg("what") if M._arg("what") != "" else "poses"
	M.set_class(M._arg("hero") if M._arg("hero") != "" else "warrior", true)
	Save.restore_run(M, M.trial_run(M._arg("hero") if M._arg("hero") != "" else "warrior", 13))
	M.loot.derive()
	M.go_to("floor13", "down")
	await M._wait(1.5)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "scraper":
			boss = m
		if is_instance_valid(m) and m.kind == "quill":
			quill = m
	if boss == null or quill == null:
		print("PAIRPAINTED WRONG: no pair")
		return
	if M._touch != null:
		M._touch.set_process(false)
	match what:
		"look":
			await _look()
		"bare":
			await _still()
			for q in [boss, quill]:
				M._monsters.list.erase(q)
				q.queue_free()
			boss = null
			quill = null
			for c in M.get_children():
				if c is CanvasLayer: c.visible = false
			M._hud.visible = false
			for i in 9:
				h.world = home + [Vector2(0, 0), Vector2(3, 0), Vector2(-3, 0), Vector2(0, 3), Vector2(0, -3), Vector2(-5, -1), Vector2(4, -4), Vector2(-3, 4), Vector2(-5, -5)][i]
				h._place()
				for k in 50:
					h.modulate.a = 0.0
					await M.get_tree().process_frame
				await _snap("bare_%d" % i)
				print("BARE %d hero at screen %s zoom %s" % [i, M.get_viewport().get_canvas_transform() * h.global_position, M.get_viewport().get_canvas_transform().get_scale()])
		"sides":
			await _sides()
		"cuts":
			await _cuts()
		"signs":
			await _signs()
		"marks":
			await _marks()
		"fields":
			await _fields()
		"fight":
			await _fight()
		_:
			await _poses()


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _taught() -> void:
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.words = {}
	h.walked = 9999.0
	# (his talent points spent: no NEW TALENT over the picture)
	var guard := 0
	while Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and guard < 40:
		guard += 1
		var took := false
		for tl in Talents.tree(h.cls)["talents"]:
			var id: String = tl["id"]
			if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				took = true
				break
		if not took:
			break
	h.talents_changed()


func _calm() -> void:
	if is_instance_valid(boss) and boss.h2.get("duet") != null:
		boss.h2.duet.quiet = 99.0
		for m in [boss, quill]:
			m._cd = 99.0
		return
	for m in [boss, quill]:
		if is_instance_valid(m) and not m.dead:
			m._cd = 99.0
			for k in m.h2.cds.size():
				m.h2.cds[k] = 99.0
	if is_instance_valid(boss) and not boss.dead:
		boss.h2.a1["combo"] = 99.0
		boss.h2.a1["heal"] = 99.0


func _wait_calm(secs: float) -> void:
	var t := 0.0
	while t < secs:
		_calm()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


var home := Vector2.ZERO

func _still() -> void:
	h.unhurt = true
	_taught()
	for r in M.map.rooms:
		if r["kind"] == "boss":
			home = M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0))
	for m in M._monsters.list.duplicate():
		if m != boss and m != quill:
			M._monsters.list.erase(m)
			m.queue_free()
	for m in [boss, quill]:
		m.waits = false
		m.state = "chase"
	boss.world = home
	quill.world = home + Vector2(-2.0, 2.4)
	h.world = home + Vector2(3.4, 0.6)
	h._place()
	await _wait_calm(3.6)


func _look() -> void:
	await _still()
	for k in 3:
		boss.world = home + Vector2(-1.4, -0.4)
		quill.world = home + [Vector2(1.6, -2.4), Vector2(1.6, -2.4), Vector2(-2.4, 2.6)][k]
		h.world = home + [Vector2(1.7, 0.9), Vector2(-0.6, 2.4), Vector2(2.0, 0.6)][k]
		h._place()
		if M._arg("burn") != "":
			for m in [boss, quill]:
				m.burn_t = 5.0 if k == 0 else 0.0
				m.poison_t = 5.0 if k == 1 else 0.0
				m.chill_t = 5.0 if k == 2 else 0.0
		await _wait_calm(0.8)
		await _snap("look%d" % k)
	print("PAIRPAINTED LOOK done")


func _want(name: String) -> bool:
	return M._arg("pose") == "" or M._arg("pose") == name


func _poses() -> void:
	await _still()
	for q in POSES:
		if not _want(q[0]):
			continue
		var m = boss if q[1] == "scraper" else quill
		var o = quill if q[1] == "scraper" else boss
		m.world = home
		o.world = home + Vector2(-3.6, 2.2) - (Vector2(2, 0) if q[0] == "rush" else Vector2.ZERO)
		h.world = home + q[4]
		h._place()
		h.life = h.max_life
		await _wait_calm(0.5)
		m.world = home
		m.face = q[4].normalized()
		m.h2.start_act(m, SR.ACTS if q[1] == "scraper" else QL.ACTS, int(q[2]), h)
		var i := 0
		while m.h2.act != null and i < q[3].size():
			_calm()
			await M.get_tree().process_frame
			if m.h2.act != null and float(m.h2.act["t"]) >= float(q[3][i]):
				await _snap("%s_%d" % [q[0], i])
				print("PAIRPAINTED %s at %.2f" % [q[0], m.h2.act["t"] if m.h2.act != null else -1.0])
				i += 1
		await M._wait(0.3)
	if _want("sheet"):
		boss.world = home + Vector2(-4.0, 0.0)
		quill.world = home + Vector2(-1.0, 3.6)
		h.world = home + Vector2(1.0, 0.4)
		h._place()
		await _wait_calm(0.6)
		var line: Dictionary = boss.h2.combo_line(boss, h, true)
		if line.is_empty():
			print("PAIRPAINTED WRONG: no line for the sheet")
		else:
			boss.h2.plan_strip(boss, quill, line)
			await _film("sheet", 3.4, 0.1)
	if _want("sew"):
		boss.world = home
		quill.world = home + Vector2(1.0, 4.0)
		h.world = home + Vector2(3.6, 1.2)
		h._place()
		await _wait_calm(0.6)
		boss.life = boss.max_life * 0.5
		var side: Dictionary = SR.write_spot(boss, quill)
		SR.send_quill(quill, side["at"], side["face"], 2, boss)
		await _film("sew", 4.6, 0.12)
		quill.h2._struck = 0.0
		await _film("off", 0.8, 0.08)
	for m in [quill, boss]:
		var name: String = "die_" + str(m.kind)
		if not _want(name):
			continue
		m.world = home
		(boss if m == quill else quill).world = home + Vector2(-4.4, 1.4)
		h.world = home + Vector2(3.4, 1.8)
		h._place()
		await _wait_calm(0.9)
		M._speech = null
		m.hurt(1e9)
		await _film(name, 4.4, 0.3)
	print("PAIRPAINTED POSES done")


const SIDES := {"snap": [0.36, 0.44, 0.5, 0.56, 0.68, 0.8], "scour": [0.95, 1.02, 1.15, 1.3, 1.45, 1.6], "stab": [0.45, 0.55, 0.6, 0.66, 0.78, 0.95]}

func _sides() -> void:
	await _still()
	for q in POSES:
		if not SIDES.has(q[0]) or not _want(q[0]):
			continue
		var m = boss if q[1] == "scraper" else quill
		var o = quill if q[1] == "scraper" else boss
		for deg in [0, 67, 135, 180, 247, 315]:
			var f := Vector2.from_angle(deg_to_rad(float(deg)))
			m.world = home
			o.world = home - f * 5.0
			h.world = home + f * float(q[4].x)
			h._place()
			h.life = h.max_life
			await _wait_calm(0.5)
			m.world = home
			m.face = f
			m.h2.start_act(m, SR.ACTS if q[1] == "scraper" else QL.ACTS, int(q[2]), h)
			for i in 6:
				while m.h2.act != null and float(m.h2.act["t"]) < float(SIDES[q[0]][i]) - 0.01:
					_calm()
					await M.get_tree().process_frame
				await RenderingServer.frame_post_draw
				var c: Vector2 = M.get_viewport().get_canvas_transform() * m.global_position
				M.get_viewport().get_texture().get_image().get_region(Rect2i(int(c.x) - 210, int(c.y) - 170, 420, 300)).save_png("%s/sides_%s_%03d_%d.png" % [dir, q[0], deg, i])
			while m.h2.act != null:
				_calm()
				await M.get_tree().process_frame
	print("PAIRPAINTED SIDES done")


func _film(name: String, secs: float, every: float) -> void:
	var t := 0.0
	var i := 0
	while t < secs:
		_calm()
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if t >= i * every:
			await _snap("%s_%02d" % [name, i])
			i += 1


# --- a real fight ------------------------------------------------------------------------------------------------------------------------------

var _shot := 0

func _frame() -> void:
	await M.get_tree().process_frame
	if M._arg("frames") != "":
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)
		_shot += 1


func _go(way: Vector2) -> void:
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO


## THE CUT PROVED (`--what=cuts`): from 400 places he may stand: what is left on either side of it, whether the yard hangs together; a roll begun at its edge, from both sides, to and along it;
## the Scraper after a hero on the other side of it; what is dropped into it.
func _cuts() -> void:
	await _still()
	var D = boss.h2.duet
	if D == null:
		print("CUTS WRONG: no duet")
		return
	h.unhurt = true
	var R := RandomNumberGenerator.new()
	R.seed = 5
	var tried := 0
	var made := 0
	var narrow := INF
	var apart := 0
	var longs: Array = []
	var some: Array = []
	while tried < 400:
		var spot: Vector2 = home + Vector2(R.randf_range(-8.0, 8.0), R.randf_range(-8.0, 8.0))
		if not D.mgr.clear(spot.x, spot.y, 0.4) or not D.mgr.sees(spot, home):
			continue
		tried += 1
		h.world = spot
		if D._begin_rip():
			made += 1
			var N: Dictionary = D._net.duplicate()
			var u: Vector2 = N["u"]
			var a: Vector2 = N["a"] + u * 0.3
			var b: Vector2 = N["a"] + u * (float(N["far"]) + 2.4)
			longs.append(a.distance_to(b))
			if some.size() < 12:
				some.append([a, b])
			for k in [0.3, 0.4, 0.5, 0.6, 0.7]:
				for s in [1.0, -1.0]:
					narrow = minf(narrow, D.clear_run(a.lerp(b, k), D.left(u) * s, 9.0) - D.SEAM_HALF)
			if not _hangs_together(D, a, b):
				apart += 1
		sa_still(D)
	longs.sort()
	print("CUTS from %d places he may stand it is made from %d; %.1f to %.1f tiles long; the narrowest strip beside its middle %.1f tiles; the yard in two pieces %d times" % [tried, made, longs[0], longs[-1], narrow, apart])
	# A ROLL
	var rolls := 0
	var ends_in := 0
	var over := 0
	var least := INF
	for c in some.slice(0, 4):
		_open(D, c)
		var u: Vector2 = (c[1] - c[0]).normalized()
		for k in [0.25, 0.5, 0.75]:
			for s in [1.0, -1.0]:
				for way in [-1.0, -0.8, -0.5, 0.0]:
					_open(D, c)
					h.world = (c[0] as Vector2).lerp(c[1], k) + D.left(u) * s * (D.SEAM_HALF + 0.2)
					h._place()
					for i in 3:
						await _still_frame(D)
					var from: float = s
					h._lunge_cd = 0.0
					h.mana = 999.0
					h.auto_lunge = h.world + (D.left(u) * s * way + u * (1.0 + way)).normalized() * (3.4 if way < -0.9 else 2.0)
					var n := 0
					while n < 50 and (n < 6 or h._act == "lunge"):
						await _still_frame(D)
						n += 1
					for i in 4:
						await _still_frame(D)
					rolls += 1
					var d := _from_cut(D, h.world)
					least = minf(least, d)
					if d < D.SEAM_HALF - 0.02:
						ends_in += 1
						print("CUTS in it: from %.2f along, side %d, way %.1f; he is at %s, %.2f from its line, does %s; ground there: %s" % [k, s, way, h.world, d, h._act, M.map.fits(h.world.x, h.world.y, 0.3)])
						for i in 30:
							await _still_frame(D)
						var c0: float = D.clock
						for i in 30:
							await _still_frame(D)
						print("CUTS   a second on: %.2f; put out to %.2f; their clock went on %.2f" % [_from_cut(D, h.world), _from_cut(D, D._put_out(h.world, D.SEAM_HALF + 0.16, h._clear)), D.clock - c0])
					if (h.world - c[0]).dot(D.left(u)) * from < 0.0:
						over += 1
	print("CUTS rolls %d: %d end across it, %d in it; the nearest to its middle line %.2f (it is open to %.2f)" % [rolls, over, ends_in, least, D.SEAM_HALF])
	# THE SCRAPER, and what is dropped
	var frames := 0
	var in_it := 0
	var round_ := 0
	for c in some.slice(0, 8):
		var u: Vector2 = (c[1] - c[0]).normalized()
		_open(D, c)
		boss.world = (c[0] as Vector2).lerp(c[1], 0.5) + D.left(u) * (D.SEAM_HALF + 1.4)
		h.world = (c[0] as Vector2).lerp(c[1], 0.5) - D.left(u) * (D.SEAM_HALF + 1.0)
		h._place()
		for i in 150:
			await _still_frame(D)
			frames += 1
			if _from_cut(D, boss.world) < D.SEAM_HALF - 0.02:
				in_it += 1
		if (boss.world - c[0]).dot(D.left(u)) < 0.0:
			round_ += 1
	print("CUTS the Scraper after him from the other side, %d times, %d pictures: %d in it; he came round it %d times, else he waits" % [some.slice(0, 8).size(), frames, in_it, round_])
	var bad := 0
	var n2 := 0
	for c in some:
		_open(D, c)
		for i in 60:
			var u: Vector2 = (c[1] - c[0]).normalized()
			var at: Vector2 = (c[0] as Vector2).lerp(c[1], R.randf()) + D.left(u) * R.randf_range(-D.SEAM_HALF, D.SEAM_HALF)
			var q: Vector2 = M.loot._off_cut(at)
			n2 += 1
			if _from_cut(D, q) < D.SEAM_HALF or not M.map.walkable(floori(q.x), floori(q.y)):
				bad += 1
	print("CUTS dropped into it %d: %d lie in it" % [n2, bad])


func _fields() -> void:
	h.unhurt = true
	_taught()
	for m in M._monsters.list.duplicate():
		M._monsters.list.erase(m)
		m.queue_free()
	for c in M.get_children():
		if c is CanvasLayer: c.visible = false
	M._hud.visible = false
	var place = M.prison_anew
	var n := 0
	for at in [Vector2(31.5, 108.5), Vector2(40, 92), Vector2(36, 60), Vector2(60, 45), Vector2(74, 34)]:
		h.world = M._free_near(at)
		h._place()
		await M._wait(0.6)
		# (the wind waits till a rim of a cloud lies over him)
		var was: Vector2 = place.run
		var best := INF
		var pick := was
		for i in 400:
			place.run = was + Vector2(i * 11.0, i * 5.0)
			var c := 0
			for x in 9:
				for y in 5:
					c += 1 if place.under_cloud(h.position + Vector2(x - 4, y - 2) * Vector2(130, 110)) else 0
			if absf(c - 20.0) < best:
				best = absf(c - 20.0)
				pick = place.run
		place.run = pick
		for i in 4:
			await M.get_tree().process_frame
		await _snap("fields_%d" % n)
		print("FIELDS %d at %s, %d of 45 in shade" % [n, h.world, 20 - best])
		n += 1


## [move, whose, how far before it the hero stands for the picture, armed with the other's tool]
const SIGNED := [["scraper:snipl", "scraper", 2.6, false], ["scraper:snipr", "scraper", 2.6, false], ["scraper:rip", "scraper", 5.0, false], ["scraper:toss", "scraper", 5.0, false], ["scraper:toss2", "scraper", 5.0, false], ["scraper:jab", "scraper", 3.2, true], ["scraper:lance", "scraper", 6.0, true],
	["quill:stab", "quill", 2.4, false], ["quill:pin", "quill", 2.0, false], ["quill:hem", "quill", 3.4, false], ["quill:swing", "quill", 2.4, true], ["quill:whirl", "quill", 2.2, true]]

## [name, the act that is begun ("": both together), how far off the hero stands, armed with the other's tool, which signs, how far on]
const MARKS := [["snip", "scraper:snipl", 2.6, false, [0.3, 0.55, 0.92]], ["jab", "scraper:jab", 3.4, true, [0.3, 0.55, 0.92]], ["rip", "scraper:rip", 4.6, false, [0.5, 0.75, 0.95]], ["toss", "scraper:toss", 5.0, false, [0.3, 0.55, 0.92]],
	["lance", "scraper:lance", 5.5, true, [0.25, 0.5, 0.92]], ["stab", "quill:stab", 2.4, false, [0.25, 0.5, 0.92]], ["pin", "quill:pin", 2.0, false, [0.25, 0.5, 0.92]], ["hem", "quill:hem", 3.4, false, [0.25, 0.5, 0.92]],
	["loop", "quill:hem", 3.4, false, [0.25, 0.5, 0.92]], ["swing", "quill:swing", 2.4, true, [0.25, 0.5, 0.92]], ["whirl", "quill:whirl", 2.2, true, [0.25, 0.5, 0.95]], ["net", "", 4.0, false, [0.25, 0.55, 0.92]], ["sheet", "", 4.0, false, [0.25, 0.5, 0.92]]]

func _marks() -> void:
	await _still()
	var D = boss.h2.duet
	var u: Vector2 = Pair.Facings.axis(boss.art, Vector2(0.7071, -0.7071))
	for q in MARKS:
		if M._arg("at") != "" and not q[0] in M._arg("at").split(","):
			continue
		var m = boss if not str(q[1]).begins_with("quill") else quill
		var o = quill if m == boss else boss
		D._over(9.0)
		D.at = ""
		D.hem = {}
		D.seam = {}
		D.pin = {}
		D.thrown = {}
		boss.h2.bare = false
		m.h2.armed = q[3]
		m.h2.act = null
		o.h2.act = null
		m.world = home - u * 2.0
		o.world = home + (Vector2(-5.5, -5.5) if q[1] != "" else Vector2(-3.0, 3.0))
		D._net = {"u": u, "a": m.world, "far": 5.0, "pace": 5.6, "gone": 0.0}
		h.world = m.world + u * float(q[2]) + (D.left(u) * 1.3 if q[0] == "loop" else Vector2.ZERO)
		h._place()
		h.life = h.max_life
		for k in 25:
			_calm()
			if q[1] != "":
				D.at = ""
			await M.get_tree().process_frame
		m.world = home - u * 2.0
		if q[1] != "":
			if q[1] == "quill:hem":
				D.hem = {"holes": [], "u": u, "side": 1.0, "t": 0.0, "state": "sews"}
			m.h2.begin(m, q[1], h, u)
			if q[0] == "rip":
				D.at = "rip"
			if q[0] == "lance":
				m.h2._far = 5.0
		elif not (D._begin_net() if q[0] == "net" else D._begin_sheet()):
			print("MARKS WRONG: %s does not begin" % q[0])
			continue
		var i := 0
		var w := 0.0
		while i < q[4].size() and w < 9.0:
			await M.get_tree().process_frame
			w += M.get_process_delta_time()
			h.life = h.max_life
			h.barrier = h.max_barrier
			_calm()
			var on: Array = D.signs().filter(func(x): return x[3]["id"] == q[0])
			if on.is_empty() or float(on[0][1]) < float(q[4][i]):
				continue
			M.get_tree().paused = true
			var name := "%s_%02d" % [q[0], i]
			await _snap(name)
			for it in [boss, quill, h]:
				RenderingServer.canvas_item_set_visible(it.get_canvas_item(), false)
			await M.get_tree().process_frame
			await _snap(name + "_room")
			var T: Transform2D = M.get_viewport().get_canvas_transform()
			var pts: Array = []
			for x in on:
				var box := Rect2(x[0][0], Vector2.ZERO)
				for p in x[0]:
					box = box.expand(p)
				for y_ in range(int(box.size.y / 0.17) + 1):
					for x_ in range(int(box.size.x / 0.17) + 1):
						var p := box.position + Vector2(x_, y_) * 0.17
						if Geometry2D.is_point_in_polygon(p, x[0]) and M.map.fits(p.x, p.y, 0.12):
							var c: Vector2 = T * D.Iso.to_screen(p.x, p.y)
							pts.append([roundi(c.x), roundi(c.y)])
			D.floor_signs.bare(true)
			D._marks.visible = false
			await M.get_tree().process_frame
			await _snap(name + "_none")
			D.floor_signs.bare(false)
			D._marks.visible = true
			var f := FileAccess.open("%s/%s_in.json" % [dir, name], FileAccess.WRITE)
			f.store_string(JSON.stringify(pts))
			f.close()
			for it in [boss, quill, h]:
				RenderingServer.canvas_item_set_visible(it.get_canvas_item(), true)
			M.get_tree().paused = false
			print("MARKS %s at %.2f" % [name, on[0][1]])
			i += 1
		if i < q[4].size():
			print("MARKS WRONG: %s: only %d of its pictures" % [q[0], i])
	# THE GROUND CUT OPEN, HIS DYE, BOTH PAIRS THROWN, looked at (`--at=cut`)
	if M._arg("at") == "" or "cut" in M._arg("at").split(","):
		D._over(9.0)
		D.hem = {}
		boss.world = home + Vector2(-3.4, 0.6)
		quill.world = home + Vector2(1.0, -5.0)
		boss.h2.armed = false
		boss.h2.act = null
		quill.h2.act = null
		h.world = home + Vector2(2.6, 1.6)
		h._place()
		_open(D, [home - u * 3.6 + D.left(u) * 1.2, home + u * 4.0 + D.left(u) * 1.2])
		for i in 9:
			D.bleeds(home + Vector2(-3.0 + i * 0.55, 2.2 + 0.3 * sin(i * 2.0)), 0.5 + 0.13 * i, Vector2(1, 0.15 * sin(i)).normalized())
			for k in 5:
				_calm()
				await M.get_tree().process_frame
		await _snap("cut_00")
		for k in 60:
			_calm()
			await M.get_tree().process_frame
		await _snap("cut_01")
		D.seam = {}
	if boss.art.has("toss2") and (M._arg("at") == "" or "throw" in M._arg("at").split(",")):
		D.seam = {}
		D.at = ""
		boss.world = home - u * 2.4
		h.world = boss.world + u * 5.0
		h._place()
		boss.life = boss.max_life * 0.4
		boss.h2.begin(boss, "scraper:toss", h, u)
		for i in 44:
			for k in (4 if i < 16 else 9):
				_calm()
				boss._cd = 0.0
				D.at = ""
				h.life = h.max_life
				h.world = boss.world.lerp(h.world, 1.0) + D.left(u) * 0.04
				await M.get_tree().process_frame
			await _snap("throw_%02d" % i)
			print("MARKS throw %d: %s, empty %d, %s %s" % [i, boss.h2.doing(), boss.h2.empty_, D.thrown.get("state", "-"), D.also.get("state", "-")])
	print("MARKS done")


func _signs() -> void:
	await _still()
	var D = boss.h2.duet
	h.unhurt = false
	h.practice = true
	# (no luck in it: nothing of his blocks or slips a blow here)
	h.stats["dodge"] = 0.0
	h.stats["block_chance"] = 0.0
	var pictures: bool = M._arg("pictures") != "0"
	var R := RandomNumberGenerator.new()
	R.seed = 11
	for q in SIGNED:
		if M._arg("pose") != "" and M._arg("pose") != str(q[0]).get_slice(":", 1):
			continue
		var m = boss if q[1] == "scraper" else quill
		var o = quill if q[1] == "scraper" else boss
		var u: Vector2 = Pair.Facings.axis(m.art, Vector2(0.7071, -0.7071))
		var tries := int(_arg_or("tries", 40.0))
		var n := {"in_hit": 0, "in_missed": 0, "out_hit": 0, "out_missed": 0}
		var worst := 0.0
		for i in tries + (1 if pictures else 0):
			var pose: bool = pictures and i == 0
			var acts: Array = m.h2.acts()
			var hit := 0.0
			for a in acts:
				if a["id"] == q[0]:
					hit = float(a["hit"])
			m.h2.armed = q[3]
			m.h2.act = null
			m.world = home - u * 2.0
			o.world = home + Vector2(-5.5, -5.5)
			D._net = {"u": u, "a": m.world, "far": 5.0, "pace": 5.6, "gone": 0.0}
			h.world = m.world + u * float(q[2])
			h._place()
			h.life = h.max_life
			h.barrier = h.max_barrier
			for k in 3:
				_calm()
				D.at = ""
				await M.get_tree().process_frame
			m.world = home - u * 2.0
			m.h2.begin(m, q[0], h, u)
			if q[0] == "scraper:rip":
				D.at = "rip"
			if q[0] == "scraper:lance":
				m.h2._far = 5.0
			# (all the ground it marks before it strikes: the row of holes has as many marks as holes)
			var marked: Array = D.signs()
			if str(q[0]).begins_with("scraper:toss"):
				# (he takes his aim for a while: the hero stands there till he has it)
				D.thrown = {}
				D.also = {}
				boss.life = boss.max_life
				boss.h2.empty_ = 1 if q[0] == "scraper:toss2" else 0
				while m.h2.act != null and float(m.h2.act["t"]) < (float(m.h2.TOSS_AIMS_BOTH[1]) if q[0] == "scraper:toss2" else m.h2.TOSS_AIMS) + 0.04:
					h.world = m.world + u * float(q[2])
					_calm()
					await M.get_tree().process_frame
				marked = D.signs()
			if q[0] == "quill:hem":
				marked = []
				for j in m.h2.STITCHES:
					marked.append([D._round(m.world + u * (m.h2.HEM_AHEAD + m.h2.HEM_PACE * (m.h2.EACH * j + 0.14)), 0.42 + 0.3), 1.0, "sewn"])
			var spot: Vector2 = h.world
			if not pose:
				var on: PackedVector2Array = marked[R.randi() % marked.size()][0]
				var e := R.randi() % on.size()
				spot = on[e].lerp(on[(e + 1) % on.size()], R.randf()) + Vector2.from_angle(R.randf() * TAU) * R.randf_range(0.05, 1.0)
			var inside := marked.any(func(x): return Geometry2D.is_point_in_polygon(spot, x[0]))
			var struck := false
			var shot := false
			var was_marked: Array = []
			h.blow_log = []
			var w := 0.0
			while w < 4.0 and (m.h2.act != null and m.h2.doing() == q[0] or D.thrown.get("state", "") == "flies" or D.also.get("state", "") == "flies"):
				h.world = spot
				h._invuln = 0.0
				h._knock_t = 0.0
				_calm()
				await M.get_tree().process_frame
				w += M.get_process_delta_time()
				# (her whirl goes on toward him, and its mark with her: what counts is whether he stood in it as it struck, or ever)
				if q[0] == "quill:whirl":
					if w <= 0.06:
						inside = false
					# (the first half second is its warning)
					if m.h2.act != null and float(m.h2.act["t"]) >= hit - 0.05:
						inside = inside or was_marked.any(func(x): return Geometry2D.is_point_in_polygon(spot, x[0])) or D.signs().any(func(x): return Geometry2D.is_point_in_polygon(spot, x[0]))
					was_marked = D.signs()
				struck = struck or not h.blow_log.is_empty()
				if q[0] == "quill:pin" and D.told.size() > 0 and str(D.told.back()) == "shadow sewn down":
					struck = true
				if pose and not shot and m.h2.act != null and float(m.h2.act["t"]) >= hit * 0.5:
					shot = true
					await _snap("sign_" + str(q[0]).replace(":", "_"))
			if q[0] == "quill:pin":
				# (what counts there is where his shadow's middle lies)
				inside = marked.any(func(x): return Geometry2D.is_point_in_polygon(spot + D.SHADOW, x[0]))
				D.told.clear()
				D.pin = {}
			D.hem = {}
			D.seam = {}
			D.thrown = {}
			D.also = {}
			boss.h2.whole()
			D.at = ""
			D._over(9.0)
			if not pose:
				var key := ("in_" if inside else "out_") + ("hit" if struck else "missed")
				n[key] += 1
				if inside != struck:
					var from := (spot - (home - u * 2.0))
					print("SIGNS   %s: %s though %s it, %.2f before where it began, %.2f to its left" % [q[0], "struck" if struck else "not struck", "in" if inside else "out of", from.dot(u), from.dot(D.left(u))])
					var off := INF
					for x in marked:
						for j in x[0].size():
							off = minf(off, Geometry2D.get_closest_point_to_segment(spot + (D.SHADOW if q[0] == "quill:pin" else Vector2.ZERO), x[0][j], x[0][(j + 1) % x[0].size()]).distance_to(spot + (D.SHADOW if q[0] == "quill:pin" else Vector2.ZERO)))
					worst = maxf(worst, off)
		if tries > 0:
			print("SIGNS %-16s stood in the mark: struck %d, not %d; stood out of it: struck %d, not %d; where the two differ, at most %.2f tiles from its rim" % [q[0], n["in_hit"], n["in_missed"], n["out_hit"], n["out_missed"], worst])
	print("SIGNS done")


func sa_still(D) -> void:
	D._over(9.0)
	D._stop_going()
	D._net = {}


func _still_frame(D) -> void:
	D.quiet = 99.0
	D._darn_due = D.clock + 99.0
	if D.seam.is_empty() or D.seam.get("late", false) or float(D.seam["shut"]) > 0.0 or D.at != "":
		D._over(9.0)
		_open(D, _cut)
	for m in [boss, quill]:
		m._cd = 99.0
		m.life = m.max_life
	await M.get_tree().process_frame


var _cut: Array = []

func _open(D, c: Array) -> void:
	_cut = c
	D.seam = {"a": c[0], "b": c[1], "t": 9.0, "shut": 0.0, "side": 0.0, "cut": true}
	D.mgr.map.keep_off = D._off_it


func _from_cut(D, p: Vector2) -> float:
	var g: Array = D.gap()
	return INF if g.is_empty() else Geometry2D.get_closest_point_to_segment(p, g[0], g[1]).distance_to(p)


## Whether one can still walk from one side of it to the other, round an end.
func _hangs_together(D, a: Vector2, b: Vector2) -> bool:
	var u := (b - a).normalized()
	var from: Vector2 = a.lerp(b, 0.5) + D.left(u) * (D.SEAM_HALF + 0.6)
	var to: Vector2 = a.lerp(b, 0.5) - D.left(u) * (D.SEAM_HALF + 0.6)
	var seen := {}
	var queue := [Vector2i.ZERO]
	seen[Vector2i.ZERO] = true
	while not queue.is_empty():
		var c: Vector2i = queue.pop_back()
		var p := from + Vector2(c) * 0.4
		if p.distance_to(to) < 0.5:
			return true
		for s in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var n: Vector2i = c + s
			var q := from + Vector2(n) * 0.4
			if seen.has(n) or q.distance_to(from) > 14.0 or not M.map.fits(q.x, q.y, 0.3) or Geometry2D.get_closest_point_to_segment(q, a, b).distance_to(q) < D.SEAM_HALF + 0.16:
				continue
			seen[n] = true
			queue.append(n)
	return false


func _fight() -> void:
	h.unhurt = true
	h.world = M._spot_near(boss.world, 8.2, boss.world)
	h._place()
	M.loot.derive()
	_taught()
	if Bare.ON:
		Bare.plain(h, Array(str(M._arg("words")).split(",")) if M._arg("words") != "" else ["power"], true, ["power"])
		Bare.wordless(M)
	print("PAIRFIGHT WALKS IN %d" % Engine.get_process_frames())
	if Bare.ON:
		Bare.hears(M, boss)
	Bare.mark("begin")
	var w := 0.0
	while w < 26.0 and (boss.waits or boss.cine != null):
		h.unhurt = true
		if boss.cine == null or boss.cine.waiting:
			_go(boss.world - h.world)
		await _frame()
		w += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 70.0
	if M._arg("life") != "":
		for m in [boss, quill]:
			m.life = m.max_life * (float(M._arg("life")) if m == quill else _arg_or("hislife", float(M._arg("life"))))
	M._monsters.used = {}
	Bare.mark("fight")
	print("PAIRFIGHT FROM %d: their lives %d and %d, the hero's %d and %d" % [Engine.get_process_frames(), boss.life, quill.life, h.life, h.max_barrier])
	var t := 0.0
	var flasks := 0
	var held := 0
	var said := 0
	var after := 0.0
	var last: float = h.life
	var stop := float(M._arg("stop")) if M._arg("stop") != "" else secs
	var downs := 0
	while t < minf(secs, stop) and after < (5.2 if Bare.ON else 4.6):
		await _frame()
		t += M.get_process_delta_time()
		_clock(t)
		for m in [boss, quill]:
			if is_instance_valid(m) and not m.dead:
				preload("res://scripts/pair_signs_log.gd").step(m.h2.get("duet"), h)
				break
		_listen(t)
		var down: int = [boss, quill].filter(func(m): return not is_instance_valid(m) or m.dead).size()
		if down > downs:
			downs = down
			Bare.mark("first falls" if down == 1 else "falls")
		var now := 0
		for m in [boss, quill]:
			if is_instance_valid(m) and m.art != null:
				for s in m.art.sheets:
					if s != null:
						now += s.get_width() * s.get_height() * (1 if Pair.PAIR_ANEW else 4)
		held = maxi(held, now)
		if h.life < last - 1.0:
			print("PAIRFIGHT   %.1f s: the hero struck, %d left" % [t, h.life])
		last = h.life
		if M._arg("hold") == "1":
			_hold(t, secs)
			_no_loot(_left(boss) == 0 and _left(quill) == 0)
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("PAIRFIGHT   %d s (picture %d): lives %d%% and %d%%, the hero's %d; moves %s" % [roundi(t), Engine.get_process_frames(), _left(boss), _left(quill), h.life, M._monsters.used.keys()])
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
		if not h.alive:
			print("PAIRFIGHT   he fell at %.1f s" % t)
			break
		if _left(boss) == 0 and _left(quill) == 0:
			after += M.get_process_delta_time()
			h.auto_attack = false
			h.auto_whirl = false
			_go(Vector2.ZERO)
			if Bare.ON:
				_stands_off(boss.h2.duet._lies if is_instance_valid(boss) else quill.h2.duet._lies)
			continue
		if boss.h2.get("duet") != null:
			_play_new(t)
			_never_idle()
		else:
			_play()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	Bare.mark("end")
	if Bare.ON:
		Bare.heard(dir)
	_paces()
	if boss != null and is_instance_valid(boss) and boss.h2.get("duet") != null:
		print("PAIRTOLD ", boss.h2.duet.told)
	print("PAIRFIGHT ENDS %d" % Engine.get_process_frames())
	print("PAIRFIGHT %.1f s: lives %d%% and %d%%; moves %s; flasks %d; the most of their pictures held %.1f MB" % [t, _left(boss), _left(quill), M._monsters.used.keys(), flasks, held / 1e6])


## EVERY SOUND of the fight as it is played: when, which file, how loud, whose (sounds.json beside the film: tools/pair_sounds.py).
var _heard := {}

func _listen(t: float) -> void:
	var sfx = M._monsters.sfx
	for p in sfx._voices:
		if not is_instance_valid(p) or p.stream == null or not p.playing:
			_heard.erase(p)
			continue
		var at: float = p.get_playback_position()
		var was = _heard.get(p)
		if was == null or was[0] != p.stream or at < float(was[1]) - 0.001:
			print("PAIRSOUND %.2f %s %.1f %.2f" % [t, str(p.stream.resource_path).get_file(), p.volume_db, p.pitch_scale])
		_heard[p] = [p.stream, at]


## (a film: nothing lies on the floor before both are down, and no rune then either: finding his first would open the pack over the picture)
func _no_loot(both_down: bool) -> void:
	for d in M.loot._drops.duplicate():
		if not both_down or d["kind"] == "word":
			d["node"].queue_free()
			M.loot._drops.erase(d)


## THE STOPWATCH: every move of theirs as it is fought: when it begins, when its blow falls, when it ends (tools/pair_anew_clock.py makes the
## table of them); and how far each walks a second, at his most and as a rule, and the hero beside them.
var _on := {}
var _was := {}
var _going := {}

func _clock(t: float) -> void:
	var dt: float = M.get_process_delta_time()
	for m in [boss, quill, h]:
		if not is_instance_valid(m) or (m != h and m.dead):
			continue
		if m != h and m.h2.act != null and int(m.h2.act["i"]) >= m.h2.acts().size():
			continue
		var k: String = "hero" if m == h else m.kind
		if m != h:
			var act = m.h2.act
			var o = _on.get(k)
			if o != null and (act == null or not is_same(act, o["act"])):
				print("PAIRACT %s %s %.2f %.2f %.2f" % [k, o["id"], o["from"], o["blow"], t])
				_on.erase(k)
				o = null
			if act != null and o == null:
				var a: Dictionary = m.h2.acts()[int(act["i"])]
				_on[k] = {"act": act, "id": str(a["id"]).get_slice(":", 1), "hit": float(a["hit"]), "from": t, "blow": -1.0}
				o = _on[k]
			if o != null and o["blow"] < 0.0 and float(act["t"]) >= o["hit"]:
				o["blow"] = t
		if _was.has(k) and dt > 0.0 and (m == h or m.h2.act == null):
			var v: float = m.world.distance_to(_was[k]) / dt
			if v > 0.3 and v < 9.0:
				(_going.get_or_add(k, []) as Array).append(v)
		_was[k] = m.world


func _paces() -> void:
	for k in _going:
		var a: Array = _going[k]
		a.sort()
		print("PAIRPACE %s: as a rule %.2f tiles a second, one in ten above %.2f (%d pictures)" % [k, a[a.size() / 2], a[a.size() * 9 / 10], a.size()])


func _left(m) -> int:
	return 0 if not is_instance_valid(m) or m.dead else maxi(1, roundi(100.0 * m.life / m.max_life))


## (for a film: a player who sees every mark in time and mends 3% of his life a second, that the fight is seen whole; the Quill falls no sooner than a time of its own, the Scraper no sooner than it, so that every move of theirs is in it; and both do fall)
func _hold(t: float, secs: float) -> void:
	h.life = minf(h.max_life, h.life + h.max_life * 0.03 * M.get_process_delta_time())
	var first: bool = M._arg("first") == "scraper"
	var fall := float(M._arg("fall")) if M._arg("fall") != "" else 0.66
	var qk := clampf(1.0 - t / (secs * (0.96 if first else fall)), 0.0, 1.0)
	var sk := clampf(1.0 - t / (secs * (fall if first else 0.96)), 0.0, 1.0)
	if is_instance_valid(quill) and not quill.dead:
		quill.life = clampf(quill.life, quill.max_life * qk * 0.9, maxf(2.0, quill.max_life * (qk + minf(0.06, qk * 0.6))))
	if is_instance_valid(boss) and not boss.dead:
		boss.life = clampf(boss.life, boss.max_life * sk * 0.9, maxf(2.0, boss.max_life * (sk + minf(0.08, sk * 0.6))))


## THE FIGHT AS IT WAS DRAWN (act2/pair/), played for a film: `--plan=on,through,her,caught`: what he does with each great move as they come. A sheet: "on",
## he lets it fall on him and strikes himself free; "her", he goes and stands by the Quill; "off", he runs from under it. A net: "through", he runs at the
## patch; "caught", he stands. Between them he slips to the side the shears come from, and strikes.
var _plan: Array = []
var _was_at := ""
var _now := ""
var _swing := 0.0
var _hems: Array = Array(M_arg("hem"))
var _pins: Array = Array(M_arg("pin"))
var _pin_mind := false
var _pin_now := ""

static func M_arg(k: String) -> PackedStringArray:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.get_slice("=", 1).split(",")
	return PackedStringArray()


func _play_new(_t: float) -> void:
	var D = boss.h2.duet if is_instance_valid(boss) else quill.h2.duet
	if D.alone:
		_alone_play(D)
		return
	var dt: float = M.get_process_delta_time()
	if _plan.is_empty() and M._arg("plan") != "":
		_plan = Array(M._arg("plan").split(","))
	var q0 = quill if is_instance_valid(quill) and not quill.dead else null
	if D.at != _was_at:
		if D.at == "net" and D._net.has("u"):
			print("PAIRNET over the line of the middle by %.1f (less than 0: farther up the picture), aside %.1f" % [((h.world - D._mid).x + (h.world - D._mid).y) / 1.4143, ((h.world - D._mid).x - (h.world - D._mid).y) / 1.4143])
		if D.at in ["cut", "falls"] and q0 != null:
			print("PAIRSHEET %s %s: she is %.1f from him, he %.1f from the middle" % [D.at, _now, h.world.distance_to(q0.world), h.world.distance_to(_middle(D))])
		if D.at in ["to_line", "to_net"]:
			_now = _plan.pop_front() if not _plan.is_empty() else ("her" if D.at == "to_line" else "through")
		_was_at = D.at
	_swing -= dt
	_spin -= dt
	# (his step out runs down whatever else comes between)
	_out_for -= dt
	_stepping = false
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	var p: Vector2 = h.world
	var q = quill if is_instance_valid(quill) and not quill.dead else null
	var b = boss if is_instance_valid(boss) and not boss.dead else null
	# HER OWN MOVES: the hem ("drag": he stands in the loop; "over": across the thread before she pulls), his shadow ("cut": he lets it be sewn, and the shears
	# come; "shade": he goes and stands in a sheet's shade)
	if D.hem.has("state") and D.hem["state"] in ["sews", "slack"] and D.at == "" and D.hem["holes"].size() > 0:
		if not D.hem.has("mind"):
			D.hem["mind"] = _hems.pop_front() if not _hems.is_empty() else "over"
		var first: Vector2 = D.hem["holes"][0]
		var u: Vector2 = D.hem["u"]
		var out: float = (h.world - first).dot(D.left(u)) * float(D.hem["side"])
		if D.hem["mind"] == "over":
			if D.hem["state"] == "slack" and out > -0.45:
				_go(-D.left(u) * float(D.hem["side"]))
			elif D.hem["state"] == "sews" and absf(out) < 0.75 and (h.world - first).dot(u) > 0.0:
				_go(D.left(u) * float(D.hem["side"]))
			return
		elif D.hem["state"] == "sews":
			# (a film: he stays beside the row she sews, and strikes at whoever is near)
			var in_: Vector2 = first + u * clampf((h.world - first).dot(u), 2.2, 3.8) + D.left(u) * float(D.hem["side"]) * 1.35
			if h.world.distance_to(in_) > 0.35:
				_go(in_ - h.world)
			else:
				h._turn((q.world - h.world).normalized() if q != null else u)
			_stepping = true
			return
		elif D.hem["state"] == "slack":
			_stepping = true
			var mid: Vector2 = (first + D.hem["holes"].back()) / 2.0 + D.left(u) * float(D.hem["side"]) * 0.8
			if h.world.distance_to(mid) > 0.4:
				_go(mid - h.world)
			return
	if Bare.ON and D._to_hem != Vector2.INF and D.at == "":
		# (a film: he keeps his ground as she comes round, and strikes at whoever is in reach)
		_stepping = true
		if b != null and h.world.distance_to(b.world) < 2.5:
			h._turn((b.world - h.world).normalized())
			h.auto_attack = true
		return
	if quill != null and is_instance_valid(quill) and not quill.dead and (D._to_pin != Vector2.INF or quill.h2.doing() == "quill:pin") and D.pin.is_empty():
		if not _pin_mind:
			_pin_mind = true
			_pin_now = _pins.pop_front() if not _pins.is_empty() else "off"
		if _pin_now == "cut":
			# (a film: he stands for the needle; a blow of his would carry him off from it)
			_stepping = true
			return
		if _pin_now == "shade":
			for L in D.lines:
				if L["full"]:
					var c: Vector2 = (L["a"] + L["b"]) / 2.0 + Vector2(0.9, 0.0)
					if h.world.distance_to(c) > 0.3:
						_go(c - h.world)
					return
		if quill.h2.doing() == "quill:pin" and float(quill.h2.act["t"]) > 0.3:
			_go(Vector2(-0.7, 0.7))
			return
	elif Bare.ON and not D.pin.is_empty() and _pin_now == "cut":
		# (sewn down: he turns to the one that comes and whirls where he stands, till the shears shut on the thread)
		_stepping = true
		if b != null:
			h._turn((b.world - h.world).normalized())
			if h.world.distance_to(b.world) < 2.6 and float(h.readiness()["whirl"]) >= 1.0:
				h.auto_whirl = true
		return
	else:
		_pin_mind = false
	# (the ground open: he waits on his side of it, off its edge, for her who must come to it)
	if not D.seam.is_empty() and D.seam.has("cut") and D.at in ["", "to_darn"] and not D.gap().is_empty():
		var a0: Vector2 = D.seam["a"]
		var b0: Vector2 = D.seam["b"]
		var n0: Vector2 = D.left((b0 - a0).normalized())
		var spot: Vector2 = (a0 + b0) / 2.0 + n0 * (1.7 if (h.world - a0).dot(n0) >= 0.0 else -1.7)
		var near_ := INF
		for m in [b, q]:
			if Bare.ON and m != null and (m.world - a0).dot(n0) * (h.world - a0).dot(n0) > 0.0:
				near_ = minf(near_, h.world.distance_to(m.world))
				if near_ < 5.0 and near_ > 1.6:
					_go(m.world - h.world)
		if near_ < 5.0:
			return
		if h.world.distance_to(spot) > 0.4:
			_go(spot - h.world)
		else:
			h._turn(-(spot - (a0 + b0) / 2.0).normalized())
		return
	if D.at in ["to_rip", "rip"]:
		var u2: Vector2 = D._net["u"]
		var off: float = (h.world - boss.world).dot(D.left(u2))
		if D.at == "rip" and absf(off) < 1.5:
			_go(D.left(u2) * (1.0 if off >= 0.0 else -1.0))
		return
	match D.at:
		"to_line", "cut", "falls":
			if _now == "her" and q != null:
				var to: Vector2 = q.world - p
				if to.length() > 0.9:
					_go(to)
				if D.at == "falls" and D.t > 0.34:
					# (his part done: out from under it, she stays)
					_go(p - q.world if p.distance_to(q.world) > 0.05 else Vector2(1, 1))
				return
			if _now == "off" and D.at == "falls" and D.t > 0.33:
				_go(p - D._target if p.distance_to(D._target) > 0.05 else Vector2(1, 0))
				return
			if _now == "on" and q != null:
				# (clear of her, that it comes down on him alone; and there he waits for it)
				if p.distance_to(q.world) < 5.5 and (D.at != "falls" or D.t < 0.33):
					var best := Vector2.ZERO
					var least := -INF
					for i in 16:
						var w := Vector2.from_angle(i * TAU / 16.0)
						if M.map.fits(p.x + w.x * 1.2, p.y + w.y * 1.2, 0.4) and (p + w).distance_to(b.world) > 1.9:
							var good: float = (p + w * 1.5).distance_to(q.world) - 0.25 * (p + w * 1.5).distance_to(_middle(D))
							if good > least:
								least = good
								best = w
					_go(best)
				_stepping = true
				return
			if D.at == "falls":
				# (it is to come down on him alone)
				if q != null and D._target.distance_to(q.world) < 2.1 and D.t < 0.4:
					_go(p - q.world if p.distance_to(q.world) > 0.05 else Vector2(1, 0))
				return
		"under":
			if D.t > 0.75 and _swing <= 0.0:
				_swing = 0.55
				h.auto_attack = true
			return
		"to_net", "net":
			if _now == "caught" or not D._net.has("u"):
				return
			var u: Vector2 = D._net["u"]
			if D.at == "net" and D.boss_ready():
				var ends: Array = D.net_ends()
				var a := Vector2(ends[0].x, ends[0].y)
				var c := Vector2(ends[1].x, ends[1].y)
				var way := (c - a).normalized()
				var hole: Vector2 = (a + c) / 2.0 + way * float(D._net["patch"])
				var side: float = (hole - p).dot(way)
				if absf(side) > 0.12:
					_go(way * side)
				elif D.t > 1.3:
					_go(-u)
			return
	# (tied up, or blind: at them)
	var foe = null
	if D.at == "tied":
		foe = b
	elif D.at == "to_sew":
		return
	elif q != null and D.at in ["darn", "sew"]:
		foe = q if D.t > 1.4 or D.at == "darn" else null
	elif q != null and q.h2.act != null and q.h2.doing() == "quill:blind":
		foe = q
	else:
		foe = b if b != null else q
	if foe == q and b != null and _spares(D):
		foe = b
	if foe == null:
		return
	if Bare.ON and D.at == "" and _steps_out(D, b, q, dt):
		return
	var to: Vector2 = foe.world - p
	h._turn(to.normalized())
	if Bare.ON and foe == b:
		_beside(D, b)
		return
	# THE SNIP: in on the side it comes from
	if foe == b and b.h2.act != null and b.h2.doing().begins_with("scraper:snip"):
		var l: Vector2 = D.left(b.face) * float(b.h2.side())
		var spot: Vector2 = b.world + b.face * 0.55 + l * 1.75
		if p.distance_to(spot) > 0.25 and float(b.h2.act["t"]) > 0.12:
			_go(spot - p)
		elif p.distance_to(spot) <= 0.5:
			h.auto_attack = true
		return
	var least: float = foe.r * 0.8 + 0.5
	if to.length() > least + 0.7:
		_go(to)
		return
	# (beside it as we see it, not between it and us)
	if (p.x + p.y) > (foe.world.x + foe.world.y) + 1.5 and foe.h2.act == null:
		_go(Vector2(-1, 0.4) if p.x - p.y > foe.world.x - foe.world.y else Vector2(0.4, -1))
		return
	_strike(b, q)


## (a film: whatever else he is at, who stands in his reach is struck; not while he steps out, nor under the sheet)
func _never_idle() -> void:
	if not Bare.ON or h.auto_attack or h.auto_whirl or _stepping:
		return
	var D = boss.h2.duet if is_instance_valid(boss) else quill.h2.duet
	if D.alone or D.at == "under":
		return
	for m in ([boss] if _spares(D) else [quill, boss]):
		if is_instance_valid(m) and not m.dead and h.world.distance_to(m.world) < 2.5 + (0.4 if m == boss else 0.0):
			if h.auto_dir == Vector2.ZERO:
				h._turn((m.world - h.world).normalized())
			_strike(boss if is_instance_valid(boss) and not boss.dead else null, quill if is_instance_valid(quill) and not quill.dead else null)
			return


## (a film: the middle he leads them round, a little farther from the near rim than the hall's own)
func _middle(D) -> Vector2:
	return D._mid + (Vector2.ONE * -float(_arg_or("up", 0.9)) + Vector2(1, -1) * float(_arg_or("right", 0.0)) if Bare.ON else Vector2.ZERO)


## (a film) She is worn down, and has not yet sewn his shadow or darned the ground: he goes for the other one till she has.
func _spares(D) -> bool:
	return Bare.ON and is_instance_valid(quill) and not quill.dead and quill.life < quill.max_life * float(_arg_or("spare", 0.3)) and not ("shadow sewn down" in D.told and "she darns it" in D.told)


func _arg_or(k: String, v: float) -> float:
	return float(M._arg(k)) if M._arg(k) != "" else v


## At him: his hold where it has two of them to go through, or is ready; else his tap.
var _spin := 0.0

func _strike(b, q) -> void:
	var near := 0
	for m in [b, q]:
		if m != null and h.world.distance_to(m.world) < 2.9:
			near += 1
	if Bare.ON and near == 2 and q != null and is_instance_valid(boss) and _spares(boss.h2.duet):
		# (his hold goes all round: not while she is to stand yet)
		_spin = 0.0
	# (his everyday swing; the great whirl twice in a film, no more: its ring lay over their heads)
	elif Bare.ON and _spin <= 0.0 and near > 0 and float(h.readiness()["whirl"]) >= 1.0 and _whirled < int(_arg_or("whirls", 2)) and boss.h2.duet.clock > 9.0 + 26.0 * _whirled:
		_spin = 1.5
		_whirled += 1
	if _spin > 0.0:
		h.auto_whirl = true
	else:
		h.auto_attack = true


## (a film) HIS PLACE AGAINST THE SCRAPER: beside its claws, a stride off its body, never in it: on the side the shears come from while it snips, else on the nearer one; and there he strikes.
func _beside(D, b) -> void:
	var p: Vector2 = h.world
	var f: Vector2 = b.face
	var l: Vector2 = D.left(f)
	var c := Geometry2D.get_closest_point_to_segment(p, b.world - f * 2.3, b.world + f * 1.2)
	var s := 1.0 if (p - b.world).dot(l) >= 0.0 else -1.0
	if b.h2.act != null and b.h2.doing().begins_with("scraper:snip"):
		s = float(b.h2.side())
	elif absf((p - b.world).dot(l)) < 1.0:
		# (either would do: the one toward the middle)
		s = 1.0 if (_middle(D) - b.world).dot(l) >= 0.0 else -1.0
	var spot: Vector2 = b.world + f * 0.9 + l * s * 2.0
	var off := p - c
	h._turn((b.world + f * 0.5 - p).normalized())
	if off.length() < 1.45:
		# (out of it first, and along it toward his place)
		_go((off.normalized() if off.length() > 0.1 else l * s) * 1.2 + (spot - p).limit_length(1.0) * 0.6)
	elif p.distance_to(spot) > 0.45:
		var way := (spot - p).normalized()
		# (round its head and not through it)
		if Geometry2D.segment_intersects_segment(p, spot, b.world - f * 2.3, b.world + f * 1.2) != null:
			way = ((b.world + f * 2.9) - p).normalized()
		_go(way)
	if off.length() < 2.7:
		_strike(b, null)


## A GOOD PLAYER'S RHYTHM, for a film: two or three blows, then out from between them to open floor, so that one of them comes after him and the other is left behind; then in again.
var _in_for := 0.0
var _out_for := 0.0
var _out_to := Vector2.ZERO
var _stepping := false
var _whirled := 0

func _steps_out(D, b, q, dt: float) -> bool:
	if b == null or q == null:
		return false
	var p: Vector2 = h.world
	if _out_for > 0.0:
		_in_for = 0.0
		if p.distance_to(_out_to) < 0.4:
			_out_for = 0.0
			return false
		_go(_out_to - p)
		_stepping = true
		return true
	if p.distance_to(b.world) < 3.2 or p.distance_to(q.world) < 2.4:
		_in_for += dt
	# (the fight has gone off to one side: back to the middle of their ground, and they come after him)
	if p.distance_to(_middle(D)) > float(_arg_or("near", 4.4)) and _in_for > 0.8:
		var on: Vector2 = _middle(D) + (_middle(D) - p).normalized() * 1.0
		_in_for = 0.0
		_out_to = on
		_out_for = 1.8
		_stepping = true
		return true
	# (sooner when both are on him)
	if _in_for < float(_arg_or("stays", 4.4)) * (0.41 if maxf(p.distance_to(b.world), p.distance_to(q.world)) < 2.8 else 1.0):
		return false
	var best := -INF
	for i in 16:
		var w := Vector2.from_angle(i * TAU / 16.0)
		var far := 0.0
		while far < 5.0 and M.map.fits(p.x + w.x * (far + 0.4), p.y + w.y * (far + 0.4), 0.4):
			far += 0.4
		if far < 2.8:
			continue
		var at: Vector2 = p + w * far
		var clear := minf(at.distance_to(b.world), at.distance_to(q.world)) + 0.5 * minf(p.distance_to(b.world) + w.dot(p - b.world), p.distance_to(q.world) + w.dot(p - q.world))
		# (in the open, and across the picture rather than up or down it)
		var c := clear - 0.8 * at.distance_to(_middle(D)) + 0.5 * absf(w.x - w.y)
		if c > best:
			best = c
			_out_to = at
	_in_for = 0.0
	if best == -INF:
		return false
	_out_for = 0.9
	_stepping = true
	return true


## Who has fallen lies free: he goes three strides off from there, to the side as we see it, and looks.
func _stands_off(at: Vector2) -> void:
	var off: Vector2 = h.world - at
	var side := Vector2(1, -1).normalized() * (1.0 if off.dot(Vector2(1, -1)) >= 0.0 else -1.0)
	var spot: Vector2 = M._free_near(at + side * 3.2)
	if off.length() < 2.9 and h.world.distance_to(spot) > 0.3:
		_go(spot - h.world)
	else:
		h._turn(-off.normalized())


## One of them left, with the other's tool: out of the way of what is wound up, and at it when it is stuck or sways.
func _alone_play(D) -> void:
	_spin -= M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	# (while the one that is left cries over the other he stands off, and sees it)
	var cries = boss if is_instance_valid(boss) and not boss.dead else quill
	if Bare.ON and is_instance_valid(cries) and D.grieves(cries):
		_stands_off(D._lies)
		return
	var m = boss if is_instance_valid(boss) and not boss.dead else quill
	if not is_instance_valid(m) or m.dead:
		return
	var d: Vector2 = h.world - m.world
	var id: String = m.h2.doing()
	h._turn(-d.normalized())
	if id in ["scraper:lance", "scraper:jab"]:
		var off := d.dot(D.left(m.face))
		if absf(off) < 1.3:
			_go(D.left(m.face) * (1.0 if off >= 0.0 else -1.0))
			return
	elif id in ["quill:swing", "quill:whirl"] and (id == "quill:whirl" or float(m.h2.act["t"]) < 0.75):
		if d.length() < 3.6:
			_go(d.normalized() + (_middle(D) - h.world).limit_length(1.0) * 0.7)
		return
	var least: float = m.r * 0.8 + 0.6
	# (a film: he keeps to the side of it toward the middle of the yard, so that it comes after him there and not out of the picture)
	var in_: Vector2 = _middle(D) - m.world
	if Bare.ON and in_.length() > float(_arg_or("in", 2.2)) and d.length() < least + 2.0 and d.normalized().dot(in_.normalized()) < 0.5:
		var round_ := d.orthogonal().normalized()
		_go(round_ * (1.0 if round_.dot(in_) >= 0.0 else -1.0) + d.normalized() * clampf(least + 0.3 - d.length(), -1.0, 1.0))
		if d.length() < least + 0.7:
			_strike(m, null)
	elif d.length() > least + 0.7:
		_go(-d)
	else:
		_strike(m, null)


## Whether `p` will be struck within `soon` seconds by what they are at.
func _hot(p: Vector2, soon: float) -> bool:
	for q in M._monsters.perils.list:
		var n := str(q.get("a1", ""))
		var src = q.get("src")
		if not (n.begins_with("scraper:") or n.begins_with("quill:")) or src == null or not is_instance_valid(src) or src.dead:
			continue
		if n == "scraper:aim" and src.h2.act != null:
			var left: float = (float(q["dur"]) - float(q["t"]))
			var r := SR.rel_of(src.world, src.face, p)
			match int(q["c"]):
				0:
					if left < soon + 0.25 and r.distance_to(SR.SNAP_AT) < SR.SNAP_R + 0.4:
						return true
				1:
					var b := SR.rel_of(Vector2(src.h2.act["x"], src.h2.act["y"]), src.face, p)
					if b.x < 0.5 and b.x > -SR.RUSH_LANE - 0.4 and absf(b.y) < SR.RUSH_HALF + 0.35:
						return true
				2:
					if left < soon + 0.7 and r.length() < SR.SCOUR_REACH + 0.4 and absf(atan2(r.y, r.x)) < deg_to_rad(SR.SCOUR_HALF) + 0.15:
						return true
				3:
					if r.x > SR.STRIP_FROM - 0.4 and r.x < SR.STRIP_FROM + SR.STRIP_TILES + 0.4 and absf(r.y) < SR.STRIP_HALF + 0.35:
						return true
		elif n == "quill:aim" and p.distance_to(src.world + src.face * QL.STAB_AT) < QL.STAB_R + 0.4:
			return true
		elif n == "quill:line" and int(q["done"]) == 0 and float(q["t"]) < 1.2:
			for e in [Vector2.ZERO, src.face * 0.25, src.face * -0.25]:
				if QL.on_line(Vector2(q["x"], q["y"]), Vector2(q["fx"], q["fy"]), int(q["c"]), p + e):
					return true
		elif n == "scraper:strip" and int(q["done"]) != 2:
			var r := SR.rel_of(Vector2(q["x"], q["y"]), Vector2(q["fx"], q["fy"]), p)
			if r.x > SR.STRIP_FROM - 0.4 and r.x < SR.STRIP_FROM + SR.STRIP_TILES + 0.4 and absf(r.y) < SR.STRIP_HALF + 0.35:
				return true
	return false


var _n := 0

func _play() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	# (a player with his wits about him, not a machine: he sees it late one time in three)
	_n += 1
	if _hot(p, 0.9 if M._arg("hold") == "1" else (0.42 if posmod(_n / 80, 3) > 0 else 0.12)):
		var best := Vector2.ZERO
		var best_d := INF
		for i in 16:
			var w := Vector2.from_angle(i * TAU / 16.0)
			for k in range(1, 12):
				var q := p + w * 0.3 * k
				if not M.map.walkable(floori(q.x), floori(q.y)):
					break
				if not _hot(q, 0.5):
					var cost := 0.3 * k - 0.15 * w.dot((boss.world - p).normalized() if is_instance_valid(boss) else Vector2.ZERO)
					if cost < best_d:
						best_d = cost
						best = w
					break
		if best != Vector2.ZERO:
			_go(best)
			return
	# (for a film: as the Quill comes to sew he stays by the Scraper and holds his sword (gone from it, it would rush after him and leave
	# the Quill behind, and that ends the sewing); it sewing, he stands off a moment, that it is seen; then he strikes it from it)
	if M._arg("hold") == "1" and is_instance_valid(quill) and not quill.dead and quill.h2.act != null and is_instance_valid(boss) and not boss.dead:
		var qa: Dictionary = quill.h2.act
		var comes: bool = int(qa["i"]) in [QL.I_TAKEOFF, QL.I_FLY, QL.I_LAND] and int(quill.h2.a1.get("what", 0)) == 2
		if comes or int(qa["i"]) == QL.I_WRITE and float(qa["t"]) < 2.2:
			var off: Vector2 = p - boss.world
			h._turn(-off.normalized())
			if comes and off.length() > 1.0:
				_go(-off)
			elif not comes and off.length() < 3.0:
				_go(off if off.length() > 0.1 else Vector2(1, 0))
			return
	var foe = null
	var near := INF
	for o in [boss, quill]:
		if is_instance_valid(o) and not o.dead:
			# (the one who sews first; else the nearer)
			var d: float = o.world.distance_to(p) - (3.0 if o == quill and Pair.perched(o) else 0.0)
			if d < near:
				near = d
				foe = o
	if foe == null:
		return
	var to: Vector2 = foe.world - p
	h._turn(to.normalized())
	var least: float = foe.r * 0.8 + 0.35
	if to.length() < least:
		_go(-to if to.length() > 0.1 else Vector2(1, 0.2))
		h.auto_attack = true
		return
	if to.length() > least + 0.75:
		if not _hot(p + to.normalized() * 0.6, 0.35):
			var side := Vector2(1.0, -0.25) if p.x - p.y > foe.world.x - foe.world.y else Vector2(-0.25, 1.0)
			_go(foe.world + side * (least + 0.4) - p if to.length() < 5.0 else to)
		return
	h.auto_attack = true
