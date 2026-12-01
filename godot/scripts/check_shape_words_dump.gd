## THE SEVEN SMALL RULE CHANGES: THE GAME AS IT IS, WRITTEN OUT (docs/gameplay/seven_small_rule_changes.md; the card
## change-the-shape-words-rules): `--only=shapewordsdump --dump=<file> --shots=<dir>`, on floor 2's pack as the words check gathers
## it (main.gd _words_shots). With the ten switches of this card off the game must be today's to the digit: this file names none
## of them, so that it runs as it is on the game's main line too, and the two files written must be the same to the byte.
## Everything is stepped by hand within one frame, the dice seeded here: nothing is left to chance or to how long a frame takes.
##   WARD     a blow of 40 on him inside a ward circle, at its edge and outside it.
##   STILL    a skeleton walking, winding up and waiting, plain, Stilled, in a Time Bubble, Chilled, both; an arrow through a bubble.
##   THORNS   one stood in Thorns for 3 s, a tenth of a second at a time: what it lost, its Bleed; one bleeding harder already.
##   PLUNDER  an elite and an ordinary one killed by a Strike with Plundering behind, in front and both: his purse, the gold left on
##            the floor, how far it lies.
##   MIRROR   three uses of a Strike with Mirroring behind, the Mirror's repeats (where from, for what share), the Mirror after each,
##            and after 9 s; the same with the Whirlwind.
##   DOORS    what each door word does burned in: its line; the chained rares, gates, royals' share, a bell's tough ones.
##   STAGGER  Cracked Ground and a lesser stun on a skeleton and an elite: the hold, its again; Sunder on one held.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const DoorWords := preload("res://scripts/door_words.gd")
const DT := 1.0 / 30.0

var M
var h
var out: PackedStringArray = []


func _n(x) -> String:
	return "%.4f" % float(x)


func _v(p: Vector2) -> String:
	return "(%s, %s)" % [_n(p.x), _n(p.y)]


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	write(main, hero, out)
	var file := FileAccess.open(M._arg("dump"), FileAccess.WRITE)
	file.store_string("\n".join(out) + "\n")
	file.close()
	print("SHAPEWORDS DUMP: %d lines to %s" % [out.size(), M._arg("dump")])


## Every part, into `into` (the check, check_shape_words.gd, writes it too, all ten off).
func write(main, hero, into: PackedStringArray) -> void:
	M = main
	h = hero
	out = into
	_ward()
	_still()
	_thorns()
	_plunder()
	_mirror()
	_doors()
	_stagger()


func P() -> Array:
	return M._w_pack


## The pack as the words check holds it, every state on it gone.
func _calm() -> void:
	M._w_reset(h)
	h.last.fresh_place()
	for m in P():
		m.still_t = 0.0
		m.still_k = 0.0
		m.chill = 0.0
		m.chill_t = 0.0
		m.frozen_t = 0.0
		m.stun_t = 0.0
		m.stagger_t = 0.0
		m.stagger_cd = 0.0
		m.bleed_t = 0.0
		m.bleed_dps = 0.0
		m.sunder = 0.0
		m.sunder_t = 0.0
		m.elite = false
		m.m52 = {}


# ----------------------------------------------------------------------------------------------------------------- WARD

func _ward() -> void:
	_calm()
	var r: Dictionary = M._w_set(h, 0, "behind", ["guarding"])
	out.append("WARD r.ward %s line %s" % [_n(r["ward"]), str(r["lines"]) if r.has("lines") else ""])
	M.wakes.add_ward(0, h.world, 1.5, 4.0, float(r["ward"]))
	h.unhurt = false
	for at in [Vector2.ZERO, Vector2(1.45, 0.0), Vector2(2.5, 0.0)]:
		var home: Vector2 = h.world
		h.world = home + at
		h.life = h.max_life
		h.hurt_by(40.0, "phys", [], {}, P()[0], P()[0].world, true)
		out.append("WARD a blow of 40 at %s from the middle: took %s" % [_n(at.x), _n(h.max_life - h.life)])
		h.world = home
	h.life = h.max_life
	h.unhurt = true
	M.wakes.list.clear()


# ----------------------------------------------------------------------------------------------------------------- STILL

## Monster `m` walking 15 steps toward him, winding up one step, waiting one step: [how far, wind-up gone, wait gone, picture time].
func _measure(m) -> Array:
	var home: Vector2 = m.world
	m.speed = 2.0
	m.state = "chase"
	m._cd = 50.0
	m._move = -1
	var a0: float = m._anim_t
	for k in 15:
		m.step(DT, h)
	var walked: float = m.world.distance_to(home)
	var anim: float = m._anim_t - a0
	m.world = home
	m.state = "windup"
	m._move = -1
	m._t = 50.0
	m.step(DT, h)
	var wound: float = 50.0 - m._t
	m.world = home
	m.state = "chase"
	m.speed = 0.0
	m._cd = 50.0
	m.step(DT, h)
	var waited: float = 50.0 - m._cd
	m.world = home
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9
	return [walked, wound, waited, anim]


