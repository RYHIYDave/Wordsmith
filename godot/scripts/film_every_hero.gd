## EVERY HERO WITH EVERY MATERIAL (check_swipe_true.gd --film=every --cls=<hero> [--arms=axe] [--words=plain,fire,frost,lightning,poison] [--every=3] [--both=1]): he stands in a pack and taps,
## holds and swipes, one word on all three moves after the other. Under Godot's movie writer: SEG <today 0, new 1> <word> <from> <to> (tools/heroes_all_film.sh); with --every=<n>
## each nth picture is kept: <dir>/<today|new>_<word>_<nnn>.png (tools/every_sheet.py).
extends RefCounted

const Swipe := preload("res://scripts/swipe_true.gd")
const Kit := preload("res://scripts/attack_kit.gd")
const Iso := preload("res://scripts/iso.gd")
var C
var M
var h
var ways := []


func run(check) -> void:
	C = check
	M = C.M
	h = C.h
	var film: bool = M._arg("every") == ""
	var near: bool = h.cls in ["warrior", "brawler", "demon"]
	# (as large as in less.mp4; the Demon is three men high)
	if M._arg("floor") == "floor3":
		C.first_of = "skeleton"
	await C._place_him((1.5 if h.cls == "demon" else 2.5) if film else 1.9, int(M._arg("pack")) if M._arg("pack") != "" else 4)
	if film:
		M.get_tree().process_frame.connect(func() -> void:
			if h.fx.look != null:
				h.fx.look.spot(Vector2(h.fx.gx(h.world.x, h.world.y), h.fx.gy(h.world.x, h.world.y) - 8.0), 190.0, 0.8))
	var words: PackedStringArray = (M._arg("words") if M._arg("words") != "" else "fire,frost,lightning,poison").split(",")
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 2.5
	for on in ([0, 1] if M._arg("both") == "1" else ([0] if M._arg("both") == "today" else [1])):
		Swipe.ON = on == 1
		Kit.ON = on == 1
		for word in words:
			h.fx.kit.clear()
			h.talents = []
			if C.arms != "":
				C.arm_him(C.arms)
			else:
				h.arm()
			M._w_put(h, 0, "front", [] if word == "plain" else [word])
			if word != "plain":
				for i in [1, 2]:
					h.loadout.put(i, "front", word)
			var way: Vector2 = Iso.screen_dir_to_world(Vector2(1, 0.15).normalized()).normalized()
			C.back(way)
			_pack(way, near)
			await C.frames(8)
			if h.cls != "warrior" and h.kit.get("roar_t") != null:
				while h.kit.roar_t >= 0.0:
					await C.frames(1)
			seed(11)
			C.bare()
			_well()
			C.back(way)
			if h.cls != "warrior":
				h.kit._clear_own()
				# (nothing of the word before is still in the air)
				for q in ["shots", "orbs", "traps"]:
					if h.kit.get(q) != null:
						h.kit.get(q).clear()
				if h.kit.get("charges") != null:
					for i in 3:
						h.kit.charges[i] = maxi(int(h.kit.charges[i]), 1)
			_pack(way, near)
			h.fx.kit.clear()
			h.fx.clear()
			print("THERE ", C.pack.map(func(m): return [is_instance_valid(m) and not m.dead, m.visible, (m.world - h.world).length()] if is_instance_valid(m) else [false]))
			var from := Engine.get_process_frames()
			var t := 0.0
			var k := 0
			var worst := 0
			var first := 0
			var all := 0
			while t < secs:
				_plays(t, secs, way)
				if not film and k % int(M._arg("every")) == 0:
					await RenderingServer.frame_post_draw
					var img: Image = M.get_viewport().get_texture().get_image()
					var c: Vector2 = M.get_viewport().get_canvas_transform() * h.position
					img.convert(Image.FORMAT_RGBA8)
					var shot := Image.create(620, 400, false, Image.FORMAT_RGBA8)
					shot.blit_rect(img, Rect2i(maxi(0, int(c.x) - 190), maxi(0, int(c.y) - 230), 620, 400), Vector2i.ZERO)
					shot.save_png("%s/%s_%s_%03d.png" % [C.dir, "new" if on == 1 else "today", word, k])
				await M.get_tree().process_frame
				# (the first of it: its pictures are taken into memory)
				if k > 12:
					worst = maxi(worst, h.fx.kit.spent)
				first = maxi(first, h.fx.kit.spent)
				all += h.fx.kit.spent
				t += M.get_process_delta_time()
				k += 1
			h.auto_attack = false
			h.auto_whirl = false
			print("SEG %d %s %d %d" % [on, word, from, Engine.get_process_frames()])
			print("COST %s %s: the kit %d us a frame, at worst %d; with its taking in %d" % [h.cls, word, all / maxi(1, k), worst, first])
	print("FILM done")


