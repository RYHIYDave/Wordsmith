## THE MONSTERS PAINTED AS HE PICKED THEM, LOOKED AT IN THE GAME (--only=picked --kind=champion --floor=1..20 --placesanew=all [--at=x,y] [--name=<tag>]
## --shots=<dir> --phone=1266x585 --touch=1): on their own floor, at the phone's size, the hero beside them; October's first (<tag>_today.png), then the
## new (<tag>_new.png). `--film=1` with --write-movie: he does what he does, among his pack (tools/picked_film.sh cuts it). Four stand, one to each side; one is at the top of his wind-up; one strikes. Each is held still in its picture.
extends "res://scripts/check_all_places.gd"

const Dead2 := preload("res://scripts/act1/dead2.gd")
## What of each is shown: its list, the seconds into it, and the way it faces.
const SHOWN := {
	"champion": [["idle", 0.0, Vector2(1, 0)], ["idle", 0.0, Vector2(0, -1)], ["idle", 0.0, Vector2(0, 1)], ["idle", 0.0, Vector2(-1, 0)], ["attack", 0.6, Vector2(1, 0)], ["attack", 0.8, Vector2(1, 0)], ["attack", 0.8, Vector2(0, 1)]],
	"golem": [["idle", 0.0, Vector2(1, 0)], ["idle", 0.8, Vector2(0, -1)], ["walk", 0.2, Vector2(0, 1)], ["attack", 0.5, Vector2(1, 0)], ["attack", 0.6, Vector2(1, 0)]],
	"firepot": [["idle", 0.3, Vector2(1, 0)], ["idle", 0.3, Vector2(0, -1)], ["walk", 0.25, Vector2(0, 1)], ["idle", 1.1, Vector2(-1, 0)], ["attack", 0.9, Vector2(1, 0)], ["attack", 1.0, Vector2(0, 1)]],
	"orderly": [["idle", 0.0, Vector2(1, 0)], ["idle", 0.0, Vector2(0, -1)], ["walk", 0.25, Vector2(0, 1)], ["idle", 0.8, Vector2(-1, 0)], ["attack", 0.7, Vector2(1, 0)], ["attack", 0.867, Vector2(0, 1)]],
	"bookwarden": [["idle", 0.0, Vector2(1, 0)], ["idle", 0.0, Vector2(0, -1)], ["walk", 0.25, Vector2(0, 1)], ["idle", 0.8, Vector2(-1, 0)], ["attack", 0.5, Vector2(1, 0)], ["attack", 0.867, Vector2(0, 1)]],
	"xbow": [["idle", 0.0, Vector2(1, 0)], ["idle", 0.0, Vector2(0, -1)], ["walk", 0.15, Vector2(0, 1)], ["idle", 0.8, Vector2(-1, 0)], ["attack", 1.1, Vector2(1, 0)], ["attack", 1.1, Vector2(0, 1)]],
	"minifm": [["idle", 0.3, Vector2(1, 0)], ["idle", 1.6, Vector2(0, -1)], ["walk", 0.25, Vector2(0, 1)], ["raise", 1.1, Vector2(1, 0)], ["attack", 0.6, Vector2(1, 0)], ["attack", 0.9, Vector2(0, 1)]],
}
## The switch each kind's new pictures stand behind, where it is not the prison's dead's.
const SWITCH := {"xbow": ["res://scripts/palace_guards.gd", "PALACE_GUARDS_ANEW"], "bookwarden": ["res://scripts/city_two.gd", "CITY_TWO_ANEW"], "orderly": ["res://scripts/city_two.gd", "CITY_TWO_ANEW"], "firepot": ["res://scripts/small_trolls.gd", "SMALL_TROLLS_ANEW"], "minifm": ["res://scripts/fleshmancer_anew.gd", "FLESH_ANEW"]}
## Where they stand about him, one of them much bigger than another.
const AT_OF := {"golem": [Vector2(-2.6, 1.2), Vector2(-0.4, -3.2), Vector2(-0.6, 3.9), Vector2(3.6, 1.2), Vector2(3.9, -2.6)]}
const AT := [Vector2(-3.4, 2.4), Vector2(-1.7, 0.7), Vector2(-4.6, 0.2), Vector2(-2.9, -1.5), Vector2(3.4, 3.0), Vector2(3.1, -1.1), Vector2(-0.4, 3.9)]


