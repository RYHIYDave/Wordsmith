## FLOOR 19 ANEW, THE KEEP (src/art/keep_anew.ts made it; solid_place.gd draws it: read its head). Behind places_anew.gd ON, off (`--placesanew=19`): off,
## nothing here is ever made. What only this place has:
##   ONE GOLD DOOR: what the far lamp lights lies in rows of colour of its own; `lamp` (1 lit, 0 out) goes through them alone (`_shine`). It breathes a little.
##   THE VIGIL (`_vigil`): his knights kneel to the light. As the hero goes by ONE of them turns his head and looks after him, and back to the light.
##   THE KING RISES: his entrance over, his fight begun, the gold sinks to a last ember, and in the dusk one hears them all get up, near ones first. As he
##     falls they go down on their knee again, and the light comes back.
##   THE THRONE'S OWN WALL, higher than all the rest, is not drawn while the hero is in the room behind it.
extends "res://scripts/solid_place.gd"

const Things := preload("res://scripts/things_anew.gd")
const PlacesAnew := preload("res://scripts/places_anew.gd")
const Packed := preload("res://scripts/packed.gd")
const HERE := "res://assets/keep_anew/"
## THE KING'S HALL (26 Dec 2026), off; `--kingshall=1`: the castle by the sea at the end of a day (src/art/keep_hall.ts, keep_glass.ts, keep_rooms.ts). Its map is the same to the tile.
static var KINGS_HALL := false
const HALL_HERE := "res://assets/keep_hall/"
## (how much of the sun is left while the King stands: it goes down toward the water, and the colours on his floor deepen)
const LOW_SUN := 0.5


static func files() -> String:
	return HALL_HERE if KINGS_HALL and made(HALL_HERE, "floor19v2") else HERE


static func by_the_sea() -> bool:
	return files() == HALL_HERE


const LOOKS := "res://assets/looks/"
## (how much of the gold is left while the King stands; how long it takes to sink, and to come back)
const EMBER := 0.4
const SINKS := 2.6
const COMES := 4.0
## (how near he must be for a head to turn, how long it looks, how long before the next)
const SEES := 6.5
const LOOKS_ON := 2.3
const NEXT := 1.8

var _today: Dictionary = {}
var _table: Image
var _night: Array = []
var _rows: Array = []
var lamp := 1.0
var _shown := -1.0
var _kneels: Array = []   # [where, whether he is in the hall, its mover's key, when he does what he is told next, up]
var _turned := -1
var _turn_t := 0.0
var _rest := 1.5
var _risen := false
var _rise_t := 0.0
var _high: Array = []
var _way: Node2D
var _warp := -9.0


static func here(where: String, name: String) -> bool:
	return PlacesAnew.ON.has(19) and where == "floor19" and made(files(), name)


## (the throne, the broken bird and the portcullises by today's own names: act3/keep.gd, act3/gking.gd, boss_cines/gking.gd ask for them)
func look_data() -> Dictionary:
	traps_by_look = true
	_today = JSON.parse_string(Packed.text(LOOKS + laying + ".json"))
	var d: Dictionary = super()
	for k in ["waypoint", "traps", "zones"]:
		if _today.has(k):
			d[k] = _today[k]
	d["variants"] = {}
	for k in _today["variants"]:
		if str(_today["variants"][k].get("kind", "")) in ["port", "bird"]:
			d["variants"][k] = {"kind": _today["variants"][k]["kind"], "at": _today["variants"][k]["at"], "steps": _today["variants"][k]["steps"]}
	_today.erase("items")
	_today.erase("variants")
	return d


