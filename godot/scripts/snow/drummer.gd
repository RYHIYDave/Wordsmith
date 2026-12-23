## THE DRUMMER, the boss of the snow's first floor (src/art/drummer_moves.ts, baked by tools/godot_drummer.ts: assets/drummer/). Behind
## battle.gd SNOW, off. HERE HE ONLY MOVES (his life, his harm and his mind are drummer_fight.gd's): `play` a move, a side, a pace; what a move does to the
## snow, the ice and his own men it does by itself (`_beat_of`), through drummer_field.gd.
##   His pictures are held at one byte a dot, the list of colours in the shader, cut in strips: what is the same in all his looks
##   once, and over it his back and the drum as they are in this one (1 the tower and the ice, 2 those gone, 3 the drum broken).
##   He is painted for a camera at ZOOM, and shown at 1 / ZOOM: there a dot of his is a dot of the screen.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/drummer/"
const ZOOM := 0.8
## His own lengths: how many picture pixels one is, and how many a tile is.
const PX := 2.05
const TILE := 39.1918 / PX
const CAST := Vector2(1.42, 0.36)

const INK := """
shader_type canvas_item;
uniform sampler2D inks : filter_nearest;
uniform float cold = 0.0;
uniform float flash = 0.0;
varying vec2 at;
const vec3 ICE[5] = vec3[5](vec3(0.251, 0.227, 0.486), vec3(0.431, 0.408, 0.714), vec3(0.643, 0.612, 0.863), vec3(0.855, 0.804, 0.949), vec3(1.0, 0.949, 0.918));
float r2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(r2(i), r2(i + vec2(1, 0)), f.x), mix(r2(i + vec2(0, 1)), r2(i + vec2(1, 1)), f.x), f.y); }
void vertex() { at = VERTEX; }
void fragment() {
	int d = int(texture(TEXTURE, UV).r * 255.0 + 0.5);
	if (d == 0) discard;
	vec4 c = texelFetch(inks, ivec2(d, 0), 0);
	if (cold > 0.0) {
		// (the frost runs up him from his feet: its edge torn, a white line of it going first)
		float up = -at.y / 330.0 + (vn(floor(at) / 13.0) - 0.5) * 0.22 + (vn(floor(at) / 4.0) - 0.5) * 0.07;
		float in_it = cold * 1.3 - 0.1 - up;
		if (in_it > 0.0) {
			if (c.a < 0.9) discard;
			float l = dot(c.rgb, vec3(0.35, 0.45, 0.2));
			c.rgb = in_it < 0.035 ? vec3(1.0, 0.96, 0.93) : mix(c.rgb, ICE[int(clamp(l * 5.0 + 0.9, 0.0, 4.0))], 0.42);
			if (in_it > 0.035 && vn(floor(at) / 3.0 + 40.0) > 0.83) c.rgb = ICE[int(clamp(l * 5.0 + 1.9, 0.0, 4.0))];
		}
	}
	c.rgb = mix(c.rgb, vec3(1.0, 0.95, 0.88), flash);
	COLOR = c;
}
"""
static var _sheets := {}
static var _coming := {}
static var _moves := {}

var world := Vector2.ZERO
var side := -45
var move := "idle"
var t := 0.0
var rate := 1.0
var look := 1
var cold := 0.0
var held := 0.0
var field = null
## (the mover's own: called with him as each picture comes; and who is in his trunk)
var after := "idle"
## (a round that goes on: how many more times before he goes over to `after`; 0: for ever)
var rounds := 0
var stopped := false
## (his own mind, told of each picture as it comes: drummer_fight.gd; he walks where he stands; and how far off his own way he runs, radians)
var mind = null
var still := false
var veer := 0.0
var _was := -1.0
var _pick := -1
var _gone := 0.0
var _flash := 0.0
var _body: Node2D
var _cast: Node2D
var _mat: ShaderMaterial


static func info(m: String) -> Dictionary:
	if not _moves.has(m):
		var b := FileAccess.get_file_as_bytes(DIR + m + ".list")
		var j = JSON.parse_string(b.slice(4).decompress(b.decode_u32(0), FileAccess.COMPRESSION_BROTLI).get_string_from_utf8())
		_moves[m] = j if j != null else {}
	return _moves[m]


