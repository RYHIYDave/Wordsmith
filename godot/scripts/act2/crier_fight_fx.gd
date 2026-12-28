## WHAT IS SEEN OF THE CRIER'S NEW FIGHT THAT IS NOT HIMSELF (act2/crier_fight.gd has his rules and calls what is here):
##   the stones his toll lifts; his horn's blast, and the rain, dust, puddles and birds it drives before it; his bell's shadow, the bell in the air, on the
##   stones and from within; his carpet; his trumpet where it lies; the clang that blows the rain away; the houses' windows; and his end (`end`).
## IT HAS THREE PLACES: this node lies on the floor, under everybody (perils.gd); `_air` over everybody; his things stand among what stands, in the painter's order.
## THE RAIN is a hundred streaks in one draw call, dark and thin; `--crierrain=0`, or a phone that is slow, and there is none (the blast has its own drops).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const A1 := preload("res://scripts/act1/act1.gd")
const Kit := preload("res://scripts/heroes/kit.gd")
const STONE: Array[Color] = [Color("#1d1f33"), Color("#3a405a"), Color("#59617e"), Color("#767f9b"), Color("#b4bccf")]
const GOLD: Array[Color] = [Color("#3c1a1e"), Color("#784220"), Color("#c8842c"), Color("#ffce5c"), Color("#fff6c4")]
const RAIN: Array[Color] = [Color(0.42, 0.48, 0.62, 0.62), Color(0.55, 0.61, 0.76, 0.5)]
const DROP: Array[Color] = [Color("#42546f"), Color("#96b0ce"), Color("#fafeff")]
## The houses' windows that stand dark (the foot of the wall under each, tiles; how high up it is, picture dots; how it leans), the first to light first; measured from his square's only laying.
## (all of them on his two house fronts: a clang runs along them from him outward, `_light`)
const WINDOWS := [[98.07, 41.93, 77, 0.5], [99.54, 41.9, 75, 0.5], [81.83, 53.81, 82, -0.5], [95.26, 41.98, 81, 0.5], [82.0, 49.67, 84, -0.5], [102.06, 41.85, 75, 0.5], [94.43, 42.0, 28, 0.5], [103.22, 41.82, 76, 0.5], [102.36, 41.84, 25, 0.5], [105.88, 41.77, 80, 0.5], [81.86, 63.56, 25, -0.5], [81.88, 65.85, 26, -0.5], [79.52, 57.78, 110, 0.5], [81.95, 47.49, 85, -0.5], [81.95, 46.33, 81, -0.5], [81.95, 47.21, 26, -0.5], [81.95, 53.36, 25, -0.5], [81.95, 56.46, 27, -0.5], [81.95, 56.65, 79, -0.5], [81.95, 43.21, 27, -0.5], [81.95, 68.33, 78, -0.5], [81.95, 65.36, 78, -0.5], [81.95, 62.86, 79, -0.5], [81.95, 61.43, 78, -0.5], [81.95, 67.11, 23, -0.5], [104.32, 41.92, 24, 0.5]]

static var RAINS := true

var F
var m
var t := 0.0
var _air: Node2D
var _night: Node2D
var _stones: Array = []
var _rings: Array = []
var _dents: Array = []
var _sil := {}
var _drops: Array = []
var _birds: Array = []
var _leaves: Array = []
## (drops that jump: [place, high, up, way, age]; and the crowns where what hung comes down: [on the picture, age, how big])
var _beads: Array = []
var _crowns: Array = []
## (a clang's way through the square: {at, t, reach, how bright, k}; how bright each window stands, and how long it still holds)
var _waves: Array = []
var _bright: Array = []
var _holds: Array = []
var _wet: Node2D
var _rain := PackedVector3Array()
var _rain_n := 110
## (his horn's own player: a crowd of blows takes the game's twelve by turns, and would cut it off)
var _horn: AudioStreamPlayer = null
var _horn_take := randi() % 2
var _leaned := false
## (how his horn throws him back at this moment, on the picture)
var _buck := Vector2.ZERO
var _bucked := false
## (how the bell he is under jumps, 1 to 0, and which way; how bright the last blow lit it)
var _jump := 0.0
var _jump_way := Vector2.ZERO
var _lit := 0.0
var _says: CanvasLayer = null
var _says_t := 0.0
var _rug := {}
var _fly := {}
var _brass: Sprite2D = null
var _brass_to := {}
var _bell: Sprite2D = null
var _rock := 0.0
var _cut: Sprite2D = null
var _cracks: Array = []
var _shut := 0.0
var _hero_z: Array = []
var _split: Node2D
var _keep: BackBufferCopy
var _mask: Node2D
var _glints: Array = []
var _shiver := 0.0
var _panes: Array = []
var _places: Array = WINDOWS
var _ward = null
var _hall: Array = []
var _end := {}
var _dark: GradientTexture2D
var _seed := 0
## (for a check: microseconds a frame)
static var cost := [0, 0]


static func h(i: int, k: int) -> float:
	var v := sin(i * 12.9898 + k * 78.233) * 43758.5453
	return v - floorf(v)


func _ready() -> void:
	# (after the hero has moved: under the great bell no leap of his is ever drawn outside it)
	process_priority = 50
	for a in preload("res://scripts/test_switches.gd").args():
		if a.begins_with("--crierrain="):
			RAINS = a != "--crierrain=0"
	_air = Node2D.new()
	_air.z_index = 6
	_air.draw.connect(_draw_air)
	add_child(_air)
	# (the dark in the bell, over everybody, smooth)
	_night = Node2D.new()
	_night.z_index = 6
	_night.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_night.show_behind_parent = true
	_night.draw.connect(_draw_night)
	_air.add_child(_night)
	_night.z_as_relative = false
	# (the crack in the bell's wall, over the hero too)
	_split = Node2D.new()
	_split.z_as_relative = false
	_split.z_index = 7
	_split.draw.connect(func() -> void:
		if _shut > 0.0 and F.bell != null:
			_draw_cracks(_split, true))
	add_child(_split)
	# (WHAT OF HIM AND HIS WEAPON REACHES THROUGH THE BELL'S WALL IS NOT SEEN: the picture is kept as it is before he is drawn, and all outside the wall is given back from it after; only while he is under it)
	_keep = BackBufferCopy.new()
	_keep.copy_mode = BackBufferCopy.COPY_MODE_VIEWPORT
	_keep.z_as_relative = false
	_keep.z_index = 6
	_keep.visible = false
	add_child(_keep)
	_mask = Node2D.new()
	_mask.z_as_relative = false
	_mask.z_index = 7
	_mask.visible = false
	var km := ShaderMaterial.new()
	km.shader = Shader.new()
	km.shader.code = "shader_type canvas_item;\nuniform sampler2D scr : hint_screen_texture, filter_nearest;\nvoid fragment() { COLOR = vec4(texture(scr, SCREEN_UV).rgb, 1.0); }"
	_mask.material = km
	_mask.draw.connect(_draw_outside)
	add_child(_mask)
	_split.z_index = 8
	# (the windows' light, wet on the stones)
	_wet = Node2D.new()
	_wet.draw.connect(_draw_wet)
	var wm := CanvasItemMaterial.new()
	wm.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	_wet.material = wm
	add_child(_wet)
	_begin_windows.call_deferred()
	for i in _rain_n:
		_rain.append(Vector3(randf(), randf(), randf_range(20.0, 150.0)))
	Kit.hang = _hangs
	m.mgr.sfx.mix = F.UNDER
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.018, 0.034, 0.07, 1.0])
	g.colors = PackedColorArray([Color(0.02, 0.02, 0.05, 0.0), Color(0.02, 0.02, 0.05, 0.3), Color(0.02, 0.02, 0.05, 0.66), Color(0.02, 0.02, 0.05, 0.84), Color(0.02, 0.02, 0.05, 0.87)])
	_dark = GradientTexture2D.new()
	_dark.gradient = g
	_dark.fill = GradientTexture2D.FILL_RADIAL
	_dark.fill_from = Vector2(0.5, 0.5)
	_dark.fill_to = Vector2(1.0, 0.5)
	_dark.width = 256
	_dark.height = 256


func _exit_tree() -> void:
	Kit.hang = Callable()
	if m != null and is_instance_valid(m) and m.mgr != null and is_instance_valid(m.mgr) and m.mgr.sfx != null and is_instance_valid(m.mgr.sfx):
		m.mgr.sfx.mix = {}
	if m != null and is_instance_valid(m) and m.mgr != null and is_instance_valid(m.mgr):
		leans(m.mgr.hero, false)
	for s in [_brass, _bell, _cut, _stream, _fly.get("s")] + _panes:
		if s != null and is_instance_valid(s):
			s.queue_free()


func lift(p: Vector2) -> float:
	return m.mgr.map.lift_at(p.x, p.y) if is_instance_valid(m) and m.mgr != null and m.mgr.map != null else 0.0


func px(p: Vector2, z := 0.0) -> Vector2:
	return Iso.to_screen(p.x, p.y) - Vector2(0, z + lift(p))


# --- his things, among what stands ---

func thing(list: String, i: int, at: Vector2, face: Vector2, high := 0.0, s: Sprite2D = null) -> Sprite2D:
	if s == null:
		s = Sprite2D.new()
		s.centered = false
		s.material = preload("res://scripts/crier_anew.gd").ink("res://assets/monsters/crier_fight_ink.png")
		m.mgr.stands.add_child(s)
	var f: Dictionary = m.art.frame(face.x, face.y, list, i)
	s.texture = f["tex"]
	s.scale = Vector2.ONE * float(f["scale"])
	s.position = Iso.to_screen(at.x, at.y)
	s.offset = f["offset"] - Vector2(0, (high + lift(at)) / float(f["scale"]))
	return s


func lay_brass(at: Vector2, face: Vector2, bent: int) -> void:
	brass_gone()
	_brass_to = {}
	_brass = thing("p.lie%d" % mini(bent, 2), 0, at, face)


func fling_brass(from: Vector2, to: Vector2, bent: int) -> void:
	brass_gone()
	_brass_to = {"from": from, "to": to, "t": 0.0, "bent": bent, "face": m.face}
	_brass = thing("p.fly", 0, from, m.face, 70.0)


func brass_gone() -> void:
	if _brass != null and is_instance_valid(_brass):
		_brass.queue_free()
	_brass = null


# --- THE RAIN OUT OF HIS HORN (crier_fight.gd `_ears`): a thick stream from the brass to the paving, what it throws up there, the puddle, and what runs off in the joints -------------------------------------

## the stream, among what stands (behind him when he pours it away from us): {t, bent, off, at: where it comes down, wet: how much has come}
var _pour := {}
var _stream: Node2D = null
const BACK: Array[Color] = [Color("#1f3049"), Color("#38526f"), Color("#5f82a2"), Color("#a3c4dc"), Color("#f2faff")]
## (how long the puddle lies after the last of it, seconds)
const DRIES := 3.4


func pours(bent: int) -> void:
	_pour = {"t": 0.0, "bent": mini(bent, 2), "at": m.world + m.face * 1.6, "wet": 0.0, "k": randi() % 997, "from": m.world, "face": m.face}
	var o: Array = _out(1.1)
	_pour["at"] = _falls(o, _fall_time(o))[0]
	if _stream == null or not is_instance_valid(_stream):
		_stream = Node2D.new()
		_stream.draw.connect(_draw_stream)
		m.mgr.stands.add_child(_stream)
	_stream.position = Iso.to_screen(_pour["at"].x, _pour["at"].y)


## Where the horn's mouth is, `when` into it, and which way it points: [tile, high, way over the floor, way up].
func _out(when: float) -> Array:
	var i := clampi(int(F.paused(when) * 20.0 + 0.001), 0, 50)
	var a: Vector3 = F.At.POUR[_pour["bent"]][i]
	var b: Vector3 = F.At.POUR_WAY[_pour["bent"]][i]
	var p := A1.beside(_pour["from"], _pour["face"], 1, a.x, a.y)
	return [p, a.z, A1.beside(_pour["from"], _pour["face"], 1, b.x, b.y) - p, (b.z - a.z) / 40.0]


## How much comes out of it at `when`: a full stream, a trickle, a spurt at the first blow, all that is left at the second.
static func _flow(when: float) -> float:
	var on := smoothstep(0.84, 0.9, when) * (1.0 - 0.72 * smoothstep(1.28, 1.42, when)) * (1.0 - smoothstep(1.68, 1.74, when))
	on += 0.55 * smoothstep(1.47, 1.5, when) * (1.0 - smoothstep(1.54, 1.62, when))
	return on + 1.75 * smoothstep(1.745, 1.775, when) * (1.0 - smoothstep(1.86, 1.98, when))


## (`o` of `_out`, so long after it has left the brass: [tile, high])
static func _falls(o: Array, s: float) -> Array:
	return [(o[0] as Vector2) + (o[2] as Vector2) * 0.75 * s, float(o[1]) + minf(0.0, float(o[3])) * 60.0 * s - 520.0 * s * s]


static func _fall_time(o: Array) -> float:
	var v := minf(0.0, float(o[3])) * 60.0
	return (v + sqrt(v * v + 2080.0 * maxf(1.0, float(o[1])))) / 1040.0


## The last drops blown out of it with his toot.
func tooted() -> void:
	if _pour.is_empty():
		return
	var o := _out(2.3)
	var way: Vector2 = (o[2] as Vector2).normalized()
	for i in 34:
		var k := randf()
		_beads.append([(o[0] as Vector2) + way * randf_range(0.1, 0.9) + way.orthogonal() * randf_range(-0.22, 0.22), float(o[1]) + randf_range(-10.0, 10.0), randf_range(20.0, 130.0), way.rotated(randf_range(-0.42, 0.42)) * (1.6 + 4.2 * k), 0.0, BACK[3] if i % 3 else BACK[4]])


func _step_pour(dt: float) -> void:
	if _pour.is_empty():
		return
	var was: float = _pour["t"]
	_pour["t"] += dt
	var now: float = _pour["t"]
	# (struck down in the middle of it: what is in the air falls, no more comes)
	if F.move != "ears" and now < 2.44 and not _pour.has("off"):
		_pour["off"] = now
	if now > 2.0 + DRIES:
		_pour = {}
		if is_instance_valid(_stream):
			_stream.queue_free()
		_stream = null
		return
	var out: bool = not _pour.has("off")
	# (the gurgle at his lips; a drop on his nose; what is slung off the brass as he turns it over)
	if out and now < 0.24 and randf() < dt * 50.0:
		var o := _out(now)
		_beads.append([o[0], float(o[1]), randf_range(30.0, 90.0), (o[2] as Vector2).normalized().rotated(randf_range(-0.7, 0.7)) * randf_range(0.3, 1.2), 0.0, BACK[3]])
	if out and now > 0.64 and now < 0.88 and randf() < dt * 70.0:
		var o := _out(now)
		_beads.append([o[0], float(o[1]), randf_range(20.0, 90.0), _out(now + 0.05)[0] - o[0] + Vector2(randf_range(-0.5, 0.5), randf_range(-0.5, 0.5)), 0.0, BACK[3 + randi() % 2]])
	for w in F.WET["slaps"]:
		if out and was < w and now >= w:
			var o := _out(now)
			for i in 8:
				_beads.append([(o[0] as Vector2) + Vector2.from_angle(randf() * TAU) * 0.3, float(o[1]) + randf_range(-6.0, 4.0), randf_range(10.0, 110.0), Vector2.from_angle(randf() * TAU) * randf_range(0.6, 1.8), 0.0, BACK[3 + randi() % 2]])
	# (where it comes down: what it throws up)
	var o := _out(clampf(now, 0.88, 1.97))
	var s := _fall_time(o)
	var here := _flow(now - s) if now - s < float(_pour.get("off", 99.0)) else 0.0
	_pour["here"] = here
	if here > 0.02:
		_pour["wet"] = minf(1.6, float(_pour["wet"]) + here * dt * 1.5)
		_pour["down"] = _falls(o, s)[0]
		var n := int(here * dt * 230.0 + randf())
		for i in n:
			_beads.append([(_pour["down"] as Vector2) + Vector2(randf_range(-0.14, 0.14), randf_range(-0.14, 0.14)), 2.0, randf_range(40.0, 150.0) * (0.7 + 0.45 * here), Vector2.from_angle(randf() * TAU) * randf_range(0.4, 1.7) * (0.7 + 0.4 * here), 0.0, BACK[2 + randi() % 3]])
	if is_instance_valid(_stream):
		_stream.queue_redraw()


