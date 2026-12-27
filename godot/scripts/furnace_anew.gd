## THE GREAT FURNACE: floor 3, the Stoker's (src/art/great_furnace.ts made it; solid_place.gd draws it: read its head). Behind great_furnace.gd GREAT_FURNACE, off
## (`--greatfurnace=1`): off, nothing here is ever made. What only this place has:
##   THE COALS BREATHE, all of them, in the table of colours alone: what burns lies in four rows of it that wake and dull in turn (coals.ts), so that a slow wave goes
##     through every heap; and what the fire lights lies in rows of its own, which go with it. Nothing is laid over the picture.
##   THE BELLOWS in his hall heave; with each stroke every coal and every mouth flares up and comes down again.
##   WHO STANDS IN A MOUTH'S LIGHT is lit from its side and throws a long shadow away from it.
##   HIS FIGHT'S DARK (stoker_anew_hall.gd) is in the same table: the hall goes dark, the coals burn on.
##   HIS DOOR is a wall of fire: it springs up behind the hero as the fight begins, and dies as he falls; then the mouths burn down, in a wave from the furnace outward.
extends "res://scripts/solid_place.gd"

const Numbered := preload("res://scripts/numbered.gd")
const Great := preload("res://scripts/great_furnace.gd")
const HERE := "res://assets/furnace_anew/"
const STUFFS := 8
const GLOWS := 4
## (one stroke of the bellows, seconds: it opens, is pressed shut, rests)
const STROKE := 5.2
const OPENS := 0.6
const SHUTS := 0.76

var _table: Image
var _table_tex: ImageTexture
var _night: Array = []
var _glow_row := 0
var _mats: Array = []
var _beat := 0.0
var _fans: Array = []
var _hot: Array = []      # [Rect2, height, how strong]: heaps, tubs: sparks, and the light on who stands by them
var _hall := Rect2()
var _plane := 0.0
var _along_x := true
var _centre := 0.0
## (how dark his fight has made the hall, 0 to 1; how far the fire has gone out from the furnace, tiles)
var dusk := 0.0
var _dusk_told := -1.0
var _out := 0.0
var _side_mats := {}

## (the fire gone out, tile by tile, from `dies` outward; its rim flares before it goes)
const LOOKUP := """
uniform vec3 dies = vec3(0.0);
vec3 tone_at(int n, vec2 w, float foot) {
	vec3 c = texelFetch(tones, ivec2(n, 0), 0).rgb;
	if (dies.z > 0.0) {
		vec2 p = floor(vec2(foot / 16.0 + w.x / 32.0, foot / 16.0 - w.x / 32.0) * 0.5) + 0.5;
		float d = distance(p, dies.xy);
		vec3 o = texelFetch(tones, ivec2(n, 1), 0).rgb;
		if (d < dies.z) c = o;
		else if (d < dies.z + 1.8 && distance(c, o) > 0.2) c = min(c * vec3(1.3, 1.22, 1.0), vec3(1.0));
	}
	return c;
}
"""


func _mat(code: String) -> ShaderMaterial:
	if code == NUMBERS or code == STANDS:
		var foot := "at.y" if code == NUMBERS else "deep"
		code = code.replace("texelFetch(tones, ivec2(n, 0), 0).rgb", "tone_at(n, at, %s)" % foot).replace("texelFetch(tones, ivec2(n, ROWS), 0).rgb", "(live > 0 ? texelFetch(tones, ivec2(n, 2), 0).rgb : tone_at(n, at, %s))" % foot)
		if not code.contains("varying vec2 at;"):
			code = code.replace("void fragment()", "varying vec2 at;\nvoid vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\nvoid fragment()")
		var m := super(code.replace("void vertex()", LOOKUP + "void vertex()"))
		_mats.append(m)
		return m
	return super(code)


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	drips = 0.0
	deep_far = [0.62, Vector2(342, 61)]
	deep_near = [0.36, Vector2(-188, 123)]
	await super(place, back, floor_layer)
	var sh: Dictionary = _open(dir + "shared.solid")[0]
	_glow_row = int(sh["rows"]["glow"])
	_night = sh["night"].map(func(c): return Color8(int(c[0]), int(c[1]), int(c[2])))
	_table = Image.create(256, 3, false, Image.FORMAT_RGB8)
	for i in LIVE.size():
		_table.set_pixel(i + 1, 2, LIVE[i])
	_out_line()
	_breathe()
	_table_tex = ImageTexture.create_from_image(_table)
	for m in _mats:
		m.set_shader_parameter("tones", _table_tex)
	for s in _deep:
		s.material.set_shader_parameter("tones", _table_tex)
	var more: Dictionary = head["more"]
	for f in more["fans"]:
		_fans.append({"x": int(f[0]) == 1, "p": float(f[1]), "c": float(f[2]), "half": float(f[3]), "far": float(f[4]), "wide": float(f[5]), "k": float(f[6]), "high": float(f[7]), "from": float(f[8])})
	for r in more["hot"]:
		_hot.append([Rect2(r[0], r[1], r[2] - r[0], r[3] - r[1]), float(r[4]), float(r[5])])
	_hall = Rect2(more["hall"][0], more["hall"][1], more["hall"][2], more["hall"][3])
	_along_x = int(more["face"]) == 1
	_plane = float(more["plane"])
	_centre = float(more["centre"])
	for c in more["chutes"]:
		_chutes.append(c.map(func(q): return Vector3(q[0], q[1], q[2])))
	for q in more["steam"]:
		_steam.append(Vector3(q[0], q[1], q[2]))
	for k in _movers:
		var kind: String = str(k).rstrip("0123456789")
		if kind == "bellows":
			_bellows.append([k, _movers[k]["at"], _movers[k]["steps"].size(), _rand(int(_movers[k]["at"].x), 3) if str(k) != "bellows0" else 0.0])
		elif kind == "sway":
			_sways.append([k, _movers[k]["at"], _rand(int(_movers[k]["at"].x * 3.0), int(_movers[k]["at"].y))])
	_mouths = sh["more"]["mouths"]
	_way = Node2D.new()
	_way.draw.connect(_draw_way)
	_flat.add_child(_way)
	_column = Node2D.new()
	_column.draw.connect(_draw_column)
	stands.add_child(_column)
	_chimneys = Node2D.new()
	_chimneys.draw.connect(_draw_chimneys)
	_deep[1].add_child(_chimneys)
	_find_gate()
	Great.look = self


