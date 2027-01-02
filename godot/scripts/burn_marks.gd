## THE FLAMES ON WHOEVER BURNS, the same few for every hero's fire (fx.gd ambient tells who burns, each frame): small, off the shoulder and the back he turns away, never over
## his face, and the fewer the more burn: two each, one from five in sight, one low one from twelve, and then no light of its own. A large one has three, two from twelve, half as
## large again and torn, each off an upper edge of him. Nothing of it is white and nothing is added up. PICTURES ONLY: what Burn does stays the rules'.
## EACH STANDS ON A DOT OF HIS OWN BODY IN THE PICTURE HE IS SHOWN IN (assets/monsters/burn_feet.bin: tools/burn_feet.py, run again for a figure new or baked again); a picture
## it does not know has no flame, and his tint says it alone. The flames' pictures: tools/burn_small.py.
extends RefCounted

const Monster := preload("res://scripts/monster.gd")

const WARM := 0
const CYAN := 1
const GREEN := 2
## (only counted: what he burns with is shown otherwise, fire and frost as steam)
const NONE := -1
## From twelve: so much of its height.
const LOW := 0.85


## One that burns: `up`, how tall each of its flames stands now, 0 to 1.
class One:
	var m: Monster
	var id := 0
	var hue := 0
	var told := true
	var large := false
	var up: Array[float] = [0.0, 0.0, 0.0]
	## how large one of them is; how far its place may go from one picture of him to the next before it is another place
	var w := 0.0
	var h := 0.0
	var leap := 12.0
	## how many of them may stand now; the picture he was last seen in; where each stands in it, from where he stands (the screen's dots; NONE_ nowhere, empty: no picture known)
	var n := 0
	var tex: Texture2D
	var low := false
	var at := PackedVector2Array()
	var stirs := true


var fx
## How many burn in sight: up at once, down slowly.
var many := 0.0
## 0 few, 1 from five, 2 from twelve (with room between, that one more or less does not flicker)
var band := 0
var _was := 0
var _low := 1.0
var _t := 0.0
## id: its One
var _on := {}
var _told := 0
var _sheet: Texture2D
var _sheet_large: Texture2D
var _caught := 0.0


func _init(on) -> void:
	fx = on


func clear() -> void:
	_on.clear()
	many = 0.0
	band = 0
	_told = 0


## It burns, this frame.
func tell(m, hue: int) -> void:
	_told += 1
	if hue == NONE:
		return
	var id: int = m.get_instance_id()
	var q: One = _on.get(id)
	if q == null:
		q = One.new()
		q.m = m
		q.id = int(m.id) % 997
		q.large = m.boss or float(m.r) > 0.5
		_on[id] = q
	q.hue = hue
	q.told = true


## How much of its own light one that burns still casts: all of it up to four, none from twelve.
func glow() -> float:
	return clampf((12.0 - many) / 8.0, 0.0, 1.0)


## How many sparks fly off one as its Burn bites.
func sparks() -> int:
	return 2 if band == 0 else (1 if band == 1 or randf() < 0.3 else 0)


## One catches fire: whether its flash is shown (two at once, not a whole crowd's).
func catches() -> bool:
	_caught += 1.0
	return band == 0 and _caught <= 2.0


func tick(dt: float) -> void:
	_t += dt
	_caught = maxf(0.0, _caught - dt * 6.0)
	many = lerpf(many, _told, 1.0 - exp(-dt * (14.0 if _told > many else 1.6)))
	_told = 0
	if many > 11.5 or (band == 2 and many > 10.4):
		band = 2
	elif many > 4.6 or (band >= 1 and many > 4.2):
		band = 1
	else:
		band = 0
	_low = move_toward(_low, LOW if band == 2 else 1.0, dt * 1.2)
	var few: int = 2 if band == 0 else 1
	var few_large: int = 2 if band == 2 else 3
	var same := band == _was
	_was = band
	for id in _on.keys():
		var q: One = _on[id]
		# (all as they should be: nothing to do, as for most of a crowd most of the time)
		if q.told and same and not q.stirs:
			q.told = false
			continue
		if not is_instance_valid(q.m):
			_on.erase(id)
			continue
		var on := q.told
		q.told = false
		var n := few_large if q.large else few
		q.stirs = false
		q.n = 0
		for k in 3:
			var to := 1.0 if on and k < n else 0.0
			q.up[k] = move_toward(q.up[k], to, dt * (3.0 if on else 5.0))
			if k < n or q.up[k] > 0.0:
				q.n = k + 1
			q.stirs = q.stirs or q.up[k] != to
		if not on and maxf(q.up[0], maxf(q.up[1], q.up[2])) <= 0.0:
			_on.erase(id)


## WHERE A FLAME STANDS: the list of whose pictures are known, and each figure's own as it is first wanted: {figure: [its rows, how many pictures]}.
const FEET := "res://assets/monsters/burn_feet.bin"
static var _known = null
static var _from := 0
static var _feet := {}