## What is needed of a move in a look: what is the same in all, his back, the drum.
static func _want_of(lk: int) -> Array:
	return ["same", "back1" if lk == 1 else "back2", "drum3" if lk == 3 else "drum1"]


## A move's pictures of the kinds `want`, laid out in their sheets, each strip on its side: {sheet: image} (a head: how long all of it is, the
## list of strips, how tall each sheet; the list; the dots).
static func unpack(m: String, want: Array) -> Dictionary:
	var out := {}
	var b := FileAccess.get_file_as_bytes(DIR + m + ".bin")
	if b.is_empty():
		push_error("no " + m + ".bin")
		return out
	var size := b.decode_u32(0)
	var n := b.decode_u32(4)
	var dz := b.decode_u32(8)
	var count := b.decode_u32(12)
	var at := 16 + count * 8
	var G: Array = info(m)["groups"]
	for k in count:
		if G[k] in want:
			out[k] = Image.create_empty(b.decode_u32(16 + k * 8), b.decode_u32(20 + k * 8), false, Image.FORMAT_L8)
	if out.is_empty():
		return out
	var of := b.slice(at, at + dz).decompress(n * 2, FileAccess.COMPRESSION_BROTLI)
	var all := b.slice(at + dz).decompress(size, FileAccess.COMPRESSION_BROTLI)
	var o := 0
	for i in range(0, n, 5):
		var w := of.decode_u16(i * 2 + 6)
		var h := of.decode_u16(i * 2 + 8)
		var im = out.get(of.decode_u16(i * 2))
		if im != null:
			im.blit_rect(Image.create_from_data(h, w, false, Image.FORMAT_L8, all.slice(o, o + w * h)), Rect2i(0, 0, h, w), Vector2i(of.decode_u16(i * 2 + 2), of.decode_u16(i * 2 + 4)))
		o += w * h
	return out


## Which moves he has in each look.
const IN_LOOK := {1: ["frozen", "idle", "walk", "beat", "sweep", "slam", "lift", "gather", "charge", "slide", "stamp", "shake"],
	2: ["idle", "walk", "beat", "sweep", "slam", "lift", "gather", "charge", "slide", "stamp", "smash"],
	3: ["idle", "walk", "sweep", "gather", "charge", "slide", "pound", "fall"]}


## (what a look needs and is not held yet)
static func _lacks(m: String, lk: int) -> Array:
	var G: Array = info(m)["groups"]
	var have: Dictionary = _sheets.get(m, {})
	return _want_of(lk).filter(func(g): return g in G and not have.has(G.find(g)))


## Its sheets as textures, those of one look: laid out beforehand on another thread (`ready_up`), else now.
static func sheets(m: String, lk: int) -> Dictionary:
	if not _lacks(m, lk).is_empty():
		if _coming.has(m):
			WorkerThreadPool.wait_for_task_completion(_coming[m][0])
			_put(m, _coming[m][1])
			_coming.erase(m)
		var still := _lacks(m, lk)
		if not still.is_empty():
			_put(m, unpack(m, still))
	return _sheets[m]


static func _put(m: String, im: Dictionary) -> void:
	if not _sheets.has(m):
		_sheets[m] = {}
	for k in im:
		_sheets[m][k] = ImageTexture.create_from_image(im[k])


static func ready_up(m: String, lk: int) -> void:
	if _coming.has(m):
		return
	var lack := _lacks(m, lk)
	if lack.is_empty():
		return
	var box := {}
	_coming[m] = [WorkerThreadPool.add_task(func(): box.merge(unpack(m, lack))), box]


## (what has come in on the other threads, one move a frame, so that no frame waits for many)
static func take_in() -> void:
	for m in _coming:
		if WorkerThreadPool.is_task_completed(_coming[m][0]):
			WorkerThreadPool.wait_for_task_completion(_coming[m][0])
			_put(m, _coming[m][1])
			_coming.erase(m)
			return


