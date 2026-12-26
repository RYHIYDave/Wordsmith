## THE CANTOR'S FIGHT DONE OVER, IN THE RUNNING GAME (`--only=cantorfights --cantoranew=1 --cantorfight=1 --shots=<ABS dir> --phone=1266x585 --touch=1`): floor 8.
##   `--what=poses [--at=toll,sand] [--lay=floor8v3_n2]`  each of his moves begun, pictured at the seconds POSES says, the hero before him
##   `--what=film [--only_acts=sand,toll] [--secs=75] [--start=0.6] [--react=0.35] [--first=2]`  (with --write-movie <file>.avi for its sound) one played fight: every picture as the
##                   phone shows it in <shots>/frames/, named by its frame; sounds.json; lines CANTORFILM for the cut
##   `--what=signs [--tries=30]`  the ground each move marks against the ground it strikes: the hero set down at random, held there, the move played (--headless is quicker)
##   `--what=figures` each of his three drawings as it lies in the sand, whole: with him in the middle of it, and `_room` without him and the hero
##   `--what=ground` his ground as a map, four dots a tile, round its middle (tools/bake_cantor_sand.py fits the figures to it)
##   `--what=walls`  in this laying: from how much of his ground a hero has a wall of the canyon near enough behind him that the shout comes back in his face
extends "res://scripts/check_boss_shapes.gd"

const Iso := preload("res://scripts/iso.gd")
const Bare := preload("res://scripts/bare_film.gd")
const Rules := preload("res://scripts/act1/cantor_fight.gd")
const Fx := preload("res://scripts/act1/cantor_fight_fx.gd")

## name: [act, where the hero stands from him (screen, x right, y down; tiles), the share of his life, seconds, voices gone]
const POSES := {
	"toll": [0, Vector2(-1, 0.25), 4.6, 1.0, [0.2, 0.4, 0.55, 0.7, 0.8, 0.86, 0.9, 0.96, 1.1, 1.4, 1.72, 1.82]],
	"tollnear": [0, Vector2(1, 0.4), 1.5, 1.0, [0.4, 0.62, 0.8, 0.93]],
	"tollup": [0, Vector2(0.3, -1), 4.0, 1.0, [0.4, 0.62, 0.8, 0.88, 0.93, 1.3]],
	"tolldown": [0, Vector2(-0.4, 1), 3.4, 1.0, [0.4, 0.62, 0.8, 0.88, 0.93, 1.3]],
	"sand": [3, Vector2(-1, 0.5), 4.0, 1.0, [0.5, 1.2, 1.7, 2.3, 2.45, 2.6, 2.75, 3.2]],
	"sand2": [3, Vector2(-1, 0.5), 4.0, 1.0, [1.6, 2.35, 2.55]], "sand3": [3, Vector2(-1, 0.5), 4.0, 1.0, [1.6, 2.35, 2.55]],
	"shout": [2, Vector2(-1, -0.35), 3.4, 1.0, [0.5, 0.92, 1.06, 1.2, 1.35, 1.5, 1.7, 1.9, 2.3, 3.0]],
	"point": [1, Vector2(-1, 0.3), 4.0, 0.49, [0.2, 0.5, 0.9, 1.1, 1.3, 1.5, 1.7, 2.0]],
	"chord": [4, Vector2(-1, 0.3), 4.6, 0.3, [0.6, 1.2, 1.5, 1.9, 2.05, 2.2, 2.4, 2.7, 3.1, 4.2]],
	"stoll": [0, Vector2(-1, 0.25), 4.6, 1.0, [0.34, 0.5, 0.8]], "ssand": [3, Vector2(-1, 0.5), 4.0, 1.0, [0.85, 1.3, 1.95]], "sshout": [2, Vector2(-1, -0.35), 3.4, 1.0, [0.25, 0.5, 0.86]],
	"spoint": [1, Vector2(-1, 0.3), 4.0, 0.49, [0.52, 0.7, 0.93]], "schord": [4, Vector2(-1, 0.3), 4.6, 0.3, [0.7, 1.12, 1.8]],
	"behind": [0, Vector2(0.3, -1), 4.0, 0.45, [0.2, 0.7, 1.4]],
	"chordall": [4, Vector2(1, 0.3), 4.6, 0.3, [2.2, 2.5]],
}


