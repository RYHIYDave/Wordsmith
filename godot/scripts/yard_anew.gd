## THE HEADSMAN'S YARD ANEW: floor 2 under the open night sky (src/art/yard_anew.ts made it, yard_deep.ts what lies beyond; solid_place.gd draws
## it: read its head). Behind PRISON_ANEW with floor 1 (`--prisonanew=1`): off, nothing here is ever made. What only this place has:
##   THE WIND: straw and leaves driven over the stones, flames laid over, all one way. RAVENS on the battlements, that fly up as a fight begins.
##   A LANTERN that goes over the far bridge. THE WAYPOINT'S own light.
##   HIS GREAT GALLOWS: its three nooses swing, and their shadows with them, over his ground and over the boards of his scaffold.
##   THE CELL ROW: from outside one great house; while he is inside, the yards rest and its inside is drawn (row_anew.gd).
##   WHAT THE GAME ASKS OF TODAY'S LOOK: where his scaffold and his gate stand (his entrance), the traps' small pictures.
extends "res://scripts/solid_place.gd"

const Things := preload("res://scripts/things_anew.gd")
const HERE := "res://assets/yard_anew/"
const Packed := preload("res://scripts/packed.gd")
const LOOKS := "res://assets/looks/"

var _today := {}
## The cell row's inside (row_anew.gd), a place of its own that wakes while he is in it; null where its file has not been made.
var row = null
var _hid: Array = []
var _slates: Array = []   # [place, speed, thrown at, its own number]
var _indoors := false
var _awake := false
var _warp := -1.0
var _way: Node2D
var _ravens: Array = []   # [node, perch (dots), depth, flown at (-1 sits), its own number]
var _lantern: Node2D
var _far: Image
var _calm := 0.0
var _ropes: Array = []
var _rope_shade: Node2D
var _deck_shade: Node2D
## (for the Headsman's fight, headsman_fight_fx.gd: his great gallows is down, and its ropes with it)
var no_ropes := false
const Yard := preload("res://scripts/headsman_yard.gd")
## THE MOON OVER HIS YARD stands higher than over the rest of the grounds (src/art/yard_anew.ts HIS_FALL, the same): shadows are short there. Through A RENT IN
## THE CLOUDS (`rent`: his great strokes) it falls low, and he throws a long one.
const HIS_FALL := Vector2(0.46, -0.218)
const RENT_FALL := Vector2(1.5, -0.7)
const RENT := Vector2(12.5, 11.0)
var _rent := 0.0
var _his := Rect2()
var _rope_ink := [Color.BLACK, Color.BLACK]
var _dim := Color.WHITE


## His entrance asks where his scaffold and his gate stand (boss_cines/headsman.gd `_piece`); the waypoint and the traps where they are.
func look_data() -> Dictionary:
	traps_by_look = true
	_today = JSON.parse_string(Packed.text(LOOKS + laying + ".json"))
	var d: Dictionary = super()
	for it in _today["items"]:
		var fr = it.get("frames")
		if fr is Array and not fr.is_empty() and str(fr[0]).begins_with("boss gate arch"):
			d["items"].append({"x": it["x"], "y": it["y"], "frames": [fr[0]]})
	# (his yard is wider than today's look has it, its scaffold in the far corner: headsman_yard.gd)
	var R := Yard.room(laying)
	var sc: Vector2 = R.position + Vector2(Yard.said()["scaffold"][0], Yard.said()["scaffold"][1])
	d["items"].append({"x": (sc.x - sc.y) * 16.0, "y": (sc.x + sc.y) * 8.0, "frames": ["the scaffold"]})
	for k in ["waypoint", "traps", "zones"]:
		if _today.has(k):
			d[k] = _today[k]
	if d.get("zones") is Dictionary and d["zones"].get("yard") is Dictionary:
		d["zones"]["yard"]["in"] = {"x0": R.position.x, "y0": R.position.y, "x1": R.end.x, "y1": R.end.y}
	_today.erase("items")
	return d


