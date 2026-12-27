## THE GREAT FURNACE (portal_run.gd's card of floor 3): the Stoker is the floor's boss, his furnace hall the end of the way. The floor is laid as it is;
## what is done to it here is done to the map as it is read (`lay`) and to its picture as it stands (`furnish`), only with the portal on.
##   TURNED ROUND (`turned`): in two of its layings his wing leaves the way by the second room, and his hall would lie halfway. There the hero comes out
##     at the far end, before the hall that was another's: its gateway is a wall of fire, the furnace's own breath, at his back; it flares once as he
##     comes out and settles (iron_anew.gd), and he goes the whole of the prison to where it comes from. The packs of that room are not there; the
##     lever's gate on the way stands open, for its lever is on the far side, and the lever is gone.
##   HOT, COLD, HOT (`chill`): the room he comes out in lies in the fire's light; the rooms between in the prison's own cold blue, their grates dark;
##     the last two before his hall glow again from under the floor; in the room before those only its grates do (`grates`). The floor's own colours, picked
##     for each tile by iron_anew.gd; nothing is painted for it. As he falls all of it goes cold, from the furnace outward.
##   AS IT IS: in the laying whose wing leaves the way late his hall lies last. The fire is at the end of a side arm then, and one of the floor's own
##     chests stands before it, from the nearest treasure room, so that nobody has gone there for nothing.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
## (how far from the fire he comes out, tiles)
const OUT := 9.0
const CHEST_OUT := 8.0

## Whether the floor he is on is turned round; the gateway that burns: {at, way (from it into the room before it)}.
static var turned := false
static var fire := {}
## A dot a tile, 255: no fire lights it; HIDDEN: the hall behind the wall of fire, of which nothing is seen while it burns; null: the floor as it is.
static var chill: Image = null
const HIDDEN := 128
const SPILL := 10.0
## (the room before the last two: its grates' fire lights so far round them, tiles)
const ROUND := 4.0
static var third := {}


## (portal_run.gd on_map) The map just read.
static func lay(map) -> void:
	turned = false
	fire = {}
	chill = null
	if not (map.furnace is Dictionary) or not (map.arena is Dictionary):
		return
	var g := int(map.furnace.get("gate", -1))
	if g < 0 or g >= map.doors.size():
		return
	var d: Dictionary = map.doors[g]
	fire = {"at": Vector2(d["middle"]["x"], d["middle"]["y"]), "way": (Vector2(0, 1) if d["alongX"] else Vector2(1, 0)) * float(d["out"])}
	# (his hall behind a door that wants a word, in a laying held back but still kept by a save: it stands open)
	for q in map.doors:
		if q["kind"] == "worddoor" and int(q["room"]) == int(map.arena["from"]):
			_open(map, q)
	var far := _walks(map, Vector2(map.arena["keeper"]["x"], map.arena["keeper"]["y"]))
	var before := _open_near(map, far, fire["at"] + fire["way"] * OUT)
	turned = _at(map, far, before) > _at(map, far, map.start)
	if turned:
		_turn(map, before)
	_cool(map, far, before)


static func _turn(map, before: Vector2) -> void:
	map.start = before
	map.start_face = fire["way"]
	for q in map.doors:
		if q["kind"] == "gate":
			_open(map, q)
	for p in map.props:
		if p["kind"] == "lever" and p.get("name", "") != "crank":
			p["kind"] = "gone"
			p["solid"] = false
			map.walk[int(p["ty"]) * map.w + int(p["tx"])] = 1


## The nearest tile to `p` with floor all round it, or `p`.
static func _open_near(map, far: PackedInt32Array, p: Vector2) -> Vector2:
	var best := p
	var bd := INF
	for dy in range(-4, 5):
		for dx in range(-4, 5):
			var t := Vector2(floorf(p.x) + dx + 0.5, floorf(p.y) + dy + 0.5)
			if t.distance_to(p) >= bd:
				continue
			var all := true
			for a in range(-1, 2):
				for b in range(-1, 2):
					if _at(map, far, t + Vector2(a, b)) < 0:
						all = false
			if all:
				bd = t.distance_to(p)
				best = t
	return best


static func _open(map, d: Dictionary) -> void:
	d["want"] = 1
	d["open"] = 1.0
	d["told"] = true
	for t in d["tiles" if d["kind"] == "gate" else "way"]:
		map.shut[int(t)] = 0
		map.walk[int(t)] = 1


