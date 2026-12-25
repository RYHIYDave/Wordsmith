## THE WARRIOR'S BAKED MOVES READ BACK by the game's own baked_hero.gd (through assets/heroes/warrior_moves_look.gd): every picture of every list, side and place written out as the game holds it, for
## tools/warrior_moves_big_read.py to hold against what was painted.
##   godot --headless --path godot -s <abs>/tools/warrior_moves_big_read.gd -- <out dir> <group> [...]
extends SceneTree


func _init() -> void:
	var a := OS.get_cmdline_user_args()
	var B = load("res://assets/heroes/warrior_moves_look.gd")
	for g in a.slice(1):
		var bin := FileAccess.open("%s/%s.bin" % [a[0], g], FileAccess.WRITE)
		var said := FileAccess.open("%s/%s.idx" % [a[0], g], FileAccess.WRITE)
		for place in ["dungeon", "town"]:
			var h = B.new("res://assets/heroes", g, place, "warrior")
			var held := {}
			for side in h.sides():
				for list in h._lists[side].size():
					for i in h.count(side, list):
						var f: Dictionary = h.frame(side, list, i)
						var tex: AtlasTexture = f["tex"]
						if not held.has(tex.atlas):
							var im: Image = tex.atlas.get_image()
							if im.is_compressed():
								im.decompress()
							im.convert(Image.FORMAT_L8)
							held[tex.atlas] = im
						var r := Rect2i(tex.region)
						bin.store_buffer((held[tex.atlas] as Image).get_region(r).get_data())
						said.store_line("%s %d %d %d %d %d %s %s" % [place, side, list, i, r.size.x, r.size.y, -f["offset"].x / 2.0, -f["offset"].y / 2.0])
	quit()
