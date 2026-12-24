## THE MONSTERS PAINTED AS HE PICKED THEM, LOOKED AT IN THE GAME (--only=picked --kind=champion --floor=1..20 --placesanew=all [--at=x,y] [--name=<tag>]
## --shots=<dir> --phone=1266x585 --touch=1): on their own floor, at the phone's size, the hero beside them; October's first (<tag>_today.png), then the
## new (<tag>_new.png). Four stand, one to each side; one is at the top of his wind-up; one strikes. Each is held still in its picture.
extends "res://scripts/check_all_places.gd"

const Dead2 := preload("res://scripts/act1/dead2.gd")
## What of each is shown: its list, the seconds into it, and the way it faces.
const SHOWN := {
	"champion": [["idle", 0.0, Vector2(1, 0)], ["idle", 0.0, Vector2(0, -1)], ["idle", 0.0, Vector2(0, 1)], ["idle", 0.0, Vector2(-1, 0)], ["attack", 0.6, Vector2(1, 0)], ["attack", 0.8, Vector2(1, 0)], ["attack", 0.8, Vector2(0, 1)]],
}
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
	for on in [false, true]:
		Dead2.DEAD_ANEW = on
		C.clear()
		var all := []
		for i in SHOWN[kind].size():
			var q: Array = SHOWN[kind][i]
			var m = C.one(kind, _h.world + AT[i], q[2], "chase", 7000 + i)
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
