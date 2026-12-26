## A PLACE'S LOOK AS THE GAME DRAWS IT, recorded from the game's own renderer and painters by tools/godot_looks.ts
## (assets/looks/<place>.json, <place>.png, <place>_pics.json): floor 1 as THE KING'S TOMB, the town as THE CASTLE'S HALL
## (the first five floors' new looks, game/floor_looks.ts, on as the game starts).
## Every item is a picture (or a run of them) with its anchor put on a screen point (game px, from world (0, 0):
## ((x - y) * 16, (x + y) * 8)), on one of these layers, in the renderer's order:
##   back       drawn before the floor (the hall's roof)
##   floor      the floor's tiles, their shades and edges, in the floor loop's order
##   flat, flat_add   what lies on the floor (stairs, the gate's beyond; daylight pools and sun, added)
##   stand, stand_add what stands among the figures, sorted by its depth `d` (walls, pieces, props, strips; shafts of
##                    daylight and sun in the air, added)
## A run of pictures plays at its fps from t0, or by each picture's own seconds (`secs`: the owl).
## THE DOORS (`doors`, one for each of the level's doors and gates, in its order): what moves of each as it opens, step by
## step from shut to open (a door's leaf, a gate's portcullis), each step [picture, x, y, depth] for each of its pictures;
## the items of a door's moving part (`door`: which) are left to it, and shown by `show_door` as doors.gd opens it.
## THE DARK (render.ts light): the place under its veil (how much, what colour); a HOLE cut in it for each of its lights
## (an ellipse 2r across and 1.24r high: render's `spot`), for each light a burning picture carries (`pic_lights`: a
## brazier, a torch), and round the hero (his pool, 165 or 170); then each GLOW added over it. Drawn here as one picture
## of the dark over the whole place, a quarter of a game pixel to its pixel, its holes cut once; the hero's carried with him.
## FLOOR 2, THE PRISON'S GROUNDS AT NIGHT (`zones`): the dark and the vignette go by where the hero is (under the open sky the
## yard's, indoors in the gaoler's room the Crypt's); in a courtyard the night sky and the tower are behind what lies past its
## two far walls, and the dark over those walls is taken down by the sky's own light (render/grounds.ts skyOver, drawSky,
## skyLift); in the Headsman's yard its own sky, and what lies beyond its walls (the items marked `yh`) is not drawn
## (render/yard.ts). The yard's scaffold and gallows (`see`) are seen through while he is behind them.
## THE WAYPOINT (`waypoint`): its dais asleep, or awake with the motes rising over it (wake_waypoint).
##
## TWO WAYS A LOOK IS WRITTEN DOWN. The first two places (tools/godot_looks.ts, by a copy of the renderer's rules) are as
## above. Every other place is RECORDED FROM THE GAME ITSELF as it draws it (tools/godot_record.mjs: "format": 2, its head
## says what is in it): the ground's pictures in the renderer's own order (still ones drawn in one go, runs of pictures each
## a sprite), what stands (walls marked that fade between the eye and the hero), the holes in the dark and the glows over
## it. Laid out by `_ready2` and `_lighting2`, below.
extends Node2D

const Ink := preload("res://scripts/ink.gd")

const DIR := "res://assets/looks/"
const Glow := preload("res://scripts/figure_glow.gd")
## (NIGHT IN THE TOWN AND ON FLOOR 1: night.gd, its switch; its dark and moonlight laid over the look as it is laid out)
const Night := preload("res://scripts/night.gd")
const HideClip := preload("res://scripts/hide_clip.gd")
## (a floor's other layings' files packed small: packed.gd)
const Packed := preload("res://scripts/packed.gd")
const HH := 16.0  # picture pixels in half a tile's height: a depth of d sorts at y = d * 16
const DARK_GRAIN := 4.0  # game pixels to a pixel of the dark's picture
## FLOOR 2 UNDER ONE NIGHT SKY (his words, 27 Nov 2026: “The art is good. Look at all the black empty space. I don't like that”;
## “I really like just the night sky. Drawing the whole thing I think will fix it.”): the prison's grounds drawn whole from the
## first (main.gd reveals the look; the small map still fills as he goes), its night sky behind everything, held to the screen
## and sliding slowly as he goes (`_NightSky`: assets/looks/floor2_nightsky.png, tools/godot_f2_night.py); the dark laid only
## where the place's own pictures stand (floor2_cover.png), so that the sky is seen wherever nothing is; nothing hidden in the
## yard, and the courtyards' own skies no longer shown one at a time. OFF until his yes to its pictures (`--f2sky=1` for them).
## (ON at his word, 29 Nov 2026, shown the pictures off and on: “Yes, all four, new build (Recommended)”)
const F2_SKY := true
var f2_sky := F2_SKY
## FLOOR 2'S MAIN BUILDING (his idea, 27 Nov 2026: “the little room you come out of where the waypoint is at, thats the prison.
## so maybe when you walk out of that room you should see a huge wall behind you as the wall of the prisons main building”):
## the warden's quarters round the waypoint stand stories higher than the walls round them, in their own stone, their roofs and
## caps risen with them; whole from outside, and clear once he steps inside (the art rulebook, Places 9). tools/f2_keep.py:
## floor2_keep.png, .json. OFF until his yes to its pictures (`--f2keep=1` for them).
## (ON at his word, 29 Nov 2026, shown the pictures off and on: “Yes, all four, new build (Recommended)”)
const F2_KEEP := true
var f2_keep := F2_KEEP
## WALL TOPS (the queue's item, his words of 28 Nov 2026 to the main chat: “I don't think I agree that it being black is an okay
## fix.  I'd like an actual wall there”): the top of every wall tile that the look leaves empty (a wall more than a tile thick:
## the cell blocks between the courtyards, the outer wall's thick runs) painted as its wall's top, slate or wall-walk, at its
## height, standing and fading among the walls as they do (tools/wall_tops.py: <place>_tops.png, .json). OFF until his yes to
## its pictures (`--walltops=1` for them).
## (ON at his word, 29 Nov 2026, shown the pictures off and on: “Yes, all four, new build (Recommended)”)
const WALL_TOPS := true
var wall_tops := WALL_TOPS
## THE WALLS MENDED (his words, 28 Nov 2026, of the gaps at the rooms' diagonal corners on floors 1, 3, 4 and 5: “Fix them in a
## way that keeps the wall flowing correcting.  There are already issues with the straight east-west walls where the square
## blocks are not cut to make triangles so the wall is flat.  Make it look correct.”): the near slanting walls drawn flat, as the
## far ones, and the missing step faces of the walls that run diagonally down the screen laid in, in each floor's own pictures
## (tools/wall_mend.py: <place>_mend.json). OFF until his yes to its pictures (`--mend=1` for them).
## (ON at his word, 29 Nov 2026, shown the pictures off and on: “Yes, all four, new build (Recommended)”)
const MEND := true
var mend := MEND
var _keep := {}
var _keep_nodes: Array = []
var _keep_a := -1.0
var _keep_patch: Sprite2D = null
var _keep_glows: Array = []   # [sprite, its own alpha]: the glows of the lights inside it
var _keep_hidden: Array = []  # (WALL_TOPS) the wall tops inside it: under its roof, seen only while it is clear

var place := ""
## (A PLACE MADE SOLID stands in for this look: solid_place.gd, main.gd. Then the look lays nothing and loads nothing of its own, and passes on
## what it is told; null on every other floor)
var anew = null
## (THE CULT'S GATES AT THE MAP'S EDGE, act1/altar_rooms.gd: a hall of the Wilds laid past another floor's edge, this many tiles from
## where its look was recorded; and that floor's width, its walls' tiles counted on its grid)
var shift := Vector2i.ZERO
var shift_w := 0
var back_layer: Node2D
var floor_layer: Node2D
var flat_layer: Node2D
var stands  # stands.gd (y-sorted; it fades the walls round the hero)
var data: Dictionary = {}
## Lights and pools of light left out, by where they are (game pixels, within 3 of these): main.gd, floor 1's stairwell's daylight
## once its stairs have caved in (cave_in.gd)
var lights_out: Array = []

var _sheet: Texture2D
## (a recorded look: its sheets, and which each picture is on)
var _sheets: Array[Texture2D] = []
var _format := 1
## (a recorded look's things, by their places in its lists: the ground's (the drawer or the sprite each is in, and where in
## the drawer), what stands; and its states as they are shown now)
var _g_node: Array = []
var _g_at := PackedInt32Array()
var _s_node: Array = []
var _shown := {}
var _hidden := {}
## (what is seen when: the look's things by the tile each waits on, tools/godot_record.mjs `fog`; its glows, as they are in
## the look's list)
var _fog_g := {}
var _fog_s := {}
var _fog_glow := {}
var _glow_nodes: Array = []
## (each of the look's glows, by its place in the list, as its node, or null where it has no picture; the dark's own picture
## and what it was made by, kept so that a hole in it can be taken out and put back: a furnace gone out)
var _glow_at: Array = []
var _dark_img: Image
var _dark_lo := Vector2.ZERO
var _dark_a := 0.0
var _dark_dirty := Rect2i()
var _fogged := false
## (the states playing by the clock: play_variant)
var _plays: Array = []
## (what he has seen of the floor, sight.gd: main.gd sets it; none, everything is seen)
var sight = null
## (a look of the first kind, what is seen when: each of its things by the tile it stands on, read off its place on the
## screen: tile -> [[0, its sprite] or [1, its drawer, which of its pictures]])
var _fog1 := {}
var _pics := {}
var _anim: Array = []  # {node, frames, fps, t0, secs, dy}
var _t := 0.0
var _add: CanvasItemMaterial
var _dark: Sprite2D
## (NIGHT: the moon's blue multiplied over the place, the hero's own light round him kept: _night_grade)
var _grade: Sprite2D = null
## THE HEADSMAN'S YARD'S OWN GATE AS IT FALLS (art/yard_gate.ts, YARD_GATE; render.ts standDoors; its pictures and beat from
## tools/godot_yard_gate.ts, assets/looks/floor2_gate.*): which of the doors it is, its frames, its sprites, its lights
var _yg := {}
## (a look of the first kind: what stands, with its item, to be cut off behind raised ground: clip_behind)
var _stand1: Array = []
var _hero: Node2D
## (the moves' lights in the dark this frame: where, picture pixels; how wide and how strong: spot)
const SPOTS_MOST := 96
var _spots_at := PackedVector2Array()
var _spots_rs := PackedVector2Array()
var _spots_were := 0
var _doors: Array = []  # for each door: {steps, sprites, shown}
var _props := {}  # a chest's, barrel's or urn's place in the level's props -> {node, open, broken}
var _under := {}  # a place the stairwell may open -> the sprites of what lies there (gone down it as it opens)
# (floor 2's zones: what is not drawn from in the Headsman's yard; the skies; the big pieces seen through; where he is now)
var _yh_nodes: Array = []
var _skies: Array = []  # a Node2D for each of zones.skies, then the yard's
var _see := {}  # a big piece's name -> its strips [{node, d, rect}]
var _zone := {"yard": false, "indoors": false, "sky": -1}
var _zone_set := false
## The vignette where the hero is (main.gd lays it over the screen).
var vignette_now := -1.0
var _way_node: Sprite2D
var _motes: Sprite2D
var _way_awake := false
var _warp_node: Sprite2D
var _warp_t := -1.0
## (SEEN THROUGH: the tall things of a recorded look, each a sprite or one picture of a group, by the cells of the screen they
## cover; each picture's solid pixels; those seen through now; and who may be behind one: the hero and the monsters (main.gd))
const SEE_CELL := 128.0
const SEE_TALL := 88.0  # picture pixels: act1_pieces.ts SEE_TALL, 44 game pixels
## (render.ts veil: a thing at least this wide and high, picture pixels, is seen through on floors 1 to 5 and in the castle hall)
const VEIL_W := 120.0
const VEIL_H := 140.0
const SEEN_THROUGH := 0.38
var _see_cells := {}
var _tall: Array = []
var _see_masks := {}
var _seen_now := {}
var foes = null
## (THE OPEN GROUND'S BLOCKS, floors 6 and down: tools/godot_record.mjs `blocks`. Each {path, rect (picture pixels), tex (null
## while not fetched), asked (fetched in the background), drawers (the ground's drawers that draw from it)}; the textures let
## go of, kept a few frames until what drew them has drawn without them)
const BLOCK_AHEAD := 384.0  # fetched in the background this far round the screen (picture pixels)
const BLOCK_KEEP := 1024.0  # let go of past this far
var _blocks: Array = []
var _blocks_t := 0.0
var _dying: Array = []


## Whether a place has a recorded look.
static func has_look(where: String) -> bool:
	return Packed.has(DIR + where + ".json")


## (THE LEXICON IN THE STASH) The Lexicon's pieces taken out of this place's picture: where its station stands (its layout), the
## piece drawn there (`what` "lexicon", or the four-frame book at its place), the glow over it and its light.
func _lexicon_out() -> void:
	var lay = JSON.parse_string(Packed.text("res://assets/%s/layout.json" % place))
	var at = null
	for s in (lay.get("stations", []) if lay is Dictionary else []):
		if str(s["kind"]) == "lexicon":
			at = Vector2((float(s["x"]) - float(s["y"])) * 32.0, (float(s["x"]) + float(s["y"])) * 16.0) / 2.0
	if at == null:
		return
	var near := func(x: float, y: float, r: float) -> bool: return absf(x - at.x) <= r and absf(y - at.y) <= r
	data["items"] = (data["items"] as Array).filter(func(it): return not (str(it.get("what", "")) == "lexicon" or (near.call(float(it["x"]), float(it["y"]), 8.0) and (it.get("frames", it.get("f", [])) as Array).size() >= 4) or (near.call(float(it["x"]), float(it["y"]), 8.0) and it.has("add"))))
	if data.has("lights"):
		data["lights"] = (data["lights"] as Array).filter(func(l): return str(l.get("of", "")) != "lexicon")
	# (its own glow, over the book: 26 across, a third bright, about 20 over where it stands)
	if data.has("glows") and data["glows"] is Array:
		data["glows"] = (data["glows"] as Array).filter(func(g): return not (g is Array and g.size() > 4 and absf(float(g[1]) - at.x) <= 4.0 and absf(float(g[2]) - (at.y - 20.5)) <= 4.0 and float(g[3]) <= 30.0))


## (THE TOWN'S CAGE COMES UP THROUGH A TRAP DOOR) The shaft's head taken out of the town's picture: its two layers (`what` "the
## shaft") and the soft shadow laid where it stands (the layout's `shaft`, its tile's middle).
func _cage_out() -> void:
	var lay = JSON.parse_string(Packed.text("res://assets/town/layout.json"))
	var sh = lay.get("shaft") if lay is Dictionary else null
	if sh == null:
		return
	var at := Vector2((float(sh["x"]) - float(sh["y"])) * 32.0, (float(sh["x"]) + float(sh["y"]) + 1.0) * 16.0) / 2.0
	data["items"] = (data["items"] as Array).filter(func(it): return not (str(it.get("what", "")) == "the shaft" or (str(it.get("what", "")) == "soft shadow" and absf(float(it["x"]) - at.x) <= 2.0 and absf(float(it["y"]) - at.y) <= 2.0)))


## What the place painted anew tells it: [its data, its small pictures].
var _anew_said: Array = []
func ask_anew() -> void:
	_anew_said = [anew.look_data()]
	if anew.has_method("small_pics"):
		_anew_said.append(anew.small_pics())


func _ready() -> void:
	if anew != null:
		if _anew_said.is_empty():
			ask_anew()
		data = _anew_said[0]
		# (what the floor's traps are drawn with: traps.gd takes its pictures from here)
		if _anew_said.size() > 1:
			_sheet = _anew_said[1][0]
			_pics = _anew_said[1][1]
		_fogged = true
		return
	data = JSON.parse_string(Packed.text(DIR + place + ".json"))
	_format = int(data.get("format", 1))
	if mend and Packed.has(DIR + place + "_mend.json"):
		_mend()
	if shift != Vector2i.ZERO and _format == 2:
		_shift_all()
	# (THE LEXICON IN THE STASH, town.gd LEXICON_IN_STASH: the town's, the camp's and the Rim's Lexicon, its book on its stand, its
	# glow and its light, not drawn)
	if place in ["town", "camp", "campclear", "rim"] and preload("res://scripts/town.gd").LEXICON_IN_STASH:
		_lexicon_out()
	# (THE CITY TOWN'S HILL STAIR, main.gd CITY_MOMENTS_STAIR: the wall lantern on the archway's stretch of front not drawn)
	if place in ["camp", "campclear"] and preload("res://scripts/city_stair.gd").laid:
		preload("res://scripts/city_stair.gd").lay(self)
	# (THE CITY TOWN'S OTHER FOUR MOMENTS, main.gd CITY_MOMENTS_MORE: the look's own carts hauled aside not drawn: city_more.gd's)
	if place in ["camp", "campclear"] and preload("res://scripts/city_more.gd").laid:
		preload("res://scripts/city_more.gd").lay(self)
	# (THE TOWN'S CAGE COMES UP THROUGH A TRAP DOOR, town.gd CAGE_RISES, on: the look's shaft head and the shadow under it not
	# drawn; what stands on that tile is town_cage.gd's, the hatch before the ride and the cage after it)
	if place == "town" and preload("res://scripts/town.gd").CAGE_RISES:
		_cage_out()
	if not lights_out.is_empty():
		var out := func(x: float, y: float) -> bool:
			return lights_out.any(func(p): return absf(x - p.x) <= 3.0 and absf(y - p.y) <= 3.0)
		if data.has("lights"):
			data["lights"] = (data["lights"] as Array).filter(func(l): return not out.call(float(l["x"]), float(l["y"])))
		data["items"] = (data["items"] as Array).filter(func(it): return not (str(it.get("layer", "")) == "flat_add" and out.call(float(it.get("x", 0)), float(it.get("y", 0)))))
	# (THE TOWN'S STAIRS BLOCKED, town_stairs.gd `blocked`, off: the look's own "stairs down" not drawn; in its place the stairwell
	# filled with the fallen stone, flat in the floor, and what of it rises over the kerb stood among the figures)
	if place == "town" and _format != 2 and preload("res://scripts/town_stairs.gd").blocked:
		preload("res://scripts/town_stairs.gd").lay(self)
	# (NIGHT: its dark, its daylight moonlight: night.gd)
	Night.fall(place, data)
	var moon = Night.moon(place)
	var beyond = Night.beyond(place)
	_add = CanvasItemMaterial.new()
	_add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	var pics: Dictionary = JSON.parse_string(Packed.text(DIR + place + "_pics.json"))
	if _format == 2:
		for name in data["sheets"]:
			_sheets.append(Packed.pic(DIR + name))
		_sheet = _sheets[0]
		var B: Dictionary = data.get("blocks", {})
		for b in B.get("list", []):
			var size := float(B["size"])
			_blocks.append({"path": Packed.pic_path(DIR + str(b[2])), "rect": Rect2(float(b[0]) * size, float(b[1]) * size, size, size), "tex": null, "asked": false, "drawers": {}})
		for k in pics:
			var p: Array = pics[k]
			if int(p[6]) < 0:
				_pics[k] = {"rect": Rect2(p[0], p[1], p[2], p[3]), "anchor": Vector2(p[4], p[5]), "block": -1 - int(p[6])}
			else:
				_pics[k] = {"rect": Rect2(p[0], p[1], p[2], p[3]), "anchor": Vector2(p[4], p[5]), "sheet": _sheets[int(p[6])]}
		# (THE CANTOR'S FIGHT DONE OVER, off: what is his in his gorge painted anew with him: act1/cantor_anew.gd gorge)
		if place.begins_with("floor8v3") and preload("res://scripts/act1/cantor_anew.gd").fights():
			preload("res://scripts/act1/cantor_anew.gd").gorge(place, _pics)
		# (THE CITY TOWN'S MOMENTS, the gatehouse's, city_gate.gd CITY_MOMENTS_GATE: the camp's gate laid in layers, its own picture
		# of it swapped for their base)
		# (FULL_WALLS: the faces of floors 3 to 5 made full in their sheets)
		if _full_floor() > 0:
			_full_sheets2()
		if place.begins_with("camp") and preload("res://scripts/city_gate.gd").on():
			preload("res://scripts/city_gate.gd").lay(self)
		_ready2()
		return
	_sheet = Packed.pic(DIR + place + ".png")
	# (NIGHT: the glass of the windows the moon's blue, not the sun's cream: night.gd)
	_sheet = Night.glass(place, _sheet, pics)
	for k in pics:
		var p: Array = pics[k]
		_pics[k] = {"rect": Rect2(p[0], p[1], p[2], p[3]), "anchor": Vector2(p[4], p[5])}
	# (FULL_WALLS: the faces of floors 1 and 2 made full in their sheet)
	if _full_floor() > 0:
		_full_sheet1()
	if f2_keep and is_floor2():
		_make_keep()
	if wall_tops and Packed.has(DIR + place + "_tops.json"):
		_add_tops()
	if CUTAWAY_CLEAN:
		_ground_under1()
	var still := {"back": [], "floor": [], "flat": []}
	var still_yh := {"back": [], "floor": [], "flat": []}
	var layers := {"back": back_layer, "floor": floor_layer, "flat": flat_layer, "flat_add": flat_layer}
	for it in data["items"]:
		var layer: String = it["layer"]
		var frames: Array = it["frames"]
		var at := Vector2(it["x"], it["y"]) * 2.0
		if frames.is_empty() or not _pics.has(frames[0]) or it.has("door"):
			continue
		# (the fallen wordsmith is loot.gd's own: searched, or not there at all once his stone is found)
		if it.get("what", "") == "the fallen wordsmith":
			continue
		# (WHAT IS SEEN WHEN, on a floor: the tile this stands on, by its place on the screen; what is behind everything is always drawn)
		var tile := _tile1(it) if place != "town" and not place.begins_with("camp") and layer != "back" else -1
		# (NIGHT: the way out through the town's gate, night beyond it: drawn alone, to be darkened)
		var night_beyond: bool = beyond != null and it.get("what", "") == "the way out through the gate"
		if still.has(layer) and frames.size() == 1 and not it.has("stair") and not it.has("waypoint") and not night_beyond:
			(still_yh if it.has("yh") else still)[layer].append([frames[0], at, tile])
			continue
		var s := Sprite2D.new()
		s.texture = _sheet
		s.region_enabled = true
		s.centered = false
		_pic_on(s, frames[0])
		if layer.ends_with("_add"):
			s.material = _add
			# (NIGHT: the sun and the daylight, moonlight)
			if moon != null:
				s.modulate = moon
		if night_beyond:
			s.modulate = beyond
		if layers.has(layer):
			s.position = at
			layers[layer].add_child(s)
		else:
			var d: float = it["d"] if it["d"] != null else at.y / (2.0 * HH)
			s.position = Vector2(at.x, d * HH)
			s.offset.y += at.y - d * HH
			_stand(s)
			_stand1.append([s, it])
			if it.has("prop"):
				_props[int(it["prop"])] = {"node": s}
			if it.get("kind", "") == "wall":
				stands.add_wall(s, d, at)
			# (SEE_ONE: what is part of a wall or hangs on it, a door's post, a torch: cut with the wall)
			elif it.get("kind", "") == "wallpiece" or it.get("kind", "") == "strip":
				s.set_meta("wallish", true)
			# (a big thing that stands, seen through while he is behind it: render.ts veil; the yard's own are `see`, below)
			if (it.get("kind", "") == "prop" or it.get("kind", "") == "piece") and not it.has("see") and not it.has("door"):
				_see_add(frames[0], at, d, s, -1, true)
		if tile >= 0:
			_fog_sprite1(s, tile)
			# (WALL_TOPS: a roof seen as soon as any wall of its block beside the ground near it is)
			if it.has("seen_by_any"):
				for sb in it["seen_by_any"]:
					var t2 := _tile_at1((float(sb[0]) - float(sb[1])) * 16.0, (float(sb[0]) + float(sb[1])) * 8.0)
					if t2 >= 0 and t2 != tile:
						if not _fog1.has(t2):
							_fog1[t2] = []
						_fog1[t2].append([0, s])
		if it.has("stair"):
			var k := int(it["stair"])
			if not _under.has(k):
				_under[k] = []
			_under[k].append(s)
		if it.has("yh"):
			_yh_nodes.append(s)
		if it.has("waypoint"):
			_way_node = s
		if it.has("see"):
			var name: String = it["see"]
			if not _see.has(name):
				_see[name] = []
			var p: Dictionary = _pics[frames[0]]
			_see[name].append({"node": s, "d": float(it["d"]), "rect": Rect2(at - p["anchor"], p["rect"].size)})
		if frames.size() > 1:
			_anim.append({"node": s, "frames": frames, "fps": _num(it.get("fps"), 30.0), "t0": _num(it.get("t0"), 0.0),
				"secs": it.get("secs", null), "dy": s.offset.y + _pics[frames[0]]["anchor"].y})
	# (F2_KEEP with WALL_TOPS: the tops of the walls inside the keep stand under its roof, seen only while it is clear)
	if not _keep.is_empty():
		var r: Array = _keep["inside"]
		for e in _stand1:
			var it: Dictionary = e[1]
			if str(it.get("what", "")) != "wall top":
				continue
			var tx := (float(it["x"]) / 16.0 + float(it["y"]) / 8.0) / 2.0
			var ty := (float(it["y"]) / 8.0 - float(it["x"]) / 16.0) / 2.0
			if tx >= float(r[0]) and ty >= float(r[1]) and tx < float(r[2]) and ty < float(r[3]):
				_keep_hidden.append(e[0])
	_make_doors()
	_see_pictures()
	for p in data.get("props", []):
		var q: Dictionary = _props.get(int(p["i"]), {})
		q["open"] = p["open"]
		q["broken"] = p["broken"]
		_props[int(p["i"])] = q
	for layer in still:
		for yh in [false, true]:
			var list: Array = still_yh[layer] if yh else still[layer]
			if yh and list.is_empty():
				continue
			var drawer := _Still.new()
			drawer.look = self
			drawer.items = list
			drawer.fog.resize(list.size())
			for i in list.size():
				var t := int(list[i][2])
				if t >= 0:
					drawer.fog[i] = 1
					if not _fog1.has(t):
						_fog1[t] = []
					_fog1[t].append([1, drawer, i])
			layers[layer].add_child(drawer)
			layers[layer].move_child(drawer, 1 if yh else 0)
			if yh:
				_yh_nodes.append(drawer)
	if place != "town" and not place.begins_with("camp"):
		_fogged = true
		# (a door's leaf and a gate's bars wait on the tile they stand on too)
		for D in _doors:
			if D["steps"].is_empty() or D["steps"][0].is_empty():
				continue
			var p0: Array = D["steps"][0][0]
			var t := _tile_at1(float(p0[1]), float(p0[2]))
			for sp in D["sprites"]:
				_fog_sprite1(sp, t)
	_make_skies()
	if f2_sky and is_floor2():
		_make_night_sky()
	if data.has("waypoint") and _way_node != null:
		var w: Dictionary = data["waypoint"]
		_motes = Sprite2D.new()
		_motes.texture = _sheet
		_motes.region_enabled = true
		_motes.centered = false
		_motes.visible = false
		var wat := Vector2(float(w["x"]), float(w["y"])) * 2.0
		var wd := float(w["d"])
		_pic_on(_motes, w["motes"][0])
		_motes.position = Vector2(wat.x, wd * HH)
		_motes.offset.y += wat.y - wd * HH
		_stand(_motes)
		_anim.append({"node": _motes, "frames": w["motes"], "fps": float(w["fps"]), "t0": 0.0, "secs": null, "dy": _motes.offset.y + _pics[w["motes"][0]]["anchor"].y})
		# (a warp's column of light, stood a little in front of him on the dais: render.ts standWays)
		_warp_node = Sprite2D.new()
		_warp_node.texture = _sheet
		_warp_node.region_enabled = true
		_warp_node.centered = false
		_warp_node.visible = false
		_warp_node.position = Vector2(wat.x, (wd + 0.05) * HH)
		_stand(_warp_node)