## THE STREAM: thick, with a dark side and a lit one, lumps running down in it; it tears as less comes; at its foot it stands up in torn tongues.
func _draw_stream() -> void:
	if _pour.is_empty():
		return
	var now: float = _pour["t"]
	var o0 := px(_pour["at"])
	var base: Vector2 = Iso.to_screen(_pour["at"].x, _pour["at"].y)
	# (what is in the air has left the brass where that was then)
	var end := _fall_time(_out(clampf(now, 0.88, 1.97)))
	var N := 13
	var mid := PackedVector2Array()
	var half := PackedFloat32Array()
	for i in N + 1:
		var s := end * i / N
		var when := now - s
		var f := _flow(when) if when < float(_pour.get("off", 99.0)) else 0.0
		var q := _falls(_out(clampf(when, 0.88, 1.97)), s)
		mid.append(px(q[0], maxf(0.0, q[1])) - base + (Vector2(0, 2.0) if i == 0 else Vector2.ZERO))
		# (faster below: thinner; lumps in it that run down with it)
		var u := i / float(N)
		var lump := 0.16 * sin(when * 47.0 + 1.3) + 0.12 * sin(when * 83.0)
		half.append(0.0 if f < 0.05 else 15.5 * (sqrt(f) if when < 1.9 else f * (0.35 + 1.0 * h(int(floorf(when * 55.0)), 13))) * (1.0 - 0.3 * u) * (1.0 + lump) + 4.0 * smoothstep(0.86, 1.0, u) * f)
	for lay in [[-1.0, 1.0, 1], [-0.62, 0.95, 2], [0.02, 0.72, 3], [0.3, 0.52, 4]]:
		var L: float = lay[0]
		var R: float = lay[1]
		for i in N:
			if half[i] <= 0.0 and half[i + 1] <= 0.0:
				continue
			# (the lit strands in it are broken, and run)
			if int(lay[2]) >= 3 and h(int(floorf((now - end * i / N) * 26.0)), int(lay[2]) + 40) < (0.3 if int(lay[2]) == 3 else 0.5):
				continue
			var a := mid[i]
			var b := mid[i + 1]
			_quad(_stream, [a + Vector2(L * half[i], 0), a + Vector2(R * half[i], 0), b + Vector2(R * half[i + 1], 0), b + Vector2(L * half[i + 1], 0)], BACK[lay[2]])
	# (its foot)
	var here: float = _pour.get("here", 0.0)
	if here > 0.05 and _pour.has("down"):
		var at := px(_pour["down"]) - base
		var big := sqrt(here)
		# (it runs out flat over the stones, churned white where it strikes, and leaps up round the foot in low torn licks no higher than his boot; the rest are drops)
		var beat := int(now * 15.0)
		for lay in [[24.0, 2, 0.75, 0], [16.0, 3, 0.85, 31], [8.0, 4, 0.8, 57]]:
			var P := []
			for i in 16:
				var a := TAU * i / 16.0
				var r: float = float(lay[0]) * big * (0.66 + 0.5 * h(i + int(lay[3]), beat % 61))
				P.append(at + Vector2(cos(a) * r, sin(a) * r * 0.46))
			_quad(_stream, P, Color(BACK[lay[1]], lay[2]))
		for i in 9:
			var a := TAU * (i + 0.6 * h(i, beat % 53)) / 9.0
			var up := (5.0 + 13.0 * h(i, beat % 47)) * big
			var c := at + Vector2(cos(a) * 17.0, sin(a) * 8.0) * big
			var out := Vector2(cos(a) * 6.0, sin(a) * 2.5) * big
			var w := Vector2(3.6 * big, 0)
			_quad(_stream, [c - w, c + w, c + w * 0.5 + out * 0.7 - Vector2(0, up * 0.7), c + out - Vector2(0, up)], BACK[3])


## The joints of the paving round `c`: [the end nearer to it, the farther one, its own number, how late the water comes to it].
func _joints_about(c: Vector2) -> Array:
	var out := []
	var seen := {}
	for x in range(-7, 8):
		for y in range(-7, 8):
			var r := _lies(_flag(c + Vector2(x, y) * ROW))
			var key := Vector2i(roundi(r.position.x * 50.0), roundi(r.position.y * 50.0))
			if seen.has(key):
				continue
			seen[key] = true
			for e in [[r.position, Vector2(r.end.x, r.position.y)], [r.position, Vector2(r.position.x, r.end.y)]]:
				var a: Vector2 = e[0]
				var b: Vector2 = e[1]
				if b.distance_to(c) < a.distance_to(c):
					a = e[1]
					b = e[0]
				var n := h(int(a.x * 37.0 + b.x * 11.0), int(a.y * 41.0 + b.y * 17.0))
				var d: float = a.distance_to(c) * (0.8 + 0.6 * n)
				if d < 3.0:
					out.append([a, b, n, d])
	return out


## On the paving, under everybody: the puddle, and what runs off from it in the joints between the stones, with the light of the windows in it. It dries from its edge inward.
func _draw_puddle() -> void:
	if _pour.is_empty() or float(_pour["wet"]) <= 0.02:
		return
	var now: float = _pour["t"]
	var gone := clampf((now - 2.0) / DRIES, 0.0, 1.0)
	var wet: float = _pour["wet"]
	var c: Vector2 = _pour["at"]
	var k: int = _pour["k"]
	var lit := 0.0
	for b in _bright:
		lit = maxf(lit, float(b))
	var warm := Color(0.72, 0.84, 1.0).lerp(Color(1.0, 0.8, 0.5), 0.75 * clampf(lit, 0.0, 1.0))
	# what runs in the joints: along the flags' sides, outward, slower and slower
	var run := 3.1 * (1.0 - exp(-1.7 * maxf(0.0, now - 1.1))) * minf(1.0, wet * 1.6)
	var W := PackedVector2Array()
	var WC := PackedColorArray()
	var G := PackedVector2Array()
	var GC := PackedColorArray()
	if not _pour.has("joints"):
		_pour["joints"] = _joints_about(c)
	for e in _pour["joints"]:
		var a: Vector2 = e[0]
		var b: Vector2 = e[1]
		var n: float = e[2]
		var d: float = e[3]
		var on := clampf((run - d) / 0.5, 0.0, 1.0)
		if on <= 0.0:
			continue
		var left := clampf(1.6 - gone * 1.7 - d * 0.22, 0.0, 1.0)
		if left <= 0.0:
			continue
		W.append(px(a))
		W.append(px(a.lerp(b, on)))
		WC.append(Color(BACK[1], 0.8 * left))
		var u := fposmod(now * (1.5 - 0.35 * d) + n * 5.0, 1.0)
		if u < on and n > 0.62:
			G.append(px(a.lerp(b, maxf(0.0, u - 0.3))))
			G.append(px(a.lerp(b, minf(on, u + 0.12))))
			GC.append(Color(warm, 0.6 * left * (1.0 - gone)))
	if W.size() > 1:
		draw_multiline_colors(W, WC, 3.0)
	if G.size() > 1:
		draw_multiline_colors(G, GC, 1.5)
	# the puddle: three tones lying in one another, none with a line round it
	var big := (0.4 + 0.95 * minf(1.0, wet)) * (1.0 - 0.75 * gone * gone)
	var a := 1.0 - smoothstep(0.55, 1.0, gone)
	for lay in [[1.0, 0, 0.5, 0.0], [0.8, 1, 0.62, 1.0], [0.5, 2, 0.5, 2.0]]:
		var pts := []
		for i in 26:
			var an := TAU * i / 26.0
			var r: float = big * float(lay[0]) * (0.74 + 0.3 * h(i / 2, k % 97) + 0.16 * h(i, k % 89) + 0.03 * sin(now * 9.0 + i * 1.7) * minf(1.0, float(_pour.get("here", 0.0)) * 2.0))
			pts.append(px(c + Vector2(cos(an), sin(an)) * r) + Vector2(3.0, 1.0) * float(lay[3]))
		_quad(self, pts, Color(BACK[lay[1]], float(lay[2]) * a))
	# (what shines in it: short broken lights that slide as it still moves)
	for i in 6:
		var q := h(i, k % 83)
		var at := px(c + Vector2.from_angle(TAU * h(i, 7)) * big * 0.68 * sqrt(q)) + Vector2(3.0 * sin(now * 3.0 + i), 0)
		var long := (5.0 + 11.0 * h(i, 9)) * big
		draw_rect(Rect2(at - Vector2(long * 0.5, 1.0), Vector2(long, 2.0)), Color(warm, (0.4 + 0.25 * sin(now * 7.0 + i * 2.1)) * a))


func throw_bell(from: Vector2, to: Vector2, secs: float) -> void:
	_fly = {"from": from, "to": to, "t": 0.0, "secs": secs, "face": (to - from).normalized() if to.distance_to(from) > 0.1 else m.face, "s": thing("p.fall", 0, from, m.face, 150.0)}


func bell_down(at: Vector2, holed: bool) -> void:
	if _fly.has("s"):
		_fly["s"].queue_free()
	_fly = {}
	_bell = thing("p.bellh" if holed else "p.bell", 0, at, m.face)
	_rock = 1.0
	_cracks = []
	clang(at, 1.0, true)
	_throw_stones(at, 1.35, 13)


func bell_up() -> void:
	if _bell != null and is_instance_valid(_bell):
		_bell.queue_free()
	_bell = null


func bell_open(at: Vector2, way: Vector2) -> void:
	bell_up()
	_bell = thing("p.bellh", 0, at, way)
	_bell.set_meta("way", way)
	_rock = 1.0
	clang(at, 0.8)
	for i in 9:
		var w := way.rotated(randf_range(-0.7, 0.7))
		_stones.append({"at": at + way * 0.6, "v": w * randf_range(2.0, 5.5), "z": randf_range(20.0, 60.0), "vz": randf_range(40.0, 130.0), "t": 0.0, "life": 0.8, "r": randf_range(4.0, 9.0), "c": 5, "w": randf() * 6.0})


## Struck from under it (or from beside): it cracks there, jumps, and light breaks in.
func bell_hit(way: Vector2, share: float, first := false, worth := 1.0) -> void:
	_rock = maxf(_rock, 0.4 + 0.5 * share)
	_cracks.append([way, share, randi() % 1000, 0.0, worth])
	_jump = 1.0 if first or worth >= 1.0 else maxf(_jump, 0.4)
	_jump_way = way
	_lit = maxf(_lit, 1.0 if worth >= 1.0 else 0.4)
	# (chips of bronze off the wall, in on him)
	for i in (12 if first else 7) if worth >= 1.0 else 3:
		var w := (-way).rotated(randf_range(-1.1, 1.1))
		_stones.append({"at": F.bell + way * 0.62, "v": w * randf_range(0.6, 2.4), "z": randf_range(30.0, 62.0), "vz": randf_range(20.0, 120.0), "t": 0.0, "life": 0.5, "r": randf_range(2.5, 5.0), "c": 5 + i % 2, "w": randf() * 6.0})


func rung(at: Vector2) -> void:
	_rock = 1.4
	clang(at, 1.35, true)


## The hero is under it: the dark, the wall behind him, the rim before him.
func shut_in(on: bool) -> void:
	if on:
		_cut = thing("p.cut", 0, F.bell - Vector2(0.3, 0.3), m.face)
		_cut.position = Iso.to_screen(F.bell.x, F.bell.y) - Vector2(0, 12)
		_cut.offset += Vector2(0, 12.0 / _cut.scale.y)
		_cut.scale *= WALL
		_cut.set_meta("at", _cut.position)
		_jump = 0.0
		_lit = 0.0
		_say_once()
	elif _cut != null:
		_cut.queue_free()
		_cut = null
		_say_off()
	if _bell != null:
		_bell.visible = not on
	# (he himself stands over the dark, whole: his own glow is all the light there is)
	var hero = m.mgr.hero
	if hero != null and is_instance_valid(hero):
		if on:
			_hero_z = [hero.z_index, hero.z_as_relative]
			hero.z_as_relative = false
			hero.z_index = 6
		elif not _hero_z.is_empty():
			hero.z_index = _hero_z[0]
			hero.z_as_relative = _hero_z[1]
			_hero_z = []


# --- stones, clangs ---

func _throw_stones(at: Vector2, r: float, n: int) -> void:
	for i in n:
		var a := TAU * (i + randf()) / n
		var w := Vector2.from_angle(a)
		_stones.append({"at": at + w * r * randf_range(0.55, 1.0), "v": w * randf_range(0.4, 2.0), "z": 0.0, "vz": randf_range(70.0, 190.0), "t": 0.0, "life": randf_range(0.42, 0.62), "r": randf_range(8.0, 17.0), "c": randi() % 2 + 2, "w": randf() * 6.0})


## The handbell on the stones.
func clubbed(at: Vector2) -> void:
	_throw_stones(at, 0.5, 6)
	_light(at, 13.0, 0.55)


## A toll comes up.
func tolled(at: Vector2) -> void:
	_throw_stones(at, 1.15, 15)
	_bead(at, 260.0, 26, 2.2)
	_dents.append({"at": at, "r": 1.0, "t": 0.0, "k": randi() % 1000})


## What a great bell's stroke does: the rain blown off on every side, the dust pushed out along the floor in a torn crest.
func clang(at: Vector2, big: float, dust := false) -> void:
	_rings.append({"at": at, "t": 0.0, "big": big, "dust": dust, "k": randi() % 1000})
	_light(at, 60.0, 1.0)


func torn(at: Vector2) -> void:
	if not _sil.is_empty() and not _sil.has("off") and not _sil["all"]:
		_make_drops(m.world, F.out_way(m), float(F.BLAST["half"]) + 1.0, 90)
	_let_fall(0.3)
	clang(at, 1.25, true)


func dent(_to: int) -> void:
	var at: Vector2 = m.world + m.face * 1.6
	for i in 12:
		_stones.append({"at": at, "v": Vector2.from_angle(randf() * TAU) * randf_range(1.0, 4.0), "z": 110.0, "vz": randf_range(-20.0, 120.0), "t": 0.0, "life": 0.35, "r": 2.5, "c": 6, "w": 0.0})


func glint(way: Vector2) -> void:
	_glints.append([way, 0.0])


func shiver(k: float) -> void:
	_shiver = maxf(_shiver, k)


func tears_loose(at: Vector2) -> void:
	for i in 10:
		_stones.append({"at": at, "v": Vector2.from_angle(randf() * TAU) * randf_range(1.0, 3.5), "z": randf_range(10.0, 60.0), "vz": randf_range(0.0, 90.0), "t": 0.0, "life": 0.4, "r": randf_range(3.0, 6.0), "c": 4, "w": 0.0})


# --- HIS HORN ---

## The blast heard: from its first instant to where the square has given it back. Its takes by turns.
func horn(key: String) -> void:
	var S: Array = F.SOUNDS[key]
	var takes: Array = m.mgr.sfx._takes_of(S[0])
	if takes.is_empty():
		return
	if _horn == null:
		_horn = AudioStreamPlayer.new()
		_horn.bus = &"Effects"
		add_child(_horn)
	if _horn.has_meta("off"):
		(_horn.get_meta("off") as Tween).kill()
		_horn.remove_meta("off")
	_horn_take += 1
	_horn.stream = takes[_horn_take % takes.size()]
	_horn.volume_db = float(S[1])
	_horn.pitch_scale = S[2] if S.size() > 2 else 1.0
	_horn.play()
	if m.mgr.sfx.told != null:
		m.mgr.sfx.told.append([m.mgr.sfx._clock, key, _horn.stream.resource_path.get_file(), float(S[1]), _horn.pitch_scale])


## Cut short: his breath broken off, over `secs`. (Its echo, once he has let go himself, is left to run out.)
func horn_off(secs: float) -> void:
	if _horn == null or not _horn.playing or _horn.has_meta("off") or _horn.get_playback_position() > 2.1:
		return
	var w := _horn.create_tween()
	w.tween_property(_horn, "volume_db", -50.0, secs)
	w.tween_callback(func() -> void:
		_horn.stop()
		_horn.remove_meta("off"))
	_horn.set_meta("off", w)


## The hero in it: the wind of it on him, from the brass (hero.gd scene_wind: straight back if he looks into it, before him if he looks away).
func leans(hero, on: bool) -> void:
	if hero == null or not is_instance_valid(hero):
		return
	if on:
		_leaned = true
		var way := Iso.to_screen(F.out_way(m).x, F.out_way(m).y).normalized()
		# (straight away from the horn, whichever way he looks: tails.gd pull)
		hero.scene_wind = 0.25
		if hero.tails != null:
			hero.tails.pull = way * 2600.0
		# (rocked back as by a blow while it holds him, unless he strikes: the pictures every hero has for it, as in the entrance)
		hero.fling_pic = [46, 0.2 + 0.12 * _beat_now()] if hero.held > 0.0 and hero._act == "" and (hero.big == null or not hero.big.active()) else []
	elif _leaned:
		_leaned = false
		hero.scene_wind = 0.0
		hero.fling_pic = []
		if hero.tails != null:
			hero.tails.pull = Vector2.ZERO


func blast_begins() -> void:
	_sil = {"t": 0.0, "at": m.world, "all": false}

func self_still() -> void:
	_sil = {"t": 0.0, "at": m.world, "all": true}


## What the blast has driven up into the air, as it ends: the rain of all the wedge, high over it.
func _make_drops(at: Vector2, way: Vector2, half: float, n: int, far := 10.5) -> void:
	_drops = []
	for i in n:
		var d: float = 1.0 + (far - 1.0) * sqrt(randf())
		var an := deg_to_rad(randf_range(-half, half))
		var w: Vector2 = at + way.rotated(an) * d
		var near := clampf(1.0 + (w.x + w.y - at.x - at.y) / 11.0, 0.6, 2.1)
		_drops.append({"at": w, "z": randf_range(20.0, 90.0 + 9.0 * d), "d": d, "k": near, "v": 0.0, "gone": false, "late": 0.5 * randf()})


## Whether `p` is in the blast.
func blown(p: Vector2) -> bool:
	if _sil.is_empty() or not is_instance_valid(m):
		return false
	if _sil["all"]:
		return p.distance_to(m.world) < 2.1 and F.move == "still"
	return F.in_blast(m, p)


## (heroes/kit.gd `hang`) A shot of the hero's: 2, it is swept away (by the blast; by the wall of the great bell he stands under); 0, it flies.
func _hangs(p: Vector2, _was: bool) -> int:
	if F.shut and F.bell != null:
		var d := p.distance_to(F.bell)
		return 2 if d > 0.95 and d < 2.0 else 0
	return 2 if blown(p) else 0


## His breath ends: all that it drove up comes down.
func blast_ends() -> void:
	if _sil.is_empty() or _sil.has("off"):
		return
	_sil["way"] = F.out_way(m)
	_sil["from"] = m.world
	if _sil["all"]:
		_make_drops(m.world, m.face, 180.0, 40, 2.2)
	else:
		_make_drops(m.world, _sil["way"], float(F.BLAST["half"]) + 1.0, 130)
	_let_fall(1.0)


func _let_fall(k: float) -> void:
	for d in _drops:
		d["v"] = 500.0 * k
	if _sil.has("all"):
		_sil["off"] = true


## Whether what came down came down on `p`.
func fell_on(p: Vector2) -> bool:
	if not _sil.has("way"):
		return false
	var d: Vector2 = p - _sil["from"]
	return d.length() > 0.4 and d.length() < 10.0 and absf(rad_to_deg((_sil["way"] as Vector2).angle_to(d))) < 23.0 + rad_to_deg(atan2(0.35, d.length()))


# --- THE CARPET ---

## The roll off his shoulder, down before his boots.
func roll_down(from: Vector2, f: Vector2) -> void:
	_rug = {"from": from, "to": from + f * 1.2, "v": 0.0, "t": 0.0, "pull": -1.0, "off": -1.0, "drop": 0.0, "f": f, "up": lift(from)}


