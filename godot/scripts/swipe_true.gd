## THE SWIPE IS THE SHEET THE BLADE SWEEPS. It is laid from the blade's own root and tip in every picture shown (swing_path.gd): its front edge is the blade
## where it is painted now, its tail where the blade was LIFE seconds ago; it begins with the blow and ends where the blade ends, runs the way it runs, leans as it
## leans, and lies behind him where the blade is behind him. OFF till the owner's yes; `--swipetrue=1` turns it on for a run (main.gd). PICTURES ONLY: what a blow
## strikes, when, how hard and how far are the rules' own and untouched.
##   seen()    hero.gd tells it which picture of which list he is shown in, each frame: everything follows from that, whatever his pace
##   ghost()   the same sheet swept by somebody who is not there (the Twin's second cut, an echo, a reflection): fx.gd
##   floor_way()   the places of the floor under the blade's tip in the blow, for what the words strew along it: fx.gd
## THE TRUE REACH: where the rules reach further than the painted sword the sheet flies out past the blade's tip along the blade's own line, in FLY seconds.
## Painted: assets/attacks/swipe.png (tools/attack_sheets.ts) says where it tears; sheet.gdshader draws it in the game's dots; the colours are a row of TONES.
extends Node2D

const Path := preload("res://scripts/swing_path.gd")
const L := preload("res://scripts/fx_looks.gd")
const Moves := preload("res://scripts/warrior_moves.gd")
const Iso := preload("res://scripts/iso.gd")
const Kit := preload("res://scripts/attack_kit.gd")

static var ON := false

## How long the sheet hangs behind the blade, and in how long it reaches as far as the blow does (seconds).
const LIFE := 0.16
const FLY := 0.06
## Never further out than so many times the painted blade.
const FURTHEST := 2.2
## Its outer edge, once the blade has passed, a sixth past the tip at least; and where the blade cuts straight at the eye, or along its own length, the sheet is
## never thinner than so many dots: a blade has a breadth, and the air it tears more.
const PAST := 1.16
const THIN := 17.0
## A lunge's wake: how far to either side it opens, and how long it hangs.
const WAKE := 32.0
const WAKE_LIFE := 0.34
## How many dots of the way the burn map is long.
const LONG := 230.0
## Pieces out along the blade (each is before him or behind him by itself).
const BANDS := 3
const Z_FRONT := 53
## The rows of colours, each from the blade itself to its last shred.
const TONES := {
	"cyan": ["#ffffff", "#e6fffb", "#9df6f2", "#3fd9e8", "#22b4d6", "#167fb4", "#12528e", "#122f66"],
	"echo": ["#d8fff6", "#a4f0e2", "#66d2c8", "#3aa8a8", "#2a8088", "#205f6c", "#184452", "#122c3c"],
	"power": ["#ffffff", "#fff6dc", "#ffe6a0", "#ffc860", "#f49a3c", "#c8642c", "#8a3c28", "#4c2028"],
	"wind": ["#ffffff", "#f0fff4", "#c8f6d8", "#8ee6b4", "#5cc496", "#3a9478", "#28665c", "#1a4044"],
	"fire": ["#ffffff", "#fff4c0", "#ffd860", "#ff9c2c", "#ee5c1c", "#b43018", "#6c1c1c", "#34141c"],
	"frost": ["#ffffff", "#f0faff", "#c8ecff", "#92d2fa", "#5ca8ec", "#3c78cc", "#2c4c98", "#1e2c60"],
	"lightning": ["#ffffff", "#fffff0", "#ffffa8", "#fff060", "#e8c83c", "#8e9ad8", "#4c5cb0", "#28306c"],
	"poison": ["#ffffff", "#f6ffd0", "#dcf070", "#b4cc24", "#84a01c", "#587618", "#385018", "#202e18"],
	"leech": ["#ffffff", "#ffe4e4", "#ffa8a8", "#ee5a5a", "#c02c3c", "#8a1c34", "#58142c", "#300e20"],
	# (FIRE_ANEW, attack_kit.gd: a sheet of fire, his own edge cyan; the painted fires' eight tones; its light on the floor; stone, from white hot to cold)
	"sail": ["#fffbe6", "#fffbe6", "#ffe98a", "#ffc23a", "#ff8a1e", "#d8481a", "#5c2a2c", "#4a3c48"],
	"blaze": ["#fffbe6", "#ffe98a", "#ffc23a", "#ff8a1e", "#e84a14", "#96221a", "#2c1a26", "#d8481a"],
	"light": ["#ffb04a66", "#ff8a2e4c", "#e8541c38", "#c03a1828", "#0e0a1290", "#0e0a1260", "#0e0a1230", "#00000000"],
	"stone": ["#ffe98a", "#ff8a1e", "#c03a18", "#5e2a30", "#3a2c3a", "#241a28", "#120c16", "#0a0710"],
	"volatile": ["#ffffff", "#f8e8ff", "#dcb4ff", "#b47cf4", "#8a4cd8", "#6434a8", "#442474", "#281644"],
}
const NAMES := ["cyan", "echo", "power", "wind", "fire", "frost", "lightning", "poison", "leech", "volatile", "sail", "blaze", "light", "stone"]

