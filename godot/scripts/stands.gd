## Everything that stands on the floor, in the painter's order the game uses (render.ts: a wall block's faces at depth
## tx + ty + 1, a body at x + y; the nearer the eye, the later): Godot's y-sort does it, since a node's screen y is its
## depth times 16 picture pixels.
##
## THE WALLS (render/walls.ts): a wall is the upright planes behind the far edges of floor (`wallFaces`), and on floors
## 1 to 5 every wall stands, its faces turned to the eye drawn too where it bounds floor (WHOLE_WALLS, `wholeFaces`).
## Every wall between the eye and the hero fades to faint across a wide stretch round him (WHOLE_WALLS: across 96 game
## pixels, wholly within 60% of that, faint 0.2, 0.2 s to fade and to come back).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const GroundArt := preload("res://scripts/ground_art.gd")
const Hero := preload("res://scripts/hero.gd")

const FACE_LEFT := 1
const FACE_RIGHT := 2
const ACROSS := 192.0  # 96 game pixels
const FAINT := 0.2
const SECS := 0.2
## (how tall a wall face stands over its tile's top vertex, and how far below it its foot reaches: picture pixels)
## (render.ts wallVeil: a wall more than 70 game pixels below the hero's feet, counted from its top less WALL_LOOK.tall, or
## more than 88 above them, is not seen through; picture pixels here)
const WALL_TALL := 80.0

var map: FloorMap
var art: GroundArt
var hero: Hero
## (the floor's monsters, monsters.gd: one in sight behind a wall sees it through too, render.ts wallVeil)
var foes = null
## (render.ts wallVeil: for a monster in sight, a narrower stretch round it, 30 game pixels either side, wholly within half of it)
const FOE_ACROSS := 60.0
## (false where the place's recorded look brings its own walls: look.gd adds them with add_wall)
var build_walls := true
## (true where every wall stands and those between the eye and the hero fade: floors 1 to 5, WHOLE_WALLS; not the town's hall)
var fade := true
var _walls: Array[Sprite2D] = []
var _depths := PackedFloat32Array()
var _tops := PackedVector2Array()
var _backs: Array[Vector3i] = []
## FRONT_CORNER: which way each wall's face is turned (FACE_LEFT, FACE_RIGHT; 0 a flat wall across a cut corner, or not known;
## SIDE_UNREAD not read from its picture yet)
var _sides := PackedByteArray()
const SIDE_UNREAD := 255

## THE FRONT WALL'S END SEEN THROUGH WITH THE REST (his words, of Prison Level 1: “So this wall section on the front
## wall makes it look like a secret passage or something.  People are getting confusing.  Why doesn't it turn transparent like
## the rest?”), OFF until his yes to its pictures (`--frontcorner=1` for them). A wall was seen through round him only if its
## depth was beyond his: the faces of a front wall beside him on the left (at his depth or short of it) stayed whole, and where
## that wall ends at a room's corner one or two whole faces stood by the faded stretch. With it on, a face turned toward the eye
## and away from him (he is on the room's side of it: a face turned to screen-left with him short of its tile's far row, one
## turned to screen-right with him short of its far column) is seen through round him as the rest of that wall is; a back wall
## to him, as always, never.
const FRONT_CORNER := true
static var front_corner := FRONT_CORNER

## A FIGURE AN ENTRANCE SHOWS WHOLE THROUGH THE WALL BEFORE HIM (boss_cines/<kind>.gd, by its own beats; BOSS INTROS, off): each
## [the figure, how far round him (picture px), how faint, the entrance (let go of when it is gone), how far up him (picture px) the
## walls are judged from: a tall figure's head is higher than the hero's, and the wall's tops over it are seen through too]. Every wall between the eye and him fades round him as it does round the hero,
## wider and fainter, while he is in it. Empty (as it always is with the entrances off): nothing is changed.
static var through: Array = []


## A wall face drawn by the place's look: faded round the hero as the others are. `top`: its tile's top corner on the
## screen (picture px).
func add_wall(s: Sprite2D, d: float, top: Vector2, tile := -1) -> void:
	_walls.append(s)
	_depths.append(d)
	_tops.append(top)
	_backs.append(_back_of(top))
	_sides.append(SIDE_UNREAD)


