## THE RANGER'S NEW MOVES READ BACK by the game's own godot/scripts/baked_hero.gd: every picture of every group asked for by name, side and number, and held
## against what was painted (tools/ranger_moves_bake.ts expect), dot for dot, its anchor too.
##   godot --headless --path godot -s <abs path>/tools/ranger_moves_read.gd -- <dir with <group>.expect.json> <group,group,..>       last line: READ BACK: n pictures, m wrong
extends SceneTree

func _init() -> void:
	var a := OS.get_cmdline_user_args()
	var Hero: GDScript = load("res://scripts/baked_hero.gd")
	var n := 0
	var wrong := 0
	for group in a[1].split(","):
		var want: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.expect.json" % [a[0], group]))
		for place in want:
			var h = Hero.new("res://assets/heroes", group, place)
			for list in want[place]:
				var li: int = h.named(list) if h.has_method("named") else int(want[place][list]["at"])
				if li != int(want[place][list]["at"]):
					wrong += 1
					print("WRONG NAME %s %s %s" % [group, place, list])
					continue
				for side in 8:
					var pics: Array = want[place][list]["pics"][side]
					if h.count(side, li) != pics.size():
						wrong += 1
						print("WRONG LENGTH %s %s %s side %d: %d, not %d" % [group, place, list, side, h.count(side, li), pics.size()])
						continue
					for i in pics.size():
						n += 1
						var f: Dictionary = h.frame(side, li, i)
						var t: AtlasTexture = f["tex"]
						var img: Image = _sheet(t.atlas).get_region(Rect2i(t.region))
						var d := img.get_data()
						var c := HashingContext.new()
						c.start(HashingContext.HASH_MD5)
						c.update(d)
						var got := [c.finish().hex_encode(), int(t.region.size.x), int(t.region.size.y), -f["offset"].x, -f["offset"].y]
						if got[0] != pics[i][0] or got[1] != int(pics[i][1]) or got[2] != int(pics[i][2]) or absf(got[3] - pics[i][3]) > 0.21 or absf(got[4] - pics[i][4]) > 0.21:
							wrong += 1
							if wrong < 12:
								print("WRONG %s %s %s side %d picture %d: %s, not %s" % [group, place, list, side, i, got, pics[i]])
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
