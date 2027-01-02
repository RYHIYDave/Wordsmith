## WHAT OF THE CANNONEER'S OWN UNIQUES IS SEEN (heroes/cannoneer_own.gd; drawn by cannoneer_look.gd): the powder and the strip of the ship lie on the floor; the ball that rolls, the barrel that flies
## and the ship are over it. His own light is cyan.
extends RefCounted

const CYAN := [Color("#f0ffff"), Color("#9ff6ff"), Color("#38c8e8"), Color("#1a7fa0")]
const FIRE := [Color("#fffbe6"), Color("#ffe98a"), Color("#ffc23a"), Color("#ff8a1e"), Color("#e84a14")]
const BLACK := [Color("#15121f"), Color("#2b2740"), Color("#4a4668")]
const IRON := [Color("#0c0a1e"), Color("#232446"), Color("#454870"), Color("#7c80a2"), Color("#c2c8d8")]
const SHIP := "res://assets/first/cannoneer/ghost_ship.png"
## (where its eight ports are in its picture, from the left, and how high; and where its waterline is)
const PORTS := [84.0, 24.0, 150.0]

var l     # cannoneer_look.gd
var k     # cannoneer.gd
var h
var t := 0.0
var soot := 0.0
var _ship: Texture2D = null


func _init(look) -> void:
	l = look
	k = look.kit
	h = k.h


func step(dt: float) -> void:
	t += dt
	soot = maxf(0.0, soot - dt)
	for q in k.own_u.rolls:
		if h.fx != null and float(q["t"]) > 0.0 and fposmod(t, 0.07) < dt:
			h.fx.spray(q["at"].x, q["at"].y, 1, PackedColorArray([Color("#a89a84"), Color("#6e6258")]), 0.8, 20.0, 2.0)


func told(e: Dictionary, fx) -> bool:
	match str(e["t"]):
		"cnSoot":
			soot = 0.4
			return true
		"cnStops":
			fx.spray(float(e["x"]), float(e["y"]), 7, PackedColorArray([Color("#a89a84"), Color("#6e6258")]), 1.8, 40.0, 4.0)
			return true
	return false


func _oval(c: CanvasItem, o: Vector2, r: float, col: Color, w: float, a := 0.0, b := TAU) -> void:
	var P := PackedVector2Array()
	for i in 25:
		var q := a + (b - a) * i / 24.0
		P.append(o + Vector2(cos(q) * r, sin(q) * r * 0.5))
	c.draw_polyline(P, col, w)


func floor_(c: CanvasItem) -> void:
	for q in k.own_u.trails:
		_powder(c, q)
	# (GHOST SHIP: the strip, while he aims it and till it is struck)
	if h.big != null and h.big.active() and k.wears("caghost") and h.big.st in ["in", "hold", "plant"]:
		_strip(c, h.big.spot(), float(k.own_u.N["ship_long"]), float(k.own_u.N["ship_wide"]), 0.7)
	for q in k.own_u.ships:
		if int(q["shot"]) < int(q["guns"]):
			_strip(c, q["at"], q["long"], q["wide"], 0.9)
	# (SCORCHED COAT: light round his feet as long as it holds)
	if k.own_u.lent > 0.0:
		var o: Vector2 = l.at(h.world, h._lift)
		var a: float = clampf(k.own_u.lent / (float(k.own_u.N["coat_most"]) * h.max_life), 0.25, 1.0)
		for i in 4:
			_oval(c, o, 32.0 + 8.0 * soot, Color(CYAN[1 + i % 2], 0.35 + 0.5 * a), 3.0, t * 0.9 + i * TAU / 4.0, t * 0.9 + i * TAU / 4.0 + 0.5 + 0.9 * a)


func _strip(c: CanvasItem, mid: Vector2, long_: float, wide: float, a: float) -> void:
	var A: Vector2 = k.own_u.ALONG * long_ / 2.0
	var B: Vector2 = k.own_u.ACROSS * wide / 2.0
	var P := PackedVector2Array([l.at(mid - A - B), l.at(mid + A - B), l.at(mid + A + B), l.at(mid - A + B)])
	c.draw_colored_polygon(P, Color(CYAN[2], 0.12 * a))
	P.append(P[0])
	c.draw_polyline(P, Color(CYAN[1], a), 2.0)


