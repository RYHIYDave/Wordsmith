## A SCYTHE THE NEW NECROMANCER HAS FOUND, IN EVERY PICTURE OF HERS (six_art.gd hold_weapon; painted by src/art/necro_new_arms.ts, baked by tools/necro_new_b_arms_bake.ts).
## Its file holds only what it changes: small boxes of dots and where they go. A sheet is laid together as it is first wanted: the dots of her own sheet, those boxes over them, and all of it
## under the scythe's own list of colours (its haft and its iron are hers in another colour). So one figure is in hand whichever she carries, and all who show her picture show the scythe with it.
## For the rest of the game it is what any `over` is: frame, count, lists. How the .bin runs: the bake's head.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")

## (whose pictures these are: six_art.gd; which scythe: "spine", "moon", "thorn")
var _her
var what := ""
var _group_of := ""
## What its blade sweeps in her three blows, as her own lists have it (necromancer_look.gd).
var lists := {}
var more := {}
var _key_now := ""
var sheets: Array[Texture2D] = []
var _ptex := {}
var _pcache := {}
var _pused := {}
var _ptrim := 0
var _frames := {}
var _ink_list: Texture2D = null
var _bin := ""
var _streams: Array = []
var _at: Array = []
## (the three streams, there while a sheet of it is: one of them for all who show this scythe, hers of the dungeon and hers of the town)
class Streams extends RefCounted:
	var of: Array[PackedByteArray] = []
static var _held := {}
var _s: Streams = null
## (list -> [where its tips begin (bytes), pictures a side])
var _tips := {}


func _init(her, dir: String, name: String) -> void:
	_her = her
	_group_of = name
	what = name.get_slice("-", 1)
	var d: Dictionary = JSON.parse_string(Ink.words("%s/%s.json" % [dir, name]))
	_bin = "%s/%s" % [dir, d["dots"]]
	_streams = d["streams"]
	_at = d["at"]
	var cols := PackedByteArray()
	for c in d["inks"]:
		var k := Color.html(str(c))
		cols.append_array(PackedByteArray([k.r8, k.g8, k.b8, k.a8]))
	_ink_list = Ink.Loader.list_of(name + str(hash(d["inks"])), cols)
	# (in town she stands and walks as she does there: six_art.gd _named)
	var town: bool = her.place_now == "town"
	for n in d["tips"]:
		_tips[n] = d["tips"][n]
	for p in [["stand", "town_stand"], ["run", "town_walk"]]:
		if town and _tips.has(p[1]):
			_tips[p[0]] = _tips[p[1]]
	for n in d["sweep"]:
		var was = her.lists.get(n, {}).get("sweep")
		if was is Dictionary:
			lists[n] = {"sweep": {"from": was["from"], "step": was["step"], "at": d["sweep"][n]}}


func _open() -> void:
	if _s != null:
		return
	_s = _held[_bin].get_ref() if _held.has(_bin) else null
	if _s != null:
		return
	_s = Streams.new()
	var f := FileAccess.open(_bin, FileAccess.READ)
	for q in _streams:
		_s.of.append(f.get_buffer(int(q[0])).decompress(int(q[1]), FileAccess.COMPRESSION_ZSTD))
	_held[_bin] = weakref(_s)


## Out of her hands: nothing of it is kept but where to find it.
func rest() -> void:
	_s = null
	_ptex.clear()
	_pcache.clear()
	_frames.clear()


## The sheets not wanted for a while let go of, as hers are (baked_hero.gd trim).
func trim() -> void:
	var now := Time.get_ticks_msec()
	if _ptex.is_empty() or now - _ptrim <= 1000:
		return
	_ptrim = now
	for q in _ptex.keys():
		if now - int(_pused.get(q, 0)) > _her.PACK_KEEP:
			_ptex.erase(q)
			_pcache.erase(q)
			_frames.erase(q)
	if _ptex.is_empty():
		_s = null


func count(side: int, list: int) -> int:
	return _her.count(side, list)


## Where its point is in picture `i` of list `n`: game pixels from her foot (six_art.gd tip); null: this file does not say.
func point(n: String, side: int, i: int):
	if not _tips.has(n):
		return null
	_open()
	var q: Array = _tips[n]
	var at: int = int(q[0]) + (side * int(q[1]) + clampi(i, 0, int(q[1]) - 1)) * 4
	var x := _s.of[0].decode_s16(at)
	return Vector2.INF if x == -32768 else Vector2(x, _s.of[0].decode_s16(at + 2)) * 0.1


func relit(_key: String, _turn) -> void:
	pass


