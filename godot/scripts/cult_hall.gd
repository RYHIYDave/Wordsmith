## THE CULT'S HALL ANEW, behind every stronghold's gate (things_anew.gd THINGS_ANEW, off): made solid under its own pink fire (src/art/cult_hold.ts; read its head,
## and solid_place.gd's, which draws it). ONE bake for every floor, 17 by 19 tiles, laid wherever that hall's ground lies (`shift`), its stone in the tone of the
## floor one came from (assets/things/tones.png). Laid by act1/holds.gd `_in_hall` the first time he comes into it, on a layer of the screen of its own.
extends "res://scripts/solid_place.gd"

const Things := preload("res://scripts/things_anew.gd")
const HERE := "res://assets/things/hall/"
## (where its fires stand, in its own tiles)
const FIRES := [Vector2(3.5, 3.5), Vector2(13.5, 3.5), Vector2(3.5, 10.5), Vector2(13.5, 10.5)]
const PINK := [Color("#8c1050"), Color("#ee3276"), Color("#ff92a4"), Color("#fff2e4")]

var shift := Vector2.ZERO
var depth := 1
var _off := Vector2.ZERO
## (THE RING OF THE WAVE: how far it burns, 0 cold to 1; round the slab, so many tiles out)
var _ring: Node2D
var _burn := 0.0
const SLAB := Vector2(8.5, 6.5)
const RING := 3.4


## The hall whose own corner lies at tile `at`, on the screen's layer `bit`.
static func make(on, at: Vector2i, bit: int):
	var h = new()
	h.main = on
	h.hero = on.hero
	h.monsters = on._monsters
	h.loot = on.loot
	h.stands = on.look.stands
	h.shift = Vector2(at)
	h.depth = int(on.map.depth)
	var root: Node2D = on._place
	var layers: Array = []
	for l in [on.look.back_layer, on.look.floor_layer]:
		var n := Node2D.new()
		root.add_child(n)
		root.move_child(n, l.get_index() + 1)
		n.visibility_layer = 1 << bit
		layers.append(n)
	root.add_child(h)
	h.visibility_layer = 1 << bit
	preload("res://scripts/portal_ahead.gd").whole(h.lay.bind(root, layers[0], layers[1]))
	h.on_layer(1 << bit)
	return h


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = HERE
	laying = "hall"
	bare = true
	burns = PINK
	drips = 0.0
	dust = Color(1.0, 0.72, 0.8)
	in_shade = Color(1.12, 1.08, 1.24)
	warm_tint = Color(0.3, -0.04, 0.02, 0.0)
	night_cast = Vector3(0.05, 0.03, 0.12)
	_off = Vector2((shift.x - shift.y) * 32.0, (shift.x + shift.y) * 16.0)
	await super(place, back, floor_layer)
	var beyond := Polygon2D.new()
	beyond.polygon = PackedVector2Array([Vector2(-900, -520), Vector2(900, -520), Vector2(900, 520), Vector2(-900, 520)])
	beyond.color = Color8(6, 5, 16)
	back.add_child(beyond)
	_deep = [beyond]
	_ring = Node2D.new()
	_ring.draw.connect(_draw_ring)
	_flat.add_child(_ring)


## (its colours: this floor's, with the live things' own in the third row)
func _materials() -> void:
	var own := Things.tones(depth, true)
	var i := _tones.get_image()
	i.blit_rect(own, Rect2i(0, 0, 256, 1), Vector2i(0, 0))
	i.blit_rect(own, Rect2i(0, 0, 256, 1), Vector2i(0, 1))
	_tones = ImageTexture.create_from_image(i)
	super()


func _piece(p: Array, on: Node2D) -> Sprite2D:
	p[4] = float(p[4]) + _off.x
	p[5] = float(p[5]) + _off.y
	p[6] = float(p[6]) + shift.x + shift.y
	return super(p, on)