func carpet_out(from: Vector2, to: Vector2, speed: float) -> void:
	_rug = {"from": from, "to": to, "v": speed, "t": 0.0, "pull": -1.0, "off": -1.0, "f": (to - from).normalized(), "up": lift(from), "near": true, "creases": [], "folds": []}
	# (how it comes to lie: a crease here and there, none quite square to it; and, once it has been pulled, great wrinkles)
	var d := 0.7
	while d < from.distance_to(to):
		_rug["creases"].append([d, randf_range(-0.45, 0.45), randf_range(2.0, 6.0), randf_range(0.08, 0.2), 1.0 if randf() < 0.5 else -1.0, randf_range(0.7, 2.6)])
		d += randf_range(0.9, 2.6)
	d = 0.3
	while d < from.distance_to(to):
		# (no two alike: a great one, a low one, a small one)
		var big := randf()
		_rug["folds"].append([d, randf_range(-0.6, 0.6), 6.0 + 18.0 * big * big + 3.0 * randf(), 0.12 + 0.24 * big, 1.0 if randf() < 0.5 else -1.0, randf_range(0.8, 3.2)])
		d += 0.45 + 0.9 * big + 0.4 * randf()


func carpet_goes(secs: float) -> void:
	if not _rug.is_empty() and not _rug.has("going"):
		_rug["going"] = true
		_rug["off"] = secs


## Pulled by the end at `end`: a fold runs along it to the other.
func carpet_pulled(end: Vector2) -> void:
	if not _rug.is_empty():
		_rug["pull"] = 0.0
		_rug["near"] = end.distance_to(_rug["from"]) < end.distance_to(_rug["to"])
		_throw_stones(end, 0.5, 4)


# --- HIS END ---

func end(with_bell: bool) -> void:
	# (he turns as he staggers till we see his face, and his left, where the bell will stand, is beside him or behind him to the eye: he lies before it, seen whole)
	var to := Vector2(1, 0)
	for q in [Vector2(1, 1), Vector2(1, 0), Vector2(1, -1)]:
		if absf(q.angle_to(m.face)) < absf(to.angle_to(m.face)) - 0.01:
			to = q
	_end = {"bell": with_bell, "at": m.world, "from": m.face, "face": to.normalized()}
	blast_ends()
	_rug = {} if _rug.is_empty() else _rug
	carpet_goes(0.5)


## Where on the ground a thing of his end lies: tiles before him, tiles to his left.
func _by(before: float, left: float) -> Vector2:
	var f: Vector2 = _end["face"]
	return (_end["at"] as Vector2) + f * before + f.orthogonal() * left


func _step_end() -> void:
	var s: float = m._dead_for
	var f: Vector2 = _end["face"]
	var turn: float = (_end["from"] as Vector2).angle_to(f)
	m.face = f if s > 0.42 else (_end["from"] as Vector2).rotated(signf(turn) * minf(absf(turn), PI / 4.0 * floorf(s / 0.105)))
	if s > 0.05 and not _end.has("a"):
		_end["a"] = true
		_say("cf_end_pours")
	if s > 0.45 and not _end.has("b"):
		_end["b"] = true
		if _brass == null:
			# (out of his hand, over and down: its mouth to him, where his hand will come to lie)
			var way := (f * 0.91 - f.orthogonal() * 0.41).normalized()
			fling_brass(_by(0.6, -0.5), _by(1.95, -1.52) + way * 1.4, F.bent)
			_brass_to["face"] = -way
	# (the yoke is broken: the bell is off him, on one side of its lip, over and back, and stays askew)
	if s > 1.55 and _end["bell"]:
		var i := mini(6, int((s - 1.55) / 0.075))
		if i != int(_end.get("tip", -1)):
			_end["tip"] = i
			# (it leans away from him and across the picture, that one sees it lean)
			var l := f.orthogonal()
			_end["it"] = thing("p.tiph" if F.hole else "p.tip", i, _by(-0.3, 1.35), Vector2(-1, -1).normalized() if l.x - l.y > -0.01 else Vector2(1, 1).normalized(), 0.0, _end.get("it"))
			if i == 1 or i == 3:
				_throw_stones(_by(-0.3, 1.35), 1.0, 8 if i == 1 else 3)
	if s > (1.66 if _end["bell"] else 2.0) and not _end.has("d"):
		_end["d"] = true
		_say("cf_end_bell")
		_rock = 1.6 if not _end["bell"] else 0.0
		clang(_by(-0.3, 1.35) if _end["bell"] else (F.bell if F.bell != null else _end["at"]), 1.6, true)
		F.windows = 99
	if s > 3.05 and not _end.has("e"):
		_end["e"] = true
		_say("cf_end_voice")
	if s > 6.0 and not _end.has("f"):
		_end["f"] = true
		m.mgr.sfx.mix = {}


func _say(key: String) -> void:
	F.snd(m, key)


# --- each frame ---

func _process(dt: float) -> void:
	if not is_instance_valid(m):
		queue_free()
		return
	var us := Time.get_ticks_usec()
	t += dt
	F.under(m, dt, m.mgr.hero)
	_jump = move_toward(_jump, 0.0, dt * 3.4)
	_lit = move_toward(_lit, 0.0, dt * 2.6)
	for q in _cracks:
		q[3] = float(q[3]) + dt
	if _cut != null and _cut.has_meta("at"):
		_cut.position = (_cut.get_meta("at") as Vector2) + _hop()
		_cut.rotation = _tilt()
	_step_says(dt)
	# THE HORN BUCKS at each beat, and all of him with it, his coat and the great bell swinging after (monster.gd lays his picture anew each frame, before this)
	var hard := _beat_now()
	_buck = Vector2.ZERO
	if hard > 0.0 and m._sprite != null:
		var fw := Iso.to_screen(F.out_way(m).x, F.out_way(m).y).normalized()
		_buck = -(fw * Vector2(1.0, 0.6)) * 5.0 * hard
		m._sprite.position += _buck
		m._sprite.rotation = -signf(fw.x) * 0.022 * hard * (1.0 if absf(fw.x) > 0.2 else 0.0)
		_bucked = true
	elif _bucked and m._sprite != null:
		_bucked = false
		m._sprite.rotation = 0.0
	if not _end.is_empty():
		_step_end()
	for q in _stones:
		q["t"] += dt
		q["at"] += q["v"] * dt
		q["vz"] -= 620.0 * dt
		q["z"] = maxf(0.0, q["z"] + q["vz"] * dt)
	_stones = _stones.filter(func(q): return q["t"] < q["life"])
	for q in _rings + _dents:
		q["t"] += dt
	_rings = _rings.filter(func(q): return q["t"] < 0.55)
	_dents = _dents.filter(func(q): return q["t"] < 1.6)
	for g in _glints:
		g[1] += dt
	_glints = _glints.filter(func(g): return g[1] < 0.1)
	_shiver = move_toward(_shiver, 0.0, dt * 2.5)
	if not _sil.is_empty():
		_sil["t"] += dt
	_step_drops(dt)
	_step_birds(dt)
	if _fly.has("s"):
		_fly["t"] += dt
		var u := clampf(_fly["t"] / _fly["secs"], 0.0, 1.0)
		thing("p.fall", mini(6, int(u * 7.0)), (_fly["from"] as Vector2).lerp(_fly["to"], u), _fly["face"], 150.0 * (1.0 - u * u) + 60.0 * sin(u * PI) + 35.0, _fly["s"])
	if _brass_to.has("t") and _brass != null:
		_brass_to["t"] += dt
		var u := clampf(_brass_to["t"] / 0.6, 0.0, 1.0)
		var at: Vector2 = (_brass_to["from"] as Vector2).lerp(_brass_to["to"], u)
		if u >= 1.0:
			lay_brass(_brass_to["to"], _brass_to["face"], _brass_to["bent"])
			_throw_stones(at, 0.3, 3)
		else:
			thing("p.fly", int(u * 14.0) % 8, at, _brass_to["face"], 70.0 * (1.0 - u) + 110.0 * sin(u * PI), _brass)
	if _bell != null and _rock > 0.0:
		_rock = move_toward(_rock, 0.0, dt * 0.9)
		var holed: bool = F.hole
		thing("p.bellh" if holed else "p.bell", int(fmod(t * 14.0, 8.0)) if _rock > 0.05 else 0, _bell_at(), _bell.get_meta("way", m.face if not m.dead else _end.get("face", m.face)), 0.0, _bell)
	if F.shut and m.mgr.hero != null:
		_shut = move_toward(_shut, 1.0, dt * 6.0)
	else:
		_shut = move_toward(_shut, 0.0, dt * 5.0)
	if not _rug.is_empty():
		_rug["t"] += dt
		if _rug["pull"] >= 0.0:
			_rug["pull"] += dt
		if _rug.has("going"):
			_rug["off"] -= dt
			if _rug["off"] <= -0.45:
				_rug = {}
	_step_windows(dt)
	_step_signs(dt)
	_step_pour(dt)
	_step_water(dt)
	queue_redraw()
	_wet.queue_redraw()
	_air.queue_redraw()
	_night.queue_redraw()
	_split.queue_redraw()
	_keep.visible = F.shut and _shut > 0.3
	_mask.visible = _keep.visible
	_mask.queue_redraw()
	cost[0] += Time.get_ticks_usec() - us
	cost[1] += 1


func _begin_windows() -> void:
	if not is_instance_valid(m):
		return
	# (floor 11 painted anew has windows of its own, and their light on the wet stones is its own too: ward_anew.gd; a clang lights them as it comes to them)
	_ward = m.mgr.main.get("prison_anew") if m.mgr.main != null else null
	if _ward != null and not _ward.has_method("light_windows"):
		_ward = null
	if _ward != null:
		_hall = _ward._win.filter(func(w): return w["hall"])
		_hall.sort_custom(func(a, b): return a["at"].distance_squared_to(m.world) < b["at"].distance_squared_to(m.world))
		_places = _hall.map(func(w): return [w["at"].x, w["at"].y, float(w["z"]) * 39.2, 0.5 if w["face"] == "y" else -0.5])
	for w in _places:
		_bright.append(0.0)
		_holds.append(0.0)
		if _ward != null:
			continue
		# (it stands in its wall: whoever walks before the house is before it)
		var n := Node2D.new()
		n.position = Iso.to_screen(w[0], w[1])
		n.draw.connect(_window.bind(n, w))
		n.modulate.a = 0.0
		n.visible = false
		m.mgr.stands.add_child(n)
		_panes.append(n)


## A CLANG GOES THROUGH THE SQUARE: from `at` outward, `WAVE` tiles a second, and each window it comes to lights.
const WAVE := 15.0

func _light(at: Vector2, reach: float, bright: float) -> void:
	_waves.append({"at": at, "t": 0.0, "reach": reach, "bright": bright, "k": randi() % 1000})


func _step_windows(dt: float) -> void:
	for q in _waves:
		var r0: float = q["t"] * WAVE
		q["t"] += dt
		for i in _places.size():
			var d: float = (q["at"] as Vector2).distance_to(Vector2(_places[i][0], _places[i][1]))
			if d >= r0 and d < q["t"] * WAVE and d < float(q["reach"]):
				_holds[i] = maxf(_holds[i], 0.35 + 3.2 * pow(float(q["bright"]), 2.0))
				_bright[i] = maxf(_bright[i], float(q["bright"]))
	_waves = _waves.filter(func(q): return q["t"] * WAVE < float(q["reach"]))
	for i in _places.size():
		_holds[i] -= dt
		var stay: float = 1.0 if not _end.is_empty() and F.windows > 90 else (0.4 if i < F.windows else 0.0)
		if _holds[i] <= 0.0:
			_bright[i] = move_toward(_bright[i], minf(stay, maxf(_bright[i], 0.4)), dt * 0.8)
		if _ward == null:
			_panes[i].modulate.a = clampf(_bright[i] * 1.25, 0.0, 1.0)
			_panes[i].visible = _bright[i] > 0.02
			continue
		var w: Dictionary = _hall[i]
		var lit: bool = _bright[i] > (0.2 if int(w["state"]) >= 2 else 0.3)
		if lit != (int(w["state"]) >= 2):
			_ward._set_win(w, int(w["folk"]) if lit else 0)


## Water off the stones: the beads that jump, the crowns where a drop comes down.
func _bead(at: Vector2, up: float, n: int, wide := 1.0) -> void:
	if _beads.size() > 220:
		return
	for i in n:
		_beads.append([at, 3.0, up * randf_range(0.6, 1.2), Vector2.from_angle(randf() * TAU) * randf_range(0.3, 1.3) * wide, 0.0])


func _step_water(dt: float) -> void:
	for q in _beads:
		q[4] += dt
		q[0] += q[3] * dt
		q[1] += q[2] * dt
		q[2] -= 560.0 * dt
	_beads = _beads.filter(func(q): return q[1] > 0.0)
	for q in _crowns:
		q[1] += dt
	_crowns = _crowns.filter(func(q): return q[1] < 0.34)
	# THE TOLL IS SEEN COMING: as he lifts the handbell the slabs between him and the hero already hum, and the rain on them dances
	if F.move == "toll" and F.t < float(F.STROKE["hit"]) and F.t > 0.1:
		var L := _toll_way()
		if randf() < dt * 42.0:
			_bead(L[0].lerp(L[1], randf()) + Vector2(randf_range(-0.4, 0.4), randf_range(-0.4, 0.4)), 60.0 + 70.0 * F.t, 2, 0.5)
	# (and off the stones at the heels of the hero who stands in it)
	if _leaned and m.mgr.hero != null and _beads.size() < 200:
		for i in int(dt * 46.0 + randf()):
			_beads.append([m.mgr.hero.world + Vector2.from_angle(randf() * TAU) * 0.35, 2.0, randf_range(20.0, 70.0), F.out_way(m) * randf_range(3.0, 7.0), 0.0, SPRAY[1 + randi() % 2]])
	for q in F.tolls:
		var s: float = q["t"] / float(F.STROKE["later"])
		var n := _slabs(q["from"], q["to"])
		var i: int = q.get("wet", 0)
		while i < n and s > (i + 0.5) / n * 0.86:
			_bead((q["from"] as Vector2).lerp(q["to"], (i + 0.5) / n), 170.0 + 60.0 * i / n, 7)
			i += 1
		q["wet"] = i


func _slabs(from: Vector2, to: Vector2) -> int:
	return maxi(3, int(from.distance_to(to) / 0.85))


## From where his club will strike to where the hero stands now.
func _toll_way() -> Array:
	var at: Vector2 = m.world + m.face * 1.7
	var hero = m.mgr.hero
	var to: Vector2 = m.world + (hero.world - m.world).limit_length(float(F.STROKE["far"])) if hero != null else at
	return [at, to]


func _bell_at() -> Vector2:
	return Iso.to_world(_bell.position)


func _step_drops(dt: float) -> void:
	if _drops.is_empty():
		return
	if not _sil.has("off"):
		return
	var left := false
	for d in _drops:
		if d["gone"]:
			continue
		left = true
		# (not all at one stroke: over half a second)
		d["late"] -= dt
		if d["late"] > 0.0:
			continue
		d["z"] -= d["v"] * dt
		d["v"] += 900.0 * dt
		if d["z"] <= 0.0:
			d["gone"] = true
			_crowns.append([px(d["at"]), 0.0, float(d["k"]) * randf_range(0.7, 1.0), true])
	if not left:
		_drops = []


func _step_birds(dt: float) -> void:
	if F.move == "shout" and F.t > 0.2 and F.t < 0.3 and _leaves.is_empty():
		# (what lies about the square, sucked up off the stones toward him)
		for i in 22:
			var from: Vector2 = m.world + F.out_way(m).rotated(randf_range(-0.55, 0.55)) * randf_range(3.6, 9.5)
			_leaves.append({"at": from, "z": randf_range(0.0, 8.0), "v": (m.world - from).normalized() * randf_range(0.6, 1.8), "vz": randf_range(22.0, 105.0), "w": randf() * TAU, "k": randi() % 3, "t": 0.0})
	for q in _leaves:
		if not _sil.has("off") and blown(q["at"]):
			q["v"] = (q["v"] as Vector2) + ((q["at"] as Vector2) - m.world).normalized() * 46.0 * dt
			q["vz"] = maxf(q["vz"], 30.0)
		q["t"] += dt
		q["at"] += q["v"] * dt
		q["vz"] -= (90.0 if q["t"] < 1.2 else 260.0) * dt
		q["z"] = q["z"] + q["vz"] * dt
		q["w"] += dt * 9.0
	_leaves = _leaves.filter(func(q): return q["z"] >= 0.0)
	if F.move == "shout" and F.t > 0.3 and F.t < 0.4 and _birds.is_empty():
		# (startled off the roofs and the stones as he fills himself)
		for i in 5:
			var way: Vector2 = F.out_way(m).rotated(randf_range(-0.3, 0.3))
			_birds.append({"at": m.world + way * randf_range(4.2, 8.0) + way.orthogonal() * randf_range(-1.6, 1.6), "z": randf_range(10.0, 34.0), "v": way.rotated(randf_range(-0.6, 0.6)) * randf_range(0.8, 1.6), "vz": randf_range(48.0, 90.0), "k": randf_range(0.85, 1.15), "beat": randf(), "t": 0.0})
	for b in _birds:
		if not _sil.has("off") and blown(b["at"]):
			b["v"] = (b["v"] as Vector2) + ((b["at"] as Vector2) - m.world).normalized() * 30.0 * dt
			b["beat"] += dt * 5.0
		b["t"] += dt
		b["at"] += b["v"] * dt * (1.0 if b["t"] < 0.9 else 3.4)
		b["z"] += b["vz"] * dt
		b["beat"] += dt * 4.6
	_birds = _birds.filter(func(b): return b["z"] < 420.0)


# --- DRAWN ON THE FLOOR ---

func _quad(c: CanvasItem, pts: Array, col: Color) -> void:
	if pts.size() <= 4:
		# (thin or folded over itself it is still drawn, and there is nothing to cut into triangles)
		c.draw_primitive(PackedVector2Array(pts), PackedColorArray([col]), PackedVector2Array())
		return
	c.draw_colored_polygon(PackedVector2Array(pts), col)


