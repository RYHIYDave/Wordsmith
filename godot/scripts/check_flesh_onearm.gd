## THE FLESHMANCER WITH ONE GREAT ARM, IN THE RUNNING GAME (`--only=onearm --fleshanew=1 --fleshfight=1 --onearm=1 --prisonanew=1 --shots=<dir>`):
##   `--what=look`    his moves from a way (`--side=0..7`, `--pose=walk,swing`), a picture every `--every=` frames, the hero beside him
##   `--what=step`    the bare film of the first step: he walks, swings and throws, against a hero who plays, from two sides (tools/flesh_onearm_film.sh)
##   `--what=force`   what the game answers with when either blow finds the hero (docs/art/attacks/fleshmancer_onearm/)
##   `--what=signs`   how well each blow's sign covers what it strikes, from the eight ways he may look; a still at half its warning and one at nine tenths
##   `--what=map`     where one can stand in his hall
##   `--what=fight`, `deadly`, `acts`, `allsigns`   his whole fight: check_flesh_onearm_fight.gd
extends "res://scripts/check_flesh_fight.gd"

const OneArm := preload("res://scripts/flesh_onearm.gd")
const ArmRules := preload("res://scripts/flesh_onearm_rules.gd")
var ai = null


func run(main, _hero, d: String) -> void:
	if main._arg("what") in ["fight", "deadly", "acts", "allsigns", "close", "plan"]:
		var whole = load("res://scripts/check_flesh_onearm_fight.gd").new()
		await whole.run(main, _hero, d)
		return
	M = main
	dir = d
	var s := int(M._arg("seed")) if M._arg("seed") != "" else 7
	seed(s)
	rng.seed = s
	await _floor(M._arg("cls") if M._arg("cls") != "" else "warrior")
	if boss == null or not OneArm.ONE_ARM:
		print("ONEARM WRONG: no boss, or the switch is off")
		return
	print("ONEARM he is drawn from %s: %s" % [boss.art.name, boss.art._names.keys()])
	h.unhurt = true
	h.bar_off = true
	# (nobody came through his gate: every picture anew he would be told to wait)
	M.get_tree().process_frame.connect(func() -> void:
		if is_instance_valid(boss):
			boss.waits = false)
	# (a bare picture: no ring of dots under one named)
	load("res://scripts/shadows.gd").NO_RING = true
	for r in M.map.rooms:
		if r["kind"] == "boss":
			print("ONEARM HALL %s; he waits at %s, the middle is %s" % [r, boss.world, _hall_mid()])
	RenderingServer.frame_pre_draw.connect(_bare)
	# (nor his life over him: the signal comes before he draws it)
	boss.draw.connect(func() -> void: boss._bar = 0.0)
	for n in M.fx.get_children():
		if n is CanvasItem and "pass_id" in n:
			n.draw.connect(func() -> void: M.fx.floaters.clear())
	match M._arg("what"):
		"step":
			await _step_one()
		"force":
			await _force()
		"signs":
			await _signs()
		"map":
			# (where one can stand in his hall, a letter a tile: x to the right, y down)
			var c := _hall_mid()
			for y in range(-14, 15):
				var line := ""
				for x in range(-15, 16):
					line += "." if M._monsters.clear(c.x + x, c.y + y, 0.42) else "#"
				print("ONEARM %4d %s" % [y, line])
		_:
			await _look()
	RenderingServer.frame_pre_draw.disconnect(_bare)


## Nothing written over it: no buttons, bars, names, map.
func _bare() -> void:
	if is_instance_valid(M):
		for n in M.get_children():
			if n is CanvasLayer:
				n.visible = false


func _wakes(at: Vector2, face: Vector2) -> void:
	# (the plain Fleshmancer: no words of his own, no ring of them under him)
	boss.words = []
	boss.half = []
	boss.carries = []
	boss.title = "Fleshmancer"
	boss.waits = false
	if boss.state == "sleep":
		boss.wake_up()
	M._speech = null
	ai = boss.h2
	ai.bid = "wait"
	for b in ai.bodies.duplicate():
		if b["at"].distance_to(at) < 6.5:
			ai.bodies.erase(b)
			ai.Things.away(b["s"])
	boss.world = M._free_near(at)
	boss._place()
	ai.play(boss, "idle", 0.0, face)


func _hall_mid() -> Vector2:
	for r in M.map.rooms:
		if r["kind"] == "boss":
			return Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0)
	return boss.world