static var _tones: ImageTexture
static var _mat: ShaderMaterial

## One stroke: the places the blade has been, on the screen as they were (he may walk on), each with the moment it was there.
class Stroke:
	var clip
	var side := 0
	var row := 0
	var k := 1.0
	var last := 0
	var over := false
	## (a lunge, the blade going along its own length: the wake of its point, a cone that opens behind it along his flight; `at` where he was at each place)
	var thrust := false
	## (a sheet of fire: it hangs longer, rises, rolls over and goes out as soot)
	var fire := false
	var life := LIFE
	## (where he stood when the last place was laid: he is carried on between two pictures, and the blade with him)
	var feet := Vector2.ZERO
	var at := PackedVector2Array()
	var seed_u := 0.0
	var r := PackedVector2Array()
	var t := PackedVector2Array()
	var out := PackedVector2Array()
	var nr := PackedFloat32Array()
	var nt := PackedFloat32Array()
	var born := PackedFloat32Array()
	var u := PackedFloat32Array()
	var fly := PackedFloat32Array()

var h
var clock := 0.0
var strokes: Array[Stroke] = []
## The lines of wind that leave the blade: {at, way (dots a second), born, life, long, broad, row}.
var winds: Array = []
var _now: Stroke = null
var _pic := [-1, 0, 0]
var _list := -1
var _back: Node2D
var _front: Node2D
## (the same two for a sheet of fire: attack_kit.gd)
var _fire_back: Node2D
var _fire_front: Node2D
## (for the check: the front edge as it was last drawn, on the screen)
var edge := []


static func ready_up() -> void:
	if _mat != null:
		return
	var img := Image.create(8, 16, false, Image.FORMAT_RGBA8)
	for y in NAMES.size():
		for x in 8:
			img.set_pixel(x, y, Color(TONES[NAMES[y]][x]))
	_tones = ImageTexture.create_from_image(img)
	_mat = ShaderMaterial.new()
	_mat.shader = load("res://scripts/sheet.gdshader")
	_mat.set_shader_parameter("burn", load("res://assets/attacks/swipe.png"))
	_mat.set_shader_parameter("tones", _tones)


## His swipe, made when it is first wanted.
static func of(hero) -> Node2D:
	if hero.swipe == null:
		hero.swipe = new()
		hero.swipe.h = hero
		hero.add_child(hero.swipe)
		hero.move_child(hero.swipe, 0)
	return hero.swipe


## He is shown in picture `i` of `list`, from `side`.
static func seen(hero, list: int, side: int, i: int) -> void:
	if hero.cls == "warrior":
		of(hero)._pic = [list, side, i]


## (after him, each frame: a child goes after its parent)
func _process(dt: float) -> void:
	var p := _pic
	_pic = [-1, 0, 0]
	if not ON:
		if not strokes.is_empty():
			clear()
		return
	shown(p[0], p[1], p[2], dt)