func run(main, hero, d: String, _w := "") -> void:
	M = main
	h = hero
	dir = d
	which = "cantor"
	HeroS.BOSS_HIT_HARDER = false
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	lay = M._arg("lay")
	if M._arg("what") == "film":
		await _film_it()
		return
	await _setup(8)
	if M._touch != null:
		M._touch.on = true
	M.loot.taught = true
	M.loot.level = 4
	M.loot.points = 0
	print("CANTORFIGHT laid %s, he is %s by %s" % [load("res://scripts/new_floor.gd").pick, boss.art.name, boss.h2.get_script().resource_path])
	if M._arg("what") == "film":
		return
	if M._arg("what") == "signs":
		await _signs()
		return
	if M._arg("what") == "walls":
		_walls()
		return
	if M._arg("what") == "figures":
		await _figures()
		return
	if M._arg("what") == "ground":
		var F = Fx.of(boss)
		print("CANTORGROUND middle %s" % F.mid)
		for y in range(-52, 53):
			var l := ""
			for x in range(-52, 53):
				l += "#" if F.bare_rock(F.mid + Vector2(x, y) * 0.25) else "."
			print("CG " + l)
		return
	await _poses()


func _film_it() -> void:
	var Pf = load("res://scripts/check_boss_profile.gd").new()
	Pf.M = M
	Pf.h = h
	Pf.dir = dir
	Pf.kind = "cantor"
	Pf.SINGERS_FIRST = int(M._arg("first")) if M._arg("first") != "" else (1 if Bare.ON else 2)
	Pf.REACT = float(M._arg("react")) if M._arg("react") != "" else 0.35
	Pf.lay = lay
	var acts: PackedStringArray = M._arg("only_acts").split(",", false)
	var L = null
	DirAccess.make_dir_recursive_absolute(dir + "/frames")
	var box := {"on": false, "from": 0, "said": "-", "L": null}
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	Pf.before_fight = func():
		_seasoned()
		if Bare.ON:
			Bare.plain(h, Array(M._arg("words").split(",")) if M._arg("words") != "" else ["power"], ["fleet", "quickdraw", "hail"], ["power"] if M._arg("behind") != "0" else [])
			Bare.wordless(M)
		var b = Pf._boss_of()
		if M._arg("start") != "" and b != null:
			b.life = b.max_life * float(M._arg("start"))
		if M._arg("life") != "" and b != null and not b.has_meta("filmed"):
			b.set_meta("filmed", true)
			b.max_life = roundf(b.max_life * float(M._arg("life")))
			b.life = b.max_life
		box["on"] = true
		box["from"] = Engine.get_frames_drawn()
	var clock := func() -> float: return (Engine.get_frames_drawn() - int(box["from"])) / 30.0
	RenderingServer.frame_post_draw.connect(func():
		if not box["on"]:
			return
		if not Bare.ON:
			var img: Image = M.get_viewport().get_texture().get_image()
			img.resize(1266, 584, Image.INTERPOLATE_BILINEAR)
			img.save_jpg("%s/frames/%05d.jpg" % [dir, Engine.get_frames_drawn()], 0.93)
		var b = Pf._boss
		if b == null or not is_instance_valid(b):
			return
		preload("res://scripts/pair_signs_log.gd").one(b, h)
		if not acts.is_empty() and b.h2 != null and "ACTS" in b.h2:
			for i in b.h2.cds.size():
				if not acts.has(str(b.h2.ACTS[i]["id"]).trim_prefix("cantor:")):
					b.h2.cds[i] = 99.0
				elif i > 0:
					b.h2.cds[i] = minf(b.h2.cds[i], 3.0)
		var now: String = "dead" if b.dead else ("" if b.h2.act == null else str(b.h2.ACTS[b.h2.act["i"]]["id"]))
		# (a film: his greatest after one of his singers is silenced, that one sees the way through it)
		if Bare.ON and not b.dead and b.h2.cds.size() > Rules.CHORD and b.h2.act == null and b.h2.gone_voices() == 0:
			b.h2.cds[Rules.CHORD] = maxf(float(b.h2.cds[Rules.CHORD]), 0.5)
		if now != box["said"]:
			box["said"] = now
			if now == "dead":
				Bare.mark("falls")
			print("CANTORFILM %d %s" % [Engine.get_frames_drawn(), now])
			if now == "cantor:chord":
				print("CANTORFILM voices gone %d (a bit each)" % b.h2.gone_voices())
			if now == "cantor:bellow":
				var to_: Vector2 = (h.world - b.world).normalized()
				print("CANTORFILM the wall behind the hero: %.1f from his mouth; they are %.1f apart; the hero wants %s, is at %s" % [Fx.of(b).wall_from(b.world + to_ * 0.7, to_, 9.5), h.world.distance_to(b.world), _wall_at, h.world]))
	if Bare.ON:
		clock = func() -> float: return Engine.get_frames_drawn() / 30.0
		Bare.mark("music")
	L = load("res://scripts/sfx_log.gd").put_on(M, clock)
	M.get_tree().process_frame.connect(func():
		M.loot.points = 0
		if L != null and Pf._boss != null and is_instance_valid(Pf._boss):
			L.boss = Pf._boss)
	if M._touch != null:
		var off := func(): M._touch.on = false
		M.get_tree().process_frame.connect(off)
		M.get_tree().physics_frame.connect(off)
		var late := _Late.new()
		late.touch = M._touch
		late.process_priority = 100000
		M.add_child(late)
	if Bare.ON:
		Pf.walk_in = _walks_in
		Pf.steer = _to_the_wall
		Pf.stay = _till_he_aims
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 8)
	var rec: Dictionary = await Pf._fight(cls, 8, "good", float(M._arg("secs")) if M._arg("secs") != "" else 90.0)
	print("CANTORFILM OVER %d after %.1f s, won %s, moves %s, held %.1f MB" % [Engine.get_frames_drawn(), float(rec.get("t", 0.0)), rec.get("won"), Rules.tally, _held_of(Pf._boss) / 1e6])
	h.auto_attack = false
	h.auto_whirl = false
	if Bare.ON:
		# (he stands off beside him, and sees it)
		var b = Pf._boss
		var w := 0.0
		while w < 7.6 and rec.get("won"):
			await M.get_tree().process_frame
			w += M.get_process_delta_time()
			h.auto_dir = Vector2.ZERO
			if is_instance_valid(b):
				var off: Vector2 = h.world - b.world
				var beside: Vector2 = b.world + (Vector2(-1, 1) if off.x < off.y else Vector2(1, -1)).normalized() * 3.6
				if w < 1.6 and h.world.distance_to(beside) > 0.3:
					var way: Vector2 = beside - h.world
					h.auto_dir = Iso.to_screen(way.x, way.y).normalized()
				else:
					h._turn(-off.normalized())
		Bare.mark("end")
	else:
		h.auto_dir = Vector2(-0.8, 0.6)
		await M._wait(0.5)
		h.auto_dir = Vector2.ZERO
		await M._wait(4.2 if rec.get("won") else 0.3)
	box["on"] = false
	print("CANTORFILM END %d, from %d" % [Engine.get_frames_drawn(), int(box["from"])])
	L.write(dir + "/sounds.json")