func _switch(kind: String, on: bool) -> void:
	if SWITCH.has(kind):
		load(SWITCH[kind][0]).set(SWITCH[kind][1], on)
	else:
		Dead2.DEAD_ANEW = on


func _show_it(f: int, at: Vector2, _tag: String) -> void:
	var kind: String = _m._arg("kind")
	var name: String = _m._arg("name") if _m._arg("name") != "" else "picked_%s_%d" % [kind, f]
	_h.world = _m._free_near(at)
	_h.face = Vector2(1, 0)
	_h._place()
	var C = load("res://scripts/check_dead2.gd").new()
	C.M = _m
	C.h = _h
	for fl in ["floor1v4", "floor3v4", "floor4v4", "floor1", "floor1v2", "floor3", "floor4v3", "floor6v3", "floor14", "floor15", "floor19"]:
		# (the old floors are not in every copy)
		var said = JSON.parse_string(FileAccess.get_file_as_string("res://assets/%s/monsters.json" % fl)) if FileAccess.file_exists("res://assets/%s/monsters.json" % fl) else null
		if said is Dictionary:
			C._d1.merge(said["defs"])
	if _m._arg("hurl") != "":
		var H = load("res://scripts/check_golem_hurl.gd").new()
		H.C = C
		H.M = _m
		H.h = _h
		await H.run()
		return
	if _m._arg("film") != "":
		await _film_of(C, kind, f)
		return
	if (kind == "minifm" and f == 5) or kind in ["bookwarden", "xbow"]:
		_h.world = C._wide()
		_h._place()
	for on in [false, true]:
		_switch(kind, on)
		C.clear()
		var all := []
		for i in SHOWN[kind].size():
			var q: Array = SHOWN[kind][i]
			var m = C.one(kind, _h.world + (AT_OF.get(kind, AT) as Array)[i], q[2], "chase", 7000 + i)
			if kind == "minifm":
				# (the floor's own way to his other figure: monsters.gd redrawn)
				var drawn: String = load(SWITCH[kind][0]).figure_of(kind)
				if on:
					_m._monsters._info[drawn] = load(SWITCH[kind][0]).lists_of(drawn)
				m.art = _m._monsters.figure_of(drawn)
			m.held_in = true
			m.set_meta("row_out", true)
			m.art.fetch()
			all.append(m)
		await _m._wait(1.2)
		# (one whose pictures are held a move at a time is given the time to have them)
		for k in (120 if kind == "minifm" else 6):
			for i in all.size():
				all[i].set_process(false)
				all[i].face = SHOWN[kind][i][2]
				all[i]._list = SHOWN[kind][i][0]
				all[i]._anim_t = SHOWN[kind][i][1] + 0.001
				if on and not all[i].dead2.is_empty():
					all[i].dead2["slept"] = false
					all[i].dead2["was"] = 0.0
				all[i]._show()
			await _m.get_tree().process_frame
		await _keep("%s_%s" % [name, "new" if on else "today"])
	print("PICKED DONE %s, floor %d" % [kind, f])