func _stone(c: CanvasItem, at: Vector2, w: float, tilt: float, e: float, k: int) -> void:
	var q := [at + Vector2(-w, tilt), at + Vector2(0, -w * 0.46), at + Vector2(w, -tilt), at + Vector2(0, w * 0.46)]
	if k == 5 or k == 6 or k == 4:
		var col: Color = [Color("#cedef4"), Color("#5a8078"), GOLD[4]][k - 4]
		_quad(c, [q[0], q[1], q[2]], col)
		return
	_quad(c, [q[0], q[3], q[3] + Vector2(0, e), q[0] + Vector2(0, e)], STONE[1])
	_quad(c, [q[3], q[2], q[2] + Vector2(0, e), q[3] + Vector2(0, e)], STONE[0])
	_quad(c, q, STONE[k])
	c.draw_line(q[0], q[1], STONE[4], 1.0)


## THE PAVING HE BREAKS: its own flags, along its own joints (the square's laying, src/art/ward_anew.ts `laid`, told over here): a row is `ROW` tiles deep, two flags to every `LONG`.
const ROW := 0.42
const LONG := 1.1
## (what lies under the flags and what they are, dark to light: the deep; the earth; a flag's side in the shade and in the light; its face; its broken edge)
const PAVE: Array[Color] = [Color("#0c0c1a"), Color("#1d1c30"), Color("#2c3048"), Color("#454c68"), Color("#5a6380"), Color("#8e98b2")]


static func _h2(i: int, j: int, s: int) -> float:
	var n: int = (i * 374761393 + j * 668265263 + s * 1442695041) & 0xffffffff
	n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
	n = ((n ^ (n >> 15)) * 1911520717) & 0xffffffff
	return float(n ^ (n >> 16)) / 4294967296.0


## The flag under a point: [which, its row].
static func _flag(p: Vector2) -> Vector2i:
	var row := floori(p.y / ROW)
	var s := p.x / LONG + (0.37 if row & 1 else 0.0) + 7.0
	var k := floori(s)
	return Vector2i(k * 2 + (1 if s - k > 0.62 + 0.2 * _h2(k, row, 36) else 0), row)


## Where it lies, tiles.
static func _lies(c: Vector2i) -> Rect2:
	var k := floori(c.x / 2.0)
	var cut := 0.62 + 0.2 * _h2(k, c.y, 36)
	var x0 := (k + (cut if c.x & 1 else 0.0) - 7.0 - (0.37 if c.y & 1 else 0.0)) * LONG
	return Rect2(x0, c.y * ROW, ((1.0 - cut) if c.x & 1 else cut) * LONG, ROW)


## A HOLE IN THE PAVING, `r` tiles about `at`: whole flags are out of it. Under the brink of those that stay one sees how thick they are and the earth they lay in, and only far in it is
## dark; every broken edge has its light. Some at the brink stand tipped. `shut`, 0 to 1: the flags drop back into their places, the outermost first; at 1 it lies whole again.
func _hole(at: Vector2, r: float, k: int, shut: float) -> void:
	var out := {}
	var falls := {}
	var first := _flag(at)
	var n := ceili(r / ROW) + 1
	for j in range(-n, n + 1):
		for i in range(-n * 2, n * 2 + 1):
			var c := Vector2i(first.x + i, first.y + j)
			var d: float = _lies(c).get_center().distance_to(at) / r
			if c != first and d > 0.72 + 0.34 * h(c.x * 7 + c.y, k):
				continue
			var goes := 0.05 + 0.75 * (1.0 - minf(1.0, d)) + 0.12 * h(c.x + c.y * 5, k)
			if shut >= goes + 0.08:
				continue
			if shut > goes:
				falls[c] = (shut - goes) / 0.08
			out[c] = true
	# (the ground under them)
	for c in out:
		var R := _lies(c)
		_put(PackedVector2Array([px(R.position), px(Vector2(R.end.x, R.position.y)), px(R.end), px(Vector2(R.position.x, R.end.y))]), PAVE[0])
	# (the sides of the hole, under the brinks at its back: the flags' own thickness, then the earth, as far down as the hole is open there)
	for c in out:
		var R := _lies(c)
		for side in 2:
			var a: Vector2 = R.position
			var b: Vector2 = Vector2(R.end.x, R.position.y) if side == 0 else Vector2(R.position.x, R.end.y)
			var steps := maxi(2, ceili(a.distance_to(b) / 0.14))
			for q in steps:
				var u0 := a.lerp(b, float(q) / steps)
				var u1 := a.lerp(b, float(q + 1) / steps)
				var mid := (u0 + u1) / 2.0
				if out.has(_flag(mid + (Vector2(0, -0.03) if side == 0 else Vector2(-0.03, 0)))):
					continue
				var deep := 0.0
				var most := 13.0 + 8.0 * h(q + c.x * 3, c.y + side)
				while deep < most and out.has(_flag(mid + Vector2.ONE * (0.02 + (deep + 2.0) / 32.0))):
					deep += 2.0
				var p0 := px(u0)
				var p1 := px(u1)
				var thick := minf(deep, 6.0)
				_put(PackedVector2Array([p0, p1, p1 + Vector2(0, thick), p0 + Vector2(0, thick)]), PAVE[3 if side == 0 else 2])
				if deep > thick:
					_put(PackedVector2Array([p0 + Vector2(0, thick), p1 + Vector2(0, thick), p1 + Vector2(0, deep), p0 + Vector2(0, deep)]), PAVE[1])
				_put_line(p0, p1, PAVE[5] if side == 0 else PAVE[4], 2.0)
	# (what broke lies down there; and the near brinks, lit where they are broken)
	for c in out:
		var R := _lies(c)
		if R.size.x > 0.5 and h(c.x, c.y + k) > 0.45 and not falls.has(c):
			var o := px(R.get_center()) + Vector2(0, 5)
			var w := 7.0 + 5.0 * h(c.x, k)
			_put(PackedVector2Array([o + Vector2(-w, -2), o + Vector2(-2, -5), o + Vector2(w, 1), o + Vector2(3, 5)]), PAVE[2])
			_put_line(o + Vector2(-w, -2), o + Vector2(-2, -5), PAVE[3], 2.0)
		for side in 2:
			var a: Vector2 = Vector2(R.position.x, R.end.y) if side == 0 else Vector2(R.end.x, R.position.y)
			var steps := maxi(2, ceili(a.distance_to(R.end) / 0.14))
			for q in steps:
				var u0 := a.lerp(R.end, float(q) / steps)
				var u1 := a.lerp(R.end, float(q + 1) / steps)
				if not out.has(_flag((u0 + u1) / 2.0 + (Vector2(0, 0.03) if side == 0 else Vector2(0.03, 0)))):
					_put_line(px(u0), px(u1), PAVE[5] if h(q + c.x, c.y) > 0.3 else PAVE[4], 2.0)
	# (flags at the brink that were heaved up, not out)
	var brink := {}
	for c in out:
		var R := _lies(c)
		for p in [Vector2(R.get_center().x, R.position.y - 0.1), Vector2(R.get_center().x, R.end.y + 0.1), Vector2(R.position.x - 0.1, R.get_center().y), Vector2(R.end.x + 0.1, R.get_center().y)]:
			var e := _flag(p)
			if not out.has(e) and h(e.x * 3 + e.y, k + 1) > 0.42:
				brink[e] = p
	for c in brink:
		var R := _lies(c)
		var up := (5.0 + 8.0 * h(c.x, c.y + k)) * clampf((1.0 - shut) * 3.0, 0.0, 1.0)
		var z := []
		for p in [R.position, Vector2(R.end.x, R.position.y), R.end, Vector2(R.position.x, R.end.y)]:
			# (highest at the hole)
			z.append(up * clampf(1.0 - (p as Vector2).distance_to(brink[c]) / 0.62, 0.0, 1.0))
		_slab(R, z, 4 if h(c.x, c.y) > 0.5 else 3)
	for c in falls:
		var up: float = 22.0 * (1.0 - float(falls[c]) * float(falls[c]))
		_slab(_lies(c), [up, up * 0.7, up * 0.8, up * 1.1], 4)
	_give(self)


## One flag of it, each corner so high over its place, on its own shade.
func _slab(R: Rect2, z: Array, tone: int, edge := 5) -> void:
	var g := [R.position, Vector2(R.end.x, R.position.y), R.end, Vector2(R.position.x, R.end.y)]
	var q := PackedVector2Array()
	var foot := PackedVector2Array()
	for i in 4:
		q.append(px(g[i], z[i]))
		foot.append(px(g[i]))
	_put(foot, PAVE[1])
	_put(PackedVector2Array([q[3], q[2], foot[2], foot[3]]), PAVE[3])
	_put(PackedVector2Array([q[2], q[1], foot[1], foot[2]]), PAVE[2])
	_put(q, PAVE[tone])
	_put_line(q[0], q[1], PAVE[edge], 2.0)
	_put_line(q[0], q[3], PAVE[edge], 2.0)


func _draw() -> void:
	if not is_instance_valid(m):
		return
	_draw_puddle()
	for q in _dents:
		_hole(q["at"], q["r"], q["k"], clampf((q["t"] - 0.9) / 0.7, 0.0, 1.0))
	# (and before it runs: the slabs on its way hum under the rain as he lifts his bell, more and more)
	if F.move == "toll" and F.t < float(F.STROKE["hit"]) and F.t > 0.1:
		var L := _toll_way()
		var n := _slabs(L[0], L[1])
		var k: float = clampf(F.t / float(F.STROKE["hit"]), 0.0, 1.0)
		for i in n:
			var u := (i + 0.5) / n
			var at: Vector2 = L[0].lerp(L[1], u)
			_stone(self, px(at, (3.0 + 9.0 * k * k) * absf(sin(F.t * 30.0 + i * 1.7))), 17.0 + 8.0 * h(i, 5), (h(i, 7) - 0.5) * 16.0 * k, 5.0, 2 + i % 2)
	# (a toll on its way: the stones thrown up one after another, the later the higher)
	for q in F.tolls:
		var L: Vector2 = q["to"] - q["from"]
		var n := maxi(3, int(L.length() / 0.85))
		var s: float = q["t"] / float(F.STROKE["later"])
		for i in n:
			var u := (i + 0.5) / n
			var age: float = (s - u * 0.86) * float(F.STROKE["later"])
			if age < 0.0 or age > 0.42:
				continue
			var at: Vector2 = q["from"] + L * u + L.normalized().orthogonal() * (h(i, 3) - 0.5) * 0.5
			_hole(at, 0.34 + 0.12 * u, i, 0.0)
			_stone(self, px(at, (26.0 + 34.0 * u) * sin(age / 0.42 * PI)), 21.0 + 11.0 * h(i, 5), (h(i, 7) - 0.5) * 22.0, 7.0, 2 + i % 2)
		# (and where it will come up the stones already tremble)
		if s > 0.1:
			for i in 7:
				var an := TAU * i / 7.0 + 0.4
				var at: Vector2 = q["to"] + Vector2.from_angle(an) * 0.95
				_stone(self, px(at, 2.0 + 5.0 * s * absf(sin(q["t"] * 38.0 + i * 2.0))), 13.0 + 5.0 * h(i, 9), (h(i, 4) - 0.5) * 9.0 * s, 4.0, 2 + i % 2)
	_draw_rug()
	_draw_signs()
	_draw_blast(self, false)
	_aimed()
	# (his bell's shadow, where it will come down)
	if F.move == "heave" and F.K.has("to") and _bell == null:
		var u := clampf((F.t - float(F.BELL["shade"])) / 0.9, 0.0, 1.0)
		var o := px(F.K["to"])
		for k in 3:
			var pts := []
			for i in 26:
				var an := TAU * i / 26.0
				var r: float = float(F.BELL["half"]) * (0.45 + 0.55 * u) * [1.08, 0.94, 0.72][k] * (0.97 + 0.06 * h(i + int(F.t * 10.0) * 0, k))
				pts.append(o + Vector2(cos(an) * r * 45.0, sin(an) * r * 22.5))
			_quad(self, pts, Color(0.03, 0.02, 0.06, [0.25, 0.3, 0.35][k] * (0.5 + 0.5 * u)))
	for q in _rings:
		if q["dust"]:
			_crest(q)
	for q in _stones:
		if q["z"] < 30.0:
			_stone(self, px(q["at"], q["z"]), q["r"], 5.0 * sin(q["w"] + q["t"] * 14.0), 5.0, q["c"])


# --- WHERE HE WILL STRIKE, SAID BY RAIN, WET STONES AND A BELL (crier_fight.gd `signs`: its ground, how far on it is). No line and no shape: what one sees is the square itself. ---

const Room := preload("res://scripts/room_signs.gd")
const PINK := Color("ff5a92")
const HOTTEST := Color("ffd25e")
## (a check wants the square without them)
var mute := false
var _room = null
var _now: Array = []       # the signs of this frame, by what they are: [key, outline, k]
var _dry := {}             # key -> {"stones": [[Rect2, how near its middle], ...], "at": outline's first corner}
var _curtain: Array = []

## Its light: pink from early on, gold in the last quarter.
static func heat(k: float) -> Color:
	return PINK.lerp(HOTTEST, clampf((k - 0.74) / 0.18, 0.0, 1.0))


## The stones a blow will find: those whose middle it has, and here and there one more at its rim (its edge is as the floor is laid).
func _flags(key: String, on: PackedVector2Array) -> Array:
	var D: Dictionary = _dry.get(key, {})
	if not D.is_empty() and (D["at"] as Vector2).distance_to(on[0]) < 0.04 and (D["far"] as Vector2).distance_to(on[on.size() / 2]) < 0.04:
		return D["stones"]
	var box := Rect2(on[0], Vector2.ZERO)
	for p in on:
		box = box.expand(p)
	var out: Array = []
	for r: Rect2 in Room.Paving.within("square", box.grow(0.3)):
		var c := r.get_center()
		if m.mgr.map != null and not m.mgr.map.walkable(floori(c.x), floori(c.y)):
			continue
		var n := 0
		for q in [c, r.position + r.size * Vector2(0.2, 0.25), r.position + r.size * Vector2(0.8, 0.25), r.position + r.size * Vector2(0.2, 0.75), r.position + r.size * Vector2(0.8, 0.75)]:
			n += 1 if Geometry2D.is_point_in_polygon(q, on) else 0
		if n >= 3 or n >= 1 and Room.Paving.h2(int(c.x * 10.0), int(c.y * 10.0), 3) < 0.62:
			out.append(r)
	_dry[key] = {"stones": out, "at": on[0], "far": on[on.size() / 2]}
	return out


## For a check, while the game stands still: the square as it is without them, and back.
var _kept := []
func bare_of_signs(on: bool) -> void:
	if on:
		_kept = [_now, _beads, _curtain]
		_now = []
		_beads = []
		_curtain = []
	elif not _kept.is_empty():
		_now = _kept[0]
		_beads = _kept[1]
		_curtain = _kept[2]
	if _room != null:
		_room.visible = not on
	queue_redraw()
	_air.queue_redraw()


func _step_signs(dt: float) -> void:
	_now = []
	if mute or not is_instance_valid(m) or m.dead:
		return
	if _room == null:
		_room = Room.of(m.mgr.perils, "square")
		if _room != null:
			_room._lay()
	for q in F.signs():
		var key: String = q["key"]
		var k := clampf(float(q["k"]), 0.0, 1.0)
		var on: PackedVector2Array = q["out"]
		_now.append([key, on, k])
		match key:
			"toll", "toll on":
				# (the stones swell like the lid of a pot and rattle, quicker and quicker, light in their joints; the water runs off them on every side)
				var c := Vector2.ZERO
				for p in on:
					c += p / on.size()
				var r: float = F.STROKE["r"]
				if _room != null and k > 0.03:
					_room.stones(key, {"kind": Room.DISC, "at": c, "size": [r], "from": c, "run": [0.0, r * 2.4]}, 0.3 + 0.7 * k, {"sink": -4.0 - 7.0 * k * k, "hop": 2.5 + 7.0 * k, "tilt": 2.5 + 5.0 * k, "open": 0.05 + 0.04 * k, "beat": 16.0, "warm": 1.8 - 0.8 * k, "dust": 8.0})
				if randf() < dt * (14.0 + 60.0 * k):
					var w := Vector2.from_angle(randf() * TAU)
					_beads.append([c + w * r * randf_range(0.5, 1.05), 3.0, randf_range(20.0, 60.0 + 60.0 * k), w * randf_range(1.0, 3.2), 0.0, heat(k) if randf() < k * 0.8 else Color(0.86, 0.92, 1.0)])
			"club":
				if randf() < dt * 60.0 * k:
					var c := on[randi() % on.size()].lerp(on[randi() % on.size()], randf() * 0.6)
					_beads.append([c, 3.0, randf_range(20.0, 70.0), (c - m.world).normalized() * randf_range(1.0, 3.5), 0.0, heat(k) if randf() < k * 0.7 else Color(0.86, 0.92, 1.0)])
			"bell":
				# (no rain falls there; round it what runs off the bell's lip comes down)
				var c := Vector2.ZERO
				for p in on:
					c += p / on.size()
				for i in int(dt * (190.0 + 240.0 * k) + randf()):
					_curtain.append([c + Vector2.from_angle(randf() * TAU) * (float(F.BELL["in"]) + 0.1 + 0.32 * randf() * randf()), randf_range(30.0, 150.0), 180.0, k, randf() < 0.3 + 0.65 * k])
			"carpet":
				if _room != null and F.move != "stride" and not F.K.has("end"):
					var f: Vector2 = F.K["f"]
					var long: float = (on[0] - m.world).dot(f)
					_room.stones(key, {"kind": Room.BOX, "at": m.world, "way": f, "size": [0.2, long, float(F.CARPET["reach"]) + 0.2], "from": m.world, "run": [0.0, long]}, k, {"sink": 0.5, "hop": 2.0 * k, "tilt": 1.5 * k, "open": 0.035 + 0.02 * k, "beat": 12.0, "warm": 1.0, "dust": 6.0})
				# (before the roll a bow wave of what stood on the stones)
				if F.K.has("end") and F.move == "kick":
					var gone: float = 1.0 + (F.t - float(F.CARPET["kick"])) * float(F.CARPET["roll"])
					var f: Vector2 = F.K["f"]
					for i in 5:
						_beads.append([(F.K["from"] as Vector2) + f * (gone + 0.5) + f.orthogonal() * randf_range(-1.2, 1.2), 3.0, randf_range(50.0, 130.0), f * randf_range(3.0, 8.0) + f.orthogonal() * randf_range(-1.5, 1.5), 0.0, HOTTEST if randf() < 0.3 else Color(0.86, 0.92, 1.0)])
	for key in _dry.keys():
		if not _now.any(func(q): return q[0] == key):
			_dry.erase(key)
	for q in _curtain:
		q[2] = float(q[2]) + dt * 560.0
		q[1] = float(q[1]) - float(q[2]) * dt
		if q[1] <= 0.0:
			_crowns.append([px(q[0]), 0.0, 0.62])
	_curtain = _curtain.filter(func(q): return q[1] > 0.0)


