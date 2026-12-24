## THE MONSTERS PAINTED AS HE PICKED THEM, LOOKED AT IN THE GAME (--only=picked --kind=champion --floor=1..20 --placesanew=all [--at=x,y] [--name=<tag>]
## --shots=<dir> --phone=1266x585 --touch=1): on their own floor, at the phone's size, the hero beside them; October's first (<tag>_today.png), then the
## new (<tag>_new.png). `--film=1` with --write-movie: he does what he does, among his pack (tools/picked_film.sh cuts it). Four stand, one to each side; one is at the top of his wind-up; one strikes. Each is held still in its picture.
extends "res://scripts/check_all_places.gd"

const Dead2 := preload("res://scripts/act1/dead2.gd")
## What of each is shown: its list, the seconds into it, and the way it faces.
const SHOWN := {
	"champion": [["idle", 0.0, Vector2(1, 0)], ["idle", 0.0, Vector2(0, -1)], ["idle", 0.0, Vector2(0, 1)], ["idle", 0.0, Vector2(-1, 0)], ["attack", 0.6, Vector2(1, 0)], ["attack", 0.8, Vector2(1, 0)], ["attack", 0.8, Vector2(0, 1)]],
	"golem": [["idle", 0.0, Vector2(1, 0)], ["idle", 0.8, Vector2(0, -1)], ["walk", 0.2, Vector2(0, 1)], ["attack", 0.5, Vector2(1, 0)], ["attack", 0.6, Vector2(1, 0)]],
}
## Where they stand about him, one of them much bigger than another.
const AT_OF := {"golem": [Vector2(-2.6, 1.2), Vector2(-0.4, -3.2), Vector2(-0.6, 3.9), Vector2(3.6, 1.2), Vector2(3.9, -2.6)]}
const AT := [Vector2(-3.4, 2.4), Vector2(-1.7, 0.7), Vector2(-4.6, 0.2), Vector2(-2.9, -1.5), Vector2(3.4, 3.0), Vector2(3.1, -1.1), Vector2(-0.4, 3.9)]


func _show_it(f: int, at: Vector2, _tag: String) -> void:
	var kind: String = _m._arg("kind")
	var name: String = _m._arg("name") if _m._arg("name") != "" else "picked_%s_%d" % [kind, f]
	_h.world = _m._free_near(at)
	_h.face = Vector2(1, 0)
	_h._place()
	var C = load("res://scripts/check_dead2.gd").new()
	C.M = _m
	C.h = _h
	for fl in ["floor1", "floor1v2", "floor3", "floor4v3"]:
		C._d1.merge(JSON.parse_string(FileAccess.get_file_as_string("res://assets/%s/monsters.json" % fl))["defs"])
	if _m._arg("film") != "":
		await _film_of(C, kind, f)
		return
	for on in [false, true]:
		Dead2.DEAD_ANEW = on
		C.clear()
		var all := []
		for i in SHOWN[kind].size():
			var q: Array = SHOWN[kind][i]
			var m = C.one(kind, _h.world + (AT_OF.get(kind, AT) as Array)[i], q[2], "chase", 7000 + i)
			m.held_in = true
			m.set_meta("row_out", true)
			m.art.fetch()
			all.append(m)
		await _m._wait(1.2)
		for k in 6:
			for i in all.size():
				all[i].set_process(false)
				all[i].face = SHOWN[kind][i][2]
				all[i]._list = SHOWN[kind][i][0]
				all[i]._anim_t = SHOWN[kind][i][1] + 0.001
				if on:
					all[i].dead2["slept"] = false
					all[i].dead2["was"] = 0.0
				all[i]._show()
			await _m.get_tree().process_frame
		await _keep("%s_%s" % [name, "new" if on else "today"])
	print("PICKED DONE %s, floor %d" % [kind, f])


## THE FILM, one floor a run: on the first he and two of his kind stand among their skeletons, march and cleave; on the second he cries out, is struck
## and goes to his knees on his sword. The hero is played by his own controls.
func _film_of(C, kind: String, f: int) -> void:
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