func _exit_tree() -> void:
	if Great.look == self:
		Great.look = null
	if _eye != Vector2.ZERO and hero != null and is_instance_valid(hero):
		hero.lean = Vector2.ZERO
		hero.set_meta("boss_lean", Vector2.ZERO)


func look_data() -> Dictionary:
	traps_by_look = true
	var d := super()
	if main != null and main.map != null and main.map.waypoint != null:
		d["waypoint"] = {"wx": float(main.map.waypoint["x"]), "wy": float(main.map.waypoint["y"])}
		_way_at = Vector2(d["waypoint"]["wx"], d["waypoint"]["wy"])
	if main != null and main.look != null:
		d["traps"] = _trap_pics(main.look)
	return d


# --- the fire's colours ---

## (a scene's own hand on the fire, boss_cines/stoker.gd: below 0 it is choked, -1 out; above 0 it bursts)
var forced := 0.0
func force(k: float) -> void:
	if absf(k - forced) > 0.01:
		_dusk_told = -1.0
	forced = k


## How far the bellows are open, 0 to 1; and how the fire answers them: up as they are pressed, slowly down again.
func stroke(late := 0.0) -> float:
	var u := fposmod((_t + late) / STROKE, 1.0)
	if _out > 0.0:
		return 0.0
	return smoothstep(0.0, OPENS, u) if u < OPENS else 1.0 - smoothstep(OPENS, SHUTS, u)


func flare() -> float:
	var u := fposmod(_t / STROKE, 1.0)
	return smoothstep(OPENS + 0.02, SHUTS, u) * (1.0 - smoothstep(SHUTS + 0.03, 1.0, u) * 0.75) if u > OPENS else 0.25 * (1.0 - smoothstep(0.0, 0.3, u))


## A row's colour between two of its tones.
func _tone(row: int, k: float) -> Color:
	var a := clampf(k, 0.0, 8.0)
	var i := int(a)
	return _night[row + i].lerp(_night[row + mini(8, i + 1)], a - i)


## The table written anew: what lies in the dark, what the fire lights, what burns.
func _breathe() -> void:
	var up := flare() * (1.0 - absf(minf(forced, 0.0))) + 1.7 * maxf(forced, 0.0) + 5.0 * minf(forced, 0.0)
	var slow := sin(_t * 0.9)
	# (his fight's dark: the stone goes down most, what the fire lights less, the coals not at all)
	var d := maxf(dusk, maxf(0.0, -forced))
	for s in STUFFS:
		var r := 1 + s * 27
		for i in 9:
			_table.set_pixel(r + i, 0, _tone(r, i - 0.22 * d) * lerpf(1.0, 0.93, d))
			_table.set_pixel(r + 9 + i, 0, _tone(r + 9, i + 0.42 * up + 0.08 * slow - 0.1 - 0.4 * d) * (0.95 + 0.09 * up))
			_table.set_pixel(r + 18 + i, 0, _tone(r + 18, i + 0.4 * up + 0.08 * slow - 0.14 - 0.5 * d) * (0.96 + 0.06 * up))
	for p in GLOWS:
		var r := _glow_row + p * 9
		var w := sin(TAU * (_t / 7.0 - p / float(GLOWS)))
		for i in 9:
			var k := 0.3 + 0.7 * i / 8.0
			_table.set_pixel(r + i, 0, _tone(r, i + (0.72 * w + 1.05 * up - 0.35 + 0.1 * _rand(int(_t * 12.0), p)) * k))


## The fire out: what it lit is as the stone beside it, with the last of an ember in it; the coals black, a dull red deep in them.
func _out_line() -> void:
	for i in _night.size():
		_table.set_pixel(i, 1, _night[i])
	for s in STUFFS:
		var r := 1 + s * 27
		for q in 2:
			for i in 9:
				# (whatever step of the light it was: one floor again, no stain of the light left on it)
				var k := i * 1.15 if i < 3 else 3.55 + (i - 3) * (0.16 if q == 0 else 0.1)
				_table.set_pixel(r + 9 * (q + 1) + i, 1, _tone(r, k).lerp(Color(0.3, 0.12, 0.1), 0.07))
	for p in GLOWS:
		for i in 9:
			_table.set_pixel(_glow_row + p * 9 + i, 1, [Color8(24, 15, 20), Color8(30, 16, 21), Color8(38, 18, 22), Color8(50, 20, 24), Color8(70, 23, 25), Color8(98, 27, 26), Color8(130, 34, 26), Color8(160, 46, 26), Color8(188, 66, 32)][i])


## (stoker_anew_hall.gd) How dark his fight makes the hall.
func fight_dusk(k: float) -> void:
	dusk = k


# --- the fire dies with him ---

var _dying := -1.0
const DIES_AFTER := 0.7
const DIES_FAST := 9.0


## From the furnace outward, tile by tile, after he has fallen (`at_once`: he lay already as the hero came).
func burn_down(at_once := false) -> void:
	if _dying < 0.0:
		_dying = 99.0 if at_once else 0.0