## The traps' own pictures, cut out of today's sheet, and it let go again.
func small_pics() -> Array:
	var T: Dictionary = _today.get("traps", {})
	if Things.THINGS_ANEW:
		return Things.small_pics(2, T)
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
	# (whoever stands in the moon throws the stones' own shade: blue, it lay there like a puddle)
	night_cast = Vector3(0.16, 0.18, 0.27)
	wind = 3.4
	run = Vector2(900, 200)
	sky_at = Vector2(800, 283)
	sky_slides = Vector2(0.02, 0.015)
	gloom_every = 46.0
	_his = Yard.room(laying)
	beam = _torn()
	await super(place, back, floor_layer)
	# (the ropes' shadows are of the beam's own dark: the cobbles' third tone, in the light and under a cloud)
	var inks := _tones.get_image()
	for i in 2:
		_rope_ink[i] = inks.get_pixel(3, i)
	var lit := inks.get_pixel(6, 0)
	var dim := inks.get_pixel(6, 1)
	_dim = Color(dim.r / lit.r, dim.g / lit.g, dim.b / lit.b)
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
	for h in head["more"]["hung"]:
		var rope := Node2D.new()
		rope.position = Vector2(0, (float(h[0]) + float(h[1]) - 0.2) * Iso.HH)
		rope.set_meta("anew", true)
		stands.add_child(rope)
		rope.draw.connect(_draw_rope.bind(rope, h))
		_ropes.append(rope)
	if not _ropes.is_empty():
		_rope_shade = Node2D.new()
		_rope_shade.draw.connect(_draw_rope_shade.bind(false))
		_cast.add_child(_rope_shade)
		var D = head["more"]["deck"]
		if D != null:
			_deck_shade = Node2D.new()
			_deck_shade.position = Vector2(0, (float(D["x"]) + float(D["y"]) + 3.3 + 0.32) * Iso.HH)
			_deck_shade.set_meta("anew", true)
			_deck_shade.draw.connect(_draw_rope_shade.bind(true))
			stands.add_child(_deck_shade)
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
	if made(HERE, laying + "_row"):
		row = preload("res://scripts/row_anew.gd").new()
		row.main = main
		row.hero = hero
		row.monsters = monsters
		row.stands = stands
		row.loot = loot
		row.laying = laying + "_row"
		row.by_day = false
		place.add_child(row)
		await row.lay(place, back, floor_layer)
		row.rest(true)


## He goes into the cell row, or comes out of it: its inside wakes and the yards rest; or the other way.
func hide_marked(hidden: bool) -> void:
	if row == null:
		super(hidden)
		_indoors = hidden
		return
	if hidden == _indoors:
		return
	_indoors = hidden
	rest(hidden)
	if hidden:
		_hid = []
		for q in _ropes + [_rope_shade, _deck_shade, _lantern, _way] + _ravens.map(func(e): return e[0]):
			if q != null and q.visible:
				q.visible = false
				_hid.append(q)
	else:
		for q in _hid:
			q.visible = true
	row.monsters = monsters
	row.loot = loot
	row.rest(not hidden)
	# (what else lies or stands out in the yards: its traps, what was dropped there)
	for c in main.look.flat_layer.get_children():
		var tr = c.get("traps")
		if tr != null:
			c.visible = not hidden
			for z in tr._traps:
				for s in z["spikes"]:
					s[0].self_modulate.a = 0.0 if hidden else 1.0
	if loot != null and is_instance_valid(loot):
		for d in loot._drops:
			if d.get("node") != null and is_instance_valid(d["node"]) and d.get("at") is Vector2 and not row.dust_in.has_point(d["at"]):
				d["node"].self_modulate.a = 0.0 if hidden else 1.0


## THE CLOUDS OVER THE GROUNDS, as their shadows go over the floor: long torn banks, each reaching right across a yard. No small one by itself, no hole in one, at
## whatever thickness it is asked (a sheet whose lines are only pushed along, never closed). The sky keeps its own.
func _banks() -> Image:
	var W := 768
	var H := 384
	var out := Image.create(W, H, false, Image.FORMAT_L8)
	var push := func(v: float, seeds: int, rough: float) -> float:
		var s := 0.0
		for k in [1, 2, 3, 5, 8, 13, 21, 34, 55]:
			s += sin(TAU * (v * k + _rand(k, seeds))) * pow(float(k), -rough)
		return s
	# (each push along one way is asked of the other alone: so the bank is torn, and never cut in two)
	var by_y := PackedFloat32Array()
	for i in 4096:
		by_y.append(push.call(i / 4096.0, 3, 0.95) * 0.035)
	var by_x := PackedFloat32Array()
	for i in 4096:
		by_x.append(push.call(i / 4096.0, 9, 0.9) * 0.05)
	for y in H:
		for x in W:
			var u := x / float(W)
			var v := y / float(H)
			u += by_y[posmod(int(v * 4096.0), 4096)]
			v += by_x[posmod(int(u * 4096.0), 4096)]
			out.set_pixel(x, y, Color(0.5 + 0.5 * sin(TAU * (2.0 * u + v)), 0, 0))
	return out


