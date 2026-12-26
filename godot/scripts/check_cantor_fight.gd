## THE CANTOR'S FIGHT DONE OVER, IN THE RUNNING GAME (`--only=cantorfights --cantoranew=1 --cantorfight=1 --shots=<ABS dir> --phone=1266x585 --touch=1`): floor 8.
##   `--what=poses [--at=bell,rings] [--lay=floor8v3_n2]`  each of his moves begun, pictured at the seconds POSES says, the hero before him
##   `--what=film [--only_acts=rings,bell] [--secs=75] [--start=0.6] [--react=0.35] [--first=2]`  (with --write-movie <file>.avi for its sound) one played fight: every picture as the
##                   phone shows it in <shots>/frames/, named by its frame; sounds.json; lines CANTORFILM for the cut
##   `--what=floor`  his floor without him and without anybody, before the fight; and as it lies when he has made each of his moves
##   `--what=fall [--all=1]`   a singer struck down: how he falls and lies, and the ring that goes over him; all four, as at his end
##   `--what=signs [--tries=30]`  the ground each move marks against the ground it strikes: the hero set down at random, held there, the move played (--headless is quicker)
##   `--what=ground` his ground as a map, four dots a tile, round its middle (tools/bake_cantor_sand.py fits the figures to it)
##   `--what=walls`  in this laying: from how much of his ground a hero has a wall of the canyon near enough behind him that the shout comes back in his face
extends "res://scripts/check_boss_shapes.gd"

const Iso := preload("res://scripts/iso.gd")
const Bare := preload("res://scripts/bare_film.gd")
const Rules := preload("res://scripts/act1/cantor_fight.gd")
const Fx := preload("res://scripts/act1/cantor_fight_fx.gd")

