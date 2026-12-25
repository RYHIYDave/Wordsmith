## THE RANGER'S NEW MOVES READ BACK by the game's own godot/scripts/baked_hero.gd: he and each of his seven bows, every picture asked for by its list's name, its side and
## its number, and held against what was painted (<dir>/expect.json of tools/ranger_moves_bake.ts), dot for dot, its anchor too; and in town the roll alone.
##   godot --headless --path godot -s <abs path>/tools/ranger_moves_read.gd -- <dir> [group,group,..]       last line: READ BACK: n pictures, m wrong
extends SceneTree

func _init() -> void:
	var a := OS.get_cmdline_user_args()
	var Hero: GDScript = load("res://scripts/baked_hero.gd")
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/expect.json" % a[0]))
	var n := 0
	var wrong := 0
	for group in (a[1].split(",") if a.size() > 1 else PackedStringArray(all.keys())):
		var names: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/heroes/%s.json" % group))["names"]
		var h = Hero.new("res://assets/heroes", group, "dungeon")
		var town = Hero.new("res://assets/heroes", group, "town")
		var long := {}
		for key in all[group]:
			var k: PackedStringArray = key.split("|")
			var want: Array = all[group][key]
			var li: int = h.named(k[0]) if h.has_method("named") else int(names[k[0]])
			var side := int(k[1])
			long[Vector2i(li, side)] = int(long.get(Vector2i(li, side), 0)) + 1
			for hero in ([h, town] if k[0] == "roll" else [h]):
				n += 1
				var f: Dictionary = hero.frame(side, li, int(k[2]))
				var t: AtlasTexture = f["tex"]
				var c := HashingContext.new()
				c.start(HashingContext.HASH_MD5)
				c.update(_sheet(t.atlas).get_region(Rect2i(t.region)).get_data())
				var got := [c.finish().hex_encode(), int(t.region.size.x), int(t.region.size.y), -f["offset"].x, -f["offset"].y]
				if got[0] != want[0] or got[1] != int(want[1]) or got[2] != int(want[2]) or got[3] != want[3] or got[4] != want[4]:
					wrong += 1
					if wrong < 12:
						print("WRONG %s %s: %s, not %s" % [group, key, got, want])
		for name in names:
			for side in 8:
				var there: int = h.count(side, int(names[name]))
				if there != int(long.get(Vector2i(int(names[name]), side), 0)) or town.count(side, int(names[name])) != (there if name == "roll" else 0):
					wrong += 1
					print("WRONG LENGTH %s %s side %d: %d" % [group, name, side, there])
	print("READ BACK: %d pictures, %d wrong" % [n, wrong])
	quit(0 if wrong == 0 else 1)

var _of := {}
func _sheet(tex: Texture2D) -> Image:
	var id := tex.get_instance_id()
	if not _of.has(id):
		if _of.size() > 12:
			_of.clear()
		var img := tex.get_image()
		if img.is_compressed():
			img.decompress()
		img.convert(Image.FORMAT_RGBA8)
		# (a clear dot is a clear dot, whatever the importer wrote under it)
		var d := img.get_data().to_int32_array()
		for i in d.size():
			if (d[i] >> 24) & 255 == 0:
				d[i] = 0
		_of[id] = Image.create_from_data(img.get_width(), img.get_height(), false, Image.FORMAT_RGBA8, d.to_byte_array())
	return _of[id]
