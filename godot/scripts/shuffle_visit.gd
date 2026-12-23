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
##   room (the start, guardians and lairs, treasure vaults, the boss's) or that the map marks as a set room (`temple`, `stoker`, `breach`,
##   `row`, `gated`, `nook`, `locks`), or that a set piece names (the keybearers' ground and the way's room before it, a lever's room,
##   a gate's, the furnace's and the Stoker's arena, a lookout's, any room a boss or one of no pack stands in); and a pack with one of the cell row's own in it or a patient in a bed (floor 14).
##   CHESTS stay where they stand (their pictures are the floor's look, and a chest is a chest wherever it is): what is in one is
##   rolled as it opens (loot.gd from_chest), new each visit already.
## NEW KINDS AND NEW WORDS EACH VISIT (his question, 4 Dec 2026, “Will the monsters have different words?”; asked whether the packs
## should roll new words each visit too, his pick: “Yes, new words each visit (Recommended)”; and his next, “And different mob type as
## well”). Behind main.gd NEW_EACH_VISIT, with the deal (`roll`, lay). EVERY PACK THE DEAL MAY MOVE (those of its groups, and none of
## those kept above) is made anew on each visit, by the visit's number, before it is dealt:
##   ITS KIND (and with it how many, and plain, blue or yellow): those of a pack of the floor's own of the same kind of place (its
##   group), drawn among them alike, the pack itself among them. So the floor's own map-maker's rules stand as he made them for that
##   floor and that place (which kinds a floor or an area has and how often, a kind's pack size, a road's pack smaller, an elite
##   room's yellow, bats never led, the gardeners' corner theirs...); no kind comes where none of it stood, and their pictures are
##   the floor's own. Its members are that pack's as the files have them (their pictures, forms, life, blows, pace, pay), its
##   number theirs (those more than its spot held each stand near it, as one more does above, and nearer than 10 tiles).
##   ITS WORDS: as many as it had, drawn anew from the words found at this level (game.ts drawWords: loot.gd words_found_at, the
##   level's own: the city's from floor 11, the High City's from 16), never two of Flame, Frost and Lightning; a blue pack's on every
##   one of it, a yellow pack's on its leader and at half on his minions (`half`). What the words make, as game.ts spawn makes it:
##   its name (the words' fronts before its kind's name), its life (Power, x1.3 at full: the floor's life for its kind and rank
##   with them), its blows (Power, x1.4), its pace (Swift, x1.35), Guarding's shield (a fifth of its life); a minion half of each.
##   Its pay is its kind's and rank's, not its words'. A leader that carried a word carries one of his new ones (tilted and kept to
##   what may drop here after, as every carried word is: main.gd).
##   A pack whose numbers are not as spawn makes them from its kind and words (floor 1's first pack, the softball) is left as dealt,
##   and is never what another is made as.
## THE BOSSES' WORDS NEW EACH VISIT (his words, 4 Dec 2026: “I want the boss's words to be randomized as well”). Behind main.gd
## BOSS_WORDS_EACH_VISIT, with the roll (`roll.bosses`). EVERY FLOOR BOSS (a story floor's, an endless level's: `boss` in the files)
## keeps his kind, place, fight, story and pay, and rolls new words on each visit, by a draw of his own from the visit's number: as
## many as he has in the files, from the words found at this level (as the packs' above), never two of Flame, Frost and Lightning
## (game.ts drawWords). What they make, as game.ts spawn makes it for a boss (`boss_made`): his name (the words' fronts before his
## kind's, "The" first; a Warden of a fifth floor "Greater"), his life (his kind's x (1 + 0.4 a floor below the first), x2 on a fifth
## floor, x his own BOSS_LIFE, Power x1.3), his blows (DEPTH_SCALE.dmg, Power x1.4), his pace (his BOSS_PACE or his kind's, Swift
## x1.35), Guarding's shield (a fifth of his life); the word he carries first one of his new ones, the rest he carries (spare drops,
## none of his words) as the files have them, one his new words took drawn again. No boss's fight goes by a word of his own (only by
## what a word does on any monster: monster.gd word_share), so none is kept. A boss whose numbers are not as spawn makes them from
## his kind and words is left as he is (none is today).
extends RefCounted

const FloorMap := preload("res://scripts/floor_map.gd")
const Words := preload("res://scripts/words.gd")

