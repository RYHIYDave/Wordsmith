## CHECKS: THE TOWN'S STAIRS BLOCKED, HOW THEY LOOK (town_stairs.gd; his words, from the queue's drop box, 29 Nov 2026, 09:27: “id
## like the stairs to be blocked in the town after you go down to floor 1.  when you start the game after youve gone down to floor
## 1 and the stairs have crumbled, you start not back in town, but at the start of floor 1 as you would right after going down the
## stairs.  i dont want new players going down the stairs after coming back to town in say floor 2 and ending up back on floor 1.
## that will teach them to use the waypoint system.”). The switch is off in the game: this puts it on for itself, and stands in for
## the Build lane's wiring (when they are blocked, the top step shut, where the game opens).
##   `--only=townstairs --place=town --shots=<dir>` (and `--phone=1266x585 --touch=1` for a phone's screen): the town's stairs as
##   they are today and blocked, by night (the town's until the ride up from floor 5) and by day, a hero beside them; then the
##   hero stood all round the blocked stairs, for the depth's order; and what must hold of each.
extends RefCounted

const TownStairs := preload("res://scripts/town_stairs.gd")
const Iso := preload("res://scripts/iso.gd")

## (where he stands for the pictures: on the hall's floor before the top step, turned to the stairs)
const BESIDE := Vector2(13.35, 18.0)
## (up the hall, six tiles from the stairs: his own light far from them)
const FAR := Vector2(12.5, 12.5)
## (all round the well: behind its far kerb, at its top end, before its near kerb, past its lower end)
const ROUND := [["behind_a", Vector2(15.0, 16.55)], ["behind_b", Vector2(16.4, 16.55)], ["top_end", Vector2(13.6, 17.4)], ["before", Vector2(15.3, 19.6)], ["lower_end", Vector2(17.75, 17.7)]]

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("TOWNSTAIRS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _stair_items() -> int:
	return (M.look.data["items"] as Array).filter(func(it): return str(it.get("what", "")) == "the stairs down").size()


func _ours() -> Array:
	var out: Array = []
	var flat = M.look.flat_layer.get_node_or_null("stairs_blocked")
	if flat != null:
		out.append(flat)
	for c in M.look.stands.get_children():
		if c is Sprite2D and c.texture != null and c.texture.resource_path.ends_with("town/stairs_blocked.png"):
			out.append(c)
	return out


## (THE TOWN PAINTED ANEW, `--townanew=1`: the fall is a picture of the place's own, and none of these pictures is laid)
func _anew(blocked: bool, what: String) -> bool:
	if M.town.anew == null:
		return false
	var k: int = M.town.anew.shown("fallen")
	_line(k == (1 if blocked else -1) and _stair_items() == 0 and _ours().is_empty(), "%s: the new town's own stairs, %s (%d); nothing of the old ones" % [what, "fallen in" if blocked else "free", k])
	return true


func _town(day: bool, blocked: bool) -> void:
	M.loot.morning = day
	TownStairs.blocked = blocked
	await M.go_to("town", "gate")
	# (the quest's lines, shown some seconds as the town is come into, gone: the pictures are of the town as it stands)
	M.loot.prompt_t = 0.0
	M.guide._speak = {}
	h.world = BESIDE
	h.home = BESIDE
	h.face = Vector2(1, 0)
	await M._wait(0.9)


func _look_far(dir: String, tag: String) -> void:
	await M._snap("%s/%s_blocked.png" % [dir, tag])
	# (seen from up the hall, his own light far from it)
	await _far()
	await M._snap("%s/%s_far_blocked.png" % [dir, tag])


func _look_round(dir: String, tag: String, far: bool) -> void:
	if far:
		await _look_far(dir, tag)
	for r in ROUND:
		h.world = r[1]
		h.home = r[1]
		h.face = (Vector2(15.5, 18.0) - r[1]).normalized()
		await M._wait(0.35)
		await M._snap("%s/%s_round_%s.png" % [dir, tag, r[0]])
	# (still in town: his standing round the well has not taken him down)
	_line(M.place == "town", "%s, blocked: stood all round it, he is still in town (%s)" % [tag, M.place])


func _far() -> void:
	h.world = FAR
	h.home = FAR
	h.face = Vector2(0.7071, 0.7071)
	M.guide._speak = {}
	await M._wait(0.6)


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.quest_given = true
	# (as a new player is when he first finds them blocked: back from floor 2 by its waypoint, the stone found and carried, the
	# stairs caved in behind him on floor 1)
	M.loot.quest = "heart"
	M.loot.body_searched = true
	M.loot.stairs_caved = true
	M.way_depth = 2
	h.walked = 5.0
	await M._wait(1.0)
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/town/stairs_blocked.json"))
	var st: Dictionary = M.town.data["stair"]
	var corner: Vector2 = Iso.to_screen(float(st["x"]), float(st["y"]))

	# OFF, as the game plays today
	if not _anew(false, "the switch off"):
		_line(not TownStairs.blocked and _stair_items() == 1 and _ours().is_empty(), "the switch off: the look's own stairs drawn (%d), nothing of ours (%d)" % [_stair_items(), _ours().size()])

	for day in [false, true]:
		var tag := "day" if day else "night"
		await _town(day, false)
		if not _anew(false, tag + ", open"):
			_line(_stair_items() == 1 and _ours().is_empty() and preload("res://scripts/night.gd").now() == (not day), "%s, open: the look's own stairs, nothing of ours; night %s" % [tag, preload("res://scripts/night.gd").now()])
		await M._snap("%s/%s_open.png" % [dir, tag])
		await _far()
		await M._snap("%s/%s_far_open.png" % [dir, tag])
		await _town(day, true)
		if _anew(true, tag + ", blocked"):
			await _look_round(dir, tag, true)
			continue
		var ours := _ours()
		var flat = M.look.flat_layer.get_node_or_null("stairs_blocked")
		_line(_stair_items() == 0 and flat != null and ours.size() == 1 + (J["stands"] as Array).size(), "%s, blocked: the look's own stairs not drawn (%d); the flat picture and %d standing pieces laid (of %d)" % [tag, _stair_items(), ours.size() - 1, (J["stands"] as Array).size()])
		if flat == null:
			continue
		# (in its place: at the stairs' own corner, over the floor's still pictures and under the rest)
		_line(flat.position == corner and flat.get_index() <= 1, "%s, blocked: the flat picture at the stairs' corner %s (%s), child %d of the flat layer" % [tag, corner, flat.position, flat.get_index()])
		# (what stands: each at a depth within the well's own, between its top corner's and its lower corner's)
		var lo := corner.y
		var hi := corner.y + (float(st["long"]) + float(st["wide"])) * 16.0
		var out_of := 0
		for s in ours:
			if s != flat and (s.position.y < lo or s.position.y > hi):
				out_of += 1
		_line(out_of == 0, "%s, blocked: every standing piece's depth within the well's (%d outside)" % [tag, out_of])
		await _look_far(dir, tag)
		# (he is drawn before or behind it rightly: stood all round it)
		# (each piece that stands sorts at the depth of the point of the floor it stands on: the json's `d` tiles past the corner's,
		# 16 picture pixels a tile; so he is drawn before a piece he stands behind and after one he stands before, as with
		# anything that stands. Pictured stood all round it, to be looked at)
		var off_depth := 0
		var k := 0
		for s in ours:
			if s == flat:
				continue
			if absf(s.position.y - (corner.y + float(J["stands"][k]["d"]) * 16.0)) > 1.0:
				off_depth += 1
			k += 1
		_line(off_depth == 0, "%s, blocked: each standing piece sorts at its foot's depth on the floor (%d off)" % [tag, off_depth])
		await _look_round(dir, tag, false)
	TownStairs.blocked = false
	M.loot.morning = false
	await M.go_to("town", "gate")
	if not _anew(false, "the switch off again"):
		_line(_stair_items() == 1 and _ours().is_empty(), "the switch off again: the look's own stairs, nothing of ours")
	# (to set beside it: floor 1's heap, the same fall seen from below; with `--cavein=1`, the cave-in being off in the checks' runs)
	if M.cave_in_on():
		for day in [false, true]:
			M.loot.morning = day
			await M.go_to("floor1", "stairs")
			# (the floor's name and the quest's line gone; he turned to look back at it)
			await M._wait(4.4)
			M.loot.prompt_t = 0.0
			M.guide._speak = {}
			h.face = Vector2(-1, 0)
			await M._wait(0.5)
			await M._snap("%s/%s_floor1_heap.png" % [dir, "day" if day else "night"])
		M.loot.morning = false
	print("TOWNSTAIRS DONE %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else ": " + str(bad)])
