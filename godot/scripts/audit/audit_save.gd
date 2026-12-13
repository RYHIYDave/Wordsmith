## AUDIT ONLY: the saved game, in stages, one run of the app each (WS_SAVE_STAGE), its XDG_DATA_HOME kept between them.
##   write    check_save.gd's hero (level 12, gear, stash, Lexicon...) written in town; then he goes down to floor 3, 10 of its
##            monsters killed, and the game saves itself as it does every 5 s (save_now); what the floor was is printed.
##   read     the app opened again: where he is, and the floor 3 he goes back down to: the same laying? the 10 still dead?
##   cost     the cost of a save: Save.write timed 30 times with the stash empty and full, the file's size.
##   cut      (run after the file is cut short by the runner) what the game makes of it; then 7 s in town and the file again.
##   hardcore a Hardcore hero falls: what is left in the file.
## Lines: SAVEAUDIT ...
extends RefCounted

const Save := preload("res://scripts/save.gd")
var M
var h


func _p(s: String) -> void:
	print("SAVEAUDIT " + s)


func _alive() -> int:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()


func _file() -> String:
	return FileAccess.get_file_as_string(Save.PATH) if FileAccess.file_exists(Save.PATH) else ""


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	var st := OS.get_environment("WS_SAVE_STAGE")
	await M._wait(1.0)
	_p("stage %s: start in %s, level %d, gold %d, stash used %d, lexicon %s, known %d, deaths %d, saving %s" % [st, M.place, M.loot.level, M.loot.gold, M.loot.stash.filter(func(x): return x != null).size(), M.loot.lexicon, M.loot.known.size(), M.deaths, M.saving])
	if st == "write":
		var CS = preload("res://scripts/check_save.gd").new()
		await CS.write(M, h, dir)
		await M.go_to("floor3", "down")
		await M._wait(2.0)
		var all := _alive()
		var killed := 0
		var ids: Array = []
		for m in M._monsters.list:
			if killed < 10 and is_instance_valid(m) and not m.dead and not m.boss:
				ids.append(m.world)
				m.damage(m.life * 10.0 + 1e6)
				killed += 1
		await M._wait(6.0)
		_p("floor 3 laying %s, visit seed %d, %d monsters, %d killed, %d alive; save_now -> %s" % [M.files_of("floor3"), M.visit_seed, all, killed, _alive(), M.save_now()])
		var f := Save.read()
		_p("the file: place in run.visit %s; run keys %d; bytes %d" % [f.get("run", {}).get("visit"), (f.get("run", {}) as Dictionary).size(), _file().length()])
		var fa := FileAccess.open("user://audit_killed.txt", FileAccess.WRITE)
		fa.store_string(var_to_str(ids))
		fa.close()
	elif st == "read":
		_p("back in %s at %s (start %s)" % [M.place, h.world, M.map.start if M.map != null else "-"])
		await M.go_to("floor3", "down")
		await M._wait(2.0)
		var ids = str_to_var(FileAccess.get_file_as_string("user://audit_killed.txt")) if FileAccess.file_exists("user://audit_killed.txt") else []
		var back := 0
		for w in ids:
			for m in M._monsters.list:
				if is_instance_valid(m) and not m.dead and m.world.distance_to(w) < 0.05:
					back += 1
		_p("floor 3 again: laying %s, visit seed %d, %d alive; of the 10 killed before the app closed, %d stand where they stood" % [M.files_of("floor3"), M.visit_seed, _alive(), back])
	elif st == "cost":
		await M.go_to("town", "gate")
		await M._wait(1.0)
		for full in [false, true]:
			if full:
				var pool: Array = M.loot._pools["4"]
				for i in M.loot.stash.size():
					M.loot.stash[i] = pool[i % pool.size()].duplicate(true)
				for i in range(20):
					M.loot.bag.append(pool[i % pool.size()].duplicate(true))
			var ts: Array = []
			for i in 30:
				var t0 := Time.get_ticks_usec()
				Save.write(M)
				ts.append((Time.get_ticks_usec() - t0) / 1000.0)
			ts.sort()
			_p("Save.write, stash %s (%d slots): median %.2f ms, max %.2f ms, %d bytes" % ["full" if full else "empty", M.loot.stash.size(), ts[15], ts[29], _file().length()])
	elif st == "cut":
		_p("cut file: read back %s" % ("NOTHING (a new game)" if Save.read().is_empty() else "something"))
		await M._wait(7.0)
		var f := Save.read()
		_p("after 7 s in %s the file is %d bytes: run %s, lexicon %s, stash used %d" % [M.place, _file().length(), "level %s" % f.get("run", {}).get("level") if f.get("run") is Dictionary else "none", f.get("meta", {}).get("lexicon"), (f.get("meta", {}).get("stash", []) as Array).filter(func(x): return x != null).size() if f.get("meta") is Dictionary else -1])
	elif st == "hardcore":
		M.hero_mode = "hardcore"
		M.save_now()
		var before := Save.read()
		_p("hardcore written: run %s" % (before.get("run") is Dictionary))
		await M.go_to("floor2", "down")
		await M._wait(2.0)
		h.unhurt = false
		h.hurt(h.max_life * 100.0) if h.has_method("hurt") else null
		await M._wait(8.0)
		var f := Save.read()
		_p("hardcore fallen: hero alive %s; file run %s, meta lexicon %s, stash used %d, deaths %s" % [h.alive, f.get("run"), f.get("meta", {}).get("lexicon"), (f.get("meta", {}).get("stash", []) as Array).filter(func(x): return x != null).size(), f.get("meta", {}).get("deaths")])
	_p("done")
