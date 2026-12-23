## THE HEADSMAN'S YARD ANEW: floor 2 under the open night sky (src/art/yard_anew.ts made it, yard_deep.ts what lies beyond; solid_place.gd draws
## it: read its head). Behind PRISON_ANEW with floor 1 (`--prisonanew=1`): off, nothing here is ever made. What only this place has:
##   THE WIND: straw and leaves driven over the stones, flames laid over, all one way. RAVENS on the battlements, that fly up as a fight begins.
##   A LANTERN that goes over the far bridge. THE WAYPOINT'S own light.
##   THE CELL ROW: from outside one great house (marked pieces); while he is inside cell_row.gd draws it, as today, and the house is not drawn.
##   WHAT THE GAME ASKS OF TODAY'S LOOK: where his scaffold and his gate stand (his entrance), the traps' small pictures.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/yard_anew/"
const Packed := preload("res://scripts/packed.gd")
const LOOKS := "res://assets/looks/"

var _today := {}
var _indoors := false
var _awake := false
var _warp := -1.0
var _way: Node2D
var _ravens: Array = []   # [node, perch (dots), depth, flown at (-1 sits), its own number]
var _lantern: Node2D
var _far: Image
var _calm := 0.0


## Whether this laying of floor 2 is laid so now.
static func here(on: bool, where: String, name: String) -> bool:
	return on and where == "floor2" and made(HERE, name)


## His entrance asks where his scaffold and his gate stand (boss_cines/headsman.gd `_piece`); the waypoint and the traps where they are.
func look_data() -> Dictionary:
	_today = JSON.parse_string(Packed.text(LOOKS + laying + ".json"))
	var d: Dictionary = super()
	for it in _today["items"]:
		var fr = it.get("frames")
		if fr is Array and not fr.is_empty() and (str(fr[0]).begins_with("the scaffold") or str(fr[0]).begins_with("boss gate arch")):
			d["items"].append({"x": it["x"], "y": it["y"], "frames": [fr[0]]})
	for k in ["waypoint", "traps", "zones"]:
		if _today.has(k):
			d[k] = _today[k]
	_today.erase("items")
	return d


## The traps' own pictures, cut out of today's sheet, and it let go again.
func small_pics() -> Array:
	var T: Dictionary = _today.get("traps", {})
	var keys: Array = T.get("holes", []) + T.get("spikes", []) + T.get("plate", [])
	var pics: Dictionary = JSON.parse_string(Packed.text(LOOKS + laying + "_pics.json"))
	var out := {}
	var wide := 2
	var high := 2
	for k in keys:
		wide += int(pics[k][2]) + 1
		high = maxi(high, int(pics[k][3]))
	var i := Image.create(wide, high, false, Image.FORMAT_RGBA8)
	if not keys.is_empty():
		var sheet: Image = Packed.pic(LOOKS + laying + ".png").get_image()
		if sheet.is_compressed():
			sheet.decompress()
		sheet.convert(Image.FORMAT_RGBA8)
		var x := 2
		for k in keys:
			var p: Array = pics[k]
			i.blit_rect(sheet, Rect2i(p[0], p[1], p[2], p[3]), Vector2i(x, 0))
			out[k] = {"rect": Rect2(x, 0, p[2], p[3]), "anchor": Vector2(p[4], p[5])}
			x += int(p[2]) + 1
	# (a dart wall's slot is carved in the wall itself: nothing is hung there)
	for k in (T.get("slot", {}) as Dictionary).values():
		out[k] = {"rect": Rect2(0, 0, 1, 1), "anchor": Vector2.ZERO}
	return [ImageTexture.create_from_image(i), out]


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	FALL = Vector2(1.9, -0.9)
	in_shade = Color(0.8, 0.88, 1.08)
	in_light = Color(1.2, 1.18, 1.06)
	wind = 3.4
	run = Vector2(900, 200)
	sky_at = Vector2(820, 309)
	super(place, back, floor_layer)
	_far = (_deep[0].texture as ImageTexture).get_image()
	_lantern = Node2D.new()
	_lantern.draw.connect(_draw_lantern)
	place.add_child(_lantern)
	place.move_child(_lantern, _deep[0].get_index() + 1)
	_way = Node2D.new()
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	if not head["more"]["marks"].is_empty():
		_way.position = Iso.to_screen(head["more"]["marks"][0][0], head["more"]["marks"][0][1])
	var n := 0
	for p in head["more"]["perches"]:
		var at := Iso.to_screen(p[0], p[1]) - Vector2(0, float(p[2]) * ZPX)
		var r := Node2D.new()
		r.position = Vector2(0, (float(p[0]) + float(p[1]) + 0.4) * Iso.HH)
		r.set_meta("anew", true)
		stands.add_child(r)
		var e := [r, at.round() - r.position, r.position.y, -1.0, n]
		r.draw.connect(_draw_raven.bind(e))
		_ravens.append(e)
		n += 1