func _tick() -> void:
	h.life = h.max_life
	if M.fx != null:
		M.fx.floaters.clear()
	boss.waits = false
	boss.life = boss.max_life
	boss._bar = 0.0
	boss._said_t = 0.0
	M.loot.points = 0
	for d in M.loot._drops:
		if is_instance_valid(d["node"]):
			d["node"].queue_free()
	M.loot._drops.clear()
	await M.get_tree().process_frame


func _look() -> void:
	var side := int(M._arg("side")) if M._arg("side") != "" else 0
	var every := int(M._arg("every")) if M._arg("every") != "" else 3
	var f := Vector2.from_angle(side * PI / 4.0)
	var mid := _hall_mid()
	for k in 5:
		await M.get_tree().process_frame
	# (he wakes first, and is let go of)
	_wakes(mid, f)
	for k in 70:
		await _tick()
	for what in (M._arg("pose") if M._arg("pose") != "" else "idle,walk,swing,throw").split(","):
		_wakes(mid - f * 1.6, f)
		h.world = boss.world + f * (2.6 if what != "throw" else 3.4) + f.orthogonal() * (2.2 if what in ["swing", "throw"] else 1.6)
		h._place()
		for k in 40:
			await _tick()
		ai.bid = what
		boss._cd = 0.0
		if what in ["swing", "throw"]:
			ai._do(boss, what)
		elif what == "walk":
			ai.play(boss, "off", 0.0, f)
		elif what in ["turnL", "turnR"]:
			ai.play(boss, what, 0.0, f)
		var n := 0
		while n < {"swing": 66, "throw": 130, "walk": 100}.get(what, 30):
			if M._arg("tell") == "1" and n % 3 == 0:
				# (what his floor, light and signs cost a picture, by themselves: laid once more and timed)
				var t0 := Time.get_ticks_usec()
				ai.fx.begin(0.0)
				ai._draw_things(boss, h)
				var t1 := Time.get_ticks_usec()
				ai.fx.end(0.0)
				print("ONEARM %d: %s, picture %d, blow %.2f s, %d stones; laid in %.2f + %.2f ms" % [n, ai.gait, ai.pic, ai.act["t"] if ai.act != null else -1.0, ai.fx.sign_.size(), (t1 - t0) / 1000.0, (Time.get_ticks_usec() - t1) / 1000.0])
			if n % every == 0:
				await _snap("%s_%d_%03d" % [what, side, n])
			await _tick()
			if what in ["swing", "throw"] and ai.act == null:
				ai.bid = "wait"
			h._turn((boss.world - h.world).normalized())
			n += 1
		print("ONEARM %s done, he is at %s" % [what, boss.world - mid])
	print("ONEARM LOOK done")


# --- THE SIGNS ----------------------------------------------------------------------------------------------------------------------------------------------------------------------

## Tile by eighth of a tile: where a hero would be struck, and where a flag has come loose (docs/audit/2026-12-23/HELPERS.md 41, 44).
func _signs() -> void:
	var mid := _hall_mid()
	for k in 5:
		await M.get_tree().process_frame
	for what in ["swing", "throw"]:
		for side in 8:
			var f := Vector2.from_angle(side * PI / 4.0)
			_wakes(mid - f, f)
			_alone_there()
			h.world = boss.world + f * (4.4 if what == "swing" else 5.8) + f.orthogonal() * -1.6
			h._place()
			for k in (90 if side == 0 else 30):
				_stand()
				await _tick()
			ai._do(boss, what)
			var loose := {}
			for q in ai.fx.sign_:
				for a in q[5].x:
					for b in q[5].y:
						loose[Vector2i(q[0] + a, q[1] + b)] = true
			var hits := 0
			var told := 0
			var beside := 0
			var all := 0
			var P: Array = ai._path
			for x in range(-64, 65):
				for y in range(-64, 65):
					var p: Vector2 = boss.world + Vector2(x, y) / 8.0
					var on: bool = loose.has(Vector2i(floori(p.x * 2.0), floori(p.y * 2.0)))
					var under := false
					for i in P.size():
						for k in ([0.0] if i + 1 == P.size() else [0.0, 0.25, 0.5, 0.75]):
							var q: Array = P[i] if k == 0.0 else [0.0, P[i][1].lerp(P[i + 1][1], k), ai._round(P[i][1], P[i][2], P[i + 1][2], k), ai._round(P[i][1], P[i][3], P[i + 1][3], k)]
							under = under or ai._under(p, q, what == "throw") < 0.12
					hits += int(under)
					told += int(under and on)
					all += int(on)
					beside += int(on and not under)
			var hit := 0.85 if what == "swing" else 1.15
			for at in [0.5, 0.9]:
				while ai.act != null and ai.act["t"] < hit * at:
					ai.bid = "wait"
					_stand()
					await _tick()
				await _snap("sign_%s_%d_%02d" % [what, side, roundi(at * 10)])
			while ai.act != null:
				ai.bid = "wait"
				_stand()
				await _tick()
			print("SIGN %s, he looks %s: strikes %.1f square tiles, %d of 100 of them under loose flags; %.1f square tiles of loose flags, %d of 100 of them beside it" % [what, f.snapped(Vector2(0.01, 0.01)), hits / 64.0, roundi(100.0 * told / maxf(1.0, hits)), all / 64.0, roundi(100.0 * beside / maxf(1.0, all))])
	print("ONEARM SIGNS done")