## The traps' own pictures, cut out of today's sheet, and it let go again.
func small_pics() -> Array:
	var T: Dictionary = _today.get("traps", {})
	if by_the_sea() and ResourceLoader.exists(HALL_HERE + "small.png"):
		# (the castle by the sea has its own, in its own colours: tools/keep_small.ts)
		var sheet: Texture2D = load(HALL_HERE + "small.png")
		var at: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(HALL_HERE + "small.json"))
		var own := {}
		for pair in [["holes", "hole"], ["spikes", "spike"], ["plate", "plate"]]:
			var names: Array = T.get(pair[0], [])
			for i in names.size():
				var p: Array = at["%s19:%d" % [pair[1], i]]
				own[names[i]] = {"rect": Rect2(p[0], p[1], p[2], p[3]), "anchor": Vector2(p[4], p[5])}
		for k in (T.get("slot", {}) as Dictionary).values():
			own[k] = {"rect": Rect2(0, 0, 1, 1), "anchor": Vector2.ZERO}
		return [sheet, own]
	if Things.THINGS_ANEW:
		return Things.small_pics(19, T)
	var keys: Array = T.get("holes", []) + T.get("spikes", []) + T.get("plate", [])
	var pics: Dictionary = JSON.parse_string(Packed.text(LOOKS + laying + "_pics.json"))
	var out := {}
	var wide := 2
	var high := 2
	for k in keys:
		wide += int(pics[k][2]) + 1
		high = maxi(high, int(pics[k][3]))
	var i := Image.create(wide, high, false, Image.FORMAT_RGBA8)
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
	dir = files()
	by_day = false
	FALL = Vector2(-0.85, 2.9)
	in_shade = Color(0.9, 0.93, 1.12)
	in_light = Color(1.32, 1.16, 0.86)
	night_cast = Vector3(0.10, 0.12, 0.34)
	warm_tint = Color(0.26, 0.1, -0.1, 0.0)
	deep_far = [0.5, Vector2(260, 40)]
	deep_near = [0.26, Vector2(-300, 210)]
	dust = Color(1.0, 0.86, 0.56)
	thrown = Color(0.42, 0.46, 0.74)
	drips = 0.0
	if by_the_sea():
		FALL = Vector2(0.7, 1.45)
		in_shade = Color(0.97, 0.96, 1.05)
		in_light = Color(1.24, 1.17, 1.0)
		night_cast = Vector3(0.24, 0.21, 0.30)
		warm_tint = Color(0.2, 0.09, -0.08, 0.0)
		deep_far = [0.42, Vector2(260, 40)]
		deep_near = [0.36, Vector2(-300, 210)]
		dust = Color(1.0, 0.92, 0.7)
		thrown = Color(0.62, 0.6, 0.66)
	# (which way his crown's shade falls: as every other here)
	load("res://scripts/act3/gking.gd").THROWN = Vector2(0.43, 0.9) if by_the_sea() else Vector2(-0.31, 0.95)
	await super(place, back, floor_layer)
	_table = (_tones as ImageTexture).get_image()
	for i in 256:
		_night.append(_table.get_pixel(i, 0))
	_rows = head["more"]["rows"]
	var n := 0
	for k in head["more"]["kneels"]:
		_kneels.append({"at": Vector2(k[0], k[1]), "hall": int(k[2]) == 1, "key": "vigil%d" % int(k[3]), "up": false, "due": 0.0})
		n += 1
	_way = Node2D.new()
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)


## What stands at a place, for his entrance (look.gd `stands_at`; dots, half the screen's): the throne, the bird.
func stands_at(p: Vector2, tol: float) -> Array:
	var b: Dictionary = main.map.land["keep"]["bird"]
	var bird := Vector2(float(b["x"]), float(b["y"]))
	if (Iso.to_screen(bird.x, bird.y) / 2.0).distance_to(p) <= tol:
		return _movers["bird0"]["steps"][0].duplicate() if _movers["bird0"]["shown"] == 0 else []
	if (Iso.to_screen(bird.x - 2.0, bird.y - 2.1) / 2.0).distance_to(p) <= tol:
		return [_movers["bird0"]["steps"][0][0]]
	return []


func show_variant(name: String, k: float) -> void:
	if name == "bird":
		_show("bird0", 1 if k > 0.0 else 0)
	elif name.begins_with("port"):
		_show(name, clampi(roundi(k * 4.0), 0, 4))
	else:
		super(name, k)


func clear_variant(name: String) -> void:
	if name == "bird":
		_show("bird0", 0)
	elif name.begins_with("port"):
		_show(name, 0)


func has_variant(name: String) -> bool:
	return name in ["bird", "port0", "port1"] or super(name)


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name in ["warp", "onwarp"]:
		_warp = _t - from


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _table == null:
		return
	# (a portcullis shakes in its slot before it falls)
	for k in ["port0", "port1"]:
		var m = _movers.get(k)
		if m != null and m["shown"] == 1:
			for s in m["steps"][1]:
				s.offset.x = float(int(_t * 30.0) % 2) * 2.0 - 1.0 + _off(s)
	_king(dt)
	_shine(dt)
	_vigil(dt)
	var away: bool = hero.world.y < 19.2 and hero.world.x < 56.0
	if by_the_sea():
		_walls_go(dt)
		_sway(dt)
		_glitter()
	else:
		hide_marked(away)
	if away and not by_the_sea():
		for f in fires_near(Iso.to_screen(58.5, 20.2) - Vector2(0, 74), 40.0):
			f.visible = false
	_way.queue_redraw()


