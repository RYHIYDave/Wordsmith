## THE TINKERER'S NEW MOVES READ BACK by the game's own baked_hero.gd: every picture of every list, side and wrench, dot for dot what was painted.
##   godot --headless --path godot -s <this file, absolute> -- <expect.json> [group ...]       (expect.json: tools/tinkerer_moves_pack.py)
extends SceneTree

const DIR := "res://assets/heroes"


func _init() -> void:
	var args := OS.get_cmdline_user_args()
	var want: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(args[0]))
	var Baked = load("res://scripts/baked_hero.gd")
	var only: Array = Array(args).slice(1)
	var wrong := 0
	var seen := 0
	var images := {}
	var arts := {}
	for key in want:
		var k: PackedStringArray = key.split("|")
		if not only.is_empty() and not only.has(k[0]):
			continue
		if not arts.has(k[0]):
			arts[k[0]] = Baked.new(DIR, k[0], "dungeon")
		var f: Dictionary = arts[k[0]].frame(int(k[1]), int(k[2]), int(k[3]))
		var tex: AtlasTexture = f["tex"]
		var id := tex.atlas.resource_path
		if not images.has(id):
			var whole := tex.atlas.get_image()
			whole.decompress()
			whole.convert(Image.FORMAT_RGBA8)
			images[id] = whole
		var d: PackedByteArray = (images[id] as Image).get_region(Rect2i(tex.region)).get_data()
		# (what is seen through has no colour of its own)
		for i in range(3, d.size(), 4):
			if d[i] == 0:
				d[i - 1] = 0
				d[i - 2] = 0
				d[i - 3] = 0
		var h := HashingContext.new()
		h.start(HashingContext.HASH_MD5)
		h.update(d)
		seen += 1
		if h.finish().hex_encode() != want[key]:
			wrong += 1
			if wrong < 6:
				print("TINKMOVES WRONG: ", key, " ", tex.region, " ", id)
	for g in arts:
		var town = Baked.new(DIR, g, "town")
		var roll: int = int((JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [DIR, g])) as Dictionary)["names"]["roll"])
		for s in 8:
			if town.count(s, roll) != 13 or town.count(s, 0) != 0 or town.frame(s, roll, 12)["tex"] == null:
				wrong += 1
				print("TINKMOVES WRONG: ", g, " in town, side ", s)
	print("TINKMOVES read back: %d pictures of %d groups, %d wrong" % [seen, arts.size(), wrong])
	quit(1 if wrong > 0 else 0)
