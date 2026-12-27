## EVERY ATTACK'S NAME, AND WHAT IT READS WITH ITS WORDS (attack_names.gd): `--only=attacknames --shots=<dir>`: <dir>/table.txt, to be read aloud line by line.
##   NAMES   every name that can stand on an attack, by hero: no two alike, none with "The"; every one with its form
##   FIVE    each with each of the five words of damage
##   MELDS   each word, meld and rank in its forms, before a SHORT, a LONG and a THING; and the few said otherwise before a namesake (PAIRS)
##   TWO     each with two words in front, set either way round: the same reading
extends RefCounted

const Words := preload("res://scripts/words.gd")
const AN := preload("res://scripts/attack_names.gd")
const Six := preload("res://scripts/heroes/six.gd")
const Aimed := preload("res://scripts/aimed.gd")
const FIVE := ["fire", "frost", "poison", "power", "lightning"]
var n := 0
var bad := 0


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("ATTACKNAMES %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _big(key: String) -> String:
	return str(load("res://scripts/heroes/big/%s.gd" % key).MOVE["name"]).capitalize()


## {hero: his attacks' names}: his three, what a weapon or a talent puts in their place.
func names() -> Dictionary:
	var S: Dictionary = Words.data()["skills"]
	var of := func(ids: Array) -> Array: return ids.map(func(id): return str(S[id]["name"]))
	var out := {
		"warrior": of.call(["strike", "whirl", "whirlwind", "cleave", "axethrow", "smash", "quake"]) + [_big("warrior"), _big("warrior_axe"), _big("warrior_hammer")],
		"ranger": of.call(["shot", "volley", "snare", "snipe"]) + [_big("ranger"), "Barrage"],
		"mage": of.call(["wave", "orb", "ball", "spear", "beam"]) + [_big("mage")],
		"warlock": of.call(["hellbolt", "curse"]) + [_big("demon")],
		"demon": of.call(["rake", "damning"]) + [_big("demon")],
		"tinkerer": [str(load("res://scripts/heroes/tinkerer_turrets.gd").SKILL["contraption"]["name"])] + of.call(["golem"]) + [_big("tinkerer")],
		"brawler": of.call(["vpunch", "vkick"]) + [_big("brawler"), "Hundred Kicks"],
	}
	for c in Six.OF:
		out[c] = Six.OF[c]["skills"].map(func(s): return str(s["name"]))
	for s in Six.WAYS["gladiator"]["two"].values():
		if s.has("name"):
			out["gladiator"].append(str(s["name"]))
	return out


## Do two words begin alike (a word saying its attack's name over again)?
static func _alike(a: String, b: String) -> bool:
	for p in a.to_lower().replace("-", " ").split(" "):
		for q in b.to_lower().split(" "):
			if p.length() >= 4 and q.length() >= 4 and (p.begins_with(q.left(maxi(4, q.length() - 1))) or q.begins_with(p.left(maxi(4, p.length() - 3)))):
				return true
	return false


func run(M, _h, dir: String) -> void:
	var T: Array = []
	var by := names()
	var seen := {}
	var all: Array = []
	T.append("EVERY NAME THAT CAN STAND ON AN ATTACK")
	for c in by:
		T.append("  %-12s %s" % [c, " / ".join(PackedStringArray(by[c].map(func(q): return "%s [%s]" % [q, ["short", "long", "thing"][AN.of_name(q)]])))])
		for q in by[c]:
			(seen.get_or_add(q, []) as Array).append(c)
			if not all.has(q):
				all.append(q)
	var twice: Array = seen.keys().filter(func(q): return seen[q].size() > 1).map(func(q): return "%s (%s)" % [q, ", ".join(PackedStringArray(seen[q]))])
	T.append("  twice: " + (", ".join(PackedStringArray(twice)) if not twice.is_empty() else "none"))
	# (the demon is one creature, the Demon's and the Warlock's: its attacks are the same attacks)
	print("ATTACKNAMES twice: ", twice)
	var the: Array = all.filter(func(q): return (" " + q + " ").to_lower().contains(" the "))
	_line(the.is_empty(), "%d names on %d heroes, none with The %s" % [all.size(), by.size(), str(the)])
	# (the table and the names go together: a name nobody listed is said, not a fault)
	var listed: Array = AN.NAMES[AN.SHORT] + AN.NAMES[AN.LONG] + AN.NAMES[AN.THING]
	T.append("  by their sound, not listed: " + str(all.filter(func(q): return not listed.has(q))))
	T.append("\nWITH EACH OF THE FIVE")
	for q in all:
		T.append("  " + " / ".join(PackedStringArray(FIVE.map(func(w): return "%s %s" % [AN.front(w, q), q]))))
	T.append("\nEVERY OTHER WORD, before a SHORT, a LONG and a THING")
	var rest: Array = Words.data()["words"].keys().filter(func(w): return not FIVE.has(w) and str(Words.word(w)["front"]).strip_edges() != "")
	for w in rest:
		var forms: Array = ["Strike", "Axefall", "Barrel"].map(func(q): return "%s %s" % [AN.front(w, q), q])
		T.append("  %-16s %s" % [w, " / ".join(PackedStringArray(forms))])
	T.append("\nBEFORE A NAMESAKE")
	for k in AN.PAIRS:
		var i: int = (k as String).find(" ")
		T.append("  %-16s %s %s" % [k.left(i), AN.PAIRS[k], k.substr(i + 1)])
	var over: Array = []
	for w in rest:
		for q in all:
			if _alike(AN.front(w, q), q):
				over.append("%s %s" % [AN.front(w, q), q])
	T.append("  still alike: " + ", ".join(PackedStringArray(over)))
	T.append("\nTWO WORDS IN FRONT")
	var same := true
	for i in all.size():
		var q: String = all[i]
		var said: Array = []
		for p in [["fire", "heavy"], ["swift", "frost"], ["eruption", "twin"], ["thunder", "vast"], ["precise", "poison2"]]:
			var a: String = " ".join(PackedStringArray(AN.in_order(p).map(func(w): return AN.front(w, q)) + [q]))
			var back: Array = p.duplicate()
			back.reverse()
			same = same and a == " ".join(PackedStringArray(AN.in_order(back).map(func(w): return AN.front(w, q)) + [q]))
			said.append(a)
		T.append("  " + " / ".join(PackedStringArray(said)))
	_line(same, "a shaping word and one of damage read the same whichever slot each is in")
	# the one function, and what the screens draw, say the same
	var sk: Array = [["leap", ["fire", null], ["poison"]], ["strike", ["fire", "swift"], []], ["quake", ["frost", null], []], ["strike", ["eruption", null], []]]
	var got: Array = sk.map(func(s): return Words.skill_name(s[0], s[1], s[2]))
	_line(got == ["Flame Lunge of Venom", "Swift Flame Strike", "Freezing Earthquake", "Erupting Strike"], str(got))
	var L = M.hero.loadout
	var was: Array = L.front[1]
	L.front[1] = ["fire", "heavy"]
	var bar: String = " ".join(PackedStringArray(M._hud._name_parts(1).map(func(p): return str(p[0]))))
	var gear: String = " ".join(PackedStringArray(M._inv._name_parts(1, L.front[1], []).map(func(p): return str(p["text"]))))
	var line: String = Words.skill_name(L.id(1), L.front[1], []).to_upper()
	L.front[1] = was
	_line(bar == line and gear == line, "his HOLD with FLAME and HEAVY: the bar \"%s\", ATTACKS \"%s\", its line \"%s\"" % [bar, gear, line])
	if dir != "":
		var f := FileAccess.open(dir + "/table.txt", FileAccess.WRITE)
		f.store_string("\n".join(PackedStringArray(T)) + "\n")
	print("ATTACKNAMES DONE: %d checks, %d wrong" % [n, bad])