func hide_marked(hidden: bool) -> void:
	super(hidden)
	_indoors = hidden


func way_woken() -> void:
	_awake = true


func way_warp(from: float) -> void:
	_warp = from


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _way == null:
		return
	# (today's floor 2 sets the dark round the glass by where he is, each frame: main.gd, look.gd vignette_now)
	if not _indoors and main != null and main._veil != null:
		main._veil.material.set_shader_parameter("deep", 0.1)
	# (indoors no torch of the yards is seen: the row's own burn there)
	if _indoors:
		for f in _flames:
			f[1].visible = false
	# (somebody goes over the far bridge with a lantern, there and back; behind a nearer tower he is not seen)
	var B: Array = sky_more["bridge"]
	var u := pingpong(_t * 0.012 + 0.12, 1.0)
	var on := Vector2(lerpf(B[0] + 12.0, B[1] - 12.0, u), float(B[2]))
	var slid := (sky_at + _mid() * sky_slides).round()
	var wide := float(_far.get_width())
	_lantern.position = (_mid() + Vector2(fposmod(on.x - slid.x + wide / 2.0, wide) - wide / 2.0, on.y - slid.y - 9.0)).round()
	var under := int(_far.get_pixel(int(on.x), int(on.y) + 1).r * 255.0 + 0.5)
	_lantern.visible = under >= BRIDGE_TONES.x and under <= BRIDGE_TONES.y and not _indoors
	if _lantern.visible:
		_lantern.queue_redraw()
	if _warp >= 0.0:
		_warp += dt
		if _warp > 0.6:
			_warp = -1.0
	_way.visible = _way.position.distance_squared_to(_mid()) < 900000.0
	if _way.visible:
		_way.queue_redraw()
	# (a fight near them: a monster awake and at him)
	var fight := false
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_squared_to(hero.world) < 90.0:
				fight = true
				break
	_calm = 0.0 if fight else _calm + dt
	var mid := _mid()
	for e in _ravens:
		var r: Node2D = e[0]
		var at: Vector2 = r.position + e[1]
		var close: bool = absf(at.x - mid.x) < 760.0 and absf(at.y - mid.y) < 420.0
		if e[3] < 0.0 and close and (fight or Iso.to_screen(hero.world.x, hero.world.y).distance_squared_to(at) < 14000.0):
			e[3] = _t + 0.5 * _rand(e[4], 3)
		# (they come back when it has been quiet, and nobody looks)
		if e[3] >= 0.0 and _calm > 20.0 and not close:
			e[3] = -1.0
		r.visible = close and not _indoors or (e[3] >= 0.0 and _t - e[3] < 4.0 and not _indoors)
		if r.visible:
			r.queue_redraw()


## (the far picture's numbers that are the bridge's own: yard_deep.ts ROWS[2])
const BRIDGE_TONES := Vector2i(54, 58)
func _draw_lantern() -> void:
	var b := 0.8 + 0.2 * sin(_t * 7.0)
	_lantern.draw_rect(Rect2(-4, -3, 9, 7), Color(1.0, 0.62, 0.26, 0.16 * b))
	_lantern.draw_rect(Rect2(-2, -5, 5, 11), Color(1.0, 0.62, 0.26, 0.16 * b))
	_lantern.draw_rect(Rect2(-3, -1, 2, 7), Color("#1a1a3a"))
	_lantern.draw_rect(Rect2(0, 0, 2, 2), Color(1.0, 0.86, 0.5, b))


