## THE QUARRY ANEW: floor 6 in the late morning (src/art/quarry_anew.ts made it, quarry_deep.ts what lies over its edge; solid_place.gd draws it: read its
## head). Behind places_anew.gd ON, floor 6 (`--placesanew=6`): off, nothing here is ever made. What only this place has:
##   ONE STANDS IN THE CUT (src/art/quarry_cut.ts): sawn steps and raw rock up the screen, green water down it. Nothing is seen past them: no far picture.
##   THE WATER: drops fall from the blocks that hang over it, and slow rings go out from there.
##   DUST: out on the floor a great blow throws it up, and for a few seconds the sun is copper; then it clears.
##   HIS HOLE: once he has torn himself out (act1/unfinished.gd, its scene untouched) the cliff has a hole of his shape.
##   THE WIND in the pines. THE CARTS that run along the bench under the edge. THE WAYPOINT'S own light; the stronghold's seal; the way on.
extends "res://scripts/solid_place.gd"

const Things := preload("res://scripts/things_anew.gd")
const PlacesAnew := preload("res://scripts/places_anew.gd")
const Packed := preload("res://scripts/packed.gd")
const HERE := "res://assets/quarry_anew/"
const LOOKS := "res://assets/looks/"
const COPPER := Color(1.10, 0.90, 0.68, 0.6)

var _today := {}
var _perch := Vector2.ZERO
var _thrown := 0.0
var _boss = null
var _out := false
var _since := 0.0
var _way: Node2D
var _rings: Node2D
var _drips: Array = []
var _awake := false
var _warp := -1.0


## Whether this laying of floor 6 is laid so now.
static func here(where: String, name: String) -> bool:
	return PlacesAnew.ON.has(6) and where == "floor6" and made(HERE, name)


## The traps where they are, their small pictures; the waypoint.
func look_data() -> Dictionary:
	traps_by_look = true
	_today = JSON.parse_string(Packed.text(LOOKS + laying + ".json"))
	var d: Dictionary = super()
	for k in ["waypoint", "traps", "zones"]:
		if _today.has(k):
			d[k] = _today[k]
	_today = {"traps": _today.get("traps", {})}
	return d


## The traps' own pictures, cut out of today's sheet, and it let go again.
func small_pics() -> Array:
	var T: Dictionary = _today["traps"]
	if Things.THINGS_ANEW:
		return Things.small_pics(6, T)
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
	for k in (T.get("slot", {}) as Dictionary).values():
		out[k] = {"rect": Rect2(0, 0, 1, 1), "anchor": Vector2.ZERO}
	return [ImageTexture.create_from_image(i), out]


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	by_day = false
	# (the sun is high: quarry_cut.ts SUN)
	FALL = Vector2(0.84, -0.5)
	whole_things = true
	in_shade = Color(0.80, 0.86, 1.02)
	in_light = Color(1.14, 1.08, 0.96)
	day_cast = Vector3(0.227, 0.298, 0.427)
	night_cast = day_cast
	burns = [Color("#a81c5c"), Color("#f0467a"), Color("#ffb07c"), Color("#fff4dc")]
	wind = 2.0
	cloudy = 1.01
	run = Vector2(700, 300)
	run_by = Vector2(26, 7)
	dusty = COPPER
	var sh: Array = _open(dir + "shared.solid")
	sways = Vector2i(int(sh[0]["sky_more"]["sways"][0]), int(sh[0]["sky_more"]["sways"][1]))
	await super(place, back, floor_layer)
	var more: Dictionary = head["more"]
	_perch = Vector2(more["perch"][0], more["perch"][1])
	_lit_hall()
	_drips = more.get("drips", [])
	_rings = Node2D.new()
	_rings.draw.connect(_draw_rings)
	_flat.add_child(_rings)
	_way = Node2D.new()
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	if not (more["marks"] as Array).is_empty():
		_way.position = Iso.to_screen(more["marks"][0][0], more["marks"][0][1])
	_way.visible = not (more["marks"] as Array).is_empty()


func has_variant(name: String) -> bool:
	return name in ["hold0", "onward"]


## The stronghold's seal broken, its altar gone; the heap in the way on falling away.
func show_variant(name: String, k: float) -> void:
	var key := "hold0" if name == "hold0" else "onward0" if name == "onward" else ""
	if _movers.has(key):
		var n: int = _movers[key]["steps"].size() - 1
		var to := clampi(roundi(k * n), 0, n)
		if to != int(_movers[key]["shown"]):
			_burst(Iso.to_screen(_movers[key]["at"].x, _movers[key]["at"].y) - Vector2(0, 30), 18, 130.0)
		_show(key, to)


