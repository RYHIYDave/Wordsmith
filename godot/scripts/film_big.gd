## THE FILM OF EVERY HERO'S BIG MOVE (heroes/big/*.gd; `--only=bigfilm --swipeholdall=1 --demonhero=1 --shots=<dir>`, with --write-movie): one after another, his name at the top: he runs
## in, rolls once, and makes it in a crowd that comes at him. Told: FILM <second> <what> for each. (tools/big_film.sh makes the film of it.)
extends "res://scripts/check_big_moves.gd"

const PF := preload("res://scripts/pixel_font.gd")
const ORDER := ["warrior", "warrior_axe", "warrior_hammer", "ranger", "mage", "demon", "warlock", "tinkerer", "brawler"]
const WHO := {"warrior": "WARRIOR, GREATSWORD", "warrior_axe": "WARRIOR, BATTLE AXE", "warrior_hammer": "WARRIOR, WARHAMMER", "ranger": "RANGER", "mage": "MAGE", "demon": "DEMON", "warlock": "WARLOCK",
	"tinkerer": "TINKERER", "brawler": "BRAWLER"}
var who := ""
var what := ""
var dark := 1.0
var top: Node2D
var _ran := 0.0


class _Top extends Node2D:
	var F

	func _draw() -> void:
		var W: float = get_viewport_rect().size.x
		if F.dark > 0.0:
			draw_rect(Rect2(Vector2.ZERO, get_viewport_rect().size), Color(0, 0, 0, F.dark))
		draw_rect(Rect2(W / 2.0 - 190.0, 6.0, 380.0, 62.0), Color(0.05, 0.05, 0.12, 0.82))
		PF.draw(self, F.who, W / 2.0, 12.0, Color("#7af8f0"), {"align": "center", "scale": 3})
		PF.draw(self, F.what, W / 2.0, 44.0, Color.WHITE, {"align": "center", "scale": 2})


func step_(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_ran += M.get_process_delta_time()
		top.queue_redraw()


func fade(to: float, secs := 0.2) -> void:
	var from := dark
	var t := 0.0
	while t < secs:
		await step_(0.001)
		t += M.get_process_delta_time()
		dark = lerpf(from, to, minf(1.0, t / secs))


func pack_at(spots: Array, k: float, slow: float) -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not m.dead:
			m.world = Vector2(-60, -60)
			m.state = "sleep"
	foes_ = []
	for i in spots.size():
		var at: Vector2 = h.world + spots[i]
		if not M.map.open_at(floori(at.x), floori(at.y)):
			continue
		var m = M._monsters.call_up(["skeleton", "skeleton", "bat", "skeleton", "skeleton"][i % 5] if M._arg("kinds") == "" else M._arg("kinds").split(",")[i % M._arg("kinds").split(",").size()], at, 900, -spots[i].normalized())
		if m == null:
			continue
		m.seen = true
		m.state = "chase"
		m.max_life = h.avg_hit(0, 1.0) * k * (1.6 if i % 5 == 4 else 1.0)
		m.life = m.max_life
		m.speed *= slow
		foes_.append(m)


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	top = _Top.new()
	top.F = self
	layer.add_child(top)
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	# (no first lessons over it, as for a test hero)
	M.trial = 1
	M._hud.lesson_t = -1.0
	var room := _room()
	var f0 := Engine.get_process_frames()
	for key in ORDER if M._arg("of") == "" else Array(M._arg("of").split(",")):
		await ready(CASES[key][0], CASES[key][1])
		h.world = room
		M._touch.set_process(false)
		h.unhurt = true
		who = WHO[key]
		what = Aimed.says(h, "name")
		# (more room before him: from the open middle a few tiles back along his way)
		var way := Vector2(1, 0)
		h._turn(way)
		var ring: Array = []
		for i in 11:
			ring.append(Vector2(2.9 + 0.75 * (i % 4) + 0.2 * (i % 3), -1.5 + 1.5 * float(i / 4) + 0.35 * (i % 2)) + Vector2(3.0, 0.0))
		pack_at(ring, 2.5 if key != "warrior_hammer" else 4.5, 0.9 if key == "brawler" else 0.22)
		await fade(0.0)
		print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, key])
		h.auto_roll = h.world + way * 3.0
		await step_(0.75)
		var chan: bool = false
		h.aim_hold.start(way, "test")
		await step_(0.05)
		chan = str(h.big.D["kind"]) == "channel"
		var t := 0.0
		var most: float = 2.75 if not chan else {"brawler": 3.0, "mage": 3.0, "warrior_hammer": 2.2}.get(key, 3.0)
		if key == "warrior_axe":
			most = 1.6
		while h.big.held() and t < most:
			var m = _nearest()
			if key == "brawler":
				if m != null:
					h.aim_hold.aim(m.world - h.world)
			elif key == "tinkerer":
				h.aim_hold.aim(way.rotated(0.42 * sin(t * 2.3)))
			elif key == "mage":
				h.aim_hold.aim(way.rotated(0.5 * sin(t * 2.0)))
			elif key == "warrior_hammer":
				h.aim_hold.aim(way.rotated(-0.9 * clampf(t - 0.7, 0.0, 1.5)))
			else:
				var mid := _middle()
				h.aim_hold.aim(mid - h.world, -1.0, mid.distance_to(h.world))
			await step_(0.02)
			t += maxf(0.02, M.get_process_delta_time())
		h.aim_hold.let_go()
		await step_(2.7 if not chan else 2.0)
		await fade(1.0)
		h.aim_hold.clear()
		h.big.stop()
	print("FILM %.2f end" % [(Engine.get_process_frames() - f0) / 30.0])


## Where the floor lies open the furthest before him: eleven tiles along his way, as broad as may be; his start is a little in from its edge.
func _room() -> Vector2:
	var best: Vector2 = h.world
	var most := -1
	for y in range(1, M.map.h - 1):
		for x in range(1, M.map.w - 1):
			var at := Vector2(x + 0.5, y + 0.5)
			if not h._clear(at.x, at.y):
				continue
			var n_ := 0
			for lane in [0.0, -1.0, 1.0, -2.0, 2.0]:
				for i in 48:
					var p := at + Vector2(i * 0.25, lane)
					if not h._clear(p.x, p.y):
						break
					n_ += 3 if lane == 0.0 else 1
			if n_ > most:
				most = n_
				best = at
	print("FILMROOM %s %d of 336" % [str(best), most])
	return best


func _nearest():
	var best = null
	for m in foes_:
		if is_instance_valid(m) and not m.dead and (best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = m
	return best


## The middle of the crowd.
func _middle() -> Vector2:
	var sum := Vector2.ZERO
	var c := 0
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			sum += m.world
			c += 1
	return sum / c if c > 0 else h.world + Vector2(3, 0)