## A raven: a dark shape with one edge of light; it sits and turns its head, hops, and goes up with the wind when it must.
func _draw_raven(e: Array) -> void:
	var r: Node2D = e[0]
	var at: Vector2 = e[1]
	var n: int = e[4]
	var ink := Color("#14122c") if not by_day else Color("#241f30")
	var lit := Color("#7c86a4") if not by_day else Color("#a89c9c")
	var u: float = _t - e[3]
	if e[3] < 0.0 or u < 0.0:
		var look := 1 if fposmod(_t * 0.23 + n * 0.37, 1.0) < 0.5 else -1
		var hop := 2.0 if fposmod(_t * 0.31 + n * 0.61, 1.0) < 0.04 else 0.0
		var o := at - Vector2(0, hop)
		for q in [[-4, -8, 8, 6], [-5 if look > 0 else 3, -5, 3, 3], [-9 if look > 0 else 5, -4, 5, 2], [1 if look > 0 else -4, -12, 4, 5], [5 if look > 0 else -6, -10, 2, 1], [-2, -2, 1, 2], [1, -2, 1, 2]]:
			r.draw_rect(Rect2(o + Vector2(q[0], q[1]), Vector2(q[2], q[3])), ink)
		r.draw_rect(Rect2(o + Vector2(-4, -8), Vector2(1, 4)), lit)
		r.draw_rect(Rect2(o + Vector2(1 if look > 0 else -4, -12), Vector2(2, 1)), lit)
		return
	if u > 3.2:
		return
	var way := Vector2(150.0 + 90.0 * _rand(n, 8), -120.0 - 70.0 * _rand(n, 9))
	var o := (at + way * u * (0.45 + 0.35 * u) + Vector2(0, sin(u * 5.0 + n) * 6.0)).round()
	var beat: int = [0, 1, 2, 1][int(u * 11.0 + n) % 4]
	r.draw_rect(Rect2(o + Vector2(-6, -2), Vector2(12, 4)), ink)
	r.draw_rect(Rect2(o + Vector2(5, -3), Vector2(4, 3)), ink)
	r.draw_rect(Rect2(o + Vector2(9, -2), Vector2(2, 1)), ink)
	r.draw_rect(Rect2(o + Vector2(-10, -1), Vector2(5, 2)), ink)
	var dy: float = [-1.0, 0.0, 1.0][beat]
	for i in 4:
		r.draw_rect(Rect2(o + Vector2(-3 - i, -2 + dy * (3 + i * 3) - (2 if dy < 0 else 0)), Vector2(7 - i, 4)), ink)
	r.draw_rect(Rect2(o + Vector2(-3, -3), Vector2(8, 1)), lit)


## The waypoint's light let into its stone, cyan: two rings and eight marks; asleep a thread of it, awake breathing; a column of it as he warps.
func _draw_way() -> void:
	var b := (0.72 + 0.28 * sin(_t * 1.8)) if _awake else 0.3
	for i in 72:
		var a := i * TAU / 72.0
		for q in [[0.8, 0.95], [0.4, 0.75]]:
			if (i % 9 == 0 and q[0] > 0.5) or (i % 6 == 0 and q[0] < 0.5):
				continue
			_way.draw_rect(Rect2((Vector2(cos(a) - sin(a), (cos(a) + sin(a)) * 0.5) * 32.0 * float(q[0])).round() - Vector2(1, 3), Vector2(2, 2)), Color(0.36, 0.95, 1.0, b * float(q[1])))
	for i in 8:
		var a := i * TAU / 8.0 + 0.4
		_way.draw_rect(Rect2((Vector2(cos(a) - sin(a), (cos(a) + sin(a)) * 0.5) * 32.0 * 0.6).round() - Vector2(2, 3), Vector2(4, 2)), Color(0.75, 1.0, 1.0, b))
	if _awake:
		for i in 10:
			var u := fposmod(_t * 0.35 + _rand(i, 2), 1.0)
			var a := i * 2.4
			_way.draw_rect(Rect2(Vector2(cos(a) * 30.0, sin(a) * 15.0 - u * 46.0).round(), Vector2(2, 2)), Color(0.6, 1.0, 1.0, 0.8 * (1.0 - u)))
	if _warp >= 0.0:
		var k := 1.0 - absf(_warp / 0.3 - 1.0)
		for x in range(-26, 27, 4):
			var h := roundf((150.0 + 60.0 * _rand(x, int(_t * 20.0))) * k)
			_way.draw_rect(Rect2(x, -h + 10.0, 4, h), Color(0.5, 1.0, 1.0, 0.75 * k * (1.0 - absf(x) / 34.0)))


func _draw_air() -> void:
	super()
	if _indoors:
		return
	var mid := _mid()
	# (the wind: straw and leaves driven low over the stones, all one way, turning as they go)
	for i in 26:
		var v := 130.0 + 120.0 * _rand(i, 7)
		var x := fposmod(_rand(i, 8) * 1500.0 + _t * v - mid.x, 1500.0) - 750.0
		var y := fposmod(_rand(i, 9) * 800.0 + _t * v * 0.2 - mid.y, 800.0) - 400.0 - absf(sin(_t * (1.2 + _rand(i, 6)) + i)) * 14.0
		var w := Iso.to_world(mid + Vector2(x, y))
		if main.map == null or not main.map.walkable(floori(w.x), floori(w.y)):
			continue
		var a := int(_t * 9.0 + i) % 4
		_air.draw_rect(Rect2((mid + Vector2(x, y)).round(), [Vector2(5, 1), Vector2(3, 2), Vector2(2, 3), Vector2(3, 1)][a]), Color(0.72, 0.62, 0.42, 0.75) if i % 3 else Color(0.36, 0.33, 0.42, 0.8))