## THE WAYPOINT WAKES (game.ts: as he first comes near it): its dais awake, its loop at 10 a second, the motes rising over it.
func wake_waypoint() -> void:
	if anew != null:
		anew.way_woken()
		return
	# (a look recorded from the game has its waypoint awake as it stands: he comes in beside it)
	if _format == 2:
		return
	if _way_awake or _way_node == null or not data.has("waypoint"):
		return
	_way_awake = true
	var w: Dictionary = data["waypoint"]
	_anim.append({"node": _way_node, "frames": w["awake"], "fps": float(w["fps"]), "t0": 0.0, "secs": null, "dy": _way_node.offset.y + _pics[w["awake"][0]]["anchor"].y})
	_motes.visible = true


## (ONE FLOOR IS ONE RUN, one_floor.gd) No waypoint at the floor's start: its dais, its motes and its glow put away for good (off the
## place, so that the fog lifting off its tile shows none of it again).
func no_waypoint() -> void:
	if not data.has("waypoint"):
		return
	var away: Array = [_way_node, _motes, _warp_node]
	var w: Dictionary = data["waypoint"]
	var at := Vector2((float(w["wx"]) - float(w["wy"])) * 16.0, (float(w["wx"]) + float(w["wy"])) * 8.0)
	if _format == 2:
		var gi := 0
		for run in data["ground"]:
			for e in run["list"]:
				if e is Dictionary and (e["f"] as Array).size() == 12 and Vector2(float(e["x"]) + 26.0, float(e["y"]) + 17.5).distance_to(at) < 2.0:
					away.append(_g_node[gi])
				gi += 1
		for i in mini(data["items"].size(), _s_node.size()):
			var it: Dictionary = data["items"][i]
			if it.has("f") and (it["f"] as Array).size() == 12 and Vector2(float(it["x"]), float(it["y"])).distance_to(at) < 2.0:
				away.append(_s_node[i])
	for n in away:
		if n != null and is_instance_valid(n):
			n.position = Vector2(-1e6, -1e6)


## A WARP on the waypoint (render.ts standWays): the column of light, its frames at 20 a second from `from` seconds in (0 as he
## goes; 0.25 as he comes out of it, its second half), in place of the motes while it plays.
func play_warp(from: float) -> void:
	if anew != null:
		anew.play_variant("warp", from)
		return
	if _format == 2:
		play_variant("warp", from)
		return
	if _warp_node == null:
		return
	_warp_t = from
	_step_warp(0.0)


func _step_warp(dt: float) -> void:
	if _warp_t < 0.0 or _warp_node == null:
		return
	_warp_t += dt
	var frames: Array = data["waypoint"]["warp"]
	var f := int(floor(_warp_t * 20.0))
	if f >= frames.size():
		_warp_t = -1.0
		_warp_node.visible = false
		_motes.visible = _way_awake
		return
	_motes.visible = false
	_warp_node.visible = true
	var w: Dictionary = data["waypoint"]
	var wat := Vector2(float(w["x"]), float(w["y"])) * 2.0
	_pic_on(_warp_node, frames[f])
	_warp_node.offset.y += wat.y - (float(w["d"]) + 0.05) * HH


## The skies of floor 2 (`zones`): for each courtyard, then the yard, its pictures under a clip of the region above the line of its
## far walls (render/grounds.ts drawSky, render/yard.ts back), behind everything; shown only while the hero is under it.
func _make_skies() -> void:
	var Z = data.get("zones")
	if Z == null:
		return
	var all: Array = Z["skies"].duplicate()
	if Z["yard"] != null:
		all.append(Z["yard"])
	for sk in all:
		var line: Array = sk["line"]
		var l0 := Vector2(line[0][0], line[0][1]) * 2.0
		var l1 := Vector2(line[1][0], line[1][1]) * 2.0
		var l2 := Vector2(line[2][0], line[2][1]) * 2.0
		var clip := Polygon2D.new()
		clip.polygon = PackedVector2Array([l0, l1, l2, Vector2(l2.x, l1.y - 6000.0), Vector2(l0.x, l1.y - 6000.0)])
		clip.clip_children = CanvasItem.CLIP_CHILDREN_ONLY
		clip.visible = false
		for p in sk["pics"]:
			var s := Sprite2D.new()
			s.texture = _sheet
			s.region_enabled = true
			s.centered = false
			_pic_on(s, p[0])
			s.position = Vector2(float(p[1]), float(p[2])) * 2.0
			clip.add_child(s)
		back_layer.add_child(clip)
		_skies.append(clip)


## THE WALLS MENDED: each near slanting piece drawn with the far slanting picture; the missing step faces added among the items
## (and, in a recorded look, each tied to its tile for the fog).
func _mend() -> void:
	var M: Dictionary = JSON.parse_string(Packed.text(DIR + place + "_mend.json"))
	var swap: Dictionary = M.get("swap", {})
	var key := "f" if _format == 2 else "frames"
	for it in data["items"]:
		var fr = it.get(key)
		if fr is Array and not (fr as Array).is_empty() and swap.has(str(fr[0])):
			it[key] = [swap[str(fr[0])]]
	(data["items"] as Array).append_array(M.get("add", []))
	if _format == 2 and data.has("fog"):
		(data["fog"]["s"] as Array).append_array(M.get("fog", []))


## WALL TOPS: the tops' pictures put among the look's own, and their items among its walls.
func _add_tops() -> void:
	var W: Dictionary = JSON.parse_string(Packed.text(DIR + place + "_tops.json"))
	var tex: Texture2D = Packed.pic(DIR + str(W["sheet"]))
	for k in W["pics"]:
		var p: Array = W["pics"][k]
		_pics[k] = {"rect": Rect2(p[0], p[1], p[2], p[3]), "anchor": Vector2(p[4], p[5]), "sheet": tex}
	(data["items"] as Array).append_array(W["items"])


## CUTAWAY_CLEAN (a look of the first kind): its ground laid on under its walls, each tile a wall stands on given the ground of
## the nearest tile beside it that has some (the way in first, up the screen), so that a wall cut away round him shows the floor
## it stands on, not black with the lights' glows floating in it. Drawn on the floor's layer, under everything that stands (a whole
## wall hides it), and only round him, where the window may open (_UnderNear): the frame's cost as it was.
func _ground_under1() -> void:
	var ground := {}
	var under := {}
	var at := func(it: Dictionary) -> Vector2i:
		var wx := (float(it["x"]) / 16.0 + float(it["y"]) / 8.0) / 2.0
		var wy := (float(it["y"]) / 8.0 - float(it["x"]) / 16.0) / 2.0
		return Vector2i(floori(wx + 0.01), floori(wy + 0.01))
	for it in data["items"]:
		var layer := str(it.get("layer", ""))
		var kind := str(it.get("kind", ""))
		if layer == "floor" and kind == "floor":
			ground[at.call(it)] = it
		elif layer == "stand" and (kind == "wall" or str(it.get("what", "")) == "wall top"):
			under[at.call(it)] = true
	# (and the tiles of the map's walls up to three behind each of those, up the screen: what a wall's face hides of the block
	# it fronts, its inside, that the look never drew)
	var map = stands.map if stands != null else null
	if map != null:
		for t: Vector2i in under.keys():
			for k in range(1, 4):
				for o in [Vector2i(k, k), Vector2i(k, 0), Vector2i(0, k), Vector2i(k, k - 1), Vector2i(k - 1, k)]:
					var b: Vector2i = t - o
					if map.tile(b.x, b.y) == 2:
						under[b] = true
	# (from the ground inward, a tile at a time: each takes the ground of the tile it was reached from, the way in, up the
	# screen, first, and is seen when that ground is)
	var order: Array[Vector2i] = [Vector2i(-1, 0), Vector2i(0, -1), Vector2i(-1, -1), Vector2i(1, 0), Vector2i(0, 1), Vector2i(1, -1),
		Vector2i(-1, 1), Vector2i(1, 1)]
	var src := {}
	var front: Array[Vector2i] = []
	for t: Vector2i in under:
		if ground.has(t):
			continue
		for o in order:
			if ground.has(t + o):
				src[t] = [ground[t + o], t + o]
				front.append(t)
				break
	var add: Array = []
	var i := 0
	while i < front.size():
		var t: Vector2i = front[i]
		i += 1
		var it := {"x": (t.x - t.y) * 16, "y": (t.x + t.y) * 8}
		# (seen with the ground it was reached from: a wall's inside is never seen itself)
		var by: Vector2i = src[t][1]
		add.append([str((src[t][0] as Dictionary)["frames"][0]), Vector2(it["x"], it["y"]) * 2.0, _tile_at1((by.x - by.y) * 16.0, (by.x + by.y) * 8.0)])
		for o in order:
			var n: Vector2i = t - o
			if under.has(n) and not ground.has(n) and not src.has(n):
				src[n] = src[t]
				front.append(n)
	var near := _UnderNear.new()
	near.look = self
	near.items = add
	floor_layer.add_child(near)


## THE CELL ROW (cell_row.gd, floor2v3's): what the look stands of its block (its faces, its roof, what stands against it) hidden
## while he is inside it, where the row draws itself; shown again as he comes out.
var _block_nodes: Array = []


## (`keep`: tiles of the block whose look stays drawn all the same: cell_row.gd ROW_MEND's walls at the back of the ground seen through
## its ways out)
func hide_block(r: Rect2i, hidden: bool, keep := {}) -> void:
	if anew != null:
		anew.hide_marked(hidden)
		return
	if _block_nodes.is_empty():
		for e in _stand1:
			var it: Dictionary = e[1]
			var wx := (float(it["x"]) / 16.0 + float(it["y"]) / 8.0) / 2.0
			var wy := (float(it["y"]) / 8.0 - float(it["x"]) / 16.0) / 2.0
			var t := Vector2i(floori(wx + 0.01), floori(wy + 0.01))
			if r.has_point(t) and not keep.has(t):
				_block_nodes.append(e[0])
	for n in _block_nodes:
		if is_instance_valid(n):
			n.visible = not hidden


## FLOOR 4 LONGER, THE DIGGERS' BREACH (diggers_breach.gd lay_floor): what this look stands on these tiles (their places in the
## level's grid, as keys) hidden for good, a wall by its own tile: the breach lays its own pictures there. How many were hidden.
func hide_tiles(tiles: Dictionary) -> int:
	var pairs: Array = []
	if _format == 2:
		for i in mini(data["items"].size(), _s_node.size()):
			if _s_node[i] is Sprite2D:
				pairs.append([_s_node[i], data["items"][i]])
	else:
		pairs = _stand1
	var n := 0
	for p in pairs:
		var it: Dictionary = p[1]
		var t := int(it["wall"][3]) if it.has("wall") and (it["wall"] as Array).size() > 3 else _tile_at1(float(it["x"]), float(it["y"]))
		if tiles.has(t):
			p[0].set_meta("hid", true)
			p[0].visible = false
			n += 1
	return n


## (THE RIFT, rift.gd) What the look stands on each of these tiles, tile -> [its sprites], less what is already hidden for good: for
## hiding a while and showing again.
func stands_on(tiles: Dictionary) -> Dictionary:
	var pairs: Array = []
	if _format == 2:
		for i in mini(data["items"].size(), _s_node.size()):
			if _s_node[i] is Sprite2D:
				pairs.append([_s_node[i], data["items"][i]])
	else:
		pairs = _stand1
	var out := {}
	for p in pairs:
		var it: Dictionary = p[1]
		var t := int(it["wall"][3]) if it.has("wall") and (it["wall"] as Array).size() > 3 else _tile_at1(float(it["x"]), float(it["y"]))
		if tiles.has(t) and is_instance_valid(p[0]) and not p[0].get_meta("hid", false):
			if not out.has(t):
				out[t] = []
			out[t].append(p[0])
	return out


## THE CELL ROW: the place's glows (its torches' and fires', the main building's, the yard gate's mark), every one of them outside
## the row's walls, hidden while he is inside it, where the row has its own dark and its own glows: beyond its walls is plain dark,
## not the courtyards' torches floating in it. Shown again as he comes out.
var _glows1: Array = []


func hide_glows(hidden: bool) -> void:
	for s in _glows1:
		if is_instance_valid(s):
			s.visible = not hidden
	if _glow_root != null and is_instance_valid(_glow_root):
		_glow_root.visible = not hidden
	if not _yg.is_empty() and is_instance_valid(_yg["lights"]):
		_yg["lights"].visible = not hidden


## Whether this look is floor 2's: as it is (floor2), or laid longer with the cell row (floor2v3: main.gd LONGER, card 6), whose
## keep, cover, rock, wall tops and yard gate are its own files by the same names (tools/f2_keep.py and the rest, WS_PLACE).
func is_floor2() -> bool:
	# (A FLOOR LAID NEW ON EACH VISIT: floor2v3_n1 and the other layings of it are floor 2 as it is: new_floor.gd)
	var p := preload("res://scripts/new_floor.gd").base_of(place)
	return p == "floor2" or p == "floor2v3"


## F2_KEEP: the main building's pieces (floor2_keep.json: its faces and its roof), each standing among the figures at its depth.
func _make_keep() -> void:
	if not Packed.has(DIR + place + "_keep.json"):
		return
	_keep = JSON.parse_string(Packed.text(DIR + place + "_keep.json"))
	var tex: Texture2D = Packed.pic(DIR + str(_keep["sheet"]))
	for e in _keep["pieces"]:
		var s := Sprite2D.new()
		s.texture = tex
		s.region_enabled = true
		s.region_rect = Rect2(e[0], e[1], e[2], e[3])
		s.centered = false
		var d := float(e[6])
		s.position = Vector2(float(e[4]), d * HH)
		s.offset = Vector2(0, float(e[5]) - d * HH)
		s.name = "keep"
		_stand(s)
		_keep_nodes.append(s)


## F2_KEEP: whether the hero is inside the main building (its tiles, floor2_keep.json `inside`).
func _in_keep() -> bool:
	if _hero == null or _keep.is_empty():
		return false
	var w: Vector2 = _hero.world
	var r: Array = _keep["inside"]
	return w.x >= float(r[0]) and w.y >= float(r[1]) and w.x < float(r[2]) and w.y < float(r[3])


## F2_KEEP, every frame: the building whole while he is outside it, fading clear in a third of a second as he steps in and back
## as he leaves (the art rulebook, Places 9); with it, the dark laid over it as over the rest, and the lights inside it hidden.
func _step_keep(dt: float) -> void:
	if _keep_nodes.is_empty():
		return
	var want := 0.0 if _in_keep() else 1.0
	_keep_a = want if _keep_a < 0.0 else move_toward(_keep_a, want, dt * 3.0)
	for n in _keep_nodes:
		n.modulate.a = _keep_a
		n.visible = _keep_a > 0.0
	if _keep_patch != null:
		_keep_patch.modulate.a = _keep_a
		_keep_patch.visible = _keep_a > 0.0
	for g in _keep_glows:
		g[0].modulate.a = float(g[1]) * (1.0 - _keep_a)
	for n in _keep_hidden:
		n.modulate.a = 1.0 - _keep_a


## A hole cut in the dark's alpha `alpha` (its grain from `lo`, `w` by `h`) for the light `hole` ([at, r, strength, colour]).
func _cut_hole(alpha: PackedFloat32Array, hole: Array, lo: Vector2, w: int, h: int) -> void:
	var c: Vector2 = (hole[0] - lo) / DARK_GRAIN
	var rx: float = hole[1] / DARK_GRAIN
	var ry: float = hole[1] * 0.62 / DARK_GRAIN
	var strength: float = clampf(hole[2], 0.0, 1.0)
	for y in range(maxi(0, floori(c.y - ry)), mini(h, ceili(c.y + ry) + 1)):
		for x in range(maxi(0, floori(c.x - rx)), mini(w, ceili(c.x + rx) + 1)):
			var dx := (x - c.x) / rx
			var dy := (y - c.y) / ry
			var k := sqrt(dx * dx + dy * dy)
			if k >= 1.0:
				continue
			alpha[y * w + x] *= 1.0 - strength * (1.0 - smoothstep(0.3, 1.0, k))


## F2_KEEP: whether a light at `at` (game pixels) is one of those inside the building.
func _keep_light(at: Vector2) -> bool:
	for p in _keep.get("lights", []):
		if absf(float(p[0]) - at.x) < 1.5 and absf(float(p[1]) - at.y) < 1.5:
			return true
	return false


## F2_KEEP: the dark over the building while it stands whole, as the rest of the place has it but without the lights inside
## it (they light the room, not its walls seen from outside); laid over the dark as it is (`alpha`, with every light) where the
## building stands (its outline, floor2_keep_cover.png), so that the two together are `whole` (the dark with the building, a
## picture of the place like the others, and none of the lights inside it). The dark's grain from `lo`, `w` by `h`.
func _keep_veil(root: Node2D, alpha: PackedFloat32Array, whole: PackedFloat32Array, lo: Vector2, w: int, h: int, a: float, col: Color, mat: ShaderMaterial) -> void:
	var C: Dictionary = _keep["cover"]
	var img: Image = (Packed.pic(DIR + str(C["file"])) as Texture2D).get_image()
	if img.is_compressed():
		img.decompress()
	var g := float(C["grain"])
	var cw := img.get_width()
	var ch := img.get_height()
	var bytes := PackedByteArray()
	bytes.resize(w * h * 4)
	var r8 := int(col.r * 255.0)
	var g8 := int(col.g * 255.0)
	var b8 := int(col.b * 255.0)
	for y in h:
		var cy := floori((lo.y + (y + 0.5) * DARK_GRAIN - float(C["y"])) / g)
		for x in w:
			var i := y * w + x
			bytes[i * 4] = r8
			bytes[i * 4 + 1] = g8
			bytes[i * 4 + 2] = b8
			var cx := floori((lo.x + (x + 0.5) * DARK_GRAIN - float(C["x"])) / g)
			if cx < 0 or cy < 0 or cx >= cw or cy >= ch or img.get_pixel(cx, cy).r < 0.5:
				continue
			# (over it: 1 - (1 - now) (1 - p) = want)
			var p := 1.0 - (1.0 - a * whole[i]) / maxf(1.0 - a * alpha[i], 0.001)
			bytes[i * 4 + 3] = int(clampf(p / a, 0.0, 1.0) * 255.0)
	_keep_patch = Sprite2D.new()
	_keep_patch.texture = ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_RGBA8, bytes))
	_keep_patch.centered = false
	_keep_patch.position = lo * 2.0
	_keep_patch.scale = Vector2.ONE * DARK_GRAIN * 2.0
	_keep_patch.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_keep_patch.z_index = 50
	_keep_patch.material = mat
	root.add_child(_keep_patch)