## THE FILM, one floor a run: on the first he and two of his kind stand among their skeletons, march and cleave; on the second he cries out, is struck
## and goes to his knees on his sword. The hero is played by his own controls.
func _film_of(C, kind: String, f: int) -> void:
	if kind == "golem":
		await _golem_film(C, f)
		return
	if kind in ["firepot", "minifm"]:
		await _cult_film(C, kind, f)
		return
	if kind == "orderly":
		await _orderly_film(C, f)
		return
	if kind == "bookwarden":
		await _warden_film(C, f)
		return
	if kind == "xbow":
		await _xbow_film(C, f)
		return
	Dead2.DEAD_ANEW = true
	var F = load("res://scripts/check_dead2_film.gd").new()
	F.C = C
	F.M = _m
	F.h = _h
	F.dir = _dir
	F.home = _h.world
	_h.max_life = 4000.0
	_h.life = 4000.0
	F._fresh()
	# (the place's own words gone first)
	await F._for(9.0)
	F._fresh()
	var all := []
	var first := f == 1
	# (he comes from the left of the picture; two more of his kind and five skeletons behind him)
	var at := [Vector2(-2.7, 1.3), Vector2(-4.6, -0.8), Vector2(-2.6, 4.6), Vector2(-5.2, 1.6), Vector2(-6.2, 0.2), Vector2(-4.9, 3.4), Vector2(-6.4, 2.4), Vector2(-4.4, 5.4)] if first else [Vector2(-2.1, 1.5), Vector2(-4.4, -0.4), Vector2(-1.2, 4.6), Vector2(-3.9, 2.6), Vector2(-3.0, 4.0), Vector2(-4.8, 1.2)]
	for i in at.size():
		var p: Vector2 = _m._free_near(_h.world + at[i]) - _h.world
		var m = F._one(kind if i < 3 else "skeleton", p, 400.0, 200 + i)
		m._move_cd.fill(99.0)
		m.held_in = true
		m.set_meta("row_out", true)
		all.append(m)
	await F._for(1.2)
	F._mark("floor%d" % f)
	var a = all[0]
	if first:
		await F._for(1.0)
		# (he comes first, alone; the two others march in after him, the skeletons behind them)
		var t := 0.0
		while t < 4.6:
			await F._for(1.0 / 30.0)
			t += 1.0 / 30.0
			for i in all.size():
				if all[i].held_in and t > (0.0 if i == 0 else (0.7 if i < 3 else 2.4)):
					all[i].held_in = false
					all[i]._cd = 0.0
			# (he waits for the blow, then is out from under it)
			var near := 99.0
			for m in all:
				if m.state == "windup" and m._anim_t > 0.45:
					near = minf(near, m.world.distance_to(_h.world))
			if near < 2.4:
				F._go(Vector2(1, 0.25))
			else:
				F._stop()
	else:
		a.held_in = false
		a._move_cd.resize(maxi(a._move_cd.size(), a._moves.size()))
		a._move_cd.fill(99.0)
		for i in a._moves.size():
			if str(a._moves[i]["id"]) == "rally":
				a._cd = 0.0
				a._start(i, _h, a.world.distance_to(_h.world))
		await F._for(2.0)
		a._cd = 9.0
		await F._for(1.5, F._fight)
		F._stop()
		a.life = 6.0
		a.hurt(9.0)
		await F._for(2.4)
	F._mark("end")
	F._stop()
	Dead2.DEAD_ANEW = false
	print("PICKED FILM DONE %s, floor %d" % [kind, f])


