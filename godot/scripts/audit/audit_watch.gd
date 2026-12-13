## AUDIT ONLY: audit_run.gd with a watcher printing the game's state every 3 s of wall time (`--only=audit_watch`): where he is,
## whether the tree is paused, the gear screen up, alive, what the hud says, the monsters alive. Lines WATCH.
extends "res://scripts/audit/audit_run.gd"


class Watch extends Node:
	var M
	var h
	var last := 0
	var n := 0
	func _ready() -> void:
		process_mode = Node.PROCESS_MODE_ALWAYS
	func _process(_d: float) -> void:
		var now := Time.get_ticks_msec()
		if now - last < 3000:
			return
		last = now
		n += 1
		var alive := 0
		if M._monsters != null:
			alive = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()
		print("WATCH %d: place %s, paused %s, gear screen %s (tab %s), hero alive %s at %s, life %.0f/%.0f, scene_pace %s, auto_dir %s, attack %s, monsters %d, open panel '%s', title %s, frames %d" % [n, M.place, M.get_tree().paused,
			M._inv.visible if M._inv != null else "-", str(M._inv.get("tab")) if M._inv != null else "-", h.alive, h.world, h.life, h.max_life, h.scene_pace, h.auto_dir, h.auto_attack, alive,
			M._mini.open if M._mini != null else "-", M._title != null, Engine.get_process_frames()])
		if n % 10 == 1:
			M._snap(M._arg("shots") + "/watch_%03d.png" % n)


func run(main, hero, d: String) -> void:
	var w := Watch.new()
	w.M = main
	w.h = hero
	main.add_child(w)
	await super.run(main, hero, d)
