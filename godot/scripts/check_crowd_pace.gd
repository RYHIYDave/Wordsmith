## THE PHONE DECIDES HOW MANY, CHECKED (crowd_pace.gd): `--only=crowdpace --hordes=1 --shots=<dir>` with --fixed-fps 25, headless (every picture there is quick, so
## that a slow one is only ever the check's doing), nothing heavy beside it. WS_CP_FLOOR (16).
##   Every picture held to 40 ms by force: the crowd's waves come smaller, each by a quarter of the most that stood, never under twelve; nobody who stands
##   is taken away; everyone who was to come has come. Let go: ten good seconds, and a wave comes bigger again. The file, and a new start of
##   it: as it was left. A line each, CROWDPACE; the last says how many were wrong.
extends RefCounted

const Pace := preload("res://scripts/crowd_pace.gd")

var M
var h
var wrong := 0
var _t := 0


func _line(ok: bool, what: String) -> void:
	wrong += 0 if ok else 1
	print("CROWDPACE %s: %s" % ["OK" if ok else "WRONG", what])


## One picture, made to last `ms` at the least.
func _frame(ms: float) -> void:
	await M.get_tree().process_frame
	var now := Time.get_ticks_usec()
	if _t > 0 and ms > 0.0:
		var left := ms * 1000.0 - (now - _t)
		if left > 0.0:
			OS.delay_usec(int(left))
	_t = Time.get_ticks_usec()


func _stand(H) -> Array:
	return H.mgr.list.filter(func(m): return is_instance_valid(m) and m.rabble and not m.dead)


## A BOSS'S ENTRANCE holds him (scene_safe.gd) with a crowd on him: none strikes, they walk off; let go, they run or come on.
func _scene() -> void:
	const Safe := preload("res://scripts/scene_safe.gd")
	M._build("floor3", "start")
	M._arrived()
	await M._wait(0.6)
	var H = M._monsters.horde
	var boss = M._d_boss()
	for m in M._monsters.list.duplicate():
		if m != boss:
			M._monsters.take_off(m)
	for o in H.crowds:
		o["state"] = "done"
	h.unhurt = false
	h.world = M._free_near(boss.world + boss.face * 4.0)
	h._place()
	H._figure("skeleton")
	await M._wait(1.0)
	var k := 0
	for i in 400:
		var p: Vector2 = h.world + Vector2.from_angle(i * 2.39996) * (1.2 + i * 0.012)
		if k < 20 and M._monsters.clear(p.x, p.y, 0.3) and H.one("skeleton", p, {}) != null:
			k += 1
	await M._wait(0.4)
	var hold := Node.new()
	M.add_child(hold)
	Safe.hold(hold, boss, h)
	var life: float = h.life
	var struck := 0
	for i in 100:
		await M.get_tree().process_frame
		if i > 3:
			struck += _stand(H).filter(func(m): return m.state == "windup").size()
	var near: int = _stand(H).filter(func(m): return m.world.distance_to(h.world) < 2.0).size()
	var there: int = _stand(H).size()
	var kept: bool = h.life >= life
	Safe.let_go(hold)
	hold.queue_free()
	_line(k == 20 and there == 20 and struck == 0 and near <= 3 and kept, "a boss's entrance with %d of a crowd on him: %d still there, %d blows begun, %d still within two tiles after four seconds, his life untouched %s" % [k, there, struck, near, kept])


