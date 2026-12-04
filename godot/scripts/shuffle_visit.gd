## A FLOOR'S PACKS LAID ANEW EACH VISIT (his words, 3 Dec 2026: “Can I get a different seed for a level if I die or leave it?”, and
## told the floors are made once, as the game is built: “If the monsters and chests can be done easily that would be nice, then add
## the floors changing to the list for later”). Behind main.gd SHUFFLE_EACH_VISIT (gameplay; nothing of the look changes).
##   EACH TIME HE COMES ONTO A FLOOR (a story floor, or an endless level, which is one of them) its map is as it is, and its
##   ORDINARY PACKS are dealt out afresh among the floor's own ordinary pack spots: which pack stands at which spot, by the visit's own
##   number (main.gd visit_seed, kept with the run, so that a game brought back onto the same floor lays it as before). A pack goes
##   whole (its leader and every one of it, the same monsters, the same pay) to the spot of another pack of the same kind of place:
##   a plain room's pack to a plain room, an elite room's to an elite room, a pack on the road between rooms (no room) to another
##   such, and on the open ground (land.json) a pack of the way to the way, a side place's to a side place. Its members stand where
##   that spot's own stood (the leader where its leader stood); one more than the spot held, on open floor near it, inside its room,
##   clear of every other, never within 12 tiles of a lookout. So every spot stays one the map-maker chose: inside a room or on its
##   road, apart from the others, away from where he comes in; and no pack is bigger than before. The floor's totals stay the same.
##   KEPT EXACTLY WHERE THEY ARE: the bosses and every monster of no pack (the keybearers, the Stoker, the Chained One, the Warchief,
##   the Mist Wolf...), the strongholds' guards (packs past the map's own), and every pack of a room that is not a plain or elite
##   room (the start, guardians and lairs, treasure vaults, the boss's) or that the map marks as a set room (`temple`, `stoker`,
##   `row`, `gated`, `nook`, `locks`), or that a set piece names (the keybearers' ground and the way's room before it, a lever's room,
##   a gate's, the furnace's and the Stoker's arena, a lookout's, any room a boss or one of no pack stands in); and a pack with one of the cell row's own in it or a patient in a bed (floor 14).
##   CHESTS stay where they stand (their pictures are the floor's look, and a chest is a chest wherever it is): what is in one is
##   rolled as it opens (loot.gd from_chest), new each visit already.
extends RefCounted

const FloorMap := preload("res://scripts/floor_map.gd")

## (rooms the map marks as set rooms: dungeon.ts, longer_floors.ts, cell_row)
const SET_FLAGS := ["temple", "stoker", "row", "gated", "nook", "locks"]
## (the rooms whose packs may be dealt out)
const KINDS := ["normal", "elite"]
## (no monster within this of a lookout: longer_floors.ts LONGER.quiet)
const QUIET := 12.0
## (how near one more of a pack stands to another monster at least)
const APART := 0.8


## The group of places a pack's spot is of ("" for one kept where it is).
static func group_of(pid: int, ms: Array, map: FloorMap, set_rooms: Dictionary, roles: Dictionary) -> String:
	if pid < 0 or pid >= map.packs.size():
		return ""
	for m in ms:
		if bool(m.get("boss", false)) or m.get("row") != null:
			return ""
		var a1 = m.get("a1")
		if a1 is Dictionary and a1.has("bed"):
			return ""
	var rid := int(map.packs[pid])
	if rid < 0:
		return "road"
	var r: Dictionary = map.room(rid)
	if r.is_empty() or set_rooms.has(rid) or not KINDS.has(str(r.get("kind", ""))):
		return ""
	for f in SET_FLAGS:
		var v = r.get(f)
		if v != null and v != false:
			return ""
	return "%s/%s" % [r["kind"], roles.get(rid, "")]


## The rooms a set piece names.
static func set_rooms_of(map: FloorMap) -> Dictionary:
	var out := {}
	var add := func(v) -> void:
		if v != null and (v is int or v is float):
			out[int(v)] = true
	if map.key_gate is Dictionary:
		add.call(map.key_gate.get("room"))
		# (and the way up to the keybearers' ground, the room before it, as today: key_gate.gd, check_key_gate.gd "room 9")
		var before := int(map.room(int(map.key_gate.get("room", -1))).get("path", -9)) - 1
		for r in map.rooms:
			if before >= 0 and int(r.get("path", -9)) == before:
				add.call(r.get("id"))
	for l in map.levers:
		add.call(l.get("room"))
	for d in map.doors:
		if str(d.get("kind", "")) != "door":
			add.call(d.get("room"))
	for o in map.lookouts:
		add.call(o.get("room"))
	for x in [map.furnace, map.arena]:
		if x is Dictionary:
			add.call(x.get("room"))
	return out


## (each room's part on the open ground: path, side, lair...)
static func roles_of(map: FloorMap) -> Dictionary:
	var out := {}
	if map.land is Dictionary:
		for a in map.land.get("areas", []):
			if a is Dictionary and a.get("room") != null:
				out[int(a["room"])] = str(a.get("role", ""))
	return out


