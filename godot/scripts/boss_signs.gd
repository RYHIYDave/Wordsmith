## THE SIGNS OF A FINISHED BOSS, SEEN FROM EIGHT TILES OFF (`FAR_SIGNS`, off: `--farsigns=1`; docs/audit/2026-12-25/briefs/ranged-b.md). Where a blow will land SOMETHING HAPPENS IN THE
## ROOM first, made of the boss's own things and of the floor it lies on: no line round anything, no ring, no lane. Each boss has a node of his own, under all that stands:
##   chained_signs.gd        the great stone's shade and the paving that sags under it; the chain let out and dragged round, the stone it scrapes
##   act2/ratking_signs.gd   the shades of flung rats; the rolling pile's; the wet his tails drag round, and what runs in to him
##   act3/princess_signs.gd  the grass laid flat along the birds' ways; the hoof prints that run ahead; the arrowhead's shade
## and in their own marks: the Queen's shadow (act1/queen_anew.gd), the Stoker's embers (stoker_anew_fx.gd), the light behind the Moth (act3/moth_fight_fx.gd).
extends Node2D

const Iso := preload("res://scripts/iso.gd")

static var FAR_SIGNS := false
## (for the check: nothing of them drawn, the rest as it is)
static var mute := false
static var now = null

## How the enemy's light burns in what he does: from its first dull glow to the gold of the last moment.
const HOT: Array[Color] = [Color("#7a1058"), Color("#c0206a"), Color("#ff4f8a"), Color("#ffb070"), Color("#fff0a0")]

var m
var brain
var clock := 0.0


## Made as his fight is, one for him; null where they are off.
static func begin(path: String, who, his):
	if not FAR_SIGNS or who.mgr == null or who.mgr.perils == null or DisplayServer.get_name() == "headless":
		return null
	var n = load(path).new()
	n.m = who
	n.brain = his
	who.mgr.perils.add_child(n)
	now = n
	return n


static func redraw(perils) -> void:
	Works.none = mute
	var all: Array = [perils]
	while not all.is_empty():
		var n = all.pop_back()
		if n is CanvasItem:
			n.queue_redraw()
		all.append_array(n.get_children())
	if now != null and is_instance_valid(now):
		now.visible = not mute
	for n in perils.get_tree().get_nodes_in_group("boss_signs"):
		n.visible = not mute


static func on() -> bool:
	return FAR_SIGNS and not mute


## A number of its own for each thing, 0 to 1.
static func own(a: int, b := 0) -> float:
	return fposmod(sin(a * 12.9898 + b * 78.233 + 1.7) * 43758.5453, 1.0)


static func eased(a: float, b: float, v: float) -> float:
	var u := clampf((v - a) / (b - a), 0.0, 1.0)
	return u * u * (3.0 - 2.0 * u)


static func at(p: Vector2) -> Vector2:
	return Iso.to_screen(p.x, p.y)


## (hot at `k`, 0 to 1, between its steps)
static func hot(k: float) -> Color:
	var q := clampf(k, 0.0, 1.0) * (HOT.size() - 1)
	return HOT[int(q)].lerp(HOT[mini(int(q) + 1, HOT.size() - 1)], q - floorf(q))


## How far it is open that way, `most` tiles at the furthest.
static func open_way(who, from: Vector2, f: Vector2, most: float) -> float:
	var r := 0.5
	while r < most and who.mgr.map.open_at(floori(from.x + f.x * r), floori(from.y + f.y * r)):
		r += 0.25
	return r


## How the floor he fights on is laid (signs_slabs.gdshaderinc). A place that is painted later says it itself: `map.set_meta("laying", 1)`, lumps, for shingle, turf or wreckage, 3, wet sand;
## else the prison's slabs and the ledge's flags stone for stone, and lumps wherever nobody knows. `--laying=1` for a look.
static var LAID := -1
static func laying_of(map, main = null) -> int:
	if LAID >= 0:
		return LAID
	# (the Chained One's shore, shore/ship_shore.gd: wet sand)
	var hall = main.get("prison_anew") if main != null else null
	if hall is Object and is_instance_valid(hall) and hall.get_script() != null and str(hall.get_script().resource_path).contains("/shore/"):
		return 3
	if map.has_meta("laying"):
		return int(map.get_meta("laying"))
	return 0 if map.depth <= 5 else 2 if map.depth == 7 else 1


## Whether there is floor of his place at a tile.
func lies_at(x: int, y: int) -> bool:
	return m.mgr.map.open_at(x, y)


## The floor about him, a tile a dot, for the shaders (signs_slabs.gdshaderinc): taken as a sign begins, for a column may have fallen since the last.
func floor_map(to: ShaderMaterial) -> void:
	# (a place that knows its floor finer than by the tile gives it itself: a waterline, a ship's side: shore/ship_shore.gd sign_floor)
	var hall = m.mgr.main.get("prison_anew") if m.mgr.main != null else null
	if hall is Object and is_instance_valid(hall) and hall.has_method("sign_floor"):
		var q: Array = hall.sign_floor()
		to.set_shader_parameter("open_floor", q[0])
		to.set_shader_parameter("first", q[1])
		to.set_shader_parameter("fine", q[2])
		to.set_shader_parameter("laying", laying_of(m.mgr.map, m.mgr.main))
		return
	var o := Vector2i((m.world as Vector2).floor()) - Vector2i(32, 32)
	var im := Image.create(64, 64, false, Image.FORMAT_L8)
	for y in 64:
		for x in 64:
			if lies_at(o.x + x, o.y + y):
				im.set_pixel(x, y, Color.WHITE)
	to.set_shader_parameter("open_floor", ImageTexture.create_from_image(im))
	to.set_shader_parameter("first", Vector2(o))
	to.set_shader_parameter("laying", laying_of(m.mgr.map, m.mgr.main))


## A piece of the floor at work: what is drawn on it reads the floor under it as it lies there (its shader's `scr`), taken fresh each picture and only that piece.
class Works extends Node2D:
	var copy := BackBufferCopy.new()
	var top := Node2D.new()
	var box := Rect2()
	## (as `mute`)
	static var none := false

	func _init(shader: String) -> void:
		copy.copy_mode = BackBufferCopy.COPY_MODE_VIEWPORT
		add_child(copy)
		var q := ShaderMaterial.new()
		q.shader = load(shader)
		top.material = q
		add_child(top)
		top.draw.connect(func() -> void: top.draw_rect(box, Color.WHITE))
		visible = false

	## Shown over `r` (the floor's own dots) with these numbers; none: not there.
	func show_on(r: Rect2, with: Dictionary) -> void:
		var was := visible
		visible = r.size.x > 1.0 and not none
		if not visible:
			return
		if not was and get_parent().has_method("floor_map"):
			get_parent().floor_map(top.material)
		r = Rect2(r.position.floor(), r.size.ceil())
		if r != box:
			box = r
			top.queue_redraw()
		for k in with:
			top.material.set_shader_parameter(k, with[k])


	func gone() -> void:
		visible = false


## The dots round `c` so many tiles out each way.
static func round_box(c: Vector2, r: float) -> Rect2:
	var o := Iso.to_screen(c.x, c.y)
	var s := Vector2(r, r / 2.0) * 45.26 + Vector2(6, 6)
	return Rect2(o - s, s * 2.0)


func _process(dt: float) -> void:
	if not is_instance_valid(m) or m.is_queued_for_deletion():
		queue_free()
		return
	clock += dt
	goes(dt)
	queue_redraw()


func goes(_dt: float) -> void:
	pass
