## THE CLERIC WHOLE (`--only=firstfilm --of=cleric --heroesfirst=cleric --plan=three`; tools/first/cleric_film.sh): first her moves alone, close to, on a calm floor, from three sides; then a crowd; then a
## large one. Who has fallen is soon gone (the film's own doing).  `--act=check`: no film: each move tried once: TRIED <move>: which lists she was shown in, who was struck, whether anybody was moved.
extends "res://scripts/first/film_assassin.gd"


## The ward held toward `way` for `secs`, `hits` blows caught in it, and let go.
func _ward(way: Vector2, secs: float, hits: int, after: float, goes := Vector2.ZERO) -> void:
	h.mana = h.max_mana
	h.kit.cd[1] = 0.0
	h.kit.charges[1] = h.kit.max_charges[1]
	h._turn(way)
	h.kit.hold_auto = true
	h.kit._begin_channel(1, h.world + way * 2.0)
	var did := [0]
	await _play(secs, func(t: float) -> void:
		_clear()
		h._turn(way)
		h.touch_aim = {1: h.world + way * 2.0}
		if did[0] < hits and t > 0.45 + did[0] * (secs - 0.6) / maxf(1.0, hits):
			did[0] += 1
			h.kit.catches(h.world + way * 1.4, h.max_life * 0.3 / hits)
		h.auto_dir = _on_screen(goes) if goes != Vector2.ZERO and t > 0.35 else Vector2.ZERO)
	h.auto_dir = Vector2.ZERO
	h.kit.hold_auto = false
	await _go(after)
	h.touch_aim = {}


## `n` of them in her way, a march off, none between her and the eye.
func _mine(kind: String, n: int, way: Vector2, life: float) -> Array:
	var up := _w(0, -1)
	var o := []
	for q in [way * 2.55 + up * 0.15, way * 2.9 + up * 1.05, way * 3.6 + up * 0.3].slice(0, n):
		o.append(_comes(kind, h.world + q, life, 0.0))
	return o


func _three(small: Array, large: String, room_: Vector2, _taps: int, black: ColorRect, f0: int) -> void:
	room = room_
	near = float(M._arg("near")) if M._arg("near") != "" else 3.0
	_begin()
	h.world = M._free_near(room)
	h._place()
	h.kit._habit = {"t": h.kit._anim_t, "wait": 1e9, "n": ""}
	if M._arg("act") == "check":
		black.visible = false
		# (nothing of it is looked at: it is not drawn, and is over sooner; it wants --fixed-fps)
		RenderingServer.render_loop_enabled = false
		await _tries(small[0])
		M.get_tree().quit()
		return
	if M._arg("act") == "settle":
		black.visible = false
		RenderingServer.render_loop_enabled = false
		await _gives_way()
		M.get_tree().quit()
		return
	var said := func(what: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, what])
	var s: String = small[0]
	var right := _w(1, 0.1)
	var left := _w(-1, 0.02)
	var away := _w(1, -0.5)
	h._turn(left)
	await M._wait(0.15)
	var heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return (Engine.get_process_frames() - f0) / 30.0)
	black.visible = false
	said.call("cleric")
	if M._arg("act") == "short":
		await _short(s, said)
		said.call("end")
		heard.write(dir + "/sounds.json")
		black.visible = true
		await M._wait(0.2)
		M.get_tree().quit()
		return
	# HER MOVES ALONE
	await _go(0.35, left)
	_mine(s, 2, left, 9.0)
	said.call("three")
	await _stabs(3, left, 0.55)
	_kill()
	await _go(0.5, right)
	_mine(s, 3, right, 9.0)
	said.call("three right")
	await _stabs(3, right, 0.5)
	_kill()
	# (the ward toward the eye, once to the left and once to the right; who strikes at it stands a little off: the cracks are to be seen, and the floor lies open before the pieces)
	var fore := _w(-1, 0.75)
	await _go(0.35, _w(1, -0.3))
	_comes(s, h.world + fore * 3.3 + _w(1, 0) * 1.1, 9.0, 0.0)
	said.call("ward")
	await _ward(fore, 1.75, 4, 1.0)
	_kill()
	fore = _w(1, 0.75)
	_comes(s, h.world + fore * 3.3 - _w(1, 0) * 1.1, 9.0, 0.0)
	said.call("ward right")
	await _ward(fore, 1.35, 3, 0.9)
	_kill()
	await _go(0.45, away)
	for i in 3:
		_put(s, _w(0.75, 1).rotated((i - 1) * 0.35), 4.2 + 0.4 * (i % 2), 0.0, 9.0)
	said.call("judgement")
	await _storms(_w(0.75, 1), 2.1, 1.2, _w(0.75, 1))
	_kill()
	# THE CROWD
	await _cut(room)
	said.call("crowd")
	_crowd(s, 14, 2.6, 6.0, 3.0, 2.2)
	await _hunts(4.6)
	said.call("ward in the crowd")
	await _ward(_at_them(), 1.1, 5, 0.6, _at_them())
	_crowd(s, 9, 3.4, 6.0, 2.2, 2.2)
	said.call("judgement in the crowd")
	await _storms(_at_them(), 2.4, 1.0, _at_them())
	await _hunts(2.2)
	_kill()
	# A LARGE ONE
	await _cut(room)
	said.call("large")
	var big_ = _put(large, _w(1, -0.1), 3.4, 0.0, 12.0, 1.2)
	_crowd(s, 3, 3.5, 5.0, 1.0, 2.0)
	await _hunts(3.6)
	await _ward(_to(big_, left), 0.9, 3, 0.6)
	if is_instance_valid(big_) and not big_.dead:
		big_.life = minf(big_.life, h.avg_hit(0, 1.0) * 1.2)
		await _storms(_to(big_, left), 1.3, 1.3)
	await _go(0.5, left)
	await _go(1.2)
	said.call("end")
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()


