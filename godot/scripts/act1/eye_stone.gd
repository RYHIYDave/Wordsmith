## HIS STONE IS NO BOX (floor 10 as it is painted; the owner, 25 December: "Can the platform not be a perfect square to start with?"): old, its corners gone, clefts in its
## edges, a sett or two left standing alone, others fallen into the water. What is gone is gone by whole setts. src/art/fen_anew.ts paints it by the same numbers
## (assets/eye_feast/feast.json `worn`: how much of a tile is gone off each edge, every half tile along it; below 0: whole there), so what one sees is what one stands on.
##   `lay` once, as the place is laid (fen_anew.gd); no place painted, no `lay`: then it is the box it was.
##   `bitten`: and what he bites out of it goes by whole setts too: so there is one edge everywhere, the paving's own.
##   `sett`: whether the sett at a place is there. `stands`: whether a body `r` round has it under him. `tell`: the shaders told (eye_stone.gdshaderinc).
extends RefCounted

const SIDE := 0.62
const MANY := 48

## (a sett goes with the piece he bites if its middle lies no further past his teeth than this, tiles)
const GOES := 0.10

## (one dot a sett: red, it is there; green, it was there before he bit; blue, he bit here)
static var there: Image = null
static var tex: ImageTexture = null
## (where among them the stone's middle lies; how many a tile has; 1: it is worn)
static var laid := Vector4.ZERO
static var _far := PackedFloat32Array()
static var _near := PackedFloat32Array()
static var _left := PackedFloat32Array()
static var _right := PackedFloat32Array()


static var _out: Array = []
static var _at := PackedVector2Array()


static func clear() -> void:
	there = null
	tex = null
	laid = Vector4.ZERO
	_out = []


static func lay(S: Vector2) -> void:
	var W: Dictionary = load("res://scripts/act1/eye_feast.gd").data().get("worn", {})
	if W.is_empty():
		return
	_far = PackedFloat32Array(W["far"])
	_near = PackedFloat32Array(W["near"])
	_left = PackedFloat32Array(W["left"])
	_right = PackedFloat32Array(W["right"])
	var i0 := floorf(S.x / SIDE) - MANY / 2
	var j0 := floorf(S.y / SIDE) - MANY / 2
	laid = Vector4(S.x / SIDE - i0, S.y / SIDE - j0, 1.0 / SIDE, 1.0)
	there = Image.create(MANY, MANY, false, Image.FORMAT_RGB8)
	_out = []
	_at = PackedVector2Array()
	for j in MANY:
		for i in MANY:
			var x := (i0 + i + 0.5) * SIDE - S.x
			var y := (j0 + j + 0.5) * SIDE - S.y
			var p := Vector2(8.5 + (x - y) * sqrt(0.5), 5.5 + (x + y) * sqrt(0.5))
			var on := maxf(maxf(_along(_far, p.x) - p.y, p.y - 11.0 + _along(_near, p.x)), maxf(_along(_left, p.y) - p.x, p.x - 17.0 + _along(_right, p.y))) < 0.0
			for k in W["kept"]:
				on = on or p.distance_to(Vector2(k[0], k[1])) < float(k[2])
			_at.append(p)
			there.set_pixel(i, j, Color(1, 1, 0) if on else Color(0, 0, 0))
	tex = ImageTexture.create_from_image(there)


## What is bitten out of it now: each piece its middle and half widths (tiles).
static func bitten(H: Array) -> void:
	if there == null or H == _out:
		return
	_out = H.duplicate()
	for n in _at.size():
		var p := _at[n]
		if p.x < -1.0 or p.y < -1.0 or p.x > 18.0 or p.y > 12.0:
			continue
		var i := n % MANY
		var j := n / MANY
		var c := there.get_pixel(i, j)
		var g := false
		for h in H:
			g = g or out_of(h, p) * minf(h.z, h.w) < GOES
		var now := Color(1.0 if c.g > 0.5 and not g else 0.0, c.g, 1.0 if g else 0.0)
		if now != c:
			there.set_pixel(i, j, now)
	tex.update(there)


## ALL OF IT BUT AN ISLAND GOES DOWN (`at` its middle, `r` its half widths, tiles): sett by sett, each in its own time, those furthest off first. `k`: how far on it is, 0 to 1. Back come the
## setts that went since it was last asked. And with a smaller `r` and k 1 more of the island goes.
static func sinks(at: Vector2, r: Vector2, k: float) -> PackedVector2Array:
	var went := PackedVector2Array()
	if there == null:
		return went
	for n in _at.size():
		var c := there.get_pixel(n % MANY, n / MANY)
		if c.r < 0.5:
			continue
		var p := _at[n]
		if when(p, at, r) <= k:
			there.set_pixel(n % MANY, n / MANY, Color(0.0, c.g, 1.0))
			went.append(p)
	if not went.is_empty():
		tex.update(there)
	return went


