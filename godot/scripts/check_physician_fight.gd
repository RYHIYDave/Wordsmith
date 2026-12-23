## THE PHYSICIAN'S NEW FIGHT, LOOKED AT AND PLAYED (`--only=physicianfight --physicianfight=1 --shots=<ABS dir> --phone=1266x585 --touch=1`; physician_fight.gd):
##   `--what=poses`  each move from a chosen side, a picture at its moments (`--pose=rap` one alone; `--face=1,0`)
##   `--what=burn`   burning, poisoned, chilled
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const F := preload("res://scripts/act2/ph_fight.gd")
var M
var h
var dir := ""
var boss = null
const POSES := [["rap", 0, [0.13, 0.7, 0.95, 1.02, 1.2], Vector2(2.0, -1.0)], ["club", 1, [0.5, 0.72, 0.78, 1.0], Vector2(1.5, -1.2)], ["needle", 2, [0.6, 1.2, 1.7], Vector2(1.8, -1.6)],
	["lens", 3, [0.6, 1.4, 2.4], Vector2(4.0, -2.0)], ["leeches", 4, [0.5, 0.7, 1.1], Vector2(3.4, -2.0)], ["bed", 5, [], Vector2(4.0, -3.0)]]


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	M.loot.taught = true
	await M.go_to("floor14", "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "physician":
			boss = m
	for m in M._monsters.list:
		if is_instance_valid(m) and m != boss:
			m.queue_free()
	h.world = boss.world + Vector2(3, 1)
	h._place()
	boss.waits = false
	boss.wake_up()
	# (his opening waited out: till then he stands and looks)
	var w := 0.0
	while w < 12.0 and (boss.waits or w < 0.6):
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
	print("PHFIGHT waited %.1f s" % w)
	print("PHFIGHT his figure %s, his rules %s" % [boss.art.name, boss.h2.get_script().resource_path])
	match M._arg("what"):
		_:
			await _poses()
	print("PHFIGHT done")


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _quiet() -> void:
	boss._cd = 99.0
	for k in boss.h2.cds.size():
		boss.h2.cds[k] = 99.0


func _poses() -> void:
	var home: Vector2 = boss.world
	for q in POSES:
		if M._arg("pose") != "" and M._arg("pose") != q[0]:
			continue
		boss.world = home
		var off: Vector2 = q[3]
		if M._arg("face") != "":
			var g: PackedFloat64Array = M._arg("face").split_floats(",")
			off = Vector2(g[0], g[1]).normalized() * off.length()
		h.world = home + off
		h._place()
		h.held = 0.0
		h.life = h.max_life
		for i in 12:
			_quiet()
			await M.get_tree().process_frame
		boss.h2.act = null
		boss.h2.dose = "red" if q[0] == "club" else ""
		boss.h2.start_act(boss, F.ACTS, q[1], h)
		if q[0] == "bed":
			boss.h2.half = true
			boss.h2.hall.darken()
			var last := ""
			var k := 0
			var t := 0.0
			while boss.h2.act != null and t < 9.0:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				if boss.h2.act == null:
					break
				var ph: String = boss.h2.act["ph"]
				var pt: float = boss.h2.act["pt"]
				if ph != last:
					last = ph
					k = 0
				if pt > [0.3, 0.8, 1.4][k]:
					await _snap("bed_%s%d" % [ph, k])
					k = mini(2, k + 1)
					if k == 2 and ph != "op":
						k = 2
			continue
		var i := 0
		var tt := 0.0
		while boss.h2.act != null and i < q[2].size() and tt < 6.0:
			await M.get_tree().process_frame
			tt += M.get_process_delta_time()
			if boss.h2.act != null and float(boss.h2.act["t"]) >= float(q[2][i]):
				await _snap("%s_%d" % [q[0], i])
				i += 1
		await M._wait(0.4)
		if q[0] == "needle":
			for n in 3:
				await M._wait(0.45)
				await _snap("needle_after%d" % n)
			boss.h2.dose_t = 99.0
			await M._wait(2.8)
		if q[0] == "leeches":
			for n in 4:
				await M._wait(0.8)
				await _snap("leeches_after%d" % n)
	if M._arg("pose") != "" and M._arg("pose") != "die":
		return
	h.world = boss.world + Vector2(2.4, 1.0)
	h._place()
	_quiet()
	M._speech = null
	await M._wait(0.4)
	boss.hurt(1e9)
	var t2 := 0.0
	for T in [0.5, 1.2, 2.0, 2.4, 3.0, 4.2, 5.2]:
		while t2 < T:
			await M.get_tree().process_frame
			t2 += M.get_process_delta_time()
		await _snap("die_%d" % roundi(T * 10))