## THE CLEVER ANSWER TO HIS SHOUT, once in a film: as it is due he goes and stands with a wall of the gorge close behind him, and the Cantor comes after; it comes back in his own face.
## (which way now; ZERO: nothing of the kind; INF: he stands there and waits for it)
var _wall_at := Vector2.INF

func _to_the_wall(b) -> Vector2:
	var R = b.h2
	if R == null or R.act != null or not R.singers.is_empty() or int(R.tally.get("own_face", [0, 0])[0]) > 0 or float(R.cds[Rules.SHOUT]) > 5.0:
		_wall_at = Vector2.INF if R != null and R.act == null else _wall_at
		return _to_the_middle(b)
	var F = Fx.of(b)
	if _wall_at == Vector2.INF:
		var best := INF
		for i in 24:
			var f := Vector2.from_angle(TAU * i / 24.0)
			var wall: float = F.wall_from(F.mid, f, 12.0)
			if wall == INF or wall < 2.0:
				continue
			var at: Vector2 = F.mid + f * (wall - 0.65)
			# (a wall behind or beside, never the near rim: the shout runs across the picture, whole, and one sees what it breaks)
			if f.x + f.y > 0.15:
				continue
			var cost: float = at.distance_to(h.world) + 6.0 * (1.0 - absf(f.x - f.y) / 1.4143)
			if M.map.fits(at.x, at.y, 0.4) and cost < best:
				best = cost
				_wall_at = at
	if _wall_at == Vector2.INF:
		return Vector2.ZERO
	return Vector2.INF if h.world.distance_to(_wall_at) < 0.3 else _wall_at - h.world


