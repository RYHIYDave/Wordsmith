## THE FLOOD SPIRIT'S BLOWS IN POINTS, for tools/force_card.mjs (docs/art/ATTACK_STANDARD.md 4.4), read from its own joints:
##   godot --headless --path godot --script res://scripts/flood_force.gd   (writes docs/art/attacks/flood_spirit/<move>/force.json)
extends SceneTree

const Spirit := preload("res://scripts/flood_spirit.gd")
## facing you, turned to the right of the screen
const YAW := PI / 4.0
const HERO := 58.0


func _shown(p: Vector3) -> Vector2:
	return Vector2(p.x * Spirit.TILE, p.z * Spirit.DOWN - p.y * Spirit.UP)


func _hand(b: Dictionary, s: String) -> Vector3:
	var A: Dictionary = b[s]
	return A["hand"] + A["way"] * 0.7


func _init() -> void:
	var st: Dictionary = Spirit.skeleton(Spirit._pose("stand"), YAW, 0.0)
	var tall: float = ((st["head"] as Vector3).y + 0.75) * Spirit.UP
	for e in [["slam", "buried", 13.0], ["sweep", "through", 11.6]]:
		var act: Dictionary = Spirit.ACTS[e[0]]
		var n := roundi(act["long"] * 30.0)
		var hit := roundi(act["hit"] * 30.0)
		var w := []
		var c := []
		var target := Vector2.ZERO
		for f in n + 1:
			var b: Dictionary = Spirit.skeleton(Spirit.pose_at(e[0], f / 30.0), YAW, f / 30.0)
			var h := _hand(b, "a")
			var q := _shown(h)
			var k := _shown(b["chest"])
			w.append([snappedf(q.x, 0.1), snappedf(q.y, 0.1)])
			c.append([snappedf(k.x, 0.1), snappedf(k.y, 0.1)])
			if f == hit:
				# (a hero dead ahead, as far out as the hand comes down)
				var way := Vector3(sin(YAW), 0, cos(YAW))
				var at := way * h.dot(way)
				at.y = clampf(h.y, 0.0, HERO / Spirit.UP)
				target = _shown(at)
				print("%s: the hand at %s at the hit, %.2f off the line ahead" % [e[0], h, (h - way * h.dot(way) - Vector3(0, h.y, 0)).length()])
		var o := {"move": "The flood spirit, " + e[0], "class": "BOSS", "made": "new", "view": "facing you, turned right", "points": "from the sculpt: godot/scripts/flood_force.gd",
			"H": snappedf(tall, 0.1), "struckH": HERO, "gameHitFrame": hit, "beats": {"start": 0, "contact": hit, "end": n}, "endsOn": e[1], "weapon": w, "chest": c, "target": [snappedf(target.x, 0.1), snappedf(target.y, 0.1)],
			"fx": {"smear": 420, "burst": snappedf(e[2] * Spirit.TILE, 1.0), "hold": 0.1, "kick": 5, "thrown": 54, "flash": true},
			"notes": {"weapon": "the middle of the root hand", "smear": "the sheet its arm lets go of, by eye on the frames", "burst": "the ring's widest (flood_spirit.gd _land, `wide`, both sides), picture px", "hold, kick, thrown": "flood_spirit.gd _land: hold_for(0.1), kick(5.0), knock 2.4 tiles"}}
		var dir: String = ProjectSettings.globalize_path("res://").path_join("../docs/art/attacks/flood_spirit/" + e[0])
		DirAccess.make_dir_recursive_absolute(dir)
		var f := FileAccess.open(dir + "/force.json", FileAccess.WRITE)
		f.store_string(JSON.stringify(o))
	quit()
