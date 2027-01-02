## WHO LIVES ON WHICH FLOOR (the owner, 30 Dec 2026: “It made sense when the enemies were similar between floors because the areas were linked. Now that floors are
## random, getting two floors back to back that would've been back to back in the linear story now feel way too repetitive. So I'd really only like 1 reused mob per
## floor, and id like to try and avoid that reused mob to be different every level, just so we don't get a basic cultist in like half the levels of the game.”).
## THE ONE PLACE. ROWS: each floor's own kinds, and the one it borrows (`guest`). Nobody else lives there; no kind lives on more than two floors.
##   HOW: the floors' files stay as they are (what was laid when the floors were one story). As a floor is made, all its dealing done (main.gd _build), whoever is not in its
##     row gives his place to one who is (`settle`): as many foes as before, in the same places. By what he was: a small one, one who shoots, a middle one, a large
##     one (`small`, `shoot`, `middle`, `large`: who comes in his place, and how often), each of a pack by itself, so that a pack is mixed. `for`: some of the
##     floor's own of that kind give their places to the guest, where nobody else has to go.
##   THE GUEST is at the most a quarter of a floor's foes (MOST), but where he is the only small one or the only one who shoots (`free`).
##   AS HARD AS HE WAS: who stands in has the life, the blow, the experience and the finds of the one he stands in for, and where he is of another size, his
##     size's share of a hero too (`stood_size`: portal_run.gd who). His shape, his pace and how he fights are his own.
##   THE CROWDS (horde.gd): `crowd`; their shooters: `shooter` (`throws`: where nobody shoots, one who throws). THE STRONGHOLDS' WAVES (act1/holds.gd), a treasure's keeper, a chest's, who sits in the cells, the
##     chained rare: all from here. The climbers on floor 2's walls (climbers.gd) are cultists: as many bats hang there instead.
##   WHAT A BOSS CALLS UP IN HIS OWN FIGHT is his: `was` keeps the plain ones the floor's file laid, for monsters.gd call_up.
##   TWO FLOORS THAT SHARE A KIND are never dealt one after the other (`share`, `arranged`: portal_run.gd deal).
##   BY THE VISIT'S NUMBER: the same visit, the same daily floor, the same folk (`dice` of its own; the game's are left alone).
##   KEPT (floor_keep.gd): each is found by who stood there in the file (`stood`), so a level saved before this is picked up whole.
extends RefCounted

static var ON := true
const MOST := 0.25
const KINDS := "res://assets/who_lives.json"