## On the floor: what the rain does there, stone by stone.
func _draw_signs() -> void:
	for q in _now:
		var key: String = q[0]
		var on: PackedVector2Array = q[1]
		var k: float = q[2]
		match key:
			"shout":
				# (his breath draws the water off them: dry, dark, from him outward)
				_dry_stones(key, on, minf(1.0, 0.4 + 1.0 * (F.t / float(F.BLAST["breath"]))), m.world, float(F.BLAST["long"]), 0.5)
			"bell":
				_dry_stones(key, on, 0.5 + 0.5 * k, on[0].lerp(on[14], 0.5), 99.0, 0.5)
			"club":
				_dry_stones(key, on, minf(1.0, 0.25 + 1.3 * k), m.world, float(F.STROKE["reach"]), 0.34)
				_his_shade(k)
				_shivers(key, on, k)
			"carpet":
				if F.move != "stride":
					_joints_run(key, on, k)


func _dry_stones(key: String, on: PackedVector2Array, k: float, from: Vector2, far: float, deep: float) -> void:
	var P := PackedVector2Array()
	var C := PackedColorArray()
	var I := PackedInt32Array()
	for r: Rect2 in _flags(key, on):
		var c := r.get_center()
		var g := clampf(k * 1.7 - 0.6 * minf(1.0, c.distance_to(from) / maxf(far, 0.01)) - 0.25 * h(int(c.x * 9.0), int(c.y * 9.0)), 0.0, 1.0)
		if g <= 0.0:
			continue
		var n := P.size()
		var R := r.grow(-0.02)
		P.append_array(PackedVector2Array([px(R.position), px(Vector2(R.end.x, R.position.y)), px(R.end), px(Vector2(R.position.x, R.end.y))]))
		var col := Color(0.07, 0.06, 0.15, deep * g * (0.72 + 0.5 * h(int(c.y * 11.0), int(c.x * 7.0))))
		C.append_array(PackedColorArray([col, col, col, col]))
		I.append_array(PackedInt32Array([n, n + 1, n + 2, n, n + 2, n + 3]))
	if not I.is_empty():
		RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), I, P, C)


## THE CLUB: his own shade, the bell high in its hand, falls over the stones before him and comes round with his arm.
func _his_shade(k: float) -> void:
	var f: Vector2 = m.face
	var arc := deg_to_rad(float(F.STROKE["arc"]))
	var swing := lerpf(-arc * 0.95, arc * 0.35, k * k * (3.0 - 2.0 * k))
	var far: float = float(F.STROKE["reach"])
	var col := Color(0.04, 0.03, 0.12, 0.26 + 0.34 * minf(1.0, k * 1.6))
	var grow := 0.55 + 0.45 * minf(1.0, k * 1.8)
	# (hat, shoulders, belly; the arm; the bell)
	var u := f.rotated(swing * 0.35)
	var l := u.orthogonal()
	var body := []
	for q in [[0.0, -0.45], [0.35, -0.62], [0.9, -0.66], [1.15, -0.4], [1.2, -0.2], [1.32, -0.52], [1.46, -0.3], [1.62, 0.0], [1.46, 0.3], [1.32, 0.52], [1.2, 0.2], [1.15, 0.4], [0.9, 0.66], [0.35, 0.62], [0.0, 0.45]]:
		body.append(px(m.world + (u * float(q[0]) + l * float(q[1])) * grow))
	_quad(self, body, col)
	var a := f.rotated(swing)
	var b := a.orthogonal()
	var bell := []
	for q in [[0.9, -0.13], [1.55, -0.12], [1.62, -0.26], [2.0, -0.34], [2.36, -0.62], [2.46, -0.5], [2.5, 0.0], [2.46, 0.5], [2.36, 0.62], [2.0, 0.34], [1.62, 0.26], [1.55, 0.12], [0.9, 0.13]]:
		bell.append(px(m.world + (a * float(q[0]) * far / 2.5 + b * float(q[1])) * lerpf(0.75, 1.0, grow)))
	_quad(self, bell, col)


## The puddles on the stones shiver: short lights on the water, here and gone, and what they catch is the enemy's.
func _shivers(key: String, on: PackedVector2Array, k: float) -> void:
	var P := PackedVector2Array()
	var C := PackedColorArray()
	for r: Rect2 in _flags(key, on):
		for i in 5:
			var n := h(int(r.position.x * 19.0) + i * 7, int(r.position.y * 23.0) + i)
			var beat := fposmod(t * (3.0 + 3.0 * k) + n * 9.0, 1.0)
			if beat > 0.35 + 0.4 * k or n > 0.4 + 0.9 * k:
				continue
			var p := px(r.position + r.size * Vector2(h(i, int(n * 97.0)), h(i + 5, int(n * 89.0)))) + Vector2(0, roundf(sin(t * 40.0 + n * 20.0) * 1.2))
			var w := 2.0 + 5.0 * h(i + 3, int(n * 71.0)) * (1.0 - beat)
			P.append_array(PackedVector2Array([p - Vector2(w, 0), p + Vector2(w, 0)]))
			C.append(Color(Color(0.8, 0.88, 1.0).lerp(heat(k), smoothstep(0.05, 0.4, k)), 0.9))
	if P.size() > 1:
		draw_multiline_colors(P, C, 2.0)


## THE CARPET'S LANE: the water in the joints begins to run, ahead of the roll, the whole length of it, glittering.
func _joints_run(key: String, on: PackedVector2Array, k: float) -> void:
	# (drawn a moment after he has let it go)
	if not F.K.has("f"):
		return
	var f: Vector2 = F.K["f"]
	var x := absf(f.x) > 0.5
	var P := PackedVector2Array()
	var C := PackedColorArray()
	var W := PackedVector2Array()
	var WC := PackedColorArray()
	# (behind the roll once it runs there is carpet)
	var gone := -9.0
	if F.K.has("end") and F.move == "kick":
		gone = ((F.K["from"] as Vector2) - m.world).dot(f) + 1.4 + (F.t - float(F.CARPET["kick"])) * float(F.CARPET["roll"])
	for r: Rect2 in _flags(key, on):
		var c := r.get_center()
		var s: float = (c - m.world).dot(f)
		if s < gone:
			continue
		var there := clampf(k * 9.0 - s / 11.0 * 1.6, 0.0, 1.0)
		if there <= 0.0:
			continue
		# (two of its sides: what runs, runs with the lane; across it, it only stands and winks)
		var a := r.position
		var b := Vector2(r.end.x, r.position.y)
		var d := Vector2(r.position.x, r.end.y)
		for e in [[a, b, x], [a, d, not x]]:
			var p0: Vector2 = e[0]
			var p1: Vector2 = e[1]
			if (p1 - p0).dot(f) < 0.0:
				p0 = e[1]
				p1 = e[0]
			var n := h(int(c.x * 13.0) + (1 if e[2] else 0), int(c.y * 17.0))
			WC.append(Color(Color(0.72, 0.84, 1.0).lerp(heat(k), 0.35 * k), (0.42 + 0.25 * n) * there))
			W.append(px(p0))
			W.append(px(p1))
			if e[2]:
				var at := fposmod(t * (2.4 + 2.2 * k) - s * 0.45 + n * 0.8, 1.0)
				var u0 := clampf(at * 1.5 - 0.45, 0.0, 1.0)
				var u1 := clampf(at * 1.5, 0.0, 1.0)
				if u1 > u0:
					P.append(px(p0.lerp(p1, u0)))
					P.append(px(p0.lerp(p1, u1)))
					C.append(Color(Color(0.9, 0.96, 1.0).lerp(heat(k), smoothstep(0.1, 0.45, k)), 0.95 * there))
			elif fposmod(n * 7.0 + t * 3.0, 1.0) < 0.22 + 0.3 * k:
				P.append(px(p0.lerp(p1, 0.2)))
				P.append(px(p0.lerp(p1, 0.75)))
				C.append(Color(heat(k), 0.8 * there))
	if W.size() > 1:
		draw_multiline_colors(W, WC, 2.0)
	if P.size() > 1:
		draw_multiline_colors(P, C, 2.5)


## In the air: what his breath draws in; the curtain round the bell.
func _draw_sign_air() -> void:
	for q in _now:
		if q[0] != "shout" or F.t >= float(F.BLAST["breath"]):
			continue
		# (rain, spray and scraps in the wedge fly to the trumpet, from the stones up)
		var L: Array = F.At.RIM["shout"]
		var r: Vector3 = L[mini(L.size() - 1, int(F.t * 20.0))]
		var rim := px(A1.beside(m.world, m.face, 1, r.x, r.y), r.z)
		var u: float = F.t / float(F.BLAST["breath"])
		var way: Vector2 = F.out_way(m)
		var half := deg_to_rad(float(F.BLAST["half"]))
		# (in the rain's own colours, each curling in and quicker the nearer; the enemy's pink on it only at the brass)
		var P := PackedVector2Array()
		var C := PackedColorArray()
		for i in 110:
			if h(i, 91) > 0.25 + 1.1 * u:
				continue
			var run := fposmod(t * (0.55 + 0.6 * h(i, 92)) + h(i, 93), 1.0)
			var turn := floorf(t * (0.55 + 0.6 * h(i, 92)) + h(i, 93))
			var d0 := 1.0 + (float(F.BLAST["long"]) - 1.0) * sqrt(h(i + int(turn) * 7, 94))
			var p: Vector2 = m.world + way.rotated(half * (2.0 * h(i + int(turn) * 5, 95) - 1.0)) * d0
			if m.mgr.map != null and not m.mgr.map.walkable(floori(p.x), floori(p.y)):
				continue
			var a := px(p, 2.0 + 10.0 * h(i, 96))
			var bow := (rim - a).orthogonal() * (0.34 * (h(i, 98) - 0.5))
			for j in 3:
				var e0 := pow(minf(1.0, run + j * 0.012), 2.0)
				var e1 := pow(minf(1.0, run + (j + 1) * 0.012), 2.0)
				P.append(a.lerp(rim, e0) + bow * sin(PI * e0))
				P.append(a.lerp(rim, e1) + bow * sin(PI * e1) + Vector2(0, 1))
				C.append(Color(SPRAY[1 + i % 2].lerp(PINK, 0.85 * smoothstep(0.62, 0.9, e0)), 0.9))
		if P.size() > 1:
			_air.draw_multiline_colors(P, C, 2.0)
	if not _curtain.is_empty():
		var P := PackedVector2Array()
		var C := PackedColorArray()
		for q in _curtain:
			var a := px(q[0], q[1])
			P.append(a)
			P.append(a - Vector2(0, 7.0 + float(q[2]) * 0.05))
			C.append(Color(heat(q[3]), 0.95) if q[4] else Color(0.8, 0.88, 1.0, 0.85))
		_air.draw_multiline_colors(P, C, 2.0)


## The gold ring of whoever is aimed at, under him, as broad as he stands.
func _aimed() -> void:
	if m.dead or preload("res://scripts/bare_film.gd").ON or m.mgr.main == null or m.mgr.main.get("_touch") == null or m.mgr.main._touch.get("lock") != m or m.mgr.main._touch.get("mode") == "tap":
		return
	var o := px(m.world)
	for s in [0.0, PI]:
		var P := PackedVector2Array()
		for i in 13:
			var a: float = s + 0.45 + (PI - 0.9) * i / 12.0
			P.append(o + Vector2(cos(a) * 58.0, sin(a) * 27.0))
		draw_polyline(P, Color(GOLD[3], 0.55), 2.0)


## THE WINDOWS' LIGHT, WET ON THE STONES: a warm spill before each, and under it the window again, long and broken, as rain on cobbles gives it back.
func _draw_wet() -> void:
	var P := PackedVector2Array()
	var C := PackedColorArray()
	for i in _bright.size():
		var b: float = _bright[i]
		if b <= 0.02:
			continue
		var w: Array = _places[i]
		var foot := Vector2(w[0], w[1])
		var out := Vector2(0, 1) if float(w[3]) > 0.0 else Vector2(1, 0)
		var along := out.orthogonal()
		var far: float = 10.0 if float(w[2]) > 50.0 else 6.5
		var a := px(foot + out * 0.12 - along * 0.6)
		var c := px(foot + out * 0.12 + along * 0.6)
		var d := px(foot + out * far + along * 2.6)
		var e := px(foot + out * far - along * 2.6)
		var hot := Color(0.66, 0.37, 0.13, (0.5 if _ward == null else 0.2) * b)
		_wet.draw_primitive(PackedVector2Array([a, c, d, e]), PackedColorArray([hot, hot, Color(hot, 0.0), Color(hot, 0.0)]), PackedVector2Array())
		# (the glass in the wet; the new floor has that itself)
		if _ward != null:
			continue
		var o := px(foot + out * 0.5)
		for j in 9:
			var u := j / 9.0
			if h(i * 13 + j, 71) < 0.25:
				continue
			var x := 9.0 * (h(i * 13 + j, 72) - 0.5) + 1.6 * sin(t * 5.0 + j * 1.9)
			var half := (9.0 + 5.0 * h(i * 13 + j, 73)) * (1.0 - 0.4 * u)
			var y := 10.0 + 150.0 * u
			P.append(o + Vector2(x - half, y))
			P.append(o + Vector2(x + half, y))
			C.append(Color(1.0, 0.66, 0.28, 0.3 * b * (1.0 - u)))
	if P.size() > 1:
		_wet.draw_multiline_colors(P, C, 7.0)
	# (and the clang itself, running out over the wet stones: one soft swell of light on the water, steep before and long behind, thin here and gone there: no line, no dots, nothing one would
	# take for a mark)
	for q in _waves:
		var r: float = q["t"] * WAVE
		if r > 15.0 or r < 0.8:
			continue
		var V := PackedVector2Array()
		var K := PackedColorArray()
		var I := PackedInt32Array()
		var n := 72
		var fade: float = 0.3 * float(q["bright"]) * clampf((15.0 - r) / 9.0, 0.0, 1.0)
		for i in n + 1:
			var way := Vector2.from_angle(TAU * i / n)
			var u := i / float(n) * 9.0
			var e := int(u)
			var b := lerpf(h(e % 9, int(q["k"]) % 97), h((e + 1) % 9, int(q["k"]) % 97), smoothstep(0.0, 1.0, u - e))
			var on: float = r + 0.5 * (b - 0.5)
			var a := fade * smoothstep(0.15, 0.8, b)
			for w in [[-1.5, 0.0], [-0.3, 0.55], [0.0, 1.0], [0.22, 0.0]]:
				V.append(px(q["at"] + way * maxf(0.0, on + float(w[0]))))
				K.append(Color(0.62, 0.72, 0.92, a * float(w[1])))
			if i < n:
				for w in 3:
					var c := i * 4 + w
					I.append_array(PackedInt32Array([c, c + 1, c + 5, c, c + 5, c + 4]))
		RenderingServer.canvas_item_add_triangle_array(_wet.get_canvas_item(), I, V, K)


func _crest(q: Dictionary) -> void:
	var u: float = q["t"] / 0.55
	var r: float = (0.8 + 3.2 * sqrt(u)) * float(q["big"])
	var o := px(q["at"])
	# (torn: a heap here, a rag there, none of them at quite the same distance)
	for i in 26:
		var v := h(i, q["k"])
		if v < 0.3:
			continue
		var a := TAU * (i + 0.7 * h(i, 3)) / 26.0
		var rr: float = r * (0.84 + 0.3 * h(i, int(q["k"]) + 9))
		var long: float = 0.05 + 0.13 * v
		var w: float = r * 0.16 * v * (1.0 - 0.8 * u)
		var e := func(an: float, d: float) -> Vector2: return o + Vector2(cos(an) * d * 45.0, sin(an) * d * 22.5)
		_quad(self, [e.call(a - long, rr), e.call(a - long * 0.3, rr + w), e.call(a + long, rr + w * 0.2), e.call(a + long * 0.2, rr - w * 0.7)], Color(STONE[3 if i % 3 else 4], 0.55 * (1.0 - u)))


## HIS CARPET: a runner of heavy red cloth that LIES on the paving, as everything lies here, seen from above: a gold band down either side, a fringe, worn grey down its middle
## where he has walked it. It is laid in flat pieces, each of one tone by how it leans to the light. What rises in it is cloth: a crease, or the fold that runs along it when
## it is pulled: light on the side toward the light, dark behind, its shadow on the stones.
## (as his drawn page has it: one red in three tones, wine in the hollows, scarlet, a lighter red only on the crest of a fold; gold in the border and nowhere else)
const CLOTH: Array[Color] = [Color("#3a0a1c"), Color("#4a0e20"), Color("#7e1626"), Color("#92192a"), Color("#92192a"), Color("#bc3038"), Color("#bc3038")]
const BAND: Array[Color] = [Color("#4a2410"), Color("#6e3e14"), Color("#a4691c"), Color("#c88a28"), Color("#dca236"), Color("#ecbc50"), Color("#ecbc50")]
## (across it: from, to, which of the two)
const ACROSS := [[-1.0, -0.94, 0], [-0.94, -0.84, 1], [-0.84, -0.4, 0], [-0.4, 0.0, 0], [0.0, 0.4, 0], [0.4, 0.84, 0], [0.84, 0.94, 1], [0.94, 1.0, 0]]
const STEP := 0.16

## (a fold may run out before it is at the other edge: c[4] the edge it starts from, c[5] how far across it goes, 0 to 2)
func _runs_out(c: Array, u: float) -> float:
	return clampf((float(c[5]) - absf(u - float(c[4]))) * 1.7, 0.0, 1.0) if c.size() > 5 else 1.0


