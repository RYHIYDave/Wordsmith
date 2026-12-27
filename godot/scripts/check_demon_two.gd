## THE DEMON GROWS WITH STRENGTH AND INTELLIGENCE, ITS CHECK (heroes/demon.gd install), AND FLAME, FROST AND LIGHTNING WITH INTELLIGENCE ON EVERY HERO (words.gd word_attr): `--only=demontwo --part=<part>`, on the ground of check_demon_hero.gd.
##   numbers  every number of his three moves, with every word and meld there is in front and behind, with 40 more Strength and with 40 more Intelligence, placed and from a ring:
##            the same both ways, but where a word has an attribute of its own; and a hero saved with 14 and 8 beside the class as it was, Strength alone
##   words    every hero: Flame, Frost and Lightning grow with Intelligence and nothing else, Power with Strength, Poison with Dexterity
##   flame    `--from=<a json of runs: {"cannoneer 5": run}>`: a real hero's tap with Flame alone in front, its damage a second, Flame by the hero's own attribute (as before) and by Intelligence
##   cards    what each of his talents does (check_demon_hero.gd _cards), and rules, his moves, with `--more=str|int` of 40, `--by=ring` from gear: laid beside one another by hand
##   real     `--from=<hero_demon_..._N.json>`: a real one's hit, his Burn and his words now and as the class was
extends "res://scripts/check_demon_hero.gd"

const MORE := 40.0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	match str(M._arg("part")):
		"numbers":
			_numbers()
		"words":
			_words_of_all()
		"flame":
			_flame()
		"cards":
			await _cards()
			_say("TWO rake 100%% %s, burn %s" % [h.avg_hit(0, 1.0) / float(Words.skill("dmrake")["dmg"]), K.plain_burn()])
		"rules":
			await _rules()
		"real":
			_real()
	print("DEMON TWO DONE: %d lines, %d WRONG %s" % [n, bad.size(), str(bad) if not bad.is_empty() else ""])


## (check_demon_hero.gd takes his gear off here: what is to be more is put on him after)
func _bare() -> void:
	super()
	_more(str(M._arg("more")), M._arg("by") == "ring")


func _more(a: String, by_ring := false) -> void:
	if a == "":
		return
	if by_ring:
		M.loot.gear["ring2"] = {"name": "A ring", "base": "A ring", "kind": "Ring", "slot": "ring", "rarity": 1, "ilvl": 1, "req": 1, "icon": "ring:0", "weapon": false, "hands": 0, "aps": 0, "value": 1, "mods": [[a, MORE]], "imods": [], "implicit": [], "lines": []}
	else:
		M.loot.attrs[a] += MORE
	M.loot.derive()


# --- every number ---

## What is not his damage: his waits and his mana, which Intelligence shortens for every hero.
const WAITS := ["cooldown", "mana", "rate", "text", "lines", "act_k"]


static func _flat(v, at: String, out_: Dictionary) -> void:
	if v is Dictionary:
		for k in v:
			if not (at == "" and str(k) in WAITS):
				_flat(v[k], at + "." + str(k), out_)
	elif v is Array:
		for i in v.size():
			_flat(v[i], "%s.%d" % [at, i], out_)
	elif v is float or v is int:
		out_[at] = float(v)


func _lay_word(i: int, front, behind) -> void:
	var L = h.loadout
	for k in 3:
		L.front[k].fill(null)
		L.behind[k].fill(null)
	# (a run without its slots: one of each)
	if L.front[i].is_empty():
		L.front[i].resize(1)
	if L.behind[i].is_empty():
		L.behind[i].resize(1)
	if front != null:
		L.front[i][0] = front
	if behind != null:
		L.behind[i][0] = behind
	L.refresh()


func _read(i: int) -> Dictionary:
	var o := {}
	_flat(h.loadout.r(i), "", o)
	return o


func _as(st: float, it: float) -> void:
	M.loot.attrs = {"str": st, "dex": 6.0, "int": it}
	M.loot.gear["ring2"] = null
	M.loot.derive()


## {word|side|move: every number of it}
func _all(words: Array) -> Dictionary:
	var o := {}
	for side in 2:
		for w in [null] + words:
			for i in (3 if w == null or not Words.is_meld(w) else 1):
				_lay_word(i, w if side == 0 else null, w if side == 1 else null)
				o["%s|%s|%d" % ["none" if w == null else w, ["in front", "behind"][side], i]] = _read(i)
	return o