func way_woken() -> void:
	_awake = true


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name == "warp":
		_warp = from


func _process(dt: float) -> void:
	if hero == null or not is_instance_valid(hero) or _way == null:
		super(dt)
		return
	_step_boss(dt)
	# (a great blow throws up the dust: the sun goes copper, then it clears)
	# (not the Cleric's Judgement, drawn new: first/cleric_kit.gd `quiet_till`)
	if float(hero._kick) > 5.5 and not (hero.kit != null and hero.kit.get("quiet_till") is float and hero._clock < hero.kit.quiet_till):
		_thrown = maxf(_thrown, 3.4)
	_thrown = maxf(0.0, _thrown - dt)
	# (never in his own scene, as he tears himself out)
	if _boss != null and not _out and _boss.h2 != null and _boss.h2.a1.get("called", false):
		_thrown = 0.0
	# (nor in his hall: it is blue and cool, and the one light in it is his)
	if hero.world.distance_squared_to(_perch) < 900.0:
		_thrown = 0.0
	var want := smoothstep(0.0, 1.6, _thrown)
	gloom = move_toward(gloom, want, dt * (2.2 if want > gloom else 0.5))
	super(dt)
	if _warp >= 0.0:
		_warp += dt
		if _warp > 0.6:
			_warp = -1.0
	if _way.visible:
		_way.queue_redraw()
	_rings.queue_redraw()


## WHERE THE SUN LIES IN HIS HALL, by tiles from his perch: for what the fight breaks and heaves up there (act1/unfinished_floor.gd, unfinished_slab.gd ask `beam`, 1 in the sun). The
## place itself was painted in that sun and asks nothing.
const HALL := Rect2i(-16, -14, 34, 41)
func _lit_hall() -> void:
	beam_at = Vector4(floorf(_perch.x) + HALL.position.x, floorf(_perch.y) + HALL.position.y, HALL.size.x, HALL.size.y)
	var fine := int(FINE)
	var img := Image.create(HALL.size.x * fine, HALL.size.y * fine, false, Image.FORMAT_R8)
	for y in img.get_height():
		for x in img.get_width():
			var p := Vector2i(int(beam_at.x) * fine + x, int(beam_at.y) * fine + y)
			if p.x >= 0 and p.y >= 0 and p.x < _floor.get_width() and p.y < _floor.get_height() and _floor.get_pixelv(p).r > 0.5:
				img.set_pixel(x, y, Color8(1, 0, 0))
	beam = img


## (his new fight, act1/unfinished_fight.gd: a giant is not in the sun or out of it by where one foot stands)
## (he stands higher than the wall whose shade lies at his feet: the sun is on him from the breast up, as it is on the floor so far on along its way)
const RISE := Vector2(2.9, 0.9)
var _on_him := false
func _light_at(w: Vector2) -> float:
	if _boss == null or not is_instance_valid(_boss) or w != _boss.world or _boss.art == null or _boss.art.name != "unfinished_fight":
		return super(w)
	# (asleep in the wall he is in its shade, and home in his hole again)
	if _boss.h2 != null and (_boss.h2.in_wall() or _boss.h2.home()):
		return 0.0
	var feet := 0.0
	var high := 0.0
	for q in [Vector2.ZERO, Vector2(1.3, 0), Vector2(-1.3, 0), Vector2(0, 1.3), Vector2(0, -1.3)]:
		feet += super(w + q) / 5.0
		high += super(w + q + RISE) / 5.0
	var k := maxf(feet, high)
	# (one or the other, as his own colours are: half of both is mud)
	_on_him = k > (0.4 if _on_him else 0.6)
	return 1.0 if _on_him else 0.0


func _step_boss(dt: float) -> void:
	if _boss == null or not is_instance_valid(_boss):
		_boss = null
		if monsters != null:
			for m in monsters.list:
				if is_instance_valid(m) and m.kind == "unfinished":
					_boss = m
					break
	if _boss == null:
		return
	var free: bool = _boss.h2 != null and (int(_boss.h2.a1.get("form", 0)) == 1 or _boss.h2.a1.get("hole", false))
	if _out:
		_since += dt
	if free and not _out:
		_out = true
		_since = 0.0
		_thrown = 0.0
		_show("wall0", 1)
		var p := Iso.to_screen(_perch.x, _perch.y)
		for i in 5:
			_burst(p - Vector2(-60 + 30 * i, 60 + 40 * (i % 3)), 14, 170.0)
	elif not free and _out:
		# (laid again for another try: whole again)
		_out = false
		_show("wall0", 0)


