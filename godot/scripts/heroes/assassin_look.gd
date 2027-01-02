## THE ASSASSIN'S STAND-IN LOOK (six_look.gd): a small cut of light on the enemy for each mark; his knives.
extends "res://scripts/heroes/six_look.gd"

## PAINTED (assassin_anew-things.png): his daggers in flight and stuck in somebody (thirty-two ways round the floor), the cuts of the marks on their breast,
## the eight cuts as they are paid, all of them behind both. The torn strokes of his stabs, the knives he juggles and his belt are in his
## own pictures.
var _paid: Array = []
## (what of his own uniques is seen: assassin_own_look.gd; null while he wears none)
var own_l = null
## (seven pictures, thirty a second: they open at once, and in a quarter of a second they are torn and gone. All of it lies behind the two of them: seen are he, his hand on that shoulder, and
## the light bursting out past them)
const PAID_FOR := 7.0 / 30.0


func _paid_pic(t: float) -> int:
	return clampi(floori(t * 30.0 + 0.01), 0, 6)


func mine() -> bool:
	return kit.own() and kit.h.art.more.has("things")


func _stab(set_: String, u: Vector2) -> Array:
	return kit.h.art.more["things"][set_]["at"][kit.look_name][posmod(roundi(u.angle() / TAU * 32.0), 32)]


## FROM ONE TO THE NEXT: the thin cuts {at, w: which way it lies, t}, and the shades of him where he has just been {f, at, t}.
var _slits: Array = []
var _shades: Array = []
const SHADE_FOR := 0.1
## (what stays of his colours on a shade: the bone of the mask, and the edge of him)
const BONE_OF := ["2a2440", "4c4660", "756f84", "a39ca4", "cfc8bf", "ece6d6"]
var _shade_mat: ShaderMaterial = null


## DRAWN NEW (first/assassin.gd): what flashes round his blows is cyan, one tone, and where he has just been his own shape stands in it a moment.
func large() -> bool:
	return kit.h.first != null and kit.h.first.has_method("through")


const TO_CYAN := Color(0.55, 1.0, 1.35)
func _tint(al := 1.0) -> Color:
	return Color(TO_CYAN, al) if large() else Color(1, 1, 1, al)


func _dark() -> ShaderMaterial:
	if _shade_mat == null:
		var c: PackedByteArray = kit.h.art._cols.duplicate()
		for i in range(4, c.size(), 4):
			var was := "%02x%02x%02x" % [c[i], c[i + 1], c[i + 2]]
			if was in BONE_OF or c[i + 3] < 255:
				continue
			# (a green one keeps a breath of its green)
			var jade: bool = c[i + 1] > c[i] + 40 and c[i + 1] > c[i + 2] - 8
			for q in 3:
				c[i + q] = [[9, 24, 38], [16, 84, 84]][int(jade)][q]
			c[i + 3] = 205
		_shade_mat = Ink.over(null, Ink.Loader.list_of("assassin_anew shade", c))
	return _shade_mat


## The middle of somebody's breast over the floor: small ones are cut low.
func breast(m) -> float:
	var fx = kit.h.fx
	return clampf(0.62 * float(fx._monster_top(m)) if fx != null and fx.has_method("_monster_top") else 32.0, 12.0, 40.0)


## Which of the twelve ways a cut lies that goes the way `d` over the floor: a half round of the screen, from straight across.
static func lies(d: Vector2) -> int:
	return posmod(roundi((Iso.to_screen(d.x, d.y) - Iso.to_screen(0, 0)).angle() / PI * 12.0), 12)


## HE IS GONE (unseen.gd): his shade stands a moment where they saw him last.
func _gone_from() -> void:
	if large():
		var was: Dictionary = kit.h.first.shade_of()
		if not was.is_empty():
			_shades.append({"f": was["f"], "paint": was["paint"], "at": kit.h.world, "t": -0.22, "k": "shadeGone"})
		return
	var art = kit.h.art
	var n: String = str(kit._shown[0])
	if art.lists.has(n):
		_shades.append({"f": art.frame(kit.h._side, preload("res://scripts/heroes/six_art.gd").number(n), int(kit._shown[1])), "at": kit.h.world, "t": -0.22, "k": "shadeGone"})


