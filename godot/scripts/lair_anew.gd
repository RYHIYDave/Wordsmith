## FLOOR 5 ANEW: THE MINE THAT BECOMES HIS TEMPLE (src/art/lair_mine.ts made it; solid_place.gd draws it: read its head). Behind the prison's one
## switch, PRISON_ANEW, off (`--prisonanew=1`). What only this place has:
##   THE LANTERNS swing on their hooks, each in its own time, and whoever stands near one throws his shadow away from it: as it swings the shadow
##     swings. In the temple the braziers and the rift's cracks throw it the same way.
##   THE RIFT BREATHES: what burns in the cracks and all it lights goes brighter and dimmer, all together, as if something slept under the floor
##     (a few rows of the colours are changed, nothing is drawn for it). While there is a warning on the ground it holds its breath, so that the
##     warning is the brightest thing there.
##   THE POLISHED STONE mirrors him and whoever fights there.
##   TWO DEEPS: under the mine the open pit, under the temple the rows of the bowed; the one goes over into the other as he crosses the threshold.
extends "res://scripts/solid_place.gd"

const HERE := "res://assets/lair_anew/"
const Prison := preload("res://scripts/prison_anew.gd")
const REACH := 6.5
## (how wide a lantern's pool is on the floor, tiles: lair_mine.ts POOL)
const POOL := 4.3
const RIM := 48

var _part := PackedByteArray()
var _part_w := 1
var _rows := {}
var _night: Image
var _now: Image
var _breath := 0.6
var _hush := 0.0
var _bright := 0.0
var _fight := 0.0         # 0 to 1: he is being fought, and the rift burns at half
var _boss = null
var _wide := -1.0          # how long ago the hero came through the threshold, seconds; -1, not now
var _was_part := 0
var _wide_at := Vector2.ZERO
var _deep2: Array = []
var _in_temple := 0.0
var _temple_door := -1
var _way: Node2D
var _warp := -9.0
var _rims: Node2D
var _rim_of := {}         # each lantern's rim, the points of it that lie open on the floor: worked out once
var _hung: Array = []   # the lanterns: [place, height, node, own time]
var _light_at := {}     # what gives light, by cells of eight tiles: [place, height, strength, sort, own time]


static func here(where: String, name: String) -> bool:
	return Prison.ON and where == "floor5" and made(HERE, name)


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	in_shade = Color(0.8, 0.88, 1.16)
	day_shade = in_shade
	deep_far = [0.5, Vector2(300, 40)]
	deep_near = [0.24, Vector2(-289, -96)]
	super(place, back, floor_layer)
	var more: Dictionary = head["more"]
	_part_w = int(more["part"]["w"])
	var runs: Array = more["part"]["runs"]
	for i in range(0, runs.size(), 2):
		var n := PackedByteArray()
		n.resize(int(runs[i + 1]))
		n.fill(int(runs[i]))
		_part.append_array(n)
	var sh: Array = _open(dir + "shared.solid")
	for f in ["far2", "near2"]:
		var s: Polygon2D = _deep[0].duplicate()
		s.texture = ImageTexture.create_from_image(_numbers(dir + "shared.solid", sh[1], sh[0][f]["at"]))
		s.material = _mat(DEEP)
		place.add_child(s)
		place.move_child(s, _deep[1].get_index() + 1 + _deep2.size())
		_deep2.append(s)
	_in_temple = 1.0 if hero != null and part_at(hero.world) == 2 else 0.0
	_temple_door = -1
	for i in main.map.doors.size():
		if str(main.map.doors[i]["kind"]) == "templedoor":
			_temple_door = i
	_way = Node2D.new()
	_way.position = Iso.to_screen(float(main.map.waypoint["x"]), float(main.map.waypoint["y"])) if main.map.get("waypoint") is Dictionary else Vector2.INF
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	_rims = Node2D.new()
	_rims.draw.connect(_draw_rims)
	_flat.add_child(_rims)
	# (the rows that breathe)
	_rows = more["breathes"]
	_night = _tones.get_image()
	_now = _night.duplicate()