## FLAME, FROST AND LIGHTNING ON EVERY HERO: what each adds grows with Intelligence and with nothing else; Power Strength, Poison Dexterity.
func _words_of_all() -> void:
	for c in Words.data()["classes"]:
		M.set_class(c, true)
		M.loot.level = 30
		M.loot.ring_lit = true
		M.loot.derive()
		var start: Dictionary = M.loot.attrs.duplicate()
		var says: Array = []
		var ok := true
		for w in ["fire", "frost", "lightning", "power", "poison"]:
			var want: String = {"power": "str", "poison": "dex"}.get(w, "int")
			for side in 2:
				var by := {}
				for a in ["", "str", "dex", "int"]:
					M.loot.attrs = start.duplicate()
					if a != "":
						M.loot.attrs[a] += MORE
					M.loot.derive()
					# (what the word adds: the move with it, over the move without)
					_lay_word(0, null, null)
					var bare := _read(0)
					_lay_word(0, w if side == 0 else null, w if side == 1 else null)
					var got := _read(0)
					got[".dmg_mult"] /= float(bare[".dmg_mult"])
					if bare.has(".dmg_bare"):
						got.erase(".dmg_bare")
					by[a] = got
				for a in ["str", "dex", "int"]:
					var other: Array = by[a].keys().filter(func(k): return absf(float(by[a][k]) - float(by[""].get(k, -99.0))) > 0.0005 and not str(k) in [".count_dmg", ".aps"])
					if other.is_empty() == (a == want):
						ok = false
						says.append("%s %s, 40 %s: %s" % [w, ["in front", "behind"][side], a, str(other.slice(0, 4))])
		_line(ok, "%s: Flame, Frost, Lightning Intelligence, Power Strength, Poison Dexterity, in front and behind %s" % [c, str(says.slice(0, 5))])
		M.loot.attrs = start


func _numbers() -> void:
	M.set_class("demon", true)
	M.loot.level = 30
	M.loot.ring_lit = true
	h.talents = []
	h.talents_changed()
	var C: Dictionary = Words.data()["classes"]["demon"]
	_line(M.loot.attrs == {"str": 11.0, "dex": 6.0, "int": 11.0} and C["two"] == ["str", "int"], "a new one: %s" % str(M.loot.attrs))
	var words: Array = Words.ids()
	for w in preload("res://scripts/melds52.gd").T()["order"]:
		if not words.has(w):
			words.append(w)
	# (his attributes set once each way, every word and meld read then: every word on each of his moves, a meld on his tap)
	var ways := {}
	for q in ["", "str", "int", "str ring", "int ring"]:
		_as(11.0, 11.0)
		_more(q.get_slice(" ", 0), q.contains("ring"))
		ways[q] = _all(words)
	_as(14.0, 8.0)
	ways["now"] = _all(words)
	C["two"] = null
	M.loot.derive()
	h.loadout.refresh()
	ways["was"] = _all(words)
	C["two"] = ["str", "int"]
	M.loot.derive()
	h.loadout.refresh()
	var grew := 0
	var unlike := {}
	var wrong: Array = []
	var older: Array = []
	for at in ways["str"]:
		var w: String = at.get_slice("|", 0)
		var own: String = Words.word_attr(w) if w != "none" else ""
		var by_str: Dictionary = ways["str"][at]
		if float(by_str[".dmg_mult"]) > float(ways[""][at][".dmg_mult"]) * 1.2:
			grew += 1
		for q in ["int", "str ring", "int ring"]:
			for k in by_str:
				if absf(float(ways[q][at].get(k, -99.0)) - float(by_str[k])) > 0.0001 + absf(float(by_str[k])) * 0.0001:
					if q != "str ring" and own in ["str", "int"]:
						unlike[w] = own
					else:
						wrong.append("%s %s %s: %s and %s" % [at, q, k, by_str[k], ways[q][at].get(k)])
		for k in ways["was"][at]:
			if absf(float(ways["now"][at].get(k, -99.0)) - float(ways["was"][at][k])) > 0.0001:
				older.append("%s %s: %s, now %s" % [at, k, ways["was"][at][k], ways["now"][at].get(k)])
	var tried: int = ways["str"].size()
	_line(grew == tried, "%d settings of a word and a move: in all but %d his hit grows by 40 more Strength" % [tried, tried - grew])
	_line(wrong.is_empty(), "40 Strength and 40 Intelligence, placed and from a ring, come to the same: %d unlike %s" % [wrong.size(), str(wrong.slice(0, 8))])
	print("DEMON TWO words that keep an attribute of their own: %s" % str(unlike))
	_line(older.is_empty(), "saved with 14 and 8: %d numbers other than with Strength alone %s" % [older.size(), str(older.slice(0, 12))])
	_lay_word(0, null, null)
	# what he is shown: his numbers' colours, what 5 more of each would change, whose column he stands in
	_as(11.0, 11.0)
	var T_ = preload("res://scripts/attr_tint.gd").of(h, M.loot, 0)
	_line(T_["hit"] in ["str", "int"], "his hit's colour: %s" % T_["hit"])
	var by: Dictionary = M._inv._lv_changes()
	var says := func(a: String) -> Array: return by[a].filter(func(c): return c[0] == "hit" or c[0] == "dmgk")
	_line(str(says.call("str")) == str(says.call("int")) and not says.call("int").is_empty(), "level up, 5 Strength: %s; 5 Intelligence: %s" % [str(says.call("str")), str(says.call("int"))])
	_line(preload("res://scripts/heroes/mixes.gd").of({"classes": Words.data()["classes"]}, "demon") == "str int", "on the choice of heroes he stands with those of Strength and Intelligence")
	var rings := {}
	for i in 600:
		var id: String = preload("res://scripts/hold_rings.gd").pick_ring("demon")
		rings[preload("res://scripts/hold_rings.gd").RINGS[id]["attr"]] = int(rings.get(preload("res://scripts/hold_rings.gd").RINGS[id]["attr"], 0)) + 1
	_line(absi(int(rings["str"]) - int(rings["int"])) < 70 and int(rings["int"]) > int(rings["dex"]), "rings given him, 600: %s" % str(rings))