## F2_SKY: the night sky behind everything (a screen's layer under the world's, as the Ledge Road's), and the moon in it.
func _make_night_sky() -> void:
	var layer := CanvasLayer.new()
	layer.layer = -10
	var sky := _NightSky.new()
	sky.tex = Packed.pic(DIR + "floor2_nightsky.png")
	layer.add_child(sky)
	add_child(layer)
	_sky_node = sky
	# (THE ROCK: his “You see the massive problem in the lower left quadrant here right?”, of the sky seen under the walls; “A
	# for sure.  If you put a cliff edge under the walls maybe it will look better”; and, 27 Nov 2026, “There's a new cliff I need
	# for floor 2”: the crag the prison stands on, falling away under every edge toward the eye into the night's haze; and the
	# tops of its thick walls, which the look never drew (tools/f2_rock.py: floor2_rock.json, its tiles and the underside's))
	var R: Dictionary = JSON.parse_string(Packed.text(DIR + place + "_rock.json"))
	var rock := Node2D.new()
	rock.name = "floor2_rock"
	var at0 := Vector2(float(R["x"]), float(R["y"]))
	for t in R["tiles"]:
		var s := Sprite2D.new()
		s.texture = Packed.pic(DIR + str(t[2]))
		s.centered = false
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		s.position = (at0 + Vector2(float(t[0]), float(t[1])) * float(R["tile"])) * 2.0
		s.scale = Vector2(2, 2)
		rock.add_child(s)
	# (the underside of its ground: dark under all of it, and its walls' tops where the look left none)
	var U: Dictionary = R["under"]
	for t in U["tiles"]:
		var s := Sprite2D.new()
		s.texture = Packed.pic(DIR + str(t[2]))
		s.centered = false
		s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		s.position = (Vector2(float(U["x"]), float(U["y"])) + Vector2(float(t[0]), float(t[1])) * float(R["tile"])) * 2.0
		s.scale = Vector2(2, 2)
		rock.add_child(s)
	back_layer.add_child(rock)
	back_layer.move_child(rock, 0)


## F2_SKY: the dark's veil laid only where the place's own pictures stand (floor2_cover.png, a pixel to every DARK_GRAIN game
## pixels, white where something is drawn); past them its alpha is nothing, and the night sky is seen as it is.
func _veil_to_cover(alpha: PackedFloat32Array, lo: Vector2, w: int, h: int) -> void:
	var info: Dictionary = JSON.parse_string(Packed.text(DIR + place + "_cover.json"))
	var tex: Texture2D = Packed.pic(DIR + place + "_cover.png")
	var img := tex.get_image()
	if img.is_compressed():
		img.decompress()
	var g := float(info["grain"])
	var ox := float(info["x"])
	var oy := float(info["y"])
	var cw := img.get_width()
	var ch := img.get_height()
	for y in h:
		var cy := floori((lo.y + (y + 0.5) * DARK_GRAIN - oy) / g)
		for x in w:
			var cx := floori((lo.x + (x + 0.5) * DARK_GRAIN - ox) / g)
			var c := 0.0
			if cx >= 0 and cy >= 0 and cx < cw and cy < ch:
				c = img.get_pixel(cx, cy).r
			alpha[y * w + x] = c


## Where the hero is, for floor 2's zones (render/grounds.ts skyOver; render/yard.ts heroIn): in the yard; else indoors; else the
## courtyard he is in, or the last he was in while he is in the ways on its near side.
func _step_zone(at: Vector2) -> void:
	var Z: Dictionary = data["zones"]
	var Y = Z["yard"]
	var was: Dictionary = _zone.duplicate()
	var in_yard := false
	if Y != null:
		var r: Dictionary = Y["in"]
		in_yard = at.x >= float(r["x0"]) and at.x < float(r["x1"]) and at.y >= float(r["y0"]) and at.y < float(r["y1"])
	var x := floori(at.x)
	var y := floori(at.y)
	var indoors := false
	if not in_yard:
		for r in Z["indoors"]["rects"]:
			if x >= int(r["x"]) and x < int(r["x"]) + int(r["w"]) and y >= int(r["y"]) and y < int(r["y"]) + int(r["h"]):
				indoors = true
	var sky: int = _zone["sky"]
	if in_yard or indoors:
		sky = -1
	else:
		var here := -1
		var skies: Array = Z["skies"]
		for k in skies.size():
			var r: Dictionary = skies[k]["rect"]
			if x >= int(r["x"]) and x < int(r["x"]) + int(r["w"]) and y >= int(r["y"]) and y < int(r["y"]) + int(r["h"]):
				here = k
				break
		if here >= 0:
			sky = here
		elif sky >= 0:
			var r: Dictionary = skies[sky]["rect"]
			var T := int(Z["through"])
			var near := x >= int(r["x"]) - T and x < int(r["x"]) + int(r["w"]) + T and y >= int(r["y"]) - T and y < int(r["y"]) + int(r["h"]) + T
			if not near or _behind_of(r, x, y):
				sky = -1
	_zone = {"yard": in_yard, "indoors": indoors, "sky": sky}
	var first := not _zone_set
	if not first and _zone == was:
		return
	_zone_set = true
	# (what lies beyond the yard's walls, not drawn from in it)
	# (F2_SKY: nothing hidden from the yard, and no courtyard's own sky: one night sky over all)
	if (first or was["yard"] != in_yard) and not f2_sky:
		for n in _yh_nodes:
			if is_instance_valid(n):
				n.visible = not in_yard
	for k in _skies.size():
		_skies[k].visible = false if f2_sky else ((k == sky) if k < Z["skies"].size() else in_yard)
	# (the dark, its sky's light, and the vignette)
	var dark: float = float(Z["yard"]["dark"]) if in_yard else float(Z["indoors"]["dark"]) if indoors else float(Z["out"]["dark"])
	vignette_now = float(Z["yard"]["vignette"]) if in_yard else float(Z["indoors"]["vignette"]) if indoors else float(Z["out"]["vignette"])
	if _dark != null:
		var m: ShaderMaterial = _dark.material
		m.set_shader_parameter("dark_a", dark)
		var lifted = Z["yard"] if in_yard else (Z["skies"][sky] if sky >= 0 else null)
		if lifted == null or f2_sky:
			m.set_shader_parameter("lift", 0.0)
		else:
			var line: Array = lifted["line"]
			var up := float(lifted["up"])
			m.set_shader_parameter("lift", float(lifted["lift"]))
			m.set_shader_parameter("l0", Vector2(line[0][0], float(line[0][1]) - up) * 2.0)
			m.set_shader_parameter("l1", Vector2(line[1][0], float(line[1][1]) - up) * 2.0)
			m.set_shader_parameter("l2", Vector2(line[2][0], float(line[2][1]) - up) * 2.0)


## render/grounds.ts behindOf: does tile (tx, ty) lie behind courtyard `r`'s far walls on the screen?
static func _behind_of(r: Dictionary, tx: int, ty: int) -> bool:
	var x0 := int(r["x"])
	var y0 := int(r["y"])
	var x1 := int(r["x"]) + int(r["w"]) - 1
	var u := tx - ty
	return (tx < x0 - 1 and u >= x0 - (int(r["y"]) + int(r["h"]) - 1) - 1 and u <= x0 - y0) or (ty < y0 - 1 and u >= x0 - y0 and u <= x1 - y0 + 1)


## The yard's scaffold and gallows seen through (render.ts SEEN_THROUGH, 0.38) while the hero is behind one and it covers his
## middle, his head or his feet.
func _see_through(at: Vector2) -> void:
	var hd := at.x + at.y
	var feet := Vector2((at.x - at.y) * 16.0, (at.x + at.y) * 8.0) * 2.0
	for name in _see:
		var covers := false
		for st in _see[name]:
			if hd < float(st["d"]):
				var r: Rect2 = st["rect"]
				for up in [3.0, 14.0, 28.0]:
					if r.has_point(feet - Vector2(0, up * 2.0)):
						covers = true
		for st in _see[name]:
			st["node"].modulate.a = 0.38 if covers else 1.0

## Each door's sprites, as many as the most pictures any step of it has, stood among the figures; shown at its first step.
func _make_doors() -> void:
	for d in data.get("doors", []):
		var steps: Array = d["steps"]
		var most := 0
		for st in steps:
			most = maxi(most, st.size())
		var sprites: Array = []
		for k in most:
			var s := Sprite2D.new()
			s.texture = _sheet
			s.region_enabled = true
			s.centered = false
			s.set_meta("wallish", true)
			_stand(s)
			sprites.append(s)
		_doors.append({"steps": steps, "sprites": sprites, "shown": -1})
		show_door(_doors.size() - 1, float(d.get("open", 0.0)) if d.has("open") else (1.0 if d["kind"] == "bossgate" else 0.0))
	_make_yard_gate()


## Show door `i` so far open (0 shut, 1 open), at the nearest of its steps (render.ts: the leaf's turn in SWING_STEPS).
func show_door(i: int, open: float) -> void:
	if anew != null:
		anew.show_door(i, open)
		return
	if _format == 2:
		show_variant("door%d" % i, open)
		return
	if i < 0 or i >= _doors.size():
		return
	if not _yg.is_empty() and i == int(_yg["door"]) and _yg["f"] >= 0:
		_yard_put_away()
	var D: Dictionary = _doors[i]
	var steps: Array = D["steps"]
	if steps.is_empty():
		return
	var k := clampi(roundi(open * (steps.size() - 1)), 0, steps.size() - 1)
	if k == D["shown"]:
		return
	D["shown"] = k
	var step: Array = steps[k]
	var sprites: Array = D["sprites"]
	for j in sprites.size():
		var s: Sprite2D = sprites[j]
		s.visible = j < step.size()
		if not s.visible:
			continue
		var p: Array = step[j]
		var at := Vector2(float(p[1]), float(p[2])) * 2.0
		var dd := float(p[3])
		_pic_on(s, p[0])
		s.position = Vector2(at.x, dd * HH)
		s.offset.y += at.y - dd * HH


## THE HEADSMAN'S YARD'S OWN GATE (the art chat's, his yes in the yard in play, 1 Nov 2026: “Yes, switch them on (Recommended)”):
## as it falls it goes by its own beat, not the plain gate's 0.22 s (art/yard_gate.ts YARD_GATE_DROP, 30 frames a second from the
## moment it falls): held juddering at the top (the chains slipping and catching), dropped in two frames, a hard landing
## (YARD_SLAM_AT) and a bounce off the floor, then down for good. As it lands the mark on its keystone, a block and the
## Headsman's axe cut in the stone, catches alight (the enemy's pink: its glow added over the dark), and its SLAM plays (dust
## thrown off the cobbles both ways and rolling out low, sparks struck off the spikes: 16 frames, its first ones lighting the
## floor), the screen shaking a little while its first four show. Risen again, it is the plain look's (its mark dark).
func _make_yard_gate() -> void:
	if not is_floor2() or not Packed.has(DIR + place + "_gate.json"):
		return
	var g: Dictionary = JSON.parse_string(Packed.text(DIR + place + "_gate.json"))
	var door := -1
	for j in data.get("doors", []).size():
		if data["doors"][j]["kind"] == "bossgate":
			door = j
	if door < 0:
		return
	var tex: Texture2D = Packed.pic(DIR + place + "_gate.png")
	var pics := {}
	for p in g["pics"]:
		pics[p["name"]] = {"rect": Rect2(p["x"], p["y"], p["w"], p["h"]), "anchor": Vector2(p["ax"], p["ay"]), "lights": p["lights"]}
	var most := 0
	for st in g["drop"]:
		most = maxi(most, st.size())
	var mk := func() -> Sprite2D:
		var n := Sprite2D.new()
		n.texture = tex
		n.region_enabled = true
		n.centered = false
		n.visible = false
		_stand(n)
		return n
	var bars: Array = []
	for k in most:
		bars.append(mk.call())
	var arch: Array = []
	for q in g["arch"]:
		var n: Sprite2D = mk.call()
		_yard_pic(n, pics, q, 0.001)
		arch.append(n)
	var slam: Sprite2D = mk.call()
	var lights := Node2D.new()
	lights.material = Glow.added()
	lights.z_index = 51
	add_child(lights)
	_yg = {"door": door, "tune": g["tune"], "drop": g["drop"], "arch_at": g["arch"], "slam_at": g["slam"], "pics": pics,
		"bars": bars, "arch": arch, "slam": slam, "lights": lights, "f": -1, "lit": false, "slam_f": -1}
	lights.draw.connect(_draw_yard_lights)


## (a picture of the gate's own put where [name, x, y, d] says, `lift` on its depth: the lit arch over the dark one it covers)
func _yard_pic(n: Sprite2D, pics: Dictionary, q: Array, lift := 0.0) -> void:
	var p: Dictionary = pics[q[0]]
	var at := Vector2(float(q[1]), float(q[2])) * 2.0
	var dd := float(q[3]) + lift
	n.region_rect = p["rect"]
	n.offset = -p["anchor"]
	n.position = Vector2(at.x, dd * HH)
	n.offset.y += at.y - dd * HH


## Is door `i` the yard's own gate, and has it its own fall? (doors.gd: then it is shown by `yard_gate_fall`.)
func has_yard_gate(i: int) -> bool:
	return not _yg.is_empty() and i == int(_yg["door"])


## The yard's gate `secs` after it began to fall (render.ts: yardGateDropAt((game.time - d.fell) * 30)): its portcullis at that
## frame's raise, its mark alight from the landing on, its slam's frame while it plays. True on the frames its slam shakes the
## screen (render.ts: `if (drop.slam < 4) fx.shake = Math.max(fx.shake, 2)`).
func yard_gate_fall(secs: float) -> bool:
	if _yg.is_empty():
		return false
	var T: Dictionary = _yg["tune"]
	var f := maxi(0, floori(secs * float(T["fps"])))
	var drop: Array = _yg["drop"]
	var idx := mini(f, drop.size() - 1)
	var s0 := f - int(T["slam_at"])
	var sf := s0 if s0 >= 0 and s0 < int(T["slam_frames"]) else -1
	var lit := s0 >= 0
	if idx == _yg["f"] and sf == _yg["slam_f"] and lit == _yg["lit"]:
		return sf >= 0 and sf < int(T["shake_frames"])
	# (the look's own portcullis put away: the gate's own frames in its place)
	var D: Dictionary = _doors[int(_yg["door"])]
	for sp in D["sprites"]:
		sp.visible = false
	D["shown"] = -1
	if idx != _yg["f"]:
		var step: Array = drop[idx]
		var bars: Array = _yg["bars"]
		for j in bars.size():
			var n: Sprite2D = bars[j]
			n.visible = j < step.size()
			if n.visible:
				_yard_pic(n, _yg["pics"], step[j])
	for n in _yg["arch"]:
		n.visible = lit
	var slam: Sprite2D = _yg["slam"]
	slam.visible = sf >= 0
	if sf >= 0:
		_yard_pic(slam, _yg["pics"], _yg["slam_at"][sf])
	_yg["f"] = idx
	_yg["slam_f"] = sf
	_yg["lit"] = lit
	_yg["lights"].queue_redraw()
	return sf >= 0 and sf < int(T["shake_frames"])


## (risen again: the plain look's gate, its mark dark)
func _yard_put_away() -> void:
	for n in _yg["bars"]:
		n.visible = false
	for n in _yg["arch"]:
		n.visible = false
	_yg["slam"].visible = false
	_yg["f"] = -1
	_yg["slam_f"] = -1
	_yg["lit"] = false
	_yg["lights"].queue_redraw()


## What the gate gives off, added over the dark (render.ts propLit, px.ts drawLights): the mark's fire while it is alight; the
## slam's flash on its first frames.
func _draw_yard_lights() -> void:
	var L: Node2D = _yg["lights"]
	var shown: Array = []
	if _yg["lit"]:
		shown.append_array(_yg["arch_at"])
	if _yg["slam_f"] >= 0:
		shown.append(_yg["slam_at"][_yg["slam_f"]])
	for q in shown:
		var p: Dictionary = _yg["pics"][q[0]]
		for l in p["lights"]:
			var at := (Vector2(float(q[1]), float(q[2])) + Vector2(float(l["x"]), float(l["y"]))) * 2.0
			var r := float(l["r"]) * 2.0
			L.draw_texture_rect(Glow.tex(), Rect2(at.x - r, at.y - r, r * 2.0, r * 2.0), false, Glow.tint(l))


## A chest opened: shown standing open (look's `props`).
func prop_opened(i: int) -> void:
	if anew != null:
		anew.prop_opened(i)
		return
	if _format == 2:
		show_variant("prop%d" % i, 1.0)
		return
	var q: Dictionary = _props.get(i, {})
	if not q.has("node") or q.get("open") == null:
		return
	var o: Array = q["open"]
	var s: Sprite2D = q["node"]
	var at := Vector2(float(o[1]), float(o[2])) * 2.0
	var dd := float(o[3])
	_pic_on(s, o[0])
	s.position = Vector2(at.x, dd * HH)
	s.offset.y += at.y - dd * HH


## A barrel or an urn broken: gone from where it stood, its leavings lying on the floor.
func prop_broken(i: int) -> void:
	if anew != null:
		anew.prop_broken(i)
		return
	if _format == 2:
		show_variant("prop%d" % i, 1.0)
		return
	var q: Dictionary = _props.get(i, {})
	if q.has("node"):
		q["node"].visible = false
	if q.get("broken") == null:
		return
	var b: Array = q["broken"]
	var s := Sprite2D.new()
	s.texture = _sheet
	s.region_enabled = true
	s.centered = false
	_pic_on(s, b[0])
	s.position = Vector2(float(b[1]), float(b[2])) * 2.0
	flat_layer.add_child(s)


## The stairwell opened at its place `k`: what lay there gone down it (game.ts openStair).
func stair_opened(k: int) -> void:
	if anew != null:
		anew.stair_opened(k)
		return
	for s in _under.get(k, []):
		if is_instance_valid(s):
			s.visible = false


func _pic_on(s: Sprite2D, key: String) -> void:
	var p: Dictionary = _pics[key]
	if p.has("sheet"):
		s.texture = p["sheet"]
	s.region_rect = p["rect"]
	s.offset = -p["anchor"]


## THE MOVES' LIGHTS IN THE DARK (the game's `c.spot`, render.ts spot, as render/act1_fx gives them): a hole cut in the dark
## for this frame round a point of the screen (`at`, game pixels), `r` across its half and 0.62 of that up and down, as strong
## as `a`. Asked for afresh every frame by whatever shines (perils.gd); no more than SPOTS_MOST at once.
func spot(at: Vector2, r: float, a: float) -> void:
	if anew != null:
		return
	if _dark == null or a <= 0.0 or r <= 0.0 or _spots_at.size() >= SPOTS_MOST:
		return
	_spots_at.append(at * 2.0)
	_spots_rs.append(Vector2(r * 2.0, minf(a, 1.0)))


## The frame's spots handed to the dark, and the list begun again.
func _send_spots() -> void:
	if _dark == null:
		return
	var n := _spots_at.size()
	if n > 0 or _spots_were > 0:
		_spots_at.resize(SPOTS_MOST)
		_spots_rs.resize(SPOTS_MOST)
		var m: ShaderMaterial = _dark.material
		m.set_shader_parameter("spot_n", n)
		m.set_shader_parameter("spot_at", _spots_at)
		m.set_shader_parameter("spot_rs", _spots_rs)
	_spots_were = n
	_spots_at = PackedVector2Array()
	_spots_rs = PackedVector2Array()


func _process(dt: float) -> void:
	if anew != null:
		return
	_t += dt
	_send_spots()
	if not _stills.is_empty():
		_near_now.call_deferred()
	if _format == 2:
		_stream_blocks(dt)
		_run2()
		_step_plays(dt)
		_see_through2(dt)
		_wall_windows(dt)
		if _dark != null and _hero != null:
			_dark.material.set_shader_parameter("hero", _hero.position)
		return
	_step_keep(dt)
	for a in _anim:
		var frames: Array = a["frames"]
		var i := 0
		var u: float = _t - a["t0"]
		if a["secs"] != null:
			var secs: Array = a["secs"]
			var total := 0.0
			for s in secs:
				total += float(s)
			u = fposmod(u, total)
			while i < secs.size() - 1 and u >= float(secs[i]):
				u -= float(secs[i])
				i += 1
		else:
			i = posmod(int(floorf(u * a["fps"])), frames.size())
		var p: Dictionary = _pics[frames[i]]
		a["node"].region_rect = p["rect"]
		a["node"].offset = Vector2(-p["anchor"].x, a["dy"] - p["anchor"].y)
	if _dark != null and _hero != null:
		_dark.material.set_shader_parameter("hero", _hero.position)
	if _grade != null and _hero != null:
		_grade.material.set_shader_parameter("hero", _hero.position)
	_step_warp(dt)
	if _hero != null and data.has("zones"):
		_step_zone(_hero.world)
		if _zone["yard"] and not _see.is_empty():
			_see_through(_hero.world)
	_see_through2(dt)


func draw_still(c: CanvasItem, items: Array, fog := PackedByteArray()) -> void:
	for i in items.size():
		var it: Array = items[i]
		if i < fog.size() and fog[i] != 0:
			continue
		var p: Dictionary = _pics[it[0]]
		var r: Rect2 = p["rect"]
		c.draw_texture_rect_region(_sheet, Rect2(it[1] - p["anchor"], r.size), r)


# --- the dark and its lights ---

## (NIGHT: the grade multiplied in, white (nothing) in the hero's own light, as much of his pool as GRADE_POOL)
const GRADE_POOL := 0.6
const GRADE_SHADER := """
shader_type canvas_item;
render_mode blend_mul;
uniform vec2 origin;
uniform vec2 extent;
uniform vec2 hero;
uniform float pool = 1.0;
void fragment() {
	vec2 world = origin + UV * extent;
	vec2 d = (world - hero) / vec2(pool, pool * 0.62);
	float cut = 1.0 - smoothstep(0.35, 1.0, clamp(length(d), 0.0, 1.0));
	vec3 c = texture(TEXTURE, UV).rgb;
	COLOR = vec4(mix(c, vec3(1.0), cut), 1.0);
}
"""
const DARK_SHADER := """
shader_type canvas_item;
uniform vec2 origin;
uniform vec2 extent;
uniform vec2 hero;
uniform float pool;
uniform float dark_a = 0.8;
uniform float lift = 0.0;
uniform vec2 l0;
uniform vec2 l1;
uniform vec2 l2;
uniform int spot_n = 0;
uniform vec2 spot_at[96];
uniform vec2 spot_rs[96];
void fragment() {
	vec2 world = origin + UV * extent;
	vec2 d = (world - hero) / vec2(pool, pool * 0.62);
	float k = clamp(length(d), 0.0, 1.0);
	float cut = 1.0 - smoothstep(0.35, 1.0, k);
	vec4 c = texture(TEXTURE, UV);
	float a = c.a * dark_a * (1.0 - cut);
	// (floor 2: the sky's own light over a courtyard's far walls, above the line `up` over them)
	if (lift > 0.0 && world.x >= l0.x && world.x <= l2.x) {
		float ly = world.x <= l1.x ? mix(l0.y, l1.y, (world.x - l0.x) / max(1.0, l1.x - l0.x)) : mix(l1.y, l2.y, (world.x - l1.x) / max(1.0, l2.x - l1.x));
		if (world.y <= ly) {
			a *= 1.0 - lift;
		}
	}
	// (the moves' lights: each a hole round its point, as the lights of the place are cut)
	for (int i = 0; i < 96; i++) {
		if (i >= spot_n) {
			break;
		}
		vec2 q = (world - spot_at[i]) / vec2(spot_rs[i].x, spot_rs[i].x * 0.62);
		a *= 1.0 - spot_rs[i].y * (1.0 - smoothstep(0.3, 1.0, clamp(length(q), 0.0, 1.0)));
	}
	COLOR = vec4(c.rgb, a);
}
"""


