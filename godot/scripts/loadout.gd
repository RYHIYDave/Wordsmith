## THE WORDS SET IN HIS MOVES (game/state.ts SkillState `front`, `behind`; game.ts recompute): for each of his three moves
## (Strike, Whirlwind, Lunge: words.gd moves) the words in its slots in front and behind, and what the move comes to with
## them (words.gd resolve). The hero carries one of these (hero.gd `loadout`); the gear screen sets words in it (inventory.gd);
## the fight reads `r(i)`.
##
## THE SLOTS (defs.ts MOVE_OPENS; words.gd slot_opens, SLOTS_LATER): none until the wordsmith's ring is lit; a move not yet
## open has none (the quick attack opens at once, the slow one at level 2, the evasive one at 5); an open move has one in front
## at once, one behind from level 4, a second in front from 20 and a second behind from 30. One damage word to a side
## (words.gd socket_problem).
extends RefCounted

const Words := preload("res://scripts/words.gd")

## (his level, and whether the wordsmith's ring is lit: what opens the slots)
## His class (main.gd set_class): whose three moves these are, and what they grow with.
## (THE PRACTICE ROOM: every slot open: practice.gd)
## ABILITIES: COOLDOWNS or MANA (the device's choice, loot.gd `limit`): what limits his moves that wait
var limit := "cooldown"
var practice := false
var cls := "warrior"
var level := 1
var ring := false
## For each of his three moves: its slots in front and behind, a word's id or null where one is empty.
var front: Array = [[], [], []]
var behind: Array = [[], [], []]
## (his numbers the words read: stats.ts derive; set_stats)
var _d := {"str": 14.0, "dex": 8.0, "int": 6.0, "area": 1.0, "aps": 1.092, "cdr": 0.0}
var _r: Array = [null, null, null]
## (ACT 2, THE HUSH on him: each move made as if no word were in it, game.ts refresh `dark`)
var hushed := false
## UNIQUE ITEMS (uniques.gd): what the uniques he wears make of his slots and his words (game.ts slots, refresh; uniques.ts
## bendWords); and the words each move works with as they bend them (game.ts SkillState.eff), null where none is worn.
var uq = null
var eff: Array = [null, null, null]
## A NEW WORD SLOT'S MOMENT (words.gd SLOT_MOMENT): the slots a level has just opened and no word has yet been set in, marked on the
## gear screen till one is ({"<move>:<side>:<k>": true}; main.gd slot_fresh reads it, slot_moment fills it; kept in the save).
var fresh := {}
## THE SECOND SLOTS LATER (words.gd SLOTS_LATER): what trim() has closed since it was last read (save.gd restore_run, an old save):
## the sides on which an open move lost a slot ({"front": true}), and the words that came out of them, back to his words.
var closed := {}
var came_back: Array = []
## THREE RINGS THAT CHANGE THE HOLD (hold_rings.gd, OFF until his yes): for the moment of a ring's blow, move 1 is the ring's move
## with its one word in front and behind, its numbers made bigger: {id, attr, w, boost}; null at every other moment, and always
## with the switch off.
var hold_ring = null
var _hold_ring_r = null


## A WORD STRUCK OUT (the Censor painted anew, act2/censor_word.gd): {skill, side, idx, w}, or null. IT IS A MASK AND NEVER A LOSS: `front`
## and `behind` are not written, and so neither is the save; the word is only left out of what the fight reads (r, wfronts, wbehinds) while it is
## out. hero.gd keeps its time and brings it home (word_home).
var struck = null


## Strikes out the word in slot `idx` of a side of move `i`; false: there is none.
func strike_out(i: int, side: String, idx: int) -> bool:
	var g := slots(i, side)
	if idx < 0 or idx >= g.size() or g[idx] == null:
		return false
	struck = {"skill": i, "side": side, "idx": idx, "w": g[idx]}
	_r = [null, null, null]
	return true


func give_back() -> void:
	if struck != null:
		struck = null
		_r = [null, null, null]


## Whether the word struck out is the one in that slot. (Taken out of its slot, or another set there: nothing is struck out any more.)
func is_struck(i: int, side: String, idx: int) -> bool:
	if struck == null or int(struck["skill"]) != i or struck["side"] != side or int(struck["idx"]) != idx:
		return false
	var g := slots(i, side)
	return idx < g.size() and g[idx] == struck["w"]


## A side of all his moves as the fight reads it: his own slots, the word struck out left empty (a copy; his own are never written).
func _unstruck(all: Array, side: String) -> Array:
	if struck == null or not is_struck(int(struck["skill"]), side, int(struck["idx"])):
		return all
	var out := all.duplicate()
	out[int(struck["skill"])] = (all[int(struck["skill"])] as Array).duplicate()
	out[int(struck["skill"])][int(struck["idx"])] = null
	return out