## (rooms the map marks as set rooms: dungeon.ts, longer_floors.ts, cell_row; floor 4 longer's breach, its pass-by and gallery: diggers_breach_way.ts)
const SET_FLAGS := ["temple", "stoker", "row", "gated", "nook", "locks", "breach"]
## (the rooms whose packs may be dealt out)
const KINDS := ["normal", "elite"]
## (no monster within this of a lookout: longer_floors.ts LONGER.quiet)
const QUIET := 12.0
## (how near one more of a pack stands to another monster at least)
const APART := 0.8
## (game.ts spawn and defs.ts: a monster's life by its floor, DEPTH_SCALE.life; a yellow pack's leader's life, PACKS.leaderLife, and a
## blue pack's, PACKS.blueLife; Power's life and blows, Swift's pace, Guarding's shield, GUARD.monster; a minion's share, PACKS.minion)
const DEPTH_LIFE := 0.35
const LEADER_LIFE := 3.0
const BLUE_LIFE := 1.2
const POWER_LIFE := 0.3
const POWER_DMG := 0.4
const SWIFT_PACE := 0.35
const GUARD_SHIELD := 0.2
const MINION := 0.5
const ELEMENTS := ["fire", "frost", "lightning"]
## (game.ts spawn for a boss: his life by the floor, x(1 + 0.4 (depth - 1)); defs.ts DEPTH_SCALE.dmg, his blows by the floor; BOSS_LIFE,
## each boss's life times his own; BOSS_PACE, the pace each walks at in place of his kind's (the Headsman's with HEADSMAN2_FIGHT, on))
const BOSS_DEPTH_LIFE := 0.4
const DEPTH_DMG := 0.22
const BOSS_LIFE := {"headsman": 2.5, "chained": 2.5, "amalgam": 2.5, "fleshmancer": 2.5, "unfinished": 3.0, "queen": 1.5, "cantor": 3.0, "stag": 3.0, "eye": 1.0, "crier": 3.0, "ratking": 3.0, "palimpsest": 3.0, "physician": 3.0, "censor": 1.5, "scraper": 3.0, "quill": 3.0, "princess": 1.5, "prince": 1.5, "gqueen": 1.5, "gking": 1.5, "moth": 1.5, "wsboss": 2.0}
const BOSS_PACE := {"headsman": 2.6, "ratking": 2.4, "scraper": 2.2, "physician": 1.8, "censor": 1.6, "fleshmancer": 1.6, "cantor": 1.4}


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
		if v != null and not (v is bool and v == false):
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
## to). `roll` (NEW KINDS AND NEW WORDS EACH VISIT; empty: none): {pool: the words found at this level, depth: the floor's (its
## files'), kinds: whether its kind is drawn too, bosses: whether the bosses' words are drawn anew too}. Returns {seed, groups: {group:
## [pack ids]}, moved: {pack id: the pack whose spot it took}, rolled: {pack id: {from: the pack it was made as, kind, words}}, bosses:
## {boss id: {kind, was: his words in the files, words: his new ones}} (one left as he is not in it)}.
static func lay(data: Dictionary, map: FloorMap, seed: int, roll := {}) -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	var out := {"seed": seed, "groups": {}, "moved": {}, "rolled": {}, "bosses": {}}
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
	# (THE QUESTS, ONE FLOOR EACH, `roll.royals`: one pack of each royal's kept as the files lay it, so that the royal court can be won)
	var royals := {}
	for pid in order:
		var g := group_of(pid, packs[pid], map, set_rooms, roles)
		if g == "":
			continue
		if bool(roll.get("royals", false)):
			var r := str((packs[pid][0] as Dictionary).get("royal", ""))
			if r != "" and r != "<null>" and not royals.has(r):
				royals[r] = pid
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
	if not roll.is_empty():
		_roll(data, packs, groups, keys, roll, seed, out)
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
				# (made as another pack of its group: set down at its own spot)
				if out["rolled"].has(pid) and int(out["rolled"][pid]["from"]) != pid:
					_place(packs[pid], spots[pid], map, taken, rng)
				continue
			_place(packs[pid], spots[at], map, taken, rng)
			map.packs[pid] = int(spots[at]["room"])
			out["moved"][pid] = at
	if bool(roll.get("bosses", false)):
		bosses_anew(data, seed, roll.get("pool", []), int(roll.get("depth", 1)), out)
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
	for r in range(0, 10):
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