## THE FILMS OF THE CULT'S TWO, each on a floor of his own. The thrower: two of them trudge in, one whirls his pot and slings it, the hero runs out from under it, the floor burns;
## then the hero goes in at him, and his own pots go off. The mini fleshmancer: he glides in, whips his fire round, calls two dead of his up, and his own fire takes him.
func _cult_film(C, kind: String, f: int) -> void:
	_switch(kind, true)
	var F = load("res://scripts/check_dead2_film.gd").new()
	F.C = C
	F.M = _m
	F.h = _h
	F.dir = _dir
	_h.world = C._wide()
	_h._place()
	F.home = _h.world
	_h.unhurt = false
	_h.max_life = 4000.0
	_h.life = 4000.0
	F._fresh()
	await F._for(9.0)
	F._fresh()
	_bare()
	var fire: bool = kind == "firepot"
	var a = F._one(kind, _m._free_near(_h.world + (Vector2(-5.6, -0.4) if fire else Vector2(-4.4, -0.6))) - _h.world, 60.0, 501)
	var all := [a]
	if fire:
		all.append(F._one(kind, _m._free_near(_h.world + Vector2(0.8, -5.4)) - _h.world, 900.0, 502))
	else:
		var drawn: String = load(SWITCH[kind][0]).figure_of(kind)
		_m._monsters._info[drawn] = load(SWITCH[kind][0]).lists_of(drawn)
		a.art = _m._monsters.figure_of(drawn)
		a.art.fetch()
		# (two of his daggers, fallen before he comes)
		for q in [Vector2(-0.6, -2.7), Vector2(-3.0, 2.2)]:
			var d = F._one("dagger", _m._free_near(_h.world + q) - _h.world, 10.0, 510 + all.size())
			d.xp = 0
			d.set_meta("row_out", true)
			d.hurt(99.0)
	for m in all:
		m.set_meta("row_out", true)
		m.held_in = true
		m._cd = 99.0
	await F._for(2.6)
	F._mark("floor%d" % f)
	for m in all:
		m.held_in = false
	var t := 0.0
	var away := 0.0
	var fell := -1.0
	var did := 0
	while t < 12.0 and (fell < 0.0 or t < fell + 2.4):
		await F._for(1.0 / 30.0)
		t += 1.0 / 30.0
		F._stop()
		if fell >= 0.0:
			# (a few steps off, so that his end is seen)
			if t < fell + 0.5:
				F._go(Vector2(-1.0, 0.35) if fire else Vector2(1.0, 0.45))
			continue
		if a.dead:
			fell = t
			continue
		if fire:
			if did == 0 and t > 1.2:
				did = 1
				a._cd = 0.0
			if did == 1 and t > 2.6:
				did = 2
				all[1]._cd = 0.0
				a._cd = 99.0
			var over := false
			for p in _m._monsters.perils.list:
				if str(p.get("a1", "")) == "firepot:pot" and float(p["t"]) < float(p["hit"]) and Vector2(p["x"], p["y"]).distance_to(_h.world) < 2.0:
					over = true
			if did == 2 and all[1].state == "windup" and all[1]._anim_t > 1.1:
				all[1]._cd = 99.0
				did = 3
			elif did == 3:
				all[1]._cd = 99.0
			if over:
				away = 0.2
			if away > 0.0:
				away -= 1.0 / 30.0
				F._go(Vector2(-0.35, 1.0))
				continue
		else:
			if did < 2 and a.h2.act == null and t > [0.9, 3.6][did]:
				a._cd = 0.0
				a.h2._start(a, did, _h)
				did += 1
				a._cd = 99.0
			# (out of his fire's way as it comes round, a little back)
			if did == 1 and a.h2.act != null and float(a.h2.act["t"]) > 0.35 and float(a.h2.act["t"]) < 1.1:
				F._go(Vector2(1.0, 0.2))
				continue
		if t > (4.7 if fire else 6.4):
			var to: Vector2 = a.world - _h.world
			# (the thrower from the side where nothing burns)
			var by: Vector2 = to + Vector2(-0.15, 1.35) if fire else to
			if fire and by.length() > 0.45 and to.length() > 0.9:
				F._go(preload("res://scripts/iso.gd").to_screen(by.x, by.y).normalized())
			elif to.length() > 1.5:
				F._go(preload("res://scripts/iso.gd").to_screen(to.x, to.y).normalized())
			else:
				a.life = minf(a.life, 4.0)
				_h._turn(to.normalized())
				_h.auto_attack = true
	F._mark("end")
	F._stop()
	_switch(kind, false)
	print("PICKED FILM DONE %s, floor %d, %.1f s, he fell at %.1f" % [kind, f, t, fell])


