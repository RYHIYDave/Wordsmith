## PICTURES OF THE SIX WORDS AT WORK (hero_words.gd, fx_hero_words.gd): `--only=herowords --part=pics --who=assassin --shots=<dir>`, each word by its own hero (Unholy by the Warrior: the Demon stands over his own pool), in front and behind:
## a dozen pictures of the moment each, <dir>/<word>_<side>_<nn>.png, to choose from.
extends "res://scripts/check_hero_words.gd"

const BY := {"assassin": "lurking", "gladiator": "defiant", "spellslinger": "dueling", "cannoneer": "ruthless", "cleric": "vengeful", "warrior": "unholy"}


func _packs(c: String, _f: int, _sd: int, _name: String) -> void:
	var w: String = BY[c]
	_kind = ""
	await super(c, _f, _sd, _name)
	_done_one = true
	for n in M.get_children():
		if n is CanvasLayer:
			n.visible = false
	h.unhurt = true
	for side in ["front", "behind"]:
		await _scene("one" if w == "dueling" and side == "front" else "crowd")
		# (they stand a little off, that he and they are both seen)
		for i in foes_.size():
			var u: Vector2 = (at_[i] - _from).normalized()
			at_[i] = M._free_near(_from + u * (2.0 + 0.5 * (i % 3)))
			if w != "vengeful":
				foes_[i].speed = 0.0
				foes_[i].state = "recover"
				foes_[i]._t = 1e9
		_lay(0, side, [w])
		_words_more(w, side)
		await _run_(2.3 if w == "lurking" else 0.8)
		var X = h.hw
		if w == "lurking" and side == "front":
			await _snap_("%s_%s_wait" % [w, side])
			X.wait[0] = 6.0
		# (a third of a life lost: what an ordinary half minute of a fight takes)
		X.owed = [h.max_life * 0.33, h.max_life * 0.33, h.max_life * 0.33]
		if w == "ruthless":
			for m in foes_:
				m.chill_by(0.3)
				m.chill_t = 9.0
		if w == "vengeful" and side == "behind":
			for n in 10:
				h.hurt_by(20.0, "phys", [], {}, foes_[n % foes_.size()], foes_[n % foes_.size()].world)
				await _run_(0.1)
				await _snap_("%s_%s_%02d" % [w, side, n])
			continue
		await _snap_("%s_%s_before" % [w, side])
		h._turn((at_[0] - _from).normalized())
		var n := 0
		for k in 42:
			h.auto_attack = k < 24
			await _tick()
			if k % 2 == 0:
				await _snap_("%s_%s_%02d" % [w, side, n])
				n += 1


func _words_more(_w: String, _side: String) -> void:
	pass


func _snap_(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])