## How high it is lifted, picture dots, `d` tiles along it and `u` across (-1 to 1).
func _rises(d: float, u: float, L: float) -> float:
	var up := 0.0
	for c in _rug["creases"]:
		var x: float = (d - c[0] - c[1] * u) / c[3]
		if absf(x) < 2.4:
			up += c[2] * exp(-x * x) * _runs_out(c, u)
	var pull: float = _rug["pull"]
	if pull >= 0.0:
		var e: float = d if _rug["near"] else L - d
		var at: float = pull * float(F.CARPET["fold"])
		for c in _rug["folds"]:
			var x: float = (e - c[0] - c[1] * u) / c[3]
			if absf(x) < 2.4:
				up += c[2] * exp(-x * x) * clampf((at - c[0]) * 1.4, 0.0, 1.0) * _runs_out(c, u)
		if at < L + 1.0:
			var x: float = e - at - 0.12 * u
			up += 50.0 * exp(-pow(x / (0.3 if x > 0.0 else 0.62), 2.0))
	return up


func _draw_rug() -> void:
	if _rug.is_empty():
		return
	var f: Vector2 = _rug["f"]
	if _rug.has("drop"):
		var u := clampf(float(_rug["t"]) / 0.2, 0.0, 1.0)
		_roll(1.0, 25.0, 74.0 * (1.0 - u * u) + (5.0 * sin(clampf((float(_rug["t"]) - 0.2) / 0.14, 0.0, 1.0) * PI)), 1.0)
		return
	var a := 1.0 if not _rug.has("going") or _rug["off"] > 0.0 else clampf(1.0 + float(_rug["off"]) / 0.45, 0.0, 1.0)
	var L: float = (_rug["to"] as Vector2).distance_to(_rug["from"])
	var out: float = minf(L, 1.0 + float(_rug["t"]) * float(_rug["v"]))
	var pull: float = _rug["pull"]
	var lies: bool = out >= L and (pull < 0.0 or pull * float(F.CARPET["fold"]) > L + 1.6) and a >= 1.0
	if not lies:
		_rug.erase("kept")
	if not _rug.has("kept"):
		_rug["kept"] = _lay_rug(f, L, out, a)
	var Q: Array = _rug["kept"]
	if not (Q[2] as PackedInt32Array).is_empty():
		RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), Q[2], Q[0], Q[1])
	if out < L - 0.05:
		_roll(out, lerpf(25.0, 9.0, out / L), 0.0, a)


func _lay_rug(f: Vector2, L: float, out: float, a: float) -> Array:
	var P := PackedVector2Array()
	var C := PackedColorArray()
	var I := PackedInt32Array()
	var s := Vector2(-f.y, f.x)
	var W := float(F.CARPET["half"])
	var F2 := Iso.to_screen(f.x, f.y)
	var S2 := Iso.to_screen(s.x, s.y) * W
	# (the end that is pulled comes in a little, the other is drawn after it)
	var o := Iso.to_screen(_rug["from"].x, _rug["from"].y) - Vector2(0, _rug["up"])
	var quad := func(p0: Vector2, p1: Vector2, p2: Vector2, p3: Vector2, c: Color) -> void:
		var n := P.size()
		P.append_array(PackedVector2Array([p0, p1, p2, p3]))
		c.a *= a
		C.append_array(PackedColorArray([c, c, c, c]))
		I.append_array(PackedInt32Array([n, n + 1, n + 2, n, n + 2, n + 3]))
	var n := maxi(2, int((out - 0.25) / STEP))
	var gone: float = clampf(float(_rug["pull"]) * 2.2, 0.0, 0.85) if float(_rug["pull"]) >= 0.0 else 0.0
	var where := func(i: int) -> float:
		var d: float = 0.25 + (out - 0.25) * i / n
		return d + gone * ((1.0 - d / L) if not _rug["near"] else -d / L)
	# (which way is nearer to whoever looks: it is laid from the far end to the near one, and its near edge is seen thick)
	var down := F2.y > 0.0
	var edge := 1.0 if S2.y > 0.0 else -1.0
	# how high each place is, once
	var up: Array = []
	for i in n + 1:
		var row := PackedFloat32Array()
		for u in [-1.0, -0.5, 0.0, 0.5, 1.0]:
			row.append(_rises(0.25 + (out - 0.25) * i / n, u, L))
		up.append(row)
	var high := func(i: int, u: float) -> float:
		var x := (u + 1.0) * 2.0
		var k := mini(3, int(x))
		return lerpf(up[i][k], up[i][k + 1], x - k)
	# its shadow
	for i in n:
		var h0: float = high.call(i, edge)
		var h1: float = high.call(i + 1, edge)
		var p0: Vector2 = o + F2 * where.call(i) + S2 * edge
		var p1: Vector2 = o + F2 * where.call(i + 1) + S2 * edge
		quad.call(p0, p1, p1 + Vector2(3.0 + h1 * 0.5, 4.0 + h1 * 0.22), p0 + Vector2(3.0 + h0 * 0.5, 4.0 + h0 * 0.22), Color(0.04, 0.03, 0.1, 0.42))
	var lean := f.dot(Vector2(-0.5, 0.62))
	for q in n:
		var i := q if down else n - 1 - q
		var a0: Vector2 = o + F2 * where.call(i)
		var a1: Vector2 = o + F2 * where.call(i + 1)
		var slope: float = (high.call(i + 1, 0.0) - high.call(i, 0.0)) / (STEP * 39.2)
		# (scarlet where it lies; a side that turns from the light is wine; the crest of a fold alone is lighter)
		var top: float = high.call(i, 0.0)
		var light: float = 3.4 - slope * lean * 5.0 + (1.6 if top > 7.0 and absf(slope) < 0.34 else 0.0)
		# (where it goes down away from whoever looks there is nothing of it to see but its back)
		for b in ACROSS:
			var u0: float = b[0]
			var u1: float = b[1]
			var tone := light
			var R: Array[Color] = CLOTH
			match int(b[2]):
				1:
					R = BAND
					tone += 0.4
			var c := R[clampi(int(roundf(tone)), 0, 6)]
			quad.call(a0 + S2 * u0 - Vector2(0, high.call(i, u0)), a1 + S2 * u0 - Vector2(0, high.call(i + 1, u0)), a1 + S2 * u1 - Vector2(0, high.call(i + 1, u1)), a0 + S2 * u1 - Vector2(0, high.call(i, u1)), c)
		# (its near edge, as thick as it is, and under a fold the dark)
		var e0: Vector2 = a0 + S2 * edge
		var e1: Vector2 = a1 + S2 * edge
		var h0: float = high.call(i, edge)
		var h1: float = high.call(i + 1, edge)
		if maxf(h0, h1) > 5.0:
			quad.call(e0 - Vector2(0, h0 - 3.0), e1 - Vector2(0, h1 - 3.0), e1 + Vector2(0, 1), e0 + Vector2(0, 1), Color("#120818"))
		quad.call(e0 - Vector2(0, h0), e1 - Vector2(0, h1), e1 - Vector2(0, h1 - 3.0), e0 - Vector2(0, h0 - 3.0), CLOTH[1])
	# the fringe
	for e in ([0, n] if out >= L else [0]):
		var way := -1.0 if e == 0 else 1.0
		var at: Vector2 = o + F2 * where.call(e)
		for k in 21:
			var u := -0.96 + 1.92 * k / 20.0
			var p: Vector2 = at + S2 * u - Vector2(0, high.call(e, u))
			var tip: Vector2 = p + F2 * way * (0.17 + 0.07 * h(k, 5)) + S2 * 0.05 * (h(k, 6) - 0.5) + Vector2(0, 1)
			quad.call(p - S2 * 0.018, p + S2 * 0.018, tip + S2 * 0.012, tip - S2 * 0.012, BAND[3 + k % 3])
	return [P, C, I]


## What is still rolled up: a barrel of cloth across the way it goes, `r` picture dots thick, `z` over the stones.
func _roll(d: float, r: float, z: float, a: float) -> void:
	var f: Vector2 = _rug["f"]
	var s := Vector2(-f.y, f.x)
	var F2 := Iso.to_screen(f.x, f.y)
	var S2 := Iso.to_screen(s.x, s.y) * float(F.CARPET["half"])
	var o := Iso.to_screen(_rug["from"].x, _rug["from"].y) - Vector2(0, _rug["up"]) + F2 * d
	var turned: float = -d * 39.2 / r
	var on := func(u: float, an: float, k := 1.0) -> Vector2: return o + S2 * u + F2 * cos(an) * k * r / 39.2 - Vector2(0, r + z + sin(an) * k * r)
	var sh := []
	for q in [[-1.0, -1.0], [1.0, -1.0], [1.0, 1.0], [-1.0, 1.0]]:
		sh.append(o + S2 * float(q[0]) + F2 * float(q[1]) * r / 34.0 + Vector2(5, 3))
	_quad(self, sh, Color(0.04, 0.03, 0.1, 0.42 * a))
	var N := 14
	for i in N:
		var a0 := TAU * i / N
		var a1 := TAU * (i + 1) / N
		var am := (a0 + a1) * 0.5
		if cos(am) * (f.x + f.y) * 0.61 + sin(am) * 0.5 <= 0.0:
			continue
		var light: float = cos(am) * f.dot(Vector2(-0.13, 0.71)) + sin(am) * 0.68
		var k := clampi(int(roundf(2.2 + 2.6 * light)), 0, 5)
		for b in [[-1.0, -0.94, CLOTH], [-0.94, -0.84, BAND], [-0.84, 0.84, CLOTH], [0.84, 0.94, BAND], [0.94, 1.0, CLOTH]]:
			_quad(self, [on.call(b[0], a0), on.call(b[1], a0), on.call(b[1], a1), on.call(b[0], a1)], Color((b[2] as Array)[k], a))
	# (its end, wound)
	var end := 1.0 if S2.y > 0.0 else -1.0
	var rings := 6 if r > 16.0 else 3
	for j in rings:
		var pts := []
		for i in 16:
			pts.append(on.call(end, TAU * i / 16.0, 1.0 - float(j) / rings + 0.05 * sin(TAU * i / 16.0 + turned)))
		_quad(self, pts, Color([CLOTH[4], CLOTH[1], BAND[3], CLOTH[1], CLOTH[4], CLOTH[0]][j], a))


# --- DRAWN OVER EVERYBODY ---

func _view() -> Rect2:
	var C := get_viewport().get_canvas_transform().affine_inverse()
	var R := get_viewport().get_visible_rect()
	return Rect2(C * R.position, C.basis_xform(R.size))


func _draw_air() -> void:
	if not is_instance_valid(m):
		return
	var us := Time.get_ticks_usec()
	var V := _view()
	_draw_leaves()
	_draw_blast(_air, true)
	_draw_drops()
	_draw_water()
	_draw_sign_air()
	if RAINS:
		_draw_rain(V)
	for b in _birds:
		_bird(px(b["at"], b["z"]), b["k"] * 0.9, b["beat"], b["v"])
	_give(_air)
	for q in _stones:
		if q["z"] >= 30.0:
			_stone(_air, px(q["at"], q["z"]), q["r"], 5.0 * sin(q["w"] + q["t"] * 14.0), 5.0, q["c"])
	for q in _rings:
		_blown(q)
	for g in _glints:
		var at := px(m.world + g[0] * 0.55, 52.0)
		var k: float = 1.0 - g[1] / 0.1
		for i in 5:
			var w := Vector2.from_angle(i * 1.26 + 0.5) * (9.0 + 16.0 * h(i, int(t * 30.0)))
			_air.draw_line(at + w * 0.3, at + w, Color(1.0, 0.95, 0.8, k), 2.0)
	if _shut > 0.0 and m.mgr.hero != null and F.bell != null:
		_inside(V)
	if not _end.is_empty() and m._dead_for < 2.6:
		_pours()
	cost[0] += Time.get_ticks_usec() - us


## CRESCENTS OF SOUND: his horn throws them as his kind's swings leave theirs, only huge, and lying low over the ground. Six in his two seconds, two always under way: each leaves the brass as wide
## as its mouth, dips to the stones within a tile and runs down the wedge, growing till it spans all of it: bent away from him, thick in its middle, thin at both points, never higher than a knee. Three
## tones, each with a hard edge: near-white gold in front, the enemy's pink, and plum tongues torn back toward him; over the last quarter it breaks up. As one passes, THE STONES ANSWER from his very
## feet on (`_answer`): slab after slab jumps, water springs out of their joints, scraps and a slate fly ahead of it. The figures stand before all of it.
const WAVES := {"every": 0.325, "runs": 0.65, "n": 6, "parts": 40}
const SOUND: Array[Color] = [Color("#fff4cc"), Color("#ff5a92"), Color("#c22c70"), Color("#5a1a48")]
const SPRAY: Array[Color] = [Color("#4c5a78"), Color("#6f80a2"), Color("#97a9c8")]

## His trumpet's mouth as the picture shows it, bent or straight: [on the floor under it, dots up]. (The picture faces one of eight ways, he himself any.)
func _mouth_now() -> Array:
	var v: Vector3
	if F.t >= 0.95 or bool(_sil.get("all", false)):
		v = F.At.POUR[mini(F.bent, 2)][0]
	else:
		var L: Array = F.At.RIM["shout"]
		v = L[mini(L.size() - 1, int(F.t * 20.0))]
	return [A1.beside(m.world, preload("res://scripts/facings.gd").axis(m.art, m.face), 1, v.x, v.y), v.z]


## The beats under way: [which, how far, 0 to 1].
func _beats() -> Array:
	var out: Array = []
	# (his breath out, the last of them run on to the wedge's end)
	if _sil.is_empty() or _sil.has("off") and (F.move != "shout" or bool(_sil["all"])):
		return out
	for k in int(WAVES["n"]) + (4 if _sil["all"] else 0):
		var f: float = (float(_sil["t"]) - k * float(WAVES["every"])) / float(WAVES["runs"])
		if f >= 0.0 and f < 1.0:
			out.append([k, f])
	return out


## How hard the horn works at this moment, 1 at a beat and quickly less.
func _beat_now() -> float:
	if _sil.is_empty() or _sil.has("off") or not (F.move in ["shout", "still"]):
		return 0.0
	return maxf(0.0, 1.0 - fmod(float(_sil["t"]), float(WAVES["every"])) / 0.17)


## How far from him, on the stones, crescent `f` of its way is; and how broad it is there to either side.
func _runs(f: float) -> Vector2:
	var near := maxf(1.2, ((_mouth_now()[0] as Vector2) - m.world).dot(F.out_way(m)))
	var long: float = F.BLAST["long"]
	var d := lerpf(near, long, f)
	return Vector2(d, lerpf(0.62, long * sin(deg_to_rad(float(F.BLAST["half"]))), pow(f, 0.8)))


## Whether what fills `b` is drawn over the figures: never over the hero; nor over the Crier when he blows away from us.
func _over(b: Rect2) -> bool:
	var hero = m.mgr.hero
	if hero != null and Rect2(px(hero.world) - Vector2(44, 108), Vector2(88, 122)).intersects(b):
		return false
	var way: Vector2 = F.out_way(m)
	return not (Iso.to_screen(way.x, way.y).normalized().y < 0.3 and Rect2(px(m.world) - Vector2(66, 150), Vector2(132, 162)).intersects(b))


var _tp := PackedVector2Array()
var _tc := PackedColorArray()
var _ti := PackedInt32Array()

## A piece with a colour of its own at each corner, given to the picture with the others of its kind (`high`: over the figures, or on the floor under them).
func _piece(P: Array, C: Array, high: bool) -> void:
	var b := Rect2(P[0], Vector2.ZERO)
	for p in P:
		b = b.expand(p)
	if _over(b) != high:
		return
	var n := _tp.size()
	for i in P.size():
		_tp.append(P[i])
		_tc.append(C[i])
		if i > 1:
			_ti.append_array(PackedInt32Array([n, n + i - 1, n + i]))


func _draw_blast(on: Node2D, high: bool) -> void:
	# (the stones first, under all of it; and a while longer than a crescent is on its way)
	if not high and not _sil.is_empty() and not bool(_sil["all"]) and F.move == "shout":
		for k in int(WAVES["n"]):
			var f: float = (float(_sil["t"]) - k * float(WAVES["every"])) / float(WAVES["runs"])
			if f >= 0.0 and f < 1.55:
				_answer(k, f)
	for q in _beats():
		if _sil["all"]:
			_draw_burst(int(q[0]), float(q[1]), high)
		else:
			_draw_crescent(int(q[0]), float(q[1]), high)
	_draw_flare(high)
	if not _ti.is_empty():
		RenderingServer.canvas_item_add_triangle_array(on.get_canvas_item(), _ti, _tp, _tc)
	_tp = PackedVector2Array()
	_tc = PackedColorArray()
	_ti = PackedInt32Array()


## One flat piece of one colour, put on the floor, or, while the crescent is still up at the brass (`air`), over what stands there.
func _flat(P: Array, c: Color, high: bool, air: bool) -> void:
	if air:
		_piece(P, [c, c, c, c].slice(0, P.size()), high)
		return
	if high:
		return
	var n := _tp.size()
	for i in P.size():
		_tp.append(P[i])
		_tc.append(c)
		if i > 1:
			_ti.append_array(PackedInt32Array([n, n + i - 1, n + i]))


## One long thin streak along a crescent's bend, from `s0` to `s1` of its breadth: `depth` how far behind its front edge (tiles), `half` half as thick; thickest where `belly` (0 to 1) says, running out to
## nothing at both ends.
func _streak(line: Callable, s0: float, s1: float, depth: Callable, half: float, belly: float, up: float, c: Color, high: bool, air: bool, nicks: Array = []) -> void:
	var n := maxi(3, int(absf(s1 - s0) * 15.0))
	var was: Array = []
	for i in n + 1:
		var u := float(i) / n
		var s := lerpf(s0, s1, u)
		var v := pow(sin(PI * (0.5 * u / belly if u < belly else 0.5 + 0.5 * (u - belly) / (1.0 - belly))), 0.8)
		for q in nicks:
			if absf(s - float(q[0])) < float(q[1]):
				v *= 0.3
		var d: float = depth.call(s)
		var now := [line.call(s, d - half * v, up), line.call(s, d + half * v, up * 0.6)]
		if i > 0:
			_flat([was[0], now[0], now[1], was[1]], c, high, air)
		was = now


