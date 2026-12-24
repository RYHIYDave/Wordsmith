## THE DEMON'S NEW MOVES READ BACK by the game's own baked_hero.gd: every picture of every list, side and place, as the game hands it out, written down for tools/demon_moves_readback.py to compare.
##   godot --headless --path godot --script ../tools/demon_moves_readback.gd -- <out dir>
extends SceneTree
const Art := preload("res://scripts/baked_hero.gd")
func _init() -> void:
	var out: String = OS.get_cmdline_user_args()[0]
	for g in ["demon_moves", "demon_moves_big", "demon_moves_walk", "demon_moves_warlock", "demon_moves_things", "demon_moves_warlock-ledgerofdebts", "demon_moves_warlock-restlesstome", "demon_moves_warlock-burningverse", "demon_moves_warlock-hornbook", "demon_moves_warlock-pennydreadful", "demon_moves_warlock-bloodstainedprimer"]:
		var j: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/heroes/%s.json" % g))
		var said := []
		var f := FileAccess.open("%s/%s.bin" % [out, g], FileAccess.WRITE)
		for k in j["keys"]:
			var art = Art.new("res://assets/heroes", g, k["place"])
			var sheets := {}
			for s in art.sides():
				for name in j["names"]:
					for i in art.count(s, int(j["names"][name])):
						var fr: Dictionary = art.frame(s, int(j["names"][name]), i)
						if k["place"] == "demon":
							continue
						var t: AtlasTexture = fr["tex"]
						if not sheets.has(t.atlas):
							sheets.clear()
							sheets[t.atlas] = t.atlas.get_image()
						var im: Image = sheets[t.atlas].get_region(Rect2i(t.region))
						said.append([k["place"], s, name, i, im.get_width(), im.get_height(), -fr["offset"].x, -fr["offset"].y, fr["scale"], im.get_format(), f.get_position()])
						f.store_buffer(im.get_data())
		FileAccess.open("%s/%s.json" % [out, g], FileAccess.WRITE).store_string(JSON.stringify(said))
		print(g, " ", said.size(), " pictures handed out")
	quit()
