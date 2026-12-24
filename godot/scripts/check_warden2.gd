## THE WARDEN DRAWN ANEW, IN HIS OWN HALL (act1/warden2.gd). `--only=warden2 --shots=<dir> --phone=1266x585 --touch=1`. Floor 1, everyone
## but him taken away; the hero before him. The switch off: he is the old one. On, with his looks only: still the old one (he has not
## every list). Then the new one stands beside the old in the same light (both.png) and stands alone (stand.png). His moves: check_warden2_film.gd. Each line WARDEN2 ...; the last WARDEN2 DONE.
extends RefCounted

const W2 := preload("res://scripts/act1/warden2.gd")

var M
var h
## (those stood still here: their lights cut the dark as the monsters' keeper has them do, monsters.gd _process)
var lit: Array = []


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		for m in lit:
			if is_instance_valid(m) and m.visible:
				m.cut_lights(M._monsters.perils.look)


func _still(m, list: String, face: Vector2) -> void:
	m.set_process(false)
	m.set_physics_process(false)
	m.state = "sleep"
	m.face = face
	m._list = list
	m._anim_t = 0.0
	m._place()
	if m.has_method("_show"):
		m._show()
	m.queue_redraw()


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.ring_lit = true
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	M.way_depth = 1
	await M.go_to("floor1", "down")
	var t := 0.0
	while M._going and t < 10.0:
		await _run(0.1)
		t += 0.1
	await _run(0.6)
	if M._hud != null:
		M._hud.floor_card = {}
	# (no HOW TO PLAY over the pictures)
	h.walked = 1e6
	var old = null
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o.kind == "warden":
			old = o
		elif is_instance_valid(o):
			M._monsters.list.erase(o)
			o.queue_free()
	var on0: bool = W2.WARDEN_REDRAW
	W2.WARDEN_REDRAW = false
	print("WARDEN2 the switch off: drawn from ", M._monsters.redrawn("warden"), " (he is ", old.art.name, ", ", old.art.sides, " sides)")
	W2.WARDEN_REDRAW = true
	print("WARDEN2 the switch on: drawn from ", M._monsters.redrawn("warden"), "; still to make: ", W2.missing())
	W2.PARTIAL_OK = true
	var drawn: String = M._monsters.redrawn("warden")
	var info := {}
	info[drawn] = M._monsters.redrawn_lists(drawn)
	var art = load("res://scripts/baked_figure.gd").new(M._monsters._figures_dir, drawn, info)
	W2.PARTIAL_OK = false
	W2.WARDEN_REDRAW = on0
	var rec: Dictionary = {}
	for r in M._monsters.boss_recs:
		rec = r if r["figure"] == "warden" else rec
	var new = load("res://scripts/monster.gd").new()
	new.mgr = M._monsters
	new.setup((rec["m"] as Dictionary).duplicate(true), rec["def"], art)
	M._monsters.stands.add_child(new)
	M._monsters.list.append(new)
	var at: Vector2 = old.world
	print("WARDEN2 his place ", at, ", new: ", new.art.name, ", ", new.art.sides, " sides")
	# (his title and his line gone by; then the monsters' keeper stopped, so that he stands as he is set)
	h.world = M._spot_near(at + Vector2(3.0, 0.8), 1.0, at + Vector2(3.0, 0.8))
	h.face = (at - h.world).normalized()
	h._place()
	new.world = at + Vector2(-20, -20)
	await _run(5.0)
	M._monsters.set_process(false)
	M._monsters.set_physics_process(false)
	lit = [new, old]
	for m in lit:
		m._bar = 0.0
	h.world = at + Vector2(3.0, 0.8)
	h.face = Vector2(-1, -0.2).normalized()
	h._place()
	# (and what a last blow of his wrote over the hero gone by)
	await _run(2.5)
	# (both, side by side across the screen, each seen from his front; then the same with their places changed: the torch by the
	# corner lights whoever stands on the left)
	for turn in [["both", 0.9], ["both_changed", -0.9]]:
		new.world = at + Vector2(turn[1], -turn[1])
		old.world = at + Vector2(-turn[1], turn[1])
		_still(new, "idle", Vector2(1, 0))
		_still(old, "idle", Vector2(1, 0))
		await _run(0.5)
		await M._snap(dir + "/%s.png" % turn[0])
	old.world = at + Vector2(-30, -30)
	old._place()
	old.visible = false
	# (out from the corner, where he has room for his blow; the hero close before him, as he is in a fight)
	new.world = at + Vector2(3.4, 0.6)
	h.world = new.world + Vector2(0.5, 2.9)
	h.face = Vector2(0.1, -1)
	h._place()
	for shot in [["stand", "idle", Vector2(1, 0)], ["stand_toward", "idle", Vector2(0.7071, 0.7071)]]:
		h.world = new.world + (shot[3] if shot.size() > 3 else Vector2(0.5, 2.9))
		h.face = (new.world - h.world).normalized()
		h._place()
		_still(new, shot[1], shot[2])
		await _run(0.4)
		await M._snap(dir + "/%s.png" % shot[0])
	# (hurt and staggered: pictures of his standing only; nothing of him in the fight changed by them)
	_still(new, "idle", Vector2(1, 0))
	var seen := {}
	new.stagger_t = 1.6
	for i in 200:
		await M.get_tree().process_frame
		if i == 60:
			new.stagger_t = 0.0
			await M._snap(dir + "/stagger.png")
		if i == 150:
			new.struck_t = 0.0
		if i == 152:
			new.struck_t = 1.0
		var q: Dictionary = W2.shown(new)
		seen[q.get("list", "idle")] = int(seen.get(q.get("list", "idle"), 0)) + 1
		if i == 145:
			print("WARDEN2 staggered: shown ", seen, ", standing again: ", not q.has("list"))
	print("WARDEN2 struck as he stands: shown ", seen, "; his state still ", new.state, ", his list still ", new._list)
	print("WARDEN2 the cell doors of his hall that jump: ", W2.cells(new, 9.0, true))
	await _run(0.35)
	await M._snap(dir + "/cells.png")
	print("WARDEN2 his top on the screen: ", new._head(), " game pixels over his feet")
	print("WARDEN2 DONE")