## Torn, never twice the same and never the same on both sides: plum tongues, eight to eleven, thin and bent outward; over them a few long streaks of pink that follow the bend, stones between them; and the
## near-white edge, thick where it is hardest, a hair at its ends, nicked. In its last quarter no more than thin streaks and sparks, flying on.
func _draw_crescent(k: int, f: float, high: bool) -> void:
	var way: Vector2 = F.out_way(m)
	var side := way.orthogonal()
	var M := _mouth_now()
	var R := _runs(f)
	var down := smoothstep(0.0, 0.2, f)
	var air := f < 0.2
	var great := 1.3 if k == 0 else 1.0
	var bow := R.y * (0.56 + 0.14 * h(k, 180))
	var thick := (0.55 + 1.3 * f) * great
	var gone := smoothstep(0.72, 1.0, f)
	# (hardest a little to one side, another each time)
	var hard := (0.12 + 0.2 * h(k, 181)) * (1.0 if h(k, 182) > 0.5 else -1.0)
	var map = m.mgr.map
	var line := func(s: float, back: float, up: float) -> Vector2:
		var p: Vector2 = m.world + way * (R.x - bow * s * s - back) + side * s * R.y
		return px(p, lerpf(float(M[1]) + 15.0 * (1.0 - s * s) - 8.0, up, down))
	var w := func(s: float) -> float:
		var x := (s - hard) / ((1.0 - hard) if s > hard else (1.0 + hard))
		return thick * pow(maxf(0.0, 1.0 - x * x), 0.8)
	var there := func(s: float) -> bool:
		var p: Vector2 = m.world + way * (R.x - bow * s * s) + side * s * R.y
		return map == null or map.sight_at(floori(p.x), floori(p.y))
	var lip := 5.0 * great
	if gone < 0.45:
		# THE TONGUES
		var n := 8 + int(4.0 * h(k, 183))
		var hero = m.mgr.hero
		var body := Rect2(px(hero.world) - Vector2(22, 68), Vector2(44, 74)) if hero != null else Rect2()
		for i in n:
			var s := -0.86 + 1.72 * (i + 0.15 + 0.7 * h(i + k * 13, 184)) / n
			if not there.call(s):
				continue
			var W: float = w.call(s)
			var long: float = W * (0.7 + 1.5 * h(i + k * 13, 185)) * (1.0 - gone) + 0.15
			var out := (0.05 + 0.13 * h(i + k * 13, 186)) * signf(s - hard * 0.4)
			var wide := 0.03 + 0.03 * h(i + k * 13, 187)
			var L: Array = []
			for j in 5:
				var u := j / 4.0
				var c := s + out * u * u
				var b := W * 0.45 + long * u
				L.append([line.call(c - wide * (1.0 - u), b, 2.0), line.call(c + wide * (1.0 - u), b, 2.0)])
			# (none of them over or behind the hero's body)
			if L.any(func(q): return body.has_point(q[0]) or body.has_point(q[1])) or body.has_point((L[0][0] as Vector2).lerp(L[4][0], 0.5)):
				continue
			for j in 4:
				_flat([L[j][0], L[j + 1][0], L[j + 1][1], L[j][1]], SOUND[3], high, air)
	# THE BODY: three to five streaks
	var many := 3 + int(3.0 * h(k, 188))
	for i in many:
		var at := (i + 0.75) / (many + 0.4)
		var l := -0.95 + 0.62 * h(i + k * 9, 189) * (0.3 + at)
		var e := 0.95 - 0.62 * h(i + k * 9, 190) * (0.3 + at)
		var half := thick * (0.5 / many) * (0.85 + 0.5 * h(i + k * 9, 191)) * (1.0 - 0.75 * gone)
		var tone: Color = SOUND[2 if i == many - 1 else 1]
		var depth := func(s: float) -> float: return float(w.call(s)) * (at + 0.05 * sin(s * 7.0 + i * 2.0 + k)) - gone * (0.3 + 0.9 * h(i + k * 9, 192))
		# (in two or three lengths, a gap between them; at the last in many short ones)
		var parts := 1 + int(2.0 * h(i + k * 9, 193)) if gone <= 0.0 else 6
		var from := l
		for j in parts:
			var to := l + (e - l) * minf(1.0, (j + 0.72 + 0.5 * h(i * 7 + j + k * 9, 194)) / parts) if j < parts - 1 else e
			if h(i * 7 + j + k * 5, 195) >= gone * 0.85 and to - from > 0.05 and there.call((from + to) * 0.5):
				var short := 1.0 - 0.45 * gone
				_streak(line, lerpf((from + to) * 0.5, from, short), lerpf((from + to) * 0.5, to, short), depth, half * clampf((to - from) * short / 0.75, 0.16, 1.0), 0.3 + 0.4 * h(i + j * 3 + k, 196), 3.0, tone, high, air)
			from = to + 0.03 + 0.05 * h(i * 7 + j + k * 9, 197)
	# THE EDGE
	var nicks: Array = []
	for i in 2 + k % 2:
		nicks.append([-0.7 + 1.4 * (i + h(i + k * 5, 198)) / (2 + k % 2), 0.012 + 0.012 * h(i + k * 5, 199)])
	var rim := thick * 0.15 * (1.0 - 0.6 * gone)
	var lead := func(s: float) -> float: return rim * 0.8 - gone * 0.5
	var mid := clampf((hard + 0.97) / 1.94, 0.25, 0.75)
	if gone <= 0.0:
		_streak(line, -0.97, 0.97, lead, rim, mid, lip, SOUND[0], high, air, nicks)
	else:
		for i in 7:
			var s := -0.85 + 1.7 * (i + h(i + k * 5, 200)) / 7.0
			if h(i + k * 5, 201) >= gone and there.call(s):
				var long := (0.13 + 0.1 * h(i, 202)) * (1.0 - 0.6 * gone)
				_streak(line, s - long, s + long, lead, rim * 0.34, 0.5, lip, SOUND[0], high, air)
	# ITS SPARKS, flying on the way it went
	if gone > 0.0:
		var fw := Iso.to_screen(way.x, way.y).normalized()
		for i in 18:
			var s := 1.8 * h(i + k * 13, 203) - 0.9
			if not there.call(s) or h(i + k * 13, 204) < gone * gone:
				continue
			var o: Vector2 = line.call(s, float(w.call(s)) * h(i, 205) - gone * (0.5 + 1.8 * h(i + k * 13, 206)), 3.0 + 15.0 * h(i + k, 207) * sin(PI * minf(1.0, gone + 0.1)))
			var long := fw * (5.0 + 8.0 * h(i, 208)) * (1.0 - 0.5 * gone)
			var thin := fw.orthogonal() * 1.1
			_flat([o - long, o + thin, o + long * 0.6, o - thin], SOUND[0 if i % 3 == 0 else 1], high, false)


## THE STONES ANSWER as beat `k` goes over them, from his feet to the wedge's end: row after row they jump and drop back, water springs from the joints behind them, and what lies loose flies ahead.
func _answer(k: int, f: float) -> void:
	var on := PackedVector2Array()
	for q in _now:
		if q[0] == "shout":
			on = q[1]
	if on.is_empty():
		return
	var way: Vector2 = F.out_way(m)
	var fw := Iso.to_screen(way.x, way.y).normalized()
	var long: float = F.BLAST["long"]
	var at := 0.6 + (long - 0.2) * f
	var pace := (long - 0.2) / float(WAVES["runs"])
	for r: Rect2 in _flags("shout", on):
		var c := r.get_center()
		var ago := (at - c.distance_to(m.world)) / pace
		if ago < 0.0 or ago > 0.34:
			continue
		var k0 := int(c.x * 13.0) + int(c.y * 7.0)
		var u := ago / 0.13
		if u < 1.0:
			var up := (3.0 + 3.0 * h(k0, 160)) * sin(PI * u)
			var tilt := 2.4 * (h(k0, 161) - 0.5) * sin(PI * u)
			_slab(r.grow(-0.03), [up + tilt, up - tilt, up + tilt * 0.5, up], 2 + k0 % 2, 4)
		# THE WATER, out of the joints where it stood (in some places it did, in others the stones were dry): thin jets of all heights, bent the way the blast goes, loose drops off their tips
		if h(int(c.x * 0.7) + 31, int(c.y * 0.7)) < 0.5 or h(k0, k + 162) < 0.6:
			continue
		var A := r.position
		var B := Vector2(r.position.x, r.end.y) if absf(way.x) > absf(way.y) else Vector2(r.end.x, r.position.y)
		for i in 2:
			var v := ago / (0.2 + 0.14 * h(k0 + i, 209))
			if v >= 1.0:
				continue
			var o := px(A.lerp(B, 0.1 + 0.8 * h(k0 + i * 5 + k, 163)))
			var tall := (6.0 + 24.0 * pow(h(k0 + i * 3 + k, 164), 2.0)) * sin(PI * minf(1.0, 0.18 + v * 0.82))
			var bend := fw * (tall * (0.35 + 0.5 * v)) + fw * 9.0 * v
			var foot := o + fw * 5.0 * v
			var mid := foot + bend * 0.35 - Vector2(0, tall * 0.62)
			var tip := foot + bend - Vector2(0, tall)
			_put_line(foot, mid, SPRAY[1], 2.4 - 1.2 * v)
			_put_line(mid, tip, SPRAY[2], 1.6)
			for j in 2:
				var d := tip + fw * (4.0 + 9.0 * h(k0 + j, 210)) * (0.4 + v) - Vector2(0, 4.0 + 7.0 * h(k0 + j + i, 211) - 12.0 * v * v)
				_put(PackedVector2Array([d, d + Vector2(2, 0), d + Vector2(2, 2), d + Vector2(0, 2)]), SPRAY[2])
	_give(self)
	if f > 1.0:
		return
	# what lies loose, thrown ahead of it: scraps, and one slate
	for i in 6:
		var a := deg_to_rad(float(F.BLAST["half"])) * (1.7 * h(i + k * 11, 120) - 0.85)
		var d := at + 0.5 + 1.0 * h(i + k * 11, 121)
		if d > long + 0.6:
			continue
		var slate := i == 0
		var o := px(m.world + way.rotated(a) * d, (9.0 + 20.0 * h(i + k * 11, 122)) * sin(PI * clampf(0.12 + 0.88 * f, 0.0, 1.0)))
		var an := TAU * h(i, 123) + f * (7.0 + 6.0 * h(i + k, 124))
		var big := 8.5 if slate else 4.0 + 2.0 * h(i, 125)
		var x := Vector2(cos(an) * big, sin(an) * big * 0.6)
		var y := Vector2(-sin(an) * big * 0.7, cos(an) * big * (0.5 + 0.35 * sin(an * 1.7)))
		_flat([o - x - y, o + x - y, o + x + y, o - x + y], Color("#3b4157") if slate else [Color("#6e4a34"), Color("#8c7a60"), Color("#59464a")][i % 3], false, false)
		if slate:
			_flat([o - x - y, o + x - y, o + (x - y) * 0.72, o - (x + y) * 0.72], Color("#8791ab"), false, false)


## THE BRASS ITSELF: at each beat its mouth flares, near-white gold, two pictures long.
func _draw_flare(high: bool) -> void:
	if _sil.is_empty() or _sil.has("off") or bool(_sil["all"]) or F.move != "shout" or fmod(float(_sil["t"]), float(WAVES["every"])) > 0.075:
		return
	var M := _mouth_now()
	var way: Vector2 = F.out_way(m)
	var side := way.orthogonal()
	var fw := Iso.to_screen(way.x, way.y).normalized()
	var o := px(M[0], float(M[1])) + _buck
	var disc: Array = []
	for i in 14:
		var an := TAU * i / 14.0
		disc.append(o + (px((M[0] as Vector2) + side * cos(an) * 0.5) - px(M[0])) + Vector2(0, sin(an) * 19.0))
	# (seen from before him all of it; from behind only what shoots past the rim)
	var seen := fw.y > -0.2
	if seen != high:
		return
	for pass_ in 2:
		for i in 14:
			var a: Vector2 = disc[i]
			var b: Vector2 = disc[(i + 1) % 14]
			if pass_ == 1 and seen:
				_bare([o, a, b], SOUND[0])
			elif pass_ == 0 and i % 2 == 0:
				var out := ((a + b) * 0.5 - o)
				_bare([a, b, o + out * (1.5 + 0.7 * h(i + int(_sil["t"] * 3.0) * 5, 170)) + fw * 9.0], SOUND[0 if i % 4 else 1])


## (never over the hero's head, who may stand right under the brass)
func _bare(P: Array, c: Color) -> void:
	var hero = m.mgr.hero
	if hero != null:
		var head := Rect2(px(hero.world) - Vector2(17, 66), Vector2(34, 66))
		for p in P:
			if head.has_point(p):
				return
	var n := _tp.size()
	for i in P.size():
		_tp.append(P[i])
		_tc.append(c)
		if i > 1:
			_ti.append_array(PackedInt32Array([n, n + i - 1, n + i]))


## He blows it into his own face: it breaks on him and goes off to every side, a torn piece here and there, never a ring.
func _draw_burst(k: int, f: float, high: bool) -> void:
	var o := px(m.world + m.face * 0.5, 78.0)
	for j in 3:
		var mid := TAU * (j + h(k, 140 + j)) / 3.0
		var far := 26.0 + 84.0 * f
		var span := 0.62 * (1.0 - 0.5 * smoothstep(0.7, 1.0, f))
		for i in 8:
			var s0 := i / 4.0 - 1.0
			var s1 := (i + 1) / 4.0 - 1.0
			var at := func(s: float, back: float) -> Vector2:
				var an := mid + s * span
				return o + Vector2(cos(an), sin(an) * 0.74) * (far - back * (1.0 - s * s))
			if h(i + k * 5 + j * 9, 142) < smoothstep(0.7, 1.0, f):
				continue
			_flat([at.call(s0, 5.0), at.call(s1, 5.0), at.call(s1, 15.0 + 16.0 * h(i + k * 3, 143)), at.call(s0, 14.0)], SOUND[3], high, true)
			_flat([at.call(s0, 4.0), at.call(s1, 4.0), at.call(s1, 13.0), at.call(s0, 13.0)], SOUND[1], high, true)
			_flat([at.call(s0, 0.0), at.call(s1, 0.0), at.call(s1, 4.5), at.call(s0, 4.5)], SOUND[0], high, true)


func _draw_drops() -> void:
	if _drops.is_empty():
		return
	var A := PackedVector2Array()
	for d in _drops:
		if d["gone"] or d["late"] > 0.0:
			continue
		var p := px(d["at"], d["z"])
		A.append(p - Vector2(0, minf(34.0, 8.0 + float(d["v"]) * 0.03) * float(d["k"])))
		A.append(p)
	if A.size() > 1:
		_air.draw_multiline(A, Color(SPRAY[1], 0.9), 2.0)


func _draw_leaves() -> void:
	for q in _leaves:
		var p := px(q["at"], q["z"])
		var a := Vector2.from_angle(q["w"]) * Vector2(8.0, 5.0)
		var b := Vector2(-a.y, a.x) * 0.5
		var c: Color = [Color("#6e4a34"), Color("#8c6a3c"), Color("#59464a")][q["k"]]
		_put(PackedVector2Array([p - a, p + b, p + a]), c)
		_put(PackedVector2Array([p - a, p + a, p - b]), c.darkened(0.25))
	_give(_air)


## (beads as they jump, short and bright; crowns, five spokes and a broken ring of wet)
func _draw_water() -> void:
	var P := PackedVector2Array()
	var PC := PackedColorArray()
	for q in _beads:
		var p := px(q[0], q[1])
		P.append(p)
		P.append(p + Vector2(0, clampf(q[2] * 0.035, -7.0, 7.0) + 2.0))
		PC.append(q[5] if q.size() > 5 else Color(0.86, 0.92, 1.0, 0.95))
	if P.size() > 1:
		_air.draw_multiline_colors(P, PC, 2.0)
	if _crowns.is_empty():
		return
	var early := PackedVector2Array()
	var late := PackedVector2Array()
	var wet := PackedVector2Array()
	for q in _crowns:
		var u: float = q[1] / 0.34
		var k: float = q[2]
		var o: Vector2 = q[0]
		if q.size() > 3:
			# (what his blast drove up, come down: a small broken ring in the rain's own colour, a drop or two out of it)
			var a := 0.85 * (1.0 - u)
			var rr := (2.5 + 7.0 * u) * k
			for s in [-1.0, 1.0]:
				_air.draw_line(o + Vector2(-rr, s * rr * 0.32), o + Vector2(rr * 0.35, s * rr * 0.5), Color(SPRAY[1], a), 2.0)
			if int(o.x) % 3 != 0:
				var up := o + Vector2(rr * (0.5 if int(o.y) % 2 else -0.6), -9.0 * k * sin(PI * u))
				_air.draw_rect(Rect2(up, Vector2(2, 2)), Color(SPRAY[2], a))
			continue
		for i in 5:
			var x := (i - 2) * 0.5
			var w := Vector2(x * 9.0, -7.0 + absf(x) * 3.0) * k
			(early if u < 0.5 else late).append(o + w * (0.2 + 0.9 * u))
			(early if u < 0.5 else late).append(o + w * (0.6 + 1.5 * minf(1.0, u * 1.6)))
		var r := (4.0 + 13.0 * u) * k
		for s in [-1.0, 1.0]:
			wet.append(o + Vector2(-r * 0.7, s * r * 0.36))
			wet.append(o + Vector2(r * 0.7, s * r * 0.36))
	if early.size() + late.size() == 0:
		return
	if early.size() > 1:
		_air.draw_multiline(early, Color(0.93, 0.97, 1.0, 0.95), 2.0)
	if late.size() > 1:
		_air.draw_multiline(late, Color(0.8, 0.88, 0.98, 0.5), 2.0)
	_air.draw_multiline(wet, Color(0.66, 0.76, 0.92, 0.4), 1.5)