func _still() -> void:
	_calm()
	var m = P()[5]
	var line := func(what: String) -> void:
		var x: Array = _measure(m)
		out.append("STILL %s: walked %s, wind-up %s, wait %s, pictures %s, time_of %s, slow %s" % [what, _n(x[0]), _n(x[1]), _n(x[2]), _n(x[3]), _n(m.time_of()), _n(m.slow())])
	line.call("plain")
	m.still_t = 2.0
	m.still_k = 0.4
	line.call("stilled 40%")
	m.still_t = 0.0
	M.wakes.add_zone("bubble", 0, m.world, 1.5, 4.0, 0.6)
	line.call("in a bubble of 60%")
	m.chill = 0.3
	m.chill_t = 2.5
	line.call("in a bubble and chilled 30%")
	M.wakes.list.clear()
	line.call("chilled 30%")
	m.still_t = 2.0
	m.still_k = 0.4
	line.call("stilled 40% and chilled 30%")
	m.elite = true
	line.call("an elite stilled 40% and chilled 30%")
	m.boss = true
	line.call("a boss stilled 40% and chilled 30%")
	m.boss = false
	m.elite = false
	_calm()
	# an arrow through a bubble, and not
	var mons = M._monsters
	for bub in [false, true]:
		M.wakes.list.clear()
		var at: Vector2 = P()[5].world
		if bub:
			M.wakes.add_zone("bubble", 0, at, 1.5, 4.0, 0.6)
		var node := Node2D.new()
		mons.stands.add_child(node)
		var a := {"pos": at, "dir": Vector2(0, 1), "speed": 8.0, "left": 20.0, "dmg": 1.0, "node": node, "r": 0.2, "pierce": false, "hit": false,
			"by": {"el": "phys", "words": [], "half": {}}, "walls": false, "src": P()[5]}
		var keep: Array = mons._arrows
		mons._arrows = [a]
		mons._fly(DT)
		out.append("STILL an arrow, a bubble %s: flew %s in a step" % [bub, _n(Vector2(a["pos"]).distance_to(at))])
		mons._arrows = keep
		node.queue_free()
	M.wakes.list.clear()


# ----------------------------------------------------------------------------------------------------------------- THORNS

func _thorns() -> void:
	_calm()
	var r: Dictionary = M._w_set(h, 0, "behind", ["bleeding"])
	h.last.fresh_place()
	var m = P()[0]
	out.append("THORNS r.thorns %s avg %s" % [_n(r["thorns"]), _n(h.avg_hit(0, 1.0))])
	h.last._thorn_at = [-99.0, -99.0, -99.0]
	h.last.add_thorns(0, m.world, 1.4, 1.0)
	var z: Dictionary = h.last.zones.back() if not h.last.zones.is_empty() else {}
	out.append("THORNS laid: dmg %s r %s dur %s" % [_n(z.get("dmg", -1)), _n(z.get("r", -1)), _n(z.get("dur", -1))])
	var life0: float = m.life
	for k in 30:
		h.last.step(0.1)
		if k % 5 == 4:
			out.append("THORNS %.1f s: lost %s, bleeding %s a second for %s s more" % [(k + 1) * 0.1, _n(life0 - m.life), _n(m.bleed_dps), _n(m.bleed_t)])
	# one bleeding harder already: what the thorns leave of its Bleed
	_calm()
	h.last._thorn_at = [-99.0, -99.0, -99.0]
	m.bleed_dps = 500.0
	m.bleed_t = 1.0
	h.last.add_thorns(0, m.world, 1.4, 1.0)
	h.last.step(0.1)
	out.append("THORNS on one bleeding 500 for 1 s: bleeding %s for %s s" % [_n(m.bleed_dps), _n(m.bleed_t)])
	h.last.fresh_place()


# ----------------------------------------------------------------------------------------------------------------- PLUNDER

func _foe(elite: bool):
	var at: Vector2 = M._w_spot(3)
	var o = M._monsters.call_up("skeleton", at, -1, Vector2(-1, 0))
	if o == null:
		return null
	o.state = "recover"
	o._t = 1e9
	o._cd = 1e9
	o.speed = 0.0
	o.elite = elite
	# (called up, it would drop nothing: one of the floor's own)
	o.summoned = false
	o.max_life = 10.0
	o.life = 10.0
	return o