func _powder(c: CanvasItem, q: Dictionary) -> void:
	var P: Array = k.own_u.along(q)
	var lit := float(q["lit"])
	var gone := clampf(float(q["out"]) / float(k.own_u.N["burns"]), 0.0, 1.0)
	for i in P.size() - 1:
		var a: Vector2 = P[i][0]
		var b: Vector2 = P[i + 1][0]
		var n := maxi(1, roundi(a.distance_to(b) / 0.16))
		for j in n:
			var far: float = lerpf(P[i][1], P[i + 1][1], float(j) / n)
			var s := int(far * 31.0) * 7919
			var o: Vector2 = l.at(a.lerp(b, float(j) / n)) + Vector2((s % 7) - 3, (s / 7 % 5) - 2)
			var x: float = lit - far
			if lit >= 0.0 and x >= 0.0:
				# (burning: high where the fire is, low behind it, then a black scar)
				c.draw_rect(Rect2(o.round() - Vector2(4, 2), Vector2(8, 4)), Color(BLACK[0], 0.7 * (1.0 - gone)))
				var up := maxf(0.0, 1.0 - x / 5.0) * (1.0 - gone)
				if up > 0.05:
					var high := 6.0 + 20.0 * up * (0.7 + 0.3 * sin(t * 40.0 + s))
					c.draw_colored_polygon(PackedVector2Array([o + Vector2(-5, 0), o + Vector2(-1, -high), o + Vector2(5, 0)]), FIRE[3 if x > 1.2 else 2])
					c.draw_colored_polygon(PackedVector2Array([o + Vector2(-3, 0), o + Vector2(0, -high * 0.55), o + Vector2(3, 0)]), FIRE[1 if x > 1.2 else 0])
			else:
				c.draw_rect(Rect2(o.round() - Vector2(4, 2), Vector2(9, 5)), BLACK[0])
				c.draw_rect(Rect2(o.round() - Vector2(3, 2), Vector2(4, 2)), BLACK[1 + s % 2])


func air(c: CanvasItem) -> void:
	for q in k.own_u.rolls:
		if float(q["t"]) >= 0.0:
			_rolls(c, q)
	for q in k.own_u.flies:
		if float(q["t"]) < 0.0 or h.first == null or not h.first.has_method("barrel"):
			continue
		var u := clampf(float(q["t"]) / float(q["dur"]), 0.0, 1.0)
		var f: Dictionary = h.first.barrel(0.5)
		var o: Vector2 = l.at((q["from"] as Vector2).lerp(q["to"], u), lerpf(44.0, 8.0, u) + sin(u * PI) * 70.0)
		# (it tumbles about its middle)
		var mid: Vector2 = (f["offset"] as Vector2) + Vector2(0, 0)
		c.draw_set_transform(o, u * 7.0 * (1.0 if q["to"].x - q["to"].y >= q["from"].x - q["from"].y else -1.0), Vector2.ONE)
		c.draw_texture(f["tex"], mid + Vector2(0, 20))
		c.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	if not k.own_u.spin.is_empty():
		var u: float = float(k.own_u.spin["t"]) / float(k.own_u.N["spin"])
		var o: Vector2 = l.at(h.world, h._lift + 26.0)
		var s: Vector2 = l.at(k.own_u.spin["way"]) - l.at(Vector2.ZERO)
		var a: float = atan2(s.y * 2.0, s.x) + TAU * u
		for i in 3:
			_oval(c, o, 88.0 - i * 9.0, Color([Color("#f2f6ff"), Color("#9ff6ff"), Color("#38c8e8")][i], 0.9 - 0.2 * i), 5.0 - i, a - 2.0 + 0.3 * i, a)
	for q in k.own_u.ships:
		_sails(c, q)