## (between his moves he leads him off the near rim: the ground fills the picture then)
func _to_the_middle(b) -> Vector2:
	var R = b.h2
	if R == null or R.act != null:
		return Vector2.ZERO
	var up: Vector2 = Fx.of(b).mid + Vector2(-0.9, -0.9)
	var low: float = ((h.world - up).x + (h.world - up).y) / 1.4143
	var aside: float = ((h.world - up).x - (h.world - up).y) / 1.4143
	if low > 0.8:
		return Vector2(-1, -1) + (up - h.world).limit_length(1.0) * 0.5
	# (nor off to one side of it)
	return (up - h.world) if absf(aside) > 3.2 else Vector2.ZERO


## (his shout begun and a wall close behind the hero: he stands till the aim is taken, then slips aside)
func _till_he_aims(b) -> bool:
	var R = b.h2
	if R == null or R.act == null or int(R.act["i"]) != Rules.SHOUT or float(R.act["t"]) > float(Rules.VOICE["aim"]) + 0.04 or int(R.tally.get("own_face", [0, 0])[0]) > 0:
		return false
	var to: Vector2 = (h.world - b.world).normalized()
	return Fx.of(b).wall_from(b.world + to * 0.7, to, 9.5) <= Rules.NEAR


## He comes in by the way one comes, and his entrance plays (its own rules set it off).
func _walks_in(b) -> void:
	var from: Vector2 = b.world
	var area = M.map.area("boss")
	if area != null:
		var mid := Vector2(float(area["blob"]["x"]), float(area["blob"]["y"]))
		from = mid + (mid - b.world).limit_length(6.0)
	h.world = M._free_near(from)
	h._place()
	await M._wait(1.2)
	print("CANTORFILM he waits at %s, the hero from %s" % [b.world, h.world])
	Bare.mark("begin")
	var w := 0.0
	while w < 40.0 and (b.waits or b.cine != null):
		h.auto_dir = Vector2.ZERO
		if b.cine == null or b.cine.waiting:
			var way: Vector2 = b.world - h.world
			h.auto_dir = Iso.to_screen(way.x, way.y).normalized()
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	Bare.mark("fight")


func _held_of(b) -> int:
	if b == null or not is_instance_valid(b):
		return 0
	boss = b
	return _held()


class _Late extends Node:
	var touch
	func _process(_dt: float) -> void:
		touch.on = true


func _quiet() -> void:
	boss._cd = 99.0
	h.life = h.max_life
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 99.0


func _poses() -> void:
	var home: Vector2 = hold
	var area = M.map.area("boss")
	if area != null:
		home = M._free_near(Vector2(float(area["blob"]["x"]), float(area["blob"]["y"])))
	var only: PackedStringArray = str(M._arg("at")).split(",") if M._arg("at") != "" else PackedStringArray()
	for name in POSES:
		if not only.is_empty() and not only.has(name):
			continue
		var q: Array = POSES[name]
		boss.life = boss.max_life * float(q[3])
		h.unhurt = true
		boss.world = home
		var way: Vector2 = Iso.to_world(q[1]).normalized()
		h.world = M._free_near(home + way * float(q[2]))
		h._place()
		var w := 0.0
		while w < (4.4 if float(q[3]) < 0.5 and boss.h2.singers.is_empty() else 0.5):
			_quiet()
			boss.world = home
			await M.get_tree().process_frame
			w += M.get_process_delta_time()
		if name in ["chord", "schord"]:
			boss.h2.singers[0].hurt(1e9)
			await M._wait(0.8)
		boss.world = home
		boss.h2.start_act(boss, boss.h2.ACTS, int(q[0]), h)
		var t := 0.0
		for i in q[4].size():
			while t < float(q[4][i]):
				if boss.h2.act == null:
					_quiet()
				h.life = h.max_life
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			await M._snap("%s/%s_%02d.png" % [dir, name, i])
			# (`--room=1`: and the room alone, without him and the hero)
			if M._arg("room") == "1":
				for it in [boss, h]:
					RenderingServer.canvas_item_set_visible(it.get_canvas_item(), false)
				await M._snap("%s/%s_%02d_room.png" % [dir, name, i])
				if name.begins_with("s"):
					await _covers(name, i)
				for it in [boss, h]:
					RenderingServer.canvas_item_set_visible(it.get_canvas_item(), true)
		while boss.h2.act != null or boss.h2._next >= 0:
			h.life = h.max_life
			await M.get_tree().process_frame
			if boss.h2.act == null and boss.h2._next < 0:
				break
		print("CANTORFIGHT %s done; %d draws a frame, sheets held %.1f MB" % [name, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), _held() / 1e6])
		print("CANTORFIGHT %s heard: %s; its bus last %s" % [name, " ".join(boss.mgr.sfx.heard.slice(-10).map(func(q): return q[0])), boss.mgr.sfx.last_player.bus if boss.mgr.sfx.last_player != null else ""])
	if only.is_empty() or only.has("die"):
		boss.world = home
		boss.hurt(1e9)
		var t := 0.0
		for T in [0.5, 1.0, 1.3, 1.8, 2.6, 4.0]:
			while t < T:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			await M._snap("%s/die_%d.png" % [dir, roundi(T * 10)])
	print("CANTORFIGHT the hero lies low still: %s" % [not boss.mgr.sfx.mix.is_empty() if is_instance_valid(boss) else "he is gone"])
	print("CANTORFIGHT POSES done")


