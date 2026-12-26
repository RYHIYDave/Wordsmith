## EVERY BOSS OF THE TESTERS' LIST, ONE AFTER ANOTHER, each with another hero (boss_door.gd; `--only=doorwalk --shots=<dir>`, `--kinds=censor,moth`): his fight begun as a press on the
## list begins it; he wakes, some seconds of it, his end. A line a boss, DOORWALK; what is asked for and not there says so by itself (tools/old_farm.py).
extends RefCounted

const Door := preload("res://scripts/boss_door.gd")
static var kinds: Array = []
static var i := -1
static var bad := 0


func run(M, h, dir: String) -> void:
	if i < 0:
		kinds = Array(M._arg("kinds").split(",")) if M._arg("kinds") != "" else Door.all().map(func(b): return b[0])
	else:
		var f = M.boss_fight
		var b = f.targets[0] if f != null and not f.targets.is_empty() else null
		h.unhurt = true
		if M._touch != null:
			M._touch.set_process(false)
		var t := 0.0
		var up := -1.0
		while b != null and is_instance_valid(b) and not b.dead and t < 90.0 and f._end == "":
			await M.get_tree().process_frame
			t += 1.0 / 30.0
			if M.get_tree().paused:
				M.get_tree().paused = false
			if up < 0.0 and str(b.state) != "sleep" and not b.waits and h.held <= 0.0:
				up = t
			var g: Vector2 = b.world - h.world
			if g.length() > 0.01:
				h._turn(g.normalized())
			h.auto_dir = Vector2((g.x - g.y) * 32.0, (g.x + g.y) * 16.0).normalized() if g.length() > 2.0 else Vector2.ZERO
			h.auto_attack = up > 0.0
			if up > 0.0 and t - up > 12.0:
				for m in f.targets:
					if is_instance_valid(m):
						m.life = minf(m.life, m.max_life * 0.01)
		var fell: bool = f != null and f._end == "won" or b != null and (not is_instance_valid(b) or b.dead)
		h.auto_dir = Vector2.ZERO
		h.auto_attack = false
		bad += int(b == null or up < 0.0 or not fell)
		print("DOORWALK %s %s with the %s in %s: awake after %.0f s, fallen %s" % ["OK" if b != null and up >= 0.0 and fell else "WRONG", kinds[i], h.cls, M.place, up, fell])
		for q in 60:
			await M.get_tree().process_frame
	i += 1
	if i >= kinds.size():
		print("DOORWALK DONE: %d bosses, %d WRONG" % [kinds.size(), bad])
		M.get_tree().quit()
		return
	var who: Array = Door.heroes()
	M.door_fight(str(kinds[i]), str(who[i % who.size()]))
	await M.get_tree().create_timer(30.0).timeout
