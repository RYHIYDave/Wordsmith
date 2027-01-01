## A FOE CARRIES WHAT HIS NAME SAYS (the owner, 27 Dec 2026: “Why did I just fight a flame power king boss but he had two finisher runes above his head and
## dropped both after the fight?”). For everyone who carries a rune, a boss, a champion, a pack's leader:
##   HIS NAME says the words he fights with (`words`), all of them, none twice; THE RUNES over his head (`carries`) are of those words, none twice; what he
##   leaves is what stood there (loot.gd on_kill). His pack fights with his words at half (`half`), as ever.
##   HOW MANY: a boss carries, and leaves, EVERY word of his name (BOSS_ALL); everybody else as many as before (REST_ALL off).
##   On the portal's levels 1 to 5 the five damage words alone, in his name too (loot.gd early_level). No word a foe cannot fight with (`can`).
## The level's own roll for what falls there (loot.gd tilt_word: the heroes' own words, the runes burned in) is made ONCE for each rune, here, as the level is
## laid (main.gd _build), and changes word, name and rune together. By the dice of the visit's number: a game brought back finds the same.
extends RefCounted

const Words := preload("res://scripts/words.gd")
const Release := preload("res://scripts/release.gd")
const DoorWords := preload("res://scripts/door_words.gd")

## (true: he carries, and leaves, every word of his name; the bosses, and everybody else who carries)
static var BOSS_ALL := true
static var REST_ALL := false


static func _sv():
	return load("res://scripts/shuffle_visit.gd")


## Whether a foe can fight with word `w`: a word of the game with something it does on a monster, and none of the Rim's door's.
static func can(w: String) -> bool:
	return Words.data()["words"].has(w) and not DoorWords.is_door(w) and str(Words.word(w).get("monsterText", "")) != ""


## Whether word `w` may be in a carrier's name here.
static func may_have(loot, w: String) -> bool:
	return can(w) and (not loot.early_level() or loot.DAMAGE_WORDS.has(w)) and not _unowned(w)


## (THE SHOPS' VERSION) The word of a hero the player has not bought: no foe has it, for a boss leaves every word of his name (release.gd).
static func _unowned(w: String) -> bool:
	return Release.on() and load("res://scripts/class_words.gd").withheld(w)


## Whether he may carry it here: also one that may drop.
static func may_carry(loot, w: String) -> bool:
	return may_have(loot, w) and loot.may_drop(w)


## ON THE PORTAL'S LEVELS 1 TO 5 everybody's words are damage words, his who carries nothing too, and a stronghold's waves' (act1/holds.gd): whoever of `list`
## has another is given one in its place, the same for all of his pack who had the same words. In THE SHOPS' VERSION on every level: no word of a hero not bought.
static func early(loot, list: Array, rng: RandomNumberGenerator = null) -> void:
	if not loot.early_level() and not Release.on():
		return
	var r := rng
	if r == null:
		r = RandomNumberGenerator.new()
		r.randomize()
	var made := {}
	for d in list:
		if not d is Dictionary or (d.get("words", []) as Array).is_empty() or not (d.get("carries", []) as Array).is_empty():
			continue
		var old: Array = d["words"]
		if old.all(func(w): return may_have(loot, str(w))):
			continue
		var key := "%d %s" % [int(d.get("packId", -1)), str(old)]
		if not made.has(key):
			made[key] = rolled(loot, old, [], r)["words"]
		give(d, made[key])


## The words a carrier's new one is drawn from here.
static func pool(loot) -> Array:
	var out: Array = loot.words_found_at(loot.power()).filter(func(w): return may_carry(loot, str(w)))
	return out if not out.is_empty() else ["power"]


## Word `w` may stand beside `ws` (never two of Flame, Frost and Lightning).
static func _beside(w: String, ws: Array) -> bool:
	return not ws.has(w) and not (_sv().ELEMENTS.has(w) and ws.any(func(o): return _sv().ELEMENTS.has(o)))


## Every one of the level's who carries something (`data`: its monsters.json as laid, changed in place), its name, its words, its runes and its pack made one.
static func settle(main, data: Dictionary, rng: RandomNumberGenerator = null) -> void:
	var loot = main.loot
	var r := rng
	if r == null:
		r = RandomNumberGenerator.new()
		r.randomize()
	var packs := {}
	for d in data.get("monsters", []):
		if d is Dictionary and int(d.get("packId", -1)) >= 0:
			packs.get_or_add(int(d["packId"]), []).append(d)
	for d in data.get("monsters", []):
		if not d is Dictionary:
			continue
		var boss: bool = d.get("boss", false) == true
		var all: bool = BOSS_ALL if boss else REST_ALL
		if (d.get("carries", []) as Array).is_empty() and not (boss and all and not (d.get("words", []) as Array).is_empty()):
			continue
		var old: Array = (d.get("words", []) as Array).duplicate()
		var got := rolled(loot, old, d.get("carries", []), r, all)
		give(d, got["words"])
		d["carries"] = got["runes"]
		# (his pack fights with his words: whoever had the same ones, and is not one who carries, done already)
		if not old.is_empty() and str(old) != str(got["words"]):
			for o in packs.get(int(d.get("packId", -1)), []):
				if not is_same(o, d) and str(o.get("words", [])) == str(old) and (o.get("carries", []) as Array).is_empty():
					give(o, got["words"])
		# (on an endless level, now and then one carries Plundering or Greed, and fights with it: loot.gd RARE_CARRY)
		if main.in_endless and r.randf() < loot.RARE_CARRY:
			var prize: String = ["plundering", "greed"][r.randi() % 2]
			var ws: Array = (d["words"] as Array).duplicate()
			if not ws.has(prize):
				ws.append(prize)
				give(d, ws)
			d["carries"] = (d["words"] as Array).duplicate() if all else [prize]
	early(loot, data.get("monsters", []), r)