## When a sett goes, 0 to 1; 2: it stays, it is of the island.
static func when(p: Vector2, at: Vector2, r: Vector2) -> float:
	var q := (p - at) / r
	var d := q.length() + 0.10 * sin(atan2(q.y, q.x) * 5.0 + at.x) + 0.07 * sin(atan2(q.y, q.x) * 11.0)
	return 2.0 if d < 1.0 else clampf(0.62 * (1.0 - (d - 1.0) / 2.6) + 0.38 * _of(p), 0.0, 1.0)


static func _of(p: Vector2) -> float:
	var v := sin(p.x * 127.1 + p.y * 311.7) * 43758.5453
	return v - floorf(v)


## (HIS END) So much of it stands there as he left before he closed over the hero: the island, whole.
static func island(at: Vector2, r: Vector2) -> void:
	if there == null:
		return
	for n in _at.size():
		var c := there.get_pixel(n % MANY, n / MANY)
		if c.r < 0.5 and c.g > 0.5 and when(_at[n], at, r) > 1.5:
			there.set_pixel(n % MANY, n / MANY, Color(1.0, c.g, 0.0))
	tex.update(there)


## And it comes up again out of the water, `k` 0 to 1, from the island outward: the setts that came since it was last asked.
static func returns(at: Vector2, k: float) -> PackedVector2Array:
	var came := PackedVector2Array()
	if there == null:
		return came
	for n in _at.size():
		var c := there.get_pixel(n % MANY, n / MANY)
		if c.r > 0.5 or c.g < 0.5:
			continue
		var p := _at[n]
		if clampf(p.distance_to(at) / 12.0 * 0.72 + 0.28 * _of(p), 0.0, 1.0) <= k:
			there.set_pixel(n % MANY, n / MANY, Color(1.0, c.g, 0.0))
			came.append(p)
	if not came.is_empty():
		tex.update(there)
	if k >= 1.0:
		_out = []
	return came


## (as eye_feast.gd `out_of`: the scallops of his teeth)
static func out_of(h: Vector4, p: Vector2) -> float:
	var q := (p - Vector2(h.x, h.y)) / Vector2(h.z, h.w)
	var f := (atan2(q.y, q.x) / TAU + 0.5) * 11.0
	return q.length() - 1.0 - 0.13 * (absf((f - floorf(f)) * 2.0 - 1.0) - 0.5)


## The middle of the sett that lies at a place; the nearest corner where four of them meet.
static func middle(p: Vector2) -> Vector2:
	if there == null:
		return p
	var d := (p - Vector2(8.5, 5.5)) * sqrt(0.5)
	return _at[clampi(floori((d.y - d.x) * laid.z + laid.y), 0, MANY - 1) * MANY + clampi(floori((d.x + d.y) * laid.z + laid.x), 0, MANY - 1)]


static func corner(p: Vector2) -> Vector2:
	if there == null:
		return p
	var d := (p - Vector2(8.5, 5.5)) * sqrt(0.5)
	var i := clampi(roundi((d.x + d.y) * laid.z + laid.x), 1, MANY - 1)
	var j := clampi(roundi((d.y - d.x) * laid.z + laid.y), 1, MANY - 1)
	return (_at[j * MANY + i] + _at[(j - 1) * MANY + i - 1]) * 0.5


## The setts themselves, for who draws one of them: [its middle, whether it is there] by its number; how many: MANY by MANY.
static func one(i: int, j: int) -> Array:
	return [_at[j * MANY + i], there.get_pixel(i, j).r > 0.5]


static func _along(a: PackedFloat32Array, s: float) -> float:
	var q := clampf(s * 2.0, 0.0, a.size() - 1.001)
	var i := int(q)
	return lerpf(a[i], a[i + 1], q - i)


## Whether its sett is there (`p` in tiles of the stone).
static func sett(p: Vector2) -> bool:
	if there == null:
		return true
	var d := (p - Vector2(8.5, 5.5)) * sqrt(0.5)
	var i := floori((d.x + d.y) * laid.z + laid.x)
	var j := floori((d.y - d.x) * laid.z + laid.y)
	return i >= 0 and j >= 0 and i < MANY and j < MANY and there.get_pixel(i, j).r > 0.5


## How far a place is past what is left of it, tiles, where an edge has broken away (below 0: on it; where the edge is whole it says nothing of it).
static func past(p: Vector2) -> float:
	var out := -9.0
	var k := _along(_far, p.x)
	if k > -0.3:
		out = maxf(out, k - p.y)
	k = _along(_near, p.x)
	if k > -0.3:
		out = maxf(out, k - 11.0 + p.y)
	k = _along(_left, p.y)
	if k > -0.3:
		out = maxf(out, k - p.x)
	k = _along(_right, p.y)
	if k > -0.3:
		out = maxf(out, k - 17.0 + p.x)
	return out


## (along a broken edge one goes as along a line, not in and out with its setts)
static func stands(p: Vector2, r: float) -> bool:
	if there == null or p.x < 0.0 or p.y < 0.0 or p.x > 17.0 or p.y > 11.0:
		# (off its old box it is not for the stone to say)
		return true
	return sett(p) if r <= 0.0 else past(p) < -0.12 - 0.5 * r


static func tell(m: ShaderMaterial) -> void:
	m.set_shader_parameter("laid", laid)
	if tex != null:
		m.set_shader_parameter("setts", tex)