## name: [act, where the hero stands from him (screen, x right, y down; tiles), how far off, the share of his life, seconds, (from when to when he walks, and which way: screen)]
const POSES := {
	"1bell": [0, Vector2(-1, 0.25), 4.3, 1.0, [0.56, 0.68, 0.72, 0.76, 0.8, 0.92, 0.96, 1.0, 1.04, 1.3, 1.4, 1.5], [0.38, 0.86, Vector2(-0.6, -1)]],
	"2whirl": [1, Vector2(-1, 0.3), 3.4, 1.0, [0.4, 0.5, 0.56, 1.2, 1.35, 1.5, 1.6, 2.2, 2.3, 2.4, 2.6], [0.1, 0.55, Vector2(-1, 0.2)]],
	"3listen": [2, Vector2(-1, 0.1), 5.0, 1.0, [0.6, 0.8, 0.9, 1.3, 1.45, 1.55, 1.7, 1.9, 2.1, 2.3], [0.76, 1.4, Vector2(0, 1)]],
	"3right": [2, Vector2(1, 0.25), 3.6, 1.0, [1.3, 1.6, 1.8, 2.0, 2.2, 2.4, 2.6]],
	"3face": [2, Vector2(-1, -0.35), 4.6, 1.0, [3.1, 3.3, 3.5, 3.6, 3.7, 3.8, 3.9, 4.0, 4.1, 4.3, 4.6]],
	"4rings": [3, Vector2(-1, 0.4), 3.6, 1.0, [0.9, 1.0, 1.04, 1.4, 1.5, 1.6, 1.7, 2.0, 2.4, 2.9, 3.2]],
	"5choir": [4, Vector2(-1, 0.6), 3.0, 1.0, [0.5, 0.7, 0.85, 1.2, 1.35, 1.5, 1.6, 1.8, 2.0, 2.2]],
	"5choir4": [10, Vector2(0.4, 1), 1.8, 0.49, [1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3.0, 3.3, 3.6]],
	"6note": [5, Vector2(-1, 0.45), 1.6, 0.3, [1.2, 1.6, 2.0, 2.2, 2.6, 2.7, 2.8, 2.9, 3.0, 3.3, 3.6, 4.0]],
	"bell": [0, Vector2(-1, 0.25), 4.2, 1.0, [0.2, 0.4, 0.55, 0.66, 0.72, 0.78, 0.82, 0.86, 0.92, 1.0, 1.14, 1.2, 1.5, 2.0]],
	"bellnear": [0, Vector2(1, 0.4), 1.5, 1.0, [0.4, 0.62, 0.8, 0.93]],
	"bellup": [0, Vector2(0.3, -1), 4.0, 1.0, [0.4, 0.62, 0.8, 0.88, 0.93, 1.3]],
	"belldown": [0, Vector2(-0.4, 1), 3.4, 1.0, [0.4, 0.62, 0.8, 0.88, 0.93, 1.3]],
	"whirl": [1, Vector2(-1, 0.3), 4.6, 1.0, [0.3, 0.55, 0.75, 0.9, 1.05, 1.2, 1.35, 1.5, 1.65, 1.8, 1.95, 2.1, 2.3, 2.6]],
	"whirl3": [8, Vector2(1, 0.3), 5.0, 0.45, [0.5, 0.9, 1.3, 1.7, 2.1, 2.5, 2.9]],
	"listen": [2, Vector2(-1, -0.35), 4.6, 1.0, [0.3, 0.6, 0.92, 1.06, 1.2, 1.35, 1.5, 1.7, 1.9, 2.1, 2.3, 2.6, 3.0]],
	"listenup": [2, Vector2(0.4, -1), 3.4, 1.0, [0.6, 0.92, 1.2, 1.5, 1.8, 2.2]],
	"listendown": [2, Vector2(0.4, 1), 3.4, 1.0, [0.6, 0.92, 1.2, 1.5, 1.8, 2.2]],
	"face": [2, Vector2(-1, -0.35), 4.6, 1.0, [0.92, 1.3, 1.8, 2.1, 2.3, 2.5, 2.7, 2.9, 3.1, 3.4, 4.0]],
	"rings": [3, Vector2(-1, 0.3), 4.6, 1.0, [0.2, 0.4, 0.8, 1.06, 1.12, 1.25, 1.5, 1.75, 2.0, 2.4, 2.7, 3.0, 3.6, 4.2, 4.7, 5.0]],
	"choir": [4, Vector2(-1, 0.3), 4.0, 1.0, [0.2, 0.34, 0.6, 0.9, 1.1, 1.4, 1.8, 2.2]],
	"choir2": [9, Vector2(-1, 0.3), 4.0, 0.49, [0.34, 0.8, 1.1, 1.4, 1.8, 2.2, 2.6]],
	"choir4": [10, Vector2(-1, 0.3), 4.0, 0.49, [0.34, 0.8, 1.1, 1.4, 1.8, 2.2, 2.6, 3.0, 3.4]],
	"note": [5, Vector2(-1, 0.3), 4.6, 0.3, [0.5, 1.0, 1.44, 1.9, 2.3, 2.45, 2.55, 2.7, 2.9, 3.1, 3.4, 4.0]],
	"noteoff": [5, Vector2(-1, 0.1), 2.4, 0.3, [2.5, 2.6, 2.7, 2.77, 2.84, 2.9, 2.97, 3.04, 3.1, 3.2, 3.3, 3.5]],
	"notesafe": [5, Vector2(-1, 0.3), 1.2, 0.3, [1.44, 2.3, 2.5, 2.7]],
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
	if M._arg("what") == "floor":
		await _floor()
		return
	if M._arg("what") == "fall":
		await _fall()
		return
	if M._arg("what") == "walls":
		_walls()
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
		if now != box["said"]:
			box["said"] = now
			if now == "dead":
				Bare.mark("falls")
			print("CANTORFILM %d %s" % [Engine.get_frames_drawn(), now])
			if now == "cantor:note":
				print("CANTORFILM voices gone %d (a bit each)" % b.h2.gone_voices())
			if now == "cantor:listen":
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


## THE CLEVER ANSWER TO HIS SHOUT, once in a film: as it is due he goes and stands with a wall of the gorge close behind him, seen from where the Cantor is; it comes back in his own face.
## (which way now; ZERO: nothing of the kind; INF: he stands there and waits for it)
var _wall_at := Vector2.INF
var _wall_of := Vector2.INF

func _to_the_wall(b) -> Vector2:
	var R = b.h2
	if R == null or R.cds.size() <= Rules.LISTEN or int(R.tally.get("own_face", [0, 0])[0]) > 0 or R.open_for[1] < 12.0:
		return _beside(b)
	var at_it: bool = R.act != null and int(R.act["i"]) == Rules.LISTEN
	if float(R.cds[Rules.LISTEN]) > 1.8 and not at_it or at_it and float(R.act["t"]) > float(Rules.VOICE["aim"]):
		_wall_at = Vector2.INF
		return _beside(b)
	var F = Fx.of(b)
	if _wall_at == Vector2.INF or b.world.distance_to(_wall_of) > 1.2:
		var best := INF
		_wall_at = Vector2.INF
		_wall_of = b.world
		for i in 32:
			var f := Vector2.from_angle(TAU * i / 32.0)
			var gives: float = F.wall_from(b.world + f * 0.7, f, 9.0)
			if gives == INF or gives < 1.4:
				continue
			var at: Vector2 = b.world + f * (gives - 0.5)
			if not M.map.fits(at.x, at.y, 0.4) or F.places.any(func(q): return q.distance_to(at) < 1.5):
				continue
			# (the shout runs across the picture, whole, and one sees what it breaks)
			var cost: float = at.distance_to(h.world) + 3.0 * (1.0 - absf(f.x - f.y) / 1.4143)
			if cost < best:
				best = cost
				_wall_at = at
	if _wall_at == Vector2.INF:
		return _beside(b)
	return Vector2.INF if h.world.distance_to(_wall_at) < 0.35 else _wall_at - h.world


## (close by he fights him from beside, not between him and us nor behind him; and leads him off the near rim: the ground fills the picture then)
func _beside(b) -> Vector2:
	var off: Vector2 = h.world - b.world
	if off.length() > 2.4 or off.length() < 0.2:
		return Vector2.ZERO
	var side := Vector2(1, -1).normalized() * (1.0 if off.dot(Vector2(1, -1)) >= 0.0 else -1.0)
	var a := off.angle_to(side)
	if absf(a) < 0.6:
		return Vector2.ZERO
	var to: Vector2 = b.world + off.normalized().rotated(signf(a) * minf(absf(a), 0.7)) * 1.3
	return to - h.world if M.map.fits(to.x, to.y, 0.35) else Vector2.ZERO


## (his shout begun and a wall close behind the hero: he stands till the aim is taken, then slips aside)
func _till_he_aims(b) -> bool:
	var R = b.h2
	if R == null or R.act == null or int(R.act["i"]) != Rules.LISTEN or float(R.act["t"]) > float(Rules.VOICE["aim"]) + 0.04 or int(R.tally.get("own_face", [0, 0])[0]) > 0:
		return false
	var to: Vector2 = (h.world - b.world).normalized()
	return Fx.of(b).wall_from(b.world + to * 0.7, to, 9.5) + 0.7 - h.world.distance_to(b.world) < Rules.BEHIND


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
	RenderingServer.render_loop_enabled = false
	if Bare.ON:
		Bare.plain(h, ["power"], ["fleet", "quickdraw", "hail"], ["power"])
		Bare.wordless(M)
		# (his name's card is gone from the picture first)
		var w0 := 0.0
		while w0 < 4.0:
			_quiet()
			await M.get_tree().process_frame
			w0 += M.get_process_delta_time()
	var only: PackedStringArray = str(M._arg("at")).split(",") if M._arg("at") != "" else PackedStringArray()
	for name in POSES:
		if not only.is_empty() and not only.has(name):
			continue
		var q: Array = POSES[name]
		boss.life = boss.max_life * float(q[3])
		h.unhurt = true
		boss.world = home
		var way: Vector2 = Iso.to_world(q[1]).normalized()
		h.world = home + way * float(q[2])
		if not boss.mgr.clear(h.world.x, h.world.y, 0.3):
			h.world = M._free_near(h.world)
		h._place()
		var w := 0.0
		if name.ends_with("face"):
			var F = Fx.of(boss)
			for i in 40:
				var f := Vector2.from_angle(TAU * 0.5 + 0.02 * i * (1 if i % 2 else -1))
				f = Iso.to_world(Vector2(-1, -0.2).rotated(0.05 * i * (1 if i % 2 else -1))).normalized()
				var wall: float = F.wall_from(home + f * 0.6, f, 9.0)
				if wall < INF:
					h.world = home + f * (wall - 0.4)
					h._place()
					print("CANTORFIGHT face: the wall %.1f from his mouth" % wall)
					break
		while w < (3.2 if float(q[3]) < 0.5 and Fx.of(boss).sun < 0.9 else 0.5):
			_quiet()
			boss.world = home
			await M.get_tree().process_frame
			w += M.get_process_delta_time()
		boss.world = home + (Vector2(-2.4, 1.2) if name == "noteoff" else Vector2.ZERO)
		boss.h2.start_act(boss, boss.h2.ACTS, int(q[0]), h)
		var t := 0.0
		for i in q[4].size():
			while t < float(q[4][i]):
				# (only what is pictured is drawn: there is no card in the machine that makes these. The game goes on at --fixed-fps)
				RenderingServer.render_loop_enabled = t > float(q[4][i]) - 0.11
				if boss.h2.act == null:
					_quiet()
				# (who stands before the wall gets out of the way, and sees it)
				var W: Array = q[5] if q.size() > 5 else ([0.75, 1.5, Vector2(0.2, 1.0)] if name.ends_with("face") else [])
				if not W.is_empty():
					if M._touch != null:
						M._touch.on = false
					h.auto_dir = (W[2] as Vector2).normalized() if t > float(W[0]) and t < float(W[1]) else Vector2.ZERO
				h.life = h.max_life
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			await M._snap("%s/%s_%02d.png" % [dir, name, i])
			# (`--room=1`: and the room alone, without him and the hero)
			if M._arg("room") == "1":
				for it in [boss, h]:
					RenderingServer.canvas_item_set_visible(it.get_canvas_item(), false)
				await M._snap("%s/%s_%02d_room.png" % [dir, name, i])
				for it in [boss, h]:
					RenderingServer.canvas_item_set_visible(it.get_canvas_item(), true)
		RenderingServer.render_loop_enabled = false
		while boss.h2.act != null or boss.h2._next >= 0:
			h.life = h.max_life
			await M.get_tree().process_frame
			if boss.h2.act == null and boss.h2._next < 0:
				break
		print("CANTORFIGHT %s done; %d draws a frame, sheets held %.1f MB" % [name, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), _held() / 1e6])
		print("CANTORFIGHT %s heard: %s; its bus last %s" % [name, " ".join(boss.mgr.sfx.heard.slice(-10).map(func(q): return q[0])), boss.mgr.sfx.last_player.bus if boss.mgr.sfx.last_player != null else ""])
	RenderingServer.render_loop_enabled = true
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