## {words, runes} of one who had the words `was` and carried `had`: words that may not be his here drawn anew, one for every rune he carries at least; then each
## rune rolled once toward what falls here, its word of his changed with it.
static func rolled(loot, was: Array, had: Array, r: RandomNumberGenerator, all := false) -> Dictionary:
	var from := pool(loot)
	var ws: Array = []
	for w in was:
		if may_have(loot, str(w)) and _beside(str(w), ws):
			ws.append(str(w))
	var want := maxi(was.size(), had.size())
	var draw := func() -> bool:
		var left: Array = from.filter(func(w): return _beside(str(w), ws))
		if left.is_empty():
			return false
		ws.append(str(left[r.randi() % left.size()]))
		return true
	while ws.size() < want and draw.call():
		pass
	var many: int = ws.size() if all else mini(had.size(), ws.size())
	# (as many of them such as may drop here as he has runes: one that may not gives way)
	while ws.filter(func(w): return may_carry(loot, w)).size() < many:
		var out: Array = ws.filter(func(w): return not may_carry(loot, w))
		var i := ws.find(out[-1])
		ws.remove_at(i)
		if not draw.call():
			many -= 1
	var runes: Array = []
	for w in had:
		if runes.size() < many and ws.has(str(w)) and may_carry(loot, str(w)) and not runes.has(str(w)):
			runes.append(str(w))
	while runes.size() < many:
		var left: Array = ws.filter(func(w): return may_carry(loot, w) and not runes.has(w))
		runes.append(left[r.randi() % left.size()])
	for i in runes.size():
		var t: String = loot.tilt_word(runes[i], r)
		if t == runes[i] or not may_carry(loot, t) or runes.has(t):
			continue
		if not ws.has(t):
			# (in the place of the word it was; or of the element he has already, if that is another)
			var rest: Array = ws.filter(func(w): return w != runes[i])
			var gone: String = runes[i]
			if not _beside(t, rest):
				gone = str(rest.filter(func(w): return _sv().ELEMENTS.has(w))[0])
				if runes.has(gone):
					continue
			ws[ws.find(gone)] = t
		runes[i] = t
	return {"words": ws, "runes": runes}


## `m` given the words `ws` in place of his own: his name, his pack's half, his life, blows, pace and shield as they make them (portal_run.gd _reword).
static func give(m: Dictionary, ws: Array) -> void:
	if str(m.get("words", [])) == str(ws):
		return
	var name := named(m, ws)
	var c: Array = m.get("carries", [])
	m["carries"] = []
	load("res://scripts/portal_run.gd")._reword(m, ws, _sv())
	m["carries"] = c
	m["name"] = name


## His name with the words `ws`: their fronts before his own (an ordinary pack's minions have none in theirs).
static func named(m: Dictionary, ws: Array) -> String:
	if str(m.get("rarity", "")) == "minion":
		return str(m.get("name", ""))
	var q := bare(m)
	return q[0] + " ".join(PackedStringArray(fronts(ws) + [q[1]]))


static func fronts(ws: Array) -> Array:
	return ws.map(func(w): return str(Words.word(str(w))["front"]))


## [what stands before his words in his name ("The ", "Greater "), his own name].
static func bare(m: Dictionary) -> Array:
	var rest := str(m.get("name", ""))
	var pre := ""
	for p in ["The ", "Greater "]:
		if rest.begins_with(p):
			pre += p
			rest = rest.substr(p.length())
	for f in fronts(m.get("words", [])):
		if rest.begins_with(f + " "):
			rest = rest.substr(f.length() + 1)
	return [pre, rest]


## What is wrong with one who carries, his name `name`, his words, his runes; "" for nothing (the checks; monster.gd's own fields).
static func wrong(loot, name: String, words: Array, carries: Array, boss := false) -> String:
	if carries.is_empty():
		return "" if not (boss and BOSS_ALL) or words.is_empty() else "a boss of %s who carries nothing" % str(words)
	if (BOSS_ALL if boss else REST_ALL) and carries.size() != words.size():
		return "carries %d of his %d words" % [carries.size(), words.size()]
	for L in [words, carries]:
		for w in L:
			if L.count(w) > 1:
				return "%s twice" % w
			if not can(str(w)):
				return "%s, which no foe fights with" % w
			if loot.early_level() and not loot.DAMAGE_WORDS.has(w):
				return "%s on a floor of 1 to 5" % w
	for w in carries:
		if not words.has(w):
			return "carries %s, not one of his" % w
	if not (" " + name).contains(" " + " ".join(PackedStringArray(fronts(words))) + " "):
		return "his name does not say %s" % str(words)
	return ""
