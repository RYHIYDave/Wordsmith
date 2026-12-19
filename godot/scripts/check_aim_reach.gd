## THE AIM CHANGES LATE: THE PROOF (touch.gd _lock_update, AIM_REACH). `--only=aimreach --shots=<dir> --phone=1266x585 --touch=1
## [--aimreach=0|1]`. On floor 1, two of its monsters awake and in sight, the rest taken away: A 2.4 tiles off, locked onto; then B
## walks up to 0.9 tiles beside him (in its striking reach). Switch off: the lock stays on A (the game's lock.ts: another is taken only
## 1.5 tiles nearer), the fault reproduced. On: B is taken at once. And either way: B at 6 tiles (out of its reach, not 1.5 nearer)
## leaves the lock on A; B at 0.6 when A is at 2.4: taken (1.5 nearer, the game's own rule).
## The last line AIMREACH DONE (switch on|off): n, m WRONG.
extends RefCounted

const Touch := preload("res://scripts/touch.gd")

var M
var h


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if is_instance_valid(h):
			h.life = h.max_life


func run(main, hero, _out: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	var on: bool = Touch.AIM_REACH
	M.way_depth = 1
	await M.go_to("floor1", "down")
	var t := 0.0
	while M._going and t < 10.0:
		await _run(0.1)
		t += 0.1
	await _run(0.5)
	var Ms = M._monsters
	var two: Array = []
	for o in Ms.list.duplicate():
		if is_instance_valid(o) and not o.boss and not o.dead and o.h2 == null and two.size() < 2:
			two.append(o)
		elif is_instance_valid(o):
			Ms.list.erase(o)
			o.queue_free()
	await _run(0.2)
	var a = two[0]
	var b = two[1]
	var T = M._touch
	var n := 0
	var wrong := 0
	# (a spot with open floor round him: the hero where he stands, a and b along open ways)
	var dirs := [Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1)]
	var da: Vector2 = Vector2.ZERO
	var db: Vector2 = Vector2.ZERO
	for i in dirs.size():
		for j in dirs.size():
			if i == j or da != Vector2.ZERO:
				continue
			var ok := true
			for k in range(1, 7):
				if not M.map.walkable(floori(h.world.x + dirs[i].x * k), floori(h.world.y + dirs[i].y * k)) \
					or not M.map.walkable(floori(h.world.x + dirs[j].x * k), floori(h.world.y + dirs[j].y * k)):
					ok = false
			if ok:
				da = dirs[i]
				db = dirs[j]
	var cases := [
		[2.4, 0.9, "B walks up beside him, in its reach", "b" if on else "a"],
		[2.4, 6.0, "B far off", "a"],
		[2.4, 0.6, "B 1.8 nearer", "b"],
	]
	for c in cases:
		for o in [a, b]:
			o.state = "chase"
			o.seen = true
			o.speed = 0.0
		a.world = h.world + da * float(c[0])
		b.world = h.world + db * 7.5
		T.lock = null
		var first = T._lock_update(0.016)
		b.world = h.world + db * float(c[1])
		var now = T._lock_update(0.016)
		var got := "a" if now == a else ("b" if now == b else "none")
		var ok: bool = first == a and got == c[3]
		n += 1
		if not ok:
			wrong += 1
		print("AIMREACH %s (A %.1f tiles, locked first %s; B at %.1f, its reach %.2f): the lock on %s, wanted %s: %s" % [c[2], c[0], first == a, c[1],
			float(b.def.get("range", 1.0)) + float(b.r) + Touch.REACH_MORE, got, c[3], "OK" if ok else "WRONG"])
	print("AIMREACH DONE (switch %s): %d, %d WRONG" % ["on" if on else "off", n, wrong])
