## THE LAST OLD THINGS, LOOKED AT (`--only=lastthings --placesanew=all --shots=<dir> --phone=1266x585 --touch=1 [--thingsanew=0]`; `--floor=N`, or a list `--floors=1,6,19`):
## on each floor the fallen wordsmith where he lies, not searched and searched; gold in three sizes and the drop of life by him; a spike floor up, where it has one.
## `--part=hall`: the first stronghold of a floor of 6 to 10: its hall, still, then its five waves played through, each beaten; then out.
extends "res://scripts/check_all_places.gd"

var _said := 0
var _wrong := 0


func _line(ok: bool, s: String) -> void:
	_said += 1
	_wrong += 0 if ok else 1
	print("LASTTHINGS %02d %s: %s" % [_said, "OK" if ok else "WRONG", s])


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	seed(4242)
	hero.unhurt = true
	M.loot.taught = true
	if M.quest610 != null:
		M.quest610.roll_taught = true
	M._touch.on = true
	NewFloor.on = true
	var L: PackedStringArray = (M._arg("floors") if M._arg("floors") != "" else M._arg("floor")).split(",")
	for s in L:
		await _one(int(s))
	print("LASTTHINGS: %d checks, %d wrong" % [_said, _wrong])


func _one(f: int) -> void:
	var M = _m
	var anew: bool = load("res://scripts/things_anew.gd").THINGS_ANEW
	var tag := "new" if anew else "today"
	var lay: String = M._arg("laying") if M._arg("laying") != "" else LOOK[f][0]
	M.visit_keep = {"place": "floor%d" % f, "seed": 4242, "layout": lay}
	await M.go_to("floor%d" % f, "down")
	await M._wait(1.0)
	if M.sight != null:
		M.sight.see_all()
	if str(M._arg("part")) == "hall":
		await _hall(f, tag)
		return
	_nobody()
	var b = M.map.body
	var at: Vector2 = Vector2(b["x"], b["y"]) if b != null else (M.loot._body1 if f == 1 and M.loot._body1 != null else LOOK[f][1])
	if M._arg("at") != "":
		at = Vector2(float(M._arg("at").get_slice(",", 0)), float(M._arg("at").get_slice(",", 1)))
	M.loot.body_searched = false
	if M.loot._body != null and is_instance_valid(M.loot._body["node"]):
		M.loot._body["node"].queue_free()
	M.loot._body_floor = f
	M.loot._body = {"at": at, "searched": false, "node": null}
	M.loot.setup_body()
	_h.world = M._free_near(at + Vector2(2.6, -0.4))
	_h.face = Vector2(-1, 0.4)
	_h._place()
	for i in 4:
		var kind: String = ["gold:0", "gold:1", "gold:2", "orb"][i]
		M.loot._drop("gold" if i < 3 else "orb", at + [Vector2(1.4, 2.6), Vector2(2.4, 2.4), Vector2(3.6, 2.0), Vector2(0.2, 2.8)][i], kind, {"amount": 5})
	M.loot.set_process(false)
	await M._wait(2.0)
	_calm()
	await _keep("body_%02d_%s" % [f, tag])
	_line(M.loot._body["node"].texture.get_width() == (150.0 if anew else 64.0), "floor %d (%s): the fallen wordsmith at %s, his picture %d wide" % [f, lay, str(at), M.loot._body["node"].texture.get_width()])
	M.loot._body["searched"] = true
	M.loot._show_body()
	_calm()
	await _keep("searched_%02d_%s" % [f, tag])
	M.loot.set_process(true)
	for d in M.loot._drops:
		d["node"].queue_free()
	M.loot._drops = []
	var spikes: Array = M.map.hazards.filter(func(z): return z["kind"] == "spikes")
	if not spikes.is_empty() and f in [2, 6, 10, 19]:
		var z: Dictionary = spikes[0]
		_h.world = M._free_near(Vector2(float(z["x"]) + float(z["w"]) + 1.0, float(z["y"]) + float(z["h"]) + 0.4))
		_h._place()
		await M._wait(1.5)
		var tr = null
		for c in M._place.get_children():
			if c.get("_traps") != null:
				tr = c
		var n := 0
		while tr != null and tr._height(z) < 1.0 and n < 400:
			await M.get_tree().process_frame
			n += 1
		_calm()
		await _keep("spikes_%02d_%s" % [f, tag])
		_line(tr != null and tr._height(z) >= 1.0, "floor %d: its spikes at %d,%d up after %d frames" % [f, int(z["x"]), int(z["y"]), n])


## Stronghold 0 of a floor of 6 to 10 gone into, its five waves beaten one after another, its reward, and out again.
func _hall(f: int, tag: String) -> void:
	var M = _m
	var R = M.holds
	_line(R != null and not R.data["holds"].is_empty(), "floor %d: its strongholds (%d)" % [f, R.data["holds"].size() if R != null else 0])
	if R == null:
		return
	M.loot.level = 20
	M.loot.derive()
	M.loot.words["fire"] = 1
	R.lay(0, "fire")
	await M._wait(0.2)
	R.open_door(0)
	var q: Dictionary = R.hold(0)
	_h.world = Vector2(float(q["gx"]) - 0.5, float(q["gy"]) + 0.4)
	_h._place()
	await M._wait(2.2)
	_line(R.inside == 0 and int(R.st[0]["wave"]) == 1, "in the hall at %s, wave %d" % [str(_h.world), int(R.st[0]["wave"])])
	var mid := Vector2(q["fight"]["x"], q["fight"]["y"])
	_calm()
	await _keep("hall_%02d_%s_in" % [f, tag])
	_h.world = mid + Vector2(1.6, 1.8)
	_h._place()
	var seen: Array = []
	var most := 0
	var t := 0.0
	var pics := 0
	while not R.st[0]["won"] and t < 90.0:
		var s: Dictionary = R.st[0]
		if not seen.has(int(s["wave"])):
			seen.append(int(s["wave"]))
			t = 0.0
		# (each wave stands for four seconds, then is beaten)
		if t > 4.0:
			if pics < 2 and int(s["wave"]) in [1, 4]:
				pics += 1
				_calm()
				await _keep("hall_%02d_%s_wave%d" % [f, tag, int(s["wave"])])
			for o in M._monsters.list.duplicate():
				if is_instance_valid(o) and not o.dead and (s["packs"] as Array).has(o.pack_id):
					o.damage(1e7, "phys")
		await RenderingServer.frame_post_draw
		most = maxi(most, int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)))
		t += M.get_process_delta_time()
	await M._wait(1.5)
	_calm()
	await _keep("hall_%02d_%s_won" % [f, tag])
	_line(R.st[0]["won"] and seen == [1, 2, 3, 4, 5], "its waves came %s, won %s; the most draw calls %d; %s" % [str(seen), R.st[0]["won"], most, R._halls[0].held() if R._halls.has(0) and R._halls[0].has_method("held") else "today's hall"])
	var W: Dictionary = q["way"]
	_h.world = Vector2(float(W["x"]) + float(W["w"]) / 2.0, float(W["y"]) + float(W["h"]) - 0.3)
	await M._wait(2.0)
	_line(R.inside == -1 and _h.world.distance_to(R._out_at(q)) < 1.0 and (M.prison_anew == null or M.prison_anew.is_processing()), "out again before the gate at %s" % str(_h.world))
	await _keep("hall_%02d_%s_out" % [f, tag])
