## THE QUARRY ANEW: floor 6 in the late morning (src/art/quarry_anew.ts made it, quarry_deep.ts what lies over its edge; solid_place.gd draws it: read its
## head). Behind places_anew.gd ON, floor 6 (`--placesanew=6`): off, nothing here is ever made. What only this place has:
##   HE IS IN THE FAR WALL from the first step: a piece of the far picture with him in it (`him0` to `him3`), laid into the wall; as the hero comes
##     nearer a slab breaks away from him, in dust, and there is more of him. The scaffold on his chest rises and sinks: he breathes. By his own hall
##     the wall over the pit is empty: there he is himself.
##   DUST: out on the floor a great blow throws it up, and for a few seconds the sun is copper; then it clears.
##   HIS HOLE: once he has torn himself out (act1/unfinished.gd, its scene untouched) the cliff has a hole of his shape, and
##     through it the sun falls into a hall that lay in the shade of that cliff till now, onto the floor, in his shape.
##   THE WIND in the pines. THE CARTS that run along the bench under the edge. THE WAYPOINT'S own light; the stronghold's seal; the way on.
extends "res://scripts/solid_place.gd"

const Things := preload("res://scripts/things_anew.gd")
const PlacesAnew := preload("res://scripts/places_anew.gd")
const Packed := preload("res://scripts/packed.gd")
const HERE := "res://assets/quarry_anew/"
## THE CUT, a working quarry (`--quarrycut=1`, off till his yes; src/art/quarry_cut.ts): the same map, things and scenes, the stone round them another: great sawn steps, green
## water at the low side, hoists. Baked so far: floor6v3_n1, round one place of it; any other laying is as ever.
const CUT := "res://assets/quarry_cut/"
static var QUARRY_CUT := false
const LOOKS := "res://assets/looks/"
const COPPER := Color(1.10, 0.90, 0.68, 0.6)
## (his hole's light lies on his hall so long, tiles; and so long after he is out does it come: his scene is over by then)
const GIANT := Vector2(15.0, 16.0)
const AFTER := 1.5

var _today := {}
var _him: Array = []
var _him_at := Vector2.ZERO
var _scaff: Sprite2D
var _scaff_at := Vector2.ZERO
var _chips: Node2D
var _stage := -1
var _falls := -1.0
var _seen: Array = []
var _perch := Vector2.ZERO
var _thrown := 0.0
var _boss = null
var _out := false
var _since := 0.0
var _way: Node2D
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
	var cut := QUARRY_CUT and made(CUT, laying)
	dir = CUT if cut else HERE
	by_day = false
	# (what stands on the ground throws two thirds of the light's own way: solid/world.ts `low`; in the cut the sun is high: quarry_cut.ts SUN)
	FALL = Vector2(0.84, -0.5) if cut else Vector2(1.62, -0.62) * 0.667
	whole_things = cut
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
	var L: Dictionary = sh[0]["light"]
	beam = _numbers(dir + "shared.solid", sh[1], L["at"])
	# (in the cut his hall has no sun of its own yet: it is laid anew with the whole level)
	if load("res://scripts/act1/unfinished_fight.gd").UNFINISHED_FIGHT and not cut:
		beam = _hall_sun()
		beam_rows = _sun_rows(sh[0]["day" if by_day else "night"])
		beam_stands = beam_rows.size() / 2
	sways = Vector2i(int(sh[0]["sky_more"]["sways"][0]), int(sh[0]["sky_more"]["sways"][1]))
	await super(place, back, floor_layer)
	var more: Dictionary = head["more"]
	sky_at = Vector2(more["sight"][0], more["sight"][1])
	sky_slides = Vector2(more["sight"][2], more["sight"][3])
	_perch = Vector2(more["perch"][0], more["perch"][1])
	if load("res://scripts/act1/unfinished_fight.gd").UNFINISHED_FIGHT and not cut:
		_plain_field()
	_seen = more["seen"]
	# (he, in the far wall: over it, under everything else)
	var own := _mat(NUMBERS_PLAIN)
	own.set_shader_parameter("tones", _colours([sh[0]["sky"]["night"]]))
	own.set_shader_parameter("dusty", Vector4(dusty.r, dusty.g, dusty.b, dusty.a))
	_him_at = Vector2(sky_more["him"][0], sky_more["him"][1])
	_scaff_at = Vector2(sky_more["scaff"][0], sky_more["scaff"][1])
	for f in ["him0", "him1", "him2", "him3", "scaff"]:
		var s := Sprite2D.new()
		s.centered = false
		s.texture = ImageTexture.create_from_image(_numbers(dir + "shared.solid", sh[1], sh[0][f]["at"]))
		s.material = own
		s.visible = false
		place.add_child(s)
		place.move_child(s, _deep[0].get_index() + 1 + _him.size())
		if f == "scaff":
			_scaff = s
		else:
			_him.append(s)
	_chips = Node2D.new()
	_chips.draw.connect(_draw_chips)
	place.add_child(_chips)
	place.move_child(_chips, _scaff.get_index() + 1)
	_way = Node2D.new()
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	if not (more["marks"] as Array).is_empty():
		_way.position = Iso.to_screen(more["marks"][0][0], more["marks"][0][1])
	_way.visible = not (more["marks"] as Array).is_empty()