func _to(m, or_: Vector2) -> Vector2:
	return (m.world - h.world).normalized() if is_instance_valid(m) and m.world.distance_to(h.world) > 0.1 else or_


## The way to where most of them are.
func _at_them() -> Vector2:
	var sum := Vector2.ZERO
	for m in _up():
		sum += (m.world - h.world).normalized() / maxf(1.0, _far(m))
	return sum.normalized() if sum.length() > 0.05 else h.face


func _kill() -> void:
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			m.damage(m.life + 1.0, "", false, true, [], false, false, 0)


## TWENTY SECONDS FOR HER CHAIN (`--act=short`): three taps and home, a run and a stop, Judgement, a small crowd.
func _short(s: String, said: Callable) -> void:
	var right := _w(1, 0.45)
	var left := _w(-1, 0.45)
	await _go(0.3, right)
	_mine(s, 2, right, 9.0)
	said.call("three")
	await _stabs(3, right, 1.5)
	_kill()
	said.call("a run and a stop")
	await _go(0.8, left)
	await _go(1.3)
	for i in 3:
		_put(s, left.rotated((i - 1) * 0.4), 4.0 + 0.4 * (i % 2), 0.0, 9.0)
	said.call("judgement")
	await _storms(left, 2.0, 1.9)
	_kill()
	said.call("crowd")
	_crowd(s, 8, 2.6, 4.6, 1.6, 2.0)
	await _hunts(4.4)
	_kill()
	await _go(1.6)