func frame(side: int, list: int, i: int) -> Dictionary:
	var at: Vector2i = _her._packed[_her._key(side, list, i)]
	_pused[at.x] = Time.get_ticks_msec()
	_her.trim()
	var cache: Dictionary = _pcache.get(at.x, {})
	if cache.has(at.y):
		return cache[at.y]
	if not _ptex.has(at.x):
		_ptex[at.x] = _laid(at.x)
	var f: Array = _frames[at.x][at.y]
	var tex := AtlasTexture.new()
	tex.atlas = _ptex[at.x]
	tex.region = f[0]
	var out := {"tex": tex, "offset": -Vector2(f[1]["ax"], f[1]["ay"]) * 2.0, "scale": 1.0, "part": f[1]}
	cache[at.y] = out
	_pcache[at.x] = cache
	return out


## The sheet of her pack `p` with this scythe in it.
func _laid(p: int) -> Texture2D:
	_open()
	var S0 := _s.of[0]
	var S1 := _s.of[1]
	var o := int(_at[p][0])
	var u := int(_at[p][1])
	var d := int(_at[p][2])
	var many := S0.decode_u16(o)
	var n := S0.decode_u16(o + 6)
	var back := u + 4 * n
	# (the boxes' dots: one picture for each width, one box under another)
	var tall := PackedInt32Array()
	tall.resize(256)
	for k in n:
		if S1.decode_u16(back + k * 2) == 0:
			tall[S1[u + k]] += S1[u + n + k]
	var strips: Array[Image] = []
	strips.resize(256)
	for w in 256:
		if tall[w] > 0:
			strips[w] = Image.create_from_data(w, tall[w], false, Image.FORMAT_L8, _s.of[2].slice(d, d + w * tall[w]))
			d += w * tall[w]
	var hers := dots_of("%s/%s" % [_her._dir, _her._packs[p]["sheet"]])
	var img := Image.create_empty(S0.decode_u16(o + 2), S0.decode_u16(o + 4), false, Image.FORMAT_L8)
	var next := PackedInt32Array()
	next.resize(256)
	var ys := PackedInt32Array()
	ys.resize(n)
	var out: Array = []
	var k := 0
	for f in many:
		var a := o + 8 + f * 26
		var x := S0.decode_u16(a)
		var y := S0.decode_u16(a + 2)
		var w := S0.decode_u16(a + 4)
		var h := S0.decode_u16(a + 6)
		out.append([Rect2(x, y, w, h), {"w": w * 0.5, "h": h * 0.5, "ax": S0.decode_u16(a + 8) * 0.5, "ay": S0.decode_u16(a + 10) * 0.5, "density": 2}])
		img.blit_rect(hers, Rect2i(S0.decode_u16(a + 12), S0.decode_u16(a + 14), S0.decode_u16(a + 16), S0.decode_u16(a + 18)), Vector2i(x + S0.decode_u16(a + 20), y + S0.decode_u16(a + 22)))
		for _b in S0.decode_u16(a + 24):
			var bw := S1[u + k]
			var bh := S1[u + n + k]
			var ago := S1.decode_u16(back + k * 2)
			if ago == 0:
				ys[k] = next[bw]
				next[bw] += bh
			else:
				ys[k] = ys[k - ago]
			img.blit_rect(strips[bw], Rect2i(0, ys[k], bw, bh), Vector2i(x + S1[u + 2 * n + k], y + S1[u + 3 * n + k]))
			k += 1
	_frames[p] = out
	return Ink.told(ImageTexture.create_from_image(img), _ink_list)


## A sheet's dots, a byte each, without showing it: out of the file the import has made of it; were that ever another, from the picture itself.
static func dots_of(png: String) -> Image:
	var img := Image.new()
	var c := ConfigFile.new()
	if c.load(png + ".import") == OK:
		var b := FileAccess.get_file_as_bytes(str(c.get_value("remap", "path", "")))
		# (what a picture kept without loss is made into: GST2, its sizes, how it is packed, how long that is, and the picture)
		if b.size() > 60 and b.slice(0, 4).get_string_from_ascii() == "GST2" and b.decode_u32(36) in [1, 2]:
			var of := b.slice(56, 56 + b.decode_u32(52))
			if b.decode_u32(36) == 2:
				img.load_webp_from_buffer(of)
			else:
				img.load_png_from_buffer(of)
	if img.is_empty():
		img = (load(Ink.path(png)) as Texture2D).get_image()
	if img.is_compressed():
		img.decompress()
	if img.get_format() != Image.FORMAT_L8:
		img.convert(Image.FORMAT_L8)
	return img
