## THE BRAWLER'S NEW PICTURES READ BACK BY THE GAME'S OWN baked_hero.gd: every picture of every list from every side, in a dungeon and in town, against what was painted.
##   godot --headless --path godot --script <absolute path of this> -- <proof.json of tools/brawler_moves_bake.py>
extends SceneTree

func _init() -> void:
	var proof: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(OS.get_cmdline_user_args()[0]))
	var Baked = load("res://scripts/baked_hero.gd")
	var arts := {}
	var images := {}
	var n := 0
	var wrong := 0
	var formats := {}
	for key in proof:
		var k: PackedStringArray = str(key).split("|")
		for place in ["dungeon", "town"]:
			var id: String = k[0] + place
			if not arts.has(id):
				arts[id] = Baked.new("res://assets/heroes", k[0], place, "brawler")
			var f: Dictionary = arts[id].frame(int(k[1]), int(k[2]), int(k[3]))
			var t: AtlasTexture = f["tex"]
			var p: String = t.atlas.resource_path
			if not images.has(p):
				images[p] = t.atlas.get_image()
				formats[images[p].get_format()] = int(formats.get(images[p].get_format(), 0)) + 1
			var c: Image = (images[p] as Image).get_region(Rect2i(t.region))
			var h := HashingContext.new()
			h.start(HashingContext.HASH_MD5)
			h.update(c.get_data())
			var want: Array = proof[key]
			n += 1
			if h.finish().hex_encode() != str(want[0]) or (f["offset"] as Vector2) != Vector2(want[3], want[4]) or f["scale"] != 1.0:
				wrong += 1
				if wrong < 6:
					print("WRONG ", key, " ", f["offset"], " ", want)
	print("BRAWLER MOVES READ BACK by baked_hero.gd: %d pictures asked for, %d wrong; %d sheets, formats %s (0 is one byte a dot)" % [n, wrong, images.size(), str(formats)])
	quit()