## The floor's biggest crowd fought to its end, `ms` to a picture for as long as `slow` says: [the caps of its waves, the most that stood].
func _fight(ms: Callable) -> Dictionary:
	M._build("floor%s" % (OS.get_environment("WS_CP_FLOOR") if OS.has_environment("WS_CP_FLOOR") else "16"), "start")
	M._arrived()
	await M._wait(0.6)
	var H = M._monsters.horde
	for m in M._monsters.list.duplicate():
		if not m.boss:
			M._monsters.take_off(m)
	var c: Dictionary = H.crowds.back()
	for o in H.crowds:
		o["state"] = "done"
	c["state"] = "wait"
	c["shape"] = "waves"
	H._figure(c["kind"])
	h.world = c["at"]
	h.unhurt = true
	h._place()
	await M._wait(1.0)
	var size: int = c["size"]
	H._quiet = -100.0
	H._begin(c, h)
	var out := {"of": int(c["most"]), "size": size, "caps": [int(c["cap"])], "stood": [], "over": 0, "lost": 0, "most": 0, "waves": 0}
	var had := {}
	var t0 := Time.get_ticks_msec()
	_t = 0
	var k := 0
	var peak := 0
	var full := false
	while c["state"] == "on" and Time.get_ticks_msec() - t0 < 240000:
		k += 1
		await _frame(ms.call((Time.get_ticks_msec() - t0) / 1000.0))
		if int(c["cap"]) != int(out["caps"].back()):
			out["caps"].append(int(c["cap"]))
			out["stood"].append(peak)
			peak = 0
		var now := _stand(H)
		peak = maxi(peak, now.size())
		out["most"] = maxi(out["most"], now.size())
		# (one gone that was not felled)
		var ids := {}
		for m in now:
			ids[m.get_instance_id()] = m.runs > 0.0
		for id in had:
			if not ids.has(id) and not had[id]:
				var m = instance_from_id(id)
				if m == null or not m.dead or m.life > 0.0:
					out["lost"] += 1
		had = ids
		# (not one who stands more than may, but for those of a bigger wave before)
		if out["caps"].size() == 1 and int(c["alive"]) > int(c["cap"]):
			out["over"] += 1
		# (mown four at a time, once as many stand as come: till few are left)
		var births: Array = c["births"]
		var many: int = int(c["alive"])
		if many >= mini(int(c["cap"]), H.places + 8) - 1 or births.is_empty() or float(births[0]["t"]) > float(c["t"]) + 1.0:
			full = true
		elif many < int(c["cap"]) / 5:
			full = false
		if full and k % 4 == 0:
			var up: Array = now.filter(func(m): return m.state != "rise")
			for i in mini(4, up.size()):
				up[i].damage(up[i].life + 50.0, "phys", false, false, [], false, false, 0)
	out["stood"].append(peak)
	out["waves"] = int(c.get("surge", 0)) + 1
	out["born"] = int(H.seen["born"])
	out["fell"] = int(c["fell"])
	out["end"] = c["state"]
	out["left"] = int(c["size"])
	return out


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	Pace.ON = true
	Pace.know()
	Pace.most = Pace.MOST
	var a := await _fight(func(_s): return 0.0)
	print("CROWDPACE quick: ", a, " | ", Pace.said())
	_line(a["caps"].size() == 1 and int(a["caps"][0]) == a["of"] and Pace.most == Pace.MOST, "quick pictures: as many at once as the floor has, %d, in %d waves" % [a["of"], a["waves"]])
	var b := await _fight(func(_s): return 40.0)
	print("CROWDPACE 40 ms: ", b, " | ", Pace.said())
	var down: bool = b["caps"].size() > 1
	for i in range(1, b["caps"].size()):
		# (of the wave that was: under the same number there may have been a bigger one before it)
		down = down and b["caps"][i] < b["caps"][i - 1] and b["caps"][i] >= Pace.LEAST and b["caps"][i] <= maxi(Pace.LEAST, int(b["stood"][i - 1] * Pace.LESS) + 1)
	_line(down and b["over"] == 0, "every picture 40 ms: each wave a quarter smaller than the one that was: may stand %s, stood %s" % [b["caps"], b["stood"]])
	_line(b["lost"] == 0 and a["lost"] == 0, "nobody who stood was taken away")
	_line(b["born"] == a["born"] and b["born"] == b["size"] and b["left"] == b["size"], "all who were to come came: %d of %d, and in the quick one %d" % [b["born"], b["size"], a["born"]])
	_line(b["waves"] > a["waves"], "in more waves: %d, not %d" % [b["waves"], a["waves"]])
	_line(absf(float(Pace.last["mid"]) - 40.0) < 6.0, "the hidden page: \"Crowd: %s\"" % Pace.said())
	var c := b
	for i in 6:
		if Pace.most == Pace.LEAST:
			break
		c = await _fight(func(_s): return 40.0)
	_line(Pace.most == Pace.LEAST and int(c["caps"].back()) == Pace.LEAST and c["born"] == a["born"], "still 40 ms, crowd after crowd: never under %d: %s, %d waves, all %d came" % [Pace.LEAST, c["caps"], c["waves"], c["born"]])
	var least := Pace.most
	Pace._known = false
	Pace.most = Pace.MOST
	Pace.last = {}
	Pace.know()
	_line(Pace.most == least and not Pace.last.is_empty(), "the game opened again: it still knows, %d" % Pace.most)
	var ups: Array = []
	var all := true
	# (this machine's clock and the game's side by side: 16 ms a picture)
	Engine.time_scale = 0.4
	for i in 4:
		var d := await _fight(func(_s): return 16.0)
		print("CROWDPACE let go: ", d, " | ", Pace.said())
		ups.append_array(d["caps"])
		all = all and d["lost"] == 0 and d["born"] == a["born"]
		if Pace.most >= least * 2:
			break
	Engine.time_scale = 1.0
	var up: bool = int(ups[0]) == least and int(ups.back()) > least
	for i in range(1, ups.size()):
		up = up and ups[i] >= ups[i - 1]
	_line(up, "quick again: a step bigger after ten good seconds, and again: %s" % [ups])
	_line(all, "and all came")
	await _scene()
	print("CROWDPACE DONE: %d wrong" % wrong)