const NUMBERS_PLAIN := """
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D tones : filter_nearest;
uniform vec4 dusty = vec4(0.0);
uniform float gloom = 0.0;
void fragment() {
	int n = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	vec3 c = texelFetch(tones, ivec2(n, 0), 0).rgb;
	COLOR = n == 0 ? vec4(0.0) : vec4(mix(c, dot(c, vec3(0.35, 0.45, 0.2)) * dusty.rgb, dusty.a * gloom), 1.0);
}
"""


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


func on_layer(v: int) -> void:
	super(v)
	for n in _him + [_scaff, _chips]:
		n.visibility_layer = v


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
	_step_him(dt)
	if _warp >= 0.0:
		_warp += dt
		if _warp > 0.6:
			_warp = -1.0
	if _way.visible:
		_way.queue_redraw()


## HE, OVER THE PIT: which of his pictures, by how far along the way the hero has come; and what falls from him as it changes.
func _step_him(dt: float) -> void:
	# (the places the way shows him from, each with how much of him is free there: tools/quarry_sight.py)
	var to := maxi(_stage, 0)
	var best := 64.0
	for s in _seen:
		var q: float = hero.world.distance_squared_to(Vector2(s[0], s[1]))
		if q < best:
			best = q
			to = int(s[2])
	if _stage < 0:
		_stage = to
	elif to > _stage and _falls < 0.0:
		_falls = 0.0
	if _falls >= 0.0:
		var was := _falls
		_falls += dt
		if was < 0.45 and _falls >= 0.45:
			_stage = mini(_stage + 1, 3)
			if main.sfx != null:
				main.sfx.play("slam", -17.0)
		if _falls > 2.6:
			_falls = -1.0
	var slid := (sky_at + _mid() * sky_slides).round()
	# (where he himself is on the glass, the far wall is empty)
	var his := Iso.to_screen(_perch.x, _perch.y) - Vector2(0, 160) - _mid()
	var gone := (absf(his.x) < 900.0 and absf(his.y) < 560.0) or _out
	for i in _him.size():
		var s: Sprite2D = _him[i]
		s.visible = i == _stage and not gone
		s.position = _on_far(_him_at, slid)
	var b := sin(_t * 0.9)
	_scaff.visible = not gone and _stage > 0
	# (his chest lifts it: up slowly, held, let go)
	_scaff.position = _on_far(_scaff_at, slid) - Vector2(roundf(b * 0.6), roundf(1.6 + 2.0 * b))
	_him[0].material.set_shader_parameter("gloom", gloom)
	_chips.visible = not gone
	if _chips.visible:
		_chips.position = _on_far(_him_at, slid)
		_chips.queue_redraw()


func _on_far(p: Vector2, slid: Vector2) -> Vector2:
	var wide := float(_deep[0].texture.get_width())
	return (_mid() + Vector2(fposmod(p.x - slid.x + 1100.0, wide) - 1100.0, p.y - slid.y)).round()


func _draw_chips() -> void:
	var stone := [Color("#b2aeb8"), Color("#e0d0b4"), Color("#8090b4")]
	# (a little always trickles from him)
	for i in 5:
		var u := fposmod(_t * 0.23 + _rand(i, 4), 1.0) * 3.0
		if u < 1.0:
			_chips.draw_rect(Rect2(Vector2(190.0 + 110.0 * _rand(i, int(_t * 0.23 + _rand(i, 4))), 150.0 + 190.0 * u * u).round(), Vector2(2, 2)), stone[i % 3])
	if _falls < 0.0:
		return
	# (slabs come away one after another and break on the ledge; dust in torn heaps, that thins from its foot upward)
	for i in 7:
		var u := _falls - 0.08 * i
		if u < 0.0 or u > 0.95:
			continue
		var x := 168.0 + 22.0 * i + 10.0 * _rand(i, 7)
		var y := 214.0 + 30.0 * _rand(i, 8) + 300.0 * u * u
		_chips.draw_set_transform(Vector2(x, minf(y, 400.0)).round(), floorf(u * 5.0) * 0.22 * (1.0 if i % 2 else -1.0))
		_chips.draw_rect(Rect2(-9, -13, 18, 25), stone[0])
		_chips.draw_rect(Rect2(-9, -13, 18, 5), stone[1])
		_chips.draw_rect(Rect2(4, -8, 5, 20), stone[2])
	_chips.draw_set_transform(Vector2.ZERO)
	for i in 46:
		var r := _rand(i, 11)
		var u := _falls - 0.28 - 0.5 * r
		if u < 0.0 or u > 1.4:
			continue
		var s := roundf((14.0 + 30.0 * _rand(i, 12)) * minf(1.0, u * 4.0) * (1.0 - u / 1.5) / 2.0) * 2.0
		var at := Vector2(140.0 + 200.0 * _rand(i, 13) + (r - 0.5) * 60.0 * u, 380.0 - 160.0 * _rand(i, 14) * u).round()
		_chips.draw_rect(Rect2(at - Vector2(s, s * 0.6) / 2.0, Vector2(s, s * 0.6)), [Color("#e6dcc4"), Color("#d2ccc4"), Color("#f0e6cc")][i % 3])