func _draw_rain(V: Rect2) -> void:
	# (none falls on one who is under the bell)
	if _shut > 0.5:
		return
	var a := [PackedVector2Array(), PackedVector2Array()]
	var breath: float = clampf(F.t / float(F.BLAST["breath"]), 0.0, 1.0) if F.move == "shout" and F.t < float(F.BLAST["breath"]) else 0.0
	var rim := Vector2.ZERO
	if breath > 0.0:
		var L: Array = F.At.RIM["shout"]
		var q: Vector3 = L[mini(L.size() - 1, int(F.t * 20.0))]
		rim = px(A1.beside(m.world, m.face, 1, q.x, q.y), q.z)
	var dry := PackedVector2Array()
	for q in _now:
		if q[0] in ["bell", "club"]:
			dry = q[1]
	var still: bool = not _end.is_empty() and m._dead_for > 0.1 and m._dead_for < 2.0
	var thin := 1.0 if _end.is_empty() else clampf(1.0 - (m._dead_for - 2.0) / 4.0, 0.0, 1.0)
	for i in _rain.size():
		var q := _rain[i]
		if i > _rain.size() * thin:
			break
		# (each falls to a place of its own on the stones, and begins again elsewhere)
		if not still:
			q.y += get_process_delta_time() * (1.15 + 0.4 * h(i, 2))
			if q.y > 1.0:
				q = Vector3(randf(), 0.0, q.z)
			_rain[i] = q
		var p := V.position + Vector2(q.x * V.size.x * 1.1, q.y * (V.size.y + 60.0) - 30.0)
		p.x -= (q.y - 0.5) * 90.0
		var foot := p + Vector2(-q.z * 0.2, q.z)
		if not _sil.is_empty() and not _sil.has("off") and blown(Iso.to_world(foot + Vector2(0, lift(m.world)))):
			continue
		if not dry.is_empty() and Geometry2D.is_point_in_polygon(Iso.to_world(foot + Vector2(0, lift(m.world))), dry):
			continue
		var to := Vector2(-5.0, 26.0) * (0.7 + 0.6 * h(i, 4))
		if breath > 0.0:
			var d := rim - p
			var near := clampf(1.0 - d.length() / 420.0, 0.0, 1.0) * breath
			to = to.lerp(d.normalized().rotated(0.3) * (16.0 + 46.0 * near), minf(1.0, near * 2.2))
		if still:
			to = Vector2(0, 3)
		a[i % 2].append(p)
		a[i % 2].append(p + to)
	for k in 2:
		if a[k].size() > 1:
			_air.draw_multiline(a[k], RAIN[k] if breath <= 0.0 else Color(RAIN[k], 0.7), 2.0 if still else 1.4)


## A clang: the rain blown off on every side of it.
func _blown(q: Dictionary) -> void:
	var o := px(q["at"], 56.0)
	var u: float = q["t"] / 0.55
	var pts := PackedVector2Array()
	for i in 64:
		var an := TAU * h(i, q["k"])
		var r: float = (40.0 + 250.0 * (0.25 + 0.75 * h(i, q["k"] + 1)) * sqrt(u)) * float(q["big"])
		var L: float = (10.0 + 26.0 * h(i, 8)) * (1.0 - u)
		var w := Vector2(cos(an), sin(an) * 0.72)
		pts.append(o + w * r)
		pts.append(o + w * (r + L))
	_air.draw_multiline(pts, Color(0.88, 0.92, 1.0, 0.85 * (1.0 - u)), 2.0)


## Flat pieces and lines gathered in their order and given to the picture in one go: a piece at a time, each was a draw call of its own.
var _bp := PackedVector2Array()
var _bc := PackedColorArray()
var _bi := PackedInt32Array()


func _put(pts: PackedVector2Array, c: Color) -> void:
	var n := _bp.size()
	_bp.append_array(pts)
	for i in pts.size():
		_bc.append(c)
	for i in range(1, pts.size() - 1):
		_bi.append_array(PackedInt32Array([n, n + i, n + i + 1]))


func _put_line(a: Vector2, b: Vector2, c: Color, w: float) -> void:
	var o := (b - a).normalized().orthogonal() * w * 0.5
	_put(PackedVector2Array([a - o, b - o, b + o, a + o]), c)


func _give(on: CanvasItem) -> void:
	if not _bi.is_empty():
		RenderingServer.canvas_item_add_triangle_array(on.get_canvas_item(), _bi, _bp, _bc)
	_bp = PackedVector2Array()
	_bc = PackedColorArray()
	_bi = PackedInt32Array()


func _bird(at: Vector2, k: float, beat: float, v: Vector2) -> void:
	var way := 1.0 if v.x - v.y > 0.0 else -1.0
	var s := sin(beat * TAU)
	var D := [Color("#3a3e56"), Color("#545c76"), Color("#848ea8"), Color("#c4cede"), Color("#121222")]
	var q := func(pts: Array, c: Color, ink := true) -> void:
		var z := PackedVector2Array()
		for p in pts:
			z.append(at + Vector2(p[0] * way, p[1]) * k)
		_put(z, c)
		if ink:
			for i in z.size():
				_put_line(z[i], z[(i + 1) % z.size()], D[4], 1.5)
	q.call([[1, -2], [10, -15 * s], [21, -21 * s - 1], [17, -7 * s], [9, 0]], D[0])
	q.call([[-13, 0], [-27, -4], [-28, 4], [-13, 4]], D[1])
	q.call([[-14, -1], [-6, -5], [6, -6], [12, -4], [10, 2], [2, 6], [-8, 5]], D[2])
	q.call([[9, -6], [13, -10], [18, -9], [20, -6], [17, -3], [11, -1]], D[0])
	q.call([[-6, -3], [-14, -17 * s], [-24, -25 * s - 1], [-9, -28 * s - 1], [-1, -20 * s - 1], [5, -4]], D[3])


func _window(n: Node2D, w: Array) -> void:
	var o := Vector2(0, -float(w[2]))
	var sl: float = w[3]
	var q := func(e: float) -> PackedVector2Array: return PackedVector2Array([o + Vector2(-7.0 * e, (-9.0 - 7.0 * sl) * e), o + Vector2(7.0 * e, (-9.0 + 7.0 * sl) * e), o + Vector2(7.0 * e, (9.0 + 7.0 * sl) * e), o + Vector2(-7.0 * e, (9.0 - 7.0 * sl) * e)])
	_put(q.call(1.0), Color("#46221e"))
	_put(q.call(0.82), Color("#f4a03e"))
	_put(q.call(0.5), Color("#ffe28c"))
	_put_line(o + Vector2(0, -8), o + Vector2(0, 8), Color("#46221e"), 1.5)
	_put_line(o + Vector2(-6, -6.0 * sl), o + Vector2(6, 6.0 * sl), Color("#46221e"), 1.5)
	_give(n)


func _draw_night() -> void:
	if _shut <= 0.0 or not is_instance_valid(m) or F.bell == null:
		return
	var o := px(F.bell, 34.0)
	# (the more it is cracked, the less dark; each blow lights it up for a moment)
	var broke := clampf(F.work / F._need(), 0.0, 1.0)
	_night.draw_texture_rect(_dark, Rect2(o - Vector2(1700, 1700), Vector2(3400, 3400)), false, Color(1, 1, 1, _shut * (1.0 - 0.22 * broke - 0.16 * _lit)))
	# (its wall behind him: dark bronze, lighter as a blow lights it)
	var e := px(F.bell) + _hop()
	var hull := PackedVector2Array()
	for s in HULL:
		hull.append(e + (s as Vector2) * WALL)
	_night.draw_colored_polygon(hull, Color(Color("#141a1e").lerp(Color("#4d5a48"), 0.25 * broke + 0.6 * _lit), 0.94 * _shut))
	for ring in [[25.6, 22.0], [21.2, 47.0]]:
		var P := PackedVector2Array()
		for i in 13:
			var an := PI * i / 12.0
			P.append(e + Vector2(cos(an) * float(ring[0]), -float(ring[1]) - sin(an) * float(ring[0]) * 0.34) * WALL)
		_night.draw_polyline(P, Color(Color("#2a3430").lerp(Color("#8d9a72"), 0.3 * broke + 0.6 * _lit), _shut), 3.0)
	_draw_cracks(_night, false)
	# (what glows on a friend is cyan: his own light on the stones, in steps, strongest at his feet)
	var foot := px(m.mgr.hero.world)
	for q in [[46.0, 0.10], [34.0, 0.13], [22.0, 0.17]]:
		var pts := PackedVector2Array()
		for i in 28:
			var an := TAU * i / 28.0
			pts.append(foot + Vector2(cos(an), sin(an) * 0.5) * float(q[0]) * (0.94 + 0.1 * h(i, int(q[0]))))
		_night.draw_colored_polygon(pts, Color(0.3, 0.9, 0.95, float(q[1]) * _shut))


## Under the great bell: dark all round but for the hero's own glow, on him and on the stones round his feet; the bell's edge; the crack his blows have made.
## (as broad and as tall as it stands from without: act2/crier_fight.gd BELL half)
const WALL := 1.42

const HULL: Array[Vector2] = [Vector2(34, 0), Vector2(29, -13), Vector2(23, -34), Vector2(19.5, -60), Vector2(13, -70), Vector2(0, -74), Vector2(-13, -70), Vector2(-19.5, -60), Vector2(-23, -34), Vector2(-29, -13), Vector2(-34, 0), Vector2(-24, 12), Vector2(0, 17), Vector2(24, 12)]

## All of the picture but the bell he is under.
func _draw_outside() -> void:
	if F.bell == null:
		return
	var e := px(F.bell) + _hop()
	var mid := e + Vector2(0, -34.0 * WALL)
	for i in HULL.size():
		var a: Vector2 = e + HULL[i] * WALL
		var b: Vector2 = e + HULL[(i + 1) % HULL.size()] * WALL
		_mask.draw_colored_polygon(PackedVector2Array([a, b, mid + (b - mid).normalized() * 460.0, mid + (a - mid).normalized() * 460.0]), Color.WHITE)


func _inside(_V: Rect2) -> void:
	var e := px(F.bell) + _hop()
	var R := 34.0 * WALL
	var c := Color(0.6, 0.76, 0.66, 0.9 * _shut).lerp(Color(1.0, 0.94, 0.78, _shut), 0.8 * _lit)
	var side := func(s: float) -> PackedVector2Array: return PackedVector2Array([e + Vector2(s * 34.0, 0) * WALL, e + Vector2(s * 29.0, -13) * WALL, e + Vector2(s * 23.0, -34) * WALL, e + Vector2(s * 19.5, -60) * WALL, e + Vector2(s * 13.0, -70) * WALL, e + Vector2(0, -74) * WALL])
	_air.draw_polyline(side.call(1.0), c, 3.0)
	_air.draw_polyline(side.call(-1.0), c, 3.0)
	var rim := PackedVector2Array()
	for i in 17:
		var an := PI * i / 16.0
		rim.append(e + Vector2(cos(an) * R, sin(an) * R * 0.5))
	_air.draw_polyline(rim, Color(GOLD[3], 0.9 * _shut), 3.0)


func _hop() -> Vector2:
	if _jump <= 0.0:
		return Vector2.ZERO
	return Iso.to_screen(_jump_way.x, _jump_way.y).normalized() * 5.0 * _jump * absf(cos(_jump * 11.0)) - Vector2(0, 11.0 * _jump * absf(sin(_jump * 6.3)))


func _tilt() -> float:
	return 0.09 * _jump * sin(_jump * 15.0) * (1.0 if _jump_way.x >= _jump_way.y else -1.0)


## Every blow leaves a crack in the wall where it struck, and the light of the square stands in it; the later ones longer, and the first grow with them. (`near`: those in the wall between him and
## whoever looks, over him; the others behind him.)
func _draw_cracks(on: Node2D, near: bool) -> void:
	var broke := clampf(F.work / F._need(), 0.0, 1.0)
	for q in _cracks:
		var w := Iso.to_screen((q[0] as Vector2).x, (q[0] as Vector2).y).normalized()
		if (w.y > 0.25) == near:
			_crack(on, px(F.bell) + _hop(), w, clampf(maxf(float(q[1]) * 0.8, broke * 0.7) * (1.0 if float(q[4]) >= 1.0 else 0.6), 0.22, 1.0), int(q[2]), minf(1.0, float(q[3]) / 0.09), float(q[3]))


func _crack(on: Node2D, e: Vector2, w: Vector2, share: float, k: int, open: float, age: float) -> void:
	var s := 1.0 if w.x >= 0.0 else -1.0
	# (never across his own body: a blow straight at us or away from us splits the wall a little beside it)
	var beside := maxf(0.52, absf(w.x))
	# (up and down the wall from where he strikes, along its bow; no two steps alike, a short branch here and there)
	var foot := w.y * 13.0 * WALL
	var wall := func(y: float) -> float: return s * beside * WALL * (18.0 + 13.0 * pow(clampf((70.0 - y / WALL) / 70.0, 0.0, 1.0), 1.6))
	var from := (27.0 - 24.0 * share * open) * WALL
	var to := (33.0 + 32.0 * share * open) * WALL
	var L := PackedVector2Array()
	var R := PackedVector2Array()
	var n := 7
	var steps := PackedFloat32Array([0.0])
	for i in n:
		steps.append(steps[i] + 0.5 + h(i + k, 90))
	for i in n + 1:
		var y := lerpf(from, to, steps[i] / steps[n])
		var thick: float = (3.0 + 10.0 * share) * sin(PI * (0.06 + 0.88 * i / n)) * (0.45 + 0.9 * h(i + k, 91)) * open
		var x: float = wall.call(y) + (h(i + k, 92) - 0.5) * 17.0
		L.append(e + Vector2(x - thick * 0.5, foot - y))
		R.append(e + Vector2(x + thick * 0.5, foot - y))
	var flash := clampf(1.0 - age / 0.22, 0.0, 1.0)
	var glow := Color(0.95, 0.6, 0.24, (0.45 + 0.4 * flash) * _shut)
	var light := Color(1.0, 0.94, 0.78, _shut)
	# (what falls in through it: two thin torn blades of light down over the stones)
	var mid: Vector2 = (L[n / 2] + R[n / 2]) * 0.5
	for j in 2:
		var a: Vector2 = L[1 + j * 4].lerp(R[1 + j * 4], 0.5)
		var far := e + Vector2(-s * (16.0 + 44.0 * h(k + j, 97)) * (0.5 + share), 18.0 * h(k + j, 98) - 4.0)
		_quad(on, [a - Vector2(0, 1.5), a + Vector2(0, 1.5), far + Vector2(11.0, 3.0), far - Vector2(9.0, 2.0)], Color(1.0, 0.82, 0.5, (0.10 + 0.13 * share + 0.25 * flash) * _shut))
	for i in n:
		var g := 2.5 + 4.0 * flash
		_quad(on, [L[i] - Vector2(g, 0), R[i] + Vector2(g, 0), R[i + 1] + Vector2(g, 0), L[i + 1] - Vector2(g, 0)], glow)
	for i in n:
		_quad(on, [L[i], R[i], R[i + 1], L[i + 1]], light)
		if h(i + k, 93) < 0.3 + 0.4 * share and share > 0.3:
			var way := Vector2((1.0 if i % 2 else -1.0) * (8.0 + 16.0 * share * h(i + k, 94)), -6.0 + 13.0 * h(i + k, 95))
			var m0: Vector2 = (L[i] + R[i]) * 0.5
			_quad(on, [m0 + Vector2(0, -1.2), m0 + way, m0 + Vector2(0, 1.4)], light)
	if flash > 0.0:
		for j in 5:
			var b := Vector2.from_angle(j * 1.26 + k) * (10.0 + 22.0 * h(j, k))
			on.draw_line(mid + b * 0.35, mid + b * (1.0 + 0.4 * (1.0 - flash)), Color(1.0, 0.95, 0.8, flash * _shut), 2.0)


# --- THE ONE LINE, the first time he is under it ---

const LINE := "HIT THE BELL TO BREAK OUT"

func _say_once() -> void:
	var main = m.mgr.main
	if main == null or main.get("bell_told") != false or _says != null:
		return
	_says_t = 0.0
	_says = CanvasLayer.new()
	_says.layer = 3
	add_child(_says)
	var c := Control.new()
	c.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	c.draw.connect(func() -> void:
		var S := preload("res://scripts/slate.gd")
		var V := c.get_viewport_rect().size
		var n := S.fit(LINE, V.x * 0.8, [S.HEAD, S.LINE])
		S.text(c, Vector2(V.x * 0.5, roundf(V.y * 0.2)), LINE, Color(S.TEXT, clampf(_says_t / 0.15, 0.0, 1.0)), n, "c", true))
	_says.add_child(c)


func _step_says(dt: float) -> void:
	if _says != null:
		_says_t += dt
		_says.get_child(0).queue_redraw()


## (told once he has been under it and out again, by his own hand or not)
func _say_off() -> void:
	if _says == null:
		return
	_says.queue_free()
	_says = null
	m.mgr.main.bell_told = true


## The Hush goes up out of him: a tall torn column that widens under the sky, its lobes rolling outward (tools/crier_hush.py); it tears off and drifts away.
const HUSH_AT := {"w": 260, "h": 380, "x": 96.0, "y": 372.0, "cols": 7, "n": 21, "fps": 8.0}
static var _hush_tex: Texture2D = null

func _pours() -> void:
	var s: float = m._dead_for
	if _hush_tex == null:
		_hush_tex = load("res://assets/act2/crier_hush.png")
	var L: Array = F.At.MOUTH["die"]
	var q: Vector3 = L[mini(L.size() - 1, int(s * 12.0))]
	var o := px(A1.beside(m.world, m.face, 1, q.x, q.y), q.z).round()
	var i := mini(int(HUSH_AT["n"]) - 1, int(s * float(HUSH_AT["fps"])))
	var w: int = HUSH_AT["w"]
	var h_: int = HUSH_AT["h"]
	_air.draw_texture_rect_region(_hush_tex, Rect2(o - Vector2(HUSH_AT["x"], HUSH_AT["y"]), Vector2(w, h_)), Rect2((i % int(HUSH_AT["cols"])) * w, i / int(HUSH_AT["cols"]) * h_, w, h_))
