## THE OASIS TOWN'S OWN MONSTERS (the desert's third floor), behind the desert's switch (dunefolk/folk.gd ON, off): who they are, how many stand
## where, and WHAT THEIR BLOWS ARE HELD TO. The town's packs are laid with stand-ins of other floors' kinds (tools/godot_oasis_town.ts KINDS):
## as a floor of the town's is loaded each pack is dealt again, in the same place, with the same pay and the same ranks, out of the six kinds:
##   fire imps, ember lizards, cursed guards in fours, camel raiders (assets/townfolk; their rules beside this), and two of the slot canyon's,
##   the sand snakes and the dust vultures (canyonfolk/). `MANY` of them on the whole floor.
extends RefCounted

const DIR := "res://assets/townfolk"
const MANY := 380
## (its body's half across, tiles; its pace, tiles a second; its life, its blow's middle)
const OWN := {
	"town_imp": {"name": "Fire Imp", "radius": 0.24, "speed": 3.0, "size": "small", "life": 70.0, "dmg": 22.0, "of": "rubbling"},
	"town_lizard": {"name": "Ember Lizard", "radius": 0.34, "speed": 4.4, "size": "small", "life": 160.0, "dmg": 32.0, "of": "crawler"},
	"town_guard": {"name": "Cursed Guard", "radius": 0.34, "speed": 2.1, "size": "small", "life": 250.0, "dmg": 42.0, "of": "boneward"},
	"town_camel": {"name": "Camel Raider", "radius": 0.6, "speed": 1.7, "size": "large", "life": 1250.0, "dmg": 50.0, "of": "deer"},
	"town_rider": {"name": "Camel Raider", "radius": 0.32, "speed": 3.6, "size": "small", "life": 320.0, "dmg": 42.0, "of": "deer"},
	"canyon_snake": {"life": 110.0, "dmg": 27.0, "of": "leech"},
	"canyon_vulture": {"life": 120.0, "dmg": 28.0, "of": "vulture"},
}
## (the stand-ins' own lives, by which a pack's leader and its champions are known for how much more they are)
const WAS := {"rubbling": 100.0, "leech": 115.0, "crawler": 165.0, "boneward": 300.0, "archer": 130.0, "vulture": 125.0, "deer": 240.0}
## Whether he is on that floor now, its own monsters on it (every blow of a floor's goes by `gated` then).
static var here := false


static func is_one(kind: String) -> bool:
	return kind.begins_with("town_")


static func is_town(path: String) -> bool:
	return path.contains("/assets/oasis_town")


## Whom a pack of stand-ins is dealt as: its ranks fall to the first of them.
static func _who(n: Dictionary) -> Array:
	var out: Array = []
	var add := func(kind: String, k: int) -> void:
		for i in k:
			out.append(kind)
	var men := int(n.get("boneward", 0)) + int(n.get("archer", 0))
	var imps := int(n.get("rubbling", 0))
	if n.has("deer"):
		add.call("town_camel", 2)
		add.call("town_imp", 9)
		add.call("town_lizard", 3)
	elif men > 0:
		add.call("town_guard", maxi(4, roundi(men / 4.0) * 4))
		add.call("town_imp", roundi(imps * 1.3) if imps > 0 else 4)
	elif imps > 0:
		add.call("town_imp", roundi(imps * 1.55))
	if n.has("crawler"):
		add.call("town_lizard", int(n["crawler"]))
	if n.has("leech"):
		add.call("canyon_snake", int(n["leech"]))
		add.call("town_imp", 3)
	if n.has("vulture"):
		add.call("canyon_vulture", int(n["vulture"]))
		if imps == 0:
			add.call("town_imp", 6)
	return out