## NEW KINDS AND NEW WORDS EACH VISIT (above): every pack of the groups made anew by `roll`, by a draw of its own from the visit's
## number (so that the deal itself is drawn as it was). `packs` and `data`'s monsters changed in place: a pack's members those of the
## pack it is made as (its own numbers kept, new ones for more), with their new words.
static func _roll(data: Dictionary, packs: Dictionary, groups: Dictionary, keys: Array, roll: Dictionary, seed: int, out: Dictionary) -> void:
	var rr := RandomNumberGenerator.new()
	rr.seed = (seed ^ 0x2f6b1d93) & 0x7fffffff
	var pool: Array = roll.get("pool", [])
	var depth := int(roll.get("depth", 1))
	var defs: Dictionary = data.get("defs", {})
	var kinds := bool(roll.get("kinds", false))
	var next := 0
	for m in data.get("monsters", []):
		if m is Dictionary:
			next = maxi(next, int(m.get("id", 0)) + 1)
	# (each as the files have it, before any is made anew: what the others are made as)
	var was := {}
	for g in keys:
		for pid in groups[g]:
			was[pid] = (packs[pid] as Array).map(func(m): return (m as Dictionary).duplicate(true))
	var made := {}
	for g in keys:
		var ids: Array = (groups[g] as Array).duplicate()
		ids.sort()
		var like: Array = ids.filter(func(pid): return as_spawned(was[pid], defs, depth))
		for pid in ids:
			if not like.has(pid):
				continue
			var from: int = like[rr.randi_range(0, like.size() - 1)] if kinds else pid
			var src: Array = was[from]
			var n := 0
			for m in src:
				n = maxi(n, (m.get("words", []) as Array).size())
			var ws := draw_words(pool, n, rr)
			var mine: Array = (packs[pid] as Array).map(func(m): return int(m["id"]))
			var ids_of := {}
			for i in src.size():
				if i < mine.size():
					ids_of[int(src[i]["id"])] = mine[i]
				else:
					ids_of[int(src[i]["id"])] = next
					next += 1
			var ms: Array = []
			for m in src:
				var d := reworded(m, ws, defs, depth, rr)
				d["id"] = ids_of[int(m["id"])]
				d["packId"] = pid
				# (THE MASQUE: a dancer's partner, one of its own pack, by its new number)
				var a1 = d.get("a1")
				if a1 is Dictionary and a1.has("partner"):
					a1["partner"] = int(ids_of.get(int(a1["partner"]), -1))
				ms.append(d)
			made[pid] = ms
			out["rolled"][pid] = {"from": from, "kind": str(src[0]["kind"]), "words": ws.duplicate()}
	if made.is_empty():
		return
	var all: Array = []
	var put := {}
	for m in data.get("monsters", []):
		var pid := int(m.get("packId", -1)) if m is Dictionary else -1
		if not made.has(pid):
			all.append(m)
		elif not put.has(pid):
			put[pid] = true
			all.append_array(made[pid])
	data["monsters"] = all
	for pid in made:
		packs[pid] = made[pid]


## `n` different words of `pool`, never two of Flame, Frost and Lightning (game.ts drawWords).
static func draw_words(pool: Array, n: int, rr: RandomNumberGenerator) -> Array:
	var got: Array = []
	var left: Array = pool.duplicate()
	while got.size() < n and not left.is_empty():
		var w := str(left.pop_at(rr.randi_range(0, left.size() - 1)))
		if ELEMENTS.has(w) and got.any(func(o): return ELEMENTS.has(o)):
			continue
		got.append(w)
	return got


## How much of word `w` monster `m` has (defs.ts wordShare): all of it, a minion's half of its leader's, or none.
static func share(m: Dictionary, w: String) -> float:
	if not (m.get("words", []) as Array).has(w):
		return 0.0
	return MINION if (m.get("half", []) as Array).has(w) else 1.0


## Its life without its words, as game.ts spawn makes it: its kind's, by the floor (DEPTH_SCALE.life), by its rank.
static func base_life(m: Dictionary, def: Dictionary, depth: int) -> float:
	var r := str(m.get("rarity", ""))
	var k := LEADER_LIFE if r == "leader" else (BLUE_LIFE if r == "blue" else 1.0)
	return float(def.get("life", 0)) * (1.0 + DEPTH_LIFE * float(depth - 1)) * k