func _init() -> void:
	ready_up()
	_back = Node2D.new()
	_front = Node2D.new()
	_front.z_as_relative = false
	_front.z_index = Z_FRONT
	_fire_back = Node2D.new()
	_fire_front = Node2D.new()
	_fire_front.z_as_relative = false
	_fire_front.z_index = Z_FRONT
	for n in [_back, _fire_back, _fire_front, _front]:
		n.material = Kit.material() if n == _fire_back or n == _fire_front else _mat
		add_child(n)


## Whether this hero's swipe is his blade's own: what fx.gd asks before it leaves the old one out.
static func covers(hero) -> bool:
	return ON and hero != null and is_instance_valid(hero) and hero.get("swipe") != null and str(hero.cls) == "warrior" and not Path.of(group_of(hero)).is_empty()


static func group_of(hero) -> String:
	var a: String = hero.arms()
	if a != "":
		return "warrior-" + a
	return "warrior-moves" if hero.art != null and hero.art.moves else "warrior"


## Which of his three moves a list is seen in.
func _move(list: int) -> int:
	return 2 if list == 39 or list == 45 else (1 if list == 44 or list == 41 or (list == 20 and h.arms() == "hammer") else 0)


## The row of colours a move's words give its sheet: the blade's own light where they leave it its plain look.
func row_of(i: int, second := false, echo := false) -> int:
	if second or echo:
		return NAMES.find("echo")
	var el := str(h.loadout.r(i)["element"])
	if el in ["fire", "frost", "lightning", "poison"]:
		return NAMES.find(el)
	var w: Array = h.loadout.wfronts(i)
	for pair in [["power", "power"], ["swift", "wind"], ["leech", "leech"], ["volatile", "volatile"], ["poison", "poison"]]:
		if w.has(pair[0]):
			return NAMES.find(pair[1])
	return 0


## How far this move's blow reaches by the rules, in tiles; 0 where it is no matter of the blade's length.
func _reach(i: int) -> float:
	var r: Dictionary = h.loadout.r(i)
	var def: Dictionary = h.Words.skill(h.loadout.id(i))
	if i == 0 and not def.has("spot"):
		return float(def.get("range", h.STRIKE["reach"])) * float(r["size"])
	if i == 1 and h.arms() == "":
		return float(def.get("radius", h.WHIRL["radius"])) * float(r["size"])
	return 0.0


func _stroke(clip, side: int, row: int, reach: float) -> Stroke:
	var s := Stroke.new()
	s.clip = clip
	s.side = side
	s.row = row
	s.seed_u = randf()
	s.fire = Kit.ON and NAMES[row] == "fire"
	if s.fire:
		s.row = NAMES.find("sail")
		s.life = Kit.SAIL
	# (how much longer than the painted blade the blow is: measured where it is furthest out)
	var far := 0.0
	for k in clip.places():
		var v: Vector3 = clip.point(k, 1, side)
		far = maxf(far, Vector2(v.x, v.y).length() / clip.tile)
	s.k = clampf(reach / maxf(far, 0.1), PAST, FURTHEST)
	return s