func _going_out(dt: float) -> void:
	if _dying < 0.0:
		return
	_dying += dt
	_out = maxf(0.0, _dying - DIES_AFTER) * DIES_FAST
	var o := Vector2(_centre, _plane) if _along_x else Vector2(_plane, _centre)
	for m in _mats:
		m.set_shader_parameter("dies", Vector3(o.x, o.y, minf(_out, 900.0)))


func out_at(w: Vector2) -> bool:
	return _out > 0.0 and w.distance_to(Vector2(_centre, _plane) if _along_x else Vector2(_plane, _centre)) < _out


# --- the burst (boss_cines/stoker.gd) ---

## Fire that stands out of the great mouth and falls back into it: `k` 0 to 1, how far.
var burst := 0.0
var _burst_node: Node2D
func burst_out(k: float) -> void:
	burst = k
	if _burst_node == null:
		_burst_node = Node2D.new()
		var at := Vector2(_centre, _plane + 1.6) if _along_x else Vector2(_plane + 1.6, _centre)
		_burst_node.position = Iso.to_screen(at.x, at.y)
		_burst_node.draw.connect(_draw_burst)
		stands.add_child(_burst_node)
	_burst_node.visible = k > 0.01
	_burst_node.queue_redraw()


## A tongue of fire: torn, leaning, broad at its foot.
static func _tongue(c: Node2D, at: Vector2, wide: float, tall: float, lean: float, n: int, col: Color) -> void:
	var L := PackedVector2Array()
	var R := PackedVector2Array()
	for i in 6:
		var u := i / 5.0
		var w := wide * pow(1.0 - u, 0.75) * (0.72 + 0.5 * _rand(n + i * 3, 1)) * (0.0 if i == 5 else 1.0)
		var p := at + Vector2(lean * u * u + (_rand(n + i, 2) - 0.5) * wide * 0.7 * u, -tall * u)
		L.append((p - Vector2(w, 0)).round())
		R.append((p + Vector2(w * (0.8 + 0.4 * _rand(n + i, 3)), 0)).round())
	R.reverse()
	L.append_array(R.slice(1))
	if Geometry2D.triangulate_polygon(L).size() > 0:
		c.draw_colored_polygon(L, col)


func _draw_burst() -> void:
	var c := _burst_node
	var along := Iso.to_screen(1, 0) if _along_x else Iso.to_screen(0, 1)
	var out := (Iso.to_screen(0, 1) if _along_x else Iso.to_screen(1, 0))
	var beat := int(_t * 14.0)
	for deep in 4:
		var col: Color = [Color("#a02c1c"), Color("#e8561c"), Color("#ffa23c"), Color("#fff0c0")][deep]
		var far: float = [1.0, 0.86, 0.66, 0.42][deep] * burst
		for i in 11:
			var u := (i - 5) / 5.0
			var n := i * 13 + deep * 41 + beat * 7
			var tall := (70.0 + 130.0 * _rand(n, 5)) * far * (1.15 - 0.55 * u * u)
			var at := along * u * (2.1 - 0.25 * deep) + out * (1.4 * far * (0.3 + 0.7 * _rand(n, 6))) - Vector2(0, 18)
			_tongue(c, at, (24.0 - 3.0 * deep) * (0.5 + 0.5 * far), tall, (_rand(n, 7) - 0.5) * 60.0, n, col)


# --- his door ---

var _gate := -1
var _gate_at := Vector2.INF
var _gate_x := true
var _gate_shut := 0.0
var _gate_low := 0.0
var _fire_wall: Node2D


func _find_gate() -> void:
	if main == null or main.map == null:
		return
	for i in main.map.doors.size():
		var d: Dictionary = main.map.doors[i]
		if d["kind"] == "bossgate":
			_gate = i
			_gate_at = Vector2(d["middle"]["x"], d["middle"]["y"])
			_gate_x = bool(d["alongX"])
	if _gate < 0:
		return
	_fire_wall = Node2D.new()
	_fire_wall.position = Vector2(0, (_gate_at.x + _gate_at.y + 0.35) * Iso.HH)
	_fire_wall.draw.connect(_draw_fire_wall)
	stands.add_child(_fire_wall)


func has_door(i: int) -> bool:
	return i == _gate or super(i)


func show_door(i: int, open: float) -> void:
	if i != _gate or i < 0:
		super(i, open)


## HIS DOOR, which nobody else minds (doors.gd leaves it alone: portal_run.gd gateless): open as the hero comes; once his fight or his entrance has begun and the hero is
## well inside, the fire springs up behind him; it dies as he falls, and stands open again if the hero does.
const SPRINGS := 0.22
const SINKS := 0.9
var barred := false
func _mind_door(dt: float) -> void:
	if _gate < 0 or main == null or main.map == null:
		return
	var he: bool = _he != null and is_instance_valid(_he) and not _he.dead
	var on: bool = he and hero.alive and (_he.cine != null or (_he.state != "sleep" and not _he.waits)) and not (_he.has_meta("arrival") and is_instance_valid(_he.get_meta("arrival")) and _he.cine == null)
	if on and not barred and not _hall.grow(-1.2).has_point(hero.world):
		on = false
	if on != barred:
		barred = on
		for t in main.map.doors[_gate]["tiles"]:
			main.map.walk[int(t)] = 0 if on else 1
			main.map.shut[int(t)] = 1 if on else 0
		# (whoever stands in it as it springs is outside)
		var way := (_gate_at - _hall.get_center()).normalized() * Vector2(0.0 if _gate_x else 1.0, 1.0 if _gate_x else 0.0)
		for m in monsters.list if on else []:
			if is_instance_valid(m) and not m.dead and m != _he and main.map.doors[_gate]["tiles"].has(floori(m.world.y) * main.map.w + floori(m.world.x)):
				m.world = main._free_near(_gate_at + way.sign() * 1.4)
		if main.sfx != null:
			main.sfx.play("wsn_fire_up" if on else "gate_fire_out", -3.0)
	_gate_shut = move_toward(_gate_shut, 1.0 if barred else 0.0, dt / (SPRINGS if barred else SINKS))