func _lay_sky(place: Node2D, back: Node2D, sh: Array) -> void:
	await super(place, back, sh)
	if sky_more.has("at"):
		sky_at = Vector2(sky_more["at"][0], sky_more["at"][1])
	# (WHAT LIES BELOW, src/art/yard_below.ts: a town seen from above; it closes on itself from top to bottom too, so that there is no edge anywhere)
	if sky_more.get("wrapped", false):
		var m: ShaderMaterial = _deep[0].material
		m.shader = m.shader.duplicate()
		m.shader.code = m.shader.code.replace("clamp(int(q.y), 0, s.y - 1)", "(int(q.y) + s.y * 256) % s.y")
	_clouds = await Ahead.aside(_banks)
	_clouds_tex = ImageTexture.create_from_image(_clouds)
	cloudy = 0.72


## What a cloud makes of a light thing that lies there: white where none is.
func under(at: Vector2) -> Color:
	return _dim if under_cloud(at) else Color.WHITE


## A rent in a cloud: one great torn hole, long rags of cloud reaching into it, two small ones beside it. Its edge is hard.
func _torn() -> Image:
	var n := FastNoiseLite.new()
	n.seed = 5
	n.frequency = 0.021
	n.fractal_octaves = 3
	var i := Image.create(256, 256, false, Image.FORMAT_L8)
	for y in 256:
		for x in 256:
			var p := Vector2(x - 128.0, y - 128.0) / 128.0
			var d := maxf(p.length() * 1.02, absf(p.x * 0.8 + p.y * 0.62) * 1.25) + n.get_noise_2d(x, y) * 0.55
			var by := minf((p - Vector2(0.83, -0.62)).length(), (p - Vector2(-0.8, 0.7)).length() * 1.2) + n.get_noise_2d(x + 300, y) * 0.16
			if (d < 0.72 or by < 0.1) and maxf(absf(p.x), absf(p.y)) < 0.98:
				# (one, not white: what cuts the shade is read as the number of a row, solid_place.gd beam_row; white is a row that is not there, and black)
				i.set_pixel(x, y, Color8(1, 1, 1))
	return i


## The clouds torn open over `at` (tiles), so far (0 shut to 1): in it the stones stand bright, whatever cloud lies over the rest.
func rent(at: Vector2, k: float) -> void:
	_rent = k
	if k <= 0.0:
		beam_at = Vector4.ZERO
		return
	# (it opens by jumps, as a cloud tears)
	var s := RENT * (0.4 + 0.6 * ceilf(k * 4.0) / 4.0)
	beam_at = Vector4(at.x - s.x * 0.5, at.y - s.y * 0.5, s.x, s.y)


func _fall_at(w: Vector2) -> Vector2:
	if not _his.grow(1.0).has_point(w):
		return FALL
	# (on whoever stands in it or at its edge: his shadow lies right across it)
	var by := w.distance_to(Vector2(beam_at.x + beam_at.z * 0.5, beam_at.y + beam_at.w * 0.5)) if _rent > 0.0 else INF
	return HIS_FALL.lerp(RENT_FALL, _rent) if by < 5.0 else HIS_FALL


func _light_at(w: Vector2) -> float:
	if not _his.grow(1.0).has_point(w):
		return super(w)
	var k := 0.0
	for z in [0.05, 0.7, 1.3]:
		k += at_floor(w + HIS_FALL * float(z)).r / 3.0
	return k


## How a wall is where a climber comes over it (climber.gd): its front tile and which way in; [] where this laying says nothing of it. (`what` "edge ": where a tower stands on it, how high its edge is.)
func way_over(t: Vector2i, ox: int, what := "") -> Array:
	return (head["more"].get("over", {}) as Dictionary).get("%s%d,%d,%d" % [what, t.x, t.y, ox], [])


## Slates broken off the roof under what slides down it.
func slates(at: Vector2, out: Vector2) -> void:
	var way := Vector2(out.x - out.y, (out.x + out.y) * 0.5) * 60.0
	for i in 2:
		var r := _rand(_slates.size() + int(_t * 97.0), i)
		var q := _rand(int(at.x) + i * 5, int(at.y))
		_slates.append([at + Vector2((r - 0.5) * 34.0, (q - 0.5) * 8.0), way * (0.5 + q) + Vector2((r - 0.5) * 120.0, -70.0 - 90.0 * q), _t, r])
	_burst(at, 2, 30.0)


## The far gate of the cell row so far up (0 to 1): seen from the yard and from within.
func show_gate(up: float) -> void:
	for p in [self, row]:
		if p != null and p._movers.has("gate0"):
			p._show("gate0", roundi(up * (p._movers["gate0"]["steps"].size() - 1)))