## FRONT_CORNER: whether wall `wi`'s face is turned toward the eye and away from a body at `w` (tiles), so that it stands between
## the eye and the room he is in: a face turned to screen-left (it looks to y + 1) with him short of its tile's far row, one turned
## to screen-right (x + 1) with him short of its far column. False with the switch off, and for a flat wall across a cut corner
## (its depth says it).
func away(wi: int, w: Vector2) -> bool:
	if not front_corner or wi < 0 or wi >= _walls.size():
		return false
	var side := _side(wi)
	var bk := _backs[wi]
	return (side == FACE_LEFT and w.y < bk.y + 1) or (side == FACE_RIGHT and w.x < bk.x + 1)


## (FRONT_CORNER) Which way wall `wi`'s face is turned, read from its picture where it was not given (the place's look): the stone
## a little left of its tile's top corner and a little right of it, halfway down the face; a face turned to screen-left fills
## only the left of its picture, one turned to screen-right only the right, a flat wall across a corner both. Read for every
## wall not read yet at once, each picture sheet looked at once and let go of.
func _side(wi: int) -> int:
	if _sides[wi] == SIDE_UNREAD:
		_read_sides()
	return _sides[wi]


func _read_sides() -> void:
	var imgs := {}
	for i in _walls.size():
		if _sides[i] != SIDE_UNREAD:
			continue
		var k := 0
		var s := _walls[i]
		if is_instance_valid(s) and s.texture != null and s.region_enabled:
			var tex := s.texture
			if not imgs.has(tex):
				var img: Image = tex.get_image()
				if img != null and img.is_compressed():
					img.decompress()
				imgs[tex] = img
			var img: Image = imgs[tex]
			if img != null:
				var l := _alpha(s, img, _tops[i] + Vector2(-24, -10)) > 0.5
				var r := _alpha(s, img, _tops[i] + Vector2(24, -10)) > 0.5
				k = FACE_LEFT if l and not r else (FACE_RIGHT if r and not l else 0)
		_sides[i] = k


## (FRONT_CORNER) How solid sprite `s`'s picture (on sheet `img`) is under point `p` among the figures (its node unscaled, unturned).
static func _alpha(s: Sprite2D, img: Image, p: Vector2) -> float:
	var q := Vector2i((p - s.position - s.offset).floor() + s.region_rect.position)
	if not Rect2i(s.region_rect).has_point(q) or q.x >= img.get_width() or q.y >= img.get_height():
		return 0.0
	return img.get_pixel(q.x, q.y).a


## BACK_STAND (render.ts wallVeil): the faces of the wall whose tile's top corner is `top` that look out over floor (walls.ts
## wallFaces), and its tile: a face that looks out over the ground he stands on is a back wall to him, never seen through.
func _back_of(top: Vector2) -> Vector3i:
	var a := top.x / Iso.HW
	var b := top.y / Iso.HH
	var tx := roundi((a + b) / 2.0)
	var ty := roundi((b - a) / 2.0)
	var faces := 0
	if map != null and _open(tx, ty + 1):
		faces |= FACE_LEFT
	if map != null and _open(tx + 1, ty):
		faces |= FACE_RIGHT
	return Vector3i(tx, ty, faces)


func _ready() -> void:
	y_sort_enabled = true
	if not build_walls:
		return
	for ty in map.h:
		for tx in map.w:
			if map.tile(tx, ty) != FloorMap.WALL:
				continue
			var which := _faces(tx, ty)
			if which & FACE_LEFT:
				_stand(art.face(true, map.variant_at(tx, ty)), tx, ty, FACE_LEFT)
			if which & FACE_RIGHT:
				_stand(art.face(false, map.variant_at(tx, ty)), tx, ty, FACE_RIGHT)


## Which faces of the wall block at (tx, ty) are drawn (walls.ts wholeFaces): the one turned to screen-left if floor lies
## before it at (x, y + 1), the one turned to screen-right if at (x + 1, y); and where the block bounds floor, each face
## turned to the eye with nothing at all before it.
func _faces(tx: int, ty: int) -> int:
	var out := 0
	if _open(tx, ty + 1):
		out |= FACE_LEFT
	if _open(tx + 1, ty):
		out |= FACE_RIGHT
	var bounds := false
	for dy in [-1, 0, 1]:
		for dx in [-1, 0, 1]:
			if _open(tx + dx, ty + dy):
				bounds = true
	if bounds:
		if not (out & FACE_LEFT) and map.tile(tx, ty + 1) == FloorMap.VOID:
			out |= FACE_LEFT
		if not (out & FACE_RIGHT) and map.tile(tx + 1, ty) == FloorMap.VOID:
			out |= FACE_RIGHT
	return out