## THE ORDERLY'S FILM, on his ward: he stands whole and near, trudges in, sends a gurney down its lane at a hero who steps out of it, comes on and brings the mallet down where
## the hero stood; the hero goes in at him and he falls, his mallet from his hand. No buttons, no words of the game's.
func _orderly_film(C, f: int) -> void:
	_switch("orderly", true)
	var F = load("res://scripts/check_dead2_film.gd").new()
	F.C = C
	F.M = _m
	F.h = _h
	F.dir = _dir
	F.no_ring = true
	_h.world = C._wide()
	_h._place()
	F.home = _h.world
	_h.unhurt = false
	_h.max_life = 4000.0
	_h.life = 4000.0
	F._fresh()
	await F._for(9.0)
	F._fresh()
	_bare()
	var a = F._one("orderly", _m._free_near(_h.world + Vector2(-3.7, 0.5)) - _h.world, 90.0, 601)
	a.set_meta("row_out", true)
	a.held_in = true
	a._cd = 99.0
	await F._for(2.6)
	F._mark("floor%d" % f)
	var iso := preload("res://scripts/iso.gd")
	var t := 0.0
	var fell := -1.0
	var did := 0
	var since := 0.0
	while t < 12.0 and (fell < 0.0 or t < fell + 2.6):
		await F._for(1.0 / 30.0)
		t += 1.0 / 30.0
		F._stop()
		_h.auto_attack = false
		if fell >= 0.0:
			# (off up the ward, so that he lies seen)
			if t < fell + 0.6:
				F._go(Vector2(0.75, -0.65))
			continue
		if a.dead:
			fell = t
			continue
		var acting: bool = a.h2.act != null
		since = float(a.h2.act["t"]) if acting else 0.0
		var to: Vector2 = a.world - _h.world
		if did == 0 and t > 0.7:
			# (the gurney first)
			did = 1
			a.held_in = false
			a._cd = 0.0
			a.h2.start_act(a, a.h2.acts(), 1, _h)
			a._cd = 99.0
		elif did == 1:
			# (out of its lane as it is struck)
			if acting and since > 0.8 and since < 1.3:
				var side := Vector2(-to.y, to.x).normalized()
				F._go(iso.to_screen(side.x, side.y).normalized())
			elif not acting and t > 1.5:
				did = 2
		elif did == 2:
			# (he comes on, and brings the mallet down; out from under it at the last moment)
			if acting and int(a.h2.act["i"]) == 0:
				if since > 0.5 and since < 0.95:
					var off := -to.normalized() * 0.7 + Vector2(-to.y, to.x).normalized()
					F._go(iso.to_screen(off.x, off.y).normalized())
				elif since > 1.45:
					did = 4
			elif to.length() > 3.0:
				F._go(iso.to_screen(to.x, to.y).normalized())
		elif did == 4:
			if to.length() > 1.4:
				F._go(iso.to_screen(to.x, to.y).normalized())
			else:
				a.life = minf(a.life, 4.0)
				_h._turn(to.normalized())
				_h.auto_attack = true
	F._mark("end")
	F._stop()
	_switch("orderly", false)
	print("PICKED FILM DONE orderly, floor %d, %.1f s, he fell at %.1f" % [f, t, fell])


## THE BOOKWARDEN'S FILM, on the widest open floor of his hall: he stands whole and near; the marble head goes round over him and comes down where the hero stood; he drags the broken
## marble up and flings it, the hero runs across the stream; then he is struck down, the chain parts, the head rolls away. The screen bare.
func _warden_film(C, f: int) -> void:
	_switch("bookwarden", true)
	var F = load("res://scripts/check_dead2_film.gd").new()
	F.C = C
	F.M = _m
	F.h = _h
	F.dir = _dir
	F.no_ring = true
	# (a little on, clear of what stands about there)
	_h.world = _m._free_near(C._wide() + Vector2(1.7, -1.5))
	_h._place()
	F.home = _h.world
	_h.unhurt = false
	_h.max_life = 4000.0
	_h.life = 4000.0
	F._fresh()
	await F._for(9.0)
	F._fresh()
	_bare()
	var a = F._one("bookwarden", _m._free_near(_h.world + Vector2(-2.3, 0.3)) - _h.world, 200.0, 611)
	a.set_meta("row_out", true)
	a.held_in = true
	a._cd = 99.0
	await F._for(2.6)
	F._mark("floor%d" % f)
	var iso := preload("res://scripts/iso.gd")
	var t := 0.0
	var fell := -1.0
	var did := 0
	while t < 13.0 and (fell < 0.0 or t < fell + 2.7):
		await F._for(1.0 / 30.0)
		t += 1.0 / 30.0
		F._stop()
		# (nothing dropped over what is shown)
		for d in _m.loot._drops:
			if is_instance_valid(d["node"]):
				d["node"].queue_free()
		_m.loot._drops.clear()
		if fell >= 0.0:
			# (off to one side, so that he lies seen)
			if t < fell + 0.6:
				F._go(Vector2(0.75, -0.65))
			continue
		if a.dead:
			fell = t
			continue
		var acting: bool = a.h2.act != null
		var which: int = int(a.h2.act["i"]) if acting else -1
		var since: float = float(a.h2.act["t"]) if acting else 0.0
		var to: Vector2 = a.world - _h.world
		var side := Vector2(-to.y, to.x).normalized()
		if did < 2:
			a.life = a.max_life
		if did == 0 and t > 1.0:
			did = 1
			a.held_in = false
			a.h2.start_act(a, a.h2.acts(), 0, _h)
		elif did == 1:
			if which == 0 and since > 0.45 and since < 1.15:
				var off := -to.normalized() * 0.9 + side * 0.5
				F._go(iso.to_screen(off.x, off.y).normalized())
			elif which == 0 and since > 1.75:
				# (his weapon hauled back: the marble next)
				did = 2
				a.h2._end(a, a.h2.acts()[0], _h)
				a.h2.start_act(a, a.h2.acts(), 1, _h)
		elif did == 2:
			if which == 1 and since > 0.95 and since < 2.1:
				F._go(iso.to_screen(side.x, side.y).normalized())
			elif which != 1 or since > 2.25:
				did = 3
		elif did == 3:
			a._cd = 9.0
			if to.length() > 1.4:
				F._go(iso.to_screen(to.x, to.y).normalized())
			else:
				a.life = minf(a.life, 4.0)
				_h._turn(to.normalized())
				_h.auto_attack = true
	F._mark("end")
	F._stop()
	_switch("bookwarden", false)
	print("PICKED FILM DONE bookwarden, floor %d, %.1f s, he fell at %.1f" % [f, t, fell])