## (portal_run.gd one_boss) Whether pack `id` of the floor's own stands where he comes out.
static func cleared(map, id: int) -> bool:
	if not turned or id < 0 or id >= map.packs.size():
		return false
	return map.in_room(map.room(int(map.packs[id])), map.start)


## (main.gd _build, the place drawn, its furnace there)
static func furnish(main) -> void:
	var map = main.map
	if fire.is_empty() or main.look == null:
		return
	if turned:
		for p in map.props:
			if p["kind"] == "gone":
				_hide(main.look, p)
		return
	# (the nearest treasure room's chest; of its two the one whose picture is whole: what stood before one in its old place is cut out of it)
	var to: Vector2 = main.loot.floor_near(fire["at"] + fire["way"] * CHEST_OUT) if main.loot.map == map else fire["at"] + fire["way"] * CHEST_OUT
	var best = null
	for p in map.props:
		if p["kind"] == "chest" and (best == null or Vector2(p["x"], p["y"]).distance_to(to) < Vector2(best["x"], best["y"]).distance_to(to)):
			best = p
	if best == null:
		return
	for p in map.props:
		if p["kind"] == "chest" and Vector2(p["x"], p["y"]).distance_to(Vector2(best["x"], best["y"])) < 4.0 and _dots(main.look, p) > _dots(main.look, best):
			best = p
	preload("res://scripts/camp_chest.gd").move(main, best, to)


## How many dots a chest's picture has.
static func _dots(look, p: Dictionary) -> int:
	var m = look.anew._movers.get("prop%d" % int(p["i"])) if look.anew != null else null
	if m == null or m["steps"].is_empty() or m["steps"][0].is_empty():
		return 0
	var s: Sprite2D = m["steps"][0][0]
	var i: Image = s.texture.get_image().get_region(Rect2i(s.region_rect))
	var n := 0
	for y in i.get_height():
		for x in i.get_width():
			if i.get_pixel(x, y).r > 0.0:
				n += 1
	return n


static func _hide(look, p: Dictionary) -> void:
	if look.anew != null:
		look.anew._show("prop%d" % int(p["i"]), -1)
	else:
		look.hide_stands_at(Vector2((float(p["x"]) - float(p["y"])) * 16.0, (float(p["x"]) + float(p["y"])) * 8.0), 6.0, true)


## Which tiles no fire lights (`far`: the steps from every tile to his hall).
static func _cool(map, far: PackedInt32Array, before: Vector2) -> void:
	var w: int = map.w
	# (the way he goes, and the rooms on it in turn)
	var road := PackedInt32Array([int(map.start.y) * w + int(map.start.x)])
	while far[road[-1]] > 0:
		for o in [road[-1] - 1, road[-1] + 1, road[-1] - w, road[-1] + w]:
			if far[o] == far[road[-1]] - 1:
				road.append(o)
				break
	var rooms: Array = []
	for i in road:
		for r in map.rooms:
			if map.in_room(r, Vector2(i % w, i / w)) and (rooms.is_empty() or rooms[-1] != r):
				rooms.append(r)
	if rooms.size() < 5:
		return
	third = rooms[-3]
	var first: Dictionary = rooms[0]
	var last: Dictionary = rooms[-2]
	var into := 0
	var out_of := 0
	for i in road:
		if into == 0 and map.in_room(last, Vector2(i % w, i / w)):
			into = far[i]
	var from := _walks(map, map.start)
	for i in road:
		if map.in_room(first, Vector2(i % w, i / w)):
			out_of = from[i]
	# (in the laying as it is, the room before the wall of fire has its light as well)
	var by := {}
	if not turned:
		for r in map.rooms:
			if map.in_room(r, before):
				by = r
	var at_fire := _walks(map, fire["at"] + fire["way"] * 1.5) if not by.is_empty() else PackedInt32Array()
	var cold := PackedByteArray()
	cold.resize(far.size())
	var known := PackedInt32Array()
	for i in far.size():
		if far[i] < 0:
			continue
		var t := Vector2(i % w, i / w)
		var over := minf(float(far[i] - into), float(from[i] - out_of))
		if map.in_room(first, t) or map.in_room(last, t) or map.in_room(rooms[-1], t) or map.in_room(by, t):
			over = 0.0
		elif not at_fire.is_empty():
			over = minf(over, float(at_fire[i]) - 26.0)
		# (its edge torn, tile by tile)
		cold[i] = 0 if over <= 0.0 or over < SPILL and (hash(i * 7919) & 255) / 255.0 > over / SPILL else 255
		known.append(i)
	# (a wall as the floor before it; one between the hall that is shut and another room is the other room's)
	var shut: Dictionary = {}
	for r in map.rooms:
		if str(r.get("kind", "")) == "boss":
			shut = r
	var done := PackedByteArray()
	done.resize(far.size())
	var inside := PackedInt32Array()
	for i in known:
		done[i] = 1
		if map.in_room(shut, Vector2(i % w, i / w)):
			cold[i] = HIDDEN
			inside.append(i)
	known = PackedInt32Array(Array(known).filter(func(i): return cold[i] != HIDDEN))
	for ring in 12:
		if ring == 3:
			known.append_array(inside)
		var next := PackedInt32Array()
		for i in known:
			for o in [i - 1, i + 1, i - w, i + w]:
				if o >= 0 and o < done.size() and done[o] == 0:
					done[o] = 1
					cold[o] = cold[i]
					next.append(o)
		known = next
	# (ALL OF IT BURNS, since 27 December 2026: this level's light is fire from below, in every room; only the hall behind the wall of fire is still hidden, and as the
	# Stoker falls it all goes cold. Before, the rooms between lay in a cold blue, their grates dark.)
	for i in cold.size():
		if cold[i] == 255:
			cold[i] = 0
	chill = Image.create_from_data(w, far.size() / w, false, Image.FORMAT_R8, cold)