## Put the place's dark over it: its veil with every light's hole cut, the hero's pool cut round him as he goes, the glows
## added over it. `hero_pool`: the hero's pool's radius, game px (render.ts: 165 in the dungeon, 170 in town).
func lighting(root: Node2D, hero: Node2D, hero_pool: float) -> Node:
	if anew != null:
		return null
	if TOWN_EDGE and place in ["town", "rim"]:
		_town_edge(root)
	if _format == 2:
		return _lighting2(root, hero, hero_pool)
	var D := dark1()
	if D.is_empty():
		return null
	var a: float = D["a"]
	var col: Color = D["col"]
	var glows: Array = D["glows"]
	var fires: Array = D["fires"]
	var lo: Vector2 = D["lo"]
	var w: int = D["w"]
	var h: int = D["h"]
	var alpha: PackedFloat32Array = D["alpha"]
	var whole: PackedFloat32Array = D["whole"]
	var bytes: PackedByteArray = D["bytes"]
	var img := Image.create_from_data(w, h, false, Image.FORMAT_RGBA8, bytes)
	_dark_img = img
	_dark_lo = lo
	_dark_a = a
	_dark = Sprite2D.new()
	_dark.texture = ImageTexture.create_from_image(img)
	_dark.centered = false
	_dark.position = lo * 2.0
	_dark.scale = Vector2.ONE * DARK_GRAIN * 2.0
	_dark.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_dark.z_index = 50
	var mat := ShaderMaterial.new()
	mat.shader = Shader.new()
	mat.shader.code = DARK_SHADER
	mat.set_shader_parameter("origin", lo * 2.0)
	mat.set_shader_parameter("extent", Vector2(w, h) * DARK_GRAIN * 2.0)
	mat.set_shader_parameter("pool", hero_pool * 2.0)
	mat.set_shader_parameter("dark_a", a)
	_dark.material = mat
	root.add_child(_dark)
	_hero = hero
	if not _keep_nodes.is_empty():
		# (the dark's own material: the hero's light and the moves' lights cut it as they cut the dark)
		_keep_veil(root, alpha, whole, lo, w, h, a, col, mat)
	# (NIGHT: the moon's blue over all the place, multiplied in, but not where its fires burn: night.gd)
	var grade = Night.grade(place)
	if grade != null:
		_night_grade(root, grade, fires, lo, w, h, hero_pool)
	# the glows, added over the dark
	var tex := _glow_texture()
	for g in glows:
		var s := Sprite2D.new()
		s.texture = tex
		s.material = _add
		s.position = g[0] * 2.0
		s.scale = Vector2(1.0, 0.62) * (g[1] * 2.0 * 2.0 / 128.0)
		s.modulate = Color(g[3]) if g[3] != null else Color(1, 1, 1)
		s.modulate.a = clampf(g[2], 0.0, 1.0)
		s.z_index = 51
		root.add_child(s)
		_glows1.append(s)
		if not _keep_nodes.is_empty() and _keep_light(g[0]):
			_keep_glows.append([s, s.modulate.a])
		# (a glow is not seen until the tile it is over has been)
		if _fogged:
			var gp: Vector2 = g[0]
			_fog_sprite1(s, _tile_at1(gp.x, gp.y + 8.0))
	return null


## THE DARK'S PICTURE, worked out (`lighting`'s own, kept apart so that check_dark_fast.gd can hold it beside the old one):
## {a, col, holes, glows, fires, lo, w, h, alpha, whole, bytes}; {} where the place is not dark.
func dark1() -> Dictionary:
	var dk: Dictionary = data.get("dark", {"a": 0.0, "rgb": [0, 0, 0]})
	var a: float = dk["a"]
	if a <= 0.0:
		return {}
	var rgb: Array = dk["rgb"]
	var col := Color(rgb[0] / 255.0, rgb[1] / 255.0, rgb[2] / 255.0)
	# (every light there is: the look's own, and those the burning pictures carry where they stand)
	var holes: Array = []
	var glows: Array = []
	var fires: Array = []  # (the holes of every light but the look's own: its fires, for the night's grade)
	for l in data.get("lights", []):
		if l.get("of", "") == "ring":
			continue
		(holes if l["type"] == "hole" else glows).append([Vector2(l["x"], l["y"]), float(l["r"]), float(l["a"]), l.get("color")])
		if l["type"] == "hole" and not str(l.get("of", "")) in ["look", "moon"]:
			fires.append(holes[-1])
	var carried: Dictionary = data.get("pic_lights", {})
	for it in data["items"]:
		var f: Array = it["frames"]
		if f.is_empty() or not carried.has(f[0]):
			continue
		for pl in carried[f[0]]:
			var at := Vector2(float(it["x"]) + float(pl[0]), float(it["y"]) + float(pl[1]))
			holes.append([at, float(pl[2]) * 2.0, float(pl[3]), null])
			glows.append([at, float(pl[2]), float(pl[3]), pl[4]])
			fires.append(holes[-1])
	# (the dark's picture: over the whole place and a margin, a quarter of a game pixel to its pixel)
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	for it in data["items"]:
		var p := Vector2(it["x"], it["y"])
		lo = lo.min(p)
		hi = hi.max(p)
	lo -= Vector2(400, 600)
	hi += Vector2(400, 300)
	var w := int(ceil((hi.x - lo.x) / DARK_GRAIN))
	var h := int(ceil((hi.y - lo.y) / DARK_GRAIN))
	var alpha := PackedFloat32Array()
	alpha.resize(w * h)
	alpha.fill(1.0)
	if f2_sky and is_floor2():
		_veil_to_cover(alpha, lo, w, h)
	# (F2_KEEP: the dark as it would be over the main building whole: all of it, but for the lights inside it)
	var whole := PackedFloat32Array()
	if not _keep_nodes.is_empty():
		whole.resize(w * h)
		whole.fill(1.0)
		for hole in holes:
			if not _keep_light(hole[0]):
				_cut_hole(whole, hole, lo, w, h)
	var boxes: Array = []
	for hole in holes:
		var c: Vector2 = (hole[0] - lo) / DARK_GRAIN
		var rx: float = hole[1] / DARK_GRAIN
		var ry: float = hole[1] * 0.62 / DARK_GRAIN
		var strength: float = clampf(hole[2], 0.0, 1.0)
		_cut1(alpha, boxes, c.x, c.y, rx, ry, strength, w, h)
	var r8 := int(col.r * 255.0)
	var g8 := int(col.g * 255.0)
	var b8 := int(col.b * 255.0)
	var bytes: PackedByteArray
	if f2_sky and is_floor2():
		# (floor 2's veil laid to its cover touches every dot: each written, as it always was)
		bytes = PackedByteArray()
		bytes.resize(w * h * 4)
		for i in w * h:
			bytes[i * 4] = r8
			bytes[i * 4 + 1] = g8
			bytes[i * 4 + 2] = b8
			bytes[i * 4 + 3] = int(clampf(alpha[i], 0.0, 1.0) * 255.0)
	else:
		# (DARK FAST: every dot the dark's colour at the alpha 1.0 gives; then only the dots a hole's box covers written from
		# their alpha, the only ones it can have changed: the same bytes, written in far fewer steps)
		bytes = _fill4(r8, g8, b8, int(clampf(1.0, 0.0, 1.0) * 255.0), w * h)
		_span_bytes(bytes, alpha, w, boxes, 1.0)
	return {"a": a, "col": col, "holes": holes, "glows": glows, "fires": fires, "lo": lo, "w": w, "h": h, "alpha": alpha, "whole": whole, "bytes": bytes}


## (DARK FAST) One light's hole cut in `alpha` as `lighting` always cut it (the same sums in the same order, so the same floats): but
## each row's own part worked out once, and on each row only the dots that can be inside the hole's ellipse visited (the hole's
## ellipse is |x - cx| < rx * sqrt(1 - dy²): a dot or two more each side is looked at, and each still asked k < 1 as before). The
## rows' spans (y, x0, x1) kept in `spans` for the bytes after.
static func _cut1(alpha: PackedFloat32Array, spans: Array, cx: float, cy: float, rx: float, ry: float, strength: float, w: int, h: int) -> void:
	var x_lo := maxi(0, floori(cx - rx))
	var x_hi := mini(w, ceili(cx + rx) + 1)
	for y in range(maxi(0, floori(cy - ry)), mini(h, ceili(cy + ry) + 1)):
		var dy := (y - cy) / ry
		var dy2 := dy * dy
		if dy2 > 1.0:
			# (no dot of this row is inside: k is at least |dy|; the old loop wrote none of them)
			continue
		var half := rx * sqrt(1.0 - dy2)
		var x0 := maxi(x_lo, floori(cx - half) - 1)
		var x1 := mini(x_hi, ceili(cx + half) + 2)
		var row := y * w
		for x in range(x0, x1):
			var dx := (x - cx) / rx
			var k := sqrt(dx * dx + dy2)
			if k >= 1.0:
				continue
			alpha[row + x] *= 1.0 - strength * (1.0 - smoothstep(0.3, 1.0, k))
		spans.append([y, x0, x1])


## (DARK FAST) The same for a look of format 2's holes (its pool: solid to half way out, 0.7 there, none at its edge).
static func _cut2(alpha: PackedFloat32Array, spans: Array, cx: float, cy: float, rx: float, ry: float, strength: float, w: int, h: int) -> void:
	var x_lo := maxi(0, floori(cx - rx))
	var x_hi := mini(w, ceili(cx + rx) + 1)
	for y in range(maxi(0, floori(cy - ry)), mini(h, ceili(cy + ry) + 1)):
		var dy := (y - cy) / ry
		var dy2 := dy * dy
		if dy2 > 1.0:
			continue
		var half := rx * sqrt(1.0 - dy2)
		var x0 := maxi(x_lo, floori(cx - half) - 1)
		var x1 := mini(x_hi, ceili(cx + half) + 2)
		var row := y * w
		for x in range(x0, x1):
			var dx := (x - cx) / rx
			var k := sqrt(dx * dx + dy2)
			if k >= 1.0:
				continue
			var pool := 1.0 - 0.6 * k if k < 0.5 else 1.4 * (1.0 - k)
			alpha[row + x] *= 1.0 - strength * clampf(pool, 0.0, 1.0)
		spans.append([y, x0, x1])


## (DARK FAST) The alpha bytes of the dots of each span (y, x0, x1), from `alpha` times `a`, as the whole loop wrote them:
## int(clampf(a * alpha[i], 0, 1) * 255). Every dot a hole changed lies in one of its spans.
static func _span_bytes(bytes: PackedByteArray, alpha: PackedFloat32Array, w: int, spans: Array, a: float) -> void:
	for sp in spans:
		var row: int = int(sp[0]) * w
		for x in range(int(sp[1]), int(sp[2])):
			var i := row + x
			bytes[i * 4 + 3] = int(clampf(a * alpha[i], 0.0, 1.0) * 255.0)


## (DARK FAST) `n` dots of the colour (r, g, b, a8), four bytes each: the pattern doubled till it is long enough.
static func _fill4(r8: int, g8: int, b8: int, a8: int, n: int) -> PackedByteArray:
	var out := PackedByteArray([r8, g8, b8, a8])
	if n <= 0:
		return PackedByteArray()
	while out.size() < n * 4:
		out.append_array(out)
	out.resize(n * 4)
	return out



## (NIGHT) The moon's blue `tint` multiplied over the place under its dark (what is black stays black), each fire's hole cut in it
## as its light is in the dark: the dark's grain, from `lo`, `w` by `h`.
func _night_grade(root: Node2D, tint: Color, fires: Array, lo: Vector2, w: int, h: int, hero_pool: float) -> void:
	var bytes := grade_bytes(tint, fires, lo, w, h)
	var s := Sprite2D.new()
	s.texture = ImageTexture.create_from_image(Image.create_from_data(w, h, false, Image.FORMAT_RGBA8, bytes))
	_night_grade_node(root, s, lo, w, h, hero_pool)


## (NIGHT) The grade's picture, worked out (kept apart for check_dark_fast.gd): the moon's `tint` where no fire burns, each fire's
## hole cut toward white.
func grade_bytes(tint: Color, fires: Array, lo: Vector2, w: int, h: int) -> PackedByteArray:
	var k := PackedFloat32Array()
	k.resize(w * h)
	k.fill(1.0)
	var boxes: Array = []
	for hole in fires:
		var c: Vector2 = (hole[0] - lo) / DARK_GRAIN
		var rx: float = hole[1] / DARK_GRAIN
		var ry: float = hole[1] * 0.62 / DARK_GRAIN
		var strength: float = clampf(hole[2], 0.0, 1.0)
		boxes.append([maxi(0, floori(c.x - rx)), maxi(0, floori(c.y - ry)), mini(w, ceili(c.x + rx) + 1), mini(h, ceili(c.y + ry) + 1)])
		for y in range(maxi(0, floori(c.y - ry)), mini(h, ceili(c.y + ry) + 1)):
			for x in range(maxi(0, floori(c.x - rx)), mini(w, ceili(c.x + rx) + 1)):
				var dx := (x - c.x) / rx
				var dy := (y - c.y) / ry
				var d := sqrt(dx * dx + dy * dy)
				if d >= 1.0:
					continue
				k[y * w + x] *= 1.0 - strength * (1.0 - smoothstep(0.3, 1.0, d))
	# (DARK FAST: every dot the colour k 1.0 gives; then only the dots a fire's box covers written from their k)
	var one := PackedFloat32Array([1.0])
	var c1 := Color(1, 1, 1).lerp(tint, clampf(one[0], 0.0, 1.0))
	var bytes := _fill4(int(c1.r * 255.0), int(c1.g * 255.0), int(c1.b * 255.0), 255, w * h)
	for box in boxes:
		for y in range(int(box[1]), int(box[3])):
			var row := y * w
			for x in range(int(box[0]), int(box[2])):
				var i := row + x
				var c := Color(1, 1, 1).lerp(tint, clampf(k[i], 0.0, 1.0))
				bytes[i * 4] = int(c.r * 255.0)
				bytes[i * 4 + 1] = int(c.g * 255.0)
				bytes[i * 4 + 2] = int(c.b * 255.0)
	return bytes


func _night_grade_node(root: Node2D, s: Sprite2D, lo: Vector2, w: int, h: int, hero_pool: float) -> void:
	s.centered = false
	s.position = lo * 2.0
	s.scale = Vector2.ONE * DARK_GRAIN * 2.0
	s.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	s.z_index = 49
	var mat := ShaderMaterial.new()
	mat.shader = Shader.new()
	mat.shader.code = GRADE_SHADER
	mat.set_shader_parameter("origin", lo * 2.0)
	mat.set_shader_parameter("extent", Vector2(w, h) * DARK_GRAIN * 2.0)
	mat.set_shader_parameter("pool", hero_pool * 2.0 * GRADE_POOL)
	if _hero != null:
		mat.set_shader_parameter("hero", _hero.position)
	s.material = mat
	s.name = "night_grade"
	root.add_child(s)
	_grade = s


func _glow_texture() -> GradientTexture2D:
	var g := Gradient.new()
	g.set_color(0, Color(1, 1, 1, 1))
	g.set_color(1, Color(1, 1, 1, 0))
	var t := GradientTexture2D.new()
	t.gradient = g
	t.fill = GradientTexture2D.FILL_RADIAL
	t.fill_from = Vector2(0.5, 0.5)
	t.fill_to = Vector2(1.0, 0.5)
	t.width = 128
	t.height = 128
	return t


# --- a look recorded from the game itself (tools/godot_record.mjs, "format": 2) ---

## (THE CULT'S GATES AT THE MAP'S EDGE) Every place in the recorded look moved `shift` tiles: on the screen by as much ((x - y) * 16,
## (x + y) * 8 game pixels), each depth by x + y, each wall's tile counted afresh on the floor it is laid in.
func _shift_all() -> void:
	var dx := float(shift.x - shift.y) * 16.0
	var dy := float(shift.x + shift.y) * 8.0
	var dd := float(shift.x + shift.y)
	var sw := int(data.get("w", 0))
	for run in data.get("ground", []):
		for e in run["list"]:
			if e is Array:
				e[1] = float(e[1]) + dx
				e[2] = float(e[2]) + dy
			elif e is Dictionary:
				e["x"] = float(e["x"]) + dx
				e["y"] = float(e["y"]) + dy
	for it in data.get("items", []):
		it["x"] = float(it["x"]) + dx
		it["y"] = float(it["y"]) + dy
		if it.get("d") != null:
			it["d"] = float(it["d"]) + dd
		for q in it.get("g", []):
			q[1] = float(q[1]) + dx
			q[2] = float(q[2]) + dy
		if it.has("wall"):
			var w: Array = it["wall"]
			w[0] = float(w[0]) + dx
			w[1] = float(w[1]) + dy
			w[2] = float(w[2]) + dd
			if w.size() > 3 and sw > 0 and shift_w > 0 and int(w[3]) >= 0:
				var t := int(w[3])
				w[3] = (t / sw + shift.y) * shift_w + (t % sw + shift.x)
	for g in data.get("glows", []):
		g[1] = float(g[1]) + dx
		g[2] = float(g[2]) + dy


## Lay the recorded place out: the ground's runs in the renderer's order on the floor's layer (a stretch of still pictures is
## one drawer; a run of pictures is a sprite of its own, in its place among them), then what stands, by depth.
func _ready2() -> void:
	# (where a state draws something on the ground after one of the ground's things, the drawers part there, so that it can
	# be put in its place)
	var split := {}
	for name in data.get("variants", {}):
		for f in data["variants"][name]["frames"]:
			for e in f["g"]:
				split[int(e[7])] = true
	var gi := 0
	for run in data["ground"]:
		var added: bool = int(run["op"]) == 1
		var pending: Array = []
		var first := gi
		for e in run["list"]:
			if e is Array:
				var key: String = str(e[0])
				var size := Vector2.ZERO
				var alpha := 1.0
				if e.size() >= 6:
					size = Vector2(e[4], e[5]) * 2.0
				if e.size() >= 4:
					alpha = float(e[3])
				if pending.is_empty():
					first = gi
				pending.append([key if _pics.has(key) else "", Vector2(e[1], e[2]) * 2.0, alpha, size])
				if split.has(gi) or pending.size() >= 400:
					_flush2(pending, added, first)
					pending = []
				gi += 1
				continue
			_flush2(pending, added, first)
			pending = []
			var s := _sprite2(e, added)
			if s != null:
				s.position = Vector2(e["x"], e["y"]) * 2.0
				floor_layer.add_child(s)
			_g_node.append(s)
			_g_at.append(-1)
			gi += 1
		_flush2(pending, added, first)
	for it in data["items"]:
		# (a run of still things at one depth side by side, the Pinewood's trees: one thing, its pictures drawn in their order)
		if it.has("g"):
			var grp := _Group.new()
			grp.look = self
			grp.parts = it["g"]
			grp.alpha.resize(grp.parts.size())
			grp.alpha.fill(1.0)
			grp.position = Vector2(float(it["x"]) * 2.0, float(it["d"]) * HH)
			_s_node.append(grp)
			_stand(grp)
			for k in grp.parts.size():
				var q: Array = grp.parts[k]
				_see_add(str(q[0]), Vector2(float(q[1]), float(q[2])) * 2.0, float(it["d"]), grp, k)
			continue
		var s := _sprite2(it, int(it.get("add", 0)) == 1)
		_s_node.append(s)
		if s == null:
			continue
		var at := Vector2(it["x"], it["y"]) * 2.0
		var d: float = it["d"]
		s.position = Vector2(at.x, d * HH)
		s.set_meta("dy", at.y - d * HH)
		_place2(s, _first2(it["f"]))
		_stand(s)
		# (one that moves too, where the game's `veil` is the rule: it is asked of whatever frame it shows; here, of its first)
		if ((it["f"] as Array).size() == 1 or _veiled()) and not it.has("wall") and not it.has("w"):
			_see_add(_first2(it["f"]), at, d, s, -1)
		if it.has("prop"):
			_props[int(it["prop"])] = {"node": s}
		if it.has("wall"):
			var w: Array = it["wall"]
			stands.add_wall(s, float(w[2]), Vector2(w[0], w[1]) * 2.0, int(w[3]) if w.size() > 3 else -1)
		# (THE WALLS STANDING WHOLE, a bit of them: seen through round him by an oval window, _wall_windows)
		if it.has("wb"):
			var pr: Dictionary = _pics[_first2(it["f"])]
			_wb.append({"node": s, "d": d, "box": Rect2(s.position + s.offset, (pr["rect"] as Rect2).size), "a": 0.0})
	_fog_begin()
	_see_pictures()
	if data.has("sky"):
		_make_sky(data["sky"])


## THE SKY (the Ledge Road's: render/outdoor.ts drawSky), behind everything and held to the screen (the look's `sky`).
func _make_sky(S: Dictionary) -> void:
	var layer := CanvasLayer.new()
	layer.layer = -10
	var sky := _Sky.new()
	sky.S = S
	sky.tex = Packed.pic(DIR + str(S["pic"]))
	if S.has("town"):
		sky.town = Packed.pic(DIR + str(S["town"]["pic"]))
		sky.town_x = float(S["town"]["x"])
	# (THE LEDGE ROAD'S LOOKOUTS, main.gd LOOKOUT_ART: the land and the town as each sees it, near its lip, and its drifting mist)
	for v in S.get("views", []):
		sky.views.append(v)
		sky.view_tex.append(Packed.pic(DIR + str(v["pic"])))
		sky.mist_tex.append(Packed.pic(DIR + str(v["mist"])) if v.has("mist") else null)
	layer.add_child(sky)
	add_child(layer)
	_sky_node = sky


## THE TOWN FAR BELOW in the Ledge Road's sky (the look's `sky.town`), for the eyrie's film to lay where it is seen
## (act1/quest610.gd _frame_town): the sky's node, or null where this look's sky has no town.
func sky_town() -> Node2D:
	if _sky_node == null or not ("town_x" in _sky_node) or _sky_node.town == null:
		return null
	return _sky_node


