## THE ASSASSIN'S STAND-IN LOOK (six_look.gd): a small cut of light on the enemy for each mark; his knives.
extends "res://scripts/heroes/six_look.gd"

## PAINTED (assassin_anew-things.png): his daggers in flight and stuck in somebody (thirty-two ways round the floor), the cuts of the marks on their breast,
## the eight cuts as they are paid, all of them behind both. The torn strokes of his stabs, the knives he juggles and his belt are in his
## own pictures.
var _paid: Array = []
## (seven pictures, thirty a second: they open at once, and in a quarter of a second they are torn and gone. All of it lies behind the two of them: seen are he, his hand on that shoulder, and
## the light bursting out past them)
const PAID_FOR := 7.0 / 30.0


func _paid_pic(t: float) -> int:
	return clampi(floori(t * 30.0 + 0.01), 0, 6)


func mine() -> bool:
	return kit.own() and kit.h.art.more.has("things")


func _stab(set_: String, u: Vector2) -> Array:
	return kit.h.art.more["things"][set_]["at"][kit.look_name][posmod(roundi(u.angle() / TAU * 32.0), 32)]


func _process(dt: float) -> void:
	super(dt)
	for q in _paid:
		q["t"] = float(q["t"]) + dt
	_paid = _paid.filter(func(q): return float(q["t"]) < PAID_FOR)


## A knife in the stone: point down where it flew to, leaning back the way it came, half of the blade gone into the floor, its small shadow beside it.
func stands_now(_dt_: float) -> void:
	if not mine():
		return
	for i in kit.knives.size():
		var q: Dictionary = kit.knives[i]
		if q["st"] != "in" or q["m"] != null:
			continue
		var u: Vector2 = (Iso.to_screen(q["dir"].x, q["dir"].y) - Iso.to_screen(0, 0)).normalized()
		var lean := clampf(u.x * 0.75 + 0.22 * sin(i * 2.4), -0.85, 0.85)
		var way := Iso.screen_dir_to_world(Vector2(lean, 1.0).normalized())
		var f := _stab("stuck", way)
		if _things_pic == null:
			_things_pic = load("res://assets/heroes/" + str(kit.h.art.more["things"]["sheet"]))
		var t := AtlasTexture.new()
		t.atlas = _things_pic
		t.region = Rect2(f[0], f[1], f[2], f[3])
		# (its lowest dot on the floor; it quivers a moment as it goes in)
		var quiver := roundf(sin(float(q["t"]) * 70.0) * 2.0 * maxf(0.0, 1.0 - float(q["t"]) * 7.0))
		stand("knife%d" % i, {"tex": t, "offset": Vector2(-float(f[2]) / 2.0 + quiver, -float(f[3]) + 1.0), "scale": 1.0}, Vector2(q["x"], q["y"]))


func floor_things() -> void:
	if not mine():
		return
	for q in kit.knives:
		if q["st"] == "in" and q["m"] == null:
			var o := at(Vector2(q["x"], q["y"]))
			piece(self, o, [[-4, 1], [0, -2], [8, 0], [2, 3]], Color(0.05, 0.04, 0.1, 0.5))
	for q in _paid:
		var f: Array = kit.h.art.more["things"]["paid_behind"]["at"][_paid_pic(q["t"])]
		# (in his own grain, as on his page: one dot of it as large as one of his)
		thing(self, f, at(q["at"], 34.0), [f[4], f[5]], Color.WHITE, 1.0)


## THE FAN AS HIS PAGE SHOWS IT, one blade beside the other from the moment they leave him: how far aside of its own line a knife is seen (so many dots of the screen between blade and blade). By the rules it flies where it flew; as the lines part, it
## comes to lie on its own; and whoever it goes into has it in him.
func _aside(q: Dictionary) -> Vector2:
	if not q.has("j") or not kit.h.fx.kit.clean():
		return Vector2.ZERO
	var j: float = q["j"]
	var way: Vector2 = q["way"]
	var gone := Vector2(q["x"], q["y"]) - (q["from"] as Vector2)
	var lies := gone.dot(way.orthogonal())
	var should := -j * 13.0 / maxf(8.0, Iso.to_screen(way.orthogonal().x, way.orthogonal().y).length())
	var add := (should - lies) if absf(should) > absf(lies) and signf(should) != -signf(lies) else 0.0
	var k := 1.0
	if q["st"] == "in":
		k = 0.0 if q["m"] != null else 1.0
	elif q["st"] == "home":
		k = clampf(kit.h.world.distance_to(Vector2(q["x"], q["y"])) / 2.5 - 0.2, 0.0, 1.0) if q["m"] == null else 0.0
	return (way.orthogonal() * add - way * 0.05 * j * j * float(q["st"] == "out")) * k