## HER IRON SWINGING OUT AS SHE STANDS GIVES WAY AT ONCE (`--act=settle`): she runs, stops, and a fifth of a second later taps, holds, rolls, goes on: GIVES <what>: after how many pictures she is in it. And what she
## is shown in, run, stop and left alone, and home from a blow.
func _gives_way() -> void:
	var way := _w(1, 0.4)
	var name_ := func() -> String: return str(h.first.now.get("name", "")) if h.first != null else ""
	var bad := 0
	for what in ["a tap", "a hold", "a roll", "a step", "Judgement", "nothing", "home from a tap", "out of a tap into a run"]:
		await _cut(room)
		h.kit.attack = {}
		h.kit._rest = 9.0
		h.kit.blow = -1
		h.mana = h.max_mana
		var seen := []
		var note := func(_t: float) -> void:
			var n: String = name_.call()
			if seen.is_empty() or seen[-1][0] != n:
				seen.append([n, int(h.first.now.get("i", 0)), int(h.first.now.get("i", 0)), 0])
			seen[-1][2] = int(h.first.now.get("i", 0))
			seen[-1][3] += 1
		if what == "home from a tap":
			h.touch_aim = {0: h.world + way * 1.6}
			h.auto_attack = true
			await _play(0.15, note)
			h.auto_attack = false
			h.touch_aim = {}
		else:
			h.auto_dir = _on_screen(way)
			await _play(0.5)
			h.auto_dir = Vector2.ZERO
		if what == "out of a tap into a run":
			# (the run begun in the blow, then the stop)
			h.auto_dir = Vector2.ZERO
			await _play(0.3)
			h.touch_aim = {0: h.world + way * 1.6}
			h.auto_attack = true
			await _play(0.15)
			h.auto_attack = false
			h.touch_aim = {}
			h.auto_dir = _on_screen(way)
			await _play(1.6, note)
			h.auto_dir = Vector2.ZERO
		if what in ["nothing", "home from a tap", "out of a tap into a run"]:
			await _play(4.0, note)
			print("SHOWN %s: %s" % [what, ", ".join(seen.map(func(q): return "%s %d-%d (%d)" % q))])
			bad += 0 if seen.any(func(q): return q[0] == "settle" and q[2] >= 34) and seen[-1][0] == "stand" else 1
			continue
		await _play(0.2)
		var was: String = name_.call()
		var got := [-1]
		var f := [0]
		await _play(0.6, func(t: float) -> void:
			if t < 0.05:
				match what:
					"a tap":
						h.touch_aim = {0: h.world + way * 1.6}
						h.auto_attack = true
					"a hold":
						h.kit.cd[1] = 0.0
						h.kit.charges[1] = h.kit.max_charges[1]
						h.kit.hold_auto = true
						h.touch_aim = {1: h.world + way * 2.0}
						if h.kit.channel.is_empty():
							h.kit._begin_channel(1, h.world + way * 2.0)
					"a roll":
						if f[0] == 0:
							h.auto_roll = h.world + way * 3.0
					"a step":
						h.auto_dir = _on_screen(way)
					"Judgement":
						if f[0] == 0:
							h.kit.cd[2] = 0.0
							h.kit.charges[2] = 1
							h.aim_hold.start(way, "test", 7.0)
			if got[0] < 0 and not name_.call() in ["settle", "stand"]:
				got[0] = f[0]
				seen.append(name_.call())
			f[0] += 1)
		h.auto_attack = false
		h.auto_dir = Vector2.ZERO
		h.kit.hold_auto = false
		h.touch_aim = {}
		if h.aim_hold.held:
			h.aim_hold.let_go()
		await _go(2.0)
		var ok: bool = was == "settle" and got[0] >= 0 and got[0] <= 2
		bad += 0 if ok else 1
		print("GIVES %s: she was in %s; after %d pictures in %s%s" % [what, was, got[0], ", ".join(seen), "" if ok else "   WRONG"])
	print("CHECK settle: %d wrong" % bad)


# --- what each move does ---

