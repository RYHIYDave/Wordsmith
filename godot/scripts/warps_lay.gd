## WHAT A WARP LAYS ON ITS FLOOR (warps.gd), as the floor itself is laid (main.gd _build): the bells of TOLL, the royals of CROWN, the champions of CHAMPIONS, the next
## tear of TEARS. By the visit's number: a floor brought back is the same floor.
extends RefCounted

const BellsAny := preload("res://scripts/act2/bells_any.gd")
const SV := preload("res://scripts/shuffle_visit.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const Folk := preload("res://scripts/warps_folk.gd")


static func _dice(main, what: String) -> RandomNumberGenerator:
	var r := RandomNumberGenerator.new()
	r.seed = hash("warp %s %d" % [what, main.visit_seed])
	return r


static func _boss_at(main) -> Vector2:
	for m in main._monsters.list if main._monsters != null else []:
		if is_instance_valid(m) and m.boss:
			return m.world
	return Vector2(-999, -999)


## Whether the floor's boss is awake: his fight is his own.
static func boss_up(main) -> bool:
	return main._monsters != null and main._monsters.list.any(func(m): return is_instance_valid(m) and m.boss and not m.dead and m.state != "sleep")


## The shortest way from where he comes in to the boss, as places (horde.gd road).
static func road(monsters, map) -> Array:
	if monsters.horde == null:
		return []
	return Array(monsters.horde.road).map(func(i): return Vector2(int(i) % map.w + 0.5, int(i) / map.w + 0.5))


# --- TOLL ---

const BELLS := 8
## (seconds: for each bell, and for each tile of the way)
const BELL_SECS := 16.0
const WAY_SECS := 0.34


## The whole floor one Hush: the Muffled Bell near where he comes in, BELLS bells beside the way to the boss's hall; on a floor with Bells of its own (11 to 15) those
## stay where they are and the rest stand beside them. The boss's hall is none of it. {} where not five of them find room.
static func toll(main, monsters, mdata: Dictionary) -> Dictionary:
	var map = main.map
	var rng := _dice(main, "toll")
	var way := road(monsters, map)
	if way.size() < 40:
		return {}
	var boss: Vector2 = way[-1]
	var taken: Array = (mdata.get("monsters", []) as Array).map(func(o): return Vector2(float(o["x"]), float(o["y"])))
	var clear := func(s: Vector2) -> bool:
		return not taken.any(func(v): return v.distance_to(s) < 1.3)
	var far: PackedInt32Array = monsters.horde._far
	var own: Dictionary = monsters.bells
	var D: Dictionary
	var bells: Array = []
	var muff
	if own.is_empty():
		D = BellsAny.make(main, mdata, rng, true)
		if D.is_empty():
			return {}
		for k in range(13, mini(way.size(), 60)):
			muff = _beside(map, way[k], way, far, clear, rng, 2.0)
			if muff != null:
				break
		if muff == null:
			return {}
	else:
		D = own.duplicate(true)
		bells = D["plan"]["bells"]
		muff = Vector2(D["plan"]["muffled"]["x"], D["plan"]["muffled"]["y"])
	D["drawn"] = bells.size()
	var apart := 14.0
	while bells.size() < BELLS and apart >= 7.0:
		for k in range(0, 40):
			if bells.size() >= BELLS:
				break
			# (spread over the way: where the next one is furthest from all that stand)
			var i := int(lerpf(20.0, way.size() - 16.0, fposmod(0.618 * k + rng.randf() * 0.05, 1.0)))
			var s = _beside(map, way[i], way, far, clear, rng, 2.0)
			if s == null or s.distance_to(boss) < 16.0 or s.distance_to(muff) < 7.0 or bells.any(func(b): return Vector2(b["x"], b["y"]).distance_to(s) < apart):
				continue
			bells.append({"x": s.x, "y": s.y})
		apart -= 3.5
	if bells.size() < 5:
		return {}
	var tough: Array = D["tough"]
	while not tough.is_empty() and tough.size() < bells.size() - 1:
		var more: Array = (tough[-1] as Array).duplicate(true)
		for d in more:
			d["maxLife"] = roundf(float(d["maxLife"]) * 1.12)
			d["life"] = d["maxLife"]
		tough.append(more)
	D["plan"] = {"muffled": {"x": muff.x, "y": muff.y}, "bells": bells, "hush": {"x": muff.x, "y": muff.y, "r": 999.0}}
	D["tune"] = (D["tune"] as Dictionary).duplicate()
	D["tune"]["chip"] = 0.0
	D["tune"]["chipMin"] = 12.0
	D["limit"] = roundf(BELL_SECS * bells.size() + WAY_SECS * way.size())
	D["made"] = true
	D["whole"] = true
	return D


## Open floor off the way itself, 2.5 to 11 tiles from `p`, that one comes to on foot without going far round.
static func _beside(map, p: Vector2, way: Array, far: PackedInt32Array, clear: Callable, rng: RandomNumberGenerator, off: float):
	var here := int(far[floori(p.y) * map.w + floori(p.x)])
	for t in 26:
		var c: Vector2 = p + Vector2.from_angle(rng.randf() * TAU) * rng.randf_range(2.5, 11.0)
		var s = BellsAny._open_near(map, c, 1.0, 0.8, clear)
		if s == null:
			continue
		var d := int(far[floori(s.y) * map.w + floori(s.x)])
		if d < 0 or absi(d - here) > 22 or not _plain_room(map, s) or way.any(func(q): return q.distance_to(s) < off):
			continue
		return s
	return null


static func _plain_room(map, s: Vector2) -> bool:
	return map.rooms.any(func(q): return str(q.get("kind", "")) in ["normal", "elite"] and FloorMap.in_room(q, s))


## (bells.gd enter) The ground of a whole floor's Hush: every tile of it but the boss's hall, and the halls past its edge.
static func ground(map, boss: Vector2) -> PackedByteArray:
	var mask := PackedByteArray()
	mask.resize(map.w * map.h)
	var last: int = map.w * (map.grown_from if map.grown_from >= 0 else map.h)
	for i in mini(mask.size(), last):
		if map.tiles[i] == FloorMap.FLOOR:
			mask[i] = 1
	for q in map.rooms:
		if str(q.get("kind", "")) == "boss":
			for y in range(maxi(0, int(q["y"]) - 3), mini(map.h, int(q["y"]) + int(q["h"]) + 3)):
				for x in range(maxi(0, int(q["x"]) - 3), mini(map.w, int(q["x"]) + int(q["w"]) + 3)):
					mask[y * map.w + x] = 0
	# (and round him, where his hall is not marked as one: the Great Furnace)
	for y in range(maxi(0, floori(boss.y) - 11), mini(map.h, floori(boss.y) + 12)):
		for x in range(maxi(0, floori(boss.x) - 11), mini(map.w, floori(boss.x) + 12)):
			mask[y * map.w + x] = 0
	return mask


## Its mist: the mask itself as the picture, a dot a tile, softened and coloured on the graphics chip (a whole floor's in script took a second).
const MIST := """shader_type canvas_item;
uniform vec3 tone = vec3(0.69, 0.675, 0.745);
void fragment() {
	float v = 0.0;
	for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) v += texture(TEXTURE, UV + vec2(float(i), float(j)) * TEXTURE_PIXEL_SIZE * 0.8).r;
	v = clamp(v * 255.0 / 9.0, 0.0, 1.0);
	COLOR = vec4(tone, min(1.0, 0.42 * v + 2.4 * v * (1.0 - v)) * COLOR.a);
}
"""


# --- CROWN ---

const CARDS := 16


## CARDS of the floor's packs, spread over it, serve a royal: each wears its crest, and the last of it to fall leaves its card (loot.gd). The High City's own among them.
static func crown(main, mdata: Dictionary) -> int:
	var rng := _dice(main, "crown")
	var packs := {}
	for m in mdata["monsters"]:
		if bool(m.get("boss", false)) or int(m.get("packId", -1)) < 0 or int(m["packId"]) >= 9100:
			continue
		packs.get_or_add(int(m["packId"]), []).append(m)
	var ids: Array = packs.keys()
	var mid := {}
	for k in ids:
		var c := Vector2.ZERO
		for m in packs[k]:
			c += Vector2(float(m["x"]), float(m["y"]))
		mid[k] = c / packs[k].size()
	var got: Array = ids.filter(func(k): return packs[k].any(func(o): return str(o.get("royal", "")) not in ["", "<null>"]))
	ids = ids.filter(func(k): return not got.has(k))
	var W: Dictionary = main.ROYAL_ENDLESS["weights"]
	var bag: Array = []
	for r in W:
		for i in int(W[r]):
			bag.append(r)
	while got.size() < CARDS and not ids.is_empty():
		# (the one furthest from all that have one)
		var best = ids[rng.randi_range(0, ids.size() - 1)]
		if not got.is_empty():
			var most := -1.0
			for k in ids:
				var d := INF
				for g in got:
					d = minf(d, mid[g].distance_squared_to(mid[k]))
				if d > most:
					most = d
					best = k
		ids.erase(best)
		got.append(best)
		var r: String = bag[rng.randi_range(0, bag.size() - 1)]
		for m in packs[best]:
			m["royal"] = r
	return got.size()


# --- CHAMPIONS ---

const CHAMP := {"life": 10.0, "r": 1.25, "xp": 1.0}
## (of a champion's blow, 1.4 of an ordinary enemy's: 30% less than an ordinary enemy's)
const CHAMP_BLOW := 0.5


## Half of every pack, each a champion: a champion's size, ten times the life and 30% less of a blow than an ordinary enemy (there are hundreds of them), with the power of one rune. A pack's leader is one as he
## is, and leaves what a champion leaves. No crowds (horde.gd lay).
static func champions(main, mdata: Dictionary) -> void:
	var rng := _dice(main, "champions")
	var n: int = main.PortalRun.level_of(main)
	var pool: Array = main.loot.words_found_at(mini(n, 20)).filter(func(w): return preload("res://scripts/foe_runes.gd").may_have(main.loot, str(w)))
	var packs := {}
	for m in mdata["monsters"]:
		packs.get_or_add(int(m.get("packId", -1)), []).append(m)
	var gone := {}
	for k in packs:
		var L: Array = packs[k].filter(func(m): return not bool(m["boss"]) and not bool(m.get("champion", false)))
		var small: Array = L.filter(func(m): return not bool(m.get("elite", false)))
		# (one who has a partner goes, or stays, with it)
		var off := L.size() / 2
		for m in small:
			if off <= 0:
				break
			var a1 = m.get("a1")
			if a1 is Dictionary and a1.get("partner") != null or not (m.get("carries", []) as Array).is_empty():
				continue
			gone[int(m["id"])] = true
			off -= 1
		for m in L:
			if gone.has(int(m["id"])):
				continue
			m["champion"] = true
			if bool(m.get("elite", false)):
				m["r"] = float(m["r"]) * 1.1
				continue
			m["rarity"] = WARPED
			for q in [["life", "life"], ["maxLife", "life"], ["r", "r"], ["xp", "xp"]]:
				m[q[0]] = float(m[q[0]]) * float(CHAMP[q[1]])
			main.PortalRun._reword(m, SV.draw_words(pool, 1, rng), SV)
			m["half"] = []
	mdata["monsters"] = (mdata["monsters"] as Array).filter(func(m): return not gone.has(int(m["id"])))


## MORE OF THEM ALONG THE WAY TO THE BOSS, for the crowds that do not come: PACKS packs of PACK, one after another, each one like a champion the floor has.
const PACKS := 30
const PACK := 5


static func more_champions(main, monsters, mdata: Dictionary) -> int:
	var way := road(monsters, main.map)
	var like: Array = (mdata["monsters"] as Array).filter(func(m): return str(m.get("rarity", "")) == WARPED and int(m.get("packId", -1)) >= 0 and m.get("row") == null \
		and not (m.get("a1") is Dictionary and (int(m["a1"].get("bed", 0)) != 0 or m["a1"].get("partner") != null)))
	if way.size() < 40 or like.is_empty():
		return 0
	var rng := _dice(main, "more champions")
	var taken := {}
	for m in monsters.list:
		taken[Vector2i((m.world / CELL).floor())] = m.world
	var boss: Vector2 = Folk._boss(monsters)
	var n := 0
	for k in PACKS:
		var c: Vector2 = way[int(lerpf(18.0, way.size() - 14.0, (k + 0.5) / PACKS))]
		if c.distance_to(boss) < 15.0:
			continue
		for i in PACK:
			var d: Dictionary = (like[rng.randi_range(0, like.size() - 1)] as Dictionary).duplicate(true)
			var at = _room_by(main.map, c, float(d["r"]), taken, rng)
			if at == null:
				continue
			taken[Vector2i((at / CELL).floor())] = at
			d["carries"] = []
			var m = monsters.call_up_as(d, at, 8800 + k, Vector2.from_angle(rng.randf() * TAU), true)
			if m != null:
				m.state = "sleep"
				n += 1
	return n


const WARPED := "warped"
## (loot.gd on_kill) What one of them leaves: gear so often, against a plain enemy's 4 in 100.
const GEAR := 0.08


# --- SWARM ---

const SWARM := {"life": 0.5, "dmg": 0.7, "xp": 0.5}


const CELL := 0.8


## Open floor near `p` where nobody stands (`taken`, by cells of CELL), or null.
static func _room_by(map, p: Vector2, r: float, taken: Dictionary, rng: RandomNumberGenerator):
	for k in 40:
		var q := p + Vector2.from_angle(rng.randf() * TAU) * rng.randf_range(0.7, 1.4 + 0.07 * k)
		if not map.fits(q.x, q.y, minf(r, 0.5)) or absf(map.lift_at(q.x, q.y) - map.lift_at(p.x, p.y)) > 1.0:
			continue
		var c := Vector2i((q / CELL).floor())
		var ok := true
		for j in range(-1, 2):
			for i in range(-1, 2):
				var o = taken.get(c + Vector2i(i, j))
				if o != null and (o as Vector2).distance_to(q) < 0.62:
					ok = false
		if ok:
			return q
	return null


## One more beside every ordinary enemy, and half the life to each: leaders, champions and who stands in a place of his own (a bed, a dance) stay as they are and as many.
static func swarm(main, mdata: Dictionary) -> void:
	var rng := _dice(main, "swarm")
	var top := 0
	for m in mdata["monsters"]:
		top = maxi(top, int(m["id"]))
	var more: Array = []
	var taken := {}
	for m in mdata["monsters"]:
		var p := Vector2(float(m["x"]), float(m["y"]))
		taken[Vector2i((p / CELL).floor())] = p
	for m in mdata["monsters"]:
		var a1 = m.get("a1")
		if bool(m["boss"]) or bool(m.get("elite", false)) or bool(m.get("champion", false)) or int(m.get("packId", -1)) < 0 or not (m.get("carries", []) as Array).is_empty() \
				or a1 is Dictionary and (int(a1.get("bed", 0)) != 0 or a1.get("partner") != null and int(a1["partner"]) >= 0):
			continue
		for q in [["life", "life"], ["maxLife", "life"], ["dmgMin", "dmg"], ["dmgMax", "dmg"], ["xp", "xp"]]:
			m[q[0]] = float(m[q[0]]) * float(SWARM[q[1]])
		var d: Dictionary = m.duplicate(true)
		top += 1
		d["id"] = top
		var at = _room_by(main.map, Vector2(float(m["x"]), float(m["y"])), float(m.get("r", 0.4)), taken, rng)
		if at == null:
			continue
		taken[Vector2i((at / CELL).floor())] = at
		d["x"] = at.x
		d["y"] = at.y
		d["seed"] = rng.randf()
		more.append(d)
	(mdata["monsters"] as Array).append_array(more)


# --- ONE WORD ---

## (how many times as often an ordinary enemy leaves a rune)
const ONE_WORD := 6.0


## (the floor's crowds are made from an enemy without a word, horde.gd: where there is none, one of them with his word taken off)
static func plain_one(monsters, mdata: Dictionary) -> void:
	if not monsters._plain.is_empty():
		return
	for m in mdata["monsters"]:
		if not bool(m["boss"]) and not bool(m.get("elite", false)) and not bool(m.get("champion", false)):
			var k := str(m["kind"])
			monsters._any[k] = m
			var D0: Dictionary = monsters._defs[k]
			if monsters._measure.is_empty():
				# (the floor's strength, his word's share of it taken off)
				monsters._measure = {"life": float(m["maxLife"]) / float(D0["life"]) / (1.0 + SV.POWER_LIFE * SV.share(m, "power")),
					"dmg": float(m["dmgMin"]) / float(D0["dmgMin"]) / (1.0 + SV.POWER_DMG * SV.share(m, "power"))}
			var fresh: Dictionary = monsters.fresh_plain(k)
			if not fresh.is_empty():
				monsters._plain[k] = fresh
				return


## Every enemy but the boss fights with word `w` alone; who carries a rune carries that one.
static func one_word(main, mdata: Dictionary, w: String) -> void:
	for m in mdata["monsters"]:
		if bool(m["boss"]):
			continue
		main.PortalRun._reword(m, [w], SV)
		if not (m.get("carries", []) as Array).is_empty():
			m["carries"] = [w]


# --- TEARS ---

## TEARS OPEN AGAIN AND AGAIN (rift_play.gd, one at a time): once one is over, NEXT seconds later the next, at the place nearest to him that has had none and is not in his
## sight. Their places, MOST at the most, are found as the floor is laid, each APART from the others.
class Tears extends Node:
	const Lay := preload("res://scripts/warps_lay.gd")
	const RiftPlay := preload("res://scripts/rift_play.gd")
	const MOST := 5
	const NEXT := 5.0
	const APART := 24.0
	const NEAR := 13.0
	var main
	var mdata := {}
	var spots: Array = []
	var n := 0
	var _t := 0.0

	func lay(given: Dictionary) -> void:
		mdata = {"monsters": given["monsters"]}
		var probe = _new()
		for i in MOST:
			probe._rng.seed = hash("tears %d %d" % [main.visit_seed, i])
			var got = await preload("res://scripts/portal_ahead.gd").aside(probe._spot.bind(mdata))
			if got == null:
				break
			spots.append(got)
			probe.keep_more.append([got, APART])
		probe.free()
		await _open(main.map.start)

	func _new():
		var rp := RiftPlay.new()
		rp.main = main
		rp.map = main.map
		rp.hero = main.hero
		rp.monsters = main._monsters
		rp.loot = main.loot
		rp.sfx = main.sfx
		return rp

	func _open(near: Vector2) -> void:
		var L: Array = spots.filter(func(p): return p.distance_to(near) > NEAR)
		if L.is_empty():
			return
		L.sort_custom(func(a, b): return a.distance_to(near) < b.distance_to(near))
		spots.erase(L[0])
		var rp = _new()
		rp.at_given = L[0]
		main._place.add_child(rp)
		n += 1
		if await rp.lay(mdata, hash("tear %d %d" % [main.visit_seed, n])):
			main.rift = rp
		else:
			rp.queue_free()

	func _process(dt: float) -> void:
		if main == null or main.rift == null or not is_instance_valid(main.rift) or main.rift.phase != "done" or spots.is_empty() or Lay.boss_up(main):
			_t = 0.0
			return
		_t += dt
		if _t >= NEXT:
			_t = 0.0
			_open(main.hero.world)