## (iron_anew.gd lay) The grates of the floor, as it is painted ([Rect2 ...] each): those of the third room before his hall burn.
static func grates(all: Array) -> void:
	if chill == null:
		return
	var w := chill.get_width()
	var h := chill.get_height()
	for g in all:
		var r: Rect2 = g[0]
		var m := r.get_center()
		if third.is_empty() or m.x < float(third["x"]) or m.y < float(third["y"]) or m.x >= float(third["x"]) + float(third["w"]) or m.y >= float(third["y"]) + float(third["h"]):
			continue
		for y in range(maxi(0, int(r.position.y - ROUND) - 1), mini(h, int(r.end.y + ROUND) + 2)):
			for x in range(maxi(0, int(r.position.x - ROUND) - 1), mini(w, int(r.end.x + ROUND) + 2)):
				var p := Vector2(x + 0.5, y + 0.5)
				var d := p.distance_to(p.clamp(r.position, r.end))
				if d < ROUND * (0.6 + 0.4 * (hash((y * w + x) * 7919) & 255) / 255.0) and chill.get_pixel(x, y).r > 0.6:
					chill.set_pixel(x, y, Color(0, 0, 0))


## Whether no fire lights the floor at `p`.
static func cold_at(p: Vector2) -> bool:
	var x := int(p.x)
	var y := int(p.y)
	return chill != null and x >= 0 and y >= 0 and x < chill.get_width() and y < chill.get_height() and chill.get_pixel(x, y).r > 0.4


## Whether `p` is in the hall behind the fire.
static func hidden_at(p: Vector2) -> bool:
	return cold_at(p) and chill.get_pixel(int(p.x), int(p.y)).r < 0.6


## The fire out: that hall is a cold room like the others.
static func show_hall() -> void:
	if chill == null:
		return
	var d := chill.get_data()
	for i in d.size():
		if d[i] == HIDDEN:
			d[i] = 255
	chill = Image.create_from_data(chill.get_width(), chill.get_height(), false, Image.FORMAT_R8, d)


## Steps on foot from `from` to every tile, every door counted open; -1: not to be come to.
static func _walks(map, from: Vector2) -> PackedInt32Array:
	var way := {}
	for d in map.doors:
		for i in d.get("way", []) + d.get("tiles", []):
			way[int(i)] = true
	var out := PackedInt32Array()
	out.resize(map.walk.size())
	out.fill(-1)
	var q := PackedInt32Array([int(from.y) * map.w + int(from.x)])
	out[q[0]] = 0
	var k := 0
	while k < q.size():
		var i := q[k]
		k += 1
		for o in [i - 1, i + 1, i - map.w, i + map.w]:
			if o >= 0 and o < out.size() and out[o] < 0 and (map.walk[o] != 0 or way.has(o)):
				out[o] = out[i] + 1
				q.append(o)
	return out


static func _at(map, far: PackedInt32Array, p: Vector2) -> int:
	return far[int(p.y) * map.w + int(p.x)]