## 1 the mine, 2 the temple.
func part_at(w: Vector2) -> int:
	var i := int(w.y) * _part_w + int(w.x)
	return _part[i] if i >= 0 and i < _part.size() else 1


func _process(dt: float) -> void:
	super(dt)
	if hero == null or not is_instance_valid(hero) or _part.is_empty():
		return
	_in_temple = move_toward(_in_temple, 1.0 if part_at(hero.world) == 2 else 0.0, dt / 0.7)
	for i in 2:
		_deep[i].material.set_shader_parameter("shown", 1.0 if _in_temple < 1.0 else 0.0)
		_deep2[i].visible = _in_temple > 0.0
		_deep2[i].position = _deep[i].position
		_deep2[i].material.set_shader_parameter("slid", _deep[i].material.get_shader_parameter("slid"))
		_deep2[i].material.set_shader_parameter("shown", _in_temple)
	_breathe(dt)
	_come_through(dt)
	var mid := _mid()
	for l in _hung:
		var on: bool = absf(l[4].x - mid.x) < 800.0 and absf(l[4].y - mid.y) < 500.0
		l[2].visible = on
		if on:
			l[2].rotation = snappedf(_swing(l[3]) * 0.2, 0.02)
	if _way.position != Vector2.INF and _way.position.distance_squared_to(mid) < 640000.0:
		_way.queue_redraw()
	_rims.queue_redraw()
	_mats_wet()


## How far a lantern has swung, -1 to 1: a long slow swing that dies and is taken up again by the draught.
func _swing(own: float) -> float:
	return sin(_t * 1.9 + own * 40.0) * (0.55 + 0.45 * sin(_t * 0.31 + own * 17.0))


func _open_at(w: Vector2) -> bool:
	return w.x >= 0.0 and w.y >= 0.0 and w.x < main.map.w and w.y < main.map.h and main.map.walk[int(w.y) * main.map.w + int(w.x)] == 1


## THE POOLS SWING WITH THEIR LANTERNS: on the side it swings to, the light runs out a little past the pool's painted rim; on the other the dark
## comes in over it. (The painted rim's own line: src/art/solid/world.ts, a lamp with a hard edge.)
func _draw_rims() -> void:
	var mid := _mid()
	for l in _hung:
		if absf(l[4].x - mid.x) > 900.0 or absf(l[4].y - mid.y) > 560.0:
			continue
		var c: Vector2 = l[0]
		if not _rim_of.has(c):
			var pts: Array = []
			for i in RIM + 1:
				var a := TAU * i / RIM
				var rr := POOL / (1.0 + 0.045 * sin(3.0 * (a + PI) + c.x * 7.0) + 0.03 * sin(7.0 * (a + PI) + c.y * 5.0))
				var n := Vector2.from_angle(a)
				pts.append([rr, n, at_floor(c + n * rr * 0.93).g > 0.22 and at_floor(c + n * rr * 1.1).g < 0.3 and _open_at(c + n * rr * 1.1)])
			_rim_of[c] = pts
		var s := snappedf(_swing(l[3]) * 0.55, 0.05)
		if absf(s) < 0.05:
			continue
		# (it swings across the screen: along x and against y)
		var way := Vector2(0.7071, -0.7071) * s
		var up := Vector2(0, main.map.lift_at(c.x, c.y)) if main != null else Vector2.ZERO
		var P: Array = _rim_of[c]
		for side in [1.0, -1.0]:
			var ok := func(i: int) -> bool: return P[i % RIM][2] and P[i % RIM][1].dot(way) * side > 0.03
			var from := 0
			while from < RIM and ok.call(from):
				from += 1
			var a := PackedVector2Array()
			var b := PackedVector2Array()
			for i in range(from, from + RIM + 1):
				if ok.call(i) and i < from + RIM:
					var p: Array = P[i % RIM]
					var q0: Vector2 = c + p[1] * p[0]
					var q1: Vector2 = c + p[1] * (p[0] + p[1].dot(way))
					a.append(((Iso.to_screen(q0.x, q0.y) - up) / 2.0).round() * 2.0)
					b.append(((Iso.to_screen(q1.x, q1.y) - up) / 2.0).round() * 2.0)
				elif not a.is_empty():
					if a.size() > 2:
						b.reverse()
						a.append_array(b)
						if not Geometry2D.triangulate_polygon(a).is_empty():
							_rims.draw_colored_polygon(a, Color(0.56, 0.37, 0.22, 0.85) if side > 0.0 else Color(0.125, 0.135, 0.235, 0.86))
					a = PackedVector2Array()
					b = PackedVector2Array()