## How much of what is struck is covered by the sign (tools/sign_covers.py reads it): the room once more without the signs, and the places on the picture that lie in the mark.
func _covers(name: String, i: int) -> void:
	var F = Fx.of(boss)
	var T: Transform2D = M.get_viewport().get_canvas_transform()
	var pts: Array = []
	for key in F.marked:
		if not F._asked.has("sign_" + key) and not (F._quads.has("sign_" + key) and F._quads["sign_" + key].visible):
			continue
		for y in range(-70, 71):
			for x in range(-70, 71):
				var p: Vector2 = (F.marked[key][0] as Vector2) + Vector2(x, y) * 0.17
				if F.bare_rock(p) and F.in_mark(p, F.marked[key]):
					var q: Vector2 = T * Iso.to_screen(p.x, p.y)
					pts.append([roundi(q.x), roundi(q.y)])
	F.mute = true
	await M.get_tree().process_frame
	await M.get_tree().process_frame
	for key in F._quads:
		if str(key).begins_with("sign_"):
			F._quads[key].visible = false
	await M._snap("%s/%s_%02d_none.png" % [dir, name, i])
	F.mute = false
	var f := FileAccess.open("%s/%s_%02d_in.json" % [dir, name, i], FileAccess.WRITE)
	f.store_string(JSON.stringify(pts))


func _figures() -> void:
	var F = Fx.of(boss)
	h.unhurt = true
	for k in 3:
		boss.h2.act = null
		F._heart = F.mid
		F._wide = F.fits
		F.song(k, 0.0, 1.2)
		var w := 0.0
		while w < 3.4:
			boss.world = F.mid
			boss.face = Vector2(1, 1).normalized()
			boss._cd = 99.0
			boss.state = "chase"
			h.world = F.mid + Vector2(2.4, 2.4)
			h._place()
			h.life = h.max_life
			await M.get_tree().process_frame
			w += M.get_process_delta_time()
			if w > 1.0 and w < 1.1 and k == 0:
				await M._snap("%s/figure_%d_runs.png" % [dir, k])
		await M._snap("%s/figure_%d.png" % [dir, k])
		for it in [boss, h]:
			RenderingServer.canvas_item_set_visible(it.get_canvas_item(), false)
		await M._snap("%s/figure_%d_room.png" % [dir, k])
		for it in [boss, h]:
			RenderingServer.canvas_item_set_visible(it.get_canvas_item(), true)
	print("CANTORFIGURES done")


func _held() -> int:
	var n := 0
	var arts := [boss.art]
	for o in boss.h2.singers:
		if is_instance_valid(o):
			arts.append(o.art)
	for a in arts:
		for s in a.sheets:
			if s != null:
				n += s.get_width() * s.get_height()
	return n