func _step(e: Dictionary) -> void:
	_slits.append({"at": Vector2(e["x"], e["y"]), "w": lies(Vector2(e["dx"], e["dy"])), "t": 0.0, "z": breast(e["m"])})
	# (through his shadow: he leaves none of himself behind)
	if large():
		return
	var art = kit.h.art
	# (where he was: as he stood there a moment ago; the first of all standing)
	var n: String = "stand" if int(e["i"]) == 0 else str(e["pic"])
	if art.lists.has(n):
		var i: int = 0 if n == "stand" else int(art.lists[n]["n"]) - 1
		_shades.append({"f": art.frame(kit.h._side, preload("res://scripts/heroes/six_art.gd").number(n), i), "at": Vector2(e["fx"], e["fy"]), "t": 0.0, "k": "shade%d" % int(e["i"])})


func _process(dt: float) -> void:
	for q in _slits:
		q["t"] = float(q["t"]) + dt
	_slits = _slits.filter(func(q): return float(q["t"]) < 5.0 / 30.0)
	for q in _shades:
		q["t"] = float(q["t"]) + dt
	_shades = _shades.filter(func(q): return float(q["t"]) < SHADE_FOR + 0.034)
	if kit.marks.is_empty():
		_counted.clear()
	super(dt)
	for q in _paid:
		q["t"] = float(q["t"]) + dt
	_paid = _paid.filter(func(q): return float(q["t"]) < PAID_FOR)


## A knife in the stone: point down where it flew to, leaning back the way it came, half of the blade gone into the floor, its small shadow beside it.
func stands_now(_dt_: float) -> void:
	if not mine():
		return
	if kit.own_u != null:
		if own_l == null:
			own_l = preload("res://scripts/heroes/assassin_own_look.gd").new(self)
		own_l.stands(_dt_)
	for q in _shades:
		stand(q["k"], q["f"], q["at"], 0.0, Color(1, 1, 1, 0.95 if float(q["t"]) < SHADE_FOR * 0.7 else 0.5))
		if _stands.has(q["k"]):
			_stands[q["k"]].material = q["paint"] if q.has("paint") else _dark()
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
	if own_l != null:
		own_l.floor_()
	for q in kit.knives:
		if q["st"] == "in" and q["m"] == null:
			var o := at(Vector2(q["x"], q["y"]))
			piece(self, o, [[-4, 1], [0, -2], [8, 0], [2, 3]], Color(0.05, 0.04, 0.1, 0.5))
	for q in _paid:
		if large():
			_cut_across(at(q["at"], 34.0), float(q["t"]) / PAID_FOR)
			continue
		var f: Array = kit.h.art.more["things"]["paid_behind"]["at"][_paid_pic(q["t"])]
		# (in his own grain, as on his page: one dot of it as large as one of his)
		thing(self, f, at(q["at"], 34.0), [f[4], f[5]], _tint(), 1.0)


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


## (DRAWN NEW) They come home into the cloth he holds open, half of them on either side of him, not into him: how far aside of its own line one is seen, more the nearer it is (tiles).
func _into_cloth(q: Dictionary) -> Vector2:
	if not large() or q["st"] != "home" or not q.has("j"):
		return Vector2.ZERO
	var to: Vector2 = kit.h.world - Vector2(q["x"], q["y"])
	var side := 1.0 if int(roundf(float(q["j"]) * 2.0)) % 4 in [0, 1, -3] else -1.0
	return (q["way"] as Vector2).orthogonal() * side * 0.85 * clampf(1.0 - (to.length() - 0.4) / 2.5, 0.0, 1.0)


