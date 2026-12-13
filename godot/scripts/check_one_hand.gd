## ONE HAND WITH THE NEAR ONE (touch.gd, aim mode ONE HAND): `--only=onehand`. The launch audit (13 Dec 2026, phone-ux) measured
## that on ONE HAND the Brawler sent all 16 attacks at a monster farther off while one stood beside him; the other heroes turned to
## the near one within two attacks. Here, for each hero, on floor 1 and on floor 6: a monster held still, awake and in sight, about
## 3 tiles off (the far one), and a second walking up from about 7 tiles to stand 1 tile beside him (the near one); ONE HAND, no
## tap: the quick attack it makes by itself (touch.gd `asked`) looked at each half second for 8 s, and named as the monster nearest
## the point it was aimed at. Each attack made once the near one stood within 1.5 tiles should go at it. A line a hero a floor;
## He moves as his blows carry him (WS_HOLD=1 holds him where he stands). Right: at most two attacks, of those made with one of the
## two within 1.5 tiles, not at the nearer of them (the five other heroes' lock turns within two). Then the sum, ONEHAND. (Judged at each attack by which of the two is the nearer to him then: a blow that carries him onto the
## held one makes that one the near one.)
extends RefCounted

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("ONEHAND %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _spot(AR, dist: PackedInt32Array, d: float, away_from: Vector2) -> Vector2:
	var best := Vector2(-1, -1)
	var bs := 1e9
	for y in M.map.h:
		for x in M.map.w:
			if dist[y * M.map.w + x] < 0:
				continue
			var p := Vector2(x + 0.5, y + 0.5)
			var e := absf(p.distance_to(h.world) - d)
			if e > 0.8 or not M._monsters.sees(h.world, p):
				continue
			var score := e
			if away_from.x >= 0.0:
				score += (p - h.world).normalized().dot((away_from - h.world).normalized()) * 2.0
			if score < bs:
				bs = score
				best = p
	return best


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	var AR = load("res://scripts/check_autorun.gd").new()
	AR.M = M
	AR.dir = dir
	var floors: Array = [1] if OS.has_environment("WS_DEBUG") else [1, 6]
	for f in floors:
		for c in (OS.get_environment("WS_CLS").split(",") if OS.has_environment("WS_CLS") else ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]):
			M.set_class(c, true)
			await M.go_to("floor%d" % f, "start")
			await M._wait(2.5)
			h = M.hero
			AR.h = h
			h.unhurt = true
			M._touch.on = true
			M._touch.mode = "one"
			M._touch.lock = null
			var mons: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.chained != 1 and not m.get("boss"))
			for m in mons:
				m.world = Vector2(-500, -500)
				m.state = "sleep"
			var fl: Array = AR._flood(AR._tile_of(h.world))
			var far_at := _spot(AR, fl[0], 3.0, Vector2(-1, -1))
			var near_from := _spot(AR, fl[0], 7.0, far_at)
			var far = mons[0]
			var near = mons[1]
			far.world = far_at
			near.world = near_from
			for m in [far, near]:
				m.max_life = 1e9
				m.life = 1e9
				if m.has_method("wake_up"):
					m.wake_up()
			var sk: Dictionary = M._touch._skill(0)
			# (WS_HOLD=1: he is held where he stands; by default he moves as his blows carry him, as in play)
			var stand: Vector2 = h.world
			var t := 0.0
			var next := 0.5
			var went := ""
			var beside := 0
			var at_near := 0
			while t < 8.0:
				await M.get_tree().process_frame
				var dt: float = M.get_process_delta_time()
				t += dt
				h.life = h.max_life
				if OS.has_environment("WS_HOLD"):
					h.world = stand
				far.world = far_at
				far.life = 1e9
				near.life = 1e9
				var to: Vector2 = h.world - near.world
				if to.length() > 1.0:
					near.world += to.normalized() * minf(1.4 * dt, to.length() - 1.0)
				if t >= next:
					next += 0.5
					if OS.has_environment("WS_DEBUG"):
						print("DBG lock=%s near=%s far=%s dn=%.2f seen=%s state=%s hurts=%s sees=%s" % [M._touch.lock, near, far, near.world.distance_to(h.world), near.seen, near.state, M._monsters.friend_hurts(near), M._monsters.friend_sees(h.world, near)])
					var a: Array = M._touch.asked
					M._touch.asked = []
					if a.size() < 2 or a[0] != "quick" or a[1] == null:
						went += "-"
						continue
					var p: Vector2 = a[1]
					var which := "x"
					if near.world.distance_to(p) < 1.2 and near.world.distance_to(p) <= far.world.distance_to(p):
						which = "N"
					elif far.world.distance_to(p) < 1.2:
						which = "F"
					went += which
					# (judged by which of the two is the nearer to him as the attack is made: a blow that carries him onto
					# the far one makes it the near one)
					if near.world.distance_to(h.world) <= 1.5 or far.world.distance_to(h.world) <= 1.5:
						beside += 1
						var meant := "N" if near.world.distance_to(h.world) <= far.world.distance_to(h.world) else "F"
						if which == meant:
							at_near += 1
			_line(beside > 0 and beside - at_near <= 2, "floor %d, %s (quick attack: %s, reach %.1f): of %d attacks made with one of the two within 1.5 tiles, %d at the nearer of them; all 16 looks (N the walker, F the one held): %s" % [f, c, sk["kind"], float(sk["range"]), beside, at_near, went])
	print("ONEHAND: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