## [kind, how often]
const ROWS := {
	"1": {"own": ["skeleton", "archer", "champion", "marksman"], "guest": "rat", "crowd": "skeleton",
		"small": [["rat", 6], ["skeleton", 1]], "shoot": [["archer", 4], ["marksman", 1]], "middle": [["champion", 1]], "large": [["champion", 1]]},
	"2": {"own": ["shade", "bat"], "guest": "hound", "crowd": "bat",
		"small": [["shade", 3], ["bat", 2], ["hound", 3]], "shoot": [["shade", 3], ["hound", 1], ["bat", 1]], "middle": [["shade", 1]], "large": [["shade", 1]]},
	"3": {"own": ["brute", "chieftain", "firepot"], "guest": "rubbling", "crowd": "rubbling",
		"small": [["rubbling", 8], ["brute", 4], ["chieftain", 0.5], ["firepot", 1]], "shoot": [["firepot", 1]], "middle": [["brute", 6], ["chieftain", 1]], "large": [["brute", 1]]},
	"4": {"own": ["boneward", "golem"], "guest": "skeleton", "free": true, "crowd": "skeleton", "throws": "boneward",
		"small": [["skeleton", 4], ["boneward", 1]], "shoot": [["boneward", 1]], "middle": [["boneward", 1], ["golem", 1]], "large": [["golem", 1]]},
	"5": {"own": ["dagger", "cultist", "priest", "minifm", "keyblade", "keyflame"], "guest": "golem", "crowd": "dagger",
		"small": [["dagger", 9], ["minifm", 1]], "shoot": [["cultist", 12], ["priest", 1]], "middle": [["golem", 1]], "large": [["golem", 1]]},
	"6": {"own": ["qgolem", "rubbling"], "guest": "carter", "crowd": "rubbling", "throws": "qgolem", "for": {"qgolem": 0.16},
		"small": [["rubbling", 3], ["qgolem", 1]], "shoot": [["qgolem", 1], ["rubbling", 1]], "middle": [["qgolem", 1]], "large": [["qgolem", 1]]},
	"7": {"own": ["vulture", "crawler"], "guest": "archer", "crowd": "vulture",
		"small": [["vulture", 2], ["crawler", 1]], "shoot": [["archer", 1], ["vulture", 0]], "middle": [["crawler", 1]], "large": [["crawler", 1]]},
	"8": {"own": ["devil", "scorpion", "chanter"], "guest": "cultist", "crowd": "devil",
		"small": [["devil", 1]], "shoot": [["chanter", 1], ["cultist", 1]], "middle": [["scorpion", 1]], "large": [["scorpion", 1]]},
	"9": {"own": ["wolf", "deer"], "guest": "firepot", "free": true, "crowd": "wolf",
		"small": [["wolf", 3], ["deer", 1]], "shoot": [["firepot", 1]], "middle": [["deer", 1]], "large": [["deer", 1]]},
	"10": {"own": ["leech", "spawn", "drowned"], "guest": "shade", "crowd": "leech",
		"small": [["drowned", 3], ["leech", 2], ["shade", 2]], "shoot": [["shade", 3], ["drowned", 1]], "middle": [["spawn", 1]], "large": [["spawn", 1]]},
	"11": {"own": ["hushed", "watch", "hound"], "guest": "scribe", "crowd": "hushed",
		"small": [["hushed", 1], ["hound", 1]], "shoot": [["scribe", 1]], "middle": [["watch", 1]], "large": [["watch", 1]]},
	"12": {"own": ["rat", "dredger"], "guest": "spawn", "crowd": "rat", "for": {"dredger": 0.12},
		"small": [["rat", 1]], "shoot": [["rat", 1]], "middle": [["dredger", 1]], "large": [["dredger", 1]]},
	"13": {"own": ["fieldhand", "carter"], "guest": "vulture", "crowd": "fieldhand",
		"small": [["vulture", 1], ["fieldhand", 0]], "shoot": [["vulture", 1], ["fieldhand", 0]], "middle": [["carter", 1]], "large": [["carter", 1]]},
	"14": {"own": ["patient", "orderly"], "guest": "leech", "crowd": "patient", "for": {"patient": 0.12},
		"small": [["leech", 1], ["patient", 0]], "shoot": [["patient", 1]], "middle": [["orderly", 1]], "large": [["orderly", 1]]},
	"15": {"own": ["inkling", "bookwarden", "scribe"], "guest": "order", "crowd": "inkling", "for": {"bookwarden": 0.12},
		"small": [["inkling", 1]], "shoot": [["scribe", 1]], "middle": [["bookwarden", 1]], "large": [["bookwarden", 1]]},
	"16": {"own": ["swan", "groom", "gardener"], "guest": "pguard", "crowd": "swan",
		"small": [["groom", 1], ["gardener", 1]], "shoot": [["groom", 1]], "middle": [["pguard", 1], ["gardener", 0]], "large": [["pguard", 1], ["gardener", 0]]},
	"17": {"own": ["dancer", "footman"], "guest": "lady", "crowd": "dancer", "for": {"dancer": 0.14},
		"small": [["dancer", 1]], "shoot": [["dancer", 1]], "middle": [["footman", 1], ["lady", 1]], "large": [["footman", 1]]},
	"18": {"own": ["lady", "reflection", "qguard"], "guest": "rshade", "crowd": "lady", "for": {"lady": 0.14},
		"small": [["lady", 1]], "shoot": [["rshade", 1], ["lady", 0]], "middle": [["reflection", 1], ["qguard", 1]], "large": [["qguard", 1]]},
	"19": {"own": ["order", "xbow", "kknight", "pguard"], "guest": "dancer", "crowd": "order", "for": {"pguard": 0.12},
		"small": [["dancer", 1], ["order", 0]], "shoot": [["xbow", 1]], "middle": [["dancer", 3], ["pguard", 1]], "large": [["kknight", 1]]},
	"20": {"own": ["hshape", "rshadow", "rshade"], "guest": "bat", "crowd": "hshape", "for": {"hshape": 0.14},
		"small": [["rshade", 1]], "shoot": [["rshade", 1]], "middle": [["hshape", 1]], "large": [["rshadow", 1]]},
	# (who else lives there, and its crowds: junglefolk/way_folk.gd)
	"trollcity": {"own": ["jungle_finback", "jungle_monkey", "jungle_hunter", "jungle_turtle"], "guest": "crawler", "free": true, "crowd": "",
		"small": [["jungle_finback", 1]], "shoot": [["jungle_monkey", 1]], "middle": [["jungle_hunter", 1]], "large": [["jungle_hunter", 1]]},
	"mooring": {"own": ["shore_eel", "shore_gull", "shore_figurehead", "shore_hulkback"], "guest": "drowned", "crowd": "shore_eel", "spare": {"drowned": "shore_eel"},
		"small": [["shore_eel", 1]], "shoot": [["shore_gull", 1]], "middle": [["shore_figurehead", 1]], "large": [["shore_hulkback", 1]]},
	# (THE DESERT, desert.gd: nobody borrowed in the dunes)
	"dunes": {"own": ["dune_jackal", "dune_grub", "dune_raider", "dune_devil", "dune_archer", "dune_giant"], "guest": "", "crowd": "",
		"small": [["dune_jackal", 1]], "shoot": [["dune_archer", 1]], "middle": [["dune_devil", 1]], "large": [["dune_giant", 1]]},
	"canyon": {"own": ["canyon_bat", "canyon_vulture", "canyon_snake", "canyon_golem"], "guest": "dune_archer", "crowd": "",
		"small": [["canyon_snake", 1], ["canyon_bat", 1]], "shoot": [["dune_archer", 1], ["canyon_vulture", 1]], "middle": [["canyon_golem", 1]], "large": [["canyon_golem", 1]]},
	"oasis_town": {"own": ["town_imp", "town_lizard", "town_guard", "town_camel", "town_rider"], "guest": "canyon_snake", "crowd": "",
		"small": [["town_imp", 1]], "shoot": [["town_imp", 1]], "middle": [["town_guard", 1]], "large": [["town_guard", 1]]},
	"pyramid_floor": {"own": ["tomb_mummy", "tomb_scarab", "tomb_cobra", "tomb_priest", "tomb_guardian"], "guest": "town_guard", "crowd": "",
		"small": [["tomb_scarab", 1]], "shoot": [["tomb_priest", 1]], "middle": [["tomb_mummy", 1]], "large": [["tomb_guardian", 1]]},
	"salt": {"own": ["salt_worm", "salt_crab", "salt_cultist"], "guest": "dune_giant", "crowd": "",
		"small": [["salt_crab", 1]], "shoot": [["salt_cultist", 1]], "middle": [["salt_cultist", 1]], "large": [["dune_giant", 1]]},
}
## (the cards whose place is not their floor's own: portal_run.gd CARDS)
const PLACES := {"tusk": "trollcity", "mooring": "mooring", "dunes": "dunes", "slot_canyon": "canyon", "oasis": "oasis_town", "salt": "salt", "pyramid": "pyramid_floor"}