func _painted(c: CanvasItem) -> void:
	if own_l != null:
		own_l.air_(c)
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
		var o := at(Vector2(q["x"], q["y"]) + _aside(q) + _into_cloth(q), 36.0) + on
		if q["st"] != "in":
			var back: Vector2 = (Iso.to_screen(0, 0) - Iso.to_screen(u.x, u.y)).normalized()
			var room := o.distance_to(at(q.get("from", kit.h.world) if q["st"] == "out" else kit.h.world, 36.0))
			if large():
				_tail_of(c, o, back, 62.0 if q["st"] == "home" else minf(62.0, room - 10.0))
			for i in [] if large() else [3, 2, 1]:
				if q["st"] == "home" or room > 9.0 * i + 24.0:
					thing(c, f, o + back * 9.0 * i, [f[4], f[5]], Color(1, 1, 1, [0.5, 0.3, 0.15][i - 1]), 1.0)
		thing(c, f, o, [f[4], f[5]], Color.WHITE, 1.0)
	# (what he has gone through and does not know it yet)
	if T.has("scar"):
		for q in kit.cut_ones:
			if is_instance_valid(q["m"]) and not _hides(q["m"].world):
				var f: Array = T["scar"]["at"][lies(q["way"])]
				thing(c, f, at(q["m"].world, breast(q["m"])), [f[4], f[5]], Color.WHITE, 1.0)
		for q in _slits:
			if _hides(q["at"]):
				continue
			var f: Array = T["slit"]["at"][int(q["w"])][clampi(floori(float(q["t"]) * 30.0 + 0.01), 0, 4)]
			thing(c, f, at(q["at"], q["z"]), [f[4], f[5]], _tint(), 1.0)
	# (MARKS ON THEIR WAY from the fallen to the next: the whole count goes in a bow from head to head, three pictures of itself behind it)
	for q in kit.leaps:
		var f: Array = T["tally"]["at"][clampi(int(q["n"]), 1, 10) - 1] if T.has("tally") else T["marks"]["at"][clampi(int(q["n"]), 1, T["marks"]["at"].size()) - 1]
		var up: float = over_head(q["m"])
		for i in [3, 2, 1, 0]:
			var k := clampf(float(q["t"]) / kit.LEAP_FOR - i * 0.14, 0.0, 1.0)
			if i > 0 and k <= 0.0:
				continue
			var e := k * k * (3.0 - 2.0 * k)
			thing(c, f, at((q["from"] as Vector2).lerp(q["m"].world, e), up + 34.0 * sin(PI * e)), [f[4], f[5]], Color(1, 1, 1, [1.0, 0.55, 0.32, 0.15][i]), 1.0)
	# (MARKS WHOSE BEARER IS GONE go with him: white, and burnt out in a blink. By the rules they wait where he fell for whoever comes near next; then they are seen again as they leap to that one)
	for q in kit.loose:
		if not large():
			# (the figure of before, as he was: they wait where he fell, and are seen)
			var g: Array = T["tally"]["at"][clampi(int(q["n"]), 1, 10) - 1] if T.has("tally") else T["marks"]["at"][clampi(int(q["n"]), 1, T["marks"]["at"].size()) - 1]
			thing(c, g, at(q["at"], 44.0 + 3.0 * sin(_t * 4.0)), [g[4], g[5]], Color(1, 1, 1, clampf(float(q["t"]) * 2.0, 0.0, 0.8)), 1.0)
			continue
		var age: float = float(q.get("age", 0.0))
		if age >= GONE_IN:
			continue
		var f: Array = T["tally"]["lit"][clampi(int(q["n"]), 1, 10) - 1] if T.has("tally") else T["marks"]["at"][clampi(int(q["n"]), 1, T["marks"]["at"].size()) - 1]
		thing(c, f, at(q["at"], _over_him(q["at"], 44.0 + 40.0 * age)), [f[4], f[5]], Color(1, 1, 1, 1.0 - age / GONE_IN), 1.0)
	for id in kit.marks:
		var e: Dictionary = kit.marks[id]
		if not is_instance_valid(e["m"]) or e["m"].dead:
			continue
		var on: int = kit.seen_on(e["m"])
		if on <= 0:
			_counted.erase(id)
			continue
		var al := clampf(float(e["t"]) * 2.0, 0.0, 1.0)
		if e["m"].rabble and T.has("tally"):
			# (one of a crowd: over its head, where it can be counted; white for a moment as another comes)
			var had: Array = _counted.get(id, [0, -9.0])
			if int(had[0]) != on:
				had = [on, _t]
				_counted[id] = had
			var new_: float = _t - float(had[1])
			var f: Array = T["tally"]["lit" if new_ < 0.1 else "at"][clampi(on, 1, 10) - 1]
			thing(c, f, at(e["m"].world, _over_him(e["m"].world, over_head(e["m"])) + maxf(0.0, 5.0 - new_ * 40.0)), [f[4], f[5]], Color(1, 1, 1, al), 1.0)
			continue
		var f: Array = T["marks"]["at"][clampi(on, 1, T["marks"]["at"].size()) - 1]
		if not _hides(e["m"].world):
			thing(c, f, at(e["m"].world, 32.0), [f[4], f[5]], Color(1, 1, 1, al), 1.0)


## (DRAWN NEW, HIS MASK STAYS FREE) Whether he stands right before one at `p`, as the picture has it: what lies on that one's breast is behind him, and is not laid over him; and how high over one at `p`
## a count must stand (`up`) so as to be over his hood and not across it.
func _hides(p: Vector2) -> bool:
	if not large():
		return false
	var d: Vector2 = Iso.to_screen(kit.h.world.x, kit.h.world.y) - Iso.to_screen(p.x, p.y)
	return d.y > 0.0 and d.y < 60.0 and absf(d.x) < 34.0


func _over_him(p: Vector2, up: float) -> float:
	if not _hides(p):
		return up
	return maxf(up, Iso.to_screen(p.x, p.y).y - Iso.to_screen(kit.h.world.x, kit.h.world.y).y + 100.0)