## TWO OF HIS SINGERS STRUCK DOWN, one after another, then his rings over them.
func _fall() -> void:
	var home: Vector2 = hold
	var area = M.map.area("boss")
	if area != null:
		home = M._free_near(Vector2(float(area["blob"]["x"]), float(area["blob"]["y"])))
	h.unhurt = true
	h.world = M._free_near(home + Iso.to_world(Vector2(-0.3, 1)).normalized() * 3.0)
	h._place()
	if Bare.ON:
		Bare.wordless(M)
	RenderingServer.render_loop_enabled = false
	var t := 0.0
	while t < 4.0:
		_quiet()
		boss.world = home
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	t = 0.0
	var down := 0
	var n := 0
	var began := false
	for T in [0.1, 0.25, 0.4, 0.55, 0.7, 0.9, 1.3, 2.2, 3.4, 3.6, 3.8, 4.0, 4.3, 5.0]:
		while t < T:
			# (`--all=1`: the four of them as they go with him at his end)
			if M._arg("all") == "1":
				if down == 0:
					boss.h2.all_down(boss)
				down = 9
			elif down == 0 or down == 1 and t > 0.15:
				boss.h2.singers[[2, 0][down]].hurt(1e9)
				down += 1
			if t > 2.0 and not began:
				began = true
				boss.h2.start_act(boss, boss.h2.ACTS, 3, h)
			RenderingServer.render_loop_enabled = t > T - 0.11
			h.life = h.max_life
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await M._snap("%s/fall_%02d.png" % [dir, n])
		if n == 8:
			for q in Fx.of(boss).fallen:
				var W: Vector2 = q["at"]
				print("CANTORFIGHT lies at %s, from the middle %s, shade %s; round it %s" % [W, W - Fx.of(boss).mid, Fx.of(boss)._floor.in_shade(W), range(9).map(func(i): return Fx.of(boss)._floor.in_shade(W + Vector2(i % 3 - 1, i / 3 - 1) * 0.35))])
		n += 1
	RenderingServer.render_loop_enabled = true
	print("CANTORFIGHT fall done")