# --- WHAT THE GAME ANSWERS WITH -----------------------------------------------------------------------------------------------------------------------------------------------------

## Each of his blows on a hero who does not step aside: how long the game holds, how hard it kicks, how far it throws him; how long the smear is and how wide the dust goes, dots of the picture.
func _force() -> void:
	var mid := _hall_mid()
	for k in 5:
		await M.get_tree().process_frame
	_wakes(mid, Vector2(1, 0))
	for k in 60:
		await _tick()
	_alone_there()
	h.unhurt = false
	print("ONEARM FILM FROM %d" % Engine.get_process_frames())
	var t0 := Engine.get_process_frames()
	for what in ["swing", "throw", "leap"]:
		_wakes(mid + Vector2(-2.0 if what != "leap" else -3.0, 0.0), Vector2(1, 0))
		h.world = boss.world + Vector2({"swing": 2.7, "throw": 4.3, "leap": 5.0}[what], 0.1)
		h._place()
		if what == "leap":
			# (his second act, one hand gone)
			ai.phase = 2
			ai.one = true
			ai.great = {"ring": 99.0, "shakes": 99.0}
			ai.gait = ""
			ai.play(boss, "idle1", 0.0, Vector2(1, 0))
			boss.life = boss.max_life * 0.5
		for k in 60:
			await _tick()
		ArmRules.last_force = {}
		# (his barrier would take it all, and he who is not hurt does not flash)
		h.barrier = 0.0
		var from_ := Engine.get_process_frames() - t0
		ai._do(boss, what, {"aim": Vector2(5.0, -0.1)} if what == "leap" else {})
		var held := 0.0
		var kicked := 0.0
		var smear := 0.0
		var wide := 0.0
		var flash := false
		var life: float = h.life + h.barrier
		var hit := -1.0
		while ai.act != null:
			ai.bid = "wait"
			boss.waits = false
			h.auto_dir = Vector2.ZERO
			await M.get_tree().process_frame
			held = maxf(held, M.fx.freeze)
			if h.life + h.barrier < life and hit < 0.0:
				hit = ai.act["t"] if ai.act != null else -1.0
			if hit >= 0.0:
				kicked = maxf(kicked, h._kick)
				flash = flash or h._flash > 0.0
			smear = maxf(smear, _smeared())
			wide = maxf(wide, _wide())
		var F: Dictionary = ArmRules.last_force
		print("FORCE %s on the hero: struck at %.2f s, %d of his life; held %.2f s, kicked %.1f, knocked %.2f tiles (%.0f game px), went %.2f tiles; flashes: %s; the smear %.0f dots, the burst %.0f dots from its middle" % [what, hit, life - h.life - h.barrier, held, kicked, F.get("throw", 0.0), F.get("throw", 0.0) * 20.0, h.world.distance_to(F.get("from", h.world)), flash, smear, wide])
		print("ONEARM CUT %s %d %d" % [what, from_ - 12, Engine.get_process_frames() - t0])
		h.life = h.max_life
		h.barrier = h.max_barrier
	print("ONEARM FILM TO %d" % Engine.get_process_frames())
	print("ONEARM FORCE done")


## (how long the smear is now: the swing's torn sheet along its way round, or from the hand to where it was two pictures ago)
func _smeared() -> float:
	var A = ai.act
	if A == null:
		return 0.0
	if A["id"] == "swing" and A.has("a1") and ai.at_ < 1.3:
		var c := Iso.to_screen(boss.world.x, boss.world.y)
		var hand: Vector3 = ai.hand_at()
		var r: float = ((Iso.to_screen(hand.x, hand.y) - c) * Vector2(1, 2)).length()
		var long := 0.0
		var a: float = A["a0"]
		while a < float(A["a1"]):
			long += Vector2(sin(a) * r, cos(a) * r * 0.5).length() * 0.05
			a += 0.05
		return long
	if (A["id"] == "throw" and ai.at_ > 1.05 and ai.at_ < 1.18 or A["id"] == "leap" and ai.at_ > 0.87 and ai.at_ < 1.03) and ai.pic > 2:
		var a: Vector3 = ai.hand_at()
		var b: Vector3 = ai.hand_at(ai.pic - 2)
		return (Iso.to_screen(a.x, a.y) - Vector2(0, a.z * 39.19) - Iso.to_screen(b.x, b.y) + Vector2(0, b.z * 39.19)).length()
	return 0.0