## THE CROSSBOWMAN'S FILM, in the hall's own light, clear of its near wall: he stands whole behind his shield, his bow on his shoulder; two turns of the crank, the red line, the bolt
## down the lane the hero has just left; then the reload, and in the middle of it the hero is at him, and he falls. The screen bare; cut close (picked_film.sh CLOSE).
func _xbow_film(C, f: int) -> void:
	_switch("xbow", true)
	# (no ring round the one aimed at, no sign over the songbird)
	_m._touch.mode = "tap"
	load("res://scripts/act3/quest1620.gd").signs_off = true
	var F = load("res://scripts/check_dead2_film.gd").new()
	F.C = C
	F.M = _m
	F.h = _h
	F.dir = _dir
	F.no_ring = true
	_h.world = _m._free_near(C._wide() + Vector2(5.4, -5.0))
	_h._place()
	F.home = _h.world
	_h.unhurt = false
	_h.max_life = 4000.0
	_h.life = 4000.0
	F._fresh()
	await F._for(9.0)
	F._fresh()
	_bare()
	var a = F._one("xbow", _m._free_near(_h.world + Vector2(-3.8, -0.1)) - _h.world, 200.0, 621)
	a.set_meta("row_out", true)
	a.held_in = true
	a._cd = 99.0
	await F._for(2.6)
	F._mark("floor%d" % f)
	var iso := preload("res://scripts/iso.gd")
	var t := 0.0
	var fell := -1.0
	var did := 0
	while t < 13.0 and (fell < 0.0 or t < fell + 2.7):
		await F._for(1.0 / 30.0)
		t += 1.0 / 30.0
		F._stop()
		for d in _m.loot._drops:
			if is_instance_valid(d["node"]):
				d["node"].queue_free()
		_m.loot._drops.clear()
		if fell >= 0.0:
			if t < fell + 0.45:
				F._go(Vector2(1.0, 0.1))
			continue
		if a.dead:
			fell = t
			continue
		var acting: bool = a.h2.act != null
		var which: int = int(a.h2.act["i"]) if acting else -1
		var since: float = float(a.h2.act["t"]) if acting else 0.0
		a._cd = 99.0
		if did == 0 and t > 1.5:
			did = 1
			a.held_in = false
			a.h2.start_act(a, a.h2.acts(), 0, _h)
		elif did == 1:
			# (out of the lane once the line is held)
			if which == 0 and since > 0.95 and since < 1.4:
				F._go(Vector2(0.5, -1.0))
			elif which == 1 and since > 1.35:
				did = 2
		elif did == 2:
			# (to the right of him on the picture, never before him)
			var to: Vector2 = a.world + Vector2(0.85, -0.85) - _h.world
			if to.length() > 0.3 and a.world.distance_to(_h.world) > 1.3:
				F._go(iso.to_screen(to.x, to.y).normalized())
			elif which != 1 or since > 1.9:
				a.life = minf(a.life, 4.0)
				_h._turn((a.world - _h.world).normalized())
				_h.auto_attack = true
	F._mark("end")
	F._stop()
	_switch("xbow", false)
	print("PICKED FILM DONE xbow, floor %d, %.1f s, he fell at %.1f" % [f, t, fell])