# --- a real one ---

func _real() -> void:
	var C: Dictionary = Words.data()["classes"]["demon"]
	for f in str(M._arg("from")).split(","):
		var run: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(f))
		Save.restore_run(M, run)
		M.set_class("demon", false)
		M.restore_talents(run)
		M.loot.derive()
		K = h.kit
		var o: Array = []
		for two in [null, ["str", "int"]]:
			C["two"] = two
			h.loadout.refresh()
			M.loot.derive()
			o.append([h.avg_hit(0, 1.0), h.avg_hit(1, 1.0), h.avg_hit(2, 1.0), K.plain_burn()])
		_say("REAL %s: level %d, Strength %d, Intelligence %d, placed %s, words %s: rake %.1f, now %.1f (%+.0f%%); damning %.1f, now %.1f (%+.0f%%); step %.1f, now %.1f; Burn %.1f, now %.1f (%+.0f%%)" % [f.get_file(), M.loot.level, h.stats["str"], h.stats["int"], str(M.loot.attrs), str(h.loadout.front),
			o[0][0], o[1][0], (o[1][0] / o[0][0] - 1.0) * 100.0, o[0][1], o[1][1], (o[1][1] / o[0][1] - 1.0) * 100.0, o[0][2], o[1][2], o[0][3], o[1][3], (o[1][3] / o[0][3] - 1.0) * 100.0])


# --- what Flame by Intelligence takes from each ---

## His tap's damage a second, from his own numbers: its average hit with its criticals, as often as he strikes, and the Burn it sets going.
func _tap_dps() -> float:
	var r: Dictionary = h.loadout.r(0)
	var hit: float = h.avg_hit(0, 1.0) * (1.0 + clampf(float(h.stats["crit_chance"]), 0.0, 100.0) / 100.0 * float(h.stats["crit_mult"]) / 100.0)
	return hit * float(r["count"]) * float(r["count_dmg"]) * maxf(0.3, float(r["rate"])) * (1.0 + float(r["ignite"]) / 3.0 * float(r["pace"]))


func _flame() -> void:
	var F: Dictionary = Words.data()["words"]["fire"]
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(M._arg("from")))
	for who in all:
		var c: String = who.get_slice(" ", 0)
		var C: Dictionary = Words.data()["classes"][c] if Words.data()["classes"].has(c) else {}
		var run: Dictionary = (all[who] as Dictionary).duplicate(true)
		run["cls"] = c
		Save.restore_run(M, run)
		M.set_class(c, false)
		M.restore_talents(run)
		C = Words.data()["classes"][c]
		M.loot.derive()
		var got: Array = []
		for own in [str(C["primary"]), "int"]:
			F["attr"] = own
			_lay_word(0, "fire", null)
			got.append(_tap_dps())
		F["attr"] = "int"
		_lay_word(0, null, null)
		print("FLAME|%s|%s|%d|%d|%d|%d|%.1f|%.1f|%.1f" % [who, C["primary"], M.loot.level, h.stats["str"], h.stats["dex"], h.stats["int"], _tap_dps(), got[0], got[1]])