## THE EYE STAYS IN HIS HALL while the fight is on: with the hero in a near corner half the picture would be the night outside, so it leans his hall's way, as far as he
## stays well in the picture; when it is over it goes back to him.
const EYE_IN := 6.5
const EYE_FAR := Vector2(210, 118)
var _eye := Vector2.ZERO
func _eye_in(dt: float) -> void:
	var on: bool = barred and hero.alive and _he != null and is_instance_valid(_he) and _he.cine == null
	if not on and _eye == Vector2.ZERO:
		return
	var want := Vector2.ZERO
	if on:
		var w: Vector2 = hero.world.clamp(_hall.position + Vector2(1.5, 1.5), _hall.end - Vector2(EYE_IN, EYE_IN))
		want = (Iso.to_screen(w.x, w.y) - Iso.to_screen(hero.world.x, hero.world.y)).clamp(-EYE_FAR, EYE_FAR)
	_eye = _eye.lerp(want, 1.0 - exp(-dt * (2.4 if on else 1.6)))
	if not on and _eye.length() < 0.6:
		_eye = Vector2.ZERO
	hero.lean = _eye.round()
	hero.set_meta("boss_lean", hero.lean)


## Torn sheets of flame from pier to pier, three deep, taller than a man: they leap up out of the sill, and sink back into it.
func _draw_fire_wall() -> void:
	var c := _fire_wall
	var along := Iso.to_screen(1, 0) if _gate_x else Iso.to_screen(0, 1)
	if along.x < 0.0:
		along = -along
	var o := Iso.to_screen(_gate_at.x, _gate_at.y) - c.position
	var beat := int(_t * 10.0)
	var k := _gate_shut
	# (in a near wall it stands between the eye and the fight: once it has sprung up it burns low there, a knee high, and hides nobody)
	if (_gate_at.x + _gate_at.y) > _hall.get_center().x + _hall.get_center().y and barred:
		_gate_low = move_toward(_gate_low, 1.0, 0.02)
	elif not barred and k <= 0.02:
		_gate_low = 0.0
	k *= lerpf(1.0, 0.36, _gate_low)
	for deep in 4:
		var col: Color = [Color("#a02c1c"), Color("#ee6420"), Color("#ffb044"), Color("#fff0c0")][deep]
		var high: float = [104.0, 80.0, 54.0, 26.0][deep] * k * (1.0 + 0.55 * sin(PI * k)) * (1.0 + 0.12 * flare())
		var many: int = [9, 9, 8, 7][deep]
		for i in many:
			var u := ((i + 0.5) / many * 2.0 - 1.0) * 1.36
			# (each tongue its own time: it leaps, thins, and leaps again)
			var n := i * 17 + deep * 71 + int((_t * 7.0 + _rand(i, deep) * 5.0)) * 5
			var tall := high * (0.45 + 0.75 * _rand(n, 4)) * (1.0 - 0.16 * absf(u))
			_tongue(c, (o + along * u + Vector2(0, 7 - deep * 2)).round(), 13.0 - 2.0 * deep, tall, (_rand(n, 6) - 0.5) * 22.0, n + beat, col)


# --- each frame ---

func _process(dt: float) -> void:
	super(dt)
	if _table == null or _table_tex == null or hero == null or not is_instance_valid(hero) or _under == null:
		return
	if _warp >= 0.0:
		_warp += dt
	if _way_at != Vector2.INF and hero.world.distance_squared_to(_way_at) < 700.0:
		_way.queue_redraw()
		_column.queue_redraw()
	for b in _bellows:
		if b[1].distance_squared_to(hero.world) < 1600.0:
			_show(b[0], roundi(stroke(b[3] * STROKE) * (b[2] - 1)))
	for c in _sways:
		if c[1].distance_squared_to(hero.world) < 1600.0:
			_show(c[0], clampi(roundi(2.0 + 2.0 * sin(_t * 0.9 + c[2] * 6.3)), 0, 4))
	_going_out(dt)
	_watch_him()
	_mind_door(dt)
	_eye_in(dt)
	_beat -= dt
	if _beat <= 0.0 or absf(dusk - _dusk_told) > 0.02:
		_beat = 1.0 / 12.0
		_dusk_told = dusk
		_breathe()
		_table_tex.update(_table)
	if _fire_wall != null:
		_fire_wall.visible = _gate_shut > 0.02 and Iso.to_screen(_gate_at.x, _gate_at.y).distance_squared_to(_mid()) < 1.0e6
		if _fire_wall.visible:
			_fire_wall.queue_redraw()
	_chimneys.queue_redraw()
	for k in _fires_seen.keys():
		if not _shades.has(k):
			_fires_seen[k].queue_free()
			_fires_seen.erase(k)


## He falls: the fire goes with him.
var _he = null
var _looked := false
func _watch_him() -> void:
	if monsters == null or _dying >= 0.0:
		return
	if _he == null:
		for m in monsters.list:
			if is_instance_valid(m) and m.kind == "stoker" and not m.dead:
				_he = m
				_looked = true
				return
		# (a floor come back to after he fell: cold)
		if _t > 2.0 and not _looked and main != null and Great.laid:
			burn_down(true)
		return
	if not is_instance_valid(_he) or _he.dead:
		burn_down()


func show_variant(name: String, k: float) -> void:
	if name == "warp":
		_warp = k


func play_variant(name: String, from := 0.0, _loop := false) -> void:
	show_variant(name, from)


func has_variant(name: String) -> bool:
	return name == "warp"


# --- the waypoint: cyan, the friend's ---

var _way: Node2D
var _column: Node2D
var _way_at := Vector2.INF
var _warp := -1.0
const CYAN := [Color("#0f5f78"), Color("#22b8d0"), Color("#7af8f0"), Color("#e8fffc")]