## The blade at place `k` of its path, `feet` where he stands on the screen, at the moment `when`.
func _put(s: Stroke, k: int, feet: Vector2, when: float) -> void:
	var c = s.clip
	var r3: Vector3 = c.point(k, 0, s.side)
	var t3: Vector3 = c.point(k, 1, s.side)
	var b3: Vector3 = c.point(k, 2, s.side)
	# (its line made longer, never into the floor)
	var far := s.k
	if t3.z < r3.z and s.k > 1.0:
		far = clampf(maxf(r3.z, 0.0) / (r3.z - t3.z), 1.0, s.k)
	var o3 := r3 + (t3 - r3) * far
	var r2: Vector3 = c.seen(r3)
	var t2: Vector3 = c.seen(t3)
	var o2: Vector3 = c.seen(o3)
	var body: float = c.seen(b3).z
	var t := feet + Vector2(t2.x, t2.y)
	var n := s.t.size()
	var gone := s.t[n - 1].distance_to(t) if n > 0 else 0.0
	s.u.append(s.u[n - 1] + gone / (LONG * 3.0 if s.thrust else LONG) if n > 0 else s.seed_u)
	s.r.append(feet + Vector2(r2.x, r2.y))
	s.t.append(t)
	s.at.append(feet)
	if n > 0 and gone > 1.0 and not s.thrust:
		var line := t + Vector2(o2.x - t2.x, o2.y - t2.y) - s.r[n]
		var on := (t - s.t[n - 1]).normalized()
		var thick := line.cross(on)
		# (a blade of fire throws it wider: a cut seen edge on is as big a fire as any)
		var thin := 46.0 if s.fire else THIN
		if absf(thick) < thin:
			# (to the side it leans to already, or up)
			var up := Vector2(-on.y, on.x) if thick < -0.5 or (absf(thick) <= 0.5 and on.x < 0.0) else Vector2(on.y, -on.x)
			o2 += Vector3(up.x, up.y, 0.0) * (thin - absf(thick))
	s.out.append(feet + Vector2(o2.x, o2.y) - t)
	s.nr.append(r2.z - body)
	s.nt.append(t2.z - body)
	s.born.append(when)
	if n > 0:
		var secs := maxf(when - s.born[n - 1], 0.001)
		var quick := gone / secs
		if s.fire:
			if quick > 700.0 and k % 2 == 0 and h.fx != null and is_instance_valid(h.fx) and when <= clock + 0.001:
				h.fx.kit.swept(s.r[n].lerp(t, randf_range(0.5, 1.05)), (t - s.t[n - 1]).normalized(), at_floor(s, t3, feet))
				if k % 6 == 0:
					h.fx.kit.lick(t, (t - s.t[n - 1]).normalized(), h.fx.kit.clock)
		elif quick > 1100.0 and k % 3 == 0:
			_wind(s, n, (t - s.t[n - 1]).normalized(), when)
		if t3.z < 14.0 and quick > 700.0 and h.fx != null and is_instance_valid(h.fx):
			_dust(s, t3, c.point(k - 1, 1, s.side) if k > 0 else t3, feet)


## The place of the floor (tiles) under a point of his room.
func at_floor(s: Stroke, p: Vector3, feet: Vector2) -> Vector2:
	return Iso.to_world(feet + Vector2(0.0, h._lift)) + floor_of(p) / s.clip.tile


## A line of wind leaves the blade the way it goes just there.
func _wind(s: Stroke, n: int, way: Vector2, when: float) -> void:
	var u := randf_range(0.8, 1.02)
	winds.append({"at": s.r[n].lerp(s.t[n], u) + s.out[n] * randf_range(0.3, 1.0), "way": way * randf_range(300.0, 560.0), "born": when + randf_range(0.0, 0.03),
		"life": randf_range(0.09, 0.16), "long": randf_range(44.0, 96.0), "broad": randf_range(1.2, 2.0), "row": s.row})


## Dust, only where the blade passes near the floor, flung along with it.
func _dust(s: Stroke, t3: Vector3, was: Vector3, feet: Vector2) -> void:
	var P: Dictionary = L.P
	var at: Vector2 = Iso.to_world(feet + Vector2(0.0, h._lift)) + floor_of(t3) / s.clip.tile
	var way := floor_of(t3 - was)
	way = way.normalized() if way.length() > 0.01 else floor_of(t3).normalized()
	for i in 2:
		var v := way.rotated(randf_range(-0.6, 0.6)) * randf_range(1.0, 3.6)
		h.fx.add(at.x + randf_range(-0.15, 0.15), at.y + randf_range(-0.15, 0.15), 1.0, v.x, v.y, randf_range(12.0, 60.0), randf_range(0.25, 0.5), P[["st6", "st5", "st4"][randi() % 3]], 3.0 if randf() < 0.3 else 2.0, 260.0)