func _plunder() -> void:
	for side in [["behind"], ["front"], ["front", "behind"]]:
		for elite in [true, false]:
			_calm()
			if side.size() == 2:
				M._w_set(h, 0, "behind", ["plundering"])
				h.loadout.put(0, "front", "plundering")
			else:
				M._w_set(h, 0, side[0], ["plundering"])
			var r: Dictionary = h.loadout.r(0)
			h.stats["gold_find"] = 50.0
			var L = M.loot
			for d in L._drops.duplicate():
				if d["kind"] == "gold":
					d["node"].queue_free()
					L._drops.erase(d)
			var g0: int = L.gold
			seed(4711)
			var o = _foe(elite)
			if o == null:
				out.append("PLUNDER no skeleton to call")
				return
			o.damage(1000.0, "phys", false, false, [], false, false, 0)
			var lying := 0
			var far := 0.0
			var marks := 0
			for d in L._drops:
				if d["kind"] == "gold":
					lying += int(d["amount"])
					far = maxf(far, Vector2(d["at"]).distance_to(h.world))
					if d.get("fly", false):
						marks += 1
			out.append("PLUNDER %s, %s: plunder %s burst %s; purse +%d at once; gold on the floor %d, the farthest %s off, %d marked" % [
				"+".join(side), "an elite" if elite else "an ordinary one", _n(r["plunder"]), _n(r["plunder_burst"]), L.gold - g0, lying, _n(far), marks])
			h.stats["gold_find"] = 0.0
			o.world = Vector2(-999.0, -999.0)
			o.visible = false
			for d in L._drops.duplicate():
				if d["kind"] in ["gold", "gear", "orb", "word"]:
					d["node"].queue_free()
					L._drops.erase(d)


# ----------------------------------------------------------------------------------------------------------------- MIRROR

func _mirror() -> void:
	for i in [0, 1]:
		_calm()
		var r: Dictionary = M._w_set(h, i, "behind", ["mirroring"])
		h.last.fresh_place()
		out.append("MIRROR move %d: mirror_leave %s" % [i, _n(r["mirror_leave"])])
		var made: Array = []
		var again := func(at: Vector2, w: Vector2, f: float) -> void: made.append("%s way %s for %s" % [_v(at), _v(w), _n(f)])
		var home: Vector2 = h.world
		for k in 4:
			# (the fourth, 3 tiles off)
			h.world = home + (Vector2(0, 3.0) if k == 3 else Vector2(0.2 * k, 0.0))
			made.clear()
			h.last.cast(i, h.world, h.face, 1.0, again)
			var zs: Array = h.last.zones.filter(func(z): return z["kind"] == "mirror")
			out.append("MIRROR use %d at %s: repeats [%s]; mirrors %s" % [k + 1, _v(h.world), "; ".join(made), str(zs.map(func(z): return "%s t %s dur %s dmg %s" % [_v(Vector2(z["x"], z["y"])), _n(z["t"]), _n(z["dur"]), _n(z["dmg"])]))])
			h.last.step(0.5)
		h.world = home
		for k in 18:
			h.last.step(0.5)
		out.append("MIRROR after 9 s more: %d mirrors" % h.last.zones.filter(func(z): return z["kind"] == "mirror").size())
		h.last.fresh_place()


# ----------------------------------------------------------------------------------------------------------------- DOORS

func _doors() -> void:
	out.append("DOORS more %s" % str(DoorWords.MORE))
	for w in DoorWords.IDS:
		out.append("DOORS %s: '%s' / '%s'" % [w, DoorWords.line(w), DoorWords.line(w, true)])
	var was_e: bool = M.in_endless
	var was_w: Array = M.dungeon_words
	M.in_endless = true
	for ws in [[], ["chains", "siege", "toll", "crown"]]:
		M.dungeon_words = ws
		var AR := load("res://scripts/act1/altar_rooms.gd")
		out.append("DOORS burned %s: gates %d here (floor %d)" % [str(ws), AR.gates_for(M, "floor2"), int(M.map.depth)])
	M.in_endless = was_e
	M.dungeon_words = was_w


# ----------------------------------------------------------------------------------------------------------------- STAGGER

func _stagger() -> void:
	for elite in [false, true]:
		_calm()
		var m = P()[1]
		m.elite = elite
		m.stagger_from(m.world + Vector2(0.3, 0))
		out.append("STAGGER cracked ground, %s: held %s, not again for %s" % ["an elite" if elite else "a skeleton", _n(m.stagger_t), _n(m.stagger_cd)])
		m.stagger_t = 0.0
		m.stagger_cd = 0.0
		m.stun_for(0.8)
		out.append("STAGGER a lesser stun of 0.8, %s: held %s, stunned %s, not again for %s" % ["an elite" if elite else "a skeleton", _n(m.stagger_t), _n(m.stun_t), _n(m.stagger_cd)])
		m.stagger_t = 0.0
		m.stagger_cd = 0.0
		m.stun_t = 1.0
		m.stagger_from(m.world + Vector2(0.3, 0))
		out.append("STAGGER cracked ground on one stunned, %s: held %s" % ["an elite" if elite else "a skeleton", _n(m.stagger_t)])
		m.elite = false
	# Sunder: a blow of 100 on one sundered, held by a stagger, by a stun, and by neither
	for how in ["neither", "staggered", "stunned"]:
		_calm()
		var m = P()[2]
		m.sunder = 0.3
		m.stagger_t = 0.5 if how == "staggered" else 0.0
		m.stun_t = 0.5 if how == "stunned" else 0.0
		var l0: float = m.life
		m.damage(100.0, "phys", false, false, [], false, false, -1)
		out.append("STAGGER sundered and %s: a blow of 100 took %s" % [how, _n(l0 - m.life)])
	_calm()