## Whether the ground's own picture is painted at `p` (picture pixels of the place): its blocks' pixels, each block's read once
## into `imgs` (the caller's, let go of when done). Nothing painted is where the sky shows.
func ground_painted(p: Vector2, imgs: Dictionary) -> bool:
	if _blocks.is_empty():
		return false
	if _block_of.is_empty():
		for i in _blocks.size():
			var r0: Rect2 = _blocks[i]["rect"]
			_block_of[Vector2i(floori(r0.position.x / r0.size.x), floori(r0.position.y / r0.size.y))] = i
	var r: Rect2 = _blocks[0]["rect"]
	var k := Vector2i(floori(p.x / r.size.x), floori(p.y / r.size.y))
	if not _block_of.has(k):
		return false
	var i: int = _block_of[k]
	if not imgs.has(i):
		var b: Dictionary = _blocks[i]
		var tex: Texture2D = b["tex"] if b["tex"] != null else load(b["path"])
		var img: Image = tex.get_image() if tex != null else null
		if img != null and img.is_compressed():
			img.decompress()
		imgs[i] = img
	var im: Image = imgs[i]
	if im == null:
		return false
	var at := p - (_blocks[i]["rect"] as Rect2).position
	return im.get_pixel(clampi(int(at.x), 0, im.get_width() - 1), clampi(int(at.y), 0, im.get_height() - 1)).a > 0.5

var _block_of := {}


## WHAT IS SEEN WHEN (the look's `fog`): every thing that waits on a tile is not drawn until that tile has been seen
## (sight.gd calls `reveal` with the tiles newly seen).
func _fog_begin() -> void:
	var F: Dictionary = data.get("fog", {})
	if F.is_empty():
		return
	_fogged = true
	var g: Array = F["g"]
	for gi in mini(g.size(), _g_node.size()):
		var t := int(g[gi])
		if t < 0 or _g_node[gi] == null:
			continue
		if not _fog_g.has(t):
			_fog_g[t] = PackedInt32Array()
		_fog_g[t].append(gi)
		if _g_at[gi] < 0:
			_g_node[gi].set_meta("fog", true)
			_g_node[gi].visible = false
		else:
			_g_node[gi].fog[_g_at[gi]] = 1
	var st: Array = F["s"]
	var items: Array = data.get("items", [])
	for si in mini(st.size(), _s_node.size()):
		var t := int(st[si])
		# (A WALL'S HALVES WAIT TOGETHER. His words, 29 Nov 2026, on his iPhone, of floor 4: “Why are the walls flashing on and off
		# like that?” A wall whose candles flicker is recorded as two pieces taking turns over its 20 pictures; the recorder tied
		# only the piece shown first to the wall's tile, the other to none: where he had not yet been, one piece waited unseen
		# and the other showed, so the wall blinked. Floors 4 and 5. Each piece now waits on its wall's own tile.)
		if t < 0 and shift == Vector2i.ZERO and si < items.size() and (items[si] as Dictionary).has("wall"):
			var w: Array = items[si]["wall"]
			if w.size() > 3 and int(w[3]) >= 0:
				t = int(w[3])
		if t < 0 or _s_node[si] == null:
			continue
		if not _fog_s.has(t):
			_fog_s[t] = PackedInt32Array()
		_fog_s[t].append(si)
		_s_node[si].set_meta("fog", true)
		_s_node[si].visible = false


## (a look of the first kind) The tile a thing stands on, by its place on the screen: a floor tile's and a wall's anchor is their
## tile's top corner, a thing that stands has its anchor on the ground under it.
func _tile1(it: Dictionary) -> int:
	# (a wall's top seen once the face of its wall is: wall_tops.py `seen_by`, the tile of that face)
	if it.has("seen_by"):
		var sb: Array = it["seen_by"]
		return _tile_at1((float(sb[0]) - float(sb[1])) * 16.0, (float(sb[0]) + float(sb[1])) * 8.0)
	return _tile_at1(float(it["x"]), float(it["y"]))


func _tile_at1(x: float, y: float) -> int:
	var wx := (x / 16.0 + y / 8.0) / 2.0
	var wy := (y / 8.0 - x / 16.0) / 2.0
	var w: int = int(data.get("w", 0))
	if w <= 0:
		w = _width1()
	var tx := floori(wx + 0.01)
	var ty := floori(wy + 0.01)
	if tx < 0 or ty < 0 or tx >= w:
		return -1
	return ty * w + tx


## (a look of the first kind does not say how wide its level is: the floor's layout does)
func _width1() -> int:
	var path := "res://assets/%s/layout.json" % place
	if not data.has("_w"):
		data["_w"] = int(JSON.parse_string(Packed.text(path))["w"]) if Packed.has(path) else 0
	return int(data["_w"])


## A sprite not drawn until its tile has been seen: by its own strength alone, so that what else shows and hides it (a door's
## steps, the yard's zones, a wall's fading) goes on as it does.
func _fog_sprite1(s: CanvasItem, tile: int) -> void:
	if tile < 0:
		return
	s.self_modulate.a = 0.0
	if not _fog1.has(tile):
		_fog1[tile] = []
	_fog1[tile].append([0, s])


## Whether a place on the floor has been seen (for what others draw there: the traps).
func seen_at(p: Vector2) -> bool:
	return sight == null or sight.seen_at(p)


## These tiles have been seen: what waited on them is drawn.
func reveal(tiles: PackedInt32Array) -> void:
	if not _fogged:
		return
	var redraw := {}
	for t in tiles:
		if _fog1.has(t):
			for e in _fog1[t]:
				if int(e[0]) == 0:
					if is_instance_valid(e[1]):
						e[1].self_modulate.a = 1.0
				else:
					e[1].fog[int(e[2])] = 0
					redraw[e[1]] = true
			_fog1.erase(t)
		if _fog_g.has(t):
			for gi in _fog_g[t]:
				var node = _g_node[gi]
				if _g_at[gi] < 0:
					node.set_meta("fog", false)
					node.visible = not node.get_meta("hid", false) and not node.get_meta("blank", false)
				else:
					node.fog[_g_at[gi]] = 0
					redraw[node] = true
			_fog_g.erase(t)
		if _fog_s.has(t):
			for si in _fog_s[t]:
				var node: Node2D = _s_node[si]
				node.set_meta("fog", false)
				node.visible = not node.get_meta("hid", false) and not node.get_meta("blank", false)
			_fog_s.erase(t)
		if _fog_glow.has(t):
			for n in _fog_glow[t]:
				n.set_meta("fog", false)
				n.visible = not n.get_meta("hid", false)
			_fog_glow.erase(t)
	for node in redraw:
		node.queue_redraw()


func reveal_all() -> void:
	var tiles := PackedInt32Array()
	for t in _fog1:
		tiles.append(t)
	for t in _fog_g:
		tiles.append(t)
	for t in _fog_s:
		if not _fog_g.has(t):
			tiles.append(t)
	for t in _fog_glow:
		if not _fog_g.has(t) and not _fog_s.has(t):
			tiles.append(t)
	reveal(tiles)


## A stretch of still pictures of the ground, as one drawer.
func _flush2(items: Array, added: bool, _first := 0) -> void:
	if items.is_empty():
		return
	var drawer := _Still2.new()
	_stills.append(drawer)
	drawer.look = self
	drawer.items = items
	drawer.gone.resize(items.size())
	drawer.fog.resize(items.size())
	if added:
		drawer.material = _add
	floor_layer.add_child(drawer)
	for i in items.size():
		_g_node.append(drawer)
		_g_at.append(i)
		var p: Dictionary = _pics.get(items[i][0], {})
		if p.has("block"):
			_blocks[int(p["block"])]["drawers"][drawer] = true


func draw_still2(c: CanvasItem, items: Array, gone: PackedByteArray, fog: PackedByteArray) -> void:
	for i in items.size():
		var it: Array = items[i]
		if it[0] == "" or gone[i] != 0 or fog[i] != 0:
			continue
		var p: Dictionary = _pics[it[0]]
		var r: Rect2 = p["rect"]
		var tex: Texture2D = _blocks[int(p["block"])]["tex"] if p.has("block") else p["sheet"]
		if tex == null:
			continue
		var size: Vector2 = it[3] if it[3] != Vector2.ZERO else r.size
		if _near != Rect2() and not _near.intersects(Rect2(it[1], size)):
			continue
		c.draw_texture_rect_region(tex, Rect2(it[1], size), r, Color(1, 1, 1, it[2]))


## THE FRAME MADE LIGHTER (docs/audit/2026-12-23/frame/NUMBERS.md): a stretch of the ground's still pictures is one drawing as wide
## as the place, so all of it was sent to the screen every frame, wherever he was. Now only what lies within NEAR_ON of the screen is in
## it, drawn again when the screen comes to the edge of that. Asked once a frame after all else has moved, the camera too
## (deferred: a cut of the camera is seen in the frame it is made).
const NEAR_ON := 384.0
var _near := Rect2()
var _stills: Array = []


func _near_now() -> void:
	if _stills.is_empty() or not is_instance_valid(_stills[0]) or not _stills[0].is_inside_tree():
		return
	var c: CanvasItem = _stills[0]
	var view: Rect2 = c.get_global_transform_with_canvas().affine_inverse() * c.get_viewport_rect()
	if _near.encloses(view.grow(8.0)):
		return
	_near = view.grow(NEAR_ON)
	for s in _stills:
		if is_instance_valid(s):
			s.queue_redraw()


## The first of a run's pictures that is one.
func _first2(frames: Array) -> String:
	for f in frames:
		if str(f) != "" and _pics.has(str(f)):
			return str(f)
	return ""


## A sprite for one recorded thing ({f, fps, a, w, h}): its picture, how solid, its size if it is drawn at another than its
## own; one with a run of pictures goes on the list of those that play.
func _sprite2(e: Dictionary, added: bool) -> Sprite2D:
	var frames: Array = e["f"]
	var key := _first2(frames)
	if key == "":
		return null
	var s := Sprite2D.new()
	s.region_enabled = true
	s.centered = false
	if added:
		s.material = _add
	s.modulate.a = float(e.get("a", 1.0))
	if e.has("w"):
		s.set_meta("size", Vector2(e["w"], e["h"]) * 2.0)
	s.set_meta("dy", 0.0)
	_place2(s, key)
	if frames.size() > 1:
		_anim.append({"node": s, "frames": frames, "fps": float(e.get("fps", 30.0)), "shown": key})
	return s


## Put a picture on a recorded thing's sprite: by its anchor, lifted to its depth's line (`dy`), stretched if it is drawn
## at a size not its own.
func _place2(s: Sprite2D, key: String) -> void:
	var p: Dictionary = _pics[key]
	s.texture = p["sheet"]
	s.region_rect = p["rect"]
	var r: Rect2 = p["rect"]
	if s.has_meta("size"):
		var size: Vector2 = s.get_meta("size")
		s.scale = Vector2(size.x / r.size.x, size.y / r.size.y)
		s.offset = Vector2(-p["anchor"].x, (float(s.get_meta("dy")) - p["anchor"].y) / maxf(s.scale.y, 0.0001))
	else:
		s.offset = Vector2(-p["anchor"].x, float(s.get_meta("dy")) - p["anchor"].y)


## The runs of pictures, each at its own pace (frame floor(t * fps) mod n; "" shows nothing).
## (THE FRAME MADE LIGHTER, docs/audit/2026-12-23/frame/NUMBERS.md: those of one pace change together, so each pace is asked once a frame whether
## it has come to its next picture, and only then each of its things)
var _paces := {}
var _paces_n := -1


func _run2() -> void:
	if _paces_n != _anim.size():
		_paces_n = _anim.size()
		_paces.clear()
		for a in _anim:
			(_paces.get_or_add(float(a["fps"]), [null, []])[1] as Array).append(a)
	for fps in _paces:
		var step := int(floorf(_t * fps))
		var pace: Array = _paces[fps]
		if pace[0] == step:
			continue
		pace[0] = step
		for a in pace[1]:
			var frames: Array = a["frames"]
			var key := str(frames[posmod(step, frames.size())])
			if key == a["shown"]:
				continue
			a["shown"] = key
			var s: Sprite2D = a["node"]
			if key == "" or not _pics.has(key):
				s.set_meta("blank", true)
				s.visible = false
				continue
			s.set_meta("blank", false)
			s.visible = not s.get_meta("hid", false) and not s.get_meta("fog", false)
			_place2(s, key)


## The recorded dark: its veil with every hole cut (each an ellipse r by ry, its own strength), the hero's pool cut round him
## as he goes (the shader), and the glows, the game's own pictures of them, added over it.
func _lighting2(root: Node2D, hero: Node2D, hero_pool: float) -> Node:
	# (him, for what is seen through as he goes behind it, whether or not the place is dark)
	_hero = hero
	var dk: Dictionary = data.get("dark", {"a": 0.0, "rgb": [0, 0, 0]})
	var a: float = dk["a"]
	var glows_root := Node2D.new()
	glows_root.z_index = 51
	root.add_child(glows_root)
	_glow_root = glows_root
	for g in data.get("glows", []):
		var key := str(g[0])
		if not _pics.has(key):
			_glow_at.append(null)
			continue
		var p: Dictionary = _pics[key]
		var s := Sprite2D.new()
		s.texture = p["sheet"]
		s.region_enabled = true
		s.region_rect = p["rect"]
		s.material = _add
		s.position = Vector2(g[1], g[2]) * 2.0
		s.scale = Vector2(float(g[3]) * 2.0 / p["rect"].size.x, float(g[4]) * 2.0 / p["rect"].size.y)
		s.modulate.a = clampf(float(g[5]), 0.0, 1.0)
		s.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
		glows_root.add_child(s)
		_glow_nodes.append(s)
		_glow_at.append(s)
	if _fogged:
		var gl: Array = data["fog"].get("glows", [])
		var k := 0
		for g in data.get("glows", []):
			if not _pics.has(str(g[0])):
				continue
			var t := int(gl[k]) if k < gl.size() else -1
			if t >= 0 and k < _glow_nodes.size():
				if not _fog_glow.has(t):
					_fog_glow[t] = []
				_fog_glow[t].append(_glow_nodes[k])
				_glow_nodes[k].set_meta("fog", true)
				_glow_nodes[k].visible = false
			k += 1
	var D := dark2()
	if D.is_empty():
		return glows_root
	var lo: Vector2 = D["lo"]
	var w: int = D["w"]
	var h: int = D["h"]
	var bytes: PackedByteArray = D["bytes"]
	var img := Image.create_from_data(w, h, false, Image.FORMAT_RGBA8, bytes)
	_dark = Sprite2D.new()
	_dark.texture = ImageTexture.create_from_image(img)
	_dark.centered = false
	_dark.position = lo * 2.0
	_dark.scale = Vector2.ONE * DARK_GRAIN * 2.0
	_dark.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	_dark.z_index = 50
	var mat := ShaderMaterial.new()
	mat.shader = Shader.new()
	mat.shader.code = DARK_SHADER
	mat.set_shader_parameter("origin", lo * 2.0)
	mat.set_shader_parameter("extent", Vector2(w, h) * DARK_GRAIN * 2.0)
	mat.set_shader_parameter("pool", hero_pool * 2.0)
	_dark.material = mat
	root.add_child(_dark)
	_hero = hero
	return glows_root


## THE DARK'S PICTURE OF A LOOK OF FORMAT 2, worked out (`_lighting2`'s own, kept apart for check_dark_fast.gd): {a, col, lo, w, h,
## alpha, bytes}; {} where the place is not dark.
func dark2() -> Dictionary:
	var dk: Dictionary = data.get("dark", {"a": 0.0, "rgb": [0, 0, 0]})
	var a: float = dk["a"]
	if a <= 0.0:
		return {}
	var rgb: Array = dk["rgb"]
	var col := Color(rgb[0] / 255.0, rgb[1] / 255.0, rgb[2] / 255.0)
	# (the dark's picture: over the whole place and a margin, a quarter of a game pixel to its pixel)
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	for it in data["items"]:
		var q := Vector2(it["x"], it["y"])
		lo = lo.min(q)
		hi = hi.max(q)
	if lo.x == INF:
		lo = Vector2.ZERO
		hi = Vector2.ZERO
	lo -= Vector2(400, 600)
	hi += Vector2(400, 300)
	var w := int(ceil((hi.x - lo.x) / DARK_GRAIN))
	var h := int(ceil((hi.y - lo.y) / DARK_GRAIN))
	var alpha := PackedFloat32Array()
	alpha.resize(w * h)
	alpha.fill(1.0)
	var boxes: Array = []
	for hole in data.get("holes", []):
		var c: Vector2 = (Vector2(hole[0], hole[1]) - lo) / DARK_GRAIN
		var rx: float = float(hole[2]) / DARK_GRAIN
		var ry: float = float(hole[3]) / DARK_GRAIN
		var strength: float = clampf(float(hole[4]), 0.0, 1.0)
		if rx <= 0.0 or ry <= 0.0:
			continue
		# (the game's pool: solid to half way out, 0.7 there, none at its edge: render.ts light)
		_cut2(alpha, boxes, c.x, c.y, rx, ry, strength, w, h)
	var r8 := int(col.r * 255.0)
	var g8 := int(col.g * 255.0)
	var b8 := int(col.b * 255.0)
	# (DARK FAST: every dot at the alpha 1.0 gives; then only the dots a hole's box covers written from their alpha)
	var one := PackedFloat32Array([1.0])
	var bytes := _fill4(r8, g8, b8, int(clampf(a * one[0], 0.0, 1.0) * 255.0), w * h)
	_span_bytes(bytes, alpha, w, boxes, a)
	return {"a": a, "col": col, "lo": lo, "w": w, "h": h, "alpha": alpha, "bytes": bytes}


## One of the look's STATES shown so far along (0 to 1): a way opening, a door swinging, a chest open ("variants" in a recorded
## look: what of the place is hidden and what is drawn in its stead, frame by frame). Nothing where the look has none of it.
## (THE SHAFT'S RIM, rim.gd) What stands with its anchor at `p` (game pixels, the look's own measure: x = (wx - wy) * 16, y = (wx + wy)
## * 8), hidden: what the Godot side draws in its place as it changes (the record stone, the trophies wall). How many.
## `for_good`: marked hidden too, so that the fog lifting off its tile does not show it again (reveal: the knight-captain's
## recorded picture at his post, act3/quest1620.gd CAPTAIN_CYAN).
func hide_stands_at(p: Vector2, tol := 0.75, for_good := false) -> int:
	var n := 0
	var items: Array = data.get("items", [])
	for si in mini(items.size(), _s_node.size()):
		var it: Dictionary = items[si]
		if it.has("g") or _s_node[si] == null:
			continue
		if Vector2(float(it["x"]), float(it["y"])).distance_to(p) <= tol:
			_s_node[si].visible = false
			if for_good:
				_s_node[si].set_meta("hid", true)
			n += 1
	return n


## (THE KING'S ENTRANCE, boss_cines/gking.gd) What stands or lies with its anchor at `p` (as hide_stands_at), its nodes, nothing done to them.
func stands_at(p: Vector2, tol := 0.75) -> Array:
	if anew != null and anew.has_method("stands_at"):
		return anew.stands_at(p, tol)
	var out: Array = []
	var items: Array = data.get("items", [])
	for si in mini(items.size(), _s_node.size()):
		var it: Dictionary = items[si]
		if it.has("g") or _s_node[si] == null:
			continue
		if Vector2(float(it["x"]), float(it["y"])).distance_to(p) <= tol:
			out.append(_s_node[si])
	return out


func show_variant(name: String, k: float) -> void:
	# (a place made solid shows its own: a way opening, a seal broken)
	if anew != null:
		anew.show_variant(name, k)
		return
	var V: Dictionary = data.get("variants", {})
	if not V.has(name):
		return
	_show_variant(name, V[name], k)


func has_variant(name: String) -> bool:
	if anew != null:
		return anew.has_variant(name)
	return data.get("variants", {}).has(name)


func _show_variant(name: String, v: Dictionary, k: float) -> void:
	var steps: Array = v["steps"]
	_show_step(name, v, clampi(roundi(k * (steps.size() - 1)), 0, steps.size() - 1))


## A state played by the clock (the warp's column of light on the waypoint: its frames at its own pace from `from` seconds in);
## once, and then it is gone; or round and round (`loop`).
func play_variant(name: String, from := 0.0, loop := false) -> void:
	if anew != null:
		anew.play_variant(name, from, loop)
		return
	var V: Dictionary = data.get("variants", {})
	if not V.has(name):
		return
	for p in _plays:
		if p["name"] == name:
			p["t"] = from
			return
	_plays.append({"name": name, "t": from, "loop": loop, "fps": float(V[name].get("fps", 20.0))})
	_step_plays(0.0)


func _step_plays(dt: float) -> void:
	var keep: Array = []
	for p in _plays:
		p["t"] += dt
		var v: Dictionary = data["variants"][p["name"]]
		var n: int = v["steps"].size()
		var i := int(floorf(p["t"] * p["fps"]))
		if i >= n and not p["loop"]:
			clear_variant(p["name"])
			continue
		_show_step(p["name"], v, posmod(i, n))
		keep.append(p)
	_plays = keep


## A state taken away again: what it put in is taken out, what it hid is shown.
func clear_variant(name: String) -> void:
	if anew != null:
		anew.clear_variant(name)
		return
	var was: Dictionary = _shown.get(name, {})
	if was.is_empty():
		return
	for n in was["nodes"]:
		if is_instance_valid(n):
			n.queue_free()
	for gi in was["hg"]:
		_hide_ground(int(gi), -1)
	for si in was["hs"]:
		_hide_stand(int(si), -1)
	for li in was.get("hl", []):
		_hide_hole(int(li), -1)
	for wi in was.get("hw", []):
		_hide_glow(int(wi), -1)
	_flush_dark()
	_shown.erase(name)


func _show_step(name: String, v: Dictionary, si: int) -> void:
	var fi := int(v["steps"][si])
	var was: Dictionary = _shown.get(name, {"frame": -1, "nodes": [], "hg": [], "hs": []})
	if int(was["frame"]) == fi:
		return
	# what the last frame of it put in is taken out, and what it hid is shown again
	for n in was["nodes"]:
		if is_instance_valid(n):
			n.queue_free()
	for gi in was["hg"]:
		_hide_ground(int(gi), -1)
	for si2 in was["hs"]:
		_hide_stand(int(si2), -1)
	for li in was.get("hl", []):
		_hide_hole(int(li), -1)
	for wi in was.get("hw", []):
		_hide_glow(int(wi), -1)
	var F: Dictionary = v["frames"][fi]
	var now := {"frame": fi, "nodes": [], "hg": F["hg"], "hs": F["hs"], "hl": F.get("hl", []), "hw": F.get("hw", [])}
	for gi in F["hg"]:
		_hide_ground(int(gi), 1)
	for si2 in F["hs"]:
		_hide_stand(int(si2), 1)
	# (the lights that are not there in it: a furnace gone out, a fire gone from a doorway)
	for li in now["hl"]:
		_hide_hole(int(li), 1)
	for wi in now["hw"]:
		_hide_glow(int(wi), 1)
	_flush_dark()
	# what it draws on the ground, each after the ground's thing it was drawn after (those after the same one in their order)
	var after_n := {}
	for e in F["g"]:
		var key := str(e[0])
		if not _pics.has(key):
			continue
		var s := Sprite2D.new()
		s.region_enabled = true
		s.centered = false
		if int(e[6]) == 1:
			s.material = _add
		s.modulate.a = float(e[3])
		if float(e[4]) != 0.0 or float(e[5]) != 0.0:
			s.set_meta("size", Vector2(e[4], e[5]) * 2.0)
		s.set_meta("dy", 0.0)
		_place2(s, key)
		s.position = Vector2(e[1], e[2]) * 2.0
		floor_layer.add_child(s)
		var after := int(e[7])
		var at := 0
		if after >= 0 and after < _g_node.size() and _g_node[after] != null:
			at = _g_node[after].get_index() + 1
		at += int(after_n.get(after, 0))
		after_n[after] = int(after_n.get(after, 0)) + 1
		floor_layer.move_child(s, mini(at, floor_layer.get_child_count() - 1))
		now["nodes"].append(s)
	for it in F["s"]:
		var s := _sprite2(it, int(it.get("add", 0)) == 1)
		if s == null:
			continue
		var p := Vector2(it["x"], it["y"]) * 2.0
		var d: float = it["d"]
		s.position = Vector2(p.x, d * HH)
		s.set_meta("dy", p.y - d * HH)
		_place2(s, _first2(it["f"]))
		_stand(s)
		now["nodes"].append(s)
	_shown[name] = now