var _offs := {}
func _off(s: Sprite2D) -> float:
	var id := s.get_instance_id()
	if not _offs.has(id):
		_offs[id] = s.offset.x
	return _offs[id]


# --- the lamp ---

## Whether the King has risen and stands: his scene over (his entrance keeps its light), his fight on.
func _king(dt: float) -> void:
	var up := false
	if monsters != null and hero.alive:
		for m in monsters.list:
			if is_instance_valid(m) and m.boss and m.kind == "gking" and not m.dead:
				up = m.state != "sleep" and m.state != "idle" and m.cine == null and m.world.distance_to(hero.world) < 30.0 and Rect2(43, 19, 21, 24).has_point(hero.world)
	if _risen and not up and hero.alive and _rise_t < 1.0:
		up = true # (never on and off in one breath)
	_rise_t += dt
	if up != _risen:
		_risen = up
		_rise_t = 0.0
		var near := _kneels.filter(func(k): return k["at"].distance_to(hero.world) < 26.0 if up else bool(k["up"]))
		near.sort_custom(func(a, b): return a["at"].distance_squared_to(hero.world) < b["at"].distance_squared_to(hero.world))
		for i in near.size():
			near[i]["due"] = _t + (1.5 if up else 0.8) + 1.7 * float(i) / maxf(1.0, near.size()) + 0.12 * _rand(i, 5)
			near[i]["up"] = up
		_heard = 0
	var low := LOW_SUN if by_the_sea() else EMBER
	lamp = move_toward(lamp, low if _risen else 1.0, dt * (1.0 - low) / (SINKS if _risen else COMES))


## THE FAR WALLS THAT COME AND GO, as high as a room is, with all that hangs on them: each has a mark, and is gone while he stands where it would hide him (the place's own
## list, keep_rooms.ts GOES: the mark, then from where to where, tiles), in a third of a second.
var _far := {}
var _there := {}
## (the knights' hangings in the hall, one after another along the aisle's wall: where, how high its rod, how low its hem: keep_hall.ts)
const HANGINGS := [[40.0, 27.65, 4.75, 2.15], [40.0, 29.15, 4.75, 2.15], [40.0, 35.05, 4.75, 2.15], [40.0, 36.6, 4.75, 2.15]]
var _cloths := {}
var _fires := {}
var _sways := {}

func _materials() -> void:
	super()
	if by_the_sea():
		# (what stands comes and goes by its own modulate, as in the tomb: prison_anew.gd)
		_stand_mat = _mat(STANDS.replace("varying flat int live;", "varying flat int live;\nvarying flat float there;").replace("live = COLOR.r", "there = COLOR.a; live = COLOR.r").replace(".rgb, a);", ".rgb, a * there);"))


func _piece(p: Array, on: Node2D) -> Sprite2D:
	var s: Sprite2D = super(p, on)
	if by_the_sea() and on == stands and p.size() > 7 and int(p[7]) > 1:
		var tag := int(p[7])
		if not _far.has(tag):
			_far[tag] = []
			_there[tag] = 1.0
		_far[tag].append(s)
		for i in HANGINGS.size():
			if tag == 4 and absf(float(p[6]) - float(HANGINGS[i][0]) - float(HANGINGS[i][1]) - 0.15) < 0.004:
				if not _cloths.has(i):
					_cloths[i] = []
				_cloths[i].append(s)
	return s


func _walls_go(dt: float) -> void:
	var at: Vector2 = hero.world
	if _fires.is_empty():
		# (the fire in the kitchen's great hearth goes with its wall)
		_fires = {7: fires_near(Iso.to_screen(38.62, 60.0) - Vector2(0, 30), 66.0)}
	for k in _far:
		var want := 1.0
		for q in head["more"]["goes"]:
			if int(q[0]) == k and at.x > q[1] and at.x < q[3] and at.y > q[2] and at.y < q[4]:
				want = 0.0
		if _there[k] < 0.5:
			for f in _fires.get(k, []):
				f.visible = false
		if _there[k] == want:
			continue
		_there[k] = move_toward(_there[k], want, dt * 3.2)
		for s in _far[k]:
			s.modulate.a = _there[k]
			s.visible = _there[k] > 0.0