## His level, and whether the ring is lit: the slots there are now. A slot that opens is empty; none is ever taken away.
func set_level(lv: int, lit: bool) -> void:
	level = lv
	ring = lit
	# (THE PRACTICE ROOM is for trying every combination: every slot open there, whatever the level: game.ts slots, moveOpen)
	var n: Array = _slots_now()
	for i in 3:
		var open: bool = practice or (lit and Words.move_open(i, lv))
		while front[i].size() < (_front_want(i, n) if open else 0):
			front[i].append(null)
		while behind[i].size() < (int(n[1]) if open else 0):
			behind[i].append(null)
	_r = [null, null, null]


## (game.ts slots) The slots an open move has now, in front and behind: none before the ring is lit; then by level (every one in the
## practice room, or with the Dog-Eared Page).
func _slots_now() -> Array:
	return slots_at(level, ring)


## The slots an open move would have at level `lv`, the ring lit or not, as he is now (the practice room, the Dog-Eared Page).
func slots_at(lv: int, lit: bool) -> Array:
	if not lit and not practice:
		return [0, 0]
	return Words.socket_count(999 if practice or (uq != null and uq.every_slot()) else lv)


## (game.ts refresh) The slots in front of move `i`: the Third Word, one more in front of the tap.
func _front_want(i: int, n: Array) -> int:
	return int(n[0]) + (1 if i == 0 and int(n[0]) > 0 and uq != null and uq.third_word() else 0)


## (game.ts refresh) A unique taken off: a slot it opened closes, and a second damage word on a side (the Polyglot's Mantle's) goes:
## the words that come out, for his pouch. THE SECOND SLOTS LATER (words.gd SLOTS_LATER, on; docs/gameplay/word_slots_later.md b 3):
## a slot that closes, on an old save as on a unique taken off, first gives its word to an empty open slot on its side of the same
## move, in order; only a word with nowhere to go comes out. Nothing is ever lost.
func trim() -> Array:
	var back: Array = []
	var n: Array = _slots_now()
	var most: int = uq.damage_a_side() if uq != null else 1
	var later: bool = Words.slots_later_on()
	for i in 3:
		var open: bool = practice or (ring and Words.move_open(i, level))
		for which in 2:
			var side: Array = front[i] if which == 0 else behind[i]
			var want: int = (_front_want(i, n) if which == 0 else int(n[1])) if open else 0
			var sname: String = "front" if which == 0 else "behind"
			if open and side.size() > want:
				closed[sname] = true
			if later:
				for k in range(want, side.size()):
					if side[k] == null:
						continue
					var gap: int = side.find(null)
					if gap >= 0 and gap < want:
						side[gap] = side[k]
						side[k] = null
						fresh.erase("%d:%s:%d" % [i, sname, gap])
			while side.size() > want:
				fresh.erase("%d:%s:%d" % [i, sname, side.size() - 1])
				var w = side.pop_back()
				if w != null:
					back.append(w)
			var dmg := 0
			for k in side.size():
				if side[k] == null or not Words.is_damage(side[k]):
					continue
				if dmg >= most:
					back.append(side[k])
					side[k] = null
				else:
					dmg += 1
	_r = [null, null, null]
	came_back.append_array(back)
	return back


## His numbers, as his gear, his levels and his attributes make them: {str, dex, int, area, aps, cdr}.
## His moves made afresh (a class changed).
func refresh() -> void:
	_r = [null, null, null]


func set_stats(d: Dictionary) -> void:
	for k in _d:
		if d.has(k):
			_d[k] = float(d[k])
	_r = [null, null, null]


## A side's slots of move `i` ("front" or "behind").
func slots(i: int, side: String) -> Array:
	return front[i] if side == "front" else behind[i]


## Why word `w` cannot go into a side of move `i`, or "" if it can (the game's own words: words.gd socket_problem).
func problem(i: int, side: String, w: String) -> String:
	var g := slots(i, side)
	if g.is_empty():
		return "No free word slot on this side of the attack"
	return Words.socket_problem(g, w, uq.damage_a_side() if uq != null else 1)


## Word `w` set in the first empty slot of a side of move `i`: "" if it went in, else why not.
func put(i: int, side: String, w: String) -> String:
	var why := problem(i, side, w)
	if why != "":
		return why
	var g := slots(i, side)
	var k: int = g.find(null)
	g[k] = w
	filled(i, side, k)
	_r[i] = null
	return ""


## A word has been set in slot `k` of a side of move `i`: a new slot's mark (words.gd SLOT_MOMENT) is gone for good.
func filled(i: int, side: String, k: int) -> void:
	fresh.erase("%d:%s:%d" % [i, side, k])


## The word in slot `k` of a side of move `i` taken out: its id, or "" if the slot was empty (or is not there).
func take(i: int, side: String, k: int) -> String:
	var g := slots(i, side)
	if k < 0 or k >= g.size() or g[k] == null:
		return ""
	# (the word struck out, taken out of its slot: in his hand it is his own, and nothing is struck out any more)
	if is_struck(i, side, k):
		give_back()
	var w: String = g[k]
	g[k] = null
	_r[i] = null
	return w


## The words in front of move `i` (game.ts fronts): what the blow itself carries.
func fronts(i: int) -> Array:
	if i == 1 and hold_ring != null:
		return [hold_ring["w"]]
	return front[i].filter(func(w): return w != null)