func _tries(s: String) -> void:
	var way := _w(1, 0.4)
	for what in ["air", "one", "two", "three", "march", "ward", "judgement", "roll", "fall"]:
		for m in foes_:
			if is_instance_valid(m):
				m.queue_free()
		foes_.clear()
		h.world = M._free_near(room)
		h._place()
		h.kit.attack = {}
		h.kit._rest = 9.0
		h.kit.blow = -1
		h._turn(way)
		await _go(0.9)
		var at := {"ahead 2.3": way * 2.3, "ahead 1.5": way * 1.5, "behind 1.9": way * -1.9, "side 2.4": way.orthogonal() * 2.4, "ahead 3.6": way * 3.6}
		var them := {}
		if not what in ["roll", "fall", "air"]:
			for k in at:
				them[k] = _comes(s, h.world + at[k], 400.0, 0.0)
		await _go(0.2)
		var from: Dictionary = {}
		for k in them:
			from[k] = [them[k].life, them[k].world]
		var h0: Vector2 = h.world
		var lists_ := {}
		var jumps := [0]
		var watch := func(_t: float) -> void:
			for k in them:
				them[k].speed = 0.0
			if h.first != null and not h.first.now.is_empty():
				lists_[h.first.now["name"]] = int(lists_.get(h.first.now["name"], 0)) + 1
		match what:
			"one", "two", "three":
				h.kit.blow = {"one": -1, "two": 0, "three": 1}[what]
				h.kit._rest = 0.0
				h.touch_aim = {0: h.world + way * 1.6}
				h.auto_attack = true
				await _play(1.3, watch)
			# (three taps at nobody: she does not walk off)
			"air":
				_mark = h.kit.swing_t
				_blows = 0
				await _play_till(6.0, func(t: float) -> bool:
					watch.call(t)
					_count()
					h.touch_aim = {0: h.world + way * 1.6}
					h.auto_attack = _blows < 3
					return _blows >= 3 and h.kit.attack.is_empty() and h.kit.swing_step.is_empty())
			"march":
				await _play(1.6, func(t: float) -> void:
					watch.call(t)
					h.touch_aim = {0: h.world + way * 1.6}
					h.auto_dir = _on_screen(way)
					h.auto_attack = t < 0.9)
			"ward":
				await _ward(way, 1.0, 3, 0.7)
			"judgement":
				var dust := [0.0, 0.0]
				var see := func() -> void:
					dust[0] = maxf(dust[0], float(h._kick))
					dust[1] = maxf(dust[1], float(M.look.anew._thrown) if M.look.anew.get("_thrown") is float else 0.0)
				M.get_tree().process_frame.connect(see)
				_dusty = true
				await _storms(way, 2.6, 1.2)
				M.get_tree().process_frame.disconnect(see)
				print("TRIED dust: the hardest kick %.1f, dust thrown up %.1f s" % dust)
				# (and the floor's own great blow still does it)
				await _go(0.5)
				h.kick(6.5)
				await _go(0.2)
				print("TRIED dust: another great blow, dust thrown up %.1f s" % M.look.anew._thrown)
				_dusty = false
			"roll":
				h.auto_roll = h.world + way * 3.0
				await _play(0.9, watch)
			"fall":
				h.life = 1.0
				h._hurt_by(h.world + way, 99999.0) if h.has_method("_hurt_by") and h._hurt_by.get_argument_count() == 2 else null
				await _play(0.3, watch)
		h.auto_dir = Vector2.ZERO
		h.touch_aim = {}
		var struck := ""
		for k in them:
			var m = them[k]
			struck += " %s: %.0f%%%s" % [k, (float(from[k][0]) - m.life) / h.avg_hit(0, 1.0) * 100.0, "" if m.world.distance_to(from[k][1]) < 0.05 else " MOVED %.2f" % m.world.distance_to(from[k][1])]
		print("TRIED %s: lists %s; she went %.2f;%s" % [what, lists_, h.world.distance_to(h0), struck])
	print("HELD %.1f MB" % h.first.file.held())
	# (the head of the flail she carries, and no other)
	var was = h.uniques.loot.gear.get("mainhand")
	for q in [["Iron Flail", 0], ["Steel Flail", 0], ["War Flail", 1], ["Steel Flail", 3]]:
		h.uniques.loot.gear["mainhand"] = {"base": q[0], "rarity": q[1]}
		if h.alive:
			h.first.as_worn()
		print("TRIED head %s, rarity %d: %s" % [q[0], q[1], h.first.file.d["sheets"][0]])
	h.uniques.loot.gear["mainhand"] = was


func _cut(at: Vector2) -> void:
	for m in foes_:
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	h.glide = Vector2.ZERO
	h.world = M._free_near(at)
	h._place()


## (the quarry throws up its dust after every very hard blow, a brown shade over its whole floor for some seconds, quarry_anew.gd: not in the film, nothing lies over the picture)
var _dusty := false
func _clear() -> void:
	super()
	var place = M.look.anew if M.get("look") != null else null
	if not _dusty and place != null and place.get("_thrown") is float:
		place._thrown = 0.0
		place.gloom = 0.0