## FOR THE OWNER (--film=owner --words=<a,b> --floor=<floor>): three who stand apart and do nothing; no numbers, no life bars, no rings under him; each word --secs (4.3) seconds: one tap, one hold, one swipe. SEG as above (tools/owner_film.sh).
func owner(check) -> void:
	C = check
	M = C.M
	h = C.h
	var near: bool = h.cls in ["warrior", "brawler", "demon"]
	await C._place_him(3.4 if near else 2.8, 3)
	Swipe.ON = true
	Kit.ON = true
	h.talents = []
	h.arm()
	var way: Vector2 = Iso.screen_dir_to_world(Vector2(1, 0.12).normalized()).normalized()
	var ranged: bool = h.cls == "ranger"
	var at := []
	for a in [[0.0, 1.45], [1.15, 1.7], [-1.15, 1.7]] if near else [[0.0, 3.0], [0.5, 3.9], [-0.5, 3.9]]:
		at.append((way as Vector2).rotated(a[0]) * a[1])
	var still := func() -> void:
		h.fx.floaters.clear()
		h.fx._text.visible = false
		h.bar_off = true
		# (nor the sign over a cursed head)
		h.fx.city3.marks.clear()
		for m in C.pack:
			if is_instance_valid(m) and not m.dead:
				m._over.visible = false
				m.state = "recover"
				m._t = 1e9
				m._cd = 1e9
				m.speed = 0.0
				m.life = m.max_life
	M.get_tree().process_frame.connect(still)
	for word in M._arg("words").split(","):
		M._w_put(h, 0, "front", [word])
		for i in [1, 2]:
			h.loadout.put(i, "front", word)
		C.back(way)
		C.bare()
		if h.cls != "warrior":
			while h.kit.get("roar_t") != null and h.kit.roar_t >= 0.0:
				await C.frames(1)
			h.kit._clear_own()
			for q in ["shots", "orbs", "traps"]:
				if h.kit.get(q) != null:
					h.kit.get(q).clear()
			if h.kit.get("charges") != null:
				for i in 3:
					h.kit.charges[i] = maxi(int(h.kit.charges[i]), 1)
		for m in C.pack:
			m.max_life = 99999.0
		await C.frames(6)
		if h.wakes != null and is_instance_valid(h.wakes):
			h.wakes.list.clear()
		h.fx.kit.clear()
		h.fx.clear()
		var from := Engine.get_process_frames()
		var t := 0.0
		var back := -1
		var flown := false
		var secs := float(M._arg("secs")) if M._arg("secs") != "" else 4.3
		while t < secs:
			var half := 0 if t < (1.4 if ranged else 1.25) else (1 if t < (3.3 if ranged else 2.75) else 2)
			if half != back:
				# (each stands in his place again, and well)
				back = half
				C.back(way)
				_well()
				# (a swipe goes to where they stand: they stand at its end, the Ranger leaps away from among them, into whose midst his traps fall)
				for k in C.pack.size():
					var to: Vector2 = at[k] * (1.35 if near and half == 2 else 1.0)
					if half == 2 and ranged:
						to = way.rotated([0.0, 1.3, -1.3][k]) * [1.0, 1.1, 1.1][k]
					elif half == 2 and h.cls == "brawler":
						to = way.rotated([0.0, 0.38, -0.38][k]) * [3.4, 3.7, 3.7][k]
					C.pack[k].world = h.world + to
					C.pack[k].face = -way
					C.pack[k]._place()
			h.auto_attack = t > 0.15 and t < 0.3
			h.auto_whirl = t > (1.5 if ranged else 1.35) and t < (1.95 if ranged else 1.8)
			if half == 2 and t > (3.45 if ranged else 2.9) and not flown:
				flown = true
				h.auto_lunge = h.world + (way if h.cls != "ranger" else -way) * 2.4
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		print("SEG 1 %s %d %d" % [word, from, Engine.get_process_frames()])
	M.get_tree().process_frame.disconnect(still)
	print("FILM done")