func way_woken() -> void:
	_awake = true


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name == "warp":
		_warp = from


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _way == null or rests:
		return
	# (today's floor 2 sets the dark round the glass by where he is, each frame: main.gd, look.gd vignette_now)
	if not _indoors and main != null and main._veil != null:
		main._veil.material.set_shader_parameter("deep", 0.1)
	# (indoors no torch of the yards is seen: the row's own burn there)
	if _indoors:
		for f in _flames:
			f[1].visible = false
	# (somebody goes over the far bridge with a lantern, there and back; behind a nearer tower he is not seen)
	var u := pingpong(_t * 0.012 + 0.12, 1.0)
	var slid := (sky_at + _mid() * sky_slides).round()
	var wide := float(_far.get_width())
	if sky_more.has("walk"):
		# (over the high bridge from rock to rock, seen from above as all else)
		var W: Array = sky_more["walk"]
		var on := Vector2(lerpf(W[0], W[2], 0.06 + 0.88 * u), lerpf(W[1], W[3], 0.06 + 0.88 * u))
		var high := float(_far.get_height())
		_lantern.position = (_mid() + Vector2(fposmod(on.x - slid.x + wide / 2.0, wide) - wide / 2.0, fposmod(on.y - slid.y + high / 2.0, high) - high / 2.0 - 4.0)).round()
		_lantern.visible = not _indoors
	else:
		var B: Array = sky_more["bridge"]
		var on := Vector2(lerpf(B[0] + 12.0, B[1] - 12.0, u), float(B[2]))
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
	if not _ropes.is_empty():
		var h0: Array = head["more"]["hung"][1]
		var near: bool = hero.world.distance_squared_to(Vector2(h0[0], h0[1])) < 900.0 and not _indoors and not no_ropes
		for q in _ropes + [_rope_shade, _deck_shade]:
			if q != null:
				q.visible = near
				if near:
					q.queue_redraw()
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


## What his yard has, for his fight (headsman_fight_fx.gd): his scaffold's middle, his great gallows (its middle, half its length, how high), at which depths
## its pieces stand, how many nooses it has.
func yard_things() -> Dictionary:
	var out := {"hung": (head["more"]["hung"] as Array).size()}
	var Y = head["more"].get("yard")
	if Y != null:
		out["scaffold"] = Vector2(Y["scaffold"][0], Y["scaffold"][1])
		out["gallows"] = Y["gallows"]
		out["depths"] = Y["depths"]
		out["yard"] = Yard.said()
	return out


## The pieces of what stands that stand at depth `d` (tiles, x + y), as they are drawn.
func pieces_at(d: float) -> Array:
	return _own.filter(func(s): return is_instance_valid(s) and absf(s.position.y / Iso.HH - d) < 0.03)


## The points of a noose as it hangs just now: x, y, z of each, and whether it is of the loop.
func _hangs(h: Array) -> Array:
	var a := 0.09 + 0.15 * sin(_t * 1.35 + float(h[1]) * 0.9) + 0.04 * sin(_t * 2.9 + float(h[1]))
	var b := 0.12 * sin(_t * 1.1 + float(h[1]) * 1.7)
	var down := Vector3(sin(a), sin(b), -cos(a) * cos(b))
	var from := Vector3(h[0], h[1], h[2])
	var out: Array = []
	var l := float(h[3])
	var s := 0.0
	while s < l:
		out.append([from + down * s, s > l - 0.24])
		s += 0.055
	var mid := from + down * (l + 0.3)
	for i in 34:
		var u := i * TAU / 34.0
		out.append([mid + Vector3(0, cos(u) * 0.46, 0) - down * (sin(u) * 0.33), true])
	return out


func _draw_rope(node: Node2D, h: Array) -> void:
	var dark := Color("#5c4a42") if not by_day else Color("#8a6c50")
	var lit := Color("#b49c68") if not by_day else Color("#e6cc94")
	for q in _hangs(h):
		var p: Vector3 = q[0]
		var at := (Iso.to_screen(p.x, p.y) - Vector2(0, p.z * ZPX) - node.position).round()
		var w := 6.0 if q[1] else 4.0
		node.draw_rect(Rect2(at - Vector2(w / 2.0, 2), Vector2(w, 4)), dark)
	for q in _hangs(h):
		var p: Vector3 = q[0]
		var at := (Iso.to_screen(p.x, p.y) - Vector2(0, p.z * ZPX) - node.position).round()
		node.draw_rect(Rect2(at - Vector2(3 if q[1] else 2, 2), Vector2(2, 3)), lit)