## Only what look `lk` needs is kept (or of it only the moves `only`).
static func keep(lk: int, only: Array = []) -> void:
	for m in _sheets.keys():
		if not m in (IN_LOOK[lk] if only.is_empty() else only):
			_sheets.erase(m)
			continue
		var G: Array = info(m)["groups"]
		for k in _sheets[m].keys():
			if not G[k] in _want_of(lk):
				_sheets[m].erase(k)


static func let_go() -> void:
	_sheets.clear()


static func bytes_held() -> int:
	var n := 0
	for a in _sheets.values():
		for s in a.values():
			n += int(s.get_width() * s.get_height())
	return n


func set_up(at: Vector2, flats: Node2D) -> void:
	world = at
	_mat = ShaderMaterial.new()
	_mat.shader = Shader.new()
	_mat.shader.code = INK
	_mat.set_shader_parameter("inks", load(DIR + "inks.png"))
	_body = Node2D.new()
	_body.material = _mat
	_body.draw.connect(_draw_body)
	add_child(_body)
	_cast = Node2D.new()
	var sm := ShaderMaterial.new()
	sm.shader = Shader.new()
	sm.shader.code = "shader_type canvas_item;\nvoid fragment() { if (texture(TEXTURE, UV).r < 0.002) discard; COLOR = vec4(0.24, 0.27, 0.56, 0.55); }"
	_cast.material = sm
	_cast.draw.connect(_draw_cast)
	flats.add_child(_cast)
	_place()


func _exit_tree() -> void:
	if is_instance_valid(_cast):
		_cast.queue_free()


# --- where things of his are ---

## A way of his own (forward, to his left) over the floor, in tiles.
func way(f: float, l: float) -> Vector2:
	return way_of(side, f, l)


static func way_of(yaw: int, f: float, l: float) -> Vector2:
	var a := deg_to_rad(yaw)
	var c := cos(a)
	var s := sin(a)
	return Vector2(f * (c + s) + l * (c - s), f * (c - s) - l * (s + c)) * (0.70711 / TILE)


## A point of his own lengths: where it is on the picture, and the snow under it.
func on(q: Array) -> Vector2:
	return under(q) - Vector2(0, float(q[2]) * PX)


func under(q: Array) -> Vector2:
	var w := world + way(float(q[0]), float(q[1]))
	return Iso.to_screen(w.x, w.y)


## The club, the drum's skin, his mouth, what his trunk holds: now, between one picture and the next.
func part(what: String) -> Array:
	var j := info(move)
	var F: Array = _frames()
	if F.is_empty():
		return [0.0, 0.0, 0.0]
	var P: Array = j["picks"]
	var i := maxi(0, _pick)
	var n: int = (i + 1) % P.size() if j["loop"] else mini(i + 1, P.size() - 1)
	var to := float(P[n]) if n > i else float(j["frames"])
	var k := clampf((t - float(P[i])) / maxf(1.0, to - float(P[i])), 0.0, 1.0)
	var a: Array = F[i][what]
	var b: Array = F[n][what]
	return [lerpf(a[0], b[0], k), lerpf(a[1], b[1], k), lerpf(a[2], b[2], k)]


## The side (his yaw) that faces most nearly a way over the floor.
func side_to(d: Vector2, m := "idle") -> int:
	var s := Iso.to_screen(d.x, d.y)
	var a := rad_to_deg(atan2(s.x, s.y * 2.0))
	var best := -45
	for k in info(m)["sides"]:
		var q := int(k)
		if absf(angle_difference(deg_to_rad(a), deg_to_rad(q))) < absf(angle_difference(deg_to_rad(a), deg_to_rad(best))) - 0.001:
			best = q
	return best


# --- his moves ---

func play(m: String, to = null, then := "idle") -> void:
	move = m
	if to != null:
		side = to
	if not info(m)["sides"].has(str(side)):
		side = side_to(way(1, 0), m)
	after = then
	t = 0.0
	_was = -1.0
	_gone = 0.0
	_pick = -1
	stopped = false
	_show()