## One of the ground's things hidden (by: 1) or shown again (-1): hidden while any state hides it.
func _hide_ground(gi: int, by: int) -> void:
	if gi < 0 or gi >= _g_node.size() or _g_node[gi] == null:
		return
	var key := "g%d" % gi
	var n: int = int(_hidden.get(key, 0)) + by
	_hidden[key] = n
	var node = _g_node[gi]
	if _g_at[gi] < 0:
		node.set_meta("hid", n > 0)
		node.visible = n <= 0 and not node.get_meta("fog", false) and not node.get_meta("blank", false)
	else:
		node.gone[_g_at[gi]] = 1 if n > 0 else 0
		node.queue_redraw()


func _hide_stand(si: int, by: int) -> void:
	if si < 0 or si >= _s_node.size() or _s_node[si] == null:
		return
	var key := "s%d" % si
	var n: int = int(_hidden.get(key, 0)) + by
	_hidden[key] = n
	_s_node[si].set_meta("hid", n > 0)
	_s_node[si].visible = n <= 0 and not _s_node[si].get_meta("fog", false) and not _s_node[si].get_meta("blank", false)


## One of the look's glows hidden (by: 1) or shown again (-1): hidden while any state hides it.
func _hide_glow(wi: int, by: int) -> void:
	if wi < 0 or wi >= _glow_at.size() or _glow_at[wi] == null:
		return
	var key := "w%d" % wi
	var n: int = int(_hidden.get(key, 0)) + by
	_hidden[key] = n
	var node: Node2D = _glow_at[wi]
	node.set_meta("hid", n > 0)
	node.visible = n <= 0 and not node.get_meta("fog", false)


## One of the holes the look's lights cut in the dark taken out (by: 1) or put back (-1): the dark's picture is made again
## there, once for all that changed (_flush_dark).
func _hide_hole(li: int, by: int) -> void:
	var holes: Array = data.get("holes", [])
	if li < 0 or li >= holes.size() or _dark_img == null:
		return
	var key := "l%d" % li
	var was: int = int(_hidden.get(key, 0))
	var n := was + by
	_hidden[key] = n
	if (was > 0) == (n > 0):
		return
	var hole: Array = holes[li]
	var c: Vector2 = (Vector2(hole[0], hole[1]) - _dark_lo) / DARK_GRAIN
	var rx: float = float(hole[2]) / DARK_GRAIN
	var ry: float = float(hole[3]) / DARK_GRAIN
	var r := Rect2i(floori(c.x - rx) - 1, floori(c.y - ry) - 1, ceili(rx * 2.0) + 3, ceili(ry * 2.0) + 3)
	_dark_dirty = r if _dark_dirty.size == Vector2i.ZERO else _dark_dirty.merge(r)


## The dark's picture made again where its holes changed: every hole still there that reaches into it, as it was first made.
func _flush_dark() -> void:
	if _dark_dirty.size == Vector2i.ZERO or _dark_img == null or _dark == null:
		return
	var w := _dark_img.get_width()
	var h := _dark_img.get_height()
	var r := _dark_dirty.intersection(Rect2i(0, 0, w, h))
	_dark_dirty = Rect2i()
	if r.size.x <= 0 or r.size.y <= 0:
		return
	var holes: Array = data.get("holes", [])
	var near: Array = []
	for i in holes.size():
		if int(_hidden.get("l%d" % i, 0)) > 0:
			continue
		var hole: Array = holes[i]
		var c: Vector2 = (Vector2(hole[0], hole[1]) - _dark_lo) / DARK_GRAIN
		var rx: float = float(hole[2]) / DARK_GRAIN
		var ry: float = float(hole[3]) / DARK_GRAIN
		if rx <= 0.0 or ry <= 0.0:
			continue
		if c.x + rx < r.position.x or c.x - rx > r.end.x or c.y + ry < r.position.y or c.y - ry > r.end.y:
			continue
		near.append([c, rx, ry, clampf(float(hole[4]), 0.0, 1.0)])
	var col := _dark_img.get_pixel(0, 0)
	for y in range(r.position.y, r.end.y):
		for x in range(r.position.x, r.end.x):
			var alpha := 1.0
			for q in near:
				var dx: float = (x - q[0].x) / q[1]
				var dy: float = (y - q[0].y) / q[2]
				var k := sqrt(dx * dx + dy * dy)
				if k >= 1.0:
					continue
				var pool := 1.0 - 0.6 * k if k < 0.5 else 1.4 * (1.0 - k)
				alpha *= 1.0 - q[3] * clampf(pool, 0.0, 1.0)
			_dark_img.set_pixel(x, y, Color(col.r, col.g, col.b, clampf(_dark_a * alpha, 0.0, 1.0)))
	_dark.texture.update(_dark_img)


# --- the open ground's blocks, fetched near him (render/outdoor.ts paints only the pieces near the screen) ---

## Every tenth of a second: the blocks on the screen fetched at once if they are not (no ground is ever seen missing), those
## round it in the background, and those far from it let go of (a phone holds a few dozen blocks, not the floor).
func _stream_blocks(dt: float) -> void:
	if _blocks.is_empty():
		return
	# (what was let go of, dropped once what drew it has drawn without it)
	for d in _dying:
		d["frames"] -= 1
	_dying = _dying.filter(func(d): return d["frames"] > 0)
	# (those asked for in the background that have come)
	for b in _blocks:
		if b["asked"] and b["tex"] == null and ResourceLoader.load_threaded_get_status(b["path"]) == ResourceLoader.THREAD_LOAD_LOADED:
			_block_in(b, ResourceLoader.load_threaded_get(b["path"]))
	_blocks_t -= dt
	if _blocks_t > 0.0:
		return
	_blocks_t = 0.1
	var view := _view_rect()
	if view.size == Vector2.ZERO:
		return
	var ahead := view.grow(BLOCK_AHEAD)
	var keep := view.grow(BLOCK_KEEP)
	for b in _blocks:
		var r: Rect2 = b["rect"]
		if b["tex"] == null:
			if r.intersects(view):
				_block_in(b, ResourceLoader.load_threaded_get(b["path"]) if b["asked"] else load(b["path"]))
			elif r.intersects(ahead) and not b["asked"]:
				ResourceLoader.load_threaded_request(b["path"])
				b["asked"] = true
		elif not r.intersects(keep):
			_dying.append({"tex": b["tex"], "frames": 3})
			b["tex"] = null
			b["asked"] = false
			for d in b["drawers"]:
				d.queue_redraw()


func _block_in(b: Dictionary, tex: Texture2D) -> void:
	b["tex"] = tex
	b["asked"] = false
	for d in b["drawers"]:
		d.queue_redraw()


## What the screen shows now, picture pixels of the place.
func _view_rect() -> Rect2:
	var vp := get_viewport()
	var cam := vp.get_camera_2d()
	if cam == null:
		return Rect2()
	var size := vp.get_visible_rect().size / cam.zoom
	return Rect2(cam.get_screen_center_position() - size / 2.0, size)


## How many of the ground's blocks are fetched now, of how many.
func blocks_in() -> Vector2i:
	var n := 0
	for b in _blocks:
		if b["tex"] != null:
			n += 1
	return Vector2i(n, _blocks.size())


# --- seen through (render.ts seeThrough, veil) ---

## WHAT STANDS BEHIND RAISED GROUND, CUT OFF BY IT (render.ts hide; hide_clip.gd): on a floor with ledges, each thing of the look
## that stands, at the place on the floor its item says (its screen x and its depth; a wall, its own tile, on the room's floor),
## left out where the raised ground before it would hide it. They stand still: worked out once, as the floor is laid out.
func clip_behind(map) -> void:
	if not HideClip.has_relief(map):
		return
	var n := 0
	var pairs: Array = []
	if _format == 2:
		for i in mini(data["items"].size(), _s_node.size()):
			if _s_node[i] is Sprite2D:
				pairs.append([_s_node[i], data["items"][i]])
	else:
		pairs = _stand1
	for p in pairs:
		var s: CanvasItem = p[0]
		var it: Dictionary = p[1]
		var w := Vector2.ZERO
		var lift := 0.0
		var tile := -1
		if it.has("wall") and (it["wall"] as Array).size() > 3:
			tile = int(it["wall"][3])
		elif str(it.get("kind", "")) == "wall":
			tile = _tile1(it)
		if tile >= 0:
			w = Vector2(tile % map.w + 0.5, tile / map.w + 0.5)
		else:
			if it.get("d") == null:
				continue
			var d := float(it["d"])
			var dif := float(it["x"]) / 16.0
			w = Vector2((d + dif) / 2.0, (d - dif) / 2.0)
			lift = map.lift_at(w.x, w.y)
		var pts := HideClip.blocks(map, w.x, w.y, lift)
		if not pts.is_empty():
			HideClip.apply(s, pts)
			n += 1
	clipped = n


## (for the checks: how many of the look's standing things are cut off behind raised ground)
var clipped := 0


## Whether this place's tall things go by the game's `veil` (floors 1 to 5 and the castle hall: big things, the hero alone) and not
## by its `seeThrough` (from floor 6 down, and the camp, whose pieces are the descent's kind: SEE_TALL, and the monsters in sight).
## (With SEE_ONE on, no place is veiled: every tall thing SEE_TALL high and more is put down, and opened by its window.)
func _veiled() -> bool:
	if see_one:
		return false
	return not place.begins_with("camp") and int(data.get("depth", 0)) < 6


## SEEN THROUGH THE SAME WAY ON EVERY FLOOR (his words, 6 Dec 2026: “And the walls go transparent differently in different levels”),
## OFF until his yes to its films. Today three rules: on floors 1 to 5 the walls fade in a wide band round him (stands.gd, faint 0.2),
## their big pieces drawn at 0.38 whole while he is behind them (`veil`); from floor 6 down, and in the camp, their walls are pictures
## of a piece (a cliff, a house, a stretch of wall) drawn at 0.38 whole, at once, while one covers him or a monster in sight
## (`seeThrough`); in the camp's houses a window round him (THE WALLS STANDING WHOLE, the web game's fix for its city, his word of
## 20 Oct 2026: “I just want that wall piece to go transparent when you walk behind it.”). With SEE_ONE on, one way on every floor,
## the last: ONE soft round window round him, the same on every floor, cut in everything of the place that stands in front of him
## (drawn after him: a wall, a cliff, a house, a tree, a piece, however many pictures it is drawn in), so that it is one oval across
## them all, never a square: ONE_RX either side of his feet, ONE_UP over them and ONE_DOWN below (over his head, and over the ground
## before him, where today's band fades the near walls), faint ONE_FAINT over its inner half, soft from there to its edge; and round the nearest monster in sight
## that is behind something, a smaller one, opened and shut over ONE_SECS. What stands behind him, and a back wall to him, whole.
## `--seeone=1` for its films.
const SEE_ONE := false
var see_one := SEE_ONE
## A WALL CUT AWAY SHOWS WHAT IS BEHIND IT (the places audit of 13 Dec 2026: floor 2's stepped black holes with the torches' glows
## floating in them, floor 19's black stepped blocks round the King's fight, floor 17's near wall one flat grey see-through slab),
## ON since 15 Dec 2026: shown its pictures (docs/audit/2026-12-15/cutaway/) and asked whether to switch it on, his pick: “Yes,
## switch it on (Recommended)”. `--cutawayclean=1` (or `0`) for a run (main.gd).
static var CUTAWAY_CLEAN := true


## THE TOWNS' EDGES (the places audit of 13 Dec 2026: the castle hall's floor ends in a straight up-and-down line beside the
## armourer, flat dark blue beyond; the Shaft's Rim's picture stops in straight lines along its south and east, plain black under
## them). ON since 15 Dec 2026: shown its pictures (docs/audit/2026-12-15/town-edge/) and asked whether to switch it on, his pick:
## “Yes, switch it on (Recommended)”. `--townedge=1` (or `0`) for a run (main.gd).
static var TOWN_EDGE := true
## (SEE_ONE: his window, picture px)
const ONE_RX := 250.0
const ONE_UP := 140.0
const ONE_DOWN := 240.0
const ONE_FAINT := 0.15
const ONE_SECS := 0.2
## (the monster's window, picture px, as the web game's for a man: 22 + 26 r game px across, 1.3 times as high; its middle over
## its feet)
const FOE_RX := 62.0
const FOE_RY := 80.0
const FOE_UP := 36.0
## (SEE_ONE) what of the place stands among the figures, by its instance id: {node, wall (its place in stands' walls, or -1), clip
## (the material it had: cut off behind raised ground), a, a2}; by cells of ONE_CELL picture px; those whose box is not known once
## (a door, a thing not drawn yet) asked each frame; those with the window on now
const ONE_CELL := 256.0
var _ow := {}
var _ow_cells := {}
var _ow_loose := {}
var _ow_on := {}
## (SEE_ONE: how solid a thing must be, below SEE_TALL high, to be cut; and how solid each picture is, by its sheet and place)
const ONE_SOLID := 0.8
var _ow_solid := {}
var _ow_made := false
## (SEE_ONE: what this look stands after the first frame, a state's things: put down the next)
var _ow_new: Array = []
## (SEE_ONE) the monster's window: how open, where, at what depth (its y among the figures), and its place (tiles)
var _ow_open2 := 0.0
var _ow_mid2 := Vector2.ZERO
var _ow_y2 := 0.0
var _ow_w2 := Vector2.ZERO
## (SEE_ONE) WHAT HE MUST SEE THAT LIES BEHIND A WALL: what lies dropped on the ground (loot.gd's drops: a word, an item, gold, a key,
## a stone) and a chest not yet opened (the map's props), the nearest THING_MOST of them near him that something of the place stands in front of, each a small window of its own
## (THING_RX by THING_RY, its middle THING_UP over where it lies), so that a full wall never hides it (FULL_WALLS). `loot`: main.gd's.
var loot = null
const THING_MOST := 4
const THING_RX := 56.0
const THING_RY := 52.0
const THING_UP := 18.0
var _ow_th: Array = []


## FULL WALLS ON FLOORS 1 TO 5, AS THE CITY'S (his words, 7 Dec 2026: “I also need the walls looked at for early levels vs later
## levels.  The front wall is mostly gone in the first 5 levels but all the later city levels have that front wall.  So we need to
## come up with a solution that is the same across all the indoor levels”; shown films, his pick, 7 Dec 2026, 18:42 ET: “Full walls
## everywhere (Recommended)”), OFF until his yes to its films; `--fullwalls=1` for them. It brings SEE_ONE with it (main.gd): one soft
## window round him, and a smaller one round the nearest monster behind a wall, on every floor.
## On floors 1 to 5 a wall was its faces alone, the top FULL_FADE px of each fading out: the floor behind a wall toward the eye
## showed through the top of it, so that it read as a low wall, and the window, reaching ONE_DOWN below his feet, took the rest. With
## it on they stand as the city's do: every face solid to its full height (its fading top laid over the face's own stone from
## FULL_FADE below it, so that what is carved there stays), and every wall block a dark top at that height (the floor's own stone,
## darkened, a lit line along the top of each face). Painted in code into the floor's own picture sheet once, as the look is laid
## out: nothing more drawn, nothing more each frame. (Floor 2's own high walls, battlements and all, are whole already: only its
## low faces are made full.) What he must see that lies behind a wall has a small window of its own (below: THING_*).
const FULL_WALLS := true
var full_walls := FULL_WALLS
## (FULL_WALLS: how much of a face's top fades out, picture px: WALL_LOOK's fade, 12 game px; and how dark a block's top is, of
## its stone, and how much lighter the line along the top of a face)
const FULL_FADE := 24
const FULL_DARK := 0.62
const FULL_LIT := 0.12
## (FULL_WALLS) what each face picture is, by its key: "l" a face turned to screen-left, "r" to screen-right, "x" the flat wall
## across a cut corner; how many pictures were made full, and how long that took (for the checks)
var _fw_kind := {}
var full_made := 0
var full_usec := 0
static var _fw_masks := {}


## (FULL_WALLS) The floor this look is of, where its walls are made full (1 to 5); else 0.
func _full_floor() -> int:
	if not full_walls or not place.begins_with("floor"):
		return 0
	var n := 0
	var i := 5
	while i < place.length() and place[i] >= "0" and place[i] <= "9":
		n = n * 10 + int(place[i])
		i += 1
	return n if n >= 1 and n <= 5 else 0


## (FULL_WALLS) Where a face's stone begins at the top, column x of its picture (64 by 112, its tile's top corner at (32, 80)): a
## face turned to screen-left fills x < 32, one turned to screen-right x >= 32. Its block's top is the tile's diamond FULL height
## up: from 32 - that row down to it.
static func _full_r0(x: int) -> int:
	return 16 + (x / 2 if x < 32 else (64 - x) / 2)


## (FULL_WALLS) What kind of face a picture is ("l", "r", "x"), by where its fading top begins; "" if it is not one with a fading top.
static func _full_kind(q: Image) -> String:
	var part := func(x: int, y: int) -> bool:
		var a := q.get_pixel(x, y).a
		return a > 0.0 and a < 0.98
	var none := func(x: int, y: int) -> bool:
		return q.get_pixel(x, y).a <= 0.0
	var solid := func(x: int, y: int) -> bool:
		return q.get_pixel(x, y).a >= 0.98
	if part.call(4, 16) and part.call(60, 16) and none.call(32, 15) and solid.call(32, 60):
		return "x"
	if part.call(4, 18) and none.call(4, 17) and solid.call(28, 60) and none.call(60, 60):
		return "l"
	if part.call(60, 18) and none.call(60, 17) and solid.call(36, 60) and none.call(4, 60):
		return "r"
	return ""


## (FULL_WALLS) The fading top of each kind of face: where the face's own stone from FULL_FADE below is laid under it.
static func _full_masks() -> Dictionary:
	if _fw_masks.is_empty():
		for k in ["l", "r", "x"]:
			var m := Image.create(64, 112, false, Image.FORMAT_RGBA8)
			for x in 64:
				if (k == "l" and x >= 32) or (k == "r" and x < 32):
					continue
				m.fill_rect(Rect2i(x, 16 if k == "x" else _full_r0(x), 1, FULL_FADE), Color(1, 1, 1, 1))
			_fw_masks[k] = m
	return _fw_masks


## (FULL_WALLS) The tops of the blocks, for each kind of face, in the colour of the stone of face picture `q` (of kind `kind`): the
## tile's diamond at the face's full height (for the flat wall across a corner, a band along its top), its stone darkened
## and a little grained, and a lit line along the top of the face itself.
static func _full_caps(q: Image, kind: String) -> Dictionary:
	var sum := Color(0, 0, 0, 0)
	var n := 0
	var x0 := 40 if kind == "r" else 8
	for x in range(x0, x0 + 17, 4):
		for y in range(56, 97, 8):
			var c := q.get_pixel(x, y)
			if c.a > 0.9:
				sum += c
				n += 1
	var stone := Color(sum.r / n, sum.g / n, sum.b / n) if n > 0 else Color(0.3, 0.3, 0.33)
	var body := stone.darkened(FULL_DARK)
	var lit := stone.lightened(FULL_LIT)
	var out := {}
	for k in ["l", "r", "x"]:
		var cap := Image.create(64, 112, false, Image.FORMAT_RGBA8)
		for x in 64:
			var r0 := _full_r0(x)
			# (the flat wall across a corner: a band along its top, as wide as it, that runs on into the next one's)
			var top := 0 if k == "x" else 32 - r0
			var foot := 16 if k == "x" else r0
			for y in range(top, foot):
				var grain := float((x * 73 + y * 151 + (x * y) % 7) % 23) / 23.0
				cap.set_pixel(x, y, body.lightened(0.06 * grain))
			var own: bool = k == "x" or (k == "l" and x < 32) or (k == "r" and x >= 32)
			if own and foot - 1 >= top:
				cap.set_pixel(x, foot - 1, lit)
				if foot - 2 >= top:
					cap.set_pixel(x, foot - 2, body.lerp(lit, 0.45))
		out[k] = cap
	return out


## (FULL_WALLS) Sheet `tex` with its face pictures `pics` (key -> Rect2i) made full: their fading tops laid over their own stone, and
## their blocks' tops; a new picture of the sheet, or `tex` itself if none of them is a face with a fading top.
func _full_sheet(tex: Texture2D, pics: Dictionary) -> Texture2D:
	var t0 := Time.get_ticks_usec()
	var img: Image = tex.get_image()
	if img == null:
		return tex
	if img.is_compressed():
		img.decompress()
	if img.get_format() != Image.FORMAT_RGBA8:
		img.convert(Image.FORMAT_RGBA8)
	var masks := _full_masks()
	var caps := {}
	var made := {}
	var all := Rect2i(0, 0, 64, 112)
	for key in pics:
		var r: Rect2i = pics[key]
		if r.size != Vector2i(64, 112) or r.end.x > img.get_width() or r.end.y > img.get_height():
			continue
		if made.has(r):
			_fw_kind[key] = made[r]
			continue
		var q := img.get_region(r)
		var kind := _full_kind(q)
		if kind == "":
			continue
		if caps.is_empty():
			caps = _full_caps(q, kind)
		var lo := Image.create(64, 112, false, Image.FORMAT_RGBA8)
		lo.blit_rect(q, Rect2i(0, FULL_FADE, 64, 112 - FULL_FADE), Vector2i.ZERO)
		lo.blend_rect(q, all, Vector2i.ZERO)
		q.blit_rect_mask(lo, masks[kind], all, Vector2i.ZERO)
		q.blend_rect(caps[kind], all, Vector2i.ZERO)
		img.blit_rect(q, all, r.position)
		made[r] = kind
		_fw_kind[key] = kind
	if made.is_empty():
		full_usec += Time.get_ticks_usec() - t0
		return tex
	full_made += made.size()
	var out := ImageTexture.create_from_image(img)
	full_usec += Time.get_ticks_usec() - t0
	return out


## (FULL_WALLS, a look of the first kind) Its sheet's wall faces made full, before anything is laid out with it.
func _full_sheet1() -> void:
	var pics := {}
	for it in data["items"]:
		if str(it.get("kind", "")) != "wall":
			continue
		for k in it.get("frames", []):
			if _pics.has(k) and not _pics[k].has("sheet"):
				pics[k] = Rect2i(_pics[k]["rect"])
	_sheet = _full_sheet(_sheet, pics)