## Which picture he is shown in now (list -1: none that is known).
func shown(list: int, side: int, i: int, dt: float) -> void:
	clock += dt
	var clip = Path.of(group_of(h)).get(list)
	var lunging: bool = clip != null and i >= clip.thrust
	var same := _now != null and not _now.over and _now.side == side and (list == _list or (lunging and _list == 39)) and _now.thrust == lunging
	if clip == null or i < clip.from or i > clip.to:
		if _now != null:
			_now.over = true
	else:
		var turned: bool = same and i < _now.last and clip.loop >= 0
		if not same or (i < _now.last and not turned):
			if _now != null:
				_now.over = true
			var m := _move(list)
			# (one turn given over to the whirlwind: the same blade goes on, it does not begin again)
			_now = _stroke(clip, side, row_of(m), _reach(m))
			_now.thrust = lunging
			if not _now.fire:
				_now.life = WAKE_LIFE if lunging else LIFE
			_now.last = maxi(i - 1, clip.from - 1) if clip.loop >= 0 or lunging else clip.from - 1
			strokes.append(_now)
			_now.feet = _feet()
			_put(_now, clip.place(_now.last), _feet(), clock - dt)
		elif _now.clip != clip:
			# (his flight's pictures lead on to his landing's)
			_now.clip = clip
			_now.last = clip.from - 1
		if lunging and i == _now.last:
			# (the point goes on with him between two pictures)
			_put(_now, clip.place(i), _feet(), clock)
			_now.feet = _feet()
		if lunging and _now.fire and h.fx != null and is_instance_valid(h.fx) and list == 39:
			h.fx.kit.trail(h.world)
		if i != _now.last:
			var ks := []
			if turned:
				# (a loop's last picture leads on to its first)
				for k in range(clip.place(_now.last) + 1, clip.places()):
					ks.append(k)
				for k in range(clip.place(clip.loop), clip.place(i) + 1):
					ks.append(k)
			else:
				for k in range(clip.place(_now.last) + 1, clip.place(i) + 1):
					ks.append(k)
			# (what lay between the picture before and this one was swept in that time, never in more than a thirtieth of a second a picture)
			var span := minf(ks.size() / float(clip.sub) / 30.0, maxf(dt, 1.0 / 30.0) * 1.5)
			for n in ks.size():
				_put(_now, ks[n], _now.feet.lerp(_feet(), float(n + 1) / ks.size()), clock - span * (1.0 - float(n + 1) / ks.size()))
			_now.feet = _feet()
			_now.last = i
	_list = list
	_draw_all()


func _feet() -> Vector2:
	return h.position - Vector2(0.0, h._lift)


## The sheet of a blow made by one who is not there: `list` as he makes it, from `at` (tiles) the way `way`, `wait` seconds from now.
func ghost(list: int, at: Vector2, way: Vector2, move: int, second: bool, wait := 0.0) -> void:
	var clip = Path.of(group_of(h)).get(list)
	if clip == null:
		return
	var side := side_of(way)
	var s := _stroke(clip, side, row_of(move, second, not second), _reach(move))
	s.over = true
	strokes.append(s)
	var feet: Vector2 = Iso.to_screen(at.x, at.y) - Vector2(0.0, h._lift)
	for k in clip.places():
		_put(s, k, feet, clock + wait + k / float(clip.sub) / 30.0)


## Which of his eight sides (baked_hero.gd SIDES) is seen of one who faces `way` on the floor.
static func side_of(way: Vector2) -> int:
	return [0, 2, 3, 4, 5, 6, 1, 7][posmod(roundi(rad_to_deg(atan2(way.y, way.x)) / 45.0), 8)]


## A way in his room (forward, to his left, up; as turned for his side) as one on the game's floor.
static func floor_of(v: Vector3) -> Vector2:
	return Vector2(v.x, -v.y)