## The waypoint's light let into its stone, cyan: two rings and eight marks; asleep a thread of it, awake breathing; a column of it as he warps.
func _draw_way() -> void:
	var b := (0.75 + 0.25 * sin(_t * 1.8)) if _awake else 0.45
	for i in 72:
		var a := i * TAU / 72.0
		for q in [[0.8, 0.95], [0.4, 0.8]]:
			if (i % 9 == 0 and q[0] > 0.5) or (i % 6 == 0 and q[0] < 0.5):
				continue
			var p := (Vector2(cos(a) - sin(a), (cos(a) + sin(a)) * 0.5) * 32.0 * float(q[0])).round()
			_way.draw_rect(Rect2(p - Vector2(2, 1), Vector2(4, 3)), Color(0.10, 0.30, 0.46, 0.85))
			_way.draw_rect(Rect2(p - Vector2(1, 1), Vector2(2, 2)), Color(0.30, 0.95, 1.0, b * float(q[1])))
	for i in 8:
		var a := i * TAU / 8.0 + 0.4
		_way.draw_rect(Rect2((Vector2(cos(a) - sin(a), (cos(a) + sin(a)) * 0.5) * 32.0 * 0.6).round() - Vector2(2, 1), Vector2(4, 2)), Color(0.12, 0.62, 0.78, b))
	if _awake:
		for i in 10:
			var u := fposmod(_t * 0.35 + _rand(i, 2), 1.0)
			var a := i * 2.4
			_way.draw_rect(Rect2(Vector2(cos(a) * 30.0, sin(a) * 15.0 - u * 46.0).round(), Vector2(2, 2)), Color(0.12, 0.75, 0.9, 0.9 * (1.0 - u)))
	if _warp >= 0.0:
		var k := 1.0 - absf(_warp / 0.3 - 1.0)
		for x in range(-26, 27, 4):
			var h := roundf((150.0 + 60.0 * _rand(x, int(_t * 20.0))) * k)
			_way.draw_rect(Rect2(x, -h + 10.0, 4, h), Color(0.35, 0.95, 1.0, 0.8 * k * (1.0 - absf(x) / 34.0)))


## A DROP every few seconds from each block that hangs over the water, and three rings that go out from where it fell, each only as far as there is water (src/art/quarry_cut.ts `drips`:
## the place, then how far in each of 24 directions). The water stands so deep under the floor: SEA.
const SEA := -1.62
const RING := 4.6
func _draw_rings() -> void:
	var mid := _mid()
	for d in _drips:
		var c := Iso.to_screen(d[0], d[1]) - Vector2(0, SEA * ZPX)
		if absf(c.x - mid.x) > 800.0 or absf(c.y - mid.y) > 460.0:
			continue
		var t := fposmod(_t + float(d[0]) * 1.7, RING)
		if t < 0.34:
			var y := lerpf(-74.0, 0.0, (t / 0.34) * (t / 0.34))
			_rings.draw_rect(Rect2((c + Vector2(0, y)).round(), Vector2(2, 4)), Color("#e2f0d6"))
		for k in 3:
			var u := t - 0.34 - 0.55 * k
			if u < 0.0:
				continue
			var r := 0.25 + u * 0.62
			var a := clampf(1.25 - r / 1.9, 0.0, 0.8) * (1.0 - 0.22 * k)
			if a <= 0.02:
				continue
			var n := int(18.0 + r * 34.0)
			for i in n:
				var w := i * TAU / n
				# (a torn line, not a hoop)
				if _rand(int(i * 24.0 / n) + 31 * k, int(d[0])) < 0.28 or r > float(d[2 + int(w / TAU * 24.0) % 24]):
					continue
				_rings.draw_rect(Rect2((c + Vector2((cos(w) - sin(w)) * 32.0, (cos(w) + sin(w)) * 16.0) * r).round(), Vector2(4, 1 if r > 0.9 else 2)), Color(0.62, 0.84, 0.72, a))


func _draw_air() -> void:
	super()
	var mid := _mid()
	# (dust that hangs and drifts, gold in the sun: few, and not over the pit's edge alone)
	for i in 34:
		var v := 14.0 + 22.0 * _rand(i, 7)
		var x := fposmod(_rand(i, 8) * 1400.0 + _t * v - mid.x, 1400.0) - 700.0
		var y := fposmod(_rand(i, 9) * 700.0 - _t * v * 0.12 + sin(_t * 0.5 + i) * 7.0 - mid.y, 700.0) - 350.0
		var f := maxf(0.0, sin(_t * (0.5 + _rand(i, 5)) + i * 1.9))
		if f > 0.2:
			_air.draw_rect(Rect2((mid + Vector2(x, y)).round(), Vector2(2, 2)), Color(1.0, 0.97, 0.86, 0.75 * f))
