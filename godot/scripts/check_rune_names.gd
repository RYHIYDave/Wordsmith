## RUNE NAMES THAT FIT THEIR TILE, ITS CHECK (rune_bag.gd RUNE_NAMES_FIT; the launch audit of 13 Dec 2026, second pass):
## `--only=runenames --paid=1 --shop=fake --classwords=1 --classmelds=1 --phone=1266x585 --touch=1 --shots=<dir>`. Every rune held,
## the three paid heroes' melds among them. A line a thing, OK or WRONG, then RUNENAMES.
##   1  the switch ON: every held rune's name on its tile, each of its lines, keeps 3 game pixels clear of the tile's sides;
##   2  the switch OFF: every name broken exactly as before (the old rule, copied below, run beside it);
##   3  the switch exists and is OFF as the game starts.
## Pictured, OFF then ON: Lightning beside Lightning II (rn_lightning_off/on.png), and Bloodcharge, Hamstring and Inexorable
## (rn_long_off/on.png), each by the bag's search.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const STARTS := ["FR", "ST", "BR", "TR", "SH", "CH", "TH", "GL", "PL", "CR", "SL", "SP", "SN", "DR", "GR", "BL", "CL", "FL", "KN", "WH", "QU", "SW", "SC", "SK", "SM", "WR"]
var M
var rb
var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("RUNENAMES %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


## (the rule as it was on 13 Dec 2026, rune_bag.gd tile_name)
func _old(nm: String) -> Array:
	var s := nm.to_upper()
	if rb._w(s, "small") <= 37.0:
		return [s]
	var sp := s.find(" ")
	if sp > 0:
		return [s.substr(0, sp), s.substr(sp + 1)]
	var vow := "AEIOUY"
	var best := int(ceil(s.length() / 2.0))
	var score := -99.0
	for k in range(3, s.length() - 2):
		var a := s[k - 1]
		var b := s[k]
		var v := 3.0 if a == b else (2.0 if not vow.contains(a) and not vow.contains(b) else (1.0 if vow.contains(a) and not vow.contains(b) else 0.0))
		if STARTS.has(s.substr(k, 2)):
			v += 1.5
		if STARTS.has(a + b):
			v -= 2.0
		var nx := s.substr(k, 2)
		if nx.length() == 2 and not vow.contains(nx[0]) and not vow.contains(nx[1]) and not STARTS.has(nx):
			v -= 1.0
		v -= absf(k - s.length() / 2.0) * 0.3
		if rb._w(s.substr(0, k) + "-", "small") > 38.0 or rb._w(s.substr(k), "small") > 38.0:
			v -= 9.0
		if v > score:
			score = v
			best = k
	return [s.substr(0, best) + "-", s.substr(best)]


func _base(w: String) -> String:
	if Words.is_rank(w):
		return rb.name_of(str(Words.data()["melds"]["rankOf"][w]["word"]))
	return rb.name_of(w)


func _pics(dir: String, tag: String) -> void:
	rb._typed("lightning")
	await M._wait(0.4)
	await M._snap("%s/rn_lightning_%s.png" % [dir, tag])
	rb._typed("charging")
	await M._wait(0.4)
	await M._snap("%s/rn_long_%s.png" % [dir, tag])
	rb._typed("")
	await M._wait(0.2)


func run(main, h, dir: String) -> void:
	M = main
	var inv = M._inv
	rb = inv._rb
	var loot = M.loot
	var RB = rb.get_script()
	_line("RUNE_NAMES_FIT" in RB and RB.RUNE_NAMES_FIT == false, "the switch RUNE_NAMES_FIT is there, OFF as the game starts")
	await M.go_to("town", "gate")
	await M._wait(0.8)
	loot.ring_lit = true
	loot.quest = ""
	loot.taught = true
	loot.level = 31
	loot.derive()
	load("res://scripts/class_words.gd").bought = {"warlock": true, "tinkerer": true, "brawler": true}
	for w in Words.data()["words"]:
		loot.words[w] = 1
	inv.toggle()
	inv._press("tab", "attacks")
	await M._wait(0.3)
	inv._press("lex", null)
	await M._wait(0.5)
	var held: Array = rb.held_ids()
	var room: float = rb._tile_w - 6.0
	if not "RUNE_NAMES_FIT" in RB:
		_line(false, "no switch: the rule not there")
		_line(false, "no switch: the rule not there")
		print("RUNENAMES: %d lines, %d WRONG" % [n, bad])
		return
	if dir != "":
		await _pics(dir, "off")
	# 2 OFF: as before
	var differ: Array = []
	for w in held:
		if rb.tile_name(_base(w)) != _old(_base(w)):
			differ.append(w)
	_line(differ.is_empty(), "OFF: %d names, each broken as before; differing: %s" % [held.size(), differ])
	# 1 ON: each line clear of the sides
	RB.RUNE_NAMES_FIT = true
	var tight: Array = []
	for w in held:
		for l in rb.tile_name(_base(w)):
			if rb._w(l, "small") > room:
				tight.append("%s '%s' %.0f" % [w, l, rb._w(l, "small")])
	_line(tight.is_empty(), "ON: every line within %.1f of a %.1f tile: too wide %s" % [room, rb._tile_w, tight])
	for w in ["lightning", "lightning2", "bloodcharge", "hamstring", "inexorable"]:
		print("RUNENAMES %s: off %s, on %s" % [w, _old(_base(w)), rb.tile_name(_base(w))])
	if dir != "":
		await _pics(dir, "on")
	RB.RUNE_NAMES_FIT = false
	print("RUNENAMES: %d lines, %d WRONG" % [n, bad])