func _painted(c: CanvasItem) -> void:
	var T: Dictionary = kit.h.art.more["things"]
	for q in kit.knives:
		if q["st"] == "out" and float(q["t"]) < 0.05 or q["st"] == "in" and q["m"] == null:
			continue
		var u: Vector2 = q["dir"]
		if q["st"] == "home":
			u = kit.h.world - Vector2(q["x"], q["y"])
		elif q["st"] == "out" and q.has("j") and kit.h.fx.kit.clean():
			u = u.rotated(float(q["j"]) * 0.09)
		var f := _stab("stuck" if q["st"] == "in" and q["m"] != null else "dagger", u)
		# (in somebody who is flung, it goes with them)
		var on := Vector2.ZERO
		if q["st"] == "in" and q["m"] != null and is_instance_valid(q["m"]) and kit.h.fx.kit.clean():
			on = q["m"]._flung_off
			# (and down with them)
			if q["m"].dead:
				on.y += 22.0
		# (one size from his hand to them and back: as large as the ones he juggled, each with the three pictures of itself it has just left, fading, as on his page)
		var o := at(Vector2(q["x"], q["y"]) + _aside(q), 36.0) + on
		if q["st"] != "in":
			var back: Vector2 = (Iso.to_screen(0, 0) - Iso.to_screen(u.x, u.y)).normalized()
			var room := o.distance_to(at(q.get("from", kit.h.world) if q["st"] == "out" else kit.h.world, 36.0))
			for i in [3, 2, 1]:
				if q["st"] == "home" or room > 9.0 * i + 24.0:
					thing(c, f, o + back * 9.0 * i, [f[4], f[5]], Color(1, 1, 1, [0.5, 0.3, 0.15][i - 1]), 1.0)
		thing(c, f, o, [f[4], f[5]], Color.WHITE, 1.0)
	for id in kit.marks:
		var e: Dictionary = kit.marks[id]
		if not is_instance_valid(e["m"]) or e["m"].dead:
			continue
		var f: Array = T["marks"]["at"][clampi(int(e["n"]), 1, 8) - 1]
		thing(c, f, at(e["m"].world, 32.0), [f[4], f[5]], Color(1, 1, 1, clampf(float(e["t"]) * 2.0, 0.0, 1.0)), 1.0)


func told(e: Dictionary, fx) -> void:
	if mine():
		# (one star of slashes at a time: two at once hid him and everybody round him)
		if str(e["t"]) == "asPaid" and _paid.is_empty():
			_paid.append({"at": Vector2(e["x"], e["y"]), "t": 0.0})
			if fx.kit.clean():
				fx.kit.pile("page_own").glow_on(Vector2(e["x"], e["y"]), 0.9, 0.25)
				return
			fx.spray(e["x"], e["y"], 4 + 2 * int(e["n"]), cols(), 2.6, 60.0, 14.0)
		return
	match str(e["t"]):
		"asStab":
			var u := Vector2(e["dx"], e["dy"])
			var s: Vector2 = Vector2(-u.y, u.x) * [0.2, -0.2, 0.0][int(e["hand"])]
			flick(Vector2(e["x"], e["y"]) + s + u * 0.4, Vector2(e["x"], e["y"]) - s * 0.5 + u * 1.7, 0.12, 40.0, 5.0)
		"asPaid":
			fx.ring(e["x"], e["y"], 0.6 + 0.1 * int(e["n"]), 0.3, cols(), false, {"heavy": true})
			fx.spray(e["x"], e["y"], 5 + 3 * int(e["n"]), cols(), 2.6, 60.0, 14.0)
			var o := Vector2(e["x"], e["y"])
			for i in clampi(int(e["n"]), 1, 8):
				var u := Vector2.from_angle(i * 2.4)
				flick(o - u * 0.7, o + u * 0.7, 0.3, 36.0, 5.0)


func _knife(c: CanvasItem, o: Vector2, turn: float) -> void:
	piece(c, o, [[-10, -2], [6, -4], [16, 0], [6, 4], [-10, 2]], CYAN[1], turn)
	piece(c, o, [[-10, -3], [-4, -3], [-4, 3], [-10, 3]], IRON[1], turn)


func air_things(c: CanvasItem) -> void:
	if mine():
		_painted(c)
		return
	for q in kit.knives:
		var o := at(Vector2(q["x"], q["y"]), 34.0)
		var u: Vector2 = Iso.to_screen(q["dir"].x, q["dir"].y) - Iso.to_screen(0, 0)
		_knife(c, o, u.angle() if q["st"] != "home" else _t * 30.0)
	if kit.holding():
		var many: int = kit.many(maxi(0, int(kit.big["step"]) - 1))
		for i in many:
			var a := _t * 7.0 + i * TAU / many
			_knife(c, at(kit.h.world, 112.0) + Vector2(cos(a) * 34.0, sin(a) * 16.0), _t * 16.0 + i)
	var fx = kit.h.fx
	for id in kit.marks:
		var e: Dictionary = kit.marks[id]
		if not is_instance_valid(e["m"]) or e["m"].dead:
			continue
		var top: float = fx._monster_top(e["m"]) if fx != null and fx.has_method("_monster_top") else 40.0
		var o := at(e["m"].world, top + 10.0)
		var al: float = clampf(float(e["t"]), 0.35, 1.0)
		for i in int(e["n"]):
			piece(c, o + Vector2((i - (int(e["n"]) - 1) / 2.0) * 10.0, 0), [[-2, 6], [3, -8], [5, -7], [1, 7]], Color(CYAN[0] if int(e["n"]) >= int(kit.N["most"]) else CYAN[1], al))