## `n` places of the floor (tiles, from where he stands) under the blade's tip through the blow of `list`; `reach` as far out as the blow goes.
func floor_way(list: int, side: int, n: int, reach: float) -> PackedVector2Array:
	var out := PackedVector2Array()
	var clip = Path.of(group_of(h)).get(list)
	if clip == null:
		return out
	for i in n:
		var v: Vector3 = clip.point(roundi(lerpf(clip.sub, clip.places() - 1, float(i) / maxf(1.0, n - 1.0))), 1, side)
		var q: Vector2 = floor_of(v) / clip.tile
		out.append(q * maxf(1.0, reach / maxf(q.length(), 0.4)))
	return out


func list_now() -> int:
	return _list


func clear() -> void:
	strokes = []
	winds = []
	_now = null
	_list = -1
	_draw_all()


# --- drawn ---

func _draw_all() -> void:
	edge = []
	position = -h.position
	for i in range(strokes.size() - 1, -1, -1):
		var s := strokes[i]
		if s != _now or s.over:
			if s.born.is_empty() or clock - s.born[s.born.size() - 1] > s.life:
				strokes.remove_at(i)
	winds = winds.filter(func(w): return clock - w["born"] < w["life"])
	RenderingServer.canvas_item_clear(_back.get_canvas_item())
	for q in [_front, _fire_back, _fire_front]:
		RenderingServer.canvas_item_clear(q.get_canvas_item())
	if strokes.is_empty() and winds.is_empty():
		return
	var m := [Mesh7.new(), Mesh7.new()]
	var hot := [Mesh7.new(), Mesh7.new()]
	for s in strokes:
		_lay(s, hot if s.fire else m)
	for w: Dictionary in winds:
		_lay_wind(w, m[1])
	# (a blade of fire stays his: its own edge, cyan, over the sheet)
	if _now != null and _now.fire and not _now.over and not _now.t.is_empty():
		var e := _now.t.size() - 1
		_edge(_now, e, m[1 if _now.nt[e] >= 0.0 else 0])
	for q in 2:
		m[q].draw_on([_back, _front][q])
		hot[q].draw_on([_fire_back, _fire_front][q])


## The corners of one layer.
class Mesh7:
	var pts := PackedVector2Array()
	var uvs := PackedVector2Array()
	var cols := PackedColorArray()
	var ids := PackedInt32Array()

	func draw_on(c: CanvasItem) -> void:
		if not ids.is_empty():
			RenderingServer.canvas_item_add_triangle_array(c.get_canvas_item(), ids, pts, cols, uvs)