## (Math.round: a half up)
static func _round(v: float) -> float:
	return floorf(v + 0.5)


## Its name with words `ws` (game.ts spawn): a blue pack's one and a yellow pack's leader named by their words' fronts before its
## kind's name ("The" kept first); any other as it was.
static func named(m: Dictionary, ws: Array) -> String:
	var name := str(m.get("name", ""))
	var r := str(m.get("rarity", ""))
	if not (r == "blue" or r == "leader") or (m.get("words", []) as Array).is_empty():
		return name
	var the := "The " if name.begins_with("The ") else ""
	var rest := name.substr(the.length())
	var pre := " ".join(PackedStringArray((m["words"] as Array).map(func(w): return str(Words.word(str(w))["front"]))))
	if pre != "" and rest.begins_with(pre + " "):
		rest = rest.substr(pre.length() + 1)
	var parts: Array = ws.map(func(w): return str(Words.word(str(w))["front"]))
	parts.append(rest)
	return the + " ".join(PackedStringArray(parts))


## Whether pack `ms` is as game.ts spawn makes it from its kinds and words (and so may be made anew, and others as it): each one's
## life, shield and name its kind's, rank's and words' at `depth`; one set of words for the pack, at half on a minion.
static func as_spawned(ms: Array, defs: Dictionary, depth: int) -> bool:
	if ms.is_empty():
		return false
	var ws = null
	for m in ms:
		if not defs.has(str(m.get("kind", ""))):
			return false
		var mw: Array = m.get("words", [])
		var r := str(m.get("rarity", ""))
		if not mw.is_empty():
			if ws == null:
				ws = mw
			elif str(ws) != str(mw):
				return false
		if r == "minion" and str(m.get("half", [])) != str(mw):
			return false
		if r != "minion" and not (m.get("half", []) as Array).is_empty():
			return false
		var life := _round(base_life(m, defs[str(m["kind"])], depth) * (1.0 + POWER_LIFE * share(m, "power")))
		if absf(life - float(m["maxLife"])) > 0.01 or absf(float(m["life"]) - float(m["maxLife"])) > 0.01:
			return false
		if absf(_round(life * GUARD_SHIELD * share(m, "guarding")) - float(m.get("shield", 0))) > 0.01:
			return false
		if not mw.is_empty() and named(m, mw) != str(m.get("name", "")):
			return false
	return true


## One of a pack made anew: `m` as the files have it, with the words `ws` (none, if it had none) and what they make (game.ts spawn).
static func reworded(m: Dictionary, ws: Array, defs: Dictionary, depth: int, rr: RandomNumberGenerator) -> Dictionary:
	var d: Dictionary = m.duplicate(true)
	var had: Array = m.get("words", [])
	var now: Array = [] if had.is_empty() else ws.duplicate()
	d["words"] = now
	d["half"] = now.duplicate() if not (m.get("half", []) as Array).is_empty() else []
	var p0 := share(m, "power")
	var s0 := share(m, "swift")
	var p := share(d, "power")
	var s := share(d, "swift")
	var life := _round(base_life(m, defs[str(m["kind"])], depth) * (1.0 + POWER_LIFE * p))
	d["life"] = life
	d["maxLife"] = life
	d["dmgMin"] = float(m["dmgMin"]) / (1.0 + POWER_DMG * p0) * (1.0 + POWER_DMG * p)
	d["dmgMax"] = float(m["dmgMax"]) / (1.0 + POWER_DMG * p0) * (1.0 + POWER_DMG * p)
	d["speed"] = float(m["speed"]) / (1.0 + SWIFT_PACE * s0) * (1.0 + SWIFT_PACE * s)
	d["shield"] = _round(life * GUARD_SHIELD * share(d, "guarding"))
	d["name"] = named(m, now)
	if not (m.get("carries", []) as Array).is_empty():
		d["carries"] = [] if now.is_empty() else [now[rr.randi_range(0, now.size() - 1)]]
	return d