## One of the hall's hangings swings after somebody who goes by (act3/gking.gd): which way along its wall (1, -1), how hard.
func sway(i: int, way: float, hard: float) -> void:
	_sways[i] = {"t": 0.0, "way": way, "hard": hard}


func _sway(dt: float) -> void:
	for i in _sways.keys():
		var q: Dictionary = _sways[i]
		q["t"] = float(q["t"]) + dt
		var t: float = q["t"]
		# (thrown out after him, then to and fro, less and less)
		var a: float = 0.0 if t > 2.6 else -float(q["way"]) * float(q["hard"]) * 0.34 * smoothstep(0.0, 0.16, t) * exp(-t * 1.35) * cos(maxf(0.0, t - 0.16) * 6.2)
		var H: Array = HANGINGS[i]
		for s in _cloths.get(i, []):
			# (each strip of it hangs from its own stretch of the rod)
			var x: float = s.offset.x + s.region_rect.size.x / 2.0
			var rod: float = (float(H[0]) + 0.12 + float(H[0]) + 0.12 - x / 32.0) * 16.0 - float(H[2]) * ZPX
			s.transform = Transform2D(Vector2(1, 0), Vector2(a, 1), Vector2(a * (s.position.y - rod), s.position.y))
		if t > 2.6:
			_sways.erase(i)


## THE SUN ON THE WATER: the three tones its strokes are painted in change about, one after another, four times in a second: it glitters, and nothing is drawn for it.
var _glints := -1

func _glitter() -> void:
	var n := int(_t * 4.0)
	if n == _glints:
		return
	_glints = n
	var row: int = int(head["more"]["sea"])
	for i in 3:
		# (each stroke bright, then fainter, then gone into the back of its swell)
		var at: int = [8, 7, 6, 4][(n + i * 3 + (n / 5) * i) % 4]
		_table.set_pixel(row + 6 + i, 0, _night[row + at])
	# (the glimmer it throws up on his chamber's wall, and the water of the swan's fountain: their nine steps run through one another)
	if head["more"].has("glim"):
		var g: int = int(head["more"]["glim"])
		for i in 9:
			_table.set_pixel(g + i, 0, _night[g + (i + n) % 9])
	(_tones as ImageTexture).update(_table)


## (the day goes down as one goes on: over the wall walk, and over the last terrace, the light has a way of its own: keep_rooms.ts HOURS)
func _fall_at(w: Vector2) -> Vector2:
	if by_the_sea():
		if w.x > 19.0 and w.x < 31.0 and w.y > 81.0 and w.y < 104.0:
			return Vector2(1.72, 0.3)
		if w.x > 42.0 and w.x < 52.0 and w.y > 5.0 and w.y < 17.0:
			return Vector2(0.75, 2.6)
	return super(w)


## THE SUN GOES DOWN as he rises, and comes back as he falls: the rows of colour of what it lights, and of the glass, a step deeper each, no more: every pool stays its window's picture.
func _sinks(k: float) -> void:
	var u := 0.55 * (1.0 - k) / (1.0 - LOW_SUN)
	for row in head["more"]["suns"]:
		for i in 9:
			var c: Color = _night[int(row) + i]
			var low: Color = _night[int(row) + maxi(0, i - 1)]
			_table.set_pixel(int(row) + i, 0, c.lerp(Color(low.r * 0.94, low.g * 0.84, low.b * 0.84), u))
	(_tones as ImageTexture).update(_table)
	in_light = Color(1.24, 1.17, 1.0).lerp(Color(1.12, 1.03, 0.98), u)


## The lamp's rows of colour, as far as it is lit: gold, then what the stone is without it, a little of the ember left in it.
func _shine(_dt: float) -> void:
	var breath := 0.035 * sin(_t * 0.9) + 0.02 * sin(_t * 2.3)
	if by_the_sea():
		if snappedf(lamp, 0.0125) != _shown:
			_shown = snappedf(lamp, 0.0125)
			_sinks(_shown)
		return
	var k := snappedf(clampf(lamp + breath * lamp - 0.035, 0.0, 1.0), 0.0125)
	if k == _shown:
		return
	_shown = k
	for m in _rows:
		if int(m[2]) == int(m[0]):
			continue
		for i in 9:
			var g: Color = _night[int(m[2]) + i]
			var low: Color = _night[int(m[0]) + clampi(i - 2, 0, 8)]
			# (gold, then copper, then hardly more than the stone: never through a grey)
			var copper := Color(g.r * 0.74, g.g * 0.44, g.b * 0.62)
			var out := low.lerp(copper, 0.3)
			_table.set_pixel(int(m[2]) + i, 0, copper.lerp(g, (k - 0.45) / 0.55) if k > 0.45 else out.lerp(copper, k / 0.45))
	# (the windows go with it)
	var w: int = int(_rows[8][0])
	for i in 9:
		_table.set_pixel(w + i, 0, (_night[w + maxi(0, i - 4)] as Color).darkened(0.25).lerp(_night[w + i], k))
	(_tones as ImageTexture).update(_table)
	in_light = Color(1.02, 1.0, 1.08).lerp(Color(1.32, 1.16, 0.86), k)