# --- the temple's door, the waypoint ---

func look_data() -> Dictionary:
	var d: Dictionary = super()
	# (its traps are here, so the floor's traps are laid: traps.gd)
	d["traps"] = {"steps": 6, "spots": [], "spikes": []}
	# (and its waypoint: waypoint.gd)
	if main != null and main.map != null and main.map.waypoint is Dictionary:
		d["waypoint"] = {"wx": float(main.map.waypoint["x"]), "wy": float(main.map.waypoint["y"])}
	return d


## Spikes: as they are about to come their points show and tremble; then up through the grid. A plate: up, or trodden down.
func show_trap(i: int, beat: String, k: float, pressed: bool) -> void:
	if beat == "":
		_show("trap%d" % i, 1 if pressed else 0)
	elif beat == "up":
		_show("trap%d" % i, clampi(ceili(k * 6.0), 0, 6))
	else:
		_show("trap%d" % i, (2 if int(_t * 14.0) % 2 == 0 else 1) if beat == "warn" else 0)


## Its unlocking (temple.gd): the first chain falls, the second, then the leaves slide apart into the front.
func show_variant(name: String, k: float) -> void:
	if name == "shaft":
		# (the cage comes down the shaft: slow at the last)
		_show("shaft0", 1 + roundi(12.0 * sqrt(clampf(k, 0.0, 1.0))) if k > 0.0 else 0)
		return
	if name != "temple":
		return
	var t := k * 4.5
	_show("chain0", 1 if t > 0.5 else 0)
	_show("chain1", 1 if t > 1.6 else 0)
	show_door(_temple_door, clampf((t - 2.9) / 1.6, 0.0, 1.0))


func has_variant(name: String) -> bool:
	return name in ["temple", "shaft"]


## A warp on the waypoint: a column of the friend's light.
func play_variant(name: String, from := 0.0, _loop := false) -> void:
	if name in ["warp", "onwarp"]:
		_warp = _t - from


## What is alive in the waypoint's stone: a ring, eight marks in it, and light that goes up.
func _draw_way() -> void:
	if _way.position == Vector2.INF:
		return
	var up := Vector2(0, -0.2 * ZPX)
	var a := 0.7 + 0.3 * sin(_t * 2.2)
	# (the dais in shade, so that it stands out in the brightest light)
	var dark := PackedVector2Array()
	for i in 24:
		dark.append(up + Vector2(cos(TAU * i / 24.0) * 32.0, sin(TAU * i / 24.0) * 16.0))
	_way.draw_colored_polygon(dark, Color(0.03, 0.08, 0.15, 0.82))
	for i in 72:
		var u := TAU * i / 72.0
		var c := Color(0.08, 0.72, 0.86, a) if i % 9 < 7 else Color(0.5, 0.95, 1.0, a)
		_way.draw_rect(Rect2((up + Vector2(cos(u) * 28.0, sin(u) * 14.0)).snapped(Vector2(2, 2)) - Vector2(1, 1), Vector2(4, 2)), c)
	for i in 8:
		var u := TAU * (i + 0.5) / 8.0
		for r in range(8, 22, 3):
			_way.draw_rect(Rect2((up + Vector2(cos(u) * r, sin(u) * r * 0.5)).snapped(Vector2(2, 2)), Vector2(2, 2)), Color(0.06, 0.56, 0.72, a))
	for i in 9:
		var r := _rand(i, 77)
		var u := fposmod(_t * (0.25 + 0.2 * r) + r * 5.0, 1.0)
		_way.draw_rect(Rect2((up + Vector2(cos(r * 40.0) * 26.0, sin(r * 40.0) * 13.0 - u * 58.0)).round(), Vector2(2, 2 if r < 0.5 else 4)), Color(0.16, 0.78, 0.92, (1.0 - u) * 0.95))