## (and how far from its middle the dust of a blow reaches: its longest sheet that is out)
func _wide() -> float:
	var far := 0.0
	for e in ai.fx.events:
		if e["k"] == "dust":
			var out := 1.0 - pow(1.0 - clampf(e["t"] / e["dur"] * 1.45, 0.0, 1.0), 2.4)
			for q in e["far"]:
				far = maxf(far, (Vector2(cos(q[0]) * float(e["rx"]), sin(q[0]) * float(e["ry"])) * float(q[1]) * out).length())
	return far


# --- THE FILM OF THE FIRST STEP ------------------------------------------------------------------------------------------------------------------------------------------------

## What he is told, one thing after the other, which way he does it, and in a walk how many whole rounds. First toward us, down and to the left of the picture; then across it. A blow turns
## him an eighth to his right.
const PLAN := [["walk", Vector2(0, 1), 2], ["swing", Vector2(0, 1), 0], ["throw", Vector2(-1, 1), 0], ["walk", Vector2(1, -1), 1], ["swing", Vector2(1, -1), 0], ["throw", Vector2(1, -1), 0]]
## (how far off the hero stands as each begins)
const OFF := {"walk": 7.0, "swing": 2.75, "throw": 4.4}
var _want := Vector2(1, 0)
var _next := -1
var _strikes := 0
var _safe := Vector2.INF


func _step_one() -> void:
	var mid := _hall_mid()
	for k in 5:
		await M.get_tree().process_frame
	_want = PLAN[0][1].normalized()
	_wakes(mid + Vector2(-2.8, -11.0), _want)
	h.world = M._free_near(boss.world + _want * 6.2)
	h._place()
	_stand()
	for k in 50:
		await _tick()
	_alone_there()
	await _tick()
	print("ONEARM FILM FROM %d" % Engine.get_process_frames())
	var t0 := Engine.get_process_frames()
	if M._arg("soundlog") != "":
		_heard_all = load("res://scripts/sfx_log.gd").put_on(M, func(): return Engine.get_process_frames() - t0)
		_heard_all.boss = boss
	for k in 8:
		await _tick()
	for i in PLAN.size():
		await _one(i)
	for k in 14:
		var o: Vector2 = h.world - boss.world
		_to(boss.world + o.normalized() * maxf(3.4, o.length()))
		await _tick()
	if _heard_all != null:
		_heard_all.write(M._arg("soundlog"))
	print("ONEARM FILM TO %d (%.1f s); struck him %d times; he hit %s" % [Engine.get_process_frames(), (Engine.get_process_frames() - t0) / 30.0, _strikes, ai.log_.filter(func(q): return str(q[1]).begins_with("HIT")).size()])


## (none of his dead in the way of a film that shows how he moves)
func _alone_there() -> void:
	for b in ai.bodies.duplicate():
		ai.bodies.erase(b)
		ai.Things.away(b["s"])


## One thing of his, and what the hero does meanwhile.
func _one(i: int) -> void:
	var what: String = PLAN[i][0]
	var n := 0
	_want = PLAN[i][1].normalized()
	_next = i + 1 if i + 1 < PLAN.size() else -1
	# (he turns to that way first, if he must; the hero is there already or on his way)
	ai.bid = "turn"
	ai.bid_way = _want
	while n < 60 and (ai.gait != "idle" or absf(ai.w8.angle_to(_want)) > 0.1 or (what != "walk" and absf(h.world.distance_to(boss.world) - float(OFF[what])) > 0.6 and n < 24)):
		boss._cd = 99.0
		_near_him(OFF[what], _want)
		await _tick()
		n += 1
	print("ONEARM %d %s at frame %d (waited %d), he is at %s and looks %s, the hero %.1f tiles off" % [i, what, Engine.get_process_frames(), n, boss.world - _hall_mid(), ai.w8, h.world.distance_to(boss.world)])
	if what == "walk":
		var from: Vector2 = boss.world
		var on: float = 2.25 + 3.543 * int(PLAN[i][2])
		ai.bid = "walk"
		ai.play(boss, "off", 0.0, _want)
		while ai.gait != "idle":
			boss._cd = 99.0
			if ai.gait == "walk" and (boss.world - from).dot(_want) > on - 2.4:
				ai.bid = "wait"
			# (he lets him come; then he gives ground, to where the blow will find him)
			if (boss.world - from).length() > 0.9:
				_to(from + _want * (on + float(OFF["swing"])))
			else:
				_stand()
			await _tick()
		return
	h.auto_attack = false
	_safe = Vector2.INF
	ai.play(boss, "idle", ai.at_, _want)
	ai._do(boss, what)
	while ai.act != null:
		ai.bid = "wait"
		_answer(what, ai.act["t"])
		await _tick()
	h.auto_attack = false