## HIS FLOOR BY ITSELF: before anything, and as his moves leave it.
func _floor() -> void:
	var home: Vector2 = hold
	var area = M.map.area("boss")
	if area != null:
		home = M._free_near(Vector2(float(area["blob"]["x"]), float(area["blob"]["y"])))
	h.unhurt = true
	var shot := func(name: String) -> void:
		h.world = home
		h._place()
		var them := [boss, h]
		them.append_array(boss.h2.singers)
		var w := 0.0
		# (and the shades of them)
		if M.prison_anew != null and "_cast" in M.prison_anew:
			them.append(M.prison_anew._cast)
		for c in M._place.get_children():
			if c.get_script() == M.Shadows:
				them.append(c)
		while w < 1.4:
			_quiet()
			boss.world = home
			RenderingServer.render_loop_enabled = w > 1.2
			await M.get_tree().process_frame
			w += M.get_process_delta_time()
		for it in them:
			if is_instance_valid(it):
				RenderingServer.canvas_item_set_visible(it.get_canvas_item(), false)
		await M._snap("%s/%s.png" % [dir, name])
		for it in them:
			if is_instance_valid(it):
				RenderingServer.canvas_item_set_visible(it.get_canvas_item(), true)
		RenderingServer.render_loop_enabled = false
	RenderingServer.render_loop_enabled = false
	if Bare.ON:
		Bare.wordless(M)
	# (his name's card is gone from the picture first)
	var w0 := 0.0
	while w0 < 4.0:
		_quiet()
		await M.get_tree().process_frame
		w0 += M.get_process_delta_time()
	await shot.call("floor_0_empty")
	# (each with the hero elsewhere: which, where he stands from him, how far)
	for q in [[0, Vector2(-1, 0.2), 3.6], [1, Vector2(1, 0.3), 3.4], [2, Vector2(-1, -0.2), 5.0], [0, Vector2(0.6, 1), 3.4], [3, Vector2(1, 0.2), 4.0], [4, Vector2(-0.2, 1), 3.0], [0, Vector2(1, -0.4), 3.6], [1, Vector2(-1, 0.4), 3.4], [2, Vector2(1, 0.3), 4.0]]:
		boss.world = home
		h.world = M._free_near(home + Iso.to_world(q[1]).normalized() * float(q[2]))
		h._place()
		await M.get_tree().process_frame
		boss.h2.start_act(boss, boss.h2.ACTS, int(q[0]), h)
		while boss.h2.act != null or boss.h2._next >= 0:
			h.life = h.max_life
			await M.get_tree().process_frame
	await shot.call("floor_1_after")
	boss.world = home
	boss.life = boss.max_life * 0.3
	boss.h2.start_act(boss, boss.h2.ACTS, 5, h)
	while boss.h2.act != null or boss.h2._next >= 0:
		h.life = h.max_life
		await M.get_tree().process_frame
	await shot.call("floor_2_last_note")
	print("CANTORFIGHT floor done")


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