## HOW MUCH OF THE PICTURE EACH HERO'S MOVES TAKE (--film=cover): one stands before him; each picture is drawn twice at the same moment, with what the kit and the sheets lay and without, and the
## dots that differ are counted, in hundredths of a square twice as wide as the Warrior is high (136 dots). COVER <hero> <word> tap <most> hold <most> swipe <most>.
func cover(check) -> void:
	C = check
	M = C.M
	h = C.h
	await C._place_him(1.0, 1)
	Swipe.ON = true
	Kit.ON = true
	h.fx.holds = false
	var near: bool = h.cls in ["warrior", "brawler", "demon"]
	var way: Vector2 = Iso.screen_dir_to_world(Vector2(1, 0.15).normalized()).normalized()
	for word in (Array(M._arg("words").split(",")) if M._arg("words") != "" else ["plain", "fire", "frost", "lightning", "poison"]):
		# (of the dots it lays: how strong their colour, largest channel less smallest, and how many of a hundred above 0.45: HELPERS.md 20)
		var strong := 0.0
		var over := 0
		var dots := 0
		if C.arms != "":
			C.arm_him(C.arms)
		else:
			h.talents = []
			h.arm()
		M._w_put(h, 0, "front", [] if word == "plain" else [word])
		if word != "plain":
			for i in [1, 2]:
				h.loadout.put(i, "front", word)
		var most := {}
		for mv in ["tap", "hold", "swipe"]:
			C.back(way)
			if h.cls != "warrior":
				while h.kit.get("roar_t") != null and h.kit.roar_t >= 0.0:
					await C.frames(1)
				h.kit._clear_own()
				if h.kit.get("charges") != null:
					for i in 3:
						h.kit.charges[i] = maxi(int(h.kit.charges[i]), 1)
			var foe: Array = C.targets(1, way)
			_well()
			foe[0].world = h.world + way * (1.35 if near else 3.0)
			foe[0]._place()
			h.fx.kit.clear()
			h.fx.clear()
			C.bare()
			seed(6)
			most[mv] = 0.0
			for k in {"tap": 44, "hold": 48, "swipe": 34}[mv]:
				h.auto_attack = mv == "tap"
				h.auto_whirl = mv == "hold" and k < 8
				if mv == "swipe" and k == 1:
					h.auto_lunge = h.world + way * 2.2
				await M.get_tree().process_frame
				if k % 2 == 1:
					continue
				await RenderingServer.frame_post_draw
				var a: Image = M.get_viewport().get_texture().get_image()
				var laid := []
				for p in h.fx.kit.piles.values():
					laid.append_array(p._nodes)
				if h.swipe != null:
					laid.append_array(h.swipe.get_children())
				laid = laid.filter(func(n): return n.visible)
				for n in laid:
					n.visible = false
				RenderingServer.force_draw(false)
				var b: Image = M.get_viewport().get_texture().get_image()
				for n in laid:
					n.visible = true
				a.convert(Image.FORMAT_RGB8)
				b.convert(Image.FORMAT_RGB8)
				# (only round him, as far as any blow goes)
				var mid: Vector2 = M.get_viewport().get_canvas_transform() * h.position
				var part := Rect2i(int(mid.x) - 330, int(mid.y) - 260, 660, 430).intersection(Rect2i(Vector2i.ZERO, a.get_size()))
				a = a.get_region(part)
				b = b.get_region(part)
				var z: float = M.get_viewport().get_canvas_transform().get_scale().x
				var same := a.compute_image_metrics(b, false)
				if float(same["max"]) > 0.0:
					var x := a.get_data()
					var y := b.get_data()
					var n := 0
					for i in range(0, x.size(), 3):
						if x[i] != y[i] or x[i + 1] != y[i + 1] or x[i + 2] != y[i + 2]:
							n += 1
							var c := maxi(x[i], maxi(x[i + 1], x[i + 2])) - mini(x[i], mini(x[i + 1], x[i + 2]))
							strong += c / 255.0
							over += 1 if c > 115 else 0
							dots += 1
					most[mv] = maxf(most[mv], n / (z * z) / (136.0 * 136.0 / 100.0))
			h.auto_attack = false
		print("COVER %s%s %s tap %.1f hold %.1f swipe %.1f colour %.2f over %.0f" % [h.cls, "-" + C.arms if C.arms != "" else "", word, most["tap"], most["hold"], most["swipe"], strong / maxi(1, dots), 100.0 * over / maxi(1, dots)])
	print("FILM done")


## Taps, a hold, a swipe, taps again.
func _plays(t: float, secs: float, way: Vector2) -> void:
	var x := t / secs
	var to = _nearest()
	if to != null and h._act == "" and x < 0.62:
		h._turn((to.world - h.world).normalized())
	# (who shoots is given room, at first)
	if not (h.cls in ["warrior", "brawler", "demon"]) and t < 0.8:
		for m in _at:
			if is_instance_valid(m) and not m.dead:
				m.world = _at[m]
				m._place()
	h.auto_attack = x < 0.36 or x > 0.8
	h.auto_whirl = x >= 0.4 and x < 0.52
	if x >= 0.64 and not _swiped:
		_swiped = true
		h.auto_lunge = h.world + (way if h.cls != "ranger" else -way) * 2.6
	if x < 0.1:
		_swiped = false


var _swiped := false
var _at := {}


func _nearest():
	var best = null
	for m in C.pack:
		if is_instance_valid(m) and not m.dead and (best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = m
	return best


func _pack(way: Vector2, near: bool) -> void:
	for k in C.pack.size():
		var m = C.pack[k]
		if not is_instance_valid(m) or m.dead:
			continue
		m.max_life = 99999.0
		m.life = 99999.0
		var a: float = [0.0, 0.5, -0.55, 0.22, -0.28, 0.9, -1.0][k % 7]
		m.world = M._free_near(h.world + way.rotated(a) * ([1.3, 1.5, 1.5, 2.6, 2.5, 1.7, 1.8][k % 7] if near else [3.1, 3.9, 3.6, 4.3, 4.4, 3.7, 3.8][k % 7]))
		_at[m] = m.world
		m.face = -way
		# (they come when the film has begun, not before)
		m.state = "recover"
		m._t = 0.25 + 0.1 * k
		m._cd = 0.9
		m._place()


func _well() -> void:
	for m in C.pack:
		if is_instance_valid(m):
			for q in ["chill_t", "chill", "frozen_t", "poison_t", "burn_t", "shock_dmg", "stun_t"]:
				if m.get(q) != null:
					m.set(q, 0.0)
