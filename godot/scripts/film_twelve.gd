## ALL TWELVE HEROES (`--only=twelvefilm --shots=<dir>`, with --write-movie; tools/twelve_film.sh makes it): eight seconds each, ten about him who stay in the picture: two taps, the
## hold, the roll, the big move under a thumb. Nothing written over it, no bars, no buttons. `--of=mage,cleric`; `--floor=floor6` (bright), `--floor=floor3` (dark); `--kinds=a,b`;
## `--every=<n>`: pictures as well. FILM <second> <who> is told on the log.
extends "res://scripts/film_melds_new.gd"

const Six := preload("res://scripts/heroes/six.gd")
const TWELVE := ["warrior", "ranger", "mage", "demon", "tinkerer", "brawler", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
const NEAR := ["warrior", "brawler", "demon", "necromancer", "assassin", "gladiator", "cleric"]


func _ring(near: bool) -> void:
	var at: Array = []
	for i in 10:
		at.append((Vector2.from_angle(-1.15 + 0.256 * i) * (1.5 + 0.85 * (i % 3))) if near else Vector2(3.0 + 1.0 * (i % 3), -1.9 + 0.42 * i))
	foes_at(at, 9.0)
	_clear_waits()


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor6", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	if M._arg("kinds") != "":
		_kinds = Array(M._arg("kinds").split(","))
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	var room := _room()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var black := ColorRect.new()
	black.color = Color.BLACK
	black.size = Vector2(4000, 4000)
	layer.add_child(black)
	await M._wait(5.0)
	h._cam.zoom *= 1.75
	M.get_tree().process_frame.connect(_still)
	var f0 := Engine.get_process_frames()
	for c in TWELVE if M._arg("of") == "" else Array(M._arg("of").split(",")):
		black.visible = true
		who = c
		_shots = 0
		h.big.stop()
		if h.kit != null and h.kit.has_method("_clear_own"):
			h.kit._clear_own()
		h.fx.kit.clear()
		h.fx.clear()
		await ready(c, ["greatsword"] if c == "warrior" else [])
		M._kit_look()
		for i in 3:
			for s_ in ["front", "behind"]:
				for j in h.loadout.slots(i, s_).size():
					h.loadout.take(i, s_, j)
		_spend(c)
		h.talents_changed()
		h.arm()
		M.loot.points = 0
		h.world = room + Vector2(1.0, 0.0)
		h._place()
		M._touch.set_process(false)
		h.unhurt = true
		var near: bool = c in NEAR
		var way := Vector2(1, 0)
		h._turn(way)
		_ring(near)
		await M._wait(1.0)
		_ring(near)
		black.visible = false
		print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, c])
		await _play(1.6, func(t: float) -> void:
			if t < 0.2 or (t > 0.8 and t < 0.9):
				_face_near()
			h.auto_attack = (t >= 0.2 and t < 0.32) or (t >= 0.9 and t < 1.02))
		if c == "demon":
			for m in foes_:
				if is_instance_valid(m):
					m.burn_t = 2.0
					m.burn_dps = 1.0
		await _play(1.7, func(t: float) -> void:
			h.auto_whirl = t < 0.9)
		h.auto_whirl = false
		h.auto_roll = h.world + Vector2(0.35, -1.0).normalized() * 2.0
		await _play(0.7)
		_ring(near)
		h._turn(way)
		h.aim_hold.start(way, "test")
		await _play(0.05)
		await _play(2.2, func(t: float) -> void:
			if not h.big.held():
				return
			if c in ["mage", "tinkerer", "spellslinger"]:
				h.aim_hold.aim(way.rotated(0.4 * sin(t * 2.2)))
			else:
				var mid := _middle()
				h.aim_hold.aim(mid - h.world, -1.0, mid.distance_to(h.world)))
		h.aim_hold.let_go()
		await _play(1.75)
		h.aim_hold.clear()
	black.visible = true
	M.get_tree().process_frame.disconnect(_still)
	print("FILM %.2f end" % [(Engine.get_process_frames() - f0) / 30.0])