## The groove of the plate full of light: dashes that go round it, and its heart.
func _draw_way() -> void:
	if _way_at == Vector2.INF:
		return
	var o := Iso.to_screen(_way_at.x, _way_at.y) - Vector2(0, 2)
	for i in 48:
		var a := TAU * i / 48.0
		var k := fposmod(i / 12.0 - _t * 0.45, 1.0)
		var w := Vector2(cos(a), sin(a)) * 0.67
		_way.draw_rect(Rect2((o + Iso.to_screen(w.x, w.y) - Vector2(2, 1)).round(), Vector2(5, 3)), CYAN[0] if k < 0.35 else CYAN[1] if k < 0.8 else CYAN[2])
	for i in 32:
		var a := TAU * i / 32.0
		if i % 4 != 3:
			var w := Vector2(cos(a), sin(a)) * 0.4
			_way.draw_rect(Rect2((o + Iso.to_screen(w.x, w.y) - Vector2(1, 1)).round(), Vector2(3, 2)), CYAN[1 if fposmod(i / 8.0 + _t * 0.6, 1.0) < 0.6 else 2])
		if i % 4 == 0:
			for r in 3:
				var w := Vector2(cos(a), sin(a)) * (0.47 + 0.055 * r)
				_way.draw_rect(Rect2((o + Iso.to_screen(w.x, w.y) - Vector2(1, 1)).round(), Vector2(2, 2)), CYAN[1])
	for r in 3:
		_way.draw_rect(Rect2((o - Vector2(8 - r * 2, 4 - r)).round(), Vector2(16 - r * 4, 8 - r * 2)), CYAN[r + (1 if sin(_t * 2.2) > 0.4 and r == 2 else 0)])


## Motes that rise from it; as he goes or comes by it, a column of blades of light (0.6 s).
func _draw_column() -> void:
	if _way_at == Vector2.INF:
		return
	_column.position = Vector2(0, (_way_at.x + _way_at.y + 0.05) * Iso.HH)
	var o := Iso.to_screen(_way_at.x, _way_at.y) - _column.position
	for i in 9:
		var u := fposmod(_t * (0.25 + 0.2 * _rand(i, 1)) + _rand(i, 2), 1.0)
		var a := TAU * _rand(i, 3) + _t * 0.4
		var at := o + Vector2(cos(a) * 24.0, sin(a) * 12.0 - 70.0 * u)
		_column.draw_rect(Rect2(at.round(), Vector2(2, 3)), Color(CYAN[2 if u < 0.6 else 1], 1.0 if u < 0.7 else 0.5))
	if _warp >= 0.0 and _warp < 0.6:
		var k := sin(PI * _warp / 0.6)
		for i in 9:
			var x := (i - 4) * 7.0
			var h := (150.0 + 90.0 * _rand(i, int(_t * 20.0))) * k
			_column.draw_rect(Rect2((o + Vector2(x - 2, 10 - absf(x) * 0.1 - h)).round(), Vector2(3 + (i % 3) * 2, h)), Color(CYAN[3 if i % 3 == 1 else 2 if i % 2 == 0 else 1], 0.85))


# --- a trap's pieces, for traps.gd: its spikes step by step, the glint in its holes, a plate trodden down ---

var _pieces: Image
func _trap_pics(look) -> Dictionary:
	var I := Image.create(256, 128, false, Image.FORMAT_RGBA8)
	var pics := {}
	var dark := Color("#241c22")
	var mid := Color("#6a5a5c")
	var lit := Color("#d8ccc0")
	# (the holes are in the floor itself: at rest nothing; before they rise a glint of ember in each)
	pics["h0"] = {"rect": Rect2(0, 0, 1, 1), "anchor": Vector2.ZERO}
	for a in 3:
		for b in 3:
			var q := Iso.to_screen((a - 1) / 3.0, (b - 1) / 3.0) + Vector2(32, 16)
			I.fill_rect(Rect2i(int(q.x) - 2, int(q.y) - 1, 5, 3), Color("#e0561e"))
			I.fill_rect(Rect2i(int(q.x) - 1, int(q.y), 3, 1), Color("#ffd98a"))
	pics["h1"] = {"rect": Rect2(0, 0, 64, 32), "anchor": Vector2(32, 16)}
	for k in 7:
		var h := 4 + k * 4
		var x := 70 + k * 10
		for y in h:
			var w := 1 if y < h * 0.3 else 2 if y < h * 0.65 else 3
			I.fill_rect(Rect2i(x + 4 - w, 34 - h + y, w, 1), lit)
			I.fill_rect(Rect2i(x + 4, 34 - h + y, w, 1), mid)
			I.fill_rect(Rect2i(x + 4 + w, 34 - h + y, 1, 1), dark)
		pics["s%d" % k] = {"rect": Rect2(x, 0, 9, 35), "anchor": Vector2(4, 34)}
	# (a dart's plate: raised, and trodden flush)
	for k in 2:
		var o := Vector2i(150 + k * 50, 0)
		for y in 24:
			var half := (y + 1) * 2 if y < 12 else (24 - y) * 2
			I.fill_rect(Rect2i(o.x + 24 - half, o.y + y + (3 if k else 0), half * 2, 1), Color("#6e4038") if k == 0 else Color("#2a181c"))
			I.fill_rect(Rect2i(o.x + 24 - half, o.y + y + (3 if k else 0), 2, 1), Color("#dca888") if k == 0 else Color("#54302e"))
			if y >= 12 and k == 0:
				I.fill_rect(Rect2i(o.x + 24 - half, o.y + y + 1, half * 2, 3), Color("#3a1e20"))
		pics["p%d" % k] = {"rect": Rect2(o.x, 0, 48, 30), "anchor": Vector2(24, 15 if k == 0 else 12)}
	pics["none"] = {"rect": Rect2(250, 120, 1, 1), "anchor": Vector2.ZERO}
	look._sheet = ImageTexture.create_from_image(I)
	look._pics = pics
	var spots: Array = []
	for a in 3:
		for b in 3:
			spots.append([(a - 1) / 3.0, (b - 1) / 3.0])
	return {"holes": ["h0", "h1"], "spikes": ["s0", "s1", "s2", "s3", "s4", "s5", "s6"], "plate": ["p0", "p1"], "slot": {"x": "none", "y": "none"}, "spots": spots, "steps": 7}