## Another side, in the same picture of the same round.
func turn(to: int) -> void:
	if info(move)["sides"].has(str(to)):
		side = to
		_show(true)


## Where a part of him is at picture `f` of a move, seen from side `s`.
static func at_frame(m: String, s: int, f: int, what: String) -> Array:
	var j := info(m)
	var F: Array = j["sides"].get(str(s), j["sides"].values()[0])
	var i := 0
	while i + 1 < F.size() and int(j["picks"][i + 1]) <= f:
		i += 1
	return F[i][what]


func _process(dt: float) -> void:
	take_in()
	_flash = maxf(0.0, _flash - dt * 7.0)
	_mat.set_shader_parameter("flash", _flash)
	if stopped:
		return
	# (the blow holds him where it lands)
	if held > 0.0:
		held -= dt
		_place()
		return
	var j := info(move)
	var n := float(j["frames"])
	t += dt * 30.0 * rate
	if t >= n:
		if j["loop"]:
			_carry(j, n)
			if rounds > 0:
				rounds -= 1
				if rounds == 0:
					play(after)
					return
			t = fmod(t, n)
			_was = -1.0
			_gone = 0.0
		else:
			_carry(j, n)
			if after == "":
				t = n - 0.001
				stopped = true
			else:
				play(after)
				return
	_carry(j, t)
	_show()
	var now := move
	for f in range(int(floorf(_was)) + 1, int(floorf(t)) + 1):
		if move != now:
			return
		if j["change"] != null and f == int(j["change"][0]):
			look = int(j["change"][1])
			_show(true)
		if field != null:
			field.beat_of(self, move, f)
		if mind != null:
			mind.at_picture(move, f)
	_was = t


func _carry(j: Dictionary, f: float) -> void:
	if j["carry"] == null:
		return
	var C: Array = j["carry"]
	var i := clampi(int(f), 0, C.size() - 2)
	var c := lerpf(C[i], C[i + 1], clampf(f - i, 0.0, 1.0))
	var go := way(c - _gone, 0.0).rotated(veer)
	_gone = c
	if still or (mind != null and not mind._room(world + go * 1.0)):
		return
	world += go
	_place()


func hold(secs: float, white := 0.0) -> void:
	held = secs
	_flash = white


func _frames() -> Array:
	var s: Dictionary = info(move).get("sides", {})
	return s.get(str(side), s.values()[0] if not s.is_empty() else [])


func _show(again := false) -> void:
	var P: Array = info(move)["picks"]
	var i := 0
	while i + 1 < P.size() and float(P[i + 1]) <= t + 0.001:
		i += 1
	if i != _pick or again:
		_pick = i
		_body.queue_redraw()
		_cast.queue_redraw()
	_place()


func _place() -> void:
	# (on the screen's own dots)
	position = (Iso.to_screen(world.x, world.y) * ZOOM).round() / ZOOM
	_body.scale = Vector2.ONE / ZOOM
	if is_instance_valid(_cast):
		_cast.position = position
	_mat.set_shader_parameter("cold", cold)


func _strips(on_it: Node2D) -> void:
	var F := _frames()
	if F.is_empty() or _pick < 0:
		return
	var p: Dictionary = F[_pick]
	var own: Dictionary = p["own"]
	var T := sheets(move, look)
	# (what is the same in all his looks; his back; the drum. A strip lies on its side in its sheet: drawn turned, which swaps its sides)
	for L in [p["all"], own.get("back1" if look == 1 else "back2", []), own.get("drum3" if look == 3 else "drum1", [])]:
		for i in range(0, L.size(), 7):
			on_it.draw_texture_rect_region(T[int(L[i])], Rect2(L[i + 5], L[i + 6], L[i + 4], L[i + 3]), Rect2(L[i + 1], L[i + 2], L[i + 4], L[i + 3]), Color.WHITE, true)


func _draw_body() -> void:
	_strips(_body)


func _draw_cast() -> void:
	_cast.draw_set_transform_matrix(Transform2D(Vector2(1, 0) / ZOOM, -CAST / ZOOM, Vector2.ZERO))
	_strips(_cast)