## The words behind move `i`.
func behinds(i: int) -> Array:
	if i == 1 and hold_ring != null:
		return [hold_ring["w"]]
	return behind[i].filter(func(w): return w != null)


## WORDMELDING: the words in front of move `i` as the fight's rules and looks go by them (game.ts fronts; melds.ts withParts): each
## melded word and after it its two words; a ranked word as its word. (`fronts` is the words as they are set: the screens'.)
func wfronts(i: int) -> Array:
	if i == 1 and hold_ring != null:
		return Words.with_parts([hold_ring["w"]])
	r(i)
	return Words.with_parts(eff[i]["front"] if eff[i] != null else _unstruck(front, "front")[i])


## The same of the words behind move `i`.
func wbehinds(i: int) -> Array:
	if i == 1 and hold_ring != null:
		return Words.with_parts([hold_ring["w"]])
	r(i)
	return Words.with_parts(eff[i]["behind"] if eff[i] != null else _unstruck(behind, "behind")[i])


## Whether move `i` carries word `w` on either side.
func has(i: int, w: String) -> bool:
	if i == 1 and hold_ring != null:
		return hold_ring["w"] == w
	return front[i].has(w) or behind[i].has(w)


## Whether any of his moves carries a word at all.
func any() -> bool:
	for i in 3:
		if not fronts(i).is_empty() or not behinds(i).is_empty():
			return true
	return false


## MOVE `i` WITH ITS WORDS (words.gd resolve; the game's Resolved), as his numbers stand; hushed, as if none were in it.
## (THE WARLOCK AS THE DEMON, game/warlock.ts DEMON_KIT: its three in the places of his, his words in them; empty, his class's own)
var form_moves: Array = []


## His move in place i, its id (game/defs.ts skillsFor: his class's three; the demon's while he is it).
func id(i: int) -> String:
	if not form_moves.is_empty():
		return str(form_moves[i])
	return str(Words.data()["classes"][cls]["moves"][i])


## His class's own move in place i, whatever form he is in (the Warlock as the demon: his own, not the demon's).
func own_id(i: int) -> String:
	return str(Words.data()["classes"][cls]["moves"][i])


## (game.ts refresh `grows`) What each move grows with where her tree says other than his class: "" for his class's own; "dex" or
## "int" (THE TINKERER: her Gun Arm's tesla coil, Intelligence; her Contraption, its pick's).
var grows: Array = ["", "", ""]


func r(i: int) -> Dictionary:
	# (THREE RINGS THAT CHANGE THE HOLD: the ring's move with its word, for the moment of its blow)
	if i == 1 and hold_ring != null:
		if _hold_ring_r == null:
			var hw: String = hold_ring["w"]
			_hold_ring_r = Words.resolve(str(hold_ring["id"]), [hw], [hw], _d, str(hold_ring["attr"]), limit, {"boost": float(hold_ring["boost"])})
		return _hold_ring_r
	if _r[i] == null:
		var none := func(_w): return null
		var by: String = cls if str(grows[i]) == "" else str(grows[i])
		# (UNIQUE ITEMS: what the uniques worn make of its words: uniques.gd bend; its slots' own with none worn)
		var fs := _unstruck(front, "front")
		var bs := _unstruck(behind, "behind")
		var f: Array = fs[i]
		var b: Array = bs[i]
		var bent := {}
		eff[i] = null
		if uq != null and not uq.worn.is_empty():
			bent = uq.bend(i, fs, bs)
			f = bent["front"]
			b = bent["behind"]
			eff[i] = {"front": f, "behind": b}
		_r[i] = Words.resolve(id(i), f.map(none) if hushed else f, b.map(none) if hushed else b, _d, by, limit, {} if hushed else bent)
		if uq != null and not uq.worn.is_empty():
			uq.after_resolve(i, _r[i])
	return _r[i]


## (TOOLTIP NUMBERS IN THEIR ATTRIBUTE'S COLOUR, attr_tint.gd) Move `i` as it would be with his numbers `d` in place of his own:
## worked out as r does, kept nowhere, nothing of his changed.
func r_with(i: int, d: Dictionary) -> Dictionary:
	var none := func(_w): return null
	var by: String = cls if str(grows[i]) == "" else str(grows[i])
	var fs := _unstruck(front, "front")
	var bs := _unstruck(behind, "behind")
	var f: Array = fs[i]
	var b: Array = bs[i]
	var bent := {}
	if uq != null and not uq.worn.is_empty():
		bent = uq.bend(i, fs, bs)
		f = bent["front"]
		b = bent["behind"]
	var out: Dictionary = Words.resolve(id(i), f.map(none) if hushed else f, b.map(none) if hushed else b, d, by, limit, {} if hushed else bent)
	if uq != null and not uq.worn.is_empty():
		uq.after_resolve(i, out)
	return out


## Hushed or not (game.ts hush, and its running out): his moves made afresh.
func set_hushed(on: bool) -> void:
	if hushed == on:
		return
	hushed = on
	_r = [null, null, null]
