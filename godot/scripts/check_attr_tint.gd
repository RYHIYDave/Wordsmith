## TOOLTIP NUMBERS IN THEIR ATTRIBUTE'S COLOUR, checked and pictured (attr_tint.gd; the queue's card
## colour-tooltip-numbers-that-scale-with-an-attrib; his words, 10 Dec 2026, 21:29: “I want the numbers in the tooltips that scale
## with a certain attribute to be that attributes color, and change in the tooltip as you increase or decrease those attributes
## (str,dex,int)”).
##   xvfb-run -a godot --path godot --rendering-driver opengl3 -- --only=attrtint --shots=<dir> [--phone=1266x585 --touch=1]
## The Warrior at level 31 in town, Strike with Flame in front (grows with his Strength), Precise (Dexterity) and Volatile
## (Intelligence): the ATTACKS page's text, each number's colour; then each attribute raised by 5 in turn and the text worked out
## afresh: every number in an attribute's colour that changed changed with that one, and none in no colour changed at all; and
## lowered again, back as it was. Pictures before and after. A line a step; the last begins ATTR TINT:.
extends RefCounted

const AttrTint := preload("res://scripts/attr_tint.gd")

var M
var h
var inv
var loot
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("ATTR TINT %02d %s: %s" % [n, "ok" if ok else "WRONG", what])


## Strike's text as numbers: for each line, its numbers, and the head's (hit and pace).
func _numbers() -> Array:
	var out: Array = []
	for l in h.loadout.r(0)["lines"]:
		out.append(AttrTint._nums(str(l)))
	return out


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	inv = M._inv
	loot = M.loot
	print("TOOLTIP NUMBERS IN THEIR ATTRIBUTE'S COLOUR (attr_tint.gd)")
	await M.go_to("town", "gate")
	await M._wait(0.8)
	h.walked = 5.0
	loot.ring_lit = true
	loot.taught = true
	loot.furnace = "done"
	loot.level = 31
	loot.derive()
	for k in 3:
		for s in ["front", "behind"]:
			for j in h.loadout.slots(k, s).size():
				var back: String = h.loadout.take(k, s, j)
				if back != "":
					loot.words[back] = int(loot.words.get(back, 0)) + 1
	for w in ["fire", "precise", "volatile", "heavy", "swift"]:
		loot.words[w] = 2
	var set_on := []
	for want in [["front", "fire"], ["front", "precise"], ["behind", "volatile"]]:
		var g: Array = h.loadout.slots(0, want[0])
		var k := g.find(null)
		if k >= 0 and inv.place(0, want[0], k, want[1]) == "":
			set_on.append(want[1])
	loot.derive()
	_line(set_on.size() >= 2, "Strike with %s (front: %s; behind: %s)" % [str(set_on), str(h.loadout.slots(0, "front")), str(h.loadout.slots(0, "behind"))])
	var tt: Dictionary = AttrTint.of(h, loot, 0)
	var lines: Array = h.loadout.r(0)["lines"]
	var said := []
	var seen := {}
	for li in lines.size():
		var t: Array = tt["lines"][li]
		said.append("%s %s" % [str(lines[li]).substr(0, 28), str(t)])
		for a in t:
			if str(a) != "":
				seen[a] = true
	print("  hit: %s, pace: %s" % [tt["hit"], tt["pace"]])
	for s in said:
		print("  " + s)
	_line(tt["hit"] == "str", "his hit's damage grows with his Strength: in red (%s)" % tt["hit"])
	_line(seen.has("str") and seen.has("dex") and seen.has("int"), "numbers in all three colours on Strike's text (%s)" % str(seen.keys()))
	inv.toggle()
	inv._press("tab", "attacks")
	inv._focus = 0
	await M._wait(0.4)
	if dir != "":
		await M._snap(dir + "/attr_tint_attacks.png")
		print("  picture attr_tint_attacks.png")
	# --- each attribute raised by 5: what changed, and that it was what was coloured so
	for a in ["str", "dex", "int"]:
		var before := _numbers()
		var tint: Dictionary = AttrTint.of(h, loot, 0)
		loot.attrs[a] = float(loot.attrs[a]) + 5.0
		loot.derive()
		var after := _numbers()
		var moved_ok := 0
		var moved_wrong := 0
		var stayed_coloured := 0
		for li in mini(before.size(), after.size()):
			var b: Array = before[li]
			var c: Array = after[li]
			if b.size() != c.size():
				continue
			for k in b.size():
				var col: String = str(tint["lines"][li][k]) if k < tint["lines"][li].size() else ""
				if absf(float(c[k]) - float(b[k])) > 0.0000001:
					if col == a:
						moved_ok += 1
					else:
						moved_wrong += 1
				elif col == a:
					stayed_coloured += 1
		var t2: Dictionary = AttrTint.of(h, loot, 0)
		_line(moved_wrong == 0 and moved_ok > 0 and not is_same(t2["r"], tint["r"]), "%s raised by 5: %d of its coloured numbers changed with it (%d too little to show), none of another colour or none changed (%d), the text worked out afresh" % [a.to_upper(), moved_ok, stayed_coloured, moved_wrong])
		if a == "str" and dir != "":
			inv._press("tab", "attacks")
			await M._wait(0.3)
			await M._snap(dir + "/attr_tint_attacks_more_str.png")
			print("  picture attr_tint_attacks_more_str.png")
		loot.attrs[a] = float(loot.attrs[a]) - 5.0
		loot.derive()
		var back := _numbers()
		_line(back == before, "%s lowered by 5 again: the text back as it was" % a.to_upper())
	# --- a rune's own line on the move, pressed in its slot
	var fk: int = h.loadout.slots(0, "front").find("fire")
	if fk >= 0:
		inv._look = [0, "front", fk]
		await M._wait(0.3)
		if dir != "":
			await M._snap(dir + "/attr_tint_rune_line.png")
			print("  picture attr_tint_rune_line.png")
		inv._look = null
	var vk: int = h.loadout.slots(0, "behind").find("volatile")
	if vk >= 0:
		inv._look = [0, "behind", vk]
		await M._wait(0.3)
		if dir != "":
			await M._snap(dir + "/attr_tint_rune_line_int.png")
			print("  picture attr_tint_rune_line_int.png")
		inv._look = null
	print("ATTR TINT: %d of %d as they should be%s" % [n - bad.size(), n, "" if bad.is_empty() else "; not: " + str(bad)])