## THE GOLEM'S FILM: floor 4, he comes in out of the light with two of the dead, hauls one up and hurls it at a hero who sees the mark and runs: it bursts beside him;
## then his club. Floor 5, he hurls at one who runs straight on: it hits; the hero comes in under the club and brings him down. No buttons, no words of the game's.
func _golem_film(C, f: int) -> void:
	Dead2.DEAD_ANEW = true
	load("res://scripts/act1/golem_hurl.gd").GOLEM_HURL = true
	var F = load("res://scripts/check_dead2_film.gd").new()
	F.C = C
	F.M = _m
	F.h = _h
	F.dir = _dir
	if f == 5:
		# (the widest floor near: his place there has walls all round)
		_h.world = C._wide()
		_h._place()
	F.home = _h.world
	_h.unhurt = false
	_h.max_life = 4000.0
	_h.life = 4000.0
	F._fresh()
	await F._for(9.0)
	F._fresh()
	_bare()
	var first := f == 4
	var from: Vector2 = Vector2(-4.6, 0.4) if first else Vector2(-4.6, -0.6)
	var a = F._one("golem", _m._free_near(_h.world + from) - _h.world, 900.0, 401)
	a.held_in = true
	a.set_meta("row_out", true)
	a._move_cd = [0.0, 99.0]
	a._cd = 99.0
	var dead := []
	for q in ([Vector2(-6.4, -1.6), Vector2(-5.6, 2.8)] if first else [Vector2(-5.6, 2.0)]):
		var m = F._one("skeleton", _m._free_near(_h.world + q) - _h.world, 400.0, 410 + dead.size())
		m.held_in = true
		m.set_meta("row_out", true)
		dead.append(m)
	await F._for(1.2)
	F._mark("floor%d" % f)
	if first:
		# (three steps of his)
		a.held_in = false
		await F._for(0.8)
		_throws(a)
		var gone := 0.0
		var t := 0.0
		while t < 2.9:
			await F._for(1.0 / 30.0)
			t += 1.0 / 30.0
			# (he sees the mark, and runs across it, out to the side)
			if t > 1.3 and gone < 0.62:
				gone += 1.0 / 30.0
				F._go(Vector2(1.0, 0.12))
			else:
				F._stop()
		# (he comes on; his club)
		a._cd = 0.0
		a._move_cd = [0.0, 99.0]
		t = 0.0
		while t < 3.0:
			await F._for(1.0 / 30.0)
			t += 1.0 / 30.0
			if a.state == "windup" and a._anim_t > 0.4:
				F._go(Vector2(1.0, -0.25))
			elif t < 1.5 and a.state == "chase" and a.world.distance_to(_h.world) > 2.7:
				F._go(Vector2(-1.0, -0.1))
			else:
				F._stop()
	else:
		await F._for(0.3)
		a.held_in = false
		_throws(a)
		var t := 0.0
		while t < 2.7:
			await F._for(1.0 / 30.0)
			t += 1.0 / 30.0
			if t > 0.75 and t < 2.0:
				F._go(Vector2(1.0, 0.45))
			else:
				F._stop()
		# (he goes in at him, and brings him down)
		a._cd = 0.9
		a._move_cd = [0.0, 99.0]
		a.life = 40.0
		t = 0.0
		while t < 2.6 and not a.dead:
			await F._for(1.0 / 30.0)
			t += 1.0 / 30.0
			# (to his right side on the picture, never before him)
			var to: Vector2 = a.world + Vector2(1.45, -1.45) - _h.world
			F._stop()
			if to.length() > 0.35 and a.world.distance_to(_h.world) > 1.75:
				F._go(preload("res://scripts/iso.gd").to_screen(to.x, to.y).normalized())
			else:
				_h._turn((a.world - _h.world).normalized())
				_h.auto_attack = true
		F._stop()
		if not a.dead:
			a.hurt(40.0)
		F._go(Vector2(1.0, -0.1))
		await F._for(0.6)
		F._stop()
		await F._for(1.4)
	F._mark("end")
	F._stop()
	Dead2.DEAD_ANEW = false
	load("res://scripts/act1/golem_hurl.gd").GOLEM_HURL = false
	print("PICKED FILM DONE golem, floor %d" % f)


func _throws(a) -> void:
	a._move_cd = [99.0, 0.0]
	a._start(1, _h, a.world.distance_to(_h.world))
