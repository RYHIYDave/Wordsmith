## THE CANTOR'S FIGHT DONE OVER, IN THE RUNNING GAME (`--only=cantorfights --cantoranew=1 --cantorfight=1 --shots=<ABS dir> --phone=1266x585 --touch=1`): floor 8.
##   `--what=poses [--at=toll,sand] [--lay=floor8v3_n2]`  each of his moves begun, pictured at the seconds POSES says, the hero before him
##   `--what=walls`  in this laying: from how much of his ground a hero has a wall of the canyon near enough behind him that the shout comes back in his face
extends "res://scripts/check_boss_shapes.gd"

const Iso := preload("res://scripts/iso.gd")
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
	"chord": [4, Vector2(-1, 0.3), 4.6, 0.3, [0.6, 1.3, 1.9, 2.05, 2.2, 2.4, 2.7, 3.1, 4.2]],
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
	await _setup(8)
	if M._touch != null:
		M._touch.on = true
	M.loot.taught = true
	M.loot.level = 4
	M.loot.points = 0
	print("CANTORFIGHT laid %s, he is %s by %s" % [load("res://scripts/new_floor.gd").pick, boss.art.name, boss.h2.get_script().resource_path])
	if M._arg("what") == "walls":
		_walls()
		return
	await _poses()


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
		if name == "chord":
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
		while boss.h2.act != null or boss.h2._next >= 0:
			h.life = h.max_life
			await M.get_tree().process_frame
			if boss.h2.act == null and boss.h2._next < 0:
				break
		print("CANTORFIGHT %s done; %d draws a frame, sheets held %.1f MB" % [name, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), _held() / 1e6])
	if only.is_empty() or only.has("die"):
		boss.world = home
		boss.hurt(1e9)
		var t := 0.0
		for T in [0.5, 1.0, 1.3, 1.8, 2.6, 4.0]:
			while t < T:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			await M._snap("%s/die_%d.png" % [dir, roundi(T * 10)])
	print("CANTORFIGHT POSES done")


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