func _stand() -> void:
	h.auto_dir = Vector2.ZERO
	h._turn((boss.world - h.world).normalized())


func _to(p: Vector2) -> void:
	if p.distance_to(h.world) > 0.22:
		_go(p - h.world, false)
	else:
		_stand()


## So far off from him, that way: round him, never through him.
func _near_him(d: float, way: Vector2) -> void:
	var o: Vector2 = h.world - boss.world
	var a := o.angle_to(way)
	if absf(a) > 0.9 and o.length() < d + 1.5:
		_go(o.rotated(signf(a) * 1.2) .normalized() * maxf(d, 2.6) - o, false)
		return
	_to(boss.world + way * d)


## What a good hand does: out of the loosened stones as they lift; and in again the moment the arm lies.
func _answer(what: String, t: float) -> void:
	h.auto_attack = false
	var p: Vector2 = h.world
	var hit := 0.85 if what == "swing" else 1.15
	if t < 0.3:
		_stand()
		return
	if t < hit + 0.12:
		if _safe == Vector2.INF:
			# (the nearest place off them, not behind him)
			var best := INF
			for k in 64:
				var q := p + Vector2.from_angle(k * TAU / 16.0) * (0.8 + 0.7 * floorf(k / 16.0))
				var near := INF
				for c in ai.fx.sign_:
					near = minf(near, q.distance_to(Vector2(c[0] + 0.5, c[1] + 0.5) / 2.0))
				var v: float = q.distance_to(p) + (30.0 if near < 0.75 else 0.0) + (6.0 if (q - boss.world).dot(ai.w8) < 1.0 else 0.0) + (30.0 if not M._monsters.clear(q.x, q.y, 0.4) else 0.0)
				if v < best:
					best = v
					_safe = q
		_to(_safe)
		return
	var from := 1.12 if what == "swing" else 1.36
	var till := 1.72 if what == "swing" else 3.4
	if t > from and t < till:
		# (beside him as he is seen, never before him, nor where the arm is; what is nearest of that)
		var b: Vector2 = boss.world
		var hand: Vector3 = ai.hand_at()
		var spot := p
		var best := INF
		for k in 24:
			var q: Vector2 = b + Vector2.from_angle(k * TAU / 24.0) * 1.5
			var on: Vector2 = Iso.to_screen(q.x - b.x, q.y - b.y)
			var arm_: float = q.distance_to(Geometry2D.get_closest_point_to_segment(q, b + (Vector2(hand.x, hand.y) - b) * 0.25, Vector2(hand.x, hand.y)))
			# (as he lies, his length is before and behind his place)
			var along: Vector2 = Iso.to_screen(ai.w8.x, ai.w8.y) if what == "throw" else Vector2.ZERO
			var over: float = minf(minf(on.distance_to(Vector2.ZERO), on.distance_to(along * 0.8)), on.distance_to(-along * 0.8))
			var v: float = q.distance_to(p) + (9.0 if on.y > 6.0 and over < 46.0 else 0.0) + (6.0 if on.y < -6.0 and over < 40.0 else 0.0) + (7.0 if arm_ < 1.05 else 0.0) + (30.0 if not M._monsters.clear(q.x, q.y, 0.4) else 0.0)
			if v < best:
				best = v
				spot = q
		if p.distance_to(spot) > 0.35:
			_go(spot - p, false)
		else:
			_stand()
			h._turn((b - p).normalized())
			h.auto_attack = true
			_strikes += 1
		return
	if t < till:
		_stand()
		return
	# (and off again as he gets up: to where he will be wanted next)
	if _next < 0:
		# (the last: straight away from him, and he is seen whole as he stands up)
		var o: Vector2 = p - boss.world
		_to(boss.world + (o.normalized() if o.length() > 0.2 else -ai.w8) * 3.6)
		return
	_near_him(OFF[PLAN[_next][0]], (PLAN[_next][1] as Vector2).normalized())