## The ball: iron, turning as it goes, a little brighter with everyone it has gone through.
func _rolls(c: CanvasItem, q: Dictionary) -> void:
	var r := 15.0
	var hot: float = minf(1.0, (q["had"] as Array).size() / 4.0)
	var on: Vector2 = (l.at(q["way"]) - l.at(Vector2.ZERO)).normalized()
	var o: Vector2 = l.at(q["at"], r).round()
	c.draw_colored_polygon(_round(o + Vector2(5, r - 2), 17.0, 6.0), Color(0.04, 0.03, 0.1, 0.5))
	for i in 3:
		c.draw_line(o - on * (r + 4.0 + i * 15.0) + Vector2(0, 6 - i * 5), o - on * (r + 16.0 + i * 17.0) + Vector2(0, 6 - i * 5), Color(CYAN[2 - int(hot > 0.5)], (0.3 + 0.6 * hot) * (1.0 - i * 0.25)), 3.0)
	c.draw_colored_polygon(_round(o, r + 1.5, r + 1.5), IRON[0])
	c.draw_colored_polygon(_round(o, r, r), IRON[1])
	c.draw_colored_polygon(_round(o + Vector2(-2, -2), r * 0.8, r * 0.8), IRON[2])
	c.draw_colored_polygon(_round(o + Vector2(-4, -5), r * 0.45, r * 0.4), IRON[3])
	c.draw_rect(Rect2(o + Vector2(-7, -9), Vector2(4, 3)), IRON[4])
	# (its scar goes round with it)
	var a: float = float(q["t"]) * 13.0 * 1.6
	for i in 2:
		var s := a + i * PI
		if cos(s) > 0.0:
			var p: Vector2 = o + on * sin(s) * r * 0.8
			var v := Vector2(-on.y, on.x) * 6.0 * cos(s)
			c.draw_line(p - v, p + v, IRON[0].lerp(CYAN[1], hot), 2.0)


func _round(o: Vector2, rx: float, ry: float) -> PackedVector2Array:
	var P := PackedVector2Array()
	for i in 20:
		P.append(o + Vector2(cos(i * TAU / 20.0) * rx, sin(i * TAU / 20.0) * ry))
	return P


## The ship: it slides in out of nothing behind the strip, its guns speak one after another, and it goes as it came.
func _sails(c: CanvasItem, q: Dictionary) -> void:
	if _ship == null and ResourceLoader.exists(SHIP):
		_ship = load(SHIP)
	if _ship == null or float(q["t"]) < 0.0:
		return
	var N: Dictionary = k.own_u.N
	var s := float(q["t"])
	var ends: float = float(N["ship_comes"]) + int(q["guns"]) * float(N["ship_gap"])
	var a := clampf(s / float(N["ship_comes"]), 0.0, 1.0) * clampf((ends + float(N["ship_goes"]) - s) / 0.6, 0.0, 1.0)
	var size := _ship.get_size()
	var o: Vector2 = l.at((q["at"] as Vector2) - k.own_u.ACROSS * (float(q["wide"]) / 2.0 + 0.6)) + Vector2(-60.0 + 60.0 * (1.0 - (1.0 - minf(1.0, s / ends)) ** 2), sin(t * 2.0) * 2.0)
	var corner := o - Vector2(size.x / 2.0, PORTS[2] + 34.0)
	c.draw_texture(_ship, corner.round(), Color(1, 1, 1, 0.92 * a))
	if q.has("flash"):
		for j in int(q["shot"]):
			var when: float = s - (float(N["ship_comes"]) + j * float(N["ship_gap"]))
			if when < 0.0 or when > 0.3:
				continue
			var n := int(q["guns"])
			var p: Vector2 = corner + Vector2(PORTS[0] + PORTS[1] * (j * 7.0 / maxf(1.0, n - 1)), PORTS[2])
			var u := 1.0 - when / 0.3
			c.draw_colored_polygon(PackedVector2Array([p + Vector2(-5, 0), p + Vector2(-12 * u, 26 * u), p + Vector2(0, 46 * u), p + Vector2(12 * u, 26 * u), p + Vector2(5, 0)]), Color(CYAN[1], u))
			c.draw_colored_polygon(PackedVector2Array([p + Vector2(-3, 0), p + Vector2(0, 30 * u), p + Vector2(3, 0)]), Color(CYAN[0], u))