## THE GROUND HE MARKS AGAINST THE GROUND HE STRIKES: the hero set down at random, held there, the move played.
func _signs() -> void:
	var home: Vector2 = hold
	var area = M.map.area("boss")
	if area != null:
		home = M._free_near(Vector2(float(area["blob"]["x"]), float(area["blob"]["y"])))
	h.practice = true
	h.unhurt = false
	var F = Fx.of(boss)
	F.begin(boss, boss.h2)
	# (nothing here is looked at: it needs --fixed-fps, and no particles of the graphics card)
	RenderingServer.render_loop_enabled = false
	var R := RandomNumberGenerator.new()
	R.seed = 4
	# [name, act, life, when its mark is read, the hero is set down at, how long it is watched]
	for q in [["bell", 0, 1.0, 0.75, 0.45, 1.1], ["whirl", 1, 1.0, 0.6, 0.45, 1.8], ["listen", 2, 1.0, 0.95, 0.74, 3.4], ["note", 5, 0.3, 2.35, 0.1, 3.8]]:
		boss.life = boss.max_life * float(q[2])
		var n := {"in_hit": 0, "in_missed": 0, "out_hit": 0, "out_missed": 0}
		for i in int(M._arg("tries")) if M._arg("tries") != "" else 30:
			_quiet()
			h.stats["dodge"] = 0.0
			h.stats["block_chance"] = 0.0
			boss.h2.act = null
			boss.h2._next = -1
			boss.h2._comes_back = false
			boss.world = home
			h.barrier = h.max_barrier
			F._sweep()
			var spot := Vector2.INF
			while spot == Vector2.INF or not F.bare_rock(spot) or F.places.any(func(s): return s.distance_to(spot) < 1.1):
				spot = home + Vector2.from_angle(R.randf() * TAU) * R.randf_range(0.8, 6.4)
			h.world = spot
			h._place()
			await M.get_tree().process_frame
			boss.h2.start_act(boss, boss.h2.ACTS, int(q[1]), h)
			var from: Vector2 = Vector2.INF
			var inside := false
			var struck := false
			h.blow_log = []
			var w := 0.0
			while w < float(q[5]) and boss.h2 != null:
				var t: float = boss.h2.act["t"] if boss.h2.act != null else 99.0
				if t >= float(q[4]) and from == Vector2.INF:
					# (he aims at where the hero is: aimed first, then the hero is set down near the mark's edge)
					var side := Vector2.from_angle(R.randf() * TAU) * R.randf_range(0.2, 2.6)
					# (only where one can stand: set down in the rock the game takes him out of it, to where nobody asked for him)
					from = spot + (side if q[0] != "note" else Vector2.ZERO)
					while not M.map.fits(from.x, from.y, 0.32) or not F.bare_rock(from):
						side = Vector2.from_angle(R.randf() * TAU) * R.randf_range(0.2, 2.6)
						from = spot + (side if q[0] != "note" else Vector2.ZERO)
						if q[0] == "note":
							break
				h.world = spot if from == Vector2.INF else from
				h._invuln = 0.0
				h._knock_t = 0.0
				F.marked = {}
				await M.get_tree().process_frame
				w += M.get_process_delta_time()
				if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[3]) - 0.05 and float(boss.h2.act["t"]) < float(q[3]) and F.marked.has(q[0]):
					inside = inside or F.in_mark(from, F.marked[q[0]])
				if not h.blow_log.is_empty() and w < float(q[5]):
					struck = true
			n[("in_" if inside else "out_") + ("hit" if struck else "missed")] += 1
			if inside != struck:
				print("SIGNS   %s: %s though %s it, he %s from him" % [q[0], "struck" if struck else "not struck", "in" if inside else "out of", (from - boss.world).snapped(Vector2(0.01, 0.01))])
		print("SIGNS cantor %-6s stood in the mark: struck %d, not %d; stood out of it: struck %d, not %d" % [q[0], n["in_hit"], n["in_missed"], n["out_hit"], n["out_missed"]])
	print("SIGNS done; the sand's own step %.2f ms on the mean, %.2f at the most (this machine)" % [Fx.took[1] / maxf(1.0, Fx.took[2]) / 1000.0, Fx.took[0] / 1000.0])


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
			if best + 0.7 - 2.5 < Rules.BEHIND:
				good += 1
			least = minf(least, best)
	print("CANTORFIGHT WALLS: from %d of %d places of his ground (%d%%) a hero has a wall behind him that throws it back in his face; the nearest %.1f tiles from his mouth" % [good, all, roundi(100.0 * good / maxi(1, all)), least])