# --- whoever moves in this light ---

## The side of him that looks to the fire: whatever of him has nothing beside it that way, in two flat steps.
const FROM_SIDE := """
shader_type canvas_item;
render_mode unshaded, blend_add;
uniform sampler2D pal : filter_nearest;
uniform int sort = 0;
uniform vec2 to = vec2(1.0, 0.0);
uniform float strong = 1.0;
float solid(sampler2D t, vec2 uv) { vec4 c = texture(t, uv); if (sort == 3) return step(0.5, texelFetch(pal, ivec2(int(c.r * 255.0 + 0.5), textureSize(pal, 0).y > 1 ? int(c.a * 255.0 + 0.5) : 0), 0).a); return sort > 0 ? (c.r > 0.001 ? 1.0 : 0.0) : step(0.5, c.a); }
void fragment() {
	if (solid(TEXTURE, UV) < 0.5) discard;
	float a = 1.0 - solid(TEXTURE, UV + to * 2.0 * TEXTURE_PIXEL_SIZE), b = 1.0 - solid(TEXTURE, UV + to * 6.0 * TEXTURE_PIXEL_SIZE);
	float k = max(a * 0.62, b * 0.24);
	COLOR = vec4(vec3(1.0, 0.5, 0.16) * k * strong, 1.0);
}
"""
var _fires_seen := {}


func _mat_for(spr: Sprite2D, code: String, all: Dictionary, own: String) -> ShaderMaterial:
	var pal = Numbered.list(spr.material)
	# (or a list that goes with the sheet itself: ink.gd)
	var own_list: Texture2D = InkArt.sheet_of(Twins.thrown(spr)).get_meta(&"ink_list") if pal == null and InkArt.listed(Twins.thrown(spr)) else null
	var key := own + ("p" if pal != null else str(own_list.get_instance_id()) if own_list != null else "")
	if not all.has(key):
		var m := ShaderMaterial.new()
		m.shader = Shader.new()
		m.shader.code = code
		m.set_shader_parameter("sort", 1 if pal != null else 3 if own_list != null else 0)
		if own_list != null:
			m.set_shader_parameter("pal", own_list)
		# (it reads the places itself: ink.gd)
		m.set_meta(&"looks_up", true)
		all[key] = m
	return all[key]


static func _same(s: Sprite2D, spr: Sprite2D) -> void:
	s.texture = Twins.thrown(spr)
	s.region_enabled = spr.region_enabled
	s.region_rect = spr.region_rect
	s.hframes = spr.hframes
	s.vframes = spr.vframes
	s.frame = spr.frame
	s.offset = spr.offset
	s.centered = spr.centered
	s.flip_h = spr.flip_h



## (how the fire's light colours a figure, by its steps)
const TINTS := [Color(0.94, 0.88, 0.94), Color(1.08, 0.92, 0.84), Color(1.2, 1.0, 0.84), Color(1.28, 1.08, 0.88), Color(1.34, 1.16, 0.94)]


## The strongest light on a place: [how strong (its step), where it comes from on the floor, how high it burns]; the step from the floor's own picture.
func fire_at(w: Vector2) -> Array:
	var best := 0.0
	var from := Vector2.ZERO
	var high := 1.0
	for f in _fans:
		var u: float = (w.x if f["x"] else w.y) - f["c"]
		var d: float = (w.y if f["x"] else w.x) - f["p"]
		if d < -0.6 or d > f["far"]:
			continue
		var t: float = maxf(0.0, d) / f["far"]
		var side: float = (f["half"] + maxf(0.0, d) * f["wide"]) * sqrt(maxf(0.0001, 1.0 - t * t * t))
		if absf(u) > side:
			continue
		var k: float = f["k"] * (1.0 - t * 0.7)
		if k > best:
			best = k
			var a: float = f["c"] + clampf(u * 0.35, -f["half"] * 0.55, f["half"] * 0.55)
			from = Vector2(a, f["p"] - 0.5) if f["x"] else Vector2(f["p"] - 0.5, a)
			high = f["from"] + f["high"] * 0.45
	if best <= 0.0:
		for h in _hot:
			var r: Rect2 = h[0]
			if r.grow(0.9).has_point(w):
				return [1.0, r.get_center(), maxf(1.2, h[1])]
	return [best, from, high]