## Deal the floor's ordinary packs out anew by `seed` (the same seed, the same floor laid the same). `data`: the floor's monsters.json
## as read (its monsters' x and y changed in place); `map`: its map (its `packs`, each pack's room, changed to the room it is dealt
## to). Returns {seed, groups: {group: [pack ids]}, moved: {pack id: the pack whose spot it took}}.
static func lay(data: Dictionary, map: FloorMap, seed: int) -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	var out := {"seed": seed, "groups": {}, "moved": {}}
	var packs := {}
	var order: Array = []
	for m in data.get("monsters", []):
		if not (m is Dictionary):
			continue
		var pid := int(m.get("packId", -1))
		if not packs.has(pid):
			packs[pid] = []
			order.append(pid)
		packs[pid].append(m)
	var set_rooms := set_rooms_of(map)
	# (the rooms a boss or one of no pack stands in, as the files lay them: the keybearers' first, the Stoker's, the Warchief's...)
	for pid in order:
		if pid >= 0:
			continue
		for m in packs[pid]:
			var p := Vector2(float(m["x"]), float(m["y"]))
			for r in map.rooms:
				if FloorMap.in_room(r, p):
					set_rooms[int(r["id"])] = true
	for m in data.get("monsters", []):
		if m is Dictionary and bool(m.get("boss", false)):
			for r in map.rooms:
				if FloorMap.in_room(r, Vector2(float(m["x"]), float(m["y"]))):
					set_rooms[int(r["id"])] = true
	var roles := roles_of(map)
	var groups := {}
	for pid in order:
		var g := group_of(pid, packs[pid], map, set_rooms, roles)
		if g == "":
			continue
		if not groups.has(g):
			groups[g] = []
		groups[g].append(pid)
	# (every spot as it was laid: its places, the leader's first, then the nearest its middle; its room)
	var spots := {}
	var taken: Array = []
	for m in data.get("monsters", []):
		if m is Dictionary:
			taken.append(Vector2(float(m["x"]), float(m["y"])))
	for g in groups:
		for pid in groups[g]:
			spots[pid] = _spot(packs[pid], int(map.packs[pid]))
	var keys: Array = groups.keys()
	keys.sort()
	for g in keys:
		var ids: Array = groups[g]
		ids.sort()
		out["groups"][g] = ids.duplicate()
		if ids.size() < 2:
			continue
		var to: Array = ids.duplicate()
		for i in range(to.size() - 1, 0, -1):
			var j := rng.randi_range(0, i)
			var t = to[i]
			to[i] = to[j]
			to[j] = t
		for i in ids.size():
			var pid: int = ids[i]
			var at: int = to[i]
			if at == pid:
				continue
			_place(packs[pid], spots[at], map, taken, rng)
			map.packs[pid] = int(spots[at]["room"])
			out["moved"][pid] = at
	return out


static func _spot(ms: Array, room: int) -> Dictionary:
	var mid := Vector2.ZERO
	for m in ms:
		mid += Vector2(float(m["x"]), float(m["y"]))
	mid /= maxf(1.0, ms.size())
	var lead: Array = []
	var rest: Array = []
	for m in ms:
		var p := Vector2(float(m["x"]), float(m["y"]))
		if str(m.get("rarity", "")) == "leader" and lead.is_empty():
			lead.append(p)
		else:
			rest.append(p)
	rest.sort_custom(func(a, b) -> bool: return a.distance_to(mid) < b.distance_to(mid))
	return {"at": lead + rest, "mid": mid, "room": room}


## A pack set down at a spot: its leader where the spot's leader stood, the others where the spot's others stood, nearest its middle
## first; one more than the spot held on open floor near its middle (inside its room, clear of every other, away from a lookout).
static func _place(ms: Array, spot: Dictionary, map: FloorMap, taken: Array, rng: RandomNumberGenerator) -> void:
	var lead: Array = []
	var rest: Array = []
	for m in ms:
		if str(m.get("rarity", "")) == "leader" and lead.is_empty():
			lead.append(m)
		else:
			rest.append(m)
	var at: Array = spot["at"]
	var room: Dictionary = map.room(int(spot["room"])) if int(spot["room"]) >= 0 else {}
	var i := 0
	for m in lead + rest:
		var p: Vector2
		if i < at.size():
			p = at[i]
		else:
			p = _free(spot, room, map, taken, rng)
			taken.append(p)
		m["x"] = p.x
		m["y"] = p.y
		i += 1


static func _free(spot: Dictionary, room: Dictionary, map: FloorMap, taken: Array, rng: RandomNumberGenerator) -> Vector2:
	var mid: Vector2 = spot["mid"]
	for r in range(0, 6):
		var ok: Array = []
		for dy in range(-r, r + 1):
			for dx in range(-r, r + 1):
				if maxi(absi(dx), absi(dy)) != r:
					continue
				var tx := floori(mid.x) + dx
				var ty := floori(mid.y) + dy
				var c := Vector2(tx + 0.5, ty + 0.5)
				if fits(c, room, map, taken):
					ok.append(c)
		if not ok.is_empty():
			return ok[rng.randi_range(0, ok.size() - 1)]
	return spot["at"][spot["at"].size() - 1]


## Whether one more of a pack may stand at `c`: on open floor (and its tiles round it walkable, out of a doorway), inside the
## spot's room, clear of every other monster, never within 12 tiles of a lookout.
static func fits(c: Vector2, room: Dictionary, map: FloorMap, taken: Array) -> bool:
	var tx := floori(c.x)
	var ty := floori(c.y)
	if not map.passable(tx, ty):
		return false
	if not room.is_empty() and not FloorMap.in_room(room, c):
		return false
	if map.fence != null and map.fence is Callable and not map.fence.call(c.x, c.y, 0.4):
		return false
	for o in map.lookouts:
		if Vector2(float(o["x"]), float(o["y"])).distance_to(c) < QUIET:
			return false
	for p in taken:
		if p.distance_to(c) < APART:
			return false
	return true
