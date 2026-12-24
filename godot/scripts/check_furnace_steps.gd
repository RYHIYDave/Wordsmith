## FLOOR 3'S FURNACE STEP BY STEP (main.gd furnace_steps_on; furnace.gd floor_step, banner; guide.gd), its pictures for his yes:
## the line at the top and the quest's line on the left at each step of floor 3: the Stoker come near, fallen (his gear's name
## over it), the gear taken, the crank turned and the way clear. Run with the switch on, as a phone shows it:
##   xvfb-run -a godot --path godot --rendering-driver opengl3 -- --only=furnacesteps --furnacesteps=1 --touch=1 --phone=2532x1170 --shots=<dir>
## A line a step; its last line begins FURNACESTEPS: and says how many were as they should be.
extends RefCounted

const Stoker := preload("res://scripts/stoker.gd")

var M
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("FURNACESTEPS %02d %s: %s" % [n, "ok" if ok else "WRONG", what])


func _top() -> String:
	var b: Dictionary = M.guide.banner()
	return "%s / %s" % [b.get("text", ""), b.get("sub", "")] if not b.is_empty() else ""


func _left() -> Array:
	return M.guide.quest_log().map(func(q): return "%s: %s" % [q[0], q[1]])


func _gear():
	for g in M._monsters.perils.get_children():
		if g is Stoker.Gear:
			return g
	return null


func run(main, h, dir: String) -> void:
	M = main
	var loot = main.loot
	loot.ring_lit = true
	loot.taught = true
	loot.word_tried = true
	loot.furnace = "asked"
	loot.level = 8
	loot.derive()
	await main.go_to("floor3", "stairs")
	# (the floor's name card up first: every line at the top waits under it)
	var tw := 0.0
	while not main._hud.floor_card.is_empty() and tw < 10.0:
		await main.get_tree().process_frame
		tw += main.get_process_delta_time()
	await main._wait(0.5)
	# (the first lessons, moving and the like, had long since: the line at the top is the furnace's)
	h.walked = 5.0
	var F = main.furnace
	if F == null:
		_line(false, "floor 3 has no furnace")
		print("FURNACESTEPS: 0 of 1 steps as they should be")
		return
	_line(F.floor_step() == "" and _left() == ["THE FURNACE: Shut down the furnace."], "come into floor 3, the Stoker not yet met: step '%s'; on the left %s" % [F.floor_step(), _left()])

	# --- the Stoker come near: DEFEAT THE STOKER at the top and on the left
	var keeper = null
	for m in main._monsters.list:
		if is_instance_valid(m) and m.kind == "stoker" and not m.dead:
			keeper = m
	if keeper == null:
		_line(false, "no Stoker on floor 3")
		print("FURNACESTEPS: %d of %d steps as they should be; not: %s" % [n - bad.size(), n, str(bad)])
		return
	h.world = main._spot_near(keeper.world, 6.0, h.world)
	main.sight.see_all()
	await main._wait(0.6)
	await main._snap(dir + "/f1_defeat_the_stoker.png")
	_line(F.floor_step() == "stoker" and _top() == "Defeat the STOKER. / " and _left() == ["THE FURNACE: Defeat the Stoker."], "come near him: at the top '%s'; on the left %s" % [_top(), _left()])

	# --- the Stoker fallen: GRAB THE CRANK GEAR, its name over it where it lies
	h.life = h.max_life
	keeper.hurt(1e9)
	await main._wait(Stoker.DIES_LONG + 0.3)
	var g = _gear()
	if g != null:
		h.world = main._spot_near(g.at, 2.4, h.world)
	h.life = h.max_life
	await main._wait(0.2)
	await main._snap(dir + "/f2_grab_the_crank_gear.png")
	var tag = F._tag
	_line(F.floor_step() == "grab" and _top() == "Grab the CRANK GEAR. / " and _left() == ["THE FURNACE: Grab the crank gear."] and tag != null and tag.visible and tag.text == "Crank gear",
		"he falls, his gear lying: at the top '%s'; on the left %s; over the gear '%s' (shown %s)" % [_top(), _left(), tag.text if tag != null else "-", tag.visible if tag != null else false])

	# --- the gear taken: USE THE CRANK
	if g != null:
		h.world = g.at
	await main._wait(0.5)
	await main._snap(dir + "/f3_use_the_crank.png")
	_line(F.step == "gear" and F.floor_step() == "crank" and _top() == "Use the CRANK to shut down the furnace. / " and _left() == ["THE FURNACE: Use the crank to shut down the furnace."],
		"the gear taken: at the top '%s'; on the left %s" % [_top(), _left()])

	# --- the crank turned, the fire out: THE WAY CLEAR, not "Return to the ARMOURER"
	var c := Vector2(F._crank["x"], F._crank["y"])
	h.world = main._free_near(c + Vector2(0.9, 0.4))
	h.life = h.max_life
	await main._wait(3.2)
	# (the place made solid: its fire dies in a wave, and nothing is said before the last of it is out)
	if main.prison_anew != null:
		_line(F.step == "out" and not F.gone and F.floor_step() == "crank", "the wave of the dying fire not yet through: at the top '%s'" % _top())
		await main._wait(2.6)
	await main._snap(dir + "/f4_the_way_is_clear.png")
	_line(F.step == "out" and F.gone and F.floor_step() == "open" and _top() == "The way is clear. / Go on into the hall." and _left() == ["THE FURNACE: The way is clear. Go on into the hall."] and loot.furnace == "out",
		"the crank turned, the fire gone: at the top '%s'; on the left %s; the quest '%s'" % [_top(), _left(), loot.furnace])
	# (the line at the top gone after its while; the armourer's "Return to" not put up while the hall's boss lives)
	await main._wait(F.SHOW + 0.5)
	_line(_top() == "" and _left() == ["THE FURNACE: The way is clear. Go on into the hall."], "after its while: at the top '%s'; on the left %s" % [_top(), _left()])
	print("FURNACESTEPS: %d of %d steps as they should be%s" % [n - bad.size(), n, "" if bad.is_empty() else "; not: " + str(bad)])