## (FULL_WALLS, a recorded look) Each sheet's wall faces made full, before anything is laid out with it.
func _full_sheets2() -> void:
	var by := {}
	for it in data["items"]:
		if not it.has("wall"):
			continue
		for k in it["f"]:
			var p: Dictionary = _pics.get(str(k), {})
			if p.is_empty() or not p.has("sheet"):
				continue
			if not by.has(p["sheet"]):
				by[p["sheet"]] = {}
			by[p["sheet"]][str(k)] = Rect2i(p["rect"])
	for t in by:
		var nt := _full_sheet(t, by[t])
		if nt == t:
			continue
		for i in _sheets.size():
			if _sheets[i] == t:
				_sheets[i] = nt
		if _sheet == t:
			_sheet = nt
		for k in _pics:
			if _pics[k].get("sheet") == t:
				_pics[k]["sheet"] = nt


## (SEE_ONE) The window's shader: the camp's oval, soft from half its size to its edge, and cut off behind raised ground as
## HideClip's is (a piece that had that keeps it).
static var _one_shader: Shader
static func one_shader() -> Shader:
	if _one_shader == null:
		_one_shader = Shader.new()
		_one_shader.code = """
shader_type canvas_item;
uniform vec2 mid = vec2(0.0);
uniform vec2 r = vec2(250.0, 140.0);
uniform float down = 240.0;
uniform float open = 0.0;
uniform float faint = 0.15;
uniform vec2 mid2 = vec2(0.0);
uniform vec2 r2 = vec2(1.0, 1.0);
uniform float open2 = 0.0;
uniform vec4 th[4];
uniform vec2 r3 = vec2(1.0, 1.0);
uniform int n = 0;
uniform vec2 pts[48];
varying vec2 world;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}
bool inside(vec2 p, int b) {
	for (int k = 0; k < 6; k++) {
		vec2 a = pts[b * 6 + k];
		vec2 c = pts[b * 6 + (k + 1) % 6];
		vec2 e = c - a;
		vec2 q = p - a;
		if (e.x * q.y - e.y * q.x < 0.0) {
			return false;
		}
	}
	return true;
}
void fragment() {
	for (int b = 0; b < 8; b++) {
		if (b >= n) {
			break;
		}
		if (inside(world, b)) {
			discard;
		}
	}
	vec2 o = world - mid;
	float cut = open * (1.0 - smoothstep(0.5, 1.0, length(o / vec2(r.x, o.y > 0.0 ? down : r.y))));
	float cut2 = open2 * (1.0 - smoothstep(0.5, 1.0, length((world - mid2) / r2)));
	for (int k = 0; k < 4; k++) {
		cut2 = max(cut2, th[k].z * (1.0 - smoothstep(0.5, 1.0, length((world - th[k].xy) / r3))));
	}
	COLOR.a *= 1.0 - (1.0 - faint) * max(cut, cut2);
}
"""
	return _one_shader


## (SEE_ONE) Whether `n` is a thing of this place that stands among the figures (not him, a monster, a word, what is dropped).
func _one_ours(n: Node) -> bool:
	if not (n is Sprite2D or n is _Group) or n == _hero:
		return false
	if (n.has_meta("look") and n.get_meta("look") == self) or n.has_meta("row") or n.has_meta("breach"):
		return true
	return n is Sprite2D and stands._walls.has(n)


## (SEE_ONE) Where `n` is drawn now (picture px, among the figures).
func _one_box(n) -> Rect2:
	if n is Sprite2D:
		if n.texture == null:
			return Rect2()
		return n.get_transform() * (n as Sprite2D).get_rect()
	# (a run of still things, which never moves: measured once)
	if n.boxed:
		return n.box
	var b := Rect2()
	for p in n.parts:
		var pic: Dictionary = _pics.get(str(p[0]), {})
		if pic.is_empty():
			continue
		var r := Rect2(Vector2(float(p[1]), float(p[2])) * 2.0 - pic["anchor"], (pic["rect"] as Rect2).size)
		b = r if b.size == Vector2.ZERO else b.merge(r)
	n.box = b
	n.boxed = true
	return b


## (SEE_ONE) What stands among the figures put down, on the first frame (and what this look stands later, a state's things, as it
## does): each thing of this place, by its box (one with no picture yet asked each frame); a thing below SEE_TALL high only if it is
## a wall, part of one or on one (a door, its post, a torch: `wallish`), or solid (_one_solid). The walls stands.gd fades are put by
## its fading.
func _one_scan(only: Array = []) -> void:
	var first := not _ow_made
	_ow_made = true
	if stands == null or not is_instance_valid(stands):
		return
	if stands.fade:
		stands.fade = false
		for w in stands._walls:
			if is_instance_valid(w):
				w.modulate.a = 1.0
	var wall_at := {}
	for i in stands._walls.size():
		if is_instance_valid(stands._walls[i]):
			wall_at[stands._walls[i].get_instance_id()] = i
	var imgs := {}
	for n in (stands.get_children() if first else only):
		if not is_instance_valid(n):
			continue
		var id: int = n.get_instance_id()
		if _ow.has(id) or not _one_ours(n):
			continue
		var m = Ink.base(n.material)
		if m != null and not Ink.is_shader(m, HideClip.shader()):
			continue
		var box := _one_box(n)
		var wi: int = wall_at.get(id, -1)
		var wallish: bool = wi >= 0 or n.has_meta("wallish") or n is _Group
		# (one with no picture yet: asked each frame, and, if it is not of a wall, cut while it is SEE_TALL high and more)
		if box.size.x <= 0.0 or box.size.y <= 0.0:
			_ow[id] = {"node": n, "wall": wi, "clip": m, "a": 0.0, "a2": 0.0}
			if not wallish:
				_ow[id]["tall"] = true
			_ow_loose[id] = true
			continue
		var cap := false
		if not wallish and box.size.y < SEE_TALL and _one_solid(n, imgs) < ONE_SOLID:
			if not (CUTAWAY_CLEAN and _on_wall(n)):
				continue
			cap = true
		_ow[id] = {"node": n, "wall": wi, "clip": m, "a": 0.0, "a2": 0.0}
		if cap:
			_ow[id]["cap"] = true
		for cy in range(floori(box.position.y / ONE_CELL), floori(box.end.y / ONE_CELL) + 1):
			for cx in range(floori(box.position.x / ONE_CELL), floori(box.end.x / ONE_CELL) + 1):
				var c := Vector2i(cx, cy)
				if not _ow_cells.has(c):
					_ow_cells[c] = PackedInt64Array()
				_ow_cells[c].append(id)


## (SEE_ONE, CUTAWAY_CLEAN) Whether `n` stands on a tile of the map no one may walk on: a wall's low top or cap (floor 19's throne
## hall, floor 17's near wall: thin dark pieces the window left whole over the cut faces, black steps in the air), cut with the walls.
func _on_wall(n) -> bool:
	if stands.map == null:
		return false
	var fx: float = n.position.x / 32.0
	var fy: float = n.position.y / 16.0
	return not stands.map.walkable(floori((fy + fx) / 2.0), floori((fy - fx) / 2.0))


## TOWN_EDGE: where the place's ground is drawn ends, the ground and all that stands there fall away into the dark the screen shows
## past it: a band along each edge the picture is cut at, clear inside it, as dark as past it at the edge, eased (most of the
## darkening in its outer half). The castle hall (a look of the first kind): its left and right, where its floor is cut straight
## up and down, a narrow band (he may walk to within half a tile of it); the Rim (a recorded look): all four sides of its rock, a
## wide one, like the rock round its shaft falling away into the dark. Under the place's own dark and its glows, so that the
## night falls over both sides alike.
const EDGE_TOWN := 72.0
const EDGE_RIM := 200.0


func _town_edge(root: Node2D) -> void:
	var b := Rect2()
	if _format == 2:
		for run in data["ground"]:
			for e in run["list"]:
				if not (e is Array) or not _pics.has(str(e[0])):
					continue
				var p: Dictionary = _pics[str(e[0])]
				var size: Vector2 = (p["rect"] as Rect2).size
				if e.size() >= 6:
					size = Vector2(e[4], e[5]) * 2.0
				var r := Rect2(Vector2(e[1], e[2]) * 2.0 - p["anchor"], size)
				b = r if b.size == Vector2.ZERO else b.merge(r)
	else:
		for it in data["items"]:
			if str(it.get("layer", "")) != "floor" or (it["frames"] as Array).is_empty() or not _pics.has(it["frames"][0]):
				continue
			var p: Dictionary = _pics[it["frames"][0]]
			var r := Rect2(Vector2(it["x"], it["y"]) * 2.0 - p["anchor"], (p["rect"] as Rect2).size)
			b = r if b.size == Vector2.ZERO else b.merge(r)
	if b.size == Vector2.ZERO:
		return
	var n := _Edge.new()
	n.box = b
	n.wide = EDGE_RIM if _format == 2 else EDGE_TOWN
	n.sides = 15 if _format == 2 else 3
	n.col = ProjectSettings.get_setting("rendering/environment/defaults/default_clear_color", Color(0.024, 0.027, 0.035))
	n.z_index = 48
	if cull > 0:
		n.visibility_layer = 1 << cull
	root.add_child(n)


## (TOWN_EDGE) The bands: `sides` bits 1 left, 2 right, 4 top, 8 bottom of `box`; each `wide` deep, in steps eased toward the edge,
## and past the edge the dark itself a screen's width on, so that nothing of the place shows beyond it.
class _Edge extends Node2D:
	var box := Rect2()
	var wide := 64.0
	var sides := 3
	var col := Color.BLACK
	const STEPS := 32
	const PAST := 1600.0

	func _band(o: Vector2, along: Vector2, inward: Vector2, length: float) -> void:
		# (o: the edge's start; along it `length`; inward: toward the place's middle)
		for i in STEPS:
			var t0 := float(i) / STEPS
			var t1 := float(i + 1) / STEPS
			var c := col
			c.a = pow(1.0 - (t0 + t1) * 0.5, 2.0)
			var p0 := o + inward * (wide * t0)
			draw_rect(Rect2(p0, Vector2.ZERO).expand(p0 + along * length).expand(o + inward * (wide * t1)).expand(o + inward * (wide * t1) + along * length), c)
		var q := o - inward * PAST
		draw_rect(Rect2(o, Vector2.ZERO).expand(o + along * length).expand(q).expand(q + along * length), col)

	func _draw() -> void:
		var tall := box.size.y + PAST * 2.0
		var broad := box.size.x + PAST * 2.0
		if sides & 1:
			_band(Vector2(box.position.x, box.position.y - PAST), Vector2.DOWN, Vector2.RIGHT, tall)
		if sides & 2:
			_band(Vector2(box.end.x, box.position.y - PAST), Vector2.DOWN, Vector2.LEFT, tall)
		if sides & 4:
			_band(Vector2(box.position.x - PAST, box.position.y), Vector2.RIGHT, Vector2.DOWN, broad)
		if sides & 8:
			_band(Vector2(box.position.x - PAST, box.end.y), Vector2.RIGHT, Vector2.UP, broad)


## (SEE_ONE) How much of `n`'s picture is solid (0 to 1): a stretch of wall or cliff is (cut by the window however low it is), a
## brazier, a candle, a jar on the ground mostly not (left whole, as today). Pictures read once, by their sheet, at a few px.
func _one_solid(n, imgs: Dictionary) -> float:
	if not (n is Sprite2D) or n.texture == null:
		return 0.0
	var tex: Texture2D = n.texture
	var rect: Rect2 = n.region_rect if n.region_enabled else Rect2(Vector2.ZERO, tex.get_size())
	var key := "%d %s" % [tex.get_rid().get_id(), rect]
	if _ow_solid.has(key):
		return _ow_solid[key]
	if not imgs.has(tex):
		var img: Image = Ink.image(tex) if Ink.listed(tex) else tex.get_image()
		if img != null and img.is_compressed():
			img.decompress()
		if img != null and img.get_format() != Image.FORMAT_RGBA8:
			img.convert(Image.FORMAT_RGBA8)
		imgs[tex] = img
	var img: Image = imgs[tex]
	var k := 0.0
	var r := Rect2i(rect).intersection(Rect2i(0, 0, img.get_width(), img.get_height())) if img != null else Rect2i()
	if r.size.x > 0 and r.size.y > 0:
		var q := img.get_region(r)
		while q.get_width() > 8 and q.get_height() > 8:
			q.shrink_x2()
		for y in q.get_height():
			for x in q.get_width():
				k += q.get_pixel(x, y).a
		k /= float(q.get_width() * q.get_height())
	_ow_solid[key] = k
	return k


## (SEE_ONE) The things whose boxes may meet `r`, into `out`.
func _one_near(r: Rect2, out: Dictionary) -> void:
	for cy in range(floori(r.position.y / ONE_CELL), floori(r.end.y / ONE_CELL) + 1):
		for cx in range(floori(r.position.x / ONE_CELL), floori(r.end.x / ONE_CELL) + 1):
			for id in _ow_cells.get(Vector2i(cx, cy), PackedInt64Array()):
				out[id] = true


## (SEE_ONE) Whether stands' wall `wi` is a back wall to a body at `w` (tiles): a face that looks out over the ground it stands on
## (stands.gd _want's BACK_STAND), never seen through.
func _one_back(wi: int, w: Vector2) -> bool:
	if wi < 0:
		return false
	var bk: Vector3i = stands._backs[wi]
	return (bk.z & 1 and w.y >= bk.y + 1) or (bk.z & 2 and w.x >= bk.x + 1)


## (SEE_ONE) Each frame: his window cut in everything of the place drawn after him that meets it, one oval across them all (each
## thing's shader asks where it is on the screen); a thing coming into it is cut at once (the oval's soft edge is what eases it),
## one that comes to stand behind him, or in front of him, eased over ONE_SECS. And the nearest monster's in sight that is behind
## something, opened and shut over ONE_SECS, where it was while it shuts.
func _one_window(dt: float) -> void:
	if not _ow_made:
		_one_scan()
	elif not _ow_new.is_empty():
		_one_scan(_ow_new)
		_ow_new = []
	if _hero == null or not is_instance_valid(_hero) or stands == null or not is_instance_valid(stands):
		return
	var hp: Vector2 = _hero.position
	var mid: Vector2 = hp
	var rr := Vector2(ONE_RX, ONE_UP)
	var win := Rect2(mid - rr, Vector2(ONE_RX * 2.0, ONE_UP + ONE_DOWN))
	var hw: Vector2 = _hero.world
	var to_g: Transform2D = stands.get_global_transform()
	# (the nearest monster in sight, near him on the screen, with something of the place drawn after it over it)
	var fr := Vector2(FOE_RX, FOE_RY)
	var found := false
	if foes != null and is_instance_valid(foes):
		var best := INF
		for m in foes.list:
			if not is_instance_valid(m) or m.dead or not m.seen or not m.visible:
				continue
			var fp: Vector2 = m.position
			var dd: float = fp.distance_to(hp)
			if dd > 900.0 or dd >= best:
				continue
			var c: Vector2 = fp - Vector2(0, FOE_UP)
			var r := Rect2(c - fr * 0.5, fr)
			var near := {}
			_one_near(r, near)
			for id in near:
				var e: Dictionary = _ow[id]
				var n = e["node"]
				if is_instance_valid(n) and n.visible and n.position.y > fp.y and not _one_back(int(e["wall"]), m.world) \
						and _one_box(n).intersects(r):
					best = dd
					found = true
					_ow_mid2 = c
					_ow_y2 = fp.y
					_ow_w2 = m.world
					break
	_ow_open2 = move_toward(_ow_open2, 1.0 if found else 0.0, dt / ONE_SECS)
	var fwin := Rect2(_ow_mid2 - fr, fr * 2.0)
	# (what lies dropped near him with something of the place in front of it: its own small window, [middle, where it lies (its y
	# among the figures), its place (tiles), its window's box])
	var tr := Vector2(THING_RX, THING_RY)
	_ow_th = []
	var by: Array = []
	if loot != null and is_instance_valid(loot):
		for d in loot._drops:
			var dn = d.get("node")
			if dn == null or not is_instance_valid(dn) or not dn.is_visible_in_tree() or not (d.get("at") is Vector2):
				continue
			by.append(d["at"])
	if stands.map != null:
		for p in stands.map.props:
			if str(p.get("kind", "")) == "chest" and int(p.get("state", 1)) == 0:
				by.append(Vector2(float(p["x"]), float(p["y"])))
	if not by.is_empty():
		var near_by: Array = []
		for at: Vector2 in by:
			var fp := Vector2((at.x - at.y) * 32.0, (at.x + at.y) * 16.0)
			var dd := fp.distance_to(hp)
			if dd < 900.0:
				near_by.append([dd, fp, at])
		by = near_by
		by.sort_custom(func(p, q): return p[0] < q[0])
		for b in by:
			if _ow_th.size() >= THING_MOST:
				break
			var fp: Vector2 = b[1]
			var c := fp - Vector2(0, THING_UP)
			var r := Rect2(c - tr * 0.5, tr)
			var near := {}
			_one_near(r, near)
			for id in near:
				var e: Dictionary = _ow[id]
				var n = e["node"]
				if is_instance_valid(n) and n.visible and n.position.y > fp.y and not _one_back(int(e["wall"]), b[2]) and _one_box(n).intersects(r):
					_ow_th.append([c, fp.y, b[2], Rect2(c - tr, tr * 2.0)])
					break
	var want := {}
	_one_near(win, want)
	if _ow_open2 > 0.0:
		_one_near(fwin, want)
	for t in _ow_th:
		_one_near(t[3], want)
	for id in _ow_loose:
		want[id] = true
	for id in _ow_on:
		want[id] = true
	var step := dt / ONE_SECS
	for id in want:
		var e: Dictionary = _ow[id]
		var n = e["node"]
		if not is_instance_valid(n):
			_ow_on.erase(id)
			_ow_loose.erase(id)
			continue
		var box := _one_box(n)
		if e.has("tall") and box.size.y < SEE_TALL:
			box = Rect2()
		var in1: bool = n.visible and box.intersects(win)
		var in2: bool = n.visible and _ow_open2 > 0.0 and box.intersects(fwin)
		# (in front of him: drawn after him; or, stands.gd FRONT_CORNER, a wall's face turned toward the eye and away from him)
		var f1 := 1.0 if (n.position.y > hp.y or stands.away(int(e["wall"]), hw)) and not _one_back(int(e["wall"]), hw) else 0.0
		var f2 := 1.0 if (n.position.y > _ow_y2 or stands.away(int(e["wall"]), _ow_w2)) and not _one_back(int(e["wall"]), _ow_w2) else 0.0
		var was: bool = _ow_on.has(id)
		e["a"] = (move_toward(float(e["a"]), f1, step) if was else f1) if in1 else 0.0
		e["a2"] = (move_toward(float(e["a2"]), f2, step) if was else f2) if in2 else 0.0
		# (what lies dropped behind it: open at once, the oval's soft edge easing it)
		var th: Array = []
		for t in _ow_th:
			if n.visible and box.intersects(t[3]) and n.position.y > float(t[1]) and not _one_back(int(e["wall"]), t[2]):
				var g: Vector2 = to_g * (t[0] as Vector2)
				th.append(Vector4(g.x, g.y, 1.0, 0.0))
		while th.size() < THING_MOST:
			th.append(Vector4.ZERO)
		var a3 := 0.0 if (th[0] as Vector4).z <= 0.0 else 1.0
		# (CUTAWAY_CLEAN: a wall's low cap faded whole by where its middle is in the window, no shader of its own: the frame's cost
		# as it was)
		if e.has("cap"):
			var c: Vector2 = box.get_center()
			var o: Vector2 = c - mid
			var cut := float(e["a"]) * (1.0 - smoothstep(0.5, 1.0, (o / Vector2(rr.x, ONE_DOWN if o.y > 0.0 else rr.y)).length()))
			var cut2 := float(e["a2"]) * _ow_open2 * (1.0 - smoothstep(0.5, 1.0, ((c - _ow_mid2) / fr).length()))
			n.modulate.a = 1.0 - (1.0 - ONE_FAINT) * maxf(cut, cut2)
			if float(e["a"]) <= 0.0 and float(e["a2"]) <= 0.0:
				n.modulate.a = 1.0
				_ow_on.erase(id)
			else:
				_ow_on[id] = true
			continue
		if float(e["a"]) <= 0.0 and float(e["a2"]) <= 0.0 and a3 <= 0.0:
			if was:
				n.material = e["clip"]
				if n is Sprite2D:
					Ink.dress(n, n.texture)
				_ow_on.erase(id)
			continue
		var m: ShaderMaterial = n.material as ShaderMaterial
		if not was or m == null or not Ink.is_shader(m, one_shader()):
			m = ShaderMaterial.new()
			m.shader = one_shader()
			m.set_shader_parameter("r", rr)
			m.set_shader_parameter("down", ONE_DOWN)
			m.set_shader_parameter("faint", ONE_FAINT)
			m.set_shader_parameter("r2", fr)
			m.set_shader_parameter("r3", tr)
			var clip = e["clip"]
			if clip is ShaderMaterial:
				m.set_shader_parameter("n", clip.get_shader_parameter("n"))
				m.set_shader_parameter("pts", clip.get_shader_parameter("pts"))
			n.material = m
			if n is Sprite2D:
				Ink.dress(n, n.texture)
			_ow_on[id] = true
		m.set_shader_parameter("mid", to_g * mid)
		m.set_shader_parameter("mid2", to_g * _ow_mid2)
		m.set_shader_parameter("open", e["a"])
		m.set_shader_parameter("open2", float(e["a2"]) * _ow_open2)
		m.set_shader_parameter("th", th)


## (SEE_ONE, for the checks) How many things are cut round him now.
func one_open() -> int:
	var k := 0
	for id in _ow_on:
		if float(_ow[id]["a"]) > 0.0:
			k += 1
	return k


## (SEE_ONE, for the checks) How many things of the place stand in front of a body at `w` (tiles), over his middle (`walls`: walls only).
func one_in_front(w: Vector2, walls := false) -> int:
	if not _ow_made:
		_one_scan()
	var feet := Vector2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0)
	var r := Rect2(feet - Vector2(30, 60), Vector2(60, 60))
	var near := {}
	_one_near(r, near)
	var k := 0
	for id in near:
		var e: Dictionary = _ow[id]
		var n = e["node"]
		if is_instance_valid(n) and n.visible and n.position.y > feet.y and not _one_back(int(e["wall"]), w) and _one_box(n).intersects(r) \
				and (not walls or int(e["wall"]) >= 0):
			k += 1
	return k