## HE HIMSELF, IN HIS HALL: out of the wall, his hole is there and the sun falls through it;
## HIS NEW FIGHT'S SUN (act1/unfinished_fight.gd): it fills his hall, there from the first and the same to the last. The shade lies along the foot of the walls, and its edge is
## the quarry's rim that throws it: its steps, two or three pines, a crane's arm. A picture a laying (tools/unfinished_sun.ts), laid by tiles from his perch.
const HALL := Rect2i(-16, -14, 34, 41)
## (what each of the hall's nine tones, baked in the shade, is in the sun: which of the same stone's own nine; and how far each number of the picture is from that)
const TO_SUN := [4.0, 4.7, 5.55, 6.15, 6.8, 6.6, 7.0, 7.5, 8.0]
## (and of what stands on it, a cart, a trestle, a heap: their dark sides stay dark and their lit ones are lit, or they are ghosts on the paving)
const TO_SUN_STANDS := [1.0, 2.3, 3.7, 4.9, 6.0, 6.8, 7.4, 7.8, 8.0]
const BEDS := [0.0, -0.55, 0.6, -1.5, -1.9]
var _plain := false


func _hall_sun() -> Image:
	var img: Image = (load(HERE + "sun_" + laying + ".png") as Texture2D).get_image()
	if img.is_compressed():
		img.decompress()
	img.convert(Image.FORMAT_R8)
	return img


static func _sun_rows(night: Array) -> Array:
	var floor_ := _sun_on(night, TO_SUN, 3.4, 1.0)
	return floor_ + _sun_on(night, TO_SUN_STANDS, 0.6, 0.6)


## (`to`: its tones in the sun; `least` of them; `beds`: how much of a bed's own light)
static func _sun_on(night: Array, to: Array, least: float, beds: float) -> Array:
	var out: Array = []
	for b in BEDS.size():
		var row: Array = [night[0]]
		for i in range(1, night.size()):
			var n := (i - 1) - (i - 1) % 9
			# (fire and skulls burn as they burn)
			if n + 9 >= night.size() or n == 11 * 9 or n == 14 * 9:
				row.append(night[i])
				continue
			var u := clampf(to[(i - 1) % 9] + BEDS[b] * beds, least, 8.0)
			var k := mini(int(u), 7)
			var c := Color8(night[1 + n + k][0], night[1 + n + k][1], night[1 + n + k][2]).lerp(Color8(night[2 + n + k][0], night[2 + n + k][1], night[2 + n + k][2]), u - k)
			# (his own hard stone, grey rose, takes some of the honey of the rest; the shade's edge is warm)
			if n == 18:
				var d := Color8(night[1 + k][0], night[1 + k][1], night[1 + k][2]).lerp(Color8(night[2 + k][0], night[2 + k][1], night[2 + k][2]), u - k)
				c = c.lerp(d, 0.7)
			elif n == 16 * 9:
				# (and the yellowest of it a little less so)
				c = c.lerp(Color(c.r, c.g * 0.98, c.b * 1.1), 0.7)
			if b == 4:
				c = c.lerp(Color(0.72, 0.42, 0.42), 0.4)
			row.append([c.r8, c.g8, c.b8])
		out.append(row)
	# (the stone at the end of his hole: day on it, and its courses)
	for c in [[246, 222, 180], [222, 188, 148], [176, 138, 124]]:
		var row: Array = night.duplicate()
		row[1 + 18 + 8] = c
		out.append(row)
	return out


func _plain_field() -> void:
	_plain = true
	whole_things = true
	beam_at = Vector4(floorf(_perch.x) + HALL.position.x, floorf(_perch.y) + HALL.position.y, HALL.size.x, HALL.size.y)
	beam_in = 1.0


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
		if _since >= AFTER and beam_at.z <= 0.0 and not _plain:
			beam_at = Vector4(_perch.x - GIANT.x / 2.0, _perch.y + 0.4, GIANT.x, GIANT.y)
			beam_in = 0.0
		# (it falls in from the cliff's foot outward, in a third of a second)
		beam_in = minf(1.0, beam_in + dt * 3.0)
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
		if not _plain:
			beam_at = Vector4.ZERO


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
