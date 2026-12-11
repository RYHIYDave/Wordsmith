## TOOLTIP NUMBERS IN THEIR ATTRIBUTE'S COLOUR (the queue's card colour-tooltip-numbers-that-scale-with-an-attrib). His words,
## 10 Dec 2026, 21:29: “I want the numbers in the tooltips that scale with a certain attribute to be that attributes color, and change
## in the tooltip as you increase or decrease those attributes (str,dex,int)”.
##   In what a move says it does (the ATTACKS page's text under a move, a rune's own line on a move, the move's card over its button),
##   each number that grows with Strength, Dexterity or Intelligence is in that attribute's colour (inventory.gd ATTR_COLOR: the
##   red, green and blue of the STATS page); a number that grows with none stays as it was. The texts are the game's own, worked
##   out afresh from his numbers whenever they change (loadout.gd r), so the numbers change as his attributes do.
##   WHICH NUMBERS: found by asking, not by hand. The move worked out again with BUMP more of each attribute in turn (loadout.gd
##   r_with, loot.gd move_stats_with: his attack speed with more Dexterity, his waits with more Intelligence, as derive makes them);
##   a number that is not the same then grows with that attribute (with two, the one it grows with most). A line that reads
##   otherwise with more of an attribute (a word that only says a thing past a point) is left as it was.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const ATTRS := ["str", "dex", "int"]
const BUMP := 50.0
## (a number: digits, a point and digits)
static var _re: RegEx = null
## (worked out once for each of his moves while it stays as it is: {i: {r, lines, hit, pace}})
static var _cache := {}


static func _nums(s: String) -> Array:
	if _re == null:
		_re = RegEx.new()
		_re.compile("\\d+(?:\\.\\d+)?")
	var out: Array = []
	for m in _re.search_all(s):
		out.append(float(m.get_string()))
	return out


static func _skeleton(s: String) -> String:
	if _re == null:
		_nums("")
	return _re.sub(s, "#", true)


## Move `i`'s tints: {lines: for each of its lines, the attribute each of its numbers grows with in order ("" none), hit: the
## attribute its hit's damage grows with, pace: what its pace (a second, its wait, its mana) grows with}.
static func of(hero, loot, i: int) -> Dictionary:
	var r: Dictionary = hero.loadout.r(i)
	var c = _cache.get(i)
	if c != null and is_same(c["r"], r):
		return c
	var alts := {}
	for a in ATTRS:
		alts[a] = hero.loadout.r_with(i, loot.move_stats_with(a, BUMP))
	var lines: Array = []
	var base_lines: Array = r.get("lines", [])
	for li in base_lines.size():
		var base := str(base_lines[li])
		var nums := _nums(base)
		var tint: Array = []
		var most: Array = []
		for k in nums.size():
			tint.append("")
			most.append(0.0)
		var skel := _skeleton(base)
		for a in ATTRS:
			var other: Array = alts[a].get("lines", [])
			if li >= other.size() or _skeleton(str(other[li])) != skel:
				continue
			var on := _nums(str(other[li]))
			if on.size() != nums.size():
				continue
			for k in nums.size():
				var ch := absf(float(on[k]) - float(nums[k])) / maxf(absf(float(nums[k])), 0.000001)
				if ch > 0.0000001 and ch > float(most[k]):
					most[k] = ch
					tint[k] = a
		lines.append(tint)
	var out := {"r": r, "lines": lines, "hit": _grows(r, alts, "dmg_mult"), "pace": _grows(r, alts, _pace_key(hero, i, r))}
	_cache[i] = out
	return out


## What a number of the move `key` grows with most ("" none).
static func _grows(r: Dictionary, alts: Dictionary, key: String) -> String:
	if key == "" or not r.has(key):
		return ""
	var best := ""
	var most := 0.0
	for a in ATTRS:
		var v0 := float(r[key])
		var ch := absf(float(alts[a].get(key, v0)) - v0) / maxf(absf(v0), 0.000001)
		if ch > 0.0000001 and ch > most:
			most = ch
			best = a
	return best


## Which of the move's numbers its pace is said by (inventory.gd _pace): its mana, its wait, how many a second.
static func _pace_key(hero, i: int, r: Dictionary) -> String:
	if hero.by_mana() and float(r.get("mana", 0)) > 0.0:
		return "mana"
	if float(r.get("cooldown", 0.0)) > 0.0 and float(Words.skill(hero.loadout.id(i))["cooldown"]) > 0.0:
		return "cooldown"
	if float(r.get("rate", 0.0)) > 0.0:
		return "rate"
	return ""


## A text's pieces in order, each [text, attribute or ""]: its numbers by `tint` (one attribute for each number, in order, from
## `from` on), what is between them "". Returns [pieces, how many numbers it held].
static func pieces(s: String, tint: Array, from := 0) -> Array:
	if _re == null:
		_nums("")
	var out: Array = []
	var at := 0
	var n := 0
	for m in _re.search_all(s):
		if m.get_start() > at:
			out.append([s.substr(at, m.get_start() - at), ""])
		var a: String = str(tint[from + n]) if from + n < tint.size() else ""
		out.append([m.get_string(), a])
		at = m.get_end()
		n += 1
	if at < s.length():
		out.append([s.substr(at), ""])
	return [out, n]