func _light_one(m, dt: float, seen: Dictionary) -> void:
	var spr: Sprite2D = m._sprite
	if spr == null or not spr.visible or spr.texture == null:
		return
	var id: int = m.get_instance_id()
	seen[id] = true
	var step := roundf(at_floor(m.world).g * 4.0) if not out_at(m.world) else 0.0
	var want: Color = TINTS[clampi(int(step), 0, 4)]
	if step > 0.0:
		want = want.lerp(TINTS[mini(4, int(step) + 1)], 0.35 * flare())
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
	var on_floor: Sprite2D = _shades[id][1]
	var glow: Sprite2D = _fires_seen.get(id)
	for s in [_shades[id][0], on_floor, glow]:
		if s != null:
			s.visible = false
			s.texture = null
	if spr.modulate.a <= 0.5 or step < 0.5:
		return
	var F := fire_at(m.world)
	if F[0] <= 0.0:
		return
	var lift: float = main.map.lift_at(m.world.x, m.world.y) if main != null and main.map != null else 0.0
	var foot := Iso.to_screen(m.world.x, m.world.y) - Vector2(0, lift)
	var home: Transform2D = Transform2D(0.0, -foot) * (_cast.global_transform.affine_inverse() * spr.global_transform)
	var way: Vector2 = m.world - F[1]
	# (the farther from the mouth, the longer: three times his own height at the most)
	var far := clampf(way.length() / (F[2] * 3.2), 0.5, 1.9)
	if way.length() > 0.05 and not (m != hero and _aloft(m) and not _sat(m)):
		way = way.normalized()
		var across := Iso.to_screen(-way.y, way.x) / 45.25
		if across.x < 0.0:
			across = -across
		_same(on_floor, spr)
		on_floor.material = _cast_mat(spr, false)
		on_floor.material.set_shader_parameter("shade", Vector3(0.1, 0.045, 0.06))
		on_floor.self_modulate = Color(0.5 + lift / 100.0, 1, 1)
		on_floor.transform = Transform2D(across, -Iso.to_screen(way.x * far, way.y * far) / ZPX, foot) * home
		on_floor.visible = true
	if glow == null:
		glow = Sprite2D.new()
		spr.add_child(glow)
		_fires_seen[id] = glow
	_same(glow, spr)
	glow.material = _mat_for(spr, FROM_SIDE, _side_mats, str(id))
	var side := Iso.to_screen(F[1].x - m.world.x, F[1].y - m.world.y).normalized()
	if spr.flip_h:
		side.x = -side.x
	glow.material.set_shader_parameter("to", side)
	glow.material.set_shader_parameter("strong", (0.35 + 0.2 * step) * (0.88 + 0.22 * flare()))
	glow.visible = true


# --- what goes up ---

var _chutes: Array = []
var _bellows: Array = []
var _sways: Array = []
var _steam: Array = []
var _mouths: Array = []
var _chimneys: Node2D
## (a load down the chute: every so many seconds)
const LOAD := 13.0


## Sparks off a heap: white, orange, dull red as they die; many with a stroke of the bellows.
func _sparks(c: Rect2, z0: float, n: int, seed: int, tall: float, mid: Vector2) -> void:
	var o := Iso.to_screen(c.get_center().x, c.get_center().y)
	if absf(o.x - mid.x) > 800.0 or absf(o.y - mid.y) > 560.0 or out_at(c.get_center()):
		return
	for i in n:
		var r := _rand(seed * 31 + i, 1)
		var life := 1.3 + 1.5 * _rand(seed * 31 + i, 2)
		var run := _t / life + r * 7.0
		var u := fposmod(run, 1.0)
		var turn := int(floorf(run))
		var p := c.position + Vector2(0.15 + 0.7 * _rand(seed + i * 7, turn), 0.15 + 0.7 * _rand(seed + i * 11, turn + 5)) * c.size
		var z := z0 + tall * (1.0 - (1.0 - u) * (1.0 - u)) * (0.45 + 0.55 * r)
		var at := Iso.to_screen(p.x, p.y) + Vector2(sin(u * 9.0 + r * 40.0) * (3.0 + 9.0 * u), -z * ZPX)
		var col := Color("#fff0c0") if u < 0.16 else Color("#ffb04a") if u < 0.46 else Color("#f0682a") if u < 0.76 else Color("#8e2a2a")
		var big := 3.0 if u < 0.3 and r > 0.55 else 2.0
		_air.draw_rect(Rect2(at.round(), Vector2(big, big)), col)


func _draw_air() -> void:
	var mid := _mid()
	for i in _hot.size():
		_sparks(_hot[i][0], _hot[i][1], int(3 + 4 * _hot[i][2]), i + 1, 2.6 + _hot[i][2], mid)
	for i in _fans.size():
		var f: Dictionary = _fans[i]
		var r := Rect2(f["c"] - f["half"], f["p"] - 0.6, f["half"] * 2.0, 1.4) if f["x"] else Rect2(f["p"] - 0.6, f["c"] - f["half"], 1.4, f["half"] * 2.0)
		_sparks(r, f["from"] + 0.3, int(6 + 3 * f["k"]), i + 60, 2.0 + f["high"], mid)
	for i in _chutes.size():
		_draw_load(mid, _chutes[i], i)
	for q in _steam:
		_draw_steam(q, mid)
	super()