func _open(tx: int, ty: int) -> bool:
	var t := map.tile(tx, ty)
	return t == FloorMap.FLOOR or t == FloorMap.PIT


func _stand(p: Dictionary, tx: int, ty: int, side: int) -> void:
	var s := Sprite2D.new()
	s.texture = art.sheet
	s.region_enabled = true
	s.region_rect = p["rect"]
	s.centered = false
	# (its node at its depth, tx + ty + 1; its picture hung from the top vertex of its tile, one row of 16 above that)
	var top := Iso.to_screen(tx, ty)
	s.position = top + Vector2(0, Iso.HH * 2.0)
	s.offset = -p["anchor"] - Vector2(0, Iso.HH * 2.0)
	add_child(s)
	_walls.append(s)
	_depths.append(tx + ty + 1)
	_tops.append(top)
	_backs.append(_back_of(top))
	_sides.append(side)


## render.ts wallVeil's `want`: how much of the wall whose tile's top corner is `top` (picture px) is drawn for a figure whose feet are
## at `fp` (picture px), at depth `d`, standing at `w` (tiles): wholly, unless the figure is behind it (its depth short of the wall's
## by half a tile), not looking at it as a back wall, and near it on the screen (from 30 game pixels below its foot to 72 above
## its top, and within `half` either side counted from 16 beyond its middle): then faint wholly within `full` of `half`, fading
## back to whole at `half`. (FRONT_CORNER: or a face turned away from him, wall `wi`, as the rest of its wall.)
func _want(top: Vector2, bk: Vector3i, depth: float, fp: Vector2, d: float, w: Vector2, half: float, full: float, wi := -1, faint := FAINT) -> float:
	if d >= depth - 0.5 and not away(wi, w):
		return 1.0
	if (bk.z & FACE_LEFT and w.y >= bk.y + 1) or (bk.z & FACE_RIGHT and w.x >= bk.x + 1):
		return 1.0
	if top.y - WALL_TALL > fp.y + 60.0 or top.y + 32.0 < fp.y - 144.0:
		return 1.0
	var off := maxf(0.0, absf(top.x - fp.x) - 32.0)
	if off >= half:
		return 1.0
	if off <= half * full:
		return faint
	return faint + (1.0 - faint) * (off - half * full) / (half * (1.0 - full))


## render.ts wallVeil, for the hero: a wall he is behind (his depth short of its own by half a tile) and near on the screen is
## seen through, faint wholly within 60% of 96 game pixels either side of him (counted from 16 beyond his middle), fading back
## to whole at 96; a back wall to him never.
func _process(dt: float) -> void:
	if hero == null or not fade:
		return
	var hd: float = hero.world.x + hero.world.y
	var hp := hero.position
	var step := dt * (1.0 - FAINT) / SECS
	# (and every monster in sight, alive, near enough the screen to stand behind a wall on it: its feet, its depth, where it is)
	var them: Array = []
	if foes != null and is_instance_valid(foes):
		for m in foes.list:
			if is_instance_valid(m) and not m.dead and m.seen and m.visible and absf(m.position.x - hp.x) < 1200.0 and absf(m.position.y - hp.y) < 800.0:
				them.append([m.position, m.world.x + m.world.y, m.world])
	for i in _walls.size():
		var top := _tops[i]
		var bk := _backs[i]
		var want := _want(top, bk, _depths[i], hp, hd, hero.world, ACROSS, 0.6, i)
		for e in through:
			if is_instance_valid(e[0]) and (e.size() < 4 or is_instance_valid(e[3])):
				want = minf(want, _want(top, bk, _depths[i], e[0].position - Vector2(0, float(e[4]) if e.size() > 4 else 0.0), e[0].world.x + e[0].world.y, e[0].world, float(e[1]), 0.6, i, float(e[2])))
		if want > FAINT:
			for f in them:
				want = minf(want, _want(top, bk, _depths[i], f[0], f[1], f[2], FOE_ACROSS, 0.5, i))
				if want <= FAINT:
					break
		var s := _walls[i]
		if s.modulate.a != want:
			s.modulate.a = move_toward(s.modulate.a, want, step)