static var _kinds := {}


static func kinds() -> Dictionary:
	if _kinds.is_empty():
		_kinds = JSON.parse_string(FileAccess.get_file_as_string(KINDS))
	return _kinds


## The row of the place whose files are `files` ("floor3v4_n1", "mooring", "trollcity"); {} for a place that has none.
static func row(files: String) -> Dictionary:
	if not ON:
		return {}
	var key := files.substr(5).get_slice("_", 0).get_slice("v", 0) if files.begins_with("floor") else files.get_slice("_n", 0)
	return ROWS.get(key, {})


## Everybody of a row.
static func all(R: Dictionary) -> Array:
	return [] if R.is_empty() else (R["own"] as Array) + ([R["guest"]] if str(R["guest"]) != "" else [])


## Its crowd's kind; "" where the place says it itself, or has no row.
static func crowd(files: String) -> String:
	return str(row(files).get("crowd", ""))


## Its first own one who shoots, or the guest if only he does; "" for none.
static func shooter(files: String) -> String:
	if row(files).has("throws"):
		return str(row(files)["throws"])
	for k in all(row(files)):
		if kinds().has(k) and bool(kinds()[k]["def"].get("ranged", false)):
			return k
	return ""


# --- the floor's folk ---

## What one of kind `kind` is among the others: small, shoot, middle, large.
static func rank_of(kind: String, defs: Dictionary) -> String:
	var D: Dictionary = defs.get(kind, kinds().get(kind, {}).get("def", {}))
	if bool(D.get("ranged", false)):
		return "shoot"
	return str({"tiny": "small", "small": "small", "medium": "middle", "large": "large"}.get(str(D.get("size", "small")), "small"))