# --- the rift ---

func _breathe(dt: float) -> void:
	var held := false
	if monsters != null and _in_temple > 0.0 and monsters.perils != null:
		for p in monsters.perils.list:
			if p is Dictionary and str(p.get("kind", "")) in ["warn", "lane", "fm_shards", "fm_rings", "fm_fire", "fm_circle", "fm_pit"]:
				held = true
				break
	_hush = move_toward(_hush, 1.0 if held else 0.0, dt / 0.25)
	var b := (0.5 + 0.5 * sin(_t * 1.05)) * 0.8 + 0.2 * (0.5 + 0.5 * sin(_t * 2.6 + 1.0))
	b = snappedf(b, 0.04)
	# (HE FIGHTS: it goes down to half and stays there, and under a warning lower still: what he sends is the brightest thing there)
	if _boss == null and monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and m.boss:
				_boss = m
	var fought: bool = is_instance_valid(_boss) and not _boss.dead and not _boss.waits and _boss.world.distance_to(hero.world) < 24.0
	_fight = move_toward(_fight, 1.0 if fought else 0.0, dt / 1.0)
	var k := snappedf(lerpf(lerpf(0.9 + 0.2 * b, 0.6, _hush), lerpf(0.5 + 0.06 * b, 0.44, _hush), _fight), 0.01)
	if is_equal_approx(k, _bright):
		return
	_breath = b
	_bright = k
	for q in [[_rows["rift"], 0]] + [[_rows["glow"][0], 27], [_rows["glow"][1], 36], [_rows["glow"][2], 9], [_rows["glow"][3], 18]]:
		for i in 9:
			var c := _night.get_pixel(int(q[0]) + i, 0)
			# (dimmer it goes to violet, not to grey; what it lies on is never darker for it than where it does not reach: the stuff's own tones begin
			# `q[1]` places before these)
			var own := _night.get_pixel(int(q[0]) - q[1] + maxi(0, i - 2), 0) if q[1] > 0 else Color(0, 0, 0)
			_now.set_pixel(int(q[0]) + i, 0, Color(clampf(c.r * k, own.r, 1.0), clampf(c.g * k * lerpf(k, 1.0, 0.4), own.g, 1.0), clampf(c.b * lerpf(k, 1.0, 0.35), own.b, 1.0)))
	(_tones as ImageTexture).update(_now)


# --- the threshold ---

const WIDE := 0.84

## HE COMES THROUGH THE THRESHOLD: the view draws back a little and up to the two who bear it, stays a breath and comes in again. Nothing stops
## for it, he goes on as he likes; whatever else moves the camera (an entrance, the bag) has the word before it.
func _come_through(dt: float) -> void:
	var cam: Camera2D = hero._cam
	var part := part_at(hero.world)
	if part == 2 and _was_part == 1 and _wide < 0.0 and cam != null and cam.zoom == Vector2.ONE and hero.lean == Vector2.ZERO:
		for w in head["more"]["ways"]:
			var to := Vector2(float(w["a"]) + 1.5, float(w["line"]) + 0.5) if w["alongX"] else Vector2(float(w["line"]) + 0.5, float(w["a"]) + 1.5)
			if to.distance_to(hero.world) < 4.0:
				_wide = 0.0
				_wide_at = Iso.to_screen(to.x, to.y) - Vector2(0, 3.0 * ZPX)
	_was_part = part
	if _wide < 0.0:
		return
	_wide += dt
	var k := smoothstep(0.0, 0.55, _wide) * (1.0 - smoothstep(1.7, 2.7, _wide))
	if _wide >= 2.7 or cam.zoom.x > 1.0 or part != 2 and _wide > 0.6:
		_wide = -1.0 if _wide >= 2.7 or cam.zoom.x > 1.0 else maxf(_wide, 1.7)
		if _wide < 0.0:
			cam.zoom = Vector2.ONE if cam.zoom.x <= 1.0 else cam.zoom
			hero.lean = Vector2.ZERO
			return
	cam.zoom = Vector2.ONE * lerpf(1.0, WIDE, k)
	hero.lean = ((_wide_at - hero.position - Vector2(0, -24)) * 0.55).limit_length(150.0) * k


