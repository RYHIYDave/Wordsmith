## THE TOWN'S STAIRS BLOCKED: how they look. His words, from the queue's drop box, 29 Nov 2026, 09:27: “id like the stairs to be
## blocked in the town after you go down to floor 1.  when you start the game after youve gone down to floor 1 and the stairs have
## crumbled, you start not back in town, but at the start of floor 1 as you would right after going down the stairs.  i dont want
## new players going down the stairs after coming back to town in say floor 2 and ending up back on floor 1.  that will teach them
## to use the waypoint system.”
##
## THE ART LANE'S PART, AND ONLY THE LOOK: the stairwell in the castle hall's floor filled with the same fall that closed floor 1's
## arch (cave_in.gd): great blocks of the stairwell's cut stone, treads snapped off the flight, broken masonry and rough stones,
## dark gaps, a little moss, its pale dust; within the kerb, heaped a little over it; no glow, no film, no sound (he is below when
## they fall). Painted by tools/godot_town_stairs_blocked.py into assets/town/stairs_blocked.png and .json: one flat picture in
## place of the look's "stairs down" (its kerb and the floor's own pixel for pixel the look's), and what rises over the kerb as
## pictures of their own, each standing in the depth's order at the point of the floor it stands on, so that he is drawn before
## or behind them rightly. The town's night and its day are laid over it by the game as over everything in the hall (look.gd).
##
## OFF: `blocked` is false, and nothing of this shows; the town's stairs are as they are. WHEN they are blocked, what happens on
## their top step, and the save are the Build lane's: it sets `blocked` as the town is laid (main.gd `_build`, before the look is
## made, as night.gd's `morning` is set), and shuts the top step's two tiles (the json's `top_step`: the stone lies on them).
## Pictured: check_town_stairs.gd, `--only=townstairs --place=town`.
extends RefCounted

const DIR := "res://assets/town/"
const HH := 16.0  # look.gd HH: a depth of d sorts at y = d * 16

## Whether the town's stairs are shown blocked, as the town is next laid. Off in the game: PICTURES FIRST.
static var blocked := false


## The town's look `look` (look.gd, in its _ready, its data read and nothing yet laid) with the stairs blocked: its own item "the
## stairs down" taken out, the flat picture laid in its place (over the floor, under everything else that is flat), and the
## pieces that stand stood among the figures. Returns how many pictures it laid (0: the look has no such stairs).
static func lay(look) -> int:
	if not FileAccess.file_exists(DIR + "stairs_blocked.json"):
		return 0
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "stairs_blocked.json"))
	var at = null
	var kept: Array = []
	for it in look.data["items"]:
		if at == null and str(it.get("what", "")) == "the stairs down" and (it.get("frames", []) as Array) == [str(J["in_place_of"])]:
			at = Vector2(float(it["x"]), float(it["y"])) * 2.0
			continue
		kept.append(it)
	if at == null:
		return 0
	look.data["items"] = kept
	var sheet: Texture2D = load(DIR + "stairs_blocked.png")
	var F: Dictionary = J["flat"]
	var flat := _pic(sheet, F["rect"], F["anchor"])
	flat.position = at
	flat.name = "stairs_blocked"
	# (added before anything else of the look's flat layer: the look puts its still pictures under it, the sun on the floor over it)
	look.flat_layer.add_child(flat)
	var n := 1
	for S in J["stands"]:
		var s := _pic(sheet, S["rect"], S["anchor"])
		# (its place on the screen its depth: its foot on the floor, `d` tiles of depth past the stairs' corner)
		s.position = at + Vector2(float(S["x"]), float(S["y"]))
		look._stand(s)
		n += 1
	return n


static func _pic(sheet: Texture2D, rect: Array, anchor: Array) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = sheet
	s.region_enabled = true
	s.region_rect = Rect2(rect[0], rect[1], rect[2], rect[3])
	s.centered = false
	s.offset = -Vector2(float(anchor[0]), float(anchor[1]))
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	return s