static func _feet_of(figure: String) -> Array:
	if _feet.has(figure):
		return _feet[figure]
	var got := []
	var f := FileAccess.open(FEET, FileAccess.READ)
	if f != null:
		if _known == null:
			f.seek(4)
			var n := f.get_32()
			_from = 8 + n
			_known = JSON.parse_string(f.get_buffer(n).get_string_from_utf8())
		var at = _known.get(figure)
		if at != null:
			f.seek(_from + int(at[0]))
			got = [f.get_buffer(int(at[1])).decompress(int(at[2]) * 10, FileAccess.COMPRESSION_DEFLATE), int(at[2])]
	_feet[figure] = got
	return got


## Where the flames stand in one picture, from his feet, in its own dots; `way`: 0 a small one, 1 a small one from twelve, 2 a large one.
func _places(sp: Sprite2D, way: int) -> PackedVector2Array:
	var out := PackedVector2Array([NONE_, NONE_, NONE_])
	var pic: Array = sp.texture.get_meta(&"pic", [])
	var feet: Array = _feet_of(pic[0]) if not pic.is_empty() else []
	if not feet.is_empty() and int(pic[1]) < int(feet[1]):
		var size := sp.texture.get_size()
		var by: PackedByteArray = feet[0]
		# (from twelve the one a small one keeps is the lower)
		for k in ROWS[way].size():
			var i: int = ROWS[way][k] * 2 * int(feet[1]) + int(pic[1])
			if by[i] > 0:
				var at := Vector2(by[i] - 1, by[i + int(feet[1])] - 1) / 254.0 * size
				# (a picture is either always turned over or never: baked_figure.gd frame)
				if sp.flip_h:
					at.x = size.x - at.x
				out[k] = at + sp.offset
	return out


## (no dot for that one: so far off that no size brings it near)
const NONE_ := Vector2(0.0, 1e9)
const NO_KEPT := [Vector2.ZERO, null]
static var NOWHERE := PackedVector2Array()
const WAYS: Array[StringName] = [&"burns", &"burns_low", &"burns_large"]
const ROWS := [[0, 1], [1, 0], [2, 3, 4]]


func draw(c: CanvasItem) -> void:
	if _on.is_empty():
		return
	if _sheet == null:
		_sheet = load("res://assets/heroes/burn_small.png")
		_sheet_large = load("res://assets/heroes/burn_large.png")
	var beat := floori(_t * 12.0)
	var low := band == 2
	for q: One in _on.values():
		if q.n == 0 or not is_instance_valid(q.m):
			continue
		var sp: Sprite2D = q.m._sprite
		if not sp.is_visible_in_tree():
			continue
		# (nearly every picture of the game he is shown in another picture of his: one look-up, and no more)
		var tex := sp.texture
		if tex != q.tex or low != q.low:
			q.tex = tex
			q.low = low
			_other(q, sp)
		if q.at.is_empty():
			continue
		var from := q.m.position + sp.position
		var beat_ := beat + q.id * 3
		for k in q.n:
			var up := q.up[k]
			if up <= 0.03 or q.at[k].y > 1e8:
				continue
			var p := (from + q.at[k]).round()
			var w := q.w * _low * (0.6 + 0.4 * up)
			var h := q.h * _low * up
			# (its foot a little over the dot it stands on, so that it comes out of him)
			if q.large:
				c.draw_texture_rect_region(_sheet_large, Rect2(p.x - w * 0.5, p.y - h + 2.0, w, h), Rect2((beat_ + k * 5) % 8 * 28.0, q.hue * 34.0, 28.0, 34.0))
			else:
				c.draw_texture_rect_region(_sheet, Rect2(p.x - w * 0.5, p.y - h + 2.0, w, h), Rect2((beat_ + k * 5) % 8 * 14.0, q.hue * 22.0, 14.0, 22.0))


## He is shown in another picture: his flames' places in it, as large as he is shown. One that would leap dies down and comes up again where it belongs.
func _other(q: One, sp: Sprite2D) -> void:
	var was := q.at
	if q.tex == null:
		q.at = NOWHERE
		return
	var way := 2 if q.large else (1 if q.low else 0)
	var scale := sp.scale
	# (kept with the picture as large as it was last shown: all of a kind are nearly always of one size)
	var kept: Array = q.tex.get_meta(WAYS[way], NO_KEPT)
	var at: PackedVector2Array
	if kept[0] == scale and not sp.region_enabled:
		at = kept[1]
	else:
		at = Transform2D(0.0, scale, 0.0, Vector2.ZERO) * _places(sp, way)
		if not sp.region_enabled:
			q.tex.set_meta(WAYS[way], [scale, at])
	if q.w == 0.0:
		# (a quarter of him)
		q.leap = clampf(-sp.offset.y * scale.y * 0.22, 12.0, 60.0)
		var size := 1.15 if q.large else clampf(-sp.offset.y * scale.y * 0.25 / 19.0, 0.55, 1.2)
		q.w = size * (28.0 if q.large else 14.0)
		q.h = size * (34.0 if q.large else 22.0)
	# (one still coming up out of the floor, or over an edge: only on what of him is seen)
	if sp.region_enabled:
		for k in at.size():
			if at[k].y > (sp.offset.y + sp.region_rect.size.y) * scale.y:
				at[k] = NONE_
	for k in q.n:
		if was.is_empty() or absf(at[k].x - was[k].x) + absf(at[k].y - was[k].y) > q.leap:
			q.up[k] = 0.0
			q.stirs = true
	q.at = at