func _signs() -> void:
	var home: Vector2 = hold
	var area = M.map.area("boss")
	if area != null:
		home = M._free_near(Vector2(float(area["blob"]["x"]), float(area["blob"]["y"])))
	h.practice = true
	h.unhurt = false
	var F = Fx.of(boss)
	var R := RandomNumberGenerator.new()
	R.seed = 4
	for q in [["toll", 0, 1.0, 0.86], ["sand", 3, 1.0, 2.15], ["shout", 2, 1.0, 0.97], ["point", 1, 0.49, 1.0], ["chord", 4, 0.3, 1.97]]:
		boss.life = boss.max_life * float(q[2])
		if q[0] == "point":
			for i in 90:
				_quiet()
				await M.get_tree().process_frame
		if q[0] == "chord" and not boss.h2.singers.is_empty():
			boss.h2.singers[1].hurt(1e9)
			await M._wait(0.6)
		var n := {"in_hit": 0, "in_missed": 0, "out_hit": 0, "out_missed": 0}
		for i in int(M._arg("tries")) if M._arg("tries") != "" else 30:
			_quiet()
			h.stats["dodge"] = 0.0
			h.stats["block_chance"] = 0.0
			boss.h2.act = null
			boss.h2._next = -1
			boss.world = home
			h.barrier = h.max_barrier
			F.things = []
			var spot := Vector2.INF
			while spot == Vector2.INF or not F.bare_rock(spot):
				spot = home + Vector2.from_angle(R.randf() * TAU) * R.randf_range(1.6, 7.0)
			# (he aims at where the hero is: aimed first, then the hero is set down near the mark's edge)
			var aim: Vector2 = spot
			h.world = aim
			h._place()
			await M.get_tree().process_frame
			boss.h2.start_act(boss, boss.h2.ACTS, int(q[1]), h)
			var from: Vector2 = Vector2.INF
			var inside := false
			var struck := false
			h.blow_log = []
			var w := 0.0
			var locked: float = {"toll": 0.45, "shout": 0.74, "point": 0.82}.get(q[0], 0.0)
			while w < float(q[3]) + 1.7 and boss.h2 != null:
				var t: float = boss.h2.act["t"] if boss.h2.act != null else 9.0
				if t >= locked and from == Vector2.INF:
					var side := Vector2.from_angle(R.randf() * TAU) * R.randf_range(0.2, 2.6)
					from = aim + (side if q[0] in ["toll", "shout", "point"] else Vector2.ZERO)
				h.world = aim if from == Vector2.INF else from
				h._invuln = 0.0
				h._knock_t = 0.0
				F.marked = {}
				await M.get_tree().process_frame
				w += M.get_process_delta_time()
				if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[3]) - 0.05 and float(boss.h2.act["t"]) < float(q[3]) and from != Vector2.INF:
					for k in F.marked:
						if F.marked[k][1]["shape"] == [0, 3, 2, 1, 4][["toll", "sand", "shout", "point", "chord"].find(q[0])]:
							inside = inside or F.in_mark(from, F.marked[k])
				# (his shout's way back, and his echo, are blows of their own)
				if not h.blow_log.is_empty() and (q[0] != "shout" or w < 1.95):
					struck = true
			n[("in_" if inside else "out_") + ("hit" if struck else "missed")] += 1
			if inside != struck:
				print("SIGNS   %s: %s though %s it, he %s from him" % [q[0], "struck" if struck else "not struck", "in" if inside else "out of", (from - boss.world).snapped(Vector2(0.01, 0.01))])
		print("SIGNS cantor %-6s stood in the mark: struck %d, not %d; stood out of it: struck %d, not %d" % [q[0], n["in_hit"], n["in_missed"], n["out_hit"], n["out_missed"]])
	print("SIGNS done")


func _walls() -> void:
	var F = Fx.of(boss)
	F.begin(boss, boss.h2)
	var c: Vector2 = F.mid
	var all := 0
	var good := 0
	var least := INF
	for y in range(-20, 21):
		for x in range(-20, 21):
			var p := c + Vector2(x, y) * 0.5
			if not M.map.fits(p.x, p.y, 0.4) or p.distance_to(c) > 8.5:
				continue
			all += 1
			# (he two and a half tiles off, some way round, so that there is a wall behind the hero as he shouts at them)
			var best := INF
			for i in 16:
				var f := Vector2.from_angle(TAU * i / 16.0)
				var at := p - f * 2.5
				if M.map.fits(at.x, at.y, 0.4):
					best = minf(best, F.wall_from(at + f * 0.7, f, 9.5))
			if best <= Rules.NEAR:
				good += 1
			least = minf(least, best)
	print("CANTORFIGHT WALLS: from %d of %d places of his ground (%d%%) a hero has a wall behind him that throws it back in his face; the nearest %.1f tiles from his mouth" % [good, all, roundi(100.0 * good / maxi(1, all)), least])