## DEATHBLOW IS IN: one short broad cut of light across whom it went into, white at its heart, and a few splinters off its end. It opens in a blink, and goes out from where it began.
const LIGHT := ["#167fb4", "#22b4d6", "#3fd9e8", "#9df6f2", "#ffffff"]
## (its lanes, as the trails of his blades have them: where each lies across it, how light it is, how far back it runs)
const LANES := [[0.0, 0.16, 0.2, 0.8], [0.16, 0.36, 0.8, 1.0], [0.36, 0.62, 1.5, 1.0], [0.62, 0.72, 0.1, 0.84], [0.72, 0.88, 0.5, 0.92], [0.88, 1.0, -0.7, 0.66]]
func _cut_across(o: Vector2, t: float) -> void:
	_cut_on(self, o, t, Vector2(1.0, -0.42).normalized(), 1.0)


func _cut_on(c: CanvasItem, o: Vector2, t: float, way: Vector2, big: float) -> void:
	var n := way.orthogonal()
	var open := clampf(t * 4.0 + 0.6, 0.0, 1.0)
	var gone := clampf((t - 0.3) / 0.7, 0.0, 1.0)
	var spot := func(v: float, across: float) -> Vector2:
		# (broadest past its middle, run out to a point at both its ends, a little bent; in whole dots)
		var u := clampf((v - gone * 0.9) / (1.0 - gone * 0.9), 0.0, 1.0)
		var w := 27.0 * pow(sin(PI * pow(u, 1.5)), 0.75) * (1.0 - 0.6 * gone)
		return (o + way * (v - 0.5) * 96.0 * big * open + n * (-7.0 * sin(PI * v) + (across - 0.5) * w) * big).round()
	for i in 16:
		var a := i / 16.0
		var b := (i + 1) / 16.0
		if b <= gone * 0.9 + 0.02:
			continue
		for l: Array in LANES:
			if 1.0 - a > float(l[3]):
				continue
			var tone := clampi(roundi(1.0 + 2.2 * pow(a, 1.1) + float(l[2]) - 1.6 * gone), 0, 4)
			var q := PackedVector2Array([spot.call(a, l[0]), spot.call(b, l[0]), spot.call(b, l[1]), spot.call(a, l[1])])
			if absf((q[1] - q[0]).cross(q[3] - q[0])) + absf((q[2] - q[1]).cross(q[3] - q[1])) > 1.0:
				c.draw_primitive(PackedVector2Array([q[0], q[1], q[2]]), PackedColorArray([Color(LIGHT[tone]), Color(LIGHT[tone]), Color(LIGHT[tone])]), PackedVector2Array())
				c.draw_primitive(PackedVector2Array([q[0], q[2], q[3]]), PackedColorArray([Color(LIGHT[tone]), Color(LIGHT[tone]), Color(LIGHT[tone])]), PackedVector2Array())
	# (a few splinters the way it went)
	for i in 3:
		var a := way.rotated([-0.42, 0.05, 0.4][i])
		var far: float = [40.0, 54.0, 42.0][i] * (0.8 + 0.5 * t)
		var long: float = [8.0, 11.0, 7.0][i] * (1.0 - gone)
		if long > 2.0:
			c.draw_colored_polygon(PackedVector2Array([o + a * far + a.orthogonal() * 1.6, o + a * (far + long), o + a * far - a.orthogonal() * 1.6, o + a * (far - long * 0.5)]), Color(LIGHT[3]))


## The way of a knife in the air: one clean cyan, white at its heart, tapering to a point `far` dots behind it.
func _tail_of(c: CanvasItem, o: Vector2, back: Vector2, far: float) -> void:
	if far < 6.0:
		return
	var n := back.orthogonal()
	c.draw_colored_polygon(PackedVector2Array([o + n * 4.0, o + back * far, o - n * 4.0]), Color("#40e0ee"))
	c.draw_colored_polygon(PackedVector2Array([o + n * 1.5, o + back * far * 0.55, o - n * 1.5]), Color("#f0ffff"))


## In how long the marks of one who is gone burn out, seconds.
const GONE_IN := 0.18
## {id: [how many were last seen on it, when that came]}
var _counted := {}


func over_head(m) -> float:
	var fx = kit.h.fx
	return clampf(float(fx._monster_top(m)) - 4.0, 24.0, 90.0) if fx != null and fx.has_method("_monster_top") else 60.0


func told(e: Dictionary, fx) -> void:
	if mine():
		if own_l != null and own_l.told(e):
			return
		if str(e["t"]) == "asStep":
			_step(e)
			return
		if str(e["t"]) == "asGone":
			_gone_from()
			return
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
