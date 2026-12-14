## A FLOOR LAID NEW ON EACH VISIT: ITS LAYINGS' FILES PACKED SMALL (docs/design/floor_each_visit.md part 10; tools/new_floor_pack.py).
## A floor's other layings (floor1v4_n1, ...) are packed as they are made, the floor to look and play exactly the same:
##   - their data (layout.json, monsters.json, the look's .json, ...) zipped beside where it was: <file>.json.gz (gzip), read here
##     unzipped;
##   - their pictures stored as lossless WebP beside where they were (<file>.webp: every pixel the same, so the texture the game
##     imports of it is the same);
##   - a file the same as one another laying of the floor (today's first) already keeps, byte for byte or pixel for pixel, not kept
##     again: the laying's entry in assets/newfloor/layouts.json says under `same` whose it reads instead ({"*/ground.json":
##     "floor1v4"}: floor1v4_n2/ground.json is read from floor1v4/ground.json).
## Every reader of a file a laying may have asks here (text, has, pic) as it would have asked the file itself; any other file, and
## a laying's file kept as it was, is read just as before.
extends RefCounted

const LIST := "res://assets/newfloor/layouts.json"

## (each laying's `same`, by its name; read once)
static var _same = null


## The text of data file `path`: as it is, or zipped beside it (".gz"), or the file it is the same as. "" where there is none (as
## FileAccess.get_file_as_string).
static func text(path: String) -> String:
	var p := find(path)
	if p == "":
		return ""
	if p.ends_with(".gz"):
		var b := FileAccess.get_file_as_bytes(p)
		if b.size() < 18:
			return ""
		# (gzip's last four bytes: the size unzipped)
		var _lt := Time.get_ticks_usec()
		var _out := b.decompress(b.decode_u32(b.size() - 4), FileAccess.COMPRESSION_GZIP).get_string_from_utf8()
		var LTP = load("res://scripts/lt_probe.gd")
		LTP.gz_us += Time.get_ticks_usec() - _lt
		LTP.gz_bytes += b.size()
		LTP.gz_n += 1
		return _out
	return FileAccess.get_file_as_string(p)


## Whether file `path` is there, as it is or packed (as FileAccess.file_exists).
static func has(path: String) -> bool:
	if FileAccess.file_exists(path):
		return true
	if path.get_extension() == "png":
		return pic_path(path) != ""
	return find(path) != ""


## The file data file `path` is read from: itself, zipped, or the file it is the same as; "" where none.
static func find(path: String) -> String:
	for p in [path, same(path)]:
		if p == "":
			continue
		if FileAccess.file_exists(p):
			return p
		if FileAccess.file_exists(p + ".gz"):
			return p + ".gz"
	return ""


## The picture `path` (".png"): as it is, as lossless WebP beside it, or the picture it is the same as; null where none.
static func pic(path: String) -> Texture2D:
	var p := pic_path(path)
	var _lt := Time.get_ticks_usec()
	var _t: Texture2D = load(p) if p != "" else null
	var LTP = load("res://scripts/lt_probe.gd")
	LTP.pic_us += Time.get_ticks_usec() - _lt
	LTP.pic_n += 1
	return _t


## The picture file `path` is loaded from (for a load on another thread): itself, its WebP, or the one it is the same as; "" where
## none.
static func pic_path(path: String) -> String:
	if ResourceLoader.exists(path):
		return path
	for p in [path, same(path)]:
		if p == "":
			continue
		if ResourceLoader.exists(p):
			return p
		if p.get_extension() == "png" and ResourceLoader.exists(p.get_basename() + ".webp"):
			return p.get_basename() + ".webp"
	return ""


## The file another laying keeps that a laying's file `path` is the same as (the laying's `same` in the list): "" where it is not
## one. "res://assets/looks/floor2v3_n1_gate.png" -> "res://assets/looks/floor2v3_gate.png" where floor2v3_n1's `same` has
## "looks/*_gate.png": "floor2v3".
static func same(path: String) -> String:
	if not path.begins_with("res://assets/"):
		return ""
	var rel := path.substr(13)
	var i := rel.find("_n")
	while i > 0:
		var j := i + 2
		while j < rel.length() and rel.unicode_at(j) >= 48 and rel.unicode_at(j) <= 57:
			j += 1
		if j > i + 2:
			var cut := rel.rfind("/", i)
			var name := rel.substr(cut + 1, j - cut - 1)
			var key := rel.substr(0, cut + 1) + "*" + rel.substr(j)
			var of: Dictionary = _all().get(name, {})
			if of.has(key):
				return "res://assets/" + rel.substr(0, cut + 1) + str(of[key]) + rel.substr(j)
		i = rel.find("_n", i + 2)
	return ""


static func _all() -> Dictionary:
	if _same == null:
		_same = {}
		var d = JSON.parse_string(FileAccess.get_file_as_string(LIST)) if FileAccess.file_exists(LIST) else null
		if d is Dictionary:
			for k in d:
				for e in (d[k] as Dictionary).get("layings", []):
					if e is Dictionary and e.has("same"):
						_same[str(e["name"])] = e["same"]
	return _same