# --- the light on whoever moves ---

func _lights_near(w: Vector2) -> Array:
	var c := Vector2i((w / 8.0).floor())
	if not _light_at.has(c):
		var out: Array = []
		for l in head["lamps"]:
			var p := Vector2(l[0], l[1])
			if p.distance_to((Vector2(c) + Vector2(0.5, 0.5)) * 8.0) < 16.0:
				out.append([p, float(l[2]), float(l[3]), int(l[4]) if l.size() > 4 else 0, _rand(int(p.x * 7.0), int(p.y * 7.0))])
		_light_at[c] = out
	return _light_at[c]


func _light_one(m, dt: float, seen: Dictionary) -> void:
	var spr: Sprite2D = m._sprite
	if spr == null or not spr.visible or spr.texture == null:
		return
	var id: int = m.get_instance_id()
	seen[id] = true
	var here := at_floor(m.world)
	var pink := here.r > 0.5
	# (warm by a lantern, pink over a crack, else the dark of the place)
	# (his own stand dark on dark stone: in the temple they have more light on them than the floor)
	var want: Color = in_shade.lerp(Color(1.2, 1.13, 1.24), 1.0 if part_at(m.world) == 2 else 0.0) + (Color(0.34, -0.02, 0.2, 0.0) if pink else Color(0.36, 0.2, -0.16, 0.0)) * here.g
	var now: Color = _lit.get(id, want)
	now = now.lerp(want, minf(1.0, dt * 10.0))
	_lit[id] = now
	spr.modulate = Color(now.r, now.g, now.b, spr.modulate.a)
	if not _shades.has(id):
		var two: Array = []
		for i in 2:
			var s := Sprite2D.new()
			_cast.add_child(s)
			two.append(s)
		_shades[id] = two
	# (the lamp that is strongest on him)
	var best := 0.0
	var from := Vector2.ZERO
	var high := 1.5
	for l in _lights_near(m.world):
		var p: Vector2 = l[0]
		if l[3] == 1:
			p += Vector2(0.35, -0.35) * _swing(l[4])
		var d := p.distance_to(m.world)
		# (a lantern's pool has a rim: inside it he throws a shadow, past it none)
		var k: float = clampf((POOL + 0.3 - d) / 0.7, 0.0, 1.0) * 0.8 if l[2] > 3.0 else l[2] / (1.0 + d * d / 7.0) * clampf((REACH + 1.5 - d) / 2.0, 0.0, 1.0)
		if k > best:
			best = k
			from = p
			high = l[1]
	var lift: float = main.map.lift_at(m.world.x, m.world.y) if main != null and main.map != null else 0.0
	var foot := Iso.to_screen(m.world.x, m.world.y) - Vector2(0, lift)
	var home: Transform2D = Transform2D(0.0, -foot) * (_cast.global_transform.affine_inverse() * spr.global_transform)
	for i in 2:
		var s: Sprite2D = _shades[id][i]
		s.visible = spr.modulate.a > 0.5 and (here.b > 0.5 or at_floor(m.world + Vector2(1.2, 1.2)).b > 0.5 if i == 0 else best > 0.12)
		if not s.visible:
			continue
		s.material = _cast_mat(spr, i == 0)
		s.texture = spr.texture
		s.region_enabled = spr.region_enabled
		s.region_rect = spr.region_rect
		s.hframes = spr.hframes
		s.vframes = spr.vframes
		s.frame = spr.frame
		s.offset = spr.offset
		s.centered = spr.centered
		s.flip_h = spr.flip_h
		if i == 0:
			s.self_modulate = Color(lift / 100.0, 1, 1)
			s.transform = _laid(foot, true) * home
			continue
		# (away from the lamp: long where it hangs low or far)
		var away: Vector2 = m.world - from
		var d := maxf(0.4, away.length())
		var long := clampf(d / maxf(0.5, high - 0.7), 0.35, 1.9)
		var to := Iso.to_screen(away.x / d * long, away.y / d * long) / ZPX
		var side := Iso.to_screen(-away.y / d, away.x / d).normalized() * 0.55
		if side.x < 0.0:
			side = -side
		s.self_modulate = Color(lift / 100.0, clampf(best * 1.1, 0.0, 0.72), 1)
		s.transform = Transform2D(side, -to, foot) * home