## (small enough to be there whole, and in one picture: one thing to draw)
func _stream(_now := false) -> void:
	if _under.get_child_count() > 0:
		return
	var box := Rect2i()
	var got := {}
	for k: Vector2i in _blocks:
		var i := _numbers(_path, _base, _blocks[k]["at"])
		got[k] = i
		var used := Rect2i(k * int(BLOCK), Vector2i(int(BLOCK), int(BLOCK)))
		box = used if box.size == Vector2i.ZERO else box.merge(used)
	var all := Image.create(box.size.x, box.size.y, false, Image.FORMAT_R8)
	for k: Vector2i in got:
		all.blit_rect(got[k], Rect2i(0, 0, int(BLOCK), int(BLOCK)), k * int(BLOCK) - box.position)
	var s := Sprite2D.new()
	s.texture = ImageTexture.create_from_image(all)
	s.centered = false
	s.position = Vector2(box.position) + _off
	s.material = _ground_mat
	_under.add_child(s)
	_most = _blocks.size()


func _make_flames() -> void:
	for l in head["lamps"]:
		l[0] = float(l[0]) + shift.x
		l[1] = float(l[1]) + shift.y
	super()


func at_floor(w: Vector2) -> Color:
	return super(w - shift)


func _cast_of(sort: int, pal, water: bool) -> ShaderMaterial:
	var m := super(sort, pal, water)
	# (no one light here: his shadow lies wherever a fire throws it)
	m.set_shader_parameter("every", 1.0)
	return m


func _fire_by(w: Vector2) -> Vector2:
	var best := Vector2.ZERO
	var far := INF
	for f: Vector2 in FIRES:
		var d := (w - shift).distance_squared_to(f)
		if d < far:
			far = d
			best = f + shift
	return best


## (away from the nearest fire, longer the further off)
func _fall_at(w: Vector2) -> Vector2:
	var d := (w - _fire_by(w)) / 1.7
	return d.normalized() * clampf(d.length(), 0.3, 1.15) if d.length() > 0.01 else Vector2(0.35, 0)


func _breadth_at(_w: Vector2, f: Vector2) -> Vector2:
	var n := Vector2(-f.y, f.x).normalized() * 0.62
	var b := Vector2(n.x - n.y, (n.x + n.y) * 0.5)
	return b if b.x > 0.0 else -b


func _process(dt: float) -> void:
	if (get_viewport().canvas_cull_mask & visibility_layer) == 0:
		return
	super(dt)
	var up := false
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_squared_to(SLAB + shift) < 120.0:
			up = true
			break
	_burn = move_toward(_burn, 1.0 if up else 0.0, dt * 1.4)
	_ring.queue_redraw()
	if not _deep.is_empty():
		_deep[0].position = _mid()


## THE RING OF THE WAVE, cut in the floor round the slab: cold and dark between the waves; while one is up its embers run round it, a thin torn line and never
## a field (a pink field on the ground means "get out"), with a short tooth inward at every eighth.
func _draw_ring() -> void:
	var c := Iso.to_screen(SLAB.x + shift.x, SLAB.y + shift.y)
	var n := 132
	for i in n:
		var a := float(i) / n * TAU
		var h := fposmod(sin(i * 12.9898) * 43758.5453, 1.0)
		var way := Vector2(cos(a), sin(a) * 0.5)
		var p := ((c + way * RING * 45.25) / 2.0).round() * 2.0
		_ring.draw_rect(Rect2(p - Vector2(4, 0), Vector2(8, 4)), Color(0.05, 0.03, 0.12, 0.75))
		var tooth := i % 16 == 0
		if tooth:
			for k in 4:
				_ring.draw_rect(Rect2(((c + way * (RING * 45.25 - 6.0 - k * 5.0)) / 2.0).round() * 2.0 - Vector2(2, 0), Vector2(4, 4)), Color(0.05, 0.03, 0.12, 0.75))
		if _burn <= 0.0 or (h < 0.22 and not tooth):
			continue
		# (three heads of fire run round it, each with a tail that cools behind it)
		var hot := pow(1.0 - fposmod(a * 3.0 / TAU - _t * 0.3, 1.0), 2.0)
		var col: Color = PINK[0].lerp(PINK[1], minf(1.0, 0.35 + hot))
		_ring.draw_rect(Rect2(p - Vector2(3, 0), Vector2(6, 2)), Color(col, _burn))
		if hot > 0.72:
			_ring.draw_rect(Rect2(p - Vector2(2, 0), Vector2(4, 2)), Color(PINK[2], _burn))
			if h > 0.7:
				_ring.draw_rect(Rect2(p - Vector2(0, 4.0 + 10.0 * h), Vector2(2, 2)), Color(PINK[2], _burn * 0.8))