## Who is let be: a boss; one of no pack who has a part of his own (the keybearers, the Stoker, the Chieftain, the Mist Wolf, the Turnkey, the Foreman).
static func _apart(m: Dictionary) -> bool:
	return bool(m.get("boss", false)) or str(m.get("kind", "")) in ["stoker", "warchief", "mistwolf", "keyblade", "keyflame"] or str(m.get("row", "")) == "turnkey" \
		or str(m.get("carvers", "")) == "foreman"


## Whether a guest may take the place of this one, who lives here too: a plain one with nothing about him that others count on.
static func _may_go(m: Dictionary) -> bool:
	var a1 = m.get("a1")
	return not bool(m.get("champion", false)) and not bool(m.get("elite", false)) and m.get("royal") == null and m.get("row") == null and m.get("carvers") == null \
		and (m.get("carries", []) as Array).is_empty() and not (a1 is Dictionary and (int(a1.get("bed", 0)) != 0 or int(a1.get("partner", -1)) >= 0))


## The floor's list (`data`, its monsters.json as read and dealt) with nobody in it but who lives there; `files` the place's files, `seed` the visit's number.
static func settle(data: Dictionary, files: String, seed: int) -> void:
	var R := row(files)
	if R.is_empty() or data.has("was"):
		return
	data["was"] = _was(data)
	_defs(data, R)
	var rng := RandomNumberGenerator.new()
	rng.seed = hash("who lives %d %s" % [seed, files])
	var L: Array = (data["monsters"] as Array).filter(func(m): return not _apart(m))
	for m in L:
		if str(m["kind"]) == "climber":
			_off_the_wall(m)
	var guest := str(R["guest"])
	var most: int = L.size() if bool(R.get("free", false)) else floori(L.size() * MOST)
	var n := [L.filter(func(m): return str(m["kind"]) == guest).size()]
	# (more of him laid there than a guest may be: the last of them make room)
	if n[0] > most:
		var to: String = str((R.get("spare", {}) as Dictionary).get(guest, ""))
		for i in range(L.size() - 1, -1, -1):
			if n[0] > most and str(L[i]["kind"]) == guest and _may_go(L[i]):
				_stand_in(L[i], to if to != "" else _drawn(R["small"], guest, false, rng), data["defs"], files, rng)
				n[0] -= 1
	var here := all(R)
	for m in L:
		if not here.has(str(m["kind"])):
			var k := _drawn(R[rank_of(str(m["kind"]), data["defs"])], guest, n[0] < most, rng)
			n[0] += 1 if k == guest else 0
			_stand_in(m, k, data["defs"], files, rng)
	for k in R.get("for", {}):
		var from: Array = L.filter(func(m): return str(m["kind"]) == k and _may_go(m))
		var want: int = mini(most, roundi(L.size() * float(R["for"][k]))) - n[0]
		while want > 0 and not from.is_empty():
			_stand_in(from.pop_at(rng.randi_range(0, from.size() - 1)), guest, data["defs"], files, rng)
			n[0] += 1
			want -= 1