func _cast_of(sort: int, pal, water: bool) -> ShaderMaterial:
	var m := super(sort, pal, water)
	if not m.has_meta("lair"):
		m.set_meta("lair", true)
		m.set_shader_parameter("every", 1.0)
		m.set_shader_parameter("shade", Vector3(0.09, 0.07, 0.17))
	return m


func _mats_wet() -> void:
	var t := _in_temple
	for k in _cast_mats:
		if k.ends_with("w"):
			_cast_mats[k].set_shader_parameter("wet_by", Vector3(0.45, 0.6, 0.72).lerp(Vector3(0.62, 0.5, 0.72), t))
			_cast_mats[k].set_shader_parameter("wet_and", Vector3(0.02, 0.05, 0.08).lerp(Vector3(0.05, 0.02, 0.09), t))


## (a chest and a keg stand in many lights here: the soft dark under them is enough)
func _prop_shadow(_m: Dictionary) -> void:
	pass


# --- what burns ---

func _make_flames() -> void:
	var all: Array = head["lamps"]
	head["lamps"] = all.filter(func(l): return l.size() < 5)
	super()
	head["lamps"] = all
	for l in all:
		if l.size() < 5 or int(l[4]) != 1:
			continue
		var at := Iso.to_screen(l[0], l[1]) - Vector2(0, float(l[2]) * ZPX)
		# (it turns about its hook, 14 dots over its flame)
		var s := Sprite2D.new()
		s.texture = _sheet
		s.material = _stand_mat
		s.self_modulate = Color(0, 1, 1)
		s.region_enabled = true
		s.region_rect = Rect2(_flame_at + Vector2i(170, 0), Vector2(16, 27))
		s.centered = false
		s.offset = Vector2(-8, 0)
		var hook := (at - Vector2(0, 17)).round()
		var y := (float(l[0]) + float(l[1]) + 0.2) * Iso.HH
		var n := Node2D.new()
		n.position = Vector2(hook.x, y)
		n.set_meta("anew", true)
		s.position = Vector2(0, hook.y - y)
		n.add_child(s)
		stands.add_child(n)
		_hung.append([Vector2(l[0], l[1]), float(l[2]), s, _rand(int(float(l[0]) * 7.0), int(float(l[1]) * 7.0)), hook])


## A miner's lantern, sixteen dots by twenty-six: ring, cap, four wires, the flame behind them (its colours: solid_place.gd LIVE, from the fifth).
func _live(sheet: Image, at: Vector2i) -> void:
	super(sheet, at)
	for q in [[7, 0, 2, 5, 6], [5, 4, 6, 2, 5], [3, 6, 10, 3, 6], [2, 8, 12, 2, 5], [3, 10, 10, 11, 7], [4, 11, 8, 9, 8], [5, 13, 6, 6, 9], [6, 14, 4, 4, 10], [3, 10, 1, 11, 5], [12, 10, 1, 11, 5], [7, 10, 1, 3, 6], [7, 19, 1, 2, 6], [2, 21, 12, 2, 5], [3, 23, 10, 3, 6], [3, 25, 10, 1, 5]]:
		sheet.fill_rect(Rect2i(at.x + 170 + q[0], at.y + q[1], q[2], q[3]), Color8(q[4], 0, 0))


# --- what falls and what rises ---