## Their shadows: where the light through each point comes down, on the ground or on the scaffold's boards, if the moon lies there.
func _draw_rope_shade(boards: bool) -> void:
	var node := _deck_shade if boards else _rope_shade
	var D = head["more"]["deck"]
	var c := Color(0.12, 0.15, 0.31, 1.0) if not by_day else Color(0.33, 0.29, 0.36, 1.0)
	if boards:
		c = Color(0.27, 0.17, 0.25, 1.0) if not by_day else Color(0.42, 0.31, 0.3, 1.0)
	for h in head["more"]["hung"]:
		var pts := _hangs(h)
		for i in pts.size():
			var p: Vector3 = pts[i][0]
			var on := false
			if D != null:
				var z := float(D["z"])
				var w := Vector2(p.x, p.y) + FALL * (p.z - z)
				var gx := int((w.x - float(D["x"])) / 3.4 * int(D["w"]))
				var gy := int((w.y - float(D["y"])) / 3.2 * int(D["h"]))
				on = w.x > float(D["x"]) and w.y > float(D["y"]) and gx < int(D["w"]) and gy < int(D["h"])
				if on and boards and str(D["lit"])[gy * int(D["w"]) + gx] == "1" and not under_cloud(Iso.to_screen(w.x, w.y)):
					_blot(node, Iso.to_screen(w.x, w.y) - Vector2(0, z * ZPX) - node.position, c, pts[i][1])
			if not on and not boards:
				var w := Vector2(p.x, p.y) + HIS_FALL * p.z
				var on_it := Iso.to_screen(w.x, w.y)
				if at_floor(w).r > 0.1 and at_floor(w).b < 0.5:
					_blot(node, on_it, _rope_ink[1 if under_cloud(on_it) else 0], pts[i][1])


func _blot(node: Node2D, at: Vector2, c: Color, loop: bool) -> void:
	var w := 6.0 if loop else 4.0
	node.draw_rect(Rect2((at - Vector2(w / 2.0, 1)).round(), Vector2(w, 3 if loop else 2)), c)


## The waypoint's light let into its stone, cyan: two rings and eight marks; asleep a thread of it, awake breathing; a column of it as he warps.
func _draw_way() -> void:
	var b := (0.72 + 0.28 * sin(_t * 1.8)) if _awake else 0.3
	for i in 72:
		var a := i * TAU / 72.0
		for q in [[0.62, 0.95], [0.31, 0.75]]:
			if (i % 9 == 0 and q[0] > 0.5) or (i % 6 == 0 and q[0] < 0.5):
				continue
			_way.draw_rect(Rect2((Vector2(cos(a) - sin(a), (cos(a) + sin(a)) * 0.5) * 32.0 * float(q[0])).round() - Vector2(1, 3), Vector2(2, 2)), Color(0.36, 0.95, 1.0, b * float(q[1])))
	for i in 8:
		var a := i * TAU / 8.0 + 0.4
		_way.draw_rect(Rect2((Vector2(cos(a) - sin(a), (cos(a) + sin(a)) * 0.5) * 32.0 * 0.46).round() - Vector2(2, 3), Vector2(4, 2)), Color(0.75, 1.0, 1.0, b))
	if _awake:
		for i in 10:
			var u := fposmod(_t * 0.35 + _rand(i, 2), 1.0)
			var a := i * 2.4
			_way.draw_rect(Rect2(Vector2(cos(a) * 24.0, sin(a) * 12.0 - u * 46.0).round(), Vector2(2, 2)), Color(0.6, 1.0, 1.0, 0.8 * (1.0 - u)))
	if _warp >= 0.0:
		var k := 1.0 - absf(_warp / 0.3 - 1.0)
		for x in range(-20, 21, 4):
			var h := roundf((150.0 + 60.0 * _rand(x, int(_t * 20.0))) * k)
			_way.draw_rect(Rect2(x, -h + 10.0, 4, h), Color(0.5, 1.0, 1.0, 0.75 * k * (1.0 - absf(x) / 27.0)))


func _draw_air() -> void:
	super()
	if _indoors:
		return
	var mid := _mid()
	var left: Array = []
	for q in _slates:
		var u: float = _t - q[2]
		if u > 0.85:
			continue
		left.append(q)
		_air.draw_set_transform((q[0] + q[1] * u + Vector2(0, 260.0 * u * u)).round(), floorf(u * 14.0 + q[3] * 6.0) * 0.6, Vector2.ONE)
		_air.draw_rect(Rect2(-6, -4, 12, 7), Color(0.07, 0.10, 0.2))
		_air.draw_rect(Rect2(-5, -3, 10, 4), [Color("#305872"), Color("#44708a"), Color("#6c9098")][int(q[3] * 3.0) % 3])
	_slates = left
	_air.draw_set_transform(Vector2.ZERO)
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
