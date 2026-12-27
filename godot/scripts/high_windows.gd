## WINDOWS THAT STAND HIGHER THAN A ROOM'S WALL (src/art/high_windows.ts paints them): the gable they are in may hide the floor of a room behind that wall. It is then a
## thing that stands, marked with its own number, and it is gone while the hero is behind the wall where it would cover him; from everywhere else each light on a
## floor has its opening. A place that has some: `piece` with every piece it lays, `go` every frame, `THERE` in its shader of what stands.
extends RefCounted

const NEAR_IT := 90.0
## (what stands comes and goes by its own modulate)
const THERE := [["varying flat int live;", "varying flat int live;\nvarying flat float there;"], ["live = COLOR.r", "there = COLOR.a; live = COLOR.r"], [", a);\n}", ", a * there);\n}"]]

var _of := {}      # its number -> {face, p, there, of: [Sprite2D], rects: [Rect2], box}


static func shader(code: String) -> String:
	for q in THERE:
		code = code.replace(q[0], q[1])
	return code


func piece(s: Sprite2D, p: Array) -> void:
	if p.size() < 8 or int(p[7]) < 2:
		return
	var n := (int(p[7]) >> 1) - 1
	var r := Rect2(p[4], p[5], p[2], p[3])
	if not _of.has(n):
		_of[n] = {"there": 1.0, "of": [], "rects": [], "box": r}
	_of[n]["box"] = _of[n]["box"].merge(r)
	_of[n]["of"].append(s)
	_of[n]["rects"].append(r.grow(NEAR_IT))


## `high`: what the place was told of them, [face (0 x, 1 y), the wall's line, from, to, its number].
func go(dt: float, high: Array, hero: Node2D, iso, rests := false) -> void:
	if _of.is_empty() or hero == null:
		return
	var at: Vector2 = iso.to_screen(hero.world.x, hero.world.y) - Vector2(0, 28)
	for g in high:
		var v = _of.get(int(g[4]))
		if v == null:
			continue
		var covers := false
		if (hero.world.x if int(g[0]) == 0 else hero.world.y) < float(g[1]) - 0.6 and v["box"].grow(NEAR_IT).has_point(at):
			for q: Rect2 in v["rects"]:
				if q.has_point(at):
					covers = true
					break
		var k: float = move_toward(v["there"], 0.0 if covers else 1.0, dt / 0.35)
		if k == v["there"]:
			continue
		v["there"] = k
		for s: Sprite2D in v["of"]:
			s.modulate.a = k
			s.visible = k > 0.0 and not rests