## In the mine water drips from the dark, and dust hangs round the lanterns; in the temple flakes of light go up out of the cracks.
func _draw_air() -> void:
	var here := Vector2i((hero.world / 8.0).floor())
	var u0 := (_t - _warp) / 0.6
	if u0 >= 0.0 and u0 < 1.0 and _way != null and _way.position != Vector2.INF:
		for c in [[26.0, Color(0.2, 0.7, 0.85, 0.5)], [16.0, Color(0.45, 0.95, 1.0, 0.75)], [7.0, Color(0.95, 1.0, 1.0, 0.95)]]:
			var w: float = roundf(c[0] * (1.0 - u0) / 2.0) * 2.0
			if w > 0.0:
				_air.draw_rect(Rect2(_way.position - Vector2(w, 230.0), Vector2(w * 2.0, 224.0)), c[1])
	var mid := _mid()
	# (DUST comes down out of the giant's cracked shoulder as he goes under)
	var from: Array = head["more"].get("dust", [])
	if from.size() == 3 and Vector2(from[0], from[1]).distance_to(hero.world) < 4.5:
		var at0 := Iso.to_screen(from[0], from[1]) - Vector2(0, float(from[2]) * ZPX)
		for q in 34:
			var r := _rand(q, 211)
			var u := fposmod(_t * (0.55 + 0.35 * r) + r * 11.0, 1.0)
			_air.draw_rect(Rect2(((at0 + Vector2((_rand(q, 212) - 0.5) * (8.0 + 26.0 * u), u * u * float(from[2]) * ZPX)) / 2.0).round() * 2.0, Vector2(2, 2 if q % 3 else 4)), Color(0.86, 0.78, 0.7, 0.75 * (1.0 - u)))
	for cy in range(here.y - 2, here.y + 3):
		for cx in range(here.x - 2, here.x + 3):
			for q in 26:
				var s := cx * 7919 + cy * 104729 + q
				var w := Vector2(cx + _rand(s, 1), cy + _rand(s, 2)) * 8.0
				var at := Iso.to_screen(w.x, w.y)
				if absf(at.x - mid.x) > 680.0 or absf(at.y - mid.y) > 480.0:
					continue
				var f := at_floor(w)
				var r := _rand(s, 3)
				if part_at(w) == 2:
					if f.r > 0.5 and f.g > 0.35:
						var u := fposmod(_t * (0.1 + 0.12 * r) + r * 9.0, 1.0)
						var a := (1.0 - u) * minf(1.0, u * 6.0) * (0.5 + 0.5 * _breath)
						_air.draw_rect(Rect2((at + Vector2(sin(u * 7.0 + r * 30.0) * 7.0, -u * 120.0)).round(), Vector2(2, 2 if r > 0.4 else 4)), Color(1.0, 0.62, 0.78, a))
				elif q < 2 and w.x >= 0.0 and w.y >= 0.0 and w.x < main.map.w and w.y < main.map.h and main.map.walk[int(w.y) * main.map.w + int(w.x)] == 1:
					var z := fposmod(_t * 0.55 + r * 9.0, 1.7) * 5.0
					if z < 4.2:
						_air.draw_rect(Rect2((at - Vector2(0, (4.2 - z) * ZPX)).round(), Vector2(2, 9)), Color(0.75, 0.86, 0.9, 0.75))
					elif z < 5.0:
						var e := (z - 4.2) / 0.8
						_air.draw_rect(Rect2((at + Vector2(-2.0 - 5.0 * e, -4.0 * e)).round(), Vector2(2, 2)), Color(0.75, 0.86, 0.9, 1.0 - e))
						_air.draw_rect(Rect2((at + Vector2(1.0 + 5.0 * e, -5.0 * e)).round(), Vector2(2, 2)), Color(0.75, 0.86, 0.9, 1.0 - e))
				elif f.g > 0.3 and q > 1 and q < 14:
					var u := _t * (0.15 + 0.2 * r) + r * 60.0
					_air.draw_rect(Rect2((at + Vector2(cos(u) * 12.0, sin(u) * 6.0 - 20.0 - 60.0 * _rand(s, 4))).round(), Vector2(2, 2)), Color(1.0, 0.86, 0.56, (0.1 + 0.5 * maxf(0.0, sin(u * 3.0))) * f.g))
	var left: Array = []
	for b in _bits:
		var u: float = _t - b[2]
		if u < b[3]:
			left.append(b)
			var s: float = b[4] * (1.0 + 1.5 * u / b[3])
			_air.draw_rect(Rect2(((b[0] + b[1] * u + Vector2(0, 90.0 * u * u) - Vector2(s, s) / 2.0) / 2.0).round() * 2.0, Vector2(s, s).snapped(Vector2(2, 2))), Color(b[5], b[5].a * (1.0 - u / b[3])))
	_bits = left