## The floor's monsters as they are laid: `data` its file (its kinds' own measures added to it), `as_one` dunefolk/folk.gd's.
static func dealt(mgr, data: Dictionary, as_one: Callable) -> Array:
	var packs := {}
	var out: Array = []
	for m in data["monsters"]:
		if m["boss"] or not WAS.has(m["kind"]):
			out.append(m)
			continue
		if not packs.has(int(m["packId"])):
			packs[int(m["packId"])] = []
		packs[int(m["packId"])].append(m)
	var who := {}
	var all := out.size()
	for id in packs:
		var n := {}
		for m in packs[id]:
			n[m["kind"]] = int(n.get(m["kind"], 0)) + 1
		who[id] = _who(n)
		all += who[id].size()
	# (made up to the floor's number with imps, a few to each pack in its turn, none over two dozen)
	var turn := 0
	while all < MANY and turn < 40:
		for id in who:
			if all < MANY and who[id].size() < 25 and (who[id].has("town_imp") or turn > 8):
				who[id].append("town_imp")
				all += 1
		turn += 1
	var next := 1
	for id in packs:
		var P: Array = packs[id]
		var c := Vector2.ZERO
		var pay := 0.0
		for m in P:
			c += Vector2(m["x"], m["y"]) / P.size()
			pay += float(m["xp"])
		var weigh := 0.0
		for k in who[id]:
			weigh += float(OWN[k]["life"])
		var at := _places(mgr, c, who[id], int(id))
		for i in at.size():
			var kind: String = who[id][i]
			var was: Dictionary = P[mini(i, P.size() - 1)]
			var big := float(was["maxLife"]) / float(WAS[was["kind"]])
			var W: Dictionary = OWN[kind]
			var m: Dictionary = was.duplicate(true)
			m["kind"] = W["of"]
			m = as_one.call(m, kind, data["defs"])
			m["id"] = next
			next += 1
			m["x"] = at[i].x
			m["y"] = at[i].y
			m["maxLife"] = roundf(float(W["life"]) * big)
			m["life"] = m["maxLife"]
			m["dmgMin"] = float(W["dmg"]) * 0.8
			m["dmgMax"] = float(W["dmg"]) * 1.2
			m["xp"] = maxi(1, roundi(pay * float(W["life"]) / weigh))
			m["seed"] = fposmod(sin(next * 91.7) * 43758.5453, 1.0)
			if str(was["name"]) != "":
				var words := str(was["name"]).split(" ")
				var first: Array = []
				for w in words:
					if w in ["Flame", "Swift", "Frost", "Lightning", "Power"]:
						first.append(w)
				m["name"] = " ".join(first + [str(W.get("name", {"canyon_snake": "Sand Snake", "canyon_vulture": "Dust Vulture"}.get(kind, "")))])
			out.append(m)
	return out


## Where they stand: round the pack's middle, the big ones with room about them; the lizards about their ovens (fx.gd lays those).
static func _places(mgr, c: Vector2, who: Array, id: int) -> Array:
	var at: Array = []
	var k := 0
	for i in who.size():
		var big: bool = who[i] == "town_camel"
		var r := 0.6 if big else 0.4
		while k < 2600:
			var a := k * 2.39996
			var p := c + Vector2.from_angle(a) * 0.62 * sqrt(float(k)) + Vector2(sin(k * 12.9 + id), sin(k * 78.2 + id)) * 0.22
			k += 1
			if mgr.map.fits(p.x, p.y, r) and at.all(func(q): return q.distance_to(p) > (1.5 if big else 0.86)):
				at.append(p)
				break
		if at.size() <= i:
			break
	return at


# --- what their blows are held to ---

## NO TWO BLOWS OF DIFFERENT MONSTERS OF ONE PACK ON HIM WITHIN `APART` SECONDS; NO BLOW OVER `MOST` OF HIS WHOLE LIFE.
const APART := 0.4
const MOST := 0.45
static var _last := {}
static var _booked := {}
## (a check's own: every blow as it is let through is told to it)
static var told = null


static func _key(m) -> String:
	return "%d:%d" % [m.mgr.get_instance_id(), m.pack_id]


static func now(m) -> float:
	return float(m.mgr.perils._clock)


## A moment `secs` from now asked for, for a blow of `m`'s: false if another of its pack has one within `APART` of it. So they take turns,
## and `gated` below has next to nothing left to hold back.
static func book(m, secs: float) -> bool:
	var t := now(m)
	var key := _key(m)
	var L: Array = _booked.get(key, []).filter(func(q): return float(q[0]) > t - APART and float(q[0]) < t + 9.0)
	for q in L:
		if int(q[1]) != m.id and absf(float(q[0]) - t - secs) < APART + 0.06:
			_booked[key] = L
			return false
	L.append([t + secs, m.id])
	_booked[key] = L
	return true


## Its moments given back (it was stopped).
static func unbook(m) -> void:
	var key := _key(m)
	_booked[key] = _booked.get(key, []).filter(func(q): return int(q[1]) != m.id)


## Whether a blow of `m`'s may land on him now.
static func may(m) -> bool:
	var L = _last.get(_key(m))
	return L == null or int(L[1]) == m.id or now(m) - float(L[0]) >= APART or now(m) < float(L[0])


## The harm of a blow as it may be (0: it does not land), before his armour: every blow of a monster on that floor (monster.gd harm_hero).
static func gated(m, hero, dmg: float) -> float:
	if not may(m):
		return 0.0
	_last[_key(m)] = [now(m), m.id]
	dmg = minf(dmg, float(hero.max_life) * MOST * (0.8 if hero.shock_t > 0.0 else 1.0))
	if told is Callable:
		told.call(m, dmg)
	return dmg