# --- the vigil ---

var _heard := 0
func _vigil(dt: float) -> void:
	for k in _kneels:
		if k["due"] > 0.0 and _t >= k["due"]:
			k["due"] = 0.0
			_show(k["key"], 2 if k["up"] else 0)
			# (their iron: some of the sounds the game has of a man in plate, the nearest loudest)
			if k["up"] and main != null and _heard < 7:
				_heard += 1
				main.sfx.play(["equip", "f3_chains", "atkShield"][_heard % 3], -9.0 - _heard)
	if _risen or _rise_t < 5.0 and lamp < 0.99:
		_turned = -1
		return
	_turn_t += dt
	if _turned >= 0:
		if _turn_t > LOOKS_ON:
			_show(_kneels[_turned]["key"], 0)
			_turned = -1
			_turn_t = 0.0
			_rest = NEXT
		return
	if _turn_t < _rest or hero.walked == _was_walked:
		_was_walked = hero.walked
		return
	_was_walked = hero.walked
	# (the one he has just gone by: near, and not the one who looked last)
	var best := -1
	var least := SEES
	for i in _kneels.size():
		var d: float = _kneels[i]["at"].distance_to(hero.world)
		if d < least and i != _last:
			best = i
			least = d
	if best >= 0:
		_turned = best
		_last = best
		_turn_t = 0.0
		_show(_kneels[best]["key"], 1)


var _last := -1
var _was_walked := -1.0


# --- the waypoints ---

func _draw_way() -> void:
	var mid := _mid()
	for w in [main.map.waypoint, _onward()]:
		if not (w is Dictionary):
			continue
		var at := Iso.to_screen(float(w["x"]), float(w["y"])) - Vector2(0, 5)
		if at.distance_squared_to(mid) > 640000.0:
			continue
		for i in 64:
			var u := i / 64.0 * TAU
			var a := 0.62 + 0.3 * sin(u * 2.0 + _t * 1.7)
			for r in [[25.0, 1.0], [15.0, 0.7]]:
				if i % 16 < 13 or r[0] < 20.0:
					_way.draw_rect(Rect2((at + Vector2(cos(u) * r[0], sin(u) * r[0] * 0.5)).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(0.16, 0.8, 0.92, a * r[1]))
		for i in 8:
			var u := i / 8.0 * TAU + 0.39
			for q in 4:
				_way.draw_rect(Rect2((at + Vector2(cos(u), sin(u) * 0.5) * (17.0 + q * 2.0)).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(0.4, 0.94, 1.0, 0.75))
		for i in 12:
			var r := _rand(i, 9)
			var u := fposmod(_t * (0.2 + 0.15 * r) + r * 7.0, 1.0)
			_way.draw_rect(Rect2((at + Vector2(cos(r * 40.0) * 26.0, sin(r * 40.0) * 13.0 - u * 58.0)).round(), Vector2(2, 2 if r < 0.5 else 4)), Color(0.4, 0.94, 1.0, (1.0 - u) * 0.95))
		var f := (_t - _warp) / 0.6
		if f >= 0.0 and f < 1.0:
			var wide := 34.0 * sin(PI * f)
			for c in [[1.0, Color("#0e6a80")], [0.72, Color("#22c4d8")], [0.42, Color("#a8fff4")], [0.2, Color.WHITE]]:
				var x: float = roundf(wide * float(c[0]))
				_way.draw_rect(Rect2(at - Vector2(x, 226.0), Vector2(x * 2.0, 226.0)), c[1])


func _onward():
	var w = main.map.ways.get("onward") if main.map.get("ways") is Dictionary else null
	return w if w is Dictionary and w.get("awake", false) else null