## THE BOSSES' WORDS NEW EACH VISIT (above): every boss of `data` (its monsters changed in place) with new words from `pool`, by a draw
## of its own from the visit's number `seed`, and what they make (`boss_made`). Those made anew written into `out.bosses`.
static func bosses_anew(data: Dictionary, seed: int, pool: Array, depth: int, out: Dictionary) -> void:
	var rb := RandomNumberGenerator.new()
	rb.seed = (seed ^ 0x5b0d1e47) & 0x7fffffff
	var defs: Dictionary = data.get("defs", {})
	if not out.has("bosses"):
		out["bosses"] = {}
	for m in data.get("monsters", []):
		if not (m is Dictionary) or not bool(m.get("boss", false)):
			continue
		var was: Array = (m.get("words", []) as Array).duplicate()
		if was.is_empty() or not boss_as_spawned(m, defs, depth):
			continue
		var ws := draw_words(pool, was.size(), rb)
		var made := boss_made(m, ws, defs[str(m["kind"])], depth)
		for k in made:
			m[k] = made[k]
		m["words"] = ws
		m["half"] = []
		# (what he carries: the first one of his words, as spawn has it; the rest spare drops, kept, one his new words took drawn again)
		var had: Array = m.get("carries", [])
		if not had.is_empty() and not ws.is_empty():
			var c: Array = [ws[rb.randi_range(0, ws.size() - 1)]]
			for i in range(1, had.size()):
				var w := str(had[i])
				if c.has(w) or ws.has(w):
					var spare: Array = pool.filter(func(o): return not c.has(o) and not ws.has(o))
					if spare.is_empty():
						continue
					w = str(spare[rb.randi_range(0, spare.size() - 1)])
				c.append(w)
			m["carries"] = c
		out["bosses"][int(m["id"])] = {"kind": str(m["kind"]), "was": was, "words": ws.duplicate()}


## A boss's name, life, blows, pace and shield with words `ws`, as game.ts spawn makes them for a boss of his kind (`def`, the files'
## defs) at `depth` (the floor's: what an endless level makes more of him comes after, monsters.gd strength).
static func boss_made(m: Dictionary, ws: Array, def: Dictionary, depth: int) -> Dictionary:
	var kind := str(m["kind"])
	var has := {"words": ws, "half": []}
	var greater := depth % 5 == 0
	var life := float(def["life"]) * (1.0 + BOSS_DEPTH_LIFE * float(depth - 1))
	var dm := 1.0 + DEPTH_DMG * float(depth - 1)
	if greater:
		life *= 2.0
	life *= float(BOSS_LIFE.get(kind, 1.0))
	var power := share(has, "power")
	if power > 0.0:
		life *= 1.0 + POWER_LIFE * power
		dm *= 1.0 + POWER_DMG * power
	var base := str(def.get("name", kind))
	var the := "The " if base.begins_with("The ") else ""
	var parts: Array = ws.map(func(w): return str(Words.word(str(w))["front"]))
	parts.append(base.substr(the.length()))
	var name := the + " ".join(PackedStringArray(parts))
	if greater and kind == "warden":
		name = "Greater " + name
	var lr := _round(life)
	return {"name": name, "life": lr, "maxLife": lr, "dmgMin": float(def["dmgMin"]) * dm, "dmgMax": float(def["dmgMax"]) * dm,
		"speed": float(BOSS_PACE.get(kind, def["speed"])) * (1.0 + SWIFT_PACE * share(has, "swift")),
		"shield": _round(lr * GUARD_SHIELD * share(has, "guarding"))}


## Whether boss `m` is as game.ts spawn makes a boss from his kind and his own words at `depth`: his name, life, blows, pace and
## shield just those of `boss_made` with his words (and so may be made anew).
static func boss_as_spawned(m: Dictionary, defs: Dictionary, depth: int) -> bool:
	if not defs.has(str(m.get("kind", ""))) or not (m.get("half", []) as Array).is_empty():
		return false
	return boss_differs(m, boss_made(m, m.get("words", []), defs[str(m["kind"])], depth)).is_empty()


## (what of `m` is not as `made` has it: [key, his, made's] each)
static func boss_differs(m: Dictionary, made: Dictionary) -> Array:
	var out: Array = []
	for k in made:
		var a = m.get(k)
		var b = made[k]
		var same: bool
		if b is String:
			same = str(a) == b
		else:
			same = a != null and absf(float(a) - float(b)) <= 1e-9 * maxf(1.0, absf(float(b)))
		if not same:
			out.append([k, a, b])
	return out