## A stronghold's waves (`holds`, the floor's holds.json as read) the same way.
static func settle_waves(holds: Dictionary, files: String, seed: int) -> void:
	var R := row(files)
	if R.is_empty() or holds.has("was"):
		return
	holds["was"] = true
	_defs(holds, R)
	var rng := RandomNumberGenerator.new()
	rng.seed = hash("who guards %d %s" % [seed, files])
	var here := all(R)
	var guest := str(R["guest"])
	for q in holds["holds"]:
		var L: Array = []
		for w in q.get("waves", []):
			L.append_array(w["monsters"])
		var most: int = L.size() if bool(R.get("free", false)) else floori(L.size() * MOST)
		var n: int = L.filter(func(m): return str(m["kind"]) == guest).size()
		for m in L:
			if not here.has(str(m["kind"])):
				var k := _drawn(R[rank_of(str(m["kind"]), holds["defs"])], guest, n < most, rng)
				n += 1 if k == guest else 0
				_stand_in(m, k, holds["defs"], files, rng)


## One of `from` by how often each comes; without `guest` where no more of him may (then those too who else never come).
static func _drawn(from: Array, guest: String, he_too: bool, rng: RandomNumberGenerator) -> String:
	var L: Array = from.filter(func(q): return he_too or str(q[0]) != guest)
	if L.is_empty():
		return guest
	var sum: float = L.reduce(func(s, q): return s + float(q[1]), 0.0)
	if sum <= 0.0:
		return str(L[rng.randi_range(0, L.size() - 1)][0])
	var x := rng.randf() * sum
	for q in L:
		x -= float(q[1])
		if x < 0.0:
			return str(q[0])
	return str(L[0][0])


## The plain ones the floor's file laid, each kind's first, and the floor's own measure, for whoever is called up in a fight (monsters.gd load_floor, call_up).
static func _was(data: Dictionary) -> Dictionary:
	var out := {"plain": {}, "any": {}, "measure": {}}
	for m in data["monsters"]:
		var k := str(m["kind"])
		if bool(m["boss"]):
			continue
		if not out["any"].has(k):
			out["any"][k] = m.duplicate(true)
		if not out["plain"].has(k) and not m["elite"] and not m["champion"] and (m["words"] as Array).is_empty() and m.get("rarity") == null:
			var t: Dictionary = m.duplicate(true)
			t.erase("royal")
			t["carries"] = []
			out["plain"][k] = t
			var D: Dictionary = data["defs"].get(k, {})
			if out["measure"].is_empty() and float(D.get("life", 0)) > 0.0 and float(D.get("dmgMin", 0)) > 0.0:
				out["measure"] = {"life": float(m["maxLife"]) / float(D["life"]), "dmg": float(m["dmgMin"]) / float(D["dmgMin"])}
	return out


static func _defs(data: Dictionary, R: Dictionary) -> void:
	var names := {}
	for k in all(R):
		if not data["defs"].has(k) and kinds().has(k):
			data["defs"][k] = (kinds()[k]["def"] as Dictionary).duplicate(true)