## A tall thing of the look (a tree, a tall rock, a big piece) put down for SEEING THROUGH: its picture `key` with its anchor
## at `at` (picture pixels), its depth `d`, drawn by `node` (a sprite, or a group and which of its pictures, `k`).
func _see_add(key: String, at: Vector2, d: float, node, k: int, mod := false) -> void:
	var pic: Dictionary = _pics.get(key, {})
	if pic.is_empty():
		return
	var r: Rect2 = pic["rect"]
	# (from floor 6 down, and in the camp, as the game has it for the descent's own pieces: anything SEE_TALL high and more
	# (render.ts seeThrough); on floors 1 to 5 and in the castle hall, a big thing only, 60 game pixels across and 70 high and
	# more (render.ts veil: `sp.w < 60 || sp.h < 70`), for the hero alone; the walls fade by their own rule, stands.gd)
	if _veiled():
		if r.size.x < VEIL_W or r.size.y < VEIL_H:
			return
	elif r.size.y < SEE_TALL:
		return
	var box := Rect2(at - pic["anchor"], r.size)
	var i := _tall.size()
	_tall.append({"key": key, "box": box, "d": d, "node": node, "k": k, "mod": mod})
	for cy in range(floori(box.position.y / SEE_CELL), floori(box.end.y / SEE_CELL) + 1):
		for cx in range(floori(box.position.x / SEE_CELL), floori(box.end.x / SEE_CELL) + 1):
			var c := Vector2i(cx, cy)
			if not _see_cells.has(c):
				_see_cells[c] = PackedInt32Array()
			_see_cells[c].append(i)


## The tall things' pictures as pictures of their own, to read their pixels by: each sheet that has any read once, as the
## look is laid out, and let go of (a sheet's pixels are many; the tall pictures on it are few).
func _see_pictures() -> void:
	var by_sheet := {}
	for e in _tall:
		var key: String = e["key"]
		if _see_masks.has(key):
			continue
		_see_masks[key] = null
		var sheet: Texture2D = _pics[key].get("sheet", _sheet)
		if not by_sheet.has(sheet):
			by_sheet[sheet] = []
		by_sheet[sheet].append(key)
	for sheet in by_sheet:
		var img: Image = sheet.get_image()
		if img == null:
			continue
		if img.is_compressed():
			img.decompress()
		for key in by_sheet[sheet]:
			_see_masks[key] = img.get_region(Rect2i(_pics[key]["rect"]))


## WHAT IS SEEN THROUGH NOW (render.ts seeThrough, on the descent's open ground; veil on any floor): a tall thing in front of
## the hero, or of a monster in sight, whose picture covers his middle, his head or his feet (3, 14 and 28 game pixels up from
## them) is drawn at SEEN_THROUGH; at once, as the game does it, frame by frame.
func _see_through2(dt := 0.0) -> void:
	if see_one:
		_one_window(dt)
		return
	if _tall.is_empty():
		return
	var who: Array = []
	if _hero != null and is_instance_valid(_hero):
		who.append(_hero.world)
	# (the monsters in sight too, on the open floors: render.ts seenFoes, filled only on the open ground; `veil`, his alone)
	if foes != null and is_instance_valid(foes) and not _veiled():
		var vp := get_viewport_rect()
		var cam := get_viewport().get_camera_2d()
		var mid: Vector2 = cam.get_screen_center_position() if cam != null else Vector2.ZERO
		for m in foes.list:
			if is_instance_valid(m) and not m.dead and m.seen:
				var w: Vector2 = m.world
				var sp := Vector2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0)
				if absf(sp.x - mid.x) < vp.size.x and absf(sp.y - mid.y) < vp.size.y:
					who.append(w)
	var now := {}
	for w in who:
		for i in covering(w):
			now[i] = true
	for i in _seen_now:
		if not now.has(i):
			_see_alpha(_tall[i], 1.0)
	for i in now:
		if not _seen_now.has(i):
			_see_alpha(_tall[i], SEEN_THROUGH)
	_seen_now = now


## THE WALLS STANDING WHOLE, SEEN THROUGH ROUND HIM (render/act2_walls.ts, the web game's fix for floors 11 to 15, his word of
## 20 Oct 2026: “I just want that wall piece to go transparent when you walk behind it.”; recorded where a look brings its bits
## marked, `wb`: the camp with main.gd CITY_TOWN_CLEAR on): each bit he stands behind (his depth short of its own by half a tile)
## with his window over its picture opens over a fifth of a second (OPEN_FOR) and shuts as long once he is not: a soft oval round
## him (HERO_WINDOW, 56 by 58 game pixels, its middle 18 over his feet), the wall at its middle left 0.15 as strong (WINDOW_FAINT),
## that strength out to 55% of the way to its edge, fading to none cut at its edge (drawHoled).
const WIN_RX := 112.0
const WIN_RY := 116.0
const WIN_UP := 36.0
const WIN_FAINT := 0.15
const WIN_OPEN := 0.2
var _wb: Array = []
static var _win_shader: Shader = null
## (A SECOND WINDOW, on something rather than round him: city_gate.gd's, over the camp's gate while its moments play and while
## he is near it, so the houses' bits in front of it never hide it: clear through at its middle, none of them left. Empty,
## none. "mid" and "r" picture pixels, "d" the depth of what it opens onto: only the bits in front of that open; "on" whether
## it is wanted open now.)
var spot_window := {}


static func win_shader() -> Shader:
	if _win_shader == null:
		_win_shader = Shader.new()
		_win_shader.code = """
shader_type canvas_item;
uniform vec2 mid = vec2(0.0);
uniform vec2 r = vec2(112.0, 116.0);
uniform float open = 0.0;
uniform float faint = 0.15;
uniform vec2 mid2 = vec2(0.0);
uniform float faint2 = 0.0;
uniform vec2 r2 = vec2(1.0, 1.0);
uniform float open2 = 0.0;
varying vec2 world;
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
}
void fragment() {
	float q = length((world - mid) / r);
	float k = (1.0 - faint) * open;
	float cut = q < 0.55 ? k : (q < 1.0 ? k * (1.0 - (q - 0.55) / 0.45) : 0.0);
	float q2 = length((world - mid2) / r2);
	float k2 = (1.0 - faint2) * open2;
	float cut2 = q2 < 0.55 ? k2 : (q2 < 1.0 ? k2 * (1.0 - (q2 - 0.55) / 0.45) : 0.0);
	COLOR.a *= 1.0 - max(cut, cut2);
}
"""
	return _win_shader


func _wall_windows(dt: float) -> void:
	if _wb.is_empty() or _hero == null or not is_instance_valid(_hero):
		return
	var feet: Vector2 = _hero.position
	var mid := feet - Vector2(0, WIN_UP)
	var win := Rect2(mid - Vector2(WIN_RX, WIN_RY), Vector2(WIN_RX, WIN_RY) * 2.0)
	var hd: float = _hero.world.x + _hero.world.y
	var sw := spot_window
	var spot := Rect2()
	if not sw.is_empty():
		spot = Rect2(sw["mid"] - sw["r"], sw["r"] * 2.0)
	for e in _wb:
		var behind: bool = hd < float(e["d"]) - 0.5 and win.intersects(e["box"])
		var a: float = e["a"]
		var to := minf(1.0, a + dt / WIN_OPEN) if behind else maxf(0.0, a - dt / WIN_OPEN)
		e["a"] = to
		var over: bool = not sw.is_empty() and bool(sw["on"]) and float(e["d"]) > float(sw["d"]) and spot.intersects(e["box"])
		var a2: float = e.get("a2", 0.0)
		var to2 := minf(1.0, a2 + dt / WIN_OPEN) if over else maxf(0.0, a2 - dt / WIN_OPEN)
		e["a2"] = to2
		var n: Sprite2D = e["node"]
		if not is_instance_valid(n):
			continue
		if to <= 0.0 and to2 <= 0.0:
			if n.material != null:
				n.material = null
			continue
		var m: ShaderMaterial = n.material as ShaderMaterial
		if m == null:
			m = ShaderMaterial.new()
			m.shader = win_shader()
			m.set_shader_parameter("r", Vector2(WIN_RX, WIN_RY))
			m.set_shader_parameter("faint", WIN_FAINT)
			n.material = m
		# (the window stays where it was while it shuts, as the game keeps the windows it last had)
		if behind:
			m.set_shader_parameter("mid", mid)
		m.set_shader_parameter("open", to)
		if not sw.is_empty():
			m.set_shader_parameter("mid2", sw["mid"])
			m.set_shader_parameter("r2", sw["r"])
		m.set_shader_parameter("open2", to2)


## How many of the walls' bits are open round him now (THE WALLS STANDING WHOLE).
func windows_open() -> int:
	var k := 0
	for e in _wb:
		if float(e["a"]) > 0.0:
			k += 1
	return k


## The tall things in front of a body standing at `w` (tiles) whose pictures cover his middle, his head or his feet.
func covering(w: Vector2) -> Array:
	var out: Array = []
	var feet := Vector2((w.x - w.y) * 32.0, (w.x + w.y) * 16.0)
	var dw: float = w.x + w.y
	for up in [3.0, 14.0, 28.0]:
		var pt: Vector2 = feet - Vector2(0, up * 2.0)
		var c := Vector2i(floori(pt.x / SEE_CELL), floori(pt.y / SEE_CELL))
		if not _see_cells.has(c):
			continue
		for i in _see_cells[c]:
			if out.has(i):
				continue
			var e: Dictionary = _tall[i]
			var box: Rect2 = e["box"]
			if dw >= float(e["d"]) or not box.has_point(pt):
				continue
			var m: Image = _see_masks.get(e["key"])
			if m == null:
				continue
			var lx := clampi(floori(pt.x - box.position.x), 0, m.get_width() - 1)
			var ly := clampi(floori(pt.y - box.position.y), 0, m.get_height() - 1)
			if m.get_pixel(lx, ly).a > 0.0:
				out.append(i)
	return out


## How many tall things are seen through now.
func seen_through() -> int:
	return _seen_now.size()


func _see_alpha(e: Dictionary, a: float) -> void:
	var node = e["node"]
	if not is_instance_valid(node):
		return
	if int(e["k"]) < 0 and e.get("mod", false):
		node.modulate.a = a
	elif int(e["k"]) < 0:
		node.self_modulate.a = a
	else:
		node.alpha[int(e["k"])] = a
		node.queue_redraw()


## Still things that stand at one depth side by side, as one (tools/godot_record.mjs `g`: the Pinewood's trees, a row of them
## within a column of the screen): each picture drawn in its order, its anchor where it stands.
class _Group extends Node2D:
	var look
	var parts: Array = []
	## (what they cover together, once measured: _one_box)
	var box := Rect2()
	var boxed := false
	## (how solid each is drawn: seen through while someone is behind it)
	var alpha := PackedFloat32Array()

	func _draw() -> void:
		for i in parts.size():
			var p: Array = parts[i]
			var pic: Dictionary = look._pics.get(str(p[0]), {})
			if pic.is_empty():
				continue
			var r: Rect2 = pic["rect"]
			draw_texture_rect_region(pic["sheet"], Rect2(Vector2(float(p[1]), float(p[2])) * 2.0 - position - pic["anchor"], r.size), r, Color(1, 1, 1, alpha[i] if i < alpha.size() else 1.0))


## THE SKY, drawn on the screen as the game draws it (render/outdoor.ts drawSky; the screen here is the game's, 480 by 270 game
## pixels, at two picture pixels to one): its colour over the whole screen; its picture laid across it from `horizon` picture
## pixels above the middle, sliding at half the ground's pace (the camera's) and coming round every `wrap`; the town far below
## in it, at its place in the sky's own measure; and under the picture, its haze.
class _Sky extends Node2D:
	var S: Dictionary
	var tex: Texture2D
	var town: Texture2D
	## (where the town lies in the sky's land, picture pixels: the look's `sky.town.x`, or where the eyrie's film lays it)
	var town_x := 0.0
	## (THE LEDGE ROAD'S LOOKOUTS, main.gd LOOKOUT_ART: the land and the town far below as each lookout sees it (render/outdoor.ts
	## paintLookoutViews, art/lookout_view.ts): its lip's middle on the world's picture (`lx`, `ly`; `at` its x), where its
	## picture's left edge stands from the screen's middle with the camera there (`dx`; it slides at half the ground's pace, as
	## the sky), its top in the sky's measure (`y`), where its town is on it (`tx`, `ty`); whole with the camera within
	## VIEW_FADE[0] of the lip (up and down counting 1.6 times), none past VIEW_FADE[1]; the eyrie's town not drawn with it)
	var views: Array = []
	var view_tex: Array = []
	const VIEW_FADE := [640.0, 1000.0]
	## (its mist, `mist`, drifting slowly across it: laid twice, `my` below the view's top, the second lower and a little quicker;
	## each [picture pixels a second, where it starts across] (render/outdoor.ts MIST_LAYERS); it comes round every MIST_W across)
	var mist_tex: Array = []
	const MIST := [[4.0, 0.0], [7.0, 517.0]]
	const MIST_W := 1280.0
	## (and about the town far below a few birds wheeling slowly in the air between: each its way round (picture pixels across and
	## up and down, from the town's middle in the view's picture), how long once round, where it starts)
	const BIRDS := [[150.0, 10.0, 14.0, 0.0], [110.0, 8.0, 11.0, 2.1], [190.0, 14.0, 19.0, 4.0], [80.0, 6.0, 9.0, 5.3]]
	const BIRDS_AT := Vector2(325.0, 164.0)
	var _t := 0.0

	## How much of lookout view `v` shows with the camera's middle at `c` (render/outdoor.ts viewShown).
	static func view_shown(v: Dictionary, c: Vector2) -> float:
		var d := Vector2(c.x - float(v["lx"]), (c.y - float(v["ly"])) * 1.6).length()
		return clampf((VIEW_FADE[1] - d) / (VIEW_FADE[1] - VIEW_FADE[0]), 0.0, 1.0)

	func _process(dt: float) -> void:
		_t += dt
		queue_redraw()

	## The birds over a lookout's view whose picture's corner is at `at` (its town at `town` on it), shown `a`: small dark wings, beating now and then.
	func _birds(at: Vector2, town: Vector2, a: float) -> void:
		var col := Color(0.15, 0.16, 0.21, 0.9 * a)
		for i in BIRDS.size():
			var b: Array = BIRDS[i]
			var ang := TAU * _t / float(b[2]) + float(b[3])
			var p := at + town + Vector2(cos(ang) * float(b[0]), sin(ang) * float(b[1]) - 40.0)
			p = p.round()
			# (gliding, wings spread in a shallow M, their tips a little down; every few seconds a few beats, the tips up)
			var beat := fmod(_t * 1.3 + float(b[3]), 4.0) < 0.9 and fmod(_t * 6.0, 1.0) < 0.5
			var tip := -4.0 if beat else 2.0
			var elbow := -2.0 if beat else -1.0
			for sd in [-1.0, 1.0]:
				draw_polyline(PackedVector2Array([p, p + Vector2(4.0 * sd, elbow), p + Vector2(9.0 * sd, tip)]), col, 2.0)
			draw_rect(Rect2(p + Vector2(-1, -1), Vector2(3, 3)), col)

	func _draw() -> void:
		var vp := get_viewport()
		var size := vp.get_visible_rect().size
		var cam := vp.get_camera_2d()
		var cx: float = cam.get_screen_center_position().x if cam != null else 0.0
		# (the game's cam.ox, where world (0, 0) falls across the screen, here in picture pixels; the sky slides by half of it)
		var ox := size.x / 2.0 - cx
		draw_rect(Rect2(Vector2.ZERO, size), Color(str(S["fill"])))
		var wrap := float(S["wrap"])
		var h := float(S["h"])
		var top := roundf(size.y / 4.0 - float(S["horizon"]) / 2.0) * 2.0
		var x := -fposmod(-ox / 2.0, wrap)
		while x < size.x:
			draw_texture_rect(tex, Rect2(x, top, wrap, h), false)
			x += wrap
		# (below the sky's picture, its haze goes on; before the lookouts' views, which reach further down than the sky's picture)
		if top + h < size.y:
			draw_rect(Rect2(0, top + h, size.x, size.y - top - h), Color(str(S["haze"])))
		var seen := 0.0
		if not views.is_empty() and cam != null:
			var c: Vector2 = cam.get_screen_center_position()
			for k in views.size():
				var v: Dictionary = views[k]
				var a := view_shown(v, c)
				if a <= 0.0:
					continue
				seen = maxf(seen, a)
				var at := Vector2(size.x / 2.0 + float(v["dx"]) + (float(v["at"]) - c.x) / 2.0, top + float(v["y"]) + float(S["horizon"]))
				draw_texture(view_tex[k], at, Color(1, 1, 1, a))
				var mt: Texture2D = mist_tex[k]
				if mt != null:
					var vw := float(view_tex[k].get_width())
					for li in MIST.size():
						var L: Array = MIST[li]
						var my := float(v["my"][li])
						var off := roundf(fposmod(_t * float(L[0]) + float(L[1]), MIST_W) / 2.0) * 2.0
						var mx := off - MIST_W
						while mx < vw:
							# (cut to the view's own width at its ends)
							var x0 := maxf(mx, 0.0)
							var x1 := minf(mx + MIST_W, vw)
							if x1 > x0:
								draw_texture_rect_region(mt, Rect2(at + Vector2(x0, my), Vector2(x1 - x0, float(mt.get_height()))), Rect2(x0 - mx, 0.0, x1 - x0, float(mt.get_height())), Color(1, 1, 1, a))
							mx += MIST_W
				var town := Vector2(float(v["tx"]), float(v["ty"])) if v.has("tx") else BIRDS_AT
				_birds(at, town, a)
		if town != null and seen < 1.0:
			var tw: Dictionary = S["town"]
			draw_texture(town, Vector2(town_x + ox / 2.0, top + float(tw["y"]) + float(S["horizon"])), Color(1, 1, 1, 1.0 - seen))


## F2_SKY's cliffs: from each edge of the prison's ground with nothing past it toward the eye (floor2_cover.json `cliff`: x1, y1,
## x2, y2 in game pixels and which way it faces), the rock hanging straight down further than a screen, in the Ledge Road's own
## rock (floor2_cliff_l/r.png, tools/godot_f2_cliff.ts: the face to the left in the moon's light, the one to the right in
## shadow; each the width of the whole floor, `span` where it begins), each strip of it the rock that lies there; farthest
## first, behind everything of the place.
class _NightCliffs extends Node2D:
	var left: Texture2D
	var right: Texture2D
	var edges: Array
	var span: Dictionary

	func _draw() -> void:
		var x0 := float(span["x0"])
		var w := float(span["w"])
		var h := float(span["h"])
		for e in edges:
			var tex: Texture2D = left if int(e[4]) == 0 else right
			var p1 := Vector2(float(e[0]), float(e[1])) * 2.0
			var p2 := Vector2(float(e[2]), float(e[3])) * 2.0
			var pts := PackedVector2Array([p1, p2, p2 + Vector2(0, h), p1 + Vector2(0, h)])
			var u1 := (p1.x - x0) / w
			var u2 := (p2.x - x0) / w
			var uv := PackedVector2Array([Vector2(u1, 0.0), Vector2(u2, 0.0), Vector2(u2, 1.0), Vector2(u1, 1.0)])
			draw_polygon(pts, PackedColorArray([Color.WHITE]), uv, tex)


## F2_SKY's night sky, held to the screen: its picture (game pixels, drawn two picture pixels to one) laid end to end across it,
## sliding a tenth of the way he goes across (held still up and down); below it, its lowest colour.
class _NightSky extends Node2D:
	var tex: Texture2D

	func _process(_dt: float) -> void:
		queue_redraw()

	func _draw() -> void:
		var vp := get_viewport()
		var size := vp.get_visible_rect().size
		var cam := vp.get_camera_2d()
		var c: Vector2 = cam.get_screen_center_position() if cam != null else Vector2.ZERO
		var tw := float(tex.get_width()) * 2.0
		var th := float(tex.get_height()) * 2.0
		var low := tex.get_image().get_pixel(0, tex.get_height() - 1) if _low == Color(0, 0, 0, 0) else _low
		_low = low
		draw_rect(Rect2(Vector2.ZERO, size), low)
		var top := 0.0
		var x := -fposmod(c.x * 0.1, tw)
		while x < size.x:
			draw_texture_rect(tex, Rect2(x, top, tw, th), false)
			x += tw

	var _low := Color(0, 0, 0, 0)


## A stretch of the recorded ground's still pictures, drawn in one go in the renderer's order.
class _Still2 extends Node2D:
	var look
	var items: Array = []
	var gone := PackedByteArray()
	var fog := PackedByteArray()

	func _draw() -> void:
		look.draw_still2(self, items, gone, fog)


## (CUTAWAY_CLEAN) The ground under the walls of a look of the first kind ([picture, where, the tile it is seen with]), drawn only
## round him, as far as the window round him reaches and a tile more, and only what has been seen; drawn again as he comes onto
## another tile.
class _UnderNear extends Node2D:
	var look
	var items: Array = []
	var _at := Vector2i(-99999, -99999)

	func _process(_dt: float) -> void:
		var hr = look._hero
		if hr == null or not is_instance_valid(hr):
			return
		var p: Vector2 = hr.position
		var t := Vector2i(floori(p.x / 64.0), floori(p.y / 32.0))
		if t != _at:
			_at = t
			queue_redraw()

	func _draw() -> void:
		var hr = look._hero
		if hr == null or not is_instance_valid(hr):
			return
		var p: Vector2 = hr.position
		var r := Rect2(p - Vector2(look.ONE_RX + 128.0, look.ONE_UP + 128.0), Vector2(look.ONE_RX * 2.0 + 256.0, look.ONE_UP + look.ONE_DOWN + 256.0))
		for it in items:
			if not r.has_point(it[1]):
				continue
			if look._fogged and int(it[2]) >= 0 and look._fog1.has(int(it[2])):
				continue
			var pic: Dictionary = look._pics[it[0]]
			var rr: Rect2 = pic["rect"]
			draw_texture_rect_region(look._sheet, Rect2(it[1] - pic["anchor"], rr.size), rr)


## What is still on a layer, drawn in one go in the renderer's order (a floor of thousands of tiles is one draw list).
class _Still extends Node2D:
	var look
	var items: Array = []
	var fog := PackedByteArray()

	func _draw() -> void:
		look.draw_still(self, items, fog)


# --- (THE CULT'S STRONGHOLDS, act1/holds.gd) a look kept on a layer of the screen's own, to be shown or not as a whole ---

## (what this look stands among the figures is marked as its own, and goes on its layer: set_cull)
var cull := 0
var _glow_root: Node2D
var _sky_node: Node2D


func _stand(n: Node) -> void:
	n.set_meta("look", self)
	if _ow_made:
		_ow_new.append(n)
	if cull > 0:
		n.visibility_layer = 1 << cull
	stands.add_child(n)


## Everything of this look (its layers, what it stands among the figures, its dark, its glows, its sky) drawn on the screen's
## layer `bit` (CanvasItem.visibility_layer): shown or not as a whole by the viewport's canvas_cull_mask. A stronghold's hall is
## drawn as the game draws it from in it, a look of its own; while he is in it the floor's own is not drawn (act1/holds.gd).
func set_cull(bit: int) -> void:
	cull = bit
	var v := 1 << bit
	for layer in [back_layer, floor_layer, flat_layer, _dark, _glow_root, _sky_node]:
		if layer != null and is_instance_valid(layer):
			layer.visibility_layer = v
	for c in stands.get_children():
		if c.has_meta("look") and c.get_meta("look") == self:
			c.visibility_layer = v
	if anew != null:
		anew.on_layer(v)


static func _num(v, otherwise: float) -> float:
	return otherwise if v == null else float(v)