## A LOAD OF COAL comes down the chute into the hill: it slides, falls, bursts in sparks and rolls.
func _draw_load(mid: Vector2, _chute: Array, n: int) -> void:
	if out_at(Vector2(_chute[1].x, _chute[1].y)):
		return
	var o := Iso.to_screen(_chute[1].x, _chute[1].y) - Vector2(0, _chute[1].z * ZPX)
	if absf(o.x - mid.x) > 800.0 or absf(o.y - mid.y) > 640.0:
		return
	var t := fposmod(_t + n * 4.7, LOAD)
	var way := Vector2(_chute[1].x - _chute[0].x, _chute[1].y - _chute[0].y).normalized()
	if t > 3.2:
		return
	for i in 26:
		var u := t - 0.045 * i - 0.05 * _rand(i, 4)
		if u < 0.0:
			continue
		var p: Vector3
		var burning := _rand(i, 5) > 0.45
		var dy := (_rand(i, 6) - 0.5) * 0.8
		if u < 0.55:
			p = _chute[0].lerp(_chute[1], u * u / 0.3025)
			p.x -= dy * way.y
			p.y += dy * way.x
		else:
			# (down onto the hill, then its own way over it and to rest)
			var v := u - 0.55
			var a := _rand(i, 7) * TAU
			var fall: float = _chute[1].z - _chute[2].z
			var down := minf(1.0, v / 0.26)
			var roll := clampf((v - 0.26) / 0.7, 0.0, 1.0)
			roll = 1.0 - (1.0 - roll) * (1.0 - roll)
			if v > 1.5:
				continue
			p = Vector3(_chute[1].x + cos(a) * 1.9 * roll, _chute[1].y + sin(a) * 1.9 * roll, _chute[1].z - fall * down * down - 1.5 * roll + 0.25 * absf(sin(roll * 7.0)) * (1.0 - roll))
		_lump((Iso.to_screen(p.x, p.y) - Vector2(0, p.z * ZPX)).round(), roundf(3.0 + 5.0 * _rand(i, 8)), int(_rand(i, 9) * 4.0 + (u * 9.0 if u < 1.5 else 0.0)), burning)
	if t > 0.7 and t < 2.4:
		var c := Iso.to_screen(_chute[2].x, _chute[2].y) - Vector2(0, _chute[2].z * ZPX)
		for i in 44:
			var v := t - 0.75 - 0.5 * _rand(i, 11)
			if v < 0.0 or v > 0.9:
				continue
			var a := (_rand(i, 12) - 0.5) * 2.6
			var at := c + Vector2(sin(a) * 210.0 * v, -cos(a) * 190.0 * v * (0.4 + 0.6 * _rand(i, 13)) + 230.0 * v * v)
			_air.draw_rect(Rect2(at.round(), Vector2(3, 3) if i % 3 == 0 else Vector2(2, 2)), Color("#fff0c0") if v < 0.2 else Color("#ffb04a") if v < 0.5 else Color("#e0561e"))


## Steam off a trough of black water: a few soft heaps with an edge, that come up, lean, and are gone.
func _draw_steam(q: Vector3, mid: Vector2) -> void:
	var o := Iso.to_screen(q.x, q.y) - Vector2(0, q.z * ZPX)
	if absf(o.x - mid.x) > 760.0 or absf(o.y - mid.y) > 460.0:
		return
	for i in 6:
		var u := fposmod(_t * 0.23 + i / 6.0 + q.x * 0.37, 1.0)
		var r := (5.0 + 11.0 * u) * (1.0 - 0.55 * u * u)
		var at := (o + Vector2(sin(u * 5.0 + i * 1.7) * 7.0 + 12.0 * u, -52.0 * u)).round()
		var a := 0.42 * minf(1.0, u * 6.0) * (1.0 - u)
		for k in 3:
			var s := r * (1.0 - 0.28 * k)
			_air.draw_rect(Rect2((at - Vector2(s, s * (0.42 + 0.2 * k)) - Vector2(0, 2.0 * k)).round(), Vector2(s * 2.0, s * (0.84 + 0.4 * k)).round()), Color(0.72, 0.67, 0.68, a * 0.5))


## A lump as it falls: a broken block, its upper face lighter, what looks down aglow; `turn`: which way up it is just now.
const LUMPS := [[Vector2(-1, -0.2), Vector2(-0.3, -0.9), Vector2(0.7, -0.7), Vector2(1, 0.1), Vector2(0.4, 0.8), Vector2(-0.6, 0.7)], [Vector2(-0.9, -0.5), Vector2(0.2, -1), Vector2(0.95, -0.3), Vector2(0.75, 0.6), Vector2(-0.2, 0.9), Vector2(-1, 0.3)],
	[Vector2(-0.7, -0.8), Vector2(0.5, -0.8), Vector2(1, 0.3), Vector2(0.2, 0.8), Vector2(-0.9, 0.5), Vector2(-1, -0.1)], [Vector2(-1, 0.0), Vector2(-0.5, -0.8), Vector2(0.4, -0.95), Vector2(1, -0.2), Vector2(0.6, 0.7), Vector2(-0.5, 0.85)]]
func _lump(at: Vector2, s: float, turn: int, burning: bool) -> void:
	var L: Array = LUMPS[posmod(turn, 4)]
	var whole := PackedVector2Array(L.map(func(q): return (at + q * s).round()))
	_air.draw_colored_polygon(whole, Color("#1c1417"))
	var mid := (at + Vector2(0.05, -0.05) * s).round()
	_air.draw_colored_polygon(PackedVector2Array([whole[0], whole[1], whole[2], mid]), Color("#4a3c3c"))
	if burning:
		_air.draw_colored_polygon(PackedVector2Array([whole[3], whole[4], whole[5], mid]), Color("#f0762a"))
		_air.draw_colored_polygon(PackedVector2Array([whole[4], whole[5], (mid + whole[4]) / 2.0]), Color("#ffc866"))


## Outside, in the night: a chimney here and there lets its sparks go, slowly, and they lean with the wind.
func _draw_chimneys() -> void:
	var slid: Vector2 = (_mid() * (1.0 - float(deep_near[0])) + deep_near[1]).round()
	for i in _mouths.size():
		if i % 3 == 1:
			continue
		var m: Array = _mouths[i]
		var p := Vector2(fposmod(float(m[0]) - slid.x + 768.0, 1536.0) - 768.0, fposmod(float(m[1]) - slid.y + 384.0, 768.0) - 384.0)
		if absf(p.x) > 700.0:
			continue
		for k in 7:
			var run := _t * (0.16 + 0.09 * _rand(i * 7 + k, 1)) + _rand(i * 7 + k, 2) * 5.0
			var u := fposmod(run, 1.0)
			var at := p + Vector2((_rand(k, int(run) + i) - 0.5) * float(m[2]) + 34.0 * u * u + sin(u * 11.0 + k) * 4.0, -78.0 * u)
			_chimneys.draw_rect(Rect2(at.round(), Vector2(2, 2)), Color("#d8742c") if u < 0.4 else Color("#93391f") if u < 0.75 else Color("#4a2320"))


## (no pale dust here: what floats is spark)
func _motes_of(_c: Vector2i) -> Array:
	return []