## `m` is one of kind `kind` from now on: his figure, shape, pace and name; the life, the blows, the pay, the words and the rank stay.
static func _stand_in(m: Dictionary, kind: String, defs: Dictionary, files: String, rng: RandomNumberGenerator) -> void:
	var was := str(m["kind"])
	if was == kind:
		return
	var D0: Dictionary = defs.get(was, kinds().get(was, {}).get("def", {}))
	var D: Dictionary = defs[kind]
	var K: Dictionary = kinds().get(kind, {})
	var Names := preload("res://scripts/foe_names.gd")
	# (his name: the words before it stay)
	var name := str(m.get("name", ""))
	var own := str(D["name"])
	if bool(m.get("champion", false)) and Names.keeper(kind, files) != "":
		own = Names.keeper(kind, files)
	for old in [Names.keeper(was, files), str(D0.get("name", "")), Names.WAS]:
		if old != "" and name.ends_with(old):
			own = name.trim_suffix(old) + own
			break
	m["name"] = own
	if not m.has("stood"):
		m["stood"] = was
		m["stood_size"] = str(D0.get("size", "small"))
	m["kind"] = kind
	var forms: Array = K.get("forms", [[kind]])
	var f: Array = forms[0] if kind == "order" else forms[rng.randi_range(0, forms.size() - 1)]
	m["figure"] = str(f[0])
	m.erase("form")
	if f.size() > 1:
		m["form"] = int(f[1])
	m["r"] = float(D["radius"]) * clampf(float(m["r"]) / maxf(0.01, float(D0.get("radius", m["r"]))), 1.0, 1.25)
	m["speed"] = float(D["speed"]) * clampf(float(m["speed"]) / maxf(0.01, float(D0.get("speed", m["speed"]))), 1.0, 1.35)
	var a1 = K.get("a1")
	m["a1"] = a1.duplicate(true) if a1 is Dictionary else null
	if kind == "rubbling" and a1 is Dictionary:
		m["a1"]["wait"] = rng.randf()
	# (the miners' breach on floor 4: who stands at the heap and holds the strongbox shut, diggers_breach.gd)
	if str(m.get("breach", "")) == "fm" and was == "minifm":
		m["breach_keeper"] = true


## One who hung on the outside of a wall (climbers.gd): on the floor before it, within.
static func _off_the_wall(m: Dictionary) -> void:
	var a1: Dictionary = m["a1"]
	m["stood_at"] = Vector2(float(m["x"]), float(m["y"]))
	m["x"] = float(a1["bx"]) + float(a1["ox"]) * 1.2
	m["y"] = float(a1["by"]) + float(a1["oy"]) * 1.2


# --- the deal ---

## The row of the portal's card `c` ({} for the last hall).
static func row_of_card(c: String) -> Dictionary:
	var P := load("res://scripts/portal_run.gd")
	return row(str(PLACES.get(c, "floor%d" % int(P.card(c)["floor"]))))


## Whether anybody lives on both.
static func share(a: String, b: String) -> bool:
	var A := all(row_of_card(a))
	return all(row_of_card(b)).any(func(k): return A.has(k))


## `cards` in an order in which no two levels running share a kind, from level `lv` on, after card `prev`: every fifth level its big boss's (`big_at`), none of `late` before
## level `late_from`, the first none of `not_first`. As luck has it by `rng`; as they come where there is no such order.
static func arranged(cards: Array, lv: int, prev: String, big_at: Callable, late: Callable, late_from: int, not_first: Array, rng: RandomNumberGenerator) -> Array:
	var near := {}
	for a in cards + [prev]:
		for b in cards:
			near[[a, b]] = share(a, b) if a != "" and a != b else a == b
	var bigs := {}
	for l in range(lv, lv + cards.size() * 5 / 4 + 7):
		if l % 5 == 0:
			var B := str(big_at.call(l))
			for b in cards:
				near[[B, b]] = share(B, b)
				near[[b, B]] = near[[B, b]]
			bigs[l] = B
	for go in 60:
		var left := cards.duplicate()
		var out: Array = []
		var l := lv
		var last := prev
		while not left.is_empty():
			if bigs.has(l):
				last = bigs[l]
				l += 1
				continue
			var may: Array = left.filter(func(c): return not near.get([last, c], false) and not (bigs.has(l + 1) and near[[c, bigs[l + 1]]]) \
				and not (l < late_from and late.call(c)) and not (out.is_empty() and not_first.has(c)))
			if may.is_empty():
				break
			# (those who fit with the fewest of the rest first, by luck: else they are left over at the end)
			var pick: String = may[rng.randi_range(0, may.size() - 1)]
			for z in 2 if go > 5 else 0:
				var o: String = may[rng.randi_range(0, may.size() - 1)]
				if left.filter(func(c): return near.get([o, c], false)).size() > left.filter(func(c): return near.get([pick, c], false)).size():
					pick = o
			left.erase(pick)
			out.append(pick)
			last = pick
			l += 1
		if left.is_empty():
			return out
	return cards