func _lay(s: Stroke, m: Array) -> void:
	var row := (s.row + 0.5) / 16.0
	var first := 0
	var n := s.born.size()
	while first < n and clock - s.born[first] > s.life:
		first += 1
	first = maxi(0, first - 1)
	while n > first and s.born[n - 1] > clock + 0.0001:
		n -= 1
	if n - first < 2:
		return
	if s == _now:
		edge = [s.r[n - 1], s.t[n - 1], s.r[n - 2], s.t[n - 2]]
	# (a wake lies along his blade)
	var along := (s.t[n - 1] - s.r[n - 1]).normalized()
	var across := along.orthogonal()
	# (each place's corners once a layer; a piece goes to the layer it is in: before him or behind)
	for lay in 2:
		var q: Mesh7 = m[lay]
		var base := q.pts.size()
		var used := false
		for i in range(first, n):
			var age := (clock - s.born[i]) / s.life
			var g := smoothstep(0.0, FLY, clock - s.born[i])
			var tip := s.t[i] + s.out[i] * g
			var inner := 0.06 + 0.56 * clampf(age, 0.0, 1.0)
			var line := tip - s.r[i]
			var root := s.r[i]
			var top := 1.03
			if s.fire:
				# (it goes on a little the way the blade went, rises, and its outer edge falls behind: it rolls over)
				var a2 := age * age
				var on := (s.t[mini(i + 1, n - 1)] - s.t[maxi(i - 1, 0)]).normalized()
				# (and each piece curls its own way)
				var curl := sin(s.u[i] * TAU * 4.0 + 0.8) * a2
				root += on * 9.0 * a2 + Vector2(0.0, -17.0 * a2) - on * curl * 10.0
				line = line.rotated(curl * 0.34) + on * -15.0 * a2 + Vector2(0.0, -10.0 * a2)
				if lay == 0 and age > 0.4 and age < 0.95 and randf() < 0.035 and h.fx != null and is_instance_valid(h.fx):
					h.fx.kit.ember(root + line * randf_range(0.6, 1.1), Vector2.from_angle(randf_range(-2.4, -0.7)), randf_range(30.0, 120.0))
				top = 1.42
				inner = 0.1 + 0.4 * clampf(age, 0.0, 1.0)
			for b in BANDS + 1:
				if s.thrust:
					# (from his point back through all the places he flew through; closed at the point however long ago that was there)
					var x := lerpf(-0.03, 1.03, float(b) / BANDS)
					q.pts.append(s.t[n - 1] - along * s.at[i].distance_to(s.at[n - 1]) + across * (x * 2.0 - 1.0) * lerpf(1.0, WAKE, pow(clampf(age - (clock - s.born[n - 1]) / s.life, 0.0, 1.0), 0.5)))
					q.uvs.append(Vector2(s.u[i], x))
					q.cols.append(Color(age, row, 0.0, 0.0))
					continue
				# (a little past the edge, so that the edge is the map's and lies in dots)
				var v := lerpf(inner - 0.03, top, float(b) / BANDS)
				q.pts.append(root + line * v)
				q.uvs.append(Vector2(s.u[i], v))
				q.cols.append(Color(age, row, 0.0, inner))
		for i in range(first, n - 1):
			for b in BANDS:
				var v := (b + 0.5) / BANDS * 0.7 + 0.3
				var near := lerpf(s.nr[i] + s.nr[i + 1], s.nt[i] + s.nt[i + 1], v)
				# (a wake lies behind him who flies out of it)
				if (1 if near >= 0.0 and not s.thrust else 0) != lay:
					continue
				used = true
				var a := base + (i - first) * (BANDS + 1) + b
				var c := a + BANDS + 1
				q.ids.append_array([a, a + 1, c + 1, a, c + 1, c])
		if not used:
			q.pts.resize(base)
			q.uvs.resize(base)
			q.cols.resize(base)


func _edge(s: Stroke, e: int, q: Mesh7) -> void:
	var along := s.t[e] - s.r[e]
	var base := q.pts.size()
	for lay in 2:
		var side := along.orthogonal().normalized() * (3.0 if lay == 0 else 1.3)
		q.pts.append_array([s.t[e] + side, s.t[e] - side, s.r[e] + side, s.r[e] - side])
		q.uvs.append_array([Vector2(0, 0), Vector2(0, 1), Vector2(1, 0), Vector2(1, 1)])
		var a := Color((3.5 if lay == 0 else 0.5) / 8.0, 0.5 / 16.0, 1.0, 0.0)
		q.cols.append_array([a, a, a, a])
		var b := base + lay * 4
		q.ids.append_array([b, b + 1, b + 2, b + 1, b + 3, b + 2])


func _lay_wind(w: Dictionary, q: Mesh7) -> void:
	var t: float = clock - w["born"]
	if t < 0.0:
		return
	var k := t / float(w["life"])
	var way: Vector2 = w["way"]
	var dir := way.normalized()
	var at: Vector2 = w["at"] + way * t
	var long: float = float(w["long"]) * (1.0 - k * k)
	var side := dir.orthogonal() * float(w["broad"]) * (1.0 - 0.6 * k)
	var row: float = (w["row"] + 0.5) / 16.0
	var base := q.pts.size()
	q.pts.append_array([at + dir * long * 0.35 + side, at + dir * long * 0.35 - side, at - dir * long * 0.65 + side, at - dir * long * 0.65 - side])
	q.uvs.append_array([Vector2(0, 0), Vector2(0, 1), Vector2(1, 0), Vector2(1, 1)])
	var a := Color((1.5 if k < 0.3 else (2.5 if k < 0.65 else 3.5)) / 8.0, row, 1.0, 0.0)
	q.cols.append_array([a, a, a, a])
	q.ids.append_array([base, base + 1, base + 2, base + 1, base + 3, base + 2])
