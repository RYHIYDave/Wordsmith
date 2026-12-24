## THE MAGE'S NEW MOVES READ BACK by the game's own reader (baked_hero.gd): every picture of every list, by its name, dot for dot as tools/mage_moves_bake.ts laid it.
##   godot --headless --path godot -s <abs>/tools/mage_moves_read.gd -- <reader: baked_hero.gd> <dir with <group>.want.json> <group> ...
extends SceneTree

func _init() -> void:
	var a := OS.get_cmdline_user_args()
	var Reader = load(a[0])
	for g in a.slice(2):
		var arts := {"dungeon": Reader.new("res://assets/heroes", g + "_moves", "dungeon"), "town": Reader.new("res://assets/heroes", g + "_moves", "town")}
		var wrong := 0
		var n := 0
		var known := {}
		var first := ""
		var images := {}
		var asked := {}
		for w in JSON.parse_string(FileAccess.get_file_as_string("%s/%s.want.json" % [a[1], g])):
			var art = arts[w[0]]
			var list: int = art.named(w[2])
			n += 1
			if list < 0 or int(w[3]) >= art.count(int(w[1]), list):
				wrong += 1
				continue
			var k := "%s:%d:%d" % [w[0], int(w[1]), list]
			asked[k] = maxi(int(asked.get(k, 0)), int(w[3]) + 1)
			var f: Dictionary = art.frame(int(w[1]), list, int(w[3]))
			var tex: AtlasTexture = f["tex"]
			var r := tex.region
			var key := "%s|%s" % [tex.atlas.get_instance_id(), r]
			if not known.has(key):
				if not images.has(tex.atlas):
					if images.size() > 3:
						images.clear()
					var im := tex.atlas.get_image()
					im.convert(Image.FORMAT_RGBA8)
					images[tex.atlas] = im
				var d: PackedByteArray = (images[tex.atlas] as Image).get_region(Rect2i(r)).get_data()
				for i in range(0, d.size(), 4):
					if d[i + 3] == 0:
						d.encode_u32(i, 0)
				var h := HashingContext.new()
				h.start(HashingContext.HASH_MD5)
				h.update(d)
				known[key] = h.finish().hex_encode()
			var p: Dictionary = f["part"]
			if known[key] != w[8] or r.size != Vector2(w[4], w[5]) or f["offset"] != -Vector2(w[6], w[7]) * 2.0 or float(f["scale"]) != 1.0:
				wrong += 1
				if first == "":
					first = " first: %s" % [w]
		for k in asked:
			var q: PackedStringArray = k.split(":")
			if asked[k] != arts[q[0]].count(int(q[1]), int(q[2])):
				wrong += 1
		print("READ BACK %s_moves: %d pictures, %d wrong%s" % [g, n, wrong, first])
	quit()
