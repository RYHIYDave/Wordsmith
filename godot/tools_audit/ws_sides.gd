## Art-monsters audit: the Warped Wordsmith's figure as the game reads it (baked_figure.gd): for each of his eight sides, the
## picture index its "idle" and "charge" lists give for every frame, and how many of them are index 0 (the front's first stand).
extends SceneTree

func _init() -> void:
	var BF = load("res://scripts/baked_figure.gd")
	var info: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/monsters/lists.json"))
	for fig in ["wsboss", "queen"]:
		var b = BF.new("res://assets/monsters", fig, info)
		for list in ["idle", "charge", "death", "reel"]:
			if not b._names.has(list):
				continue
			var row := []
			for s in b._lists.size():
				var a: PackedInt32Array = b._lists[s][b._names[list]]
				var zeros := 0
				for v in a:
					if v == 0:
						zeros += 1
				row.append("side %d: %d of %d are picture 0" % [s, zeros, a.size()])
			print("%s %s (list %d): %s" % [fig, list, b._names[list], "; ".join(row)])
	quit()
